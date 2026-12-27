import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/vue-query';
import type { Ref } from 'vue';
import { client, unwrap } from '../../api/client.ts';
import type { paths } from '../../api/schema.d.ts';

/** The only file in this feature that talks to the backend. */

type UsersRoute = paths['/api/v1/users'];
export type UserList = UsersRoute['get']['responses'][200]['content']['application/json'];
export type User = UserList['items'][number];
export type NewUser = NonNullable<
  UsersRoute['post']['requestBody']
>['content']['application/json'];

export const USERS_PER_PAGE = 10;

export function useUsers(page: Readonly<Ref<number>>) {
  return useQuery({
    // Loads again whenever the page changes.
    queryKey: ['users', page],
    queryFn: ({ signal }) =>
      unwrap(
        client.GET('/api/v1/users', {
          params: {
            query: { limit: USERS_PER_PAGE, offset: (page.value - 1) * USERS_PER_PAGE },
          },
          signal,
        }),
      ),
    // Keep showing the current page while the next one loads.
    placeholderData: keepPreviousData,
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (user: NewUser) => unwrap(client.POST('/api/v1/users', { body: user })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });
}
