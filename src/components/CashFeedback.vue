<script setup lang="ts">
import { nextTick, onUnmounted, ref, useTemplateRef } from 'vue';
import { useGameStore } from 'stores/game';
import { money } from 'src/presentation/format';

const target = useTemplateRef<HTMLElement>('balance');
const game = useGameStore();
const change = ref<{ id: number; delta: number; left: string; top: string } | null>(null);
let sequence = 0;

const displayed = ref(game.cash);
let frame = 0;
onUnmounted(() => cancelAnimationFrame(frame));

function countTo(balance: number) {
  cancelAnimationFrame(frame);
  const start = displayed.value;
  const difference = balance - start;
  if (!difference || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    displayed.value = balance;
    return;
  }

  const duration = Math.min(560, 320 + 60 * Math.log10(Math.abs(difference)));
  const started = performance.now();
  function tick(now: number) {
    const progress = Math.min(1, Math.max(0, now - started) / duration);
    const eased = 1 - (1 - progress) ** 2;
    displayed.value = start + Math.trunc(difference * eased);
    if (progress < 1) frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}

game.$onAction(({ name, after }) => {
  if (name === 'reset') {
    sequence++;
    change.value = null;
    cancelAnimationFrame(frame);
    after(() => {
      displayed.value = game.cash;
    });
    return;
  }
  const before = game.cash;
  after(() => {
    const delta = game.cash - before;
    if (!delta) return;
    countTo(game.cash);
    const id = ++sequence;
    // Measure the updated digits and replace any previous amount during rapid trades.
    void nextTick(() => {
      if (!target.value || id !== sequence) return;
      const rect = target.value.getBoundingClientRect();
      change.value = {
        id,
        delta,
        left: rect.left + rect.width / 2 + 'px',
        top: rect.bottom + 'px',
      };
    });
  });
});
</script>

<template>
  <span ref="balance" :aria-label="money(game.cash)">{{ money(displayed) }}</span>
  <Teleport to="body">
    <span
      v-if="change"
      :key="change.id"
      aria-hidden="true"
      class="cash-change mono"
      :class="{ loss: change.delta < 0 }"
      :style="{ left: change.left, top: change.top }"
      @animationend="change = null"
    >
      {{ (change.delta > 0 ? '+' : '−') + money(Math.abs(change.delta)) }}
    </span>
  </Teleport>
</template>

<style scoped>
.cash-change {
  position: fixed;
  z-index: 10000;
  pointer-events: none;
  translate: -50% 0;
  color: #a4e890;
  font-size: clamp(13px, 1vw, 16px);
  font-weight: 700;
  line-height: 1.2;
  text-shadow:
    0 1px 3px #000,
    0 0 6px #000;
  white-space: nowrap;
  animation: fade 850ms both;
}
.loss {
  color: #ff847b;
}
@media (prefers-reduced-motion: no-preference) {
  .cash-change {
    animation:
      fade 850ms both,
      drift 850ms ease-out reverse both;
  }
  .cash-change.loss {
    animation-direction: normal;
  }
}
@keyframes drift {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(30px);
  }
}
@keyframes fade {
  0%,
  100% {
    opacity: 0;
  }
  10%,
  70% {
    opacity: 1;
  }
}
</style>
