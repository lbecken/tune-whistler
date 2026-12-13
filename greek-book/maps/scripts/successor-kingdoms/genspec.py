#!/usr/bin/env python3
"""Spec for the Chapter 38 spread 1 map: the kingdoms of Alexander's successors, about 275 BCE.
Coordinates: Pleiades reprPoints as re-fetched in the Ch38 verification log (research/38-successor-kingdoms.md,
"Coordinates"). What is shown and how: the log's "Safe for the map - Map 1" table. Kingdom outlines are
approximate washes (blurred by finish.mjs so that no frontier line is drawn).
usage: python3 genspec.py maps/p7-c38-s1-kingdoms.json
"""
import json, re, sys

PURPLE = "#5B3A7A"    # Antigonids = Macedon purple (house colour)
PURW = "#7E5BA6"      # purple wash
TEAL = "#1F7A6E"      # Ptolemies
TEALW = "#2E9483"
OCHRE = "#A8701A"     # Seleucids (labels)
OCHW = "#D19A2E"      # ochre wash
OLIVE = "#6B7A2A"     # Pergamon
BROWN = "#7A4E2A"     # Galatians
GREY = "#6A625B"      # free cities and leagues
INK = "#2E2620"

def city(text, lon, lat, sub=None, color=INK, kind="city", **kw):
    d = {"text": text, "lon": lon, "lat": lat, "kind": kind, "color": color}
    if sub:
        d["sub"] = sub
        d["subSize"] = 7
    d.update(kw)
    return d

def wash(coords, col, op, smooth=0.5):
    return {"coords": coords, "color": col, "opacity": op, "edge": "none", "smooth": smooth}

areas = [
    # 0 Antigonid core: Macedonia
    wash([[21.1, 40.2], [21.0, 40.9], [21.6, 41.4], [22.6, 41.5], [23.6, 41.3], [24.3, 41.0], [23.9, 40.4],
          [23.2, 40.0], [22.4, 39.95], [21.7, 39.95]], PURW, 0.62),
    # 1 Thessaly / Demetrias: lighter purple (approximate)
    wash([[21.4, 39.85], [22.4, 39.9], [23.2, 39.6], [23.3, 39.15], [22.6, 38.95], [21.8, 39.05], [21.3, 39.4]], PURW, 0.32),
    # 2 Egypt: along the Nile only
    wash([[29.7, 31.15], [30.6, 31.6], [31.6, 31.6], [32.4, 31.25], [32.0, 30.4], [31.65, 29.7], [31.55, 28.6],
          [31.45, 27.6], [31.4, 26.5], [30.75, 26.5], [30.75, 27.6], [30.85, 28.7], [30.9, 29.6], [30.5, 30.3]], TEALW, 0.62, 0.3),
    # 3 Cyrene (Magas): teal hatching
    {"coords": [[20.0, 31.0], [20.0, 32.6], [21.5, 33.0], [23.2, 32.8], [24.3, 32.1], [23.6, 31.1], [21.6, 30.7]],
     "color": TEAL, "hatch": 45, "opacity": 0.55, "hatchWidth": 0.8, "edge": "none", "smooth": 0.5},
    # 4 Cyprus, Phoenicia and southern Syria: teal, fading (contested)
    wash([[32.2, 34.6], [32.3, 35.2], [33.5, 35.75], [34.7, 35.75], [34.5, 35.2], [33.7, 34.6], [32.9, 34.55]], TEALW, 0.38),
    wash([[34.1, 31.2], [34.75, 32.9], [35.5, 34.5], [36.4, 34.4], [36.5, 33.1], [35.9, 31.4], [35.0, 31.0]], TEALW, 0.38),
    # 6 Seleucid core: Lydia/Ionia edge, Syria, Mesopotamia
    wash([[27.35, 37.6], [27.6, 38.8], [28.8, 39.05], [30.3, 38.8], [31.4, 38.4], [32.8, 37.9], [34.4, 37.75],
          [36.4, 37.7], [38.6, 37.7], [41.0, 37.5], [43.5, 37.4], [45.5, 36.6], [46.5, 35.0], [47.3, 33.0],
          [47.4, 31.3], [46.4, 30.6], [44.6, 31.0], [42.6, 32.3], [40.6, 33.6], [38.6, 33.6], [37.2, 34.4],
          [36.7, 35.1], [35.9, 35.5], [35.9, 36.4], [35.0, 36.75], [33.6, 36.2], [31.6, 36.7], [30.0, 36.6],
          [28.6, 37.0]], OCHW, 0.58, 0.45),
    # 7 Seleucid east: Media, Susa, Persis, fading
    wash([[45.3, 36.8], [47.5, 37.3], [50.0, 36.9], [53.0, 36.7], [56.5, 37.0], [59.5, 37.4], [61.6, 36.6],
          [61.4, 33.5], [60.2, 31.0], [57.5, 28.6], [54.5, 27.6], [51.6, 28.4], [50.0, 30.0], [48.2, 30.4],
          [47.0, 31.4], [46.8, 33.5], [45.6, 35.2]], OCHW, 0.33, 0.45),
    # 8 Bactria: faint (breaks away about 250-240)
    wash([[63.3, 35.4], [63.4, 37.6], [65.8, 38.3], [68.6, 38.2], [70.6, 37.4], [70.2, 35.7], [67.4, 35.1]], OCHW, 0.15),
    # 9 Galatians: brown hatching, no outline
    {"coords": [[31.2, 39.25], [31.1, 40.15], [32.4, 40.5], [34.4, 40.35], [35.25, 39.7], [34.4, 39.1], [32.6, 38.95]],
     "color": BROWN, "hatch": -45, "opacity": 0.75, "hatchWidth": 0.8, "edge": "none", "smooth": 0.5},
]

labels = [
    # seas and rivers (base map)
    {"text": "MEDITERRANEAN SEA", "kind": "sea", "lon": 27.2, "lat": 34.0},
    {"text": "BLACK SEA", "kind": "sea", "lon": 34.5, "lat": 43.1},
    {"text": "CASPIAN\nSEA", "kind": "sea", "lon": 51.0, "lat": 41.4, "size": 8},
    {"text": "Nile", "kind": "river", "lon": 31.95, "lat": 27.6, "rotate": -80},
    {"text": "Euphrates", "kind": "river", "lon": 41.0, "lat": 35.2, "rotate": -30},
    {"text": "Tigris", "kind": "river", "lon": 43.75, "lat": 35.6, "rotate": -60},
    {"text": "Oxus", "kind": "river", "lon": 63.4, "lat": 38.9, "rotate": -38},

    # dynasties
    {"text": "ANTIGONIDS", "kind": "region", "lon": 22.1, "lat": 41.95, "color": PURPLE, "size": 9, "weight": 700,
     "sub": "Antigonus Gonatas", "subSize": 7.2},
    {"text": "PTOLEMIES", "kind": "region", "lon": 28.6, "lat": 28.4, "color": TEAL, "size": 9, "weight": 700,
     "sub": "Ptolemy II", "subSize": 7.2},
    {"text": "SELEUCIDS", "kind": "region", "lon": 40.6, "lat": 34.0, "color": OCHRE, "size": 10, "weight": 700,
     "sub": "Antiochus I", "subSize": 7.4},
    {"text": "BACTRIA", "kind": "region", "lon": 66.6, "lat": 35.75, "color": OCHRE, "size": 7.6,
     "sub": "breaks away about 250\u2013240", "subSize": 7},
    {"text": "MAURYAN INDIA", "kind": "region", "lon": 70.3, "lat": 33.9, "color": GREY, "size": 7.8,
     "sub": "kingdom of Chandragupta", "subSize": 7},
    {"text": "THRACE", "kind": "region", "lon": 25.9, "lat": 41.85, "size": 7.4, "color": GREY},
    {"text": "BITHYNIA", "kind": "region", "lon": 30.6, "lat": 40.75, "size": 7, "color": GREY},
    {"text": "PONTUS", "kind": "region", "lon": 36.6, "lat": 40.85, "size": 7, "color": GREY},
    {"text": "CAPPADOCIA", "kind": "region", "lon": 36.0, "lat": 38.75, "size": 7, "color": GREY},
    {"text": "GALATIANS", "kind": "region", "lon": 34.1, "lat": 39.55, "color": BROWN, "size": 7.6, "weight": 600,
     "sub": "settling from 278", "subSize": 7},

    # Antigonids and Old Greece
    city("Pella", 22.52, 40.75, kind="capital", color=PURPLE, symbolColor=PURPLE, pos="N"),
    city("Athens", 23.72, 37.97, color=GREY, symbolColor=GREY, pos="E"),
    city("Achaean League", 22.08, 38.25, "refounded about 280", color=GREY, symbolColor=GREY, pos="SW"),
    city("Delphi", 22.50, 38.48, "Gauls driven off, 279", color=GREY, symbolColor=GREY, pos="NW"),
    city("Lysimacheia", 26.75, 40.55, color=GREY, symbolColor=GREY, pos="NE"),

    # Ptolemies
    city("Alexandria", 29.91, 31.20, kind="capital", color=TEAL, symbolColor=TEAL, pos="W"),
    city("Memphis", 31.26, 29.85, color=TEAL, symbolColor=TEAL, pos="E"),
    city("Cyrene", 21.86, 32.82, "Magas", color=TEAL, symbolColor=TEAL, pos="N"),
    {"text": "Cyprus", "kind": "island", "lon": 33.22, "lat": 35.0, "pos": "S", "color": TEAL},

    # Aegean and Asia Minor
    city("Rhodes", 28.23, 36.44, "independent", color=GREY, symbolColor=GREY, pos="S"),
    city("Ephesus", 27.34, 37.94, color=INK, pos="W"),
    city("Pergamon", 27.18, 39.13, "Philetaerus", color=OLIVE, symbolColor=OLIVE, pos="NW", weight=600),
    {"text": "Corupedium, 281", "kind": "battle", "lon": 27.43, "lat": 38.61, "pos": "SE", "dy": 1.2, "sub": "near Magnesia?", "subSize": 7},
    {"text": "Ipsus, 301", "kind": "battle", "lon": 30.55, "lat": 38.86, "pos": "N"},
    city("Ancyra", 32.86, 39.94, color=BROWN, symbolColor=BROWN, pos="N"),

    # Seleucids
    city("Antioch", 36.18, 36.22, kind="capital", color=OCHRE, symbolColor=OCHRE, pos="W"),
    city("Apamea", 36.40, 35.42, "the 500 elephants", color=OCHRE, symbolColor=OCHRE, pos="E"),
    city("Seleucia on the Tigris", 44.52, 33.10, kind="capital", color=OCHRE, symbolColor=OCHRE, pos="NE"),
    city("Babylon", 44.42, 32.54, pos="SE"),
    city("Susa", 48.25, 32.19, pos="E"),
    city("Ecbatana", 48.52, 34.81, pos="E"),
    city("Bactra", 66.90, 36.77, color=OCHRE, symbolColor=OCHRE, pos="N"),
]

spec = {
    "title": "The kingdoms of Alexander's successors, about 275 BCE",
    "description": ("Map from Greece and Egypt to the borders of India about 275 BCE. Kingdoms are shown as soft washes "
                    "with no frontier lines, because no frontiers are known. Purple: the Antigonids in Macedonia under "
                    "Antigonus Gonatas (capital star at Pella), lighter over Thessaly and Demetrias. Teal: the Ptolemies "
                    "under Ptolemy II along the Nile (Alexandria, Memphis), with Cyrene under Magas hatched, and Cyprus, "
                    "Phoenicia and southern Syria fading because they were fought over. Ochre: the Seleucids under "
                    "Antiochus I, from the edge of Ionia through Lydia, Syria (Antioch, Apamea, where the 500 elephants "
                    "were kept) and Mesopotamia (Seleucia on the Tigris, Babylon) to Susa and Ecbatana, fading eastward; "
                    "Bactria faint, breaking away about 250 to 240. Grey dots: Athens, the Achaean League (refounded about "
                    "280), Delphi (Gauls driven off 279), independent Rhodes, Lysimacheia in Thrace, where no kingdom is "
                    "drawn. Olive dot: Pergamon under Philetaerus. Brown hatching: the Galatians, settling from 278, "
                    "around Ancyra. Battles: Ipsus 301 and Corupedium 281, near Magnesia (site uncertain). Mauryan India "
                    "east of the Seleucid lands. Modern coastline. Coordinates from Pleiades."),
    "size": [327, 112],
    "bbox": [19.6, 27.3, 75.4, 43.3],
    "fit": "cover",
    "accent": "#7A3B2E",
    "gutter": {"at": 204, "width_mm": 24},
    "layers": {"relief": True, "rivers": {"names": ["Nile", "Euphrates", "Tigris", "Amu Darya", "Indus"], "maxRank": 99}},
    "labels": labels,
    "areas": areas,
    "cartouche": {"title": "The kingdoms of Alexander's successors", "subtitle": "about 275 BCE", "position": [240, 4], "size": 14},
    "legend": {
        "title": None,
        "position": [259, 68],
        "width": 64,
        "size": 7,
        "noteSize": 7,
        "items": [
            {"area": 0, "text": "Antigonids (Macedonia)"},
            {"area": 2, "text": "Ptolemies (Egypt)"},
            {"area": 3, "text": "Ptolemaic, half-independent"},
            {"area": 6, "text": "Seleucids"},
            {"symbol": "star", "text": "Royal city", "color": INK},
            {"symbol": "dot", "text": "Free city or league", "color": GREY},
        ],
        "note": "Washes show roughly where each dynasty ruled: no frontier lines are known. Modern coastline.",
    },
    "scalebar": {"position": [84, 100], "km": 500, "miles": True, "box": False},
}

def fix(s):
    s = s.replace("'", "\u2019")
    return re.sub(r"(\d)-(\d)", "\\1\u2013\\2", s)

def walk(o):
    if isinstance(o, dict):
        return {k: (walk(v) if k not in ("color", "dash", "stroke", "symbolColor") else v) for k, v in o.items()}
    if isinstance(o, list):
        return [walk(v) for v in o]
    if isinstance(o, str):
        return fix(o)
    return o

with open(sys.argv[1], "w") as f:
    json.dump(walk(spec), f, ensure_ascii=False, indent=1)
print("wrote", sys.argv[1])
