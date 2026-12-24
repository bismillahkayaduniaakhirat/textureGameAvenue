"""Build assets/oneway.json — one-way street centrelines in the game frame, each a directed polyline
(point order = legal travel direction). Source: OSM ways tagged oneway (tools/kota_src/oneway_osm.json,
an Overpass `out geom` export). Uses the same frame as tools/build_kota.py so it lines up with the roads.

At runtime the game matches these polylines to its road graph edges: an edge lying along a one-way polyline,
in the same direction, is driven one way only and loses its centre dash.

Map data (c) OpenStreetMap contributors (ODbL).
"""
import json, math, os

HERE = os.path.dirname(os.path.abspath(__file__))
core = json.load(open(os.path.join(HERE, '..', 'assets', 'kediri.json'), encoding='utf8'))
XF = core['xf']
LAT0, LON0 = -7.81925, 112.01125
KX, KZ = 111320 * math.cos(math.radians(LAT0)), 110540
SKIP_HW = {'construction', 'proposed'}  # not real roads


def proj(lon, lat):
    return ((lon - LON0) * KX, -(lat - LAT0) * KZ)


def G(p):
    x, z = p[0] - XF['fx'], p[1] - XF['fz']
    return (x * XF['nz'] - z * XF['nx'] + 20, x * XF['nx'] + z * XF['nz'])


src = json.load(open(os.path.join(HERE, 'kota_src', 'oneway_osm.json'), encoding='utf8'))
lines = []
for w in src.get('elements', []):
    t = w.get('tags') or {}
    if t.get('highway') in SKIP_HW:
        continue
    g = w.get('geometry') or []
    if len(g) < 2:
        continue
    rev = t.get('oneway') in ('-1', 'reverse')  # travel against node order
    pts = [G(proj(p['lon'], p['lat'])) for p in g]
    if rev:
        pts = pts[::-1]
    flat = []
    for x, z in pts:
        flat += [round(x, 1), round(z, 1)]
    lines.append(flat)

out = {'attribution': 'one-way directions (c) OpenStreetMap contributors (ODbL)', 'dir': lines}
dst = os.path.join(HERE, '..', 'assets', 'oneway.json')
json.dump(out, open(dst, 'w'), separators=(',', ':'))

# sanity
allx = [lines[i][j] for i in range(len(lines)) for j in range(0, len(lines[i]), 2)]
allz = [lines[i][j] for i in range(len(lines)) for j in range(1, len(lines[i]), 2)]
print(f'{len(lines)} one-way polylines, {sum(len(l)//2 for l in lines)} points -> {dst}')
print(f'x {min(allx):.0f}..{max(allx):.0f}  z {min(allz):.0f}..{max(allz):.0f}  (core crop {core["crop"]})')
