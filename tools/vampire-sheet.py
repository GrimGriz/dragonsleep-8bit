"""DEEP16 pipeline 2 (generated art): the vampire, the SRD's Medium undead -> deep16/art/vampire_p1, all eight facings, and its bat, mist and wall-cling rows.

    python tools/vampire-sheet.py            (writes deep16/art/vampire_p1.png/.json)
    python tools/vampire-sheet.py check      (also deep16/art-src/vampire/: a review sheet a view, every row at 2x, the anchor marked)

Drawn by the art desk as section 121 (VAMPIRE-P1-121-CUTTER-HANDOFF, 12-08: the identity checkpoint approved by Griz; 72 source pages, 398 frame slots), sorted out of
Fresh to deep16/_src/vampire/ (the zip beside its unpacked folder); cut 12-09 by the cutter seat cut-vampire-1209 for the Pocket DM's stores. FIVE views (S, SE, E, rear
NE, N; SW W NW the mirrors of SE E NE, RULED 10-14) of fourteen actions, and HEAD 6 the wall cling.

THE CELLS ARE THE ART DESK'S OWN: native-review/<view>-1X.png, 72 x 64 cells, hard alpha, on the supplied 64, the figure ~51 px (a Medium hero 47 to 54) -- laid as delivered
(a fresh box-down of the 312 x 416 source frames was not made: the desk's cells already carry each frame's registration). The page is a flat magenta (#FB03F9) that the desk
keyed itself; there is nothing dark on it to lose, and this tool keys nothing. Every frame's anchor is the desk's proposed_source_anchor (FRAME-MAP.csv) carried into its
cell by the cell's own scale -- (anchor - source rect) x preview_scale, the rect centred in the 72 -- so the bat and the mist keep the desk's "registered flight / cloud
centre" and a figure's feet stay on one baseline. The anchor is checked against the map's own preview bbox (the figure's cell box) as each frame is read.

Rows (the engine's names, FRAME-MAP's engine_row): idle 4; walk 8; attack 6 (the Strike, the backhand, its contact on 4: `release` 3); grab 6 (release 3); bite 6 (release 3);
charm 6; call 6 (Children of the Night); tobat 6 -> bat 4 (Shapechanger, the bat); tomist 6 -> mist 6 (the cloud); burn 4 (Sunlight Hypersensitivity); flinch 4;
hurt 6 <- the desk's Fall; cling 8, ONE VIEW: the desk's lower-left wall face, NE (5) as drawn, NW (3) its mirror, `drawn` [3, 5] (the sleep row's way, tools/sleeprow.py),
laid as the spider cutters lay theirs -- the cell's own middle, the anchor down under the row's lowest pixel -- WITH NO WIRING here: js/ui.js UI.clingAt and S.ONEVIEW's
`cling` entry are the cling seat's, on its unlanded branch.
"""
import csv, json, os, sys
import importlib.util
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_sp = importlib.util.spec_from_file_location('pixelate', os.path.join(ROOT, 'tools', 'pixelate.py'))
pix = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(pix)

FOLDER = os.path.join(pix.SRC, 'vampire')
if not os.path.isdir(FOLDER) and '.claude' in ROOT.split(os.sep):        # (in a worktree _src is gitignored: it may live only in the shared checkout)
    FOLDER = os.path.join(ROOT.split(os.sep + '.claude' + os.sep)[0], 'deep16', '_src', 'vampire')
NAME = 'vampire_p1'
VIEWS = ['SE', 'NE', 'S', 'E', 'N']
FACE = {'S': 0, 'SE': 7, 'E': 6, 'NE': 5, 'N': 4}
MIRROR = {1: 7, 2: 6, 3: 5}
CELL_W, CELL_H = 72, 64
KEY, KEYTOL = np.array([251, 4, 249]), 150   # (the page's flat magenta, measured on every source's border; the source is read only to carry each frame's anchor: a figure
#                                              pixel is 150 or more from it in summed RGB -- checked against the map's own cell boxes on all 398 frames, 396 within 3 px)
ORDER = ['idle', 'walk', 'attack', 'grab', 'bite', 'charm', 'call', 'tobat', 'bat', 'tomist', 'mist', 'burn', 'flinch', 'hurt']
FPS = {'idle': 6, 'walk': 8, 'attack': 10, 'grab': 10, 'bite': 10, 'charm': 8, 'call': 8, 'tobat': 10, 'bat': 10, 'tomist': 10, 'mist': 6, 'burn': 8, 'flinch': 12,
       'hurt': 8, 'cling': 8}
BAT_LIFT = 8   # (12-11, Griz, his ear file, of the BAT after TO BAT: "looks low to the ground compared" -- To Bat's last frame leaves the bat's middle 36 to 39 px
               # down the cell, the bat row drew it 45 to 46: every bat frame 8 px up, so the bat flies on from where To Bat ends. recut-1219)
EXTRA = {'attack': {'release': 3}, 'grab': {'release': 3}, 'bite': {'release': 3}}   # (the desk's proposed contact: frame 4, index 3)
SOURCE = ("drawn by the art desk (section 121, VAMPIRE-P1-121-CUTTER-HANDOFF, 12-08: five views of fourteen actions and the wall cling; the identity approved by Griz), "
          "cut by tools/vampire-sheet.py (12-09, cut-vampire-1209): the desk's own 72 x 64 native cells as delivered, each frame's registration kept; SW W NW mirrored; "
          "cling one view, NE as drawn and NW its mirror")


def frames():
    """{(facing, row): [(RGBA cell, anchor x, anchor y in the cell)]} in frame order, from FRAME-MAP.csv"""
    sheets, out, pages = {}, {}, {}
    for r in csv.DictReader(open(os.path.join(FOLDER, 'FRAME-MAP.csv'), encoding='utf-8-sig')):
        pf = r['preview_file']
        if pf not in sheets:
            sheets[pf] = np.asarray(Image.open(os.path.join(FOLDER, *pf.split('/'))).convert('RGBA'))
        px, py = int(r['preview_x']), int(r['preview_y'])
        cell = sheets[pf][py:py + CELL_H, px:px + CELL_W].copy()
        cell[cell[..., 3] < 128] = 0; cell[cell[..., 3] >= 128, 3] = 255
        al = cell[..., 3] > 0
        ys, xs = np.where(al)
        want = (int(r['preview_bbox_left']), int(r['preview_bbox_top']), int(r['preview_bbox_right_exclusive']), int(r['preview_bbox_bottom_exclusive']))
        got = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        if want != got:
            raise SystemExit('%s %s %s: the cell box %s is not the map\'s %s' % (r['facing'], r['engine_row'], r['frame'], got, want))
        k = float(r['preview_scale'])
        sx, sy, sw, sh = int(r['source_x']), int(r['source_y']), int(r['source_w']), int(r['source_h'])
        if r['source'] not in pages:
            pages[r['source']] = np.asarray(Image.open(os.path.join(FOLDER, *r['source'].split('/'))).convert('RGB')).astype(int)
        fg = np.abs(pages[r['source']][sy:sy + sh, sx:sx + sw] - KEY).sum(2) > KEYTOL        # (the figure in the source rect: the desk's page is flat magenta)
        qy, qx = np.where(fg)
        cx, cy = (qx.min() + qx.max() + 1) / 2.0, (qy.min() + qy.max() + 1) / 2.0
        # the anchor: the map's, carried by the figure's own middle, source box to cell box (the rect is not at the cell's top: the desk set each row's own registration)
        ax = (want[0] + want[2]) / 2.0 + (int(r['proposed_source_anchor_x']) - sx - cx) * k
        ay = (want[1] + want[3]) / 2.0 + (int(r['proposed_source_anchor_y']) - sy - cy) * k
        out.setdefault((r['facing'], r['engine_row']), []).append((cell, int(round(ax)), int(round(ay))))
    return out


def trim(cell, ax, ay):
    """the figure's own box and its offset (x, y) from the anchor"""
    ys, xs = np.where(cell[..., 3] > 0)
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    return cell[y0:y1, x0:x1], int(x0 - ax), int(y0 - ay)


def mirror(fr):
    return np.roll(fr[:, ::-1], 1, axis=1).copy()


def lay(F):
    """cells {row: [8 facings][frames]}, geo {row: (fw, fh, ax, ay)}; the cling is laid apart (clingrow)"""
    tr = {(v, r): [trim(*f) for f in F[(v, r)]] for v in VIEWS for r in ORDER}
    for v in VIEWS:                      # (the bat BAT_LIFT px up: see BAT_LIFT)
        tr[(v, 'bat')] = [(o, x, y - BAT_LIFT) for o, x, y in tr[(v, 'bat')]]
    up =max(-y for t in tr.values() for o, x, y in t) + 2
    dn = max(y + o.shape[0] for t in tr.values() for o, x, y in t) + 2
    fh, ay = up + dn, up
    cells, geo = {}, {}
    for r in ORDER:
        hw = max(max(-x, x + o.shape[1]) for v in VIEWS for o, x, y in tr[(v, r)]) + 2
        fw = 2 * hw
        drawn = {}
        for v in VIEWS:
            fs = []
            for o, x, y in tr[(v, r)]:
                c = np.zeros((fh, fw, 4), np.uint8)
                c[ay + y:ay + y + o.shape[0], hw + x:hw + x + o.shape[1]] = o
                fs.append(c)
            drawn[FACE[v]] = fs
        cells[r] = [drawn[f] if f in drawn else [mirror(c) for c in drawn[MIRROR[f]]] for f in range(8)]
        geo[r] = (int(fw), int(fh), int(hw), int(ay))
    return cells, geo


def cling(F):
    """the cling row: the desk's cells whole, the cell's middle across, the anchor 1 under the row's lowest opaque pixel; NE as drawn, NW its mirror"""
    fr = [c for c, ax, ay in F[('CLING', 'cling')]]
    low = max(int(np.where(c[..., 3] > 0)[0].max()) for c in fr)
    return fr, (CELL_W, CELL_H, CELL_W // 2, low + 1)


def write(cells, geo, cl):
    clf, clg = cl
    rows = ORDER + ['cling']
    wide = max(max(len(cells[r][0]) * geo[r][0] for r in ORDER), len(clf) * clg[0])
    H = sum(8 * geo[r][1] for r in ORDER) + 8 * clg[1]
    sheet = np.zeros((H, wide, 4), np.uint8)
    meta, y = {}, 0
    for r in rows:
        fw, fh, ax, ay = geo[r] if r != 'cling' else clg
        meta[r] = {'y': y, 'fw': fw, 'fh': fh, 'ax': ax, 'ay': ay, 'frames': len(cells[r][0]) if r != 'cling' else len(clf), 'fps': FPS[r]}
        meta[r].update(EXTRA.get(r, {}))
        for f in range(8):
            if r == 'cling':
                if f not in (3, 5):
                    continue
                fs = clf if f == 5 else [mirror(c) for c in clf]
            else:
                fs = cells[r][f]
            for i, c in enumerate(fs):
                sheet[y + f * fh:y + (f + 1) * fh, i * fw:(i + 1) * fw] = c
        if r == 'cling':
            meta[r]['drawn'] = [3, 5]
        y += 8 * fh
    fw0, fh0, ax0, ay0 = geo['idle']
    top = pix.top_of(cells['idle'][0] + cells['idle'][7], ay0)
    Image.fromarray(sheet, 'RGBA').save(os.path.join(pix.ART, NAME + '.png'), optimize=True)
    json.dump({'image': 'art/%s.png' % NAME, 'fw': fw0, 'fh': fh0, 'ax': ax0, 'ay': ay0, 'top': top, 'name': 'Vampire', 'source': SOURCE, 'anims': meta},
              open(os.path.join(pix.ART, NAME + '.json'), 'w', encoding='utf-8', newline='\n'), indent=1)
    print('  %s: %dx%d, top %d, %s' % (NAME, sheet.shape[1], sheet.shape[0], top, ', '.join('%s %d@%dpx' % (r, meta[r]['frames'], meta[r]['fw']) for r in rows)))


def review(cells, geo, cl, folder, scale=2, bg=(14, 20, 48)):
    os.makedirs(folder, exist_ok=True)
    clf, clg = cl
    for f, nm in [(7, 'SE'), (5, 'NE'), (0, 'S'), (6, 'E'), (4, 'N'), (1, 'SW')]:
        rows = ORDER + ['cling']
        W = max(len(cells[r][f]) * geo[r][0] for r in ORDER); H = sum(geo[r][1] for r in ORDER) + clg[1]
        im = Image.new('RGB', (max(W, len(clf) * clg[0]), H), bg); y = 0
        for r in rows:
            if r == 'cling':
                fw, fh, ax, ay = clg; fs = clf if f == 5 else ([mirror(c) for c in clf] if f == 3 else [])
            else:
                fw, fh, ax, ay = geo[r]; fs = cells[r][f]
            for i, c in enumerate(fs):
                p = Image.fromarray(c, 'RGBA'); im.paste(p, (i * fw, y), p)
                im.putpixel((i * fw + ax, y + ay), (255, 0, 255))
            y += fh
        im.resize((im.width * scale, im.height * scale), Image.NEAREST).save(os.path.join(folder, '%s-review-%s.png' % (NAME, nm)))
    print('  review: ' + folder)


if __name__ == '__main__':
    F = frames()
    cells, geo = lay(F)
    cl = cling(F)
    write(cells, geo, cl)
    if 'check' in sys.argv:
        review(cells, geo, cl, os.path.join(ROOT, 'deep16', 'art-src', 'vampire'))
