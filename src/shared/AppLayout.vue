<script setup lang="ts">
/** The frame around every page. */
const appName = import.meta.env.VITE_APP_NAME;
</script>

<template>
  <v-app>
    <v-app-bar flat border="b" density="comfortable">
      <v-app-bar-title>{{ appName }}</v-app-bar-title>
      <nav aria-label="Main" class="me-2">
        <v-btn to="/">Home</v-btn>
        <v-btn to="/users">Users</v-btn>
      </nav>
    </v-app-bar>
    <v-main>
      <slot />
    </v-main>
  </v-app>
</template>
