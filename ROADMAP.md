# Power Above All · Development roadmap

Updated 23 December 2026 · Browser game · Chapter I — Dust Wars

[Game design](docs/GAME_DESIGN.md) · [Art direction](docs/ART_DIRECTION.md) · [Economy](docs/GAME_ECONOMY.md) · [Decisions](docs/DECISIONS.md) · [Simulation results](docs/SIMULATION_RESULTS.md) · [Playtesting](docs/PLAYTESTING.md) · [Known issues](docs/KNOWN_ISSUES.md)

## Current status

| Priority          | Status                                                                                                                                 |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Current milestone | Balance and playtest the complete Chapter I gameplay loop.                                                                             |
| Just completed    | Interactive new-game tutorial, save validation and layout reliability fixes, following the Chapter I rebalance.                        |
| In progress       | Owner playtesting of the revised balance remains to be done.                                                                           |
| Next step         | Play the tutorial and revised presets using the [rebalance results](docs/SIMULATION_RESULTS.md#chapter-i-rebalance--22-december-2026). |
| After that        | Address playtesting findings, then revisit the full-screen interface redesign.                                                         |

**Done** means implemented in the browser project. It does not imply a public release. **Planned** indicates an agreed direction. **Proposed** items need a design decision. **Prototype** means isolated experimental work.

## New Game and difficulty

[New Game](src/pages/CampaignMenu.vue) defaults to Normal. The [five presets](src/data/difficulties.ts) share $3,000 cash, 40 g capacity, 50 health, zero heat and 1% daily interest. Continue uses the saved terms.

| Difficulty                     | Starting debt | Deadline | First collection | Weekly increase |
| ------------------------------ | ------------: | -------: | ---------------: | --------------: |
| Casual                         |       $10,000 |  75 days |             $100 |             $50 |
| Normal (default for new games) |       $15,000 |  60 days |             $150 |             $75 |
| Hard                           |       $20,000 |  60 days |             $200 |            $100 |
| Very Hard                      |       $25,000 |  60 days |             $250 |            $125 |
| Hardcore                       |       $25,000 |  45 days |             $250 |            $125 |

The presets come from section 4 of the [design baseline](docs/Power_Above_All_Game_Design_v2.0_Compact.pdf). See the [historical win rates](docs/SIMULATION_RESULTS.md#difficulty-grid). Human playtesting is still needed.

### Implementation and follow-up

- [x] Open the main menu at the root and preserve direct gameplay links for valid saves.
- [x] Show the objective, starting conditions and a short description of each difficulty before starting.
- [x] Apply the selected rules to a new run. Keep existing saves on their original terms, including 90-day runs.
- [x] Confirm before replacing a save. Make restarting after defeat follow the same difficulty flow.
- [x] Inspect the day counter, final weekly collection, last-day warning and defeat screen for all three deadlines in staged Chrome sessions.
- [x] Review English and Bulgarian layouts on desktop and mobile.
- [x] Offer an optional illustrated interactive tutorial, with a guided profitable trade and an encounter.
- [ ] Play through representative runs with human players.

## Chapter I — What works today

| Area                   | Implemented                                                                                                                                                                                                                         |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Trading                | Ten products, single-price orders, selling spread, supply pressure, price history and quantity controls.                                                                                                                            |
| Tutorial               | Optional guided first trade in the Bronx and Harlem, second trip to Manhattan with an encounter, illustrated instructions, restricted actions and saved progress.                                                                   |
| Cargo                  | Purchase batches with origin and cost, oldest-first sales, seven profit or loss bands and Check All.                                                                                                                                |
| Travel                 | Nine neighborhoods, Bronx start, progressive discovery, direct trips to revealed destinations, distance fares and one day per trip. Map zoom, pan, route previews and first-visit summaries.                                        |
| Markets                | Independent neighborhood price cycles, local demand, product-specific pressure and recovery, temporary opportunities, paid rumors and remembered prices marked current or outdated.                                                 |
| Debt and recovery      | Daily interest, voluntary repayments, weekly collections, escalating missed-payment consequences, an extension and emergency street jobs.                                                                                           |
| Banking                | Permanent unlock, private savings, cash transfers, weekly interest and deposits, allowance progress and transaction ledger.                                                                                                         |
| Encounters             | Ten illustrated encounters with choices, repeat protection and consequences for cash, cargo, health and heat.                                                                                                                       |
| Personal Heat          | Product-weighted trading exposure, passive cooling, Lie Low, targeted police stops and arrests, and weekly banking scrutiny.                                                                                                        |
| Health and recovery    | Condition tiers, injury damage, recovery choices, one emergency treatment per campaign, and health-specific defeat.                                                                                                                 |
| Profile and reputation | Illustrated character status, run statistics, permanent reputation ranks, earnings and promotion notifications.                                                                                                                     |
| Skills                 | Automatic trading, negotiation, street smarts and connections experience, five levels, gameplay benefits and level-up notifications.                                                                                                |
| Equipment              | Four progressive neighborhood vendors, twelve items, four equipped slots, persistent owned inventory, Negotiation discounts and 35% resale, capacity, protection, paid rumors and travel benefits.                                  |
| Campaign goals         | Twenty permanent goals across trading, street life, finance and character progression, saved progress, notifications and Profile and debt-cleared result views.                                                                     |
| Street Log             | Trade locations, events and market news. Latest 10, category filters, full history and movable, resizable log and cargo windows.                                                                                                    |
| Survival outcome       | Illustrated debt-cleared and loss summaries, restart after defeat, a dedicated 100% Chapter I result with frozen completion statistics, and continued sandbox play.                                                                 |
| Presentation           | English and Bulgarian, responsive graphic novel UI, animated transaction and progress feedback, travel and day effects, illustrated map atmosphere, encounter and achievement animation, keyboard focus and reduced-motion support. |
| Engineering            | Seeded simulation separated from presentation, headless balance tools and versioned local saves.                                                                                                                                    |

## Chapter I — Remaining decisions and work

Chapter I is the active development scope. Chapters II and III are on hold until the project owner revisits them.

| Feature                         | Status                                              | Next decision                                                                                                                      |
| ------------------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Personal Heat                   | Implemented                                         | Playtest product-specific exposure, cooling, police consequences and recent market changes.                                        |
| Health and recovery             | Implemented                                         | Balance medical costs, incident severity and the time cost of recovery against completed progression systems.                      |
| Profile and progression         | Reputation, skills, equipment and goals implemented | Review rank, skill and goal timing during balancing.                                                                               |
| Equipment and cargo upgrades    | Implemented                                         | Evaluate item prices, tier availability, capacity and risk effects in the final balance pass.                                      |
| Campaign goals                  | Implemented                                         | Review milestone attainability and progression during balancing.                                                                   |
| Chapter I completion            | Implemented                                         | Playtest the final goal transition and completion pacing as part of the final balance pass.                                        |
| Visual polish                   | Implemented                                         | Review animation timing and comfort alongside the gameplay loop during playtesting.                                                |
| Banking and ledger              | Implemented                                         | Day 10 + $5,000 cash unlock, $5,000 weekly allowance and 2% weekly interest. Playtest financial decisions and weekly scrutiny.     |
| Survival balance and completion | Implemented; human playtesting pending              | Review repayment timing, recovery after mistakes, viable strategies, encounter fatigue and reasons to travel after full discovery. |

## Later chapters — on hold

The following plans are retained for future consideration. Development currently focuses on Dust Wars.

### Chapter II — Rise of the Syndicate

**First playable milestone:** acquire a useful asset, hire one employee, assign work and receive the first delegated income and report.

- Properties, storage, vehicles, recurring costs and upgrades.
- Recruitment, wages, employee development, assignments, budgets and managers.
- Business ownership, staffing, operating expenses, background projects and financial reports.
- Contacts, reputation, neighborhood influence and organizational heat.
- Time advancement that stops for important decisions.

### Chapter III — Power Above All

- Rival organizations, negotiations, alliances, conflicts and shared territorial influence.
- Larger business portfolios, changing neighborhood economies and strategic events.
- Organization-wide reports, delegation and recovery through downsizing or restructuring.
- Optional financial, commercial, territorial and organizational victories with continued sandbox play.

### Experiments and open decisions

- **Prototype** — The [Brooklyn territory lab](src/pages/territory-lab) explores ten handcrafted territories and ownership visualization. It is development-only. Chapter I keeps neighborhood-level travel and trading.
- **Proposed** — A possible Survival demo.
- **Deferred** — Sound effects, music and ambience. Reconsider a full-screen interface redesign after Chapter I balancing and playtesting. Unity migration timing, the final territory layout, vehicle travel-time effects and release dates also remain open.

## Development history

| Milestone                        | What changed                                                                                                                                                                                                                      |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Trading and travel               | The neighborhood map gained colors and borders. Travel evolved from direct connections only to discovery followed by distance-priced trips along the route network.                                                               |
| Survival and market information  | Debt, random encounters, cargo profit hints and local market memory gave players more reasons to plan trips. Independent market cycles replaced synchronized changes.                                                             |
| Balance and recovery             | Simulation work exposed same-market arbitrage and dominant routes. Pricing, carrying capacity and recovery options changed. Weekly collections added shorter deadlines.                                                           |
| Browser foundations              | Simulation and presentation were separated, local saves gained versioning, and Bulgarian joined English.                                                                                                                          |
| Graphic novel redesign           | The Brooklyn experiment informed map effects. Market, Travel, log, cargo, encounters and results received a shared visual style and interaction pass. Market banners and trade controls were refined for readability and density. |
| Personal banking and Heat        | Personal savings and a weekly ledger added a cash-management choice. Simulated Heat rules introduced trading exposure, cooling, police confiscation and arrests, and financial reviews.                                           |
| Illustrated Travel map           | The isometric city atlas introduced distinct landmarks and neighborhoods with subtle window and harbor animation while retaining the existing travel mechanics.                                                                   |
| Health and recovery              | Added condition-dependent damage and work restrictions, an illustrated Recovery dialog and a persistent emergency-treatment and health-defeat flow.                                                                               |
| Reputation                       | Added permanent gameplay-earned ranks, saved progression, illustrated promotions, Profile rank details and the combined cash and bank HUD.                                                                                        |
| Skills and character development | Added four automatically improving skills, active bonuses, localized level-up feedback and illustrated Profile cards.                                                                                                             |
| Equipment and cargo upgrades     | Added twelve illustrated items through four vendors, persistent inventory and equip slots, discounted purchases, resale and active gameplay benefits.                                                                             |
| Campaign goals                   | Added twenty campaign milestones, permanent completion tracking, Profile checklist and progress on repayment results.                                                                                                             |
| Chapter I completion             | Added an illustrated 100% completion result, saved completion-day statistics, Profile result review and continued sandbox play.                                                                                                   |
| Visual animation and effects     | Added responsive animated finances, trade and capacity feedback, movement and day cues, illustrated travel progress, encounter reactions, milestone stamps and subtle artwork motion.                                             |
| Interactive tutorial             | Added illustrated guidance, moving arrows, a guaranteed first profitable trade, a guided encounter and explanations of debt, risk and progression.                                                                                |

## Keeping this document current

At the start of a feature, update **In progress** and **Next step**. When it lands, move the implemented scope into the completed list, record any remaining decisions and update the date. Add a history entry for major milestones. Keep detailed mechanics and results in the linked documents.

- [Playing the game and running the project](README.md)
- [Architecture and simulation boundaries](docs/architecture.md)
- [Survival balance goals and alternatives](docs/survival-balance.md)
- [Original design baseline, version 2.0](docs/Power_Above_All_Game_Design_v2.0_Compact.pdf)
