import { getCity } from 'data/cities';
import { getDrug } from 'data/drugs';
import { ENCOUNTERS } from 'data/encounters';
import type { CampaignEvent, Movement, Penalty } from 'domain/events';
import type { LogCategory, LogKind, LogEntry, LogSegment } from 'src/presentation/logTypes';
import { money } from 'src/presentation/format';
import { outcomeMessage, rumorMessage } from './encounters';
import { EQUIPMENT_VENDORS, getEquipment } from 'data/equipment';
import { getGoal } from 'data/goals';
import { storyText, productInSentence } from './markets';
import { locale } from './locale';
import { t } from './i18n';
import { warnings } from './warnings';
import { reputationName } from './reputation';
import { skillName } from './skills';
const logSegment = (text: string, opts: Omit<LogSegment, 'text'> = {}): LogSegment => ({
  text,
  ...opts,
});

export { logCategory } from './logTypes';

function movementSegments(changes: Movement[]): LogSegment[] {
  const risers = changes.filter((c) => c.delta > 0).sort((a, b) => b.delta - a.delta);
  const fallers = changes.filter((c) => c.delta < 0).sort((a, b) => a.delta - b.delta);
  if (!risers.length && !fallers.length) {
    return [logSegment(t('Prices hold steady.'))];
  }

  const segments: LogSegment[] = [logSegment(t('Prices shift — '))];

  risers.slice(0, 3).forEach((r, i) => {
    if (i > 0) segments.push(logSegment(', '));
    segments.push(
      logSegment(`↑ ${t(getDrug(r.id).name)} +${money(r.delta)}`, { color: 'wine-soft' }),
    );
  });

  if (risers.length && fallers.length) segments.push(logSegment('   '));

  fallers.slice(0, 3).forEach((f, i) => {
    if (i > 0) segments.push(logSegment(', '));
    segments.push(
      logSegment(`↓ ${t(getDrug(f.id).name)} −${money(-f.delta)}`, { color: 'forest-soft' }),
    );
  });

  return segments;
}

export function penaltyDescription(p: Penalty) {
  if (p.lost) return t('Game over');
  if (p.count === 1) return t('Formal warning');
  return t(p.damage ? '+{debt} debt and -{damage} health' : '+{debt} debt', {
    debt: money(p.debt),
    damage: p.damage,
  });
}

const bold = (text: string) => logSegment(text, { bold: true });
const gold = (text: string) => logSegment(text, { bold: true, color: 'gold-soft' });

// Translators can reorder highlighted values without embedding HTML.
function rich(template: string, values: Record<string, LogSegment>) {
  return t(template)
    .split(/(\{\w+\})/)
    .filter(Boolean)
    .map((part) =>
      part.startsWith('{') ? (values[part.slice(1, -1)] ?? logSegment(part)) : logSegment(part),
    );
}
export function presentEvent(e: CampaignEvent): LogEntry {
  function entry(
    kind: LogKind,
    content: string | LogSegment[],
    category: LogCategory = 'event',
  ): LogEntry {
    return {
      day: e.day,
      kind,
      category,
      segments: typeof content === 'string' ? [logSegment(content)] : content,
    };
  }
  switch (e.type) {
    case 'goalCompleted':
      return entry(
        'good',
        rich('Campaign goal completed: {goal}.', { goal: gold(t(getGoal(e.goal).name)) }),
      );
    case 'vendorUnlocked':
      return entry(
        'good',
        t('Equipment vendor unlocked in {city}: {vendor}.', {
          city: t(getCity(e.city).name),
          vendor: t(EQUIPMENT_VENDORS.find((vendor) => vendor.city === e.city)!.name),
        }),
      );
    case 'equipment': {
      const item = t(getEquipment(e.id).name);
      const city = t(getCity(e.city).name);
      switch (e.action) {
        case 'buy':
          return entry(
            'info',
            t('Bought {item} for {amount} in {city}.', { item, amount: money(e.amount), city }),
          );
        case 'sell':
          return entry(
            'good',
            t('Sold {item} for {amount} in {city}.', { item, amount: money(e.amount), city }),
          );
        case 'equip':
          return entry('info', t('Equipped {item}.', { item }));
        case 'unequip':
          return entry('info', t('Unequipped {item}.', { item }));
        default:
          throw new Error('Invalid equipment action');
      }
    }
    case 'rumor':
      return entry(
        'info',
        [
          gold(t('Price rumor') + ' · '),
          logSegment(
            rumorMessage(e.report) + ' · ' + t('Paid {amount}', { amount: money(e.cost) }),
          ),
        ],
        'market',
      );
    case 'heatChanged': {
      const heat = e.delta > 0 ? '+' + e.delta : String(e.delta);
      const values = { heat, level: e.level };
      if (e.cause === 'trade')
        return entry('bad', t('Trading attracted attention. {heat} Heat · {level}/10.', values));
      if (e.cause === 'decay')
        return entry('info', t('Street attention faded. {heat} Heat · {level}/10.', values));
      return entry('good', t('You lay low. {heat} Heat · {level}/10.', values));
    }
    case 'bankScrutiny': {
      const reason =
        e.repeatedDeposits && e.highBalance
          ? t('Repeated large deposits and high bank balance')
          : e.repeatedDeposits
            ? t('Repeated large deposits')
            : t('High bank balance');
      return entry(
        'bad',
        e.delta
          ? t('Financial scrutiny: {reason}. +{heat} Heat.', { reason, heat: e.delta })
          : t('Financial scrutiny: {reason}. Heat is already at maximum.', { reason }),
      );
    }
    case 'policeStop':
    case 'arrest': {
      const qty = e.cargo.reduce((sum, lot) => sum + lot.qty, 0);
      const cost = e.cargo.reduce((sum, lot) => sum + lot.cost, 0);
      if (e.type === 'arrest')
        return entry(
          'bad',
          t('Arrested in {city}. {qty}g confiscated ({cost} cost). {days} days in custody.', {
            city: t(getCity(e.city).name),
            qty,
            cost: money(cost),
            days: e.custodyDays,
          }),
        );
      return entry(
        'bad',
        qty
          ? t('Police stop in {city}. {qty}g confiscated ({cost} cost).', {
              city: t(getCity(e.city).name),
              qty,
              cost: money(cost),
            })
          : t('Police stopped you in {city}. No cargo was confiscated.', {
              city: t(getCity(e.city).name),
            }),
      );
    }
    case 'released':
      return entry('info', t('Released from custody. Heat is now {level}/10.', { level: e.level }));
    case 'recovery':
      return entry(
        'good',
        t(
          e.method === 'lieLow'
            ? 'Rest restored {gain} health. Health: {health}.'
            : 'Medical treatment cost {cost} and restored {gain} health. Health: {health}.',
          { gain: e.gain, cost: money(e.cost), health: e.health },
        ),
      );
    case 'emergencyTreatment':
      return entry(
        'bad',
        t('Emergency treatment cost {cost}. You survived with {health} health.', {
          cost: money(e.cost),
          health: e.health,
        }),
      );
    case 'healthLost':
      return entry('bad', t('Your injuries ended the run.'));
    case 'reputationPromoted':
      return entry(
        'good',
        t('Reputation increased to {rank} ({points}/100).', {
          rank: reputationName(e.rank),
          points: e.points,
        }),
      );
    case 'skillLevel':
      return entry(
        'good',
        t('{skill} reached level {level}.', { skill: skillName(e.skill), level: e.level }),
      );
    case 'bankUnlocked':
      return entry('good', t('Banking unlocked. Keep your savings safe.'));
    case 'bankDeposit':
      return entry('info', t('Deposited {amount} at the bank.', { amount: money(e.amount) }));
    case 'bankWithdrawal':
      return entry('info', t('Withdrew {amount} from the bank.', { amount: money(e.amount) }));
    case 'bankInterest':
      return entry('good', t('Bank credited {amount} in interest.', { amount: money(e.amount) }));
    case 'start':
      return entry(
        'info',
        rich('You step off the bus in {city} with {cash}.', {
          city: bold(t(getCity(e.city).name)),
          cash: gold(money(e.cash)),
        }),
      );
    case 'loan':
      return entry(
        'bad',
        rich(
          'The loan shark wants {debt} back by the end of day {deadline}. Interest is {interest}% per day.',
          {
            debt: bold(money(e.debt)),
            deadline: logSegment(String(e.deadline)),
            interest: logSegment(String(e.interest)),
          },
        ).map((s) => ({ ...s, color: 'wine-soft' })),
      );
    case 'trade': {
      const buying = e.direction === 'buy';
      const parts = rich(buying ? 'Bought {cargo} for {total}' : 'Sold {cargo} for {total}', {
        cargo: bold(t('{qty}g {name}', { qty: e.qty, name: productInSentence(e.drugId) })),
        total: bold(money(e.total)),
      });
      if (e.city) parts.push(logSegment(' · '), gold(t(getCity(e.city).name)));
      if (!buying && e.profit)
        parts.push(
          logSegment(' · '),
          logSegment(
            t(e.profit > 0 ? 'Profit {amount}' : 'Loss {amount}', {
              amount: money(Math.abs(e.profit)),
            }),
            { color: e.profit > 0 ? 'forest-soft' : 'wine-soft' },
          ),
        );
      return entry(buying ? 'info' : e.profit >= 0 ? 'good' : 'bad', parts, 'trade');
    }
    case 'payment':
      return entry(
        'good',
        rich(
          e.remaining
            ? 'Paid {paid} toward debt. Remaining {balance}'
            : 'Paid {paid} — debt cleared.',
          { paid: gold(money(e.paid)), balance: bold(money(e.remaining)) },
        ),
      );
    case 'cleared':
      return entry(
        'good',
        t('Survival complete. You are debt-free and can pursue the remaining campaign goals.'),
      );
    case 'settled':
      return entry('good', t('Week {week} payment settled.', { week: e.week }));
    case 'extension':
      return entry(
        'info',
        t('One-day extension granted. {amount} due tomorrow.', { amount: money(e.remaining) }),
      );
    case 'miss':
      return entry(
        'bad',
        t('Missed collection {count}. {consequence}.', {
          count: e.penalty.count,
          consequence: penaltyDescription(e.penalty),
        }),
      );
    case 'collection':
      return entry(
        e.remaining ? 'info' : 'good',
        t(
          !e.remaining
            ? 'Week {week} paid in full. No collection today.'
            : e.day === e.due
              ? 'The loan shark is here to collect {amount}.'
              : 'Loan shark reminder. {amount} due on day {due}.',
          { week: e.week, amount: money(e.remaining), due: e.due },
        ),
      );
    case 'deadline':
      return entry('bad', t('Deadline missed. The loan shark closed your operation.'));
    case 'warning':
      return entry('bad', t(warnings[e.daysLeft]!));
    case 'job':
      return entry(
        'good',
        t(
          e.damage
            ? 'Street job earned {amount}. −{damage} health.'
            : 'Street job earned {amount}.',
          { amount: money(e.amount), damage: e.damage ?? 0 },
        ),
      );
    case 'debug':
      return entry('good', rich('[DEBUG] {amount} added.', { amount: gold(money(e.amount)) }));
    case 'remote':
      return entry(
        'info',
        t('Market prices shifted in {cities}.', {
          cities: e.cities.map((id) => t(getCity(id).name)).join(', '),
        }),
        'market',
      );
    case 'story':
      return entry(
        'info',
        [gold(t(getCity(e.city).name) + ' · '), logSegment(storyText(e.story, e.product))],
        'market',
      );
    case 'local':
      return entry(
        'info',
        [
          bold(t(getCity(e.city).name) + ' · '),
          ...(e.changes ? movementSegments(e.changes) : [logSegment(t('Market prices shifted.'))]),
        ],
        'market',
      );
    case 'arrival': {
      const parts = rich('Travelled from {origin} to {destination} for {fare}.', {
        origin: logSegment(t(getCity(e.origin).name)),
        destination: bold(t(getCity(e.destination).name)),
        fare: logSegment(money(e.fare)),
      });
      if (e.firstVisit)
        parts.push(logSegment(t(' Market outlook unlocked.'), { color: 'gold-soft' }));
      if (e.routes.length)
        parts.push(
          logSegment(
            t(' Now accessible: {cities}.', {
              cities: e.routes.map((id) => t(getCity(id).name)).join(', '),
            }),
          ),
        );
      return entry('info', parts);
    }
    case 'encounter':
      return entry(
        'info',
        [
          gold(t(e.outcome.effect.report ? 'Price rumor' : ENCOUNTERS[e.outcome.id].title) + ' · '),
          logSegment(outcomeMessage(e.outcome)),
        ],
        e.outcome.effect.report ? 'market' : 'event',
      );
  }
}

// Each locale renders the same append-only history in its own language.
export function createLogPresenter() {
  const caches = new Map<string, WeakMap<CampaignEvent, LogEntry>>();
  return (event: CampaignEvent) => {
    let cache = caches.get(locale.value);
    if (!cache) {
      cache = new WeakMap();
      caches.set(locale.value, cache);
    }
    const previous = cache.get(event);
    if (previous) return previous;
    const entry = presentEvent(event);
    cache.set(event, entry);
    return entry;
  };
}
