# Survival simulation results

Historical evidence consolidated 19 December 2026, with a new banking comparison on 20 December. The [economy reference](GAME_ECONOMY.md) describes the current implementation. [Human playtesting](PLAYTESTING.md) covers enjoyment and comprehension.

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

Keep 2% as the initial rate. It provides modest improvements in these strategies while preserving the difficulty ordering. This sample measures a specific savings policy against trading-only behavior on matched seeds. It does not establish optimal banking strategies or human win rates. Revisit after playtesting and before financial scrutiny is introduced.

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
