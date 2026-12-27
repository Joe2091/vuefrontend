import { setupServer } from 'msw/node';

/** Stands in for the backend. Each test says what it answers, with `server.use`. */
export const server = setupServer();
