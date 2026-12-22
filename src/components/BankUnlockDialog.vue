<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useGameStore } from 'stores/game';
import { t } from 'src/presentation/i18n';
import BaseDialog from './BaseDialog.vue';
import SectionHeading from './SectionHeading.vue';
import wallet from 'src/assets/events/wallet.webp';

const game = useGameStore();
const router = useRouter();
function openBank() {
  game.dismissBankNotice();
  if (!game.problem) void router.push('/bank');
}
</script>

<template>
  <BaseDialog
    :model-value="true"
    persistent
    variant="encounter"
    tone="reward"
    :title="t('Banking unlocked')"
  >
    <template #header="{ titleId }">
      <SectionHeading
        class="section-heading--ink"
        :title-id="titleId"
        :title="t('Banking unlocked')"
      />
    </template>
    <img :src="wallet" alt="" class="bank-scene" />
    <div class="notice-body">
      <p>
        {{
          t(
            'You have earned enough cash to open a bank account. Carrying your savings on the street is a risk. Deposit some of your money to keep it safe.',
          )
        }}
      </p>
      <p class="hint">
        {{
          t(
            'Access your funds from any neighborhood. Deposits and withdrawals are free. The loan shark still takes cash only.',
          )
        }}
      </p>
      <div class="notice-actions">
        <button
          type="button"
          class="section-action section-action--block"
          @click="game.dismissBankNotice()"
        >
          {{ t('Later') }}
        </button>
        <button
          type="button"
          class="section-action section-action--block section-action--accent"
          @click="openBank"
        >
          {{ t('Open bank') }}
        </button>
      </div>
    </div>
  </BaseDialog>
</template>

<style scoped lang="scss">
.bank-scene {
  width: 100%;
  height: clamp(135px, 26vh, 240px);
  object-fit: cover;
  object-position: center 70%;
}
.notice-body {
  padding: 18px;
  display: grid;
  gap: 12px;
}
p {
  margin: 0;
  font-size: var(--fs-sm);
  line-height: 1.5;
}
p:first-child {
  padding-left: 12px;
  border-left: 3px solid var(--ember);
  color: var(--paper);
}
.hint {
  color: var(--muted);
  font-size: var(--fs-control);
}
.notice-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
</style>
