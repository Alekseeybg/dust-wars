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

## Next session — Survival

Start a fresh campaign in an isolated browser profile. Capture the build, rules, language and viewport. Keep the existing save safe. Do not use debug cash for balance observations. Label any deliberately staged scenario separately.

1. Ask a first-time player to describe the objective, next collection and available destinations without coaching.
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
