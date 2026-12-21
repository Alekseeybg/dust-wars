<script setup lang="ts">
import { ref, watch } from 'vue';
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
import ReputationPromotionDialog from 'components/ReputationPromotionDialog.vue';
import { SKILLS } from 'data/skills';
import { skillLevel } from 'domain/skills';
import { skillName } from 'src/presentation/skills';
import { t } from 'src/presentation/i18n';
import { notify } from 'src/presentation/notify';
import { getCity } from 'data/cities';
import { EQUIPMENT_VENDORS } from 'data/equipment';
import { GOALS, getGoal } from 'data/goals';

const game = useGameStore();
const headerHeight = ref(0);
const resultVisible = ref(false);
const development = import.meta.env.DEV;
watch(
  () => [...game.goals.completed],
  (completed, previous) => {
    const earned = completed.filter((id) => !previous.includes(id));
    if (!earned.length || !game.playing || game.problem) return;
    notify({
      type: 'positive',
      message:
        completed.length === GOALS.length
          ? t('All campaign goals completed')
          : earned.length === 1
            ? t('Campaign goal completed')
            : t('Campaign goals completed'),
      caption: earned.map((id) => t(getGoal(id).name)).join(' · '),
    });
  },
);
watch(
  () => [...game.equipment.vendors],
  (vendors, previous) => {
    const unlocked = vendors.filter((city) => !previous.includes(city));
    if (!unlocked.length || !game.playing || game.problem) return;
    notify({
      type: 'positive',
      message: t('Equipment vendor unlocked'),
      caption: unlocked
        .map(
          (city) =>
            `${t(getCity(city).name)} · ${t(EQUIPMENT_VENDORS.find((vendor) => vendor.city === city)!.name)}`,
        )
        .join(' · '),
    });
  },
);
watch(
  () => SKILLS.map(({ id }) => skillLevel(game.skills[id].experience).level),
  (levels, previous) => {
    const improved = SKILLS.filter((_, index) => levels[index]! > previous[index]!);
    if (!improved.length || !game.playing || game.problem) return;
    notify({
      type: 'positive',
      message: t('Skill level increased'),
      caption: improved
        .map(({ id }) =>
          t('{skill} · Level {level}', {
            skill: skillName(id),
            level: skillLevel(game.skills[id].experience).level,
          }),
        )
        .join(' · '),
    });
  },
);
</script>

<template>
  <q-layout view="hHh lpR fFf" :style="{ '--app-header-height': `${headerHeight}px` }">
    <SurvivalResult @visibility="resultVisible = $event" />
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
      <ReputationPromotionDialog
        v-else-if="
          game.reputation.pendingRank &&
          !resultVisible &&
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
