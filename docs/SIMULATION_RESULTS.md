# Survival simulation results

Historical evidence consolidated 19 December 2026, with banking and personal Heat comparisons on 20 December. The [economy reference](GAME_ECONOMY.md) describes the current implementation. [Human playtesting](PLAYTESTING.md) covers enjoyment and comprehension.

## Chapter I rebalance — 22 December 2026

Final settings were evaluated in 16,320 Survival campaigns across all five presets and 690 paired post-repayment continuations. The matched market grid used 96 seeds starting at 61001, the held-out grid used 96 starting at 91001, the stress grid used 48 starting at 81001, and the 15-policy progression grid used 64 starting at 71001. These are scripted strategies that use remembered prices and normal domain commands. They do not predict human win rates.

| Normal policy                      | Baseline win rate | Matched final | Held-out final |
| ---------------------------------- | ----------------: | ------------: | -------------: |
| All products, remembered prices    |              100% |         87.5% |          85.4% |
| Heroin and Fentanyl only           |             34.4% |            0% |             0% |
| Other eight products               |             33.3% |         58.3% |          57.3% |
| Mixed basket and bank              |             51.0% |         74.0% |          67.7% |
| Repeated premium route, no cooling |              8.3% |            0% |             0% |
| Small cautious orders and bank     |              1.0% |          1.0% |             0% |

Normal's all-product median payoff moved from day 28 to days 37–38, and premium purchase volume fell from 59% to 49.7% (48.8% held-out). Intermediate police odds increased; repeated premium routes produced arrests in 95.8% and 93.8% of the two samples. Broad margin reductions and higher interest made mixed and advanced-difficulty strategies too weak during comparison. The selected market applies tier-specific demand, greater variation and projected bulk-sale pressure. Starting debt, deadline and interest remain as approved previously. Collections scale with starting debt.

### Progression and difficulty

| Policy (64 seeds per preset)          | Casual | Normal |  Hard | Very Hard | Hardcore |
| ------------------------------------- | -----: | -----: | ----: | --------: | -------: |
| Remembered prices                     |   100% |  81.3% | 37.5% |      3.1% |       0% |
| Voluntary partial payments            |   100% |   100% | 89.1% |     51.6% |     6.3% |
| Adaptive single/mixed orders          |   100% |  92.2% | 40.6% |      4.7% |     1.6% |
| Adaptive orders with partial payments |   100% |   100% | 90.6% |     48.4% |     6.3% |
| Adaptive orders and 50 g bag          |   100% |   100% | 90.6% |     51.6% |     6.3% |

Paying part of the loan early and retaining trade capital is particularly important at advanced difficulties. The final settings bring some strategies near the proposed target ranges, while Casual remains highly forgiving, Normal partial-pay policies remain very reliable and Hard/Very Hard are highly policy dependent. Small-only orders remain weak; players can use smaller orders when liquidity requires them and grow into selective full loads. The Normal stress grid recovered after deliberate early overpayment in 28/48 campaigns (median payoff day 50), and after bad opening trades in 25/48. Random trading won 0/48.

All 345 goal-focused continuations completed, including all 115 Normal continuations, with no permanent liquidity stall. The Normal median days after payoff were 50 for mixed gear, 41 for a reserve-gear policy and 39 for an adaptive reserve policy. Intermediate financial targets of $15,000 bank/$35,000 wealth and more expensive bags had longer completion times; the final $12,000/$25,000 goals and adjusted gear prices reduced the grind. Natural trading comparisons did not explicitly pursue the rumor and full-catalog goals, and therefore are not evidence of failed targeted completion. No Hardcore run qualified for the three reserve/gear continuation policies in this 64-seed grid; Hardcore post-repayment pacing remains unmeasured by that grid.

Reproduce the final evaluation with `node --import ./tools/register.mjs tools/simulation/market-risk.mjs 96 61001` (repeat with seed 91001), `node --import ./tools/register.mjs tools/simulation/chapter-one-stress.mjs 48 81001` and `node --import ./tools/register.mjs tools/simulation/chapter-one.mjs 64 71001`. The economy reference documents implemented values; owner playthroughs will assess perceived pace and enjoyment.

## Complete Chapter I baseline — 21 December 2026

All results below use the current campaign engine, including skills, reputation,
equipment, health and goals. No balance constants were changed. These are policy
comparisons using matched seeds within each grid, and are not estimates of human
win rates. Winning Survival means repaying the debt by the preset deadline.

### Sample and methods

| Grid                              | Seeds       | Survival runs | Reproduction                                                                          |
| --------------------------------- | ----------- | ------------: | ------------------------------------------------------------------------------------- |
| Market and risk                   | 61001–61096 |         4,320 | `node --import ./tools/register.mjs tools/simulation/market-risk.mjs 96 61001`        |
| Equipment and progression         | 71001–71064 |         2,560 | `node --import ./tools/register.mjs tools/simulation/chapter-one.mjs 64 71001`        |
| Collections, banking and mistakes | 81001–81048 |         2,880 | `node --import ./tools/register.mjs tools/simulation/chapter-one-stress.mjs 48 81001` |

Each sample spans all five difficulty presets. In total, 9,760 distinct Survival
runs and 886 post-repayment continuations were evaluated. The progression grid
uses the original market-memory strategy, buys gear at the unlocked local vendor
when it can retain $3,000, and intentionally travels to eligible vendors for
gear policies. The reserve policy delays payoff until it can retain $2,000 or the
deadline forces payment. Goal-focused continuations actively sell every product,
request a paid rumor, rest to full health and zero Heat, deposit savings and buy
equipment. The comparison policy continues trading, banking and upgrading without
targeting those particular goals. Both continue for up to 150 additional days
through the same domain commands. No debug cash or future-price information is used.

### Market and risk — win percentages (96 runs per cell)

| Strategy                               | Casual | Normal | Hard | Very Hard | Hardcore |
| -------------------------------------- | -----: | -----: | ---: | --------: | -------: |
| All products, remembered prices        |    100 |    100 | 78.1 |      45.8 |     14.6 |
| All products with news                 |    100 |    100 | 83.3 |      45.8 |     13.5 |
| Heroin and Fentanyl only               |   84.4 |   34.4 | 15.6 |       1.0 |      1.0 |
| Other eight products                   |   99.0 |   33.3 |  2.1 |         0 |        0 |
| Repeated premium route, no cooling     |   36.5 |    8.3 |  2.1 |         0 |        0 |
| Repeated all-product route, no cooling |   95.8 |   59.4 | 19.8 |       5.2 |      2.1 |
| Mixed basket and bank                  |    100 |   51.0 |  2.1 |         0 |        0 |
| Small cautious orders and bank         |   66.7 |    1.0 |    0 |         0 |        0 |

The all-product Normal policy clears on median day 28 and purchases 59% of its
grams as Heroin/Fentanyl. Its peak Heat averages 7.63, with 1.21 cooling days and
no arrests. In contrast, the reckless repeated premium Normal policy experiences
an arrest in 92.7% of runs. The risk system is consequential when ignored, but
an informed trader can win every Normal run while controlling exposure.

### Equipment and progression — wins out of 64

| Policy                                               | Casual | Normal | Hard | Very Hard | Hardcore |
| ---------------------------------------------------- | -----: | -----: | ---: | --------: | -------: |
| Remembered prices, no equipment                      |     64 |     63 |   43 |        20 |        6 |
| Voluntary partial payments                           |     64 |     63 |   57 |        33 |       10 |
| Mixed basket                                         |     63 |     26 |    1 |         0 |        0 |
| Recovery-aware, no equipment                         |     64 |     63 |   43 |        20 |        6 |
| Recovery and 50g bag                                 |     64 |     63 |   53 |        34 |       18 |
| Recovery and 50g/60g bags                            |     64 |     63 |   52 |        34 |       15 |
| Multiple equipment categories                        |     64 |     62 |   53 |        34 |       10 |
| Multiple equipment categories, $2,000 payoff reserve |     64 |     62 |   51 |        33 |       10 |

For Normal, the median payoff day was 30 without equipment, 27 with the 50g bag,
33 with multiple upgrades and 36 with the payoff reserve. The 50g bag was bought
in every gear-focused run. The 60g bag was bought in 26 of 64 Normal cargo-only runs,
and buying it offered no clear improvement over the 50g bag. More equipment is not
automatically better. No health loss or emergency treatment occurred in this grid's
conservative encounter policies. Normal winners without equipment finished with a
median $399 cash and 10 of 20 goals. The goal-focused policies usually completed
around half of the goals by payoff.

### Stress — wins out of 48

| Policy                              | Casual | Normal | Hard | Very Hard | Hardcore |
| ----------------------------------- | -----: | -----: | ---: | --------: | -------: |
| Remembered prices                   |     48 |     48 |   40 |        22 |       10 |
| Same trader, bank savings           |     48 |     48 |   36 |        23 |        7 |
| Voluntary partial payments          |     48 |     48 |   47 |        29 |       15 |
| Delay full payoff, bank savings     |     48 |     48 |   36 |        23 |        7 |
| Pay immediately at collections      |     48 |     48 |   40 |        22 |       10 |
| Deliberately miss collections       |     47 |     31 |   13 |         0 |        0 |
| Repay all starting cash immediately |     47 |     40 |   16 |         4 |        0 |
| Three poor opening days             |     48 |     46 |   35 |         9 |        3 |
| Only two neighborhoods              |     45 |     27 |   10 |         0 |        0 |
| Small orders                        |     25 |      1 |    0 |         0 |        0 |
| Random trading/travel               |      0 |      0 |    0 |         0 |        0 |

All 48 Normal early-overpayment runs used street jobs, and 40 eventually recovered
(median payoff day 47). Normal bank savers won as often as cash-only traders but
finished three days later, earning $381 interest on average. Late payoff bank runs
earned $2,190 interest on average but waited until day 60 by policy. Collections
were affordable for all informed payers, while deliberately missing them still
allowed 31 out of 48 Normal wins.

### After debt repayment (paired continuations)

| Payoff and goal policy             | Runs | Completed all 20 | Median additional days among completions | Stalled over 100 waiting days |
| ---------------------------------- | ---: | ---------------: | ---------------------------------------: | ----------------------------: |
| Immediate payoff, targeted goals   |  223 |      184 (82.5%) |                                       70 |                            39 |
| Immediate payoff, ordinary trading |  223 |                0 |                                        — |                            32 |
| $2,000 reserve, targeted goals     |  220 |      218 (99.1%) |                                       62 |                             2 |
| $2,000 reserve, ordinary trading   |  220 |                0 |                                        — |                             2 |

All 39 stalled targeted immediate-payoff campaigns ended with $0–$18 cash, zero
bank savings and no affordable travel. Four ended with no cash at all. Street jobs are disabled
after repayment, so a player who exhausts their funds in Building may be unable to
recover. The goal-focused policies demonstrate attainability with adequate working
capital. The ordinary policy intentionally does not buy rumors or diversify solely
for milestones, so its zero completion rate identifies objectives requiring
intentional action rather than an expected failure rate for players who pursue them.
For Normal alone, 54/62 immediate-payoff and 62/62 reserve goal-focused campaigns
completed; median additional days were 68 and 64 respectively. The long financial
targets and specific rumor/catalog goals are worth reviewing for pacing.

The [proposed rebalance](survival-balance.md#proposed-chapter-i-rebalance) is pending
owner approval. See [browser playthrough observations](PLAYTESTING.md#pt07--agent-assisted-normal-playthrough-21-december-2026).

## Personal Heat simulation

The initial headless Heat experiments ran 40,960 campaigns across the five approved presets with banking enabled. The approved policy was then implemented in the browser and the [Heat experiments](../tools/simulation/heat-experiment.mjs) were switched to shared production domain commands. The historical prototype results remain below.

### Method

Matched seeds and the existing engine were used for each policy. The main sweeps used five strategies (memory, basket, Medium, cautious and partial). Active traders use the same reported price knowledge, trade quotes, collection and savings strategy as earlier work. Cautious Heat policies lie low before buying or traveling when Heat is at least eight, after settling an outstanding collection and selling cargo. The reckless policy never chooses to lie low. An independent seeded police draw replaces the normal arrival encounter if a stop or arrest occurs. The final day's existing encounter exemption is preserved.

The exploratory grid used 32 seeds (13001–13032), nine profiles and 7,200 runs. Eight additional tuning profiles produced 6,400 runs. The 64-seed validation (21001–21064) produced 14,400 runs, followed by 6,400 confiscation and stop-frequency comparisons on the same seeds. An independent 32-seed sample (31001–31032) produced 4,000 runs. A late-payoff banking stress comparison used 64 further seeds (41001–41064), longMemory and longMixed, four policies and 2,560 runs. Early passive-decay explorations calculated police risk after arriving. The validated prototype uses departure Heat to match what the player can see before travel.

To reproduce the main comparisons, run `node --import ./tools/register.mjs tools/simulation/heat.mjs 64 21001 baseline,volume80-decay2-lower-stops` and `node --import ./tools/register.mjs tools/simulation/heat.mjs 32 31001 baseline,volume80-decay2-lower-stops,volume80-decay2-lower-stops-scrutiny,volume80-decay2-lower-stops-reckless,volume80-decay2-lower-stops-reckless-custody3`. Output includes per-strategy rows and totals under .tmp/simulation.

### Approved initial rules

- Each 40 g of combined buying and selling generates half a point of trade exposure. At 80 g, add one whole Heat point. Carry partial exposure across days and limit trade-generated Heat to one point per day. Existing encounter effects remain separate.
- Natural decay removes one Heat every two elapsed campaign days. Lie Low costs one day and reduces Heat by three, with the normal day rollover still applying.
- Additional police stops use departure Heat. At 4–5, 6–7 and 8–9 Heat the provisional chances per eligible trip are 2.5%, 5% and 10%. Confiscate 15%, 25% or 40% of total carried grams respectively, rounded up and allocated proportionally across products. No extra stop below Heat 4.
- At Heat 10 an eligible trip has a 40% arrest chance. Confiscate all cargo, lose two days to custody, apply normal day rollover and miss any collections due during custody. At release, cap Heat at three. Existing deadline and missed-payment defeat rules continue to apply.
- At bank settlement, add at most one Heat if the player deposited at least $4,000 in each of two consecutive bank periods or reached a bank balance of $25,000 in the current period. The high balance check uses a period peak. Both triggers can coexist without stacking.

### Results

The initial +1 per 40 g was too costly. On the first 160 Normal campaigns per policy, the baseline won 116 times (72.5%), the trade Heat and cooldown policy without extra policing won 87 times (54.4%), and the policy with police stops won 73 times (45.6%). A two-point daily trade cap increased the penalty.

The slower exposure rate, passive decay and reduced checkpoint frequency preserved difficulty ordering with a smaller cost. Pool the 64-seed validation and independent 32-seed confirmation (480 campaigns per difficulty and policy, excluding scrutiny for this paired comparison):

| Difficulty | Current game | Proposed Heat, managing risk |
| ---------- | -----------: | ---------------------------: |
| Casual     |      451/480 |                      450/480 |
| Normal     |      336/480 |                      316/480 |
| Hard       |      212/480 |                      200/480 |
| Very Hard  |      135/480 |                      115/480 |
| Hardcore   |       81/480 |                       60/480 |

On the fresh 160 Normal campaigns, the recommended policy won 109 times, and the same policy with scrutiny won 110. Reckless traders won 94 and 21.9% were arrested. In Very Hard, reckless traders won 18/160 and 52.5% were arrested. The three-day custody variation increased missed collections in the reckless comparisons without a consistent benefit to balance. Keep two days initially.

The late-payoff banking stress comparison showed meaningful scrutiny without a large additional penalty for attentive players. Normal averaged 4.40 scrutiny-triggering reviews in 128 long campaigns and won 123/128 with scrutiny versus 121/128 without. Reckless Normal won 100/128 with scrutiny versus 105/128 without. In Very Hard, attentive players won 62/128 with scrutiny versus 63/128 without. Repeated large deposits were the more frequent scrutiny trigger, with high balances sometimes overlapping. These results support testing the weekly review during gameplay, with a one-point limit.

The simulation evaluates automated behavior and forced confiscation and custody. Human comprehension and enjoyment remain to be evaluated. Very Hard and Hardcore experience significant relative reductions in win rates. Review their human playtesting before changing their approved debt and deadline.

### Production engine comparison

After implementation, 3,200 campaigns used seeds 31001–31032, five strategies and four policies across the five difficulty presets. The command was `node --import ./tools/register.mjs tools/simulation/heat.mjs 32 31001 baseline,volume80-decay2-lower-stops,volume80-decay2-lower-stops-scrutiny,volume80-decay2-lower-stops-reckless`. The current policy uses shared day rollover, trade, police and bank rules.

| Difficulty | Legacy baseline | Approved Heat with scrutiny | Reckless |
| ---------- | --------------: | --------------------------: | -------: |
| Casual     |         151/160 |                     151/160 |  149/160 |
| Normal     |         114/160 |                     109/160 |   94/160 |
| Hard       |          71/160 |                      69/160 |   52/160 |
| Very Hard  |          44/160 |                      37/160 |   18/160 |
| Hardcore   |          30/160 |                      20/160 |   14/160 |

The production results remain close to the prototype on matched seeds. Minor differences reflect integration into the shared command sequence. Reckless Normal players were arrested in 21.9% of campaigns and reckless Very Hard players in 52.5%. The approved risk management policy preserves the difficulty ordering. Human playtesting is still needed before further tuning.

## Follow-up — High-value trading routes

The [PT06 manual Normal run](PLAYTESTING.md#pt06--complete-normal-playthrough-20-december-2026) reported a day-45 payoff using Heroin and Fentanyl with only one experimental Lie Low action. The existing Heat rules allow a 40 g round trip spread over two days to earn one Heat while passive cooling removes one. Each product is selected in an average of 4.5 out of ten slots per 3.5-day market refresh cycle, giving an approximate 7–8-day interval between routine selections before story effects.

Exploratory sweeps used 48 matched seeds (52001–52048), the existing observed-price memory strategy, the five presets and three product sets (all products, Heroin/Fentanyl only, and all products except Heroin/Fentanyl). The strategy explores before trading, uses available cash for cargo, handles weekly collections and does not make routine bank deposits. The managed policy lies low at Heat 8, and a second set of comparisons skips cooling entirely. A four-neighborhood variant visits Bronx, Harlem, Manhattan and Jersey Docks and uses the same remembered-price strategy. The temporary simulation adapters exercised the existing engine and tested changes to market configuration, extra supply pressure and weighted trade exposure. No gameplay configuration was changed. Across the four sweeps and the limited-route comparison, 15,984 scenario runs were recorded, including repeated baselines.

Selected Normal results for the managed policy (48 seeds each):

| Policy                                                                              | All products (wins / median win day) | Heroin/Fentanyl only | Other products |
| ----------------------------------------------------------------------------------- | -----------------------------------: | -------------------: | -------------: |
| Current                                                                             |                           46/48 · 26 |           22/48 · 34 |      7/48 · 46 |
| Faster refresh (1–3 days, 14% maximum step)                                         |                           48/48 · 28 |           25/48 · 40 |      7/48 · 42 |
| Global supply pressure (0.0028 per gram, 12% recovery)                              |                           44/48 · 32 |            8/48 · 43 |      4/48 · 55 |
| Targeted 1.5× pressure for Heroin/Fentanyl                                          |                           47/48 · 28 |           11/48 · 40 |      7/48 · 46 |
| Targeted 2× pressure plus weighted trade Heat                                       |                           46/48 · 31 |            7/48 · 41 |      8/48 · 46 |
| Targeted 2× pressure, weighted Heat, 1–3-day refresh with existing 10% maximum step |                           45/48 · 37 |            4/48 · 53 |     11/48 · 42 |

Weighted trade exposure in these prototypes uses 2× grams for Heroin/Fentanyl, 1.5× for other rare products and 1× for the remaining catalog, retaining the current daily Heat cap and passive cooling. The current memory strategy concentrated 59.3% of purchase volume in Heroin/Fentanyl even when it could trade the entire catalog. Faster markets alone increased opportunities as well as uncertainty. The tighter global supply rules hurt the lower-priced strategies too. Targeted pressure reduced repeated expensive-only wins and lengthened payoff times without changing lower-priced supply.

The most restrictive combined policies were too harsh for the two highest difficulties in this sample. Hard won 23/48 and Very Hard 4/48 with the final combined policy, versus 39/48 and 21/48 in the current full-catalog comparison. In the four-neighborhood variant without Lie Low, the current full-catalog strategy won 33/48 and Heroin/Fentanyl only won 10/48. Targeted 1.5× pressure reduced these to 22/48 and 3/48. Adding weighted Heat reduced them to 20/48 and 0/48 respectively. These automated strategies travel more often than the reported human run and should not be considered a reproduction of that playthrough.

This follow-up supported testing moderate targeted pressure and risk changes across all difficulty presets. The following production pass applied them.

## Implemented market risk balance

The approved follow-up evaluated several product-specific pressure/recovery and refresh profiles. Four exploratory sweeps produced 14,160 runs. The selected configuration uses 2–3-day refreshes, 4–6 routine product changes, two new common/uncommon opportunity stories, lower common-product Heat and stronger premium exposure and saturation. Exact values are in the [economy reference](GAME_ECONOMY.md#orders-and-inventory).

The production [market-risk runner](../tools/simulation/market-risk.mjs) exercised nine strategies over all five difficulties for 48 matched seeds (52001–52048) and 64 independent seeds (61001–61064), totaling 5,040 additional runs. Commands are `node --import ./tools/register.mjs tools/simulation/market-risk.mjs 48 52001` and `node --import ./tools/register.mjs tools/simulation/market-risk.mjs 64 61001`.

| Normal strategy                     | Previous matched seeds | New matched seeds | Independent seeds |
| ----------------------------------- | ---------------------: | ----------------: | ----------------: |
| All products, manage Heat           |         46/48 · day 26 |    47/48 · day 27 |    63/64 · day 28 |
| Heroin/Fentanyl, manage Heat        |         22/48 · day 34 |    14/48 · day 38 |    22/64 · day 36 |
| Other products, manage Heat         |          7/48 · day 46 |    15/48 · day 50 |    16/64 · day 53 |
| Repeated premium routes, no Lie Low |         10/48 · day 36 |     4/48 · day 36 |     5/64 · day 22 |

Days are median payoff days among successful runs. The repeated premium strategy was arrested in 95.8% of matched campaigns and 93.8% of independent campaigns. The independent all-product strategy won 64/64 Casual, 63/64 Normal, 45/64 Hard, 20/64 Very Hard and 9/64 Hardcore. The new rules increase the incentive to diversify and offer safer opportunities, while experienced full-catalog profit optimization remains highly successful on Normal. The hardest presets need human playtesting, especially after further recovery or progression features.

## Banking interest comparison

On 20 December 2026, the banking sweep ran 1,920 campaigns using 32 seeds (13001–13032), three strategies (memory, basket and cautious) and four banking policies across the five approved presets. Command: `node --import ./tools/register.mjs tools/simulation/banking.mjs 32`.

The banking policies target $3,000 cash after sales, deposit excess cash up to the $5,000 weekly allowance and withdraw for collections, working capital and a full payoff. The control strategies do not use banking. All banking-policy campaigns unlocked their accounts, with a mean unlock day of 14.7.

| Difficulty | No banking | 1% weekly | 2% weekly | 3% weekly | Mean interest at 2% |
| ---------- | ---------: | --------: | --------: | --------: | ------------------: |
| Casual     |      82/96 |     83/96 |     85/96 |     87/96 |                $318 |
| Normal     |      53/96 |     58/96 |     58/96 |     60/96 |                $643 |
| Hard       |      34/96 |     36/96 |     37/96 |     38/96 |                $967 |
| Very Hard  |      23/96 |     22/96 |     23/96 |     23/96 |              $1,220 |
| Hardcore   |      11/96 |     12/96 |     12/96 |     12/96 |                $644 |

Keep 2% as the initial rate. It provides modest improvements in these strategies while preserving the difficulty ordering. This historical sample measures a specific savings policy against trading-only behavior on matched seeds. Optimal banking strategies and human win rates remain unknown. The later personal Heat comparison includes financial scrutiny. Revisit after playtesting.

## What the experiments found

| Experiment         |                                  Campaigns | Finding and source                                                                                                                                                                          |
| ------------------ | -----------------------------------------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Initial review     |                                        480 | Fifteen strategies exposed same-market arbitrage, dominant routes, excessive wealth and recovery problems. Summary from [design baseline §4](Power_Above_All_Game_Design_v2.0_Compact.pdf). |
| Early rebalance    |                                      1,472 | Twenty-three strategies on 64 seeds. Regular full-capacity traders won 64/64 with median payoff day 38.5. See the [earlier table](#historical-simulation-snapshot).                         |
| Weekly collections | 2,944 paired runs plus 320 additional runs | Fixed order pricing was already active in both versions. Collections often encouraged earlier repayments. See the [paired comparison](#weekly-collection-simulation).                       |
| Difficulty grid    |                                     32,000 | Four debts × five deadlines × 25 strategies × 64 seeds. The PDF reports the selected presets below.                                                                                         |

These experiments used different pricing and collection rules. Compare policies within the same experiment. The 640 round-trip checks below were price comparisons, not additional full campaigns.

## Difficulty grid

Source: [design baseline §4](Power_Above_All_Game_Design_v2.0_Compact.pdf). The three columns describe scripted groups. Everyday contains six reasonably capable strategies. Expert uses remembered prices. Recovery includes deliberately poor early trades and paying all starting cash toward debt. The PDF does not give a complete mode-to-group mapping. These figures are historical summaries, not human success probabilities.

| Approved preset |    Debt | Days | Everyday | Expert | Recovery |
| --------------- | ------: | ---: | -------: | -----: | -------: |
| Casual          | $10,000 |   75 |     100% |   100% |     100% |
| Normal          | $15,000 |   60 |      87% |   100% |      95% |
| Hard            | $20,000 |   60 |      54% |    94% |      73% |
| Very Hard       | $25,000 |   60 |      31% |    78% |      33% |
| Hardcore        | $25,000 |   45 |      12% |    40% |       9% |

The browser default at the time was $15,000 over 90 days. New Game now defaults to 60 days for the same debt. At $20,000 over 75 days the alternative yielded 67% Everyday, 98% Expert and 91% Recovery. Diversified strategies went from 17% without regular extra payments to 80% with them. At $25,000 over 30 days even Expert reached only 5.5%.

## Reproducing the grid

The current [runner](../tools/simulation/run.mjs) uses the [strategy list](../tools/simulation/strategies.mjs) and domain engine. See [architecture](architecture.md#balance-research) for collection policies and command details.

- Full grid command `npm run simulate`. Debts are $10k, $15k, $20k and $25k. Deadlines are 30, 45, 60, 75 and 90. Default seeds are 13001–13064.
- One comparison command `npm run simulate -- 64 20000 75`. The first argument is seeds per strategy. Default collection policy is review.
- Reports in `.tmp/simulation` can be overwritten. Preserve the relevant CSVs with their revision, command, policy and grouping before a subsequent run. The current runner cannot establish an exact historical result without the original rules and grouping.
- For future comparisons record the date, revision, changed rule, seeds, strategy definitions, denominator, win rate, payoff distribution among wins, misses, defeat reasons and interpretation. Use identical seeds for paired comparisons, then check independent seeds separately.

## Archived campaign tables

The following two studies retain the original assumptions and numerical tables from the Survival balance notes.

## Weekly collection simulation

The baseline is commit `cdb60c7`, which already includes fixed order pricing and lighter pressure for small orders. Each policy ran against seeds 13001 through 13064 in both versions, for 2,944 campaigns. The same store actions handled travel, trading, daily interest and repayments. Players sold on arrival, including on collection days. They paid the shortfall if possible, used their one extension when short, then accepted any unavoidable penalties. They reserved fares but did not change buying decisions in response to warnings.

Regular payers put cash above $3,000 toward debt each morning. Others waited to clear the loan in one payment apart from required installments. The two day 90 policies deliberately kept the balance outstanding until the deadline. Zero cash means all $3,000 went toward debt on day one. Most strategies visited all nine markets before using the latest remembered prices, even if stale.

Wins are out of 64. Days are medians among wins only. Visits include repeat collections after an extension. The last column counts campaigns that ended on the fifth miss. These are scripted strategies, so the results do not estimate human win rates.

| Strategy                                | Prior wins | Weekly wins | Prior day | Weekly day | Mean visits | Fifth-miss losses |
| --------------------------------------- | ---------: | ----------: | --------: | ---------: | ----------: | ----------------: |
| Full capacity, remembered prices        |         64 |          64 |        25 |         25 |         3.4 |                 0 |
| Full capacity, regular repayments       |         64 |          64 |        27 |         27 |         1.0 |                 0 |
| Diversified                             |         54 |          56 |      51.5 |       50.5 |         7.4 |                 0 |
| Diversified, regular repayments         |         64 |          64 |      42.5 |         42 |         1.0 |                 0 |
| 20g limit                               |         53 |          58 |        45 |       45.5 |         7.2 |                 0 |
| 20g limit, regular repayments           |         64 |          64 |      40.5 |       40.5 |         1.0 |                 0 |
| 10g limit                               |          5 |           5 |        73 |         62 |        11.7 |                 0 |
| 10g limit, regular repayments           |         28 |          28 |        72 |         72 |         1.3 |                 0 |
| 2g limit                                |          0 |           0 |         - |          - |        12.2 |                 0 |
| Bronx and Harlem, remembered prices     |         39 |          43 |        30 |         32 |         7.5 |                 0 |
| Fixed two-market route                  |          3 |           3 |        30 |         30 |        12.0 |                 8 |
| Fixed low-cost route                    |          0 |           0 |         - |          - |        11.8 |                52 |
| Three poor trades                       |         64 |          64 |      31.5 |         32 |         4.4 |                 0 |
| Three poor trades, regular repayments   |         64 |          64 |        33 |       33.5 |         1.8 |                 0 |
| Zero cash                               |         64 |          64 |      41.5 |       44.5 |         5.0 |                 0 |
| Zero cash, regular repayments           |         64 |          64 |      43.5 |         46 |         2.6 |                 0 |
| $100 left                               |         64 |          64 |        41 |       43.5 |         5.0 |                 0 |
| $100 left, two markets                  |         41 |          43 |        47 |         46 |         7.2 |                 0 |
| Skip 30 days                            |         60 |          61 |      68.5 |         69 |         9.5 |                 0 |
| Skip 30 days, regular repayments        |         63 |          63 |        69 |         70 |         5.7 |                 0 |
| Random 10g trades                       |          0 |           0 |         - |          - |        10.4 |                64 |
| Day 90 payoff                           |         64 |          64 |        90 |         90 |        12.0 |                 0 |
| Day 90 payoff, random encounter choices |         64 |          64 |        90 |         90 |        12.0 |                 0 |

### Additional scenarios

- **Payment before selling** ran on the full-capacity, diversified, regular full-capacity and zero-cash policies for another 256 campaigns. Of the 64 zero-cash starts, 63 missed at least one collection. Selling before settling brought this down to zero. All 64 still cleared the debt under either policy.
- **Refusing every collection** ran on 64 full-capacity campaigns. Of these, 49 repaid the entire balance before a fifth miss and 15 lost on day 35. This policy still permits paying off the entire debt between collections.

Weekly collections reward cash planning and can save interest. They leave the strongest route strategies largely unchanged. The earlier market changes already brought the two-neighborhood strategy back to 39 wins out of 64 before weekly payments. Revisit trade margins and the cost of deliberately skipping early collections separately if stronger pressure is desired.

## Historical simulation snapshot

These figures predate the change from per-gram pricing to fixed order quotes.

23 policies across seeds 13001 through 13064 produced 1,472 campaigns. The first 32 seeds overlap the earlier review. The game store handled trades, time, travel, encounters and repayment. A fresh game was used for each run. Players sold on arrival, reserved fare before buying and took available emergency jobs. They used visible quotes, including stale observations, without future information. Most visited all nine markets before trading. The two-stop strategies stayed in the Bronx and Harlem.

Regular repayments devote cash above $3,000 to debt each morning. Other strategies wait until they can repay in full, except the two deadline runs. Diversified orders divide capacity among up to three products. The three early poor trades deliberately reverse a historically favorable route. The zero-cash case pays the full starting cash toward debt on day one.

| Approach                                | Wins out of 64 | Median payoff day among wins |
| --------------------------------------- | -------------: | ---------------------------: |
| Full capacity, regular repayments       |             64 |                         38.5 |
| Diversified, regular repayments         |             59 |                           55 |
| 20g limit, regular repayments           |             59 |                           54 |
| 10g limit, regular repayments           |             11 |                           66 |
| Full capacity                           |             50 |                         42.5 |
| Diversified                             |             25 |                           62 |
| 20g limit                               |             19 |                           48 |
| 10g limit                               |              0 |                            - |
| 2g limit                                |              0 |                            - |
| Two markets, remembered prices          |              4 |                         33.5 |
| Fixed two-market route                  |              0 |                            - |
| Fixed low-cost route                    |              0 |                            - |
| Three poor trades                       |             43 |                           49 |
| Three poor trades, regular repayments   |             64 |                         46.0 |
| Zero cash                               |             43 |                           55 |
| Zero cash, regular repayments           |             63 |                           55 |
| $100 left                               |             49 |                           58 |
| $100 left, two markets                  |              3 |                           32 |
| Skip 30 days                            |             18 |                         80.5 |
| Skip 30 days, regular repayments        |             34 |                         76.5 |
| Random 10g trades                       |              0 |                            - |
| Wait to repay until day 90              |             43 |                           90 |
| Same deadline, random encounter choices |             42 |                         90.0 |

Across 640 product and seed combinations, same-day round trips produced identical losses for a single order, purchases split into 7g chunks and sales split into 7g chunks.

The 64 deadline runs with consistent encounter choices had median cash of $15,459 on day 30, $28,380 on day 60 and $41,056 on day 90 before payment. Median cash with random encounter decisions was $40,844 on day 90. Both groups saw a median of 17 encounters and eight distinct types. Median destinations in the last 30 trips rose from five to six on the original 32 seeds.

These are results for scripted strategies. They do not measure human skill or enjoyment. The strongest policies reached the desired expert and experienced windows of days 30 to 45 and 45 to 65. The original targets for average and struggling players were days 60 to 80 and 80 to 90. Check those with human play, especially whether the interest savings from partial payments are clear. A strict 10g limit is still punishing, and the financial impact of encounters remains modest.
