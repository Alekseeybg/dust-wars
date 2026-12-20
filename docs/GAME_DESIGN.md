# Power Above All · Game design

Living design reference · 20 December 2026

The player starts as a trader with a debt and eventually runs an organization. Each chapter changes the decisions the player makes. A larger inventory alone should never stand in for progression.

Use the [roadmap](../ROADMAP.md) for delivery status, [economy](GAME_ECONOMY.md) for current values and [decisions](DECISIONS.md) for alternatives. The [December 2026 design PDF](Power_Above_All_Game_Design_v2.0_Compact.pdf) records the original scope. Keep later agreements here and record meaningful changes in the decision log.

## Chapter I — Dust Wars

**Playable today.** Clear the loan before the deadline while keeping enough cash for travel, inventory and collections. The central decision is how much working capital to keep when every outstanding dollar accrues interest.

### Starting and returning

The main menu offers New Game and, when a campaign exists, Continue or View results. The [difficulty selector](../ROADMAP.md#new-game-and-difficulty) defaults to Normal and previews the debt and deadline. It creates a save only on Start game. Replacing an existing save requires confirmation. The logo returns to the menu. After defeat, Start new run opens the same selector.

### A day in Survival

1. Read the local market, remaining cash, cargo, collection target and deadline. Review the Street Log for news from other neighborhoods.
2. Trade locally or pay down debt. These actions, inspecting cargo and checking the map consume no time. Sell the oldest purchases first. Check All estimates the result of selling each complete holding locally.
3. Choose a destination, advance a day or take an eligible emergency job. Each costs one day. Travel also costs cash. At rollover the game accrues interest, advances the date, updates payment warnings and advances the district markets.
4. On arrival resolve any encounter, review the first-visit recap when applicable, then deal with any outstanding collection. A player can review and sell cargo before paying. An unresolved collection blocks further time advancement.
5. On the final day the player can trade locally and repay. Ending that day in debt or reaching the missed-payment limit ends the run. Clearing the balance immediately ends collections and opens continued trading.

### What the player can know

| Source       | Information                                                                               | Limit                                                                                 |
| ------------ | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Local Market | Executable quotes, recent trends and supply pressure                                      | A new order can have a different quote.                                               |
| Cargo Hold   | Purchase day, origin, lot price and seven local profit bands                              | A partial sale uses FIFO. The full-holding hint does not predict that partial result. |
| Travel       | Accessible routes, fare, arrival, encounter odds, typical demand and last observed quotes | Old quotes remain visible with a freshness warning.                                   |
| Street Log   | Trades, local results, market shifts and headlines                                        | News gives leads without a live citywide price list.                                  |
| Paid rumors  | Directional comparisons for three products                                                | No exact remote quotes or refresh of the visited-market record.                       |

### Geography and progression

The Bronx is home on day one. Harlem and Queens are accessible immediately. Visiting Harlem reveals Manhattan. Visiting Queens can reveal Manhattan, Brooklyn and Long Island. Brooklyn opens paths to Coney Island and Staten Island. Jersey Docks connects to Manhattan and Staten Island. See [the complete graph](../src/data/cities.ts).

An accessible destination can be visited. An unlocked destination has been visited and has market observations. A player can travel directly to either kind from anywhere. The drawn route follows connections. A long route still takes one day.

### Risk and recovery

- Ten [encounters](../src/data/encounters.ts) offer choices involving money, cargo, health, heat or information. The player sees blocked choices and their reasons. Pending encounters survive reload.
- Weekly payments count toward the loan. Paying early reduces interest. The player can request one extension per run. Misses accumulate even after later successful payments.
- A player stranded with cargo can sell locally or wait if time permits. An eligible player with no inventory can work for cash. Poor liquidity is an intended tradeoff.
- Health and heat already affect choices and encounters. Broader medical and police systems remain open design work.

### Personal banking

On day 10 or later, holding at least $5,000 in cash permanently unlocks banking. A one-time illustrated dialog introduces the account. Before unlocking, the Bank screen shows both requirements. Banking is free, instantaneous and accessible in every neighborhood.

The player can deposit up to $5,000 over each seven-day period starting on the unlock day. Withdrawals do not replenish the allowance. Interest at 2% weekly accrues on the closing daily bank balance and is credited when the next banking week begins. Savings are protected from street encounters. Trading, travel and loan repayments require cash on hand. If the collector is due, the player can withdraw before paying.

The bank balance carries into Building and appears in the campaign results. Banking does not currently change personal Heat.

### Chapter handoff

The results screen shows trade count, cash, bank balance when unlocked, cargo at local prices and remaining debt. Repayment preserves the campaign, inventory, discoveries, market knowledge, bank account, health and heat. Continued trading works today. Management systems below are planned.

## Chapter II — Rise of the Syndicate

**First milestone:** acquire a useful asset, recruit one employee, assign work, advance time and receive income with an understandable report of costs and exceptions. This loop should give the player a reason to delegate.

- **Character and finance.** Profile, skills, reputation, banking and equipment can begin during Survival. Reputation opens opportunities independently of heat. Start with one currency, deposits, withdrawals and a ledger. Skill names, upgrade effects and unlock timing remain proposals.
- **Assets and people.** Properties provide storage or business capacity. Vehicles support assignments. Staff require wages, gain experience and can become managers. Limit management capacity so expansion requires choices.
- **Businesses.** Share accounting, staffing, condition, reporting and upgrades. Give each business a distinct decision. Support purchasing existing premises and background renovation. Candidate industries and exact costs remain open.
- **Time and reports.** Keep days as the unit. Longer advances should stop for decisions. Routine work belongs in summaries. Important appointments may require presence until delegated.

## Chapter III — Power Above All

**Planned direction.** Grow into this chapter through assets, reputation, contacts and organization size. Rivals compete for opportunities using aggregate resources. Shared local influence, alliances, conflict, city conditions and organizational heat create pressure beyond debt. Recovery can include selling assets or restructuring.

Financial, commercial, territorial and organizational goals are optional paths to victory with continued sandbox play. Thresholds remain open. The [Brooklyn lab](../src/pages/territory-lab) demonstrates rendering only. Its ownership colors and territory count do not define simulation rules.

## Design checks for new features

- What decision does this add, how does the player learn its cost, and what can go wrong?
- Can the player recover, and how does the feature interact with the current chapter's objective?
- Which actions consume a day, which persist, and which belong solely to presentation?
- Can the [simulation](architecture.md) reproduce the outcome without a browser? Can both languages explain it?

Keep the nine neighborhoods and day-based clock. Hourly schedules, manual driving, aging, succession and detailed equipment slots are outside the current scope.
