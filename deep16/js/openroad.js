/* DEEP16 -- THE OPEN ROAD'S ART ON THE FIGHT MAPS (2026-12-02, the mouse-and-maps seat; the map review of 12-02, the-lab/pocket-dm-map-review-2026-12-02.md, asks 1 and 2:
   "a road in the open is walled by the same 84 px cave rock as a cave"; Griz, lifting the 10-29 rule against art on the diamonds: "I suspect the reasoning was that weeks
   usage budget, let's overrule that"). The art desk's OPEN-ROAD-110, cut by tools/openroad-sheet.py: roadfloor_p1 (92 ground diamonds) and roadside_p1 (72 pieces).
   A map in data/maps.js that carries `openRoad: { road, side, keep }` is dressed as it loads:
     THE GROUND -- painted into the baked floor through js/iso.js's `groundArt` (on raised squares too, `groundArtZ`): the road's columns (`road`, its glyphs: ',' or '=';
       '' leaves the road the code's -- the bridge's stone) as the art's country road along the grid's y, VERGE-EDGE-UL on its west column, VERGE-EDGE-LR on its east, the
       ruts and the dirt between; '.', 'T' and 'P' grass, 'g' and 'r' rough grass (the rubble's scatter still lies over r: js/circles.js). Four variants a family, by square.
     THE BOUNDS -- the map's `#` (out of the `keep` rectangles [[x, y, w, h]], which stay the code's rock: the bridge's drop) is no longer cave rock: grass is painted under
       it (the map's `under`), its rock canvases are taken off, and along its line round the open ground stands the roadside piece `side` ('bank', 'hedge', 'wall' -- the
       drystone -- or 'fence'), each on the `#` square beside the ground: FULL on the far side (the ground toward the camera), LOW on the near side, so it never hides a
       figure; a corner where the line turns. The squares' rules are the map's as before: `#` still stands in the way and blocks the eye.
   `&props=code` leaves the code's look. Not laid here (the brief's, 12-02): the highway floor hwfloor_p1, the caves, Deepholm's door. */
'use strict';
(function () {
  var D = window.D16, iso = D && D.iso; if (!iso) return;
  var OR = D.openroad = {}, FLOOR = 'roadfloor_p1', SIDE = 'roadside_p1';
  OR.on = !/[?&]props=code\b/.test(typeof location !== 'undefined' ? location.search || '' : '');
  function sheet(k) { var sh = D.SHEETS && D.SHEETS[k], im = sh && D.images && D.images[sh.image]; return im && im.naturalWidth ? { sh: sh, im: im } : null; }
  function box(k, name) { var sh = D.SHEETS && D.SHEETS[k], t = sh && sh.tiles[name]; return t ? t.split(',').map(Number) : null; }
  var GT = {};
  OR.sheetOf = function (name) { var i = name.indexOf(':'); return i > 0 ? name.slice(0, i) : FLOOR; }; // ('farm_p1:furrow_x_1' -- a tile of another sheet, 12-05 later)
  OR.tile = function (name) { // a ground diamond's pixels, { data, w, h }, or null while its sheet has not come
    if (GT[name] !== undefined) return GT[name];
    var k = OR.sheetOf(name), nm = k === FLOOR ? name : name.slice(k.length + 1), S = sheet(k), q = box(k, nm); if (!S || !q) return null;
    var cv = document.createElement('canvas'); cv.width = q[2]; cv.height = q[3]; var cx = cv.getContext('2d'); cx.drawImage(S.im, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]);
    try { return (GT[name] = { data: cx.getImageData(0, 0, q[2], q[3]).data, w: q[2], h: q[3] }); } catch (e) { return (GT[name] = null); } // (a page that may not read its pixels: the code's floor)
  };
  var v4 = function (x, y, salt) { return 1 + (D.hash(salt + ':' + x + ',' + y) % 4); };
  OR.kept = function (o, x, y) { return (o.keep || []).some(function (k) { return x >= k[0] && y >= k[1] && x < k[0] + k[2] && y < k[1] + k[3]; }); };
  OR.dressed = function (def, x, y) { var r = def.rows[y], o = def.openRoad; return !!r && r.charAt(x) === '#' && (!OR.kept(o, x, y) || !!(o.dress && o.dress.some(function (q) { return q[0] === x && q[1] === y; }))); };
  // (`dress: [[x, y], ...]`: those rock squares dressed though `keep` holds them -- their ground painted under them, their rock taken off -- for a drawn thing to stand
  // on: the road fields' boulders, js/outdoorrock.js, 12-05)
  // the ground tile a square takes, by its glyph
  // (12-04, the field seat -- THE WORLD's road fields, js/world.js W.fieldArt: `along: 'x'`, a road running along the grid's x, its rows' edges the verges, one square wide
  // plain dirt -- a track, no ruts, since 12-21; a wagons' road has its ruts laid over its squares, OR.ruts below; `along: 'xy'`, a road on the diagonal, the road's plain dirt; `grass`, the glyphs that stand on grass, '.TP' unless it says; `earth`, rows as the map's, an 'e'
  // where the ground is bare earth, not grass -- its rough grass ('g') kept)
  OR.groundAt = function (def, x, y) {
    var o = def.openRoad, row = def.rows[y] || '', c = row.charAt(x), road = o.road || '', on = function (ch) { return !!ch && (road.indexOf(ch) >= 0 || 'WV'.indexOf(ch) >= 0); };
    if (o.ground === false && c !== '#') return null; // (`ground: false`: the bounds only, the map's own floor kept -- the Glowseep's bog, 12-03 later; grass under the bank)
    if (road && on(c) && o.along) {
      var cy = function (dy) { return on((def.rows[y + dy] || '').charAt(x)); }, up = cy(-1), dn = cy(1), bareR = !!(o.earth && (o.earth[y] || '').charAt(x) === 'e');
      // (on bare earth no verge: the verges' edges are grass, a green stripe down a mountain road -- 12-05, seen in the field seat's shots)
      var nx = o.along === 'xy' || bareR || up === dn ? 'dirt_road_x' : !up ? 'verge_edge_ur' : 'verge_edge_ll';
      return nx + '_' + v4(x, y, nx);
    }
    if (road && on(c)) {
      var west = !on(row.charAt(x - 1)), east = !on(row.charAt(x + 1));
      var nm = west && !east ? 'verge_edge_ul' : east && !west ? 'verge_edge_lr' : on(row.charAt(x - 2)) ? 'dirt_road_y' : 'ruts_y';
      return nm + '_' + v4(x, y, nm);
    }
    // FARMS AND A SHORE (12-05 later, art-wanted 114 paste 3, Griz: "didn't realize I didn't get you everything, check Fresh"): `over`, rows as the map's -- 'G' a furrow
    // under grain, 'C' a furrow under cabbages (their crops js/outdoorrock.js's), 'S' stubble, 'H' shingle; with `shore`, the meadow beside shingle its edge pieces (OR.shoreAt)
    var ov = o.over ? (o.over[y] || '').charAt(x) : '';
    if (ov === 'G' || ov === 'C') return 'farm_p1:furrow_x_' + v4(x, y, 'fu');
    if (ov === 'S') return 'farm_p1:stubble_x_' + v4(x, y, 'st');
    if (ov === 'H') return 'fordshore_p1:shingle_' + v4(x, y, 'sh');
    if (o.over && o.shore && c && '~D#,'.indexOf(c) < 0) { var se = OR.shoreAt(o.over, x, y); if (se) return 'fordshore_p1:' + se; }
    var bare = !!(o.earth && (o.earth[y] || '').charAt(x) === 'e');
    if (c && c !== '#' && (o.grass || '.TP').indexOf(c) >= 0) return bare ? 'bare_earth_' + v4(x, y, 'e') : 'grass_' + v4(x, y, 'g');
    if (c === 'r' && bare) return 'bare_earth_' + v4(x, y, 'e');
    if (c === 'g' || c === 'r') return 'rough_grass_' + v4(x, y, 'r');
    if (c === '#' && OR.dressed(def, x, y)) return bare ? 'bare_earth_' + v4(x, y, 'e') : 'grass_' + v4(x, y, 'g');
    return null;
  };
  // THE RUTS A WAGON'S WHEELS APART (2026-12-21, the seat fields-1221; Griz: "5 foot with ruts in it seems smaller than a wagon road - and if not wagons probably no ruts" -- the
  // art's ruts_x has both wheels inside one 5 ft square): `openRoad.ruts: { along: 'x' | 'xy', at: [a, b] }` (js/world.js W.rutLines) -- two lines in the art's own rut colour
  // laid over the road's tiles, running on from square to square; `at` in the grid's y (along x), or in x + y (a road on the diagonal, level across the screen)
  OR.RUT = [118, 94, 74]; OR.RUTW = 0.05; // (the rut's colour in roadfloor_p1's ruts_x; half its width, a part of a square)
  var RT = {};
  OR.ruts = function (def, x, y) { // the ruts that cross this square, each its place in it; null for none
    var o = def.openRoad, r = o && o.ruts; if (!r || (o.road || '').indexOf((def.rows[y] || '').charAt(x) || '#') < 0) return null;
    var n = r.along === 'x' ? y : x + y, span = r.along === 'x' ? 1 : 2, l = r.at.map(function (a) { return a - n; }).filter(function (a) { return a > -0.1 && a < span + 0.1; });
    return l.length ? { along: r.along, at: l } : null;
  };
  OR.rutTile = function (nm, t, ru) {
    var key = nm + '|' + ru.along + '|' + ru.at.map(function (a) { return a.toFixed(2); }).join(','); if (RT[key]) return RT[key];
    var d = new Uint8ClampedArray(t.data), w = ru.along === 'x' ? OR.RUTW : OR.RUTW * 1.4;
    for (var py = 0; py < t.h; py++) for (var px = 0; px < t.w; px++) {
      var a = (px + 0.5 - t.w / 2) / t.w, b = (py + 0.5) / t.h, v = ru.along === 'x' ? b - a : 2 * b, i = (py * t.w + px) * 4; // (v: the pixel's y in the square, or its x + y)
      if (d[i + 3] && ru.at.some(function (q) { return Math.abs(v - q) < w; })) { d[i] = OR.RUT[0]; d[i + 1] = OR.RUT[1]; d[i + 2] = OR.RUT[2]; }
    }
    return (RT[key] = { data: d, w: t.w, h: t.h });
  };
  // the meadow's edge against shingle (the art desk's names: a SIDE where the pebbles lie along that edge, an OUT corner the shingle's tip at that vertex, an IN corner the
  // meadow's notch at that vertex): shingle across one edge its side; across two edges that meet, the notch at the far vertex; across two facing or three, shingle; only at a
  // corner (the diagonal), that tip. Edges: UR the square (x, y-1), LR (x+1, y), LL (x, y+1), UL (x-1, y)
  OR.shoreAt = function (over, x, y) {
    var H = function (dx, dy) { return (over[y + dy] || '').charAt(x + dx) === 'H'; };
    var ur = H(0, -1), lr = H(1, 0), ll = H(0, 1), ul = H(-1, 0), n = ur + lr + ll + ul;
    if (n === 1) return 'shingle_side_' + (ur ? 'ur' : lr ? 'lr' : ll ? 'll' : 'ul');
    if (n === 2) return ur && ul ? 'shingle_in_b' : ur && lr ? 'shingle_in_l' : lr && ll ? 'shingle_in_t' : ll && ul ? 'shingle_in_r' : 'shingle_' + v4(x, y, 'sh');
    if (n > 2) return 'shingle_' + v4(x, y, 'sh');
    return H(-1, -1) ? 'shingle_out_t' : H(1, -1) ? 'shingle_out_r' : H(1, 1) ? 'shingle_out_b' : H(-1, 1) ? 'shingle_out_l' : null;
  };
  // the roadside pieces on a dressed # square: its open neighbours say which of its edges the line runs along
  OR.sidePieces = function (m, x, y, side) {
    var op = function (dx, dy) { var s = m.at(x + dx, y + dy); return !!(s && s.open); }, e = {};
    if (op(0, 1)) e['-y'] = 1; if (op(0, -1)) e['+y'] = 1; if (op(1, 0)) e['-x'] = 1; if (op(-1, 0)) e['+x'] = 1;
    if (!Object.keys(e).length) {
      if (op(1, 1)) { e['-x'] = 1; e['-y'] = 1; } if (op(-1, -1)) { e['+x'] = 1; e['+y'] = 1; }
      if (op(-1, 1)) { e['-y'] = 1; e['+x'] = 1; } if (op(1, -1)) { e['+y'] = 1; e['-x'] = 1; }
    }
    return OR.piecesFor(e, side);
  };
  // THE FIELD'S RAILS AS THE ROADSIDE'S FENCE (12-04, the field seat -- THE WORLD's road fields, js/world.js W.fieldArt): `openRoad: { fence: 'f' }` -- each rail square ('f',
  // "the rail": it stands in the way, as ever) the roadside's fence in place of the code's rail, along the line it makes: on the field's far edges FULL, on its near edges LOW
  // (so it never hides a figure), a corner where two edges meet; off the edges, along its run of rails, FULL where the ground lies toward the camera, LOW where it lies away
  OR.fencePieces = function (m, x, y, ch) {
    var at = function (dx, dy) { var s = m.at(x + dx, y + dy); return s ? s.ch : null; }, e = {}, W1 = m.w - 1, H1 = m.h - 1, open = function (dx, dy) { var s = m.at(x + dx, y + dy); return !!(s && s.walk); };
    if (y === 0) e['-y'] = 1; if (y === H1) e['+y'] = 1; if (x === 0) e['-x'] = 1; if (x === W1) e['+x'] = 1;
    if (!Object.keys(e).length) {
      if (at(1, 0) === ch || at(-1, 0) === ch) e[open(0, 1) || !open(0, -1) ? '-y' : '+y'] = 1;
      if (at(0, 1) === ch || at(0, -1) === ch) e[open(1, 0) || !open(-1, 0) ? '-x' : '+x'] = 1;
      if (!Object.keys(e).length) e['-y'] = 1; // (a rail alone: a length of fence along x)
    }
    return OR.piecesFor(e, 'fence');
  };
  OR.piecesFor = function (e, side) {
    var out = [], bank = side === 'bank';
    if (e['-x'] && e['-y']) { out.push(bank ? 'bank_inner_corner_x' : side + '_corner_y'); delete e['-x']; delete e['-y']; }   // (BACK: the line turns at the square's far vertex)
    if (e['+x'] && e['+y']) { out.push(bank ? 'bank_outer_corner_x_low' : side + '_corner_x_low'); delete e['+x']; delete e['+y']; } // (FRONT, low: at its near vertex)
    if (e['-y']) out.push(side + '_straight_x'); if (e['+y']) out.push(side + '_straight_x_low');
    if (e['-x']) out.push(side + '_straight_y'); if (e['+x']) out.push(side + '_straight_y_low');
    return out;
  };
  function sideProp(sq, name) {
    return { kind: 'roadside', piece: name, sq: sq, depth: sq.x + sq.y + 0.5, gz: 0, draw: function (ctx) {
      var S = sheet(SIDE), q = box(SIDE, name); if (!S || !q) { if (D.SHEETS && D.SHEETS[SIDE] && D.spr && D.spr.load) D.spr.load(D.SHEETS[SIDE].image); return; }
      var c = iso.center(sq.x, sq.y, 0), s = iso.toScreen(c.x, c.y - iso.TH / 2); // (the anchor: the top vertex of its square)
      ctx.drawImage(S.im, q[0], q[1], q[2], q[3], Math.round(s.x - q[4]), Math.round(s.y - q[5]), q[2], q[3]);
    } };
  }
  // THE LANTERN POST AS A DRAWN LAMP (2026-12-03 evening, the maps seat maps-1203e, on Griz's "start the seat on the two map signatures" -- the signature list's item 4,
  // the Point): `openRoad: { lamp: [[x, y], ...] }` -- each of those squares' post ('P', a post's rules: it stands in the way and gives half cover, as ever) drawn as the
  // Wet's deep-station lamp (wetlamp_p1: an iron cage lantern on a wooden post's arm, its flame four frames), in place of the code's stalagmite; the glow is the map's
  // `lights`, as before. Until its sheet comes the code's post stands
  var LAMP = 'wetlamp_p1';
  OR.lampAt = function (def, x, y) { var o = def && def.openRoad; return !!(o && o.lamp && o.lamp.some(function (q) { return q[0] === x && q[1] === y; })); };
  function lampDraw(p) {
    var was = p.draw;
    return function (ctx) {
      var sh = D.SHEETS && D.SHEETS[LAMP], im = sh && D.images && D.images[sh.image];
      if (!im || !im.naturalWidth) { if (sh && D.spr && D.spr.load && !D.spr.offline) D.spr.load(sh.image); if (was) was.call(p, ctx); else codePost(ctx, p); return; }
      var a = sh.anims.lit, f = Math.floor((typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000 * a.fps) % a.frames;
      var c = iso.center(p.sq.x, p.sq.y, p.sq.gz), s = iso.toScreen(c.x, c.y);
      ctx.drawImage(im, f * sh.fw, a.row * sh.fh, sh.fw, sh.fh, Math.round(s.x - sh.ax), Math.round(s.y - sh.ay), sh.fw, sh.fh);
    };
  }
  function codePost(ctx, p) { var im = p.img || (p.make && (p.img = p.make())); if (!im) return; var c = iso.center(p.sq.x, p.sq.y, p.gz), s = iso.toScreen(c.x, c.y); ctx.drawImage(im.canvas, s.x - im.ax, s.y - im.ay); }
  // the fight's own sheets (12-03 later, as js/caveart.js after mode=lazy1003): a map on the open road names them to the fight as the camp's props do (js/circles.js C.propSheets)
  var C0 = D.circles;
  if (C0 && C0.propSheets) { var ps0 = C0.propSheets; C0.propSheets = function (def) { var out = ps0.apply(this, arguments); if (def && OR.on && def.openRoad) [FLOOR, SIDE].concat(def.openRoad.lamp ? [LAMP] : []).forEach(function (k) { if (out.indexOf(k) < 0 && D.SHEETS && D.SHEETS[k]) out.push(k); }); return out; }; }
  var load0 = iso.load;
  iso.load = function (def) {
    var o = def && OR.on && def.openRoad;
    if (o) {
      if (!def.under && def.rows.some(function (r) { return r.indexOf('#') >= 0; })) def.under = def.rows.map(function (r, y) { var s = ''; for (var x = 0; x < r.length; x++) s += OR.dressed(def, x, y) ? 'g' : ' '; return s; });
      def.groundArtZ = true;
      def.groundArt = function (x, y, m) {
        if (!sheet(FLOOR)) { // (its sheet not come yet: the code's floor this time, baked again when it comes -- asked once a floor; a page where it never comes keeps the code's)
          var src = D.SHEETS && D.SHEETS[FLOOR] && D.SHEETS[FLOOR].image;
          if (m && src && D.spr && D.spr.load && !m.roadAsked) { m.roadAsked = true; D.spr.load(src).then(function () { if (iso.map === m && sheet(FLOOR)) iso.rebake(m); }); }
          return null;
        }
        var nm = OR.groundAt(def, x, y); if (!nm) return null;
        var t = OR.tile(nm), ru = t && OR.ruts(def, x, y); if (t) return ru ? OR.rutTile(nm, t, ru) : t;
        var k = OR.sheetOf(nm); // (a tile of another sheet not come yet: the code's floor this time, baked again when it comes -- asked once a floor a sheet)
        if (k !== FLOOR && m && !sheet(k) && D.SHEETS && D.SHEETS[k] && D.spr && D.spr.load) { m.orAsked = m.orAsked || {}; if (!m.orAsked[k]) { m.orAsked[k] = 1; D.spr.load(D.SHEETS[k].image).then(function () { if (iso.map === m && sheet(k)) iso.rebake(m); }); } }
        return null;
      };
      if (D.SHEETS && D.SHEETS[SIDE] && D.spr && D.spr.load) D.spr.load(D.SHEETS[SIDE].image);
    }
    var m = load0.apply(this, arguments);
    if (o) {
      m.props = m.props.filter(function (p) { return !(p.kind === 'rock' && p.sq && OR.dressed(def, p.sq.x, p.sq.y)); });
      if (o.side) m.sq.forEach(function (s) { if (OR.dressed(def, s.x, s.y)) OR.sidePieces(m, s.x, s.y, o.side).forEach(function (nm) { m.props.push(sideProp(s, nm)); }); });
      if (o.fence) { // (the rails: the code's rail block goes, the fence stands -- until its sheet comes the code's rail is drawn)
        var rail = {};
        m.props.forEach(function (p) { if (p.kind === 'block' && p.sq && o.fence.indexOf(p.sq.ch) >= 0) rail[p.sq.x + ',' + p.sq.y] = p; });
        m.sq.forEach(function (s) { if (o.fence.indexOf(s.ch) < 0) return; OR.fencePieces(m, s.x, s.y, s.ch).forEach(function (nm, i) { var fp = sideProp(s, nm), was = rail[s.x + ',' + s.y], d0 = fp.draw; fp.kind = 'fence'; fp.draw = function (ctx) { if (sheet(SIDE)) d0(ctx); else if (was && i === 0) codePost(ctx, was); else d0(ctx); }; m.props.push(fp); }); });
        m.props = m.props.filter(function (p) { return !(p.kind === 'block' && p.sq && rail[p.sq.x + ',' + p.sq.y] === p); });
      }
      if (o.lamp) { m.props.forEach(function (p) { if (p.kind === 'pillar' && p.sq && OR.lampAt(def, p.sq.x, p.sq.y)) { p.lampPost = true; p.draw = lampDraw(p); } }); if (D.SHEETS && D.SHEETS[LAMP] && D.spr && D.spr.load && !D.spr.offline) D.spr.load(D.SHEETS[LAMP].image); }
      m.sorted = null;
    }
    return m;
  };
})();
