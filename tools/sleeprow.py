"""DEEP16: a hero asleep in a bed -- art-wanted 116's `sleep` row, one frame, laid on the end of the hero's own sheet (12-08, the cutter seat sleep-1208).

    python tools/sleeprow.py [look ...]        (barley_p2 vivian_p2 aurdin_p3 lymen_p2; all four with none) -- or each sheet's own tool: `<tool> sleep`

Griz, 12-08, on the inn seat's question whether a sleeper's head should go to the headboard: "1 - yes, we must need an art request for heads to headboards to not have
been done yet - put in outbox"; the art desk's SECTION-116 came back in Fresh ("bed poses in Fresh"), sorted to deep16/_src/sleep-116/ (its CUTTER-NOTES.md and the zip
beside it). Each source: one figure on its back, the head upper left and the feet lower right, hard alpha, drawn without the bed.

The cut. The figure is what the alpha holds, turned whole so its long axis lies along a bed's (the grid's 2:1; the desk drew them at 34 to 38 degrees) and, Lymen's,
his skin turned to the orc ramp before the snap (RESKIN below). ONE SCALE, THE STANDING ONE: the figure lying is as long, crown to soles, as the sheet's own idle S frame 0 stands
(its height inside the outline ring) -- the same person lying down, not a smaller one; the length is the mask's extent along its long axis. Snapped to the 64 and
outlined by tools/vivian-sheet.py to1x, the house's way. Two cells: NW (3) as drawn, the head at a headboard on the screen's upper left (a bed along x, `z`), and NE (5)
its mirror, the head upper right (a bed along y, `Z` -- the big room's three); `drawn` [3, 5]. The anchor is the body's middle (its alpha's centre of mass), the
notes' "centre anchors" -- js/inn.js lays the cell's anchor on the bed's mattress. The row is appended under the sheet's last, its own `fh`; a sheet cut again by its
tool gets it laid again (each tool calls add() after it writes).
"""
import importlib.util, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_vs = importlib.util.spec_from_file_location('vivian_sheet', os.path.join(ROOT, 'tools', 'vivian-sheet.py'))
VS = importlib.util.module_from_spec(_vs); _vs.loader.exec_module(VS)
SRC = os.path.join(VS.pix.SRC, 'sleep-116')
HERO = {'barley_p2': 'BARLEY', 'vivian_p2': 'VIVIAN', 'aurdin_p3': 'AURDIN', 'lymen_p2': 'LYMEN'}
NW, NE = 3, 5
BED_DEG = float(np.degrees(np.arctan2(1, 2)))   # (a bed along the grid's x runs down the screen 1 in 2)
# LYMEN'S SKIN (the cutter's eye at game size, 12-08): the source paints his half-orc skin olive (hue 41-48, saturation about 0.52), which the snap took to the
# browns -- he lay with a human's face. Turned to the orc ramp before the snap, the Silverton orcs' way (tools/portrait-sheet.py reskin; keeper-town-sheet.py's 78, 0.36)
RESKIN = {'lymen_p2': dict(hue=78, sat=0.36, hues=(38, 52), smin=0.4, vmin=0.3, vmax=0.8)}
_rs = importlib.util.spec_from_file_location('portrait_sheet', os.path.join(ROOT, 'tools', 'portrait-sheet.py'))
RS = importlib.util.module_from_spec(_rs); _rs.loader.exec_module(RS)


def length(m):
    """the mask's extent along its long axis (its principal component), in its own px"""
    ys, xs = np.nonzero(m); p = np.stack([xs, ys], 1).astype(np.float64); p -= p.mean(0)
    w, v = np.linalg.eigh(np.cov(p.T)); ax = v[:, np.argmax(w)]; t = p @ ax
    return float(t.max() - t.min() + 1)


def standing(sheet, meta):
    """the idle S frame 0's height inside its outline ring (the 1 px ring top and bottom left out)"""
    a = meta['anims']['idle']; fw, fh = a.get('fw', meta['fw']), a.get('fh', meta['fh']); y0 = a['y'] if a.get('y') is not None else a['row'] * meta['fh']
    al = sheet[y0:y0 + fh, 0:fw, 3] > 0; ys = np.where(al.any(1))[0]
    return int(ys[-1] - ys[0] + 1) - 2


def axis_deg(m):
    """the angle below the horizontal of the mask's long axis, head (left) to feet (right), in degrees"""
    ys, xs = np.nonzero(m); p = np.stack([xs, ys], 1).astype(np.float64); p -= p.mean(0)
    w, v = np.linalg.eigh(np.cov(p.T)); ax = v[:, np.argmax(w)]
    if ax[0] < 0: ax = -ax
    return float(np.degrees(np.arctan2(ax[1], ax[0])))


def cell(look, sheet, meta):
    pic = Image.open(os.path.join(SRC, HERO[look] + '-SLEEP-SOURCE.png')).convert('RGBA')
    # ALONG THE BED (12-08, the cutter's render in the big room): the desk drew each lying at about 45 degrees, the bed runs along the grid's 2:1 (26.6 degrees) -- the
    # body slanted off the mattress. Turned whole (no squash: the same person, as long), its long axis laid along the bed's
    a0 = axis_deg(np.asarray(pic)[..., 3] >= 128); pic = pic.rotate(a0 - BED_DEG, resample=Image.BICUBIC, expand=True)
    im = np.asarray(pic)
    m = im[..., 3] >= 128; ys, xs = np.where(m); sl = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1))
    rgb, m = im[sl][..., :3].astype(np.float32), m[sl]
    if look in RESKIN:
        rgb = RS.reskin(np.clip(rgb, 0, 255).astype(np.uint8), m, **RESKIN[look]).astype(np.float32)
    T = standing(sheet, meta); k = T / length(m)
    o = VS.to1x(rgb, m, k)
    al = o[..., 3] > 0; cy, cx = ndimage.center_of_mass(al)
    return o, cx, cy, dict(stand=T, k=k, lying=round(length(al), 1), w=o.shape[1], h=o.shape[0])


def add(look, quiet=False):
    png, js = [os.path.join(ROOT, 'deep16', 'art', look + e) for e in ('.png', '.json')]
    sheet = np.asarray(Image.open(png).convert('RGBA')); meta = json.load(open(js, encoding='utf-8'))
    old = meta['anims'].pop('sleep', None)
    if old:                                        # (laid before: the sheet cut back to what was above it)
        sheet = sheet[:old['y']]                   # (its width kept: the row is narrower than any sheet it goes on)
    o, cx, cy, info = cell(look, sheet, meta)
    h, w = o.shape[:2]; fw = int(2 * np.ceil(max(cx, w - cx) + 1)); fh = int(2 * np.ceil(max(cy, h - cy) + 1)); ax, ay = fw // 2, fh // 2
    blk = np.zeros((8 * fh, fw, 4), np.uint8)
    for f, pic, pcx in ((NW, o, cx), (NE, np.ascontiguousarray(o[:, ::-1]), w - 1 - cx)):
        dx, dy = int(round(ax - pcx)), int(round(ay - cy))
        blk[f * fh + dy:f * fh + dy + h, dx:dx + w][pic[..., 3] > 0] = pic[pic[..., 3] > 0]
    y = sheet.shape[0]; W = max(sheet.shape[1], fw)
    out = np.zeros((y + 8 * fh, W, 4), np.uint8); out[:y, :sheet.shape[1]] = sheet; out[y:, :fw] = blk
    Image.fromarray(out, 'RGBA').save(png, optimize=True)
    meta['anims']['sleep'] = dict(y=y, fw=fw, fh=fh, ax=ax, ay=ay, frames=1, fps=1, drawn=[NW, NE])
    note = ("sleep (art-wanted 116, 12-08): one frame on the back, NW as drawn (the head at a headboard upper left) and NE its mirror; as long lying as the idle S "
            "stands; anchored at the body's middle -- tools/sleeprow.py")
    meta['hold'] = [s for s in meta.get('hold', []) if not s.startswith('sleep (art-wanted 116')] + [note]
    with open(js, 'w', encoding='utf-8', newline='\n') as f_:
        json.dump(meta, f_, indent=1)
    if not quiet:
        print('%s sleep: %dx%d cell, the figure %dx%d, stands %d -> lies %.1f (k %.4f)' % (look, fw, fh, info['w'], info['h'], info['stand'], info['lying'], info['k']))
    return info


if __name__ == '__main__':
    for lk in [a for a in sys.argv[1:] if a in HERO] or list(HERO):
        add(lk)
