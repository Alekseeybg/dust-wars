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
3. Choose a destination, advance a day, lie low or take an eligible emergency job. Each costs one day. Travel also costs cash. At rollover the game accrues interest, advances the date, cools Heat when due, updates payment warnings and advances the district markets.
4. On arrival resolve any police incident or encounter, review the first-visit recap when applicable, then deal with any outstanding collection. A player can review and sell cargo before paying. An unresolved collection blocks further time advancement.
5. On the final day the player can trade locally and repay. Ending that day in debt or reaching the missed-payment limit ends the run. Clearing the balance immediately ends collections and opens continued trading.

### What the player can know

| Source       | Information                                                                               | Limit                                                                                 |
| ------------ | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Local Market | Executable quotes, recent trends and supply pressure                                      | A new order can have a different quote.                                               |
| Cargo Hold   | Purchase day, origin, lot price and seven local profit bands                              | A partial sale uses FIFO. The full-holding hint does not predict that partial result. |
| Travel       | Accessible routes, fare, arrival, encounter odds, typical demand and last observed quotes | Old quotes remain visible with a freshness warning.                                   |
| Street Log   | Trades, local results, market shifts and headlines                                        | News gives leads without a live citywide price list.                                  |
| Paid rumors  | Directional comparisons for three to seven products, based on Connections.                | No exact remote quotes or refresh of the visited-market record.                       |

### Geography and progression

The Bronx is home on day one. Harlem and Queens are accessible immediately. Visiting Harlem reveals Manhattan. Visiting Queens can reveal Manhattan, Brooklyn and Long Island. Brooklyn opens paths to Coney Island and Staten Island. Jersey Docks connects to Manhattan and Staten Island. See [the complete graph](../src/data/cities.ts).

An accessible destination can be visited. An unlocked destination has been visited and has market observations. A player can travel directly to either kind from anywhere. The drawn route follows connections. A long route still takes one day.

The Travel screen initially selects the current neighborhood. Public market news appears as a directional marker on affected districts and a headline in the destination panel. Paid price rumors are stored in the Market News log and the most recent report for each selected destination is displayed with its original day. Current and historical information retain distinct freshness labels.

### Risk and recovery

- Ten [encounters](../src/data/encounters.ts) offer choices involving money, cargo, health, heat or information. The player sees blocked choices and their reasons. Pending encounters survive reload.
- Weekly payments count toward the loan. Paying early reduces interest. The player can request one extension per run. Misses accumulate even after later successful payments.
- A player stranded with cargo can sell locally or wait if time permits. An eligible player with no inventory can work for cash. Poor liquidity is an intended tradeoff.
- Health starts at 50. Robbery, checkpoint choices, physical work and repeated missed loan payments can cause injury. At half health or below, injuries cause 25% more damage rounded up. At 20% or below, physical work is unavailable. Ordinary trading, travel and waiting do not automatically damage health.
- Recovery is available from the Actions panel in every neighborhood. Lie Low costs one day and restores up to 5 health while reducing Heat by up to three. Medical Treatment costs $150 cash before Negotiation discounts and one day for up to 20 health. Both advance the usual calendar. The night clinic and diner encounters still offer smaller, immediate healing.
- The first time health reaches zero, emergency treatment immediately restores up to 15 health, takes up to $500 from available cash and displays a persistent illustrated notice. A second collapse ends the campaign, including after debt repayment. Players can review dangerous choice consequences before committing.

### Player profile and progression

The Profile tab shows health condition, injury warnings, emergency treatment status, Heat, day, trade count and permanent reputation. Reputation is earned through productive gameplay and exploration, using a citywide score from 0 to 100. It persists after repayment and loss of cash or cargo. The top bar shows the current rank and score, plus cash and bank savings once banking unlocks. Promotion notifications and Street Log entries acknowledge new ranks. The Profile shows rank progress, the earning rules and planned equipment/contact requirements.

| Reputation | Rank          | Planned opportunities                        |
| ---------: | ------------- | -------------------------------------------- |
|       0–14 | Unknown       | Starting equipment                           |
|      15–34 | Familiar Face | First equipment vendor                       |
|      35–59 | Established   | Intermediate equipment and contacts          |
|      60–99 | Respected     | Advanced equipment and special opportunities |
|        100 | City Legend   | Highest-tier equipment after debt repayment  |

See [reputation earnings](GAME_ECONOMY.md#reputation) for the provisional point values. Reputation represents connections and standing, independently of personal Heat.

Four Chapter I skills advance automatically from Beginner through Apprentice, Experienced, Expert and Master at 0, 5, 12, 22 and 35 experience. Every skill can gain one experience point on a qualifying campaign day. There are no spendable skill points or debt-based mastery requirements. The Profile displays the current benefit, next benefit and progress toward the next threshold.

| Skill         | Earn experience                                                                    | Effect at Master                                                                                     |
| ------------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Trading       | Profitable sales                                                                   | Selling spread falls from 5% to 4%, retaining the $1 minimum deduction.                              |
| Negotiation   | Paid encounter services and merchant offers, medical treatment and loan agreements | 12% discount on eligible services and deals. The same rate will apply to future equipment purchases. |
| Street Smarts | Resolved street encounters                                                         | Safe outcome chance rises from 50% to 60% for the risky robbery and checkpoint choices.              |
| Connections   | First neighborhood visits and paid rumors or merchant offers                       | Price rumors describe up to seven products, using directional comparisons.                           |

Level increases appear in the Street Log and a subtle notification. Progress continues after repayment. Leadership and Management belong to the broader design on hold. The numerical [skill benefits](GAME_ECONOMY.md#skills) are provisional pending final balance.

Equipment progression is planned around cargo capacity, protection, communication and travel benefits. Reputation unlocks equipment progressively, with the highest tier reserved for debt-free players. The preferred proposal uses vendors in selected neighborhoods and allows resale for 30–40% of the price paid. Vendor locations, prices, capacity tiers and effects still require design and balance work.

### Personal Heat

Purchases and sales accumulate weighted exposure. Each 80 exposure points earns one Heat, up to one trade-generated point per day. Common products generate 0.5 points per gram, uncommon 1, other rare products 1.5, and Heroin and Fentanyl 2. Partial exposure carries across days. The Heat meter shows the current risk and exposure toward the next point. Heat falls by one every two elapsed campaign days. Lie Low spends a day to reduce Heat by up to three, alongside regular cooling.

At Heat 4 and above, travel carries a separate police risk shown on the map. A stop confiscates a portion of your cargo, and at maximum Heat an arrest can confiscate it all and cost two days. During custody, the usual interest, market, bank and collection schedules continue. Collections due in custody are missed. Upon release, Heat falls to at most three. The usual defeat rules still apply. Cash and savings are kept during targeted police incidents. Police warnings and unresolved stops or arrests survive reload. See the [economy rules](GAME_ECONOMY.md#personal-heat) for exact odds.

### Personal banking

On day 10 or later, holding at least $5,000 in cash permanently unlocks banking. A one-time illustrated dialog introduces the account. Before unlocking, the Bank screen shows both requirements. Banking is free, instantaneous and accessible in every neighborhood.

The player can deposit up to $5,000 over each seven-day period starting on the unlock day. Withdrawals do not replenish the allowance. Interest at 2% weekly accrues on the closing daily bank balance and is credited when the next banking week begins. Savings are protected from street encounters. Trading, travel and loan repayments require cash on hand. If the collector is due, the player can withdraw before paying.

The bank balance persists after repayment and appears in the campaign results. At weekly settlement, an IRS scrutiny review adds at most one Heat if the player deposited at least $4,000 in two consecutive account periods or reached a balance of $25,000 during the period. The Bank shows the review schedule and applicable risk.

### Chapter completion

The results screen shows trade count, cash, bank balance when unlocked, cargo at local prices and remaining debt. Repayment preserves the campaign, inventory, discoveries, market knowledge, bank account, health and heat. Continued trading works today. The management systems in the following chapters are on hold.

### Campaign goals

The planned Goals section tracks the player's progress toward full Dust Wars completion. Goals are permanent milestones within a campaign, with a count such as 7/20 and a percentage. The debt-cleared screen will show the same progress and offer a way to review remaining goals or continue playing. Completing all goals triggers a separate Chapter I completion screen, with continued sandbox play available afterward. Goals grant recognition and do not award cash or equipment.

Proposed initial goal list (thresholds and names subject to review):

| Goal               | Requirement                                                   |
| ------------------ | ------------------------------------------------------------- |
| First profit       | Complete a profitable sale.                                   |
| Street trader      | Complete 30 trades.                                           |
| Full catalog       | Complete a sale of each of the ten products.                  |
| Citywide business  | Complete a profitable sale in five different neighborhoods.   |
| Trader's fortune   | Earn $10,000 in cumulative net trading profit.                |
| Beyond the Bronx   | Visit five neighborhoods.                                     |
| Know the city      | Discover all nine neighborhoods.                              |
| Word on the street | Obtain a paid price rumor.                                    |
| Street experience  | Resolve ten street encounters.                                |
| Back in shape      | Finish a day at full health and zero Heat on or after day 10. |
| Open for business  | Unlock your bank account.                                     |
| Money at work      | Receive your first bank interest payment.                     |
| Rainy day fund     | Reach a bank balance of $25,000.                              |
| Debt free          | Repay the loan shark in full.                                 |
| Established        | Reach the middle reputation tier.                             |
| City legend        | Reach the highest reputation tier.                            |
| Specialist         | Reach the maximum level in any skill.                         |
| Well equipped      | Unlock every equipment vendor.                                |
| Heavy load         | Obtain the highest cargo capacity upgrade.                    |
| Financial freedom  | Reach $50,000 in combined cash and bank savings.              |

Every goal remains attainable after repayment. Progress uses actual campaign actions, with no resetting of completed goals when cash, health or equipment changes. Existing saves should preserve milestones that can be reconstructed from their campaign history. The goal screen and all notifications will support English and Bulgarian.

## Chapter II — Rise of the Syndicate (on hold)

**First milestone:** acquire a useful asset, recruit one employee, assign work, advance time and receive income with an understandable report of costs and exceptions. This loop should give the player a reason to delegate.

- **Character and finance.** Profile, skills, reputation, banking and equipment can begin during Survival. Reputation opens opportunities independently of heat. Start with one currency, deposits, withdrawals and a ledger. Skill names, upgrade effects and unlock timing remain proposals.
- **Assets and people.** Properties provide storage or business capacity. Vehicles support assignments. Staff require wages, gain experience and can become managers. Limit management capacity so expansion requires choices.
- **Businesses.** Share accounting, staffing, condition, reporting and upgrades. Give each business a distinct decision. Support purchasing existing premises and background renovation. Candidate industries and exact costs remain open.
- **Time and reports.** Keep days as the unit. Longer advances should stop for decisions. Routine work belongs in summaries. Important appointments may require presence until delegated.

## Chapter III — Power Above All (on hold)

**Planned direction.** Grow into this chapter through assets, reputation, contacts and organization size. Rivals compete for opportunities using aggregate resources. Shared local influence, alliances, conflict, city conditions and organizational heat create pressure beyond debt. Recovery can include selling assets or restructuring.

Financial, commercial, territorial and organizational goals are optional paths to victory with continued sandbox play. Thresholds remain open. The [Brooklyn lab](../src/pages/territory-lab) demonstrates rendering only. Its ownership colors and territory count do not define simulation rules.

## Design checks for new features

- What decision does this add, how does the player learn its cost, and what can go wrong?
- Can the player recover, and how does the feature interact with the current chapter's objective?
- Which actions consume a day, which persist, and which belong solely to presentation?
- Can the [simulation](architecture.md) reproduce the outcome without a browser? Can both languages explain it?

Keep the nine neighborhoods and day-based clock. Hourly schedules, manual driving, aging, succession and detailed equipment slots are outside the current scope.
