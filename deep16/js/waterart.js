/* DEEP16 -- WATER THAT MOVES ON THE FIGHT MAPS (2026-12-03, the maps seat maps-1203, on Griz's "Opus maps seat, your 5" -- piece 5; the map review of 12-02,
   the-lab/pocket-dm-map-review-2026-12-02.md, ask 3, "water with frames", and its §5b: every pool is baked once into the floor and still; "the baked water would show
   under it, so a flowing square either draws opaque or ..."). The art desk's DEEP16-WATER-CUTTER-HANDOFF and its earth shore, cut by tools/water-sheet.py: waterfloor_p1,
   116 loops of four frames on the floor diamond (the highway's phase) -- shallow, deep, the cave pool, the stream, the rock shore and the earth shore, each side, outer
   and inner corner. THE LOOK ONLY: the squares' rules are their glyphs' as ever (water wadable and difficult, deep water deep).
   THE ENGINE (one line in js/iso.js iso.draw): a map's `floorAnim(ctx)` is drawn each frame over the baked floor, before the overlay and before all that stands -- so the
   move's squares and a spell's ground still show on the water, and a ledge, a wall or a figure stands over it as over the floor. Each tile is opaque (the cut's 1,024 px):
   the baked water under it never shows.
   WHICH WATER: every map with `caveArt` (js/caveart.js: the cave pool, the rock shore) and every map with `waterArt: { water, shore }` (the bog: shallow, the earth
   shore), each '~' and 'D' square but those on the map's edge (the bake fades them into the dark):
     open water all round -- the map's water (CAVE-POOL in a cave, SHALLOW outside; DEEP for 'D'), four variants by the square;
     land on one side -- SHORE-<that side>; on two sides meeting -- SHORE-IN-<the corner the water fills>; only at a corner -- SHORE-OUT-<that corner>; land
     across from land, or on three sides -- the baked water (no tile fits). The shore stands on the water's own square, as the code's rim did.
   One clock a family (the art desk's "one shared clock for a family, no per-square offset"), each loop at its cell map's playback_ms.
   Not laid: the Point (its lake's sheet over the stepped bed already moves -- js/keeper.js -- tuned 12-02 for his "just want the visuals of him coming out of it"), the
   Flooded Stair (the same sheet), the stream (no map runs one), the falls, spouts and the drip (waterfall_p1: the Edifice's, held). `&props=code` keeps the code's. */
'use strict';
(function () {
  var D = window.D16, iso = D && D.iso; if (!iso) return;
  var WA = D.waterart = {}, SHEET = 'waterfloor_p1', HW = 32, HH = 16;
  WA.on = !/[?&]props=code\b/.test(typeof location !== 'undefined' ? location.search || '' : '');
  WA.now = function () { return typeof performance !== 'undefined' ? performance.now() : Date.now(); };
  function sheet() { var sh = D.SHEETS && D.SHEETS[SHEET], im = sh && D.images && D.images[sh.image]; return im && im.naturalWidth ? { sh: sh, im: im } : null; }
  var FR = {};
  WA.frames = function (name) { if (FR[name] !== undefined) return FR[name]; var sh = D.SHEETS && D.SHEETS[SHEET], t = sh && sh.tiles[name]; return (FR[name] = t ? t.split(' ').map(function (b) { return b.split(',').map(Number); }) : null); };
  WA.ms = function (name) { var sh = D.SHEETS && D.SHEETS[SHEET], c = sh && sh.cells && sh.cells[name]; return (c && c.playback_ms) || 250; };
  var pick = function (x, y, salt, n) { return 1 + (D.hash(salt + ':' + x + ',' + y) % n); };
  WA.isWater = function (def, x, y) { var c = (def.rows[y] || '').charAt(x); return c === '~' || c === 'D'; };
  WA.wants = function (def) { return !!(def && WA.on && (def.waterArt || def.caveArt) && !def.waterLevel); }; // (a map with a water sheet of its own -- the Point, the Flooded Stair -- keeps it)
  // the loop a water square takes (null: the baked water)
  WA.tileAt = function (def, x, y) {
    if (!WA.isWater(def, x, y)) return null;
    var w = def.rows[0].length, h = def.rows.length; if (x <= 0 || y <= 0 || x >= w - 1 || y >= h - 1) return null;
    var o = def.waterArt || {}, sh = (o.shore || (def.caveArt ? 'rock' : 'earth')) === 'earth' ? 'shore_earth_' : 'shore_', v = '_v' + pick(x, y, 'w', 4);
    var open = (def.rows[y].charAt(x) === 'D' ? 'deep' : o.water || (def.caveArt ? 'cave_pool' : 'shallow')) + v;
    var land = function (dx, dy) { return !WA.isWater(def, x + dx, y + dy); };
    var UL = land(-1, 0), UR = land(0, -1), LR = land(1, 0), LL = land(0, 1), n = UL + UR + LR + LL;
    // A STREAM (12-03 later, his "are you saying we got props ... and are keeping the code ones"): water a square wide running between banks -- land across it on both
    // sides, water on along it -- STREAM-X where it runs along x (flowing lower right), STREAM-Y along y
    if (n === 2 && UR && LL && !UL && !LR) return 'stream_x' + v;
    if (n === 2 && UL && LR && !UR && !LL) return 'stream_y' + v;
    if (o.shore === 'none') return open; // (no shore: water to the square's edge -- the bog's pools two and three squares across, nearly every square an edge, where the earth shore left green bank and a sliver of water)
    if (n === 1) return sh + (UL ? 'ul' : UR ? 'ur' : LR ? 'lr' : 'll') + v;
    if (n === 2) return UL && UR ? sh + 'in_b' + v : UR && LR ? sh + 'in_l' + v : LR && LL ? sh + 'in_t' + v : LL && UL ? sh + 'in_r' + v : null;
    if (n > 2) return null;
    var T = land(-1, -1), R = land(1, -1), B = land(1, 1), L = land(-1, 1), k = T + R + B + L; // (the corners: top (x-1, y-1), right (x+1, y-1), bottom (x+1, y+1), left (x-1, y+1))
    if (k === 1) return sh + 'out_' + (T ? 't' : R ? 'r' : B ? 'b' : 'l') + v;
    if (k > 1) return null;
    return open;
  };
  // the floor that moves: each water square's loop at this moment, back to front, over the baked floor (js/iso.js iso.draw)
  WA.floor = function (m) {
    var list = [];
    m.sq.forEach(function (s) { var nm = WA.tileAt(m.def, s.x, s.y); if (nm && WA.frames(nm)) list.push({ x: s.x, y: s.y, gz: s.gz, name: nm }); });
    list.sort(function (a, b) { return (a.x + a.y) - (b.x + b.y) || a.gz - b.gz; });
    return list;
  };
  WA.draw = function (ctx, m) {
    var S = sheet(); if (!S) { WA.fetch(m); return 0; }
    var t = WA.now(), vw = iso.inWorld ? D.W / iso.zoom : D.W, vh = iso.inWorld ? D.H / iso.zoom : D.H, n = 0;
    (m.waterList || []).forEach(function (w) {
      var fs = WA.frames(w.name), f = fs[Math.floor(t / WA.ms(w.name)) % fs.length], c = iso.center(w.x, w.y, w.gz), s = iso.toScreen(c.x, c.y - HH);
      if (s.x + HW < 0 || s.x - HW > vw || s.y + 2 * HH < 0 || s.y > vh) return;
      ctx.drawImage(S.im, f[0], f[1], f[2], f[3], Math.round(s.x - f[4]), Math.round(s.y - f[5]), f[2], f[3]); n++;
    });
    return n;
  };
  WA.fetch = function (m) {
    if (!m || m.waterAsked || !D.spr || !D.spr.load || D.spr.offline || !(D.SHEETS && D.SHEETS[SHEET])) return; m.waterAsked = true;
    D.spr.load(D.SHEETS[SHEET].image);
  };
  // the fight's own sheet (12-03, mode=lazy1003): a map whose water moves names it to the fight as the camp's props do (js/circles.js C.propSheets)
  var C0 = D.circles;
  if (C0 && C0.propSheets) { var ps0 = C0.propSheets; C0.propSheets = function (def) { var out = ps0.apply(this, arguments); if (WA.wants(def) && out.indexOf(SHEET) < 0 && D.SHEETS && D.SHEETS[SHEET]) out.push(SHEET); return out; }; }
  var load0 = iso.load;
  iso.load = function (def) {
    var m = load0.apply(this, arguments);
    if (WA.wants(def)) { m.waterList = WA.floor(m); if (m.waterList.length) { m.floorAnim = function (ctx) { WA.draw(ctx, m); }; WA.fetch(m); } }
    return m;
  };
})();
