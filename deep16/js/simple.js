/* DEEP16 — THE SIMPLE FIGHT: the second game's random fights as the first game's battle screen (RULED 2026-10-21, Griz, on the simple encounter seat's seven).
   His words: "even simpler simple random encounters - interface matching the 8-bit with fight etc, with a screen where the new grid sits like the old 8 bit stuff did"
   (10-20 late); then, with a paste of the screen, "paste (but not a square screen) - where clicking on the grid is only for selecting targets, but the actual fighting
   uses the simplified for 8-bit stuff with no movement (except they step a square closer to the enemy on their turn) and start them further apart. Party area needs to
   include room for guests"; "correct, spell targeting is single foe"; "correct - up for debate later tho" (anyone strikes anyone); "correct - probably need to have a
   'spell effect scaler' accompanying simple combat..."; "yes, watch for compatibility issues due to simplifications" (DEEP16's own fight underneath); "yes" (an OPTIONS
   row, simple by default, and the encounter card's second button); "sand is 'hex' fights, silverton internal" (the Hex's arena bouts, when built, take it too).
   Then, seeing the first build: "(paste) is exactly what I asked for - can we keep the theme and do it better? Initial thoughts are that it's asking for the bottom to
   be side menus (right side) instead, with maybe one zoom deeper. Try it with some larger monsters as well"; and "yes to the simple fight leans" (the bonus action
   after the swing; the spell effect scaler as built; the Hex's sand fights simple by default).
   The screen: the line of words across the top (the newest card, or whose turn it is); the grid's picture on the left, the turn order along its top, the two lines
   across it as the first game's -- the foes on the left, the party on the right, each a column down the screen; the 8-bit's windows in a column down the right side --
   the party's hit points (guests under them), and FIGHT MAGIC SKILL ITEM RUN at the foot (the foes' names between turns). A click on the picture only picks a target;
   every command, list row and target is a click as well as a key (his "playable by mouse only").
   How it sits on the grid: the field is the simple fight's own (S.fieldOpts), the lines standing across the screen on it -- a square apart by the rules (a diagonal
   counts one: 128 px on the screen at the deeper zoom), so DEEP16's reach, rules, light and AI run as they are on the squares the picture shows. The one whose turn it
   is is drawn half a square forward (u.drawAt). Nobody walks: a walk is a jump to its end (moveAlong), nothing provokes (every turn disengaged), and at each turn's
   start every one not held stands on its own square again. A blow out of reach is struck from a square beside the target (attack). An area takes the creature it is
   aimed at and the nearest of its side by the first game's counts (S.AREA, THE SPELL EFFECT SCALER). The turn: any number of commands while the action or a bonus
   action is left -- FIGHT's attacks at the one picked, then the menu again for the bonus action (OFF HAND, Cunning Action, Healing Word) or END TURN. */
'use strict';
(function () {
  var D = window.D16, G = D.grid, RU = D.rules, UI = D.ui, I = D.input, Battle = D.Battle;
  var S = D.simple = {};
  var W8 = D.WIN8, OFF = 30, RW = 112, PX0 = D.W - RW, GREY = '#7a7890'; // (OFF: the picture a band down, under two lines of words; RW: the side column's width)

  // ------------------------------------------------------------------ the switch: OPTIONS' RANDOM FIGHTS, simple by default (his "yes"); a per-device convenience
  S.KEY = 'deep16.randomfights';
  S.on = function () { var v = null; try { v = window.localStorage.getItem(S.KEY); } catch (e) { } return v !== 'grid'; };
  S.set = function (on) { try { window.localStorage.setItem(S.KEY, on ? 'simple' : 'grid'); } catch (e) { } };
  var MN = window.DS && window.DS.MENU; // (the one OPTIONS page, js/menu.js: its grid rows gain this one in the second game only -- this file loads only in deep16/)
  if (MN && MN.gridRows) { var rows0 = MN.gridRows; MN.gridRows = function () { var r = rows0.apply(this, arguments); r.push({ label: 'RANDOM FIGHTS', key: 'randomfights', get: function () { return S.on() ? 'SIMPLE' : 'FULL GRID'; }, step: function () { S.set(!S.on()); } }); return r; }; }

  // ------------------------------------------------------------------ the lineup: two views (his "keep the theme and do it better", then "can we try with
  // isometry back with the new side menu", 10-21)
  // ACROSS: the lines across the screen as the first game's -- the foes on the left, the four on the right. A square's place on the screen: c = x - y across
  // (32 px a step at zoom 1), r = x + y down (16 px a step). Each side stands in straight columns of four down the screen, four rows (64 px) apart (his "is vivian
  // on the back guest row? It didn't seem like only the active turn person was stepped forward": the half-square stagger read as a step, so it is gone): the
  // party's front at c +2, the foes' at c -2, a row's two a square apart by the rules (a diagonal counts one), 128 px on the screen.
  // ISO: the lines along the grid's own axis, as the road's grid fights and the first build stood -- the foes up the screen to the left, the four down it to the
  // right, each a column on every other square; the fronts four squares apart (x -2 and +2), three between. The simple fight's own view since 10-21 (his
  // "the iso is better"), ACROSS the other.
  // Either way guests stand in the columns behind the four, the camp's fire burns between, and the foes fill their front column first, then the next back; the
  // Large and the Huge after the small, as near the front as their bodies fit, a tall one low enough that its head stays under the four's top row. The field is
  // 16 by 16 round C, open where the lineup can stand, its road between the rows
  S.W = 16; S.H = 16; S.C = [8, 7];
  S.TALL = { 1: 50, 2: 90, 3: 140 }; // (a figure's height by its size, px at zoom 1: the troll's 75, the ettin's 101, the stone giant's 137)
  function sq(c, r, s) { s = s || 1; var x2 = c + r - (s - 1); if (x2 % 2) return null; var x = x2 / 2; return [S.C[0] + x, S.C[1] + x - c]; } // (ACROSS: the anchor of a body s squares a side, its middle at c, r)
  // THE GAP BETWEEN THE FRONTS (11-05, the tuesday-grid seat on the lanes desk's word -- Griz, his 10-31 playthrough, Tuesday 23: "place the teams more on the edges and less
  // together in the middle - ... each side could move two 'squares' out"; then 11-05, "I think the spacing is set (23) elsewhere at 6-12 squares with exceptions"): the grid's
  // rule (RULED 11-05, js/world.js W.GAP -- 6 to 12 squares between the fronts, rolled each fight), his two squares out each side the 8 inside it. ISO's fronts stood 4 squares
  // apart (x -2 and +2), ACROSS's 2 (c -2 and +2, a diagonal a square); now d apart, the party's front hp past the middle and the foes' hf before it, ACROSS by an even d (its rows
  // are every other square on the diagonal). The exceptions RULED 11-05 keep the lineup as it was drawn (S.HELD): the Hex's sand (its bouts at 20 ft in the ring, js/hex.js
  // HX.field) and a set fight on a floor (js/mines.js M.fieldDef, one whose set does not say gap 'rule'). Nobody walks in the simple fight, so the gap is the sight and the
  // light (a torch's dim edge 40 ft; dev/bench16.js mode=tuesgrid1105) and the picture.
  // FIXED AT 8 (RULED 11-05 night, Griz: "Fix at 8", on the seat's lean once the field had one light -- js/light.js L.fieldLevel, his "Yes, simplify" -- so the gap is the picture
  // alone, and a rolled 6 to 12 moved the opening zoom fight to fight): every simple fight's fronts S.FIXED apart, his "two squares out each side"; the lineup as drawn kept for
  // the exceptions above; the grid's fights roll W.GAP's 6 to 12 as before. (S.FIXED is read at each fight: a bench may set it to stand a fight at another gap)
  S.HELD = { iso: 4, across: 2 };
  S.FIXED = 8;
  S.GAP = { d: 2, hp: 1, hf: 1, v: 'across' };
  S.gapOf = function (v, gap) {
    var d = gap === 'held' ? S.HELD[v] || 4 : typeof gap === 'number' ? gap : S.FIXED;
    return v === 'across' && d % 2 ? d + 1 : d;
  };
  S.LAYOUTS = {
    across: {
      face: [[-1, 1], [1, -1]], // (the party facing the screen's left, the foes its right -- D.spr.facingFor)
      col: function (side, j) { var c = side * (S.GAP.d + 2 * j); return [-6, -2, 2, 6].map(function (r) { return sq(c, r); }); },
      camp: function () { return sq(S.GAP.d + 2, 0); },
      front: function (rx, ry) { return rx - ry; }, frontMax: -2, heads: true, // (no foe's body past the foes' front; a tall one's head kept under the four's top row)
      lane: function (rx, ry) { var c = rx - ry, r = rx + ry, d = S.GAP.d; return c >= -(d + 10) && c <= d + 7 && r >= -10 && r <= 10; },
      road: function (rx, ry) { return rx + ry === -1 || rx + ry === 0; }
    },
    iso: {
      face: [[-1, 0], [1, 0]],
      col: function (side, j) { var x = S.C[0] + side * ((side > 0 ? S.GAP.hp : S.GAP.hf) + 2 * j); return [-3, -1, 1, 3].map(function (r) { return [x, S.C[1] + r]; }); }, // (every other square: neighbours hid each other at the opening zoom)
      camp: function () { return [S.C[0] + S.GAP.hp + 1, S.C[1]]; },
      front: function (rx) { return rx; }, frontMax: -2, midRow: 0, // (the foes stand up the screen of the four here: by the middle rows, not the heads)
      lane: function (rx, ry) { return rx >= -(S.GAP.hf + 7) && rx <= S.GAP.hp + 5 && ry >= -6 && ry <= 6; },
      road: function (rx, ry) { return ry === -1 || ry === 0; }
    }
  };
  // (OPTIONS' SIMPLE VIEW: ISO by default -- RULED 10-21, Griz: "the iso is better" -- ACROSS the other; &view=iso or &view=across in a door's address for that page)
  S.VKEY = 'deep16.simpleview';
  S.view = function () { var q = /[?&]view=(iso|across)\b/.exec(window.location.search || ''), v = null; if (q) return q[1]; try { v = window.localStorage.getItem(S.VKEY); } catch (e) { } return v === 'across' ? 'across' : 'iso'; };
  S.setView = function (v) { try { window.localStorage.setItem(S.VKEY, v); } catch (e) { } };
  if (MN && MN.gridRows) { var rows1 = MN.gridRows; MN.gridRows = function () { var r = rows1.apply(this, arguments); r.push({ label: 'SIMPLE VIEW', key: 'simpleview', get: function () { return S.view() === 'iso' ? 'ISO' : 'ACROSS'; }, step: function () { S.setView(S.view() === 'iso' ? 'across' : 'iso'); } }); return r; }; }
  // the view a fight is laid out in: its party's squares (four, then guests), the camp's square, the facings
  S.use = function (v, d) {
    var L = S.LAYOUTS[v] || S.LAYOUTS.across; S.L = L; S.layout = S.LAYOUTS[v] ? v : 'across';
    d = d != null ? d : S.HELD[S.layout]; var hf = Math.floor(d / 2); S.GAP = { d: d, hp: d - hf, hf: hf, v: S.layout }; // (the gap: S.gapOf; without one, the lineup as drawn)
    L.frontMax = S.layout === 'iso' ? -hf : -d;
    S.FACE = L.face; S.PARTY = L.col(1, 0).concat(L.col(1, 1), L.col(1, 2)); S.CAMP = L.camp();
    return L;
  };
  S.use('across');
  S.lane = function (x, y) { return x > 0 && y > 0 && x < S.W - 1 && y < S.H - 1 && S.L.lane(x - S.C[0], y - S.C[1]); };
  S.road = function (x, y) { return S.L.road(x - S.C[0], y - S.C[1]); };
  // the field's size: 16 by 16 round [8, 7]; SMALL, a floor's own fight (10-27, his eye on the Glowseep: "The simple fight's grid seems like the appropriate 'grid' sized fight and
  // vice versa (simple with 6-8 width or whatever)" -- js/mines.js M.fieldDef): ISO's lineup on a strip 16 by 9 round [8, 4], its four rows every other square and a rim; ACROSS's
  // lines run on the diagonal and keep the 16 by 16. The road's fights and the Hex's sand ask the full one (no `small`). Since 11-05 (THE GAP, above) each is as wide as its gap
  // asks, the old sizes at the old gap: ISO 12 + d across (C's x 6 + hf), its rows as they were; ACROSS grown d - 2 each way. `gap`: a number of squares, 'held' (the lineup as
  // drawn: S.HELD), or none for S.FIXED's 8 (RULED 11-05 night)
  S.SMALL = { iso: { w: 16, h: 9, C: [8, 4] } };
  S.fieldOpts = function (small, gap) {
    var v = S.view(), d = S.gapOf(v, gap), hf = Math.floor(d / 2), sz = (small && S.SMALL[v]) || { w: 16, h: 16, C: [8, 7] }, g2 = v === 'iso' ? 0 : (d - 2) / 2;
    if (v === 'iso') { S.W = 12 + d; S.H = sz.h; S.C = [6 + hf, sz.C[1]]; } else { S.W = sz.w + 2 * g2; S.H = sz.h + 2 * g2; S.C = [sz.C[0] + g2, sz.C[1] + g2]; }
    S.use(v, d); return { w: S.W, h: S.H, lane: S.lane, road: S.road, entry: S.PARTY, gap: d };
  };
  S.seat = function (list, band) { // (band: { top, bottom } -- the rows the field keeps level for the lines, a mountain's road field since 12-05: js/world.js W.mountainSide; no foe seated off it)
    var L = S.L, taken = {}, out = [], smalls = [];
    S.PARTY.concat([S.CAMP]).forEach(function (q) { taken[q[0] + ',' + q[1]] = 1; });
    [0, 1, 2, 3].forEach(function (j) { var cl = L.col(-1, j); [cl[1], cl[2], cl[0], cl[3]].forEach(function (q) { if (q) smalls.push(q); }); }); // (the middle rows first)
    var sy = function (x, y) { return (x + y) * 16; }, four = S.PARTY.slice(0, 4), top = Math.min.apply(null, four.map(function (q) { return sy(q[0], q[1]); })) - S.TALL[1], bot = Math.max.apply(null, four.map(function (q) { return sy(q[0], q[1]); })) + 24;
    function fits(a, s) { for (var j = 0; j < s; j++) for (var i = 0; i < s; i++) { var x = a[0] + i, y = a[1] + j; if (taken[x + ',' + y] || !S.lane(x, y) || (band && (y < band.top || y > band.bottom)) || L.front(x - S.C[0], y - S.C[1]) > L.frontMax) return false; } return true; }
    list.map(function (k, i) { var f = D.FOES && D.FOES[k]; return { k: k, i: i, s: Math.max(1, Math.min(3, (f && f.size) || 1)) }; })
      .sort(function (a, b) { return (a.s > 1) - (b.s > 1) || b.s - a.s || a.i - b.i; }) // (the small first: they hold the front; then the Huge before the Large, for a front place)
      .forEach(function (o) {
        var at = null;
        if (o.s === 1) for (var q = 0; q < smalls.length && !at; q++) if (fits(smalls[q], 1)) at = smalls[q];
        // (a big one, or a small past the four columns: the open place nearest the front and the middle rows together -- a column back before a row far down -- its
        // head under the four's top row and its feet over their bottom one (S.TALL px of figure; 16 px a step down the screen), so the picture stays deep)
        var best = 1e9;
        if (!at) for (var y = 1; y < S.H - 1; y++) for (var x = 1; x < S.W - 1; x++) {
          var a = [x, y]; if (!fits(a, o.s)) continue;
          var fr = -1e9; for (var jj = 0; jj < o.s; jj++) for (var ii = 0; ii < o.s; ii++) fr = Math.max(fr, L.front(x + ii - S.C[0], y + jj - S.C[1]));
          var mid = sy(x + (o.s - 1) / 2, y + (o.s - 1) / 2), head = mid - S.TALL[o.s], feet = mid + 8 * o.s;
          var cost = (L.frontMax - fr) * 2 + (L.heads ? (head < top ? (top - head) / 4 : 0) + (feet > bot ? (feet - bot) / 4 : 0) + Math.abs(mid - (top + bot) / 2) / 40 : Math.abs(y + (o.s - 1) / 2 - S.C[1] - L.midRow) * 0.8);
          if (cost < best) { best = cost; at = a; }
        }
        if (!at) return;
        for (var j = 0; j < o.s; j++) for (var i = 0; i < o.s; i++) taken[(at[0] + i) + ',' + (at[1] + j)] = 1;
        out.push({ id: 'w' + o.i + '-' + o.k, kind: o.k, at: at.slice() });
      });
    return out;
  };
  // the test doors (js/eyes.js): deep16/?world&simple=wolf,wolf,bandit -- THE WORLD with that encounter's card up at once, FIGHT and ON THE GRID on it;
  // &camp -- a fight in the night's watches, the camp's fire behind the party (js/world.js W.CAMP); &night -- THE WORLD's clock at 22:00 first, the fight by night; &torch -- the
  // four's first with a torch lit as it opens (11-05 night, the tuesday-grid seat: the doors for one light on the field, js/light.js L.fieldLevel); &ground=<terrain> -- the field
  // of that ground on the party's hex (12-04, below)
  var WW = D.world && D.world.World;
  if (WW) { var wen0 = WW.prototype.enter; WW.prototype.enter = function () {
    var r = wen0.apply(this, arguments), mq = /[?&]simple=([a-z0-9,]+)/.exec(this.q || '');
    if (mq && !this.simpleDoor) {
      this.simpleDoor = true;
      var list = mq[1].split(',').filter(function (k) { return D.FOES && D.FOES[k]; }).slice(0, 8), st = D.world.state(), e = D.world.M().hex[D.world.K(st.at[0], st.at[1])];
      // &ground=<terrain> (12-04, the field seat): the fight's field of that ground (woods, bog, gulch, gray, farms, verge, town, lake, rift, hills, plains...) on the
      // party's own hex, its road and river as they are -- the road fields in the drawn art to be looked at (js/world.js W.fieldArt); the world map itself unchanged
      var gq = /[?&]ground=([a-z]+)/.exec(this.q), TR = D.world.M().terr; if (gq && e && TR && TR[gq[1]]) e = Object.assign({}, e, { t: gq[1], wet: false, t2: null });
      if (/[?&]night\b/.test(this.q)) st.t = Math.floor(st.t / 24) * 24 + 22;
      S.doorTorch = /[?&]torch\b/.test(this.q);
      if (list.length && e) this.encounter({ zone: D.world.zoneOf(e), list: list, mirror: false, camp: /[?&]camp\b/.test(this.q) }, e);
    }
    return r;
  }; }

  // ------------------------------------------------------------------ the fight's state: each one's own square, and where the picture draws it
  S.setup = function (B) {
    B.simple = { home: {}, last: {}, m: null, act: null, cam: null, gap: Object.assign({}, S.GAP) }; B.units.forEach(function (u) { S.homeOf(B, u); }); // (gap: this fight's, S.fieldOpts)
    if (S.doorTorch) { S.doorTorch = false; var lt = B.units.filter(function (u) { return u.side === 'party' && !u.guest && !u.object && !u.familiar; })[0]; if (lt) { lt.torch = { lit: true }; if (D.light.regrip) D.light.regrip(lt); B.cache = null; } } // (the door's &torch, above)
    var fm0 = B.floorMarks, mo0 = B.marksOver; // (the turn's glow: under the feet with the floor's marks, its light over the night's -- js/ui.js drawBattle's hooks)
    B.floorMarks = function (c) { if (fm0) fm0.apply(this, arguments); S.turnGlow(c, B, false); };
    B.marksOver = function (c) { if (mo0) mo0.apply(this, arguments); S.turnGlow(c, B, true); };
  };
  // THE TURN'S GLOW (his "Some sort of lighting or effect on the character whose turn it is", 10-21): a ring of light pulsing under the feet of the one whose turn it
  // is -- gold for ours, red for theirs -- and a soft light laid over the figure after the night's dark, so it reads at the opening zoom and at night
  S.turnGlow = function (ctx, B, over) {
    var u = B.simple && B.simple.act;
    if (!u || u.dead || u.left || !(u.hp > 0) || !G.present(u)) return;
    var d = u.drawAt || u, s = u.size || 1, p = D.iso.center(d.x + (s - 1) / 2, d.y + (s - 1) / 2, G.gzAt(u, Math.round(d.x), Math.round(d.y))), q = D.iso.toScreen(p.x, p.y);
    var k = 0.5 + 0.5 * Math.sin((B.t || 0) / 7), ours = u.side === 'party', col = ours ? '248,216,120' : '248,112,80';
    ctx.save();
    if (!over) {
      ctx.globalAlpha = 0.28 + 0.2 * k; ctx.fillStyle = 'rgb(' + col + ')';
      ctx.beginPath(); ctx.ellipse(q.x, q.y, 17 * s, 8.5 * s, 0, 0, 7); ctx.fill();
      ctx.globalAlpha = 0.85; ctx.strokeStyle = ours ? '#fff0b8' : '#ffc0a8'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(q.x, q.y, (14 + 4 * k) * s, (7 + 2 * k) * s, 0, 0, 7); ctx.stroke();
    } else {
      var top = (D.spr.unitTop ? D.spr.unitTop(u) : 40) || 40, cy = q.y - top / 2, R = Math.max(26, top * 0.75) * (s > 1 ? 0.85 : 1);
      var g = ctx.createRadialGradient(q.x, cy, 2, q.x, cy, R);
      g.addColorStop(0, 'rgba(' + col + ',' + (0.22 + 0.12 * k).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(q.x - R, cy - R, R * 2, R * 2);
    }
    ctx.restore();
  };
  S.homeOf = function (B, u) { var h = B.simple.home[u.id]; if (!h) h = B.simple.home[u.id] = [u.x, u.y]; return h; };
  S.dispOf = function (B, u) { return S.homeOf(B, u); };
  S.faceOf = function (u) { var f = S.FACE[u.side === 'party' ? 0 : 1]; return D.spr.facingFor(f[0], f[1]); };
  // held or holding (a grapple, a swallow, a rider, the carried): it stays where the rules put it, and the picture draws it by the one it is bound to
  S.boundTo = function (B, u) {
    var c = u.conds || {}, id = (c.grappled && c.grappled.by) || (c.engulfed && c.engulfed.by) || (u.carriedBy && (u.carriedBy.id || u.carriedBy)) || null;
    var held = Battle.heldBy && Battle.heldBy(B, u);
    if (held) return { w: held, holds: true };
    if (u.riding && u.master) return { w: u.master, rides: true };
    if (!id) return c.grappled || c.engulfed ? { w: null } : null;
    return { w: B.units.filter(function (x) { return x.id === id; })[0] || null };
  };
  // every one not held back on its own square (each turn's start): the rules' positions are the lineup again, each facing across
  S.snap = function (B) {
    B.units.forEach(function (u) {
      if (!G.present(u) || u.left || u.object || u.familiar || S.boundTo(B, u)) return;
      var h = S.homeOf(B, u);
      if (u.x === h[0] && u.y === h[1]) { if (u.hp > 0) u.facing = S.faceOf(u); return; }
      var x0 = u.x, y0 = u.y; u.x = -99; u.y = -99; // (its own body out of the way of the test)
      var ok = G.canStand(u, h[0], h[1]); u.x = x0; u.y = y0;
      if (!ok) return;
      u.x = h[0]; u.y = h[1]; delete u.tween;
      if (u.hp > 0) u.facing = S.faceOf(u);
    });
  };
  // where the picture draws each one: its own square, half a square forward on its turn (his "they step a square closer to the enemy on their turn"); one bound
  // drawn by its partner -- the grappler beside the one it holds, on its own side
  S.place = function (B) {
    B.units.forEach(function (u) {
      var b = S.boundTo(B, u), h = S.homeOf(B, u), f = S.FACE[u.side === 'party' ? 0 : 1];
      if (!b) { u.drawAt = B.simple.act === u && u.hp > 0 && !u.dead ? { x: h[0] + f[0] / 2, y: h[1] + f[1] / 2 } : { x: h[0], y: h[1] }; delete u.tween; return; }
      var w = b.w;
      if (!w || b.rides || (u.conds && u.conds.engulfed)) { delete u.drawAt; return; }
      if (b.holds) { var hw = S.homeOf(B, w), g = S.FACE[w.side === 'party' ? 0 : 1]; u.drawAt = { x: hw[0] + g[0], y: hw[1] + g[1] }; } // (beside the held, on the side it came from)
      else u.drawAt = { x: h[0], y: h[1] };
      delete u.tween;
    });
  };

  // ------------------------------------------------------------------ the engine's hooks (each only in a simple fight)
  var run0 = Battle.prototype.run;
  Battle.prototype.run = function* () { if (this.o.simple && !this.simple) S.setup(this); return yield* run0.apply(this, arguments); };
  // each turn's start (the hand's, battle.js heroTurn, and the AI's, ai.js AI.turn, both open with it): every one not held back on its own square, the one whose
  // turn it is drawn forward, its menu fresh; and nothing provokes all turn (no one walks). (A hook here, not a wrap of the turns: rulings0930 reads the AI turn's
  // own words)
  var st0 = RU.startTurn;
  RU.startTurn = function (u) {
    var B = D.battle, on = !!(B && B.simple && u && B.units.indexOf(u) >= 0);
    if (on) { S.snap(B); S.homeOf(B, u); B.simple.act = u; if (B.simple.m && B.simple.m.u === u) B.simple.m = null; }
    var r = st0.apply(this, arguments);
    if (on && u.turn) {
      u.turn.disengaged = true;
      // (the squares the rule set between the fronts past the lineup as drawn cost no move -- 11-05, the tuesday-grid seat: everyone is back on its own square at each turn's
      // start, and a walk is a jump bounded by the turn's move, so a foe on foot reached the four from the old 4 squares and never from 8 to 12; the AI's walk (ai.js, tactics.js
      // by u.turn.move) is as long as it was at the old gap, sight still by the real squares. A fight that never closed hung dev/bench16.js mode=toplevels1021)
      var gp = B.simple.gap, xs = gp ? Math.max(0, gp.d - (S.HELD[gp.v] || 4)) * 5 : 0;
      if (xs && u.turn.move > 0) u.turn.move += xs;
    }
    return r;
  };
  // a walk is a jump to its end: the picture never shows it, and nothing on the way is felt (no web, no ground, no opportunity attack)
  var mv0 = Battle.prototype.moveAlong;
  Battle.prototype.moveAlong = function* (u, path, o) {
    if (!this.simple || !path || !path.length || (u.conds && (u.conds.grappled || u.conds.engulfed)) || Battle.heldBy(this, u)) return yield* mv0.apply(this, arguments);
    var end = path[path.length - 1];
    if (o && o.spend && u.turn) u.turn.move = Math.max(0, u.turn.move - 5 * path.length);
    u.x = end[0]; u.y = end[1]; delete u.tween; u.anim = 'idle';
    if (u.turn) u.turn.moved = (u.turn.moved || 0) + 5 * path.length;
  };
  // a blow out of reach (anyone strikes anyone: his "correct - up for debate later"): struck from the nearest open square beside the target -- a shot past its
  // range from the nearest in range, not beside a foe
  S.closeIn = function (B, u, t, need, ranged) {
    if (!t || t.x == null || G.dist(u, t) <= need) return false;
    var h = S.homeOf(B, u), best = null, bs = 1e9;
    for (var y = 0; y < G.map.h; y++) for (var x = 0; x < G.map.w; x++) {
      if (!G.canStand(u, x, y) || G.dist(u, t, x, y) > need) continue;
      var near = ranged && B.units.some(function (w) { return G.hostile(u, w) && G.standing(w) && G.dist(u, w, x, y) <= 5; }) ? 100 : 0, s = near + Math.abs(x - h[0]) + Math.abs(y - h[1]);
      if (s < bs) { bs = s; best = [x, y]; }
    }
    if (!best) return false;
    u.x = best[0]; u.y = best[1]; delete u.tween; if (B.faceTo) u.facing = B.faceTo(u, t);
    return true;
  };
  var atk0 = Battle.prototype.attack;
  Battle.prototype.attack = function* (att, tgt, atk, o) {
    if (this.simple && att && tgt && tgt.x != null && !(o && o.oa) && !S.boundTo(this, att)) {
      var melee = !atk || (!atk.ranged && (!atk.spell || atk.touch));
      S.closeIn(this, att, tgt, melee ? Math.max(G.reachOf(att), (atk && atk.reach) || 0) : (atk.range && atk.range[0]) || 60, !melee);
    }
    return yield* atk0.apply(this, arguments);
  };
  // RUN: the first game's (js/battle.js tryRun -- d20 + DEX against 10 + the quickest foe's DEX), the grid's law on who may go (none left behind down or held)
  var ex0 = Battle.prototype.exec;
  Battle.prototype.exec = function* (u, c) {
    // THE OFF HAND CLOSES IN as the Attack does (READY in the grid's rules lane 11-22, item 1 -- his "why didn't barley get offhand in this fight?": Barley's crit felled the first fire
    // beetle beside him, and OFF HAND at the other, 15 ft off, said "no foe in reach"): struck from beside the one picked, as FIGHT's blows are (S.closeIn), never thrown for it
    if (this.simple && c && c.do === 'offhand' && c.target && c.target.x != null && !S.boundTo(this, u)) S.closeIn(this, u, c.target, G.reachOf(u), false);
    if (!(this.simple && c && c.do === 'simplerun')) return yield* ex0.apply(this, arguments);
    var T = u.turn, hb = this.heldBack(u);
    if (hb) { D.sfx('miss'); this.card(['{o}' + Battle.refuseText(hb) + '{/}'], 260); yield 20; return; }
    var best = 0; this.units.forEach(function (w) { if (w.side === 'foe' && G.standing(w) && !w.object) best = Math.max(best, D.mod(w.abil.dex)); });
    var d = D.d(20), md = D.mod(u.abil.dex), tot = d + md, dc = 10 + best;
    T.action = 0; T.attacksLeft = 0;
    if (tot >= dc) { this.card(['{y}' + u.name + '{/}: RUN -- d20 ' + d + ' ' + RU.sign(md) + ' = ' + tot + ' against ' + dc + ': {n}the party slips away!{/}'], 300); yield 20; yield* this.leave(u); }
    else { D.sfx('miss'); this.card(['{y}' + u.name + '{/}: RUN -- d20 ' + d + ' ' + RU.sign(md) + ' = ' + tot + ' against ' + dc + ': {o}can\'t get away!{/}'], 300); yield 40; }
  };
  // HIDE BY THE ROLL, WITHOUT THE CONES (RULED 10-22, Griz: "1 - like the first game", on his "are we determining hide by grid rules (8 bit seemed way more successful)": the
  // lineup stands the hider in every foe's front cone, lit by the camp, and the grid's Hide was 1 in 4 against the worgs -- so it was a hide with no roll; RE-RULED 11-01, his
  // ear file: "like the first game came after we gave vision cone based stealth on the grid. Simple fights she can't get behind people so if cones are used she can't hide.
  // Best isn't auto-success in simple fight, but stealth roll versus passive perception without sight-cone grid modifiers"). A hero's Hide here is the grid's Stealth roll
  // (Battle.stealthRoll: her proficiency, Expertise, the edges, the boots, Guidance) against EACH foe's passive Perception on its own (the sheet's `perception`, an ettin's two
  // heads +5; a tie to the hider, as battle.js spots) -- none of the cone's or the light's bonus (nearOf is off for her, below). A foe it beats loses her; one it does not beat
  // sees her still (`conds.hidden.seenBy`: S.hideRec), and so does one that perceives without sight (blindsight to its range, SRD 5.1 -- a bat's 60 ft) whatever she rolled.
  // Hidden from none: SEEN, the action spent, no hide. Hidden from some: till the end of her next turn (the turn after that from 9th level: js/battle.js hideAttack's two
  // rounds, three), or till she attacks or is struck; her first attack has advantage against those that cannot see her (rules.js RU.edges -- which the dark's disadvantage
  // cancels). A foe's Search is the grid's contest (its Perception d20 against a fresh Stealth roll of hers), without the cone. A foe's own Hide (the goblin's Nimble Escape)
  // keeps the grid's roll; the Mirror's eye and faerie fire still forbid it (the grid's own card)
  S.passive = function (w) { return (w.perception || 10) + (w.twoHeads ? 5 : 0); }; // (battle.js spots: the sheet's passive score, and the ettin's Two Heads' advantage on Perception is +5 on it)
  // a creature that perceives the hider without sight: blindsight to its range (not what a tremorsense one cannot feel, aloft: the bulette, the xorn), the snake familiar's caster (senseHidden)
  S.perceives = function (w, u) { return !!((w.blindsight && G.dist(w, u) <= w.blindsight && !(w.tremor && G.aloft(u))) || (w.senseHidden && G.dist(w, u) <= w.senseHidden)); };
  // each foe's verdict on the hider at Stealth total t: { seen: [{ w, pp, why }], beat: [{ w, pp, why }] }. By eye: its passive Perception must not be beaten (pp > t finds her);
  // one that cannot see her at all (blinded, the dark with no darkvision, the invisible) cannot find her by eye, whatever its Perception
  // a foe with blindsight the hider will meet in melee (RULED 11-07 on the lanes desk's lean, his Web Gulch fight of 11-06: "Vivian hides ... HIDDEN / Beat passive
  // Perception: Spider (10)", then a single d20 at the Giant Spider): a simple fight strikes a melee blow from the square beside its target (the head of this file), inside any
  // blindsight of 5 ft or more -- so a hider with a melee weapon in hand is seen by it whatever the lineup's distance, and the card says why (rules.js RU.edges `knows` reads
  // the same sense at the blow's 5 ft and gives no advantage there); a bow in hand keeps the lineup's distance, where the sense may not reach
  S.meetsInMelee = function (w, u) { return !!(w.blindsight >= 5 && !(w.tremor && G.aloft(u)) && u.weapon && !u.weapon.ranged); };
  S.judge = function (B, u, foes, t) {
    var out = { seen: [], beat: [] };
    foes.forEach(function (w) {
      var kn = RU.keen(B, w, u), pp = S.passive(w) + RU.keenPP(B, w, u), e = { w: w, pp: pp, why: '', keen: kn && RU.keenPP(B, w, u) ? kn : '' }; // (a keen sense +5: rules.js RU.keen, 11-07)
      if (S.perceives(w, u)) { e.why = w.blindsight && G.dist(w, u) <= w.blindsight ? 'blindsight' : 'senses her'; out.seen.push(e); }
      else if (S.meetsInMelee(w, u)) { e.why = 'blindsight ' + w.blindsight + ' ft, met in melee'; out.seen.push(e); }
      else if (!D.magic.sees(B, w, u)) { var en = RU.earNose(B, w, u); if (en) { e.keen = en + ', without sight'; (pp > t ? out.seen : out.beat).push(e); } else { e.why = 'cannot see her'; out.beat.push(e); } } // (by ear and nose: rules.js RU.earNose, 11-07)
      else (pp > t ? out.seen : out.beat).push(e);
    });
    return out;
  };
  // the card's names: 'Goblin x3 (9), Worg (14)' -- a kind once with its count, the passive score (or the sense) in brackets after it
  S.tally = function (B, list) {
    var order = [], by = {};
    list.forEach(function (e) { var nm = B.shortName ? B.shortName(e.w) : e.w.name, v = e.why || e.pp + (e.keen ? ', ' + e.keen : ''), k = nm + '|' + v; if (!by[k]) { by[k] = { nm: nm, n: 0, v: String(v) }; order.push(k); } by[k].n++; });
    return order.map(function (k) { var o = by[k]; return o.nm + (o.n > 1 ? ' x' + o.n : '') + ' (' + o.v + ')'; }).join(', ');
  };
  // `conds.hidden` for a hider some foes have spotted: it reads as NOTHING during the turn of a foe in `seenBy` (ai.js heroes and tactics.js choose among those not hidden; the blows'
  // edges and the found-by-the-blow line ask the same flag), and as the hide at every other time -- her own turn, the ticks, the draw (which clears B.active). rules.js RU.edges asks
  // `seenBy` for itself too, for a blow struck outside the foe's own turn. Hidden from all, the plain record
  S.hideRec = function (B, u, rec) {
    if (!rec.seenBy.length) { u.conds.hidden = rec; return; }
    Object.defineProperty(u.conds, 'hidden', {
      configurable: true, enumerable: true,
      get: function () { var a = B.active; return a && a !== u && rec.seenBy.indexOf(a.id) >= 0 ? undefined : rec; },
      set: function (v) { Object.defineProperty(u.conds, 'hidden', { value: v, writable: true, configurable: true, enumerable: true }); }
    });
  };
  var hide0 = Battle.prototype.hide;
  Battle.prototype.hide = function* (u, bonus) {
    if (!this.simple || u.side !== 'party') return yield* hide0.apply(this, arguments);
    var self = this, T = u.turn, mirror = this.units.some(function (w) { return G.hostile(u, w) && G.standing(w) && RU.canAct(w) && w.mirrorEye && G.los(w, u).clear && D.magic.inMirror(self, w, u); });
    if (mirror || u.conds.faerie || u.conds.pinned) return yield* hide0.apply(this, arguments); // (the Lampwright's mote: as faerie fire, 11-03)
    if (T.bonus > 0 && (bonus || u.nimble || u.cunning || (u.cls === 'rogue' && u.lvl >= 2))) T.bonus = 0; else Battle.payAction(T); // (as the grid's: Cunning Action's bonus action, else the action)
    T.hid = true; D.sfx('run');
    var n = (u.lvl || 1) >= 9 ? 3 : 2, foes = this.units.filter(function (w) { return G.hostile(u, w) && G.standing(w) && !w.object && !w.left && RU.canAct(w); }); // (whoever is against her and could notice: the grid's list, less the objects)
    var q = this.stealthRoll(u), r = q.r, supreme = q.supreme, ce = q.ce, hadv = q.hadv, hdis = q.hdis, total = q.total;
    RU.spendHelp(u); // (a friend's Help, spent on the Stealth check -- the grid's, 10-01c)
    var j = S.judge(this, u, foes, total), gd = 0;
    // Guidance (SRD 5.1: a d4 to one ability check, after the roll): spent when it would turn a look
    if (j.seen.length && u.conds.guidance && D.magic.spendGuidance && S.judge(this, u, foes, total + 4).seen.length < j.seen.length) { gd = D.magic.spendGuidance(this, u); total += gd; j = S.judge(this, u, foes, total); }
    var ok = j.beat.length > 0 || !foes.length, sneaky = u.cls === 'rogue' || !!u.sneak; // (hidden from one is hidden: from none, seen)
    if (ok) { u.hidTotal = total; S.hideRec(this, u, { simple: true, seenBy: j.seen.map(function (e) { return e.w.id; }), till: { who: u.id, at: 'end', n: n }, onEnd: function (w) { delete w.hidTotal; } }); } // (grimoire.js M.tick ends it)
    else delete u.hidTotal;
    var beat = j.beat.length ? 'Beat passive Perception: ' + S.tally(this, j.beat) : '', seen = j.seen.length ? 'Seen by: ' + S.tally(this, j.seen) : '', both = beat && seen ? beat + '   ' + seen : '';
    var lines = ['{y}' + u.name + '{/} hides: Stealth d20 ' + r + (supreme ? ' {n}(supreme sneak: advantage){/}' : '') + (!supreme && hadv !== hdis ? (hadv ? ' {n}(advantage: ' + ce.adv.join(', ') + '){/}' : ' {o}(disadvantage: ' + ce.dis.join(', ') + '){/}') : '') + ' ' + RU.sign(u.stealth) + Battle.shakenTag(u) + (gd ? ' {c}+' + gd + ' guidance{/}' : '') + ' = ' + total + (ok ? '  {n}HIDDEN{/}' : '  {o}SEEN{/}')];
    if (both && D.textWidth(both) <= D.W - 24) lines.push('{g}' + beat + '{/}   {o}' + seen + '{/}'); // (one line if the two fit it: the words across the top hold four)
    else { if (beat) lines.push('{g}' + beat + '{/}'); if (seen) lines.push('{o}' + seen + '{/}'); }
    if (ok) {
      lines.push('{g}Hidden till the end of ' + (n > 2 ? 'the turn after next' : 'the next turn') + ' or the first attack: advantage, which disadvantage cancels.{/}'); // (rules.js RU.edges: the unseen attacker's advantage and the dark's disadvantage cancel)
      if (sneaky) lines.push('{g}Sneak Attack with advantage, or an ally by the target and no disadvantage.{/}');
    }
    this.card(lines);
    if (D.spr.anim(u.sheet, 'hide')) { u.anim = 'hide'; u.animT = this.t; }
    yield 30;
  };
  // no cone and no light's bonus on a lineup hider (Griz, 11-01: "without sight-cone grid modifiers"): battle.js nearOf, which spots / lostCover / findsHidden and a foe's Search
  // (battle.js search) read, answers nothing for one hidden here -- so only the roll against the passive Perception, above, and a Search's own contest decide it
  var near0 = Battle.prototype.nearOf;
  Battle.prototype.nearOf = function (w, u) { if (this.simple && u && u.conds && u.conds.hidden && u.conds.hidden.simple) return null; return near0.apply(this, arguments); };

  // ------------------------------------------------------------------ THE SPELL EFFECT SCALER (his "probably need to have a 'spell effect scaler' accompanying simple
  // combat"; the seat's lean, RULED 10-21 on his "yes to the simple fight leans"): an area is aimed at one creature, and takes it and the nearest standing of its side
  // -- the first game's counts (js/battle.js: a cone 3, a line 4, a wide burst every one), read off the grid's template: a cone, a cube, a wave or round the caster 3;
  // a line 4; a sphere of 15 ft or more, a cube of 20 ft or more, every one of that side; a smaller sphere 3. Both sides alike: a foe's Fireball takes the party, never
  // its own
  S.AREA = { cone: 3, cube: 3, wave: 3, around: 3, line: 4, sphere: 3, bigSphere: 15, bigCube: 20 };
  S.areaCount = function (g) {
    if (g.shape === 'sphere' && (g.r || 0) >= S.AREA.bigSphere) return 99;
    if (g.shape === 'cube' && (g.size || 0) >= S.AREA.bigCube) return 99;
    return S.AREA[g.shape] || 3;
  };
  S.areaUnits = function (B, u, g, cx, cy) {
    var live = function (w) { return G.standing(w) && !w.object && !w.left && !w.ethereal; }, pick = null;
    if (g.shape === 'around') pick = B.units.filter(function (w) { return G.hostile(u, w) && live(w); }).sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); })[0];
    else {
      pick = G.occupant(cx, cy); if (pick && (pick === u && /^(cone|line|wave)$/.test(g.shape))) pick = null;
      if (!pick || !live(pick)) pick = B.units.filter(function (w) { return live(w) && !(w === u && /^(cone|line|wave)$/.test(g.shape)); })
        .sort(function (a, b) { return (Math.abs(a.x - cx) + Math.abs(a.y - cy)) - (Math.abs(b.x - cx) + Math.abs(b.y - cy)); })[0];
    }
    if (!pick) return [];
    var side = B.units.filter(function (w) { return w.side === pick.side && live(w) && w !== pick; }).sort(function (a, b) { return G.dist(pick, a) - G.dist(pick, b); });
    return [pick].concat(side).slice(0, S.areaCount(g));
  };
  var area0 = D.magic.area;
  D.magic.area = function (u, g, cx, cy, cz) {
    var B = D.battle;
    if (!B || !B.simple || !g || !/^(sphere|cube|cone|line|wave|around)$/.test(g.shape)) return area0.apply(this, arguments);
    var out = []; S.areaUnits(B, u, g, cx, cy).forEach(function (w) { G.foot(w).forEach(function (q) { out.push(q); }); });
    return out;
  };
  // the standing foes of u, the nearest the one w first (a tie, the top of the screen first)
  function nearestTo(B, u, w) { return S.foes(B, u).filter(function (x) { return x !== w; }).sort(function (a, b) { return G.dist(w, a) - G.dist(w, b); }); }
  // ACID SPLASH as the first game's (his "go ahead and let acid splash work like 8 bit in the simple", 10-22): the one aimed at and the standing foe nearest it, however
  // far -- the lineup stands the small foes 10 ft apart, so the SRD's "within 5 feet of each other" took one. The full grid keeps the 5 ft (magic.js M.splashSecond)
  var splash0 = D.magic.splashSecond;
  D.magic.splashSecond = function (B, u, first) { return B && B.simple ? nearestTo(B, u, first)[0] || null : splash0.apply(this, arguments); };
  // THE SPARE BEAM (his "scorching ray peter's out when it kills its targets when he has beams left - since he doesn't get to pick more than one target, the rest of the
  // beams should find their own if a nearby target dies", 10-22): a ray or a beam whose one fell before it flew goes at the standing foe nearest it -- Scorching Ray and
  // Eldritch Blast (magic.js M.spareRay; the full grid's hand aims each)
  var spare0 = D.magic.spareRay;
  D.magic.spareRay = function (B, u, gone) { return B && B.simple ? nearestTo(B, u, gone)[0] || null : spare0.apply(this, arguments); };

  // ------------------------------------------------------------------ the hand's turn: the commands, the lists, the targets (the first game's battle, js/battle.js heroTurn)
  function T_(u) { return u.turn || {}; }
  S.acts = function (u) { var T = T_(u); return T.action > 0 || T.attacksLeft > 0 || T.hasteAction > 0; };
  S.cmd = function (B, u, id) { return B.commands(u).filter(function (c) { return c.id === id; })[0] || null; };
  function live(w) { return G.standing(w) && !w.object && !w.left && !w.ethereal; }
  // (a rider is no target of its own -- it goes with the one it rides -- but one attached to its prey is: an attached stirge, battle.js mount -- 10-28 later, his "can't seem to
  // target an attached stirge in simple fight with mouse"; a lone one had emptied the list, and autoNext ended every hero's turn)
  function aimable(w) { return !w.riding || !!w.attached; }
  S.foes = function (B, u) { return B.units.filter(function (w) { return G.hostile(u, w) && live(w) && aimable(w); }).sort(function (a, b) { var ha = S.homeOf(B, a), hb = S.homeOf(B, b); return (ha[0] + ha[1]) - (hb[0] + hb[1]) || (hb[0] - hb[1]) - (ha[0] - ha[1]); }); }; // (top of the screen first)
  S.friends = function (B, u, down) { return B.units.filter(function (w) { return w.side === u.side && G.present(w) && !w.object && !w.left && !w.familiar && (down || w.hp > 0); }); };
  function nearestFoe(B, u, t) { var fs = S.foes(B, u); if (t) fs.sort(function (a, b) { return G.dist(t, a) - G.dist(t, b); }); return fs[0] || null; }
  // the action spent, is a bonus action (or ACTION SURGE) still worth the menu? (his "yes to the simple fight leans": Cunning Action and Healing Word after the
  // swing, the SRD's bonus action any time in the turn). Second Wind at full health keeps no one waiting
  S.bonusLeft = function (B, u) {
    var T = T_(u), sg = S.cmd(B, u, 'surge');
    if (sg && sg.ok && S.foes(B, u).length) return true;
    if (!(T.bonus > 0) || !S.foes(B, u).length) return false;
    var off = S.cmd(B, u, 'offhand');
    if (S.offOk(off)) return true;
    if (S.spells(B, u).some(function (e) { return e.ok && /bonus/.test(e.right); })) return true;
    if (S.items(B, u).some(function (e) { return e.ok && e.right === 'bonus'; })) return true;
    return S.skills(B, u).some(function (e) { return e.ok && e.right === 'bonus' && !(e.c.id === 'secondwind' && u.hp >= u.maxhp); });
  };
  // what follows a command by itself: FIGHT's attacks left at the one picked (the next nearest if it fell); the action spent and no bonus action worth the menu,
  // the turn ends. null: the hand is asked
  // OFF HAND, lit as the grid lights it -- or with no foe in reach, which the simple fight closes (S.closeIn, the exec above)
  S.offOk = function (off) { return !!off && (!!off.ok || /^no foe in reach/.test(off.why || '')); };
  S.autoNext = function (B, u) {
    var m = S.menu(B, u), T = T_(u), fought = false;
    if (m.fight) {
      if (T.attacksLeft > 0 && T.attacksLeft !== m.left0) { var t = live(m.fight) ? m.fight : nearestFoe(B, u, m.fight); if (t) { m.fight = t; m.left0 = T.attacksLeft; return { do: 'attack', target: t }; } }
      m.lastPick = m.fight; m.fight = null; fought = true;
    }
    if (!S.foes(B, u).length) return { do: 'end' };
    if (!S.acts(u)) { if (m.after == null) m.after = S.bonusLeft(B, u); if (!m.after) return { do: 'end' }; }
    // THE OFF HAND RIGHT AFTER FIGHT (2026-11-25, Griz: "38 - yes", on the 11-22 tab's lean -- his "off-hand attack after attack to click like 'fight' does"): the Attack's blows
    // done and the bonus swing open, its foe pick opens at once -- one click on a foe swings it; END TURN in the pick declines it, BACK goes to the column (MAGIC, SKILL, ITEM)
    if (fought && !S.acts(u)) S.offPick(B, u);
    return null;
  };
  S.offPick = function (B, u) {
    var off = S.cmd(B, u, 'offhand'); if (!S.offOk(off) || !S.foes(B, u).length) return false;
    var offW = /^BONUS ATTACK/.test(off.label) ? 'MAIN HAND' : 'OFF HAND';
    S.pickFoe(B, u, offW, null, function (t) { return { do: 'offhand', target: t }; });
    var m = S.menu(B, u); if (m.mode === 'pick') m.pick.endTurn = true;
    return true;
  };
  S.menu = function (B, u) {
    var m = B.simple.m;
    if (!m || m.u !== u) m = B.simple.m = { u: u, mode: 'cmd', sel: B.simple.last[u.id] || 0, stack: [], t0: B.t };
    return m;
  };
  // the column's commands: the first game's five while the action is left -- FIGHT, MAGIC, SKILL, ITEM, RUN; after it, what a bonus action can do -- OFF HAND (the
  // second weapon's swing), MAGIC, SKILL, ITEM -- and END TURN
  S.root = function (B, u) {
    var T = T_(u), mg = S.spells(B, u), sk = S.skills(B, u), it = S.items(B, u), fast = u.subclass === 'Thief' && T.bonus > 0;
    // (MAGIC's slots in the grid's words, over its list and in its grey: 11-05, the tuesday-grid seat -- Griz, Tuesday 21: "Slots remaining on simple fight 'magic' menu"; the
    // grid's "slots L1 0/3" since d7489168, js/ui.js UI.slotLine, and SPELLS greyed with "no spell slots left (a rest brings them back)", js/battle.js commands)
    var sp0 = S.cmd(B, u, 'spells'), mgWhy = sp0 && !sp0.ok && /spell slots left/.test(sp0.why || '') && !mg.some(function (e) { return e.ok; }) ? sp0.why : mg.length ? 'nothing castable now' : 'no spells';
    var MAGIC = { label: 'MAGIC', ok: mg.some(function (e) { return e.ok; }), why: mgWhy, go: function () { S.openList(B, u, S.magicTitle(u), mg); } };
    var SKILL = { label: 'SKILL', ok: sk.some(function (e) { return e.ok; }), why: 'nothing to use now', go: function () { S.openList(B, u, 'SKILL', sk); } };
    var ITEM = { label: 'ITEM', right: fast ? 'bonus' : '', ok: it.some(function (e) { return e.ok; }), why: it.length ? 'nothing usable now' : 'nothing in the pack for a fight', go: function () { S.openList(B, u, 'ITEM', it); } };
    if (!S.acts(u)) {
      var off = S.cmd(B, u, 'offhand');
      var offW = off && /^BONUS ATTACK/.test(off.label) ? 'MAIN HAND' : 'OFF HAND'; // (the other hand's bonus attack, 11-21: the main hand's after an off-hand throw)
      return (off ? [{ label: offW, right: 'bonus', ok: S.offOk(off), why: off.why, go: function () { S.pickFoe(B, u, offW, null, function (t) { return { do: 'offhand', target: t }; }); } }] : [])
        .concat([MAGIC, SKILL, ITEM, { label: 'END TURN', ok: true, go: function () { S.send(B, u, { do: 'end' }); } }]);
    }
    return [
      { label: 'FIGHT', ok: !!S.foes(B, u).length, why: 'no foe standing', go: function () { S.pickFoe(B, u, 'FIGHT', null, function (t) { return S.fightCmd(B, u, t); }); } },
      MAGIC, SKILL, ITEM,
      { label: 'RUN', ok: B.takesParty(), why: 'there is no running from this', go: function () { S.send(B, u, { do: 'simplerun' }); } }
    ];
  };
  // ---- FIGHT
  S.fightCmd = function (B, u, t) { var m = S.menu(B, u); m.fight = t; m.left0 = null; return { do: Battle.twinOpen && Battle.twinOpen(u) ? 'twinstrike' : 'attack', target: t }; }; // (FIGHT's first blow a TWIN STRIKE for its pair, the rest one weapon each: 11-03 night)
  // ---- MAGIC: the grid's own list (js/magic.js M.list) with range and reach let go -- a spell aimed at one creature, any one of the kind it takes
  var AIMS = { self: 'none', around: 'none', single: 'side', touch: 'friend', attack: 'foe', rays: 'foe', darts: 'foe', splash: 'foe', sphere: 'side', cube: 'side', cone: 'foe', line: 'foe', wave: 'foe', allies: 'friends' };
  // whom a spell offers, in the order the list shows them: the foes for a harm (an area with no side named is a harm -- Fireball offered our own first, and the
  // first pick burned the caster: 10-21, the seat's own walk), our own for a help -- a heal, a buff, a cure, a shape -- and a summons or a ground set by our own
  var HELPS = { heal: 1, buff: 1, cure: 1, shape: 1 }, OURS = { summon: 1, ground: 1 };
  // THE SIGHT A SPELL ASKS (11-05, the tuesday-grid seat on the lanes desk's word -- Griz, his 10-31 playthrough, Tuesday 17: "Is aurdin supposed to be able to shoot the acid
  // spells or only firebolt in the dark?"; RULED, the lean): a spell whose SRD 5.1 words name "a creature you can see" (data/spells.js `see`: Hold Person, Bane, Enlarge, Magic
  // Missile...) takes only one its caster sees, as on the grid (js/magic.js M.targetOK) -- a friend or a foe, by the grid's own M.sees. The rest keep the simple fight's guess-free
  // pick: Acid Splash, Fire Bolt, Ray of Frost at a foe unseen, where the grid asks its square be guessed (M.guessDark) -- range and reach let go. Magic Missile at the dark
  // (M.missileDark: the rule or the fight's darkness) still flies at one in the dark, the fog, the cloud. An area's point is not asked, as the grid asks it of none (M.targetOK's
  // shapes alone); Bane's three and Mass Healing Word's six are the ones seen (S.spellCmd)
  var SEEN = { single: 1, attack: 1, rays: 1, darts: 1, splash: 1, allies: 1, touch: 1 };
  S.seen = function (B, u, g, w) {
    if (!g || !g.see || g.swing || w === u || !SEEN[g.shape] || D.magic.sees(B, u, w)) return true;
    if (g.shape === 'darts' && G.hostile(u, w) && (D.RULES.missilesAtTheDark || (B.fight && B.fight.gimmick === 'darkness'))) { var v = D.magic.seeWhy(B, u, w); return /^(dark|darkness|fog|the cloud|sleet)$/.test(v.why || ''); }
    return false;
  };
  S.targets = function (B, u, g, sp, blind) {
    var kind = AIMS[g.shape], k = (sp && sp.kind) || '';
    if (kind === 'none' || kind === 'friends') return [];
    var ok = function (w) { return G.present(w) && !w.left && !w.ethereal; }, eye = function (w) { return blind || S.seen(B, u, g, w); }; // (blind: who it would take with sight let go -- the greyed row's words, S.spells)
    if (kind === 'friend') return S.friends(B, u, true).filter(function (w) { return (!w.object || g.obj) && !D.magic.targetWhy(u, g, w, B) && eye(w); });
    var foes = S.foes(B, u).filter(function (w) { return D.magic.targetKind(B, u, g, w) && eye(w); }), ours = S.friends(B, u, HELPS[k] && k !== 'buff').filter(function (w) { return ok(w) && D.magic.targetKind(B, u, g, w) && eye(w); });
    if (kind === 'foe' || g.side === 'foe') return foes;
    if (g.side === 'ally' || OURS[k]) return ours;
    if (HELPS[k]) return ours.concat(foes);
    if (g.side === 'any' || g.shape === 'single') return foes.concat(ours);
    return foes;
  };
  S.spells = function (B, u) {
    if (!u.known || !u.known.length) return [];
    return D.magic.list(B, u, { anyTarget: true }).map(function (e) {
      var g = e.g, kind = AIMS[g.shape], why = e.why, ok = e.ok;
      if (!kind) { ok = false; why = why || 'aimed on the full grid'; }
      else if (ok && kind !== 'none' && kind !== 'friends' && !S.targets(B, u, g, e.sp).length) { ok = false; why = S.targets(B, u, g, e.sp, true).length ? 'no one in sight it takes (the spell asks for one you can see)' : 'no one here it takes'; }
      else if (ok && g.shape === 'allies' && g.see && g.side === 'foe' && !S.foes(B, u).some(function (w) { return S.seen(B, u, g, w); })) { ok = false; why = 'no foe in sight (the spell asks for ones you can see)'; } // (Bane in the dark)
      var rst = S.roostOf(B, function () { return D.magic.summary(e, u); });
      return { label: e.name.toUpperCase(), right: rst ? 'ROOST' : (g.time === 'B' ? 'bonus ' : '') + (e.level ? 'L' + e.level : ''), roost: rst, ok: ok, why: why, e: e,
        go: function () { if (e.levels.length > 1) S.openSlots(B, u, e); else S.aimSpell(B, u, e, e.slot); } };
    });
  };
  S.openSlots = function (B, u, e) {
    S.openList(B, u, e.name.toUpperCase() + ': AT WHAT LEVEL?', e.levels.map(function (L) { var mx = u.slotsMax && u.slotsMax[L - 1]; return { label: 'LEVEL ' + L, right: (u.slots[L - 1] || 0) + (mx != null ? '/' + mx : '') + ' left', ok: true, go: function () { S.aimSpell(B, u, e, L); } }; }));
  };
  // MAGIC's title with the slots left of their most, as the grid's SPELLS list says them ("MAGIC   slots L1 0/3 L2 1/2"; the short form where it runs past the window: UI.slotLine)
  S.LISTW = 236; // (the list's window, S.drawList)
  S.magicTitle = function (u) { var sl = u.slots && u.slots.length && UI.slotLine ? UI.slotLine(u, S.LISTW - 16 - D.textWidth('MAGIC   ')) : ''; return 'MAGIC' + (sl ? '   ' + sl : ''); };
  S.spellCmd = function (B, u, e, slot, t) {
    var g = e.g, n = (g.n || 1) + Math.max(0, slot - (e.level || 0)), c = { do: 'cast', id: e.id, slot: slot };
    if (g.shape === 'self') c.target = u;
    else if (g.shape === 'around') { var f = nearestFoe(B, u, u); c.target = f ? { x: f.x, y: f.y } : { x: u.x, y: u.y }; }
    else if (g.shape === 'allies') { var eyeA = function (w) { return S.seen(B, u, g, w); }, fr = S.friends(B, u).filter(function (w) { return !D.magic.targetWhy(u, g, w, B) && eyeA(w); }); if (e.id === 'bless' || g.side !== 'foe') fr.sort(function (a, b) { return (b === u) - (a === u); }); c.target = { units: (g.side === 'foe' ? S.foes(B, u).filter(eyeA) : fr).slice(0, n) }; } // (eyeA: the ones seen, for a spell that asks it -- Bane, Mass Healing Word)
    else if (g.shape === 'rays' || g.shape === 'darts') { var us = []; for (var k = 0; k < n; k++) us.push(t); c.target = { units: us }; } // (all at the one: his "spell targeting is single foe")
    else if (/^(sphere|cube|cone|line|wave)$/.test(g.shape)) c.target = { x: t.x, y: t.y, z: D.magic.aimAt(t, g) };
    else c.target = t;
    if (t && t !== u && D.magic.touchRange(g)) S.closeIn(B, u, t, 5, false); // (a touch: from beside the one touched)
    return c;
  };
  S.aimSpell = function (B, u, e, slot) {
    var kind = AIMS[e.g.shape];
    if (kind === 'none' || kind === 'friends') return S.send(B, u, S.spellCmd(B, u, e, slot, null));
    S.pickFrom(B, u, e.name.toUpperCase() + (e.level ? ' (L' + slot + ')' : ''), S.targets(B, u, e.g, e.sp), function (t) { return S.spellCmd(B, u, e, slot, t); });
  };
  // ---- ITEM: the grid's own list (battle.js itemList)
  S.items = function (B, u) {
    return B.itemList(u).map(function (e) {
      var fx = e.use && e.use.effect, ok = e.ok, why = e.why;
      if (fx === 'rope' || /torch|lantern/.test(e.id) && fx !== 'light') { ok = false; why = why || 'used on the full grid'; }
      return { label: String(e.name).toUpperCase() + (e.n > 1 ? ' x' + e.n : ''), right: e.cost === 'B' ? 'bonus' : '', ok: ok, why: why, go: function () { S.aimItem(B, u, e); } };
    });
  };
  S.itemCmd = function (B, u, e, t) { if (t && t !== u) S.closeIn(B, u, t, 5, false); return { do: 'item', id: e.id, target: t, putAway: !!e.putAway, cost: e.cost }; };
  S.aimItem = function (B, u, e) {
    var fx = e.use && e.use.effect;
    if (fx === 'bucket' || fx === 'light' || fx === 'fortify') return S.send(B, u, S.itemCmd(B, u, e, u));
    // (a healing potion to one who is down too: it heals them and they come round, as on the grid -- battle.js itemOk; 10-28 later, his "it seems we've inherited the non-SRD
    // 'must have a healer's kit to rez' in the glowseep?")
    var list = fx === 'damage' || fx === 'mirror' ? S.foes(B, u) : fx === 'revive' ? S.friends(B, u, true).filter(function (w) { return w.hp <= 0; }) : fx === 'heal' ? S.friends(B, u, true) : S.friends(B, u);
    S.pickFrom(B, u, e.name.toUpperCase(), list, function (t) { return S.itemCmd(B, u, e, t); });
  };
  // a row that brings the roost down (10-29, Griz's play record: SACRED WEAPON taken under the dens' roost ended the run at one click -- the grid's ring says "BRIGHT LIGHT, UNDER
  // THE ROOST" on it, and this list said nothing): marked ROOST on its right in red, as the first game offers a fire under the roost (RULED 10-03, Griz: "offered; it is fire, and
  // the roost's law is the player's choice with the consequence") -- by the grid's own words for the row, its note or a spell's summary
  S.ROOSTCOL = '#f87858';
  S.roostOf = function (B, txt) { if (!(B.fight && B.fight.roost)) return false; var t = ''; try { t = txt() || ''; } catch (e) { } return /UNDER THE ROOST/.test(t); };
  // ---- SKILL: the grid's commands with no walk in them (battle.js commands) -- a feature aimed at one creature picks it
  var NOT = { attack: 1, skipattack: 1, spells: 1, items: 1, offhand: 1, end: 1, leave: 1, dash: 1, cdash: 1, disengage: 1, cdisengage: 1, ready: 1, stand: 1, land: 1, passage: 1, rope: 1, takerope: 1, ropeclimb: 1, cutrope: 1, bucketrope: 1, barreltorch: 1, throwtorch: 1, droptorch: 1, pickuptorch: 1, dashmove: 1, move: 1, drawoffhand: 1, putaway: 1 };
  var TOOLS = { shove: 'foe', grapple: 'foe', throw: 'foe', help: 'any', detach: 'friend', breaktendril: 'friend', pullout: 'friend', freenet: 'friend', lay: 'friend' }; // (freenet: FREE FROM THE NET, a dragger's -- nets-1125)
  S.skills = function (B, u) {
    var out = [];
    (function add(cs) { cs.forEach(function (c) { if (c.items) return add(c.items); if (!NOT[c.id] && !c.sub) out.push(c); }); })(B.commands(u));
    return out.map(function (c) {
      var aim = c.tool ? TOOLS[c.tool] : c.aim ? AIMS[c.aim.shape] : null, ok = c.ok, why = c.why;
      if ((c.tool && !aim) || (c.aim && !aim)) { ok = false; why = 'aimed on the full grid'; }
      else if (!ok && aim && /reach|beside (you|it)|in range|within \d+ ft/.test(why || '')) { ok = true; why = ''; } // (no one near: anyone strikes anyone, from beside them)
      var rst = S.roostOf(B, function () { return c.note; });
      return { label: c.label, right: rst ? 'ROOST' : c.cost === 'B' ? 'bonus' : c.cost === 'F' ? 'free' : '', roost: rst, ok: ok, why: why, c: c, go: function () { S.aimSkill(B, u, c, aim); } };
    });
  };
  S.skillCmd = function (B, u, c, t) {
    if (c.aim) { var e = { id: c.id, g: c.aim, level: 0 }, sc = S.spellCmd(B, u, e, 0, t); return { do: c.id, target: sc.target }; }
    if (t && t !== u && (c.tool && c.tool !== 'throw')) S.closeIn(B, u, t, G.reachOf(u), false);
    return t ? { do: c.id, target: t } : { do: c.id };
  };
  S.aimSkill = function (B, u, c, aim) {
    if (!aim || aim === 'none' || aim === 'friends') return S.send(B, u, S.skillCmd(B, u, c, null));
    var list = aim === 'foe' ? S.foes(B, u) : aim === 'friend' ? S.friends(B, u, true) : aim === 'any' ? S.foes(B, u).concat(S.friends(B, u, true).filter(function (w) { return w !== u; })) : c.aim ? S.targets(B, u, c.aim) : S.foes(B, u);
    S.pickFrom(B, u, c.label, list, function (t) { return S.skillCmd(B, u, c, t); });
  };

  // ------------------------------------------------------------------ the menu's modes: the column's commands, a list (MAGIC, ITEM, SKILL, a spell's levels), a target pick
  S.openList = function (B, u, title, items) { var m = S.menu(B, u); m.stack.push({ mode: m.mode, sel: m.sel, list: m.list, pick: m.pick }); var f = 0; items.some(function (e, i) { if (e.ok) { f = i; return true; } return false; }); m.mode = 'list'; m.list = { title: title, items: items, top: 0 }; m.sel = f; m.msg = null; D.sfx('confirm'); };
  S.pickFrom = function (B, u, title, cands, then) {
    var m = S.menu(B, u);
    if (!cands.length) { D.sfx('error'); m.msg = '{g}' + title.replace(/: .*$/, '') + ': no one here it takes.{/}'; refusedRec(B, u, title.replace(/: .*$/, '') + ': no one here it takes', title); return; }
    m.stack.push({ mode: m.mode, sel: m.sel, list: m.list, pick: m.pick });
    var i0 = cands.indexOf(m.lastPick); m.mode = 'pick'; m.pick = { title: title, cands: cands, then: then }; m.sel = i0 >= 0 ? i0 : 0; m.msg = null; D.sfx('confirm');
  };
  S.pickFoe = function (B, u, title, _, then) { S.pickFrom(B, u, title, S.foes(B, u), then); };
  S.back = function (B, u) { var m = S.menu(B, u), p = m.stack.pop(); if (!p) return; m.mode = p.mode; m.sel = p.sel; m.list = p.list; m.pick = p.pick; m.msg = null; D.sfx('cancel'); };
  S.send = function (B, u, cmd, auto) {
    var m = S.menu(B, u);
    if (!auto) { B.clearCards(); B.simple.last[u.id] = m.mode === 'cmd' && S.acts(u) ? m.sel : B.simple.last[u.id]; m.stack = []; m.mode = 'cmd'; m.list = null; m.pick = null; m.msg = null; m.sel = 0; }
    m.wait = true; m.root = null; m.after = null; B.answer(cmd);
  };
  S.rootOf = function (B, u) { var m = S.menu(B, u); if (!m.root) m.root = S.root(B, u); return m.root; }; // (built once a request: the lists ask the grid's rules)
  S.rows = function (B, u) { var m = S.menu(B, u); return m.mode === 'cmd' ? S.rootOf(B, u) : m.mode === 'list' ? m.list.items : []; };
  // a greyed row picked (or a pick with no one to take) is a step in the play record, as a refused click is on the full grid (js/record.js REC.refused, the play records lane 1, 11-03)
  function refusedRec(B, u, why, row) { if (B.rec && D.rec && D.rec.refused) { try { D.rec.refused(B, u, why, { tool: 'the column: ' + row }); } catch (e) { /* (the record must never stop the menu) */ } } }
  function choose(B, u, r) {
    var m = S.menu(B, u);
    if (!r) return;
    if (!r.ok) { D.sfx('error'); m.msg = '{g}' + r.label + ': ' + (r.why || 'not now') + '.{/}'; refusedRec(B, u, r.label + ': ' + (r.why || 'not now'), r.label); return; }
    if (m.mode === 'cmd' && S.acts(u)) B.simple.last[u.id] = m.sel;
    r.go();
  }
  function pickDone(B, u, t) { var m = S.menu(B, u); if (!t) return; m.lastPick = t; D.sfx('confirm'); S.send(B, u, m.pick.then(t)); }

  // ------------------------------------------------------------------ input: the keys and the mouse (UI.input, the turn's)
  function hit(r) { var mo = I.mouse; return mo.inside && mo.x >= r.x && mo.x < r.x + r.w && mo.y >= r.y && mo.y < r.y + r.h; }
  S.turnInput = function (B, u) {
    var m = S.menu(B, u);
    if (m.wait) return;
    var auto = S.autoNext(B, u); if (auto) { S.send(B, u, auto, true); return; }
    var rects = B.simple.rects || [], mo = I.mouse;
    if (m.mode === 'pick') {
      var C = m.pick.cands, n = C.length;
      if (I.repeat('up') || I.repeat('left')) { m.sel = (m.sel + n - 1) % n; D.sfx('cursor'); }
      if (I.repeat('down') || I.repeat('right')) { m.sel = (m.sel + 1) % n; D.sfx('cursor'); }
      var over = S.unitAt(B, mo.x, mo.y, C), row = rects.filter(function (r) { return r.kind === 'pick' && hit(r); })[0], back = rects.filter(function (r) { return r.kind === 'back' && hit(r); })[0], party = rects.filter(function (r) { return r.kind === 'party' && hit(r) && C.indexOf(r.u) >= 0; })[0];
      var endB = m.pick.endTurn ? rects.filter(function (r) { return r.kind === 'endturn' && hit(r); })[0] : null; // (the off hand's pick after FIGHT: END TURN declines it -- S.offPick, 11-25)
      if (mo.moved) { if (over) m.sel = C.indexOf(over); else if (row) m.sel = row.i; else if (party) m.sel = C.indexOf(party.u); }
      if (mo.click) { if (endB) { D.sfx('confirm'); return S.send(B, u, { do: 'end' }); } if (back) return S.back(B, u); if (over) return pickDone(B, u, over); if (row) return pickDone(B, u, C[row.i]); if (party) return pickDone(B, u, party.u); }
      if (m.pick.endTurn && I.pressed('end')) { D.sfx('confirm'); return S.send(B, u, { do: 'end' }); }
      if (mo.rclick || I.pressed('b')) return S.back(B, u);
      if (I.pressed('a')) return pickDone(B, u, C[m.sel]);
      return;
    }
    var rows = S.rows(B, u), N = rows.length;
    if (!N) return;
    if (m.sel >= N) m.sel = N - 1;
    if (I.repeat('up')) { m.sel = (m.sel + N - 1) % N; m.msg = null; D.sfx('cursor'); }
    if (I.repeat('down')) { m.sel = (m.sel + 1) % N; m.msg = null; D.sfx('cursor'); }
    if (m.mode === 'list' && mo.wheel) { m.sel = Math.max(0, Math.min(N - 1, m.sel + (mo.wheel > 0 ? 1 : -1))); }
    var hr = rects.filter(function (r) { return r.kind === 'row' && hit(r); })[0], hb = rects.filter(function (r) { return r.kind === 'back' && hit(r); })[0];
    if (hr && mo.moved && hr.i !== m.sel) { m.sel = hr.i; D.sfx('cursor'); }
    for (var k = 1; k <= 9; k++) if (I.pressed('n' + k) && rows[k - 1]) { m.sel = k - 1; return choose(B, u, rows[k - 1]); }
    // a foe clicked while FIGHT is the lit choice: FIGHT at that one, the command and its pick in the one click (10-27, his eye on the Glowseep: "clicking on an enemy when
    // 'fight' is highlighted should function like clicking 'fight' in the menu (simple combat)") -- the arrow over the one under the mouse first (S.draw)
    var lit = m.mode === 'cmd' ? rows[m.sel] : null, fo = lit && lit.label === 'FIGHT' && lit.ok && !hr && !hb && mo.inside ? S.unitAt(B, mo.x, mo.y, S.foes(B, u)) : null;
    m.hoverFoe = fo;
    if (mo.click && fo) { B.simple.last[u.id] = m.sel; m.lastPick = fo; D.sfx('confirm'); return S.send(B, u, S.fightCmd(B, u, fo)); }
    if (mo.click) { if (hb) return S.back(B, u); if (hr) { m.sel = hr.i; return choose(B, u, rows[hr.i]); } }
    if (I.pressed('a')) return choose(B, u, rows[m.sel]);
    if ((I.pressed('b') || mo.rclick) && m.mode === 'list') return S.back(B, u);
    // the mouse's own right button on the root column ends the turn (10-28 later, his "Right-click as 'end turn' in simple fight mode": rbtn, not rclick, which the pad's INFO sets
    // too -- js/core.js); in a list it backs out, as above. With the Action untaken it asks first, the grid's END TURN card, and the right button again ends it, X keeps
    // it; the Action taken, it ends at once (10-29, his "right-click to end turn (with warning)", then "have warn on 'no action taken'": js/ui.js UI.askEnd)
    // asked, the right button keeps the turn as X does, and SPACE or the pad's Y ends it (10-30, his "don't let right-click on the warning = yes to end turn warning (other
    // popup it means no)" -- with the Action left the column has no END TURN, so SPACE answers this card alone)
    if (B.endAsk && B.endAsk === B.req && (I.pressed('b') || mo.rclick) && m.mode === 'cmd') { D.sfx('cancel'); B.endAsk = null; B.clearCards(); return; }
    if (B.endAsk && B.endAsk === B.req && I.pressed('end') && m.mode === 'cmd') { B.endAsk = null; B.clearCards(); B.simple.last[u.id] = m.sel; D.sfx('confirm'); return S.send(B, u, { do: 'end' }); }
    if (mo.rbtn && m.mode === 'cmd') { if (UI.askEnd(B, u, 'simple')) { m.msg = null; return; } B.simple.last[u.id] = m.sel; D.sfx('confirm'); return S.send(B, u, { do: 'end' }); }
  };
  var in0 = UI.input;
  UI.input = function (B, req) {
    if (!B.simple) return in0.apply(this, arguments);
    if (req && req.turn && !B.menu) return S.turnInput(B, req.turn);
    var my = I.mouse.y; I.mouse.y = my - OFF; // (the grid's own windows -- a prompt, the entry card -- are drawn a band lower: S.draw)
    try { return in0.apply(this, arguments); } finally { I.mouse.y = my; }
  };
  var or0 = UI.onRequest;
  UI.onRequest = function (B, req) { var r = or0.apply(this, arguments); if (B.simple && req && req.turn) { var m = S.menu(B, req.turn); m.wait = false; m.root = null; } return r; };

  // ------------------------------------------------------------------ the picture's camera: the lineup in the middle of the picture, held still, a step further out than
  // the deepest zoom it fits at (his "we're going to have to zoom out at least a step"); the wheel over the picture steps it in or out, crisp steps only
  S.PIC = function () { return { x: 0, y: OFF + 14, w: PX0, h: D.H - OFF - 14 }; }; // (the picture: left of the column, under the words and the turn order)
  S.ZOOMS = function () { var R = D.R || 1, out = []; for (var k = R; k >= 1; k--) if (k / R >= 0.24) out.push(k / R); if (out.length < 2) out.push(0.5); return out; }; // (1 down to a quarter: whole pixels at the backing scale -- a half at scale 1, as the grid's own steps, js/ui.js zooms)
  S.camera = function (B) {
    var iso = D.iso, c = B.simple.cam, Z = S.ZOOMS(), P = S.PIC();
    if (!c || c.R !== (D.R || 1)) {
      var mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9;
      B.units.forEach(function (u) {
        if (!G.present(u) || u.left || u.object) return;
        var h = S.homeOf(B, u), s = u.size || 1, p = iso.center(h[0] + (s - 1) / 2, h[1] + (s - 1) / 2, 0), top = (D.spr.unitTop ? D.spr.unitTop(u) : 40) || 40, hw = 18 * s;
        mnx = Math.min(mnx, p.x - hw); mxx = Math.max(mxx, p.x + hw); mny = Math.min(mny, p.y - top - 6); mxy = Math.max(mxy, p.y + 10 * s);
      });
      if (mnx > mxx) { var p0 = iso.center(S.C[0], S.C[1], 0); mnx = p0.x - 100; mxx = p0.x + 100; mny = p0.y - 80; mxy = p0.y + 80; }
      // (the fronts by the rule, 8 squares since 11-05 night (S.FIXED): the deepest step that holds the lineup with a margin, and the wheel from there -- the desk's word, "no side-by-side zoom
      // variants"; the lineup as drawn, the Hex's sand and a set fight, a step further out as before: B.simple.gap, S.GAP's at the fight's start)
      var gp = B.simple.gap || S.GAP, wide = gp.d > S.HELD[gp.v || S.layout], mg = wide ? 14 : 0, fit = Math.min(P.w / (mxx - mnx + 2 * mg), P.h / (mxy - mny + mg)), i = 0;
      while (i < Z.length - 1 && Z[i] > fit) i++;
      c = B.simple.cam = { R: D.R || 1, i: Math.min(Z.length - 1, i + (wide ? 0 : 1)), wx: (mnx + mxx) / 2, wy: (mny + mxy) / 2 };
    }
    var mo = I.mouse;
    if (mo.wheel && mo.inside && mo.x < P.x + P.w && mo.y >= P.y && !(B.simple.m && B.simple.m.mode === 'list')) { c.i = Math.max(0, Math.min(Z.length - 1, c.i + (mo.wheel > 0 ? 1 : -1))); mo.wheel = 0; }
    var z = Z[c.i];
    // the screen's middle of the picture: the world drawn a band down (S.draw), so its y is the band's
    iso.zoom = z; iso.cam.x = Math.round(c.wx - (P.x + P.w / 2 - D.W / 2) / z); iso.cam.y = Math.round(c.wy - (P.y + P.h / 2 - OFF - D.H / 2) / z);
  };
  // the screen point a unit is drawn at (its feet), and the one under the mouse among `cands`
  S.screenOf = function (B, u) { var d = u.drawAt || u, s = u.size || 1, p = D.iso.center(d.x + (s - 1) / 2, d.y + (s - 1) / 2, G.gzAt(u, Math.round(d.x), Math.round(d.y))), q = D.iso.toScreen(p.x, p.y); return { x: q.x, y: q.y + OFF }; };
  S.unitAt = function (B, mx, my, cands) {
    if (my < OFF || mx >= PX0) return null;
    var z = D.iso.zoom, best = null, bd = 1e9;
    (cands || B.units).forEach(function (u) {
      // (a rider -- an attached stirge -- is drawn on the one it rides, not on a square of its own: picked anywhere on that figure, 10-28 later, his "can't seem to target an
      // attached stirge in simple fight with mouse"; its own box sat at the host's feet at a stirge's height)
      var hb = u.riding && u.master ? u.master : u, p = S.screenOf(B, hb), top = (hb.hp > 0 && D.spr.unitTop ? D.spr.unitTop(hb) : 16) * z, hw = 12 * (hb.size || 1) * z;
      if (mx < p.x - hw || mx > p.x + hw || my < p.y - top || my > p.y + 6 * z) return;
      var d = Math.abs(mx - p.x) + Math.abs(my - (p.y - top / 2)) * 0.5; if (d < bd) { bd = d; best = u; }
    });
    return best;
  };

  // ------------------------------------------------------------------ the draw: the grid's picture a band down, the words over it, the 8-bit's windows down the right
  var draw0 = UI.drawBattle;
  UI.drawBattle = function (ctx, B) {
    if (!B.o || !B.o.simple) return draw0.apply(this, arguments);
    if (!B.simple) S.setup(B);
    S.place(B); S.camera(B);
    var req = B.req, cards = B.cards, cur = B.cursor, cine = B.cine, ins = I.mouse.inside, act = B.active, mnu = B.menu; B.menu = null; // (the M menu drawn after, unshifted: below)
    B.req = null; B.cards = []; B.cursor = { x: -99, y: -99 }; B.cine = true; I.mouse.inside = false; B.active = null; // (no ring, bar, strip, cursor, active square, hover or cards of the grid's: the windows, the words and the turn order are this file's)
    ctx.save(); ctx.translate(0, OFF);
    try { draw0.call(this, ctx, B); } finally { ctx.restore(); B.req = req; B.cards = cards; B.cursor = cur; B.cine = cine; I.mouse.inside = ins; B.active = act; B.menu = mnu; }
    S.draw(ctx, B);
    // the M menu where its keys and its mouse look for it (11-15, Griz: "It's the main menu that's problematic when opened during a simple fight. the place you actually hover the
    // mouse to get the 'hovering on menu item' effects is misplaced"): it was drawn inside the picture's band, OFF lower, and read the mouse unshifted (js/ui.js menuInput)
    if (mnu && mnu.m && UI.drawMenu) UI.drawMenu(ctx, mnu.m);
    var my = I.mouse.y;
    if (req && req.victory && UI.victory) UI.victory(ctx, B, req.victory); // (the VICTORY panel, 11-05: the middle of the whole screen, over the windows)
    else if (req && (req.prompt || req.entry || req.scene) && UI.drawReq) { // (the grid's own window -- a prompt, the entry card -- over the windows, a band lower as the picture is)
      I.mouse.y = my - OFF; ctx.save(); ctx.translate(0, OFF);
      try { UI.drawReq(ctx, B, req); } finally { ctx.restore(); I.mouse.y = my; }
    }
  };
  S.banner = function (B) {
    var m = B.simple.m, act = B.simple.act, now = (B.cards || []).filter(function (c) { return B.t - c.t0 < c.life && (!m || c.t0 >= m.t0); }), c = now[now.length - 1];
    if (m && m.msg) return [m.msg];
    if (m && !m.wait && m.mode === 'pick') return ['{y}' + m.pick.title + '{/}: click the one -- or the arrows and E; right-click or X, back' + (m.pick.endTurn ? '; END TURN declines' : '')];
    if (c) return B.result && D.roam && D.roam.wrap ? D.roam.wrap(c.lines, D.W - 16).slice(0, 12) : c.lines.slice(0, 4); // (the fight's last card whole, wrapped: its victory, the XP and the spoils -- 10-29, js/battle.js finish's o.payNow)
    if (m && !m.wait) return [!S.acts(m.u) ? '{y}' + m.u.name + '{/}: the action is spent -- a bonus action, or END TURN' : m.u.name];
    return act ? [act.side === 'party' ? act.name : '{r}' + (B.shortName ? B.shortName(act) : act.name) + '{/}'] : [''];
  };
  function fit(s, w) { s = String(s); if (D.textWidth(s) <= w) return s; while (s.length > 3 && D.textWidth(s + '…') > w) s = s.slice(0, -1); return s + '…'; }
  // the column: the four's hit points at its head, guests under them; the commands (or the foes' names between turns) at its foot
  S.COL = function (B) {
    var guests = B.units.filter(function (w) { return w.side === 'party' && (w.guest || w.ally || w.summon) && !w.familiar && !w.object && !w.left && !w.dead; }).slice(0, 6);
    var ph = 6 + 4 * 16, gh = guests.length ? 6 + guests.length * 11 : 0, rowsN = 5, ch = 8 + rowsN * 12, fy = OFF + ph + gh; // (tight: his "menus have a lot of buffer space, we could make more room for combat")
    return { x: PX0, w: RW, party: { y: OFF, h: ph }, guests: { y: OFF + ph, h: gh, list: guests }, foes: { y: fy, h: D.H - ch - fy }, cmds: { y: D.H - ch, h: ch } };
  };
  S.draw = function (ctx, B) {
    var m = B.simple.m, u = m && !m.wait ? m.u : null, rects = B.simple.rects = [], blink = ((B.t >> 4) & 1) === 0, L = S.COL(B);
    // the words
    var lines = S.banner(B), bh = Math.max(OFF, 8 + lines.length * 10), ty = Math.round((bh - lines.length * 10) / 2) + 1;
    D.win8(ctx, 0, 0, D.W, bh);
    lines.forEach(function (l, i) { D.text(ctx, fit(l, D.W - 16), 8, ty + i * 10, W8.text); });
    S.drawStrip(ctx, B);
    // the column
    ctx.fillStyle = '#05050c'; ctx.fillRect(L.x, OFF, L.w, D.H - OFF);
    D.win8(ctx, L.x, L.party.y, L.w, L.party.h);
    if (L.guests.h) D.win8(ctx, L.x, L.guests.y, L.w, L.guests.h);
    if (L.foes.h >= 20) D.win8(ctx, L.x, L.foes.y, L.w, L.foes.h);
    D.win8(ctx, L.x, L.cmds.y, L.w, L.cmds.h);
    S.drawParty(ctx, B, L, rects);
    S.drawFoes(ctx, B, L);
    if (u && m.mode === 'cmd') S.drawRows(ctx, B, S.rootOf(B, u), m.sel, L.x + 6, L.cmds.y + 5, L.w - 12, 12, rects);
    if (u && m.mode === 'cmd' && m.hoverFoe && blink) { var hf = S.screenOf(B, m.hoverFoe), ht = (D.spr.unitTop ? D.spr.unitTop(m.hoverFoe) : 20) * D.iso.zoom; D.text(ctx, '▼', hf.x, hf.y - ht - 12, W8.gold, 'center'); } // (FIGHT lit: the foe a click strikes)
    // a list (MAGIC, ITEM, SKILL): a window out of the column, over the picture, its foot on the screen's
    if (u && m.mode === 'list') S.drawList(ctx, B, m.list.title, m.list.items, m, rects);
    // a target: no list (his "the fight 'at whom' type selection seems superfluous with the arrow indicator and direct character clicking") -- the arrow over the one
    // picked, a mark over each it could be, a click on a figure (or a name in the four's window) takes it; the commands' window says what and has BACK
    if (u && m.mode === 'pick') {
      var C = m.pick.cands, z = D.iso.zoom;
      C.forEach(function (w, i) {
        var p = S.screenOf(B, w), top = (D.spr.unitTop ? D.spr.unitTop(w) : 20) * z;
        if (i === m.sel) { if (blink) D.text(ctx, '▼', p.x, p.y - top - 12, W8.gold, 'center'); }
        else { ctx.fillStyle = 'rgba(248,216,120,.55)'; ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y - top - 6), 3, 3); }
      });
      D.text(ctx, fit(m.pick.title, L.w - 14), L.x + 7, L.cmds.y + 6, W8.gold);
      var t = C[m.sel]; if (t) D.text(ctx, fit(t.side === 'party' ? t.name : (B.shortName ? B.shortName(t) : t.name), L.w - 18), L.x + 13, L.cmds.y + 20, W8.text);
      var bk = { kind: 'back', x: L.x + 7, y: L.cmds.y + L.cmds.h - 17, w: 44, h: 12 }; rects.push(bk);
      D.text(ctx, '▶', bk.x, bk.y + 1, hit(bk) ? W8.gold : W8.mid); D.text(ctx, 'BACK', bk.x + 10, bk.y + 1, hit(bk) ? W8.gold : '#b8b8f8');
      if (m.pick.endTurn) { // (the off hand's pick after FIGHT: END TURN beside BACK declines the bonus swing -- S.offPick, 11-25)
        var et = { kind: 'endturn', x: bk.x + 42, y: bk.y, w: 56, h: 12 }; rects.push(et); // (inside the 112-px column: BACK's 44 shortened to the 42 before it)
        D.text(ctx, '▶', et.x, et.y + 1, hit(et) ? W8.gold : W8.mid); D.text(ctx, 'END TURN', et.x + 10, et.y + 1, hit(et) ? W8.gold : '#b8b8f8');
      }
    }
  };
  // the turn order along the picture's top: the round, then each one still in it, ours blue and theirs red, whose turn it is in a box
  S.drawStrip = function (ctx, B) {
    var x = 6, y = OFF + 4, act = B.simple.act;
    ctx.fillStyle = 'rgba(6,6,16,.55)'; ctx.fillRect(0, OFF, PX0, 14);
    x += D.text(ctx, 'R' + Math.max(1, B.round || 1), x, y, W8.gold) + 6;
    (B.order || []).forEach(function (w) {
      if (w.dead || w.left || x > PX0 - 20) return;
      var nm = w.side === 'party' ? w.name : (B.shortName ? B.shortName(w) : w.name), tw = D.textWidth(nm);
      if (x + tw > PX0 - 6) { D.text(ctx, '…', x, y, GREY); x = PX0; return; }
      if (w === act) { ctx.fillStyle = W8.sel; ctx.fillRect(x - 2, y - 2, tw + 4, 11); ctx.strokeStyle = W8.gold; ctx.strokeRect(x - 1.5, y - 1.5, tw + 3, 10); }
      D.text(ctx, nm, x, y, w.side === 'party' ? (w === act ? W8.gold : '#9cc8f8') : '#f88070');
      x += tw + 6;
    });
  };
  S.drawRows = function (ctx, B, rows, sel, x, y, w, rh, rects) {
    rows.forEach(function (r, i) {
      var ry = y + i * rh, on = i === sel;
      D.text(ctx, r.label, x + 12, ry + 2, r.ok ? W8.text : GREY);
      if (r.right) D.text(ctx, r.right, x + w, ry + 2, r.ok ? (r.roost ? S.ROOSTCOL : '#b8b8f8') : GREY, 'right');
      if (on) D.text(ctx, '▶', x, ry + 2, W8.text);
      rects.push({ kind: 'row', i: i, x: x - 4, y: ry, w: w + 8, h: rh });
    });
  };
  S.drawList = function (ctx, B, title, items, m, rects, kind) {
    var vis = 12, n = items.length, rh = 11, w = S.LISTW, top = Math.max(0, Math.min(m.list && kind !== 'pick' ? m.list.top || 0 : 0, n - vis));
    if (m.sel < top) top = m.sel; if (m.sel >= top + vis) top = m.sel - vis + 1;
    if (m.list && kind !== 'pick') m.list.top = top;
    var shown = Math.min(vis, n), h = 22 + shown * rh + 14, y = D.H - h, x = PX0 - w;
    D.win8(ctx, x, y, w, h);
    D.text(ctx, fit(title, w - 16), x + 8, y + 6, W8.gold);
    for (var i = top; i < top + shown; i++) {
      var r = items[i], ry = y + 18 + (i - top) * rh, on = i === m.sel;
      if (on) { ctx.fillStyle = W8.sel; ctx.fillRect(x + 4, ry - 1, w - 8, rh); }
      D.text(ctx, fit(r.label, w - 90), x + 18, ry, r.ok ? W8.text : GREY);
      if (r.right) D.text(ctx, r.right, x + w - 10, ry, r.ok ? (r.roost ? S.ROOSTCOL : '#b8b8f8') : GREY, 'right');
      if (on) D.text(ctx, '▶', x + 7, ry, W8.text);
      rects.push({ kind: kind || 'row', i: i, x: x + 4, y: ry - 1, w: w - 8, h: rh });
    }
    if (top > 0) D.text(ctx, '▲', x + w - 14, y + 6, W8.mid);
    if (top + shown < n) D.text(ctx, '▼', x + w - 14, y + h - 12, W8.mid);
    var bk = { kind: 'back', x: x + 8, y: y + h - 13, w: 44, h: 11 }; rects.push(bk);
    D.text(ctx, 'BACK', bk.x + 10, bk.y + 1, hit(bk) ? W8.gold : '#b8b8f8');
  };
  // the foes' window between: their names, the first game's way (a name and how many)
  S.drawFoes = function (ctx, B, L) {
    var groups = {}, order = [], n = Math.max(0, Math.floor((L.foes.h - 8) / 11));
    B.units.forEach(function (w) { if (w.side !== 'foe' || !live(w) || !aimable(w)) return; var nm = B.shortName ? B.shortName(w) : w.name; if (!groups[nm]) { groups[nm] = 0; order.push(nm); } groups[nm]++; });
    order.slice(0, n).forEach(function (nm, i) { var y = L.foes.y + 5 + i * 11; D.text(ctx, fit(nm, L.w - 34), L.x + 7, y, '#f0b8a8'); if (groups[nm] > 1) D.text(ctx, 'x' + groups[nm], L.x + L.w - 7, y, '#c8d0e8', 'right'); });
  };
  var TAGS = { prone: 'PRONE', grappled: 'HELD', restrained: 'HELD', poisoned: 'POISON', frightened: 'FEAR', charmed: 'CHARM', paralyzed: 'PARA', stunned: 'STUN', blinded: 'BLIND', invisible: 'INVIS', hidden: 'HID', blessed: 'BLESS', asleep: 'SLEEP', exhaustion: 'EXH', dodge: 'DODGE', raging: 'RAGE', hasted: 'HASTE', slowed: 'SLOW' };
  function hpCol(w) { var hp = Math.max(0, w.hp); return w.hp <= 0 || w.dead ? '#9c9c9c' : hp < w.maxhp / 4 ? '#f85838' : hp < w.maxhp / 2 ? '#f8d878' : W8.text; }
  S.drawParty = function (ctx, B, L, rects) {
    var four = B.units.filter(function (w) { return w.side === 'party' && !w.guest && !w.familiar && !w.summon && !w.object && !w.ally; }).slice(0, 4), act = B.simple.act, x = L.x + 6, bw = L.w - 12;
    four.forEach(function (w, i) {
      var y = L.party.y + 4 + i * 16, hp = Math.max(0, w.hp), c0 = hpCol(w);
      D.text(ctx, fit(w.name, bw - 36), x, y, act === w ? W8.gold : c0);
      D.text(ctx, (w.left ? 'OUT ' : w.hp <= 0 || w.dead ? 'KO ' : '') + hp + '/' + w.maxhp, x + bw, y, c0, 'right');
      ctx.fillStyle = '#1a1a2a'; ctx.fillRect(x, y + 10, bw, 2);
      ctx.fillStyle = c0 === W8.text ? '#58d854' : c0; ctx.fillRect(x, y + 10, Math.round(bw * Math.max(0, Math.min(1, hp / w.maxhp))), 2);
      var tags = Object.keys(w.conds || {}).filter(function (k) { return TAGS[k] && w.conds[k]; }).map(function (k) { return TAGS[k]; });
      if (w.conc && w.conc.name) tags.unshift('*' + String(w.conc.name).slice(0, 4).toUpperCase());
      if (tags.length) { ctx.fillStyle = W8.bg; var tx = tags.slice(0, 2).join(' '), tw = D.textWidth(tx); ctx.fillRect(x + bw - tw - 2, y + 9, tw + 2, 8); D.text(ctx, tx, x + bw, y + 8, '#b8b8f8', 'right'); }
      rects.push({ kind: 'party', u: w, x: x - 2, y: y - 2, w: bw + 4, h: 15 });
    });
    L.guests.list.forEach(function (w, i) {
      var y = L.guests.y + 4 + i * 11, c0 = hpCol(w);
      D.text(ctx, fit(w.name, bw - 36), x, y, act === w ? W8.gold : '#c8d0e8');
      D.text(ctx, Math.max(0, w.hp) + '/' + w.maxhp, x + bw, y, c0, 'right');
      rects.push({ kind: 'party', u: w, x: x - 2, y: y - 1, w: bw + 4, h: 11 });
    });
  };
})();
