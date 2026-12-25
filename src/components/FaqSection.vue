<script setup>
import { faqs } from '../data/content'
</script>

<template>
  <section id="tanya">
    <h2 class="mt-14 mb-3 text-2xl font-bold">Tanya jawab</h2>
    <details v-for="item in faqs" :key="item.q" class="border-t border-line py-3">
      <summary class="font-medium">{{ item.q }}</summary>
      <p class="mt-2">{{ item.a }}</p>
    </details>
  </section>
</template>
