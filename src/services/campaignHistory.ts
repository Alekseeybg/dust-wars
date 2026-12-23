import { CITY_BY_ID } from 'data/cities';
import { DRUG_BY_ID } from 'data/drugs';
import { ENCOUNTERS } from 'data/encounters';
import { EQUIPMENT, EQUIPMENT_VENDORS } from 'data/equipment';
import { GOALS } from 'data/goals';
import { MARKET_STORIES } from 'data/marketStories';
import { REPUTATION_RANKS } from 'data/reputation';
import { SKILLS, SKILL_LEVELS } from 'data/skills';
import { encounterChoiceIds, type Effect } from 'domain/encounters';
import type { CampaignEvent } from 'domain/events';
import type { RumorReport } from 'domain/rumors';
import type { ConfiscatedCargo } from 'types';
import type { LogEntry } from 'src/presentation/logTypes';
import { isRecord, nonnegative, positive, whole } from './saveValues';

export function validConfiscatedCargo(lot: ConfiscatedCargo) {
  return !!lot && DRUG_BY_ID.has(lot.id) && positive(lot.qty) && nonnegative(lot.cost);
}

function validRumor(report: RumorReport) {
  return (
    !!report &&
    CITY_BY_ID.has(report.city) &&
    CITY_BY_ID.has(report.local) &&
    Array.isArray(report.tips) &&
    report.tips.length > 0 &&
    report.tips.every(
      (tip) =>
        !!tip && DRUG_BY_ID.has(tip.id) && ['higher', 'lower', 'similar'].includes(tip.direction),
    )
  );
}

function validEffect(effect: Effect) {
  return (
    isRecord(effect) &&
    [effect.cash, effect.health, effect.heat].every(
      (value) => value === undefined || whole(value),
    ) &&
    (effect.cargo === undefined ||
      (!!effect.cargo &&
        DRUG_BY_ID.has(effect.cargo.id) &&
        positive(effect.cargo.qty) &&
        nonnegative(effect.cargo.price))) &&
    (effect.report === undefined || validRumor(effect.report))
  );
}

function validEvent(event: CampaignEvent) {
  switch (event.type) {
    case 'start':
      return CITY_BY_ID.has(event.city) && nonnegative(event.cash);
    case 'loan':
      return (
        positive(event.debt) &&
        positive(event.deadline) &&
        Number.isFinite(event.interest) &&
        event.interest >= 0
      );
    case 'trade':
      return (
        // Historical trade records can lack an origin, which is intentionally not inferred.
        (event.city === undefined || event.city === null || CITY_BY_ID.has(event.city)) &&
        ['buy', 'sell'].includes(event.direction) &&
        DRUG_BY_ID.has(event.drugId) &&
        positive(event.qty) &&
        positive(event.total) &&
        whole(event.profit)
      );
    case 'payment':
      return positive(event.paid) && nonnegative(event.remaining);
    case 'bankUnlocked':
    case 'healthLost':
    case 'cleared':
    case 'deadline':
      return true;
    case 'bankDeposit':
    case 'bankWithdrawal':
    case 'bankInterest':
      return positive(event.amount) && nonnegative(event.balance);
    case 'heatChanged':
      return (
        ['trade', 'decay', 'lieLow'].includes(event.cause) &&
        whole(event.delta) &&
        nonnegative(event.level)
      );
    case 'bankScrutiny':
      return (
        typeof event.repeatedDeposits === 'boolean' &&
        typeof event.highBalance === 'boolean' &&
        nonnegative(event.delta)
      );
    case 'policeStop':
    case 'arrest':
      return (
        CITY_BY_ID.has(event.city) &&
        Array.isArray(event.cargo) &&
        event.cargo.every(validConfiscatedCargo) &&
        (event.type === 'arrest' ? positive(event.custodyDays) : event.custodyDays === 0)
      );
    case 'released':
      return nonnegative(event.level);
    case 'recovery':
      return (
        ['lieLow', 'treatment'].includes(event.method) &&
        nonnegative(event.gain) &&
        nonnegative(event.cost) &&
        positive(event.health)
      );
    case 'emergencyTreatment':
      return nonnegative(event.cost) && positive(event.health);
    case 'reputationPromoted':
      return REPUTATION_RANKS.some((rank) => rank.id === event.rank) && nonnegative(event.points);
    case 'skillLevel':
      return (
        SKILLS.some((skill) => skill.id === event.skill) &&
        SKILL_LEVELS.some((level) => level.level === event.level)
      );
    case 'vendorUnlocked':
      return EQUIPMENT_VENDORS.some((vendor) => vendor.city === event.city);
    case 'equipment':
      return (
        ['buy', 'sell', 'equip', 'unequip'].includes(event.action) &&
        EQUIPMENT.some((item) => item.id === event.id) &&
        nonnegative(event.amount) &&
        CITY_BY_ID.has(event.city)
      );
    case 'rumor':
      return validRumor(event.report) && positive(event.cost);
    case 'goalCompleted':
      return GOALS.some((goal) => goal.id === event.goal);
    case 'settled':
      return positive(event.week);
    case 'extension':
      return nonnegative(event.remaining) && positive(event.due);
    case 'miss':
      return (
        !!event.penalty &&
        positive(event.penalty.count) &&
        typeof event.penalty.lost === 'boolean' &&
        nonnegative(event.penalty.debt) &&
        nonnegative(event.penalty.damage)
      );
    case 'collection':
      return nonnegative(event.remaining) && positive(event.due) && positive(event.week);
    case 'warning':
      return [0, 1, 3, 7, 14, 30].includes(event.daysLeft);
    case 'remote':
      return Array.isArray(event.cities) && event.cities.every((id) => CITY_BY_ID.has(id));
    case 'story':
      return (
        CITY_BY_ID.has(event.city) &&
        (event.story === null || Object.hasOwn(MARKET_STORIES, event.story)) &&
        (event.product === undefined || DRUG_BY_ID.has(event.product))
      );
    case 'local':
      return (
        CITY_BY_ID.has(event.city) &&
        (event.changes === null ||
          (Array.isArray(event.changes) &&
            event.changes.every(
              (change) => !!change && DRUG_BY_ID.has(change.id) && whole(change.delta),
            )))
      );
    case 'arrival':
      return (
        CITY_BY_ID.has(event.origin) &&
        CITY_BY_ID.has(event.destination) &&
        Array.isArray(event.routes) &&
        event.routes.every((id) => CITY_BY_ID.has(id)) &&
        typeof event.firstVisit === 'boolean' &&
        nonnegative(event.interest) &&
        positive(event.fare) &&
        Number.isFinite(event.miles) &&
        event.miles >= 0
      );
    case 'encounter':
      return (
        !!event.outcome &&
        Object.hasOwn(ENCOUNTERS, event.outcome.id) &&
        encounterChoiceIds.includes(event.outcome.label) &&
        validEffect(event.outcome.effect)
      );
    case 'job':
      return positive(event.amount) && (event.damage === undefined || nonnegative(event.damage));
    case 'debug':
      return positive(event.amount);
    default:
      return false;
  }
}

export function validCampaignHistory(
  events: CampaignEvent[],
  previousLog: LogEntry[],
  day: number,
) {
  if (!Array.isArray(events) || !Array.isArray(previousLog)) return false;
  let lastDay = 0;
  return (
    events.every((event) => {
      if (
        !event ||
        !positive(event.day) ||
        event.day < lastDay ||
        event.day > day ||
        !validEvent(event)
      )
        return false;
      lastDay = event.day;
      return true;
    }) &&
    previousLog.every(
      (entry) =>
        !!entry &&
        positive(entry.day) &&
        entry.day <= day &&
        ['info', 'good', 'bad'].includes(entry.kind) &&
        (entry.category === undefined || ['trade', 'event', 'market'].includes(entry.category)) &&
        Array.isArray(entry.segments) &&
        entry.segments.every(
          (segment) =>
            !!segment &&
            typeof segment.text === 'string' &&
            (segment.bold === undefined || typeof segment.bold === 'boolean'),
        ),
    )
  );
}
