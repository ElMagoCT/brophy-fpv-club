"""Builds home/campus.json for the home page flight from OpenStreetMap data.

Input: osm-campus.json, an Overpass API answer for the blocks around Brophy
(buildings, paths, roads, fields, pools, parking; "out tags geom").
Output: metres east (x) and north (n) of the chapel tower, rounded to 0.1 m.
Map data (c) OpenStreetMap contributors, ODbL: the home page footer says so.
Run:  python -I home/tools/make_campus.py
"""
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__))
LAT0, LON0 = 33.5075, -112.0735
OX, ON = 95.0, -262.0            # the tower: the scene's origin
X0, X1, N0, N1 = -175, 330, -175, 150   # what the flight can see (scene metres)
HEIGHT = {'Brophy Hall': 9, 'Brophy Chapel': 13, 'Romley Hall': 9, 'Loyola Hall': 8, 'Keating Hall': 9,
          'Eller Building': 10, 'Robson Gymnasium': 12, 'Virginia G Piper Building': 12, 'Harper Great Hall': 11,
          'Saint Francis Xavier Catholic Church': 15, 'St Francis Xavier Elementary School': 7}
TILE = {'Brophy Hall', 'Brophy Chapel', 'Romley Hall', 'Saint Francis Xavier Catholic Church'}
BROPHY = set(HEIGHT) - {'Saint Francis Xavier Catholic Church', 'St Francis Xavier Elementary School'}

def xy(p):
    return (round((p['lon'] - LON0) * math.cos(math.radians(LAT0)) * 111320 - OX, 1),
            round((p['lat'] - LAT0) * 110540 - ON, 1))

d = json.load(open(os.path.join(HERE, 'osm-campus.json'), encoding='utf-8'))
out = {'buildings': [], 'paths': [], 'roads': [], 'areas': []}
for e in d['elements']:
    t, g = e.get('tags', {}), e.get('geometry') or []
    if len(g) < 2: continue
    pts = [xy(p) for p in g]
    if not any(X0 < x < X1 and N0 < n < N1 for x, n in pts): continue
    flat = [c for p in pts for c in p]
    name = t.get('name', '')
    if 'building' in t:
        if pts[0] != pts[-1] or t['building'] == 'roof': continue
        lv = t.get('building:levels')
        h = HEIGHT.get(name) or (min(float(lv) * 3.2, 40) if lv else 5)
        out['buildings'].append({'p': flat[:-2], 'h': h, 'k': 'tile' if name in TILE else 'brophy' if name in BROPHY else 'town', 'name': name})
    elif t.get('highway') in ('footway', 'path', 'pedestrian', 'steps'):
        out['paths'].append(flat)
    elif t.get('highway') in ('primary', 'secondary', 'residential', 'tertiary', 'service'):
        out['roads'].append({'p': flat, 'w': 9 if t['highway'] in ('primary', 'secondary') else 5 if t['highway'] != 'service' else 3.5})
    elif t.get('leisure') in ('pitch', 'swimming_pool') and pts[0] == pts[-1]:
        out['areas'].append({'p': flat[:-2], 'k': 'field' if t['leisure'] == 'pitch' else 'pool'})
    elif t.get('amenity') == 'parking' and pts[0] == pts[-1]:
        out['areas'].append({'p': flat[:-2], 'k': 'parking'})
json.dump(out, open(os.path.join(HERE, '..', 'campus.json'), 'w', encoding='utf-8'), separators=(',', ':'))
print({k: len(v) for k, v in out.items()})
