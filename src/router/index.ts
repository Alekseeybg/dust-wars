import { createRouter, createWebHistory } from 'vue-router';
import { useGameStore } from 'stores/game';
import routes from './routes';

const router = createRouter({
  scrollBehavior: () => ({ left: 0, top: 0 }),
  routes,
  history: createWebHistory(),
});

router.beforeEach(async (to) => {
  const game = useGameStore();
  if (to.meta.gameplay) return (await game.openCampaign()) || '/';
  if (game.playing && game.problem) return false;
  return true;
});
router.afterEach((to, from, failure) => {
  if (!failure && from.meta.gameplay && !to.meta.gameplay) useGameStore().leave();
});
export default router;
