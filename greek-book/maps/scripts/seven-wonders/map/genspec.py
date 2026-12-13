# Writes maps/p7-c41-s3-wonders.json (Chapter 41 spread 3: the Seven Wonders).
# Coordinates: Verification log of research/41-drama-in-stone.md, "Coordinates" table (Pleiades reprPoint, 2 dp).
import json, sys
INK = "#2E2620"; SOFT = "#6A625B"; ACC = "#0F6B6B"
W = [  # n, label, sub, lon, lat, pos, dx, dy
  (1, "Walls and Hanging\nGardens of Babylon", "gardens’ existence and\nplace debated", 44.42, 32.54, "NW", 0, 0),
  (2, "Statue of Zeus,\nOlympia", "see Chapter 17", 21.63, 37.64, "S", 0, 0),
  (3, "Colossus of Rhodes", "fell about 226 BCE", 28.23, 36.44, "SE", 0, 0),
  (4, "Great Pyramid, Giza", "still standing", 31.13, 29.98, "E", 0, 0),
  (5, "Mausoleum,\nHalicarnassus", "ruins", 27.42, 37.04, "W", 0, 0),
  (6, "Temple of Artemis,\nEphesus", "ruins", 27.36, 37.95, "E", 0, 0),
  (7, "Lighthouse of Alexandria", "on later lists, not on Antipater’s;\nsee Chapter 39", 29.89, 31.21, "W", 0, 0),
]
labels = [
  {"text": "MEDITERRANEAN SEA", "kind": "sea", "lon": 24.6, "lat": 34.0},
  {"text": "AEGEAN\nSEA", "kind": "sea", "lon": 25.1, "lat": 39.0, "size": 8},
  {"text": "Nile", "kind": "river", "lon": 31.55, "lat": 28.9, "rotate": -80},
  {"text": "Euphrates", "kind": "river", "lon": 40.6, "lat": 35.0, "rotate": -32},
  {"text": "Tigris", "kind": "river", "lon": 43.3, "lat": 35.9, "rotate": -58},
  {"text": "EGYPT", "kind": "region", "lon": 28.4, "lat": 29.2, "color": SOFT, "size": 8},
  {"text": "Athens", "kind": "city", "lon": 23.72, "lat": 37.97, "pos": "E", "color": SOFT, "symbolColor": SOFT},
]
for n, t, sub, lon, lat, pos, dx, dy in W:
  l = {"text": t, "kind": "major", "lon": lon, "lat": lat, "badge": str(n), "badgeColor": ACC,
       "sub": sub, "subSize": 7, "pos": pos, "color": INK, "size": 8.4, "weight": 600}
  if dx: l["dx"] = dx
  if dy: l["dy"] = dy
  labels.append(l)
spec = {
  "title": "The Seven Wonders: Antipater’s seven, around 100 BCE, and the Lighthouse",
  "description": "Map of the eastern Mediterranean and Mesopotamia with seven numbered markers, keyed to the cards: 1 the walls and Hanging Gardens of Babylon, one hollow marker with a question mark because the gardens' existence and place are debated; 2 the statue of Zeus at Olympia, see Chapter 17; 3 the Colossus of Rhodes, fell about 226 BCE; 4 the Great Pyramid at Giza, still standing; 5 the Mausoleum at Halicarnassus, ruins; 6 the Temple of Artemis at Ephesus, ruins; 7 the Lighthouse of Alexandria, on later lists but not on Antipater's, see Chapter 39. Athens is shown for orientation. Coastlines are modern; no borders are drawn. Coordinates from Pleiades.",
  "size": [190, 102],
  "bbox": [19.6, 28.5, 47.6, 40.4],
  "fit": "cover",
  "accent": ACC,
  "layers": {"relief": True, "rivers": {"names": ["Nile", "Euphrates", "Tigris"], "maxRank": 99}},
  "labels": labels,
  "cartouche": {"title": "The Seven Wonders", "subtitle": "Antipater’s seven, around 100 BCE, and the Lighthouse", "position": [92, 4], "size": 12},
  "legend": {"title": None, "position": [129, 74], "width": 58, "size": 7, "noteSize": 7,
    "items": [
      {"badge": "1", "color": ACC, "text": "Wonder, numbered as on the cards"},
      {"badge": "?", "color": ACC, "text": "Hollow: existence and place debated"},
      {"symbol": "dot", "text": "City, for orientation", "color": SOFT}],
    "note": "Numbers follow Antipater’s order; the Lighthouse came later. Places from Pleiades. Modern coastline; no borders."},
  "scalebar": {"position": "bottom-left", "km": 300, "miles": True, "box": False},
}
json.dump(spec, open(sys.argv[1], "w"), ensure_ascii=False, indent=1)
print("wrote", sys.argv[1])
