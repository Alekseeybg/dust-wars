# Power Above All · Art direction

Current visual reference · 20 December 2026

The approved direction is a gritty New York crime graphic novel. Use the existing Market, especially its illustrated banner and sidebars, and Travel as the style references. Preserve the generated logo and existing artwork during UI changes unless a replacement is requested.

[New Game](screenshots/new-game.jpg) · [Market and cargo](screenshots/market.jpg) · [Travel and destination](screenshots/travel.jpg) · [Street robbery](screenshots/encounter.jpg) · [Logo notes](logo.md)

The campaign menu uses the Bronx skyline, protagonist, original seal and a tilted gold masthead. The illustration moves above the choices on narrow screens. Serve local English and Cyrillic font subsets with their licenses. Preserve the PNG and JPEG originals alongside optimized WebP derivatives, including full-resolution map textures.

The Travel map uses a single [illustrated atlas](../src/assets/map/illustrated-city.webp) based on the user's isometric graphic novel concept and the existing nine district outlines. Landmarks and architectural silhouettes distinguish the neighborhoods. Color grading deepens ink shadows and moderates the district colors. Raised charcoal edges and narrow bevels follow the lower coastlines, giving the districts illustrated cutout depth while preserving the original surface art. Irregular ink hatching, chips, scratches, restrained rim lighting and water contact shadows add detail to the edges. Discovery shading, route lines, localized markers and selection outlines remain live. Soft amber window lights fade at different intervals, with occasional small wave crests across the harbor, gentle mist and slowly shifting shoreline reflections. Reduced-motion mode shows a static illustration. The previous map remains recoverable from Git revision `1267edd`.

The [Bank](screenshots/bank.jpg) uses the wallet illustration in its masthead, charcoal panels and a prominent gold bank balance with accrued interest and the next payout. Cash on hand is secondary. One compact transfer form provides a Deposit/Withdraw selector, quick amounts and projected balances. The deposit allowance meter shows deposited, remaining and reset values in Deposit mode. The ledger sits alongside the transfer form when enough space is available. Deposits use moss, withdrawals use wine and interest credits use amber. The account and ledger stack on narrow screens. Unlock progress and the [illustrated notification](screenshots/bank-unlock.jpg) use the same presentation as other campaign milestones.

Travel markers use readable sans-serif names in charcoal plates with restrained brass edges, with a warm selection outline and compact directional arrows for active market news. The selected destination displays the headline and expiry alongside the original date of any paid rumor. The [Profile preview](screenshots/profile.jpg) uses the existing protagonist over current neighborhood artwork, with the established panel framing, health and Heat bars, and quiet labels for planned progression features.

The [Recovery dialog](screenshots/recovery.jpg) pairs the existing diner and clinic illustrations with compact health, Heat, time and cash previews. Health condition uses muted moss, amber or wine, paired with a text status. Emergency treatment uses the clinic illustration and established encounter framing.

The top bar uses a compact combined financial card with cash emphasized and the bank balance visible after unlock. Reputation has its own gold rank and thin progress meter, with six HUD cards arranged into two rows of three on mobile. Profile contains rank details and a restrained disclosure for earning rules and upcoming unlocks. [Promotions](screenshots/reputation-promotion.jpg) reuse the neighborhood illustration and established encounter dialog frame.

The [skill cards](screenshots/skills.jpg) have a dedicated Skills view within Profile, available alongside Overview. They retain existing noir illustrations, a prominent level number, compact experience meter and clear present and next benefits. They use the same charcoal surfaces and restrained gold, moss and paper typography. Two columns on wider screens collapse to one on narrow screens. Level-up notifications reuse the existing gameplay notice treatment.

### Equipment

The [Equipment view](screenshots/equipment.jpg) uses the Profile's existing tabs, four illustrated active slots and a separate inventory. The [vendor directory and local shop](screenshots/equipment-shop.jpg) use charcoal panel framing, paper headings, compact market-style purchase controls and gold price accents. Equipped items have a brass outline and text status. Benefits use muted moss and unavailable actions display their requirements. A confirmation previews the discounted cost or resale value, projected cash and any change to cargo capacity.

The generated [item atlas](../src/assets/equipment/items.png) uses twelve inked still lifes in a 3-column × 4-row grid for bags, jackets and vests, handsets, and travel passes. Hard angular shadows, amber rim lighting and halftone texture match the graphic novel direction. The browser samples the [optimized WebP](../src/assets/equipment/items.webp) for small item thumbnails. The vendor directory and shop banner reuse existing neighborhood illustrations. Item names, requirements and prices remain localized interface text. On narrow screens the cards stack and retain the price and action together. Rank promotions and gameplay notices introduce newly available vendors.

The built-in image generation tool used the Skills screenshot as a style reference and the following prompt.

> Create one production-ready square game inventory sprite atlas for the original neo-noir New York crime trading game Dust Wars. Precisely 3 columns by 4 rows in a strictly equal rectangular grid, no gutters, no text, no writing, no numbers, no symbols, no icons or UI. Each cell has one distinct centered item on the same near-black neutral charcoal backdrop, generous safe margin of at least 12% of each cell on all sides; nothing crosses into adjacent cells. Every item has strong readable silhouette at 80px thumbnail size. Row 1 left to right: compact rugged canvas shoulder bag, larger courier duffel bag, bulky reinforced heavy-duty cargo case. Row 2: dark reinforced street jacket, dark lightweight protective vest, heavy armored protective vest. Row 3: plain retro handheld phone, tougher professional handheld phone, premium black private contact handset. Row 4: simple transit pass card with no writing, car service membership card with a small car key, premium private driver service card and luxury car key. Style: original hand-inked graphic novel drawn still lifes, realistic proportions, angular hard cel shading, deep black ink contours, subtle halftone print, selective crosshatching, warm amber rim lighting, muted charcoal and dusty neutral fabric with restrained gold details, deep midnight shadows. Match the attached Dust Wars graphic-novel interface screenshot mood. Absolutely NO lettering, captions, logos, frames or watermark. Exactly 12 distinct objects/cells, follow specified ordering and grid. The atlas will be sampled via CSS, keep the grid aligned to exact thirds and quarters.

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

### Illustrated atlas generation

The built-in image generation tool used the existing geometry template and the project owner's concept image as references. The generated [PNG source](../src/assets/map/illustrated-city.png) is retained alongside the optimized WebP.

> Create ONE production-quality illustrated base map texture for Dust Wars, an original New York neo-noir crime graphic novel game. Image 1 is the mandatory fixed geometry template: reproduce its nine colored district silhouette outlines, shared borders, positions, proportions, canvas framing and water gaps as closely as possible, full-bleed landscape approximately 1710:1235, with every land shape keeping the exact corresponding geography and same colors in more subdued dusty tones. Image 2 is the artistic reference ONLY: densely illustrated isometric block buildings, recognizable landmarks, warm/cool cel shading and hand-inked comic contours. Fill each existing shape on Image 1 with carefully arranged detailed low-relief isometric miniature city blocks seen from a fixed consistent elevated perspective, recognizable and distinctive across neighborhoods: Bronx elevated rail and apartment blocks, Harlem brownstones, Manhattan recognizable skyscrapers and bridge approach, Queens mixed rows, Long Island suburban streets, Brooklyn low-rise urban density, Coney Island small amusement park rollercoaster and boardwalk, Staten Island residential greenery, Jersey Docks shipping containers and small cranes. Buildings are within the polygon but can protrude slightly upward within it. Keep edge areas clean for later clipping to the exact polygons, within 10 pixels of boundaries. Keep terrain, roads, architecture and dark inky shadow detail subdued so bright gameplay markers can be placed over it, with some gentle warm lit windows. Reuse the same landscape crop and land positions of Image 1; navy water around land with minimal illustrated ripples. Render as one uninterrupted full map texture asset, no margins. IMPORTANT remove all existing template labels: absolutely no lettering, headings, UI elements, text, markers, pins, routes, compass, interface frames, icons, dotted lines, or legends. The game places those dynamically. Rich ink contours and muted warm charcoal/noir comic-book texture, not photorealistic. The artwork should look like the hand-drawn isometric map in Image 2.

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
- Show partial trade exposure inside the next Heat segment. A charcoal details popup provides the current risk and cooling rules. Travel uses the established warning panels to show targeted police odds, and the [illustrated police incident dialog](screenshots/police-heat.jpg) uses the checkpoint artwork, compact loss figures, and the established confirmation treatment. Bank review warnings use the same amber and wine hierarchy as other financial constraints.
- Keep log entries static, comfortably spaced and separated once. Filters can react to hover. The reading rows should not.
- Keep keyboard focus distinct, align pointers after resizing, and keep disabled controls visually quiet. Never hide a consequence behind color alone.
- Keep interaction feedback brief. The current press releases in 130 ms, dialogs transition in 180 ms and panels enter in 200 ms. Respect reduced motion. Economy actions must never wait for decorative effects.

## Review a change

Compare English and Bulgarian at narrow phone width, typical laptop width and 2560 × 1440. Check long labels, full and empty holds, unavailable choices, large dollar totals, sticky headers, dialog scroll, zoom, touch and keyboard focus. Refresh [README screenshots](../README.md#screenshots) when the visible references become obsolete. Use a disposable campaign without personal data.
