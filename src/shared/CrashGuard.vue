<script setup lang="ts">
import { onErrorCaptured, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import AppPage from './AppPage.vue';

/** Shows a message instead of a broken page, and keeps the navigation working. */
const crashed = ref(false);
const route = useRoute();

onErrorCaptured((error) => {
  console.error(error);
  crashed.value = true;
  return false;
});

// Going to another page is a fresh start.
watch(
  () => route.path,
  () => {
    crashed.value = false;
  },
);

function reload() {
  window.location.reload();
}
</script>

<template>
  <app-page v-if="crashed" title="Something went wrong">
    <p class="mb-4">This page stopped working. Reloading it usually helps.</p>
    <v-btn color="primary" @click="reload">Reload</v-btn>
  </app-page>
  <slot v-else />
</template>
