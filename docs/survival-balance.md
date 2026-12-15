# Survival balance

## Decisions to revisit

| System          | Selected                                       | Alternatives                                                       |
| --------------- | ---------------------------------------------- | ------------------------------------------------------------------ |
| Trade pricing   | 5% spread with volume impact                   | No spread with volume impact, or 10% spread                        |
| Local markets   | Moderate specialization and temporary swings   | Strong permanent specialties, or predominantly event-driven prices |
| Saturation      | Noticeable after two or three large deliveries | Mild pressure, or saturation after one large load                  |
| Living expenses | None                                           | Fixed $20 to $30 per day, or wealth-based costs                    |
| Bankruptcy      | Street jobs                                    | Immediate loss, emergency loans, or jobs plus loans                |

## Rules and tradeoffs

New campaigns start with 40g capacity, down from 100g. Existing saves keep their capacity and inventory. The $3,000 starting cash, $15,000 loan, 1% daily interest and day 90 deadline stay unchanged. A $100 job consumes a day including interest. It is available during Survival before day 90 with no cargo and less than $200. This makes a restart possible without making work alone sufficient to repay the starting loan.

Each order fills at one unit price. The day's opening price sets a floor for purchases and a ceiling for sales before the spread. This prevents either direction of same-day manipulation, including after reload. Each gram sold incurs a 5% spread rounded to whole dollars with a $1 minimum. The effective percentage is higher for inexpensive goods. The market buttons, maximum affordable quantity, FIFO costs, cargo comparisons and result screen use the same pricing logic.

Neighborhood demand deviations retain 65% of their original strength. Routine volatility bounds retain 60% of their previous width, so temporary stories matter more. The first 20g of net pressure from neutral changes the pricing multiplier by 1%. A full 40g delivery changes it by 4.6%. Each day removes 16% of the remaining imbalance. After three full deliveries spaced two days apart, the multiplier rises from neutral to about 1.13. The resulting local price falls about 12% if underlying conditions hold steady.

Travel costs $5 plus $4 per map mile, rounded to $5 and capped at $100. More frequent stories in the four outer markets give players a reason to consider the longer trips. Discovery rules and encounter odds stay unchanged. The last three resolved encounters cannot recur. Robbery and betting stakes scale with cash plus cargo cost, from $25 to $500. Checkpoint inspections cost up to 3% of cargo cost, limited by available cash.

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
