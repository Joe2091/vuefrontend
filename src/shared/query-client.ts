import { QueryClient } from '@tanstack/vue-query';
import { ApiError } from '../api/errors.ts';

const MAX_RETRIES = 2;

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Show loaded data straight away on return, and refresh it if older than this.
        staleTime: 10_000,
        // Asking again only helps when the server had a problem, not when it said no.
        retry: (failures, error) => failures < MAX_RETRIES && !wasRefused(error),
      },
    },
  });
}

function wasRefused(error: Error): boolean {
  return error instanceof ApiError && error.status >= 400 && error.status < 500;
}
