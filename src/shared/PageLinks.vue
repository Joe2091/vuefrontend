<script setup lang="ts">
import { mdiChevronLeft, mdiChevronRight } from '@mdi/js';

/** Links between pages. The page is kept in the address, so it survives a refresh. */
defineProps<{ page: number; pageCount: number }>();
</script>

<template>
  <nav v-if="pageCount > 1" aria-label="Pages" class="page-links mt-4">
    <v-btn
      v-if="page > 1"
      class="previous"
      variant="text"
      :active="false"
      :prepend-icon="mdiChevronLeft"
      :to="{ query: { page: page - 1 } }"
    >
      Previous
    </v-btn>
    <span class="current text-body-medium">Page {{ page }} of {{ pageCount }}</span>
    <v-btn
      v-if="page < pageCount"
      class="next"
      variant="text"
      :active="false"
      :append-icon="mdiChevronRight"
      :to="{ query: { page: page + 1 } }"
    >
      Next
    </v-btn>
  </nav>
</template>

<style scoped>
.page-links {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
}

.previous {
  justify-self: start;
}

.current {
  grid-column: 2;
}

.next {
  justify-self: end;
}
</style>
