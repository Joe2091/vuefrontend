import { screen } from '@testing-library/vue';
import { userEvent } from '@testing-library/user-event';
import { HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../../support/render-app.ts';
import { server } from '../../support/server.ts';
import { failToLoadUsers, fakeUsersApi, refuseNewUsers } from './fake-users-api.ts';

const unreachable = 'The server could not be reached. Please try again.';

/** Vuetify gives each field an alert area of its own, so look for one with this message. */
async function findAlert(message: string) {
  const text = await screen.findByText(message);
  return text.closest<HTMLElement>('[role=alert]');
}

async function submitUser(name: string, email: string) {
  await userEvent.type(await screen.findByLabelText('Name'), name);
  await userEvent.type(screen.getByLabelText('Email'), email);
  await userEvent.click(screen.getByRole('button', { name: 'Add user' }));
}

describe('list of users', () => {
  it('shows that it is loading, then the users', async () => {
    server.use(...fakeUsersApi(2));
    await renderApp('/users');
    expect(await screen.findByText('Loading users…')).toBeVisible();
    expect(await screen.findByText('User 1')).toBeVisible();
    expect(screen.getByText('user2@example.com')).toBeVisible();
    expect(screen.queryByRole('navigation', { name: 'Pages' })).not.toBeInTheDocument();
  });

  it('explains an empty list', async () => {
    server.use(...fakeUsersApi(0));
    await renderApp('/users');
    expect(await screen.findByText(/No users yet/)).toBeVisible();
  });

  it('moves between pages and keeps the page in the address', async () => {
    server.use(...fakeUsersApi(11));
    const router = await renderApp('/users');
    expect(await screen.findByText('User 10')).toBeVisible();
    expect(screen.queryByText('User 11')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Previous' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: 'Next' }));
    expect(await screen.findByText('User 11')).toBeVisible();
    expect(screen.getByText('Page 2 of 2')).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Next' })).not.toBeInTheDocument();
    expect(router.currentRoute.value.fullPath).toBe('/users?page=2');
  });

  it.each(['abc', '-1', '0', '1.5'])(
    'treats ?page=%s as the first page',
    async (page) => {
      server.use(...fakeUsersApi(11));
      await renderApp(`/users?page=${page}`);
      expect(await screen.findByText('Page 1 of 2')).toBeVisible();
    },
  );

  it('offers a way back from a page past the end', async () => {
    server.use(...fakeUsersApi(1));
    await renderApp('/users?page=9');
    await userEvent.click(
      await screen.findByRole('link', { name: 'Go to the first page' }),
    );
    expect(await screen.findByText('User 1')).toBeVisible();
  });

  it('recovers by itself from a brief problem', async () => {
    server.use(
      failToLoadUsers(1, () => HttpResponse.error()),
      ...fakeUsersApi(1),
    );
    await renderApp('/users');
    expect(await screen.findByText('User 1')).toBeVisible();
  });

  it('can be retried when the server stays unreachable', async () => {
    server.use(
      // What a proxy answers when the backend is down: an error, but not in our format.
      failToLoadUsers(3, () => new HttpResponse('<h1>Bad Gateway</h1>', { status: 502 })),
      ...fakeUsersApi(1),
    );
    await renderApp('/users');
    expect(await findAlert(unreachable)).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('User 1')).toBeVisible();
  });

  it('keeps showing the users when refreshing them fails', async () => {
    server.use(...fakeUsersApi(1));
    await renderApp('/users');
    expect(await screen.findByText('User 1')).toBeVisible();

    server.use(failToLoadUsers(3, () => HttpResponse.error()));
    await submitUser('Ada', 'ada@example.com');
    expect(await findAlert(unreachable)).toBeVisible();
    expect(screen.getByText('User 1')).toBeVisible();
  });

  it('does not repeat a request the server refused', async () => {
    const body = { error: { code: 'TOO_MANY_REQUESTS', message: 'Slow down' } };
    server.use(
      failToLoadUsers(1, () => HttpResponse.json(body, { status: 429 })),
      ...fakeUsersApi(1),
    );
    await renderApp('/users');
    expect(await findAlert('Slow down')).toBeVisible();
  });

  it('reports a web page sent in place of data', async () => {
    server.use(failToLoadUsers(3, () => HttpResponse.html('<!doctype html>')));
    await renderApp('/users');
    expect(await findAlert(unreachable)).toBeVisible();
  });
});

describe('adding a user', () => {
  it('adds the user to the list, confirms it and clears the form', async () => {
    server.use(...fakeUsersApi(0));
    await renderApp('/users');
    await submitUser('Ada Lovelace', 'ada@example.com');
    expect(await screen.findByText('Added Ada Lovelace')).toBeVisible();
    expect(await screen.findByText('ada@example.com')).toBeVisible();
    expect(screen.getByLabelText('Name')).toHaveValue('');
    expect(screen.getByLabelText('Email')).toHaveValue('');
  });

  it('shows a refusal and keeps what was typed', async () => {
    server.use(
      refuseNewUsers(409, { code: 'EMAIL_TAKEN', message: 'Email is already in use' }),
      ...fakeUsersApi(0),
    );
    await renderApp('/users');
    await submitUser('Ada', 'ada@example.com');
    expect(await findAlert('Email is already in use')).toBeVisible();
    expect(screen.getByLabelText('Email')).toHaveValue('ada@example.com');
  });

  it('shows a validation error beside its field', async () => {
    server.use(
      refuseNewUsers(400, {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request body',
        details: [{ path: '/email', message: 'Invalid email address' }],
      }),
      ...fakeUsersApi(0),
    );
    await renderApp('/users');
    await submitUser('Ada', 'ada@localhost');
    expect(await screen.findByText('Invalid email address')).toBeVisible();
    expect(screen.getByLabelText('Email')).toBeInvalid();
    expect(screen.getByLabelText('Email')).toHaveAccessibleDescription(
      'Invalid email address',
    );
    expect(screen.getByLabelText('Name')).toBeValid();
    // The general message would only repeat what the field already says.
    expect(screen.queryByText('Invalid request body')).not.toBeInTheDocument();
  });

  it('asks for missing values without calling the backend', async () => {
    server.use(...fakeUsersApi(0));
    await renderApp('/users');
    await userEvent.type(await screen.findByLabelText('Name'), 'Ada');
    await userEvent.click(screen.getByRole('button', { name: 'Add user' }));
    expect(await screen.findByText('This field is required')).toBeVisible();
    expect(screen.getByLabelText('Email')).toBeInvalid();
    expect(screen.getByLabelText('Name')).toBeValid();
    expect(screen.getByText(/No users yet/)).toBeVisible();
  });

  it('can be corrected and sent again after a refusal', async () => {
    server.use(...fakeUsersApi(0));
    server.use(
      refuseNewUsers(
        400,
        {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request body',
          details: [{ path: '/email', message: 'Invalid email address' }],
        },
        { once: true },
      ),
    );
    await renderApp('/users');
    await submitUser('Ada', 'ada@localhost');
    expect(await screen.findByText('Invalid email address')).toBeVisible();

    await userEvent.type(screen.getByLabelText('Email'), '.example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Add user' }));
    expect(await screen.findByText('Added Ada')).toBeVisible();
    expect(screen.queryByText('Invalid email address')).not.toBeInTheDocument();
  });
});
