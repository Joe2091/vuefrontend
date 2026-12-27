import { http, HttpResponse } from 'msw';
import type { NewUser, User, UserList } from '../../../src/features/users/users.api.ts';

const url = '/api/v1/users';

/** A working users API that starts with `count` users: User 1, User 2 and so on. */
export function fakeUsersApi(count: number) {
  const users: User[] = [];
  const add = ({ name, email }: NewUser): User => {
    const createdAt = '2026-01-01T00:00:00.000Z';
    const user = {
      id: crypto.randomUUID(),
      name,
      email,
      createdAt,
      updatedAt: createdAt,
    };
    users.push(user);
    return user;
  };
  for (let n = 1; n <= count; n++) {
    add({ name: `User ${n}`, email: `user${n}@example.com` });
  }

  return [
    http.get(url, ({ request }) => {
      const query = new URL(request.url).searchParams;
      const offset = Number(query.get('offset'));
      const items = users.slice(offset, offset + Number(query.get('limit')));
      return HttpResponse.json({ items, total: users.length } satisfies UserList);
    }),
    http.post(url, async ({ request }) =>
      HttpResponse.json(add((await request.json()) as NewUser), { status: 201 }),
    ),
  ];
}

export function refuseNewUsers(
  status: number,
  error: { code: string; message: string; details?: { path: string; message: string }[] },
  options: { once?: boolean } = {},
) {
  return http.post(
    url,
    () => HttpResponse.json({ error: { requestId: 'test', ...error } }, { status }),
    options,
  );
}

/** Fails the first `times` attempts to load the list, then lets the next handler answer. */
export function failToLoadUsers(times: number, respond: () => Response) {
  let failures = 0;
  return http.get(url, () => (failures++ < times ? respond() : undefined));
}
