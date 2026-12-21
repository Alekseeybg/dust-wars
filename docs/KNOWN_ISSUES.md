# Known issues and release risks

Reviewed 20 December 2026 against the browser source. These are source findings and review items. Severity indicates potential impact. No new runtime failure is claimed without reproduction evidence.

## Current status

| ID   | Priority and status     | Evidence and consequence                                                                                                                                                         | Completion criterion                                                                                                                 |
| ---- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| KI01 | Resolved                | Debug remains development-only. [New Game](../src/pages/CampaignMenu.vue) is available in production.                                                                            | Keep direct gameplay links guarded.                                                                                                  |
| KI02 | Mitigated               | [Browser storage](../src/services/gameStorage.ts) reports write failures. Chrome inspection with a simulated quota failure confirmed Retry saved the pending purchase.           | Check device-specific restrictions and actual quota exhaustion before release.                                                       |
| KI03 | Mitigated               | [Save restoration](../src/services/campaignSave.ts) checks rules, campaign fields and nested data. Damaged saves offer a backup. Legacy 90-day terms survived Chrome inspection. | Review additional historical saves and malformed event payloads.                                                                     |
| KI06 | Low · Compatibility     | A second gameplay tab was blocked in Chrome. Without Web Locks, two exactly simultaneous writes can race.                                                                        | Keep one active gameplay tab. Review on target browsers.                                                                             |
| KI04 | Medium · Release check  | [History routing](../src/router/routes.ts) needs an application fallback. Production hosting is undecided.                                                                       | Direct navigation and refresh on /market and /map work on the chosen host. Development-only territory routes stay out of production. |
| KI05 | Medium · Balance review | The [historical weekly comparison](SIMULATION_RESULTS.md#weekly-collection-simulation) shows full-capacity policies repaying quickly while fixed low-cost routes fail.           | Compare the intended presets with humans and fresh seeds before changing margins. Record failure causes and strategy diversity.      |

## Historical findings rechecked

- Invalid trade input previously allowed a displayed zero to execute a one-unit purchase. Chrome inspection confirmed that zero, empty, fractional and excessive entries disable the action and suppress the quote until corrected.

- Same-day round-trip exploit — opening quote limits and the spread are in [pricing](../src/domain/pricing.ts). See historical simulation evidence before changing either.
- Invalid trade quantities — [trade preparation](../src/domain/trading.ts) now rejects non-positive, fractional and unsafe quantities.
- Run completion and placeholder travel — [the engine](../src/domain/engine.ts) enforces deadline and collection outcomes. The [travel screen](../src/pages/map/index.vue) is playable.
- The [older refactor](refactor-review.md) and [UI review](ui-review.md) are snapshots. Reproduce remaining claims before treating them as current defects.

## Deliberate behavior and planned work

- Spending the fare while carrying cargo is an intended liquidity risk. See [PT02](PLAYTESTING.md#observations-from-development-play).
- A price-history point records a changed observation. Multiple entries on the same day are possible.
- Older imported log lines can remain English when the locale changes. New structured entries translate.
- Legacy text-only save history can establish the number of recognizable trade entries. Goal migration recovers further progress when saved state or structured events provide evidence. Players can complete otherwise unreconstructable milestones in continued play.
- Broader contact unlocks, organizational Heat and full Building management belong on the [roadmap](../ROADMAP.md). Health, recovery, reputation, skills and equipment use provisional values pending the final Chapter I balance pass.
- Personal Heat is simulation-balanced. Human playtesting should examine the relative win-rate reduction at Very Hard and Hardcore, the clarity of partial exposure, and recovery after arrest.
- PT06 exposed a balance concern on Normal. The subsequent balance pass added weighted exposure, product-specific pressure and recovery, more frequent refreshes and lower-priced shortage/surplus stories. The full-catalog optimized strategy still wins frequently in simulations, while premium-only and repeated premium strategies lose more often. Revisit the balance after a fresh human playthrough.

## Triage

Give each new finding a stable ID. Record build, device, language, preconditions, shortest reproduction, expected and actual behavior, severity and evidence. Separate reported, reproduced, fixed and verified states. When closing an issue, record the change and how it was checked.
