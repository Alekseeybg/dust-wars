<script setup lang="ts">
import { t } from 'src/presentation/i18n';

import { ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { notify } from 'src/presentation/notify';
import { useGameStore } from 'stores/game';
import Panel from './Panel.vue';
import SectionHeading from './SectionHeading.vue';
import { CONFIG } from 'data/config';

import { money } from 'src/presentation/format';

const game = useGameStore();
const { city, day, debt, finalDay, nextInterest } = storeToRefs(game);
const confirmingEnd = ref(false);
watch([day, debt, () => game.seed], () => {
  confirmingEnd.value = false;
});

function nextDay() {
  if (finalDay.value && !confirmingEnd.value) {
    confirmingEnd.value = true;
    return;
  }
  if (game.requestCollection()) return;
  const interest = nextInterest.value;
  game.advanceDay();
  if (game.phase === 'lost' || game.collecting) return;
  notify({
    type: finalDay.value ? 'warning' : 'day',
    message: finalDay.value
      ? t('Final day. Clear your debt before ending the day.')
      : t(interest ? 'Day {day} · {amount} interest' : 'Day {day}', {
          day: day.value,
          amount: money(interest),
        }),
  });
}
</script>

<template>
  <Panel class="actions-box" :title="t('Actions')" variant="sidebar">
    <template #header><SectionHeading :title="t('Actions')" :subtitle="t(city.name)" /></template>
    <div class="actions">
      <button
        class="section-action section-action--block actions__button actions__travel"
        type="button"
        @click="!game.requestCollection() && $router.push('/map')"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="m2 4 4-2 4 2 4-2v10l-4 2-4-2-4 2zM6 2v10M10 4v10" />
        </svg>
        <span>{{ t('Travel') }}</span
        ><span class="actions__meta">{{ t('View map') }}</span>
      </button>
      <button
        class="section-action section-action--block actions__button"
        type="button"
        v-if="!confirmingEnd"
        @click="nextDay"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3 4h10v9H3zM5 2v4M11 2v4M3 7h10M8 9v2M7 10h2" />
        </svg>
        <span>{{ finalDay ? t('End final day') : t('Next Day') }}</span>
        <span class="actions__meta mono">{{ finalDay ? t('End run') : t('+1 day') }}</span>
      </button>
      <div v-else class="confirm-end">
        <p>
          {{
            t('Ending today with unpaid debt ends your run. You can still sell cargo and repay.')
          }}
        </p>
        <button type="button" class="section-action" @click="confirmingEnd = false">
          {{ t('Go back') }}
        </button>
        <button type="button" class="section-action" @click="nextDay">{{ t('End run') }}</button>
      </div>
      <button
        v-if="game.canWorkStreetJob"
        type="button"
        class="section-action section-action--block actions__button actions__job"
        @click="game.workStreetJob()"
      >
        <span>{{ t('Street job') }}</span
        ><span class="actions__meta mono">+{{ money(CONFIG.JOB_PAY) }} {{ t('· 1 day') }}</span>
      </button>
    </div>
  </Panel>
</template>
<style lang="scss" scoped>
.actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.actions__button {
  justify-content: flex-start;
  gap: 10px;
}
.actions__meta {
  margin-left: auto;
  font-size: var(--fs-note);
  font-weight: 500;
  letter-spacing: 0;
  text-transform: none;
}
.confirm-end {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.confirm-end p {
  grid-column: 1/-1;
  margin: 0;
  color: var(--wine-soft);
}

.confirm-end p {
  font-size: var(--fs-note);
}
.actions__button {
  min-height: 54px;
  padding-inline: 15px;
  font-size: var(--fs-control);
  color: var(--text);
  background: linear-gradient(#292929, #191919);
  border-color: #414141;
  border-radius: 9px;
}
.actions__button svg {
  width: 21px;
  height: 21px;
}
.actions__button .actions__meta {
  color: #bcbcbc;
}
.actions__travel {
  min-height: 62px;
  color: #1b150b;
  font-size: var(--fs-base);
  background: linear-gradient(#ffd27b, #e9a43c);
  border-color: #ffce75;
  box-shadow:
    inset 0 1px #ffe2aa,
    0 3px 10px #0005;
}
.actions__travel .actions__meta {
  color: inherit;
  font-weight: 600;
}
.actions__travel:hover:not(:disabled) {
  color: #17120a;
  border-color: #ffda90;
  background: linear-gradient(#ffdf99, #f6b449);
}
.actions__button:active:not(:disabled) {
  box-shadow: inset 0 2px 6px #0004;
}
@media (max-width: 1040px) {
  .actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .actions__button {
    min-height: 54px;
    justify-content: center;
  }
  .actions:has(.confirm-end) .actions__travel,
  .actions__job,
  .confirm-end {
    grid-column: 1/-1;
  }
}
@media (max-width: 560px) {
  .actions__button:not(.actions__job) .actions__meta {
    display: none;
  }
  .actions__button {
    padding-inline: 6px;
    gap: 6px;
    font-size: 13px;
  }
  .actions__button svg {
    width: 17px;
    height: 17px;
  }
}
</style>
