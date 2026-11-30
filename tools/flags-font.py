# Builds the flag fonts in packages/css/fonts from Twemoji's SVG flags.
#
#   pip install picosvg fonttools brotli
#   python tools/flags-font.py <twemoji>/assets/svg packages/css/fonts
#
# okaapi-flags.woff2        the countries in PHONE_COUNTRIES
# okaapi-flags-world.woff2  every flag, for any other country
#
# Drawings: Twemoji 17.0.3 (https://github.com/jdecked/twemoji), CC-BY 4.0.
import sys
from pathlib import Path

from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.svgLib.path import parse_path
from picosvg.svg import SVG

VERSION = '17.0.3'
LETTERS = [chr(65 + i) for i in range(26)]
# Keep in step with PHONE_COUNTRIES.
DEFAULTS = set(
    'EG SA AE KW QA BH OM JO LB IQ PS SY YE LY SD TN DZ MA TR GB DE FR US'.split()
)
OMIT = {'IL'}
NAMED = {'black': '#000000', 'white': '#ffffff', 'green': '#008000', 'navy': '#000080', 'red': '#ff0000'}
UPM = 512  # Twemoji draws on 36 x 36; a flag fills y 5 to 31.
BASELINE = round(UPM * 0.86)


def colour(shape):
    h = NAMED.get(shape.fill, shape.fill).lstrip('#')
    if len(h) == 3:
        h = ''.join(c * 2 for c in h)
    alpha = shape.opacity * shape.fill_opacity
    return tuple(int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)) + (alpha,)


def build(source, target, family, only=None):
    glyphs = {'.notdef': TTGlyphPen(None).glyph()}
    glyphs.update({f'ri{c}': TTGlyphPen(None).glyph() for c in LETTERS})
    layers, shapes, palette, pairs = {}, {}, [], []
    scale = UPM / 36
    for file in sorted(source.glob('1f1*-1f1*.svg')):
        code = ''.join(chr(int(x, 16) - 0x1F1E6 + 65) for x in file.stem.split('-'))
        if code in OMIT or (only and code not in only):
            continue
        flag = []
        for shape in SVG.parse(str(file)).topicosvg().shapes():
            fill, path = colour(shape), shape.as_path().d
            if path not in shapes:
                pen = TTGlyphPen(None)
                quad = Cu2QuPen(pen, 0.6, reverse_direction=True)
                parse_path(path, TransformPen(quad, (scale, 0, 0, -scale, 0, BASELINE)))
                glyph = pen.glyph()
                if not glyph.numberOfContours:
                    continue
                shapes[path] = f's{len(shapes)}'
                glyphs[shapes[path]] = glyph
            if fill not in palette:
                palette.append(fill)
            flag.append((shapes[path], palette.index(fill)))
        # The base glyph gives renderers the flag's bounds.
        pen = TTGlyphPen(None)
        low, high = (round(BASELINE - UPM * y / 36) for y in (31, 5))
        pen.moveTo((0, low))
        for point in ((0, high), (UPM, high), (UPM, low)):
            pen.lineTo(point)
        pen.closePath()
        name = f'flag{code}'
        glyphs[name], layers[name] = pen.glyph(), flag
        pairs.append(f'sub ri{code[0]} ri{code[1]} by {name};')

    feature = 'feature ccmp { %s } ccmp;' % ' '.join(pairs)
    font = FontBuilder(UPM, isTTF=True)
    font.setupGlyphOrder(list(glyphs))
    font.setupCharacterMap({0x1F1E6 + i: f'ri{c}' for i, c in enumerate(LETTERS)})
    font.setupGlyf(glyphs)
    table = font.font['glyf']
    font.setupHorizontalMetrics(
        {n: (UPM, table[n].xMin if table[n].numberOfContours else 0) for n in glyphs}
    )
    edge = dict(ascent=BASELINE, descent=BASELINE - UPM)
    font.setupHorizontalHeader(**edge)
    font.setupNameTable(
        {
            'copyright': 'Flag drawings: Twemoji, (c) Twitter, Inc and other contributors, CC-BY 4.0, adapted',
            'familyName': family,
            'styleName': 'Regular',
            'uniqueFontIdentifier': f'{family} {VERSION}',
            'fullName': family,
            'version': f'Version {VERSION}',
            'psName': family.replace(' ', ''),
            'licenseInfoURL': 'https://creativecommons.org/licenses/by/4.0/',
        }
    )
    font.setupOS2(
        sTypoAscender=BASELINE,
        sTypoDescender=BASELINE - UPM,
        usWinAscent=BASELINE,
        usWinDescent=UPM - BASELINE,
    )
    font.setupPost(keepGlyphNames=False)
    font.setupCOLR(layers)
    font.setupCPAL([palette])
    addOpenTypeFeaturesFromString(font.font, feature)
    # Same drawings in, same file out.
    font.font['head'].created = font.font['head'].modified = 3_800_000_000
    font.font.recalcTimestamp = False
    font.font.flavor = 'woff2'
    font.save(target)
    codes = {p.split('flag')[1][:2] for p in pairs}
    assert not (only or DEFAULTS) - codes, 'a default country has no flag'
    assert not codes & OMIT
    print(f'{target.name}: {len(codes)} flags, {target.stat().st_size} bytes')


source, target = Path(sys.argv[1]), Path(sys.argv[2])
build(source, target / 'okaapi-flags.woff2', 'Okaapi Flags', DEFAULTS)
build(source, target / 'okaapi-flags-world.woff2', 'Okaapi Flags World')
