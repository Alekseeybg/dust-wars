# Design and engineering decisions

Reviewed 19 December 2026. This record explains why a choice was made and when to revisit it. See [current mechanics](GAME_ECONOMY.md), [simulation evidence](SIMULATION_RESULTS.md) and [delivery status](../ROADMAP.md).

## Adopted in the browser

| ID  | Choice and rationale                                                                                                                                               | Alternative and reason to revisit                                                                                                                      |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| D01 | One displayed unit price per order. A purchase should produce an understandable receipt. Opening-price limits and a spread prevent profitable immediate reversals. | Per-gram pricing split a single order into unexpected lots. Revisit volume quotes if much larger holds distort prices.                                 |
| D02 | Independent neighborhood refreshes, moderate specialization and temporary stories give a reason to compare routes.                                                 | A citywide three-day reset was predictable. Stronger permanent specialties risk a dominant loop. Revisit if travel collapses to two stops.             |
| D03 | Show remembered quotes with freshness, directional rumors and seven local profit bands. Keep exact route choice with the player.                                   | Live remote prices and exact profit recommendations reduce uncertainty. Better intelligence could become an upgrade if players find checks repetitive. |
| D04 | Start in the Bronx. Discover adjacent destinations, then allow direct trips to revealed places. Charge for distance and draw the path along links.                 | Adjacency-only travel forced repeated hops. Revisit time or cost when vehicles enter the economy.                                                      |
| D05 | Credit voluntary payments toward the current week. Ask for the shortfall, offer cargo review and one extension, then escalate misses.                              | Automatic deductions or collection before selling reduce player agency. Revisit penalties if intentionally skipping visits pays too well.              |
| D06 | A constrained street job restores cash. Leave fare management to the player.                                                                                       | Immediate bankruptcy, emergency loans and protected fare reserves change the consequences of overspending. Revisit only if genuine dead ends appear.   |
| D07 | No daily living charge. Debt interest already prices time.                                                                                                         | Fixed $20–$30 expenses or wealth-based costs remain options if late-game cash becomes trivial.                                                         |
| D08 | Keep seeded rules independent of Vue, storage, clocks and rendering. Use the same commands in browser and headless simulation.                                     | Separate simulation formulas can drift. Preserve seed sequences and rounding if porting engines.                                                       |
| D09 | Keep the graphic novel illustrations and generated logo. Layer ink, halftone and motion over a quiet charcoal interface.                                           | The earlier photographic direction and permanently bright effects competed with gameplay information. Revisit density after accessibility feedback.    |
| D10 | Keep Chapter I at neighborhood scale. The development-only Brooklyn experiment separates geometry, ownership and artwork.                                          | A citywide territorial overlay adds complexity before management exists. Revisit once Chapter II defines the decisions on that map.                    |

## Campaign decisions implemented 20 December 2026

- **D11 · Difficulty.** The five [presets](../ROADMAP.md#new-game-and-difficulty) were chosen after comparing debt and deadline combinations. Normal starts at $15,000 over 60 days. Legacy campaigns keep their deadlines. Keep the $20,000 / 75-day alternative for comparison if regular repayments matter too heavily. The $25,000 / 30-day challenge is optional and unapproved.

- **D15 · New Game.** Use an explicit Continue menu at the root and resume valid gameplay links on refresh. One local save keeps the choice simple. Require confirmation and a successful write before replacing it, including after defeat. Revisit multiple slots if players need parallel campaigns.
- **D16 · Delivery.** Use local font subsets and WebP derivatives of the original illustrations. In local Chrome the Market payload fell from about 6 MB to 1.7 MB. Keep the sources for future crops and review fine grain at full map zoom when re-encoding.

- **D17 · Personal banking (implemented 20 December 2026).** Unlock permanently from day 10 with $5,000 cash. Free transfers in every neighborhood, cash-only loan repayments, $5,000 gross deposits per seven-day account period and 2% weekly interest on daily closing balances. The initial comparison supports the provisional rate. Consider financial scrutiny when large balances or frequent deposits become significant in actual play. No banking-related Heat increase has been introduced.

## Approved direction awaiting implementation

- **D12 · Progression.** The first Building milestone is delegated income from a useful asset and an employee. The path into Empire should depend on organizational growth. Revisit chapter boundaries after the first management loop is playable.

## Open decisions

- **D13 · Engine.** Continue in the browser. The PDF proposes a later Unity evaluation. Timing, version and migration are uncommitted. Compare a representative UI, save restoration and seeded outcomes before deciding.
- **D14 · Equipment.** Capacity, protection, information and travel benefits are candidates. Compare effects on recovery, profit per day and the value of route selection before choosing.

## Recording changes

Append a stable ID, decision date when known, status, rationale, evidence, alternatives and a concrete reason to reconsider. If a choice changes, link the replacement and mark the earlier entry superseded. Preserve previous evidence.
