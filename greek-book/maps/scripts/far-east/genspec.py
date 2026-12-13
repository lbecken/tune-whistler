#!/usr/bin/env python3
"""Spec for the Chapter 38 spread 2 locator map (Greeks in Bactria and India).
Places and labels only from the Ch38 Verification log, 'Safe for the map - Map 2' and its Coordinates table (Pleiades)."""
import json, sys
out = sys.argv[1] if len(sys.argv) > 1 else 'maps/p7-c38-s2-far-east.json'
GREEK = '#B5623A'   # Greek kingdoms of Bactria and India (distinct from Spread 1's Seleucid ochre)
INK = '#2E2620'; GREY = '#6A625B'; ACC = '#1F6F78'
W, H = 125.4, 101.9
spec = {
  "title": "Greeks in Bactria and India, 3rd–1st centuries BCE",
  "description": ("Locator map of Central Asia and northern India. A faint rust wash marks the Greek kingdoms of Bactria "
    "and India (approximate, no frontiers known). Numbered places match the panels: 1 Ai Khanoum on the Oxus, a Greek city "
    "of about 290 to 145 BCE with the Delphic maxims; 2 Bactria, with Bactra (Balkh); 3 Old Kandahar, Ashoka's Greek edicts, "
    "3rd century BCE; 4 Sagala, Menander's city in the Questions of King Milinda (probable site); 5 the Heliodorus pillar at "
    "Besnagar near Vidisha, 2nd century BCE, set up by a man of Taxila; 6 Gandhara, Buddhist sculpture of the 1st to 3rd "
    "centuries CE. Pataliputra, the Mauryan capital, lies to the east. An inset shows the distance from Athens. "
    "Coordinates from Pleiades. Modern coastline and rivers."),
  "size": [W, H],
  "bbox": [61.6, 21.2, 87.0, 40.6],
  "fit": "cover",
  "accent": ACC,
  "layers": {"relief": True, "rivers": {"names": ["Amu Darya", "Indus"], "maxRank": 99}},
  "areas": [
    {"coords": [[64.6,36.6],[65.6,37.7],[66.8,38.2],[68.4,38.3],[69.9,38.0],[71.2,37.3],[71.4,36.3],[71.0,35.4],
                [72.4,35.0],[73.8,34.6],[75.2,33.2],[75.4,32.0],[74.4,31.5],[73.0,31.9],[71.6,32.6],[70.4,33.6],
                [69.0,34.2],[67.6,34.9],[66.0,35.4],[64.9,35.8]],
     "color": GREEK, "opacity": 0.30, "edge": "none", "smooth": 0.5}
  ],
  "labels": [
    {"text": "Oxus", "kind": "river", "lon": 64.9, "lat": 38.75, "rotate": -38, "sub": None},
    {"text": "Indus", "kind": "river", "lon": 69.6, "lat": 27.6, "rotate": -62},
    {"text": "BACTRIA", "kind": "region", "lon": 67.6, "lat": 36.05, "color": "#8A4526", "size": 8, "weight": 700},
    {"text": "GANDHARA", "kind": "region", "lon": 71.0, "lat": 34.75, "color": "#8A4526", "size": 7.6, "weight": 700,
     "sub": "Buddhist sculpture, 1st–3rd c. CE", "subSize": 7},
    {"text": "MAURYAN INDIA", "kind": "region", "lon": 82.6, "lat": 28.9, "color": GREY, "size": 8},
    {"text": "Ai Khanoum", "kind": "major", "lon": 69.41, "lat": 37.17, "pos": "N",
     "sub": "Greek city, about 290–145 BCE"},
    {"text": "Bactra (Balkh)", "kind": "city", "lon": 66.90, "lat": 36.77, "pos": "W"},
    {"text": "Old Kandahar", "kind": "major", "lon": 65.66, "lat": 31.60, "pos": "S",
     "sub": "Ashoka’s Greek edicts, 3rd c. BCE"},
    {"text": "Taxila", "kind": "city", "lon": 72.83, "lat": 33.76, "pos": "E", "sub": "home of Heliodorus"},
    {"text": "Sagala?", "kind": "site", "lon": 74.54, "lat": 32.24, "pos": "SE", "sub": "Menander’s city (Milinda)"},
    {"text": "Besnagar (Vidisha)", "kind": "major", "lon": 77.81, "lat": 23.52, "pos": "E",
     "sub": "Heliodorus pillar, 2nd c. BCE"},
    {"text": "Pataliputra", "kind": "city", "lon": 85.14, "lat": 25.61, "pos": "S", "sub": "Mauryan capital"},
  ],
  "markers": [
    {"type": "badge", "n": "1", "lon": 69.41, "lat": 37.17, "dx": -3.6, "dy": 2.6, "color": ACC},
    {"type": "badge", "n": "2", "lon": 67.6, "lat": 36.05, "dx": -12.2, "dy": 0, "color": ACC},
    {"type": "badge", "n": "3", "lon": 65.66, "lat": 31.60, "dx": -3.8, "dy": -1.6, "color": ACC},
    {"type": "badge", "n": "4", "lon": 74.54, "lat": 32.24, "dx": -3.6, "dy": 1.6, "color": ACC},
    {"type": "badge", "n": "5", "lon": 77.81, "lat": 23.52, "dx": -3.8, "dy": 0, "color": ACC},
    {"type": "badge", "n": "6", "lon": 71.0, "lat": 34.75, "dx": -15.6, "dy": -1.9, "color": ACC},
  ],
  "legend": {
    "title": None, "position": [3, 73], "width": 47, "size": 7, "noteSize": 7,
    "items": [
      {"area": 0, "text": "Greek kingdoms (approximate)"},
      {"symbol": "dot", "text": "Place located"},
      {"symbol": "ring", "text": "Probable site"},
      {"badge": "1", "color": ACC, "text": "Panel on these pages"},
    ],
    "note": "No frontiers are known. Places: Pleiades. Modern coastline."
  },
  "cartouche": {"title": "Greeks in Bactria and India", "subtitle": "3rd–1st centuries BCE", "position": [52, 70], "size": 10},
  "scalebar": {"position": [55, 95], "km": 500, "miles": True, "box": False},
}
json.dump(spec, open(out, 'w'), ensure_ascii=False, indent=1)
print('wrote', out)
