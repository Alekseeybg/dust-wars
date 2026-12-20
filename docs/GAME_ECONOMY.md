# Game economy · Survival

Browser implementation checked 20 December 2026. All prices and place-specific effects are fictional game values. See [configuration](../src/data/config.ts), [campaign rules](../src/domain/rules.ts) and [balance decisions](survival-balance.md). Implemented difficulty values live in the [roadmap](../ROADMAP.md#new-game-and-difficulty).

## Cash, debt and time

New runs start on day 1 in the Bronx with $3,000 cash, 40 g capacity, 50 health and zero heat. Normal starts with $15,000 debt due on day 60. Other presets change only debt and deadline. Starting debt, deadline, interest and collection terms persist per campaign. Market constants are shared across runs.

**Banking.** Starting on day 10, a player holding $5,000 cash unlocks a personal account. The deposit allowance is $5,000 for the seven-day period beginning on the actual unlock day. For example, an unlock on day 10 settles on day 17, then day 24. Withdrawals reduce the bank balance without changing gross deposits during the period. On each elapsed day add the closing bank balance × 2 / 700 to pending interest. At settlement credit the whole-dollar portion and carry the fractional remainder. Deposits, withdrawals and interest never change debt or Heat. Street jobs require combined cash and bank savings below the existing job cash limit. The rates are initial tuning values. See [banking simulations](SIMULATION_RESULTS.md#banking-interest-comparison).

- **Interest** applies once per elapsed day before the date advances. For a positive rate and outstanding balance, add the larger of $1 and the rounded balance times the daily rate. The default is 1%. A $500 repayment on day 1 leaves $14,500 owed and $145 interest at the next rollover.
- **Payments** are positive whole dollars up to the smaller of cash and debt. They reduce debt immediately. No automatic living expenses apply.
- **Collections** occur every seven days strictly before the deadline. Target for week w is $100 + $50 × (w − 1). Subtract this week's voluntary payments, floor at zero, then cap at remaining debt. No credit rolls into a later week. Normal has eight scheduled payments through day 56, totaling $2,200 before voluntary credits. Legacy 90-day campaigns have twelve through day 84, totaling $4,500.
- **Example.** Paying $120 during week two leaves $30 due on day 14. The one available extension moves this to day 15. Week three still ends on day 21. A large voluntary repayment can satisfy the week without a visit.
- **Failure** occurs on the fifth missed payment or when ending the final day with debt. A missed installment is already part of outstanding debt. Apply only the additional penalties below.

| Cumulative miss |   Added debt | Health cost |
| --------------- | -----------: | ----------: |
| 1               | Warning only |           0 |
| 2               |         $250 |           0 |
| 3               |         $500 |           5 |
| 4               |         $750 |          10 |
| 5               |     Run ends |           0 |

Health cannot fall below 1. See [debt](../src/domain/debt.ts), [collections](../src/domain/collections.ts) and [turn sequence](../src/domain/engine.ts).

## Catalog and markets

These are inputs to [district markets](../src/domain/markets.ts), not promises of a particular buy or sell price. Volatility is the raw [catalog](../src/data/drugs.ts) parameter.

| Product  | Base per gram | Volatility |
| -------- | ------------: | ---------: |
| Weed     |           $12 |        20% |
| Hash     |           $18 |        20% |
| Speed    |           $15 |        22% |
| Shrooms  |           $22 |        28% |
| Acid     |           $28 |        30% |
| Oxy      |           $45 |        32% |
| Opium    |           $60 |        32% |
| Coke     |           $90 |        35% |
| Heroin   |          $120 |        40% |
| Fentanyl |          $150 |        48% |

1. Compute the local baseline as `base × (1 + 0.65 × (demand − 1))`. Missing [demand](../src/data/cities.ts) defaults to 1. Routine factors stay within ±60% of the catalog volatility around that baseline. For example, 20% volatility gives a ±12% band.
2. Each neighborhood refreshes independently every 2–5 days. Select 3–6 eligible products without replacement, limited by availability. Move each by 5–10%, biased toward its baseline and clamped to its band.
3. When a refresh begins without an active story, story probability is 18%, rising to 27% for Long Island, Staten Island, Jersey Docks and Coney Island. A story lasts 1–3 days. Multiply affected factors by `1 + impact × remaining / duration`. Active products skip routine changes.
4. [Story impacts](../src/data/marketStories.ts) at full strength are dealer −32%, raid +32%, shipment −22%, missing supplier +28%, turf dispute +14%, festival +24%, counterfeit −30% and freight delay +21%. These apply before supply and rounding.

## Orders and inventory

[Pricing](../src/domain/pricing.ts) and [trade validation](../src/domain/trading.ts) apply to the entire order. Quantities must be positive safe integers within capacity, funds and stock limits.

- Raw supply starts at 1 per product per district. Subtract 0.0018 per gram purchased and add it per gram sold, clamped to 0.55–1.65. Each day retain 84% of the deviation from neutral. Clear deviations below 0.002 after recovery.
- For pricing, the first 20 g of net pressure count at 0.0005 per gram. The rest count at 0.0018. This first band spans orders. Selling 40 g from neutral gives a pricing divisor of 1.046. Buying 40 g gives 0.954.
- Spot is the rounded event-adjusted factor divided by that divisor, with a $1 floor. Capture the day's reference prices on the first trade. A purchase uses the higher of spot and opening quote. A sale starts from the lower, subtracts 5% rounded to the nearest dollar with a $1 minimum deduction, then floors the unit price at $1.
- Example with an opening quote of $14 and unchanged underlying conditions. A 20 g purchase costs $280. Even if the next quote rises, immediately reselling pays at most $13 per gram, or $260. Splitting orders does not reset pressure.
- [FIFO cargo](../src/domain/cargo.ts) merges consecutive purchases of the same product at the same price, place and day. Realized profit is proceeds less the purchase cost of units removed. Travel and interest remain separate expenses.
- Full-holding hints use the absolute change against purchase cost. Zero change is even. Small is below 10%, moderate starts at 10%, big starts at 25%. Gains and losses use the same thresholds. Positive proceeds on zero-cost goods count as a big gain.
- [History](../src/domain/history.ts) retains four changed price observations per product and neighborhood. The displayed trend percentage compares rounded spot prices from the latest two market conditions at equal supply, independent of the player's trading pressure. Select it to view recorded price history when available. The pressure indicator reflects player activity.

## Travel, incidents and recovery

[Travel](../src/domain/travel.ts) costs one day. Divide straight-line map distance by 50 and round to one decimal mile. Fare is $5 + $4 per mile, rounded to the nearest $5, capped at $100. Intermediate route markers add no fees or days.

[Base arrival odds](../src/data/encounters.ts) are Long Island 16%, Staten Island 17%, Manhattan 18%, Queens 19%, Harlem and Brooklyn 20%, Bronx 21%, Coney Island 22%, Jersey Docks 24%. Add one percentage point per two whole heat points, up to +5. No encounter on the deadline or on a stationary day. Exclude the last three resolved encounters and choices without sufficient viable alternatives.

| Source                | Current effect                                                                                                                                  |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Robbery or bet        | Stake is 2.5% of cash plus cargo purchase cost, rounded and limited to $25–$500.                                                                |
| Checkpoint inspection | Up to 3% of cargo cost, rounded and capped at available cash.                                                                                   |
| Crate or merchant     | Up to 2 g of free Hash with +1 heat, or up to 3 g of Acid at 80% of the local quote rounded down, minimum $1.                                   |
| Rumors                | $15 for directional intelligence.                                                                                                               |
| Clinic or diner       | $30 for 6 health or $12 for 2 health. Health caps at 50.                                                                                        |
| Dock shift or wallet  | Shift pays $45 for 2 health. Keeping a wallet pays up to $150 and adds heat.                                                                    |
| Emergency street job  | $100 for one day, including interest. Survival only, before the deadline, below $200 cash, empty cargo, no pending encounter or due collection. |

The [encounter rules](../src/domain/encounters.ts) define alternate outcomes and availability. At $15,000 debt, a job adds $100 in cash while interest adds $150 to debt. It restores liquidity without paying off the loan by itself.
