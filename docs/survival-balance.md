# Survival balance

Use the [economy reference](GAME_ECONOMY.md) for formulas, [decisions](DECISIONS.md) for alternatives and [simulation results](SIMULATION_RESULTS.md) for historical evidence. The [roadmap](../ROADMAP.md) distinguishes current defaults from planned difficulty presets.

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
- The current supply model gives light orders room while discouraging repeated bulk deliveries. Three full 40 g deliveries two days apart raise the price divisor to about 1.13, lowering the local spot by roughly 12% if other conditions hold.
- Fixed order quotes made receipts understandable. Preserve the opening-price bounds and spread when adjusting supply recovery.
- More frequent outer-market stories help offset longer fares. Test fare and opportunity changes together.
- Weekly payments can reduce interest enough to offset added cash pressure. Compare voluntary payers, players who wait, and deliberate misses separately.

## Weekly collection simulation

The complete [weekly comparison and additional scenarios](SIMULATION_RESULTS.md#weekly-collection-simulation) are archived with their original assumptions.

## Historical simulation snapshot

The [earlier rebalance table](SIMULATION_RESULTS.md#historical-simulation-snapshot) predates fixed order quotes. See the [difficulty grid](SIMULATION_RESULTS.md#difficulty-grid) for the later preset study.
