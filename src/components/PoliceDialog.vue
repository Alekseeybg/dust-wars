<script setup lang="ts">
import { computed } from 'vue';
import { CONFIG } from 'data/config';
import { useGameStore } from 'stores/game';
import { getDrug } from 'data/drugs';
import { t } from 'src/presentation/i18n';
import { money } from 'src/presentation/format';
import { notify } from 'src/presentation/notify';
import BaseDialog from './BaseDialog.vue';
import SectionHeading from './SectionHeading.vue';
import checkpoint from 'src/assets/events/checkpoint.webp';

const game = useGameStore();
const incident = computed(() => game.heatActivity.policeNotice);
const arrest = computed(() => incident.value?.kind === 'arrest');
const critical = computed(() => game.heatActivity.warningPending === 'critical');
const title = computed(() =>
  incident.value
    ? arrest.value
      ? t('Arrested')
      : t('Police stop')
    : critical.value
      ? t('Critical Heat')
      : t('Police attention'),
);
const lostQty = computed(() => incident.value?.cargo.reduce((sum, lot) => sum + lot.qty, 0) ?? 0);
const lostCost = computed(() => incident.value?.cargo.reduce((sum, lot) => sum + lot.cost, 0) ?? 0);

function proceed() {
  if (!incident.value) {
    game.dismissHeatWarning();
    return;
  }
  const wasArrest = arrest.value;
  if (game.resolvePoliceNotice() && wasArrest && game.phase !== 'lost' && !game.problem)
    notify({
      type: 'warning',
      message: t('Released from custody. Heat is now {level}/10.', { level: game.heat }),
    });
}
</script>
<template>
  <BaseDialog :model-value="true" persistent variant="encounter" tone="danger" :title="title">
    <template #header="{ titleId }">
      <SectionHeading
        class="section-heading--ink"
        :title-id="titleId"
        :title="title"
        :subtitle="t('{city} · Day {day}', { city: t(game.city.name), day: game.day })"
      />
    </template>
    <img :src="checkpoint" alt="" class="police-scene" />
    <div class="police-body">
      <template v-if="incident">
        <p v-if="arrest">
          {{
            t(
              'Police have arrested you. Your entire cargo has been seized. Debt interest continues, and any collection due while you are in custody will be missed.',
            )
          }}
        </p>
        <p v-else>
          {{
            lostQty
              ? t('Police stopped and searched you. Part of your cargo was confiscated.')
              : t('Police stopped and searched you, but found no cargo to confiscate.')
          }}
        </p>
        <dl class="event-stats">
          <div>
            <dt>{{ t('Confiscated cargo') }}</dt>
            <dd class="loss mono">{{ lostQty }}{{ t('g') }}</dd>
          </div>
          <div>
            <dt>{{ t('Purchase cost lost') }}</dt>
            <dd class="loss mono">{{ money(lostCost) }}</dd>
          </div>
          <div v-if="arrest">
            <dt>{{ t('Days in custody') }}</dt>
            <dd class="mono">{{ incident.custodyRemaining }}</dd>
          </div>
        </dl>
        <ul v-if="incident.cargo.length" class="confiscated">
          <li v-for="lot in incident.cargo" :key="lot.id">
            <span>{{ t(getDrug(lot.id).name) }}</span
            ><strong class="mono">−{{ lot.qty }}{{ t('g') }}</strong>
          </li>
        </ul>
        <p v-if="arrest" class="hint">
          {{
            t(
              'After release, Heat falls to at most {level}/10. Your cash and bank savings remain yours.',
              { level: CONFIG.HEAT_RELEASE_LEVEL },
            )
          }}
        </p>
      </template>
      <template v-else>
        <p>
          {{
            critical
              ? t(
                  'You are on the police radar. A trip at maximum Heat has a {chance}% chance of arrest.',
                  { chance: CONFIG.HEAT_ARREST_CHANCE },
                )
              : t(
                  'The police are watching more closely. Travelling while Heat is high risks searches and cargo confiscation.',
                )
          }}
        </p>
        <p class="hint">
          {{
            t('Lie low in any neighborhood for one day to reduce Heat by up to {amount}.', {
              amount: CONFIG.HEAT_LIE_LOW_REDUCTION,
            })
          }}
        </p>
      </template>
      <button
        type="button"
        class="section-action section-action--block"
        :class="arrest ? 'section-action--danger' : 'section-action--accent'"
        @click="proceed"
      >
        {{
          arrest && incident
            ? t('Serve {days} days in custody', { days: incident.custodyRemaining })
            : t('Continue')
        }}
      </button>
    </div>
  </BaseDialog>
</template>
<style scoped lang="scss">
.police-scene {
  width: 100%;
  height: clamp(125px, 25vh, 240px);
  object-fit: cover;
  object-position: center 45%;
}
.police-body {
  display: grid;
  gap: 12px;
  padding: 16px 18px 20px;
}
p,
dl,
dd {
  margin: 0;
}
p:first-child {
  padding-left: 12px;
  border-left: 3px solid var(--ember);
  font-size: var(--fs-sm);
  line-height: 1.55;
  color: var(--paper);
}
.hint {
  color: var(--muted);
  font-size: var(--fs-control);
  line-height: 1.45;
}
.loss {
  color: var(--wine-soft);
}
.confiscated {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
}
.confiscated li {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 6px 0;
  border-bottom: 1px solid var(--stroke);
  font-size: var(--fs-control);
}
.confiscated strong {
  color: var(--wine-soft);
}
.police-body button {
  white-space: normal;
  line-height: 1.3;
}
</style>
