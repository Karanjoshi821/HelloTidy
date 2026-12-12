# Hello Tidy organic growth plan: SEO, AEO and GEO

Drafted 12 Dec 2026. Claude plans and reviews; Codex executes. Each task below is self-contained, so it can be handed to Codex as written.

## Where we stand (data as of 12 Dec 2026)

Our own visitor tracker (live DB, since 11 Nov 2026) recorded 110 visits:

| Source | Visits | Where they land |
|---|---:|---|
| Direct | 57 | mixed |
| **ChatGPT** (`utm_source=chatgpt.com`) | **35 (32%)** | product page (30), `/` (2), `/about` (2), how-to-use guide (1) |
| Google organic | 16 | product page, `/`, crayon guide |
| Facebook | 1 | |

- The only real order so far, HT-CWYZRT, came from ChatGPT.
- ChatGPT already recommends the **product page**. It does not yet cite the guides.
- ChatGPT sent 2x the visits Google did.

Google Search Console (last 3 months, exported 12 Dec 2026):
- **Totals:** 1,102 impressions and 5 clicks (CTR 0.45%), with an average position of about 19.
- **Countries:** India 703 impressions; the US, UK, Canada and Australia about 220 together.
- **Devices:** mobile 789 impressions (position 14.8), desktop 304 (position 36).
- **Trend:** impressions rose from about 10 a day to about 50 a day from mid-November.
- **Product snippets** already show (22 impressions).
- **Indexing:** 14 indexed. 3 "Crawled, currently not indexed" and 2 "Alternate page with proper canonical" (likely the `?pack=` URLs, which is fine). Karan should open the 3 crawled-not-indexed URLs in GSC and note which they are.

| Page | Impressions | Clicks | Avg position | What it ranks for |
|---|---:|---:|---:|---|
| `/guides/how-to-use-magic-eraser-sponge` | 446 | 1 | 22.8 | how to use magic eraser (pos 47–68), how does a magic eraser work (55–65), what is magic eraser sponge (60) |
| `/guides/how-to-remove-crayon-from-walls` | 352 | 2 | 19.0 | about 80 crayon/pencil/pen/ink-on-wall variants, many at **pos 7–15** |
| `/products/magic-eraser-sponge` | 271 | 2 | 19.2 | **magic eraser sponge (156 impressions, pos 14.9)**, magic sponge (43, 26.6), cleaning sponge (18, 21.9), magic cleaning sponge (10, 20), magic eraser big size (pos 8–10), magic eraser india (11), magic eraser 10 pack (12) |
| `/guides/clean-switchboards-tiles-kitchen-grime` | 11 | 0 | 13.7 | |

What the GSC data changes:
1. **Biggest quick win: the product page for "magic eraser sponge".** It has 156 impressions at position 14.9, one step from page 1. Fix the title and H1 to lead with "Magic Eraser Sponge", add copy for "magic sponge" and "cleaning sponge", the size in cm ("big size"), pack sizes (10/25/50) and "India, fast delivery".
2. **The crayon guide is our strongest topic cluster.** Turn it into a pillar with separate H2 sections for crayon, pencil, pen/ink and colour pencil; a "without removing paint" section; and an FAQ phrased like the queries. It ranks 7–15 now, so this is achievable for top 5.
3. **The how-to-use guide gets impressions but ranks 47–68.** Rewrite it completely: wet vs dry, squeeze, pressure, step photos and a 20-second video, plus "how it works". Split "what is / how does a magic eraser work" into its own page (Wave A).
4. **"3 sided sponge" queries (24 impressions)** are a different product. Ignore them.
5. **Foreign impressions** (US/UK) are wasted for sales but harmless. Keep the India focus (₹, delivery) in titles.

Site today:
- 14 indexable URLs: home, the product page, the guide hub, 3 guides of 259–353 words, FAQ, about, contact, track, and 4 policies.
- Guides have no byline, no test method, no sources, and no real photos.
- The use-case cards on home and the product page do not link to the guides.
- The full audit is `report-audit.md`, and Codex's competitor report is `report-competitors.md`. Both are in the session scratchpad; the key points are copied here.

Competitors (India):
- The other brands are Happi Planet, Kleenest, Awenest, Jialto, Homingo and 7Stars, plus marketplace generics.
- They sell 4–12 packs at **₹37–75 per sponge**. Hello Tidy is **₹18–22 per sponge** with free delivery.
- **None of them has deep how-to content.** Informational queries are answered by publishers such as NDTV, NoBroker, FirstCry, India Today and Jagran, and by YouTube.
- That gap is the main opportunity: become the Indian reference for "what removes which mark, on which surface, and when to stop".

## Principles

1. **Answer first.** Every page opens with a 2–3 sentence direct answer, which is what AI answers and featured snippets lift. Then come the steps, surface caveats, and an FAQ.
2. **Real evidence.** Use real photos of our sponge on real Indian surfaces: walls, switchboards, tiles, shoe soles. Never use AI-generated before/after photos, and never use sample reviews as proof.
3. **One intent per URL.** Never two pages for the same query. Hub pages link down to their spokes, and spokes link up and sideways.
4. **Same facts everywhere.** Price per piece, dimensions, pack sizes, delivery, returns and COD status come from one source: the DB, `products.ts` and `site.ts`. They must agree across HTML, schema, the feed and `llms.txt`.
5. **Honest comparisons.** "Best magic eraser in India" pages disclose that the page is ours and compare verifiable facts only.

## Phase 0: needs Karan (blocking items marked)

| # | Task | Why |
|---|---|---|
| 0.1 | Done 12 Dec 2026: GSC Performance and Coverage exports. Still to do: note the 3 "crawled, not indexed" URLs. | |
| 0.2 | Done 12 Dec 2026: volumes pulled via Karan's OpenSEO account (local MCP server `openseo-hellotidy`, project f960c4cf). | |
| 0.3 | **Bing Webmaster Tools:** add hellotidy.in (import from GSC) and submit the sitemap | ChatGPT search leans on Bing's index; our biggest referrer is ChatGPT |
| 0.4 | **Photos:** shoot 2–3 before/after pairs per job with a phone in daylight: crayon/pen on a wall, switchboard, tile grout/soap film, white shoe sole, kitchen tile grease, steel tap. Also 1 photo of the sponge with a ruler. | Evidence for guides and Merchant Center; the biggest E-E-A-T lever |
| 0.5 | Confirm product facts: manufacturer/packer and country of origin as on the pack, density, and whether unopened packs can be returned | Spec table, schema, `llms.txt` |

## Phase 0.5: GSC quick wins (Codex, first, about 1 day)

| # | Task |
|---|---|
| Q1 | Product page: title `Magic Eraser Sponge: Packs of {live pack sizes} \| Hello Tidy` (keep it generated from the DB), H1 includes "Magic Eraser Sponge". Add an intro paragraph naming magic sponge / melamine cleaning sponge, the size in cm, and price per piece. Add a FAQ entry "What size is the sponge?". |
| Q2 | Crayon guide becomes a pillar of 1,200–1,500 words, with H2s for crayon, pencil, pen and ink, colour pencil, wallpaper, and "without removing paint". Add FAQs built from the GSC queries. Keep the URL. |
| Q3 | How-to-use guide: full rewrite of 1,000+ words. Cover wet or dry, how hard to squeeze, pressure, how to clean and reuse the sponge, and when it is worn out. Link to the new "what is a magic eraser" page. |
| Q4 | Shorten the homepage meta and title around "magic eraser sponge India". |

## Phase 1: technical and GEO foundations (Codex, one batch)

| # | Task | Files |
|---|---|---|
| 1.1 | Link the use-case cards on home and the product page to their guides (walls → crayon guide; switchboard/kitchen/bath → their guides) | `src/components/product/sections.tsx` |
| 1.2 | Per-page Open Graph url/title/description for about, contact, FAQ, guide hub, track and policies (today they inherit the homepage's) | each `page.tsx` `metadata` |
| 1.3 | Real sitemap `lastmod`: per-guide `updated`, a catalogue change date for the product page, and the content edit date for others. Omit it when unknown. | `src/app/sitemap.ts` |
| 1.4 | AI-source classifier: map chatgpt.com/openai, perplexity, gemini.google.com (before the generic Google rule), claude.ai, copilot.microsoft.com and bing.com/chat to medium `ai`. Show an "AI assistants" channel in the admin visitor report. | `src/lib/visitors/attribution.ts`, admin visitors page |
| 1.5 | Robots: keep `Allow: /` for everyone. Explicitly allow `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-SearchBot`, `Claude-User` and `Bingbot`. Stop blocking `/checkout` (it already has `noindex`). | `src/app/robots.ts` |
| 1.6 | Rich `llms.txt`: as-of date, dimensions (~10×6×2 cm), material, price per piece per pack, pack URLs, how to use and reuse, surfaces to avoid, the comparison table, returns summary, and links to every guide and the guide hub. Payment line uses the Razorpay check. | `src/app/llms.txt/route.ts` |
| 1.7 | IndexNow: key file route plus a script `scripts/indexnow.ts <urls…>` that pings api.indexnow.org (Bing, Yandex). Run it after each content deploy. | new |
| 1.8 | Organization schema: PostalAddress, `sameAs` profiles (only real ones), stable `@id`, referenced as the product seller and the article publisher | `src/lib/seo.ts` |
| 1.10 | Breadcrumb JSON-LD: add `name` on every `ListItem` (GSC shows "Unnamed item") | `src/lib/seo.ts` |
| 1.9 | Article schema on guides: `author` (Organization, or a named person if Karan agrees), `datePublished`/`dateModified`, image | guide page |

Deferred to Phase 4, because it touches Merchant Center and needs care:
- `ProductGroup` + per-pack `Offer` schema.
- Rendering `?pack=` server-side.

## Phase 2: guide system upgrade (Codex)

Upgrade the guide template once, then reuse it for every new page.
- **Answer box at the top:** "Short answer" with 2–3 sentences and a "Works on / Avoid on" chip list.
- **Steps:** numbered, with a photo slot per step. Use a real photo when we have one, otherwise a neutral illustration, never a fake before/after.
- **Surface table:** surface, works?, how hard to press, notes.
- **"How we tested":** surface, mark, number of strokes, time taken, and what didn't work. Real data only; leave a TODO until Karan's photos arrive.
- **FAQ block** of 4–6 Qs with FAQPage JSON-LD. Google rarely shows these as rich results, but AI answers use them.
- **Related guides** chosen by topic rather than "all siblings", plus a contextual product CTA showing price per piece.
- **Byline and dates:** "By the Hello Tidy team · Updated {date}", with an `/about` link explaining who we are.
- **Content model:** move guides to a typed data model (MD/MDX or TSX objects) with fields: slug, title, description, primaryKeyword, answer, worksOn, avoidOn, steps, tested, faqs, related, published, updated, hero image.

Also expand the 3 existing guides to 900–1,500 words each, keeping their URLs. Split the combined "switchboards, tiles, kitchen" guide:
- Keep the URL as the "switchboard" guide.
- Move the tiles and kitchen content into the Wave A and B pages below.
- Use a 301 or a canonical only if the topic changes completely.

## Phase 3: new pages in waves

India search volumes per month (OpenSEO / DataForSEO, Google India, 12 Dec 2026). KD 0–21 means low difficulty almost everywhere, so a young site can rank.

| Cluster | Keywords (monthly searches, India) | Target page |
|---|---|---|
| Head term | **magic eraser 90,500** (KD 21), magic eraser sponge 8,100, magic sponge 4,400, magic cleaning sponge 1,600, melamine sponge 1,600, melamine foam 720, cleaning eraser 880, eraser sponge 320, magic eraser price 260 | Product page |
| Generic sponge | cleaning sponge 2,400, sponge for cleaning 2,400, kitchen sponge 1,600, scrub sponge 1,300 | Product page copy and FAQ; a "magic eraser vs scrub sponge" comparison |
| Walls | **magic eraser for walls 5,400 + on walls 4,400**, wall cleaning 6,600, how to remove stains from wall 720, how to clean walls 390, wall stains 260 | New landing `/magic-eraser-for-walls` and a new guide on removing wall stains |
| Wall marks | pencil marks 590, crayon 480, pen marks 390, marker 40, sketch pen 20 | Existing crayon guide (pillar for crayon, pencil and pen) |
| Tiles | **tiles cleaning 33,100, bathroom tiles cleaning 12,100**, how to clean bathroom tiles 1,300, tiles saaf karne ka tarika 170, kitchen tiles 170, grout 110 | New guide on cleaning bathroom tiles |
| Hard water | how to remove hard water stains 880, from tiles 390, hard water stains removal 140 | New guide on hard water stains |
| Shoes | **white shoe cleaner 9,900**, how to clean white shoes 1,300, white sneakers 590, magic eraser for/on shoes 780, sole 90 | New landing `/white-shoe-cleaner-sponge` and a white shoes guide |
| Switchboards | **how to clean switch board 1,900** (low competition), switch board cleaning 590, at home 90 | New dedicated guide (split from the combined guide) |
| Brand comparison | mr clean magic eraser 1,600, magic eraser amazon 390 | Comparison guide (facts only, no logos) |
| How it works | how to use magic eraser 320, how to use magic sponge 140, how does it work 170, what is magic eraser 110, uses 110 | Existing how-to-use guide plus the "what is" page |
| Adjacent kitchen | how to clean fridge 720, gas stove 480, marble 320, steel sink 110 | Wave C (only where the sponge truly helps) |

Google AI Overviews / AI Mode already show us (GSC, generative AI scope, last 3 months):
- how-to-use guide: 63 impressions, 1 click.
- crayon guide: 43 impressions, 1 click.
- product page: 14 impressions.
- In short, the guides are what AI cites, so more guides means more AI visibility.

Indexing check (URL Inspection, 12 Dec 2026): home, product, guide hub, switchboard guide, FAQ, about, contact, privacy, terms and track are all indexed. Product snippets pass, with warnings for the missing `review` and `aggregateRating`. Add them only once real reviews exist. The breadcrumb items show as "Unnamed item", so the breadcrumb schema needs a `name` on each item.

**Wave A: highest volume (ship first)**

| URL | Primary keyword (India per month) | Type |
|---|---|---|
| Product page (rework) | magic eraser 90,500 / magic eraser sponge 8,100 / magic sponge 4,400 | Title, H1, intro and FAQ (see Q1) |
| `/magic-eraser-for-walls` | magic eraser for walls 5,400 + on walls 4,400 | Commercial landing: what it removes, which paints are safe, spot-test steps, before/after, buy box with packs |
| `/guides/how-to-clean-bathroom-tiles` | bathroom tiles cleaning 12,100 / how to clean bathroom tiles 1,300 | Guide (grout, soap film, hard-water film), product where it fits |
| `/white-shoe-cleaner-sponge` | white shoe cleaner 9,900 / magic eraser for shoes 780 | Commercial landing (soles, rubber edges, canvas: what works) |
| `/guides/how-to-clean-switch-board` | how to clean switch board 1,900 + 590 | Guide, safety first (power off, damp not wet) |
| `/guides/how-to-remove-stains-from-walls` | how to remove stains from wall 720 / how to clean walls 390 / wall cleaning 6,600 | Hub for all wall stain types (oil, food, scuffs, damp marks), linking to the crayon pillar |

**Wave B**

| URL | Primary keyword | Type |
|---|---|---|
| `/guides/how-to-clean-white-shoes` | how to clean white shoes 1,300 / white sneakers 590 | Guide |
| `/guides/how-to-remove-hard-water-stains` | hard water stains 880 + 390 + 140 | Diagnostic guide (when the sponge works vs when a descaler is needed) |
| `/guides/what-is-a-magic-eraser` | what is magic eraser 110 / how does it work 170 / melamine sponge 1,600 (informational part) / uses 110 | Explainer plus uses hub (sourced: BASF Basotect) |
| `/guides/magic-eraser-vs-mr-clean-and-scrub-sponges` | mr clean magic eraser 1,600 / scrub sponge 1,300 / cleaning sponge 2,400 | Honest comparison: price per piece in India, size, availability. Discloses that it is our page. |
| `/guides/clean-greasy-kitchen-tiles` | kitchen tiles 170 / chipchipi tiles | Guide |
| `/guides/is-magic-eraser-safe` | is magic eraser safe / surfaces to avoid (low volume, high AI value) | Safety reference |

**Wave C: long tail and FAQs**
- Topics: magic eraser on stainless steel, on car (mostly "don't"), on glass, how long a magic eraser lasts and whether it can be reused, microplastics (honest and sourced), magic eraser alternatives.

**Wave D: Hindi** (after Waves A–B show traction)
- Pages: `/hi/guides/deewar-se-pen-ke-nishan-kaise-hataye`, `/hi/guides/switch-board-saaf-kaise-kare`, `/hi/guides/bathroom-tiles-saaf-karne-ka-tarika`, `/hi/guides/white-shoes-ke-sole-kaise-saaf-kare`.
- Needs: `lang="hi"` on those pages, `hreflang` pairs, and a Hindi FAQ.

Each wave ships as one deploy. Afterwards:
- Add the pages to the sitemap.
- Run IndexNow.
- Karan requests indexing in GSC (URL Inspection → Request indexing, up to about 10 a day).

## Phase 4: commerce schema (careful, Merchant Center)

- Model each pack as its own variant: a `ProductGroup` with `variesBy` and a `Product` per pack, each with its own `Offer`, SKU and `?pack=` URL.
- Render the selected pack server-side from `?pack=`, so the HTML price matches the feed. Keep a sold-out pack visibly sold out.
- Use real product photos (Phase 0.4) in the gallery and feed instead of generated images.

## Phase 5: off-site GEO (Karan, with drafts from Claude/Codex)

AI answers cite third parties more than brand sites.
- **Listicles and outreach:** NoBroker (wall-cleaning roundup), NDTV Food (festive cleaning), HouseGyan, and home and parenting blogs (FirstCry for crayon on walls). Pitch with price per piece and a free sample.
- **Reddit and Quora:** genuine, disclosed answers in r/india, r/IndianSkincareAddicts-style home threads, and Quora "best magic eraser India". Never astroturf.
- **YouTube Shorts and Instagram reels:** one 20-second demo per guide (the reel references already exist in `docs/REEL-IMPLEMENTATION.md`). Embed each one in its guide.
- **Marketplaces:** an Amazon.in listing gets cited by AI shopping answers. Separate decision for Karan.
- **ChatGPT shopping:** check OpenAI's merchant programme for product feeds (we already generate a Google feed). Verify the current signup process before relying on it.

## Measurement (weekly)

- **GSC:** impressions and clicks by page; queries at positions 5–20 (striking distance) feed the next rewrite.
- **Admin visitors:** "AI assistants" channel visits and orders (after task 1.4).
- **Manual AI check every 2 weeks:** ask ChatGPT, Perplexity and Gemini 10 fixed prompts ("best magic eraser in India", "how to remove crayon from wall", …) and log whether hellotidy.in is cited.

## Execution order

1. Phase 0.5 GSC quick wins, then Phase 1 (Codex, now).
2. Phase 2 template and the 3 existing guides (Codex), in parallel with Karan doing Phase 0.
3. Wave A, then B, then C, roughly one wave per week. Each wave is reviewed by Claude: build, visual QA, schema test, facts check.
4. Phase 4 once photos arrive.
5. Phase 5 runs continuously.

## Progress log

**12 Dec 2026**
- Phase 0.5 quick wins shipped (02bb7da): the product page targets "magic eraser sponge", the crayon guide became the wall-marks pillar, and the how-to-use guide was rewritten.
- Phase 1 shipped (e344ba2): guide links from the use-case cards, per-page Open Graph, sitemap dates, an "AI assistants" channel, robots.txt for AI crawlers, a rich llms.txt and the IndexNow key.
- Phase 2 template and three Wave A guides shipped (95ecfca):
  - Guides: switch board, bathroom tiles, wall stains.
  - The combined guide now 308-redirects to the switch board guide.
- Wave A landings shipped (fc6f61e): `/magic-eraser-for-walls` and `/white-shoe-cleaner-sponge`.
- IndexNow: all 18 sitemap URLs submitted (HTTP 202).
- To do (Karan): GSC URL Inspection, then Request indexing, for the 7 new or changed URLs. Add the site to Bing Webmaster Tools.
- Next: Wave B (white shoes guide, hard water stains, what is a magic eraser, comparison, greasy kitchen tiles, is it safe), then Phase 4 schema once the real photos arrive.
- Wave B shipped (34f8840, a31921f): white shoes, hard water stains, what is a magic eraser, magic eraser vs scrub sponge, greasy kitchen tiles, is a magic eraser safe. The new URLs were sent to IndexNow.
- Site total: 11 guides and 2 use landings. Next: Wave C long tail (stainless steel, car, glass, how long it lasts, alternatives), then Wave D Hindi pages after 4–6 weeks of GSC data.
- Wave C shipped (f0d5b09 and the following commit): stainless steel sink, magic eraser on car, magic eraser on glass, how long a magic eraser lasts, how to clean a fridge ("alternatives" was swapped for fridge: 720/mo vs 10/mo). Site total: 16 guides and 2 use landings.
