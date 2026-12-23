<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { t } from 'src/presentation/i18n';
import { useGameStore } from 'stores/game';

const game = useGameStore();

const taunt = ref<{ id: number; text: string } | null>(null);
let clicks = 0;
let lastClick = -Infinity;
let previous = '';
let sequence = 0;

function pickTaunt(count: number) {
  if (count === 5) return t('JUST LOWER THE DIFFICULTY ALREADY!');
  if (count === 10) return t('37,000 SIMULATIONS. ALL FOR NOTHING.');
  if (count === 20) return t('CODEX IS DISAPPOINTED IN YOU.');
  const lines = [
    t('CHEATER!'),
    t('LOSER!'),
    t('SKILL ISSUE!'),
    t('PATHETIC!'),
    t('NICE TRY, BOSS!'),
    t("MOMMY'S MONEY!"),
    t('ECONOMIC GENIUS!'),
    t('EMPIRE OF SHAME!'),
    t('POWER ABOVE SKILL!'),
  ];
  if (sequence < 2) return lines[sequence]!;
  const choices = lines.filter((line) => line !== previous);
  return choices[Math.floor(Math.random() * choices.length)]!;
}

function onKeydown(event: KeyboardEvent) {
  if (
    !event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.metaKey ||
    event.key.toLowerCase() !== 'k'
  )
    return;
  event.preventDefault();
  if (event.repeat || !game.playing || game.problem || game.tutorial) return;

  const before = game.cash;
  game.debugAddMoney(2000);
  if (game.cash === before) return;

  const now = performance.now();
  clicks = now - lastClick < 3000 ? clicks + 1 : 1;
  lastClick = now;
  previous = pickTaunt(clicks);
  taunt.value = {
    id: ++sequence,
    text: previous,
  };
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <Teleport to="body">
    <div
      v-if="taunt"
      :key="taunt.id"
      class="taunt"
      role="status"
      :class="{ alternate: taunt.id % 2 === 0 }"
      @animationend="taunt = null"
    >
      {{ taunt.text }}
    </div>
  </Teleport>
</template>

<style lang="scss" scoped>
.taunt {
  --half: min(215px, 42vw);
  --start: 48px;
  position: fixed;
  z-index: 9999;
  pointer-events: none;
  user-select: none;
  width: calc(2 * var(--half));
  top: calc(var(--app-header-height, 0px) + 22px);
  left: 50%;
  translate: -50% var(--start);
  rotate: -7deg;
  text-align: center;
  text-wrap: balance;
  font: 900 clamp(25px, 7vw, 36px)/1.07 var(--sans);
  color: var(--gold-soft);
  -webkit-text-stroke: 4px #090909;
  paint-order: stroke fill;
  text-shadow:
    0 4px 0 #090909,
    0 6px 12px #000;
  animation: taunt-pop 4.4s linear both;
  &.alternate {
    rotate: 6deg;
  }
}
@keyframes taunt-pop {
  0% {
    opacity: 0;
    scale: 0.6;
    translate: -50% var(--start);
  }
  15% {
    opacity: 1;
    scale: 1.06;
  }
  23%,
  91% {
    opacity: 1;
    scale: 1;
  }
  100% {
    opacity: 0;
    translate: -50% calc(var(--start) - 48px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .taunt {
    animation-name: taunt-fade;
  }
}
@keyframes taunt-fade {
  91% {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}
</style>
