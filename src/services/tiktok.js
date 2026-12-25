export { isTikTokUrl } from './url.js'

export async function fetchVideo(url) {
  const res = await fetch(`/api/video?url=${encodeURIComponent(url)}`)
  const data = await res.json().catch(() => null)
  if (!res.ok || !data) throw new Error(data?.error || 'Server tidak merespons.')
  return data
}
