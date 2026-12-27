<script setup lang="ts">
import { watchEffect } from 'vue';

/** A page's heading and contents. Also names the browser tab. */
const { title } = defineProps<{ title: string }>();

watchEffect(() => {
  document.title = `${title} · ${import.meta.env.VITE_APP_NAME}`;
});
</script>

<template>
  <v-container max-width="720">
    <h1 class="text-headline-medium mb-6">{{ title }}</h1>
    <slot />
  </v-container>
</template>
