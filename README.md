# PLUMB

One block, every body. A genderless clothing house that sizes by measurement
rather than by label — one catalogue, one size run from XS to 3XL, and the full
flat measurement of every garment in every size published on the page.

A demonstration build. Nothing is for sale, there is no payment processor behind
the checkout, and the site says so where it matters.

## The premise

A medium is not a measurement. It is one brand's guess about one imagined body,
and it moves between houses and between the two halves of the same shop. PLUMB
inverts that: publish the numbers, let people compare them to themselves, and
the size label becomes a filing convenience.

Two consequences shape the whole build:

- **There is one catalogue.** No menswear route, no womenswear route, no
  gendered filter anywhere in the data model. Every piece comes off a single
  block graded across seven sizes.
- **The arithmetic is shown, not hidden.** Every recommendation renders its own
  working — the target ease, the garment measurement, the drift, and every other
  size in the run — so a recommendation reads as an opinion with a number behind
  it rather than an oracle.

## Stack

- Next.js 15 (App Router) and React 19
- Plain JavaScript with JSDoc typedefs — no TypeScript
- Tailwind CSS 3 over CSS-variable design tokens
- No database, no API routes, no third-party services

State lives in two providers backed by `localStorage`: `context/fit-provider.jsx`
for the measurement profile and `context/cart-provider.jsx` for the bag. Nothing
is sent to a server, because there is no server-side state to send it to.

## Running it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm run lint
```

## How the sizing works

`lib/fit.js` is the whole engine, and it is subtraction done consistently.

**Ease** is the garment measurement minus the body measurement. A 112cm chest
garment on a 96cm chest gives 16cm of ease. Ease is the whole of fit: with none
the garment cannot close, with too much it falls off the shoulder point.

1. Each category has a governing measurement — chest for anything worn on the
   upper body, seat for trousers, because a waistband can be let out and a seat
   cannot.
2. Each garment carries a drafted `ease` — the room the cutter intended. A tee is
   drafted at 16cm, a coat at 30cm because it has to go over everything.
3. The wearer's fit preference shifts that target: close −5cm, as cut 0, relaxed
   +6cm. This is why two people with identical measurements can both be given a
   correct and different answer.
4. Every size in the run is scored on its drift from the shifted target. Smallest
   drift wins; **ties resolve upward**, because a garment that is slightly roomy
   can be worn and one that is slightly tight cannot.
5. An alternate size is offered only when it lands within 3cm of the best, so the
   second suggestion is never noise.

Verdicts are `ideal`, `snug`, `loose`, `tight` and `oversized`, and each one is
rendered with a glyph and a word as well as a colour.

## The two signature features

**Fit finder** (`/fit`, `components/fit/`). Enter a chest and a seat once and
every garment page, every collection card and the whole comparison table sizes
itself to you. The overview table is the argument in miniature: the letter
changes across the collection while the body does not.

**Capsule builder** (`/capsule`, `components/capsule/capsule-builder.jsx`).
Pick one piece per layer — base, mid, outer, bottom — and the builder checks
whether the layers actually work over each other. Because every garment
publishes its chest measurement, layer compatibility is arithmetic: an outer
piece needs at least 4cm more chest than the piece beneath it, so the builder can
say *"the coat has only 2cm over that knit, size up"* with a number behind it
rather than a styling opinion. This is the thing a lookbook can never do.

## Imagery

Garments are drawn, not photographed. `components/garment/technical-flat.jsx`
holds a hand-built SVG technical flat for each of the ten pieces, sharing one
`viewBox` and drawing in `currentColor`.

That is a deliberate art direction rather than a shortcut. A technical flat is
the actual vernacular of pattern cutting, which is what this brand's argument is
made of; it stays crisp at any size, needs no binary assets in the repository,
and it cannot imply a body type the way a photograph on a model inevitably does.

## Design system

`tailwind.config.js` and `app/globals.css` hold the tokens. The register is the
pattern-cutting table: cool pattern-paper grey-green rather than warm cream,
Archivo set very tight in caps so it reads as industrial signage rather than
fashion editorial, IBM Plex Mono carrying every measurement so numbers align
down a column the way they do on a spec sheet, and near-zero border radius
because a pattern piece has corners.

| Token    | Value     | Role |
| -------- | --------- | ---- |
| `paper`  | `#EDEEEC` | the ground |
| `card`   | `#F6F7F5` | raised surfaces |
| `ink`    | `#16181A` | type and flat outlines |
| `slate`  | `#5A6169` | secondary type, dimension lines |
| `rule`   | `#C9CDC8` | hairlines and the drafting grid |
| `chalk`  | `#2F6F8F` | the one accent: measurement data and interactive affordances |
| `thread` | `#B4553C` | reserved strictly for the "your size" marker |

`thread` is used for exactly one thing so that the single warm value on the site
always means the same thing.

## Accessibility

Choices made deliberately, not retrofitted:

- Real form semantics throughout — `label`/`htmlFor`, `fieldset`/`legend`, and
  `sr-only` (never `display: none`) radios so groups stay keyboard-operable.
- Colour is never the sole carrier of meaning. Every colour-coded state also
  carries a glyph (`↳ ▾ ▪ ▸ ✓ !`) or a word.
- The cart drawer is a `role="dialog"` with `aria-modal`, focus moved in on
  open, Tab cycled inside the panel, Escape to close and focus restored to the
  trigger.
- Errors surface only once a field is touched or the form is submitted, wired
  with `aria-invalid` and `aria-describedby`.
- Live regions (`aria-live="polite"`) announce result counts, quantity changes
  and add-to-bag confirmations.
- Hydration is treated as a layout concern: slots are reserved and "empty"
  states gated behind a `hydrated` flag, so nothing flashes on first paint.
- No size is preselected without measurements. Defaulting to M would quietly
  encode an average body as the norm, which is the thing this site is arguing
  against.

## Checkout

`lib/validation.js` is real: Luhn on the card number, an expiry that must be in
the future (valid through the last day of its stated month), and a CVC length
that depends on the issuer. What is not real is the payment — there is no
processor, nothing is stored or transmitted, and the page states that above the
form rather than in small print beneath it. A real deployment would hand the
form values to a payment provider's SDK and never to this site's own server.

## Layout

```
app/
  page.jsx                    home
  collection/                 index + [slug] garment pages
  fit/ capsule/ cart/         the two features and the bag
  checkout/ about/            checkout and the house page
  not-found.jsx globals.css layout.jsx
components/
  ui/ garment/ fit/ capsule/ collection/ cart/ checkout/ layout/
content/garments.js           ten garments, full per-size measurement tables
lib/                          fit.js (the engine), validation.js, utils.js
context/                      fit-provider.jsx, cart-provider.jsx
```

`content/garments.js` is the single source of truth. The cart stores only
`{slug, size, qty}` and resolves names and prices from it on every read, so a
stale bag in someone's browser can never resurrect an old price and a withdrawn
garment simply drops out instead of rendering as a broken line.
