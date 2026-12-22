<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useGameStore } from 'stores/game';
import { CONFIG } from 'data/config';
import { healthStatus } from 'domain/health';
import { healthLabel, healthWarning } from 'src/presentation/health';
import { reputationRank, nextReputationRank } from 'domain/reputation';
import { REPUTATION_RANKS } from 'data/reputation';
import { t } from 'src/presentation/i18n';
import Panel from 'components/Panel.vue';
import SectionHeading from 'components/SectionHeading.vue';
import DestinationArt from 'components/DestinationArt.vue';
import protagonist from 'src/assets/market/protagonist.webp';
import SkillsPanel from './SkillsPanel.vue';
import EquipmentPanel from './EquipmentPanel.vue';
import GoalsPanel from './GoalsPanel.vue';
import GoalProgressMeter from 'components/GoalProgressMeter.vue';
import { vFeedback, vMeter } from 'src/presentation/feedback';

const game = useGameStore();
const route = useRoute();
const router = useRouter();
const views = ['overview', 'skills', 'equipment', 'goals'] as const;
const view = computed(() =>
  route.query.view === 'skills' || route.query.view === 'equipment' || route.query.view === 'goals'
    ? route.query.view
    : 'overview',
);
const viewLabel = (id: (typeof views)[number]) =>
  id === 'overview'
    ? t('Overview')
    : id === 'skills'
      ? t('Skills')
      : id === 'equipment'
        ? t('Equipment')
        : t('Goals');
function selectView(id: (typeof views)[number]) {
  void router.replace({ query: id === 'overview' ? {} : { view: id } });
}
const rank = computed(() => reputationRank(game.reputation.points));
const nextRank = computed(() => nextReputationRank(game.reputation.points));
</script>

<template>
  <Panel class="profile-panel" :title="t('Profile')" variant="sidebar">
    <template #header>
      <SectionHeading
        class="profile-banner"
        :title="t('Profile')"
        :subtitle="
          view === 'overview'
            ? t('Player overview')
            : view === 'skills'
              ? t('Character skills')
              : view === 'equipment'
                ? t('Equipment inventory')
                : t('Campaign goals')
        "
      />
    </template>
    <nav class="profile-views" :aria-label="t('Profile sections')">
      <button
        v-for="entry in views"
        :key="entry"
        type="button"
        class="section-action profile-view"
        :class="{ 'is-active': view === entry }"
        :aria-pressed="view === entry"
        @click="selectView(entry)"
      >
        {{ viewLabel(entry) }}
      </button>
    </nav>
    <div v-if="view === 'overview'" class="profile-content">
      <div class="portrait">
        <DestinationArt class="portrait-city" :city="game.cityId" />
        <img :src="protagonist" alt="" width="864" height="790" />
        <div class="portrait-caption">
          <strong>{{ t(game.city.name) }}</strong>
        </div>
      </div>
      <section class="profile-details" :aria-label="t('Player overview')">
        <h3>{{ t('Character status') }}</h3>
        <div class="conditions">
          <div class="condition condition--health" :data-condition="healthStatus(game.health)">
            <div class="condition__heading">
              <span>{{ t('Health') }} · {{ healthLabel(game.health) }}</span>
              <strong v-feedback="game.health.current" class="mono"
                >{{ game.health.current }} / {{ game.health.max }}</strong
              >
            </div>
            <progress
              v-meter
              :value="game.health.current"
              :max="game.health.max"
              :aria-label="t('Health')"
            />
            <p v-if="healthStatus(game.health) !== 'healthy'">{{ healthWarning(game.health) }}</p>
            <p v-if="game.health.emergencyUsed">{{ t('Emergency treatment already used.') }}</p>
          </div>
          <div class="condition condition--heat">
            <div class="condition__heading">
              <span>{{ t('Heat') }}</span>
              <strong v-feedback.inverse="game.heat" class="mono"
                >{{ game.heat }} / {{ CONFIG.HEAT_MAX }}</strong
              >
            </div>
            <progress v-meter :value="game.heat" :max="CONFIG.HEAT_MAX" :aria-label="t('Heat')" />
          </div>
        </div>
        <section class="reputation-panel" aria-labelledby="profile-reputation">
          <div class="condition__heading">
            <h3 id="profile-reputation">{{ t('Reputation') }}</h3>
            <strong v-feedback.gold="game.reputation.points" class="mono"
              >{{ game.reputation.points }} / {{ CONFIG.REPUTATION_MAX }}</strong
            >
          </div>
          <strong v-feedback.gold="rank.id" class="reputation-rank">{{ t(rank.name) }}</strong>
          <progress
            v-meter
            :value="game.reputation.points"
            :max="CONFIG.REPUTATION_MAX"
            :aria-label="t('Reputation')"
          />
          <div v-if="nextRank" class="reputation-next">
            <span>{{ t('Next rank: {rank}', { rank: t(nextRank.name) }) }}</span>
            <span class="mono">{{
              t('{points} points to go', { points: nextRank.minimum - game.reputation.points })
            }}</span>
          </div>
          <p v-else>{{ t('Maximum reputation reached.') }}</p>
          <details class="reputation-details">
            <summary>{{ t('Reputation ranks and rewards') }}</summary>
            <div class="rank-list">
              <div
                v-for="entry in REPUTATION_RANKS"
                :key="entry.id"
                :class="{ 'rank-current': entry.id === rank.id }"
              >
                <span>{{ t(entry.name) }}</span
                ><span class="mono">{{ entry.minimum }}</span>
                <small>{{ t(entry.description) }}</small>
              </div>
            </div>
            <p>
              {{ t('Reputation introduces equipment vendors in different neighborhoods.') }}
            </p>
            <h4>{{ t('How to earn reputation') }}</h4>
            <dl class="earnings-list">
              <div>
                <dt>{{ t('Profitable trading day') }}</dt>
                <dd class="mono">+{{ CONFIG.REPUTATION_PROFITABLE_DAY }}</dd>
              </div>
              <div>
                <dt>{{ t('First profitable sale in a neighborhood') }}</dt>
                <dd class="mono">+{{ CONFIG.REPUTATION_FIRST_LOCAL_SALE }}</dd>
              </div>
              <div>
                <dt>{{ t('Discover a neighborhood') }}</dt>
                <dd class="mono">+{{ CONFIG.REPUTATION_DISCOVERY }}</dd>
              </div>
              <div>
                <dt>{{ t('Complete a street job or dock shift') }}</dt>
                <dd class="mono">+{{ CONFIG.REPUTATION_JOB }}</dd>
              </div>
              <div>
                <dt>{{ t('Meet a weekly loan payment') }}</dt>
                <dd class="mono">+{{ CONFIG.REPUTATION_WEEKLY_PAYMENT }}</dd>
              </div>
              <div>
                <dt>{{ t('Repay the loan') }}</dt>
                <dd class="mono">+{{ CONFIG.REPUTATION_DEBT_CLEARED }}</dd>
              </div>
            </dl>
          </details>
        </section>
      </section>
      <div class="overview-summary">
        <section class="summary-card">
          <h3>{{ t('Run statistics') }}</h3>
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
        </section>
        <section class="summary-card progression">
          <h3>{{ t('Equipment') }}</h3>
          <div class="vendor-count">
            <strong class="mono">{{ game.equipment.vendors.length }}/4</strong
            ><span>{{ t('Vendors unlocked') }}</span>
          </div>
          <button type="button" class="section-action" @click="selectView('equipment')">
            {{ t('View equipment') }}
          </button>
        </section>
        <section class="summary-card goals-preview">
          <GoalProgressMeter compact />
          <button type="button" class="section-action" @click="selectView('goals')">
            {{ t('Review goals') }}
          </button>
        </section>
      </div>
    </div>
    <SkillsPanel v-else-if="view === 'skills'" />
    <EquipmentPanel v-else-if="view === 'equipment'" />
    <GoalsPanel v-else />
  </Panel>
</template>

<style scoped lang="scss">
@use '../../css/components/ink-frame';

.profile-panel :deep(.panel__body) {
  padding: clamp(12px, 2vw, 22px);
}
.profile-banner {
  position: relative;
  isolation: isolate;
  min-height: clamp(100px, 10vw, 138px);
  overflow: hidden;
  background:
    var(--print-grain),
    linear-gradient(90deg, transparent 10%, #080808cc 39%, #080808de 60%, transparent 90%),
    url('../../assets/profile/masthead.webp') center 53% / cover no-repeat,
    #101010;
}
.profile-banner::after {
  content: '';
  position: absolute;
  inset: auto 0 0;
  height: 3px;
  pointer-events: none;
  mask: var(--brush);
  background: linear-gradient(90deg, transparent, var(--ember), transparent);
}
.profile-banner :deep(.section-heading__titles) {
  position: relative;
  isolation: isolate;
  gap: 5px;
}
.profile-banner :deep(.section-heading__titles)::before {
  content: '';
  position: absolute;
  z-index: -1;
  inset: -14% -32%;
  background: #080808e8;
  mask: var(--brush);
}
.profile-banner :deep(.section-heading__title) {
  font: 800 clamp(36px, 4vw, 56px)/1 var(--display);
  color: var(--paper);
  letter-spacing: 0.045em;
  padding: 0;
  transform: skewX(-8deg) rotate(-1deg);
  text-shadow: var(--ink-shadow);
}
.profile-banner :deep(.section-heading__subtitle) {
  color: #ffb667;
  font-size: var(--fs-sm);
  font-weight: 650;
  letter-spacing: 0.015em;
  text-shadow: 1px 2px #000;
}
.profile-views {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  margin-bottom: 18px;
  padding-bottom: 13px;
  border-bottom: 1px solid var(--stroke-2);
}
.profile-view {
  position: relative;
  isolation: isolate;
  min-width: 0;
  min-height: 42px;
  border-radius: 2px;
  font: 800 var(--fs-sm)/1.1 var(--display);
  letter-spacing: 0.08em;
  background: var(--print-grain), linear-gradient(150deg, #242424, #111);
}
.profile-view.is-active,
.profile-view.is-active:hover {
  color: #201408;
  border-color: #ad864c;
  background: #101010;
}
.profile-view.is-active::before {
  content: '';
  position: absolute;
  inset: 3px;
  z-index: -1;
  background: var(--hot-gold);
  mask: var(--brush);
}
@media (max-width: 560px) {
  .profile-views {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .profile-view {
    padding-inline: 5px;
    font-size: var(--fs-control);
    min-height: 38px;
  }
  .profile-banner {
    min-height: 94px;
    background-position: center;
  }
  .profile-banner :deep(.section-heading__subtitle) {
    font-size: var(--fs-note);
  }
}
.profile-content {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr);
  gap: clamp(12px, 1.6vw, 20px);
}
.portrait {
  position: relative;
  isolation: isolate;
  min-height: 310px;
  max-height: 530px;
  overflow: hidden;
  display: grid;
  align-items: end;
  border: 1px solid transparent;
  background: #0b0b0b;
  @include ink-frame.frame;
}
.portrait-city {
  position: absolute;
  inset: 0;
  aspect-ratio: auto;
  filter: brightness(0.74) saturate(0.85);
}
.portrait img {
  position: absolute;
  inset: auto 0 0;
  height: 100%;
  width: 100%;
  object-fit: contain;
  object-position: center bottom;
}
.portrait::before {
  content: '';
  position: absolute;
  z-index: 1;
  inset: auto 0 0;
  height: 38%;
  background: var(--print-grain), linear-gradient(transparent 25%, #090909f5);
  pointer-events: none;
}
.portrait-caption {
  position: relative;
  z-index: 2;
  padding: 12px 18px 17px;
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
  transform: skewX(-6deg);
  text-shadow: var(--ink-shadow);
}
.profile-details {
  min-width: 0;
  display: grid;
  align-content: start;
  gap: 12px;
}
.conditions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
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
  border-top: 2px solid #5c624f;
  background: var(--print-grain), linear-gradient(160deg, #212121, #101010);
  padding: 12px;
}
.condition--heat {
  border-top-color: #a67042;
}
.condition--health[data-condition='injured'] {
  border-top-color: #a5874d;
}
.condition--health[data-condition='critical'] {
  border-top-color: var(--wine);
}
.condition__heading {
  display: flex;
  flex-wrap: wrap;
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
.reputation-panel {
  position: relative;
  padding: 15px;
  border: 1px solid transparent;
  background: var(--print-grain), linear-gradient(160deg, #262626, #111 75%);
  @include ink-frame.frame;
}
.reputation-rank {
  display: block;
  margin: 4px 0 8px;
  color: var(--gold-soft);
  font: 800 clamp(23px, 2.4vw, 32px)/1.15 var(--display);
  text-transform: uppercase;
  text-shadow: 2px 2px #080808;
}
.reputation-panel progress {
  display: block;
  width: 100%;
  height: 7px;
  accent-color: var(--gold-soft);
  border: 0;
  background: #080808;
}
.reputation-panel progress::-webkit-progress-bar {
  background: #080808;
  border-radius: 2px;
}
.reputation-panel progress::-webkit-progress-value {
  background: #bf9855;
  border-radius: 2px;
}
.reputation-next {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 5px;
  margin-top: 8px;
  color: var(--muted);
  font-size: var(--fs-note);
}
.reputation-panel p {
  margin: 8px 0;
  font-size: var(--fs-note);
  color: var(--muted);
  line-height: 1.4;
}
.reputation-details {
  margin-top: 10px;
  border-top: 1px solid var(--stroke);
  padding-top: 8px;
}
.reputation-details summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: var(--gold-soft);
  font-size: var(--fs-sm);
  cursor: pointer;
}
.reputation-details summary::after {
  content: '';
  width: 7px;
  height: 7px;
  border-right: 1px solid currentColor;
  border-bottom: 1px solid currentColor;
  transform: rotate(45deg);
  flex: none;
  margin-right: 3px;
}
.reputation-details[open] summary::after {
  transform: rotate(225deg);
}
.reputation-details summary:focus-visible {
  outline: 1px solid var(--gold);
  outline-offset: 3px;
}
.rank-list {
  margin-top: 8px;
  display: grid;
  gap: 4px;
}
.rank-list > div {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 3px;
  padding: 6px 8px;
  background: #111;
  border: 1px solid var(--stroke);
}
.rank-list .rank-current {
  border-color: #b28e4e;
  color: var(--gold-soft);
}
.rank-list small {
  grid-column: 1/-1;
  color: var(--muted);
  font-size: var(--fs-note);
}
.reputation-details h4 {
  margin: 10px 0 4px;
  font: 800 var(--fs-base)/1.3 var(--display);
  color: var(--paper);
}
.earnings-list {
  margin: 0;
  font-size: var(--fs-note);
}
.earnings-list div {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  padding: 4px 0;
  border-top: 1px solid var(--stroke);
}
.earnings-list dd {
  margin: 0;
  color: var(--forest-soft);
  white-space: nowrap;
}
.condition--heat progress {
  accent-color: #bd7d4d;
}
.condition--heat progress::-webkit-progress-value {
  background: #bd7d4d;
}
.profile-stats {
  margin: 0;
  background: #111;
}
.profile-stats > div {
  padding: 7px 8px;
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
.overview-summary {
  grid-column: 1/-1;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
.summary-card {
  display: grid;
  grid-template-rows: auto 1fr auto;
  gap: 8px;
  padding: 12px;
  border: 1px solid var(--stroke-2);
  border-top-color: #806544;
  background: var(--print-grain), linear-gradient(155deg, #222, #111 70%);
  min-width: 0;
}
.vendor-count {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px 12px;
  min-width: 0;
}
.vendor-count strong {
  color: var(--gold-soft);
  font-size: var(--fs-xl);
  text-shadow: 1px 2px #000;
}
.vendor-count span {
  font-size: var(--fs-note);
  color: var(--muted);
}
.summary-card .section-action {
  align-self: end;
  width: 100%;
}
.goals-preview {
  grid-template-rows: 1fr auto;
}
.goals-preview :deep(.goal-meter) {
  border: 0;
  padding: 0;
  background: transparent;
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
  .overview-summary {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 460px) {
  .conditions {
    grid-template-columns: 1fr;
  }
}
</style>
