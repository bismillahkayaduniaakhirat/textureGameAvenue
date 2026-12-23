"""Build assets/kota/ (the whole of Kota Kediri outside the hand-made core) from tools/kota_src/.

The core (assets/kediri.json, tools/build_kediri.py) stays as it is. Everything here lies outside it and uses the
same game frame, so the two join seamlessly.
  base.json      roads, road graph, water, fields, rails, city boundary (loaded once, after the game starts)
  b_<i>_<j>.bin  buildings per 2048 m pack (loaded around the player)
Building record: u8 corners, u8 height in 0.25 m, u8 kind (0 = hip roof, 1 = flat), then int16 x,z per corner in
0.1 m from the pack centre. Coordinates in base.json are integers in 0.1 m (game frame).

Map data (c) OpenStreetMap contributors (ODbL), Overture Maps Foundation, Microsoft, Google Open Buildings (CC BY 4.0).
"""
import json, math, os, random, struct, sys
import duckdb, shapely
from shapely import wkb, STRtree
from shapely.geometry import LineString, Polygon, Point, box
from shapely.ops import unary_union, polygonize, linemerge
from shapely.prepared import prep

HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, 'kota_src'); OUT = os.path.join(HERE, '..', 'assets', 'kota')
core = json.load(open(os.path.join(HERE, '..', 'assets', 'kediri.json'), encoding='utf8'))
XF, CROP = core['xf'], core['crop']
LAT0, LON0 = -7.81925, 112.01125
KX, KZ = 111320 * math.cos(math.radians(LAT0)), 110540
PACK = 2048
CLS = {'motorway': 0, 'trunk': 0, 'primary': 1, 'secondary': 2, 'tertiary': 3, 'unclassified': 4, 'residential': 5, 'living_street': 6, 'service': 7, 'track': 7, 'pedestrian': 8}
WIDTH = [12, 11, 9, 7.5, 6, 5, 3.6, 3.5, 4]
DRIVE_MAX = 6


def proj(lon, lat): return ((lon - LON0) * KX, -(lat - LAT0) * KZ)
def G(p):
    x, z = p[0] - XF['fx'], p[1] - XF['fz']
    return (x * XF['nz'] - z * XF['nx'] + 20, x * XF['nx'] + z * XF['nz'])
def dm(pts):
    out = []
    for p in pts: q = G(p); out += [round(q[0] * 10), round(q[1] * 10)]
    return out
def P(g): return shapely.transform(g, lambda a: __import__('numpy').column_stack(((a[:, 0] - LON0) * KX, -(a[:, 1] - LAT0) * KZ)))


db = duckdb.connect()
rows = lambda f, cols: db.execute(f"select {cols} from '{SRC}/{f}.parquet'").fetchall()
city = P(wkb.loads(bytes(rows('area', "g, name") [[r[1] for r in rows('area', 'g, name')].index('Kota Kediri')][0])))
if city.geom_type == 'MultiPolygon': city = max(city.geoms, key=lambda g: g.area)
near = city.buffer(150); pnear = prep(near)
core_box = box(CROP[0], CROP[2], CROP[1], CROP[3]); core40 = core_box.buffer(40, join_style='mitre')
in30 = lambda p: CROP[0] - 30 <= p[0] <= CROP[1] + 30 and CROP[2] - 30 <= p[1] <= CROP[3] + 30

# ---------------- roads ----------------
names, nidx = list(core['names']), {n: i for i, n in enumerate(core['names'])}
def nid(n):
    n = n or ''
    if n not in nidx: nidx[n] = len(names); names.append(n)
    return nidx[n]
core_v = core['graph']['v']; ncore = len(core_v) // 2
chash = {}
for i in range(ncore): chash.setdefault((round(core_v[2 * i]), round(core_v[2 * i + 1])), []).append(i)
def core_node(g):
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            for i in chash.get((round(g[0]) + a, round(g[1]) + b), []):
                if math.hypot(core_v[2 * i] - g[0], core_v[2 * i + 1] - g[1]) < 0.6: return i
    return None
roads, gv, ge, vid, joined, allbuf = [], [], [], {}, set(), []
seg = rows('segment', 'g, subtype, class, name, road_flags')
for g, sub, cls, name, flags in seg:
    if sub != 'road' or cls not in CLS: continue
    c = CLS[cls]; raw = wkb.loads(bytes(g)); ll = list(raw.coords); pts = [proj(*q[:2]) for q in ll]
    line = LineString(pts)
    if not pnear.intersects(line): continue
    allbuf.append((line, WIDTH[c] / 2 + 1.2, c))
    spans = []
    for f in flags or []:
        if 'is_bridge' in (f.get('values') or []): spans.append(f.get('between') or [0, 1])
    L = line.length or 1; cum = [0]
    for a, b in zip(pts, pts[1:]): cum.append(cum[-1] + math.dist(a, b))
    run, rb = [], 0
    def flush():
        global run
        if len(run) > 1: roads.append([nid(name), c, rb, dm(run)])
        run = []
    for i in range(len(pts) - 1):
        a, b = pts[i], pts[i + 1]
        if (in30(a) and in30(b)) or not (pnear.contains(Point(a)) or pnear.contains(Point(b))): flush(); continue
        t = (cum[i] + cum[i + 1]) / 2 / L; br = int(any(s <= t <= e for s, e in spans))
        if not run or br != rb: flush(); rb = br; run = [a]
        run.append(b)
        if c <= DRIVE_MAX:
            ids = []
            for q, w in ((a, ll[i]), (b, ll[i + 1])):
                k = (round(w[0], 7), round(w[1], 7))
                if k not in vid:
                    gg = G(q); m = core_node(gg) if in30(q) or core40.contains(Point(q)) else None
                    if m is not None: vid[k] = m; joined.add(m)
                    else: vid[k] = ncore + len(gv) // 2; gv += [round(gg[0] * 10), round(gg[1] * 10)]
                ids.append(vid[k])
            if ids[0] != ids[1]: ge += [ids[0], ids[1], c]
    flush()
print('roads', len(roads), 'graph v', len(gv) // 2, 'e', len(ge) // 3, 'joined to core at', len(joined), 'nodes', 'names', len(names))

# ---------------- water, green areas, rails ----------------
land = json.load(open(f'{SRC}/land.json', encoding='utf8'))['elements']
line_of = lambda g: [proj(q['lon'], q['lat']) for q in g if q]
polys = lambda g, amin=30: [p for p in (g.geoms if hasattr(g, 'geoms') else [g]) if p.geom_type == 'Polygon' and p.area > amin]
water, green, rails, river = [], [], [], []
for e in land:
    t = e.get('tags', {})
    if e['type'] == 'relation':
        rings = {r: list(polygonize(linemerge([LineString(line_of(m['geometry'])) for m in e['members'] if m['type'] == 'way' and m.get('role') == r and len(m.get('geometry') or []) > 1]))) for r in ('outer', 'inner')}
        if rings['outer']: water.append(unary_union(rings['outer']).difference(unary_union(rings['inner']) if rings['inner'] else Polygon()))
        else: print('relation without closed outer ring:', e['id'], t.get('name'))
        continue
    pts = line_of(e['geometry'])
    if t.get('railway') == 'rail': rails.append(pts); continue
    if t.get('waterway') == 'river' and t.get('name') != 'Sungai Brantas': continue
    if t.get('waterway') == 'river':
        river += pts; continue
    if len(pts) < 4 or pts[0] != pts[-1]: continue
    pg = Polygon(pts).buffer(0)
    if t.get('natural') == 'water': water.append(pg)
    else: green.append((1 if t.get('leisure') == 'pitch' else 2 if t.get('landuse') == 'farmland' else 0, pg))
clip = near.difference(core40)
W = unary_union(water).intersection(near) if water else Polygon()
wout = [{'o': dm(p.exterior.coords[:-1]), 'h': [dm(h.coords[:-1]) for h in p.interiors]} for p in polys(W.intersection(clip).simplify(0.8))]
gout = [[k, dm(p.exterior.coords[:-1])] for k, pg in green for p in polys(pg.intersection(clip).simplify(0.8))]
rout = []
for r in rails:
    d = LineString(r).intersection(near.difference(box(CROP[0] - 30, CROP[2] - 30, CROP[1] + 30, CROP[3] + 30)))
    for l in (d.geoms if hasattr(d, 'geoms') else [d]):
        if l.geom_type == 'LineString' and l.length > 2: rout.append(dm(l.coords))
print('water', len(wout), round(W.area / 1e6, 2), 'km2  green', len(gout), 'rails', len(rout))

# ---------------- buildings ----------------
lines = [a[0].buffer(a[1], quad_segs=2, cap_style='flat') for a in allbuf]
tree = STRtree(lines); pw = prep(W)
packs, stat, src_n = {}, {'far': 0, 'core': 0, 'road': 0, 'small': 0, 'water': 0}, {}
for bid, g, height, floors, name, src in rows('building', 'id, g, height, num_floors, name, src'):
    pg = P(wkb.loads(bytes(g)))
    if pg.geom_type == 'MultiPolygon': pg = max(pg.geoms, key=lambda q: q.area)
    c = pg.centroid
    if not pnear.contains(c): stat['far'] += 1; continue
    if core_box.contains(c): stat['core'] += 1; continue
    if not pg.is_valid: pg = pg.buffer(0)
    a0 = pg.area
    hit = [lines[i] for i in tree.query(pg, predicate='intersects')]
    if hit: pg = pg.difference(unary_union(hit))   # keep every street clear
    ps = polys(pg, 1)
    if not ps or max(p.area for p in ps) < 0.3 * a0: stat['road'] += 1; continue
    pg = max(ps, key=lambda q: q.area)
    if pw.contains(pg.centroid): stat['water'] += 1; continue
    pg = pg.simplify(0.45)
    if pg.is_empty or pg.geom_type != 'Polygon' or pg.area < 9: stat['small'] += 1; continue
    ring = list(shapely.geometry.polygon.orient(pg).exterior.coords[:-1])
    if len(ring) > 60: ring = list(shapely.geometry.polygon.orient(pg.simplify(1.5)).exterior.coords[:-1])
    if not 3 <= len(ring) <= 255: stat['small'] += 1; continue
    r = random.Random(bid); a = pg.area
    if height: h = height
    elif floors: h = floors * 3.3 + r.uniform(0.3, 1.2)
    elif a < 80: h = r.uniform(3.2, 4.4)
    elif a < 300: h = r.uniform(3.6, 6.8)
    elif a < 1200: h = r.uniform(5.5, 9)
    else: h = r.uniform(7, 11)
    kind = 0 if a < 260 and h < 6 and len(ring) <= 8 else 1
    gp = [G(q) for q in ring]; cx, cz = G((c.x, c.y)); pi, pj = math.floor(cx / PACK), math.floor(cz / PACK); ox, oz = (pi + 0.5) * PACK, (pj + 0.5) * PACK
    if sum(gp[i - 1][0] * gp[i][1] - gp[i][0] * gp[i - 1][1] for i in range(len(gp))) < 0: gp.reverse()   # same winding as the core
    rec = struct.pack('<BBB', len(gp), max(1, min(255, round(h * 4))), kind) + b''.join(struct.pack('<hh', round((x - ox) * 10), round((z - oz) * 10)) for x, z in gp)
    packs.setdefault((pi, pj), []).append(rec); src_n[src] = src_n.get(src, 0) + 1
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    if f.startswith('b_') and f.endswith('.bin'): os.remove(os.path.join(OUT, f))
size = 0
for (i, j), recs in packs.items():
    d = b''.join(recs); size += len(d); open(f'{OUT}/b_{i}_{j}.bin', 'wb').write(d)
print('buildings', sum(map(len, packs.values())), src_n, 'dropped', stat, 'packs', len(packs), size // 1024, 'KB')

zs = sorted((round(z, 1), round(x, 1)) for x, z in river)
base = {'attribution': '(c) OpenStreetMap contributors, Overture Maps, Microsoft, Google Open Buildings', 'pack': PACK, 'packs': sorted(map(list, packs)),
        'names': names, 'roads': roads, 'graph': {'v': gv, 'e': ge}, 'water': wout, 'green': gout, 'rails': rout, 'river': zs,
        'city': dm(city.simplify(2).exterior.coords[:-1]), 'area_km2': round(city.area / 1e6, 1)}
json.dump(base, open(f'{OUT}/base.json', 'w', encoding='utf8'), separators=(',', ':'), ensure_ascii=False)
print('base', os.path.getsize(f'{OUT}/base.json') // 1024, 'KB  city', base['area_km2'], 'km2, boundary points', len(base['city']) // 2)
