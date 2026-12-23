# Game economy · Survival

Browser implementation checked 22 December 2026. All prices and place-specific effects are fictional game values. See [configuration](../src/data/config.ts), [campaign rules](../src/domain/rules.ts) and [balance decisions](survival-balance.md). Implemented difficulty values live in the [roadmap](../ROADMAP.md#new-game-and-difficulty).

## Cash, debt and time

New runs start on day 1 in the Bronx with $3,000 cash, 40 g capacity, 50 health and zero heat. Normal starts with $15,000 debt due on day 60. Other presets change debt, deadline and collection amounts. Starting debt, deadline, interest and collection terms persist per campaign. Market constants are shared across runs.

Tutorial-enabled runs open with Opium at $30/g in the Bronx. The instructed first trip to Harlem sets the Opium market factor to an effective $95 before the ordinary sale quote, guaranteeing a profitable 10 g sale after the fare. Both trades use the normal pressure, spread, Heat and progression rules. The first tutorial journey suppresses arrival incidents, and the second uses the Lost Wallet encounter. The ordinary market and arrival rules resume once the tutorial is skipped or completed.

**Banking.** Starting on day 10, a player holding $5,000 cash unlocks a personal account. The deposit allowance is $5,000 for the seven-day period beginning on the actual unlock day. For example, an unlock on day 10 settles on day 17, then day 24. Withdrawals reduce the bank balance without changing gross deposits during the period. On each elapsed day add the closing bank balance × 2 / 700 to pending interest. At settlement credit the whole-dollar portion and carry the fractional remainder. Transfers and interest leave debt unchanged. The weekly financial review can raise Heat. Street jobs require combined cash and bank savings below the existing job cash limit. The rates are initial tuning values. See [banking simulations](SIMULATION_RESULTS.md#banking-interest-comparison).

- **Interest** applies once per elapsed day before the date advances. For a positive rate and outstanding balance, add the larger of $1 and the rounded balance times the daily rate. The default is 1%. A $500 repayment on day 1 leaves $14,500 owed and $145 interest at the next rollover.
- **Payments** are positive whole dollars up to the smaller of cash and debt. They reduce debt immediately. No automatic living expenses apply. Repayment and equipment purchase previews warn if liquid funds would fall below $500 with an empty hold.
- **Collections** occur every seven days strictly before the deadline. Target for week w is the preset’s first payment plus its weekly increment × (w − 1). Casual uses $100/$50, Normal $150/$75, Hard $200/$100 and Very Hard and Hardcore $250/$125. Existing saves preserve their original terms. Subtract this week's voluntary payments, floor at zero, then cap at remaining debt. No credit rolls into a later week. Normal has eight scheduled payments through day 56, totaling $3,300 before voluntary credits. Legacy 90-day campaigns with $100/$50 terms have twelve through day 84, totaling $4,500.
- **Example.** On Normal, paying $120 during week two leaves $105 due on day 14. The one available extension moves this to day 15. Week three still ends on day 21. A large voluntary repayment can satisfy the week without a visit.
- **Failure** occurs on the fifth missed payment, when ending the final day with debt, or after a second health collapse. A missed installment is already part of outstanding debt. Apply only the additional penalties below.

| Cumulative miss |   Added debt | Health cost |
| --------------- | -----------: | ----------: |
| 1               | Warning only |           0 |
| 2               |         $250 |           0 |
| 3               |         $500 |           5 |
| 4               |         $750 |          10 |
| 5               |     Run ends |           0 |

Health costs in this table are base values. Existing injury can increase damage, and a collapse may trigger emergency treatment or defeat as described below. See [debt](../src/domain/debt.ts), [collections](../src/domain/collections.ts) and [turn sequence](../src/domain/engine.ts).

## Catalog and markets

These are inputs to [district markets](../src/domain/markets.ts), not promises of a particular buy or sell price. Volatility is the raw [catalog](../src/data/drugs.ts) parameter.

| Product  | Base per gram | Volatility |
| -------- | ------------: | ---------: |
| Weed     |           $14 |        24% |
| Hash     |           $22 |        24% |
| Speed    |           $18 |      26.4% |
| Shrooms  |           $26 |      33.6% |
| Acid     |           $34 |        36% |
| Oxy      |           $54 |      38.4% |
| Opium    |           $60 |      38.4% |
| Coke     |           $90 |        42% |
| Heroin   |          $120 |        40% |
| Fentanyl |          $150 |        48% |

1. Compute the local baseline as `base × (1 + 0.65 × tier demand multiplier × (demand − 1))`. The multiplier is 1.5 for the eight less expensive products and 0.8 for Heroin and Fentanyl. Missing [demand](../src/data/cities.ts) defaults to 1. Routine factors stay within ±60% of the catalog volatility around that baseline. For example, 24% volatility gives a ±14.4% band.
2. Each neighborhood refreshes independently every 1–3 days. Select 4–6 eligible products without replacement, limited by availability. Move each by 10–20%, biased toward its baseline and clamped to its band.
3. When a refresh begins without an active story, story probability is 18%, rising to 27% for Long Island, Staten Island, Jersey Docks and Coney Island. A story lasts 1–3 days. Multiply affected factors by `1 + impact × remaining / duration`. Active products skip routine changes.
4. [Story impacts](../src/data/marketStories.ts) at full strength are dealer −32%, raid +32%, shipment −26.4%, missing supplier +28%, turf dispute +14%, festival +28.8%, counterfeit −30%, freight delay +21%, shortage +78% and surplus −45.6%. The shortage and surplus affect one common or uncommon product for 2–3 days. These apply before supply and rounding. Active headlines are visible on the map with their remaining duration.

## Orders and inventory

[Pricing](../src/domain/pricing.ts) and [trade validation](../src/domain/trading.ts) apply to the entire order. Quantities must be positive safe integers within capacity, funds and stock limits.

- Raw supply starts at 1 per product per district. Subtract 0.003 × product pressure multiplier per gram purchased and add it per gram sold, clamped to 0.55–1.65. Apply the corresponding recovery percentage to the deviation from neutral each day. Clear deviations below 0.002 after recovery.
- For pricing, the first 20 g of net pressure count at 0.0005 × the product multiplier per gram. The rest count at 0.003 × the multiplier. This first band spans orders. A 40 g sale from neutral gives a pricing divisor of 1.056 for common products and 1.105 for Heroin and Fentanyl.

| Product group       | Supply pressure multiplier | Daily recovery | Exposure per gram |
| ------------------- | -------------------------: | -------------: | ----------------: |
| Common              |                       0.8× |            25% |               0.5 |
| Uncommon            |                       0.9× |            20% |                 1 |
| Opium and Coke      |                      1.05× |            18% |               1.5 |
| Heroin and Fentanyl |                       1.5× |            16% |                 2 |

- Spot is the rounded event-adjusted factor divided by that divisor, with a $1 floor. Capture the day's reference prices on the first trade. A purchase uses the higher of spot and opening quote. A sale starts from the lower, then blends in 65% of the projected decrease at post-order supply, rounding to a whole-dollar reference. Subtract the character's selling spread (5% at level 1 through 4% at level 5), rounded to the nearest dollar with a $1 minimum deduction, then floors the unit price at $1.
- Example with an opening quote of $14 and unchanged underlying conditions. A 20 g purchase costs $280. Even if the next quote rises, immediately reselling pays at most $13 per gram, or $260. Splitting orders does not reset pressure.
- [FIFO cargo](../src/domain/cargo.ts) merges consecutive purchases of the same product at the same price, place and day. Realized profit is proceeds less the purchase cost of units removed. Travel and interest remain separate expenses.
- Full-holding hints use the absolute change against purchase cost. Zero change is even. Small is below 10%, moderate starts at 10%, big starts at 25%. Gains and losses use the same thresholds. Positive proceeds on zero-cost goods count as a big gain.
- [History](../src/domain/history.ts) retains four changed buy-price observations per product and neighborhood. The displayed signed dollar change matches the latest dollar change in the history popup, comparing the two most recent recorded prices. These include price changes from supply pressure, local market updates and opening-price rules. The change is unavailable until two prices have been recorded. The pressure indicator reflects player activity.

## Travel, incidents and recovery

[Travel](../src/domain/travel.ts) costs one day. Divide straight-line map distance by 50 and round to one decimal mile. Fare is $5 + $4 per mile, rounded to the nearest $5, capped at $100. Intermediate route markers add no fees or days.

[Base arrival odds](../src/data/encounters.ts) are Long Island 16%, Staten Island 17%, Manhattan 18%, Queens 19%, Harlem and Brooklyn 20%, Bronx 21%, Coney Island 22%, Jersey Docks 24%. Add one percentage point per two whole departure Heat points, up to +5. Targeted police incidents take precedence, so the ordinary encounter chance equals the adjusted odds multiplied by the probability of avoiding targeted police. No encounter on the deadline or on a stationary day. Exclude the last three resolved encounters and choices without sufficient viable alternatives.

## Personal Heat

The [Heat domain](../src/domain/heat.ts) limits Heat to 0–10. Add the weighted exposure for each successful purchase or sale according to the product group table. Each 80 exposure points earns one Heat, capped at one trade-generated point per day. Carry the remainder modulo 80 across days, including half-points. Existing encounter effects and weekly financial scrutiny are independent of this cap.

Regular cooling removes one Heat on days 3, 5, 7 and so on. Lie Low reduces Heat by up to three before the normal one-day rollover. Warnings occur when crossing Heat 6 or 10.

| Departure Heat | Targeted police chance | Cargo confiscation |
| -------------: | ---------------------: | -----------------: |
|            0–3 |                     0% |                  — |
|            4–5 |                     3% |                15% |
|            6–7 |                     7% |                25% |
|            8–9 |                    12% |                40% |
|             10 |           40% (arrest) |               100% |

Confiscation rounds the total grams lost up and distributes them proportionally across products, removing the oldest purchases first. An arrest adds two custody days after arrival. Apply ordinary daily rollover and any missed-collection penalties on each custody day. The deadline and missed-payment loss conditions still apply. On release, cap Heat at three.

At each bank settlement, add one Heat if gross deposits were at least $4,000 in both the current and previous seven-day periods, or the current period peak balance reached $25,000. Both triggers together add at most one point. Withdrawals cannot erase the period peak or gross deposits. See [simulation evidence](SIMULATION_RESULTS.md#personal-heat-simulation).

### Other arrival consequences

| Source                | Current effect                                                                                                                                                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Robbery or bet        | Stake is 3% of cash plus cargo purchase cost, rounded and limited to $25–$650. Calling for help adds two Heat.                                                                                                                                    |
| Checkpoint inspection | Up to 4% of cargo cost, rounded and capped at available cash.                                                                                                                                                                                     |
| Crate or merchant     | Up to 2 g of free Hash with +1 heat, or up to 3 g of Acid at 80% of the local quote rounded down, minimum $1.                                                                                                                                     |
| Rumors                | $15 base cost for directional intelligence about 3–7 products, depending on Connections.                                                                                                                                                          |
| Clinic or diner       | $30 for 6 health or $12 for 2 health. Health caps at 50.                                                                                                                                                                                          |
| Dock shift or wallet  | Shift pays $45 for 4 base health. Keeping a wallet pays up to $150 and adds heat.                                                                                                                                                                 |
| Emergency street job  | $100 for one day and 2 base health, including interest. Available before the unpaid deadline and throughout debt-free play, below $200 combined cash and savings, empty cargo, no pending encounter or due collection, and above critical health. |

The [encounter rules](../src/domain/encounters.ts) define alternate outcomes and availability. At $15,000 debt, a job adds $100 in cash while interest adds $150 to debt. It restores liquidity without paying off the loan by itself.

## Health and recovery

Health ranges from zero to the character's maximum of 50. Healthy means above 50%, Injured means above 20% through 50%, and Critical means 20% or less. When injured or critical, incoming base damage is multiplied by 1.25, rounded up, and capped at current health. Critical health blocks the dock shift and emergency street job. At Street Smarts level 1, the robbery escape has a 50% chance of 10 base damage, while the risky checkpoint choice has a 50% chance of 12 base damage. Mastery reduces both injury chances to 40%.

| Recovery            |                     Cash cost | Health restored | Time                    |
| ------------------- | ----------------------------: | --------------: | ----------------------- |
| Lie Low             |                            $0 |         Up to 5 | 1 day                   |
| Medical Treatment   | $175 base, before Negotiation |        Up to 20 | 1 day                   |
| Emergency Treatment |       Up to $500 cash on hand |        Up to 15 | Immediate, once per run |

Lie Low also reduces Heat by up to three before ordinary daily changes. Recovery cannot be used to bypass a due collection or the final unpaid day. Medical Treatment requires missing health and sufficient cash. Lie Low requires missing health or removable Heat. Both normal choices cap health at maximum. Emergency treatment charges available cash up to the cap, leaves savings intact and records a persistent notice. The next collapse ends the run. The recovery values were reviewed in the December 22 rebalance. See [health rules](../src/domain/health.ts) and [recovery commands](../src/domain/engine.ts).

## Reputation

Reputation starts at zero and is capped at 100. Earned points are permanent. Reputation awards are independent of trade quantity, holding cash and Heat. One action can qualify for several different milestones.

| Activity                                            | Points | Limit                                                     |
| --------------------------------------------------- | -----: | --------------------------------------------------------- |
| Make a profitable sale                              |      1 | Once per day                                              |
| First profitable sale in a neighborhood             |      3 | Once per neighborhood                                     |
| Discover a neighborhood                             |      2 | Once per neighborhood, excluding the starting Bronx visit |
| Complete an emergency street job or paid dock shift |      2 | Per completed job                                         |
| Meet the current weekly loan payment                |      2 | Once per collection period, including early payments      |
| Repay the loan in full                              |     10 | Once per campaign                                         |

Rank thresholds are 0, 15, 35, 60 and 100. A profitable sale must have a positive realized FIFO trading profit. A weekly payment reward requires crossing that week's remaining target, including an allowed extension. Repeating purchases, splitting profitable sales on the same day or paying additional amounts after satisfying the weekly target gives no extra points for those milestones. The highest equipment tier additionally requires repayment. See [domain reputation](../src/domain/reputation.ts) and [rank catalog](../src/data/reputation.ts). The rank thresholds and awards were retained in the December 22 rebalance.

## Skills

Each skill earns one XP per qualifying day, capped at 35. Levels 1–5 begin at 0, 5, 12, 22 and 35 XP. Awards use the actual resolved events and take effect on subsequent actions. Four skills can independently gain XP on the same day, but repeated actions cannot exceed each skill's daily cap.

| Level | Selling spread | Negotiation discount | Safe risky-escape probability | Products per rumor |
| ----: | -------------: | -------------------: | ----------------------------: | -----------------: |
|     1 |             5% |                   0% |                           50% |                  3 |
|     2 |          4.75% |                   3% |                         52.5% |                  4 |
|     3 |           4.5% |                   6% |                           55% |                  5 |
|     4 |          4.25% |                   9% |                         57.5% |                  6 |
|     5 |             4% |                  12% |                           60% |                  7 |

Trading earns XP on positive realized sales. Negotiation earns XP on paid merchant purchases, rumors, equipment purchases, clinic and diner services, medical treatment, weekly settlement or loan clearance. Discounts apply to those optional purchases and services, rounded to the nearest dollar with a $1 minimum. Loan obligations, emergency treatment and required payments retain their own rules. Street Smarts earns XP when a street encounter resolves, including safe choices, and improves the favorable alternate outcome for risky robbery and checkpoint choices. Bets and targeted police arrival odds retain their current probabilities. Connections earns XP from first visits and paid rumors or merchant purchases. Rumors retain the three base products and use seeded selection without replacement for additional products. They report relative price directions and preserve remembered remote prices. Handset requests can add products as described below. See [skill domain](../src/domain/skills.ts) and [level catalog](../src/data/skills.ts).

## Equipment economy

The [equipment design](GAME_DESIGN.md#equipment-and-cargo-upgrades) documents the item catalog and vendor requirements. Purchase price uses the existing Negotiation discount and whole-dollar rounding. Resale is the rounded discounted purchase price × 0.35. Each owned item's paid price is saved and its benefit applies only in its category's equipped slot. Cargo capacity is the greater of the saved base and the equipped tier (50, 60 or 80 g). Selling or switching equipped cargo gear requires the carried grams to fit in the resulting capacity.

Protection subtracts 2, 4 or 6 from base robbery and checkpoint escape damage, with a minimum of 1, before the injury multiplier. Travel equipment discounts the already rounded and capped fare by 20%, 35% or 50%, rounding to whole dollars with a minimum of $1. It subtracts 1, 2 or 3 percentage points from the ordinary arrival encounter chance before applying the existing police-event probability. All handsets enable one paid request per three days at the $15 base rumor price, plus 0, 1 or 2 products over the Connections skill's report count. Equipment transactions take no days, use cash and do not generate trade Heat. The December 22 rebalance reduced the 60 g bag, 80 g kit and car service prices.

## Campaign goal measurements

The [twenty goals](GAME_DESIGN.md#campaign-goals) recognize actual actions without changing prices, money, reputation or other rewards. Cumulative net trading profit is the sum of realized FIFO sale profits, including losses, with the highest recorded total used for goal progress. Trade count includes purchases and sales. The bank-balance milestone uses the highest bank balance observed, and combined wealth uses cash on hand plus bank savings. Bank transfers leave combined wealth unchanged. A completed milestone is permanent within its campaign. Historical save restoration uses structured transaction amounts and current saved values when available. The rebalance reduced the savings milestone to $12,000 and combined wealth to $25,000. Completed milestones survive migration.
