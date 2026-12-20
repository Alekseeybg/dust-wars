<script setup lang="ts">
import { ref } from 'vue';
import CollectionDialog from 'components/CollectionDialog.vue';
import { useGameStore } from 'stores/game';
import EncounterDialog from 'components/EncounterDialog.vue';
import SurvivalResult from 'components/SurvivalResult.vue';
import TopBar from 'components/TopBar.vue';
import CargoHold from 'components/CargoHold.vue';
import DebtBox from 'components/DebtBox.vue';
import ActionsBox from 'components/ActionsBox.vue';
import DebugPanel from 'components/DebugPanel.vue';
import BankUnlockDialog from 'components/BankUnlockDialog.vue';
import PoliceDialog from 'components/PoliceDialog.vue';
import EmergencyTreatmentDialog from 'components/EmergencyTreatmentDialog.vue';

const game = useGameStore();
const headerHeight = ref(0);
const development = import.meta.env.DEV;
</script>

<template>
  <q-layout view="hHh lpR fFf" :style="{ '--app-header-height': `${headerHeight}px` }">
    <SurvivalResult />
    <EncounterDialog>
      <PoliceDialog v-if="game.heatActivity.policeNotice && game.phase !== 'lost'" />
      <EmergencyTreatmentDialog
        v-else-if="game.health.emergencyNotice !== null && game.phase !== 'lost'"
      />
      <CollectionDialog
        v-else-if="game.collecting && (!game.discovery || $route.name !== 'market') && game.weekly"
        :invoice="game.weekly"
      />
      <PoliceDialog
        v-else-if="
          game.heatActivity.warningPending &&
          (!game.discovery || $route.name !== 'market') &&
          !game.collecting &&
          !game.problem &&
          game.phase !== 'lost'
        "
      />
      <BankUnlockDialog
        v-else-if="
          game.bank.unlockNoticePending &&
          (!game.discovery || $route.name !== 'market') &&
          !game.collecting &&
          !game.problem &&
          game.phase !== 'lost'
        "
      />
    </EncounterDialog>
    <TopBar @resize="headerHeight = $event" />

    <q-page-container>
      <div
        class="shell"
        :class="{
          'shell--bank': $route.name === 'bank',
          'shell--profile': $route.name === 'profile',
        }"
      >
        <main class="shell__main">
          <router-view />
        </main>
        <aside v-if="$route.name !== 'map'" class="shell__sidebar">
          <ActionsBox />
          <CargoHold />
          <DebtBox />
          <DebugPanel v-if="development" />
        </aside>
      </div>
    </q-page-container>
  </q-layout>
</template>

<style lang="scss" scoped>
@use '../css/components/ink-frame';
.shell {
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(
      280px,
      calc(100vw - 1000px),
      320px + 24 * var(--desktop-step)
    );
  gap: calc(16px + 2 * var(--desktop-step));
  align-items: start;
  max-width: var(--shell-width);
  margin: 0 auto;
  padding: 20px;
}

.shell__main:only-child {
  grid-column: 1 / -1;
}
.shell__main {
  display: flex;
  flex-direction: column;
  gap: calc(16px + 2 * var(--desktop-step));
  min-width: 0;
}

.shell__sidebar > :deep(.panel),
.shell__main :deep(:is(.market-panel, .street-log, .bank-panel, .profile-panel)) {
  position: relative;
  @include ink-frame.frame;
}
.shell__sidebar {
  display: flex;
  flex-direction: column;
  gap: calc(16px + 2 * var(--desktop-step));
  position: sticky;
  top: calc(var(--app-header-height, 0px) + 20px);
}

@media (max-width: 1040px) {
  .shell {
    grid-template-columns: minmax(0, 1fr);
  }

  .shell__sidebar {
    display: contents;
  }
  .shell:not(.shell--bank, .shell--profile) .shell__sidebar > .actions-box {
    order: -1;
  }
}
@media (max-width: 600px) {
  .shell {
    padding: 10px;
  }
}
</style>
