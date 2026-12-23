import type { RouteComponent, RouteRecordRaw } from 'vue-router';
import CampaignMenu from 'pages/CampaignMenu.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: CampaignMenu,
  },
  { path: '/new', name: 'new', component: CampaignMenu },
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
  // The full checkout includes the prototype. The lightweight source ZIP omits it.
  const territoryLab = import.meta.glob<RouteComponent>('../pages/territory-lab/index.vue', {
    import: 'default',
  })['../pages/territory-lab/index.vue'];
  if (territoryLab) routes.unshift({ path: '/lab/territories', component: territoryLab });
}

export default routes;
