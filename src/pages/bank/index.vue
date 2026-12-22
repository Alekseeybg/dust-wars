<script setup lang="ts">
import { computed } from 'vue';
import { CONFIG } from 'data/config';
import { bankReview } from 'domain/bank';
import { useGameStore } from 'stores/game';
import { money } from 'src/presentation/format';
import { t } from 'src/presentation/i18n';
import Panel from 'components/Panel.vue';
import SectionHeading from 'components/SectionHeading.vue';
import BankTransferForm from './BankTransferForm.vue';
import BankLedger from './BankLedger.vue';
import wallet from 'src/assets/events/wallet.webp';
import MoneyFeedback from 'components/MoneyFeedback.vue';
import { vFeedback, vMeter } from 'src/presentation/feedback';

const game = useGameStore();
const review = computed(() => bankReview(game.bank));
const reviewFlagged = computed(() => review.value.repeatedDeposits || review.value.highBalance);
const accountSubtitle = computed(() =>
  game.unlockedFeatures.bank
    ? t('Personal account · Day {day}', { day: game.day })
    : t('Account locked'),
);
const requirements = computed(() => [
  {
    label: t('Reach day {day}', { day: CONFIG.BANK_UNLOCK_DAY }),
    value: game.day,
    max: CONFIG.BANK_UNLOCK_DAY,
    current: t('Day {day}', { day: game.day }),
  },
  {
    label: t('Carry {amount} in cash', { amount: money(CONFIG.BANK_UNLOCK_CASH) }),
    value: game.cash,
    max: CONFIG.BANK_UNLOCK_CASH,
    current: money(game.cash),
  },
]);
</script>
<template>
  <div class="bank-page">
    <Panel class="bank-panel" :title="t('Bank')">
      <template #header>
        <SectionHeading
          class="bank-masthead"
          illustration="wallet"
          :title="t('Bank')"
          :subtitle="accountSubtitle"
        />
      </template>
      <div v-if="!game.unlockedFeatures.bank" class="locked-account">
        <img :src="wallet" alt="" class="locked-art" />
        <div class="locked-content">
          <h3>{{ t('Earn access to banking') }}</h3>
          <p>
            {{
              t(
                'Meet both requirements to open your account. Once unlocked, you can bank from any neighborhood.',
              )
            }}
          </p>
          <div v-for="requirement in requirements" :key="requirement.label" class="requirement">
            <div class="requirement-title">
              <strong>{{ requirement.label }}</strong>
              <span :class="{ complete: requirement.value >= requirement.max }">{{
                requirement.value >= requirement.max ? t('Complete') : requirement.current
              }}</span>
            </div>
            <progress
              v-meter
              :value="Math.min(requirement.value, requirement.max)"
              :max="requirement.max"
              :aria-label="requirement.label"
            />
          </div>
          <router-link class="section-action section-action--block" to="/market">{{
            t('Back to market')
          }}</router-link>
        </div>
      </div>
      <div v-else class="account">
        <div class="account-actions">
          <section class="balance-hero" :aria-label="t('Bank balance')">
            <div class="balance-grid">
              <div class="balance balance--bank">
                <span class="stat-label">{{ t('Bank balance') }}</span>
                <strong v-feedback="game.bank.balance" class="balance-value mono"
                  ><MoneyFeedback :amount="game.bank.balance" :campaign="game.seed"
                /></strong>
                <small class="accrued">{{
                  t('+{amount} accrued interest', { amount: money(game.bankWeek.pendingInterest) })
                }}</small>
              </div>
              <div class="balance balance--cash">
                <span class="stat-label">{{ t('Cash on hand') }}</span>
                <strong v-feedback="game.cash" class="balance-value mono"
                  ><MoneyFeedback :amount="game.cash" :campaign="game.seed"
                /></strong>
              </div>
            </div>
            <div class="interest-summary">
              <span class="rate">{{
                t('{rate}% weekly interest', { rate: CONFIG.BANK_WEEKLY_INTEREST_PERCENT })
              }}</span>
              <span>{{ t('Paid on day {day}', { day: game.bankWeek.resetDay ?? game.day }) }}</span>
              <small>{{ t('Calculated daily on your closing bank balance.') }}</small>
            </div>
            <details class="review">
              <summary :class="{ flagged: reviewFlagged }">
                {{
                  reviewFlagged
                    ? t('Financial review · +1 Heat on day {day}', {
                        day: game.bankWeek.resetDay ?? game.day,
                      })
                    : t('Financial review')
                }}
              </summary>
              <p>
                {{
                  t(
                    'Deposits of at least {deposit} in two consecutive banking weeks or a balance reaching {balance} during the week trigger IRS scrutiny. A review adds at most 1 Heat.',
                    {
                      deposit: money(CONFIG.BANK_SCRUTINY_DEPOSIT),
                      balance: money(CONFIG.BANK_SCRUTINY_BALANCE),
                    },
                  )
                }}
              </p>
              <p v-if="game.bank.previousLargeDepositWeek">
                {{ t('Last week reached the large-deposit threshold.') }}
              </p>
            </details>
          </section>
          <BankTransferForm />
        </div>
        <BankLedger />
      </div>
    </Panel>
  </div>
</template>
<style scoped lang="scss">
.bank-page {
  display: grid;
  container-type: inline-size;
}
.bank-page :deep(.panel__head),
.bank-page :deep(.panel__body) {
  padding: 0;
}
.bank-page :deep(a.section-action) {
  text-decoration: none;
}
.bank-page :deep(.bank-masthead[data-art='wallet']) {
  min-height: clamp(88px, 8.5cqw, 116px);
  padding: 14px 22px;
  &::before {
    width: min(80%, 790px);
    background:
      var(--print-grain),
      linear-gradient(90deg, #080808 0%, #08080888 32%, transparent 75%),
      var(--picture) right 75% / cover no-repeat;
  }
  .section-heading__title {
    font-size: clamp(32px, 4.2cqw, 48px);
  }
  .section-heading__subtitle {
    font-size: var(--fs-control);
  }
}
.account {
  padding: clamp(12px, 1.4vw, 20px);
  display: grid;
  grid-template-columns: minmax(0, 1.18fr) minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}
.account-actions {
  display: grid;
  gap: 12px;
  min-width: 0;
}
.balance-hero {
  min-width: 0;
  padding: clamp(12px, 1.2vw, 16px);
  background: linear-gradient(135deg, #242220 0%, #171719 53%, #0d0d0e);
  border: 1px solid #79613d;
  border-radius: 4px;
  box-shadow:
    inset 0 1px #ffffff15,
    inset 0 -3px 8px #0006;
}
.balance-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}
.balance {
  min-width: 0;
  display: grid;
  gap: 5px;
}
.stat-label {
  color: var(--muted);
  font: 700 var(--fs-note)/1.3 var(--sans);
  text-transform: uppercase;
  letter-spacing: 0.075em;
}
.balance-value {
  font-size: clamp(30px, 4.15cqw, 44px);
  font-weight: 700;
  line-height: 1.12;
  color: var(--gold-soft);
  overflow-wrap: anywhere;
  text-shadow: 0 2px 6px #0005;
}
.balance--cash {
  border-left: 1px solid var(--stroke-2);
  padding-left: 14px;
  align-self: stretch;
  align-content: start;
}
.balance--cash .balance-value {
  font-size: clamp(19px, 2.4cqw, 27px);
  color: var(--paper);
}
.accrued {
  color: var(--gold-soft);
  font-size: var(--fs-detail);
  line-height: 1.35;
}
.interest-summary {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 12px;
  border-top: 1px solid var(--stroke-2);
  margin-top: 9px;
  padding-top: 8px;
  color: var(--muted);
  font-size: var(--fs-detail);
}
.rate {
  color: var(--paper);
  font-weight: 700;
}
.interest-summary small {
  width: 100%;
  color: var(--muted);
  font-size: var(--fs-note);
  line-height: 1.4;
}
.review {
  margin-top: 9px;
  padding-top: 8px;
  border-top: 1px solid var(--stroke);
  color: var(--muted);
  font-size: var(--fs-note);
  line-height: 1.4;
}
.review summary {
  cursor: pointer;
  color: var(--gold-soft);
}
.review summary.flagged {
  color: var(--wine-soft);
}
.review p {
  margin: 7px 0 0;
}
.locked-account {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1fr);
  align-items: stretch;
}
.locked-content {
  padding: clamp(12px, 2vw, 22px);
  display: grid;
  gap: 14px;
}
.locked-art {
  width: 100%;
  height: 100%;
  min-height: 260px;
  object-fit: cover;
  object-position: 54% center;
  border-right: 1px solid var(--stroke);
}
h3,
p {
  margin: 0;
}
h3 {
  font: 800 var(--fs-lg)/1.15 var(--display);
  text-transform: uppercase;
  color: var(--paper);
}
.locked-content p {
  color: var(--muted);
  font-size: var(--fs-control);
}
.requirement {
  display: grid;
  gap: 9px;
  background: var(--bg-inset);
  border: 1px solid var(--stroke-2);
  padding: 14px;
  border-radius: 4px;
}
.requirement-title {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 4px 12px;
  font-size: var(--fs-control);
}
.requirement-title span {
  color: var(--gold-soft);
}
.requirement-title .complete {
  color: var(--forest-soft);
}
progress {
  display: block;
  appearance: none;
  width: 100%;
  height: 10px;
  border: 1px solid var(--stroke-2);
  border-radius: 2px;
  background: #171719;
  overflow: hidden;
}
progress::-webkit-progress-bar {
  background: #171719;
}
progress::-webkit-progress-value {
  background: linear-gradient(90deg, #88703d, #c4a26a);
}
progress::-moz-progress-bar {
  background: #b28c4c;
}
@container (max-width: 800px) {
  .account {
    grid-template-columns: minmax(0, 1fr);
  }
}
@container (max-width: 600px) {
  .locked-account {
    grid-template-columns: 1fr;
  }
  .locked-art {
    min-height: 0;
    height: clamp(115px, 27cqw, 180px);
    object-position: center 70%;
  }
}
@container (max-width: 380px) {
  .balance-grid {
    gap: 9px;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  }
  .balance--cash {
    padding-left: 9px;
  }
  .bank-page :deep(.bank-masthead[data-art='wallet']) {
    padding-inline: 14px;
  }
}
</style>
