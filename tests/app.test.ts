import { screen } from '@testing-library/vue';
import { userEvent } from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { routes } from '../src/routes.ts';
import { renderApp } from './support/render-app.ts';

describe('app', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('opens on the home page and names the browser tab', async () => {
    await renderApp('/');
    expect(await screen.findByRole('heading', { name: 'Home' })).toBeVisible();
    expect(document.title).toBe(`Home · ${import.meta.env.VITE_APP_NAME}`);
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('says so when an address does not exist, and offers a way back', async () => {
    await renderApp('/nope');
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeVisible();
    await userEvent.click(screen.getByRole('link', { name: 'Go to the home page' }));
    expect(await screen.findByRole('heading', { name: 'Home' })).toBeVisible();
  });

  it('keeps the navigation working when a page crashes', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const crash = new Error('secret detail');
    const crashingPage = {
      path: '/crash',
      component: {
        setup() {
          throw crash;
        },
      },
    };
    await renderApp('/crash', [crashingPage, ...routes]);
    expect(
      await screen.findByRole('heading', { name: 'Something went wrong' }),
    ).toBeVisible();
    expect(screen.queryByText(/secret detail/)).not.toBeInTheDocument();
    expect(log).toHaveBeenCalledWith(crash);

    await userEvent.click(screen.getByRole('link', { name: 'Home' }));
    expect(await screen.findByRole('heading', { name: 'Home' })).toBeVisible();
  });
});
