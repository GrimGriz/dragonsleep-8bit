"""DEEP16: a Spider Climb creature clinging to a cliff face -- art-wanted 118's `cling` row, laid on the end of each of the eight sheets (12-08, the cutter seat cut118-1208).

    python tools/clingrow.py [sheet ...]        (all eight with none) -- or each sheet's own tool where it has one: `<tool> cling`

Griz, 12-08, on the quickened seat's stills of a spider's floor walk turned onto a wall by code: "weird, i thought we could just recut the floor walking spiders at 90 degree
difference, I guess outbox the art request", then "do the request for all of them". The art desk's SECTION-118 came back in Fresh, sorted to deep16/_src/section-118-spider-cling/
(its CUTTER-MAP.md and the zip beside it): one transparent strip a creature, 8 frames left to right at the sheet's own cell size, hard alpha, the creature on the cliff's
LOWER-LEFT face (a plane running from upper left to lower right, facing the viewer), the head up the face; frame 0 the still hold; mirrored whole for the lower-right face.

The cut. Laid as delivered -- the strips are drawn at the game size (each cell the sheet's own fw x fh), so nothing is scaled or snapped. Two cells of the eight facings: NE (5)
the strip as drawn -- a clinger on a lower-left face is turned to the wall, up the screen to the right -- and NW (3) its mirror, for the lower-right face; `drawn` [3, 5], the
sleep row's way (tools/sleeprow.py), so any other facing plays the nearer of the two. The anchor: the map's placement centre across (fw/2, the same mirrored), and down the
figure's lowest pixel in any frame -- js/ui.js lays the anchor on the face's edge at the cling's height, the body above it up the face. The row is appended under the
sheet's last, its own `fh`; every row above is left byte for byte; a sheet cut again by its own tool gets it laid again (each tool calls add() after it writes).
"""
import importlib.util, json, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_px = importlib.util.spec_from_file_location('pixelate', os.path.join(ROOT, 'tools', 'pixelate.py'))
PX = importlib.util.module_from_spec(_px); _px.loader.exec_module(PX)
SRC = os.path.join(PX.SRC, 'section-118-spider-cling')
SHEETS = ['giantspider_p1', 'wolfspider_p1', 'phasespider_p1', 'drider_p1', 'ettercap_p2', 'pudding_p2', 'ochrejelly_p2', 'roper_p1']
NW, NE = 3, 5
NOTE = 'cling (art-wanted 118, 12-08)'


def add(sheet, quiet=False):
    png, js = [os.path.join(ROOT, 'deep16', 'art', sheet + e) for e in ('.png', '.json')]
    im = np.asarray(Image.open(png).convert('RGBA')); meta = json.load(open(js, encoding='utf-8'))
    old = meta['anims'].pop('cling', None); biteBefore = meta['anims'].pop('clingbite', None)   # (a clingbite row lies under the cling: cut with it, laid again below -- tools/clingbite.py)
    if old:                                        # (laid before: the sheet cut back to what was above it)
        im = im[:old['y']]
    strip = np.asarray(Image.open(os.path.join(SRC, sheet + '_cling.png')).convert('RGBA'))
    fh, sw = strip.shape[0], strip.shape[1]; fw = sw // 8
    assert sw == 8 * fw, (sheet, strip.shape)
    al = strip[..., 3] > 0; ys = np.where(al.any(1))[0]
    ax, ay = fw // 2, int(ys[-1]) + 1                # (across: the map's placement centre; down: under the lowest pixel of any frame)
    blk = np.zeros((8 * fh, max(sw, im.shape[1]), 4), np.uint8)
    blk[NE * fh:(NE + 1) * fh, :sw] = strip
    for i in range(8):                             # (the lower-right face: each whole frame mirrored in its own cell, the anchor at its mirror -- fw/2 is its own)
        blk[NW * fh:(NW + 1) * fh, i * fw:(i + 1) * fw] = strip[:, i * fw:(i + 1) * fw][:, ::-1]
    W = max(im.shape[1], sw); y = im.shape[0]
    out = np.zeros((y + 8 * fh, W, 4), np.uint8); out[:y, :im.shape[1]] = im; out[y:] = blk[:, :W]
    Image.fromarray(out, 'RGBA').save(png, optimize=True)
    walk = meta['anims'].get('walk', {})
    meta['anims']['cling'] = dict(y=y, fw=fw, fh=fh, ax=ax, ay=ay, frames=8, fps=walk.get('fps', 10), drawn=[NW, NE])
    note = (NOTE + ": 8 frames on the face, a crawl loop in the walk's rhythm, frame 0 the still hold; NE as drawn (a lower-left face) and NW its mirror (a lower-right); "
            "laid as delivered at the game size; anchored across at the cell's middle and down under the lowest pixel -- tools/clingrow.py")
    meta['hold'] = [s for s in meta.get('hold', []) if not s.startswith(NOTE)] + [note]
    with open(js, 'w', encoding='utf-8', newline='\n') as f_:
        json.dump(meta, f_, indent=1)
    if not quiet:
        print('%s cling: %dx%d cell, anchor %d,%d, laid at y %d' % (sheet, fw, fh, ax, ay, y))
    if biteBefore:
        _cb = importlib.util.spec_from_file_location('clingbite', os.path.join(ROOT, 'tools', 'clingbite.py')); CB = importlib.util.module_from_spec(_cb); _cb.loader.exec_module(CB)
        CB.add(sheet, quiet)
    return meta['anims']['cling']


if __name__ == '__main__':
    for s in [a for a in sys.argv[1:] if a in SHEETS] or SHEETS:
        add(s)
