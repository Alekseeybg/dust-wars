<script setup lang="ts">
import { t } from 'src/presentation/i18n';

import { computed, ref, nextTick, useTemplateRef, watch } from 'vue';
import { useGameStore } from 'stores/game';
import { ENCOUNTERS, type EncounterId } from 'data/encounters';
import { outcomeMessage, presentChoices } from 'src/presentation/encounters';
import { money } from 'src/presentation/format';
import BaseDialog from './BaseDialog.vue';
import SectionHeading from './SectionHeading.vue';
import { vFeedback } from 'src/presentation/feedback';
import TutorialSpotlight from './TutorialSpotlight.vue';
import TutorialArrow from './TutorialArrow.vue';

import robbery from 'src/assets/events/robbery.jpg';
import stranger from 'src/assets/events/stranger.jpg';
import crate from 'src/assets/events/crate.jpg';
import checkpoint from 'src/assets/events/checkpoint.webp';
import merchant from 'src/assets/events/merchant.jpg';
import rumors from 'src/assets/events/rumors.jpg';
import clinic from 'src/assets/events/clinic.jpg';
import shift from 'src/assets/events/shift.jpg';
import wallet from 'src/assets/events/wallet.webp';
import diner from 'src/assets/events/diner.jpg';

const illustrations = {
  robbery,
  stranger,
  crate,
  checkpoint,
  merchant,
  rumors,
  clinic,
  shift,
  wallet,
  diner,
} satisfies Record<EncounterId, string>;
const game = useGameStore();
const guided = computed(() => game.tutorial === 'encounter' || game.tutorial === 'encounterResult');
const localResult = ref<{
  id: EncounterId;
  message: string;
  tone: 'neutral' | 'danger' | 'reward';
} | null>(null);
const result = computed(() => {
  if (localResult.value) return localResult.value;
  if (game.tutorial !== 'encounterResult') return null;
  const encounter = game.events.findLast((event) => event.type === 'encounter');
  return encounter?.type === 'encounter'
    ? {
        id: encounter.outcome.id,
        message: outcomeMessage(encounter.outcome),
        tone: 'neutral' as const,
      }
    : null;
});
const scene = computed(() => {
  if (game.phase === 'lost') return null;
  const id = game.pendingEncounter ?? result.value?.id;
  return id ? { ...ENCOUNTERS[id], art: illustrations[id] } : null;
});
const choices = computed(() => presentChoices(game));
const continueButton = useTemplateRef<HTMLButtonElement>('continueButton');

async function choose(index: number) {
  const id = game.pendingEncounter;
  if (!id) return;
  const before = {
    cash: game.cash,
    health: game.health.current,
    heat: game.heat,
    cargo: game.cargoUsed,
  };
  const message = game.chooseEncounter(index);
  if (!message || game.discovery || game.phase === 'lost') return;
  const danger =
    game.health.current < before.health || game.heat > before.heat || game.cargoUsed < before.cargo;
  const reward =
    game.cash > before.cash ||
    game.health.current > before.health ||
    game.heat < before.heat ||
    game.cargoUsed > before.cargo;
  const encounter = game.events.findLast((event) => event.type === 'encounter');
  const gainedInformation = !!encounter?.outcome.effect.report;
  const cashLoss = game.cash < before.cash && !reward && !gainedInformation;
  localResult.value = {
    id,
    message,
    tone: danger || cashLoss ? 'danger' : reward || gainedInformation ? 'reward' : 'neutral',
  };
  await nextTick();
  continueButton.value?.focus();
}
function continueEncounter() {
  localResult.value = null;
  if (game.tutorial === 'encounterResult') game.nextTutorial();
}
watch(
  () => game.tutorial,
  (step, previous) => {
    if (!step && previous === 'encounterResult') localResult.value = null;
  },
);
</script>

<template>
  <BaseDialog
    v-if="scene"
    :model-value="true"
    persistent
    variant="encounter"
    :tone="result?.tone ?? 'neutral'"
    :title="t(scene.title)"
  >
    <template #header="{ titleId }">
      <SectionHeading
        class="section-heading--ink"
        :title-id="titleId"
        :title="t(scene.title)"
        :subtitle="t('{city} · Day {day}', { city: t(game.city.name), day: game.day })"
      />
    </template>
    <div
      class="scene"
      :class="{ 'scene--tutorial': guided }"
      :style="{ '--scene': 'url(' + scene.art + ')' }"
    ></div>
    <div class="encounter">
      <dl class="event-stats">
        <div>
          <dt>{{ t('Cash') }}</dt>
          <dd v-feedback="game.cash">{{ money(game.cash) }}</dd>
        </div>
        <div>
          <dt>{{ t('Health') }}</dt>
          <dd v-feedback="game.health.current">{{ game.health.current }}</dd>
        </div>
        <div>
          <dt>{{ t('Heat') }}</dt>
          <dd v-feedback.inverse="game.heat">{{ game.heat }}</dd>
        </div>
        <div>
          <dt>{{ t('Free space') }}</dt>
          <dd v-feedback.gold="game.freeCapacity">{{ game.freeCapacity }}{{ t('g') }}</dd>
        </div>
      </dl>
      <template v-if="result">
        <p role="status" class="encounter-outcome" :data-tone="result.tone">{{ result.message }}</p>
        <div v-if="game.tutorial === 'encounterResult'" class="encounter-tutorial-pointer">
          <TutorialArrow />
        </div>
        <button
          ref="continueButton"
          type="button"
          class="section-action section-action--block section-action--accent"
          @click="continueEncounter"
        >
          {{ t('Continue') }}
        </button>
      </template>
      <template v-else>
        <p>{{ t(scene.story) }}</p>
        <div v-if="game.tutorial === 'encounter'" class="encounter-tutorial-pointer">
          <TutorialArrow />
        </div>
        <button
          v-for="(choice, i) in choices"
          :key="choice.label"
          type="button"
          class="section-action choice"
          :disabled="!!choice.blocked"
          @click="choose(i)"
        >
          <span>{{ choice.label }}</span>
          <span class="effects">{{ choice.blocked || choice.hint }}</span>
        </button>
      </template>
    </div>
    <template v-if="guided" #companion>
      <TutorialSpotlight encounter />
    </template>
  </BaseDialog>
  <slot v-else />
</template>

<style scoped lang="scss">
.encounter-tutorial-pointer {
  display: flex;
  justify-content: center;
  height: 26px;
  align-items: center;
}
.encounter-tutorial-pointer :deep(.tutorial-arrow) {
  transform: scale(0.75);
}
.scene {
  flex: none;
  aspect-ratio: 2/1;
  background:
    linear-gradient(0deg, #08080a, transparent 16%),
    var(--print-grain),
    var(--scene) center / cover no-repeat;
  box-shadow: inset 0 -12px 22px -12px #000;
}
@media (max-width: 959px) {
  .scene--tutorial {
    aspect-ratio: 3.3/1;
  }
}
.encounter {
  display: grid;
  gap: 8px;
  padding: 16px 20px 20px;
  background: transparent;
}
dl.event-stats {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
dd {
  font-family: var(--mono);
}
p {
  font-size: var(--fs-sm);
  line-height: 1.55;
  margin: 5px 0 9px;
}
.encounter-outcome {
  --outcome-accent: var(--gold-soft);
  padding: 9px 10px;
  border-left: 3px solid var(--outcome-accent);
  background: #171717;
}
.encounter-outcome[data-tone='danger'] {
  --outcome-accent: var(--wine-soft);
}
.encounter-outcome[data-tone='reward'] {
  --outcome-accent: var(--forest-soft);
}
@media (prefers-reduced-motion: no-preference) {
  .encounter-outcome {
    animation: outcome-arrive 380ms ease-out both;
  }
  @keyframes outcome-arrive {
    from {
      opacity: 0.6;
      translate: -5px 0;
      box-shadow: inset 12px 0 15px -15px var(--outcome-accent);
    }
  }
}
.choice {
  width: 100%;
  padding: 12px;
  min-height: 44px;
  white-space: normal;
  flex-wrap: wrap;
  text-transform: none;
  font-size: var(--fs-control);
  letter-spacing: 0;
  font-weight: 600;
  line-height: 1.4;
  justify-content: space-between;
  text-align: left;
  color: var(--paper);
  border-left: 3px solid var(--ember);
  background: linear-gradient(115deg, #222126 0 12%, #171719 12%);
  &:hover:enabled,
  &:focus-visible {
    border-left-color: #ffcd67;
    background: linear-gradient(115deg, #382116, #19191b 65%);
  }
  &:disabled {
    border-left-color: #555;
  }
}
p[role='status'] {
  border-left: 3px solid var(--ember);
  padding-left: 12px;
}
.effects {
  font-size: var(--fs-detail);
  font-weight: 500;
  color: var(--gold-soft);
}
.choice:disabled .effects {
  color: inherit;
}
@media (max-width: 480px) {
  .encounter {
    padding: 12px;
  }
  .choice {
    align-items: flex-start;
    flex-direction: column;
    gap: 3px;
    padding: 9px 12px;
  }
  dl.event-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    row-gap: 8px;
    div:nth-child(odd) {
      border-left: none;
    }
  }
}
@container event (max-width: 325px) {
  dl.event-stats {
    grid-template-columns: 1fr;
  }
}
</style>
