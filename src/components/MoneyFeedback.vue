<script setup lang="ts">
import { nextTick, onUnmounted, ref, useTemplateRef, watch } from 'vue';
import { money } from 'src/presentation/format';
import { reducedMotion } from 'src/presentation/feedback';

const props = defineProps<{ amount: number; campaign: number; floating?: boolean }>();
const target = useTemplateRef<HTMLElement>('balance');
const change = ref<{ id: number; delta: number; left: string; top: string } | null>(null);
let sequence = 0;

const displayed = ref(props.amount);
let frame = 0;
onUnmounted(() => cancelAnimationFrame(frame));

function countTo(balance: number) {
  cancelAnimationFrame(frame);
  const start = displayed.value;
  const difference = balance - start;
  if (!difference || reducedMotion()) {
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

watch(
  () => [props.amount, props.campaign] as const,
  ([amount, campaign], [before, previousCampaign]) => {
    if (campaign !== previousCampaign) {
      sequence++;
      change.value = null;
      cancelAnimationFrame(frame);
      displayed.value = amount;
      return;
    }
    const delta = amount - before;
    if (!delta) return;
    countTo(amount);
    if (!props.floating || reducedMotion()) return;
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
  },
);
</script>

<template>
  <span ref="balance" :aria-label="money(amount)">{{ money(displayed) }}</span>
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
  --drift-from: 30px;
  --drift-to: 0px;
  animation: cash-drift 850ms ease-out both;
}
.loss {
  color: #ff847b;
  --drift-from: 0px;
  --drift-to: 30px;
}
@keyframes cash-drift {
  from {
    opacity: 0;
    transform: translateY(var(--drift-from));
  }
  10%,
  70% {
    opacity: 1;
  }
  to {
    opacity: 0;
    transform: translateY(var(--drift-to));
  }
}
@media (max-width: 600px) {
  .cash-change {
    --drift-from: 12px;
    --drift-to: 0px;
    font-size: 12px;
  }
  .cash-change.loss {
    --drift-from: 0px;
    --drift-to: 12px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .cash-change {
    --drift-from: 0px;
    --drift-to: 0px;
  }
}
</style>
