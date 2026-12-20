# Human playtesting

Use this notebook for observed player behavior and feedback. Keep automated campaign outcomes in [simulation results](SIMULATION_RESULTS.md) and reproducible defects in [known issues](KNOWN_ISSUES.md).

## Observations from development play

These are individual reports from the project owner. They have no recorded seed or exact build. They establish what a player experienced, without estimating how common it is.

| ID   | Observation                                                                                                                                        | Response                                                               | What to watch next                                                                    |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| PT01 | A player remembered ordering 20 g at about $14. Cargo showed 6 g at $15 and 14 g at $16. The split looked like an overcharge.                      | Orders now use one quoted price. The next order reflects pressure.     | Can a player reconcile the receipt, cash change and cargo without help?               |
| PT02 | After a large repayment the player spent $196 of $200 on Hash and had $4 left for travel. The player explicitly described this as a funny mistake. | Kept the consequence. No protected travel reserve.                     | Can players identify selling locally or waiting as recovery options?                  |
| PT03 | Comparing ten products manually was tedious. Exact profit advice also risked making trading too easy.                                              | Added optional Check All with local profit bands.                      | Do players still weigh destination, age of information and travel cost?               |
| PT04 | A first-time visit could be missed in the log. Small notifications were hard to notice.                                                            | First visits now have an illustrated recap. Return trips use a notice. | Can a player explain what was revealed and what was visited?                          |
| PT05 | Some text was too small at 2560 × 1440. Several Bulgarian map labels needed grammatical corrections.                                               | Typography and translation passes completed.                           | Check the longest location names, prices, filters and full dialogs in both languages. |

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
