<script setup lang="ts">
import { ref, watch } from 'vue';
import { useGameStore } from 'stores/game';
import { t } from 'src/presentation/i18n';
import { reducedMotion } from 'src/presentation/feedback';

const game = useGameStore();
const dayCue = ref<number | null>(null);
const injuryCue = ref<number | null>(null);
let sequence = 0;

watch(
  () => [game.day, game.cityId, game.health.current, game.seed] as const,
  ([day, city, health, seed], [previousDay, previousCity, previousHealth, previousSeed]) => {
    if (seed !== previousSeed || !game.playing || game.problem || reducedMotion()) {
      dayCue.value = null;
      injuryCue.value = null;
      return;
    }
    if (day > previousDay && city === previousCity && game.phase !== 'lost') dayCue.value = day;
    if (health < previousHealth) injuryCue.value = ++sequence;
  },
);
</script>

<template>
  <div
    v-if="dayCue !== null"
    :key="dayCue"
    class="day-cue"
    aria-hidden="true"
    @animationend="dayCue = null"
  >
    <span>{{ t('Day {day}', { day: dayCue }) }}</span>
  </div>
  <Teleport to="body">
    <div
      v-if="injuryCue !== null"
      :key="injuryCue"
      class="injury-cue"
      aria-hidden="true"
      @animationend="injuryCue = null"
    />
  </Teleport>
</template>

<style scoped>
.day-cue {
  position: fixed;
  z-index: 1500;
  inset: calc(var(--app-header-height, 0px) + 10px) auto auto 50%;
  translate: -50% 0;
  pointer-events: none;
  min-width: 210px;
  padding: 10px 38px;
  background: var(--print-grain), linear-gradient(120deg, #24211b, #0b0b0b);
  border: 2px solid var(--gold-soft);
  box-shadow:
    inset 0 0 18px #d4a8602b,
    0 5px 18px #000b;
  color: #ffce75;
  font: 800 clamp(28px, 5vw, 44px)/1 var(--display);
  text-shadow: var(--ink-shadow);
  text-align: center;
  text-transform: uppercase;
  clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%);
  animation: day-cue 1450ms cubic-bezier(0.18, 0.75, 0.3, 1) both;
}
.injury-cue {
  position: fixed;
  pointer-events: none;
  z-index: 9900;
  inset: 0;
  box-shadow: inset 0 0 90px 8px #9e2525a1;
  animation: injury-cue 520ms ease-out both;
}
@keyframes day-cue {
  from {
    opacity: 0;
    transform: translateY(-18px) scale(0.78) skewX(-5deg);
  }
  16% {
    opacity: 1;
    transform: scale(1.05) skewX(-5deg);
  }
  28%,
  75% {
    opacity: 1;
    transform: skewX(-5deg);
  }
  to {
    opacity: 0;
    transform: translateY(-10px) skewX(-5deg);
  }
}
@media (max-width: 600px) {
  .day-cue {
    min-width: 164px;
    padding: 6px 21px;
    font-size: 26px;
  }
}
@keyframes injury-cue {
  from {
    opacity: 0.62;
  }
  to {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .day-cue,
  .injury-cue {
    display: none;
  }
}
</style>
