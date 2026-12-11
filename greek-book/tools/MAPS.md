# Maps — `tools/map.mjs`

Every map in the book is generated from a JSON spec in `maps/` into an SVG in `assets/maps/`, in one house style.

```sh
node tools/map.mjs maps/odyssey.json           # -> assets/maps/odyssey.svg
node tools/map.mjs maps/odyssey.json --png     # + dist/preview/maps/odyssey.png (Chromium, book fonts)
node tools/map.mjs --all --png                 # rebuild every maps/*.json
#   --scale=4  preview resolution (device pixels per CSS px, default 2)
#   --debug    draw label collision boxes in red
```

The tool prints the SVG size, the projection, the Natural Earth detail level and km per mm, and the relief zoom and tile count. It warns about labels that overlap another label or symbol, route legs that cross land (`atSea`), and anything that could not be moved out of the gutter. Fix them with `pos`, `dx`/`dy` or by moving region and sea labels. A finished map should give no warnings.

**Data.** Natural Earth (public domain) GeoJSON is downloaded on first use into `tools/cache/` (gitignored): land, minor islands, lakes, and rivers and lake centrelines, at 10m, 50m and 110m. The detail level is chosen automatically from the scale: below 8 km per mm the map uses 10m plus `ne_10m_minor_islands`, so Delos, Ithaca and Salamis are drawn. Otherwise it uses 50m. Insets use 110m when they are small enough. Geometry is clipped to the frame, simplified with Douglas–Peucker at about 0.22 pt (`simplify`), and written to 0.1 pt as relative path commands, so the vector part of each map is about 60–80 KB. Reservoirs (modern dams) are left out of the lakes.

**Relief data.** The shaded relief comes from the *Terrain Tiles* open dataset on AWS (Mapzen/Tilezen "terrarium" PNG tiles, `s3.amazonaws.com/elevation-tiles-prod`). The tiles are cached in `tools/cache/terrarium/` and the finished rasters in `tools/cache/relief/`, keyed by a hash of the spec, so rebuilds work offline. Attribution, which belongs in the book's credits: *Shaded relief from Terrain Tiles (AWS Open Data / Mapzen), incorporating SRTM and GMTED2010 elevation data courtesy of the U.S. Geological Survey, ETOPO1 courtesy of NOAA, and EU-DEM produced using Copernicus data and information funded by the European Union.* The relief is embedded in the SVG as base64 JPEG data URIs (no external files), at about 160–265 KB per map. With relief, the SVGs are 220–360 KB.

**Units.** One SVG user unit is one point at the nominal size. The root element has `width="400mm" height="210mm"` and a `viewBox` in points. Place the SVG at its nominal width, for example `width:400mm`, and a label set at 7 pt prints at 7 pt. It also scales to fit any container. Map text is between 6.5 and 9 pt; only the cartouche title is larger.

**Inlining.** Every id and class is prefixed `map-NAME-` (for example `map-odyssey-land` and `map-odyssey-t3`). The root has `id="map-NAME"` and `class="wds-map"`. The one `<style>` block is scoped as `#map-NAME .map-NAME-…`, so several maps can share one HTML page. Fonts are named by family with fallbacks: 'Source Sans 3' for places and the legend, 'Source Serif 4' for seas, regions and islands, and 'Cormorant Garamond' for the cartouche. The book's HTML must load these weights: Sans 400, 400 italic, 600 and 700; Serif 400, 400 italic and 600 italic; Cormorant 600. Label widths come from metrics measured from those fonts.

## Spec reference

```jsonc
{
  "title": "…",                      // <title> for accessibility (defaults to the cartouche title)
  "description": "…",                // optional <desc>
  "size": [400, 210],                // mm, width × height
  "bbox": [west, south, east, north],// lon/lat; must be visible in the frame
  "fit": "contain",                  // "contain" (default: show all of bbox) | "cover" (fill frame, crop)
  "projection": "conicConformal",    // or { "type", "parallels", "rotate", "zoom", "offset": [mm, mm] }
  "detail": "10m",                   // override auto choice ("10m" | "50m" | "110m")
  "simplify": 0.22,                  // pt tolerance
  "margin": 4,                       // mm, inset for keyword-positioned furniture
  "accent": "#B9502B",               // the part's accent colour (badges, stars, cartouche rule)
  "palette": { "sea": "#D3E2E6", … },// override any theme colour (see PALETTE in map.mjs)
  "layers": {
    "lakes": true, "minorIslands": true, "frame": true,
    "coast": "halo",                 // "halo" (light water along coasts) | "lines" (engraved water lines) | "none"
    "rivers": false,                 // true, or { "names": [...], "maxRank": 6, "detail": "10m" }
    "relief": false,                 // true, or an options object (see Shaded relief)
    "graticule": false               // true or a step in degrees
  },
  "gutter": { "at": "center", "width_mm": 24 },   // optional spread fold, see Gutter
  "labels":  [ … ], "routes": [ … ], "areas": [ … ], "markers": [ … ], "coast": [ … ],
  "legend":  { … } | false, "scalebar": { … } | false, "cartouche": { … }, "inset": { … }
}
```

**Projection defaults.** Near the equator (within 15°) the default is Mercator. Regional maps use a Lambert conformal conic. Maps wider than 25° of longitude or taller than 18° of latitude (the whole Mediterranean, Persia, Alexander's empire) use an Albers equal-area conic. Standard parallels sit at one sixth and five sixths of the bbox height, and the map is rotated to the bbox's central meridian. The other types are `mercator`, `transverseMercator`, `azimuthalEqualArea`, `conicEquidistant`, `equirectangular`, `naturalEarth`, `robinson`, `miller` and `orthographic`.

### Shaded relief
`layers.relief: true` adds a hillshade under the vector land. The elevation tiles are reprojected pixel by pixel into the map projection, shaded with a Horn gradient, and lit from several directions: mainly from the northwest, with softer fill from the west, north and southwest, at 45° altitude. The result is coloured toward warm brown shadows and cream highlights, with a slight tint on high ground, and clipped to land. The coastline is stroked on top. By default a gentle depth tint is also drawn over the sea: paler on the shelf, a little darker in deep water.

Options, all optional:
`{ "dpi": 200, "zoom": auto, "maxTiles": 360, "exaggeration": auto, "shadow": 0.62, "highlight": 0.55, "tint": 0.3, "blur": 1, "quality": 72, "sea": true, "seaDpi": 72, "shadowColor", "highlightColor", "highColor", "seaShallow", "seaDeep" }`.
- `exaggeration` is chosen from the scale: about 6.5 for Greece and 11 for Alexander’s empire (capped at 14).
- `sea: false` drops the depth tint.
- Lower `dpi` or `quality` if a map's raster grows beyond about 600 KB.

Over relief, land halos become paler and thinner so that the hills show through.

### Gutter
A map that runs across a two-page spread sets `"gutter": { "at": "center", "width_mm": 24 }`. `at` may also be an x position in mm from the left edge, and `gutter: true` means the centre with a 20 mm width.

Labels, badges and markers, the legend, the cartouche, the scale bar and the inset all keep clear of that vertical band. Coastlines, relief, areas and route lines still cross it.
- A placed label is penalised in the gutter and then slid sideways out of it.
- Furniture is shifted out of it.
- Anything that cannot be moved, such as a symbol at a fixed coordinate or a path label, is reported as `… in the gutter` / `could not be moved clear of the gutter`.
- `--debug` shows the band in red.

If a city falls in the fold, move the map with `projection.offset` (mm) or `zoom`, as `alexander.json` does.

### labels
`{ "text", "lon", "lat", "kind", … }`. Use `\n` in `text` for line breaks.

| kind | look | symbol |
|---|---|---|
| `capital` | sans semibold 8.5 | star (accent) |
| `major` | sans semibold 8.2 | dot |
| `city` | sans 7.6 | dot |
| `town` | sans 6.8, soft ink | small dot |
| `site` | sans 7.4 | ring (sanctuary or site) |
| `battle` / `seabattle` | sans semibold 7.2, crimson | crossed swords / galley |
| `mountain` | serif italic 7, brown | triangle |
| `island` | serif italic 7, slate | none; the label is placed beside the point, preferring the sea |
| `region` | serif capitals, letterspaced 0.24 em, 8 | none; centred |
| `sea` | serif italic capitals, letterspaced 0.3 em, 9, Aegean blue, sea halo | none; centred |
| `range`, `river`, `note` | small italic labels | none; centred |

Options:
- `sub` adds a smaller italic second line, for a date or a modern name.
- `pos` places the label: `E`, `W`, `NE`, `SE`, `NW`, `SW`, `N`, `S` or `C`. Leave it out and the label goes to the free position with the lowest cost.
- `dx` and `dy` nudge the label, in mm.
- `anchor` sets the text anchor.
- `gap` is the distance from the symbol, in pt.
- `rotate` turns the label, in degrees.
- `curve` sets the angle of an arc for curved sea or region names; positive arches up.
- `path` runs the text along a curve through `[[lon,lat], …]`, for rivers and straits.
- `size`, `weight`, `italic`, `color`, `upper`, `spacing` (em) and `font` (`sans`, `serif` or `display`) override the kind's style.
- `symbol` sets the symbol: a symbol name or `"none"`.
- `badge` replaces the symbol with a numbered disc. A `battle` badge is crimson, and `badgeColor` sets another colour.
- `halo` sets the halo: `"land"`, `"sea"`, `"paper"` or `false`. By default it follows whether the label sits on land or sea.
- `leader: true` draws a hairline from the symbol to the label. When there is no symbol, it draws from the point itself. For small islands, combine it with `pos` and a large `gap` to set the name out in the sea (Ithaca in `greek-world.json`).
- `priority` changes the placement order.
- `allowOverlap` silences the overlap warning.

### routes
`{ "points": [...], "legend", "color", "width", "style", "arrows", … }`. Each point is a stop, `[lon, lat]`, or a pass-through point, `{ "via": [lon, lat] }`. Via points shape the line (for example to keep it at sea) but do not end a leg.

The line is smoothed with a Catmull–Rom spline (`tension`, default 0.5). Set `"smooth": false` to draw straight great-circle legs instead.

- `style`: `solid`, `dashed` or `dotted`. `dash` sets a custom dash array.
- `color`: `route` (terracotta), `accent`, `blue`, `battle` or a hex value.
- `arrows`: `"legs"` puts one arrowhead halfway along each leg between stops. The other values are `"end"`, `"both"`, `"none"`, or a number for a spacing in mm.
- `arrowSize` sets the arrowhead size.
- `casing: false` removes the pale underline.
- `label: { "text", "at": 0–1, "side": "above"|"below", "offset" }` sets text along the route.
- `opacity` lightens a secondary strand, such as the Odyssey's blown-back leg (0.6, dotted, no casing).
- `atSea: true` checks the smoothed line against the land polygons and warns `route N crosses land near …`. The check ignores the 6 pt around each stop. Add `via` points until the map builds cleanly.

### areas
`{ "coords": [[lon,lat], …], "color", "opacity", "hatch", "legend", … }` tints a territory.

- The polygon's winding is fixed automatically.
- The tint is clipped to land (`clipToLand`, default true) unless you set `"clip": "none"` or `"clipToLand": false`.
- `edge` sets the boundary: `"line"` (default dashed line), `"band"` (a soft inner colour band, `band` mm wide, default 7, fading inward), `"both"` (band plus a fine dashed edge) or `"none"`. The band is clipped to the area, so it never bleeds outward.
- `hatch: true` or an angle in degrees hatches the area instead of filling it.
- The dashed border can be changed with `stroke`, `dash` and `strokeWidth`, or removed with `"stroke": false`.
- `smooth: true`, or a Catmull–Rom tension such as `0.5`, rounds hand-drawn outlines. 80–120 points with `smooth: 0.5` gives a credible historical boundary.
- The `legend` text adds a swatch to the key.

### markers
`{ "type": "badge"|"star"|"swords"|"ship"|"dot"|"ring"|"triangle", "lon", "lat", "n", "color", "dx", "dy" }` draws a symbol with no label.

### legend, scalebar, cartouche, inset
The cartouche, key and scale bar share one border: a paper panel with a 0.8 pt rule and an inner hairline 2.2 pt inside it. `position` is a keyword (`top-left`, `top-right`, `bottom-left`, `bottom-right`, `top` or `bottom`) or `[x, y]` in mm for the top-left corner. Labels are kept clear of all four boxes.

- **legend**: `{ title (default "Key"; null for none), items, note, width (mm), size, noteSize }`.
  - Without `items`, the key lists the routes and areas that have a `legend` text, then every symbol the map uses.
  - An item is one of `{ "route": i }`, `{ "area": i }`, `{ "symbol": "ring", "text" }`, `{ "badge": "1", "color", "text" }` or `{ "line": { color, dash, width }, "text" }`.
  - `note` is wrapped in italic serif under a hairline, for caveats.
- **scalebar**: `{ position, km, miles: true, box: false }`. The length is a round number of km near 13% of the width, measured at the map centre. On equal-area maps the scale is only true near the centre.
- **cartouche**: `{ title, subtitle, position, size }`. A Cormorant Garamond title in a double-ruled paper box, with an accent rule.
- **inset**: `{ bbox, size: [w, h] mm, position, projection, labels: [{ text, lon, lat, kind, size }] }`. A locator map with the main frame outlined in the accent colour.

## Coastlines are modern

Natural Earth draws today's coasts, and several ancient coasts were different:
- **Thermopylae**: the pass was a strip a few tens of metres wide between cliff and sea. Silt from the Spercheios has since moved the shore about 5 km away.
- **Miletus and Priene**: they lay on the Latmian Gulf, which the Maeander has filled. Lake Bafa is what remains of it.
- **Ephesus**: the city is now inland.
- **The Nile delta, Mesopotamia and the head of the Persian Gulf**: all have changed.

For a map where this matters, add a hand-drawn override:

```jsonc
"coast": [
  { "type": "sea",  "coords": [[27.20,37.55],[27.55,37.60],[27.60,37.45],[27.25,37.42]], "smooth": true },
  { "type": "land", "coords": [[…]], "stroke": false }
]
```

`sea` polygons are filled with the sea colour and `land` polygons with the land colour, on top of the base map and under areas, routes and labels. The whole outline of the polygon is stroked as coastline. Draw it so that its edge *is* the ancient shore, letting edges run inside the old land or sea where they won't show, or set `"stroke": false`. Overrides do not get the coastal halo, and `areas` with `clip: "land"` still use the modern land. Say "modern coastline" in the legend note wherever the difference is noticeable.

Other limitations:
- Label placement is greedy. It avoids other labels, symbols, routes and furniture, but not coastlines, so crowded areas need `pos` or `dx`/`dy`.
- Curved labels hold one line only.
- Route curves can overshoot onto land between widely spaced points. Add `via` points.
