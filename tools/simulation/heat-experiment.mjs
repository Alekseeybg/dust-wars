import * as engine from 'domain/engine';
import { legacyHeatRules, personalHeatRules } from 'domain/heat';
import { CONFIG } from 'data/config';

// Alternative tuning profiles drive the same domain commands as the browser.
export function heatExperiment({
  dailyCap,
  coolAt,
  cooldown = 3,
  police = true,
  policeScale = 1,
  arrestChance = 40,
  custodyLength = 2,
  scrutiny = false,
  tradeVolumePerPoint = CONFIG.START_CAPACITY,
  passiveDecayEvery = 0,
  reducedSeizure = false,
  weightedTrades = false,
}) {
  const rules = {
    ...personalHeatRules,
    tradeVolume: tradeVolumePerPoint,
    dailyCap,
    decayInterval: passiveDecayEvery,
    lieLowReduction: cooldown,
    // Historical profiles used 5/10/20% as the 1x reference.
    policeScale: police ? policeScale * 2 : 0,
    confiscationReduction: reducedSeizure ? 5 : 0,
    arrestChance: police ? arrestChance : 0,
    custodyDays: custodyLength,
    scrutiny,
    weightedTrades,
  };
  return heatPolicy(rules, coolAt);
}

export function currentHeatExperiment(coolAt = 8) {
  return heatPolicy(personalHeatRules, coolAt);
}

export function legacyHeatExperiment() {
  return heatPolicy(legacyHeatRules, Infinity);
}

function heatPolicy(rules, coolAt) {
  let peakHeat = 0;
  const highDays = new Set();
  const criticalDays = new Set();
  let custodyDays = 0;
  let custodyMisses = 0;
  let coolDays = 0;

  function observe(game) {
    peakHeat = Math.max(peakHeat, game.heat);
    if (game.heat >= CONFIG.HEAT_WARNING_LEVEL) highDays.add(game.day);
    if (game.heat === CONFIG.HEAT_MAX) criticalDays.add(game.day);
  }
  function observeAction(game, action) {
    const result = action();
    observe(game);
    return result;
  }
  function travel(game, destination) {
    const result = observeAction(game, () => engine.travel(game, destination, rules));
    if (game.heatActivity.policeNotice?.kind === 'stop') engine.acknowledgePoliceStop(game);
    return result;
  }
  function lieLow(game) {
    if (game.heat < coolAt) return false;
    if (!observeAction(game, () => engine.lieLow(game, rules))) return false;
    coolDays++;
    return true;
  }
  function serveCustodyDay(game) {
    const before = game.collections.misses;
    const day = game.day;
    if (!engine.serveCustodyDay(game, rules)) return false;
    custodyDays += game.day - day;
    custodyMisses += game.collections.misses - before;
    observe(game);
    return true;
  }
  function summary(game) {
    const stops = game.events.filter((event) => event.type === 'policeStop');
    const arrests = game.events.filter((event) => event.type === 'arrest');
    const seized = [...stops, ...arrests].flatMap((event) => event.cargo);
    const reviews = game.events.filter((event) => event.type === 'bankScrutiny');
    return {
      tradeHeat: game.events
        .filter((event) => event.type === 'heatChanged' && event.cause === 'trade')
        .reduce((sum, event) => sum + event.delta, 0),
      coolDays,
      stops: stops.length,
      arrests: arrests.length,
      custodyDays,
      seizedQty: seized.reduce((sum, lot) => sum + lot.qty, 0),
      seizedCost: seized.reduce((sum, lot) => sum + lot.cost, 0),
      scrutinyReviews: reviews.length,
      depositScrutiny: reviews.filter((event) => event.repeatedDeposits).length,
      balanceScrutiny: reviews.filter((event) => event.highBalance).length,
      custodyMisses,
      peakHeat,
      highDays: highDays.size,
      criticalDays: criticalDays.size,
    };
  }
  return {
    rules,
    afterTrade: observe,
    afterEncounter: observe,
    advanceDay: (game) => observeAction(game, () => engine.advanceDay(game, rules)),
    workStreetJob: (game) => observeAction(game, () => engine.workStreetJob(game, rules)),
    travel,
    lieLow,
    serveCustodyDay,
    summary,
  };
}
