import eslint from '@eslint/js';
import {
  configureVueProject,
  defineConfigWithVueTs,
  vueTsConfigs,
} from '@vue/eslint-config-typescript';
import prettier from 'eslint-config-prettier';
import vue from 'eslint-plugin-vue';
import { globalIgnores } from 'eslint/config';

configureVueProject({ rootDir: import.meta.dirname });

export default defineConfigWithVueTs(
  globalIgnores(['dist', 'coverage', 'src/api/schema.d.ts']),
  eslint.configs.recommended,
  vue.configs['flat/recommended'],
  vueTsConfigs.strictTypeChecked,
  {
    rules: {
      // TypeScript already shows which props are optional.
      'vue/require-default-prop': 'off',
      '@typescript-eslint/restrict-template-expressions': [
        'error',
        { allowNumber: true },
      ],
    },
  },
  {
    // Keeps parts swappable: only a feature's *.api.ts file may talk to the backend.
    files: ['src/**/*.{ts,vue}'],
    ignores: ['src/api/**', 'src/features/*/*.api.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['openapi-fetch', '**/api/client.ts', '**/api/schema.d.ts'],
              message: "Call the backend from the feature's *.api.ts file.",
            },
          ],
        },
      ],
    },
  },
  prettier,
);
