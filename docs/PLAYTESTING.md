# Human playtesting

Use this notebook for observed player behavior and feedback. Keep automated campaign outcomes in [simulation results](SIMULATION_RESULTS.md) and reproducible defects in [known issues](KNOWN_ISSUES.md).

## Observations from development play

These are individual reports from the project owner. They have no recorded seed or exact build. They establish what a player experienced, without estimating how common it is.

| ID   | Observation                                                                                                                                                                                            | Response                                                                                   | What to watch next                                                                    |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| PT01 | A player remembered ordering 20 g at about $14. Cargo showed 6 g at $15 and 14 g at $16. The split looked like an overcharge.                                                                          | Orders now use one quoted price. The next order reflects pressure.                         | Can a player reconcile the receipt, cash change and cargo without help?               |
| PT02 | After a large repayment the player spent $196 of $200 on Hash and had $4 left for travel. The player explicitly described this as a funny mistake.                                                     | Kept the consequence. No protected travel reserve.                                         | Can players identify selling locally or waiting as recovery options?                  |
| PT03 | Comparing ten products manually was tedious. Exact profit advice also risked making trading too easy.                                                                                                  | Added optional Check All with local profit bands.                                          | Do players still weigh destination, age of information and travel cost?               |
| PT04 | A first-time visit could be missed in the log. Small notifications were hard to notice.                                                                                                                | First visits now have an illustrated recap. Return trips use a notice.                     | Can a player explain what was revealed and what was visited?                          |
| PT05 | Some text was too small at 2560 × 1440. Several Bulgarian map labels needed grammatical corrections.                                                                                                   | Typography and translation passes completed.                                               | Check the longest location names, prices, filters and full dialogs in both languages. |
| PT06 | A complete Normal run felt too easy. The player paid off the loan on day 45 by trading mainly Heroin and Fentanyl between a few profitable neighborhoods. Prices felt stable and Heat rarely mattered. | Investigate repeated high-value routes, product-specific risk and market refresh behavior. | Can a similarly simple route remain profitable and safe on repeat runs?               |

### PT06 — Complete Normal playthrough, 20 December 2026

The project owner completed a manual Normal campaign ($15,000 debt, 60-day deadline) on day 45. The screenshot records 45 trades, $377 cash, $85 in the bank, no remaining cargo or debt, and Heat 1/10. The player reported using Lie Low once to test the mechanic rather than out of necessity. Their strategy was to identify the two most expensive products and repeatedly travel between a few profitable neighborhoods. They felt the run could be optimized further and the price changes were too infrequent to challenge the strategy. Seed, precise routes, peak Heat and debug use were not recorded. The [subsequent balance pass](SIMULATION_RESULTS.md#implemented-market-risk-balance) changed the market refresh schedule, risk by product and supply recovery. Compare the next manual run before attempting further balance changes.

### PT07 — Agent-assisted Normal playthrough, 21 December 2026

One fresh Normal campaign in an isolated Chrome session on the existing local
development server, English, desktop viewport, seed `2587745802`. Normal UI
controls performed all gameplay actions; repetitive steps were driven by an agent
using visible market prices, map memories and available buttons. No debug cash,
save edits or future prices were used. This is a browser gameplay observation,
not a human enjoyment assessment. Reduced motion was enabled after an initial
exploratory trade in a separate disposable campaign.

| Checkpoint          | Observation                                                                                                                                                                                              |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Opening exploration | All nine districts discovered by day 9 for approximately $285 in fares. A separate blind purchase of 15g Fentanyl in the earlier campaign lost $195 on sale in Harlem.                                   |
| First collection    | All six scheduled collections paid; zero misses. The first due was $100.                                                                                                                                 |
| Banking             | Unlocked day 13, deposited $500 on day 14, earned $39 interest through day 41.                                                                                                                           |
| Risk and recovery   | Peak Heat 8, three rests before payoff, ten encounters, zero police stops or arrests in this particular seed. Health remained 50/50.                                                                     |
| Debt cleared        | Day 44, $2,278 cash, $539 bank, $0 debt, 64 trades, $24,285 cumulative net trading profit, reputation 86, trading experience 31/35.                                                                      |
| Chapter goals       | 12 of 20 completed at repayment. Missing catalog (9/10), paid rumor, $25,000 savings, $50,000 wealth, maximum rank and skill, final vendor and heavy cargo kit.                                          |
| Continued trading   | Reviewed remaining goals, rested on day 44 to reduce Heat to 3 by day 45, travelled to Harlem, bought the 50g bag for $1,164 after discount and equipped it on day 46. Capacity updated from 40g to 50g. |

The route picker repeatedly selected Manhattan and Brooklyn (five trips each
direction), particularly Coke and Fentanyl. All products were considered based on
last known prices and estimated profit including fare. Long Island and cheaper
goods provided return trips, but a large share of volume remained high-value
products. Most weeks the collection was affordable immediately. Repeated map
comparisons and full-cargo purchases were effective but required many UI actions.
No human difficulty or enjoyment conclusions are drawn from this one seed.

The [simulation baseline](SIMULATION_RESULTS.md#complete-chapter-i-baseline--21-december-2026)
adds breadth across difficulties; full goal completion was simulated rather than
played through to 100% in the browser in this session.

### PT08 — Agent-assisted rebalance playthrough, 22 December 2026

One fresh Normal campaign, seed `2658383023`, using the actual browser controls in a disposable desktop Chrome session with reduced motion. All nine districts were revealed, and the trading policy compared remembered prices and fares. No debug cash, future prices or save changes were used during this run. The player paid five scheduled collections, covered the sixth week in full at repayment, cooled twice, and cleared the loan on day 37 with 52 trades, $2,198 cash, no savings or cargo, 50/50 health, Heat 8 and reputation 73. Nine of twenty goals were completed. The result screen and Profile showed the revised financial thresholds and the paid rumor and Manhattan vendor hints.

A separate staged disposable campaign began day 61 with debt and cash at zero, no cargo or savings and 8/50 health. Rest advanced to day 62 and restored health to 13; the street job then became available. Working advanced to day 63, increased cash to $100, and reduced health to 10. Buying 1 g of Weed for $21 and traveling to Harlem for $20 succeeded, leaving $59 on day 64. The earlier unpaid deadline did not block recovery. Bulgarian market copy was also inspected at 390 × 844; the document width matched the viewport. The previously documented ResizeObserver warning recurred during Chrome navigation, but the actions completed. This is agent-assisted interaction evidence, and owner enjoyment and balance feedback are still needed.

### PT09 — Agent-assisted tutorial walkthrough, 23 December 2026

Completed the full guided tutorial in disposable Normal and Hardcore campaigns using the browser controls. Buying 10 g of Opium cost $300 in the Bronx, and selling it in Harlem earned $900, for $580 after the $20 fare. The second trip cost $25 and produced the Lost Wallet encounter on day 3. Both encounter choices were exercised across the two campaigns. Finishing restored unrestricted gameplay at the original selected difficulty. The cargo step, selected destination and resolved encounter survived page reload. Attempting to load Profile directly during the first step returned to the tutorial market. Skipping with cargo and during travel preserved committed progress, and disabling the tutorial started the normal seeded market with ordinary available actions. English and Bulgarian were inspected on desktop and at 390 × 844, with static arrows under reduced motion. A further Normal walkthrough completed in Bulgarian in the production build. The existing ResizeObserver diagnostic recurred during development viewport changes. First-time player comprehension and actual tutorial duration still need owner or human feedback.

## Next session — Survival

Start a fresh campaign in an isolated browser profile. Capture the build, rules, language and viewport. Keep the existing save safe. Do not use debug cash for balance observations. Label any deliberately staged scenario separately.

1. Observe the first-time tutorial without coaching. After completion, ask the player to describe the objective, next collection and available destinations. Record any confusing arrow, instruction or required action.
2. Observe one purchase, a first visit, a partial sale and a return trip. Ask which prices the player trusts and why.
3. At the first collection, record whether the player noticed weekly credit, understood the effect of selling first and could predict tomorrow's interest.
4. After discovery, record which routes get repeated and why. Note repeated encounters the player welcomes or dismisses immediately.
5. For a separate recovery session, invite a risky purchase or early overpayment. Record the first available recovery action and days until trading resumes.
6. At repayment or defeat, ask where the run became easier, whether the ending felt fair and what the player would change on a second run.

Compare first-time and returning players separately. Record the chosen preset. Do not combine 90-day legacy runs with 60-day Normal. Ask about readability, challenge and enjoyment independently.

For banking, record the unlock day, first deposit amount, how much working cash the player retains, any withdrawals for debt collection and whether the allowance and interest date were understood. Compare whether protected savings encourage useful planning or delaying repayment.

For personal Heat, ask the player to predict the exposure from a partial order and a full cargo round trip. Observe whether they discover the Heat details, notice the police odds before traveling and understand the time cost of Lie Low. Record days spent cooling, confiscations, arrests, missed payments and whether the player recovers. At banking settlement, ask whether the review warning and the resulting Heat change are understood. Explore staged arrests near collections and the deadline separately from ordinary play.

## Session record

Copy this table for each session. Leave unknown fields explicitly unknown.

| Field                                            | Record |
| ------------------------------------------------ | ------ |
| ID, date, build and seed if available            |        |
| Experience, language, viewport and input         |        |
| Starting rules and any staged changes            |        |
| Day and action observed                          |        |
| Player expectation and actual outcome            |        |
| Payoff or defeat day, misses and recovery        |        |
| Enjoyment, frustration and perceived progression |        |
| Follow-up, owner decision or linked issue        |        |

Record the player's words separately from interpretation. Do not include personal data or raw saves in public notes.
