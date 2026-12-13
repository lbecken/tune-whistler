#!/usr/bin/env python3
"""Generate the two map specs for p7-c41-s2 (where the founders came from + Athens inset).
All coordinates: Ch41 Verification log, Coordinates table (Pleiades reprPoint, 2 decimals)."""
import json, sys, os
root = sys.argv[1] if len(sys.argv) > 1 else '.'
CY, ST, EP, SK = '#A8741F', '#0F6B6B', '#5F7A32', '#5A6687'
ATH = [23.72, 37.97]
def link(a, color, *mid):
    pts = [a, *mid, ATH]
    return {"points": pts, "color": color, "width": 1.1, "style": "dashed", "dash": "3 2",
            "smooth": False, "arrows": "end", "arrowSize": 1.1, "casing": True}
main = {
 "title": "Where the founders came from",
 "description": "Map of the eastern Mediterranean and Black Sea coast. Dashed lines link the home towns of the philosophers to Athens, where they taught: Sinope (Diogenes the Cynic), Citium on Cyprus (Zeno the Stoic), Assos (Cleanthes the Stoic), Soli (Chrysippus the Stoic; or Tarsus), Samos (where Epicurus grew up), Mytilene and Lampsacus (Epicurus's first schools). Elis (Pyrrho the Skeptic) has no line. Corinth is marked as the setting of the Diogenes and Alexander story. Coordinates from Pleiades. Modern coastline.",
 "size": [109.0, 84.0],
 "bbox": [20.3, 33.7, 36.9, 43.1],
 "fit": "cover",
 "accent": ST,
 "layers": {"relief": True, "lakes": True, "minorIslands": True},
 "routes": [
   link([35.14, 42.03], CY),
   link([33.63, 34.92], ST),
   link([26.34, 39.49], ST),
   link([34.54, 36.74], ST),
   link([26.94, 37.69], EP),
   link([26.70, 40.35], EP),
 ],
 "labels": [
  {"text": "Athens", "kind": "capital", "lon": 23.72, "lat": 37.97, "pos": "S", "size": 8.6},
  {"text": "Sinope", "kind": "city", "lon": 35.14, "lat": 42.03, "pos": "W", "sub": "Diogenes", "subColor": CY, "size": 7.6, "subSize": 7.2},
  {"text": "Citium", "kind": "city", "lon": 33.63, "lat": 34.92, "pos": "S", "sub": "Zeno", "subColor": ST, "size": 7.6, "subSize": 7.2},
  {"text": "Soli", "kind": "city", "lon": 34.54, "lat": 36.74, "sub": "Chrysippus (or Tarsus)", "subColor": ST, "pos": "SW", "size": 7.6, "subSize": 7.2},
  {"text": "Assos", "kind": "city", "lon": 26.34, "lat": 39.49, "pos": "W", "sub": "Cleanthes", "subColor": ST, "size": 7.6, "subSize": 7.2},
  {"text": "Lampsacus", "kind": "city", "lon": 26.70, "lat": 40.35, "pos": "E", "sub": "Epicurus’s school", "subColor": EP, "size": 7.6, "subSize": 7.2},
  {"text": "Mytilene", "kind": "city", "lon": 26.55, "lat": 39.11, "pos": "E", "sub": "Epicurus’s school", "subColor": EP, "size": 7.6, "subSize": 7.2},
  {"text": "Samos", "kind": "city", "lon": 26.94, "lat": 37.69, "pos": "NE", "sub": "Epicurus grew up", "subColor": EP, "size": 7.6, "subSize": 7.2},
  {"text": "Elis", "kind": "city", "lon": 21.37, "lat": 37.89, "pos": "SE", "sub": "Pyrrho", "subColor": SK, "size": 7.6, "subSize": 7.2},
  {"text": "Corinth", "kind": "town", "lon": 22.88, "lat": 37.91, "pos": "N", "size": 7.2},
  {"text": "BLACK SEA", "kind": "sea", "lon": 31.6, "lat": 43.0, "size": 7.6},
  {"text": "MEDITERRANEAN SEA", "kind": "sea", "lon": 28.6, "lat": 34.55, "size": 7.4},
  {"text": "AEGEAN", "kind": "sea", "lon": 25.2, "lat": 36.6, "size": 7},
  {"text": "Cyprus", "kind": "island", "lon": 34.25, "lat": 35.2, "pos": "C", "size": 7}
 ],
 "legend": False,
 "scalebar": {"position": "bottom-left", "km": 200}
}
inset = {
 "title": "Athens: where the schools met",
 "description": "Inset of Athens: the Academy (Plato) to the northwest, the Lyceum (Aristotle) to the east, and the Painted Stoa (Zeno) in the Agora. The site of Epicurus's Garden is not known. Coordinates from Pleiades.",
 "size": [36.0, 30.0],
 "bbox": [23.685, 37.955, 23.765, 38.005],
 "fit": "cover",
 "accent": ST,
 "layers": {"relief": False, "lakes": False, "minorIslands": False, "coast": "none"},
 "labels": [
  {"text": "Academy", "kind": "site", "lon": 23.71, "lat": 37.99, "pos": "N", "size": 7},
  {"text": "Painted Stoa", "kind": "site", "lon": 23.72, "lat": 37.98, "pos": "S", "size": 7, "color": ST},
  {"text": "Lyceum", "kind": "site", "lon": 23.74, "lat": 37.97, "pos": "S", "size": 7}
 ],
 "legend": False,
 "scalebar": False
}
for name, spec in [("p7-c41-s2-founders", main), ("p7-c41-s2-athens", inset)]:
    with open(os.path.join(root, 'maps', name + '.json'), 'w') as f:
        json.dump(spec, f, indent=1, ensure_ascii=False)
    print('wrote', name)
