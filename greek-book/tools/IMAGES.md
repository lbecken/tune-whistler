# Sourcing images for Wine-Dark Sea

Every photograph and artwork in the book comes through `tools/img.mjs`. It finds openly
licensed images, shows you contact sheets, downloads the chosen file and records its licence
and credit in `assets/images.json` (committed). The image files in `assets/img/` are a cache
and are not committed: `node tools/img.mjs fetch` (or `npm run images`) restores them.

## Workflow

1. **Search**, with a contact sheet:
   `node tools/img.mjs search commons "Lion Gate Mycenae" --limit 20 --sheet`
   This prints numbered results and the path of a PNG sheet at `tools/cache/sheets/<slug>.png`.
   Open the sheet with your image-reading tool and pick candidates by number.
2. **Inspect** a candidate at ~1000 px: `node tools/img.mjs view 6` (N = result number from the
   last search), or `view commons:"File:X.jpg"`, `view met:255154`, `view cma:144965`.
3. **Add** it under an id you choose (kebab-case and descriptive, e.g. `lion-gate-mycenae`):
   `node tools/img.mjs add lion-gate-mycenae --commons "File:Lion Gate, Mycenae, 201507.jpg" --title "The Lion Gate, Mycenae, c. 1250 BC"`
   Each result line prints the exact `add` flag to copy. Give a readable `--title` (Commons titles are often file names).
   Optional: `--crop x,y,w,h` (fractions of the image), `--max 2600` (long side), `--author`, `--note`.
   Re-adding an existing id needs `--replace`.
4. **Use** it in a spread: `<img data-img="lion-gate-mycenae" alt="...">`.

Other commands: `show <id>`, `list` (`!` = file missing), `remove <id>`, `credits [--ids] [--urls]`,
`fetch [--all]`, `info commons "File:A.jpg" "File:B.jpg"` (up to 50 titles in one API call).

## Providers and query tips

| provider | best for | tips |
|---|---|---|
| `commons` | sites, landscapes, famous objects, old paintings and engravings | Use English names plus the place: `"Bull leaping fresco Knossos"`. Commons search syntax works: `incategory:Quality_images`, `incategory:Featured_pictures_on_Wikimedia_Commons`, `incategory:"Mask of Agamemnon"`, `intitle:Parthenon`. Museum inventory numbers help (`NAMA 624`, `AMH`). Default hides non-free files and files under 1200 px; `--min 800` loosens it, `--all` shows everything. |
| `met` | Greek vases, sculpture, gold, coins on plain backgrounds (all CC0) | `--dept 13` = Greek and Roman Art; `--highlight` = the Met's masterpieces. Search for subjects (`Herakles`, `Odysseus`, `hoplite`) or painters (`Exekias`, `Berlin Painter`). Results show the Met's subject tags. Dimensions are only known after download. |
| `cma` | vases, coins, small objects, prints (all CC0) | `--type Ceramic` (or `Coins`, `Print`, `Sculpture`) narrows results. |

On Commons, Featured (FP), Quality (QI) and Valued (VI) images are marked `[FP]`/`★FP` and moved
up the results. Prefer them.

**Fallback order:** a Met/CMA museum photo for objects (the "object in focus" spreads) → a
Commons FP/QI image → another Commons image → other open-access museums by `--url` (the Getty,
the Rijksmuseum, the Smithsonian, the Art Institute of Chicago, the National Gallery of Art, the
Walters, NASA) with every licence field typed in by hand.

## Licence rules

- Accepted: public domain, CC0, CC BY, CC BY-SA (any version). The tool checks this and refuses
  NC, ND, non-free, fair-use and unknown licences.
- `--force --license "..." --license-url "..."` overrides the check only when you have checked the
  licence yourself (e.g. a PD painting tagged oddly). The override is recorded in `note`.
- `--url` images need `--title --author --license --license-url --source` (the human page).
- CC BY / BY-SA images must be credited: `credits` builds the back-of-book list from the manifest.
  Do not edit `author`/`license` by hand unless the source is wrong.

## Quality rules

- Prefer ≥ 2000 px on the long side (the tool warns below that); 1200 px is the minimum, for small
  pictures only. Downloads are capped at 2600 px, as progressive JPEG q84 (PNG only when the
  source has real transparency).
- Sharp, well lit, straight-on, uncluttered. Museum objects on plain backgrounds for "object in
  focus" spreads. Sites in good light, wide enough to read the place.
- Avoid watermarks, frames, tourists, scaffolding and cranes, glare on glass, heavy vignetting,
  phone snapshots and images that are mostly sky. Use `--crop` to trim empty sky or a cluttered edge.
- Check the sheet and `view` before adding; do not add an image you have not looked at.

## Etiquette and troubleshooting

- The tool sends a descriptive User-Agent, throttles Wikimedia to about 1 request per second
  (also across parallel processes), honours `Retry-After`, retries 5 times, and caches API answers
  for a day in `tools/cache/api/` (`--no-cache` bypasses). If you see repeated `HTTP 429` from
  Wikimedia, wait a minute rather than looping.
- Wikimedia now serves thumbnails only at standard widths, so a 2600 px request may arrive as
  3840 px and is reduced locally. That is expected.
- HTTP goes through Node's fetch. If fetch cannot connect (for example a proxy it ignores), the tool
  switches to `curl` automatically. `IMG_HTTP=curl` forces curl.
- The manifest is read, changed and written back with sorted keys. Other people's entries are
  kept, so you may also add an entry by hand (keep the schema: `file, title, author, license,
  licenseUrl, source, origin, originalUrl, width, height, note`).
