import vue from '@vitejs/plugin-vue';
import { loadEnv } from 'vite';
import vuetify from 'vite-plugin-vuetify';
import { defineConfig } from 'vitest/config';
import packageJson from './package.json' with { type: 'json' };

// The name people see comes from "displayName" in package.json, so it is only set there.
process.env.VITE_APP_NAME = packageJson.displayName;

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, 'BACKEND_');

  return {
    // vuetify() includes only the components the app uses, without importing each one.
    plugins: [vue(), vuetify()],
    // Preparing Vuetify in advance would make the page reload as components are found.
    optimizeDeps: { exclude: ['vuetify'] },
    server: {
      // The browser sees one address for both, as it will online. `preview` does the same.
      proxy: { '/api': env.BACKEND_URL ?? 'http://127.0.0.1:3000' },
    },
    test: {
      environment: 'jsdom',
      include: ['tests/**/*.test.ts'],
      setupFiles: ['tests/support/setup.ts'],
      server: { deps: { inline: ['vuetify'] } },
      coverage: {
        include: ['src/**/*.{ts,vue}'],
        exclude: ['src/main.ts', 'src/**/*.d.ts'],
      },
    },
  };
});
