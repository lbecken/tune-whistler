#!/usr/bin/env python3
"""Spec for the small locator inset of the Ch38 s2 map: Athens to Ai Khanoum (Pleiades 579885, 971693)."""
import json, sys
out = sys.argv[1] if len(sys.argv) > 1 else 'maps/p7-c38-s2-inset.json'
ACC = '#0F6B6B'
spec = {
  "title": "Where the main map lies: from Athens to Ai Khanoum",
  "description": "Small locator map from the Aegean to India. A box marks the area of the main map; Athens and Ai Khanoum are dotted. Modern coastline.",
  "size": [52, 24],
  "bbox": [18.5, 19.0, 91.5, 45.5],
  "fit": "cover",
  "accent": ACC,
  "layers": {"relief": False, "lakes": True, "minorIslands": False},
  "areas": [
    {"coords": [[61.6,21.2],[87.0,21.2],[87.0,40.6],[61.6,40.6]], "color": ACC, "opacity": 0.12,
     "clipToLand": False, "edge": "line", "stroke": ACC, "dash": "none", "strokeWidth": 0.9}
  ],
  "labels": [
    {"text": "Athens", "kind": "city", "lon": 23.72, "lat": 37.97, "pos": "S", "size": 7},
    {"text": "Ai Khanoum", "kind": "city", "lon": 69.41, "lat": 37.17, "pos": "N", "size": 7},
  ],
  "legend": False, "scalebar": False,
}
json.dump(spec, open(out, 'w'), ensure_ascii=False, indent=1); print('wrote', out)
