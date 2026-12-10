/* DEEP16 -- THE CAVES' ART ON THE FIGHT MAPS (2026-12-03, the maps seat maps-1203, on Griz's "Opus maps seat, your 5" -- piece 2; the map review of 12-02,
   the-lab/pocket-dm-map-review-2026-12-02.md, ask 5: "cave floor and wall pieces on the diamonds"; his 12-02, lifting the 10-29 rule against art on the diamonds: "I suspect
   the reasoning was that weeks usage budget, let's overrule that"). The art desk's CAVES-CUTTER-HANDOFFb, cut by tools/caves-sheet.py: cavefloor_p1 (64 floor diamonds on the
   highway's phase) and cavewall_p1 (the 84 px walls, the 9 px near stubs, the ledges). THE LOOK ONLY: no square of a map changes -- its rows, heights and rules are as built.
   A map in data/maps.js (or data/cavern.js) that carries `caveArt: true` -- or `caveArt: { floor: 'slate' | 'sandy' }` -- is dressed as it loads:
     THE FLOOR -- painted into the baked floor through js/iso.js's `groundArt` (on raised squares too, `groundArtZ`): raw floor ('.') and what stands on it (P c k f w y), and the
       ledges' and slabs' tops (L /), take the map's floor family -- CAVE-FLOOR, the approved limestone, unless the map says, or its `stone` is slate -- four variants by square;
       rubble ('r') ROUGH-GROUND (the rubble's scatter still lies over it: js/circles.js). The made road ('=') the highway's carved road since 12-03 evening (CA.roadAt,
       hwfloor_p1); a door's threshold ('d') and water ('~' 'D') stay the code's.
     THE WALLS -- a rock square's faces laid with the wall modules over the code's own (js/iso.js `rockArt`), where the face's foot is the floor at ground level: a far wall's
       face toward +gy (along x) the module's WALL-84-X, toward +gx (along y) WALL-84-Y, each on the open square it faces (the art's anchor is that square's top vertex, the
       cell map's `ground_anchor`); a far rock showing both faces the OUTER corner on its own square (the FRONT profile, apex nearest the eye); a face whose open square has
       rock with a face toward it on its other back side too the INNER corner (BACK), its two halves drawn one into each rock's canvas. The engine's far wall is 84 px x
       D.hscale (168 at the default 2): the module stands its 84 px from the foot and the code's face goes on above it into the dark. A near wall cut to its 9 px stub (every
       open floor round it at ground level) is the STUB-09 square whole: a straight run along x or y by the floor behind it, an outer corner where floor lies behind on both
       back sides, an inner corner where only the diagonal is open. Built walls ('b') and roofs stay the code's. Not laid: the ledge faces (LEDGE-20, -40) -- the raised squares'
       faces are baked with the floor, and the brief named floors, walls and stubs.
   Until the sheets have come (they load as the floor is first laid) the code draws as before, and the floor is painted again when they land. `&props=code` keeps the code's. */
'use strict';
(function () {
  var D = window.D16, iso = D && D.iso; if (!iso) return;
  var CA = D.caveart = {}, FLOOR = 'cavefloor_p1', WALL = 'cavewall_p1', SCENE = 'cavescenery_p1', HW = 32, HH = 16, STUB = 9;
  CA.SHEETS = [FLOOR, WALL, SCENE];
  CA.on = !/[?&]props=code\b/.test(typeof location !== 'undefined' ? location.search || '' : '');
  function sheet(k) { var sh = D.SHEETS && D.SHEETS[k], im = sh && D.images && D.images[sh.image]; return im && im.naturalWidth ? { sh: sh, im: im } : null; }
  function box(k, name) { var sh = D.SHEETS && D.SHEETS[k], t = sh && sh.tiles[name]; return t ? t.split(',').map(Number) : null; }
  CA.has = function (k, name) { return !!box(k, name); };
  // THE KING'S ROAD (2026-12-03 evening, the maps seat maps-1203e, on Griz's "start the seat on the two map signatures" -- the maps lane's signature list, item 1): a map
  // whose rows carry the made road ('=') wants the highway's floor too (hwfloor_p1, the art desk's §108 page 1, the carved road), and only such a map asks for it
  var HWF = 'hwfloor_p1';
  CA.hasRoad = function (def) { return !!(def && def.rows && def.rows.some(function (r) { return r.indexOf('=') >= 0; })); };
  CA.sheetsFor = function (def) { return CA.daylit(def) ? [RAVINE, FACES].concat(CA.sceneOf(def) ? [SCENE] : [], CA.hasRoad(def) ? [HWF] : []) : CA.hasRoad(def) ? CA.SHEETS.concat([HWF]) : CA.SHEETS; };
  // A RAVINE'S ROCK IN DAYLIGHT (12-05 later, art-wanted 114 paste 2 back, Griz: "didn't realize I didn't get you everything, check Fresh"): ravine_p1, cut under the cave
  // kit's own names (tools/outdoorrock-sheet.py paste2) -- under the sky (CA.daylit) a map's walls and stubs are the ravine's, lit evenly up the face (no fade into the dark),
  // each far face its turf cap on top; and a raised square's faces (the ledges' places, CA.ledges) an earth bank (`bank_`) or a rock step (`step_`) by its ground
  // (CA.faceOf). `raisedFaces: true` gives a map with no rock of its own the faces alone (the Pit road's hills, the Gnoll Hills: their heights stood in the code's stone)
  var RAVINE = 'ravine_p1';
  // THE TALL FACES (12-08, art-wanted 115, tools/outdoorrock-sheet.py paste115): faces115_p1, the raised ground's faces at 60 and 80 px (a mountain field's high terraces, the Point's
  // south edge) under the ledges' names -- bank_ledge_<60|80>_..., step_ledge_<60|80>_...; under the sky only (the cave kit has no such heights, its raised ground keeps the code's face)
  var FACES = 'faces115_p1', TALL = /^(bank|step)_ledge_(60|80)_/;
  CA.FACES = FACES; CA.tallOk = function (def, d) { return d === 60 || d === 80 ? CA.daylit(def) : false; };
  var skey = function (day, nm, WS) { return day && TALL.test(nm) ? FACES : WS; }; // (the sheet a face's name lives on)
  CA.RAVINE = RAVINE;
  CA.daylit = function (def) { return !!(def && ((def.caveArt && def.caveArt.outdoor) || (!def.caveArt && def.raisedFaces))); };
  CA.faceOf = function (def, s) { var e = def.openRoad && def.openRoad.earth; return e ? ((e[s.y] || '').charAt(s.x) === 'e' ? 'step_' : 'bank_') : def.caveArt ? 'step_' : 'bank_'; }; // (bare earth or a rocky map a rock step, grass an earth bank)
  // (under the sky the scenery's sheet only where the map has its pieces -- a stalagmite, a cocoon, strung webs: Web Gulch's strung end, 12-05)
  CA.sceneOf = function (def) { return !!(def && ((def.webs && def.webs.length) || (def.rows || []).some(function (r) { return /[Pc]/.test(r); }))); };
  // UNDER THE SKY (12-04, the field seat -- THE WORLD's road fields, js/world.js W.fieldArt): `caveArt: { floor: 'none', outdoor: true }` -- the rock's walls and stubs only, as a
  // ravine's: no stalactites, trickles or cave mushrooms (CA.more), and of the sheets only the walls' asked for (and the scenery's where the map has its pieces, CA.sceneOf).
  // Web Gulch's strung end since 12-05 (Griz, of its stalactites: "those stalag-from the top things look bad, was the question to remove them?")
  CA.outdoor = function (def) { return !!(def && def.caveArt && def.caveArt.outdoor); };
  CA.ready = function (def) { return CA.on && CA.sheetsFor(def).every(function (k) { return !!sheet(k); }); };
  var GT = {};
  CA.tile = function (name, k) { // a floor diamond's pixels, { data, w, h }, or null while its sheet has not come (k: the sheet, else the cave floor's)
    k = k || FLOOR; var key = k + ':' + name; if (GT[key] !== undefined) return GT[key];
    var S = sheet(k), q = box(k, name); if (!S || !q) return null;
    var cv = document.createElement('canvas'); cv.width = q[2]; cv.height = q[3]; var cx = cv.getContext('2d'); cx.drawImage(S.im, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]);
    try { return (GT[key] = { data: cx.getImageData(0, 0, q[2], q[3]).data, w: q[2], h: q[3] }); } catch (e) { return (GT[key] = null); } // (a page that may not read its pixels: the code's floor)
  };
  var pick = function (x, y, salt, n) { return 1 + (D.hash(salt + ':' + x + ',' + y) % n); };
  CA.FLOORS = { cave: 'cave_floor', slate: 'slate_floor', sandy: 'sandy_floor' };
  CA.FLOORED = '.PcLkfwy/';
  CA.family = function (def) { var o = def.caveArt, f = (o && o.floor) || (def.stone === 'slate' ? 'slate' : 'cave'); return f === 'none' ? null : CA.FLOORS[f] || CA.FLOORS.cave; }; // ('none': the walls only -- Web Gulch's earth floor stays)
  // the floor tile a square takes, by its glyph (null: the code's)
  CA.groundAt = function (def, x, y) {
    var c = (def.rows[y] || '').charAt(x); if (!CA.family(def)) return null;
    if (c === 'r') return 'rough_ground_' + pick(x, y, 'r', 4);
    if (c && CA.FLOORED.indexOf(c) >= 0) return CA.family(def) + '_' + pick(x, y, 'f', 4);
    return null;
  };
  // the road's tile on a '=' square (null: not the road): the carved road, dressed granite along the grid's y (ROAD-Y, the way every road on these maps runs), four variants by
  // the square; where the road's run across its row meets water at either end it is a causeway over the water -- the art desk's causeway blocks (BLOCK-Y; the Causeway's
  // crossing), the pool's own rock shore on the water beside it (js/waterart.js), so no DROP edge is laid. Its edges against the limestone are the diamond's own: the art's
  // EDGE/OUT/IN and PAVE-RAW pieces run to the highway's own slate cavern, not to this limestone
  CA.roadAt = function (def, x, y) {
    var row = def.rows[y] || ''; if (row.charAt(x) !== '=') return null;
    var a = x, b = x; while (row.charAt(a - 1) === '=') a--; while (row.charAt(b + 1) === '=') b++;
    var wet = function (ch) { return ch === '~' || ch === 'D'; };
    return (wet(row.charAt(a - 1)) || wet(row.charAt(b + 1)) ? 'block_y' : 'road_y') + pick(x, y, 'rd', 4);
  };
  var rockAt = function (m, x, y) { var s = m.at(x, y); return !!(s && !s.open && s.ch === '#'); };
  // a far wall's face: 'L' (toward +gy, along x) or 'R' (toward +gx, along y); the inner corner where the open square it faces has a far wall on its other back side too
  CA.face = function (m, s, side) {
    var fx = side === 'L' ? s.x : s.x + 1, fy = side === 'L' ? s.y + 1 : s.y, o = side === 'L' ? m.at(fx - 1, fy) : m.at(fx, fy - 1);
    if (o && o.rock === 'far' && o.ch === '#' && m.gz(fx, fy) === 0) return 'wall_84_' + (pick(fx, fy, 'i', 2) === 1 ? 'x' : 'y') + '_inner_corner'; // (the same piece in both rocks' canvases: picked by the open square)
    var ax = side === 'L' ? 'x' : 'y'; return 'wall_84_' + ax + '_plain_' + pick(s.x, s.y, 'w' + ax, 3);
  };
  CA.outer = function (s) { return 'wall_84_' + (pick(s.x, s.y, 'o', 2) === 1 ? 'x' : 'y') + '_outer_corner'; };
  // a near stub by the floor behind it: across its upper-right edge (x, y-1) a run along x, its upper-left (x-1, y) along y; both an outer corner, only the diagonal an inner
  CA.stub = function (m, s) {
    var bx = m.isOpen(s.x, s.y - 1), by = m.isOpen(s.x - 1, s.y), ax = pick(s.x, s.y, 'sc', 2) === 1 ? 'x' : 'y';
    if (bx && !by) return 'stub_09_x_plain_' + pick(s.x, s.y, 's', 3);
    if (by && !bx) return 'stub_09_y_plain_' + pick(s.x, s.y, 's', 3);
    return 'stub_09_' + ax + (bx && by ? '_outer_corner' : '_inner_corner');
  };
  // the modules a rock square takes, each [name, the anchor square's top vertex off the rock's ground centre in px: dx, dy, the face's foot px up] -- the canvas's ox, oy are
  // that centre. A far face stands on whatever its foot is (the floor in front at its height, a ledge, a stub's cut top: js/iso.js rockCanvas's fR, fL)
  CA.pieces = function (m, s, o) {
    if (s.ch !== '#') return [];
    if (o.far) {
      var L = o.fL != null, R = o.fR != null;
      if (L && R && o.fL === o.fR) return [[CA.outer(s), 0, -HH, o.fL]];
      var out = []; if (L) out.push([L && R ? 'wall_84_x_plain_' + pick(s.x, s.y, 'wx', 3) : CA.face(m, s, 'L'), -HW, 0, o.fL]); if (R) out.push([L && R ? 'wall_84_y_plain_' + pick(s.x, s.y, 'wy', 3) : CA.face(m, s, 'R'), HW, 0, o.fR]); return out;
    }
    if (m.def.nearFoot) return [];
    if (o.top === STUB) return [[CA.stub(m, s), 0, -HH, 0]];
    var h = o.top - STUB; // (a stub beside a ledge is cut a stub's height over the ledge: its face from the ground is the ledge's outer corner, the stub lifted onto it)
    return h === 20 || h === 40 || CA.tallOk(m.def, h) ? [['ledge_' + h + '_' + (pick(s.x, s.y, 'lo', 2) === 1 ? 'x' : 'y') + '_outer_corner', 0, -HH, 0], [CA.stub(m, s), 0, -HH, h]] : [];
  };
  // A RAISED SQUARE'S FACES (the ledges 'L' and slabs '/', and a map's heights): where a face drops 20 or 40 px -- one or two 2.5 ft steps at the game's D.hscale 2, the art
  // desk's LEDGE-20 and LEDGE-40 -- the module stands on the lower square in front (anchor: its top vertex at its own floor), as a wall's does; both faces the same drop,
  // the outer corner on the square's own; the lower square with a raised square of the same height on its other back side, the inner corner. Any other drop keeps the
  // code's face. The ramps (LEDGE-*-RAMP) are not laid: a slab's rules are a raised square's and its top is the floor's art.
  CA.ledges = function (m, s) {
    var dropTo = function (x, y) { var n = m.at(x, y); return s.gz - (n && n.open ? n.gz : 0); };
    var stk = function (d) { return CA.stackOk(m.def, d); };
    var dL = dropTo(s.x, s.y + 1), dR = dropTo(s.x + 1, s.y), ok = function (d) { return d === 20 || d === 40 || CA.tallOk(m.def, d) || stk(d); }, out = [];
    var inner = function (ox, oy) { var o2 = m.at(ox, oy); return !!(o2 && o2.open && o2.gz === s.gz); }; // (the lower square's other back side raised as high: its face drops as far)
    // (a stacked face, CA.stackOk: the 80 px module from the foot up, one every 40 px, the last under the lip -- each [the module's rise, its foot's drop], the foot's first)
    var rise = function (d) { if (!stk(d)) return [[d, d]]; var o = []; for (var t = d; t > 80; t -= 40) o.push([80, t]); o.push([80, 80]); return o; };
    if (ok(dL) && dL === dR) return rise(dL).map(function (r) { return ['ledge_' + r[0] + '_' + (pick(s.x, s.y, 'lo', 2) === 1 ? 'x' : 'y') + '_outer_corner', 0, -HH + r[1]]; });
    if (ok(dL)) rise(dL).forEach(function (r) { out.push([inner(s.x - 1, s.y + 1) ? 'ledge_' + r[0] + '_' + (pick(s.x, s.y + 1, 'li', 2) === 1 ? 'x' : 'y') + '_inner_corner' : 'ledge_' + r[0] + '_x_plain_' + pick(s.x, s.y + (r[1] === dL ? 0 : r[1]), 'lx', 3), -HW, r[1]]); });
    if (ok(dR)) rise(dR).forEach(function (r) { out.push([inner(s.x + 1, s.y - 1) ? 'ledge_' + r[0] + '_' + (pick(s.x + 1, s.y, 'li', 2) === 1 ? 'x' : 'y') + '_inner_corner' : 'ledge_' + r[0] + '_y_plain_' + pick(s.x + (r[1] === dR ? 0 : r[1]), s.y, 'ly', 3), HW, r[1]]); });
    return out;
  };
  // A FACE TALLER THAN THE ART'S 80 PX (12-10, the seat wallmap-1210 -- the Crawling Walls, data/maps.js crawlwalls: faces of 20 and 30 ft, made to be climbed, held and walked):
  // on a map under the sky that says `tallFaces: true`, a drop over 80 px on the 20 px mark is the 80 px module stacked from its foot to the lip (CA.ledges' `rise`), where every
  // other map keeps the code's face for such a drop. The map's own word, so no other map's look changes
  CA.stackOk = function (def, d) { return !!(def && def.tallFaces) && CA.daylit(def) && d > 80 && d % 20 === 0; };
  // A FAR FACE AS TALL AS THE ENGINE'S: the module is 84 px (the engine's WALL at &hscale=1); the far wall is WALL x D.hscale (168 at the default 2: js/main.js). So the face
  // is the module from its foot, and the module again over it as often as the face is tall, each darkened up the face as the code's face goes into the dark (js/iso.js
  // rockCanvas: v - pow(up, 1.6) x 0.62 of the ramp; here black over the module, the same curve, 0.95 at most) -- the code's brown face no longer shows over the grey stone
  CA.RISE = 84;
  CA.fade = function (up) { return Math.min(0.95, Math.pow(Math.max(0, up), 1.6) * 0.62 / 0.46); };
  var FD = {};
  CA.dark = function (name, a0, a1) { // the module with black over it from a0 at its face's foot to a1 a module's rise above (null: the module as drawn)
    if (!(a1 > 0.01)) return null;
    var key = name + '|' + a0.toFixed(2) + '|' + a1.toFixed(2); if (FD[key]) return FD[key];
    var S = sheet(WALL), q = box(WALL, name); if (!S || !q) return null;
    var cv = document.createElement('canvas'); cv.width = q[2]; cv.height = q[3]; var cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
    cx.drawImage(S.im, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]);
    cx.globalCompositeOperation = 'source-atop';
    var foot = q[5] + HH; // (the face's foot: its baseline's middle, a half square under the anchor)
    for (var y = 0; y < q[3]; y++) { var t = Math.max(0, Math.min(1, (foot - y) / CA.RISE)), a = a0 + (a1 - a0) * t; if (a > 0.005) { cx.fillStyle = 'rgba(0,0,0,' + a.toFixed(3) + ')'; cx.fillRect(0, y, q[2], 1); } }
    return (FD[key] = cv);
  };
  var load0 = iso.load;
  iso.load = function (def) {
    var on = !!(def && CA.on && def.caveArt), faces = !on && !!(def && CA.on && def.raisedFaces);
    // THE STONE THE CAVE IS DRAWN IN (12-03 later, his "didn't we code the gricks to be adjustable to terrain cause they have some camouflage ability?"): a map the art
    // dresses names the art's own stone, 'limestone' (js/iso.js STONES), unless it names one -- so the grick's and the roper's hides (js/sprites.js S.STONE) and whatever
    // the code still draws in the stone (a face no module fits, a rough square's stones) are the stone round them; with the art off (&props=code) the map's own, brown
    if (on && !def.stone) def.stone = 'limestone';
    if (on || faces) {
      var day = CA.daylit(def), WS = day ? RAVINE : WALL; // (under the sky the ravine's rock in daylight -- CA.daylit)
      var ready = function () { return day ? CA.ready(def) : CA.ready(); };
      var named = function (n, s) { return day && /^ledge_/.test(n) ? CA.faceOf(def, s) + n : n; }; // (a raised square's face outdoors: an earth bank or a rock step by its ground)
      def.ledgeArt = function (cx, m, s, o) { // (a raised square's faces: js/iso.js bake)
        if (!ready()) { CA.fetch(m); return; }
        var S = sheet(WS);
        CA.ledges(m, s).forEach(function (p) {
          var nm = named(p[0], s), K = skey(day, nm, WS), q = box(K, nm), S2 = sheet(K); if (q && S2) cx.drawImage(S2.im, q[0], q[1], q[2], q[3], Math.round(o.ox + p[1] - q[4]), Math.round(o.oy + p[2] - q[5]), q[2], q[3]);
        });
      };
    }
    if (on) {
      def.groundArtZ = true;
      def.groundArt = function (x, y, m) {
        if (!ready()) { CA.fetch(m); return null; } // (its sheets not come yet: the code's floor this time, baked again when they come)
        var nm = CA.groundAt(def, x, y); if (nm) return CA.tile(nm);
        var rd = CA.roadAt(def, x, y); if (!rd) return null; // (the king's road, 12-03 evening)
        if (!sheet(HWF)) { CA.fetchRoad(m); return null; } // (the highway's sheet not come yet: the code's slabs this time, the floor baked again when it comes)
        return CA.tile(rd, HWF);
      };
      def.rockArt = function (cx, m, s, o) {
        if (!ready()) { CA.fetch(m); return; }
        var S = sheet(WS);
        CA.pieces(m, s, o).forEach(function (p) {
          var nm = named(p[0], s), q = box(skey(day, nm, WS), nm); if (!q) return; if (!o.far) S = sheet(skey(day, nm, WS)) || S;
          var x0 = Math.round(o.ox + p[1] - q[4]), y0 = Math.round(o.oy + p[2] - q[5] - p[3]);
          if (!o.far) { cx.drawImage(S.im, q[0], q[1], q[2], q[3], x0, y0, q[2], q[3]); return; }
          var span = Math.max(CA.RISE, o.top - p[3]), n = Math.ceil(span / CA.RISE - 0.01);
          for (var k = n - 1; k >= 0; k--) { // (the highest first: each lower module's ragged top over the one above it; under the sky lit evenly up the face, no dark)
            var dk = !day && n > 1 ? CA.dark(p[0], CA.fade(k * CA.RISE / span), CA.fade((k + 1) * CA.RISE / span)) : null;
            if (dk) cx.drawImage(dk, x0, y0 - k * CA.RISE); else cx.drawImage(S.im, q[0], q[1], q[2], q[3], x0, y0 - k * CA.RISE, q[2], q[3]);
          }
          // the turf cap on the face's top, the ravine's (the art desk's notes: "the separate turf cap at (gx, gy - 168)", its rim over the top line, its roots down the rock)
          var cq = day && /^wall_84_/.test(nm) ? box(WS, nm.replace('wall_84_', 'cap_')) : null;
          if (cq) cx.drawImage(S.im, cq[0], cq[1], cq[2], cq[3], Math.round(o.ox + p[1] - cq[4]), Math.round(o.oy + p[2] - p[3] - span - cq[5]), cq[2], cq[3]);
        });
      };
    }
    var m = load0.apply(this, arguments);
    if (def && CA.on && (def.caveArt || def.caveScenery)) CA.scenery(m, def);
    return m;
  };
  // THE CAVES' SCENERY (piece 4, 12-03; cavescenery_p1, the cell map's placements): on a caveArt map, or one that carries `caveScenery: true` (Web Gulch), the props the
  // code drew go to the art's, each still the same prop -- so what reads them (circles.js's tents and heaps, battle.js's split cocoon) reads them as before:
  //   a stalagmite ('P') the art's tall one, its cluster or its short one, by the square (not on a map whose `caveArt` says `codeStalagmites` -- none since 12-03 later: the
  //     Fork's roper is drawn in the map's stone, the art's limestone now, js/sprites.js S.STONE);
  //   a cocoon on the wall ('c') COCOON-INTACT, COCOON-EMPTY once it has split (battle.js's second wave marks the husk: the prop's alpha) -- the torn one drawn whole;
  //   under each square of the map's strung `webs` the floor's web (WEB-FLOOR, flat), while the web holds there -- the silk in the round over it stays the code's (js/ui.js,
  //   his 09-30 "please do volumetric math"); a square the fire took shows bare floor.
  // Not laid: the stalactites (no ceiling is drawn for them to hang from), the web sheets and wall webs (the code's silk is there), the burnt web.
  CA.SCENE = SCENE;
  CA.STALAGMITES = ['stalagmite_tall', 'stalagmite_tall', 'stalagmite_cluster', 'stalagmite_short'];
  function putScene(ctx, name, sq) {
    var S = sheet(SCENE), q = box(SCENE, name); if (!S || !q) return false;
    var c = iso.center(sq.x, sq.y, sq.gz), s = iso.toScreen(c.x, c.y - HH); // (the anchor: the top vertex of its square)
    ctx.drawImage(S.im, q[0], q[1], q[2], q[3], Math.round(s.x - q[4]), Math.round(s.y - q[5]), q[2], q[3]); return true;
  }
  function codePic(ctx, p) { // (the code's picture, as iso.draw lays it: the sheet not come yet)
    var im = p.img || (p.make && (p.img = p.make())); if (!im) return;
    var c = iso.center(p.sq.x, p.sq.y, p.gz), s = iso.toScreen(c.x, c.y);
    ctx.globalAlpha = p.alpha == null ? 1 : p.alpha; ctx.drawImage(im.canvas, s.x - im.ax, s.y - im.ay); ctx.globalAlpha = 1;
  }
  CA.webHolds = function (s) { var B = D.battle; return !!(B && B.webs && B.webs.some(function (w) { return w.ground && w.sq.some(function (q) { return q[0] === s.x && q[1] === s.y; }); })); };
  CA.scenery = function (m, def) {
    var o = def.caveArt || {};
    m.props.forEach(function (p) {
      if (p.kind === 'pillar' && p.sq && p.sq.ch === 'P' && !o.codeStalagmites) { p.caveName = CA.STALAGMITES[pick(p.sq.x, p.sq.y, 'st', CA.STALAGMITES.length) - 1]; p.draw = function (ctx) { if (!putScene(ctx, p.caveName, p.sq)) codePic(ctx, p); }; } // (pick counts from 1)
      if (p.kind === 'cocoon' && p.sq) p.draw = function (ctx) { if (!putScene(ctx, p.alpha != null && p.alpha < 1 ? 'cocoon_empty' : 'cocoon_intact', p.sq)) codePic(ctx, p); };
    });
    (def.webs || []).forEach(function (q) {
      var s = m.at(q[0], q[1]); if (!s || !s.open) return;
      m.props.push({ kind: 'webfloor', sq: s, depth: s.x + s.y, layer: -0.9, gz: s.gz, draw: function (ctx) { if (CA.webHolds(s)) putScene(ctx, 'web_floor', s); } }); // (after the square's own tile)
    });
    // WEBS HUNG ON A FACE (12-10, the seat wallmap-1210, the Crawling Walls): a map's `wallWebs: [[x, y, 'x' | 'y', px], ...]` -- the square at the face's foot, the way the
    // face runs (x: the face behind it to the north, y: to the west) and how far up the face its anchor hangs -- the art's WEB-WALL-X / -Y, never laid till now ("the web sheets
    // and wall webs", above). The look only: no strung square, no rule; drawn after its square's floor and before anyone on it
    (def.wallWebs || []).forEach(function (q) {
      var s = m.at(q[0], q[1]); if (!s || !s.open) return;
      m.props.push({ kind: 'wallweb', sq: s, depth: s.x + s.y, layer: -0.8, gz: s.gz, draw: function (ctx) {
        var S = sheet(SCENE), b = box(SCENE, 'web_wall_' + (q[2] === 'y' ? 'y' : 'x')); if (!S || !b) return;
        var c = iso.center(s.x, s.y, s.gz), p = iso.toScreen(c.x, c.y - HH); // (the anchor a wall module's: the top vertex of the square the face looks onto)
        ctx.drawImage(S.im, b[0], b[1], b[2], b[3], Math.round(p.x - b[4]), Math.round(p.y - b[5] - (q[3] || 0)), b[2], b[3]);
      } });
    });
    if (!CA.outdoor(def)) CA.more(m, def); // (under the sky none of the cave's stock: CA.outdoor)
    m.sorted = null;
    if (!CA.ready(def)) CA.fetch(m);
  };
  // THE FIGHT'S OWN SHEETS (12-03, on the desk's batch gate, mode=lazy1003: "nothing it does not use fetched"): a map the art dresses names its sheets to the fight as the
  // camp's and the rubble's props do (js/circles.js C.propSheets) -- so a fight is held for them with its figures (js/sprites.js S.gate) and its first frame is drawn in
  // the art, not the code's floor baked again a moment later; CA.fetch stays for a floor laid outside a fight
  var C0 = D.circles;
  if (C0 && C0.propSheets) { var ps0 = C0.propSheets; C0.propSheets = function (def) { var out = ps0.apply(this, arguments); if (def && CA.on && (def.caveArt || def.caveScenery || def.raisedFaces)) CA.sheetsFor(def).forEach(function (k) { if (out.indexOf(k) < 0 && D.SHEETS && D.SHEETS[k]) out.push(k); }); return out; }; }
  // THE REST OF THE STOCK (12-03 later, his "are you saying we got props from the art department and are keeping the code ones despite doing this map review?"), each where
  // the map has the place for it, by the square (so a map looks the same every time):
  //   STALACTITES by the walls -- on an open square with a far wall on a back side, one in three: cavescenery_p1's long one or its cluster, hwcavern_p1's single, triple or
  //     curtain, hung from just under the wall's top (no ceiling is drawn: the wall's top is where it would be), far over anyone's head;
  //   A TRICKLE down a far wall that stands straight out of water, one face in two: waterfall_p1's TRICKLE-X or -Y over the wall's foot, and DRIP-RINGS on the water under it;
  //   CAVE MUSHROOMS on the raw floor beside water, one square in two (plantlow_p1).
  // Each loop on its own cell map's clock. Not laid, the code's kept: the falls and the spouts (the Edifice's, which waits on the road), the ledge ramps (a slab '/' is a
  // raised square one step up: the art's ramp slopes across its whole square, so one standing on it would float or sink by up to half a step -- drawn right it wants the
  // slab's square as a slope in the engine's heights).
  CA.MORE = ['waterfall_p1', 'hwcavern_p1', 'plantlow_p1'];
  CA.SHEETS = CA.SHEETS.concat(CA.MORE);
  var frameOf = function (k, name, t) {
    var sh = D.SHEETS && D.SHEETS[k], tl = sh && sh.tiles[name]; if (!tl) return null;
    var fs = tl.split(' '), c = sh.cells && sh.cells[name], ms = (c && c.playback_ms) || 200;
    return fs[fs.length > 1 ? Math.floor(t / ms) % fs.length : 0].split(',').map(Number);
  };
  CA.frameOf = frameOf;
  function putAt(ctx, k, name, sx, sy) { // a cell with its anchor at a screen point, its frame by the clock
    var S = sheet(k), b = frameOf(k, name, typeof performance !== 'undefined' ? performance.now() : Date.now()); if (!S || !b) return false;
    ctx.drawImage(S.im, b[0], b[1], b[2], b[3], Math.round(sx - b[4]), Math.round(sy - b[5]), b[2], b[3]); return true;
  }
  CA.STALACTITES = [['cavescenery_p1', 'stalactite_long', 66], ['cavescenery_p1', 'stalactite_cluster', 66], ['hwcavern_p1', 'stalactite_single', 0], ['hwcavern_p1', 'stalactite_triple', 0], ['hwcavern_p1', 'stalactite_curtain', 0]]; // (each: its sheet, its name, its anchor's height under its art's top)
  CA.more = function (m, def) {
    var far = function (x, y) { var r = m.at(x, y); return !!(r && !r.open && r.ch === '#' && r.rock === 'far'); }, wet = function (x, y) { var r = m.at(x, y); return !!(r && (r.ch === '~' || r.ch === 'D')); };
    m.sq.forEach(function (s) {
      if (!s.open) return;
      var bx = far(s.x, s.y - 1), by = far(s.x - 1, s.y);
      if ((bx || by) && pick(s.x, s.y, 'stc', 3) === 1) { // a stalactite hung by the wall
        var st = CA.STALACTITES[pick(s.x, s.y, 'stk', CA.STALACTITES.length) - 1];
        m.props.push({ kind: 'stalactite', caveName: st[1], sq: s, depth: s.x + s.y + 0.45, gz: s.gz, draw: function (ctx) {
          var c = iso.center(s.x, s.y, s.gz), top = iso.toScreen(c.x, c.y - HH - (iso.WALL - 14)); putAt(ctx, st[0], st[1], top.x, top.y + st[2]);
        } });
      }
      if (wet(s.x, s.y) && (bx !== by) && pick(s.x, s.y, 'tr', 2) === 1) { // a trickle down the wall into the water, the rings where it meets it
        var tr = bx ? 'trickle_x' : 'trickle_y';
        m.props.push({ kind: 'trickle', caveName: tr, sq: s, depth: s.x + s.y - 1 + 0.05, gz: 0, draw: function (ctx) { var c = iso.center(s.x, s.y, s.gz), a = iso.toScreen(c.x, c.y - HH); putAt(ctx, 'waterfall_p1', tr, a.x, a.y); } });
        m.props.push({ kind: 'drip', caveName: 'drip_rings', sq: s, depth: s.x + s.y, layer: -0.85, gz: s.gz, draw: function (ctx) { var c = iso.center(s.x, s.y, s.gz), a = iso.toScreen(c.x, c.y - HH); putAt(ctx, 'waterfall_p1', 'drip_rings', a.x, a.y); } });
      }
      if (s.ch === '.' && (wet(s.x - 1, s.y) || wet(s.x + 1, s.y) || wet(s.x, s.y - 1) || wet(s.x, s.y + 1)) && pick(s.x, s.y, 'mu', 2) === 1)
        m.props.push({ kind: 'plant', caveName: 'cave_mushrooms', sq: s, depth: s.x + s.y + 0.5, layer: -0.5, gz: s.gz, draw: function (ctx) { var c = iso.center(s.x, s.y, s.gz), a = iso.toScreen(c.x, c.y - HH); putAt(ctx, 'plantlow_p1', 'cave_mushrooms', a.x, a.y); } });
    });
  };
  // the highway's sheet for the road, asked for once a floor (a cave floor laid before it came): the floor baked again when it comes
  CA.fetchRoad = function (m) {
    if (!m || m.roadAsked || !D.spr || !D.spr.load || D.spr.offline || !D.SHEETS || !D.SHEETS[HWF]) return; m.roadAsked = true;
    D.spr.load(D.SHEETS[HWF].image).then(function () { if (iso.map === m && sheet(HWF)) iso.rebake(m); });
  };
  // the sheets asked for once a floor: when they come, the floor painted again and the rock's pictures made again
  CA.fetch = function (m) {
    if (!m || m.caveAsked || !D.spr || !D.spr.load || D.spr.offline) return; m.caveAsked = true;
    Promise.all(CA.sheetsFor(m.def).map(function (k) { return D.SHEETS && D.SHEETS[k] ? D.spr.load(D.SHEETS[k].image) : null; })).then(function () {
      if (iso.map !== m || !CA.ready(m.def)) return;
      m.rockImgs = {}; iso.rebake(m);
    });
  };
})();
