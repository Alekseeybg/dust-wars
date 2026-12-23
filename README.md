# Dust Wars

A browser-based single-player trading game built with Vue 3, Quasar,
TypeScript and Pinia. Buy and sell on a deterministic, supply-sensitive
market. Cargo purchases are recorded in batches and sold oldest first (FIFO).

See the [development roadmap](ROADMAP.md) for current work, completed features and upcoming milestones.

## Screenshots

Choose a deadline and plan a route across nine neighborhoods. Screenshots include staged campaign states for UI review. Select a screenshot to view it at full size.

[![New Game with five difficulty options, Normal selected and tutorial enabled](docs/screenshots/new-game.jpg)](docs/screenshots/new-game.jpg)

[![Interactive tutorial showing the illustrated guide and highlighted Opium purchase](docs/screenshots/tutorial.jpg)](docs/screenshots/tutorial.jpg)

[![Personal bank account with weekly allowance and transaction ledger](docs/screenshots/bank.jpg)](docs/screenshots/bank.jpg)

[![Travel map showing active market news and a route to the Bronx](docs/screenshots/travel.jpg)](docs/screenshots/travel.jpg)

[![Illustrated Profile showing character status, reputation and rank progress](docs/screenshots/profile.jpg)](docs/screenshots/profile.jpg)

[![Four skills showing character levels, experience and gameplay benefits](docs/screenshots/skills.jpg)](docs/screenshots/skills.jpg)

[![Equipment inventory with four active slots, owned items and resale values](docs/screenshots/equipment.jpg)](docs/screenshots/equipment.jpg)

[![Equipment shop at Jersey Docks with discounted prices and vendor progression](docs/screenshots/equipment-shop.jpg)](docs/screenshots/equipment-shop.jpg)

[![Campaign goals checklist showing all twenty goals and completion progress](docs/screenshots/goals.jpg)](docs/screenshots/goals.jpg)

[![Debt-cleared result with campaign goal progress and review controls](docs/screenshots/goals-repayment.jpg)](docs/screenshots/goals-repayment.jpg)

[![Chapter I completion result with final campaign statistics](docs/screenshots/chapter-completion.jpg)](docs/screenshots/chapter-completion.jpg)

[![Recovery dialog showing Lie Low and Medical Treatment](docs/screenshots/recovery.jpg)](docs/screenshots/recovery.jpg)

| Market and cargo                                                                                                                             | Street encounter                                                                                                                      |
| -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| [![Bronx market prices, compact trading controls, cargo inventory and Street Log](docs/screenshots/market.jpg)](docs/screenshots/market.jpg) | [![Street robbery with three choices affecting cash, health or heat](docs/screenshots/encounter.jpg)](docs/screenshots/encounter.jpg) |

## Project documentation

| Question                                   | Reference                                                                                 |
| ------------------------------------------ | ----------------------------------------------------------------------------------------- |
| What works and what comes next?            | [Roadmap](ROADMAP.md) · [Game design](docs/GAME_DESIGN.md)                                |
| What should a new screen look like?        | [Art direction](docs/ART_DIRECTION.md) · [Logo](docs/logo.md)                             |
| How are prices, debt and risks calculated? | [Economy](docs/GAME_ECONOMY.md) · [Balance goals](docs/survival-balance.md)               |
| Why did we choose these rules?             | [Decisions](docs/DECISIONS.md) · [Simulation results](docs/SIMULATION_RESULTS.md)         |
| What have players noticed?                 | [Playtesting](docs/PLAYTESTING.md) · [Known issues](docs/KNOWN_ISSUES.md)                 |
| Where does a change belong?                | [Architecture and localization](docs/architecture.md) · [Project instructions](AGENTS.md) |

## Playing Survival

Select **New Game**, choose a [difficulty](ROADMAP.md#new-game-and-difficulty) and press **Start game**. The optional interactive tutorial guides the first two trips, a profitable trade and a street encounter. Disable it in New Game or skip it during play. Normal starts in the Bronx with $3,000 cash, a 40g cargo hold and a $15,000 loan due by the end of day 60. Use the Debt panel to keep up with weekly collections.

Choose **Continue** to resume a saved campaign. Select the Dust Wars logo during play to return to the menu. Starting over requires confirmation when a save exists. After defeat, **Start new run** returns to difficulty selection.

- Open Cargo Hold to compare purchase prices and neighborhoods. The Street Log records where each new purchase and sale took place, along with any realized gain or loss.
- Drag the title bar or resize the expanded Cargo Hold and Street Log windows to keep them alongside the market.
- First visits show a discovery recap. Return trips show a brief arrival notice. The cash counter tracks gains and expenses as they happen.
- Enable reduced motion on your device to skip the travel delay and see cash balances update instantly.
- From day 10, carrying at least $5,000 unlocks the Bank permanently. Deposit or withdraw from any neighborhood. The account accepts up to $5,000 in deposits every seven days and earns 2% weekly interest on daily closing balances. Withdraw cash before paying the loan shark.
- Buying and selling builds personal Heat. Select the Heat meter to review your exposure, police risk and cooling options. High Heat risks cargo confiscation and arrest during travel, while weekly bank reviews can add Heat.
- Open Recovery from Actions to spend one day lying low or receiving medical treatment. The Profile shows health, condition and emergency treatment status. See [health and recovery rules](docs/GAME_ECONOMY.md#health-and-recovery).
- Earn permanent reputation through profitable trading, discovery, work and debt payments. The top bar shows the rank and bank balance, and Profile explains rank progress and future unlock requirements.
- Develop four skills automatically through relevant gameplay. Profile displays current effects, experience and the next level's benefit.
- Discover four equipment vendors as reputation rises. Buy equipment locally at a Negotiation discount, equip items from Profile, and resell equipment to unlocked vendors for 35% of the discounted purchase price. Equipped cargo gear increases capacity, protection reduces escape injuries, travel equipment discounts fares and reduces encounter odds, and a handset enables paid directional rumors every three days.
- Open Goals in Profile to track twenty permanent campaign milestones. The debt-cleared result shows your completion percentage. Completing all twenty goals unlocks the illustrated Chapter I result and saves your completion statistics. Continue sandbox to keep playing, or revisit the result in Profile → Goals.

## Language

Use the UK and Bulgarian flags in the header to switch between English and Bulgarian during play. The browser remembers the choice independently of the campaign. Prices remain in US dollars.

## Local saves

There is no backend, account system or telemetry. Game state is saved to
localStorage when a campaign starts and after successful gameplay actions. The save key is dust-wars:save. Version 13 accepts versions 3–12 and saves completion-day statistics and acknowledgement. Earlier eligible completed campaigns use their restored statistics. Versions before 12 reconstruct campaign goals from saved state and structured history. Versions before 11 retain their base capacity while initializing equipment inventory and eligible vendors. Versions before 10 reconstruct skill experience from structured history, and versions before 9 reconstruct reputation from discoveries and events. Versions before 8 start with emergency treatment unused. Version 5 and later accounts retain their savings and allowance. Earlier campaigns start with an empty bank account and unlock banking when eligible. Use one gameplay tab at a time. If a save fails, keep the page open and retry. Download a copy of an unreadable save before replacing it.

The game serves Inter, Barlow Condensed and Oswald locally. Gameplay and persistence do not need a server API.

## Setup

The GitHub source ZIP contains the playable game and its build tooling. It omits
full-resolution artwork masters, historical artwork, documentation screenshots,
the design PDF, and the optional territory lab. Clone the repository to obtain the
complete development assets and the territory prototype.

Node.js 24 is recommended (verified locally with 24.21.0). The declared Node
22 minimum is 22.15 because the test runner uses Node module hooks. Other
supported versions are listed in package.json.

    npm ci
    npm run dev

The development server prints its local URL and opens a browser by default. A
small dark loading screen shows completed startup stages as a percentage while
the campaign interface initializes.
A global Quasar CLI installation is optional; npm scripts use the project's
installed CLI.

## Commands

| Command              | Purpose                                                       |
| -------------------- | ------------------------------------------------------------- |
| npm run dev          | Start development with hot reload.                            |
| npm run build        | Build the production SPA into dist/spa.                       |
| npm run lint         | Check source, tests and configuration with ESLint.            |
| npm run lint:fix     | Apply automatic ESLint fixes.                                 |
| npm run format       | Format maintained text files with Prettier.                   |
| npm run format:check | Check formatting without changing files.                      |
| npm run lint:check   | Check both formatting and ESLint.                             |
| npm run typecheck    | Check TypeScript and Vue templates.                           |
| npm run catalog      | Regenerate the English translation template.                  |
| npm run simulate     | Run the headless Survival balance grid and write CSV reports. |
| npm test             | Run domain, store and Vue interaction regression tests.       |
| npm run check        | Run all formatting, lint, type and test checks.               |

After changing aliases or Quasar build settings, run npx quasar prepare to
regenerate IDE configuration. It also runs automatically after installation.

## Structure

    src/
      components/       Vue components and shared presentation primitives
        market/         Market rows, quantity controls and view types
      css/              Global styles, design tokens and shared primitives
      data/             City/drug catalogs and balance constants
      domain/           Headless engine, campaign rules, events and gameplay modules
      layouts/          Application shell
      pages/            Market, travel, bank and campaign menu
      presentation/     Localized messages, log styling and encounter text
      router/           Manual nested route table and router creation
      services/         Browser localStorage persistence
      stores/           Pinia adapters and transient dialog state
      types/            Shared game and catalog types
      utils/            Pure numeric and random helpers
    tools/              Balance runner, Node loader and catalog extraction
    locales/            Translation templates and language files
    tests/              Node tests and a Vue interaction renderer
    docs/               Design, economy, development records and screenshots

See [Campaign architecture and localization](docs/architecture.md) for the action flow,
CSV commands and translation workflow. Vue pages use Pinia and domain queries.
Pinia connects the engine to presentation and storage. Domain, data and utilities never
import UI components, stores, browser services, Vue, Pinia or Quasar. ESLint
enforces these boundaries.

## Routing and deployment

Routes are maintained in src/router/routes.ts. The root opens the campaign menu and unknown paths redirect there. The interactive travel screen is at /map. The /bank route shows the account or its unlock requirements. The experimental /lab/territories route is available only in development.

Routing uses HTML5 history. Serve dist/spa over HTTP for local preview and HTTPS in production, with a fallback to
index.html for application routes. Opening the built index.html directly
from disk does not work. The project targets a client-side SPA. Secure hosting
also enables the browser's Web Locks support for exclusive save access where available.

## Design and status

The graphic novel interface uses inked frames, halftone textures and orange-gold accents on charcoal surfaces. Green and red distinguish trading actions. CSS tokens live in src/css/tokens.scss; Quasar semantic colors
live in src/css/quasar-overrides.scss. Shared buttons, chips, tooltips,
dialogs and scrollbars are defined in src/css/components.

Market trading, FIFO cargo, supply pressure, recent price history and browser
saves are implemented. New runs start in the Bronx with Harlem and Queens accessible.
Visiting a district unlocks its market outlook and reveals its neighbors.
All revealed districts remain reachable from anywhere for the rest of the run.
Travel takes one day. Fares use estimated map distance, at $5 plus $4
per mile, rounded to the nearest $5 and capped at $100. Older saves recover
visited districts from market history.
New runs have 40g of cargo space. Players with an empty hold, less than $200 in cash and savings and sufficient health can work a street job for $100 and one day, including after repaying the debt.
See [Survival balance decisions and simulations](docs/survival-balance.md).

Each new day, including travel, adds 1% interest to outstanding debt, rounded
to the nearest dollar with a $1 minimum. Pay any whole-dollar amount from
the Debt panel. The deadline is the last day to trade locally and repay the loan.
Ending it with debt ends the run. Clearing the balance opens the Building
phase with unrestricted trading and no deadline.

## Weekly collections

On Normal the loan shark collects $150 on day 7. Each week adds $75; other presets scale these amounts with starting debt, with collections scheduled strictly before the deadline. Payments reduce the loan. Voluntary payments count toward the current week only. The remaining balance is still due on the final day.

The Debt panel tracks weekly credit. The Street Log gives two days of notice, and the market warns before a purchase leaves too little cash for an imminent payment. Settle on collection day, sell cargo locally first, take one extra day once per run or accept a miss. Extensions leave later dates unchanged.

Misses accumulate throughout Survival. The first is a warning, the second adds $250 to the balance, the third adds $500 and costs 5 base health, and the fourth adds $750 and costs 10 base health. Injury can increase damage, and a health collapse triggers emergency treatment or defeat. The fifth miss ends the run. Clearing the loan ends collections.

## Neighborhood markets

Each neighborhood refreshes independently every 1 to 3 days. A routine
refresh samples 4 to 6 products. Each order fills at one price. Large sales include projected supply pressure in the displayed order quote; volume also affects subsequent orders.
Sales include a 5% starting spread rounded to whole
dollars (minimum $1 per gram). High-value products generate more supply pressure and recover more slowly than cheaper products.
Trading mastery reduces the spread to 4% while preserving the minimum deduction.
When no event is running, each refresh has an 18% chance of starting a
market story, rising to 27% in Long Island, Staten Island, Jersey Docks
and Coney Island. The price effect fades over 1 to 3 days. Shortages and surpluses create larger temporary opportunities for common and uncommon products.
Schedules and active events persist across reloads.

Street Log's Market News filter shows shifts, headlines and paid price rumors across the city.
The Travel map opens at the current neighborhood, marks active market stories and shows the latest paid rumor for a selected destination. It lists the last prices seen in person. Outdated records
stay frozen until the next visit. Paid rumors compare three to seven products, depending on Connections, with
the local market without disclosing remote quotes or updating those records.

## Travel encounters

Travel can trigger one of ten illustrated encounters. The map shows the
arrival chance (16-24% by district plus one percentage point per two departure Heat). A separate targeted police roll takes priority when Heat is at least four. The Travel screen displays the resulting encounter, stop or arrest odds.
The last three resolved encounters are excluded from the next draw.
No encounter occurs on the debt deadline or when only advancing time.
An unresolved encounter is saved on arrival. Choices and outcomes survive a
reload, and the Street Log records each resolution. Encounter cargo uses
the actual purchase price (zero for recovered goods) in the FIFO ledger.

The Profile screen shows the character illustration, health, reputation, skills and run statistics. Equipment remains planned. In development builds, press Ctrl+K during normal gameplay to add $2,000.
The shortcut updates the saved campaign. Avoid it during balance playthroughs.

The [refactor review](docs/refactor-review.md) and [UI review](docs/ui-review.md) are historical snapshots. See [known issues](docs/KNOWN_ISSUES.md) for current risks.
