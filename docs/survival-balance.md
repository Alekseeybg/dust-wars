# Survival balance

Use the [economy reference](GAME_ECONOMY.md) for formulas, [decisions](DECISIONS.md) for alternatives and [simulation results](SIMULATION_RESULTS.md) for historical evidence. The [roadmap](../ROADMAP.md) lists the five playable presets and the default.

## Proposed Chapter I rebalance

**Approved and implemented — 22 December 2026.** The [pre-rebalance baseline](SIMULATION_RESULTS.md#complete-chapter-i-baseline--21-december-2026)
and [Normal browser playthrough](PLAYTESTING.md#pt07--agent-assisted-normal-playthrough-21-december-2026)
supported the following staged plan. Candidate values are historical experiment inputs. The [implemented economy](GAME_ECONOMY.md) and [final evaluation](SIMULATION_RESULTS.md#chapter-i-rebalance--22-december-2026) document the selected values and remaining playtesting questions.

### 1. Prevent permanent post-repayment dead ends

- Offer the existing constrained street job in debt-free Building when combined
  cash and bank balance are below $200, cargo is empty and health permits work.
- Present a working-capital warning when repayment or an equipment purchase leaves
  very little liquid cash. Preserve the player's choice to make the transaction.
- Confirm that $0 cash, empty cargo, zero bank balance and poor health can recover
  through the legal sequence of rest, work and modest trades. Do not give free
  arbitrary cash or remove the consequences of mistakes.

### 2. Make market decisions less predictable and broaden good strategies

- First compare existing prices with demand weight reduced from 0.65 to 0.55 and
  0.45, and premium supply impact multiplied by 1.15 and 1.30. Compare premium
  recovery rates of 0.12–0.16 against the current 0.16.
- Compare slightly higher volatility/opportunity magnitude for cheaper products
  (roughly 10–20% over current values) with the existing market-news schedule.
  Preserve fixed order quotes and the prohibition on same-day trading exploits.
- Prefer a balance where selective full cargo, mixed baskets, and smaller but
  profitable orders can all work on Normal, while repeating the same high-margin
  route becomes less reliable. Check product diversity and the age of market
  information, alongside income per day and winning probability.
- Evaluate the premium-heavy Normal strategy against the target range before
  changing debt or deadlines. Do not lower all margins indiscriminately.

### 3. Calibrate difficulty, debt and financial choices

Keep the five approved starting debts and deadlines initially. Tune economy and
collection schedules first. Compare the current $100 first weekly payment and
$50 increment against $150–$200 and $75–$100, with lighter Casual terms or
difficulty scaling if necessary. Compare current 1% daily interest to alternatives
only after market tuning. Banking should protect cash and support a reserve, but
not reward waiting until the deadline more than sensible voluntary repayment.

Provisional informed-strategy targets for held-out seed runs:

| Preset    | Target win rate | Pacing                                     |
| --------- | --------------: | ------------------------------------------ |
| Casual    |          90–99% | Forgiving, room for recovery               |
| Normal    |          65–85% | Median successful repayment near day 35–45 |
| Hard      |          40–65% | Planning and recovery matter               |
| Very Hard |          20–40% | Little room for repeated mistakes          |
| Hardcore  |           5–20% | Strong play required, still winnable       |

These are tuning objectives for the informed policies, not quotas for every
strategy or estimates of human win rates. Random trading remains a negative
control; a mixed or small-order player should have a credible route to survival
on Normal. Early overpayment should remain recoverable with an appropriate day cost.

### 4. Make risk, recovery and equipment meaningful

- Keep Heat's current strong punishment for reckless trips at maximum Heat.
  Compare premium exposure at the current multiplier 2 versus 2.2–2.5 and
  intermediate checkpoint tiers slightly stronger (for example 2.5/5/10% versus
  3/7/12%). Tune this after market margins rather than stacking penalties blindly.
- Make threatened inventory, time, cash and health meaningful decisions. Review
  risk-free encounter choices and repetition, especially for well-funded players.
  Compare damage and treatment costs only after adding varied encounter policies;
  keep medical recovery affordable and avoid arbitrary one-event defeats.
- Compare bag prices and benefits using paired runs. The 50g bag improved Hardcore
  wins from 6/64 to 18/64, whereas the 60g bag gave little extra benefit. Try $1,200
  / $1,500–$1,800 for the first bag and $3,000–$3,500 for the second alongside
  the existing benefits, and measure repayment timing and cost recovery. Evaluate
  protection and travel gear separately from cargo; tune skill benefits and rank
  unlock timing only where the evidence supports a change.

### 5. Shorten and improve post-repayment progression

- Preserve the distinct debt-cleared and 100% completion moments. Target roughly
  30–50 additional campaign days for a goal-focused Normal player, instead of the
  observed median 64–68, with room for voluntary sandbox play.
- Compare financial targets of $15,000–$20,000 savings and $35,000–$40,000 liquid
  wealth against today's $25,000 and $50,000; retain the existing targets in an
  alternative run and compare the weekly deposit cap as a separate variable.
- Keep catalog, rumor, rank, skill and equipment goals explicit. Make the route to
  a paid rumor and final cargo kit easy to discover. Do not turn milestones into
  automatic awards for trading the same product indefinitely.

### 6. Validate and decide

Run the same matched-seed grids after each stage. Compare changed values with the
baseline and held-out seeds. Record strategy-specific win rates, payoff timing,
misses, stops/arrests, health, item purchase timing, goals and viable recovery.
Check a browser Normal run and representative Hard/Hardcore cases, including
repayment and the post-payoff continuation. Invite owner playthroughs for challenge,
comprehension and enjoyment before declaring the final balance milestone complete.
Only then revisit the full-screen interface redesign. Automated grid validation is complete; owner playtesting remains open.

## Balance goals

| Question                     | What to compare                                                                | Warning sign                                                                |
| ---------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| Can a capable player repay?  | Wins and payoff days by preset, partial payments and completion method         | One strategy always clears early or viable play requires a single route.    |
| Is the city worth exploring? | Destinations after discovery, use of old observations and reactions to stories | Players shuttle between two districts regardless of local changes.          |
| Can a player recover?        | Zero-cash and bad-trade starts, time to resume trading, payment misses         | Selling inventory and emergency jobs leave no feasible next action.         |
| Does volume matter?          | 10 g, 20 g and full-capacity policies, repeated deliveries, split orders       | Small purchases feel punitive or splitting orders bypasses pressure.        |
| Are encounters worthwhile?   | Frequency, repeated choices, financial effects and player comments             | Players dismiss choices automatically or lose a viable run to one incident. |

## Decisions to revisit

The original options remain useful when comparing new balance proposals.

| System          | Selected                                       | Alternatives                                                       |
| --------------- | ---------------------------------------------- | ------------------------------------------------------------------ |
| Trade pricing   | 5% spread with volume impact                   | No spread with volume impact, or 10% spread                        |
| Local markets   | Moderate specialization and temporary swings   | Strong permanent specialties, or predominantly event-driven prices |
| Saturation      | Noticeable after two or three large deliveries | Mild pressure, or saturation after one large load                  |
| Living expenses | None                                           | Fixed $20 to $30 per day, or wealth-based costs                    |
| Bankruptcy      | Street jobs in both phases                     | Immediate loss, emergency loans, or jobs plus loans                |

## Rules and tradeoffs

- Cargo capacity was reduced from 100 g to 40 g for new runs. Existing saves keep their inventory and capacity. Monitor how any future capacity upgrade changes the payoff curve.
- The supply model gives light orders room while discouraging repeated bulk deliveries. Product-specific pressure and recovery now make premium trades saturate faster and remain saturated longer than common products. See the [current values](GAME_ECONOMY.md#orders-and-inventory).
- Fixed order quotes made receipts understandable. Preserve the opening-price bounds and spread when adjusting supply recovery.
- More frequent outer-market stories help offset longer fares. Test fare and opportunity changes together.
- Weekly payments can reduce interest enough to offset added cash pressure. Compare voluntary payers, players who wait, and deliberate misses separately.
- The [PT06 follow-up](SIMULATION_RESULTS.md#implemented-market-risk-balance) added weighted personal Heat, faster local refreshes, and temporary shortage and surplus stories for affordable products. Compare repeated premium routes, broader product selection and recovery-focused strategies in the next playthrough.
- Health and recovery use provisional treatment costs, injury damage and one emergency treatment per campaign. Include recovery days, medical spending, critical-health work restrictions and injury defeats in the complete Chapter I balance pass. Earlier simulation results precede this system.
- Reputation uses permanent, capped points and a once-per-day profitable-sale award. Compare rank timing against equipment and skill availability, the loan deadline and the post-repayment goals when all systems are implemented.
- Four automatically improving skills affect margins, service costs, risky encounter outcomes and market intelligence. Evaluate how their progression interacts with each difficulty, vendor discounts and the goals needed for 100% completion. Historical simulations predate these skill benefits.
- Equipment adds an optional use for working capital. Compare campaigns with no equipment, early 50 g purchase, later 60 g purchase and mixed protective, communication and travel equipment across all difficulties. Track rank and vendor unlock days, time to recover purchase cost, resale for liquidity, report frequency, encounter outcomes and repayment days. Evaluate 80 g capacity in the post-repayment sandbox. The existing simulation results predate this milestone.
- Campaign goals add optional objectives before and after the debt deadline. Measure how many goals an ordinary player reaches naturally, the time from repayment to 100%, whether the banking and equipment targets create interesting choices, and whether any goal encourages repetitive activity. Revisit the goals that dominate post-repayment time after observations from complete campaigns.

## Weekly collection simulation

The complete [weekly comparison and additional scenarios](SIMULATION_RESULTS.md#weekly-collection-simulation) are archived with their original assumptions.

## Historical simulation snapshot

The [earlier rebalance table](SIMULATION_RESULTS.md#historical-simulation-snapshot) predates fixed order quotes. See the [difficulty grid](SIMULATION_RESULTS.md#difficulty-grid) for the later preset study.
