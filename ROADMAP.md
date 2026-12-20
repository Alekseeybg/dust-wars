# Power Above All · Development roadmap

Updated 20 December 2026 · Browser game · Chapter I — Dust Wars

[Game design](docs/GAME_DESIGN.md) · [Art direction](docs/ART_DIRECTION.md) · [Economy](docs/GAME_ECONOMY.md) · [Decisions](docs/DECISIONS.md) · [Simulation results](docs/SIMULATION_RESULTS.md) · [Playtesting](docs/PLAYTESTING.md) · [Known issues](docs/KNOWN_ISSUES.md)

## Current status

| Priority          | Status                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------ |
| Current milestone | Finish Survival. The trading and debt campaign is playable from the Bronx through repayment or defeat.       |
| Just completed    | Personal banking, weekly deposit allowance and interest, bank ledger and unlock dialog.                      |
| In progress       | Survival verification and balance review.                                                                    |
| Next step         | Compare representative campaigns, review personal heat and health and gather human playtest feedback.        |
| After that        | Profile long saves, log rendering, map gestures and offscreen animation before expanding management systems. |

**Done** means implemented in the browser project. It does not imply a public release. **Planned** indicates an agreed direction. **Proposed** items need a design decision. **Prototype** means isolated experimental work.

## New Game and difficulty

[New Game](src/pages/CampaignMenu.vue) defaults to Normal. The [five presets](src/data/difficulties.ts) share $3,000 cash, 40 g capacity, 50 health, zero heat and 1% daily interest. Continue uses the saved terms.

| Difficulty                     | Starting debt | Deadline |
| ------------------------------ | ------------: | -------: |
| Casual                         |       $10,000 |  75 days |
| Normal (default for new games) |       $15,000 |  60 days |
| Hard                           |       $20,000 |  60 days |
| Very Hard                      |       $25,000 |  60 days |
| Hardcore                       |       $25,000 |  45 days |

The presets come from section 4 of the [design baseline](docs/Power_Above_All_Game_Design_v2.0_Compact.pdf). See the [historical win rates](docs/SIMULATION_RESULTS.md#difficulty-grid). Human playtesting is still needed.

### Implementation and follow-up

- [x] Open the main menu at the root and preserve direct gameplay links for valid saves.
- [x] Show the objective, starting conditions and a short description of each difficulty before starting.
- [x] Apply the selected rules to a new run. Keep existing saves on their original terms, including 90-day runs.
- [x] Confirm before replacing a save. Make restarting after defeat follow the same difficulty flow.
- [x] Inspect the day counter, final weekly collection, last-day warning and defeat screen for all three deadlines in staged Chrome sessions.
- [x] Review English and Bulgarian layouts on desktop and mobile.
- [ ] Play through representative runs with human players.

## Chapter I — What works today

| Area              | Implemented                                                                                                                                                                                  |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Trading           | Ten products, single-price orders, selling spread, supply pressure, price history and quantity controls.                                                                                     |
| Cargo             | Purchase batches with origin and cost, oldest-first sales, seven profit or loss bands and Check All.                                                                                         |
| Travel            | Nine neighborhoods, Bronx start, progressive discovery, direct trips to revealed destinations, distance fares and one day per trip. Map zoom, pan, route previews and first-visit summaries. |
| Markets           | Independent neighborhood price cycles, local demand, market events, rumors and remembered prices marked current or outdated.                                                                 |
| Debt and recovery | Daily interest, voluntary repayments, weekly collections, escalating missed-payment consequences, an extension and emergency street jobs.                                                    |
| Banking           | Permanent unlock, private savings, cash transfers, weekly interest and deposits, allowance progress and transaction ledger.                                                                  |
| Encounters        | Ten illustrated encounters with choices, repeat protection and consequences for cash, cargo, health and heat.                                                                                |
| Street Log        | Trade locations, events and market news. Latest 10, category filters, full history and movable, resizable log and cargo windows.                                                             |
| Survival outcome  | Illustrated win and loss summaries, restart after defeat and continued trading after repayment. The Building management loop is still planned.                                               |
| Presentation      | English and Bulgarian, responsive graphic novel UI, money feedback, map effects, notifications, tooltips, confirmations, keyboard focus and reduced-motion support.                          |
| Engineering       | Seeded simulation separated from presentation, headless balance tools and versioned local saves.                                                                                             |

## Chapter I — Remaining decisions and work

The following order is proposed. The exact boundary between Survival and Building is open.

| Feature                      | Status                | Next decision                                                                                                                                                         |
| ---------------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Personal heat                | Partial               | Heat affects encounter odds. Decide how police pressure escalates, how players see it coming and how they cool down.                                                  |
| Health and recovery          | Partial               | Encounters and missed payments affect health. Decide what low health changes and which recovery options should always be available.                                   |
| Profile and progression      | Planned               | Start with character status and run statistics. Decide when reputation and skills become useful.                                                                      |
| Equipment and cargo upgrades | Proposed for Survival | Choose the first useful upgrades and measure how extra capacity affects repayment.                                                                                    |
| Banking and ledger           | Implemented           | Day 10 + $5,000 cash unlock, $5,000 weekly allowance and 2% weekly interest. Playtest financial decisions and later scrutiny.                                         |
| Balance and chapter handoff  | Planned               | Review repayment timing, recovery after mistakes, viable strategies, encounter fatigue and reasons to travel after full discovery. Verify what carries into Building. |

## Later chapters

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
- **Proposed** — Music, ambient sound, action feedback, tutorials and a possible Survival demo.
- **Deferred** — Unity migration timing, the final territory layout, vehicle travel-time effects and release dates. Browser development remains the current priority.

## Development history

| Milestone                       | What changed                                                                                                                                                                                                                      |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Trading and travel              | The neighborhood map gained colors and borders. Travel evolved from direct connections only to discovery followed by distance-priced trips along the route network.                                                               |
| Survival and market information | Debt, random encounters, cargo profit hints and local market memory gave players more reasons to plan trips. Independent market cycles replaced synchronized changes.                                                             |
| Balance and recovery            | Simulation work exposed same-market arbitrage and dominant routes. Pricing, carrying capacity and recovery options changed. Weekly collections added shorter deadlines.                                                           |
| Browser foundations             | Simulation and presentation were separated, local saves gained versioning, and Bulgarian joined English.                                                                                                                          |
| Graphic novel redesign          | The Brooklyn experiment informed map effects. Market, Travel, log, cargo, encounters and results received a shared visual style and interaction pass. Market banners and trade controls were refined for readability and density. |

## Keeping this document current

At the start of a feature, update **In progress** and **Next step**. When it lands, move the implemented scope into the completed list, record any remaining decisions and update the date. Add a history entry for major milestones. Keep detailed mechanics and results in the linked documents.

- [Playing the game and running the project](README.md)
- [Architecture and simulation boundaries](docs/architecture.md)
- [Survival balance goals and alternatives](docs/survival-balance.md)
- [Original design baseline, version 2.0](docs/Power_Above_All_Game_Design_v2.0_Compact.pdf)
