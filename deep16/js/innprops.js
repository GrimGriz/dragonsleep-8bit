/* DEEP16 -- THE HALFWAY INN'S PROPS ON THE DIAMONDS (11-04, the props cutter seat, started by the lanes desk on Griz's "cutter is delaying on the props, start up a
   separate cutter for those"; ..\handoff-2026-10-30-the-halfway-inn-and-the-lake.md). The art desk's return of art-wanted section 36 (the ask on his note on the inn,
   "Prop request list for the art-department, wall tilings as needed as well"), cut by tools/innprops-sheet.py into deep16/art/innprops_p1 (an atlas of named pieces,
   each with its footprint and its anchor -- the back corner of the footprint on the ground).
   Laid on the inn's floor (js/inn.js In.ROWS) while the party is in the house: the big fire's hearth on the chimney's 2 x 4 (its long mouth to the kitchen, the face the
   camera sees, its fire playing in it), the small one between the bedrooms, the long table with its benches, the settle by the fire, the table for two and its chairs; the kitchen's
   tub, worktable and the fish on their racks, the crates and barrels, the beds -- and upstairs the beds, the crates and the table by the big room's bed.
   Each piece is found by its glyphs on the rows (the long table wherever its six K stand), so the floor can move under it; the code's own block on those squares
   (js/iso.js blockCanvas, the chimney's rock) gives way to it, and the squares' rules are the floor's as before.
   THE SORT: a piece over several squares is cut a square at a time -- each pixel to the front-most square whose column it stands over -- and each cut sorted at its own
   square, so a figure behind the long table stands behind it and one on the bench in front of it. `&props=code` draws the code's blocks instead (the art off). */
'use strict';
(function () {
  var D = window.D16, iso = D.iso, In = D.inn; if (!iso || !In) return;
  // (three atlases since 11-05: innprops_p2 holds pages 5, 6, 9A and 9B -- the barn, the yard and the shore, the kitchen's kettle and tools, upstairs' stair head and
  // chimney; innwalls_p1 pages 7, 8 and 9A's walls, roofs and lamps)
  var IP = D.innprops = {}, SHEETS = ['innprops_p1', 'innprops_p2', 'innwalls_p1'], SHEET = SHEETS[0], HW = 32, HH = 16;
  IP.on = !/[?&]props=code\b/.test(typeof location !== 'undefined' ? location.search || '' : '');
  IP.BOXZ = 26; if (IP.on) In.BOXZ = IP.BOXZ; // (the drawn wagon's open box at its NE end: its floor px over the ground, Willem stood on it -- 11-21)
  IP.BEDZ = 20; IP.BEDIN = 0.25; if (IP.on) { In.BEDZ = IP.BEDZ; In.BEDIN = IP.BEDIN; } // (the drawn wagon's bed: its floor px over the ground -- its bottom stands about 18 up -- and its rims a fifth of a square in from its two squares' outer edges: the two in the bed stand on it, a quarter square in from their squares' middles, 11-10)
  function sheet(name) {
    var key = SHEET;
    if (name) { key = null; for (var k = 0; k < SHEETS.length; k++) { var s0 = D.SHEETS && D.SHEETS[SHEETS[k]]; if (s0 && s0.tiles[name]) { key = SHEETS[k]; break; } } }
    var sh = key && D.SHEETS && D.SHEETS[key]; if (!sh) return null;
    var im = D.images && D.images[sh.image]; if (!im && D.spr && D.spr.load) D.spr.load(sh.image);
    return im && im.naturalWidth ? { sh: sh, im: im } : null;
  }
  // THE BEDS HALF AGAIN AS LONG (12-08, the sleep-1208 cutter -- the LEAN, NOT LAID: his word to give): art-wanted 116's sleepers lie as long as they stand, and the
  // stock bed is a one-square cot; set, every bed is `inn_bed15` (the same drawing at 1.5 x, its head where it was, its foot half way onto the next square: the square
  // after a `z` along x, after a `Z` along y -- free floor in every room) and a sleeper lies on its middle (js/inn.js In.headNE u.drawAt). The floor's squares are as they were
  IP.BED15 = false;
  var BOX = {}, CUT = {};
  function boxes(name) { var S = sheet(name); if (!S || !S.sh.tiles[name]) return null; return BOX[name] || (BOX[name] = S.sh.tiles[name].split(' ').map(function (b) { return b.split(',').map(Number); })); }
  // a square's column over the piece: from its two lower edges (and a few px under, for the feet) up off the top; the outer squares take what overhangs past the sides
  function prism(cx, q, i, j, a, b) {
    var tx = q[4] + (i - j) * HW, ty = q[5] + (i + j) * HH, my = ty + HH + 6, by = ty + 2 * HH + 6;
    var lx = i === 0 && j === b - 1 ? -9999 : tx - HW, rx = i === a - 1 && j === 0 ? 9999 : tx + HW;
    cx.beginPath(); cx.moveTo(lx, -9999); cx.lineTo(rx, -9999);
    cx.lineTo(rx, rx > tx + HW ? 9999 : my); cx.lineTo(tx + HW, my); cx.lineTo(tx, by); cx.lineTo(tx - HW, my); cx.lineTo(lx, lx < tx - HW ? 9999 : my); cx.closePath();
  }
  // the piece's frame cut a square at a time: { 'i,j': { canvas, ax, ay } } with each cut's anchor its own square's middle
  // (mir: the drawing mirrored left for right -- a thing drawn along the grid's x laid along its y, its footprint a, b as laid; its back corner stays its back corner)
  IP.slices = function (name, f, a, b, mir) {
    var key = name + '|' + f + '|' + a + ',' + b + (mir ? '|m' : ''); if (CUT[key]) return CUT[key];
    var S = sheet(name), bx = boxes(name); if (!bx) return null;
    var q0 = bx[f % bx.length], q = mir ? [q0[0], q0[1], q0[2], q0[3], q0[2] - q0[4], q0[5]] : q0, out = {};
    for (var i = 0; i < a; i++) for (var j = 0; j < b; j++) {
      var cv = document.createElement('canvas'); cv.width = q[2]; cv.height = q[3]; var cx = cv.getContext('2d');
      cx.imageSmoothingEnabled = false;
      if (mir) { cx.save(); cx.translate(q[2], 0); cx.scale(-1, 1); }
      cx.drawImage(S.im, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]);
      if (mir) cx.restore();
      cx.globalCompositeOperation = 'destination-in'; prism(cx, q, i, j, a, b); cx.fill();
      cx.globalCompositeOperation = 'destination-out';
      for (var i2 = 0; i2 < a; i2++) for (var j2 = 0; j2 < b; j2++) if (i2 + j2 > i + j) { prism(cx, q, i2, j2, a, b); cx.fill(); }
      out[i + ',' + j] = { canvas: cv, ax: q[4] + (i - j) * HW, ay: q[5] + HH + (i + j) * HH };
    }
    return (CUT[key] = out);
  };
  // a frame whole (a fire's flame over its hearth), anchored on the footprint's back corner
  function frameAt(ctx, name, f, gx, gy) {
    var S = sheet(name), bx = boxes(name); if (!bx) return;
    var q = bx[f % bx.length], c = iso.center(gx, gy, 0), s = iso.toScreen(c.x, c.y - HH);
    ctx.drawImage(S.im, q[0], q[1], q[2], q[3], Math.round(s.x - q[4]), Math.round(s.y - q[5]), q[2], q[3]);
  }
  function now() { return (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000; }

  // where each piece stands, found on the floor's rows by its glyphs: [name, gx, gy, a, b] (a squares along x, b along y), and the fires over their hearths
  IP.find = function (rows, up, opt) { // (up: the floor upstairs -- its chimney page 9's; its hearth the small one's copy, 11-05) (opt.lit: the lamps lit)
    var at = function (x, y) { var r = rows[y]; return r ? r.charAt(x) : ''; }, out = [], flames = [], tables = [], H = rows.length, Wd = rows[0].length;
    var x, y, n, cn = 0;
    for (y = 0; y < H; y++) for (x = 0; x < Wd; x++) {
      var c = at(x, y);
      if (!up && c === 'C' && at(x - 1, y) !== 'C' && at(x, y - 1) !== 'C') { var a = 0, b = 0; while (at(x + a, y) === 'C') a++; while (at(x, y + b) === 'C') b++; if (a === 2 && b === 4) { out.push(['inn_hearth', x, y, 2, 4]); flames.push(['inn_flameC', x, y]); } }
      if (c === 'T') out.push(['inn_tub', x, y, 1, 1]);                                          // (Elsbeth's tub)
      if (c === 'z') out.push(IP.BED15 ? ['inn_bed15', x, y, 2, 1] : ['inn_bed', x, y, 1, 1]);
      if (c === 'Z') out.push(IP.BED15 ? ['inn_bed15', x, y, 1, 2, true] : ['inn_bed', x, y, 1, 1, true]); // (the bed mirrored: along y, its head to the north wall -- the big room's three, 11-05)
      if (c === 'c') out.push([cn++ % 2 ? 'inn_barrel' : 'inn_crate', x, y, 1, 1]);              // (the crates, every other one a barrel)
      if (c === 'H' && at(x - 1, y) !== 'H') { n = 0; while (at(x + n, y) === 'H') n++; for (var h = 0; h + 2 <= n; h += 2) out.push(['inn_rack', x + h, y, 2, 1]); } // (the fish drying along the wall, a rack each two squares)
      if (c === 'K' && at(x - 1, y) !== 'K' && at(x + 1, y) === 'K' && at(x + 2, y) !== 'K') out.push(['inn_worktable', x, y, 2, 1]); // (the kitchen's two)
      if (up && c === 'K' && at(x - 1, y) !== 'K' && at(x + 1, y) !== 'K') out.push(['inn_bedside', x, y, 1, 1]); // (the table by the big room's bed: the drawer)
      if (c === 'f' && at(x, y - 1) === 'B' && at(x, y + 1) === 'B') { out.push(['inn_hearthS', x, y, 1, 1]); flames.push(['inn_flameS', x, y]); }
      if (c === 'K' && at(x - 1, y) !== 'K') {
        n = 0; while (at(x + n, y) === 'K') n++;
        if (n === 6) { out.push(['inn_longtable', x, y, 3, 2]); out.push(['inn_longtable', x + 3, y, 3, 2]); tables.push(['long', x, y, n]); } // (two sections end to end: the drawing at a figure's scale is half the six)
        else if (n === 1 && at(x - 1, y) === 'm' && at(x + 1, y) === 'm') { out.push(['inn_table2', x, y, 1, 1]); out.push(['inn_chairA', x - 1, y, 1, 1]); out.push(['inn_chairB', x + 1, y, 1, 1]); tables.push(['two', x, y, 1]); }
      }
      if (c === 'b' && at(x, y - 1) !== 'b' && at(x, y + 1) === 'b') out.push(['inn_settle', x, y, 1, 2]);
      // PAGES 5, 6, 9A AND 9B (11-05, the exteriors seat): the barn, the yard and the shore, the hearth's tools and kettle, upstairs' chimney and stair head
      if (up && c === 'C' && at(x, y - 1) !== 'C' && at(x, y + 1) === 'C') out.push(['up_chimney', x, y, 1, 2]);   // (the stack over the big fire, at the small hearth's back)
      if (up && c === 'D') out.push(['up_stairhead', x, y, 1, 1]);
      // (THE ANGLE PASS, 11-10: the art desk's revision of page 5 -- each row its own drawing, laid wall by wall onto its 2 x 2 by tools/innprops-sheet.py refit; till then
      // the north row was page 5's stall mirrored, and the south row, which opens away from the camera, that stall's two partitions with a trough for its manger)
      if (c === 'w' && at(x, y - 1) === 'A') out.push(['barn_stallN', x, y, 2, 2]);                        // (the north row: open +y onto the aisle, its manger on the north rail)
      if (c === 'w' && at(x, y + 1) === 'A') out.push(['barn_stallS', x, y - 1, 2, 2]);                    // (the south row: open -y onto the aisle, its head wall to the camera hiding the manger)
      if (c === 'a') out.push(['barn_hay', x, y, 1, 1]);
      if (c === 'x' && at(x - 1, y) !== 'x') out.push(['yard_trough', x, y, 2, 1]);
      if (c === '|' && at(x - 1, y) !== '|' && at(x + 1, y) === '|') { n = 0; while (at(x + n, y) === '|') n++; for (var r2 = 0; r2 + 2 <= n; r2 += 2) out.push(['yard_rail', x + r2, y, 2, 1]); } // (the hitching rail, half its four squares a drawing)
      if (c === 'q') out.push(['yard_well', x, y, 1, 1]);
      if (c === 'k') out.push(['yard_woodpile', x, y, 1, 1]);
      if (c === 'p') out.push(['shore_boat', x, y, 1, 2]);
      if (c === 'l') out.push([opt && opt.lit ? 'yard_postlit' : 'yard_post', x, y, 1, 1]);                 // (the lantern post on the point: lit at dusk and by night)
      if (c === 'i' && at(x, y - 1) !== 'i' && at(x, y + 1) === 'i') out.push(['shore_stone', x, y, 1, 2, undefined, undefined, -1]);   // (the flat stone, its cairn to the north) (-1: sorted a square back, under whoever stands on its north square -- 12-08, his note on eyes-scene-walks-1113g: "kid on stone is wrongfully transparent bottom left corner, stone overwriting her sprite?": the stone's south square's column took her lower left)
      if (c === 'j') out.push([at(x, y + 1) === 'h' ? 'kitchen_tools' : 'kitchen_kettle', x, y, 1, 1]);      // (beside the kitchen mouth: the tools above it, the kettle below)
      if (c === 's') out.push(['yard_sign', x, y, 1, 1]);
    }
    if (!up) IP.FLOATS.forEach(function (q, k) { if (at(q[0], q[1]) === 'W') out.push(['shore_float', q[0], q[1], 1, 1, false, k * 0.37]); }); // (out on the shallows, bobbing: [7] the phase)
    return { pieces: out, flames: flames, tables: tables };
  };
  IP.FLOATS = [[45, 11], [45, 26], [47, 29]];
  // THE SUPPER ON THE TABLES (11-05, the exteriors seat; page 9A): while the party sits at THE MEAL (In.sit to In.rise -- the meal itself is the supper seat's), the long
  // spread's dishes along the long table's top, each where the page set it (innprops_p2 `spread`: along the table from its west end, across it from the far edge), and the
  // spread for two on the table for two. TABLE_TOP: the tops' height in px over the floor (the long table's drawn top, the table for two's)
  IP.supper = false; IP.TABLE_TOP = { long: 22, two: 17 };
  var sit0 = In.sit, rise0 = In.rise;
  if (sit0) In.sit = function () { IP.supper = true; return sit0.apply(this, arguments); };
  if (rise0) In.rise = function () { IP.supper = false; return rise0.apply(this, arguments); };
  IP.spread = function (tables) { // [name, frame, px, py, gz]: a dish at a point on the floor (square x spans px x..x+1), its height
    var S = D.SHEETS && D.SHEETS.innprops_p2, lay = S && S.spread || [], out = []; // (the layout from the sheet's own words: laid before its picture has come)
    tables.forEach(function (t) {
      if (t[0] === 'long') lay.forEach(function (d, f) { var px = t[1] + 0.3 + d[0] * (t[3] - 0.6), s0 = t[1] + Math.min(1, Math.floor((px - t[1]) / 3)) * 3; out.push(['supper_dish', f, px, t[2] + 0.5 + d[1] * 0.2, IP.TABLE_TOP.long, [s0, t[2], s0 + 2, t[2] + 1]]); }); // ([5]: the 3 x 2 section of the table it lies on)
      else out.push(['supper_two', 0, t[1] + 0.5, t[2] + 0.5, IP.TABLE_TOP.two]);
    });
    return out;
  };

  // THE CHIMNEY SEE-THROUGH IN A FIGHT (11-06, Griz on the poisoned supper's fight: "might transparency the chimney during combat in the inn"): the big fire's 2 x 4 stack stands in the
  // middle of the common room, and in a fight on the floor's own squares (js/roam.js R.fight: the supper's, the yard's seen from inside) it is drawn faint, so the figures behind it show;
  // walking, it stands whole as before. Its squares still block as a wall does
  IP.SEE = 0.35;
  IP.fightOn = function () { var B = D.battle; return !!(B && B.roam && B.roam.mode === 'fight'); };
  // THE SEE-THROUGH BY THE PARTY'S PRESENCE (11-11, the inn seat; his note on eyes-halfwayinn-floor-1105: "all good but we'll need to transparency the chimney when the players walk
  // the squares behind it on the first floor"; his question 5 on the front door's cutaway, "the parties presence should determine transparency and wouldn't need outline?", his lean
  // taken as the one rule): what stands between the eye and one of the party -- the token walking, each of the four on the floor in a fight (js/roam.js R.occlude's own) -- goes
  // see-through while they are behind it. The big fire's chimney and the stack upstairs go faint whole (IP.SEE, as in a fight since 11-06); a building's walls and roof, drawn as
  // one picture (IP.walls), open a window round the one hidden. "Behind" is the sort's own: the piece drawn after the figure (its depth past the figure's, js/ui.js unitPos), and
  // its pixels over the figure (IP.covers: its head, its middle, its feet). THE FRONT DOOR'S CUTAWAY (RULED 11-10, his six answers, the inn lane's 2026-11-08 section): with the
  // party outside within 6 squares of the front step, the house's west end goes see-through over the rows three each side of the door (y 15-21), from the door out toward the
  // road (x 13-19), as high as a figure stands -- the walls only: the west wall's stubs along the door's line, the doorway a gap in them, nothing of the room (its things and
  // its people are under the roof, IP.dress); a lantern post at the step (In.ROWS 'l' at 17,17)
  IP.TALL = { inn_hearth: 1, up_chimney: 1, yard_wagonT: 1, yard_wagonRim: 1, yard_wagon: 1, barn_stallN: 1, barn_stallS: 1, barn_hay: 1 };
  // (THE BARN'S STALLS AND ITS HAY, 2026-12-21, the seat fields-1221; Griz on eyes-barnstalls-1110: "given the places the party token can move - it doesn't seem party token
  // visibility has been taken into consideration": each stall goes see-through whole, its near rails with it, while it hides one of the party or one of them stands in it (its near rails are drawn over whoever is in it) -- mode=fields1221 walks every square)
  // THE WAGON SEE-THROUGH (11-12, the inn seat; Griz to the desk, 11-11: "forgot to mention we're gonna have to transparency the wagon during the inn fight"): Amara's
  // wagon stands four squares long under its canvas in the middle of the yard's fight. In a fight on the floor it is drawn faint, as the big fire's chimney is (IP.fightOn),
  // and walking it goes faint while it hides the party (its canvas and its tail's rail together)
  IP.WAGON = { yard_wagonT: 1, yard_wagonRim: 1, yard_wagon: 1 };
  // FAINT WHILE A FIGHT IS ON THE FLOOR (IP.fightOn): the big fire's chimney (11-06), the wagon (11-12) and, 11-21, the inn's sign on its post by the road (his NOTES on the
  // wagon night's yard fight, at 4,17: "this inn sign needs transparency coding during the fight")
  IP.FIGHTSEE = { inn_hearth: 1, yard_wagonT: 1, yard_wagonRim: 1, yard_wagon: 1, yard_sign: 1 };
  IP.faint = function (name) { return !!(IP.FIGHTSEE[name] && IP.fightOn()); };
  IP.wagonHid = function () { return IP.seeing.groups.some(function (g) { return IP.WAGON[g.name] && g.hide; }); };
  // THE ONE IN THE BACK, INSIDE THE ARCH (11-21, Griz: "try draw the solo goblin-child in the actual back of the wagon"): the rider (inn.js In.bedRiders, r.arch) drawn
  // standing on the back's floor in the drawing's own px and clipped to the arch's opening, so the canvas rim and the end board stand in front of it. Its depth is the back
  // squares' + 0.6 (js/ui.js), after both of the back row's cuts. False with the code's wagon or none laid: the rider is drawn as any other
  IP.ARCH = { feet: [35, 93], poly: [[21, 50], [25, 46], [31, 44], [38, 44], [44, 46], [48, 50], [50, 56], [51, 70], [51, 98], [20, 83], [20, 60]] };
  IP.archDraw = function (ctx, r, drawR) {
    var laid = IP.laid && IP.laid.pieces && IP.laid.pieces.some(function (pc) { return pc[0] === 'yard_wagon'; }), bx = laid && boxes('yard_wagon'); if (!bx) return false;
    var q = bx[0], wa = In.WAGONAT, c = iso.center(wa[0], wa[1], 0), s = iso.toScreen(c.x, c.y), ox = Math.round(s.x - q[4]), oy = Math.round(s.y - q[5] - HH); // (the drawing's top left, as its first cut is laid: IP.slices)
    ctx.save(); ctx.beginPath(); IP.ARCH.poly.forEach(function (p, k) { if (k) ctx.lineTo(ox + p[0], oy + p[1]); else ctx.moveTo(ox + p[0], oy + p[1]); }); ctx.closePath(); ctx.clip();
    try { drawR(ox + IP.ARCH.feet[0], oy + IP.ARCH.feet[1]); } finally { ctx.restore(); }
    return true;
  };
  IP.CUT = { step: [18, 18], near: 6, x0: 13, x1: 19, y0: 15, y1: 21, h: 84, see: 0.22, more: 1 };
  IP.WIN = { rx: 46, ry: 50, up: 18, h: 56, near: 5 }; // (wider and lower since 11-12, 22 x 40 at 26 up before: the window takes in the squares beside the figure and the one south of it, so the wall's stubs in it can be seen) // (a figure's window: an ellipse round it, its middle `up` px over the feet; a figure's height where the sheet does not say)
  IP.seeing = { figs: [], cut: false, groups: [] };
  IP.who = function (B) { var R0 = B && B.roam; if (!R0 || !R0.token) return []; return R0.mode === 'fight' ? R0.members.filter(function (u) { return u.hp > 0 && B.units.indexOf(u) >= 0; }) : B.units.indexOf(R0.token) >= 0 ? [R0.token] : []; };
  IP.cutOn = function (B) { var def = D.roam && D.roam.def, t = B && B.roam && B.roam.token, C0 = IP.CUT; if (!def || def.key !== In.KEY || def.inside || !t) return false; return Math.max(Math.abs(t.x - C0.step[0]), Math.abs(t.y - C0.step[1])) <= C0.near; };
  IP.fig = function (B, u) { // (where a figure stands on the screen, as drawn: its feet, its top, its depth in the sort)
    var p = D.ui && D.ui.unitPos ? D.ui.unitPos(B, u) : null; if (!p) { var c = iso.center(u.x, u.y, 0), s = iso.toScreen(c.x, c.y); p = { x: s.x, y: s.y, depth: u.x + u.y + 0.6 }; }
    var top = D.spr && D.spr.unitTop ? D.spr.unitTop(u) * 0.45 : 0; return { u: u, x: p.x, y: p.y, h: top > 20 ? top : IP.WIN.h, depth: p.depth };
  };
  function alphaOf(cv) { if (cv._a !== undefined) return cv._a; try { cv._a = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; } catch (e) { cv._a = null; } return cv._a; } // (a page that may not read its own pixels: the picture's box counts whole)
  // does a picture drawn at (x0, y0) cover the figure: its points (the head and the middle, each at both shoulders, and the feet's top) on its opaque pixels -- two or more, so a
  // figure half behind a corner counts (upstairs the stack's only square behind it, 9,6, hides half the one there)
  IP.covers = function (cv, x0, y0, f) {
    var pts = [[f.x - 5, f.y - f.h + 8], [f.x + 5, f.y - f.h + 8], [f.x - 5, f.y - f.h * 0.5], [f.x + 5, f.y - f.h * 0.5], [f.x, f.y - 8]], a = alphaOf(cv), n = 0;
    pts.forEach(function (q) { var lx = Math.round(q[0] - x0), ly = Math.round(q[1] - y0); if (lx < 0 || ly < 0 || lx >= cv.width || ly >= cv.height) return; if (!a || a[(ly * cv.width + lx) * 4 + 3] > 96) n++; });
    return n >= 2;
  };
  IP.at = function (sq, sl) { var c = iso.center(sq.x, sq.y, 0), s = iso.toScreen(c.x, c.y); return { x: Math.round(s.x - sl.ax), y: Math.round(s.y - sl.ay) }; }; // (a slice's corner on the screen)
  // the frame's look (called each frame with js/roam.js R.occlude): who of the party is where, which tall piece hides one, which figures a building hides, the door's cutaway
  IP.tick = function (B) {
    var S = IP.seeing, m = iso.map; S.figs = []; S.cut = false; S.groups.forEach(function (g) { g.hide = false; });
    if (!m || !m.def || (m.def.key !== In.KEY && m.def.key !== In.UP) || !B || !B.roam) return S;
    var figs = IP.who(B).map(function (u) { return IP.fig(B, u); });
    S.groups.forEach(function (g) { g.hide = figs.some(function (f) { return /^barn_stall/.test(g.name) && f.u.x >= g.x && f.u.x <= g.x + 1 && f.u.y >= g.y && f.u.y <= g.y + 1 || g.parts.some(function (p) { var sl = p.sl(); if (!sl || p.depth <= f.depth) return false; var o = IP.at(p.sq, sl); return IP.covers(sl.canvas, o.x, o.y, f); }); }); });
    S.figs = figs.filter(function (f) { return (m.props || []).some(function (p) { if (p.kind !== 'innhouse' || p.depth <= f.depth) return false; var o = IP.at(p.sq, p.sl); return IP.covers(p.sl.canvas, o.x, o.y, f); }); });
    // (a bay in its stall the same, while its body is over one of the party in the aisle behind it: r.see, js/ui.js -- 12-21)
    (B.riders || []).forEach(function (r) { if (!r.stall) return; var c = iso.center(r.x + (r.dx || 0), r.y + 0.5, 0), s = iso.toScreen(c.x, c.y); r.see = figs.some(function (f) { return r.depth > f.depth && Math.abs(f.x - s.x) < 34 && s.y - f.y > -4 && s.y - f.y < 44; }) ? IP.SEE : 0; });
    S.cut = IP.cutOn(B); PLACED.key = ''; // (placed again at the next draw)
    return S;
  };
  // the windows' shapes on the screen, one path: each hidden figure's ellipse; the cutaway's hexagon, the ground's rows from the door to the road lifted as high as a figure
  IP.winPath = function (ctx, figs, cut) {
    ctx.beginPath();
    figs.forEach(function (f) { ctx.moveTo(f.x + IP.WIN.rx, f.y - IP.WIN.up); ctx.ellipse(f.x, f.y - IP.WIN.up, IP.WIN.rx, IP.WIN.ry, 0, 0, Math.PI * 2); });
    if (cut) { var C0 = IP.CUT, P = function (gx, gy, z) { var c = iso.center(gx - 0.5, gy - 0.5, 0), s = iso.toScreen(c.x, c.y); return [s.x, s.y - (z || 0)]; }, x0 = C0.x0, y0 = C0.y0, x1 = C0.x1 + 1, y1 = C0.y1 + 1, h = C0.h;
      [P(x0, y0, h), P(x1, y0, h), P(x1, y0), P(x1, y1), P(x0, y1), P(x0, y1, h)].forEach(function (q, k) { if (k) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath(); }
  };
  // a building's slice drawn with its windows: the pixels in a window of a figure it stands in front of, or in the cutaway (the house's own), at the window's alpha
  var SCR = null, PLACED = { key: '', figs: [] };
  IP.placed = function () { // (the hidden figures where they are drawn this frame: the camera may have moved since the look -- placed again when it or the clock moves)
    var B = D.battle, S = IP.seeing, key = iso.cam.x + ',' + iso.cam.y + ',' + (B && B.t) + ',' + S.figs.length;
    if (PLACED.key !== key) { PLACED.key = key; PLACED.figs = S.figs.map(function (f) { return B ? IP.fig(B, f.u) : f; }); }
    return PLACED.figs;
  };
  IP.drawSee = function (ctx, cv, x, y, depth, house) {
    var S = IP.seeing, figs = S.figs.length ? IP.placed().filter(function (f) { return f.depth < depth; }) : [], cut = house && S.cut;
    if (!figs.length && !cut) { ctx.drawImage(cv, x, y); return false; }
    SCR = SCR || document.createElement('canvas'); if (SCR.width < cv.width) SCR.width = cv.width; if (SCR.height < cv.height) SCR.height = cv.height;
    var sx = SCR.getContext('2d'); sx.globalCompositeOperation = 'source-over'; sx.clearRect(0, 0, SCR.width, SCR.height); sx.drawImage(cv, 0, 0);
    sx.save(); sx.translate(-x, -y); sx.globalCompositeOperation = 'destination-out';
    if (figs.length) { sx.fillStyle = 'rgba(0,0,0,' + (1 - IP.SEE) + ')'; IP.winPath(sx, figs, false); sx.fill(); }
    if (cut) { sx.fillStyle = 'rgba(0,0,0,' + (1 - IP.CUT.see) + ')'; IP.winPath(sx, [], true); sx.fill(); }
    sx.restore(); sx.globalCompositeOperation = 'source-over';
    ctx.drawImage(SCR, 0, 0, cv.width, cv.height, x, y, cv.width, cv.height);
    return true;
  };
  // the pieces laid on the loaded floor: each square of each a prop of its own, sorted with the figures; the code's block and the chimney's rock under them let go
  IP.dress = function (m) {
    if (!IP.on || !D.SHEETS || !D.SHEETS[SHEET]) return;
    var up = m.def && m.def.key === In.UP, got = IP.find(up ? In.UPROWS : In.ROWS, up, { lit: !!(m.def && (m.def.night || m.def.dusk)) }), mine = {};
    // AMARA'S WAGON, RE-LAID 11-21 (Griz: "C: box NE, Willem on it" -- the first page-6 drawing, yard_wagon, cut for a 2 x 4 along y, in place of 11-10's angle pass,
    // yard_wagonT, whose open box faced the camera): on the yard wherever the night's floor has it (inn.js In.map writes its squares on In.WAGONAT's 2 x 4 -- V the open box
    // at the NE end, U the cover behind it; the loaded floor's rows read U as the grid's own W) -- the drawing over them, the code's wagon under it given way; Willem stands on
    // the box (In.BOXZ), the one in the back inside the arch (IP.archDraw)
    var wr = !up && m.def && m.def.rows, wa = In.WAGONAT, wc = wr && wr[wa[1] + 1] ? wr[wa[1] + 1].charAt(wa[0]) : '';
    // THE BOAT ONLY WHERE THE FLOOR HAS IT (11-24, his NOTES of 11-23: the boat drawn every day -- IP.find reads In.ROWS, where 'p' is always the boat; the loaded floor's rows
    // have the shallows there till the first feeding is missed, js/inn.js In.boatOn, RULED 11-19 "Miss is 'not present for'")
    var s8 = !up && m.def && m.def.src8; // (the floor's own source as js/inn.js In.map wrote it: its rowboat trigger only where the boat is -- the laid rows read the boat as the grid's 'k')
    if (s8 && s8.triggers && !s8.triggers.some(function (t) { return t.id === 'rowboat'; })) got.pieces = got.pieces.filter(function (pc) { return pc[0] !== 'shore_boat'; });
    if ((wc === 'U' || wc === 'W') && wr[wa[1]].charAt(wa[0]) === 'V' && D.SHEETS.innprops_p2 && D.SHEETS.innprops_p2.tiles.yard_wagon) {
      got.pieces.push(['yard_wagon', wa[0], wa[1], 2, 4]);
    }
    // (a house roofed over -- the party outside it, or in another -- keeps its things under its roof: only what stands in the open or in the house the party is in)
    var ins = m.def && m.def.inside || null, seen = function (x, y) { if (up) return true; var b = In.inHouse(x, y); return !b || b === ins; };
    got.pieces = got.pieces.filter(function (pc) { return seen(pc[1], pc[2]); }); got.flames = got.flames.filter(function (fl) { return seen(fl[1], fl[2]); });
    m.props = m.props.filter(function (p) { return !p.innProp; });
    IP.seeing.groups = [];
    got.pieces.forEach(function (pc) {
      var anim = pc[6] != null, fps = anim ? ((sheet(pc[0]) || { sh: {} }).sh.fps || {})[pc[0]] || 3 : 0; // (a piece with a phase plays its frames: the floats' bob, 1-2-3)
      var grp = IP.TALL[pc[0]] ? { name: pc[0], x: pc[1], y: pc[2], parts: [], hide: false } : null; if (grp) IP.seeing.groups.push(grp); // (a tall piece: see-through whole while it hides one of the party -- IP.tick)
      for (var i = 0; i < pc[3]; i++) for (var j = 0; j < pc[4]; j++) (function (i, j) {
        var sq = m.at(pc[1] + i, pc[2] + j); if (!sq) return;
        mine[sq.x + ',' + sq.y] = 1;
        if (grp) grp.parts.push({ sq: sq, depth: sq.x + sq.y + 0.5, sl: function () { var sl = IP.slices(pc[0], 0, pc[3], pc[4], pc[5]); return sl && sl[i + ',' + j]; } });
        m.props.push({ innProp: true, kind: 'innprop', piece: pc[0], sq: sq, depth: sq.x + sq.y + 0.5 + (pc[7] || 0), gz: 0, draw: function (ctx) { // ([7]: a depth of its own over the square's -- the wagon's rim)
          var f = anim ? Math.floor(now() * fps + pc[6] * 3) % 3 : 0;
          var sl = IP.slices(pc[0], f, pc[3], pc[4], pc[5]), p = sl && sl[i + ',' + j]; if (!p) return;
          var c = iso.center(sq.x, sq.y, 0), s = iso.toScreen(c.x, c.y), see = IP.faint(pc[0]) || !!(grp && grp.hide) || (IP.WAGON[pc[0]] && IP.wagonHid());
          if (see) { ctx.save(); ctx.globalAlpha = IP.SEE; } // (the big fire's chimney see-through while a fight is on the floor: IP.fightOn, 11-06; and walking, while it hides the party: IP.tick, 11-11)
          ctx.drawImage(p.canvas, Math.round(s.x - p.ax), Math.round(s.y - p.ay));
          if (see) ctx.restore();
        } });
      })(i, j);
    });
    // THE STALL'S NEAR RAILS OVER ITS BAY (12-08, the inn seat of 12-08; his note on eyes-poison-supper-three-1113k, "Horses overlapping barn sprites needs looked at as
    // well"): a stall is one picture cut a column at a time, its back rails and its near ones in the same slices, and the bay stood in it (js/inn.js In.barnHorses) was drawn
    // after all of them -- over the rails in front of its legs. The bay is drawn now just after the stall (its rider's own depth, In.STALL_D), and the stall's near rails --
    // its south and east sides, up to IP.RAIL_H -- are drawn again over it, before anyone standing in the aisle
    IP.RAIL_H = 52; // (the rails and their posts, px over the floor)
    got.pieces.filter(function (pc) { return pc[0] === 'barn_stallN' || pc[0] === 'barn_stallS'; }).forEach(function (pc) {
      var x0 = pc[1], y0 = pc[2], x1 = pc[1] + pc[3] - 1, y1 = pc[2] + pc[4] - 1;
      var gs = IP.seeing.groups.filter(function (g) { return g.name === pc[0] && g.x === x0 && g.y === y0; })[0];
      m.props.push({ innProp: true, kind: 'innstallfront', depth: x1 + y1 + 0.57, gz: 0, draw: function (ctx) {
        if (gs && gs.hide) return; // (the stall see-through: its near rails not drawn a second time over whoever is in it, 12-21)
        var P = function (gx, gy, gz) { var c = iso.center(gx - 0.5, gy - 0.5, gz); return iso.toScreen(c.x, c.y); }, H = IP.RAIL_H, d = 3;
        var a = P(x0, y1 + 1, 0), b = P(x1 + 1, y1 + 1, 0), c0 = P(x1 + 1, y0, 0), c1 = P(x1 + 1, y0, H), b1 = P(x1 + 1, y1 + 1, H), a1 = P(x0, y1 + 1, H);
        ctx.save(); ctx.beginPath(); ctx.moveTo(a.x, a.y + d); ctx.lineTo(b.x, b.y + d); ctx.lineTo(c0.x + d, c0.y); ctx.lineTo(c1.x + d, c1.y); ctx.lineTo(b1.x, b1.y); ctx.lineTo(a1.x, a1.y); ctx.closePath(); ctx.clip();
        for (var i = 0; i < pc[3]; i++) for (var j = 0; j < pc[4]; j++) { var sl = IP.slices(pc[0], 0, pc[3], pc[4], pc[5]), p = sl && sl[i + ',' + j]; if (!p) continue; var c = iso.center(x0 + i, y0 + j, 0), s = iso.toScreen(c.x, c.y); ctx.drawImage(p.canvas, Math.round(s.x - p.ax), Math.round(s.y - p.ay)); }
        ctx.restore();
      } });
    });
    got.flames.forEach(function (fl) { // (over the hearth's front square on its kitchen face, after its cut and before anyone standing there)
      var big = fl[0] === 'inn_flameC', fx = fl[1] + (big ? 1 : 0), fy = fl[2] + (big ? 3 : 0), S = D.SHEETS[SHEET], fps = (S.fps && S.fps[fl[0]]) || 8;
      [[fl[1] + (big ? 2 : 1), fl[2], big ? 2 : 1]].forEach(function (apr) { for (var k = 0; k < apr[2]; k++) mine[apr[0] + ',' + (apr[1] + 1 + k)] = 1; }); // (the hearthstone before the big mouth: its code fire gives way)
      m.props.push({ innProp: true, kind: 'innflame', depth: fx + fy + 0.5, gz: 0, layer: 0.5, draw: function (ctx) { var bx = boxes(fl[0]); if (bx) frameAt(ctx, fl[0], Math.floor(now() * fps + fl[1] * 0.7), fl[1], fl[2]); } });
    });
    IP.spread(got.tables.filter(function (t) { return seen(t[1], t[2]); })).forEach(function (d, k) { // (the supper: drawn only while they sit -- IP.supper)
      var fx = Math.floor(d[2]), fy = Math.floor(d[3]);
      var dish = function (ctx) { var bx = boxes(d[0]), S = sheet(d[0]); if (!bx || !S) return; var q = bx[d[1] % bx.length], c = iso.center(d[2] - 0.5, d[3] - 0.5, d[4]), s = iso.toScreen(c.x, c.y); ctx.drawImage(S.im, q[0], q[1], q[2], q[3], Math.round(s.x - q[4]), Math.round(s.y - q[5]), q[2], q[3]); };
      // ON THE TABLE'S TOP, THE LEFT SIDE TOO (12-08, the inn seat of 12-08; his note on eyes-poison-supper-three-1113k, "the dinner isn't rendering on top of the table (on the
      // left side)"): a table is cut for the sort a column at a time (js/iso.js iso.slices), its top over the far squares drawn with the near row's squares -- a dish on a far
      // square went under the near row's columns, the table's left half on the screen. A dish on the long table is drawn a column at a time too, each part straight after
      // the table's own slice in that column, so it lies on the top and whoever sits in front of that column stands over it as over the table
      if (d[5]) { var r = d[5]; for (var X = r[0]; X <= r[2]; X++) for (var Yq = r[1]; Yq <= r[3]; Yq++) { if (X < r[2] && Yq < r[3]) continue; (function (X, Yq) {
        var lft = X === r[0] && Yq === r[3], rgt = X === r[2] && Yq === r[1]; // (the outer columns take what overhangs past the sides, as the table's own)
        m.props.push({ innProp: true, kind: 'innsupper', depth: X + Yq + 0.51 + (d[3] - fy) * 0.01 + k * 1e-4, gz: 0, draw: function (ctx) {
          if (!IP.supper) return; var c = iso.center(X, Yq, 0), s = iso.toScreen(c.x, c.y), x0 = lft ? -99999 : s.x - HW, x1 = rgt ? 99999 : s.x + HW;
          ctx.save(); ctx.beginPath(); ctx.rect(x0, -99999, x1 - x0, 199999); ctx.clip(); dish(ctx); ctx.restore();
        } });
      })(X, Yq); } return; }
      m.props.push({ innProp: true, kind: 'innsupper', depth: fx + fy + 0.51 + (d[3] - fy) * 0.01 + k * 1e-4, gz: 0, draw: function (ctx) { if (IP.supper) dish(ctx); } });
    });
    IP.walls(m, mine, up, ins);
    m.props = m.props.filter(function (p) { return p.innProp || !(p.sq && mine[p.sq.x + ',' + p.sq.y] && (p.kind === 'block' || p.kind === 'rock')); });
    if (m.isoFire) m.isoFire = m.isoFire.filter(function (q) { return !mine[q[0] + ',' + q[1]]; });
    m.sorted = null; IP.laid = got;
  };
  // THE WALLS AND THE ROOFS (11-05, the exteriors seat; art-wanted 36 pages 7, 8 and 9A, cut by tools/innwalls-sheet.py into innwalls_p1): a building the party is
  // not in is drawn by js/iso.js iso.house -- its walls a square at a time along the two faces the camera sees, a window every few squares (the house's on the
  // ground floor and upstairs by turns), its door where the floor's doorway is, the corner, a lamp by the door; its roof from page 8's pieces at its own pitch
  // (`R`, px over the walls: the wing's lower, as the page drew it) -- and cut a square at a time for the sort. Its windows and lamps lit at dusk and by night.
  // The house the party is in (and upstairs) has every wall square cut to the knee-high stub: page 7's stub along the square's middle, along x where the wall
  // runs along x and along y where it runs along y (both at a corner, each to the middle where the wall ends), on the boards (inn.js In.under)
  var WALLS = 'innwalls_p1';
  IP.HOUSE = {
    house: { R: 56, base: ['#9c3d2b', '#6a2a1e', '#7d3a29'], win: function (k) { return k % 4 === 1 ? 'win' : k % 4 === 3 ? 'winup' : null; } }, // (base: the near slope's, the far slope's and the gable's own colour under its pieces)
    wing: { R: 24, base: ['#9c3d2b', '#6a2a1e', '#7d3a29'], win: function (k) { return k % 3 === 1 ? 'win' : null; } },
    barn: { R: 34, base: ['#837d74', '#57534d', '#6f5c47'], win: function (k) { return k % 3 === 1 ? 'win' : null; } }
  };
  IP.PARTS = function () { return [['house', In.BUILDINGS.inn.parts[0].r, 'inn'], ['wing', In.BUILDINGS.inn.parts[1].r, 'inn'], ['barn', In.BUILDINGS.barn.parts[0].r, 'barn']]; };
  var HC = {};
  function wsheet() { var S = sheet('house_plain_x'); return S && S.sh.tiles && S; }
  // the modules of a building's two faces the camera sees, square by square: its door where the floor's doorway is, a window every few squares (lit at dusk and by
  // night), none at either end -> { south: [names along x], east: [names along y] }
  // (o, 12-02: another floor's building -- the Inn Yard's fight map, IP.dressYard: o.rows its rows, o.doorCh its doorway's glyph, its doors' lamps on the south face too)
  IP.faceNames = function (mat, r, lit, o) {
    var rows = (o && o.rows) || In.ROWS, at = function (x, y) { var w = rows[y]; return w ? w.charAt(x) : ''; }, cfg = IP.HOUSE[mat], out = { south: [], east: [] };
    var kind = function (c, k, last) { if (c === 'D' || (o && c === o.doorCh)) return 'door'; var w = !last && k > 0 && cfg.win(k); return w ? w + (lit ? '_lit' : '') : 'plain'; };
    for (var x = r[0]; x <= r[2]; x++) out.south.push(mat + '_' + kind(at(x, r[3]), x - r[0], x === r[2]) + '_x');
    for (var y = r[1]; y <= r[3]; y++) out.east.push(mat + '_' + kind(at(r[2], y), y - r[1], y === r[3]) + '_y');
    return out;
  };
  IP.houseSpec = function (mat, r, lit, o) {
    var S = wsheet(); if (!S) return null;
    var H0 = (S.sh.height || {})[mat], rows = (o && o.rows) || In.ROWS, at = function (x, y) { var w = rows[y]; return w ? w.charAt(x) : ''; }, cfg = IP.HOUSE[mat], fn = IP.faceNames(mat, r, lit, o);
    var lamps = [];
    if (o) for (var xs = r[0]; xs <= r[2]; xs++) if (at(xs, r[3]) === o.doorCh) lamps.push([(lit ? 'lamplit' : 'lamp') + '_y', xs + 0.88, r[3] + 1, Math.round(H0 * (mat === 'barn' ? 0.62 : 0.5))]); // (a door on the south face: its lamp beside it on that wall, the piece as drawn for a wall along x)
    for (var y = r[1]; y <= r[3]; y++) if (at(r[2], y) === 'D') lamps.push([(lit ? 'lamplit' : 'lamp') + '_x', r[2] + 1, y - 0.12, // (`_x`, the piece as drawn: its plate on the wall and the lamp hung out over the yard. It was `_y`, the mirror, which stood the plate edge-on with the arm back along the wall -- 11-12, Griz: "the door out of the kitchen to the lake looked like it was rotated 90 degrees from sitting proper against the wall")
        Math.round(H0 * (mat === 'barn' ? 0.62 : 0.5))]);
    return { x0: r[0], y0: r[1], x1: r[2], y1: r[3], H: H0, R: cfg.R, base: cfg.base,
      piece: function (nm) { var b = boxes(nm); if (!b) return null; var q = b[0]; return { img: S.im, x: q[0], y: q[1], w: q[2], h: q[3], ax: q[4], ay: q[5] }; },
      pts: function (nm) { var c = (S.sh.roofpts || {})[nm]; return c ? { minx: c.minx, maxx: c.maxx, miny: c.miny, maxy: c.maxy } : null; },
      south: function (x) { return fn.south[x - r[0]]; }, east: function (y) { return fn.east[y - r[1]]; },
      gable: function () { return mat + '_plain_y'; }, corner: [mat + '_cornerL', mat + '_cornerR'],
      roof: { slope: 'roof_' + mat + '_slope', shade: 'roof_' + mat + '_shade', ridge: 'roof_' + mat + '_ridge', gable: 'roof_' + mat + '_gableA' }, extras: lamps };
  };
  IP.house = function (mat, r, lit, o) { // its slices, made once a look
    var key = mat + (lit ? 'n' : 'd') + (o ? '|' + o.key + '|' + r.join(',') : ''); if (HC[key]) return HC[key];
    var sp = IP.houseSpec(mat, r, lit, o); if (!sp) return null;
    var pic = iso.house(sp);
    return (HC[key] = { pic: pic, slices: iso.slices(pic, r[2] - r[0] + 1, r[3] - r[1] + 1) });
  };
  // THE HOUSE UP TO THE GUEST FLOOR (12-08, the inn seat of 12-08; js/inn.js In.upView sets IP.upCut { z, r } while the guest floor is drawn over the house): the house's
  // picture is clipped to its walls' box up to z -- the roof and the upper storey's walls are where the guest floor's picture lies, and past its far edge they showed
  IP.upCut = null;
  IP.upClip = function (ctx, cut) {
    var r = cut.r, z = cut.z, P = function (gx, gy, gz) { var c = iso.center(gx - 0.5, gy - 0.5, gz); return iso.toScreen(c.x, c.y); }, E = r[2] + 1, S = r[3] + 1, M = 12; // (M: the lamps' arms out over the yard, below the floor's edge)
    var pts = [P(r[0], r[1], z), P(E, r[1], z), P(E, r[1], 0), P(E, S, 0), P(r[0], S, 0), P(r[0], S, z)];
    pts[2].x += M; pts[2].y += M; pts[3].y += M; pts[4].x -= M; pts[4].y += M;
    ctx.beginPath(); pts.forEach(function (p, k) { if (k) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); ctx.closePath();
  };
  IP.wallsWait = false;
  // THE WALLS' SHEET COME (11-12, the inn seat; Griz on what "missing textures" was: "the one a code-drawn roof was there and no walls (inn), second was same but code
  // walls and roof on barn"): a door that opens INSIDE a building lays the floor twice before the walls' sheet has loaded (the floor, then the building opened under
  // the party). The sheet's coming dressed only the map that had asked for it -- the first, already replaced -- so the floor on the screen kept the code's roofs and
  // walls for every building until the next door. It dresses the floor that is UP now
  IP.wallsCome = function (ready) { IP.wallsWait = false; var cur = iso.map, k = cur && cur.def && cur.def.key; if ((ready || wsheet()) && (k === In.KEY || k === In.UP)) { IP.dress(cur); return cur; } return null; };
  IP.walls = function (m, mine, up, ins) {
    if (!wsheet()) { // (its sheet not come yet: the code's walls and roofs this time, and the floor dressed again when it comes)
      var src = D.SHEETS && D.SHEETS[WALLS] && D.SHEETS[WALLS].image;
      if (src && D.spr && D.spr.load && !IP.wallsWait) { IP.wallsWait = true; D.spr.load(src).then(function () { IP.wallsCome(); }); }
      return;
    }
    var lit = !!(m.def && (m.def.night || m.def.dusk));
    if (!up) IP.PARTS().forEach(function (pt) {
      var mat = pt[0], r = pt[1]; if (pt[2] === ins) return;             // (the house the party is in: its stubs, below)
      var h = IP.house(mat, r, lit); if (!h) return;
      for (var x = r[0]; x <= r[2]; x++) for (var y = r[1]; y <= r[3]; y++) mine[x + ',' + y] = 1;
      Object.keys(h.slices).forEach(function (k) {
        var ij = k.split(',').map(Number), sq = m.at(r[0] + ij[0], r[1] + ij[1]), sl = h.slices[k]; if (!sq) return;
        m.props.push({ innProp: true, kind: 'innhouse', mat: mat, sq: sq, sl: sl, depth: sq.x + sq.y + 0.5, gz: 0, draw: function (ctx) {
          var o = IP.at(sq, sl), cut = mat === 'house' && IP.upCut; if (cut) { ctx.save(); IP.upClip(ctx, cut); ctx.clip(); }
          IP.drawSee(ctx, sl.canvas, o.x, o.y, this.depth, mat === 'house'); // (its windows: the party behind it, the front door's cutaway -- 11-11)
          if (cut) ctx.restore();
        } });
      });
    });
    // THE WALLS IN A FIGURE'S WINDOW (11-12, the inn seat; Griz, 11-11: "north transparency would benefit if we could do those wallstubs, you can't tell from north
    // transparency that you won't be able to click south of him"; on the barn's scene, "the inn walls are missing"): a building roofed over opens a window round one of
    // the party it hides (IP.drawSee) -- and through the window there was only ground. Its OUTER walls' stubs are drawn in the window now, a doorway a gap in them: the
    // line the party cannot walk through, seen. Only inside a hidden figure's own window (clipped to it), only the walls within IP.WIN.near squares of that figure
    if (!up) IP.PARTS().forEach(function (pt) {
      var mat = pt[0], r = pt[1], rows0 = In.ROWS; if (pt[2] === ins) return;
      for (var x = r[0]; x <= r[2]; x++) for (var y = r[1]; y <= r[3]; y++) (function (x, y) {
        if (x !== r[0] && x !== r[2] && y !== r[1] && y !== r[3]) return; var c = rows0[y] ? rows0[y].charAt(x) : ''; if (c !== 'B' && c !== 'A') return;
        var sq = m.at(x, y); if (!sq) return; var runs = IP.stubRuns(rows0, x, y), stub = c === 'A' ? 'barn' : 'wing';
        m.props.push({ innProp: true, kind: 'innstubsee', mat: mat, sq: sq, depth: sq.x + sq.y + 0.51, gz: 0, draw: function (ctx) {
          var S = IP.seeing; if (!S.figs.length) return;
          var figs = IP.placed().filter(function (f) { return Math.max(Math.abs(f.u.x - x), Math.abs(f.u.y - y)) <= IP.WIN.near; }); if (!figs.length) return;
          ctx.save(); IP.winPath(ctx, figs, false); ctx.clip(); IP.drawStub(ctx, sq, stub, runs, IP.stubOff(r, x, y)); ctx.restore(); IP.stubSeen = (IP.stubSeen || 0) + 1; IP.stubEdge = IP.stubOff(r, x, y);
        } });
      })(x, y);
    });
    // THE FRONT DOOR'S CUTAWAY's walls (RULED 11-10, "try not to reveal more than the walls of the room"): the house roofed, the west wall's stubs along the door's line in the
    // cutaway's rows, the doorway a gap in them -- drawn only while the cutaway is on (IP.tick), under the house's see-through picture
    // (a square more each way than the cutaway's own rows -- 11-12, Griz: "the stubby walls could be drawn another tile in each direction (edges visible) if it's not
    // problematic": the stub line ran to the last row of the window and stopped in it, its cut end showing; it carries on under the roof's edge now)
    if (!up && ins !== 'inn') for (var yc = IP.CUT.y0 - IP.CUT.more; yc <= IP.CUT.y1 + IP.CUT.more; yc++) (function (y) {
      var x = In.DOORS.front[0], rows0 = In.ROWS; if (!rows0[y] || rows0[y].charAt(x) !== 'B') return; var sq = m.at(x, y); if (!sq) return;
      var runs = IP.stubRuns(rows0, x, y).filter(function (rn) { return rn[0] === 'y'; });
      m.props.push({ innProp: true, kind: 'innstubcut', sq: sq, depth: sq.x + sq.y + 0.5, gz: 0, draw: function (ctx) { if (IP.seeing.cut) IP.drawStub(ctx, sq, 'wing', runs, { x: -0.5, y: 0 }); } }); // (the west wall's outer edge, 11-13)
    })(yc);
    // the stubs: every wall square of the house the party is in, or of the floor upstairs
    var rows = up ? In.UPROWS : In.ROWS, at = function (x, y) { var w = rows[y]; return w ? w.charAt(x) : ''; };
    for (var y = 0; y < rows.length; y++) for (var x = 0; x < rows[y].length; x++) {
      var c = at(x, y); if (c !== 'B' && c !== 'A') continue;
      if (!up && (!ins || In.inHouse(x, y) !== ins)) continue;
      var sq = m.at(x, y); if (!sq) continue;
      var mat = c === 'A' ? 'barn' : 'wing', runs = IP.stubRuns(rows, x, y);
      mine[x + ',' + y] = 1;
      (function (sq, mat, runs, x, y) { // (IP.upEdge: the guest floor drawn as a picture over the house from outside, its outer walls' stubs at the tile's outer edge, over the house's own walls -- js/inn.js In.upShot, 12-08)
        m.props.push({ innProp: true, kind: 'innstub', sq: sq, depth: sq.x + sq.y + 0.5, gz: 0, draw: function (ctx) { IP.drawStub(ctx, sq, mat, runs, up && IP.upEdge ? IP.stubOff(IP.upEdge, x, y) : undefined); } });
      })(sq, mat, runs, x, y);
    }
  };
  // AT THE TILE'S OUTER EDGE, seen through a roof (11-13, his 0515Z note on eyes-seethrough-north-1112: "much better - though it looks like the stubs are in the middle of
  // their tile and that they'd be at the edge to match what's there when it's not transparent"): `off` { x, y } moves a run half a square to the building's outer side --
  // an x-run north or south by off.y, a y-run west or east by off.x -- and at a corner each run is carried on to the outer corner, where the two meet. The stubs the party
  // sees from INSIDE a house (no `off`) stay on the square's middle, as page 7 drew them
  IP.stubOff = function (r, x, y) { return { x: x === r[0] ? -0.5 : x === r[2] ? 0.5 : 0, y: y === r[1] ? -0.5 : y === r[3] ? 0.5 : 0 }; };
  IP.drawStub = function (ctx, sq, mat, runs, off) { // (a wall square's stub, its runs along the square's middle -- page 7's)
    var S = wsheet(); if (!S) return; var ox = off ? off.x : 0, oy = off ? off.y : 0;
    runs.forEach(function (rn0) {
      var rn = rn0.slice(), perp = rn[0] === 'x' ? ox : oy; if (perp < 0 && rn[1] === 0.5) rn[1] = 0; if (perp > 0 && rn[2] === 0.5) rn[2] = 1; // (to the outer corner)
      var b = boxes(mat + '_stub_' + rn[0]); if (!b) return; var q = b[0];
      var pt = function (u) { var c = rn[0] === 'x' ? iso.center(sq.x + u - 0.5, sq.y + oy, 0) : iso.center(sq.x + ox, sq.y + u - 0.5, 0); return iso.toScreen(c.x, c.y); }; // (a point along the square's middle line, or its outer edge)
      var a0 = pt(0), p0 = pt(rn[1]), p1 = pt(rn[2]), cx0, cx1;
      if (rn[0] === 'x') { cx0 = p0.x - (rn[1] ? 1 : 0); cx1 = p1.x + (rn[2] === 1 ? 14 : 1); } else { cx0 = p1.x - (rn[2] === 1 ? 14 : 1); cx1 = p0.x + (rn[1] ? 1 : 0); }
      ctx.save(); ctx.beginPath(); ctx.rect(cx0, -99999, cx1 - cx0, 199999); ctx.clip();
      ctx.drawImage(S.im, q[0], q[1], q[2], q[3], Math.round(a0.x - q[4]), Math.round(a0.y - q[5]), q[2], q[3]);
      ctx.restore();
    });
  };
  // a wall square's stub: along x where a wall (or a doorway, or the hearth in it) is east or west of it, along y where one is north or south, each from the
  // square's middle to the side that carries on -> [[axis, from, to]] along the square, 0..1
  IP.stubRuns = function (rows, x, y) {
    var at = function (x2, y2) { var w = rows[y2]; return w ? w.charAt(x2) : ''; }, wl = function (x2, y2) { var c = at(x2, y2); return c === 'B' || c === 'A' || c === 'D' || c === 'f'; };
    var nE = wl(x + 1, y), nW = wl(x - 1, y), nN = wl(x, y - 1), nS = wl(x, y + 1), runs = [];
    if (nE || nW || (!nN && !nS)) runs.push(['x', nW ? 0 : 0.5, nE ? 1 : 0.5]); if (nN || nS) runs.push(['y', nN ? 0 : 0.5, nS ? 1 : 0.5]);
    return runs;
  };
  IP.prefetch = function () { [WALLS, 'innprops_p2', SHEET].forEach(function (k) { var sh = D.SHEETS && D.SHEETS[k]; if (sh && D.spr && D.spr.load) D.spr.load(sh.image, true); }); };

  // THE GROUND TILES (11-05, the exteriors seat; page 9B): painted into the code's floor as it is baked (js/iso.js `groundArt`) -- the lake's shallows on its knee-deep
  // squares (W), the wagon ruts down the Pit road (its three columns, along y) and on the wagon's track off the road into the yard (along x, to where it stands on its night)
  IP.TRACK = { x0: 3, x1: 7, rows: [18, 19] };
  var GT = {};
  IP.groundTile = function (name, m) {
    if (GT[name] !== undefined) return GT[name];
    var S = sheet(name), bx = boxes(name);
    if (!S || !bx) { // (its sheet not come yet: the code's floor for now, and the floor baked again when it comes -- js/iso.js iso.rebake)
      var key = SHEETS.filter(function (k) { return D.SHEETS && D.SHEETS[k] && D.SHEETS[k].tiles[name]; })[0], src = key && D.SHEETS[key].image;
      if (m && src && D.spr && D.spr.load && !m.groundWait) { m.groundWait = true; D.spr.load(src).then(function () { m.groundWait = false; if (iso.map === m && sheet(name)) iso.rebake(m); }); }
      return null;
    }
    var q = bx[0], cv = document.createElement('canvas'); cv.width = q[2]; cv.height = q[3]; var cx = cv.getContext('2d'); cx.drawImage(S.im, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]);
    try { return (GT[name] = { data: cx.getImageData(0, 0, q[2], q[3]).data, w: q[2], h: q[3] }); } catch (e) { return (GT[name] = null); } // (a page that may not read the atlas's pixels -- a file opened without leave -- keeps the code's floor)
  };
  IP.groundAt = function (x, y) {
    var r = In.ROWS[y], c = r ? r.charAt(x) : '', T = IP.TRACK;
    if (c === ',' && x <= 2) return 'ground_ruts';
    if (c === '.' && x >= T.x0 && x <= T.x1 && T.rows.indexOf(y) >= 0) return 'ground_rutsX';
    return null;
  };
  // THE KNEE-DEEP WATER, DRAWN AS THE KEEPER'S WATER IS (RULED 11-12, Griz: "knee deep water done like keeper stairs, current tiles in kneedeep are bad"; RE-CUT the same day on
  // his look at the first build, eyes-lake-edge-1112h: "what i see on the first card is a shoreline with heavy borders (some brown) that indicated deeping water of water that's
  // supposed to be the same depth - i was hoping for water done the keeper (attached paste) where the knee deep shallow go for 4 squares and then deep as our maps will go
  // immediately after, maybe with darker drawings of our tiling below the semi-transparent fluid"). The first build painted the bed in four steps with a riser's shadow at each:
  // gone. Now ONE DEPTH: under the four knee-shallow squares the floor's own ground is painted on, the shore's sand as the code draws it (js/inn.js In.under gives a W square
  // the sand's square beneath it -- the baker's `under`), with no line between one square of water and the next; over it ONE flat sheet of semi-transparent blue, the same a
  // square as the Flooded Stair's (js/keeper.js: a diamond a square, a slow glint), at one strength, so the ground shows through a shade darker; a figure stands in it to the
  // knee, the same on all four (IP.WADE). Past the fourth square the deep at once, the code's own black water as before. The page 9B shallows tile stays off these squares.
  // IP.band still names the four (1 against the land, 4 at the deep's edge) for the squares' list and the benches; nothing is drawn by it
  IP.WADE = 9;
  IP.SHEETCOL = { fill: '#24508a', glint: '#bfe0ff', a: 0.42 };
  var BANDS = null, isLake = function (c) { return c === 'W' || c === 'Y' || c === 'p'; };
  IP.band = function (x, y) {
    if (!BANDS || BANDS.rows !== In.ROWS) {
      BANDS = { rows: In.ROWS, at: {}, list: [] };
      for (var yy = 0; yy < In.ROWS.length; yy++) for (var xx = 0; xx < In.ROWS[yy].length; xx++) {
        if (In.ROWS[yy].charAt(xx) !== 'W' && In.ROWS[yy].charAt(xx) !== 'p') continue; // (the boat's square water too: the shallows when there is no boat yet -- js/inn.js In.boatOn, 11-18 -- and under it when there is)
        var best = 99; for (var dy = -5; dy <= 5; dy++) for (var dx = -5; dx <= 5; dx++) { var r = In.ROWS[yy + dy], c = r ? r.charAt(xx + dx) : ''; if (c && !isLake(c)) best = Math.min(best, Math.sqrt(dx * dx + dy * dy)); }
        var b = Math.max(1, Math.min(4, Math.round(best))); BANDS.at[xx + ',' + yy] = b; BANDS.list.push([xx, yy, b]);
      }
    }
    return BANDS.at[x + ',' + y] || 0;
  };
  IP.shallows = function () { IP.band(0, 0); return BANDS.list; };
  var propsW = D.walls && D.walls.props;
  if (propsW) D.walls.props = function (B) {
    var out = propsW.apply(this, arguments), def = B && B.map && B.map.def;
    if (!def || def.key !== In.KEY || !IP.on) return out;
    IP.shallows().forEach(function (q) {
      out.push({ depth: q[0] + q[1] + 0.12, gz: 0, layer: 0, sheet: true, draw: function (ctx) {
        var c = iso.center(q[0], q[1], 0), s2 = iso.toScreen(c.x, c.y), hw = iso.TW / 2, hh = iso.TH / 2, t = B.t / 40, S = IP.SHEETCOL;
        ctx.globalAlpha = S.a; ctx.fillStyle = S.fill; ctx.beginPath(); ctx.moveTo(s2.x, s2.y - hh); ctx.lineTo(s2.x + hw, s2.y); ctx.lineTo(s2.x, s2.y + hh); ctx.lineTo(s2.x - hw, s2.y); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 0.28; ctx.strokeStyle = S.glint; ctx.lineWidth = 1; ctx.beginPath(); var sx = Math.sin(t + q[0] * 1.7 + q[1]) * 6; ctx.moveTo(s2.x - 10 + sx, s2.y - 1); ctx.lineTo(s2.x + 2 + sx, s2.y - 1); ctx.stroke(); ctx.globalAlpha = 1;
      } });
    });
    return out;
  };
  // THE INN YARD'S FIGHT MAP DRESSED (2026-12-02, the mouse-and-maps seat; the map review of 12-02: "innwalls_p1 and innprops are not used here; they dress only the halfway
  // walk"): data/maps.js `yard` (`innYard: true`), the wagon night's yard as a grid fight, takes the inn's art -- its two buildings (each run of `b`, the larger the inn,
  // `house`, the other the stable, `barn`) drawn as the walk draws a building the party is not in (IP.house: walls, windows lit by night, the doors where the rows have
  // `=`, a lamp beside each, the roof), the well (w), the woodpiles (k), the hitching rail (the f run inside the yard, a drawing each two squares), Amara's wagon on its
  // V/W four by two (page 6's, laid along x: drawn faint, as the inn's own fight draws it), and the ruts down the road (,). The code's rock, blocks and rails under them
  // give way; the squares' rules are the map's as before. A building in front of a figure opens its window round it, as on the walk (IP.drawSee)
  IP.YARD = { doorCh: '=', key: 'yard' };
  var YS = { key: '' };
  function yardSee(m) { // (who a building hides this frame: every figure standing, either side -- a fight, not the walk's four)
    var B = D.battle; if (!B || !B.units) return;
    var key = B.t + ',' + iso.cam.x + ',' + iso.cam.y + ',' + m.props.length; if (YS.key === key) return; YS.key = key;
    var houses = m.props.filter(function (p) { return p.kind === 'innhouse' && p.yard; });
    IP.seeing.cut = false;
    IP.seeing.figs = B.units.filter(function (u) { return !u.dead && u.hp > 0 && u.x != null; }).map(function (u) { return IP.fig(B, u); }).filter(function (f) {
      return houses.some(function (p) { if (p.depth <= f.depth) return false; var o = IP.at(p.sq, p.sl); return IP.covers(p.sl.canvas, o.x, o.y, f); });
    });
  }
  IP.dressYard = function (m) {
    if (!IP.on || !m.def || !m.def.innYard || !D.SHEETS || !D.SHEETS[SHEET]) return;
    var need = [WALLS, 'innprops_p2'].filter(function (k) { var sh = D.SHEETS[k], im = sh && D.images && D.images[sh.image]; return sh && !(im && im.naturalWidth); });
    if (need.length) { // (the sheets not come yet: the code's yard this time, dressed when they come -- asked ONCE a floor: a page where they never come, a bench's, asked again for ever and hung)
      if (!m.yardAsked && D.spr && D.spr.load) { m.yardAsked = true; Promise.all(need.map(function (k) { return D.spr.load(D.SHEETS[k].image); })).then(function () { if (iso.map === m) IP.dressYard(m); }); }
      return;
    }
    var rows = m.def.rows, H = rows.length, Wd = rows[0].length, at = function (x, y) { var r = rows[y]; return r ? r.charAt(x) : ''; }, lit = !!(m.def.dark || m.def.night || m.def.dusk), mine = {};
    m.props = m.props.filter(function (p) { return !p.innProp; });
    // the buildings: each run of b, its bounding rectangle (the doorways' = in its row are the building's)
    var seen = {}, comps = [];
    for (var y = 0; y < H; y++) for (var x = 0; x < Wd; x++) {
      if (at(x, y) !== 'b' || seen[x + ',' + y]) continue;
      var st = [[x, y]], r = [x, y, x, y], n = 0; seen[x + ',' + y] = 1;
      while (st.length) { var q = st.pop(); n++; r[0] = Math.min(r[0], q[0]); r[1] = Math.min(r[1], q[1]); r[2] = Math.max(r[2], q[0]); r[3] = Math.max(r[3], q[1]);
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var nx = q[0] + d[0], ny = q[1] + d[1], c = at(nx, ny); if ((c === 'b' || c === IP.YARD.doorCh && at(nx, ny - 1) === 'b') && !seen[nx + ',' + ny]) { seen[nx + ',' + ny] = 1; st.push([nx, ny]); } }); }
      comps.push({ r: r, n: n });
    }
    comps.sort(function (a, b) { return b.n - a.n; });
    comps.forEach(function (cp, k) {
      var mat = k === 0 ? 'house' : 'barn', r = cp.r, h = IP.house(mat, r, lit, Object.assign({ rows: rows }, IP.YARD)); if (!h) return;
      for (var x2 = r[0]; x2 <= r[2]; x2++) for (var y2 = r[1]; y2 <= r[3]; y2++) mine[x2 + ',' + y2] = 1;
      Object.keys(h.slices).forEach(function (kk) {
        var ij = kk.split(',').map(Number), sq = m.at(r[0] + ij[0], r[1] + ij[1]), sl = h.slices[kk]; if (!sq) return;
        m.props.push({ innProp: true, kind: 'innhouse', yard: true, mat: mat, sq: sq, sl: sl, depth: sq.x + sq.y + 0.5, gz: 0, draw: function (ctx) {
          yardSee(m); var o = IP.at(sq, sl); IP.drawSee(ctx, sl.canvas, o.x, o.y, this.depth, false);
        } });
      });
    });
    // the pieces: [name, gx, gy, a, b, mirrored, faint]
    var pcs = [];
    for (y = 0; y < H; y++) for (x = 0; x < Wd; x++) {
      var c = at(x, y);
      if (c === 'w') pcs.push(['yard_well', x, y, 1, 1]);
      if (c === 'k') pcs.push(['yard_woodpile', x, y, 1, 1]);
      if (c === 'f' && y > 0 && y < H - 1 && x > 0 && x < Wd - 1 && at(x - 1, y) !== 'f') { var nr = 0; while (at(x + nr, y) === 'f') nr++; for (var rr = 0; rr + 2 <= nr; rr += 2) pcs.push(['yard_rail', x + rr, y, 2, 1]); }
      if (c === 'V' && at(x, y - 1) !== 'V' && at(x + 1, y) === 'W') { var wl = 1, wh = 0; while (at(x + wl, y) === 'W') wl++; while (at(x, y + wh) === 'V') wh++; if (wl === 4 && wh === 2) pcs.push(['yard_wagon', x, y, 4, 2, true, true]); }
      // (along y, 12-19: the drawing as the walk lays it, unmirrored -- V V its box at the north end, the team before it, W W under the cover behind; his "the horses are at
      // the back and the goblins are driving" on the along-x wagon, whose box the mirror turned away from its team)
      if (c === 'V' && at(x - 1, y) !== 'V' && at(x, y - 1) !== 'V' && at(x + 1, y) === 'V' && at(x, y + 1) === 'W') { var yl = 1; while (at(x, y + yl) === 'W' && at(x + 1, y + yl) === 'W') yl++; if (yl === 4) pcs.push(['yard_wagon', x, y, 2, 4, false, true]); }
    }
    pcs.forEach(function (pc) {
      for (var i = 0; i < pc[3]; i++) for (var j = 0; j < pc[4]; j++) (function (i, j) {
        var sq = m.at(pc[1] + i, pc[2] + j); if (!sq) return; mine[sq.x + ',' + sq.y] = 1;
        m.props.push({ innProp: true, kind: 'innprop', piece: pc[0], sq: sq, depth: sq.x + sq.y + 0.5, gz: 0, draw: function (ctx) {
          var sl = IP.slices(pc[0], 0, pc[3], pc[4], pc[5]), p = sl && sl[i + ',' + j]; if (!p) return;
          var cc = iso.center(sq.x, sq.y, 0), s = iso.toScreen(cc.x, cc.y);
          if (pc[6]) { ctx.save(); ctx.globalAlpha = IP.SEE; }
          ctx.drawImage(p.canvas, Math.round(s.x - p.ax), Math.round(s.y - p.ay));
          if (pc[6]) ctx.restore();
        } });
      })(i, j);
    });
    m.props = m.props.filter(function (p) { return p.innProp || !(p.sq && mine[p.sq.x + ',' + p.sq.y] && (p.kind === 'block' || p.kind === 'rock')); });
    m.sorted = null;
  };
  var load0 = iso.load;
  iso.load = function (def) {
    if (def && def.innYard && IP.on) { // (the yard's road: the walk's ruts, 12-02 -- its sheet asked once a floor, the floor baked again only if it came)
      IP.prefetch();
      def.groundArt = function (x, y, m) {
        var r = def.rows[y]; if (!r || r.charAt(x) !== ',') return null;
        if (!sheet('ground_ruts')) {
          var key = SHEETS.filter(function (k) { return D.SHEETS && D.SHEETS[k] && D.SHEETS[k].tiles.ground_ruts; })[0];
          if (m && key && !m.rutsAsked && D.spr && D.spr.load) { m.rutsAsked = true; D.spr.load(D.SHEETS[key].image).then(function () { if (iso.map === m && sheet('ground_ruts')) iso.rebake(m); }); }
          return null;
        }
        return IP.groundTile('ground_ruts', m);
      };
    }
    if (def && (def.key === In.KEY || def.key === In.UP) && IP.on) IP.prefetch(); // (the inn's sheets asked for as its floor is first laid: walls, roofs and props come with it)
    if (def && def.key === In.KEY && IP.on) def.groundArt = function (x, y, m) { var nm = IP.groundAt(x, y); return nm ? IP.groundTile(nm, m) : null; };
    if (def && def.key === In.KEY) def.wadeAt = function (x, y) { return IP.band(x, y) ? IP.WADE : 3; }; // (how far up a figure the water stands: to the knee on all four -- js/ui.js UI.wading)
    var m = load0.apply(this, arguments); if (def && (def.key === In.KEY || def.key === In.UP)) IP.dress(m); if (def && def.innYard) IP.dressYard(m); if (def && def.woodpiles && IP.on) IP.woodpiles(m); return m; // (the yard, the barn and the shore too since 11-05)
  };
  // THE YARD'S WOODPILE ELSEWHERE (12-04, the field seat -- THE WORLD's road fields, js/world.js W.fieldArt): a map that carries `woodpiles: true` has each of its 'k' ("the
  // woodpile": it stands in the way, as ever) the Inn Yard's drawn woodpile (yard_woodpile) in place of the code's stack of logs; until its sheet comes the code's is drawn
  IP.WOODPILE = 'yard_woodpile';
  IP.woodpiles = function (m) {
    m.props.forEach(function (p) {
      if (p.kind !== 'block' || !p.sq || p.sq.ch !== 'k') return;
      p.woodpile = true;
      p.draw = function (ctx) {
        var sl = IP.slices(IP.WOODPILE, 0, 1, 1, false), pc = sl && sl['0,0'], c = iso.center(p.sq.x, p.sq.y, 0), s = iso.toScreen(c.x, c.y);
        if (pc) { ctx.drawImage(pc.canvas, Math.round(s.x - pc.ax), Math.round(s.y - pc.ay)); return; }
        var im = p.img || (p.make && (p.img = p.make())); if (im) ctx.drawImage(im.canvas, s.x - im.ax, s.y - im.ay); // (the code's, its sheet not come yet: IP.slices asked for it)
      };
    });
    m.sorted = null;
  };
  // the fight's own sheet (as js/openroad.js and the rest, mode=lazy1003): a map with woodpiles names the woodpile's sheet to the fight (js/circles.js C.propSheets)
  var C0 = D.circles;
  if (C0 && C0.propSheets) { var ps0 = C0.propSheets; C0.propSheets = function (def) { var out = ps0.apply(this, arguments); if (def && IP.on && def.woodpiles) SHEETS.forEach(function (k) { var sh = D.SHEETS && D.SHEETS[k]; if (sh && sh.tiles[IP.WOODPILE] && out.indexOf(k) < 0) out.push(k); }); return out; }; }
  var occ0 = D.roam && D.roam.occlude; // (the see-through's look each frame, beside the floor's own wall cut: js/roam.js R.occlude -- 11-11)
  if (occ0) D.roam.occlude = function (B) { var r = occ0.apply(this, arguments); IP.tick(B); return r; };
  // ELSBETH AT HOME (11-04, Griz to this seat: "please wire in elsbeth and her tub"): at the inn she wears the art desk's figure of her at home (elsbethhome_p1, art-wanted
  // section 35 block 6, cut by cutter-1104 -- her alone, its tub-fused views held), standing at page 3's tub (inn_tub, the square east of hers, the way she faces), in place of
  // the townswoman stand-in; her name, her talk and her scenes as they were. Elsewhere (Silverton's street) she is still the candle girl
  IP.ELSBETH = 'elsbethhome_p1';
  var people0 = D.town && D.town.people;
  if (people0) D.town.people = function (B) {
    people0.apply(this, arguments);
    var def = D.roam && D.roam.def; if (!def || def.key !== In.KEY || !D.SHEETS || !D.SHEETS[IP.ELSBETH]) return;
    (B.units || []).forEach(function (u) { if (u.npc === 'elsbeth') u.sheet = IP.ELSBETH; });
  };
})();
