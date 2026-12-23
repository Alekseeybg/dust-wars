<script setup lang="ts">
import { failureText } from 'src/presentation/errors';
import { t } from 'src/presentation/i18n';

import { computed, ref, useId, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { notify } from 'src/presentation/notify';
import { useGameStore } from 'stores/game';
import Panel from './Panel.vue';
import SectionHeading from './SectionHeading.vue';
import { CONFIG } from 'data/config';
import { prepareDebtPayment } from 'domain/debt';
import { money } from 'src/presentation/format';
import MoneyFeedback from './MoneyFeedback.vue';
import { vFeedback, vMeter } from 'src/presentation/feedback';

const game = useGameStore();
const { weekly, day, cash, debt, maxDebtPayment, finalDay, nextInterest } = storeToRefs(game);
const countdown = computed(() => {
  const invoice = weekly.value;
  if (!invoice) return '';
  if (invoice.missed || !invoice.remaining)
    return invoice.next
      ? t('Next {amount} on day {day}', {
          amount: money(invoice.next.amount),
          day: invoice.next.day,
        })
      : t('Last collection');
  if (invoice.dueNow) return t('Due today');
  return invoice.daysLeft === 1
    ? t('Due tomorrow')
    : t('{days} days left', { days: invoice.daysLeft });
});
const paymentHintId = useId();
const amount = ref('');
const paymentAmount = computed(() => (/^\d+$/.test(amount.value) ? Number(amount.value) : 0));

const payment = computed(() => prepareDebtPayment(game, paymentAmount.value));
const lowWorkingCapital = computed(() => {
  const plan = payment.value;
  return (
    plan.ok &&
    plan.update.cash + game.bank.balance < CONFIG.WORKING_CAPITAL_WARNING &&
    !game.cargoUsed
  );
});
const paymentHint = computed(() => {
  if (!debt.value) return t('Debt cleared. Keep what you earn.');
  if (!cash.value)
    return game.bank.balance
      ? t('Withdraw cash from the bank to repay your debt.')
      : t('Earn some cash to repay your debt.');
  if (amount.value === '')
    return t('Available to repay · {amount}', { amount: money(maxDebtPayment.value) });
  const plan = payment.value;
  if (!plan.ok) return failureText(plan.reason);
  const remainingFunds = plan.update.cash + game.bank.balance;
  if (lowWorkingCapital.value) {
    return t(
      !plan.update.debt
        ? 'Debt cleared, but only {amount} remains in cash and savings. Keep funds for your next trade.'
        : 'Only {amount} remains in cash and savings after payment. Keep funds for your next trade.',
      { amount: money(remainingFunds) },
    );
  }
  if (!plan.update.debt)
    return t('Clears the debt and opens continued trading without a deadline.');
  return t('After payment: {debt} owed, {cash} cash.', {
    debt: money(plan.update.debt),
    cash: money(plan.update.cash),
  });
});

watch([day, debt, () => game.seed], () => {
  amount.value = '';
});

function payDebt() {
  const result = game.payDebt(paymentAmount.value);
  if (result.ok && !game.debt) return;
  notify({
    type: result.ok ? 'positive' : 'negative',
    message: result.ok
      ? t('Paid {amount} toward debt.', { amount: money(result.paid) })
      : failureText(result.reason),
  });
}
</script>
<template>
  <Panel :title="t('Debt')" variant="sidebar" data-tutorial-target="debt">
    <template #header
      ><SectionHeading
        illustration="collector"
        :title="t('Debt')"
        :subtitle="debt ? t('Due day {day}', { day: game.rules.deadline }) : t('Paid in full')"
    /></template>
    <form class="debt-payment" @submit.prevent="payDebt">
      <div class="debt-payment__balance" :class="{ 'debt-payment__balance--cleared': debt === 0 }">
        <span>{{ t('Outstanding') }}</span
        ><strong v-feedback="-debt" class="mono"
          ><MoneyFeedback :amount="debt" :campaign="game.seed"
        /></strong>
      </div>
      <p v-if="debt" class="terms">
        <template v-if="finalDay">{{
          t('Final day. Pay in full before ending the day.')
        }}</template>
        <template v-else>{{
          t('{rate}% daily · +{amount} tomorrow', {
            rate: game.rules.interestPercent,
            amount: money(nextInterest),
          })
        }}</template>
        <span v-if="game.unlockedFeatures.bank" class="cash-rule">{{
          t('The loan shark accepts cash only.')
        }}</span>
      </p>
      <div
        v-if="weekly"
        class="weekly"
        :class="{ urgent: weekly.daysLeft <= 1 && weekly.remaining, paid: !weekly.remaining }"
      >
        <div>
          <strong>{{ t('Weekly payment') }}</strong
          ><span>{{ t('Day') }} {{ weekly.due }}</span>
        </div>
        <div>
          <b class="mono">{{
            weekly.missed
              ? t('Missed')
              : weekly.remaining
                ? t('{amount} left', { amount: money(weekly.remaining) })
                : t('Paid')
          }}</b>
          <span>{{ countdown }}</span>
        </div>
        <progress
          v-meter
          :max="weekly.target"
          :value="weekly.paid"
          :aria-label="t('Weekly repayment progress')"
        />
        <div>
          <span>{{ t('Weekly credit') }}</span
          ><span v-feedback.gold="weekly.paid" class="mono"
            >{{ money(weekly.paid) }} / {{ money(weekly.target) }}</span
          >
        </div>
        <button
          type="button"
          class="section-action section-action--block"
          v-if="weekly.dueNow"
          @click="game.requestCollection()"
        >
          {{ t('Meet loan shark') }}
        </button>
      </div>
      <div v-if="maxDebtPayment" class="payment-entry">
        <label class="payment-entry__field">
          <span aria-hidden="true">$</span>
          <input
            v-model="amount"
            type="text"
            autocomplete="off"
            inputmode="numeric"
            :placeholder="t('Amount')"
            :aria-invalid="amount !== '' && !payment.ok"
            :aria-label="t('Payment amount in dollars')"
            :aria-describedby="paymentHintId"
          />
        </label>
        <button
          class="section-action"
          type="button"
          :class="{ 'is-max': paymentAmount === maxDebtPayment }"
          @click="amount = String(maxDebtPayment)"
        >
          {{ t('Max') }}
        </button>
      </div>
      <button
        class="section-action section-action--block section-action--accent payment__button debt-payment__button"
        type="submit"
        :disabled="!payment.ok"
        :aria-describedby="paymentHintId"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 5h12v7H2zM2 7h12M5 10h2" /></svg>
        <span>{{ debt === 0 ? t('Debt cleared') : t('Pay debt') }}</span>
        <span v-if="payment.ok" class="payment__meta mono">{{ money(payment.paid) }}</span>
      </button>
      <p
        :id="paymentHintId"
        class="debt-payment__hint"
        :class="{ 'debt-payment__hint--warning': lowWorkingCapital }"
        aria-live="polite"
      >
        {{ paymentHint }}
      </p>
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
  color: #c0bdb7;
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
  color: #c0bdb7;
  font-size: var(--fs-note);
  line-height: 1.5;
}
.debt-payment__hint--warning {
  color: var(--gold-soft);
}
.cash-rule {
  display: block;
  margin: 4px 0 0;
  color: var(--muted);
  font-size: var(--fs-note);
  line-height: 1.4;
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
  color: var(--muted);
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
.weekly {
  --status: var(--gold-soft);
  padding: 12px 0;
  margin-bottom: 12px;
  border-block: 1px solid var(--stroke-2);
  display: grid;
  gap: 7px;
  font-size: var(--fs-note);
  color: var(--muted);
}
.weekly.urgent {
  --status: #ef8179;
}
.weekly.paid {
  --status: var(--forest-soft);
}
.weekly div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.weekly strong {
  color: var(--text);
  text-transform: uppercase;
  letter-spacing: 0.07em;
  font-size: var(--fs-label);
}
.weekly div:nth-child(2) {
  color: var(--status);
}
.weekly b {
  font-size: var(--fs-value);
}
progress {
  appearance: none;
  width: 100%;
  height: 5px;
  border: none;
  background: #303030;
  border-radius: 4px;
  overflow: hidden;
}
progress::-webkit-progress-bar {
  background: #303030;
}
progress::-webkit-progress-value {
  background: var(--status);
}
progress::-moz-progress-bar {
  background: var(--status);
}
</style>
