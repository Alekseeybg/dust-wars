<script setup lang="ts">
import { useGameStore } from 'stores/game';
import { t } from 'src/presentation/i18n';
import { reputationName } from 'src/presentation/reputation';
import BaseDialog from './BaseDialog.vue';
import SectionHeading from './SectionHeading.vue';
import DestinationArt from './DestinationArt.vue';

const game = useGameStore();
</script>

<template>
  <BaseDialog :model-value="true" persistent variant="encounter" :title="t('Reputation increased')">
    <template #header="{ titleId }">
      <SectionHeading
        class="section-heading--ink"
        :title-id="titleId"
        :title="t('Reputation increased')"
        :subtitle="t('{city} · Day {day}', { city: t(game.city.name), day: game.day })"
      />
    </template>
    <DestinationArt class="promotion-scene" :city="game.cityId" />
    <div v-if="game.reputation.pendingRank" class="promotion-body">
      <strong class="promotion-rank">{{ reputationName(game.reputation.pendingRank) }}</strong>
      <span class="mono">{{ game.reputation.points }} / 100 {{ t('Reputation') }}</span>
      <p>
        {{
          t('Your name is becoming known on the streets. Your rank is recorded in your Profile.')
        }}
      </p>
      <button
        type="button"
        class="section-action section-action--block section-action--accent"
        @click="game.dismissReputationNotice()"
      >
        {{ t('Continue') }}
      </button>
    </div>
  </BaseDialog>
</template>

<style scoped lang="scss">
.promotion-scene {
  height: clamp(100px, 20dvh, 190px);
  width: 100%;
  aspect-ratio: auto;
}
.promotion-body {
  display: grid;
  gap: 8px;
  text-align: center;
  padding: 16px 18px 18px;
}
.promotion-rank {
  color: var(--gold-soft);
  font: 800 clamp(24px, 5vw, 36px)/1.1 var(--display);
  text-transform: uppercase;
}
.promotion-body p {
  margin: 4px 0 8px;
  font-size: var(--fs-sm);
  line-height: 1.5;
  color: var(--muted);
}
</style>
