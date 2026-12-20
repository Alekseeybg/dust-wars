<script setup lang="ts">
import { useGameStore } from 'stores/game';
import { CONFIG } from 'data/config';
import { healthStatus } from 'domain/health';
import { healthLabel, healthWarning } from 'src/presentation/health';
import { t } from 'src/presentation/i18n';
import Panel from 'components/Panel.vue';
import SectionHeading from 'components/SectionHeading.vue';
import DestinationArt from 'components/DestinationArt.vue';
import protagonist from 'src/assets/market/protagonist.webp';

const game = useGameStore();
</script>

<template>
  <Panel class="profile-panel" :title="t('Profile')" variant="sidebar">
    <template #header>
      <SectionHeading
        class="section-heading--ink"
        :title="t('Profile')"
        :subtitle="t('Player overview')"
      />
    </template>
    <div class="profile-content">
      <div class="portrait">
        <DestinationArt class="portrait-city" :city="game.cityId" />
        <img :src="protagonist" alt="" width="864" height="790" />
        <div class="portrait-caption">
          <strong>{{ t(game.city.name) }}</strong>
        </div>
      </div>
      <section class="profile-details" :aria-label="t('Player overview')">
        <h3>{{ t('Character status') }}</h3>
        <div class="condition condition--health" :data-condition="healthStatus(game.health)">
          <div class="condition__heading">
            <span>{{ t('Health') }} · {{ healthLabel(game.health) }}</span>
            <strong class="mono">{{ game.health.current }} / {{ game.health.max }}</strong>
          </div>
          <progress :value="game.health.current" :max="game.health.max" :aria-label="t('Health')" />
          <p v-if="healthStatus(game.health) !== 'healthy'">{{ healthWarning(game.health) }}</p>
          <p v-if="game.health.emergencyUsed">{{ t('Emergency treatment already used.') }}</p>
        </div>
        <div class="condition condition--heat">
          <div class="condition__heading">
            <span>{{ t('Heat') }}</span>
            <strong class="mono">{{ game.heat }} / {{ CONFIG.HEAT_MAX }}</strong>
          </div>
          <progress :value="game.heat" :max="CONFIG.HEAT_MAX" :aria-label="t('Heat')" />
        </div>
        <dl class="profile-stats">
          <div>
            <dt>{{ t('Day') }}</dt>
            <dd class="mono">{{ game.day }}</dd>
          </div>
          <div>
            <dt>{{ t('Trades') }}</dt>
            <dd class="mono">{{ game.tradeCount }}</dd>
          </div>
        </dl>
        <div class="progression">
          <h3>
            {{ t('Progression') }} <span>{{ t('Coming soon') }}</span>
          </h3>
          <div>{{ t('Reputation') }}</div>
          <div>{{ t('Skills') }}</div>
          <div>{{ t('Equipment') }}</div>
        </div>
      </section>
    </div>
  </Panel>
</template>

<style scoped lang="scss">
.profile-panel :deep(.panel__body) {
  padding: clamp(12px, 2vw, 22px);
}
.profile-content {
  display: grid;
  grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr);
  gap: clamp(14px, 2vw, 24px);
}
.portrait {
  position: relative;
  min-height: 390px;
  overflow: hidden;
  display: grid;
  align-items: end;
  border: 1px solid #6c5940;
  background: #0b0b0b;
}
.portrait-city {
  position: absolute;
  inset: 0;
  aspect-ratio: auto;
  filter: brightness(0.68);
}
.portrait img {
  position: absolute;
  inset: auto 0 0;
  height: 100%;
  width: 100%;
  object-fit: contain;
  object-position: center bottom;
}
.portrait::after {
  content: '';
  position: absolute;
  inset: auto 0 0;
  height: 38%;
  background: linear-gradient(transparent, #090909f5);
  pointer-events: none;
}
.portrait-caption {
  position: relative;
  z-index: 1;
  padding: 18px;
  display: grid;
  gap: 3px;
  font: 800 var(--fs-value)/1.2 var(--display);
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: #dec8a4;
}
.portrait-caption strong {
  font-size: clamp(25px, 3vw, 40px);
  letter-spacing: 0.015em;
  color: var(--paper);
  text-shadow: 2px 2px #090909;
}
.profile-details {
  min-width: 0;
  display: grid;
  align-content: start;
  gap: 14px;
}
h3 {
  margin: 0;
  color: #d7b16e;
  font: 800 var(--fs-md)/1.25 var(--display);
  text-transform: uppercase;
  letter-spacing: 0.055em;
}
.condition {
  border: 1px solid var(--stroke-2);
  background: linear-gradient(160deg, #212121, #101010);
  padding: 12px;
}
.condition__heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 6px;
  margin-bottom: 8px;
  color: var(--paper);
  font-weight: 650;
}
.condition__heading strong {
  flex-shrink: 0;
  white-space: nowrap;
}
.condition progress {
  width: 100%;
  height: 6px;
  display: block;
  border: 0;
  background: #080808;
  accent-color: #9bab75;
}
.condition progress::-webkit-progress-bar {
  background: #080808;
  border-radius: 2px;
}
.condition progress::-webkit-progress-value {
  background: #8d9f6b;
  border-radius: 2px;
}
.condition--health[data-condition='injured'] progress {
  accent-color: #d7b16e;
}
.condition--health[data-condition='injured'] progress::-webkit-progress-value {
  background: #d7b16e;
}
.condition--health[data-condition='critical'] progress {
  accent-color: var(--wine-soft);
}
.condition--health[data-condition='critical'] progress::-webkit-progress-value {
  background: var(--wine-soft);
}
.condition p {
  margin: 8px 0 0;
  font-size: var(--fs-note);
  color: var(--muted);
  line-height: 1.4;
}
.condition--heat progress {
  accent-color: #bd7d4d;
}
.condition--heat progress::-webkit-progress-value {
  background: #bd7d4d;
}
.profile-stats {
  margin: 0;
  border: 1px solid var(--stroke-2);
  background: #121212;
}
.profile-stats > div {
  padding: 10px 12px;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}
.profile-stats > div + div {
  border-top: 1px solid var(--stroke-2);
}
.profile-stats dt {
  color: var(--muted);
}
.profile-stats dd {
  margin: 0;
  color: var(--paper);
  font-weight: 700;
  text-align: right;
}
.progression {
  display: grid;
  gap: 8px;
  padding: 12px;
  border: 1px solid var(--stroke-2);
  background: #101010;
}
.progression h3 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.progression h3 span {
  font: 600 var(--fs-note)/1.1 var(--sans);
  color: var(--muted);
  text-transform: none;
  letter-spacing: 0;
}
.progression > div {
  padding: 10px;
  border: 1px solid var(--stroke-2);
  color: #aaa59a;
  background: linear-gradient(160deg, #1d1d1d, #141414);
}
@media (max-width: 720px) {
  .profile-content {
    grid-template-columns: 1fr;
  }
  .portrait {
    min-height: 280px;
    max-height: 400px;
    aspect-ratio: 1.2;
  }
}
</style>
