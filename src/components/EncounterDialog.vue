<script setup lang="ts">
import { t } from 'src/presentation/i18n';

import { computed, ref, nextTick, useTemplateRef } from 'vue';
import { useGameStore } from 'stores/game';
import { ENCOUNTERS, type EncounterId } from 'data/encounters';
import { presentChoices } from 'src/presentation/encounters';
import { money } from 'src/presentation/format';
import BaseDialog from './BaseDialog.vue';
import SectionHeading from './SectionHeading.vue';

const game = useGameStore();
const result = ref<{ id: EncounterId; message: string } | null>(null);
const scene = computed(() => {
  const id = game.pendingEncounter ?? result.value?.id;
  return id ? ENCOUNTERS[id] : null;
});
const choices = computed(() => presentChoices(game));
const continueButton = useTemplateRef<HTMLButtonElement>('continueButton');

async function choose(index: number) {
  const id = game.pendingEncounter;
  if (!id) return;
  const message = game.chooseEncounter(index);
  if (!message || game.discovery) return;
  result.value = { id, message };
  await nextTick();
  continueButton.value?.focus();
}
</script>

<template>
  <BaseDialog
    v-if="scene"
    :model-value="true"
    persistent
    variant="encounter"
    :title="t(scene.title)"
  >
    <template #header="{ titleId }">
      <SectionHeading
        :title-id="titleId"
        :title="t(scene.title)"
        :subtitle="t('{city} · Day {day}', { city: t(game.city.name), day: game.day })"
      />
    </template>
    <div class="scene" :style="{ backgroundPosition: scene.scene }"></div>
    <div class="encounter">
      <dl>
        <div>
          <dt>{{ t('Cash') }}</dt>
          <dd>{{ money(game.cash) }}</dd>
        </div>
        <div>
          <dt>{{ t('Health') }}</dt>
          <dd>{{ game.health.current }}</dd>
        </div>
        <div>
          <dt>{{ t('Heat') }}</dt>
          <dd>{{ game.heat }}</dd>
        </div>
        <div>
          <dt>{{ t('Free space') }}</dt>
          <dd>{{ game.freeCapacity }}{{ t('g') }}</dd>
        </div>
      </dl>
      <template v-if="result">
        <p role="status">{{ result.message }}</p>
        <button
          ref="continueButton"
          type="button"
          class="section-action section-action--block section-action--accent"
          @click="result = null"
        >
          {{ t('Continue') }}
        </button>
      </template>
      <template v-else>
        <p>{{ t(scene.story) }}</p>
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
  </BaseDialog>
  <slot v-else />
</template>

<style scoped lang="scss">
.scene {
  flex: none;
  aspect-ratio: 2/1;
  background: url('../assets/encounters.png') no-repeat;
  background-size: 200% 500%;
  box-shadow: inset 0 -12px 22px -12px #000;
}
.encounter {
  display: grid;
  gap: 8px;
  padding: 16px 20px 20px;
  background: var(--bg-panel);
}
dl {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 10px;
  margin: 0;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--stroke-2);
}
dt {
  font: 600 var(--fs-caption) var(--sans);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--muted);
}
dd {
  margin: 4px 0 0;
  font: 600 var(--fs-sm) var(--mono);
  color: var(--text);
}
p {
  font-size: var(--fs-sm);
  line-height: 1.55;
  margin: 5px 0 9px;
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
  color: #eeeae2;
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
  dl {
    gap: 6px;
  }
}
</style>
