"""The art-density pilot's pictures (12-19, the density seat): Barley's twin strike on the class floor at 1080p, the switch off and on.

    python dev/density-shot-1219.py [out folder]      (PowerShell; default ..\\..\\..\\..\\the-lab\\density-1219 from a worktree, else ..\\the-lab\\density-1219)

Serves this tree on a free port, opens deep16/?barleyshow&only=twin at 1920 x 1104 (the page keeps 24 px under the screen, so the canvas is 1920 x 1080, four
device pixels a game pixel), holds the show's clock on the frame wanted and saves the canvas: `off` the game as it ships, `on` under ?density=2, at the fight's
own zoom (z1) and twice that (z2). Then `pair-*.png`: the two Barleys of one moment cut out of both and set side by side at 3x for the eye, and `stats.json`:
the canvases' sizes, the world canvas's, and the page's memory for each sheet.
"""
import os, sys, json, threading, functools, http.server, socketserver
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bench16
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FN = ['S', 'SW', 'W', 'NW', 'N', 'NE', 'E', 'SE']
MOMENTS = [(0, 3), (0, 4), (7, 3), (6, 3), (5, 2), (4, 3)]          # (facing, frame), in the beat's own order S SE E NE N: contact S, the follow-through S (tips near the floor), SE, E's thrust, NE's raise, N's contact

HOLD = """([fc, fr]) => { var D = window.D16, B = D && D.top && D.top(); if (!B || !B.units) return false;
  var v = B.units.filter(function (w) { return /_twin$/.test(w.id || ''); })[0]; if (!v || v.anim !== 'twinstrike' || v.facing !== fc) return false;
  if (Math.floor((B.t - v.animT) * 12 / 60) !== fr) return false; D.barleyshow.slow = 1e9; return true; }"""
STATS = """() => { var D = window.D16, S = D.spr, im = function (n) { var sh = D.SHEETS[n], i = sh && D.images[sh.image]; return i && i.naturalWidth ? [i.naturalWidth, i.naturalHeight] : null; };
  var wc = null; try { var cs = document.querySelectorAll('canvas'); } catch (e) {}
  return { R: D.R, scale: D.scale, zoom: D.iso.zoom, want: S.DENSE.want, denseK: S.denseK(D.iso.zoom), screen: [D.canvas.width, D.canvas.height],
    barley_p3: im('barley_p3'), barley_p3_x2: im('barley_p3_x2'), goblin: im(D.top().units.filter(function (w) { return w.side === 'foe'; })[0].sheet) }; }"""


def main():
    out = next((a for a in sys.argv[1:] if a != 'pairs'), None)
    if not out:
        up = os.path.dirname(ROOT)
        lab = os.path.join(up, 'the-lab') if os.path.isdir(os.path.join(up, 'the-lab')) else os.path.join(ROOT, '..', '..', '..', '..', 'the-lab')
        out = os.path.join(os.path.abspath(lab), 'density-1219')
    os.makedirs(out, exist_ok=True)
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    handler = functools.partial(Quiet, directory=ROOT)
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), handler); port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    stats = {}
    with sync_playwright() as p:
        if 'pairs' in sys.argv:                                    # (the pairs alone, from the pictures already taken)
            return pairs(out)
        br = p.chromium.launch(executable_path=bench16.browser(), args=['--autoplay-policy=no-user-gesture-required'])
        for sw in ('off', 'on'):
            for z in (1, 2):
                pg = br.new_page(viewport={'width': 1920, 'height': 1104}, device_scale_factor=1)
                errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
                pg.goto('http://127.0.0.1:%d/deep16/index.html?barleyshow&only=twin&slow=6&zoom=%d%s' % (port, z, '&density=2' if sw == 'on' else ''))
                for fc, fr in MOMENTS:
                    pg.wait_for_function(HOLD, arg=[fc, fr], timeout=240000, polling=16)
                    pg.wait_for_timeout(400)                       # (the dense sheet is fetched the first time it is drawn: a beat for it to land, the clock held)
                    name = '%s-z%d-%s-f%d.png' % (sw, z, FN[fc], fr + 1)
                    pg.locator('#screen').screenshot(path=os.path.join(out, name))
                    if (fc, fr) == MOMENTS[0]:
                        stats['%s-z%d' % (sw, z)] = pg.evaluate(STATS)
                    pg.evaluate('() => { window.D16.barleyshow.slow = 6; }')
                    print('  ' + name)
                if errs:
                    print('  PAGE ERRORS %s z%d: %s' % (sw, z, errs[:3]))
                stats['%s-z%d' % (sw, z)]['errors'] = errs
                pg.close()
        br.close()
    srv.shutdown()
    pairs(out)
    json.dump(stats, open(os.path.join(out, 'stats.json'), 'w'), indent=1)
    print(json.dumps(stats, indent=1))
    print('  -> ' + out)


def pairs(out):
    # the pairs: the middle of the screen, where the two of him stand, from off and from on, one above the other, 3x at z1 (so a device pixel is 3 px) and 2x at z2
    for z in (1, 2):
        for fc, fr in MOMENTS:
            a = Image.open(os.path.join(out, 'off-z%d-%s-f%d.png' % (z, FN[fc], fr + 1))); b = Image.open(os.path.join(out, 'on-z%d-%s-f%d.png' % (z, FN[fc], fr + 1)))
            box = (580, 380, 1340, 780) if z == 1 else (200, 150, 1720, 1010); k = 2 if z == 1 else 1
            w, h = box[2] - box[0], box[3] - box[1]
            ca, cb = (im.crop(box).resize((w * k, h * k), Image.NEAREST) for im in (a, b))
            pair = Image.new('RGB', (w * k, h * k * 2 + 8), (255, 0, 255)); pair.paste(ca, (0, 0)); pair.paste(cb, (0, h * k + 8))
            pair.save(os.path.join(out, 'pair-z%d-%s-f%d.png' % (z, FN[fc], fr + 1)))


if __name__ == '__main__':
    main()
