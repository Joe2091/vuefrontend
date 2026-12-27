import { VueQueryPlugin } from '@tanstack/vue-query';
import { render } from '@testing-library/vue';
import { createMemoryHistory, createRouter, type RouteRecordRaw } from 'vue-router';
import App from '../../src/App.vue';
import { routes as appRoutes } from '../../src/routes.ts';
import { createQueryClient } from '../../src/shared/query-client.ts';
import { createAppVuetify } from '../../src/shared/vuetify.ts';

/** Shows the whole app at an address, as if the user had just opened it. */
export async function renderApp(address: string, routes: RouteRecordRaw[] = appRoutes) {
  const queryClient = createQueryClient();
  // Retries still happen, without the wait between them.
  queryClient.setDefaultOptions({
    queries: { ...queryClient.getDefaultOptions().queries, retryDelay: 0 },
  });
  const router = createRouter({ history: createMemoryHistory(), routes });
  await router.push(address);
  render(App, {
    global: {
      plugins: [router, createAppVuetify(), [VueQueryPlugin, { queryClient }]],
    },
  });
  return router;
}
