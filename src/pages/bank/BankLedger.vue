<script setup lang="ts">
import { computed, useId } from 'vue';
import { useGameStore } from 'stores/game';
import { money } from 'src/presentation/format';
import { t } from 'src/presentation/i18n';
import type { CampaignEvent } from 'domain/events';

const game = useGameStore();
const titleId = useId();
type BankEntry = Extract<
  CampaignEvent,
  { type: 'bankDeposit' | 'bankWithdrawal' | 'bankInterest' }
>;
function isBankEntry(event: CampaignEvent): event is BankEntry {
  return (
    event.type === 'bankDeposit' || event.type === 'bankWithdrawal' || event.type === 'bankInterest'
  );
}
const transactions = computed(() => game.events.filter(isBankEntry).reverse());
function transactionLabel(entry: BankEntry) {
  switch (entry.type) {
    case 'bankDeposit':
      return t('Deposit');
    case 'bankWithdrawal':
      return t('Withdrawal');
    case 'bankInterest':
      return t('Interest credited');
  }
}
</script>
<template>
  <section class="ledger-card" :aria-labelledby="titleId">
    <header>
      <h3 :id="titleId">{{ t('Bank ledger') }}</h3>
    </header>
    <p v-if="!transactions.length" class="empty">
      {{ t('Your bank transactions will appear here.') }}
    </p>
    <div v-else class="ledger dust-scroll" tabindex="0" role="region" :aria-labelledby="titleId">
      <table>
        <thead>
          <tr>
            <th scope="col">{{ t('Day') }}</th>
            <th scope="col">{{ t('Transaction') }}</th>
            <th scope="col">{{ t('Amount') }}</th>
            <th scope="col">{{ t('Balance') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(entry, index) in transactions" :key="transactions.length - index">
            <td class="mono day">{{ entry.day }}</td>
            <td>
              <span
                class="transaction"
                :class="{ 'interest-label': entry.type === 'bankInterest' }"
              >
                <span v-if="entry.type === 'bankInterest'" class="interest-icon" aria-hidden="true"
                  >%</span
                >
                {{ transactionLabel(entry) }}
              </span>
            </td>
            <td
              class="mono"
              :class="
                entry.type === 'bankWithdrawal'
                  ? 'outflow'
                  : entry.type === 'bankInterest'
                    ? 'interest-credit'
                    : 'inflow'
              "
            >
              {{ entry.type === 'bankWithdrawal' ? '−' : '+' }}{{ money(entry.amount) }}
            </td>
            <td class="mono">{{ money(entry.balance) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
<style scoped lang="scss">
.ledger-card {
  min-width: 0;
  align-self: stretch;
  background: linear-gradient(155deg, #181819, #101011 60%);
  border: 1px solid #62543b;
  border-radius: 4px;
  overflow: hidden;
}
header {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 5px 12px;
  justify-content: space-between;
  padding: 14px 12px;
  border-bottom: 1px solid var(--stroke-2);
  background: linear-gradient(100deg, #26231e, #141415);
}
h3 {
  margin: 0;
  color: var(--paper);
  font: 700 var(--fs-sm)/1.2 var(--sans);
  text-transform: uppercase;
  letter-spacing: 0.075em;
}
.empty {
  padding: 22px 14px;
  color: var(--muted);
  font-size: var(--fs-detail);
  margin: 0;
  line-height: 1.5;
  text-align: center;
}
.ledger {
  max-height: 445px;
  overflow: auto;
}
.ledger:focus-visible {
  outline: 1px solid var(--gold);
  outline-offset: -2px;
}
table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: var(--fs-detail);
  text-align: left;
}
td,
th {
  padding: 10px 7px;
  border-bottom: 1px solid var(--stroke);
  vertical-align: middle;
}
th {
  position: sticky;
  top: 0;
  z-index: 1;
  background: #171718;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 0.045em;
  font: 700 var(--fs-caption) var(--sans);
}
td:first-child,
th:first-child {
  padding-left: 12px;
}
td:last-child,
th:last-child {
  padding-right: 12px;
}
td:nth-child(n + 3),
th:nth-child(n + 3) {
  text-align: right;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.day {
  color: var(--muted);
}
.transaction {
  display: inline-flex;
  gap: 5px;
  align-items: center;
  line-height: 1.25;
}
.interest-label,
.interest-credit {
  color: var(--gold-soft);
}
.interest-icon {
  display: inline-grid;
  place-items: center;
  width: 16px;
  height: 16px;
  flex: none;
  border: 1px solid #6b5936;
  border-radius: 3px;
  background: #302619;
  font: 700 var(--fs-micro) var(--mono);
  color: var(--gold-soft);
}
.inflow {
  color: var(--forest-soft);
}
.outflow {
  color: var(--wine-soft);
}
@media (max-width: 420px) {
  th,
  td {
    padding-inline: 5px;
    font-size: var(--fs-note);
  }
  th:first-child,
  td:first-child {
    padding-left: 6px;
  }
  th:last-child,
  td:last-child {
    padding-right: 6px;
  }
}
</style>
