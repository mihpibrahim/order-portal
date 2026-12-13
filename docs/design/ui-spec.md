# Order Portal UI design

Source: design canvas "Order Portal UI design" (8 screens and one build-notes sticky).

## Build notes (plain HTML + SCSS)

Ink #1C2430 · Muted #5A6472
Accent #1F5F8B · hover #174A6C
Ground #F5F6F8 · Surface #FFFFFF
Border #D5DAE1 · Input border #8A94A3
Error #B42318 / #8F1D14 on #FEF3F2
Notice on #EEF4FA, border #B9CFE3
Temporary tag #7A4100 on #FFF4E0

Focus: 3px #1F5F8B outline, 2px offset (:focus-visible)
Type: system-ui stack, 15px body, 28px h1, 13px table headers
Numbers: tabular-nums, right-aligned, en-US thousands separators
Buttons 40px high, radius 6px; tables radius 8px
Container max 1200px, 32px padding: same layout at 1440 and 1024

## Shared header (every screen)

- Left: "Order Portal" (links to the price list).
- Right: label "Buying as" with a dropdown (Crescent Traders, Blue Harbor Mart, Northside Supplies) and a tag "Temporary · until sign-in".
- Far right: a "Cart" link with an item-count badge. Its accessible name is "Cart, N items" ("1 item" for one).

## 1 · Price list (start page)

### Price list – loaded
- Heading "Price list". Subtitle "Prices for Crescent Traders, per unit, in Rs."
- Table columns: Product, Unit, Price (Rs), and an unlabelled action column.
- Rows:
  - Basmati Rice · 5 kg bag · 2,450
  - Cooking Oil · 3 litre tin · 1,890
  - White Sugar · 1 kg pack · 165
  - Black Tea · 950 g box · 1,320
  - Wheat Flour · 10 kg bag · 1,150
- Each row has an "Add to cart" button (accessible name "Add <product> to cart"). Clicking it raises the cart badge by 1 and shows the message "<product> added to cart" beside the heading.

### Price list – loading
- Same heading and subtitle. Status line "Loading prices…" with a spinner.
- Table with four placeholder rows of grey bars, marked busy.

### Price list – API not reachable
- Same heading and subtitle.
- Error box (alert): title "API not reachable". Text "We couldn't load the price list from the server. Check your connection, then try again." Button "Retry".

### Price list – empty
- Customer selected: Northside Supplies. Cart badge shows 0.
- Subtitle "Prices for Northside Supplies, per unit, in Rs."
- Empty state: title "No products on this price list". Text "Northside Supplies has no prices set up yet. Choose another customer under “Buying as”, or check again later."

## 2 · Cart

### Cart – Crescent Traders (working)
- Heading "Cart". Subtitle "Buying as Crescent Traders · 2 products, 3 items".
- Table columns: Product, Unit, Unit price (Rs), Quantity, Line total (Rs), and an unlabelled Remove column.
- Rows:
  - Basmati Rice · 5 kg bag · 2,450 · quantity 2 · line total 4,900
  - Cooking Oil · 3 litre tin · 1,890 · quantity 1 · line total 1,890
- Quantity is a number input (minimum 1, whole numbers). Changing it updates the line total, the cart total and the badge. Each row has a "Remove" button.
- Footer row: "Cart total", "Rs 6,790".
- Link "← Back to price list".
- The Cart link in the header is marked as the current page.
- Removing every line shows the empty cart.

### Cart at 1024 px
- Same as the working cart, shown at 1024 px wide. Layout is unchanged.

### Cart – empty
- Subtitle "Buying as Crescent Traders · no items". Badge 0.
- Empty state: title "Your cart is empty". Text "Add products from the price list to start an order." Button "Go to price list".

### Cart – customer switched, cart cleared
- Customer selected: Blue Harbor Mart. Subtitle "Buying as Blue Harbor Mart · no items". Badge 0.
- Notice (status): "**You're now buying as Blue Harbor Mart.** Your cart was cleared because each customer has its own prices." with a "Dismiss" button that hides the notice.
- Below it, the same empty state as "Cart – empty".

## Accessibility notes in the design
- Focus outline on every control (3px, 2px offset).
- Table captions for screen readers; the action and Remove columns have screen-reader-only headings.
- Quantity inputs have labels "Quantity for <product>".
