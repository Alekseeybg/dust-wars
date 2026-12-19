# Known issues and release risks

Reviewed 19 December 2026 against the browser source. These are source findings and review items. Severity indicates potential impact. No new runtime failure is claimed without reproduction evidence.

## Open items

| ID   | Priority and status           | Evidence and consequence                                                                                                                                                                              | Completion criterion                                                                                                                            |
| ---- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| KI01 | High · Confirmed release risk | [MainLayout](../src/layouts/MainLayout.vue) renders the [Debug panel](../src/components/DebugPanel.vue) in the sidebar without a development guard. It can grant real campaign cash and reset a save. | Provide a normal new-run flow and restrict cheat controls to development builds. Verify production has no debug actions.                        |
| KI02 | High · Confirmed limitation   | [Browser storage](../src/services/gameStorage.ts) catches write failures and logs a warning. A player can keep playing without knowing their progress was not saved.                                  | Provide a localized failure indication and a recovery path. Verify with storage disabled or quota exhausted in a disposable profile.            |
| KI03 | High · Needs reproduction     | [Save restoration](../src/services/campaignSave.ts) validates version and selected fields, then trusts nested campaign values. A failed load can fall back to a fresh campaign.                       | Check malformed version 3 and 4 fixtures, invalid rules and absent nested fields. Preserve recoverable data before allowing a replacement save. |
| KI04 | Medium · Release check        | [History routing](../src/router/routes.ts) needs an application fallback. Production hosting is undecided.                                                                                            | Direct navigation and refresh on /market and /map work on the chosen host. Development-only territory routes stay out of production.            |
| KI05 | Medium · Balance review       | The [historical weekly comparison](SIMULATION_RESULTS.md#weekly-collection-simulation) shows full-capacity policies repaying quickly while fixed low-cost routes fail.                                | Compare the intended presets with humans and fresh seeds before changing margins. Record failure causes and strategy diversity.                 |

## Historical findings rechecked

- Same-day round-trip exploit — opening quote limits and the spread are in [pricing](../src/domain/pricing.ts). See historical simulation evidence before changing either.
- Invalid trade quantities — [trade preparation](../src/domain/trading.ts) now rejects non-positive, fractional and unsafe quantities.
- Run completion and placeholder travel — [the engine](../src/domain/engine.ts) enforces deadline and collection outcomes. The [travel screen](../src/pages/map/index.vue) is playable.
- The [older refactor](refactor-review.md) and [UI review](ui-review.md) are snapshots. Reproduce remaining claims before treating them as current defects.

## Deliberate behavior and planned work

- Spending the fare while carrying cargo is an intended liquidity risk. See [PT02](PLAYTESTING.md#observations-from-development-play).
- A price-history point records a changed observation. Multiple entries on the same day are possible.
- Older imported log lines can remain English when the locale changes. New structured entries translate.
- Difficulty selection, banking, profile and full Building management belong on the [roadmap](../ROADMAP.md).

## Triage

Give each new finding a stable ID. Record build, device, language, preconditions, shortest reproduction, expected and actual behavior, severity and evidence. Separate reported, reproduced, fixed and verified states. When closing an issue, record the change and how it was checked.
