/* DEEP16 -- THE GENERAL'S CUT, off leg three of the king's road (2026-12-22, the lanes desk): the grimlocks' passage and their ropes, the bridge over the clacker colony, the
   screen room, General Grimlock Grim's fight, his Grimoire and the eighth egg. The story build lane's item M. His words:
     10-18, the pour: "Somewhere after the first lamp will be a cavernous passage opening on the south side ... near the opening, random encounters with grimlocks increases.
       This cavern leads to an upward shaft (would grimlocks use ropes?) that leads to a cavern crossing over the top of the clacker colony on a bridge. On the other side of
       that bridge, the players encounter General Grizwald Grimlock when they're paralyzed and entranced by a giant screen that snapped on when they stepped too far into the
       room. Big monologue ... Beholda comes out of the screen and a bunch of grimlocks join the fight. Easter Egg and the General's Grimoire which includes tiny hut as well
       as Garland's and Standard Searing Scourge"
     12-22: "Leg three"; how it ends (Beholda down, the screen goes dark; the General down, the grimlocks left run), "1 - that sounds good, think we need to up his level or HP
       tho"; talking him down, "2 - no"; the egg an eighth, white, under the box, Even Broken Clocks, "3 - agreed".
   Settled before: the trance a cutscene, no save, no turn (the story review 7.3.4); Pyro not along (7.4); the clackers a sight, never a fight (10-01).
   Leg three's first floor opens on it since 12-23 (js/highway3.js, at GC.MOUTH); the doors still are
     deep16/?grimshow&beat=cut | bridge | room      a NEW GAME's four at level 7 at the passage's mouth, on the bridge, at the screen room's edge
   The floors are the highway's own kind (js/highway.js HW.ROWS and its tables), laid by its code. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, M = D.mines, HW = D.highway, GG = D.general, R = D.roam, G = D.grid;
  if (!HW || !M || !GG || !R) return;
  var GC = D.generalCut = {};
  GC.CUT = 'hw_grimcut'; GC.BRIDGE = 'hw_grimbridge';
  GC.FLAG = 'generalDone'; GC.SEEN = 'generalScreen'; GC.BOOK = 'grimoireFound';
  GC.MOUTH = { key: GC.CUT, at: [12, 32], face: [0, -1] };
  var L = GC.LINES = { // (the seat's drafts, RULED 09-24 the drafts stand: invented.json general-cut-1222)
    arriveCut: 'No dwarf cut this. A cavern\'s throat runs off the king\'s road, the floor of it worn smooth by a great many bare feet, all going the one way.',
    helloCut: 'The passage runs north, bending, toward a shaft. South is the king\'s road.', helloBridge: 'The bridge runs north over the drop, to a room past it. The ropes down are at the south end.',
    exitCut: '{g}A way out: only off the south end, back to the king\'s road, when one of you can reach it this turn (the pale squares). One of you out takes the party with them.{/}',
    exitBridge: '{g}A way out: only back over the bridge, past the ropes at the south end, when one of you can reach it this turn (the pale squares). One of you out takes the party with them.{/}',
    out: '{c}Beholda{/} steps down out of the screen, and all along the walls the stone gets up and is grimlocks.',
    back: 'Behind you the passage opens on the king\'s road.',
    scraps: 'Cold bones, cracked small, and a child\'s sling of plaited hide. Whoever stopped here did not stop long.',
    ropes: 'A shaft, straight up into the dark. Ropes hang down it, a dozen of them, hide and gut plaited thick as a wrist and knotted every foot. Some of the knots are set close, for short arms.',
    up: 'Hand over hand up the grimlocks\' ropes, knot by knot, until the dark above has a floor.',
    down: 'Down the ropes again, knot by knot, to the passage.',
    arriveBridge: 'The ropes come up through the floor of a cavern. Ahead a bridge of lashed poles and old stone goes out over nothing, and from under it comes a sound like a hundred hammers, none of them in time.',
    clackers: 'Below the bridge, in a grey-green glow, big hooked shapes move over the rock and strike their hooks together. They are talking. None of them looks up.',
    screenDark: 'The great screen stands dark against the wall.',
    book: 'A fat, water-stained book, its strap worn by one hand. THE GENERAL\'S GRIMOIRE. Three workings in it are written out whole, and not one has ever been cast from.',
    room: 'The ropes, the bridge, the room: all quiet now. Whoever was left went on west.'
  };

  // ---------------------------------------------------------------- THE FLOORS, painted by rule (a seeded edge, so the rows are the same every load)
  function noise(x, y) { var s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); }
  function paint(w, h, open) { var rows = []; for (var y = 0; y < h; y++) { var r = ''; for (var x = 0; x < w; x++) r += open(x, y) || '#'; rows.push(r); } return rows; }
  // the passage (24 x 35): the mouth at its south end, a bend, and the shaft's foot at its north
  GC.SHAFT = [11, 4];
  HW.ROWS[GC.CUT] = paint(24, 35, function (x, y) {
    var c = 12 + 4 * Math.sin((34 - y) / 6.2), half = 3 + (noise(3, y) > 0.55 ? 1 : 0);
    if (y >= 32) { c = 12; half = 2; }
    if (y < 2) return null;
    if (y <= 8) { c = 11; half = y < 3 ? 3 : 5; }
    if (Math.abs(x - c) > half) return null;
    return y > 9 && y < 31 && Math.abs(x - c) > 1.5 && noise(x, y) > 0.9 ? (noise(y, x) > 0.5 ? 'P' : 'r') : '.';
  });
  // the bridge and the room (34 x 48): the landing y 38-47 with the ropes' head, the bridge x 15-18 y 20-37 over the colony, the room y 3-19 with the screen on its north wall
  GC.ROOM = [6, 3, 22, 16]; GC.SPAN = [15, 20, 4, 18];
  GC.SCREEN = [14, 3, 6];                      // (the great screen: its west square, the row it stands on, its width)
  GC.LINE = [6, 12, 22, 1];                    // ("when they stepped too far into the room")
  GC.HEAD = [16, 44];                          // (the ropes' head)
  GC.EXIT = [[7, 4], [7, 5]];                  // (the tunnel the grimlocks run for)
  function inRoom(x, y) { var c = 16.5, half = y < 5 ? 10 : y > 16 ? 8 - (y - 16) * 1.5 : 10.5; return y >= 3 && y <= 19 && Math.abs(x - c) <= Math.max(half, 2); }
  function inPit(x, y) { var dy = (y - 28.5) / 9.5, dx = (x - 16.5) / 14; return y >= 20 && y <= 37 && dx * dx + dy * dy <= 1.02; }
  function onSpan(x, y) { return x >= 15 && x <= 18 && y >= 20 && y <= 37; }
  HW.ROWS[GC.BRIDGE] = paint(34, 48, function (x, y) {
    if (onSpan(x, y)) return '.';
    if (inPit(x, y)) return '.';
    if (inRoom(x, y)) return (x === 9 || x === 24) && (y === 8 || y === 14) ? 'P' : y > 12 && (x < 10 || x > 23) && noise(x, y) > 0.82 ? 'r' : '.';
    if (y >= 38 && y <= 47 && Math.abs(x - 16.5) <= (y > 45 ? 2 : y > 43 ? 4 : 6)) return y < 44 && Math.abs(x - 16.5) > 4 && noise(x, y) > 0.8 ? 'r' : '.';
    return null;
  });
  HW.HEIGHTS[GC.BRIDGE] = HW.ROWS[GC.BRIDGE].map(function (r, y) { return r.split('').map(function (c, x) { return inPit(x, y) && !onSpan(x, y) ? '0' : '8'; }).join(''); });
  GC.pitAt = function (x, y) { return inPit(x, y) && !onSpan(x, y); };

  HW.HELLOS = HW.HELLOS || {}; HW.EXITS_LINES = HW.EXITS_LINES || {};
  HW.HELLOS[GC.CUT] = L.helloCut; HW.HELLOS[GC.BRIDGE] = L.helloBridge; HW.EXITS_LINES[GC.CUT] = L.exitCut; HW.EXITS_LINES[GC.BRIDGE] = L.exitBridge;
  // random fights near the mouth: "near the opening, random encounters with grimlocks increases" -- a zone of its own (content/encounters.json grimcut); none on the bridge
  HW.ZONE[GC.CUT] = 'grimcut';
  HW.ARRIVE[GC.CUT] = L.arriveCut; HW.ARRIVE[GC.BRIDGE] = L.arriveBridge; HW.NORTH[GC.CUT] = L.back; HW.NORTH[GC.BRIDGE] = L.back;
  var floorOf = function (key, sub, gates) { return { src: key, own: true, map: HW.map(key), door: key, place: 'The General\'s Cut', sub: sub, save: false, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: function () { return 'dark'; }, phaseLine: function () { return ''; }, gates: gates }; };
  M.FLOORS[GC.CUT] = floorOf(GC.CUT, 'the grimlocks\' passage', { south: [12, 32, [0, -1]], shaft: [GC.SHAFT[0], GC.SHAFT[1] + 1, [0, 1]] });
  M.FLOORS[GC.BRIDGE] = floorOf(GC.BRIDGE, 'the bridge over the clackers', { ropes: [GC.HEAD[0], GC.HEAD[1] - 1, [0, -1]] });

  HW.MAPX[GC.CUT] = function (cx) {
    cx.trig.push({ id: 'grimRopes', rect: [GC.SHAFT[0], GC.SHAFT[1], 1, 1], on: 'use', script: 'hw2:grimropes', n: 1 });
    cx.trig.push({ id: 'grimScraps', rect: [6, 18, 12, 1], on: 'step', script: 'hw:sign', text: L.scraps, once: true });
  };
  HW.MAPX[GC.BRIDGE] = function (cx) {
    var f = cx.flags;
    cx.trig.push({ id: 'grimRopesDown', rect: [GC.HEAD[0], GC.HEAD[1], 1, 1], on: 'use', script: 'hw2:grimropes', n: 0 });
    cx.trig.push({ id: 'grimClackers', rect: [15, 35, 4, 1], on: 'step', script: 'hw:sign', text: L.clackers, once: true });
    cx.trig.push({ id: 'grimScreen', rect: GC.LINE.slice(), on: 'step', script: 'hw2:grimscreen', cond: '!flag:' + GC.FLAG });
    if (f[GC.FLAG]) cx.trig.push({ id: 'grimDark', rect: [GC.SCREEN[0], GC.SCREEN[1], GC.SCREEN[2], 1], on: 'use', script: 'hw:sign', text: L.screenDark });
    cx.lights.push({ id: 'clackerglow1', kind: 'map', x: 8, y: 29, bright: 10, dim: 30, color: 'moss' }, { id: 'clackerglow2', kind: 'map', x: 25, y: 28, bright: 10, dim: 30, color: 'moss' }); // (the colony's fungus, up through the bridge)
  };
  HW.FLOORX[GC.CUT] = function (def) { def.hud = 'The General\'s Cut'; def.grimRopes = GC.SHAFT.slice(); };
  HW.FLOORX[GC.BRIDGE] = function (def, flags) { def.hud = 'The General\'s Cut'; def.grimRopes = GC.HEAD.slice(); def.grimPit = true; def.grimScreen = GC.SCREEN.slice(); def.exitName = 'into the tunnel, west'; };
  HW.WHEREX[GC.CUT] = function (t) { return t.y <= 8 ? 'the foot of the shaft' : 'the grimlocks\' passage'; };
  HW.WHEREX[GC.BRIDGE] = function (t) { return t.y >= 38 ? 'the head of the ropes' : t.y >= 20 ? 'the bridge over the clackers' : 'the screen room'; };
  if (R.USE_NAME) { R.USE_NAME.grimRopes = 'the grimlocks\' ropes'; R.USE_NAME.grimRopesDown = 'the ropes down'; R.USE_NAME.grimDark = 'the great screen'; }

  // ---------------------------------------------------------------- WHAT STANDS ON THEM: the ropes, the colony under the bridge, the great screen (effects, drawn by the engine)
  // THE GREAT SCREEN'S PANES (12-23, Griz: "unless we break into components is one bonus?", then "Yes to breakable panes"): three of them side by side, two squares of wall each, a thing of
  // the foes' to be struck -- AC 13, 5 HP (the SRD's glass, and its Large fragile object: one good blow; at 15 the four lost more by going for them -- dev/grim-probe.py), nothing to it but blows, and Shatter. Each whole adds screenStep to the save against
  // Beholda's Big Screen (js/mpmon.js MP.screenDC); one broken is dark; they go dark with her
  GC.PANE = { n: 3, ac: 13, hp: 5 };
  GC.panesUp = function (B) {
    var y0 = GC.SCREEN[1] - ((B.map && B.map.def && B.map.def.grimY) || 0);
    for (var i = 0; i < GC.PANE.n; i++) B.units.push({ id: 'pane' + i, pane: i, name: ['the left pane', 'the middle pane', 'the right pane'][i], kind: 'object', object: true, screenPane: true, spellProof: true, side: 'foe', x: GC.SCREEN[0] + i * 2 + (i ? 1 : 0), y: y0, size: 1,
      hp: GC.PANE.hp, maxhp: GC.PANE.hp, ac: GC.PANE.ac, baseAC: GC.PANE.ac, threshold: 0, immune: ['poison', 'psychic'], condImmune: { all: true }, abil: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, saves: {}, conds: {}, attacks: {}, speed: 0, init: 0, initRoll: -99, lvl: 1, prof: 0, sheet: null, facing: 0 });
    G.setup(G.map, B.units); B.cache = null;
  };
  GC.panes = function (B) { return (B.units || []).filter(function (u) { return u.screenPane && !u.dead && u.hp > 0; }); };
  GC.paneDown = function (B, u) { var n = GC.panes(B).length; D.sfx('crit'); B.card(['{c}' + u.name.charAt(0).toUpperCase() + u.name.slice(1) + ' of the great screen bursts and goes dark.{/}  {g}(' + (n ? 'Beholda\'s pull is weaker: ' + n + ' left' : 'none left: her pull is her own') + '){/}'], 320); };
  // what breaking one is worth to the AI's four: the blow's share of it, by the turns her screens would take -- nothing once she is down
  GC.PANEWORTH = 12;
  GC.paneWorth = function (dmg, w) { var B = D.battle, up = B && B.units.some(function (u) { return u.kind === 'generalbeholda' && !u.dead && u.hp > 0; }); return up ? GC.PANEWORTH * Math.min(dmg, w.hp) / w.maxhp : 0; };
  GC.lit = function (B) { return !!(B && B.grimLit); };
  function at(x, y, z) { var c = D.iso.center(x, y, z || 0); return D.iso.toScreen(c.x, c.y); }
  GC.drawScreen = function (ctx, gz, n) { // (n: the one square's strip of it, so each is painted with its own square's wall)
    // (a tall dark pane on the north wall; lit, a violet field with her spiral turning in it)
    var S = GC.SCREEN, B = D.battle, a = at(S[0] - 0.5, S[1] - 0.5, gz), b = at(S[0] + S[2] - 0.5, S[1] - 0.5, gz), h = 74, on = GC.lit(B), t = (B && B.t) || 0;
    var quad = function (i0, i1, j0, j1) { var X = function (i) { return a.x + (b.x - a.x) * i; }, Y = function (i, j) { return a.y + (b.y - a.y) * i - 4 - h * j; }; ctx.beginPath(); ctx.moveTo(X(i0), Y(i0, j0)); ctx.lineTo(X(i1), Y(i1, j0)); ctx.lineTo(X(i1), Y(i1, j1)); ctx.lineTo(X(i0), Y(i0, j1)); ctx.closePath(); };
    ctx.save(); quad(n / S[2] - 0.004, (n + 1) / S[2] + 0.004, -0.1, 1.1); ctx.clip();
    ctx.fillStyle = '#2a2630'; quad(0, 1, 0, 1); ctx.fill();
    var ps = B ? B.units.filter(function (u) { return u.screenPane; }) : [], pane = ps[Math.floor(n / (S[2] / GC.PANE.n))], broken = !!pane && (pane.dead || pane.hp <= 0);
    if (broken) on = false;
    ctx.fillStyle = on ? '#4a2c78' : '#08080d'; quad(0.03, 0.97, 0.06, 0.94); ctx.fill();
    if (broken) { // (the cracks, run out from where it was struck)
      var c0 = (Math.floor(n / 2) * 2 + 1) / S[2]; ctx.strokeStyle = '#4a4658'; ctx.lineWidth = 1;
      [[-0.15, 0.9], [-0.13, 0.3], [-0.05, 0.08], [0.06, 0.93], [0.14, 0.62], [0.12, 0.12]].forEach(function (q) { ctx.beginPath(); ctx.moveTo(a.x + (b.x - a.x) * c0, a.y + (b.y - a.y) * c0 - 4 - h * 0.5); ctx.lineTo(a.x + (b.x - a.x) * (c0 + q[0]), a.y + (b.y - a.y) * (c0 + q[0]) - 4 - h * q[1]); ctx.stroke(); });
    }
    if (on) {
      quad(0.03, 0.97, 0.06, 0.94); ctx.clip();
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - 4 - h / 2, dx = (b.x - a.x) / 2, dy = (b.y - a.y) / 2;
      for (var k = 0; k < 150; k++) { // (the spiral, sheared to the wall's own slope)
        var g = k / 150, an = g * 19 - t / 9, rr = g * 0.95, u = Math.cos(an) * rr, v = Math.sin(an) * rr;
        ctx.fillStyle = k % 3 ? '#e8dcf8' : '#b48cf0'; ctx.fillRect(Math.round(mx + dx * u), Math.round(my + dy * u + h * 0.46 * v), 2, 2);
      }
      if (n % 2 === 0 && n) { ctx.fillStyle = '#2a2630'; quad(n / S[2] - 0.006, n / S[2] + 0.006, 0, 1); ctx.fill(); } // (the frame between two panes)
      ctx.fillStyle = 'rgba(255,255,255,' + (0.05 + 0.04 * Math.sin(t / 3)).toFixed(3) + ')'; quad(0.03, 0.97, 0.06, 0.94); ctx.fill();
    }
    ctx.restore();
  };
  GC.CLACKERS = [[7, 25, 'SE'], [10, 32, 'NE'], [23, 24, 'SW'], [26, 30, 'NW'], [22, 34, 'S']];
  var iso = D.iso;
  if (iso && iso.load) {
    var load0 = iso.load;
    iso.load = function (def) {
      var ga0 = def && def.grimPit && def.groundArt;
      if (ga0) def.groundArt = function (x, y) { var t = ga0.apply(this, arguments); return GC.pitAt(x, y) && HW.deepTile ? HW.deepTile(t, 0.4) : t; };
      var m = load0.apply(this, arguments);
      if (!m || !m.at || !def || (!def.grimPit && !def.grimRopes)) return m;
      if (def.grimPit) for (var y = 0; y < def.rows.length; y++) for (var x = 0; x < def.rows[y].length; x++) if (GC.pitAt(x, y)) { var s = m.at(x, y); if (s) { s.walk = false; s.chasm = true; s.stands = 'the clackers\' cavern, far below'; } }
      if (!m.props) return m;
      if (def.grimRopes) { var q = def.grimRopes, sq = m.at(q[0], q[1]); if (sq) m.props.push({ kind: 'grimropes', sq: sq, depth: q[0] + q[1] - 0.4, gz: sq.gz, draw: function (ctx) {
        var a = at(q[0], q[1], sq.gz); [-7, -2, 4, 9].forEach(function (dx, i) { for (var k = 0; k < 150; k++) { ctx.globalAlpha = Math.min(1, 2 - k / 75); var rx = Math.round(a.x + dx * 1.5 + Math.sin(k / 23 + i * 2)), ry = Math.round(a.y - k + (i % 2) * 4), kn = k % 11 < 3; ctx.fillStyle = '#2c2018'; ctx.fillRect(rx - 1, ry, kn ? 5 : 4, 1); ctx.fillStyle = kn ? '#c8a878' : k % 3 ? '#8c6c44' : '#74583a'; ctx.fillRect(rx, ry, kn ? 3 : 2, 1); } ctx.globalAlpha = 1; });
      } }); }
      if (def.grimPit) GC.CLACKERS.forEach(function (c, i) { var s2 = m.at(c[0], c[1]); if (!s2) return; m.props.push({ kind: 'grimclacker', sq: s2, depth: c[0] + c[1] + 0.2, gz: s2.gz, draw: function (ctx) {
        var a = at(c[0], c[1], s2.gz), t = (D.battle && D.battle.t) || 0; ctx.save(); ctx.globalAlpha = 0.6; D.spr.draw(ctx, 'clacker_p2', 'idle', i % 8, t + i * 23, a.x, a.y, {}); ctx.restore();
      } }); });
      if (def.grimScreen) { var g = def.grimScreen; for (var i3 = 0; i3 < g[2]; i3++) (function (n) { var s3 = m.at(g[0] + n, g[1]); if (s3) m.props.push({ kind: 'grimscreen', sq: s3, depth: g[0] + n + g[1] - 0.6, gz: s3.gz, draw: function (ctx) { GC.drawScreen(ctx, s3.gz, n); } }); })(i3); }
      return m;
    };
  }
  GC.screen = function (B, on) { // (her light in the room while it is on)
    B.grimLit = !!on; B.lights = (B.lights || []).filter(function (l) { return l.id !== 'grimscreen'; });
    if (on) B.lights.push({ id: 'grimscreen', kind: 'map', x: GC.SCREEN[0] + 2, y: GC.SCREEN[1] + 1, bright: 40, dim: 40, color: 'violet' });
    B.cache = null;
  };

  // ---------------------------------------------------------------- THE FIGHT
  // Eight grimlocks (SRD, CR 1/4) before him; Beholda at 7 out of the screen, a foe beside him (RULED 11-11); he starts at the back by the screen, his grimlocks between
  GC.FOES = [['generalgrim', 17, 4], ['generalbeholda', 16, 5], ['grimlock', 12, 8], ['grimlock', 14, 7], ['grimlock', 19, 7], ['grimlock', 21, 8], ['grimlock', 8, 10], ['grimlock', 25, 10], ['grimlock', 10, 6], ['grimlock', 23, 6]];
  GC.MINGAP = 2;
  // HOW THE GENERAL FIGHTS (12-23, Griz: "Garlands and back to beholda after bite attack, heals from Garlands necro hand"): claw, claw, bite; then, his second action, Deathhand's
  // Searing Scourge round him when it catches one of theirs and none of his own; then back to Beholda with the walk he has left, whatever blow it draws
  GC.RAGE = true; GC.GARLAND = true; GC.BACK = true; GC.HEAL = 'full';
  if (D.FOES.generalgrim) D.FOES.generalgrim.legendary = { n: 1, acts: [{ name: 'Garland\'s Scourge', cost: 1, scourge: 4 }] }; // (one a round, at the end of another's turn: js/traits.js)
  var TX = D.tactics, FX = D.fx;
  GC.scourgeSlot = function (u) { var s = u.slots || []; return s[3] > 0 ? 4 : s[2] > 1 ? 3 : s[1] > 0 ? 2 : 0; }; // (the biggest, one 3rd kept for a Counterspell)
  if (TX) {
    TX.ACTIONS.push(function (B, u) {
      if (!GC.GARLAND || u.kind !== 'generalgrim' || !u.turn.twoDone || u.turn.noSpell || !u.turn.action || u.turn.attacksLeft) return null;
      var n = GC.scourgeSlot(u), by = B.units.filter(function (w) { return w !== u && G.standing(w) && !w.object && G.dist(u, w) <= 5; });
      if (!n || !by.some(function (w) { return G.hostile(u, w); }) || by.some(function (w) { return !G.hostile(u, w); })) return null;
      return { kind: 'spell', why: 'GARLAND\'S SCOURGE (' + by.length + ')', score: 1000, go: function* () { yield* D.magic.cast(B, u, 'deathhandsscourge', n, u); } };
    });
    TX.AFTER.push(function* (B, u) {
      if (!GC.BACK || u.kind !== 'generalgrim' || !(u.turn.move > 0) || u.conds.restrained || u.conds.grappled) return;
      var b = B.units.filter(function (w) { return w.kind === 'generalbeholda' && w.side === u.side && G.standing(w); })[0]; if (!b || G.dist(u, b) <= 5) return;
      var rm = G.reach(u, u.turn.move), d0 = G.dist(u, b), best = null;
      Object.keys(rm).forEach(function (k) { var e = rm[k], d = G.dist(u, b, e.x, e.y); if (e.stand && d < d0 && (!best || d < best.d || (d === best.d && e.cost < best.e.cost))) best = { e: e, d: d }; });
      if (best) yield* D.ai.walkTo(B, u, best.e);
    });
  }
  GC.watch = function (B) { // (how it ends: Beholda down, the screen goes dark, RULED 12-22; the General down, the grimlocks left rage, RULED 12-23 in place of 12-22's run -- GC.RAGE false is the run, for dev/grim-probe.py)
    var S = B.grimFight; if (!S) return;
    var of = function (k) { return B.units.filter(function (u) { return u.side === 'foe' && u.kind === k && !u.summon; }); }, down = function (l) { return l.length && l.every(function (u) { return u.dead || u.hp <= 0; }); };
    if (!S.dark && down(of('generalbeholda'))) { S.dark = true; GC.screen(B, false); B.units.forEach(function (u) { if (u.screenPane) { u.hp = 0; u.dead = true; } }); D.sfx('error'); B.card(['{c}Beholda is down.{/} The great screen goes dark.'], 300); }
    if (!S.routed && down(of('generalgrim'))) {
      S.routed = true; var left = of('grimlock').filter(function (u) { return !u.dead && u.hp > 0; });
      // (12-23, Griz: "Grimlocks get barbarian rage when he goes down" -- in place of 12-22's run for the tunnel: +2 on their blows, blades and blows halved, a minute)
      if (GC.RAGE) {
        left.forEach(function (u) { u.conds.raging = { dmg: 2, till: { who: u.id, at: 'start', n: 10 }, endText: '{who}\'s rage burns out.' }; FX.ring(u, 'red', 40); });
        if (left.length) { D.sfx('encounter'); B.card(['{c}The General is down.{/} {r}The grimlocks howl, and rage.{/}  {g}(+2 to their blows, blades and blows halved){/}'], 340); }
        return;
      }
      left.forEach(function (u) { u.grimRuns = true; });
      if (left.length) { D.sfx('run'); B.card(['{c}The General is down.{/} The grimlocks turn and run for the tunnel.'], 300); }
    }
  };
  var BP = D.Battle && D.Battle.prototype, sweep0 = BP && BP.sweep;
  if (sweep0) BP.sweep = function () { var o = sweep0.apply(this, arguments); if (this.grimFight) GC.watch(this); return o; };
  // HIS GRIMLOCKS GO FOR THE GAZED (12-23, Griz: "with grimlock weighting heavy targets that been balefulled"): one of the other side wearing Beholda's Baleful Gaze, its AC down, in this
  // grimlock's reach -- or in its walk, where the walk draws no blow (TX.walkToll: a blow is most of its 11 HP) -- is its prey, the heaviest armoured first.
  // One beside it that a blow would likely drop comes before
  GC.gazePrey = function (B, u, hs) {
    if (!B.grimFight || u.kind !== 'grimlock' || u.side !== 'foe') return null;
    var rch = G.reachOf(u), near = hs.filter(function (w) { return G.dist(u, w) <= rch; });
    if (near.some(function (w) { return w.hp <= 8 && !w.object; })) return null;
    var heavy = function (l) { return l.filter(function (w) { return w.conds && w.conds.gazed; }).sort(function (a, b) { return D.rules.ac(b) - D.rules.ac(a); })[0] || null; };
    var on = heavy(near); if (on || !u.turn || !(u.turn.move > 0)) return on;
    var rm = G.reach(u, u.turn.move);
    return heavy(hs.filter(function (w) { var e = D.ai.approach(u, w, rm, rch); return e && G.dist(u, w, e.x, e.y) <= rch && !(near.length && D.tactics.walkToll(B, u, rm, e) > 0); }));
  };
  // one who runs: the Dash for the tunnel, the blows of those beside it taken as it goes (js/ai.js bolt; its turn calls here); held, or the way shut, it cowers -- it does not fight on
  GC.run = function* (B, u) {
    var ex0 = B.fight.exit; B.fight.exit = GC.exitOf(B);
    try { if (!(yield* D.ai.bolt(B, u))) { B.card(['{g}The grimlock cowers.{/}'], 160); yield 16; } } finally { if (ex0 === undefined) delete B.fight.exit; else B.fight.exit = ex0; }
  };
  GC.exitOf = function (B) { var y0 = (B.map && B.map.def && B.map.def.grimY) || 0; return GC.EXIT.map(function (q) { return [q[0], q[1] - y0]; }); };

  // what the two pay: no record of theirs in content/monsters.json, so the floor's count found no XP for them -- by their CR, no coin (the Grimoire is what he carried)
  var mon0 = R.mon8;
  R.mon8 = function (id) { var m = mon0.apply(this, arguments), d = !m && (id === 'generalgrim' || id === 'generalbeholda') && D.FOES[id]; return d ? { name: d.name, cr: d.cr, xp: DS.R.CR_XP[d.cr] || 0, silver: '0' } : m; };

  // the General's Grimoire: one book in the pack, three workings, copied one at a time from the menu (js/house.js FD.pageOf; the story review 7.1, 7.3.1-2: a second Tiny Hut on purpose)
  GC.GRIMOIRE = 'grimoire_general';
  GC.reward = function* (B) {
    var f = B.roam.flags; if (f[GC.BOOK]) return;
    f[GC.BOOK] = 1; R.give(B, GC.GRIMOIRE, 1, 'the General\'s own book'); D.sfx('chest');
    var nm = DS.DATA.items[GC.GRIMOIRE].use.pages.map(function (s) { return DS.DATA.spells[s].name; });
    B.card(R.wrap([L.book, '{y}' + nm.join(', ') + '{/}, for a wizard to copy.']), 420); yield 60;
    var Mg = D.magic, e = Mg.EGGS.clocks; if (f[e.flag]) return;
    f[e.flag] = 1;
    yield { scene: { draw: Mg.eggDraw(e.line, e.hue), frames: Mg.EGG_FRAMES, tick: function (t) { if (t === 1) D.sfx('rimshot'); if (t === 30 || t === 130) D.sfx('shine'); }, egg: 'clocks' } };
  };
  GC.fight = function* (B, step) {
    var f = B.roam.flags, Gu = D.gulch; if (f[GC.FLAG]) return;
    B.roam.token.anim = 'idle'; B.roam.token.animT = B.t;
    GC.screen(B, true); D.sfx('encounter');
    if (B.camTo && !HW.sceneRun) yield* B.camTo({ gx: GC.SCREEN[0] + 1, gy: GC.SCREEN[1] + 4, gz: G.map.at(16, 7).gz }, D.iso.zoom, 40); // (the eye goes to the screen, and the General speaks over it)
    yield 24;
    if (!f[GC.SEEN]) { f[GC.SEEN] = 1; if (HW.sceneRun) yield* HW.sceneRun(B, { name: 'General Grimlock Grim' }, function () { return (function* () { yield { say: GG.WORDS.order }; })(); }, {}); else yield* GG.scene(B); }
    var set = { list: GC.FOES.map(function (x) { return x[0]; }), at: [17, 5], how: 'out of the great screen', flag: GC.FLAG, trig: ['grimScreen'], music: 'brokenclock', line: L.out,
      place: function (B2, placed) { Gu.placeOn(B2, placed, GC.FOES, GC.MINGAP); set.placed = placed.map(function (u) { return u.kind + '@' + u.x + ',' + u.y; }); GC.panesUp(B2); },
      onSpill: function (B2) { set.opening = Gu.seatOn(B2, GC.FOES, GC.MINGAP); } };
    GC.last = set; B.grimFight = { dark: false, routed: false };
    try { yield* M.inPlace(B, 'grimscreen', set); } finally { GC.lastEnd = B.grimFight; B.grimFight = null; }
    if (f[GC.FLAG]) { GC.screen(B, false); yield* GC.reward(B); B.card(R.wrap([L.room]), 300); yield 30; }
    else if (!B.units.some(function (u) { return u.side === 'foe' && u.kind === 'generalbeholda' && u.hp > 0 && !u.dead; })) GC.screen(B, false);
  };
  HW.SCRIPTS2 = HW.SCRIPTS2 || {};
  HW.SCRIPTS2['hw2:grimscreen'] = function* (B) { yield* GC.fight(B, true); };
  HW.SCRIPTS2['hw2:grimropes'] = function* (B, trig) {
    var up = !!trig.n, a = yield { prompt: { who: B.roam.token, title: 'THE ROPES', lines: R.wrap([up ? L.ropes : 'The ropes go down the shaft, knot by knot, into the passage.']), opts: [{ label: up ? 'CLIMB' : 'CLIMB DOWN', value: 1 }, { label: 'NOT NOW', value: 0 }] } };
    if (!a) return;
    yield* M.pass(B, 0.1);
    if (up) yield* M.go(B, GC.BRIDGE, [GC.HEAD[0], GC.HEAD[1] - 1], [0, -1], [L.up]);
    else yield* M.go(B, GC.CUT, [GC.SHAFT[0], GC.SHAFT[1] + 1], [0, 1], [L.down]);
  };

  // ---------------------------------------------------------------- the same squares as a grid map, for the benches and a watched fight (data/fights.js's shape)
  if (D.MAPS) { var fm = D.MAPS.hw_grim_fight = HW.fightMap(GC.BRIDGE, 0, 24, [[15, 13], [16, 13], [17, 13], [18, 13], [16, 14], [17, 14]]);
    fm.name = 'The General\'s Cut'; fm.heights = HW.HEIGHTS[GC.BRIDGE].slice(0, 25); fm.grimPit = true; fm.grimScreen = GC.SCREEN.slice(); fm.lights = [[GC.SCREEN[0] + 2, GC.SCREEN[1] + 1, 40, 'violet']]; fm.exitName = 'into the tunnel, west'; }
  if (D.FIGHTS) D.FIGHTS.push({ id: 'hwgeneral', story: true, level: 7, map: 'hw_grim_fight', name: 'The General\'s Cut', sub: 'off the highway, leg three', music: 'brokenclock',
    intro: 'The great screen snaps on, bright as noon. Beholda steps down out of it, and the stone round the walls gets up and is grimlocks.',
    from: 'the story build lane\'s M; his 10-18 pour and his 12-22 answers', won: 'THE SCREEN IS DARK.', foes: GC.FOES.map(function (f, i) { return { id: 'gc' + i, kind: f[0], at: [f[1], f[2]] }; }), wave: null });
  var enter0 = BP && BP.enter;
  if (enter0) BP.enter = function () { var o = enter0.apply(this, arguments); if (this.fight && this.fight.id === 'hwgeneral' && !this.grimFight) { this.grimFight = { dark: false, routed: false }; this.grimLit = true; GC.panesUp(this); } return o; };

  // ---------------------------------------------------------------- THE DOORS (?grimshow, js/general.js GG.BEATS): his floors walked by a NEW GAME's four at level 7
  GC.LVL = 7;
  [{ id: 'cut', label: 'THE GENERAL\'S CUT: the grimlocks\' passage', note: 'The passage off the king\'s road, by torch, grimlocks thick in it. The shaft at its north end: E at the ropes to climb.', key: GC.CUT, at: [12, 31], face: [0, -1] },
    { id: 'bridge', label: 'THE BRIDGE over the clackers', note: 'The head of the ropes. The bridge runs north over the clacker colony to the General\'s room.', key: GC.BRIDGE, at: [16, 41], face: [0, -1] },
    { id: 'room', label: 'THE SCREEN ROOM: the General\'s fight', note: 'A few steps short of the line. Walk north: the screen snaps on, the General speaks, and it is on.', key: GC.BRIDGE, at: [16, 15], face: [0, -1] }
  ].forEach(function (b) { b.cut = true; GG.BEATS.push(b); });
  var play0 = GG.play;
  GG.play = function (bt) {
    if (!bt.cut) { play0.apply(this, arguments); return; }
    D.push(R.make('?roam=' + bt.key + '&at=' + bt.at.join(',') + '&face=' + bt.face.join(',') + '&hour=10&lvl=' + GC.LVL));
  };
})();
