<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { Notify } from 'quasar';
import { useGameStore } from 'stores/game';
import Panel from './Panel.vue';
import SectionHeading from './SectionHeading.vue';
import { CONFIG } from 'data/config';
import { prepareDebtPayment } from 'domain/debt';
import { money } from 'utils/format';

const game = useGameStore();
const { day, cash, debt, maxDebtPayment, finalDay, nextInterest } = storeToRefs(game);
const paymentHintId = useId();
const amount = ref('');
const paymentAmount = computed(() => (/^\d+$/.test(amount.value) ? Number(amount.value) : 0));

const payment = computed(() => prepareDebtPayment(game, paymentAmount.value));
const paymentHint = computed(() => {
  if (!debt.value) return 'Debt cleared. Keep what you earn.';
  if (!cash.value) return 'Earn some cash to repay your debt.';
  if (amount.value === '') return 'Available to repay · ' + money(maxDebtPayment.value);
  const plan = payment.value;
  if (!plan.ok) return plan.reason;
  if (!plan.update.debt) return 'Clears the debt and starts the Building phase.';
  if (plan.update.cash < CONFIG.JOB_CASH_LIMIT && !game.cargoUsed && !game.finalDay)
    return 'Low cash after payment. A street job costs one day.';
  return (
    'After payment: ' + money(plan.update.debt) + ' owed, ' + money(plan.update.cash) + ' cash.'
  );
});

watch([day, debt, () => game.seed], () => {
  amount.value = '';
});

function payDebt() {
  const result = game.payDebt(paymentAmount.value);
  if (result.ok && !game.debt) return;
  Notify.create({
    type: result.ok ? 'positive' : 'negative',
    message: result.ok ? 'Paid ' + money(result.paid) + ' toward debt.' : result.reason,
  });
}
</script>
<template>
  <Panel title="Debt" variant="sidebar">
    <template #header
      ><SectionHeading
        title="Debt"
        :subtitle="debt ? 'Due day ' + CONFIG.MAX_DAYS : 'Paid in full'"
    /></template>
    <form class="debt-payment" @submit.prevent="payDebt">
      <div class="debt-payment__balance" :class="{ 'debt-payment__balance--cleared': debt === 0 }">
        <span>Outstanding</span><strong class="mono">{{ money(debt) }}</strong>
      </div>
      <p v-if="debt" class="terms">
        <template v-if="finalDay">Final day. Pay in full before ending the day.</template>
        <template v-else
          >{{ CONFIG.DAILY_INTEREST_PERCENT }}% daily · +{{
            money(nextInterest)
          }}
          tomorrow</template
        >
      </p>
      <div v-if="maxDebtPayment" class="payment-entry">
        <label class="payment-entry__field">
          <span aria-hidden="true">$</span>
          <input
            v-model="amount"
            type="text"
            autocomplete="off"
            inputmode="numeric"
            placeholder="Amount"
            :aria-invalid="amount !== '' && !payment.ok"
            aria-label="Payment amount in dollars"
            :aria-describedby="paymentHintId"
          />
        </label>
        <button
          class="section-action"
          type="button"
          :class="{ 'is-max': paymentAmount === maxDebtPayment }"
          @click="amount = String(maxDebtPayment)"
        >
          Max
        </button>
      </div>
      <button
        class="section-action section-action--block section-action--accent payment__button debt-payment__button"
        type="submit"
        :disabled="!payment.ok"
        :aria-describedby="paymentHintId"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 5h12v7H2zM2 7h12M5 10h2" /></svg>
        <span>{{ debt === 0 ? 'Debt cleared' : 'Pay debt' }}</span>
        <span v-if="payment.ok" class="payment__meta mono">{{ money(payment.paid) }}</span>
      </button>
      <p :id="paymentHintId" class="debt-payment__hint" aria-live="polite">{{ paymentHint }}</p>
    </form>
  </Panel>
</template>
<style lang="scss" scoped>
.payment__button {
  justify-content: flex-start;
  gap: 10px;
}
.payment__meta {
  margin-left: auto;
  font-size: var(--fs-note);
  font-weight: 500;
  letter-spacing: 0;
  text-transform: none;
}
.debt-payment__balance {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
  color: #a6a6ad;
  font-size: var(--fs-detail);
}
.debt-payment__balance strong {
  color: #e45b54;
  font-size: var(--fs-value);
  font-weight: 600;
}
.debt-payment__balance--cleared strong {
  color: #a7ba80;
}
.debt-payment__hint {
  margin: 10px 0 0;
  color: #a6a6ad;
  font-size: var(--fs-note);
  line-height: 1.5;
}
.terms {
  font-size: var(--fs-note);
  color: var(--gold-soft);
  margin: 0 0 10px;
}
.payment-entry {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 6px;
  padding: 4px;
  margin-bottom: 8px;
  background: linear-gradient(#080808, #101010);
  border: 1px solid var(--stroke-2);
  border-radius: var(--r-lg);
  box-shadow: inset 0 2px 5px #0009;
  transition: border-color var(--t-fast);
}
.payment-entry:focus-within {
  border-color: var(--gold);
}
.payment-entry__field {
  display: flex;
  align-items: center;
  min-width: 0;
  padding-left: 9px;
  gap: 9px;
  font: 600 var(--fs-base) var(--mono);
  color: var(--gold-soft);
  cursor: text;
}
.payment-entry input {
  min-width: 0;
  width: 100%;
  background: transparent;
  color: var(--text);
  border: 0;
  border-left: 1px solid var(--stroke-2);
  padding: 0 10px;
  height: 24px;
  font: inherit;
  caret-color: var(--gold-soft);
  outline: none;
}
.payment-entry input::placeholder {
  font: 500 var(--fs-detail) var(--sans);
  color: var(--muted-2);
}
.payment-entry .section-action {
  min-height: 32px;
  font-size: var(--fs-label);
  border-radius: var(--r-md);
}
.payment-entry .is-max {
  color: var(--gold-soft);
  border-color: var(--gold-dim);
}
.debt-payment__button:disabled {
  opacity: 1 !important;
  color: var(--muted-2);
  border-color: var(--stroke-2);
}
</style>
