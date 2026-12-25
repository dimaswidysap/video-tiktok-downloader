<script setup>
import { onBeforeUnmount, ref } from "vue";

defineProps({ video: { type: Object, required: true } });

const active = ref(""); // href yang sedang diunduh
const finished = ref(""); // href yang baru selesai
const percent = ref(null); // null = ukuran file tidak diketahui
const error = ref("");
let controller;
let timer;

function save(blob, name) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

async function download(item) {
  if (active.value) return;
  clearTimeout(timer);
  active.value = item.href;
  finished.value = "";
  error.value = "";
  percent.value = null;
  controller = new AbortController();

  try {
    const res = await fetch(item.href, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(
        res.status === 404
          ? "Tautan kedaluwarsa. Ambil video lagi."
          : "Gagal mengunduh. Coba lagi.",
      );
    }
    const total = Number(res.headers.get("Content-Length"));
    const reader = res.body.getReader();
    const chunks = [];
    let received = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.length;
      if (total)
        percent.value = Math.min(100, Math.round((received / total) * 100));
    }

    const name = res.headers
      .get("Content-Disposition")
      ?.match(/filename="([^"]+)"/)?.[1];
    save(
      new Blob(chunks, { type: res.headers.get("Content-Type") }),
      name || "savetiktok",
    );
    finished.value = item.href;
    timer = setTimeout(() => (finished.value = ""), 2500);
  } catch (e) {
    if (e.name !== "AbortError") {
      error.value =
        e instanceof TypeError ? "Koneksi terputus. Coba lagi." : e.message;
    }
  } finally {
    active.value = "";
  }
}

onBeforeUnmount(() => {
  controller?.abort();
  clearTimeout(timer);
});
</script>

<template>
  <section
    class="mx-auto mt-4 flex max-w-2xl flex-wrap gap-5 rounded-3xl border border-line bg-card p-5"
    aria-label="Hasil"
  >
    <img
      v-if="video.cover"
      :src="video.cover"
      alt="Sampul video"
      referrerpolicy="no-referrer"
      class="aspect-[9/16] w-28 rounded-2xl object-cover"
    />
    <div class="min-w-48 flex-1">
      <h3 class="font-bold break-words">{{ video.title }}</h3>
      <p class="my-3 text-mut">{{ video.author }} · {{ video.duration }}</p>

      <div class="flex flex-wrap gap-2">
        <button
          v-for="(item, i) in video.downloads"
          :key="item.href"
          type="button"
          class="btn relative inline-flex items-center justify-center gap-2 overflow-hidden transition-transform active:scale-95"
          :class="i === 0 ? 'bg-ink text-bg' : 'border-line'"
          :disabled="!!active"
          :aria-busy="active === item.href"
          @click="download(item)"
        >
          <span
            v-if="active === item.href && percent !== null"
            aria-hidden="true"
            class="absolute inset-y-0 left-0 bg-current opacity-20 transition-[width] duration-200"
            :style="{ width: `${percent}%` }"
          ></span>
          <span
            v-if="active === item.href"
            aria-hidden="true"
            class="size-4 rounded-full border-2 border-current border-t-transparent motion-safe:animate-spin"
          ></span>
          <span v-else-if="finished === item.href" aria-hidden="true">✓</span>
          <span>{{ item.label }}</span>
          <span
            v-if="active === item.href && percent !== null"
            class="tabular-nums"
            >{{ percent }}%</span
          >
        </button>
      </div>

      <p
        role="status"
        class="mt-3 min-h-6"
        :class="error ? 'text-err' : 'text-mut'"
      >
        {{
          error ||
          (active
            ? "Sedang mengunduh…"
            : finished
              ? "File dikirim ke folder unduhan."
              : "")
        }}
      </p>
    </div>
  </section>
</template>
