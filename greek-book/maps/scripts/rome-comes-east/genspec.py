#!/usr/bin/env python3
"""Spec for Chapter 42 spread 1, Map 1 "Rome comes east" (p8-c42-s1).
Coordinates: ONLY the Pleiades reprPoints in research/42-rome-conquers-greece.md, Verification log, "Coordinates".
What is shown: the log's "Safe for the map (Map 1, Rome comes east)" table:
 - dated battles 280, 279, 275, 197, 168, 146, 86 (and 31, greyed as "next pages");
 - Pyrrhus's route Epirus -> Tarentum -> back, as a plain arrow (attested in outline only);
 - Roman army arrows to Greece: schematic, no routes are attested (said so in the key);
 - Cynoscephalae approximate ("?");
 - no modern borders; no province boundaries before 27 BCE (so no areas at all).
Colours: Macedon/Antigonids purple (house); Rome a brick red-brown not used for any power before (#8F3A1F);
Greek cities and leagues grey; battles in the tool's crimson.
usage: python3 genspec.py maps/rome-comes-east.json
"""
import json, sys

ROME = "#8F3A1F"      # Rome: brick red-brown (new in Part VIII)
PURPLE = "#5B3A7A"    # Macedon / Antigonids (house colour)
GREY = "#6A625B"      # Greek cities and leagues
PYR = "#3F5866"       # Pyrrhus's route: slate, neutral
NEXT = "#8A8178"      # greyed: next pages
INK = "#2E2620"

def lab(text, lon, lat, kind="city", sub=None, **kw):
    d = {"text": text, "lon": lon, "lat": lat, "kind": kind}
    if sub:
        d["sub"] = sub
        d["subSize"] = 7
    d.update(kw)
    return d

labels = [
    # seas and regions (ancient names only)
    lab("ADRIATIC SEA", 16.75, 42.12, "sea", rotate=-22, size=8.4),
    lab("IONIAN SEA", 18.9, 37.35, "sea"),
    lab("AEGEAN SEA", 25.1, 38.6, "sea", size=8.4),
    lab("TYRRHENIAN SEA", 12.0, 39.6, "sea", size=8.4),
    lab("ITALY", 15.7, 40.75, "region", size=8, rotate=-35),
    lab("SICILY", 14.1, 37.55, "region", size=7.4),
    lab("MACEDON", 22.9, 41.4, "region", color=PURPLE, size=8.6, weight=700),
    lab("EPIRUS", 20.5, 40.4, "region", size=7.4),
    lab("THESSALY", 22.15, 39.62, "region", size=7.2),

    # Italy and the west
    lab("Pyrrhus,\n280 and 275", 17.75, 39.22, "note", size=7.2, color=PYR, italic=True),
    lab("Rome", 12.49, 41.89, "capital", color=ROME, symbolColor=ROME, pos="S", size=9.5, weight=700),
    lab("Tarentum", 17.23, 40.47, "city", sub="Greek Taras", pos="NE"),
    lab("Heraclea, 280", 16.67, 40.22, "battle", pos="SW"),
    lab("Ausculum, 279", 15.56, 41.21, "battle", pos="NE"),
    lab("Beneventum, 275", 14.78, 41.13, "battle", pos="SW"),
    lab("Syracuse", 15.28, 37.07, "city", sub="taken by Rome, 212", pos="E"),
    lab("Carthage", 10.32, 36.85, "city", sub="burned by Rome, 146", pos="E"),

    # Greece
    lab("Passaron", 20.75, 39.73, "city", sub="home of Pyrrhus", pos="S", color=GREY, symbolColor=GREY),
    lab("Pella", 22.52, 40.75, "capital", color=PURPLE, symbolColor=PURPLE, pos="N"),
    lab("Pydna, 168", 22.61, 40.40, "battle", pos="E"),
    lab("Cynoscephalae?, 197", 22.75, 39.25, "battle", pos="E"),
    lab("Isthmia", 22.99, 37.92, "site", sub="Games, 196", pos="SE"),
    lab("Corinth, 146", 22.88, 37.91, "battle", pos="W"),
    lab("Athens, 86", 23.72, 37.97, "battle", pos="NE"),
    lab("Actium, 31", 20.75, 38.92, "seabattle", sub="next pages", pos="W", color=NEXT, symbolColor=NEXT),
]

routes = [
    # 0 Pyrrhus out, 280: Epirus -> Tarentum (attested in outline: plain arrow)
    {"points": [[20.75, 39.73], {"via": [19.6, 40.05]}, {"via": [18.4, 40.2]}, [17.3, 40.45]],
     "color": PYR, "width": 1.5, "style": "solid", "arrows": "end", "arrowSize": 1.2, "legend": "Pyrrhus to Italy and home, 280–275"},
    # 1 Pyrrhus home, 275
    {"points": [[17.3, 40.4], {"via": [18.5, 39.55]}, {"via": [19.7, 39.45]}, [20.72, 39.7]],
     "color": PYR, "width": 1.5, "style": "solid", "arrows": "end", "arrowSize": 1.2},
    # 2-5 Roman armies to Greece: schematic, no routes attested
    {"points": [[18.8, 41.0], {"via": [20.9, 40.75]}, [22.55, 39.4]], "color": ROME, "width": 2.6, "style": "solid",
     "arrows": "end", "arrowSize": 1.15, "opacity": 0.85, "casing": False, "label": {"text": "197", "at": 0.42, "side": "below"}},
    {"points": [[18.8, 41.3], {"via": [20.9, 41.45]}, [22.4, 40.55]], "color": ROME, "width": 2.6, "style": "solid",
     "arrows": "end", "arrowSize": 1.15, "opacity": 0.85, "casing": False, "label": {"text": "168", "at": 0.42, "side": "above"}},
    {"points": [[19.0, 38.6], {"via": [21.3, 38.12]}, [22.74, 37.97]], "color": ROME, "width": 2.6, "style": "solid",
     "arrows": "end", "arrowSize": 1.15, "opacity": 0.85, "casing": False, "label": {"text": "146", "at": 0.42, "side": "below"}},
    {"points": [[19.0, 38.8], {"via": [21.4, 38.5]}, {"via": [23.0, 38.28]}, [23.64, 38.02]], "color": ROME, "width": 2.6, "style": "solid",
     "arrows": "end", "arrowSize": 1.15, "opacity": 0.85, "casing": False, "label": {"text": "86", "at": 0.42, "side": "above"}},
]

spec = {
    "title": "Rome comes east, 280–31 BCE",
    "description": ("Map of Italy, Sicily, Carthage, Greece and the Aegean. Rome is marked with a brick-red star. "
                    "Pyrrhus, king of the Molossians in Epirus (Passaron), crosses to Tarentum in 280 and sails home in 275: "
                    "plain grey arrows. Battles: Heraclea 280, Ausculum 279, Beneventum 275 in Italy; Cynoscephalae 197 "
                    "(approximate place), Pydna 168, Corinth 146 and Athens 86 in Greece. Isthmia, where freedom was proclaimed "
                    "at the Games of 196. Syracuse taken by Rome in 212; Carthage destroyed in 146; Pergamon left to Rome in 133. "
                    "Pella, royal city of Macedon, in purple. Actium, 31, in grey: next pages. Brick-red arrows from Italy to Greece "
                    "are schematic: no routes of the Roman armies are known. No frontiers are drawn. Modern coastline. "
                    "Coordinates from Pleiades."),
    "size": [343, 123],
    "bbox": [6.8, 36.5, 27.0, 42.25],
    "fit": "cover",
    "accent": ROME,
    "gutter": {"at": 204, "width_mm": 24},
    "layers": {"relief": True},
    "labels": labels,
    "routes": routes,
    "cartouche": {"title": "Rome comes east", "subtitle": "280–31 BCE", "position": [6, 5], "size": 15},
    "legend": {
        "title": None,
        "position": [6, 40],
        "width": 66,
        "size": 7,
        "noteSize": 7,
        "items": [
            {"symbol": "star", "text": "Rome", "color": ROME},
            {"symbol": "star", "text": "Royal city of Macedon", "color": PURPLE},
            {"symbol": "dot", "text": "Greek city", "color": GREY},
            {"symbol": "swords", "text": "Battle or sack, with year BCE"},
            {"route": 0, "text": "Pyrrhus to Italy and home"},
            {"route": 2, "text": "Roman armies to Greece"},
        ],
        "note": "Roman arrows are schematic: no routes are recorded. Cynoscephalae approximate. No frontiers drawn. Modern coastline.",
    },
    "scalebar": {"position": [268, 111], "km": 200, "miles": True, "box": False},
}

out = sys.argv[1] if len(sys.argv) > 1 else "maps/rome-comes-east.json"
with open(out, "w") as f:
    json.dump(spec, f, ensure_ascii=False, indent=1)
print("wrote", out)
