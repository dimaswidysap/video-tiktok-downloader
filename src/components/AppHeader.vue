<script setup>
import { siteName, navLinks } from '../data/content'
</script>

<template>
  <header class="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 p-5">
    <b class="text-xl">{{ siteName }}</b>
    <nav>
      <a v-for="link in navLinks" :key="link.href" :href="link.href" class="inline-block p-2.5">{{ link.label }}</a>
    </nav>
  </header>
</template>
