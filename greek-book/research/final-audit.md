# Final consistency audit (copy chief)

Read-only audit of every spread in `spreads/` as of 14 December 2026. Generated pages were skipped: p9-c07 (picture credits), p9-c08 (index) and p0-c00-s2 (contents). p8-c99 and p9-c06 are included. Check 1 was re-run after the credits pass, which another editor completed in commit 3bde533, so it lists only what still deviates. Line numbers refer to the HTML source.

The reusable script is `tools/audit.py` (`python3 tools/audit.py all OUT_DIR`, or `check NAME`). Each finding is graded:

- **MUST**: a factual contradiction, a dangling promise or a broken rule.
- **SHOULD**: a house-style fix.
- **NOTE**: no change required.

## Summary

| # | Check | MUST | SHOULD | NOTE |
|---|---|---|---|---|
| 1 | Translator credits | 0 | 6 | 4 |
| 2 | Quotation punctuation | 0 | 17 | 3 |
| 3 | Spelling | 0 | 7 | 1 |
| 4 | Dates and numbers | 0 | 3 | 2 |
| 5 | Names and terms | 0 | 11 | 6 |
| 6 | Facts printed more than once | 1 | 4 | 2 |
| 7 | Cross-references and kickers | 6 | 9 | 4 |
| 8 | Images | 0 | 0 | 1 |
| 9 | Mythbusters | 0 | 1 | 2 |
| 10 | Sensitive content | 0 | 2 | 4 |
| 11 | Structure | 0 | 2 | 3 |
| | **Total** | **7** | **62** | **32** |

---

## 1. Translator credits

There are no "trans." credits left. Every "tr." credit carries a year except the cases below.

- **NOTE**: commit 4e64086 changed the reading list (p9-c05-s1:123) and Sources (p9-c06-s1:117) to "1920–24". Godley's Herodotus is now credited the same way everywhere: books 8–9 as 1924 (p3-c13-s1:50, p4-c23-s2:59, :78, p4-c23-s3:76, p5-c27-s1:399) and the set as "1920–24". One last check: I believe the title page of Loeb volume IV (books 8–9) is dated 1925. If it is, change all of these to 1925 and "1920–25".
- **SHOULD**: Crawley appears in three forms:
  - 20 credits read "tr. Richard Crawley (Everyman ed., 1910)".
  - Six read "tr. Richard Crawley, 1874": p1-c05-s2:126, p3-c14-s1:72, p3-c16-s1:40, p5-c27-s3:106, p5-c29-s1:2790 and p6-c36-s1:80.
  - One reads "tr. Richard Crawley, 1910": p6-c33-s1:121.

  Sources prints "Richard Crawley, 1874 (Everyman ed., 1910)". → pick one form everywhere. The shortest that matches Sources is "tr. Richard Crawley, 1874".
- **SHOULD**: p5-c26-s2:81 "tr. F. G. Kenyon, 1920" is the only Ath. Pol. credit that is not 1895. → "tr. F. G. Kenyon, 1895". If you keep 1920, it is already in the Sources table.
- **SHOULD**: p7-c40-s1:140 "tr. Spillan & Edmonds, 1849" → "tr. Spillan and Edmonds, 1849", which is how Sources prints it.
- **SHOULD**: Morgan's Vitruvius is credited "M. H. Morgan, 1914" once and "Morgan, 1914" six times. → use one form, "tr. Morgan, 1914".
- **SHOULD**: the Sources table (p9-c06-s1) disagrees with the spreads it lists:
  - Homer/Murray chapters "3, 4, 6–9, 11, 13" leave out Ch10 (p2-c10-s3:210) → "3, 4, 6–11, 13".
  - Strabo/Jones "4, 17, 34, 38, 41" leaves out Ch8 (p2-c08-s1:74) → "4, 8, 17, 34, 38, 41".
  - p9-c06-s1:88 "early inscriptions 6, 14, 18" leaves out the Dreros law, which is marked "Translated for this book" at p3-c13-s1:66 → "early inscriptions 6, 13, 14, 18".
- **NOTE**: p6-c33-s4:380 "tr. B. B. Rogers, 1919" (Frogs) sits against six credits dated 1924. Sources lists both years, so this is acceptable if 1919 is the edition actually used.
- **NOTE**: some translators always appear with initials (A. D. Godley, B. Jowett) and others never do (Perrin, Frazer, Heath, Brownson, Burnet). Each name is now internally consistent; only Morgan (above) is mixed.
- **NOTE**: p4-c22-s1:122 "(Godley)" is a gloss attribution, not a quotation credit. p8-c43-s2:37 quotes Smyth as editor; Sources does not list Ch43 for Smyth, which is acceptable.

## 2. Quotation punctuation

The house rule is logical punctuation. There are no straight quotes in visible text and no doubled spaces.

**Comma inside a fragment (SHOULD):**
- p2-c09-s4:209 `the “birth of the gods,” turns` → `the “birth of the gods”, turns`
- p2-c12-s2:81 `raving Pythia,” wrote` → `raving Pythia”, wrote`
- p3-c13-s1:51 `abolishing slavery,” writes Hansen` → `abolishing slavery”, writes Hansen`
- p3-c16-s1:45 `“Like asses galled with heavy loads,” handing` → `…loads”, handing`
- p3-c16-s3:125 `“nearly two-fifths of the whole country,” Aristotle` → `…country”, Aristotle`
- p3-c16-s3:145 `the “Spartan mirage,” after` → `the “Spartan mirage”, after`
- p5-c25-s1:115 `“Before they knew it,” says Plutarch` → `“Before they knew it”, says Plutarch`

**Full stop inside a fragment that ends the writer's sentence (SHOULD; move the stop outside):**
- p2-c08-s1:74 `“blown off the map.”` → `“blown off the map”.`
- p2-c08-s1:91 `“the best in strength and in might.”` → `…might”.`
- p2-c08-s1:95 `“in the twentieth year.”` → `…year”.`
- p2-c09-s4:260 `“…honoured above all.”` → `…all”.`
- p3-c00-opener:33 `“shall be nothing.”` → `“shall be nothing”.`
- p3-c00-opener:44 `“the gods.”` → `“the gods”.`
- p3-c14-s1:114 `“melt and flow away like the figures.”` → `…figures”.`
- p3-c16-s1:43 `“the worst governed of well nigh all the Greeks.”` → `…Greeks”.`
- p3-c17-s3:121 `“not by money, … strength of body.”` → `…body”.`
- p2-c06-s2:105 `“were not important carriers of the tradition.”` → `…tradition”.`

**NOTE:**
- p2-c06-s1:38 (Muhly) and p3-c16-s1:132 quote a clause that does end the original sentence, so the stop can stay inside.
- p7-c41-s2:147 (Cicero) keeps the translator's internal punctuation, as PLAN allows.

## 3. Spelling (American; "grey", "scepter", "theater")

All of these are outside quotations:
- p1-c01-s1:56 `ploughland` → `farmland`
- p1-c02-s1:247 `storeys` → `stories`
- p1-c02-s3:61 `multi-storey … three storeys` → `multistory … three stories`
- p4-c20-s2:86 (label) `Six storeys` → `Six stories`
- p4-c24-s1:139 `labelled` → `labeled`
- p6-c33-s3:98 `labelled` → `labeled`
- p1-c99:209 `forward towards Homer` → `forward toward Homer`

**NOTE**: "burnt", "leapt", "learnt", "axe", "dialogue" and "catalogue" are accepted American variants. "Theatre" and "Harbours" in p9-c06 are book titles and are correct as printed. Every other British form found is inside a quotation: colour, honours, valour, towards, armour, judgement, offences, recognised, vapour, favours and honourable.

## 4. Dates and numbers

- **SHOULD**: "about" dominates (about 533 uses, against roughly 280 of "c."). "c." appears in running prose here:
  - p1-c01-s2:71
  - p1-c02-s3:78
  - p1-c03-s1:52
  - p1-c03-s2:33
  - p1-c03-s3:159
  - p1-c04-s3:134
  - p1-c05-s1:62, 67
  - p1-c05-s2:79
  - p2-c06-s1:23, 198
  - p2-c11-s2:145
  - p2-c12-s2:97

  → "about" in prose; keep "c." in captions, labels and ribbons.
- **SHOULD**: p1-c02-s3:48 `(95% probability)` → `(95 percent probability)`. Charts keep "%".
- **SHOULD**: p1-c99 ribbon and data-from/to "c. 3300–1050 BCE" (data -3300/-1050) disagree with the Part I opener and glance block "c. 3200–1100 BCE". → align the timeline to 3200–1100, or change the opener.
- **NOTE**: the modern-date ribbons mix "CE" (p8-c43-s2 "330–1269 CE", p8-c43-s3, p8-c45-s2 "1850–2026 CE") with plain years (p8-c44).
- **NOTE**: everything else is clean: day-month-year order, en-dash ranges, thousands commas, no BC/AD, and numerals from 10 up.

## 5. Name and term variants

- **SHOULD**: p8-c45-s3:145 `Pheidias’ workshop` → `Phidias’ workshop` (18 uses against 1).
- **SHOULD**: p8-c45-s3:151 `Propylaea` → `Propylaia` (8 against 1).
- **SHOULD**: p5-c31-s1:168 `Herakles` → `Heracles`.
- **SHOULD**: p3-c14-s2:61 `Agrigento’s standing temples` → `Akragas’ standing temples`.
- **SHOULD**: p8-c44-s1:244 `northeastern Peloponnesos` → `the northeastern Peloponnese`.
- **SHOULD**: Kythera (p1-c02-s1:39) and Cythera (p2-c08-s1:74, 83) both appear → `Kythera` throughout. The Strabo quotation at :74 may keep its own spelling.
- **SHOULD**: Saka in prose (p4-c20-s2:118, p4-c21-s2:57) and Sacae on maps (p4-c22-s1:210, p7-c37-s3:101) → `Saka` on the maps.
- **SHOULD**: p2-c09-s2:51 "Typhoeus" sits beside the caption "Typhon" at :46 → `Typhoeus (Typhon)` at first mention.
- **SHOULD**: p8-c42-s1:50 `Tarentum` → `Taras (Roman Tarentum)`, since the book uses "Taras" elsewhere.
- **SHOULD**: kleos is glossed "Glory" in Ch7 and the glossary but "Fame" at p2-c08-s2:275 → `Fame, glory`.
- **SHOULD**: possessives of names ending in -s mostly take s’ (about 260 uses), but s’s appears about 46 times:
  - "Darius’s" ×7 in Ch37, against "Darius’" ×11
  - "Aeschylus’s" at p8-c43-s2:37
  - "Athens’s" in p7-c39-s2
  - "Zeus’s" in p2-c09-s4
  - Hellenistic names: Aristarchus’s, Polybius’s, Demetrius’s, Lysimachus’s and Paullus’s
  - Evans’s and Ventris’s

  → apply s’ throughout.
- **NOTE**:
  - "Phaleron" sits beside "Demetrius of Phalerum", which is the conventional form.
  - "Alopece" in prose sits beside "Alopeke" inside an AIO quotation.
  - "Stoa of Attalos" (a building name) sits beside "Attalus".
  - "Heliodoros" appears in a quotation and "Heliodorus" in a label (p7-c38-s2).
  - "chōra" and "exōmis" in the alphabet table sit beside "chora" and "exomis" in the chapters.
  - "metic" is glossed in six slightly different wordings that mean the same thing.

## 6. Facts printed more than once

- **MUST**: p4-c23-s3:82 says `Aristodemus, the only one of the 300 to come home from Thermopylae`. p4-c22-s2:213 names Pantites as a second survivor. → `Aristodemus, shunned as a coward after Thermopylae, fought recklessly to die and was still denied honors`.
- **SHOULD**: Homer's date is worded five ways:
  - "8th or 7th century BCE": p0-c01-s1:24, p2-c99:100, and the ribbons on p2-c08-s1, s3 and s4.
  - "8th–7th century BCE": ribbons on p2-c07-s1 and s2.
  - "c. 800–600 BCE": ribbon on p2-c08-s2, and p4-c24-s1:165, which says "This book dates the poems to about 800–600 BCE".
  - "c. 700 BCE": ribbon on p2-c11-s1 and the "Homer to Virgil, c. 700–19 BCE" label at p2-c11-s1:21.
  - "c. 700 BCE – today": ribbon on p0-c01-s1.

  → use "8th or 7th century BCE" everywhere (p4-c24-s1:165: `This book dates the poems to the 8th or 7th century BCE`). Make the Ch7 ribbons "8th or 7th century BCE" too.
- **SHOULD**: Athenian citizen numbers differ. p3-c13-s2:729 prints "Adult male citizens … perhaps 30,000–60,000". p5-c26-s3:116 prints "40,000–60,000" with sources. → change Ch13 to `perhaps 40,000–60,000`.
- **SHOULD**: p5-c26-s3:89 "fewer than one person in four" disagrees with :95 "Perhaps one person in four at most". → make :89 `at most one person in four`.
- **SHOULD**: p6-c36-s1:100 places Polybius "about 150 years after Philip". p8-c42-s1:68 has him writing about 50 years after 197 BCE, which is about 190 years after Philip. → `about 190 years after Philip`.
- **NOTE**: Pithekoussai is "around 775 BCE, in the excavator's view" at p2-c06-s1:198 and "by about 750 BCE; its excavator thought…" at p3-c14-s1:74. These are compatible.
- **NOTE**: "five ephors" appears only in the Part III opener teaser, not in Ch16.
- I re-checked the facts most likely to clash and found no disagreement:
  - Marathon 192 / 6,400; Thermopylae 7,000; Salamis ship counts.
  - Library figures; Alexander's ages and dates; Socrates' vote.
  - Thera c. 1600 BCE; Schliemann's dates; Evans 1900–31.
  - Eratosthenes; the 1896 Olympics; the stadion.
  - Every "N years later" span.
  - All 66 dated events on the new p8-c99 timeline against Ch42–45 (Sulla, Actium, Hypatia, 1204, Chrysoloras, Bessarion, the 1488/89 Homer, Vesalius, Herculaneum, Elgin, Delphi, the Agora, Gelidonya, Wenlock, the Sorbonne, Athens as capital).

## 7. Cross-references and kickers

All 891 cross-references, including those on p8-c99 and p9-c06, point to chapters 1–45 and their printed number matches data-chapter.

**Dangling promises (MUST):**
- p2-c10-s2:140 `They were worshipped. Chapter 12`: Ch12 says nothing about hero cult. → remove the pointer, or add a hero-shrine line to Ch12.
- p6-c33-s4:118 `…the six in Athens were executed. Chapter 34`: Ch34 never mentions Arginusae. → remove the pointer. (Socrates' refusal to put the vote is the link. If wanted, add it to Ch34 s1.)
- p7-c38-s1:206 `End: 64/63 BCE, after about 240 years Chapter 42`: Ch42 mentions neither the end of the Seleucids nor Pompey. → remove the pointer.
- p8-c42-s1:78 `He burned most of the Piraeus and let his men plunder Athens Chapter 44.`: Ch44 has nothing on Sulla or Piraeus. → remove the pointer. The Chapter 34 pointer earlier in the same paragraph is fine.
- p8-c42-s1:96 `Julius Caesar refounded it as a Roman colony Chapter 44.`: Ch44 has nothing on Corinth. → remove the pointer.
- p3-c18-s2:125 `Nobody knows what the “Archaic smile” meant. … Chapter 31`: Ch31 never mentions the smile. → remove the pointer, or point to Ch31's statue section only if a line on the smile is added there.

**SHOULD:**
- p8-c45-s3:150 `the rebuilt Stoa of Attalos and the Hephaisteion. Chapters 26, 34`: the Hephaisteion and the Agora plan are in Ch29 (p5-c29-s2:249). → `Chapters 26, 29, 34`.
- p8-c99:143 `1938 · Greek plays return to Epidauros. 45`: the 1938 revival is in Ch28 (p5-c28-s3:239), and Ch45 mentions Epidauros only as a gazetteer pointer to Ch28. → arrow to `28`.
- p8-c99:173 `February 2024 · More than 2,000 letters read from the same roll. 44`: Ch44 never prints this. It has only "2023 First word (“purple”) read" (p8-c44-s2:467) and the June 2026 PHerc. 1667 result. → drop the event, or add one line to Ch44's chart.
- Ch2 kickers are split. p1-c02-s1:26 reads "Chapter 2 · The Minoans" and p1-c02-s3:20 reads "Chapter 2 · The Minoans: Palaces of the Bull". → s1 should read `Chapter 2 · The Minoans: Palaces of the Bull`.
- p1-c04-s1:31 `Chapter 4 · Troy` → `Chapter 4 · Troy: The War Behind the Song`, to match s2 and s3.
- p5-c29-s1:48 `Chapter 29 · Morning at home` → `Chapter 29 · A Day in Athens`, to match s2 and s3.
- p8-c42-s1:42 has the kicker "Chapter 42" and the h1 "Rome Arrives", so the chapter title is printed nowhere. → `Chapter 42 · Rome Conquers Greece, Greece Conquers Rome`.
- Ch26 kickers run "Chapter 26" (s1:53), then "Chapter 26 · Democracy" (s2:66 and s3:69). The full title is "Democracy: Power to (Some of) the People". → s2 and s3 should carry the full title, or keep the short form consistently.
- Parts I–II kickers use short titles: "The Mycenaeans", "Out of the Dark", "The Iliad", "The Odyssey". The opener lists give the full titles ("…: Lords of Gold", "…: Bards and the Alphabet", "…: The Rage of Achilles", "…: The Long Way Home"). → adopt one rule. The simplest is the full title on the first spread of each chapter.

**NOTE:**
- "Object in focus" kickers (p1-c02-s2, p1-c03-s2) are a deliberate feature label.
- From Part V on, the first spreads of 15 chapters print a bare "Chapter N" kicker above the chapter-title h1 (Ch26–28, 31–42). This is acceptable as a pattern; Ch42 is the exception because its h1 is not the title.
- Ch43's short kicker "Byzantium and Greek Learning" is deliberate, per PLAN.
- These promises were verified as kept: the Prologue pointers, Galen 32→43, the alphabet →45, Connolly →45, the Circe card →8, and every p8-c99 arrow except the two listed above.

## 8. Images

- **NOTE**: there are no missing ids. Every reuse is on a timeline, reference page or gazetteer, or is PLAN-approved (c21s2-louis-1896 in c45s2; the c45s3 reuses of Knossos, Lion Gate, Delphi and Epidauros; the c9s3 gods in Who's Who).

  22 registry ids are unused. Most are demo or superseded entries: the demo-* ids, bull-leaping-fresco, mask-of-agamemnon and parthenon-west. The registry could drop them, or the next pass could check whether these were meant for Ch8 or the Prologue:
  - c08-polyphemus-laconian-cup
  - c08-sirens-stamnos
  - flaxman-odyssey-sirens
  - prologue-penelope-skyphos
  - met-herakles-apollo-tripod-amphora

## 9. Mythbusters

There are 104 boxes. No claim repeats verbatim, and no truth contradicts the body text.

- **SHOULD**: p2-c12-s1:294 ("Greek temples were gleaming white") and p3-c18-s2:138 ("Greek statues were pure white marble") give the same answer ("They were painted") and both point to Ch27. → recast one. For example, Ch18: `Claim: Archaic statues were left the color of the stone. Truth: Kouroi and korai were painted: the Peplos Kore still shows traces of color. Chapter 27`, or replace it with another myth.
- **NOTE**: the "same pay for citizens, metics and slaves" fact is printed three times: the Ch27 s1 Mythbuster (p5-c27-s1:417), the Ch29 s2 money box (p5-c29-s2:340) and Ch30 s2 (p5-c30-s2:170, which points back to Ch27). This is acceptable, but consider trimming the Ch29 sentence.
- **NOTE**: the two "burning mirror" boxes (Lighthouse at p7-c39-s1:75 and Archimedes at p7-c40-s1:384) cover different myths, as PLAN intends.

## 10. Sensitive content

- **(a) Money**:
  - **NOTE**: p0-c01-s1:81 "about $1.8 billion worldwide, as of late 2026" (Nolan's Odyssey) is dated, but re-verify the figure at press.
  - **NOTE**: p2-c07-s2:92 "$1 million" (1972) and p8-c45-s2:120 "£10" (1859) are historical amounts.
  - There are no other modern prices.
- **(b) Living people**:
  - **NOTE**: everyone named is attributed fairly to their published work: Rivera-Herrans, Nolan, Emily Wilson, Cartledge, Hansen, Akrigg, Graham Allison, Witton, Hing, Aslan, Galanakis and others.
  - The only accusation is p1-c03-s2:58, "In 1999 the scholars W. M. Calder and D. Traill argued that Schliemann had the mask faked or “improved”". It is attributed and balanced by the museum's reply in the same paragraph. No change needed.
- **(c) EPIC**: no lyrics anywhere. Only song and saga titles appear ("Monster", "Wisdom" and others).
- **(d) Undated present-tense statements**:
  - **SHOULD**: p4-c22-s2:247 `A stretch of an ancient wall on the site is being restored today.` → `…was being restored as this book went to press (December 2026).`, or give the year.
  - **SHOULD**: p5-c27-s2:375 `Restorers, who now handle over 70,000 pieces` → `Restorers, who by 2026 had handled over 70,000 pieces`, or cite the year of the figure.
  - **NOTE**: other undated items are stable facts and need nothing: museum locations ("now in…"), "excavations … continue today" at p3-c17-s1:341, "Fifteen … columns still stand" at p8-c43-s1:54, and "Only one still stands" (Seven Wonders).
  - Dated present facts are already in house form: Parthenon talks "As this book went to press (December 2026)", Aigai "reopened in January 2024", and the Pergamon hall closure.

## 11. Structure

- **SHOULD**: p2-c08-s4 has two h1s (:47 and :137 "Where Is Ithaca?"). → make :137 an `h2`.
- **SHOULD**: Ch8's data-to values differ. p2-c08-s2 has `data-to="-600"`; s1, s3 and s4 have `-601`, for the same "8th or 7th century" span. → use `-601` everywhere, or `-600` everywhere.
- **NOTE**: front matter (p0-c00-s0, p0-c00-s1, p0-c01-s1/s2, p0-c02) uses data-runfoot instead of chapter data, and p9 reference spreads have no from/to. This is by design.
- **NOTE**: 57 spreads carry from/to dates outside their part's opener range because they show content dates (Ch2, 3, 5, 7–8, most of Part III and Part V, and p5-c27-s4 450–2026). This is acceptable, but the ribbon marker will sit outside the part band on those pages.
- **NOTE**: every spread has data-part. Every chapter spread has data-chapter, data-title, a kicker and from ≤ to. The new p8-c99 and p9-c06 conform to their siblings: the "Part VIII · The Long Echo" kicker, "Reference" and the folio furniture.
