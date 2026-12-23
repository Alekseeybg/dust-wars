<script setup lang="ts">
import { computed, defineAsyncComponent, ref } from 'vue';
import { onBeforeRouteUpdate, useRouter } from 'vue-router';
import { useGameStore } from 'stores/game';
import { CONFIG } from 'data/config';
import {
  difficulties,
  difficultyFor,
  normal,
  rulesForDifficulty,
  type Difficulty,
} from 'data/difficulties';
import { money } from 'src/presentation/format';
import { t } from 'src/presentation/i18n';
import LanguagePicker from 'components/LanguagePicker.vue';
import SaveNotice from 'components/SaveNotice.vue';
import logo from 'src/assets/dust-wars-mark.webp';
import street from 'src/assets/destinations/bronx.webp';

const RunConfirmation = defineAsyncComponent(() => import('components/RunConfirmation.vue'));

const game = useGameStore();
const router = useRouter();
const selected = ref<Difficulty>(normal);
const tutorialEnabled = ref(true);
const confirming = ref(false);
onBeforeRouteUpdate(() => {
  confirming.value = false;
  selected.value = normal;
});
const difficulty = computed(() => difficultyFor(game.rules));
const blocked = computed(() => game.pending || !!game.problem || game.status === 'unavailable');
async function start() {
  if (!blocked.value && (await game.openCampaign(selected.value, tutorialEnabled.value)))
    await router.replace('/market');
}
function requestStart() {
  if (game.status === 'empty') void start();
  else confirming.value = true;
}
</script>
<template>
  <main class="cover">
    <header>
      <div class="edition"><img :src="logo" width="48" height="48" alt="" /> Power Above All</div>
      <LanguagePicker />
    </header>
    <div class="issue">
      <div class="art">
        <img :src="street" fetchpriority="high" alt="" />
        <div class="masthead">
          <span>{{ t('Chapter I') }}</span>
          <h1>{{ t('Dust Wars') }}</h1>
        </div>
      </div>
      <section :key="$route.name" class="choices">
        <template v-if="$route.name === 'home'">
          <h2>{{ t('Survival') }}</h2>
          <p>{{ t('Trade across New York. Pay off the loan shark before your last day ends.') }}</p>
          <div v-if="game.status === 'ready'" class="summary">
            <strong
              >{{ t(game.city.name) }} · {{ t('Day') }} {{ game.day
              }}{{ game.phase === 'survival' ? ` / ${game.rules.deadline}` : '' }}</strong
            >
            <span>{{
              game.phase === 'lost'
                ? t('Run over')
                : game.phase === 'building'
                  ? game.goals.completion
                    ? t('Chapter I complete')
                    : t('Debt cleared')
                  : difficulty
                    ? t(difficulty.name)
                    : t('Custom campaign')
            }}</span>
            <span
              >{{ t('Cash') }} <b>{{ money(game.cash) }}</b> · {{ t('Debt') }}
              <b>{{ money(game.debt) }}</b></span
            >
            <span v-if="game.unlockedFeatures.bank"
              >{{ t('Bank balance') }} <b>{{ money(game.bank.balance) }}</b></span
            >
          </div>
          <SaveNotice />
          <router-link
            v-if="game.status === 'ready' && !blocked"
            class="section-action section-action--block primary"
            to="/market"
            >{{ game.phase === 'lost' ? t('View results') : t('Continue') }}</router-link
          >
          <router-link
            v-if="!blocked"
            class="section-action section-action--block"
            :class="{ primary: game.status !== 'ready' }"
            to="/new"
            >{{ t('New Game') }}</router-link
          >
        </template>
        <template v-else>
          <h2>{{ t('New Game') }}</h2>
          <p>
            {{
              t(
                'Start in the Bronx with {cash}, {capacity}g of space and {health} health. Repay the debt by the deadline.',
                {
                  cash: money(CONFIG.START_CASH),
                  capacity: CONFIG.START_CAPACITY,
                  health: CONFIG.START_HEALTH_MAX,
                },
              )
            }}
          </p>
          <fieldset>
            <legend>{{ t('Difficulty') }}</legend>
            <label
              v-for="level in difficulties"
              :key="level.name"
              :class="{ selected: selected.name === level.name }"
            >
              <input v-model="selected" type="radio" name="difficulty" :value="level" />
              <strong>{{ t(level.name) }}</strong>
              <b>{{ money(level.startingDebt) }}</b>
              <span>{{ t('{days} days', { days: level.deadline }) }}</span>
            </label>
          </fieldset>
          <p class="description" aria-live="polite">{{ t(selected.description) }}</p>
          <div class="terms">
            {{
              t('{rate}% daily interest · Weekly payments start at {amount}', {
                rate: rulesForDifficulty(selected).interestPercent,
                amount: money(rulesForDifficulty(selected).firstPayment),
              })
            }}
          </div>
          <label class="tutorial-option">
            <input v-model="tutorialEnabled" type="checkbox" />
            <span>{{ t('Enable interactive tutorial') }}</span>
          </label>
          <SaveNotice />
          <div class="actions">
            <router-link class="section-action section-action--block" to="/">{{
              t('Go back')
            }}</router-link>
            <button
              type="button"
              class="section-action section-action--block primary"
              :disabled="blocked"
              @click="requestStart"
            >
              {{ t('Start game') }}
            </button>
          </div>
          <RunConfirmation
            v-model="confirming"
            :title="t('Replace saved game?')"
            :message="t('Starting a new game will permanently replace your saved campaign.')"
            :action="t('Replace save')"
            @confirm="start"
          />
        </template>
      </section>
    </div>
  </main>
</template>
<style scoped lang="scss">
.tutorial-option {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid #625138;
  color: var(--gold-soft);
  background: #171717;
  cursor: pointer;
}
.tutorial-option input {
  accent-color: #efb34f;
}
.cover {
  max-width: 1320px;
  margin: auto;
  padding: clamp(12px, 3vw, 48px);
  min-height: 100svh;
  display: grid;
  align-content: center;
  gap: 14px;
}
header,
.edition,
.actions {
  display: flex;
  align-items: center;
  gap: 12px;
}
header {
  justify-content: space-between;
}
.edition {
  font: 800 clamp(18px, 2.4vw, 27px)/1 var(--display);
  text-transform: uppercase;
  letter-spacing: 0.045em;
  color: var(--gold-soft);
}
.issue {
  display: grid;
  grid-template-columns: 1.28fr minmax(420px, 1fr);
  background: linear-gradient(120deg, #1b1b1b, #090909);
  border: 1px solid #66553e;
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 12px 40px #000b;
}
.art {
  position: relative;
  isolation: isolate;
  min-height: clamp(500px, 65vh, 730px);
  overflow: hidden;
  background: #090909;
}
.art img,
.art::before,
.art::after {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.art img {
  z-index: -3;
  object-position: 58% center;
}
.art::before {
  content: '';
  z-index: -2;
  background: url('../assets/market/protagonist.webp') center bottom/auto 78% no-repeat;
}
.art::after {
  content: '';
  z-index: -1;
  background:
    var(--print-grain), linear-gradient(175deg, #030303ed, transparent 46%, #0002 74%, #050505aa),
    linear-gradient(90deg, transparent 85%, #090909);
}
.masthead {
  margin: 5% 7%;
  transform: rotate(-4deg);
  font: 800 clamp(16px, 2vw, 24px)/1 var(--display);
  text-transform: uppercase;
  color: var(--paper);
  text-shadow: var(--ink-shadow);
}
.masthead span {
  letter-spacing: 0.12em;
}
@media (prefers-reduced-motion: no-preference) {
  .art img {
    animation: cover-city-drift 16s ease-in-out infinite alternate;
  }
  .art::before {
    animation: cover-character-drift 13s ease-in-out infinite alternate;
  }
  .masthead {
    animation: cover-title 580ms cubic-bezier(0.2, 0.75, 0.3, 1) both;
  }
  .choices {
    animation: cover-choices 280ms ease-out both;
  }
  @keyframes cover-city-drift {
    to {
      scale: 1.035;
    }
  }
  @keyframes cover-character-drift {
    to {
      translate: 3px -3px;
    }
  }
  @keyframes cover-title {
    from {
      opacity: 0;
      translate: -12px 0;
    }
  }
  @keyframes cover-choices {
    from {
      opacity: 0;
      translate: 7px 0;
    }
  }
}
h1,
h2 {
  font: 800 clamp(75px, 9vw, 124px)/0.95 var(--display);
  text-transform: uppercase;
  color: var(--paper);
  margin: 0;
  letter-spacing: -0.02em;
}
h1 {
  color: #ffcb72;
  text-shadow:
    3px 4px #93360f,
    6px 7px #050505;
}
h2 {
  font-size: clamp(36px, 4vw, 54px);
  text-shadow: var(--ink-shadow);
}
.choices {
  align-self: center;
  display: grid;
  padding: clamp(22px, 3.2vw, 56px);
  gap: 16px;
  min-width: 0;
}
p {
  margin: 0;
  font-size: var(--fs-sm);
  line-height: 1.55;
}
.summary {
  display: grid;
  gap: 5px;
  border-left: 3px solid var(--gold);
  padding: 16px;
  background: #070707ba;
  font-size: var(--fs-control);
}
.summary strong {
  font: 800 22px/1.2 var(--display);
  text-transform: uppercase;
  color: var(--paper);
}
b {
  color: var(--gold-soft);
  font-family: var(--mono);
}
.section-action {
  text-decoration: none;
  min-height: 48px;
}
.primary {
  color: #ffe0a2;
  background: linear-gradient(115deg, #493718, #221c12);
  border-color: #997239;
}
.primary:disabled {
  opacity: 0.55;
}
fieldset {
  border: 0;
  padding: 0;
  margin: 0;
  min-width: 0;
}
legend {
  font-size: var(--fs-note);
  letter-spacing: 0.1em;
  color: var(--gold-soft);
  text-transform: uppercase;
  font-weight: 700;
}
label {
  display: grid;
  grid-template-columns: auto 1fr auto 5.5em;
  gap: 10px;
  align-items: center;
  padding: 11px 12px;
  border: 1px solid var(--stroke-2);
  background: #09090999;
  cursor: pointer;
  margin-top: 6px;
  font-size: var(--fs-control);
  border-radius: 4px;
}
label span {
  text-align: right;
}
label:hover,
label:focus-within {
  border-color: var(--gold-soft);
}
.selected {
  background: #d4a86015;
  border-color: var(--gold);
  color: var(--paper);
}
input {
  color-scheme: dark;
  accent-color: var(--gold-soft);
  margin: 0;
  width: 16px;
  height: 16px;
}
.description {
  min-height: 3.1em;
}
.terms {
  font-size: var(--fs-detail);
  color: var(--muted);
}
@media (min-width: 851px) and (max-height: 820px) {
  .cover {
    padding-block: 14px;
  }
  .choices {
    padding-block: 24px;
    gap: 12px;
  }
  .art {
    min-height: 540px;
  }
}
@media (max-width: 850px) {
  .cover {
    gap: 10px;
    max-width: 610px;
    align-content: start;
  }
  .issue {
    grid-template-columns: 1fr;
  }
  .art {
    min-height: clamp(108px, 33vw, 190px);
  }
  .art::before {
    background-size: 46% auto;
    background-position: left 22%;
  }
  .art::after {
    background: var(--print-grain), linear-gradient(0deg, #080808bb, transparent 55%);
  }
  .masthead {
    position: absolute;
    top: 24%;
    right: 6%;
    margin: 0;
  }
  h1 {
    font-size: clamp(42px, 11vw, 74px);
  }
  .choices {
    gap: 10px;
    padding: clamp(14px, 4vw, 24px);
  }
  .edition img {
    width: 36px;
    height: 36px;
  }
  .edition {
    gap: 6px;
  }
  label {
    gap: 6px;
    font-size: 13px;
    padding: 11px 7px;
    grid-template-columns: auto 1fr auto 4.5em;
  }
  p {
    font-size: 14px;
  }
}
</style>
