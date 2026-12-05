/* DEEP16 -- BOULDERS AND SCREE ON THE ROAD FIELDS (2026-12-05, the field seat; art-wanted 114 paste 1, asked on Griz's "formulate an art ask for the boulders and what else
   would be useful and put it in the outbox", back the same day: "Your art request has landed in Fresh"). The art desk's OUTDOOR-ROCK-114-CUTTER-HANDOFF, cut by
   tools/outdoorrock-sheet.py: outdoorrock_p1 (boulders and shelves, each whole, base, top and low) and scree_p1 (flat overlays). THE LOOK ONLY: a boulder's square is
   rock by the rules as ever (in the way, blocking the eye); scree lies on rough ground whose rules are its own.
   A map in data/maps.js -- THE WORLD's road fields, js/world.js W.fieldArt -- that carries
     `boulders: { stone: 'granite' | 'slate' }` with `openRoad.dress: [[x, y], ...]`: each of those rock squares (js/openroad.js paints its ground under it and takes its
       rock off) a boulder -- on bare earth the stone's (granite 1-3, slate 1-2), on grass the meadow's (mossy 1-2, split 1), by the square; two side by side at one height,
       along x or along y, one shelf over both (the back square its anchor). Drawn whole; while one standing on the field, or the cursor, is behind it and under its top,
       its base whole and its top at 28% (the art desk's test), as the trees' crowns fade (js/plants.js). The low near-side cells are stock: no near edge is rock now;
     `scree: true`: each rough square ('r') loose stones -- on earth the earth's scree, on grass the grass's -- in place of the code's stones.
   Until the sheets come nothing is drawn on a boulder's square but its ground (the fight is held for them with its figures: js/circles.js C.propSheets). `&props=code`
   keeps the code's rock and stones (openroad's own switch takes the dressing off with it). */
'use strict';
(function () {
  var D = window.D16, iso = D && D.iso; if (!iso) return;
  var OK = D.outdoorrock = {}, ROCK = 'outdoorrock_p1', SCREE = 'scree_p1', FADE = 0.28, HH = 16;
  OK.SHEETS = [ROCK, SCREE];
  OK.on = !/[?&]props=code\b/.test(typeof location !== 'undefined' ? location.search || '' : '');
  function sheet(k) { var sh = D.SHEETS && D.SHEETS[k], im = sh && D.images && D.images[sh.image]; return im && im.naturalWidth ? { sh: sh, im: im } : null; }
  function box(k, name) { var sh = D.SHEETS && D.SHEETS[k], t = sh && sh.tiles[name]; return t ? t.split(' ')[0].split(',').map(Number) : null; }
  OK.has = function (k, name) { return !!box(k, name); };
  var pick = function (x, y, salt, n) { return D.hash(salt + ':' + x + ',' + y) % n; };
  OK.earthAt = function (def, x, y) { var o = def && def.openRoad; return !!(o && o.earth && (o.earth[y] || '').charAt(x) === 'e'); };
  function put(ctx, k, name, sq, alpha) { // a cell with its anchor on the square's top vertex, at the square's height
    var S = sheet(k), b = box(k, name); if (!S || !b) { if (D.SHEETS && D.SHEETS[k] && D.spr && D.spr.load && !D.spr.offline) D.spr.load(D.SHEETS[k].image); return; }
    var c = iso.center(sq.x, sq.y, sq.gz), s = iso.toScreen(c.x, c.y - HH);
    if (alpha != null && alpha < 1) ctx.globalAlpha = alpha;
    ctx.drawImage(S.im, b[0], b[1], b[2], b[3], Math.round(s.x - b[4]), Math.round(s.y - b[5]), b[2], b[3]);
    if (alpha != null && alpha < 1) ctx.globalAlpha = 1;
  }
  // a loop's frame box at this moment (`tiles` holds its frames in play order; `cells` its playback_ms): phased by the square, or on one clock for a family (the ford)
  var FARM = 'farm_p1', FORD = 'fordshore_p1';
  OK.SHEETS = OK.SHEETS.concat([FARM, FORD]);
  OK.frame = function (k, name, x, y, oneClock, t) {
    var sh = D.SHEETS && D.SHEETS[k], tl = sh && sh.tiles[name]; if (!tl) return null;
    var fs = tl.split(' '), c = sh.cells && sh.cells[name], ms = (c && c.playback_ms) || 200, now = t == null ? (typeof performance !== 'undefined' ? performance.now() : Date.now()) : t;
    var i = fs.length > 1 ? Math.floor(now / ms + (oneClock ? 0 : pick(x, y, 'ph', 97) / 13)) % fs.length : 0;
    return fs[i].split(',').map(Number);
  };
  // a cell anchored on the square's middle (the farm's and the ford's: their anchor the square's centre)
  OK.atCentre = function (ctx, k, name, sq, b) {
    var S = sheet(k); if (!S || !b) { if (D.SHEETS && D.SHEETS[k] && D.spr && D.spr.load && !D.spr.offline) D.spr.load(D.SHEETS[k].image); return; }
    var c = iso.center(sq.x, sq.y, sq.gz), s = iso.toScreen(c.x, c.y);
    ctx.drawImage(S.im, b[0], b[1], b[2], b[3], Math.round(s.x - b[4]), Math.round(s.y - b[5]), b[2], b[3]);
  };
  // the boulders and shelves on the dressed rock: [{ name, x, y, w, h }] -- a shelf where the next square along x (else along y) is a dressed rock at the same height
  OK.layout = function (m, def) {
    var B = def.boulders, list = (def.openRoad && def.openRoad.dress) || [], on = {}, used = {}, out = [];
    list.forEach(function (q) { on[q[0] + ',' + q[1]] = 1; });
    var free = function (x, y) { return on[x + ',' + y] && !used[x + ',' + y]; }, gz = function (x, y) { var s = m.at(x, y); return s ? s.gz || 0 : 0; };
    list.slice().sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; }).forEach(function (q) {
      var x = q[0], y = q[1]; if (!free(x, y)) return; used[x + ',' + y] = 1;
      var earth = OK.earthAt(def, x, y), stone = earth ? B.stone : 'granite', axis = null;
      if (free(x + 1, y) && gz(x + 1, y) === gz(x, y)) { axis = 'x'; used[(x + 1) + ',' + y] = 1; }
      else if (free(x, y + 1) && gz(x, y + 1) === gz(x, y)) { axis = 'y'; used[x + ',' + (y + 1)] = 1; }
      var name = axis ? 'shelf_' + stone + '_' + axis : earth ? (stone === 'slate' ? 'slate_' + (1 + pick(x, y, 'bs', 2)) : 'granite_' + (1 + pick(x, y, 'bg', 3))) : (pick(x, y, 'bm', 3) === 2 ? 'split_1' : 'mossy_' + (1 + pick(x, y, 'bm', 2)));
      out.push({ name: name, x: x, y: y, w: axis === 'x' ? 2 : 1, h: axis === 'y' ? 2 : 1 });
    });
    return out;
  };
  // one standing (or the cursor) behind the rock and under its top on the screen
  OK.behind = function (sq, w, h) {
    var B = D.battle, G = D.grid; if (!B || !B.units) return false;
    var c0 = iso.center(sq.x + (w - 1) / 2, sq.y + (h - 1) / 2, sq.gz), pts = [];
    B.units.forEach(function (u) { if (G && G.standing && G.map ? G.standing(u) : u.hp > 0) pts.push([u.x, u.y, (G && G.gzAt && G.map ? G.gzAt(u, u.x, u.y) : iso.map ? iso.map.gz(u.x, u.y) : 0), u.size || 1]); });
    if (B.cursor) pts.push([B.cursor.x, B.cursor.y, iso.map ? iso.map.gz(B.cursor.x, B.cursor.y) : 0, 1]);
    for (var i = 0; i < pts.length; i++) {
      var q = pts[i], n = q[3] - 1; if (q[0] + q[1] + 2 * n >= sq.x + sq.y + (w - 1) + (h - 1)) continue; // (in front of it, or beside it)
      var cu = iso.center(q[0] + n / 2, q[1] + n / 2, q[2]);
      if (Math.abs(cu.x - c0.x) < 40 + 16 * (w + h - 2) && cu.y > c0.y - 90 && cu.y < c0.y + 4) return true;
    }
    return false;
  };
  OK.dress = function (m, def) {
    if (def.boulders) OK.layout(m, def).forEach(function (b) {
      var sq = m.at(b.x, b.y), fr = m.at(b.x + b.w - 1, b.y + b.h - 1) || sq; if (!sq) return;
      m.props.push({ kind: 'boulder', rock: b.name, sq: sq, foot: [b.w, b.h], depth: fr.x + fr.y + 0.5, gz: sq.gz || 0, draw: function (ctx) {
        if (OK.behind(sq, b.w, b.h)) { put(ctx, ROCK, b.name + '_base', sq); put(ctx, ROCK, b.name + '_top', sq, FADE); }
        else put(ctx, ROCK, b.name + '_whole', sq);
      } });
    });
    // THE CROPS (12-05 later, art-wanted 114 paste 3): on a furrow under grain ('G') or cabbages ('C') -- js/openroad.js `over` paints the furrow -- the crop, its rows along x,
    // low enough that one standing in it shows above it (drawn under them, as the low plants); the grain swaying, four frames, its phase by the square
    var ovr = def.openRoad && def.openRoad.over;
    if (ovr) m.sq.forEach(function (s) {
      var ov = (ovr[s.y] || '').charAt(s.x); if (ov !== 'G' && ov !== 'C') return;
      var nm = (ov === 'G' ? 'grain_x_' : 'cabbage_x_') + (1 + pick(s.x, s.y, 'cr', 2));
      m.props.push({ kind: 'crop', crop: nm, sq: s, depth: s.x + s.y + 0.5, layer: -0.5, gz: s.gz || 0, draw: function (ctx) { OK.atCentre(ctx, FARM, nm, s, OK.frame(FARM, nm, s.x, s.y)); } });
    });
    // THE FORD (12-05 later): over the road's three squares where it crosses a stream (W.fieldArt `ford`), the bank going in, the crossing and the bank coming out, four frames
    // on one clock, over the baked floor (as the water's loops, js/waterart.js: the map's floorAnim, after the water's own)
    if (def.ford && def.ford.squares.length) {
      var fl = def.ford.squares.map(function (q) { return { sq: m.at(q[0], q[1]), name: 'ford_' + def.ford.axis + '_' + q[2] }; }).filter(function (f) { return !!f.sq; });
      m.fordList = fl;
      var fa0 = m.floorAnim; m.floorAnim = function (ctx) { if (fa0) fa0(ctx); fl.forEach(function (f) { OK.atCentre(ctx, FORD, f.name, f.sq, OK.frame(FORD, f.name, 0, 0, true)); }); };
    }
    if (def.scree) {
      var scr = {};
      m.sq.forEach(function (s) {
        if (s.ch !== 'r' || !s.open) return;
        var nm = (OK.earthAt(def, s.x, s.y) ? 'scree_earth_' : 'scree_grass_') + (1 + pick(s.x, s.y, 'sc', 4)); scr[s.x + ',' + s.y] = 1;
        m.props.push({ kind: 'scree', scree: nm, sq: s, depth: s.x + s.y, layer: -1, gz: s.gz || 0, draw: function (ctx) { put(ctx, SCREE, nm, s); } });
      });
      m.props = m.props.filter(function (p) { return !(p.kind === 'stone' && p.sq && scr[p.sq.x + ',' + p.sq.y]); }); // (the code's loose stones the scree is drawn for)
    }
    m.sorted = null;
  };
  // the fight's own sheets (as the open road's, the plants' and the water's, mode=lazy1003): named to the fight with its figures (js/circles.js C.propSheets)
  OK.wants = function (def) {
    var out = []; if (!def || !OK.on) return out; var o = def.openRoad || {}, ov = (o.over || []).join('');
    if (def.boulders && o.dress && o.dress.length) out.push(ROCK); if (def.scree) out.push(SCREE);
    if (/[GCS]/.test(ov)) out.push(FARM); if (/H/.test(ov) || (def.ford && def.ford.squares.length)) out.push(FORD); // (the farm's and the shore's floors are painted by js/openroad.js; asked here with the crops and the ford)
    return out;
  };
  var C0 = D.circles;
  if (C0 && C0.propSheets) { var ps0 = C0.propSheets; C0.propSheets = function (def) { var out = ps0.apply(this, arguments); OK.wants(def).forEach(function (k) { if (out.indexOf(k) < 0 && D.SHEETS && D.SHEETS[k]) out.push(k); }); return out; }; }
  var load0 = iso.load;
  iso.load = function (def) {
    var m = load0.apply(this, arguments);
    if (def && OK.on && (def.boulders || def.scree || (def.openRoad && def.openRoad.over) || def.ford)) {
      OK.dress(m, def);
      if (D.spr && D.spr.load && !D.spr.offline) OK.wants(def).forEach(function (k) { if (D.SHEETS && D.SHEETS[k]) D.spr.load(D.SHEETS[k].image); });
    }
    return m;
  };
})();
