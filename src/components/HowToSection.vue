<script setup>
import { steps } from '../data/content'
</script>

<template>
  <section id="cara">
    <h2 class="mt-14 mb-3 text-2xl font-bold">Cara pakai</h2>
    <ol class="list-decimal pl-5">
      <li v-for="step in steps" :key="step">{{ step }}</li>
    </ol>
  </section>
</template>
