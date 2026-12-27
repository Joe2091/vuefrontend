<script setup lang="ts">
import AppLayout from './shared/AppLayout.vue';
import CrashGuard from './shared/CrashGuard.vue';
</script>

<template>
  <app-layout>
    <crash-guard>
      <router-view />
    </crash-guard>
  </app-layout>
</template>
