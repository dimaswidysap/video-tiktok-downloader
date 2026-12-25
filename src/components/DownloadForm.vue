<script setup>
import { useTemplateRef } from 'vue'

defineProps({ url: String, status: String, message: String })
const emit = defineEmits(['update:url', 'paste', 'submit'])
const input = useTemplateRef('input')

function onSubmit() {
  input.value.focus()
  emit('submit')
}
</script>

<template>
  <form class="mx-auto max-w-2xl" novalidate @submit.prevent="onSubmit">
    <label for="url" class="mb-1.5 block font-medium">Tautan video TikTok</label>
    <div class="flex flex-col gap-2 rounded-3xl border border-line bg-card p-1.5 sm:flex-row sm:rounded-full">
      <input id="url" ref="input" :value="url" type="url" placeholder="https://vt.tiktok.com/…" autocomplete="off"
        class="min-h-11 min-w-0 flex-1 rounded-full bg-transparent px-3.5"
        :aria-invalid="status === 'error'" :readonly="status === 'loading'"
        @input="emit('update:url', $event.target.value)">
      <button type="button" class="btn border-line" :disabled="status === 'loading'" @click="emit('paste')">Tempel</button>
      <button class="btn bg-ink text-bg" :disabled="status === 'loading'">Ambil video</button>
    </div>
    <p role="status" class="mx-3.5 mt-2 min-h-6" :class="status === 'error' ? 'text-err' : 'text-mut'">{{ message }}</p>
  </form>
</template>
