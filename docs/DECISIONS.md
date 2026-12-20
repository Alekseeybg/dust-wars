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

- **D17 · Personal banking (implemented 20 December 2026).** Unlock permanently from day 10 with $5,000 cash. Free transfers in every neighborhood, cash-only loan repayments, $5,000 gross deposits per seven-day account period and 2% weekly interest on daily closing balances. The initial comparison supports the provisional rate. D18 implements weekly financial scrutiny.

- **D18 · Personal Heat (implemented 20 December 2026).** The initial 40 g per point rule substantially reduced Survival wins because of the time spent lying low. The first approved rules generated half a point per 40 g of combined purchases and sales, capped trade Heat at one whole point per day, passively reduced Heat by one every two elapsed days, and offered a three-point reduction for one day spent lying low. D21 updates the exposure formula by product. Targeted police stops, two-day recoverable arrests and weekly bank scrutiny use the approved probabilities and thresholds. The production engine shares its Heat policy with the simulator. The [prototype and production comparisons](SIMULATION_RESULTS.md#personal-heat-simulation) support this initial tuning. Revisit recovery time and confiscation rates after human playtesting, especially on the two hardest presets.

- **D20 · Illustrated Travel map (implemented 20 December 2026).** Use one illustrated atlas based on the project owner's concept with live district selection, discovery shading, street lights, harbor effects and route feedback. Preserve the existing domain geography and travel rules. Git revision `1267edd` retains the previous presentation, recoverable through the map artwork component, street light component and artwork outline definitions. Revisit map legibility and animation restraint after playtesting.

- **D21 · Market diversification (implemented 20 December 2026).** PT06 showed that repeating a small set of high-value routes could feel easy. Use 2–3-day market cycles with 4–6 routine product changes, stronger supply pressure and slower recovery for expensive goods, and weighted Heat per gram. Add temporary shortage and surplus stories for common and uncommon products. Preserve the approved difficulty debts and deadlines and the one-point trade Heat cap. The [production comparison](SIMULATION_RESULTS.md#implemented-market-risk-balance) favors moderate changes because stronger alternatives sharply reduced Very Hard and Hardcore wins. Revisit full-catalog optimal payoff times and human strategy variety in the next playthrough.

- **D22 · Market intelligence and Profile preview.** Show active public market headlines on the Travel map and selected destination, and retain paid directional rumors in Market News and the destination view. The map opens at the current location. Profile is a read-only illustrated preview of existing character status and run statistics, with skill, reputation and equipment details awaiting design.

- **D23 · Feature completion before the next balance pass (21 December 2026).** At the project owner's direction, finish the remaining Chapter I gameplay systems before revisiting overall balance. Define health and recovery first, then reputation, skills and equipment. Retain the current trading and Heat configuration as the starting point for the final balance pass.

- **D24 · Health and recovery (implemented 21 December 2026).** Next Day remains a direct action. Recovery opens an illustrated choice between free Lie Low (+5 health and up to −3 Heat) and Medical Treatment ($150 for up to +20 health), each consuming one day in any neighborhood. Half health increases incoming injury damage by 25% rounded up, and 20% health or below blocks physical work. Risky robbery and checkpoint choices, street jobs and missed collections can damage health. The first collapse triggers immediate emergency treatment for up to $500 cash and restores up to 15 health. A second collapse ends the run. The same saved domain state drives previews and consequences. Revisit treatment costs, injury severity and emergency recovery during the final balance pass.

- **D25 · Equipment progression (approved direction, 21 December 2026).** Unlock equipment by reputation and reserve the highest tier until the loan is repaid. Prefer gradual vendor discovery in specific neighborhoods and resale for 30–40% of the purchase price. Vendor locations, stock, upgrade prices and the exact resale rate remain proposals. Keep the starter capacity available and prevent selling equipment if the remaining capacity would be below the cargo carried.

- **D26 · Dust Wars goals (approved direction, 21 December 2026).** Add persistent, campaign-specific goals with a completion count and percentage. Present the goals in the Profile and show progress on the debt repayment results screen to encourage continued play. Reaching 100% is the separate Chapter I completion milestone. The [proposed twenty goals](GAME_DESIGN.md#campaign-goals) cover Survival and post-repayment progression. Goals and thresholds are subject to the final balance pass.

## Approved direction on hold

- **D12 · Progression.** The first Building milestone is delegated income from a useful asset and an employee. The path into Empire should depend on organizational growth. Revisit chapter boundaries after the first management loop is playable.

- **D19 · Development scope (20 December 2026).** Chapters II and III are on hold at the project owner's direction. Focus current development on Chapter I, including its planned profile, reputation, skills, recovery and equipment. Retain the broader design for future consideration.

## Open decisions

- **D13 · Engine.** Continue in the browser. The PDF proposes a later Unity evaluation. Timing, version and migration are uncommitted. Compare a representative UI, save restoration and seeded outcomes before deciding.
- **D14 · Equipment.** Capacity, protection, information and travel benefits are candidates. Compare effects on recovery, profit per day and the value of route selection before choosing.

## Recording changes

Append a stable ID, decision date when known, status, rationale, evidence, alternatives and a concrete reason to reconsider. If a choice changes, link the replacement and mark the earlier entry superseded. Preserve previous evidence.
