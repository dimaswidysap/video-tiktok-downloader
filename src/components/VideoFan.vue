<script setup>
import VideoCard from './VideoCard.vue'
import { fanCards } from '../data/content'
</script>

<template>
  <div class="mt-16 mb-8 flex justify-center" aria-hidden="true">
    <VideoCard v-for="card in fanCards" :key="card.gradient" v-bind="card" class="-mx-1.5 w-[clamp(58px,13vw,112px)] shadow-xl" />
  </div>
</template>
