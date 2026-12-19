"""DEEP16 pipeline 2 (generated art): THE ANY-SIZE CUT -- one frame map in SOURCE pixels, cut at 1x, 2x or n x by a parameter.

    import anycut                      (tools/barley-twinstrike-sheet.py is the first to use it)
    python tools/anycut.py adopters    (which tools/*-sheet.py could take a scale as they are, and which could not)

The art-density pilot, 12-19 (the density seat, density-1219; Griz: "Start the pilot", on the art department's "Deep64 art-density pilot" note: "Cut the same
source frames at current scale and twice current scale ... Preserve the existing production pipeline until Griz reviews the comparison"). Every cutter till now
took the art desk's page down to the game's one size in its own script, the scale folded into its numbers. Here the frame map stays in the page's pixels and the
size is the last thing chosen:

    frames  = anycut.read_map(csv, cols)                 each frame: its page, facing, index, box (x y w h) and foot (x y) -- all in SOURCE pixels
    cells   = anycut.cut(src_dir, frames, k1, n)         each frame cut at n x: k1 is source px -> game px at 1x (the installed figure's size), n the density
    block   = anycut.pack(cells, per_row)                the cells laid in a facing x frame block on one foot anchor, all in n x pixels
    anycut.add_row(sheet, row, block, ...)               n == 1: the row added to an installed sheet (the production cut, as tools/barley-greataxe-sheet.py adds one)
    anycut.write_dense(sheet, n, {row: block}, ...)      n > 1: a sheet of its own, <sheet>_x<n>, holding only the dense rows, `density: n` in its json

What a dense cell is: the same box and the same foot, boxed down by k1 * n in place of k1, snapped to the same 64 colours and outlined one pixel of ITS OWN size
(so a 2x figure's outline is half a game pixel wide). Its anchor is n times the 1x anchor, so the renderer draws it at 1/n about the foot and it stands where
the 1x cell stands (deep16/js/sprites.js S.DENSE).
"""
import os, sys, csv, json, glob, re
import importlib.util
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path); mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod
pix = _load('pix', os.path.join(ROOT, 'tools', 'pixelate.py'))
VS = _load('vivian_sheet', os.path.join(ROOT, 'tools', 'vivian-sheet.py'))
ART = os.path.join(ROOT, 'deep16', 'art')
FACE = {'S': 0, 'SW': 1, 'W': 2, 'NW': 3, 'N': 4, 'NE': 5, 'E': 6, 'SE': 7}     # (the sheet's facings: S SW W NW N NE E SE)
MIRROR = {'SE': 'SW', 'E': 'W', 'NE': 'NW', 'SW': 'SE', 'W': 'E', 'NW': 'NE'}
# the columns of a frame map, by what they hold; a desk's own names are passed as `cols` (the 11-19 FRAME-MAP.csv: source_png, source_x, ...)
COLS = {'source': 'source', 'facing': None, 'index': 'index', 'x': 'left', 'y': 'top', 'w': 'width', 'h': 'height', 'footx': 'bootCenterX', 'footy': 'soleY', 'mirror': 'mirror'}


def src_dir(*parts):
    """a folder under deep16/_src -- gitignored, so a worktree has none of its own: the shared checkout's (the git common dir's parent), unless DEEP16_SRC names one"""
    if os.environ.get('DEEP16_SRC'):
        return os.path.join(os.environ['DEEP16_SRC'], *parts)
    here = os.path.join(pix.SRC, *parts)
    if os.path.exists(here):
        return here
    g = os.path.join(ROOT, '.git')
    if os.path.isfile(g):                                              # (a worktree: .git is a file, "gitdir: <shared>/.git/worktrees/<name>")
        m = re.match(r'gitdir:\s*(.+)', open(g).read().strip())
        if m:
            shared = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(m.group(1)))))
            return os.path.join(shared, 'deep16', '_src', *parts)
    return here


def read_map(path, cols=None):
    """the frame map: a list of {source, facing, index, box: (x, y, w, h), foot: (x, y), mirror} in source pixels"""
    c = dict(COLS); c.update(cols or {})
    out = []
    for r in csv.DictReader(open(path, encoding='utf-8-sig')):
        fc = r[c['facing']] if c['facing'] else os.path.splitext(r[c['source']])[0]
        assert fc in FACE, fc
        out.append({'source': r[c['source']], 'facing': fc, 'index': int(r[c['index']]),
                    'box': tuple(int(r[c[k]]) for k in ('x', 'y', 'w', 'h')), 'foot': (float(r[c['footx']]), float(r[c['footy']])),
                    'mirror': (r.get(c['mirror']) or '').strip() if c['mirror'] else ''})
    return out


def masks(folder, frames, tol=10, shadow=False):
    """each frame's page window and its figure mask, at source size: [(frame, rgb window, mask)] -- the navy key at 10 (tools/vivian-sheet.py NAVY_1208)"""
    pages, out = {}, []
    for f in frames:
        if f['source'] not in pages:
            pages[f['source']] = np.asarray(Image.open(os.path.join(folder, f['source'])).convert('RGB')).astype(np.float32)
        x, y, w, h = f['box']
        win = pages[f['source']][y:y + h, x:x + w]
        out.append((f, win, VS.figure(win, tol=tol, shadow=shadow)))
    return out


def body_height(mask, footy, wide):
    """source px from the figure's crown to its sole line: the first row from the top where the figure is `wide` px across in one run (a blade held over the
    head is thinner than that, the head is not), down to footy (in the window's terms)"""
    for j in range(mask.shape[0]):
        row = mask[j]; run = best = 0
        for v in row:
            run = run + 1 if v else 0
            best = max(best, run)
        if best >= wide:
            return footy - j
    return None


def cut(folder, frames, k1, n=1, avoid=None, tol=10, shadow=False, thin=None, mirror=True):
    """{facing 0..7: [cell, ...]} in frame order; a cell is (rgba at n x with its outline, foot x in the cell, foot y in the cell) -- the foot the map's own
    (the boots' midpoint, the sole line), never the lowest pixel, so a blade's tip under the floor line does not lift the man"""
    k = k1 * n
    out = {}
    for f, win, m in masks(folder, frames, tol, shadow):
        ys, xs = np.where(m)
        sl = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1))
        o = VS.to1x(win[sl], m[sl], k, avoid, thin)                    # (the any-size step: the same box filter and snap the 1x cut uses, at k1 * n)
        x, y, w, h = f['box']
        fx = (f['foot'][0] - x - sl[1].start) * k + 1                  # (+1: to1x's outline margin)
        fy = (f['foot'][1] - y - sl[0].start) * k + 1
        out.setdefault(FACE[f['facing']], []).append((f['index'], o, fx, fy))
        if mirror and f['mirror']:
            assert MIRROR.get(f['facing']) == f['mirror'], (f['facing'], f['mirror'])
            out.setdefault(FACE[f['mirror']], []).append((f['index'], np.ascontiguousarray(o[:, ::-1]), o.shape[1] - fx, fy))
    return {fc: [c[1:] for c in sorted(v, key=lambda c: c[0])] for fc, v in out.items()}


def pack(cells, n=1):
    """the cells on one foot anchor: (block rgba, fw, fh, ax, ay, frames) -- every number in n x pixels, and each a multiple of n, so the block's cells sit on
    whole game pixels. The sole line lands on the anchor row's top edge: the 1x outline under the sole is row `ay`, as the installed sheets have it"""
    faces = sorted(cells); frames = len(cells[faces[0]])
    assert all(len(cells[f]) == frames for f in faces), {f: len(cells[f]) for f in faces}
    allc = [c for f in faces for c in cells[f]]
    up = max(int(np.ceil(fy)) for o, fx, fy in allc)
    dn = max(o.shape[0] - int(np.floor(fy)) for o, fx, fy in allc)
    half = max(int(np.ceil(max(fx, o.shape[1] - fx))) for o, fx, fy in allc) + n
    rnd = lambda v: int(np.ceil(v / float(n))) * n
    ay = rnd(up + n); fh = ay + rnd(dn + n); half = rnd(half); fw, ax = 2 * half, half
    blk = np.zeros((8 * fh, frames * fw, 4), np.uint8)
    for f in faces:
        for i, (o, fx, fy) in enumerate(cells[f]):
            dx, dy = int(round(ax - fx)), int(round(ay - fy))
            cell = blk[f * fh:(f + 1) * fh, i * fw:(i + 1) * fw]
            on = o[..., 3] > 0
            cell[dy:dy + o.shape[0], dx:dx + o.shape[1]][on] = o[on]
    return blk, fw, fh, ax, ay, frames


def add_row(sheet, row, block, fw, fh, ax, ay, frames, fps, release=None, note='', extra=None):
    """the production cut: the row added under an installed sheet's last row (a re-run drops the old row first, where it is the last)"""
    base = np.asarray(Image.open(os.path.join(ART, sheet + '.png')).convert('RGBA')).copy()
    meta = json.load(open(os.path.join(ART, sheet + '.json')))
    old = meta['anims'].pop(row, None)
    y0 = max(a['y'] + 8 * a.get('fh', meta['fh']) for a in meta['anims'].values())
    assert old is None or old['y'] >= y0, 'the row %s is not the sheet\'s last: re-cut it with the tool that owns the rows under it' % row
    base = base[:y0]
    a = {'y': y0, 'fw': fw, 'fh': fh, 'ax': ax, 'ay': ay, 'frames': frames, 'fps': fps}
    if release is not None:
        a['release'] = release
    a.update(extra or {})
    meta['anims'][row] = {k: (int(v) if isinstance(v, (int, np.integer)) and not isinstance(v, bool) else v) for k, v in a.items()}
    W = max(base.shape[1], block.shape[1])
    out = np.zeros((y0 + block.shape[0], W, 4), np.uint8); out[:base.shape[0], :base.shape[1]] = base; out[y0:, :block.shape[1]] = block
    if note:
        tag = ' -- the %s row' % row
        meta['source'] = meta.get('source', '').split(tag)[0] + tag + ' ' + note
    Image.fromarray(out, 'RGBA').save(os.path.join(ART, sheet + '.png'), optimize=True)
    json.dump(meta, open(os.path.join(ART, sheet + '.json'), 'w'), indent=1)
    return meta['anims'][row]


def write_dense(sheet, n, rows, source=''):
    """the dense cut: a sheet of its own, <sheet>_x<n>, holding only the rows cut at n x. rows: {row: (block, fw, fh, ax, ay, frames, fps, release)}"""
    name = '%s_x%d' % (sheet, n)
    anims, blocks, y = {}, [], 0
    for row, (blk, fw, fh, ax, ay, frames, fps, release) in rows.items():
        anims[row] = {'y': y, 'fw': fw, 'fh': fh, 'ax': ax, 'ay': ay, 'frames': frames, 'fps': fps}
        if release is not None:
            anims[row]['release'] = release
        blocks.append((y, blk)); y += blk.shape[0]
    W = max(b.shape[1] for _, b in blocks)
    out = np.zeros((y, W, 4), np.uint8)
    for y0, b in blocks:
        out[y0:y0 + b.shape[0], :b.shape[1]] = b
    first = next(iter(anims.values()))
    meta = {'image': 'art/%s.png' % name, 'fw': first['fw'], 'fh': first['fh'], 'ax': first['ax'], 'ay': first['ay'], 'top': 48 * n, 'density': n, 'of': sheet,
            'source': source, 'anims': anims}
    Image.fromarray(out, 'RGBA').save(os.path.join(ART, name + '.png'), optimize=True)
    json.dump(meta, open(os.path.join(ART, name + '.json'), 'w'), indent=1)
    return name, meta


def vision(block, fw, fh, ay, path, zoom=2):
    """a block on the page's navy with each facing's foot line, for the eye"""
    cv = np.zeros(block.shape[:2] + (3,), np.uint8); cv[...] = (14, 22, 52)
    for f in range(block.shape[0] // fh):
        cv[f * fh + ay, :] = (90, 70, 50)
    al = block[..., 3:4] / 255.0; cv = (block[..., :3] * al + cv * (1 - al)).astype(np.uint8)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    Image.fromarray(cv).resize((cv.shape[1] * zoom, cv.shape[0] * zoom), Image.NEAREST).save(path)


def adopters():
    """which tools/*-sheet.py could take a scale as they are: read off what each one cuts with"""
    kinds = {'boxed': [], 'integer': [], 'blender': [], 'labels': [], 'other': []}
    for fn in sorted(glob.glob(os.path.join(ROOT, 'tools', '*-sheet.py')) + glob.glob(os.path.join(ROOT, 'tools', '*-blend.py'))):
        s = open(fn, encoding='utf-8', errors='replace').read(); b = os.path.basename(fn)
        if fn.endswith('-blend.py') or 'bpy' in s:
            kinds['blender'].append(b)
        elif re.search(r'\bto1x(_mode)?\(|\.cut\(|VS\.|vivian_sheet|doran_sheet|DS\.figure|\.figure\(', s):
            kinds['boxed'].append(b)
        elif 'sheetrows' in s:
            kinds['labels'].append(b)
        elif re.search(r'pixelate\(|\bss\b|supersample', s):
            kinds['integer'].append(b)
        else:
            kinds['other'].append(b)
    return kinds


if __name__ == '__main__':
    if sys.argv[1:2] == ['adopters']:
        k = adopters()
        for name in ('boxed', 'labels', 'integer', 'blender', 'other'):
            print('%-8s %3d  %s' % (name, len(k[name]), ' '.join(k[name])))
    else:
        print(__doc__)
