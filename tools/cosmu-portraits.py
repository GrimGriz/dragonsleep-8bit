"""KNAVES AND BLADES: CosMu's four -- Maren, Vesper, Cinder, Sable -- cut from the art desk's COSMU-156-CUTTER-HANDOFF (art-wanted 156, back 2026-12-25) for the card table and the
counter screen: deep16/art/pt_<name>.png/.json, the talking portraits' own shape (tools/portrait-sheet.py): idle 6, attentive, welcoming, skeptical, concerned, work 6.

    python tools/cosmu-portraits.py <the handoff's COSMU-156 folder> [name ...]     (its home on the PC: deep16/_src/cosmu/COSMU-156)

Its own cutter because the pages are the first on hot pink and on alpha: the figure is keyed off the page's own sampled pink (it varies: Vesper's looks are #FC0189), its rim
drawn in a pixel so no pink is carried, and the four looks share a page. The README's rules kept: cut by silhouette, registered on the resting torso (never the head or the
moving hand, so a blink stays a blink), each page's scale found against idle 1, and the work opens and closes on idle 1 for an exact loop. Snapped to deep16/palette.json and
outlined by tools/pixelate.py, as every portrait."""
import importlib.util, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); ART = os.path.join(os.path.dirname(HERE), 'deep16', 'art')
_s = importlib.util.spec_from_file_location('pix', os.path.join(HERE, 'pixelate.py')); pix = importlib.util.module_from_spec(_s); _s.loader.exec_module(pix)
BUST = 150                     # the head's top to the hands' line at game size (portrait-sheet.py's)
KEY = 105                      # how far from the page's pink a pixel must be to be figure
NOPINK = ['fire', 'violet', 'accent', '#e8624a']   # (what the pink's last trace, and warm skin, would snap to: a violet hair-edge, a scalded hand)
AVOID = {'maren': NOPINK, 'vesper': NOPINK, 'cinder': NOPINK, 'sable': NOPINK + ['blue', 'glow', 'silver']}
LOOKS = ['attentive', 'welcoming', 'skeptical', 'concerned']
PAD = 90                       # room round a figure while it is registered, game px


def figures(path, rows, cols):
    """the page's figures in reading order, each RGBA at source size, cropped to its own silhouette"""
    im = np.asarray(Image.open(path).convert('RGBA')).astype(np.int32); a = im[..., :3]
    if im[3, 3, 3] < 128: m = im[..., 3] > 127
    else:
        e = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
        m = np.sqrt(((a - np.median(e, 0)) ** 2).sum(-1)) > KEY
    lab, n = ndimage.label(m, np.ones((3, 3))); sz = ndimage.sum(m, lab, range(1, n + 1)); ob = ndimage.find_objects(lab)
    big = [i for i in range(n) if sz[i] > 50000]               # (the labels and numbers are 18,000 px at most)
    if len(big) != rows * cols: raise SystemExit('%s: %d figures, %d wanted' % (path, len(big), rows * cols))
    big.sort(key=lambda i: (ob[i][0].start + ob[i][0].stop) / 2.0)
    out = []
    for r in range(rows):
        for i in sorted(big[r * cols:(r + 1) * cols], key=lambda i: ob[i][1].start):
            k = ndimage.binary_erosion(lab == i + 1, np.ones((3, 3)))   # (the rim, where the pink bleeds)
            ys, xs = np.where(k); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
            q = np.zeros((y1 - y0, x1 - x0, 4), np.uint8); q[..., :3] = a[y0:y1, x0:x1]; q[..., 3] = k[y0:y1, x0:x1] * 255; out.append(q)
    return out


def despill(q):
    """the pink out of a figure's edge: within 5 px of the silhouette, red and blue both over green by more than a warm brown's are drawn down to it"""
    m = q[..., 3] > 0; rim = m & ~ndimage.binary_erosion(m, np.ones((3, 3)), iterations=5); c = q[..., :3].astype(np.int32)
    hit = rim & (c[..., 2] > c[..., 1] + 12) & (c[..., 0] > c[..., 1] + 12); q = q.copy()
    q[..., 2][hit] = c[..., 1][hit]; q[..., 0][hit] = np.minimum(c[..., 0], (c[..., 1] * 1.35 + 10).astype(np.int32))[hit]; return q


def match(qs, to):
    """one page's colours brought to another's, channel by channel (the mean and spread of the figures' pixels): the idles came on alpha, duller than the pink pages"""
    px = lambda s: np.concatenate([q[..., :3][q[..., 3] > 0] for q in s]).astype(np.float32); a, b = px(qs), px(to); k = b.std(0) / a.std(0); out = []
    for q in qs: q = q.copy(); q[..., :3] = np.clip((q[..., :3] - a.mean(0)) * k + b.mean(0), 0, 255); out.append(q)
    return out


def small(q, k):
    return np.asarray(Image.fromarray(q, 'RGBA').convert('RGBa').resize((max(1, round(q.shape[1] * k)), max(1, round(q.shape[0] * k))), Image.BOX)).astype(np.float32)


def lay(p, dx, dy, W, H):
    c = np.zeros((H, W, 4), np.float32); h, w = p.shape[:2]; c[dy:dy + h, dx:dx + w] = p; return c


def fit(ref, p, at, W, H, y0, y1, reach=9):
    """where p sits best on ref, by the rows y0 to y1 alone: the shift of the least difference, premultiplied, so the silhouette counts too"""
    best = None
    for dy in range(at[1] - reach, at[1] + reach + 1):
        for dx in range(at[0] - reach, at[0] + reach + 1):
            if dx < 0 or dy < 0 or dx + p.shape[1] > W or dy + p.shape[0] > H: continue
            c = lay(p, dx, dy, W, H)[y0:y1]; e = float(np.minimum(np.abs(c - ref[y0:y1]).sum(-1), 160).mean())
            if best is None or e < best[0]: best = (e, dx, dy)
    return best


def cut(src, name):
    d = os.path.join(src, name.capitalize()); idle, looks, work = (figures(os.path.join(d, f), *g) for f, g in (('HEAD-1-IDLE.png', (2, 3)), ('HEAD-2-LOOKS.png', (2, 2)), ('HEAD-3-WORK.png', (2, 3))))
    idle, looks, work = [[despill(q) for q in s] for s in (idle, looks, work)]; idle, looks = match(idle, work), match(looks, work)
    k0 = BUST / float(np.median([q.shape[0] for q in idle])); one = small(idle[0], k0)
    H, W = one.shape[0] + 2 * PAD, one.shape[1] + 2 * PAD; ref = lay(one, PAD, PAD, W, H)
    ty0, ty1 = PAD + int(one.shape[0] * 0.5), PAD + int(one.shape[0] * 0.97)      # (the torso and the resting arm)
    def place(q, k, y0=ty0, y1=ty1):
        p = small(q, k); at = (PAD + (one.shape[1] - p.shape[1]) // 2, PAD + one.shape[0] - p.shape[0]); return p, fit(ref, p, at, W, H, y0, y1)
    def scale(q, guess):                                                             # (the page's scale: the size at which its stillest figure lies on idle 1, head and all)
        return min(((place(q, guess * s, PAD, PAD + one.shape[0])[1][0], guess * s) for s in np.arange(0.93, 1.071, 0.01)))[1]
    kl = scale(looks[2], BUST / float(looks[2].shape[0])); kw = scale(work[0], BUST / float(work[0].shape[0]))
    rows, log = {}, []
    def put(act, qs, k):
        rows[act] = []
        for q in qs:
            p, (e, dx, dy) = place(q, k); log.append('%s %.0f (%+d,%+d)' % (act[:4], e, dx - PAD, dy - PAD)); rows[act].append((q, k, dx, dy))
    put('idle', idle, k0)
    for a, q in zip(LOOKS, looks): put(a, [q], kl)
    put('work', work, kw); rows['work'][0] = rows['work'][-1] = rows['idle'][0]
    done = {}
    for act, fr in rows.items():
        done[act] = []
        for q, k, dx, dy in fr:
            im = Image.fromarray(q, 'RGBA').convert('RGBa').resize((max(1, round(q.shape[1] * k)), max(1, round(q.shape[0] * k))), Image.BOX).convert('RGBA')
            c = Image.new('RGBA', (W, H)); c.paste(im, (dx, dy)); done[act].append(pix.pixelate(c, 1, do_lift=False, avoid=AVOID[name]))
    on = np.max([f[..., 3] for fr in done.values() for f in fr], 0) > 0; ys, xs = np.where(on); y0, y1, x0, x1 = ys.min() - 1, ys.max() + 2, xs.min() - 1, xs.max() + 2
    fw, fh = int(x1 - x0), int(y1 - y0); foot = PAD + one.shape[0]; head = np.where(done['idle'][0][PAD:PAD + 33, :, 3])[1].mean(); ax, ay = int(round(head - x0)), int(foot - y0)
    sheet = np.zeros((len(done) * fh, 6 * fw, 4), np.uint8); meta = {'image': 'art/pt_%s.png' % name, 'fw': fw, 'fh': fh, 'ax': ax, 'ay': ay, 'top': ay, 'portrait': True, 'anims': {}, 'art': 'ART-156', 'door': 'KNAVES AND BLADES, a bot of CosMu\'s (cards-rules.js)',
            'source': 'the art desk\'s COSMU-156-CUTTER-HANDOFF (art-wanted 156), cut by tools/cosmu-portraits.py'}
    for r, (act, fr) in enumerate(done.items()):
        for i, f in enumerate(fr): sheet[r * fh:(r + 1) * fh, i * fw:(i + 1) * fw] = f[y0:y1, x0:x1]
        meta['anims'][act] = {'y': r * fh, 'fw': fw, 'fh': fh, 'ax': ax, 'ay': ay, 'frames': len(fr), 'fps': {'idle': 3, 'work': 4}.get(act, 1), 'ledge': [False] * len(fr)}
    Image.fromarray(sheet, 'RGBA').save(os.path.join(ART, 'pt_%s.png' % name), optimize=True)
    with open(os.path.join(ART, 'pt_%s.json' % name), 'w', encoding='utf-8', newline='\n') as f: json.dump(meta, f, indent=1)
    print('%s: %d x %d, scales idle %.4f looks %.4f work %.4f\n  %s' % (name, fw, fh, k0, kl, kw, ' · '.join(log)))


if __name__ == '__main__':
    if len(sys.argv) < 2: raise SystemExit(__doc__)
    for n in sys.argv[2:] or ['maren', 'vesper', 'cinder', 'sable']: cut(sys.argv[1], n)
