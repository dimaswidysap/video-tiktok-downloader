export function isTikTokUrl(value) {
  try {
    const u = new URL(value.trim())
    return /^https?:$/.test(u.protocol) && /(^|\.)tiktok\.com$/.test(u.hostname) && u.pathname.length > 1
  } catch {
    return false
  }
}
