<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';
import type { VTextField } from 'vuetify/components';

/** A text field that shows its own error. Other attributes go to the input. */
const { required, error } = defineProps<{
  label: string;
  required?: boolean;
  /** A problem found by the backend. */
  error?: string | undefined;
}>();
const value = defineModel<string>({ required: true });

const field = useTemplateRef<VTextField>('field');
// Vuetify shows that a field is invalid but doesn't tell screen readers.
const isInvalid = computed(() => field.value?.isValid === false);

const rules = computed(() =>
  required ? [(text: string) => text.trim() !== '' || 'This field is required'] : [],
);
</script>

<template>
  <v-text-field
    ref="field"
    v-model="value"
    :label="label"
    :rules="rules"
    :error-messages="error"
    :aria-required="required || undefined"
    :aria-invalid="isInvalid || undefined"
  />
</template>
