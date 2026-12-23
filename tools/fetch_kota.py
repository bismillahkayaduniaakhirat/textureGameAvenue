"""Download the raw data for the whole of Kota Kediri into tools/kota_src/ (not committed).

Source: Overture Maps (https://overturemaps.org), which merges OpenStreetMap with building footprints detected
from satellite images (Microsoft, Google). OSM alone has only about 24,000 of the city's buildings.
Water, parks and fields come straight from OpenStreetMap (Overpass).

Run:  pip install duckdb shapely numpy
      python tools/fetch_kota.py && python tools/build_kota.py
"""
import os, time, urllib.parse, urllib.request
import duckdb

RELEASE = '2026-12-16.0'
BBOX = "bbox.xmin between 111.95 and 112.09 and bbox.ymin between -7.88 and -7.765"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kota_src')
os.makedirs(OUT, exist_ok=True)

LAYERS = {
    'building': ('theme=buildings/type=building', "id, ST_AsWKB(geometry) g, height, num_floors, class, names.primary as name, sources[1].dataset as src", BBOX),
    'segment': ('theme=transportation/type=segment', "id, ST_AsWKB(geometry) g, subtype, class, names.primary as name, road_flags", BBOX),
    'place': ('theme=places/type=place', "ST_X(geometry) lon, ST_Y(geometry) lat, names.primary as name, taxonomy.primary as cat, confidence, addresses[1].freeform as addr, sources[1].dataset as src", BBOX),
    'area': ('theme=divisions/type=division_area', "ST_AsWKB(geometry) g, names.primary as name", "country='ID' and region='ID-JI' and names.primary = 'Kota Kediri'"),
}
c = duckdb.connect()
c.execute("install httpfs; load httpfs; install spatial; load spatial; set s3_region='us-west-2'")
for k, (path, cols, where) in LAYERS.items():
    c.execute(f"copy (select {cols} from read_parquet('s3://overturemaps-us-west-2/release/{RELEASE}/{path}/*', hive_partitioning=1) where {where}) to '{OUT}/{k}.parquet'")
    print(k, c.execute(f"select count(*) from '{OUT}/{k}.parquet'").fetchone()[0])

Q = '''[out:json][timeout:60];area(3609676375)->.a;(way[natural=water](area.a);rel[natural=water](area.a);way[waterway=river](area.a);way[railway=rail](area.a);
way[leisure~"^(park|pitch|garden)$"](area.a);way[landuse~"^(grass|recreation_ground|cemetery|farmland|forest)$"](area.a););out body geom;'''
B = '-7.90,111.94,-7.76,112.10'
POI = '[out:json][timeout:90];(' + ''.join(f'nwr["name"]["{k}"]({B});' for k in ('shop', 'amenity', 'tourism', 'office', 'leisure', 'healthcare', 'craft', 'historic')) + ');out center tags meta;'
SERVERS = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter']
OSM2 = '''[out:json][timeout:90];
(way["building"]["name"]({{B}});
nwr["name"]["landuse"]({{B}});
nwr["amenity"]({{B}});nwr["shop"]({{B}});nwr["office"]({{B}});nwr["tourism"]({{B}});nwr["leisure"]({{B}});nwr["healthcare"]({{B}});nwr["historic"]({{B}});nwr["craft"]({{B}});
nwr["railway"="station"]({{B}});nwr["government"]({{B}});nwr["military"]({{B}});nwr["aeroway"]({{B}});nwr["man_made"]["name"]({{B}});
way["building"~"school|hospital|mosque|church|retail|commercial|office|hotel|industrial|warehouse|university|public|government|train_station|stadium|supermarket|kiosk|college|temple"]({{B}}););
out body geom;'''.replace('{{B}}', B)
for name, q in (('land', Q), ('poi', POI), ('osm2', OSM2)):
    for i in range(6):  # the public Overpass servers are often busy
        try:
            req = urllib.request.Request(SERVERS[i % 2], urllib.parse.urlencode({'data': q}).encode(), {'User-Agent': 'osm-map-builder/1.0'})
            d = urllib.request.urlopen(req, timeout=100).read()
            if b'"elements"' not in d: raise ValueError('no data in the answer')
            open(f'{OUT}/{name}.json', 'wb').write(d); print(name, 'ok'); break
        except Exception as e:
            print(name, e); time.sleep(8 * (i + 1))

# Official data. Schools: the public search of "Sekolah Kita" (Kemendikdasmen), 200 nearest per point.
import html, json, re
def get(u, body=None):
    return urllib.request.urlopen(urllib.request.Request(u, body, {'User-Agent': 'osm-map-builder/1.0', 'Content-Type': 'application/json'}), timeout=40).read().decode('utf8')
schools = {}
for la in (-7.785, -7.805, -7.825, -7.845, -7.862):
    for lo in (111.975, 111.995, 112.015, 112.035, 112.055):
        b = json.dumps({'keyword': '', 'bentuk_pendidikan': '', 'status_sekolah': '', 'lintang': la, 'bujur': lo, 'use_geo_kabupaten_kota': False}).encode()
        for x in json.loads(get('https://sekolah.data.kemendikdasmen.go.id/v1/sekolah-service/sekolah/cari-sekolah-by-location', b))['data']: schools[x['npsn']] = x
        time.sleep(0.8)
KEEP = ('npsn', 'nama', 'bentuk_pendidikan', 'status_sekolah', 'alamat_jalan', 'lintang', 'bujur', 'kabupaten', 'kecamatan')
json.dump([{k: x.get(k) for k in KEEP} for x in schools.values()], open(f'{OUT}/sekolah.json', 'w', encoding='utf8'), ensure_ascii=False); print('schools', len(schools))
# City offices, health and worship places: Satu Peta Kota Kediri (Bappeda)
city = {}
for k, slug in (('kantor', 'sebaran-opd-kota-kediri'), ('sekolah', 'sebaran-sarana-pendidikan-kota-kediri'), ('kesehatan', 'sebaran-sarana-kesehatan-kota-kediri'), ('ibadah', 'sebaran-tempat-ibadah-di-kota-kediri')):
    m = re.search(r'id="jsonModels">(.*?)</script>', get('https://satupeta.kedirikota.go.id/katalog/peta-sebaran/' + slug), re.S)
    city[k] = [[' '.join(html.unescape(x['title']).split()), float(x['latitude']), float(x['longitude'])] for x in json.loads(m.group(1)) if x.get('latitude')]; print(k, len(city[k]))
json.dump(city, open(f'{OUT}/pemkot.json', 'w', encoding='utf8'), ensure_ascii=False)
