<script setup lang="ts">
/** Shows a problem where it happened, and is read out by screen readers. */
defineProps<{ error: Error; canRetry?: boolean }>();
defineEmits<{ retry: [] }>();
</script>

<template>
  <v-alert type="error" variant="tonal" :text="error.message">
    <template v-if="canRetry" #append>
      <v-btn variant="outlined" size="small" @click="$emit('retry')">Try again</v-btn>
    </template>
  </v-alert>
</template>
