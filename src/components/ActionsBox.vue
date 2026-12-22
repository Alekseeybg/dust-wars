<script setup lang="ts">
import { t } from 'src/presentation/i18n';

import { computed, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { notify } from 'src/presentation/notify';
import { useGameStore } from 'stores/game';
import RunConfirmation from './RunConfirmation.vue';
import Panel from './Panel.vue';
import SectionHeading from './SectionHeading.vue';
import RecoveryDialog from './RecoveryDialog.vue';
import { healthStatus, injuryDamage } from 'domain/health';
import { CONFIG } from 'data/config';
import { localVendor } from 'domain/equipment';

import { money } from 'src/presentation/format';
import { vFeedback } from 'src/presentation/feedback';

const game = useGameStore();
const { city, day, debt, finalDay, nextInterest } = storeToRefs(game);
const confirmingEnd = ref(false);
const recovering = ref(false);
const equipmentVendor = computed(() => localVendor(game));
watch([day, debt, () => game.seed], () => {
  confirmingEnd.value = false;
  recovering.value = false;
});

function nextDay() {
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
    <template #header
      ><SectionHeading illustration="taxi" :title="t('Actions')" :subtitle="t(city.name)"
    /></template>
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
        @click="finalDay ? (confirmingEnd = true) : nextDay()"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3 4h10v9H3zM5 2v4M11 2v4M3 7h10M8 9v2M7 10h2" />
        </svg>
        <span>{{ finalDay ? t('End final day') : t('Next Day') }}</span>
        <span class="actions__meta mono">{{ finalDay ? t('End run') : t('+1 day') }}</span>
      </button>
      <RunConfirmation
        v-model="confirmingEnd"
        :title="t('End final day')"
        :message="
          t('Ending today with unpaid debt ends your run. You can still sell cargo and repay.')
        "
        :action="t('End run')"
        @confirm="nextDay"
      />
      <button
        class="section-action section-action--block actions__button actions__cooldown"
        type="button"
        :aria-label="t('Recovery')"
        @click="!game.requestCollection() && (recovering = true)"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3 4h10v10H3zM6 4V2h4v2M8 6v6M5 9h6" />
        </svg>
        <span>{{ t('Recovery') }}</span>
        <span
          v-feedback="game.health.current"
          class="actions__meta recovery-status"
          :data-condition="healthStatus(game.health)"
          >{{ game.health.current }}/{{ game.health.max }} {{ t('Health') }}</span
        >
      </button>
      <RecoveryDialog v-model="recovering" />
      <button
        v-if="equipmentVendor"
        type="button"
        class="section-action section-action--block actions__button actions__shop"
        @click="$router.push({ path: '/profile', query: { view: 'equipment', shop: '1' } })"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path
            d="M2 6h12v8H2zM1 6l2-4h10l2 4M6 14V9h4v5M1 6c0 3 4 3 4 0 0 3 6 3 6 0 0 3 4 3 4 0"
          />
        </svg>
        <span>{{ t('Equipment shop') }}</span>
      </button>
      <button
        v-if="game.canWorkStreetJob"
        type="button"
        class="section-action section-action--block actions__button actions__job"
        @click="game.workStreetJob()"
      >
        <span>{{ t('Street job') }}</span
        ><span class="actions__meta mono"
          >+{{ money(CONFIG.JOB_PAY) }} ·
          {{
            t('−{amount} health', { amount: injuryDamage(game.health, CONFIG.HEALTH_JOB_DAMAGE) })
          }}
          {{ t('· 1 day') }}</span
        >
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
.actions__cooldown {
  color: var(--gold-soft);
  border-color: #67553a;
}
.actions__cooldown .actions__meta {
  color: var(--muted);
}
.actions__cooldown .recovery-status[data-condition='injured'] {
  color: var(--gold-soft);
}
.actions__cooldown .recovery-status[data-condition='critical'] {
  color: var(--wine-soft);
}
.actions__meta {
  margin-left: auto;
  font-size: var(--fs-note);
  font-weight: 500;
  letter-spacing: 0;
  text-transform: none;
}
.actions__button {
  min-height: 54px;
  padding-inline: 15px;
  font-size: var(--fs-control);
  color: var(--text);
  background: linear-gradient(115deg, #29292b 0 18%, #1a1a1b 18% 80%, #131314 80%);
  border-color: #414141;
  border-radius: 3px;
}
.actions__button svg {
  width: 21px;
  height: 21px;
}
.actions__button .actions__meta {
  color: #bcbcbc;
}
.actions__job,
.actions__cooldown,
.actions__shop {
  flex-wrap: wrap;
  white-space: normal;
}
.actions__travel {
  min-height: 54px;
  color: #f0d39a;
  font: 800 var(--fs-lg)/1 var(--display);
  background: var(--print-grain), linear-gradient(115deg, #5c4826, #392d1c 70%, #46371e);
  border-color: #947341;
  box-shadow:
    inset 0 1px #e8c78836,
    0 3px 10px #0005;
}
.actions__travel .actions__meta {
  font-family: var(--sans);
  color: inherit;
  font-weight: 600;
}
.actions__travel:hover:not(:disabled) {
  color: #ffedc5;
  border-color: #c29b5a;
  background: var(--print-grain), linear-gradient(115deg, #70582e, #514024);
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
  .actions__job {
    grid-column: 1/-1;
  }
  .actions__shop {
    grid-column: 1/-1;
  }
  .actions__cooldown {
    grid-column: 1/-1;
  }
}
@media (max-width: 560px) {
  .actions__button:not(.actions__job) .actions__meta {
    display: none;
  }
  .actions__button.actions__cooldown .actions__meta {
    display: inline;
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
