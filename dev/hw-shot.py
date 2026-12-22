"""A roam floor headless (the lamp-bay seat, 12-10, after dev/solskaft-shot.py): a floor as the walk opens it, the canvas to dev/shots/hw-<tag>.png.
  python dev/hw-shot.py "<roam's query>" <tag> [cx,cy] [zoom] [frames]
    the roam's query as js/roam.js R.make takes it: "roam=hw_lamp1&at=21,14&face=0,-1&hour=17" (add &flags=a,b for a story state: the script sets them on the floor's own flags and lays it again);
    cx,cy: the square the camera looks at (else the party's); zoom: a zoom step, 0 the closest; frames: D.update() steps before the shot (60)
For a worktree that can't be served (dev/bench16.py's browser, the page beside deep16/index.html so its art resolves; removed after)."""
import base64, os, re, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE); import bench16; EDGE = bench16.browser()
q = sys.argv[1] if len(sys.argv) > 1 else 'roam=hw_lamp1&at=21,14&face=0,-1&hour=17'
tag = sys.argv[2] if len(sys.argv) > 2 else 'lamp1'
at = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] != '-' else ''
zs = sys.argv[4] if len(sys.argv) > 4 and sys.argv[4] != '-' else ''
frames = int(sys.argv[5]) if len(sys.argv) > 5 else 60
q = '?' + q.lstrip('?')
html = open(os.path.join(ROOT, 'deep16', 'index.html'), encoding='utf-8').read()
tags = []
for m in re.finditer(r'<script(?: src="([^"]+)")?>(.*?)</script>', html, re.S):
    src, body = m.group(1), m.group(2)
    if src:
        src = src.split('?')[0]
        if src.endswith('js/main.js'): continue
        tags.append('<script src="%s"></script>' % src)
    else:
        tags.append('<script>%s</script>' % body)
test = """<script>
window.onerror = function (m, s, l) { var p = document.createElement('pre'); p.textContent = 'LOADERR ' + m + ' @ ' + s + ':' + l; document.body.appendChild(p); };
var D = window.D16; D.initCanvas(); if (D.audio) D.audio.musicVol = 0;
(function () { D.hscale = 2; if (D.iso.setWall) D.iso.setWall(Math.round(D.iso.WALL * D.hscale)); })(); // (the heights as the game draws them: js/main.js)
var Q = %r, AT = %r, ZS = %r, NF = %d, LAZY = %d, JS = %r;
(LAZY ? function (l, cb) { cb(); } : D.loadImages)(LAZY ? null : D.spr.images(), function () { // (HW_LAZY=1: nothing loaded ahead, the sheets asked for as the game asks)
  var mem = {}; D.store.get = function (k) { return mem[k] ? JSON.parse(mem[k]) : null; }; D.store.set = function (k, v) { mem[k] = JSON.stringify(v); return true; }; D.music = function () { };
  var B = D.roam.make(Q); D.scenes.length = 0; D.push(B); D.battle = B;
  setTimeout(function () {
    for (var i = 0; i < NF; i++) D.update();
    if (B.cardT != null) B.cardT = 0; if (B.cards) B.cards.length = 0; // (the hello card off the floor)
    if (ZS !== '' && D.ui && D.ui.zooms) { var Lz = D.ui.zooms(); D.iso.zoom = Lz[Math.min(+ZS, Lz.length - 1)]; }
    var look = function () { if (AT) { var c = AT.split(',').map(Number); D.iso.lookAt(c[0], c[1], 0); } };
    try { (new Function('B', 'D', JS))(B, D); } catch (eJ) { D.lastError = eJ; } // (HW_JS: a line run on the floor before the shot, 12-22)
    look(); D.draw();
    setTimeout(function () { for (var i = 0; i < 4; i++) D.update(); look(); D.draw(); var p = document.createElement('pre'); p.textContent = 'SHOT ' + D.canvas.toDataURL('image/png'); document.body.appendChild(p);
      var p2 = document.createElement('pre'); p2.textContent = 'DONE ' + (D.lastError || '') + ' props=' + (B.map && B.map.props ? B.map.props.length : -1) + ' fell=' + JSON.stringify((D.highway && D.highway.rockFell) || {}) + ' laid=' + ((D.highway && D.highway.rockLaid) || 0); document.body.appendChild(p2); }, 900);
  }, LAZY ? 6000 : 2500);
});
</script>""" % (q, at, zs, frames, 1 if os.environ.get('HW_LAZY') else 0, os.environ.get('HW_JS', ''))
page = os.path.join(ROOT, 'deep16', '_hw-shot-%d.html' % os.getpid())
open(page, 'w', encoding='utf-8').write('<!doctype html><html><head><meta charset="utf-8"></head><body>\n<canvas id="screen" width="480" height="270" tabindex="0"></canvas>\n' + '\n'.join(tags) + '\n' + test + '\n</body></html>')
prof = os.path.join(tempfile.gettempdir(), 'deep16-hwshot-%d' % os.getpid())
cmd = [EDGE, '--headless=new', '--disable-gpu', '--no-first-run', '--allow-file-access-from-files', '--user-data-dir=' + prof,
       '--virtual-time-budget=14000', '--window-size=1300,800', '--dump-dom', 'file:///' + page.replace('\\', '/')]
try:
    dom = subprocess.run(cmd, capture_output=True, timeout=180).stdout.decode('utf-8', 'replace')
finally:
    os.remove(page)
    import shutil; shutil.rmtree(prof, ignore_errors=True)
os.makedirs(os.path.join(HERE, 'shots'), exist_ok=True)
for b in re.findall(r'SHOT data:image/png;base64,([A-Za-z0-9+/=]+)', dom):
    out = os.path.join(HERE, 'shots', 'hw-%s.png' % tag)
    open(out, 'wb').write(base64.b64decode(b)); print('wrote', out)
print(re.findall(r'<pre>((?:LOADERR|DONE)[^<]*)', dom))
