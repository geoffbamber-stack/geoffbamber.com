# geoffbamber.com — project context

Personal umbrella website for Geoff Bamber. Acts as a shop window for advisory and
non-executive work, hosts his writing, and generates leads. Hosted at geoffbamber.com.

Geoff edits this himself using VS Code + Claude Code. Keep changes clean, accessible,
and responsive. Prefer describing-then-editing over large rewrites.

## Current state

- Multi-page static site. No build step, no dependencies — just open in a browser.
- CSS lives in a single shared `styles.css` linked by every page (was previously inline in
  `index.html`; extracted when the site went multi-page). Edit a token once, all pages update.
- Files:
  - `index.html` — homepage
  - `writing.html` — writing index (tile layout)
  - `articles/*.html` — one page per article (link `../styles.css`, nav points back with `../`)
  - `styles.css`, `site.js` (mobile menu and scroll reveal), `geoff_bamber_headshot.jpg`, `thanks.html` (form
    confirmation), `favicon.svg`, `og-image.jpg` (link-share image)
- Three articles were published on 15 November 2026 (AI and EBITDA, carve-outs, systems over
  founders), followed the same day by `why-i-built-the-bamber-index` (launch article for the Bamber
  Index, published 24 November 2026; links back to bamberindex.com). Geoff edited and approved the text; do not change their claims or add new ones
  under his name without his sign-off. Each ends with a `.sources` list.
- `unknown-unknowns-in-the-boardroom` (Governance) published 16 December 2026, text taken from
  Geoff's LinkedIn article of the same day.
- `margarine-marriage-and-the-limits-of-data` (Decision Making) published 26 December 2026,
  text approved by Geoff; planned for his LinkedIn on 5 January 2027. Homepage Writing shows the three newest articles.
- `lessons-from-2026` (Leadership) published 27 December 2026; a personal year-end piece, so it has no
  chart or sources list. Also intended for LinkedIn.

- `bricks.html` (published 31 December 2026): "LEGO® prices are coming down like a ton of bricks" (title chosen by Geoff, 31 December 2026), a long-form article with a LEGO set value
  checker, the 36-country Brick Index, scatter charts and a game set into the text. Uses `bricks.css` (shared with the Brick Index page), `bricks.js` and `bricks-data.js`.
  - Brick Index = local LEGO.com list price of set 10713 (Creative Suitcase) / (OECD net take-home pay, single, no children,
    100% of average wage / (usual full-time weekly hours x 52)). To update, edit the `box` rows in
    `bricks-data.js` (n country, p price, c currency, g price in GBP, nh net pay per hour in GBP, h weekly
    hours, m minutes after tax, gm minutes before tax, t tax %) and the figures quoted in the page text.
  - Set 10713 replaced 10698 before launch at Geoff's request because one tracker listed 10698 as retiring soon.
    Two trackers put 10713's retirement at 2028. When it goes, pick a successor and restate the old index.
  - All copy, including strings in `bricks.js`, follows the gb-writing skill.
  - Keep the LEGO trademark line. No LEGO logo, box art or official set photos on the page.
  - Illustrations are original: `img/bricks-towers.png` has exactly one square per piece (10,001 and 12,060) and
    `img/bricks-burger.jpg` pairs a public-domain Big Mac photo (Evan-Amos, Wikimedia Commons, CC0) with a rendered brick burger. Geoff's photos of the family builds can be added if he supplies them.
  - `img/bricks-adults.jpg` and `img/bricks-rivendell.jpg` are Geoff's shop photos (31 December 2026), cropped; they replaced a stock photo.
    Don't use them for share images or adverts because they show the LEGO trademarks.
- `brick-index.html` (added 30 December 2026): the Brick Index on its own page, with a personal result and share card
  drawn on a canvas in `brick-index.js`, a ranking, press lines for each country, embed code and a CSV.
  - Figures come from `brick-index-data.js` (sorted by `m`) and repeat the `box` rows in `bricks-data.js`. Change both,
    plus `brick-index-2026.csv`, `img/brick-index-minutes.svg` (one square per minute) and figures in the page text.
  - Lead claim: median UK price per piece in 2025 money (`real` rows in `bricks-data.js`: year, price then, price in 2025
    money). 38% down from 2010, 32% like for like, 18% if measured from 2008. Say "about a third" in headlines.
  - Search phrases from Google suggestions (30 December 2026). Article: "why is lego so expensive", "lego price per piece",
    "lego price checker", "biggest lego set". Index: "big mac index" with "2026", "by country" and "calculator", plus
    "lego cheapest in which country". Keep those words in the titles, headings and quick answers when editing.
  - `brick-index-embed.html` is the chart other sites load in an iframe. Keep its address stable.

## SEO and article images (added 15 November 2026)

- Every public page has a meta description, canonical URL (no `.html`, as Cloudflare serves
  it), Open Graph and Twitter card tags. Articles also have `Article` JSON-LD; the homepage
  has `Person` JSON-LD. Copy an existing article's `<head>` when adding a new one.
- Each article has one chart in `img/<slug>-chart.svg` inside a `figure.article-figure`
  (finding as `.fig-title`, measure as `.fig-sub`, source in `figcaption`, data in the `alt`)
  and a share image `img/og-<slug>.jpg` (1200 x 630).
- Charts and type only: no stock photography or generated imagery in articles. Every chart
  figure must be checked against its source before publication.
- The `<title>` can differ from the on-page headline: write it for search in 60 characters or fewer
  and keep the meta description under 155. The three December 2026 articles do this, and also have
  `BreadcrumbList` JSON-LD. Copy one of them for new articles.
- Every article ends with a "Related reading" list and links to other articles or `flightpath.html` from
  phrases already in the text. Link a new article from at least one older one.
- Add each new page to `sitemap.xml`. `robots.txt` points to the sitemap and excludes `/thanks`.

## Analytics and cookie consent

- Google Analytics 4 runs through `analytics.js`, included in the `<head>` of every page, `thanks.html` included
  (`../analytics.js` from `articles/`). Add that script tag to any new page.
- Google tag `GTM-5S2GHWW4`, measurement ID `G-6HG5FRV9HE` (GA account "Geoff Bamber",
  property "geoffbamber.com"). Both are set at the top of `analytics.js`.
- Nothing loads from Google and no cookie is set until the visitor clicks Accept on the
  consent bar (`.consent-bar` in `styles.css`). The choice is stored in localStorage and can
  be changed from the "Cookie preferences" link the script adds to the footer. Keep it that way.

## Page structure — homepage (in order, revised 15 November 2026)

1. Sticky nav — Track record / Work / Flightpath / Bamber Index / Writing / About, a "Get in touch"
   button and a mobile menu toggle (`site.js`). Same nav on every page.
2. Hero (oxblood) — headline, supporting line, proof line, two audience buttons, colour portrait
3. Logo strip (white, `#advisory`) — "Companies and ventures", six client logos plus the Bamber Index wordmark
   (links to `#index`), all one tone
4. Track record (oxblood, `#track`) — ledger of roles with photos, then a contact button
5. "What I do" (bone, `#work`) — Deal Advisory, Governance, Operating mandates, Flightpath
   then the rose quote band (`.quote-band`)
6. Writing (white, `#writing`) — three cards linking to `articles/*.html` + "View all writing"
7. Bamber Index feature (oxblood, `#index`) — wordmark, description, link to bamberindex.com,
   four-photo destination strip
8. About (white, `#about`) — bio, two photos, credentials list
9. Contact (oxblood, `#contact`) — form (Web3Forms, redirects to `thanks.html`), footer

## Imagery (added 15 November 2026)

- Hero: solution-led headline, supporting line, `.hero-proof` line and two audience buttons
  ("For investors" → #work, "For chief executives" → flightpath.html).
- About: two photos of Geoff (`geoff_bamber_snow.jpg`, `geoff_bamber_ironman.jpg`) in
  `.about-photos`; credentials list runs full width beneath in two columns.
- Track record: each `.ledger-row` has a `.ledger-photo` in the first column. Photos show in
  full colour (greyscale removed 26 November 2026).
- Advisory: client names are logos in `logos/`, all converted to one tone (`--ink`). Keep new
  logos one tone and use `.client-logo-short` / `.client-logo-tall` to balance heights.
- Do not use photos that show recognisable patients, customers or members without consent.

## Energy, colour and photography (26 November 2026)

- Photos now show in full colour: hero headshot (larger, 380px) and the track record photos
  (no more forced greyscale). The two About photos are black and white originals.
- Rose quote band (`.quote-band`) between Work and Writing, quoting Geoff's About line on systems.
- Bamber Index section has a four-photo destination strip (`.destinations`, images in
  `img/index/`, copied from the bamberindex repo). All four are Unsplash Licence; the
  `.photo-credit` line credits the photographers. Use only Unsplash-licence images there unless
  a CC credit is added.
- Motion: hero copy rises in on load; sections fade up on scroll (`site.js`, classes added by
  script so no-JS and reduced-motion visitors see everything at once). "What I do" cards turn
  oxblood on hover.

## Brand / design tokens (defined as CSS variables in :root)

- Palette changed on 14 October 2026 from Oxford Navy and Aged Gold to oxblood and rose, to match the updated gb-design skill and to move away from the navy-and-gold look of AI-generated documents. No gold anywhere.
- `--oxblood` #5C1A1F (primary dark grounds) / `--oxblood-panel` #6B2329 / `--oxblood-line` #7D3A3F
- `--rose` #94604F (accent on light grounds; text-safe) / `--rose-soft` #B47C6E
- On oxblood grounds (nav, hero, `.section-dark`, contact) `--rose` and `--rose-soft` are re-pointed to `--rose-on-dark` #D7A399 and `--rose-on-dark-soft` #E8C1B8, so accents stay legible. Keep that override when adding dark sections.
- `--bone` #F2ECE5 / `--warm-white` #FBF9F6
- `--ink` #231A1A body / `--muted` #5E5654 secondary / `--muted-light` #C9B2AB on dark
- Type: Georgia (serif) for all display + body; system sans stack for eyebrows/labels
  (uppercase, letter-spaced). Keep this pairing.
- Signature device: the rose hairline (hero underline + strand top-borders + ledger hover).
- Respects `prefers-reduced-motion`. Keep the responsive breakpoint at 820px working.

## ACCURACY — these facts are locked, do not reintroduce errors

- Geoff did **NOT** found London Gynaecology. He was the **first CEO appointed after
  private-equity investment**. Never label him founder there.
- Digme Fitness: describe him as **CEO** only, not co-founder (Geoff's latest instruction,
  15 November 2026). The business was **investor-backed, not PE-backed**; never call it PE-backed.
- No unverified exit details (an earlier "Phoenix Equity Partners" line was removed).
- Sync Your Cycle: Geoff is **Board Adviser to the founders** (not Chair, not NED).
- Bamber Global Prestige Index: Geoff is **author and publisher**. Links go to
  https://www.bamberindex.com/ (About paragraph, credentials list, footer).
- LeBlanq: Geoff is a **consultant** to the business (his wording, 2 January 2027). It appears in the logo
  strip only (`logos/leblanq.svg`, from leblanq.com, recoloured to `--ink`); no role text on the site yet.
- "Verus" has been removed entirely — do not reintroduce it.
- Any biographical claim not confirmed by Geoff should be flagged, not invented.
- No public email address anywhere on the site (Geoff's decision, 15 November 2026). All contact goes
  through the enquiry form on index.html#contact; other pages link to it with a "Send an enquiry" button.

## Open to-dos / needs Geoff's input

- [ ] London Gynaecology appears in BOTH Advisory clients and Track record (as CEO). Decide:
      keep in both, or show in one only.
- [ ] Confirm exact credential names (HBS "AI Certification", Stanford GSB "Executive Education").
- [ ] Advisory sector tags (Gaming & interactive / Food & beverage / Private healthcare) —
      confirm or remove.

## Likely next steps

- Build inner pages reusing the same tokens: fuller About, an Advisory detail page, a Writing
  index that can hold real articles.
- Deploy to geoffbamber.com (registrar TBD — needed before pointing the domain at a host).
