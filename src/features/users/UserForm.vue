<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue';
import type { VForm } from 'vuetify/components';
import { ApiError } from '../../api/errors.ts';
import ErrorMessage from '../../shared/ErrorMessage.vue';
import TextField from '../../shared/TextField.vue';
import { useCreateUser } from './users.api.ts';

const form = useTemplateRef<VForm>('form');
const name = ref('');
const email = ref('');

const { mutate, error, data: added, isPending } = useCreateUser();

// Errors for a field are shown beside it; anything else goes above the button.
const fieldErrors = computed(() =>
  error.value instanceof ApiError ? error.value.fieldErrors : {},
);
const hasFieldErrors = computed(() => Object.keys(fieldErrors.value).length > 0);

async function submit() {
  // Checks for missing values. The backend checks everything else.
  const result = await form.value?.validate();
  if (!result?.valid || isPending.value) return;
  mutate(
    { name: name.value, email: email.value },
    {
      onSuccess: () => {
        name.value = '';
        email.value = '';
        form.value?.resetValidation();
      },
    },
  );
}
</script>

<template>
  <v-form
    ref="form"
    class="mb-8"
    validate-on="invalid-input lazy"
    @submit.prevent="submit"
  >
    <v-row>
      <v-col cols="12" sm="6">
        <text-field
          v-model="name"
          label="Name"
          name="name"
          autocomplete="off"
          maxlength="100"
          required
          :error="fieldErrors.name"
        />
      </v-col>
      <v-col cols="12" sm="6">
        <text-field
          v-model="email"
          label="Email"
          name="email"
          type="email"
          autocomplete="off"
          maxlength="254"
          required
          :error="fieldErrors.email"
        />
      </v-col>
    </v-row>
    <error-message v-if="error && !hasFieldErrors" :error="error" class="mb-4" />
    <div class="d-flex align-center ga-4">
      <v-btn type="submit" color="primary" :loading="isPending">Add user</v-btn>
      <span role="status">{{ added ? `Added ${added.name}` : '' }}</span>
    </div>
  </v-form>
</template>
