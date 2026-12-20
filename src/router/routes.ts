import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('pages/CampaignMenu.vue'),
  },
  { path: '/new', name: 'new', component: () => import('pages/CampaignMenu.vue') },
  {
    path: '/',
    meta: { gameplay: true },
    component: () => import('layouts/MainLayout.vue'),
    children: [
      { path: 'market', name: 'market', component: () => import('pages/market/index.vue') },
      { path: 'map', name: 'map', component: () => import('pages/map/index.vue') },
      { path: 'bank', name: 'bank', component: () => import('pages/bank/index.vue') },
      { path: 'profile', name: 'profile', component: () => import('pages/profile/index.vue') },
    ],
  },
  { path: '/:catchAll(.*)*', redirect: '/' },
];

if (import.meta.env.DEV) {
  routes.unshift({
    path: '/lab/territories',
    component: () => import('pages/territory-lab/index.vue'),
  });
}

export default routes;
