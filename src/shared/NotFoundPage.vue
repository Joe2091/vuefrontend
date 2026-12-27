<script setup lang="ts">
import AppPage from './AppPage.vue';
</script>

<template>
  <app-page title="Page not found">
    <p>
      There is nothing at this address.
      <router-link to="/">Go to the home page</router-link>
    </p>
  </app-page>
</template>
