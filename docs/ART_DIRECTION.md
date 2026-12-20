# Power Above All · Art direction

Current visual reference · 20 December 2026

The approved direction is a gritty New York crime graphic novel. Use the existing Market, especially its illustrated banner and sidebars, and Travel as the style references. Preserve the generated logo and existing artwork during UI changes unless a replacement is requested.

[New Game](screenshots/new-game.jpg) · [Market and cargo](screenshots/market.jpg) · [Travel and destination](screenshots/travel.jpg) · [Street robbery](screenshots/encounter.jpg) · [Logo notes](logo.md)

The campaign menu uses the Bronx skyline, protagonist, original seal and a tilted gold masthead. The illustration moves above the choices on narrow screens. Serve local English and Cyrillic font subsets with their licenses. Preserve the PNG and JPEG originals alongside optimized WebP derivatives, including full-resolution map textures.

The [Bank](screenshots/bank.jpg) uses the wallet illustration in its masthead, charcoal panels and a prominent gold bank balance with accrued interest and the next payout. Cash on hand is secondary. One compact transfer form provides a Deposit/Withdraw selector, quick amounts and projected balances. The deposit allowance meter shows deposited, remaining and reset values in Deposit mode. The ledger sits alongside the transfer form when enough space is available. Deposits use moss, withdrawals use wine and interest credits use amber. The account and ledger stack on narrow screens. Unlock progress and the [illustrated notification](screenshots/bank-unlock.jpg) use the same presentation as other campaign milestones.

## Illustration

Use believable anatomy, angular silhouettes and readable staging. Draw heavy irregular ink contours with thinner interior details. Separate warm orange and red light from deep midnight-blue shadows. Use hard shadow shapes, visible halftone dots, selective cross-hatching and distressed paper. Leave quiet areas around faces, captions and controls.

Choose specific New York details that tell the story, such as a dented shutter, fire escape or reflected storefront light on dirty pavement. Keep graffiti, smoke and signage subordinate to the focal point. Avoid photorealism, airbrushed gradients, plastic surfaces, anime proportions, neon spectacle, generic vector icons as illustrations and recognizable copyrighted subjects.

### Reusable art brief

> Original urban neo-noir crime graphic novel illustration of [subject] in [neighborhood] at [time]. Frame [one action] from [camera position]. Place the focal point at [safe crop location] and reserve [area] for the interface. Use believable proportions, angular cel-shaded forms, irregular hand-inked contours, deep black shapes, midnight-blue shade and a selective orange-red practical light. Add restrained cross-hatching, halftone print and weathered paper. Include [two local details]. Keep the silhouette readable at game size. No captions, logos, UI or watermark.

| Use                 | Composition and delivery                                                                                                                                                    |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Market banner       | Keep the protagonist on the left and a quiet center for the localized title. Neighborhood art and character remain separate layers.                                         |
| Destinations        | Establish neighborhood identity with one landmark or street scene. Check the normal 3:2 panel and the shallow mobile crop.                                                  |
| Encounters          | Compose for the wide 2:1 frame. Make the dilemma legible before the player reads the story.                                                                                 |
| Sidebar and windows | Use a recognizable object or portrait toward one edge. Leave room for the title, close button and drag grip.                                                                |
| Map                 | Keep water dark, individual lights restrained and silhouettes distinct. Draw labels, routes, unlock paint and selection in code. Keep Chapter I free of territory overlays. |

## Interface

The [design tokens](../src/css/tokens.scss) define the palette. Keep forms and reading surfaces neutral charcoal. Reserve strong color for illustrations, actions and information.

| Role              | Reference                          | Use                                                                            |
| ----------------- | ---------------------------------- | ------------------------------------------------------------------------------ |
| Ground and panels | `#070707`, `#0c0c0c`, `#131313`    | Separate layers with restrained gradients and inset depth.                     |
| Paper and ink     | `#ffebc9`, `--ink-shadow`          | Bold condensed headlines and offset ink shadows.                               |
| Ember and gold    | `#ff8540`, `--hot-gold`, `--brush` | Primary actions, active tabs and short accents.                                |
| Trade and danger  | Forest green, wine red             | Pair color with Buy, Sell, signs or explicit consequences.                     |
| Print             | `--dots`, `--print-grain`          | Concentrate texture around headers and edges. Keep paragraphs and money clear. |

Use Barlow Condensed with Oswald for Cyrillic display text, Inter for prose and the existing mono style for aligned values. Keep translated text in UI layers. Money stays in US dollars. Use [shared components](../src/css/components) for framing, controls, tooltips, scrollbars and dialogs.

- Center the Market title over its location. Keep Buy and Sell next to their quantity controls. Use the same brush silhouette for navigation hover and selection.
- Keep the Market and sidebar illustrations compact so more of the trading table and Street Log fit on screen. Use muted moss and wine fills with visible borders for trade buttons, and subdued amber for Travel. Keep the market price in one column and give Buy and Sell independent quantity steppers with visible 1, +10 and MAX shortcuts. Display available order totals on compact trade buttons, and disable unavailable actions.
- Display price trends as signed percentages, using muted gold for rises and neutral gray for falls. The percentage also opens price history when available. Heat segments progress from amber through orange to red at higher levels.
- Keep log entries static, comfortably spaced and separated once. Filters can react to hover. The reading rows should not.
- Keep keyboard focus distinct, align pointers after resizing, and keep disabled controls visually quiet. Never hide a consequence behind color alone.
- Keep interaction feedback brief. The current press releases in 130 ms, dialogs transition in 180 ms and panels enter in 200 ms. Respect reduced motion. Economy actions must never wait for decorative effects.

## Review a change

Compare English and Bulgarian at narrow phone width, typical laptop width and 2560 × 1440. Check long labels, full and empty holds, unavailable choices, large dollar totals, sticky headers, dialog scroll, zoom, touch and keyboard focus. Refresh [README screenshots](../README.md#screenshots) when the visible references become obsolete. Use a disposable campaign without personal data.
