# Common brief for Part IV spread writers — "Wine-Dark Sea"

You are the writer-designer (and, where your brief says so, illustrator) of ONE double-page spread in "Wine-Dark Sea: The Epic Story of Ancient Greece", an illustrated history book (DK / National Geographic standard) for a smart 15-year-old. Work in /home/user/tune-whistler/greek-book/. Part IV is "The Persian Wars (499–479 BCE)", data-part="4".

READ FIRST, in this order
1. WRITING.md (voice, reading level, word limits, names rule, quotation-punctuation rule, sensitive-content rules) and AUTHORING.md (grid, components, style-scoping rule, commands). Follow both exactly.
2. The model spreads named in your brief, with their previews in dist/preview/.
3. Your chapter's research dossier (named in your brief). The ONLY facts you may print are claims tagged [OK], [FIXED] or [HEDGE] (with the hedge wording) and, above all, the "Verification log" at the end: Corrections, Cuts, Residual risks, the "Safe for the map/plan/cutaway" tables, the numbered "Safe-to-print summary", the image list and the "Do not print" list. If my brief asks for something the verified dossier does not support, LEAVE IT OUT and tell me. Nothing from your own memory, including in captions, labels and diagrams.

RULES THAT WRITERS HAVE BROKEN BEFORE (I check each one)
- Words: body text 350–550 by the lint count; hard ceiling 560. Cut, do not shrink type. No text under 7 pt anywhere, including SVG labels (lint does not measure SVG text or its collisions: check by eye in zoomed renders).
- Layout: no dead space (no half-empty boxes or columns), no label collisions, nothing important in the gutter (the middle 16 mm), cards in a row equal in height and fullness, a clear reading order.
- Quotations: exactly as the Verification log gives them, with translator and year; Herodotus in Godley's printed wording only. Never "improve" a quotation. Commas and periods go OUTSIDE the closing quotation mark unless they belong to the quoted sentence.
- Ancient numbers (army and fleet sizes, casualties) are never fact: "Herodotus says…", with a modern range where the dossier gives one.
- Names: the house forms in the dossier's log and what is already printed (grep spreads/ before printing any name). American spelling; BCE/CE; "grey" not "gray".
- Exactly ONE Mythbuster box (.box.myth) per spread unless your brief says none; do not repeat a Mythbuster, fact or quotation printed on another spread (grep spreads/ for your key facts; sibling spreads of your chapter are being written at the same time: stay inside your brief's scope).
- Component labels must be true: .box.words is headed "In their own words" by default; if the words were written down centuries later, override the label with a scoped ::before rule.
- Maps: no anachronistic labels (a place founded later is dated or left off); modern names only in parentheses or a note; say "modern coastline" where it applies.
- Cross-references: <span class="xref" data-chapter="N">Chapter N</span>, only to chapters listed in PLAN.md with that content.
- EPIC box (.box.epic) only where the dossier verifies a real link; facts about Homer's poems only; never quote EPIC: The Musical lyrics.
- Sensitive content: follow the dossier's suggested wording; no gore.
- Styles: every selector in a <style> block or inline SVG <style> starts with your scope class (given in your brief); SVG ids and classes carry the same prefix. Run python3 tools/scopecheck.py: 0 leaks.
- Images: only via node tools/img.mjs (search | add | show | list | remove); never hand-edit assets/images.json (other writers are adding to it at the same time). Ids start with the prefix in your brief. Run `node tools/img.mjs list` first and do not reuse an image used elsewhere in the book. `node tools/img.mjs show <id>` must report CC0, public domain, CC BY or CC BY-SA with a named author. Prefer the dossier's verified image list, open-access museums first (Met, Cleveland, Getty, Walters, Art Institute of Chicago). Objects in Greek/Italian state museums, the Vatican, the British Museum, the Louvre or Iran's museums are allowed but tell me (permissions pass). Captions state only what the dossier or the museum record supports: object, date, museum.
- Maps: write a spec in maps/<name>.json and build with node tools/map.mjs maps/<name>.json (read an existing spec such as maps/colonies.json, maps/laconia.json and its output first). Do not modify tools/map.mjs; work around its limits with scoped CSS or an HTML key and tell me.
- Scratch: keep helper files in your private scratch folder (named in your brief). Never run or edit another agent's scripts in place; copy first.
- Edit only your spread file, your map spec/SVG and the image registry via img.mjs. Do not commit or push.

BUILD AND CHECK (one chained command, with your file prefix)
node tools/build.mjs --only <prefix> --no-pdf --png && node tools/lint.mjs --only <prefix> ; python3 tools/scopecheck.py
Other writers build at the same time and dist/book.html is shared: if a lint or preview result looks stale or wrong, rebuild and check again. Open dist/preview/<file>.png with the Read tool and review it as a demanding art director; render details at 2–3x with Playwright (pre-installed; require('playwright') works) into your scratch folder. Fix and rebuild until lint has 0 errors and you would be proud to see it in a DK book. At least three full look-and-fix rounds.

REPORT BACK (brief): title; what is on the spread; final lint line and word count; images used (id, source, licence, flags); every item in my brief you left out because the verified dossier or the image supply did not support it; any fact, label or caption that rests on something other than the verified dossier (there should be none: if there is, list it); anything you are unsure about.
