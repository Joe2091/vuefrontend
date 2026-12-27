import type { RouteRecordRaw } from 'vue-router';
import HomePage from './features/home/HomePage.vue';
import UsersPage from './features/users/UsersPage.vue';
import NotFoundPage from './shared/NotFoundPage.vue';

/** Every page and its address. Links between them are in shared/AppLayout.vue. */
export const routes: RouteRecordRaw[] = [
  { path: '/', component: HomePage },
  { path: '/users', component: UsersPage },
  { path: '/:unknown(.*)*', component: NotFoundPage },
];
