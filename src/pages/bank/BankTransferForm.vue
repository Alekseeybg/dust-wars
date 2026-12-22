<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue';
import { useGameStore } from 'stores/game';
import type { BankTransfer } from 'domain/bank';
import { bankReview } from 'domain/bank';
import { t } from 'src/presentation/i18n';
import { money } from 'src/presentation/format';
import { vFeedback, vMeter } from 'src/presentation/feedback';

const game = useGameStore();
const direction = ref<BankTransfer>('deposit');
const amount = ref('');
const inputId = useId();
const hintId = useId();
const transferId = useId();
const deposit = computed(() => direction.value === 'deposit');
const maximum = computed(() => (deposit.value ? game.maxDeposit : game.maxWithdrawal));
const allowanceLimited = computed(() => deposit.value && game.cash > game.bankWeek.remaining);
const value = computed(() => (/^\d+$/.test(amount.value) ? Number(amount.value) : 0));
const valid = computed(
  () =>
    !game.problem &&
    Number.isSafeInteger(value.value) &&
    value.value > 0 &&
    value.value <= maximum.value,
);
const quickAmounts = computed(() => [
  { label: '25%', value: Math.floor(maximum.value / 4) },
  { label: '50%', value: Math.floor(maximum.value / 2) },
  { label: t('Max'), value: maximum.value },
]);
const actionLabel = computed(() =>
  valid.value
    ? t(deposit.value ? 'Deposit {amount}' : 'Withdraw {amount}', { amount: money(value.value) })
    : deposit.value
      ? t('Deposit')
      : t('Withdraw'),
);
const hint = computed(() => {
  if (!maximum.value)
    return deposit.value
      ? game.bankWeek.remaining === 0
        ? t('Weekly deposit limit reached.')
        : t('No cash available to deposit.')
      : t('No funds available to withdraw.');
  if (amount.value && !valid.value)
    return t('Enter a whole dollar amount from 1 to {amount}.', { amount: money(maximum.value) });
  if (allowanceLimited.value)
    return t('Maximum {amount} · Limited by weekly allowance', { amount: money(maximum.value) });
  return t('Available: {amount}', { amount: money(maximum.value) });
});
const change = computed(() => (valid.value ? (deposit.value ? value.value : -value.value) : 0));
const depositTriggersReview = computed(() => {
  if (!deposit.value || !valid.value) return false;
  const current = bankReview(game.bank);
  const projected = bankReview(game.bank, value.value);
  return (
    !(current.repeatedDeposits || current.highBalance) &&
    (projected.repeatedDeposits || projected.highBalance)
  );
});

watch(
  direction,
  () => {
    amount.value = '';
  },
  { flush: 'sync' },
);
// A collector review can open the account while this page is already mounted.
watch(
  () => game.collecting,
  (collecting) => {
    if (!collecting && game.weekly?.dueNow && game.bank.balance > 0) direction.value = 'withdraw';
  },
  { immediate: true },
);

function submit() {
  if (valid.value && game.bankTransfer(direction.value, value.value)) amount.value = '';
}
</script>
<template>
  <form class="transfer" :aria-labelledby="transferId" @submit.prevent="submit">
    <h3 :id="transferId" class="sr-only">{{ t('Transfer funds') }}</h3>
    <fieldset class="directions">
      <legend class="sr-only">{{ t('Transfer direction') }}</legend>
      <label v-for="mode in ['deposit', 'withdraw'] as const" :key="mode">
        <input v-model="direction" type="radio" name="direction" :value="mode" />
        <span>{{ mode === 'deposit' ? t('Deposit') : t('Withdraw') }}</span>
      </label>
    </fieldset>
    <section v-if="deposit" class="allowance" :aria-label="t('Weekly deposit allowance')">
      <div class="allowance-heading">
        <h4>{{ t('Weekly deposit allowance') }}</h4>
        <span>{{ t('Resets on day {day}', { day: game.bankWeek.resetDay ?? game.day }) }}</span>
      </div>
      <progress
        v-meter
        :max="game.bankWeek.limit"
        :value="game.bank.depositedThisWeek"
        :aria-label="t('Weekly deposit allowance')"
      />
      <dl>
        <div>
          <dt>{{ t('Deposited this week') }}</dt>
          <dd v-feedback.gold="game.bank.depositedThisWeek" class="mono">
            {{ money(game.bank.depositedThisWeek) }} / {{ money(game.bankWeek.limit) }}
          </dd>
        </div>
        <div>
          <dt>{{ t('Remaining allowance') }}</dt>
          <dd v-feedback.gold="game.bankWeek.remaining" class="mono">
            {{ money(game.bankWeek.remaining) }}
          </dd>
        </div>
      </dl>
    </section>
    <div class="field">
      <div class="entry">
        <label :for="inputId" class="sr-only">{{ t('Transfer amount in dollars') }}</label>
        <span aria-hidden="true">$</span>
        <input
          :id="inputId"
          v-model="amount"
          name="amount"
          inputmode="numeric"
          autocomplete="off"
          type="text"
          :disabled="!maximum"
          :aria-invalid="amount !== '' && !valid"
          :aria-describedby="hintId"
          :placeholder="t('Amount')"
        />
      </div>
      <button type="submit" class="section-action transfer-action" :disabled="!valid">
        {{ actionLabel }}
      </button>
    </div>
    <div class="quick-amounts" role="group" :aria-label="t('Quick amounts')">
      <button
        v-for="quick in quickAmounts"
        :key="quick.label"
        type="button"
        class="section-action"
        :aria-pressed="valid && value === quick.value"
        :disabled="!quick.value"
        @click="amount = String(quick.value)"
      >
        {{ quick.label }}
      </button>
    </div>
    <p :id="hintId" class="hint" aria-live="polite">{{ hint }}</p>
    <p v-if="depositTriggersReview" class="review-warning" role="status">
      {{ t('This deposit triggers financial scrutiny at the next bank review.') }}
    </p>
    <dl v-if="valid" class="preview" aria-live="polite">
      <div>
        <dt>{{ t('Bank after') }}</dt>
        <dd class="mono">{{ money(game.bank.balance + change) }}</dd>
      </div>
      <div>
        <dt>{{ t('Cash after') }}</dt>
        <dd class="mono">{{ money(game.cash - change) }}</dd>
      </div>
    </dl>
    <p class="fee-note">{{ t('Deposits and withdrawals are free.') }}</p>
  </form>
</template>
<style scoped lang="scss">
.transfer {
  display: grid;
  align-content: start;
  gap: 8px;
  min-width: 0;
  padding: clamp(10px, 1.15vw, 14px);
  border: 1px solid var(--stroke-2);
  background: linear-gradient(140deg, #19191a, #0e0e0f);
  border-radius: 4px;
  container-type: inline-size;
}
h3,
h4 {
  margin: 0;
  color: var(--text);
  font: 700 var(--fs-note)/1.2 var(--sans);
  text-transform: uppercase;
  letter-spacing: 0.075em;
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
.directions {
  margin: 0;
  padding: 3px;
  border: 1px solid var(--stroke-2);
  border-radius: 5px;
  background: var(--bg-inset);
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 3px;
  min-width: 0;
}
.directions label {
  position: relative;
  cursor: pointer;
  min-width: 0;
}
.directions input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}
.directions span {
  display: grid;
  place-items: center;
  min-height: 38px;
  border: 1px solid transparent;
  border-radius: 3px;
  color: var(--muted);
  font-weight: 700;
  font-size: var(--fs-control);
}
.directions input:checked + span {
  background: linear-gradient(120deg, #302719, #1d1912);
  border-color: #79603c;
  color: var(--gold-soft);
  box-shadow: inset 0 1px #ffffff12;
}
.directions label:hover span {
  color: var(--paper);
}
.directions input:focus-visible + span {
  outline: 2px solid var(--gold-soft);
  outline-offset: 2px;
}
.allowance {
  display: grid;
  gap: 7px;
  padding: 10px;
  background: var(--bg-inset);
  border: 1px solid var(--stroke);
  border-radius: 3px;
}
.allowance-heading {
  display: flex;
  justify-content: space-between;
  gap: 4px 10px;
  flex-wrap: wrap;
  align-items: baseline;
}
.allowance-heading span,
dt {
  color: var(--muted);
  font-size: var(--fs-note);
}
progress {
  display: block;
  appearance: none;
  width: 100%;
  height: 7px;
  border: 1px solid var(--stroke-2);
  background: #19191b;
  border-radius: 2px;
  overflow: hidden;
}
progress::-webkit-progress-bar {
  background: #19191b;
}
progress::-webkit-progress-value {
  background: linear-gradient(90deg, #806739, #c4a26a);
}
progress::-moz-progress-bar {
  background: #b28c4c;
}
dl {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 8px;
  margin: 0;
}
dl div:last-child {
  text-align: right;
}
dd {
  color: var(--gold-soft);
  margin: 2px 0 0;
  font: 700 var(--fs-sm) var(--mono);
  overflow-wrap: anywhere;
}
.field {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 7px;
  min-width: 0;
}
.entry {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 8px;
  padding: 0 10px;
  border: 1px solid var(--stroke-2);
  border-radius: 4px;
  background: var(--bg-inset);
  color: var(--gold-soft);
}
.entry:focus-within {
  border-color: var(--gold);
}
.entry:has(input[aria-invalid='true']) {
  border-color: var(--wine-soft);
}
.entry input {
  width: 100%;
  min-width: 0;
  min-height: 42px;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--paper);
  font: 600 var(--fs-base) var(--mono);
}
.transfer-action {
  min-height: 44px;
  padding: 7px 8px;
  font-size: var(--fs-sm);
  letter-spacing: 0.02em;
  line-height: 1.15;
  white-space: normal;
  color: #fff0d2;
  background: linear-gradient(115deg, #70582c, #46371d);
  border-color: #a98954;
}
.transfer-action:enabled:hover {
  background: linear-gradient(115deg, #8b6d38, #5b4723);
  color: #fff5e0;
  border-color: #d3ac69;
}
.transfer-action:disabled {
  background: #29241c;
  color: #aaa194;
  border-color: #554b39;
  opacity: 1;
}
.quick-amounts {
  display: flex;
  gap: 6px;
  justify-content: flex-start;
}
.quick-amounts button {
  flex: 1;
  min-height: 32px;
  font-size: var(--fs-note);
}
.quick-amounts button[aria-pressed='true'] {
  border-color: var(--gold);
  color: var(--gold-soft);
  background: #2c2519;
}
.quick-amounts button:disabled {
  color: var(--muted-2);
  opacity: 0.8;
}
.preview {
  border: 1px solid #554b35;
  border-left: 3px solid var(--gold);
  border-radius: 3px;
  padding: 10px;
  background: #11110e;
}
.hint,
.fee-note {
  color: var(--muted);
  font-size: var(--fs-note);
  line-height: 1.4;
  margin: 0;
}
.review-warning {
  margin: 0;
  color: var(--wine-soft);
  font-size: var(--fs-note);
  line-height: 1.4;
}
.fee-note {
  border-top: 1px solid var(--stroke);
  padding-top: 8px;
}
@container (max-width: 240px) {
  .field {
    grid-template-columns: 1fr;
  }
}
</style>
