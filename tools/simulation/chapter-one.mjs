import { mkdirSync, writeFileSync } from 'node:fs';
import { difficulties, rulesForDifficulty } from 'data/difficulties';
import { DRUGS } from 'data/drugs';
import { CITIES } from 'data/cities';
import { GOALS } from 'data/goals';
import { SKILLS } from 'data/skills';
import { getEquipment } from 'data/equipment';
import { groupCargo } from 'domain/cargo';
import { equipmentPlan } from 'domain/equipment';
import { bankTransferLimit, transferBank } from 'domain/bank';
import { planTravel } from 'domain/travel';
import { tradeQuote } from 'domain/pricing';
import * as engine from 'domain/engine';
import { makeRng } from 'utils/rng';
import { adaptivePlan, encounter, play } from './strategies.mjs';
import { currentHeatExperiment } from './heat-experiment.mjs';

const count = Number(process.argv[2] ?? 64);
const firstSeed = Number(process.argv[3] ?? 71001);
const savingsTarget = Number(process.argv[4] ?? 0);
const wealthTarget = Number(process.argv[5] ?? 0);
const gearProfile = process.argv[6] ?? 'current';
if (!Number.isSafeInteger(count) || count < 1 || !Number.isSafeInteger(firstSeed)) {
  throw Error('Expected positive seed count and integer seed');
}
if (savingsTarget || wealthTarget) {
  if (
    !Number.isSafeInteger(savingsTarget) ||
    savingsTarget <= 0 ||
    !Number.isSafeInteger(wealthTarget) ||
    wealthTarget <= 0
  )
    throw Error('Expected positive goal targets');
  GOALS.find((goal) => goal.id === 'rainyDayFund').target = savingsTarget;
  GOALS.find((goal) => goal.id === 'financialFreedom').target = wealthTarget;
}
if (gearProfile === 'previous') {
  getEquipment('shoulderBag').price = 1500;
  getEquipment('courierBag').price = 3000;
  getEquipment('cargoKit').price = 8000;
} else if (gearProfile !== 'current') throw Error('Unknown equipment comparison');
const ids = DRUGS.map(({ id }) => id);
const mixedGear = ['shoulderBag', 'jacket', 'transitPass', 'handset', 'courierBag', 'vest'];
const policies = [
  { name: 'memory', mode: 'memory', recover: false, equipment: [] },
  { name: 'partial', mode: 'partial', recover: false, equipment: [] },
  { name: 'basket', mode: 'basket', recover: false, equipment: [] },
  { name: 'recovery', mode: 'memory', recover: true, equipment: [] },
  { name: 'cargo50', mode: 'memory', recover: true, equipment: ['shoulderBag'] },
  { name: 'cargo60', mode: 'memory', recover: true, equipment: ['shoulderBag', 'courierBag'] },
  { name: 'mixed-gear', mode: 'memory', recover: true, equipment: mixedGear },
  { name: 'reserve-gear', mode: 'memory', recover: true, equipment: mixedGear, reserve: 2000 },
  { name: 'adaptive', mode: 'adaptive', recover: true, equipment: [] },
  { name: 'partial-adaptive', mode: 'partialAdaptive', recover: true, equipment: [] },
  {
    name: 'adaptive-protection',
    mode: 'partialAdaptive',
    recover: true,
    equipment: ['jacket', 'vest'],
    encounterMode: 'mixedChoices',
  },
  {
    name: 'adaptive-mixed-risk',
    mode: 'partialAdaptive',
    recover: true,
    equipment: [],
    encounterMode: 'mixedChoices',
  },
  {
    name: 'adaptive-travel',
    mode: 'partialAdaptive',
    recover: true,
    equipment: ['transitPass', 'carMembership'],
  },
  { name: 'adaptive-cargo50', mode: 'partialAdaptive', recover: true, equipment: ['shoulderBag'] },
  {
    name: 'adaptive-reserve',
    mode: 'adaptive',
    recover: true,
    equipment: mixedGear,
    reserve: 2000,
  },
];

function buyAndEquip(game, id, reserve) {
  const plan = equipmentPlan(game, 'buy', id);
  if (plan.reason || game.cash - plan.amount < reserve) return false;
  if (!engine.changeEquipment(game, 'buy', id) || !engine.changeEquipment(game, 'equip', id))
    throw Error(`Equipment command failed for ${id}`);
  return true;
}

function prepareDay(game, policy) {
  if (policy.recover && game.health.current <= 30) {
    const treatment = engine.recoveryPlan(game, 'treatment');
    if (!treatment.reason && game.cash - treatment.cost >= 1000)
      return engine.recover(game, 'treatment');
    if (game.health.current <= 15 && engine.canLieLow(game)) return engine.lieLow(game);
  }
  for (const id of policy.equipment) buyAndEquip(game, id, 3000);
  return false;
}

function gearDestination(game, known, policy) {
  for (const id of policy.equipment) {
    const item = getEquipment(id);
    const amount = equipmentPlan(game, 'buy', id).amount;
    if (
      game.equipment.owned[id] === undefined &&
      game.equipment.vendors.includes(item.vendor) &&
      known.includes(item.vendor) &&
      game.cash >= 3000 + amount + planTravel(game, item.vendor).fare
    )
      return item.vendor;
  }
  return undefined;
}

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.floor(sorted.length / 2)] : null;
};
const percent = (part, total) => (total ? Math.round((1000 * part) / total) / 10 : null);
const mean = (values) =>
  values.length ? Math.round((10 * values.reduce((a, b) => a + b, 0)) / values.length) / 10 : null;
const eventCount = (game, type) => game.events.filter((event) => event.type === type).length;
const eventDay = (game, type, predicate = () => true) =>
  game.events.find((event) => event.type === type && predicate(event))?.day ?? null;

function survivalRecord(difficulty, policy, result) {
  const game = result.state;
  return {
    difficulty: difficulty.name,
    policy: policy.name,
    seed: result.seed,
    win: result.win,
    day: result.day,
    cash: game.cash,
    debt: game.debt,
    health: game.health.current,
    reputation: game.reputation.points,
    skillXp: Math.max(...SKILLS.map(({ id }) => game.skills[id].experience)),
    goals: game.goals.completed.length,
    completed: game.goals.completed.join('|'),
    bankDay: eventDay(game, 'bankUnlocked'),
    capacity: game.capacity,
    first50Day: eventDay(game, 'equipment', (e) => e.id === 'shoulderBag' && e.action === 'buy'),
    first60Day: eventDay(game, 'equipment', (e) => e.id === 'courierBag' && e.action === 'buy'),
    equipmentSpent: game.events
      .filter((e) => e.type === 'equipment' && e.action === 'buy')
      .reduce((sum, e) => sum + e.amount, 0),
    cooldowns: result.coolDays,
    peakHeat: result.peakHeat,
    stops: result.stops,
    arrests: result.arrests,
    misses: result.misses,
    treatments: eventCount(game, 'recovery'),
    emergency: eventCount(game, 'emergencyTreatment'),
    encounters: eventCount(game, 'encounter'),
    jobs: eventCount(game, 'job'),
    deadline: Number(game.events.at(-1)?.type === 'deadline'),
  };
}

function sellAll(game) {
  for (const { id, total } of groupCargo(game.cargoLots)) {
    if (!engine.trade(game, 'sell', id, total).ok) throw Error(`Could not sell ${id}`);
  }
}

function goalRun(game, targeted, maxDays = 150) {
  const payoffDay = game.day;
  const startingGoals = game.goals.completed.length;
  const milestones = new Set(game.goals.completed);
  const rng = makeRng(game.seed + 199);
  let visits = 0;
  let waits = 0;
  while (game.day - payoffDay < maxDays && game.phase === 'building' && !game.goals.completion) {
    if (engine.serveCustodyDay(game)) continue;
    engine.acknowledgePoliceStop(game);
    engine.acknowledgeEmergencyTreatment(game);
    encounter(game, 'memory', rng);
    engine.acknowledgeEmergencyTreatment(game);
    if (game.phase !== 'building') break;
    sellAll(game);
    if (game.goals.completion) break;
    const has = (id) => game.goals.completed.includes(id);
    const withdraw = Math.min(Math.max(0, 4000 - game.cash), bankTransferLimit(game, 'withdraw'));
    if (withdraw) transferBank(game, 'withdraw', withdraw);
    for (const id of [...mixedGear, 'cargoKit']) buyAndEquip(game, id, 3000);
    if (!has('moneyAtWork') || !has('rainyDayFund')) {
      const deposit = Math.min(Math.max(0, game.cash - 6000), bankTransferLimit(game, 'deposit'));
      if (deposit) transferBank(game, 'deposit', deposit);
    }
    if (targeted && !has('wordOnStreet') && game.cash > 1000) {
      const otherCity = game.visitedCities.find((id) => id !== game.cityId);
      if (otherCity) engine.requestRumor(game, otherCity);
    }
    if (game.goals.completion) break;
    if (targeted && !has('backInShape')) {
      if (game.health.current < 35 && game.cash > 1000 && engine.recover(game, 'treatment'))
        continue;
      if (engine.canLieLow(game)) {
        engine.lieLow(game);
        continue;
      }
    }
    if (prepareDay(game, { recover: true, equipment: [] })) continue;
    if (game.heat >= 8 && engine.lieLow(game)) continue;
    if (engine.canWorkStreetJob(game) && engine.workStreetJob(game)) continue;
    const accessible = CITIES.map((c) => c.id).filter((id) => planTravel(game, id).ok);
    if (!accessible.length) {
      if (!engine.advanceDay(game)) break;
      waits++;
      continue;
    }
    const unvisited = accessible.filter((id) => !game.visitedCities.includes(id));
    const lackingProfits = accessible.filter(
      (id) => !game.reputation.profitableCities.includes(id),
    );
    const incompleteGearVendors = ['harlem', 'queens', 'jersey', 'manhattan'].filter((id) =>
      accessible.includes(id),
    );
    let destinations = accessible;
    if (unvisited.length) destinations = unvisited;
    else if (
      targeted &&
      !has('heavyLoad') &&
      game.equipment.vendors.includes('manhattan') &&
      game.cash >= 11000 &&
      accessible.includes('manhattan')
    )
      destinations = ['manhattan'];
    else if (targeted && !has('citywideBusiness') && lackingProfits.length)
      destinations = lackingProfits;
    else if (
      targeted &&
      !has('wordOnStreet') &&
      !game.equipment.owned.handset &&
      incompleteGearVendors.includes('queens')
    )
      destinations = ['queens'];
    const known = destinations.filter((id) => game.visitedCities.includes(id));
    const plan = adaptivePlan(game, known, rng, ids, true);
    const to = plan?.to ?? destinations[0];
    const fare = planTravel(game, to).fare;
    let budget = game.cash - fare;
    let room = game.capacity;
    // Diversify a few grams to complete sell-each-product goals on ordinary trips.
    const lackingProducts =
      targeted && !has('fullCatalog')
        ? ids.filter((id) => !game.goals.soldProducts.includes(id))
        : [];
    const orders = [...lackingProducts.map((id) => [id, 1]), ...(plan?.order ?? [])];
    for (const [id, wanted] of orders) {
      const price = tradeQuote(game, id, 'buy', 1).total;
      const qty = Math.min(wanted, room, Math.floor(budget / price));
      if (qty < 1) continue;
      const quote = tradeQuote(game, id, 'buy', qty);
      if (quote.total > budget || !engine.trade(game, 'buy', id, qty).ok) continue;
      budget -= quote.total;
      room -= qty;
    }
    if (!engine.travel(game, to).ok) throw Error(`Could not travel to ${to}`);
    visits++;
  }
  return {
    seed: game.seed,
    payoffDay,
    day: game.day,
    daysAfterPayoff: game.day - payoffDay,
    complete: Number(!!game.goals.completion),
    lost: Number(game.phase === 'lost'),
    goalsAtPayoff: startingGoals,
    goalCount: game.goals.completed.length,
    cash: game.cash,
    bank: game.bank.balance,
    visits,
    waits,
    missing: GOALS.filter((g) => !game.goals.completed.includes(g.id))
      .map((g) => g.id)
      .join('|'),
    newGoals: game.goals.completed.filter((id) => !milestones.has(id)).join('|'),
    lastGoals: game.events
      .filter((e) => e.type === 'goalCompleted')
      .slice(-3)
      .map((e) => `${e.goal}@${e.day}`)
      .join('|'),
  };
}

function csv(rows) {
  return (
    [Object.keys(rows[0]).join(','), ...rows.map((row) => Object.values(row).join(','))].join(
      '\n',
    ) + '\n'
  );
}
const survival = [];
const completion = [];
const dir = `.tmp/simulation/chapter-one-${firstSeed}-${count}${savingsTarget ? `-${savingsTarget}-${wealthTarget}` : ''}-${gearProfile}`;
mkdirSync(dir, { recursive: true });
for (const difficulty of difficulties) {
  const rules = rulesForDifficulty(difficulty);
  for (const policy of policies) {
    const rows = [];
    for (let n = 0; n < count; n++) {
      const result = play(
        firstSeed + n,
        policy.mode,
        rules,
        'review',
        false,
        currentHeatExperiment(8),
        {
          captureState: true,
          prepareDay: (game) => prepareDay(game, policy),
          targetDestination: (game, known) => gearDestination(game, known, policy),
          payoffReserve: policy.reserve,
          encounterMode: policy.encounterMode,
        },
      );
      const row = survivalRecord(difficulty, policy, result);
      rows.push(row);
      survival.push(row);
      if (result.win && ['mixed-gear', 'reserve-gear', 'adaptive-reserve'].includes(policy.name)) {
        const natural = structuredClone(result.state);
        completion.push({
          difficulty: difficulty.name,
          policy: `${policy.name}-targeted`,
          ...goalRun(result.state, true),
        });
        completion.push({
          difficulty: difficulty.name,
          policy: `${policy.name}-natural`,
          ...goalRun(natural, false),
        });
      }
    }
    const wins = rows.filter((row) => row.win);
    console.log(
      JSON.stringify({
        difficulty: difficulty.name,
        policy: policy.name,
        count,
        winPct: percent(wins.length, count),
        winDay: median(wins.map((r) => r.day)),
        goalCount: median(wins.map((r) => r.goals)),
        reputation: median(wins.map((r) => r.reputation)),
        equipSpend: median(rows.map((r) => r.equipmentSpent)),
        health: median(rows.map((r) => r.health)),
        treatment: mean(rows.map((r) => r.treatments)),
        cooling: mean(rows.map((r) => r.cooldowns)),
      }),
    );
  }
}
writeFileSync(`${dir}/survival.csv`, csv(survival));
if (completion.length) writeFileSync(`${dir}/completion.csv`, csv(completion));
for (const difficulty of difficulties) {
  for (const policy of [
    'mixed-gear-targeted',
    'mixed-gear-natural',
    'reserve-gear-targeted',
    'reserve-gear-natural',
    'adaptive-reserve-targeted',
    'adaptive-reserve-natural',
  ]) {
    const rows = completion.filter(
      (row) => row.difficulty === difficulty.name && row.policy === policy,
    );
    const completed = rows.filter((row) => row.complete);
    const missing = Object.fromEntries(
      GOALS.map((g) => [
        g.id,
        rows.filter((row) => row.missing.split('|').includes(g.id)).length,
      ]).filter(([, n]) => n),
    );
    console.log(
      JSON.stringify({
        difficulty: difficulty.name,
        goalPolicy: policy,
        runs: rows.length,
        completed: completed.length,
        completePct: percent(completed.length, rows.length),
        daysAfterPayoff: median(completed.map((r) => r.daysAfterPayoff)),
        goalsAtPayoff: median(rows.map((r) => r.goalsAtPayoff)),
        endGoals: median(rows.map((r) => r.goalCount)),
        missing,
      }),
    );
  }
}
console.log(`Reports: ${dir}`);
