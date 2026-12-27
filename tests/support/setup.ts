import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/vue';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';
import { server } from './server.ts';

// Vuetify measures the page, which jsdom can't do.
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {
      // Nothing ever changes size.
    }
    unobserve() {
      // Nothing to stop.
    }
    disconnect() {
      // Nothing to stop.
    }
  },
);

// A request that no test planned for is a mistake, so fail instead of using the network.
beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});
