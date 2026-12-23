"""Draw assets/logo_dolan.svg and assets/favicon.svg. Lettering: Bungee (SIL Open Font License), turned into outlines.
Usage: python tools/build_logo.py path/to/Bungee-Regular.ttf"""
import os, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
f = TTFont(sys.argv[1]); gs, cm, U = f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
def text(t, x, y, size, gap=0):
    k, out = size / U, ''
    for ch in t:
        g = gs[cm[ord(ch)]]; pen = SVGPathPen(gs, ntos=lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')); g.draw(TransformPen(pen, (k, 0, 0, -k, x, y))); out += pen.getCommands(); x += g.width * k + gap
    return out, x - gap
INK, RED, CREAM, GOLD, TEAL = '#1b2a30', '#d6402b', '#fff4dc', '#ffc53d', '#0e6b66'
def pin(cx, top, r):   # map pin with a little shop inside
    by = top + r * 2.95; a = r * 0.86; w = r * 1.16
    d = f'M{cx} {by:.1f}C{cx - r * .35:.1f} {top + r * 2.3:.1f} {cx - r} {top + r * 1.75:.1f} {cx - r} {top + r}A{r} {r} 0 0 1 {cx + r} {top + r}C{cx + r} {top + r * 1.75:.1f} {cx + r * .35:.1f} {top + r * 2.3:.1f} {cx} {by:.1f}Z'
    y0 = top + r * .58; s = w / 4; aw = ''.join(f'<path fill="{RED if i % 2 == 0 else CREAM}" d="M{cx - w / 2 + i * s:.1f} {y0:.1f}h{s:.1f}v{r * .3:.1f}a{s / 2:.1f} {s / 2:.1f} 0 0 1 -{s:.1f} 0z"/>' for i in range(4))
    shop = f'<circle cx="{cx}" cy="{top + r:.1f}" r="{r * .76:.1f}" fill="{CREAM}"/><rect x="{cx - w * .43:.1f}" y="{y0 + r * .3:.1f}" width="{w * .86:.1f}" height="{r * .6:.1f}" fill="{TEAL}"/><rect x="{cx - w * .3:.1f}" y="{y0 + r * .5:.1f}" width="{w * .22:.1f}" height="{r * .4:.1f}" fill="{GOLD}"/><rect x="{cx + w * .04:.1f}" y="{y0 + r * .5:.1f}" width="{w * .28:.1f}" height="{r * .22:.1f}" fill="{CREAM}"/>' + aw.replace(CREAM, '#f3d9a8')
    return d, shop
S, Y = 190, 214
d1, x1 = text('D', 26, Y, S); R = 62; cx = x1 + R + 2; d2, x2 = text('LAN', cx + R + 6, Y, S)
W = round(x2 + 26); pd, shop = pin(round(cx, 1), 30, R); let = d1 + d2
# awning + board
ax0, ax1, ay = 40, W - 40, 232; n = 13; s = (ax1 - ax0) / n
aw = ''.join(f'<path fill="{RED if i % 2 == 0 else CREAM}" d="M{ax0 + i * s:.1f} {ay}h{s:.1f}v26a{s / 2:.1f} {s / 2:.1f} 0 0 1 -{s:.1f} 0z"/>' for i in range(n))
awo = f'M{ax0} {ay}H{ax1}v26' + ''.join(f'a{s / 2:.1f} {s / 2:.1f} 0 0 1 -{s:.1f} 0' for _ in range(n)) + 'z'
k0, kx = text('KEDIRI', 0, 0, 104, 8); kd, _ = text('KEDIRI', (W - kx) / 2, 374, 104, 8); H = 420
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-label="Dolan Kediri">
<rect x="50" y="150" width="{W - 100}" height="100" fill="{INK}"/><g stroke="{INK}" stroke-width="26" stroke-linejoin="round" fill="{INK}"><path d="{let}"/><path d="{awo}"/><rect x="58" y="246" width="{W - 116}" height="148" rx="10"/></g>
<path d="{pd}" stroke="{INK}" stroke-width="26" stroke-linejoin="round" fill="{INK}"/>
<path d="{let}" fill="{GOLD}"/>
<rect x="58" y="246" width="{W - 116}" height="148" rx="10" fill="{TEAL}"/><rect x="68" y="256" width="{W - 136}" height="128" rx="5" fill="none" stroke="{CREAM}" stroke-width="3" opacity=".55"/>
<path d="{kd}" fill="{CREAM}"/>
{aw}
<path d="{pd}" fill="{RED}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>{shop}
</svg>'''
open(f'{OUT}/logo_dolan.svg', 'w').write(svg)
pd, shop = pin(32, 3, 19.5)
open(f'{OUT}/favicon.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><path d="{pd}" fill="{RED}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>{shop}</svg>')
print(W, H, len(svg))
