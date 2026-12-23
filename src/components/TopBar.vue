<script setup lang="ts">
import { t } from 'src/presentation/i18n';

import { computed, onMounted, onBeforeUnmount, useTemplateRef } from 'vue';
import { storeToRefs } from 'pinia';
import { useGameStore } from 'stores/game';
import { CONFIG } from 'data/config';
import { money } from 'src/presentation/format';
import { reputationRank } from 'domain/reputation';
import { reputationName } from 'src/presentation/reputation';
import logoUrl from 'src/assets/dust-wars-mark.webp';
import LanguagePicker from './LanguagePicker.vue';
import MoneyFeedback from './MoneyFeedback.vue';
import HeatMeter from './HeatMeter.vue';
import { vFeedback, vMeter } from 'src/presentation/feedback';

const emit = defineEmits<{ resize: [height: number] }>();
const {
  cash,
  seed,
  bank,
  reputation,
  debt,
  day,
  heat,
  heatActivity,
  city,
  rules,
  finalDay,
  unlockedFeatures,
} = storeToRefs(useGameStore());
const cashLabel = computed(() => money(cash.value));
const debtLabel = computed(() => money(debt.value));
const rankName = computed(() => reputationName(reputationRank(reputation.value.points).id));

const header = useTemplateRef<HTMLElement>('header');
let observer: ResizeObserver | undefined;
let frame = 0;
let lastHeight = 0;
function updateHeight() {
  const height = header.value?.offsetHeight ?? 0;
  if (height === lastHeight) return;
  lastHeight = height;
  emit('resize', height);
}
onMounted(() => {
  if (!header.value) return;
  updateHeight();
  observer = new ResizeObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(updateHeight);
  });
  observer.observe(header.value, { box: 'border-box' });
});
onBeforeUnmount(() => {
  observer?.disconnect();
  cancelAnimationFrame(frame);
});
</script>

<template>
  <header ref="header" class="topbar">
    <div class="topbar__frame">
      <div class="topbar__inner">
        <router-link
          to="/"
          class="brand"
          :aria-label="t('Dust Wars — home')"
          aria-current-value="false"
        >
          <span class="brand__seal">
            <img class="brand__mark" :src="logoUrl" alt="" width="56" height="56" />
          </span>
          <span class="brand__text">
            <span class="brand__name">{{ t('Dust Wars') }}</span>
            <span class="brand__sub">{{ t('Street Edition') }}</span>
          </span>
        </router-link>

        <dl class="topbar__stats" data-tutorial-target="status">
          <div class="stat stat--finances" data-tutorial-target="profit">
            <dt class="stat__label">
              <svg class="stat__icon" aria-hidden="true" viewBox="0 0 32 32">
                <path d="M3 9 25 4l4 16-22 5zM4 13l-2 2 4 13 21-4" />
                <circle cx="16" cy="14" r="4" />
                <path d="m8 13 2-.4m12-2 2-.4" /></svg
              >{{ t('Cash') }}
            </dt>
            <dd v-feedback="cash" class="stat__value stat__value--gold mono" :title="cashLabel">
              <MoneyFeedback :amount="cash" :campaign="seed" floating />
            </dd>
            <dd
              v-if="unlockedFeatures.bank"
              class="stat__bank"
              :title="t('Bank balance') + ' ' + money(bank.balance)"
            >
              <span>{{ t('Bank') }}</span
              ><strong v-feedback="bank.balance" class="mono"
                ><MoneyFeedback :amount="bank.balance" :campaign="seed"
              /></strong>
            </dd>
          </div>
          <div class="stat">
            <dt class="stat__label">
              <svg class="stat__icon" aria-hidden="true" viewBox="0 0 32 32">
                <path d="m8 4 17 2-3 23-5-4-4 3-3-4-5 2zM12 10l8 1m-9 4 8 1m-9 4 4 .5" /></svg
              >{{ t('Debt') }}
            </dt>
            <dd
              v-feedback="-debt"
              :class="{ 'stat__value--wine': debt > 0 }"
              class="stat__value mono"
              :title="debtLabel"
            >
              <MoneyFeedback :amount="debt" :campaign="seed" />
            </dd>
          </div>
          <div v-feedback.surface.gold="day" class="stat">
            <dt class="stat__label">
              <svg class="stat__icon" aria-hidden="true" viewBox="0 0 32 32">
                <path d="M4 7h24l-2 20H3zM5 13h22M11 3l-1 6m12-6-1 6M10 19l3 3 8-6" /></svg
              >{{ finalDay ? t('Final day') : t('Day') }}
            </dt>
            <dd class="stat__value mono">
              <Transition name="value"
                ><span :key="day">{{ day }}</span></Transition
              ><span v-if="debt" class="stat__of"> / {{ rules.deadline }}</span>
            </dd>
          </div>
          <div v-feedback.surface.gold="city.id" class="stat stat--location">
            <dt class="stat__label">
              <svg class="stat__icon" aria-hidden="true" viewBox="0 0 32 32">
                <path d="M16 29S6 19 6 13a10 10 0 1 1 20 0c0 6-10 16-10 16Z" />
                <circle cx="16" cy="13" r="3.5" /></svg
              >{{ t('Location') }}
            </dt>
            <dd class="stat__value stat__value--location" :title="t(city.name)">
              {{ t(city.name) }}
            </dd>
          </div>
          <div class="stat stat--reputation">
            <dt class="stat__label">
              <svg class="stat__icon" viewBox="0 0 32 32" aria-hidden="true">
                <path d="m16 3 4 8 9 2-6 7 1 9-8-4-8 4 1-9-6-7 9-2z" />
              </svg>
              {{ t('Reputation') }}
            </dt>
            <dd v-feedback.gold="rankName" class="stat__rank" :title="rankName">{{ rankName }}</dd>
            <dd class="stat__reputation-progress">
              <progress
                v-meter
                :value="reputation.points"
                :max="CONFIG.REPUTATION_MAX"
                :aria-label="t('Reputation')"
              />
              <span v-feedback.gold="reputation.points" class="mono"
                >{{ reputation.points }}/{{ CONFIG.REPUTATION_MAX }}</span
              >
            </dd>
          </div>
          <div class="stat stat--heat">
            <dt class="stat__label stat__label--heat">
              <svg class="stat__icon" aria-hidden="true" viewBox="0 0 32 32">
                <path
                  d="M12 28C-1 21 12 13 10 9l5 4c3-4 2-9 1-11 13 8 15 21 4 26 2-6-2-9-3-10-1 5-6 5-5 10Z"
                /></svg
              ><span class="sr-only">{{ t('Heat') }}</span>
            </dt>
            <dd>
              <HeatMeter
                :level="heat"
                :max="CONFIG.HEAT_MAX"
                :progress="heatActivity.tradeProgress"
                :trade-heat-today="heatActivity.tradeHeatToday"
              />
            </dd>
          </div>
        </dl>
        <LanguagePicker class="topbar__languages" />
      </div>

      <div class="topbar__nav-wrap">
        <nav class="topbar__nav" :aria-label="t('Primary navigation')">
          <router-link to="/market" class="nav-item" exact-active-class="is-active">{{
            t('Market')
          }}</router-link>
          <router-link
            to="/map"
            class="nav-item"
            exact-active-class="is-active"
            data-tutorial-target="travel"
          >
            {{ t('Travel') }}
          </router-link>
          <router-link
            to="/bank"
            class="nav-item"
            exact-active-class="is-active"
            :aria-label="unlockedFeatures.bank ? t('Bank') : t('Bank — locked')"
          >
            {{ t('Bank') }}
            <span v-if="!unlockedFeatures.bank" class="nav-item__badge">{{ t('Locked') }}</span>
          </router-link>
          <router-link to="/profile" class="nav-item" exact-active-class="is-active">
            {{ t('Profile') }}
          </router-link>
        </nav>
      </div>
    </div>
  </header>
</template>

<style lang="scss" scoped>
.topbar {
  position: sticky;
  top: 0;
  z-index: 2000;
  --header-text: #eee9df;
  --header-muted: #c3bdb3;
  --header-amber: #efb34f;
  --header-coral: #f37465;
  --header-stroke: rgba(214, 204, 184, 0.24);
  padding: 8px 20px 0;
  color: var(--header-text);
  background: linear-gradient(180deg, rgba(7, 7, 6, 0.99), rgba(7, 7, 6, 0.92));
  backdrop-filter: blur(18px);
}

.topbar__frame {
  position: relative;
  max-width: calc(var(--shell-width) - 40px);
  margin: 0 auto;
  overflow: hidden;
  background:
    radial-gradient(ellipse at 0% 0%, rgba(239, 179, 79, 0.045), transparent 45%),
    linear-gradient(145deg, #191916, #121310 65%, #0d0e0d);
  border: 1px solid var(--header-stroke);
  border-radius: 3px;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.06),
    0 12px 28px -18px rgba(0, 0, 0, 0.9);
}

.topbar__frame::before {
  content: '';
  position: absolute;
  inset: 0 12px auto;
  height: 1px;
  background: linear-gradient(
    90deg,
    rgba(239, 179, 79, 0.2),
    rgba(233, 222, 199, 0.1),
    transparent
  );
  pointer-events: none;
}

.topbar__inner {
  display: grid;
  grid-template-columns: minmax(238px, 0.54fr) minmax(0, 2.66fr);
  align-items: center;
  gap: 20px;
  padding: 9px 16px;
}

.brand {
  display: inline-flex;
  align-items: center;
  justify-self: start;
  gap: 10px;
  min-width: 0;
  color: inherit;
  text-decoration: none;
  border-radius: 8px;
}

.brand__seal {
  display: grid;
  place-items: center;
  flex: 0 0 56px;
  width: 56px;
  height: 56px;
  background:
    radial-gradient(ellipse at 50% 0%, rgba(239, 179, 79, 0.1), transparent 80%),
    linear-gradient(160deg, #212019, #131411);
  border: 1px solid rgba(239, 179, 79, 0.24);
  border-radius: 0;
  border-image: url(../assets/market/frame.svg) 14 stretch;
  border-image-width: 12px;
  box-shadow:
    inset 0 1px 0 rgba(255, 226, 177, 0.07),
    0 2px 6px rgba(0, 0, 0, 0.18);
  transition:
    border-color var(--t-fast),
    background var(--t-fast);
}

.brand__mark {
  display: block;
  width: 48px;
  height: 48px;
  object-fit: contain;
}

.brand:hover .brand__seal {
  border-color: rgba(239, 179, 79, 0.5);
}

.brand__text {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.brand__text::after {
  content: '';
  position: absolute;
  right: -12%;
  bottom: 0;
  width: 36%;
  height: 4px;
  transform: rotate(-6deg);
  background: linear-gradient(100deg, var(--ember), var(--header-amber));
  mask: var(--brush);
}
.brand__name {
  color: var(--header-amber);
  font-family: var(--display);
  font-size: calc(29px + 2 * var(--desktop-step));
  font-weight: 800;
  letter-spacing: 0.06em;
  transform: skewX(-7deg);
  line-height: 1;
  text-transform: uppercase;
  white-space: nowrap;
  text-shadow:
    2px 2px #76290e,
    3px 3px #000;
}

.brand__sub {
  color: var(--header-muted);
  font-size: var(--fs-caption);
  font-weight: 500;
  letter-spacing: 0.18em;
  line-height: 1.2;
  text-transform: uppercase;
}

.topbar__stats {
  display: grid;
  grid-template-columns:
    minmax(0, 1.32fr) minmax(0, 1fr) minmax(0, 0.8fr) minmax(0, 1.07fr) minmax(0, 1.15fr)
    minmax(112px, 1.08fr);
  gap: 8px;
  margin: 0;
}

.stat {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  min-width: 0;
  min-height: 64px;
  padding: 8px 10px 8px 52px;
  background:
    linear-gradient(112deg, #27272a 0 22%, #09090a 22% 24%, transparent 24.5%),
    linear-gradient(165deg, #191919, #090909);
  border: 1px solid #bca57766;
  border-radius: 3px;
  clip-path: polygon(7px 0, 100% 0, 100% calc(100% - 7px), calc(100% - 7px) 100%, 0 100%, 0 7px);
}
.stat::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(#ffb56a42 0.9px, transparent 1px) 0 0/4px 4px;
  mask-image: linear-gradient(105deg, black, transparent 44%);
  pointer-events: none;
  z-index: -1;
}
.stat__icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  width: 31px;
  fill: #0d0d0d;
  stroke: #ffca68;
  stroke-width: 2;
  stroke-linejoin: round;
  stroke-linecap: round;
  filter: drop-shadow(1px 2px #000);
}
.stat:has(.stat__value--wine) .stat__icon,
.stat--heat .stat__icon {
  stroke: var(--header-coral);
}
.stat dd {
  margin: 0;
}
.stat__label {
  color: #e4d8c6;
  font: 800 var(--fs-control)/1 var(--display);
  letter-spacing: 0.075em;
  text-transform: uppercase;
}
.stat__label--heat {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.stat__value {
  overflow: hidden;
  font-size: calc(22px + var(--desktop-step));
  font-weight: 600;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.stat__value--gold {
  color: var(--header-amber);
}
.stat__value--wine {
  color: var(--header-coral);
}
.stat__value--location {
  font: 800 var(--fs-lg)/1.2 var(--display);
}
.stat--finances,
.stat--reputation {
  gap: 2px;
  padding-block: 4px;
}
.stat__bank {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 6px;
  font-size: var(--fs-note);
  line-height: 1.15;
  color: var(--header-muted);
}
.stat__bank strong {
  color: #e4d8c6;
  font-weight: 650;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}
.stat--finances .stat__value {
  font-size: calc(20px + var(--desktop-step));
}
.stat__rank {
  font: 800 var(--fs-base)/1.15 var(--display);
  color: var(--header-amber);
  overflow-wrap: anywhere;
}
.stat__reputation-progress {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: var(--fs-label);
  color: var(--header-muted);
  white-space: nowrap;
}
.stat__reputation-progress progress {
  display: block;
  min-width: 0;
  width: 100%;
  height: 5px;
  border: 0;
  accent-color: var(--header-amber);
  background: #080808;
}
.stat__reputation-progress progress::-webkit-progress-bar {
  background: #262522;
  border-radius: 2px;
}
.stat__reputation-progress progress::-webkit-progress-value {
  background: #bf9855;
  border-radius: 2px;
}
.stat__of {
  color: var(--header-muted);
  font-size: var(--fs-detail);
  font-weight: 400;
}

.topbar__languages {
  position: absolute;
  right: 12px;
  bottom: 9px;
}
.topbar__nav-wrap {
  padding-right: 102px;
  background: rgba(4, 4, 3, 0.38);
  border-top: 1px solid var(--header-stroke);
  box-shadow: inset 0 1px 4px rgba(0, 0, 0, 0.12);
}

.topbar__nav {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  padding: 6px;
}

.nav-item {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 38px;
  min-width: 0;
  padding: 8px 12px;
  color: var(--header-muted);
  font: inherit;
  font-size: var(--fs-base);
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
  isolation: isolate;
  background: transparent;
  border: 1px solid transparent;
  transition: color var(--t-fast);
}
.nav-item::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(110deg, #de942d, #ffcf68 38%, #e7a639 85%, #ffda80);
  mask: var(--brush);
  opacity: 0;
  clip-path: inset(0 100% 0 0);
  transition:
    clip-path 175ms cubic-bezier(0.2, 0.7, 0.3, 1),
    opacity 120ms ease,
    filter 110ms ease;
}
.nav-item:not(:disabled):is(:hover, :focus-visible) {
  color: #fff1cf;
  &::before {
    clip-path: inset(0);
    opacity: 0.22;
  }
}
.nav-item.is-active,
.nav-item.is-active:is(:hover, :focus-visible) {
  color: #100d08;
  font-weight: 800;
  &::before {
    opacity: 1;
    clip-path: inset(0);
  }
}
.nav-item.is-active:hover::before {
  filter: brightness(1.12);
}
.nav-item:not(:disabled):active::before {
  filter: brightness(0.85);
}
.nav-item:not(:last-child)::after {
  content: '';
  position: absolute;
  right: -4px;
  height: 75%;
  width: 1px;
  transform: skewX(-35deg);
  background: linear-gradient(transparent, #c6aa76, transparent);
}

.nav-item:disabled {
  cursor: not-allowed;
  color: var(--header-muted);
  opacity: 1 !important;
}

.nav-item__badge {
  padding: 3px 6px;
  color: #d2ccc1;
  font-size: var(--fs-caption);
  font-weight: 500;
  line-height: 1;
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid var(--header-stroke);
  border-radius: 12px;
}

.brand:focus-visible,
.nav-item:focus-visible {
  outline: 2px solid var(--header-amber);
  outline-offset: -2px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

@media (max-width: 1899px) {
  .stat {
    padding-inline: 10px;
    background: linear-gradient(165deg, #191919, #090909);
  }
  .stat__label:not(.stat__label--heat) {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .stat__icon {
    position: static;
    width: 16px;
    transform: none;
  }
  .stat--heat .stat__icon {
    display: none;
  }
  .stat__value {
    font-size: var(--fs-lg);
  }
  .stat__value--location {
    font-size: var(--fs-base);
  }
}
@media (max-width: 1260px) {
  .topbar__inner {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
    padding-inline: 16px;
  }
  .stat {
    padding-inline: 11px;
  }
  .brand {
    gap: 12px;
  }
  .brand__name {
    font-size: 27px;
  }
  .topbar__nav-wrap {
    padding-right: 0;
  }
  .topbar__languages {
    top: 28px;
    bottom: auto;
    right: 16px;
  }
}

@media (max-width: 900px) {
  .topbar__stats {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .stat__value--location {
    white-space: normal;
  }
}

@media (max-width: 680px) {
  .topbar__languages {
    top: 9px;
    right: 8px;
  }

  .topbar {
    padding: 8px 10px 0;
  }
  .topbar__frame {
    border-radius: 10px;
  }
  .topbar__inner {
    gap: 6px;
    padding: 8px;
  }
  .brand__text::after {
    display: none;
  }
  .brand__seal {
    flex-basis: 40px;
    width: 40px;
    height: 40px;
    border-radius: 8px;
  }
  .brand__mark {
    width: 36px;
    height: 36px;
  }
  .brand__name {
    font-size: 25px;
  }
  .brand__sub {
    font-size: 10px;
  }
  .topbar__stats {
    gap: 4px;
  }
  .stat {
    gap: 4px;
    min-height: 44px;
    padding: 5px 7px;
    border-radius: 6px;
  }
  .stat__label {
    font-size: 11px;
    letter-spacing: 0.025em;
  }
  .stat__label .stat__icon {
    width: 13px;
    flex: none;
  }
  .stat__value {
    font-size: clamp(15px, 4.5vw, 18px);
  }
  .stat__of {
    font-size: 11px;
  }
  .stat--finances .stat__value {
    font-size: clamp(14px, 4.2vw, 18px);
  }
  .stat__rank {
    font-size: 14px;
  }
  .stat__bank {
    font-size: 11px;
  }
  .stat__reputation-progress {
    font-size: 11px;
    gap: 3px;
  }
  .stat__value--location {
    font-size: 14px;
  }
  .topbar__nav {
    gap: 4px;
    padding: 4px;
  }
  .nav-item {
    flex-direction: column;
    gap: 2px;
    min-height: 40px;
    padding: 3px;
    font-size: 12px;
  }
  .nav-item__badge {
    padding: 2px 5px;
    font-size: 10px;
  }
  .nav-item:not(:last-child)::after {
    display: none;
  }
}

@media (max-width: 350px) {
  .stat--reputation .stat__label .stat__icon {
    display: none;
  }
  .brand {
    gap: 8px;
  }
  .brand__name {
    font-size: 22px;
  }
  .brand__sub {
    letter-spacing: 0.1em;
  }
}
@media (prefers-reduced-motion: reduce) {
  .brand__seal,
  .nav-item,
  .nav-item::before {
    transition: none;
  }
}
</style>
