import '@fontsource-variable/roboto';
import 'vuetify/styles';
import './shared/styles.css';
import { VueQueryPlugin } from '@tanstack/vue-query';
import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import { routes } from './routes.ts';
import { createQueryClient } from './shared/query-client.ts';
import { createAppVuetify } from './shared/vuetify.ts';

const router = createRouter({
  history: createWebHistory(),
  routes,
  // Its replacement is still experimental, so keep this until that is final.
  // eslint-disable-next-line @typescript-eslint/no-deprecated
  scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0 },
});

createApp(App)
  .use(router)
  .use(createAppVuetify())
  .use(VueQueryPlugin, { queryClient: createQueryClient() })
  .mount('#app');
