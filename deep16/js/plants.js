/* DEEP16 -- PLANTS IN A BREEZE ON THE FIGHT MAPS (2026-12-03, the maps seat maps-1203, on Griz's "Opus maps seat, your 5" -- piece 3; the map review of 12-02,
   the-lab/pocket-dm-map-review-2026-12-02.md, ask 4: "plants with a sway (trees, grass tufts, reeds)"; its §5a: a sheet row with frames played by the clock in the depth sort).
   The art desk's DEEP16-PLANTS-CUTTER-HANDOFF, cut by tools/plants-sheet.py: planttree_p1 (the oak, the young oak, the pine and the dead tree, each WHOLE and split into
   TRUNK and CROWN, four frames of breeze; the stump a still; anchor the top vertex of the one square) and plantlow_p1 (grass tufts, reeds, bushes, ferns, four frames each;
   cave mushrooms a still). THE LOOK ONLY: a tree's square stands in the way and gives half cover as ever (js/iso.js STANDS 'T'); a tuft or a reed is on a square whose rules
   are its own glyph's.
   A map in data/maps.js that carries `plants: { trees, low, reeds }` is dressed as it loads:
     trees: ['oak', 'pine', ...] -- every 'T' square one of these (by the square), in place of the code's tree (D.art.tree): its trunk, then its crown over it at the same
       frame, the crown drawn at 28% (the art desk's test) while one standing on the field, or the cursor, is behind it under the crown -- the way a tall face fades on a
       map that rises (js/ui.js fadeFaces), here on any map;
     low: { on: 'g', kinds: ['grass_tuft_a', ...], share: 0.5 } -- that share of the squares of those glyphs (by the square) a low plant, under anyone standing in it;
     reeds: 'r' -- each of those squares reeds (the cattail, or the plume where water is beside it), in place of the code's loose stones there;
     shore: 0.6 -- that share of the dry squares ('.', 'r') with water beside them a stand of reeds at the water's edge (the Point, 12-03 evening);
       (12-21: a stand on a square with water beside it is at the edge the water is on, a clump toward each end of that edge -- PL.edgeAt)
       shoreOn: '.rg' -- the dry squares' glyphs the shore's reeds stand on, if not those two (THE WORLD's road fields, js/world.js W.fieldArt, 12-04: a stream through rough grass).
   Each plays its own four frames at its own rate (the cell map's playback_ms), its phase by the square, so a stand of them does not sway as one. Until the sheets have
   come the code's trees stand. `&props=code` keeps the code's. */
'use strict';
(function () {
  var D = window.D16, iso = D && D.iso; if (!iso) return;
  var PL = D.plants = {}, TREE = 'planttree_p1', LOW = 'plantlow_p1', CROWN_FADE = 0.28;
  PL.SHEETS = [TREE, LOW];
  PL.on = !/[?&]props=code\b/.test(typeof location !== 'undefined' ? location.search || '' : '');
  function sheet(k) { var sh = D.SHEETS && D.SHEETS[k], im = sh && D.images && D.images[sh.image]; return im && im.naturalWidth ? { sh: sh, im: im } : null; }
  function frames(k, name) { var sh = D.SHEETS && D.SHEETS[k], t = sh && sh.tiles[name]; return t ? t.split(' ').map(function (b) { return b.split(',').map(Number); }) : null; }
  PL.has = function (k, name) { return !!frames(k, name); };
  var ms = function (k, name) { var sh = D.SHEETS && D.SHEETS[k], c = sh && sh.cells && sh.cells[name]; return (c && c.playback_ms) || 300; };
  var clock = function () { return typeof performance !== 'undefined' ? performance.now() : Date.now(); };
  var pick = function (x, y, salt, n) { return D.hash(salt + ':' + x + ',' + y) % n; };
  // a cell's frame at this moment, drawn with its anchor on the square's top vertex (at the square's height)
  PL.frameAt = function (k, name, x, y, t) { var fs = frames(k, name); if (!fs) return null; return fs.length > 1 ? fs[Math.floor((t == null ? clock() : t) / ms(k, name) + pick(x, y, 'ph', 97) / 13) % fs.length] : fs[0]; };
  function put(ctx, k, b, sq, alpha, off) { // (off: a place in the square off its middle, in parts of a square)
    var S = sheet(k); if (!S || !b) { if (D.SHEETS && D.SHEETS[k] && D.spr && D.spr.load && !(D.spr.offline)) D.spr.load(D.SHEETS[k].image); return; }
    var c = iso.center(sq.x + (off ? off[0] : 0), sq.y + (off ? off[1] : 0), sq.gz), s = iso.toScreen(c.x, c.y - iso.TH / 2);
    if (alpha != null && alpha < 1) ctx.globalAlpha = alpha;
    ctx.drawImage(S.im, b[0], b[1], b[2], b[3], Math.round(s.x - b[4]), Math.round(s.y - b[5]), b[2], b[3]);
    if (alpha != null && alpha < 1) ctx.globalAlpha = 1;
  }
  // one standing (or the cursor) behind the tree on `sq` and under its crown on the screen: the crown faint
  PL.behind = function (sq) {
    var B = D.battle, G = D.grid; if (!B || !B.units) return false;
    var top = iso.center(sq.x, sq.y, sq.gz), pts = [];
    B.units.forEach(function (u) { if (G && G.standing && G.map ? G.standing(u) : u.hp > 0) pts.push([u.x, u.y, (G && G.gzAt && G.map ? G.gzAt(u, u.x, u.y) : iso.map ? iso.map.gz(u.x, u.y) : 0), u.size || 1]); }); // (G.map: the grid's fight is on -- a probe's bare units read the floor)
    if (B.cursor) pts.push([B.cursor.x, B.cursor.y, iso.map ? iso.map.gz(B.cursor.x, B.cursor.y) : 0, 1]);
    for (var i = 0; i < pts.length; i++) {
      var q = pts[i], n = q[3] - 1; if (q[0] + q[1] + 2 * n >= sq.x + sq.y) continue; // (in front of the trunk, or beside it: the crown does not hide them)
      var cu = iso.center(q[0] + n / 2, q[1] + n / 2, q[2]);
      if (Math.abs(cu.x - top.x) < 64 && cu.y > top.y - 150 && cu.y < top.y + 8) return true;
    }
    return false;
  };
  PL.TREES = ['oak', 'young_oak', 'pine', 'dead_tree'];
  PL.treeOf = function (def, x, y) { var t = (def.plants && def.plants.trees) || PL.TREES; return t[pick(x, y, 'tree', t.length)]; };
  PL.lowOf = function (def, x, y) {
    var p = def.plants || {}, ch = (def.rows[y] || '').charAt(x), lo = p.low;
    if (p.skip && ((p.skip[y] || '').charAt(x) || ' ') !== ' ') return null; // (`skip`, rows as the map's: no low plant where a crop stands -- THE WORLD's farm fields, 12-05 later)
    if (p.reeds && p.reeds.indexOf(ch) >= 0) {
      var wet = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { var r = def.rows[y + d[1]] || ''; return '~D'.indexOf(r.charAt(x + d[0]) || '#') >= 0; });
      return wet ? 'reeds_plume' : 'reeds_cattail';
    }
    if (p.shore && ch && (p.shoreOn || '.r').indexOf(ch) >= 0 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { var r = def.rows[y + d[1]] || ''; return '~D'.indexOf(r.charAt(x + d[0]) || '#') >= 0; }) && pick(x, y, 'sh', 1000) < p.shore * 1000)
      return pick(x, y, 'sk', 3) === 0 ? 'reeds_cattail' : 'reeds_plume'; // (`shore`: the share of the dry squares at the water's edge a stand of reeds -- the Point's, 12-03 evening)
    if (lo && (lo.on || 'g').indexOf(ch) >= 0 && p.bushes && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { return (def.rows[y + d[1]] || '').charAt(x + d[0]) === 'T'; }) && pick(x, y, 'bu', 1000) < p.bushes * 1000)
      return pick(x, y, 'bb', 4) === 0 ? 'berry_bush' : 'bush'; // (a bush, one in four a berry bush, at a tree's foot: `bushes` the share of the low squares beside a tree -- 12-03 later)
    if (lo && (lo.on || 'g').indexOf(ch) >= 0 && pick(x, y, 'low', 1000) < (lo.share == null ? 0.5 : lo.share) * 1000) return lo.kinds[pick(x, y, 'lk', lo.kinds.length)];
    return null;
  };
  // THE REEDS AT THE WATER'S EDGE (2026-12-21, the seat fields-1221; Griz on eyes-field-bog-1204: "yeah, but they are centered in their tiles not at the waters edge or anything"):
  // where a dry square's stand of reeds grows: for each of its edges the water is on (two at most, by the square), two clumps along that edge, just on the bank, each a little
  // off the other's line; { dx, dy: from the square's middle, plant }. None for a square with no water beside it (and a map's `reeds` squares, a bog's tussocks, keep theirs in the middle: PL.dress)
  PL.BANK = 0.4;
  PL.edgeAt = function (def, x, y) {
    var wet = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(function (d) { return '~D'.indexOf((def.rows[y + d[1]] || '').charAt(x + d[0]) || '#') >= 0; }), out = [];
    if (wet.length > 2) { var k = pick(x, y, 'we', wet.length); wet = [wet[k], wet[(k + 1) % wet.length]]; }
    wet.forEach(function (d, i) {
      [-1, 1].forEach(function (s, j) {
        var along = s * (0.17 + pick(x, y, 'ea' + i + j, 14) / 100), in_ = PL.BANK - pick(x, y, 'eb' + i + j, 9) / 100;
        out.push({ dx: d[0] ? d[0] * in_ : along, dy: d[1] ? d[1] * in_ : along, plant: pick(x, y, 'ec' + i + j, 3) === 0 ? 'reeds_cattail' : 'reeds_plume' });
      });
    });
    return out;
  };
  PL.stumpAt = function (def, x, y) { var p = def.plants || {}; return !!(p.stumps && pick(x, y, 'stump', 1000) < p.stumps * 1000); }; // (`stumps`: the share of the tree squares a felled tree's stump -- it stands in the way as the tree did)
  PL.dress = function (m, def) {
    var reed = {}, tree = {}, code = {};
    m.props.forEach(function (p) { if (p.kind === 'tree' && p.sq) code[p.sq.x + ',' + p.sq.y] = p; });
    m.sq.forEach(function (s) {
      if (s.tree) {
        tree[s.x + ',' + s.y] = 1;
        var nm = PL.stumpAt(def, s.x, s.y) ? 'stump' : PL.treeOf(def, s.x, s.y), was = code[s.x + ',' + s.y];
        m.props.push({ kind: 'plant', plant: nm, sq: s, depth: s.x + s.y + 0.5, gz: s.gz, draw: function (ctx) {
          if (!sheet(TREE)) { // (its sheet not come yet: the code's tree this time, and the sheet asked for)
            put(ctx, TREE, null, s); var im = was && (was.img || (was.make && (was.img = was.make())));
            if (im) { var c = iso.center(s.x, s.y, s.gz), o = iso.toScreen(c.x, c.y); ctx.drawImage(im.canvas, o.x - im.ax, o.y - im.ay); }
            return;
          }
          if (nm === 'stump') { put(ctx, TREE, PL.frameAt(TREE, 'stump_whole', s.x, s.y), s); return; } // (a stump: no crown to fade)
          var t = clock(); put(ctx, TREE, PL.frameAt(TREE, nm + '_trunk', s.x, s.y, t), s); put(ctx, TREE, PL.frameAt(TREE, nm + '_crown', s.x, s.y, t), s, PL.behind(s) ? CROWN_FADE : 1);
        } });
        return;
      }
      if (!s.open || s.tree) return;
      var lw = PL.lowOf(def, s.x, s.y); if (!lw) return;
      if (/^reeds/.test(lw)) {
        reed[s.x + ',' + s.y] = 1;
        var eg = def.plants.reeds && def.plants.reeds.indexOf(s.ch) >= 0 ? [] : PL.edgeAt(def, s.x, s.y); // (a `reeds` square is a tussock, rough ground all over: in its middle as ever)
        if (eg.length) { // (each clump sorted where it grows: on the near edges in front of one standing in the square, on the far ones behind)
          eg.forEach(function (c, i) { m.props.push({ kind: 'plant', plant: c.plant, edge: [c.dx, c.dy], sq: s, depth: s.x + s.y + 0.5 + (c.dx + c.dy) * 0.45, layer: c.dx + c.dy > 0 ? 0.5 : -0.5, gz: s.gz, draw: function (ctx) { put(ctx, LOW, PL.frameAt(LOW, c.plant, s.x + i * 7, s.y, null), s, null, [c.dx, c.dy]); } }); });
          return;
        }
      }
      m.props.push({ kind: 'plant', plant: lw, sq: s, depth: s.x + s.y + 0.5, layer: -0.5, gz: s.gz, draw: function (ctx) { put(ctx, LOW, PL.frameAt(LOW, lw, s.x, s.y), s); } }); // (layer -0.5: under one standing in it)
    });
    m.props = m.props.filter(function (p) { return !((p.kind === 'tree' && tree[p.sq.x + ',' + p.sq.y]) || (p.kind === 'stone' && reed[p.sq.x + ',' + p.sq.y])); }); // (the code's tree, the loose stones a reed stands for)
    m.sorted = null;
  };
  // the fight's own sheets (12-03, mode=lazy1003): a map with plants names them to the fight as the camp's props do (js/circles.js C.propSheets), held for with its figures
  var C0 = D.circles;
  if (C0 && C0.propSheets) { var ps0 = C0.propSheets; C0.propSheets = function (def) { var out = ps0.apply(this, arguments); if (def && PL.on && def.plants) PL.SHEETS.forEach(function (k) { if (out.indexOf(k) < 0 && D.SHEETS && D.SHEETS[k]) out.push(k); }); return out; }; }
  var load0 = iso.load;
  iso.load = function (def) {
    var m = load0.apply(this, arguments);
    if (def && PL.on && def.plants) {
      PL.dress(m, def);
      if (D.spr && D.spr.load && !D.spr.offline) PL.SHEETS.forEach(function (k) { if (D.SHEETS && D.SHEETS[k]) D.spr.load(D.SHEETS[k].image); });
    }
    return m;
  };
})();
