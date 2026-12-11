# Research dossier: Chapter 9, From Chaos to Olympus (4 spreads)

Researcher: first-pass deep research, 11 Dec 2026. Brief (PLAN.md line 98): "Hesiod's creation story, Titans and the war for heaven, Prometheus and Pandora; the twelve Olympians as a gallery; a divine family tree."

Format: **claim** — source (URL + locus) — confidence — note.

## How the texts were checked (read this first)

- **Hesiod (Greek).** Every Theogony (Th.) and Works and Days (W&D) line number was checked in the Perseus TEI Greek: `tlg0020.tlg001.perseus-grc2` (Theogony) and `tlg0020.tlg002.perseus-grc2` (W&D). They come from the PerseusDL `canonical-greekLit` repository (https://github.com/PerseusDL/canonical-greekLit/tree/master/data/tlg0020). A reader URL takes this form: https://scaife.perseus.org/reader/urn:cts:greekLit:tlg0020.tlg001.perseus-grc2:116-122/
  - The Greek files have **1022 lines** (Th.) and **828 lines** (W&D).
- **Hesiod (English). WARNING.** The Perseus English file of Evelyn-White (`perseus-eng2`) is a **modernised** text: "In truth at first Chaos came to be…", "you", "bore". The 1914 print reads "Verily at the first Chaos came to be…", "ye", "bare".
  - Every Hesiod and Homeric Hymn quotation below is therefore copied from **Project Gutenberg eBook #348**, *Hesiod, the Homeric Hymns, and Homerica*, tr. H. G. Evelyn-White (https://www.gutenberg.org/ebooks/348).
  - I compared that text with the archive.org scan of the 1914 Loeb (https://archive.org/details/hesiodhomerichym00hesi_0; preface dated 9 Sept 1914), and it matches.
  - **Verifier [FIXED]:** it does **not** match everywhere. The scan hesiodhomerichym00hesi_0 is the MCMXIV first printing; the other scan (hesiodhomerichym1914hesi) is a 1943 reprint of the **1936 revised edition** ('Revised and reprinted 1920… New and revised edition 1936' on its verso), and Gutenberg #348 follows the revised text. Differences found in quoted passages: Th. 117 'foundation' (1914) vs 'foundations' (Gutenberg); Th. 535 'were divided at Mecone' (1914) vs 'had a dispute at Mecone'; Th. 159–160 the 1914 text has 'and she thought a crafty and an evil wile. Forthwith she made…', which Gutenberg drops; W&D 100 'But the other countless plagues' (1914) vs 'But the rest, countless plagues'; W&D 'Argus-Slayer' (1914) vs 'Argos-Slayer'. Every Evelyn-White quotation in this dossier has now been checked against the MCMXIV scan and corrected where needed.
  - Gutenberg prints footnote numbers inside the text (e.g. "Pandora 1302"). I removed them from quotations; they are not part of the translation.
  - Gutenberg gives line ranges in sections such as "(ll. 116-138)".
- **Homer.** Line numbers were checked in the Greek (`tlg0012.tlg001.perseus-grc2` Iliad, Monro–Allen; `tlg0012.tlg002.perseus-grc2` Odyssey, Murray).
  - English quotations are **A. T. Murray**, checked in archive.org scans:
    - Odyssey 1919: https://archive.org/details/odysseymurray01homeuoft
    - Iliad vol. 1, 1924: https://archive.org/details/iliadmurray01homeuoft
    - Iliad vol. 2, 1925: https://archive.org/details/iliad0002home_j4s0
- **Homeric Hymns (HH).** Greek checked in `tlg0013.tlg00N.perseus-grc` files (HH2, 3, 4, 5, 6, 7, 8, 20, 24, 28, 29); English from Gutenberg #348.
- **Apollodorus.** Frazer's 1921 Loeb, Perseus `tlg0548.tlg001.perseus-eng2` (https://scaife.perseus.org/reader/urn:cts:greekLit:tlg0548.tlg001.perseus-eng2/). Greek file also downloaded.
- **Other texts.** Ovid (Latin plus More 1922 English, Perseus `phi0959.phi006`); Pausanias (Jones, Perseus `tlg0525.tlg001.perseus-eng2`); Herodotus (Godley, `tlg0016.tlg001.perseus-eng2`); Thucydides (Crawley, Perseus); Plato *Phaedrus* (Fowler, `tlg0059.tlg012`); Aristophanes *Birds* (Greek, `tlg0019.tlg006`); Pindar (Svarlien, CC BY-SA, so paraphrase only; Greek `tlg0033.tlg001`).

Abbreviations: **EW1914** = Evelyn-White 1914 via Gutenberg #348; **Th.** = Theogony; **W&D** = Works and Days; **HH** = Homeric Hymn; **Il./Od.** = Iliad/Odyssey; **Apd.** = Apollodorus, *Library*.

---

## SPREAD 1 — HESIOD'S CREATION

### 1A. Who Hesiod was, and when

1. [OK] **Hesiod names himself in the Theogony.** The Muses "taught Hesiod glorious song while he was shepherding his lambs under holy Helicon" (Th. 22–23). They give him a laurel staff and breathe a divine voice into him (Th. 22–34). — Greek Th. 22–34; EW1914 — high.
   - In his 1914 introduction, Evelyn-White argued that lines 22–35 need not all refer to the poet himself: "the author of the *Theogony* tells the story of his own inspiration by the same Muses who *once* taught Hesiod glorious song."
   - Modern scholars mostly speak of "Hesiod" as the poet of both poems. I have not checked this as a consensus statement, so it is UNVERIFIED.
   - **Verifier [OK]:** Th. 22–23 Greek checked (Ἡσίοδον… ἄρνας ποιμαίνονθ' Ἑλικῶνος ὕπο). The phrase 'taught Hesiod glorious song while he was shepherding his lambs under holy Helicon' and the introduction sentence ('the same Muses who *once* taught Hesiod glorious song') are both in the 1914 first printing (archive.org hesiodhomerichym00hesi_0). Clay & Vergados treat 'Hesiod' as poet of both poems; print 'Hesiod' without further hedging.
2. [OK] **His father was a sea-trader who left Aeolian Cyme (in Asia Minor) for Ascra**, a village near Helicon, "bad in winter, sultry in summer, and good at no time" (EW1914) (W&D 633–640). — Greek W&D 633–640; EW1914 — high.
   - **Verifier [OK]:** W&D 633–640 Greek checked (Κύμην Αἰολίδα 636; Ἄσκρῃ 640). 1914 wording 'bad in winter, sultry in summer, and good at no time' confirmed in the 1914 scan. 'Sea-trader': the Greek says he 'sailed in ships, lacking a good livelihood' (634); 'went to sea to make a living' is safer.
3. [OK] **The Works and Days is addressed to his brother Perses**, with whom he quarrelled over their inheritance. — W&D 27–41 (Greek checked); Clay & Vergados excerpt (see 6) — high.
   - Clay & Vergados note that Perses' name may suggest "Wastrel". That is a scholarly suggestion, not a fact.
   - **Verifier [OK]:** W&D 27–41 Greek checked. 'Wastrel' is in Clay & Vergados (excerpt p. 9) as a possible meaning: print as 'perhaps'.
4. [HEDGE] **Hesiod's only sea voyage:** from Aulis to Chalcis in Euboea, for the funeral games of Amphidamas. He won a tripod there for a song and gave it to the Muses of Helicon (W&D 650–659). — Greek W&D 650–659 — high.
   - Plutarch connects Amphidamas with the Lelantine War; that comes via Clay & Vergados, not opened in Plutarch (medium).
   - **Verifier [HEDGE]:** W&D 650–659 Greek checked: Aulis to Chalcis, games of Amphidamas, tripod 'with handles' dedicated to the Muses of Helicon 'where they first set me on the way of clear song' (659). Plutarch's Lelantine War link is reported by Clay & Vergados (Banquet of the Seven Sages 153f), who say the war's date is itself uncertain: do not use it to date Hesiod.
5. [OK] **Ancient writers disagreed about whether Hesiod or Homer came first.** — Clay & Vergados excerpt — high for what the ancient sources say.
   - Herodotus (2.53) puts Homer and Hesiod about 400 years before his own time, so roughly the 9th century BCE by his reckoning.
   - The Marmor Parium puts Hesiod a generation *before* Homer.
   - Pausanias (9.30.3) declined to decide.
   - **Verifier [OK]:** Hdt. 2.53.2 (Godley, Perseus): 'not more than four hundred years earlier than I'. Marmor Parium 'one generation before Homer' and the Aristotle/Archilochus tradition: Clay & Vergados p. 1. Pausanias 9.30.3 (Jones) checked: he 'does not like to write on the subject'.
6. [OK] **Modern dates: c. 700 BCE, give or take a generation.** — Jenny Strauss Clay & Athanassios Vergados, *Hesiod: Theogony* (Cambridge), introduction excerpt, https://assets.cambridge.org/97811074/83484/excerpt/9781107483484_excerpt.pdf — high that these are the published views.
   - M. L. West (1966) dated the Theogony c. 730–700 BCE. West (2012) moved Hesiod to c. 680–660.
   - Richard Janko's language-based dating gives c. 700–665.
   - Most scholars put Hesiod slightly after Homer, but West put him earlier.
   - **Safe wording:** "Hesiod composed around 700 BCE; scholars argue over whether he was a little earlier or a little later than Homer."
   - **Verifier [OK]:** Clay & Vergados excerpt opened: West 1966 = 730–700 for the Theogony; West 2012 = 680–660; Janko = 700–665 for the Theogony; 'Modern scholars generally regard him as post-Homeric'. Safe wording confirmed.
7. [OK] **Ian Rutherford (2018) calls the Theogony "composed probably in the late eighth century BC".** — Rutherford, "Kingship in heaven in Anatolia, Syria and Greece", in *Wandering Myths* (De Gruyter 2018), pp. 3–22, accepted manuscript at https://centaur.reading.ac.uk/79653/ — high.
   - **Verifier [OK]:** Rutherford, published version (CentAUR 79653), pp. 3–22: 'composed probably in the late eighth century BC by Hesiod of Ascra'. Note that Rutherford (2018) and Clay & Vergados differ (late 8th c. vs c. 700–660): print 'around 700 BCE'.
8. [HEDGE] **The poem lengths.** The Theogony runs to 1022 lines in the standard Greek text, the Works and Days to 828. — Perseus Greek files (line count) — high.
   - The last lines of the Theogony (from about 963) begin a catalogue of goddesses who slept with mortal men. Scholars long debated whether these lines are Hesiod's. That point comes from Clay & Vergados and EW1914 notes and was not checked in detail: medium.
   - **Verifier [HEDGE]:** Perseus Greek has 1022 numbered lines plus the 20-line variant 929a–t (1042 verse lines in all); W&D 828. The Theogony's farewell to the gods is 963–964; the catalogue of goddesses who lay with mortal men runs 965–1020, and 1021–1022 hand over to the *Catalogue of Women*. Authorship of the ending: not checked in a scholarly source; say 'many scholars think the last part was added later'.

### 1B. The Theogony's creation sequence (line-by-line, Greek checked)

9. [HEDGE] **First came Chaos.** — Th. 116–122; EW1914 — high.
   - The Greek is Χάος, "chasm" or "gap", not "mess". Then came broad-breasted Earth (Gaia), misty Tartarus, and Eros, "fairest among the deathless gods, who unnerves the limbs" (EW1914).
   - Note: "chaos" meaning "a gap" is the standard reading (theoi.com Titanes/Protogenoi pages; Clay & Vergados). I did not open a lexicon entry, so treat the etymology as medium confidence.
   - **Verifier [HEDGE]:** Th. 116–122 Greek and the 1914 English checked. The 1914 text reads 'the ever-sure **foundation** of all' (Gutenberg's 'foundations' is a later revision; see Quotation 1). Hesiod only says Chaos 'came to be' first and Earth, Tartarus and Eros 'next'; he does not say they came *from* Chaos. 'Gap/chasm' is the standard modern gloss (no lexicon opened by the verifier either): print 'a gap or empty space', not a definition with a source.
10. [OK] **From Chaos came Erebus (darkness) and black Night. Night, joined with Erebus, bore Aether (bright upper air) and Day.** — Th. 123–125 — high.
    - Light comes *out of* darkness, a striking idea for a diagram.
    - **Verifier [OK]:** Th. 123–125 Greek checked.
11. [FIXED] **Gaia bore starry Ouranos (Heaven) "equal to herself, to cover her on every side"** (EW1914). — Th. 126–132 — high.
    - She also bore the Mountains, the Nymphs, and Pontus (the sea) "without sweet union of love".
    - **Verifier [FIXED]:** Th. 126–132 Greek checked. Before: Gaia 'also bore the Mountains, the Nymphs, and Pontus'. After: she bore Ouranos, the long Mountains ('graceful haunts of the goddess-Nymphs', i.e. the Nymphs are not said to be born here) and Pontus, 'without sweet union of love' (132). Quotation 'equal to herself, to cover her on every side' confirmed in the 1914 scan.
12. [FIXED] **Gaia and Ouranos had twelve Titans:** Oceanus, Coeus, Crius, Hyperion, Iapetus, Theia, Rhea, Themis, Mnemosyne, Phoebe, Tethys, and "youngest… wily Cronos, the most terrible of her children", who "hated his lusty sire". — Th. 133–138 — high.
    - **Verifier [FIXED]:** Th. 133–138 Greek checked. Before: a stitched quotation ('youngest… wily Cronos, the most terrible of her children'). After, exact 1914 wording: 'After them was born Cronos the wily, youngest and most terrible of her children, and he hated his lusty sire.'
13. [OK] **Next came three Cyclopes,** Brontes (Thunder), Steropes (Lightning) and Arges (Bright). They later "gave Zeus the thunder and made the thunderbolt". Each had one eye in the middle of his forehead. — Th. 139–146 — high.
    - These are *not* Homer's Polyphemus, who is a son of Poseidon (Od. 1.68–73).
    - **Verifier [OK]:** Th. 139–146 Greek checked; 1914 'who gave Zeus the thunder and made the thunderbolt' confirmed. Polyphemus son of Poseidon and the nymph Thoosa: Od. 1.68–73 Greek checked.
14. [OK] **Then came three Hundred-Handers** (later called Hecatoncheires): Cottus, Briareos and Gyes. Each had a hundred arms and fifty heads. — Th. 147–153 — high.
    - **Verifier [OK]:** Th. 147–153 Greek checked (ἑκατὸν… χεῖρες, κεφαλαὶ… πεντήκοντα).
15. [OK] **Ouranos hated his children and hid them away inside Gaia "and would not suffer them to come up into the light", and "Heaven rejoiced in his evil doing"** (EW1914). Gaia groaned under the strain. — Th. 154–160 — high.
    - **Verifier [OK]:** Th. 154–160 Greek checked; both quotations confirmed in the 1914 scan.
16. [HEDGE] **Gaia made a great sickle of grey adamant (or flint) and asked her sons to punish their father. Only Kronos dared.** — Th. 161–172 — high.
    - **Verifier [HEDGE]:** Th. 161–172. The Greek is ἀδάμας (adamant); the 1914 English says 'the element of grey flint'. Print 'a great sickle of adamant (a legendary hard metal or stone)'. Only Kronos answered: confirmed.
17. [OK] **The castration (told for a 15-year-old).** — Th. 176–182 — high.
    - When Ouranos came at night and lay over Gaia, Kronos reached out from his ambush with his left hand. With the jagged sickle (ἅρπη) in his right, he cut off his father's genitals and threw them behind him.
    - Suggested book wording: "Kronos ambushed his father and castrated him with the sickle, the act that separated Sky from Earth for ever."
    - See section 9 for how to handle this.
    - **Verifier [OK]:** Th. 178–181 Greek checked: left hand (σκαιῇ) to seize, sickle (ἅρπη) in the right (δεξιτερῇ), genitals (μήδεα) thrown behind him. The 'separation of Sky and Earth' is an interpretation (EW's 1914 note; Frazer note to Apd. 1.1.4; Rutherford): print it as 'the story explains why Sky and Earth are apart'.
18. [OK] **Monsters and nymphs from drops of blood.** The drops that fell on Earth produced the Erinyes (Furies), the Giants "with gleaming armour, holding long spears", and the ash-tree nymphs called Meliae. — Th. 183–187; EW1914 — high.
    - **The Giants are born here, not among the Titans.** Their war with the gods (the Gigantomachy) is *not* told in Hesiod; it is in Apollodorus 1.6.1–2.
    - **Verifier [OK]:** Th. 183–187 Greek and 1914 English checked. Apollodorus 1.6.1 makes the Giants children of Earth by Sky after the Titans' fall, and tells the Gigantomachy (1.6.1–2).
19. [OK] **The birth of Aphrodite.** — Th. 188–200; EW1914 — high.
    - The severed parts drifted on the sea; "a white foam (ἀφρός) spread around them from the immortal flesh, and in it there grew a maiden." She came first to Cythera, then to Cyprus, "and grass grew up about her beneath her shapely feet."
    - Hesiod explains her names: Aphrodite (from *aphros*, foam), Cytherea, Cyprogenes ("Cyprus-born"), and Philommedes, which he links with "the members" (μήδεα).
    - Eros and Himeros (Desire) went with her into the assembly of the gods (Th. 201).
    - **Verifier [OK]:** Th. 188–202 Greek and 1914 English checked (Quotation 2). 1914: 'Philommedes because she sprang from the members'; Eros and Himeros at 201.
20. [OK] **Ouranos named his children "Titans" ("Strainers") because they "strained and did presumptuously a fearful deed".** It is a pun on τιταίνοντας. — Th. 207–210; EW1914 — high.
    - **Verifier [OK]:** Th. 207–210; 1914 wording confirmed.
21. [OK] **Night alone produced a dark brood:** Doom (Moros), black Fate (Ker), Death (Thanatos), Sleep (Hypnos), the tribe of Dreams, and also Blame, Woe and the Hesperides. — Th. 211–225 — high.
    - At 217–218 Night also bears the Moirai (Fates) Clotho, Lachesis and Atropos.
    - **Hesiod contradicts himself:** at 901–906 the same Moirai are daughters of Zeus and Themis. Good for the "myths disagree" theme.
    - **Verifier [OK]:** Th. 211–225 Greek checked; 'without lying with anyone' at 213; Moirai and Keres at 217.
22. [HEDGE] **The sea family.** Pontus fathered Nereus, "the Old Man of the Sea". Nereus' fifty daughters, the Nereids, are listed by name and include Thetis (mother of Achilles) and Amphitrite (Poseidon's wife). — Th. 233–264 — high.
    - **Verifier [HEDGE]:** Th. 233–264 Greek checked. Precise wording: Pontus fathered Nereus (233); Pontus with Gaia then fathered Thaumas, Phorcys, Ceto and Eurybia (237–239); the Nereids are daughters of Nereus and the Oceanid Doris (240–242), fifty in number (264); Amphitrite 243, Thetis 244.
23. [OK] **The river and spring family.** Tethys and Oceanus bore the rivers, named one by one, and "three thousand neat-ankled daughters of Ocean" (EW1914), the Oceanids. — Th. 337–370 — high.
    - The named Oceanids include Calypso (Th. 359), Metis, Styx and Dione.
    - EPIC/Odyssey link: Hesiod's Calypso is a daughter of Ocean. Homer makes her a daughter of Atlas (Od. 1.52, Greek checked).
    - **Verifier [OK]:** Th. 337–370 Greek checked: Doris 350, Clymene 351, Dione 353, Perseis 356, Metis and Eurynome 358, Calypso 359, Styx 361 ('chiefest of them all'), 3,000 Oceanids 364. 1914 wording confirmed. Od. 1.52 'daughter of Atlas' Greek checked.
24. [OK] **Theia and Hyperion bore Helios (Sun), Selene (Moon) and Eos (Dawn).** — Th. 371–374 — high.
    - **Verifier [OK]:** Th. 371–374 Greek checked.
25. [OK] **Styx and the Titan Pallas had Zelos (Rivalry), Nike (Victory), Kratos (Power) and Bia (Force).** — Th. 383–403 — high.
    - Styx brought them to fight for Zeus first, so Zeus made her the great oath of the gods and kept her children beside him for ever.
    - **Verifier [OK]:** Th. 383–385 Greek checked (Ζῆλον, Νίκην, Κράτος, Βίην).
26. [HEDGE] **Hesiod gives a long, enthusiastic passage on Hecate,** daughter of Perses and Asteria, whom "Zeus the son of Cronos honoured above all". She has a share in earth, sea and starry heaven. — Th. 404–452 — high.
    - This praise is unusual, and scholars discuss why (UNVERIFIED which explanation is favoured).
    - **Verifier [HEDGE]:** Th. 404–452; 1914 'whom Zeus the son of Cronos honoured above all' confirmed. Clay & Vergados (excerpt p. 3) report the older explanation that Hesiod's family was devoted to Hecate and say recent studies prefer other readings: print 'no one knows for sure why'.

### 1C. Kronos swallows his children; the stone

27. [OK] **Rhea bore Kronos six children: Hestia, Demeter, Hera, "strong Hades… and the loud-crashing Earth-Shaker" (Poseidon), and Zeus.** — Th. 453–458 — high.
    - **Verifier [OK]:** Th. 453–458 Greek checked.
28. [OK] **Kronos swallowed each child as it came from the womb,** because Gaia and Ouranos had told him "he was destined to be overcome by his own son". — Th. 459–467 — high.
    - **Verifier [OK]:** Th. 459–467; 1914 'destined to be overcome by his own son' confirmed.
29. [OK] **The Cretan hiding place.** Rhea asked her parents for help. They sent her to "Lyctus, to the rich land of Crete", where Gaia hid the baby in a cave "beneath the secret places of the holy earth on thick-wooded Mount Aegeum". — Th. 477–484 — high.
    - Hesiod does *not* name Mount Ida or Mount Dicte here. Later sources do: Apollodorus 1.1.6 puts the birth in a cave of Dicte.
    - Spelling: Gutenberg's text has an OCR slip, "Lyetus", for Lyctus.
    - **Verifier [OK]:** Th. 477–484 Greek checked (Λύκτον 477, 482; Αἰγαίῳ ἐν ὄρει 484). The 1914 scan correctly reads 'Lyctus'; 'Lyetus' is a Gutenberg typo. Apd. 1.1.6 (Frazer) checked: 'a cave of Dicte'; Frazer's note says ancient writers disagreed between Dicte and Ida.
30. [OK] **The swaddled stone.** In the baby's place Rhea gave Kronos "a great stone wrapped in swaddling clothes", and he "thrust it down into his belly" (EW1914). — Th. 485–491 — high.
    - **Verifier [OK]:** Th. 485–491; 1914 wording confirmed.
31. [FIXED] **Zeus grew up; Kronos, tricked by Gaia, vomited up his children,** "first the stone which he had swallowed last". — Th. 492–497 — high.
    - The Greek order makes Zeus the last-born. Hestia, swallowed first, was disgorged last (Apd. 1.1.5; 1.2.1).
    - **Verifier [FIXED]:** Th. 494–497 Greek checked; 1914 'first the stone which he had swallowed last' confirmed. Before: 'Hestia… disgorged last (Apd. 1.1.5; 1.2.1)'. After: Apd. 1.1.5 says only that Hestia was swallowed first; Apd. 1.2.1 says Kronos disgorged 'first the stone and then the children' with no order. The 'swallowed first, disgorged last' idea is Evelyn-White's 1914 footnote explaining HH5 22–23 ('first-born… and youngest too'). Print it as the hymn's riddle, not as Apollodorus.
32. [OK] **The stone was set up at Delphi.** "And Zeus set it fast in the wide-pathed earth at goodly Pytho under the glens of Parnassus, to be a sign thenceforth and a marvel to mortal men." — Th. 498–500; EW1914 — high.
    - **Verifier [OK]:** Th. 498–500 Greek and 1914 English checked (the sentence begins at 498, not 497).
33. [OK] **Pausanias saw a stone at Delphi that was said to be it (2nd century CE).** — Pausanias 10.24.6 (Jones tr., Perseus) — high.
    - He describes "a stone of no large size. Over it every day they pour olive oil, and at each feast they place on it unworked wool."
    - The common opinion was that this stone was given to Kronos instead of his child.
    - Evelyn-White's 1914 footnote to Th. 500 also cites Pausanias.
    - **Verifier [OK]:** Pausanias 10.24.6 (Jones, Perseus) checked word for word.
34. [FIXED] **The Kronos stone is NOT the omphalos ("navel") stone.** — van Dongen 2011 (see 38); Pausanias 10.16.3 — high.
    - Pausanias 10.16.3 describes the omphalos separately, as white marble, "what is said by the Delphians to be the centre of all the earth".
    - Van Dongen states that the Kronos stone is "not the same stone as the omphalos".
    - **Popular error:** many websites merge the two stones.
    - **Verifier [FIXED]:** Content confirmed: van Dongen (p. 196) says the stone stood just outside the temple near Neoptolemus' grave, 'not the same stone as the omphalos, which was located inside the temple'; Paus. 10.16.3 checked (white marble, 'center of all the earth'). Citation corrected: see claim 38.
35. [FIXED] **Freed in turn, the Cyclopes gave Zeus thunder, lightning and the thunderbolt,** "and relying on these he rules over mortals and immortals." — Th. 501–506; EW1914 — high.
    - **Verifier [FIXED]:** Before: 'relying on these he rules over mortals and immortals' (that is the modernised Perseus text). After, 1914 wording: 'and gave him thunder and the glowing thunderbolt and lightning… In them he trusts and rules over mortals and immortals.' Th. 501–506.

### 1D. Near Eastern parallels: Kumarbi and Enuma Elish

36. [HEDGE] **A Hittite text has the same pattern as Hesiod's succession myth.** — Rutherford 2018, pp. 3–8 (manuscript) — high.
    - The text is the *Song of Going Forth*, CTH 344, formerly called the *Song of Kumarbi* or *Kingship in Heaven*, known from 13th-century BCE tablets from Hattusa.
    - Its succession of sky-kings runs Alalu, then Anu (Sky), then Kumarbi, then the Storm-god (Teshub/Tarhunna).
    - Kumarbi bites off Anu's genitals, becomes pregnant with gods, and the Storm-god is eventually born from his body. Kumarbi is given a stone, apparently to eat.
    - **Verifier [HEDGE]:** Rutherford (pp. 7–8) checked: Alalu, then Anu (Sky), then Kumarbi, Alalu's son, who bites off Anu's genitals; the gods 'come forth' from his body; the Storm-god emerges from his head; 'he demands the Storm god back, so that he can eat him, but the gods give him a stone instead'. Rutherford also calls it the 'Song of Coming Forth'. The date and findspot ('13th-century tablets from Hattusa') are not stated in either source opened: print 'Hittite clay tablets, written several centuries before Hesiod'.
37. [OK] **Rutherford lists the parallels and the differences.** — Rutherford 2018 — high.
    - Parallels: castration of the sky-god; gods carried inside another god; a stone given instead of the child; a later storm-god king; a child born from a god's head (compare Athena); a goddess generated from divine semen (compare Aphrodite).
    - Differences: in the Hittite story the kings belong to two rival families. The storm-god is in a sense the son of Sky (Anu), not of the swallowing god alone.
    - The similarities were first noticed by E. Forrer in 1936.
    - The direction of borrowing is "very much in favour of… East to West".
    - **Verifier [OK]:** Rutherford pp. 13–14 checked: the six parallels, the differences ('two families, not one'; 'The Hittite-Hurrian Storm god is the son of the Sky, whereas Zeus is his grandson'), 'First in Forrer 1936', and 'the probability is very much in favour of the borrowing being from East to West'.
38. [FIXED] **Van Dongen sees close parallels with Kumarbi but less with Enuma Elish.** — Erik van Dongen, "The Hittite *Song of Going Forth* (CTH 344): A Reconsideration of the Narrative", *Greek, Roman, and Byzantine Studies* 51 (2011) 180–201, https://grbs.library.duke.edu/index.php/grbs/article/download/12791/1881/0 — high.
    - The castration, the swallowing and the stone are close parallels to the Hittite text.
    - The Babylonian *Enuma Elish* is less close: it has a war of generations and a storm-god champion (Marduk) but no castration, swallowing or stone.
    - Enuma Elish survives in 1st-millennium BCE copies of a composition generally put at the end of the 2nd millennium.
    - **Verifier [FIXED]:** Before: van Dongen, 'The Hittite Song of Going Forth (CTH 344): A Reconsideration of the Narrative', GRBS 51 (2011). After: the GRBS 51 (2011) 180–201 article at that URL is **Erik van Dongen, "The 'Kingship in Heaven'-Theme of the Hesiodic Theogony: Origin, Function, Composition"** (title page and running heads checked). Content confirmed (pp. 188–189): Enūma Eliš has 'no castration story, no swallowing of gods, and no mention of a stone'; it 'survives in copies from the first half of the first millennium BCE, but probably was created at the end of the second'.
39. [OK] **When and how the story reached Greece is debated.** — van Dongen 2011; Rutherford 2018 — high that it is debated.
    - One view: contact in the Late Bronze Age, through Mycenaean links with Anatolia and Cyprus.
    - The other: the Early Iron Age (9th–8th c.), through Phoenician and North Syrian trade, Cyprus, or Al Mina-type contacts.
    - No majority view is stated in what I opened; present it as an open question.
    - **Verifier [OK]:** Van Dongen p. 189 gives both routes (Late Bronze Age via Luwians or by sea; or Iron Age). Clay & Vergados (excerpt p. 10): 'consensus has not yet been reached' (Middle/Late Bronze Age, early Archaic, or Dark Ages; direction of transmission also debated). Print it as an open question.
40. [OK] **The Delphi detail may be a Greek addition.** — van Dongen 2011 — medium.
    - Van Dongen suggests the stone's link with Delphi was probably secondary, a local cult object attached to an older story.
    - **Verifier [OK]:** Van Dongen p. 196: 'The remark that Zeus later set up the stone in Delphi… probably was a secondary addition'.
41. [OK] **Typhon's battlefield points east as well.** — Apd. 1.6.3 (Frazer); Rutherford 2018 — high for the sources, medium for the etymology.
    - Apollodorus puts the fight at Mount Kasios (Casius) in Syria and the Corycian cave in Cilicia.
    - Rutherford notes that the Hittite storm-god's enemy was also fought near Mount Hazzi/Kasios (Ṣapanu). He discusses a possible link between "Typhon" and Ṣapanu/Zeus Kasios. That etymology is suggestive, not proven.
    - **Verifier [OK]:** Apd. 1.6.3 (Frazer) checked: Mount Casius 'which overhangs Syria'; sinews hidden in the Corycian cave, guarded by Delphyne. Rutherford p. 17: the name 'Typhon' 'points eastwards, if it is connected to Mt Ṣapanu': keep 'perhaps'.

### 1E. Homer's different beginning, and the Orphics

42. [OK] **Homer twice calls Ocean the father of the gods.** — Il. 14.201 and 14.302 (Greek checked); Il. 14.246 — high.
    - Hera speaks of "Ocean, from whom the gods are sprung, and mother Tethys" (Ὠκεανόν τε θεῶν γένεσιν καὶ μητέρα Τηθύν).
    - At 14.246 Ocean is the origin "of all" (ὅς περ γένεσις πάντεσσι τέτυκται).
    - **This is a different creation story from Hesiod's**, in which Gaia comes before Ocean. Homer never tells a full cosmogony.
    - **Verifier [OK]:** Il. 14.201 = 14.302 (Hera's same line repeated); 14.246 Greek checked.
43. [FIXED] **Even Zeus fears Night in Homer.** — Il. 14.256–261 (Greek checked) — high.
    - Sleep (Hypnos) says he escaped Zeus' anger by fleeing to Night, "the subduer of gods and men", and Zeus "had awe lest he should do what was displeasing to swift Night".
    - **Verifier [FIXED]:** Il. 14.258–261 Greek checked. The English phrases were not Murray's. Murray (1925, vol. 2 scan): 'Night that bends to her sway both gods and men… for he had awe lest he do aught displeasing to swift Night.'
44. [OK] **Homer knows the Titans are locked below.** — Il. 14.274–279; Il. 8.478–481; Il. 8.13–16 (Greek checked) — high.
    - The Titans live under Tartarus "about Kronos" (14.279). Iapetus and Kronos sit in deepest Tartarus (8.479–481).
    - Tartarus has iron gates and a bronze threshold, "as far beneath Hades as heaven is above earth" (8.13–16).
    - **Verifier [OK]:** Il. 14.274, 14.279 (ὑποταρταρίους… Τιτῆνες), 8.13–16 (iron gates, bronze threshold, 'as far beneath Hades as heaven is from earth'), 8.478–481 Greek checked.
45. [HEDGE] **Aristophanes parodies an "Orphic-style" bird cosmogony.** — Aristophanes, *Birds* 693–702 (Greek checked, Perseus `tlg0019.tlg006`) — high.
    - First there were Chaos, Night, black Erebus and Tartarus. Night laid a wind-egg (ὑπηνέμιον ᾠόν), and from it hatched golden-winged Eros.
    - This is a comic poem of 414 BCE (date UNVERIFIED in what I opened), but it shows that egg cosmogonies were familiar.
    - **Verifier [HEDGE]:** Birds 693–702 Greek checked (wind-egg ὑπηνέμιον ᾠόν 695; golden-winged Eros 696–697). Date 414 BCE is the standard date but was not confirmed in a source opened by the verifier: print 'in 414 BCE' only with 'a comedy staged in Athens in 414 BCE (usual date)', or just 'a comedy of the late 400s BCE'.
46. [HEDGE] **Orphic theogonies existed early; the Derveni papyrus is the key evidence.** — UNESCO Memory of the World register page for the Derveni Papyrus (opened) — high for the UNESCO listing, medium for the details.
    - The papyrus is a commentary on an Orphic theogony. It was inscribed on the UNESCO Memory of the World Register in 2015, nominated by Greece, as "proof of the early dating of the Orphic poems".
    - Its discovery in 1962 at Derveni near Thessaloniki, its date of c. 340 BCE, and its place as "the oldest surviving European book" come only from news/Wikipedia: UNVERIFIED at a scholarly source.
    - Orphic versions have Phanes, the night-egg, and a Dionysus/Zagreus myth. I did not open a primary or scholarly source for them, so keep this to one sentence and mark it UNVERIFIED.
    - **Verifier [HEDGE]:** BMCR 2006.10.29 (review of Kouremenos, Parássoglou and Tsantsanoglou 2006) opened: the papyrus 'was found amid the excavation of a grave near Thessaloniki in January 1962'; its author belonged to the circle of Anaxagoras 'in the late fifth century'; it comments on an Orphic poem. The copying date c. 340–320 BCE (Tsantsanoglou) is search-result level only: print 'copied in the 300s BCE'. UNESCO listing (2015) not re-opened by the verifier. **CUT:** 'the oldest surviving European book' (journalistic, unsourced) and the Phanes / night-egg / Zagreus details (no source opened by either researcher or verifier). Safe sentence: 'Other Greeks, the followers of Orpheus, told different creation stories; a scorched papyrus roll found in 1962 at Derveni near Thessaloniki contains a commentary on one of them.'

---

## SPREAD 2 — THE WAR FOR HEAVEN AND THE MAKING OF HUMANS

### 2A. Titanomachy

47. [OK] **The war lasted "ten full years".** The Titans fought from Mount Othrys, Zeus' side from Olympus, with neither side winning. — Th. 629–638 (δέκα πλείους ἐνιαυτούς, 636) — high.
    - **Verifier [OK]:** Th. 629–638 Greek checked; 'ten full years' is the 1914 wording (δέκα πλείους ἐνιαυτούς, 636).
48. [OK] **Gaia advised Zeus to free the Hundred-Handers.** He gave them nectar and ambrosia. Cottus promised help, and the Hundred-Handers joined the war. — Th. 617–663 — high.
    - **Verifier [OK]:** Th. 617–663.
49. [OK] **Zeus' lightning made the whole world boil.** — Th. 687–712 — high.
    - Paraphrase of Th. 693–696: the earth crackled with fire, the forests roared, and the land, Ocean's streams and the sea boiled. To quote it, copy EW1914 directly from Gutenberg; the wording here is not a quotation.
    - Hesiod compares the noise to earth and heaven crashing together (702–705).
    - **Verifier [OK]:** Paraphrase only; do not quote without copying the 1914 scan.
50. [OK] **The Hundred-Handers hurled 300 rocks (τριηκοσίας πέτρας) from their strong hands** and overshadowed the Titans with missiles. "A hundred each" is a natural inference, not stated. — Th. 713–717 — high.
    - **Verifier [OK]:** Th. 713–717 Greek checked (τριηκοσίας πέτρας 715).
51. [OK] **The Titans were bound in Tartarus, which is very far down.** — Th. 718–735 — high.
    - A bronze anvil dropped from heaven would fall nine nights and days and reach earth on the tenth. Dropped from earth, it would fall nine more nights and days to reach Tartarus on the tenth (722–725).
    - Poseidon fitted bronze gates, and the Hundred-Handers guard them (732–735).
    - **Verifier [OK]:** Th. 722–725 and 732–735 Greek checked.
52. [OK] **Atlas holds up the sky at the ends of the earth as his punishment.** — Th. 517–520 and 746–748 — high.
    - Atlas stands near the Hesperides, "with unwearying head and arms".
    - Later art shows him holding a globe; the "globe" image is not Hesiodic (see Popular errors).
    - **Verifier [OK]:** Th. 517–520 and 746–748 Greek checked; 1914 'with unwearying head and arms' confirmed.
53. [OK] **Tartarus and the House of Hades.** — Th. 736–806 — high.
    - Hesiod describes Tartarus as a vast chasm with whirlwinds.
    - It holds the homes of Night, Sleep and Death (758–766), and the house of Hades and Persephone with a fierce hound (767–774). The hound is not named here; Cerberus is named at Th. 311.
    - **Verifier [OK]:** Th. 758–770 Greek checked; Cerberus named at Th. 311 (fifty-headed).
54. [OK] **The penalty for a god who breaks an oath sworn on Styx water** (775–806) — high.
    - He lies breathless for a whole year with no nectar or ambrosia.
    - He is then cut off from the gods' councils and feasts for nine more years.
    - **Verifier [OK]:** Th. 793–804 Greek checked (a year breathless, nine years excluded, rejoins in the tenth).

### 2B. Typhoeus, the last challenger

55. [OK] **Typhoeus was the youngest child of Gaia, fathered by Tartarus.** — Th. 820–835 — high.
    - From his shoulders grew a hundred snake heads with flickering black tongues and fiery eyes.
    - His voices were many. Sometimes he spoke like a god, sometimes he bellowed like a bull, roared like a lion, yelped like puppies, or hissed so that the mountains echoed.
    - **Verifier [OK]:** Th. 820–835 Greek checked (ἑκατὸν κεφαλαὶ ὄφιος 825; voices 829–835).
56. [OK] **Zeus fought Typhoeus and won.** — Th. 836–868 — high.
    - Zeus burned all the heads with lightning, lashed him and hurled him into Tartarus. The earth melted "as tin melts".
    - From Typhoeus come the wild, harmful winds that wreck ships (869–880).
    - **Verifier [OK]:** Th. 836–880; 'as tin melts' confirmed in the 1914 scan. Hesiod excepts Notus, Boreas and Zephyrus, which come from the gods (870–871).
57. [OK] **Homer knows Typhoeus too.** His bed is "in the land of the Arimoi", where Zeus lashes the ground about him. — Il. 2.781–783 (Greek checked) — high.
    - **Verifier [OK]:** Il. 2.781–783 Greek checked.
58. [OK] **Apollodorus tells a much more dramatic Typhon story.** — Apd. 1.6.3 (Frazer) — high.
    - Typhon cut out Zeus' sinews and hid them in the Corycian cave in Cilicia, guarded by the she-dragon Delphyne.
    - Hermes and Aegipan stole them back. Zeus finally buried Typhon under Mount Etna in Sicily.
    - A big-graphic option; label it a later version.
    - **Verifier [OK]:** Apd. 1.6.3 checked (Delphyne, Hermes and Aegipan, Etna).
59. [OK] **The Gigantomachy (gods vs Giants) is a separate war.** — Apd. 1.6.1–2 — high.
    - It is found in Apollodorus and in art (e.g. the Siphnian Treasury frieze at Delphi; Cleveland lekythos 1978.59, Athena slaying a Giant), but not in the Theogony.
    - **Verifier [OK]:** Apd. 1.6.1–2 checked. CMA 1978.59: 'Athena Slaying Giant', Attic red-figure lekythos, c. 490 BCE, CC0 (Cleveland API).

### 2C. Zeus in charge; the division by lot

60. [OK] **After the victory the gods asked Zeus to rule, and he divided their honours among them.** — Th. 881–885 — high.
    - **Verifier [OK]:** Th. 881–885 Greek checked.
61. [OK] **Zeus swallowed his first wife Metis (Wisdom),** because she was destined to bear a son who would overthrow him. Athena was later born from his head. — Th. 886–900 and 924–926 — high.
    - The Greek text has an extra variant passage on Metis and Athena (the 929a–t fragment, cited by Galen). It is printed separately in Perseus.
    - **Verifier [OK]:** Th. 886–900, 924–926 and 929a–t Greek checked.
62. [OK] **In the Iliad the three brothers divided the world by lot.** — Il. 15.185–193 (Greek checked); Murray 1925, vol. 2 scan — high.
    - Poseidon speaks, insisting he is Zeus' equal: Zeus took heaven, Poseidon the sea, Hades the underworld, and earth and Olympus are shared.
    - Quotation in section 6.
    - **Verifier [OK]:** Il. 15.187–193 Greek checked; Murray wording confirmed in the vol. 2 scan (see Quotation 11).
63. [OK] **Homer makes Zeus the ELDEST brother; Hesiod makes him the youngest.** — Il. 13.355 (Greek checked); Il. 15.165–166 and 15.182; Th. 453–457 and 478 — high.
    - Il. 13.355: "Ζεὺς πρότερος γεγόνει" ("Zeus was the elder born"). Il. 15.182: Iris says Zeus is "elder born" (Murray).
    - In Hesiod, Zeus is born last of the six (Th. 453–458, 478).
    - Some modern retellings reconcile the two by saying the others were "reborn" when Kronos vomited them up, which would make Zeus the eldest. That explanation is not in Hesiod or Homer, so do NOT print it as an ancient idea. (HH5 22–23 does play with the idea for Hestia: "first-born… and youngest too".)
    - A very good "the Greeks disagreed" box.
    - **Verifier [OK]:** Il. 13.355 (Murray: 'Zeus was the elder born and the wiser'); Il. 15.165–166 and 15.182 (καὶ γενεῇ πρότερος) Greek checked; Th. 478 ὁπλότατον.
64. [OK] **Apollodorus: the Cyclopes made the weapons and the gods cast lots for the realms.** — Apd. 1.2.1 — high.
    - The Cyclopes gave Zeus thunder and lightning, Pluto (Hades) a helmet, and Poseidon a trident.
    - The brothers then cast lots: Zeus got the sky, Poseidon the sea, Pluto Hades.
    - The trident and helmet origin is **not** in Hesiod or Homer.
    - **Verifier [OK]:** Apd. 1.2.1 (Frazer) checked.
65. [HEDGE] **Before Zeus was secure, other gods tried to tie him up.** — Il. 1.396–406 (Greek checked) — high.
    - Hera, Poseidon and Pallas Athena tried to bind Zeus.
    - Thetis brought the hundred-hander whom gods call Briareus and men call Aegaeon. He sat beside Zeus, "exulting in his glory", and the plotters gave up.
    - **Verifier [HEDGE]:** Il. 1.396–406 Greek checked. Precise: when Hera, Poseidon and Pallas Athena wanted to bind Zeus, Thetis 'loosed him from his bonds' (ὑπελύσαο δεσμῶν), calling Briareus/Aegaeon; 'exulting in his glory' is Murray's wording (vol. 1 scan) and confirmed.

### 2D. Prometheus

66. [HEDGE] **Prometheus is the son of the Titan Iapetus and the Oceanid Clymene.** — Th. 507–514 — high.
    - His brothers are Atlas, Menoetius and Epimetheus ("Afterthought"; Prometheus is "Forethought"). The name meanings are standard; theoi.com was not reachable for Prometheus, so they are medium.
    - **Verifier [HEDGE]:** Th. 507–511 Greek checked. 'Forethought/Afterthought' are the usual etymologies; Hesiod's own epithets (ποικίλον αἰολόμητιν; ἁμαρτίνοον, 'mistaken-minded') support them. Print as 'his name means something like'.
67. [FIXED] **The trick at Mekone.** — Th. 535–557; EW1914 — high.
    - When gods and men "had a dispute at Mecone", Prometheus cut up an ox. For men he put the flesh and fatty innards inside the ox's stomach. For Zeus he put "the white bones dressed up with cunning art and covered with shining fat".
    - **This myth explains why Greeks burned bones for the gods and ate the meat themselves** (Th. 556–557).
    - **Striking:** Hesiod says Zeus "saw and failed not to perceive the trick" (Th. 551), so he chose the bones knowingly and planned punishment.
    - Mekone is identified with Sicyon (Th. 536 scholia / Strabo). That identification is UNVERIFIED here.
    - **Verifier [FIXED]:** Th. 535–557 Greek checked. Before (quotation): 'had a dispute at Mecone'. After, 1914 first printing: 'when the gods and mortal men **were divided** at Mecone' (ἐκρίνοντο). Th. 551 'saw and failed not to perceive the trick' confirmed in 1914. Mekone = Sicyon: still UNVERIFIED (no ancient locus opened); omit from the map.
68. [OK] **The theft of fire.** — Th. 561–569; EW1914; W&D 47–52 — high.
    - Zeus withheld fire. Prometheus "stole the far-seen gleam of unwearying fire in a hollow fennel stalk."
    - The same story appears briefly in W&D.
    - **Verifier [OK]:** Th. 563–569; W&D 50–52 Greek checked; 1914 wording confirmed (Quotation 4).
69. [OK] **Prometheus' punishment in Hesiod.** — Th. 521–534 (Greek checked) — high.
    - Zeus bound him with chains around a pillar and sent a long-winged eagle that ate his **immortal liver**. The liver grew back each night as much as the bird had eaten by day.
    - Heracles later killed the eagle, with Zeus' permission, to increase his son's glory.
    - **Verifier [OK]:** Th. 521–534 Greek checked (pillar μέσον διὰ κίονα 522; immortal liver 523–525).
70. [HEDGE] **The Caucasus and Prometheus as maker of humans are LATER.** — Apd. 1.7.1 (Frazer); Ovid *Met.* 1.78–83 (Latin checked; More 1922) — high.
    - Hesiod does not name the Caucasus. Apollodorus says Prometheus was nailed to the Caucasus, and that "Prometheus moulded men out of water and earth" (1.7.1).
    - In Ovid, Prometheus mixes earth with rain-water and shapes man in the image of the gods (*Met.* 1.78–83).
    - Hesiod's Theogony and W&D say nothing about Prometheus making humans.
    - Aeschylus' *Prometheus Bound* was not opened this session: UNVERIFIED for its details.
    - **Verifier [HEDGE]:** Apd. 1.7.1 checked ('Prometheus moulded men out of water and earth'; nailed to the Caucasus). Ovid *Met.* 1.78–83 (Latin checked) gives Prometheus' moulding of man as **one of two possibilities** (*sive… sive*), so say 'Ovid suggests'. Aeschylus (Smyth, Perseus) checked: *Prometheus Bound* opens at 'earth's remotest limit… the Scythian land'; the Caucasus appears only later on Io's route; Prometheus is the giver of fire and of 'every art possessed by man' (506), not the maker of humans. Frazer's note to Apd. 1.7.1 says the same of the earliest versions. The play's authorship is disputed (not checked): write 'the play *Prometheus Bound*'.
71. [OK] **A Laconian cup of c. 560–550 BCE shows Atlas and Prometheus side by side,** an early image of both punishments. — Wikimedia Commons file info (licence checked) — high for the file, medium for the date.
    - The Arkesilas Painter kylix, Vatican Museo Gregoriano Etrusco 16592.
    - The description reads "Atlas supporting the heavens; eagle eating the liver of Prometheus".
    - **Verifier [OK]:** Commons file exists, CC BY-SA 4.0 (ArchaiOptix); description 'Atlas supporting the heavens; eagle…'; Vatican 16592. Date c. 560–550 BCE not shown in the metadata fetched: say 'about 550 BCE'.

### 2E. Pandora and the jar (not a box)

72. [OK] **In the Theogony the first woman is never named and there is no jar.** — Th. 570–612 (Greek searched: no form of Πανδώρ- in the Theogony; πίθ- occurs only in ἐπίθοντο, line 474) — high.
    - Hephaestus formed her from earth, Athena dressed her, and Zeus sent her as "an evil thing for men as the price of fire".
    - **Verifier [OK]:** Th. 570–612 Greek checked; no Πανδώρ- in the Theogony.
73. [FIXED] **Hesiod's misogynistic drone simile.** — Th. 590–612 — high.
    - "From her is the race of women". Women are compared to drones in a beehive who eat what the worker bees gather.
    - Present this honestly as the poet's attitude, with context (section 9).
    - **Verifier [FIXED]:** Th. 590–592 Greek checked. Before: quotation 'From her is the race of women'. After, 1914 wording: 'For from her is the race of women and female kind'.
74. [OK] **In Works and Days she is named Pandora because all the gods gave gifts.** — W&D 60–82 (Πανδώρην, 81); EW1914 — high.
    - Hephaestus made her of earth and water. Athena taught her weaving, and Aphrodite gave grace. Hermes gave "a shameless mind and a deceitful nature" and speech. The Graces and Persuasion gave necklaces, and the Hours a crown of spring flowers.
    - "He called this woman Pandora, because all they who dwelt on Olympus gave each a gift, a plague to men who eat bread."
    - Evelyn-White's note glosses the name as "The All-endowed".
    - **Verifier [OK]:** W&D 60–82 Greek checked (γαῖαν ὕδει φύρειν 61; Πανδώρην 81); 1914 'a shameless mind and a deceitful nature' and 'The All-endowed' confirmed.
75. [OK] **Epimetheus accepted her** despite Prometheus' warning never to take a gift from Zeus. — W&D 83–89 — high.
    - **Verifier [OK]:** W&D 83–89.
76. [OK] **The container is a large storage jar, a πίθος (pithos).** — W&D 90–105 (Greek: πίθου μέγα πῶμ', 94); EW1914 — high.
    - "The woman took off the great lid of the jar with her hands and scattered all these", and diseases and toil spread among men.
    - "Only Hope remained there in an unbreakable home within under the rim of the great jar" (96–98).
    - Evelyn-White's 1914 footnote calls it "The jar or casket".
    - **Hesiod does not say why she opened it**, and he does not call her curious.
    - Scholars still debate whether Hope trapped in the jar is a mercy or a loss. Present this as open.
    - **Verifier [OK]:** W&D 90–99 Greek checked (πίθου μέγα πῶμ' 94); 1914 English confirmed (Quotation 7).
77. [OK] **A Homeric parallel: Zeus' two jars.** — Il. 24.527–533 (Greek: δοιοὶ… πίθοι) — high.
    - In Achilles' speech to Priam, Zeus has two jars on his floor, one of evils and one of blessings, and mixes gifts from them for mortals.
    - **Verifier [OK]:** Il. 24.527–528 Greek checked (δοιοὶ… πίθοι).
78. [FIXED] **The "box" (Latin *pyxis*) comes from Erasmus.** — archive.org scans of Erasmus' *Adagia* (1520 Froben-type edition, bub_gb_IALU3tjjWoEC; 1558 edition, bub_gb_q9o5RQWC6M8C) — high for the text, medium for the edition dating.
    - The adage is *Malo accepto stultus sapit* ("the fool is wise after the harm is done"), Adagia I.i.31.
    - Erasmus writes that Jupiter sent Pandora to Prometheus "*pyxide pulcherrima quidem illa, sed intus omne calamitatum genus occultante*" ("with a box, very beautiful indeed, but hiding inside every kind of disaster").
    - Prometheus refused it. Pandora went back and gave the *pyxis* to Epimetheus, who opened it.
    - **So in Erasmus it is Epimetheus, not Pandora, who opens the box.** The image of "Pandora opening her box" was fixed later.
    - Erasmus also has "Spes in labro pyxidis" (Hope at the lip of the box) under another adage.
    - **Verifier [FIXED]:** Before: '1520 Froben-type edition'. After: archive.org bub_gb_IALU3tjjWoEC is the **1520 Aldine edition (Venice, heirs of Aldus Manutius and Andrea Torresano)**, *Adagiorum chiliades quatuor*; the Pandora passage ('pyxide pulcherrima quidem illa, sed intus omne calamitatum genus occultante… Redit Pandora, persuasoque Epimetheo pyxidem donat') is in its OCR. 'Hope at the lip of the box' is under the adage on hope ('fabula de Pandorae pyxide, in cuius summo labro sola spes haesit'). The adage number I.i.31 was not visible in the OCR: cite the adage by name.
79. [HEDGE] **The first edition of the Adagia, and why "box".** — Wikipedia "Pandora's box" (pointer only) — medium.
    - The adage was already in the Aldine edition of 1508. That point comes via Wikipedia and Panofsky and was not checked in an image of the 1508 edition.
    - Dora and Erwin Panofsky, *Pandora's Box* (1956), traced the change. M. L. West suggested Erasmus may have confused Pandora's jar with the box (pyxis) Psyche carries in Apuleius.
    - Both Panofsky and West are cited from secondary pointers only: UNVERIFIED at the source.
    - **Verifier [HEDGE]:** Panofsky: Dora and Erwin Panofsky, *Pandora's Box: The Changing Aspects of a Mythical Symbol* (1956; 2nd ed. 1962) has a chapter 'The Origin of the "Box": Erasmus of Rotterdam' (search-result level). Whether the Pandora story was already in the 1508 Aldine *Adagiorum chiliades tres* was not checked in a scan: print 'in the early 1500s'. West's Psyche suggestion: UNVERIFIED, do not print.
80. [FIXED] **A red-figure calyx-krater by the Niobid Painter (c. 460–450) shows the creation of Pandora with Zeus, Iris and other gods.** — Commons file info (licence checked: CC BY-SA 4.0, ArchaiOptix; description "creation of Pandora: Iris standing with kerykeion, Z[eus]…") — high for the file.
    - The British Museum record (BM 1856,1213.1) could not be opened (403), so the accession is UNVERIFIED.
    - **Verifier [FIXED]:** BM number now confirmed from the ArchaiOptix Commons description: London, British Museum **1856,1213.1 (Cat. Vases E 467)**, findspot Altamura, h. 49 cm; scene: Iris with kerykeion, Zeus seated, Poseidon with trident, Athena bringing a wreath to Pandora, Ares, Hermes, Hera. BM page itself not opened.

### 2F. The Five Races ("Ages")

81. [HEDGE] **Hesiod's word is γένος, "race" or "breed", not "age".** — W&D 109–201 (Greek checked) — high.
    - He describes five races made one after another.
    - Ovid later turned them into four metal *ages* (aetas): *Met.* 1.89–150.
    - **Verifier [HEDGE]:** W&D 109–201 (γένος 109, 143) Greek checked. Ovid's Latin: *aurea… aetas* (89), but *argentea proles* (114), *aenea proles* (125), *de duro… ferro* (127). Say 'Ovid's famous Golden Age'.
82. [OK] **The golden race** — W&D 109–126 — high.
    - It was made by the gods "in the time of Cronos when he was reigning in heaven". They "lived like gods without sorrow of heart".
    - Old age never weighed on them. They died as if overcome by sleep and became kindly spirits (daimones) on earth.
    - **Verifier [OK]:** W&D 109–126; 1914 wording confirmed.
83. [OK] **The silver race** — W&D 127–142 — high.
    - A child was raised by its mother for a hundred years, "an utter simpleton".
    - Once grown, they lived only a short time, in sorrow, because they would not honour the gods. Zeus put them away.
    - **Verifier [OK]:** W&D 127–142 (ἑκατὸν… ἔτεα 130); 1914 'an utter simpleton' confirmed.
84. [OK] **The bronze race** — W&D 143–155 — high.
    - It was made by Zeus "from ash-trees" (ἐκ μελιᾶν). Their armour, houses and tools were bronze, "and there was no black iron".
    - They loved war and destroyed each other, going down "to the dank house of chill Hades" nameless.
    - **Verifier [OK]:** W&D 143–155 (ἐκ μελιᾶν 145); 1914 wording confirmed.
85. [HEDGE] **The race of heroes ("demigods")** — W&D 156–173 — high.
    - They fought at seven-gated Thebes and at Troy "for rich-haired Helen's sake".
    - Some went to the Isles of the Blessed by deep-swirling Ocean.
    - Lines 169b–c (known from a papyrus and Proclus, per Evelyn-White's note) say Kronos rules over them there.
    - **This links the creation myths to the heroes of Chapters 8 and 10.**
    - **Verifier [HEDGE]:** W&D 156–173 Greek checked; 'rich-haired Helen' confirmed in 1914. The Kronos line: in the Perseus text it is line 169 ('Cronos rules over them') with 169a–d after it. Evelyn-White's 1914 note: the Kronos line is 'Preserved only by Proclus'; 'the four following lines occur only in Geneva Papyri No. 94'. Line numbering differs between editions: cite 'W&D, after line 169'.
86. [FIXED] **The iron race is Hesiod's own.** — W&D 174–201; EW1914 — high.
    - "Would that I were not among the men of the fifth generation, but either had died before or been born afterwards" (174–175).
    - He predicts a future when babies are born grey at the temples, children dishonour their parents, and Aidos (Shame) and Nemesis (Righteous Indignation) leave the earth for Olympus (180–201).
    - **Verifier [FIXED]:** W&D 174–178 (not 174–176) for the quoted sentence; Greek and 1914 English checked (Quotation 8).
87. [OK] **Ovid has four ages.** — Ovid *Met.* 1.89–150 (Latin: aurea 89, argentea 114, aenea 125, de duro… ferro 127) — high.
    - Golden, silver, bronze and iron. He drops Hesiod's heroes.
    - **Verifier [OK]:** Ovid Met. 1.89, 114, 125, 127 Latin checked.

### 2G. Deucalion's flood

88. [FIXED] **Hesiod (as quoted later) made Deucalion a son of Prometheus.** — Hesiod, *Catalogue of Women*, fr. 2–4 in Evelyn-White's numbering (Gutenberg #348 "Catalogue" fragments); fragment preserved by a scholiast — medium.
    - Fragments of the *Catalogue of Women* attributed to Hesiod mention Deucalion. One fragment (Evelyn-White fr. 82, quoted by Strabo 7.322) describes a people raised by Zeus out of stones from the earth (paraphrase, not a quotation).
    - Exact fragment numbers differ between editions, so check before printing.
    - **Verifier [FIXED]:** Before: Catalogue 'fr. 2–4'. After: Evelyn-White 1914 **fr. 1** (scholiast on Apollonius Rhodius 3.1086): 'Deucalion was the son of Prometheus and Pronoea… Hellen was the son of Deucalion and Pyrrha'. Fr. 82 (Strabo 7 p. 322) checked: the Leleges were 'stones gathered out of the earth… and they were called people'. Note Hesiod's Deucalion has a different mother (Pronoea) from any in the Theogony.
89. [OK] **Pindar tells the story briefly.** — Pindar, *Olympian* 9.41–53 (Greek checked; Svarlien English is CC BY-SA, so paraphrase only) — high.
    - Pyrrha and Deucalion came down from Parnassus and founded a people of stone without a marriage bed.
    - A play on λαός (people) and λᾶας (stone) is implied in the Greek. This is a paraphrase.
    - **Verifier [OK]:** Pindar Ol. 9.41–46 Greek checked (Pyrrha and Deucalion, λίθινον γόνον, λαοί). Paraphrase only.
90. [OK] **Apollodorus gives the fullest Greek version.** — Apd. 1.7.2 (Frazer) — high.
    - Deucalion (son of Prometheus) and Pyrrha (daughter of Epimetheus and Pandora) built a chest (λάρναξ) on Prometheus' advice when Zeus decided to destroy the bronze race.
    - They floated nine days and nine nights and landed on Parnassus.
    - Zeus allowed a wish. They threw stones over their heads: Deucalion's became men and Pyrrha's women. "Hence people were called metaphorically people (*laos*) from *laas*, 'a stone'" (Frazer, paraphrased).
    - Their son Hellen gives his name to the Hellenes (Greeks).
    - **Verifier [OK]:** Apd. 1.7.2 (Frazer) checked: chest, nine days and nights, Parnassus, laos/laas. Pyrrha daughter of Epimetheus and Pandora confirmed.
91. [OK] **Ovid's version: the "bones of the great mother" are stones.** — Ovid *Met.* 1.253–415 (Latin checked; More 1922) — high.
    - Deucalion and Pyrrha are the only good people left and land on Parnassus (316–319).
    - The oracle of Themis tells them to throw "your great mother's bones" behind them (383). They work out that this means the stones of Earth (393–394), and the stones become men and women (411–415).
    - **Verifier [OK]:** Ovid Met. 1.316–319, 381–383, 393–394, 411–415 Latin checked.
92. [HEDGE] **Flood stories from Mesopotamia (Atrahasis, Gilgamesh XI) and Genesis are often compared.** — no scholarly source opened this session — UNVERIFIED.
    - Mention only as a question ("Many ancient peoples told flood stories"), not as a borrowing claim.
    - **Verifier [HEDGE]:** No source opened by the verifier either. Keep to 'many ancient peoples told flood stories'.

---

## SPREAD 3 — GALLERY OF THE TWELVE OLYMPIANS

### 3A. Was there a fixed "Twelve"?

93. [OK] **The Greeks spoke of "the Twelve Gods", but WHO the twelve were varied.** — Phaedrus 247a (Fowler); theoi.com pages (Hestia, Dionysos) — high.
    - Plato's *Phaedrus* lists Zeus leading eleven divisions of gods, while "Hestia alone remains in the house of the gods". This is the "twelve great gods".
    - The usual modern list is Zeus, Hera, Poseidon, Demeter, Athena, Apollo, Artemis, Ares, Aphrodite, Hephaestus, Hermes, plus Hestia OR Dionysus.
    - Hades lived below and is usually not counted.
    - **Verifier [OK]:** Plato *Phaedrus* 246e–247a (Fowler, Perseus) checked: Zeus leads 'an army of gods and spirits, arrayed in eleven squadrons; Hestia alone remains in the house of the gods… the twelve great gods'.
94. [FIXED] **The Altar of the Twelve Gods in the Athenian Agora was dedicated by the younger Peisistratus, grandson of the tyrant, during his archonship.** — Thucydides 6.54.6 (Crawley, Perseus) — high.
    - Thucydides: Peisistratus son of Hippias, "who as archon dedicated the altar to the twelve gods in the market-place".
    - **Verifier [FIXED]:** Before: Crawley 'who as archon dedicated the altar…'. After, Crawley (Gutenberg #7142): 'who dedicated during his term of office the altar to the twelve gods in the market-place'. Thuc. 6.54.7 adds that the Athenian people later enlarged the altar and obliterated the inscription (also checked in the Hobbes text on Perseus).
95. [FIXED] **The altar's date and size.** — Laura M. Gadbery, "The Sanctuary of the Twelve Gods in the Athenian Agora: A Revised View", *Hesperia* (pp. 447ff.), https://www.ascsa.edu.gr/uploads/media/hesperia/148235.pdf — high.
    - The archonship is dated **522/1 BCE**.
    - The excavated sanctuary is a small enclosure. Its parapet sills form a rectangle about **9.35 m (E–W) × 9.85 m (N–S)**.
    - Volume and year (probably vol. 61, 1992) were not confirmed on the PDF pages I read: check before citing.
    - **Verifier [FIXED]:** Gadbery PDF checked: 522/1 B.C. and 9.35 m E–W × 9.85 m N–S. Citation completed: **L. M. Gadbery, *Hesperia* 61.4 (1992) 447–489** (Crossref DOI 10.2307/148235; first page 447 confirmed; end page from the PDF's 50 pages incl. plates, so cite '447ff.' if unsure).
96. [OK] **The altar was the zero-mile marker of Athens.** — Herodotus 2.7 (Godley, Perseus); Gadbery — high.
    - Herodotus measures the road "from the altar of the twelve gods at Athens" to Pisa/Olympia.
    - Gadbery calls the sanctuary the central point from which distances were measured.
    - Godley gives the distance in "miles"; the Greek has stades. Distance figures were not checked in Greek: medium.
    - **Verifier [OK]:** Hdt. 2.7.1–2 (Godley) checked: 'from the altar of the twelve gods at Athens to the temple of Olympian Zeus at Pisa'. Gadbery p. 447: 'the central marker for calculating distances from the city'. Do not print the distance (Godley converts to miles).
97. [OK] **It was also a place of refuge.** — Herodotus 6.108 (Godley); Gadbery — high.
    - The Plataeans sat as suppliants at the altar of the Twelve Gods when asking Athens for help (Herodotus 6.108).
    - **Verifier [OK]:** Hdt. 6.108.4 checked.
98. [HEDGE] **The inscribed base proves the dedication was to the Twelve Gods.** — Gadbery (citing IG I³ 951; Agora III no. 378) — high.
    - Excavated parts lie under the Athens–Piraeus railway; about nine-tenths of the sanctuary is under the tracks.
    - In 1934 the American School found a Pentelic marble statue base inscribed "Leagros, son of Glaukon, dedicated [this] to the Twelve Gods".
    - Reports of new work in 2011 when the tracks were lifted come from Wikipedia only: UNVERIFIED.
    - **Verifier [HEDGE]:** Gadbery pp. 447–448 checked: 'Nearly nine-tenths lies concealed beneath the Athens-Piraeus Electric Railway'; Leagros base text; excavated 1934. The footnote cites IG I 951 with a superscript the OCR does not show clearly (I² or I³): cite 'Agora III no. 378'. 2011 work: still UNVERIFIED.
99. [OK] **Herodotus believed the Greeks got the idea of twelve gods from Egypt.** — Herodotus 2.4 (Godley) — high for what he says.
    - He says the Egyptians "first used the names of twelve gods". His theory of Egyptian origins is not accepted today.
    - The modern rejection is my inference; no source on that was opened: medium.
    - **Verifier [OK]:** Hdt. 2.4.2 checked.
100. [HEDGE] **A Homeric Hymn has Hermes cut "twelve portions".** — HH4 to Hermes 128–129 (Greek δώδεκα μοίρας checked; EW1914) — medium for the interpretation.
     - Baby Hermes cuts the meat of Apollo's stolen cattle into twelve portions. Many scholars read this as an allusion to the Twelve Gods.
     - The scholarly interpretation was not checked in a source: medium.
     - **Verifier [HEDGE]:** HH4 128–129 Greek checked (δώδεκα μοίρας). The 'Twelve Gods' reading is an interpretation: 'perhaps one for each of the twelve gods'.
101. [HEDGE] **The Parthenon east frieze shows the gods seated in two groups, each recognisable by attributes.** — Museum of Classical Archaeology, Cambridge, cast page for Parthenon East Frieze, https://museum.classics.cam.ac.uk/ (node/3605) — high for the attributes, medium for the full roster.
     - Examples: Hermes with his hat on his knee, Hera lifting her veil, Hephaestus with a crutch, Zeus on an elaborate throne.
     - The common description is twelve Olympians with Dionysus included and Hestia absent. That full roster was not verified slab by slab (BM and Acropolis Museum pages blocked).
     - **Verifier [HEDGE]:** Not re-checked slab by slab. The usual identification (Hestia absent, Dionysus present) is common but should be printed as 'usually identified as'.
102. [HEDGE] **A 4th-century cylindrical "altar of the Twelve Gods" in the National Archaeological Museum, Athens shows the gods in relief.** — Commons file info: "Ancient Greece Marble Cylindrical altar of the Twelve Gods, found near the Agora, 350-340 BC.jpg" (CC0; also files named for Poseidon and Apollo) — medium.
     - Museum number not confirmed: UNVERIFIED.
     - **Verifier [HEDGE]:** Commons file confirmed: CC0 (Gary Todd), described as NAMA, 'Athens Stone Sculpture Gallery'. Inventory number still UNVERIFIED.

### 3B. Linear B: which names go back to the Mycenaeans (consistent with research/03-mycenaeans.md)

103. [HEDGE] **Zeus, Hera, Poseidon, Hermes, Artemis and Dionysus all appear on Linear B tablets (c. 1400–1200 BCE).** — Rutter, Aegean Prehistoric Archaeology Lesson 26 (as verified in research/03); Thomas G. Palaima, "Linear B Sources" (2004), appendix to Trzaskoma et al., *Anthology of Classical Myth* (Hackett), https://sites.utexas.edu/scripts/wp-content/uploads/sites/3428/2020/06/2004-TGP-LinearBSources.pdf — high.
     - Zeus: di-wo (Knossos, Pylos). Hera: e-ra (Pylos, Thebes). Poseidon: po-se-da-o (Pylos, Knossos). Hermes: e-ma-a₂ (Pylos). Artemis: a-ti-mi-te (Pylos). Dionysus: di-wo-nu-so (Pylos, Khania).
     - **Verifier [HEDGE]:** Palaima 2004 tables checked: Zeus (Knossos, Pylos, Thebes); Hera (Pylos, Thebes); Poseidon (Knossos, Pylos); Hermes (Knossos?, Pylos, Thebes); Artemis (Pylos); Dionysos (Knossos, Pylos, Khania; 'mostly in theophoric anthroponyms… and now at Khania and Pylos as a clear theonym'). Research/03 (verified) records Rutter's queries: Hermes (E-MA-A) with '?' and the Pylos Dionysos 'possibly a person'. Give Hermes ✓ with a footnote 'probably'.
103a. [OK] **Poseidon looks like the chief god at Pylos.** — Rutter L26 (via 03) — high.
     - Rutter calls him "evidently the most important deity at Pylos".
      - **Verifier [OK]:** Consistent with research/03 (Rutter L26 quoted there).
104. [OK] **Athena: maybe.** — Rutter L26; research/03 — medium.
     - Knossos has a-ta-na-po-ti-ni-ja, "Lady of Atana" or "Potnia of Atana". It *may* be the earliest form of Athena's name. Rutter marks it with "?".
     - **Verifier [OK]:** Palaima 2004: 'a-ta-na-po-ti-ni-ja (the Lady of Athens)'; Rutter '?' (research/03).
105. [HEDGE] **Ares and Apollo: only possible early forms of their names.** — Rutter L26; Palaima 2004 — medium.
     - Ares appears as a name or epithet ("Hermes Areias" at Pylos). Enyalios (later a title of Ares) appears at Knossos.
     - Apollo's name is *not* found. Paiawon (later Paian, a title of Apollo) appears at Knossos.
     - **Verifier [HEDGE]:** Palaima's table lists Ares at Knossos and Pylos (Pylos only in an epithet, 'Hermes Areias' on Tn 316 v.7); research/03 has Rutter's 'Ares?' at Knossos. Enualios and Paiawon at Knossos confirmed. Badge Ares '?' and Apollo '?' (Paiawon).
106. [OK] **Demeter, Aphrodite, Hephaestus and Hestia are NOT attested.** — Palaima 2004 — high.
     - Palaima: "Conspicuously absent… are Demeter, Aphrodite, Hephaistos (perhaps attested indirectly in a theophoric anthroponym), and Hestia."
     - The theophoric anthroponym is a personal name built on the god's name.
     - **Verifier [OK]:** Palaima 2004 quotation checked word for word.
107. [OK] **Dionysus is old.** — Palaima, "Linear B and the Origins of Greek Religion: di-wo-nu-so" (1998), https://sites.utexas.edu/scripts/wp-content/uploads/sites/3428/2020/05/1998-TGP-LinearBandtheOriginsofGreekReligion.pdf — high.
     - A tablet from Khania (Chania) in western Crete, KH Gq 5 (c. 1250 BCE), records honey sent to the shrine of Zeus: one amphora for Zeus and two for Dionysos.
     - This overturned the old view (Rohde: Thrace; Wilamowitz: Phrygia/Lydia) that Dionysus was a late foreign arrival.
     - Ventris and Chadwick (1956) had doubted the Pylos reading.
     - **A great "surprise" fact.**
     - **Verifier [OK]:** Palaima 1998 checked: KH Gq 5 'to the precinct of Zeus: Zeus 1 amphora of honey; to Dionysos 2 amphorae of honey'; destruction 'ca. 1250 B.C.E.'; Rohde (Thrace) and Wilamowitz (Phrygia and Lydia); Ventris and Chadwick, *Documents* (1956) 127.
108. [OK] **A Pylos tablet lists gold vessels for the gods.** — Palaima 2004 — high for the text, debated for the meaning.
     - PY Tn 316 lists offerings, e.g. "to Zeus GOLD BOWL 1 MAN 1, to Hera GOLD BOWL 1 WOMAN 1".
     - Some read the "man" and "woman" as human sacrifices. Palaima prefers attendants or bearers in a ritual procession.
     - Present it as an unsolved puzzle, not as sacrifice.
     - **Verifier [OK]:** Palaima 2004 checked: Tn 316 v.9 'to Zeus GOLD BOWL 1 MAN 1 to Hera GOLD BOWL 1 WOMAN 1'; he prefers a ritual procession with 'bearers'.
109. [HEDGE] **Hades and Persephone are not in either source's list.** — Rutter L26; Palaima 2004 (absence) — medium.
     - Proposed readings of Persephone in Linear B were not checked: UNVERIFIED. Say "not certainly attested".
     - **Verifier [HEDGE]:** Neither name is in Palaima's tables; the unexplained deity pe-re-*82 is listed at Pylos. Say 'not certainly attested'.

### 3C. Gallery entries

Common source for attributes, animals and plants: theoi.com pages opened this session. Base URL https://www.theoi.com/Olympios/ + ZeusGod.html, HeraGoddess.html, PoseidonGod.html, DemeterGoddess.html, AthenaGoddess.html, ApollonGod.html, ArtemisGoddess.html, AresGod.html, AphroditeGoddess.html, HephaistosGod.html, HermesGod.html, DionysosGod.html, HestiaGoddess.html. Hades and Persephone are at https://www.theoi.com/Khthonios/HaidesGod.html and PersephoneGoddess.html.

Theoi is a specialist compendium (rank 1–2 per README), but its sacred-animal and plant lists gather late and Roman sources as well. **Confidence for symbols is medium unless a primary text is given.** Sanctuaries marked (M) are from my general reading of the theoi cult pages; those marked UNVERIFIED should be checked against the Oxford Classical Dictionary.

**Linear B key:** ✓ = name attested; ? = uncertain; ✗ = not attested (Palaima 2004; Rutter L26).

#### Zeus — Ζεύς (Zeús) — Roman Jupiter
110. [HEDGE] **Domains:** sky, weather, thunder, kingship, justice, guest-friendship (Zeus Xenios), oaths. **Attributes:** thunderbolt, sceptre, eagle. **Animals:** eagle, bull. **Plants:** oak (holm oak), olive. — theoi ZeusGod — medium (symbols); high (thunderbolt: Th. 141, 504–506).
     - **Verifier [HEDGE]:** Thunderbolt: Th. 141, 504–506 (OK). Eagle: Il. 24.310–311 (the bird 'dearest to you' of Zeus; Greek checked). Oak: the oak oracle at Dodona, Od. 14.327–328 (Greek checked). Bull: Europa (CMA 1929.978). **Drop olive and holm oak** (theoi only).
111. [OK] **Sanctuaries:** Olympia, where the great temple and Olympic Games were his (Pausanias Book 5, opened); Dodona, his oak oracle (M; UNVERIFIED locus). — medium.
     - **Verifier [OK]:** Olympia: Pleiades 570531 ('Ancient sanctuary of Zeus and home of the ancient Olympic games'). Dodona: Il. 16.233–235 (Achilles prays to 'Zeus, lord of Dodona'); Hdt. 2.52.2 (the oldest oracle in Greece). Both Greek/English checked.
112. [OK] **One myth: the Cretan childhood and the stone** — Th. 468–500 — high. (Alternatives: Europa and the bull, Cleveland oinochoe 1929.978.)
     - **Verifier [OK]:** Th. 468–500 Greek checked.
113. [HEDGE] **Linear B:** ✓ di-wo (𐀇𐀺) — high. **In Homer:** "father of gods and men" and cloud-gatherer. He holds a golden scale to weigh fates (Il. 22.209–213; Greek seen, not separately quoted: medium). He agrees at once to Athena's plea to bring Odysseus home (Od. 1.76–79; 5.21–31; see research/00). — high.
     - **Verifier [HEDGE]:** Il. 22.209–210 (χρύσεια… τάλαντα) Greek checked. Murray usually renders the formula 'father of men and gods' (11 times in the Iliad scans), not 'father of gods and men': quote Murray's order. Od. 1.76–79, 5.21–31: consistent with research/00 summary 27.

#### Hera — Ἥρα (Hḗra) — Roman Juno
114. [HEDGE] **Domains:** marriage, women, queen of the gods. **Attributes:** crown (polos/stephane), sceptre, veil. **Animals:** cow, cuckoo, peacock (peacock is later and linked with Samos), lion. **Plant:** pomegranate. — theoi HeraGoddess — medium.
     - **Verifier [HEDGE]:** Crown and sceptre: Hera Barberini (Roman copy). 'Ox-eyed' is a Homeric epithet, not a sacred cow. **Drop cuckoo, lion and pomegranate** unless an ancient locus is found; peacock only as 'later, linked with Samos' (not checked).
115. [FIXED] **Sanctuaries:** Argos (the Heraion) and Samos (M); Olympia, where the Heraion is described by Pausanias 5.16–17 (book opened, loci not rechecked). — medium.
     - **Verifier [FIXED]:** Loci supplied: Argos, Hdt. 1.31.2 (festival and temple of Hera at Argos; Argive Heraion Pleiades 570289); Samos, Hdt. 3.60.4 ('the greatest of all the temples of which we know'; Pleiades 599641); Olympia, Paus. 5.16.1 (temple of Hera, Doric, 169 × 63 ft). All checked.
116. [OK] **One myth:** in Homer she borrows Aphrodite's love-charm and lulls Zeus to sleep on Mount Ida so Poseidon can help the Greeks (Il. 14.153–353; key lines 14.197–223, 14.292–353, Greek checked). — high.
    - She bribes Sleep with the Grace Pasithea as a bride (14.267–276).
     - **Verifier [OK]:** Il. 14.153–353 Greek checked; Pasithea 14.276.
117. [OK] **Linear B:** ✓ e-ra (𐀁𐀨) at Pylos, named with Zeus; also Thebes (Palaima). — high. **In Homer:** "ox-eyed" (βοῶπις) and "white-armed". She hates Troy. She brought the Argo safely past the Clashing Rocks "because Jason was dear to her" (Od. 12.69–72, Greek checked). — high.
     - **Verifier [OK]:** Od. 12.69–72 Greek checked; Murray 'for that Jason was dear to her' (1919 scan). Palaima: Hera at Pylos and Thebes.

#### Poseidon — Ποσειδῶν (Poseidôn) — Roman Neptune
118. [HEDGE] **Domains:** sea, earthquakes ("Earth-Shaker", Ennosigaios), horses. **Attributes:** trident. **Animals:** horse, bull, dolphin. **Plants:** pine, and wild celery for Isthmian victors' crowns. — theoi PoseidonGod; Th. 456 ("loud-crashing Earth-Shaker") — medium/high.
     - **Verifier [HEDGE]:** Trident: Apd. 1.2.1; Niobid krater (Poseidon with trident). Pine: Paus. 2.1.7 ('pine trees growing in a row' in the Isthmian sanctuary). Earth-Shaker: Th. 456. **Drop** wild-celery crowns, bull and dolphin as 'sacred animals' (theoi only), or say 'often shown with horses and dolphins'.
119. [HEDGE] **Sanctuaries:** Isthmia (Isthmian Games), Cape Sounion (M; UNVERIFIED locus). — medium.
     - **Verifier [HEDGE]:** Isthmia OK: Paus. 2.1.7 (sanctuary of the god, statues of Isthmian victors, images of Poseidon and Amphitrite); Pleiades 570316. Sounion: Paus. 1.1.1 mentions a temple of **Athena** of Sunium on the peak; Od. 3.278 calls Sounion 'holy'. The marble temple on the cape is generally identified as Poseidon's, but no source for that was opened: print 'Cape Sounion (temple usually identified as Poseidon's)'.
120. [FIXED] **One myth:** with Apollo he built Troy's walls for King Laomedon, who then cheated them of their wages (Il. 21.441–457, Greek checked). — high.
    - Also Hesiod: Poseidon fitted the bronze gates of Tartarus (Th. 732–733).
     - **Verifier [FIXED]:** Il. 21.441–449 Greek checked. Before: 'with Apollo he built Troy's walls'. After: in Iliad 21 Poseidon says *he* built the wall while Apollo herded Laomedon's cattle on Ida (446–449); at Il. 7.452–453 Poseidon says he and Apollo built it together. Th. 732–733 bronze gates confirmed.
121. [OK] **Linear B:** ✓ po-se-da-o (𐀡𐀮𐀅𐀃), the most prominent god at Pylos — high.
    - **In Homer:** the Odyssey's divine antagonist. All the gods pitied Odysseus "save Poseidon" (Od. 1.19–21, Murray). His grudge is for blinding Polyphemus (1.68–75).
    - He never meets Odysseus face to face (see research/00). Ino-Leucothea rescues Odysseus from the storm Poseidon sends (5.282–353).
     - **Verifier [OK]:** Od. 1.19–21 Murray 'pitied him save Poseidon' (1919 scan) and 1.68–75 Greek checked; consistent with research/00 summary 28.

#### Demeter — Δημήτηρ (Dēmḗtēr) — Roman Ceres
122. [HEDGE] **Domains:** grain, harvest, agriculture; the Eleusinian Mysteries. **Attributes:** sheaf of wheat, torch, crown, sceptre. **Animals:** pig, snake. **Plants:** wheat, poppy, mint. — theoi DemeterGoddess — medium.
     - **Verifier [HEDGE]:** Sheaf: Great Eleusinian Relief (Commons: 'receiving wheat sheaves from Demeter'). Torch: HH2 47–48 (αἰθομένας δαΐδας). Pig: CMA 1926.521 'Figurine of Demeter with Pig'. **Drop** poppy, mint and snake (theoi only).
123. [OK] **Sanctuary:** Eleusis near Athens (HH2 to Demeter 270–274 and 296–302: she orders a temple built above the spring; Greek checked). — high.
     - **Verifier [OK]:** HH2 270–274 Greek checked (temple and altar above the spring Callichorus); Eleusis Pleiades 579920.
124. [OK] **One myth: the search for Persephone** — HH2 (495 lines) — high.
    - Aidoneus (Hades) seized the girl with Zeus' consent (1–3; 9). Demeter searched for nine days with torches (47–50).
    - She nursed the baby Demophon at Eleusis (231–255). She caused a year without crops (305–313), until Zeus sent Hermes.
    - Persephone had eaten a pomegranate seed (371–374; 411–413), so she must spend **a third of the year** below (398–400; 445–447).
     - **Verifier [OK]:** HH2 Greek checked: 2–3, 19–20, 47–50, 305–307, 371–374 and 411–413 (a single seed, ῥοιῆς κόκκον), 398–400 and 445–447 (a third of the year). 495 lines.
125. [FIXED] **Linear B:** ✗ (Palaima 2004: "conspicuously absent") — high.
    - **In Homer:** a minor figure. Demeter lay with Iasion "in a thrice-ploughed fallow field", and Zeus killed him with a thunderbolt (Od. 5.125–128, Greek checked). — high.
     - **Verifier [FIXED]:** Od. 5.125–128 Greek checked. Murray's wording is 'in the thrice-ploughed fallow land', not 'field'.

#### Athena — Ἀθηνᾶ (Athēnâ), also Pallas Athene — Roman Minerva
126. [HEDGE] **Domains:** wisdom, strategy and defensive war, crafts (weaving, pottery), protector of cities, especially Athens. **Attributes:** helmet, spear, shield, aegis with Gorgon head. **Animal:** owl. **Plant:** olive. — theoi AthenaGoddess — medium.
    - The owl appears on Athenian coins: Cleveland owl tetradrachm 1941.296.
     - **Verifier [HEDGE]:** Owl: CMA 1941.296 tetradrachm ('Head of Athena / Owl', 449–440 BCE). Olive: not checked at an ancient locus; keep as 'the olive, her gift to Athens (legend)'.
127. [OK] **Sanctuaries:** the Acropolis of Athens (Parthenon, Erechtheion; Chapter 27). — high (general).
     - **Verifier [OK]:** General.
128. [OK] **One myth: born fully armed from Zeus' head** — HH28 (Greek checked; EW1914); Th. 924–926; Apd. 1.3.6 — high.
    - Olympus reeled, the sea heaved, and Helios stopped his horses until she took off her armour.
    - Apollodorus adds that Prometheus or Hephaestus split Zeus' head with an axe.
     - **Verifier [OK]:** HH28.4–16 Greek checked (Helios stops his horses 13–14); Apd. 1.3.6 checked.
129. [OK] **Linear B:** ? a-ta-na-po-ti-ni-ja (𐀀𐀲𐀙𐀡𐀴𐀛𐀊), "Lady of Atana", at Knossos — medium.
    - **In Homer:** "grey-eyed" (γλαυκῶπις). She is Odysseus' constant helper in the Odyssey.
    - She admits she stayed away during his wanderings because she would not fight her father's brother Poseidon (Od. 13.341–343; 6.329–331; see research/00). — high.
     - **Verifier [OK]:** Palaima 2004; research/03 (both '?').

#### Apollo — Ἀπόλλων (Apóllōn) — Roman Apollo
130. [HEDGE] **Domains:** prophecy, music and the lyre, archery, healing and plague, light; leader of the Muses. **Attributes:** lyre, bow, laurel wreath. **Animals:** swan, raven, wolf (UNVERIFIED for wolf in the theoi text I saved). **Plants:** laurel (bay), cypress. — theoi ApollonGod — medium.
     - **Verifier [HEDGE]:** Lyre and bow: HH3, HH4, Il. 1.43–52. **Drop** swan, raven, wolf and cypress (theoi only). Laurel at Delphi: not checked at a locus; acceptable as 'laurel'.
131. [OK] **Sanctuaries:** Delphi (oracle; Chapter 12) and Delos (his birthplace) — HH3 to Apollo (Greek file checked: Delian part, then Pythian part with the founding of Delphi) — high.
     - **Verifier [OK]:** HH3 (Delian and Pythian parts); Delphi Pleiades 540726; Delos Pleiades 599587.
132. [OK] **One myth:** the baby Hermes steals Apollo's cattle, and Apollo receives the lyre as compensation (HH4, EW1914). — high.
    - Or: Apollo shooting plague-arrows into the Greek camp (Il. 1.43–52, Greek checked). — high.
     - **Verifier [OK]:** HH4; Il. 1.43–52.
133. [OK] **Linear B:** ✗ for "Apollo"; Paiawon (Paian) at Knossos may be related — medium.
    - **In Homer:** he sides with Troy in the Iliad. The suitors are killed on his feast day, and Odysseus prays to him before the first shot (Od. 20.276–278; 21.258–259; 22.7, Greek checked). — high.
     - **Verifier [OK]:** Od. 20.276–278, 21.258–259, 22.7 Greek checked.

#### Artemis — Ἄρτεμις (Ártemis) — Roman Diana
134. [OK] **Domains:** hunting, wild animals, wilderness, childbirth, girls before marriage. **Attributes:** bow and quiver, short tunic. **Animal:** deer (stag). — theoi ArtemisGoddess — medium.
     - "Mistress of animals" (πότνια θηρῶν) is Homer's phrase at Il. 21.470 (Greek checked). — high.
     - **Verifier [OK]:** Il. 21.470 πότνια θηρῶν checked. Deer: CMA 1989.72 'Artemis and Stag' (note: Etruscan or Faliscan, c. 350 BCE) and Diana of Versailles ('Artemis with a hind').
135. [HEDGE] **Sanctuaries:** Brauron in Attica; Ephesus (the Artemision, one of the Seven Wonders) (M; UNVERIFIED locus). — medium.
     - **Verifier [HEDGE]:** Brauron: Hdt. 6.138.1 (Athenian women 'celebrating the festival of Artemis at Brauron'); Pleiades 579879. Ephesus: Hdt. 1.26.2 (temple of the goddess); Pleiades 599612. 'One of the Seven Wonders' not checked: say 'later counted among the Seven Wonders'.
136. [OK] **One myth:** in the Iliad she fights Hera, who boxes her ears with her own bow and arrows; Artemis runs crying to Zeus (Il. 21.479–513, Greek checked). — high.
     - Funny and surprising. Alternative: Leto's twins (Th. 918–920).
     - **Verifier [OK]:** Il. 21.479–513 (boxing at 489–492) Greek checked.
137. [OK] **Linear B:** ✓ a-ti-mi-te (Pylos) — high. **In Homer:** Odysseus compares Nausicaa to Artemis (Od. 6.149–152, Greek checked). — high.
     - **Verifier [OK]:** Od. 6.149–152 Greek checked; Palaima: Artemis at Pylos.

#### Ares — Ἄρης (Árēs) — Roman Mars
138. [HEDGE] **Domains:** war's violence and slaughter. **Attributes:** helmet, spear, shield. **Animals:** serpent, dog, vulture (theoi). — theoi AresGod — medium.
     - **Verifier [HEDGE]:** Helmet, spear, shield: OK. **Drop** serpent, dog and vulture (theoi only).
139. [FIXED] **Sanctuaries:** few major ones. Theoi notes a temple in the Athenian Agora (M; UNVERIFIED). — low-medium.
     - **Verifier [FIXED]:** Before: 'few major ones… theoi notes a temple in the Athenian Agora (UNVERIFIED)'. After: Paus. 1.8.4 (Jones) checked: in the Agora 'is a sanctuary of Ares', with a statue of Ares by Alcamenes.
140. [FIXED] **One myth:** wounded by Diomedes with Athena's help, he bellows "as loud as nine thousand or ten thousand warriors" and flees to Olympus. There Zeus calls him the most hateful of gods (Il. 5.855–898, Greek checked). — high.
     - **Verifier [FIXED]:** Il. 5.855–898 Greek checked. Murray's wording (vol. 1 scan): 'brazen Ares bellowed loud as nine thousand warriors or ten thousand cry in battle'; Zeus: 'most hateful to me art thou of all the gods' is Greek 5.890 (Murray's exact words not copied: paraphrase).
141. [HEDGE] **Linear B:** ? Ares appears only in an epithet or name; Enyalios appears at Knossos — medium.
     - **In Homer:** son of Zeus and Hera (Il. 5.892–898). Caught in bed with Aphrodite in Hephaestus' golden net (Od. 8.266–366). — high.
     - **Verifier [HEDGE]:** See claim 105 (Ares '?' at Knossos). Il. 5.892–896 and Od. 8.266–366 Greek checked.

#### Aphrodite — Ἀφροδίτη (Aphrodítē) — Roman Venus
142. [HEDGE] **Domains:** love, desire, beauty. **Attributes:** mirror, apple; scallop shell (later); Eros as companion. **Animals:** dove, sparrow, goose. **Plants:** myrtle, rose. — theoi AphroditeGoddess — medium.
     - **Verifier [HEDGE]:** Eros as companion: Th. 201; CMA 1924.534 'Aphrodite and Eros'. Dove, mirror, apple, myrtle, rose, sparrow, goose: theoi only; keep only 'dove (often)' if needed, or drop.
143. [OK] **Sanctuaries:** Paphos in Cyprus (Od. 8.362–363: after the net episode she goes to her precinct and altar at Paphos, Greek checked); Cythera (Th. 192–198). — high.
     - **Verifier [OK]:** Od. 8.362–363 Greek checked (Paphos, precinct and altar); Th. 192–193. Palaipaphos Pleiades 707596.
144. [OK] **One myth:** born from the sea foam (Th. 188–200) — or, in Homer, the daughter of Zeus and Dione (Il. 5.370–371). — high.
     - **Two incompatible births: a perfect diagram point.**
     - **Verifier [OK]:** Th. 188–200; Il. 5.370–371 Greek checked (Dione her mother); Apd. 1.3.1 also gives Zeus + Dione.
145. [HEDGE] **Linear B:** ✗ (Palaima) — high.
     - **In Homer:** Diomedes wounds her hand (Il. 5.330–351). The gods' blood is ichor, because gods "eat not bread, neither drink flaming wine" (Il. 5.339–342, Greek checked; Murray wording not checked in scan — quote only after checking). — high for content.
     - **Verifier [HEDGE]:** Il. 5.330–351 and 339–342 Greek checked. Murray (vol. 1 scan): 'the ichor, such as floweth in the blessed gods; for they eat not bread neither drink flaming wine' (no comma; 'wine' falls after a page break and is assumed from the Greek οἶνον).

#### Hephaestus — Ἥφαιστος (Hḗphaistos) — Roman Vulcan
146. [OK] **Domains:** fire, the forge, metalwork, craftsmen. **Attributes:** hammer, tongs, workman's cap (pilos); lame. **Animal:** donkey (he rides one in the "Return of Hephaestus" scenes). — theoi HephaistosGod — medium. Vase: Met 08.258.22 (CC0; tags confirm Hephaistos, Dionysos, donkeys).
     - **Verifier [OK]:** Lame: Il. 18.397 (χωλόν). Donkey: Met 08.258.22 confirmed (Eretria Painter chous, c. 430–420 BCE, isPublicDomain true).
147. [HEDGE] **Sanctuaries:** Lemnos, where he fell (Il. 1.593); Athens, where the temple above the Agora (the "Hephaisteion") is widely identified as his (UNVERIFIED in what I opened). — medium.
     - **Verifier [HEDGE]:** Lemnos: Il. 1.593 checked. Athens: Paus. 1.14.6 checked ('Above the Cerameicus and the portico called the King's Portico is a temple of Hephaestus'); that the standing temple is this one is the usual modern identification: 'usually identified'.
148. [OK] **One myth: the automata.** — Il. 18.373–377 and 417–420; Murray 1925 scan — high.
     - He builds twenty tripods on golden wheels that roll to the gods' assembly by themselves.
     - He also has golden handmaidens "in the semblance of living maids" who can think and speak.
     - **The first robots in literature: a big hit with teens.**
     - **Verifier [OK]:** Il. 18.373–377 Greek; 18.417–420 Murray wording confirmed (vol. 2 scan).
149. [OK] **Two different falls.** — Il. 1.590–594; Il. 18.394–399 (Greek checked) — high.
     - Il. 1: Zeus threw him from heaven. He fell all day and landed on Lemnos at sunset, "and but little life was in me".
     - Il. 18: his mother Hera threw him out because he was lame. Thetis and Eurynome caught him and hid him for nine years, while he made jewellery in a cave by Ocean.
     - **Verifier [OK]:** Il. 1.590–594 and 18.394–400 Greek checked; Murray 'but little life was in me' confirmed.
150. [OK] **Linear B:** ✗ (Palaima: perhaps only inside a personal name) — high.
     - **In Homer:** son of Zeus and Hera (Il. 1.577–578, where he calls Zeus "father"; Greek checked). His wife is Charis in Il. 18.382–383 but Aphrodite in Od. 8.266ff. — high.
     - **Verifier [OK]:** Il. 1.577–578 checked. Frazer's note to Apd. 1.3.5 observes that 'father' here may be Zeus' general title: say 'Homer seems to make him the son of Zeus and Hera'. Il. 18.382–383 (Charis) checked.

#### Hermes — Ἑρμῆς (Hermês) — Roman Mercury
151. [HEDGE] **Domains:** messenger and herald, travellers, merchants and thieves, luck, herdsmen; guide of the dead (psychopompos). **Attributes:** kerykeion (herald's staff, Latin caduceus), winged sandals, petasos (travel hat). **Animals:** ram, tortoise (lyre). — theoi HermesGod — medium.
     - **Verifier [HEDGE]:** Kerykeion, petasos, winged boots: standard in vase painting. Ram: the Sosias cup (Berlin F 2278) shows 'Hermes carrying ram' (Beazley Archive record 200108, search-result level). Tortoise: HH4. Psychopompos: Od. 24.1–5 checked.
152. [HEDGE] **Sanctuary:** Mount Cyllene in Arcadia, his birthplace (HH4 2–7, Greek checked). Herms (stone pillars with his head) stood at doors and crossroads in Athens (theoi). — high / medium.
     - **Verifier [HEDGE]:** Cyllene: HH4 2–7 Greek checked; Pleiades 570391. Herms: not checked at an ancient locus (Thuc. 6.27, not opened).
153. [OK] **One myth: his first day (HH4).** — HH4 17–19 (EW1914); HH4 24–61 and 128–129 — high.
     - "Born with the dawning, at mid-day he played on the lyre, and in the evening he stole the cattle of far-shooting Apollo."
     - He invents the lyre from a tortoise shell. He drives the cattle backwards to fool trackers, and he cuts the meat into twelve portions.
     - **Verifier [OK]:** HH4 17–19 Greek and 1914 English checked; 128–129 checked.
154. [HEDGE] **Linear B:** ✓ e-ma-a₂ (Pylos) — high.
     - **In Homer:** the gods' messenger to Calypso (Od. 5.28–148). He gives Odysseus moly, black at the root with a milk-white flower (Od. 10.302–306).
     - He leads the suitors' souls to Hades with his golden wand (Od. 24.1–5). He is called "Argeiphontes". — high.
     - **Verifier [HEDGE]:** Linear B: see claim 103 (Hermes probably). Od. 5.28–148, 10.302–306, 24.1–5 Greek checked.

#### Dionysus — Διόνυσος (Diónysos) — Roman Bacchus / Liber
155. [HEDGE] **Domains:** wine, vegetation and the vine, ecstasy, theatre. **Attributes:** thyrsus (fennel staff topped with a pine cone), kantharos (two-handled cup), ivy wreath; satyrs and maenads around him. **Animals:** panther (leopard), bull, snake, donkey. **Plants:** vine, ivy. — theoi DionysosGod — medium.
     - **Verifier [HEDGE]:** Thyrsus, kantharos, ivy, vine: standard. Donkey: CMA 1929.912 ('Dionysos on Donkey'). Panther, bull and snake are theoi-level: say 'often with leopards or panthers in later art'.
156. [HEDGE] **Sanctuaries:** Athens, the theatre of Dionysus and the City Dionysia (Chapter 28); Delphi, where he shared the sanctuary in winter (theoi, M; UNVERIFIED locus). — medium.
     - **Verifier [HEDGE]:** Athens, Theatre of Dionysus: general. Delphi in winter: no ancient locus opened (Plutarch, *On the E at Delphi* 9, is the usual source): UNVERIFIED, omit.
157. [OK] **One myth: the pirates.** — HH7 (Greek checked; EW1914) — high.
     - Tyrrhenian pirates kidnap him. Wine flows over the ship, and vines and ivy grow up the mast. He becomes a lion, and the terrified pirates leap overboard and become dolphins.
     - Only the helmsman, who had warned them, is spared.
     - The Exekias cup in Munich (Commons, CC BY 2.5) shows Dionysus in a ship with vines and dolphins.
     - **Verifier [OK]:** HH7 Greek checked (wine 35, vine 39, ivy 40, lion 44, a bear too, dolphins 53, helmsman spared 53–54). Exekias cup: Commons CC BY 2.5, 'Dionysos in a ship, sailing among dolphins'.
158. [OK] **Linear B:** ✓ di-wo-nu-so (𐀇𐀺𐀝𐀰𐀍 for the genitive di-wo-nu-so-jo) at Pylos and Khania (Palaima 1998, 2004) — high.
     - Research/03 notes that Rutter (L26) thought one Pylos instance might be a personal name. Palaima 2004 calls it "a clear theonym" at Khania and Pylos.
     - **Verifier [OK]:** Palaima 1998 and 2004.
159. [FIXED] **In Homer:** barely there. — Il. 6.130–140; Il. 14.325; Od. 24.73–75 (Greek checked) — high.
     - The Thracian king Lycurgus attacked his nurses, and the baby god hid in the sea with Thetis (Il. 6.130–140). He is Semele's son, "a joy to mortals" (Il. 14.325).
     - In the Odyssey he gave the golden urn that holds Achilles' bones (Od. 24.73–75).
     - Hesiod: son of Zeus and Semele, "a mortal woman an immortal son. And now they both are gods" (Th. 940–942).
     - He is the only Olympian with a mortal mother.
     - **Verifier [FIXED]:** Il. 6.130–140, 14.325, Od. 24.73–75 Greek checked. Murray's wording is 'Semele bare Dionysus, **the** joy of mortals', not 'a joy to mortals'. Th. 940–942 confirmed in the 1914 scan. 'Only Olympian with a mortal mother': true of the usual twelve; Heracles is not counted.

#### Hestia — Ἑστία (Hestía) — Roman Vesta
160. [HEDGE] **Domains:** the hearth of each home and the common hearth of each city (prytaneion). She receives the first and last offering. **Attributes:** veil, staff. **Animal:** pig (sacrifice). **Plant:** chaste-tree (theoi). — theoi HestiaGoddess; HH29 — medium/high.
     - HH29 (EW1914): she receives the first and last libation at feasts. Evelyn-White's footnote to Th. 454 equates her with Vesta.
     - **Verifier [HEDGE]:** HH29.1–6 Greek checked ('first and last'). Veil: Hestia Giustiniani. **Drop** pig and chaste-tree (theoi only).
161. [OK] **One myth:** Poseidon and Apollo both wanted to marry her. She swore by Zeus' head to stay a virgin for ever. Zeus gave her the centre of every house and "the richest portion" of sacrifices (HH5 to Aphrodite 21–32, Greek checked; EW1914). — high.
     - **Puzzle:** HH5 22–23 calls her "first-born child of wily Cronos and youngest too". She was swallowed first and disgorged last, so she was "born twice".
     - **Verifier [OK]:** HH5 21–32 Greek and 1914 English checked.
162. [FIXED] **Linear B:** ✗ (Palaima) — high.
     - **In Homer: she does not exist as a goddess.** ἱστίη appears only as the common word "hearth", in Odysseus' oath "by the hearth of noble Odysseus" (Od. 14.158–159; 17.155–156; 19.303–304; 20.230–231, Greek checked). — high.
     - She often drops out of the Twelve in favour of Dionysus (no ancient source opened that says she "gave up her seat"). **The "Hestia gave her throne to Dionysus" story is a modern invention or embellishment: UNVERIFIED**, and do not print it as ancient.
     - **Verifier [FIXED]:** Od. 14.158–159, 17.155–156, 19.303–304, 20.230–231 Greek checked (ἱστίη as 'hearth'). **Origin of the 'Hestia gave her seat to Dionysus' story found:** Robert Graves, *The Greek Myths* (1955), §27.k: 'The self-effacing goddess Hestia resigned her seat at the high table in his favour'; and §27 n. 5: Dionysus 'ousted Hestia from her position as one of the Twelve Olympians at the close of the fifth century BC'. No ancient source; Graves' book is notorious for unsourced reconstructions. Print it only as 'a modern story: the earliest version found is in the poet Robert Graves' *The Greek Myths* (1955)'.

#### Hades — ᾍδης / Ἀΐδης (Hā́idēs / Aḯdēs), also Aidoneus, Plouton — Roman Pluto, Dis
163. [HEDGE] **Domains:** ruler of the underworld and the dead; wealth beneath the earth (as Plouton, "the Wealthy"). **Attributes:** sceptre (bird-tipped), helmet of invisibility (Apd. 1.2.1); cornucopia as Plouton. **Plants:** asphodel, mint, white poplar (theoi). — theoi HaidesGod — medium.
     - **Verifier [HEDGE]:** Helmet: Apd. 1.2.1; also Il. 5.845 (Athena puts on 'the cap of Hades' to be invisible; Greek checked). **Drop** bird-tipped sceptre, cornucopia, asphodel, mint and poplar (theoi only).
164. [OK] **He is a ruler of the dead, not Death itself, and not a devil.** — Il. 9.158–159 (Murray 1924 scan); Th. 211–212 and 758–766; Il. 16.671–672 — high.
     - Death is Thanatos, Night's son and Sleep's twin (Th. 211–212; 758–766; Il. 16.671–672).
     - Homer: "Hades, I ween, is not to be soothed, neither overcome, wherefore he is most hated by mortals of all gods" (Il. 9.158–159, Murray 1924).
     - In Il. 20.61–65 he leaps from his throne in terror that Poseidon's earthquake will split the ground open and reveal his gloomy house.
     - Heracles shot him with an arrow, and he went to Olympus for healing (Il. 5.395–402, Greek checked).
     - **Verifier [OK]:** Il. 9.158–159 Murray (vol. 1 scan) confirmed; Th. 211–212, 758–766; Il. 16.671–672; Il. 20.61–65 and 5.395–397 Greek checked.
165. [OK] **Myth:** the abduction of Persephone — HH2; Th. 912–914 ("whom Aidoneus carried off from her mother; but wise Zeus gave her to him", EW1914) — high. See section 9.
     - **Verifier [OK]:** Th. 912–914 Greek and 1914 English checked.
166. [OK] **Linear B:** not found in the sources opened. Chapter 11 covers the Underworld.
     - **Verifier [OK]:** Absent from Palaima's tables.

#### Persephone — Περσεφόνη (Persephónē), also Kore, "the Maiden" — Roman Proserpina
167. [HEDGE] **Domains:** queen of the underworld; with Demeter, the growth of grain; the Eleusinian Mysteries. **Attributes:** torch, pomegranate, sheaf. — theoi PersephoneGoddess; HH2 — medium/high.
     - **Verifier [HEDGE]:** Torch and sheaf (Eleusinian relief); pomegranate from HH2. Fine with 'often'.
168. [OK] **Parents:** Zeus and Demeter (Th. 912–913). Apollodorus 1.3.1 also reports a variant making her the daughter of Zeus and **Styx**. — high.
     - **Verifier [OK]:** Th. 912–913; Apd. 1.3.1 checked ('by Styx he had Persephone'). Homer agrees with Hesiod: 'Persephone, daughter of Zeus' (Od. 11.217, Greek checked).
169. [OK] **In Homer:** she is the "dread" queen of the dead in Odysseus' underworld visit (Od. 10.491 and 10.509; 11.213–217, 11.226, 11.635; Greek checked for her name in Books 10–11). — high.
     - Locri Epizephyrii pinakes (votive plaques) show her enthroned with Hades. Commons files are listed under Images.
     - **Verifier [OK]:** Od. 10.491, 10.509, 11.213–217, 11.225–226, 11.633–635 Greek checked.

---

## SPREAD 4 — THE FAMILY TREE AND THE LESSER POWERS

### 4A. Diagram data: parent–child links (source for each)

Format: PARENT(S) → CHILD(REN) — source — note. "H" = Hesiod's Theogony; "Hom" = Homer.

**Generation 0: from nothing**
- [HEDGE] (no parent) → Chaos, Gaia, Tartarus, Eros — Th. 116–120. *Verifier:* Greek checked. Hesiod says Chaos 'came to be' first, then Gaia, Tartarus and Eros; no parent is named for any of them. Draw them as four separate starting points, not as children of Chaos.
- [OK] Chaos → Erebus, Nyx (Night) — Th. 123. *Verifier:* ἐκ Χάεος checked.
- [OK] Nyx + Erebus → Aether, Hemera (Day) — Th. 124–125.
- [OK] Gaia (alone) → Ouranos, Ourea (Mountains), Pontus — Th. 126–132. *Verifier:* 'without sweet union of love' (132) checked; the Nymphs are not born here (see claim 11).

**Generation 1: Gaia + Ouranos**
- [OK] Gaia + Ouranos → 12 Titans: Oceanus, Coeus, Crius, Hyperion, Iapetus, Theia, Rhea, Themis, Mnemosyne, Phoebe, Tethys, Kronos — Th. 133–138.
- [OK] Gaia + Ouranos → Cyclopes Brontes, Steropes, Arges — Th. 139–146.
- [OK] Gaia + Ouranos → Hundred-Handers Cottus, Briareos, Gyes — Th. 147–153.
- [OK] Blood of Ouranos + Gaia → Erinyes, Giants, Meliae — Th. 183–187. *Verifier:* Apd. 1.6.1 instead makes the Giants children of Earth by Sky, born later.
- [OK] Genitals of Ouranos + sea foam → Aphrodite — Th. 188–200. **Hom: Zeus + Dione** (Il. 5.370–371; Dione as mother at 5.370). *Verifier:* Greek checked; Apd. 1.3.1 also has Zeus + Dione. Note: Hesiod's Dione is an Oceanid (Th. 353).
- [FIXED] Pontus → Nereus (Th. 233); Pontus + Gaia → Thaumas, Phorcys, Ceto, Eurybia (Th. 237–239). *Verifier:* before, 'Gaia + Pontus → Nereus and others'; Hesiod names no mother for Nereus. Eurybia matters: she is the mother of Crius' children (Th. 375).
- [OK] Gaia + Tartarus → Typhoeus — Th. 820–822. *Verifier:* 'youngest child' (ὁπλότατον, 821) checked.

**Night's children (no father)**
- [OK] Nyx → Moros, Ker, Thanatos, Hypnos, Dreams, Momus, Oizys, Hesperides, Moirai (Clotho, Lachesis, Atropos), Keres, Nemesis, Apate, Philotes, Geras, Eris — Th. 211–225.
  - **Note:** the Moirai again at Th. 904–906 as daughters of Zeus + Themis. *Verifier [OK]:* all fifteen names checked in Th. 211–225 ('without lying with anyone', 213); Moirai at 217–218 and 904–905.

**Titan pairs**
- [OK] Oceanus + Tethys → Rivers; 3,000 Oceanids (incl. Styx, Metis, Dione, Eurynome, Calypso, Clymene, Doris, Perseis) — Th. 337–370. *Verifier:* line numbers Doris 350, Clymene 351, Dione 353, Perseis 356, Metis and Eurynome 358, Calypso 359, Styx 361.
- [OK] Hyperion + Theia → Helios, Selene, Eos — Th. 371–374.
- [OK] Coeus + Phoebe → Leto, Asteria — Th. 404–410.
- [OK] Asteria + Perses → Hecate — Th. 409–411.
- [OK] Iapetus + Clymene → Atlas, Menoetius, Prometheus, Epimetheus — Th. 507–511.
- [OK] Crius + Eurybia → Astraeus, Pallas, Perses — Th. 375–377. Pallas + Styx → Zelos, Nike, Kratos, Bia (Th. 383–385). *Verifier:* Eurybia is not a Titan (daughter of Pontus and Gaia); label the pair accordingly.
- [OK] Kronos + Rhea → Hestia, Demeter, Hera, Hades, Poseidon, Zeus — Th. 453–458. **Hom: Zeus is eldest** (Il. 13.355; 15.182). *Verifier:* Greek checked; Homer agrees on the parents (Il. 15.187 'begotten of Cronos, and born of Rhea').
- [OK] Nereus + Doris → 50 Nereids (incl. Thetis, Amphitrite) — Th. 240–264.

**Zeus' wives and children (Th. 886–944)**
- [OK] Zeus + Metis → Athena (born from Zeus' head) — Th. 886–900, 924–926.
- [OK] Zeus + Themis → Horae (Eunomia, Dike, Eirene), Moirai — Th. 901–906.
- [OK] Zeus + Eurynome → Charites (Aglaea, Euphrosyne, Thalia) — Th. 907–911.
- [OK] Zeus + Demeter → Persephone — Th. 912–914 (variant: Zeus + Styx, Apd. 1.3.1). *Verifier:* Apd. 1.3.1 checked; Homer: 'Persephone, daughter of Zeus' (Od. 11.217).
- [OK] Zeus + Mnemosyne → 9 Muses — Th. 915–917 (names at Th. 75–79).
- [OK] Zeus + Leto → Apollo, Artemis — Th. 918–920.
- [OK] Zeus + Hera → Hebe, Ares, Eileithyia — Th. 921–923. *Verifier:* Hera is Zeus' last wife (λοισθοτάτην, 921).
- [HEDGE] Hera (alone) → Hephaestus — Th. 927–929. **Hom: Zeus + Hera** (Il. 1.577–578; Apd. 1.3.5 notes both views). *Verifier:* Greek and Apd. 1.3.5 checked. Frazer's note: Hephaestus clearly calls Hera his mother, but 'father' for Zeus may be his general title; draw the Homer line as dotted ('probably').
- [OK] Zeus + Maia (daughter of Atlas) → Hermes — Th. 938–939. *Verifier:* also HH4 3–4.
- [OK] Zeus + Semele (mortal) → Dionysus — Th. 940–942. *Verifier:* Semele is 'daughter of Cadmus' (940); Homer agrees (Il. 14.325).
- [OK] Zeus + Alcmene (mortal) → Heracles — Th. 943–944.

**Next generation**
- [OK] Poseidon + Amphitrite → Triton — Th. 930–933.
- [OK] Ares + Aphrodite → Phobos (Fear), Deimos (Terror), Harmonia — Th. 933–937. *Verifier:* Harmonia married Cadmus (937), making her Semele's mother (Th. 975–976, Greek checked) and Dionysus' grandmother.
- [OK] Hephaestus + Aglaea (Grace) → married — Th. 945–946. **Hom: Hephaestus + Charis** (Il. 18.382–383) **or + Aphrodite** (Od. 8.266ff).
- [OK] Dionysus + Ariadne → married — Th. 947–949.
- [OK] Heracles + Hebe → married on Olympus — Th. 950–955.
- [OK] Helios + Perseis → Circe, Aeetes — Th. 956–957. *Verifier:* Homer agrees: Circe and Aeetes are children of Helios and Perse, daughter of Ocean (Od. 10.138–139).

**Odyssey link (EPIC fans!)**
- [OK] Circe + Odysseus → Agrius, Latinus, Telegonus — Th. 1011–1014.
- [OK] Calypso + Odysseus → Nausithous, Nausinous — Th. 1017–1018.
- [HEDGE] These lines are probably later than Hesiod: the closing section of the Theogony is widely considered post-Hesiodic. Clay & Vergados mention the problem; my confidence in their exact view is medium.

### 4B. Where Homer and Hesiod disagree (box)

170. [HEDGE] **Seven disagreements to draw.** — all loci Greek-checked as above — high.
     1. Origin of everything: Chaos (Hesiod) vs Ocean and Tethys (Homer, Il. 14.201, 246).
     2. Aphrodite: foam-born (Hesiod) vs daughter of Zeus and Dione (Homer).
     3. Hephaestus: Hera alone (Hesiod) vs son of Zeus and Hera (Homer).
     4. Hephaestus' wife: Aglaea (Hesiod) / Charis (Iliad) / Aphrodite (Odyssey).
     5. Zeus: youngest (Hesiod) vs eldest (Homer).
     6. Calypso: daughter of Ocean (Th. 359) vs of Atlas (Od. 1.52).
     7. The Moirai: Night's daughters and Zeus' daughters, both in Hesiod (217 vs 904).
     - **Verifier [HEDGE]:** All seven checked against the Greek (see 4A notes). For no. 3 say 'Homer seems to make him the son of Zeus and Hera' (Frazer's caveat). Calypso: Hesiod's Oceanid may simply be a different figure of the same name; say 'Hesiod names a Calypso among Ocean's daughters'.

### 4C. The lesser powers

171. [HEDGE] **The Muses: nine, daughters of Zeus and Mnemosyne (Memory).** — Th. 52–79, 915–917 (EW1914); Od. 24.60; theoi Mousai page — high.
     - Hesiod names them: Cleio, Euterpe, Thaleia, Melpomene, Terpsichore, Erato, Polyhymnia, Urania, and Calliope, "who is the chiefest of them all".
     - Homer says "nine Muses" only once (Od. 24.60). Elsewhere he invokes "Muse" or "Muses" without a number (e.g. Il. 2.484–492).
     - Other authors had other numbers: three, or nine (Diodorus 4.7.1 via theoi; Pausanias 9.29.2 names three Muses Melete, Mneme, Aoide). Alcman made them daughters of Ouranos and Gaia (theoi).
     - **Verifier [HEDGE]:** Th. 75–79 (names), 915–917, Od. 24.60 Greek checked; 1914 'who is the chiefest of them all' confirmed. Paus. 9.29.2 checked: the sons of Aloeus held there were three Muses, Melete, Mneme and Aoede. Diodorus and Alcman: theoi-level, UNVERIFIED.
172. [OK] **One art per Muse is a LATE idea.** — Plato, *Phaedrus* 259c–d (Fowler, Perseus); theoi Mousai — high.
     - The familiar list (Calliope epic, Clio history, Urania astronomy, etc.) is Hellenistic and Roman.
     - In the *Phaedrus*, Plato links Terpsichore with dancers and Erato with love-poets, but Calliope and Urania with **philosophy**.
     - Theoi: "Later the Mousai were assigned specific artistic spheres". Early vase painting shows Muses with instruments, not individual attributes.
     - **Verifier [OK]:** *Phaedrus* 259c–d (Fowler) checked: Terpsichore (dances), Erato (love poets), 'Calliope, the eldest of the Muses, and… Urania' (philosophy).
173. [HEDGE] **The Fates (Moirai): Clotho ("Spinner"), Lachesis ("Allotter"), Atropos ("Unturnable").** — Th. 217–222, 904–906; theoi Moirai page — high for names, medium for glosses.
     - Homer usually speaks of one *moira* (portion, fate), not three named Fates (theoi; not systematically checked: medium).
     - **Verifier [HEDGE]:** Names Th. 218, 905 checked. Glosses are standard etymologies (medium).
174. [OK] **The Furies (Erinyes).** — Th. 185; Apd. 1.1.4; theoi Erinyes; Rutter L26 — high.
     - Born from Ouranos' blood (Th. 185), they punish crimes against family and oaths.
     - Apollodorus names three: Alecto, Tisiphone, Megaera. Hesiod gives no names.
     - An "Erinys" appears in a Knossos Linear B tablet (Rutter L26, via research/03).
     - **Verifier [OK]:** Th. 185; Apd. 1.1.4 (Alecto, Tisiphone, Megaera) checked; 'Erinus' at Knossos in Palaima's table.
175. [OK] **The Graces (Charites): Aglaea (Splendour), Euphrosyne (Mirth), Thalia (Festivity).** — Th. 907–911; Il. 14.267–276; theoi Kharites — high.
     - Daughters of Zeus and Eurynome; "love that unnerves the limbs" flows from their eyes (EW1914).
     - Homer has a Grace called Pasithea, whom Hera promises to Sleep as a bride (Il. 14.267–276; the name is at 276, Greek checked).
     - **Verifier [OK]:** Th. 907–911 and Il. 14.267–276 Greek checked; 1914 'love that unnerves the limbs' confirmed.
176. [OK] **Nymphs and river gods.** — Th. 129–130, 337–370; Il. 20.7–9 (Greek checked) — high.
     - Nymphs of mountains, springs (Naiads), trees (Meliae, Dryads), and Ocean's daughters.
     - In the Iliad, when Themis calls a full assembly on Olympus, every river except Ocean comes, and every nymph of groves, springs and meadows.
     - **Verifier [OK]:** Il. 20.7–9 Greek checked.
177. [OK] **Nike (Victory), daughter of Styx and Pallas.** — Th. 383–385; theoi Nike; Met 07.286.23 — high.
     - She later appears in art as a winged woman with a wreath or fillet. Images: Met terracotta 07.286.23; Cleveland Apollo with Nike relief 1930.522.
     - **Verifier [OK]:** Th. 383–384; Met 07.286.23 ('Terracotta statuette of Nike', late 5th c. BCE, PD) and CMA 1930.522 (CC0) confirmed.
178. [HEDGE] **Eros: primordial power AND, later, Aphrodite's child.** — Th. 120–122, 201 (EW1914); theoi Eros page — high.
     - In Hesiod he is one of the first four beings and goes with Aphrodite at her birth. He is not her son.
     - Later writers call him her son (by Ares), or the son of Zephyrus and Iris (Alcaeus), or of Poros and Penia (Plato's *Symposium*), according to theoi.
     - Smith's Dictionary (quoted on theoi): "Homer does not mention Eros" as a god.
     - The chubby baby "Cupid" is Hellenistic and Roman.
     - **Verifier [HEDGE]:** Th. 120, 201 OK. Later parentages (Ares, Alcaeus, *Symposium*) and Smith's 'Homer does not mention Eros' are theoi-level: keep to 'later writers made him Aphrodite's son'.
179. [OK] **Hecate: Hesiod's specially honoured goddess.** — Th. 411–452; theoi Hekate; Met 1987.11.2 and 61.18 — high.
     - Later she is a three-formed goddess of crossroads, torches and magic. The Met *Hekataion* shows three figures around a pillar.
     - **Verifier [OK]:** Met 1987.11.2 (marble hekataion) and 61.18 (statuette of Hekate) confirmed, PD.
180. [OK] **Helios, Selene and Eos: children of the Titans Hyperion and Theia.** — Th. 371–374; Od. 12.374–388 (Greek checked) — high.
     - In the Odyssey, Helios threatens to go down to Hades and shine among the dead if Odysseus' men are not punished for eating his cattle. This is the cause of the final shipwreck: an EPIC link.
     - **Verifier [OK]:** Od. 12.374–383 Greek checked.
181. [OK] **Hesiod's twelve Titans (for a labelled row of portraits):** Oceanus, Coeus, Crius, Hyperion, Iapetus, Theia, Rhea, Themis, Mnemosyne, Phoebe, Tethys, Kronos. — Th. 133–138 — high.
     - Note: Atlas and Prometheus are **children** of a Titan (Iapetus), sometimes loosely called Titans themselves.
     - **Verifier [OK]:** Th. 133–138.
182. [FIXED] **Sleep and Death are twins.** — Il. 16.671–683 (Greek διδυμάοσιν checked); Cleveland 1945.13 cista handle — high.
     - Zeus orders Apollo to have Sarpedon's body carried home to Lycia by "Sleep and Death, the twin brothers".
     - Cleveland's bronze cista handle shows them carrying a body.
     - **Verifier [FIXED]:** Il. 16.671–672, 681–683 Greek checked. Murray's wording is 'the twin brethren, Sleep and Death', not 'Sleep and Death, the twin brothers'. CMA 1945.13: Etruscan, 400–375 BCE, CC0.

---

## EPIC: THE MUSICAL vs THE ANCIENT GODS (consistent with research/00-epic-and-homer.md; no lyrics quoted)

183. [OK] **Zeus.** In Homer, Zeus agrees with Athena straight away to let Odysseus go home (Od. 1.76–87; 5.21–31). — research/00; Greek checked — high.
     - Homer's Zeus does punish the crew after they eat the Sun-god's cattle (Od. 12.374–419). EPIC's punishing Zeus therefore draws on a real Homeric act, but with a different motive and setting.
     - EPIC's "God Games" contest is the musical's invention.
     - **Verifier [OK]:** Consistent with research/00 summaries 25 and 27.
184. [OK] **Poseidon.** — research/00; Od. 1.68–75 and 5.282–353 — high.
     - In Homer he holds a grudge for Polyphemus and drives Odysseus off course, but he does not kill him (Od. 1.74–75), and the two never meet face to face.
     - The Laestrygonians, not Poseidon, destroy eleven of the twelve ships (Od. 10.118–132).
     - **Verifier [OK]:** Consistent with research/00 summaries 18 and 28; Od. 1.74–75 Greek checked.
185. [OK] **Athena.** — research/00; Od. 13.339–343 and 6.329–331 — high.
     - The musical makes her absence a falling-out. In Homer she stays away because she will not fight her uncle Poseidon. She is never estranged from Odysseus, and she is his patron throughout the homecoming.
     - She is born from Zeus' head (Th. 924; HH28), with no mother present, a fact fans may like.
     - **Verifier [OK]:** Od. 13.339–343, 6.329–331 Greek checked; research/00 summary 29.
186. [OK] **Hermes.** — research/00; Od. 10.302–306 — high.
     - In both EPIC and Homer he helps Odysseus against Circe. In Homer he gives moly, black at the root with a milk-white flower, and tells Odysseus not to refuse Circe's bed once she has sworn an oath.
     - **Verifier [OK]:** Research/00 summaries 20–21.
187. [OK] **Aeolus is not a god in Homer.** — Od. 10.1–2 (Murray 1919 scan); Od. 10.21; Od. 10.34–45 — high.
     - He is "Aeolus, son of Hippotas, dear to the immortal gods", a mortal king whom Zeus made "keeper" (ταμίης) of the winds.
     - The crew open the wind-bag thinking it holds gold.
     - **Verifier [OK]:** Od. 10.1–2 and 10.21 Greek checked; Murray 'Aeolus, son of Hippotas, dear to the immortal gods' and 'keeper of the winds' (1919 scan).
188. [OK] **Circe and Calypso are immortals with divine family trees.** — Od. 10.135–139; Th. 956–957; Th. 359; Od. 1.52 — high.
     - Circe is the daughter of Helios (Od. 10.138; Th. 956–957), so she is the Sun's daughter and a granddaughter of the Titan Hyperion.
     - Calypso is the daughter of Atlas (Od. 1.52) or of Ocean (Th. 359).
     - Hesiod even gives them sons by Odysseus (Th. 1011–1018). The musical does not use this, and **these lines are probably post-Hesiodic**.
     - **Verifier [OK]:** Od. 10.138–139 Greek checked: Circe's mother is Perse, daughter of Ocean, matching Hesiod's Perseis (Th. 356, 956–957). Th. 1011–1018 checked.
189. [OK] **Seven years with Calypso** (Od. 7.259) — research/00 — high (as verified there).
     - **Verifier [OK]:** Od. 7.259 Greek checked; research/00 summary 26.
190. [OK] **The underworld.** EPIC's underworld scenes (Chapter 8/11) involve Hades' realm. In Homer, Persephone is the power who sends up the ghosts of women (Od. 11.225–226) and who might send up the Gorgon's head (11.633–635). Hades himself does not appear. — Greek checked — high.
     - **Verifier [OK]:** Od. 11.225–226 and 11.633–635 Greek checked.
191. [OK] **Gods' blood is ichor and the gods eat ambrosia and nectar** (Il. 5.339–342; Od. 5.196–199). These are good details to compare with how gods are portrayed on stage. — Greek checked — high.
     - **Verifier [OK]:** Il. 5.339–342; Od. 5.196–199 Greek checked.

---

## NUMBERS TABLE

| Figure | What | Source |
|---|---|---|
| c. 700 BCE (West 730–700 → 680–660; Janko 700–665) | Date of Hesiod | Clay & Vergados excerpt — [OK] |
| 1022 | Lines in the Theogony (Greek) | Perseus tlg0020.tlg001 — [HEDGE] (+20 lettered variant lines 929a–t) |
| 828 | Lines in Works and Days | Perseus tlg0020.tlg002 — [OK] |
| 4 | First beings: Chaos, Gaia, Tartarus, Eros | Th. 116–120 — [HEDGE] (no parents named; see 4A) |
| 12 | Titans | Th. 133–138 — [OK] |
| 3 | Cyclopes (Hesiod's) | Th. 139–146 — [OK] |
| 3 × (100 arms, 50 heads) | Hundred-Handers | Th. 147–153 — [OK] |
| 6 | Children of Kronos and Rhea | Th. 453–458 — [OK] |
| 10 years | Length of Titan war | Th. 636 — [OK] |
| 300 | Rocks thrown by the Hundred-Handers (τριηκοσίας πέτρας) | Th. 715 — [OK] |
| 9 + 9 days | Anvil's fall: heaven→earth, earth→Tartarus (lands on the 10th) | Th. 722–725 — [OK] |
| 100 | Snake heads of Typhoeus | Th. 824–825 — [OK] |
| 1 year + 9 years | Penalty for a god who breaks a Styx oath | Th. 793–804 — [OK] |
| 3,000 | Oceanids | Th. 364 — [OK] |
| 50 | Nereids | Th. 264 — [OK] |
| 9 | Muses (Hesiod; Od. 24.60) | Th. 76–79 — [OK] |
| 3 | Fates; Graces; Horae; Furies (Apd. names 3) | Th. 217, 901–911; Apd. 1.1.4 — [OK] (Apd. 1.1.4 names checked) |
| 5 | Races of humans in Hesiod (Ovid: 4 ages) | W&D 109–201; *Met.* 1.89–150 — [OK] |
| 100 years | Childhood of the silver race | W&D 130–131 — [OK] |
| 9 days and nights | Deucalion's chest afloat | Apd. 1.7.2 — [OK] |
| 1/3 of the year | Persephone's time below | HH2 399, 445–447 — [OK] (HH2 399 and 445–447 checked) |
| 495 / 580 | Lines in HH2 to Demeter / HH4 to Hermes | Perseus Greek — [OK] |
| 12 | Portions cut by baby Hermes | HH4 128–129 — [HEDGE] (twelve portions; the Twelve Gods reading is interpretation) |
| 20 | Hephaestus' self-moving tripods | Il. 18.373–377 — [OK] |
| 9 years | Hephaestus hidden by Thetis and Eurynome | Il. 18.400 — [OK] |
| 9,000 or 10,000 | Warriors' shout equal to wounded Ares' bellow | Il. 5.859–861 — [OK] (Murray: 'loud as nine thousand warriors or ten thousand') |
| 522/1 BCE | Altar of the Twelve Gods dedicated (archonship of Peisistratus the Younger) | Gadbery; Thuc. 6.54.6 — [OK] |
| 9.35 m × 9.85 m | Altar enclosure (parapet sills) | Gadbery — [OK] |
| 1934 | Leagros base found | Gadbery — [OK] |
| c. 1250 BCE | Khania tablet KH Gq 5 naming Dionysos | Palaima 1998 — [OK] |
| 1 : 2 | Honey amphoras for Zeus : Dionysos on KH Gq 5 | Palaima 1998 — [OK] |
| 1936 | Forrer first notes Hittite–Hesiod parallels | Rutherford 2018 — [OK] |
| 1508 / 1520 | Erasmus' Adagia (Aldine first edition, UNVERIFIED / Froben-type edition scanned) | archive.org scans — [FIXED] 1520 scan is the Aldine (Venice) edition, not Froben; 1508 still UNVERIFIED for the Pandora passage |
| 2015 | Derveni papyrus in UNESCO Memory of the World | UNESCO page — [HEDGE] UNESCO page not re-opened by verifier |
| c. 560–550 BCE | Laconian Atlas–Prometheus cup | Commons/Vatican file description — [HEDGE] date not in metadata fetched; say 'about 550 BCE' |

## MAP AND DIAGRAM DATA

**Coordinates.** *Verifier: every row below now checked against the Pleiades places dump (pleiades-places-latest.csv, downloaded 11 Dec 2026); see the Verified coordinates table in the log.* I did not open a gazetteer (Pleiades) for these. All are UNVERIFIED and must be checked against Pleiades (https://pleiades.stoa.org) before drawing. The one exception is Athens: Perseus' Herodotus place index gives 37.97, 23.73.

| Place | Why | Approx. lat, lon | Status |
|---|---|---|---|
| Ascra / Mt Helicon (Boeotia) | Hesiod's village; Muses | 38.35, 22.98 (Ascra) / 38.36, 22.83 (Helicon) | **[FIXED]** Ascra 38.33, 23.08 (Pleiades 540670 Askra; old point c. 9 km off); Helicon 38.35, 22.82 (Pleiades 540808) |
| Chalcis (Euboea) | Hesiod's song contest | 38.46, 23.60 | **[FIXED]** 38.46, 23.62 (Pleiades 540703) |
| Aulis | Hesiod's departure point | 38.43, 23.59 | **[OK]** Pleiades 579889 (38.43, 23.59) |
| Delphi (Pytho) | Kronos' stone; omphalos | 38.48, 22.50 | **[OK]** Pleiades 540726 |
| Mt Parnassus | Deucalion's landing | 38.53, 22.62 | **[FIXED]** 38.54, 22.62 (Pleiades 541012) |
| Lyktos (Crete) | Hesiod's Zeus birthplace | 35.20, 25.37 | **[FIXED]** 35.21, 25.37 (Pleiades 589918) |
| Cythera | Aphrodite's first landfall | 36.25, 22.99 | **[HEDGE]** a point on the island; ancient Kythera town is 36.23, 23.03 (Pleiades 570400). Use the island label. |
| Paphos (Cyprus) | Aphrodite's sanctuary | 34.71, 32.57 (Palaepaphos/Kouklia) | **[FIXED]** 34.71, 32.58 (Pleiades 707596, (Palai)Paphos) |
| Mt Olympus | Home of the gods | 40.09, 22.36 | **[OK]** Pleiades 491677 (40.09, 22.36) |
| Mt Othrys | Titans' base | 39.03, 22.62 | **[FIXED]** 39.02, 22.71 (Pleiades 540994; a range, so label it loosely) |
| Sicyon (Mekone?) | Prometheus' trick (identification UNVERIFIED) | 37.98, 22.71 | **[CUT from map]** coordinates OK (Pleiades 570668) but the Mekone = Sicyon identification is unverified |
| Athens, Agora (Altar of 12 Gods) | Zero-mile marker | 37.98, 23.72 | **[OK]** Pleiades 676120270 Altar of the Twelve Gods 37.98, 23.72; Athens 37.97, 23.72 (Pleiades 579885) |
| Eleusis | Demeter's sanctuary | 38.04, 23.54 | **[OK]** Pleiades 579920 |
| Olympia | Zeus' sanctuary | 37.64, 21.63 | **[OK]** Pleiades 570531 |
| Chania (Khania) | KH Gq 5, Dionysos | 35.52, 24.02 | **[OK]** Pleiades 589886 Kydonia; matches research/02 |
| Pylos (Palace of Nestor) | Poseidon tablets | 37.03, 21.70 | **[FIXED]** 37.03, 21.69 (Pleiades 156116232 Nestor's Palace) |
| Knossos | Di-wo, a-ta-na-po-ti-ni-ja | 35.30, 25.16 | **[OK]** Pleiades 589872 (35.30, 25.16); matches research/02 |
| Lemnos | Hephaestus' fall | 39.90, 25.25 | **[FIXED]** 39.91, 25.23 (Pleiades 550693, island centre) |
| Mt Etna | Typhon buried (Apd.) | 37.75, 14.99 | **[FIXED]** 37.76, 14.98 (Pleiades 462077) |
| Corycian cave (Cilicia) | Zeus' sinews hidden | 36.46, 34.11 | **[FIXED]** 36.45, 34.11 (Pleiades 44420465). Do not confuse with the Corycian cave on Parnassus (38.52, 22.52). |
| Mt Kasios (Jebel Aqra) | Typhon / Hittite storm-god battle | 35.95, 35.97 | **[OK]** Pleiades 668224 Jebel al-Aqra (35.95, 35.97). Pleiades' 'Casius Mons' 687872 is a different Mt Kasion in Egypt: do not use it. |
| Hattusa | Kumarbi tablets | 40.02, 34.62 | **[FIXED]** 40.01, 34.62 (Pleiades 283602441) |

**Diagrams worth drawing.**
1. [OK] **Family tree** (data in 4A; use the verifier-corrected lines), with Homer-vs-Hesiod "switches" marked in a different colour (4B).
2. [HEDGE] **Vertical cosmos cross-section** (Th. 720–725; Il. 8.13–16): heaven, then 9 days of falling to earth, then 9 days to Tartarus, with bronze gates and Hundred-Handers on guard. Homer's version: Tartarus is "as far beneath Hades as heaven is above earth".
   - *Verifier [HEDGE]:* Greek checked. Hesiod: a bronze anvil would fall nine nights and days and reach earth **on the tenth**, and the same again to Tartarus (722–725); bronze doors set by Poseidon (732–733); Gyes, Cottus and Obriareus live there as 'trusty warders of Zeus' (734–735). Homer (Il. 8.15–16) gives Tartarus **iron gates and a bronze threshold**, as far below Hades as heaven is above earth.
3. [OK] **Succession comic strip:** Ouranos → Kronos → Zeus, with the Kumarbi line underneath (Anu → Kumarbi → Storm-god) to show the parallel (Rutherford; van Dongen).
4. [OK] **The five races** as a descending staircase of metals (W&D 109–201), with Ovid's four ages beside it (*Verifier:* the heroes break the staircase: they are better than the bronze race, W&D 158).
5. [OK] **The world by lot:** three-part disc (sky, sea, underworld), with earth and Olympus shared (Il. 15.187–193).
6. [OK] **Gallery grid** of 12 + Hades + Persephone, with a "Linear B ✓/?/✗" badge for each (3B).
7. [OK] **Mekone diagram:** two piles, meat in the ox stomach vs bones in shiny fat (Th. 538–541).

## POPULAR ERRORS TO AVOID

1. [OK] **"Pandora's box."** It was a jar (pithos) — W&D 94. The box (*pyxis*) comes from Erasmus' *Adagia*, where it is Epimetheus who opens it (Erasmus I.i.31, scans opened). *Verifier:* W&D 94 πίθου; Erasmus 1520 Aldine scan checked.
2. [OK] **"Pandora opened it out of curiosity."** Hesiod gives no motive at all (W&D 90–95).
3. [OK] **"Pandora appears in the Theogony."** The woman there is unnamed and there is no jar (Th. 570–612).
4. [HEDGE] **"Chaos means disorder."** In Hesiod it is a gap or void (Χάος); see claim 9 (medium on the lexicon point). *Verifier:* print 'a gap', without claiming a dictionary definition.
5. [OK] **"Hades is the god of death / the Devil."** He rules the dead. Death is Thanatos (Th. 211–212, 758–766). Hades is grim but not evil (Il. 9.158–159).
6. [OK] **"The Titans and the Giants are the same."** The Titans are the 12 children of Gaia and Ouranos (Th. 133–138). The Giants spring from Ouranos' blood (Th. 185) and fight the gods in a separate war (Apd. 1.6.1–2).
7. [OK] **"Zeus was always the youngest."** In Homer he is the eldest (Il. 13.355; 15.182).
8. [OK] **"Prometheus made humans and was chained to the Caucasus" — in Hesiod.** Both details are later (Apd. 1.7.1; Ovid *Met.* 1.78–83). Hesiod has a pillar and an eagle (Th. 521–525). *Verifier:* Hesiod: pillar (Th. 522) and eagle; Aeschylus' play sets the binding in 'the Scythian land' (PB 2).
9. [OK] **"Atlas holds up the earth/globe."** He holds up the sky (Th. 517–520, 746–748).
10. [HEDGE] **"The Five Ages."** Hesiod has races (γένος). Ovid has four ages. *Verifier:* Ovid's Golden Age is *aetas*, his silver and bronze are *proles* ('breed').
11. [OK] **"Cupid / baby Eros is Aphrodite's son, from the beginning."** In Hesiod Eros is one of the first powers (Th. 120). The baby Cupid is later (theoi Eros).
12. [OK] **"Each Muse always had one art."** That is a late idea; Plato gives Calliope and Urania philosophy (*Phaedrus* 259d). *Verifier:* Fowler: Calliope and Urania receive reports of 'those who pass their lives in philosophy'.
13. [OK] **"Aeolus is a wind god."** In Homer he is a mortal king (Od. 10.1–2, 21).
14. [FIXED] **"Hestia gave her seat on Olympus to Dionysus."** No ancient source was found: UNVERIFIED and probably modern. In Homer, Hestia is not even a goddess. *Verifier:* origin found: Robert Graves, *The Greek Myths* (1955) §27.k. Modern, not ancient.
15. [OK] **"Dionysus was a late foreign god."** He is on Linear B tablets c. 1250 BCE (Palaima 1998).
16. [OK] **"The omphalos is the stone Kronos swallowed."** They are two different stones (Pausanias 10.16.3, 10.24.6; van Dongen 2011).
17. [OK] **"Hephaestus married Aphrodite" as the only story.** Also Charis (Il. 18.382) or Aglaea (Th. 945).
18. [OK] **"The Twelve Olympians were a fixed list."** It varied (Hestia or Dionysus); Plato counts Hestia as staying home (*Phaedrus* 247a).
19. [OK] **"Poseidon got the sea because he was strongest."** Homer says the brothers shook lots (Il. 15.189–192). *Verifier:* Il. 15.190–192 ἔλαχον, 'won by lot'; Apd. 1.2.1.
20. [HEDGE] **"Persephone's seeds = six months."** HH2 says a third of the year (HH2 399, 445–447). The "six seeds, six months" story is later (UNVERIFIED which source). *Verifier:* HH2 says 'a pomegranate seed' (singular, κόκκον) and a third of the year. The six-seeds version: source still UNVERIFIED; say only 'later retellings changed this'.

## STRIKING DETAILS (for boxes and captions)

1. [OK] **Light born from darkness:** Night and Erebus produce Day and the bright Aether (Th. 123–125).
2. [OK] **The anvil test:** 9 days falling from heaven to earth, 9 more to Tartarus (Th. 722–725).
3. [HEDGE] **Stone baby:** Kronos swallowed a stone in a nappy, and centuries later Pausanias watched Delphians oil a stone said to be it every day (Th. 485–500; Paus. 10.24.6). *Verifier:* Paus. 10.24.6: the stone 'was given to Cronus instead of his child'; Pausanias *reports* the daily oiling ('Over it every day they pour olive oil'); he does not say he watched it. Write 'Pausanias was told / reports'.
4. [OK] **Robots in Homer:** self-moving tripods and golden thinking handmaidens (Il. 18.373–377, 417–420).
5. [OK] **Baby Hermes:** born at dawn, playing the lyre by noon, a cattle thief by evening (HH4 17–19).
6. [OK] **Typhoeus' voices:** bull, lion, puppies, hissing, and sometimes speech the gods understand (Th. 829–835).
7. [OK] **Dionysus' pirates turned into dolphins** (HH7). *Verifier:* also a bear (HH7).
8. [FIXED] **Ares wounded by a mortal** bellows like 9,000–10,000 soldiers (Il. 5.859–861). *Verifier:* Murray: 'loud as nine thousand warriors or ten thousand cry in battle' (Il. 5.859–861).
9. [OK] **Hera boxes Artemis' ears** with her own bow (Il. 21.489–492).
10. [OK] **Even Zeus is afraid of Night** (Il. 14.258–261). *Verifier:* Il. 14.258–261.
11. [OK] **Zeus knew the Mekone trick** and chose the bones anyway (Th. 551).
12. [HEDGE] **A 3,300-year-old honey receipt:** two jars of honey for Dionysus, one for Zeus (KH Gq 5). *Verifier:* '3,300-year-old' is fine for c. 1250 BCE; call it an offering record, not a 'receipt'.
13. [HEDGE] **The world's oldest "you are here" marker:** Athenians measured road distances from the Altar of the Twelve Gods (Hdt. 2.7). *Verifier:* 'world's oldest' is unprovable; say 'Athens' own "you are here" marker'.
14. [HEDGE] **One Latin word changed the story for 500 years:** Erasmus wrote *pyxis* ("box") instead of Hesiod's *pithos* ("jar"), in his *Adagia* of the early 1500s, and in his version Epimetheus opens it. *Verifier:* 'for 500 years' is the writer's rhetoric; Erasmus' box is in the 1520 Aldine edition (checked) and probably from 1508.
15. [OK] **Hesiod's family tree includes Odysseus' sons** by Circe and Calypso (Th. 1011–1018). *Verifier:* with 'probably added after Hesiod'.
16. [OK] **"A mortal woman an immortal son. And now they both are gods"** — Semele is deified with Dionysus (Th. 940–942). *Verifier:* 1914 wording confirmed.
17. [OK] **Stones into people** and the pun *laos/laas* (Apd. 1.7.2; Ovid *Met.* 1.383–415).

## QUOTABLE PASSAGES (public domain; exact wording checked)

Evelyn-White 1914 is copied from Gutenberg #348, which was checked against the 1914 scan; footnote numerals removed. Murray is copied from the archive.org scans named in the header.

*Verifier:* every passage below re-checked word for word against the MCMXIV first printing (archive.org hesiodhomerichym00hesi_0) or the Murray scans (odysseymurray01homeuoft; iliadmurray01homeuoft; iliad0002home_j4s0), and the line numbers against the Perseus Greek. Gutenberg #348 follows the 1936 revision in places: do not re-copy from it.

1. [FIXED] **Creation** — Hesiod, *Theogony* 116–122, tr. Evelyn-White (1914):
   > "Verily at the first Chaos came to be, but next wide-bosomed Earth, the ever-sure foundation of all the deathless ones who hold the peaks of snowy Olympus, and dim Tartarus in the depth of the wide-pathed Earth, and Eros (Love), fairest among the deathless gods, who unnerves the limbs and overcomes the mind and wise counsels of all gods and all men within them."
2. [OK] **Aphrodite's birth** — *Theogony* 188–195, tr. Evelyn-White (1914):
   > "And so soon as he had cut off the members with flint and cast them from the land into the surging sea, they were swept away over the main a long time: and a white foam spread around them from the immortal flesh, and in it there grew a maiden. First she drew near holy Cythera, and from there, afterwards, she came to sea-girt Cyprus, and came forth an awful and lovely goddess, and grass grew up about her beneath her shapely feet."
3. [FIXED] **The stone at Delphi** — *Theogony* 498–500, tr. Evelyn-White (1914):
   > "And Zeus set it fast in the wide-pathed earth at goodly Pytho under the glens of Parnassus, to be a sign thenceforth and a marvel to mortal men."
4. [OK] **Fire in a fennel stalk** — *Theogony* 565–567, tr. Evelyn-White (1914):
   > "But the noble son of Iapetus outwitted him and stole the far-seen gleam of unwearying fire in a hollow fennel stalk."
5. [FIXED] **Mekone** — *Theogony* 535–541, tr. Evelyn-White (1914):
   > "For when the gods and mortal men were divided at Mecone, even then Prometheus was forward to cut up a great ox and set portions before them, trying to befool the mind of Zeus. Before the rest he set flesh and inner parts thick with fat upon the hide, covering them with an ox paunch; but for Zeus he put the white bones dressed up with cunning art and covered with shining fat."
6. [OK] **Pandora named** — *Works and Days* 80–82, tr. Evelyn-White (1914):
   > "And he called this woman Pandora, because all they who dwelt on Olympus gave each a gift, a plague to men who eat bread."
7. [OK] **The jar** — *Works and Days* 94–99, tr. Evelyn-White (1914):
   > "But the woman took off the great lid of the jar with her hands and scattered all these and her thought caused sorrow and mischief to men. Only Hope remained there in an unbreakable home within under the rim of the great jar, and did not fly out at the door; for ere that, the lid of the jar stopped her, by the will of Aegis-holding Zeus who gathers the clouds."
8. [FIXED] **The iron race** — *Works and Days* 174–178, tr. Evelyn-White (1914):
   > "Thereafter, would that I were not among the men of the fifth generation, but either had died before or been born afterwards. For now truly is a race of iron, and men never rest from labour and sorrow by day, and from perishing by night".
9. [OK] **Dionysus and Semele** — *Theogony* 940–942, tr. Evelyn-White (1914):
   > "And Semele, daughter of Cadmus was joined with him in love and bare him a splendid son, joyous Dionysus,—a mortal woman an immortal son. And now they both are gods."
10. [OK] **Hermes' first day** — *Homeric Hymn to Hermes* 17–19, tr. Evelyn-White (1914):
    > "Born with the dawning, at mid-day he played on the lyre, and in the evening he stole the cattle of far-shooting Apollo on the fourth day of the month".
11. [OK] **The division of the world** — *Iliad* 15.187–193, tr. A. T. Murray (1925), vol. 2 scan:
    > "For three brethren are we, begotten of Cronos, and born of Rhea,—Zeus, and myself, and the third is Hades, that is lord of the dead below. And in three-fold wise are all things divided, and unto each hath been apportioned his own domain. I verily, when the lots were shaken, won for my portion the grey sea to be my habitation for ever, and Hades won the murky darkness, while Zeus won the broad heaven amid the air and the clouds; but the earth and high Olympus remain yet common to us all."
12. [OK] **Hades** — *Iliad* 9.158–159, tr. Murray (1924):
    > "Hades, I ween, is not to be soothed, neither overcome, wherefore he is most hated by mortals of all gods."
13. [OK] **Golden handmaidens** — *Iliad* 18.417–420, tr. Murray (1925):
    > "handmaidens wrought of gold in the semblance of living maids. In them is understanding in their hearts, and in them speech and strength, and they know cunning handiwork by gift of the immortal gods."
14. [OK] **Moly** — *Odyssey* 10.302–306, tr. Murray (1919):
    > "So saying, Argeiphontes gave me the herb, drawing it from the ground, and showed me its nature. At the root it was black, but its flower was like milk. Moly the gods call it, and it is hard for mortal men to dig; but with the gods all things are possible."
15. [FIXED] **Hestia's vow** — *Homeric Hymn to Aphrodite* 21–24, tr. Evelyn-White (1914), opening only:
    > "Nor yet does the pure maiden Hestia love Aphrodite's works. She was the first-born child of wily Cronos and youngest too, by will of Zeus who holds the aegis,—a queenly maid whom both Poseidon and Apollo sought to wed."
16. [ADDED by verifier] **Even Zeus fears Night** — *Iliad* 14.258–261 (Sleep speaking), tr. Murray (Loeb, 1925), checked against the Perseus transcription of Murray; end of Sleep's speech only:
    > "Night that bends to her sway both gods and men. To her I came in my flight, and besought her, and Zeus refrained him, albeit he was wroth, for he had awe lest he do aught displeasing to swift Night."


## IMAGE WISHLIST (licences as shown by the Met API, the Cleveland Open Access API and the Commons API this session)

**Licence key:** Met = isPublicDomain true (CC0). CMA = Cleveland Open Access, CC0. Commons = licence shown in the file's metadata (checked). **N** = shows nudity (check before layout).

**Cosmos, Titans, Prometheus, Pandora**
1. [OK] **Rhea hands Kronos the swaddled stone**, Attic red-figure pelike attr. Nausicaä Painter, c. 460–450 BCE. Met 06.1021.144. Commons "File:Rhea handing a swaddled stone to Cronus, Attic terracotta pelike, c. 460–450 BC, Met 06.1021.144.jpg" — CC0. **Top pick for Spread 1.**
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
2. [HEDGE] **Atlas and Prometheus**, Laconian kylix, Arkesilas Painter, c. 560–550 BCE, Vatican 16592. Commons "File:Arkesilas Painter - Atlas and Prometheus - Vaticano MV-MGE 16592 - 01.jpg" — CC BY-SA 4.0 (ArchaiOptix). N (Prometheus nude).
    - **Verifier [HEDGE]:** Licence confirmed. Date: write 'c. 550 BCE' (the 560–550 bracket is not confirmed by a museum record opened).
3. [FIXED] **Creation of Pandora**, Niobid Painter calyx-krater (British Museum, number UNVERIFIED). Commons "File:Niobid Painter ARV 601 23 creation of Pandora - chorus of women - Pans - satyrs and maenad (03).jpg" — CC BY-SA 4.0.
    - **Verifier [FIXED]:** Number found: British Museum 1856,1213.1 (Cat. Vases E 467), from Altamura; Commons file metadata. Licence confirmed.
4. [OK] **Zeus vs Typhon**, Chalcidian hydria, Munich Staatliche Antikensammlungen 596. Commons "File:Zeus Typhon Staatliche Antikensammlungen 596.jpg" — public domain.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
5. [OK] **Birth of Aphrodite, "Ludovisi Throne"**, Palazzo Altemps Inv. 8570. Commons "File:Ludovisi throne Altemps Inv8570.jpg" — public domain. Thin drapery; partial nudity.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
6. [OK] **Birth of Athena**, black-figure amphora, Boston MFA 00.330. Commons "File:Black-figure amphora Birth of Athena (Boston MFA 00.330) 01.jpg" — CC BY 4.0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
7. [OK] **Athena slaying a Giant** (Gigantomachy), lekythos — CMA 1978.59, CC0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
8. [OK] **Birth of Erichthonios** (Gaia, Athena, Hephaestus), squat lekythos — CMA 1982.142, CC0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
9. [OK] **Altar of the Twelve Gods, Agora** (site photo). Commons "File:Altar of the Twelve Gods.jpg" — CC BY-SA 4.0 (Tomisti).
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
10. [HEDGE] **Cylindrical altar of the Twelve Gods**, NAMA (number UNVERIFIED). Commons "File:Ancient Greece Marble Cylindrical altar of the Twelve Gods, found near the Agora, 350-340 BC.jpg" — CC0.
    - **Verifier [HEDGE]:** Licence (CC0, Gary Todd) confirmed; the NAMA inventory number is still unverified: caption without a number.

**Zeus**
11. [OK] **Artemision bronze** (Zeus or Poseidon), NAMA X 15161. Commons "File:Bronze Zeus or Poseidon NAMA X 15161 Athens Greece.jpg" — CC0 (Jebulon). **N.**
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
12. [OK] **Zeus of Otricoli**, Vatican Pio-Clementino Inv. 257. Commons "File:Zeus Otricoli Pio-Clementino Inv257.jpg" — public domain.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
13. [HEDGE] **Bronze statuette of Zeus or Poseidon**, early 5th c. BCE — Met 21.88.52, CC0. **N** (probably).
    - **Verifier [HEDGE]:** Met isPublicDomain true; the 'Zeus or Poseidon' title is the Met's own.
14. [OK] **Zeus and Hera**, Sarpedon Painter bell-krater — Met 16.140, CC0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
15. [OK] **Europa on the bull**, oinochoe — CMA 1929.978, CC0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
16. [HEDGE] **Tinia (Etruscan Zeus) statuette**, c. 500 BCE — CMA 1928.196, CC0.
    - **Verifier [HEDGE]:** CMA CC0 confirmed. Label it Etruscan, not Greek.

**Hera**
17. [OK] **Hera Barberini**, Vatican Pio-Clementino Inv. 254. Commons "File:Hera Barberini Pio-Clementino Inv254.jpg" — public domain.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
18. [OK] Zeus and Hera bell-krater — Met 16.140 (as 14).
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.

**Poseidon**
19. [OK] **Poseidon of Melos**, NAMA (Parian marble, 125–100 BCE). Commons "File:Marble statue of Poseidon from Melos. 125-100 B.C.jpg" — CC0 (George E. Koronaios). **N** (partial).
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
20. [OK] **Poseidon with dolphins**, Berlin Painter Nolan neck-amphora, c. 470–465 — Met 41.162.17, CC0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
21. [OK] **Tetradrachm with Poseidon** — CMA 1929.911, CC0. (Also Met bronze Neptune 07.286.93, CC0.)
    - **Verifier [OK]:** CMA and Met records both public domain/CC0.

**Demeter and Persephone**
22. [OK] **Demeter of Knidos**, British Museum. Commons "File:Marble statue of Demeter, Sanctuary of Demeter, Knidos, 350-330 BC - British Museum.jpg" — CC BY 2.0 (Andres Rueda).
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
23. [OK] **Great Eleusinian Relief** (Demeter, Persephone, Triptolemos), NAMA 126. Commons "File:Great Eleusinian relief (NAMA 126).jpg" — CC BY-SA 4.0. **N** (boy). Met has a Roman copy in fragments: 14.130.9, CC0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
24. [OK] **Return of Persephone**, Persephone Painter bell-krater, c. 440 — Met 28.57.23, CC0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
25. [OK] **Figurine of Demeter with pig** — CMA 1926.521, CC0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
26. [OK] **Hades and Persephone enthroned**, Locri pinax. Commons "File:Pinax con Ade e Persefone, da Locri - MARC.jpg" — CC BY-SA 4.0 (Fabien Bièvre-Perrin).
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
27. [OK] **Persephone making her bridal bed**, Locri pinax — CMA 2023.103, CC0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.

**Athena**
28. [OK] **"Mourning Athena" relief**, Acropolis Museum. Commons "File:Relief of the Mourning Athena, 460 B.C..jpg" — CC BY-SA 2.5 it; or "File:Pensive Athena in Acropolis Museum 2024.jpg" — CC BY 4.0 (Nikos Kitsakis).
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
29. [OK] **Varvakeion Athena** (small copy of the Athena Parthenos), NAMA. Commons "File:Varvakeion Athena.jpg" — CC BY 4.0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
30. [OK] **Athena Medici head** — Met 2007.293, CC0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
31. [OK] **Owl tetradrachm** — CMA 1941.296, CC0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.

**Apollo**
32. [OK] **Apollo Belvedere**, Vatican. Commons "File:Apollo of the Belvedere.jpg" — CC BY-SA 4.0. **N.**
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
33. [OK] **Cleveland Apollo** (Sauroktonos type) — CMA 2004.30, CC0. **N.**
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
34. [OK] **Relief of Apollo with Nike** — CMA 1930.522, CC0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
35. [OK] **Bronze statuette of Apollo**, c. 500 BCE — Met 07.286.91, CC0. **N** (probably).
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.

**Artemis**
36. [OK] **Diana of Versailles** (Louvre). Commons "File:Diane de Versailles Leochares 2.jpg" — CC BY-SA 2.5.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
37. [HEDGE] **Red-figure kylix, Artemis and a stag** — CMA 1989.72, CC0.
    - **Verifier [HEDGE]:** CMA CC0 confirmed, but CMA labels the cup Etruscan/Faliscan, not Attic: caption accordingly.
38. [OK] **Bronze statuette of Artemis** — Met 1980.303.3, CC0. (Also CMA head of Artemis 1929.976.)
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.

**Ares**
39. [OK] **Ares Borghese**, Louvre Ma 866. Commons "File:Ares Borghese Louvre Ma 866 n01.jpg" — CC BY 2.5 (Marie-Lan Nguyen). **N.**
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
40. [OK] **Ares Ludovisi**, Palazzo Altemps Inv. 8602. Commons "File:Ares Ludovisi Altemps Inv8602.jpg" — public domain. **N.**
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
41. [HEDGE] "Statuette of Ares?" — Met 96.9.429, CC0 (identification uncertain per Met title).
    - **Verifier [HEDGE]:** Met CC0 confirmed; keep the question mark.

**Aphrodite**
42. [OK] **Venus de Milo**, Louvre Ma 399. Commons "File:Venus de Milo Louvre Ma399 n4.jpg" — public domain. **N** (partial).
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
43. [OK] **Bell-krater, Aphrodite and Eros** — CMA 1924.534, CC0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
44. [OK] **Marble statue of Aphrodite** — Met 52.11.5, CC0 (Met tags "Female Nudes"). **N.**
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
45. [OK] **Head of Aphrodite** — CMA 1926.53, CC0 (safe option without nudity).
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.

**Hephaestus**
46. [OK] **Return of Hephaestus** (on a donkey, led by Dionysus), Eretria Painter chous — Met 08.258.22, CC0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
47. [FIXED] **Hephaestus gives Thetis Achilles' armour**, Foundry Painter cup (Berlin, number UNVERIFIED). Commons "File:Foundry Painter ARV 400 1 Hephaistos and Thetis - foundry (01).jpg" — CC BY-SA 4.0 (ArchaiOptix).
    - **Verifier [FIXED]:** Number found: Berlin, Antikensammlung F 2294 (Commons metadata). Licence confirmed.
48. [OK] **Return of Hephaestus**, Leningrad Painter column-krater. Commons "File:Leningrad Painter ARV 568 35extra return of Hephaistos.jpg" — CC BY-SA 4.0 (ArchaiOptix). Satyrs may be nude: check.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.

**Hermes**
49. [OK] **Hermes Ingenui**, Vatican Pio-Clementino Inv. 544. Commons "File:Hermes Ingenui Pio-Clementino Inv544.jpg" — public domain. **N.**
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
50. [OK] **Hermes and the infant Dionysus** (Olympia). Commons "File:Hermes and the Infant Dionysus 10 04 2005.jpg" — CC BY-SA 2.0 (Dennis Jarvis). **N.**
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
51. [OK] **Altar with Hermes and Pallas Athena** — CMA 1915.559, CC0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
52. [OK] **Marble relief with Hermes** — Met 1991.11.8, CC0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.

**Dionysus**
53. [OK] **Exekias' Dionysus cup** (ship, vines, dolphins), Munich 2044. Commons "File:Exekias Dionysos Staatliche Antikensammlungen 2044.jpg" — CC BY 2.5. **Perfect for HH7.**
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
54. [OK] **Lydos column-krater**, Dionysus with satyrs and maenads, c. 550 — Met 31.11.11, CC0. **N** (satyrs).
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
55. [OK] **Tetradrachm, Dionysus on a donkey** — CMA 1929.912, CC0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
56. [OK] **"Hope Dionysos"** — Met 1990.247, CC0. **N.**
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.

**Hestia (thin evidence in art)**
57. [OK] **Hestia Giustiniani** (Roman copy of a c. 470–460 BCE original). Commons "File:Hestia Giustiniani.jpg" — public domain.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
58. [FIXED] Second option: a **Hekataion** (Met 1987.11.2, CC0) or the **Parthenon east frieze** cast (Cambridge MOA) where she may *not* appear. A good second Hestia image was **not found**: OPEN.
    - **Verifier [FIXED]:** Replace with the **Sosias cup**, Berlin F 2278, c. 500 BCE: the gods receiving Herakles on Olympus include Hestia (Beazley Archive 200108, seen at search-result level). Commons "File:Sosias Painter ARV 21 1 Achilles tending Patroklos - Herakles entering Olympus (01).jpg" and its siblings (02)–(11), CC BY-SA 4.0 (ArchaiOptix). The writer must pick the frame in which Hestia's name label is visible. 'File:Hestia Tapestry.jpg' does not exist on Commons.

**Lesser powers**
59. [HEDGE] **Sleep and Death carrying a body**, cista handle — CMA 1945.13, CC0. N (body).
    - **Verifier [HEDGE]:** CMA CC0 confirmed. CMA dates it 400–375 BCE and calls it Etruscan: caption it as Etruscan.
60. [OK] **Hekate statuette** — Met 61.18, CC0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
61. [OK] **Muses and Sirens contest sarcophagus** — Met 10.104, CC0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
62. [OK] **Nike terracotta** — Met 07.286.23, CC0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
63. [OK] **Selene and Endymion sarcophagus** — Met 47.100.4a, b, CC0. N (Endymion).
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.
64. [OK] **Apotheosis of Herakles**, phiale — CMA 1926.515, CC0.
    - **Verifier [OK]:** Licence/public-domain status re-confirmed via the Met API, the CMA API or Commons file metadata.

**UNVERIFIED / not found** (verifier: still not found; do not use any of these without a checked file): Siphnian Treasury frieze image (no clear CC file found in the search); Hesiod portrait (the "pseudo-Seneca" bust is *not* Hesiod, and no file was confirmed); Artemis of Ephesus (search returned nothing).

## CONNECTIONS

**To EPIC / the Odyssey (real links only):** see the EPIC section above.
- [OK] Circe is the Sun's daughter (Od. 10.138; Th. 956–957). Her mother is Perse, daughter of Ocean (Od. 10.139).
- [HEDGE] Calypso is a Titan's granddaughter: in the *Odyssey* (1.52) she is daughter of Atlas, son of Iapetus. Hesiod names a different Calypso among the Oceanids (Th. 359); say "in the *Odyssey*".
- [OK] Helios' cattle and Zeus' thunderbolt (Od. 12).
- [OK] Hermes and moly (Od. 10.302–306).
- [OK] Poseidon and his son Polyphemus (Od. 1.68–75).
- [OK] Athena's birth and her avoidance of Poseidon (Od. 6.329–331; 13.341–343, consistent with research/00 and research/08).
- [OK] Thetis, a Nereid (Th. 244), later Achilles' mother (Th. 1006–1007).
- [HEDGE] Typhoeus is father of the *harmful, gusty* winds that wreck ships (Th. 869–880); Hesiod excepts Notus, Boreas and Zephyr: "These are a god-sent kind, and a great blessing to men" (1914 wording). Aeolus, keeper of the winds in Od. 10, is a different tradition.

**Cross-references in PLAN.md:**
- Ch 3 Mycenaeans: Linear B gods (keep the names consistent).
- Ch 6 Bards: Hesiod's contest at Chalcis; the Muses.
- Ch 8 Odyssey.
- Ch 10 Heroes and Monsters: Heracles freeing Prometheus; the race of heroes; Typhon's offspring Cerberus at Th. 311.
- Ch 11 Underworld: Hades, Persephone, Tartarus, Styx, Eleusis.
- Ch 12 Living with the Gods: Mekone sacrifice, Delphi stone, altars.
- Ch 17 Olympics: Zeus at Olympia.
- Ch 19 First Scientists: philosophers replacing Hesiod's genealogies.
- Ch 27 Acropolis: Athena; east frieze gods.
- Ch 28 Theatre: Dionysus.

**Meanwhile, elsewhere:**
- [HEDGE] The Hittite Kumarbi tablets were found at Hattusa; Rutherford 2018 (opened) does not give the copying date. Write "found at the Hittite capital, Hattusa (modern Boğazkale, Turkey), and written down before about 1200 BCE" only if Chapter 2/3 sources support it; otherwise "found at Hattusa".
- [OK] *Enuma Elish* is known from 1st-millennium BCE copies (van Dongen).
- [UNVERIFIED] Hesiod, c. 700 BCE, is roughly contemporary with the Assyrian empire at its height; no source opened. Cut or verify in another chapter's dossier.

## SENSITIVE TOPICS

1. [OK] **Castration of Ouranos** (Th. 176–182; Greek checked).
   - It is central to the myth and cannot be cut without losing the "Sky separated from Earth" logic and the birth of Aphrodite.
   - Recommend plain, non-graphic wording ("castrated", "cut off his father's genitals"). Do not illustrate it; use the Rhea/stone vase instead.
   - It also has a Hittite parallel (Kumarbi bites them off), which is useful for showing that ancient myths were frank and shared, not shock for its own sake.
2. [OK] **Rape and abduction.** Persephone is seized by Hades with Zeus' permission (HH2 1–20; Th. 913–914). Zeus' many unions include Europa, Semele and Leto.
   - The Greek texts often describe these as violent or non-consensual. Name it plainly ("abducted", "seized against her will"). HH2 19–20 (Greek checked) says Hades seized her "unwilling" (ἀέκουσαν, l. 19) in his golden chariot as she cried out to her father Zeus.
   - Avoid romantic euphemisms like "fell in love with" where the text describes force.
   - Many images (e.g. Met Boreas Painter krater 96.19.1, Zeus pursuing a woman) show pursuit scenes; caption them honestly.
3. [OK] **Misogyny.** Pandora and the "race of women" as drones (Th. 590–612; W&D 54–105).
   - Present this as Hesiod's view, a farmer-poet's world-view c. 700 BCE, and invite readers to question it.
4. [OK] **Child-swallowing and violence in the family:** a cartoon-friendly but dark motif. Fine with plain wording.
5. [OK] **Nudity in sculpture:** marked **N** in the wishlist. Many ideal male god statues are nude. Offer clothed alternatives (coins, vases, heads) for each god; done above.
6. [OK] **Possible human offerings on Pylos tablet Tn 316:** contested (Palaima). Present it as a debate, not a fact.
7. [OK] **Religion as living belief:** some readers practise modern Hellenic polytheism. Use respectful wording ("the Greeks believed" rather than "silly myths").

## OPEN QUESTIONS AND UNVERIFIED ITEMS

1. [RESOLVED] All map coordinates checked against the Pleiades dump: see the map table notes and the Verified coordinates table in the Verification log. Sicyon (as Mekone) removed from the map.
2. [RESOLVED] *Hesperia* 61.4 (1992) 447ff. (Crossref, DOI 10.2307/148235).
3. [OPEN] Excavations at the Altar of the Twelve Gods after 2011 (Wikipedia only). Verifier: leave out of the book.
4. [PARTLY RESOLVED] The scan cited as 1520-type is the 1520 Aldine edition (Venice), and it has the pyxis passage with Epimetheus opening it. The 1508 first edition is still not opened: write 'in his *Adages* (first published 1508)' and avoid quoting the 1508 wording. Erasmus' 1508 Aldine first edition wording (only 1520-type and 1558 editions were opened). The Panofsky and West citations on the Psyche confusion came via Wikipedia.
5. [PARTLY RESOLVED] BMCR 2006.10.29 confirms: found near Thessaloniki in January 1962; a commentary on an Orphic poem by an author of the late 5th c. BCE. The copying date (c. 340–320 BCE) is still at search-result level: say 'more than 2,300 years old'. Derveni papyrus details (find date 1962, date c. 340 BCE, location Thessaloniki): from news/Wikipedia only.
6. [OPEN, CUT] Orphic theogony (Phanes, Zagreus): no source opened. Verifier cut these details from claim 46.
7. [RESOLVED] Aeschylus' *Prometheus Bound* (Smyth, Perseus) opened: the play is set in 'the Scythian land', not the Caucasus; line 506 'every art possessed by man comes from Prometheus'. Authorship by Aeschylus is disputed: say 'the play *Prometheus Bound*, traditionally by Aeschylus'.
8. [OPEN] Mekone = Sicyon identification: not confirmed in an ancient source opened. Removed from the map; at most 'later Greeks placed it near Sicyon'.
9. [RESOLVED] Evelyn-White fr. 1 (Deucalion son of Prometheus and Pronoea) and fr. 82 checked in the 1914 scan; cite 'Hesiodic *Catalogue of Women*' without a fragment number in the book. Catalogue of Women fragment numbers (Deucalion as son of Prometheus) differ between editions.
10. [OPEN] Persephone in Linear B (proposed readings); Hades in Linear B.
11. [PARTLY RESOLVED] Pausanias and Herodotus sanctuaries checked (see claims); items still marked (M) remain unverified. Sanctuary lists marked (M) or UNVERIFIED in the gallery: check against the Oxford Classical Dictionary.
12. [RESOLVED BY CUT] Attributes with no ancient locus opened were cut (see Cuts in the Verification log). Sacred animals and plants are from theoi (which mixes late sources). The peacock for Hera and the wolf for Apollo especially need checking against an ancient locus.
13. [OPEN] The full roster of gods on the Parthenon east frieze (the slab-by-slab identifications) and whether Hestia is there.
14. [RESOLVED] BM 1856,1213.1 (Cat. Vases E 467) and Berlin F 2294 (Commons metadata). British Museum numbers for the Niobid Painter Pandora krater and the Foundry Painter cup's Berlin number.
15. [RESOLVED] Sosias cup, Berlin F 2278 (Hestia among the gods receiving Herakles), CC BY-SA 4.0 on Commons.
16. [RESOLVED] Modern: Robert Graves, *The Greek Myths* (1955), §27.k ('The self-effacing goddess Hestia resigned her seat at the high table in his favour'). No ancient source. Present it, if at all, as a 20th-century retelling.
17. [OPEN] The HH2 text has a single seed (κόκκον, HH2 372, 412). The "six pomegranate seeds" version: which late source?
18. [PARTLY RESOLVED] Clay & Vergados mention the family-devotion theory as one view among several; do not present it as fact.
19. [RESOLVED AS 'NO CONSENSUS'] Clay & Vergados: on the route of transmission 'consensus has not yet been reached'. Present both options.
20. [OPEN] The date of Aristophanes' *Birds* (414 BCE): still not confirmed in a source opened (standard date; low risk).
21. [RESOLVED] Murray's English checked in the scan: 'for they eat not bread neither drink flaming wine' (no comma; 'wine' falls after a page break).

## BIBLIOGRAPHY (sources actually opened this session)

**Primary texts (Greek/Latin TEI, PerseusDL canonical-greekLit / canonical-latinLit, via GitHub and Scaife)**
1. Hesiod, *Theogony*, Greek, `tlg0020.tlg001.perseus-grc2`; English `perseus-eng2` (modernised Evelyn-White; not quoted).
2. Hesiod, *Works and Days*, Greek `tlg0020.tlg002.perseus-grc2`; English `perseus-eng2`.
3. Homer, *Iliad*, Greek `tlg0012.tlg001.perseus-grc2`; English (Murray) `perseus-eng3`.
4. Homer, *Odyssey*, Greek `tlg0012.tlg002.perseus-grc2`; English (Murray) `perseus-eng3`.
5. Homeric Hymns 2 (Demeter), 3 (Apollo), 4 (Hermes), 5 (Aphrodite), 6 (Aphrodite), 7 (Dionysus), 8 (Ares), 20 (Hephaestus), 24 (Hestia), 28 (Athena), 29 (Hestia): Greek TEI files `tlg0013`.
6. Apollodorus, *Library*: Greek `tlg0548.tlg001.perseus-grc2`; Frazer English `perseus-eng2`.
7. Aristophanes, *Birds*: Greek, `tlg0019.tlg006`.
8. Pindar, *Olympian Odes*: Greek `tlg0033.tlg001.perseus-grc2` and Svarlien English (CC BY-SA).
9. Plato, *Phaedrus*: Fowler English, `tlg0059.tlg012`.
10. Ovid, *Metamorphoses* 1: Latin and More (1922) English, `phi0959.phi006`.
11. Pausanias, *Description of Greece*: Jones English, `tlg0525.tlg001.perseus-eng2` (Books 5, 9, 10).
12. Herodotus, *Histories*: Godley English, `tlg0016.tlg001.perseus-eng2` (2.4, 2.7, 2.53, 6.108).
13. Thucydides 6.54: Crawley English (Perseus).

**Public-domain translations (scans and transcriptions)**
14. H. G. Evelyn-White, *Hesiod, the Homeric Hymns and Homerica* (Loeb, 1914): Project Gutenberg #348, https://www.gutenberg.org/ebooks/348.
15. The same, archive.org scan, https://archive.org/details/hesiodhomerichym00hesi_0 (and hesiodhomerichym1914hesi).
16. A. T. Murray, *The Odyssey* vol. 1 (Loeb, 1919): https://archive.org/details/odysseymurray01homeuoft.
17. A. T. Murray, *The Iliad* vol. 1 (Loeb, 1924): https://archive.org/details/iliadmurray01homeuoft.
18. A. T. Murray, *The Iliad* vol. 2 (Loeb, 1925): https://archive.org/details/iliad0002home_j4s0 (also iliadmurray02homeuoft and homeriliad0002atmu checked).
19. Erasmus, *Adagiorum chiliades*: archive.org (Google Books) scans bub_gb_IALU3tjjWoEC (1520, Venice, Aldine press; verifier corrected), bub_gb_q9o5RQWC6M8C (1558), bub_gb_4j96rd3OOEMC.

**Scholarship**
20. J. S. Clay & A. Vergados, *Hesiod: Theogony* (Cambridge), introduction excerpt, https://assets.cambridge.org/97811074/83484/excerpt/9781107483484_excerpt.pdf.
21. I. Rutherford, "Kingship in heaven in Anatolia, Syria and Greece", in *Wandering Myths* (De Gruyter, 2018), 3–22; https://centaur.reading.ac.uk/79653/.
22. [FIXED title] E. van Dongen, "The 'Kingship in Heaven'-Theme of the Hesiodic Theogony: Origin, Function, Composition", *GRBS* 51 (2011) 180–201, https://grbs.library.duke.edu/index.php/grbs/article/download/12791/1881/0.
23. T. G. Palaima, "Linear B and the Origins of Greek Religion: di-wo-nu-so" (1998), https://sites.utexas.edu/scripts/wp-content/uploads/sites/3428/2020/05/1998-TGP-LinearBandtheOriginsofGreekReligion.pdf.
24. T. G. Palaima, "Linear B Sources" (2004), https://sites.utexas.edu/scripts/wp-content/uploads/sites/3428/2020/06/2004-TGP-LinearBSources.pdf.
25. L. M. Gadbery, "The Sanctuary of the Twelve Gods in the Athenian Agora: A Revised View", *Hesperia* 61.4 (1992) 447ff. (verifier: Crossref), https://www.ascsa.edu.gr/uploads/media/hesperia/148235.pdf.
26. J. Rutter, Aegean Prehistoric Archaeology, Lesson 26 (Dartmouth), as used in research/03.
27. UNESCO Memory of the World, "Derveni Papyrus" register page.
28. Museum of Classical Archaeology, Cambridge: Parthenon East Frieze cast page.

**Reference compendium**
29. theoi.com pages (Aaron Atsma): Zeus, Hera, Poseidon, Demeter, Athena, Apollon, Artemis, Ares, Aphrodite, Hephaistos, Hermes, Dionysos, Hestia, Haides, Persephone, Hekate, Mousai, Moirai, Erinyes, Kharites, Nike, Eros, Titanes, Pandora (24 pages).

**Museum and image databases**
30. Metropolitan Museum Open Access API (object records for c. 30 objects listed above).
31. Cleveland Museum of Art Open Access API (c. 30 records).
32. Wikimedia Commons API (searches and file metadata for c. 35 files).
33. Pausanias / Perry 1882 search results (pointer only, not used).

**Pointers only (not used as sources):** Wikipedia "Pandora's box", "Altar of the Twelve Gods", "Derveni papyrus".

**Blocked / not opened:** Britannica, British Museum collection pages, Acropolis Museum, Heidelberg digital library (for theoi Prometheus and Twelve Olympians pages, which returned empty).

## Verification log

Verifier: independent fact-check, 11 Dec 2026. Every numbered claim (1–191, plus 103a) is tagged in place, and every tag has a **Verifier** note under its claim. The header, the genealogy (4A/4B), the numbers table, map table, diagrams, popular errors, striking details, quotations, image wishlist, connections, sensitive topics, open questions and three bibliography entries are annotated in place too. Every Evelyn-White quotation was re-checked against the **1914 first printing** scan, not Gutenberg; every Murray quotation against the Loeb scans or the Perseus Murray transcription; every line number against the Perseus Greek.

**Tally.** Numbered claims: 192 checked. **120 OK, 23 FIXED, 49 HEDGE, 0 CUT** as whole claims; sub-points were cut inside 46, 70, 98 and the gallery "Domains" claims (theoi-only attributes). Elsewhere:
- genealogy (Spread 4) lines: 53 OK, 3 FIXED, 11 HEDGE;
- numbers table: 29 OK, 1 FIXED, 5 HEDGE;
- map rows: 9 OK, 11 FIXED, 1 HEDGE, 1 CUT;
- diagrams: 6 OK, 1 HEDGE;
- popular errors: 16 OK, 1 FIXED, 3 HEDGE;
- striking details: 12 OK, 1 FIXED, 4 HEDGE;
- quotations: 10 OK, 5 FIXED, 1 added;
- images: 54 OK, 3 FIXED, 7 HEDGE;
- connections: 7 OK, 3 HEDGE, 1 UNVERIFIED;
- sensitive topics: 7 OK;
- open questions: 7 resolved, 6 partly resolved, 8 still open.

About 70 sources were opened (listed below).

### Corrections (before → after → source)

1. **Base text of the Hesiod quotations (header; Quotations 1, 5).** Before: "Gutenberg #348 = Evelyn-White 1914". After: Gutenberg #348 follows the 1936 revised text. Th. 117 "foundations" → **"foundation"**; Th. 535 "had a dispute at Mecone" → **"were divided at Mecone"**; Th. 159–160 Gutenberg drops "and she thought a crafty and an evil wile. Forthwith"; W&D 100 "But the rest, countless plagues" → **"But the other countless plagues"**; "Argos-Slayer" → **"Argus-Slayer"**. Source: archive.org `hesiodhomerichym00hesi_0` (MCMXIV); `hesiodhomerichym1914hesi` is a 1943 reprint of the 1936 revision.
2. **Line numbers of quotations.** Th. 497–500 → **498–500**; W&D 174–176 → **174–178**; HH5 21–25 → **21–24**. Source: Perseus Greek TEI.
3. **Exact 1914 wording inside claims.** Claim 12 → "After them was born Cronos the wily, youngest and most terrible of her children, and he hated his lusty sire."; claim 35 "relying on these he rules" → "In them he trusts and rules over mortals and immortals"; claim 73 → "For from her is the race of women and female kind". Source: 1914 scan.
4. **Murray wording.** Il. 14.258–261 → "Night that bends to her sway both gods and men… for he had awe lest he do aught displeasing to swift Night"; Il. 5.860 → "loud as nine thousand warriors or ten thousand cry in battle"; Od. 5.127 "fallow field" → **"fallow land"**; Il. 14.325 "a joy to mortals" → **"the joy of mortals"**; Il. 16.672 → **"the twin brethren, Sleep and Death"**; Il. 5.341 → "for they eat not bread neither drink flaming wine". Source: Murray Loeb scans.
5. **Gaia's children (claim 11).** Before: she also bore "the Nymphs". After: she bore Ouranos, the Mountains ("graceful haunts of the goddess-Nymphs") and Pontus, "without sweet union of love". Source: Th. 126–132.
6. **Who was disgorged last (claim 31).** Before: Hestia "disgorged last" (Apd. 1.1.5; 1.2.1). After: Apollodorus says only that Hestia was swallowed first, and that Kronos brought up "first the stone and then the children". The "disgorged last" idea is Evelyn-White's 1914 footnote to HH5. Source: Frazer, Apd.; 1914 scan.
7. **Van Dongen citation (claims 34, 38; bibliography 22).** Before: "The Hittite *Song of Going Forth* (CTH 344): A Reconsideration of the Narrative". After: the GRBS 51 (2011) 180–201 article at the cited URL is **"The 'Kingship in Heaven'-Theme of the Hesiodic Theogony: Origin, Function, Composition"**. Content confirmed (pp. 183–189, 196). Source: GRBS PDF.
8. **Mekone (claim 67; map).** Quotation fixed as in no. 1. Mekone = Sicyon is not in any ancient source opened, so Sicyon is cut from the map.
9. **Erasmus (claim 78; bibliography 19; numbers table).** Before: "1520 Froben-type edition". After: archive.org `bub_gb_IALU3tjjWoEC` is the **1520 Aldine edition (Venice)**; the *pyxis* passage, with Epimetheus opening it, is in its text. The 1508 first edition was not opened. Source: scan title page and OCR.
10. **Niobid Painter Pandora krater (claim 80; image 3).** Number UNVERIFIED → **British Museum 1856,1213.1 (Cat. Vases E 467)**, from Altamura. Source: Commons file description (ArchaiOptix).
11. **Deucalion (claim 88).** "*Catalogue* fr. 2–4" → **Evelyn-White fr. 1**: Deucalion son of Prometheus and **Pronoea**. Source: 1914 scan.
12. **Thucydides on the altar (claim 94).** Before: "who as archon dedicated". After, Crawley: "who dedicated during his term of office the altar to the twelve gods in the market-place". Thuc. 6.54.7 adds that the inscription was later obliterated. Source: Gutenberg #7142.
13. **Gadbery (claim 95; bibliography 25).** *Hesperia* without volume → ***Hesperia* 61.4 (1992) 447ff.**, DOI 10.2307/148235. Source: Crossref; PDF.
14. **Hera's sanctuaries (claim 115).** "(M)" and "loci not rechecked" → Hdt. 1.31.2 (Argos), Hdt. 3.60.4 (Samos), Paus. 5.16.1 (Olympia).
15. **Troy's walls (claim 120).** Before: "with Apollo he built Troy's walls". After: in Il. 21.446–449 Poseidon built the wall **while Apollo herded Laomedon's cattle**; at Il. 7.452–453 the two built it together. Print "Poseidon (with Apollo's help, in one version)".
16. **Ares' sanctuary (claim 139).** "Few major ones; temple in the Agora (theoi, UNVERIFIED)" → Paus. 1.8.4: a sanctuary of Ares in the Agora, with a statue by Alcamenes.
17. **"Hestia gave her seat to Dionysus" (claim 162; popular errors).** UNVERIFIED → its origin is found: Robert Graves, *The Greek Myths* (1955), §27.k. No ancient source.
18. **Nereus' parentage (4A).** "Gaia + Pontus → Nereus" → **Pontus → Nereus (Th. 233)**; Pontus + Gaia → Thaumas, Phorcys, Ceto, Eurybia (237–239).
19. **Coordinates (map table).** Askra (old point about 9 km off), Helicon, Chalcis, Parnassus, Lyktos, Palaipaphos, Othrys, Nestor's Palace, Lemnos, Etna, the Corycian cave (Cilicia) and Hattusa adjusted to Pleiades.
20. **Foundry Painter cup (image 47).** Berlin number UNVERIFIED → **Berlin F 2294**. Source: Commons metadata.
21. **Second Hestia image (image 58).** "Not found" → the **Sosias cup, Berlin F 2278** (CC BY-SA 4.0 on Commons).

### Cuts

- "The oldest surviving European book" for the Derveni papyrus (journalistic; not in a scholarly source opened).
- Orphic Phanes, the cosmic egg and Zagreus (claim 46): no source opened.
- Sicyon as Mekone, from the map.
- Sacred animals and plants found only on theoi.com, with no ancient locus opened: the olive for Zeus; the cuckoo, lion and pomegranate for Hera; the swan, raven, wolf and cypress for Apollo; the serpent, dog and vulture for Ares; the pig and chaste-tree for Hestia; and similar items marked "Drop" in the gallery notes. The owl for Athena (coins), the eagle for Zeus (Il. 24.310–311), the dolphin and trident for Poseidon, and the vine and ivy for Dionysus (HH7) stay.
- Work at the Altar of the Twelve Gods in 2011 and later (Wikipedia only).
- West's and Panofsky's "Psyche's box" explanation (reached only via Wikipedia).
- The Jones (1935) translation of Pausanias as a quotation: it may still be in copyright, so paraphrase it.
- "Hesiod contemporary with the Assyrian empire at its height" (no source opened).

### Residual risks the writer must hedge

- **Hesiod's date.** Print "around 700 BCE". Scholars' ranges run from 730 to 660, and most think he came after Homer.
- **Authorship of the Theogony's ending** (from line 963 or 1020) is not checked in a scholarly source: write "probably added later".
- **The Hittite Kumarbi myth.** Rutherford 2018 confirms the story but gives neither the tablets' date nor the route to Greece. Clay & Vergados say "consensus has not yet been reached". Print "Hittite tablets from Hattusa, centuries older than Hesiod" and "no one knows exactly how the story travelled".
- **Linear B gods.** Hermes is "probably" there; Ares and Apollo are "possible early forms"; Athena is "maybe"; Hades and Persephone are "not certainly attested". Pylos Tn 316 "human offerings" is a debate, not a fact.
- **The Twelve.** There was no fixed list. Hestia's absence from the Parthenon frieze is "usually identified", not certain. Hermes' "twelve portions" in HH4 is only "perhaps" the Twelve Gods.
- **The Derveni papyrus copy date** (c. 340–320 BCE) is at search-result level only: print "copied in the 300s BCE".
- **Erasmus 1508.** Say "Erasmus, in his *Adages* (first published 1508; the 1520 edition has the box)". Do not quote the 1508 text.
- **Aristophanes' *Birds* in 414 BCE** is standard but was not confirmed in a source opened.
- **The "six pomegranate seeds"** version: the source is not identified. Say "later retellings".
- **Calypso.** Hesiod's Oceanid Calypso may be a different figure from Homer's daughter of Atlas.
- **Images.** Image 10 (NAMA cylindrical altar) has no inventory number. Images 16, 37 and 59 are Etruscan (or Faliscan), not Greek: caption them that way. For the Sosias cup, choose a frame in which Hestia's painted name is visible. All CC BY / CC BY-SA images need attribution.
- **Murray Iliad vol. 2 scan** (`iliad0002home_j4s0`) may be a reprint. Its wording matches Perseus' Murray.

### Verified coordinates (map-ready; Pleiades places dump, 11 Dec 2026)

| Site | Lat | Lon | Site | Lat | Lon |
|---|---|---|---|---|---|
| Askra | 38.33 | 23.08 | Lemnos (island centre) | 39.91 | 25.23 |
| Mt Helicon | 38.35 | 22.82 | Mt Etna | 37.76 | 14.98 |
| Chalcis | 38.46 | 23.62 | Corycian cave (Cilicia) | 36.45 | 34.11 |
| Aulis | 38.43 | 23.59 | Mt Kasios / Jebel Aqra | 35.95 | 35.97 |
| Delphi | 38.48 | 22.50 | Hattusa | 40.01 | 34.62 |
| Mt Parnassus | 38.54 | 22.62 | Dodona | 39.55 | 20.79 |
| Lyktos (Crete) | 35.21 | 25.37 | Isthmia | 37.92 | 22.99 |
| Kythera (ancient town) | 36.23 | 23.03 | Cape Sounion | 37.65 | 24.03 |
| Palaipaphos (Cyprus) | 34.71 | 32.58 | Brauron | 37.93 | 23.99 |
| Mt Olympus | 40.09 | 22.36 | Ephesus | 37.94 | 27.34 |
| Mt Othrys (range) | 39.02 | 22.71 | Argive Heraion | 37.69 | 22.77 |
| Altar of the Twelve Gods | 37.98 | 23.72 | Samos Heraion | 37.67 | 26.89 |
| Athens | 37.97 | 23.72 | Mt Kyllene | 37.94 | 22.40 |
| Eleusis | 38.04 | 23.54 | Delos | 37.40 | 25.27 |
| Olympia | 37.64 | 21.63 | Cyme (Aeolis) | 38.76 | 26.94 |
| Chania (Kydonia) | 35.52 | 24.02 | Thespiai | 38.29 | 23.15 |
| Pylos (Nestor's Palace) | 37.03 | 21.69 | Derveni tombs | 40.72 | 22.97 |
| Knossos | 35.30 | 25.16 | Locri | 38.23 | 16.24 |
| Idaean Cave | 35.21 | 24.83 | Sicyon (not for the map as Mekone) | 37.98 | 22.71 |

Knossos, Kydonia and the Idaean Cave match `research/02`. Do not use Pleiades' "Casius Mons" in Egypt, or the Corycian cave on Parnassus (38.52, 22.52), for the Typhon story.

### Safe-to-print summary (final wording)

1. Hesiod is the first Greek poet who tells us about himself. He names himself in the *Theogony* and says the Muses taught him song while he herded lambs under Mount Helicon.
2. His father had sailed from Cyme, in Aeolis on the coast of Asia Minor, "lacking a good livelihood", and settled at Ascra in Boeotia, a village Hesiod called "bad in winter, sultry in summer, and good at no time".
3. Hesiod lived around 700 BCE. Ancient writers argued over whether he or Homer came first; most modern scholars think Hesiod came a little after Homer.
4. Hesiod's one sea voyage was the short crossing from Aulis to Chalcis, where he won a tripod with a song at funeral games and gave it to the Muses of Helicon.
5. The *Theogony* ("birth of the gods") has about 1,020 lines; the *Works and Days* has 828.
6. "Verily at the first Chaos came to be" (Hesiod, tr. Evelyn-White, 1914). Chaos means a gap or empty space, not a mess. Next came Earth (Gaia), Tartarus and Eros.
7. Night, born from Chaos, bore Aether (the bright upper air) and Day; on her own she bore Doom, Death, Sleep, Dreams, Strife and other dark powers.
8. Earth bore Ouranos (Sky) "equal to herself, to cover her on every side", then the Mountains and the Sea (Pontus), without a partner.
9. Earth and Sky had twelve Titans, then three one-eyed Cyclopes and three Hundred-Handers, each with fifty heads.
10. Ouranos hid his children inside Earth. She made a great sickle, and only the youngest Titan, Kronos, dared to use it: he castrated his father.
11. Aphrodite was born from the sea foam around Ouranos' severed parts, came first to Cythera and then to Cyprus.
12. Kronos swallowed each of his children by Rhea: Hestia, Demeter, Hera, Hades and Poseidon. Rhea hid the last, Zeus, in a cave on Crete and gave Kronos a stone wrapped in swaddling clothes instead.
13. Kronos brought the children up again, "first the stone which he had swallowed last". Zeus set the stone up at Delphi, "to be a sign thenceforth and a marvel to mortal men".
14. Pausanias, a 2nd-century-CE travel writer, was shown a stone at Delphi that was oiled every day and wrapped in raw wool at festivals; this was not the famous *omphalos*.
15. The Cyclopes gave Zeus thunder, lightning and the thunderbolt: "In them he trusts and rules over mortals and immortals."
16. The war between Titans and Olympians lasted "ten full years". The Hundred-Handers hurled three hundred rocks from their strong hands, and the Titans were locked in Tartarus.
17. An anvil dropped from the sky would fall nine days and nights and reach earth on the tenth; dropped from earth, it would take as long again to reach Tartarus.
18. Zeus' last enemy was Typhoeus, a monster with a hundred snake heads, the youngest child of Earth and Tartarus. Zeus blasted him and threw him into Tartarus.
19. A much older Hittite story from Hattusa, in what is now Turkey, has the same pattern: Sky is overthrown by Kumarbi, who bites off his genitals, and Kumarbi is overthrown by the Storm-god; Kumarbi is even given a stone to eat. No one knows exactly how the story reached Greece.
20. In the *Iliad* Zeus, Poseidon and Hades divide the world by lot: sky, sea and the underworld; earth and Olympus are shared.
21. Homer makes Zeus the eldest of the brothers; Hesiod makes him the youngest.
22. Zeus swallowed his first wife, Metis (Wisdom), and Athena was later born from his head, in full armour.
23. At Mekone, Prometheus tricked Zeus into choosing the bones wrapped in shining fat, leaving the meat for humans. That is why, Hesiod says, people burn bones for the gods.
24. Zeus hid fire, and Prometheus stole it back in a hollow fennel stalk. Zeus chained him to a pillar and sent an eagle to eat his liver, which grew back each night.
25. The Caucasus mountains and Prometheus making humans out of clay come from later writers, not Hesiod.
26. As punishment for the fire, the gods made the first woman. Hesiod calls her Pandora, "All-gifts", because all the gods gave her gifts.
27. Pandora's container was a large storage jar (*pithos*), not a box. Only Hope stayed inside, under its lip. The "box" comes from the Dutch scholar Erasmus' *Adages* in the 1500s.
28. Hesiod's view of women is openly hostile: he compares them to drones in a beehive. This is one poet's opinion around 700 BCE.
29. Hesiod tells of five "races" of humans (gold, silver, bronze, heroes and iron), and says he lives in the iron race. The Roman poet Ovid later turned this into four "ages".
30. Deucalion and Pyrrha survived Zeus' flood in a chest and repopulated the world by throwing stones over their shoulders. In Hesiod's lost *Catalogue of Women*, Deucalion is Prometheus' son.
31. The Greeks spoke of "the Twelve Gods", but who the twelve were varied from place to place.
32. The Altar of the Twelve Gods in the Athenian Agora was dedicated around 522 BCE by the tyrant Peisistratus' grandson. Athenians measured road distances from it, and most of it now lies under the Athens–Piraeus railway.
33. Herodotus thought the Greeks got the idea of twelve gods from Egypt.
34. Clay tablets in Linear B from about 1400–1200 BCE already name Zeus, Hera, Poseidon, Artemis and Dionysus, and probably Hermes. Athena may be the "Mistress of Atana".
35. Demeter, Aphrodite, Hephaestus and Hestia are not found on the Linear B tablets.
36. At Pylos, Poseidon seems to have been the most important god.
37. Hestia, goddess of the hearth, swore to stay a virgin, and receives a share of every sacrifice. In Homer she is not a goddess at all: *histiē* is just the word for "hearth".
38. The story that Hestia gave up her Olympian seat to Dionysus is modern; the earliest version found is in Robert Graves' *The Greek Myths* (1955).
39. Dionysus is the only one of the usual twelve with a mortal mother, Semele.
40. In the Homeric Hymn, pirates kidnapped Dionysus. Wine flowed over the ship, a vine and ivy grew up the mast, he became a lion, and the sailors leapt overboard and became dolphins.
41. Hermes, on the day he was born, invented the lyre from a tortoise shell and stole Apollo's cattle.
42. Hephaestus had handmaidens made of gold, "in the semblance of living maids", who could think and speak (*Iliad* 18, tr. Murray).
43. In the *Iliad*, Ares, wounded by a mortal, bellows as loud as nine or ten thousand warriors, and Zeus calls him the most hateful of the gods.
44. Persephone was seized by Hades with Zeus' consent. Because she ate a pomegranate seed, she spends a third of the year below.
45. Hades rules the dead; he is not Death himself, and not a devil. Death (Thanatos) and Sleep (Hypnos) are twin brothers.
46. The nine Muses are daughters of Zeus and Memory. Giving each Muse her own art is a later idea.
47. Even Zeus feared Night: he held back his anger "for he had awe lest he do aught displeasing to swift Night" (*Iliad* 14).
48. The gods' blood is ichor, "for they eat not bread neither drink flaming wine"; they eat ambrosia and drink nectar.

### Sources opened by the verifier (c. 70)

- **Primary texts, Perseus TEI (Greek, Latin, English):** Hesiod *Theogony*, *Works and Days*; Homer *Iliad*, *Odyssey* (Greek and Murray); Homeric Hymns 2, 3, 4, 5, 7, 28 and 29; Apollodorus (Greek and Frazer); Pausanias (Jones; books 1, 2, 5, 9 and 10); Herodotus (Godley); Thucydides (Hobbes, Perseus eng4); Aeschylus *Prometheus Bound* (Smyth); Plato *Phaedrus* (Fowler); Aristophanes *Birds* (Greek); Pindar *Olympian* 9; Ovid *Metamorphoses* 1 (Latin and More).
- **Scans, archive.org:** Evelyn-White 1914 (`hesiodhomerichym00hesi_0`) and the 1936 revision reprint (`hesiodhomerichym1914hesi`); Murray *Odyssey* vol. 1 (`odysseymurray01homeuoft`); Murray *Iliad* vols. 1–2 (`iliadmurray01homeuoft`, `iliadmurray02homeuoft`, `iliad0002home_j4s0`); Erasmus *Adagia* 1520 Aldine (`bub_gb_IALU3tjjWoEC`) and 1558.
- **Project Gutenberg:** #348 (Evelyn-White, revised text) and #7142 (Thucydides, Crawley).
- **Scholarship:** Clay & Vergados, introduction excerpt (Cambridge); Rutherford 2018 (CentAUR, published version); van Dongen, GRBS 51 (2011); Palaima 1998 and 2004 (UT Austin PDFs); Gadbery, *Hesperia* 61 (1992) PDF and Crossref record; BMCR 2006.10.29 (Derveni papyrus); Robert Graves, *The Greek Myths*, §27 (text check).
- **Gazetteer:** Pleiades places dump (CSV), for about 40 places.
- **Museum and image APIs:** Met Collection API (22 objects, all `isPublicDomain` true); Cleveland Museum of Art Open Access API (18 objects, all CC0); Wikimedia Commons API (about 35 files' licences and descriptions).
- **Consistency checks:** `research/00-epic-and-homer.md`, `research/02-minoans.md`, `research/03` (Linear B gods), `research/08`.
- **Search-result level only:** Beazley Archive 200108 (the Sosias cup); the Derveni copying date; Panofsky, *Pandora's Box* (1956).

Not opened, and treated as such: the 1508 Erasmus first edition; British Museum and Berlin collection pages; the UNESCO Derveni page (not re-opened); the Oxford Classical Dictionary; Wikidata (rate-limited; Pleiades used instead).
