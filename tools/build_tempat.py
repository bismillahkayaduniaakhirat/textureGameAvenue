"""Build assets/kota/tempat.json: real, named places in Kota Kediri and the wall each name board hangs on.

and assets/kota/gedung.json: what kind of building stands where (school, mall, city office, mosque, shop ...).

Run after build_kota.py. Sources (tools/kota_src/, see fetch_kota.py), best first:
  1 tools/tempat_koreksi.json   corrections checked on the spot; they win over everything
  2 sekolah.json                every registered school (Kemendikdasmen, "Sekolah Kita"), with its NPSN
    pemkot.json                 city offices, health and worship places (Satu Peta Kota Kediri, Bappeda)
    osm2.json                   OpenStreetMap, incl. grounds drawn as an area (Balai Kota, Polres, campuses)
  3 place.parquet               Overture Maps places (Meta, Foursquare, Microsoft). Confidence MIN_CONF and up; from LOW
                                on only when its own address agrees with the pin, and then marked "not checked yet"
Google Maps is NOT a source: its terms forbid copying business names and places.
Correction: {"nama": "...", "lat": ..., "lon": ...}  move or add (optional "kategori": one of CATS)   {"nama": "...", "hapus": true}  remove
tempat.json row: [name, category, detail, x, z, street, source, sign or 0, checked, stall or missing]   sign = [x, z, normal x, normal z, width, bottom y]
Who gets the wall: the owner of a building (hotel, bank, office ...) carries its name on the front that faces its own street.
Street food (stall = [x, z, normal x, normal z]) never hangs on a building: it stands as a tent at the kerb.
gedung.json: per pack ("c" = the hand-made centre) rows [index in the pack, kind, height, front x, front z, normal x, normal z, front width]
"""
import json, math, os, re, struct, unicodedata, collections
import duckdb, shapely
from shapely import wkb, STRtree
from shapely.geometry import LineString, Polygon, Point
from shapely.prepared import prep

HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, 'kota_src'); AS = os.path.join(HERE, '..', 'assets')
MIN_CONF, LOW, MAX_OFF, WALL = 0.7, 0.4, 200, 22
core = json.load(open(f'{AS}/kediri.json', encoding='utf8')); base = json.load(open(f'{AS}/kota/base.json', encoding='utf8')); XF = core['xf']
LAT0, LON0 = -7.81925, 112.01125; KX, KZ = 111320 * math.cos(math.radians(LAT0)), 110540
def G(lon, lat):
    x, z = (lon - LON0) * KX - XF['fx'], -(lat - LAT0) * KZ - XF['fz']
    return (x * XF['nz'] - z * XF['nx'] + 20, x * XF['nx'] + z * XF['nz'])
pairs = lambda p, k=1: [(p[i] / k, p[i + 1] / k) for i in range(0, len(p), 2)]
city = Polygon(pairs(base['city'], 10)); pcity = prep(city)

# ---------- categories ----------
CATS = ['makan', 'kopi', 'belanja', 'swalayan', 'elektronik', 'busana', 'kesehatan', 'kecantikan', 'otomotif', 'inap', 'bank', 'sekolah', 'ibadah', 'kantor', 'wisata', 'jasa']
BY_NAME = [
    ('kantor', r'^(kantor (pos|kelurahan|kecamatan|dinas|pertanahan|pajak|imigrasi|urusan|wali)|kelurahan|kecamatan|dinas|polsek|polres|kua)\b'),
    # the name says more than the category tag (a barbershop tagged "cafe")
    ('kecantikan', r'barber|salon|pangkas|potong rambut|\bspa\b|skin ?care|make ?up|\bmua\b|nail'),
    ('ibadah', r'^(masjid|musholl?a|mushola|langgar|gereja|gki|gbi|gpib|pura|vihara|klenteng|kapel)\b'),
    ('sekolah', r'^(sdn?|smpn?|sman?|smkn?|mi|mts|man|mtsn|min|tk|paud|ra|universitas|institut|iain|politeknik|akademi|stikes|slb)\b'),
    ('kesehatan', r'\b(apotek|apotik|klinik|puskesmas|rsud|rsu|rs|rumah sakit|bidan|optik|laboratorium)\b'),
    ('bank', r'^(bank|bri|bca|bni|mandiri|btn|bpr|pegadaian|atm)\b|koperasi'),
    ('swalayan', r'indomaret|alfamart|alfamidi|minimarket|swalayan|supermarket|hypermart|superindo'),
    ('inap', r'\b(hotel|guest ?house|homestay|penginapan|losmen)\b'),
    ('otomotif', r'\b(bengkel|ahass|motor|mobil|ban|spbu|dealer|service center motor|cuci motor)\b'),
    ('kopi', r'\b(kopi|coffee|caf[eé]|kafe|warkop|cangkruk|ngopi|angkringan|giras)\b'),
    ('makan', r'\b(bakso|soto|sate|pecel|nasi|ayam|mie|bebek|warung|depot|resto|restaurant|rumah makan|rm|rawon|seafood|penyetan|lalapan|dapur|martabak|terang bulan|bakery|roti|kue|geprek|tahu|gethuk|getuk|seblak|es)\b'),
    ('elektronik', r'\b(cell|cellular|celluler|ponsel|komputer|computer|laptop|phone|hp center|elektronik|aksesoris hp)\b'),
    ('busana', r'\b(butik|boutique|fashion|batik|hijab|distro|busana|sepatu|konveksi)\b'),
]
BY_CAT = [
    ('belanja', r'supply_store|stationery'),
    ('kopi', r'cafe|coffee|tea_room|juice|bubble_tea'), ('makan', r'restaurant|diner|food|bakery|delicat|caterer|ice_cream|dessert|breakfast|bar$|cake|candy|eatery|bistro'),
    ('swalayan', r'grocery|convenience|supermarket|warehouse_club|department|shopping_mall|marketplace|mall'),
    ('elektronik', r'mobile_phone|electronic|computer|telecom|it_service|appliance'), ('busana', r'cloth|shoe|fashion|jewel|eyewear|tailor|sewing|bridal|boutique'),
    ('kesehatan', r'hospital|pharm|doctor|health|clinic|dent|medical|outpatient|laborator|optom'), ('kecantikan', r'beauty|skin_care|barber|hair|spa|nail|cosmetic|massage|tattoo'),
    ('otomotif', r'auto|motor|car_|car$|gas_station|fuel|tire|vehicle|bicycle'), ('inap', r'hotel|lodging|guest|hostel|resort|motel|accommod'),
    ('bank', r'bank|credit|financ|atm|insur|money'), ('sekolah', r'school|^education|college|university|campus|tutor|librar|kindergarten'),
    ('ibadah', r'worship|religio|mosque|church|temple'), ('kantor', r'government|police|community|public|post_office|townhall|fire|embassy|corporate|office|social|political|civic'),
    ('wisata', r'historic|park$|museum|attraction|^arts_and|art_gallery|cinema|theat|stadium|field|pool|gym|sport|recreation|zoo|entertain|playground|landmark|monument|pitch'),
    ('belanja', r'store|shop|retail|market|florist|gift|book|toy|pet|furniture'), ]
def cat_of(name, tag):
    n = name.lower(); t = (tag or '').lower()
    for c, r in BY_NAME:
        if re.search(r, n): return c
    for c, r in BY_CAT:
        if re.search(r, t): return c
    return 'jasa' if t else None
def key(n):
    n = unicodedata.normalize('NFKD', n).encode('ascii', 'ignore').decode().lower()
    n = re.sub(r'[^a-z0-9]+', ' ', n); n = re.sub(r'\b(kota|kediri|jawa timur|cabang|cab|toko|warung|cafe|coffee|kopi)\b', ' ', n); return re.sub(r'\s+', '', n)
def good_name(n):
    if not 3 <= len(n) <= 48 or not re.search(r'[A-Za-z]{2}', n): return False
    l = n.lower()   # private homes, people's own pins and bare street / area names are not places to visit
    if re.match(r'(my |our |rumah(?! (makan|sakit|potong|batik|kopi|zakat|bersalin|dinas|singgah|sunat|produksi))|omah(ku|e )|kost?\b|kos-|kamar|home sweet|jl\.? |jalan |jln|gang |gg\.? |rt |perumahan |kelurahan$|kediri$|kota kediri$)', l): return False
    return not re.search(r'http|www\.|\.com|08\d{8}|test\b|tutup permanen|closed', l)

# ---------- roads ----------
roads = [(core['names'][r['n']] if r['n'] < len(core['names']) else '', LineString(pairs(r['p'])), r['w'], r['c']) for r in core['roads'] if len(r['p']) > 3]
W = [12, 11, 9, 7.5, 6, 5, 3.6, 3.5, 4]
roads += [(base['names'][n], LineString(pairs(p, 10)), W[c], c) for n, c, b, p in base['roads'] if len(p) > 3]
roads = [r for r in roads if r[3] <= 8]
rtree = STRtree([r[1] for r in roads])
def street_key(s):
    s = unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower()
    s = re.split(r',|\bno\b|\bnomor\b|\brt\b|\brw\b|\bkel\b|\bkec\b|\bruko\b|\(|/', s)[0]
    s = re.sub(r'\b(jalan|jln|jl|raya|gang|gg|dr|kh|k h|letjend?|letnan|jenderal|jend|brigjend?|mayjend?|mayor|kapten|kapt|kolonel|prof|ir|h|pb|sudirman(?= x))\b\.?', ' ', s)
    s = re.sub(r'[^a-z ]', ' ', s).replace('oe', 'u').replace('dj', 'j').replace('tj', 'c').replace('sy', 's').replace('y', 'i'); return ''.join(w for w in s.split() if len(w) > 1)
by_street = collections.defaultdict(list)
for i, r in enumerate(roads):
    k = street_key(r[0])
    if len(k) >= 4: by_street[k].append(i)

# ---------- buildings ----------
bld = [(pairs(b['p']), b['h']) for b in core['bld']]; ncore = len(bld); PK = base['pack']; where = [('c', i) for i in range(ncore)]
for i, j in base['packs']:
    d = open(f'{AS}/kota/b_{i}_{j}.bin', 'rb').read(); o = 0; rec = 0; ox, oz = (i + .5) * PK, (j + .5) * PK
    while o < len(d):
        n, h, k = struct.unpack_from('<BBB', d, o); o += 3; c = struct.unpack_from(f'<{2 * n}h', d, o); o += 4 * n
        bld.append(([(c[2 * q] / 10 + ox, c[2 * q + 1] / 10 + oz) for q in range(n)], h / 4)); where.append((f'{i},{j}', rec)); rec += 1
polys = [Polygon(p) if len(p) > 2 else Point(p[0]) for p, h in bld]; polys = [p if p.is_valid else p.buffer(0) for p in polys]; btree = STRtree(polys)

# ---------- candidates: (rank, confidence, name, tag, category or None, point, address, source, area) ----------
title = lambda n: ' '.join(w if re.search(r'\d', w) or (len(w) <= 3 and w.isupper() and w.lower() not in ('dan', 'kec', 'kel')) or w in ('PGRI', 'RSUD', 'DPRD', 'RSIA', 'GPIB', 'LDII', 'CELCC', 'UPTD', 'PAUD', 'TPQ') else w[:1].upper() + w[1:].lower() if w.isupper() else w for w in n.split())
def school_name(n):
    n = re.sub(r'\s+', ' ', n).strip()
    for a in ('SD', 'SMP', 'SMA', 'SMK'): n = re.sub(rf'^{a}S\b', a, n, flags=re.I); n = re.sub(rf'^{a}\s+(NEGERI|N)\b', a + 'N', n, flags=re.I)
    n = re.sub(r'\b(KOTA|KAB\.?|JAWA TIMUR)\b', '', n, flags=re.I); n = title(re.sub(r'\s+', ' ', n).strip())
    return re.sub(r'^(Sdn|Smpn|Sman|Smkn|Mtsn?|Tk|Kb|Ra|Mi|Man?|Pkbm|Lkp|Sps|Tpa|Slb|Smp|Sma|Smk|Paud|Smks|Smas|Smps)\b', lambda m: m[0].upper().replace('MTS', 'MTs'), n)
def school_key(n):   # "SMP NEGERI 1 KEDIRI" = "Smpn 1 Kota Kediri"; None when it is not a registered kind of school
    n = re.sub(r'[^a-z0-9 ]+', ' ', n.lower()); n = re.sub(r'\b(kota|kab|kediri|jawa timur)\b', ' ', n)
    n = re.sub(r'\b(sd|smp|sma|smk|mts|ma|mi|tk) ?(negeri|n)\b', r'\1n', n); n = ' '.join(n.split())
    m = re.match(r'(smp|sma|smk|mts|ma)n ?(\d)\b', n)
    if m: return m[1] + 'n' + m[2]
    m = re.match(r'(sd|smp|sma|smk|mts|ma|mi|tk|ra|kb|paud)n?s?\b', n)
    return n.replace(' ', '') if m else None
def place_key(n):    # offices, clinics, hospitals under their many spellings
    n = n.lower(); n = re.sub(r'rumah sakit( umum)?( daerah)?|rsud|rsu\b', 'rs', n); n = re.sub(r'\b(uptd|poned|kantor|perawatan)\b', ' ', n).replace('kelenteng', 'klenteng')
    n = re.sub(r'\bpesantren i\b', 'pesantren 1', n); return key(n) or n
GENERIC = set('kota kediri kantor cabang cab kec kel kelurahan kecamatan dinas badan toko warung bank bengkel apotek apotik klinik pratama utama rawat jalan inap rumah sakit umum daerah masjid gereja indonesia hotel swalayan supermarket department store cafe kopi coffee depot jawa timur east java indonesian perwakilan pembantu puskesmas uptd kcu kcp dan the mall salon bakso sate soto ayam nasi mie jalan jl pasar mas emas motor mobil batik'.split())
ALIAS = [(r'rumah sakit ibu dan anak|rumah sakit anak dan bunda', 'rsia'), (r'dewan perwakilan rakyat daerah', 'dprd'), (r'balai ?kota', 'balaikota'), (r'\b(rakyat|central) (indonesia|asia)\b', lambda m: 'bri' if m[1] == 'rakyat' else 'bca'), (r'bri\w+ ?ko\b', 'bri'), (r'pertanahan nasional', 'pertanahan'), (r'pekerjaan umum', 'pu'), (r'penanggulangan bencana daerah', 'bpbd'), (r'kusta kediri', 'daha husada'), (r'penanaman modal.*pintu', 'dpmptsp'), (r'kebersihan dan pertamanan', 'dkp'), (r'laksana jaya|lakasanajaya', 'laksanajaya'), (r'imanuel', 'immanuel'), (r'rs\.?bayangkara|bhayangkara', 'bayangkara'), (r'jne\b', 'jne')]
def tokens(n):   # the words that tell one place from another
    n = n.lower()
    for a, b in ALIAS: n = re.sub(a, b, n)
    return {w for w in re.findall(r'[a-z0-9]+', n) if w not in GENERIC and (len(w) > 2 or w.isdigit() or w in ('pu', 'gg'))}
def twin(a, b): return bool(a and b) and len(a & b) >= max(1, min(len(a), len(b)) * .6)
cand, st = [], collections.Counter()
load = lambda f: json.load(open(f'{SRC}/{f}.json', encoding='utf8'))
schools = set()
for q in load('sekolah'):
    if q['kabupaten'] != 'Kota Kediri' or not q['lintang']: continue
    n = school_name(q['nama']); schools.add(school_key(n) or n.lower())
    cand.append((2.5, 1, n, q['bentuk_pendidikan'], 'sekolah', G(q['bujur'], q['lintang']), q['alamat_jalan'], 'Kemendikdasmen', None))
OKNAME = {'kantor': r'.{5}', 'sekolah': r'.{5}', 'kesehatan': r'rumah sakit|\brsi?a?\b|puskesmas|klinik|clinic|laborat', 'ibadah': r'masjid|gereja|pura |vihara|kelenteng|^g[a-z]{2,3} '}
for c, l in load('pemkot').items():
    for n, la, lo in l:
        if not re.search(OKNAME[c], n.lower()) or ' ' not in n: st['typed-in nonsense at Pemkot'] += 1; continue   # their list has rows such as "askdj"
        n = re.sub(r'^Kecamatan', 'Kantor Kecamatan', title(re.sub(r'\s*-\s*', '-', n))).replace('Ketamanan', 'Pertamanan').replace('Sekretaris Kota', 'Sekretariat Daerah Kota')
        cand.append((2.4, 1, n, {'kantor': 'kantor pemerintah'}.get(c, c), 'kesehatan' if re.search(r'^rsud|rumah sakit', n.lower()) else 'bank' if n.startswith('BPR') else c, G(lo, la), None, 'Pemkot Kediri', None))
SKIP = ('parking', 'motorcycle_parking', 'atm', 'grave_yard', 'public_bath', 'toilets', 'bench', 'waste_basket', 'waste_disposal', 'shelter')
for e in load('osm2')['elements']:
    t = e.get('tags') or {}; area = None
    if 'name' not in t or t.get('disused') or t.get('amenity') in SKIP or t.get('leisure') in ('pitch', 'track') or t.get('landuse') in ('residential', 'landfill', 'cemetery', 'forest', 'farmland', 'meadow', 'grassland') or t.get('building') == 'demolished' or t.get('man_made') in ('tower', 'mast', 'bridge', 'water_tower'): continue
    if e['type'] == 'node': g = G(e['lon'], e['lat'])
    else:
        geo = e.get('geometry') or max((m['geometry'] for m in e.get('members', []) if m.get('geometry')), key=len, default=None)
        if not geo: continue
        ring = [G(q['lon'], q['lat']) for q in geo if q]
        if len(ring) > 3: area = Polygon(ring).buffer(0); c = area.representative_point(); g = (c.x, c.y)
        else: g = ring[0]
    tag = next((t[k] for k in ('shop', 'amenity', 'healthcare', 'tourism', 'craft', 'historic', 'leisure', 'office', 'government', 'railway') if k in t), '') or t.get('landuse', '') or t.get('building', '')
    if tag in ('yes', 'house', 'detached'): tag = ''
    tag2 = f"{tag}_store" if 'shop' in t else 'government_office' if t.get('office') == 'government' or tag in ('institutional', 'civic_admin') or 'military' in t else tag
    c = 'kantor' if tag2 == 'government_office' and not re.search(r'stikes|puskesmas|rumah sakit', t['name'].lower()) else 'jasa' if tag in ('industrial', 'warehouse') else 'wisata' if t.get('railway') == 'station' else None
    n = {'station': 'Stasiun '}.get(t.get('railway'), '') + t['name'].strip()
    cand.append((2.6 if area is not None else 2.2, 1, n, {'station': 'stasiun kereta', 'institutional': 'kantor pemerintah', 'civic_admin': 'kantor pemerintah'}.get(tag, tag), c, g, t.get('addr:street'), 'OSM', area) + (tag2,))
for lon, lat, name, cat, conf, addr, src in duckdb.connect().execute(f"select lon,lat,name,cat,confidence,addr,src from '{SRC}/place.parquet' where name is not null").fetchall():
    st['overture'] += 1
    if conf < LOW: st['low confidence'] += 1; continue
    cand.append((conf, conf, re.sub(r'\s+', ' ', name).strip(), cat or '', None, G(lon, lat), addr, {'meta': 'Meta'}.get(src, src), None))
fix = json.load(open(f'{HERE}/tempat_koreksi.json', encoding='utf8')); same = lambda a, b: a.lower().strip() == b.lower().strip()
cand = [c for c in cand if not any(same(c[2], f['nama']) for f in fix)]
for f in fix:
    if not f.get('hapus'): cand.append((3, 1, f['nama'], f.get('kategori', ''), f.get('kategori'), G(f['lon'], f['lat']), None, 'Koreksi', None))
cand.sort(key=lambda c: -c[0])

# ---------- keep each real place once ----------
stack = collections.Counter((round(c[5][0], 1), round(c[5][1], 1)) for c in cand if c[0] < 2)
kept, seen, off_name = [], collections.defaultdict(list), []
PART = re.compile(r'^(kantin|aula|lapangan|parkir|ruang|kelas|lab|laboratorium|taman|gerbang|perpustakaan|asrama|koperasi|pmr|osis|pramuka|ekstra|mushol\w*|gedung [a-z0-9]{1,2}$|area)\b.*\b(sdn?|smpn?|sman?|smkn?|man|mtsn?|stikes|iain|uin|univ\w*|klenteng)\b', re.I)
for q in cand:
    rank, conf, name, tag, cat, g, addr, src, area = q[:9]; tag2 = q[9] if len(q) > 9 else tag; pt = Point(g)
    if not pcity.contains(pt): st['outside city'] += 1; continue
    if rank < 2.3 and not good_name(name): st['not a place name'] += 1; continue
    if rank < 2.7 and re.search(r'\bkab(upaten|\.)? ?kediri', name.lower()) and rank != 2.6: st['belongs to the regency'] += 1; continue
    if PART.search(name): st['part of a school'] += 1; continue
    if src == 'OSM' and name.lower() in ('gereja', 'masjid', 'musholla', 'mushola', 'pos polisi', 'pusat administrasi', 'atm', 'poskampling', 'kelompok bermain', 'pos satpam gki', 'area klenteng'): st['no real name'] += 1; continue
    cat = cat or cat_of(name, tag2)
    if not cat: st['no category'] += 1; continue
    sk0 = school_key(name) if cat == 'sekolah' or rank < 2 else None; strict = cat in ('kantor', 'kesehatan')
    if sk0 and rank < 2 or rank < 2 and re.search(r'\b(sd|smp|sma|smk)[nksit]*\b|\b(mts|ma|mi)n? ?\d|^(tk|kb|paud|ra|mi|mts)\b', name.lower()) and cat == 'sekolah': st['school: the register knows better'] += 1; continue   # the register is complete, this pin adds nothing
    if sk0 and src == 'OSM': name = school_name(name)
    k = sk0 or place_key(name); tok = tokens(name)
    if not sk0 and rank != 3:
        lim = 350 if cat == 'kesehatan' and re.search(r'\brs|rumah sakit', name.lower()) else 70 if cat in ('kantor', 'bank', 'ibadah', 'kesehatan', 'inap', 'swalayan') else 40
        if any((p['cat'] == cat or {p['cat'], cat} <= {'makan', 'kopi'}) and math.dist(g, p['g']) < lim and (lim < 350 or 'rs' in place_key(p['name'])[:3]) and twin(tok, p['tok']) for p in kept): st['same place, other spelling'] += 1; continue
    if any(math.dist(g, w) < (3000 if sk0 and rank < 2.55 and re.match(r'(smp|sma|smk|mts|ma)n\d', sk0) else 400 if sk0 or strict else 150) for w in seen[k]): st['duplicate'] += 1; continue
    if rank < 2 and cat == 'ibadah' and any(p['cat'] == 'ibadah' and math.dist(g, p['g']) < 45 for p in kept): st['duplicate'] += 1; continue
    if rank < 2 and stack[(round(g[0], 1), round(g[1], 1))] > 4: st['shared default pin'] += 1; continue   # many places on one point = a geocoder's guess
    sk = street_key(addr); ok = 0
    if len(sk) >= 4 and sk in by_street:
        ok = 1 if min(roads[i][1].distance(pt) for i in by_street[sk]) <= MAX_OFF else -1
        if ok < 0 and rank < 2: st['pin far from its own address'] += 1; continue
    sure = conf >= MIN_CONF
    if not sure and ok < 1: st['unsure and no address to check'] += 1; continue
    if not sure and cat in ('sekolah', 'ibadah', 'kantor', 'wisata', 'inap', 'jasa'): st['unsure landmark'] += 1; continue   # official sources cover these
    seen[k].append(g); near = [roads[i] for i in rtree.query(pt.buffer(120))]; near.sort(key=lambda r: r[1].distance(pt))
    street = next((roads[i][0] for i in by_street.get(sk, [])), '') if ok > 0 else next((r[0] for r in near if r[0]), '')
    kept.append({'name': name, 'cat': cat, 'tag': tag, 'g': g, 'street': street, 'src': src, 'rank': rank, 'conf': conf, 'sure': sure, 'near': near, 'area': area, 'pt': pt, 'tok': tok})

# ---------- which building, and what kind of building it is ----------
KINDS = ['', 'sekolah', 'kampus', 'tk', 'kantor', 'masjid', 'gereja', 'klenteng', 'pura', 'rs', 'mall', 'pasar', 'hotel', 'bank', 'minimarket', 'spbu', 'pabrik', 'ruko', 'warung', 'stasiun']
ORDER = ['mall', 'stasiun', 'pasar', 'rs', 'masjid', 'gereja', 'klenteng', 'pura', 'kampus', 'sekolah', 'hotel', 'kantor', 'bank', 'spbu', 'pabrik', 'tk', 'minimarket', 'warung', 'ruko']
def kind_of(p):
    n, t, c = p['name'].lower(), p['tag'].lower(), p['cat']; has = lambda r: re.search(r, n) is not None
    if t == 'stasiun kereta': return 'stasiun'
    if c == 'sekolah':
        if p['tag'] in ('TK', 'KB', 'RA', 'SPS', 'TPA') or has(r'^(tk|kb|ra|paud|sps|tpa)\b'): return 'tk'
        if has(r'^(universitas|institut|iain|uin|politeknik|stikes|stie|sekolah tinggi|akademi|stai|stt|fakultas|gedung rektorat)'): return 'kampus'
        return 'sekolah' if p['rank'] >= 2 and p['tag'] not in ('Kursus', 'PKBM') else 'ruko'
    if c == 'ibadah': return 'masjid' if has(r'masjid|mushol|langgar|surau') else 'gereja' if has(r'gere[ij]a|^g[a-z]{2,3}n?\b|kapel|pantekosta|church') else 'pura' if has(r'\bpura\b') else 'klenteng' if has(r'kl?enteng|vihara|kelenteng|gie kie') else None
    if c == 'kesehatan': return 'rs' if has(r'\b(rs|rsia|rsud|rsu|rumah sakit|puskesmas)\b') else 'ruko'
    if c == 'swalayan': return 'mall' if has(r'\b(mall|plaza|town square|transmart|ramayana)\b') and not has(r'^(toko|pasar)|kc |atm') else 'pasar' if has(r'^pasar\b') else 'minimarket'
    if c == 'kantor': return 'kantor' if has(r'dinas|kantor|badan|kelurahan|kecamatan|dprd|balai|polres|polsek|polisi|koramil|kodim|komando|batalyon|pengadilan|kejaksaan|bpjs|satpol|inspektorat|sekretariat|samsat|pajak|imigrasi|bea|kpu|bps|pemadam|kementerian|pos\b|brimob|detasemen|pd |pertanahan') else 'ruko'
    if c == 'jasa': return 'pabrik' if p['src'] == 'OSM' and has(r'^pt|pabrik|bulog|depo|gudang') else 'ruko'
    if c == 'otomotif': return 'spbu' if has(r'spbu|pertamina|shell') or t in ('fuel', 'gas station') else 'ruko'
    return {'inap': 'hotel', 'bank': 'bank', 'makan': 'warung', 'kopi': 'warung', 'wisata': None}.get(c, 'ruko')
STREET = re.compile(r'\b(dpn|dpan|depan|ngarep|emperan|trotoar|kaki lima|pkl|gerobak|pinggir jalan)\b|^(nasi goreng|nasgor|martabak|terang bulan|terbul|angkringan|lesehan)\b', re.I)
INDOOR = re.compile(r'\b(warung|depot|caf[eé]|kafe|kopi|coffee|resto\w*|rumah makan|rm|kitchen|eatery|sewa|hotel)\b', re.I)
def is_stall(p): return p['cat'] in ('makan', 'kopi') and p['src'] != 'Koreksi' and not INDOOR.search(p['name']) and (STREET.search(p['name']) is not None or p['tag'].replace('_', ' ') == 'food truck stand')
kind, front_of = {}, {}
SOFT = ('ruko', 'warung', 'minimarket')
def give(bi, k):
    if k and (bi not in kind or ORDER.index(k) < ORDER.index(kind[bi])): kind[bi] = k
areas = [Polygon(p).area if len(p) > 2 else 0 for p, h in bld]
for p in kept:
    pt, k = p['pt'], kind_of(p); reach = 40 if p['rank'] >= 2.3 else WALL; p['b'] = None; p['k'] = k; p['stall'] = is_stall(p)
    if p['stall']: p['k'] = None; continue   # sells in front of a building, does not own one
    if p['area'] is not None and p['area'].area > 30:
        ins = [int(i) for i in btree.query(p['area'], predicate='intersects') if p['area'].contains(polys[i].centroid)]
        if not ins and (hit := [int(i) for i in btree.query(p['area'], predicate='intersects')]): ins = [max(hit, key=lambda i: polys[i].intersection(p['area']).area)]
        if ins:
            for i in ins:
                if areas[i] > 25 or len(ins) == 1: give(i, k)
            p['b'] = min(ins, key=lambda i: (p['near'][0][1].distance(polys[i]) if p['near'] else 0) - min(areas[i], 900) / 30)   # the big one near the street carries the name
            continue
    opts = [(polys[i].distance(pt), -areas[i], int(i)) for i in btree.query(pt.buffer(reach)) if polys[i].distance(pt) < reach]
    if not opts: continue
    if k and k not in SOFT and p['rank'] >= 2: opts.sort(key=lambda o: o[0] + (14 if -o[1] < 70 else 6 if -o[1] < 130 else 0))   # an institution is not in the shed next door
    else: opts.sort()
    p['b'] = opts[0][2]
    if k in SOFT or p['rank'] >= 2 or (p['conf'] >= .85 and areas[p['b']] > 90 and not any(q is not p and q['k'] == k and q.get('b') is not None and math.dist(q['g'], p['g']) < 60 for q in kept if 'k' in q)): give(p['b'], k)
    if k in ('sekolah', 'kampus') and p['rank'] >= 2:   # the other large halls on the same grounds
        for i in btree.query(pt.buffer(32)):
            if areas[i] > 190 and polys[i].distance(pt) < 32 and kind.get(int(i)) in (None,): give(int(i), k)
db = duckdb.connect(); known = []; CL = {'retail': 'ruko', 'commercial': 'ruko', 'industrial': 'pabrik', 'warehouse': 'pabrik', 'manufacture': 'pabrik', 'school': 'sekolah', 'university': 'kampus', 'hospital': 'rs', 'mosque': 'masjid', 'church': 'gereja', 'hotel': 'hotel', 'office': 'kantor', 'train_station': 'stasiun', 'post_office': 'kantor'}
for g0, cl, h0, fl in db.execute(f"select g, class, height, num_floors from '{SRC}/building.parquet' where class is not null or height is not null or num_floors is not null").fetchall():
    c = wkb.loads(bytes(g0)).representative_point(); c = Point(G(c.x, c.y)); hit = btree.query(c, predicate='within')
    if not len(hit): continue
    if cl in CL and (cl not in ('retail', 'commercial') or areas[hit[0]] > 12): give(int(hit[0]), CL[cl])
    if h0 or fl: known.append(int(hit[0]))
known = set(known)
LIM = {'sekolah': (4.2, 8), 'kampus': (7.5, 14), 'tk': (4.4, 5), 'kantor': (6.6, 8.5), 'masjid': (5.6, 7), 'gereja': (5.5, 7.5), 'klenteng': (4.5, 6), 'pura': (3.5, 4.5), 'rs': (5, 13), 'mall': (12, 17), 'pasar': (4.5, 6), 'hotel': (7.5, 16), 'bank': (5, 8), 'minimarket': (4, 5), 'spbu': (3.6, 4.4), 'pabrik': (6, 11), 'ruko': (3.8, 7.4), 'warung': (3.5, 5), 'stasiun': (6.6, 7.4)}
for bi, k in kind.items():
    if bi in known: continue
    P, h = bld[bi]; lo, hi = LIM[k]; a = areas[bi]
    if k in ('rs', 'hotel', 'kampus') and a < 350: hi = min(hi, 8); lo = min(lo, 5)
    if k == 'mall' and a < 400: lo, hi = 6, 9
    bld[bi] = (P, round(min(hi, max(lo, h)) * 4) / 4)
def edges(bi, near):   # walls that look at a street, best first
    P, h = bld[bi]; ar = sum(P[i - 1][0] * P[i][1] - P[i][0] * P[i - 1][1] for i in range(len(P))); opts = []; big = kind.get(bi) not in SOFT + (None,)
    for i in range(len(P)):
        a, b = P[i], P[(i + 1) % len(P)]; L = math.dist(a, b)
        if L < 2.2: continue
        nx, nz = (b[1] - a[1]) / L, -(b[0] - a[0]) / L
        if ar < 0: nx, nz = -nx, -nz
        m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        for r in near[:6]:
            q = r[1].interpolate(r[1].project(Point(m))); d = math.hypot(q.x - m[0], q.y - m[1]) or 1; f = ((q.x - m[0]) * nx + (q.y - m[1]) * nz) / d
            if f > 0.5: opts.append((d * (2 - f) + (4 if L < 3.5 else 0) - (min(L, 20) * .8 if big else 0), i, a, b, L, nx, nz))
    return sorted(opts, key=lambda q: q[0])

FORMAL = ('hotel', 'bank', 'kantor', 'rs', 'sekolah', 'kampus', 'tk', 'masjid', 'gereja', 'klenteng', 'pura', 'stasiun', 'spbu', 'pabrik')
def blocked(bi, m, q):   # another building stands between this wall and the street
    l = LineString([m, q]); return any(int(i) != bi and areas[i] > 12 and polys[i].intersection(l).length > .8 for i in btree.query(l))
for p in kept:   # a hotel has several buildings: the name belongs on the one that shows its front to the street of its address
    if p['b'] is None or p['rank'] < 2 or p['k'] not in ('hotel', 'bank', 'kantor', 'rs', 'sekolah', 'kampus', 'pabrik') or p['k'] != kind.get(p['b']): continue
    sk = street_key(p['street']); own = [roads[i] for i in by_street.get(sk, []) if roads[i][1].distance(p['pt']) < 130] if len(sk) >= 4 else []
    if not own: continue
    taken_by = {q['b'] for q in kept if q is not p and q['b'] is not None and q['rank'] >= 2}; group, todo = {p['b']}, [p['b']]
    while todo:
        c = todo.pop()
        for i in btree.query(polys[c].buffer(9)):
            i = int(i)
            if i not in group and i not in taken_by and kind.get(i) == p['k'] and polys[i].distance(polys[c]) < 9 and polys[i].distance(p['pt']) < 70: group.add(i); todo.append(i)
    best = None
    for bi in group:
        for o in edges(bi, own):
            m = ((o[2][0] + o[3][0]) / 2, (o[2][1] + o[3][1]) / 2); q = min((x[1].interpolate(x[1].project(Point(m))) for x in own), key=lambda q: math.dist((q.x, q.y), m))
            at = lambda t: (o[2][0] + (o[3][0] - o[2][0]) * t + o[5] * .3, o[2][1] + (o[3][1] - o[2][1]) * t + o[6] * .3)   # all of the wall must be visible
            if o[4] > 4 and not any(blocked(bi, at(t), (q.x + at(t)[0] - m[0], q.y + at(t)[1] - m[1])) for t in (.15, .5, .85)): sc = math.dist((q.x, q.y), m) - min(o[4], 10) * .5; best = min(best or (1e9,), (sc, bi, o[1]))
    if best: st['front moved to its own street'] += best[1] != p['b']; p['b'] = best[1]; p['near'] = own; p['edge'] = best[2]
for p in kept:   # small places whose pin lies outside an institution are its neighbours, not its tenants
    if p['b'] is None or p['stall'] or p['rank'] >= 2 or kind.get(p['b']) not in FORMAL or p['k'] == kind[p['b']] or polys[p['b']].distance(p['pt']) < 1: continue
    alt = sorted((polys[i].distance(p['pt']), int(i)) for i in btree.query(p['pt'].buffer(WALL)) if kind.get(int(i)) not in FORMAL and areas[i] > 12 and polys[i].distance(p['pt']) < WALL)
    if alt: p['b'] = alt[0][1]; st['moved off an institution'] += 1
    else: p['b'] = None; st['no wall of its own near an institution'] += 1

# ---------- name boards ----------
out, used = [], collections.defaultdict(list); BIG = {'mall': 16, 'rs': 7, 'hotel': 7, 'kampus': 7, 'sekolah': 6.4, 'kantor': 6.4, 'stasiun': 7, 'pasar': 6.4, 'pabrik': 6.4, 'bank': 5.4, 'minimarket': 5.4, 'masjid': 5, 'gereja': 5, 'tk': 4.4}
kept.sort(key=lambda p: (-(p['b'] is not None and p['k'] == kind.get(p['b'])), -p['rank']))
for p in kept:
    sign = None; bi, near, g = p['b'], p['near'], p['g']
    if bi is not None and near:
        h = bld[bi][1]; own = p['k'] == kind.get(bi) and p['k'] in BIG and not used.get(('main', bi)); wmax = BIG[p['k']] if own else 4.4
        if own: g = polys[bi].centroid.coords[0]
        walls = edges(bi, near)
        sk = street_key(p['street']); mine = [roads[i] for i in by_street.get(sk, []) if roads[i][1].distance(polys[bi]) < 30] if len(sk) >= 4 else []
        if not own and mine:   # a shop shows its name to the street of its address
            first = [o[1] for o in edges(bi, mine) if o[0] < 45 and o[4] > 2.6][:1]; walls.sort(key=lambda o: o[1] not in first)
        if own and 'edge' in p: walls.sort(key=lambda o: o[1] != p['edge'])
        for _, i, a, b, L, nx, nz in walls[:2 if own else 5]:
            ux, uz = (b[0] - a[0]) / L, (b[1] - a[1]) / L; w = min(L * 0.92, wmax); s0 = (g[0] - a[0]) * ux + (g[1] - a[1]) * uz; tall = w * .223; y0 = h * .56 if own and p['k'] == 'mall' else 4.55 if own and p['k'] in ('kantor', 'kampus', 'stasiun') else 4.2 if own and p['k'] == 'masjid' else max(2.9, min(3.45, h - 1.1)) if own and p['k'] == 'hotel' else 3.4 if own and h > 5 else 2.7; y0 = max(1.9, min(y0, h - tall - (-.35 if own and p['k'] == 'hotel' else .2)))
            for row in range(3):
                y = y0 + row * 1.05
                if row and y + 1 > h + 0.2: break
                spots = sorted((w / 2 + 0.04 * L + t * 0.5 for t in range(int(max(0, (L * 0.92 - w)) / 0.5) + 1)), key=lambda s: abs(s - s0))
                s = next((s for s in spots if all(abs(s - q) >= (w + ww) / 2 + 0.2 for q, ww in used[(bi, i, row)])), None)
                if s is None: continue
                used[(bi, i, row)].append((s, w)); sign = [round(a[0] + ux * s + nx * .14, 1), round(a[1] + uz * s + nz * .14, 1), round(nx, 2), round(nz, 2), round(w, 1), round(y, 1)]; break
            if sign: break
        if own and sign:
            front_of[bi] = (0, i, a, b, L, nx, nz)
            used[('main', bi)].append(1)
            if tall > 1.05: used[(bi, i, 1)].append((s, w))
    p['sign'] = sign; p['st'] = None
def roads_near(pt): return [roads[i] for i in rtree.query(pt.buffer(70))]
stalls = []
for p in kept:   # tents at the kerb of the street in the address, before the building they are named after
    if not p['stall']: continue
    pt = p['pt']; ref = re.split(r'\b(?:dpn|dpan|depan|ngarep)\b', p['name'].lower()); w = tokens(ref[1]) if len(ref) > 1 else set()
    host = min((q for q in kept if q is not p and q['sign'] and w and q['rank'] >= 2 and twin(w, q['tok']) and math.dist(q['g'], p['g']) < 160), key=lambda q: math.dist(q['g'], p['g']), default=None)
    if host: pt = Point(host['sign'][0], host['sign'][1]); st['stall before its landmark'] += 1
    sk = street_key(p['street']); rs = [roads[i] for i in by_street.get(sk, []) if roads[i][1].distance(pt) < 60] if len(sk) >= 4 else []
    rs = sorted(rs or [r for r in roads_near(pt) if r[3] <= 7], key=lambda r: r[1].distance(pt)); hit = None
    for r in rs[:4]:
        s0 = r[1].project(pt)
        for d in sorted((q * 1.5 for q in range(-24, 25)), key=abs):
            if not 0 < s0 + d < r[1].length: continue
            a, b = r[1].interpolate(s0 + d - .5), r[1].interpolate(s0 + d + .5); L = math.dist((a.x, a.y), (b.x, b.y)) or 1; nx, nz = -(b.y - a.y) / L, (b.x - a.x) / L; m = ((a.x + b.x) / 2, (a.y + b.y) / 2)
            side = 1 if (pt.x - m[0]) * nx + (pt.y - m[1]) * nz >= 0 else -1
            for sd in (side, -side):
                for off in (2.6, 1.9):
                    c = Point(m[0] + nx * sd * (r[2] / 2 + off), m[1] + nz * sd * (r[2] / 2 + off))
                    if any(polys[i].distance(c) < 1.75 for i in btree.query(c.buffer(2))) or any(roads[i][1].distance(c) < roads[i][2] / 2 + 1.5 for i in rtree.query(c.buffer(9))) or any(math.dist((c.x, c.y), q) < 5 for q in stalls): continue
                    hit = [round(c.x, 1), round(c.y, 1), round(-nx * sd, 2), round(-nz * sd, 2)]; break
                if hit: break
            if hit: break
        if hit: break
    if hit: stalls.append((hit[0], hit[1])); p['st'] = hit
for p in kept:
    g = p['g']; st['stall at the kerb' if p['st'] else 'with sign' if p['sign'] else 'map only'] += 1
    out.append([p['name'], CATS.index(p['cat']), p['tag'].replace('_', ' '), round(g[0], 1), round(g[1], 1), p['street'], p['src'], p['sign'] or 0, int(p['sure'])] + ([p['st']] if p['st'] else []))
gd = collections.defaultdict(list)
for bi, k in sorted(kind.items()):
    c = polys[bi].centroid; near = [roads[i] for i in rtree.query(c.buffer(140))]; near.sort(key=lambda r: r[1].distance(polys[bi])); e = [front_of[bi]] if bi in front_of else edges(bi, near)[:1]
    if e: _, i, a, b, L, nx, nz = e[0]; f = [round((a[0] + b[0]) / 2, 1), round((a[1] + b[1]) / 2, 1), round(nx, 2), round(nz, 2), round(L, 1)]
    else: f = [0, 0, 0, 0, 0]
    pk, i = where[bi]; gd[pk].append([i, KINDS.index(k), bld[bi][1]] + f)
json.dump({'kinds': KINDS, 'b': gd}, open(f'{AS}/kota/gedung.json', 'w', encoding='utf8'), separators=(',', ':'))
json.dump({'attribution': '(c) OpenStreetMap contributors (ODbL); Kemendikdasmen Sekolah Kita; Satu Peta Kota Kediri (Bappeda); Overture Maps: Meta, Microsoft (CDLA-Permissive-2.0), Foursquare (Apache-2.0)', 'cats': CATS, 'p': out}, open(f'{AS}/kota/tempat.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'places', dict(st)); print(collections.Counter(CATS[p[1]] for p in out)); print(collections.Counter(p[6] for p in out), 'not checked', sum(1 - p[8] for p in out)); print('kinds', collections.Counter(kind.values()), 'core', len(gd['c'])); print({f: os.path.getsize(f'{AS}/kota/{f}.json') // 1024 for f in ('tempat', 'gedung')}, 'KB')
