"""A fight map headless (the maps seat, 12-03, after dev/solskaft-shot.py): a fight's floor as it opens, the canvas to dev/shots/map-<name>[-<tag>].png.
  python dev/maps-shot.py "<door's query>" [tag] [cx,cy] [zoom] [frames]
    the door's query as the page takes it: "fight=stair&lvl=3", or the class floor "npc=goblin&map=cavern&lvl=3", or THE WORLD's road field "field=woods" (&how=iso|across, &river, &way=pitroad, &fseed=);
    cx,cy: the square the camera looks at (else the fight's own); zoom: a zoom step, 0 the closest; frames: D.update() steps before the shot (60)
For a worktree that can't be served (dev/bench16.py's browser, the page beside deep16/index.html so its art resolves; removed after)."""
import base64, os, re, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE); import bench16; EDGE = bench16.browser()
q = sys.argv[1] if len(sys.argv) > 1 else 'fight=stair'
tag = sys.argv[2] if len(sys.argv) > 2 else ''
at = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] != '-' else ''   # ('-' for none: PowerShell drops an empty argument)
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
(function () { var h = /[?&]hscale=([0-9.]+)/.exec(%r); D.hscale = h && +h[1] > 0 ? +h[1] : 2; if (D.hscale !== 1 && D.iso.setWall) D.iso.setWall(Math.round(D.iso.WALL * D.hscale)); })(); // (the heights as the game draws them: js/main.js, 2 unless &hscale=)
if (/[?&]props=code\\b/.test(%r)) ['caveart', 'plants', 'waterart', 'openroad', 'innprops'].forEach(function (k) { if (D[k]) D[k].on = false; }); // (&props=code: the code's look, for a before)
var Q = %r, AT = %r, ZS = %r, NF = %d;
D.loadImages(D.spr.images(), function () {
  if (/[?&]wsswap\\b/.test(Q) && D.SHEETS.workedstone_p1) D.SHEETS.cavewall_p1 = Object.assign({}, D.SHEETS.workedstone_p1); // (&wsswap: the cave kit's walls and stubs from workedstone_p1, the same names -- the worked stone through the engine's own wall code; a map with ledges loses them)
  // &field=<terrain> (12-04, the field seat): THE WORLD's road field of that ground (js/world.js W.field, its art W.fieldArt) on the first road hex, the clock pinned -- the
  // grid's (W.deep, the gap 8), or &how=iso / &how=across the simple fight's; &river on a river's hex (its stream); &fseed=<n> the field's seed (1204); its foes &npc= as ever
  var fq = /[?&]field=([a-z]+)/.exec(Q);
  if (fq) {
    var Wf = D.world, WSf = Wf.make('?world&fresh&noenc'); D.scenes.length = 0; D.push(WSf); WSf.enter(); Wf.state().t = 300;
    var Mf = Wf.M(), e0f = Mf.hex[Object.keys(Mf.road).sort()[0]], hwf = /[?&]how=(iso|across)\\b/.exec(Q), fs = /[?&]fseed=(\\d+)/.exec(Q), rh = null;
    if (/[?&]river\\b/.test(Q)) Mf.paths.some(function (P) { if (P.kind === 'river' && P.hexes && P.hexes.length) { rh = P.hexes[0]; return true; } return false; });
    var wy = /[?&]way=([a-z]+)/.exec(Q), Pw = wy && Mf.pathById[wy[1]]; if (Pw) e0f = Mf.hex[Pw.hexes[Pw.hexes.length >> 1].join(',')] || e0f; // (&way=pitroad: a hex in the middle of that way, a wagons' road; the first road hex is the Castegut track's -- 12-21)
    var ef = { q: rh ? rh[0] : e0f.q, r: rh ? rh[1] : e0f.r, t: fq[1] };
    var of = hwf ? (D.simple.setView(hwf[1]), D.simple.fieldOpts()) : Wf.deep(Wf.lineup(['goblin', 'goblin', 'wolf', 'ogre'], 8));
    D.seed = fs ? +fs[1] | 0 : 1204; D.MAPS.fieldshot = Wf.field(ef, of); if (!/[?&]map=/.test(Q)) Q += '&map=fieldshot'; if (!/[?&]npc=/.test(Q)) Q += '&npc=goblin,goblin,wolf';
  }
  var fm = /[?&]fight=([a-z0-9]+)/.exec(Q), lq = /[?&]lvl=(\\d+)/.exec(Q), sq = /[?&]seed=(\\d+)/.exec(Q);
  D.seed = sq ? +sq[1] | 0 : 1203; // (the same fight the same way each shot: a before and an after line up)
  var B = fm ? new D.Battle({ ladder: true, fight: fm[1], level: lq ? +lq[1] : undefined }) : D.npcFight(Q, null);
  D.push(B);
  setTimeout(function () {
    for (var i = 0; i < NF; i++) { D.update(); if (B.req && B.req.entry) B.answer(true); } // (past the fight's card: the floor bare)
    if (/[?&]lit\\b/.test(Q)) { B.dark = false; if (B.fight) B.fight.dark = false; B.lightMap = null; } // (&lit: a dark map lit, so the look can be judged)
    if (ZS !== '' && D.ui && D.ui.zooms) { var Lz = D.ui.zooms(); D.iso.zoom = Lz[Math.min(+ZS, Lz.length - 1)]; }
    var look = function () { if (AT) { var c = AT.split(',').map(Number); D.iso.lookAt(c[0], c[1], 0); } };
    look(); D.draw();
    setTimeout(function () { look(); D.draw(); var p = document.createElement('pre'); p.textContent = 'SHOT ' + D.canvas.toDataURL('image/png'); document.body.appendChild(p);
      var bk = D.iso.map && D.iso.map.bake; if (bk && bk.canvas && bk.canvas.toDataURL) { var pb = document.createElement('pre'); pb.textContent = 'BAKE ' + bk.canvas.toDataURL('image/png'); document.body.appendChild(pb); } // (the baked floor whole, no UI)
      var m = D.iso.map, p2 = document.createElement('pre'); p2.textContent = 'DONE ' + (D.lastError || '') + ' map=' + (m && m.def && m.def.name) + ' ' + (m ? m.w + 'x' + m.h : '') + ' props=' + (m ? m.props.length : 0) + ' code pillars=' + (m ? m.props.filter(function (p) { return p.kind === 'pillar' && !p.caveName; }).map(function (p) { return p.sq.x + ',' + p.sq.y + (p.draw ? 'd' : '') + (/[?&]probe\\b/.test(Q) ? ' {' + Object.keys(p).join(',') + '} ' + String(p.draw || '').slice(0, 160) : ''); }).join(' ') : ''); document.body.appendChild(p2); }, 800);
  }, 3000);
});
</script>""" % (q, q, q, at, zs, frames)
page = os.path.join(ROOT, 'deep16', '_maps-shot-%d.html' % os.getpid())
open(page, 'w', encoding='utf-8').write('<!doctype html><html><head><meta charset="utf-8"></head><body>\n<canvas id="screen" width="480" height="270" tabindex="0"></canvas>\n' + '\n'.join(tags) + '\n' + test + '\n</body></html>')
prof = os.path.join(tempfile.gettempdir(), 'deep16-mapshot-%d' % os.getpid())
cmd = [EDGE, '--headless=new', '--disable-gpu', '--no-first-run', '--allow-file-access-from-files'] + bench16.EXTRA + ['--user-data-dir=' + prof,
       '--virtual-time-budget=15000', '--window-size=1300,800', '--dump-dom', 'file:///' + page.replace('\\', '/')]
try:
    dom = subprocess.run(cmd, capture_output=True, timeout=240).stdout.decode('utf-8', 'replace')
finally:
    os.remove(page)
    import shutil; shutil.rmtree(prof, ignore_errors=True)
os.makedirs(os.path.join(HERE, 'shots'), exist_ok=True)
name = re.sub(r'[^a-z0-9_]+', '-', q.lower()).strip('-')
for b in re.findall(r'SHOT data:image/png;base64,([A-Za-z0-9+/=]+)', dom):
    out = os.path.join(HERE, 'shots', 'map-%s%s.png' % (name, '-' + tag if tag else ''))
    open(out, 'wb').write(base64.b64decode(b)); print('wrote', out)
for b in re.findall(r'BAKE data:image/png;base64,([A-Za-z0-9+/=]+)', dom):
    out = os.path.join(HERE, 'shots', 'map-%s%s-floor.png' % (name, '-' + tag if tag else ''))
    open(out, 'wb').write(base64.b64decode(b)); print('wrote', out)
print(re.findall(r'<pre>((?:LOADERR|DONE)[^<]*)</pre>', dom))
