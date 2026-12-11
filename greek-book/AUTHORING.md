# Authoring spreads for *Wine-Dark Sea*

How to write and lay out a spread. The design system is `styles/book.css`; the builder is
`tools/build.mjs`; the checker is `tools/lint.mjs`. Working examples of every component are in
`spreads/_demo/` (build them with `node tools/build.mjs --only _demo --png`). Copy from them.

## 1. Commands

```sh
node tools/build.mjs                          # whole book -> dist/book.html, both PDFs, dist/credits.json
node tools/build.mjs --only "05*" --png       # glob, or --only odyssey (substring of the path); PNG previews
node tools/build.mjs --only "2*" --out part-2 # per-part PDFs: dist/part-2-spreads-screen.pdf, …
node tools/build.mjs --profile print          # 300 ppi images for the printer (default: --profile screen)
node tools/build.mjs --only _demo --no-pdf --png   # fastest preview loop
node tools/lint.mjs [--only text] [--quiet]   # lint whatever the last build contained
```

- Previews: `dist/preview/<file-name>.png` (about 1700 px wide). **Always look at them** after a change.
- PDFs: `dist/<out>-spreads-<profile>.pdf` (432 x 280 mm spreads; the cover is 216 x 280) and
  `dist/<out>-pages-<profile>.pdf` (216 x 280 mm single pages). Default `<out>` is `wine-dark-sea`.
- Profiles: `screen` (default; images ~150 ppi at printed size, JPEG q76, ~0.6 MB per spread) and
  `print` (~300 ppi, q90, ~2 MB per spread). Text, maps and diagrams stay vector in both; rasters
  embedded in map SVGs are resampled too.
- The build stops on unknown image ids. `--allow-missing` builds with placeholders (lint still fails).
- A spread is done when `lint` reports no errors and the PNG looks right.

Lint reports per spread: overflowing text (`overflow`), text over other text (`collision`), elements
past the trim (`outside`) or in the bottom furniture zone (`foot-zone`), text in the gutter
(`gutter`), broken / unknown images, low-resolution images (warning), text under 7 pt
(`tiny-text`), text outside the margins (warning) and the word count (warning outside 350–550).
The gutter check includes text inside inlined SVG maps and diagrams.

## 2. Files

- One spread per file: `spreads/NNN-slug.html`, e.g. `spreads/052-odyssey-cyclops.html`. Files build in
  name order (subfolders too), so number in steps of 10 to leave room (`050`, `060`, …).
- Folders or files starting with `_` (e.g. `spreads/_demo/`, `spreads/_drafts/`) are skipped unless
  selected with `--only`.
- A file holds exactly one `<section class="spread">…</section>` fragment: no `<html>`, `<head>`,
  `<style>` or `<script>`. Use inline `style=""` only for placement and the documented custom properties.

## 3. Spread skeleton

```html
<section class="spread" data-part="2" data-chapter="8" data-title="The Odyssey"
         data-from="-725" data-to="-675" data-dates="Odyssey composed c. 725–675 BCE">
  …blocks placed on the grid…
</section>
```

| attribute | meaning |
|---|---|
| `data-part` | 1–8, or 0 for front/back matter. Sets `--accent` (part colour) and the part tab. |
| `data-chapter`, `data-title` | running foot on the right page: "Chapter 8 · The Odyssey". `data-runfoot="…"` overrides it. |
| `data-from`, `data-to` | years for the timeline ribbon; **negative = BCE** (`-725`). Same value = a single point. The ribbon runs 3000 BCE → today in eight part segments (boundaries 1100, 700, 499, 479, 431, 336, 146 BCE); the current part is drawn taller. |
| `data-dates` | optional label printed over the ribbon marker (default: "725–675 BCE"). |
| `data-furniture` | `none` (part openers, cover: no ribbon/folios/tab) or `folio` (folios and running foot only). |

Classes on the section: `single` (one 216 mm page: the cover), `dark` (black-glaze spread),
`opener` (part opener: dark, no ribbon if combined with `data-furniture="none"`).

The build adds the furniture: part tabs on the outer top edges, the timeline ribbon, folios and running
feet. Never place content in the bottom 17 mm (below row `r12e`).

## 4. The grid

Each page: 12 columns (12.17 mm) with 4 mm gaps; margins outer 12, top 13, inner 14, bottom 17 mm.
The spread is one CSS grid with **named lines**:

- columns `c1`…`c12` (left page), `c13`…`c24` (right page). `cN` is the start of column N, `cNe` its end.
- rows `r1`…`r12` (17.17 mm each, 4 mm gaps), `rNe` = end of row N. `r12e` is the bottom of the live area.
- edges: `bleed-l`, `bleed-r`, `bleed-t`, `bleed-b` (the trim) and `spine` (the centre fold).

```html
<div class="text" style="grid-column: c1 / c8e; grid-row: r7 / r12e">…</div>      <!-- 8 columns, rows 7–12 -->
<figure class="hero" style="grid-column: bleed-l / c17e; grid-row: bleed-t / r7e">…</figure>  <!-- bleeds off top-left -->
```

Shortcuts: `.L` (c1/c12e), `.R` (c13/c24e), `.LR` (c1/c24e), `.bleed` (whole spread), `.bleed-L`,
`.bleed-R`, `.bleed-x` (full width), `.rows-all` (r1/r12e), `.z-back` / `.z-front` (stacking).
Grid items may overlap (e.g. a title over a hero image): later items paint on top.

Inside an area, stack blocks with `.stack` (4 mm gaps; `.tight` 2.5 mm, `.loose` 6 mm; a child with
`.grow` takes the spare height). To keep the spread's column lines inside a nested block, use
`.sub` (CSS subgrid) and place its children with the same `cN` names:

```html
<div class="sub" style="grid-column: c13 / c24e; grid-row: r9 / r12e; grid-template-rows: auto 1fr">
  <div class="facts" style="grid-column: c13 / c24e">…</div>
  <aside class="box face" style="grid-column: c13 / c18e">…</aside>
  <aside class="box how"  style="grid-column: c19 / c24e">…</aside>
</div>
```

**Gutter rule:** no text within 12 mm of the spine. Text blocks must end at `c12e` and start at `c13` or
later. Images (and maps) may cross the spine; keep faces and key details out of the middle 20 mm.

Useful heights: 1 row 17 mm · 2 rows 38 · 3 rows 60 · 4 rows 81 · 5 rows 102 · 6 rows 123 · 12 rows 250 mm.

## 5. Words

350–550 words per spread (openers ~200, map spreads ~150): standfirst 30–50, body blocks 60–120 each
(2–4 blocks), captions 15–40, boxes 40–90. Lint prints the count. Write tight; cut before you shrink.

## 6. Images and maps

```html
<img data-img="lion-gate-mycenae">                       <!-- src and alt come from assets/images.json -->
<img data-img="lion-gate-mycenae" alt="Better alt text">  <!-- your alt wins -->
```

- Ids come from the manifest `assets/images.json`; add images with `tools/img.mjs` (see `tools/IMAGES.md`).
  Unknown ids stop the build. Credits per page go to `dist/credits.json` automatically.
- Crop with `object-fit` cover (default) and aim it with `--pos`: `style="--pos: 50% 20%"` (x y).
- For cut-out objects, prefer a transparent PNG (see `demo-agamemnon-mask-cut`) or a photo on a
  plain white background with `.fig.cutout.multiply`. Add `.shadow` for a soft drop shadow (costs file
  size: Chromium rasterises filtered images at 300 ppi).
- The build resamples images to ~300 ppi at their printed size for the PDFs; still choose files of at least
  2000 px for anything larger than a quarter page (lint warns under 150 ppi).
- **Spread-wide maps** (any map that crosses the spine) must be generated with the map tool's `gutter`
  option so that no label falls in the centre 24 mm (see `tools/MAPS.md`). Lint checks SVG text in the
  gutter like any other text, and fails the spread if a label sits there.
- Maps: `<figure class="map" data-svg="assets/maps/NAME.svg"></figure>`. The SVG is inlined at build time;
  if it does not exist yet a hatched placeholder is drawn. Maps are drawn at their final size in mm
  (`tools/MAPS.md`): use `.map.natural` so the map keeps its own proportions, and give it the width it
  was drawn for (a 400 mm map = `c1 / c24e`). Other SVG diagrams work the same way (`assets/diagrams/`).

## 7. Components

Every snippet below is placed on the grid with `style="grid-column: …; grid-row: …"` (omitted here).

### Chapter head and standfirst
```html
<header class="chapter-head">            <!-- .xl (68 pt) / .sm (38 pt) variants; .on-image for light text on photos -->
  <div class="kicker">Chapter 8 · The Odyssey</div>
  <h1>The Cyclops’ Cave</h1>
  <div class="dates">Odyssey, Book 9</div>
</header>
<p class="standfirst">On his way home from Troy… <b>a trick, a blinding and a boast</b> – …</p>
```

### Body text
```html
<div class="text cols-2 dropcap">          <!-- cols-2 / cols-3; columns align with the grid when the
                                                 block spans a multiple of 2 or 3 grid columns -->
  <p>First paragraph gets the drop cap…</p>
  <h3>Nobody’s trick</h3>                 <!-- small-caps subhead in the accent colour -->
  <p>…</p>
</div>
```
Ragged right, no hyphenation. Paragraphs after the first are indented. `<i>` for titles and
transliterations; Greek script in `<span class="gr">ξενία</span>` or `lang="el"`.

### Figures
```html
<figure class="fig">                       <!-- image fills the grid area; caption below -->
  <img data-img="…" style="--pos: 50% 35%">
  <figcaption><b>Bold lead-in.</b> Caption text, 15–40 words.</figcaption>
</figure>
```
Variants: `.framed` (museum mat), `.round` (circular portrait; `--d: 30mm`), `.cutout` (transparent PNG
with a soft shadow, `object-fit: contain`), `.contain`, `.ratio` (`--ratio: 3 / 2` instead of filling),
`.cap-side` (caption beside the image; `--cap-w: 40mm`). `<span class="dir">Left</span>` for "◀ Left"-style pointers.

### Hero image (full-bleed or half-spread), with scrim and overlaid title
```html
<figure class="hero scrim-bottom" style="grid-column: bleed-l / spine; grid-row: bleed-t / r8e">
  <img data-img="…">
  <figcaption class="left"><b>Title</b> caption on the image.</figcaption>   <!-- .left / .top to move it -->
</figure>
<header class="chapter-head on-image" style="grid-column: c1 / c10e; grid-row: r6 / r8e; align-self: end">…</header>
```
Captions inside a hero sit on a small dark chip so they read over any picture (`.light` for a pale chip).
Scrims: `scrim-bottom`, `scrim-top`, `scrim-left`, `scrim-right`, `scrim-full`; fades into the page:
`fade-left`, `fade-right` (to black glaze), `fade-paper` (to paper, at the bottom).
Images that run to the trim are exempt from the edge checks; keep them out of the foot zone unless
the spread has `data-furniture="none"`.

### Object in focus (annotated figure)
```html
<figure class="annotated cutout" style="grid-column: c1 / c12e; grid-row: r3 / r12e;
        --img-x: 17%; --img-y: 13%; --img-w: 66%; --img-h: 61%">
  <img data-img="demo-agamemnon-mask-cut">
  <div class="note" data-at="62.1,13" style="left: 83.6%; top: 8%; --w: 31mm">
    <b><span class="num">1</span>One sheet of gold</b>Beaten thin and shaped from behind…</div>
  <div class="note left" data-at="42,34" style="left: 0%; top: 25%; --w: 31mm">
    <b>Closed eyes <span class="num">2</span></b>…</div>
</figure>
```
All numbers are percentages of the figure box. `--img-*` places the picture; make `--img-w`/`--img-h`
match the image's aspect ratio so targets land where you expect. `data-at="x,y"` is the target point:
the leader line, a dot and a ring are drawn automatically from the note's nearest edge (`.left` notes are
right-aligned and lead from their right edge). Optional: `data-side="top|bottom|left|right"`,
`data-elbow="h"` for a dog-leg line. Check the PNG and nudge the numbers.

### Boxes
The label ("EPIC connection", "How do we know?"…) is added by the CSS; start with an `<h3>` title.
```html
<aside class="box epic"><h3>The Cyclops Saga</h3>
  <p>EPIC gives this cave four songs, from <span class="song">Polyphemus</span> to …</p></aside>

<aside class="box how"><h3>Dating a grave with no names</h3><p>…</p></aside>

<aside class="box myth">
  <p class="claim">Odysseus spent ten years battling monsters.</p>
  <p class="truth">He spent seven of them on Calypso’s island…</p></aside>

<aside class="box words">
  <blockquote>Nobody is my name…</blockquote>
  <p class="source">Homer, <i>Odyssey</i> 9.366–67</p></aside>

<aside class="box greek">
  <div class="word" lang="el">ξενία</div>
  <div class="translit">xenia <span class="pron">· kseh-NEE-ah</span></div>
  <p class="meaning">Guest-friendship: the bond between host and stranger.</p>
  <p class="descendants">In English: <b>xenophobia</b>, <b>xenon</b>.</p></aside>

<aside class="box elsewhere">             <!-- .row puts the items side by side -->
  <ul><li><b>Egypt</b>Ahmose I founds the New Kingdom, c. 1550 BCE.</li><li><b>China</b>…</li></ul></aside>

<aside class="box face" style="--d: 22mm">
  <img data-img="demo-schliemann" style="--pos: 50% 28%">
  <h3>Heinrich Schliemann</h3>
  <div class="life">1822–1890 · Archaeologist</div>
  <div class="bio"><p>…</p></div></aside>
```
EPIC boxes name sagas and songs by title only: never quote lyrics.

### Pull quote
```html
<figure class="pull">                       <!-- .plain: thin rules instead of the meander -->
  <blockquote>If cattle and horses and lions had hands…</blockquote>
  <cite>Xenophanes of Colophon, c. 500 BCE · fragment 15</cite>
</figure>
```

### Horizontal timeline
```html
<ol class="timeline">                      <!-- one equal column per event; 4–7 events -->
  <li class="key"><img data-img="…"><time>c. 725 BCE</time><div><b>Homer</b>The Iliad and the Odyssey take shape.</div></li>
  <li><time>458 BCE</time><div><b>Aeschylus</b>The <i>Oresteia</i> is staged.</div></li>
</ol>
```
`.key` fills the dot. Images are optional (`--tl-img: 24mm` sets their height); use them on all items or none.

### Gallery of profile cards
```html
<div class="gallery" style="--cols: 3">    <!-- rows share the area's height equally -->
  <article class="card">
    <img data-img="demo-zeus" style="--pos: 50% 14%">   <!-- --img-h: 64% of the card by default -->
    <div class="card-body">
      <h4>Zeus <span class="gr">Ζεύς</span></h4>
      <div class="role">King of the gods</div>
      <p>…</p>
      <p class="attr">thunderbolt, eagle, sceptre</p>   <!-- printed as "Look for: …" -->
    </div>
  </article>
</div>
```

### Big question
```html
<div class="bigq" style="--q-top: 33mm">   <!-- --q-top: height of the "?" badge -->
  <div class="question"><h3>Did the Greeks believe their own myths?</h3></div>
  <div class="side for"><h4>Yes, they did</h4><ul><li>…</li></ul></div>
  <div class="side against"><h4>Not word for word</h4><ul><li>…</li></ul></div>
  <div class="verdict">Both. …</div>
</div>
```

### Map with numbered legend
```html
<figure class="map natural" data-svg="assets/maps/odyssey.svg" style="grid-column: c1 / c24e; grid-row: r1 / r10e"></figure>
<ol class="legend cols-3">                  <!-- numbered 1, 2, 3…; <li value="7"> to jump -->
  <li><b>Troy</b> – the war is over</li> …
</ol>
<p>Troy <span class="num">1</span> to Ithaca <span class="num">15</span> …</p>
```
`.num` badges and legend numbers use `--num` (default: the part accent). If the map's markers are
terracotta, set `style="--num: var(--terracotta)"` on the section. Badge variants: `.num.sea`,
`.num.ink`, `.num.tc`.

### Numbered steps
```html
<h3 class="subhead">How it was made</h3>
<ol class="steps">                         <!-- .across: steps side by side -->
  <li><b>Sheet</b>A lump of gold is hammered into a thin sheet.</li>
  <li><b>Shape</b>…</li>
</ol>
```

### Fact strip
```html
<div class="facts">                        <!-- 3–5 facts -->
  <div class="fact"><div class="big">1876</div><div class="lbl">Schliemann opens <b>Grave Circle A</b></div></div>
  <div class="fact"><div class="big">c.1550<small> BCE</small></div><div class="lbl">…</div></div>
</div>
```

### Part opener
```html
<section class="spread opener" data-part="2" data-title="Songs and Gods" data-from="-1100" data-to="-700" data-furniture="none">
  <figure class="hero fade-left z-back" style="grid-column: c9 / bleed-r; grid-row: bleed-t / bleed-b"><img data-img="…"><figcaption>…</figcaption></figure>
  <div class="stack tight" style="grid-column: c1 / c9e; grid-row: r1 / r5e"><div class="part-label">Part</div><div class="part-num">II</div></div>
  <div class="stack" style="grid-column: c1 / c9e; grid-row: r5 / r7e; justify-content: flex-end">
    <h1 class="part-title">Songs and Gods</h1><div class="part-dates">c. 1100 – 700 BCE</div></div>
  <div class="scene" style="grid-column: c1 / c8e; grid-row: r8 / r10e"><p>~120-word scene-setter…</p></div>
  <div class="strip" style="grid-column: c1 / c12e; grid-row: r11 / r12e; --n: 4">
    <h4>Meanwhile, elsewhere in the world</h4>
    <div><time>c. 1046 BCE</time><b>China</b>The Zhou overthrow the Shang…</div> …
  </div>
</section>
```
`.part-num.solid` fills the outlined numeral.

**Variant for landscape photographs** (`_demo/006-part1-opener-panel.html`): the photo fills the whole
spread and the title block sits in a dark `.panel` (accent rule on top; the numeral and title are scaled
down inside it, and the "elsewhere" strip puts its heading on its own row):
```html
<figure class="hero bleed z-back" style="--pos: 50% 45%"><img data-img="…"><figcaption>…</figcaption></figure>
<div class="panel" style="grid-column: c1 / c9e; grid-row: r2 / r12e">
  <div class="part-label">Part</div><div class="part-num">I</div>
  <h1 class="part-title">The Age of Heroes</h1><div class="part-dates">c. 3000 – 1100 BCE</div>
  <div class="scene"><p>…</p></div>
  <div class="strip" style="--n: 4; margin-top: auto"><h4>Meanwhile, elsewhere</h4><div>…</div></div>
</div>
```

### Cover and title page
The cover is `<section class="spread single opener" data-part="0" data-furniture="none">` (one 216 mm
page, no furniture; `.bleed` covers the whole page). A title page can be a single page or the right page
of a spread with `data-furniture="none"`. Helper classes:
```html
<div class="title-block on-image">             <!-- centred stack; .left for left-aligned; .on-image = light text -->
  <div class="cover-kicker">An illustrated history</div>
  <h1 class="cover-title">Wine-Dark Sea</h1>     <!-- 92 pt; .md = 68 pt -->
  <div class="ornament" style="--w: 70mm"><i></i></div>   <!-- meander – diamond – meander -->
  <p class="cover-subtitle">The Epic Story of Ancient Greece</p>
  <div class="cover-author">Author Name</div>
  <div class="cover-imprint">Publisher · 2027</div>
</div>
```

### Dark spread
Add `dark` to the section (`<section class="spread dark" …>`). Text, captions, boxes, leaders and
furniture switch colours automatically; accents are lightened for contrast. Use it for objects on
black backgrounds, night scenes, the Underworld, and no more than about one spread in ten.

### Ornament and rules
`<div class="meander"></div>` (accent-coloured Greek key band; `.thin`, `.gold`, `.vertical`),
`<div class="rule"></div>`, `<div class="rule accent"></div>`, `<span class="label">Small caps label</span>`.

## 8. House style (writers)

- Dates: "BCE" and "CE" (never BC/AD); "c." for approximate dates: c. 1550 BCE, 725–675 BCE, 31 BCE – 14 CE.
- **American spelling** (color, honor, center, defense) — the reader came from an American musical.
  The design files keep British-spelled class names; that is code, not copy.
- Names in their familiar Latinized forms: Achilles, Circe, Ajax, Heracles, Athens. Greek script only in
  "Greek word" boxes and gallery cards (`<span class="gr">`); transliterations in italics in body text.
- EPIC: saga and song titles in italics (*The Cyclops Saga*, *Polyphemus*); never quote lyrics.
- Numbers and units metric (km, m, kg); miles appear only on map scale bars. Numerals for 10 and above,
  words below, except in dates, measurements and fact strips.
- No chains of dashes, no exclamation marks. "You" is allowed, sparingly.
- Every caption starts with a bold lead-in and tells the reader something the picture alone does not
  (who, when, why it matters, what to look for).
- Quotations: public-domain translations or our own (mark "translated for this book" in the source line).

## 9. Do and don't

Do
- Start from the closest demo spread. Place every block explicitly with `grid-column` and `grid-row`.
- Give pictures the space: one dominant image per spread, at least a third of the area.
- Write captions that say something (who, what, when, why it matters), with a bold lead-in.
- Use "BCE"/"CE", "c." for approximate dates, and honest hedges ("probably", "the evidence suggests").
- Run build → look at the PNG → lint, for every change.

Don't
- Don't put text within 12 mm of the spine or in the bottom 17 mm; don't let a text block cross the spine.
- Don't shrink type, line spacing or margins to make text fit: cut words or give the block more rows.
- Prefer the components. If a spread truly needs its own `<style>` block (a custom diagram or gallery), every selector, including rules inside an inline SVG's own `<style>`, must start with a class that only this spread uses, named after the file (`.p2c10s3 …`). Never scope with a generic name (`.tree`, `.lnb`, `.map`): the book PDF combines all spreads into one document, so such rules restyle other spreads. Run `python3 tools/scopecheck.py` before handing in; it must report 0 leaks.
- Don't use fixed pixel sizes.
- Don't use images not in the manifest, hot-linked URLs, or images without an open licence.
- Don't use more than two boxes of the same kind on a spread, or more than five boxes in all.
- Don't quote EPIC lyrics (titles only); don't quote modern copyrighted translations — use public-domain
  ones or translate afresh and say so.
