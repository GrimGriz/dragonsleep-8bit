/* DEEP16 — THE ROAM: the party-token map's feasibility test (10-13). Griz's week, verbatim: "We explore the feasibility of the grid
   functioning like the 8-bit map, in that the entire party is represented by the lead character and the entirety of the map is available
   ... - where when a random fight is triggered the rest of the party spills out of the lead character (as near as possible given whats
   occupying squares already) based on a grid formation they set using the 'order' menu when in party-token mode (pops them out, you move
   them around, they pop back in when you're done - out of fight only) - when the random fight is triggered, reasonable exits to the combat
   map are made the edges of the map dynamically reading the state of the map when the fight gets triggered". The seat's door, his answers:
   "write-up with the test" · "A good test would be the entire wet - it already has the keeper fight to pull in separate and the other half
   of the Wet already kind of works as intended" · "The fancy part is determining encounter distance and then determining fight boundaries
   based on both party and random encounter spawn (where encounter distance might be a matter of sight condition. Check SRD re encounter
   distance)" · "Current plan is wet and if proven it'll work, a revision of the road".

   A TEST, not the build: deep16/?roam=wet. The 8-bit's warrens_d, all 44 x 30, converted square for square from the compiled 8-bit data
   (DS.DATA.maps) and turned as the Settling's grid is turned (RULED 09-30b), so its upper half is the `wet` map's squares exactly. One
   token walks it (the lead; the rest ride inside); the 8-bit's own step count and encounter table (js/world.js arrive, js/events.js
   pickGroup) roll the fights; a fight is made where it falls:

   THE DISTANCE. The SRD 5.1 has no encounter-distance table (that table is the DMG's, outside it). What it gives: Combat, step 2, "the GM
   figures out where the adversaries are -- how far away and in what direction", given "the adventurers' marching order"; surprise is the
   hiders' Stealth against each passive Perception, and "if neither side tries to be stealthy, they automatically notice each other"; and
   Vision and Light -- dim light lightly obscures, darkness heavily obscures ("blocks vision entirely"), darkvision sees dark as dim to its
   reach. So the distance is the party's sight at that moment: the farthest squares the party can see from the token -- lit (their own
   lights and the floor's) and in a line, or inside someone's darkvision -- that the foes can walk to them from. A lurker (the bestiary's
   natural ones, battle.js LURK, and the gray ooze's False Appearance) is instead close and hidden, and rolls its Stealth. &far= caps it
   (default 60 ft: outdoors by day the sight runs to the horizon, and the road will want his number).

   THE GROUND. Where both sides stand, and a margin round them (&pad=, 4 squares), cut out of the floor: nothing walks past its edge for the
   fight, and every open square on that edge where the floor runs on outside it is a way out (battle.js exits, LEAVE THE FIGHT) -- read off
   the floor as it is when the fight begins. The floor's own doors inside it are ways out too.

   THE SPILL. The token's party steps out onto their formation (ORDER in token mode, the O key: they pop out round the lead, you move them,
   O and they pop back in; kept per hero, relative to the way the token faces), each on its slot or the nearest square the token can walk to.
   After a fight the four walk back into the first of them still standing (js/gameshow.js GS.gather is the Game Show's form of it). */
'use strict';
(function () {
  var D = window.D16, G = D.grid, FX = D.fx, L = D.light, I = D.input;
  var R = D.roam = {};
  var STEP = 8; // (a step's frames: battle.js STEP_FRAMES)

  // ------------------------------------------------------------------ the floor: an 8-bit map's rows, square for square
  // by the tile's NAME (the 8-bit legend's letters differ map to map, and its `w` is deep water where the grid's is a well); a name not here
  // reads as rock. The road's tiles are here for the next test
  R.TILE = {
    caveFloor: '.', caveWall: '#', timber: '#', rails: '.', railsH: '.', pool: '~', deep: 'D', ooze: '.', guano: '.', guanoDeep: '.',
    webFloor: '.', dwarfFloor: '.', dwarfWall: '#', runeWall: '#', sealDoor: '#', drownStair: 'D', ladder: '.', holeDown: '.', lantern: '#',
    cradle: 'y', gate: '#', bones: '.', stalag: 'P', fungus: '.', gravel: '.', minecart: 'k', crateCave: '.', glowmoss: '.', chimney: '#',
    stairsUp: '.', stairsDown: '.', bridgeV: '=', bridgeH: '=', dryStair: '.', sealCut: '.', stain: '.', steps: '.', puddle: '.', ironBars: '#',
    dirt: ',', grass: 'g', tree: 'T', road: ',', dirtpath: ',', cobble: ',', water: 'D', fence: 'f', well: 'w', crate: 'k', cliff: '#',
    mountain: '#', range: '#', void: '#', web: '.', cocoon: 'c', tent: '#', wall: '#', wallWin: '#', door: '.', flatstone: '.', reeds: 'g'
  };
  // and the map's flag tiles over them as the 8-bit lays them by its flags (js/world.js DS.applyFlagTiles; 10-14, Griz: "Roam the Wet going to need post-stair drain version",
  // and "this is how we'll be doing all the dwarf road and stuff after, so we do it all and do it right": the drained stair's dry steps, the cut seal, the stain, the bars)
  R.rows8 = function (M8, flags) {
    var rows = M8.rows.map(function (row) { var o = ''; for (var i = 0; i < row.length; i++) { var t = R.TILE[M8.legend[row.charAt(i)]]; o += t != null ? t : '#'; } return o; });
    (M8.flagTiles || []).forEach(function (ft) { if (!R.cond(ft.cond, flags || {}) || !rows[ft.y] || ft.x >= rows[ft.y].length) return; var t = R.TILE[ft.tile]; rows[ft.y] = rows[ft.y].slice(0, ft.x) + (t != null ? t : '#') + rows[ft.y].slice(ft.x + 1); });
    return rows;
  };
  // which of the map's flag tiles stand (the floor is built for them: a scene that changes them -- the stair held, the water back -- opens the floor again, R.scene8)
  R.tileSig = function (M8, flags) { return (M8.flagTiles || []).map(function (ft) { return R.cond(ft.cond, flags || {}) ? 1 : 0; }).join(''); };
  // the ways off the floor: the map's warps whose conditions stand (the Wet's stairs up and down; drained, the cut seal down to the Burial), each as the grid's square
  R.warpsOn = function (M8, flags) { return (M8.warps || []).filter(function (w) { return R.cond(w.cond, flags || {}); }); };
  // a quarter counter-clockwise, as the Settling's grid (data/maps.js wet: the 8-bit square (x, y) is the grid's (y, W8 - 1 - x))
  R.turn = function (R8) { var W8 = R8[0].length, rows = []; for (var gy = 0; gy < W8; gy++) { var r = ''; for (var gx = 0; gx < R8.length; gx++) r += R8[gx][W8 - 1 - gy]; rows.push(r); } return rows; };
  // THE POOLS TO THE KNEE (11-24, his NOTES day 8 17:30, the Crawler Warrens 17,5: "can we make the wet roam pools of water the knee-deep type we have elsewhere - right now barley
  // was standing on top (landlord stays the same - other wet pools)"; the lean RULED on his "leans otherwise approved"): a floor's '~' to the knee, as the inn's lake (js/innprops.js
  // IP.WADE, 9) -- js/ui.js UI.wading reads a def's wadeAt as the def's own method; a 'D' (the landlord's deep water, the drowned stair) as before, 3. The Wet's def and the
  // Warrens' and the mines' floors (js/mines.js M.fieldDef) carry it
  R.WADE_KNEE = 9;
  R.wadeKnee = function (x, y) { var r = this.rows && this.rows[y]; return r && r[x] === '~' ? R.WADE_KNEE : 3; };
  R.wholeWet = function (flags) {
    var M8 = window.DS.DATA.maps.warrens_d, sig = R.tileSig(M8, flags);
    if (D.MAPS.wetwhole && D.MAPS.wetwhole.sig === sig) return D.MAPS.wetwhole;
    var R8 = R.rows8(M8, flags), W8 = R8[0].length, wet = D.MAPS.wet;
    // the drowned stair's first row, the landing's edge, wadable (RULED 10-13, Griz: "2 yes" -- wading onto it starts the Keeper, waded in: R.arrive); the rest of it deep.
    // Drained, it is dry steps (the flag tiles), nothing to wade
    R.WADE8.forEach(function (q) { var row = R8[q[1]]; if (row.charAt(q[0]) === 'D') R8[q[1]] = row.slice(0, q[0]) + '~' + row.slice(q[0] + 1); });
    var from8 = function (x, y, s) { return [y, W8 - (x + (s || 1))]; }, to8 = function (gx, gy) { return [W8 - 1 - gy, gx]; };
    var at8 = function (l) { return l.map(function (p) { return from8(p[0], p[1]); }); };
    D.MAPS.wetwhole = {
      // (sub: a player's words since 11-04, the house lane's Tuesday 10 -- not `name`, which seeds the floor's look)
      wadeAt: R.wadeKnee, // (the pools to the knee, the landlord's water as it was: R.wadeKnee, 11-24)
      name: 'The Wet', sub: 'the flooded floor under the old workings', dark: true, step: 10, deepWater: 'D', // (the settling pools and the inflow wadable since 10-13, his "1 yes"; the landlord's water and the drowned stair deep)
      music: M8.music || 'dungeon', // (the first game's tune for warrens_d, at the door and again after a fight pulled in: R.tune -- 10-22, his "boss music still doesn't stop after landlord gets bucket")
      lampAt: wet.lampAt, noBurrowAt: wet.noBurrowAt, // (the Settling's own: the same squares on the same turn)
      // the Settling's lights, and the mark's cold glow on the landing beside it, as the Keeper's own map lights it (data/maps.js floodstair: "the rune lights the landing")
      lights: (wet.lights || []).concat([from8(R.RUNE8[0], R.RUNE8[1] + 1).concat([20, 'glow'])]),
      sky: 20, // the cave's ceiling, 20 ft over the floor, as the roost's (js/grid.js G.flyTop): a darkmantle rolled at random hangs from it (10-13, Griz: "the whole area map needs a ceiling" -- "for if it rolls darkmantles as randoms")
      // the dwarven works -- the corridor, the landing, the drowned stair, the 8-bit's rows 19-24 -- under worked stone 15 ft up (the map's `skies`: js/grid.js G.ceilAt;
      // 10-13, Griz: "keepers room has to be at least 15 high")
      skies: [[19, W8 - 35, 6, 26, 15]],
      rows8: M8.rows, rows: R.turn(R8), from8: from8, to8: to8, src8: M8, sig: sig,
      entry: wet.entry, stairUp: wet.doors, doors: at8(R.warpsOn(M8, flags).map(function (w) { return [w.x, w.y]; })), foes: []
    };
    return D.MAPS.wetwhole;
  };

  // ------------------------------------------------------------------ the dwarven works' walls, drawn whole while the party is in them (10-14, Griz: "draw the walls of the Keeper room when you
  // actually go in there (versus normally transparent) such that one can see the Rune"). The grid cuts a wall to a stub where open floor lies behind it (js/iso.js classifyRock:
  // the room is seen through it), and the works' north wall -- the mark's -- has the cave behind it, so from the landing it was a stub and the mark was never seen. In the works,
  // their walls are classed again by the works' own floor alone: the ones the party stands in front of rise whole (the mark on its face), the ones between them and the eye
  // stay cut. Out of the works, as before
  R.RUNE8 = [22, 19]; // (the 8-bit's runeWall: warrens_d (22,19), the mark's USE square, its landing the square below)
  R.WORKS8 = { dwarfFloor: 1, drownStair: 1 }; R.WORKWALL8 = { dwarfWall: 1, runeWall: 1, sealDoor: 1 };
  R.tile8 = function (x, y) { var M8 = R.def.src8, p = R.def.to8(x, y), row = M8.rows[p[1]]; return row != null && p[0] >= 0 && p[0] < row.length ? M8.legend[row.charAt(p[0])] : null; };
  R.inWorks = function (B) {
    var R0 = B.roam; if (!R0) return false;
    var on = function (u) { return !!R.WORKS8[R.tile8(u.x, u.y)]; };
    return R0.mode === 'fight' ? R0.members.some(function (u) { return u.hp > 0 && B.units.indexOf(u) >= 0 && on(u); }) : on(R0.token);
  };
  R.works = function (B, inside) {
    var m = B.map; if (!m || !m.sq) return;
    if (!m.works) { m.works = { walls: [], on: false }; m.sq.forEach(function (s) { if (!s.open && R.WORKWALL8[R.tile8(s.x, s.y)]) m.works.walls.push({ s: s, rock0: s.rock }); }); }
    if (m.works.on === inside) return;
    m.works.on = inside;
    var fl = function (x, y) { var s = m.at(x, y); return !!(s && s.open && R.WORKS8[R.tile8(x, y)]); }, dirty = {};
    m.works.walls.forEach(function (w) {
      var s = w.s, x = s.x, y = s.y, r = w.rock0;
      if (inside) r = fl(x - 1, y) || fl(x, y - 1) || fl(x - 1, y - 1) ? 'near' : fl(x + 1, y) || fl(x, y + 1) || fl(x + 1, y + 1) ? 'far' : w.rock0;
      if (s.occCut) { s.occWas = r; return; } // (cut for the party behind it, R.occlude: what it is under the cut changes, the cut holds)
      if (s.rock === r) return;
      if (s.rock === 'fill' && !m.props.some(function (p) { return p.kind === 'rock' && p.sq === s; })) m.props.push({ kind: 'rock', sq: s, depth: s.x + s.y, gz: 0 });
      s.rock = r; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) dirty[(x + dx) + ',' + (y + dy)] = 1;
    });
    Object.keys(dirty).forEach(function (k) { if (m.rockImgs) delete m.rockImgs[k]; }); // (a wall's picture reads its neighbours' cut: js/iso.js rockCanvas, made again when next seen)
    m.sorted = null;
  };
  // a wall face between the eye and the party, cut while they are behind it (10-14, Griz: "insufficient transparency by policy at present pane location"): the grid cuts a wall
  // to a stub only where open floor lies behind it (js/iso.js classifyRock), so a thick wall between two open places stands whole toward the nearer -- and at height 2 a whole
  // face rises 168 px, enough to hide the party three squares behind it (his pane: the works corridor's north wall, the party in the cave beyond). Each frame the faces whose
  // column covers one of the party on the screen -- in front of them by up to the face's height in squares, within a square of their line -- are cut, and stand again when
  // nobody is behind them. Walking, the token; in a fight, each of the four on the floor
  R.occlude = function (B) {
    var m = B.map, R0 = B.roam; if (!m || !m.sq || !R0 || !R0.token) return;
    var who = R0.mode === 'fight' ? R0.members.filter(function (u) { return u.hp > 0 && B.units.indexOf(u) >= 0; }) : [R0.token];
    if (m.seeAlso) who = who.concat(m.seeAlso(R0)); // (a floor's own squares kept in sight near the party too: a mine floor's ladders up on the diamonds, js/mines.js ON THE DIAMONDS)
    var key = who.map(function (u) { return u.x + ',' + u.y; }).join(';') + '|' + !!(m.works && m.works.on) + '|' + (D.iso.WALL || 84);
    if (m.occKey === key) return; m.occKey = key;
    var RF = m.def.roofs, depth = Math.ceil((Math.max(D.iso.WALL || 84, m.roofTop || 0) + 40) / (D.iso.TH / 2)), cut = {}, dirty = {}; // (a town's roofs, as tall as they stand: js/iso.js roofCanvas)
    who.forEach(function (u) {
      for (var dx = -1; dx <= depth + 1; dx++) for (var dy = -1; dy <= depth + 1; dy++) {
        var s = dx + dy; if (s < 1 || s > depth || Math.abs(dx - dy) > 1) continue;
        var q = m.at(u.x + dx, u.y + dy); if (q && !q.open && (q.rock === 'far' || q.occCut || (RF && RF[q.ch] && s * (D.iso.TH / 2) < D.iso.roofPx(m, q.ch) + 40))) cut[q.x + ',' + q.y] = q;
      }
    });
    var mark = function (q) { for (var yy = -1; yy <= 1; yy++) for (var xx = -1; xx <= 1; xx++) dirty[(q.x + xx) + ',' + (q.y + yy)] = 1; };
    (m.occCut || []).forEach(function (q) { if (!cut[q.x + ',' + q.y]) { q.rock = q.occWas; delete q.occCut; delete q.occWas; mark(q); } });
    Object.keys(cut).forEach(function (k) { var q = cut[k]; if (!q.occCut) { q.occWas = q.rock; q.rock = 'near'; q.occCut = true; mark(q); } });
    m.occCut = Object.keys(cut).map(function (k) { return cut[k]; });
    Object.keys(dirty).forEach(function (k) { if (m.rockImgs) delete m.rockImgs[k]; });
  };
  // the mark on the face of its wall toward the landing, while the works' walls stand whole: the Keeper's own glyph (js/keeper.js, the floodstair's), cold and breathing, sheared
  // onto the wall's plane -- the face between the rune square and the landing runs along the grid's y, down to the left on the screen
  var props1 = D.walls && D.walls.props;
  if (props1) D.walls.props = function (B) {
    var out = props1.apply(this, arguments);
    if (B && B.roam && B.map && R.def.wet) { var fp = R.floatProp(B); if (fp) out.push(fp); } // (one of the five, floating at the stair's deep end: R.floatProp)
    if (!B || !B.roam || !B.map || !B.map.works || !B.map.works.on) return out;
    var rq = R.def.from8(R.RUNE8[0], R.RUNE8[1]), gz = B.map.gz(rq[0] + 1, rq[1]), fx = rq[0] + 0.5, fy = rq[1];
    out.push({ roamRune: true, depth: rq[0] + rq[1] + 0.9, gz: gz, layer: 1, draw: function (ctx) {
      var iso = D.iso, c = iso.center(fx, fy, gz + 22 * (D.hscale || 1)), sc = iso.toScreen(c.x, c.y), glow = 0.55 + 0.25 * Math.sin(B.t / 22), C = FX.el('cold').c, x = Math.round(sc.x), y = Math.round(sc.y); // (its height in feet under height 2, as js/keeper.js's: the desk, 10-14)
      ctx.save(); ctx.translate(x, y); ctx.transform(1, -iso.TH / iso.TW, 0, 1, 0, 0);
      ctx.globalAlpha = 0.25 * glow + 0.1; ctx.fillStyle = C[1]; ctx.beginPath(); ctx.ellipse(0, 0, 13, 11, 0, 0, 7); ctx.fill();
      ctx.globalAlpha = glow + 0.2; ctx.strokeStyle = C[0]; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(0, 0, 8, 8, 0, 0, 7); ctx.moveTo(0, -8); ctx.lineTo(0, 8); ctx.moveTo(-5, -3); ctx.lineTo(5, -3); ctx.moveTo(-4, 3); ctx.lineTo(4, 3); ctx.stroke();
      ctx.restore(); ctx.globalAlpha = 1;
    } });
    return out;
  };

  // ------------------------------------------------------------------ the 8-bit's conditions, small (flag:x, !flag:x, & and |)
  R.cond = function (c, flags) {
    if (!c) return true;
    return String(c).split('|').some(function (any) { return any.split('&').every(function (t) { t = t.trim(); var neg = t.charAt(0) === '!'; if (neg) t = t.slice(1); var v = /^flag:/.test(t) ? !!flags[t.slice(5)] : true; return neg ? !v : v; }); });
  };

  // ------------------------------------------------------------------ the door: deep16/?roam=wet
  // emb (the seam, 10-14 -- Griz: "You should handle the seam given context?"): the 8-bit game's own party, walked in by its warp (deep16/js/embed.js E.roam, from js/embed.js
  // there): { save: the party, guests, pack, flags, kills, silver as the 8-bit holds them; opts: { at8 (the square it arrived on), dir, torch, torchKind } }. Without it, the test
  R.house = function () { return !!(R.emb && R.emb.house); }; // (THE SECOND GAME's house, js/house.js: its party walks in as the 8-bit's did, and nothing hands back to the 8-bit)
  R.make = function (q, emb) {
    q = q || ''; R.emb = emb || null;
    var num = function (k, d) { var m = new RegExp('[?&]' + k + '=(\\d+)').exec(q); return m ? +m[1] : d; };
    // the floor as its flags lay it: inside the 8-bit, the game's own; the test's from its address -- &flags=a,b (set), &drained (the stair pumped dry: stairHook)
    var fq = /[?&]flags=([A-Za-z0-9_,:]+)/.exec(q); R.flags0 = {}; if (fq) fq[1].split(',').forEach(function (k) { if (k) R.flags0[k] = 1; }); if (/[?&]drained\b/.test(q)) R.flags0.stairHook = 1;
    var pq = /[?&]pin=(\w+)/.exec(q); if (pq) R.flags0.pin = pq[1]; // (&pin=<quest>: that quest pinned, its gold marker on the floor -- the eyes rows' doors, 10-29)
    // the floor by the door's name: the Wet (deep16/?roam=wet, the first) or Silverton (deep16/?roam=silverton: the town from the city map v6, js/town.js -- 10-20)
    var fl0 = emb && emb.save ? emb.save.flags || {} : R.flags0;
    // a floor this build has not got is said, not walked as the Wet (10-22, his "threw me straight in the wet": the situations page's LIVE base opened ?roam=warrens_c on a
    // build from before the top levels, and every name it did not know fell through to the Wet) -- js/main.js's door card says so, and the way back
    var rk = (/[?&]roam=([a-z0-9_]*)/.exec(q) || [])[1];
    if (rk && rk !== 'wet' && rk !== 'silverton' && !(D.mines && D.mines.key(q))) throw new Error('deep16/?roam=' + rk + ': no floor of that name on this build -- a page older than the floor? (the situations page\'s LIVE base can be behind main)');
    R.def = /[?&]roam=silverton\b/.test(q) && D.town ? D.town.floor(q, fl0) : D.mines && D.mines.key(q) ? D.mines.floor(D.mines.key(q), q, fl0) : R.wholeWet(fl0); // (or the Warrens' and the Galleries' top floors: js/mines.js, 10-21 night)
    if (R.def.wet == null) R.def.wet = true; // (the Wet's own pieces -- its bucket, its stair, the rune, the floating one, its encounter table -- only on the Wet)
    R.q = q; R.PAD = num('pad', 4); R.FAR = num('far', 0); R.ENC = num('enc', 0); // (&far=0: no cap -- RULED 10-13 with the approach, his "1 yes")
    var lvl = num('lvl', 5), useSave = /[?&]save\b/.test(q);
    var F = { map: R.def.key || 'wetwhole', foes: [], level: lvl, dark: R.def.dark !== false && !/[?&]lit\b/.test(q), entry: null, fliers: true, bucket: R.def.wet ? R.def.from8(3, 7) : null }; // (the town by day: no dark) // (fliers: one with wings keeps to the air, js/flight-ai.js) (bucket: its square, so js/wet.js lifts the bucket onto the crate there -- his play, 10-14: "bucket rendered over crate not on top of crate")
    var o = emb ? { fightDef: F, data: emb.save, embed: Object.assign({ canRun: true }, emb.opts || {}) } : useSave ? { fightDef: F } : { fightDef: F, ladder: true, level: lvl }; // (inside the 8-bit: its party and pack, no loan, a way out of any fight)
    var sd = /[?&]seed=(\d+)/.exec(q); if (sd) D.seed = +sd[1] | 0;
    R.party0 = o; // (a pulled-in fight walks in with the same four: the same level, or the same save)
    var B = new D.Battle(o), enter0 = B.enter, update0 = B.update, paint0 = B.paint;
    B.cine = true;
    B.enter = function () {
      var t0 = (window.performance || Date).now();
      enter0.apply(this, arguments);
      R.stats = { enterMs: Math.round((window.performance || Date).now() - t0), squares: G.map.w * G.map.h, w: G.map.w, h: G.map.h, frames: 0, frameMs: 0 };
      this.order = []; this.active = null; this.req = null; this.exits = [];
      if (D.wet && R.def.wet) { D.wet.layLamp(this, R.def.lampAt); D.wet.layCrate(this, R.def.from8(3, 7)); D.wet.layStair(this, R.def.stairUp); }
      R.setup(this);
      if (R.def.town && D.town) D.town.people(this); // (the town's people, stood where v6 and the wiki put them: js/town.js)
      this.co = R.script(this);
    };
    B.update = function () {
      var R0 = this.roam;
      if (R0 && (R0.mode === 'walk' || R0.mode === 'order') && !this.req && !this.menu) {
        var m = I.mouse;
        if (m.click && m.inside) R0.clicks.push({ x: m.x, y: m.y });
        if (I.pressed('order')) R0.keys.push('order');
        if (I.pressed('dice')) R0.keys.push('fight'); // (F: an encounter now -- the test's own key)
        if (R0.mode === 'walk' && I.pressed('a')) R0.keys.push('use'); // (E: the thing beside the token -- the mark, the stair, the bucket: the 8-bit's USE)
        R0.hover = m.inside ? D.iso.pick(m.x, m.y, R.pickZ()) : null; R0.hoverXY = m.inside ? [m.x, m.y] : null; // (the square under the mouse: ORDER's box, and the walk's path to it)
        if (R0.mode === 'walk' && R.walkIdle) R.walkIdle(this, R0); // (one who leads the party on a road: js/highway.js HW.wayTick, 12-21)
        if (R0.mode === 'order' && m.rclick && m.inside) R0.keys.push('turn'); // (a right click in ORDER: the formation as it stands facing the next way -- Griz, 10-13: "rightclick shows the ordering in different facings")
      }
      if (R0 && I.pressed('list')) R.showMap = !R.showMap; // (L: the floor map -- the whole Wet, what they saw, the ground and its ways out)
      if (R0) { if (R.def.wet) R.works(this, R.inWorks(this)); R.occlude(this); } // (the works' walls whole while the party is in them; a wall face in front of the party cut while it hides them)
      if (R0 && R0.mode === 'walk' && R.def.town && D.town && D.town.watch) D.town.watch(this); // (the keepers drawn all round turn to the party where they watch: js/town.js T.watch, 10-29 night)
      return update0.apply(this, arguments);
    };
    B.paintUnder = function (ctx) { R.paintUnder(ctx, this); }; // (the hour's picture: drawn by js/ui.js drawBattle over the floor and under the cards, the bar and the menu -- R.paintUnder)
    B.paint = function (ctx) {
      var t0 = (window.performance || Date).now();
      paint0.apply(this, arguments);
      R.paintOver(ctx, this);
      if (R.stats) { R.stats.frames++; R.stats.frameMs += (window.performance || Date).now() - t0; }
    };
    return B;
  };

  // ------------------------------------------------------------------ token mode
  // THE ROOST ON THE FLOOR (10-28, his question on the Guano Mine's tiles, "looks good, but is Aurdin allowed to carry a torch?" -- his meaning, to the lanes desk: "that's about
  // the roost and no light or you spook the bats and the town hates you forever"): under a roosted ceiling (a floor's `roost`: the working gallery, the dens -- js/mines.js) the
  // floor keeps its fights' law, no fire and no bright light, the first game's way on its own map -- a torch goes out as the party comes under it (and none is lit there, nor
  // taken up: R.menuAct), a lantern or the Ledger-Lamp stays lit hood down, dim 5 ft (RULED 09-29); and the Light cantrip on a hero let go. Said with the floor's hello
  R.ROOST_LINE = '{y}Overhead, the roost{/}: no fire, no bright light -- no torch here, a lantern only hood down.';
  // (11-14, Griz: "pretty sure otille at the front of the cave confiscated perma-lit items in the first game, check for that and try it here" -- she did: the first game's
  // S.roostDoor keeps what is always lit under her stool and gives it back at the mouth, and the second game's M.roostDoor does the same at the mouth. Under the roost by
  // any other way -- the ladder up from the cloaker (the warrens lane's 11-03 "his answer 4's gap") -- the always lit goes into her keeping too, back at the mouth (M.giveBack))
  function ottilieKeeps(B, out) {
    if (!D.mines || !D.mines.alight || !D.counter || !B.roam) return;
    var st = D.counter.state(B), lit = st ? D.mines.alight(st) : [];
    if (!lit.length) return;
    var held = st.flags.ottilieHolds = st.flags.ottilieHolds || [];
    lit.forEach(function (y) {
      var it = window.DS.DATA.items[y.id]; if (y.h) y.h.equip[y.slot] = null; else D.counter.take(st, y.id, 1); held.push(y.id);
      out.push((y.h ? y.h.name + '\'s ' : 'The pack\'s ') + (it ? it.name : y.id) + ' goes into Ottilie\'s keeping: always lit, it would spook the roost. It waits for the party at the mouth.');
    });
    if (R.regear) R.regear(B);
  }
  R.roostLights = function (B) {
    var out = [R.ROOST_LINE];
    ottilieKeeps(B, out);
    B.roam.members.forEach(function (u) {
      var t = u.torch;
      if (t && t.lit !== false && L.kindOf(t) === 'lantern') { if (!t.hood) { t.hood = true; out.push(u.name + ' keeps the ' + L.word(t) + ' low, hood down.'); } }
      else if (t && t.lit !== false) { delete u.torch; L.regrip(u); out.push(u.name + ' puts the torch out: the light would spook the roost.'); }
      ['light', 'daylight'].forEach(function (k) { if ((u.conds && u.conds[k]) || (u.src && u.src.conds && u.src.conds[k])) { if (u.conds) delete u.conds[k]; if (u.src && u.src.conds) delete u.src.conds[k]; out.push(u.name + ' lets the ' + (k === 'light' ? 'Light' : 'Daylight') + ' go: bright light, under the roost.'); } }); // (and off the sheet: let go, it stays let go -- the floor's hand-back read it back off the sheet, 10-28, mode=gridlight1028; a backstop since Ottilie stops it at the mouth, js/mines.js M.burning) // (and off the sheet: let go, it stays let go -- the floor's hand-back read it back off the sheet, 10-28, mode=gridlight1028)
    });
    return out;
  };
  R.FORM0 = [[0, 1], [-1, 0], [-1, 1], [-2, 0], [-2, 1], [-3, 0], [-3, 1], [-4, 0]]; // (two abreast behind the lead: [ahead, right] in squares)
  R.KEY = 'deep16.roam.form';
  R.setup = function (B) {
    var members = B.units.filter(function (u) { return u.side === 'party' && !u.familiar && !u.object && !u.summon; });
    var stored = D.store.get(R.KEY) || {};
    // the front man kept with the formation (10-13, in the pane: his formation came back, his leader did not): the stored order first, the rest as they come
    // (inside the 8-bit its party's order leads -- the first is the 8-bit's lead -- and ORDER on the floor goes back as that order: the seam, 10-14)
    if (Array.isArray(stored._order) && !R.emb) members.sort(function (a, b) { var ia = stored._order.indexOf(a.id), ib = stored._order.indexOf(b.id); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
    var lead = members[0];
    // wings are for fights (10-14, Griz: "test with a fly ring equipped on vivian"): on the floor the party walks as one -- the token never flies over the deep water the rest
    // would drown in -- so a worn Ring of Flying's wings (js/flight-ai.js gives them at the enter) are kept on the figure and spread when a fight begins (R.engage)
    members.forEach(function (u) { u.wings = R.ringWings(u) || !!u.flies; u.flies = false; u.fz = 0; });
    var R0 = B.roam = { token: lead, members: members, rest: members.slice(1), form: {}, fw: [-1, 0], mode: 'walk', steps: 0, encIn: 0, clicks: [], keys: [], flags: {}, fights: 0, log: [], last: null, cut: null, msg: null, groups: [], spent: {} }; // (spent: the floor's triggers done with -- the roam's own marks, apart from the 8-bit's flags)
    members.slice(1).forEach(function (u, i) { R0.form[u.id] = stored[u.id] || R.FORM0[i] || [-(i + 1), 0]; });
    R0.fam = B.units.filter(function (u) { return u.familiar && u.side === 'party'; })[0] || null; // (the wizard's familiar, if the save brought one: R.famPlace)
    // the purse, the kill tally and the XP banked till the next gather (R.pay): the save's own, or the fixture's none
    // (&silver=N: a test floor's purse -- 11-24, the seat eyes-1124, his "how is tester supposed to have dinner with 0 silver door?" on the supper's door: the fixture walks in with none)
    var data0 = (B.from && B.from.data) || {}, svQ = R.emb ? null : /[?&]silver=(\d+)/.exec(R.q || ''); R0.silver = svQ ? +svQ[1] : data0.silver || 0; R0.kills = JSON.parse(JSON.stringify(data0.kills || {})); R0.xpBank = 0;
    if (R.emb) R0.flags = JSON.parse(JSON.stringify(data0.flags || {})); // (inside the 8-bit: its flags, all of them, and back out at the door)
    else R0.flags = JSON.parse(JSON.stringify(R.flags0 || {})); // (the test's from its address: &flags=, &drained -- R.make)
    if (/[?&]watch\b/.test(R.q)) members.forEach(function (u) { u.guest = true; u.classAI = true; }); // (&watch: the class tactics run the four, as the bench does)
    // the light: the party's carried torch (&light=none | torch | lantern), in the first free hand in the marching order (js/light.js handsFree, then handForLight)
    var lw = (/[?&]light=([a-z]+)/.exec(R.q) || [])[1] || (R.def.dark === false || R.def.roost ? 'none' : 'torch'); // (the town by day: no torch lit; nor under a roost -- R.roostLights)
    if (lw !== 'none' && !R.emb && !members.some(function (u) { return u.torch && u.torch.lit; })) { // (inside the 8-bit, the light is the party's own: the battle's enter took up its torch)
      var bearer = members.filter(function (u) { return L.handsFree(u) > 0; })[0] || members.filter(function (u) { return L.handForLight(u); })[0] || lead; // (a free hand first: a two-hander drops it to swing)
      bearer.torch = lw === 'lantern' ? L.make('lantern', false) : { lit: true, kind: 'torch' }; L.regrip(bearer);
    }
    R0.roostLines = R.def.roost ? R.roostLights(B) : null; // (said with the floor's hello: R.script)
    R0.encIn = R.ENC || R.resetEnc(R0);
    // the whole party on the M menu out of a fight (ui.js gridHost's hooks): any of the four EQUIPs, takes up a light, drinks a potion; ORDER is the formation on the floor
    // (Griz, 10-13: "Gonna have to see the whole party menu on menu even when it's in party token mode, and even if barley is front man should be able to have Aurdin
    // equip a lantern"). The test's own four carry no lantern, so the pack gets one Hooded Lantern for it (a save walks in with its own pack)
    B.menuCalm = function () { return (R0.mode === 'walk' || R0.mode === 'order') && !R.tracking(R0).length; };
    B.menuUnits = function () { return B.menuCalm() ? R0.members : B.units; };
    B.menuOrder = function () { R0.keys.push('order'); };
    B.menuAct = function (kind, a, unitOf) { return R.menuAct(B, kind, a, unitOf); };
    B.menuClosed = function () { R.regear(B); };
    B.menuSave = function () { return R.canSave(B); }; // (SAVE on the M menu out of a fight, inside the 8-bit: R.save)
    B.floorMarks = function (c) { R.floorMarks(c, B); }; B.marksOver = function (c) { R.marksOver(c, B); }; // (ORDER's box on the floor, under the figures: ui.js drawBattle's hook)
    B.screenOver = function (c) { R.screenOver(c, B); }; // (over the screen, after the world: a store's name on its sign -- R.screenOver)
    if (!R.emb && !/[?&]save\b/.test(R.q) && !(B.inv || []).some(function (s) { return s.id === 'lantern' && s.n > 0; })) (B.inv = B.inv || []).push({ id: 'lantern', n: 1 });
    // walked in from a save, the pack is the party's own: no loan (every grid fight not opened from inside the 8-bit lends a crossbow, bolts, arrows and a rope -- js/save.js
    // SV.armoury; the 8-bit's party carries only what it brought, Griz 09-27). The test's four keep the ladder's kit
    if (/[?&]save\b/.test(R.q)) B.inv = JSON.parse(JSON.stringify(data0.inv || [])).map(function (s) { return Array.isArray(s) ? { id: s[0], n: s[1] } : s; });
    // in by the stair up, where the 8-bit's warp from the Warrens' second floor lands (warrens_b to warrens_d (2, 12))
    var e = R.def.entry[0], fw0 = R.def.face || [0, -1]; lead.x = e[0]; lead.y = e[1]; lead.facing = D.spr.facingFor(fw0[0], fw0[1]); R0.fw = fw0.slice(); // (the town: in at its gate, facing in)
    // inside the 8-bit: on the square its warp set the party down on, the way it faced (the 8-bit's compass on the turned grid: R.FACE8)
    var eo = R.emb && R.emb.opts; if (eo && eo.at8) { var e8 = R.def.from8(eo.at8[0], eo.at8[1]); if (G.canStand(lead, e8[0], e8[1])) { lead.x = e8[0]; lead.y = e8[1]; } var fw8 = { up: [-1, 0], down: [1, 0], right: [0, -1], left: [0, 1] }[eo.dir]; if (fw8) { R0.fw = fw8; lead.facing = D.spr.facingFor(fw8[0], fw8[1]); } } // (in off the stair walking the 8-bit's east: the grid's -y)
    R.into(B, R0.rest);
    B.focus(lead);
    R.bucketProp(B); // (the bucket on its crate, if it is there)
    R.layChests(B); // (the 8-bit map's chests, opened or not by its flags)
    R.ropeUse(); // (the Rope & Grapple, usable from the menu on the floor: the floating one)
    // the pack's check at the stairs starts here: all the party owns as it walks on, the pack as it walks on, an empty ledger (R.handback)
    R0.ledger = []; R0.pack0 = R.owned(B); R0.inv0 = R.counts(B.inv);
    // the zone's creatures fetched behind, so a fight's figures are there when it falls (the town has no table: no random fights in Silverton, as in the 8-bit)
    var Z = window.DS.DATA.encounters[R.def.zone8 === undefined ? 'warrens_d' : R.def.zone8], kinds = [];
    (Z ? Z.groups : []).forEach(function (g) { g.e.forEach(function (e2) { var f = D.FOES[e2[0]]; if (f && f.sheet && kinds.indexOf(f.sheet) < 0) kinds.push(f.sheet); }); });
    if (D.spr.prefetch) D.spr.prefetch(kinds);
  };
  // random fights at half the 8-bit's rate (RULED 10-13, Griz: "default random encounter rate down 50% from 8bit"): the 8-bit's count between them, doubled
  R.RATE = 2;
  R.resetEnc = function (R0) { var Z = window.DS.DATA.encounters[R.def && R.def.zone8 !== undefined ? R.def.zone8 : 'warrens_d'], r = (Z && Z.rate) || [18, 40]; return (r[0] + D.rint(r[1] - r[0] + 1)) * R.RATE; };
  // off the floor and into the token (no walk: the setup's and the formation's quiet return)
  R.into = function (B, list) { list.forEach(function (u) { var j = B.units.indexOf(u); if (j >= 0) B.units.splice(j, 1); }); R.famPlace(B, true); G.setup(G.map, B.units); B.cache = null; };
  // the wizard's familiar on the floor (10-14, Griz: "familiars aren't properly handled"): it rides its wizard (deep16/js/familiar.js FM.unit: its square is his), so it is on
  // the floor while he is -- on his shoulder or at his feet when he leads, folded into the token with him when he walks inside it (it was left riding the square he last
  // stood on), out with him at a spill -- and home on him at every fold (home). Fallen, it stays off the floor; its hit points go back with the party (R.leaveFloor)
  R.famPlace = function (B, home) {
    var R0 = B.roam, f = R0 && R0.fam; if (!f) return;
    var m = f.master, on = !!m && B.units.indexOf(m) >= 0 && f.hp > 0 && !f.dead, j = B.units.indexOf(f);
    if (home && f.hp > 0 && !f.dead) f.riding = true;
    if (!on && j >= 0) B.units.splice(j, 1);
    if (on && j < 0) { f.riding = true; B.units.push(f); }
  };
  R.famOut = function (R0) { var f = R0.fam; return f ? { gone: f.hp <= 0 || !!f.dead, hp: Math.max(0, f.hp) } : null; }; // (as a fight's result.familiar: deep16/js/embed.js)
  R.zoneAt = function (B, x, y) {
    var M8 = R.def.src8, p = R.def.to8(x, y);
    for (var i = 0; i < (M8.zones || []).length; i++) { var z = M8.zones[i], r = z.rect; if (p[0] >= r[0] && p[1] >= r[1] && p[0] < r[0] + r[2] && p[1] < r[1] + r[3] && R.cond(z.cond, B.roam.flags)) return z.zone; }
    return null;
  };
  // the formation's square for one of them: [ahead, right] off the token, turned to the way it faces (a quarter turn at a time)
  R.axes = function (fw) { return { f: fw, r: [-fw[1], fw[0]] }; };
  R.slot = function (R0, u) { var o = R0.form[u.id] || [0, 0], A = R.axes(R0.fw), t = R0.token; return [t.x + o[0] * A.f[0] + o[1] * A.r[0], t.y + o[0] * A.f[1] + o[1] * A.r[1]]; };
  R.toForm = function (R0, u) { var A = R.axes(R0.fw), dx = u.x - R0.token.x, dy = u.y - R0.token.y; return [dx * A.f[0] + dy * A.f[1], dx * A.r[0] + dy * A.r[1]]; };
  R.snap = function (dx, dy, prev) { if (dx && dy) return prev[0] === Math.sign(dx) && !prev[1] ? prev : prev[1] === Math.sign(dy) && !prev[0] ? prev : [Math.sign(dx), 0]; return [Math.sign(dx), Math.sign(dy)]; };

  // every square the token could walk to from where it stands, and how many steps (no corner cut past a wall: battle.js route)
  R.flood = function (u, from, maxD) {
    var key = function (x, y) { return x + ',' + y; }, d = {}, q = [from];
    var ok = function (x, y) { return G.canStand(u, x, y, { ghost: true }); };
    d[key(from[0], from[1])] = 0;
    while (q.length) {
      var c = q.shift(), dc = d[key(c[0], c[1])]; if (dc >= maxD) continue;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
        var nx = c[0] + dx, ny = c[1] + dy, k = key(nx, ny); if ((!dx && !dy) || d[k] != null || !ok(nx, ny)) continue;
        if (dx && dy && (!ok(c[0] + dx, c[1]) || !ok(c[0], c[1] + dy))) continue;
        d[k] = dc + 1; q.push([nx, ny]);
      }
    }
    return d;
  };

  // the place's time, for its top line and its card (11-04, the house lane's Tuesday 11, his "where do we show time of day?"): the house's clock as a clock and its band --
  // "15:00, afternoon" (js/hours.js H16.hourNow: THE WORLD's hour under the house, a test door's &hour=; an outdoor top floor's own hour); '' with no clock
  R.timeLine = function (B) {
    var h = null;
    try { h = R.def.outdoors && R.def.hour != null && !(R.def.hours && D.hours) ? R.def.hour : D.hours && D.hours.hourNow ? D.hours.hourNow(R.q, B) : null; } catch (e) { return ''; } // (a door with no clock to ask says no hour: the words never stop the floor)
    if (h == null || isNaN(h)) return '';
    var hh = ((h % 24) + 24) % 24, mm = Math.round((hh % 1) * 60), hr = Math.floor(hh) + (mm === 60 ? 1 : 0);
    return ('0' + (hr % 24)).slice(-2) + ':' + ('0' + (mm % 60)).slice(-2) + ', ' + (D.hours && D.hours.band ? D.hours.band(hh) : '');
  };
  // ------------------------------------------------------------------ the script: walk, the formation, the fights
  R.script = function* (B) {
    var R0 = B.roam;
    if (R.def.music) D.music(R.def.music); // (a floor's own tune at the door -- the town's, the 8-bit's Silverton's: the party-token map lane's 10-20 note 1, "no music in roam")
    if (R.def.town && R.def.hello) { // (a floor of its own words: the mines' top floors, js/mines.js -- and under a roost its law, R.roostLights)
      var tlF = R.def.helloClock ? R.timeLine(B) : '', hlF = R.def.hello.slice(); if (tlF) hlF[0] = hlF[0] + '  {g}' + tlF + '.{/}'; // (the hour on the place's line, as Silverton's card: 11-16, the words-and-boxes seat)
      B.card(R.wrap(hlF.concat(R0.roostLines || [])), 420);
      if (R.def.bunks && R.def.bunks.length) B.bunkBox = { key: R.def.key, card: B.cards[B.cards.length - 1] }; // (the bunkhouses' words in their boxes while this card is up: js/mines.js M.BUNKBOX)
    }
    // (Silverton's card says where they stand: in at the gate, or at the door a CONTINUE or a show stands them at -- js/town.js T.whereAt)
    // (the words a player reads -- 11-04, the house lane's Tuesday 10 and 11, his "The Wet title and description at the top (uses the word token) are Grim facing not player facing" and
    // "See Silverton Location text (top when you enter) - player facing (where do we show time of day?)": where they stand and the hour, not the map's make)
    else if (R.def.town) { var tlS = R.timeLine(B); B.card(R.wrap(['{y}SILVERTON{/}, ' + (D.town.whereAt ? D.town.whereAt(R.def, R0.token.x, R0.token.y) : 'in at the ' + R.def.gate + ' gate') + '.' + (tlS ? '  {g}' + tlS + '.{/}' : ''), '{g}Click to walk, or the arrows. E: a word with someone beside you. O: the formation. L: the town map.{/}']), 420); }
    else { var tlW = R.timeLine(B); B.card(['{y}THE WET{/}: the flooded floor under the workings.' + (tlW ? '  {g}' + tlW + '.{/}' : ''), '{g}Click to walk, or the arrows. O: the formation.{/}'], 420); }
    while (true) {
      var t = R0.token;
      if (R0.mode === 'over') { yield 1; continue; }
      if (R0.fightOut && R.fightOutGo) { var fo = R0.fightOut; R0.fightOut = null; yield* R.fightOutGo(B, fo); continue; } // (out of a fight off an `exitsOnly` floor's grounds: to the world map -- R.after, 11-21)
      // a group on its way in (RULED 10-13, Griz: "1 yes" -- the approach before the fight): it walks at its own speed while the token walks or stands, and
      // the fight starts where they meet; one that got away from a fight comes after the party, or loses it (R.tickGroups)
      if (R0.groups.length) {
        var hitG = R.tickGroups(B);
        if (hitG) { yield* R.engage(B, hitG, false, hitG.mode === 'pursue' ? 'caught' : hitG.why); continue; }
      }
      if (R.warnDue(B)) { yield* R.lanternMan(B); continue; } // (the herd thinned: the lantern man comes down -- R.WARN_AT)
      if (D.hours && D.hours.due(B)) { yield* D.hours.beat(B); continue; } // (Silverton's hours and words: a mission's card, a scene -- js/hours.js)
      var k = R0.keys.shift();
      var trk = R.tracking(R0);
      if (k === 'order') { if (trk.length) { D.sfx('miss'); B.card(['{g}Not with them coming.{/}'], 120); } else yield* R.order(B); continue; }
      if (k === 'haul') { if (!trk.length && R.floatInReach(B)) yield* R.ropeHaul(B); continue; }
      if (k === 'save') { if (R.canSave(B)) yield* R.save(B); continue; }
      if (k === 'act') { if (!trk.length) yield* R.act(B); else { R0.acts = []; D.sfx('miss'); B.card(['{g}Not with them coming.{/}'], 120); } continue; }
      if (k === 'use') { var un = R.useNear(B); if (un && !trk.length) yield* R.fire(B, un.trig, un.sq); else D.sfx('miss'); continue; }
      // (F: a group coming, the fight now at this range -- its card says so; nothing coming, a fight called up, the test door's alone -- 10-14, his play inside the game: "why
      // could i hit 'f' just then?", a Gray Ooze called up out of nothing on the real floor)
      if (k === 'fight') { if (trk.length) yield* R.engage(B, trk[0], false, 'yours'); else if (!R.emb && R.def.wet) yield* R.encounter(B, 'asked'); continue; } // (no fights called up in town)
      var ck = R0.clicks.shift();
      if (ck) {
        // a click walks a short way only (10-14, Griz: "trying to get the hand pop-up by clicking on the rune is hilarious. Click to move only on squares within x ft (30-50?)":
        // the seat's pick, 50 ft by the path); and a click on the mark itself, while it is drawn on its wall, is a hand on it -- from beside it, walking there first if near
        var mk = R.runeAt(B, ck.x, ck.y), sq = mk ? null : D.iso.pick(ck.x, ck.y, R.pickZ());
        if (mk) {
          var pm = R.besidePath(B, mk.sq);
          if (pm && pm.length * 5 <= R.clickFt()) { yield* R.walkBeside(B, mk.sq); if (Math.max(Math.abs(R0.token.x - mk.sq[0]), Math.abs(R0.token.y - mk.sq[1])) <= 1) yield* R.fire(B, mk.trig, mk.sq); }
          else R.tooFar(B);
          continue;
        }
        var dc = mk ? null : (R.def.town && D.town && D.town.doorClick && D.town.doorClick(B, ck.x, ck.y)) || (R.def.doorClick && R.def.doorClick(B, ck.x, ck.y)) || null; // (a click on a door drawn in its wall: in by it, from beside its threshold -- js/town.js; a floor's own on the diamonds, def.doorClick -- js/solskaft.js, 11-12. Both asked in turn since 11-18: a floor of its own words is `town` too (js/mines.js), so the town's top-view test took every click there and def.doorClick was never asked -- his "door wasn't clickable (had to arrow)", "can't click on door")
        if (dc) { yield* R.walkInto(B, dc.trig, dc.sq); continue; }
        // someone clicked by their figure where the square under the pointer holds nothing (10-28, his "Higertha isn't clickable interface (had to keyboard)": she stands
        // behind Mama's hatch on a wall square, and iso.pick picks only open ones): walked beside them -- beside their hatch, if they keep one -- and the word had (R.folkAt)
        var fk = !sq || !R.useAt(B, sq.x, sq.y) ? R.folkAt(B, ck.x, ck.y) : null;
        if (fk) {
          if (fk.trig.town === 'talk' && R.def.room && R.def.across) { yield* R.fire(B, fk.trig, fk.sq); continue; } // (a keeper behind a counter: T.fire walks across from them)
          var pf = R.besidePath(B, fk.sq); if (pf && pf.length * 5 <= R.clickFt()) { if (yield* R.walkBeside(B, fk.sq)) yield* R.fire(B, fk.trig, fk.sq); } else R.tooFar(B); continue;
        }
        var su = !sq || !R.useAt(B, sq.x, sq.y) ? R.solidUse(B, ck.x, ck.y) : null; // (a spiral, a sign on a wall: walked beside, and used -- R.solidUse)
        if (su) { var ps = R.besidePath(B, su.sq); if (ps && ps.length * 5 <= R.clickFt()) { if (yield* R.walkBeside(B, su.sq)) yield* R.fire(B, su.trig, su.sq); } else R.tooFar(B); continue; }
        if (sq) {
          var use = R.useAt(B, sq.x, sq.y);
          if (!use && R.def.room && R.def.across && sq.x === R.def.across[0] && sq.y === R.def.across[1]) use = R.useAt(B, sq.x, sq.y - 1); // (the spot across the counter clicked: the word with the keeper)
          if (use && use.town === 'talk' && R.def.room && R.def.across) { yield* R.fire(B, use, [sq.x, sq.y]); continue; } // (the keeper or the counter clicked: the word across the counter -- js/town.js T.fire walks there)
          if (use && use.town === 'door') { yield* R.walkInto(B, use, [sq.x, sq.y]); continue; } // (a door's threshold clicked: onto it, then in)
          if (use) { var pu = R.besidePath(B, [sq.x, sq.y]); if (pu && pu.length * 5 <= R.clickFt()) { if (yield* R.walkBeside(B, [sq.x, sq.y])) yield* R.fire(B, use, [sq.x, sq.y]); } else R.tooFar(B); continue; } // (only from beside it: R.walkBeside)
          var pth = R.walkRoute(t, [sq.x, sq.y]);
          if (!pth) { D.sfx('miss'); B.card(['{g}No way there from here.{/}'], 120); }
          else if (pth.length * 5 > R.clickFt()) R.tooFar(B);
          else R0.path = pth;
        }
      }
      // the arrows: the screen's own directions, a square's diagonal on the grid (10-13, Griz: "Can arrow keys default move diagonal?"); two at once are the grid's
      // straight ways (up and right: the screen's upper right). A diagonal into a corner slides along the open side
      var dx0 = (I.held.down ? 1 : 0) - (I.held.up ? 1 : 0) + (I.held.right ? 1 : 0) - (I.held.left ? 1 : 0), dy0 = (I.held.down ? 1 : 0) - (I.held.up ? 1 : 0) - (I.held.right ? 1 : 0) + (I.held.left ? 1 : 0);
      if (D.topview && D.iso.map && D.iso.map.top) { var ar = D.topview.arrows(I.held); dx0 = ar[0]; dy0 = ar[1]; } // (north up the screen: up is north, the grid's -y -- js/topview.js)
      var dir = dx0 || dy0 ? [Math.sign(dx0), Math.sign(dy0)] : null, dk = dir ? dir.join(',') : '';
      // a press against a wall that holds the 8-bit's USE -- the mark -- is a hand on it, as E is (10-14, Griz: "let activation as well as directional press against it trigger it
      // (diagonal is tricky)"): once a press, held or new, till the arrows let go or turn (R.pressInto)
      if (dk !== R0.pressed) R0.pressed = null;
      if (dir && !R0.pressed && !trk.length) { var pr = R.pressInto(B, dir); if (pr) { R0.pressed = dk; R0.path = null; t.facing = D.spr.facingFor(pr.sq[0] - t.x, pr.sq[1] - t.y); t.anim = 'idle'; t.animT = B.t; yield* R.fire(B, pr.trig, pr.sq); continue; } }
      if (dir) {
        var okS = function (x, y) { return G.canStand(t, x, y); }, tries = dir[0] && dir[1] ? [dir, [dir[0], 0], [0, dir[1]]] : [dir], went = null;
        for (var ti = 0; ti < tries.length && !went; ti++) { var d0 = tries[ti], tx = t.x + d0[0], ty = t.y + d0[1]; if (!okS(tx, ty)) continue; if (d0[0] && d0[1] && (!okS(t.x + d0[0], t.y) || !okS(t.x, t.y + d0[1]))) continue; went = [tx, ty]; }
        R0.path = went ? [went] : null; if (!went) t.facing = D.spr.facingFor(dir[0], dir[1]);
      }
      if (R0.path && R0.path.length) {
        var to = R0.path[0];
        // the drowned stair's first row asks before anyone wades in (10-14, Griz: "I note no pop-up where you can now wade in ... and so didn't get to test rope without fight"): the
        // 8-bit's ROPE THEM OUT / WADE IN / LEAVE, from the landing -- WADE IN goes in and the Keeper is there; the rope hauls from where they stand; LEAVE stays. Once an arrow press
        if (R.wadeAsk(B, to)) {
          R0.path = null; t.anim = 'idle'; t.animT = B.t; t.facing = D.spr.facingFor(to[0] - t.x, to[1] - t.y);
          if (!dk || R0.pressed !== dk) { R0.pressed = dk || null; yield* R.stairScene(B, { id: 'stair' }, to); } else yield 1;
          continue;
        }
        R0.path.shift();
        if (!G.canStand(t, to[0], to[1])) { R0.path = null; yield 1; continue; }
        yield* R.step(B, t, to);
        var ev = yield* R.arrive(B);
        if (ev) R0.path = null;
        if (!R0.path || !R0.path.length) { t.anim = 'idle'; t.animT = B.t; }
        continue;
      }
      yield 1;
    }
  };
  // THE SQUARE A CLICK MEANS ON A FLOOR OF HEIGHTS (12-19, the road seat bridge-1219; his note of 12-20 on the road's card: "getting can't move here clicks"): the walk
  // asks js/iso.js for the square under the mouse at height 0 first (the street under a roof), so on a floor where low ground lies BEHIND high ground on the screen -- the
  // chasm behind the bridge's deck, the rune-room behind First Lamp's bay -- a click on the high square took the hidden low one: "No way there from here" on the bridge,
  // a walk into the rune-room at the lamp. A floor that says `pickFront` is asked for the front-most square, the one the eye sees (the road's floors: js/highway.js)
  R.pickZ = function () { return R.def && R.def.pickFront ? null : 0; };
  R.step = function* (B, u, to) {
    var dx = to[0] - u.x, dy = to[1] - u.y;
    u.tween = { fx: u.x, fy: u.y, fz: G.gzAt(u, u.x, u.y), t: 0, dur: STEP, mode: null };
    u.facing = D.spr.facingFor(dx, dy); if (u.anim !== 'walk') { u.anim = 'walk'; u.animT = B.t; }
    u.x = to[0]; u.y = to[1];
    if (B.roam && u === B.roam.token) { B.roam.fw = R.snap(dx, dy, B.roam.fw); B.keepInView(u); }
    yield STEP;
  };
  // each square the token reaches: the floor's doors, its trigger squares, then the 8-bit's step count (js/world.js arrive: a road counts half)
  R.arrive = function* (B) {
    B.roam.steps++;
    var ev = yield* R.landed(B); if (ev) return ev;
    var R0 = B.roam, t = R0.token;
    if (R.tracking(R0).length) return null; // (no count while a group is coming: one that lost the party holds nothing up)
    if (R.zoneAt(B, t.x, t.y)) {
      R0.encIn -= 1;
      if (R0.encIn <= 0) { R0.encIn = R.resetEnc(R0); yield* R.encounter(B, 'steps'); return 'fight'; }
    }
    return null;
  };
  // what the token's square does when the party stands on it: a way off the floor, the stair's ask, a trigger square. Each step's (R.arrive), and once as a gather ends there
  // (RULED 10-14, Griz: "2 yes" -- the others' squares on the way to the token, and every square in a fight, do nothing: the 8-bit's party is its square)
  R.landed = function* (B) {
    var R0 = B.roam, t = R0.token, p8 = R.def.to8(t.x, t.y);
    if ((R.def.doors || []).some(function (d) { return d[0] === t.x && d[1] === t.y; })) {
      var up = R.def.stairUp.some(function (d) { return d[0] === t.x && d[1] === t.y; });
      if (R.def.room) { yield* D.town.goOut(B); return 'door'; } // (a room's door: back to the street -- js/town.js)
      if (R.def.town) { yield* D.town.wayOut(B, [t.x, t.y]); return 'door'; } // (the town's roads off the floor: the world map takes the party on there, later -- js/town.js)
      // the house's Wet (10-22, the Wet seat): its stairs up to the stalls and the workings are the top levels' floors, walked as their own ways are (js/mines.js M.warp: the
      // party into the save and on); a way to a floor the grid has not got (the Burial, drained) is said there, the party kept
      if (R.house() && R.def.wet && D.mines) { var wh = R.warpsOn(R.def.src8, R0.flags).filter(function (w) { return w.x === p8[0] && w.y === p8[1]; })[0]; if (wh) { yield* D.mines.warp(B, wh); return 'door'; } }
      if (R.emb) { yield* R.leaveFloor(B, 'out', [t.x, t.y]); return 'door'; } // (inside the 8-bit: off the floor, and the 8-bit takes its own warp from this square)
      var w8 = R.warpsOn(R.def.src8, R0.flags).filter(function (w) { return w.x === p8[0] && w.y === p8[1]; })[0], to8 = w8 ? w8.to : up ? 'warrens_b' : 'warrens_c', nm8 = ((window.DS.DATA.maps || {})[to8] || {}).name || to8; // (the map's own warp: the Burial's too, drained)
      B.card(R.wrap(['{y}The way to ' + nm8 + '{/}: here the 8-bit takes the party on (' + to8 + ').', '{g}(the test keeps you on the Wet){/}']), 300);
      R.packCard(B);
      return 'door';
    }
    var trig = R.triggerAt(B, p8[0], p8[1], 'step');
    if (R.wadeAsk(B, [t.x, t.y])) { yield* R.stairScene(B, { id: 'stair' }, [t.x, t.y]); return 'trigger'; } // (come onto the row some other way: it asks there)
    if (trig && trig.town === 'door' && R0.path && R0.path.length) return null; // (a town's door on the way is walked over: it opens where a walk ends, or an arrow's step onto it -- 10-20)
    if (trig) { yield* R.fire(B, trig, [t.x, t.y]); return trig.walkOn ? null : 'trigger'; } // (walkOn: a square that does its thing and lets the walk go on -- the dens' bad air, js/mines.js)
    return null;
  };

  // ------------------------------------------------------------------ the 8-bit's trigger squares on the floor
  R.triggerAt = function (B, x8, y8, on) {
    var R0 = B.roam;
    return (R.def.src8.triggers || []).filter(function (t) { var r = t.rect; return t.on === on && x8 >= r[0] && y8 >= r[1] && x8 < r[0] + r[2] && y8 < r[1] + r[3] && R.cond(t.cond, R0.flags) && !(t.once && R0.flags['trig:' + t.id]) && !R0.spent[t.id]; })[0] || null;
  };
  R.useAt = function (B, x, y) { var p = R.def.to8(x, y), c = R.chestAt(p[0], p[1]); return c ? { id: 'chest', on: 'use', chest: c } : R.triggerAt(B, p[0], p[1], 'use'); };
  // the person whose figure is under the pointer, by its box on the screen as a fight picks one (js/ui.js UI.pickUnit): their word's trigger and the square it is had at --
  // their hatch, if they keep one (js/hex.js HX.def), else where they stand
  R.folkAt = function (B, mx, my) {
    if (!D.ui || !D.ui.pickUnit) return null;
    var u = D.ui.pickUnit(B, mx, my, function (w) { return typeof w.npc === 'string'; });
    if (!u || typeof u.npc !== 'string') return null;
    var hatch = (R.def.src8.triggers || []).filter(function (t) { return t.on === 'use' && t.hatch && t.npc === u.npc && R.cond(t.cond, B.roam.flags); })[0];
    if (hatch) { var hq = R.def.from8(hatch.rect[0], hatch.rect[1]); return { trig: hatch, sq: hq, u: u }; }
    var tr = R.useAt(B, u.x, u.y);
    return tr && tr.town === 'talk' ? { trig: tr, sq: [u.x, u.y], u: u } : null;
  };
  // a USE on a square the pointer can't pick (10-29, Griz: "seems to require keyboard to use the stairs up in the hex"): iso.pick takes open squares only, and the Hex's spirals
  // are solid (js/hex.js HX.cell), as its Wall of Boxes and its rail are. On a top view, the solid square drawn under the pointer -- its top raised by its height, its face down to
  // its own ground, the front-most first -- that holds a USE: { trig, sq }, or null (a door drawn in its wall is T.doorClick's, a person by their figure R.folkAt's)
  R.solidUse = function (B, sx, sy) {
    var m = D.iso.map; if (!m || !m.top || !D.topview) return null;
    var TS = D.topview.TS, z = D.iso.inWorld ? 1 : D.iso.zoom, hw = D.iso.inWorld ? D.W / D.iso.zoom / 2 : D.W / 2, hh = D.iso.inWorld ? D.H / D.iso.zoom / 2 : D.H / 2;
    var wx = (sx + 0.5 - hw) / z + D.iso.cam.x, wy = (sy + 0.5 - hh) / z + D.iso.cam.y, gx = Math.floor(wx / TS), g0 = Math.floor(wy / TS);
    for (var gy = g0 + 8; gy >= g0; gy--) {
      var s = m.at(gx, gy); if (!s || s.open || wy < gy * TS - (s.gz || 0) || wy >= (gy + 1) * TS) continue;
      var tr = R.useAt(B, gx, gy); if (tr && tr.town !== 'door') return { trig: tr, sq: [gx, gy] };
    }
    return null;
  };
  // the 8-bit map's chests on the floor (the Wet's one: a greater potion at (38, 21)): a box on its square, opened by E or a click as the 8-bit's EV.chest -- its flag
  // ('chest:<map>:x,y') set, so the 8-bit has it opened too when the party is back (the seam, 10-14)
  R.chestAt = function (x8, y8) { return (R.def.src8.chests || []).filter(function (c) { return c.x === x8 && c.y === y8; })[0] || null; };
  R.chestKey = function (c) { return 'chest:' + R.def.src8.id + ':' + c.x + ',' + c.y; };
  R.chestScene = function* (B, c) {
    var R0 = B.roam, k = R.chestKey(c);
    if (R0.flags[k]) { B.card([R.say8('g.empty')], 160); yield 20; return; }
    R0.flags[k] = 1; D.sfx('chest');
    if (c.item) { R.give(B, c.item, c.n || 1, 'the chest'); var it = window.DS.DATA.items[c.item]; B.card([R.say8('g.found').replace('{item}', (it ? it.name : c.item) + ((c.n || 1) > 1 ? ' x' + c.n : ''))], 260); }
    if (c.silver) { R0.silver += c.silver; B.card(['Found ' + c.silver + ' sp.'], 220); }
    yield 30;
  };
  // laid on the floor: its square closed to walking (the 8-bit's chests stand in the way), a box drawn on it, its lid up once opened
  R.layChests = function (B) {
    (R.def.src8.chests || []).forEach(function (c) {
      var q = R.def.from8(c.x, c.y), s = B.map.at(q[0], q[1]); if (!s) return;
      s.walk = false;
      B.map.props.push({ kind: 'chest', sq: s, depth: q[0] + q[1] + 0.4, gz: 0, draw: function (ctx) {
        // (10-29, Griz: "different or bigger sprites for chests (i.e. this layer)" and "no way a player could see this chest other than color change on mouseover": in the world's
        // picture a pixel is the world's, so a size by the zoom drew it at the zoom twice -- half a square's box was 9 px wide on the mines' floors at 0.5. Now the art desk's
        // iron-banded chest, ART-112's top-down piece (js/topview.js TV.piece), a square's size, its lid up and the dark inside once opened; the box by code where the art is off)
        var iso = D.iso, z = iso.inWorld ? 1 : iso.zoom || 1, cc = iso.center(q[0], q[1], B.map.gz(q[0], q[1])), sc = iso.toScreen(cc.x, cc.y), x = Math.round(sc.x), y = Math.round(sc.y), open = !!(B.roam && B.roam.flags[R.chestKey(c)]);
        var TVc = D.topview, pc = TVc && TVc.artOn && TVc.artOn() ? TVc.piece('iron_banded_chest', 0, 'mine') : null;
        if (pc) {
          var LID = 14, w = pc.w * z, h = pc.h * z, x0 = x - pc.ax * z, y0 = y + (iso.map && iso.map.top ? 14 : 8) * z - pc.ay * z;
          if (!open) { ctx.drawImage(pc.im, pc.x, pc.y, pc.w, pc.h, x0, y0, w, h); return; }
          ctx.drawImage(pc.im, pc.x, pc.y + LID, pc.w, pc.h - LID, x0, y0 + LID * z, w, h - LID * z); // (the body)
          ctx.fillStyle = '#0c0806'; ctx.fillRect(x0 + 4 * z, y0 + (LID - 3) * z, w - 8 * z, 7 * z); // (the dark inside)
          ctx.drawImage(pc.im, pc.x, pc.y, pc.w, LID, x0, y0 - 8 * z, w, LID * z); // (the lid up)
          return;
        }
        z *= 1.6; // (the box by code: a square's size, as the art's)
        ctx.fillStyle = '#1e1208'; ctx.fillRect(x - 9 * z, y - 9 * z, 18 * z, 10 * z);
        ctx.fillStyle = '#7a4e22'; ctx.fillRect(x - 8 * z, y - 8 * z, 16 * z, 8 * z);
        ctx.fillStyle = '#c8a040'; ctx.fillRect(x - 8 * z, y - 5 * z, 16 * z, 1 * z); ctx.fillRect(x - 1 * z, y - 6 * z, 2 * z, 3 * z); // (the band and the hasp)
        if (open) { ctx.fillStyle = '#0c0806'; ctx.fillRect(x - 7 * z, y - 9 * z, 14 * z, 2 * z); ctx.fillStyle = '#6a4220'; ctx.fillRect(x - 8 * z, y - 15 * z, 16 * z, 6 * z); } // (the lid up, the dark inside)
        else { ctx.fillStyle = '#8a5a2a'; ctx.fillRect(x - 8 * z, y - 11 * z, 16 * z, 3 * z); }
      } });
    });
    B.map.sorted = null; G.setup(B.map, B.units);
  };
  // the shortest walk to a square beside `at` ([] when beside it already, null when there is none)
  R.besidePath = function (B, at) {
    var t = B.roam.token;
    if (Math.max(Math.abs(t.x - at[0]), Math.abs(t.y - at[1])) <= 1) return [];
    var best = null, bl = Infinity;
    for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var q = [at[0] + dx, at[1] + dy]; if ((!dx && !dy) || !G.canStand(t, q[0], q[1])) continue; var p = R.walkRoute(t, q); if (p && p.length < bl) { bl = p.length; best = p; } }
    return best;
  };
  // the token onto a square, a step at a time as a click's walk (a room's spot across the counter from its keeper: js/town.js T.fire). True if it got there
  // a beat that stops a walk where it stands (12-02: Papa and Lymen's talk at the Hex's front door, js/hours.js H16.papaDue -- a click on the Hex's door walked by here and in,
  // and the floor's beats are asked only between the main loop's steps): the walk ends short, and the loop plays the beat next
  // a walk under way: steps still to take (12-02: a walk ENDED leaves R0.path an empty list -- the loop shifts each step off -- and the floor's beats asked `!R0.path`, so after any
  // walk the hour's turn, the Pit's word, the Hex boy, the lantern man, the bands coming in and Papa's talk all waited for a door to null it)
  R.walking = function (R0) { return !!(R0 && R0.path && R0.path.length); };
  R.walkStop = function (B) { return !!(D.hours && D.hours.papaDue && D.hours.papaDue(B)); };
  R.walkTo = function* (B, at) {
    var t = B.roam.token; if (t.x === at[0] && t.y === at[1]) return true;
    var p = R.walkRoute(t, at); if (!p) return false;
    while (p.length) { yield* R.step(B, t, p.shift()); var ev = yield* R.arrive(B); if (ev) return false; if (p.length && R.walkStop(B)) { t.anim = 'idle'; t.animT = B.t; return false; } }
    t.anim = 'idle'; t.animT = B.t; return t.x === at[0] && t.y === at[1];
  };
  // a door clicked -- drawn in its wall (js/town.js T.doorClick) or its threshold (R.useAt) -- walked to, and in from its threshold with the last step finished (10-28, his find
  // on Silverton's doors: "There's a thing where if you click on a door you enter it before the character walks there" -- it had gone in from the square beside the threshold);
  // a threshold someone stands on, or no way onto it, from beside it as before
  R.walkInto = function* (B, trig, sq) {
    var t = B.roam.token, p = t.x === sq[0] && t.y === sq[1] ? [] : R.walkRoute(t, sq);
    if (!p) { var pb = R.besidePath(B, sq); if (pb && pb.length * 5 <= R.clickFt()) { if (yield* R.walkBeside(B, sq)) yield* R.fire(B, trig, sq); } else R.tooFar(B); return; }
    if (p.length * 5 > R.clickFt()) { R.tooFar(B); return; }
    if (!(yield* R.walkTo(B, sq))) return;
    yield* R.fire(B, trig, sq);
  };
  // true if the token stands beside `at` at the end: a walk stopped on the way -- a trigger, a fight, the dens' bad air -- leaves it short, and what was clicked is not
  // reached (10-28, his eye on the dens: "clicking on the chest in the poison gas area lets you collect from 6 away")
  R.walkBeside = function* (B, at) {
    var t = B.roam.token, best = R.besidePath(B, at);
    while (best && best.length) { yield* R.step(B, t, best.shift()); var ev = yield* R.arrive(B); if (ev || (best.length && R.walkStop(B))) break; } // (R.walkStop: a beat on the way, 12-02)
    t.anim = 'idle'; t.animT = B.t;
    return Math.max(Math.abs(t.x - at[0]), Math.abs(t.y - at[1])) <= 1;
  };
  // the token's walk round the people standing in the street (a town: js/town.js), not through them -- a route by default ghosts through every figure, and on the Wet
  // nobody stood on the floor but the token (10-20)
  R.solid = function () { return !!(R.def && R.def.town); };
  // a walk's way on the floor: in town, round the people and down the slope a step at a time (each square within a step of the one before -- a fight's route keeps to
  // the level it starts on, and the slope off Fountain Street is a stair of single steps: 10-20); elsewhere the fight's own route
  R.walkRoute = function (u, to) {
    if (!R.def || !G.map) return D.Battle.route(u, to);
    // (an iso roam's walk -- the Wet -- the same search, a diagonal a step as the grid has it, so still the fewest squares, and a turn a hair: of the walks that long, the
    // straightest -- 10-29, Griz: "any way to have the mouseover pathing in iso-roam prefer straight lines over zig-zag? or just not prefer?"; the fight's breadth-first
    // route, D.Battle.route, took the first diagonal it found at every square)
    var town = !!R.def.town;
    // the town's walk (10-20, Griz, on the north-up town: "i think it's using grid movement plotting (diagonal technically more efficient) and we should convince it
    // north-south is more convenient mouse-click movement"): straight runs north-south and east-west, the fewest turns, the first leg north or south -- a diagonal
    // costs DIAG (taken only where no straight way serves), a turn TURN, an east-west first step a hair more than a north-south one. Each square within a step of
    // the height of the one before (a fight's route keeps to its own level; the slope off Fountain Street is a stair of single steps). Bounded at R.WALK_MAX
    var W = G.map.w, st = G.map.def.step, DIAG = town ? R.WALK_DIAG : 1, TURN = town ? R.WALK_TURN : R.WALK_TURN_ISO, MAX = R.WALK_MAX;
    var DIRS = [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]];
    var ok = function (x, y, fx, fy) { return G.canStand(u, x, y) && Math.abs(G.map.gz(x, y) - G.map.gz(fx, fy)) <= st; };
    var best = {}, prev = {}, heap = [], push = function (n) { heap.push(n); var i = heap.length - 1; while (i > 0) { var p2 = (i - 1) >> 1; if (heap[p2].c <= n.c) break; heap[i] = heap[p2]; i = p2; } heap[i] = n; };
    var pop = function () { var top = heap[0], last = heap.pop(); if (heap.length) { var i = 0; for (;;) { var l = 2 * i + 1, r = l + 1, m = i; if (l < heap.length && heap[l].c < (m === i ? last.c : heap[m].c)) m = l; if (r < heap.length && heap[r].c < (m === i ? last.c : heap[m].c)) m = r; if (m === i) break; heap[i] = heap[m]; i = m; } heap[i] = last; } return top; };
    var key = function (x, y, d) { return (y * W + x) * 9 + d; }, k0 = key(u.x, u.y, 8), goal = null;
    best[k0] = 0; push({ x: u.x, y: u.y, d: 8, c: 0, k: k0 });
    while (heap.length) {
      var c = pop(); if (c.c > best[c.k] || c.c > MAX) continue;
      if (c.x === to[0] && c.y === to[1]) { goal = c; break; }
      for (var i = 0; i < 8; i++) {
        var dx = DIRS[i][0], dy = DIRS[i][1], nx = c.x + dx, ny = c.y + dy;
        if (!ok(nx, ny, c.x, c.y) || (dx && dy && (!ok(c.x + dx, c.y, c.x, c.y) || !ok(c.x, c.y + dy, c.x, c.y)))) continue;
        var cost = c.c + (dx && dy ? DIAG : 1) + (c.d !== 8 && c.d !== i ? TURN : 0) + (town && c.d === 8 && dx && !dy ? 0.01 : 0), nk = key(nx, ny, i);
        if (best[nk] != null && best[nk] <= cost) continue;
        best[nk] = cost; prev[nk] = c.k; push({ x: nx, y: ny, d: i, c: cost, k: nk });
      }
    }
    if (!goal) return null;
    var out = [], kk = goal.k; while (kk !== k0) { var sq = Math.floor(kk / 9); out.unshift([sq % W, Math.floor(sq / W)]); kk = prev[kk]; }
    return out;
  };
  R.WALK_DIAG = 2.5; R.WALK_TURN = 0.4; R.WALK_TURN_ISO = 0.001; R.WALK_MAX = 900; // (a diagonal's cost against a straight step's 1, a turn's, the search's bound)
  R.CLICK_FT = 50; // (a click's walk, by the path: Griz's 30-50, the seat's pick the top of it)
  R.clickFt = function () { return R.def && R.def.town ? R.CLICK_FT * 2 : R.CLICK_FT; }; // (in town, twice: 10-20, Griz, on 50 ft in a town 2,300 ft across: "double for now")
  R.tooFar = function (B) { D.sfx('miss'); B.card(['{g}Too far for a click (' + R.clickFt() + ' ft): click nearer, or walk with the arrows.{/}'], 160); };
  // the mark's glyph on the screen while the works' walls stand whole (the props hook draws it there): a click within its ring
  R.runeAt = function (B, x, y) {
    if (!B.map || !B.map.works || !B.map.works.on) return null;
    var rq = R.def.from8(R.RUNE8[0], R.RUNE8[1]), gz = B.map.gz(rq[0] + 1, rq[1]), c = D.iso.center(rq[0] + 0.5, rq[1], gz + 22 * (D.hscale || 1)), s = D.iso.toScreen(c.x, c.y), r = 13 * (D.iso.zoom || 1);
    if (Math.abs(x - s.x) > r || Math.abs(y - s.y) > r) return null;
    var tr = R.useAt(B, rq[0], rq[1]); return tr ? { trig: tr, sq: rq } : null;
  };
  // what fires: the Settling's sleepers pull the Settling in (data/fights.js wet, js/wet.js); the drowned stair and the rune pull the Keeper in
  // (js/keeper.js); the pool ooze's puddle is a fight made in place on the floor, as a random one is; the rest are the 8-bit's scenes
  // (RULED 10-13, Griz: "the ooze fights should just trigger, the landlord and keeper should still load special as they prevent random encounters"): the
  // jelly, the pool ooze and the puddle ooze are fights made where they lie -- the jelly up out of its pool (the Settling's own squares, data/fights.js wet),
  // a swimmer; the landlord's rim pulls the Settling in, the drowned stair and the rune the Keeper
  R.WAKE = { landlordStep: 'rim', landlord: 'rim' }; // (stepping to the rim, or USE on the landlord's water: the Settling, the landlord speaking first)
  R.OOZES = {
    jelly: { list: ['ochrejelly'], at8: [22, 12], swims: true, flag: 'jellyDead', trig: ['jelly', 'jellyNorth'], line: 'Something ochre heaves up out of the settling pool.' },
    jellyNorth: { list: ['ochrejelly'], at8: [22, 12], swims: true, flag: 'jellyDead', trig: ['jelly', 'jellyNorth'], line: 'Something ochre heaves up out of the settling pool.' },
    poolOoze: { list: ['grayooze'], at8: [29, 13], flag: 'poolOozeDead', trig: ['poolOoze'], line: 'The puddle at the pool\'s edge moves.' },
    ooze: { list: ['grayooze'], at8: null, flag: 'oozeDead', trig: ['ooze'], line: 'The puddle by the path moves.' }
  };
  R.fire = function* (B, trig, at) {
    var R0 = B.roam;
    if (trig.once) R0.flags['trig:' + trig.id] = 1;
    if (trig.town && D.town) { yield* D.town.fire(B, trig, at); return; } // (the town's doors and people: js/town.js)
    var oz = R.OOZES[trig.id];
    if (oz) { yield* R.encounter(B, 'set', { list: oz.list, at: oz.at8 ? R.def.from8(oz.at8[0], oz.at8[1]) : at, swims: oz.swims, flag: oz.flag, trig: oz.trig, line: oz.line, how: 'where it lay' }); return; }
    if (R.WAKE[trig.id]) {
      // the landlord fed or dead: its water is only water (the 8-bit's S.landlord -- 10-14, his play: "settling retriggered post feeding": USE on the deep water had no
      // condition and pulled the Settling in again); fed, the quarter-again XP if it has not been paid (EV.fedXp's once)
      var f0 = B.roam.flags;
      if (f0.otyughDead || f0.otyughFed) {
        var fl0 = [R.say8(f0.otyughDead ? 'w.poolQuiet' : 'w.landlordFed')];
        if (f0.otyughFed && !f0.otyughFedXp) { f0.otyughFedXp = 1; fl0 = fl0.concat(R.pay(B, window.DS.R.fedPool(), R.say8('w.fedXp'))); }
        B.card(R.wrap(fl0), 260); yield 20; yield* R.picks(B); return;
      }
      yield* R.pullIn(B, 'wet', trig, at); R.bucketProp(B); return;
    }
    if (trig.id === 'mark') { yield* R.markScene(B, trig, at); return; }
    if (trig.id === 'stair') { yield* R.stairScene(B, trig, at); return; }
    if (trig.id === 'bucket') { yield* R.bucketScene(B, trig, at); return; }
    if (trig.id === 'chest') { yield* R.chestScene(B, trig.chest); return; }
    if (/^deepCradle\d$/.test(trig.id)) { yield* R.cradle(B, trig, at); return; }
    yield* R.scene8(B, trig, at);
  };
  // any other 8-bit scene on the floor (10-14, Griz: "this is how we'll be doing all the dwarf road and stuff after, so we do it all and do it right" -- the drained stair's
  // dryStair and holdStair here, the road's next): the 8-bit's own script by a hand-back from the square it fired on (js/embed.js DS.roam8.hand 'script': its lines, its
  // fight in its own frame, its flags). What it did to the floor's flag tiles (the stair held, the water back) opens the floor again for them where the party stands
  R.scene8 = function* (B, trig, at) {
    var R0 = B.roam;
    if (R.SCENES[trig.script] && (!R.emb || R.house())) { yield* R.SCENES[trig.script](B, trig, at); return; } // (the second game's own: the drained stair's two, below)
    if (R.house()) return; // (in the game a scene the floor has not got says nothing -- not "the 8-bit's own scene ... held till the floor is the second game's" (11-16, Griz: "the is to come lines is either removed or built, not reworded" -- removed, the words-and-boxes seat))
    if (!R.emb) { B.card(R.wrap(['{y}' + trig.id + '{/}: the 8-bit\'s own scene (' + trig.script + ') -- inside the game the floor hands the party back for it (?at=roam).']), 300); D.sfx('popup'); yield 30; return; } // (a test door's own words)
    var m = yield* R.handOut(B, 'script', { script: trig.script, arg: trig.arg != null ? trig.arg : null, trig: trig.id });
    if (m && !R0.out && R.tileSig(R.def.src8, R0.flags) !== R.def.sig) yield* R.leaveFloor(B, 'reopen', [R0.token.x, R0.token.y]);
  };

  // the drained stair's two scenes on the second game's floor (10-22, the Wet seat: no hand-back since the two games split), the first game's js/deep.js S.dryStair and
  // S.holdStair in its own words (content/text.json deep.*): the dry stair seen, and Pete's five up off its bottom step if they are not up yet; held three nights against the
  // night crews, the water back and the floor laid again with it
  R.SCENES = {
    dryStair: function* (B, trig, at) {
      var R0 = B.roam, f = R0.flags; f.drySeen = 1;
      B.card(R.wrap(R.say8('deep.drySee')), 420); yield 60;
      if (!f.fiveRecovered) { window.DS.R.fiveUp(f, function (id, n) { R.give(B, id, n, 'the dry stair'); }, R0.kills); D.sfx('chest'); B.card(R.wrap([R.say8('deep.dryFive'), R.say8('g.got').replace('{item}', window.DS.DATA.items.fivetokens.name)]), 320); yield 50; }
      B.card(R.wrap([R.say8(f.keeperDone ? 'deep.puddleStill' : 'deep.puddle'), R.say8('deep.doorCut')]), 420); yield 60;
    },
    holdStair: function* (B, trig, at) {
      var R0 = B.roam, f = R0.flags, t = R0.token;
      // the night crews down the daytime way: a set fight a few steps off the stair (the first game's EV.fight five -- a crew boss, two thugs, two robbers -- on the floor, as the oozes'
      // are where they lie), from the roomiest square the party could walk to three to six steps off -- the most open floor round it, so all five stand (the landing's corridor is
      // a square wide), the farther the better
      var reach = R.flood(t, [t.x, t.y], 6), far = null, best = -1, room = function (q) { var n = 0; for (var y = q[1] - 3; y <= q[1] + 3; y++) for (var x = q[0] - 3; x <= q[0] + 3; x++) if (reach[x + ',' + y] != null && !(x === t.x && y === t.y)) n++; return n; };
      Object.keys(reach).forEach(function (k) { var a = k.split(','), q = [+a[0], +a[1]], sc = room(q) * 10 + reach[k]; if (reach[k] >= 3 && sc > best && !R.trapAt(B, q[0], q[1])) { best = sc; far = q; } });
      R0.lastOutcome = null; R0.spent[trig.id] = 1; // (spent while it is fought: the gather after a win stands the party on the stair, and the scene is not asked twice)
      yield* R.encounter(B, 'set', { list: R.HOLD_CREW.slice(), at: far || [t.x, t.y], line: R.say8('deep.holdStair'), how: 'down the daytime way' });
      if (R0.lastOutcome !== 'won' || R0.mode === 'over') { delete R0.spent[trig.id]; return; } // (a run leaves them on the floor after the party, the first game's walk off the stair, and the stair asks again; a loss is the house's)
      B.card(R.wrap([R.say8('deep.holdNights')]), 260); yield 50;
      f.keeperWater = 1;
      B.card(R.wrap([R.say8('deep.waterBack')]), 360); yield 60;
      yield* R.reopen(B);
    }
  };
  R.HOLD_CREW = ['crewboss', 'thug', 'thug', 'robber', 'robber'];
  // the floor laid again where the party stands, by its flags as they are now (a flag tile changed: the water back on the stair) -- the house's party into the save and onto
  // the new floor, as a stair's is (js/mines.js M.go); the test door's four with the floor's flags, pack and purse (M.testMake)
  R.reopen = function* (B) {
    var R0 = B.roam, t = R0.token, a8 = R.def.to8(t.x, t.y), H = D.house, M = D.mines;
    if (R.house() && H && H.playing) { H.fromFloor(B); M.off(B); D.push(R.make('?roam=wet', { save: H.living(H.cur), opts: { at8: a8, dir: R.DIR8[R0.fw[0] + ',' + R0.fw[1]] || null }, house: true })); }
    else if (M) D.push(M.testMake(B, 'wet', '?roam=wet&at=' + a8[0] + ',' + a8[1]));
    yield 1;
  };

  // THE LANTERN MAN (10-22, the Wet seat; the lanes desk, Griz: "There's also a 'send a warning with a lantern man' to warn them about culling the herd too much when they've
  // killed (I think 3 out of 6 before trigger?)"): the Wet's herd is the Warrens' stock -- six crawlers, all six dead the stock's fork (js/rules.js R.fiveUp stockDead, the
  // module's clock: dead stock and Thrane hires Dunmore's stable, TarlynsPit/wiki/the-warrens.md). Once the party has put R.WARN_AT of them on the stone, Skarn sends word
  // down: Jory Slade, the camp's crew boss (the first game's jory, content/npcs.json), with a lantern -- down the stalls' stair, to the party, his words on the counter screen,
  // and back up. Once; the second game only (the house's floor); his lines the seat's drafts (invented.json wet-lantern-man-*)
  R.WARN_AT = 3; R.HERD = 6;
  R.herdDead = function (R0) { return ((R0 && R0.kills) || {}).crawler || 0; };
  R.warnDue = function (B) { var R0 = B.roam; return !!(R.def && R.def.wet && R.house() && R0.mode === 'walk' && !R.walking(R0) && !R.tracking(R0).length && !R0.flags.herdWarned && !R0.flags.stockDead && R.herdDead(R0) >= R.WARN_AT); };
  R.JORY = {
    come: '{y}A lantern{/} comes down the stalls\' stair, and a man under it, picking his way round the wet.',
    who: 'Jory Slade. Crew boss, up top. Skarn sent me down with the lamp.',
    count: 'That\'s {n} of the stock you\'ve put on the stone. Every one of them is a cradle\'s worth of thimbles nobody milks, and Edric writes the short against somebody\'s name.',
    word: 'Down here they\'re stock, not quarry. One comes at you, give it room and walk on. That\'s Skarn\'s word, not mine: kill the herd and the man who owns it hears, and he doesn\'t send a lamp.',
    ask: 'Well?', yes: 'WE\'LL GIVE THEM ROOM', no: 'THEY CAME AT US',
    yesSaid: 'Good. Keep your light off the cradles; they come at a lamp.',
    noSaid: 'They come at anybody. Walk round them. A dead one\'s a line in the book, and the book goes up the hill.',
    go: '{g}Jory takes his lantern back up the stair.{/}'
  };
  R.lanternMan = function* (B) {
    var R0 = B.roam, t = R0.token, f = R0.flags, J = R.JORY, n8 = ((window.DS.DATA || {}).npcs || {}).jory || {};
    f.herdWarned = 1;
    // the man and his lantern, at the foot of the stalls' stair (the 8-bit's 2,12) -- or, the party far off down the floor, ten steps short of it along his way
    var foot = R.def.from8(2, 12), u = B.makeFoe({ id: 'jory', kind: 'brawler', at: foot.slice(), side: 'party', ally: true });
    u.name = n8.name || 'Jory Slade'; u.look = true; u.npc = 'jory'; u.attacks = {}; u.multi = 1; u.hp = u.maxhp = 4; u.lvl = 1; u.anim = 'idle'; u.animT = B.t;
    if (D.counter) D.counter.dress(u, 'jory');
    u.torch = L.make('lantern', false); L.regrip(u);
    var to = null, bd = Infinity; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var q = [t.x + dx, t.y + dy]; if ((dx || dy) && G.canStand(u, q[0], q[1])) { var d = Math.hypot(q[0] - foot[0], q[1] - foot[1]); if (d < bd) { bd = d; to = q; } } }
    var way = to ? D.Battle.route(u, to, true) || [] : [];
    if (way.length > 10) { var s0 = way[way.length - 11]; u.x = s0[0]; u.y = s0[1]; way = way.slice(way.length - 10); }
    B.units.push(u); G.setup(G.map, B.units); if (D.spr.prefetch && u.sheet) D.spr.prefetch([u.sheet]);
    R0.jory = u; D.sfx('popup');
    B.card(R.wrap([J.come]), 300);
    B.focus({ x: Math.round((t.x + u.x) / 2), y: Math.round((t.y + u.y) / 2), size: 1 });
    for (var i = 0; i < way.length; i++) { if (!G.canStand(u, way[i][0], way[i][1])) break; yield* R.step(B, u, way[i]); G.setup(G.map, B.units); }
    u.anim = 'idle'; u.animT = B.t; u.facing = D.spr.facingFor(t.x - u.x, t.y - u.y); t.facing = D.spr.facingFor(u.x - t.x, u.y - t.y);
    yield 20;
    var dead = R.herdDead(R0);
    yield* D.mines.talk(B, 'jory', function (sc) { return (function* () {
      yield sc.say([J.who, J.count.replace('{n}', ['no', 'one', 'two', 'three', 'four', 'five', 'six'][dead] || String(dead))]);
      yield sc.say([J.word]);
      var a = yield sc.ask([J.ask], [J.yes, J.no]);
      yield sc.say([a === 0 ? J.yesSaid : J.noSaid]);
    })(); }, u.name);
    // and back up the way he came, out of the light
    B.card(R.wrap([J.go]), 200);
    var back = way.slice(0, -1).reverse().slice(0, 4);
    for (var j = 0; j < back.length; j++) { if (!G.canStand(u, back[j][0], back[j][1])) break; yield* R.step(B, u, back[j]); }
    var k = B.units.indexOf(u); if (k >= 0) B.units.splice(k, 1); delete R0.jory; G.setup(G.map, B.units); B.cache = null;
    t.anim = 'idle'; t.animT = B.t; B.focus(t);
  };

  // ------------------------------------------------------------------ the 8-bit's scenes on the floor, in its own words (DS.DATA.text, js/events.js S.mark, S.stair, S.bucket)
  R.say8 = function (k) { var t = window.DS.DATA.text && window.DS.DATA.text[k]; return t ? (t.t || t) : k; };
  // a line to the width a prompt or a card can show (the grid's prompt box stops at the canvas's width and does not wrap: seen in the pane, 10-13)
  R.wrap = function (lines, maxPx) {
    var out = [], w = maxPx || D.W - 40;
    [].concat(lines).forEach(function (l) { var words = String(l).split(' '), cur = ''; words.forEach(function (wd) { var t = cur ? cur + ' ' + wd : wd; if (cur && D.textWidth(t) > w) { out.push(cur); cur = wd; } else cur = t; }); if (cur) out.push(cur); });
    return out;
  };
  R.WADE8 = [[19, 20], [19, 21], [19, 22], [19, 23]]; // (the 8-bit's squares: the drowned stair's first row, where its `stair` trigger stands)
  R.isWade = function (x, y) { var p = R.def.to8(x, y); return R.WADE8.some(function (q) { return q[0] === p[0] && q[1] === p[1]; }); };
  // the foot line's word for what E does here: a person by name, a town door by its own name (the Hex's) or by whose it is (it read "E: keeper:hessle" at every door of Silverton -- 12-22), else R.USE_NAME's
  R.useWord = function (B, t) {
    var tw = t.town === 'talk' && B.units.filter(function (u) { return u.npc === t.npc; })[0]; if (tw) return 'a word with ' + tw.name;
    if (t.town === 'door' && !R.USE_NAME[t.id] && D.town && D.town.doorName) return D.town.doorName(t.id) + '\'s door';
    return R.USE_NAME[t.id] || t.id;
  };
  R.USE_NAME = { chest: 'the chest', mark: 'the mark', stair: 'the flooded stair', bucket: 'the bucket', landlord: 'the deep water', deepCradle0: 'the cradle', deepCradle1: 'the cradle', deepCradle2: 'the cradle' };
  // an arrow press into a wall with a USE on it (the mark in the north wall of the landing): the square the press points at, or -- the diagonal, the tricky one (the arrows are
  // the screen's own ways, so up and left alone are the grid's diagonals) -- either of its two straight halves, so each of the three landing squares beside the mark reaches it
  // with one arrow. Only when the press is blocked: a diagonal that walks never fires a half
  R.pressInto = function (B, dir) {
    var t = B.roam.token; if (G.canStand(t, t.x + dir[0], t.y + dir[1])) return null;
    var tries = [dir].concat(dir[0] && dir[1] ? [[dir[0], 0], [0, dir[1]]] : []);
    for (var i = 0; i < tries.length; i++) { var x = t.x + tries[i][0], y = t.y + tries[i][1], s = G.map.at(x, y); if (!s || s.walk) continue; var tr = R.useAt(B, x, y); if (tr) return { trig: tr, sq: [x, y] }; }
    var own = R.def.town && dir[1] < 0 ? R.useAt(B, t.x, t.y) : null; // (on a store's threshold, an arrow pressed into its wall is the door -- 10-21, Griz: "the click-E-arrow into doors")
    if (own && own.town === 'door') return { trig: own, sq: [t.x, t.y] };
    return null;
  };
  // the 8-bit's USE: a trigger on a square beside the token (the way it faces first) -- the mark is in the wall, so a click cannot pick it (iso.pick picks only open squares)
  R.useNear = function (B) {
    var R0 = B.roam, t = R0 && R0.token; if (!t) return null;
    var dirs = [R0.fw.slice()]; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) if ((dx || dy) && !(dx === R0.fw[0] && dy === R0.fw[1])) dirs.push([dx, dy]);
    var tr0 = R.useAt(B, t.x + R0.fw[0], t.y + R0.fw[1]); if (tr0) return { trig: tr0, sq: [t.x + R0.fw[0], t.y + R0.fw[1]] };
    var door0 = R.def.town && R0.fw[1] < 0 ? R.useAt(B, t.x, t.y) : null; if (door0 && door0.town === 'door') return { trig: door0, sq: [t.x, t.y] }; // (on a threshold facing its wall, the door before anyone beside it -- the first game stands Edric Pellam beside his tally-house's: js/mines.js, 10-21 night)
    for (var i = 1; i < dirs.length; i++) { var x = t.x + dirs[i][0], y = t.y + dirs[i][1], tr = R.useAt(B, x, y); if (tr) return { trig: tr, sq: [x, y] }; }
    var own = R.useAt(B, t.x, t.y); if (own) return { trig: own, sq: [t.x, t.y] }; // (and the square it stands on: a town's door threshold, walked onto -- 10-21, his "clicking on the door" made doors a USE)
    return null;
  };
  // the mark (js/events.js S.mark, 10-13 his: "make sure the rune - hand trigger option is added from the 8-bit for the keeper fight"): seen, perhaps read (Arcana or
  // Religion, 12), and a hand on it wakes the Keeper -- the fight by the rune
  R.markScene = function* (B, trig, at) {
    // (the 8-bit's S.mark as the bug-fix seat left it, 10-14, the road §7d: once it is awake no hand wakes it twice, and the mark's look says it is awake)
    var R0 = B.roam, f = R0.flags, Rr = window.DS.R, settled = f.keeperDone || f.stairHook || f.fiveRecovered || f.keeperAwake;
    var lines = [R.say8(f.stairHook && !f.keeperWater ? 'w.markDry' : f.keeperAwake && !f.keeperDone && !f.fiveRecovered ? 'w.markAwake' : settled ? 'w.markPlain' : 'w.markSee')];
    var read = R0.members.some(function (u) { return u.src && u.hp > 0 && D.d(20) + Math.max(Rr.skill(u.src, 'Arcana', 'int'), Rr.skill(u.src, 'Religion', 'int')) >= 12; });
    if (read || f['heard:r-promised']) { f.markRead = 1; lines.push(R.say8('w.markRead')); } // (Hob's line heard, not the shift worked: his doors line moved off the cradle to the surface, 11-06 -- the hobshift seat)
    if (settled) { B.card(R.wrap(lines), 320); yield 30; return; }
    var a = yield { prompt: { who: R0.token, title: 'THE MARK', lines: R.wrap(lines.concat([R.say8('w.markAsk')])), opts: [{ label: 'PUT A HAND ON IT', value: 1 }, { label: 'LEAVE IT', value: 0 }] } };
    if (a !== 1) return;
    f.keeperAwake = 1; D.sfx('splash'); B.card(R.wrap([R.say8('w.markWake')]), 320); yield 50;
    yield* R.pullIn(B, 'keeper', trig, at, 'rune');
  };
  // the stair (js/events.js S.stair): ROPE THEM OUT (the rope; the Keeper awake fights by the rune, asleep the five come up), WADE IN (the fight from the ledge), LEAVE
  R.stairScene = function* (B, trig, at) {
    var R0 = B.roam, f = R0.flags;
    if (f.keeperWater) { B.card(R.wrap([R.say8('deep.stairFlooded')]), 300); yield 20; return; } // (held three nights, the water back: the keeper is home -- the first game's js/deep.js S.stair)
    if (f.fiveRecovered) { B.card([R.say8('w.stairDone')], 260); yield 20; return; }
    var awake = R.awake(f); // (the 8-bit's S.stair, 10-14: woken and not yet beaten, the stair says so and WADE IN meets it waiting)
    var a = yield { prompt: { who: R0.token, title: 'THE FLOODED STAIR', lines: R.wrap([R.say8(awake ? 'w.stairAwake' : 'w.stairSee'), R.say8('w.stairAsk')]), opts: [{ label: 'ROPE THEM OUT', value: 0 }, { label: 'WADE IN', value: 1 }, { label: 'LEAVE', value: 2, no: true }] } }; // (no: X and the right button take LEAVE -- js/ui.js noOf)
    if (a === 0) { yield* R.ropeHaul(B, trig, at); return; }
    if (a === 1) { B.card(R.wrap([R.say8(awake ? 'w.wadeAwake' : 'w.wade')]), 260); yield 30; yield* R.pullIn(B, 'keeper', trig, at, 'ledge'); }
  };
  R.awake = function (f) { return !!(f.keeperAwake && !f.keeperDone); };
  // ROPE THEM OUT, from the stair's ask or the Rope & Grapple used from the menu (10-14, Griz: "should we put one floating thing at the back and have them actually rope it out"
  // -- "such that if party token use item grapple target floaty - animates reel-in as if they had clicked the menu option version to solve"): no rope, the 8-bit's word; the
  // Keeper awake, the 8-bit's fight by the rune; asleep, the rope goes out, the hook takes the one floating at the deep end and they haul it up to the landing, and the five
  // are up (js/rules.js R.fiveUp)
  R.FLOAT8 = [13, 21]; // (the 8-bit's square of the one at the back: the drowned stair's deep end, the sealed door beyond)
  // the hook reaches it from the landing, where the 8-bit asks ROPE THEM OUT: the token within two squares of the stair's first row, the five down, the stair water
  R.floatInReach = function (B) {
    var R0 = B.roam, f = R0.flags, t = R0.token; if (!R.def.wet || f.fiveRecovered || (f.stairHook && !f.keeperWater)) return false;
    return R.WADE8.some(function (q) { var g = R.def.from8(q[0], q[1]); return Math.max(Math.abs(g[0] - t.x), Math.abs(g[1] - t.y)) <= 2; });
  };
  // the Rope & Grapple used from the menu out of a fight (js/menu.js asks an item's `use.field`, and the rope has none -- it is set on a face in a fight): on the roam's own page
  // it is given one, a grapple, so the menu hands the pick to the roam (R.menuAct). This page only: the 8-bit's data is its own
  R.ropeUse = function () { var it = window.DS.DATA.items.rope; if (it && !it.use) it.use = { field: true, target: 'party', effect: 'grapple', roam: true }; };
  R.ropeHaul = function* (B, trig, at) {
    var R0 = B.roam, f = R0.flags, t = R0.token;
    if (!(B.inv || []).some(function (x) { var it = window.DS.DATA.items[x.id]; return (x.id === 'rope' || !!(it && it.ropeClimbing)) && x.n > 0; })) { B.card([R.say8('w.noRope')], 260); yield 20; return; } // (a Rope of Climbing is a rope too: 11-15, the magic-items seat)
    if (f.keeperAwake) { B.card([R.say8('w.ropeAwake')], 260); yield 30; yield* R.pullIn(B, 'keeper', trig || { id: 'stair' }, at || R.def.from8(19, 21), 'rune', 'rope'); return; }
    var from = R.def.from8(R.FLOAT8[0], R.FLOAT8[1]), best = null, bd = Infinity;
    R.WADE8.forEach(function (q) { var g = R.def.from8(q[0], q[1]), d = Math.max(Math.abs(g[0] - t.x), Math.abs(g[1] - t.y)); if (d < bd) { bd = d; best = g; } });
    t.facing = D.spr.facingFor(from[0] - t.x, from[1] - t.y); t.anim = 'idle'; t.animT = B.t;
    B.card(R.wrap([R.say8('w.ropeOut')]), 320); D.sfx('confirm');
    B.focus({ x: Math.round((t.x + from[0]) / 2), y: Math.round((t.y + from[1]) / 2), size: 1 }); // (the camera between them: the deep end is down the stair, off the landing's view)
    R0.haul = { from: from, to: best || from, t0: B.t, cast: 18, dur: 84 };
    for (var k = 0; k < R0.haul.dur + R0.haul.cast + 6; k++) yield 1;
    R0.haul = null; B.focus(t);
    yield* R.five(B);
  };
  // the floating one, while the five are down and the stair is water: a body face-down on the black water at the deep end, rocking, a ring of ripple round it; while the rope
  // hauls it (R0.haul), the line from the token's hand and the body drawn up the steps to the landing's edge (a stand-in drawn here, no sheet)
  R.floatProp = function (B) {
    var R0 = B.roam, f = R0.flags; if (f.fiveRecovered || (f.stairHook && !f.keeperWater)) return null;
    var h = R0.haul, from = R.def.from8(R.FLOAT8[0], R.FLOAT8[1]), pos = from, k = 0;
    if (h) { var e = B.t - h.t0 - h.cast; k = Math.max(0, Math.min(1, e / h.dur)); k = k * k * (3 - 2 * k); pos = [from[0] + (h.to[0] - from[0]) * k, from[1] + (h.to[1] - from[1]) * k]; }
    var gz = B.map.gz(Math.round(pos[0]), Math.round(pos[1]));
    return { depth: pos[0] + pos[1] + 0.3, gz: gz, layer: 1, draw: function (ctx) {
      var iso = D.iso, z = iso.zoom || 1, c = iso.center(pos[0], pos[1], gz), s = iso.toScreen(c.x, c.y), x = Math.round(s.x), y = Math.round(s.y + 2 * z), bob = Math.sin(B.t / 28) * z, sx = 1.6 * z; // (half again a square's figure: it has to read on black water)
      ctx.save();
      ctx.globalAlpha = 0.45; ctx.strokeStyle = '#9fc4e8'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, y + 1 * sx, (11 + Math.sin(B.t / 19) * 2) * sx, (5 + Math.sin(B.t / 19)) * sx, 0, 0, 7); ctx.stroke();
      ctx.globalAlpha = 1; ctx.translate(x, y + bob); ctx.rotate(-0.42);
      ctx.fillStyle = '#1a1614'; ctx.fillRect(-9 * sx, -3 * sx, 16 * sx, 6 * sx);           // its edge on the water
      ctx.fillStyle = '#5a4a3c'; ctx.fillRect(-8 * sx, -2 * sx, 14 * sx, 4 * sx);           // the coat, sodden
      ctx.fillStyle = '#7a6650'; ctx.fillRect(-6 * sx, -2 * sx, 8 * sx, 2 * sx);
      ctx.fillStyle = '#ddd0bc'; ctx.fillRect(6 * sx, -2 * sx, 3 * sx, 3 * sx);            // the back of the head
      ctx.fillStyle = '#4a3a2a'; ctx.fillRect(6 * sx, -2 * sx, 3 * sx, 1 * sx);
      ctx.fillStyle = '#ddd0bc'; ctx.fillRect(-11 * sx, 1 * sx, 3 * sx, 1.5 * sx);         // a hand out on the water
      ctx.restore();
      if (h && B.t - h.t0 >= 0) { // the rope: out from the hand as a line, then taut while they haul
        var t = R0.token, tc = iso.center(t.x, t.y, B.map.gz(t.x, t.y)), ts = iso.toScreen(tc.x, tc.y), hx = ts.x, hy = ts.y - 14 * z, a = Math.min(1, (B.t - h.t0) / h.cast);
        var ex = hx + (x - hx) * a, ey = hy + (y + bob - hy) * a, sag = (1 - k) * 10 * z * (1 - a * 0.5);
        ctx.strokeStyle = '#c8a86a'; ctx.lineWidth = Math.max(1, z); ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo((hx + ex) / 2, (hy + ey) / 2 + sag, ex, ey); ctx.stroke(); ctx.lineWidth = 1;
      }
    } };
  };
  // a square of the drowned stair's first row, its water as yet unsettled: the stair's USE stands there (its cond: the stair flooded), the five not up, the Keeper not beaten
  R.wadeAsk = function (B, sq) {
    var R0 = B.roam, f = R0.flags, s = G.map.at(sq[0], sq[1]);
    if (!R.def.wet || !s || s.ch !== '~' || !R.isWade(sq[0], sq[1]) || f.keeperDone || f.fiveRecovered || R0.spent.stair) return false;
    var p = R.def.to8(sq[0], sq[1]); return !!R.triggerAt(B, p[0], p[1], 'use');
  };
  // the bucket drawn on the deep station's crate while it is there -- not carried, not fed to the landlord (js/wet.js W.layBucket, the Settling's own picture; 10-14, his play:
  // "bucket was gone until settling triggered": the floor laid the crate and never the bucket)
  R.bucketProp = function (B) {
    if (!D.wet || !D.wet.layBucket || !B.map || !R.def.wet) return;
    var f = B.roam.flags, has = (B.inv || []).some(function (x) { return x.id === 'bucket' && x.n > 0; }), want = !has && !f.otyughFed && !f.otyughDead;
    B.wet = B.wet || {}; var bk = B.wet.bucket, laid = !!(bk && B.map.props.indexOf(bk.prop) >= 0); // (on this map: a map loaded again has none)
    if (want && !laid) { var g0 = G.map; G.map = B.map; D.wet.layBucket(B, R.def.from8(3, 7)); G.map = g0; B.map.sorted = null; }
    else if (!want && bk) { var i = laid ? B.map.props.indexOf(bk.prop) : -1; if (i >= 0) B.map.props.splice(i, 1); B.wet.bucket = null; B.map.sorted = null; }
  };
  // the bucket at the deep station's crate (js/events.js S.bucket): taken up into the pack, in the hand of the one who took it -- the Settling reads both (js/wet.js)
  R.bucketScene = function* (B, trig, at) {
    var R0 = B.roam, f = R0.flags;
    if (f.otyughFed || (B.inv || []).some(function (x) { return x.id === 'bucket' && x.n > 0; })) { B.card(['{g}The crate. The bucket is ' + (f.otyughFed ? 'down in the deep water.' : 'with you.') + '{/}'], 220); yield 20; return; }
    R.give(B, 'bucket', 1, 'the deep station\'s crate');
    f.bucketBy = R0.token.id; D.sfx('chest'); R.bucketProp(B);
    B.card(['{y}' + R0.token.name + '{/} takes up the deep station\'s bucket, rope and all.'], 260); yield 30;
  };

  // ------------------------------------------------------------------ a fight elsewhere, pulled in, and back
  R.pullIn = function* (B, which, trig, at, start, how) {
    var R0 = B.roam; R0.pulling = which; // (till its last line is said: the bench waits on it)
    if (which !== 'field') R0.fights = (R0.fights || 0) + 1; // (the Settling's and the Keeper's fights on THE WORLD's clock too, as a field's callers count theirs: js/mines.js M.tick -- 10-30)
    try { yield* R.pullIn0(B, which, trig, at, start, how); } finally { delete R0.pulling; }
  };
  R.pullIn0 = function* (B, which, trig, at, start, how) {
    var R0 = B.roam, done = null, hp = {}, own0 = R.owned(B);
    // (and the light in each hand, and what lasts past a fight -- Mage Armor, the day's Darkvision, a Continual Flame: 10-14, his "check landlord handoff as well")
    R0.members.forEach(function (u) { hp[u.id] = { hp: u.hp, ko: !!u.ko, slots: (u.slots || []).slice(), feats: JSON.parse(JSON.stringify(u.feats || {})), torch: u.torch ? JSON.parse(JSON.stringify(u.torch)) : null, conds: R.lasting(u.conds) }; });
    // (which 'field': a floor's random fight on a field of its own, the road's way -- js/mines.js M.fieldFight, 10-22: trig.field its fight def, simple or on the grid by OPTIONS)
    var fd = which === 'field' ? trig.field : null, zoom0 = fd ? D.iso.zoom : null; // (zoom0: the floor's zoom, put back after -- 10-27, his "Going to the Grid Fight changes the zoom on the roam": a town floor's zoom is held, js/ui.js UI.setZoom)
    // the floor's map, grid and camera back the moment the fight is popped -- not two of the floor's frames later, as `while (!done) yield 1` wakes: 11-08, his record,
    // "there's a second where a small child appears" after the ettercap and "a generic man" after the spiders -- Web Gulch's drummer boy and silk-cutter drawn on the
    // fight's ground from the fight's camera for those frames (the restore below stays: twice is harmless)
    var home = function () { D.battle = B; G.setup(B.map, B.units); D.iso.map = B.map; if (zoom0 != null) D.iso.zoom = zoom0; B.focus(R0.token); };
    var o = Object.assign({}, R.party0, { fightDef: fd ? fd.F : null, fight: fd ? undefined : which === 'keeper' ? 'keeper' : 'wet', simple: !!(fd && fd.simple), onDone: function (res) { done = res || 'out'; home(); } });
    if (fd && fd.record) o.record = fd.record; // (a field's play record in the house: js/record.js, finished below as the fight comes back)
    else if (!fd && R.house()) o.record = { fight: which, name: R.def.name + ': ' + (which === 'keeper' ? 'the Keeper of the Flooded Stair' : 'the Settling'), level: ((R0.members[0] || {}).src || {}).lvl, simple: false }; // (the Settling and the Keeper too, 10-31)
    // (paid on the fight's last card: R.pullPay -- a floor's field and the Keeper's room; the Settling keeps no end card, RULED 09-30c, "no press e, just go", so it pays on the floor it is)
    if (which === 'field' || which === 'keeper') o.payNow = function (bb, res) { var pp = R.pullPay(B, bb, res, which, fd); bb.pulledPay = pp || { lines: [], give: [], silver: 0 }; return pp ? pp.lines : []; };
    delete o.embed; // (the floor's 8-bit options are the floor's: a pulled-in fight is the grid's own, its party and pack handed in and back below)
    // the floor's own state goes in with them, as the 8-bit's seam sends it (js/embed.js): the flags it has set (the landlord fed, who holds the bucket, the dead) and the
    // pack as it stands (the bucket in it) -- and comes back out below (10-13, his play: "they did the bucket then left the zone, and the bucket refreshed and was triggered again")
    var base0 = o.ladder ? D.save.fixture(Math.min(9, R.party0.level)) : R.emb ? R.emb.save : D.save.load().data; delete o.ladder;
    o.data = JSON.parse(JSON.stringify(base0));
    o.data.flags = Object.assign({}, o.data.flags || {}, R0.flags);
    var fam0 = R.famOut(R0); // (the familiar goes in as the floor has it: its hit points now, or not at all once it fell -- the fight's own FM.unit reads flags.familiar)
    if (fam0 && o.data.flags.familiar) { if (fam0.gone) delete o.data.flags.familiar; else o.data.flags.familiar = Object.assign({}, o.data.flags.familiar, { hp: fam0.hp }); }
    // each sheet as it walks: the level and the XP the floor's fights paid (R.pay), not the fixture's fresh copy
    o.data.party = (o.data.party || []).map(function (h) { var w = R0.members.filter(function (u) { return u.id === h.id && u.src; })[0]; return w ? JSON.parse(JSON.stringify(w.src)) : h; });
    // (and the guests walking in the token as the floor has them -- one taken up on this floor after it was laid too: Corwen Dace, js/mines.js M.guestIn; 10-28, the house takes guests)
    o.data.guests = R0.members.filter(function (u) { return u.src && u.src.guest; }).map(function (u) { return JSON.parse(JSON.stringify(u.src)); });
    o.data.inv = JSON.parse(JSON.stringify(B.inv || []));
    o.data.kills = JSON.parse(JSON.stringify(R0.kills || {})); o.data.silver = R0.silver; // (the tally and the purse go in as the 8-bit's seam sends them)
    if (which === 'keeper') o.start = start || (trig.id === 'mark' ? 'rune' : 'ledge');
    else o.wake = R.WAKE[trig.id];
    var b = new D.Battle(o), e0 = b.enter, leadId = R0.token.id;
    b.enter = function () {
      e0.apply(this, arguments);
      // the four as they walked: their hit points from the floor
      this.units.forEach(function (u) {
        var h = hp[u.id]; if (!h || u.side !== 'party') return;
        u.hp = Math.min(u.maxhp, h.hp); if (u.hp <= 0) u.ko = true; u.slots = h.slots.slice(); u.feats = JSON.parse(JSON.stringify(h.feats)); // (and the slots and the uses they spent on the floor)
        Object.assign(u.conds, h.conds); if (h.torch) u.torch = JSON.parse(JSON.stringify(h.torch)); else delete u.torch; L.regrip(u); // (the light as each carried it on the floor)
      });
      this.roamInv0 = R.counts(this.inv); // (the pack as this fight holds it at the start, its loan in it: what comes back is the change from here -- R.packBack)
      if (fd) { if (fd.enter) fd.enter(this); return; } // (a field's fight: its own lineup, as the road's stands it -- js/mines.js)
      // seated by the formation (Griz, 10-13: "'order' gonna have to be passed to every grid fight"): the lead on the trigger's square in the Settling (as the 8-bit's
      // seam puts him, embed.at -- the Settling's squares are the floor's own), on the map's way in at the Keeper's; each of the rest on its slot round the lead the way
      // the token faced, or the nearest open square to it
      var self = this, m = this.map, ours = this.units.filter(function (u) { return u.side === 'party' && !u.riding; });
      var lead = ours.filter(function (u) { return u.id === leadId; })[0] || ours[0]; if (!lead) return;
      var L0 = which === 'wet' && m.def.from8 ? (function () { var p8 = R.def.to8(at[0], at[1]); return m.def.from8(p8[0], p8[1]); })() : [lead.x, lead.y];
      var taken = {}; this.units.forEach(function (u) { if (u.side !== 'party') G.foot(u).forEach(function (q) { taken[q[0] + ',' + q[1]] = 1; }); });
      var free = function (x, y) { var s = m.at(x, y); return s && s.walk && !taken[x + ',' + y]; };
      var near = function (want) { var best = null, bd = Infinity; for (var y = want[1] - 4; y <= want[1] + 4; y++) for (var x = want[0] - 4; x <= want[0] + 4; x++) { if (!free(x, y)) continue; var d = Math.max(Math.abs(x - want[0]), Math.abs(y - want[1])) + 0.01 * Math.hypot(x - want[0], y - want[1]); if (d < bd) { bd = d; best = [x, y]; } } return best; };
      var A = R.axes(R0.fw), lq = near(L0); if (lq) { lead.x = lq[0]; lead.y = lq[1]; taken[lq[0] + ',' + lq[1]] = 1; }
      ours.forEach(function (u) {
        if (u === lead) return;
        var f = R0.form[u.id] || [-1, 0], want = [lead.x + f[0] * A.f[0] + f[1] * A.r[0], lead.y + f[0] * A.f[1] + f[1] * A.r[1]], q = near(want);
        if (q) { u.x = q[0]; u.y = q[1]; taken[q[0] + ',' + q[1]] = 1; }
      });
      G.setup(m, this.units);
      this.focus(lead); // (the camera on the party where it stepped in, not on the map's own way in -- 10-14, his play: "the camera goes to somewhere around 5, 13")
    };
    // a peaceful bucket (Griz, 10-13: "Peaceful bucket should re-assemble the party token"): the landlord fed and nothing else up -- no ooze or jelly woken, no
    // crawler roused -- and the Settling is over at the next turn that waits on a player (after the landlord's pictures), the party back into the token where it stands
    if (which === 'wet') {
      var up0 = b.update;
      b.update = function () {
        var r = up0.apply(this, arguments);
        if (!done && this.flags8 && this.flags8.otyughFed && this.req && this.req.turn && this.units && !this.units.some(function (u) { return u.side === 'foe' && !u.dead && u.hp > 0 && !u.dormant && !u.fed && !u.left; })) {
          if (D.top() === this) D.pop();
          done = 'fed'; home();
        }
        // the landlord killed (11-10, Griz on his Settling of 11-09: "fight didn't end when the landlord died leaving turns to feed with bucket"): won, as soon as nothing else is
        // up -- the next turn that waits on a player, as the peaceful bucket's -- its death flagged (otyughDead) and what fell paid as the Settling's own (R.pullPay reads enemies8)
        if (!done && this.req && this.req.turn && this.units && D.wet && D.wet.landlordDead && D.wet.landlordDead(this) && !this.units.some(function (u) { return u.side === 'foe' && !u.dead && u.hp > 0 && !u.dormant && !u.fed && !u.left; })) {
          if (D.top() === this) D.pop();
          this.enemies8 = D.wet.markKilled(this);
          done = 'won'; home();
        }
        return r;
      };
    }
    // (the Settling goes in and out without a seam -- RULED 10-14, Griz: "3 - as leaned": its squares are the floor's own, so no card, no wait and no word back; its own fight
    // still runs it, the sleepers and the pictures and the drain. The Keeper keeps its card: another room, its own map)
    if (which === 'keeper') { B.card(['{r}THE KEEPER OF THE FLOODED STAIR{/}: its own fight, pulled in.'], 200); D.sfx('encounter'); yield 40; }
    R.stats.pull = (R.stats.pull || 0) + 1;
    D.push(b);
    while (!done) yield 1; // (the floor waits under it: only the top scene runs -- js/core.js)
    if (b.rec && D.rec && D.rec.finish) { try { D.rec.finish(b, done); } catch (eR) { /* (the record must never stop the way back) */ } } // (a fight with an onDone closes its own record: js/record.js)
    R0.pulled = done; // (how it ended, for the floor's own answer after: js/mines.js, the roost)
    if (fd && fd.ends && fd.ends(done)) return; // (an ending that ends the run -- the roost come down, js/mines.js M.roostFail: nothing of it comes back to the floor)
    // back on the floor: the four's hit points as the fight left them; the trigger spent if the fight was won
    D.battle = B; G.setup(B.map, B.units); D.iso.map = B.map; if (zoom0 != null) D.iso.zoom = zoom0;
    if (done !== 'won' && done !== 'lost') R.tune(); // (the floor's own tune again: the landlord fed, a getaway -- the boss tune ran on past the bucket, his 10-22; a win's after its fanfare, below)
    // what was said in there, in the floor's log after it (the pulled-in fight's own log goes with it: his pane history had nothing of a Settling, 10-14)
    var tag = which === 'keeper' ? '[the Keeper] ' : '[the Settling] ';
    B.logEntries = (B.logEntries || []).concat((b.logEntries || []).map(function (e) { return { id: null, text: e.text.replace(/^(R\d+ )/, '$1' + tag) }; }));
    B.log = B.logEntries.map(function (e) { return e.text; });
    // each of the four as that fight left them (the 8-bit seam's own crossings, js/embed.js): hit points, slots and uses; what lasts (Mage Armor, Darkvision, a Continual Flame);
    // the max HP the herd drained, for good; EQUIP done in there (a weapon drawn, a shield slung -- 10-14, his "used crossbow in fight, dagger equipped after": a swap in a pulled-in
    // fight wrote only that fight's copy of the sheet, while its pack came back whole with the stowed weapon in it); the light still lit in a hand
    (b.units || []).forEach(function (u) {
      var w = R0.members.filter(function (m) { return m.id === u.id; })[0]; if (!w) return;
      if (u.drained) { w.maxhp = Math.max(1, w.maxhp - u.drained); if (w.src) w.src.maxhp = Math.max(1, w.src.maxhp - u.drained); w.drained = (w.drained || 0) + u.drained; }
      var aidG = R.lent(u.conds) - R.lent(w.conds) - (u.conds && u.conds.fortified && !(w.conds && w.conds.fortified) ? +u.conds.fortified.hp || 0 : 0); aidG = Math.min(aidG, u.maxhp + (u.hpCut || 0) - w.maxhp); if (aidG > 0) w.maxhp += aidG; // (Aid cast in there: R.aidOn; a pie's own is R.pieBack's, next)
      R.pieBack(w, u); w.hp = Math.max(0, Math.min(w.maxhp, u.hp)); w.ko = w.hp <= 0; w.conds = R.lasting(u.conds); if (w.src && w.src.conds) ['light', 'daylight'].forEach(function (k) { if (!w.conds[k]) delete w.src.conds[k]; }); if (w.src) R.flameBack(w.src, u); w.slots = (u.slots || []).slice(); w.feats = JSON.parse(JSON.stringify(u.feats || {})); // (a Light that ended in there ends on the floor's sheet too: 10-28; the slots and uses back again since 10-29 -- 18137db5's comment had swallowed them, and every field fight gave back its short-rest uses: his "short-rest stuff is recharging without the party taking a short rest (barley)")
      R.exhaustBack(w, u); // (a level of exhaustion the fight laid on, onto the sheet: R.exhaustBack)
      if (w.src && u.src && u.src.equip) ['weapon', 'shield', 'armor'].forEach(function (k) { if (k in u.src.equip) w.src.equip[k] = u.src.equip[k]; });
      if (u.torch && u.torch.lit !== false && u.hp > 0) w.torch = JSON.parse(JSON.stringify(u.torch)); else delete w.torch;
    });
    var famB = (b.units || []).filter(function (u) { return u.familiar && u.side === 'party'; })[0];
    if (R0.fam && famB) R0.fam.hp = Math.max(0, famB.dead ? 0 : famB.hp); // (the familiar as that fight left it: hurt, or fallen and off the floor -- R.famPlace)
    if (famB && (famB.dead || famB.gone)) delete R0.flags.familiar; // (11-16, the bug seat: struck down, it is gone till Find Familiar is cast again -- the next floor seated it from the save's flag: his record's "the owl back with no recast")
    // a Light cast in a fight under a roost, carried back onto its floor by R.LASTING, let go as it is at the floor's door (10-28 later, his "check 'light' being cast in battle or
    // from the menu carrying over to whether they can go in the guano mines": R.roostLights)
    var roostL = R.def && R.def.roost ? R.roostLights(B).slice(1) : []; // (said on the card back on the floor, below)
    Object.assign(R0.flags, b.flags8 || {}); // (what it set: otyughFed, bucketBy, heard:r-stream, landlordSpoke, the dead -- the rim's trigger reads otyughFed and otyughDead)
    R.packBack(B, b); // (the pack: what that fight used or found -- the bucket taken up or gone into the water, a potion drunk, a weapon stowed -- not its loan)
    R.regear(B); // (each figure's weapon and AC read again off the sheet EQUIP changed)
    // (what that fight changed of all the party owns, in the ledger as that fight's own: the pack's check at the stairs reads it -- R.handback)
    var own1 = R.owned(B); Object.keys(own1).concat(Object.keys(own0)).forEach(function (id, i, a) { if (a.indexOf(id) !== i) return; var d = (own1[id] || 0) - (own0[id] || 0); if (d) R0.ledger.push({ id: id, n: d, why: which === 'keeper' ? 'the Keeper\'s fight' : 'the Settling' }); });
    // what fell in there (the Settling's own count, js/wet.js W.killed -- the three by name, each crawler; the Keeper's fight by kind): XP banked and the tally kept; won, the spoils
    // (the Settling counts a walk-out with something dead behind it a win, as the 8-bit's does) -- paid on the fight's last card already, or here (R.pullPay); the spoils into
    // the pack here either way, and a level's figure brought up now the fight's hit points are written
    var pp = b.pulledPay || R.pullPay(B, b, done, which, fd);
    if (pp) { pp.give.forEach(function (g) { R.give(B, g[0], g[1], 'the spoils'); }); R0.silver += pp.silver || 0; }
    (R0.relevelDue || []).forEach(function (r) { R.relevel(B, r.u, r.feats); }); R0.relevelDue = [];
    if (done === 'won' && !fd) R0.spent[trig.id] = 1;
    if (done === 'won' && fd) { if (fd.flag) R0.flags[fd.flag] = 1; [].concat(fd.trig || []).forEach(function (id) { R0.spent[id] = 1; }); } // (a set fight's flag: the rescue's -- js/mines.js M.rescue)
    // (a won Settling spends the landlord's rim; the jelly's and the pool ooze's are triggers of their own on the floor, spent only when that one died in there -- 11-10, Griz: "ooze and
    // jelly are separate triggers"; since the floor's first build of 10-13 every win spent all four, and the landlord killed left the jelly and the ooze asleep for good)
    if (which === 'wet' && done === 'won') { R0.spent.landlordStep = 1; if (R0.flags.jellyDead) { R0.spent.jelly = 1; R0.spent.jellyNorth = 1; } if (R0.flags.poolOozeDead) R0.spent.poolOoze = 1; }
    if (which === 'keeper' && done === 'won') { ['stair', 'mark'].forEach(function (id) { R0.spent[id] = 1; }); R0.flags.keeperDone = 1; }
    if (which === 'keeper' && done !== 'won' && done !== 'lost') R0.flags.keeperAwake = 1; // (a run leaves it awake and unbeaten: the rope then fights it by the rune -- the 8-bit's, 10-04)
    // the Settling's squares are the floor's own: the token back where the party left it -- a square past the one who got out (off the Settling's ground, the way
    // they went), or where the first still standing ended (10-13, his play: "Barleys wet exit of landlord scene put them back at waters edge")
    if (which === 'wet') {
      var ws = (b.units || []).filter(function (u) { return u.side === 'party' && !u.familiar && !u.summon; });
      var outU = ws.filter(function (u) { return u.left; })[0], upU = ws.filter(function (u) { return !u.left && u.hp > 0 && !u.dead; })[0], src = outU || upU;
      if (src) {
        var wW = (D.MAPS.wet.rows[0] || '').length, tok = R0.token, q0 = [src.x, src.y], best = null;
        if (outU) for (var pass = 0; pass < 2 && !best; pass++) for (var dy = -1; dy <= 1 && !best; dy++) for (var dx = -1; dx <= 1 && !best; dx++) { var nx = src.x + dx, ny = src.y + dy, s1 = G.map.at(nx, ny); if (s1 && s1.walk && nx >= wW && G.canStand(tok, nx, ny) && (pass || !R.trapAt(B, nx, ny))) best = [nx, ny]; } // (off a trigger square first: away is away)
        if (!best && G.canStand(tok, q0[0], q0[1])) best = q0;
        if (!best) for (var r = 1; r <= 3 && !best; r++) for (var dy2 = -r; dy2 <= r && !best; dy2++) for (var dx2 = -r; dx2 <= r && !best; dx2++) if (G.canStand(tok, q0[0] + dx2, q0[1] + dy2)) best = [q0[0] + dx2, q0[1] + dy2];
        if (best) { tok.x = best[0]; tok.y = best[1]; tok.tween = null; G.setup(G.map, B.units); }
      }
    }
    B.focus(R0.token);
    if (done === 'fed') B.card(['{y}The landlord settles under the water.{/}', '{g}The party gathers into ' + R0.token.name + '.{/}'], 260); else if (which === 'wet' && done === 'won' && R0.flags.otyughDead && !b.units.some(function (u) { return u.side === 'party' && u.left; })) B.card(['{y}The landlord is dead.{/}', '{g}The party gathers into ' + R0.token.name + '.{/}'], 260); else if (fd) B.card(R.wrap((fd.back ? fd.back(done, fd.F) : ['{y}Back on the floor{/} (' + done + ').']).concat(roostL)), 260); else if (which !== 'wet') B.card(['{y}Back on the Wet{/} (' + done + ').'], 260);
    if (done === 'fed' || fd) { FX.ring(R0.token, 'glow', 22); D.sfx('popup'); }
    if (!R.standing(R0).length) { R0.mode = 'over'; if (R.emb) { yield* R.leaveFloor(B, 'lose', null); return; } B.card(['{r}The party has fallen.{/}  R to walk ' + (fd ? 'the floor' : 'the Wet') + ' again.'], 100000); return; }
    // the gather pays (R.pullPay above): what fell in there -- said here only when the fight had no last card to say it on (the Settling, a fight left by the menu) -- and the
    // landlord fed from the bucket, a quarter again its XP, once (js/rules.js R.fedPool, the 8-bit's EV.fedXp)
    var fedL = [];
    if (R0.flags.otyughFed && !R0.flags.otyughFedXp) { R0.flags.otyughFedXp = 1; fedL = R.pay(B, window.DS.R.fedPool(), R.say8('w.fedXp')); }
    if (pp && !b.pulledPay && pp.lines.length) { B.card(R.wrap(pp.lines), 420); yield 40; }
    if (fedL.length) { B.card(R.wrap(fedL), 360); yield 40; }
    if (done === 'won') R.tune(); // (the fanfare heard, the floor's tune)
    yield* R.picks(B);
    // the Keeper beaten: it sinks back, and the five come up (the 8-bit's S.stair and S.mark: the rope's haul or its going, then fiveUp)
    if (which === 'keeper' && done === 'won') yield* R.five(B, how === 'rope' ? 'w.ropeOut' : 'w.keeperGone');
  };
  R.standing = function (R0) { return R0.members.filter(function (u) { return u.hp > 0 && !u.dead; }); };
  // a square that does something when the party stands on it: a step trigger live on it, the stair's first row asking, a way off the floor
  R.trapAt = function (B, x, y) {
    var p = R.def.to8(x, y);
    return !!(R.triggerAt(B, p[0], p[1], 'step') || R.wadeAsk(B, [x, y]) || (R.def.doors || []).some(function (d) { return d[0] === x && d[1] === y; }));
  };
  // what a condition-set keeps past a fight (the 8-bit's finish clears the rest; js/embed.js carries these): Mage Armor till the long rest, the day's Darkvision, a Continual Flame
  // the exhaustion a fight laid on, onto the floor's sheet (10-28 later, his "check fatigue handoffs": a fight pulled in from a floor came back with R.LASTING's conds only, so a
  // level it laid on -- js/rules.js RU.exhaust -- was gone again on the floor and in the save, as THE WORLD's fights keep theirs: js/house.js H.takeBack). The sheet's own way,
  // the fourth level's cut to the HP maximum with it (js/house.js H.exhaust); the floor's figure wears what the sheet does
  R.exhaustBack = function (w, u) {
    var n = (u.conds && u.conds.exhaustion && u.conds.exhaustion.n) || 0, h = w.src, H = D.house; if (!h) return 0;
    var had = (h.conds && h.conds.exhaustion && h.conds.exhaustion.n) || 0; if (n <= had) { if (had) w.conds.exhaustion = JSON.parse(JSON.stringify(h.conds.exhaustion)); return 0; }
    if (H && H.exhaust) H.exhaust(h, n - had); else { h.conds = h.conds || {}; h.conds.exhaustion = { n: Math.min(6, n) }; }
    w.conds.exhaustion = JSON.parse(JSON.stringify(h.conds.exhaustion)); w.maxhp = Math.min(w.maxhp, h.maxhp); w.hp = Math.min(w.hp, w.maxhp); if (h.dead) { w.hp = 0; w.ko = true; }
    h.hp = w.hp; return n - had;
  };
  R.LASTING = ['mageArmor', 'darkvision', 'continualFlame', 'aid', 'light', 'daylight', 'fortified']; // (daylight: the SRD's hour as the Light's, 10-28 night) // (light: the cantrip carried off a fight till the long rest -- RULED 10-20, his "that seems aligned with SRD"; the house lane's 10-19 note 5)
  R.lasting = function (c) {
    var o = {}; R.LASTING.forEach(function (k) { if (c && c[k]) o[k] = JSON.parse(JSON.stringify(c[k])); });
    // (a Light cast in a fight, carried off it in the house: its hour from now on THE WORLD's clock -- js/house.js H.lightsOut; SRD 5.1 "Duration: 1 hour", 10-28)
    var H = D.house, now = H && H.playing && H.cur ? H.clock(H.cur) : null;
    // (a spider's poison that dropped one: its hour, 10-29 -- battle.js atk.save.zero. Only where a clock runs to end it (12-02, the fixes seat; the play records lane's lead:
    // on a test door's floor, no save, nothing stamped its `until` and nothing wore it off -- js/house.js H.lightsOut -- so the paralysis stood for good): with no clock the
    // hour is taken as passed with the fight
    if (now != null && c && c.poisoned && c.poisoned.hour) { o.poisoned = JSON.parse(JSON.stringify(c.poisoned)); if (c.paralyzed && c.paralyzed.hour) o.paralyzed = JSON.parse(JSON.stringify(c.paralyzed)); }
    if (now != null) ['light', 'daylight'].forEach(function (k) { if (o[k] && o[k].until == null) o[k].until = now + H.LIGHT_HOURS; });
    if (now != null && o.poisoned && o.poisoned.until == null) { o.poisoned.until = now + 1; if (o.paralyzed) o.paralyzed.until = now + 1; } // (SRD 5.1: "poisoned for 1 hour")
    if (now != null && o.fortified && o.fortified.until == null) o.fortified.until = now + window.DS.R.PIE.hours; // (a pie eaten in a fight: its hour from now -- 11-08)
    return o;
  };
  // a pie eaten in a fight whose figures are not the floor's own (the pulled-in fight, a Hex bout): the floor's figure, and its sheet if the pie is not on it yet, take what
  // it lent before their hit points are clamped to it (11-08; js/rules.js R.eatPie)
  R.pieBack = function (w, u) {
    var f = u && u.conds && u.conds.fortified; if (!f || !w) return; var n = +f.hp || 0;
    if (!(w.conds && w.conds.fortified)) w.maxhp += n;
    if (w.src && w.src !== w && !(w.src.conds && w.src.conds.fortified)) { w.src.maxhp += n; w.src.conds = w.src.conds || {}; w.src.conds.fortified = R.lasting({ fortified: f }).fortified; }
  };
  // a Continual Flame back off a grid fight onto a sheet as the weapon it burns on (10-28 night, his "did the continual light on a weapon from the 8-bit make it over?"): the grid
  // keeps it on the figure as { by, from, lv } (deep16/js/magic.js, for a Globe), the sheet as the weapon's id -- the first game's way, and what the mouth reads (js/mines.js
  // M.alight) and the hand lights (js/light.js L.flameOn); the hand-back's merge wrote the figure's over the sheet's, so Ottilie let a flame cast in a fight walk in
  R.flameBack = function (h, u) {
    var cf = h && h.conds && h.conds.continualFlame; if (!cf || typeof cf === 'string') return;
    var was = u && u.src && u.src.conds && u.src.conds.continualFlame, wpn = typeof was === 'string' ? was : (h.equip && h.equip.weapon) || null;
    if (wpn) h.conds.continualFlame = wpn; else delete h.conds.continualFlame;
  };
  R.counts = function (inv) { var c = {}; (inv || []).forEach(function (s) { var id = Array.isArray(s) ? s[0] : s.id, n = Array.isArray(s) ? s[1] : s.n; c[id] = (c[id] || 0) + (n || 0); }); return c; };
  // a pulled-in fight's pack handed back as the change it made (js/embed.js's inv0 and inv1): what it used gone, what it found or stowed added, never below none -- so the
  // loan every grid fight not opened from inside the 8-bit lends (js/save.js SV.armoury: a crossbow, bolts, arrows, a rope) never comes back as the floor's. A lantern set down
  // and left burning there is taken up as it ends, as the seam's
  R.packBack = function (B, b) {
    var c0 = b.roamInv0 || {}, c1 = R.counts(b.inv);
    (b.lights || []).forEach(function (l) { if (l.kind === 'lantern' && l.item) c1[l.item] = (c1[l.item] || 0) + 1; });
    var ids = Object.keys(c0).concat(Object.keys(c1)).filter(function (id, i, a) { return a.indexOf(id) === i; });
    ids.forEach(function (id) {
      var d = (c1[id] || 0) - (c0[id] || 0); if (!d) return;
      if (d > 0) R.addPack(B, id, d); else { var s = (B.inv || []).filter(function (x) { return x.id === id; })[0]; if (s) s.n = Math.max(0, s.n + d); }
    });
  };

  // ------------------------------------------------------------------ what the fights pay (RULED 10-14, Griz: "perfect for the roam seat", on the desk's lean -- his "1. Roam should do
  // the xp rewards when it goes back to party token?" and "2. We got really fancy-ish (compare with SRD) to allow parties to flee random encounters on the grid"): each foe's XP
  // counts when it falls and is paid at the next gather, won or got away; those still up carry theirs into the pursuit or the lost and pay when they fall; the split is
  // among those standing at the gather and the guests fielded (the 8-bit's rule); coin, drops and parts on a win only (a getaway forfeits them, as the 8-bit's run
  // does); the kill tally at the fall either way (the stock's fork reads it). The rules are js/rules.js's, the 8-bit finish's own (R.tally, R.spoils, R.shareXP)
  R.addPack = function (B, id, n) { var s = (B.inv || []).filter(function (x) { return x.id === id; })[0]; if (s) s.n = (s.n || 0) + n; else (B.inv = B.inv || []).push({ id: id, n: n }); };
  // a thing the floor gives (the spoils, the five's gear, the bucket), written in the floor's ledger for the pack's check at the stairs (R.handback)
  R.give = function (B, id, n, why) { R.addPack(B, id, n); if (B.roam && B.roam.ledger) B.roam.ledger.push({ id: id, n: n, why: why || 'found' }); };

  // ------------------------------------------------------------------ the pack at the stairs (10-14, Griz: "check and see if a 'leaving map' inventory handoff check would help on map
  // exit stairs" -- then "needs built - go"). What the party OWNS -- the pack, what each of the four holds and wears, a light of theirs left burning on the floor -- is counted as it
  // walks onto the floor (R0.pack0); the floor's ledger writes every gain it makes (R.give) and a pulled-in fight's whole change (R.pullIn); at a way off the floor the hand-back
  // is the pack's change since it walked on (what the 8-bit's pack takes: js/embed.js's inv0 and inv1), and the check flags a thing that grew with nothing in the ledger for it,
  // or a key thing (the five's gear, the bucket, the Ledger-Lamp, a named weapon) gone with nothing to say where. A swap, a light set down and taken up, a lantern put away:
  // moves between hand, floor and pack, never counted
  R.owned = function (B) {
    var R0 = B.roam, c = R.counts(B.inv), add = function (id) { if (typeof id === 'string' && window.DS.DATA.items[id]) c[id] = (c[id] || 0) + 1; };
    R0.members.forEach(function (u) {
      var e = u.src && u.src.equip; if (e) Object.keys(e).forEach(function (k) { [].concat(e[k]).forEach(add); });
      if (u.torch) add(L.kindOf(u.torch) === 'lantern' ? (u.torch.item || 'lantern') : 'torch');
    });
    (B.lights || []).forEach(function (l) { if ((l.kind === 'torch' || l.kind === 'lantern') && R0.members.some(function (m) { return m.id === l.by; })) add(l.kind === 'lantern' ? (l.item || 'lantern') : 'torch'); });
    return c;
  };
  // ------------------------------------------------------------------ off the floor, inside the 8-bit (the seam): everything the floor changed goes back by one message (deep16/js/embed.js
  // E.roamOut, 'd16:roam'; js/embed.js there applies it and takes its own warp from the square). Each sheet whole -- the XP and levels the floor paid (R.pay), its hurt, slots and
  // uses, what lasts, its EQUIP, the light in its hand; the pack as the change since the party walked on (inv0 and inv1, as a fight's -- R.handback's check said with it); the
  // flags, the kill tally and the purse as the floor left them; the 8-bit square they left by. A fall is the 8-bit's game over
  // the message itself: R.leaveFloor's at a way off the floor ('d16:roam'), R.handOut's from the middle of it ('d16:hand')
  // AID CAST IN A FIGHT, ONTO THE SHEET (12-23, the xp seat: found on the long walks, a wizard of 8 with 7 hit points): the spell raises the figure's maximum and marks it; the sheet took the mark
  // and not the 5, and the next long rest (js/house.js H.restSheets) took 5 off a maximum that never had them -- five gone for good, every day it was cast. `h` the sheet about to be handed back,
  // its conds the figure's by now; `was` what was lent it before (R.lent: Aid's and the bat-wing pie's, which share the one five between them -- js/rules.js R.pieAid)
  R.lent = function (c) { return (+(c && c.aid) || 0) + (+(c && c.fortified && c.fortified.hp) || 0); };
  R.aidOn = function (h, was, u) { var d = Math.min(R.lent(h.conds) - (+was || 0), u.maxhp + (u.hpCut || 0) - h.maxhp); if (d > 0) h.maxhp += d; return h; }; // (never past what the figure `u` itself stands above the sheet: the two may hold one pie between them)
  R.handMsg = function (B, type, result, at) {
    var R0 = B.roam, hb = R.handback(B), inv1 = R.counts(B.inv);
    (B.lights || []).forEach(function (l) { if (l.kind === 'lantern' && l.item && R0.members.some(function (m) { return m.id === l.by; })) inv1[l.item] = (inv1[l.item] || 0) + 1; });
    var party = R0.members.filter(function (u) { return u.src; }).map(function (u) {
      var h = JSON.parse(JSON.stringify(u.src)), aid0 = R.lent(h.conds); h.conds = Object.assign({}, h.conds || {}, R.lasting(u.conds)); R.aidOn(h, aid0, u);
      h.hp = Math.max(0, Math.min(h.maxhp, u.hp)); h.ko = h.hp <= 0; h.slots = (u.slots || []).slice(); h.feats = JSON.parse(JSON.stringify(u.feats || {}));
      h.conds = Object.assign({}, h.conds || {}, R.lasting(u.conds)); if (!(u.conds && u.conds.mageArmor)) delete h.conds.mageArmor; ['light', 'daylight'].forEach(function (k) { if (!(u.conds && u.conds[k])) delete h.conds[k]; }); R.flameBack(h, u); // (a Light the figure no longer carries -- let go under a roost, its hour up, cast again on another -- is off the sheet too: 10-28; a Daylight's too)
      return { id: h.key || h.id, guest: !!h.guest, sheet: h, torch: u.torch && u.torch.lit !== false && u.hp > 0 ? (L.kindOf(u.torch) === 'lantern' ? (u.torch.item || 'lantern') : 'torch') : false };
    });
    return { type: type, result: result, exit8: at ? R.def.to8(at[0], at[1]) : null, party: party, inv0: R0.inv0 || {}, inv1: inv1, flags: JSON.parse(JSON.stringify(R0.flags)),
      kills: JSON.parse(JSON.stringify(R0.kills || {})), silver: R0.silver, warn: hb.warn, order: R0.members.map(function (u) { return u.src ? (u.src.key || u.src.id) : u.id; }),
      familiar: R.famOut(R0) }; // (as a fight hands it back: js/embed.js famBack)
  };
  R.leaveFloor = function* (B, result, at) {
    var R0 = B.roam; if (R0.out) return; R0.out = true; R0.mode = 'over';
    if (R.house()) { D.house.fromFloor(B); if (result === 'lose') D.house.lost(); else if (D.world && D.world.leaveTown) D.world.leaveTown('west'); yield 1; return; } // (the house: the party back into the save, out to THE WORLD)
    var msg = R.handMsg(B, 'd16:roam', result, at);
    R.lastOut = msg;
    if (D.embed && D.embed.roamOut) D.embed.roamOut(msg);
    yield 1;
  };
  // a hand-back from the middle of the floor (10-14, Griz: "SAVE on the floor and the cradles by a hand-back to the 8-bit, then reopen the floor where they stood"), inside the
  // 8-bit only: everything the floor changed goes over as at a stair (R.handMsg, 'd16:hand') with the square the token stands on and the way it faces; the 8-bit sets the frame
  // aside, plays its own scene (js/embed.js DS.roam8.hand) and sends back what that scene changed ('ds8:resume': deep16/js/embed.js, R.resumed). The floor never closes -- its
  // groups, its spent triggers, the formation stay as they were -- and its count starts again from what it handed over (the pack's baseline, the ledger), so the stair hands
  // nothing over twice. Returns the 8-bit's word, or null outside the 8-bit
  R.DIR8 = { '-1,0': 'up', '1,0': 'down', '0,-1': 'right', '0,1': 'left' }; // (the 8-bit's facing for the token's: R.setup's fw8 the other way)
  R.handOut = function* (B, kind, extra) {
    var R0 = B.roam, t = R0.token;
    if (!R.emb || R.house() || !D.embed || !D.embed.roamOut) return null; // (the house hands nothing to the 8-bit)
    var msg = Object.assign(R.handMsg(B, 'd16:hand', null, [t.x, t.y]), { kind: kind, dir: R.DIR8[R0.fw[0] + ',' + R0.fw[1]] || null }, extra || {});
    var mode0 = R0.mode; R0.mode = 'hand'; R0.resume = null; R.lastHand = msg;
    D.embed.roamOut(msg);
    while (!R0.resume) yield 1;
    var m = R0.resume; R0.resume = null; R0.mode = mode0;
    // what the 8-bit's scene changed, on the floor too: the pack by id (and in the baseline, since the 8-bit holds it already), the flags, the purse
    var inv0 = JSON.parse(JSON.stringify(msg.inv1));
    Object.keys(m.inv || {}).forEach(function (id) {
      var d = m.inv[id], s = (B.inv || []).filter(function (x) { return x.id === id; })[0];
      if (s) s.n = Math.max(0, s.n + d); else if (d > 0) (B.inv = B.inv || []).push({ id: id, n: d });
      inv0[id] = Math.max(0, (inv0[id] || 0) + d);
    });
    Object.assign(R0.flags, m.flags || {}); if (m.silver != null) R0.silver = m.silver;
    // and each hero as the 8-bit left it (a field action's, a scene's: R.act, R.scene8), onto its figure; the kill tally a fight in there added to; the square the scene left
    // the party on (a fight run from walks them off the stair)
    (m.party || []).forEach(function (r) { var u = R0.members.filter(function (w) { return w.src && (w.src.key || w.src.id) === r.id; })[0]; if (u) R.resheet(B, u, r.sheet); });
    if (m.kills) R0.kills = JSON.parse(JSON.stringify(m.kills));
    if (m.at8 && msg.exit8 && (m.at8[0] !== msg.exit8[0] || m.at8[1] !== msg.exit8[1])) { var q8 = R.def.from8(m.at8[0], m.at8[1]); if (G.canStand(t, q8[0], q8[1])) { t.x = q8[0]; t.y = q8[1]; t.tween = null; G.setup(G.map, B.units); B.focus(t); } }
    R0.inv0 = inv0; R0.pack0 = R.owned(B); R0.ledger = [];
    // a level in there (a fight's XP): its picks on the floor, as at a gather (R.picks)
    if (m.party) { R.regear(B); R0.picksDue = R0.members.filter(function (u) { return u.src && window.DS.R.picksDue(u.src); }); yield* R.picks(B); }
    return m;
  };
  R.resumed = function (m) { var B = (D.embed && D.embed.B) || D.battle; if (B && B.roam) B.roam.resume = m; };
  // the M menu's field actions out of a fight (10-14, Griz: "yes to both - this is how we'll be doing all the dwarf road and stuff after, so we do it all and do it right as best
  // we can"): a cast, a skill, an item the floor does not use itself (the tent, a sheet to learn -- a potion, a light and the grapple are the floor's) are the 8-bit's own, run as
  // its field menu runs them (js/embed.js DS.roam8.act: EV.fieldCast, EV.fieldSkill, EV.useFieldItem -- where a rest may be had, a slot, a component, all its rules), by a
  // hand-back from where the party stands; each hero comes back as it left them (R.resheet). Named by id: the hero, the spell, the one it is cast on
  R.actOut = function (B, a, unitOf) {
    var R0 = B.roam, idOf = function (h) { var u = h && unitOf ? unitOf(h) : null; return u && u.src ? (u.src.key || u.src.id) : h && h.id || null; };
    if (!R.emb || R.house()) { var lnL = R.fieldLeft(B, a); if (lnL.length) B.card(R.wrap(lnL), 300); return true; } // (nothing to the 8-bit: what the house's field (js/house.js H.field) left unanswered, answered here; a book opened says nothing after)
    var spells = window.DS.DATA.spells || {}, spId = a.sp ? (a.sp.id || Object.keys(spells).filter(function (k) { return spells[k] === a.sp; })[0] || null) : null;
    (R0.acts = R0.acts || []).push({ kind: a.kind, h: idOf(a.h), id: a.id || null, sp: spId, s: a.s != null ? a.s : null, t: idOf(a.t) });
    R0.keys.push('act'); B.menu = null; if (B.menuClosed) B.menuClosed();
    return true;
  };
  R.act = function* (B) { var R0 = B.roam, a = (R0.acts || []).shift(); if (a) yield* R.handOut(B, 'act', { act: a }); };
  // a field action the house's field has no rule for (10-22, the Wet seat): Katarina's book opened where they stand -- every page on its own page, the grid's book screen
  // (js/book.js, 11-16, Griz: "Kat's book screen needs done."; the card of its first line it replaces), the rest the first game's "nothing happens" -- never the 8-bit's
  R.fieldLeft = function (B, a) {
    var it = a && a.id ? window.DS.DATA.items[a.id] : null, use = it && it.use;
    if (use && use.effect === 'read' && D.book && D.book.open(a.id)) return [];
    return [R.say8('g.nothingHappens')];
  };
  // SAVE on the floor (10-14, his "SAVE on the floor ... by a hand-back"): out of a fight, nothing coming, inside the 8-bit, where the 8-bit's own map lets a save be made (every
  // dungeon floor's is save=False -- tools/mapgen.py: his "yes to both", 10-14, SAVE greyed as the 8-bit greys it) -- the 8-bit's own slots, on the square the party stands on
  // (a load opens the floor there again: js/deep.js); the M menu's SAVE (deep16/js/ui.js gridHost canSave, through B.menuSave, and R.menuAct)
  R.canSave = function (B) { var R0 = B.roam; if (R.house()) return !!(R0.mode === 'walk' && !R.tracking(R0).length && R.def.town && R.def.save !== false); return !!(R.emb && D.embed && D.embed.roamOut && R0.mode === 'walk' && !R.tracking(R0).length && R.def.src8 && R.def.src8.save !== false); }; // (the house: not on the mines' worked floors below their mouths, the first game's `save: false` -- js/mines.js)
  R.save = function* (B) {
    if (R.house()) { // (the house: in a town, its three slots -- js/house.js; the square and the way they face kept, a load stands them there again)
      var done = false; D.house.fromFloor(B); D.house.cur.at = D.house.atOf(B); // (in a room behind a door, the street's square they went in from: js/house.js H.atOf -- a room's own key named no town, 10-22)
      D.push(new D.house.Slots('save', function () { done = true; })); while (!done) yield 1; return;
    }
    var m = yield* R.handOut(B, 'save'); if (m && m.saved) { B.card(['{g}' + m.saved + '{/}'], 200); yield 10; }
  };
  // a cradle (the 8-bit's deep rate, RULED 09-30g; js/events.js EV.deepRate): the 8-bit's own scene by a hand-back, the floor again after it; the animal roused, the fight is on
  // the floor at its cradle -- the milker on the square the party worked it from, stiff with the poison if the touch took (the Settling's harness: deep16/js/wet.js)
  R.cradle = function* (B, trig, at) {
    var R0 = B.roam, n = +String(trig.id).replace(/\D/g, '') || 0, c = null, CRd = D.cradle;
    // (a crib whose crawler broke loose stands empty for the rest of the game: no deep rate -- Tuesday 15, RULED 10-31 his "empty"; js/cradle.js CR.empty)
    if (CRd && CRd.empty(R0.flags, n)) { D.sfx('miss'); B.card(R.wrap(['{y}Cradle ' + (n + 1) + '{/} ' + R.say8('w.cradleEmpty')]), 220); /* (its words content/text.json's, 11-14: the second game's house lane, 11-05 night open) */ yield 20; return; }
    if (R.emb && !R.house()) { var m = yield* R.handOut(B, 'cradle', { n: n }); c = m && m.cradle; } // (inside the 8-bit, as it was: nothing sends ds8:roam since the two games split, 10-20)
    else c = yield* R.deepTalk(B, n); // (the second game's own: the deep rate on the counter screen -- R.deepRate)
    if (!c || !c.roused) return;
    if (CRd) CRd.spend(R0.flags, n); // (loose: the crib empty from here, fought or let go -- R0.flags.deepEmpty, a bit a cradle, carried to the save with the floor's flags)
    yield* R.encounter(B, 'set', { list: ['crawler'], at: at, line: R.say8('w.deepRoused'), how: 'loose at its cradle', onSpill: function (B2) {
      var mk = R0.members.filter(function (u) { return u.id === c.milker && u.hp > 0; })[0], ld = R0.token;
      if (mk && mk !== ld) { var x = mk.x, y = mk.y; mk.x = ld.x; mk.y = ld.y; ld.x = x; ld.y = y; G.setup(G.map, B2.units); }
      if (mk && c.touched) { mk.conds.poisoned = { paralysis: true }; mk.conds.paralyzed = { save: 'con', dc: 13, by: 'harness', poison: true }; }
    } });
  };
  // the deep rate on the second game's own screens (10-22, the Wet seat; the lanes desk, Griz: "yeah, work the wet"): the first game's EV.deepRate (js/events.js, RULED 09-30g --
  // "being in the book is enough"; "if player error makes a whip, start your combat that's great") in its own words. On the counter screen (deep16/js/counter.js, as the pens'
  // shift is: js/mines.js M.penAsk): Edric's book first, the ask, who milks, the draught; then the shift itself, THE CRADLE (deep16/js/cradle.js, the desk's ruling 10-22 on
  // his "Crawler game needs rebuilt for this engine": the grid's own scene, the first game's rules -- the deep rate unsettled, three silver a thimble, a whip rouses the animal);
  // then the pay back on the counter. Returns { n, roused, milker, touched } as the 8-bit's did, or null when they leave it
  R.deepTalk = function* (B, n) {
    // (the cradle in the portrait's place, as the pens' screens have it -- js/cradle.js CR.pic; Tuesday 13, his 10-31 "all those interaction interfaces need something in their
    // portrait slots as appropriate", RULED 11-05 "go with leans")
    var nm = 'The deep station: cradle ' + (n + 1), pic = D.cradle && D.cradle.pic, job = yield* D.mines.talk(B, 'deepCradle', function (sc) { return R.deepAsk(sc, B, n); }, nm, pic);
    if (!job) return null;
    var r = yield* R.shiftPlay(B, job);
    return yield* D.mines.talk(B, 'deepCradle', function (sc) { return R.deepPay(sc, B, job, r); }, nm, pic);
  };
  R.DEEP_DC = 15; R.DEEP_DRAWS = 6;
  R.deepAsk = function* (sc, B, n) {
    var R0 = B.roam, st = sc.st, f = st.flags, C = D.counter, L = C.L, Rr = window.DS.R;
    if (!f.tallyMet) { yield sc.say(L('w.deepNoBook')); return null; }
    if ((yield sc.ask(L('w.deepAsk'), ['WORK THE DEEP RATE', 'LEAVE'])) !== 0) return null;
    var up = R0.members.filter(function (u) { return u.src && u.hp > 0 && !u.dead; }); if (!up.length) return null; // (the figures as they stand on the floor: their sheets for the skills)
    var u = up.length === 1 ? up[0] : up[yield sc.ask('WHO MILKS?', up.map(function (z) { return z.name; }))]; if (!u) return null;
    var h = u.src, draught = C.count(st, 'draught') > 0; if (draught) C.take(st, 'draught', 1);
    var ah = Rr.skill(h, 'Animal Handling', 'wis'), na = Rr.skill(h, 'Nature', 'int');
    return { n: n, u: u, hero: h, skill: Math.max(ah, na), skillName: na > ah ? 'Nature' : 'Animal Handling', draught: draught, deep: true, shifts: (f.shifts || 0) + (f.deepShifts || 0) };
  };
  R.deepPay = function* (sc, B, job, r) {
    var st = sc.st, f = st.flags, L = D.counter.L, pay = 3 * r.got, lines = [];
    if (r.touched) lines.push(L('w.touchedDeep', { name: job.u.name }));
    if (pay) { st.silver(pay); D.sfx('coin'); }
    f.deepShifts = (f.deepShifts || 0) + 1;
    lines.push(L('w.deepPaid', { n: r.got, s: pay }));
    yield sc.say(lines);
    return { n: job.n, roused: !!r.roused, milker: job.u.id, touched: !!r.touched };
  };
  // the shift itself: THE CRADLE's scene over the floor (deep16/js/cradle.js), or -- a bench's D.cradle.STRAIGHT, or no scene loaded -- the register's table rule rolled straight
  R.shiftPlay = function* (B, job) {
    if (D.cradle && !D.cradle.STRAIGHT) return yield* D.cradle.run(B, { hero: job.hero, skill: job.skill, skillName: job.skillName, draught: job.draught, deep: job.deep, mouth: job.mouth, shifts: job.shifts, auto: R.shiftAuto || null, coach: job.coach || null }); // (coach: Old Hob on the first shift at the pens, 11-06 -- js/mines.js M.penAsk)
    return R.shiftRoll(job.hero, job.skill, job.draught);
  };
  // the register's table rule at the wet (js/events.js EV.deepRate's, with no cradle scene): a d20 and the hands' best against DC 15, a natural 1 rouses it; 10 or under a CON
  // save at 13 (the draught: the better of two), failed a touch, and either rouses it
  R.d20 = function () { return D.d(20); }; // (the shift's die: the bench pins it)
  R.shiftRoll = function (h, best, draught) {
    var Rr = window.DS.R, r = { got: 0, touched: false, roused: false };
    for (var i = 0; i < R.DEEP_DRAWS && !r.roused; i++) {
      var d = R.d20(), roll = d + best;
      if (d === 1) r.roused = true;
      else if (roll >= R.DEEP_DC) r.got++;
      else if (roll <= 10) { var sv = R.d20() + Rr.saveBonus(h, 'con'); if (draught) sv = Math.max(sv, R.d20() + Rr.saveBonus(h, 'con')); if (sv < 13) r.touched = true; r.roused = true; }
    }
    return r;
  };
  // the hand-back said at a way off the floor: what the 8-bit's pack would take, and the check's word
  R.packCard = function (B) {
    var hb = R.handback(B);
    B.card(R.wrap(['{y}THE PACK HANDED BACK{/}: ' + (hb.lines.join(', ') || 'as it came')].concat(hb.warn.length ? ['{r}CHECK{/}: ' + hb.warn.join('; ')] : ['{g}every change accounted for{/}'])), 420);
    return hb;
  };
  R.keyItem = function (id) { var it = window.DS.DATA.items[id]; return !!(it && (it.kind === 'key' || it.noSell)); };
  R.handback = function (B) {
    var R0 = B.roam, now = R.owned(B), exp = {}, out = { pack: {}, owned: {}, warn: [] }, nm = function (id) { var it = window.DS.DATA.items[id]; return it ? it.name : id; };
    (R0.ledger || []).forEach(function (e) { exp[e.id] = (exp[e.id] || 0) + e.n; });
    var uni = function () { var a = []; [].slice.call(arguments).forEach(function (o) { Object.keys(o).forEach(function (k) { if (a.indexOf(k) < 0) a.push(k); }); }); return a; };
    uni(now, R0.pack0 || {}, exp).forEach(function (id) {
      var d = (now[id] || 0) - ((R0.pack0 || {})[id] || 0), x = exp[id] || 0; if (d) out.owned[id] = d;
      if (d > x) out.warn.push('+' + (d - x) + ' ' + nm(id) + ', with nothing in the ledger for it');
      else if (d < x && R.keyItem(id)) out.warn.push((d - x) + ' ' + nm(id) + ', gone with nothing to say where');
    });
    var p0 = R0.inv0 || {}, p1 = R.counts(B.inv);
    uni(p0, p1).forEach(function (id) { var d = (p1[id] || 0) - (p0[id] || 0); if (d) out.pack[id] = d; });
    out.lines = Object.keys(out.pack).map(function (id) { return (out.pack[id] > 0 ? '+' : '') + out.pack[id] + ' ' + nm(id); });
    R0.lastHandback = out;
    if (out.warn.length && window.console) console.warn('THE ROAM, the pack at the stairs: ' + out.warn.join('; '));
    return out;
  };
  R.dice = function () { return { roll: function (e) { return D.roll(e).total; }, rng: D.rand }; };
  R.mon8 = function (id8) { return window.DS.DATA.monsters[id8]; };
  // the ones of this fight that fell (not those that fled or slunk off, not a foe's summoning): XP banked, the tally kept, once each. Returns them as the 8-bit's
  // spoils read them ({ m, id, surrendered })
  R.fallen = function (B, foes, zone) {
    var R0 = B.roam, out = [];
    (foes || []).forEach(function (u) {
      if (u.roamFell || u.summon || u.roamBorn || u.left || u.fled || !(u.dead || u.hp <= 0)) return; // (a split half pays nothing of its own: the 8-bit pays the jelly once)
      var id8 = (D.id8 ? D.id8(u.kind) : u.kind) || u.kind, m = R.mon8(id8); u.roamFell = true;
      if (!m) { if (u.payCR && D.house && D.house.xpOf) R0.xpBank += D.house.xpOf(u.kind).xp; return; } // (a creature the first game never had pays nothing here unless its fight says it pays by its CR: the drider in the drow's hold, js/warway.js, 12-23)
      R0.xpBank += m.xp || 0; window.DS.R.tally(R0.kills, [id8], zone);
      out.push({ m: m, id: id8, surrendered: !!(u.surrendered || u.yielded) });
    });
    return out;
  };
  // the fallen of a pulled-in fight, by the 8-bit's ids (the Settling's own count, js/wet.js W.killed; the Keeper by its kind)
  R.fallen8 = function (B, ids, zone) {
    var R0 = B.roam, out = [];
    ids.forEach(function (id8) { var m = R.mon8(id8); if (!m) return; R0.xpBank += m.xp || 0; window.DS.R.tally(R0.kills, [id8], zone); out.push({ m: m, id: id8 }); });
    return out;
  };
  // the floor's own tune (R.def.music: the first game's for the floor), again after a fight pulled in (R.pullIn0)
  R.tune = function () { if (R.def && R.def.music) D.music(R.def.music); };
  // THE FIGHT'S MUSIC ON THE FLOOR (11-24): a fight on the floor's own squares (R.engage) starts a fight tune -- the group's own `music` if it has one, else `battle` --
  // unless its caller has already set a fight tune (the yard's, the barn's, the path's and the lake's `boss`); R.after puts the floor's tune back for every end but a loss.
  // (The gulch lane's 11-22 find: "no fight in the gulch starts a tune. Fights in place never call one" -- his "with music on i note fight music didn't start when this was
  // triggered"; and the inn's 11-24, his "the music should change after willem and amara escape": the boss tune ran on past every floor fight, R.after had no R.tune)
  R.FIGHT_TUNES = { battle: 1, boss: 1, hex: 1, silk: 1, undertow: 1, gallery: 1, glory: 1, underroad: 1, thinwalls: 1, thirdlamp: 1, brokenclock: 1, skylights: 1, openair: 1, mirroreyes: 1, lakething: 1, ballad: 1 }; // (the story battles' four since 11-25: js/audio.js, odds-1125; the road's five since 12-23, songs1223)
  R.fightTune = function (grp) {
    var A = window.DS && window.DS.audio, cur = A && A.songId;
    if (grp && grp.music) { D.music(grp.music); return grp.music; }
    if (cur && R.FIGHT_TUNES[cur]) return cur;
    D.music('battle'); return 'battle';
  };
  // a won fight's spoils, into the pack and the purse; the lines to say
  R.spoils = function (B, fell) {
    var R0 = B.roam; if (!fell.length) return [];
    var sp = window.DS.R.spoils(fell, R.standing(R0).map(function (u) { return u.src; }).filter(Boolean), R.dice(), function (id, n) { R.give(B, id, n, 'the spoils'); });
    R0.silver += sp.silver;
    return sp.lines;
  };
  // VICTORY ON THE FIGHT'S LAST CARD (RULED 10-29, Griz: "Leans stand", on the Galleries seat's lean -- his NOTES from the dens, "can we do victory (xp rewards, etc) on the
  // fight screen instead of the roam screen after return from the fight?"; it moves where the 10-14 ruling put it, his "Roam should do the xp rewards when it goes back to
  // party token?"): a fight pulled in from a floor pays as its last card goes up -- what fell banked and paid to those standing in it, the spoils rolled -- and the card says
  // so (js/battle.js finish, o.payNow); the floor after says only that it is back. The spoils go into the pack where they always did, after the fight's own pack is handed
  // back (R.pullIn0), so the pack's check at the stairs reads them as before; a level's figure brought up after the hand-back (R.pay's defer). Returns { lines, give, silver }
  // or null for a fight that pays nothing (lost, or an ending that ends the run)
  R.pullPay = function (B, b, done, which, fd) {
    var R0 = B.roam; if (done === 'lost' || (fd && fd.ends && fd.ends(done))) return null;
    var ids8 = which === 'wet' ? (b.enemies8 || (done === 'fed' && D.wet && D.wet.killed && b.wet ? D.wet.killed(b) : []))
      : (b.units || []).filter(function (u) { return u.side === 'foe' && !u.summon && !u.fled && !u.left && (u.dead || u.hp <= 0); }).map(function (u) { return (D.id8 ? D.id8(u.kind) : u.kind) || u.kind; });
    // (those standing as the fight left them: the floor's figures by the fight's own -- the hand-back has not written them yet)
    var up = R0.members.filter(function (w) { var u = (b.units || []).filter(function (x) { return x.id === w.id && x.side === 'party'; })[0]; return u ? u.hp > 0 && !u.dead : w.hp > 0 && !w.dead; });
    var fell8 = R.fallen8(B, ids8, fd && fd.zone), give = [], silver = 0, loot8 = []; // (a field's tally by its floor's zone: the dens' bats for Sabeth's pay)
    if (fell8.length && (done === 'won' || (done === 'fed' && ids8.length))) {
      var sp = window.DS.R.spoils(fell8, up.map(function (u) { return u.src; }).filter(Boolean), R.dice(), function (id, n) { give.push([id, n]); });
      silver = sp.silver; loot8 = sp.lines;
    }
    var xpL = up.length ? R.pay(B, null, null, { up: up, defer: true }) : [];
    return { lines: xpL.length || loot8.length ? [done === 'won' ? '{y}Victory!{/}' : '{y}What fell{/}'].concat(xpL, loot8) : [], give: give, silver: silver };
  };
  // the gather: the bank paid to those standing and the guests fielded, each sheet's level-ups carried onto its figure. Returns the lines
  // (opt: { up: those standing, read off the fight not yet handed back; defer: a level's figure brought up after the hand-back, which writes the fight's hit points and
  // slots over the floor's -- R.pullPay, paid on the fight's last card)
  R.pay = function (B, pool, line, opt) {
    var R0 = B.roam, xp = pool != null ? pool : R0.xpBank; if (pool == null) R0.xpBank = 0;
    if (!(xp > 0)) return [];
    var up = (opt && opt.up) || R.standing(R0), heroes = up.filter(function (u) { return u.src && !u.src.guest; });
    var guests = B.units.filter(function (u) { return u.side === 'party' && u.guest && !u.familiar && !u.summon && !u.object && u.hp > 0 && R0.members.indexOf(u) < 0; }).length
      + up.filter(function (u) { return u.src && u.src.guest; }).length; // (a guest in the token takes a share and keeps none, the 8-bit's rule: Corwen Dace, 10-28)
    if (R.house()) { var bk = D.house.bank(xp, heroes.map(function (u) { return u.src; }), guests); R0.xpPaid = (R0.xpPaid || 0) + bk.each; return bk.line ? [line ? line.replace('{n}', bk.each) : bk.line] : []; } // (the house: banked, the level at the long rest)
    var before = heroes.map(function (u) { return { u: u, lvl: u.src.lvl, feats: JSON.parse(JSON.stringify(u.src.feats || {})) }; });
    var sx = window.DS.R.shareXP(xp, heroes.map(function (u) { return u.src; }), guests);
    before.forEach(function (b) { if (b.u.src.lvl !== b.lvl) { if (opt && opt.defer) R0.relevelDue = (R0.relevelDue || []).concat([b]); else R.relevel(B, b.u, b.feats); R0.picksDue = (R0.picksDue || []).concat([b.u]); } });
    var out = [];
    if (sx.each) out.push(line ? line.replace('{n}', sx.each) : sx.line);
    if (sx.ups.length) { D.sfx('levelup'); out = out.concat(sx.ups); }
    R0.xpPaid = (R0.xpPaid || 0) + sx.each; // (the bench reads it)
    return out;
  };
  // the level-up's choices, on the floor as in the 8-bit (10-14, Griz: "leveling up in the roam should work like leveling up in 8bit."): after the pay's card, the heroes
  // R.pay levelled with a pick due, on the one pick page over the floor (deep16/js/climb.js D.levelPicks, the level-up pick lane's), the script waiting under it as under
  // the M menu; then each figure brought up to its sheet again (a CON swap's hit points, the spell, the archetype). No one to ask (a bench): the build's picks at once
  R.picks = function* (B) {
    var R0 = B.roam, us = (R0.picksDue || []).filter(function (u, i, a) { return a.indexOf(u) === i && window.DS.R.picksDue(u.src); });
    R0.picksDue = [];
    if (!us.length || !D.levelPicks) return;
    var feats = us.map(function (u) { return JSON.parse(JSON.stringify(u.src.feats || {})); });
    yield 60; // (the level-up's lines read first: the 8-bit's page opens after them)
    yield* D.levelPicks(B, us.map(function (u) { return u.src; }));
    us.forEach(function (u, i) { R.relevel(B, u, feats[i]); });
  };
  // a figure brought up to its sheet after a level (js/rules.js R.levelUp changed the sheet; the figure walks on with its own hurt and spent slots): the new hit points
  // on top of what it has, the new slots added, a feat's new uses added, the rest read again off the sheet as js/save.js makes a figure (gear and AC: R.regear)
  R.relevel = function (B, u, feats0) {
    var h = u.src, n = D.save.unitOf(h, !!u.guest, B.fight);
    if (u.hp > 0) u.hp = Math.max(1, u.hp + n.maxhp - u.maxhp); u.maxhp = n.maxhp;
    var sm0 = u.slotsMax || []; u.slots = u.slots || [];
    (n.slotsMax || []).forEach(function (k, i) { u.slots[i] = (u.slots[i] || 0) + (k - (sm0[i] || 0)); }); u.slotsMax = (n.slotsMax || []).slice();
    u.feats = u.feats || {}; Object.keys(h.feats || {}).forEach(function (k) { var v = h.feats[k], v0 = feats0[k]; if (typeof v === 'number') { var dv = v - (typeof v0 === 'number' ? v0 : 0); if (dv) u.feats[k] = (u.feats[k] || 0) + dv; } else if (v0 === undefined) u.feats[k] = JSON.parse(JSON.stringify(v)); });
    R.SHEETF.forEach(function (k) { if (n[k] !== undefined) u[k] = n[k]; });
  };
  R.SHEETF = ['lvl', 'abil', 'prof', 'init', 'known', 'subclass', 'attacksBase', 'crit', 'spellDC', 'spellAtk', 'saves', 'stealth', 'perception', 'athletics', 'acrobatics', 'savage', 'style', 'plays']; // (what a figure reads off its sheet: R.relevel, R.resheet) (the Drillyard's plays, 11-03)
  // a figure brought to its sheet as the 8-bit hands it back after its own scene (R.handOut: a cast's slot spent, a heal, a rest's hit points, slots and uses, a spell
  // learned or prepared, Mage Armor put on): the sheet taken whole but its EQUIP and the light (the floor's own, in hand), then the figure's hit points, slots, uses and what
  // lasts off it, and the rest read again as js/save.js makes a figure (gear and AC: R.regear, after)
  R.resheet = function (B, u, sh) {
    var h = u.src; if (!h || !sh) return;
    Object.keys(sh).forEach(function (k) { if (k !== 'equip' && k !== 'conds' && k !== 'key' && k !== 'guest') h[k] = sh[k]; });
    var n = D.save.unitOf(h, !!u.guest, B.fight);
    u.maxhp = n.maxhp; u.hp = Math.max(0, Math.min(u.maxhp, sh.hp != null ? sh.hp : u.hp)); u.ko = u.hp <= 0; if (u.hp > 0) u.dead = false;
    u.slotsMax = (n.slotsMax || []).slice(); u.slots = (sh.slots || n.slots || []).slice();
    u.feats = JSON.parse(JSON.stringify(sh.feats || n.feats || {}));
    var last = R.lasting(sh.conds || {}); u.conds = u.conds || {};
    Object.keys(R.lasting(u.conds)).forEach(function (k) { if (!(k in last)) delete u.conds[k]; }); Object.assign(u.conds, last);
    // (the figure's exhaustion as the rested sheet has it -- a level off at the long rest, H.restSheets -- not a copy from before the night: R.exhaustBack and Marta's meal lay it
    // on the figure too; 10-28 later, his "making sure that fix applied to the whole map")
    if (sh.conds && sh.conds.exhaustion) u.conds.exhaustion = JSON.parse(JSON.stringify(sh.conds.exhaustion)); else delete u.conds.exhaustion;
    h.conds = Object.assign({}, h.conds || {}, last);
    R.SHEETF.forEach(function (k) { if (n[k] !== undefined) u[k] = n[k]; });
  };
  // the five brought up on the floor (js/rules.js R.fiveUp, the 8-bit's fiveUp's own: the flag, the tokens for Edric's book, the stock's fork) and the 8-bit's lines after the scene's own
  R.five = function* (B, first) {
    var R0 = B.roam;
    window.DS.R.fiveUp(R0.flags, function (id, n) { R.give(B, id, n, 'the five'); }, R0.kills); D.sfx('chest');
    B.card(R.wrap([].concat(first ? R.say8(first) : [], [R.say8('w.fiveRecovered'), R.say8('w.threshold')])), 420); yield 60;
  };

  // ------------------------------------------------------------------ the party's sight from the token's square
  // each hero's own lights and darkvision, all of them where the token stands (they walk as one), and the floor's lights; a lit square in a line
  // from the token is seen (2), a dark one inside someone's darkvision is seen grey (1). Out of the dark (B.dark false) everything in a line is seen
  R.sight = function (B) {
    var R0 = B.roam, t = R0.token, m = G.map, all = R0.members.filter(function (u) { return u.hp > 0 && !u.dead && !(u.conds && u.conds.blinded); });
    var lights = (B.lights || []).slice(), dv = 0, dvBy = null, lightBy = null, lightFt = 0;
    all.forEach(function (u) {
      var x0 = u.x, y0 = u.y; u.x = t.x; u.y = t.y;
      L.carried(u).forEach(function (l) { lights.push(l); if (l.bright + l.dim > lightFt) { lightFt = l.bright + l.dim; lightBy = u.name + '\'s ' + (l.kind || 'light'); } });
      u.x = x0; u.y = y0;
      if ((u.darkvision || 0) > dv) { dv = u.darkvision; dvBy = u.name; }
    });
    var v = new Array(m.w * m.h), cap = R.FAR || 9999, far = 0;
    for (var y = 0; y < m.h; y++) for (var x = 0; x < m.w; x++) {
      var i = y * m.w + x, s = m.sq[i]; v[i] = 0;
      if (!s.open) continue;
      var ft = G.dist(t, { x: x, y: y, size: 1 }); if (ft > cap) continue;
      if (!(x === t.x && y === t.y) && !G.losPoint(t.x, t.y, x, y)) continue;
      if (!B.dark) { v[i] = 2; continue; }
      var lit = lights.some(function (l) { var d = Math.hypot(x - l.x, y - l.y) * 5; return d <= l.bright + l.dim + 0.01 && (Math.round(l.x) === x && Math.round(l.y) === y || G.losPoint(Math.round(l.x), Math.round(l.y), x, y)); });
      v[i] = lit ? 2 : ft <= dv ? 1 : 0;
      if (v[i]) far = Math.max(far, ft);
    }
    return { v: v, w: m.w, dv: dv, dvBy: dvBy, lightFt: lightFt, lightBy: lightBy, far: far };
  };

  // ------------------------------------------------------------------ an encounter: who, how far, the spill, the ground, the fight
  R.CEILING = { darkmantle: 1 }; // (the lurkers that hang from a ceiling when there is one)
  // THE GAP (RULED 11-05, Griz, his Glowseep note: "Grid fights on random encounters still start the two sides right next to each other - check encounter distances in SRD and
  // tell me, set these for between 6 and 12 squares away from each other"; on the desk's lean, "3 - default 6-12, list reasoned exceptions"): a walk-in group is seen, and the
  // fight begins, 30 to 60 ft off (R.encounter, R.tickGroups); the field fights the same (js/world.js W.lineup). The SRD 5.1 has no table for it (the head of this file).
  // Not by it (his word asked): a lurker lying in wait (R.LURK, 10 to 20 ft), a set fight on its own square, F (the fight now, at the range it is), the chase after a getaway
  R.GAP = [30, 60];
  R.startFt = function (u) { return Math.min(R.GAP[1], Math.max(R.GAP[0], (u.reach || 5) + Math.max(u.speed || 30, u.fly || 0))); }; // (a walk-in's fight: within its reach and a move, held to the gap)
  R.LURK = { grick: 1, roper: 1, darkmantle: 1, xorn: 1, grimlock: 1, cube: 1, gelatinouscube: 1, grayooze: 1 }; // (battle.js's natural lurkers, and the gray ooze by its False Appearance)
  R.pick = function (zone, flags) {
    var Z = window.DS.DATA.encounters[zone]; if (!Z) return null;
    var gs = Z.groups.filter(function (g) { return R.cond(g.cond, flags); }), tot = 0; gs.forEach(function (g) { tot += g.w || 1; });
    var r = D.rand() * tot, grp = gs[0]; for (var i = 0; i < gs.length; i++) { r -= gs[i].w || 1; if (r < 0) { grp = gs[i]; break; } }
    var list = []; grp.e.forEach(function (e) { var n = e[1] + D.rint(e[2] - e[1] + 1); for (var k = 0; k < n; k++) list.push(e[0]); });
    return { Z: Z, grp: grp, list: list };
  };
  R.encounter = function* (B, why, set) {
    var R0 = B.roam, t = R0.token, t0 = (window.performance || Date).now();
    var p = set ? { list: set.list, grp: {} } : R.pick(R.zoneAt(B, t.x, t.y) || 'warrens_d', R0.flags);
    if (!p || !p.list.length) return;
    if (!set && D.kind8) p.list = p.list.map(D.kind8); // (the table's ids are the first game's: its drow is our drowling, its drowcaptain our drow -- 12-23, leg three's drow stopped the game with "reading 'build'")
    if (p.grp.flee && D.rand() < p.grp.flee) { B.card(['{g}Something scuttles off into the dark.{/}'], 200); yield 30; return; }
    R0.fights++;
    var foes = p.list.map(function (kind, i) { var u = B.makeFoe({ id: 'roam' + R0.fights + '-' + i + '-' + kind, kind: kind }); u.anim = 'idle'; u.animT = B.t; u.reaction = 1; u.conds = u.conds || {}; if (set && set.swims) u.swims = true; return u; });
    // where: the party's sight decides it (above); a set fight (an ooze's own square) is where its square is
    var reach = R.flood(t, [t.x, t.y], 40), sight = R.sight(B), lurk = !(set && set.at) && foes.some(function (u) { return R.LURK[u.kind]; }), spot = null, how = '';
    var cand = Object.keys(reach).map(function (k) { var a = k.split(','); return [+a[0], +a[1], reach[k]]; }).filter(function (q) { return !(q[0] === t.x && q[1] === t.y) && G.canStand(foes[0], q[0], q[1], { ghost: true }); });
    var ftOf = function (q) { return G.dist(t, { x: q[0], y: q[1], size: 1 }); };
    if (set && set.at) {
      spot = set.at; how = set.how || 'its own square';
      // (a swimmer in its pool: the pool's squares count as its own -- the Settling's jelly, js/wet.js)
      cand = cand.concat([[spot[0], spot[1], 0]]);
      if (set.swims) for (var yy = spot[1] - 3; yy <= spot[1] + 3; yy++) for (var xx = spot[0] - 3; xx <= spot[0] + 3; xx++) { var sq0 = G.map.at(xx, yy); if (sq0 && sq0.deep) cand.push([xx, yy, 0]); }
    } else if (lurk) {
      // close, ahead of the token where it can be, in hiding (10 to 20 ft)
      var near = cand.filter(function (q) { var f = ftOf(q); return f >= 10 && f <= 20; });
      var ahead = near.filter(function (q) { return (q[0] - t.x) * R0.fw[0] + (q[1] - t.y) * R0.fw[1] > 0; });
      var pool = ahead.length ? ahead : near; spot = pool.length ? pool[D.rint(pool.length)] : null; how = 'lying in wait';
    } else {
      // the edge of what the party sees, and a walk to them from there no more than half again the straight line -- kept between R.GAP's 30 and 60 ft (RULED 11-05, Griz:
      // "set these for between 6 and 12 squares away from each other"; "3 - default 6-12, list reasoned exceptions"): the farthest seen square inside that band; a party that
      // sees less than 30 ft has them come out of the dark from 30 ft or just past it (heard, not seen); a floor with no square 30 ft off, its farthest (the floor's own room)
      var walkOK = function (q) { return q[2] * 5 <= ftOf(q) * 1.5 + 10; }, band = cand.filter(function (q) { var f = ftOf(q); return f >= R.GAP[0] && f <= R.GAP[1] && walkOK(q); });
      var seen = band.filter(function (q) { return sight.v[q[1] * sight.w + q[0]] > 0; });
      var far = 0; seen.forEach(function (q) { far = Math.max(far, ftOf(q)); });
      var ring = seen.filter(function (q) { return ftOf(q) >= far - 5; });
      spot = ring.length ? ring[D.rint(ring.length)] : null; how = 'at the edge of sight';
      if (!spot && band.length) { var lo = Math.min.apply(null, band.map(ftOf)), dark = band.filter(function (q) { return ftOf(q) <= lo + 5; }); spot = dark[D.rint(dark.length)]; how = 'out of the dark'; }
      if (!spot) { var top = 0, wk = cand.filter(walkOK); wk.forEach(function (q) { top = Math.max(top, ftOf(q)); }); var edge = wk.filter(function (q) { return ftOf(q) >= top - 5; }); spot = edge.length ? edge[D.rint(edge.length)] : null; how = 'as far off as the floor allows'; }
    }
    if (!spot) { B.card(['{g}(no square for them: the encounter passes){/}'], 160); return; }
    // the group round the spot, on squares the token could walk to (or a swimmer's pool), clear of each other and of anyone on the floor (a big one's whole footing)
    var taken = {}; B.units.forEach(function (w) { G.foot(w).forEach(function (q) { taken[q[0] + ',' + q[1]] = 1; }); });
    var placed = [];
    foes.forEach(function (u) {
      var n = u.size || 1, best = null, bd = Infinity;
      cand.concat([[spot[0], spot[1], 0]]).forEach(function (q) {
        var d = Math.hypot(q[0] - spot[0], q[1] - spot[1]); if (d >= bd || d > 4) return;
        for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) if (taken[(q[0] + i) + ',' + (q[1] + j)]) return;
        if (!G.canStand(u, q[0], q[1], { ghost: true })) return;
        bd = d + D.rand() * 0.01; best = q;
      });
      if (!best) return;
      for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) taken[(best[0] + i) + ',' + (best[1] + j)] = 1;
      u.x = best[0]; u.y = best[1]; u.facing = D.spr.facingFor(t.x - u.x, t.y - u.y);
      if (lurk && R.LURK[u.kind]) { u.conds.hidden = true; u.hidden0 = true; }
      // wings (the fight's `fliers`: js/flight-ai.js marks only those it began with); a darkmantle lies in wait up on the ceiling -- SRD 5.1: "indistinguishable from a cave formation
      // such as a stalactite" while it keeps still -- and drops from there
      var fd0 = D.FOES[u.kind]; if (fd0 && fd0.fly) { u.flies = true; u.speed = Math.max(u.speed || 0, fd0.fly); }
      if (lurk && R.CEILING[u.kind] && u.flies) u.fz = G.flyTop(u);
      placed.push(u);
    });
    if (!placed.length) { B.card(['{g}(no square for them: the encounter passes){/}'], 160); return; }
    if (set && set.place) set.place(B, placed); // (a set fight's own squares for its foes, before anything is drawn: Web Gulch's lad and lair, js/gulch.js -- 11-20, his walk, "looks like the spiders spawned closed and then moved to official positions (teleport)")
    var distFt = Math.min.apply(null, placed.map(function (u) { return G.dist(t, u); }));
    placed.forEach(function (u) { B.units.push(u); });
    G.setup(G.map, B.units);
    var ms = Math.round((window.performance || Date).now() - t0);
    var who = R.whoOf(B, placed);
    var sees = sight.lightBy ? sight.lightBy + ' ' + sight.lightFt + ' ft' : 'no light';
    if (sight.dv) sees += ', ' + sight.dvBy + '\'s darkvision ' + sight.dv + ' ft';
    var grp = { foes: placed, why: why, mode: 'approach', motivated: R.hunts(p.grp, placed), rolled: false, stall: 0, t: B.t, seenAt: distFt, flag: set && set.flag, trig: set && set.trig, onSpill: set && set.onSpill, zone: set ? null : R.zoneAt(B, t.x, t.y) || 'warrens_d', music: (set && set.music) || undefined }; // (zone: the tally's, as the 8-bit's EV.encounter sends it) // (music: a set fight's own tune, R.fightTune -- the gulch's lad and lair, the story battles' songs of 11-25, odds-1125)
    R0.last = { why: why, who: who, kinds: placed.map(function (u) { return u.kind; }), spot: spot, distFt: distFt, how: how, sightFar: sight.far, lightFt: sight.lightFt, dv: sight.dv, lurk: lurk, motivated: grp.motivated, ms: ms, at: [t.x, t.y] };
    R0.log.push(R0.last); R0.sightV = sight.v; // (the map's picture of what they saw: R.paintMap)
    D.sfx('encounter');
    B.focus({ x: Math.round((t.x + spot[0]) / 2), y: Math.round((t.y + spot[1]) / 2), size: 1 }); // (between them: the party and what is coming, not the dark it comes out of)
    // lying in wait, or a square of its own (an ooze where it lies -- RULED 10-13, Griz: "the ooze fights should just trigger"): the fight is now.
    // Walking in: the approach (RULED 10-13: "1 yes"), the fight where they meet
    if (lurk || (set && set.at)) {
      B.card(['{r}' + (set && set.at && set.line ? set.line : 'ENCOUNTER: ' + who + ', ' + how + ' -- ' + distFt + ' ft off.') + '{/}'], 300);
      yield 40;
      yield* R.engage(B, grp, lurk, why);
      return;
    }
    R0.groups.push(grp);
    B.card(['{r}ENCOUNTER{/}: ' + who + ', ' + how + ' -- ' + distFt + ' ft off, and coming' + (grp.motivated ? ' (hunting)' : '') + '.', '{g}The party sees ' + sight.far + ' ft from here (' + sees + ').{/}', '{g}F: the fight now, at this range. Or walk: out of their sight, they may lose you.{/}'], 480);
    yield 30;
  };
  R.whoOf = function (B, list) {
    var names = {}; list.forEach(function (u) { var nm = B.shortName(u); names[nm] = (names[nm] || 0) + 1; });
    return Object.keys(names).map(function (k) { return (names[k] > 1 ? names[k] + ' ' : 'a ') + k + (names[k] > 1 ? 's' : ''); }).join(' and ');
  };
  // motivated (RULED 10-13, Griz: "motivation is a flag"): an encounter group's `hunts` (content/encounters.json, the build's), or &hunt=all for the test.
  // A motivated group comes after the party at once when it gets away; one that is not stalls a round first
  R.hunts = function (g, foes) { return !!(g && g.hunts) || /[?&]hunt=all\b/.test(R.q || ''); };
  R.tracking = function (R0) { return R0.groups.filter(function (g) { return g.mode === 'approach' || g.mode === 'pursue'; }); };
  R.live = function (B, g) { return g.foes.filter(function (u) { return !u.dead && u.hp > 0 && B.units.indexOf(u) >= 0; }); };

  // the fight where they meet: the token's party out onto its formation, the whole floor the fight's (RULED 10-13: "no box"), initiative
  R.engage = function* (B, grp, lurk, why) {
    var R0 = B.roam, t = R0.token, L0 = R0.last || {};
    R0.groups = R0.groups.filter(function (g) { return g !== grp; });
    var foes = R.live(B, grp);
    if (!foes.length) return;
    foes.forEach(function (u) { u.facing = D.spr.facingFor(t.x - u.x, t.y - u.y); u.anim = 'idle'; u.animT = B.t; });
    L0.contactFt = Math.min.apply(null, foes.map(function (u) { return G.dist(t, u); })); L0.started = why;
    // any other group on the floor that sees the party joins in; the rest wait where they are, out of this fight (not dealt in)
    R0.groups.slice().forEach(function (g) {
      var lv = R.live(B, g);
      if (lv.some(function (u) { return G.losPoint(u.x, u.y, t.x, t.y) && L.seesBy(B, u, t).ok; })) { foes = foes.concat(lv); R0.groups = R0.groups.filter(function (x) { return x !== g; }); }
    });
    B.units.forEach(function (u) { if (u.side === 'foe' && foes.indexOf(u) < 0) u.roamAside = true; });
    // the spill: the token's party out onto their formation, as near as the floor allows
    L0.spill = R.spill(B, {});
    if (grp && grp.onSpill) grp.onSpill(B); // (a set fight's own seating after the spill: the cradle's milker -- R.cradle)
    if (grp && grp.afterSpill) yield* grp.afterSpill(B); // (a set fight's word said with the party out on the field, before initiative: Lymen's "By Kalindel" in the inn's yard -- js/inn.js In.yardFight, 11-18)
    B.exits = [];
    B.card(['{r}THE FIGHT{/}: ' + L0.contactFt + ' ft between them' + (why === 'yours' ? ' -- yours to open' : '') + '.', G.map.def.exitsOnly && !B.ownExits ? ((G.map.def.fightDoorsFor ? G.map.def.fightDoorsFor(t) : G.map.def.fightDoors || G.map.def.doors || []).length ? R.EXITSONLY_LINE : R.EXITSNONE_LINE) : '{g}A way out: the stairs, or a square a full move clear of every one of them (the pale squares on your turn). One of you out takes the party with them.{/}'], 420);
    yield 50;
    R0.members.forEach(function (u) { if (u.wings) u.flies = true; }); // (the ring's wings, spread for the fight)
    // the play record (js/record.js): in the house a fight on the floor's own squares is kept with the others, as a field's is (10-31, Griz: "fights on at least the
    // wet, gulch, cloaker recording with the other fight records") -- the Wet's random fights, a crawler loose at its cradle; closed below, and the walk after it not kept
    if (R.house() && D.rec && !B.rec) {
      var nmR = {}; foes.forEach(function (u) { var k = u.name || u.id; nmR[k] = (nmR[k] || 0) + 1; });
      D.rec.start(B, { fight: 'roam', name: R.def.name + ': ' + Object.keys(nmR).map(function (k) { return k + (nmR[k] > 1 ? ' x' + nmR[k] : ''); }).join(', '), level: ((R0.members[0] || {}).src || {}).lvl, simple: false });
    }
    R.fightTune(grp); // (the fight's music: R.fightTune, 11-24)
    // (ONE OUT TAKES THE PARTY, SAID SO, 11-24 -- the lanes desk's A14, RULED: a floor's fight ends 'escaped' for all of them when one gets out (R.fight), but on a story's fight the
    // LEAVE THE FIGHT card said only the one went -- js/battle.js takesParty is false for a story unless the fight says oneLeavesAll; so it says it for the floor's fight)
    var F1 = B.fight, ol0 = F1 ? F1.oneLeavesAll : undefined, o; if (F1) F1.oneLeavesAll = true;
    try { o = yield* R.fight(B, foes, lurk); } finally { if (F1) { if (ol0 === undefined) delete F1.oneLeavesAll; else F1.oneLeavesAll = ol0; } }
    // THE RECORD AFTER THE PAY (11-24, the 11-22 desk's item 3, his "good" to "roam fights across the board (wet/gulch)?": all 42 roam wins since 11-08 kept no Victory or XP
    // line -- the record closed here, before R.after paid): open through the gather's pay and closed as its VICTORY panel goes up (the pay's lines then in its log), or, with
    // nothing paid, when the gather is done; the walk after it still not kept. R.after is stepped here, its yields and answers passed through as yield* would
    var recO = o || 'ended', closeRec = function () { if (B.rec && D.rec) { try { D.rec.finish(B, recO); } catch (eR) { /* (the record must never stop the way back) */ } B.rec = null; } };
    var aftG = R.after(B, o, grp, foes), aftS, aftV;
    while (!(aftS = aftG.next(aftV)).done) { if (aftS.value && aftS.value.victory) closeRec(); aftV = yield aftS.value; }
    closeRec();
  };
  // the ways out for one of ours as its turn comes (RULED 10-13, the box cut: "no box"): the floor's own doors, and the squares a full move clear of every foe in
  // the fight -- farther by walking than its reach and its move -- that this one could reach this turn (its move and a dash). A way out is LEAVE THE FIGHT's
  // (battle.js exits): its opportunity attacks, and "your allies refuse" while one of the four lies down or bound (battle.js heldBack)
  R.EXITSONLY_LINE = '{g}A way out: only off the grounds, back to the world map -- the edge of the map, when one of you can reach it this turn (the pale squares). One of you out takes the party with them.{/}'; // (an `exitsOnly` floor's words: the inn's, 11-21 -- the seat's draft)
  R.EXITSNONE_LINE = '{g}No way out: a fight inside the house is fought to its end.{/}'; // (11-21, Griz: "no escape from the inside fights is fine" -- the seat's draft)
  R.setExits = function (B, u) {
    var foes = B.units.filter(function (f) { return f.side === 'foe' && !f.dead && f.hp > 0 && !f.roamAside && !f.left; });
    var walk = function (from, probe, maxD, solidFoes) {
      var key = function (x, y) { return x + ',' + y; }, d = {}, q = [from]; d[key(from[0], from[1])] = 0;
      var ok = function (x, y) { var s = G.map.at(x, y); if (!s || !s.walk) return false; if (solidFoes) { var o = G.occupant(x, y, probe); if (o && o.side === 'foe' && !o.dead) return false; } return true; };
      while (q.length) {
        var c = q.shift(), dc = d[key(c[0], c[1])]; if (dc >= maxD) continue;
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
          var nx = c[0] + dx, ny = c[1] + dy, k = key(nx, ny); if ((!dx && !dy) || d[k] != null || !ok(nx, ny)) continue;
          if (dx && dy && (!ok(c[0] + dx, c[1]) || !ok(c[0], c[1] + dy))) continue;
          d[k] = dc + 1; q.push([nx, ny]);
        }
      }
      return d;
    };
    var fd = foes.map(function (f) { return { f: f, need: Math.ceil(((f.reach || 5) + Math.max(f.speed || 30, f.fly || 0)) / 5), d: walk([f.x, f.y], f, 60, false) }; });
    var mine = walk([u.x, u.y], u, Math.floor(2 * (u.speed || 30) / 5), true), clear = [];
    Object.keys(mine).forEach(function (k) {
      if (fd.every(function (e) { var dd = e.d[k]; return dd == null || dd > e.need; })) { var a = k.split(','); clear.push([+a[0], +a[1]]); }
    });
    // (RULED 10-13, Griz: "edge toward the actual exits for out-of-range exits"): the floor's own exits when this one can reach them this turn; else the clear squares
    // nearest them by walking -- the edge of the clear ground on the way to the stairs. A floor with no way to its exits keeps every clear square
    // (A FLOOR'S EXITS ONLY, 11-21, Griz on the inn: "For inn fights, including the lake - the party should have to leave the inn by it's exits to run away from the fight,
    // since ending the fight in the yard probably throws the story all out of whack", and "make sure the - 'story fight exit' for the inn requires exiting the inn back to the
    // world map": a floor with `exitsOnly` lights only its fight doors -- `fightDoors`, else its doors -- that this one can reach this turn; no clear square; none when none is)
    var xo = !!G.map.def.exitsOnly;
    var doors = (xo && (G.map.def.fightDoorsFor ? G.map.def.fightDoorsFor(u) : G.map.def.fightDoors)) || G.map.def.doors || [], dd0 = {}, dq = []; // (fightDoorsFor(u): by where this one stands -- the inn's, none from inside a house)
    if (xo) { B.exits = doors.filter(function (q) { return mine[q[0] + ',' + q[1]] != null; }).map(function (q) { return q.slice(); }); return; }
    doors.forEach(function (q) { dd0[q[0] + ',' + q[1]] = 0; dq.push(q); });
    while (dq.length) { var c0 = dq.shift(), v0 = dd0[c0[0] + ',' + c0[1]]; for (var yy = -1; yy <= 1; yy++) for (var xx = -1; xx <= 1; xx++) { var kx = (c0[0] + xx) + ',' + (c0[1] + yy), s0 = G.map.at(c0[0] + xx, c0[1] + yy); if ((!xx && !yy) || dd0[kx] != null || !s0 || !s0.walk) continue; dd0[kx] = v0 + 1; dq.push([c0[0] + xx, c0[1] + yy]); } }
    var inReach = doors.filter(function (q) { return mine[q[0] + ',' + q[1]] != null; }), ex;
    if (inReach.length) ex = inReach.map(function (q) { return q.slice(); });
    else {
      var withD = clear.filter(function (q) { return dd0[q[0] + ',' + q[1]] != null; });
      var lo = Math.min.apply(null, withD.map(function (q) { return dd0[q[0] + ',' + q[1]]; }));
      ex = withD.length ? withD.filter(function (q) { return dd0[q[0] + ',' + q[1]] <= lo + 2; }) : clear; // (a short stretch of that edge, not one square: seen in the pane, 10-13)
    }
    B.exits = ex;
  };

  // the approach, the pursuit, the lost -- each time the script looks (a frame, or a step's eight). A group coming walks at its speed (the token's walking pace
  // for 30 ft); coming in (the approach) the fight starts when one is within its own reach and a move of the token, after a fight it got away from (the
  // pursuit) when one is within 2 squares (RULED 10-13, Griz: "within 2 squares - the 8 square donut around the token"); one that was not motivated holds while
  // the token takes 6 steps first ("let the player move 6 from the unmotivated ones"). Out of all their sight, the party's Stealth as a group against their best
  // passive Perception, once a break: lost, they stay where they are -- on the floor till the party leaves it and comes back ("loses them is fine but they'll
  // have to exit and come back to make the random encounter vanish") -- and come on again if they see the party
  R.tickGroups = function (B) {
    var R0 = B.roam, t = R0.token, hit = null;
    R0.groups.slice().forEach(function (g) {
      // (a look spends a step's frames at most: while a card, a prompt or the menu holds the script, the floor holds too -- 10-14, his "fight now teleports staling opponents to
      // you": the encounter's card held the script 30 frames, the first look after spent them all at once, and the group jumped three squares as F opened the fight)
      var dt = Math.min(B.t - g.t, STEP); g.t = B.t;
      var live = R.live(B, g);
      if (!live.length) { R0.groups = R0.groups.filter(function (x) { return x !== g; }); return; }
      var seen = live.some(function (u) { return G.losPoint(u.x, u.y, t.x, t.y) && L.seesBy(B, u, t).ok; });
      if (g.mode === 'lost') { if (seen) { g.mode = 'approach'; g.rolled = false; B.card(['{r}' + R.whoOf(B, live) + '{/}: they have seen you again.'], 260); D.sfx('encounter'); } return; }
      // (the hold is a round's time -- 6 of the token's steps, a step's 8 frames each, walked or stood: a party standing still is still come for)
      if (g.stall > 0 && dt > 0) { g.stall = Math.max(0, g.stall - dt / STEP); dt = 0; }
      if (dt > 0 && !(g.stall > 0)) live.forEach(function (u) {
        var sp = Math.max(u.speed || 30, (u.fly || 0)), x0 = u.x, y0 = u.y;
        u.racc = (u.racc || 0) + dt * (sp / 30) / STEP;
        while (u.racc >= 1) {
          u.racc -= 1;
          var path = R.pathToward(u, t), nx = path && path[0];
          if (!nx || (nx[0] === t.x && nx[1] === t.y) || !G.canStand(u, nx[0], nx[1])) { u.racc = 0; break; }
          u.tween = { fx: x0, fy: y0, fz: 0, t: 0, dur: STEP, mode: null }; u.facing = D.spr.facingFor(nx[0] - u.x, nx[1] - u.y); // (from where this look found it: a fast one's two squares slide, not jump)
          if (u.anim !== 'walk') { u.anim = 'walk'; u.animT = B.t; }
          u.x = nx[0]; u.y = nx[1];
        }
      });
      if (!hit && !(g.stall > 0) && live.some(function (u) { return g.mode === 'pursue' ? G.dist(u, t) <= 10 : G.dist(u, t) <= R.startFt(u); })) { hit = g; return; } // (R.GAP: 30 to 60 ft, 11-05)
      if (seen) { g.rolled = false; return; }
      if (g.rolled) return;
      g.rolled = true;
      var pp = Math.max.apply(null, live.map(function (u) { return u.perception || 10; })), ok = 0, lines = [], up = R0.members.filter(function (u) { return u.hp > 0; });
      up.forEach(function (u) { var r = D.d(20) + (u.stealth || 0); if (r >= pp) ok++; lines.push(u.name + ' ' + r); });
      var got = ok * 2 >= up.length;
      B.card(['{y}OUT OF THEIR SIGHT{/}: the party\'s Stealth against their passive Perception ' + pp + ' (' + lines.join(', ') + ')', got ? '{n}They lose you -- but they are still down here.{/}' : '{o}They heard you: still coming.{/}'], 360);
      if (got) { g.mode = 'lost'; live.forEach(function (u) { u.anim = 'idle'; u.animT = B.t; }); }
    });
    return hit;
  };
  // the way toward the token for one of them: to its square, or -- a big one whose body will not fit there (the crawler's 2 x 2 by a wall) -- to the nearest
  // square round it that it does fit (the test's bench found the crawler standing still after the party got away)
  R.pathToward = function (u, t) {
    var p = D.Battle.route(u, [t.x, t.y], false); if (p) return p;
    for (var r = 1; r <= 3; r++) for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || !G.canStand(u, t.x + dx, t.y + dy, { ghost: true })) continue;
      p = D.Battle.route(u, [t.x + dx, t.y + dy], false); if (p) return p;
    }
    return null;
  };
  R.dropGroups = function (B) { // (a pulled-in fight takes the party off this floor: the groups on it go with the floor -- the test has no way back but this)
    var R0 = B.roam, all = []; R0.groups.forEach(function (g) { all = all.concat(g.foes); });
    B.units = B.units.filter(function (u) { return all.indexOf(u) < 0; }); G.setup(G.map, B.units); B.cache = null; R0.groups = [];
  };

  // the spill: each of the rest from the token onto its formation slot, or the nearest square the token can walk to (not through a wall,
  // not where anyone stands); the fallen are laid on theirs. Returns where each went, and how far off its slot
  R.spill = function (B, taken) {
    var R0 = B.roam, t = R0.token, reach = R.flood(t, [t.x, t.y], 8), out = [];
    taken = Object.assign({}, taken);
    B.units.forEach(function (w) { G.foot(w).forEach(function (q) { taken[q[0] + ',' + q[1]] = 1; }); });
    R0.rest.forEach(function (u) {
      var sl = R.slot(R0, u), best = null, bd = Infinity;
      Object.keys(reach).forEach(function (k) {
        if (taken[k]) return; var a = k.split(','), x = +a[0], y = +a[1];
        if (!G.canStand(u, x, y, { ghost: true })) return;
        var d = Math.max(Math.abs(x - sl[0]), Math.abs(y - sl[1])) + reach[k] * 0.01;
        if (d < bd) { bd = d; best = [x, y]; }
      });
      if (!best) best = [t.x, t.y];
      taken[best[0] + ',' + best[1]] = 1;
      u.tween = { fx: t.x, fy: t.y, fz: 0, t: 0, dur: 10, mode: null };
      u.x = best[0]; u.y = best[1]; u.facing = t.facing; u.anim = u.hp > 0 ? 'idle' : u.anim; u.animT = B.t;
      if (B.units.indexOf(u) < 0) B.units.push(u);
      FX.sparkle(u, 'glow', 8);
      out.push({ id: u.id, slot: sl, at: best, off: Math.max(Math.abs(best[0] - sl[0]), Math.abs(best[1] - sl[1])) });
    });
    R.famPlace(B); // (the familiar out with its wizard)
    G.setup(G.map, B.units); B.cache = null;
    return out;
  };

  // one fight on the floor: initiative (those set aside sit it out), the rounds (js/waves.js fight, the Game Show's, is this loop); the ways out set for each of
  // ours as its turn comes; one of ours out and the fight is over for all of them (RULED 10-13, Griz: "yeah, we have a 'party refuses' line in the build somewhere");
  // won when this fight's foes are down (another group waiting on the floor holds nothing open)
  // THE CAMERA AT INITIATIVE (11-05, the iso roam combat lane's item 2, his "why not zoom in on active iso roam when initiative to do that fight"; the desk's "yes to item 6"):
  // as the fight on the floor's own squares rolls its initiative, the deepest of the zoom's own steps (js/ui.js UI.zooms) that holds every one in it -- the view less the
  // turn strip above and the bar below -- and the view on their middle; never further out than the floor was (a fight too wide for any step keeps the floor's zoom). The
  // floor's zoom comes back at the gather (R.after), as a pulled-in fight's does (R.pullIn0). A town's floor keeps its one scale (js/ui.js UI.setZoom's rule)
  R.fightCam = function (B, us) {
    var R0 = B.roam, iso = D.iso; if (!R0 || !us || !us.length || !D.ui || !D.ui.zooms || (R.def && R.def.town && !R.def.iso)) return null;
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    us.forEach(function (u) { var s = u.size || 1, c = iso.center(u.x + (s - 1) / 2, u.y + (s - 1) / 2, G.gzAt ? G.gzAt(u, u.x, u.y) : 0); x0 = Math.min(x0, c.x - 22 * s); x1 = Math.max(x1, c.x + 22 * s); y0 = Math.min(y0, c.y - 50 * s); y1 = Math.max(y1, c.y + 10 * s); });
    var top = 22, bot = 74, vw = D.W - 24, vh = D.H - top - bot, z0 = iso.zoom, best = z0;
    D.ui.zooms().forEach(function (z) { if (z > best + 1e-9 && (x1 - x0) * z <= vw && (y1 - y0) * z <= vh) best = z; });
    if (R0.zoomFight0 == null) R0.zoomFight0 = z0;
    iso.zoom = best;
    iso.cam.x = Math.round((x0 + x1) / 2); iso.cam.y = Math.round((y0 + y1) / 2 + ((bot - top) / 2) / best); // (the box's middle on the middle of the view between the strip and the bar)
    if (D.ui.clampCam) D.ui.clampCam();
    return R0.camFight = { from: z0, to: best, box: [x0, y0, x1, y1] };
  };
  R.fight = function* (B, foes, lurk) {
    var R0 = B.roam; R0.mode = 'fight'; B.cine = false;
    B.round = 0; B.active = null; B.mpHiveDone = {};
    var rolls = B.units.filter(function (u) { return !u.familiar && !u.object && !u.look && !u.dead && !u.roamAside; });
    rolls.forEach(function (u) { var d = D.d(20); if (u.initAdv) d = Math.max(d, D.d(20)); u.initRoll = d + (u.init || 0); });
    B.order = rolls.sort(function (a, b) { return b.initRoll - a.initRoll || ((b.abil && b.abil.dex) || 10) - ((a.abil && a.abil.dex) || 10); });
    B.card(['{y}INITIATIVE{/}  ' + B.order.map(function (u) { return B.shortName(u) + ' ' + u.initRoll; }).join(' · ')], 360);
    R.fightCam(B, B.order); // (the camera in on the fight: R.fightCam, 11-05)
    yield 50;
    // SURPRISE (SRD 5.1; RULED 11-10, "we should have 'real' surprise"): the grid's own roll, battle.js Battle.surpriseRoll -- a lurker lying in wait, or one of ours who
    // hid on the floor, each hider's Stealth against each passive Perception on the other side. Till 11-10 only a lurker's group, one roll at the best Stealth
    if (B.surpriseRoll) yield* B.surpriseRoll(B.units.filter(function (u) { return !u.roamAside; }));
    var ours = function () { return foes.filter(function (u) { return !u.dead && u.hp > 0 && !u.left && !u.fled && !u.summon && !u.dominated && !(u.conds.stoning && u.conds.stoning.done); }); };
    while (true) {
      B.round++;
      if (B.rec && D.rec && D.rec.checkpoint) D.rec.checkpoint(B); // (kept as far as it has gone, each round, as battle.js does its own: 10-31)
      if (B.reserve && B.reserve.length && B.round >= (B.joinRound || 2) && B.joinReserve) yield* B.joinReserve(B.joinFrom); // (the rest of the party come out to one who went alone: the inn's yard, js/inn.js In.yardFight's solo -- 11-18)
      if (B.round > 40) { foes.forEach(function (u) { if (!u.dead) { u.left = true; u.dead = true; } }); B.card(['{g}The rest of them slink back into the dark.{/}'], 300); yield 40; return 'won'; }
      for (var i = 0; i < B.order.length; i++) {
        var u = B.order[i];
        if (u.dead || u.away) continue;
        B.active = u;
        if (u.side === 'party') R.setExits(B, u);
        if (u.side === 'party' && !u.guest && !u.ally) yield* B.heroTurn(u);
        else { var fromR = null; if (B.rec && D.rec && D.rec.aiTurn) { try { D.rec.aiTurn(B, u); fromR = D.rec.foeFrom ? D.rec.foeFrom(B, u) : null; } catch (eR) { /* (the record must never stop a turn) */ } } yield* D.ai.turn(B, u); if (fromR) { try { D.rec.foeWalked(B, u, fromR); } catch (eR2) { /* (as above) */ } } } // (the grid's record hooks on a floor's fight too, as battle.js's round loop: a guest's or a lent ally's turn a header -- RULED 12-03, the audit's 6 -- and a foe's walk a line, which a floor's fight never wrote)
        B.active = null;
        if (B.readyArmed && B.readyArmed()) yield* B.readyAfter({ turnOf: u });
        if (D.familiar && !u.familiar) yield* D.familiar.after(B, u);
        B.sweep();
        // one the fight itself made -- a split half (the jelly's, the pudding's), a foe's summoning -- is of this fight (10-14, his play: "new enemies are created (split ooze thing
        // in pane)": the split half was in the order but not in the fight's foes, so the fight was won with it standing, and it stood on the floor after in no group)
        B.units.forEach(function (w) { if (w.side === 'foe' && !w.roamAside && !w.dead && foes.indexOf(w) < 0) { w.roamBorn = true; foes.push(w); } });
        if (R0.members.some(function (m) { return m.left; })) return 'escaped';
        if (!ours().length && !B.units.some(function (w) { return w.side === 'foe' && w.regenDown && !w.dead && !w.roamAside; })) return B.fight && B.fight.fledEnds && foes.some(function (w) { return w.fled && w.hp > 0; }) ? 'fled' : 'won'; // (none standing and one away on a fledEnds fight -- the yard: 'fled', the chase after the one; js/battle.js over, 11-06)
        var o = B.over();
        if (o && o !== 'won') return o;
        i = B.order.indexOf(u);
      }
    }
  };
  // and after: the dead off the floor; got away, the ones still standing stay on it and come after the party (the pursuit); won, the four walk into the first of
  // them still standing (the fallen carried in) -- got away, all four are taken into the token at once, one square past where the one who got out left
  R.after = function* (B, o, grp, foes) {
    var R0 = B.roam, g2 = null;
    B.order = []; B.active = null; B.cine = true; B.req = null; B.exits = [];
    R0.lastOutcome = o;
    if (R0.zoomFight0 != null) { D.iso.zoom = R0.zoomFight0; R0.zoomFight0 = null; } // (the floor's own zoom back at the gather: R.fightCam)
    if (o === 'lost') {
      R0.mode = 'over'; D.sfx('error');
      if (R.emb) { yield* R.leaveFloor(B, 'lose', null); return; } // (inside the 8-bit: its game over)
      B.card(['{r}The party has fallen in the Wet.{/}  R to walk it again.'], 100000);
      return;
    }
    var outBy = R0.members.filter(function (u) { return u.left; })[0]; (R0.last = R0.last || {}).outBy = outBy ? outBy.name : null; // (who got out, by name, for a floor's own script after the fight: js/secondact.js A.supperFight, 11-12)
    var fell = R.fallen(B, foes, grp && grp.zone); // (XP banked and the tally kept at the fall, won or got away: paid at the gather below)
    var took = R.takeUpLights(B);
    var still = (foes || []).filter(function (u) { return !u.dead && u.hp > 0 && !u.left && !u.summon; }); // (a foe's summoning goes with the fight)
    B.units = B.units.filter(function (u) { return u.side === 'party' ? !u.summon && !u.object : !u.dead && u.hp > 0 && !(u.summon && foes && foes.indexOf(u) >= 0); });
    B.units.forEach(function (u) { delete u.roamAside; });
    if (o === 'yielded' && D.Battle.sitYielded) D.Battle.sitYielded(B); // (the one who gave up sits on its Sit row as the floor's fight ends: Gennet on the path and at the poison dinner, Doran at the dinner -- js/battle.js Battle.sitYielded, 11-05, Griz: "Yes, sit them")
    // the fight's own state off the four as it ends (the 8-bit's finish: "clear battle-only state" -- 10-14, his "handoff issues between fight and out of fight"): a spell held
    // ends, and of the conditions only what lasts stays (R.lasting: Mage Armor, the day's Darkvision, a Continual Flame, Aid) -- prone, poisoned, blessed and the rest do not walk on
    R0.members.forEach(function (u) { if (u.conc && D.magic && D.magic.endConc) D.magic.endConc(B, u, 'the fight is over'); });
    var kept = B.reserve && B.reserve.length ? B.reserve.slice() : []; B.reserve = []; // (a reserve the fight ended before it came out: still in the token, gathered where the token stands -- 11-18)
    kept.forEach(function (u) { var t0 = R0.token; if (t0) { u.x = t0.x; u.y = t0.y; } u.tween = null; });
    R0.members.forEach(function (u) { if (u.left) { u.left = false; u.dead = false; } u.conds = R.lasting(u.conds); u.turn = null; delete u.ready; if (B.units.indexOf(u) < 0) B.units.push(u); }); // (delete u.ready: a Ready held when the fight ends goes with it -- 11-24, the 11-22 desk's find 4, his "ettercap fight - pre-initiative lymen still ready")
    R0.members.forEach(function (u) { u.wings = R.ringWings(u) || !!u.flies; u.flies = false; u.fz = 0; if (u.tween) u.tween.fz = 0; }); // (down out of the air as the fight ends: the floor is walked)
    G.setup(G.map, B.units); B.cache = null;
    var up = R.standing(R0), lead = up[0];
    if (!lead) { R0.mode = 'over'; return; }
    // the light on the floor taken up, seen going into the hand that takes it, before the party gathers -- won or got away (R.liftLight)
    var lifts = (R0.tookLights || []).filter(function (t) { return t.to; });
    if (lifts.length) { lifts.forEach(function (t) { R.liftLight(B, t.l, t.to); }); D.sfx('confirm'); for (var lw = 0; lw < R.LIFT + 4; lw++) yield 1; lifts.forEach(function (t) { FX.sparkle(t.to, 'glow', 8); }); }
    if (o === 'escaped' && outBy) {
      // one square past where the one who got out left: of the squares beside it, the one farthest by walking from the foes still up
      var fdist = function (x, y) { var best = Infinity; still.forEach(function (f) { var p = D.Battle.route(f, [x, y], false); best = Math.min(best, p ? p.length : 99); }); return best; };
      // (and not a trigger square, where one beside it is not: away is away -- 10-14, his play: "did a party escape with viv, then snapped back into fight coz ly was on trigger square")
      var outAt = [outBy.x, outBy.y]; // (where the one who left stood, before the lead is put a square past it -- the lead may be that one: 11-21, the inn's exits' bench, where the stair's test below read the moved square)
      var meet = [outBy.x, outBy.y], md = (still.length ? fdist(outBy.x, outBy.y) : 0) - (R.trapAt(B, outBy.x, outBy.y) ? 1000 : 0);
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
        var nx = outBy.x + dx, ny = outBy.y + dy, s = G.map.at(nx, ny); if ((!dx && !dy) || !s || !s.walk || G.occupant(nx, ny)) continue;
        var d = (still.length ? fdist(nx, ny) : 0) - (R.trapAt(B, nx, ny) ? 1000 : 0); if (d > md) { md = d; meet = [nx, ny]; }
      }
      R0.members.forEach(function (u) { if (u !== lead) FX.sparkle(u, 'glow', 10); });
      lead.x = meet[0]; lead.y = meet[1]; lead.tween = null;
      // out by the floor's own stairs: off this floor -- the 8-bit takes the party on, and down again its groups are gone ("they'll have to exit and come back to make
      // the random encounter vanish"); the test keeps the party here, on the stair, with the floor's groups cleared
      var byStair = (G.map.def.doors || []).some(function (d) { return d[0] === outAt[0] && d[1] === outAt[1]; });
      if (byStair) {
        lead.x = outAt[0]; lead.y = outAt[1];
        B.units = B.units.filter(function (u) { return still.indexOf(u) < 0; }); R.dropGroups(B);
        // (an `exitsOnly` floor, 11-21 -- the inn's: off the grounds is off the floor, back to the world map. The fight's caller says its own story first -- before 11-21 the
        // house's R.leaveFloor took the party out here, ahead of it, and the night's state was never set -- then the floor's walk takes the party out by the side it left
        // (R.script, R.fightOutGo: js/mines.js, the edge's RETURN without its ask))
        if (!G.map.def.exitsOnly && R.emb) { yield* R.leaveFloor(B, 'out', outAt.slice()); return; }
        if (G.map.def.exitsOnly) { R0.fightOut = { at: outAt.slice(), by: outBy.name }; B.card(['{y}Away{/}: ' + outBy.name + ' gets off the grounds, and the party with them.'], 300); still = []; }
        else B.card(['{y}Away{/}: ' + outBy.name + ' takes the stair, and the party with them.', '{g}Off the floor: the 8-bit would take you on, and back down its groups are gone. (The test keeps you here, the floor cleared.){/}'], 360);
        R.packCard(B);
        still = [];
      } else if (still.length) {
        g2 = { foes: still, why: 'pursuit', mode: 'pursue', motivated: !!(grp && grp.motivated), rolled: false, stall: grp && grp.motivated ? 0 : 6, t: B.t, flag: grp && grp.flag, trig: grp && grp.trig, zone: grp && grp.zone };
        R0.groups.push(g2);
        still.forEach(function (u) { u.racc = 0; u.anim = 'idle'; u.animT = B.t; });
      }
      if (!byStair) B.card(['{y}Away{/}: ' + outBy.name + ' gets clear, and the party with them -- into ' + lead.name + '.' + (took.length ? ' The light on the floor is taken up (' + took.join(', ') + ').' : ''), still.length ? (grp && grp.motivated ? '{o}They come after you at once.{/}' : '{g}They hold a moment (6 steps) -- then follow your trail.{/}') : ''], 340);
    } else {
      // (a set fight's own after, 11-24 -- grp.noGather: the four stay where the fight left them, for the floor's own script to walk -- the inn's yard, his "everything scripted
      // should happen on screen (instead of party gathering to token, goes to places on the wagon (as if searching)": js/inn.js In.yardAfter; it gathers them, R.gatherIn)
      if (!(grp && grp.noGather)) {
        B.card(['{y}The way is clear.{/}', '{g}The party gathers into ' + lead.name + '.' + (took.length ? ' The light on the floor is taken up (' + took.join(', ') + ').' : '') + '{/}'], 300);
        yield* R.gatherWalk(B, lead);
      }
      if (grp && grp.flag) R0.flags[grp.flag] = 1; // (what is dead stays dead: an ooze's flag, as the 8-bit's)
      if (grp && grp.trig) [].concat(grp.trig).forEach(function (id) { R0.spent[id] = 1; });
    }
    var others = R0.members.filter(function (u) { return u !== lead; });
    R0.token = lead; R0.rest = others; R0.mode = 'walk';
    if (grp && grp.noGather && o !== 'escaped') R0.onField = true; else R.into(B, others); // (R0.onField: the rest still stood on the floor till R.gatherIn)
    FX.ring(lead, 'glow', 22); D.sfx('popup');
    lead.anim = 'idle'; lead.animT = B.t;
    B.focus(lead);
    // the gather pays: the XP of everything that fell since the last one; on a win the coin, the drops and the parts off this fight's fallen (a getaway forfeits them)
    var paid = o === 'won' ? R.spoils(B, fell) : [], xpL = R.pay(B);
    if (paid.length || xpL.length) { var payL = [o === 'won' ? '{y}Victory!{/}' : '{y}What fell{/}'].concat(xpL, paid); B.logOnly(payL); yield { victory: D.Battle.victoryOf(payL) }; } // (the VICTORY panel in the middle, E closes it: 11-05, his "popup in the middle", js/ui.js)
    R.tune(); // (the floor's own tune back after every floor fight but a loss -- the yard's and the lake's boss tune ran on through the cards after: 11-24, his "the music should change after willem and amara escape"; R.fightTune)
    yield* R.picks(B);
    yield 20;
    if (g2) g2.t = B.t; // (their hold starts when the party can move again, not during the gather's beat)
    if (o === 'won' && !R0.onField) yield* R.landed(B); // (the square a won fight's gather ends on, once; a getaway sets the party down off any trigger and fires none -- his play, 10-14)
  };
  // THE GATHER WALKED (R.after's, lifted out 11-24 so a set fight's own script can walk it after its scene -- R.gatherIn): all of them at once, the whole way by the path
  // (RULED 10-14, Griz: "1 yes" -- the gather walked each 12 steps and folded the rest in from wherever it stopped, a jump across the floor when the lead had walked off from
  // the fight); the fallen carried in
  R.gatherWalk = function* (B, lead) {
    var R0 = B.roam, meet2 = [lead.x, lead.y];
    var walkers = R0.members.filter(function (u) { return u !== lead && u.hp > 0 && B.units.indexOf(u) >= 0; }).map(function (w) { return { w: w, path: D.Battle.route(w, meet2, false) || [] }; });
    R0.members.forEach(function (u) { if (u !== lead && u.hp <= 0) FX.sparkle(u, 'glow', 12); });
    // (one of ours in the way is walked through -- allies may; in a corridor the first to reach the lead stood on the only square beside it and the rest waited out the cap,
    // a long stall in his pane, 10-14 -- a foe in the way is walked round once; a step in which nobody moves ends the walk)
    for (var gs = 0; gs < 90 && walkers.some(function (k) { return k.path.length; }); gs++) {
      var moved = 0;
      walkers.forEach(function (k) {
        var nx = k.path[0]; if (!nx) return;
        if ((nx[0] === meet2[0] && nx[1] === meet2[1]) || Math.max(Math.abs(k.w.x - meet2[0]), Math.abs(k.w.y - meet2[1])) <= 1) { k.path = []; return; } // (beside the lead: in)
        var oc = G.occupant(nx[0], nx[1], k.w);
        if (oc && oc !== k.w && oc.side !== 'party') { if (k.rerouted) { k.path = []; return; } k.rerouted = true; k.path = D.Battle.route(k.w, meet2, true) || []; return; }
        k.path.shift(); moved++;
        k.w.tween = { fx: k.w.x, fy: k.w.y, fz: G.gzAt(k.w, k.w.x, k.w.y), t: 0, dur: STEP, mode: null }; k.w.facing = D.spr.facingFor(nx[0] - k.w.x, nx[1] - k.w.y);
        if (k.w.anim !== 'walk') { k.w.anim = 'walk'; k.w.animT = B.t; }
        k.w.x = nx[0]; k.w.y = nx[1];
      });
      G.setup(G.map, B.units);
      if (!moved && !walkers.some(function (k) { return k.rerouted && k.path.length; })) break;
      yield STEP;
    }
    walkers.forEach(function (k) { k.w.anim = 'idle'; k.w.animT = B.t; });
  };
  // the rest, left stood on the floor by a set fight's own after (R0.onField, grp.noGather), walked into the token -- or at once (`now`: the floor about to change under them)
  R.gatherIn = function* (B, now) {
    var R0 = B.roam; if (!R0 || !R0.onField) return; R0.onField = false;
    var lead = R0.token; if (!now && lead) yield* R.gatherWalk(B, lead);
    R.into(B, R0.rest || []); if (lead) { FX.ring(lead, 'glow', 22); lead.anim = 'idle'; lead.animT = B.t; B.focus(lead); }
  };

  // what the fight left burning on the floor -- a torch dropped for a two-handed swing or thrown, a lantern set down -- is taken up as they gather: back
  // in the hand that held it if it is free, else the first free hand, else the pack (the test's 24-fight batch found it: Barley's torch burned on at the
  // fight's square, and the party walked on in the dark)
  R.takeUpLights = function (B) {
    var R0 = B.roam, C = R0.cut, back = []; R0.tookLights = []; // (what was taken up, from where, into whose hand: R.after shows it lifted -- R.liftLight)
    var inside = function (l) { return C && l.x >= C.win.x0 && l.x <= C.win.x1 && l.y >= C.win.y0 && l.y <= C.win.y1; };
    B.lights = (B.lights || []).filter(function (l) {
      if (l.kind !== 'torch' && l.kind !== 'lantern') return true;
      var owner = R0.members.filter(function (u) { return u.id === l.by; })[0];
      if (!owner && !inside(l)) return true;
      var t = l.kind === 'lantern' ? L.make(l.item || 'lantern', l.hood) : { lit: true, kind: 'torch' };
      var hand = [owner].concat(R0.members).filter(function (u) { return u && u.hp > 0 && !u.torch && L.handForLight(u); })[0];
      if (hand) { hand.torch = t; L.regrip(hand); back.push(hand.name); }
      else { var id = l.kind === 'lantern' ? (l.item || 'lantern') : 'torch', s = (B.inv || []).filter(function (x) { return x.id === id; })[0]; if (s) s.n++; else (B.inv = B.inv || []).push({ id: id, n: 1 }); back.push('the pack'); }
      R0.tookLights.push({ l: l, to: hand || R0.members.filter(function (u) { return u.hp > 0; })[0] || null, owner: owner || null });
      return false;
    });
    return back;
  };
  // the light taken up off the floor as the party gathers, seen going (10-19, Griz, the house lane's note 2: "after fight on roam clicking that tile doesn't pick up the lantern
  // (show it picking up during switch to party token)"): the lantern -- or the torch -- rises off its square on a little arc into the hand that takes it (or to the one who
  // stows it in the pack), the glass lit as js/light.js L.props draws one set down
  R.LIFT = 30;
  R.liftLight = function (B, l, to) {
    var gz0 = B.map.gz(l.x, l.y);
    return FX.add({ kind: 'lift', dur: R.LIFT, draw: function (ctx) {
      var k = Math.min(1, this.t / this.dur), e = k * k * (3 - 2 * k), b = FX.at(to), P = D.PAL.ramps;
      var gx = l.x + (b.gx - l.x) * e, gy = l.y + (b.gy - l.y) * e, gz = gz0 + (b.gz - gz0) * e + 16 * e + Math.sin(k * Math.PI) * 10;
      var c = D.iso.center(gx, gy, gz), s = D.iso.toScreen(c.x, c.y), x = Math.round(s.x), y = Math.round(s.y), fl = 0.6 + 0.4 * Math.sin(B.t / 5);
      ctx.save(); ctx.globalAlpha = 0.22 * (1 - k * 0.5); ctx.fillStyle = P.gold[3]; ctx.beginPath(); ctx.ellipse(x, y - 7, 9, 9, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; // (its glow round it)
      if (l.kind === 'lantern') {
        ctx.fillStyle = P.outline[0]; ctx.fillRect(x - 3, y - 3, 6, 2); ctx.fillRect(x - 2, y - 11, 4, 1); ctx.fillRect(x - 3, y - 10, 1, 7); ctx.fillRect(x + 2, y - 10, 1, 7);
        ctx.fillStyle = P.gold[2]; ctx.fillRect(x - 1, y - 13, 2, 1);
        ctx.globalAlpha = 0.85; ctx.fillStyle = P.gold[3]; ctx.fillRect(x - 2, y - 10, 4, 7); ctx.globalAlpha = 1; ctx.fillStyle = P.fire[1]; ctx.fillRect(x - 1, y - 8 + (fl > 0.8 ? -1 : 0), 2, 3);
      } else { ctx.fillStyle = P.leather[2]; ctx.fillRect(x - 1, y - 8, 2, 9); if (D.campfire) D.campfire.flames(ctx, x, y - 8, B.t + l.x * 9, 0.5); }
      ctx.restore();
    } });
  };

  // ------------------------------------------------------------------ the menu out of a fight (ui.js gridHost's hooks): what the 8-bit's field menu does, on the grid's units
  // a light taken up in that hero's hand (one each, as on the grid), a potion drunk, a kit on one who is down; spells and skills out of a fight are the 8-bit's
  R.menuAct = function (B, kind, a, unitOf) {
    var R0 = B.roam, it = a && a.id ? window.DS.DATA.items[a.id] : null, u = a && a.h ? unitOf(a.h) : null;
    var take = function () { var s = (B.inv || []).filter(function (x) { return x.id === a.id; })[0]; if (s) s.n--; };
    if (kind === 'save') { if (R.canSave(B)) { R0.keys.push('save'); B.menu = null; if (B.menuClosed) B.menuClosed(); } return true; } // (SAVE on the floor: R.save, the menu shut first)
    if (kind === 'item' && it && it.use) {
      var who = u || R0.token, eff = it.use.effect;
      // the Rope & Grapple from the menu (R.ropeUse): the one floating at the deep end, if the hook can reach it from where the party stands -- the haul, as ROPE THEM OUT
      // (the menu closes on it, and the haul plays at once -- his play, 10-14: "didn't close menu and seemed like it didn't work, but once menu closed it did")
      if (eff === 'grapple') { if (R.floatInReach(B)) { R0.keys.push('haul'); B.menu = null; if (B.menuClosed) B.menuClosed(); B.card(['{y}' + R0.token.name + '{/} shakes out the Rope & Grapple.'], 160); } else B.card(['{g}Nothing in reach to hook with it here.{/}'], 180); return true; }
      if (eff === 'light') {
        if (who.torch) { B.card(['{g}' + who.name + ' has a light in hand already.{/}'], 160); return true; }
        var roostM = !!(R.def && R.def.roost), lamp = a.id !== 'torch' && L.isLantern(a.id); // (under a roost: no torch, a lantern hood down -- R.roostLights)
        if (roostM && !lamp) { D.sfx('error'); B.card(['{g}The roost overhead: no fire. The light would spook the roost.{/}'], 200); return true; }
        who.torch = a.id === 'torch' ? { lit: true, kind: 'torch' } : L.make(a.id, roostM); L.regrip(who); take(); D.sfx('confirm');
        B.card(['{y}' + who.name + '{/} takes up the ' + it.name + (roostM ? ', lit hood down: the roost overhead.' : ', lit.')], 200); return true;
      }
      if (eff === 'heal') {
        // a potion poured into one who is down heals them and they come round, as healing wakes the downed everywhere else (10-28 later, his "it seems we've inherited the
        // non-SRD 'must have a healer's kit to rez' in the glowseep?" -- the game is SRD-clean, RULED 10-17: the SRD's healing at 0 HP; js/house.js FD.heal)
        if (!u || u.dead) { B.card(['{g}' + (u ? u.name + ' is past a potion.' : 'Whom?') + '{/}'], 160); return true; }
        var hn = D.roll(it.use.dice).total, was = Math.max(0, u.hp), woke = u.hp <= 0 || !!u.ko; u.hp = Math.min(u.maxhp, was + hn); if (u.hp > 0) u.ko = false; take(); D.sfx('heal');
        B.card(['{y}' + u.name + '{/} ' + (woke ? 'has the ' + it.name + ' poured in and comes round' : 'drinks the ' + it.name) + ': +' + (u.hp - was) + ' HP (' + u.hp + '/' + u.maxhp + ').'], 220); return true;
      }
      if (eff === 'revive') {
        if (!u || u.hp > 0) { B.card(['{g}' + (u ? u.name + ' is not down.' : 'Whom?') + '{/}'], 160); return true; }
        u.hp = it.use.hp || 1; u.ko = false; take(); D.sfx('heal'); B.card(['{y}' + u.name + '{/} is up (' + u.hp + ' HP).'], 200); return true;
      }
      if (R.house()) { var lnI = D.house.fieldOnFloor(B, 'item', a, unitOf); if (lnI) { if (lnI.length) B.card(R.wrap(lnI), 260); return true; } } // (the house: the field's own rules -- js/house.js H.field; a book opened on its page says nothing after)
      return R.actOut(B, { kind: 'item', id: a.id, h: a.h || null }, unitOf); // (the tent, a sheet to learn, the rest: the 8-bit's own -- R.actOut)
    }
    if (kind === 'light-off' && u && u.torch) {
      var lt = u.torch, id = L.kindOf(lt) === 'lantern' ? (lt.item || 'lantern') : null; delete u.torch; L.regrip(u);
      if (id) { var s2 = (B.inv || []).filter(function (x) { return x.id === id; })[0]; if (s2) s2.n++; else (B.inv = B.inv || []).push({ id: id, n: 1 }); }
      B.card(['{y}' + u.name + '{/} ' + (id ? 'puts the lantern away.' : 'puts the torch out (spent).')], 200); return true;
    }
    // no Light cast under a roost (10-28 later, his "check 'light' being cast in battle or from the menu carrying over to whether they can go in the guano mines"): as no torch is
    // lit there (above), and a Light carried in is let go at the floor's door (R.roostLights); Dancing Lights is dim, lawful under a roost (RULED 09-28)
    // (the menu hands the spell itself, a bench its id: 10-28, mode=gridlight1028 -- by the mouse the Light was cast under the roost)
    var spA = a && a.sp ? (typeof a.sp === 'string' ? (window.DS.DATA.spells || {})[a.sp] : a.sp) : null;
    // (10-28 night, Griz: "Ottille stops light violations at the entrance, the party has to cast it inside after to shame fail": not refused -- cast, it is the roost's one law broken, the
    // first game's RoostFail, as a Light cast in a fight there: NOT THIS KIND OF NAME, the run over -- js/mines.js M.roostFail)
    if (kind === 'cast' && R.def && R.def.roost && spA && spA.kind === 'light' && !spA.dim && D.mines) { B.menu = null; if (B.menuClosed) B.menuClosed(); D.mines.roostFail(B).next(); return true; }
    if ((kind === 'cast' || kind === 'skill') && R.house()) { var lnC = D.house.fieldOnFloor(B, kind, a, unitOf); if (lnC) { B.card(R.wrap(lnC), 260); if (a.form) { B.menu = null; if (B.menuClosed) B.menuClosed(); } return true; } } // (the house: the field's own rules -- js/house.js H.field; Find Familiar's hour shuts the menu, its lines seen: 10-31)
    if (kind === 'cast' || kind === 'skill') return R.actOut(B, { kind: kind, h: a.h, sp: a.sp, s: a.s, t: a.t }, unitOf); // (the 8-bit's own, by a hand-back: R.actOut)
    return false;
  };
  // after the menu: each hero's gear read again off the sheet EQUIP changed (battle.js swapGear's own lines: the weapon in hand, the attacks, the AC and Mage Armor)
  R.regear = function (B) {
    var Rr = window.DS.R;
    B.roam.members.forEach(function (u) {
      var h = u.src; if (!h || !h.equip) return;
      var n = D.save.unitOf(h, !!u.guest, B.fight);
      ['offhand', 'displacement', 'resist', 'immune', 'condImmune', 'saves', 'attacksBase', 'crit', 'spellDC', 'spellAtk', 'stealth', 'perception'].forEach(function (k) { if (n[k] !== undefined) u[k] = n[k]; });
      delete u.sheathed; u.weapon = D.save.weaponOf(h); u.attacks = u.weapon.loading ? 1 : u.attacksBase;
      if (Rr.armored(h) && u.conds.mageArmor) delete u.conds.mageArmor;
      var ac = Rr.ac(h); if (u.conds.mageArmor && !Rr.armored(h)) ac = Math.max(ac, 13 + D.mod(u.abil.dex));
      u.baseAC = ac; u.armored = Rr.armored(h);
      L.regrip(u);
      u.wings = R.ringWings(u); u.flies = B.roam.mode === 'fight' && u.wings; // (a ring put on or taken off by EQUIP: its wings with it, spread only in a fight)
      if (u.dvBase != null && Rr.darkvisionWith) u.darkvision = Rr.darkvisionWith(h, u.dvBase); // (the Goggles of Night put on or taken off by EQUIP, 11-15)
    });
  };
  // a Ring of Flying on a finger (content/items.json ring.fly; js/flight-ai.js reads the same two fingers)
  R.ringWings = function (u) { var e = u.src && u.src.equip, I = window.DS.DATA.items; return !!(e && [e.ring, e.ring2].some(function (id) { var it = id && I[id]; return !!(it && it.ring && it.ring.fly); })); };
  // the token carries the whole party's lights and eyes (10-13, his play: the torch went to Aurdin, inside the token, and the floor went dark round Barley): what
  // lights the floor (js/light.js L.all) and what the player sees greyed (L.partyMap) count the four riding in it as standing on its square
  R.riding = function (B) { var R0 = B && B.roam; return R0 && R0.mode !== 'fight' && R0.mode !== 'order' && R0.rest.length ? R0 : null; };
  var all0 = L.all;
  L.all = function (B) {
    var out = all0.apply(this, arguments), R0 = R.riding(B); if (!R0) return out;
    var t = R0.token;
    R0.rest.forEach(function (u) { var x0 = u.x, y0 = u.y; u.x = t.x; u.y = t.y; L.carried(u).forEach(function (l) { out.push(l); }); u.x = x0; u.y = y0; });
    return out;
  };
  var pm0 = L.partyMap;
  L.partyMap = function (B) {
    var R0 = R.riding(B); if (!R0) return pm0.apply(this, arguments);
    var t = R0.token, keep = R0.rest.map(function (u) { return [u, u.x, u.y]; }), U = B.units;
    R0.rest.forEach(function (u) { u.x = t.x; u.y = t.y; });
    B.units = U.concat(R0.rest.filter(function (u) { return U.indexOf(u) < 0; }));
    try { return pm0.apply(this, arguments); } finally { B.units = U; keep.forEach(function (k) { k[0].x = k[1]; k[0].y = k[2]; }); }
  };

  // ------------------------------------------------------------------ ORDER's floor (Griz, 10-13: "Show viable locations and map the combat select in the 16grid 'order'
  // function, where rightclick shows the ordering in different facings" · "like a box around legit places to stand for party marching order"): the box two
  // squares round the leader, its legit squares lit as a move's are -- open, free, and a short walk from the leader (no slot behind a wall) -- the one picked
  // outlined in gold, the square under the mouse green where it may go and red where not, and a gold mark on the side the token faces
  R.FACE8 = { '-1,0': 'north', '1,0': 'south', '0,-1': 'east', '0,1': 'west' }; // (the 8-bit's compass: the grid is turned a quarter counter-clockwise)
  R.faceName = function (fw) { return R.FACE8[fw[0] + ',' + fw[1]] || 'ahead'; };
  R.nearLeader = function (B) {
    var t = B.roam.token, k = t.x + ',' + t.y + ':' + B.t;
    if (!R._near || R._near.k !== k) R._near = { k: k, d: R.flood(t, [t.x, t.y], 3) };
    return R._near.d;
  };
  R.legit = function (B, u, x, y) {
    var t = B.roam.token;
    if (Math.max(Math.abs(x - t.x), Math.abs(y - t.y)) > 2 || (x === t.x && y === t.y)) return false;
    return R.nearLeader(B)[x + ',' + y] != null && G.canStand(u, x, y);
  };
  // under the figures: the legit squares filled (an occupied one fainter); over the light (R.marksOver): the box's edge, the facing mark, the one picked, the mouse
  R.floorMarks = function (c, B) {
    var R0 = B.roam; if (!R0 || R0.mode !== 'order') return;
    var t = R0.token, who = R0.sel || R0.rest[0] || t, iso = D.iso;
    for (var y = t.y - 2; y <= t.y + 2; y++) for (var x = t.x - 2; x <= t.x + 2; x++) {
      var occ = R0.rest.some(function (u) { return u.x === x && u.y === y; });
      if (!R.legit(B, who, x, y) && !occ) continue;
      iso.rhombus(c, x, y, 0, 1); c.globalAlpha = occ ? 0.18 : 0.32; c.fillStyle = 'rgb(150,210,255)'; c.fill(); c.globalAlpha = 1;
    }
  };
  // walking: the square under the mouse, and the way a click would walk there (10-14, Griz: "move indicator under mouse with pathing"): the path's squares and a ring on the
  // square -- green, a click walks there; gold, a click uses what is there (the bucket, the deep water, the mark on its wall); grey, too far for a click (R.clickFt()); red, no way
  R.hoverMarks = function (c, B) {
    var R0 = B.roam, hv = R0.hover, xy = R0.hoverXY, t = R0.token, iso = D.iso;
    if (B.req || B.menu || (R0.path && R0.path.length) || !xy) return;
    var mk = R.runeAt(B, xy[0], xy[1]);
    if (mk) {
      var pm = R.besidePath(B, mk.sq), okm = pm && pm.length * 5 <= R.clickFt(), rq = mk.sq, gz = B.map.gz(rq[0] + 1, rq[1]), cc = iso.center(rq[0] + 0.5, rq[1], gz + 22 * (D.hscale || 1)), s = iso.toScreen(cc.x, cc.y);
      (okm ? pm : []).forEach(function (q) { iso.rhombus(c, q[0], q[1], G.map.gz(q[0], q[1]), 11); c.fillStyle = 'rgba(232,208,112,0.5)'; c.fill(); });
      c.strokeStyle = okm ? 'rgba(232,208,112,0.95)' : 'rgba(160,160,170,0.85)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(s.x, s.y, 12 * (iso.zoom || 1), 12 * (iso.zoom || 1), 0, 0, 7); c.stroke(); c.lineWidth = 1;
      return;
    }
    var su = !hv || !R.useAt(B, hv.x, hv.y) ? R.solidUse(B, xy[0], xy[1]) : null; if (su) hv = { x: su.sq[0], y: su.sq[1] }; // (a spiral under the mouse: its way beside it, gold, as a click takes it)
    if (!hv || (hv.x === t.x && hv.y === t.y)) return;
    var key = hv.x + ',' + hv.y + ':' + t.x + ',' + t.y + ':' + G.map.sq.length;
    if (R0.hk !== key) { R0.hk = key; var use = R.useAt(B, hv.x, hv.y); R0.huse = !!use; R0.hpath = use ? R.besidePath(B, [hv.x, hv.y]) : R.walkRoute(t, [hv.x, hv.y]); }
    var p = R0.hpath, ok = !!p && p.length * 5 <= R.clickFt(), col = !p ? 'rgba(240,90,80,0.9)' : !ok ? 'rgba(160,160,170,0.85)' : R0.huse ? 'rgba(232,208,112,0.95)' : 'rgba(150,235,150,0.95)';
    if (ok) p.forEach(function (q) { iso.rhombus(c, q[0], q[1], G.map.gz(q[0], q[1]), 11); c.fillStyle = R0.huse ? 'rgba(232,208,112,0.45)' : 'rgba(150,235,150,0.45)'; c.fill(); });
    iso.rhombus(c, hv.x, hv.y, G.map.gz(hv.x, hv.y), 2); c.strokeStyle = col; c.lineWidth = 1.5; c.stroke(); c.lineWidth = 1;
  };
  // over the screen while walking a town (10-28, Griz: "store names popup on sign mouseover"): the store's name in a box over its sign under the mouse (js/topview.js TV.signTip)
  R.screenOver = function (c, B) {
    var R0 = B.roam, m = D.iso.map; if (!R0 || R0.mode !== 'walk' || B.req || B.menu || !R0.hoverXY || !m || !m.top || !D.topview || !D.topview.signTip) return null;
    return D.topview.signTip(c, m, R0.hoverXY[0], R0.hoverXY[1]);
  };
  R.marksOver = function (c, B) {
    var R0 = B.roam; if (!R0) return;
    // a hero's ways out over the light (in the pane, 10-13: the grid's pale squares are drawn under the dark, and on the Wet's dark floor they were gone)
    if (R0.mode === 'fight' && B.req && B.req.turn) { (B.exits || []).forEach(function (q) { D.iso.rhombus(c, q[0], q[1], G.map.gz(q[0], q[1]), 2); c.strokeStyle = 'rgba(150,235,150,0.9)'; c.lineWidth = 1.5; c.stroke(); c.lineWidth = 1; }); return; }
    if (R0.mode === 'walk') { R.hoverMarks(c, B); return; }
    if (R0.mode !== 'order') return;
    var t = R0.token, who = R0.sel || R0.rest[0] || t, iso = D.iso;
    var wp = function (gx, gy) { var w = iso.cornerW ? iso.cornerW(gx, gy) : { x: (gx - gy) * iso.TW / 2, y: (gx + gy) * iso.TH / 2 }; return iso.toScreen(w.x, w.y); };
    for (var y = t.y - 2; y <= t.y + 2; y++) for (var x = t.x - 2; x <= t.x + 2; x++) {
      if (!R.legit(B, who, x, y) && !R0.rest.some(function (u) { return u.x === x && u.y === y; })) continue;
      iso.rhombus(c, x, y, 0, 2); c.globalAlpha = 0.75; c.strokeStyle = 'rgb(150,210,255)'; c.lineWidth = 1; c.stroke(); c.globalAlpha = 1;
    }
    var a = wp(t.x - 2, t.y - 2), b = wp(t.x + 3, t.y - 2), d = wp(t.x + 3, t.y + 3), e = wp(t.x - 2, t.y + 3);
    c.strokeStyle = 'rgba(232,208,112,1)'; c.lineWidth = 2; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.lineTo(d.x, d.y); c.lineTo(e.x, e.y); c.closePath(); c.stroke(); c.lineWidth = 1;
    // the way it faces: a gold mark just past the box's front edge
    var fx = t.x + R0.fw[0] * 3, fy = t.y + R0.fw[1] * 3; iso.rhombus(c, fx, fy, 0, 6); c.fillStyle = 'rgba(232,208,112,0.95)'; c.fill();
    if (R0.sel) { iso.rhombus(c, R0.sel.x, R0.sel.y, 0, 2); c.strokeStyle = '#ffe080'; c.lineWidth = 2; c.stroke(); c.lineWidth = 1; }
    var hv = R0.hover;
    if (hv) {
      var onOne = R0.rest.some(function (u) { return u.x === hv.x && u.y === hv.y; }), okH = onOne || (R0.sel && (R.legit(B, R0.sel, hv.x, hv.y) || (hv.x === t.x && hv.y === t.y)));
      iso.rhombus(c, hv.x, hv.y, 0, 2); c.strokeStyle = okH ? 'rgb(120,230,120)' : 'rgb(240,90,80)'; c.lineWidth = 2; c.stroke(); c.lineWidth = 1;
    }
  };

  // ------------------------------------------------------------------ ORDER in token mode: out round the lead, moved, back in (out of a fight only)
  R.order = function* (B) {
    var R0 = B.roam, t = R0.token, sel = null;
    R0.mode = 'order'; R0.clicks = []; R0.keys = [];
    var spill = R.spill(B, {});
    B.card(['{y}ORDER{/}: the formation round ' + t.name + ', facing ' + R.faceName(R0.fw) + '.', '{g}Click one of them, then a lit square in the box -- or the leader, to put that one in front. Right click: the next facing. O or M ORDER when done.{/}'], 100000, 'roamorder');
    while (true) {
      var k = R0.keys.shift();
      if (k === 'order') break;
      if (k === 'turn') {
        // the next facing, a quarter turn clockwise: the order kept as it stands, each of them to its slot that way (the nearest open square where one is taken)
        // (the formation as he set it is kept, not where each stands: a slot taken on this floor puts that one on the nearest open square for now)
        R0.fw = [-R0.fw[1], R0.fw[0]]; R0.token.facing = D.spr.facingFor(R0.fw[0], R0.fw[1]);
        var tk0 = R0.token, placed0 = {}; placed0[tk0.x + ',' + tk0.y] = 1;
        R0.rest.forEach(function (u) {
          var sl = R.slot(R0, u), best = null, bd = Infinity;
          for (var yy = tk0.y - 2; yy <= tk0.y + 2; yy++) for (var xx = tk0.x - 2; xx <= tk0.x + 2; xx++) {
            if (placed0[xx + ',' + yy] || !R.legit(B, u, xx, yy)) continue;
            var dd = Math.max(Math.abs(xx - sl[0]), Math.abs(yy - sl[1])) + 0.01 * Math.hypot(xx - sl[0], yy - sl[1]); if (dd < bd) { bd = dd; best = [xx, yy]; }
          }
          if (!best) return;
          placed0[best[0] + ',' + best[1]] = 1; u.tween = { fx: u.x, fy: u.y, fz: 0, t: 0, dur: 8, mode: null }; u.x = best[0]; u.y = best[1]; u.facing = tk0.facing;
        });
        G.setup(G.map, B.units); D.sfx('confirm'); sel = null; R0.sel = null;
        B.cards = B.cards.filter(function (c) { return c.id !== 'roamorder'; });
        B.card(['{y}ORDER{/}: facing ' + R.faceName(R0.fw) + '.', '{g}Click one of them, then a lit square in the box -- or the leader, to put that one in front. Right click: the next facing. O or M ORDER when done.{/}'], 100000, 'roamorder');
        continue;
      }
      var ck = R0.clicks.shift();
      t = R0.token;
      if (ck) {
        var sq = D.iso.pick(ck.x, ck.y, R.pickZ());
        if (sq) {
          var who = R0.rest.filter(function (u) { return u.x === sq.x && u.y === sq.y; })[0];
          if (who) { sel = who; R0.sel = who; D.sfx('confirm'); }
          else if (sel && sq.x === t.x && sq.y === t.y && sel.src && sel.src.guest) { D.sfx('miss'); B.card(['{g}' + sel.name + ' walks with the party; one of the four leads.{/}'], 160); } // (a guest in the token never leads it: Corwen Dace, 10-28)
          else if (sel && sq.x === t.x && sq.y === t.y) {
            // the front man changed: the one picked takes the leader's square and becomes the token, the old leader steps to its place (the 8-bit's ORDER: the first leads)
            var ox = sel.x, oy = sel.y;
            sel.tween = { fx: sel.x, fy: sel.y, fz: 0, t: 0, dur: 6, mode: null }; t.tween = { fx: t.x, fy: t.y, fz: 0, t: 0, dur: 6, mode: null };
            sel.x = t.x; sel.y = t.y; sel.facing = t.facing; t.x = ox; t.y = oy;
            R0.token = sel; R0.members = [sel].concat(R0.members.filter(function (u) { return u !== sel; })); R0.rest = R0.members.slice(1);
            R0.form[t.id] = R.toForm(R0, t); delete R0.form[sel.id];
            sel = null; R0.sel = null; G.setup(G.map, B.units); D.sfx('confirm');
            B.cards = B.cards.filter(function (c) { return c.id !== 'roamorder'; });
            B.card(['{y}ORDER{/}: ' + R0.token.name + ' leads now.', '{g}Click one of them, then a square within two of the leader -- or the leader, to put that one in front. O or M ORDER when done.{/}'], 100000, 'roamorder');
          }
          else if (sel && R.legit(B, sel, sq.x, sq.y)) {
            sel.tween = { fx: sel.x, fy: sel.y, fz: 0, t: 0, dur: 6, mode: null }; sel.x = sq.x; sel.y = sq.y; R0.form[sel.id] = R.toForm(R0, sel); G.setup(G.map, B.units); D.sfx('confirm');
          } else D.sfx('miss');
        }
      }
      yield 1;
    }
    var form = D.store.get(R.KEY) || {};
    R0.rest.forEach(function (u) { if (R0.form[u.id]) form[u.id] = R0.form[u.id]; }); // (what was set -- each move, the front man's swap -- not a stand-in square)
    form._order = R0.members.map(function (u) { return u.id; }); delete form[R0.token.id]; // (and who leads: the first)
    D.store.set(R.KEY, form);
    B.cards = B.cards.filter(function (c) { return c.id !== 'roamorder'; });
    for (var i = 0; i < R0.rest.length; i++) FX.sparkle(R0.rest[i], 'glow', 8);
    R.into(B, R0.rest); R0.sel = null; R0.mode = 'walk';
    B.card(['{g}The formation is kept.{/}'], 160);
    yield 10;
  };

  // ------------------------------------------------------------------ the floor map (L): every square at `s` px, north (the grid's) up -- rock, floor, water, a bridge;
  // while a fight is on, what the party saw from the token when it fell (light: seen lit, grey: seen by darkvision only), the ground's box, its ways out
  // (green), the four (blue, the token white) and the foes (red)
  R.MAPCOL = { '#': '#15131c', '.': '#4a4650', '~': '#24456a', D: '#1a3456', '=': '#7a5a34', y: '#5a3a1a', P: '#2a2630', k: '#5a4630' };
  R.TOWNCOL = { '#': '#3a3228', '.': '#9a7c50', ',': '#c4a878', '=': '#b8b8bc', b: '#8a4430', D: '#2a5a78', '~': '#5a9ab0', f: '#3a2814', k: '#d8c070', w: '#141414', r: '#7a7468', d: '#f0e0b0' }; // (the town map, L: v6's own colours, near enough)
  // the stores on the town's map (11-05, tuesday-world; his Tuesday 29: "Can we make the L map show icons for stores, or render a version that can instead of the tile
  // accurate 8bit or whatever we're using", RULED the lean -- the glyphs on the map as it is): each store's sign glyph, small, over its door (the def's `signs`, the
  // square above the door), from js/topview.js TV.signIcon; at 3 px a square or more a glyph's cell is 2 px, else 1. Two doors closer than a glyph: the later one
  // nudged the least way clear of the earlier (the mortar beside the sword). Drawn after the folk, under the Warrens' mark and the party
  R.mapSigns = function (ctx, x0, y0, s) {
    var sg = R.def.signs || {}, TV = D.topview, out = []; if (!TV || !TV.signIcon) return out;
    var m = G.map, c = s >= 3 ? 2 : 1, X1 = x0 + m.w * s, Y1 = y0 + m.h * s;
    var clear = function (px, py, N) { return px >= x0 && py >= y0 && px + N <= X1 && py + N <= Y1 && out.every(function (o) { return px >= o.x + o.n + 1 || px + N + 1 <= o.x || py >= o.y + o.n + 1 || py + N + 1 <= o.y; }); };
    Object.keys(sg).forEach(function (k) {
      var ic = TV.signIcon(sg[k], c); if (!ic) return;
      var a = k.split(','), N = ic.width, px = Math.round(x0 + (+a[0] + 0.5) * s - N / 2), py = Math.round(y0 + (+a[1] + 0.5) * s - N / 2);
      px = Math.max(x0, Math.min(X1 - N, px)); py = Math.max(y0, Math.min(Y1 - N, py));
      for (var d = 1; d <= 2 * N && !clear(px, py, N); d++) { var to = [[d, 0], [-d, 0], [0, -d], [0, d]].filter(function (o) { return clear(px + o[0], py + o[1], N); })[0]; if (to) { px += to[0]; py += to[1]; break; } }
      ctx.drawImage(ic, px, py); out.push({ key: k, kind: sg[k], x: px, y: py, n: N });
    });
    return (R.mapSigns.last = out);
  };
  R.paintMap = function (ctx, B, x0, y0, s) {
    var R0 = B.roam, m = G.map, C = R0.cut, sv = C || R0.mode === 'fight' ? R0.sightV : null;
    ctx.save(); ctx.globalAlpha = 0.92; ctx.fillStyle = '#05040a'; ctx.fillRect(x0 - 2, y0 - 2, m.w * s + 4, m.h * s + 4);
    if (R.def.town) { // (the town: its squares painted once to a picture of their own and kept -- a hundred and forty thousand a frame was too many)
      if (!m.townMap || m.townMap.s !== s) { var cv = document.createElement('canvas'); cv.width = m.w * s; cv.height = m.h * s; var cc = cv.getContext('2d'); for (var ty = 0; ty < m.h; ty++) for (var tx = 0; tx < m.w; tx++) { var tq = m.at(tx, ty); cc.fillStyle = R.TOWNCOL[tq.ch] || (tq.open ? '#8a7656' : '#2a2420'); cc.fillRect(tx * s, ty * s, s, s); } m.townMap = { canvas: cv, s: s }; }
      ctx.drawImage(m.townMap.canvas, x0, y0);
      B.units.forEach(function (u) { if (u.npc) { ctx.fillStyle = '#e8d070'; ctx.fillRect(x0 + u.x * s, y0 + u.y * s, s, s); } });
      R.mapSigns(ctx, x0, y0, s);
      // the feed track where it leaves the town, named (10-28 later, his "having a difficult time figuring out how to get to the warrens"): a gold mark on its squares at the edge
      // and THE WARRENS beside them (js/mines.js T.wayOut takes the party over the bridge from there; the JOURNAL's The Crawler Warrens says so)
      var feed = (R.def.doors || []).filter(function (q) { return /feed track/.test((R.def.wayName || {})[q[0] + ',' + q[1]] || ''); });
      if (feed.length) {
        ctx.fillStyle = '#f8d878'; feed.forEach(function (q) { ctx.fillRect(x0 + q[0] * s - s, y0 + q[1] * s - s, s * 3, s * 3); });
        var fy = feed.reduce(function (a, q) { return a + q[1]; }, 0) / feed.length, fx = Math.min.apply(null, feed.map(function (q) { return q[0]; }));
        D.text(ctx, 'THE WARRENS >', x0 + fx * s - 4, y0 + fy * s - 4, '#f8d878', 'right');
      }
      var tk = R0.token; ctx.fillStyle = '#ffffff'; ctx.fillRect(x0 + tk.x * s - s, y0 + tk.y * s - s, s * 3, s * 3);
      ctx.restore(); return;
    }
    for (var y = 0; y < m.h; y++) for (var x = 0; x < m.w; x++) {
      var q = m.at(x, y), col = R.MAPCOL[q.ch] || (q.open ? '#4a4650' : '#15131c');
      ctx.fillStyle = col; ctx.fillRect(x0 + x * s, y0 + y * s, s, s);
      if (sv && q.open && sv[y * m.w + x]) { ctx.fillStyle = sv[y * m.w + x] === 2 ? 'rgba(255,220,140,0.45)' : 'rgba(200,200,220,0.25)'; ctx.fillRect(x0 + x * s, y0 + y * s, s, s); }
    }
    if (C) { ctx.strokeStyle = '#e8d070'; ctx.lineWidth = 1; ctx.strokeRect(x0 + C.win.x0 * s + 0.5, y0 + C.win.y0 * s + 0.5, C.win.w * s - 1, C.win.h * s - 1); }
    ctx.fillStyle = '#60e070'; (B.exits || []).forEach(function (q) { ctx.fillRect(x0 + q[0] * s + 1, y0 + q[1] * s + 1, s - 2, s - 2); }); // (the ways out of the one whose turn it is)
    B.units.forEach(function (u) {
      if (u.dead && !u.left) return;
      ctx.fillStyle = u.side === 'foe' ? '#ff5040' : u === R0.token ? '#ffffff' : '#60a0ff';
      var n = u.size || 1; ctx.fillRect(x0 + u.x * s, y0 + u.y * s, n * s, n * s);
    });
    ctx.restore();
  };

  // ------------------------------------------------------------------ the picture: the ground's edge while a fight is on, a line of help
  function corner(gx, gy) { var w = D.iso.cornerW ? D.iso.cornerW(gx, gy) : { x: (gx - gy) * D.iso.TW / 2, y: (gx + gy) * D.iso.TH / 2 }; return D.iso.toScreen(w.x, w.y); } // (a square's corner, the diamonds' or the town's north-up view: js/topview.js)
  // THE PICTURE UNDER THE HUD (11-05, Griz, the mouth camp: "darkness impacts menu here"; Tuesday 5, "no reason the menu should be subject to darkness on a dark topdown roam"): the
  // hour's wash over an outdoor floor -- a mine's sky (js/mines.js M.paintSky), the street's night (js/hours.js H16.paintNight) and the loaf in a hand under it -- hooks this, drawn
  // by js/ui.js drawBattle once the floor is on the screen and before the cards, the bar, a prompt and the M menu (it hooked R.paintOver, after all of them, and covered them)
  R.paintUnder = function (ctx, B) { };
  R.paintOver = function (ctx, B) {
    var R0 = B.roam; if (!R0) return;
    var C = R0.cut;
    if (C) {
      var w = C.win, a = corner(w.x0, w.y0), b = corner(w.x1 + 1, w.y0), c = corner(w.x1 + 1, w.y1 + 1), d = corner(w.x0, w.y1 + 1);
      ctx.save(); ctx.strokeStyle = 'rgba(240,210,140,0.55)'; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.stroke(); ctx.restore();
    }
    if ((R0.mode === 'walk' || R0.mode === 'order') && !B.menu) {
      var p8 = R.def.to8(R0.token.x, R0.token.y); // (no step count shown: a random fight comes unannounced -- 10-14, Griz: "removing the step warning regarding random encounters")
      var tlH = R.timeLine(B); // (the top line in a player's words -- the place, where in it, the hour; the map's size and squares are in his NOTES stamp: 11-04, Tuesday 11)
      var ftH = R.def.town ? (R.def.room ? R.def.hud || 'Silverton: ' + R.def.name : R.def.hud || 'Silverton') + (R.def.where ? ', ' + R.def.where(p8[0], p8[1]) : '') + (tlH ? '   ' + tlH : '') : 'The Wet, the flooded floor' + (tlH ? '   ' + tlH : '');
      D.text(ctx, ftH.charAt(0).toUpperCase() + ftH.slice(1), 6, D.H - 30, '#e8d8a0'); // (a capital to open it: "the Halfway Inn, ..." -- 11-16, the words-and-boxes seat)
      D.text(ctx, R0.mode === 'order' ? 'ORDER (facing ' + R.faceName(R0.fw) + '): click one, then a lit square, or the leader to lead -- right click turns -- O when done' : 'click: walk   arrows: step   O: formation' + (R.tracking(R0).length ? '   F: the fight now' : R.emb || !R.def.wet ? '' : '   F: a fight now') + '   L: the floor map' + (function () { var un = R.useNear(B); if (!un) return ''; return '   E: ' + R.useWord(B, un.trig); })(), 6, D.H - 20, '#9a94a8');
    }
    if (R.showMap) { var ms = Math.max(1, Math.min(4, Math.floor((D.W - 12) / G.map.w), Math.floor((D.H - 60) / G.map.h))); R.paintMap(ctx, B, D.W - G.map.w * ms - 6, 22, ms); } // (the town's 474 squares at a pixel each)
    if (R0.mode === 'order' && R0.sel) { var s = D.iso.center(R0.sel.x, R0.sel.y, 0), p = D.iso.toScreen(s.x, s.y); ctx.strokeStyle = '#ffe080'; ctx.strokeRect(p.x - 8, p.y - 30, 16, 32); }
    if (R0.mode === 'walk' && D.counter) D.counter.paintPin(ctx, B); // (the pinned quest's next door, a gold marker, and its step in words -- js/counter.js, 10-21)
    if (R0.mode === 'walk' && !B.menu && D.mines && D.mines.paintBunks) D.mines.paintBunks(ctx, B); // (the bunkhouses' boxes toward their doors while the floor's first card is up -- js/mines.js M.BUNKBOX, 11-16)
    if (R0.mode === 'over' && I.pressed('rec')) location.reload();
  };

  // ------------------------------------------------------------------ THE WET ON THE HOUSE, shown (deep16/?wetshow -- the eyes rows' door, 10-22, the Wet seat): a NEW GAME's four (js/house.js
  // H.fresh) staged on the floor by the beat, the first game's flags by their names, the rest in the player's hands. &beat=<id> opens one; X back to the title
  R.WET_BEATS = [
    { id: 'stair', label: 'DOWN TO THE WET, from the stalls', note: 'On the stalls below its stair, Skarn\'s gate open, Edric\'s book signed: walk up onto the stair, down into the Wet. Its own stair takes them back up.', key: 'warrens_b', at: [12, 2], dir: 'up' },
    { id: 'cradle', label: 'THE DEEP RATE at a cradle', note: 'On the Wet below cradle one, the book signed, a draught in the pack: E on the cradle (or a click): WORK THE DEEP RATE, WHO MILKS? -- a 1 rouses the animal.', at: [15, 7], dir: 'up', inv: [['draught', 1]] },
    { id: 'emptycrib', label: 'CRADLE ONE, ITS CRAWLER BROKE LOOSE', note: 'On the Wet below cradle one, its crawler roused and gone (deepEmpty): an empty crib, and E on it says so -- no deep rate. Cradles two and three hold theirs.', at: [15, 7], dir: 'up', flags: { deepEmpty: 1 } }, // (Tuesday 15, 11-05: R.cradle, js/cradle.js CR.empty)
    { id: 'dry', label: 'THE DRY STAIR (drained)', note: 'The stair pumped dry, the four on the landing: step onto the stair -- the dry steps, Pete\'s five off the bottom step, the cut door.', at: [21, 21], dir: 'left', flags: { stairHook: 1 } },
    { id: 'hold', label: 'HOLDING THE STAIR', note: 'Drained, the dry stair seen, Ragna\'s siphon asked: step onto the stair -- the night crews down the daytime way, a fight; won, three nights and the water back.', at: [21, 21], dir: 'left', flags: { stairHook: 1, drySeen: 1, waterAsked: 1, fiveRecovered: 1 } },
    { id: 'warn', label: 'THE LANTERN MAN: three of the herd dead', note: 'On the Wet near the stalls\' stair, three of its six crawlers already dead: a lantern comes down the stair -- Jory Slade, with Skarn\'s word. Once.', at: [6, 12], dir: 'left', kills: { crawler: 3, 'warrens_d:crawler': 3 } },
    { id: 'lantern', label: 'A DOWNED HERO\'S LANTERN', note: 'A giant rat (1 HP) at them, and Aurdin down as it starts, his lit lantern burning beside him on the floor. Win: as the party gathers, the lantern rises into a hand.', at: [8, 12], dir: 'left', downed: 'aurdin' }
  ];
  // the downed beat's fight (the show's): one giant rat at a square three steps off, and at the spill the one named goes down with a lantern lit, dropped where he lies (js/light.js L.fell)
  R.downedFight = function* (B, id) {
    var R0 = B.roam, t = R0.token, reach = R.flood(t, [t.x, t.y], 3), at = null;
    Object.keys(reach).forEach(function (k) { if (!at && reach[k] === 3) { var a = k.split(','); at = [+a[0], +a[1]]; } });
    yield 40;
    yield* R.encounter(B, 'set', { list: ['giantrat'], at: at || [t.x + 2, t.y], line: 'A giant rat comes at them out of the wet.', how: 'out of the wet', onSpill: function (B2) {
      var u = R0.members.filter(function (m) { return m.id === id; })[0]; B2.units.forEach(function (f) { if (f.side === 'foe' && f.kind === 'giantrat') f.hp = 1; });
      if (!u) return; if (!u.torch) { u.torch = L.make('lantern', false); L.regrip(u); } u.hp = 0; u.ko = true; L.fell(B2, u);
    } });
  };
  R.wetPlay = function (bt) {
    var H = D.house, rec = H.fresh(); rec.at = { town: null };
    rec.flags = Object.assign({ tallyMet: 1, skarnOk: 1, skarnGateOpen: 1 }, bt.flags || {}); if (bt.kills) rec.kills = JSON.parse(JSON.stringify(bt.kills));
    (bt.inv || []).concat([['torch', 2]]).forEach(function (s) { H.add(rec.inv, s[0], s[1]); }); // (two torches, as if from Kasten's shelves: the first game's start has none, and the Wet is dark)
    H.begin(rec, 0);
    var nb = R.make('?roam=' + (bt.key || 'wet'), { save: H.living(H.cur), opts: bt.key ? { at8: bt.at.slice() } : { at8: bt.at.slice(), dir: bt.dir || null }, house: true }), en = nb.enter;
    nb.enter = function () { // (a torch out of the pack, lit in the lead's hand, as the player would on a dark floor: the M menu's ITEMS -- the show is to be seen)
      en.apply(this, arguments);
      var t = this.roam.token, s = (this.inv || []).filter(function (x) { return x.id === 'torch' && x.n > 0; })[0];
      if (this.dark && s && !t.torch && L.handForLight(t)) { s.n--; t.torch = { lit: true, kind: 'torch' }; L.regrip(t); }
      if (bt.downed) { var B = this, co0 = this.co; this.co = (function* () { yield* R.downedFight(B, bt.downed); yield* co0; })(); } // (the fight first, then the floor's own)
    };
    D.push(nb);
  };
  function WetShow(q, o) { // (o: another floor's show on this one's page -- its beats, its title, its staging: js/mines.js's ?isoshow, 10-29)
    o = o || {}; this.kind = o.kind || 'wetshow'; this.opaque = true; this.t = 0; this.hov = 0; this.beats = o.beats || R.WET_BEATS; this.title = o.title || null; this.play = o.play || R.wetPlay;
    var b = /[?&]beat=([a-z0-9]+)/.exec(String(q || '')); if (b) this.pending = this.beats.filter(function (x) { return x.id === b[1]; })[0] || null;
    var lv = /[?&]lvl=(\d+)/.exec(String(q || '')); this.lvl = lv ? Math.max(1, Math.min(20, +lv[1])) : 0; // (&lvl=N: the beat's NEW GAME at level N -- an eyes card's door at 3, js/house.js H.raise; the split seat, 11-18)
  }
  WetShow.prototype.run = function (bt) { var H = D.house, lv = this.lvl; if (H && lv) H.freshLvl = lv; try { this.play(bt); } finally { if (H) H.freshLvl = 0; } };
  // (11-12, his screenshot of Solskaft's twenty-seven beats drawn eight pixels apiece, "this is how list of beats ends up looking...": a list past nine is PAGED, nine a page --
  //  up/down walk every beat and the page follows, left/right or a click on the foot's arrows turns it; each button carries its own place in the list, k)
  WetShow.prototype.per = function () { var n = this.beats.length; return n <= Math.floor((D.H - 40) / 24) ? Math.max(1, n) : Math.floor((D.H - 54) / 24); };
  WetShow.prototype.pages = function () { return Math.ceil(this.beats.length / this.per()); };
  WetShow.prototype.buttons = function () { var per = this.per(), paged = this.pages() > 1, from = Math.floor(this.hov / per) * per, st = Math.min(34, Math.floor((D.H - (paged ? 54 : 40)) / per));
    return this.beats.slice(from, from + per).map(function (bt, i) { return { x: 12, y: 26 + i * st, w: D.W - 24, h: st - 3, bt: bt, k: from + i }; }); }; // (rows tighter past six: ?isoshow's seven)
  WetShow.prototype.turn = function (d) { var per = this.per(), n = this.beats.length, pg = (Math.floor(this.hov / per) + d + this.pages()) % this.pages(); this.hov = Math.min(n - 1, pg * per); };
  WetShow.prototype.foot = function () { return { y: D.H - 28, h: 12, lx: D.W / 2 - 125, rx: D.W / 2 + 90, w: 40 }; };
  WetShow.prototype.update = function () {
    this.t++; var m = I.mouse;
    if (this.pending) { var p0 = this.pending; this.pending = null; this.run(p0); return; }
    var bs = this.buttons(), hit = m.inside ? bs.filter(function (q) { return m.x >= q.x && m.x < q.x + q.w && m.y >= q.y && m.y < q.y + q.h; })[0] : null;
    if (m.moved || m.click) this.hov = hit ? hit.k : this.hov;
    var n = this.beats.length; if (I.repeat('down')) this.hov = (this.hov + 1) % n; if (I.repeat('up')) this.hov = (this.hov - 1 + n) % n;
    if (this.pages() > 1) { var f = this.foot(), inF = m.inside && m.y >= f.y - 2 && m.y < f.y + f.h;
      if (I.repeat('right') || (m.click && inF && m.x >= f.rx && m.x < f.rx + f.w)) { D.sfx('cursor'); this.turn(1); return; }
      if (I.repeat('left') || (m.click && inF && m.x >= f.lx && m.x < f.lx + f.w)) { D.sfx('cursor'); this.turn(-1); return; } }
    if ((m.click && hit) || I.pressed('a')) { D.sfx('confirm'); this.run(hit ? hit.bt : this.beats[this.hov]); return; }
    if (I.pressed('b') || m.rclick) { D.scenes.length = 0; if (D.house && D.house.Title) D.push(new D.house.Title()); }
  };
  WetShow.prototype.draw = function (ctx) {
    var self = this, W8 = D.WIN8; ctx.fillStyle = '#0a0c22'; ctx.fillRect(0, 0, D.W, D.H);
    D.text(ctx, this.title || '{y}THE WET ON THE HOUSE, 10-22{/} -- a NEW GAME staged on the floor; the rest is yours (a show)', 10, 10, W8.text);
    this.buttons().forEach(function (q, k) {
      var on = q.k === self.hov; D.win8(ctx, q.x, q.y, q.w, q.h, on ? W8.sel : null);
      D.text(ctx, q.bt.label, q.x + 8, q.y + 3, on ? W8.gold : W8.text);
      var tight = q.h < 31; D.wrap(q.bt.note, q.w - 16).slice(0, q.h < 26 ? 1 : 2).forEach(function (l, i) { D.text(ctx, l, q.x + 8, q.y + (tight ? 11 : 12) + i * (tight ? 8 : 9), '#9c9cb4'); });
    });
    if (this.pages() > 1) { var f = this.foot(), pg = Math.floor(this.hov / this.per()) + 1;
      D.text(ctx, '{y}< BACK{/}', f.lx, f.y, W8.text); D.hint(ctx, 'page ' + pg + ' of ' + this.pages() + ' · ' + this.beats.length + ' beats', D.W / 2, f.y, '#9c9cb4', 'center'); D.text(ctx, '{y}NEXT >{/}', f.rx, f.y, W8.text); }
    D.hint(ctx, 'click a beat · on the floor: click to walk, E beside a thing · X: the title', D.W / 2, D.H - 12, '#9a96a8', 'center');
  };
  R.WetShow = WetShow;
  R.wetShow = function (q) { return new WetShow(q); };
})();
