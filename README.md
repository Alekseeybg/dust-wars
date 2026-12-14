# Dust Wars

A browser-based single-player trading game built with Vue 3, Quasar,
TypeScript and Pinia. Buy and sell on a deterministic, supply-sensitive
market. Cargo purchases are recorded in batches and sold oldest first (FIFO).

## Screenshots

Plan a route across nine neighborhoods while the clock ticks on a 90-day debt.

[![Travel map showing the route from Staten Island through Brooklyn and Queens to Long Island](docs/screenshots/travel.jpg)](docs/screenshots/travel.jpg)

| Market and cargo                                                                                                                 | Street encounter                                                                                                                      |
| -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| [![Staten Island market prices, trading controls and cargo inventory](docs/screenshots/market.jpg)](docs/screenshots/market.jpg) | [![Street robbery with three choices affecting cash, health or heat](docs/screenshots/encounter.jpg)](docs/screenshots/encounter.jpg) |

## Local saves

There is no backend, account system or telemetry. Game state is saved to
localStorage after trades, day advancement, debug actions and reset. The
current save key is dust-wars:save and the format version is 3. The page
loads Inter through Google Fonts; an internet connection is needed for that
font, but gameplay and persistence do not need a server API.

## Setup

Node.js 24 is recommended (verified locally with 24.21.0). The declared Node
22 minimum is 22.15 because the test runner uses Node module hooks. Other
supported versions are listed in package.json.

    npm ci
    npm run dev

The development server prints its local URL and opens a browser by default.
A global Quasar CLI installation is optional; npm scripts use the project's
installed CLI.

## Commands

| Command              | Purpose                                                 |
| -------------------- | ------------------------------------------------------- |
| npm run dev          | Start development with hot reload.                      |
| npm run build        | Build the production SPA into dist/spa.                 |
| npm run lint         | Check source, tests and configuration with ESLint.      |
| npm run lint:fix     | Apply automatic ESLint fixes.                           |
| npm run format       | Format maintained text files with Prettier.             |
| npm run format:check | Check formatting without changing files.                |
| npm run lint:check   | Check both formatting and ESLint.                       |
| npm run typecheck    | Check TypeScript and Vue templates.                     |
| npm test             | Run domain, store and Vue interaction regression tests. |
| npm run check        | Run all formatting, lint, type and test checks.         |

After changing aliases or Quasar build settings, run npx quasar prepare to
regenerate IDE configuration. It also runs automatically after installation.

## Structure

    src/
      components/       Vue components and shared presentation primitives
        market/         Market rows, quantity controls and view types
      css/              Global styles, design tokens and shared primitives
      data/             City/drug catalogs and balance constants
      domain/           Pure pricing, trades, cargo, history and game creation
      layouts/          Application shell
      pages/            Market plus Map/Bank placeholders
      router/           Manual nested route table and router creation
      services/         Browser localStorage persistence
      stores/           Pinia orchestration and cached derived state
      types/            Shared game and catalog types
      utils/            Pure numeric, formatting and random helpers
    tests/              Node tests and a Vue interaction renderer
    docs/               Refactor findings and UI proposals

Dependency direction: presentation uses stores and domain helpers; stores
coordinate the domain and browser services. Domain, data and utilities never
import UI components, stores, browser services, Vue, Pinia or Quasar. ESLint
enforces these boundaries.

## Routing and deployment

Routes are maintained in src/router/routes.ts. The root and unknown paths
redirect to /market. /map and /bank currently show placeholders.

Routing uses HTML5 history. Serve dist/spa over HTTP with a fallback to
index.html for application routes. Opening the built index.html directly
from disk does not work. The project targets a client-side SPA.

## Design and status

The current theme uses antique gold on dark surfaces, with muted green and
red accents. CSS tokens live in src/css/tokens.scss; Quasar semantic colors
live in src/css/quasar.variables.scss. Shared buttons, chips, tooltips,
dialogs and scrollbars are defined in src/css/components.

Market trading, FIFO cargo, supply pressure, recent price history and browser
saves are implemented. New runs start in the Bronx with Harlem and Queens accessible.
Visiting a district unlocks its market outlook and reveals its neighbors.
All revealed districts remain reachable from anywhere for the rest of the run.
Travel takes one day. Fares use estimated map distance, at $5 plus $4
per mile, rounded to the nearest $5 and capped at $100. Older saves recover
visited districts from market history.
New runs have 40g of cargo space. Before day 90, players in Survival with
an empty hold and less than $200 can work a street job for $100 and one day.
See [Survival balance decisions and simulations](docs/survival-balance.md).

Each new day, including travel, adds 1% interest to outstanding debt, rounded
to the nearest dollar with a $1 minimum. Pay any whole-dollar amount from
Actions. Day 90 is the last day to trade locally and repay the loan.
Ending it with debt ends the run. Clearing the balance opens the Building
phase with unrestricted trading and no deadline.

## Neighborhood markets

Each neighborhood refreshes independently every 2 to 5 days. A routine
refresh samples 3 to 6 products. Each order fills at one price. Volume affects subsequent orders.
Sales include a 5% spread rounded to whole
dollars (minimum $1 per gram). Supply pressure eases by 16% daily.
When no event is running, each refresh has an 18% chance of starting a
market story, rising to 27% in Long Island, Staten Island, Jersey Docks
and Coney Island. The price effect fades over 1 to 3 days.
Schedules and active events persist across reloads.

Street Log's Market News filter shows shifts and headlines across the city.
The Travel screen lists the last prices seen in person. Outdated records
stay frozen until the next visit. Paid rumors compare three products with
the local market without disclosing remote quotes or updating those records.

## Travel encounters

Travel can trigger one of ten illustrated encounters. The map shows the
arrival chance (16-24% by district plus one percentage point per two heat).
The last three resolved encounters are excluded from the next draw.
No encounter occurs on the debt deadline or when only advancing time.
An unresolved encounter is saved on arrival. Choices and outcomes survive a
reload, and the Street Log records each resolution. Encounter cargo uses
the actual purchase price (zero for recovered goods) in the FIFO ledger.

Banking and profile screens are unfinished;
debug controls are currently visible. Game-rule correctness and balancing
are a separate next-stage audit.

See [the refactor review](docs/refactor-review.md) for the architecture,
validation and queued logic findings, and [UI proposals](docs/ui-review.md)
for suggested visual/interaction changes awaiting approval.
