# Final open items: fact and wording check (14 Dec 2026)

Scope: every open item in PLAN.md from line 219 to the end that is a checkable fact or wording question about what the book prints. Skipped: image permission and heritage notes, translator-credit style (done, L386), items already marked done or decided, layout, colour conventions, house punctuation style (L225), and scripts or tooling (for example L237, L374 How-to sample credit, L379).

The spreads, registry and tools were read only. Nothing was edited. Line numbers are those of the spread files on 14 Dec 2026.

Verdicts: CORRECT AS PRINTED / CHANGE / HEDGE / CUT / RESOLVED-ALREADY / CANNOT SETTLE.

## Counts

| Verdict | Items |
|---|---|
| CORRECT AS PRINTED | 103 |
| CHANGE | 8 |
| HEDGE | 7 |
| CUT | 0 |
| RESOLVED-ALREADY | 20 |
| CANNOT SETTLE | 2 |
| **Total** | **140** |

---

## A. Items that need an edit (CHANGE / HEDGE)

### A1. Heralds thrown into "a pit and a well" (PLAN L230, Ch21)
- Spread: p4-c21-s1-road-to-marathon.html:43 and p4-c99-timeline.html:131.
- Prints: "Athens and Sparta threw them into a pit and a well." Timeline: "Athens and Sparta throw them into a pit and a well."
- Verdict: **HEDGE**.
- Evidence: Herodotus 7.133 (tr. Godley) says the heralds were "cast at the one city into the Pit and at the other into a well". He does not say which city did which (research/21 log 1.24). The printed order pairs Athens with the pit and Sparta with the well, which Herodotus does not say.
- Replacements:
  - Spread: "Athens and Sparta threw them, one city into a pit, the other into a well."
  - Timeline: "Athens and Sparta throw them, one into a pit, one into a well."

### A2. Population of Attica, Ch13 chart (PLAN L241)
- Spread: p3-c13-s2-anatomy-of-a-polis.html:729. The chart label is `perhaps 150,000–250,000 people`. The aria-label reads "150,000 to 250,000 people in all".
- Verdict: **HEDGE**.
- Evidence:
  - The same chart prints 30,000–60,000 adult male citizens.
  - At the top of that range, citizen families alone come to about 200,000–240,000 (research/26 log lines 352, 693).
  - Akrigg (2019, as cited in the Ch26 log) puts the total at 400,000 or more.
  - The printed upper bound is therefore too tight.
- Replacements:
  - Chart text: "150,000–250,000 people, or more".
  - aria-label: "150,000 to 250,000 people or more".

### A3. "No such model survives." (PLAN L248, Ch31 s2)
- Spread: p5-c31-s2-bronze.html:111 (lost-wax diagram, step 1).
- Prints: "No such model survives."
- Verdict: **HEDGE**.
- Evidence: the claim rests only on the dossier's own inferred note (research/31 dossier line 427). No source was opened that says no clay core-model survives.
- Replacement: "No such model is known."

### A4. Votive date span (PLAN L251, Ch32 s1)
- Spread: p5-c32-s1-healers.html:165.
- Prints: "These limestone votives from Cyprus date from 480–200 BCE."
- Verdict: **HEDGE**.
- Evidence: the span joins two Met records with soft dates. Met 74.51.5167 is dated "480–310 BCE". Met 74.51.5179 is dated "4th or 3rd century BCE ?". Neither gives an exact 200 BCE end.
- Replacement: "date from about 480–200 BCE".

### A5. Piraeus relief "probably of the 300s BCE" (PLAN L251, Ch32 s1)
- Spread: p5-c32-s1-healers.html:152.
- Prints: "Marble thank-offering, probably of the 300s BCE."
- Verdict: **HEDGE**.
- Evidence:
  - The BBAW Inscriptiones Graecae record IG II/III³ 4, 885 (Piraeus relief, marble) gives origDate "hellenistisch", which can be later than the 300s.
  - Caveat: this record is tied to Piraeus 405 only through the Commons file title.
- Replacement: "Marble thank-offering, of the 300s BCE or later."

### A6. Ptolemy I coin "306 BCE" (PLAN L264, Ch38 s1 and Part VII timeline)
- Spread: p7-c38-s1-successors.html:214 ("Ptolemy I, 306 BCE. Cleveland") and p7-c99-timeline.html:87 ("coin of Ptolemy I, 306 BCE").
- Verdict: **HEDGE**.
- Evidence: the Cleveland Open Access API record 1916.994 contradicts itself:
  - creation_date is "306 BCE";
  - culture is "reign of Ptolemy I (303–282 BCE)".
  - The Ch37 log also suggested "about 300 BCE".
- Replacements:
  - Ch38 s1: "Ptolemy I, about 306 BCE. Cleveland".
  - Timeline: "coin of Ptolemy I, about 306 BCE."
  - "about 300 BCE" is equally safe.

### A7. "Their writings reach us only as the later writers quote them" (PLAN L273, Ch37 s4)
- Spread: p7-c37-s4-great.html:189 (SVG line "Their writings reach us only as the later").
- Verdict: **HEDGE**.
- Evidence:
  - PLAN L273 records this as the writer's inference; no dossier point supports it.
  - Some eyewitness material survives directly, not only through later writers' quotations: inscriptions, coins, and the Babylonian astronomical diary printed in the same spread.
- Replacement: change "only" to "mainly": "Their writings reach us mainly as the later". Same line length.

### A8. Picture credit "youth with a lyre" (PLAN L252, credits page)
- Spread: p9-c07-s3-image-credits.html:49.
- Prints: "Kylix (drinking cup): youth with a lyre".
- Verdict: **CHANGE**.
- Evidence:
  - Met API object 246647 (96.18.143, ca. 480–470 BCE) is tagged "Men", "Drinking".
  - The image shows a bearded man.
  - The spread's own caption (p5-c29-s3:44) correctly says "A bearded man in a cloak".
- Replacement: "Kylix (drinking cup): bearded man with a lyre".
- How to apply: the credits page is generated, so fix the registry title of `c29s3-lyre-cup` (assets/images.json about line 6073) and regenerate.

### A9. Hecate quotation has no credit (PLAN L386, Ch9 s4)
- Spread: p2-c09-s4-family-tree.html:260.
- Prints: Hecate is Hesiod's goddess "whom Zeus the son of Cronos honoured above all". No credit.
- Verdict: **CHANGE** (add credit).
- Evidence:
  - Evelyn-White 1914 (Project Gutenberg 348, preface dated Sept. 9th, 1914) reads: "And she conceived and bare Hecate whom Zeus the son of Cronos honoured above all." This is Theogony 411–412.
  - Research/09 log 26 verifier: "1914 'whom Zeus the son of Cronos honoured above all' confirmed".
- Replacement: after the closing quote, add `<span class="ref">Theogony 411–12, tr. H. G. Evelyn-White, 1914</span>`. This matches the spread's own credit at line 252 ("Theogony 907–11, tr. H. G. Evelyn-White, 1914").

### A10. Homer's date printed several ways (PLAN L368)
- Verdict: **CHANGE** (unify). Recommended form: **"8th or 7th century BCE"**. It is the majority form and is already used by:
  - Who's Who;
  - the Part II timeline;
  - the Glance page;
  - the Herodotus spread;
  - the Ch7 and Ch8 page data.
- Occurrences:
  - p0-c01-s1-song-and-scroll.html:24. "around the 8th or 7th century BCE". Keep.
  - p0-c01-s1-song-and-scroll.html:66. "8th–7th c. BCE" (chart label). → "8th or 7th c. BCE".
  - p2-c07-s1-rage.html:169. "8th–7th century BCE: probably composed". → "8th or 7th century BCE: probably composed".
  - p2-c08-s2-the-poem.html:251. "The poem probably took shape between about 800 and 600 BCE". → "The poem probably took shape in the 8th or 7th century BCE".
  - p2-c99-timeline.html. "The Iliad and the Odyssey are composed, 8th or 7th century BCE". Keep.
  - p0-c02-s1-greek-world-at-a-glance.html:89. "8th or 7th century BCE". Keep.
  - p4-c24-s1-herodotus.html:165. "This book dates the poems to the 8th or 7th century BCE." Keep.
  - p9-c02-s1-whos-who-people.html:66. "Homer 8th or 7th century BCE". Keep.
  - p2-c11-s1-house-of-hades.html:194 "Homer, c. 700 BCE" and line 21 "c. 700–19 BCE". These are point positions on a chain chart, inside the range. Can stay.

### A11. kleos glossed "Glory" (Ch7) and "Fame" (Ch8) (PLAN L343)
- Verdict: **CHANGE** (unify). Recommended: lead with "glory" everywhere.
- Occurrences:
  - p2-c07-s2-glory.html:48–50. "kleos / Glory: literally 'what is heard'". Keep.
  - p2-c08-s2-the-poem.html:274–275. "kleos / Fame, glory". → "Glory, fame". The quotation "My fame reaches unto heaven" stays as Butcher and Lang wrote it.
  - p2-c08-s3-epic-and-homer.html:228. "how a hero wins fame (kleos)". → "how a hero wins glory (kleos)".
  - p9-c03-s1-glossary.html:98. "Glory: literally 'what is heard'". Keep.
  - p9-c04-s1-greek-alphabet.html:117. "kleos, glory". Keep.

### A12. metic worded several ways (PLAN L343)
- Verdict: **CHANGE** (unify). Recommended full gloss: **"free foreigners living in Athens"**, as in the glossary and Ch30. Where space is short, "(free foreigners)" may stay.
- Occurrences:
  - p3-c13-s2-anatomy-of-a-polis.html:728. "free foreigners (metics)". Keep (short form).
  - p4-c23-s1-wooden-wall.html:118. "metics (foreigners living in Athens)". → "metics (free foreigners living in Athens)".
  - p5-c26-s1-how-it-worked.html:65. "metics (free foreigners)". Keep (short form).
  - p5-c26-s3-who-was-left-out.html:78. "Metics (free foreigners living in Attica)". → "Metics (free foreigners living in Athens)".
  - p5-c27-s1-building-programme.html:417. "metics (foreign residents)". → "metics (free foreigners)".
  - p5-c30-s2-laurion.html:146 "free foreigners called metics" and 190 "Metics were free foreigners living in Athens". Keep.
  - p9-c03-s1-glossary.html:118. "Free foreigner living in Athens, with no vote". Keep.
  - Other uses with no gloss: p5-c00-opener:45, p5-c26-s3:120, 155, p5-c30-s2:164, 170, 189, 191, 192, p9-c02-s1:165. No change.

### A13. Macrons: chōra and exōmis (PLAN L341)
- Verdict: **CHANGE** (unify). The book's rule is clearly macron transliteration, with about 50 such forms. Examples:
  - aretē, dēmos, mētis, timē, aidōs, historiē, kykeōn (Ch7, Ch8, Ch11, Ch24, Ch26, Ch45, glossary, alphabet).
- Only three plain forms remain. Change each to the macron form:
  - p3-c13-s1-what-was-a-polis.html:46. `<i>chora</i>` → `<i>chōra</i>`.
  - p3-c13-s2-anatomy-of-a-polis.html:697 (SVG label "The chora: the countryside"). → "The chōra: the countryside".
  - p5-c29-s1-morning-at-home.html:2790. `<i>exomis</i>` → `<i>exōmis</i>`.
- No change to the alphabet page (p9-c04-s1:112 exōmis, :179 chōra).

### A14. March map scale-bar claim (PLAN L265, Ch37 s2)
- Spread: p7-c37-s2-march.html:76.
- Prints: "Scale bar true to within 1% from 24° to 42° N."
- Verdict: **CHANGE**.
- Evidence:
  - maps/p7-c37-s2-march.json uses conicConformal with standard parallels 27° and 39°.
  - tools/map.mjs (kmPerPt) sets the bar's length at the frame centre, about 33° N.
  - Lambert conformal conic scale factors relative to 33° N (my calculation):
    - at 24° N: +1.22%;
    - at 42° N: +1.27%;
    - within 1.00% only from about 25° to 41° N.
- Replacement: "Scale bar true to within 1% from 25° to 41° N." Same length.

### A15. "1896/7" vs "1896/97" (found while checking PLAN L359, Ch44)
- Spread: p8-c44-s2-new-tools-new-answers.html:114 prints "From 1896/7 Grenfell and Hunt dug". p8-c44-s1-treasure-hunt-to-science.html:375 prints "1896/97 Grenfell and Hunt dig".
- Verdict: **CHANGE** (style only).
- Replacement in s2: "From 1896/97 Grenfell and Hunt dug".

---

## B. CANNOT SETTLE

### B1. Azara herm caption (PLAN L284, Part VII opener)
- Spread: p7-c00-opener.html:25.
- Prints: "A marble copy made in Attica in the 1st–2nd century CE, after an original of the late 4th century BCE."
- Evidence:
  - The Louvre record for Ma 436 could not be opened. The Louvre collections site returned a bot check (HTTP 429) on search, and I found no ark id for Ma 436.
  - The wording follows the Louvre text as quoted on Commons (research/37 dossier line 769).
  - Secondary sources agree: Ma 436 (MR 405) is a Roman copy after Lysippos, c. 330 BCE, from Tivoli.
- Safest wording if the Louvre wording cannot be confirmed: "A marble copy of the 1st–2nd century CE, after an original of the late 4th century BCE."

### B2. Wallinga line positions on the Salamis map (PLAN L233)
- Spread: assets/maps/p4-c23-s2-salamis.svg.
- The map already says "Lines follow one reconstruction (Wallinga 2005)… others differ."
- Wallinga 2005 was not opened, so the drawn positions cannot be checked. Keep the printed hedge.

---

## C. CORRECT AS PRINTED

Each entry: PLAN line; spread file:line; what is printed; evidence.

### Part III–IV
1. **L224 Pithekoussai.**
   - p3-c14-s1:74 prints "settled by about 750 BCE; its excavator thought as early as about 775".
   - p2-c06-s1:198 prints "Around 775 BCE, in the excavator's view".
   - p2-c99 prints "c. 775–750 BCE".
   - Evidence: research/14 log lines 858/951 (IACP no. 65 c. 750; Buchner 1966 c. 775).
2. **L229 Plataea dead.** p4-c23-s3:135–138 prints 159: 91 Spartans, 16 Tegeans, 52 Athenians.
   - Godley vol. IV Greek text 9.70: "Τεγεητέων δὲ ἑκκαίδεκα" (sixteen).
   - Godley's English "seventeen" is a translator's slip. 91+16+52 = 159.
   - Source: archive.org herodotuswitheng04herouoft. No spread prints 17.
3. **L229 Persian gold vessel.** p4-c23-s3:88 prints "Persian gold vessel, 400s BCE".
   - Met API 324291 (54.3.3): "Gold", "ca. 5th century BCE", Achaemenid.
4. **L230 "Greeks beaten, 498" at Ephesus.** maps/road-to-marathon.json:422; p4-c21-s1:67.
   - Godley vol. III note to 5.102 ("Sardis was burnt"): "In 498". The battle at Ephesus follows in the same chapter.
5. **L233 ISS photo.** p4-c23-s2:44 prints "22 August 2026, with the ports of Perama and Piraeus. NASA."
   - NASA Gateway (eol.jsc.nasa.gov, mission ISS075, roll E, frame 73933): 2026.08.22, 07:55:18 GMT.
   - The image shows Psyttaleia, Kynosoura, the container port and Piraeus.
6. **L233 escape arrow "to Phaleron"** (assets/maps/p4-c23-s2-salamis.svg:93).
   - Godley 8.92: "the foreigners whose ships were yet undestroyed, they fled to Phalerum". See also 8.91.
7. **L234 Averof at Palaio Faliro.**
   - The Commons file is at 37.934391, 23.684544.
   - Hellenic Navy page: "docked at the Maritime Tradition Park and can be visited".
8. **L234 "just under 9 knots (about 16 km/h)".**
   - 8.9 × 1.852 = 16.5 km/h.
   - Ch23 log 1.15 quotes the Trireme Trust poster: "just under 9 knots in a sprint".
9. **L234 Zea ship-shed.**
   - Commons "Ancient_shipyard.jpg" is at 37.9374, 23.6509.
   - Wikidata Q75296641 is "Zea shipshed", Zea harbour, Piraeus.
10. **L236 Part IV timeline jar.** p4-c99:149 prints "Athenian jar of about 480–470 BCE. Met".
    - Met API 247283 (06.1021.117): Nolan neck-amphora, Attic, ca. 480–470 BCE.

### Part V
11. **L236 Delian League 478/7.** Printed at p5-c25-s1:60, p5-c99:135 and p0-c02-s1:95.
    - Ch25 log 1.7 [OK]: Thuc. 1.96; AIO IG I³ 259 n.1; Kenyon n. "478 B.C.".
12. **L238 Ch25 s2 sources table** (p5-c25-s2:136–138).
    - Thuc. 2.65 and 1.22 are in the Ch25 log.
    - The comic poets: Plut. Per. 3 (log 2.17).
    - Plutarch "about 100 CE" agrees with research/15 and 16 and other spreads.
13. **L244 "one person in four at most"** (p5-c26-s3:89/95/195).
    - Ch26 log line 352 arithmetic. This stays consistent once A2 is applied.
14. **L245 kleroterion** (p5-c26-s1:112).
    - The image shows 11 columns of slots, matching Agora I 3967 (Ch26 log line 180: 11 rows; P.H. 0.588; 3rd century BCE).
15. **L246 ostraka hero** (p5-c26-s2).
    - Commons "Ostraka in the Ancient Agora Museum 05.jpg": "Ostraka prepared for an ostracism of Themistocles from a well on the North slope of the Acropolis".
    - Broneer 1938 is in the log.
16. **L246 juror ticket "about 11 cm long"** (p5-c26-s2:114).
    - Met 07.286.95 measures 2.2 × 11.4 cm (Ch26 log line 185).
17. **L247 "Perhaps Achilles"** (p5-c31-s1:87).
    - Ch31 log line 147, verifier: "say 'perhaps Achilles'".
18. **L250 Elis on the thinkers map** (maps/c32-thinkers.json 37.89, 21.37).
    - Pleiades 570220 reprPoint is 37.8913, 21.3744.
19. **L250 Democritus quotation** (p5-c32-s2).
    - Burnet, Greek Philosophy pt I (1914): "By use … there is sweet, by use there is bitter; by use there is warm and by use there is cold; by use there is colour. But in sooth … there are atoms and the void."
    - The printed omissions are only Burnet's Greek glosses and his speech tag.
20. **L251 Museo Ostiense** (p5-c32-s1:64).
    - Commons category "Bust of Hippocrates, Museo Ostiense inv. SBAO 98".
21. **L252 caption "A bearded man in a cloak"** (p5-c29-s3:44).
    - Met 246647 (96.18.143) is tagged "Men, Drinking". Only the credits page is wrong (see A8).
22. **L253 Thorikos theatre "late 500s or early 400s BCE"** (p5-c30-s2:197).
    - Pleiades 375191030: "dated ca. 525–480 B.C."
23. **L253 coin-tester law of 375 BCE** (p5-c30-s2:172).
    - Ch30 log 2.10: AIO RO 25, 375/4, "fifty lashes".
24. **L254 Parthenon arithmetic** (p5-c27-s2).
    - 1.91/4.29 = 0.445 ≈ 4/9.
    - 30.88/4 = 7.72 and 69.50/9 = 7.72 ("about 7.7 m").
    - 31/18 = 1.72.
25. **L255 "South metope 31, one of 15 in the British Museum."**
    - Ch27 log 3.31 [OK]: SM 2–9 and 26–32 are in London, which makes 15.
26. **L256 Ch27 s4 status line** ("As this book went to press (December 2026): talks had stalled over ownership; UK law still barred a permanent return").
    - Euronews, 24 Sep 2026: "At present no negotiations are under way"; Athens "cannot accept any agreement that would require Greece to recognise the British Museum's ownership"; the Museum "can lend the Sculptures but cannot permanently transfer them".
    - November 2026 reports: the UK government has no plans to change the law.
    - Re-check on the day of printing.
27. **L256 date style "26 September 1687".** Day-month-year is the book style decided at L357.
28. **L259 strigil jug and oil flask** (p5-c29-s2:546).
    - Met 247334 (06.1021.171): oinochoe, ca. 430 BCE, 21.6 cm.
    - Met 247278 (06.1021.112): aryballos, ca. 510 BCE, 8.9 cm.
    - "probably the boy's attendant" is already hedged.
29. **L260 same day-rate for citizens, metics and slaves.**
    - Printed three times, consistently: p5-c27-s1:417, p5-c29-s2:340, p5-c30-s2:170.
    - Trimming the repetition is an editorial choice only.
30. **L261 "more than 330 plays"** (p5-c28-s2).
    - 90 + 123 + 75 + 44 = 332; up to 349 on other counts.
31. **L261 Piraeus actor relief "about 400 BCE".**
    - Ch28 log lines 717/1110: c. 420–400 BCE. Already hedged.
32. **L263 Part V timeline.**
    - Met 07.286.84 is a volute-krater of ca. 450 BCE with Amazons (p5-c99:161).
    - Tholos "c. 470–460" follows Agora XIV p. 43 (Ch29 log line 481) (p5-c99:197).
    - War breaks out in 431 (Ch33 log line 10) (p5-c99:258).

### Part VI
33. **L301 amnesty oath.** p6-c33-s4 dates it "Two years later", at the Eleusis reconciliation of 401/0, as the Ch33 correction 6 requires.
34. **L302 Part VI opener.**
    - Met 253611 (40.11.23): "Grave stele with Hoplite Battle Scene", ca. 390 BCE, Attic, Pentelic marble.
    - The image shows a standing warrior over a fallen man.
35. **L303 "400 of the 700"** (p6-c35-s2 and p3-c16). Consistent. "in plain words, couples" is a fair gloss on Perrin's "lovers and beloved".
36. **L304 "a tie, which meant acquittal"** (p6-c34-s2).
    - Burnet 1924, note on Apology 36a5 (Ch34 log line 178): "The transference of 30 votes would then equalize the votes and secure an acquittal".
37. **L305 Sphacteria photo** (p6-c33-s2:138, "Sphacteria today").
    - Commons "2022 Sykia Channel and Sphacteria Island (3).jpg" (Chris06, 13 Oct 2022) is described as "Sykia Channel and Sphacteria Island" and is in the categories Sphacteria and Sikia Channel.
38. **L305 "Allison's list of sixteen such rivalries counts twelve wars"** (p6-c33-s2:200).
    - Belfer Center, Thucydides's Trap case file: "Twelve of these sixteen rivalries ended in war."
39. **L305 Mytilene "more than a thousand men were executed … 3,000 lots, 300 for the gods"** (p6-c33-s2:101).
    - Ch33 numbers table: Thuc. 3.50.
    - The Ch33 log HEDGE asks for it as Thucydides' figure. The spread says "Thucydides says".
40. **L306 Socrates "c. 469 BCE"** (p6-c34-s1:111, 151).
    - Ch34 log 1.2: DL 2.44 (born 469/8, archonship of Apsephion). SEP gives 469–399.
41. **L306 "dear to some gods but not others"** (p6-c34-s1).
    - Euthyphro 6e–8a (Fowler 1914): "the same things are hated and loved by the gods … both holy and unholy" (Ch34 log 1.15, verifier OK).
42. **L307 Plato portrait "Capitoline Museums"** (p6-c34-s3:98).
    - Commons "Plato Silanion Musei Capitolini MC1377". Google Arts & Culture and ancientrome.ru also list the Capitoline Museums (the Centrale Montemartini branch).
43. **L310 comic actor statuette** (p6-c33-s4:369). Prints "Clay, 10.8 cm tall, Attica, late 5th or early 4th century BCE".
    - Met API 248778 (13.225.28): "Terracotta statuette of an actor", Attic, late 5th–early 4th century BCE, H. 10.8 cm.
44. **L310 coin alt text** ("helmeted head", "owl … olive sprig"). This is what the photos show.
45. **L310 "Prince Cyrus the Younger"** (p6-c33-s4:111).
    - Xenophon, Hellenica 1.5: the Cyrus who raised the pay is Darius II's son, later of the Anabasis. Ch35 ties to him.
46. **L311 double wall "seven or eight stades (about 1.2–1.4 km)"** (Syracuse plan).
    - Ch33 log 62: the Greek of 7.2.4 is ἑπτὰ μὲν ἢ ὀκτὼ σταδίων. Crawley's "six or seven" is a slip.
    - The drawn line (gen.py coordinates) measures about 1.5 km. The map marks all wall lines as approximate reconstructions.
    - An optional tidy is to shorten the line by about 0.1 km.
47. **L311 "The general Nicias, 'somewhat over-addicted to divination'"** (p6-c33-s3:102).
    - Thuc. 7.50.4, Crawley Everyman (Ch33 log 67). Nicias was one of the generals (same passage, "urged the generals to wait").
48. **L311 chameleon** (p6-c33-s3:91).
    - Perrin 1916, Alc. 23.4: "assuming more violent changes than the chameleon" (Ch33 log 55 verifier).
49. **L311 dekadrachm "about 400–390 BCE, in the years after the victory"** (p6-c33-s3:129).
    - The Met 05.44.295 record is dated 400–390 BCE. The victory was in 413 BCE.
50. **L312 Part VI timeline "356 … gold mines of Mount Pangaion"** (p6-c99:216).
    - Ch36 log stage table: Crenides/Philippi 356. Diodorus 16.8.6–7; Pickard-Cambridge 1912 p. 68.
51. **L312 "marches from Macedon to India"** (p6-c99:287).
    - This agrees with the Part VII opener ("into India") and Ch37 s4.
52. **L313 Lion of Chaeronea "re-erected in the early 1900s"** (p6-c36-s2:70).
    - Reisinger 1923 photograph record (searchculture.gr): "restored in the years 1902–1903".
    - Other sources give 1902–1904. "Early 1900s" covers both.
53. **L313 "Many reconstructions show Alexander leading a cavalry charge"** (p6-c36-s2:75).
    - Ch36 log 2.5. The Museum of Cycladic Art press release: "Philip puts into the hands of the young Alexander the leadership of the cavalry".
    - Pickard-Cambridge 1914 p. 386 n.: "None of our authorities say anything about the action of cavalry in the battle".
54. **L314 Philip head "traditionally identified as Philip II"** (p6-c36-s1:220).
    - Registry: Commons, Ny Carlsberg IN 2263. The hedge fits an unsettled identification.
55. **L314 Euboea inside the League of Corinth hatch.**
    - Diodorus 16.89 and Justin 9.5.1–3: all Greeks joined except the Lacedaemonians, "standing alone".
    - The surviving member list (IG II³ 1 318, AIO) is fragmentary and neither names nor excludes the Euboeans.
    - The hatch is consistent with the sources.
56. **L315 "Palazzo Altemps, Rome"** (p6-c34-s4:132).
    - Commons "Aristotle Altemps Inv8575". World History Encyclopedia and others: Museo Nazionale Romano, Palazzo Altemps, inv. 8575, ex Ludovisi.
57. **L315 Raphael caption** (p6-c34-s4:177): "Plato (holding his Timaeus) and Aristotle (Ethics) … about 1510".
    - Vatican Museums page (Ch34 log 4.25): "Plato … holds his book Timeus in his hand, flanked by Aristotle with Ethics".
    - "about 1510" is a safe hedge between 1509 and 1511.
58. **L315 chick stamp "Right"** (p6-c34-s4:145).
    - The log says "Accurate", with Lennox: "Anyone who has seen modern films of the chick at this stage… can appreciate the accuracy". Same meaning.
59. **L315 "Plato was at his trial"** (p6-c34-s4:268).
    - Apology 34a ("whose brother is Plato here") and 38b (Ch34 log 2.11 verifier).

### Part VII
60. **L264 Ch38 s1 strip.**
    - The "500 elephants" cell prints no date, and the strip says it is not to scale in time.
    - Ptolemies 305 → 30 = 275 years. Seleucids 305 → 64/63 ≈ 240 years.
    - "Macedonia, around Pella" (Ch38 log line 460: "Pella … Safe").
61. **L266 Paton dates.**
    - 1917 at p3-c17-s1:321 (AP 9.58), p3-c18-s1:112 (AP 9.506), p7-c41-s3:79; Sources page "1917–18".
    - 1918 at p3-c16-s3:115 (AP 13.16, vol. V; Ch16 log line 395 "First printed 1918").
    - Each is right for its volume.
62. **L268 Menander's ashes** (p7-c38-s2).
    - Plutarch, Praecepta 28, 821D–E (LacusCurtius): "Menander, who had been a good king of the Bactrians, died in camp… agreeing that they should divide the ashes equally".
63. **L268 "Vasudeva, a name of the god Krishna."** Ch38 log line 367 (Vogel p. 127).
64. **L270 Alexander Mosaic pin "Darius III, in his chariot"** (p7-c37-s1).
    - Balassone et al., PLOS ONE 2025, doi 10.1371/journal.pone.0315188: "UVL image of Darius III", "the Darius' charioteer area".
    - The same paper on the bare tree: it "contextualizes the fight episode at Issus".
65. **L270 "probably made after his death".** This follows from the Getty date "about 320 BCE" (Alexander died in 323).
66. **L270 Companion cavalry / Lysippus.** Ch37 log 1.13 [OK]; Arrian 1.16.4.
67. **L272 proskynesis glossed as Persian-style bowing.** Dossier claim 3.2.
68. **L273 astronomical diary "Clay tablet, British Museum".**
    - Livius: "the tablet, which is now in the British Museum"; "The king died. Clouds."
    - BM 45962 (1881,0706.403).
69. **L273 "about 290 to 450 years after him"** (Part VII opener). Diodorus wrote in the 30s BCE (about 290 years after 323). Arrian wrote in the 2nd century CE (about 450 years after).
70. **L275 Venetus A "more than 1,000" marks.**
    - Ch7 log line 341: Nagy, "well over 1,000 references to Aristarchus", confirmed on the Harvard page.
71. **L275 Hawara papyrus "quite a few" critical signs.**
    - Schironi, GRBS 57 (2017) 607–630: "P.Hawara … with quite a few Aristarchean critical signs."
72. **L275 ribbon "3rd century BCE – 3rd century CE".** This matches the spread's content.
73. **L277 Polybius "an iron hand swung on a chain".**
    - Shuckburgh 1889, vol. I (archive.org in.ernet.dli.2015.170904): "let down an iron hand swung on a chain".
74. **L277 Palimpsest caption.**
    - OPenn 056r-049v: Archimedes folio "Arch04r", text upright. It appears in the OPenn Floating Bodies transcription (Heiberg p. 5).
    - Pseudocolour: Knox, Manuscript Cultures 11.
75. **L279 Ch40 s3 items.**
    - Heron, "a coin of five drachms" and fig. 50 "The Steam-Engine": Woodcroft/Greenwood 1851 (Gutenberg 77400). This is a transcription; the printed page was not seen.
    - Herophilus: Longrigg, DSB (log 3.17).
    - Erasistratus: DSB, "The arteries … were passively dilated by the pneuma forced into them by the heart's contraction".
    - "One leading historian thinks it probable": von Staden (log 3.19).
    - Met 74.51.5327: scalpel, 1st–2nd century CE, 8.71 cm. Met 74.51.5435: forceps, ca. 1st century CE, 13.00 cm.
76. **L282 "Later lists of the Seven Wonders included it"** (p7-c39-s1). Ch41 log 3.33 [OK].
77. **L284 Chapter 41 teaser** (Part VII opener). It matches the three Ch41 spreads.
78. **L286 Pergamon "closed since 2014; reopening is planned for 4 June 2027"** (p7-c41-s1).
    - SMB press release: the museum "will reopen its doors for visitors on June 4, 2027".
    - AP, May 2026: closed "since 2014".
79. **L288 calendar ring "scientists still argue"** (p7-c40-s4).
    - Woan & Bayley 2024 (arXiv 2403.00040): about 354–355 holes. No 2026 paper settles it.
80. **L290 Epicurus "his will freed four".**
    - DL 10.21 (Hicks): "I manumit Mys, Nicias, Lycon, and I also give Phaedrium her liberty".
    - Pyrrho "about 360–270 BCE (modern dates)", per the log.
81. **L292 Ch41 s3.**
    - Knights and the Mausoleum: Fergusson (Gutenberg 53578), "The Knights … set about erecting the present Castle, and the remains of the Mausoleum supplied not only stone, but lime".
    - Philo "probably by a later writer" (log 3.5).
    - Queen from Media: Berossus via Josephus (log line 1017).
82. **L294 Part VII timeline.**
    - "197–159 BCE Great Altar, under Eumenes II" is the reign (Ch41 log point 20).
    - "Cleopatra's Egypt falls after Actium" (Ch42).

### Part VIII and back matter
83. **L350 "You have met him more than a hundred times in this book"** (p8-c43-s1:64).
    - Ch43 log 1.4 verifier: 113 visible mentions.
    - Recounted today in visible spread text (tags, index, credits and sources excluded): 133 mentions in 52 files.
84. **L350 "Fifteen of the temple's 104 columns … still stand"** (p8-c43-s1:53).
    - Ch43 log 1.9, Greek National Tourism Organisation: "104 Corinthian columns 18 metres high"; "only 15 of the original columns survive standing". A stable fact.
85. **L352 Flamininus stater** (p8-c42-s1:88): "on the back, Nike and his name. 20 mm across … about 196 BCE … 'the first nameable portrait of a Roman general'".
    - SMB museum-digital object 146149: "196 v. Chr. (circa)"; reverse Nike with wreath and palm, inscription "T QVINCTI"; diameter 20 mm.
    - German text: "Das Münzbildnis zeigt das erste benennbare Porträt eines römischen Feldherrn." The English is a close translation of this sentence.
86. **L353 Jaharis lectionary** (p8-c43-s2:44): "made in Constantinople about 1100".
    - Met API 477499 (2007.286): "Jaharis Byzantine Lectionary", ca. 1100, Constantinople.
87. **L353 "Greek medicine in Arabic"** (p8-c43-s2:70): "a page from an Arabic translation of Dioscorides' De materia medica, dated 1224 CE".
    - Met API 451400 (57.51.21): "… Arabic Translation of De Materia Medica of Dioscorides", "dated 621 AH/1224 CE". Dioscorides wrote in Greek.
88. **L354 Cleopatra tetradrachm** (p8-c42-s2:134): "Silver, 37–33 BCE, issued by Mark Antony: 'Queen Cleopatra' in Greek, Antony on the back".
    - AIC API 194522 (2008.173): "37–33 BCE, issued by Mark Antony".
    - Obverse "ΒΑΣΙΛΙΣΣΑ ΚΛΕΟΠΑΤΡΑ ΘΕΑ ΝΕΩΤΕΡΑ"; reverse "ΑΝΤΩΝΙΟΣ ΑΥΤΟΚΡΑΤΩΡ …".
89. **L355 Petrarch "engraved about 150 years after his death"** (p8-c43-s3:39).
    - Commons, from NGA 1943.3.1343 (purl.org/nga/collection/artobject/4546): medium "engraving", "first half 16th century".
    - Petrarch died in 1374, so 1500–1550 is 126–176 years later.
90. **L357 "100 meters in the Panathenaic Stadium"** (p8-c45-s2:108).
    - Olympedia, 1896 men's 100 metres: "Location: Panathinaiko Stadio, Athina". The athletics overview says the track events were held in that stadium.
91. **L359 Priam's Treasure, "which Russia regards as state property … (as of 2023)"** (p8-c44-s1:276).
    - Ch44 log S1.21 verifier, Staatliche Museen zu Berlin, 31 May 2023: a 1998 Duma resolution declared the gold Russian state property; Germany has repeatedly asked for its return.
92. **L359 papyrus rows (1891, 1896/97, 1962) in s1 and s2.**
    - These dates sit on the s1 strip (p8-c44-s1:365, 375, 403). The s2 strip does not repeat them.
    - s2 prose (line 114) mentions them with the same dates. Only the "1896/7" spelling differs (A15).
93. **L362 gazetteer facts** (p8-c45-s3).
    - "Delos: the sanctuary of Apollo and the Terrace of the Lions" (line 140) and "a modern memorial to Leonidas" (line 149) come from the verified gazetteer (Ch45 log G14; G17: memorial erected 1955, Lamia culture site).
    - UNESCO years confirmed on whc.unesco.org (Ch45 log line 475 and verifier line 516).
94. **L362 "As this book went to press (December 2026), the Parthenon sculptures were split between Athens and London"** (p8-c45-s3:79). This agrees with Ch27 s4.
95. **L362 "Aigai … the palace, reopened in January 2024"** (p8-c45-s3:154).
    - Ch36 log 2.38: AP (via Smithsonian), "16-year-long restoration"; AMNA, inauguration on Friday 5 January 2024.
96. **L362 museum lines.**
    - The off-map Berlin, London and New York lines make no holdings claims.
    - "Acropolis Museum: five of the Erechtheion's six maidens" is a stable fact.
    - "At the 2021 census Greece had about 10.5 million residents": ELSTAT, "10,482,487 RESIDENT POPULATION" (Ch45 log 3.4).
97. **L364 Part VIII opener teaser "scrolls burned black by Vesuvius that are being read without being opened"** (p8-c00-opener:44). This agrees with Ch44 s2 (inner core read without opening; preprint).
98. **L365 Wilson 2026 title** (p9-c05-s1:102): "Crossing the Wine-dark Sea: Journeys Through Ancient Literature, Emily Wilson · Liveright, 2026".
    - Ch45 log 2.30 verifier: emilyrcwilson.com lists it as Liveright, UK 4 June / US 1 Sept 2026.
99. **L365 "Christopher Nolan's film The Odyssey (2026), which is rated R"** (p9-c05-s1:142).
    - Ch45 log: Box Office Mojo re-opened 13 Dec 2026, "MPA R".
100. **L368 reign ranges in Who's Who** (p9-c02-s1:136, 137, 139).
     - Darius I "522–486 BCE": Parker & Dubberstein 1956 p. 12 (Bardiya killed 29 Sept 522) and Darius' death in Nov 486 (research/20 log 1.18, dates row).
     - Xerxes "486–465 BCE": research/20 chronology note (standard handbook dates).
     - Philip II "360/59–336 BCE": Diodorus 16.2.1 (archon year 360/59); Ch36 log 1.13. This matches the Part VI timeline "360/59 BCE".
101. **L371 PHerc. 1667 "a preprint, not yet checked by other scholars in a journal"** (p8-c44-s2:388).
     - arXiv 2606.29085, "Complete virtual unwrapping and reading of a rolled Herculaneum papyrus": v1 27 June 2026, v2 23 Nov 2026. Comments: "Preprint"; no journal reference.
     - scrollprize.org: PHerc. 1667 is "the compact inner core, about 8 cm of an original height of 19–24 cm".
     - Re-check the journal status at press.
102. **L371 prize deadline "June 2027"** (p8-c44-s2:388).
     - scrollprize.org/prizes, 2027 Grand Prize: "Deadline: June 25th, 2027 (11:59pm Pacific)". The book rightly prints no amount.
103. **L371 "In December 2026, what they held was still unknown"** (p8-c44-s2:397). No source reports the 179 rolls read. Date-stamped, so it is safe.

(Items 1–103 are numbered for reference. Several PLAN lines give more than one entry, so the count is of checked statements, not PLAN lines.)

---

## D. RESOLVED-ALREADY

The spread no longer prints the problem, or the question was settled elsewhere.

1. **L221** Parts I–II quotation re-check. Covered by research/final-quotations.md (191 quotations checked).
2. **L227** Kenyon quotations. Covered by research/final-quotations.md (all follow the 1895 second edition).
3. **L228** Persepolis rams caption. It no longer names a people or Schmidt's number (p4-c20-s2:114). The credits page p9-c07-s2:193–194 prints only "Apadana east stairway". dist/credits-full.txt still says "Syrian delegation", but that file is not printed.
4. **L240** Prologue Circe pointer. Changed to "Chapter 8" (L357).
5. **L248** Riace caption. Now "A Riace warrior", not "bronze A".
6. **L249** Ch18 "Archaic smile" pointer to Chapter 31. p3-c18-s2:125 now prints only "Nobody knows what the 'Archaic smile' meant. It appears even on statues of the dead.", with no Ch31 xref. Nothing more to do.
7. **L250** "leans on a globe". Now only in alt text, not in the printed caption.
8. **L252** Cleveland Etruscan objects. Not used in any spread.
9. **L255** pediment figures K, L, M. Not printed; the caption says "Three goddesses".
10. **L262** "7–8 feet (2.1–2.4 m)". Not printed anywhere.
11. **L266** Zeus statue taken to Constantinople. Not printed in Ch17 (0 hits).
12. **L281 / L295** possessives of names ending in -s. The book uses "s’" throughout; a scan found no "s's" form.
13. **L282** Ibn Battuta. Not printed.
14. **L301 / L315** "sin twice against philosophy". 0 occurrences.
15. **L305** "War has a mortar" (Aristophanes, Peace). Not printed in Ch33 s2.
16. **L324 / L329** Eratosthenes' dates. "about 276–195 BCE" everywhere: p7-c39-s2:104, p7-c40-s2:84, p7-c99:78, p9-c02-s1:104.
17. **L341** "small letters became a book hand in the 800s CE" (p9-c04-s1:128). This agrees with Ch43 s2: "In the 800s scribes switched from capital letters to a faster small script".
18. **L341** "Where they went next: Chapter 45". Paid: p8-c45-s1 prints the alphabet's road with a Cyrillic branch ("Late 800s CE, in Bulgaria").
19. **L351 / L381** Glance Part VIII block (p0-c02-s1:100: early 400s CE last Games, 1870 Schliemann, 1952 Ventris, 2022–24 EPIC). All four are in the Part VIII timeline with the same dates, and the range "146 BCE – today" matches the Part VIII opener.
20. **L353** Ch43 kicker. Unified to "Chapter 43 · Byzantium and Greek Learning" in all three spreads (s1:47, s2:29, s3:32).

---

## Notes for the press day (dated facts to re-check)

- Ch27 s4 and Ch45 s3: the Parthenon status line (December 2026).
- Ch44 s2: the journal status of arXiv 2606.29085; the prize deadline of 25 June 2027.
- Ch41 s1: Pergamon reopening on 4 June 2027.
- Ch44 s1: Priam's Treasure "(as of 2023)".
- p9-c05: Nolan rating and Wilson title, both stable.
