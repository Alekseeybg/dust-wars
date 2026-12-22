<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { GOALS, GOAL_GROUPS } from 'data/goals';
import { goalProgress } from 'domain/goals';
import { useGameStore } from 'stores/game';
import { t } from 'src/presentation/i18n';
import { money } from 'src/presentation/format';
import GoalProgressMeter from 'components/GoalProgressMeter.vue';
import tradingArt from 'src/assets/market/bag.webp';
import streetArt from 'src/assets/events/robbery.jpg';
import financeArt from 'src/assets/events/wallet.webp';
import progressionArt from 'src/assets/events/rumors.jpg';
import { vFeedback, vMeter } from 'src/presentation/feedback';

const game = useGameStore();
const route = useRoute();
const router = useRouter();
const groupArt = {
  trading: tradingArt,
  streets: streetArt,
  finance: financeArt,
  progression: progressionArt,
};
const filters = ['all', 'remaining', 'completed'] as const;
const filter = computed(() =>
  route.query.filter === 'remaining' || route.query.filter === 'completed'
    ? route.query.filter
    : 'all',
);
function selectFilter(value: (typeof filters)[number]) {
  void router.replace({ query: { view: 'goals', filter: value === 'all' ? undefined : value } });
}
function filterLabel(value: (typeof filters)[number]) {
  return value === 'all'
    ? t('All goals')
    : value === 'remaining'
      ? t('Remaining goals')
      : t('Completed goals');
}
const groups = computed(() =>
  GOAL_GROUPS.map((group) => {
    const goals = GOALS.filter((goal) => goal.group === group.id).map((goal) => ({
      ...goal,
      ...goalProgress(game, goal),
    }));
    return {
      ...group,
      completed: goals.filter((goal) => goal.complete).length,
      total: goals.length,
      goals: goals.filter(
        (goal) =>
          filter.value === 'all' || (filter.value === 'completed' ? goal.complete : !goal.complete),
      ),
    };
  }).filter((group) => group.goals.length > 0),
);

function progressText(goal: { value: number; target: number; unit?: 'money' | 'xp' }) {
  if (goal.unit === 'money') return `${money(goal.value)} / ${money(goal.target)}`;
  return `${goal.value} / ${goal.target}${goal.unit === 'xp' ? ' XP' : ''}`;
}
</script>

<template>
  <section class="goals-panel" :aria-label="t('Campaign goals')">
    <GoalProgressMeter />
    <button
      v-if="game.goals.completion && game.phase === 'building'"
      type="button"
      class="section-action section-action--block"
      @click="router.replace({ query: { ...route.query, result: 'chapter' } })"
    >
      {{ t('View completion result') }}
    </button>
    <nav class="goal-filters" :aria-label="t('Filter goals')">
      <button
        v-for="entry in filters"
        :key="entry"
        type="button"
        class="section-action goal-filter"
        :class="{ 'is-active': filter === entry }"
        :aria-pressed="filter === entry"
        @click="selectFilter(entry)"
      >
        {{ filterLabel(entry) }}
      </button>
    </nav>
    <p v-if="!groups.length" class="empty-goals">
      {{
        filter === 'completed' ? t('No completed goals yet.') : t('All campaign goals completed')
      }}
    </p>
    <div v-else class="goal-groups" :class="{ 'goal-groups--all': filter === 'all' }">
      <section
        v-for="group in groups"
        :key="group.id"
        class="goal-group"
        :aria-label="t(group.name)"
      >
        <header class="group-heading" :style="{ '--group-art': `url(${groupArt[group.id]})` }">
          <h3>{{ t(group.name) }}</h3>
          <span v-feedback.gold="group.completed" class="mono"
            >{{ group.completed }}/{{ group.total }}</span
          >
        </header>
        <article
          v-for="goal in group.goals"
          :key="goal.id"
          v-feedback.surface.gold="goal.complete"
          class="goal-row"
          :class="{ 'goal-row--complete': goal.complete }"
        >
          <span class="goal-check" aria-hidden="true">{{ goal.complete ? '✓' : '' }}</span>
          <div class="goal-row__body">
            <div class="goal-row__heading">
              <h4>{{ t(goal.name) }}</h4>
              <span
                v-if="goal.complete || goal.target === 1"
                class="goal-status"
                :class="{ 'goal-status--pending': !goal.complete }"
                >{{ goal.complete ? t('Completed') : t('In progress') }}</span
              >
            </div>
            <div>
              <p>{{ t(goal.description, { amount: money(goal.target) }) }}</p>
              <p v-if="!goal.complete && goal.id === 'wordOnStreet'" class="goal-row__hint">
                {{
                  t(
                    'Buy a rumor during a street encounter, or equip a handset from Queens and request a report on the Travel map.',
                  )
                }}
              </p>
              <p v-if="!goal.complete && goal.id === 'heavyLoad'" class="goal-row__hint">
                {{
                  t(
                    'Repay the loan, reach City Legend and visit the private supplier in Manhattan.',
                  )
                }}
              </p>
            </div>
            <div v-if="goal.target > 1" class="goal-row__progress">
              <progress v-meter :value="goal.value" :max="goal.target" :aria-label="t(goal.name)" />
              <span v-feedback.gold="goal.value" class="mono">{{ progressText(goal) }}</span>
            </div>
          </div>
        </article>
      </section>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../../css/components/ink-frame';

.goals-panel {
  display: grid;
  gap: 16px;
}
.goal-filters {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.goal-filter {
  min-height: 34px;
  padding: 7px 12px;
  font-size: var(--fs-note);
  white-space: normal;
}
.goal-filter.is-active {
  color: var(--gold-soft);
  border-color: #9e7944;
  background: linear-gradient(160deg, #30302d, #171717);
  box-shadow: inset 0 -2px #bf9855;
}
.goal-groups {
  column-count: 2;
  column-gap: 14px;
}
.goal-groups:has(> :only-child) {
  column-count: 1;
}
.goal-groups--all {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  grid-auto-rows: 1fr;
  align-items: stretch;
}
.goal-group {
  position: relative;
  min-width: 0;
  border: 1px solid transparent;
  background: #111;
  @include ink-frame.frame;
}
.goal-groups:not(.goal-groups--all) .goal-group {
  break-inside: avoid;
  margin-bottom: 14px;
}
.goal-groups--all .goal-group {
  display: grid;
  grid-template-rows: auto;
  grid-auto-rows: 1fr;
}
.group-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  isolation: isolate;
  min-height: 58px;
  overflow: hidden;
  padding: 12px 14px;
  background: var(--print-grain), linear-gradient(150deg, #292929, #141414);
  border-bottom: 1px solid var(--stroke-2);
  gap: 8px;
}
.group-heading::before {
  content: '';
  position: absolute;
  z-index: -1;
  inset: 0 0 0 auto;
  width: 48%;
  background:
    var(--print-grain),
    linear-gradient(90deg, #181818 0%, transparent 58%, #080808a6),
    var(--group-art) center 43% / cover no-repeat;
}
.group-heading::after {
  content: '';
  position: absolute;
  inset: auto 0 0;
  height: 2px;
  pointer-events: none;
  background: linear-gradient(90deg, var(--gold-dim), var(--ember), transparent);
  mask: var(--brush);
}
.group-heading h3 {
  margin: 0;
  color: var(--paper);
  font: 800 var(--fs-lg)/1.15 var(--display);
  text-transform: uppercase;
  text-shadow:
    1px 2px #8f2d13,
    3px 4px #080808;
  transform: skewX(-5deg);
}
.group-heading span {
  font-size: var(--fs-note);
  color: var(--gold-soft);
  background: #080808dc;
  border: 1px solid #6c5940;
  border-radius: 2px;
  padding: 4px 7px;
  white-space: nowrap;
}
.goal-row {
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr);
  align-items: start;
  gap: 11px;
  padding: 13px 14px;
  border-bottom: 1px solid var(--stroke);
}
.goal-row:last-child {
  border-bottom: none;
}
.goal-row--complete {
  background: linear-gradient(90deg, #202020, #171717);
}
.goal-check {
  width: 22px;
  height: 22px;
  display: grid;
  place-items: center;
  border: 1px solid #575757;
  color: var(--gold-soft);
  background: #0c0c0c;
  font-weight: 700;
  border-radius: 3px;
}
.goal-row--complete .goal-check {
  border-color: #9a814a;
  background: #26241b;
}
.goal-row__body {
  display: grid;
  gap: 5px;
  min-width: 0;
}
.goal-groups--all .goal-row__body {
  align-self: stretch;
  grid-template-rows: auto auto 1fr;
}
.goal-row__heading {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 5px;
}
h4 {
  margin: 0;
  color: var(--paper);
  font: 800 var(--fs-md)/1.2 var(--display);
}
.goal-status {
  color: var(--forest-soft);
  font-size: var(--fs-note);
  font-weight: 600;
}
.goal-status--pending {
  color: var(--muted);
}
.goal-row p {
  margin: 0;
  color: var(--muted);
  font-size: var(--fs-note);
  line-height: 1.4;
}
.goal-row .goal-row__hint {
  margin-top: 5px;
  color: var(--gold-soft);
}
.goal-row__progress {
  display: grid;
  grid-template-columns: minmax(30px, 1fr) auto;
  align-items: center;
  gap: 8px;
  margin-top: 3px;
}
.goal-groups--all .goal-row__progress {
  align-self: end;
}
.goal-row__progress span {
  color: var(--paper);
  font-size: var(--fs-note);
  white-space: nowrap;
}
progress {
  display: block;
  width: 100%;
  height: 5px;
  border: 0;
  background: #080808;
  accent-color: #bf9855;
}
progress::-webkit-progress-bar {
  background: #080808;
  border-radius: 2px;
}
progress::-webkit-progress-value {
  background: #bf9855;
  border-radius: 2px;
}
.goal-row--complete progress::-webkit-progress-value {
  background: #91a471;
}
.empty-goals {
  border: 1px dashed var(--stroke-2);
  margin: 0;
  padding: 20px;
  color: var(--muted);
  text-align: center;
}
@media (max-width: 820px) {
  .goal-groups {
    column-count: 1;
  }
  .goal-groups--all {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 400px) {
  .goal-filter {
    flex: 1;
    padding-inline: 5px;
  }
  .goal-row {
    padding-inline: 10px;
    gap: 8px;
  }
  .goal-row__progress {
    grid-template-columns: 1fr;
  }
  .goal-row__progress span {
    justify-self: end;
  }
}
</style>
