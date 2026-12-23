/* DEEP16 -- THE TOP LEVELS: the Crawler Warrens' and the Guano Galleries' worked floors on the town's tiles (10-21 night, the top levels seat, started by the
   lanes desk; ..\handoff-2026-10-21-the-warrens-and-galleries-on-the-tiles.md). Griz, to the desk: "spin up a lane to convert the warrens top levels and the
   guano mines top levels from 18 bit onto the tiling engine we're using for silverton" (his "18 bit": the first game's 8-bit floors).

   Each floor is the first game's own map (content/maps/<id>.json, read from DS.DATA.maps and never written -- the first game keeps its floors), a square of it a
   square of the grid, drawn north up as Silverton is (js/topview.js, a def's `view: 'top'`): its mountain and cave walls rock, its roofs and walls buildings under
   the town's roofs (js/town.js T.ROOFS: blue slate for the first game's brown, grey shingle for its stone), each door's threshold the square south of it, a USE
   (js/town.js T.fire: the keeper's word at the door, a shop's shelves on the counter screen), its people where the first game stands them, by their ids, with their
   words (content/npcs.json: T.say, js/counter.js C.words), its scripted people on the counter screen by the first game's own scenes in its own words (js/events.js
   S.skarn, S.edric, S.pen, S.skarnGate, S.sabeth, S.ottilie, S.roostDoor, S.dace, S.wynn, js/deep.js S.hobHeir: M.SCENES; content/text.json), its flags the
   first game's names. The ground's looks (guano, the cave's floor, the cart rails, the fungus beds, a mouth's dark) ride a `look` layer beside the rows.

   The ways: a warp between a place's two floors walks the party down or up (M.go); a warp to a floor the grid has not got says so and keeps the party (M.held). The
   deep gallery below the dens, the cloaker's, is a floor since 10-28 with Corwen Dace's escort (THE DEEP GALLERY, below). The Galleries' mouth opens off THE WORLD's site (js/world.js
   W.DOORS mouth) and its far squares lead back out to it; the Warrens have no site on THE WORLD (the realm's mouth camp is ~4 mi out of Silverton, over the bridge
   on the feed track -- TarlynsPit/wiki/the-warrens.md, CANON 09-09; the first game's quest: "out the east gate and over the bridge"), so Silverton's feed track off
   its floor's east edge opens the camp, and the camp's far squares take the party back up the feed track to Silverton. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, M = D.mines = {};
  var T = D.town;

  // the floors: the first game's map, the door they are saved by (js/world.js W.DOORS -- the house's save names it: js/roam.js R.canSave), where the party comes in by
  // each gate [x, y, facing], and whether a SAVE is had there (the first game's own rule: its mouths save, its worked floors below are `save: false`)
  M.FLOORS = {
    warrens: { src: 'warrens_a', door: 'warrens', place: 'The Crawler Warrens', sub: 'the mouth camp', save: true, out: 'silverton', outdoors: true, // (outdoors: open to the sky, drawn by the hour -- M.skyAt; not `sky`, which is a map's ceiling in ft, js/grid.js G.skyFt)
      sheds: true, gates: { feed: [20, 17, [0, -1]], west: [1, 17, [1, 0]] } }, // (feed: on the road below the bridge, where the first game's world warp sets the party down: content/maps/world.json; west: in from Silverton by the feed track, on the road at the camp's west edge -- M.campWest)
    warrens_b: { src: 'warrens_b', place: 'The Crawler Warrens', sub: 'the stalls and the lit galleries', save: false },
    warrens_c: { src: 'warrens_c', place: 'The Crawler Warrens', sub: 'the abandoned workings', save: false },
    galleries: { src: 'galleries_g1', door: 'mouth', place: 'The Guano Galleries', sub: 'the mouth', save: true, out: 'world', outdoors: true,
      gates: { east: [34, 21, [-1, 0]], south: [17, 22, [0, -1]], west: [1, 21, [1, 0]] }, // (THE WORLD's site: the road in from the junction east, a step inside each edge)
      doors2: [{ id: 'keeper:galbunk', x: 3, y: 12 }] }, // (the second game's own door in the first game's wall: the hands' bunkhouse, M.INNS -- M.floor lays it, the first game's map unwritten)
    // (over: the second game's own squares over the first game's, by the flags -- M.over8; dark and lamps: the working gallery lit only from the mouth -- M.MOUTHLIGHT)
    galleries_g2: { src: 'galleries_g2', place: 'The Guano Galleries', sub: 'the working gallery', save: false, dark: true, lamps: true, ledges: true,
      over: function (f, m8) { return (f.slideFound ? [] : [[28, 3, 'guanoDeep']]).concat(M.ladders8(m8).map(function (q) { return [q[0], q[1], 'guano']; })); } }, // (the slide's lip the guano round it till the party has gone down it: M.SLIDE; the scrapers' ladders off the floor and up the rock: M.LEDGES)
    galleries_g3: { src: 'galleries_g3', place: 'The Guano Galleries', sub: 'the dens', save: false },
    // the hole floor (10-28, the deep gallery seat, started by the lanes desk on Griz's "have we connected the 3rd level fight and the Dace plotline to the guano mine on
    // main yet?"; his five, "all 5 leans, but put the guests in the party token (not follow behind)"): bare rock under the dens, no roost -- a light is lawful -- and the cloaker
    galleries_g4: { src: 'galleries_g4', place: 'The Guano Galleries', sub: 'the deep gallery', save: false, iso: true, // (iso: on the grid's diamonds as the Wet, 10-29 -- ON THE DIAMONDS)
      over: function () { return [[3, 2, 'caveWall']]; } }, // (no ladder up out of the slide's foot: M.SLIDE)
    // the Glowseep (10-21 night, Griz to the desk: "Go on the Glowseep - run with its leans for all, including the time-slowing but that might be adjusted. Thematically
    // correct"): no first game's map -- the seat's own (M.SEEP), for his paint later; THE WORLD's site 'glowseep', in from the mile
    glowseep: { src: 'glowseep', own: true, door: 'glowseep', place: 'The Glowseep', sub: 'the light-crews\' ground by the mile', save: true, out: 'world', clock: true, edges: true,
      gates: { east: [38, 14, [-1, 0]], north: [35, 1, [0, 1]], south: [35, 26, [0, -1]], west: [1, 14, [1, 0]] } } // (edges: every square of its rim a way off, unmarked, asking -- M.edgeOut)
  };
  // (the top levels, RULED 10-21 night, Griz to the desk: "rather than the cloaker fight, that hole floor. above it are top levels" -- the Galleries' to the dens, the deep
  // gallery the hole floor below; the Warrens' to the abandoned workings, the Wet below them already the grid's own)
  M.KEY8 = { warrens_a: 'warrens', warrens_b: 'warrens_b', warrens_c: 'warrens_c', warrens_d: 'wet', galleries_g1: 'galleries', galleries_g2: 'galleries_g2', galleries_g3: 'galleries_g3', galleries_g4: 'galleries_g4' };
  // the floors below that are the grid's own roam, not these tiles: the Wet (js/roam.js R.wholeWet, the whole of warrens_d turned as the Settling's grid is), the house's floor
  // since 10-22 (the lanes desk, Griz: "yeah, work the wet - we have second game saves matching the first now, everything should be there it needs for handoff") -- in by the
  // stalls' stair and the workings', out by them again (js/roam.js R.landed); no SAVE there, as the first game has none
  M.ROAMS = { wet: { place: 'The Crawler Warrens', sub: 'the Wet', save: false } };
  M.FEED = [78, 10]; // (Silverton's feed track where it runs off the town floor's east edge -- the bench checks it is still the feed track's: mode=toplevels1021)
  M.key = function (q) { var m = /[?&]roam=([a-z0-9_]+)/.exec(q || ''); return m && M.FLOORS[m[1]] ? m[1] : null; };

  // the first game's legend, by name, as the grid's squares (js/iso.js OPEN, STANDS) and the look under them (js/topview.js TV.LOOKS)
  M.LAY = {
    void: ['#'], caveWall: ['#'], timber: ['#'], mountain: ['#'], range: ['#'], cliff: ['#'], runeWall: ['#'], dwarfWall: ['#'], sealDoor: ['#'], chimney: ['#'],
    caveFloor: ['.', 'C'], bones: ['.', 'C'], webFloor: ['.', 'C'], dwarfFloor: ['='], rails: ['.', 'R'], railsH: ['.', 'H'], gravel: ['.', 'Y'], fungus: ['.', 'M'], glowmoss: ['.', 'N'],
    mud: ['.', 'A'], reeds: ['.', 'E'], stump: ['k'], firepit: ['w'],
    guano: ['.', 'U'], guanoDeep: ['r', 'Q'], ladder: ['.', 'Z'], pool: ['~'], ooze: ['~'], deep: ['D'], water: ['D'],
    stairsDown: ['d', 'X'], stairsUp: ['d', 'X'], holeDown: ['d', 'X'], drownStair: ['d', 'X'],
    gate: ['f'], fence: ['f'], lamp: ['f'], minecart: ['k'], crateCave: ['k'], crate: ['k'], tent: ['k'], stalag: ['k'], tree: ['k'], cradle: ['y'], well: ['w'], headframe: ['w'],
    dirt: [','], road: [','], grass: ['g'], bridgeV: ['o']
  };
  M.ROOF = { roofB: 'n', roofS: 'h' }; M.WALL = { wall: 1, wallWin: 1, door: 1 }; // (a wall's building takes the roof above it in its column)
  M.MOUTH = { stairsDown: 1, stairsUp: 1, holeDown: 1, drownStair: 1 };
  var OPENCH = '.,gr~do=';
  M.FACE = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

  // the second game's own squares over the first game's map, by name, the map itself unwritten (a copy of its rows): a floor's `over(flags)` gives [x, y, name] -- the slide's
  // lip hidden as the guano round it till the party has gone down it, the slide's foot rock where the first game stood a ladder up out of it (M.SLIDE). A way on a square made
  // rock is shut with it (M.floor's warps)
  M.over8 = function (F, m8, flags) {
    var r8 = m8.rows, ov = F.over ? F.over(flags || {}, m8) : []; if (!ov.length) return r8;
    var leg = m8.legend, chOf = function (nm) { return Object.keys(leg).filter(function (k) { return leg[k] === nm; })[0]; };
    r8 = r8.slice(); ov.forEach(function (o) { var ch = chOf(o[2]), r = r8[o[1]]; if (ch && r) r8[o[1]] = r.slice(0, o[0]) + ch + r.slice(o[0] + 1); });
    return r8;
  };
  // THE SLIDE (10-29, Griz's NOTES from the working gallery: "tile that leads to guano slide shouldn't look like a hole in the ground (is surprise shortcut) until after triggered,
  // shouldn't be a ladder up out of it (on the guano slide side of cloaker level roam)"): the module's G2, "the floor dips into the guano-slide: a chute of loose guano that a
  // careless step goes down" (TarlynsPit/GalleriesModule/guano-galleries-DM.md). Its lip is the guano round it till the party has gone down it once (flag slideFound), then the
  // hole it is; the way down said on a pop-up on the floor below (M.go's `fall`, as a pit's); and its foot in the deep gallery a fan of guano under rock, no ladder up
  M.SLIDE = { title: 'THE GUANO-SLIDE' };
  // THE LEDGES (RULED 10-29, Griz: "Leans stand", on the Galleries seat's lean -- his NOTES from the working gallery, "the ladders are supposed to be going up to ledges? All ground
  // is walkable and they look more like ladders down than up as placed"): the module's G2, "Rope ladders are bolted to the walls up to ledges fifteen to twenty-five feet up, where
  // scarved hands scrape" (TarlynsPit/GalleriesModule/guano-galleries-DM.md). The first game stood its seven ladders out on the guano floor; here each square is the guano round it,
  // and its ladder stands up the nearest rock face -- the art desk's ladder_up on the face (js/topview.js artRock, def.faceLadders), the faces the top view shows being the rock's
  // south faces -- one ladder a face, none at a way off the floor (the slide's lip) nor on a lantern's face. The ledges above are the scrape's ground, not walked
  M.ladders8 = function (m8) { var out = [], leg = m8.legend; m8.rows.forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (leg[r.charAt(x)] === 'ladder') out.push([x, y]); }); return out; };
  M.ledgeFaces = function (g, names, lads, warps) {
    var out = {}, used = {}, feet = [], nm = function (x, y) { var r = names.rows[y]; return r ? names.legend[r.charAt(x)] : null; }, isWay = function (x, y) { return (warps || []).some(function (w) { return w.x === x && w.y === y; }); };
    for (var y = 1; y < g.length; y++) for (var x = 0; x < g[y].length; x++) if (OPENCH.indexOf(g[y][x]) >= 0 && g[y - 1][x] === '#' && nm(x, y - 1) !== 'lantern' && !isWay(x, y)) feet.push([x, y]);
    lads.forEach(function (l) {
      var best = null, bd = Infinity;
      feet.forEach(function (f) { if (used[f[0] + ',' + (f[1] - 1)]) return; var d = Math.hypot(f[0] - l[0], f[1] - l[1]) + f[1] * 1e-4 + f[0] * 1e-6; if (d < bd) { bd = d; best = f; } });
      if (best) { used[best[0] + ',' + (best[1] - 1)] = 1; out[best[0] + ',' + (best[1] - 1)] = [l[0], l[1]]; }
    });
    return out;
  };
  // THE WORKING GALLERY'S LIGHT (10-29, his NOTES there: "lanterns and brightness seem weird here (only from cave mouth)"): the first game drew the working gallery lit through
  // and its lamp posts lit with nothing to light. The module's G2: "One big cavern under a roosted ceiling ... There are no lamps on the scrape floor itself; hooded lamps only,
  // carried", and "the hooded lamp-line running into" the passage east. So the floor is dark (a floor's `dark`), lit from the mouth by day -- the daylight down its passage
  // from the south, dim at dawn and dusk, none by night (the dusk river) -- and by hooded lamps (a floor's `lamps`): each lamp-line post and each hand on the floor a hooded
  // lantern, the SRD's hood down, "dim light in a 5-foot radius"
  M.MOUTHLIGHT = { galleries_g2: { at: [17, 27], day: [20, 20], dusk: [0, 20] } }; // (the mouth's end of the passage in: [bright, dim] ft by day and at dawn and dusk)
  M.HOODED = { bright: 0, dim: 5 };
  M.lampLights = function (key, F, names, people, hour) {
    if (!F.lamps) return null;
    var out = [], ML = M.MOUTHLIGHT[key], tod = W8tod(hour), lamp = function (id, x, y) { out.push({ id: id, kind: 'map', x: x, y: y, bright: M.HOODED.bright, dim: M.HOODED.dim, color: 'fire', flame: true, seep: true }); };
    if (ML && tod !== 'night') { var bd = tod === 'dawn' || tod === 'dusk' ? ML.dusk : ML.day; out.push({ id: 'mouthlight', kind: 'map', x: ML.at[0], y: ML.at[1], bright: bd[0], dim: bd[1], color: 'bone', flame: false, seep: true }); }
    names.rows.forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (names.legend[r.charAt(x)] === 'lantern') lamp('lampline' + x + '_' + y, x, y); });
    people.forEach(function (p) { lamp('handlamp_' + p.id, p.at[0], p.at[1]); });
    return out;
  };

  // ---------------------------------------------------------------- a floor from the first game's map: deep16/?roam=<key> (js/roam.js R.make)
  // &gate=<one of the floor's gates> or &at=x,y (&face=dx,dy): where the party stands
  M.floor = function (key, q, flags, hour) {
    q = q || ''; flags = flags || {};
    if (flags === D.roam.flags0 && /[?&]guest=[a-z,]*\bdace\b/.test(q) && !flags.daceDone) flags.daceWith = 1; // (the test door's Dace in the token: not stood by the beam too, as the door first lays it -- M.guestIn)
    var F = M.FLOORS[key], iso = M.isoView(F, q); if (hour == null) hour = M.hourNow(q);
    var m8 = F.own ? (F.map || M.seepMap)(hour, flags) : DS.DATA.maps[F.src], leg = m8.legend, r8 = M.over8(F, m8, flags), w = r8[0].length, h = r8.length;
    var add2 = {}; (F.doors2 || []).forEach(function (d) { add2[d.x + ',' + d.y] = 'door'; }); // (a door of the second game's in a wall of the first's: M.FLOORS doors2)
    var nm = function (x, y) { return x < 0 || y < 0 || x >= w || y >= h ? 'void' : add2[x + ',' + y] || leg[r8[y].charAt(x)] || 'void'; };
    var g = [], lk = [], y, x;
    for (y = 0; y < h; y++) { g.push([]); lk.push([]); for (x = 0; x < w; x++) { var n = nm(x, y), L = M.LAY[n] || (M.ROOF[n] || M.WALL[n] ? ['B'] : n === 'lantern' ? ['l'] : ['#']); g[y].push(L[0]); lk[y].push(L[1] || ' '); } }
    // the buildings: a roof its own look, a wall the roof above it in its column (two roofs side by side over one wall row read as two buildings)
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      if (g[y][x] !== 'B') continue;
      var n2 = nm(x, y), ch = M.ROOF[n2] || null;
      for (var yu = y - 1; !ch && yu >= 0 && g[yu][x] === 'B'; yu--) ch = M.ROOF[nm(x, yu)] || null;
      g[y][x] = ch || 'n';
    }
    // THE SHEDS (11-13, his ear file of 11-03 on the mouth camp's three lone wall squares below the road: "Best guess for the square walls is stuff the farms use - sheds or
    // something near the river"): on a floor with `sheds`, a wall of the first game's that stands alone -- no building's square beside it -- is a shed: a shut door on its
    // face under its roof (a def's faceDoors, a look only: js/topview.js artRoof draws the bunkhouse's door there; no way in, no word)
    var sheds = {};
    if (F.sheds) for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (T.ROOFS[g[y][x]] && nm(x, y) === 'wall' && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(function (o) { var r = g[y + o[1]]; return !r || !T.ROOFS[r[x + o[0]]]; })) sheds[x + ',' + y] = 1;
    // a door's threshold: the square south of it, dressed stone (js/topview.js draws the door in the wall above it)
    var doors8 = {};
    for (y = 0; y < h - 1; y++) for (x = 0; x < w; x++) if (nm(x, y) === 'door' && OPENCH.indexOf(g[y + 1][x]) >= 0) { g[y + 1][x] = 'd'; lk[y + 1][x] = ' '; doors8[x + ',' + y] = [x, y + 1]; }
    // a lantern: a post where it stands free in a gallery, the rock it hangs on where it is in a wall
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (g[y][x] === 'l') { var free = [[1, 0], [-1, 0], [0, 1], [0, -1]].every(function (o) { var r = g[y + o[1]]; return r && OPENCH.indexOf(r[x + o[0]]) >= 0; }); g[y][x] = free ? 'f' : '#'; }
    // a mine's mouth in the mountain's face: the first game's stair a square out from the rock gets the rock behind it (so the face above the stair shows the way in)
    for (y = 2; y < h; y++) for (x = 0; x < w; x++) if (M.MOUTH[nm(x, y)] && nm(x, y - 1) === 'caveFloor' && g[y - 2][x] === '#') { g[y - 1][x] = '#'; lk[y - 1][x] = ' '; }
    // the flag tiles (Skarn's gate open): the gallery's floor, its look the square's north of it
    (m8.flagTiles || []).forEach(function (ft) { if (ft.tile === 'gateOpen' && T.cond(ft.cond, flags)) { g[ft.y][ft.x] = '.'; lk[ft.y][ft.x] = ft.y > 0 ? lk[ft.y - 1][ft.x] : 'C'; } });
    // the roofs' ridges, along each building's longer side (js/town.js's `slope`: 1 the side toward the light, 2 away, 3 the ridge; 4-6 the same, the ridge north-south)
    var slope = [], seen = {};
    for (y = 0; y < h; y++) slope.push(new Array(w + 1).join('0').split(''));
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      if (!T.ROOFS[g[y][x]] || seen[x + ',' + y]) continue;
      var c0 = g[y][x], q0 = [[x, y]], comp = [], x0 = x, x1 = x, y0 = y, y1 = y; seen[x + ',' + y] = 1;
      while (q0.length) { var p = q0.pop(); comp.push(p); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (o) { var a = p[0] + o[0], b = p[1] + o[1]; if (a >= 0 && b >= 0 && a < w && b < h && g[b][a] === c0 && !seen[a + ',' + b]) { seen[a + ',' + b] = 1; q0.push([a, b]); } }); }
      var ew = x1 - x0 >= y1 - y0;
      comp.forEach(function (p) { var k = ew ? p[1] - y0 : p[0] - x0, mid = ((ew ? y1 - y0 : x1 - x0)) / 2, s = k < mid ? 1 : k > mid ? 2 : 3; slope[p[1]][p[0]] = String(ew ? s : s + 3); });
    }
    // the triggers: a keeper's or a shop's door a USE at its threshold; the floor's own (the pens, Skarn's gate) its scenes (M.trigger); the mouth's light rule the warp's
    var trig = [], marks = { doors: {}, gates: {} }, N = DS.DATA.npcs || {}, SH = DS.DATA.shops || {}, signs = {}, signDoor = {};
    (m8.triggers || []).concat((F.doors2 || []).map(function (d) { return { id: d.id, x: d.x, y: d.y, on: 'step', script: 'keeper', arg: d.id.split(':')[1], back: 'down' }; })).forEach(function (t) {
      var r = t.rect ? t.rect.slice() : [t.x, t.y, 1, 1], th = doors8[r[0] + ',' + r[1]];
      if (/^(keeper|shop|inn):/.test(t.id) && th) {
        var arg = t.id.split(':')[1], inn = M.INNS[t.id], who = (inn && inn.name) || (SH[arg] && SH[arg].name) || (N[arg] && N[arg].name) || arg;
        trig.push({ id: t.id, on: 'use', rect: [th[0], th[1], 1, 1], town: 'door', door: { id: t.id, name: who } }); marks.doors[t.id] = th.slice();
        if (inn) { signs[th[0] + ',' + (th[1] - 1)] = 'bed'; signDoor[th[0] + ',' + (th[1] - 1)] = t.id; } // (a bed's sign over a bunkhouse's door, the first game's inn glyph: M.INNS)
        return;
      }
      if (t.script === 'roostDoor') return; // (Ottilie at the mouth: the warp asks it -- M.warp)
      // (a `has:` the floor's trigger can't read -- js/roam.js R.cond reads flags: the deep gallery's cloaker, "!has:cloakertail"; the tail comes only from the kill here, which sets
      // cloakerKilled, so the flag says it)
      var cond = t.cond ? t.cond.replace(/\s*&\s*!has:[A-Za-z0-9_]+/g, '') : t.cond;
      trig.push(Object.assign({}, t, { rect: r, cond: cond, town: 'mine', walkOn: t.script === 'badAir' })); // (walkOn: the bad air coughs and the walk goes on through it -- js/roam.js R.landed; 10-28, his "lets you collect from 6 away")
    });
    // ONE DACE (RULED 10-28, Griz: "all 5 leans"): the first game's second Dace at the dens' shaft head, who only talked (his 10-19 "There's a Dace at the entrance to the deep pit
    // not interested in coming with you"), is not stood -- his words are Dace's own as the party passes the mark with him (M.daceShaft)
    if (key === 'galleries_g4') trig.push({ id: 'victim', rect: M.VICTIM.at.concat([1, 1]), on: 'use', script: 'victim', town: 'mine' }); // (the cloaker's victim, E beside it: M.victim, 11-16 -- the floor's own, the first game's map frozen)
    if (key === 'galleries_g3') trig.push({ id: 'daceShaft', rect: M.SHAFT.slice(), on: 'step', script: 'daceShaft', cond: 'flag:daceWith & !flag:daceShaft', town: 'mine', walkOn: true });
    // the people where the first game stands them, by its conditions on the floor's flags
    var people = [];
    (m8.npcs || []).forEach(function (n) {
      if (n.prop || !T.cond(n.cond, flags) || M.NOT_STOOD[n.id]) return;
      people.push({ id: n.id, at: [n.x, n.y], kind: T.KIND[n.look] || 'bandit', face: T.FACE[n.dir] || [0, 1], look: n.look, hire: null });
      trig.push({ id: 'talk:' + n.id, on: 'use', rect: [n.x, n.y, 1, 1], town: 'talk', npc: n.id });
    });
    // the ways off: the far squares on each side the first game leaves by (its `exits`), and every warp
    var ways = [], wayName = {}, warps = [], ex = m8.exits || {}, side = function (x2, y2) { return x2 === 0 ? 'west' : x2 === w - 1 ? 'east' : y2 === h - 1 ? 'south' : y2 === 0 ? 'north' : null; };
    var walkable = function (c) { return OPENCH.indexOf(c) >= 0 && c !== 'D' && c !== '~'; };
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var sd = side(x, y); if (sd && (ex[sd] || F.edges) && (F.edges ? OPENCH.indexOf(g[y][x]) >= 0 && g[y][x] !== 'D' : walkable(g[y][x]))) { ways.push([x, y]); wayName[x + ',' + y] = F.edges ? 'the ' + sd + ' edge' : F.out === 'silverton' ? 'the feed track: back over the bridge to Silverton' : 'out to the ' + sd + ', onto the road'; } } // (the rim of an `edges` floor: every square the party can stand on, its shallow pools too)
    (m8.warps || []).forEach(function (wp) {
      if (g[wp.y] && g[wp.y][wp.x] === '#') return; // (a way the second game shut, its square rock again: M.over8)
      warps.push({ at: [wp.x, wp.y], to: wp.to, tx: wp.tx, ty: wp.ty, dir: wp.dir, cond: wp.cond || null, slide: !!wp.slide });
      if (!ways.some(function (q2) { return q2[0] === wp.x && q2[1] === wp.y; })) ways.push([wp.x, wp.y]);
      wayName[wp.x + ',' + wp.y] = 'the way to ' + (((DS.DATA.maps[wp.to] || {}).name) || wp.to).replace(/^The /, 'the ');
    });
    // (the ways' marks -- a pin and a name over each way within 20 squares, the hello's "Ways:" line, the ways green on the floor map -- came off 10-28, his eye on them: "excessive and
    // reveals the deep gallery - the tile edits are sufficient, I can see it's a path out of the first layer now"; the art desk's tiles show the ways: js/topview.js THE ART)
    // where the party stands
    var gq = (/[?&]gate=([a-z]+)/.exec(q) || [])[1], aq = /[?&]at=(\d+),(\d+)/.exec(q), fq = /[?&]face=(-?\d),(-?\d)/.exec(q), at = null, face = [0, -1];
    if (aq) at = [+aq[1], +aq[2]];
    else { var gk = F.gates ? (F.gates[gq] ? gq : Object.keys(F.gates)[0]) : null, gt = gk && F.gates[gk]; if (gt) { at = [gt[0], gt[1]]; face = gt[2].slice(); gq = gk; } }
    if (!at && warps.length) { var w0 = warps[0]; at = [[0, -1], [0, 1], [1, 0], [-1, 0]].map(function (o) { return [w0.at[0] + o[0], w0.at[1] + o[1]]; }).filter(function (q) { return g[q[1]] && walkable(g[q[1]][q[0]] || '#') && !ways.some(function (z) { return z[0] === q[0] && z[1] === q[1]; }); })[0] || w0.at.slice(); } // (a floor below, walked into by the test door: a step in from its way up)
    if (fq) face = [+fq[1], +fq[2]];
    Object.keys(F.gates || {}).forEach(function (k) { marks.gates[k] = F.gates[k].slice(0, 2); });
    var rows = g.map(function (r) { return r.join(''); }), id = function (a, b) { return [a, b]; };
    var faceLad = F.ledges ? M.ledgeFaces(rows, { rows: r8, legend: leg }, M.ladders8(m8), m8.warps) : null; // (the scrapers' ladders up the rock faces: M.LEDGES)
    var def = D.MAPS[key] = {
      name: F.place, sub: F.sub, key: key, door: F.door || null, mine: true, town: true, wet: false, dark: !!(m8.dark || F.dark), ground: iso && M.groundOf({ key: key }) === 'cave' ? null : 'earth', step: 10, // (dark: the dens and the workings, the party's own light -- js/light.js; the Glowseep by night) (ground: on the diamonds a cave's floor is the Wet's stone -- ON THE DIAMONDS)
      clock: !!F.clock, hour: hour, outdoors: !!F.outdoors, skyLights: F.outdoors ? M.skyLamps(r8, leg, marks.doors) : null, ownLights: m8.lights || M.lampLights(key, F, { rows: r8, legend: leg }, people, hour), // (the working gallery's mouth and hooded lamps: M.MOUTHLIGHT) (the Glowseep: THE WORLD's clock moves as the party walks and fights there -- M.SEEP; its poles and moss lit by night)
      view: iso ? null : 'top', iso: iso, page: iso && w * h > M.ISOPAGE ? true : undefined, ft: 30, roofs: T.roofsAt(30), slope: slope.map(function (r) { return r.join(''); }), look: lk.map(function (r) { return r.join(''); }), signs: signs, signDoor: signDoor, faceDoors: sheds,
      rows: rows, w: w, h: h, entry: [at], face: face, gate: gq || null, stairUp: [], doors: ways, marks: marks, people: people, foes: [], warps: warps, out: F.out || null, save: !!F.save,
      deepWater: 'D', wadeAt: D.roam.wadeKnee, /* (the pools to the knee, 11-24: js/roam.js R.wadeKnee) */ music: m8.music || 'field', wayName: wayName, roost: !!m8.roost, edges: !!F.edges, // (roost: the first game's roosted ceiling -- the working gallery, the dens: M.fieldDef)
      names8: { rows: r8.slice(), legend: leg }, faceLadders: faceLad, // (faceLadders: a rock square's face with a ladder up it -> the first game's square it stood on, M.LEDGES) // (the first game's name of each square -- bones, webbing, a fence or a lamp, a tent or a stump: the art's piece for it, js/topview.js TV.ART)
      src8: { id: F.src, rows: [], legend: {}, triggers: trig, warps: [], chests: (m8.chests || []).slice(), zones: (m8.zones || []).slice(), save: !!F.save }, from8: id, to8: id, sig: '', // (zones: the first game's random fights where it has them -- the dens, the workings: each on a field of its own, M.fieldFight, its tables content/encounters.json)
      zone8: (m8.zones && m8.zones[0] && m8.zones[0].zone) || null,
      // THE PLACE'S WORDS AT THE TOP, A PLAYER'S (11-16, the words-and-boxes seat, on his 10-30 "for every location the text at the top needs to be checked - still has phrases like
      // 'first game's this or that' - needs player-facing revision"): Silverton's shape since 11-04 -- the place, where in it, and the hour (js/roam.js R.script adds the clock to a
      // `helloClock` floor's first line, as the foot line reads it, R.timeLine) -- not "the first game's floor, north up as Silverton is (40 x 27 squares)". The foot line the place
      // and then where (def.where), not the sub twice ("the Crawler Warrens: the mouth camp, the mouth camp"). The bunkhouses' words off the card into their boxes (M.BUNKBOX)
      hud: F.place,
      hello: ['{y}' + F.place.toUpperCase() + '{/}, ' + F.sub + '.'
        ].concat(F.edges ? ['Any edge of it: back to the world map.'] : [], ['{g}Click to walk, or the arrows. E: a word, a door. O: the formation. L: the floor map.{/}']), // (no "Ways:" line since 10-28: the tiles show them)
      helloClock: true, bunks: M.bunksOn ? M.bunksOn(marks.doors) : [],
      where: function () { return F.sub; }
    };
    M.skyAt(def, hour); // (a floor open to the sky: its night or dusk by the hour -- THE SKY OVER THE MOUTHS)
    return def;
  };

  // ---------------------------------------------------------------- ON THE DIAMONDS (10-29, the iso-roams seat, started by the lanes desk on Griz's "NEW:  Conversion of topdown roam of
  // cloaker fight level and(?) new gulch as iso-roams like the Wet"; on the seat's seven leans, "those 1-7 look good"; and for later, "Basically the boss-fight layers (ettercap,
  // cloaker, stuff in the wet) and then probably top down for solskaft with iso for the road"). A floor whose M.FLOORS entry says `iso` is drawn on the grid's diamonds as the Wet
  // is (js/iso.js), not north up -- the drawing alone: its squares stay the first game's (no turn: north is up the screen's right), and its rules, clock, fights, guests and ways are
  // the floor's as before. &view=top draws it north up again, as Silverton's &view=iso puts the town on the diamonds; &view=iso puts any of these floors there. The look is the grid's
  // own code drawing, as the Wet's (the art desk's tiles stay on the north-up floors): the cave's stone or the open ground, and a piece for each first-game thing (M.ISOPIECE)
  M.ISOZOOM = 1;      // (the Wet's as it opens, the closest step, and the wheel free -- not the town's one held step out: js/town.js T.people, js/ui.js UI.setZoom)
  M.ISOPAGE = 2400;   // (a floor of more squares than this painted in pages as the camera comes to them, as Silverton's is: Web Gulch's 40 x 112 waited three seconds blank)
  M.isoView = function (F, q) { return F.iso ? !/[?&]view=top\b/.test(q || '') : /[?&]view=iso\b/.test(q || ''); };
  // the first game's things by name: the grid's own piece (js/art.js: a tree, a stalagmite, the cocoon), or the seat's (a tent, a ladder up the rock, bones and old webbing on the
  // floor, the camp's fire -- js/campfire.js's flames). A thing that stood in the way stands in the way still, its square unchanged; only the cover's reason names it (js/grid.js)
  M.ISOPIECE = { tree: 'tree', stalag: 'stalagmite', cocoon: 'cocoon', tent: 'tent', bones: 'bones', webFloor: 'web', ladder: 'ladder', firepit: 'fire' };
  M.ISOSTANDS = { tree: 'a tree', stalag: 'a stalagmite', cocoon: 'the cocoon', tent: 'the tent', firepit: 'the fire' };
  var isoLoad0 = D.iso.load;
  D.iso.load = function (def) { var m = isoLoad0.apply(this, arguments); if (def && def.mine && def.iso) M.isoDress(m); return m; };
  M.isoDress = function (m) {
    var def = m.def, n8 = def.names8, lad = []; m.isoFire = []; if (!n8) return;
    var A = D.art, lazy = !!def.page, add = function (p, f) { if (lazy) p.make = f; else p.img = f(); m.props.push(p); };
    var nm = function (x, y) { var r = n8.rows[y]; return r && x >= 0 && x < r.length ? n8.legend[r.charAt(x)] : null; };
    m.sq.forEach(function (s) {
      var n = nm(s.x, s.y), pc = M.ISOPIECE[n], h = D.hash(n + ':' + s.x + ',' + s.y); if (!pc) return;
      if (M.ISOSTANDS[n] && s.stands) { s.stands = M.ISOSTANDS[n]; m.props = m.props.filter(function (p) { return p.sq !== s || p.kind !== 'block'; }); } // (the woodpile's or the well's picture off it)
      if (pc === 'tree' || pc === 'stalagmite' || pc === 'cocoon') add({ kind: pc, sq: s, depth: s.x + s.y + 0.5, gz: s.gz }, function () { return A[pc](h); });
      else if (pc === 'tent') add({ kind: 'tent', sq: s, depth: s.x + s.y + 0.5, gz: s.gz }, function () { return M.tentPic(h); });
      else if (pc === 'bones' || pc === 'web') add({ kind: 'decal', sq: s, depth: s.x + s.y, gz: s.gz, layer: -1 }, function () { return M.decalPic(pc, h); });
      else if (pc === 'ladder') { var f = M.ladderFace(m, s); if (f) { add({ kind: 'ladder', sq: s, depth: s.x + s.y - 0.4, gz: s.gz }, function () { return M.ladderPic(f); }); lad.push(s); } }
      else if (pc === 'fire') m.isoFire.push([s.x, s.y]);
    });
    // a ladder near the party kept in sight: the faces in front of it cut as they are for the party (js/roam.js R.occlude) -- a far wall rises 168 px at the heights'
    // default (js/iso.js WALL by D.hscale), and one a few squares down the screen stood over the deep gallery's ladder's foot
    if (lad.length) m.seeAlso = function (R0) { var t = R0 && R0.token; return t ? lad.filter(function (s) { return Math.abs(s.x - t.x) + Math.abs(s.y - t.y) <= M.LADDER.see; }) : []; };
    m.sorted = null;
  };
  // the pictures, each a canvas anchored on its square's middle (js/iso.js iso.draw: img.ax, img.ay); a point (u, v) squares off the middle, z px up
  var isoPt = function (ox, oy, u, v, z) { return [ox + (u - v) * D.iso.TW / 2, oy + (u + v) * D.iso.TH / 2 - (z || 0)]; };
  var isoCanvas = function (W, H) { var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var cx = cv.getContext('2d'); return { cv: cv, cx: cx, img: cx.createImageData(W, H) }; };
  var isoPut = function (c, x, y, col, a) { x = Math.round(x); y = Math.round(y); if (!col || x < 0 || y < 0 || x >= c.cv.width || y >= c.cv.height) return; var o = (y * c.cv.width + x) * 4, p = c.img.data; p[o] = col[0]; p[o + 1] = col[1]; p[o + 2] = col[2]; p[o + 3] = a == null ? 255 : a; };
  var isoLine = function (c, a, b, col, al) { var n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))); for (var i = 0; i <= n; i++) isoPut(c, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, col, al); };
  var isoFill = function (c, pts, colOf) { // (a polygon, filled pixel by pixel: the pixels' own look, no smoothing)
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    for (var y = Math.floor(Math.min.apply(null, ys)); y <= Math.ceil(Math.max.apply(null, ys)); y++) for (var x = Math.floor(Math.min.apply(null, xs)); x <= Math.ceil(Math.max.apply(null, xs)); x++) {
      var px = x + 0.5, py = y + 0.5, inside = false;
      for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) { var pi = pts[i], pj = pts[j]; if ((pi[1] > py) !== (pj[1] > py) && px < (pj[0] - pi[0]) * (py - pi[1]) / (pj[1] - pi[1]) + pi[0]) inside = !inside; }
      if (inside) isoPut(c, x, y, colOf(x, y));
    }
  };
  // a silk-cutters' tent: an A-frame of pale canvas, its ridge along the grid's x, the flap open toward +x
  M.TENT = { h: 26, w: 0.42, ridge: 0.36 }; // (px up to the ridge; half its width and its ridge's half length, in squares)
  M.tentPic = function (h) {
    var W = 64, H = 64, ox = 32, oy = 46, c = isoCanvas(W, H), T0 = M.TENT, cl = D.iso.ramp('bone'), dk = D.iso.ramp('outline')[0], pick = D.iso.noise.rampPick, nz = D.iso.noise.vnoise;
    var P = function (u, v, z) { return isoPt(ox, oy, u, v, z); }, w = T0.w, r = T0.ridge, top = T0.h;
    var shade = function (v0) { return function (x, y) { return pick(cl, Math.max(0.02, Math.min(0.98, v0 + (nz(x * 0.3, y * 0.2, h) - 0.5) * 0.12)), x, y); }; };
    isoFill(c, [P(-w, -w, 0), P(w, -w, 0), P(r, 0, top), P(-r, 0, top)], shade(0.62)); // (the slope away, catching the light from the upper left)
    isoFill(c, [P(w, -w, 0), P(w, w, 0), P(r, 0, top)], shade(0.3));                  // (the end toward +x, in its own shade)
    isoFill(c, [P(w, -0.14, 0), P(w, 0.14, 0), P(w - 0.01, 0, top * 0.55)], function () { return dk; }); // (its flap open, the dark inside)
    isoFill(c, [P(-w, w, 0), P(w, w, 0), P(r, 0, top), P(-r, 0, top)], shade(0.46));    // (the slope toward the eye)
    isoLine(c, P(-r, 0, top), P(r, 0, top), D.iso.ramp('leather')[1]);                 // (the ridge pole)
    isoLine(c, P(r, 0, top), P(r + 0.1, 0, top + 4), D.iso.ramp('leather')[1]); isoLine(c, P(-r, 0, top), P(-r - 0.1, 0, top + 4), D.iso.ramp('leather')[1]);
    c.cx.putImageData(c.img, 0, 0); return { canvas: c.cv, ax: ox, ay: oy };
  };
  // bones, or the old webbing on the floor: a few strokes lying on the square, faint enough to walk over
  M.decalPic = function (kind, h) {
    var W = D.iso.TW, H = D.iso.TH + 2, ox = W / 2, oy = H / 2, c = isoCanvas(W, H), bone = D.iso.ramp('bone'), rnd = function (k) { return D.iso.noise.h2(h, k, 7); };
    var P = function (u, v) { return isoPt(ox, oy, u, v, 0); }, R = function (k) { return (rnd(k) - 0.5) * 0.8; };
    if (kind === 'web') {
      var hub = [R(1) * 0.5, R(2) * 0.5], n = 5 + Math.floor(rnd(3) * 3);
      for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2 + rnd(10 + i) * 0.6, e = [hub[0] + Math.cos(a) * 0.5, hub[1] + Math.sin(a) * 0.5]; isoLine(c, P(hub[0], hub[1]), P(e[0], e[1]), bone[2], 120); }
      [0.18, 0.34].forEach(function (f, j) { for (var i2 = 0; i2 < n; i2++) { var a0 = i2 / n * Math.PI * 2 + rnd(10 + i2) * 0.6, a1 = ((i2 + 1) % n) / n * Math.PI * 2 + rnd(10 + (i2 + 1) % n) * 0.6; isoLine(c, P(hub[0] + Math.cos(a0) * f, hub[1] + Math.sin(a0) * f), P(hub[0] + Math.cos(a1) * f, hub[1] + Math.sin(a1) * f), bone[1], 95 - j * 20); } });
    } else {
      for (var b = 0; b < 2 + Math.floor(rnd(4) * 2); b++) { var c0 = [R(20 + b), R(30 + b)], an = rnd(40 + b) * Math.PI, L2 = 0.12 + rnd(50 + b) * 0.08, b0 = P(c0[0] - Math.cos(an) * L2, c0[1] - Math.sin(an) * L2), b1 = P(c0[0] + Math.cos(an) * L2, c0[1] + Math.sin(an) * L2);
        isoLine(c, b0, b1, bone[1]); [b0, b1].forEach(function (q) { isoPut(c, q[0] - 1, q[1], bone[2]); isoPut(c, q[0] + 1, q[1], bone[2]); isoPut(c, q[0], q[1] - 1, bone[1]); }); }
      if (rnd(60) < 0.5) { var sk = P(R(61), R(62)), hole = D.iso.ramp('stone')[1]; [[0, 0], [1, 0], [-1, 0], [0, -1], [1, -1], [-1, -1]].forEach(function (d) { isoPut(c, sk[0] + d[0], sk[1] + d[1], bone[2]); }); isoPut(c, sk[0] - 1, sk[1] - 1, hole); isoPut(c, sk[0] + 1, sk[1] - 1, hole); }
    }
    c.cx.putImageData(c.img, 0, 0); return { canvas: c.cv, ax: ox, ay: oy };
  };
  // a ladder up the rock behind its square (the deep gallery's two ways up): against the face whose foot is the square's back edge -- the rock to its north (n) or its west (w),
  // the faces the diamonds show -- its foot a little out on the floor, up into the dark to the hole above
  M.LADDER = { up: 78, rung: 8, lean: 0.35, see: 8 }; // (px up the face; between its rungs; how far its foot stands out from the face, of the way to the square's middle; within this many squares of the party, nothing in front of it stands whole)
  M.ladderFace = function (m, s) { var n = m.at(s.x, s.y - 1), w = m.at(s.x - 1, s.y); return n && !n.open ? 'n' : w && !w.open ? 'w' : null; };
  M.ladderPic = function (face) {
    var W = D.iso.TW, H = 128, ox = W / 2, oy = 108, c = isoCanvas(W, H), wood = D.iso.ramp('leather'), dk = D.iso.ramp('outline')[0], Lq = M.LADDER;
    var at = function (t, out, up) { var u = face === 'n' ? t - 0.5 : -0.5, v = face === 'n' ? -0.5 : t - 0.5; return isoPt(ox, oy, u * (1 - out), v * (1 - out), up); }; // (t along the face's foot, out toward the middle, up)
    var rails = [0.3, 0.7].map(function (t) { return [at(t, Lq.lean, 0), at(t, 0, Lq.up)]; }), mix = function (a, b, f) { return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
    var rungs = []; for (var k = Lq.rung; k < Lq.up - 2; k += Lq.rung) rungs.push(k / Lq.up);
    [[dk, 1], [wood[2], 0]].forEach(function (pass) { // (the outline first, a pixel round; then the wood)
      var col = pass[0], o = pass[1], sh = function (p, dx, dy) { return [p[0] + dx, p[1] + dy]; }, offs = o ? [[-1, 0], [1, 0], [0, -1], [0, 1]] : [[0, 0]];
      offs.forEach(function (d) {
        rungs.forEach(function (f) { isoLine(c, sh(mix(rails[0][0], rails[0][1], f), d[0], d[1]), sh(mix(rails[1][0], rails[1][1], f), d[0], d[1]), o ? col : wood[3]); });
        rails.forEach(function (r) { isoLine(c, sh(r[0], d[0], d[1]), sh(r[1], d[0], d[1]), col); });
      });
    });
    c.cx.putImageData(c.img, 0, 0); return { canvas: c.cv, ax: ox, ay: oy };
  };
  // the camp's fire on the diamonds: js/campfire.js's ring, logs and flames, in the sort with the figures, as a camp's fight draws it (CF.fieldFire)
  // (a floor in M.SHEETFIRE draws its fire from the art desk's `campfire` -- ART-113, four frames, the north-up view's own and the Glowseep's fire screen's -- at the diamonds'
  // scale, the code's ring and flames where the atlas is not in: 11-20, Griz, "campfire we have sprite from others?", then "2 - lean" -- Web Gulch's cutters' fire)
  M.SHEETFIRE = { webgulch: true };
  M.sheetFire = function (B, q) {
    var CF = D.campfire, gz = B.map.gz(q[0], q[1]);
    return { depth: q[0] + q[1] + 0.5, gz: gz, sheet: true, draw: function (ctx) {
      var p = D.topview && D.topview.piece ? D.topview.piece('campfire', Math.floor((B.t || 0) / 8) % 4, 'seep') : null;
      if (!p) { if (CF && CF.fieldFire) CF.fieldFire(B, q).draw(ctx); return; }
      var c = D.iso.center(q[0], q[1], gz), s = D.iso.toScreen(c.x, c.y), k = D.iso.TW / ((D.topview && D.topview.TS) || 48), sm = ctx.imageSmoothingEnabled; // (the top view's square as wide as a diamond)
      ctx.imageSmoothingEnabled = false; ctx.drawImage(p.im, p.x, p.y, p.w, p.h, Math.round(s.x - p.ax * k), Math.round(s.y + 2 - p.ay * k), Math.round(p.w * k), Math.round(p.h * k)); ctx.imageSmoothingEnabled = sm;
    } };
  };
  if (D.looks && D.looks.props) { var looksProps0 = D.looks.props; D.looks.props = function (B) { var r = looksProps0.apply(this, arguments), m = B && B.map, sh = M.SHEETFIRE[D.roam && D.roam.def && D.roam.def.key]; return m && m.isoFire && m.isoFire.length && B.roam && D.campfire && D.campfire.fieldFire ? (r || []).concat(m.isoFire.map(function (q) { return sh ? M.sheetFire(B, q) : D.campfire.fieldFire(B, q); })) : r; }; }

  // ---------------------------------------------------------------- the ways: down and up between a place's floors, the dark floors waiting, out to THE WORLD or Silverton
  M.held = function (to) { var n8 = ((DS.DATA.maps[to] || {}).name || to); return ['{y}' + n8 + '{/}.', '{g}The dark floors below come onto the grid with its roam. The party keeps to the floors it has for now.{/}']; };
  // what is always lit on the party (the first game's EV.alight('always'): the Sunshaft Staff, a Continual Flame -- worn, wielded, or in the pack)
  M.alight = function (st) {
    var out = [], lit = function (id) { var it = id && DS.DATA.items[id]; return !!(it && it.light && it.light.when === 'always'); };
    st.party.forEach(function (hh) { Object.keys(hh.equip || {}).forEach(function (s) { if (s !== 'torch' && lit(hh.equip[s])) out.push({ id: hh.equip[s], h: hh, slot: s }); }); });
    st.inv.forEach(function (s) { if (s.n > 0 && lit(s.id)) out.push({ id: s.id, h: null }); });
    st.party.forEach(function (hh) { var cf = hh.conds && hh.conds.continualFlame; if (!cf || typeof cf !== 'string' || !DS.DATA.items[cf]) return; var sl = Object.keys(hh.equip || {}).filter(function (s) { return hh.equip[s] === cf; })[0]; if (sl) out.push({ id: cf, h: hh, slot: sl }); else if (D.counter.count(st, cf)) out.push({ id: cf, h: null }); });
    return out;
  };
  M.warp = function* (B, wp) {
    var key = M.KEY8[wp.to];
    if (!key) { B.card(D.roam.wrap(M.held(wp.to)), 320); D.sfx('popup'); yield 20; return; }
    if (key === 'galleries_g2' && D.roam.def.key === 'galleries') { // (Ottilie at the mouth: nothing always lit goes into the roost -- the first game's S.roostDoor -- and nothing burning, M.burning)
      var st = D.counter.state(B), lit = M.alight(st), burn = M.burning(B);
      if (lit.length || burn.length) { var ok = yield* M.talk(B, 'ottilie', function (sc) { return M.roostDoor(sc, B, lit, burn); }); if (!ok) { M.stepBack(B); return; } }
    }
    if (wp.slide) { B.roam.flags.slideFound = 1; yield* M.go(B, key, [wp.tx, wp.ty], M.FACE[wp.dir] || null, null, { title: M.SLIDE.title, lines: [].concat(L('g.slide')) }); return; } // (the slide found, and said on the floor it lands on: M.SLIDE)
    yield* M.go(B, key, [wp.tx, wp.ty], M.FACE[wp.dir] || null);
  };
  // the token a step back off a way it did not take
  M.stepBack = function (B) { var R0 = B.roam, t = R0.token, f = R0.fw; if (D.grid.canStand(t, t.x - f[0], t.y - f[1])) { t.x -= f[0]; t.y -= f[1]; t.tween = null; R0.path = null; D.grid.setup(B.map, B.units); B.focus(t); } };
  // to another of these floors: the house's party handed into the save and walked on (js/house.js H.fromFloor, as a town's door is); the test door's four carry the floor's flags
  // (fall: { title, lines } -- a way down not walked, a pit's or the slide's: no stair's card on the floor left, and on the floor below a pop-up says it, OK'd to finish it, before
  // the floor's own hello -- 10-29, Griz's NOTES from the deep gallery: "pop-up on level where you fall through with fall through text, ok'd to finish fall through")
  M.go = function* (B, key, at, face, lines, fall, o) { // (o.quiet: no place card and no stair's sound -- a scene's own cut between two floors, the wagon night's window to its yard: js/inn.js, 11-18)
    var R = D.roam, H = D.house, q = '?roam=' + key + '&at=' + at[0] + ',' + at[1] + (face ? '&face=' + face[0] + ',' + face[1] : '') + (!(R.house() && H && H.playing) && B.roam && B.roam.hour != null ? '&hour=' + B.roam.hour : ''), F = M.FLOORS[key] || M.ROAMS[key]; // (&hour: a test door's hour carried to the next floor, as M.cross carries it and THE WORLD's clock is in a game -- 11-04, the inn's night walk to the gulch)
    if (fall) { D.sfx('miss'); yield 20; } else if (o && o.quiet) yield 1; else { B.card(['{y}' + F.place + '{/} -- ' + F.sub + '.'], 60); D.sfx('stairs'); yield 20; }
    var back = M.giveBack(B, key), nb;
    // (into the Wet: the first game's way it faces, by name -- the Wet's grid is turned, and js/roam.js R.setup reads the 8-bit's compass off it)
    var dir8 = M.ROAMS[key] && face ? Object.keys(M.FACE).filter(function (k) { return M.FACE[k][0] === face[0] && M.FACE[k][1] === face[1]; })[0] || null : null;
    // (a lantern or the Ledger-Lamp in a hand goes down in that hand, its hood as it was -- 10-28 night, his "if they have a hooded lantern and the hood not down, ottilie will
    // interact and the hood will end up lowered, then he'll let them by": the hand-back counts it into the pack, js/roam.js R.handMsg, and the next floor takes it up again)
    var hands = R.house() && H && H.playing ? B.roam.members.filter(function (u) { return u.src && u.torch && u.torch.lit !== false && D.light.kindOf(u.torch) === 'lantern' && u.hp > 0; }).map(function (u) { return { id: u.src.key || u.src.id, torch: JSON.parse(JSON.stringify(u.torch)) }; }) : [];
    if (R.house() && H && H.playing) {
      H.fromFloor(B); M.off(B);
      if (F.save) H.cur.at = { town: F.door, gate: null, sq: null, dir: null };
      nb = R.make(q, { save: H.living(H.cur), opts: dir8 ? { at8: at.slice(), dir: dir8 } : { at8: at.slice() }, house: true });
    } else nb = M.testMake(B, key, q);
    var say = (lines || []).concat(back), en = nb.enter;
    nb.enter = function () {
      en.apply(this, arguments);
      var self = this, roostL = [];
      hands.forEach(function (c) {
        var u = self.roam.members.filter(function (m) { return m.src && (m.src.key || m.src.id) === c.id; })[0], id = c.torch.item || 'lantern', s = (self.inv || []).filter(function (x) { return x.id === id && x.n > 0; })[0];
        if (!u || u.torch || !s) return; s.n--; u.torch = c.torch; D.light.regrip(u);
      });
      if (hands.length && R.def.roost) roostL = R.roostLights(this).slice(1); // (under the roost, a hood still up goes down: R.roostLights)
      if (say.length || roostL.length) this.card(R.wrap(say.concat(roostL)), 300); // (said as the floor comes up -- it may bake first: core.js D.push)
      if (fall) { var self2 = this, co0 = this.co; this.co = (function* () { yield* M.fallPop(self2, fall); yield* co0; })(); } // (the fall's pop-up first, then the floor's own: M.go)
    };
    D.push(nb);
    return nb;
  };
  M.fallPop = function* (B, fall) {
    var R0 = B.roam; yield 30; // (the floor in sight under it first)
    D.sfx('popup');
    yield { prompt: { who: R0.token, title: fall.title, lines: D.roam.wrap(fall.lines), opts: [{ label: 'OK', value: 0 }] } };
  };
  M.off = function (B) { while (D.scenes.length && D.top() !== B) D.pop(); if (D.top() === B) D.pop(); if (B && B.roam) B.roam.groups = []; }; // (the floor and anything over it; what was coming stays behind -- the old floor's script runs on to its next yield, and one that had caught up began its fight over the new floor, with nobody able to walk after: 12-23)
  // the test door's next floor (no house): a fresh four, the floor's flags carried over whole (js/roam.js R.flags0) and the floor laid again by them, its pack and purse with it
  M.testMake = function (B, key, q) {
    var R = D.roam, fl = JSON.parse(JSON.stringify(B.roam.flags || {})), inv = JSON.parse(JSON.stringify(B.inv || [])), sp = B.roam.silver || 0, watch = /[?&]watch\b/.test(R.q || '') ? '&watch' : '';
    // (its guests with them, as they walk -- hurt, and a Light still on one: the next floor's setup takes them into the token, M.carry; the house's ride in its save)
    M.carry = B.roam.members.filter(function (u) { return u.src && u.src.guest; }).map(function (u) { var h = JSON.parse(JSON.stringify(u.src)); h.hp = Math.max(0, Math.min(h.maxhp, u.hp)); h.ko = h.hp <= 0; h.conds = Object.assign({}, h.conds || {}, R.lasting(u.conds)); if (!(u.conds && u.conds.light)) delete h.conds.light; return h; });
    // THE FOUR CARRIED WHOLE (11-16, the bug seat; Griz: "losing gear between iso and regular roams is broken" -- the desk's 10-30 probe: only on a TEST door, this one, which
    // built a fresh four at the address's level on every floor while the house's floors carry the sheets in the save): each of the four as it stands -- its sheet (level, gear
    // worn and held, spells, feats), its hit points and slots now, what lasts of its conditions -- laid on the next floor's four by name, then their gear read again (R.regear)
    var four = B.roam.members.filter(function (u) { return u.src && !u.src.guest; }).map(function (u) { var h = JSON.parse(JSON.stringify(u.src)); h.hp = Math.max(0, Math.min(u.maxhp, u.hp)); h.slots = (u.slots || []).slice(); h.conds = Object.assign({}, h.conds || {}, R.lasting(u.conds)); if (!(u.conds && u.conds.light)) delete h.conds.light; return h; });
    M.off(B);
    var nb = R.make(q + watch), en = nb.enter; R.flags0 = fl;
    if (M.FLOORS[key]) R.def = M.floor(key, q + watch, fl);
    var a8 = M.ROAMS[key] ? /[?&]at=(\d+),(\d+)/.exec(q) : null;
    if (key === 'wet') R.def = R.wholeWet(fl); // (the Wet laid by the flags it is walked into with: the drained stair's tiles)
    nb.enter = function () {
      en.apply(this, arguments); this.inv = inv; this.roam.silver = sp;
      var self = this, carried = 0;
      this.roam.members.forEach(function (u) { if (!u.src || u.src.guest) return; var id = u.src.key || u.src.id, sh = four.filter(function (h) { return (h.key || h.id) === id; })[0]; if (!sh) return; if (sh.equip) u.src.equip = JSON.parse(JSON.stringify(sh.equip)); R.resheet(self, u, sh); carried++; });
      if (carried) R.regear(this);
      if (a8) { var t = this.roam.token, e8 = R.def.from8(+a8[1], +a8[2]); if (D.grid.canStand(t, e8[0], e8[1])) { t.x = e8[0]; t.y = e8[1]; D.grid.setup(this.map, this.units); this.focus(t); } } // (on the first game's square the stair sets them down on, as the house's floor is: R.setup's at8)
    };
    return nb;
  };
  // what Ottilie kept at the mouth, back in the pack as the party comes out of the roost (the first game's S['enter:galleries_g1'])
  M.giveBack = function (B, key) {
    var f = B.roam.flags, held = f.ottilieHolds; if (key !== 'galleries' || !held || !held.length) return [];
    var st = D.counter.state(B); held.forEach(function (id) { D.counter.give(st, id, 1); }); delete f.ottilieHolds; D.sfx('confirm');
    return [D.counter.L('g1.ottilieLightBack', { item: held.map(function (id) { return DS.DATA.items[id].name; }).join(', ') })];
  };
  // the Warrens' camp and Silverton, by the feed track (in the house: the floor's party into the save, the next floor from THE WORLD's scene as a door's is)
  M.cross = function* (B, toKey, gate, at, lines) {
    var R = D.roam, H = D.house, W = D.world, nb;
    B.card(R.wrap(lines), 90); D.sfx('popup'); yield 40;
    if (R.house() && H && H.playing) {
      H.fromFloor(B); while (D.scenes.length && D.top() !== W.scene) D.pop();
      H.toTown(toKey, gate, at || null, null); return;
    }
    nb = M.testMake(B, (W.DOORS[toKey] || {}).roam, '?roam=' + (W.DOORS[toKey] || {}).roam + '&gate=' + gate + (at ? '&at=' + at[0] + ',' + at[1] : '') + '&hour=' + M.hourNow(R.q, B)); D.push(nb); // (&hour: a test door's hour carried over, as THE WORLD's is in a game -- THE SKY OVER THE MOUTHS)
  };
  M.LINES = { // (the seat's, the realm's way there: invented.json toplevels-feed-track)
    toCamp: ['{y}The feed track{/}, out past the east gate and over the bridge: the Crawler Warrens\' mouth camp.'],
    toTown: ['{y}The feed track{/}, back over the bridge to Silverton\'s east side.']
  };

  // ---------------------------------------------------------------- the scenes: the first game's (js/events.js) on the counter screen, its words (content/text.json)
  var L = function (k, o) { return D.counter.L(k, o); };
  M.talk = function* (B, id, script, name, pic) { // (pic: a picture in the portrait's place -- js/counter.js o.pic)
    var C = D.counter, N = (DS.DATA.npcs || {})[id] || {}, done = null;
    if (D.house && D.house.trail) D.house.trail('talk', id); // (the trail his NOTES carry, as a counter's talk writes it -- 10-31, his Sabeth question: the mines' talks left none)
    var sc = new C.Counter(B, { id: id, name: name || N.name || id, place: D.roam.def.name, what: D.roam.def.sub, pic: pic || null, script: function (s) { return (function* () { done = yield* (script || M.SCENES[id])(s, B); })(); } });
    D.push(sc); while (!sc.done) yield 1;
    if (sc.regear && D.roam.regear) D.roam.regear(B);
    var later = (B.roam && B.roam.later) || []; if (B.roam) B.roam.later = []; later.forEach(function (fn) { fn(); }); // (what a scene changed on the floor -- a guest in or out, the people stood again -- once its screen is shut: M.later)
    return done;
  };
  M.later = function (B, fn) { if (B.roam) (B.roam.later = B.roam.later || []).push(fn); };
  // a screen's own TELL ME ABOUT IT (js/hours.js H16.TELL_RULE: it answers what that screen left out): the words of text key `k` on what a scene yields, sc.say's or sc.ask's
  M.tell = function (w, k) { var t = k ? [].concat(L(k)).filter(Boolean) : []; if (w && t.length) w.tell = t; return w; };
  // a talk entry of theirs (the first game's EV.dialog: the first whose condition holds, with its doing), as lines
  M.words = function (B, id) { return D.counter.words(B, id); };
  var kills = function (B, k) { return ((B.roam && B.roam.kills) || {})[k] || 0; };
  M.fiveOpen = function (f) { return !!(f.heardWarrens || f.heardPete || f.heardFive) && !f.fiveDone; }; // (The Missing Five in the JOURNAL: js/hours.js its `show`)
  M.SCENES = {
    // Skarn, the Warrener (js/events.js S.skarn): the first word and what the party says to him; paid out after Pete's five. The second game's (10-29, the story window, RULED
    // on Griz's "Leans stand", his note: "the speak to him as a man or a slave should be lines the player chooses (rather than conversational stance presented) or absent, asking
    // about the mission if you carry it, asking about work other than milking if you don't as how to get to the gates being unlocked"): a line the player picks -- the five if
    // the JOURNAL has them, work past the pens if not, either one his gate -- and the module's slave stance kept as one rude line (WarrensModule/crawler-warrens-DM.md §4: as a
    // slave, and you meet the Champion). Work past the pens is the five, so it opens them (fiveBy: who told it -- js/hours.js the Missing Five's words). The words js/hours.js H16.TEXT
    skarn: function* (sc, B) {
      var st = sc.st, f = st.flags;
      // (paid, or not: TELL ME ABOUT IT on his words and on the "+60 silver" says the two purses and what the herd is -- 11-05, Tuesday 7, his "really wish 'tell me more'
      // worked on whatever the heck Skarn just said - what's the official quest reward, why are we splitting payout?"; js/hours.js H16.TELL_RULE)
      if (f.fiveDone && !f.skarnPaid) { f.skarnPaid = 1; var tk = f.stockDead ? 'w16.skarnTellDead' : 'w16.skarnTellPaid'; yield M.tell(sc.say(L(f.stockDead ? 'w.skarnAfterDead' : 'w.skarnAfter')), tk); if (!f.stockDead) { st.silver(60); D.sfx('coin'); yield M.tell(sc.say(L('g.foundSilver', { n: 60 })), tk); } return; }
      if (!f.skarnOk) {
        var carry = M.fiveOpen(f);
        yield sc.say(L('w.skarnFirst'));
        var a = yield sc.ask(L('w16.skarnSay'), [L(carry ? 'w16.skarnAskFive' : 'w16.skarnAskWork'), L('w16.skarnRude')]);
        if (a === 1) { yield sc.say(L('w.skarnChampion')); return; }
        f.skarnOk = 1; if (!carry) { f.heardFive = 1; f.fiveBy = 'skarn'; }
        yield M.tell(sc.say(L(carry ? 'w16.skarnFive' : 'w16.skarnWork')), 'w16.skarnTellJob'); return; // (the job and its pay: TELL ME ABOUT IT, the two purses and the herd before he has named it -- the lane's section 15 item 3)
      }
      yield sc.say(L('w.skarnAgain'));
    },
    // Edric Pellam at the tally-house (S.edric): the book that counts the party in -- and Pete's five, brought home. The second game's (10-29, RULED on Griz's "Leans stand", his
    // notes "there's no real taking of the missing 5 quest - you talk to him about milking crawlers and it mysteriously shows up in your journal ... should get from warrens pete,
    // or with dialogue from Edric. Both should point to ask Skarn step" and "post quest edric text"): the first booking tells the five in his own words and opens them if Pete
    // hasn't (fiveBy), pointing at Skarn; after the five are home, the book balances -- and Skarn's office box, while it hasn't paid
    edric: function* (sc, B) {
      var st = sc.st, f = st.flags, C = D.counter; f.tallyMet = 1;
      if (C.count(st, 'fivetokens') > 0) {
        C.take(st, 'fivetokens', 1); f.fiveDone = 1;
        yield sc.say(L('w.edricFive')); st.silver(50); D.sfx('coin'); yield sc.say(L('g.foundSilver', { n: 50 }));
        yield sc.say(L('w.edricPage')); C.give(st, 'sheet_grease', 1); D.sfx('chest'); yield sc.say(L('g.got', { item: DS.DATA.items.sheet_grease.name }));
        // THE ROPE OF CLIMBING, the five's reward (RULED 2026-11-16, Griz: "Reward for the 5 in the Keeper's Stairs is good placement for the rope"): the crew's own rope off the board, in Edric's
        // words (the seat's draft, js/hours.js w16.edricRope; invented.json five-rope-1116)
        yield sc.say(L('w16.edricRope')); C.give(st, 'ropeclimbing', 1); D.sfx('chest'); yield sc.say(L('g.got', { item: DS.DATA.items.ropeclimbing.name }));
        yield sc.say(C.renown(st, 1, 'renown.five')); return;
      }
      if (f.fiveDone) { yield sc.say([].concat(L('w16.edricAfter'), !f.skarnPaid && !f.stockDead ? L('w16.edricOffice') : [])); return; }
      if (!f.fiveKnown) {
        if (!M.fiveOpen(f)) { f.heardFive = 1; f.fiveBy = 'edric'; }
        f.fiveKnown = 1; yield sc.say([].concat(L('w.edricFirst'), L('w16.edricFive'), f.skarnOk ? [] : L('w16.edricSkarn'))); return;
      }
      yield sc.say([].concat(L('w.edricAgain'), f.skarnOk ? [] : L('w16.edricSkarn')));
    },
    // Old Hob by the kitchen (js/deep.js S.hobHeir): Asmund's heir asked after, his hint; else his own words
    hobCamp: function* (sc, B) { var f = sc.st.flags; if (f.heirAsked && !f.heirHint) { f.heirHint = 1; yield sc.say(L('deep.heirHob')); return; } yield sc.say(M.words(B, 'hobCamp')); },
    // the line at the bridge, after the stock (S.dunmoreLine)
    dunmoreLine: function* (sc) { yield sc.say(L('w.lineHolds')); },
    // Sabeth Pollard (S.sabeth): the cull, the one law, paid by the head -- the bats and darkmantles of the dens (the first game's kill tally by its floor)
    sabeth: function* (sc, B) {
      var st = sc.st, f = st.flags;
      if (f.roostBroken) { yield sc.say(L('g1.sabethFired')); return; }
      // the cloaker dead, said once before her work (11-05, Tuesday 12 (b), Griz: "post cloaker death and reward conversations"): no head of hers, Hessle's board pays it
      if (M.cloakerDead(B) && !f.sabethCloaker) { f.sabethCloaker = 1; yield sc.say(L(f.cloakerDone ? 'g1.sabethCloakerPaid' : 'g1.sabethCloaker')); }
      if (!f.cullHired) {
        yield sc.say(L('g1.sabethHire'));
        var a = yield sc.ask(L('g1.sabethAsk'), ['TAKE THE WORK', 'NOT NOW']);
        if (a === 0) { f.cullHired = 1; f.paidBats = kills(B, 'g3:giantbat'); f.paidMantles = kills(B, 'g3:darkmantle'); yield sc.say(L('g1.sabethLaw')); }
        return;
      }
      var bats = kills(B, 'g3:giantbat') - (f.paidBats || 0), mantles = kills(B, 'g3:darkmantle') - (f.paidMantles || 0);
      if (bats > 0 || mantles > 0) { var pay = bats * 3 + mantles * 10; f.paidBats = (f.paidBats || 0) + bats; f.paidMantles = (f.paidMantles || 0) + mantles; st.silver(pay); D.sfx('coin'); yield sc.say(L('g1.sabethPay', { b: bats, m: mantles, n: pay })); }
      else yield sc.say(L('g1.sabethNothing'));
    },
    // Ottilie Skerrow, the house's final word (S.ottilie). After the cloaker (11-05, Tuesday 12 (b)): the kill, and the boy brought back up if he went down; her law's TELL ME
    // ABOUT IT on her first word (Tuesday 12 (d): what the roost, the mark and her final word are)
    ottilie: function* (sc, B) {
      var f = sc.st.flags;
      if (f.roostBroken) { yield sc.say(L('g1.ottilieCold')); return; }
      if (M.cloakerDead(B)) { yield sc.say(L(f.daceDone ? 'g1.ottilieCloakerDace' : 'g1.ottilieCloaker')); return; }
      yield f.rescued ? sc.say(L('g1.ottilieRespect')) : M.tell(sc.say(L('g1.ottilie')), 'g1.ottilieTell');
    },
    // Old Wynn Pollard (S.wynn): the way to send Dace home before the deep gallery (RULED 10-01c, Griz: "Let the party talk to the Grandad to back out of the escort, telling the
    // kid maybe they'll take him down later") -- his own words otherwise
    // After the cloaker (11-05, Tuesday 12 (b)): the kill, and the boy brought back; TELL ME ABOUT IT on the ask (what each answer does) and on his words (who he is: Tuesday 12 (d))
    wynn: function* (sc, B) {
      var f = sc.st.flags;
      if (M.hasGuest(B, 'dace') && !f.daceDone) {
        var a = yield M.tell(sc.ask(L('wynn.ask'), ['SEND HIM HOME', 'HE COMES']), 'wynn.tellAsk');
        if (a === 0) { M.later(B, function () { M.daceHome(B, true); }); yield sc.say(L('wynn.home')); } else yield sc.say(L('wynn.keep'));
        return;
      }
      if (M.cloakerDead(B)) { yield sc.say(L(f.daceDone ? 'wynn.cloakerDace' : 'wynn.cloaker')); return; }
      yield M.tell(sc.say(M.words(B, 'wynn')), 'wynn.tell');
    },
    // Corwen Dace (S.dace), who always tries to talk people into taking him into the deep gallery (CANON 09-22): taken, he walks with the party as its guest, inside the party
    // token with the heroes (RULED 10-28, Griz: "put the guests in the party token (not follow behind)"), till the cloaker is dead -- and if he falls it is over (RULED 10-01c,
    // Griz: "game over if the kid falls, cloaker focuses on kid if they bring him to that fight"). Taken after the kill, the walk down is his thanks: the cloak or the page
    // (11-05, Tuesday 12 (a), Griz: "post cloaker death and reward conversations": back by the beam after the kill he speaks of it -- keyed on the kill itself, M.daceAfter, not
    // on Hessle's pay, so no more pre-quest pitch; (d) TELL ME ABOUT IT on his ask, what TAKE HIM means and what "worth the climb" is)
    dace: function* (sc, B) {
      var st = sc.st, f = st.flags; f.daceLight = 1;
      if (f.daceDone || M.hasGuest(B, 'dace')) { yield sc.say(M.daceAfter(B) || M.words(B, 'dace')); return; }
      var after = M.cloakerDead(B);
      if (!after) yield sc.say(M.words(B, 'dace'));
      var a = yield M.tell(sc.ask(L(after ? 'dace.askAfter' : 'dace.ask'), ['TAKE HIM', 'NOT TODAY']), after ? 'dace.tellAfter' : 'dace.tellAsk');
      if (a !== 0) { yield sc.say(L('dace.notToday')); return; }
      f.daceWith = 1; if (after) f.daceAfter = 1;
      M.later(B, function () { M.guestIn(B, 'dace'); D.mines.relay(B, null, true); }); // (into the token, and his figure off the floor by the beam: after the screen closes)
      yield sc.say([M.LINES.daceJoin, [].concat(L('dace.join'))[1]]); // (the first game's second line; its first lights his dagger at the mouth -- under the roost that is the roof down, M.daceLight)
    }
  };
  M.LINES.daceJoin = 'Corwen Dace takes up his dagger and his year-old book. "No light on it till we\'re past the roost. I know the law better than you do."'; // (invented.json deepgallery-dace-words; his dagger, the kit's, since 11-05 -- Tuesday 9, RULED 10-31, Griz: "words")
  // Ottilie at the mouth, a light that is always lit on the party (S.roostDoor): left with her, or the party turns back -- and since 10-28 night every light burning on the party
  // (M.burning), put out or the party turns back (Griz: "Ottille stops light violations at the entrance, the party has to cast it inside after to shame fail"). True when it goes in
  M.LINES.ottilieSpell = '{name}. I can see that light on you from my stool. Let it go before you go in -- it would spook the roost.'; // (invented.json ottilie-mouth-lights)
  M.LINES.ottilieTorch = '{name}. Put that torch out. Nobody carries fire under the roost.';
  M.LINES.ottiliePutOut = 'Put it out, or turn around.';
  M.LINES.ottilieDark = 'Dark, then. Go on -- and do not touch the roost.';
  M.LINES.ottilieHood = '{name}. That lantern -- hood it down. Low and dim, or the roost wakes.'; // (10-28 night: his "ottilie will interact and the hood will end up lowered, then he'll let them by")
  M.LINES.ottilieHooded = 'Low like that. Go on.';
  M.roostDoor = function* (sc, B, all, burn) {
    var st = sc.st, f = st.flags; burn = burn || [];
    var names = function (xs) { return xs.map(function (b) { return b.u.name; }).filter(function (n, i, a) { return a.indexOf(n) === i; }).join(', '); };
    var spells = burn.filter(function (b) { return b.spell; }), torches = burn.filter(function (b) { return b.torch; }), hoods = burn.filter(function (b) { return b.hood; });
    var lower = function () { hoods.forEach(function (b) { if (b.u.torch) b.u.torch.hood = true; }); };
    if (!all.length && !spells.length && !torches.length) { yield sc.say(M.LINES.ottilieHood.replace('{name}', names(hoods))); lower(); D.sfx('confirm'); yield sc.say(M.LINES.ottilieHooded); return true; } // (a hood up, nothing else: the hood comes down, and by)
    if (hoods.length) yield sc.say(M.LINES.ottilieHood.replace('{name}', names(hoods)));
    if (all.length) { var x = all[0], it = DS.DATA.items[x.id]; yield sc.say(L(x.h ? 'g1.ottilieLightWield' : 'g1.ottilieLightCarry', { item: it.name, name: x.h ? x.h.name : (st.party[0] || {}).name })); }
    if (spells.length) yield sc.say(M.LINES.ottilieSpell.replace('{name}', names(spells)));
    if (torches.length) yield sc.say(M.LINES.ottilieTorch.replace('{name}', names(torches)));
    if ((yield sc.ask(all.length ? L('g1.ottilieLightAsk') : M.LINES.ottiliePutOut, [all.length ? 'LEAVE IT WITH HER' : 'PUT IT OUT', 'TURN BACK'])) !== 0) return false;
    var held = f.ottilieHolds = f.ottilieHolds || [];
    all.forEach(function (y) { if (y.h) { y.h.equip[y.slot] = null; sc.regear = true; } else D.counter.take(st, y.id, 1); held.push(y.id); });
    lower();
    burn.forEach(function (b) { var u = b.u; if (b.spell) { if (u.conds) delete u.conds[b.spell]; if (u.src && u.src.conds) delete u.src.conds[b.spell]; } if (b.torch) { delete u.torch; D.light.regrip(u); } }); // (a spell let go; a torch put out, spent -- the floor's own put-out, js/roam.js R.menuAct light-off)
    D.sfx('confirm'); yield sc.say(all.length ? L('g1.ottilieLightKept') : M.LINES.ottilieDark);
    return true;
  };
  // what burns bright on the party at the mouth: a Light or a Daylight on someone, a torch lit in a hand (a lantern is lawful hood down under the roost, RULED 09-29: hooded at
  // the roost's door, js/roam.js R.roostLights)
  M.burning = function (B) {
    var out = [];
    B.roam.members.forEach(function (u) {
      ['light', 'daylight'].forEach(function (k) { if ((u.conds && u.conds[k]) || (u.src && u.src.conds && u.src.conds[k])) out.push({ u: u, spell: k }); });
      if (u.torch && u.torch.lit !== false && D.light.kindOf(u.torch) !== 'lantern') out.push({ u: u, torch: true });
      else if (u.torch && u.torch.lit !== false && !u.torch.hood) out.push({ u: u, hood: true }); // (a lantern or the Ledger-Lamp with its hood up: Ottilie has it lowered, 10-28 night)
    });
    return out;
  };
  // the floor's own squares (the first game's triggers): the pens' shifts, Skarn's gate, the dens' pits, their bad air, the rescue
  M.trigger = function* (B, trig, at) {
    if (trig.script === 'victim') { yield* M.victim(B, trig, at); return; } // (the cloaker's victim and the Goggles of Night, 11-16: M.victim)
    if (trig.script === 'pen') { yield* M.penShift(B, trig.arg); return; }
    if (trig.script === 'skarnGate') { yield* M.skarnGate(B); return; }
    if (trig.script === 'pit') { yield* M.pit(B); return; }
    if (trig.script === 'cloaker') { yield* M.cloaker(B, trig, at); return; }
    if (trig.script === 'daceDeep') { yield* M.daceDeep(B); return; }
    if (trig.script === 'daceShaft') { yield* M.daceShaft(B); return; }
    if (trig.script === 'badAir') { yield* M.badAir(B); return; }
    if (trig.script === 'rescue') { yield* M.rescue(B, trig, at); return; }
    if (trig.script === 'seepFire') { yield* M.seepFire(B); return; }
    // (a scene the floor has not got says nothing -- not "the first game's scene (x) -- not on the grid yet." (11-16, Griz: "the is to come lines is either removed or built, not reworded" -- removed, the words-and-boxes seat))
  };
  // a shift at the pens (S.pen): on the counter screen Edric's book first, the ask, who milks, the draught (M.penAsk); then the shift itself, THE CRADLE (deep16/js/cradle.js,
  // the grid's own scene with the first game's rules -- the lanes desk's ruling 10-22 on his "Crawler game needs rebuilt for this engine"; js/roam.js R.shiftPlay); then the pay at
  // the board on the counter, and Old Hob after the first shift (M.penPay). With no scene (a bench's D.cradle.STRAIGHT), the first game's own table rule, rolled straight
  // (M.shiftRoll): six draws, each a d20 and the milker's Animal Handling or Nature against 12, a 6 or less a CON save at 13 (the draught: the better of two) or the shift ends touched
  // (the pens' screen: the cradle in the portrait's place -- js/cradle.js CR.pic; Old Hob on his own face for his line, the plain shape till the art desk's ART-123 brings
  // pt_oldhob. 10-29, RULED on Griz's "Leans stand", his note: "there should be an image of a cradled crawler in the portrait slot - old hob when his line is presented")
  M.HOB_SHEET = 'pt_oldhob';
  M.penShift = function* (B, n) {
    var nm = 'The pens, mouth ' + n, pic = D.cradle && D.cradle.pic, job = yield* M.talk(B, 'pen' + n, function (sc) { return M.penAsk(sc, B, n); }, nm, pic);
    if (!job) return;
    var shiftT = true; // (RULED 11-15, Griz on the quest walk's find that a shift took no time: "great way to do something other than WAIT, A+. make them 40 minutes each" -- M.SHIFT_HOURS on the clock once it is paid, below)
    var r = D.cradle && !D.cradle.STRAIGHT ? yield* D.roam.shiftPlay(B, job) : M.shiftRoll(job);
    yield* M.talk(B, 'pen' + n, function (sc) { return M.penPay(sc, B, job, r); }, nm, pic);
    if (shiftT) { var loS = M.clockOn(B, M.SHIFT_HOURS), lnS = M.lightNow ? M.lightNow(B) : null; if (lnS) loS = [lnS].concat(loS); if (loS.length) { B.card(D.roam.wrap(loS), 240); yield 10; } }
  };
  M.SHIFT_HOURS = 40 / 60; // (a shift at the pens, on the clock: RULED 11-15, his "make them 40 minutes each")
  M.penAsk = function* (sc, B, n) {
    var st = sc.st, f = st.flags, C = D.counter, Rr = DS.R;
    if (!f.tallyMet) { // (11-15, his playthrough NOTES at the mouth camp: "can't milk the crawlers should pin the mission if it's in your journal"; then, ruled: "the cradle telling me to check in ... we could just have that interaction with the cradle throw up its own arrow on the guy (that disappears if they leave the scene) rather than mess with journal pinning" -- the refusal puts a gold arrow over Edric on this floor, the JOURNAL's pin untouched: js/hours.js H16.penArrow)
      yield sc.say(L('w.penNoBook')); if (B) B.penArrow = { key: D.roam.def && D.roam.def.key, npc: 'edric' }; return null;
    }
    if ((yield sc.ask(L('w.penAsk'), ['WORK A SHIFT', 'LEAVE'])) !== 0) return null;
    var up = st.party.filter(function (hh) { return !hh.dead && !hh.ko && hh.hp > 0; }); if (!up.length) return null;
    var hh = up.length === 1 ? up[0] : up[yield sc.ask('WHO MILKS?', up.map(function (z) { return z.name; }))]; if (!hh) return null;
    var draught = C.count(st, 'draught') > 0; if (draught) C.take(st, 'draught', 1);
    var ah = Rr.skill(hh, 'Animal Handling', 'wis'), na = Rr.skill(hh, 'Nature', 'int');
    var job = { n: n, hero: hh, skill: Math.max(ah, na), skillName: na > ah ? 'Nature' : 'Animal Handling', draught: draught, deep: false, mouth: +n || 2, shifts: f.shifts || 0 };
    // the party's first shift at the pens: Old Hob comes over on his own face and talks it through, in the cradle beside the milker (11-06, the hobshift seat, Griz to the lanes
    // desk: "I'd like to make hobbs actually talk the player through their first crawler milking ... rather than him saying the same promises line about the runes"): his
    // words here the poles and the settle (the first game's how-to, its text key penHow, retired into his mouth), his coaching js/cradle.js CR.COACH; a deep shift first doesn't count
    if (!f.shifts) { sc.o.pic = null; sc.sheet = M.HOB_SHEET; sc.o.name = 'Old Hob'; yield sc.say(L('w.hob.comes'), 'welcoming'); job.coach = 'hob'; }
    return job;
  };
  M.shiftRoll = function (job) {
    var hh = job.hero, Rr = DS.R, r = { got: 0, touched: false };
    for (var i = 0; i < 6 && !r.touched; i++) {
      var roll = M.d20() + job.skill;
      if (roll >= 12) r.got++;
      else if (roll <= 6) { var sv = M.d20() + Rr.saveBonus(hh, 'con'); if (job.draught) sv = Math.max(sv, M.d20() + Rr.saveBonus(hh, 'con')); if (sv < 13) r.touched = true; }
    }
    return r;
  };
  M.penPay = function* (sc, B, job, r) {
    var st = sc.st, f = st.flags, got = r.got || 0, lines = [];
    if (r.touched) lines.push(L('w.touched', { name: job.hero.name }));
    if (got) { st.silver(got); D.sfx('coin'); }
    f.shifts = (f.shifts || 0) + 1; lines.push(L('w.shiftPaid', { n: got }));
    yield sc.say(lines);
    // the first shift's end: Old Hob's word on the water (11-06, RULED, Griz to the lanes desk: "Let's give old hob something like "there's something in that water, don't let
    // it drown you too" at the end of the shift") in the old hobAtCradle line's place; the doors line is his on the surface now, by the kitchen (content/npcs.json hobCamp, where
    // heard:r-promised is set). The five already up out of that water: his word knows it
    if (f.shifts === 1) { f.hobMet = 1; sc.o.pic = null; sc.sheet = M.HOB_SHEET; sc.o.name = 'Old Hob'; yield sc.say(L(f.fiveRecovered || f.keeperDone ? 'w.hob.waterAfter' : 'w.hob.water'), 'concerned'); }
  };
  M.d20 = function () { return D.d(20); }; // (the shift's die: the bench pins it)
  // Skarn's gate in the stalls (S.skarnGate): shut till Skarn has taken the party on; then it swings back and stays open -- the floor laid again with it open
  M.skarnGate = function* (B) {
    var R = D.roam, f = B.roam.flags;
    if (!f.skarnOk) { B.card(R.wrap(['{y}Skarn{/}'].concat(L('w.gateShut'))), 300); D.sfx('popup'); yield 20; return; }
    D.sfx('door'); f.skarnGateOpen = 1;
    M.relay(B);
    D.sfx('confirm'); B.card(R.wrap([].concat(L('w.gateOpens'))), 260); yield 20;
  };
  // the floor laid again from its flags where the party stands (a flag tile changed): its map swapped as a room's is (js/town.js T.goOut), its people and chests kept
  // (restand: the people stood again where the floor now has them -- the Glowseep's crew, day or night -- with its lights; and the dark as the floor now is)
  M.relay = function (B, hour, restand) {
    var R = D.roam, old = R.def, def = M.floor(old.key, R.q, B.roam.flags, hour != null ? hour : old.hour);
    def.entry = old.entry; def.face = old.face; R.def = def;
    B.map = D.iso.load(def); D.grid.setup(B.map, B.units); R.layChests(B); B.cache = null;
    B.dark = def.dark; if (B.fight) B.fight.dark = def.dark;
    if (restand) { B.units = B.units.filter(function (u) { return !u.npc || u.scripted; }); T.people(B); } // (scripted: a scene's own figure, stood and moved by its script -- the Halfway Inn's wagon night, js/inn.js In.unit -- kept through a relay)
  };

  // the dens' low gallery (S.badAir): each standing hero a CON save at 12 or 1d4, never below 1; not again for three steps
  M.badAir = function* (B) {
    var R0 = B.roam, Rr = DS.R; if (R0.airAt != null && R0.steps - R0.airAt < 3) return; R0.airAt = R0.steps;
    var hurt = []; R0.members.forEach(function (u) { if (u.hp > 0 && u.src && D.d(20) + Rr.saveBonus(u.src, 'con') < 12) { u.hp = Math.max(1, u.hp - D.roll('1d4').total); hurt.push(u.name); } });
    if (hurt.length) { D.sfx('poison'); B.card(D.roam.wrap([L('g3.badAir', { names: hurt.join(', ') })]), 260); yield 20; }
  };
  // the rescue (S.rescue, Sabeth's cull taken): a drive gone wrong down the side gallery -- four giant bats, a set fight on its own field as the floor's random ones are
  // (M.fieldFight); won, the driver up, the cull done, and the mine's hands saw it
  M.rescue = function* (B, trig, at) {
    var R = D.roam, f = B.roam.flags;
    B.card(R.wrap([].concat(L('g3.rescue1'))), 320); yield 60;
    yield* R.encounter(B, 'set', { list: ['giantbat', 'giantbat', 'giantbat', 'giantbat'], at: at, flag: 'rescued', line: [].concat(L('g3.rescueIntro'))[0], how: 'under the roost', gap: 'rule', zone: 'g3' }); // (zone 'g3': the four on the dens' own tally, so Sabeth pays for them by the head -- RULED 11-15, Griz on the quest walk's find: "go with the leans 1 and 2") // (gap 'rule': 6 to 12 squares on the grid, not a set fight's 2 -- RULED 11-05, M.fieldDef)
    if (!f.rescued) return;
    f.cullDone = 1;
    B.card(R.wrap([].concat(L('g3.rescue2'), D.counter.renown(D.counter.state(B), 1, 'renown.rescue'))), 360); yield 30;
  };

  // ---------------------------------------------------------------- THE DEEP GALLERY, THE CLOAKER AND CORWEN DACE (10-28, the deep gallery seat, started by the lanes desk on
  // Griz's "have we connected the 3rd level fight and the Dace plotline to the guano mine on main yet?"; his answer to the seat's five, "all 5 leans, but put the guests in the
  // party token (not follow behind)"). The hole floor below the dens is the first game's galleries_g4 (M.FLOORS): bare rock, dark, no roost -- a torch and a Light are lawful.
  // In by the working gallery's slide, the dens' last ladder, or a pit; out by its two ladders. The first game's js/events.js S.cloaker, S.dace, S.wynn, S.daceDeep and
  // EV.warp's stop at the mouth, in its own words (content/text.json g4.*, dace.*, wynn.*), with his 10-19 three not repeated (one Dace; his thanks after the kill fires; he
  // never leaves the mountain)
  M.SHAFT = [45, 10, 5, 2]; // (the dens' shaft head, on the way to the last ladder (51, 9): the mark, the last lamp -- where the first game's second Dace stood, 46,10)
  M.NOT_STOOD = { dacedown: 1 };
  M.PIT_AT = [18, 12]; // (where a pit sets the party down: the first game's S.pit)
  M.cloakerDead = function (B) { var f = B.roam.flags; return !!(f.cloakerKilled || f.cloakerDone || D.counter.count(D.counter.state(B), 'cloakertail')); };
  // Dace by the beam once he has been down (Tuesday 12 (a)): his words by how it went -- with the party at the kill (the page), or taken after it (the cloak, or the page)
  M.daceAfter = function (B) { var f = B.roam.flags; if (!f.daceDone || !M.cloakerDead(B)) return null; return [].concat(L(f.daceCloak ? 'dace.afterCloak' : f.daceSheet ? 'dace.afterSheet' : 'dace.afterPage')); };
  // (his dagger, not a staff: the kit's -- content/heroes.json dace, a dagger in one hand -- Tuesday 9, his "words say dace lifts a staff, menu status says he's dagger in one hand
  // empty off hand", RULED 10-31, "words"; the light is the Light cantrip on the dagger, M.daceLight, as it was)
  M.LINES.daceLight = '{y}Corwen Dace{/} lifts his dagger, and the light comes up on its pommel. "No roost down here. It\'s lawful."'; // (the first game's dace.join, lit below the roost: invented.json deepgallery-dace-words)
  M.LINES.daceShaft = 'Dace touches the mark as he passes it, the way the hands touch it going home.';
  M.LINES.daceFail = 'Corwen Dace walked into the dark with you, and did not walk out. The house will not forgive it, and neither will you.';

  // THE HOUSE TAKES GUESTS (RULED 10-28, Griz: "put the guests in the party token (not follow behind)"): a guest is one of the party token's members as the heroes are -- folded
  // into it on the floor, out with them in a fight, in the M menu under the four (STATUS, no EQUIP: js/menu.js), its sheet in the save's `guests` (js/house.js H.fromFloor) --
  // made as the first game makes one (js/save.js SV.guest: content/heroes.json, `vital` the one whose fall ends it) and run in a fight by the class tactics
  M.guestUnit = function (B, id) { return ((B.roam && B.roam.members) || []).filter(function (u) { return u.src && u.src.guest && (u.src.key || u.src.id) === id; })[0] || null; };
  M.hasGuest = function (B, id) { return !!M.guestUnit(B, id); };
  M.guestIn = function (B, id, sheet) {
    var R = D.roam, R0 = B.roam, SV = D.save; if (!R0 || M.hasGuest(B, id)) return null;
    var h = sheet || SV.guest(id); if (!sheet && id === 'dace') h.conds = Object.assign(h.conds || {}, { mageArmor: 1 }); // (his armour already on: CANON AC 15 with mage armor -- the first game's S.dace)
    var u = SV.unitOf(h, true, B.fight), t = R0.token; u.classAI = true; u.ownFlask = 1; if (D.npc) D.npc.overlay(u, h); if (h.vital) u.vital = true; // (as js/save.js SV.units makes a save's guests)
    u.x = t.x; u.y = t.y; u.facing = t.facing; u.anim = 'idle'; u.animT = B.t; u.flash = 0; u.reaction = 1; u.conds = u.conds || {}; u.wings = false; u.flies = false; u.fz = 0;
    B.units.push(u); R0.members.push(u); R0.rest.push(u);
    R0.form[u.id] = R.FORM0[R0.members.length - 2] || [-(R0.members.length - 1), 0];
    R.into(B, [u]); if (R.regear) R.regear(B);
    if (D.spr.prefetch && u.sheet) D.spr.prefetch([u.sheet]);
    return u;
  };
  M.guestOut = function (B, id) {
    var R0 = B.roam, u = M.guestUnit(B, id); if (!u) return;
    R0.members = R0.members.filter(function (w) { return w !== u; }); R0.rest = R0.rest.filter(function (w) { return w !== u; }); delete R0.form[u.id];
    var j = B.units.indexOf(u); if (j >= 0) B.units.splice(j, 1);
    D.grid.setup(B.map, B.units); B.cache = null;
  };
  // the test door's guests (&guest=dace on a floor's door) and its guests carried floor to floor (M.testMake: the house's are in its save); the deep gallery lit by Dace's dagger
  var setup0 = D.roam.setup;
  D.roam.setup = function (B) {
    setup0.apply(this, arguments);
    var R = D.roam, def = R.def, R0 = B.roam; if (!def || !def.mine || !R0) return;
    var cg = M.carry; M.carry = null; (cg || []).forEach(function (h) { M.guestIn(B, h.key || h.id, h); });
    if (cg && cg.length && def.roost) R0.roostLines = (R0.roostLines || [R.ROOST_LINE]).concat(R.roostLights(B).slice(1)); // (the roost's law on them too: a Light on Dace let go under it -- the house's guests are in the setup's own)
    var gq = !R.emb && /[?&]guest=([a-z,]+)/.exec(R.q || ''); if (gq) gq[1].split(',').forEach(function (id) { var d = (DS.DATA.heroes || {})[id]; if (d && d.guest && !M.hasGuest(B, id)) M.guestIn(B, id); });
    if (M.hasGuest(B, 'dace')) { R0.flags.daceWith = 1; if (M.cloakerDead(B) && !R0.flags.daceDone && gq) R0.flags.daceAfter = 1; }
    if (def.key === 'galleries_g4') { var ln = M.daceLight(B); if (ln.length) R0.roostLines = (R0.roostLines || []).concat(ln); } // (said with the floor's hello: js/roam.js R.script)
  };
  // DACE'S LIGHT (RULED 10-28, his "all 5 leans"): dark through the roost -- Ottilie stops a light at the mouth, and one lit under the roost brings the roof down -- and lit as he
  // steps into the deep gallery, where "a light is lawful" (dace.ask): the Light cantrip on his dagger (SRD: bright 20 ft, dim 20 more, an hour on THE WORLD's clock in the house).
  // Back up under the roost it is let go there as any Light is (js/roam.js R.roostLights)
  M.daceLight = function (B) {
    var u = M.guestUnit(B, 'dace'); if (!u || u.hp <= 0 || (u.conds && u.conds.light)) return [];
    var H = D.house, now = H && H.playing && H.cur && H.clock ? H.clock(H.cur) : null, rec = { by: u.id };
    if (now != null && H.LIGHT_HOURS) rec.until = now + H.LIGHT_HOURS;
    u.conds.light = rec; if (u.src) { u.src.conds = u.src.conds || {}; u.src.conds.light = JSON.parse(JSON.stringify(rec)); }
    B.lightMap = null; D.sfx('magic');
    return [M.LINES.daceLight];
  };
  // home: off the party token, the flags the first game clears (its daceHome), and his own figure by the beam again where the floor is the mouth's
  M.daceHome = function (B) {
    var f = B.roam.flags; M.guestOut(B, 'dace'); delete f.daceWith; delete f.daceAfter;
    if (D.roam.def && D.roam.def.key === 'galleries') M.relay(B, null, true);
  };
  // the shaft head with Dace (ONE DACE: the first game's dacedown, his words as Dace's own -- content/npcs.json dacedown)
  M.daceShaft = function* (B) {
    B.roam.flags.daceShaft = 1;
    B.card(D.roam.wrap(['{y}Corwen Dace{/}'].concat(M.words(B, 'dacedown'), [M.LINES.daceShaft])), 420); D.sfx('popup'); yield 20;
  };
  // the dens' pits (S.pit): the floor goes, 1d6 each and never below 1 (a guest too), and the party lands in the deep gallery
  // (said on the deep gallery's pop-up, each one's hurt with it: M.go's fall)
  M.pit = function* (B) {
    var hurt = [];
    B.roam.members.forEach(function (u) { if (u.hp <= 0) return; var r = D.roll('1d6').total, h0 = u.hp; u.hp = Math.max(1, u.hp - r); hurt.push(u.name + ' ' + (h0 - u.hp)); });
    yield* M.go(B, 'galleries_g4', M.PIT_AT, M.FACE.down, null, { title: M.PIT_TITLE, lines: [].concat(L('g3.pit'), hurt.length ? ['{r}The fall (1d6 each, none below 1 hit point){/}: ' + hurt.join(', ') + '.'] : []) });
  };
  M.PIT_TITLE = 'THE FLOOR GIVES WAY';
  // a guest the party swore to bring back, down in a fight just ended (js/battle.js's `vital`: the fight ends 'lost' on it)
  M.vitalDown = function (b) { return !!(b && (b.units || []).some(function (u) { return u.vital && u.side === 'party' && (u.dead || u.hp <= 0); })); };
  // THE CLOAKER'S VICTIM AND THE GOGGLES OF NIGHT (RULED 2026-11-16, Griz to the lanes desk: "Goggle on cloaker victim is good, need interactable skeleton tile and text"): on one
  // of the deep gallery's bones squares (the first game's 'b', 17,20 -- its 25,17 holds the first game's chest), a heap of bones in a torn cloak -- the skeleton's own CC0 model (KayKit Skeletons, the Skeleton figure's
  // pack) in its lying pose, rendered by the house's pipeline (tools/deep16-figures.json `victim`: render-sprites.py, pixelate.py -> deep16/art/victim_p1) -- and E beside it (a `use`
  // trigger the floor lays, `victim`, M.floor): its words, TAKE THE GOGGLES, the Goggles of Night into the pack (gogglesFound). The cavern's whole floor wakes
  // the cloaker first, so it is had after the fight, or on a way back. Words the seat's drafts, invented.json cloaker-victim-1116
  M.VICTIM = { at: [17, 20], facing: 6, sheet: 'victim_p1' };
  if (D.roam.USE_NAME) D.roam.USE_NAME.victim = 'the bones'; // (the foot line's "E: the bones" -- js/roam.js R.USE_NAME, not the trigger's id)
  M.VICTIM_LINES = {
    see: ['Someone lies here who came down without a light, or lost it: a heap of bones in a torn cloak, picked clean.', 'A strap still rings the skull: a pair of goggles, dark glass in brass rims, pushed up off the eyes.'],
    took: ['You work the strap free of the skull. The glass is dark to look at and clear to look through.'],
    worn: '{g}Wear them in EYES (M, then EQUIP): darkvision 60 ft, or 60 ft more for one who has it.{/}',
    left: ['The bones in their torn cloak. Whoever they were, the dark had them first.'] };
  M.victim = function* (B, trig, at) {
    var R = D.roam, R0 = B.roam, f = R0.flags, t = R0.token, VL = M.VICTIM_LINES;
    t.facing = D.spr.facingFor(M.VICTIM.at[0] - t.x, M.VICTIM.at[1] - t.y); t.anim = 'idle'; t.animT = B.t; R0.path = null;
    if (f.gogglesFound) { B.card(R.wrap(VL.left), 300); yield 20; return; }
    var a = yield { prompt: { who: t, title: 'THE BONES', lines: R.wrap(VL.see), opts: [{ label: 'TAKE THE GOGGLES', value: 0 }, { label: 'LEAVE THEM', value: 1, no: true }] } };
    if (a !== 0) return;
    f.gogglesFound = 1; R.give(B, 'gogglesnight', 1, 'the bones'); D.sfx('chest');
    B.card(R.wrap(VL.took.concat([L('g.got', { item: DS.DATA.items.gogglesnight.name }), VL.worn])), 420); yield 40;
  };
  // the heap drawn on its square (a prop by js/walls.js W.props, as the flooded stair's floating one is: js/roam.js R.floatProp)
  M.victimProp = function (B) {
    var V = M.VICTIM, gz = B.map.gz(V.at[0], V.at[1]);
    return { victim: true, depth: V.at[0] + V.at[1] + 0.1, gz: gz, draw: function (ctx) { var c = D.iso.center(V.at[0], V.at[1], gz), s = D.iso.toScreen(c.x, c.y); D.spr.draw(ctx, V.sheet, 'idle', V.facing, 0, Math.round(s.x), Math.round(s.y), {}); } };
  };
  var propsV = D.walls && D.walls.props;
  if (propsV) D.walls.props = function (B) {
    var out = propsV.apply(this, arguments), R = D.roam;
    if (B && B.roam && B.map && R && R.def && R.def.key === 'galleries_g4') out.push(M.victimProp(B));
    return out;
  };
  // THE CLOAKER (the first game's S.cloaker; RULED 10-28, Griz: "all 5 leans" -- the story's own cloaker, its grip and its egg, as ruled 10-06: "Story Cloaker is riding as is for
  // the time being, it's an easter egg one"; on the grid alone; on a field cut from the deep gallery round the party, as the floors' fights are
  // since his "the grid in the fights should pull from the roam itself"; a getaway up the ladder to the dens, the first game's "The way out is UP"). The grid's story fight's
  // sheet (data/fights.js cloaker: its words, the boss tune, the Magic Missile at the darkness) on the floor's own ground; the cloaker hunts the one the party swore to bring
  // back (js/ai.js, RULED 10-01c). Won: the tail, and with Dace there the page of its doubles (dace.sheet) and he climbs home
  M.cloaker = function* (B, trig, at) {
    var R = D.roam, R0 = B.roam, f = R0.flags, t = R0.token; if (M.cloakerDead(B)) return;
    R0.path = null; t.anim = 'idle'; t.animT = B.t; D.sfx('encounter');
    B.card(R.wrap([].concat(L('g4.cloaker'))), 480); yield 90;
    var sf = D.fight ? D.fight('cloaker') : {}, F = M.fieldDef(R.def, ['cloaker'], false, { line: sf.intro }, [t.x, t.y]);
    Object.assign(F, { story: true, gimmick: sf.gimmick || 'darkness', music: sf.music || 'boss', name: sf.name || 'The Cloaker', sub: sf.sub || 'the deep gallery', won: sf.won || F.won,
      intro: sf.intro || F.intro, oneLeavesAll: true }); // (oneLeavesAll: a getaway takes the party, as the floors' fights do -- js/battle.js takesParty)
    R.party0.backTo = R.def.sub; R.party0.straightBack = true; R0.fights = (R0.fights || 0) + 1; // (on THE WORLD's clock: M.tick, 10-30)
    var fb = null, rec = R.house() ? { fight: 'cloaker', name: R.def.name + ': ' + R.def.sub, level: ((R0.members[0] || {}).src || {}).lvl, simple: false } : null;
    var watch = /[?&]watch\b/.test(R.q || '');
    var enter = function (b) { fb = b; if (watch) b.units.forEach(function (u) { if (u.side === 'party') { u.guest = true; u.classAI = true; } }); };
    yield* R.pullIn(B, 'field', { id: 'field', field: { F: F, simple: false, zone: null, flag: 'cloakerKilled', trig: null, back: M.fieldBack, enter: enter, record: rec,
      ends: function (d) { return d === 'lost' && M.vitalDown(fb); } } }, [t.x, t.y]);
    delete R.party0.backTo; delete R.party0.straightBack;
    if (R0.pulled === 'lost' && M.vitalDown(fb)) { yield* M.daceFail(B); return; }
    if (R0.pulled === 'escaped') { B.card(R.wrap([].concat(L('g4.ranUp'))), 360); yield 60; yield* M.go(B, 'galleries_g3', [50, 9], M.FACE.left); return; }
    if (R0.pulled !== 'won') return;
    f.cloakerKilled = 1; R.give(B, 'cloakertail', 1, 'the cloaker'); D.sfx('chest');
    B.card(R.wrap([].concat(L('g4.tail'))), 300); yield 40;
    if (M.hasGuest(B, 'dace') && !f.daceDone) {
      f.daceSheet = 1; f.daceDone = 1;
      yield* M.talk(B, 'dace', function (sc) { return (function* () {
        yield sc.say(L('dace.sheet'));
        D.counter.give(sc.st, 'sheet_mirrorimage', 1); D.sfx('chest'); yield sc.say(L('g.got', { item: DS.DATA.items.sheet_mirrorimage.name }));
        yield sc.say(L('dace.home'));
      })(); });
      M.daceHome(B);
    }
  };
  // the deep gallery walked with Dace after the kill (S.daceDeep: "i'm dace and I'm with you and we're down here", his 10-19 note): his thanks, the party's pick -- the Cloak
  // of Displacement off his back, or the page of the thing's doubles (RULED 10-01c, Griz: "let them choose between it and spell as reward if they escort him after")
  M.daceDeep = function* (B) {
    var f = B.roam.flags; if (!M.hasGuest(B, 'dace') || f.daceDone) return;
    f.daceDone = 1; B.roam.path = null;
    yield* M.talk(B, 'dace', function (sc) { return (function* () {
      yield sc.say(L('dace.deep'));
      var a = yield sc.ask(L('dace.choose'), ['THE CLOAK', 'THE PAGE']), id = a === 0 ? 'cloakdisplacement' : 'sheet_mirrorimage';
      D.counter.give(sc.st, id, 1); D.sfx('chest'); if (a === 0) f.daceCloak = 1; yield sc.say(L('g.got', { item: DS.DATA.items[id].name })); // (daceCloak: the cloak off his back -- his face plain from here, js/counter.js C.SHEETOF)
      yield sc.say(L('dace.home'));
    })(); });
    M.daceHome(B);
  };
  // out of the mine with him (the first game's EV.warp, 10-20; his 10-19 "Dace left the mountain with the party"): at the mouth he stops and goes back up to the house
  M.daceMouth = function* (B) {
    if (!M.hasGuest(B, 'dace')) return;
    M.daceHome(B);
    yield* M.talk(B, 'dace', function (sc) { return (function* () { yield sc.say(L('dace.mouth')); })(); });
  };
  // HIS FALL (RULED 10-01c, Griz: "game over if the kid falls"; 10-28, his "all 5 leans": in any fight he stands in, the dens' random fights too, simple or grid): the run ends
  // on a card of its own as the roost's does (M.RoostFail's beat): the house's words (M.LINES.daceFail), then CONTINUE FROM A SAVE or TITLE, nothing saved. The door: deep16/?dacefail
  M.daceFail = function* (B) {
    var H = D.house; D.sfx('error'); try { D.music('gameover'); } catch (e) { }
    if (H) { H.playing = false; H.cur = null; }
    D.scenes.length = 0; D.push(new DaceFail()); yield 1;
  };

  // ---------------------------------------------------------------- THE FLOORS' FIGHTS ON A FIELD OF THEIR OWN (10-22, his eye on the floors: the Glowseep by night, "combat turns
  // the whole zone into a fight and the stirges kill npc"; the dens, "not a grid fight"). A random fight here goes as THE WORLD's road fights go (js/world.js
  // World.prototype.encounter and .fight): its card, GRID or SIMPLE (js/simple.js), on a field cut
  // to the floor's ground -- the party as it walks (js/roam.js R.pullIn0's field: hit points, slots, lights, pack in and back), the floor's people not in it and unhurt -- and
  // back on the floor on the square it stood, the tally by the floor's zone (Sabeth's cull), THE WORLD's hour on the Glowseep, the floor's tune again
  M.FIELD = { // a floor's ground: [the edge's chances, the inside's] as [char, under this roll] in turn, else '.' (js/world.js FIELD's way)
    cave: [[['#', 0.7], ['r', 0.9]], [['#', 0.05], ['r', 0.18]]],
    bog: [[['~', 0.4], ['g', 0.62]], [['~', 0.25], ['g', 0.45]]]
  };
  M.groundOf = function (def) { return def.key === 'glowseep' ? 'bog' : 'cave'; };
  // THE FIELD CUT FROM THE FLOOR (10-27, his eye on the Glowseep by night: "the grid in the fights should pull from the roam itself", and the sizes, "The simple fight's grid seems
  // like the appropriate 'grid' sized fight and vice versa (simple with 6-8 width or whatever)" -- overruling the fix seat's call of 10-22, "drawn by kind, not cut from the floor"):
  // the grid's fight on a field 16 by 16, the road's lineup as the grid stands it in its middle rows (M.GRID); the simple fight's on its small one (js/simple.js S.fieldOpts(true));
  // either way its squares the floor's own round where the party stands, the party's square on the lineup's middle -- the window laid along the floor or across it and nudged
  // up to M.NUDGE squares, for the most of the lineup's squares open (M.cut) -- a building or a wall rock, and past the floor's edge its rim (M.FIELD's kinds: a cave's rock, the
  // bog's grass); made open ground only where the lineup stands and steps (the simple fight's square before each one, the grid's ground between the two sides); the floor's own
  // lights in it (the Glowseep's poles, moss and fire)
  M.GRID = { w: 16, h: 16, dx: 1, dy: 4 }; // (the road's grid lineup, js/world.js W.lineup, moved into the middle: 6 to 12 squares between the fronts since 11-05, the field as wide as it needs)
  M.NUDGE = 4;
  M.SET_GAP = 2; // (the squares between the fronts in a set fight on the grid's field: M.fieldDef; in the simple fight, its lineup as drawn, js/simple.js S.HELD)
  M.cutChar = function (c) { return c === 'd' || c === 'o' || c === '=' ? '.' : '.,gr~DkfwyTP'.indexOf(c) >= 0 ? c : '#'; }; // (a door's threshold or a bridge's boards ground; a building, a roof or a wall rock)
  M.cut = function (def, w, h, at, anchor, need, kind) {
    var ch = function (x, y) { return x >= 0 && y >= 0 && x < def.w && y < def.h ? M.cutChar(def.rows[y].charAt(x)) : null; }, open = function (c) { return c != null && '.,gr~'.indexOf(c) >= 0; };
    var best = null;
    [0, 1].forEach(function (turned) { // (the field's (fx, fy) the floor's (x0 + fx, y0 + fy), or turned across it (x0 + fy, y0 + fx))
      var bx = at[0] - anchor[turned], by = at[1] - anchor[1 - turned];
      for (var dy = -M.NUDGE; dy <= M.NUDGE; dy++) for (var dx = -M.NUDGE; dx <= M.NUDGE; dx++) {
        var x0 = bx + dx, y0 = by + dy, n = 0;
        need.forEach(function (q) { if (open(ch(x0 + q[turned], y0 + q[1 - turned]))) n++; });
        var s = n - 0.05 * (Math.abs(dx) + Math.abs(dy)) - 0.01 * turned;
        if (!best || s > best.s) best = { s: s, x0: x0, y0: y0, turned: turned };
      }
    });
    var rows = [], rim = kind === 'cave' || kind === 'gulch' ? '#' : 'g', isNeed = {}, carved = 0; // (gulch: Web Gulch's banks, js/gulch.js)
    need.forEach(function (q) { isNeed[q[0] + ',' + q[1]] = 1; });
    for (var fy = 0; fy < h; fy++) {
      var r = '';
      for (var fx = 0; fx < w; fx++) { var q2 = [fx, fy], c = ch(best.x0 + q2[best.turned], best.y0 + q2[1 - best.turned]); if (c == null) c = rim; if (isNeed[fx + ',' + fy] && !open(c)) { c = c === 'D' ? '~' : '.'; carved++; } r += c; }
      rows.push(r);
    }
    return { rows: rows, x0: best.x0, y0: best.y0, turned: best.turned, carved: carved, need: need.length,
      to: function (x, y) { var d = [x - best.x0, y - best.y0]; return [d[best.turned], d[1 - best.turned]]; } }; // (a floor square's place on the field)
  };
  M.fieldDef = function (def, list, simple, set, at) {
    // (a set fight -- the story's own, the cloaker in the deep gallery -- keeps the old 2 squares, the lineup it was drawn for; one whose set says gap 'rule' -- the rescue's bats --
    // takes the rule's 6 to 12. RULED 11-05, Griz: "approve fight start's exception leans, including the bats at 6-12 in that one story fight")
    var o = simple ? D.simple.fieldOpts(true, set && set.gap !== 'rule' ? 'held' : null) : null, LU = simple ? null : D.world.lineup(list, set && set.gap !== 'rule' ? M.SET_GAP : null), kind = M.groundOf(def), Gd = M.GRID, w = o ? o.w : Math.max(Gd.w, LU.w), h = o ? o.h : Gd.h;
    var entry = o ? o.entry : LU.entry.map(function (q) { return [q[0] + Gd.dx, q[1] + Gd.dy]; });
    var foes = simple ? D.simple.seat(list) : LU.foes.map(function (f) { return Object.assign({}, f, { at: [f.at[0] + Gd.dx, f.at[1] + Gd.dy] }); });
    var foot = function (f) { var s = Math.max(1, Math.min(3, (D.FOES[f.kind] && D.FOES[f.kind].size) || 1)), out = []; for (var j = 0; j < s; j++) for (var i = 0; i < s; i++) out.push([f.at[0] + i, f.at[1] + j]); return out; };
    var stand = entry.concat([].concat.apply([], foes.map(foot))), need = [];
    if (simple) {
      stand.forEach(function (q) { need.push(q, [q[0] + (q[0] > D.simple.C[0] ? -1 : 1), q[1]]); }); // (each one's square and the one before it toward the other side: a blow is struck from beside)
      // and the ground between the two lines, across every row they stand in (10-29, Griz's NOTES from the dens: "look at making the chambers on the second level larger (for
      // when encounters happen in them)" -- a fight in a den's chamber or the dens' way stood the two lines in pockets of floor in the rock, and his giant bats "paced: it cannot
      // get at anyone" three rounds running, the AI finding no walk to a square beside anyone): the chamber cut wide enough for the fight, as the grid's fight's is (below)
      if (D.simple.layout === 'iso') {
        var C0 = D.simple.C[0], ys0 = stand.map(function (q) { return q[1]; }), fx0 = Math.max.apply(null, stand.filter(function (q) { return q[0] < C0; }).map(function (q) { return q[0]; }).concat([C0 - D.simple.GAP.hf])), px0 = Math.min.apply(null, entry.slice(0, 4).map(function (q) { return q[0]; }));
        for (var yb = Math.min.apply(null, ys0); yb <= Math.max.apply(null, ys0); yb++) for (var xb = fx0; xb <= px0; xb++) need.push([xb, yb]);
      }
    }
    else { var xs = stand.map(function (q) { return q[0]; }), ys = stand.map(function (q) { return q[1]; }); for (var y = Math.min.apply(null, ys); y <= Math.max.apply(null, ys); y++) for (var x = Math.min.apply(null, xs); x <= Math.max.apply(null, xs); x++) need.push([x, y]); } // (the ground between the two sides, walked)
    need = need.filter(function (q) { return q[0] >= 0 && q[1] >= 0 && q[0] < w && q[1] < h; });
    var anchor = simple ? [D.simple.PARTY[0][0], D.simple.C[1]] : entry[0], cut = M.cut(def, w, h, at || anchor, anchor, need, kind);
    D.MAPS['mine-field'] = { name: def.name, sub: def.sub, step: 10, ground: def.iso && kind === 'cave' ? null : 'earth', /* (cut from a cave floor on the diamonds, the floor's own stone: ON THE DIAMONDS) */ rows: cut.rows, sky: kind === 'cave' ? 20 : null, // (a cave's ceiling 20 ft up, the Wet's: a darkmantle hangs from it)
      entry: entry, foes: [], wave: null, cut: cut, gap: LU ? LU.gap : o ? o.gap : null }; // (gap: the squares between the fronts, W.lineup -- the simple fight's its own since 11-05, js/simple.js S.fieldOpts)
    var lights = (def.ownLights || []).map(function (l) { if (!l || typeof l.x !== 'number') return null; var p = cut.to(l.x, l.y); return p[0] >= 0 && p[1] >= 0 && p[0] < w && p[1] < h ? [p[0], p[1], l.dim || l.bright || 5, l.color, l.bright ? 0 : 1] : null; }).filter(Boolean); // (js/battle.js's map light: [x, y, ft, colour, dim only])
    return { id: 'minefield', map: 'mine-field', level: (D.roam.party0 && D.roam.party0.level) || 5, name: def.name, sub: def.sub, dark: !!def.dark, lights: lights.length ? lights : null,
      intro: (set && set.line) || 'They come at the party out of the dark.', won: 'THE WAY IS CLEAR.', lost: 'THE DARK TAKES THEM.', noCards: true, // (no entry card: the encounter's card asked, and the four are the floor's -- its "walk in as the fixture" is not theirs, seen in the pane 10-22)
      foes: foes, wave: null, fliers: !simple, // (fliers: the SRD's fly on the grid, not in the simple fight's lineup -- js/world.js's)
      // THE ROOST (10-22, the lanes desk: the lane's 2c open 2 -- the grid's `roost` RULED 09-28, the one law canon): under a roosted floor its field is roosted too -- fire and
      // thunder greyed, a lantern hooded, and bright light (Light, Daylight, Sacred Weapon) brings the roof down, the fight's 'roost' (js/battle.js over); said as it opens,
      // the first game's own line (js/battle.js's 'Overhead, the roost'); the run's end after it, M.roostFail
      roost: !!def.roost, announce: def.roost ? [M.LINES.roost] : null };
  };
  M.LINES.roost = '{y}Overhead, the roost{/}: millions of sleeping wings. No fire. No bright light.';
  // (the fight's own line, THE WAY IS CLEAR. or a set fight's, said here and not on the fight's screen: the VICTORY panel goes straight back to the floor -- 11-15, Griz, his NOTES
  // from the Glowseep, "it says 'the way is clear' 3 different times", then "VICTORY - popup straight back to the floor, line when you're back on the floor"; js/battle.js finish)
  M.fieldBack = function (done, F) { return done === 'won' ? ['{y}' + ((F && F.won) || 'The way is clear.') + '{/}', '{g}Back where the party stood.{/}'] : done === 'escaped' ? ['{y}Away{/}: the party gets clear of them.', '{g}Back where it stood.{/}'] : ['{y}Back on the floor{/} (' + done + ').']; };
  // THE ROOST COMES DOWN (10-22, the lanes desk's call, standing for his overrule -- he was away -- on the seat's lean, "yes, match the first game"): a field fight that ends
  // 'roost' ends the run, as the first game's RoostFail does (RULED 09-24, Griz: "you wanted to make a name for yourself, but not this kind of name"): NOT THIS KIND OF NAME,
  // fail.roost's words, then CONTINUE FROM A SAVE or the title, and nothing saved (js/house.js H.lost's way). The test door: deep16/?roostfail
  M.roostFail = function* (B) {
    var H = D.house; D.sfx('error'); try { D.music('gameover'); } catch (e) { }
    if (H) { H.playing = false; H.cur = null; }
    D.scenes.length = 0; D.push(new RoostFail()); yield 1;
  };
  function RoostFail() { this.kind = 'roostfail'; this.opaque = true; this.t = 0; this.i = 0; this.bats = []; for (var k = 0; k < 220; k++) this.bats.push([Math.random() * D.W, Math.random() * D.H, (Math.random() - 0.5) * 3, -0.4 - Math.random() * 1.8, Math.random() * 8]); } // (Math.random: a picture's, never the fights' seeded dice)
  RoostFail.ROWS = [['CONTINUE FROM A SAVE', 'load'], ['TITLE', 'title']];
  RoostFail.prototype.enter = function () { this.any = [1, 2, 3].some(function (n) { return !!(D.house && D.house.read(n)); }); if (!this.any) this.i = 1; }; // (no save to go back to: TITLE first)
  RoostFail.prototype.go = function (v) {
    if (v === 'load') { if (!this.any) { D.sfx('error'); return; } D.sfx('confirm'); D.push(new D.house.Slots('load')); return; }
    D.sfx('confirm'); D.scenes.length = 0; D.push(new D.house.Title());
  };
  RoostFail.prototype.update = function () {
    this.t++; this.bats.forEach(function (b) { b[0] = (b[0] + b[2] + D.W) % D.W; b[1] += b[3]; if (b[1] < -6) b[1] += D.H + 12; b[4] += 0.35; });
    if (this.t < 150) return; // (the swarm, the words; then the choice -- the first game's beat)
    var m = D.input.mouse, R = RoostFail.ROWS, self = this;
    if (D.input.repeat('up') || D.input.repeat('down')) { this.i = 1 - this.i; D.sfx('cursor'); }
    if (m.inside) R.forEach(function (r, k) { var ry = 186 + k * 16; if (m.x >= D.W / 2 - 80 && m.x < D.W / 2 + 80 && m.y >= ry - 3 && m.y < ry + 12) { if (m.moved) self.i = k; if (m.click) { self.i = k; self.go(r[1]); } } });
    if (D.input.pressed('a')) this.go(R[this.i][1]);
  };
  RoostFail.prototype.draw = function (ctx) {
    ctx.fillStyle = '#060406'; ctx.fillRect(0, 0, D.W, D.H);
    var keep = Math.max(40, this.bats.length - this.t * 2); // (the swarm thins out as the words come up, as the first game's)
    ctx.fillStyle = '#2c2434'; this.bats.slice(0, keep).forEach(function (b) { var up = Math.sin(b[4]) > 0 ? 2 : 0; ctx.fillRect(b[0] - 3, b[1] - up, 3, 1); ctx.fillRect(b[0] + 1, b[1] - up, 3, 1); ctx.fillRect(b[0] - 1, b[1], 2, 2); });
    ctx.save(); ctx.globalAlpha = Math.min(1, Math.max(0, (this.t - 30) / 60));
    var head = this.head || ['NOT THIS KIND', 'OF NAME'];
    ctx.save(); ctx.translate(D.W / 2, 34); ctx.scale(2, 2); D.text(ctx, head[0], 0, 0, '#e8e0f0', 'center'); D.text(ctx, head[1], 0, 11, '#e8e0f0', 'center'); ctx.restore();
    D.wrap([].concat(this.words || L('fail.roost')).join(' '), D.W - 140).forEach(function (l, k) { D.text(ctx, l, D.W / 2, 100 + k * 11, '#c8d0e8', 'center'); });
    ctx.restore();
    if (this.t < 150) return;
    var self = this; RoostFail.ROWS.forEach(function (r, k) {
      var y = 186 + k * 16, on = k === self.i, dim = r[1] === 'load' && !self.any;
      if (on) { ctx.fillStyle = 'rgba(38,32,106,.85)'; ctx.fillRect(D.W / 2 - 80, y - 3, 160, 14); }
      D.text(ctx, (on ? '> ' : '') + r[0], D.W / 2, y, dim ? '#6c6c84' : on ? '#f8d878' : '#f8f8f8', 'center');
    });
  };
  M.RoostFail = RoostFail;
  // Dace's fall (M.daceFail): the roost's beat with no swarm -- the house's words, then the same two rows
  function DaceFail() { RoostFail.call(this); this.kind = 'dacefail'; this.bats = []; this.head = ['THE HOUSE WILL', 'NOT FORGIVE IT']; this.words = M.LINES.daceFail; }
  DaceFail.prototype = Object.create(RoostFail.prototype); DaceFail.prototype.constructor = DaceFail;
  M.DaceFail = DaceFail;
  // the roost broken and the fight WON with fire (the first game's other path, js/battle.js: usedFire under the roost on a win -- roostBroken): the grid greys fire and
  // thunder and fire's items there, and no way to it is known; kept for one that turns up (a party's fire damage dealt under the roost, the field's enter: M.fieldFight).
  // The floor's answer: the flag -- Sabeth's fired line and Ottilie's cold one after it (M.SCENES) -- and the first game's words, once
  M.roostBroke = function* (B) {
    var f = B.roam.flags; f.roostBroken = (f.roostBroken || 0) + 1;
    if (f.roostTold) return;
    f.roostTold = 1; D.sfx('error'); B.card(D.roam.wrap([].concat(L('g.roostBroken'))), 480); yield 60;
  };
  M.fieldFight = function* (B, why, set) {
    var R = D.roam, R0 = B.roam, t = R0.token, zone = set ? (set.zone || null) : R.zoneAt(B, t.x, t.y) || R.def.zone8; // (a set fight's own zone where it names one: the dens' rescue, 'g3' -- M.rescue, RULED 11-15)
    var p = set ? { list: set.list, grp: {} } : R.pick(zone, R0.flags);
    if (!p || !p.list.length) return;
    if (p.grp.flee && D.rand() < p.grp.flee) { B.card(['{g}Something scuttles off into the dark.{/}'], 200); yield 30; return; }
    var list = p.list.filter(function (k) { return D.FOES && D.FOES[k]; }).slice(0, 8); if (!list.length) return;
    R0.fights++; // (THE WORLD's hour on the Glowseep counts it: M.tick)
    var cnt = {}; list.forEach(function (k) { cnt[k] = (cnt[k] || 0) + 1; });
    var who = Object.keys(cnt).map(function (k) { var nm = (D.FOES[k].name || k).toLowerCase(); return cnt[k] > 1 ? cnt[k] + ' ' + nm.replace(/y$/, 'ie').replace(/(s|x|ch|sh)$/, '$1e') + 's' : (/^[aeiou]/.test(nm) ? 'an ' : 'a ') + nm; }).join(', '); // ("An insect swarm", not "A insect swarm": the lanes desk's hygiene 11-16)
    R0.last = { why: why, who: who, kinds: list.slice(), at: [t.x, t.y], field: true }; R0.log.push(R0.last);
    var simple = false, both = !(set && set.grid); // GRID or SIMPLE (RULED 2026-12-21, Griz: "instead of 'fight' or 'grid', switch to 'grid' or 'simple' with grid the first button") (set.grid: a set fight on the grid alone -- Web Gulch's watches with the crew boss lent, js/gulch.js)
    D.sfx('encounter'); t.anim = 'idle'; t.animT = B.t;
    var a = yield { prompt: { who: t, title: (set && set.title) || 'ENCOUNTER', lines: R.wrap([(set && set.line) || ('{r}' + who.charAt(0).toUpperCase() + who.slice(1) + '{/}, out of the dark.')]),
      opts: both ? [{ label: 'GRID', value: 0 }, { label: 'SIMPLE', value: 1 }] : [{ label: 'FIGHT', value: 0 }] } };
    if (a === 1) simple = true;
    var F = M.fieldDef(R.def, list, simple, set, [t.x, t.y]);
    if (set && set.dress) set.dress(F); // (a set fight's own additions to its field's fight: Web Gulch's crew boss lent, its victory's line -- js/gulch.js Gu.watchSet)
    R.party0.backTo = R.def.sub; R.party0.straightBack = true; // (the fight's last card: E back to the dens -- js/battle.js o.backTo)
    var watch = /[?&]watch\b/.test(R.q || ''); // (the test door's &watch: the four run by the class AI in there too, as on the floor)
    var fb = null, enter = function (b) {
      fb = b; if (watch) b.units.forEach(function (u) { if (u.side === 'party') { u.guest = true; u.classAI = true; } });
      if (set && set.enter) set.enter(b);
      if (F.roost) { var hurt0 = b.hurt; b.hurt = function (u, amt, type) { if (type === 'fire' && this.active && this.active.side === 'party' && amt > 0) this.firedRoost = true; return hurt0.apply(this, arguments); }; } // (fire dealt by the party under the roost: M.roostBroke)
    };
    // its play record in the house, as the road's fights keep theirs (js/record.js; the house lane's 10-19 note 6, "the floor's fights keep no play record")
    var rec = R.house() ? { fight: 'minefield', name: (set && set.recName) || R.def.name + ': ' + R.def.sub, level: ((R0.members[0] || {}).src || {}).lvl, simple: simple } : null; // (set.recName: a set fight's own name -- Web Gulch's watches, 11-20)
    yield* R.pullIn(B, 'field', { id: 'field', field: { F: F, simple: simple, zone: zone, flag: set && set.flag, trig: set && set.trig, back: M.fieldBack, enter: enter, record: rec, ends: function (d) { return d === 'roost' || (d === 'lost' && M.vitalDown(fb)); } } }, [t.x, t.y]);
    delete R.party0.backTo; delete R.party0.straightBack;
    if (R0.pulled === 'roost') { yield* M.roostFail(B); return; }
    if (R0.pulled === 'lost' && M.vitalDown(fb)) { yield* M.daceFail(B); return; } // (the guest the party swore to bring back fell in it: M.daceFail)
    if (R0.pulled === 'won' && fb && fb.firedRoost) yield* M.roostBroke(B);
  };
  var enc0 = D.roam.encounter;
  M.inPlace = function* (B, why, set) { yield* enc0.call(D.roam, B, why, set); }; // (the Wet's own encounter, fought on the floor's squares, for a floor whose fights are otherwise pulled onto a field: Web Gulch's snared lad, the try of 11-20 -- js/gulch.js)
  D.roam.encounter = function* (B, why, set) { if (D.roam.def && D.roam.def.mine) { yield* M.fieldFight(B, why, set); return; } yield* enc0.apply(this, arguments); };

  // ---------------------------------------------------------------- THE BUNKHOUSES (RULED 10-21 night, Griz to the desk: "the bunkhouses wouldn't need watching (watched by
  // staff) - free/cheap inn function"): a bed for the night and no watches -- the Warrens' bunkhouse at the mouth camp, the resident core's (free to the party once it has
  // worked a shift at the cradles: crew; a silver otherwise), and the Pellam barns at the south landing, which bunk the day-crews for rent paid in thimbles (a thimble a silver,
  // Skarn's board). The night is the house's long rest (js/house.js H.longRest: the clock to the morning, every sheet whole, the levels banked and their picks -- on the floor),
  // the floor's figures given their rested sheets where they stand (js/roam.js R.resheet)
  M.INNS = {
    'keeper:bunkhouse': { id: 'bunkhouse', price: function (f) { return f.shifts ? 0 : 1; }, why: function (f) { return f.shifts ? 'crew sleep free' : 'a silver for a stranger'; } },
    'keeper:pellambarn': { id: 'pellambarn', price: function () { return 1; }, why: function () { return 'rent paid in thimbles: a silver'; } }
  };
  // a flop findable (10-28 later, Griz: "I didn't finish a shift but the available doors didn't look or talk about flophouse so I went back outside and camped"): the door named for
  // what it is, a bed's sign over it whose mouseover says the price (T.signName), and the floor's first card saying where to sleep (M.bunkLine)
  M.INNS['keeper:bunkhouse'].name = 'The Bunkhouse: a flop for the night'; M.INNS['keeper:pellambarn'].name = 'The Pellam Barns: bunks for the day-crews';
  // the Guano Galleries' bunkhouse (10-29, Griz to the lanes desk: "in the game 2 guano mine surface, I'm still not seeing the door to where you can sleep as crew after taking a job"):
  // the module's mouth camp has "the bunkhouse where the hands sleep" (TarlynsPit/GalleriesModule/guano-galleries-DM.md, G1), which the first game drew with no door -- the
  // second game's door in its wall (M.FLOORS galleries doors2); free to the house's hands once Sabeth's work is taken (cullHired), a silver otherwise and after the roost is broken
  // (a hand who breaks it "is put on the sledge track and never asked back"). Its words the seat's drafts (invented.json galleries-bunkhouse)
  var galHand = function (f) { return !!(f.cullHired && !f.roostBroken); };
  M.INNS['keeper:galbunk'] = { id: 'galbunk', name: 'The Bunkhouse: where the house\'s hands sleep', price: function (f) { return galHand(f) ? 0 : 1; }, why: function (f) { return galHand(f) ? 'the house\'s hands sleep free' : 'a silver for a stranger'; },
    say: ['The house\'s hands sleep here, in off the dens before the dusk river goes out. Bunks two high, scarves hung to dry on the posts, a hooded lamp by the door.'],
    sleep: 'The hands come in ahead of the wings; nobody talks over the roar of them leaving. Nobody stands a watch -- the house keeps its own door.', morning: 'Morning, and the river of wings coming home over the mouth.' };
  M.priceLine = function (inn, f) { var p = inn.price(f || {}); return 'A bunk for the night, ' + (p ? p + ' sp (' : 'free (') + inn.why(f || {}) + '). No watch: the staff keep the door.'; };
  // THE BUNKHOUSES' BOXES (11-16, the words-and-boxes seat, started by the lanes desk on Griz's word -- 10-30: "With the warrens two (and other locations) bunkhouses, rather than a
  // wide bar across the top, can we get the bunkhouse text in a box that's roughly in the direction of what it references (i.e. - the north of river in a square box top-right and
  // the south of river in a square box due left on warrens)"; 11-16: "when you go to the warrens it lists two, and the one for the guano mine - boxed and placed sort of the way we do
  // the mission arrows, on the screen in the general direction of the bunkhouse"). Each bunkhouse on the floor (M.INNS, its door in marks.doors: def.bunks) its own box of words
  // while the floor's first card is up, placed as the JOURNAL's arrow is (js/hours.js C.paintPin: the door's square put on the screen and held inside it) -- over its door when the
  // door is in sight, else at the screen's edge on the line from the party toward it -- under the cards, over the foot lines, a gold point on its edge toward the door. The card's
  // fade is theirs, and they go with it (js/roam.js R.script sets B.bunkBox; R.paintOver draws them)
  M.BUNKBOX = { w: 112, m: 6, gap: 4, foot: 34, lift: 26 };
  M.bunksOn = function (doors) { return Object.keys(M.INNS).filter(function (k) { return doors && doors[k]; }).map(function (k) { return { id: k, at: doors[k].slice() }; }); };
  M.bunkWords = function (k, f) { // (the sign's words, short for a box: the name, what it is, the price and why, the watch -- "A bunk for the night" not said after "a flop for the night")
    var inn = M.INNS[k], nm = inn.name.split(': '), p = inn.price(f || {});
    return ['{y}' + nm[0] + '{/}'].concat(nm[1] ? [nm[1].charAt(0).toUpperCase() + nm[1].slice(1) + '.'] : [], ['A bunk, ' + (p ? p + ' sp' : 'free') + ' (' + inn.why(f || {}) + ').', 'No watch: the staff keep the door.']);
  };
  M.cardsFoot = function (B) { // (the bottom of the cards at the top, as js/ui.js cards() stacks them: from 15, a line 9, 5 more and 2 between)
    var y = 15; (B.cards || []).forEach(function (c) { var n = 0; c.lines.filter(function (l) { return l; }).forEach(function (l) { n += D.textWidth(l) > D.W - 18 ? D.wrap(l, D.W - 18).length : 1; }); y += n * 9 + 5 + 2; }); return y;
  };
  M.bunkBoxes = function (B) {
    var def = D.roam && D.roam.def, R0 = B && B.roam, bx = B && B.bunkBox; if (!def || !def.bunks || !def.bunks.length || !R0 || !R0.token || !bx || bx.key !== def.key || (B.cards || []).indexOf(bx.card) < 0) return [];
    var Z = M.BUNKBOX, iso = D.iso, f = R0.flags || {}, out = [], scr = function (x, y) { var c = iso.center(x, y, (B.map && B.map.gz ? B.map.gz(x, y) : 0) + 16); return iso.toScreen(c.x, c.y); };
    var top = M.cardsFoot(B) + Z.gap, bot = D.H - Z.foot, o = scr(R0.token.x, R0.token.y);
    def.bunks.forEach(function (b) {
      var lines = []; M.bunkWords(b.id, f).forEach(function (l) { (D.textWidth(l) > Z.w - 10 ? D.wrap(l, Z.w - 10) : [l]).forEach(function (s) { lines.push(s); }); });
      var w = Z.w, h = lines.length * 9 + 6, p = scr(b.at[0], b.at[1]), x0 = Z.m, x1 = D.W - Z.m - w, y0 = top, y1 = Math.max(top, bot - h), bx0, by0, seen = p.x >= Z.m && p.x <= D.W - Z.m && p.y >= top && p.y <= bot;
      if (seen) { bx0 = p.x - w / 2; by0 = p.y - Z.lift - h; if (by0 < y0) by0 = p.y + Z.lift / 2; } // (in sight: over its door, as the arrow stands over the square it marks -- under it when the cards leave no room over it)
      else { // (out of sight: on the line from the party toward it, as far as the box goes and stays on the screen -- the arrow held at the edge)
        var ox = Math.max(x0 + w / 2, Math.min(x1 + w / 2, o.x)), oy = Math.max(y0 + h / 2, Math.min(y1 + h / 2, o.y)), dx = p.x - ox, dy = p.y - oy, t = 1;
        if (dx > 0) t = Math.min(t, (x1 + w / 2 - ox) / dx); else if (dx < 0) t = Math.min(t, (x0 + w / 2 - ox) / dx);
        if (dy > 0) t = Math.min(t, (y1 + h / 2 - oy) / dy); else if (dy < 0) t = Math.min(t, (y0 + h / 2 - oy) / dy);
        bx0 = ox + dx * Math.max(0, t) - w / 2; by0 = oy + dy * Math.max(0, t) - h / 2;
      }
      bx0 = Math.round(Math.max(x0, Math.min(x1, bx0))); by0 = Math.round(Math.max(y0, Math.min(y1, by0)));
      out.forEach(function (q) { if (bx0 < q.x + q.w + 2 && bx0 + w + 2 > q.x && by0 < q.y + q.h + 2 && by0 + h + 2 > q.y) by0 = by0 + h / 2 >= q.y + q.h / 2 ? q.y + q.h + Z.gap : q.y - h - Z.gap; }); // (two the same way: one under the other)
      by0 = Math.round(Math.max(y0, Math.min(y1, by0)));
      out.push({ id: b.id, x: bx0, y: by0, w: w, h: h, lines: lines, to: [Math.round(p.x), Math.round(p.y)], seen: seen });
    });
    return out;
  };
  M.paintBunks = function (ctx, B) {
    var bs = M.bunkBoxes(B); if (!bs.length) return;
    var c = B.bunkBox.card, age = B.t - c.t0, fade = c.life - age < 30 ? Math.max(0, (c.life - age) / 30) : 1, RP = function (r, i) { return D.PAL.ramps[r][i]; };
    ctx.save(); ctx.globalAlpha = fade;
    bs.forEach(function (b) {
      ctx.fillStyle = 'rgba(10,8,16,.86)'; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.strokeStyle = RP('silver', 3); ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1); // (the card's look: the words the card had, moved)
      b.lines.forEach(function (l, k) { D.text(ctx, l, b.x + 5, b.y + 4 + k * 9, RP('bone', 1)); });
      var mx = b.x + b.w / 2, my = b.y + b.h / 2, dx = b.to[0] - mx, dy = b.to[1] - my; if (Math.abs(dx) <= b.w / 2 && Math.abs(dy) <= b.h / 2) return; // (its door under it: no point)
      var s = Math.min(dx ? (b.w / 2) / Math.abs(dx) : Infinity, dy ? (b.h / 2) / Math.abs(dy) : Infinity); // (where the line from its middle to the door leaves the box: the JOURNAL's arrow there, turned to the door)
      // (the arrow's gold and its dark rim, drawn longer and narrower than the JOURNAL's: the JOURNAL's wide one turned to a slant lies one side flat and reads as pointing down)
      ctx.save(); ctx.translate(Math.round(mx + dx * s), Math.round(my + dy * s)); ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2); ctx.translate(0, 9);
      ctx.fillStyle = '#1a1206'; ctx.beginPath(); ctx.moveTo(-5, -9); ctx.lineTo(5, -9); ctx.lineTo(0, 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = D.WIN8.gold; ctx.beginPath(); ctx.moveTo(-3, -8); ctx.lineTo(3, -8); ctx.lineTo(0, 5); ctx.closePath(); ctx.fill(); ctx.restore();
    });
    ctx.restore();
  };
  var signName0 = T.signName;
  T.signName = function (id) {
    var inn = M.INNS[id]; if (!inn) return signName0.apply(this, arguments);
    var B = D.battle, f = (B && B.roam && B.roam.flags) || {};
    return { name: inn.name, who: M.priceLine(inn, f).split('. ')[0] };
  };
  M.LINES.bunk = { ask: 'A bunk for the night? ', sleep: 'The bunks fill with the shift coming off; somebody snores through the lot. Nobody stands a watch -- the staff keep the door.', morning: 'Morning, and the camp\'s bell.', poor: 'Not without the silver.' }; // (invented.json toplevels-bunkhouses)
  // A BUNK'S TWO RESTS (11-05, the rests-and-waits seat, the lanes desk's lean 4 on Griz's "please to all leans" -- his 11-05 note at the Warrens' mouth camp, verbatim: "no short
  // rest at bunk, no menu wait 'next bell' 'short rest' - bunk cost how many hours?"): the bunk's price for either, and the hours on the choice -- the long rest the SRD's eight from
  // lying down, as the town's beds since f06739c (it went on to the next morning), the short rest an hour, the hit dice spent (js/house.js H.shortRestOnFloor). The long rest
  // first, as it was. What the party wakes to by the hour it wakes at: the bunk's own morning, or these (the seat's drafts, invented.json rests-bunk-hours)
  M.BUNK = { restHours: 8 };
  M.LINES.bunk.ask = 'A bunk? ';
  M.LINES.bunk.short = 'An hour on a bunk with your boots off, the camp going about its business outside.';
  M.LINES.bunk.wake = { AFTERNOON: 'Afternoon: daylight in the cracks of the boards, and the bunks round you empty.', DUSK: 'Dusk: the lamp being lit by the door, the night shift pulling its boots on.', NIGHT: 'Night: a hooded lamp by the door, and somebody snoring two bunks down.' };
  // (one long rest in 24 hours -- RULED 11-05, Griz: "For the bunk and campfire long-rests we can grey it out and tell them to 'wait' (til bell x?) to benefit from another long rest":
  // js/house.js H.longOpen -- inside them the bunk's and the fire's LONG REST greyed, the hour it opens at on the ask, M > WAIT's TILL A LONG REST to it; short rests untouched)
  M.longWhy = function (hours) { var H = D.house; return H && H.longWhy ? H.longWhy(hours, 'M > WAIT till then') : ''; };
  M.bunkOpts = function (p) { var H6 = D.hours; return H6 && H6.restOffers ? H6.restOffers({ hours: M.BUNK.restHours, price: p, shortPrice: p }).opts : ['LONG REST: ' + M.BUNK.restHours + ' HOURS', 'SHORT REST: AN HOUR', 'LEAVE']; }; // (THE REST OFFERS, 11-16: js/hours.js H16.restOffers)
  M.inn = function* (sc, B, inn) {
    var st = sc.st, f = st.flags, p = inn.price(f), H6 = D.hours, head = M.LINES.bunk.ask + '(' + (p ? p + ' sp, ' : 'free, ') + inn.why(f) + ')', again = false;
    yield sc.say(inn.say || M.words(B, inn.id));
    while (true) { // (THE REST OFFERS, RULED 11-16, "1 rest options everywhere as above": js/hours.js H16.restOffers; WAIT TILL A LONG REST asks again after, "A long rest now?")
      var o = H6.restOffers({ hours: M.BUNK.restHours, price: p, shortPrice: p }), a = yield sc.ask((again ? H6.REST.again : head) + (o.why ? ' ' + o.why : ''), o.opts), id = o.idOf(a);
      if (id === 'wait') { yield sc.say(H6.placeTill(B, M.BUNK.restHours)); again = true; continue; } // (the wait is free: a bunk is paid for its rest)
      if (id !== 'long' && id !== 'short') return false; // (the greyed LONG REST never lands: refused on its button, js/counter.js o.off)
      if (p && st.silver() < p) { D.sfx('error'); yield sc.say(M.LINES.bunk.poor); return false; }
      if (p) { st.silver(-p); D.sfx('coin'); }
      if (id === 'short') { yield sc.say([M.LINES.bunk.short].concat(M.shortRestHere(B))); return false; } // (the hour on the bunk, said on its own screen as the inn's by the fire)
      yield sc.say(inn.sleep || M.LINES.bunk.sleep);
      return true;
    }
  };
  // the night slept, on the house's one sleep for a floor (js/house.js H.sleepOnFloor -- 10-22, Griz: "3 move to whole mornings"): in the house the floor's party into the
  // save, THE WORLD's clock eight hours on (M.BUNK, 11-05 -- it went to the next morning) and the long rest on the save; on the test door the four rested in place, the floor's
  // hour eight on; then the first game's whole morning -- the picks, the night's bonds, the day's spells, the save where the floor keeps one -- with this place's own morning
  // on its card when it is the morning they wake to (M.wakeAt's word for the hour, as the Glowseep's fire)
  M.sleep = function* (B, inn) {
    var house = !!(D.roam.house() && D.house && D.house.playing), h1 = (M.hourNow(D.roam.q, B) + M.BUNK.restHours) % 24, wk = M.wakeAt(h1);
    if (!house) B.roam.hour = h1;
    yield* D.house.sleepOnFloor(B, { line: wk.title === 'MORNING' ? (inn && inn.morning) || M.LINES.bunk.morning : M.LINES.bunk.wake[wk.title], title: wk.title, hours: M.BUNK.restHours, music: 'inn', before: function () { M.lightNow(B); } }); // (before: the floor at the waking hour -- a sky floor's night gone: M.skyAt)
  };
  // THE CLOCK ON, QUIETLY (11-05, the rests-and-waits seat): an hour's short rest at a fire, a bunk or a bar, and WAIT (js/hours.js H16.waitPlay), say what passed on one card or
  // screen of their own -- so the clock moves here without M.pass's cards: THE WORLD's in the house, the floor's own hour on a test door (M.hourNow's rule); the Lights whose hour
  // is up as lines (js/house.js H.lightsOut). The floor laid for the hour is the caller's (M.lightNow, or the street's turn)
  M.clockOn = function (B, hrs) {
    var W = D.world, S = W && W.state && W.state(), H = D.house, inHouse = !!(H && H.playing && S && S.t != null);
    if (inHouse) { S.t += hrs; W.save(); } else B.roam.hour = (((M.hourNow(D.roam.q, B) + hrs) % 24) + 24) % 24;
    return inHouse && H.lightsOut ? H.lightsOut(B) : [];
  };
  // an hour's short rest where the party stands (a bunk, the crews' fire): the clock an hour on, the rest, the floor laid for the hour -- the lines to say
  M.shortRestHere = function (B) { var lo = M.clockOn(B, 1), ls = D.house.shortRestOnFloor(B), ln = M.lightNow(B); return ls.concat(lo, ln ? [ln] : []); };

  // ---------------------------------------------------------------- THE GLOWSEEP (10-21 night, Griz to the desk, on the top levels seat's five leans: "Go on the Glowseep - run with
  // its leans for all, including the time-slowing but that might be adjusted. Thematically correct"; his first word on it, "he hung out with them where they worked and they walked
  // together after, possible watch-less camp location with roam (with associated timeslow) that allows player grinding"). The light-crews' ground by the mile (TarlynsPit/wiki/
  // glowseep.md): the bog's margin, its moss beds and the drain south to Halfway Lake, the three veterans' camp by the road. A camp with no watch (the crews' fire, free); the
  // Glowseep's own fights (content/encounters.json glowseep) at the floor's rate, never run out, more by night and the wisp only by night; THE WORLD's clock moving as the party
  // walks and fights there. Its tuning, one place:
  M.SEEP = {
    squaresPerHour: 150, // (walked on the floor: an hour of THE WORLD's clock)
    fightHours: 0.25,    // (each fight: fifteen minutes since 10-28 later, his "fights should burn 15 minutes instead of an hour of worldtime" -- js/world.js W.FIGHT_HOURS)
    nightRate: 0.5,      // (by night the fights come twice as often: the table's rate halved)
    nightWeigh: 2,       // (by night the stirges and the wisp weigh twice)
    dayHour: 12,         // (the test door's hour, with no THE WORLD under it; &hour= sets it)
    restHours: 8         // (a long rest at the crews' fire: the SRD's eight hours on the clock, not on to the morning -- 10-27, his "I can't repeatedly sleep to get back to night time")
  };
  // the seat's draft of the ground (his paint later): 40 x 28, north up, the mile down the east side (in and out by it north, south and east), the camp by it
  M.SEEP_ROWS = [
    '~~~rrrww~~~~::::""""*""""":::::""",,""""', '~~~::::ww~~~::::"""""""""":::::""",,""""', '~~~:*::ww~~:::::::*"""""""***""""",,""""', '~~~:::::ww~:r"""rrr::r:::::"*""""",,""""',
    '~~~::rrrww~r*"""r:~::::rrr""*""""",,""""', '~~~r::rrww:r:"""r:~~:::rrr""*""""",,""""', '~~~r::**wwrr:"I":::rr::rr"""*""""",,""""', '~rrrr:**wwrr*::::::::""""""""""""",,""""',
    '::**rr**wwrrr**:rr""""""""","""",",,""""', 'rrr:rr*:wwr:rrrrr"""""I""",k"""k"",,""""', 'rrr:::::wwr:rrrrr"*""""""""""",""",,""""', 'rr::::::ww:rrr::rrrr""*""""""o,,,I,,""""',
    '::::::*r~~::r::::::rr**"""I",",,,,,,""""', '::*::::r~~:::::::rrr::rr""",""""k",,""""', 'r**::::r:ww::::::rrr::r:"","""t,"",,""""', 'rrrr::::rww::::::rr:r:::""""I",""",,""""',
    'rrrr::*:rww::rr****:r:"""***"""""",,""""', '::r:rr::rww:""""":*I""""""*""""""",,""""', '**r:rr::rrww""""""*"""""""*""""""",,""""', '~rr:rr::*rww""""":::"""""""""""""",,""""',
    '~~rrrr::*r*wwrrrrrrrrrrr"""""""""",,""""', '~~r:::::"""ww:::::::::::rrr"*""""",,""""', '~~~:rr::"""Iwwr:::*:::rr::**r**""",,""""', '~~~:rr::"""rwwr:::*::::::::*r**""",,""""',
    '~~~~rrr:r"*r*ww:::*:rr::rrrr*""""",,""""', '~~~~~rrr:rr::ww::rr:::rrrrrr:""""",,""""', '~~~~~~~r::*::ww:***"""*""""""""""",,""""', '~~~~~~~~r:::::ww:"""""*""""""""""",,""""'
  ];
  M.SEEP_LEGEND = { '~': 'pool', 'w': 'deep', ':': 'mud', 'r': 'reeds', '*': 'glowmoss', '"': 'grass', ',': 'road', 'k': 'tent', 'I': 'lamp', 't': 'stump', 'o': 'firepit' };
  M.SEEP_FIRE = [29, 11]; M.SEEP_BOG = [0, 0, 26, 28]; // (the crews' fire pit; the bog the fights come in -- not the camp, not the road)
  // the three veterans (their names OPEN by his ruling, 09-09): at the camp by day, asleep or near it; out at the moss beds with their poles by night (invented.json toplevels-seep-crew)
  M.CREW = [{ id: 'seepcrew1', name: 'The eldest of the three', day: [28, 12], night: [15, 7] }, { id: 'seepcrew2', name: 'A pole-hand', day: [31, 12], night: [21, 10] }, { id: 'seepcrew3', name: 'The quiet one', day: [30, 13], night: [18, 17] }];
  M.NAMES = {}; M.CREW.forEach(function (c) { M.NAMES[c.id] = c.name; });
  var W8tod = function (h) { return D.world && D.world.todAt ? D.world.todAt(h) : (h < 5 || h >= 20 ? 'night' : 'day'); };
  M.night = function (h) { return W8tod(h) === 'night'; };
  // the hour now: THE WORLD's clock under the house (or a door from THE WORLD), else the test door's own (&hour=, kept on the floor as it passes)
  M.hourNow = function (q, B) { var W = D.world, S = W && W.state && W.state(); if (S && S.t != null && D.house && D.house.playing) return W.hour(); var R0 = B && B.roam, m = /[?&]hour=(\d+(?:\.\d+)?)/.exec(q || ''); return R0 && R0.hour != null ? R0.hour : m ? (+m[1]) % 24 : M.SEEP.dayHour; }; // (&hour=21.25: a test door's hour to the minute, as a crossing carries a fight's quarter -- M.cross, 10-30)
  // the first game's shape of a map (M.floor reads it as it reads theirs) for the hour: the crew where the hour puts them, the bog's fights by day or by night, by night the dark and its lights
  M.seepMap = function (hour) {
    var nt = M.night(hour), lights = [{ id: 'seepfire', kind: 'map', x: M.SEEP_FIRE[0], y: M.SEEP_FIRE[1], bright: 10, dim: 10, color: 'fire', flame: true, seep: true }];
    if (nt) M.SEEP_ROWS.forEach(function (r, y) { for (var x = 0; x < r.length; x++) { var c = r.charAt(x); if (c === 'I') lights.push({ id: 'seeppole' + x + '_' + y, kind: 'map', x: x, y: y, bright: 5, dim: 10, color: 'fire', flame: true, seep: true }); else if (c === '*' && (x + y) % 3 === 0) lights.push({ id: 'seepmoss' + x + '_' + y, kind: 'map', x: x, y: y, bright: 0, dim: 5, color: 'glow', flame: false, seep: true }); } });
    return { id: 'glowseep', name: 'The Glowseep', rows: M.SEEP_ROWS, legend: M.SEEP_LEGEND, music: 'field', exits: { north: 1, east: 1, south: 1 }, dark: nt, lights: lights,
      npcs: M.CREW.map(function (c) { var p = nt ? c.night : c.day; return { id: c.id, x: p[0], y: p[1], look: 'oldhand', dir: 'down' }; }),
      triggers: [{ id: 'seepfire', rect: [M.SEEP_FIRE[0], M.SEEP_FIRE[1], 1, 1], on: 'use', script: 'seepFire' }],
      zones: [{ zone: nt ? 'glowseep_night' : 'glowseep_day', rect: M.SEEP_BOG.slice() }], chests: [] };
  };
  // the Glowseep's fights by the hour: its table by day without the wisp; by night all of it, the stirges and the wisp weighed up, coming faster (M.SEEP)
  (function () {
    var E = (DS.DATA && DS.DATA.encounters) || {}, Z = E.glowseep; if (!Z) return;
    var wisp = function (g) { return g.e.some(function (x) { return x[0] === 'wisp'; }); }, up = function (g) { return g.e.some(function (x) { return x[0] === 'wisp' || x[0] === 'stirge'; }); };
    E.glowseep_day = Object.assign({}, Z, { groups: Z.groups.filter(function (g) { return !wisp(g) && !g.night; }) }); // (g.night, 11-14: the table's night-only groups -- the shambling mound)
    E.glowseep_night = Object.assign({}, Z, { rate: Z.rate.map(function (r) { return Math.max(4, Math.round(r * M.SEEP.nightRate)); }), groups: Z.groups.map(function (g) { return up(g) ? Object.assign({}, g, { w: (g.w || 1) * M.SEEP.nightWeigh }) : g; }) });
  })();
  M.LINES.seep = {
    night: 'Night comes down on the Glowseep: the moss lights, and the crews go out with their poles.', day: 'Day on the Glowseep: the moss goes dull, and the crews come in to sleep.',
    fire: 'The Veterans keep Watch.', sleep: 'You sleep by the crews\' fire. Somebody comes in off the bog, and nobody wakes you.', morning: 'Morning over the seep. The moss has gone back to green.',
    noon: 'Day over the seep: the moss gone dull, and the crews in and asleep round the fire.', dark: 'Night over the seep: the moss lit, and the crews gone out with their poles.'
  }; // (invented.json toplevels-seep-crew)
  // what the party wakes to after a long rest by the clock (M.SEEP.restHours): the card's word and the seep's line by the hour (the morning's, js/house.js H.Morning's title)
  M.wakeAt = function (h) { return M.night(h) ? { title: 'NIGHT', line: M.LINES.seep.dark } : h < 11 ? { title: 'MORNING', line: M.LINES.seep.morning } : { title: h < 17 ? 'AFTERNOON' : 'DUSK', line: M.LINES.seep.noon }; };
  M.CREW_LINES = { // (the seat's drafts: invented.json toplevels-seep-crew -- the laugh is the realm's, Aurdin I: "And don't go into debt," all three laughing)
    seepcrew1: { day: ['"Day\'s for sleeping. The moss doesn\'t show till dark, and the bog\'s worse by day than it looks."'], night: ['"Pole up, not out. You hold it over the moss and it tells you where it\'s thick."'],
      aurdin: ['"The evoker! You walked up the mile with us, the morning after the dark. Still got all your fingers?"'] },
    seepcrew2: { day: ['"Rillo buys at his shed in town, by the clean warehouse. Tell him the seep sent you and he\'ll weigh you honest."'], night: ['"That light out past the far pool? Not one of ours. Don\'t go after it."', 'He doesn\'t look at it again.'] },
    seepcrew3: { day: ['"Nobody owns a crop till it\'s picked. That\'s the whole of it."', '"And don\'t go into debt." The other two laugh; nobody says why.'], night: ['The quiet one keeps working, and only nods.'] }
  };
  M.CREW.forEach(function (c) {
    M.SCENES[c.id] = function* (sc, B) {
      var Ls = M.CREW_LINES[c.id], nt = M.night(D.roam.def.hour), au = sc.st.party.some(function (hh) { return (hh.key || hh.id) === 'aurdin' && !hh.dead; });
      yield sc.say((au && Ls.aurdin && !nt ? Ls.aurdin : []).concat(nt ? Ls.night : Ls.day));
    };
  });
  // the crews' fire where a keeper's portrait stands (the counter screen's box, js/counter.js o.pic): the bog round it by night, the moss lit on the mud, the fire's glow, and
  // the art desk's fire (ART-113's `campfire`, its four frames) three times up -- the code's own flames where the atlas is not in (a bench)
  M.FIREPIC = { k: 3, moss: [[0.12, 0.3], [0.24, 0.62], [0.08, 0.84], [0.8, 0.38], [0.9, 0.7], [0.7, 0.9], [0.36, 0.92], [0.6, 0.66], [0.18, 0.5], [0.86, 0.52]] };
  M.firePic = function (ctx, x, y, w, h, t, cy) {
    var mx = x + w / 2, fy = cy - 8, fl = 0.85 + 0.15 * Math.sin(t / 5) * Math.sin(t / 13), P = M.FIREPIC;
    var g = ctx.createLinearGradient(0, y, 0, cy); g.addColorStop(0, '#03040a'); g.addColorStop(1, '#0e1420'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#16110b'; ctx.fillRect(x, cy - 52, w, 52); // (the mud by the fire)
    P.moss.forEach(function (q, i) { var a = 0.35 + 0.25 * Math.sin(t / 40 + i * 1.7); ctx.fillStyle = 'rgba(126,224,138,' + a.toFixed(2) + ')'; ctx.fillRect(Math.round(x + q[0] * w), Math.round(cy - 52 + q[1] * 48), 3, 2); });
    var rg = ctx.createRadialGradient(mx, fy - 18, 4, mx, fy - 18, 96); rg.addColorStop(0, 'rgba(255,176,88,' + (0.5 * fl).toFixed(3) + ')'); rg.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = rg; ctx.fillRect(x, y, w, h);
    var p = D.topview && D.topview.piece ? D.topview.piece('campfire', Math.floor(t / 8) % 4, 'seep') : null;
    if (p) { var sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(p.im, p.x, p.y, p.w, p.h, Math.round(mx - p.ax * P.k), Math.round(fy - p.ay * P.k), p.w * P.k, p.h * P.k); ctx.imageSmoothingEnabled = sm; return true; }
    ctx.fillStyle = '#5a4a3a'; [-30, -12, 12, 30].forEach(function (dx) { ctx.fillRect(mx + dx - 6, fy - 6, 12, 7); }); // (the ring of stones)
    [['#c83a12', 26, 50], ['#f08a1c', 18, 38], ['#ffe070', 9, 22]].forEach(function (f, i) { var hh = f[2] * fl + 4 * Math.sin(t / 3 + i); ctx.fillStyle = f[0]; ctx.beginPath(); ctx.moveTo(mx - f[1], fy); ctx.quadraticCurveTo(mx - f[1] * 0.4, fy - hh * 0.6, mx + Math.sin(t / 4 + i) * 3, fy - hh); ctx.quadraticCurveTo(mx + f[1] * 0.4, fy - hh * 0.6, mx + f[1], fy); ctx.closePath(); ctx.fill(); });
    return true;
  };
  // a bunkhouse where a keeper's portrait stands (10-29, Griz, NOTES 1846Z at the Guano Galleries' mouth: "Empty Portraits - i.e. bunkhouse - show a bed as we did campfire for
  // glowseep"): the room by its hooded lamp -- plank floor, the dark wall, the lamp's glow -- and the art desk's bunk (ART-112's `crew_bunk`, the mines' top-down tiles) three times
  // up; a bunk by the code where the atlas is not in (a bench). Every bunkhouse's screen (M.INNS: the Warrens' flop and barns, the Galleries' hands' bunkhouse)
  M.BUNKPIC = { k: 3 };
  M.bunkPic = function (ctx, x, y, w, h, t, cy) {
    var mx = x + w / 2, fy = cy - 10, fl = 0.9 + 0.1 * Math.sin(t / 7) * Math.sin(t / 17), P = M.BUNKPIC;
    var g = ctx.createLinearGradient(0, y, 0, cy); g.addColorStop(0, '#07060a'); g.addColorStop(1, '#151018'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#2a1c12'; ctx.fillRect(x, cy - 70, w, 70); // (the plank floor)
    ctx.fillStyle = '#20150d'; for (var py = cy - 70; py < cy; py += 10) ctx.fillRect(x, py, w, 1);
    var lx = x + w - 26, ly = y + 30, rg = ctx.createRadialGradient(lx, ly, 3, lx, ly, 120); rg.addColorStop(0, 'rgba(255,196,110,' + (0.42 * fl).toFixed(3) + ')'); rg.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = rg; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#3a2e22'; ctx.fillRect(lx - 1, y, 2, ly - y - 6); ctx.fillStyle = '#1a1410'; ctx.fillRect(lx - 5, ly - 6, 10, 9); ctx.fillStyle = 'rgba(255,214,140,' + (0.85 * fl).toFixed(2) + ')'; ctx.fillRect(lx - 3, ly - 2, 6, 3); // (the hooded lamp on its chain)
    var p = D.topview && D.topview.piece ? D.topview.piece('crew_bunk', 0, 'mine') : null;
    if (p) { var sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(p.im, p.x, p.y, p.w, p.h, Math.round(mx - p.ax * P.k), Math.round(fy - p.ay * P.k), p.w * P.k, p.h * P.k); ctx.imageSmoothingEnabled = sm; return true; }
    ctx.fillStyle = '#4a3220'; ctx.fillRect(mx - 52, fy - 120, 8, 120); ctx.fillRect(mx + 44, fy - 120, 8, 120); // (the posts)
    [fy - 112, fy - 46].forEach(function (by) { ctx.fillStyle = '#5c4028'; ctx.fillRect(mx - 52, by, 104, 10); ctx.fillStyle = '#8a7a62'; ctx.fillRect(mx - 44, by - 8, 88, 9); ctx.fillStyle = '#b8a888'; ctx.fillRect(mx - 42, by - 8, 20, 6); }); // (two bunks, a blanket and a pillow each)
    return true;
  };
  // the crews' fire (his "watch-less camp location"): a long rest with no watch, free -- the house's night (M.sleep), and the light the morning brings. One box (10-27, his eye
  // on it: "Use a campfire where you're waiting for an NPC portrait and "the Veterans keep Watch" is cleaner version on the sleep text box. Call sleep long rest. 'ok' box is
  // superlative"): the fire in the portrait's place (M.firePic), his words over LONG REST and LEAVE, and no box before them to OK
  // (and a SHORT REST beside it -- 11-05, the rests-and-waits seat, the lanes desk's lean 3 on Griz's "please to all leans": his 11-05 note at the Glowseep, verbatim, "no 'wait'
  // menu short rest, no short rest option on the campfire", and the Tuesday notes' 27, "Short Rest - Tents being required is excessive ... Additional opportunities, as an
  // option at Glowseep campfire for one": an hour by the fire, the hit dice spent, said on the fire's own screen; the hours on both choices, his "bunk cost how many hours?")
  M.LINES.seep.short = 'An hour by the crews\' fire, boots to the coals. The Veterans keep Watch.';
  M.seepFire = function* (B) {
    var go = yield* M.talk(B, 'seepcrew1', function (sc) { return (function* () { var H6 = D.hours, again = false; while (true) { var o = H6.restOffers({ hours: M.SEEP.restHours }), a = yield sc.ask([again ? H6.REST.again : M.LINES.seep.fire].concat(o.why ? [o.why] : []), o.opts), id = o.idOf(a); if (id === 'wait') { yield sc.say(H6.placeTill(B, M.SEEP.restHours)); again = true; continue; } if (id === 'short') yield sc.say([M.LINES.seep.short].concat(M.shortRestHere(B))); return id === 'long'; } /* (THE REST OFFERS, 11-16: js/hours.js H16.restOffers) */ })(); }, 'The crews\' fire', M.firePic);
    if (!go) return;
    B.card(D.roam.wrap([M.LINES.seep.sleep]), 200); yield 30;
    // a long rest by the clock (10-27, his "sleeping doesnt' seem to be a long rest, I can't repeatedly sleep to get back to night time"): the SRD's eight hours on THE WORLD's
    // clock (the test door's own), not on to the morning -- each sleep the long rest again, and three round to the hour it began, the night's fights with it
    var R0 = B.roam, house = !!(D.roam.house() && D.house && D.house.playing), h1 = (M.hourNow(D.roam.q, B) + M.SEEP.restHours) % 24, wk = M.wakeAt(h1);
    if (!house) R0.hour = h1;
    // the floor's day or night laid as the clock lands, before the morning's picks (10-29, Griz: "time change post rest happens visually after selecting the days spells and such,
    // feels like that visual change should land beforehand"): the morning is drawn over the floor, which stood at night behind it till its last pick; its card after
    var ln = null;
    yield* D.house.sleepOnFloor(B, { line: wk.line, title: wk.title, music: 'inn', hours: M.SEEP.restHours, before: function () { ln = M.lightNow(B); } });
    if (ln) { D.sfx('popup'); B.card(D.roam.wrap([ln]), 300); yield 20; }
  };
  // THE WORLD's clock on the floor: an hour each M.SEEP.squaresPerHour squares walked and each fight; the floor laid again when day turns to night or back
  // (a floor's own `rate` where it has one: Web Gulch's 300 squares an hour, js/gulch.js)
  // THE ROAM CLOCK BY THE VIEW (RULED 10-29 night, Griz to the lanes desk: "Lenient time per square walked on top down roams, clock by event on iso roams (to include the new
  // dwarven road)"): every mine floor runs it now, not the clocked ones only. A floor drawn from above spends the hour as the party walks it -- Silverton's street's rate (js/hours.js
  // H16.FT_HOUR, by the floor's feet a square: 500 squares an hour at 30 ft), or the floor's own where it has one (the Glowseep's M.SEEP); a floor on the grid's diamonds (def.iso:
  // the deep gallery, Web Gulch, and any iso roam to come -- the dwarven road) spends nothing by the walk, only by its events. A fight is fifteen minutes on every floor
  // (js/world.js W.FIGHT_HOURS), counted at the next step; a rest is the bed's own (M.sleep, M.seepFire)
  M.walkFt = function () { return (D.hours && D.hours.FT_HOUR) || 15000; };
  // (the Wet too, since 10-30, Griz's "3 yes, and I just played the wet last night": the house's floor since 10-22, on the diamonds -- its fights, the Settling and the Keeper
  // among them, fifteen minutes each, its walk nothing)
  M.isoFloor = function (def) { return !!(def && (def.iso || (def.wet === true && def.view !== 'top'))); };
  M.tick = function* (B) {
    var R0 = B.roam, def = D.roam.def, iso = M.isoFloor(def), C = (M.FLOORS[def.key] || {}).rate || (def.clock ? M.SEEP : null), hrs = 0;
    if (!iso && C) { R0.clockSq = (R0.clockSq || 0) + 1; if (R0.clockSq >= C.squaresPerHour) { R0.clockSq = 0; hrs++; } }
    else if (!iso) {
      if (R0.hourFt == null) { var wk = /[?&]walked=(\d+)/.exec(D.roam.q || ''); R0.hourFt = wk ? (+wk[1]) * (def.ft || 30) : 0; } // (&walked=N on a test door: N squares of the hour walked already -- the walk into the next hour shown, 10-30)
      R0.hourFt = (R0.hourFt || 0) + (def.ft || 30); if (R0.hourFt >= M.walkFt()) { R0.hourFt -= M.walkFt(); hrs++; } }
    if ((R0.fights || 0) > (R0.clockFights || 0)) { hrs += ((R0.fights || 0) - (R0.clockFights || 0)) * ((C && C.fightHours) || (D.world && D.world.FIGHT_HOURS) || 0.25); R0.clockFights = R0.fights; }
    if (hrs) yield* M.pass(B, hrs);
  };
  M.pass = function* (B, hrs) {
    var W = D.world, S = W && W.state && W.state(), R0 = B.roam;
    if (D.roam.house() && S && S.t != null) { S.t += hrs; W.save(); } else R0.hour = ((R0.hour != null ? R0.hour : D.roam.def.hour != null ? D.roam.def.hour : M.hourNow(D.roam.q, B)) + hrs) % 24; // (a floor with no hour of its own, the Wet's test door: the door's)
    var lo = D.roam.house() && D.house.lightsOut ? D.house.lightsOut(B) : []; if (lo.length) B.card(D.roam.wrap(['{g}' + lo.join(' ') + '{/}']), 220); // (a Light's hour up on the floor: js/house.js H.lightsOut, 10-28)
    yield* M.light(B);
  };
  // day or night as the hour now has it: if it changed, the floor laid again (its dark, its lights, its fights, the crew where the hour puts them) and said
  // (a floor's own phases and their words where it has them: Web Gulch's noon besides its night, js/gulch.js)
  M.seepPhase = function (h) { return M.night(h) ? 'night' : 'day'; };
  M.seepLine = function (h) { return M.night(h) ? M.LINES.seep.night : M.LINES.seep.day; };
  M.light = function* (B) { var ln = M.lightNow(B); if (!ln) return; D.sfx('popup'); B.card(D.roam.wrap([ln]), 300); yield 20; };
  M.lightNow = function (B) { // (the laying alone, and its line to say -- null when the phase holds)
    var def = D.roam.def, h = M.hourNow(D.roam.q, B), F = M.FLOORS[def.key] || {}, ph = F.phase || M.seepPhase; if (!def.clock || ph(h) === ph(def.hour)) { def.hour = h; M.skyAt(def, h); return null; }
    M.relay(B, h, true);
    return (F.phaseLine || M.seepLine)(h);
  };
  // THE SKY OVER THE MOUTHS (10-29 night, the house seat, on Griz's "Silverton at night = morning in warrens by the time you get there?" -- his meaning, "is time being held
  // properly and applied to locations other than silverton', experienced as leaving by the silverton shortcut entrance to warrens at night and arriving south side warrens
  // entrance in daylight"): the hour was held -- the feed track spends none (M.cross), and the floor is laid at THE WORLD's hour (M.hourNow) -- but a floor open to the sky
  // drew no night: only Silverton's street had one (js/hours.js H16.paintNight). A floor `outdoors` (M.FLOORS: the Warrens' mouth camp, the Galleries' mouth) is drawn by its
  // hour as the street is -- night a dark wash cut away in pools at its lamps and lanterns and round the party, dusk a warm one -- and its hello and the HUD name the hour. The
  // hour holds on it as on every roam floor without a clock (his 10-21: "roams don't until mission completion"), and a bunk's night brings the morning onto it (M.sleep)
  M.skyAt = function (def, h) { if (!def || !def.outdoors) return; var tod = W8tod(h); def.night = tod === 'night'; def.dusk = tod === 'dusk'; };
  M.skyLamps = function (r8, leg, doors) { // (its lamps and lanterns, and a lamp at each door's step -- the bunkhouses kept by their staff -- as the street's doors are lit)
    var out = []; r8.forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (/^(lantern|lamp)$/.test(leg[r.charAt(x)] || '')) out.push({ x: x, y: y }); });
    Object.keys(doors || {}).forEach(function (k) { var q = doors[k]; if (q) out.push({ x: q[0], y: q[1], door: k }); });
    return out;
  };
  M.SKY = { wash: 'rgba(6,8,30,0.72)', dusk: 'rgba(80,34,40,0.2)', glow: '255,170,90', party: 2.5, lamp: 3 }; // (the street's own: js/hours.js H16.NIGHT)
  M.paintSky = function (ctx, B) {
    var def = D.roam && D.roam.def; if (!B || !def || !def.outdoors || !(def.night || def.dusk)) return;
    var N = M.SKY, iso = D.iso, c = M.skyC || (M.skyC = document.createElement('canvas')); if (c.width !== D.W || c.height !== D.H) { c.width = D.W; c.height = D.H; }
    var x = c.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, D.W, D.H); x.fillStyle = def.night ? N.wash : N.dusk; x.fillRect(0, 0, D.W, D.H);
    if (def.night) {
      var sq = function (gx, gy) { var cc = iso.center(gx, gy, 0); return iso.toScreen(cc.x, cc.y); }, a = sq(0, 0), b = sq(1, 0), px = Math.max(2, Math.hypot(b.x - a.x, b.y - a.y));
      var pool = function (gx, gy, rq, k, col) { var p = sq(gx, gy), r = rq * px, g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, 'rgba(' + (col || '0,0,0') + ',' + k + ')'); g.addColorStop(0.55, 'rgba(' + (col || '0,0,0') + ',' + (k * 0.55) + ')'); g.addColorStop(1, 'rgba(' + (col || '0,0,0') + ',0)'); x.fillStyle = g; x.fillRect(p.x - r, p.y - r, 2 * r, 2 * r); };
      var ls = def.skyLights || [], t = B.roam && B.roam.token;
      x.globalCompositeOperation = 'destination-out'; ls.forEach(function (l) { pool(l.x, l.y, N.lamp, 0.95); }); if (t) pool(t.x, t.y, N.party, 0.8);
      x.globalCompositeOperation = 'source-over'; ls.forEach(function (l) { pool(l.x, l.y, 2, 0.3, N.glow); });
    }
    ctx.drawImage(c, 0, 0);
  };
  var overSky0 = D.roam.paintUnder; // (under the HUD and the menu: js/roam.js R.paintUnder, 11-05)
  D.roam.paintUnder = function (ctx, B) { try { M.paintSky(ctx, B); } catch (e) { } return overSky0.apply(this, arguments); };
  var arrive0 = D.roam.arrive;
  D.roam.arrive = function* (B) { var ev = yield* arrive0(B); if (!ev && D.roam.def && (D.roam.def.mine || D.roam.def.wet === true) && B.roam && D.battle === B) yield* M.tick(B); return ev; }; // (every mine floor since 10-29 night: THE ROAM CLOCK BY THE VIEW; the Wet since 10-30)
  // the floor's people named where the first game's npcs have no line of theirs (the Glowseep's crew), and a floor's own lights laid (its poles, its moss, the fire)
  var people0 = T.people;
  T.people = function (B) {
    var z0 = D.iso.zoom; people0.apply(this, arguments);
    var def = D.roam && D.roam.def; if (!def || !def.mine) return;
    if (def.iso) { D.iso.zoom = B.isoZoomed ? z0 : M.ISOZOOM; B.isoZoomed = true; } // (on the diamonds the Wet's zoom as it opens, then the party's own by the wheel: not the town's held step -- ON THE DIAMONDS)
    B.units.forEach(function (u) { if (u.npc && M.NAMES[u.npc]) u.name = M.NAMES[u.npc]; });
    if (def.key === 'warrens') M.penCrawlers(B, def);
    B.lights = (B.lights || []).filter(function (l) { return !l.seep; }).concat(def.ownLights || []); // (ownLights: not a map def's `lights`, which battle.js reads as [x, y, r, colour])
  };

  // the cradles' crawlers (10-28 later, his "find a way to put what looks like crawlers behind the cradles on this map"): one in the mouth behind each pen's gate on the mountain face
  // (the first game's pen triggers, `script: 'pen'`), the crawler's own figure idle a size down to fit the mouth, facing the gate -- set dressing: no word, no fight, never moved
  M.PENCRAWL = { scale: 0.8, name: 'A crawler, penned' };
  M.penCrawlers = function (B, def) {
    B.units = B.units.filter(function (u) { return u.npc !== 'pencrawler'; });
    (def.src8.triggers || []).filter(function (t) { return t.script === 'pen'; }).forEach(function (t, i) {
      var q = [t.rect[0], t.rect[1] - 1], r = def.rows[q[1]]; if (!r || r.charAt(q[0]) !== '.') return;
      var u = B.makeFoe({ id: 'pencrawler' + i, kind: 'crawler', at: q, side: 'party', ally: true });
      u.name = M.PENCRAWL.name; u.look = true; u.npc = 'pencrawler'; u.attacks = {}; u.multi = 0; u.hp = u.maxhp = 4; u.lvl = 1; u.size = 1; u.drawScale = M.PENCRAWL.scale;
      u.facing = D.spr.facingFor(0, 1); u.anim = 'idle'; u.animT = i * 17; // (their idles out of step)
      B.units.push(u); if (D.spr.prefetch && u.sheet) D.spr.prefetch([u.sheet]);
    });
  };

  // ---------------------------------------------------------------- the town's hooks (js/town.js): a word and a square on these floors, and their ways off
  var fire0 = T.fire;
  T.fire = function* (B, trig, at) {
    var def = D.roam.def;
    if (def && def.mine && trig.town === 'mine') { yield* M.trigger(B, trig, at); return; }
    if (def && def.mine && trig.town === 'door' && M.INNS[trig.id]) { var inn = M.INNS[trig.id]; if (yield* M.talk(B, inn.id, function (sc) { return M.inn(sc, B, inn); }, inn.name, M.bunkPic)) yield* M.sleep(B, inn); return; } // (the room's own picture where a keeper's portrait stands: M.bunkPic)
    if (def && def.mine && trig.town === 'talk' && M.SCENES[trig.npc]) { yield* M.talk(B, trig.npc); return; }
    yield* fire0(B, trig, at);
  };
  // THE CAMP'S WEST EDGE (11-13, his ear file of 11-03 on the mouth camp: "leaving to the left north of the river puts you in the right place in silverton, but leaving silverton
  // from there puts you mid-south warrens instead of coming in from the left side"): Silverton's feed track brings the party in at the camp's west edge, a step in and facing
  // east -- on the row they left by (the floor's flag campWest, kept in the save with the rest), else on the road. It had set them down at the `feed` gate, on the road below
  // the bridge in the middle of the floor, whichever way they had gone
  M.CAMPROAD = 17;
  M.campWest = function (flags) {
    var g = M.FLOORS.warrens.gates.west, m8 = DS.DATA.maps[M.FLOORS.warrens.src], y = flags && flags.campWest, r = y != null && m8 && m8.rows[y];
    g[1] = r && /[,"P.]/.test(r.charAt(1)) && /[,"P.]/.test(r.charAt(0)) ? y : M.CAMPROAD; return g;
  };
  var way0 = T.wayOut; // (js/world.js's: a town's road off its floor onto THE WORLD)
  T.wayOut = function* (B, sq) {
    var def = D.roam.def || {}, k = sq[0] + ',' + sq[1];
    if (def.mine) {
      var wp = (def.warps || []).filter(function (z) { return z.at[0] === sq[0] && z.at[1] === sq[1]; })[0];
      if (wp) { yield* M.warp(B, wp); return; }
      if (def.key === 'galleries') yield* M.daceMouth(B); // (out of the mine onto THE WORLD: Dace stops at the mouth -- he never leaves the mountain with the party)
      if (def.edges) { yield* M.edgeOut(B, sq); return; }
      if (def.out === 'silverton') { if (sq[0] === 0) B.roam.flags.campWest = sq[1]; else delete B.roam.flags.campWest; yield* M.cross(B, 'silverton', 'east', [M.FEED[0] - 1, M.FEED[1]], M.LINES.toTown); return; }
    } else if (def.key === 'silverton' && !def.room && /feed track/.test((def.wayName || {})[k] || '')) { M.campWest(B.roam.flags); yield* M.cross(B, 'warrens', 'west', null, M.LINES.toCamp); return; }
    yield* way0(B, sq);
  };
  // ANY EDGE (10-27, his eye on the Glowseep: "Edge to the west should kick you out back to the world map - don't label the road. Any edge walk "return to world map?""): a
  // floor with `edges` has every square of its rim a way off it, unmarked (M.floor), and a step onto one asks. RETURN: out onto THE WORLD (or the Silverton area's map) a step past
  // that side of the site, as a town's road hands the party out (js/world.js W.leaveTown) -- on the test door, with no THE WORLD under it, THE WORLD opened at the site; STAY: a
  // step back onto the floor
  M.sideOf = function (def, sq) { var d = [[sq[0], 'west'], [def.w - 1 - sq[0], 'east'], [sq[1], 'north'], [def.h - 1 - sq[1], 'south']].sort(function (a, b) { return a[0] - b[0]; }); return d[0][1]; };
  M.LINES.edge = 'Return to the world map?';
  // THE FLOOR'S CLOCK OUT ONTO THE WORLD (10-28, his "check day/march time - if they slept at the camp, make sure it's not handing the old travel used up when it returns to the
  // world map"): in the house THE WORLD's clock is the floor's own and a sleep there starts the day's march fresh (M.hourNow, js/house.js H.sleepOnFloor); outside it -- a test
  // door, THE WORLD's bare door -- the floor keeps an hour of its own, so going out it carries that hour onto THE WORLD's clock (forward only), and a night slept there starts
  // the march fresh (it had handed back THE WORLD's old hour and the day's march used up)
  M.carryClock = function (R0, hour) { // (hour: the floor's own now, a clocked floor's -- M.hourNow)
    var W = D.world, S = W && W.state && W.state(); if (!S || !R0 || (D.house && D.house.playing)) return;
    if (hour != null) { var t = Math.floor(S.t / 24) * 24 + hour; if (t < S.t) t += 24; S.t = t; }
    if (R0.slept) { S.today = 0; S.todayHex = 0; S.pushing = false; }
    W.save();
  };
  M.edgeOut = function* (B, sq) {
    var R = D.roam, def = R.def, W = D.world, H = D.house, t = B.roam.token, sd = M.sideOf(def, sq);
    D.sfx('popup'); t.anim = 'idle'; t.animT = B.t;
    var a = yield { prompt: { who: t, title: def.name.toUpperCase(), lines: R.wrap([M.LINES.edge]), opts: [{ label: 'RETURN', value: 0 }, { label: 'STAY', value: 1 }] } };
    if (a !== 0) { M.stepBack(B); return; }
    yield* M.edgeGo(B, sq);
  };
  // RETURN, said or not: out onto THE WORLD past that side of the site (the edge's ask answered, or a fight left off an `exitsOnly` floor's grounds -- R.fightOutGo, 11-21)
  M.edgeGo = function* (B, sq) {
    var R = D.roam, def = R.def, W = D.world, H = D.house, sd = M.sideOf(def, sq);
    M.lastEdgeGo = { key: def.key, at: sq.slice(), side: sd }; // (for the benches: where the party went out)
    var R0 = B.roam, hr = def.clock || R0.hour != null ? M.hourNow(R.q, B) : null; // (a test door's hour walked on any floor carried out, as a clocked floor's)
    if (W && W.active && W.inDoor && W.scene && D.scenes.indexOf(W.scene) >= 0) { if (R.house() && H && H.playing) H.fromFloor(B); M.carryClock(R0, hr); W.leaveTown(sd); return; } // (the floor's party, pack and purse back into the save first)
    var wm = W && W.index && W.index() && W.map('world'), site = wm && (wm.sites || []).filter(function (s) { return s.id === def.door; })[0]; // (W.index: THE WORLD's map read in, as its scene does on entering)
    if (!site || !W.make) { B.card(R.wrap(['{g}No world map on this page.{/}']), 160); M.stepBack(B); return; }
    var ws = W.make('?world&at=' + site.hex[0] + ',' + site.hex[1]), en = ws.enter;
    ws.enter = function () { en.apply(this, arguments); M.carryClock(R0, hr); var s2 = (W.M().sites || []).filter(function (s) { return s.id === def.door; })[0] || site; W.inDoor = { site: s2, gate: sd }; W.leaveTown(sd); }; // (out past that side once THE WORLD is in, the floor's clock on it)
    M.off(B); D.push(ws);
  };
  // OUT OF A FIGHT OFF THE GROUNDS (11-21, Griz: "make sure the - 'story fight exit' for the inn requires exiting the inn back to the world map"): js/roam.js R.after keeps
  // where the one who left the fight went out (R0.fightOut), the fight's own caller says its story, and the floor's walk calls this -- the edge's RETURN, no ask
  D.roam.fightOutGo = function* (B, fo) { var def = D.roam.def; if (!def || !def.edges) return; B.roam.token.x = fo.at[0]; B.roam.token.y = fo.at[1]; yield* M.edgeGo(B, fo.at); };
  // ---------------------------------------------------------------- ON THE DIAMONDS, shown (deep16/?isoshow -- the eyes rows' door, 10-29, the iso-roams seat): a NEW GAME's four (js/house.js
  // H.fresh) staged on the floor by the beat, as the Wet's show stages its own on the same page (js/roam.js WetShow); &beat=<id> opens one; X back to the title
  M.ISO_BEATS = [
    { id: 'gallery', label: 'THE DEEP GALLERY on the diamonds, Dace in the token', note: 'Below the dens\' last ladder, Dace\'s light up: the cave\'s stone, the ladders up the rock, the bones. Walk on down into the cavern and the cloaker comes.', key: 'galleries_g4', at: [9, 3], guest: 'dace' },
    { id: 'cloaker', label: 'THE CLOAKER, on its field cut from the floor', note: 'Two steps from the cavern, Dace lit: step down into it -- the first game\'s words, then the grid\'s story fight on a field of the deep gallery\'s own stone.', key: 'galleries_g4', at: [12, 6], guest: 'dace' },
    { id: 'gallerytop', label: 'THE DEEP GALLERY north up, as it was (&view=top)', note: 'The same floor and the same spot drawn north up on the art desk\'s tiles, to set beside the first.', key: 'galleries_g4', at: [9, 3], guest: 'dace', view: 'top' },
    { id: 'gulchnoon', label: 'WEB GULCH AT NOON, by the near webs', note: 'Noon on the road down the cut: the silk-cutter out at the near webs, the boy drumming; the old webbing on the bed, the banks up either side. North is up the screen\'s right.', key: 'webgulch', at: [16, 24], hour: 12 },
    { id: 'gulchnight', label: 'THE SILK-CUTTERS\' CAMP BY NIGHT', note: 'Inside the north mouth after dark: the two tents, the cutters by their fire, its light the only light; a torch lit in the lead\'s hand. The spiders come twice as often.', key: 'webgulch', at: [15, 11], hour: 22 },
    { id: 'snared', label: 'THE SNARED LAD between the two trees', note: 'Midway down, by day: the silk-wrapped lad between two stunted trees, just north. E on him (or a click): FIGHT or LEAVE IT.', key: 'webgulch', at: [23, 55], hour: 10 },
    { id: 'ettercap', label: 'THE STRUNG END: the braiding ettercap', note: 'Near the south mouth, by day: the side gully off the west bank, its shelf at the back. A step west into it and it sees you: FIGHT or BACK AWAY.', key: 'webgulch', at: [14, 87], hour: 9 }
  ];
  M.isoPlay = function (bt) {
    var H = D.house, R = D.roam, rec = H.fresh(); rec.at = { town: null }; rec.flags = Object.assign({}, bt.flags || {});
    if (bt.pin) bt.pin(); // (a beat's own staging: Web Gulch's camp night, the second watch's fight and the crew boss hurt -- js/gulch.js, 11-20)
    (bt.inv || []).concat([['torch', 2]]).forEach(function (s) { H.add(rec.inv, s[0], s[1]); }); // (two torches, as the Wet's show gives: a dark floor)
    H.begin(rec, 0);
    var S = D.world.state && D.world.state(); if (bt.hour != null && S) S.t = Math.floor((S.t || 0) / 24) * 24 + bt.hour; // (THE WORLD's clock at the beat's hour: a clocked floor's hour is the house's -- M.hourNow)
    var nb = R.make('?roam=' + bt.key + (bt.view ? '&view=' + bt.view : ''), { save: H.living(H.cur), opts: { at8: bt.at.slice() }, house: true }), en = nb.enter;
    nb.enter = function () {
      en.apply(this, arguments);
      if (bt.guest && !M.hasGuest(this, bt.guest)) { M.guestIn(this, bt.guest); if (bt.guest === 'dace') { this.roam.flags.daceWith = 1; if (bt.key === 'galleries_g4') M.daceLight(this); } } // (taken up at the beam on the way down, as the house would have him)
      var t = this.roam.token, s = (this.inv || []).filter(function (x) { return x.id === 'torch' && x.n > 0; })[0], L = D.light;
      if (this.dark && s && !t.torch && L.handForLight(t)) { s.n--; t.torch = { lit: true, kind: 'torch' }; L.regrip(t); }
    };
    D.push(nb);
  };
  M.isoShow = function (q) { return new D.roam.WetShow(q, { kind: 'isoshow', beats: M.ISO_BEATS, play: M.isoPlay, title: '{y}ON THE DIAMONDS, 10-29{/} -- the cloaker\'s level and Web Gulch as the Wet is drawn (a show)' }); };

  // the tally-house's counter: Edric's shop, the antitoxin draught (content/shops.json `tally`: it buys nothing) -- one line in the counter's vendor table
  if (D.counter && D.counter.VENDORS) D.counter.VENDORS.tally = D.counter.VENDORS.tally || { shop: 'tally', name: 'Edric Pellam', sheet: 'pt_edric' }; // (his face at his own counter: ART-123-EDRIC, 10-29)
  // EDRIC'S SHELF (RULED 11-22, the Warrens lane's townsfolk-claims item 1, his "Is Edric supposed to sell something, never saw a shelf.."): after his book -- the first
  // booking, the five, the book closed, as ever first -- the Tally-House's greeting and THE SHELVES / LEAVE: the House's draught at a silver (content/shops.json tally)
  // THE MINE-HEAD KITCHEN FEEDS CREW (RULED 11-22, the Warrens lane's townsfolk-claims item 3, his "Warrens Kitchen - 'you ain't crew' and then 'workers meal?' - +1 hp and
  // probably that edric draught i just asked you about", then "Warrens kitchen - 'ever did a shift' flag, not shift recently dependent"): its door on the mouth camp (keeper:kitchen)
  // a counter of its own -- "you ain't crew" till a shift at the pens has ever been worked (f.shifts, never reset); after, at morning and dusk A WORKERS' MEAL, once a
  // sitting (+1 hit point to each one standing), and THE DRAUGHT any time, the Tally-House's shelf. The words the seat's drafts (invented.json warrens-kitchen-1126)
  M.KITCHEN = { notCrew: '"You ain\'t crew." The cook doesn\'t look up from the pot. "Crew eats. Work a shift at the pens, and then you\'re crew."', crew: '"Crew. Sit down." The mine-head kitchen feeds the dose-paid crews, morning and dusk; no coin touches that food. The House\'s draught is a silver at the board.', off: '"Pot\'s on at morning and dusk." He nods at the board on the wall. "The House\'s draught\'s a silver, if you want one."', fed: '"You\'ve eaten." He doesn\'t look up. "Next pot\'s the next bell."', meal: 'A bowl each, thick with barley and whatever came over the bridge this week. Every one of you is the better for it: +1 hit point.' };
  M.kitchenSitting = function (B) { var H = D.hours; if (!H || !H.phaseOf || !H.hourNow) return null; var ph = H.phaseOf(H.hourNow(D.roam.q, B)); return ph === 'early' || ph === 'dusk' ? H.day() + ':' + ph : null; };
  if (D.counter && D.counter.VENDORS && D.counter.SCRIPTS) {
    D.counter.VENDORS.kitchen = { name: 'The mine-head kitchen', script: 'kitchen' };
    D.counter.SCRIPTS.kitchen = function* (sc, B) {
      var st = sc.st, f = st.flags; if (!f.shifts) { yield sc.say([M.KITCHEN.notCrew], 'skeptical'); return; }
      for (;;) {
        var sit = M.kitchenSitting(B), open = !!sit && f.kitchenMeal !== sit, opts = (open ? ['A WORKERS\' MEAL'] : []).concat(['THE DRAUGHT', 'LEAVE']);
        var a = yield sc.ask([sit ? (open ? M.KITCHEN.crew : M.KITCHEN.fed) : M.KITCHEN.off], opts, 'welcoming'), pick = opts[a];
        if (pick === 'THE DRAUGHT') { yield sc.shelves('tally'); continue; }
        if (pick !== 'A WORKERS\' MEAL') return;
        f.kitchenMeal = sit; var R0 = B && B.roam, eat = R0 && R0.members ? R0.members.filter(function (u) { return u.src && !u.dead && u.hp > 0; }) : [];
        eat.forEach(function (u) { u.hp = Math.min(u.maxhp, u.hp + 1); u.src.hp = u.hp; }); D.sfx('heal'); if (D.hours && D.hours.took) D.hours.took(sc, 'meal');
        yield sc.say([M.KITCHEN.meal], 'welcoming');
      }
    };
  }
  // THE MOUTHS' BANDITS COME FOR A LAMP (RULED 11-22, the Warrens lane's townsfolk-claims item 4, his "r-mouths (increase bandit random encounter in 1 & 6 when party is carrying
  // lamp - including ones that use a pop-up and say that 'crew in the dark' occasional we already have"): the rumour "Keep your lamp out of Mouths One and Six after dark" made
  // true -- on the abandoned workings, the floor through Mouths One and Six (content/maps/warrens_a.json's warps at 3,3 and 33,3; content/encounters.json warrens_c), the night
  // crew's group (the robbers and their boss, the one that may slip away: w.nightcrewGone) weighs M.MOUTH_LAMP times as much while any of the party carries a light that is lit.
  // MORE SNAKES ON NED'S PAGE (RULED 11-22, the Warrens lane's playthrough item 3, his "let's up the snake % on random encounters when you have the ned's page journal pinned (by
  // 15% or so)"): the Glowseep's tables by day and by night, Ned's Page pinned -- the snakes' share up by M.SNAKE_PIN (fifteen points: about 15% to 30% by day, 10% to 25% by night)
  M.MOUTH_LAMP = 3; M.SNAKE_PIN = 0.15;
  M.partyLit = function () { var B = D.battle, R0 = B && B.roam; return !!(R0 && R0.members && R0.members.some(function (u) { return !u.dead && u.hp > 0 && u.torch && u.torch.lit !== false; })); };
  M.weighFor = function (zone, flags, groups) {
    if (zone === 'warrens_c' && M.partyLit()) return groups.map(function (g) { return g.e.some(function (e) { return e[0] === 'robber'; }) ? Object.assign({}, g, { w: (g.w || 1) * M.MOUTH_LAMP }) : g; });
    if (/^glowseep/.test(zone) && flags && flags.pin === 'nedpage') {
      var sn = function (g) { return g.e.some(function (e) { return e[0] === 'snake'; }); }, ok = groups.filter(function (g) { return D.roam.cond(g.cond, flags) && (!g.night || zone !== 'glowseep_day'); });
      var tot = 0, ws = 0; ok.forEach(function (g) { tot += g.w || 1; if (sn(g)) ws += g.w || 1; }); if (!ws || ws >= tot) return groups;
      var s1 = Math.min(0.95, ws / tot + M.SNAKE_PIN), k = s1 * (tot - ws) / (1 - s1) / ws;
      return groups.map(function (g) { return sn(g) ? Object.assign({}, g, { w: (g.w || 1) * k }) : g; });
    }
    return groups;
  };
  var pick0 = D.roam.pick;
  D.roam.pick = function (zone, flags) { var E = window.DS.DATA.encounters, Z = E && E[zone]; if (!Z) return pick0.apply(this, arguments); var gs = M.weighFor(zone, flags, Z.groups); if (gs === Z.groups) return pick0.apply(this, arguments); E[zone] = Object.assign({}, Z, { groups: gs }); try { return pick0.apply(this, arguments); } finally { E[zone] = Z; } };
  var edricScene0 = M.SCENES.edric;
  M.SCENES.edric = function* (sc, B) { yield* edricScene0(sc, B); var sh = DS.DATA.shops && DS.DATA.shops.tally; if (!sh || typeof sc.shelves !== 'function') return; while ((yield sc.ask([sh.greeting], ['THE SHELVES', 'LEAVE'], 'welcoming')) === 0) yield sc.shelves('tally'); };
})();
