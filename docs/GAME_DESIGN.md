# Power Above All · Game design

Living design reference · 21 December 2026

The player starts as a trader with a debt and eventually runs an organization. Each chapter changes the decisions the player makes. A larger inventory alone should never stand in for progression.

Use the [roadmap](../ROADMAP.md) for delivery status, [economy](GAME_ECONOMY.md) for current values and [decisions](DECISIONS.md) for alternatives. The [December 2026 design PDF](Power_Above_All_Game_Design_v2.0_Compact.pdf) records the original scope. Keep later agreements here and record meaningful changes in the decision log.

## Chapter I — Dust Wars

**Playable today.** Clear the loan before the deadline while keeping enough cash for travel, inventory and collections. The central decision is how much working capital to keep when every outstanding dollar accrues interest.

### Starting and returning

The main menu offers New Game and, when a campaign exists, Continue or View results. The [difficulty selector](../ROADMAP.md#new-game-and-difficulty) defaults to Normal and previews the debt and deadline. It creates a save only on Start game. Replacing an existing save requires confirmation. The logo returns to the menu. After defeat, Start new run opens the same selector.

### Interactive tutorial

New Game enables the tutorial by default. A street contact guides the player through buying 10 g of Opium in the Bronx, reviewing cargo, traveling to Harlem and selling the entire holding at a guaranteed profit after the fare. A second trip to newly accessible Manhattan triggers the Lost Wallet encounter with its normal choices and consequences. The remaining lessons explain the debt, weekly collections, health, Heat, reputation, Street Log, banking, skills, equipment and campaign goals.

Only the current tutorial actions are available until the player finishes or selects Skip tutorial. The guide moves beside the current action and can be repositioned by dragging its portrait or progress strip. Double-click the drag handle to restore its automatic position. The game preserves the actual trades, travel costs, interest, encounter outcomes and progression. A completed tutorial leaves the player in Manhattan on day 3. Skipping keeps committed actions and resumes ordinary gameplay. Disabling the checkbox starts a regular campaign with seeded market prices and normal encounter chances. Continue resumes a saved tutorial at its current step. Existing campaigns begin without a tutorial.

### A day in Survival

1. Read the local market, remaining cash, cargo, collection target and deadline. Review the Street Log for news from other neighborhoods.
2. Trade locally or pay down debt. These actions, inspecting cargo and checking the map consume no time. Sell the oldest purchases first. Check All estimates the result of selling each complete holding locally.
3. Choose a destination, advance a day, lie low or take an eligible emergency job. Each costs one day. Travel also costs cash. At rollover the game accrues interest, advances the date, cools Heat when due, updates payment warnings and advances the district markets.
4. On arrival resolve any police incident or encounter, review the first-visit recap when applicable, then deal with any outstanding collection. A player can review and sell cargo before paying. An unresolved collection blocks further time advancement.
5. On the final day the player can trade locally and repay. Ending that day in debt or reaching the missed-payment limit ends the run. Clearing the balance immediately ends collections and opens continued trading.

### What the player can know

| Source       | Information                                                                                                                    | Limit                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| Local Market | Executable quotes, recent trends and supply pressure                                                                           | A new order can have a different quote.                                               |
| Cargo Hold   | Purchase day, origin, lot price and seven local profit bands                                                                   | A partial sale uses FIFO. The full-holding hint does not predict that partial result. |
| Travel       | Accessible routes, fare, arrival, encounter odds, typical demand and last observed quotes                                      | Old quotes remain visible with a freshness warning.                                   |
| Street Log   | Trades, local results, market shifts and headlines                                                                             | News gives leads without a live citywide price list.                                  |
| Paid rumors  | Directional comparisons for three to seven products, based on Connections, with up to two extra for equipped handset requests. | No exact remote quotes or refresh of the visited-market record.                       |

### Geography and progression

The Bronx is home on day one. Harlem and Queens are accessible immediately. Visiting Harlem reveals Manhattan. Visiting Queens can reveal Manhattan, Brooklyn and Long Island. Brooklyn opens paths to Coney Island and Staten Island. Jersey Docks connects to Manhattan and Staten Island. See [the complete graph](../src/data/cities.ts).

An accessible destination can be visited. An unlocked destination has been visited and has market observations. A player can travel directly to either kind from anywhere. The drawn route follows connections. A long route still takes one day.

The Travel screen initially selects the current neighborhood. Public market news appears as a directional marker on affected districts and a headline in the destination panel. Paid price rumors are stored in the Market News log and the most recent report for each selected destination is displayed with its original day. Current and historical information retain distinct freshness labels.

### Risk and recovery

- Ten [encounters](../src/data/encounters.ts) offer choices involving money, cargo, health, heat or information. The player sees blocked choices and their reasons. Pending encounters survive reload.
- Weekly payments count toward the loan. Paying early reduces interest. The player can request one extension per run. Misses accumulate even after later successful payments.
- A player stranded with cargo can sell locally or wait if time permits. An eligible player with no inventory can work for cash in Survival and after repayment. Repayment and equipment purchase warnings identify low working capital without blocking the choice. Poor liquidity is an intended tradeoff.
- Health starts at 50. Robbery, checkpoint choices, physical work and repeated missed loan payments can cause injury. At half health or below, injuries cause 25% more damage rounded up. At 20% or below, physical work is unavailable. Ordinary trading, travel and waiting do not automatically damage health.
- Recovery is available from the Actions panel in every neighborhood. Lie Low costs one day and restores up to 5 health while reducing Heat by up to three. Medical Treatment costs $175 cash before Negotiation discounts and one day for up to 20 health. Both advance the usual calendar. The night clinic and diner encounters still offer smaller, immediate healing.
- The first time health reaches zero, emergency treatment immediately restores up to 15 health, takes up to $500 from available cash and displays a persistent illustrated notice. A second collapse ends the campaign, including after debt repayment. Players can review dangerous choice consequences before committing.

### Player profile and progression

The Profile tab shows health condition, injury warnings, emergency treatment status, Heat, day, trade count and permanent reputation. Reputation is earned through productive gameplay and exploration, using a citywide score from 0 to 100. It persists after repayment and loss of cash or cargo. The top bar shows the current rank and score, plus cash and bank savings once banking unlocks. Promotion notifications and Street Log entries acknowledge new ranks. The Profile shows rank progress, earning rules and equipment vendor requirements.

| Reputation | Rank          | Equipment opportunities                      |
| ---------: | ------------- | -------------------------------------------- |
|       0–14 | Unknown       | Starting equipment                           |
|      15–34 | Familiar Face | First equipment vendor                       |
|      35–59 | Established   | Intermediate equipment and contacts          |
|      60–99 | Respected     | Advanced equipment and special opportunities |
|        100 | City Legend   | Highest-tier equipment after debt repayment  |

See [reputation earnings](GAME_ECONOMY.md#reputation) for the provisional point values. Reputation represents connections and standing, independently of personal Heat.

Four Chapter I skills advance automatically from Beginner through Apprentice, Experienced, Expert and Master at 0, 5, 12, 22 and 35 experience. Every skill can gain one experience point on a qualifying campaign day. There are no spendable skill points or debt-based mastery requirements. The Profile displays the current benefit, next benefit and progress toward the next threshold.

| Skill         | Earn experience                                                                                           | Effect at Master                                                                        |
| ------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Trading       | Profitable sales                                                                                          | Selling spread falls from 5% to 4%, retaining the $1 minimum deduction.                 |
| Negotiation   | Paid encounter services, merchant offers, medical treatment, equipment, paid requests and loan agreements | 12% discount on eligible services and deals, including equipment purchases.             |
| Street Smarts | Resolved street encounters                                                                                | Safe outcome chance rises from 50% to 60% for the risky robbery and checkpoint choices. |
| Connections   | First neighborhood visits and paid rumors or merchant offers                                              | Price rumors describe up to seven products, using directional comparisons.              |

Level increases appear in the Street Log and a subtle notification. Progress continues after repayment. Leadership and Management belong to the broader design on hold. The numerical [skill benefits](GAME_ECONOMY.md#skills) were retained in the Chapter I rebalance.

### Equipment and cargo upgrades

**Implemented, 21 December 2026.** Equipment gives the player reasons to invest cash before repayment and new opportunities afterward. There are four categories and twelve purchasable items. The player begins with 40 g capacity, ordinary clothing, street contacts and standard travel fares. All catalog values below are provisional for final balancing.

#### Vendor progression

| Neighborhood | Vendor                         | Reputation and other requirements         |
| ------------ | ------------------------------ | ----------------------------------------- |
| Harlem       | Street outfitter               | Familiar Face (15)                        |
| Queens       | Electronics and transport shop | Established (35)                          |
| Jersey Docks | Dockside supplier              | Respected (60)                            |
| Manhattan    | Private supplier               | City Legend (100) and full loan repayment |

The vendor directory shows the next locked vendor and known vendors. The player must meet the reputation and debt requirements and have visited the district to unlock the vendor permanently. Equipment purchases require presence at the item's vendor. If the player has already visited the neighborhood, reaching the required rank or clearing the debt unlocks the vendor immediately. Vendor leads appear in Profile, on rank promotions and in the Travel destination panel. Stock and prices are fixed and shared across difficulty settings.

#### Equipment catalog

Prices are in US dollars before Negotiation. Protection values reduce physical damage from robbery and risky checkpoint choices, subject to the normal condition multiplier. Travel values reduce the ordinary fare and encounter odds. All handsets allow a paid directional rumor every three days, with higher tiers expanding the report.

| Category      | Item                       | Vendor       | Base price | Benefit                            |
| ------------- | -------------------------- | ------------ | ---------: | ---------------------------------- |
| Cargo         | Reinforced shoulder bag    | Harlem       |     $1,200 | 50 g total capacity                |
| Cargo         | Large courier bag          | Jersey Docks |     $2,800 | 60 g total capacity                |
| Cargo         | Heavy-duty cargo kit       | Manhattan    |     $6,500 | 80 g total capacity                |
| Protection    | Reinforced jacket          | Harlem       |       $250 | Reduce applicable base damage by 2 |
| Protection    | Protective vest            | Jersey Docks |       $750 | Reduce applicable base damage by 4 |
| Protection    | Heavy protective vest      | Manhattan    |     $1,800 | Reduce applicable base damage by 6 |
| Communication | Basic handset              | Queens       |       $500 | Paid rumor every 3 days            |
| Communication | Contact handset            | Jersey Docks |     $1,250 | Same interval, +1 product          |
| Communication | Private contact handset    | Manhattan    |     $3,000 | Same interval, +2 products         |
| Travel        | Discount transit pass      | Queens       |       $300 | 20% lower fares, −1 pp encounters  |
| Travel        | Car service membership     | Jersey Docks |       $650 | 35% lower fares, −2 pp encounters  |
| Travel        | Private driver arrangement | Manhattan    |     $1,800 | 50% lower fares, −3 pp encounters  |

#### Gameplay rules

- Purchased items remain in a separate equipment inventory. The player can own one of each catalog item and equip one item in each of the four category slots. Equipping another item in the same slot returns the former item to unequipped inventory. Benefits apply only while equipped. Purchases can skip earlier tiers. The four equipped category benefits can operate together. Equipment is persistent and does not occupy trade cargo space.
- Cargo upgrades set total capacity to the indicated tier. Existing cargo lots and their purchase history remain intact. Standard supply pressure, price and weighted Heat rules apply to the larger orders. New campaigns retain the 40 g starting capacity. Legacy campaigns with a larger saved base capacity retain that capacity as a minimum, including after a resale; equipment can still count toward progression milestones.
- Protection subtracts 2, 4 or 6 from applicable base damage, with a minimum of 1, before the existing injury multiplier and rounding. For example, a healthy player with a basic jacket takes 6 instead of 8 damage after a failed robbery escape. The Street Smarts success chance still applies. Job injuries, collection penalties and targeted police confiscation or arrest retain their current rules.
- Communication adds an optional Request rumor action on Travel for a selected previously visited neighborhood other than the current one. It costs the existing $15 base rumor price, discounted by Negotiation, and returns a report covering 3–7 products depending on Connections, with one or two additional products on the higher-tier devices. It consumes no time and respects a saved three-day interval since the last equipment-requested report across all devices and locations. Existing random rumor encounters remain available. Paid requests qualify for Negotiation and Connections experience under their daily caps. Reports appear with their day in Market News and the selected destination panel, preserving remembered prices and directional comparisons.
- The travel benefit discounts the existing rounded and capped fare, rounding the final cost to whole dollars with a minimum of $1. It also reduces ordinary arrival encounter odds by 1, 2 or 3 percentage points, depending on tier. Every trip still takes one day. Targeted police incident probabilities, destination availability and custody consequences retain their current rules. Transport memberships represent access to services.

#### Purchase and resale

- Purchases, equipping, unequipping and resale are instantaneous. Purchases and sales use cash on hand. A purchase earns Negotiation experience under its current daily cap and applies the discount earned before that purchase (0%, 3%, 6%, 9% or 12%). Equipment actions have their own Street Log events and do not count as profitable product trades or generate trade Heat.
- Any unlocked vendor in the player's current neighborhood buys back equipment in any category for 35% of the discounted purchase price, rounded to the nearest dollar. For example, a $1,200 bag costs $1,128 at Negotiation level 3 and can later be sold for $395. Prices stay consistent between vendors.
- A purchase adds an item to inventory, with an explicit Equip action. Preview price, discount, resale value and projected cash for the relevant transaction before confirmation. Selling an equipped item also clears its slot. Block any sale, unequip or replacement that would reduce capacity below the grams currently held, with an explanation to sell cargo first.
- Existing mandatory decisions take precedence. During collection review, allow local equipment resale to raise repayment cash and defer new equipment purchases until the collection is resolved. After a successful sale, the player can use the proceeds for loan payments. Warn about spending cash needed for imminent collections or repayment on the final day. Keep the existing ability to make decisions about liquidity.
- Equipment survives ordinary travel, street encounters, police incidents and full loan repayment. Vendors, owned items, equipped slots and the rumor interval are saved within the campaign. Equipment has no durability or running costs. Recorded vendor unlocks and purchases provide permanent evidence for campaign goals, including if an item is subsequently sold.

#### Balance rationale

A 50 g capacity is a 25% increase over the starter hold, 60 g is a 50% increase, and 80 g doubles the initial capacity. At a hypothetical net margin of $15 per gram, the first upgrade's additional 10 g earns up to $150 per fully profitable delivery before travel, interest and market pressure, making the $1,200 initial price a substantial choice. The second upgrade is deliberately expensive and later in the reputation progression. The 80 g tier gives a post-repayment investment objective without doubling capacity during the initial debt challenge. Communication offers optional information on a chosen market while preserving uncertainty. Protection and travel reduce operating risks and costs in smaller increments. The rebalance compared upgrade timing, purchase rates, debt clearance and post-repayment play across seeded strategies.

#### Interface

The Profile has an Equipment view alongside Overview and Skills. Four illustrated equipment slots show the active items, and the equipment inventory contains all owned items with Equip, Unequip and Sell actions. The local shop shows compact stock rows with illustrated thumbnails, prices, discounts and benefits. A directory shows vendors, their neighborhoods and actionable unlock requirements. The Travel destination panel shows vendor leads and the Actions panel offers an equipment shop shortcut in a vendor neighborhood. The Cargo Hold meter, Travel fare and encounter consequences reflect equipped items immediately. See [art direction](ART_DIRECTION.md#equipment) for the visual treatment.

### Personal Heat

Purchases and sales accumulate weighted exposure. Each 80 exposure points earns one Heat, up to one trade-generated point per day. Common products generate 0.5 points per gram, uncommon 1, other rare products 1.5, and Heroin and Fentanyl 2. Partial exposure carries across days. The Heat meter shows the current risk and exposure toward the next point. Heat falls by one every two elapsed campaign days. Lie Low spends a day to reduce Heat by up to three, alongside regular cooling.

At Heat 4 and above, travel carries a separate police risk shown on the map. A stop confiscates a portion of your cargo, and at maximum Heat an arrest can confiscate it all and cost two days. During custody, the usual interest, market, bank and collection schedules continue. Collections due in custody are missed. Upon release, Heat falls to at most three. The usual defeat rules still apply. Cash and savings are kept during targeted police incidents. Police warnings and unresolved stops or arrests survive reload. See the [economy rules](GAME_ECONOMY.md#personal-heat) for exact odds.

### Personal banking

On day 10 or later, holding at least $5,000 in cash permanently unlocks banking. A one-time illustrated dialog introduces the account. Before unlocking, the Bank screen shows both requirements. Banking is free, instantaneous and accessible in every neighborhood.

The player can deposit up to $5,000 over each seven-day period starting on the unlock day. Withdrawals do not replenish the allowance. Interest at 2% weekly accrues on the closing daily bank balance and is credited when the next banking week begins. Savings are protected from street encounters. Trading, travel and loan repayments require cash on hand. If the collector is due, the player can withdraw before paying.

The bank balance persists after repayment and appears in the campaign results. At weekly settlement, an IRS scrutiny review adds at most one Heat if the player deposited at least $4,000 in two consecutive account periods or reached a balance of $25,000 during the period. The Bank shows the review schedule and applicable risk.

### Chapter completion

The debt-cleared results screen shows trade count, cash, bank balance when unlocked, cargo at local prices, remaining debt and campaign goal completion. Repayment preserves the campaign, inventory, discoveries, market knowledge, bank account, health and Heat. Review Goals opens the Profile checklist, and Continue trading resumes the run without interest or a deadline. The management systems in the following chapters are on hold.

### Campaign goals

The Goals section in Profile tracks the player's progress toward full Dust Wars completion. Goals are permanent milestones within a campaign, with a count such as 7/20 and a percentage. Twenty goals are grouped into Trading, Street life, Finances and Character progression. Each goal displays its requirement and completion status, with numerical progress where applicable. Filter the list by all, remaining or completed goals. New achievements appear in the Street Log and a gameplay notification. The debt-cleared screen shows the same progress and offers a way to review remaining goals or continue trading. Goals grant recognition and do not award cash or equipment.

When a debt-free player completes all twenty goals, the illustrated Chapter I completion result celebrates 100% with the campaign difficulty, completion day, trade count, cash, bank balance and cumulative net trading profit. The recorded statistics remain fixed as the player continues. Continue sandbox resumes the same campaign, with trading, travel, banking, equipment, health, Heat and encounters active. The completion celebration waits for outstanding gameplay dialogs and returns after a reload until acknowledged. View the original result again in Profile → Goals. Debt-free saves already at 100% from an earlier version receive a result using the restored day and statistics.

Implemented goal list (thresholds remain provisional for final balancing):

| Goal               | Requirement                                                 |
| ------------------ | ----------------------------------------------------------- |
| First profit       | Complete a profitable sale.                                 |
| Street trader      | Complete 30 trades.                                         |
| Full catalog       | Complete a sale of each of the ten products.                |
| Citywide business  | Complete a profitable sale in five different neighborhoods. |
| Trader's fortune   | Earn $10,000 in cumulative net trading profit.              |
| Beyond the Bronx   | Visit five neighborhoods.                                   |
| Know the city      | Discover all nine neighborhoods.                            |
| Word on the street | Obtain a paid price rumor.                                  |
| Street experience  | Resolve ten street encounters.                              |
| Back in shape      | Finish day 10 or later with full health and zero Heat.      |
| Open for business  | Unlock your bank account.                                   |
| Money at work      | Receive your first bank interest payment.                   |
| Rainy day fund     | Reach a bank balance of $12,000.                            |
| Debt free          | Repay the loan shark in full.                               |
| Established        | Reach the middle reputation tier.                           |
| City legend        | Reach the highest reputation tier.                          |
| Specialist         | Reach the maximum level in any skill.                       |
| Well equipped      | Unlock every equipment vendor.                              |
| Heavy load         | Purchase the highest cargo capacity upgrade.                |
| Financial freedom  | Reach $25,000 in combined cash and bank savings.            |

Every goal remains attainable after repayment. Progress uses committed campaign actions and the best recorded cumulative net trading profit, bank balance and combined wealth. The full-health and zero-Heat goal is checked after ending day 10 or later, following daily rollover and before any arrival encounter. Buying the highest cargo item qualifies even if it is later unequipped or sold. Paid street rumors and handset requests both qualify for Word on the street. The goal checklist identifies paid rumors and the final vendor in Manhattan. Completed goals remain recorded when cash, health or equipment changes. Existing saves reconstruct milestones supported by saved state and structured campaign history, without replaying achievement notifications. Older text-only log entries provide a trade count when identifiable. The goal screen and notifications support English and Bulgarian.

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

Keep the nine neighborhoods and day-based clock. Hourly schedules, manual driving, aging, succession and granular equipment slot management are outside the current scope. Chapter I uses four equipment categories.
