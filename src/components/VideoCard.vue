<script setup>
defineProps({
  gradient: { type: String, required: true },
  rotate: { type: Number, default: 0 },
  y: { type: Number, default: 0 },
  label: { type: String, default: '' },
  labelColor: { type: String, default: '#2451d6' },
})
</script>

<template>
  <div class="relative aspect-[9/16] rounded-2xl" :style="{ background: gradient, transform: `rotate(${rotate}deg) translateY(${y}px)` }">
    <span v-if="label" class="absolute -top-8 left-0 rounded-full rounded-bl px-2.5 py-0.5 text-sm text-white" :style="{ background: labelColor }">{{ label }}</span>
  </div>
</template>
