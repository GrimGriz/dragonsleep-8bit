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
  OR.tile = function (name) { // a ground diamond's pixels, { data, w, h }, or null while its sheet has not come
    if (GT[name] !== undefined) return GT[name];
    var S = sheet(FLOOR), q = box(FLOOR, name); if (!S || !q) return null;
    var cv = document.createElement('canvas'); cv.width = q[2]; cv.height = q[3]; var cx = cv.getContext('2d'); cx.drawImage(S.im, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]);
    try { return (GT[name] = { data: cx.getImageData(0, 0, q[2], q[3]).data, w: q[2], h: q[3] }); } catch (e) { return (GT[name] = null); } // (a page that may not read its pixels: the code's floor)
  };
  var v4 = function (x, y, salt) { return 1 + (D.hash(salt + ':' + x + ',' + y) % 4); };
  OR.kept = function (o, x, y) { return (o.keep || []).some(function (k) { return x >= k[0] && y >= k[1] && x < k[0] + k[2] && y < k[1] + k[3]; }); };
  OR.dressed = function (def, x, y) { var r = def.rows[y]; return !!r && r.charAt(x) === '#' && !OR.kept(def.openRoad, x, y); };
  // the ground tile a square takes, by its glyph
  OR.groundAt = function (def, x, y) {
    var o = def.openRoad, row = def.rows[y] || '', c = row.charAt(x), road = o.road || '', on = function (ch) { return !!ch && (road.indexOf(ch) >= 0 || 'WV'.indexOf(ch) >= 0); };
    if (o.ground === false && c !== '#') return null; // (`ground: false`: the bounds only, the map's own floor kept -- the Glowseep's bog, 12-03 later; grass under the bank)
    if (road && on(c)) {
      var west = !on(row.charAt(x - 1)), east = !on(row.charAt(x + 1));
      var nm = west && !east ? 'verge_edge_ul' : east && !west ? 'verge_edge_lr' : on(row.charAt(x - 2)) ? 'dirt_road_y' : 'ruts_y';
      return nm + '_' + v4(x, y, nm);
    }
    if (c === '.' || c === 'T' || c === 'P') return 'grass_' + v4(x, y, 'g');
    if (c === 'g' || c === 'r') return 'rough_grass_' + v4(x, y, 'r');
    if (c === '#' && OR.dressed(def, x, y)) return 'grass_' + v4(x, y, 'g');
    return null;
  };
  // the roadside pieces on a dressed # square: its open neighbours say which of its edges the line runs along
  OR.sidePieces = function (m, x, y, side) {
    var op = function (dx, dy) { var s = m.at(x + dx, y + dy); return !!(s && s.open); }, e = {};
    if (op(0, 1)) e['-y'] = 1; if (op(0, -1)) e['+y'] = 1; if (op(1, 0)) e['-x'] = 1; if (op(-1, 0)) e['+x'] = 1;
    if (!Object.keys(e).length) {
      if (op(1, 1)) { e['-x'] = 1; e['-y'] = 1; } if (op(-1, -1)) { e['+x'] = 1; e['+y'] = 1; }
      if (op(-1, 1)) { e['-y'] = 1; e['+x'] = 1; } if (op(1, -1)) { e['+y'] = 1; e['-x'] = 1; }
    }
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
  // the fight's own sheets (12-03 later, as js/caveart.js after mode=lazy1003): a map on the open road names them to the fight as the camp's props do (js/circles.js C.propSheets)
  var C0 = D.circles;
  if (C0 && C0.propSheets) { var ps0 = C0.propSheets; C0.propSheets = function (def) { var out = ps0.apply(this, arguments); if (def && OR.on && def.openRoad) [FLOOR, SIDE].forEach(function (k) { if (out.indexOf(k) < 0 && D.SHEETS && D.SHEETS[k]) out.push(k); }); return out; }; }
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
        var nm = OR.groundAt(def, x, y); return nm ? OR.tile(nm) : null;
      };
      if (D.SHEETS && D.SHEETS[SIDE] && D.spr && D.spr.load) D.spr.load(D.SHEETS[SIDE].image);
    }
    var m = load0.apply(this, arguments);
    if (o) {
      m.props = m.props.filter(function (p) { return !(p.kind === 'rock' && p.sq && OR.dressed(def, p.sq.x, p.sq.y)); });
      if (o.side) m.sq.forEach(function (s) { if (OR.dressed(def, s.x, s.y)) OR.sidePieces(m, s.x, s.y, o.side).forEach(function (nm) { m.props.push(sideProp(s, nm)); }); });
      m.sorted = null;
    }
    return m;
  };
})();
