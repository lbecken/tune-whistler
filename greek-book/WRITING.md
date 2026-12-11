# Writer's brief for Wine-Dark Sea

You are writing and laying out one or more double-page spreads of an illustrated history of ancient Greece for a smart 15-year-old who came to the subject through EPIC: The Musical. The standard is a professionally published DK or National Geographic book.

## Read first
1. `PLAN.md` — concept, voice, structure, the chapter list.
2. `AUTHORING.md` — the design system, grid, components, house style, build and lint commands.
3. `tools/IMAGES.md` and, if you make a map, `tools/MAPS.md`.
4. The chapter's **verified dossier** in `research/` — above all its `## Verification log` and safe-to-print summary.
5. Finished spreads for the standard expected: `dist/preview/p2-c08-s1-wanderings.png`, `p2-c08-s2-the-poem.png`, `p2-c08-s4-women-and-ithaca.png`, `p0-c01-s1-song-and-scroll.png`.

## Facts
- Write only from dossier claims tagged `[OK]`, `[FIXED]` (the corrected version) or `[HEDGE]` (the safe wording). Never use `[CUT]` or untagged or `UNVERIFIED` claims. Nothing from memory.
- If you need a fact the dossier lacks (usually a caption detail for an image you chose), open the museum's or another authoritative record, and list it in your report under "new facts" with the URL.
- Quotations: character for character from the verified public-domain wording, with locus, translator and year.
- Keep the scholars' uncertainty. "Probably", "about" and "most specialists think" are part of the truth. Give dates as BCE/CE with "c." where the dossier does.
- EPIC: refer to sagas and songs by title in italics; never quote lyrics; never use its artwork, logos, or photos of cast or creator. Use an EPIC connection box only where the link is real.
- Dark material (slavery, killing, sexual violence, human remains): state it plainly and briefly, without gore and without euphemism.

## Voice
A knowledgeable older friend: direct, concrete, curious, lightly witty. Short paragraphs. Every sentence carries a fact or an idea. No gushing, no talking down, no exclamation marks, no rhetorical-question chains, no "imagine…" openers, no strings of dashes. American spelling.

- Punctuation with quotation marks: as printed since Part I, commas and periods go outside the closing quotation mark unless they belong to the quoted sentence (“blood and speech”, shrines…). Spell "grey" as already printed throughout Parts I–II.

Names: use the familiar English form consistently across the book: Heracles (not Herakles or Hercules), Hephaestus, Asclepius, Achilles, Ajax, Oedipus, Aeschylus, Alcmene, Mycenae, Delphi. Keep the forms already printed in earlier chapters: Kronos, Ouranos, Knossos, Mecone, Klaros. Buildings keep their usual names (the Hephaisteion). Before printing a name, grep the finished spreads for how it was spelled.

## The spread
- 350–600 words including captions and boxes (lint counts them; map labels and reference numbers inflate its count slightly).
- One clear focal element (hero image, object, map or diagram), then three to six smaller entry points. Vary the spread types within a chapter.
- Every caption: bold lead-in, then what it is, its date, where it is now, and one thing the picture alone does not tell you.
- Cross-references as `<span class="xref" data-chapter="N">Chapter N</span>`.
- Set `data-part`, `data-chapter`, `data-title`, `data-from`, `data-to` on the section.
- Nothing in the gutter. Extra CSS only in a `<style>` block inside your own spread file, scoped to a class on your section. Do not edit `styles/book.css`, the tools, or other writers' files.

## Images, maps and diagrams
- Source images with `tools/img.mjs` (search, look at the contact sheet, add). Prefer the dossier's verified wishlist. Check `node tools/img.mjs list` first and do not reuse a picture already used elsewhere in the book unless your brief says so. Use the id prefix your brief gives.
- Images must be sharp at printed size, well lit and uncluttered. Museum photographs on plain backgrounds for objects.
- Nudity: classical art as it appears in museum displays and school textbooks is approved (statues, vase paintings, frescoes, the standard images of gods and heroes). Choose the best image for the page; do not pick sexually explicit scenes (e.g. symposium erotica, satyr scenes).
- Add images only with `node tools/img.mjs add` — never hand-edit `assets/images.json` — and confirm with `node tools/img.mjs show <id>` afterwards, re-adding if another writer's save overwrote yours.
- Maps: write a spec in `maps/`, build it with `tools/map.mjs`, relief on, coordinates only from the dossier's verified table (or checked by you and reported). A map crossing the gutter needs the `gutter` option.
- Diagrams and cutaways: draw them as inline SVG in the book's palette and fonts, to a professional standard — precise geometry, restrained colour, labels at 7–9 pt, dimensions only from verified figures. If you cannot make a diagram look professionally drawn, use a photograph or plan instead and say so in your report.

## Build and check
Build and lint in one chained command restricted to your files, because other writers build at the same time:
`node tools/build.mjs --only <your-file-prefix> --png --no-pdf && node tools/lint.mjs --only <your-file-prefix>`
Look at the preview PNG with the Read tool and iterate until there is no overflow, collision, awkward gap, weak crop or unclear diagram. Lint must show 0 errors. Do not git commit.

## Final report (under 220 words)
What each spread contains · word count · quotations and references printed · images with licences · map points with sources · `[HEDGE]` wording relied on · new facts with URLs · anything you were unsure of · preview PNG paths.
