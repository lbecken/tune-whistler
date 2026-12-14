# Final image-rights check

Checked 2026-12-14 with `node tools/licence-check.mjs --verdicts <file>`. The script covers every registered image
that a spread uses (`data-img` in `spreads/*.html`, `demo-*` ignored): **458 images**. 306 Commons files, 115 Met
objects, 20 Cleveland, 6 Art Institute of Chicago, 2 Rijksmuseum, 2 museum-digital (SMB Münzkabinett) and one each
from Minneapolis, OPenn (Archimedes Palimpsest), Project Gutenberg, Crossref/PLOS, Internet Archive and Livius.org.
For each image the licence was read again from the holder's own machine-readable metadata:

- **Commons:** MediaWiki `extmetadata`, the licence templates in the wikitext, EXIF, and the deletion/move logs.
- **The Met:** `isPublicDomain`.
- **Cleveland:** `share_license_status`.
- **Art Institute of Chicago:** `is_public_domain`.
- **Minneapolis:** `rights_type`.
- **Rijksmuseum:** linked-data rights URIs.
- **museum-digital:** `image_rights`.
- **OPenn:** the XMP sidecar's `xapRights:WebStatement`.
- **Crossref:** `license`.
- **Internet Archive:** `licenseurl`.
- **Commons files that came from the Walters or the Getty:** also checked against the museum's own object page.

Every host could be reached, so no image is UNVERIFIED. Flagged files were then reviewed by hand. The hand
verdicts (4 ids) are applied through `--verdicts` and recorded in the tables below.

## Summary

| category | count |
|---|---|
| Verified OK (licence confirmed open and matching the registry) | 454 |
| Licence differs from the registry but is still allowed (registry text needs a fix) | 2 |
| FAIL (not confirmed open, must be replaced) | 2 |
| UNVERIFIED (host blocked or unreadable) | 0 |
| Low-resolution notes (< 1000 px long side; print quality, not rights) | 19 (one of them is a FAIL) |
| Cultural-heritage notices (notes only) | 5 |
| Restrictions such as personality rights or trademark | 0 (the only `Restrictions` values found are `ita-mibac`, listed under heritage) |
| Commons files missing, deleted or renamed | 0 |

## FAIL: replace

| id | spreads | registry licence | licence found in metadata | problem | recommended action |
|---|---|---|---|---|---|
| `c22s2-arrowheads` | p4-c22-s2-the-pass | CC0 1.0 (Marco Prins / Livius.org) | Livius picture page, HTML table row `License: CC0 1.0 universal` (link to CC0 legalcode). The JPEG has no XMP/IPTC rights and the page has no `rel=license` or JSON-LD. Every Livius page, including `/copyright/`, carries the footer "All content copyright © 1995–2020, 2026 Livius.org. All rights reserved." | Conflicting statements from the holder, with no machine-readable licence to settle them, so the licence is not confirmed open. It is also only 550×518 px, and the object is in a Greek state museum (NAM Athens; Law 3028/2002 notice). | **Replace.** Candidate 1: Commons `File:Iron arrowheads and spearheads from Thermopyles.jpg`. Licence: CC BY 2.0 (extmetadata, plus `{{cc-by-2.0}}`, Flickr-review passed). Author: Therese Clutario. 2048×1536. The whole NAM display case of Thermopylae finds, with rows of bronze and iron arrowheads plus spearheads. It is a wider view than the current close-up and was taken through glass (slight glare), but it is 4× the resolution and shows the same objects. Candidate 2: `File:Ancient Greek arms and armor at the National Archaeological Museum on October 6, 2021.jpg`. Licence: CC BY-SA 4.0 (`{{self\|cc-by-sa-4.0}}`). Author: George E. Koronaios. 6000×4000. A full armour case whose right-hand panel holds the "Bronze arrowheads from the battlefield of Thermopylae, Kolonos Hill, 480 BC". It would need a tight crop (about 900 px), so use it only small. Both are NAM photos and carry the same Greek-museum heritage note. |
| `p3-opener-megara-hyblaia-aerial` | p3-c00-opener, p0-c00-s2-contents | CC BY-SA 4.0 (Davide Mauro) | `LicenseShortName="CC BY-SA 4.0"`, `{{self\|cc-by-sa-4.0}}`, credit `{{own}}` | **A photograph of a printed aerial photograph.** The file is in `Category:Panels and models at Museo Paolo Orsi`. EXIF: Apple iPhone 8, 1/14 s, f/1.8, ISO 100, i.e. hand-held indoors, not an aircraft; cropped in Photoshop from 4032×3024. The image shows print glare at the top left and halftone print colours. The uploader added it in one batch (2018-04-10) with other photos of Museo Paolo Orsi panels: `Mappa archeologica di Thapsos`, `Cronologia di Siracusa`, `Ritrovamenti archeologici in Ortigia`. Two more of his files, `Posizione di Megara Hyblaea` and `Planimetria di Megara Hyblaea`, are also panel photos. The CC BY-SA licence covers only the snapshot; the aerial photograph has an unknown rights holder. | **Replace.** Candidate 1: Commons `File:Megara Hyblaea 05.jpg`. Licence: CC BY-SA 4.0. Author: Davide Mauro. 4272×2848, Canon EOS 450D EXIF, taken on site 2016-12-04. It looks down one of the straight archaic streets of the grid plan, lined with house foundations and cypresses. It is ground level, not aerial, but it still shows the planned grid. Candidate 2: `File:Megara Hyblaea - Main road looking north.jpg`. Licence: CC BY-SA 2.0 (`{{cc-by-sa-2.0}}`, Flickr-reviewed). Author: Alun Salt. 2057×1285. The main road of the grid with the oil-refinery towers on the horizon. It is lower resolution and the refinery is visible. (No openly licensed true aerial view was found on Commons.) |

## Licence differs but still allowed: registry corrections

| id | spreads | registry licence | licence found in metadata | problem | recommended action |
|---|---|---|---|---|---|
| `prologue-tiresias-krater` | p0-c01-s2-nine-sagas | Public domain (PD Mark URL) | `LicenseShortName="Public domain"` (artwork only). Wikitext `{{Art Photo … \|artwork license = {{PD-old-100-1923}} \|photo license = {{self\|Cc-by-4.0}}}}`, photographer Marie-Lan Nguyen | A calyx-krater is a 3-D object, so the photographer's CC BY 4.0 applies, and the API's "Public domain" describes only the artwork. | **Fix registry text:** `license: "CC BY 4.0"`, `licenseUrl: "https://creativecommons.org/licenses/by/4.0/"`. Keep the author "Dolon Painter; photograph by Marie-Lan Nguyen". The printed credit becomes "Marie-Lan Nguyen, CC BY 4.0". |
| `c19s2-empedocles-1580` | p3-c19-s2-numbers-rivers-paradoxes | CC BY 4.0, author "Unknown" | `LicenseShortName="CC BY 4.0"`, `AttributionRequired=true`, credit `{{Wellcome Images}}` (Wellcome V0001766; Wellcome Collection works/kj8kymrh, CC-BY-4.0) | The licence is right, but CC BY requires attribution and the registry names no one. | **Fix registry text:** `author: "Wellcome Collection"` (licence unchanged, CC BY 4.0). Printed credit: "Wellcome Collection, CC BY 4.0". |

Optional precision changes. All of these are allowed as they stand and need no change for compliance:

- **Registry "Public domain"; the photographer dedicated the photo CC0, artwork PD:** `c11-pers-eleusinian-relief`, `c18s2-exekias-game`, `c38s2-eucratides-gold`, `c32s2-democritus-terbrugghen`. The registry could read "CC0".
- **`c10-beast-hydra-lekythos`:** the Walters' own object page (48.227) confirms CC0.
- **`c37s3-getty-hephaistion`:** the Commons page is tagged `{{PD-old-70-1923}}`, which is a mistagged photo licence. The Getty object page for 73.AA.28 gives `"license": "http://creativecommons.org/publicdomain/zero/1.0/"` (Open Content). The registry could read "CC0 (Getty Open Content)".

## Reviewed and kept (flagged by the script, no action)

- **Author does not match Artist:**
  - `c09-crea-ludovisi-throne` and `c34s4-aristotle-altemps` (both `{{PD-self}}` by Jastrow, so no attribution is required).
  - `c24s1-herodotus-bust` (Met CC0 via Commons, Artist empty).
- **"Scanned" in the description:** `c28s3-epidauros-bowl` is the photographer's own film scan (Category "Scanned with Nikon Coolscan V ED"). CC BY-SA 3.0 (also GFDL).
- **"Book pages":**
  - `c25s2-foltz`, `c33s2-holkham-thucydides` and `c33s2-holkham-thucydides-profile` are Rijksmuseum CC0 scans of 19th-century photomechanical prints (e.g. RP-F-2001-7-36-1, photographer Ch. Winter).
  - These are public-domain prints, not modern works.
- **Dual-tagged files where the registry already gives the photo licence:**
  - `c09-gods-poseidon`, `c09-gods-hestia` and `c36s1-philip-head` (CC BY 4.0, artwork PD).
  - `c34s3-plato-capitoline` (CC BY 2.5).
  - These are correct.

## Cultural-heritage notices (notes, not failures)

| id | spreads | notice |
|---|---|---|
| `c19s2-porta-rosa-elea` | p3-c19-s2-numbers-rivers-paradoxes | `Restrictions: ita-mibac`; `{{Monumento italiano\|065009487-MIBAC}}`; Category "Italian MiBAC disclaimer warning". Commercial reproduction of Italian state cultural property may need a concession (D.Lgs. 42/2004). |
| `c31s2-riace-warrior` | p5-c31-s2-bronze | `Restrictions: ita-mibac`; `{{Italy-MiBAC-disclaimer}}` (Museo Archeologico Nazionale di Reggio Calabria). |
| `c16s2-keadas-cave` | p3-c16-s2-raising-a-spartan | `{{Cultural Heritage Greece\|GR-J16-0034}}` |
| `c17s1-hera-temple` | p3-c17-s1-olympia | `{{Cultural Heritage Greece\|GR-G14-0039}}` (Greek Law 3028/2002 applies to commercial use of images of monuments) |
| `p4-opener-gate-all-nations` | p4-c00-opener, p0-c00-s2-contents | `{{Cultural Heritage Iran\|20}}` (a monument ID only, no restriction template) |

## Low-resolution notes (< 1000 px on the long side; print quality only)

The file size is the one in the registry. The Commons source size is given where it is bigger, which means a re-crop
from the original could help.

| id | spreads | file px | source px |
|---|---|---|---|
| c04-story-calvert | p1-c04-s1 | 496×831 | 496×831 |
| c04-story-sophia | p1-c04-s1 | 634×891 | 1093×1273 (crop) |
| c10-beast-hydra-lekythos | p2-c10-s3 | 524×513 | 1343×1799 (crop) |
| c10-hero-medea-chariot | p2-c10-s2 | 812×799 | CMA print 3064×3400 (crop) |
| c14s2-coin-aegina-turtle | p3-c14-s2 | 465×465 | AIC IIIF |
| c14s2-coin-athens-owl | p3-c14-s2, p9-c04-s1 | 570×570 | AIC IIIF |
| c14s2-coin-corinth-pegasus | p3-c14-s2 | 978×978 | 1397×1397 |
| c14s2-coin-lydia-electrum | p3-c14-s2, p3-c99-timeline | 749×749 | 1338×1338 |
| c16s3-cynisca-base | p3-c16-s3 | 675×506 | 675×506 |
| c17s3-nero-aureus | p3-c17-s3 | 715×701 | Met |
| c21s2-louis-1896 | p4-c21-s2, p8-c45-s2 | 699×999 | 699×999 |
| c22s2-arrowheads (FAIL) | p4-c22-s2 | 550×518 | — |
| c23s1-lenormant | p4-c23-s1 | 940×401 | 1000×802 (crop) |
| c27s4-carrey-west-pediment | p5-c27-s4 | 557×350 | 1267×875 (crop) |
| c34s4-raphael-plato-aristotle | p6-c34-s4 | 764×800 | 3820×2964 (crop) |
| c39s1-pharos-coin-hadrian | p7-c39-s1 | 696×694 | 1436×694 (crop) |
| c40s3-woodcroft-fig50 | p7-c40-s3 | 802×904 | Gutenberg |
| c42s1-flamininus-stater-obv | p8-c42-s1 | 689×710 | museum-digital |
| c42s1-flamininus-stater-rev | p8-c42-s1 | 689×708 | museum-digital |

## Rerunning

`node tools/licence-check.mjs [--verdicts verdicts.json] [--only id1,id2] [--refresh]`. HTTP answers are cached in
`/tmp/claude-0/s/569447175945/scratchpad/licence/` (or `$LICENCE_CACHE`, or `--cache DIR`), so a rerun only fetches
what is missing. Results go to `results.json` and `results.md` in that folder.

The verdicts file used for this report is a JSON map `{id: {status, note, correction}}` holding the four hand
verdicts above: the two FAILs and the two registry corrections. That file is in the same scratch folder, so it may
not survive a cleanup.
