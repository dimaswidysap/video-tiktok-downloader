import { ref, shallowRef } from 'vue'
import { fetchVideo, isTikTokUrl } from '../services/tiktok'

export function useDownloader() {
  const url = ref('')
  const status = ref('idle') // idle | loading | ready | error
  const message = ref('')
  const result = shallowRef(null)

  function show(nextStatus, text = '') {
    status.value = nextStatus
    message.value = text
  }

  function setUrl(value) {
    url.value = value
    result.value = null
    show('idle')
  }

  async function paste() {
    try {
      const text = (await navigator.clipboard.readText()).trim()
      if (!text) throw new Error('empty')
      setUrl(text)
      show('idle', 'Tautan ditempel.')
    } catch {
      show('error', 'Papan klip kosong atau tidak bisa dibaca. Tempel manual di kotak tautan.')
    }
  }

  async function submit() {
    result.value = null
    if (!isTikTokUrl(url.value)) {
      show('error', 'Tautan belum dikenali. Salin tautan lengkap dari tiktok.com atau vt.tiktok.com.')
      return
    }
    show('loading', 'Mengambil video…')
    try {
      result.value = await fetchVideo(url.value.trim())
      show('ready', 'Video siap diunduh.')
    } catch (e) {
      show('error', e.message)
    }
  }

  return { url, status, message, result, setUrl, paste, submit }
}
