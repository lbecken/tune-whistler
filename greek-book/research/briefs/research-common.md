# Common brief for Part IV researchers — "Wine-Dark Sea"

You are a research historian for "Wine-Dark Sea: The Epic Story of Ancient Greece", an illustrated history book (DK / National Geographic standard) for a smart 15-year-old. Work in /home/user/tune-whistler/greek-book/. Your product is ONE research dossier file; an independent verifier will then attack every claim in it, and writers will print only what survives. Deep research: take your time.

READ FIRST
1. research/README.md — the standard, the required 11 sections, source rules. Follow it exactly.
2. PLAN.md — the whole book plan (so you know which chapter owns what) and the "Final-pass checks" list.
3. WRITING.md — audience, tone, sensitive-content rules, names rule.
4. One finished dossier as a model of depth and format, including its Verification log: research/17-olympic-games.md (skim structure; read a few claims and the "Safe-to-print summary" closely).
5. What is ALREADY PRINTED that touches your chapter: grep the finished spreads (spreads/*.html) for your chapter's names, dates and quotations, and list in your dossier (section "Connections") every fact already printed elsewhere, with file name, so writers neither contradict nor repeat it. Known overlaps are listed in your chapter brief.

HARD-WON RULES (earlier dossiers broke each of these; the verifier will check)
- Open the source. Every claim cites something you opened in this session (URL + exact locus). Search-result snippets and memory are not sources. Mark anything else UNVERIFIED.
- Ancient texts: cite book.chapter and quote ONLY from a public-domain translation whose printed edition you actually opened as a scan or faithful transcription (archive.org scans, Loeb volumes published before 1930, Perseus only where it reproduces the named printed edition). Name translator, year, volume and page. Online texts are often silently revised: where you could not see the printed page, say so. Safe choices: Herodotus tr. A. D. Godley (Loeb, 4 vols, 1920–25) or G. C. Macaulay (1890) — pick ONE as the main translation and say which (earlier chapters mostly use Godley); Thucydides tr. Crawley (1874); Plutarch's Lives tr. B. Perrin (Loeb 1914–26); Pausanias tr. J. G. Frazer (1898); Aeschylus tr. H. W. Smyth (Loeb 1922–26); Diodorus tr. Oldfather only vols published before 1930 (check each). Do NOT use: Edmonds, any Penguin/Oxford World's Classics/Landmark translation, Wikipedia's or Livius's own translations as quotable text (Livius may be cited as a secondary source).
- Near Eastern texts (Old Persian inscriptions, Babylonian chronicles, the Cyrus Cylinder, Persepolis tablets): modern translations are in copyright. Give the locus, a short literal paraphrase marked "paraphrase", and name a public-domain translation if one exists (e.g. King & Thompson 1907 for Bisitun; Rogers 1912 for the Cyrus Cylinder) with its exact wording from the scan.
- Modern scholarship: open at least six pieces of real scholarship or official museum/excavation publications per chapter (open-access journal articles, BMCR reviews that summarize books, university or museum pages by specialists, Encyclopaedia Iranica, Achemenet, Livius, the Ministry of Culture's Odysseus pages, excavation project pages). Where historians disagree (numbers of troops, routes, motives, dates), give the range and the majority view; never print an ancient army number as fact.
- Numbers: every figure gets a source and a confidence. Ancient figures are "Herodotus says…"; give modern estimates with the scholar's name.
- Dates: give the field's form (e.g. 490 BCE; "probably late August or September 480"), and flag every date that is traditional or disputed.
- Names: propose the familiar English form per WRITING.md's names rule and check how any name already printed in spreads/ is spelled (grep). List the forms you recommend.
- Coordinates: from Pleiades (give the Pleiades ID) or an official source, to 2 decimals. For battle maps, give ancient vs modern coastlines where they differ (Thermopylae, Marathon's marsh, Salamis straits) and cite the geological/archaeological study you opened.
- Images: at least 20 real, findable items. For each: institution + accession number or the exact Wikimedia Commons file title; what it shows; date; licence as actually shown on the page you opened (CC0 / public domain / CC BY / CC BY-SA with author). Prefer open-access museums (Met, Cleveland, Getty, Walters, Art Institute of Chicago, Rijksmuseum, Yale, Smithsonian/NMAA, LACMA) where they hold relevant objects. Flag objects in Greek or Italian state museums, the Vatican, Iran's national museums and the Louvre/British Museum (photo licence may differ from object rights). Say which images are ALREADY USED in the book (run: node tools/img.mjs list) so writers pick different ones. Do not add images to the registry yourself.
- Diagram and map specifications: for every map, battle plan, cutaway or diagram named in your chapter brief, write a specification a designer can draw from: each element marked "attested" (with source) or "reconstructed" (whose reconstruction), dimensions, positions, and what must NOT be shown because it is unknown.
- Popular errors: at least eight, each with the correction and source. Films and games (e.g. "300") are fair game as sources of error; describe, do not quote them.
- EPIC: The Musical connections only where real; never quote its lyrics.
- Sensitive content (WRITING.md): battle deaths, mutilation, enslavement, human remains — say what the evidence is and suggest wording suitable for a 15-year-old.
- Keep helper files in your private scratch folder (named in your chapter brief). Write only your dossier file. Do not commit or push.

LENGTH: 5,000–9,000 words. Completeness and exact sourcing matter more than polish.

FINAL REPORT (brief): dossier path; number of numbered claims; the three most important things a writer could get wrong; the main UNVERIFIED items; any place where you could not open a printed edition.
