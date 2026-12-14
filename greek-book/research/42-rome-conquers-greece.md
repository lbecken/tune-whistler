# Research dossier: Chapter 42, Rome Conquers Greece — and Vice Versa (2 spreads)

Researcher: first-pass deep research, 13 Dec 2026. Part VIII, "The Long Echo (146 BCE – today)", first chapter.

Spreads:
- **s1 Rome arrives.** Pyrrhus (280–275); Syracuse 212 in one clause; Cynoscephalae (197) and legion against phalanx; Flamininus at the Isthmus (196); Pydna (168); Epirus (167); the Achaean hostages and Polybius; Corinth (146); the province question; Sulla's sack of Athens (86).
- **s2 "Captive Greece took her captor captive".** Horace; plunder and Cato; Greek teachers; Romans studying in Athens and Rhodes; Virgil and Homer; the gods table; Roman copies; Greek in the East; Cleopatra VII, Actium (2 Sept 31) and the end of Ptolemaic Egypt (30).

**How this was checked.** Every source in section 11 was opened in this session unless it is marked otherwise. These were blocked:
- Met web pages (429). The Met API worked, so I have object data but no essays.
- British Museum (403).
- Heidelberg digital library, so Karo's 1943 Kerameikos report could not be opened.
- American Numismatic Society.
- Etymonline.
- The Commons API (429). Commons results come through `node tools/img.mjs search commons`.

Wikipedia was used only as a pointer. Anything not checked is **UNVERIFIED**.

**Editions and the PD rule** (translator died before 1956 AND the edition was published before 1931):
- **Plutarch**, tr. B. Perrin (d. 1920), Loeb, read on LacusCurtius with Loeb pages. Volumes:
  - *Cato Maior*: II, 1914.
  - *Sulla*: IV, 1916.
  - *Marcellus*: V, 1917.
  - *Aemilius*: VI, 1918.
  - *Cicero* and *Caesar*: VII, 1919.
  - *Pyrrhus* and *Antony*: IX, 1920.
  - *Flamininus*: X, 1921.

  Greek checked in the PerseusDL XML (tlg0007.019, 022, 025, 028, 030, 033, 055, 058). **PD.**
- **Polybius**, tr. E. S. Shuckburgh (d. 1906), 1889. **PD.**
  - Printed scans: vol. I `polybius-shuckburgh-1889` (pages from its running heads); vol. II `historiesofpolyb02polyuoft`.
  - Greek checked in PerseusDL tlg0543.
  - Shuckburgh's numbering of books 30–40 differs from the standard numbering. His margin notes, headings and bracketed summaries are **his, not Polybius's**.
- **Cassius Dio**, tr. E. Cary, Loeb V–VI, first printed 1917, LacusCurtius. **Verifier: Cary's death year is NOT confirmed** (LoC "Cary, Earnest, 1879-"; Wikidata gives only a century-precision death; the dossier's 1878–1955 has no source). **Paraphrase Dio only; a credited fact ("Dio gives 2 September") is fine.**
- **Strabo**, tr. H. L. Jones (d. 1954), Loeb III (1924) and IV (1927). **PD.** Book 17 is Loeb VIII (1932): **paraphrase only.**
- **Velleius**, tr. F. W. Shipley (d. 1945), Loeb 1924. **PD.**
- **Pausanias**, tr. J. G. Frazer (d. 1941), 1898, vol. I. **PD.**
- **Horace**, tr. H. R. Fairclough (d. 1938), Loeb 1926, rev. 1929. **PD.** Verifier opened the first edition (MCMXXVI, archive.org `dli.ministry.02952`) as well as the 1942 reprint; the quoted lines are identical. Credit "tr. Fairclough, 1926".
- **Livy**:
  - tr. Canon W. M. Roberts (d. 1927, LoC), Everyman 1912 (books 22, 34; Perseus transcription, no printed page seen). **PD.**
  - Livy 45.34, tr. W. A. McDevitte, Bohn 1850. **PD** (Wikidata: d. 1909). Verifier did not open 45.34 itself.
  - Livy 25.40 on Perseus is F. G. Moore (1940): **paraphrase only.**
- **Cicero**, *Tusculans*, tr. C. D. Yonge (d. 1891). **PD.** Verifier opened the 1853 Bohn printing and the 1888 Harper reprint. Ch41 s2 prints "tr. C. D. Yonge, 1853"; use that.
- **Own literal translations** (credit as "literal translation"): Livy, *Periocha* 52 (Latin); the Mummius inscription; Polybius 38.21.

**Chronology.** Dates are BCE unless marked CE. Before Caesar's reform (46/45 BCE) the Roman calendar drifted away from the seasons, so a Roman date is not a Julian date (see 1.19). Each event gives place, age and season where known, or "not known".

**Which ancient writer, and how late**

| Writer | Wrote | Gap |
|---|---|---|
| Polybius | c. 160s–120s; hostage from 167; at Carthage and Corinth in 146 | 0–80 years (eyewitness 168–146) |
| Mummius inscription | c. 145–142 | 0–5 years |
| Cicero | 79–43 | saw Corinth's ruins "when a young man" (c. 79–77, inferred) |
| Livy | c. 27 BCE – 17 CE | about 190 years after 212; about 125 years after 146 |
| Horace, *Epistles* 2.1 | c. 12 BCE (approximate) | 134 years after 146 |
| Strabo | c. 20 CE | quotes Polybius about 165 years later |
| Velleius | c. 30 CE | about 175 years after 146 |
| Plutarch | c. 100–120 CE | Pyrrhus about 380 years; Flamininus about 300; Pydna about 270; Sulla about 190; Actium about 140 |
| Pausanias | c. 160–170 CE | about 310 years after 146 |
| Cassius Dio | c. 200–230 CE | about 250 years after Actium |

Format: **claim** — source (URL + locus) — confidence — note. Each claim is tagged [s1] or [s2].

---

## SPREAD 1 — ROME ARRIVES

### 1A. Pyrrhus in Italy, 280–275

1.1 [FIXED] [s1] **Pyrrhus, king of the Molossians in Epirus, crossed to Italy in 280 to help Tarentum against Rome. Cineas went ahead with 3,000 soldiers; Pyrrhus himself then sailed with 20 elephants, 3,000 horse, 20,000 foot, 2,000 archers and 500 slingers.**
- Source: Plutarch, *Pyrrhus* 15.1, Perrin IX p. 391 (https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Plutarch/Lives/Pyrrhus*.html).
- Confidence: medium.
- Note: Greek checked (ἐλέφαντας εἴκοσι … πεζοὺς δισμυρίους …). The men add up to 25,500. Pyrrhus was born 319/318 (BnF: "0318-0272"), so he was about 38. 280 is a modern date; Plutarch gives no season, only that a north wind scattered the fleet (15.2).
> **Verifier:** Opened *Pyrrhus* 15.1–2 (LacusCurtius, Perrin IX p. 391) and Greek tlg0007.030. The 20 elephants etc. were Pyrrhus's own crossing, not the advance force: Cineas went first with 3,000 soldiers. The "spring" was unsourced; removed.

1.2 [OK] [s1] **At Heraclea on the river Siris (280) his elephants panicked the Roman horses. Seeing the Roman camp, he said: "The discipline of these Barbarians is not barbarous".**
- Source: *Pyrrhus* 16.5 (p. 395), 17.3 (p. 399).
- Confidence: high for the battle; medium for the saying.
- Place: between Heraclea and Pandosia. Summer (not stated).
> **Verifier:** Opened 16.4–5, p. 395: "The discipline of these Barbarians is not barbarous; but the result will show us what it amounts to." Camp "in the plain between the cities of Pandosia and Heracleia", Romans beyond the Siris.

1.3 [OK] [s1] **Losses at Heraclea: Dionysius says nearly 15,000 Romans and 13,000 of Pyrrhus's men died; Hieronymus says 7,000 Romans and fewer than 4,000.**
- Source: *Pyrrhus* 17.4, p. 401 (Greek checked).
- Confidence: medium.
- Note: print both figures or neither. Hieronymus was a contemporary; Dionysius wrote about 250 years later. Pyrrhus then came "within three hundred furlongs" of Rome (17.5; Perrin's word; about 55 km).
> **Verifier:** Opened 17.4–5, p. 401, and the Greek. Figures exact. Perrin says "furlongs", not stades: wording fixed.

1.4 [HEDGE] [s1] **At Ausculum (279) the elephants could not charge on the first day's rough ground. Hieronymus gives 6,000 Roman dead; Pyrrhus's own commentaries give 3,505 of his men. Dionysius gives "over fifteen thousand"; the Greek ἑκατέρων means on each side, not a total.**
- Source: *Pyrrhus* 21.5–9, pp. 413–417.
- Confidence: medium.
> **Verifier:** Opened 21.5–9, pp. 413–417, and the Greek (τρισχιλίους πεντακοσίους καὶ πέντε = 3,505). Dionysius's "over fifteen thousand" is ἑκατέρων, on each side; Perrin's English is ambiguous. Print Perrin's words or omit Dionysius.

1.5 [OK] [s1] **The saying: "we are told that Pyrrhus said to one who was congratulating him on his victory, 'If we are victorious in one more battle with the Romans, we shall be utterly ruined.'"**
- Source: *Pyrrhus* 21.9, p. 417. Greek checked: λέγεται … ἀπολούμεθα παντελῶς.
- Confidence: a reported saying, about 380 years later.
- Note: it comes after Ausculum, not Heraclea. **Plutarch never says "Pyrrhic victory"; the phrase is modern English** (date of first use **UNVERIFIED**).
> **Verifier:** Opened 21.9, p. 417; quotation exact. No first-use date for "Pyrrhic victory" found: say only "a modern phrase".

1.6 [HEDGE] [s1] **Story: Pyrrhus had an elephant hidden behind "a hanging" to frighten the envoy Fabricius, who did not flinch.**
- Source: *Pyrrhus* 20.2–3.
- Confidence: low (Thayer's note doubts it).
- Note: tag it "a story".
> **Verifier:** Opened 20.2–3, p. 409: Perrin says "a hanging", not a curtain. Fabricius: "Your gold made no impression on me yesterday, neither does your beast to-day." Thayer's note doubts it: print as "a story".

1.7 [FIXED] [s1] **At Beneventum (275) Manius Curius beat him. Javelins turned the elephants back through their own lines. Pyrrhus went home with 8,000 foot and 500 horse.**
- Source: *Pyrrhus* 25.5 (javelins), 26.2, p. 431 (the numbers). 275 is a modern date.
- Confidence: medium.
> **Verifier:** Opened 25.5 and 26.2, p. 431: "eight thousand foot and five hundred horse" is 26.2, not 26.1.

1.8 [OK] [s1] **Polybius says Pyrrhus mixed Italian units with phalanx companies, yet his battles against Rome were "somehow or another always indecisive".**
- Source: Polybius 18.28.10–11, Shuckburgh II p. 226.
- Confidence: high.
- Note: a bridge to the diagram.
> **Verifier:** Opened Shuckburgh II p. 226 (archive.org hOCR): "the battles were somehow or another always indecisive".

1.9 [OK] [s1] **Pyrrhus died at Argos in 272. A woman watching from a roof threw a tile that broke his neck below the helmet.**
- Source: *Pyrrhus* 34.1–2, p. 459.
- Confidence: medium.
- Note: he was about 46. Optional.
> **Verifier:** Opened 34.2, p. 459: the tile "fell upon his head below his helmet and crushed the vertebrae at the base of his neck". 272 and his age are modern.

1.10 [OK] [s1] **One clause only: Rome took Syracuse in 212 (Archimedes, Chapter 40).**
- Source: Polybius 9.10 (Shuckburgh's sidenote "autumn, B.C. 212").
- Confidence: high.
- Note: Ch40 owns the siege.
> **Verifier:** Opened Shuckburgh I p. 572: "autumn, B.C. 212" is his margin. Already printed in the Part VII timeline.

### 1B. Cynoscephalae, 197: legion against phalanx

1.11 [FIXED] [s1] **In 197 Titus Quinctius Flamininus (consul in 198, proconsul in 197) beat Philip V of Macedon at Cynoscephalae ("Dog's Heads"), a ridge in Thessaly, in fog.**
- Source: Polybius 18.20–27, II pp. 218–225; Plutarch, *Flamininus* 7–8.
- Confidence: high.
- Ages: Flamininus became consul "not yet thirty years old" (*Flam.* 2.2, Perrin X p. 325), that is, for 198. Berlin dates his life ca. 228–174, so he was about 31 in 197. Philip was about 41 (modern). Season: not stated in the passages opened.
> **Verifier:** Opened Polybius 18.20 ("mist", p. 219), *Flam.* 2.2, p. 325, and the Berlin coin record (ca. 228–174, consul 198). He was proconsul in 197 (Shuckburgh p. 242), aged about 31, not 32. "Early summer" unsourced: removed.

1.12 [OK] [s1] **Losses: about 700 Romans; 8,000 Macedonians killed and at least 5,000 captured. Philip's men held their pikes upright to surrender.**
- Source: Polybius 18.26.9–10, 18.27.6, II p. 225 (Greek checked).
- Confidence: medium.
- Note: at least 13,000 Macedonian losses in all.
> **Verifier:** Opened Shuckburgh p. 225: "the Romans lost seven hundred men; the Macedonians eight thousand killed, and not less than five thousand taken prisoners"; spears held "straight up, as is the custom of the Macedonians when surrendering".

1.13 [OK] [s1] **Why the legion won (Polybius's digression).**
- Source: Polybius 18.29–32, II pp. 226–230.
- Confidence: high (about 50 years later).
- His points:
  - each phalangite has 3 ft of space;
  - the sarissa is 16 cubits in design and 14 in practice, with 4 held behind the hands and 10 in front;
  - the ranks stand 2 cubits apart, so each front man has 5 points before him;
  - the phalanx is 16 deep, and the ranks after the fifth slant their pikes and push;
  - a Roman also needs 3 ft, plus at least 3 ft to the side and behind, so each Roman faces 2 phalangites and 10 points;
  - the phalanx needs ground "flat, bare, and without such impediments as ditches, cavities, depressions, steep banks, or beds of rivers", and it is "exceedingly rare to find a piece of country of twenty stades" like that (p. 229);
  - Roman reserves strike the flank and rear.
- Note: **slip:** at 18.30.6 Shuckburgh writes "three square feet", but the Greek ἐν τρισὶ ποσὶ means three feet of frontage. Ch36's diagram uses the same figures.
> **Verifier:** Opened pp. 227–229; every figure matches ("three feet", sixteen/fourteen cubits, four behind, ten projecting, five sarissae, sixteen deep, "twenty stades"). The "three square feet" slip is on p. 228.

### 1C. The Isthmian Games, 196

1.14 [OK] [s1] **At the Isthmian Games a herald read the Senate's decree. It declared the Corinthians, Phocians, Locrians, Euboeans, Achaeans of Phthiotis, Magnesians, Thessalians and Perrhaebians "free, without garrison, or tribute, in full enjoyment of the laws of their respective countries".**
- Source: Polybius 18.46.5, II p. 242 (Greek checked).
- Confidence: high.
- Note: eight peoples. The page image (p. 242) really prints "Quintus" and "Phiotis": Shuckburgh's misprints, outside the quoted words. The margin note "July B.C. 196" is Shuckburgh's. Plutarch (*Flam.* 10.4) puts the Locrians before the Phocians. Place: the sanctuary of Poseidon at Isthmia. Month **UNVERIFIED**.
> **Verifier:** Viewed the page image of p. 242; quotation exact. "Quintus" and "Phiotis" are Shuckburgh's printed misprints, outside the quoted words.

1.15 [OK] [s1] **The crowd nearly crushed Flamininus, rushing to touch his hand and throw garlands.**
- Source: Polybius 18.46.9–12, p. 242.
- Confidence: high.
> **Verifier:** Opened p. 242: "most threw garlands and fillets upon him; until between them they nearly crushed him to death".

1.16 [OK] [s1] **Story: the shout "reached the sea", and ravens flying overhead fell into the stadium.**
- Source: Plutarch, *Flam.* 10.5–6, X pp. 351–353 (Greek κόρακες … ἔπεσον).
- Confidence: low.
- Note: **flag it as a story.** It is not in Polybius, and Plutarch wrote about 300 years later.
> **Verifier:** Opened *Flam.* 10.5–6, pp. 351–353. Keep it flagged as a story.

1.17 [HEDGE] [s1] **The catch: Polybius says Flamininus kept Acrocorinth, Chalcis and Demetrias, which Philip called "the shackles of Greece" (Perrin's word in Plutarch); Plutarch says Titus persuaded the commissioners to free them too. The Aetolians mocked the freedom as a change of masters.**
- Source: Polybius 18.45; *Flam.* 10.1–3.
- Confidence: high.
- Note: the withdrawal in 194 is a modern date, not checked here.
> **Verifier:** Opened Polybius 18.45 (p. 241: Flamininus "retained the Acrocorinthus, Demetrias, and Chalcis") and *Flam.* 10.1–2 (Titus persuaded the commission to free them; "the shackles of Greece"). The two writers disagree: say so. The 194 withdrawal not checked.

1.18 [FIXED] [s1] **A gold stater shows Flamininus's head, the legend T QVINCTI and a Nike. The Berlin Münzkabinett calls it "das erste benennbare Porträt eines römischen Feldherrn" ("the first nameable portrait of a Roman general").**
- Source: Berlin Münzkabinett 18201660, museum-digital 146149 (https://smb.museum-digital.de/object/146149; the berlin.museum-digital.de address no longer resolves): gold, 8.53 g, 20 mm.
- Confidence: high for the museum's words.
- Note: it is often read as a Greek honour; the issuer is debated. Only a handful survive (dealer counts; **UNVERIFIED**).
> **Verifier:** Opened smb.museum-digital.de object 146149 (inv. 18201660): gold, 8.53 g, 20 mm; quotation exact; "vielfach als Ehrung der Griechen für den Römer gedeutet"; Public Domain Mark. URL fixed. The legend T QVINCTI was not in the record text I read: check on the image before printing it. Survivor count not checked.

### 1D. Pydna, 168; Epirus, 167

1.19 [FIXED] [s1] **Lucius Aemilius Paullus, "about sixty years of age", beat Perseus, the last king of Macedon, at Pydna in 168. The Antigonid kingdom ended.**
- Source: Plutarch, *Aemilius* 10.2 (VI p. 379), 16–22.
- Confidence: high.
- Notes:
  - A total lunar eclipse came the night before (*Aem.* 17.7–11, p. 401). Livy 44.37 says C. Sulpicius Gallus foretold the eclipse for "nocte, quam pridie nonas Septembres insecuta est dies" (the night followed by the day before the Nones of September, i.e. the night before 4 September, Roman calendar); the battle was the next day. "pridie nonas Septembres" is not the date of the eclipse itself. The NASA *Five Millennium Catalog* lists a total lunar eclipse on 21 June 168 BCE (entry −0167 Jun 21, type T; https://eclipse.gsfc.nasa.gov/LEcat5/LE-0199--0100.html), so the battle was about 22 June in real seasons.
  - Print "June" only with the calendar explanation. Ignore the LacusCurtius note arguing for 172.
  - Polybius lived through it but his account is fragmentary; Plutarch wrote about 270 years later.
> **Verifier:** Opened *Aem.* 10.2 (p. 379), 17.7–11 (pp. 399–401), Livy 44.37 (Latin Library) and NASA LE-0199--0100 (entry −0167 Jun 21, total, greatest 22:04 TD). The dossier misread Livy: "pridie nonas Septembres" is the day after the eclipse night (the battle day, Roman calendar), not the eclipse date.

1.20 [OK] [s1] **On the Senate's orders, Paullus's army sacked 70 towns in Epirus and enslaved 150,000 people.**
- Sources, all going back to Polybius:
  - Plutarch, *Aem.* 29.4–5, pp. 433–435: "in a single hour a hundred and fifty thousand persons were made slaves, and seventy cities were sacked". Greek checked: πεντεκαίδεκα μυριάδας, ἑβδομήκοντα.
  - Strabo 7.7.3, Jones III p. 293: "Polybius says … one hundred and fifty thousand people".
  - Livy 45.34, McDevitte 1850.
- Confidence: high.
- Notes: 167; season not known. The soldiers' shares conflict (Plutarch: 11 drachmas; Livy: 400 and 200 denarii), so print none. Sensitive: see section 9.
> **Verifier:** Opened *Aem.* 29.1–5 (pp. 433–435, Greek checked) and Strabo 7.7.3 (Jones III p. 293). Livy 45.34 not opened.

### 1E. Hostages and Polybius

1.21 [OK] [s1] **Rome deported more than a thousand leading Achaeans to Etruscan towns. In the seventeenth year, 300 or fewer were released.**
- Source: Pausanias 7.10.11–12, Frazer I p. 343.
- Confidence: medium.
- Note: 167 to 151/150, counted inclusively ✓.
> **Verifier:** Opened Frazer I p. 343: "over a thousand"; "in the seventeenth year … three hundred prisoners or less".

1.22 [OK] [s1] **Polybius, aged about 33, was one of them. A loan of books started his friendship with Paullus's son Scipio Aemilianus, then "only just eighteen". He also noted that "a large number of such learned men from Greece are finding their way into Rome".**
- Source: Polybius 31.23–24 (Shuckburgh 32.9–10), II pp. 452–454.
- Confidence: high (autobiography).
> **Verifier:** Opened Shuckburgh II pp. 452–454; quotations exact. "About 33" is a modern estimate.

1.23 [OK] [s1] **His big question: how "almost the whole inhabited world was conquered and brought under the dominion of the single city of Rome, and that too within a period of not quite fifty-three years".**
- Source: Polybius 1.1.5, Shuckburgh I p. 1 (Greek πεντήκοντα καὶ τρισὶν checked).
- Confidence: high.
- Note: Shuckburgh's margin gives B.C. 219–167; print "from the 220s to 167".
> **Verifier:** Opened Shuckburgh I p. 1; quotation exact. His margin says 219–167: years wording adjusted.

1.24 [FIXED] [s1] **At burning Carthage (146) Scipio took Polybius's right hand and said, in our literal translation: "O Polybius, it is a fine thing; but somehow I fear and foresee that one day someone else will give this same order about our own country."**
- Source: Polybius 38.21.1 (Greek, PerseusDL; first person, λαβόμενός μου τῆς δεξιᾶς; the start of the fragment is damaged).
- Confidence: high.
- Note: Carthage and Corinth fell in the same year (Velleius 1.12–13).
> **Verifier:** Opened Polybius 38.21 Greek (PerseusDL): μή ποτέ τις ἄλλος τοῦτο τὸ παράγγελμα δώσει. ἄλλος requires "someone else": translation fixed. Velleius 1.12–13 confirms the same year.

### 1F. Corinth, 146

1.25 [OK] [s1] **The Achaean League fought Rome and lost at the Isthmus. The consul Lucius Mummius took Corinth.**
- Source: Livy, *Periocha* 52 (https://www.thelatinlibrary.com/livy/liv.per52.shtml): Corinth "ex S.C. diruit", "he destroyed it by decree of the Senate" (literal).
- Confidence: high.
- Note: season **UNVERIFIED**; Mummius's age not known.
> **Verifier:** Opened Periocha 52 (Latin Library): "Corinthon ex S. C. diruit, quia ibi legati Romani uiolati erant". The Periocha is a late summary of Livy.

1.26 [FIXED] [s1] **Pausanias: most Corinthians fled at nightfall; Mummius "stormed the city and set it on fire" (Frazer: "on the second day after the battle"; the Greek τρίτῃ ἡμέρᾳ is "on the third day"); "Most of the people found in it were massacred by the Romans, and Mummius sold the women and children". The walls were pulled down and the leagues dissolved, then restored "not many years afterwards".**
- Source: Pausanias 7.16.7–10, Frazer I pp. 351–352.
- Confidence: medium (about 310 years later).
- Note: "third day" is Pausanias's own Greek (Frazer counts it as "the second day after"); print neither count, say "soon after the battle". Pausanias's "160th Olympiad" is wrong (146/5 is Ol. 158.3), so print no Olympiad.
> **Verifier:** Opened Pausanias 7.16.7–10 (Frazer I p. 351; Greek paus_g.xml). "Third day" (τρίτῃ ἡμέρᾳ) is Pausanias's own Greek; the dossier's "entered" and its ellipsis hid "found in it". Rewritten.

1.27 [OK] [s1] **Polybius was there. Strabo reports: "he says that he was present and saw paintings that had been flung to the ground and saw the soldiers playing dice on these".**
- Source: Strabo 8.6.23, Jones IV p. 201 (https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Strabo/8F*.html).
- Confidence: high, but secondhand.
- Notes:
  - The Greek πεττεύοντας means a board game (*petteia*); "dice" is Jones's word.
  - One of the paintings was Aristeides' *Dionysus*, which later burned in Rome.
  - **Shuckburgh's 39.13 "I saw with my own eyes" is his reconstruction.**
> **Verifier:** Opened Strabo 8.6.23 (Jones IV p. 201) and viewed Shuckburgh II p. 537: "with my own eyes", "third day" and "September, B.C. 146" are Shuckburgh's.

1.28 [HEDGE] [s1] **Strabo adds that Mummius was "magnanimous rather than fond of art". Corinth "remained deserted for a long time" until Caesar refounded it with colonists "for the most part … of the freedmen class", who robbed the graves for bronzes and pots.**
- Source: Strabo 8.6.23, pp. 201–203.
- Confidence: medium.
- Note: "deserted" is contradicted by archaeology (1.32). The year 44 is not in Strabo (modern date). Strabo also says "the Sicyonians obtained most of the Corinthian country".
> **Verifier:** Opened Strabo pp. 201–203: "remained deserted for a long time"; "for the most part … the freedmen class"; grave-robbing. The year 44 is modern, and "deserted" is contradicted by 1.32.

1.29 [OK] [s1] **Velleius: "Lucius Mummius destroyed Corinth to her very foundations, nine hundred and fifty-two years after her founding". He told the shippers carrying the masterpieces to Italy that "if they lost them, they would have to replace them by new ones".**
- Source: Velleius 1.13.1–4, Shipley pp. 33–35 (https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Velleius_Paterculus/1*.html).
- Confidence: high for the text; the joke is a story.
- Note: 146 + 952 = 1098 BCE, Velleius's mythical founding date.
> **Verifier:** Opened Velleius 1.13.1–4, Shipley pp. 33–35; both quotations exact.

1.30 [FIXED] [s1] **Cicero, "when a young man", saw the ruins: "I saw, too, when I was a young man, some Corinthians in the Peloponnesus … And I myself was more concerned at the ruined walls of Corinth than the Corinthians themselves were".**
- Source: *Tusculans* 3.22.53, tr. C. D. Yonge, 1853 (Bohn; archive.org `academicquestio00cice`, which has a comma after "Corinth"); also 1888 Harper reprint p. 114 (`cicerostusculand00ciceuoft`).
- Confidence: high.
- Note: he met these Corinthians elsewhere in the Peloponnese, not living at Corinth. The date (79–77, aged 27–29) is inferred from his travels, not stated.
> **Verifier:** Opened Yonge 1853 (Bohn) and 1888 (Harper p. 114). The Corinthians were met "in the Peloponnesus", not at Corinth, and the year is inferred. Edition changed to 1853, as printed in Ch41.

1.31 [FIXED] [s1] **Mummius's own boast survives on stone. Our literal translation: "Lucius Mummius, son of Lucius, consul. Under his leadership, auspices and command Achaia was captured and Corinth destroyed; he returned to Rome in triumph. For these deeds well done, the commander dedicates this temple and statue of Hercules the Victor, which he had vowed in the war."**
- Source: CIL I² 626, Vatican Museums inv. 1158 (per Commons; https://commons.wikimedia.org/wiki/File:Inscription_Lucius_Mummius_Pio-Clementino_inv1158.jpg).
- Confidence: high.
- Notes: read from the photo, "…ACHAIA·CAPT·CORINTO / DELETO·ROMAM·REDIEIT / TRIVMPHANS…". It is the only source from the time. The Vatican record was not opened.
> **Verifier:** Opened the Commons file page and wikitext: Latin and translation correct; c. 145, travertine, 57×61×14.5 cm, inv. 1158. The photo is **CC BY 4.0** (Marie-Lan Nguyen), not PD. Vatican record not opened.

1.32 [HEDGE] [s1] **Archaeology shows Corinth was not empty in 146–44.**
- Evidence:
  - Imported "interim" pottery has been found since the 1930s.
  - A 2006 Panayia Field floor deposit held locally made fine ware and a mould, so pottery was made at Corinth again after 146.
- Explanations offered: Sikyon running the land and the Isthmian Games (Pausanias 2.2.2); Roman surveyors (Romano); returning Corinthians (Wiseman).
- Sources: S. A. James, "Bridging the Gap", *Black Sea Studies* 16 (PDF); Romano, *Hesperia* 63 (1994) 57–104; Millis, *Hesperia* 75 (2006) 397–404 (abstract).
- Confidence: medium (a recent revision).
- Notes: Millis warns that some "interim" houses are undated. **Safe line: "Corinth was destroyed as a city, but people still lived and worked on the site."**
> **Verifier:** Opened James, BSS 16, pp. 47–63 ("small, but permanent, interim period community"; local pottery "within a generation" as her "most plausible scenario") and ASCSA 2018 (*Corinth* VII.7). Romano and Millis not opened. Attribute to the excavators; confidence lowered to medium.

### 1G. Province?

1.33 [HEDGE] [s1] **When Achaea became a province is disputed.**
- The two views:
  - Accame, Dahlheim and Bernhardt: Greece was attached to Macedonia in 146.
  - Schwertfeger and Gruen: it was not formally annexed, only closely supervised.
- Certain: in 27 BCE "Greece with Epirus" was assigned to the Senate as a province.
- Sources: R. M. Kallet-Marx, "Quintus Fabius Maximus and the Dyme Affair", *CQ* 45 (1995) 129–153 ("the vexed question of Greece's formal status after 146"); Dio 53.12.4, Cary VI pp. 219–221.
- Confidence: high that it is disputed.
- Print: **"Rome ruled Greece from 146; it was the province of Achaea at the latest by 27 BCE."**
> **Verifier:** Opened Dio 53.12.4 (Cary VI pp. 219–221, paraphrase only) and Pausanias 7.16.9–10. Kallet-Marx not opened, so do not print the scholars' names; the print line is safe.

### 1H. Sulla sacks Athens, 86

1.34 [OK] [s1] **Athens, under Aristion, sided with Mithridates VI of Pontus. Sulla besieged Athens and the Piraeus. His engines needed 10,000 pairs of mules, and he felled the trees of the Academy and the Lyceum for timber.**
- Source: Plutarch, *Sulla* 12.1–3, Perrin IV pp. 361–365 (Greek 12.3 checked).
- Confidence: high.
- Note: Sulla was about 52. He also took treasures from Epidaurus, Olympia and Delphi.
> **Verifier:** Opened *Sulla* 12.1–3 (p. 363; Greek ζεύγεσι μυρίοις).

1.35 [OK] [s1] **In the starving city a medimnus of wheat (Perrin: "a bushel") cost 1,000 drachmas.**
- Source: *Sulla* 13.2, p. 367 (Greek χιλίων δραχμῶν … τοῦ μεδίμνου).
- Confidence: medium.
- Note: a medimnus is about 52 litres (modern estimate).
> **Verifier:** Opened 13.2, p. 367; Greek checked.

1.36 [FIXED] [s1] **To Athenian envoys praising Theseus and the Persian Wars, Sulla said: "I was not sent to Athens … to learn its history, but to subdue its rebels."**
- Source: *Sulla* 13.4, p. 369. Full text: "Be off, my dear Sirs, and take these speeches with you; for I was not sent to Athens by the Romans to learn its history, but to subdue its rebels."
- Confidence: medium.
> **Verifier:** Opened 13.4: it is on p. 369, not 367. Full text now given.

1.37 [FIXED] [s1] **Sulla broke in at midnight (14.3); his own Memoirs date the capture to "the Calends of March" 86 (14.6), a Roman, pre-Julian date.**
- Source: *Sulla* 14.3–6, pp. 369–373; Rotroff ("breaching the walls on the first of March in 86").
- Confidence: high.
- Note: the breach was between the Piraic and Sacred Gates.
> **Verifier:** Opened 14.3–6, pp. 369–373: midnight is 14.3; "the Calends of March" comes from his Memoirs at 14.6. A Roman date. Rotroff: "breaching the walls on the first of March in 86".

1.38 [FIXED] [s1] **"The blood that was shed in the market-place covered all the Cerameicus inside the Dipylon gate; nay, many say that it flowed through the gate." Many killed themselves. Sulla stopped the killing: "he forgave a few for the sake of many, the living for the sake of the dead".**
- Source: *Sulla* 14.3–5, p. 371 (Greek checked).
- Confidence: medium.
- Note: the blood is "many say".
> **Verifier:** Opened 14.3–5: p. 371, not 369. Quotation exact; continues "and deluged the suburb".

1.39 [FIXED] [s1] **Sulla took the Piraeus "and burnt most of it, including the arsenal of Philo".**
- Source: *Sulla* 14.7, p. 373.
- Confidence: high.
> **Verifier:** Opened 14.7: p. 373, not 371.

1.40 [OK] [s1] **Archaeology:**
- Agora wells and cisterns hold debris of 86, dated by coins and amphora handles. There are eight "pure Sullan" deposits.
- "Although Sulla did not put Athens to the torch, he gave his men leave to plunder."
- Damage ran "through the western parts of the city and the area about the Agora".
- Recovery was "slow and painful".
- Sulla took columns from the unfinished Olympieion (Pliny NH 36.45).
- Sources: S. I. Rotroff, "Sulla and the Pirates", *Black Sea Studies* 16; T. L. Shear Jr., *Hesperia* 50 (1981) 356–377.
- Confidence: high.
> **Verifier:** Opened Rotroff (BSS 16) and Shear 1981 p. 356; quotations exact. Pliny NH 36.45 not opened; Shear supports the columns.

1.41 [CUT] [s1] **Sulla destroyed the Pompeion in the Kerameikos.**
- Source: Wikipedia pointer only.
- Confidence: **UNVERIFIED. Do not print.**
> **Verifier:** Searched Shear, Rotroff and the dossier's sources; nothing supports it. Do not print.

### 1I. Dates only

1.42 [OK] [s1] **Attalus III bequeathed Pergamon to Rome (133). Pompey ended the Seleucids (64/63). Egypt followed in 30.**
- Source: Strabo 13.4.2 and Livius, via the Ch38 dossier.
- Confidence: high.
- Note: one timeline line each.
> **Verifier:** Checked against the printed Part VII timeline (133, 64/63, 30 BCE).

### "How do we know?" (s1)

1.43 [OK] [s1] **Who saw it?**
- Polybius lived through 168–146 and stood at Carthage and Corinth, but most of his later books are lost.
- His Corinth eyewitness line survives only through Strabo, about 165 years later.
- The massacre-and-slavery account is Pausanias's, about 310 years later.
- The vivid Pyrrhus and Flamininus scenes are Plutarch's, 300–380 years later, often "they say".
- The only words written at the time are Mummius's boast (1.31).
- Confidence: high.
> **Verifier:** Consistent with the checks above, except: Pausanias's account is of most people "found in" the city (1.26).

---

## SPREAD 2 — "CAPTIVE GREECE TOOK HER CAPTOR CAPTIVE"

### 2A. Horace

2.1 [OK] [s2] **"Graecia capta ferum victorem cepit et artis / intulit agresti Latio": "Greece, the captive, made her savage victor captive, and brought the arts into rustic Latium."**
- Source: Horace, *Epistles* 2.1.156–157, Fairclough pp. 408–409.
- Confidence: high.
- Note: addressed to Augustus, c. 12 BCE (approximate). Horace was about 53.
> **Verifier:** Viewed the 1926 first edition page (p. 409) and the 1942 reprint; identical. Line 156.

2.2 [HEDGE] [s2] **The worry was older. Livy makes Cato say (195): "I dread the prospect of these things taking us captive rather than we them. It was a bad day for this City, believe me, when the statues were brought from Syracuse. I hear far too many people praising and admiring those which adorn Athens and Corinth and laughing at the clay images of our gods".**
- Source: Livy 34.4.3–4, tr. Roberts 1912 (https://www.perseus.tufts.edu/hopper/text?doc=Liv.+34.4).
- Confidence: medium.
- Note: **a speech Livy wrote about 180 years later, not Cato's record.**
> **Verifier:** Matched the Perseus transcription of Roberts (Dutton 1912) word for word; no printed page seen. Print with "tr. Roberts, 1912" and the "speech Livy wrote" label.

### 2B. Plunder

2.3 [OK] [s2] **Marcellus carried Syracuse's statues and paintings to Rome (211): "before this time Rome neither had nor knew about such elegant and exquisite productions".**
- Source: Plutarch, *Marcellus* 21.1–2, Perrin V pp. 491–493.
- Confidence: medium.
- Note: Livy 25.40 says this was "the beginning" of Roman enthusiasm for Greek art (Moore 1940, paraphrase only).
> **Verifier:** Opened *Marcellus* 21.1, pp. 491–493.

2.4 [OK] [s2] **Elders said Marcellus made the people "idle and full of glib talk about art and artists". He boasted he "had taught the ignorant Romans to admire and honour the wonderful and beautiful productions of Greece."**
- Source: *Marcellus* 21.5–7, p. 495.
- Confidence: medium.
> **Verifier:** Opened 21.5–7, p. 495.

2.5 [OK] [s2] **Fabius, taking Tarentum (209), left its statues: "Let us leave these gods in their anger for the Tarentines."**
- Source: *Marcellus* 21.4, p. 493.
- Confidence: medium.
> **Verifier:** Opened 21.4, p. 493.

2.6 [OK] [s2] **Polybius judged the art-taking "wrong then, and wrong now". Gold and silver were fair spoils, but Rome should be adorned "not with pictures and statues, but with dignity of character and greatness of soul".**
- Source: Polybius 9.10, Shuckburgh I pp. 572–573.
- Confidence: high.
- Note: the heading "The Spoils of Syracuse" is Shuckburgh's.
> **Verifier:** Opened Shuckburgh I pp. 572–573; quotations exact.

2.7 [FIXED] [s2] **Mummius gave Corinth's statues away and took nothing home.**
- Source: Livy, *Periocha* 52 ("nec quicquam … in domum eius peruenit", "nothing reached his house"; his triumph still showed bronze and marble statues and paintings); Strabo 8.6.23 (he gave freely to those who asked).
- Confidence: medium.
> **Verifier:** Opened Periocha 52: the Latin is "nec quicquam … in domum eius peruenit", not "nihil … domum suam"; his triumph displayed statues and paintings. Strabo says he shared freely.

2.8 [FIXED] [s2] **Paullus's triumph (167) lasted three days; the first carried "statues, paintings, and colossal figures, which were carried on two hundred and fifty chariots".**
- Source: Plutarch, *Aem.* 32.2–4, Perrin VI p. 441 (Greek ζευγῶν, "teams" or wagons).
- Confidence: medium.
> **Verifier:** Opened *Aem.* 32.2–4, p. 441, and the Greek: three days; "two hundred and fifty chariots". Now verified.

### 2C. Teachers and students

2.9 [OK] [s2] **Cato taught his son himself, though he owned "an accomplished slave, Chilo by name, who was a school-teacher, and taught many boys".**
- Source: *Cato Maior* 20.3, Perrin II p. 361.
- Confidence: high.
- Note: many teachers at Rome were enslaved or freed Greeks; this is one example. Chilo is a Greek name, though Plutarch does not say where he came from.
> **Verifier:** Opened *Cato* 20.3, p. 361.

2.10 [OK] [s2] **In 155 Athens sent the philosophers Carneades and Diogenes to Rome to cut a 500-talent fine. Young Romans flocked to Carneades. Cato feared they would love "a reputation based on mere words".**
- Source: *Cato Maior* 22, pp. 369–371.
- Confidence: high.
- Note: 155 is the standard date. A third envoy, Critolaus (Gellius), is **UNVERIFIED**.
> **Verifier:** Opened 22.1–4, pp. 369–371. Critolaus not checked.

2.11 [OK] [s2] **Cato called Socrates "a mighty prattler" and said "Rome would lose her empire when she had become infected with Greek letters". Plutarch answers: "time has certainly shown the emptiness of this ill-boding speech".**
- Source: *Cato Maior* 23.1–3, p. 373.
- Confidence: high.
> **Verifier:** Opened 23.1–3, pp. 371–373.

2.12 [OK] [s2] **Cicero, aged 27, studied in Athens with Antiochus of Ascalon (79). On Rhodes he studied oratory with Apollonius son of Molon and philosophy with Posidonius (78–77).**
- Source: Plutarch, *Cicero* 4.1–5, Perrin VII pp. 89–91 (https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Plutarch/Lives/Cicero*.html).
- Confidence: high.
> **Verifier:** Opened *Cicero* 4.1–5, pp. 89–91. Perrin prints "Apollonius the son of Milon"; Molon is the usual form. Years are modern.

2.13 [OK] [s2] **Apollonius, "not understanding the Roman language", had Cicero declaim in Greek, then said: "Thee, indeed, O Cicero, I admire and commend; but Greece I pity for her sad fortune, since I see that even the only glories which were left to us, culture and eloquence, are through thee to belong also to the Romans."**
- Source: *Cicero* 4.6–7, pp. 91–93.
- Confidence: medium ("we are told").
> **Verifier:** Opened 4.6–7, pp. 91–93; quotation exact.

2.14 [OK] [s2] **Horace, about 20, studied in Athens (c. 45–44). At Rome he had been "taught how much Achilles' wrath had harmed the Greeks". Then "Kindly Athens added somewhat more training… to hunt for truth in the groves of Academe."**
- Source: Horace, *Epistles* 2.2.41–45, Fairclough pp. 426–427.
- Confidence: high.
- Note: Sulla had felled the Academy grove about 40 years before (1.34).
> **Verifier:** Viewed Fairclough 1926, p. 427, and the 1942 reprint; quotation exact.

2.15 [OK] [s2] **Cicero's son Marcus studied philosophy at Athens with Cratippus.**
- Source: *Cicero* 24.7–8 (pp. 143–145), 45.3 (p. 199).
- Confidence: high.
- Note: Horace and Messalla were there too (Shear p. 357).
> **Verifier:** Opened *Cicero* 24.7–8, 45.3; Shear p. 357 names Horace, Marcus Cicero and Messalla.

2.16 [OK] [s2] **Caesar paid for a new market in Athens, the Roman Agora. Its gate to Athena Archegetis was dedicated with Augustus's money, around 11/10–2/1 BCE.**
- Source: Shear 1981 pp. 357–358.
- Confidence: high.
- Note: the Tower of the Winds stands beside it; its date is **UNVERIFIED**.
> **Verifier:** Opened Shear pp. 357–358: Caesar's money; archonship of Nikias (Dinsmoor 11/0 or 10/9; Oliver 10/9–2/1). Tower of the Winds date unverified.

### 2D. Virgil and Homer

2.17 [OK] [s2] **Virgil's *Aeneid* (29–19 BCE) made Rome the heir of Troy. Aeneas, a Trojan prince in Homer, flees burning Troy and founds the line that leads to Rome. Its first half is an *Odyssey*-like voyage, its second an *Iliad*-like war.**
- Source: *Aeneid* 1.1–7 ("arma virumque cano, Troiae qui primus ab oris"); the two-halves reading is standard.
- Confidence: high.
- Note: already printed: Virgil 29–19 BCE (p0-c01-s1); Caesar's claimed descent from Aeneas's son (p1-c04-s2).
> **Verifier:** Matches printed p0-c01-s1 and p1-c04-s2; standard reading.

2.18 [HEDGE] [s2] **Virgil planned to finish the *Aeneid* at Athens until he met Augustus there in 19.**
- Source: Shear p. 357 (after Donatus).
- Confidence: medium.
- Note: optional.
> **Verifier:** Opened Shear p. 357 (after Donatus): Virgil meant to finish the *Aeneid* at Athens "until he met Augustus in 19 B.C.". Brundisium and "aged 50" not checked: cut from the claim.

### 2E. Gods with two names

2.19 [HEDGE] [s2] **In 217 Rome feasted twelve gods on six couches: Jupiter and Juno, Neptune and Minerva, Mars and Venus, Apollo and Diana, Vulcan and Vesta, Mercury and Ceres.**
- Source: Livy 22.10.9, tr. Roberts 1912 (https://www.perseus.tufts.edu/hopper/text?doc=Liv.+22.10).
- Confidence: high.
- Note: matching them to the Greek Twelve is a modern interpretation; Livy wrote about 200 years later.
> **Verifier:** Matched Roberts on Perseus (22.10.9); six couches exact. Printed page not seen. "Greek Twelve" is an interpretation.

2.20 [FIXED] [s2] **The table must match p2-c09-s3.**
- Pairs printed there: Zeus–Jupiter, Hera–Juno, Poseidon–Neptune, Demeter–Ceres, Athena–Minerva, Apollo–Apollo, Artemis–Diana, Ares–Mars, Aphrodite–Venus, Hephaestus–Vulcan, Hermes–Mercury, Hestia–Vesta, Dionysus–Bacchus.
- Printed elsewhere: Heracles–Hercules (p2-c10-s1), Eros–Cupid (p2-c09-s4), "Serapis-Pluto" (p2-c11-s1).
- p2-c09-s3 says Hades is "Not on any list". **p9-c01-s1 already prints a 15-pair "chief gods with their Roman names" table, including Hades–Pluto and Persephone–Proserpina.** Match that table; do not print a third version.
- Point to make: Jupiter, Juno and Mars were old Italian gods matched to Greek ones; Apollo kept his Greek name.
- Source: spreads grep, 13 Dec 2026.
- Confidence: high.
> **Verifier:** Grepped the spreads: p9-c01-s1 already prints a 15-pair table incl. Hades–Pluto and Persephone–Proserpina.

### 2F. Copies and paintings

2.21 [OK] [s2] **Many "Greek statues" are Roman marble copies of lost bronzes, made for Roman houses and gardens.**
- Source: printed in p5-c31-s3 and p7-c41-s1; Met 253373 (wounded Amazon, Roman Imperial, 1st–2nd c. CE).
- Confidence: high.
- Note: use a new object; do not repeat the Doryphoros "more than sixty copies".
> **Verifier:** Opened Met API 253373: "Marble statue of a wounded Amazon", 1st–2nd c. CE, H 203.84 cm, PD.

2.22 [OK] [s2] **Villas near Pompeii were painted with Greek myths, for example Polyphemus and Galatea from Boscotrecase (last decade of the 1st c. BCE).**
- Source: Met 20.192.17 (API 250946).
- Confidence: high.
> **Verifier:** Opened Met API 250946: title, date and size as stated.

### 2G. Greek in the East

2.23 [OK] [s2] **Greek stayed the everyday language of the eastern Roman world, and the New Testament was written in this common Greek (koine).**
- Source: standard fact; the Greek text, e.g. SBLGNT (https://sblgnt.com).
- Confidence: high.
- Note: **one neutral sentence.**
> **Verifier:** Standard fact; keep to one neutral sentence.

### 2H. Cleopatra VII

2.24 [HEDGE] [s2] **Cleopatra VII, the last Ptolemaic ruler, was born 70/69 and died in August 30, aged 39 ("forty years of age save one"). Her father was Ptolemy XII Auletes. Her mother is not securely known.**
- Source: *Antony* 86.4; Strabo 17.1.11 (Jones VIII, 1932, p. 45, paraphrase): Auletes "the father of Cleopatra" had three daughters, only the eldest legitimate.
- Confidence: high for the father.
- Notes: Strabo's remark is read in different ways. **Print: "Her father was Ptolemy XII; ancient writers do not tell us for certain who her mother was." Take no side.** The family was Macedonian Greek on the father's side and ruled Egypt for nearly 300 years.
> **Verifier:** Opened *Ant.* 86.4, p. 331 ("forty years of age save one"). Strabo 17 not opened (paraphrase only in any case). Birth 70/69 and "August" are modern; the day is not known.

2.25 [FIXED] [s2] **"Her beauty, as we are told, was in itself not altogether incomparable, nor such as to strike those who saw her; but converse with her had an irresistible charm".**
- Source: *Antony* 27.2, Perrin IX p. 195.
- Confidence: hedged in the source (ὡς λέγουσι).
- Note: spans pp. 195–197. Plutarch's grandfather passed on tales from Philotas, "the physician of Amphissa", then studying in Alexandria (*Ant.* 28.2–6), so this is partly family hearsay, about 140 years later.
> **Verifier:** Opened *Ant.* 27.2–28.2, pp. 195–199. Philotas was "the physician of Amphissa", studying in Alexandria.

2.26 [OK] [s2] **"Her tongue, like an instrument of many strings, she could readily turn to whatever language she pleased." She spoke with Ethiopians, Troglodytes, Hebrews, Arabians, Syrians, Medes and Parthians, "although the kings of Egypt before her had not even made an effort to learn the native language, and some actually gave up their Macedonian dialect."**
- Source: *Antony* 27.3–4, p. 197.
- Confidence: medium (λέγεται).
- Note: the usual reading is that she was the first of her line to speak Egyptian. Phrase it as implied.
> **Verifier:** Opened 27.3–4, p. 197; quotation exact.

2.27 [OK] [s2] **Two kinds of image survive:**
- Greek-style coins with a strong profile, and marble heads in Berlin and the Vatican, identified by comparison with the coins.
- Egyptian-style reliefs showing her as pharaoh, as at Dendera with Caesarion.

- Source: AIC 2008.173 (Antony's Syrian tetradrachm "portraying Queen Cleopatra VII", 37–33); Commons photos.
- Confidence: high for the objects; the head identifications are standard but not certain.
- Notes: do not say what she "really looked like". The Met's statue is "perhaps Cleopatra VII" (89.2.660): keep the "perhaps".
> **Verifier:** AIC 2008.173 and Met 89.2.660 opened; Berlin and Vatican heads Commons only (see images).

2.28 [OK] [s2] **Caesar, in Chapter 39's words: "In 48 BCE a fire during Caesar's war in Alexandria burned books stored near the docks, but scholars kept working in the Museum for centuries."**
- Source: printed p7-c39-s2.
- Confidence: high.
> **Verifier:** Matches printed p7-c39-s2 word for word.

2.29 [OK] [s2] **She reached Caesar (48) inside "a bed-sack" carried by Apollodorus the Sicilian; "it was by this device of Cleopatra's, it is said, that Caesar was first captivated".**
- Source: *Caesar* 49.1–3, Perrin VII pp. 559–561.
- Confidence: medium.
- Notes: **Not a carpet.** She was about 21. Caesarion "was said to be Cleopatra's son by Julius Caesar" (*Ant.* 81.2).
> **Verifier:** Opened *Caesar* 49.1–3, p. 559, and *Ant.* 81.2. Plutarch adds "bold coquette": do not print. Her age is modern.

2.30 [OK] [s2] **In 32 Rome voted "to wage war against Cleopatra", and to strip Antony of his power.**
- Source: *Antony* 60.1, p. 273.
- Confidence: high.
> **Verifier:** Opened 60.1, p. 273.

### 2I. Actium, 2 September 31

2.31 [OK] [s2] **Antony had "no fewer than five hundred fighting ships", 100,000 infantry and 12,000 horse. Octavian had 250 ships, 80,000 infantry and about as many horse.**
- Source: *Antony* 61.1–2, pp. 275–277 (Greek checked).
- Confidence: medium.
- Note: place "off Actium, where now Nicopolis stands" (62.3).
> **Verifier:** Opened 61.1–2, 62.3, pp. 275–277, and Greek. The Greek says an army (στρατοῦ) of 100,000; Perrin says infantry.

2.32 [FIXED] [s2] **Canidius urged a land battle, but Cleopatra won the argument; "she was already contemplating flight". Antony burned the rest of his ships, keeping sixty Egyptian ships and the best of the others, and put 20,000 heavy infantry and 2,000 archers on the rest. The ships carried their sails, normally left ashore for battle.**
- Source: *Ant.* 63.3–5, 64.1–4, pp. 283–285 (Greek checked). Antony made the masters carry the sails, "saying that not one fugitive of the enemy should be allowed to make his escape" (64.3).
- Confidence: medium.
> **Verifier:** Opened 63.3–64.4, pp. 283–285, and Greek: τὰς μὲν ἄλλας ἐνέπρησε ναῦς πλὴν ἑξήκοντα τῶν Αἰγυπτίων means he burned the other ships, keeping sixty Egyptian ones (and manned the best). Perrin's "all the Egyptian ships except sixty" is a mistranslation: paraphrase.

2.33 [FIXED] [s2] **Dio says Cleopatra advised a breakout to Egypt, prepared to look like preparations for a sea battle (paraphrase).**
- Source: Dio 50.15.1–4, Cary V (1917).
- Confidence: medium.
- Notes: Dio 50.33 then sneers at her as "a woman and an Egyptian". Modern view (Lange 2008, opened): a prearranged breakout, argued by Kromayer in 1899, is "supported almost universally by modern scholars"; Tarn (1931) and Lange dissent. Print: "Most modern historians, following a study of 1899, think the breakout to Egypt was planned; a few think Plutarch's story of a flight should be trusted."
> **Verifier:** Opened Dio 50.15.1–4 and 50.33.2 (Cary 1917) and Lange 2008, pp. 115–136. Dio is now paraphrase only; modern view added.

2.34 [OK] [s2] **On a calm fifth day the fleets closed. The ships did not ram; it was "like a land battle; or, to speak more truly, like the storming of a walled town", with three or four of Octavian's ships round each big ship of Antony's. Cleopatra's 60 ships hoisted sail and broke through toward the Peloponnese; Antony followed.**
- Source: *Ant.* 65–66, pp. 285–289 (66.3 ἑξήκοντα checked).
- Confidence: medium.
- Note: Agrippa led Octavian's left. Ages: Octavian 32, Antony about 52, Cleopatra 38.
> **Verifier:** Opened 65–66, pp. 285–289; quotations and wing commanders exact. Ages are modern.

2.35 [FIXED] [s2] **Dio dates the battle to 2 September (credited fact; Cary's PD status unconfirmed, so no quotation).**
- Source: Dio 51.1.1, Cary VI p. 3.
- Confidence: high.
- Note: a Julian date. Plutarch gives no day.
> **Verifier:** Opened Dio 51.1.1, p. 3: wording right, but Cary's PD status is unconfirmed, so a credited fact only.

2.36 [OK] [s2] **"There were not more than five thousand dead, but three hundred ships were captured, as Caesar himself has written." Nineteen legions and 12,000 horse were abandoned and held out seven days.**
- Source: *Ant.* 68.1–3, p. 293 (Greek checked).
- Confidence: medium (the winner's figures).
- Note: Archaeology magazine (2019) says "350"; print 300.
> **Verifier:** Opened 68.1–3, pp. 293–295, and Greek.

2.37 [FIXED] [s2] **At his camp site (later Nicopolis) Octavian laid a stone foundation adorned with the captured rams, with an open-air shrine of Apollo on it (Dio, paraphrase). Strabo adds a dedication of ten whole ships, "from vessel with single bank of oars to vessel with ten", at the Actium shrine, later burned.**
- Source: Dio 51.1.2–3, p. 5; Strabo 7.7.6, Jones III p. 303.
- Confidence: high.
> **Verifier:** Opened Dio 51.1.2–3, p. 5, and Strabo 7.7.6, p. 303. Dio's words now paraphrased.

2.38 [HEDGE] [s2] **The wall keeps sockets for rams of many sizes, numbered #1–#26 plus X, Ψ, Ω (with room for A). Murray argues they held rams from "fives" up to "tens", far larger than any ram that survives.**
- Sources: W. M. Murray, 2013 preprint (PDF); Archaeology magazine, 28 Mar 2019 (about 35 rams; "at least four times" the largest known).
- Confidence: medium; the figure is an estimate.
- Note: Murray says K. Zachos authorized the study in 2001 (3D scanning 2009); excavation "from 1995" not confirmed. Archaeology: the rams were melted down "by the fourth or fifth century A.D."
> **Verifier:** Opened Murray 2013 preprint and the Archaeology report (28 Mar 2019, via The Independent: "35 of the 350 ships"). "From 1995" not confirmed.

### 2J. Alexandria, August 30

2.39 [OK] [s2] **After a false report of Cleopatra's death, Antony stabbed himself. He was hauled up into her tomb and died there, "not ignobly conquered, a Roman by a Roman".**
- Source: *Ant.* 76–77 (77.4, p. 315).
- Confidence: medium.
- Note: Antony was 56 or 53 (86.5). The exact day of Octavian's entry into Alexandria is **UNVERIFIED**.
> **Verifier:** Opened 76.2–77.4, pp. 311–315, and 86.5.

2.40 [FIXED] [s2] **Cleopatra's death. Plutarch gives the asp in the figs, then an asp in a water jar, then a poisoned comb, and concludes: "But the truth of the matter no one knows" (τὸ δὲ ἀληθὲς οὐδεὶς οἶδεν). Dio agrees that no one knows how she died; the only marks on her body were slight pricks on the arm (paraphrase).**
- Source: *Ant.* 85–86.2, pp. 327–329 ("no one knows" is 86.2, p. 329); Dio 51.14.1–2, Cary VI pp. 39–41.
- Confidence: the sources themselves are uncertain.
- Notes: Iras and Charmion died with her. Charmion called it "befitting the descendant of so many kings" (85.4). The exact day is **UNVERIFIED**.
> **Verifier:** Opened 85.4–86.3, pp. 329–331: "no one knows" is 86.2, p. 329. Dio 51.14.1 opened, now paraphrased.

2.41 [OK] [s2] **Plutarch's Greek at 86.4 adds that she reigned 22 years; Perrin's English omits it.**
- Source: tlg0007.tlg058.
- Confidence: high.
- Note: 51–30, counted inclusively, is 22 years ✓.
> **Verifier:** Checked Greek 86.4 (δύο καὶ εἴκοσι βασιλεύσασα) against Perrin p. 331.

2.42 [FIXED] [s2] **Her children:**
- Caesarion (about 17, a modern figure; Plutarch gives no age) was killed after his mother's death (82.1): "Not a good thing were a Caesar too many".
- Antony's son Antyllus was killed.
- Alexander Helios and Cleopatra Selene (twins: Greek παῖδας … διδύμους, 36.3; Dio 49.32.4) and Ptolemy Philadelphus (Dio; Plutarch 54.4) were raised by Octavia; Selene married Juba of Mauretania.

- Source: *Ant.* 81–82, 87, pp. 321–333.
- Confidence: high.
- Note: Egypt became a Roman province under a prefect. The first was Cornelius Gallus (Cleveland head 1966.20, identified with a "?").
> **Verifier:** Opened *Ant.* 36.3, 54.4–5, 81–82, 87.1, Dio 49.32.4 and Cleveland 1966.20. Caesarion's age is not in Plutarch; twins sourced.

2.43 [OK] [s2] **Plutarch's great-grandfather Nicarchus was forced to carry grain to Antony's fleet.**
- Source: *Ant.* 68.4–5.
- Confidence: high.
> **Verifier:** Opened 68.4–5, p. 295.

### "How do we know?" (s2)

2.44 [OK] [s2] **Who tells Cleopatra's story?**
- Plutarch, a Greek, about 140 years later, using family stories.
- Dio, a hostile Roman senator, about 250 years later.
- Octavian's memoirs are lost, but Plutarch quotes his figures.
- No account from her side survives; only her coins and statues come from her lifetime.
- Confidence: high.
> **Verifier:** Accurate; but Dio may only be paraphrased.

---

## 2. NUMBERS TABLE

| Figure | Value | Source | Check / note |
|---|---|---|---|
| Pyrrhus's force | 20 elephants; 3,000 horse; 20,000 foot; 2,000 archers; 500 slingers | *Pyrrh.* 15.1 (Greek ✓) | men = 25,500 ✓ |
| Heraclea dead | Dion.: c. 15,000 / 13,000; Hieron.: 7,000 / <4,000 | *Pyrrh.* 17.4 (Greek ✓) | two versions |
| Ausculum | 6,000 Romans; 3,505 Pyrrhus; Dion. "over fifteen thousand" (on each side) | *Pyrrh.* 21.9 (Greek ✓) | not a total |
| Return to Epirus | 8,000 foot, 500 horse | *Pyrrh.* 26.2 | |
| Cynoscephalae | c. 700 Romans; 8,000 killed + ≥5,000 taken | Polyb. 18.27.6 (Greek ✓) | ≥13,000 ✓ |
| Sarissa | 16 / 14 cubits; 4 behind, 10 in front | Polyb. 18.29 | 14 − 4 = 10 ✓ |
| Points per front man | 5 (10, 8, 6, 4, 2 cubits) | Polyb. 18.29–30 | 10 − 4×2 = 2 ✓ |
| Frontage | 3 ft phalangite; 6 ft Roman | Polyb. 18.30 | 2 men × 5 = 10 points ✓ |
| Depth | 16 | Polyb. 18.30 | = Ch36 |
| Clear ground | 20 stades | Polyb. 18.31 | c. 3.7 km |
| Isthmus decree | 8 peoples | Polyb. 18.46.5 (Greek ✓) | count ✓ |
| Pydna eclipse | 21 June 168 BCE, total, evening (22:04 TD) | NASA −0167 | Livy: the night before 4 Sept (Roman); battle next day |
| Epirus | 70 towns; 150,000 enslaved | Plut., Strabo, Livy (Greek ✓) | shares conflict |
| Hostages | >1,000 → ≤300; 17th year | Paus. 7.10 | 167 → 151/150 ✓ |
| Rome's rise | <53 years | Polyb. 1.1.5 (Greek ✓) | Shuckburgh margin 219–167 |
| Corinth's age | 952 years | Vell. 1.13 | → 1098 BCE (myth) |
| Cicero sees Corinthians | "when a young man" | *Tusc.* 3.22.53 | c. 79–77 inferred; met in the Peloponnese |
| Sulla | 10,000 pairs of mules; medimnus = 1,000 dr. | *Sulla* 12–13 (Greek ✓) | |
| Lectisternium | 6 couches | Livy 22.10 | 6 × 2 = 12 ✓ |
| Carneades fine | 500 talents | *Cato* 22 | 155 (modern) |
| Actium, Antony | ≥500 ships; 100,000 inf.; 12,000 horse | *Ant.* 61 (Greek ✓) | Greek: an army of 100,000 |
| Actium, Octavian | 250 ships; 80,000 inf. | *Ant.* 61 | |
| Marines | 20,000 + 2,000 archers | *Ant.* 64 (Greek ✓) | |
| Cleopatra's ships | 60 | *Ant.* 64, 66 (Greek ✓) | Perrin mistranslates 64.1 |
| Losses | ≤5,000 dead; 300 ships | *Ant.* 68 (Greek ✓) | Octavian's figures |
| Abandoned | 19 legions, 12,000 horse; 7 days | *Ant.* 68 (Greek ✓) | |
| Rams | sockets #1–26 + X, Ψ, Ω (+A); c. 35 | Murray; Archaeology | estimate |
| Cleopatra | died at 39; reigned 22 years | *Ant.* 86.4 | 51–30 ✓ |
| Antony | 56 or 53 | *Ant.* 86.5 | both given |
| Pyramid → Cleopatra → Moon | c. 2560 → 30 BCE ≈ 2,530 yrs; 30 BCE → 1969 CE = 1,998 yrs | pyramid date approximate | no year 0 ✓ |

---

## 3. MAP AND DIAGRAM DATA

### Map 1. Rome comes east, 280–30 BCE (s1)

No modern borders. Colours:
- Rome: brick-brown, kept distinct from Sparta red.
- Macedon: purple.
- Greek cities and leagues: grey dots.
- The Ptolemies and Seleucids: faint teal and ochre labels (Ch38).

Arrows: Pyrrhus to Italy and back; Roman armies to Greece (197, 168, 146, 86).

| Label | Event | Pleiades ID; lat, lon |
|---|---|---|
| Roma | | 423025; 41.89, 12.49 |
| Tarentum | 280 | 442810; 40.47, 17.23 |
| Heraclea | 280 | 452333; 40.22, 16.67 |
| Ausculum | 279 | 442487; 41.21, 15.56 |
| Beneventum | 275 | 432721; 41.13, 14.78 |
| Syracusae | 212 | 462503; 37.07, 15.28 |
| Carthago | 146 | 314921; 36.85, 10.32 |
| Passaron (Molossis) | Pyrrhus's home | 531042; 39.73, 20.75 |
| Pella | | 491687; 40.75, 22.52 |
| Cynoscephalae | 197 | 540719; 39.25, 22.75 (approximate) |
| Isthmia (Temple of Poseidon) | 196 | 107524051; 37.92, 22.99 |
| Pydna | 168 | 491703; 40.40, 22.61 |
| Corinthus | 146 | 570182; 37.91, 22.88 |
| Athenae | 86 | 579885; 37.97, 23.72 |
| Peiraieus | 86 | 580062; 37.94, 23.64 |
| Pergamum | 133 | 550812; 39.13, 27.18 |
| Rhodos | Cicero 78–77 | 590030; 36.44, 28.23 |
| Actium | 31 | 530772; 38.92, 20.75 |
| Alexandria | 30 | 727070; 31.20, 29.91 |
| Antiochia | 64/63 | 658381; 36.22, 36.18 |

Optional: Pandosia 442709 (40.24, 16.56) and Brundisium 442509 (40.64, 17.94), both re-fetched by the verifier; Chaeronea 540701, Thermopylae 541140 and Magnesia ad Sipylum 550706 not checked.

### Diagram 1. Legion against phalanx (schematic only)

**Attested** (Polybius 18.29–32, tr. Shuckburgh, 1889):
- 16 deep, 3 ft per man;
- 14-cubit sarissa, 10 cubits projecting, 5 points per front man;
- ranks 6–16 slanted;
- 6 ft per Roman, so he faces 10 points;
- level, clear ground needed;
- Roman reserves hit the flank.

**Reconstructed**: the Roman three-line maniple layout (Polybius 6, not opened). Draw only "Roman units in lines with gaps".

Three panels:
1. On flat ground the pike wall holds.
2. Rough ground opens gaps.
3. Roman units enter the gaps and the flank.

Match Ch36's figures. Caption: "Schematic only; after Polybius, about 50 years after Cynoscephalae."

### Diagram 2. Actium (schematic plan)

**Attested:**
- the mouth of the Ambracian Gulf (530795);
- Antony's camp at Actium, south shore (530772);
- Octavian's camp, north shore, later Nicopolis (531013), and the monument (495850428; 39.03, 20.74);
- Antony's right under Publicola, left under Coelius, centre under M. Octavius and Insteius;
- Agrippa on Octavian's left, Octavian on the right;
- the gulf mouth "slightly more than four stadia" wide (Strabo 7.7.6, tr. Jones, 1924);
- Cleopatra's 60 ships behind the line, then breaking south (*Ant.* 65–66).

**Reconstructed:** exact positions, the wind and the line widths. Caption: "Schematic only; positions approximate."

### Family tree (safe version only)

Ptolemy XII (mother of Cleopatra **not known**) → Cleopatra VII. Her children:
- by Caesar: Caesarion ("said to be");
- by Antony: Alexander Helios and Cleopatra Selene (twins: Plutarch's Greek, 36.3; Dio 49.32.4), and Ptolemy Philadelphus (Dio 49.32.4); Selene later married Juba (*Ant.* 87.1).

**No earlier generations**: the links are disputed.

---

## 4. POPULAR ERRORS TO AVOID

1. **"After 146 Corinth stood empty for a century."** It was destroyed as a city, but pottery shows a small, permanent community kept living and working there (1.32). **Mythbuster for s1.** The standard scholarly reading is now "destroyed, not deserted"; "deserted" is Strabo's word.
2. **"Pyrrhus coined 'Pyrrhic victory'."** Plutarch reports a saying ("we are told"); the phrase is modern.
3. **"Polybius: 'I saw with my own eyes'."** That is Shuckburgh's reconstruction; the line survives only in Strabo's third person.
4. **"Sulla burned Athens."** He let his men plunder Athens and burned the Piraeus (Rotroff; *Sulla* 14.7).
5. **"Greece became a province in 146."** Disputed; it was certainly one by 27 BCE.
6. **"Cleopatra was smuggled in a carpet."** It was a bed-sack (*Caesar* 49.2).
7. **"Cleopatra won by beauty alone."** Plutarch says her beauty was "not altogether incomparable" and that she won people by talk, charm and languages. **Mythbuster for s2.** This is not a scholarly reading; it is a popular image the main source contradicts. Do not judge her looks and name no films.
8. **"Cleopatra was Egyptian by descent" / "purely Greek".** Her father's line was Macedonian Greek; her mother is unknown (2.24).
9. **"She certainly died of an asp."** Plutarch and Dio both say no one knows.
10. **"Caesar burned the Library."** Use Ch39's wording.
11. **Not a myth, a source note:** Plutarch says the ships "did not ram or crush one another at all", yet the Nicopolis ram sockets show rams mattered. Print "Plutarch says".
12. **"Rome destroyed Greek culture."** Romans studied it and copied it, but do not hide Epirus, Corinth and Athens.
13. **"Roman copies are fakes."** They were openly made copies and are often our only record of the originals.
14. **"Flamininus freed all Greece."** The decree named eight peoples, and Rome kept its garrisons at first (1.17).

---

## 5. STRIKING DETAILS (sourced)

- A story says ravens fell from the sky at the Isthmus because the cheering was so loud (*Flam.* 10.6).
- Cynoscephalae: about 700 Roman dead against at least 13,000 Macedonian losses (Polyb. 18.27).
- A total lunar eclipse the night before Pydna (NASA; *Aem.* 17).
- 150,000 people enslaved in Epirus in a day (Polybius via three writers).
- Soldiers played board games on masterpieces at Corinth (Polybius in Strabo).
- Mummius told the shippers that lost masterpieces would have to be replaced with new ones (Velleius).
- "Corinth destroyed", carved by the man who did it (CIL I² 626).
- Wheat at 1,000 drachmas in besieged Athens (*Sulla* 13).
- A Rhodian teacher pitied Greece because Cicero's Greek was so good (*Cic.* 4).
- Before Actium, Octavian met an ass-driver called "Prosper" leading a donkey called "Victor" and later set up bronze statues of both (*Ant.* 65.3, "we are told").
- Plutarch's great-grandfather carried grain for Antony (*Ant.* 68).
- About 35 bronze rams were set in a wall at Nicopolis (Murray).
- Cleopatra lived nearer in time to the Moon landing than to the Great Pyramid (numbers table).
- Polybius's friendship with Scipio began with a loan of books.

---

## 6. QUOTABLE PASSAGES (public domain; wording checked)

1. Horace, *Epistles* 2.1.156–157, tr. Fairclough, 1926, p. 409: "Greece, the captive, made her savage victor captive, and brought the arts into rustic Latium."
2. Plutarch, *Pyrrhus* 21.9, tr. Perrin, 1920, p. 417: "If we are victorious in one more battle with the Romans, we shall be utterly ruined."
3. *Pyrrhus* 16.5, p. 395: "The discipline of these Barbarians is not barbarous".
4. Polybius 18.46.5, tr. Shuckburgh, 1889, II p. 242: "free, without garrison, or tribute, in full enjoyment of the laws of their respective countries".
5. Polybius 1.1.5, I p. 1: "within a period of not quite fifty-three years".
6. Polybius 9.10, I pp. 572–573: "wrong then, and wrong now"; "not with pictures and statues, but with dignity of character and greatness of soul."
7. Strabo 8.6.23, tr. Jones, 1927, IV p. 201: "saw the soldiers playing dice on these".
8. Velleius 1.13.4, tr. Shipley, 1924, p. 35: "if they lost them, they would have to replace them by new ones."
9. Cicero, *Tusc.* 3.22.53, tr. C. D. Yonge, 1853: "I myself was more concerned at the ruined walls of Corinth, than the Corinthians themselves were". (Context: Corinthians he met in the Peloponnese "when a young man".)
10. Plutarch, *Sulla* 13.4, tr. Perrin, 1916, p. 369: "I was not sent to Athens … to learn its history, but to subdue its rebels."
11. *Sulla* 14.5, p. 371: "he forgave a few for the sake of many, the living for the sake of the dead".
12. Plutarch, *Cicero* 4.7, tr. Perrin, 1919, p. 93: "Greece I pity for her sad fortune".
13. Plutarch, *Cato Maior* 23.2, tr. Perrin, 1914, p. 373: "Rome would lose her empire when she had become infected with Greek letters".
14. Livy 34.4.3, tr. Roberts, 1912: "these things taking us captive rather than we them". (A speech Livy wrote for Cato; checked against the Perseus transcription only.)
15. Plutarch, *Marcellus* 21.4, tr. Perrin, 1917, p. 493: "Let us leave these gods in their anger for the Tarentines."
16. Horace, *Epistles* 2.2.45, p. 427: "to hunt for truth in the groves of Academe."
17. Plutarch, *Antony* 27.2, tr. Perrin, 1920, p. 195: "her beauty, as we are told, was in itself not altogether incomparable".
18. *Antony* 66.2, p. 287: "like the storming of a walled town."
19. *Antony* 86.2, p. 329: "But the truth of the matter no one knows".
20. ~~Dio 51.1.1~~ **Verifier: do not quote Cary** (PD unconfirmed). Credited fact only: "Dio gives the date as 2 September."
21. Mummius inscription (literal translation ours): "Achaia was captured and Corinth destroyed".

Do not quote Livy 25.40 (Moore 1940), Strabo 17 (Jones 1932) or any Dio (Cary, PD unconfirmed).

---

## 7. IMAGE WISHLIST

Status key: (a) museum record opened (API or museum page); (b) Commons only; (c) not opened. None of these is in `node tools/img.mjs list` (checked 13 Dec 2026). Commons titles are given in quotation marks.

| # | Object (museum's title) | Museum, number | Date, material, size | Licence | Pixels | Status | Flag / use |
|---|---|---|---|---|---|---|---|
| 1 | "Tétradrachme, Argent, Incertain, Épire, Pyrrhus" | BnF btv1b8573326f | silver | PD | 2956² | (b) | s1. Verifier viewed it: bearded god in an oak wreath (probably Zeus of Dodona), seated goddess, ΒΑΣΙΛΕΩΣ ΠΥΡΡΟΥ. **Not Pyrrhus's portrait** |
| 2 | Flamininus gold stater, "London BM 1954-1009-1" | BM (ArchaiOptix) | 196 BCE, gold | CC BY-SA 4.0 | 1963² | (b) | s1 hero; **BM flag** |
| 3 | "Statère, or, Chalcis, Eubée, Flamininus" | BnF btv1b10303714c | gold | PD | 2072×2064 | (b) | s1 alt. Caption: Berlin calls the type the first nameable portrait of a Roman general |
| 4 | Philip V tetradrachm, "head of Philippos V as heros Perseus" | Berlin MK (ArchaiOptix) | 211–197 BCE, silver | CC BY-SA 4.0 | 3103² | (b) | s1 |
| 5 | Didrachm: Head of Philip V | Cleveland 1917.985 | 220–179 BCE, 2.5 cm | CC0 | API | (a) | s1 alt |
| 6 | Silver tetradrachm of Perseus | Met 67.265.31 | c. 178–168 BCE, 16.74 g | CC0 | API | (a) | s1 last king |
| 7 | "Denarius of L. Aemilius Lepidus Paullus" | Commons (FedericoMorando) | c. 62 BCE. Reverse TER PAVLLVS: Paullus, a trophy and three captives | CC0 | 4500×2250 | (b) | s1 Macedon denarius. The captives are read as Perseus and his sons; type RRC 415/1 **UNVERIFIED** |
| 8 | "Pydna relief" (Paullus monument, Delphi) | Delphi Museum (C. Whiting) | after 168 BCE, marble | CC BY-SA 4.0 | 4912×3264 | (b) | s1; **GR flag** |
| 9 | "Aemilius Paulus inscription" (CIL I² 622) | Delphi (C. Whiting) | after 168 BCE | CC BY-SA 4.0 | 4912×3264 | (b) | s1 alt; **GR flag** |
| 10 | "Inscription Lucius Mummius Pio-Clementino inv1158" | Vatican Museums (M.-L. Nguyen) | c. 145 BCE, travertine, 57×61×14.5 cm | **CC BY 4.0** (wikitext {{self|Cc-by-4.0}}; not PD) | 5500×4400 | (b) | s1 Corinth, strong; credit Marie-Lan Nguyen; **VAT flag** |
| 11 | "Korinth BW 2017-10-10 10-50-32" (Temple of Apollo, QI) | site (B. Werner) | 6th c. BCE temple | CC BY-SA 3.0 | 8400×5850 | (b) | s1; **GR flag** |
| 12 | "AR hemidrachm of Achaean league" | Commons (J. Sysel) | Dyme, c. 86 BCE (uploader) | CC BY-SA 3.0 | 4600×2300 | (b) | s1; date **UNVERIFIED** |
| 13 | Tetradrachm (Athens) | AIC 1923.1131 | about 163 BCE, silver | CC0 | API | (a) | s1 Athens |
| 14 | "Gate of Athena Archegetis, Athens, 20240531 0940 9452" | site (J. Hałun) | Augustan | CC BY 4.0 | 3784×5670 | (b) | s2 Roman Agora; **GR flag** |
| 15 | "Tower of the Winds, Roman Agora, Athens" (QI) | site (Jebulon) | 1st c. BCE (**UNVERIFIED**) | CC0 | 3885×5827 | (b) | s2; **GR flag** |
| 16 | "MANNapoli 124545 plato's academy mosaic" (QI) | Naples MANN 124545 | 1st c. BCE, Pompeii | PD | 2392×2441 | (b) | s2; **IT flag** |
| 17 | "M. Tullius Cicero, Capitoline Museum, Rome" (QI) | Musei Capitolini | 1st c. CE, marble | CC0 | 4651×4531 | (b) | s2 Cicero; **IT flag** |
| 18 | Bust of the Ludovisi Cicero | Cleveland 1916.1004 | 1600s or later | CC0 | API | (a) | **REJECTED**: museum says it "appears to represent an unknown intellectual", possibly 20th century; not Cicero |
| 19 | Tetradrachm Portraying Queen Cleopatra VII | AIC 2008.173 | 37–33 BCE, issued by Mark Antony, Syria, 15.22 g | CC0 | API | (a) | s2 hero coin |
| 20 | Denarius Portraying Mark Antony and Queen Cleopatra VII | AIC 1922.4855 | 37–33 BCE, 1.9 cm | CC0 | API | (a) | s2 |
| 21 | Silver denarius of Marcus Antonius | Met 08.170.69 | 32–31 BCE, 3.7 g | CC0 | API | (a) | s2; image shows the reverse: legionary eagle between two standards, LEG |
| 22 | "Cleopatra VII, 40-30 BCE; Altes Museum, Berlin (1)" (cropped) | Berlin Antikensammlung (R. Mortel) | marble | CC BY 2.0 | 2243×3271 | (b) | s2; **DE flag**; museum number **UNVERIFIED** |
| 23 | "Cleopatra VII, Marble, 40-30 BC, Vatican Museums 006" | Vatican inv. 38511 | marble | **licence conflict**: tagged PD, but the description credits "Photo: Sergey Sosnovskiy (CC BY-SA 4.0)" | 1126×1400 | (b) | **do not use**; VAT flag |
| 24 | Statue of a Ptolemaic Queen, perhaps Cleopatra VII | Met 89.2.660 | ca. 200–30 BCE, limestone, H 62.5 cm | CC0 | API | (a) | s2; keep "perhaps" |
| 25 | "Dendera Tempel 14" (Cleopatra and Caesarion, QI) | Dendera (O. Tausch) | relief | CC BY 3.0 | 2953×3942 | (b) | s2; **EG flag** |
| 26 | "Octavian's campsite memorial at Actium 01" | Nikopolis (M. Landon) | after 31 BCE | CC BY 4.0 | 4632×3059 | (b) | s2 ram sockets; **GR flag** |
| 27 | Denarius of Octavian | AIC ids 9952, 142974, 9949, 9946 | 30s–20s BCE | CC0 | API | (a) | s2; all titled "Denarius (Coin) Portraying Octavian": 1923.1250 (41 BCE), 1923.1252 (36 BCE), 1923.1251 (32–29 BCE), 1920.3046 (28 BCE) |
| 28 | Portrait head of C. Cornelius Gallus (?) | Cleveland 1966.20 | c. 30 BCE, marble | CC0 | API | (a) | s2 first prefect; keep "(?)" |
| 29 | Marble statue of a wounded Amazon | Met 32.11.4 | 1st–2nd c. CE, H 203.8 cm | CC0 | API | (a) | s2 Roman copy |
| 30 | Diadoumenos | Met 03.12.8a | 1st–2nd c. CE, H 170.8 cm | CC0 | API | (a) | alt copy |
| 31 | Wall painting: Polyphemus and Galatea (Boscotrecase) | Met 20.192.17 | last decade 1st c. BCE, H 187 cm | CC0 | API | (a) | s2 fresco |
| 32 | Boscoreale, Room H | Met 03.14.5–7 | ca. 50–40 BCE | CC0 | API | (a) | alt |
| 33 | "RomanVirgilFolio014rVergilPortrait" (Vat. lat. 3867) | Vatican Library | 5th c. CE (Commons), parchment | PD | 2300×2056 | (b) | s2 Virgil MS; **VAT flag**; about 450–500 years after Virgil |
| 34 | Sardonyx cameo portrait of Augustus | Met 42.11.30 | ca. 41–54 CE | CC0 | API | (a) | alt |

Not found: a Horace incunable page; any open-licence Sulla-period Athens object or Piraeus image.

---

## 8. CONNECTIONS

**Already printed (do not contradict):**
- **p7-c38-s1:** Pydna 168; Ptolemies end 30 BCE, "about 275 years"; Seleucids end 64/63; "Rome, Pyrrhus and Cleopatra Chapter 42"; Achaean League "refounded around 280"; Ptolemies as "Macedonian kings… pharaohs" (fits 2.27).
- **p7-c40-s1:** Syracuse 212; Polybius "about 60–70 years later" on the iron hand; "For Rome's side, see Chapter 42". Keep to one clause plus the plunder. Livy "about 190 years later". The West painting is already registered (c40s1-west-cicero-tomb).
- **p7-c39-s2:** the Caesar fire wording and *Caesar* 49.3 (tr. Perrin, 1919).
- **p7-c41-s2:** "Romans in Athens Chapter 42" (2.12–2.16).
- **p7-c41-s1 and p5-c31-s3:** Roman copies and the Doryphoros figure; do not repeat.
- **p6-c36-s1:** the sarissa diagram (same figures as Diagram 1). Ch36 says "about 150 years after Philip"; say "about 50 years after Cynoscephalae" here.
- **p6-c34-s3:** the Academy lasted until Sulla's siege of 86.
- **p1-c04-s2:** Fimbria takes Ilium in 85; Caesar and Aeneas.
- **p0-c01-s1 and p2-c11-s1:** Virgil 29–19 BCE.
- **p2-c09-s3, p2-c10-s1, p2-c09-s4, p2-c11-s1:** the god names (2.20). **p9-c01-s1** already prints the 15-pair Greek–Roman table.
- **p3-c16-s2:** Cicero probably at Sparta in 79.
- **p7-c00-opener:** Ptolemaic Egypt "lasts until 30 BCE".
- **Other spreads:** Polybius is already quoted in p6-c35-s2 and p7-c39-s1. Introduce him properly here, as a hostage.

**Hand-overs:**
- **Ch43:** Plutarch as an author; Galen; Ptolemy; Hypatia; Hadrian's Athens (the Olympieion completed); Pausanias as a traveller; the last Olympics; Constantinople.
- **Ch44:** the excavations at Corinth, the Agora and Nikopolis.
- **Ch45:** Horace's line and the long afterlife of copies.

---

## 9. SENSITIVE TOPICS

- **Mass enslavement** (Epirus 167, Corinth 146). State it plainly with the source and the gap: "Roman soldiers enslaved about 150,000 people in Epirus, Polybius reported." No jokes or loot imagery beside it. The Senate ordered it; do not blame "the Romans" as a people.
- **Killings** at Corinth and Athens. Attribute Plutarch's "blood through the gate" ("many say"). Show objects and places, not violence.
- **Suicides** (Athenians in 86, Antony, Cleopatra, Iras, Charmion). Keep it brief and factual, with no method beyond what the sources say; present the asp as uncertain. Do not romanticize. Plutarch says her image was carried in Octavian's triumph (86.3).
- **Cleopatra's ancestry and looks.** Evidence only (2.24–2.27). Take no side, name no films, and do not mention skin colour; no source gives it.
- **Children killed** (Caesarion, Antyllus): one line.
- **Hostile labels.** Dio's sneer (50.33, "a woman and an Egyptian") may only be paraphrased (Cary PD unconfirmed); label it as a hostile Roman view.

---

## 10. OPEN QUESTIONS AND UNVERIFIED ITEMS

1. Pompeion destroyed by Sulla (1.41): **do not print.**
2. First use of the English phrase "Pyrrhic victory".
3. Achaea's status 146–27: print the hedge.
4. The months of the Isthmian Games of 196 and of Corinth's fall.
5. The Flamininus stater: number surviving and issuer.
6. The Paullus denarius type number; the Achaean hemidrachm date; the Pyrrhus coin design; the reverse of Met 248031; the Berlin Cleopatra number; the Vatican photo licence; the Tower of the Winds date.
7. The Paullus triumph wagon count (2.8); Critolaus (2.10).
8. Modern views on whether the Actium escape was planned (2.33).
9. The days of Octavian's entry into Alexandria and of Cleopatra's death; Caesarion's exact age.
10. Printed pages not seen: Yonge's *Tusculans* (Gutenberg only), Roberts's Livy (Perseus only), Fairclough (seen in the 1942 reprint). McDevitte's death year not checked. Cary's death year (1955) is from reference works.
11. Polybius 6 (the maniple layout) was not opened.

---

## 11. BIBLIOGRAPHY (opened this session unless marked)

**Ancient texts**
- Plutarch, *Lives*, tr. Perrin, LacusCurtius: https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Plutarch/Lives/home.html. Greek: https://github.com/PerseusDL/canonical-greekLit
- Polybius, tr. Shuckburgh, 1889: https://archive.org/details/polybius-shuckburgh-1889 (vol. I) and https://archive.org/details/historiesofpolyb02polyuoft (vol. II). Greek: PerseusDL tlg0543.
- Strabo, tr. Jones: LacusCurtius, Strabo 7G*, 8F*, 17A2* (17 is paraphrase only).
- Velleius, tr. Shipley: LacusCurtius, Velleius_Paterculus/1*.
- Pausanias, tr. Frazer, 1898, vol. I: archive.org `pausaniassdescri01pausuoft`.
- Dio, tr. Cary: LacusCurtius, Cassius_Dio/50*, 51*, 53*.
- Horace, tr. Fairclough: archive.org `satiresepistlesa00horauoft`.
- Livy 22.10, 34.4 (Roberts), 25.40 (Moore), 45.34 (McDevitte): https://www.perseus.tufts.edu/hopper/. *Periocha* 52: https://www.thelatinlibrary.com/livy/liv.per52.shtml
- Cicero, *Tusculans*, tr. Yonge: Gutenberg #14988.
- CIL I² 626: Commons photograph (1.31).

**Modern works**
- Kallet-Marx, R. M. "Quintus Fabius Maximus and the Dyme Affair (Syll.³ 684)", *CQ* 45 (1995) 129–153.
- James, S. A. "Bridging the Gap: Local Pottery Production in Corinth 146–44 BC", *Black Sea Studies* 16.
- Rotroff, S. I. "Sulla and the Pirates", *Black Sea Studies* 16.
- Shear, T. L., Jr. "Athens: From City-State to Provincial Town", *Hesperia* 50 (1981) 356–377.
- Romano, D. G., *Hesperia* 63 (1994) 57–104 (via James); Millis, B. W., *Hesperia* 75 (2006) 397–404 (abstract).
- Murray, W. M. "Augustus's Victory Monument, 3D Modeling…", 2013 preprint.
- *Archaeology* magazine, Actium monument feature, 28 Mar 2019.
- Fachard, S. and E. M. Harris (eds.), *The Destruction of Cities in the Ancient Greek World*, Cambridge 2021 (abstracts only).
- NASA/GSFC, *Five Millennium Catalog of Lunar Eclipses*: https://eclipse.gsfc.nasa.gov/LEcat5/LE-0199--0100.html
- Berlin Münzkabinett, museum-digital 146149.
- Met, AIC and Cleveland open-access APIs (section 7). The Ch38 dossier, for the dynasty spans.

---

## Verification log

**Method.** Independent adversarial check, 13 Dec 2026. I did not write the dossier and assumed nothing in it was right. For every claim I opened the source myself:
- Plutarch in Perrin's Loeb on LacusCurtius (with Loeb page numbers), with the Greek in PerseusDL (tlg0007.019, 021, 022, 025, 028, 030, 033, 048, 055, 058) for every number inside a quotation;
- Polybius in Shuckburgh 1889 (archive.org `polybius-shuckburgh-1889`, both volumes, hOCR plus page images of pp. 242 and 537), with the PerseusDL Greek;
- Strabo 7–8 (Jones 1924, 1927), Velleius 1 (Shipley 1924) and Dio 49–53 (Cary 1917) on LacusCurtius;
- Pausanias in Frazer 1898 vol. I (archive.org hOCR) with the PerseusDL Greek;
- Horace in Fairclough's first edition (1926, `dli.ministry.02952`) and the 1942 reprint;
- Cicero's *Tusculans* in Yonge 1853 (Bohn) and 1888 (Harper);
- Livy 44.37 and *Periocha* 52 (Latin Library); Livy 22.10 and 34.4 in Roberts on Perseus;
- NASA's lunar-eclipse catalogue; James and Rotroff (*Black Sea Studies* 16), Shear 1981, Lange 2008, Murray 2013 (PDFs); ASCSA and Archaeology web reports;
- museum records through the Met, AIC and Cleveland APIs and smb.museum-digital.de; Commons file pages and wikitext;
- Pleiades JSON for every coordinate;
- the printed spreads (grep of `data-chapter="42"` and of every name and date in this chapter).
Not opened: Livy 45.34; Kallet-Marx 1995; Romano 1994; Millis 2006; Polybius book 6; Strabo 17; the Vatican and Berlin Antikensammlung records; Pliny NH 36.45.

### Tally

| Tag | Count | Claims |
|---|---|---|
| OK | 52 | 1.2, 1.3, 1.5, 1.8, 1.9, 1.10, 1.12, 1.13, 1.14, 1.15, 1.16, 1.20, 1.21, 1.22, 1.23, 1.25, 1.27, 1.29, 1.34, 1.35, 1.40, 1.42, 1.43; 2.1, 2.3, 2.4, 2.5, 2.6, 2.9, 2.10, 2.11, 2.12, 2.13, 2.14, 2.15, 2.16, 2.17, 2.21, 2.22, 2.23, 2.26, 2.27, 2.28, 2.29, 2.30, 2.31, 2.34, 2.36, 2.39, 2.41, 2.43, 2.44 |
| FIXED | 23 | 1.1, 1.7, 1.11, 1.18, 1.19, 1.24, 1.26, 1.30, 1.31, 1.36, 1.37, 1.38, 1.39; 2.7, 2.8, 2.20, 2.25, 2.32, 2.33, 2.35, 2.37, 2.40, 2.42 |
| HEDGE | 11 | 1.4, 1.6, 1.17, 1.28, 1.32, 1.33; 2.2, 2.18, 2.19, 2.24, 2.38 |
| CUT | 1 | 1.41 |

Total 87 (spread 1: 23 OK, 13 FIXED, 6 HEDGE, 1 CUT; spread 2: 29 OK, 10 FIXED, 5 HEDGE, 0 CUT). Minor wording or locus changes inside OK claims (1.3, 1.14, 1.23) are listed under Corrections.

### Corrections

| # | Claim | Before | After | Source checked |
|---|---|---|---|---|
| 1 | 1.26 | Romans "entered" on "the second day"; "third day" is only Shuckburgh's | Pausanias's own Greek says "on the third day" (τρίτῃ ἡμέρᾳ); Frazer renders "on the second day after the battle he stormed the city and set it on fire"; "Most of the people found in it were massacred" | Paus. 7.16.7–8, Frazer I p. 351; Greek |
| 2 | 1.30 | Cicero met "Corinthians" at Corinth, 79; tr. Yonge 1877, Gutenberg | He met Corinthians "in the Peloponnesus" "when a young man"; date inferred; tr. C. D. Yonge, 1853 | Yonge 1853 Bohn; 1888 Harper p. 114 |
| 3 | header, 2.33, 2.35, 2.37, 2.40 | Cary 1878–1955, PD; Dio quoted | Cary's death year unconfirmed (LoC "1879-"); Dio paraphrase only | LoC, Wikidata, Wikipedia |
| 4 | 2.32 | Antony "burned all the Egyptian ships except sixty" (quoted) | Perrin mistranslates: he burned the other ships, keeping sixty Egyptian ones; paraphrase | *Ant.* 64.1 Greek |
| 5 | 1.19 | Livy gives the eclipse date "pridie nonas Septembres" | The eclipse was the night before that day; the battle was "pridie nonas" (Roman) | Livy 44.37; NASA −0167 Jun 21 |
| 6 | 1.1 | Advance force of 20 elephants, 25,500 men | Advance force: Cineas with 3,000; the 20 elephants etc. came with Pyrrhus | *Pyrrh.* 15.1, Greek |
| 7 | 1.24 | "someone will give this same order" | "someone else will give" (ἄλλος) | Polyb. 38.21 Greek |
| 8 | 1.11 | consul in 197, about 32; early summer | proconsul in 197, about 31; season not stated | *Flam.* 2.2; Polyb. p. 242; Berlin record |
| 9 | 1.7 | *Pyrrh.* 26.1 | 26.2, p. 431 | LacusCurtius |
| 10 | 1.36 | *Sulla* 13.4, p. 367 | p. 369 | LacusCurtius |
| 11 | 1.37 | Fell at midnight on the Kalends of March, 14.1–6 | Midnight 14.3; "Calends of March" from his Memoirs, 14.6; Roman date | *Sulla* 14 |
| 12 | 1.38 | p. 369 | p. 371 | LacusCurtius |
| 13 | 1.39 | p. 371 | p. 373 | LacusCurtius |
| 14 | 2.40 | "no one knows" at 86.3, p. 331 | 86.2, p. 329 | LacusCurtius |
| 15 | 2.7 | *Periocha* "nihil … domum suam" | "nec quicquam … in domum eius peruenit" | Latin Library |
| 16 | 2.8 | UNVERIFIED | Three days; "two hundred and fifty chariots" | *Aem.* 32.2–4, p. 441 |
| 17 | 2.20 | Match p2-c09-s3; Hades "Not on any list" | p9-c01-s1 already prints 15 pairs incl. Hades–Pluto | spreads grep |
| 18 | 2.25 | Philotas "a doctor in Alexandria" | "the physician of Amphissa", studying in Alexandria | *Ant.* 28.2 |
| 19 | 1.31 / image 10 | Mummius photo PD | CC BY 4.0, Marie-Lan Nguyen | Commons wikitext |
| 20 | image 18 | Ludovisi Cicero, "a later copy" | Rejected: "an unknown intellectual" | Cleveland API |
| 21 | image 23 | Vatican Cleopatra, PD | Licence conflict (description credits a CC BY-SA photographer): do not use | Commons |
| 22 | 1.18 | berlin.museum-digital.de/object/146149 | smb.museum-digital.de/object/146149 | museum-digital |
| 23 | 1.3 | 300 stades | "three hundred furlongs" (Perrin) | *Pyrrh.* 17.5 |
| 24 | 1.4 | Dionysius "over 15,000 on both sides" (total) | ἑκατέρων: on each side | Greek 21.9 |
| 25 | 2.42 | Caesarion "about 17" as Plutarch's | modern figure | *Ant.* 81–82 |
| 26 | Diagram 2 | lines 8 stades apart (attested) | removed (not re-checked); gulf mouth "slightly more than four stadia" added | Strabo 7.7.6 |

### Cuts

- 1.41 Sulla destroyed the Pompeion: no source found.
- 2.18 Virgil's death at Brundisium "aged 50": not checked; removed from the claim.
- From printable text: Shuckburgh's "with my own eyes", "third day" summary and "September, B.C. 146"; Plutarch's "coquette"; every Dio quotation; Perrin's 64.1 sentence; the "Cicero met Corinthians at Corinth" line; the Ludovisi bust; the Vatican Cleopatra photo; the scholars' names in 1.33.

### Residual risks

- Livy (Roberts) quotations in 2.2 and 2.19 were matched only against the Perseus transcription; no printed page seen.
- Cary's death year: if a reliable source shows he died before 1956, Dio's quotations could be restored (the Loeb volumes are 1917).
- The Corinth "interim" community rests on James 2014 and ASCSA 2018; Millis's caution about undated houses (abstract) was not read in full.
- Achaea 146–27: the scholarly positions come from Kallet-Marx, not opened.
- Flamininus stater: legend T QVINCTI not seen in the record text; survivor count unknown.
- Paullus denarius type (RRC 415/1) and the Achaean hemidrachm date (uploader's) not confirmed.
- The Berlin and Vatican Cleopatra heads: museum records not opened.
- Exact days of Octavian's entry to Alexandria and of Cleopatra's death: not known from the sources opened.

### Coordinates

All re-fetched from Pleiades (reprPoint), 13 Dec 2026; all match the dossier.

| Place | Pleiades ID | Lat, lon | Note |
|---|---|---|---|
| Roma | 423025 | 41.89, 12.49 | |
| Tarentum | 442810 | 40.47, 17.23 | |
| Heraclea | 452333 | 40.22, 16.67 | battle "between Pandosia and Heracleia" |
| Pandosia | 442709 | 40.24, 16.56 | |
| Ausculum | 442487 | 41.21, 15.56 | battlefield near the town |
| Beneventum | 432721 | 41.13, 14.78 | |
| Brundisium | 442509 | 40.64, 17.94 | |
| Syracusae | 462503 | 37.07, 15.28 | |
| Carthago | 314921 | 36.85, 10.32 | |
| Passaron | 531042 | 39.73, 20.75 | |
| Pella | 491687 | 40.75, 22.52 | |
| Cynoscephalae | 540719 | 39.25, 22.75 | hills; approximate |
| Temple of Poseidon, Isthmia | 107524051 | 37.92, 22.99 | |
| Pydna | 491703 | 40.40, 22.61 | the city; battle "near" |
| Corinthus | 570182 | 37.91, 22.88 | |
| Athenae | 579885 | 37.97, 23.72 | |
| Peiraieus | 580062 | 37.94, 23.64 | |
| Pergamum | 550812 | 39.13, 27.18 | |
| Rhodos | 590030 | 36.44, 28.23 | |
| Actium | 530772 | 38.92, 20.75 | the cape; Antony's camp reconstructed |
| Ambracius Sinus | 530795 | 38.97, 20.97 | |
| Nicopolis | 531013 | 39.02, 20.74 | |
| Actium Victory Monument | 495850428 | 39.03, 20.74 | |
| Alexandria | 727070 | 31.20, 29.91 | |
| Antiochia | 658381 | 36.22, 36.18 | |

### Safe for the map (Map 1, Rome comes east)

| Item | Status |
|---|---|
| All 20 labels and coordinates in section 3, plus Pandosia and Brundisium | attested places; coordinates verified |
| Battle dates 280, 279, 275, 197, 168, 146, 86, 31 | modern dates (BCE), standard |
| Pyrrhus's route Epirus → Tarentum → back | attested in outline; draw as a plain arrow |
| Roman army arrows to Greece | schematic; no routes are attested |
| Cynoscephalae point | approximate |
| Cleopatra's Egypt, 30 | attested |
| No modern borders; no province boundaries before 27 BCE | required (Achaea's status is disputed) |

### Safe for the diagram (Diagram 1, legion against phalanx)

| Item | Status |
|---|---|
| 16 deep; 3 ft per phalangite; sarissa 16 cubits in design, 14 in practice; 4 behind, 10 projecting; 5 points per front man at 2-cubit steps; ranks after the fifth slant pikes | attested (Polybius 18.29–30, tr. Shuckburgh, 1889); matches Ch36 |
| A Roman needs 3 ft plus 3 ft clear; faces 2 phalangites and 10 points | attested (18.30); do not write "square feet" |
| Phalanx needs level clear ground; 20 stades rare | attested (18.31) |
| Roman maniple layout, three lines | reconstructed; Polybius 6 not opened. Draw "Roman units in lines with gaps" |
| Caption | "Schematic only; after Polybius, about 50 years after Cynoscephalae." |

### Safe for the plan (Diagram 2, Actium)

| Item | Status |
|---|---|
| Gulf mouth, "slightly more than four stadia" wide | attested (Strabo 7.7.6) |
| Actium cape (south), Nicopolis on the north shore, monument above it | attested places |
| Antony: Publicola right, Coelius left, M. Octavius and M. Insteius centre | attested (*Ant.* 65.1) |
| Octavian: Agrippa left, Octavian right | attested (*Ant.* 65.1) |
| Cleopatra's 60 ships behind the line, then breaking out toward the Peloponnese | attested (*Ant.* 66.3) |
| Ship positions, line widths, wind | reconstructed |
| Caption | "Schematic only; no published plan was opened." |

### Safe for the family tree

| Item | Status |
|---|---|
| Ptolemy XII → Cleopatra VII; mother "not known" | attested father; mother not securely known |
| Caesarion, "said to be" Caesar's son | *Ant.* 81.2 |
| Alexander Helios and Cleopatra Selene, twins, by Antony | *Ant.* 36.3 Greek; Dio 49.32.4 |
| Ptolemy Philadelphus, by Antony | Dio 49.32.4; *Ant.* 54.4 |
| Selene married Juba | *Ant.* 87.1 |
| Antyllus (Antony's son by Fulvia) | optional; killed (*Ant.* 81.1) |
| Earlier generations | do not draw |

### Already printed

- p7-c38-s1: Pydna 168 ends the Antigonids; Ptolemies end 30 BCE "after about 275 years"; Seleucids end 64/63; "Rome, Pyrrhus and Cleopatra Chapter 42"; Achaean League "refounded around 280".
- p7-c40-s1: Syracuse 212; Polybius "about 60–70 years later" (tr. Shuckburgh, 1889); "For Rome's side, see Chapter 42"; Livy "about 190 years later" (tr. Spillan & Edmonds, 1849); Cicero's tomb find, 75 BCE (tr. Yonge, 1877); West painting registered.
- p7-c41-s2: "Romans in Athens Chapter 42"; Cicero quote tr. C. D. Yonge, 1853.
- p7-c41-s3: "Next, Rome conquers the Greeks, and Greece conquers Rome Chapter 42".
- p7-c99-timeline: 212 Syracuse; 168 Pydna; 133 Pergamon; 48 Alexandria fire; 64/63 Seleucids end; 30 Ptolemies end ("Chapter 42"); "Rome's shadow" band.
- p7-c39-s2: the 48 BCE fire wording; *Caesar* 49.3 tr. Perrin, 1919.
- p7-c41-s1: Hellenistic age 323–31 BCE; Laocoön 40–30 BCE.
- p7-c00-opener: Ptolemaic Egypt lasts until 30 BCE.
- p6-c34-s3: the Academy lasted until Sulla's siege, 86.
- p6-c36-s1: sarissa diagram, same figures.
- p3-c16-s2/s3: Cicero at Sparta c. 79.
- p1-c04-s2: Fimbria sacks Ilium, 85; Caesar's descent from Aeneas's son.
- p0-c01-s1, p2-c11-s1: Virgil 29–19 BCE.
- p2-c09-s3 (13 pairs), p9-c01-s1 (15 pairs incl. Hades–Pluto), p2-c10-s1, p2-c09-s4, p2-c11-s1: god names.
- p6-c00-opener, p6-c35-s2, p6-c99: Polybius on the Gauls; p3-c14-s2: Magna Graecia in Polybius; p7-c39-s1: Polybius on Alexandria.
Nothing in the safe list below contradicts these.

### Hand-overs

- Ch43: Plutarch and Pausanias as authors; Hadrian's Athens; Galen, Ptolemy, Hypatia.
- Ch44: excavations at Corinth (the "interim" debate), the Agora (Sullan deposits), Nikopolis (ram sockets).
- Ch45: Horace's line; Roman copies' afterlife.

### Mythbusters

- **Spread 1: "After 146 Corinth stood completely empty until Caesar."** Tested against "a standard scholarly reading is not a myth": this *was* the long-held scholarly view (ASCSA 2018: "it has long been believed that the city was abandoned"), so present it as an old view revised by new digs, not as a silly error. The excavators now find "a small, but permanent, interim period community" and local pottery made again "within a generation" (James 2014). Safe line: "Corinth was destroyed as a city, but people still lived and worked on the site." Do not use Cicero's Corinthians as evidence.
- **Spread 2: "Cleopatra won by beauty alone."** Not a scholarly reading but a popular image, and the main ancient source contradicts it: Plutarch says her beauty was "not altogether incomparable" and that her conversation and languages won people. Name no films; judge no looks.
- Not a myth: "Actium was a ramming battle". Plutarch says the ships did not ram, but the ram sockets show rams mattered; print as "Plutarch says".

### Safe-to-print summary

**SPREAD 1 — Rome arrives**

1. Pyrrhus, king of the Molossians in Epirus, crossed to Italy in 280 BCE to help Tarentum against Rome. Plutarch says his adviser Cineas went ahead with 3,000 soldiers, and Pyrrhus followed with 20 elephants, 3,000 horse, 20,000 foot, 2,000 archers and 500 slingers; a north wind scattered his fleet. He was about 38.
2. At Heraclea, camped between Pandosia and Heraclea with the Romans across the river Siris, Pyrrhus said: "The discipline of these Barbarians is not barbarous; but the result will show us what it amounts to." (Plutarch, *Pyrrhus* 16.5, tr. Perrin, 1920.)
3. Losses at Heraclea differ: Dionysius says nearly 15,000 Romans and 13,000 of Pyrrhus's men; Hieronymus, who lived at the time, says 7,000 and fewer than 4,000. Pyrrhus came "within three hundred furlongs" of Rome (tr. Perrin, 1920).
4. After Ausculum (279), "we are told that Pyrrhus said to one who was congratulating him on his victory, 'If we are victorious in one more battle with the Romans, we shall be utterly ruined.'" (*Pyrrhus* 21.9, tr. Perrin, 1920.) The phrase "Pyrrhic victory" is modern, not Plutarch's.
5. A story: Pyrrhus hid an elephant behind a hanging to scare the Roman envoy Fabricius, who said, "Your gold made no impression on me yesterday, neither does your beast to-day." (*Pyrrhus* 20.3, tr. Perrin, 1920.)
6. At Beneventum (275) javelins turned the elephants back, and Pyrrhus went home with "eight thousand foot and five hundred horse" (*Pyrrhus* 26.2, tr. Perrin, 1920).
7. Polybius says Pyrrhus's battles against Rome were "somehow or another always indecisive" (18.28, tr. Shuckburgh, 1889).
8. Pyrrhus died fighting in Argos in 272, when a woman on a roof threw a tile that struck him below the helmet (Plutarch).
9. In one clause: Rome took Syracuse in 212 (Chapter 40).
10. At Cynoscephalae in Thessaly (197), in mist, Flamininus beat Philip V of Macedon. Flamininus had been made consul "not yet thirty years old" (Plutarch); he was about 31.
11. Polybius: "the Romans lost seven hundred men; the Macedonians eight thousand killed, and not less than five thousand taken prisoners" (18.27, tr. Shuckburgh, 1889). The Macedonians held their pikes upright to surrender.
12. Why the legion won (Diagram 1): the phalanx was 16 deep with pikes of 14 cubits, 10 projecting, so five pike-points stood in front of each man in the front rank; but it needed level, clear ground, and it was "exceedingly rare to find a piece of country of twenty stades" like that (Polybius 18.31, tr. Shuckburgh, 1889).
13. At the Isthmian Games of 196 a herald declared eight peoples "free, without garrison, or tribute, in full enjoyment of the laws of their respective countries" (Polybius 18.46, tr. Shuckburgh, 1889). The crowd "nearly crushed him to death".
14. A story Plutarch tells, about 300 years later: the shout was so loud that ravens flying over fell into the stadium.
15. The catch: Polybius says Flamininus kept Acrocorinth, Chalcis and Demetrias, the forts Philip called "the shackles of Greece"; Plutarch says he got them freed too. The two writers disagree.
16. A gold coin shows Flamininus's head. The Berlin coin cabinet calls it "the first nameable portrait of a Roman general" (its German: "das erste benennbare Porträt eines römischen Feldherrn").
17. Lucius Aemilius Paullus, "about sixty years of age" (tr. Perrin, 1918), beat Perseus, the last king of Macedon, at Pydna in 168, ending the Antigonid kingdom. A total eclipse of the Moon came the night before; Livy says Gaius Sulpicius Gallus predicted it. Astronomers date that eclipse to the evening of 21 June 168 BCE, so the battle was about 22 June in our seasons, though the Roman calendar of the time called it early September.
18. In 167, on the Senate's orders, Paullus's army sacked Epirus: "in a single hour a hundred and fifty thousand persons were made slaves, and seventy cities were sacked" (Plutarch, *Aemilius* 29.4, tr. Perrin, 1918). Strabo gives the same figures from Polybius.
19. Rome took over a thousand leading Achaeans as hostages; in the seventeenth year, 300 or fewer came home (Pausanias, tr. Frazer, 1898).
20. One hostage was Polybius. A loan of books began his friendship with Scipio Aemilianus, then "only just eighteen" (tr. Shuckburgh, 1889).
21. Polybius asked how "almost the whole inhabited world was conquered and brought under the dominion of the single city of Rome, and that too within a period of not quite fifty-three years" (1.1, tr. Shuckburgh, 1889).
22. At burning Carthage (146), Scipio told Polybius, in a literal translation: "It is a fine thing; but somehow I fear and foresee that one day someone else will give this same order about our own country."
23. In the same year the consul Lucius Mummius took Corinth. A late summary of Livy says he destroyed it by decree of the Senate, because Roman envoys had been mistreated there (literal translation).
24. Pausanias, about 310 years later: most Corinthians fled at nightfall; soon after the battle Mummius stormed the city and set it on fire. "Most of the people found in it were massacred by the Romans, and Mummius sold the women and children" (tr. Frazer, 1898).
25. Polybius was there. Strabo reports: "he says that he was present and saw paintings that had been flung to the ground and saw the soldiers playing dice on these" (tr. Jones, 1927).
26. Velleius: "Lucius Mummius destroyed Corinth to her very foundations"; he warned the shippers that "if they lost them, they would have to replace them by new ones" (tr. Shipley, 1924).
27. Cicero, recalling his youth: "I myself was more concerned at the ruined walls of Corinth, than the Corinthians themselves were" (*Tusculans* 3.22.53, tr. C. D. Yonge, 1853; the 1853 printing has the comma).
28. Mummius's own inscription, the only words from the time: "Under his leadership, auspices and command Achaia was captured and Corinth destroyed" (literal translation).
29. Corinth was destroyed as a city, but people still lived and worked on the site: excavators find a small, permanent community and pottery made there again within a generation. Julius Caesar refounded it as a Roman colony.
30. Rome ruled Greece from 146; it was the province of Achaea at the latest by 27 BCE.
31. In 87–86 Athens sided with Mithridates of Pontus. Sulla besieged it, used "ten thousand pairs of mules" (tr. Perrin, 1916) for his siege engines, and cut down the trees of the Academy and the Lyceum.
32. In the starving city wheat cost 1,000 drachmas a medimnus (Perrin: "a bushel").
33. To envoys who praised Athens' past, Sulla said: "Be off, my dear Sirs, and take these speeches with you; for I was not sent to Athens by the Romans to learn its history, but to subdue its rebels." (*Sulla* 13.4, tr. Perrin, 1916.)
34. Sulla's men broke in at midnight; his memoirs dated it to the Kalends of March, 86 (a Roman date). "Many say" the blood flowed through the Dipylon gate. Then "he forgave a few for the sake of many, the living for the sake of the dead" (*Sulla* 14.5, tr. Perrin, 1916).
35. Sulla "burnt most of" the Piraeus, "including the arsenal of Philo" (tr. Perrin, 1916). He did not burn Athens, but let his men plunder it; archaeologists find the debris in Agora wells, and recovery was "slow and painful" (Shear 1981).
36. Timeline only: 133 Pergamon left to Rome; 64/63 the Seleucids end; 30 Egypt.

Count: 36 points.

**SPREAD 2 — "Captive Greece took her captor captive"**

1. Horace: "Greece, the captive, made her savage victor captive, and brought the arts into rustic Latium." (*Epistles* 2.1.156, tr. Fairclough, 1926.)
2. Livy, about 180 years later, gave Cato a speech (195): "I dread the prospect of these things taking us captive rather than we them." (Livy 34.4.3, tr. Roberts, 1912.)
3. Marcellus brought Syracuse's statues to Rome (211); before this, says Plutarch, Rome "neither had nor knew about" such works. Marcellus boasted he had "taught the ignorant Romans to admire" them (tr. Perrin, 1917).
4. Fabius left Tarentum's statues: "Let us leave these gods in their anger for the Tarentines." (*Marcellus* 21.4, tr. Perrin, 1917.)
5. Polybius called taking art "wrong then, and wrong now"; Rome should be adorned "not with pictures and statues, but with dignity of character and greatness of soul" (tr. Shuckburgh, 1889).
6. Paullus's triumph lasted three days; on the first, statues and paintings rode on 250 wagons (Plutarch).
7. Mummius gave statues away; nothing, says a summary of Livy, reached his own house.
8. Cato taught his son himself, though he owned a slave schoolteacher, Chilo (Plutarch). Many teachers at Rome were enslaved or freed Greeks.
9. In 155 Athens sent philosophers to Rome to get a fine of 500 talents cut. Young Romans flocked to Carneades, and Cato feared "a reputation based on mere words" (tr. Perrin, 1914).
10. Cato said "Rome would lose her empire when she had become infected with Greek letters"; Plutarch answers that "time has certainly shown the emptiness of this ill-boding speech" (tr. Perrin, 1914).
11. Young Cicero studied philosophy in Athens and oratory on Rhodes (about 79–77).
12. His Rhodian teacher, hearing him declaim in Greek, said: "Greece I pity for her sad fortune" (*Cicero* 4.7, tr. Perrin, 1919).
13. Horace, as a young man in Athens: "Kindly Athens added somewhat more training…to hunt for truth in the groves of Academe." (*Epistles* 2.2, tr. Fairclough, 1926.)
14. Cicero's son Marcus studied at Athens with the philosopher Cratippus.
15. Caesar and Augustus paid for a new Roman market in Athens; its gate to Athena Archegetis was dedicated in the last decade BCE.
16. Virgil's *Aeneid* (29–19 BCE) made Rome the heir of Troy, with an *Odyssey*-like voyage and an *Iliad*-like war.
17. In 217 Rome feasted twelve gods on six couches: Jupiter and Juno, Neptune and Minerva, Mars and Venus, Apollo and Diana, Vulcan and Vesta, Mercury and Ceres (Livy 22.10, tr. Roberts, 1912). Many match the Greek Twelve.
18. Gods with two names: use the table already printed in p9-c01-s1.
19. Many "Greek statues" in museums are Roman marble copies of lost Greek bronzes, such as the Met's wounded Amazon (1st–2nd century CE).
20. Villas near Pompeii were painted with Greek myths, like Polyphemus and Galatea from Boscotrecase.
21. Greek stayed the everyday language of the eastern Roman world; the New Testament was written in this common Greek.
22. Cleopatra VII was the last Ptolemaic ruler. Her father was Ptolemy XII; ancient writers do not tell us for certain who her mother was. She died "forty years of age save one" (tr. Perrin, 1920).
23. Plutarch: "her beauty, as we are told, was in itself not altogether incomparable, nor such as to strike those who saw her; but converse with her had an irresistible charm" (*Antony* 27.2, tr. Perrin, 1920).
24. She spoke many languages, "although the kings of Egypt before her had not even made an effort to learn the native language" (*Antony* 27.4, tr. Perrin, 1920).
25. Two kinds of image survive: Greek-style coins and marble heads, and Egyptian-style reliefs showing her as pharaoh. A statue in the Met is "perhaps" her.
26. She reached Caesar in Alexandria (48) hidden in "a bed-sack" (tr. Perrin, 1919), not a carpet. Her son Caesarion "was said to be" Caesar's.
27. In 32 Rome voted "to wage war against Cleopatra" (tr. Perrin, 1920).
28. At Actium Antony had "no fewer than five hundred fighting ships"; Octavian had 250 (Plutarch).
29. Before the battle Antony burned the ships he could not man, kept sixty Egyptian ships and the best of the rest, and made the masters take the sails aboard.
30. Most modern historians, following a study of 1899, think the breakout to Egypt was planned; a few think Plutarch's story of a flight should be trusted.
31. Plutarch: the ships "did not ram or crush one another at all"; it was "like a land battle; or, to speak more truly, like the storming of a walled town" (*Antony* 66.2, tr. Perrin, 1920). Cleopatra's 60 ships broke out toward the Peloponnese; Antony followed.
32. Dio gives the date as 2 September 31 BCE.
33. "There were not more than five thousand dead, but three hundred ships were captured, as Caesar himself has written." (*Antony* 68.1, tr. Perrin, 1920.)
34. A story: before the battle Octavian met a man called Prosper driving a donkey called Victor, and later set up bronze figures of both.
35. At his camp site Octavian built a monument studded with the captured rams; the sockets in its wall show rams of many sizes, some huge (Murray).
36. Plutarch's great-grandfather was forced to carry grain to Antony's fleet.
37. In Alexandria (30), after a false report of Cleopatra's death, Antony died of his own sword, "not ignobly conquered, a Roman by a Roman" (tr. Perrin, 1920).
38. How Cleopatra died is uncertain. Plutarch: "But the truth of the matter no one knows" (*Antony* 86.2, tr. Perrin, 1920). Dio also says no one knew.
39. Caesarion was killed. Antony's children by Cleopatra, the twins Alexander Helios and Cleopatra Selene and their brother Ptolemy, were raised by Octavia; Selene married King Juba. Egypt became a Roman province.
40. Who tells the story? Plutarch, a Greek, about 140 years later; Dio, a Roman senator, about 250 years later. No account from her side survives.

Count: 40 points (spread 1: 36; spread 2: 40; total 76).

Cross-check: each point was compared with the Corrections, Cuts and Residual risks above; none quotes Dio, Shuckburgh's "with my own eyes", Perrin's 64.1, Strabo 17, Livy 25.40, or the cut 1.41 and 2.18 details.

### Do not print

- Any Dio quotation (Cary's PD status unconfirmed), including "a woman and an Egyptian" and "on the second of September".
- Shuckburgh's "I saw with my own eyes", his "third day" summary and "September, B.C. 146".
- Perrin's "burned all the Egyptian ships except sixty".
- "Cicero met Corinthians at Corinth"; "Corinth stood completely empty".
- Sulla destroyed the Pompeion.
- Virgil died at Brundisium "aged 50" (unchecked).
- Plutarch's "bold coquette".
- Exact days of Cleopatra's death and of Octavian's entry to Alexandria.
- The scholars' names for Achaea's status.
- Pausanias's Olympiad; the soldiers' shares of Epirus loot.
- Livy 25.40 (Moore 1940) and Strabo 17 (Jones 1932) as quotations.
- The Ludovisi "Cicero" bust; the Vatican Cleopatra photo.

### Verified images

| # | Object, museum's own wording | Record | Status | Licence as displayed | Pixels | Caption facts | Flag/use |
|---|---|---|---|---|---|---|---|
| 1 | "Tétradrachme, Argent, Incertain, Épire, Pyrrhus" | BnF btv1b8573326f (Commons) | confirmed (Commons) | PD (BnF) | 2956² | god in oak wreath; seated goddess; ΒΑΣΙΛΕΩΣ ΠΥΡΡΟΥ | s1; not his portrait |
| 2 | Flamininus stater, "London BM 1954-1009-1" | Commons (ArchaiOptix) | Commons only | CC BY-SA 4.0 | 1963² | "ca. 197/196 (or 191) BC" | s1; UK-BM |
| 3 | "Statère, or, Chalcis, Eubée, Flamininus" | BnF btv1b10303714c | Commons only | PD | 2072×2064 | gold | s1 alt |
| new | Gold stater, head of T. Quinctius Flamininus / Nike | smb.museum-digital 146149, Berlin 18201660 | confirmed (museum) | Public Domain Mark | not checked | 8.53 g, 20 mm | s1 hero; DE |
| 4 | Philip V tetradrachm | Berlin MK (Commons, ArchaiOptix) | Commons only | CC BY-SA 4.0 | 3103² | "ca. 211–197 BC" | s1; DE |
| 5 | "Didrachm: Head of Philip V (obverse); Club (reverse)" | Cleveland 1917.985 | confirmed | CC0 | 3400×1680 | 220–179 BCE; 2.5 cm | s1 |
| 6 | "Silver tetradrachm of Perseus" | Met 67.265.31 (255259) | confirmed | Public Domain | API | ca. 178–168 BCE; 16.74 g | s1 |
| 7 | "Denarius of L. Aemilius Lepidus Paullus" | Commons (FedericoMorando) | Commons only | CC0 | 4500×2250 | trophy, Paullus, three captives; RRC unverified | s1 |
| 8 | "Pydna relief" | Commons (C. Whiting) | Commons only | CC BY-SA 4.0 | 4912×3264 | Delphi, after 168 | s1; GR |
| 9 | "Aemilius Paulus inscription" | Commons (C. Whiting) | Commons only | CC BY-SA 4.0 | 4912×3264 | Delphi | s1 alt; GR |
| 10 | "Inscription Lucius Mummius Pio-Clementino inv1158" | Commons (M.-L. Nguyen) | Commons only | **CC BY 4.0** | 5500×4400 | c. 145; travertine; 57×61×14.5 cm | s1; VAT |
| 11 | "Korinth BW 2017-10-10 10-50-32" | Commons (B. Werner) | Commons only | CC BY-SA 3.0 | 8400×5850 | Temple of Apollo, Ancient Corinth | s1; GR |
| 12 | "AR hemidrachm of Achaean league" | Commons (J. Sysel) | Commons only | CC BY-SA 3.0 | 4600×2300 | Dyme, "around 86 BC" (uploader); 2.20 g | s1; date unverified |
| 13 | "Tetradrachm (Coin) Depicting the Goddess Athena" | AIC 1923.1131 | confirmed | Public Domain | 3000×1601 | about 163 BCE; 3 cm | s1 |
| 14 | "Gate of Athena Archegetis, Athens, 20240531 0940 9452" | Commons (J. Hałun) | Commons only | CC BY 4.0 | 3784×5670 | Roman Agora gate | s2; GR |
| 15 | "Tower of the Winds, Roman Agora, Athens, Greece" | Commons (Jebulon) | Commons only | CC0 | 3885×5827 | date unverified | s2; GR |
| 16 | "MANNapoli 124545 plato's academy mosaic" | Commons (Jebulon) | Commons only | PD | 2392×2441 | "1st century BCE from Pompeii" (description; date field says 1st c. CE) | s2; IT; date conflict |
| 17 | "M. Tullius Cicero, Capitoline Museum, Rome" | Commons (Wilfredor) | Commons only | CC0 | 4651×4531 | "Half of 1st century AD" | s2; IT |
| 18 | "Bust of the Ludovisi Cicero" | Cleveland 1916.1004 | **failed** | CC0 | — | "an unknown intellectual" | reject |
| 19 | "Tetradrachm (Coin) Portraying Queen Cleopatra VII" | AIC 2008.173 | confirmed | Public Domain | 3000×1623 | 37–33 BCE; issued by Mark Antony; Syria; 15.22 g | s2 hero |
| 20 | "Denarius (Coin) Portraying Mark Antony and Queen Cleopatra VII" | AIC 1922.4855 | confirmed | Public Domain | 3000×1403 | 37–33 BCE; 1.9 cm | s2 |
| 21 | "Silver denarius of Marcus Antonius" | Met 08.170.69 (248031) | confirmed | Public Domain | API | 32–31 BCE; reverse eagle between standards | s2 |
| 22 | "Cleopatra VII, 40-30 BCE; Altes Museum, Berlin (1) … (cropped)" | Commons (R. Mortel) | Commons only | CC BY 2.0 | 2243×3271 | museum number unverified | s2; DE |
| 23 | "Cleopatra VII, Marble, 40-30 BC, Vatican Museums 006" | Commons | **failed** (licence conflict) | PD claimed; description credits CC BY-SA 4.0 photographer | 1126×1400 | inv. 38511 | do not use |
| 24 | "Statue of a Ptolemaic Queen, perhaps Cleopatra VII" | Met 89.2.660 (547702) | confirmed | Public Domain | API | ca. 200–30 BCE; limestone; 62.5 cm | s2 |
| 25 | "Dendera Tempel 14" | Commons (O. Tausch) | Commons only | CC BY 3.0 | 2953×3942 | Cleopatra VII and Caesarion relief | s2; EG |
| 26 | "Octavian's campsite memorial at Actium 01" | Commons (M. Landon) | Commons only | CC BY 4.0 | 4632×3059 | terrace wall "with cuttings for rostra" (1990 photo) | s2; GR |
| 27 | "Denarius (Coin) Portraying Octavian" ×4 | AIC 1923.1250, 1923.1252, 1923.1251, 1920.3046 | confirmed | Public Domain | 3000 wide | 41, 36, 32–29, 28 BCE | s2 |
| 28 | "Portrait Head of C. Cornelius Gallus (?)" | Cleveland 1966.20 | confirmed | CC0 | 2440×3400 | c. 30 BCE; marble; 39 cm | s2; keep "(?)" |
| 29 | "Marble statue of a wounded Amazon" | Met 32.11.4 | confirmed | Public Domain | API | 1st–2nd c. CE; 203.84 cm | s2 |
| 30 | "Marble statue of the Diadoumenos…" | Met 03.12.8a | confirmed | Public Domain | API | 1st–2nd c. CE; 170.8 cm | alt |
| 31 | "Wall painting: Polyphemus and Galatea in a landscape…" | Met 20.192.17 | confirmed | Public Domain | API | last decade 1st c. BCE | s2 |
| 32 | "Wall painting from Room H of the Villa of P. Fannius Synistor at Boscoreale" | Met 03.14.5–7 | confirmed | Public Domain | API | ca. 50–40 BCE | alt |
| 33 | "RomanVirgilFolio014rVergilPortrait" | Commons (Vat. lat. 3867) | Commons only | PD | 2300×2056 | Vergilius Romanus, 5th c. CE | s2; VAT |
| 34 | "Sardonyx cameo portrait of the Emperor Augustus" | Met 42.11.30 | confirmed | Public Domain | API | ca. 41–54 CE | alt |

Totals: 35 candidates. Museum record confirmed: 15 (5, 6, 13, 19, 20, 21, 24, 27, 28, 29, 30, 31, 32, 34, Berlin stater). Commons only, licence and size checked: 18. Failed: 2 (18 rejected; 23 licence conflict). None is in the image registry; I added none.

### Open questions remaining

1. Earnest Cary's death year (decides whether Dio can be quoted).
2. Printed pages of Roberts's Livy (1912).
3. Kallet-Marx on Achaea's status; Millis on the "interim" houses.
4. Flamininus stater legend and survivor count; Paullus denarius RRC number; Achaean hemidrachm date.
5. Berlin and Vatican Cleopatra heads: museum records; Tower of the Winds date; Plato mosaic date (Commons fields disagree).
6. Days of Octavian's entry to Alexandria and of Cleopatra's death.
7. First English use of "Pyrrhic victory".
8. Polybius 6 (maniple layout); Livy 45.34 (McDevitte).
9. Critolaus as third envoy (155).
