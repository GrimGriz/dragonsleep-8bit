"""Pyro's heels, looked at in his own fight (the Fresh cutter of 12-03, after dev/ripples-shot.py): deep16/?npc=ogre,ogre&vs=pyro&lvl=12 -- Griz's door for the twin strike
(*"looks like his heels disappear on the north facing, otherwise good"*, eyes-twinstrike-swings-1112j) -- built by the page's own D.npcFight, Pyro's unit turned to the facing
asked and held on a frame of a row, drawn by the fight's own draw (ui.js, the iso floor under him), the canvas cropped round him and kept at 4x.
  python dev/pyro-heels-shot.py [tag] [facing] [rows]       facing: S SW W NW N NE E SE (default N); rows: 'twinstrike,walk' (default), each frame of each
Writes dev/shots/pyro-heels-<tag>.png (one sheet, a row of frames a row name). Headless (dev/bench16.py's browser, the page beside deep16/index.html so its art resolves; removed after);
no download, no save -- nothing here reaches his pane or his saves."""
import base64, io, os, re, shutil, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE); import bench16; EDGE = bench16.browser()
tag = sys.argv[1] if len(sys.argv) > 1 else 'now'
face = (sys.argv[2] if len(sys.argv) > 2 else 'N').upper()
rows = (sys.argv[3] if len(sys.argv) > 3 else 'twinstrike,walk').split(',')
FACINGS = ['S', 'SW', 'W', 'NW', 'N', 'NE', 'E', 'SE']
html = open(os.path.join(ROOT, 'deep16', 'index.html'), encoding='utf-8').read()
tags = []
for m in re.finditer(r'<script(?: src="([^"]+)")?>(.*?)</script>', html, re.S):
    src, body = m.group(1), m.group(2)
    if src:
        src = src.split('?')[0]
        if src.endswith('js/main.js') or src.endswith('data/world-near.js'): continue
        tags.append('<script src="%s"></script>' % src)
    else:
        tags.append('<script>%s</script>' % body)
test = """<script>
window.onerror = function (m, s, l) { var p = document.createElement('pre'); p.textContent = 'LOADERR ' + m + ' @ ' + s + ':' + l; document.body.appendChild(p); };
var D = window.D16; D.initCanvas(); if (D.audio) D.audio.musicVol = 0;
var Q = '?npc=ogre,ogre&vs=pyro&lvl=12', FACE = %d, ROWS = %s;
D.loadImages(D.spr.images(), function () {
  D.seed = 1113; D.push(D.npcFight(Q, D.npcRecord(Q)));
  var B = D.top(), P = null;
  B.units.forEach(function (u) { if (u.sheet === 'pyro_p2') P = u; });
  if (D.spr.ensure) D.spr.ensure(['pyro_p2'].concat(B.units.map(function (u) { return u.sheet; })));
  setTimeout(function () {
    var out = function (s) { var p = document.createElement('pre'); p.textContent = s; document.body.appendChild(p); };
    try {
      if (!P) throw new Error('no pyro_p2 unit among ' + B.units.map(function (u) { return u.name + ':' + u.sheet; }).join(','));
      for (var i = 0; i < 400; i++) { D.update(); if (B.req && B.req.entry) B.answer(); }
      D.draw(); out('FULL ' + D.canvas.toDataURL('image/png') + ' req=' + JSON.stringify(B.req && Object.keys(B.req)) + ' t=' + B.t + ' phase=' + (B.phase || B.state || ''));
      B.focus(P); for (var j = 0; j < 40; j++) D.update();
      var UI = D.ui || window.UI || D.UI;
      ROWS.forEach(function (row) {
        var a = D.spr.anim(P.sheet, row); if (!a) { out('NOROW ' + row); return; }
        for (var k = 0; k < a.frames; k++) {
          P.facing = FACE; P.anim = row; P.animT = B.t - Math.floor(k * 60 / a.fps) - 1;
          D.draw();
          var s = UI.unitPos(B, P), K = D.canvas.width / D.W, W = Math.round(96 * K), H = Math.round(128 * K), cx = Math.round(s.x * K) - W / 2, cy = Math.round(s.y * K) - Math.round(108 * K);   // (the canvas is drawn K times the game's pixels)
          var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'); x.drawImage(D.canvas, cx, cy, W, H, 0, 0, W, H);
          out('SHOT ' + row + ' ' + k + ' ' + c.toDataURL('image/png'));
        }
      });
      out('DONE pos=' + JSON.stringify(UI.unitPos(B, P)) + ' units=' + B.units.map(function (u) { return u.name; }).join(','));
    } catch (e) { out('LOADERR ' + String(e && e.stack || e)); }
  }, 2500);
});
</script>""" % (FACINGS.index(face), repr(rows))
page = os.path.join(ROOT, 'deep16', '_pyro-heels-shot-%d.html' % os.getpid())
open(page, 'w', encoding='utf-8').write('<!doctype html><html><head><meta charset="utf-8"></head><body>\n<canvas id="screen" width="480" height="270" tabindex="0"></canvas>\n' + '\n'.join(tags) + '\n' + test + '\n</body></html>\n')
prof = os.path.join(tempfile.gettempdir(), 'deep16-pyroheels-%d' % os.getpid())
cmd = [EDGE, '--headless=new', '--disable-gpu', '--no-first-run', '--allow-file-access-from-files'] + bench16.EXTRA + ['--user-data-dir=' + prof,
       '--virtual-time-budget=20000', '--window-size=1300,800', '--dump-dom', 'file:///' + page.replace('\\', '/')]
try:
    dom = subprocess.run(cmd, capture_output=True, timeout=300).stdout.decode('utf-8', 'replace')
finally:
    os.remove(page); shutil.rmtree(prof, ignore_errors=True)
for m_ in re.findall(r'(LOADERR[^<]*|NOROW [a-z]+|DONE [^<]*)', dom): print(m_[:300])
full = re.findall(r'FULL data:image/png;base64,([A-Za-z0-9+/=]+)', dom)
if full:
    from PIL import Image as _I
    os.makedirs(os.path.join(HERE, 'shots'), exist_ok=True)
    _I.open(io.BytesIO(base64.b64decode(full[0]))).save(os.path.join(HERE, 'shots', 'pyro-heels-%s-full.png' % tag))
got = re.findall(r'SHOT ([a-z]+) (\d+) data:image/png;base64,([A-Za-z0-9+/=]+)', dom)
from PIL import Image, ImageDraw
by = {}
for row, k, b in got: by.setdefault(row, []).append((int(k), Image.open(io.BytesIO(base64.b64decode(b))).convert('RGB')))
S = 3; tiles = []     # (the crops come at the canvas's own size, two canvas pixels a game pixel: 3x of that is 6x the game's)
for row in rows:
    fr = [im.crop((0, int(im.height * 0.5), im.width, int(im.height * 0.97))).resize((im.width * S, int(im.height * 0.47) * S), Image.NEAREST) for _, im in sorted(by.get(row, []))]   # (his legs and feet)
    if fr: tiles.append((row, fr))
if not tiles: raise SystemExit('no shots')
W = max(sum(f.width + 4 for f in fr) for _, fr in tiles); H = sum(fr[0].height + 14 for _, fr in tiles)
sheet = Image.new('RGB', (W, H), (20, 18, 24)); d = ImageDraw.Draw(sheet); y = 0
for row, fr in tiles:
    d.text((2, y), '%s %s (%s)' % (row, face, tag), fill=(255, 255, 255)); x = 0
    for f in fr: sheet.paste(f, (x, y + 14)); x += f.width + 4
    y += fr[0].height + 14
os.makedirs(os.path.join(HERE, 'shots'), exist_ok=True)
out = os.path.join(HERE, 'shots', 'pyro-heels-%s.png' % tag); sheet.save(out); print('shots:', out, sheet.size)
