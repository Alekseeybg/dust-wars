<script setup lang="ts">
import { useGameStore } from 'stores/game';
import { t } from 'src/presentation/i18n';
import { reputationName } from 'src/presentation/reputation';
import BaseDialog from './BaseDialog.vue';
import SectionHeading from './SectionHeading.vue';
import DestinationArt from './DestinationArt.vue';
import { computed } from 'vue';
import { EQUIPMENT_VENDORS } from 'data/equipment';
import { getCity } from 'data/cities';
import { vendorRequirement } from 'src/presentation/equipment';
import { REPUTATION_RANKS } from 'data/reputation';

const game = useGameStore();
const vendor = computed(() => {
  const rank = REPUTATION_RANKS.find((entry) => entry.id === game.reputation.pendingRank);
  return EQUIPMENT_VENDORS.find((entry) => entry.reputation === rank?.minimum);
});
</script>

<template>
  <BaseDialog
    :model-value="true"
    persistent
    variant="encounter"
    tone="reward"
    :title="t('Reputation increased')"
  >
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
      <div v-if="vendor" class="promotion-vendor">
        <strong>{{ t(vendor.name) }} · {{ t(getCity(vendor.city).name) }}</strong>
        <span>{{ vendorRequirement(game, vendor) }}</span>
      </div>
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
.promotion-vendor {
  display: grid;
  gap: 5px;
  background: #141414;
  border: 1px solid #6c5940;
  padding: 10px;
  font-size: var(--fs-note);
}
.promotion-vendor strong {
  color: var(--gold-soft);
}
</style>
