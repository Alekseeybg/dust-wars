<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore } from 'stores/game';
import { tutorialSteps, TUTORIAL_QUANTITY, type TutorialStep } from 'domain/tutorial';
import { money } from 'src/presentation/format';
import { t } from 'src/presentation/i18n';
import { tradeQuote } from 'domain/pricing';
import { planTravel } from 'domain/travel';
import portrait from 'src/assets/tutorial/contact-v2.webp';

const game = useGameStore();
const props = defineProps<{ step: TutorialStep }>();
const messages: Record<TutorialStep, [string, string]> = {
  buy: [
    'Your first deal',
    'Welcome to the Bronx. Opium is cheap today at {price}/g. Set the quantity to 10 (MAX), then press Buy. Buy low, sell high.',
  ],
  cargo: [
    'Your cargo',
    'Those 10g are in your Cargo Hold. Every purchase records its cost and origin. You have {capacity}g of total space, so keep an eye on how much you carry.',
  ],
  openHarlem: [
    'Find a better market',
    'Prices vary between neighborhoods. I have a lead in Harlem. Open Travel to see where you can go.',
  ],
  selectHarlem: [
    'Choose Harlem',
    'Select Harlem on the map. You can visit neighboring districts and any district you have already discovered.',
  ],
  travelHarlem: [
    'Hit the streets',
    'This trip costs {tripFare} and arrives on day {arrivalDay}. Every trip takes one day, costs cash and adds interest to your debt. Travel to Harlem.',
  ],
  sell: [
    'Sell for a profit',
    'Welcome to Harlem! Opium now sells for {sellPrice}/g in this 10g order. Select MAX, then sell all 10g. The quote includes selling spread and market pressure. Your visit also opened new routes.',
  ],
  profit: [
    'Look at your earnings',
    'You paid {cost}, sold for {revenue} and made {profit} after the {fare} fare. That is money you can reinvest or use to repay your loan.',
  ],
  openManhattan: [
    'Explore another district',
    'Harlem has opened the route to Manhattan. Let’s see what life on the streets can throw at you. Open Travel again.',
  ],
  selectManhattan: ['Choose Manhattan', 'Select Manhattan, the newly accessible neighborhood.'],
  travelManhattan: [
    'One more trip',
    'Travel to Manhattan for {tripFare}. Street encounters can happen whether you arrive somewhere new or return to a district you know.',
  ],
  encounter: [
    'Street encounters',
    'Sometimes you will face a stranger, an opportunity or trouble. Read each choice and its possible effects on cash, cargo, health and Heat. Make your own decision.',
  ],
  encounterResult: [
    'Every choice matters',
    'Your decision has consequences. Review the outcome, then continue. Other encounters may involve risks and uncertain rewards.',
  ],
  debt: [
    'The loan shark',
    'You owe {debt} and must clear it by day {deadline}. Interest is {rate}% per day. Weekly collections (first: {weekly} on day 7) count toward repayment. Use Pay Debt when you have spare cash. Five missed payments end the run.',
  ],
  status: [
    'Stay alive',
    'Watch your cash, day, reputation and Heat. Trading can draw police attention. Recovery lets you lie low or get treatment. Open Profile later to review health, skills, equipment and goals.',
  ],
  news: [
    'Read the streets',
    'The Street Log records trades, encounters and market news. Travel remembers prices from places you visited. Older quotes can change, so use market news and rumors to plan.',
  ],
  finish: [
    'You are ready',
    'Keep growing your reputation and skills. Banking becomes available on day 10 with $5,000 cash. Equipment can improve your abilities. Clear your debt before the deadline, then keep playing to complete your campaign goals.',
  ],
};
const title = computed(() => t(messages[props.step][0]));
const instruction = computed(() => {
  const purchase = game.events.find((event) => event.type === 'trade' && event.direction === 'buy');
  const sale = game.events.find((event) => event.type === 'trade' && event.direction === 'sell');
  const arrival = game.events.find((event) => event.type === 'arrival');
  const fare = arrival?.type === 'arrival' ? arrival.fare : 0;
  const trip = planTravel(game, props.step === 'travelManhattan' ? 'manhattan' : 'harlem');
  return t(messages[props.step][1], {
    price: money(game.market?.prices.opium ?? 0),
    capacity: game.capacity,
    cost: money(purchase?.type === 'trade' ? purchase.total : 0),
    revenue: money(sale?.type === 'trade' ? sale.total : 0),
    profit: money((sale?.type === 'trade' ? sale.profit : 0) - fare),
    fare: money(fare),
    tripFare: money(trip.fare),
    arrivalDay: trip.arrival,
    sellPrice: money(tradeQuote(game, 'opium', 'sell', TUTORIAL_QUANTITY).price),
    debt: money(game.debt),
    deadline: game.rules.deadline,
    rate: game.rules.interestPercent,
    weekly: money(game.rules.firstPayment),
  });
});
const canContinue = computed(() =>
  ['cargo', 'profit', 'debt', 'status', 'news', 'finish'].includes(props.step),
);
</script>

<template>
  <section class="tutorial-guide" :aria-label="t('Tutorial')">
    <img
      class="tutorial-portrait"
      :src="portrait"
      alt=""
      width="148"
      height="222"
      draggable="false"
      data-tutorial-drag
      :title="t('Drag to move · Double-click to reset')"
    />
    <div class="tutorial-bubble">
      <div class="tutorial-progress" data-tutorial-drag>
        <span
          class="tutorial-grip"
          tabindex="0"
          role="group"
          :title="t('Drag to move · Double-click to reset')"
          :aria-label="t('Drag to move · Double-click to reset')"
          >{{
            t('Tutorial · {current}/{total}', {
              current: tutorialSteps.indexOf(step) + 1,
              total: tutorialSteps.length,
            })
          }}</span
        >
        <button type="button" class="tutorial-skip" data-tutorial-skip @click="game.skipTutorial()">
          {{ t('Skip tutorial') }}
        </button>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <h2>{{ title }}</h2>
        <p>{{ instruction }}</p>
      </div>
      <button
        v-if="canContinue"
        type="button"
        class="section-action section-action--accent tutorial-next"
        @click="game.nextTutorial()"
      >
        {{ t(step === 'finish' ? 'Finish tutorial' : 'Continue') }}
      </button>
    </div>
  </section>
</template>

<style scoped lang="scss">
.tutorial-guide {
  display: grid;
  grid-template-columns: clamp(88px, 13vw, 148px) minmax(0, 1fr);
  align-items: start;
  gap: 12px;
  color: var(--paper);
}
.tutorial-portrait {
  width: 100%;
  height: auto;
  aspect-ratio: 2 / 3;
  object-fit: cover;
  border: 2px solid #ac853f;
  border-radius: 4px;
  box-shadow: 0 7px 22px #000b;
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.tutorial-bubble {
  position: relative;
  min-width: 0;
  padding: 14px 16px;
  background: var(--print-grain), linear-gradient(140deg, #242424, #111112 75%);
  border: 1px solid #ac853f;
  border-radius: 5px;
  box-shadow:
    inset 0 1px 0 #ffffff12,
    0 7px 22px #000b;
}
.tutorial-bubble::before {
  content: '';
  position: absolute;
  left: -7px;
  top: 27px;
  width: 12px;
  height: 12px;
  background: #232323;
  border-left: 1px solid #ac853f;
  border-bottom: 1px solid #ac853f;
  transform: rotate(45deg);
}
.tutorial-progress {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  color: var(--gold-soft);
  font-size: var(--fs-note);
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.tutorial-grip {
  display: inline-flex;
  gap: 7px;
  align-items: center;
  cursor: grab;
}
.tutorial-grip::before {
  content: '';
  width: 7px;
  height: 15px;
  flex: none;
  background: radial-gradient(circle, #c19a5c 1px, transparent 1.5px) 0 0 / 4px 5px;
}
.tutorial-grip:focus-visible {
  outline: 1px solid var(--gold-soft);
  outline-offset: 3px;
}
.tutorial-skip {
  font: inherit;
  color: var(--muted);
  background: transparent;
  padding: 4px 2px;
  border: 0;
  text-decoration: underline;
  cursor: pointer;
}
.tutorial-skip:hover,
.tutorial-skip:focus-visible {
  color: var(--gold-soft);
}
h2 {
  font: 800 24px/1.1 var(--display);
  text-transform: uppercase;
  margin: 8px 0 6px;
  color: var(--gold-soft);
}
p {
  font-size: var(--fs-base);
  line-height: 1.48;
  margin: 0;
}
.tutorial-next {
  margin-top: 10px;
  min-width: 120px;
}
@media (max-width: 600px) {
  .tutorial-guide {
    grid-template-columns: 88px minmax(0, 1fr);
    gap: 8px;
  }
  .tutorial-bubble {
    padding: 9px 10px;
  }
  .tutorial-bubble::before {
    top: 18px;
  }
  h2 {
    font-size: 19px;
  }
  p {
    font-size: 14px;
  }
  .tutorial-progress {
    font-size: 11px;
  }
}
</style>
