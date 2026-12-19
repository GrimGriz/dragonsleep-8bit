"""THE NAVY KEY, 12-08: every look the two shared cutters cut -- tools/vivian-sheet.py's figure() and tools/doran-sheet.py's, and every tool that loads them
(tools/fresh1201.py's packages too) -- read window by window as its own cut reads it, and each drawing's figure found twice: at the look's own navy
tolerance, and at 10. What the look's tolerance keys out that 10 keeps is the figure's own dark cloth gone to the navy: the fault Griz saw on Pyro's
greaves (12-05, b25c469e) and then on 12-07 on Halldor, Hedda, the sect's blade and Ragna ("transparent pieces, like Pyro's heels", "missing pieces ala
torvald", "sprites lost to transparency, too close to navy?", "see through pieces"). It is judged AT GAME SIZE: both masks are boxed down at the look's own
scale for that frame (the scale the cut hands its to1x), as the cut boxes them, and a 1x pixel inside the figure at 10 (not on its rim: a drawn outline the
key takes is one the cut redraws) and not solid at the look's tolerance is a pixel he sees through. A drawn ground shadow (navy darkened: under 38, blue over red by 6 to 28 -- tools/doran-sheet.py's rule) is not counted.

    python dev/navy-key-1208-check.py [tool-or-look ...] [--all]    (no names: every tool on the two cutters; --all lists every look, not only the RED)

A frame is FLAGGED when at least PX1 of its 1x pixels are seen through and they are at least FRAC of its figure at 10; a look is RED when any frame is.
The page's navy must be flat for 10 to be a fair witness: a look whose windows' border spread (the 95th percentile off the median) is over FLAT is named
NOT JUDGED. Nothing is written: each vivian-sheet cut stops at the sheet's save, and doran-sheet's cut writes nothing of its own.
"""
import glob, importlib.util, inspect, io, os, sys, types
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOW, PX1, FRAC, FLAT = 10, 6, 0.03, 6.0
CUTTERS = ("vivian-sheet.py'", "doran-sheet.py'", "fresh1201.py'", "folkdwarf-town-sheet.py'")   # (the last: tools/race-townsfolk-sheet.py loads vivian-sheet through it, 12-19)


class Stop(Exception):
    pass


def where():
    f = sys._getframe(2)
    while f is not None:
        lc = f.f_locals
        if 'view' in lc and ('row' in lc or 'act' in lc):
            return (str(lc['view']), str(lc.get('row', lc.get('act'))), lc.get('i'))
        f = f.f_back
    return ('?', '?', None)


def shadowcol(a):
    br = a[..., 2] - a[..., 0]
    return (a.max(-1) < 38) & (br >= 6) & (br <= 28) & (a[..., 1] <= a[..., 2])


def box1x(m, k):
    h, w = m.shape; nw, nh = max(1, round(w * k)), max(1, round(h * k))
    return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((nw, nh), Image.BOX)).astype(np.float32) / 255 >= 0.5


class Look:
    def __init__(self):
        self.figs, self.rows = [], []

    def wrap(self, mod):
        fn = mod.figure; sig = inspect.signature(fn); me = self

        def fig(*a, **k):
            m = fn(*a, **k)
            try:
                b = sig.bind(*a, **k); b.apply_defaults()
            except TypeError:
                return m
            if 'tol' not in b.arguments:
                return m
            tol = b.arguments['tol'] or getattr(mod, 'BG_TOL', 30)
            arr = b.arguments[list(sig.parameters)[0]]
            bd = np.concatenate([arr[:, :4].reshape(-1, 3), arr[:, -4:].reshape(-1, 3), arr[:4].reshape(-1, 3), arr[-4:].reshape(-1, 3)])
            spread = float(np.percentile(np.linalg.norm(bd - np.median(bd, 0), axis=1), 95))
            if tol <= LOW:
                lo = m
            else:
                b.arguments['tol'] = LOW; lo = fn(*b.args, **b.kwargs)
                lo = lo & ~(shadowcol(arr) & ~m)
            me.figs.append(dict(m=m, lo=lo, at=where(), spread=spread, tol=tol))
            return m
        return fig

    def measure(self, mask, k):
        p = mask.__array_interface__['data'][0]
        for r in self.figs:                               # (the crop is a view of the mask figure() returned: found by where its bytes lie)
            q = r['m'].__array_interface__['data'][0]
            if q <= p < q + r['m'].nbytes and r['m'].strides == mask.strides:
                break
        else:
            return
        m, lo = r['m'], r['lo']
        if mask is m:
            y0 = x0 = 0
        else:
            off = mask.__array_interface__['data'][0] - m.__array_interface__['data'][0]
            y0, x0 = off // m.strides[0], (off % m.strides[0]) // m.strides[1]
        h, w = mask.shape
        ys, xs = np.where(lo | m)
        Y0, Y1, X0, X1 = min(ys.min(), y0), max(ys.max() + 1, y0 + h), min(xs.min(), x0), max(xs.max() + 1, x0 + w)
        c1, l1 = box1x(m[Y0:Y1, X0:X1], k), box1x(lo[Y0:Y1, X0:X1], k)
        eat = int((ndimage.binary_erosion(l1, np.ones((3, 3))) & ~c1).sum())   # (inside the figure at 10, not its rim: a drawn outline the key takes, the cut redraws)
        self.rows.append((r['at'], eat, int(l1.sum()), r['spread'], r['tol']))


def load(path):
    sp = importlib.util.spec_from_file_location('chk_' + os.path.basename(path)[:-3].replace('-', '_'), path)
    m = importlib.util.module_from_spec(sp)
    argv = sys.argv; sys.argv = [path]
    try:
        sp.loader.exec_module(m)
    finally:
        sys.argv = argv
    return m


def cutters(m):
    """(cutter module, [(look, call)]) in a tool: its vivian-sheet module (LOOKS, cut(look)) and its doran-sheet specs (dicts with SOURCES and LOOKS)"""
    out, seen = [], set()
    for v in list(vars(m).values()) + [x for y in list(vars(m).values()) if isinstance(y, types.ModuleType) for x in vars(y).values()]:
        if isinstance(v, types.ModuleType) and id(v) not in seen and hasattr(v, 'figure') and hasattr(v, 'cut') and hasattr(v, 'to1x'):
            seen.add(id(v)); ps = list(inspect.signature(v.cut).parameters)
            if ps == ['look'] and isinstance(getattr(v, 'LOOKS', None), dict):
                out.append((v, [(lk, (lambda v, lk: lambda: v.cut(lk))(v, lk)) for lk in v.LOOKS]))
            elif len(ps) == 2:
                specs = [x for x in vars(m).values() if isinstance(x, dict) and 'SOURCES' in x and 'LOOKS' in x]
                out.append((v, [(lk, (lambda v, L, lk: lambda: v.cut(L, lk))(v, L, lk)) for L in specs for lk in L['LOOKS']]))
    # (tools/race-townsfolk-sheet.py, 12-19: its looks are put in VS.LOOKS only inside cut_race, and its keyed and skinned pages box down through its own
    # ORIG_TO1X, which the measure below never saw -- "0 looks read" there, and the half-elf man's N neck keyed away unseen: Griz, "a giant slash in his neck under
    # his ear where you see floor". Each look of its RACES is cut by cut_race(race, only=look), ORIG_TO1X measured as VS.to1x is. recut-1219)
    if isinstance(getattr(m, 'RACES', None), dict) and callable(getattr(m, 'cut_race', None)) and hasattr(m, 'VS'):
        def townsfolk(rc, lk):
            def call():
                o = m.ORIG_TO1X; last = [None]
                def t(rgb, mask, k, *a, **kw):   # (a skinned page boxes the same mask down twice, the skin and the rest: measured once)
                    if last[0] is not mask:
                        last[0] = mask; CURRENT[0].measure(mask, k)
                    return o(rgb, mask, k, *a, **kw)
                m.ORIG_TO1X = t
                try:
                    m.cut_race(rc, only=lk)
                finally:
                    m.ORIG_TO1X = o
            return call
        looks = [(lk, townsfolk(rc, lk)) for rc, R in m.RACES.items() for lk, _, _ in R['looks']]
        out = [(v, ls) for v, ls in out if v is not m.VS] + [(m.VS, looks)]
    return out


CURRENT = [None]


class Shim:
    """a cutter's `Image`, but a whole sheet's fromarray stops the cut before it is saved"""
    def __init__(self, real):
        self._r = real

    def __getattr__(self, n):
        return getattr(self._r, n)

    def fromarray(self, a, mode=None):
        if mode == 'RGBA':
            raise Stop()
        return self._r.fromarray(a) if mode is None else self._r.fromarray(a, mode)


def run(cm, call):
    lk = Look(); CURRENT[0] = lk; saved = {n: getattr(cm, n) for n in ('figure', 'to1x', 'to1x_mode', 'Image') if hasattr(cm, n)}
    cm.figure = lk.wrap(cm)
    for n in ('to1x', 'to1x_mode'):
        if n in saved:
            def t(rgb, mask, k, *a, _f=saved[n], **kw):
                lk.measure(mask, k); return _f(rgb, mask, k, *a, **kw)
            setattr(cm, n, t)
    cm.Image = Shim(saved['Image'])
    try:
        call()
    except Stop:
        pass
    finally:
        for n, v in saved.items():
            setattr(cm, n, v)
    return lk


def main():
    names = [a for a in sys.argv[1:] if not a.startswith('--')]
    tools = sorted(p for p in glob.glob(os.path.join(ROOT, 'tools', '*.py'))
                   if os.path.basename(p) not in ('vivian-sheet.py', 'doran-sheet.py', 'fresh1201.py')
                   and any(c in io.open(p, encoding='utf-8').read() for c in CUTTERS))
    if names and any(os.path.basename(p)[:-3] in names for p in tools):
        tools = [p for p in tools if os.path.basename(p)[:-3] in names]
    done, red, report = set(), [], []
    for p in tools:
        tn = os.path.basename(p)
        try:
            m = load(p)
        except BaseException as e:
            report.append('%-30s could not load: %s' % (tn, (str(e).splitlines() or [type(e).__name__])[0][:100])); continue
        for cm, looks in cutters(m):
            for lk, call in looks:
                if (names and lk not in names and tn[:-3] not in names) or lk in done:
                    continue
                try:
                    L = run(cm, call)
                except BaseException as e:
                    report.append('%-30s %-26s could not cut: %s' % (tn, lk, (str(e).splitlines() or [type(e).__name__])[0][:100])); continue
                done.add(lk); R = L.rows
                if not R:
                    report.append('%-30s %-26s no frames measured' % (tn, lk)); continue
                sp = float(np.median([r[3] for r in R])); tols = sorted(set(r[4] for r in R))
                flag = [r for r in R if r[1] >= PX1 and r[1] >= FRAC * max(1, r[2])]
                worst = max(R, key=lambda r: (r[1], r[1] / max(1, r[2])))
                line = '%-30s %-26s tol %-8s spread %4.1f  frames %3d  flagged %3d  worst %3d px %5.1f%% (%s %s %s)' % (
                    tn, lk, ','.join(str(t) for t in tols), sp, len(R), len(flag), worst[1], 100.0 * worst[1] / max(1, worst[2]), *worst[0])
                if sp > FLAT:
                    report.append(line + '  NOT JUDGED: the navy not flat')
                elif flag:
                    red.append(lk); report.append(line + '  RED  ' + ' '.join('%s/%s/%s' % r[0] for r in sorted(flag, key=lambda r: -r[1])[:8]))
                elif '--all' in sys.argv:
                    report.append(line)
    for r in report:
        print(r)
    print('%d looks read; %d RED: %s' % (len(done), len(red), ' '.join(red)))
    print('GREEN' if not red else 'RED')
    sys.exit(1 if red else 0)


if __name__ == '__main__':
    main()
