<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore } from 'stores/game';
import { healthStatus } from 'domain/health';
import type { RecoveryMethod } from 'domain/engine';
import type { FailureCode } from 'types';
import { t } from 'src/presentation/i18n';
import { money } from 'src/presentation/format';
import { failureText } from 'src/presentation/errors';
import { healthLabel, healthWarning } from 'src/presentation/health';
import { notify } from 'src/presentation/notify';
import BaseDialog from './BaseDialog.vue';
import SectionHeading from './SectionHeading.vue';
import clinic from 'src/assets/events/clinic.jpg';
import diner from 'src/assets/events/diner.jpg';

const show = defineModel<boolean>({ required: true });
const game = useGameStore();
const status = computed(() => healthStatus(game.health));
const choices = computed(() => [
  { method: 'lieLow' as const, title: t('Lie low'), art: diner, plan: game.restPlan },
  {
    method: 'treatment' as const,
    title: t('Medical treatment'),
    art: clinic,
    plan: game.treatmentPlan,
  },
]);

function reasonText(reason: FailureCode) {
  return reason === 'deadline'
    ? t('Clear your debt before spending another day.')
    : failureText(reason);
}

function choose(method: RecoveryMethod) {
  if (!game.recover(method)) return;
  show.value = false;
  if (!game.collecting && !game.problem) {
    notify({
      type: 'day',
      message: t('Day {day}', { day: game.day }),
      caption: t('Health: {health}/{max} · Heat: {heat}/10', {
        health: game.health.current,
        max: game.health.max,
        heat: game.heat,
      }),
    });
  }
}
</script>

<template>
  <BaseDialog v-model="show" variant="encounter" :title="t('Recovery')">
    <template #header="{ titleId }">
      <SectionHeading
        class="section-heading--ink"
        :title-id="titleId"
        :title="t('Recovery')"
        :subtitle="t('{city} · Day {day}', { city: t(game.city.name), day: game.day })"
      />
    </template>
    <div class="recovery-body">
      <div class="health-summary" :data-condition="status">
        <div>
          <span>{{ t('Health') }} · {{ healthLabel(game.health) }}</span
          ><strong class="mono">{{ game.health.current }} / {{ game.health.max }}</strong>
        </div>
        <progress :value="game.health.current" :max="game.health.max" :aria-label="t('Health')" />
        <p v-if="status !== 'healthy'">{{ healthWarning(game.health) }}</p>
        <p v-if="game.health.emergencyUsed">{{ t('Emergency treatment already used.') }}</p>
      </div>
      <article v-for="choice in choices" :key="choice.method" class="recovery-choice">
        <img :src="choice.art" alt="" width="120" height="100" />
        <div class="recovery-details">
          <h3>{{ choice.title }}</h3>
          <div class="recovery-effects">
            <span v-if="choice.plan.gain" class="health-gain">{{
              t('+{amount} health', { amount: choice.plan.gain })
            }}</span>
            <span v-if="choice.plan.heat">{{
              t('−{amount} Heat', { amount: choice.plan.heat })
            }}</span>
            <span>{{ choice.plan.cost ? money(choice.plan.cost) : t('Free') }}</span>
            <span>{{ t('1 day') }}</span>
          </div>
          <p v-if="choice.plan.reason" class="recovery-reason">
            {{ reasonText(choice.plan.reason) }}
          </p>
          <p v-else>
            {{
              t('Health after: {health}/{max}', {
                health: game.health.current + choice.plan.gain,
                max: game.health.max,
              })
            }}<template v-if="choice.plan.cost">
              ·
              {{
                t('Cash after: {amount}', { amount: money(game.cash - choice.plan.cost) })
              }}</template
            >
          </p>
          <button
            type="button"
            class="section-action section-action--block"
            :disabled="!!choice.plan.reason"
            @click="choose(choice.method)"
          >
            {{
              choice.plan.cost
                ? t('Treat for {amount}', { amount: money(choice.plan.cost) })
                : t('Rest for one day')
            }}
          </button>
        </div>
      </article>
      <p class="recovery-note">
        {{ t('Both actions advance one day. Normal market, interest and Heat changes apply.') }}
      </p>
      <button type="button" class="section-action section-action--block" @click="show = false">
        {{ t('Go back') }}
      </button>
    </div>
  </BaseDialog>
</template>

<style scoped lang="scss">
.recovery-body {
  display: grid;
  gap: 12px;
  padding: 16px;
}
.health-summary {
  padding: 12px;
  border: 1px solid var(--stroke-2);
  background: #101011;
  --condition-color: #9bab75;
}
.health-summary[data-condition='injured'] {
  --condition-color: #d7b16e;
}
.health-summary[data-condition='critical'] {
  --condition-color: var(--wine-soft);
}
.health-summary > div {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  color: var(--condition-color);
  font-weight: 700;
}
.health-summary strong {
  flex-shrink: 0;
  white-space: nowrap;
}
progress {
  display: block;
  width: 100%;
  height: 7px;
  margin-top: 8px;
  accent-color: var(--condition-color);
}
.recovery-choice {
  display: grid;
  grid-template-columns: minmax(72px, 0.9fr) minmax(0, 2fr);
  border: 1px solid var(--stroke-2);
  background: linear-gradient(160deg, #1d1d1e, #101011);
  overflow: hidden;
}
.recovery-choice img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}
.recovery-details {
  display: grid;
  gap: 7px;
  padding: 10px;
  min-width: 0;
}
h3 {
  margin: 0;
  color: var(--paper);
  font: 800 var(--fs-md)/1.2 var(--display);
  text-transform: uppercase;
}
.recovery-effects {
  display: flex;
  flex-wrap: wrap;
  gap: 5px 10px;
  color: var(--gold-soft);
  font-size: var(--fs-sm);
  font-weight: 650;
}
.health-gain {
  color: var(--forest-soft);
}
p {
  margin: 0;
  color: var(--muted);
  font-size: var(--fs-note);
  line-height: 1.4;
}
.health-summary p {
  margin-top: 8px;
}
.recovery-reason {
  color: var(--wine-soft);
}
.recovery-details button {
  min-height: 38px;
  white-space: normal;
}
@container event (max-width: 340px) {
  .recovery-body {
    padding: 10px;
    gap: 8px;
  }
  .recovery-choice {
    grid-template-columns: 72px minmax(0, 1fr);
  }
  .recovery-details {
    padding: 8px;
  }
}
</style>
