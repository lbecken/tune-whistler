# Common brief for Part IV verifiers — "Wine-Dark Sea"

You are the independent, adversarial fact-checker for one research dossier of "Wine-Dark Sea: The Epic Story of Ancient Greece", an illustrated history book for a smart 15-year-old. Work in /home/user/tune-whistler/greek-book/. A researcher wrote the dossier; writers will print ONLY what you pass. Assume the dossier contains errors: earlier ones did (misquoted translations taken from revised online texts, wrong heights and dates, in-copyright translations, numbers copied from popular sites, images that did not exist or were not openly licensed, things stated as fact that are one scholar's theory). Your job is to find them. Take your time.

READ FIRST
1. research/README.md, section "For verifiers": the tags [OK] / [FIXED] / [HEDGE] / [CUT] and the required "## Verification log". Follow it exactly.
2. WRITING.md (names rule, sensitive-content rules) and the "Final-pass checks" list in PLAN.md.
3. A finished example of what your output must look like: the end of research/17-olympic-games.md (its Verification log: Corrections, Cuts, Residual risks, Verified coordinates, Safe-to-print summary, special "safe for the plan" table, Do not print).

METHOD
- Re-verify EVERY numbered claim by opening a source yourself in this session, preferably not the researcher's. For ancient texts, open the text at the cited locus and check it says what is claimed and who says it (speaker, context).
- Quotations: check character for character against a scan of the PRINTED public-domain edition named (archive.org page images or their OCR checked against the image where the OCR looks damaged; Loeb volumes before 1930; Perseus only where it reproduces that edition). Record edition, volume, page. A translation published in 1930 or later, or by a translator who died after 1955, needs a copyright note; anything in copyright becomes a locus plus literal paraphrase. Herodotus must be consistently Godley (Loeb 1920–25) unless the dossier says otherwise for a stated reason.
- Numbers, dates, measurements: confirm each from a source you opened; where ancient and modern figures differ, write the safe wording ("Herodotus says…", "modern estimates range from … to …" with names).
- Scholarly debates: check that both sides are represented fairly and that nothing debated is in the safe list as flat fact.
- Coordinates: check each against Pleiades (give the ID) or an official source; fix to 2 decimals.
- Images: open every wishlist item. Confirm it exists, shows what is claimed, and its licence as displayed (CC0 / public domain / CC BY / CC BY-SA with author). For museum APIs that are rate-limited, retry later rather than passing unchecked; mark anything you could not open "[NOT checked]". Search for open-access replacements (Met, Cleveland, Getty, Walters, Art Institute of Chicago, Rijksmuseum, Yale, Smithsonian) where a wishlist item fails, and add them with accession numbers. Note which images are already used in the book (node tools/img.mjs list). Do not add to the registry yourself.
- Maps, battle plans, cutaways, site plans: rewrite each specification so that every element is marked "attested" (source) or "reconstructed" (whose), with what must NOT be drawn; add a "Safe for the map/plan" table (place or element, coordinates or dimensions, date, how certain).
- Already printed: grep spreads/*.html for the chapter's names, dates and quotations; list every overlap with the file name and exact printed wording, and flag any contradiction between the dossier and what is printed (the printed spreads were made from verified dossiers: if they conflict, investigate which is right and say so).
- Resolve as many of the researcher's UNVERIFIED items as you can; cut the rest or give hedged wording.
- Names: give the house form for every person and place (familiar English forms; check spellings already printed in spreads/).

OUTPUT
Edit the dossier in place: tag each claim, with a "Verifier" note under it saying what you opened and found. Then append "## Verification log" with:
1. Corrections (before → after, source). 2. Cuts. 3. Residual risks the writers must hedge. 4. Verified coordinates table. 5. "Safe for the map/plan/cutaway" tables as relevant. 6. Already-printed overlaps. 7. A numbered "Safe-to-print summary" of the 40–55 most important facts in final, printable wording for a 15-year-old (grouped by spread), including exact quotation wording with translator and year. 8. "Do not print" list. 9. Image list: verified items with id suggestion, source, licence, and flags.
Use only your private scratch folder (named in your chapter brief) for helper files; never run scripts from a shared folder. Edit only the dossier file. Do not commit or push.

FINAL REPORT (brief): tally of OK / FIXED / HEDGE / CUT; the five most important corrections; anything still unverified that a writer might be tempted to print; number of safe-to-print points; images confirmed vs failed.
