<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import AppPage from '../../shared/AppPage.vue';
import UserForm from './UserForm.vue';
import UserList from './UserList.vue';

const route = useRoute();

// The address can hold anything, so fall back to the first page.
const page = computed(() => {
  const value = Number(route.query.page);
  return Number.isSafeInteger(value) && value > 0 ? value : 1;
});
</script>

<template>
  <app-page title="Users">
    <user-form />
    <user-list :page="page" />
  </app-page>
</template>
