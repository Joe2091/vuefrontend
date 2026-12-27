import createClient from 'openapi-fetch';
import { ApiError, toApiError } from './errors.ts';
import type { paths } from './schema.d.ts';

/**
 * Typed from the backend's own description of its API. After the backend changes, run
 * `npm run api:generate` and the type checker shows what needs updating.
 */
export const client = createClient<paths>({
  baseUrl: window.location.origin,
  fetch: (request) => fetch(request),
});

/** Returns the data, or throws an ApiError that is ready to show to the user. */
export async function unwrap<Data>(
  call: Promise<{ data?: Data; error?: unknown; response: Response }>,
): Promise<Data> {
  let result;
  try {
    result = await call;
  } catch (error) {
    // Cancelled requests are not failures; the caller asked for them to stop.
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError({ cause: error });
  }
  if (!result.response.ok) throw toApiError(result.error, result.response.status);
  return result.data as Data;
}
