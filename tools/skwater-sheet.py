"""DEEP16 pipeline 2 (generated art): Sólskaft's waterworks -- art-wanted 117 (the Sólskaft seat solskaft-1208's three pastes: the wheels and lifts; the weir
and launder; the race and cistern), the art desk's SOLSKAFT-117-WATERWORKS-CUTTER-HANDOFF, unpacked to deep16/_src/ART-117-SOLSKAFT-WATERWORKS/ (12-08, the
cutter quickened-1208, started by the lanes desk on Griz's "we got some in Fresh in the interim, if the solskaft needing the props isn't up yet we can put the
props in").

    python -I tools/skwater-sheet.py          (`check` also writes dev/visions/skwater-check-<sheet>.png: every cell on the floor's grey, its anchor marked)

The delivery is three pages (PAGE-<n>.png, 192 x 272 cells on a 288 px row stride) and a map a page (PAGE-<n>-CELLS.json: each cell's box on the page, its
content box, its anchor in the cell, its footprint along x and y, and the animations' frame orders). Each cell is:
  - cut from the page at the box the map names, and its content found where the map says (a cell whose content box holds nothing is FAILED);
  - its alpha made hard: 128 and over solid, the rest clear (the pages carry a soft matte at the rims; a solid pixel's colour is its own);
  - snapped to the game's 64 colours (tools/pixelate.py snap -- pages 2 and 3 keep to the swatch already; page 1's approved overshot crops keep their
    preview colours, and this is where they come to the 64);
  - trimmed to what is solid in it.
THE ANCHOR, the one convention on every Sólskaft sheet (tools/solskaft-sheet.py, as js/skart.js A.cell reads it): a prop's anchor is the TOP (back) vertex of
its footprint's first square on the ground. The map's floor cells ("upper diamond vertex") are anchored there already; its props ("preview lower center") are
anchored at the footprint's FRONT vertex, under the middle of the drawing: top = front - ((a - b) * 32 / 2, (a + b) * 16) for a footprint a x b (x, y).

Sheets (deep16/art/): skwheels_p1 (page 1: the overshot wheel and the two-way hoist wheel, eight frames and a stopped one each; the sluice shut and open, the
winding drum, the lift platform and the shaft mouth, the two counterweights, the head trough, the spill), skweir_p1 (page 2: the intake pool in four variants,
the wet stone of the way behind the falls, the coping, the weir, the covenant's notch, the launder and its offtakes and drop, the runnels, the pool's lip, the
show fall), skrace_p1 (page 3: Ragna's wheel, the races, the tail pit, the covenant gate, the footbridge, the conduit's mouths, the header cistern, the lead
pipes, the cistern stair, the bricked cut). Each tile's name is the cell's id in lower case, '-' to '_'; the sheet's `cells` names its page, footprint and
datum, and `anims` the frame orders the map gives.
"""
import os, sys, json
import importlib.util
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path); mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod
IP = _load('innprops', os.path.join(ROOT, 'tools', 'innprops-sheet.py'))
pix = IP.pix
# (deep16/_src is not in git and every worktree shares the main checkout's: read it there)
SRC = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(ROOT))) if '.claude' in ROOT.split(os.sep) else ROOT, 'deep16', '_src')
if not os.path.isdir(os.path.join(SRC, 'ART-117-SOLSKAFT-WATERWORKS')): SRC = pix.SRC
ART = 'ART-117-SOLSKAFT-WATERWORKS'
SHEETS = [('skwheels_p1', 1), ('skweir_p1', 2), ('skrace_p1', 3)]
HW, HH = 32, 16
SOLID = 128


def tname(cid):
    return cid.lower().replace('-', '_')


def top_vertex(c):
    """the cell's anchor in the one convention (the top vertex of its footprint's first square), in the cell's own px"""
    ax, ay = c['anchor_in_cell_xy']
    # 'upper...' = the map's floor cells; 'rear footprint vertex...' = the 12-09 grid redraw of page 3 (Ragna's wheel, the header cistern): both already the top vertex
    if (c.get('anchor_datum') or '').startswith(('upper', 'rear')): return ax, ay
    fa, fb = (c.get('footprint_x_y') or [1, 1])[:2]
    return ax - (fa - fb) * HW // 2, ay - (fa + fb) * HH


def main():
    report, total = [], {'cells': 0, 'cut': 0, 'snapped_px': 0, 'soft_px': 0}
    for sheet_name, n in SHEETS:
        page = np.array(Image.open(os.path.join(SRC, ART, 'PAGE-%d.png' % n)).convert('RGBA'))
        cmap = json.load(open(os.path.join(SRC, ART, 'PAGE-%d-CELLS.json' % n), encoding='utf-8'))
        items, meta_cells, fails, moved, soft = [], {}, [], 0, 0
        for c in cmap['cells']:
            if not c.get('present', True): continue
            x, y, w, h = c['cell_xywh']; cell = page[y:y + h, x:x + w]
            cx0, cy0, cw, ch = c['content_xywh_in_cell']
            a = cell[..., 3]
            soft += int(((a > 0) & (a < 255)).sum())
            solid = a >= SOLID
            if not solid[cy0:cy0 + ch, cx0:cx0 + cw].any(): fails.append('%s: nothing solid in its content box' % c['id']); continue
            if solid.sum() > solid[cy0:cy0 + ch, cx0:cx0 + cw].sum() + 8: fails.append('%s: %d solid px outside its content box' % (c['id'], int(solid.sum() - solid[cy0:cy0 + ch, cx0:cx0 + cw].sum())))
            rgb = cell[..., :3].astype(np.float32) / 255.0
            sn = pix.snap(rgb)
            out = np.zeros_like(cell); out[solid, :3] = sn[solid]; out[solid, 3] = 255
            moved += int((solid & (out[..., :3] != cell[..., :3]).any(-1)).sum())
            ys, xs = np.where(solid); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
            ax, ay = top_vertex(c)
            nm = tname(c['id'])
            items.append((nm, dict(g=out[y0:y1, x0:x1].copy(), ax=int(ax - x0), ay=int(ay - y0), foot=list(c['footprint_x_y'][:2]))))
            meta_cells[nm] = {'page': n, 'id': c['id'], 'foot': c['footprint_x_y'][:2], 'datum': c.get('anchor_datum'), 'rise': c.get('brief_rise_px'), 'notes': c.get('notes') or ''}
        anims = {}
        for k, v in (cmap.get('animations') or {}).items():
            anims[tname(k)] = {kk: ([tname(i) for i in vv] if isinstance(vv, list) else tname(vv) if kk in ('stopped_state', 'closed_state') else vv) for kk, vv in v.items()}
        total['cells'] += len(cmap['cells']); total['cut'] += len(items); total['snapped_px'] += moved; total['soft_px'] += soft
        report.append('%s PAGE-%d: %d cells, %d cut, %d soft-alpha px made hard, %d px moved to the palette%s' % (ART, n, len(cmap['cells']), len(items), soft, moved, ''.join('\n    FAIL ' + f for f in fails)))
        sheet, tiles = IP.pack(items, width=1024)
        Image.fromarray(sheet, 'RGBA').save(os.path.join(pix.ART, sheet_name + '.png'), optimize=True)
        meta = {'_note': 'Sólskaft\'s waterworks (tools/skwater-sheet.py, the art desk\'s answer to art-wanted 117, page %d, 2026-12-08): each cell a box x,y,w,h and its '
                         'anchor ax,ay -- the top vertex of its footprint\'s first square on the ground; `cells` names each tile\'s page, footprint (x, y) and the map\'s '
                         'datum; `loops` the animations as the map orders them.' % n,
                'image': 'art/%s.png' % sheet_name, 'fw': 64, 'fh': 64, 'ax': 32, 'ay': 48, 'prop': True, 'anims': {}, 'tiles': tiles, 'cells': meta_cells, 'loops': anims,
                'source': 'generated by the art desk (2026-12-08, art-wanted 117: deep16/_src/%s), cut by tools/skwater-sheet.py' % ART}
        with open(os.path.join(pix.ART, sheet_name + '.json'), 'w', encoding='utf-8') as fh:
            json.dump(meta, fh, indent=1)
        report.append('  -> %s: %d x %d, %d tiles' % (sheet_name, sheet.shape[1], sheet.shape[0], len(tiles)))
        if 'check' in sys.argv[1:]: IP.check(items, 'skwater-check-%s.png' % sheet_name)
    print('\n'.join(report))
    print('ALL: %(cells)d cells, %(cut)d cut, %(soft_px)d soft-alpha px made hard, %(snapped_px)d px moved to the palette' % total)


if __name__ == '__main__':
    main()
