<script setup lang="ts">
import { t } from 'src/presentation/i18n';

import { clamp } from 'utils/math';

const model = defineModel<number>({ required: true });
const props = withDefaults(
  defineProps<{ min?: number; max?: number; label?: string; disabled?: boolean }>(),
  {
    min: 1,
    max: 9999,
    label: 'Quantity',
  },
);

function step(delta: number) {
  const value = model.value;
  const rounded = delta > 0 ? Math.floor(value) : Math.ceil(value);
  model.value = Number.isFinite(value) ? clamp(rounded + delta, props.min, props.max) : props.min;
}

function onInput(event: Event) {
  model.value = (event.target as HTMLInputElement).valueAsNumber;
}
</script>

<template>
  <div class="qty">
    <button
      class="qty__btn"
      type="button"
      :disabled="disabled || model <= min"
      :aria-label="t('Decrease quantity')"
      @click="step(-1)"
    >
      −
    </button>
    <input
      class="qty__input mono"
      :disabled="disabled"
      type="number"
      :aria-label="t(label)"
      :value="Number.isFinite(model) ? model : ''"
      required
      inputmode="numeric"
      step="1"
      :min="min"
      :max="max"
      @input="onInput"
    />
    <button
      class="qty__btn"
      type="button"
      :disabled="disabled || model >= max"
      :aria-label="t('Increase quantity')"
      @click="step(1)"
    >
      +
    </button>
  </div>
</template>

<style lang="scss" scoped>
.qty {
  display: inline-flex;
  align-items: stretch;
  height: calc(34px + 3 * var(--desktop-step));
  background: linear-gradient(115deg, #19191b 0 24%, #080809 24% 76%, #19191b 76%);
  border: 1px solid rgba(214, 204, 184, 0.24);
  border-radius: 2px;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.04),
    inset 0 -1px 0 rgba(0, 0, 0, 0.32);
  overflow: hidden;
  transition:
    background 140ms ease,
    border-color 140ms ease;
}

/* Whole group responds to any focus inside it — a soft gold rim replaces
   the browser's default outline. */
.qty:focus-within {
  background: rgba(0, 0, 0, 0.38);
  border-color: rgba(184, 137, 63, 0.38);
}

.qty__btn {
  width: calc(31px + 2 * var(--desktop-step));
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  font-size: var(--fs-base);
  font-weight: 500;
  line-height: 1;
  color: var(--muted);
  background: transparent;
  border: none;
  cursor: pointer;
  transition:
    color 120ms ease,
    background 120ms ease;
}

.qty__btn:hover:not(:disabled) {
  color: var(--gold-soft);
  background: rgba(184, 137, 63, 0.1);
}

.qty__btn:active:not(:disabled) {
  color: var(--gold-soft);
  background: rgba(184, 137, 63, 0.18);
}

.qty__btn:focus {
  outline: none;
}

.qty__btn:focus-visible {
  outline: none;
  color: var(--gold-soft);
  background: rgba(184, 137, 63, 0.14);
}

.qty__btn:disabled {
  color: var(--muted-2);
  cursor: not-allowed;
}

.qty__input {
  width: 52px;
  padding: 0;
  text-align: center;
  font-size: var(--fs-sm);
  font-weight: 700;
  color: var(--text);
  background: transparent;
  border: none;
  border-left: 1px solid rgba(214, 204, 184, 0.07);
  border-right: 1px solid rgba(214, 204, 184, 0.07);
  appearance: textfield;
  -moz-appearance: textfield;
}

.qty__input:user-invalid {
  color: var(--ember);
}

.qty__input::-webkit-outer-spin-button,
.qty__input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  appearance: none;
  margin: 0;
}

/* Focus indication is background-only — no outline, no border flash. */
.qty__input:focus,
.qty__input:focus-visible {
  outline: none;
  outline-offset: 0;
  color: var(--gold-soft);
  background: rgba(184, 137, 63, 0.08);
}
</style>
