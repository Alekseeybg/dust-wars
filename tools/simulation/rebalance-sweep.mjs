import { CONFIG } from 'data/config';
import { difficulties } from 'data/difficulties';
import { DRUGS } from 'data/drugs';
import { MARKET_STORIES } from 'data/marketStories';
import { play } from './strategies.mjs';
import { currentHeatExperiment } from './heat-experiment.mjs';
import { personalHeatRules } from 'domain/heat';

// Candidate profiles are applied relative to the live defaults. Historical
// comparisons used the pre-rebalance catalog and settings; reruns now use
// the revised defaults for any values a profile does not override.
const count = Number(process.argv[2] ?? 32);
const seed = Number(process.argv[3] ?? 61001);
const stage = process.argv[4] ?? 'market';
if (!Number.isSafeInteger(count) || count < 1 || !Number.isSafeInteger(seed))
  throw Error('Expected positive count and integer seed');

// Mutations are confined to this headless process. The browser always imports the actual defaults.
const baseline = structuredClone(CONFIG);
const startingHeatRules = { ...personalHeatRules };
const volatility = DRUGS.map((drug) => drug.volatility);
const basePrices = DRUGS.map((drug) => drug.basePrice);
const storyImpact = Object.fromEntries(
  Object.entries(MARKET_STORIES).map(([id, s]) => [id, s.impact]),
);
const products = DRUGS.map((drug) => drug.id);
const premium = ['heroin', 'fentanyl'];
const nonPremium = products.filter((id) => !premium.includes(id));
const profiles =
  stage === 'market'
    ? [
        { name: 'baseline' },
        { name: 'd55-p15-v15', demand: 0.55, pressure: 1.15, affordable: 1.15 },
        { name: 'd45-p30-v20', demand: 0.45, pressure: 1.3, affordable: 1.2 },
        { name: 'd50-p30-v20', demand: 0.5, pressure: 1.3, affordable: 1.2 },
        { name: 'd55-p30-v20', demand: 0.55, pressure: 1.3, affordable: 1.2, recovery: 0.12 },
        {
          name: 'd50-p15-v20-premium85',
          demand: 0.5,
          pressure: 1.15,
          affordable: 1.2,
          premium: 0.85,
        },
      ]
    : stage === 'diversity'
      ? [
          {
            name: 'demand-premium75',
            premiumDemand: 0.75,
            otherDemand: 1.15,
            pressure: 1.15,
            affordable: 1.2,
          },
          {
            name: 'demand-premium65',
            premiumDemand: 0.65,
            otherDemand: 1.3,
            pressure: 1.3,
            affordable: 1.2,
          },
          {
            name: 'demand-premium75-vol90',
            premiumDemand: 0.75,
            otherDemand: 1.25,
            pressure: 1.15,
            affordable: 1.2,
            premium: 0.9,
          },
          {
            name: 'demand-premium65-rich-cheap',
            premiumDemand: 0.65,
            otherDemand: 1.35,
            pressure: 1.2,
            affordable: 1.2,
            cheap: 1.2,
          },
          {
            name: 'demand-balanced',
            premiumDemand: 0.8,
            otherDemand: 1.2,
            pressure: 1.2,
            recovery: 0.13,
            affordable: 1.2,
            cheap: 1.15,
          },
        ]
      : stage === 'volume-risk'
        ? [
            {
              name: 'balanced-cap2',
              premiumDemand: 0.8,
              otherDemand: 1.2,
              pressure: 1.2,
              recovery: 0.13,
              affordable: 1.2,
              cheap: 1.15,
              cap: 2,
            },
            {
              name: 'balanced-cap2-heat2.5',
              premiumDemand: 0.8,
              otherDemand: 1.2,
              pressure: 1.2,
              recovery: 0.13,
              affordable: 1.2,
              cheap: 1.15,
              cap: 2,
              heat: 2.5,
            },
            {
              name: 'rich-cheap-cap2',
              premiumDemand: 0.65,
              otherDemand: 1.35,
              pressure: 1.2,
              affordable: 1.2,
              cheap: 1.2,
              cap: 2,
            },
            {
              name: 'rich-cheap-cap2-heat2.5',
              premiumDemand: 0.65,
              otherDemand: 1.35,
              pressure: 1.2,
              affordable: 1.2,
              cheap: 1.2,
              cap: 2,
              heat: 2.5,
            },
            {
              name: 'rich-cheap-cap2-premium-low',
              premiumDemand: 0.65,
              otherDemand: 1.35,
              pressure: 1.2,
              affordable: 1.2,
              cheap: 1.2,
              cap: 2,
              heat: 2.5,
              premium: 0.9,
            },
          ]
        : stage === 'tiers'
          ? [
              {
                name: 'tiers-A',
                premiumDemand: 0.8,
                otherDemand: 1.55,
                rareDemand: 1.0,
                pressure: 1.2,
                affordable: 1.2,
                cheap: 1.2,
                cap: 2,
                first: 150,
                increase: 75,
              },
              {
                name: 'tiers-B',
                premiumDemand: 0.75,
                otherDemand: 1.65,
                rareDemand: 1.0,
                pressure: 1.2,
                affordable: 1.2,
                cheap: 1.2,
                cap: 2,
                first: 150,
                increase: 75,
              },
              {
                name: 'tiers-C',
                premiumDemand: 0.8,
                otherDemand: 1.65,
                rareDemand: 1.1,
                pressure: 1.15,
                affordable: 1.2,
                cheap: 1.25,
                cap: 2,
                first: 150,
                increase: 75,
                police: [12, 7, 3],
              },
              {
                name: 'tiers-D',
                premiumDemand: 0.75,
                otherDemand: 1.7,
                rareDemand: 1.1,
                pressure: 1.2,
                affordable: 1.2,
                cheap: 1.25,
                first: 200,
                increase: 100,
                police: [12, 7, 3],
              },
              {
                name: 'tiers-E',
                premiumDemand: 0.7,
                otherDemand: 1.8,
                rareDemand: 1.1,
                pressure: 1.2,
                affordable: 1.2,
                cheap: 1.25,
                cap: 2,
                first: 150,
                increase: 75,
                police: [12, 7, 3],
              },
            ]
          : stage === 'bulk'
            ? [
                {
                  name: 'bulk-rich-half',
                  premiumDemand: 0.65,
                  otherDemand: 1.35,
                  pressure: 1.2,
                  affordable: 1.2,
                  cheap: 1.2,
                  bulk: 0.5,
                  first: 150,
                  increase: 75,
                },
                {
                  name: 'bulk-rich-full',
                  premiumDemand: 0.65,
                  otherDemand: 1.4,
                  pressure: 1.2,
                  affordable: 1.2,
                  cheap: 1.2,
                  bulk: 1,
                  first: 150,
                  increase: 75,
                },
                {
                  name: 'bulk-rich-cap2',
                  premiumDemand: 0.65,
                  otherDemand: 1.4,
                  pressure: 1.2,
                  affordable: 1.2,
                  cheap: 1.2,
                  bulk: 0.5,
                  cap: 2,
                  first: 150,
                  increase: 75,
                },
                {
                  name: 'bulk-rich-cap2-flex',
                  premiumDemand: 0.8,
                  otherDemand: 1.45,
                  pressure: 1.2,
                  affordable: 1.2,
                  cheap: 1.2,
                  bulk: 0.5,
                  cap: 2,
                  first: 150,
                  increase: 75,
                },
                {
                  name: 'bulk-rich-75',
                  premiumDemand: 0.75,
                  otherDemand: 1.4,
                  pressure: 1.2,
                  affordable: 1.2,
                  cheap: 1.2,
                  bulk: 0.75,
                  first: 150,
                  increase: 75,
                  police: [12, 7, 3],
                },
              ]
            : stage === 'volatility'
              ? [
                  {
                    name: 'volatile-rich',
                    premiumDemand: 0.8,
                    otherDemand: 1.4,
                    pressure: 1.2,
                    affordable: 1.2,
                    cheap: 1.2,
                    bulk: 0.5,
                    first: 150,
                    increase: 75,
                    marketMin: 1,
                    marketStep: 0.15,
                  },
                  {
                    name: 'volatile-rich-cap2',
                    premiumDemand: 0.8,
                    otherDemand: 1.4,
                    pressure: 1.2,
                    affordable: 1.2,
                    cheap: 1.2,
                    bulk: 0.5,
                    cap: 2,
                    first: 150,
                    increase: 75,
                    marketMin: 1,
                    marketStep: 0.15,
                  },
                  {
                    name: 'volatile-rich-18',
                    premiumDemand: 0.75,
                    otherDemand: 1.4,
                    pressure: 1.2,
                    affordable: 1.2,
                    cheap: 1.2,
                    bulk: 0.5,
                    first: 150,
                    increase: 75,
                    marketMin: 1,
                    marketStep: 0.18,
                  },
                  {
                    name: 'volatile-rich-20',
                    premiumDemand: 0.75,
                    otherDemand: 1.4,
                    pressure: 1.2,
                    affordable: 1.2,
                    cheap: 1.2,
                    bulk: 0.5,
                    first: 150,
                    increase: 75,
                    marketMin: 1,
                    marketStep: 0.2,
                  },
                  {
                    name: 'volatile-rich-2-3',
                    premiumDemand: 0.75,
                    otherDemand: 1.4,
                    pressure: 1.2,
                    affordable: 1.2,
                    cheap: 1.2,
                    bulk: 0.75,
                    first: 150,
                    increase: 75,
                    marketStep: 0.18,
                    police: [12, 7, 3],
                  },
                ]
              : stage === 'interest'
                ? [
                    {
                      name: 'volatile-1.25',
                      premiumDemand: 0.8,
                      otherDemand: 1.4,
                      pressure: 1.2,
                      affordable: 1.2,
                      cheap: 1.2,
                      bulk: 0.5,
                      first: 150,
                      increase: 75,
                      marketMin: 1,
                      marketStep: 0.15,
                      interest: 1.25,
                    },
                    {
                      name: 'volatile-1.5',
                      premiumDemand: 0.8,
                      otherDemand: 1.4,
                      pressure: 1.2,
                      affordable: 1.2,
                      cheap: 1.2,
                      bulk: 0.5,
                      first: 150,
                      increase: 75,
                      marketMin: 1,
                      marketStep: 0.18,
                      interest: 1.5,
                    },
                    {
                      name: 'volatile-1.25-strong',
                      premiumDemand: 0.8,
                      otherDemand: 1.4,
                      pressure: 1.2,
                      affordable: 1.2,
                      cheap: 1.2,
                      bulk: 0.5,
                      first: 200,
                      increase: 100,
                      marketMin: 1,
                      marketStep: 0.2,
                      interest: 1.25,
                      police: [12, 7, 3],
                    },
                    {
                      name: 'volatile-1.15-cap2',
                      premiumDemand: 0.8,
                      otherDemand: 1.4,
                      pressure: 1.2,
                      affordable: 1.2,
                      cheap: 1.2,
                      bulk: 0.5,
                      first: 150,
                      increase: 75,
                      marketMin: 1,
                      marketStep: 0.15,
                      interest: 1.15,
                      cap: 2,
                    },
                  ]
                : stage === 'finalists'
                  ? [
                      {
                        name: 'F1',
                        premiumDemand: 0.75,
                        otherDemand: 1.4,
                        pressure: 1.2,
                        affordable: 1.2,
                        cheap: 1.2,
                        bulk: 0.5,
                        first: 150,
                        increase: 75,
                        marketMin: 1,
                        marketStep: 0.2,
                        interest: 1.15,
                        cap: 2,
                        police: [12, 7, 3],
                      },
                      {
                        name: 'F2',
                        premiumDemand: 0.8,
                        otherDemand: 1.4,
                        pressure: 1.2,
                        affordable: 1.2,
                        cheap: 1.2,
                        bulk: 0.5,
                        first: 150,
                        increase: 75,
                        marketMin: 1,
                        marketStep: 0.2,
                        interest: 1.1,
                        cap: 2,
                      },
                      {
                        name: 'F3',
                        premiumDemand: 0.75,
                        otherDemand: 1.4,
                        pressure: 1.2,
                        affordable: 1.2,
                        cheap: 1.2,
                        bulk: 0.6,
                        first: 150,
                        increase: 75,
                        marketMin: 1,
                        marketStep: 0.2,
                        interest: 1.1,
                        cap: 2,
                      },
                      {
                        name: 'F4',
                        premiumDemand: 0.8,
                        otherDemand: 1.4,
                        pressure: 1.2,
                        affordable: 1.2,
                        cheap: 1.2,
                        bulk: 0.5,
                        first: 150,
                        increase: 75,
                        marketMin: 1,
                        marketStep: 0.18,
                        interest: 1,
                        police: [12, 7, 3],
                      },
                    ]
                  : stage === 'pressure'
                    ? [
                        {
                          name: 'P1',
                          premiumDemand: 0.8,
                          otherDemand: 1.4,
                          pressure: 1.2,
                          affordable: 1.2,
                          cheap: 1.2,
                          bulk: 0.5,
                          impact: 0.0025,
                          first: 150,
                          increase: 75,
                          marketMin: 1,
                          marketStep: 0.18,
                          police: [12, 7, 3],
                        },
                        {
                          name: 'P2',
                          premiumDemand: 0.8,
                          otherDemand: 1.4,
                          pressure: 1.2,
                          affordable: 1.2,
                          cheap: 1.2,
                          bulk: 0.65,
                          impact: 0.0025,
                          first: 150,
                          increase: 75,
                          marketMin: 1,
                          marketStep: 0.2,
                          police: [12, 7, 3],
                        },
                        {
                          name: 'P3',
                          premiumDemand: 0.8,
                          otherDemand: 1.4,
                          pressure: 1.2,
                          affordable: 1.2,
                          cheap: 1.2,
                          bulk: 0.65,
                          impact: 0.003,
                          first: 150,
                          increase: 75,
                          marketMin: 1,
                          marketStep: 0.2,
                          police: [12, 7, 3],
                        },
                        {
                          name: 'P4',
                          premiumDemand: 0.8,
                          otherDemand: 1.5,
                          pressure: 1.2,
                          affordable: 1.2,
                          cheap: 1.2,
                          bulk: 0.65,
                          impact: 0.003,
                          first: 150,
                          increase: 75,
                          marketMin: 1,
                          marketStep: 0.2,
                          police: [12, 7, 3],
                        },
                      ]
                    : [
                        { name: 'current' },
                        { name: 'collections150-75', first: 150, increase: 75 },
                        { name: 'collections200-100', first: 200, increase: 100 },
                        { name: 'heat2.5', heat: 2.5 },
                        { name: 'police-3-7-12', police: [12, 7, 3] },
                        {
                          name: 'combined',
                          first: 150,
                          increase: 75,
                          heat: 2.5,
                          police: [12, 7, 3],
                        },
                      ];

for (const profile of profiles) {
  Object.assign(CONFIG, structuredClone(baseline));
  Object.assign(personalHeatRules, startingHeatRules, {
    dailyCap: profile.cap ?? startingHeatRules.dailyCap,
  });
  CONFIG.DEMAND_WEIGHT = profile.demand ?? baseline.DEMAND_WEIGHT;
  CONFIG.SELL_ORDER_IMPACT = profile.bulk ?? baseline.SELL_ORDER_IMPACT;
  CONFIG.SUPPLY_IMPACT_PER_GRAM = profile.impact ?? baseline.SUPPLY_IMPACT_PER_GRAM;
  CONFIG.MARKET_MIN_DAYS = profile.marketMin ?? baseline.MARKET_MIN_DAYS;
  CONFIG.MARKET_MAX_STEP = profile.marketStep ?? baseline.MARKET_MAX_STEP;
  CONFIG.PRODUCT_BALANCE.premium.pressure *= profile.pressure ?? 1;
  CONFIG.PRODUCT_BALANCE.premium.recovery =
    profile.recovery ?? baseline.PRODUCT_BALANCE.premium.recovery;
  CONFIG.PRODUCT_BALANCE.premium.heat = profile.heat ?? baseline.PRODUCT_BALANCE.premium.heat;
  if (profile.premiumDemand) CONFIG.PRODUCT_BALANCE.premium.demand = profile.premiumDemand;
  if (profile.otherDemand)
    for (const tier of ['common', 'uncommon', 'rare'])
      CONFIG.PRODUCT_BALANCE[tier].demand = profile.otherDemand;
  if (profile.rareDemand) CONFIG.PRODUCT_BALANCE.rare.demand = profile.rareDemand;
  if (profile.police)
    CONFIG.POLICE_TIERS.forEach((tier, i) => {
      tier.chance = profile.police[i];
    });
  DRUGS.forEach((drug, i) => {
    drug.volatility =
      volatility[i] *
      (premium.includes(drug.id) ? (profile.premium ?? 1) : (profile.affordable ?? 1));
    drug.basePrice = Math.round(
      basePrices[i] *
        (drug.tier === 'common' || drug.tier === 'uncommon' ? (profile.cheap ?? 1) : 1),
    );
  });
  for (const [id, story] of Object.entries(MARKET_STORIES))
    story.impact =
      storyImpact[id] *
      (story.products === 'affordable' ||
      (Array.isArray(story.products) && story.products.every((id) => nonPremium.includes(id)))
        ? (profile.affordable ?? 1)
        : 1);
  for (const difficulty of difficulties) {
    const rules = {
      startingDebt: difficulty.startingDebt,
      deadline: difficulty.deadline,
      firstPayment: difficulty.name === 'Casual' ? 100 : (profile.first ?? CONFIG.FIRST_PAYMENT),
      increase: difficulty.name === 'Casual' ? 50 : (profile.increase ?? CONFIG.PAYMENT_INCREASE),
      interestPercent:
        difficulty.name === 'Casual' ? 1 : (profile.interest ?? CONFIG.DAILY_INTEREST_PERCENT),
    };
    const results = [];
    for (const [name, mode, items] of [
      ['all', 'memory', products],
      ['partial', 'partial', products],
      ['mixed', 'basket', products],
      ['medium', 'Medium', products],
      ['other', 'memory', nonPremium],
    ]) {
      const rows = Array.from({ length: count }, (_, n) =>
        play(seed + n, mode, rules, 'review', false, currentHeatExperiment(8), { products: items }),
      );
      const wins = rows.filter((r) => r.win);
      const days = wins.map((r) => r.day).sort((a, b) => a - b);
      results.push(
        `${name}=${Math.round((wins.length / count) * 100)}%/${days[Math.floor(days.length / 2)] ?? '-'}`,
      );
    }
    console.log(profile.name, difficulty.name, results.join(' '));
  }
}
