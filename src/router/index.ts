import { createRouter, createWebHistory } from 'vue-router';
import { useGameStore } from 'stores/game';
import { updateStartup } from 'src/presentation/startup';
import routes from './routes';

const router = createRouter({
  scrollBehavior: () => ({ left: 0, top: 0 }),
  routes,
  history: createWebHistory(),
});

router.beforeEach(async (to) => {
  updateStartup('campaign');
  const game = useGameStore();
  const destination = to.meta.gameplay
    ? (await game.openCampaign()) || '/'
    : !(game.playing && game.problem);
  updateStartup('view');
  return destination;
});
router.afterEach((to, from, failure) => {
  if (!failure && from.meta.gameplay && !to.meta.gameplay) useGameStore().leave();
});
export default router;
