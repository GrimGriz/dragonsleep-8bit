"""The art-density pilot's measurements (12-19, the density seat): python dev/density-probe-1219.py [the pictures' folder]

Reads deep16/art/barley_p3 (`twinstrike`, 1x) and barley_p3_x2 (the same frames at 2x), the pages in deep16/_src/barley-twinstrike, every sheet's json, and the
1080p pictures dev/density-shot-1219.py took. Prints: registration (the 2x frame boxed down to 1x against the 1x frame, on their anchors), the outline's share,
colours a frame, the page's own pixel grid, memory (decoded RGBA) for the row, the sheet and every sheet at 1x and 2x, the world canvas, how much of the screen
outside the dense figure changed under the switch, and the count of sheets by where their sources are.
"""
import os, sys, json, glob, re
import importlib.util
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, 'deep16', 'art')
def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path); mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod
AC = _load('anycut', os.path.join(ROOT, 'tools', 'anycut.py'))
FN = ['S', 'SW', 'W', 'NW', 'N', 'NE', 'E', 'SE']
MB = 1024.0 * 1024.0


def cells(sheet, row):
    m = json.load(open(os.path.join(ART, sheet + '.json'))); im = np.asarray(Image.open(os.path.join(ART, sheet + '.png')).convert('RGBA'))
    a = m['anims'][row]
    return a, [[im[a['y'] + f * a['fh']:a['y'] + (f + 1) * a['fh'], i * a['fw']:(i + 1) * a['fw']] for i in range(a['frames'])] for f in range(8)]


def registration():
    a1, c1 = cells('barley_p3', 'twinstrike'); a2, c2 = cells('barley_p3_x2', 'twinstrike')
    print('REGISTRATION  1x cell %dx%d anchor %d,%d   2x cell %dx%d anchor %d,%d (half: %.1f,%.1f)' % (a1['fw'], a1['fh'], a1['ax'], a1['ay'], a2['fw'], a2['fh'], a2['ax'], a2['ay'], a2['ax'] / 2.0, a2['ay'] / 2.0))
    ious, dxs, dys, feet, o1, o2, n1, n2 = [], [], [], [], [], [], [], []
    OUT = None
    for f in range(8):
        for i in range(a1['frames']):
            p, q = c1[f][i], c2[f][i]
            if OUT is None:
                cols, cnt = np.unique(p[p[..., 3] > 0][:, :3], axis=0, return_counts=True); OUT = cols[cnt.argmax()] if False else None
            m1 = p[..., 3] > 0; m2 = q[..., 3] > 0
            # the 2x mask on the 1x grid: a game pixel is on where half its four are, placed by the anchors
            W, H = 240, 240; A = np.zeros((H, W), bool); Bm = np.zeros((H * 2, W * 2), bool)
            A[120 - a1['ay']:120 - a1['ay'] + a1['fh'], 120 - a1['ax']:120 - a1['ax'] + a1['fw']] = m1
            Bm[240 - a2['ay']:240 - a2['ay'] + a2['fh'], 240 - a2['ax']:240 - a2['ax'] + a2['fw']] = m2
            Bd = Bm.reshape(H, 2, W, 2).sum((1, 3)) >= 2
            ious.append((A & Bd).sum() / float((A | Bd).sum()))
            ya, xa = np.where(A); yb, xb = np.where(Bm)
            dxs.append(xb.mean() / 2.0 - xa.mean()); dys.append(yb.mean() / 2.0 - ya.mean())
            feet.append((ya.max() - 120, (yb.max() - 240) / 2.0))
            dark = lambda c: (c[..., :3].astype(int).sum(-1) < 90) & (c[..., 3] > 0)
            o1.append(dark(p).sum() / float(m1.sum())); o2.append(dark(q).sum() / float(m2.sum()))
            n1.append(len(np.unique(p[m1][:, :3], axis=0))); n2.append(len(np.unique(q[m2][:, :3], axis=0)))
    print('  48 frames: silhouette overlap (2x boxed to 1x, on the anchors) IoU mean %.3f, worst %.3f' % (np.mean(ious), np.min(ious)))
    print('  centre of mass, 2x against 1x, in game px: x mean %+.2f (worst %+.2f), y mean %+.2f (worst %+.2f)' % (np.mean(dxs), max(dxs, key=abs), np.mean(dys), max(dys, key=abs)))
    low = [(f1, f2) for f1, f2 in feet]
    print('  lowest drawn row under the anchor, game px: 1x %s .. %s, 2x %s .. %s' % (min(l[0] for l in low), max(l[0] for l in low), min(l[1] for l in low), max(l[1] for l in low)))
    print('OUTLINE  near-black share of the drawn pixels: 1x %.1f%%, 2x %.1f%% (an outline one pixel of its own size: half as wide at 2x)' % (100 * np.mean(o1), 100 * np.mean(o2)))
    print('COLOURS  a frame: 1x %.1f, 2x %.1f of the 64' % (np.mean(n1), np.mean(n2)))
    return a1, a2


def grid():
    src = AC.src_dir('barley-twinstrike')
    a = np.asarray(Image.open(os.path.join(src, 'S.png')).convert('RGB')).astype(int)[150:560, 0:335]
    runs = []
    for row in a[::3]:
        d = np.abs(np.diff(row, axis=0)).sum(-1) > 24; idx = np.where(d)[0]
        runs += list(np.diff(idx))
    runs = np.array([r for r in runs if 0 < r < 40])
    h = np.bincount(runs, minlength=12)[:12]
    print('SOURCE GRID  S.png frame 1: runs between colour edges along a row, px: %s (1..11); median %.0f' % (list(h[1:]), np.median(runs)))


def memory(a1, a2):
    b = lambda w, h: w * h * 4 / MB
    r1 = b(a1['fw'] * a1['frames'], a1['fh'] * 8); r2 = b(a2['fw'] * a2['frames'], a2['fh'] * 8)
    print('MEMORY  the row decoded: 1x %.2f MB, 2x %.2f MB (x%.1f); on disk 2x sheet %.0f KB' % (r1, r2, r2 / r1, os.path.getsize(os.path.join(ART, 'barley_p3_x2.png')) / 1024.0))
    tot = n = 0; big = []; disk = 0
    for fn in glob.glob(os.path.join(ART, '*.png')):
        if fn.endswith('_x2.png'):
            continue
        w, h = Image.open(fn).size; tot += b(w, h); n += 1; big.append((b(w, h), os.path.basename(fn))); disk += os.path.getsize(fn)
    w, h = Image.open(os.path.join(ART, 'barley_p3.png')).size
    print('  barley_p3 whole: %dx%d, %.1f MB decoded now, %.1f MB at 2x' % (w, h, b(w, h), b(w, h) * 4))
    print('  every image in deep16/art: %d files, %.0f MB on disk, %.0f MB decoded if all were loaded; at 2x %.0f MB decoded (x4), and a fight loads only its own' % (n, disk / MB, tot, tot * 4))
    print('  largest decoded now: ' + ', '.join('%s %.0f MB' % (nm, v) for v, nm in sorted(big, reverse=True)[:4]))
    print('  the world canvas at 1080p, zoom 1: 480x270 = %.2f MB; under density 2: 960x540 = %.2f MB; at the far zoom 1/4: 1920x1080 = %.1f MB either way (the switch stands down below 2 device px)' % (b(480, 270), b(960, 540), b(1920, 1080)))


def screen(folder):
    if not folder or not os.path.exists(os.path.join(folder, 'off-z1-S-f4.png')):
        print('SCREEN  no pictures: run dev/density-shot-1219.py'); return
    for nm in ('S-f4', 'E-f4', 'N-f4'):
        a = np.asarray(Image.open(os.path.join(folder, 'off-z1-%s.png' % nm)).convert('RGB')).astype(int); b = np.asarray(Image.open(os.path.join(folder, 'on-z1-%s.png' % nm)).convert('RGB')).astype(int)
        d = (np.abs(a - b).sum(-1) > 0)
        world = np.zeros(d.shape, bool); world[130:900, :] = True                       # (under the card, over the bar)
        fig = np.zeros(d.shape, bool); fig[380:640, 1120:1420] = True; fig[380:640, 600:880] = True   # (the two Barleys: the left plays another row with the switch off)
        out = world & ~fig
        ys, xs = np.where(d & out)
        print('SCREEN %s  pixels that differ off against on, outside the two Barleys: %d of %d (%.3f%%)%s' % (nm, (d & out).sum(), out.sum(), 100.0 * (d & out).sum() / out.sum(),
              '' if not len(ys) else '  box x %d..%d y %d..%d' % (xs.min(), xs.max(), ys.min(), ys.max())))


def sources():
    src = AC.src_dir()
    dirs = {d.lower(): d for d in os.listdir(src) if os.path.isdir(os.path.join(src, d))}
    def has_big(d):
        for r, _, fs in os.walk(os.path.join(src, d)):
            for f in fs:
                if f.lower().endswith(('.png', '.webp', '.jpg')):
                    try:
                        if max(Image.open(os.path.join(r, f)).size) >= 900:
                            return True
                    except Exception:
                        pass
        return False
    kinds = {'lpc (drawn at game size, no larger source)': [], 'blender (re-rendered at any size)': [], 'drawn, large pages kept in _src': [], 'drawn, no folder found in _src': [], 'portraits': [], 'tiles and props': [], 'dense': []}
    bigc = {}
    for fn in sorted(glob.glob(os.path.join(ART, '*.json'))):
        name = os.path.splitext(os.path.basename(fn))[0]; m = json.load(open(fn)); s = (m.get('source') or '').lower()
        if m.get('density'):
            kinds['dense'].append(name); continue
        if name.startswith('pt_'):
            kinds['portraits'].append(name); continue
        an = m.get('anims') or {}
        if 'idle' not in an:
            kinds['tiles and props'].append(name); continue
        if 'lpc' in s or (re.search(r'_p0$', name) and 'art desk' not in s and 'blend' not in s):
            kinds['lpc (drawn at game size, no larger source)'].append(name); continue
        if 'blend' in s or 'pipeline 1' in s:
            kinds['blender (re-rendered at any size)'].append(name); continue
        if not s.strip():
            kinds.setdefault('no source line (the Blender pipelines 1 and 1b, and early sheets): not judged', []).append(name); continue
        base = re.sub(r'_(p\d+|blend|check|void|helmed|bare).*$', '', name).split('_')[0]
        tool = re.search(r'tools/([\w-]+)\.py', s); ttxt = ''
        if tool and os.path.exists(os.path.join(ROOT, 'tools', tool.group(1) + '.py')):
            ttxt = open(os.path.join(ROOT, 'tools', tool.group(1) + '.py'), encoding='utf-8', errors='replace').read().lower()
        cands = [d for k, d in dirs.items() if len(k) > 3 and (k == base or k.startswith(base) or base.startswith(k.replace('-', '').replace('_', '')) or ("'" + k + "'") in ttxt or ('_src/' + k) in s or k in s)]
        ok = False
        for d in cands:
            if d not in bigc:
                bigc[d] = has_big(d)
            ok = ok or bigc[d]
        kinds['drawn, large pages kept in _src' if ok else 'drawn, no folder found in _src'].append(name)
    print('SOURCES  %d sheets in deep16/art' % sum(len(v) for v in kinds.values()))
    for k, v in kinds.items():
        print('  %-46s %4d  %s' % (k, len(v), ' '.join(v[:14]) + (' ...' if len(v) > 14 else '')))
    return kinds


if __name__ == '__main__':
    a1, a2 = registration(); grid(); memory(a1, a2); screen(sys.argv[1] if len(sys.argv) > 1 else None)
    k = sources()
    if 'list' in sys.argv:
        print('\n'.join(k['drawn, no folder found in _src']))
