<script setup lang="ts">
import { ref } from 'vue';
import { money } from 'src/presentation/format';
import { t } from 'src/presentation/i18n';

import { notify } from 'src/presentation/notify';
import { useGameStore } from 'stores/game';
import RunConfirmation from './RunConfirmation.vue';
import Panel from './Panel.vue';

const game = useGameStore();

const taunt = ref<{ id: number; text: string; x: number; y: number; below: boolean } | null>(null);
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

function addMoney(event: MouseEvent) {
  const before = game.cash;
  game.debugAddMoney(2000);
  if (game.cash === before) return;

  const now = performance.now();
  clicks = now - lastClick < 3000 ? clicks + 1 : 1;
  lastClick = now;
  const button = (event.currentTarget as HTMLElement).getBoundingClientRect();
  const below = button.top < 200;
  previous = pickTaunt(clicks);
  taunt.value = {
    id: ++sequence,
    text: previous,
    x: button.left + button.width / 2,
    y: below ? button.bottom + 22 : button.top - 22,
    below,
  };
}

const confirmingReset = ref(false);
function reset() {
  if (!game.reset()) return;
  clicks = sequence = 0;
  previous = '';
  taunt.value = null;
  notify({ type: 'warning', message: t('Game reset.') });
}
</script>

<template>
  <Panel :title="t('Debug')">
    <div class="debug">
      <button class="btn btn--block btn--lg" type="button" @click="addMoney">
        <span>+{{ money(2000) }}</span>
        <span class="btn__value mono">$</span>
      </button>
      <button
        class="btn btn--block btn--lg btn--danger"
        type="button"
        @click="confirmingReset = true"
      >
        <span>{{ t('Reset Game') }}</span>
        <span class="btn__value mono">↻</span>
      </button>
    </div>
  </Panel>
  <RunConfirmation
    v-model="confirmingReset"
    :title="t('Reset Game')"
    :message="t('Reset the game? This wipes the save and starts a new run.')"
    :action="t('Start new run')"
    @confirm="reset"
  />
  <Teleport to="body">
    <div
      v-if="taunt"
      :key="taunt.id"
      class="taunt"
      role="status"
      :class="{ below: taunt.below, alternate: taunt.id % 2 === 0 }"
      :style="{ '--x': taunt.x + 'px', top: taunt.y + 'px' }"
      @animationend="taunt = null"
    >
      {{ taunt.text }}
    </div>
  </Teleport>
</template>

<style lang="scss" scoped>
.debug {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.taunt {
  --half: min(215px, 42vw);
  --start: -100%;
  position: fixed;
  z-index: 9999;
  pointer-events: none;
  user-select: none;
  width: calc(2 * var(--half));
  left: clamp(calc(var(--half) + 18px), var(--x), calc(100% - var(--half) - 18px));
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
  &.below {
    --start: 48px;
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
