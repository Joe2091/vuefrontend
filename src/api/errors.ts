interface ApiErrorOptions {
  code?: string;
  message?: string;
  status?: number;
  fieldErrors?: Record<string, string>;
  cause?: unknown;
}

/** Any failed call to the backend, whether it answered with an error or not at all. */
export class ApiError extends Error {
  /** The backend's error code, such as EMAIL_TAKEN. */
  readonly code: string;
  /** The HTTP status, or 0 when there was no usable answer. */
  readonly status: number;
  /** Messages for invalid fields, by field name. */
  readonly fieldErrors: Record<string, string>;

  constructor({
    code = 'UNAVAILABLE',
    message = 'The server could not be reached. Please try again.',
    status = 0,
    fieldErrors = {},
    cause,
  }: ApiErrorOptions = {}) {
    super(message, { cause });
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

interface ErrorBody {
  error: {
    code: string;
    message: string;
    details?: { path: string; message: string }[];
  };
}

/** Reads the one error format every backend route uses. */
export function toApiError(body: unknown, status: number): ApiError {
  // Something in between answered, such as a proxy that can't reach the backend.
  if (!isErrorBody(body)) return new ApiError({ status });

  const { code, message, details = [] } = body.error;
  return new ApiError({
    code,
    message,
    status,
    // "/email" is the field "email".
    fieldErrors: Object.fromEntries(
      details.map((detail) => [detail.path.replace(/^\//, ''), detail.message]),
    ),
  });
}

function isErrorBody(body: unknown): body is ErrorBody {
  return (
    typeof body === 'object' &&
    body !== null &&
    'error' in body &&
    typeof body.error === 'object' &&
    body.error !== null &&
    'code' in body.error &&
    'message' in body.error
  );
}
