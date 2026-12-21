# Survival balance

Use the [economy reference](GAME_ECONOMY.md) for formulas, [decisions](DECISIONS.md) for alternatives and [simulation results](SIMULATION_RESULTS.md) for historical evidence. The [roadmap](../ROADMAP.md) lists the five playable presets and the default.

## Balance goals

| Question                     | What to compare                                                                | Warning sign                                                                |
| ---------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| Can a capable player repay?  | Wins and payoff days by preset, partial payments and completion method         | One strategy always clears early or viable play requires a single route.    |
| Is the city worth exploring? | Destinations after discovery, use of old observations and reactions to stories | Players shuttle between two districts regardless of local changes.          |
| Can a player recover?        | Zero-cash and bad-trade starts, time to resume trading, payment misses         | Selling inventory and emergency jobs leave no feasible next action.         |
| Does volume matter?          | 10 g, 20 g and full-capacity policies, repeated deliveries, split orders       | Small purchases feel punitive or splitting orders bypasses pressure.        |
| Are encounters worthwhile?   | Frequency, repeated choices, financial effects and player comments             | Players dismiss choices automatically or lose a viable run to one incident. |

## Decisions to revisit

The original options remain useful when comparing new balance proposals.

| System          | Selected                                       | Alternatives                                                       |
| --------------- | ---------------------------------------------- | ------------------------------------------------------------------ |
| Trade pricing   | 5% spread with volume impact                   | No spread with volume impact, or 10% spread                        |
| Local markets   | Moderate specialization and temporary swings   | Strong permanent specialties, or predominantly event-driven prices |
| Saturation      | Noticeable after two or three large deliveries | Mild pressure, or saturation after one large load                  |
| Living expenses | None                                           | Fixed $20 to $30 per day, or wealth-based costs                    |
| Bankruptcy      | Street jobs                                    | Immediate loss, emergency loans, or jobs plus loans                |

## Rules and tradeoffs

- Cargo capacity was reduced from 100 g to 40 g for new runs. Existing saves keep their inventory and capacity. Monitor how any future capacity upgrade changes the payoff curve.
- The supply model gives light orders room while discouraging repeated bulk deliveries. Product-specific pressure and recovery now make premium trades saturate faster and remain saturated longer than common products. See the [current values](GAME_ECONOMY.md#orders-and-inventory).
- Fixed order quotes made receipts understandable. Preserve the opening-price bounds and spread when adjusting supply recovery.
- More frequent outer-market stories help offset longer fares. Test fare and opportunity changes together.
- Weekly payments can reduce interest enough to offset added cash pressure. Compare voluntary payers, players who wait, and deliberate misses separately.
- The [PT06 follow-up](SIMULATION_RESULTS.md#implemented-market-risk-balance) added weighted personal Heat, faster local refreshes, and temporary shortage and surplus stories for affordable products. Compare repeated premium routes, broader product selection and recovery-focused strategies in the next playthrough.
- Health and recovery use provisional treatment costs, injury damage and one emergency treatment per campaign. Include recovery days, medical spending, critical-health work restrictions and injury defeats in the complete Chapter I balance pass. Earlier simulation results precede this system.
- Reputation uses permanent, capped points and a once-per-day profitable-sale award. Compare rank timing against equipment and skill availability, the loan deadline and the post-repayment goals when all systems are implemented.
- Four automatically improving skills affect margins, service costs, risky encounter outcomes and market intelligence. Evaluate how their progression interacts with each difficulty, vendor discounts and the goals needed for 100% completion. Historical simulations predate these skill benefits.
- Equipment adds an optional use for working capital. Compare campaigns with no equipment, early 50 g purchase, later 60 g purchase and mixed protective, communication and travel equipment across all difficulties. Track rank and vendor unlock days, time to recover purchase cost, resale for liquidity, report frequency, encounter outcomes and repayment days. Evaluate 80 g capacity in the post-repayment sandbox. The existing simulation results predate this milestone.
- Campaign goals add optional objectives before and after the debt deadline. Measure how many goals an ordinary player reaches naturally, the time from repayment to 100%, whether the banking and equipment targets create interesting choices, and whether any goal encourages repetitive activity. Revisit the goals that dominate post-repayment time after observations from complete campaigns.

## Weekly collection simulation

The complete [weekly comparison and additional scenarios](SIMULATION_RESULTS.md#weekly-collection-simulation) are archived with their original assumptions.

## Historical simulation snapshot

The [earlier rebalance table](SIMULATION_RESULTS.md#historical-simulation-snapshot) predates fixed order quotes. See the [difficulty grid](SIMULATION_RESULTS.md#difficulty-grid) for the later preset study.
