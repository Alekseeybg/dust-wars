<script setup lang="ts">
import { t } from 'src/presentation/i18n';

import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useGameStore } from 'stores/game';
import { tradeQuote } from 'domain/pricing';
import { goalSummary } from 'domain/goals';
import { money } from 'src/presentation/format';
import DestinationArt from './DestinationArt.vue';
import collectorUrl from 'src/assets/events/collector.webp';
import clinicUrl from 'src/assets/events/clinic.jpg';
import BaseDialog from './BaseDialog.vue';
import SectionHeading from './SectionHeading.vue';
import GoalProgressMeter from './GoalProgressMeter.vue';

const game = useGameStore();
const emit = defineEmits<{ visibility: [visible: boolean] }>();
const router = useRouter();
const lost = computed(() => game.phase === 'lost');
const healthLost = computed(
  () => lost.value && game.health.current === 0 && game.health.emergencyUsed,
);
const title = computed(() =>
  !lost.value
    ? t('Debt cleared')
    : healthLost.value
      ? t('Critical injuries')
      : game.collections.missedDay === game.day
        ? t('Too many missed payments')
        : t('Deadline missed'),
);
const visible = ref(lost.value);
watch(visible, (value) => emit('visibility', value), { immediate: true, flush: 'sync' });
watch(
  () => game.phase,
  (phase, previous) => {
    visible.value = phase === 'lost' || (previous === 'survival' && phase === 'building');
  },
  { flush: 'sync' },
);
const cargoValue = computed(() =>
  game.cargoGroups.reduce(
    (sum, group) => sum + tradeQuote(game, group.id, 'sell', group.total).total,
    0,
  ),
);

function proceed() {
  if (lost.value) {
    void router.replace('/new');
    return;
  }
  visible.value = false;
}
function reviewGoals() {
  visible.value = false;
  const summary = goalSummary(game);
  void router.push({
    path: '/profile',
    query: { view: 'goals', filter: summary.completed < summary.total ? 'remaining' : undefined },
  });
}
</script>
<template>
  <BaseDialog
    v-model="visible"
    variant="survival"
    :tone="lost ? 'danger' : 'reward'"
    persistent
    :title="title"
  >
    <template #header="{ titleId }">
      <SectionHeading
        class="section-heading--ink"
        :title-id="titleId"
        :title="title"
        :subtitle="t('Day {day} · {city}', { day: game.day, city: t(game.city.name) })"
      />
    </template>
    <div class="scene" aria-hidden="true">
      <img v-if="lost" :src="healthLost ? clinicUrl : collectorUrl" alt="" />
      <DestinationArt v-else :city="game.cityId" />
    </div>
    <div class="result" :class="{ lost }">
      <p>
        {{
          lost
            ? healthLost
              ? t('You did not survive your injuries. Your run is over.')
              : t('The loan shark called in the debt. Your run is over.')
            : game.goals.completion
              ? t('You paid off the loan shark and completed all Dust Wars campaign goals.')
              : t(
                  'You paid off the loan shark. Keep trading without interest or a deadline and complete your Dust Wars campaign goals.',
                )
        }}
      </p>
      <dl>
        <div>
          <dt>{{ t('Trades') }}</dt>
          <dd>{{ game.tradeCount }}</dd>
        </div>
        <div>
          <dt>{{ t('Cash') }}</dt>
          <dd>{{ money(game.cash) }}</dd>
        </div>
        <div v-if="game.unlockedFeatures.bank">
          <dt>{{ t('Bank balance') }}</dt>
          <dd>{{ money(game.bank.balance) }}</dd>
        </div>
        <div>
          <dt>{{ t('Cargo at local prices') }}</dt>
          <dd>{{ money(cargoValue) }}</dd>
        </div>
        <div>
          <dt>{{ t('Unpaid debt') }}</dt>
          <dd :class="lost ? 'loss' : 'paid'">{{ money(game.debt) }}</dd>
        </div>
      </dl>
      <GoalProgressMeter compact />
      <div class="result-actions">
        <button
          v-if="!lost"
          type="button"
          class="section-action section-action--block"
          @click="reviewGoals"
        >
          {{ t('Review goals') }}
        </button>
        <button
          type="button"
          class="section-action section-action--block section-action--accent"
          @click="proceed"
        >
          {{ lost ? t('Start new run') : t('Continue trading') }}
        </button>
      </div>
    </div>
  </BaseDialog>
</template>
<style scoped>
.scene {
  position: relative;
  flex: none;
  height: clamp(90px, 22dvh, 220px);
}
.scene > * {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 16%;
}
.scene::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(transparent 65%, #101012), var(--print-grain);
}
.result {
  padding: 20px;
  font-size: var(--fs-control);
  line-height: 1.55;
  --outcome: var(--forest-soft);
}
.lost {
  --outcome: var(--wine-soft);
}
p {
  margin: 0;
  color: var(--paper);
  padding-left: 12px;
  border-left: 3px solid var(--outcome);
}
dl {
  margin: 16px 0;
  background: #080809;
  padding-inline: 12px;
}
dl div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-top: 1px solid var(--stroke);
}
dt {
  color: #d3c8b7;
  font: 700 var(--fs-base)/1.2 var(--display);
  text-transform: uppercase;
}
dd {
  margin: 0;
  font: 600 var(--fs-base) var(--mono);
  white-space: nowrap;
}
.loss {
  color: var(--wine-soft);
}
.paid {
  color: var(--forest-soft);
}
.result-actions {
  display: grid;
  gap: 8px;
  margin-top: 12px;
}
</style>
