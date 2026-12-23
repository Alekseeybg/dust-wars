# Dust Wars campaign architecture

## Where changes belong

| Responsibility                                                  | Location                                            |
| --------------------------------------------------------------- | --------------------------------------------------- |
| New campaign, initial district observations and market refresh  | src/domain/game.ts                                  |
| Commands, ordering of a day, forced decisions and phase changes | src/domain/engine.ts                                |
| Pricing, inventory, debt, collections, encounters and routes    | Individual modules in src/domain                    |
| Heat exposure, cooling, scrutiny, police risk and confiscation  | src/domain/heat.ts                                  |
| Health condition, damage and emergency treatment                | src/domain/health.ts                                |
| Reputation earnings, ranks and migration                        | src/domain/reputation.ts and src/data/reputation.ts |
| Skill experience, effects and level catalog                     | src/domain/skills.ts and src/data/skills.ts         |
| Equipment catalog, vendor gates, inventory, slots and resale    | src/data/equipment.ts and src/domain/equipment.ts   |
| Directional rumors and paid handset requests                    | src/domain/rumors.ts                                |
| Campaign goals, milestone definitions and progress              | src/data/goals.ts and src/domain/goals.ts           |
| Campaign rules and event payloads                               | src/domain/rules.ts and src/domain/events.ts        |
| Balance defaults and static catalogs                            | src/data                                            |
| Converting event data to translated, styled text                | src/presentation                                    |
| Vue bindings, save calls and transient dialogs                  | src/stores/game.ts                                  |
| Browser storage and save upgrades                               | src/services/gameStorage.ts and campaignSave.ts     |
| Artwork positions, district outlines and zoom                   | src/pages/map                                       |
| Strategy decisions and balance reports                          | tools/simulation                                    |

## Running the engine

The browser entry keeps a dark loading screen in the HTML until Vue and the
initial route are ready. Its percentage counts four completed milestones (HTML,
game modules, campaign initialization and first route render), and shows the
number of received resource requests while modules load. Development explicitly
prebundles the SPA's five browser dependencies without waiting for Vite's initial
dependency crawl. Update the list in `quasar.config.ts` when introducing a browser
dependency that needs prebundling. Vite's watcher excludes `.tmp` and `dist`.
The scratch directory can contain tens of thousands of browser profile files
and generated previews, which otherwise make Windows cold starts take tens of
seconds while registering file watchers. In the measured regression, roughly
40,000 scratch files cost about 32 seconds of watcher setup before the exclusion,
compared with less than 0.1 seconds afterward. Gameplay screens, save problem
dialogs and campaign replacement confirmations load on demand. Quasar's
precompiled CSS is used with the existing palette defined as CSS custom
properties in `src/css/quasar-overrides.scss`, avoiding a full framework Sass
compile at startup.

Create a plain TypeScript state and pass it to the same commands the browser uses.

```ts
import { createGame } from 'domain/game';
import { trade, travel } from 'domain/engine';

const state = createGame(13001, { startingDebt: 15000, deadline: 60 });
const purchase = trade(state, 'buy', 'weed', 20);
if (purchase.ok) travel(state, 'harlem');
```

Commands mutate the supplied state synchronously. Read-only queries such as planTravel and tradeQuote provide previews. A preview is not permission to skip command validation. Resolve a pending encounter before a collection. During a collection the player can review cargo, pay, extend when eligible or accept a miss. Review allows trading but does not permit time to pass.

Travel deducts the fare and sets the destination before the daily update, preserving departure Heat for incident odds. The update applies interest, advances the day, clears the order price snapshot, processes Heat cooling, bank settlements and collection reminders, and updates markets. Arrival records the trip, checks targeted police risk and rolls an ordinary encounter only if no targeted incident occurs. Normal waiting, Lie Low, emergency work and each custody day use the same update without an arrival roll. Custody automatically misses a due collection and stops upon defeat. The store resolves the custody days in one saved action. Heat policy alternatives use the same domain functions in the simulator.

Campaign rules are copied and frozen on creation and load. Debt, deadline, interest and collection terms travel with the save. Other economy constants are shared across campaigns. The [difficulty data](../src/data/difficulties.ts) supplies debt and deadline for new campaigns. The engine fallback stays at 90 days for old saves and existing simulation callers. The simulation owns no clock, storage, navigation or Vue lifecycle. It uses a supplied seed. Keep IDs, random draw order, rounding and command order stable when comparing engines.

Gameplay distance uses travelX and travelY in src/data/cities.ts. For new artwork edit src/pages/map/markers.ts and districts.ts. Marker positions have no effect on fares.

## Saves and events

The root menu and /new sit outside MainLayout. The router opens gameplay only after the store has a valid campaign and has claimed the save slot. New Game writes the candidate before installing it. A damaged or unsupported file remains available to download until replacement is confirmed. The active game blocks play on write failure and offers a retry. The store registers a browser navigation guard only while an in-memory write is unsaved and removes it once saving succeeds. The [history validator](../src/services/campaignHistory.ts) checks event types, dates, numeric payloads, catalog references and nested encounter and rumor data before migration. Market history and district fields are checked during restoration.

The [storage service](../src/services/gameStorage.ts) holds a Web Lock during gameplay when available. It compares the stored string before each write, including legacy files without a revision. The optional revision is envelope metadata. Storage events signal conflicts. Browsers without Web Locks have stale-write detection but cannot guarantee exclusion for exactly simultaneous writes.

Version 8 additionally stores whether emergency treatment has been used and the pending treatment notice. Versions 3–7 preserve their existing health and begin with emergency treatment unused. Version 7 stores the campaign, its rules, bank account, weighted Heat exposure including half-points, pending police and warning state, new market story IDs and append-only event history. Version 6 retains its existing exposure as the starting point for the weighted rules. Versions 3 and 4 migrate to an empty account and can unlock banking on continuation. Version 5 retains existing savings and allowance, initializes the review peak to the current balance and starts without a previous large-deposit period. Older campaigns initialize trade exposure to zero. The simulation owns bank transfers, interest settlement, unlock eligibility, weekly allowance and financial review in [bank.ts](../src/domain/bank.ts). The ledger derives from structured banking events, and the saved notification flag prevents repeat unlock dialogs. Events use IDs, amounts and outcomes. Keep their payloads independent of mutable market data. The log presenter caches each language separately. Changing the language rerenders the current campaign without modifying it. Paid rumor reports are reused from the saved encounter outcome in the market log and selected destination panel. Pending encounters, police incidents, emergency treatment and collection history survive reload. A dismissed panel, discovery recap and cargo review mode are temporary. Reloading an unpaid collection brings the collector back.

Recovery quotes and commands belong in the engine, which uses the same calendar rollover as travel and Next Day. [Health rules](../src/domain/health.ts) calculate injury damage, healing limits and collapse consequences. The store persists the completed action and the emergency acknowledgment. The Recovery dialog and Profile present the same condition and consequences using translated domain results.

Version 9 stores reputation points, the last rewarded profitable day, profitable neighborhoods and the pending promotion rank. Older versions reconstruct earnings from saved discoveries and structured events, including early weekly repayments, without replaying presentation notifications. Legacy translated log text cannot reliably restore old transaction-level earnings. Engine commands award reputation for committed actions using the same domain rules in the browser and simulations. Profile and HUD derive their labels from the shared rank catalog, and the store persists acknowledgment of promotion dialogs.

Version 10 adds skill experience and the last qualifying day for each skill. Earlier saves recover one point per recorded qualifying day and skill without replaying level-up notifications. Reputation and skill migration share the historical settlement reconstruction in [collections.ts](../src/domain/collections.ts). Relevant engine commands apply both progression systems from the same committed event. Skill effects are computed by the domain and reused by order quotes, recovery previews, encounter choices and Profile benefit details. Directional rumors and the resolved outcomes remain structured saved events.

### Equipment inventory and vendors

Version 11 adds equipment inventory, equipped category slots, per-item discounted purchase prices, vendor discovery and the last paid rumor request day. Earlier saves preserve their existing capacity as the base, begin with empty purchased equipment and derive vendor unlocks from saved visits, rank and debt. [Equipment rules](../src/domain/equipment.ts) provide quotes and apply validated purchases, sales and slot changes. The engine commits structured events, awards skill experience and discovers eligible vendors. The effective capacity is synchronized with equipped cargo gear and validated on load and execution. [Rumor logic](../src/domain/rumors.ts) serves both random encounters and paid requests, which use a saved common cooldown. Travel and encounter rules read equipped item benefits directly. The store persists each committed action and presentation translates the event history. Campaign goals use recorded purchase and vendor-discovery evidence.

### Campaign goal progression

Version 12 adds permanent completed goal IDs, incremental event-based statistics, peak financial values and an observed healthy-day milestone. [Goal definitions](../src/data/goals.ts) contain targets and translatable catalog text. The [goal domain](../src/domain/goals.ts) uses committed events, reputation, skills, visits, vendor unlocks and current financial state. An event cursor consumes appended events once per command, avoiding repeated replay of the full campaign history. The engine observes health and Heat after daily rollover and checks goals at the end of successful commands. Bank operations use the same domain evaluation. Goal completion produces a structured event and changes neither money nor progression earned from other systems. Both the Profile checklist and repayment results read the same progress.

Version 13 adds a completion snapshot to campaign goals. The goal domain captures the day, trade count, cash, savings and net profit when all goals are complete in the debt-free phase. The store saves the snapshot with the action and persists acknowledgement separately. The [completion dialog](../src/components/ChapterCompletionDialog.vue) reads the saved snapshot and opens after pending gameplay notices. Profile permits explicit review after acknowledgement. Version 12 retains its existing goal progress and earlier versions reconstruct it as before. Eligible older saves capture completion statistics on restoration.

Version 14 adds a nullable [tutorial step](../src/domain/tutorial.ts). Older saves migrate to no active tutorial. The campaign factory applies the opening price and the travel engine applies the tutorial-specific arrival conditions. The store validates guided commands and advances the step with the same save write as the committed trade, trip or encounter. The router restores the required screen, and the spotlight component controls pointer and keyboard access to the current target. The guide positions itself relative to the target, supports temporary manual movement and resets its position for the next step. During an encounter the same component renders as a sibling of the encounter panel within the dialog portal, retaining the modal focus boundary. The encounter result can be restored from its structured outcome. The engine and simulation default to ordinary campaigns unless the browser explicitly enables the tutorial.

Earlier saves recover trade count, sales, cumulative trading profit, paid rumors, encounters, interest and equipment purchases from structured events. They preserve permanent discoveries, reputation, skills, bank and vendor state, reconstruct historical combined wealth from recorded cash and bank movements, and recover the full-health day when the complete structured history supports it. Legacy text-only trade entries count toward total trades when their category can be identified. Unavailable historical detail leaves those milestones attainable during continued play. Migration initializes the event cursor and completed IDs without generating historical notifications.

Trade events capture the city ID when the order fills. Older entries without a location display the original trade details. The presenter never infers a past location from the current neighborhood.

Version 3 imports retain their existing English log as previousLog outside the simulation. The old text cannot reliably be reconstructed as structured events. New activity is translatable. When changing a saved event or state shape, update the version and restoreCampaign together.

## Interface timing

The map captures the selected destination before its 1.2-second travel animation and commits the travel command once. First visits reveal the district and open the discovery dialog, which also carries the final-day warning. Return trips preview the destination artwork and use the shared notification helper in `src/presentation/notify.ts`.

MainLayout uses a native sticky header in normal document flow. TopBar observes its own border-box height and publishes changes on the next animation frame for sticky sidebar positioning and gameplay notices. This avoids the ancestor layout resize triggered by Quasar's fixed header observer while retaining the approved navigation layout.

`MoneyFeedback.vue` observes committed amount changes and interpolates the displayed cash, bank and debt values, with the signed cash delta anchored to the HUD. Affordability checks always use the current campaign balance. The presentation-only [feedback directives](../src/presentation/feedback.ts) retrigger value and surface effects on stable elements and ease the native progress meter fill independently of its accessible value. `CampaignFeedback.vue` observes day and health changes to present brief, non-blocking cues. Dialog tones and scene transitions use the shared motion styles. Reduced motion skips decorative movement, travel delay and counter interpolation. The development-only Ctrl+K money shortcut keeps its activation streak and random taunts local so they never consume campaign random draws.

## Balance research

Use the [economy reference](GAME_ECONOMY.md) to trace live rules and [simulation archive](SIMULATION_RESULTS.md) to interpret past comparisons.

Run npm run simulate to generate the full historical grid of 25 strategies, 64 seeds starting at 13001, four debts and five deadlines. This produces 32,000 campaigns. For a smaller grid, npm run simulate -- 8 20000 75 runs eight seeds for each strategy at $20,000 over 75 days.

The POLICY environment variable accepts review, immediate or ignore. Review sells inventory before settling, immediate attempts collection first, and ignore deliberately misses. Reports under .tmp/simulation include one CSV per combination and a per-strategy summary. Rerunning the same policy overwrites its summary. The tools use Node module hooks and load the engine without Vue or Pinia. Strategy code should use observed market history and public commands. Never duplicate market or collection rules in the runner.

## Localization

English source text doubles as the fallback translation key. Use t with a complete phrase and named values, for example t('Pay {amount}', { amount: money(balance) }). Use plural for counted nouns. The street log supports reordered highlighted placeholders with no HTML. Keep player text out of campaign state and avoid putting formatted currency into event payloads.

1. Run npm run catalog after changing copy. It regenerates locales/en-US.json from Vue templates, presentation code and data catalogs. Add new dynamically selected keys to tools/catalog.mjs when static extraction cannot see them.
2. For another language copy the template into locales under its BCP 47 tag. See locales/bg-BG.json for a complete example. Translate the values only. Keep all placeholders, including their spelling. Missing entries fall back to English. For additional plural forms append the Intl category to the plural key, for example "{count} trades.few".
3. Import the file in src/presentation/i18n.ts and register it in translations under the same locale tag. Extend the locale type in src/presentation/locale.ts. Add the language to src/components/LanguagePicker.vue and src/services/languagePreference.ts. The flag buttons update the active locale and document language immediately. The dust-wars:language preference is independent of the save. The game currency remains USD.
4. Inspect the translated market, log, dialogs and map at desktop and mobile widths. Check long names, quantity controls, accessibility labels and numbers. English copy changes also change lookup keys.
