import express from "express";
import rateLimit from "express-rate-limit";
import { randomUUID } from "node:crypto";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { setTimeout as sleep } from "node:timers/promises";
import { isTikTokUrl } from "../src/services/url.js";

const API = "https://tikwm.com/api/";
const TTL = 10 * 60 * 1000;
const files = new Map(); // id -> { url, name }, agar server tidak jadi proxy terbuka
const cache = new Map(); // tautan -> hasil, untuk menghemat kuota

// TikWM gratis: beri jeda antar permintaan
let queue = Promise.resolve();
function throttle(task) {
  const run = queue.then(task);
  queue = run.catch(() => {}).then(() => sleep(1100));
  return run;
}

function register(url, name) {
  const id = randomUUID();
  files.set(id, { url: new URL(url, API).href, name });
  setTimeout(() => files.delete(id), TTL);
  return `/api/download/${id}`;
}

const app = express();

app.get(
  "/api/video",
  rateLimit({
    windowMs: 60_000,
    limit: 10,
    message: { error: "Terlalu banyak permintaan. Tunggu 1 menit." },
  }),
  async (req, res) => {
    const url = String(req.query.url || "").trim();
    if (!isTikTokUrl(url))
      return res.status(400).json({ error: "Tautan TikTok tidak valid." });
    if (cache.has(url)) return res.json(cache.get(url));
    try {
      const json = await throttle(async () => {
        const r = await fetch(API, {
          method: "POST",
          body: new URLSearchParams({ url, hd: "1" }),
          signal: AbortSignal.timeout(15_000),
        });
        if (!r.ok) throw new Error(`TikWM HTTP ${r.status}`);
        return r.json();
      });
      const d = json.data;
      if (json.code !== 0 || !d) {
        console.warn("TikWM:", json.msg);
        return res.status(502).json({
          error:
            "Video tidak bisa diambil. Pastikan publik, atau coba lagi nanti.",
        });
      }
      if (d.images?.length)
        return res
          .status(422)
          .json({ error: "Postingan foto belum didukung." });

      const downloads = [
        ["Video HD", d.hdplay, "mp4"],
        ["Video SD", d.play, "mp4"],
        ["Audio MP3", d.music, "mp3"],
      ]
        .filter(([, src]) => src)
        .map(([label, src, ext]) => ({
          label,
          href: register(
            src,
            `savetiktok-${d.id}-${label.split(" ")[1]}.${ext}`,
          ),
        }));

      const result = {
        title: d.title || "Video TikTok",
        author: d.author?.unique_id ? `@${d.author.unique_id}` : "",
        duration: `${d.duration} detik`,
        cover: d.cover ? new URL(d.cover, API).href : "",
        downloads,
      };
      cache.set(url, result);
      setTimeout(() => cache.delete(url), TTL - 60_000);
      res.json(result);
    } catch (err) {
      console.error(err);
      res.status(502).json({ error: "Layanan sedang bermasalah. Coba lagi." });
    }
  },
);

app.get("/api/download/:id", async (req, res) => {
  const file = files.get(req.params.id);
  if (!file)
    return res.status(404).send("Tautan kedaluwarsa. Ambil video lagi.");
  try {
    const upstream = await fetch(file.url);
    if (!upstream.ok || !upstream.body)
      throw new Error(`CDN HTTP ${upstream.status}`);
    res.attachment(file.name);
    const length = upstream.headers.get("content-length");
    if (length && !upstream.headers.get("content-encoding")) {
      res.setHeader("Content-Length", length);
    }
    await pipeline(Readable.fromWeb(upstream.body), res);
  } catch (err) {
    console.error(err);
    if (res.headersSent) res.destroy();
    else res.status(502).send("Gagal mengunduh.");
  }
});

app.use(express.static("dist"));
app.listen(process.env.PORT || 3000, () => console.log("Server siap"));
