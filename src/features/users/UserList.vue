<script setup lang="ts">
import { computed, toRef } from 'vue';
import ErrorMessage from '../../shared/ErrorMessage.vue';
import PageLinks from '../../shared/PageLinks.vue';
import { USERS_PER_PAGE, useUsers } from './users.api.ts';

const props = defineProps<{ page: number }>();

const { data, error, isPlaceholderData, refetch } = useUsers(toRef(props, 'page'));
const pageCount = computed(() => Math.ceil((data.value?.total ?? 0) / USERS_PER_PAGE));
</script>

<template>
  <!-- When only a refresh fails, the users already loaded stay on screen below. -->
  <error-message v-if="error" :error="error" can-retry @retry="refetch()" />
  <template v-if="data">
    <p v-if="data.total === 0">No users yet. Add the first one above.</p>
    <p v-else-if="data.items.length === 0">
      There are no users on this page.
      <router-link :to="{ query: {} }">Go to the first page</router-link>
    </p>
    <div v-else :aria-busy="isPlaceholderData">
      <v-list lines="two">
        <v-list-item
          v-for="user in data.items"
          :key="user.id"
          :title="user.name"
          :subtitle="user.email"
        />
      </v-list>
      <page-links :page="page" :page-count="pageCount" />
    </div>
  </template>
  <p v-else-if="!error" role="status">Loading users…</p>
</template>
