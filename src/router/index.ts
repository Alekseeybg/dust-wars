import { createRouter, createWebHistory } from 'vue-router';
import { useGameStore } from 'stores/game';
import { updateStartup } from 'src/presentation/startup';
import routes from './routes';
import { tutorialRoute } from 'domain/tutorial';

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
  if (destination === true && game.tutorial && (game.playing || to.meta.gameplay)) {
    const step = game.tutorial;
    if (to.name === 'map' && (step === 'openHarlem' || step === 'openManhattan')) return true;
    const expected = tutorialRoute(step);
    if (to.name !== expected) return { name: expected };
  }
  return destination;
});
router.afterEach((to, from, failure) => {
  if (!failure && to.name === 'map') useGameStore().tutorialMapOpened();
  if (!failure && from.meta.gameplay && !to.meta.gameplay) useGameStore().leave();
});
export default router;
