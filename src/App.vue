<script setup>
import AppHeader from "./components/AppHeader.vue";
import HeroSection from "./components/HeroSection.vue";
import VideoFan from "./components/VideoFan.vue";
import DownloadForm from "./components/DownloadForm.vue";
import ResultCard from "./components/ResultCard.vue";
import HowToSection from "./components/HowToSection.vue";
import FaqSection from "./components/FaqSection.vue";
import AppFooter from "./components/AppFooter.vue";
import { useDownloader } from "./composables/useDownloader";

const { url, status, message, result, setUrl, paste, submit } = useDownloader();
</script>

<template>
  <AppHeader />
  <main class="mx-auto max-w-4xl p-5">
    <HeroSection />
    <VideoFan />
    <DownloadForm
      :url="url"
      :status="status"
      :message="message"
      @update:url="setUrl"
      @paste="paste"
      @submit="submit"
    />
    <ResultCard v-if="result" :video="result" />
    <HowToSection />
    <FaqSection />
  </main>
  <AppFooter />
</template>
