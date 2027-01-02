/* DEEP16 — the fight's face and hands.
   Two menu styles over one set of commands, switched in the X/Esc menu: RING (a Secret of Mana-style ring of icons round
   the hero, the main one; the grid cursor at rest, the ring up on Q or E over the hero) and WINDOW (a Chrono
   Trigger-style command window with a pointing hand, up at rest, as there). RULED 09-27, Griz: the ring main, the window
   for those who'd rather; the first try's BAR of buttons dropped.
   The bottom bar has the portrait, HP and BARM -- bonus, action, reaction, move and its feet -- lit while there's one
   left, after the class; the keys; END TURN in its bottom-right corner.
   The overlay under the sprites: reach (blue), dash reach (paler), targets, templates, the aura ring, a flanking line;
   the cursor red where the current thing can't go; with HELP on, a rogue's hiding places tinted.
   Keys: arrows/WASD cursor along the grid (or the menu), E/Z confirm, X/Esc back (at rest: the menu), Q the ring,
   SPACE end turn, 1-9 commands, M/Tab the menu, C recentre, H help, -/= zoom. Mouse: hover, click, right-click
   inspect, the wheel zooms, middle-drag or the screen's edge (or past it) to look. */
'use strict';
(function () {
  var D = window.D16, I = D.input, G = D.grid, RU = D.rules, FX = D.fx;
  var UI = D.ui = {};
  var R = function (r, i) { var a = D.PAL.ramps[r]; return a[Math.min(i, a.length - 1)]; }; // (a step past a ramp's end is its last: R('moss', 3) and R('fire', 3) were undefined and the canvas kept the colour before -- the throw's near ring drawn white, 12-08, his "close ones looked white?")
  var BAR_Y = 226, DEFER = null, WCTX = null, WC = null;
  function worldCanvas(w, h) {
    if (!WC) WC = document.createElement('canvas');
    if (WC.width !== w || WC.height !== h) { WC.width = w; WC.height = h; }
    WC.getContext('2d').imageSmoothingEnabled = false;
    return WC;
  }
  var BX = 182, BP = 74;   // the bar's right-hand block (the keys, END TURN): its left edge, a cell's pitch

  // ------------------------------------------------------------------ options (a per-viewer convenience; the page works without storage)
  // RULED 09-27, Griz: the ring is the main menu, the window stays for those who'd rather; the bar's buttons are gone
  // (a saved 'bar' becomes the ring)
  // PACE (10-01, Griz: "if adjustable, slow down the ai-turn and message display times by 25%"): D.PACE, read by battle.js (Battle.prototype.pace) --
  // 1.25 by default; the M menu's PACE row cycles 1 / 1.25 / 1.5 and keeps it here with the rest; ?pace=1.5 in the address overrides it for that page only
  // END TURN ASKS (10-06, a pad player: "maybe a confirmation screen if you press end turn without having done anything? or have it available in settings to always
  // confirm end turn / only ask for confirmation if no other actions taken / never ask"; Griz: "yeah"): 'idle' asks only when nothing is done yet, the default
  UI.opts = { help: false, style: 'ring', mpStyle: 'ring2', autoEnd: true, pace: 1.25, confirmEnd: 'idle' };
  UI.PACES = [1, 1.25, 1.5, 2, 2.5, 3, 4]; // (2 to 4 slower still, 10-08, Griz: "Can you add me longer lag (greater AI speed variables in the option section of the menu)" -- js/menu.js PACES the same)
  UI.ASKS = ['idle', 'always', 'never'];
  UI.STYLES = ['ring', 'ring2', 'window'];
  try { var o0 = JSON.parse(window.localStorage.getItem('deep16.opts') || 'null'); if (o0) { if (o0.style === 'window' || o0.style === 'ring2') UI.opts.style = o0.style; if (UI.STYLES.indexOf(o0.mpStyle) >= 0) UI.opts.mpStyle = o0.mpStyle; if (o0.autoEnd === false) UI.opts.autoEnd = false; if (UI.PACES.indexOf(o0.pace) >= 0) UI.opts.pace = o0.pace; if (UI.ASKS.indexOf(o0.confirmEnd) >= 0) UI.opts.confirmEnd = o0.confirmEnd; if (UI.STYLES.indexOf(o0.menu) >= 0) UI.opts.menu = o0.menu; if (o0.scale >= 1 && o0.scale <= 9) UI.opts.scale = o0.scale | 0; if (o0.logFull) UI.opts.logFull = true; } } catch (e) { }
  // a unit in the air plays its sheet's `fly` row in place of its idle and walk (10-28, RULED, Griz: "1 yes"; the draw, unitObj; dev/bench16.js mode=fly1028)
  UI.aloftRow = function (u, anim) { return (anim === 'idle' || anim === 'walk') && D.spr.anim(u.sheet, 'fly') && G.aloft(u) ? 'fly' : anim; };
  UI.saveOpts = function () { try { window.localStorage.setItem('deep16.opts', JSON.stringify(UI.opts)); } catch (e) { } };
  // MENU TYPE (10-09, Griz: "a default 'menu type' select that is originally 'let the map decide' and overrides the mascots using Ring2 by default if it is set to ring 1"):
  // the 8-bit title's OPTIONS (js/menu.js) sets UI.opts.menu -- unset, LET THE MAP DECIDE (the classes their style, a Mascot game its own, RING2 by default); RING, RING2
  // or WINDOW, that menu in every fight, the Mascot games too. &menu= in the address still wins, for that page only (UI.urlMenu: not saved)
  var qs = /[?&]menu=(window|ring2|ring)/.exec(location.search); if (qs) UI.urlMenu = qs[1];
  // RING2 (10-08, Griz: "what if the first ring had 'actions' and 'bonuses' that colored the ring yellow and light blue when you click on them"; "menu option ring2 (default for
  // mpmon ...)"): the ring by cost -- see cmds2 below. A MASCOT GAME (a fight whose party holds a Mascot) keeps a menu setting of its own, UI.opts.mpStyle, RING2 by default;
  // RING chosen there is the old ring (10-08, Griz: "no no - mascot games default to menu setting of ring two, not an overwrite" -- a Mascot had been put on RING2 under RING,
  // whatever was chosen); any other fight reads UI.opts.style. Every read goes through UI.style(B), and the M menu's MENU STYLE row sets the one in force (js/menu.js)
  UI.mascotGame = function (B) {
    B = B || D.battle; if (!B || !B.units) return false;
    if (!B.uiMascots) B.uiMascots = B.units.some(function (w) { return w.cls === 'mpmon' && w.side === 'party'; }); // (kept once true: the Game Show's four come onto the field after its opening)
    return B.uiMascots;
  };
  UI.style = function (B) { var s = UI.urlMenu || (UI.STYLES.indexOf(UI.opts.menu) >= 0 ? UI.opts.menu : UI.mascotGame(B) ? UI.opts.mpStyle : UI.opts.style); return UI.STYLES.indexOf(s) >= 0 ? s : 'ring'; };
  UI.styleOf = function (u, B) { return UI.style(B); };
  D.PACE = UI.opts.pace;
  if (D.STREAM) D.PACE = UI.STREAM_PACE = 2.5; // (the stream, 10-07, Griz: "the AI to take its turns about half current speed" -- twice the 1.25 default, a starting value only: the M menu's PACE row still sets D.PACE (optsChanged, below) and nothing here is saved; ?pace= below still wins)
  var pq = /[?&]pace=([0-9.]+)/.exec(location.search); if (pq && +pq[1] >= 0.5 && +pq[1] <= 5) D.PACE = +pq[1];
  // at rest: WINDOW holds its command window up (as Chrono Trigger does); RING stands on the grid ready to walk, and
  // the ring comes up on E over the hero (where the cursor starts a turn), a click on him, or Q (Griz, 09-27)
  function rest() { return UI.style() === 'window' ? 'menu' : 'move'; }

  // ------------------------------------------------------------------ requests
  UI.onRequest = function (B, req) {
    if (req.turn) {
      var T = req.turn.turn;
      // a second swing waits on the grid only while there's a foe to take it at; else back to rest (walk, or the ring)
      // (and once after ACTION SURGE with a foe in reach -- 11-15, his record, the Hex's FREEMAN CHALLENGE: on MOVE, a click on the foe's upper body walked Barley past it into an
      // opportunity attack; his "build after the surge, they should be used to moving being up at turn start". The turn's start stays on MOVE)
      var surgeA = T.surgeUp && T.action > 0 && B.foeInReach(req.turn); T.surgeUp = false;
      B.tool = (T.attacksLeft || surgeA) && B.foeInReach(req.turn) ? 'attack' : B.nextTool || rest(); B.nextTool = null; B.cache = null; B.list = null; B.picks = []; B.spell = null;
      if (B.cmdSel == null || B.cmdFor !== req.turn) { B.cmdSel = 0; B.cmdFor = req.turn; B.ringA = null; }
      // on the ring, the grid gives way to it once there's nothing left there: no step to take, no swing at a foe in reach
      // (Griz, 09-27: all the movement spent, or the last blow struck, and the ring comes up by itself)
      if (UI.style(B) !== 'window' && B.tool === 'move' && gridDone(B, req.turn)) { B.tool = 'menu'; B.ringStill = false; }
      // READY's trigger asked (battle.js exec 'ready'): the wheel of what can be held for it
      // (WHEN? first, a ring of the eight triggers -- whenRing, 11-13 -- and on its pick the ring of what can be held; a trigger already named goes straight to that)
      if (B.readying && B.readying.who === req.turn) { B.tool = 'menu'; B.list = B.readying.trigger ? readyRing(B, req.turn) : whenRing(B, req.turn); B.ringB = null; B.ringStill = false; readyCard(B); }
      else B.readying = null;
    }
    B.readyAim = req.aim || null;
    if (req.aim) aimStart(B, req.aim);
    if (req.prompt) { B.sel = firstLive(req.prompt); if (!req.prompt.quiet) D.sfx('popup'); // (quiet: a readied thing's NOW / HOLD -- the `ready` ping is its sound, battle.js readySpring, 11-13)
      if (ringPrompt(B, req.prompt)) { B.list = promptRing(B, req.prompt, 0); B.ringB = null; B.ringStill = false; ringInView(B, req.prompt.who, B.list); } // (a choice among things on your own turn: on the ring -- THE POPUP RULE, ringPrompt below)
      if (req.prompt.pick && req.prompt.pick[0]) { var p0 = req.prompt.pick[0]; B.cursor = { x: p0.x, y: p0.y }; showCursor(B); } } // (a pick on the grid: the cursor on the first of them)
    if (req.prompt && req.prompt.squares && req.prompt.pick.length) { // (a pick of squares -- Rootdrag's drag, 10-30: the view on the middle of them, so none sits under the prompt's box)
      var pq = req.prompt.pick, mx = Math.round(pq.reduce(function (s, q) { return s + q.x; }, 0) / pq.length), my = Math.round(pq.reduce(function (s, q) { return s + q.y; }, 0) / pq.length);
      D.iso.lookAt(mx, my, G.map.gz(mx, my));
    }
    if (req.entry) B.entryT = B.t;
    if (req.scene) { // a cutscene beat: its clip starts with it, and the beat holds at least as long as the clip runs
      var sc = req.scene; sc.t = 0;
      if (sc.clip) { var a = D.clip(sc.clip); if (a) a.addEventListener('loadedmetadata', function () { if (isFinite(a.duration)) sc.frames = Math.max(sc.frames || 0, Math.ceil(a.duration * 60) + 40); }); }
    }
  };
  // FLIGHT AT A HEIGHT (the grid's rules §2.17; RULED 10-08 on the lane's lean, Griz: "Where the mousewheel becomes the vertical selection - yes"): while a flier's move is out --
  // the hand's turn, the move tool -- the wheel steps the layer it will fly at, 5 ft a step (PageUp/PageDown and [ ]; the pad's right stick up and down; the phone's ▲ ▼), and
  // the camera goes with it; the move's squares, its path and the cursor are drawn at that layer, and a click flies there (battle.js flyMove). Anywhere else the wheel zooms.
  // B.flyZ: the layer picked (null: where it is -- its own layer aloft, the surface on the ground)
  UI.flyer = function (B) { var u = B.req && B.req.turn; return u && B.tool === 'move' && G.winged(u) && u.turn ? u : null; };
  UI.layerZ = function (B, u) { if (B.flyZ != null && B.flyFor === u.id) return B.flyZ; return u.fz != null ? u.fz : null; };
  UI.stepLayer = function (B, d) {
    var u = UI.flyer(B); if (!u) return false;
    var cur = G.gzAt(u, u.x, u.y), z0 = UI.layerZ(B, u), top = G.flyTop(u), lo = G.map.loZ != null ? G.map.loZ : 0, z = (z0 != null ? z0 : cur) + d * G.LAYER();
    if (z > top || z < lo) { D.sfx('error'); return false; }
    // (a rise or a sink is paid from the move: none it cannot pay -- Griz, 10-08, on the pane: "Using movement/fly speed, and shift+wheel doing nothing if fly speed = 0?")
    if (G.feetUp(z - cur) > u.turn.move && Math.abs(z - cur) > Math.abs((z0 != null ? z0 : cur) - cur)) { D.sfx('error'); return false; }
    B.flyZ = z === cur && u.fz == null ? null : z; B.flyFor = u.id; B.cache = null;
    D.iso.cam.y -= z - (z0 != null ? z0 : cur); D.sfx('cursor'); // (the view up or down by the height alone: the square under the mouse stays under it -- iso.center draws a height that much higher)
    var up = (z - G.groundAt(u, u.x, u.y)) / G.map.def.step * 2.5;
    B.card(['{c}FLY{/} ' + (B.flyZ == null ? 'on the ground' : up > 0 ? Math.round(up) + ' ft up' : Math.round(-up) + ' ft down') + '  {g}(Shift+wheel, PgUp/PgDn or [ ]: 5 ft a step; a rise or a sink costs its feet; LAND on the ring){/}'], 160, 'fly-layer');
    return true;
  };
  // AN AREA AIMED AT A HEIGHT (the grid's rules §2.19, areas by height, 10-15): while a sphere, a cube, a cone or a line is aimed where height can matter (G.tall), the same keys
  // as a flier's layer -- Shift+wheel, PgUp/PgDn, [ ] -- lift the point it is aimed at 5 ft a step, from the ground under the cursor to the ceiling there (SRD 5.1: "a point
  // you choose"). B.aimZ, absolute px, kept for the spell aimed (B.aimFor); null: the point M.aimZ picks -- the one aloft over the square, else the ground (js/magic.js)
  UI.aimer = function (B) { var u = B.req && B.req.turn, S = B.spell; return u && B.tool === 'spell' && S && S.g && /^(sphere|cube|cone|line)$/.test(S.g.shape) && !S.g.ground ? u : null; }; // (on any floor since 12-08, his "and when we detonate in air ...": the SRD's point in space)
  UI.aimZ = function (B, x, y) { return B.aimFor === B.spell && B.aimZ != null ? Math.max(B.aimZ, G.map.gz(x, y)) : undefined; };
  // ... and the same area aimed where height cannot matter (no one aloft, the floor flat): the height keys say why the point stays on the ground (the fold's 2(a), 10-21 night,
  // his 10-17 "setting target altitude only works when flying" -- by design, the lean kept: a hint card)
  UI.aimFlat = function (B) { var u = B.req && B.req.turn, S = B.spell; return u && B.tool === 'spell' && S && S.g && /^(sphere|cube|cone|line)$/.test(S.g.shape) && !S.g.ground && false ? u : null; }; // (never since 12-08: the keys lift the point on any floor, UI.aimer -- his "it feels like it's making excuses")
  // AN AREA'S PREVIEW BY HEIGHT (the fold's 2(c), 10-21 night, his 10-17 "show all effected squares when targeting altitude?"): the tint lies on the squares where one standing
  // there would be caught -- not every column the area passes through at any height (a Cone of Cold tilted down from 20 ft up tinted the nearest goblin's square and passed over
  // him); whoever it catches is outlined, and one caught in the air (aloft, or clinging up a face) is ringed where it is. Flat and no one aloft: every square, as ever
  UI.areaShow = function (B, u, g, cx, cy) {
    var sqA = D.magic.area(u, g, cx, cy, UI.aimZ(B, cx, cy)), st = G.map.def.step, tint = sqA;
    if (sqA.inZ) tint = sqA.filter(function (q) { var lo = G.map.gz(q[0], q[1]); return sqA.inZ(q[0], q[1], lo, lo + G.bodyH({ size: 1 }) * st); });
    var caught = sqA.inZ ? B.units.filter(function (w) { return G.present(w) && !w.object && G.inArea(w, sqA); }) : [];
    return { sq: sqA, tint: tint, caught: caught, air: caught.filter(function (w) { return G.aloft(w) || !!(w.hang && G.hanging(w)); }) };
  };
  // the layers an area fills, for its preview: [{ x, y, z }] -- z the top of each 5-ft layer of the square's column the area takes, in drawing px. By height where it reads by
  // height (sq.inZ); on a flat floor a sphere, a cube or a cylinder from the ground at its point (js/magic.js M.byHeight, for the drawing only: a flat floor's rules are as ever);
  // a cone or a line on a flat floor, none (12-08). A sphere's square is in a layer when the sphere takes the layer's MIDDLE there, not any part of it (2026-12-21, the grid seat
  // grid-1221, his card eyes-area-heights-1208: "looks more like a column"): 20 ft of it narrows 19.8, 18.5, 15.6, 9.7 ft from its point, where any part gave 20, 19.4, 17.3, 13.2.
  // The drawing only, here and in the blast (FX.bloom, js/fx.js): who is caught is sq.inZ's, as ever
  UI.areaLayers = function (g, sq, cx, cy) {
    var inZ = sq.inZ, LY = G.LAYER(), out = [], ball = g.shape === 'sphere' && !g.tall;
    if (!inZ && /^(sphere|cube)$/.test(g.shape) && !g.ground && D.magic.byHeight) inZ = D.magic.byHeight(sq.slice(), g, cx, cy, G.map.gz(cx, cy)).inZ;
    if (!inZ || g.ground) return out;
    sq.forEach(function (q) {
      var g0 = G.map.gz(q[0], q[1]), top = G.ceilAt({ x: q[0], y: q[1], size: 1 }, q[0], q[1]);
      for (var L = 0; L < 24; L++) { var z0 = g0 + L * LY; if (z0 + LY > top + 0.5) break; if (ball ? inZ(q[0], q[1], z0 + LY / 2, z0 + LY / 2) : inZ(q[0], q[1], z0 + 0.5, z0 + LY - 0.5)) out.push({ x: q[0], y: q[1], z: z0 + LY }); }
    });
    return out;
  };
  UI.flatHint = function (B) { D.sfx('error'); B.card(['{c}AIM{/} on the ground  {g}(the height keys aim up only while someone is aloft, or on a floor that rises 10 ft){/}'], 200, 'aim-layer'); };
  UI.stepAim = function (B, d) {
    var u = UI.aimer(B); if (!u || !B.cursor) return false;
    var x = B.cursor.x, y = B.cursor.y, g = B.spell.g, gz = G.map.gz(x, y), z0 = UI.aimZ(B, x, y), cur = z0 != null ? z0 : D.magic.aimZ(g, x, y), z = cur + d * G.LAYER(), top = G.ceilAt({ x: x, y: y, size: 1 }, x, y);
    if (z > top || z < gz - 0.5) { D.sfx('error'); return false; }
    B.aimZ = z; B.aimFor = B.spell; D.sfx('cursor');
    var up = Math.round((z - gz) / G.map.def.step * 2.5);
    B.card(['{c}AIM{/} ' + (up > 0 ? up + ' ft up' : 'on the ground') + '  {g}(Shift+wheel, PgUp/PgDn or [ ]: the point 5 ft a step){/}'], 160, 'aim-layer');
    return true;
  };
  // A CLIMBER'S HEIGHT ON A FACE (the grid's rules §2.18; 10-08, Griz: "gonna need spiders wall climb similar"; built 10-15): one with a climb speed, its move out on a map with
  // faces to climb, picks the height to stop at on the face its walk ends on as a flier picks its layer -- Shift+wheel, PgUp/PgDn, [ ] -- 5 ft a step over the ground at the
  // face's foot; the walk climbs to it and clings there (battle.js moveAlong's climbZ). Clinging, the same keys pick a height on its own face, and a click on itself climbs
  // there (battle.js clingTo). B.climbZ, absolute px, for that face only (B.climbFor, B.climbAt); null: the whole face, as before
  UI.climber = function (B) { var u = B.req && B.req.turn; return u && B.tool === 'move' && u.turn && u.climbs && !G.winged(u) && G.map && G.map.def && G.map.def.climb ? u : null; };
  // a clinger on its face (art 118, 12-08, tools/clingrow.py): one hanging on a face (u.hang.face, G.hanging) whose sheet has a `cling` row -- still, or climbing its column
  // of the face from one height to another (battle.js clingTo's tween, on its own square) -- is drawn on the face's edge, not out on its foot square, turned to the face:
  // { f, dx, dy }, f the facing toward the face (NE on a cliff's lower-left face, the row as drawn; NW on the lower-right, its mirror; another the nearer of the two,
  // sprites.js `drawn`), dx dy the screen step from its footprint's centre to the edge. Not walking along the face at a height: that is the grid's rules lane's
  UI.clingAt = function (B, u) {
    var h = u && u.hang;
    if (!h || !h.face || !h.foot || !G.hanging(u) || !D.spr.anim(u.sheet, 'cling')) return null;
    if (u.tween && (u.tween.fx !== u.x || u.tween.fy !== u.y) && u.tween.mode !== 'face') return null; // (stepping onto the face from another square: its walk, till it hangs; along the face at its height -- 'face', battle.js faceWalk, 12-09 -- the cling's loop, on the face)
    var s = u.size || 1, cx = u.x + (s - 1) / 2, cy = u.y + (s - 1) / 2, ddx = Math.sign(h.face[0] - h.foot[0]), ddy = Math.sign(h.face[1] - h.foot[1]);
    if (!ddx && !ddy) return null;
    var c0 = D.iso.center(cx, cy, 0), c1 = D.iso.center(ddx ? cx + ddx * s / 2 : cx, ddy ? cy + ddy * s / 2 : cy, 0), s0 = D.iso.toScreen(c0.x, c0.y), s1 = D.iso.toScreen(c1.x, c1.y);
    return { f: D.spr.facingFor(ddx, ddy), dx: s1.x - s0.x, dy: s1.y - s0.y };
  };
  // the face a walk to (x, y) ends on -- its foot square, its ground and its top -- or, at the climber's own square, the face it clings to; null: no face there
  UI.climbFace = function (B, u, x, y) {
    var st = G.map.def.step;
    if (x === u.x && y === u.y) { var h = u.hang; if (h && h.face && G.hanging(u) && !(B.faceAim && B.faceAim.foot[0] === x && B.faceAim.foot[1] === y && (B.faceAim.face[0] !== h.face[0] || B.faceAim.face[1] !== h.face[1]))) return { foot: h.foot, zF: G.groundAt(u, u.x, u.y), zT: G.map.gz(h.face[0], h.face[1]), cling: true, key: 'c' + h.face }; return UI.footFace(B, u, x, y); }
    var rcF = reachCache(B, u), e = rcF.move[x + ',' + y]; if (!e || !e.stand || !e.prev || (rcF.face && rcF.face[x + ',' + y])) return UI.footFace(B, u, x, y);
    var pp = e.prev.split(',').map(Number), zP = G.groundAt(u, pp[0], pp[1]), zC = G.groundAt(u, x, y);
    if (zC - zP > st) return { foot: pp, zF: zP, zT: zC, up: true, key: x + ',' + y };
    if (zP - zC > st) return { foot: [x, y], zF: zC, zT: zP, up: false, key: x + ',' + y };
    return UI.footFace(B, u, x, y);
  };
  // A FACE PICKED AT ITS FOOT (12-09, Griz: "the climbing up the wall only works if you can target a 'top' of that wall"): a square with a face beside it, 10 ft or more of it, is a
  // place to start a climb from -- the face the mouse is on (B.faceAim, UI.facePick), else the first of the faces the camera shows (the lower-left, then the lower-right), else any;
  // Shift+wheel there picks the height, and the click walks to the foot and climbs (battle.js faceClimb). The top need not be a square it could stand on
  UI.footFace = function (B, u, x, y) {
    var s = G.map.at(x, y); if (!s || !s.open) return null;
    var zF = G.groundAt(u, x, y), L = G.LAYER(), aim = B.faceAim && B.faceAim.foot[0] === x && B.faceAim.foot[1] === y ? B.faceAim : null;
    var ways = aim ? [[Math.sign(aim.face[0] - x), Math.sign(aim.face[1] - y)]] : G.FACE_DIRS;
    for (var i = 0; i < ways.length; i++) {
      var fa = G.faceAt(u, x, y, zF + L, ways[i], false); if (!fa) continue;
      var zT = Infinity; G.foot(u, x, y).forEach(function (p) { var q = [p[0] + ways[i][0], p[1] + ways[i][1]]; if (G.foot(u, x, y).some(function (r) { return r[0] === q[0] && r[1] === q[1]; })) return; zT = Math.min(zT, G.map.gz(q[0], q[1])); });
      if (zT - zF < 2 * L) continue; // (10 ft of face at the least: room for a cling 5 ft up and 5 ft under the top)
      return { foot: [x, y], zF: zF, zT: zT, up: true, atFoot: true, face: fa.face, key: 'f' + x + ',' + y + ':' + fa.face };
    }
    return null;
  };
  // the mouse on a face (12-09; the lean of 12-08's item 13, "the cursor on the face, its height read off where the mouse is up the face's column"): of the faces the camera shows
  // -- a lower-left (its foot one square on in y) or a lower-right (in x) -- the front-most whose drawn side holds the point: { foot, face, z }, z the height under the mouse on a
  // 5 ft mark over the foot's ground, 5 ft up at the least and 5 ft under the top at the most; null when the mouse is on no face
  UI.facePick = function (B, u, mx, my) {
    var m = G.map, iso = D.iso, L = G.LAYER(), best = null, bk = -1;
    for (var i = 0; i < m.sq.length; i++) {
      var s = m.sq[i]; if (!s.open) continue;
      for (var j = 0; j < 2; j++) {
        var fx = s.x + (j ? 1 : 0), fy = s.y + (j ? 0 : 1), fs = m.at(fx, fy); if (!fs || !fs.open) continue;
        var zF = m.gz(fx, fy), zT = s.gz; if (zT - zF < 2 * L || fx + fy <= bk) continue;
        var ex = j ? s.x + 0.5 : s.x, ey = j ? s.y : s.y + 0.5, ax = j ? 0 : 0.5, ay = j ? 0.5 : 0; // (the shared edge's middle, and half of it along)
        var c0 = iso.center(ex - ax, ey - ay, zF), c1 = iso.center(ex + ax, ey + ay, zF), cH = iso.center(ex - ax, ey - ay, zF + 10), p0 = iso.toScreen(c0.x, c0.y), p1 = iso.toScreen(c1.x, c1.y), pH = iso.toScreen(cH.x, cH.y);
        if (p1.x === p0.x) continue; var t = (mx - p0.x) / (p1.x - p0.x); if (t < 0 || t > 1) continue;
        var yG = p0.y + (p1.y - p0.y) * t, per = (p0.y - pH.y) / 10; if (per <= 0) continue;
        var zM = zF + (yG - my) / per; if (zM <= zF || zM >= zT) continue;
        var foot = (u.size || 1) > 1 && j === 0 && !G.faceAt(u, fx, fy, zF + L, [0, -1], false) ? [fx - 1, fy] : (u.size || 1) > 1 && j === 1 && !G.faceAt(u, fx, fy, zF + L, [-1, 0], false) ? [fx, fy - 1] : [fx, fy];
        var z = zF + Math.round((zM - zF) / L) * L; z = Math.max(zF + L, Math.min(zT - L, z));
        bk = fx + fy; best = { foot: foot, face: [s.x, s.y], z: z };
      }
    }
    return best;
  };
  // the mouse's face (UI.facePick) made the climb's pick: the foot the cursor, the height under the mouse the height picked (B.climbZ, as Shift+wheel sets it), the face kept in
  // B.faceAim so the foot's face is the one under the mouse; off every face, a pick the mouse made is let go (one Shift+wheel made stays)
  UI.aimFace = function (B, u, fp) {
    if (!fp || UI.climber(B) !== u) { if (B.faceAim && B.faceAim.mouse) { B.faceAim = null; if (B.climbFor === u.id && B.climbZ != null) { B.climbZ = null; B.cache = null; } } return; }
    B.faceAim = { foot: fp.foot, face: fp.face, mouse: true };
    var f = UI.climbFace(B, u, fp.foot[0], fp.foot[1]), L = G.LAYER(); if (!f || !(f.atFoot || f.cling)) { B.faceAim = null; return; }
    var z = Math.max(f.zF + L, Math.min(f.zT - L, f.zF + Math.round((fp.z - f.zF) / L) * L));
    if (B.climbZ !== z || B.climbAt !== f.key) { B.climbZ = z; B.climbFor = u.id; B.climbAt = f.key; B.cache = null; }
  };
  // CLINGING: WHAT A CLICK THERE DOES (12-19, the grid seat grid-1219, his card eyes-wallwalk-crawl-1210: "can we get the highlight with dot we get for ground move?" and "can't tell
  // if you'll go down or to a spot around the corner"): 'along' -- a square the face walk reaches at the cling's height, round a corner too (G.faceReach; battle.js faceWalk takes the
  // click) -- or 'down', a square the ground move reaches, climbed down to and walked; null, neither (its own square, nowhere, or a height picked on a face: the climb's own word)
  UI.clinging = function (B, u) { return !!(u && UI.climber(B) === u && u.hang && u.hang.face && G.hanging(u) && u.spiderClimb && !u.conds.restrained); };
  UI.clingWay = function (B, u, x, y) {
    if (!UI.clinging(B, u) || (x === u.x && y === u.y) || UI.climbPick(B, u, x, y) != null) return null;
    var rc = reachCache(B, u); if (rc.face && rc.face[x + ',' + y]) return 'along';
    var e = rc.move[x + ',' + y] || (rc.dash && rc.dash[x + ',' + y]); return e && e.stand ? 'down' : null;
  };
  // the square under the mouse at the cling's height, when the face walk reaches it (UI.hoverPick)
  UI.clingSq = function (B, u, mx, my) {
    if (!UI.clinging(B, u)) return null; var rc = reachCache(B, u); if (!rc.face) return null;
    var t = D.iso.pickAt(mx, my, u.hang.z); return t && rc.face[t.x + ',' + t.y] ? { x: t.x, y: t.y } : null;
  };
  // the height picked, if it is for this face and part way up it
  UI.climbPick = function (B, u, x, y) { if (B.climbFor !== u.id || B.climbZ == null) return null; var f = UI.climbFace(B, u, x, y); return f && f.key === B.climbAt && B.climbZ > f.zF + 0.5 && B.climbZ < f.zT - 0.5 ? B.climbZ : null; };
  UI.stepClimb = function (B, d) {
    var u = UI.climber(B); if (!u || !B.cursor) return false;
    var f = UI.climbFace(B, u, B.cursor.x, B.cursor.y), L = G.LAYER();
    // (like fly, 12-09 -- Griz: "it should kind of work like fly (if you're next to a wall) - right now running up next to a wall and shift-wheel just beeps at you": no face where the
    // cursor is, the wheel takes the face beside the climber itself -- its own square, the cursor brought to it, a click or E there climbs)
    if (!f && !(B.cursor.x === u.x && B.cursor.y === u.y)) { var fS = UI.climbFace(B, u, u.x, u.y); if (fS) { f = fS; B.cursor.x = u.x; B.cursor.y = u.y; } }
    if (!f) { D.sfx('error'); B.card(['{c}CLIMB{/}  {g}point at a square up or down a face, or at yourself on one, to pick the height (Shift+wheel){/}'], 160, 'climb-layer'); return false; }
    var z0 = UI.climbPick(B, u, B.cursor.x, B.cursor.y), cur = z0 != null ? z0 : f.cling ? u.hang.z : f.zT, z =f.zF + Math.round((cur - f.zF) / L) * L + d * L;
    // (the wheel's way is the climb's way, 12-08, his card eyes-climb-layer-1015: "downwheel seems to make it go up". Up a face, nothing picked is the whole face -- to the
    // top -- and a step down from 5 ft up, or from the foot, went back to it: the card said "to the top" on a turn of the wheel down. Up a face the wheel now starts at the
    // top: down lowers the stop 5 ft a step, up raises it, and past the last step up is the whole climb again; below the first step, nothing. Down a face, as before)
    if (f.atFoot) { // (a face picked at its foot, 12-09: up from the ground 5 ft a step, to 5 ft under its top; down past the first step, nothing picked -- the walk to the foot)
      z = f.zF + Math.round(((z0 != null ? z0 : f.zF) - f.zF) / L) * L + d * L;
      if (z <= f.zF + 0.5) z = null; else if (z > f.zT - L + 0.5) { D.sfx('error'); return false; }
    } else if (f.up && !f.cling) {
      if (z0 == null && d > 0) { D.sfx('error'); return false; } // (the whole face picked already: nothing higher)
      if (z >= f.zT - 0.5) z = null; // (past the last step up: the whole face, to the top)
      else if (z <= f.zF + 0.5) { D.sfx('error'); return false; } // (below the first step: the foot -- stay as picked)
    } else {
      if (z <= f.zF + 0.5) z = null; // (back to the ground: the whole face)
      if (z != null && (z >= f.zT - 0.5 || z < f.zF - 0.5)) { D.sfx('error'); return false; }
    }
    B.climbZ = z; B.climbFor = u.id; B.climbAt = f.key; B.cache = null; D.sfx('cursor');
    B.card(['{c}CLIMB{/} ' + (z == null ? (f.cling ? 'where it clings' : f.atFoot ? 'not: the walk to its foot' : f.up ? 'to the top' : 'to the ground') : Math.round((z - f.zF) / G.map.def.step * 2.5) + ' ft up the face, and cling there') + '  {g}(Shift+wheel, PgUp/PgDn or [ ]: 5 ft a step){/}'], 160, 'climb-layer');
    return true;
  };
  function reachCache(B, u) {
    var T = u.turn, key = u.x + ',' + u.y + ',' + T.move + ',' + T.action + ',' + T.bonus + ',' + T.attacksLeft + ',' + B.units.map(function (w) { return w.x + ':' + w.y + ':' + (w.dead || w.hp <= 0 ? 0 : RU.canAct(w) ? 1 : 2) + (w.ethereal ? 'e' : ''); }).join(';') + (B.webs || []).length;
    if (B.cache && B.cache.key === key) return B.cache;
    var lz = UI.flyer(B) === u ? UI.layerZ(B, u) : null; if (lz != null) { key += ',fly' + lz; if (B.cache && B.cache.key === key) return B.cache; var dashL = u.conds.restrained ? 0 : D.Battle.dashFeet(u) * D.Battle.dashes(u).length; B.cache = { key: key, move: G.flyReach(u, lz, T.move), dash: dashL ? G.flyReach(u, lz, T.move + dashL) : null, hide: null, layer: lz }; return B.cache; } // (flight at a height, 10-08: the move at the layer, and the dash's ring at it -- SRD 5.1 Dash, "extra movement ... equals your speed", flying as walking)
    var held = !!u.conds.restrained, dash = held ? 0 : D.Battle.dashFeet(u) * D.Battle.dashes(u).length; // (both dashes, where it has both: 10-04 -- the action's and a Cunning Action's)
    B.cache = { key: key + (held ? ',held' : ''), move: G.reach(u, held ? 0 : T.move), dash: dash ? G.reach(u, T.move + dash) : null, hide: null, face: !held && u.climbs && u.hang && u.hang.face && G.hanging(u) ? G.faceReach(u, T.move) : null }; // (face: along the face it clings to, at its height -- G.faceReach, 12-09)
    return B.cache;
  }
  // FRIGHTENED (SRD 5.1: "can't willingly move closer to the source of its fear" -- grid.js G.stepCost): the squares this turn's move, or its dash, would reach but for the
  // fear -- exactly the ones the rule refuses -- drawn in the fear's own colour, the {p} its tag shows in (10-29, his "when can't go to square because frightened, highlight in
  // frightened color"). { 'x,y': step } -- none while the one it fears is down or gone, or held fast; a flier's at its layer, by its flight (G.flyReach -- the fear holds a
  // flier too since 10-29 later, grid.js G.stepCost)
  var FEAR_COL = '#f878f8';
  function fearOf(B, u) { var fr = u.conds && u.conds.frightened, src = fr && fr.by ? B.units.filter(function (w) { return w.id === fr.by; })[0] : null; return src && G.standing(src) ? src : null; }
  function fearSquares(B, u) {
    var rc = reachCache(B, u);
    if (rc.fear) return rc.fear;
    rc.fear = {};
    if (!fearOf(B, u) || u.conds.restrained) return rc.fear;
    var bud = u.turn.move + (rc.dash ? D.Battle.dashFeet(u) * D.Battle.dashes(u).length : 0), all = rc.layer != null ? G.flyReach(u, rc.layer, bud, { fearless: true }) : G.reach(u, bud, { fearless: true });
    Object.keys(all).forEach(function (k) { var e = all[k]; if (e.stand && e.cost > 0 && !(rc.move[k] && rc.move[k].stand) && !(rc.dash && rc.dash[k] && rc.dash[k].stand)) rc.fear[k] = e; });
    return rc.fear;
  }
  UI.fearSquares = fearSquares; // (dev/bench16.js gridclicks1029)
  // a rogue's places to try hiding: squares she can reach where no foe sees her clearly -- cover, the dark, its eyes (battle.js seenBy, the
  // same question the HIDE roll asks: 10-01b, Griz: "I think I'm getting conflicting rogue-hiding hints")
  function hideSpots(B, u) {
    var rc = reachCache(B, u);
    if (rc.hide) return rc.hide;
    var foes = B.units.filter(function (w) { return G.hostile(u, w) && G.standing(w) && RU.canAct(w); });
    rc.hide = {};
    [rc.move, rc.dash || {}].forEach(function (m) {
      Object.keys(m).forEach(function (k) {
        var e = m[k]; if (!e.stand || rc.hide[k] != null) return;
        // (she, standing there: moved there for the look and back -- a stand-in left her real body on her own square as cover, so the squares behind her
        // tinted as hiding places a foe saw plainly; the rogue runner's find, 10-01c)
        var ox = u.x, oy = u.y; u.x = e.x; u.y = e.y;
        try { rc.hide[k] = foes.every(function (f) { var n = B.nearOf(f, u); return !n || !n.bonus; }); } finally { u.x = ox; u.y = oy; }
      });
    });
    return rc.hide;
  }

  // the squares she can reach (and her own) from which she'd flank a foe with an ally on its far side: { 'x,y': [{ foe, ally }] }
  function flankSpots(B, u) {
    var rc = reachCache(B, u);
    if (rc.flank) return rc.flank;
    var foes = B.units.filter(function (w) { return G.hostile(u, w) && G.standing(w) && !w.dead && w.hp > 0; }), out = {};
    var sq = [[u.x, u.y]];
    Object.keys(rc.move).forEach(function (k) { var e = rc.move[k]; if (e.stand) sq.push([e.x, e.y]); });
    sq.forEach(function (q) {
      var got = [];
      foes.forEach(function (f) { if (G.dist(u, f, q[0], q[1]) > 5) return; var a = G.flank(u, f, q[0], q[1]); if (a) got.push({ foe: f, ally: a }); });
      if (got.length) out[q[0] + ',' + q[1]] = got;
    });
    return (rc.flank = out);
  }
  UI.flankSpots = flankSpots;

  // ------------------------------------------------------------------ the commands a style shows (window and ring add MOVE and END TURN)
  // the top of the menu: MOVE, ATTACK, (HIDE), (BREAK FREE), SPELLS, SKILLS, ITEM, ACTIONS, END TURN. SKILLS gathers the
  // class features that spend something (the 8-bit game's SKILL: Lay on Hands, Sacred Weapon, Second Wind, Action
  // Surge); ACTIONS the plain ones anyone has (Dash, Disengage, Dodge, Help), the same four for everyone, the rogue's
  // Dash and Disengage being her Cunning Action's -- Griz, 09-27. The rogue's HIDE is on the first ring (09-27 again)
  var SKILLS = { lay: 1, sacred: 1, secondwind: 1, surge: 1, ignite: 1, douse: 1 }, ACTIONS = { search: 1, dash: 1, disengage: 1, cdash: 1, cdisengage: 1, dodge: 1, help: 1, ready: 1, leave: 1, droptorch: 1, throwtorch: 1, dousetorch: 1, pickuptorch: 1, throw: 1, hooddown: 1, hoodup: 1, putaway: 1, drawweapon: 1, drawoffhand: 1, grapple: 1, shove: 1, letgo: 1, pin: 1, endconc: 1 }; // (endconc: END <the spell held>, free, beside LET GO -- 10-17) // (grapple, letgo: a hero's grapple with DODGE and HELP -- RULED 10-15) // (putaway, drawweapon: the weapon put away and drawn, 10-05) // (ready: the Ready action, 10-02 -- battle.js exec 'ready')
  function group(id, label, list) {
    return { id: id, label: label, cost: '', ok: list.some(function (x) { return x.ok; }), why: 'nothing there to do now', sub: id, icon: id, items: list };
  }
  // the wizard's cantrip in the swing's place on the first ring, his staff among the ACTIONS (Griz, 09-28: "put Aurdin's attack
  // in with his 'dodge/dash' and the default wizard cantrip ... on the first ring where it was ... still keep it in [the] list")
  // the bread and butter on the first ring for the rest (10-01c, Griz: "For classes other than rogue (hide) and wizard (fire bolt) we should do like we did for them
  // and have the bread & butter go-to on the first ring ... warlocks probably their attack cantrip, etc) - test like warlock bugbear help reveal what should be on
  // the ring"): the ring survey (dev/bench16.js mode=ringsurvey: each class alone against a brute and a pack at 1, 3, 5 and 9, what its tactics reach for, by the share
  // of its turns) -- QUICK: the cantrip in the swing's place, its weapon among the ACTIONS, where the weapon goes unused (the warlock's Eldritch Blast 58-71% from 3 --
  // at 1, before Agonizing Blast, its crossbow 89%; the sorcerer's Fire Bolt 54-88% from 5; the druid's Produce Flame, the druid never swinging); BESIDE: by the swing,
  // where the weapon still earns its keep early (the cleric's Sacred Flame 42-57% from 5, the mace 47% at 1; the bard's Vicious Mockery 23-48% from 5, the rapier 71%
  // at 1; the ranger's Hunter's Mark, a bonus action, 67-73% from 5, the longbow its action); FRONT: the feature a martial opens or follows with, out of SKILLS
  // (the barbarian's RAGE; the monk's BONUS STRIKE / FLURRY OF BLOWS, its Unarmed Strike a third to two thirds of its turns). The fighter, the paladin and the rogue
  // swing first already (Greatsword 72-91%, Longsword 62-84%, Rapier 71-92%; the rogue's HIDE beside it)
  var QUICK = { wizard: 'firebolt', sorcerer: 'firebolt', warlock: 'eldritchblast' };
  var BESIDE = { cleric: 'sacredflame', bard: 'viciousmockery', ranger: 'huntersmark', druid: 'produceflame' }; // (the druid moved here from QUICK the same day: taught Shillelagh, it smacks with the staff on three turns in four at 1 -- the druid runner, 10-01c)
  var FRONT = { barbarian: 'rage', monk: 'flurry' };
  // AGAIN: a spell up and used again -- the Spiritual Weapon's swing, a beam moved, Heat Metal's flare, the next bolt (e.g.again: js/magic.js M.list) -- on the
  // first ring while it holds (10-01c, Griz: "how crowded is clerics first ring? it wouldn't appear until SW was cast but could be added on these grounds once it
  // was cast"): the survey's cleric swings its weapon on three turns in four from 3 (a bonus action), the bard's flare and the druid's beam are the same kind
  function againSpell(B, u) {
    if (u.guest) return null;
    var e = D.magic.list(B, u).filter(function (x) { return x.g && x.g.again; })[0];
    return e ? Object.assign(e, { kind: 'spell', label: e.name.toUpperCase(), quick: true }) : null;
  }
  // (a Mascot's own cantrip BESIDE its ATTACK -- Rascal's Fire Bolt, 10-07, Griz: "keep the fight on the ring, but as his only spell no reason to be 3 clicks deep";
  // by the cantrip its build knows, js/mpmon.js, so one without a cantrip gets nothing here)
  function quickSpell(B, u, map) {
    var id = !u.guest && ((map || QUICK)[u.cls] || (map === BESIDE && u.cls === 'mpmon' && (u.known || [])[0])), e = id && D.magic.list(B, u).filter(function (x) { return x.id === id; })[0];
    return e ? Object.assign(e, { kind: 'spell', label: e.name.toUpperCase(), quick: true }) : null;
  }
  // the Channel Divinity's options, one list of their own beside SPELLS (RULED 09-30, Griz: "should the channel divinity be a button similar to
  // spells?" -- "yes"): they draw on one use (u.feats.channel), and the list says how many are left
  // (greenagain, feedthem: the Oath of the Green Return's -- GREEN AGAIN and the free FEED THEM toggle beside it, RULED 2026-11-24, Griz: "Toggle the feed them as free action channel
  // divinity ring"; GREEN AGAIN had sat under SKILLS since 10-30, against this list's rule -- js/features.js F.commands)
  var CHANNEL = { sacred: 1, turnundead: 1, turnunholy: 1, preservelife: 1, doubling: 1, showing: 1, holddoor: 1, greenagain: 1, feedthem: 1, markdebt: 1 }; // (markdebt: the Oath of the Ledger's, 2027-01-01; its CALL IT IN stands on the wheel itself)
  // A TAB WITH ONLY A FREE TOGGLE TO FLIP (2026-11-26, Griz, on the Green Return's FEED THEM: ASK / HOLD: "makes it look like you can channel divinity when you can't", then "a
  // different form of highlight when the only thing to do in channel divinity tab is flip a free toggle?"): every entry that can be picked costs nothing ('F') -- the tab is
  // marked `toggleOnly` and priced free, and the ring and the list draw it apart from one with a Channel Divinity to spend (a dashed rim at part strength; a dimmer name)
  function chanFree(cd) { var live = cd.filter(function (x) { return x.ok; }); return live.length > 0 && live.every(function (x) { return x.cost === 'F'; }); }
  function chanCost(cd) { var live = cd.filter(function (x) { return x.ok; }); return chanFree(cd) ? 'F' : live.length && live.every(function (x) { return x.cost === 'B'; }) ? 'B' : 'A'; } // (the tab's price: a bonus action where that is all it has to offer -- MARK THE DEBT, 2027-01-01)
  // the PLAYS, a tab of their own as CHANNEL DIVINITY is (RULED 2026-11-20, Griz: "Rather than a hit reaction, a chosen move?", "3 - agreed, doe plays get their own tab like
  // channel divinity or something?"): the Drillyard's plays readied before the swing, CALL THE MARK, and Soldiering's WHEEL -- js/features.js F.playCommands. The tab counts the openings
  var PLAYS = { callmark: 1, play_pinshield: 1, play_bind: 1, play_breakstride: 1, play_takelegs: 1, play_spook: 1, play_wheel: 1 }; // (the Ledger's two on-hit plays, 11-25)
  function playsTab(u, pl) { var dr = D.features && D.features.drill && D.features.drill(u), left = (u.feats && u.feats.openings) || 0, on = pl.some(function (x) { return / \(READIED\)$/.test(x.label); });
    return { id: 'plays', label: 'PLAYS' + (dr ? ' (' + left + ')' : '') + (on ? ' *' : ''), cost: 'F', ok: pl.some(function (x) { return x.ok; }), why: dr && !left ? 'no openings left (a short rest)' : 'nothing to ready now', sub: 'plays', icon: 'attack', items: pl, note: 'readied before the swing, carried out on the hit' }; }
  // a command's `front` (10-08): true puts it on the first ring whatever its state (DENIM DAMAGE), 'live' only while it can be used (MONKEY FLURRY -- 10-07, Griz: "put denny's flurry on the
  // bar when it activates for use please"; 10-08: "yes, with denim damage there and flurry popping up"); a class file places its own that way and this file names no class for it. `under`
  // folds commands into one icon on whichever ring they land on -- SCUTTLE's DASH, DISENGAGE and HIDE (10-08, Griz: "'scuttle' feels like the icon I should click on and have 3 come up
  // rather than 3 scuttles in skills"): { id, label, icon, cost } on each of them, js/mpmon.js
  function fronted(x) { return x.front === true || (x.front === 'live' && x.ok); }
  function foldUnder(list) {
    var out = [], groups = {};
    list.forEach(function (x) {
      var un = x.under; if (!un) { out.push(x); return; }
      var g = groups[un.id];
      if (!g) { g = groups[un.id] = { id: un.id, label: un.label, cost: un.cost || x.cost, ok: false, why: '', sub: un.id, icon: un.icon || un.id, skill: !!x.skill, items: [], note: un.note || '' }; out.push(g); }
      g.items.push(x); if (x.ok) g.ok = true;
    });
    out.forEach(function (g) { if (g.items && !g.ok) g.why = (g.items[0] && g.items[0].why) || 'nothing there to do now'; });
    return out;
  }
  // PUT AWAY off both rings (10-15, the menus lane §2.4, Griz: "Remove put-it-away from the menu ring. If they have the action and the bonus to light the torch and click on it,
  // pop-up confirmation PUT AWAY WEAPON?"): a torch that wants the weapon's hand asks for it (battle.js itemList putAway, exec 'item'); EQUIP's (put it away) keeps it in the M menu
  function offRing(x) { return x.id !== 'putaway'; }
  // MOVE's reason when it cannot (11-24, the grid seat; the 11-22 desk's find 6, his record of the lake fight, "MOVE: not now." while Barley was held in the claw; and his 4-ogre
  // door of 11-24, the same two words with a set shield and no feet): held fast (restrained, grappled: the speed 0), the line's square held, or no feet left this turn
  function moveWhy(B, u) {
    if (u.conds.restrained) return 'held fast: restrained, the speed is 0' + (u.inClaws ? ' (in its claws: BREAK FREE)' : '');
    if (u.conds.grappled) return 'held fast: grappled, the speed is 0 (ESCAPE THE HOLD)'; // (its own command since nets-1125: BREAK FREE is the restrained's)
    if (D.features && D.features.heldLine && D.features.heldLine(u, B)) return 'the line holds the square: LEAVE it first (a bonus action)';
    return 'no feet left this turn';
  }
  function moveItem(B, u) { var ok = u.turn.move > 0 && !u.conds.restrained; return { id: 'move', label: 'MOVE', cost: 'M', ok: ok, why: ok ? '' : moveWhy(B, u), tool: 'move', icon: 'move' }; }
  UI.moveWhy = moveWhy;
  // THE WAND IN ATTACK'S PLACE (RULED 2026-11-24, Griz: "Like a main hand weapon, with it's function showing on the front wheel when equipped in place of 'attack'"; his note of
  // 11-23, "no way to use the wand?": this ring drew no `wand` -- it fell to `top` under a key never drawn -- and RING2 put it among the ACTIONS): the Wand of Web in the main hand
  // (js/magicitems.js MI.inHand -- the command is only made then) stands where the swing does on both rings; the ATTACK, a fist with the wand in hand, goes among the ACTIONS as the
  // quick cantrip's weapon does, and a wizard's Fire Bolt moves beside the wand
  function wandUp(c) { return c.filter(function (x) { return x.id === 'wand'; })[0] || null; }
  UI.cmds = function (B, u) {
    if (D.keeperPlay && D.keeperPlay.human(B, u)) return D.keeperPlay.ring(B, u); // (?keeperfight&play=keeper: the Keeper's own ring -- js/keeperplay.js)
    if (UI.styleOf(u, B) === 'ring2') return cmds2(B, u); // (the ring by cost: a Mascot game's default, or anyone's under RING2 -- below)
    var c = B.commands(u).filter(offRing), top = {}, fronts = [], sk = [], ac = [], cd = [], q = quickSpell(B, u), q2 = quickSpell(B, u, BESIDE), fr = !u.guest && FRONT[u.cls];
    // TWIN STRIKE up front and the one-weapon ATTACK under ACTIONS for the pair in hand (11-05, his "twinstrike not on wheel (attack is), attack under actions for twinstriker properly
    // equipped": it sat on `top` under a key this ring never drew, so the ring showed ATTACK alone; a click on a foe is still the strike while it is open -- actAt)
    // ... and ATTACK back beside it (11-18, his note of 11-07 on that row: "Keep single attack on the wheel next to twinstrike (click with wheel closed defaults to twin-strike when
    // it can), and pull twin-strike from the wheel once the bonus action is gone" -- the click and the pull were built 11-05 and 11-12; the one-weapon swing is up front again, after it)
    var tw = c.some(function (x) { return x.id === 'twinstrike'; });
    // (x.skill: a class feature's button from js/features.js F.commands -- Rage, the Channel Divinities, the subclasses' own; a fronted one goes up front, the rest of the skills under SKILLS)
    var pl = [], wd = wandUp(c);
    c.forEach(function (x) { if (wd && x === wd) return; if (CHANNEL[x.id]) { cd.push(x); return; } if (PLAYS[x.id]) { pl.push(x); return; } if ((fr && x.id === fr) || fronted(x)) { fronts.push(x); return; } if (SKILLS[x.id] || x.skill || ((q || wd) && x.id === 'attack')) (SKILLS[x.id] || x.skill ? sk : ac).push(x); else if (ACTIONS[x.id]) ac.push(x); else top[x.id] = x; });
    if (q) top.attack = q;
    if (q2) top.beside = q2;
    if (wd) { if (q && !q2) top.beside = q; top.attack = wd; } // (the wand in the main hand: its Web in ATTACK's place -- wandUp)
    var q3 = againSpell(B, u); if (q3 && !(q && q.id === q3.id) && !(q2 && q2.id === q3.id)) top.again = q3; // (Hunter's Mark moved: BESIDE has it already)
    var out = [moveItem(B, u)];
    ['twinstrike', 'attack', 'throwpick', 'offhand', 'beside', 'again'].forEach(function (k) { if (top[k]) out.push(top[k]); }); // (throwpick: THROW <it> beside ATTACK once one is thrown in the fight -- the throw, 11-11) (offhand: two-weapon fighting's swing beside the Attack, 10-15)
    fronts.forEach(function (x) { out.push(x); });
    ['hide', 'breakfree', 'escapegrip', 'freenet', 'detach', 'pullout', 'breaktendril', 'takerope', 'bucketrope', 'barreltorch', 'passage', 'spells'].forEach(function (k) { if (top[k]) out.push(top[k]); }); // (detach: PULL IT OFF, the darkmantle -- 10-01, Griz: "Didn't see a pull it off out there"; breaktendril: BREAK THE TENDRIL, the roper's -- 10-02; takerope, bucketrope: TAKE THE ROPE and TAKE A ROPE, 10-04 night -- the first sat under ACTIONS where nothing listed it, Griz: "never managed to take up the hook")
    if (pl.length) out.push(playsTab(u, pl));
    if (cd.length) { var left = (u.feats && u.feats.channel) || 0; out.push({ id: 'channel', label: 'CHANNEL DIVINITY (' + left + ')', cost: chanCost(cd), toggleOnly: chanFree(cd), ok: cd.some(function (x) { return x.ok; }), why: left ? 'nothing there to do now' : 'spent (a short rest brings it back)', sub: 'channel', icon: 'sacred', items: cd }); }
    // SHOVE beside GRAPPLE under ACTIONS (RULED 11-16, Griz on the lanes order's 23: "Y - consider whether we need subcategories on the ring."; the menus lane §2.8, found 10-16: SHOVE
    // (10-13) was in neither ACTIONS nor the first ring's list, so the classic RING never showed it -- RING2 had it among the actions by its cost): the SRD's two special melee attacks
    // side by side, each one attack of the Attack action; with no hand free for a grapple, SHOVE stands among the actions alone
    var iSh = -1, iGr = -1; ac.forEach(function (x, i) { if (x.id === 'shove') iSh = i; else if (x.id === 'grapple') iGr = i; });
    if (iSh >= 0 && iGr >= 0 && iSh !== iGr + 1) { var shX = ac.splice(iSh, 1)[0]; ac.splice(iGr + (iSh < iGr ? 0 : 1), 0, shX); }
    // THE RING'S SUBCATEGORIES (RULED 2026-11-18, Griz on the grid seat's question -- ACTIONS ran 8 to 10 beside a goblin, about 16 at the most: "two new sub categories, yours and
    // one for 'off hand' to include torches and weapon slots (if that's feasible and straightforward)"): under ACTIONS, WRESTLE (GRAPPLE, SHOVE, PIN, LET GO -- the SRD's special
    // melee attacks and the hold) and OFF HAND (the torch's and the lantern's hand: DROP, THROW, DOUSE, PICK UP, the hood; DRAW the weapon or the off-hand one), each folded as
    // SCUTTLE is (foldUnder) only where two or more are there -- one alone stays among the actions, not a click deeper
    var NEST = [{ set: { grapple: 1, shove: 1, pin: 1, letgo: 1 }, un: { id: 'wrestle', label: 'WRESTLE', icon: 'shove', note: 'grapple, shove, pin, let go: the special melee attacks and the hold' } },
      { set: { droptorch: 1, throwtorch: 1, dousetorch: 1, pickuptorch: 1, pickup: 1, hooddown: 1, hoodup: 1, drawweapon: 1, drawoffhand: 1 }, un: { id: 'offhandset', label: 'OFF HAND', icon: 'torch', note: 'the light in the hand and the weapons to draw' } }];
    NEST.forEach(function (nn) { if (ac.filter(function (x) { return nn.set[x.id] && !x.under; }).length >= 2) ac = ac.map(function (x) { return nn.set[x.id] && !x.under ? Object.assign({}, x, { under: nn.un }) : x; }); });
    ac = foldUnder(ac);
    sk = foldUnder(sk);
    if (sk.length) out.push(group('skills', 'SKILLS', sk));
    if (top.items) out.push(top.items);
    if (ac.length) out.push(group('actions', 'ACTIONS', ac));
    return out.concat([{ id: 'end', label: 'END TURN', cost: 'F', ok: true, icon: 'end' }]);
  };
  // RING2 (10-08, Griz: "what if the first ring had 'actions' and 'bonuses' that colored the ring yellow and light blue when you click on them"; "menu option ring2 (default for mpmon --
  // skeleton for playable AI mon?)"; the stream's four new players, 10-07, learning the kit in public): the first ring is MOVE, the swing and the bread and butter (the quick cantrip, the
  // beside one, the again, the fronted features), the situational ones (HIDE, BREAK FREE, PULL IT OFF ...), SPELLS, then ACTIONS and BONUSES -- every command that costs the action on
  // the one ring (the yellow A the bar counts), every one that costs the bonus action or is free on the other (the blue B) -- then END TURN. The two labels carry a Mascot's pools. The
  // ring wears the colour while it is open (cmdRing). The classes keep the first ring under RING ("I don't think the class ones are monster party weird"); RING2 in the menu puts them on it
  var FIRST2 = { attack: 1, throwpick: 1, hide: 1, breakfree: 1, escapegrip: 1, freenet: 1, detach: 1, breaktendril: 1, takerope: 1, bucketrope: 1, barreltorch: 1, passage: 1 }; // (SPELLS on ACTIONS and BONUSES since 10-15: cmds2)
  function poolTag(u, p) { var MP = D.mpmon; if (!MP || u.cls !== 'mpmon' || !MP.left) return ''; var n = MP.left(u, p); return ' · ' + n + (n === 1 ? ' skill' : ' skills') + ' left'; }
  function cmds2(B, u) {
    var c = B.commands(u).filter(offRing), top = {}, fronts = [], A = [], Bn = [], cd = [], q = quickSpell(B, u), q2 = quickSpell(B, u, BESIDE), fr = !u.guest && FRONT[u.cls];
    var tw = c.some(function (x) { return x.id === 'twinstrike'; }), pl = [], wd = wandUp(c); // (TWIN STRIKE up front, ATTACK among the actions -- as UI.cmds, 11-05)
    c.forEach(function (x) {
      if (wd && x === wd) return; // (the wand in the main hand: up front in ATTACK's place, 11-24 -- wandUp)
      if (wd && x.id === 'attack') { A.push(x); return; }
      if (CHANNEL[x.id]) { cd.push(x); return; }
      if (PLAYS[x.id]) { pl.push(x); return; }
      if (x.id === 'spells') return; // (SPELLS by the cost first: one on each ring, below)
      if ((fr && x.id === fr) || fronted(x)) { fronts.push(x); return; }
      if (x.id === 'twinstrike') { top.twinstrike = x; return; }
      if (q && x.id === 'attack') { A.push(x); return; } // (the cantrip in the swing's place: the weapon among the actions, as the first ring has it; beside TWIN STRIKE it is up front, 11-18 -- UI.cmds)
      if (FIRST2[x.id] && !x.skill && !x.under) { top[x.id] = x; return; } // (a rogue's HIDE up front; a Mascot's SCUTTLE: HIDE under its icon with the bonuses)
      (x.cost === 'A' ? A : Bn).push(x); // (cost 'B', 'F' and none: with the bonuses)
    });
    if (q) top.attack = q;
    if (q2) top.beside = q2;
    if (wd) { if (q && !q2) top.beside = q; top.attack = wd; } // (11-24)
    var q3 = againSpell(B, u); if (q3 && !(q && q.id === q3.id) && !(q2 && q2.id === q3.id)) top.again = q3;
    if (cd.length) { var left = (u.feats && u.feats.channel) || 0; A.push({ id: 'channel', label: 'CHANNEL DIVINITY (' + left + ')', cost: chanCost(cd), toggleOnly: chanFree(cd), ok: cd.some(function (x) { return x.ok; }), why: left ? 'nothing there to do now' : 'spent (a short rest brings it back)', sub: 'channel', icon: 'sacred', items: cd }); }
    var skillsFirst = function (a, b) { return (b.skill ? 1 : 0) - (a.skill ? 1 : 0); }; // (the skills lead each ring, the plain actions and the free odds and ends after -- PUT AWAY was the front of the blue ring, 10-08)
    A = foldUnder(A).sort(skillsFirst); Bn = foldUnder(Bn).sort(skillsFirst);
    // SPELLS by ACTION and BONUS before the level (10-15, the menus lane §2.6, Griz: "Spells on the Ring2 should be divided by Action/Bonus prior to level. The action wheel should
    // have 'spells' and so should 'bonus', where once in that ring you can click to see your lvl 1, lvl 2 and lvl 3 spells (etc.)"): the action's spells at the head of ACTIONS, the
    // bonus action's at the head of BONUSES (data/spells.js `time`; a Quickened Spell turns one at the cast), each opening its own levels (levelRing by the time), washed its ring's colour
    var spl = c.some(function (x) { return x.id === 'spells'; }) ? D.magic.list(B, u) : [], spA = spl.filter(function (e) { return !(e.g && e.g.time === 'B'); }), spB = spl.filter(function (e) { return e.g && e.g.time === 'B'; });
    if (spA.length) A.unshift({ id: 'spells', label: 'SPELLS', cost: 'A', time: 'A', ok: spA.some(function (e) { return e.ok; }), why: 'nothing to cast with the action now', sub: 'spells', icon: 'spell', note: 'the spells that take the action, by level' });
    if (spB.length) Bn.unshift({ id: 'bspells', label: 'SPELLS', cost: 'B', time: 'B', ok: spB.some(function (e) { return e.ok; }), why: 'nothing to cast with the bonus action now', sub: 'spells', icon: 'spell', note: 'the spells that take the bonus action, by level' });
    var out = [moveItem(B, u)];
    ['twinstrike', 'attack', 'throwpick', 'beside', 'again'].forEach(function (k) { if (top[k]) out.push(top[k]); });
    fronts.forEach(function (x) { out.push(x); });
    ['hide', 'breakfree', 'escapegrip', 'freenet', 'detach', 'pullout', 'breaktendril', 'takerope', 'bucketrope', 'barreltorch', 'passage', 'spells'].forEach(function (k) { if (top[k]) out.push(top[k]); });
    if (pl.length) out.push(playsTab(u, pl)); // (RING2: the PLAYS on the first ring too -- they ride the swing, not one pool)
    if (A.length) out.push({ id: 'actions', label: 'ACTIONS' + poolTag(u, 'A'), cost: 'A', ok: A.some(function (x) { return x.ok; }), why: 'nothing to do with the action now', sub: 'actions', icon: 'actions2', items: A, ring2: 'A', note: 'everything that costs the action, the yellow A on the bar' });
    if (Bn.length) out.push({ id: 'bonuses', label: 'BONUSES' + poolTag(u, 'B'), cost: 'B', ok: Bn.some(function (x) { return x.ok; }), why: 'nothing to do with the bonus action now', sub: 'bonuses', icon: 'bonuses', items: Bn, ring2: 'B', note: 'everything that costs the bonus action, the blue B -- and the free moves' });
    return out.concat([{ id: 'end', label: 'END TURN', cost: 'F', ok: true, icon: 'end' }]);
  }
  UI.cmds2 = cmds2;

  // ------------------------------------------------------------------ the camera: look where you like (the edge, a middle-drag), C comes back
  // the zoom steps: whole device pixels per art pixel at the backing scale (at 3x: 1, 2/3, 1/3), never under a third -- and on a floor too big to fit at that, the far steps
  // (10-04 night, Griz: "can we have huge maps and another zoom level when we do?"): whole art pixels to a device pixel (at 3x: 1/6, then 1/9), one after another down to the
  // first that shows the whole floor, capped where the world canvas (D.W/z by D.H/z, drawBattle) would pass FAR_PX. A small cave gets none; the Edifice one; a 60x46 two. Drawn smoothed
  var FAR_PX = 12e6;
  function zooms() {
    var R = D.R, L = []; for (var k = R; k >= 1; k--) if (k / R >= 0.33) L.push(k / R); if (L.length < 2) L.push(0.5);
    var bk = D.iso.map && D.iso.map.bake, lo = L[L.length - 1];
    if (bk) { var fit = Math.min(D.W / bk.canvas.width, D.H / bk.canvas.height); for (var n = 1; n <= 12 && lo > fit; n++) { var z = 1 / (R * n); if (z < lo - 1e-9 && (D.W / z) * (D.H / z) <= FAR_PX) { L.push(z); lo = z; } } }
    return L;
  }
  UI.zooms = zooms;
  UI.setZoom = function (dir, ax, ay) {
    if (D.roam && D.roam.def && D.roam.def.town && !D.roam.def.iso && D.iso.map && D.iso.map.def === D.roam.def) return; // (a town's floor keeps its one scale -- 10-21, Griz: "Still allows zoom, which maybe it shouldn't"; L is the whole town) (a mine's floor on the diamonds zooms as the Wet does: js/mines.js ON THE DIAMONDS, 10-29)
    var L = zooms(), iso = D.iso, cam = iso.cam, z0 = iso.zoom, i = 0, best = 1e9;
    L.forEach(function (z, k) { if (Math.abs(z - z0) < best) { best = Math.abs(z - z0); i = k; } });
    var z1 = L[D.clamp(i + dir, 0, L.length - 1)];
    if (z1 === z0) return;
    // keep the world point under the mouse (or the middle) where it is
    if (ax == null) { ax = D.W / 2; ay = D.H / 2; }
    var wx = cam.x + (ax - D.W / 2) / z0, wy = cam.y + (ay - D.H / 2) / z0;
    iso.zoom = z1; cam.x = wx - (ax - D.W / 2) / z1; cam.y = wy - (ay - D.H / 2) / z1;
  };
  var EDGE = 16; // the edge band that scrolls the view, in screen pixels (it was 4-6); past the canvas's edge, full speed
  UI.ARM = { B: null, map: null, x: -1, y: -1, on: false, px: 3 }; // (the edge scroll held on a view just come up till the mouse moves 3 px: UI.camera, 12-19)
  UI.camera = function (B) {
    var m = I.mouse, iso = D.iso, cam = iso.cam, map = iso.map, bk = map.bake, z = iso.zoom;
    var free = !m.drag && !B.menu && !(B.req && ((B.req.prompt && !B.req.prompt.pick) || B.req.entry)); // (a pick on the grid looks round as a turn does)
    // A VIEW JUST COME UP HOLDS TILL THE MOUSE MOVES (12-19, the solskaft-inn seat; his NOTE on the cart level at 32,2, "returning from the road to this map isn't player-focused
    // (forge sweeper dwarf centered?)", then "when I came down the stairs the camera was centered on a dwarf by a forge, not my character"): the floor comes up centred on the
    // party, but a mouse left in the edge band -- where the click that went there was -- scrolled it away at once, a frame at a time, onto whoever stood that side. A new
    // scene or floor (UI.ARM) takes no edge scroll until the mouse has moved off the square it was on when the view came up
    if (UI.ARM.B !== B || UI.ARM.map !== map) { UI.ARM.B = B; UI.ARM.map = map; UI.ARM.x = m.x; UI.ARM.y = m.y; UI.ARM.on = false; }
    if (!UI.ARM.on && (Math.abs(m.x - UI.ARM.x) > UI.ARM.px || Math.abs(m.y - UI.ARM.y) > UI.ARM.px)) UI.ARM.on = true;
    if (free && UI.ARM.on && m.inWin && !(m.inside && overUI(B) && m.y < D.H - 3)) {
      // past the edge counts for a band as wide again (and twice over); further out the mouse is parked, not pushing
      var push = function (d) { return d >= EDGE || d < -2 * EDGE ? 0 : d <= 0 ? 6 : 1.5 + 4.5 * (1 - d / EDGE); };
      cam.x += (push(D.W - 1 - m.x) - push(m.x)) / z;
      cam.y += (push(D.H - 1 - m.y) - push(m.y)) * 0.75 / z;
    }
    if (m.panX || m.panY) { cam.x -= (m.panX || 0) / z; cam.y -= (m.panY || 0) / z; m.panX = m.panY = 0; }
    var flU = UI.flyer(B); if (flU && free) { var dL = (m.wheel && m.wheelShift && m.inside && !overUI(B) ? (m.wheel < 0 ? 1 : -1) : 0) + (I.repeat('layerup') || I.repeat('bracketr') || I.pressed('rsup') ? 1 : 0) - (I.repeat('layerdown') || I.repeat('bracketl') || I.pressed('rsdown') ? 1 : 0); if (m.wheel && m.wheelShift && m.inside && !overUI(B)) m.wheel = 0; if (dL) UI.stepLayer(B, dL > 0 ? 1 : -1); } // (flight at a height, RULED 10-08: "Where the mousewheel becomes the vertical selection - yes"; then, on the pane, "Shift+wheel = height": the plain wheel zooms as everywhere)
    else if (free && UI.aimer(B)) { var dA = (m.wheel && m.wheelShift && m.inside && !overUI(B) ? (m.wheel < 0 ? 1 : -1) : 0) + (I.repeat('layerup') || I.repeat('bracketr') || I.pressed('rsup') ? 1 : 0) - (I.repeat('layerdown') || I.repeat('bracketl') || I.pressed('rsdown') ? 1 : 0); if (m.wheel && m.wheelShift && m.inside && !overUI(B)) m.wheel = 0; if (dA) UI.stepAim(B, dA > 0 ? 1 : -1); } // (an area's point at a height: UI.stepAim, 10-15)
    else if (free && UI.climber(B)) { var dC = (m.wheel && m.wheelShift && m.inside && !overUI(B) ? (m.wheel < 0 ? 1 : -1) : 0) + (I.repeat('layerup') || I.repeat('bracketr') || I.pressed('rsup') ? 1 : 0) - (I.repeat('layerdown') || I.repeat('bracketl') || I.pressed('rsdown') ? 1 : 0); if (m.wheel && m.wheelShift && m.inside && !overUI(B)) m.wheel = 0; if (dC) UI.stepClimb(B, dC > 0 ? 1 : -1); } // (a climber's height on a face: UI.stepClimb, 10-15)
    else if (free && UI.aimFlat(B) && ((m.wheel && m.wheelShift && m.inside && !overUI(B)) || I.pressed('layerup') || I.pressed('bracketr') || I.pressed('layerdown') || I.pressed('bracketl'))) { if (m.wheel && m.wheelShift) m.wheel = 0; UI.flatHint(B); } // (an area's height asked on a flat floor, no one aloft: why not -- UI.flatHint, 10-21 night)
    else if (free && (I.pressed('rsup') || I.pressed('rsdown'))) UI.setZoom(I.pressed('rsdown') ? 1 : -1, null, null); // (the right stick's up and down zoom, as ever, while no flier's move is out)
    if (typeof document !== 'undefined' && document.body) document.body.classList.toggle('fly', !!flU); // (the phone's ▲ ▼ beside the move card, deep16/index.html)
    if (free && (m.wheel || I.pressed('zoomout') || I.pressed('zoomin'))) UI.setZoom(m.wheel ? m.wheel : I.pressed('zoomout') ? 1 : -1, m.wheel && m.inside ? m.x : null, m.wheel && m.inside ? m.y : null);
    if (I.pressed('center')) { var a = B.active || (B.req && B.req.turn); if (a) B.focus(a); }
    UI.clampCam();
  };
  // keep the cave in view; zoomed out past its size, centre it. Each frame (UI.camera) and wherever the camera is set on the way (B.focus -- 10-28 later, his "There's something
  // very odd graphically when walking along the tile next to the edges (character appears in middle of screen for 1 frame?)": a step's keepInView centred it after this frame's
  // clamp, and that frame was drawn centred before the next one put it back)
  UI.clampCam = function () {
    var iso = D.iso, cam = iso.cam, bk = iso.map && iso.map.bake; if (!bk || !bk.canvas) return;
    var z = iso.zoom, vw = D.W / z, vh = D.H / z, bw = bk.canvas.width, bh = bk.canvas.height;
    var x0 = bk.x + vw / 2 - 60, x1 = bk.x + bw - vw / 2 + 60, y0 = bk.y + vh / 2 - 20, y1 = bk.y + bh - vh / 2 + 60;
    cam.x = x0 > x1 ? bk.x + bw / 2 : D.clamp(cam.x, x0, x1);
    cam.y = y0 > y1 ? bk.y + bh / 2 + 20 : D.clamp(cam.y, y0, y1);
  };

  // ------------------------------------------------------------------ input
  UI.input = function (B, req) {
    if (req.entry) {
      if (B.canSwap && (I.pressed('n2') || I.pressed('left') || I.pressed('right'))) { D.pop(); D.push(new D.Battle(Object.assign({}, B.o, { fixture: !B.o.fixture }))); return; }
      if (I.pressed('a') || I.pressed('end') || I.mouse.click || (!B.canSwap && B.t - B.entryT > 240)) { D.sfx('confirm'); B.answer(); }
      return;
    }
    if (req.scene) return sceneInput(B, req.scene);
    if (req.victory) return victoryInput(B); // (the VICTORY panel: E closes it)
    UI.camera(B);
    if (req.prompt) return promptInput(B, req.prompt);
    if (req.aim) return aimInput(B, req.aim);
    if (req.turn) return turnInput(B, req.turn);
  };
  // ------------------------------------------------------------------ READY (battle.js exec 'ready', readySpring; 10-02): the wheel of what can be held, and the aim when it springs
  // WHEN? AS A RING (11-13, the READY lane §3.1; Griz, 10-06: "if you put ready on the ring, the expanded text shows below when it highlights, when the person picks the
  // thing that text could have the 'next' instruction"): the eight triggers (battle.js Battle.READY_TRIGGERS) placed as the ACTIONS ring's entries are, each one's long
  // words (Battle.readyWhen) and where the held thing goes below it while it is the highlighted one; on the pick the card says what is next, and the ring turns to
  // readyRing (WHAT?), X from there back to WHEN?. Keys, the pad and the sticks are the other rings' (listInput); in WINDOW it is the window's list, as theirs are
  function readyWhenText(trig) { return D.Battle.readyWhen({ trigger: trig }); }
  // TWO CHOICES, THEN THEIR RING (11-13 evening, Griz, the ring of eight in his hands: "perfect - kick down a ring behind two choices 'when a friend' and 'when a foe'
  // (rephrasing allowed)"): WHEN? asks WHEN A FOE... or WHEN A FRIEND... first, and the pick opens that side's triggers (whenSide: three of a foe's, five of a friend's,
  // each by its short name under the side's own), X back to the two; a trigger's pick goes on to WHAT? as before
  var WHEN_SIDES = [
    { id: 'foe', icon: 'claw', label: 'WHEN A FOE...', note: 'A foe comes in reach, attacks one of us, or casts a spell.' },
    { id: 'friend', icon: 'help', label: 'WHEN A FRIEND...', note: 'A friend goes down, strikes a foe, casts a spell, harries a foe, or ends their turn: the follow-up, the team combo.' }
  ];
  function whenRing(B, u) {
    return { kind: 'when', items: WHEN_SIDES.map(function (s) { return { kind: 'readyside', id: s.id, icon: s.icon, name: s.label, label: s.label, ok: true, note: s.note }; }), sel: 0, title: 'READY: WHEN?' };
  }
  function whenSide(B, u, side) {
    var items = D.Battle.READY_TRIGGERS.filter(function (t) { return t.side === side; }).map(function (t) { var w = readyWhenText(t.id); return { kind: 'readywhen', id: t.id, icon: t.icon, tint: t.tint || '', name: t.short || t.label, label: t.short || t.label, ok: true, note: w.charAt(0).toUpperCase() + w.slice(1) + (t.hint ? ' -- ' + t.hint : '') + '.' }; });
    return { kind: 'when', side: side, items: items, sel: 0, title: 'READY: ' + (side === 'friend' ? 'WHEN A FRIEND...' : 'WHEN A FOE...') };
  }
  UI.whenRing = whenRing; UI.whenSide = whenSide; // (dev/bench16.js ready1002b, ready1113)
  // the card over READY's two rings: what is asked now, and after WHEN?'s pick what is next
  function readyCard(B) {
    B.clearCards();
    B.card([D.keys(B.readying && B.readying.trigger ? '{y}READY{/}: ' + readyWhenText(B.readying.trigger) + ' -- {y}now: what you hold for it.{/}  {g}X back to WHEN?{/}' : '{y}READY{/}: when? A foe\'s doing or a friend\'s -- then what you hold.  {g}Readied, your turn ends.  X back{/}')], 100000);
  }
  // X (or the right button) out of a ring: back on WHEN? from WHAT?, the trigger is unpicked and the card says so
  function readyBack(B) { if (B.readying && B.list && B.list.kind === 'when' && B.readying.trigger) { B.readying.trigger = null; B.ringB = null; readyCard(B); } }
  UI.pickList = function (B, u, i) { return pickListItem(B, u, B.list && B.list.items[i], i); }; // (a list's row picked, as the click on it: dev/bench16.js ready1002b)
  // only what can be readied is on it (Griz: "we'll just not have buttons they can't click (except the grayed out level tier buttons (i.e. willem)"): the weapon, the
  // other one, SPELLS (the spells that take an action, by level), MOVE
  function readiable(e) { return !!(e && e.ok && e.g && e.g.time === 'A'); }
  function readyRing(B, u) {
    var items = [];
    [['weapon', u.weapon], ['alt', u.alt]].forEach(function (p) { var wp = p[1]; if (wp && wp.name && !u.conds.disarmed) items.push({ kind: 'readypick', what: p[0], id: 'attack', icon: 'attack', name: wp.name.toUpperCase(), label: wp.name.toUpperCase(), ok: true, note: 'one ' + (wp.ranged ? 'shot' : 'swing') + ' at the one you pick when it springs' + (B.thrownLeft(u, wp) !== Infinity ? ' (' + B.thrownLeft(u, wp) + ' left to throw)' : '') }); }); // (battle.js spendThrow)
    // (no SPELLS after a bonus-action spell, cantrips too -- RULED 10-05, Griz: "Casting a spell with a bonus action means you can't ready a spell (other actions still ready-able)")
    if (!u.turn.bonusSpell && D.magic.list(B, u, { anyTarget: true }).some(readiable)) items.push({ kind: 'readylevels', id: 'spells', icon: 'spells', name: 'SPELLS', label: 'SPELLS', ok: true, note: 'cast now and held: the slot spent, and concentration' });
    if (u.speed > 0 && !u.conds.restrained) items.push({ kind: 'readypick', what: 'move', id: 'move', icon: 'move', name: 'MOVE', label: 'MOVE', ok: true, note: 'up to your speed, to the square you pick when it springs (the Dash, on a reaction)' });
    // the features and plain actions that take the action (10-02, Griz: "1 - yes but not disengage ... you get to ready an action not store movement"): Lay on Hands, a
    // Channel Divinity, Help, Dodge, Hide ... -- not the swing (the weapon above), the spells, Dash (the MOVE is it), Disengage, nor what costs the bonus action
    var NOT = { attack: 1, spells: 1, ready: 1, end: 1, move: 1, dash: 1, disengage: 1, cdash: 1, cdisengage: 1, leave: 1, items: 1 };
    // (`ready` on a command: a Mascot's special that may be held with no one in range yet -- the trigger's reach is its own; js/mpmon.js, battle.js exec 'ready' -- 10-08, Griz: "why can't I ready cannonball and other Denny LM abilities that cost 1 action?")
    B.commands(u).forEach(function (c) { if (c.cost === 'A' && (c.ok || c.ready) && !NOT[c.id] && !c.sub) items.push({ kind: 'readypick', what: 'cmd', cmd: c.id, id: c.id, icon: c.icon || c.id, name: c.label, label: c.label, ok: true, note: (c.ready ? (c.ready.self ? 'held for the trigger, on whoever it reaches then: ' : 'held for one that comes within ' + c.ready.range + ' ft' + (c.ready.see ? ', in sight' : '') + ': ') : '') + c.note }); });
    // and an item (Griz: "Add usable items beyond potions as well"): a potion for the one who falls, a flask for the foe who comes
    if (B.itemList(u).some(function (e) { return e.ok && e.use.effect !== 'rope'; })) items.push({ kind: 'readyitems', id: 'items', icon: 'item', name: 'ITEM', label: 'ITEM', ok: true, note: 'a potion, a flask, a light: used when it springs' });
    return { kind: 'ready', items: items, sel: 0, title: B.readying && B.readying.trigger ? 'READY: WHAT?' : 'READY' };
  }
  UI.readyRing = readyRing; // (dev/bench16.js ready1005)
  // the spell levels, as the SPELLS ring has them -- a tier with no slot (or nothing to ready) greyed, never hidden -- and in each only the spells that can be readied
  function readyLevels(B, u) {
    var all = D.magic.list(B, u, { anyTarget: true }), lv = {}, items = [];
    all.forEach(function (e) { (lv[e.level] = lv[e.level] || []).push(e); });
    Object.keys(lv).map(Number).sort(function (a, b) { return a - b; }).forEach(function (L) {
      var slots = L ? (u.slots[L - 1] || 0) : null, can = lv[L].filter(readiable);
      items.push({ kind: 'level', level: L, name: L ? 'LEVEL ' + L : 'CANTRIPS', label: L ? 'LEVEL ' + L + ' · ' + slots + ' slot' + (slots === 1 ? '' : 's') : 'CANTRIPS', ok: can.length > 0, why: can.length ? '' : L && !slots ? 'no level-' + L + ' slots left' : 'nothing there to ready', spells: can });
    });
    var first = 0; items.some(function (e, i) { if (e.ok) { first = i; return true; } return false; });
    return { kind: 'levels', items: items, sel: first, title: 'READY: SPELLS' };
  }
  // the readied thing sprung (req.aim): its tool up for the one holding it -- the blade's swing, the spell's aim, the move -- and the cursor on the one that set it off
  function aimStart(B, a) {
    var u = a.who, rd = a.rd, f = a.ctx.foe || a.ctx.ally, ef = a.ctx.effect;
    // (a spell seen by what it does: the cursor on that -- a Dispel readied goes at the effect, and an unseen caster gives nothing away)
    if (ef && ((rd.what === 'spell' && D.magic.geo(rd.id).effects) || (f && !D.magic.sees(B, u, f)))) { var e0 = (ef.sq || [])[0], u0 = (ef.units || []).filter(function (x) { return x === u || D.magic.sees(B, u, x); })[0]; f = e0 ? { x: e0[0], y: e0[1] } : u0 || f; }
    B.list = null; B.picks = []; B.spell = null; B.cache = null; B.inspect = null;
    if (f) { B.cursor = { x: f.x, y: f.y }; showCursor(B); }
    if (rd.what === 'weapon') B.tool = 'attack';
    else if (rd.what === 'move') B.tool = 'move';
    else if (rd.what === 'cmd') B.tool = rd.tool; // (Help, Lay on Hands: their own tool, as on a turn)
    else if (rd.what === 'item') { B.tool = 'item'; B.itemId = rd.item; }
    else {
      var e = D.magic.list(B, u, { anyTarget: true }).filter(function (x) { return x.id === rd.id; })[0], g = D.magic.geo(rd.id);
      B.spell = { id: rd.id, slot: rd.slot, g: g, sp: e && e.sp, n: (g.n || 1) + Math.max(0, (rd.slot || 0) - (rd.level || 0)), name: rd.name };
      B.tool = 'spell';
    }
    var how = rd.what === 'weapon' ? 'click the foe to strike' : rd.what === 'move' ? 'click the square to move to' : rd.what === 'item' ? 'click who it is for' : 'aim it as you would on your turn';
    B.clearCards(); // (no popup sound: the `ready` ping is the ask's -- battle.js readySpring, 11-13, his "the 'ready' ping should play when i get the choice to use it or not")
    B.card([D.keys('{o}' + u.name + '{/}, the readied ' + (rd.what === 'move' ? 'move' : rd.name) + ': ' + a.ctx.why + '  ' + how + '.  {g}X or the right button holds it{/}')], 100000);
  }
  function holdAim(B) { D.sfx('cancel'); B.readyAim = null; B.tool = rest(); B.spell = null; B.picks = []; B.clearCards(); B.answer(null); }
  function aimInput(B, a) {
    var u = a.who, rd = a.rd;
    if (B.inspect && (I.pressed('a') || I.pressed('b') || I.mouse.click || I.mouse.rclick)) { B.inspect = null; return; }
    B.hoverBtn = -1;
    if (I.mouse.inside && !overUI(B) && I.mouse.moved) { var pu = UI.pickUnit(B, I.mouse.x, I.mouse.y, rd.what === 'weapon' ? foeWanted(B, u) : null), s = pu ? { x: pu.x, y: pu.y } : D.iso.pick(I.mouse.x, I.mouse.y, G.map.gz(B.cursor.x, B.cursor.y)); B.hoverUnit = pu; if (s) { B.cursor.x = s.x; B.cursor.y = s.y; } }
    if (I.mouse.inside) (B.buttons || []).forEach(function (b, i) { if (hit(b)) B.hoverBtn = i; });
    B.peek = B.tool === 'spell' && B.spell ? underCursor(B) || null : null;
    ['up', 'down', 'left', 'right'].forEach(function (k) { if (k !== I.stickWay && I.repeat(k)) moveCursor(B, k); });
    if (I.repeat('stick')) stickCursor(B);
    keyRider(B, u); // (the readied blow's aim too: keyRider, 12-02)
    if (I.mouse.rbtn || I.pressed('b')) { if (B.picks && B.picks.length) { D.sfx('cancel'); B.picks.pop(); return; } return holdAim(B); }
    if (I.mouse.click && B.hoverBtn >= 0 && B.buttons[B.hoverBtn].cast) return castPicks(B, u); // (the allies' CAST button)
    var byKey = I.pressed('a'), go = byKey || (I.mouse.click && !overUI(B));
    if (!go) return;
    var x = B.cursor.x, y = B.cursor.y, w = occ(x, y);
    return tried(B, u, x, y, function () { // (the readied aim's refusals are steps in the record too: tried, above actAt)
    if (rd.what === 'weapon') {
      var foe = liveFoe(u, hoveredAt(B, x, y)) || liveFoe(u, w) || D.Battle.riderOn(u, w, B.units) || D.Battle.tendrilOn(u, w, B.units); // (the figure the mouse is on first: hoveredAt, 11-03)
      if (foe && B.canHit(u, foe)) return UI.command(B, u, { do: 'attack', target: foe });
      D.sfx('error'); return B.card(['{o}' + (foe ? D.Battle.nm(foe, true) + ' is out of ' + (u.weapon && u.weapon.ranged ? 'range' : 'reach') + ' (' + (u.weapon && u.weapon.ranged ? G.range : G.dist)(u, foe) + ' ft)' : 'Not a foe there') + '.  X holds it.{/}'], 120);
    }
    if (rd.what === 'move') {
      if (w && w !== u) { D.sfx('error'); return; }
      if (UI.valid(B, u, x, y) === 'ok') return UI.command(B, u, { do: 'move', x: x, y: y });
      D.sfx('error'); return;
    }
    return actAt0(B, u, x, y, byKey); // (the spell's own aim -- or the item's, Help's, Lay on Hands': js/ui.js actAt, its command an answer like any)
    });
  }
  // a cutscene beat runs its frames; after its first second E or a click moves it on
  function sceneInput(B, sc) {
    sc.t = (sc.t || 0) + 1;
    if (sc.tick) sc.tick(sc.t); // (a picture's sounds on its own frames: the landlord's clackers, js/wet.js W.SOUND)
    if (sc.t >= (sc.frames || 120) || (sc.t > 60 && (I.pressed('a') || I.pressed('end') || I.mouse.click))) B.answer();
  }
  // a prompt that picks one of its creatures (js/features.js pickOne): on the grid, not a row of numbered buttons -- the cursor (the arrows,
  // the stick, the mouse) on one of the gold squares, E or a click takes it; X is not now; 1-9 still take them in the prompt's order
  // A PROMPT'S NO (10-29, his "right-click as 'no' in stuff like 'use divine smite' with lymen and 'use bonus or action dashes' with rogue"): the mouse's own right button
  // answers with the option that declines -- NO SMITE, NOT THAT FAR, LET IT GO, TAKE IT, HOLD -- and never with one that does something. The declining words the prompts
  // use (battle.js, features.js, grimoire.js, magic.js, mpmon.js, traits.js, wet.js, roam.js, keeperplay.js), or an option marked `no: true`; the first one there is the NO (A
  // LEGENDARY ACTION?'s NOT NOW before NONE THIS ROUND). A prompt with none -- the summons, DISPEL WHICH?, LAY ON HANDS' two, the gaze's, NEXT -- takes no right-click. X the
  // same since 10-29 later (his "go with Grid's leans": it took the last option, a doing on some -- LAY ON HANDS' X cured, ENCOUNTER's picked SIMPLE), but a card of one
  // option (NEXT) X still takes: there is no choice in it. The floors' own declines: an edge's STAY, the gulch's BACK AWAY and LEAVE IT, the flooded stair's LEAVE (`no`,
  // js/roam.js). The pad's INFO is rclick alone: unchanged
  var NO_WORDS = { 'NO': 1, 'NO SMITE': 1, 'NOT NOW': 1, 'NOT THAT': 1, 'NOT THAT FAR': 1, 'NOT THAT WAY': 1, 'NOT THIS TIME': 1, 'LET IT GO': 1, 'LET IT LAND': 1, 'TAKE IT': 1, 'TAKE THEM': 1, 'HOLD': 1, 'LEAVE IT': 1, 'LOSE IT': 1, 'STAY': 1, 'BACK AWAY': 1 };
  function noOf(p) { for (var i = 0; i < p.opts.length; i++) { var o = p.opts[i]; if (o.no || NO_WORDS[o.label]) return i; } return -1; }
  UI.noOf = noOf; // (dev/bench16.js gridclicks1029)
  function rightNo(B, p) {
    if (I.pressed('b') && p.opts.length === 1) { D.sfx('cancel'); B.answer(p.opts[0].value); return true; } // (a card of one, NEXT: X takes it)
    var i = I.mouse.rbtn || I.pressed('b') ? noOf(p) : -1; if (i < 0) return false; D.sfx('cancel'); B.answer(p.opts[i].value); return true;
  }
  function pickAt(B, p) { return p.pick.filter(function (w) { return G.foot(w).some(function (q) { return q[0] === B.cursor.x && q[1] === B.cursor.y; }); })[0] || null; }
  function pickInput(B, p) {
    var n = p.opts.length, take = function (w) { var i = w ? p.pick.indexOf(w) : -1; if (i < 0) { D.sfx('error'); return; } D.sfx('confirm'); B.answer(p.opts[i].value); };
    if (rightNo(B, p)) return; // (X or the right button: NOT NOW -- noOf)
    for (var k = 1; k <= Math.min(9, p.pick.length); k++) if (I.pressed('n' + k)) return take(p.pick[k - 1]);
    var pickable = function (w) { return p.pick.indexOf(w) >= 0; }; // (one of the gold squares' creatures comes before a figure in front of it: UI.pickUnit's want)
    // (a pick of squares -- Rootdrag's drag, 10-30: the tile under the mouse, never a figure standing over it)
    if (I.mouse.inside && !overUI(B) && I.mouse.moved) { var pu = p.squares ? null : UI.pickUnit(B, I.mouse.x, I.mouse.y, pickable), s = pu ? { x: pu.x, y: pu.y } : D.iso.pick(I.mouse.x, I.mouse.y, G.map.gz(B.cursor.x, B.cursor.y)); if (s) { B.cursor.x = s.x; B.cursor.y = s.y; } }
    ['up', 'down', 'left', 'right'].forEach(function (d) { if (d !== I.stickWay && I.repeat(d)) moveCursor(B, d); });
    if (I.repeat('stick')) stickCursor(B);
    if (I.mouse.click && !overUI(B)) { var pc = p.squares ? null : UI.pickUnit(B, I.mouse.x, I.mouse.y, pickable); return take(pc && p.pick.indexOf(pc) >= 0 ? pc : pickAt(B, p)); }
    if (I.pressed('a')) return take(pickAt(B, p));
  }
  // THE POPUP RULE (RULED 2026-11-16, Griz, on the lanes desk's demo of BESTOW CURSE and DISPEL WHICH? in the pane: "looks good, slate the pop-up for after weekly reset"; the
  // READY lane, his 10-06 "So far the only time I really like the blue popup menus is for picking which of vivians dashs to use"): a choice among things on your own turn goes
  // on the ring; a question the game asks you (a reaction, a confirm such as DASH THERE?) stays a popup. A prompt the game marks `ring` -- the summons' pick, POLYMORPH,
  // WILD SHAPE, ENHANCE ABILITY, BESTOW CURSE, COMMAND, DISPEL WHICH?, LESSER RESTORATION, IRRESISTIBLE DANCE, LAY ON HANDS, THE ROPE, THE TORCH / LANTERN on the ground,
  // SHOVE's push or prone and WEAR THE BEAST -- goes on its hero's ring in RING and RING2: its title over the ring, its question and keys above that, each option an icon
  // (its `icon` and `tint`, or a creature's own figure, `fig`) with the option's words under the ring while it is the one at the front (`note`). The arrows, the wheel, the
  // d-pad and the sticks turn it, E or a click takes one, 1-9 the one at that place; X or the right button is the popup's NO where it has one (NOT NOW) and nothing where it
  // has none (the slot is spent by then: there is no backing out of the spell). A pick of more than ten goes in pages of eight (POLYMORPH's beasts, the summons): MORE turns
  // to the next page, and X goes back a page before it is a NO. MENU STYLE: WINDOW keeps the popup
  var PROMPT_PAGE = 8;
  function ringPrompt(B, p) { return !!(p && p.ring && !p.pick && p.who && UI.style(B) !== 'window'); }
  function promptRing(B, p, page) {
    var no = noOf(p), picks = [], lines = p.lines || [];
    p.opts.forEach(function (o, i) { if (i !== no) picks.push(i); });
    var pages = picks.length > 10 ? Math.ceil(picks.length / PROMPT_PAGE) : 1, pg = ((page || 0) % pages + pages) % pages;
    var on = pages > 1 ? picks.slice(pg * PROMPT_PAGE, pg * PROMPT_PAGE + PROMPT_PAGE) : p.opts.map(function (o, i) { return i; });
    var entry = function (i) { var o = p.opts[i]; return { kind: 'promptpick', opt: i, value: o.value, icon: o.icon || (i === no ? 'back' : 'spell'), tint: o.tint || '', fig: o.fig || null, id: o.icon || 'spell', name: o.label, label: o.label, ok: !optOff(o), why: o.why || '', note: o.note || (i === no ? 'Nothing taken.' : lines.join(' ')) }; };
    var items = on.map(entry);
    if (pages > 1) {
      var nx = (pg + 1) % pages, from = nx * PROMPT_PAGE + 1, to = Math.min(picks.length, from + PROMPT_PAGE - 1);
      items.push({ kind: 'promptmore', icon: 'more', id: 'more', name: 'MORE', label: 'MORE  (' + (pg + 1) + ' of ' + pages + ')', ok: true, note: 'The next ' + (to - from + 1) + ' of the ' + picks.length + ': ' + from + ' to ' + to + (nx ? '' : ', the first again') + '.' });
      if (no >= 0) items.push(entry(no));
    }
    return { kind: 'prompt', prompt: p, title: p.title + (pages > 1 ? '  (' + (pg + 1) + ' of ' + pages + ')' : ''), sel: 0, page: pg, pages: pages, items: items };
  }
  UI.ringPrompt = ringPrompt; UI.promptRing = promptRing; // (dev/bench16.js popupring1118)
  // the ring's hero in view (a spell aimed at the far end leaves the camera there; the popup sat at the screen's foot wherever it looked): the camera to the hero when it is
  // off to a side, then up or down just enough that the question and the title above the ring clear the cards at the top (CARDS_Y) and the words below it clear the bar
  var CARDS_Y = 46;
  function askRows(L) { var n = 1; (L.prompt.lines || []).forEach(function (l) { n += D.wrap(String(l), 300).length; }); return Math.min(5, n); }
  function ringInView(B, u, L) {
    var s = u && B.focus && UI.unitPos(B, u); if (!s || !L) return;
    if (s.x < 120 || s.x > D.W - 120) { B.focus(u); s = UI.unitPos(B, u); }
    var z = D.iso.zoom || 1, ry = Math.max(28, L.items.length * 3.5), up = 26 * z + ry + 30 + askRows(L) * 9 + 6, down = ry - 26 * z + 16 + 12 + 34; // (cmdRing's and promptAsk's own sizes)
    var lo = CARDS_Y + up, hi = BAR_Y - down, want = s.y < lo ? Math.min(lo, hi) : s.y > hi ? Math.max(hi, lo) : s.y;
    if (want !== s.y) { D.iso.cam.y = Math.round(D.iso.cam.y - (want - s.y) / z); if (UI.clampCam) UI.clampCam(); }
  }
  function promptRingInput(B, p) {
    var L = B.list, n = L.items.length, s0 = L.sel;
    var turnTo = function (pg) { B.list = promptRing(B, p, pg); B.ringB = null; B.ringStill = false; };
    var go = function (i) {
      var e = L.items[i]; if (!e) return;
      if (e.kind === 'promptmore') { D.sfx('confirm'); return turnTo(L.page + 1); }
      if (!e.ok) { L.sel = i; D.sfx('error'); return; }
      D.sfx('confirm'); B.list = null; B.answer(e.value);
    };
    var ls = ringStep(); if (!ls && I.repeat('up')) ls = -1; if (!ls && I.repeat('down')) ls = 1;
    if (ls) L.sel = (L.sel + n + ls) % n;
    if (I.mouse.moved) (B.buttons || []).forEach(function (r) { if (r.list != null && hit(r)) { L.sel = r.list; B.ringStill = true; } });
    if (L.sel !== s0) { D.sfx('cursor'); if (ls) B.ringStill = false; }
    for (var k = 1; k <= Math.min(9, n); k++) if (I.pressed('n' + k)) return go(k - 1);
    if (I.pressed('a')) return go(L.sel);
    if (I.mouse.click) { var hr = (B.buttons || []).filter(function (r) { return r.list != null && hit(r); })[0]; if (hr) return go(hr.list); }
    if (I.mouse.rbtn || I.pressed('b')) {
      if (L.page > 0) { D.sfx('cancel'); return turnTo(L.page - 1); } // (a page back first, as X goes back a ring)
      var no = noOf(p); if (no >= 0) { D.sfx('cancel'); B.list = null; B.answer(p.opts[no].value); }
    }
  }
  // the question over the ring: the prompt's own lines, and the keys -- what E does and what X does here
  function promptAsk(ctx, B, L, cx, top) {
    var p = L.prompt, no = noOf(p), ls = [];
    (p.lines || []).forEach(function (l) { D.wrap(String(l), 300).forEach(function (s) { ls.push(s); }); });
    ls = ls.slice(0, 4);
    var keys = 'E or a click: take it' + (L.page > 0 ? '   X: back a page' : no >= 0 ? '   X: ' + p.opts[no].label.toLowerCase() : '');
    var all = ls.concat([D.keys(keys)]), ww = Math.max.apply(null, all.map(function (s) { return D.textWidth(s); })) + 10, hh = all.length * 9 + 4;
    var y = Math.max(2, top - hh - 2), x = Math.round(cx - ww / 2);
    box(ctx, x, y, ww, hh, R('stone', 3));
    ls.forEach(function (s, k) { D.text(ctx, s, cx, y + 2 + k * 9, R('bone', 2), 'center'); });
    D.text(ctx, D.keys(keys), cx, y + 2 + ls.length * 9, R('accent', 2), 'center');
  }
  function promptInput(B, p) {
    if (p.pick) return pickInput(B, p);
    // (MENU STYLE switched with the prompt up -- the M menu: the ring made, or put down for the popup)
    if (ringPrompt(B, p) && !(B.list && B.list.prompt === p)) { B.list = promptRing(B, p, 0); B.ringB = null; }
    if (!ringPrompt(B, p) && B.list && B.list.kind === 'prompt') B.list = null;
    if (ringPrompt(B, p)) return promptRingInput(B, p);
    // (a greyed option -- optOff -- is landed on, so its why shows in the box's foot, but E, its number or a click on it only buzz: the ring's way, promptRingInput)
    var n = p.opts.length, s0 = B.sel, go = function (i) { var o = p.opts[i]; if (!o) return; if (optOff(o)) { B.sel = i; D.sfx('error'); return; } D.sfx('confirm'); B.answer(o.value); };
    if (I.repeat('left') || I.repeat('up')) B.sel = (B.sel + n - 1) % n;
    if (I.repeat('right') || I.repeat('down')) B.sel = (B.sel + 1) % n;
    if (B.sel !== s0) D.sfx('cursor');
    for (var k = 1; k <= n; k++) if (I.pressed('n' + k)) return go(k - 1);
    if (I.pressed('a')) return go(B.sel);
    if (rightNo(B, p)) return; // (X or the right button: the prompt's NO, where it has one -- noOf; nothing where it has none)
    if (I.mouse.click && B.promptRects) for (var i = 0; i < B.promptRects.length; i++) if (hit(B.promptRects[i])) return go(i);
  }
  // A GREYED OPTION IN THE POPUP (2026-11-19, Griz: "yes, i'd like to have familiar interfaces as standard as makes sense to be at various player rest points", on the menus
  // lane's look "why the roam's prompt can't grey a button"): an option { ok: false } (the ring's word) or { off: true } (the counter's, js/hours.js H16.restOffers) stands
  // greyed with its why, as the counter's ask and the ring's do -- before this the popup took any option, so Asdis's ask dropped the ones she could not give
  function optOff(o) { return !!o && typeof o === 'object' && (o.ok === false || !!o.off); }
  function firstLive(p) { for (var i = 0; p && p.opts && i < p.opts.length; i++) if (!optOff(p.opts[i])) return i; return 0; }
  UI.optOff = optOff; UI.firstLive = firstLive; // (dev/bench16.js greypop1119)
  function hit(r) { var m = I.mouse; return r && m.x >= r.x && m.y >= r.y && m.x < r.x + r.w && m.y < r.y + r.h; }
  function moveCursor(B, dir) {
    B.hoverUnit = null; B.ropePick = null; // (the keys move the cursor: the mouse's figure is no longer the one meant -- hoveredAt; nor the rope's rung -- ropeRung)
    if (D.iso.nudge(B.cursor, dir, G.map.w, G.map.h)) showCursor(B);
  }
  function showCursor(B) { // near the screen's edge (or off it), the view comes to the cursor
    var m = G.map, c = D.iso.center(B.cursor.x, B.cursor.y, m.gz(B.cursor.x, B.cursor.y)), s = D.iso.toScreen(c.x, c.y);
    if (s.x < 60 || s.x > D.W - 60 || s.y < 50 || s.y > BAR_Y - 30) D.iso.lookAt(B.cursor.x, B.cursor.y, m.gz(B.cursor.x, B.cursor.y));
  }
  // the pad's left stick on the grid (Griz 09-28): the cursor goes where the stick points on the screen, eight ways -- a slant
  // runs along one of the grid's axes, straight up is a diagonal step -- so a thumb needn't learn the diamond (the d-pad and
  // the arrows keep to the axes)
  var OCT = [[1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1], [1, 1], [1, 0]]; // E NE N NW W SW S SE on the screen
  function stickCursor(B) {
    B.hoverUnit = null; // (the stick moves the cursor: as moveCursor)
    var d = OCT[I.stickOct], m = G.map;
    if (!d) return;
    var x = D.clamp(B.cursor.x + d[0], 0, m.w - 1), y = D.clamp(B.cursor.y + d[1], 0, m.h - 1);
    if (x === B.cursor.x && y === B.cursor.y) return;
    B.cursor.x = x; B.cursor.y = y;
    showCursor(B);
  }
  // the figure under the mouse (its whole sprite, front-most first): clicking a body selects its owner, not the floor behind
  // `want` (optional): of the figures under the mouse, one it wants comes before the front-most (10-01, RULED, Griz: "if they're targeting something that asks
  // for a foe, the picker should prefer over allies head at least" -- the darkmantle behind Vivian's head was hers to click, not the darkmantle's)
  // a square's creature, or the Keeper's Ice Wall there as something to strike (js/keeper.js K.wallAt): the four places a click or a key aims a blow
  function occ(x, y) { return G.occupant(x, y) || (D.keeper && D.keeper.wallAt ? D.keeper.wallAt(D.battle, x, y) || D.keeper.swirlAt(D.battle, x, y) : null); }
  // ONE OF OURS IN ITS CLAWS (11-21, the reader of his 11-20 record, find 1, his "i remember that, good catch": Lymen's Lay on Hands at the downed Aurdin, held in the lake thing's
  // claw, refused three times -- the click took the creature, and a held one holds no square of its own, G.occupant): on the holder's square, a touch or a spell or an item for
  // one of ours finds the one it holds. heldIn: the first of u's side in w's claws, standing or down; heldNear: the touch's reach, measured to the holder's body, since the held
  // one is drawn at its side and stands on its corner
  // WHICH OF THEM (11-24, the desk's B1 on his 11-23 lake fight with Gennet -- "gennet shows in party / healing targeting viv"; the lean RULED by his "leans otherwise approved": the
  // first of ours in the claws took every heal on its square, so with Vivian and Gennet both held Lay on Hands and Cure Wounds went to Vivian): the figure the mouse is on, if it
  // is one of them; else the one down, if one is; else the first, with B.heldAmbig set for UI.command to ask WHICH ONE? (battle.js exec 'whichheld')
  // (and one of ours inside the shambling mound -- engulfed, no cover: js/engulf.js E.heldFor, 11-25; one inside the cube has total cover, and is nobody's to touch from outside)
  function heldAll(B, u, w) { if (!w || !G.hostile(u, w) || !D.Battle.clawHeld) return []; return D.Battle.clawHeld(B, w).filter(function (h) { return h.side === u.side && !h.dead; }).concat(D.engulf ? D.engulf.heldFor(B, u, w) : []); }
  // PULL OUT's friend: the one the mouse is on, else the square's -- or, the square a holder's, one of ours inside it (the cube: js/engulf.js, 11-25)
  function pullPick(B, u, w) {
    var ok = D.Battle.whelmed(u, B.units), hv = B.hoverUnit; if (hv && ok.indexOf(hv) >= 0) return hv;
    if (w && ok.indexOf(w) >= 0) return w;
    return w ? ok.filter(function (h) { var e = h.conds && h.conds.engulfed; return !!e && e.by === w.id; })[0] || null : null;
  }
  function heldIn(B, u, w) {
    var hs = heldAll(B, u, w); B.heldAmbig = null;
    if (hs.length <= 1) return hs[0] || null;
    if (B.hoverUnit && hs.indexOf(B.hoverUnit) >= 0) return B.hoverUnit;
    var dn = hs.filter(function (h) { return h.hp <= 0; }); if (dn.length === 1) return dn[0];
    B.heldAmbig = { t: B.t, list: hs.slice() };
    return dn[0] || hs[0];
  }
  function heldNear(B, u, h) { if (h && h.conds && h.conds.engulfed && D.engulf) return D.engulf.near(B, u, h); var by = h && h.inClaws && B.units.filter(function (c) { return c.id === h.inClaws.by; })[0]; return !!by && G.dist(u, by) <= 5; }
  UI.heldIn = heldIn;
  // THE FIGURE THE MOUSE IS ON IS THE CLICK'S TARGET (11-03, Griz, his Pocket DM fights: "see stirge targetting difficulties" and "The 5-foot flight above 4 foes targeting (manticore)"): occ is
  // G.occupant's answer, the creature standing on the square first, and a flier aloft over it, a rider on its head or shoulder, a big body's other squares are all "that square's" creature
  // only when nobody stands under them -- so a click on the stirge, the second stirge, the manticore hovering over the party went to whoever stood beneath. B.hoverUnit is the figure the
  // mouse is on (UI.hoverPick sets it as the mouse moves; a key that moves the cursor clears it, moveCursor/stickCursor), its x, y the square B.cursor was put on: while the cursor is
  // still there the click is on that figure. A foe it is, alive: liveFoe
  function hoveredAt(B, x, y) { var hu = B.hoverUnit; return hu && !hu.object && G.present(hu) && hu.x === x && hu.y === y ? hu : null; }
  function liveFoe(u, t) { return t && G.hostile(u, t) && !t.dead && (t.hp > 0 || !!t.regenDown) ? t : null; }
  // an item aimed: the figure the mouse is on if the item takes it -- or, a flask, if it is a foe (the refusal then says why of it: out of reach, no line) -- else the square's creature
  function itemOn(B, u, hv, w) { var it = window.DS.DATA.items[B.itemId]; if (hv && (B.itemTargetOK(u, B.itemId, hv) || (it && it.use.effect === 'damage' && G.hostile(u, hv)))) return hv; var hd = w && !B.itemTargetOK(u, B.itemId, w) ? heldIn(B, u, w) : null; return hd && B.itemTargetOK(u, B.itemId, hd) ? hd : w; } // (hd: one of ours in a claw on that square, a potion for them -- heldIn, 11-21)
  UI.hoveredAt = hoveredAt; // (dev/bench16.js mode=aloftclicks1103)
  // THE KEYBOARD'S RIDERS (12-02; the menus lane's open of 11-03, put to him 11-27: "the mouse picks each one but the keyboard reaches only the first" -- the stirges on one of
  // the party): the cursor on a friend (or the hero) with two or more foes riding it, , and . step through them -- B.hoverUnit is set to the one stepped to, so the click, the
  // confirm key, the outline and the tooltip all take it (hoveredAt); a key that moves the cursor onto such a square says so once
  function keyRider(B, a) {
    if (!a) return;
    var x = B.cursor.x, y = B.cursor.y, rs = D.Battle.ridersOn(a, G.occupant(x, y), B.units), n = rs.length, k = x + ',' + y;
    if (n < 2) { B.riderHint = null; return; }
    var dir = I.pressed('turnr') ? 1 : I.pressed('turnl') ? -1 : 0;
    if (!dir) {
      if (B.riderHint !== k && !B.hoverUnit && ['up', 'down', 'left', 'right', 'stick'].some(function (d) { return I.repeat(d); })) { B.riderHint = k; B.card(['{y}' + n + ' riding ' + (rs[0].master === a ? 'you' : rs[0].master.name) + ':{/} the ' + B.shortName(rs[0]) + ' is aimed at.  {g}, and . pick another.{/}'], 150); }
      return;
    }
    var i = rs.indexOf(B.hoverUnit); if (i < 0) i = 0;
    var r = rs[(i + dir + n) % n]; B.hoverUnit = r; B.riderHint = k; D.sfx('cursor');
    B.clearCards(); B.card(['{y}' + B.shortName(r) + '{/} (' + (rs.indexOf(r) + 1) + ' of ' + n + ' riding ' + (r.master === a ? 'you' : r.master.name) + ').  {g}, and . pick another.{/}'], 150);
  }
  UI.keyRider = keyRider; // (dev/bench16.js mode=riders1202)
  // the hero's turn, the mouse on the grid: the figure under it, else a rope's rung, else the tile. MOVE takes the tile (10-21, his 10-19 note: "when move is active, mouse hover
  // should ignore enemy hotboxes other than tiles (investigate 'fly' movement handling also)", and on the seat's lean "allies yes, the menu no", his "accept leans"): another's
  // figure, foe or friend -- or, for a flier picking at its height, any figure -- only when the tile under the mouse is on its footprint, so a tall sprite drawn over the squares
  // behind it never takes the walk's square from them; the menu's pick is as it was. Two figures MOVE's tile does not hold back (11-03, "see stirge targetting difficulties"): a hostile
  // rider -- a stirge on a shoulder, a darkmantle on a head -- is drawn over its host and its floor is the host's, so the tile under the mouse on it was never its own; and a flier aloft
  // stands on the tile at ITS height: its figure is drawn 20 px above its square, the floor diamond under it begins a few px below its feet, and the mouse on the stirge was on the tile
  // behind. The mouse on the tile at the flier's own height (D.iso.pickAt at its layer) is on it; the floor beneath it is still the floor
  // A LEDGE UNDER THE MOUSE (12-21, the road seat road-1221; Griz on the bridge's card: "can't seem to 'see' the ledge to throw the grapple?"). The face the camera shows under a high
  // square -- its south or its east side, from its lip down to the ground at its foot -- is that ledge to the eye. { lip, foot } of the front-most face under the mouse whose
  // lip `ok(x, y)` takes, two steps high at the least; null for none, or where a top drawn in front of it is what the mouse is on
  UI.lipFace = function (mx, my, ok) {
    var m = D.iso.map, best = null, bd = -1; if (!m || m.top || !m.sq) return null;
    var st = (m.def && m.def.step) || 10, px = mx + 0.5, py = my + 0.5, top = D.iso.pick(mx, my, null), P = function (x, y, z) { var c = D.iso.center(x, y, z); return D.iso.toScreen(c.x, c.y); };
    for (var i = 0; i < m.sq.length; i++) {
      var s = m.sq[i]; if (!s.open || s.walk === false || s.x + s.y <= bd) continue;
      for (var k = 0; k < 2; k++) {
        var fx = s.x + (k ? 0 : 1), fy = s.y + (k ? 1 : 0), f = m.at(fx, fy); if (!f || !f.open || s.gz - f.gz < 2 * st) continue;
        var a = k ? P(s.x - 0.5, s.y + 0.5, s.gz) : P(s.x + 0.5, s.y - 0.5, s.gz), b = P(s.x + 0.5, s.y + 0.5, s.gz), lo = P(s.x + 0.5, s.y + 0.5, f.gz).y - b.y;
        var t = (px - a.x) / (b.x - a.x); if (!(t >= 0 && t <= 1)) continue;
        var y0 = a.y + (b.y - a.y) * t; if (py < y0 || py > y0 + lo || !ok(s.x, s.y)) continue;
        bd = s.x + s.y; best = { lip: [s.x, s.y], foot: [fx, fy] };
      }
    }
    return best && !(top && top.x + top.y > bd) ? best : null;
  };
  // the Rope & Grapple's pick: the lip under the mouse, or the lip of the face under it; on high ground a little in from its edge, the nearest lip it can be set on
  UI.ropePick = function (B, u, mx, my) {
    var ok = function (x, y) { return Math.max(Math.abs(x - u.x), Math.abs(y - u.y)) <= 10 && !!D.Battle.ropeSq(B, u, x, y, null, B.ropeWith); };
    if (D.iso.map && D.iso.map.top) return null;
    var t = D.iso.pick(mx, my, null); if (t && ok(t.x, t.y)) return { x: t.x, y: t.y };
    var f = UI.lipFace(mx, my, ok); if (f) return { x: f.lip[0], y: f.lip[1] };
    if (!t || t.gz - G.map.gz(u.x, u.y) < 2 * G.map.def.step) return null;
    var best = null, bd = 1e9; for (var y = t.y - 3; y <= t.y + 3; y++) for (var x = t.x - 3; x <= t.x + 3; x++) { var d = Math.max(Math.abs(x - t.x), Math.abs(y - t.y)) * 10 + Math.abs(x - t.x) + Math.abs(y - t.y); if (d < bd && Math.abs(G.map.gz(x, y) - t.gz) <= G.map.def.step && ok(x, y)) { bd = d; best = { x: x, y: y }; } }
    return best;
  };
  UI.hoverPick = function (B, u, mx, my) {
    // (on ground of heights that says `pickFront` -- the road's floors -- the front-most square, the one the eye sees: the square at the cursor's own height was the cavern's floor hidden behind the bridge, 12-21)
    var lz = UI.flyer(B) === u ? UI.layerZ(B, u) : null, tile = function () { return lz != null ? D.iso.pickAt(mx, my, lz) : D.iso.pick(mx, my, G.map.def && G.map.def.pickFront ? null : G.map.gz(B.cursor.x, B.cursor.y)); };
    var rl = B.tool === 'rope' ? UI.ropePick(B, u, mx, my) : null; if (rl) return { unit: null, rung: null, face: null, sq: rl };
    var pu = UI.pickUnit(B, mx, my, foeWanted(B, u));
    if (pu && B.tool === 'move' && (pu !== u || lz != null) && !(pu.riding && pu.attached && G.hostile(u, pu))) {
      var s0 = pu.size || 1, onIt = function (t) { return !!t && t.x >= pu.x && t.y >= pu.y && t.x < pu.x + s0 && t.y < pu.y + s0; };
      if (!onIt(tile()) && !(G.aloft(pu) && onIt(D.iso.pickAt(mx, my, G.gzAt(pu, pu.x, pu.y))))) pu = null;
    }
    var rg = pu ? null : ropeRung(B, u, mx, my);
    // (CLINGING, THE MOUSE AT THE CLING'S HEIGHT FIRST -- 12-19, the grid seat grid-1219, his card eyes-wallwalk-crawl-1210: "Does a click along the face crawl you along it, on the
    // wall? No: sometimes". The square was read off the floor under the mouse, so a click where the clinger is drawn, up the face, took the square behind it -- the top of the wall,
    // or the face's drawn side, a climb -- and only a low cling read true. As a flier's tile is read at its layer: the square under the mouse at the cling's height, when it is one
    // the face walk reaches (G.faceReach), is the pick; else as before)
    var clW0 = !pu && !rg ? UI.clingSq(B, u, mx, my) : null; if (clW0) return { unit: null, rung: null, face: null, sq: clW0 };
    // (a climber's move, the mouse on a face the camera shows and nothing in front of it: the face's foot, and the height under the mouse -- UI.facePick, 12-09)
    var fp = !pu && !rg && UI.climber(B) === u ? UI.facePick(B, u, mx, my) : null, tl = fp ? tile() : null;
    if (fp && tl && tl.x + tl.y > fp.face[0] + fp.face[1]) fp = null;
    return { unit: pu, rung: rg, face: fp, sq: pu ? { x: pu.x, y: pu.y } : rg ? { x: rg.rope.foot[0], y: rg.rope.foot[1] } : fp ? { x: fp.foot[0], y: fp.foot[1] } : tile() };
  };
  UI.pickUnit = function (B, mx, my, want) {
    var best = null, bd = -1e9, pick = null, pd = -1e9, pv = 0, z = D.iso.zoom;
    B.units.forEach(function (u) {
      if (u.dead || u.ethereal || u.object) return;
      var p = u.riding && u.master ? perchPos(B, u, z) : u.inClaws ? clawPos(B, u) : (u.conds && u.conds.engulfed && insidePos(B, u)) || unitPos(B, u), s = u.size || 1, top = (u.hp > 0 ? D.spr.unitTop(u) : 16) * z, hw = (s > 1 ? 30 : 11) * Math.max(1, D.spr.scaleOf(u)) * z; // (a rider where it is drawn: on the head, at the shoulder) (engulfed: picked where it is drawn, inside -- js/engulf.js, 11-25)
      var lf = !u.riding && lyingFrame(u), lm = lf && D.spr.frameMask(u.sheet, lf[0], u.facing || 0, lf[1]), lk = D.spr.scaleOf(u) * z; // (lying flat: the frame it lies at, its pixels as drawn -- sprites.js S.frameMask, 10-05)
      var onLie = !!lm && D.spr.frameHit(lm, (mx - p.x) / lk, (my - p.y) / lk, 2);
      if (!onLie && !(mx >= p.x - hw && mx <= p.x + hw && my >= p.y - top && my <= p.y + 5 * z) && !(s > 1 && !u.riding && UI.inCube(UI.cubeHull(B, u), mx, my))) return;
      // (a flier aloft ranks over what stands under it: drawn by footprint depth alone, a 2x2 manticore hovering over the party lost to whoever stood on its south-east square, the
      // one body in front of its lower half -- 11-03, "the 5-foot flight above 4 foes targeting". Its footprint's size is the depth of what can stand under it, riders go up with their host)
      var hostU = u.riding && u.master ? u.master : u, rk = p.depth + (G.aloft(hostU) ? hostU.size || 1 : 0);
      if (rk > bd) { bd = rk; best = u; }
      var wv = want ? +want(u) || 0 : 0; // (a want's answer ranks: 2 a target the spell takes, 1 a foe for a blow -- wanted; true counts 1)
      if (wv > 0 && (wv > pv || (wv === pv && rk > pd))) { pv = wv; pd = rk; pick = u; }
    });
    return pick || best;
  };
  // a creature bigger than Medium is picked anywhere in its space as a cube -- its footprint, as tall as it is wide (SRD 5.1's space; grid.js G.bodyH, the body reach reads
  // too): a Large one 10 ft each way, a Huge one 15. Its eight corners as drawn, the outline round them (10-13, eyes §2d: the giant bat took a click only at its middle;
  // Griz: "size appropriate, think giants are 15. Unless a reason not to, 4-square takes up a 4-square cube for targeting")
  UI.cubeHull = function (B, u) {
    var s = u.size || 1, gx = u.drawAt ? u.drawAt.x : u.x, gy = u.drawAt ? u.drawAt.y : u.y, z0 = G.gzAt(u, gx, gy), z1 = z0 + G.bodyH(u) * ((G.map && G.map.def && G.map.def.step) || 10), pts = [];
    [gx - 0.5, gx + s - 0.5].forEach(function (x) { [gy - 0.5, gy + s - 0.5].forEach(function (y) { [z0, z1].forEach(function (zz) { var c = D.iso.center(x, y, zz); pts.push(D.iso.toScreen(c.x, c.y)); }); }); });
    pts.sort(function (a, b) { return a.x - b.x || a.y - b.y; });
    var cross = function (o, a, b) { return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x); }, lo = [], up = [];
    pts.forEach(function (q) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
    pts.slice().reverse().forEach(function (q) { while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); });
    return lo.slice(0, -1).concat(up.slice(0, -1)); // (the outline, counter-clockwise on the screen's axes)
  };
  UI.inCube = function (hull, x, y) {
    if (!hull || hull.length < 3) return false;
    for (var i = 0; i < hull.length; i++) { var a = hull[i], b = hull[(i + 1) % hull.length]; if ((b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x) < 0) return false; }
    return true;
  };
  // the frame a figure lies at, as unitObj draws it -- prone on a sheet with a fall frame, or down at 0 (its own prone row if it lay there already,
  // else its death row's last frame): [anim, frame], or null for one on its feet
  function lyingFrame(u) {
    if (u.dead) return null;
    var S = D.spr, pf = S.proneFrame(u.sheet), prow = S.proneRow(u.sheet);
    if (u.hp <= 0) { if (prow === 'prone' && u.proneLook) return ['prone', pf]; var h = S.anim(u.sheet, 'hurt'); return h ? ['hurt', h.frames - 1] : null; }
    return pf >= 0 && u.proneLook ? [prow, pf] : null;
  }
  // what the tool in hand asks for (UI.pickUnit's `want`): the attack cued or a flask to throw, a foe; a spell aimed at a creature, the ones it takes -- an ally spell's too
  // (11-05, the tuesday-grid seat on the lanes desk's word -- Griz, his 10-31 playthrough, Tuesday 19: "That thing we did to make it easier to target squares you want to move to
  // still applies on attack targeting (I think) and shouldn't. I had to steer 'light' cast on barley by keyboard+enter"; RULED, the lean, as the foe's preference was 10-01): of
  // the figures under the mouse, one the spell takes (M.targetOK: Light's touch, Cure Wounds, Bless's picks) comes before the front-most, and for a foe's spell a foe after it
  var AIMED = /^(single|attack|rays|darts|splash|allies|touch)$/;
  function foeWanted(B, u) {
    var g = B.tool === 'spell' && B.spell && B.spell.g, it = B.tool === 'item' && window.DS.DATA.items[B.itemId];
    var foe = B.tool === 'attack' || !!(it && it.use && it.use.effect === 'damage') || !!(g && (g.side === 'foe' || /^(attack|rays|darts|splash)$/.test(g.shape))), aimed = !!(g && AIMED.test(g.shape));
    if (B.tool === 'lay') return function (w) { return !G.hostile(u, w) && !w.dead ? 1 : 0; }; // (11-16, the bug seat, his record's "Lay on Hands refused twice at the Ochre Jelly's square": a Large foe's cube over the ally's tile outranked the ally -- the touch wants one of ours)
    // (an item for a friend -- a Simples, a Bat-Wing Pie -- wants the ones it takes, as Lay on Hands does: 12-05, his NOTES of 11-30 in the Guano Galleries, "friendly item targeting
    // behind bats" -- Vivian's pie at Aurdin, beside her, went to the Large Giant Bat drawn in front of him, "Not a target for that")
    if (it && !foe) return function (w) { return B.itemTargetOK(u, B.itemId, w) ? 2 : 0; };
    if (!foe && !aimed) return null;
    return function (w) { if (aimed && D.magic.targetOK(B, u, g, w)) return 2; return foe && G.hostile(u, w) && G.standing(w) ? 1 : 0; };
  }
  UI.foeWanted = foeWanted; // (dev/bench16.js oil1005)
  function overUI(B) { // is the mouse over a menu, a list or the bar (so the grid doesn't take the click)?
    if (I.mouse.y >= BAR_Y) return true;
    return (B.uiRects || []).some(hit);
  }
  var AIMS = { rope: 1, torch: 1, item: 1, help: 1, lay: 1, detach: 1, breaktendril: 1 }; // (the aimed tools the right button puts away: turnInput)
  function turnInput(B, u) {
    if (B.readying && !B.list) { B.readying = null; B.clearCards(); } // (backed out of READY's wheel: nothing readied, nothing spent)
    var st = UI.style(B), any = I.pressed('a') || I.pressed('b') || I.pressed('end') || I.mouse.click;
    if (B.inspect && (any || I.mouse.rclick)) { B.inspect = null; return; }
    if (B.endAsk && B.endAsk === B.req && (I.pressed('b') || I.mouse.rclick)) { D.sfx('cancel'); B.endAsk = null; B.clearCards(); return; } // (X keeps the turn, and a right-click: 10-30, his "don't let right-click on the warning = yes to end turn warning (other popup it means no)")
    if (I.pressed('end')) return endTurn(B, u);
    // AUTO END: every command grey and no step left to take -- a beat to see it, then the turn passes (X holds it)
    if (UI.opts.autoEnd && !B.list && B.tool !== 'spell' && B.autoHold !== B.req && spent(B, u)) {
      if (B.autoFor !== B.req) { B.autoFor = B.req; B.autoT = B.t; B.card([D.keys('{g}' + (u.turn.attacksLeft > 0 ? 'No foe in reach for the attack left: it goes unspent, and the turn passes.' : 'Nothing left to spend: the turn passes.') + '  X holds it{/}')], 50); } // (the attack left named: Lymen's on the rope passed unsaid, 10-13)
      if (I.pressed('b')) { B.autoHold = B.req; B.clearCards(); return; }
      if (B.t - B.autoT >= 45 || I.pressed('a')) { B.recVia = I.pressed('a') ? null : 'auto end (nothing left to spend)'; try { return UI.command(B, u, { do: 'end' }); } finally { B.recVia = null; } } // (the play record names it: js/record.js via -- it read 'code', RULED 12-03, the audit's 5)
    }
    // the mouse: over the menus, or on the grid
    B.hoverBtn = -1;
    if (I.mouse.inside && !overUI(B) && I.mouse.moved) { var hp = UI.hoverPick(B, u, I.mouse.x, I.mouse.y), pu = hp.unit, rg = hp.rung, s = hp.sq; B.hoverUnit = pu; B.ropePick = rg; if (s) { B.cursor.x = s.x; B.cursor.y = s.y; } UI.aimFace(B, u, hp.face); } // (hoverUnit: a rider on a head the mouse is on -- underCursor; ropePick: a rung of a rope the mouse is on, the cursor at the rope's foot -- ropeRung, 10-04)
    if (I.mouse.inside) (B.buttons || []).forEach(function (b, i) { if (hit(b)) B.hoverBtn = i; });
    // hovering picks an icon only when the mouse moves onto it: a ring turning under a resting mouse, or a twitch
    // on the same icon, leaves the arrows' choice alone (Griz, 09-27: the arrows stopped working over the wheel)
    var hb = B.buttons && B.buttons[B.hoverBtn], hk = !hb ? null : hb.list != null && B.list ? 'l' + hb.list : hb.idx != null ? 'c' + hb.idx : 'x';
    if (hb && I.mouse.moved && hk !== B.hoverKey) { B.ringStill = true; if (hb.list != null && B.list) { if (B.list.sel !== hb.list) D.sfx('cursor'); B.list.sel = hb.list; } else if (hb.idx != null && B.tool === 'menu') { if (B.cmdSel !== hb.idx) D.sfx('cursor'); B.cmdSel = hb.idx; } }
    B.hoverKey = hk;
    if (I.mouse.click && B.hoverBtn >= 0) { var bt = B.buttons[B.hoverBtn]; return bt.end ? endTurn(B, u, 'bar') : bt.cast ? castPicks(B, u) : bt.list != null ? pickListItem(B, u, B.list.items[bt.list], bt.list) : pickCommand(B, u, bt.cmd, bt.idx); }
    // the mouse's right button (10-01b, Griz: "Rightclick on the wheel when it's not on a button close wheel, and right-click while
    // targeting spell cancels cast (like x) - which means inspect should popup on mouseover during cast targeting so that if you're casting
    // hold person you can check the icon while looking for a target"): on the open wheel, off its buttons, it puts the wheel down; while a
    // spell is aimed it is X -- the last pick back, then the spell put away; and while aiming, the creature under the cursor shows its
    // inspect without a click (B.peek: drawn as the inspect, never held, so the click that picks the target is not spent closing it).
    // The pad's INFO and a long press still inspect (rclick without rbtn)
    B.peek = B.tool === 'spell' && B.spell ? underCursor(B) || etherealAt(B, B.cursor.x, B.cursor.y) || null : null;
    // (a ring deeper in -- a list on the wheel, a spell level's spells -- goes back one ring, as B does: 10-02, Griz: "should similarly up a level if you're on a deeper level of the ring")
    if (I.mouse.rbtn && B.list && B.hoverBtn < 0) { D.sfx('cancel'); B.list = B.list.back || null; readyBack(B); return; }
    if (I.mouse.rbtn && B.tool === 'menu' && B.hoverBtn < 0) { D.sfx('cancel'); B.tool = rest() === 'menu' ? 'move' : rest(); B.spell = null; B.picks = []; B.clearCards(); return; }
    if (I.mouse.rbtn && B.tool === 'spell') {
      // (an "up to N" pick with someone picked: the right button casts with the picks and never drops one -- 10-21 night, his "right click doing anything at that
      // moment?" on Bane's picks, the desk's call; Bless's caster picked by default alone is no one picked yet, and the right button puts the spell away)
      var allies = B.spell && B.spell.g.shape === 'allies';
      if (allies && B.picks.some(function (p) { return p !== B.spell.auto; })) return castPicks(B, u);
      D.sfx('cancel');
      if (B.picks && B.picks.length && !allies) { B.picks.pop(); return; } // (rays and darts: the last one aimed back)
      B.tool = rest(); B.spell = null; B.peek = null; B.clearCards(); return;
    }
    // (an item or a feature aimed -- the Rope & Grapple, a torch to throw, a potion to give, Help, Lay on Hands, PULL IT OFF, BREAK THE TENDRIL: the right button puts it away, as X does --
    // 10-05, Griz: "Right-click cancel rope item use")
    if (I.mouse.rbtn && AIMS[B.tool]) { D.sfx('cancel'); B.tool = rest(); B.spell = null; B.clearCards(); return; }
    // (off anyone -- the bare ground -- the mouse's own right button ends the turn, asked first: endTurn. The pad's INFO and a long press, rclick alone, only inspect)
    if (I.mouse.rclick && !overUI(B)) { var w0 = underCursor(B) || etherealAt(B, B.cursor.x, B.cursor.y); if (w0 && !w0.tendril) B.inspect = w0; else if (!w0 && I.mouse.rbtn) return endTurn(B, u, 'mouse'); return; } // (a tendril has no sheet to inspect: the tooltip says what it is)
    // the pad (Griz 09-28): the left stick pressed in, before anything on the wheel is chosen, drops the wheel (and a list on
    // it) and the cursor is free on the grid; with no wheel up it recentres, as C does. The right stick's left/right (or a
    // bumper) calls the wheel up, and once it's up turns it (turnWheel)
    if (I.pressed('drop')) {
      if (B.list || B.tool === 'menu') { D.sfx('cancel'); B.list = null; B.tool = 'move'; B.spell = null; B.picks = []; B.clearCards(); showCursor(B); return; }
      B.focus(u);
    }
    if (!B.list && B.tool !== 'menu' && (I.pressed('wheell') || I.pressed('wheelr') || I.pressed('bumpl') || I.pressed('bumpr'))) { D.sfx('popup'); B.tool = 'menu'; B.spell = null; B.picks = []; B.clearCards(); B.ringStill = false; B.focus(u); return; } // (the camera on the hero the ring stands over, as Q's)
    // an open list (spells, items) takes the keys first
    if (B.list) return listInput(B, u);
    var cmds = UI.cmds(B, u);
    for (var k = 1; k <= 9; k++) if (I.pressed('n' + k) && cmds[k - 1]) return pickCommand(B, u, cmds[k - 1], k - 1);
    // Q brings the menu up with the camera on it (10-15, the menus lane §2.7, Griz: "q menu should center cam on the menu it brings up"): the ring stands over the hero
    // whose turn it is, and the window is that hero's -- the camera goes to them, as C does; Q again puts it away and the camera stays
    if (I.pressed('ring')) { D.sfx(B.tool === 'menu' ? 'cancel' : 'popup'); B.tool = B.tool === 'menu' ? rest() === 'menu' ? 'move' : rest() : 'menu'; B.spell = null; B.picks = []; B.clearCards(); if (B.tool === 'menu') B.focus(u); return; }
    // the command menu at rest (window, ring)
    if (B.tool === 'menu') {
      var n = cmds.length, prev = B.cmdSel;
      if (st === 'window') { if (I.repeat('up') || turnWheel() < 0) B.cmdSel = (B.cmdSel + n - 1) % n; if (I.repeat('down') || turnWheel() > 0) B.cmdSel = (B.cmdSel + 1) % n; }
      else { var rs = ringStep() || (I.repeat('up') ? -1 : I.repeat('down') ? 1 : 0); if (rs) B.cmdSel = (B.cmdSel + n + rs) % n; }
      if (B.cmdSel !== prev) { B.clearCards(); D.sfx('cursor'); B.ringStill = false; }
      if (I.pressed('a')) return pickCommand(B, u, cmds[B.cmdSel], B.cmdSel);
      if (I.pressed('b')) { if (rest() !== 'menu') { D.sfx('cancel'); B.tool = rest(); return; } return UI.openMenu(B); } // the ring goes back down
      if (I.mouse.click && !overUI(B)) actAt(B, u, B.cursor.x, B.cursor.y);
      return;
    }
    // the grid (the left stick takes its own path, stickCursor)
    ['up', 'down', 'left', 'right'].forEach(function (k) { if (k !== I.stickWay && I.repeat(k)) moveCursor(B, k); });
    if (I.repeat('stick')) stickCursor(B);
    keyRider(B, u); // (, and . step through the foes riding the one under the cursor -- 12-02)
    if (I.pressed('b')) {
      if (B.picks && B.picks.length) { D.sfx('cancel'); B.picks.pop(); return; }
      if (B.tool !== rest()) { D.sfx('cancel'); B.tool = rest(); B.spell = null; B.clearCards(); return; }
      // on the ring, X at rest calls the ring up (Griz, 09-27: backing out of a move should bring it); M/Tab the menu
      if (UI.style(B) !== 'window') { D.sfx('popup'); B.tool = 'menu'; B.clearCards(); return; }
      return UI.openMenu(B);
    }
    if (I.pressed('a')) actAt(B, u, B.cursor.x, B.cursor.y, true);
    else if (I.mouse.click && !overUI(B)) actAt(B, u, B.cursor.x, B.cursor.y, false);
  }
  // END TURN, asked first by the M menu's END TURN ASKS (UI.opts.confirmEnd): IF IDLE -- not a step, the action and the bonus both unspent -- ALWAYS, or NEVER.
  // Asked, the same END again (Y, Space, the ring's END) ends it, X keeps it; the ask lasts while the turn stands where it was (B.req: a step or a blow is a new one)
  // The mouse's ends -- its own right button (rbtn) off anything to inspect, the bar's END TURN, the simple fight's root column (js/simple.js) -- ask only while the turn's
  // Action is untaken, and else end it at once; END TURN ASKS at NEVER ends at once, at ALWAYS asks (10-29, his "right-click to end turn (with warning) when not over
  // inspectible right click", then on the seat's lean to ask every time: "have warn on 'no action taken'"; and the bar's END TURN by the same rule, his "go with Grid's
  // leans"). Asked, the same end again ends it -- but not the right button, which keeps the turn as on every other card (10-30, his "don't let right-click on the warning
  // = yes to end turn warning (other popup it means no)"): SPACE ends it, or the bar's END TURN. how: 'mouse' (the right button), 'bar', 'simple' (where SPACE ends nothing
  // but this card: js/simple.js). True when it asked: the caller ends on false
  function idleTurn(u) { var T = u.turn || {}; return T.action > 0 && T.bonus > 0 && !(T.moved > 0) && T.wallMove !== 0 && !T.attackAction && !T.spellAction; } // (T.wallMove 0: a wall's move spent -- MARCH, DRESS, PIVOT, js/features.js -- "End Shield 3's turn? nothing done yet" just after its PIVOT, his 11-29 01:57:23 and 12-01 07:08:33)
  function noAction(u) { var T = u.turn || {}; return T.action > 0 && !T.attackAction && !T.spellAction; } // (the Action unspent: no Attack, no spell, no Dash or Dodge or the rest -- each sets it to 0)
  UI.noAction = noAction; // (dev/bench16.js gridclicks1029)
  UI.askEnd = function (B, u, how) {
    var c = UI.opts.confirmEnd, ask = c === 'always' || (c !== 'never' && (how ? noAction(u) : idleTurn(u)));
    if (!ask || (B.endAsk && B.endAsk === B.req)) { B.endAsk = null; return false; }
    B.endAsk = B.req; D.sfx('popup'); B.clearCards();
    var again = how === 'bar' ? 'END TURN or SPACE again ends it' : how ? 'SPACE ends it' : 'SPACE again ends it';
    B.card([D.keys('{y}End ' + u.name + '\'s turn?{/}' + (idleTurn(u) ? '  {g}nothing done yet{/}' : noAction(u) ? '  {g}no action taken yet{/}' : '')), D.keys('{g}' + again + '.  A right-click or X keeps it{/}')], 600);
    return true;
  };
  function endTurn(B, u, how) {
    if (UI.askEnd(B, u, how)) return;
    B.clearCards();
    return UI.command(B, u, { do: 'end' });
  }
  function gridDone(B, u) {
    var T = u.turn;
    if ((T.attacksLeft > 0 || T.action > 0 || T.hasteAction > 0) && B.foeInReach(u)) return false;
    if (T.move > 0 && !u.conds.restrained) { var rc = reachCache(B, u); if (Object.keys(rc.move).some(function (k) { return rc.move[k].stand && rc.move[k].cost > 0; })) return false; }
    return true;
  }
  // nothing left this turn: no square to step to, and every command grey (the bonus, a surge, a spell all count)
  function spent(B, u) {
    var T = u.turn;
    if (T.move > 0 && !u.conds.restrained) { var rc = reachCache(B, u); if (Object.keys(rc.move).some(function (k) { return rc.move[k].stand && rc.move[k].cost > 0; })) return false; }
    // hanging on a rope with the move for a rung up or down (10 ft a 5 ft rung, or an end in reach -- battle.js Battle.ropeSteps, 10-05): a step to take (exec 'ropeclimb'), though no square
    // is (10-05, Griz: "have viv move and end up on a rope with her bonus action left ... used bonus dash and it auto-ended her turn before i spent the bonus dash movement")
    var mvH = T.move + D.Battle.dashes(u).length * D.Battle.dashFeet(u); // (a Dash still open -- the action's, or Cunning Action's bonus -- is more rope to climb: not spent; 10-05, Griz: "not if they have dash action or dash bonus action of course")
    if (mvH >= 5 && !u.conds.restrained && u.hang && u.hang.rope && G.hanging(u) && (D.Battle.ropeSteps(u.hang.rope, u.hang.z, true, mvH) > 0 || D.Battle.ropeSteps(u.hang.rope, u.hang.z, false, mvH) > 0)) return false;
    return !B.commands(u).some(function (c) { return c.ok && c.id !== 'putaway' && c.id !== 'drawweapon' && c.id !== 'drawoffhand' && c.id !== 'skipattack' && c.id !== 'letgo' && c.id !== 'endconc'; }); // (PUT AWAY and DRAW hold no turn open: free and nearly always there -- 10-05; nor SKIP ATTACK, 10-13)
  }
  UI.spent = spent; // (the bench's: dev/bench16.js mode=edifice1004)
  function turnWheel() { return I.repeat('wheell') || I.repeat('bumpl') ? -1 : I.repeat('wheelr') || I.repeat('bumpr') ? 1 : 0; } // the pad's right stick or bumpers, on the wheel (the window's list)
  // a step round the ring, -1 or 1 (0: none): the d-pad, the arrow keys and the bumpers pick what is on that side of the front -- right brings the icon on the
  // right round (10-06, a pad player: "d-pad should be reverse of that, right should bring the option from the right to the front"; Griz: "agreed, stick swipe";
  // "it's good the keyboard matches the d-pad"); the next icon sits left of the front (cmdRing), so right steps back. The sticks keep the swipe: the left
  // stick's own arrows (I.stickWay) and the right stick push the ring the way they go, as before
  function ringStep() {
    var s = 0;
    if (I.repeat('left')) s += I.stickWay === 'left' ? -1 : 1;
    if (I.repeat('right')) s += I.stickWay === 'right' ? 1 : -1;
    if (I.repeat('wheell')) s -= 1; if (I.repeat('wheelr')) s += 1;
    if (I.repeat('bumpl')) s += 1; if (I.repeat('bumpr')) s -= 1;
    return s > 0 ? 1 : s < 0 ? -1 : 0;
  }
  function castPicks(B, u) { var S = B.spell; if (S && B.picks.length) UI.command(B, u, aimedCmd(S, { units: B.picks.slice() })); }
  // a spell's "up to N" picks hold every creature it could take from here: the rest of the picks have no one new to go to, so the ones picked fill them (10-21 night, his
  // "let 1 of 3 be all 3 on the same guy if there isn't multiples (even if the effect only applies once)") -- Bane with one foe in sight casts at the first click. Not a
  // stack's (Social Sharing's dice go one a click) and not the Mascots' aims (S.cmd: their picks keep their own order and count)
  UI.picksFill = function (B, u, S) {
    if (!S || S.cmd || S.g.stack || !B.picks.length) return false;
    return B.units.every(function (w) { return B.picks.indexOf(w) >= 0 || !D.magic.targetOK(B, u, S.g, w); });
  };
  // what an aim's click answers: a spell's cast, or a class feature's own command when the aim was a ring button's (`aim` below: the MPMons' specials)
  function aimedCmd(S, t) { return S.cmd ? { do: S.id, target: t } : { do: 'cast', id: S.id, slot: S.slot, target: t }; }
  // a ring button aimed the way a spell is (10-06 night, Griz on the MPMons' specials: "the abilities weren't using the normal targeting - it had the menu popups
  // again"): `aim` on a command is a spell's geometry (single, allies, sphere, cone; js/magic.js targetOK and area read it), so the cursor, the area on the floor and the
  // click are the spell's; the click answers { do: <the command's id>, target } and js/features.js F.exec (or the class file's wrap of it) takes it from there
  function aimCommand(B, u, c) {
    var g = c.aim;
    B.spell = { id: c.id, cmd: true, slot: 0, g: g, n: g.n || 1, name: c.label, sp: { kind: g.kind || 'save', level: 0, el: g.el || null } }; B.picks = []; B.list = null;
    if (g.shape === 'self') return UI.command(B, u, { do: c.id, target: u });
    B.tool = 'spell'; B.clearCards();
    B.card(['{y}' + c.label + '{/}: ' + (c.aimText || c.note || '') + D.keys('.  {g}X back{/}')], 100000);
  }
  function etherealAt(B, x, y) { return B.units.filter(function (w) { return w.ethereal && !(w.under && w.earthGlide) && x >= w.x && y >= w.y && x < w.x + w.size && y < w.y + w.size; })[0]; }
  function pickCommand(B, u, c, idx, back) {
    if (idx != null) B.cmdSel = idx;
    if (!c) return;
    if (!c.ok) { D.sfx('error'); B.card(['{g}' + c.label + ': ' + (c.why || 'not now') + '.{/}'], 120); return; }
    if (c.quick) { B.list = { kind: 'spells', items: [c], sel: 0 }; return pickListItem(B, u, c, 0); } // (the cantrip on the first ring)
    D.sfx('confirm');
    if (c.aim) return aimCommand(B, u, c);
    if (c.id === 'end') return endTurn(B, u);
    if (c.sub === 'spells' && UI.style(B) !== 'window') { B.list = levelRing(B, u, c.time); B.list.back = back || null; B.ringB = null; return; } // (c.time: RING2's SPELLS on ACTIONS or BONUSES)
    if (c.items) { // SKILLS, ACTIONS: their commands as a list (a ring on the ring)
      var cl = c.items.map(function (x) { return { kind: 'cmd', cmd: x, id: x.id, icon: x.icon, name: x.label, label: x.label, cost: x.cost, ok: x.ok, why: x.why, note: x.note }; });
      var f0 = 0; cl.some(function (e, i) { if (e.ok) { f0 = i; return true; } return false; });
      B.list = { kind: c.sub, items: cl, sel: f0, title: c.label, ring2: c.ring2 || null, back: back || null }; B.ringB = null; B.ringStill = false; // (ring2: the wash the ring wears -- 'A' yellow, 'B' blue; cmdRing)
      return;
    }
    if (c.sub) {
      var items = c.sub === 'spells' ? D.magic.list(B, u).map(function (e) { e.kind = 'spell'; return e; }) : B.itemList(u).map(function (e) { e.kind = 'item'; return e; });
      var first = 0; items.some(function (e, i) { if (e.ok) { first = i; return true; } return false; });
      B.list = { kind: c.sub, items: items, sel: first, back: back || null }; B.ringB = null;
      return;
    }
    if (c.tool) { B.tool = c.tool; B.twin = !!c.twin; B.toolSrc = c.src || null; B.clearCards(); if (c.tool === 'shove') B.card(['{g}SHOVE: a foe in your reach, no more than one size larger -- pushed 5 ft away (off an edge, it falls) or knocked prone.{/}'], 200); if (c.tool === 'throw') { var thK = D.Battle.throwSrc(B, u, B.toolSrc || u.throwPick); if (thK) B.card([D.keys('{g}THROW THE ' + thK.name.toUpperCase() + ': a foe in sight within ' + thK.atk.range[1] + ' ft (past ' + thK.atk.range[0] + ', at disadvantage)' + (thK.carried ? ' -- ' + thK.n + ' carried' : '') + '.  X back{/}')], 100000); } if (c.tool === 'help') { var hsN = B.units.filter(function (w) { return D.Battle.helpable(u, w) && D.Battle.shakable(w); }).map(D.Battle.nm); B.card([hsN.length ? '{g}HELP: shake ' + hsN.join(' and ') + ' awake -- click ' + (hsN.length > 1 ? 'the one to shake' : hsN[0]) + '; or a foe beside you, and the next ally to swing at it has advantage.{/}' : '{g}HELP: a foe beside you -- the next ally to swing at it has advantage; or a friend beside you -- shake a sleeper awake or an entranced one out of the pattern, or a hand out of a web or a grip.{/}'], 200); } /* (a sleeper beside you named, 11-06: his "'help' should be the 'shake to wake'") */ if (c.tool === 'torch') B.card([D.keys('{g}THROW TORCH: a square within 20 ft you can see. It lands and burns there.  X back{/}')], 100000); if (c.tool === 'detach') B.card([D.keys('{g}PULL IT OFF: click the friend it rides -- a STR check, an action.  X back{/}')], 100000); if (c.tool === 'breaktendril') B.card([D.keys('{g}BREAK THE TENDRIL: click the one it holds -- yourself, or a friend beside you -- a STR check, an action.  X back{/}')], 100000); return; }
    UI.command(B, u, { do: c.id });
  }
  function levelRing(B, u, time) { // (time 'A' or 'B': only the spells cast with the action, or the bonus action -- RING2's two SPELLS, 10-15)
    var all = D.magic.list(B, u).filter(function (e) { return !time || (time === 'B') === !!(e.g && e.g.time === 'B'); }), lv = {}, items = [];
    all.forEach(function (e) { (lv[e.level] = lv[e.level] || []).push(e); });
    Object.keys(lv).map(Number).sort(function (a, b) { return a - b; }).forEach(function (L) {
      var slots = L ? (u.slots[L - 1] || 0) : null, any = lv[L].some(function (e) { return e.ok; });
      items.push({ kind: 'level', level: L, name: L ? 'LEVEL ' + L : 'CANTRIPS', label: L ? 'LEVEL ' + L + ' · ' + slots + ' slot' + (slots === 1 ? '' : 's') : 'CANTRIPS', ok: any, why: any ? '' : L && !slots ? 'no level-' + L + ' slots left' : 'nothing castable now', spells: lv[L] });
    });
    var first = 0; items.some(function (e, i) { if (e.ok) { first = i; return true; } return false; });
    return { kind: 'levels', items: items, sel: first, ring2: time || null, title: time === 'B' ? 'SPELLS: THE BONUS ACTION' : time === 'A' ? 'SPELLS: THE ACTION' : undefined };
  }
  function listInput(B, u) {
    var L = B.list, n = L.items.length, st = UI.style(B), e = L.items[L.sel];
    var ringy = st !== 'window', nextKey = ringy ? ['left', 'right'] : ['up', 'down'], slotKey = ringy ? ['down', 'up'] : ['left', 'right']; // [lower, higher]
    var sel0 = L.sel, slot0 = e && e.slot;
    var ls = ringy ? ringStep() : I.repeat(nextKey[0]) || turnWheel() < 0 ? -1 : I.repeat(nextKey[1]) || turnWheel() > 0 ? 1 : 0; // (the ring's: ringStep)
    if (n && ls) L.sel = (L.sel + n + ls) % n;
    if (e && e.kind === 'spell' && e.levels.length > 1) {
      var i = e.levels.indexOf(e.slot);
      if (I.repeat(slotKey[0])) e.slot = e.levels[Math.max(0, i - 1)];
      if (I.repeat(slotKey[1])) e.slot = e.levels[Math.min(e.levels.length - 1, i + 1)];
    }
    if (L.sel !== sel0) B.ringStill = false;
    if (L.sel !== sel0 || (e && e.slot !== slot0)) D.sfx('cursor');
    for (var k = 1; k <= 9; k++) if (I.pressed('n' + k) && L.items[k - 1]) return pickListItem(B, u, L.items[k - 1], k - 1);
    if (I.pressed('a')) return pickListItem(B, u, e, L.sel);
    if (I.pressed('b')) { D.sfx('cancel'); B.list = L.back || null; readyBack(B); return; }
  }
  function pickListItem(B, u, e, i) {
    if (!e) return;
    B.list.sel = i;
    if (!e.ok) { D.sfx('error'); B.card(['{g}' + e.name + ': ' + (e.why || 'not now') + '.{/}'], 150); return; }
    // READY's WHEN? (whenRing, 11-13): the trigger kept, the card says what is next, and the ring turns to what can be held -- X from there comes back here
    if (B.readying && e.kind === 'readyside') { D.sfx('confirm'); var ws = whenSide(B, u, e.id); ws.back = B.list; B.list = ws; B.ringB = null; B.ringStill = false; return; } // (a foe's, or a friend's: that side's triggers)
    if (B.readying && e.kind === 'readywhen') { D.sfx('confirm'); B.readying.trigger = e.id; var wr = readyRing(B, u); wr.back = B.list; B.list = wr; B.ringB = null; B.ringStill = false; readyCard(B); return; }
    // READY's wheel (readyRing): the pick goes back to battle.js exec 'ready' with the trigger asked before it
    if (B.readying && (e.kind === 'readypick' || e.kind === 'spell' || e.kind === 'readyitem')) { var trg = B.readying.trigger; B.readying = null; D.sfx('confirm'); return UI.command(B, u, e.kind === 'spell' ? { do: 'ready', trigger: trg, what: 'spell', id: e.id, slot: e.slot } : e.kind === 'readyitem' ? { do: 'ready', trigger: trg, what: 'item', item: e.id } : { do: 'ready', trigger: trg, what: e.what, cmd: e.cmd }); }
    if (e.kind === 'readyitems') { D.sfx('confirm'); var ri = B.itemList(u).filter(function (x) { return x.ok && x.use.effect !== 'rope'; }).map(function (x) { return Object.assign({}, x, { kind: 'readyitem', label: x.name.toUpperCase() + (x.n > 1 ? ' x' + x.n : '') }); }); B.list = { kind: 'items', items: ri, sel: 0, back: B.list, title: 'READY: ITEM' }; B.ringB = null; return; }
    if (e.kind === 'readylevels') { D.sfx('confirm'); var rl = readyLevels(B, u); rl.back = B.list; B.list = rl; B.ringB = null; return; }
    if (e.kind === 'cmd') { var back = B.list; B.list = null; return pickCommand(B, u, e.cmd, null, back); } // (it says its own confirm; `back`: a group inside a group -- SCUTTLE on the bonuses, ITEM on the actions -- comes back to this ring on X)
    D.sfx('confirm');
    if (e.kind === 'level') { var sp = e.spells.map(function (x) { x.kind = 'spell'; return x; }), f = 0; sp.some(function (x, k) { if (x.ok) { f = k; return true; } return false; }); B.list = { kind: 'spells', items: sp, sel: f, back: B.list, title: e.label, ring2: B.list.ring2 || null }; B.ringC = null; return; }
    B.list = null;
    return e.kind === 'item' ? itemAim(B, u, e) : spellAim(B, u, e);
  }
  // an item picked -- off the ring's ITEM, or off the M menu's ITEMS (10-07, the menus lane §2.1, Griz: "using items from there"; his find, "doesn't work for items,
  // skills, or magic"): used at once, or the tool that aims it
  function itemAim(B, u, e) {
    // (the bucket and a light are his own: used at once, no target to pick -- 09-30d, Griz: "bucket asks for self-or nearby target like a potion")
    if (e.use.effect === 'bucket' || e.use.effect === 'light') return UI.command(B, u, { do: 'item', id: e.id, target: u, putAway: !!e.putAway, cost: e.cost }); // (putAway: PUT AWAY WEAPON? asked first -- battle.js exec 'item', 10-15)
    // (the Rope & Grapple: the top of a face to pick -- battle.js Battle.ropeSq, exec 'rope'; 10-04)
    if (e.use.effect === 'rope' && e.use.item) { B.tool = 'rope'; B.ropeWith = e.use.item; B.card(['{g}' + e.name.toUpperCase() + ': the top of a face -- from up there it fastens itself, from below its far end climbs the face to the lip, as far as it is long, 60 ft: no throw.{/}'], 100000); return; } // (the Rope of Climbing, 11-15)
    if (e.use.effect === 'rope') { B.tool = 'rope'; B.ropeWith = null; B.card(['{g}' + e.name.toUpperCase() + ': the top of a face -- tie it off from up there, or throw the grapple up from below, as far as the rope is long, 50 ft (DEX DC 10 to 30 ft, 2 more each 5 ft past).{/}'], 320); return; }
    B.tool = 'item'; B.itemId = e.id; B.card(['{g}' + e.name + ': ' + (e.id === 'oil' && D.oil ? 'at a foe or a square within 20 ft -- ' + (D.oil.lit(u) ? 'lit at your torch: a hit is 5 fire.' : 'a hit coats it, and the next fire on it burns 5 more; a square, oiled.') : e.use.effect === 'damage' ? 'throw it at a foe within 20 ft.' :e.use.effect === 'revive' ? 'a fallen ally beside you.' : 'yourself, or an ally beside you.') + '{/}'], 240);
  }
  // what the picked spell asks of its target, in words (spellAim's card). A spell whose SRD words say "that you can see" (data/spells.js `see`) says so -- "a foe you can see within
  // 60 ft" -- so a click turned away in the dark is no surprise (10-31, Griz, Aurdin's Enlarge on Lymen in the dark, refused three times: "they need to be able to tell that's why
  // it's not working"); a `see` spell with no side takes any creature (Enlarge/Reduce, Banishment, Polymorph), and "or object" where `obj` (the SRD's "a creature or object")
  UI.aimWords = function (g, n) {
    var see = g.see ? ' you can see' : '', foe = g.side === 'foe', rg = ' within ' + g.range + ' ft', o = g.see && g.obj ? ' or object' : '';
    switch (g.shape) {
      case 'attack': return 'a foe' + see + rg + (g.see ? '' : ' (one unseen: at disadvantage)') + (g.ignite ? '; or oil or a web on the ground you can see: it catches' : ''); // (ignite: Fire Bolt, 11-24 -- js/magic.js M.igniteAt) // (11-21, the reader of his 11-20 record: "FIRE BOLT: a foe in sight" on a target listed unseen -- a spell attack asks no sight in the SRD ("a creature or object within range"); unseen is disadvantage)
      case 'rays': return n + ' rays: click a foe' + see + ' for each (the same foe again is fine)';
      case 'darts': return n + ' darts: click a foe' + see + ' for each (the same foe again is fine)';
      case 'splash': return 'a foe' + see + rg + ' (one beside it is caught too)';
      case 'single': return (g.see ? (foe ? 'a foe' : g.side === 'ally' ? 'an ally' : 'a creature') + o : foe ? 'a foe' : 'an ally') + see + rg;
      case 'touch': return 'yourself, or an ally beside you';
      case 'allies': return 'up to ' + n + (foe ? ' foes' : ' allies') + see + rg + ' (click to add or drop; CAST, the right button, or E off a target casts with fewer; with no one else, the ones picked fill the rest)';
      case 'sphere': return 'a point' + see + rg + ' (the ' + g.r + '-ft sphere shows)';
      case 'cube': return 'a point' + see + rg;
      case 'cone': return 'aim the ' + g.len + '-ft cone';
      case 'line': return 'aim the ' + g.len + '-ft line';
      // (the walls and the wave said nothing -- the card read "WALL OF FIRE (L4): .  X back", 11-03. One click lays a wall: a point within range, the run of squares centred on it across your line to it,
      // arms stopping at rock (js/walls.js M.wallSq); Thunderwave's cube is against the side or corner of you the click is toward (js/magic.js M.wave, waveDir) -- both shown as you aim)
      case 'wall': return 'a point' + see + rg + ': the ' + g.len + '-ft wall shows, laid across your line to it and centred there (one click)';
      case 'wave': return 'a ' + g.size + '-ft cube from you: click toward the side or corner of you it blasts to (it shows)';
      case 'around': return 'every square round you (shown): click yourself or one of them';
      case 'teleport': return 'a square you can see within 30 ft';
    }
    return '';
  };
  // a spell picked -- off the ring's SPELLS, or off the M menu's MAGIC (10-07): on itself at once, or aimed on the floor at the slot the ring would start at
  function spellAim(B, u, e) {
    var g = e.g, n = (g.n || 1) + Math.max(0, e.slot - e.level);
    B.spell = { id: e.id, slot: e.slot, g: g, sp: e.sp, n: n, name: e.name };
    B.picks = [];
    if (g.shape === 'self' || g.noAim) return UI.command(B, u, { do: 'cast', id: e.id, slot: e.slot, target: u }); // (noAim: the Flaming Sphere rolled -- its own gold squares after the bonus action, js/grimoire.js; 11-24)
    B.tool = 'spell';
    if (g.shape === 'allies' && e.id === 'bless' && (!u.conds.blessed)) { B.picks = [u]; B.spell.auto = u; } // Bless takes the caster by default; click him again to leave him out
    var how = UI.aimWords(g, n);
    if (g.effects) how = 'a creature within ' + g.range + ' ft, or an empty square in the area of a spell (that spell)'; // (Dispel Magic: M.effectsAt, 10-02)
    B.clearCards(); B.card(['{y}' + e.name.toUpperCase() + (e.level ? ' (L' + e.slot + ')' : '') + '{/}: ' + how + D.keys('.  {g}X back{/}')], 100000);
  }
  UI.command = function (B, u, cmd, lead) {
    var ha = B.heldAmbig; B.heldAmbig = null; // (two of ours in one holder's claws and the click not on either figure: WHICH ONE? first -- heldIn, 11-24)
    if (ha && ha.t === B.t && cmd && cmd.target && ha.list.indexOf(cmd.target) >= 0) cmd = { do: 'whichheld', among: ha.list.map(function (h) { return h.id; }), cmd: cmd };
    B.clearCards();
    if (lead) B.card(lead, 200); // (a card the click owes the player, before the swing's own lines: the click that became the off hand, 10-31)
    if (/^(dash|cdash|disengage|cdisengage)$/.test(cmd.do)) B.nextTool = 'move';
    B.tool = cmd.do === 'attack' && u.turn.attacksLeft > 1 ? 'attack' : cmd.do === 'attack' && !u.turn.attacksLeft && u.turn.action && u.attacks > 1 ? 'attack' : rest();
    B.spell = null; B.picks = []; B.list = null;
    B.answer(cmd);
  };

  // is (x, y) somewhere the current tool can act? 'ok' | 'no' | 'self' | 'far' (a dash away)
  UI.valid = function (B, u, x, y) {
    var tool = B.tool, w = occ(x, y), hv = hoveredAt(B, x, y), foe = liveFoe(u, hv) || liveFoe(u, w), T = u.turn, s = G.map.at(x, y); // (hv: the figure the mouse is on, first -- hoveredAt)
    // the attack cued: a darkmantle riding a friend -- or riding you -- is struck at through that square (10-01, Griz: "attack cued looking for target, ally
    // square you normally can't attack"; battle.js mount)
    if (!foe && tool === 'attack') foe = D.Battle.riderOn(u, w, B.units) || D.Battle.tendrilOn(u, w, B.units); // (... or the roper's tendril on a friend, or on you -- 10-02)
    if (!foe && (tool === 'move' || tool === 'menu')) foe = bindOn(B, u, w); // (and under MOVE, what binds a friend in reach -- bindOn, 12-05)
    // ... and the mouse on it (its red outline: underCursor) is the click on it, as on any foe -- no ATTACK from the ring first (10-01, Griz: "Have to go into the
    // ring to do it for the first attack on the darkmantle"): hv above, for any foe the mouse is on -- a rider, a flier aloft, a big body (11-03)
    if (!s || !s.open) return 'no';
    if (tool === 'detach') return D.Battle.pullable(u, B.units).some(function (r) { return r.master === w; }) ? 'ok' : 'no'; // (PULL IT OFF: a friend beside you with one on)
    if (tool === 'pullout') return pullPick(B, u, w) ? 'ok' : 'no'; // (PULL OUT: a friend the water elemental holds, it beside you -- 10-14; or one inside the gelatinous cube, picked on its square -- js/engulf.js, 11-25)
    if (tool === 'freenet') return w && D.features && D.features.freeNetFor(B, u).indexOf(w) >= 0 ? 'ok' : 'no'; // (FREE FROM THE NET: a friend netted within your reach -- nets-1125)
    if (tool === 'breaktendril') return w && D.Battle.breakable(u, B.units).indexOf(w) >= 0 ? 'ok' : 'no'; // (BREAK THE TENDRIL: the one it holds -- you, or a friend beside you -- 10-02)
    if (tool === 'move' || tool === 'menu' || tool === 'attack') {
      // a rope's square (10-04 night, Griz: "if one clicks on a square where a grapple is they should be able to take it (unless someone is on it - in which case I think they'll
      // attack it if that's not an ally)"): a foe hanging on it within the weapon's reach -- the click cuts; nobody on it, the hero beside it -- the click takes it up (or steps
      // there, asked); the hero standing on it -- the self-click's ring has TAKE THE ROPE. An ally on it: the square is a square (battle.js Battle.canCutRope, canTakeRope)
      var rpA = !foe && D.Battle.ropeAt(B, x, y);
      if (rpA) { var cutA = D.Battle.canCutRope(B, u, rpA); if (cutA && cutA.ok) return 'cut'; if (!cutA && !(x === u.x && y === u.y) && D.Battle.canTakeRope(B, u, rpA).ok) return 'take'; }
      var ltA = !foe && !(x === u.x && y === u.y) && !G.occupant(x, y) && D.light.torchAt(B, x, y); // (a light on the floor beside the hero, nobody on it: the click takes it up, or steps there, asked -- as the grapple, 10-05)
      if (ltA && D.light.canTake(B, u, ltA).ok) return 'takelight';
      if (B.ropePick && x === B.ropePick.rope.foot[0] && y === B.ropePick.rope.foot[1] && !foe) return B.ropePick.ok ? 'rung' : 'no'; // (a rung of a rope the mouse is on: ropeRung, 10-04 night)
      if (x === u.x && y === u.y && !foe && !(UI.flyer(B) === u && UI.layerZ(B, u) != null && UI.layerZ(B, u) !== G.gzAt(u, u.x, u.y)) && !(UI.climber(B) === u && B.climbFor === u.id && B.climbZ != null && UI.climbPick(B, u, x, y) != null && (!(u.hang && G.hanging(u)) || B.climbZ !== u.hang.z || (UI.climbFace(B, u, x, y) || {}).atFoot))) return 'self'; // (a face at its foot picked from where it stands, 12-09: a climb) // (clinging, another height picked on its face: a climb -- §2.18, 10-15)
      if (x === u.x && y === u.y && !foe && UI.climber(B) === u && UI.climbPick(B, u, x, y) != null) return 'ok';
      var rcA = !foe && UI.climber(B) === u ? reachCache(B, u) : null; if (rcA && rcA.face && rcA.face[x + ',' + y]) return 'ok'; // (along the face it clings to, at its height: G.faceReach, 12-09) // (at another layer: up or down in place, flight at a height)
      if (foe) return B.canHit(u, foe) && (T.attacksLeft || T.action || T.hasteAction || T.slamsLeft > 0) ? 'ok' : 'no'; // a crossbow reaches out to its long range (T.slamsLeft: the Keeper's second Slam out of the one action -- js/keeperplay.js)
      var rc = reachCache(B, u), k = x + ',' + y; // (the attack tool walks too: a step between swings is fair)
      if (rc.move[k] && rc.move[k].stand) return 'ok';
      if (rc.dash && rc.dash[k] && rc.dash[k].stand) return 'far';
      if (ropeEnd(B, u, x, y, rc)) return 'rope'; // (a rope's far end, past the move: climb part way and hang -- exec 'ropeclimb', 10-04)
      return 'no';
    }
    if (tool === 'rope') return D.Battle.ropeSq(B, u, x, y, null, B.ropeWith) ? 'ok' : 'no';
    if (tool === 'throw') { var thS = D.Battle.throwSrc(B, u, B.toolSrc || u.throwPick), thV = thS && thS.atk; return foe && thV && G.standing(foe) && G.range(u, foe) <= thV.range[1] && G.los(u, foe).clear && !D.rules.charmedBy(u, foe) ? 'ok' : 'no'; } // (the ring's THROW: a foe in its long range, in sight -- 10-15)
    if (tool === 'shove') return foe && G.standing(foe) && !foe.object && G.dist(u, foe) <= G.reachOf(u) && D.Battle.sizeCat(foe) <= D.Battle.sizeCat(u) + 1 ? 'ok' : 'no'; // (the SRD's Shove: 10-13)
    if (tool === 'grapple') return foe && D.Battle.grabbable(u, foe) ? 'ok' : 'no'; // (a hero's grapple: a foe beside, no more than one size larger -- 10-15)
    if (tool === 'offhand') { var thO = D.Battle.offThrow(u); return foe && G.hostile(u, foe) && (foe.hp > 0 || foe.regenDown) && (G.dist(u, foe) <= G.reachOf(u) || (thO && G.range(u, foe) <= thO.range[1] && G.los(u, foe).clear)) ? 'ok' : 'no'; } // (two-weapon fighting's swing, or its throw: 10-15)
    if (tool === 'help') return (foe && G.dist(u, foe) <= 5) || D.Battle.helpable(u, w) ? 'ok' : 'no'; // (a friend beside you who needs a hand, too: 10-01c)
    if (tool === 'lay') { var hdL = heldIn(B, u, w); if (hdL) return heldNear(B, u, hdL) ? 'ok' : 'no'; } // (one of ours in a claw on that square: heldIn, 11-21)
    if (tool === 'lay') return w && w.side === u.side && !w.dead && (w === u || G.dist(u, w) <= 5) ? 'ok' : 'no';
    if (tool === 'item') { if (B.itemId === 'oil' && !w && !hv && D.oil) return D.oil.squareOK(B, u, x, y) ? 'ok' : 'no'; return B.itemTargetOK(u, B.itemId, itemOn(B, u, hv, w)) ? 'ok' : 'no'; } // (the flask at the ground: js/oil.js, 10-05) (itemOn: the figure the mouse is on, if it is one for the item)
    if (tool === 'torch') return UI.throwSq(u, x, y) ? 'ok' : 'no';
    if (tool === 'spell') {
      var g = B.spell.g, M = D.magic;
      if (g.shape === 'sphere' || g.shape === 'cube') return M.inRange(u, g, x, y, G.tall() || UI.aimZ(B, x, y) != null ? (UI.aimZ(B, x, y) != null ? UI.aimZ(B, x, y) : M.aimZ(g, x, y)) : undefined) ? 'ok' : 'no'; // (the range up to the point too: areas by height, 10-15)
      if (g.shape === 'wall') return M.area(u, g, x, y).length ? 'ok' : 'no';
      if (g.shape === 'cone' || g.shape === 'line' || g.shape === 'wave') return M.area(u, g, x, y).length ? 'ok' : 'no';
      if (g.shape === 'around') return G.foot(u).concat(M.area(u, g, x, y)).some(function (q) { return q[0] === x && q[1] === y; }) ? 'ok' : 'no'; // (round the caster: himself or a square of it -- Searing Scourge, 10-14)
      if (g.shape === 'teleport') return B.mistyTargets(u, g.range, g.see).some(function (q) { return q[0] === x && q[1] === y; }) ? 'ok' : 'no';
      var tg = spellTarget(B, u, g, x, y); // (the figure the mouse is on first, else the one standing there, else a rider on it)
      if (g.shape === 'allies' && B.picks.length && !tg) return 'self';
      if (tg) return 'ok';
      if (!w && M.igniteAt(B, u, g, x, y)) return 'ok'; // (Fire Bolt at oil or a web on an empty square: js/magic.js M.igniteAt, 11-24)
      if (g.effects && !w && M.effectsAt(B, x, y).length && G.range(u, { x: x, y: y, size: 1 }) <= g.range && G.losPoint(u.x, u.y, x, y)) return 'ok'; // (a spell's area, its square empty: Dispel Magic -- js/grimoire.js M.effectsAt, 10-02)
      return M.missileDark(B, u, g, x, y) || M.guessDark(B, u, g, x, y) ? 'ok' : 'no'; // (Magic Missile at the darkness: a square the caster cannot see into; a foe's square guessed in the dark, M.guessDark 10-02)
    }
    return 'no';
  };
  // the creature a spell aimed at (x, y) takes: the figure the mouse is on there (hoveredAt: a rider, a flier aloft, a big body), or the one standing there, or -- when the spell will not take that one -- a rider on
  // it (a darkmantle on a friend, or on the caster: 10-01, Griz, "check for other spell problems we might have created" -- a spell at it went to the friend's square
  // and found only the friend); null if none of them
  function spellTarget(B, u, g, x, y) {
    var M = D.magic, w = occ(x, y), hu = hoveredAt(B, x, y), ok = function (t) { return !!(t && M.targetOK(B, u, g, t)); };
    if (ok(hu)) return hu; // (the figure the mouse is on -- a rider, a flier aloft over the one standing there, a big body -- when the spell takes it, hoveredAt, 11-03)
    if (ok(w)) return w;
    var hd = heldIn(B, u, w); if (ok(hd)) return hd; // (one of ours in a claw on that square: Cure Wounds at the held one -- heldIn, 11-21)
    var r = D.Battle.riderOn(u, w, B.units); if (ok(r)) return r;
    // a roper's tendril on the one there -- a friend's, or the one on the caster -- for a spell attack whose SRD 5.1 words take an object (`obj`: Fire Bolt, "a creature or
    // object"): the tendril is a thing, AC 20 and 10 HP (battle.js strikeTendril). 10-06, the grid's rules §2.4: "Fire Bolt at an object (the tendril, AC 20, 10 HP)"
    var tn = g.obj && g.shape === 'attack' ? D.Battle.tendrilOn(u, w, B.units) : null;
    return tn && ((g.range || 5) <= 5 ? G.dist : G.range)(u, tn) <= (g.range || 5) && (tn.held === u || G.los(u, tn.held).clear) ? tn : null;
  }
  UI.spellTarget = spellTarget;
  UI.spellAim = function (B, u, e) { return spellAim(B, u, e); }; UI.actAt = function (B, u, x, y, byKey) { return actAt(B, u, x, y, byKey); }; // (dev/bench16.js rules1021b: Bane on a lone foe by the clicks)
  UI.pickCommand = function (B, u, c) { return pickCommand(B, u, c); }; // (a ring's row picked, as the click on it: dev/bench16.js gridfixes1106, HELP's card naming a sleeper)
  // the one under the cursor the tooltip, the inspect and a spell's peek speak of: a rider the mouse is on, or -- the attack cued -- the darkmantle on the square, else the one standing there
  function underCursor(B) {
    var x = B.cursor.x, y = B.cursor.y, w = G.occupant(x, y), hu = B.hoverUnit, a = (B.req && B.req.aim && B.req.aim.who) || B.active;
    if (hu && hu.hang && G.hanging(hu) && hu.x === x && hu.y === y) return hu; // (climbers on one column: the figure the mouse is on, not the square's first occupant -- the one above it. 10-05, Griz: "can't seem to highlight that troll and see how far up he is")
    if (hu && hu.riding && hu.attached && G.standing(hu) && hu.x === x && hu.y === y) return hu;
    if (hu && hu !== w && !hu.riding && hoveredAt(B, x, y) === hu) return hu; // (a flier aloft over a square, a big body: the figure the mouse is on, not the creature standing under it -- 11-03)
    if (B.tool === 'attack' && a) { var r = D.Battle.riderOn(a, w, B.units) || D.Battle.tendrilOn(a, w, B.units); if (r) return r; } // (or the roper's tendril on the one there: its AC and what is left of it, 10-02)
    if (B.tool === 'spell' && B.spell && a) { var st = spellTarget(B, a, B.spell.g, x, y); if (st) return st; }
    return w;
  }
  // a rope (B.ropes; grid.js G.ropeOn) whose one end is (x, y) and whose other the mover stands at, hangs on, or reaches with the move to spare for one 5 ft mark of it at the least
  // (10 ft of movement; battle.js Battle.ropeSteps -- 10-05, the climb by 5 ft): the click climbs part way (Griz, 10-04: "a roped face is gonna be a movement stopping point"); a rope
  // it can climb whole is an ordinary 'ok'
  function ropeEnd(B, u, x, y, rc) {
    if ((u.size || 1) > 1 || u.conds.restrained) return null;
    var rs = B.ropes || [];
    for (var i = 0; i < rs.length; i++) {
      var r = rs[i]; if (r.cut) continue;
      var other = x === r.at[0] && y === r.at[1] ? r.foot : x === r.foot[0] && y === r.foot[1] ? r.at : null; if (!other) continue;
      var k = other[0] + ',' + other[1], spent = u.x === other[0] && u.y === other[1] ? 0 : rc.move[k] && rc.move[k].stand ? rc.move[k].cost : null;
      if (spent == null) continue;
      var hz = other === r.foot && u.hang && u.hang.rope === r && G.hanging(u) ? u.hang.z : G.map.gz(other[0], other[1]);
      if (D.Battle.ropeSteps(r, hz, other === r.foot, u.turn.move - spent) > 0) return r;
    }
    return null;
  }
  // a rung of a rope (10-04 night, Griz: "I can't currently target half-way up the rope with a highlighted wall and choose that as my intentional move" -- "better than
  // half-way stop plz, these are 45 ft ropes i think"): the mouse on a roped face picks a height along the rope, a rung every 5 ft (two of the maps' 2.5 ft steps) up from the foot's
  // ground, never a half step (10-05, Griz: "any reason not to do the climb in 5 ft increments instead of 2.5?" -- "1 yes"), and the click climbs -- or lets
  // down -- to exactly there and hangs (battle.js exec 'ropeclimb' with z). From the foot or the top (standing there, or walked to with move to spare), or from where it hangs
  // already (any other rung, or the ground). The pick is a band 36 px wide down the rope's line, so the face itself is the target, as he asked. Returns
  // { rope, z, k, n, z0, steps, cost, spent, up, to, ok, ground, why } or null: `k` the rung in steps (even), `to` the end it climbs toward, `cost` 5 ft of movement a step (10 a rung),
  // `spent` the walk to the end first
  function ropeRung(B, u, mx, my) {
    if (!u || !u.turn || (u.size || 1) > 1 || u.conds.restrained || u.climbs || (u.flies && !u.conds.prone) || !(B.tool === 'move' || B.tool === 'menu' || B.tool === 'attack')) return null;
    var rs = B.ropes || [], iso = D.iso, st = G.map.def.step, z = iso.zoom, T = u.turn, rc = null, hang = u.hang && G.hanging(u) ? u.hang.rope : null;
    if (!st) return null;
    for (var i = 0; i < rs.length; i++) {
      var r = rs[i]; if (r.cut || (hang && r !== hang)) continue;
      var zt = G.map.gz(r.at[0], r.at[1]), zf = G.map.gz(r.foot[0], r.foot[1]), n = Math.round((zt - zf) / st); if (n < 2) continue;
      var ex = (r.at[0] + r.foot[0]) / 2, ey = (r.at[1] + r.foot[1]) / 2, a = iso.center(ex, ey, zt), b = iso.center(ex, ey, zf), p = iso.toScreen(a.x, a.y), q = iso.toScreen(b.x, b.y);
      if (Math.abs(mx - p.x) > 18 * z + 2 || my < p.y - 6 || my > q.y + 6) continue;
      var kMin = hang === r ? 0 : 2, kMax = Math.floor((n - 1) / 2) * 2; if (kMax < kMin) continue; // (a rung every 5 ft, two steps, above the foot's ground and short of the top; the ground for a hanger -- 10-05)
      var k = Math.round((q.y - my) / (2 * st * z)) * 2; k = Math.max(kMin, Math.min(kMax, k));
      // where it climbs from: its hang, the end it stands at, or an end it can walk to with move to spare (the cheaper)
      var from = [];
      if (hang === r) from.push({ z0: u.hang.z, spent: 0 });
      else if (u.x === r.foot[0] && u.y === r.foot[1]) from.push({ z0: zf, spent: 0 });
      else if (u.x === r.at[0] && u.y === r.at[1]) from.push({ z0: zt, spent: 0 });
      else { rc = rc || reachCache(B, u); [[r.foot, zf], [r.at, zt]].forEach(function (e) { var m = rc.move[e[0][0] + ',' + e[0][1]]; if (m && m.stand) from.push({ z0: e[1], spent: m.cost }); }); }
      if (!from.length) continue;
      var zH = zf + k * st, pick = null;
      from.forEach(function (f) { var steps = Math.round(Math.abs(zH - f.z0) / st); if (!steps) return; var c = { z0: f.z0, spent: f.spent, steps: steps, cost: steps * 5 }; if (!pick || c.spent + c.cost < pick.spent + pick.cost) pick = c; });
      if (!pick) continue;
      var capK = D.Battle.ropeCap(B, u, r, pick.z0, zH > pick.z0), past = capK != null && (zH > pick.z0 ? zH > capK : zH < capK); // (the next climber on it: 5 ft short of them -- battle.js Battle.ropeCap, 10-14)
      var ok = T.move - pick.spent >= pick.cost && !past;
      return { rope: r, z: zH, k: k, n: n, z0: pick.z0, steps: pick.steps, cost: pick.cost, spent: pick.spent, up: zH > pick.z0, to: zH > pick.z0 ? r.at : r.foot, ok: ok, ground: k === 0,
        why: ok ? '' : past ? 'the next one on the rope: stay 5 ft ' + (zH > pick.z0 ? 'below' : 'above') + ' them' : (pick.spent + pick.cost) + ' ft of movement, ' + T.move + ' left' };
    }
    return null;
  }
  UI.ropeRung = ropeRung;
  // a figure clinging to a cliff face (no rope: battle.js u.hang = { face, foot, z }) that the mouse is on, or the cursor aims at (underCursor): drawn with the rope's own overlay -- the face,
  // the rung at its height, the rhombus where it hangs (10-05, Griz: "can targeting wall climbers highlight similar to rope climbing?" -- heights in 5 ft marks: "5 - ensure 5 foot")
  function clingOf(B) { var w = underCursor(B); return w && w !== B.active && w.hang && w.hang.face && G.hanging(w) ? w : null; }
  // the rung drawn (overlay): the face the rope hangs down, outlined, the rung across it at the height picked, and where the figure will hang -- a small rhombus at the foot's
  // square raised to the rung, the height and the cost beside it. Gold; red where the move will not take it. The face goes in the sort just after its own square's tile (as onSq
  // does), so the raised square's picture does not cover it; the rung's mark just after the rope, so it reads on top of it
  // the move's square in the air (flight at a height; Griz, 10-08, on the pane: "See the way we're doing the rope climb with regard to altitude indication. when in the air, can we do
  // semitransparent around the white 'move here' square so you can tell it's an altitude move square"): a pale see-through column from the ground under the square up to the
  // layer, its two near faces filled faintly and its edges drawn, as the rope's rung draws the face it climbs
  function airColumn(x, y, z, e, left, v) {
    var g = G.map.gz(x, y); if (z <= g) return;
    var lp = D.iso.center(x, y, z), ls = D.iso.toScreen(lp.x, lp.y); // (its height and its move beside it, as the rope's rung: the Edifice's, 10-05 -- Griz, 10-08, "check the edifice climb")
    LABELS.push({ x: ls.x + 18, y: ls.y - 4, text: (Math.round((z - g) / G.map.def.step / 2) * 5) + ' ft up' + (v === 'no' ? '  {o}out of reach{/}' : v === 'far' && e ? '  {y}' + e.cost + ' ft: a dash{/}' : e && e.stand ? '  ' + (e.cost <= left ? '{n}' : '{o}') + e.cost + ' ft of move{/}' : ''), color: R('bone', 1) });
    var colC = v === 'no' ? R('red', 4) : v === 'far' ? R('gold', 2) : null;
    var iso = D.iso, HW = iso.TW / 2, HH = iso.TH / 2, c = iso.center(x, y, 0), col = colC || R('bone', 1);
    var P = function (v, zz) { return iso.toScreen(c.x + v[0], c.y + v[1] - zz); }, L = [-HW, 0], Bm = [0, HH], Rt = [HW, 0];
    var item = { depth: x + y + 0.45, gz: z, layer: 1, draw: function (cx) {
      cx.save(); cx.fillStyle = col; cx.strokeStyle = col; cx.lineWidth = 1;
      [[L, Bm], [Bm, Rt]].forEach(function (f) { var a = P(f[0], z), b = P(f[1], z), b0 = P(f[1], g), a0 = P(f[0], g); cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.lineTo(b0.x, b0.y); cx.lineTo(a0.x, a0.y); cx.closePath(); cx.globalAlpha = 0.12; cx.fill(); });
      cx.globalAlpha = 0.55; cx.setLineDash([2, 2]); [L, Bm, Rt].forEach(function (v) { var a = P(v, z), a0 = P(v, g); cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(a0.x, a0.y); cx.stroke(); });
      cx.setLineDash([]); cx.globalAlpha = 0.35; iso.rhombus(cx, x, y, g, 2); cx.stroke();
      cx.restore();
    } };
    if (DEFER) DEFER.push(item); else item.draw(WCTX || D.ctx);
  }
  function drawRung(B, u, rg) {
    var r = rg.rope, iso = D.iso, HW = iso.TW / 2, HH = iso.TH / 2, st = G.map.def.step, zt = G.map.gz(r.at[0], r.at[1]), zf = G.map.gz(r.foot[0], r.foot[1]), col = rg.ok ? R('gold', 3) : R('red', 4);
    var dx = r.foot[0] - r.at[0], dy = r.foot[1] - r.at[1], square = (dx === 1 && dy === 0) || (dx === 0 && dy === 1); // (a face shows toward +gx or +gy; a corner-wise foot has no one face)
    var c = iso.center(r.at[0], r.at[1], 0), ex = (r.at[0] + r.foot[0]) / 2, ey = (r.at[1] + r.foot[1]) / 2;
    onSq(r.at[0], r.at[1], function (cx) {
      cx.save(); cx.strokeStyle = col; cx.fillStyle = col; cx.lineWidth = 1;
      if (square) {
        var e = dx === 1 ? [[0, HH], [HW, 0]] : [[-HW, 0], [0, HH]], hi = [], lo = []; // (the lip's edge: +gx the lower-right one, +gy the lower-left)
        e.forEach(function (v) { hi.push(iso.toScreen(c.x + v[0], c.y + v[1] - zt)); lo.push(iso.toScreen(c.x + v[0], c.y + v[1] - zf)); });
        cx.beginPath(); cx.moveTo(hi[0].x, hi[0].y); cx.lineTo(hi[1].x, hi[1].y); cx.lineTo(lo[1].x, lo[1].y); cx.lineTo(lo[0].x, lo[0].y); cx.closePath();
        cx.globalAlpha = 0.14; cx.fill(); cx.globalAlpha = 0.6; cx.stroke();
        var ra = iso.toScreen(c.x + e[0][0], c.y + e[0][1] - rg.z), rb = iso.toScreen(c.x + e[1][0], c.y + e[1][1] - rg.z);
        cx.globalAlpha = 1; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(ra.x, ra.y); cx.lineTo(rb.x, rb.y); cx.stroke();
      } else {
        var m0 = iso.center(ex, ey, rg.z), ms = iso.toScreen(m0.x, m0.y);
        cx.lineWidth = 2; cx.beginPath(); cx.moveTo(ms.x - 9, ms.y); cx.lineTo(ms.x + 9, ms.y); cx.stroke();
      }
      cx.restore();
    });
    DEFER.push({ depth: r.foot[0] + r.foot[1] + 0.35, gz: zf, layer: 1, draw: function (cx) {
      var Lr = rg.cling ? r.foot : ropeLine(r); cx.save(); iso.rhombus(cx, Lr[0], Lr[1], rg.z, 9); cx.globalAlpha = 0.9; cx.strokeStyle = col; cx.lineWidth = 1; cx.stroke(); cx.globalAlpha = 1; // (where the figure will hang: on the rope's line, as unitPos draws it -- 10-05)
      cx.restore();
    } });
    var hp = iso.center(r.foot[0], r.foot[1], rg.z), hs = iso.toScreen(hp.x, hp.y); // (the words after everything in the sort: a tile in front painted over them when they rode in it)
    LABELS.push({ x: hs.x + 18, y: hs.y - 4, text: rg.cling ? (Math.round((rg.z - zf) / st / 2) * 5) + ' ft up' : (rg.ground ? 'the ground' : (Math.round((rg.z - zf) / st / 2) * 5) + ' ft up') + '  ' + (rg.ok ? '{n}' : '{o}') + (rg.spent + rg.cost) + ' ft of move{/}', color: R('bone', 1) }); // (the rung's height in whole 5s: 10-05)
  }

  // what else is in the hands, after the weapon's name (10-05, Griz: "with torch showing in the weapon slot?"): the torch (or lantern) held, a two-handed weapon carried in one
  // hand beside it (it falls when it swings: battle.js attack), a weapon put away (u.sheathed)
  UI.handsNote = function (u, short) {
    var L = D.light, bits = [];
    if (short) return (u.sheathed ? ' (put away)' : '') + (u.torch && L ? ' + ' + L.word(u.torch) : ''); // (the bar's line: room for little)
    if (u.sheathed) bits.push(u.sheathed.name + ' put away');
    if (u.torch && L) { var h = L.handsUsed(u); if (h.carried) bits.push('carried -- the ' + L.word(u.torch) + ' falls when it swings'); bits.push('a ' + L.word(u.torch) + ' in hand'); }
    return bits.length ? ' (' + bits.join('; ') + ')' : '';
  };
  // a square a torch may be thrown to: open, within 20 ft, in line (not the thrower's own)
  UI.throwSq = function (u, x, y) { var s = G.map.at(x, y); return !!(s && s.open && !(x === u.x && y === u.y) && Math.max(Math.abs(x - u.x), Math.abs(y - u.y)) * 5 <= 20 && G.losPoint(u.x, u.y, x, y)); };
  // a click the game turns away is a step in the play record (js/record.js REC.tried, the play records lane 1, 11-03): the square, the figure the mouse is on, the tool
  function tried(B, u, x, y, run) {
    if (!B.rec || !D.rec || !D.rec.tried) return run();
    var w = hoveredAt(B, x, y) || occ(x, y), tool = B.tool === 'spell' && B.spell ? 'spell ' + (B.spell.name || B.spell.id) : B.tool === 'item' && B.itemId ? 'item ' + B.itemId : B.tool;
    if ((tool === 'move' || tool === 'menu') && w && w.side !== u.side && !w.bystander && G.standing(w)) tool = 'attack'; // (a click on a foe at rest is the swing, as actAt reads it: his 11-30 23:22:36 "REFUSED: No attack left this turn ... -- move at 5,8 (Giant Bat)", 12-02 evening)
    return D.rec.tried(B, u, { x: x, y: y, who: w ? w.id : null, name: w ? (w.side === 'foe' && B.shortName ? B.shortName(w) : w.name) : null, tool: tool || null }, run);
  }
  // WHAT BINDS A FRIEND, BY THE MOUSE (12-05, his card of the ettercap's web: "Does a blade cut the webbing away and free them? No: yes, but you can't mouse-over the web to
  // select as target and have to go to the attack from the wheel to target it"): the webbing, a dragger's net or a roper's tendril on a friend (not yourself: your own square's
  // click is the ring) within this hero's reach -- under MOVE, as under ATTACK, a click on that friend strikes it; the friend's tooltip names it and the red outline marks it,
  // as a foe in reach is marked. A click on a friend did nothing under MOVE before (UI.valid: the square is taken)
  function bindOn(B, u, w) { if (!u || !w || w === u || w.dead || G.hostile(u, w)) return null; var st = D.Battle.tendrilOn(u, w, B.units); return st && B.canHit(u, st) ? st : null; }
  UI.bindOn = bindOn; // (dev/bench16.js fixes1205)
  function actAt(B, u, x, y, byKey) { return tried(B, u, x, y, function () { return actAt0(B, u, x, y, byKey); }); }
  function actAt0(B, u, x, y, byKey) {
    var T = u.turn, tool = B.tool, w = occ(x, y), hv = hoveredAt(B, x, y), foe = liveFoe(u, hv) || liveFoe(u, w), v = UI.valid(B, u, x, y); // (hv: the figure the mouse is on -- the click is on it, a foe first: UI.valid)
    if (!foe && tool === 'attack') foe = D.Battle.riderOn(u, w, B.units) || D.Battle.tendrilOn(u, w, B.units); // (a darkmantle riding a friend, or you: struck at through the square -- UI.valid; the roper's tendril the same, 10-02)
    var bnd = !foe && (tool === 'move' || tool === 'menu') ? bindOn(B, u, w) : null; if (bnd) foe = bnd; // (the webbing, a net or a tendril on a friend in reach: the click strikes it -- bindOn, 12-05)
    if (tool === 'detach') { if (v === 'ok') return UI.command(B, u, { do: 'detach', target: hv && D.Battle.ridersOn(u, w, B.units).indexOf(hv) >= 0 ? hv : D.Battle.riderOn(u, w, B.units) }); /* (the rider stepped to or under the mouse, else the first -- keyRider, 12-02) */ return B.card(['{o}Pull it off: a friend beside you with a darkmantle on.{/}'], 120); }
    if (tool === 'pullout') { if (v === 'ok') return UI.command(B, u, { do: 'pullout', target: pullPick(B, u, w) }); return B.card(['{o}Pull out: a friend the water elemental or the gelatinous cube holds, it beside you.{/}'], 120); } // (the cube's: js/engulf.js, 11-25)
    if (tool === 'freenet') { if (v === 'ok') return UI.command(B, u, { do: 'freenet', target: w }); return B.card(['{o}Free from the net: a friend netted within your reach.{/}'], 120); }
    if (tool === 'breaktendril') { if (v === 'ok') return UI.command(B, u, { do: 'breaktendril', target: w }); return B.card(['{o}Break the tendril: the one it holds -- yourself, or a friend beside you.{/}'], 120); }
    if (tool === 'move' || tool === 'menu' || tool === 'attack') {
      if (v === 'cut') return UI.command(B, u, { do: 'cutrope', x: x, y: y }); // (a rope a foe hangs on: struck from its top -- 10-04 night)
      if (v === 'take') return UI.command(B, u, { do: 'takerope', x: x, y: y }); // (a rope's grapple, nobody on it: taken up, or the square stepped onto -- asked)
      if (v === 'takelight') return UI.command(B, u, { do: 'pickuptorch', x: x, y: y }); // (a torch on the floor beside: the same -- 10-05)
      if (v === 'rung') return UI.command(B, u, { do: 'ropeclimb', x: B.ropePick.to[0], y: B.ropePick.to[1], z: B.ropePick.z }); // (the rung picked: to exactly there, and hang -- before the self-click, since a hanger's square is the rope's foot)
      if (x === u.x && y === u.y && !foe && v === 'ok' && UI.climber(B) === u && UI.climbPick(B, u, x, y) != null) { var czS = UI.climbPick(B, u, x, y), cfS = UI.climbFace(B, u, x, y); B.climbZ = null; return UI.command(B, u, cfS && cfS.atFoot ? { do: 'move', x: x, y: y, cz: czS, face: cfS.face } : { do: 'move', x: x, y: y, cz: czS }); } // (clinging: up or down its face to the height picked -- §2.18, 10-15)
      if (x === u.x && y === u.y && !foe && v === 'ok' && UI.flyer(B) === u) { var fzS = UI.layerZ(B, u); B.flyZ = null; return UI.command(B, u, { do: 'move', x: x, y: y, fz: fzS }); } // (your own square at another layer: up or down in place -- Griz, 10-08: "trouble landing in the square I'm above")
      if (x === u.x && y === u.y && !foe) { // (the self-click: the ring -- or, standing on a rope's grapple, the question first: Griz, 10-04 night: "standing on it makes me select character?")
        if (u.conds.prone && RU.canRise(u) && T.move >= Math.floor(u.speed / 2)) return UI.command(B, u, { do: 'stand' }); // (prone, the half to stand: the click on yourself stands you -- 10-04 night, Griz)
        var rpSelf = !T.selfNo && D.Battle.ropeAt(B, x, y); if (rpSelf && D.Battle.canTakeRope(B, u, rpSelf).ok) return UI.command(B, u, { do: 'takerope', x: x, y: y, ask: true }); // (T.selfNo: NOT NOW said to it this turn -- the ring now: battle.js Battle.selfNo, 11-10)
        var ltSelf = !T.selfNo && D.light.torchAt(B, x, y); if (ltSelf && D.light.canTake(B, u, ltSelf).ok) return UI.command(B, u, { do: 'pickuptorch', x: x, y: y, ask: true }); // (standing on a torch: the question first, as on the grapple -- 10-05)
        D.sfx('popup'); B.tool = 'menu'; return;
      }
      // shields set (Soldiering's wall: its square held) and a click on a square to go to: asked first -- LEAVE THE WALL? (11-20, Griz: "I expect you built it so that clicking
      // (without opening the wheel which is normally a default move) stops and asks player 'leave the <wall/pike line(?)>'"; js/features.js exec 'wallmove')
      if (!foe && !(x === u.x && y === u.y) && tool !== 'attack' && D.features && D.features.heldLine && D.features.heldLine(u) && v !== 'cut' && v !== 'rope') return UI.command(B, u, { do: 'wallmove', x: x, y: y });
      if (foe && v === 'ok') return UI.command(B, u, { do: !bnd && (tool === 'attack' ? B.twin : true) && D.Battle.twinOpen(u) ? 'twinstrike' : 'attack', target: foe }); // (bnd: one blow at what binds the friend, as ATTACK gives it) // (TWIN STRIKE the default click for its pair while it is open; ATTACK picked off the ring swings one -- 11-03 night)
      if (foe) {
        // the click on a foe in reach with the action spent is the off hand's swing, the bonus action (Griz, 10-31: "the second 'you don't have an action to attack' click should
        // just eat the bonus action offhand attack rather than say 'no action to attack'"; his "yes" to the lean: in reach only, never the throw, a card that says so)
        if (!bnd && !D.rules.charmedBy(u, foe) && G.dist(u, foe) <= G.reachOf(u)) {
          var ohC = B.commands(u).filter(function (k) { return k.id === 'offhand'; })[0];
          var bhC = D.Battle.bonusHand ? D.Battle.bonusHand(u) : null; // (the OTHER hand's, 11-21: the main hand's when the Attack action threw from the off hand)
          if (ohC && ohC.ok && bhC) return UI.command(B, u, { do: 'offhand', target: foe }, ['{y}' + (bhC.hand === 'main' ? 'BONUS ATTACK' : 'OFF HAND') + ':{/} the action is spent, so the ' + bhC.w.name.toLowerCase() + ' in the ' + (bhC.hand === 'main' ? 'main' : 'off') + ' hand swings at the ' + B.shortName(foe) + ' on the bonus action.']);
        }
        // (a foe out of reach, a throw remembered this fight (battle.js u.throwPick): the throw offered, asked in the DASH THERE? shape -- his "makes that click offering"; none
        // remembered yet, the refusal names the way to one -- the throw, 11-11)
        var thR = !bnd && !(u.weapon && u.weapon.ranged) && u.throwPick ? D.Battle.throwSrc(B, u, u.throwPick) : null;
        if (thR && thR.ok && !D.rules.charmedBy(u, foe) && !B.canHit(u, foe) && (T.attacksLeft > 0 || T.action > 0 || T.hasteAction > 0) && G.range(u, foe) <= thR.atk.range[1] && G.los(u, foe).clear) { D.sfx('popup'); return UI.command(B, u, { do: 'throw', target: foe, src: thR.key, ask: true }); }
        // E on a foe in reach with no attack left (12-02, the fixes seat's second turn; his "3 - yes" on the lean from the 11-30 Guano Galleries record): the ring comes up,
        // as E on yourself brings it, with the card saying why -- the turn's other things (a bonus, a dash, END) are a key away. A click keeps the card alone
        if (byKey && !D.rules.charmedBy(u, foe) && B.canHit(u, foe)) { D.sfx('popup'); B.tool = 'menu'; return B.card(['{o}No attack left this turn: the action is spent.{/}'], 120); }
        D.sfx('error');
        if (D.rules.charmedBy(u, foe)) return B.card(['{o}' + u.name + ' is charmed: no raising a hand to the ' + B.shortName(foe) + '.{/}'], 160);
        if (B.canHit(u, foe)) return B.card(['{o}No attack left this turn: the action is spent.{/}'], 120);
        var thWay = !(u.weapon && u.weapon.ranged) && D.Battle.throwSrcs(B, u).length ? '  {g}To throw: ACTIONS > THROW.{/}' : '';
        return B.card(['{o}' + D.Battle.nm(foe, true) + ' is out of ' + (u.weapon && u.weapon.ranged ? 'range' : 'reach') + ' (' + (u.weapon && u.weapon.ranged ? G.range : G.dist)(u, foe) + ' ft).{/}' + thWay], 120);
      }
      if (v === 'no' && (u.size || 1) > 1 && D.keeperPlay && D.keeperPlay.human(B, u)) { D.sfx('error'); return B.card(['{o}MOVE: ' + (D.keeperPlay.moveWhy(B, u, x, y) || 'not there') + '.{/}'], 160); } // (a big creature's refused pick says why)
      if (v === 'no' && fearSquares(B, u)[x + ',' + y]) { var fsA = fearOf(B, u); D.sfx('error'); return B.card(['{p}' + u.name + ' is frightened of ' + (fsA.side === u.side ? fsA.name : D.Battle.nm(fsA)) + ': not one step nearer it.{/}'], 140); } // (a square the fear refuses says so: fearSquares)
      if (v === 'ok') { var fzC = UI.flyer(B) === u ? UI.layerZ(B, u) : null; if (fzC != null) { B.flyZ = null; return UI.command(B, u, { do: 'move', x: x, y: y, fz: fzC }); } var czC = UI.climber(B) === u ? UI.climbPick(B, u, x, y) : null; if (czC != null) { var cfC = UI.climbFace(B, u, x, y); B.climbZ = null; return UI.command(B, u, cfC && cfC.atFoot ? { do: 'move', x: x, y: y, cz: czC, face: cfC.face } : { do: 'move', x: x, y: y, cz: czC }); } return UI.command(B, u, { do: 'move', x: x, y: y }); } // (face: a face picked at its foot -- battle.js faceClimb, 12-09) // (cz: a climber's height on the face, §2.18) // (fz: the layer, flight at a height)
      if (v === 'far') { var fzD = UI.flyer(B) === u ? UI.layerZ(B, u) : null; if (fzD != null) { B.flyZ = null; return UI.command(B, u, { do: 'dashmove', x: x, y: y, fz: fzD }); } return UI.command(B, u, { do: 'dashmove', x: x, y: y }); } // (a dash at a layer: flight at a height, 10-08)
      if (v === 'rope') return UI.command(B, u, { do: 'ropeclimb', x: x, y: y });
      return;
    }
    if (tool === 'rope') { if (v === 'ok') return UI.command(B, u, { do: 'rope', x: x, y: y, item: B.ropeWith || null }); return B.card(['{o}The top of a face: from beside it up there, or from below within the rope\'s 50 ft and in sight.{/}'], 140); }
    if (tool === 'throw') { if (v === 'ok') return UI.command(B, u, { do: 'throw', target: foe, src: B.toolSrc || u.throwPick || null }); var thC = D.Battle.throwSrc(B, u, B.toolSrc || u.throwPick); return B.card(['{o}Throw: a foe within ' + (thC ? thC.atk.range[1] : 60) + ' ft, in sight.{/}'], 120); }
    if (tool === 'shove') { if (v === 'ok') return UI.command(B, u, { do: 'shove', target: foe }); return B.card(['{o}Shove: a foe in your reach, no more than one size larger.{/}'], 120); }
    if (tool === 'grapple') { if (v === 'ok') return UI.command(B, u, { do: 'grapple', target: foe }); return B.card(['{o}Grapple: a foe beside you, no more than one size larger.{/}'], 120); }
    if (tool === 'offhand') { if (v === 'ok') return UI.command(B, u, { do: 'offhand', target: foe }); return B.card(['{o}Off hand: a foe in your reach' + (D.Battle.offThrow(u) ? ', or one to throw it at' : '') + '.{/}'], 120); }
    if (tool === 'help') { if (v === 'ok') return UI.command(B, u, { do: 'help', target: foe || w }); return B.card(['{o}' + D.Battle.helpWhyNot(u, w, foe) + '{/}'], 120); } // (the why: down, not asleep; too far; awake and free -- 11-06)
    if (tool === 'lay' && heldIn(B, u, w)) w = heldIn(B, u, w); // (one of ours in a claw on that square: heldIn, 11-21)
    if (tool === 'lay') { if (v === 'ok') { var lnN = D.Battle.layNothing(w); if (lnN) { D.sfx('error'); return B.card([lnN], 160); } return UI.command(B, u, { do: 'lay', target: w }); } return B.card(['{o}Lay on Hands is touch: yourself or an ally beside you.{/}'], 120); } // (at full hit points: turned away before the action is spent, 11-06)
    // (askSelf: a click on your own square with an item aimed is asked first -- 10-05 night, his play: the Bat-Wing Pie refused on Aurdin, down, and the next click, on Lymen's own square, ate it
    // and the action with it; battle.js exec 'item')
    if (tool === 'item') { var wi = itemOn(B, u, hv, w); // (wi: the figure the mouse is on when the item takes it -- a flask at the stirge over the hero, not the hero: 11-03)
      if (v === 'ok') return UI.command(B, u, { do: 'item', id: B.itemId, target: wi, x: x, y: y, askSelf: wi === u }); // (x, y: the oil flask's square when no one stands there -- js/oil.js) // (the refusal says why when it is the reach: his play of 10-05, the flask at a troll 45 ft below the roof read as "oil flask at 0 hp trolls")
      var itR = window.DS.DATA.items[B.itemId], whyR = itR && itR.use.effect === 'damage' && wi && G.hostile(u, wi) ? (G.range(u, wi) > 20 ? 'the flask goes 20 ft, and ' + D.Battle.nm(wi) + ' is ' + G.range(u, wi) + ' ft off (the height counts)' : !G.los(u, wi).clear ? 'no line to ' + D.Battle.nm(wi) : '') : '';
      if (!whyR && itR && itR.use.effect === 'fortify' && wi && !G.hostile(u, wi) && !wi.object && wi.hp <= 0) whyR = wi.name + ' is down: a ' + itR.name + ' is for someone on their feet'; // (the pie raises no one: 10-05 night, his "failing to rez from 0 (fine)")
      return B.card(['{o}Not a target for that' + (whyR ? ': ' + whyR : '') + '.{/}'], whyR ? 200 : 120); }
    if (tool === 'torch') { if (v === 'ok') return UI.command(B, u, { do: 'throwtorch', x: x, y: y }); return B.card(['{o}Throw it to a square within 20 ft you can see.{/}'], 120); }
    if (tool === 'spell') {
      var S = B.spell, g = S.g, M = D.magic, cast = function (t) { UI.command(B, u, aimedCmd(S, t)); };
      // a target the spell turns away, said why: Enlarge on one already enlarged, or one it cannot see, out of range, no line -- js/magic.js whyNot, 10-21. The figure the mouse is on first
      // (hv), as the aim took it; the darts and the rays say it too (11-03, Griz: a dart clicked at a foe out of reach did nothing and said nothing, `v !== 'ok'` returned before the card)
      var turnedAway = function () {
        var wt = hv || w, refused = wt && M.whyNot(B, u, g, wt);
        if (refused) { D.sfx('error'); B.card(['{o}' + S.name + ': ' + D.Battle.nm(wt) + ' ' + refused + '.{/}'], 120); }
        else if (!wt && g.ignite && ((D.oil && (D.oil.at(B, x, y) || {}).lit === null) || M.webbed(B, x, y))) { D.sfx('error'); B.card(['{o}' + S.name + ': that square is out of range, out of sight or past a wall (' + g.range + ' ft, a clear line, one you can see).{/}'], 140); } // (oil or a web the bolt cannot light from here: M.igniteAt, 11-24)
      };
      if (g.shape === 'rays' || g.shape === 'darts') {
        if (v !== 'ok') return turnedAway();
        B.picks.push(spellTarget(B, u, g, x, y) || { x: x, y: y, size: 1, dark: true, name: 'the dark' }); // (a dart at the darkness; at a darkmantle on a friend, spellTarget)
        if (B.picks.length >= S.n) return cast({ units: B.picks.slice() });
        return B.card(['{y}' + S.name + '{/}: ' + B.picks.length + ' of ' + S.n + ' aimed.  {g}X takes the last back{/}'], 100000);
      }
      if (g.shape === 'allies') {
        // one picked clicked again is dropped again, and a spell's picks that hold every one it could take cast at once -- Bane on a lone foe, the one filling every pick
        // (10-21 night, his "Let it deselect, let 1 of 3 be all 3 on the same guy if there isn't multiples (even if the effect only applies once)"; 2e60774 had made the
        // second click cast, and with two foes there was no taking one back). The right button casts with the picks (turnInput). stack: a friend clicked again takes
        // another -- Social Sharing's dice; the Mascots' aims (S.cmd) keep their own count
        var added = false;
        if (v === 'ok') { var tA = spellTarget(B, u, g, x, y) || w, i = B.picks.indexOf(tA); if (i >= 0 && !g.stack) { B.picks.splice(i, 1); if (tA === S.auto) S.auto = null; } else { B.picks.push(tA); added = true; } } // (tA: the one taken -- the figure the mouse is on, a rider on the one standing there, hoveredAt)
        else if (byKey && B.picks.length) return cast({ units: B.picks.slice() });
        else return;
        if (B.picks.length >= S.n || (added && UI.picksFill(B, u, S))) return cast({ units: B.picks.slice() });
        var pn = []; B.picks.forEach(function (p) { var e = pn.filter(function (q) { return q.p === p; })[0]; if (e) e.n++; else pn.push({ p: p, n: 1 }); });
        return B.card(['{y}' + S.name + '{/}: ' + (pn.length ? pn.map(function (q) { return q.p.name + (q.n > 1 ? ' x' + q.n : ''); }).join(', ') : 'no one yet') + ' (' + B.picks.length + ' of ' + S.n + ').  {g}' + (pn.length ? 'One clicked again drops it; CAST below, the right button, or E off a target casts with these' : 'X back') + '{/}'], 100000);
      }
      if (v !== 'ok') { turnedAway(); return; }
      if (g.effects && !w) return cast({ x: x, y: y }); // (the spell on that empty square: Dispel Magic, M.effectsAt)
      if (g.shape === 'around') return cast({ x: u.x, y: u.y }); // (always round the caster, wherever the click)
      if (g.shape === 'sphere' || g.shape === 'cube' || g.shape === 'cone' || g.shape === 'line') { var zA = UI.aimZ(B, x, y); return cast(zA != null ? { x: x, y: y, z: zA } : { x: x, y: y }); } // (the point at the height picked, UI.stepAim: areas by height, 10-15)
      if (g.shape === 'wave' || g.shape === 'wall' || g.shape === 'teleport') return cast({ x: x, y: y });
      return cast(spellTarget(B, u, g, x, y) || w || M.igniteAt(B, u, g, x, y) || (M.guessDark(B, u, g, x, y) ? { x: x, y: y, size: 1, dark: true, name: 'the dark' } : null)); // (the guess: whoever stands there, or the dark itself)
    }
  }

  // ------------------------------------------------------------------ the X/Esc menu (and M, Tab): the party, the menu's style, and out
  // THE M MENU IS THE ONE MENU (js/menu.js; RULED 10-06, Griz: "ideal = identical menus", the grid's "2 - yeah, replaces the current grid menu for equip and
  // using items from there should be colored or greyed out by action economy you have on your turn"; "I think you can get the grid on the new menu pretty
  // easy, proceed"): the 8-bit's menu in its own look, a 256x240 window on the grid's screen; this is its host here -- the party as the fight has them
  // (each hero's sheet with the fight's own HP), the pack (B.inv), EQUIP by the grid's own rules (gearOptions / swapGear: each costs the action), the
  // options applied at once, the ways out (RESTART, THE LADDER, back) where the fight has them. The mouse points and clicks
  UI.MENU_X = 112; UI.MENU_Y = 15;
  function gridHost(B) {
    var R8 = window.DS.R, story = !!B.o.embed, cache = [];
    function sheet(u) { // the hero's sheet, its HP and slots the fight's own (a sheet in front of the sheet: equip, abilities, the book read through)
      var c = cache.filter(function (x) { return x.u === u; })[0];
      if (!c) { c = { u: u, p: Object.create(u.src) }; cache.push(c); }
      var p = c.p; p.hp = Math.max(0, u.hp); p.maxhp = u.maxhp; p.ko = u.dead || u.hp <= 0; p.name = u.name; if (u.slots) p.slots = u.slots;
      if (u.feats) p.feats = u.feats; // (the figure's own pools -- Lay on Hands, Second Wind, Arcane Recovery -- as the slots: the sheet's showed the pool unspent till the floor handed back, and its row never greyed at 0. 11-03 night, the house lane's Tuesday 4, his "lay on hands not spending points in top down roam menu casting?")
      return p;
    }
    function unitOf(h) { var c = cache.filter(function (x) { return x.p === h; })[0]; return c ? c.u : null; }
    // (B.menuUnits / menuCalm / menuAct / menuClosed / menuOrder: a host of the grid's own that walks out of a fight -- the roam's party token, js/roam.js 10-13, Griz:
    // "Gonna have to see the whole party menu on menu even when it's in party token mode, and even if barley is front man should be able to have Aurdin equip a lantern")
    var calm = !!(B.menuCalm && B.menuCalm());
    var houseFloor = calm && !!(B.roam && D.house && D.house.playing && D.counter); // (THE SECOND GAME's house, walking a floor: its JOURNAL, purse and renown on the menu)
    function heroes(guest) { return (B.menuUnits ? B.menuUnits() : B.units).filter(function (u) { return u.side === 'party' && !u.object && u.src && u.src.equip && !u.summon && !u.familiar && !!u.guest === guest; }); }
    // the grid's own figures for the panel and STATUS (10-07, the menus lane §2.2: "the grid's own sheets could stand in"): the hero's sheet standing, facing out, its
    // head and shoulders in the panel's 20x32 (as the old PARTY panel cut it) and head to foot in STATUS's 32x48; drawn once its image is in, null till then
    var figs = {};
    function figure(h, w, hh) {
      var u = unitOf(h); return D.spr.menuFigure(u && u.sheet, w, hh, figs); // (the hero's portrait where one was drawn, else the figure: js/sprites.js S.menuFigure, 11-11)
    }
    var gu = gearHero(B), turn = gu ? sheet(gu) : null, COSTW = { A: 'the action', B: 'the bonus action', F: 'free', M: 'movement' };
    return {
      // the ring's own lists for the hero whose turn it is (10-07, the menus lane §2.1 and his find on the grid's menu: "doesn't work for items, skills, or magic"):
      // ITEMS, MAGIC and SKILLS show what the ring would, lit as the ring lights it, each with the ring's why; a pick goes to the ring's own flow -- the aim on the
      // floor, the tool, the command -- and the menu closes on it, never a popup
      fight: calm ? null : { hero: turn,
        ring: function (kind) {
          if (!gu) return [];
          if (kind === 'items') { var fastI = gu.subclass === 'Thief' && gu.turn.bonus > 0; return B.itemList(gu).map(function (e) { e.cost = e.cost || (e.use.effect !== 'rope' && fastI ? 'B' : 'A'); return e; }); } // (its cost, for the menu's colour: Fast Hands the bonus -- battle.js commands' ITEM)
          if (kind === 'spells') return D.magic.list(B, gu);
          return B.commands(gu).filter(function (c) { return CHANNEL[c.id] || PLAYS[c.id] || SKILLS[c.id] || c.skill || FRONT[gu.cls] === c.id; }); // (the ring's SKILLS and CHANNEL DIVINITY, and a martial's feature off the first ring: UI.cmds)
        },
        pick: function (kind, e) {
          if (!gu) return;
          B.list = null; B.clearCards();
          if (kind === 'items') return itemAim(B, gu, e);
          if (kind === 'spells') { e.kind = 'spell'; return spellAim(B, gu, e); }
          return pickCommand(B, gu, e);
        } },
      party: function () { return heroes(false).map(sheet); },
      guests: function () { return heroes(true).map(sheet); },
      pack: function () { return B.inv.filter(function (s) { return s.n > 0; }); },
      give: function (id, n) { var s = B.inv.filter(function (x) { return x.id === id; })[0]; if (s) s.n += n || 1; else B.inv.push({ id: id, n: n || 1 }); },
      take: function (id, n) { var s = B.inv.filter(function (x) { return x.id === id; })[0]; if (s) s.n -= n || 1; },
      info: function () {
        var o = { place: (B.fight && (B.fight.title || B.fight.name)) || (D.MAPS[B.o.map] || {}).name || '' };
        if (houseFloor) { var jn = D.counter.journal(B), pq = jn && jn.quests.filter(function (q) { return q.id === jn.pin && !q.done; })[0]; o.silver = B.roam.silver || 0; o.renown = jn ? jn.renown : 0; o.pin = pq ? pq.name : null; } // (the house's floor: its purse, renown and pinned quest -- js/counter.js, 10-21)
        return o;
      },
      canSave: function () { return !!(calm && B.menuSave && B.menuSave()); }, // (the roam's floor inside the 8-bit: SAVE by a hand-back, js/roam.js R.save)
      touch: houseFloor, // (the house's floor: the Light on the one it touches, asked -- js/menu.js MagicPage, js/house.js FD.cast)
      notes: D.house && D.house.playing ? function () { D.house.notes(); } // (the second game's NOTES, in a town, on a floor, in a fight: deep16/js/house.js H.notes)
        : B.o.pocket && D.pocketdm && D.pocketdm.notes && D.pocketdm.tableOf() ? function () { D.pocketdm.notes(B); }
        : D.house && D.house.cardNow && D.house.cardNow() ? function () { D.house.cardNotes(); } : null, // (a card of Sylvia's with neither: the house's box, stamped with the card -- js/house.js H.cardNotes, 11-19) // (a Pocket DM fight's: the same box on the table's own notes -- js/pocketdm.js PD.notes, 11-12, Griz: "still looking for the 'same menu' (with a notes section) on the 'm' key")
      wait: calm && D.hours && D.hours.canWait(B) ? function () { D.hours.wait(B); } : null, // (WAIT to the next bell on Silverton's street: deep16/js/hours.js, 10-28)
      walker: function (h) { return figure(h, 20, 32); }, portrait: function (h) { return figure(h, 32, 48); },
      unit: function (h) { return unitOf(h); }, // (the hero's figure on the grid: its conditions as they stand in the fight -- the menu's tints and EFFECTS, js/menu.js, 11-24)
      whyNot: function () { return ''; },
      famForms: houseFloor && D.house.famForms ? function (h, sp) { return D.house.famForms(h, sp, B); } : null, // (Find Familiar's WHAT SHAPE? on the house's floor: js/house.js, 10-31)
      famHad: houseFloor && D.house.famHad ? function (h) { return D.house.famHad(h, B); } : null, // (A NEW SHAPE? first when one serves already: js/house.js, 11-03 night)
      // the light in a hero's hand on the grid (u.torch, js/light.js): EQUIP's LIGHT row
      light: function (h) { var u = unitOf(h), L = D.light; if (!u || !u.torch) return null; var id = u.torch.item || L.kindOf(u.torch), it = window.DS.DATA.items[id]; return { id: id, name: it ? it.name : L.word(u.torch), hooded: L.kindOf(u.torch) === 'lantern' }; }, // (u.torch: { lit, kind, item, hood }, item set only for the lamp)
      wielding: function (h) { var u = unitOf(h); return u && u.sheathed ? 'away' : ''; }, // (a weapon PUT AWAY: EQUIP says so)
      offThrown: function (h) { var u = unitOf(h); return u && u.offhandThrown && u.offhand ? u.offhand.name : ''; }, // (the off hand's weapon thrown: EQUIP's OFFHAND empty, 11-21 -- his "party 'equip' menu showed dagger equipped (round after 2 throws)")
      journal: houseFloor ? function () { return D.counter.journal(B); } : null, // (the house's JOURNAL on its floor: Winters' Errands -- js/counter.js C.journal, 10-21)
      // EQUIP's choices in the fight: battle.js gearOptions (a weapon from the pack, the shield on or off: the action), and the free hand's -- the weapon PUT AWAY or
      // DRAWN (10-07, his find: "cannot stow from menu"; the ring's PUT AWAY, exec 'putaway'), and the LIGHT: the one in hand set down, thrown, put out or hooded, or one
      // taken up off the floor, out of the barrel or the pack (his find: "torches cannot be equipped") -- each the ring's own command, with its cost and its why
      fightEquip: function () {
        if (!gu) return [];
        var out = B.gearOptions(gu).map(function (o) { o.cost = o.free ? 'F' : 'A'; return o; }), LIGHTS = { droptorch: 1, throwtorch: 1, dousetorch: 1, hooddown: 1, hoodup: 1, pickuptorch: 1, barreltorch: 1 }; // (a change of gear: the action)
        B.commands(gu).forEach(function (c) {
          if (c.id === 'puton') out.push({ kind: 'cmd', slot: c.slot || 'ring', cmd: c, cost: c.cost, label: window.DS.DATA.items[c.item] ? window.DS.DATA.items[c.item].name : c.label, short: COSTW[c.cost], note: COSTW[c.cost] + ': ' + c.note, ok: c.ok, why: c.why }); // (a Ring of Flying from the pack: EQUIP's RING row, the standard ring -- 10-13, js/flight-ai.js)
          if (c.id === 'drawoffhand') out.push({ kind: 'cmd', slot: 'offhand', cmd: c, cost: c.cost, label: '(draw it)', short: COSTW[c.cost], note: COSTW[c.cost] + ': ' + c.note, ok: c.ok, why: c.why }); // (the OFFHAND's weapon, put away for a light: 10-15)
          if (c.id === 'putaway' || c.id === 'drawweapon') out.push({ kind: 'cmd', slot: 'weapon', cmd: c, cost: c.cost, label: c.id === 'putaway' ? '(put it away)' : '(draw it)', short: COSTW[c.cost], note: COSTW[c.cost] + ': ' + c.note, ok: c.ok, why: c.why });
          if (LIGHTS[c.id]) out.push({ kind: 'cmd', slot: 'light', cmd: c, cost: c.cost, label: '(' + c.label.toLowerCase() + ')', short: COSTW[c.cost], note: COSTW[c.cost] + ': ' + c.note, ok: c.ok, why: c.why });
        });
        if (!gu.torch) B.itemList(gu).forEach(function (e) { if (e.use && e.use.effect === 'light') out.push({ kind: 'item', slot: 'light', e: e, cost: e.cost || 'A', label: e.name, short: COSTW[e.cost || 'A'], note: COSTW[e.cost || 'A'] + ': lit, in hand', ok: e.ok, why: e.why }); });
        return out;
      },
      fightSwap: function (o) {
        if (!gu) return;
        B.list = null; B.clearCards();
        if (o.kind !== 'cmd' && o.kind !== 'item' && D.rec && D.rec.equip) D.rec.equip(B, gu, o); // (the swap a step in the play record: js/record.js REC.equip, 12-02 evening)
        if (o.kind === 'cmd') return pickCommand(B, gu, o.cmd);
        if (o.kind === 'item') return itemAim(B, gu, o.e);
        B.swapGear(gu, o);
      },
      exits: function () {
        if (D.house && D.house.playing && (B.o.house || B.roam)) return [{ label: 'TO THE TITLE', value: 'title' }]; // (THE SECOND GAME's house: no way round a fight; the title, what is unsaved left -- js/house.js)
        if (story) return []; // (inside the 8-bit game the fight is the story's: no way round it)
        return [{ label: B.roam ? 'START THE FLOOR AGAIN' : 'RESTART THE FIGHT', value: 'restart' }].concat(B.o.onDone ? [] : [{ label: 'THE LADDER', value: 'ladder' }], [{ label: UI.backLabel(), value: 'out' }]); // (a test floor's door, no house: the floor laid again, not "the fight" -- 12-02)
      },
      mascotGame: function () { return UI.mascotGame(B); }, // (the MENU STYLE row set the Mascot games' own setting here till 10-15; MENU TYPE is the one row now -- js/menu.js gridRows)
      optsChanged: function (o) { var was = [UI.opts.style, UI.opts.mpStyle, UI.opts.menu].join(); UI.opts.style = o.style === 'window' ? 'window' : o.style === 'ring2' ? 'ring2' : 'ring'; if (UI.STYLES.indexOf(o.mpStyle) >= 0) UI.opts.mpStyle = o.mpStyle; UI.opts.menu = UI.STYLES.indexOf(o.menu) >= 0 ? o.menu : null; if ([UI.opts.style, UI.opts.mpStyle, UI.opts.menu].join() !== was) { UI.urlMenu = null; B.cmdSel = 0; B.list = null; B.ringA = B.ringB = B.ringC = null; } /* (the new style's ring from its start, 10-17) */ /* (a MENU STYLE picked in the fight wins over the page's &menu=, 10-09) */ UI.opts.autoEnd = o.autoEnd !== false; UI.opts.logFull = !!o.logFull; /* (the COMBAT LOG row: js/clog.js, 12-02) */ if (UI.ASKS.indexOf(o.confirmEnd) >= 0) UI.opts.confirmEnd = o.confirmEnd; if (UI.PACES.indexOf(o.pace) >= 0) UI.opts.pace = D.PACE = o.pace; var sc0 = UI.opts.scale | 0; UI.opts.scale = o.scale >= 1 && o.scale <= 9 ? o.scale | 0 : 0; if (UI.opts.scale !== sc0 && !(D.embed && D.embed.on)) { D.forceScale = UI.opts.scale; D.fit(); } /* (GRID SCALE in the fight's own OPTIONS, 10-15, the menus lane's one OPTIONS: kept with the rest -- UI.saveOpts writes UI.opts -- and taken at once where the page is the grid's own; a fight inside the 8-bit's frame fits the frame, as main.js) */ UI.saveOpts(); restyle(B); },
      order: calm && B.menuOrder ? function () { B.menuOrder(); } : null,
      run: function (kind, a, done) {
        if (calm && B.menuAct && B.menuAct(kind, a, unitOf)) { done(); return; }
        if (kind === 'kofi') { try { window.open('https://ko-fi.com/grimgriz', '_blank'); } catch (e) { } }
        if (kind === 'exit') {
          B.menu = null;
          if (a.to === 'title' && D.house) { D.house.toTitle(); done(); return; }
          if (a.to === 'restart') { D.pop(); D.push(new D.Battle(B.o)); }
          if (a.to === 'ladder') UI.go('?ladder');
          // the ladder, the Pocket DM, the road -- the one that called the fight -- or, a door of its own, the SECOND game's title (12-02, the fixes seat, his 11-27 "a check on
          // where the m-menu exit goes from various invocations": it went to '../', the first game's title, under a label from before the games were two, RETURN TO SILVERTON;
          // the first game never hands off here since 10-20). Nothing is written
          if (a.to === 'out') { if (B.o.onDone) { D.pop(); B.o.onDone(null); } else UI.go(UI.titleHref()); }
        }
        done();
      },
      close: function () { B.menu = null; if (calm && B.menuClosed) B.menuClosed(); }
    };
  }
  UI.openMenu = function (B) { D.sfx('popup'); B.menu = { m: window.DS.MENU.open(gridHost(B)) }; };
  // the grid's keys and mouse, in the menu's terms
  function menuKeys() {
    var mo = I.mouse || {}, x = mo.x - UI.MENU_X, y = mo.y - UI.MENU_Y;
    return { pressed: function (b) { return I.pressed(b); }, repeat: function (b) { return I.repeat(b); },
      mouse: { x: x, y: y, moved: !!mo.moved, click: !!mo.click && x >= 0 && y >= 0 && x < 256 && y < 240, rclick: !!mo.rclick, wheel: mo.inside ? (mo.wheel || 0) : 0 } }; // (the wheel too: the one menu scrolls its rows, 10-14)
  }
  UI.menuKeys = menuKeys; // (the climb's level-up pick drives the one menu with the grid's keys too, 10-14)
  // the hero whose turn it is, for EQUIP (a guest's gear is its own)
  function gearHero(B) { var u = B && B.req && B.req.turn; return u && u.side === 'party' && !u.guest && u.src ? u : null; }
  UI.backLabel = function () { var B = D.battle; return B && B.o.onDone ? (B.o.backTo ? 'BACK TO ' + B.o.backTo.toUpperCase() : B.o.climb ? 'BACK TO THE CLIMB' : B.o.pocket ? 'BACK TO THE POCKET DM' : B.o.world ? 'BACK TO THE ROAD' : 'BACK TO THE LADDER') : 'TO THE TITLE'; }; // (a door of its own: the second game's title -- UI.titleHref, 12-02)
  UI.titleHref = function () { return location.pathname; }; // (deep16/ with no question: the second game's title, js/main.js)
  UI.go = function (href) { if (/^\?/.test(href)) location.search = href; else location.href = href; }; // (one way off the page, so a bench can catch it: dev/bench16.js mode=mexit1202)
  UI.menuInput = function (B) {
    if (B.menu && B.menu.m) B.menu.m.update(menuKeys()); // (the one menu, 10-06; the old grid menu cut 10-07, unreached since 3431a54)
  };
  function restyle(B) { if (B.req && B.req.turn && (B.tool === 'move' || B.tool === 'menu')) B.tool = rest(); }
  UI.resultInput = function (B) {
    UI.camera(B);
    if (B.autoBack && B.o.onDone) { B.autoBack = false; D.pop(); B.o.onDone(B.result); return; } // (a floor's fight: the VICTORY panel's E is the way back -- battle.js finish, o.straightBack)
    if (I.pressed('a') || (I.mouse.click && !overUI(B))) {
      D.sfx('confirm');
      if (B.o.onDone) { D.pop(); B.o.onDone(B.result); return; } // back to the ladder with the result
      D.pop(); D.push(new D.Battle(B.o));
    }
  };

  // ------------------------------------------------------------------ drawing
  // the tall faces go nigh-translucent over whatever stands behind them (10-04, Griz: "nigh-translucent walls (that are invisible unless player trying to move cursor on them?)"): a square standing 10 ft or more above
  // a figure behind it, or the cursor square behind it, is drawn faint where it would hide them, and whole again while the cursor is on it (js/iso.js draws a tile prop at its `alpha`). Only on a map that rises 10 ft (G.tall)
  function fadeFaces(B) {
    var m = D.iso.map; if (!m || !G.tall()) return;
    var tall = 4 * G.map.def.step, HW = 32, HH = 16, pts = [];
    B.units.forEach(function (u) { if (G.standing(u)) pts.push({ x: u.x, y: u.y, z: G.gzAt(u, u.x, u.y), head: 44 }); });
    if (B.cursor) pts.push({ x: B.cursor.x, y: B.cursor.y, z: m.gz(B.cursor.x, B.cursor.y), head: 0 });
    m.props.forEach(function (p) {
      if (p.kind !== 'tile') return;
      p.alpha = 1;
      if (p.gz < tall || (B.cursor && B.cursor.x === p.sq.x && B.cursor.y === p.sq.y)) return;
      var ct = D.iso.center(p.sq.x, p.sq.y, p.gz), cb = D.iso.center(p.sq.x, p.sq.y, 0);
      for (var i = 0; i < pts.length; i++) {
        var q = pts[i]; if (q.x + q.y >= p.sq.x + p.sq.y || p.gz - q.z < tall) continue;
        var cu = D.iso.center(q.x, q.y, q.z);
        if (Math.abs(cu.x - ct.x) > HW + 8 || cu.y < ct.y - HH - q.head || cu.y > cb.y + HH) continue;
        p.alpha = 0.3; break;
      }
    });
  }
  UI.drawBattle = function (ctx, B) {
    var req = B.req, hero = req && (req.turn || (req.aim && req.aim.who)), objs = []; // (req.aim: the readied thing aimed on another's turn -- its holder's tool and reach, 10-02)
    B.uiRects = []; B.buttons = [];
    // whose eyes (10-01, Griz: "regardless of turn if you mouseover a party member/guest/ally it switches to their vision filter"): the
    // mouse on one of ours -- a hero, a guest, a summoned ally -- on a dark map shows the dark as that one sees it (js/light.js L.viewMap)
    var mo = I.mouse; B.viewAs = null;
    if (B.dark && mo.inside && mo.y < BAR_Y && !B.menu && !(req && (req.entry || req.scene))) { var vu = UI.pickUnit(B, mo.x, mo.y); if (vu && vu.side === 'party' && G.standing(vu)) B.viewAs = vu; }
    // the world at 1:1 into its own canvas, W/zoom wide, then onto the screen at the zoom (crisp where the backing
    // scale times the zoom is whole); menus, cards and the floating numbers go on top at full size
    // (the art-density pilot, 12-19, ?density=2 alone: the world's canvas KD pixels a game pixel, every draw into it scaled so, so a row cut at KD x lands pixel for
    // pixel and all the rest is drawn as it is, KD x KD a pixel -- js/sprites.js S.DENSE. KD is 1 with the switch off, and nothing here changes)
    var z = D.iso.zoom, vw = Math.ceil(D.W / z), vh = Math.ceil(D.H / z), KD = D.spr.DENSE.want ? D.spr.denseK(z) : 1, wc = worldCanvas(vw * KD, vh * KD), wx = wc.getContext('2d');
    if (D.spr.DENSE.want) { wx.setTransform(KD, 0, 0, KD, 0, 0); D.spr.DENSE.k = KD; }
    wx.fillStyle = '#000'; wx.fillRect(0, 0, vw, vh);
    D.iso.inWorld = true; // (before the figures are placed: their positions are the world canvas's)
    try {
      B.units.forEach(function (u) { if (D.fog && D.fog.hides && D.fog.hides(B, u)) return; var o = unitObj(B, u); if (o) objs.push(o); }); // (one on a square never seen not drawn: D.fog, 11-20)
      UI.liftOverFallen(objs);
      D.light.props(B).forEach(function (o) { objs.push(o); }); // a torch on the floor, dancing lights, a daylight set at a point
      if (D.looks) D.looks.props(B).forEach(function (o) { objs.push(o); });
      if (D.walls) D.walls.props(B).forEach(function (o) { objs.push(o); }); // the walls (js/walls.js) // the floating weapons, the guardian, the spirits' wheel (js/looks.js)
      wallWebs(B).forEach(function (o) { objs.push(o); }); // the silk up the walls behind a map's webs, and its corner webs
      webObjs(B).forEach(function (o) { objs.push(o); }); // the webs themselves, each piece in the round at its hub
      ropeObjs(B).forEach(function (o) { objs.push(o); }); // the ropes down the faces, a tiny grapple at each top (10-04)
      if (D.Battle.groundObjs) D.Battle.groundObjs(B).forEach(function (o) { objs.push(o); }); // the thrown weapons on the floor (battle.js, 11-10)
      bucketObjs(B).forEach(function (o) { objs.push(o); }); // the rope bucket's coil (10-04 night)
      barrelObjs(B).forEach(function (o) { objs.push(o); }); // the torch barrel's torches (10-05 night)
      // riders: a big one (a horse, foot [2, 1]) stands at the middle of its squares; a startle (r.anim) plays once, then idle
      (B.riders || []).forEach(function (r) {
        var f = r.foot || [1, 1], c = D.iso.center(r.x + (f[0] - 1) / 2 + (r.dx || 0), r.y + (f[1] - 1) / 2 + (r.dy || 0), r.gz), s = D.iso.toScreen(c.x, c.y); // (dx, dy: a part of its square off its middle -- the two in the wagon's bed, in from its rims: 11-10)
        objs.push({ depth: r.depth != null ? r.depth : r.x + r.y + (f[0] - 1) + (f[1] - 1) + 0.6, gz: r.gz, draw: function (ctx) { // (r.depth: a rider's own place in the sort -- the bay in its stall, before the stall's near rails: js/inn.js In.barnHorses, 12-08)
          var a = r.anim && r.anim !== 'idle' && D.spr.anim(r.sheet, r.anim) && B.t - r.animT <= D.spr.duration(r.sheet, r.anim) + 6 ? r.anim : 'idle';
          if (f[0] > 1 || f[1] > 1) { ctx.fillStyle = 'rgba(10,8,16,.38)'; ctx.beginPath(); ctx.ellipse(s.x, s.y, 20, 7, 0, 0, 7); ctx.fill(); }
          var drawR = function (x, y) { D.spr.draw(ctx, r.sheet, a, r.facing, a === 'idle' ? B.t + r.x * 7 + r.y * 13 : B.t - r.animT, x, y, a === 'idle' ? {} : { once: true }); };
          if (r.arch && D.innprops && D.innprops.archDraw && D.innprops.archDraw(ctx, r, drawR)) return; // (the one in the wagon's back, inside its arch: js/innprops.js, 11-21)
          if (r.see) { ctx.save(); ctx.globalAlpha = r.see; } // (the bay see-through while it hides one of the party: js/innprops.js IP.tick, 12-21)
          drawR(s.x, s.y);
          if (r.see) ctx.restore();
        } });
      });
      FX.list.forEach(function (f) { if (!f.screen) objs.push({ depth: f.depth != null ? f.depth : 1e6, gz: f.gz || 0, draw: function (c) { f.draw(c); } }); }); // (f.depth: an effect that lies on the floor, FX.ripples at -1, is sorted in under the figures)
      DEFER = objs; WCTX = wx;
      fadeFaces(B);
      D.iso.draw(wx, objs, function (c) { overlay(c, B, hero); if (B.floorMarks) B.floorMarks(c); }); // (B.floorMarks: a host's own marks on the floor, under the figures -- the roam's ORDER box, js/roam.js)
      if (B.dark) D.light.pass(wx, B, vw, vh); // torchdark: the light pass over the world (the player sees it all, dimmed where the four can't)
      if (D.dusk && D.dusk.pass) D.dusk.pass(wx, B, vw, vh); // (a dusk tint, a look only, on a floor that has it: js/gulch.js D.dusk, 11-20)
      if (D.fog && D.fog.pass) D.fog.pass(wx, B, vw, vh); // (the fog of war on a roam that has it: what was never seen black -- js/gulch.js D.fog, the try of 11-20)
      if (B.marksOver) B.marksOver(wx); // (a host's own lines over the light: the roam's ORDER box, js/roam.js)
      drawPathDots(wx);
      drawPathMarks(wx);
      drawLabels(wx);
      UI.xrayHover = (B.simple && B.simple.m && B.simple.m.hoverFoe) || (hero && B.cursor ? underCursor(B) : null); UI.xrayShown = null; // (the one the mouse means -- the simple fight's FIGHT arrow's, js/simple.js -- for the x-ray's see-through: 10-29)
      xray(wx, B, objs, hero || B.active); // a figure hidden behind another shows through as its outline
      // a rider the cursor means (a darkmantle on a head: underCursor) outlined, so the mouse shows it is on it (10-01, Griz: "I can't get any indication I'm mousing over the one on his head")
      var hr = hero && underCursor(B), ho = hr && hr.riding && objs.filter(function (o) { return o.unit === hr && o.shown; })[0];
      if (ho) D.spr.outline(wx, hr.sheet, ho.shown.anim === 'hurt' && !D.spr.anim(hr.sheet, 'hurt') ? 'idle' : ho.shown.anim, hr.facing || 0, ho.shown.t, ho.shown.x, ho.shown.y, G.hostile(hero, hr) ? R('red', 4) : R('glow', 2), { alpha: 0.95, once: ho.shown.once, frame: ho.shown.frame, scale: ho.shown.k });
    } finally { D.iso.inWorld = false; DEFER = null; WCTX = null; D.spr.DENSE.k = 1; }
    var dev = z * D.R;
    ctx.imageSmoothingEnabled = Math.abs(dev - Math.round(dev)) > 1e-6;
    var shk = B.shakeT > 0 && (B.shakeT % 10) < 4; // (the roost coming down: a shake every ten frames, as the 8-bit's swarm)
    ctx.drawImage(wc, 0, 0, vw * KD, vh * KD, shk ? Math.round((Math.random() - 0.5) * 6) : 0, shk ? Math.round((Math.random() - 0.5) * 4) : 0, vw * z, vh * z);
    if (z * D.R < 1 - 1e-9) farMarks(ctx, B); // (a far step: the figures are a few pixels tall -- a mark on each, 10-04 night, Griz: "great idea")
    if (B.paintUnder) B.paintUnder(ctx); // (a floor's hour over its picture, under everything drawn after: the night on an outdoor roam -- js/roam.js R.paintUnder, 11-05)
    ctx.imageSmoothingEnabled = false;
    FX.list.forEach(function (f) { if (f.screen) f.draw(ctx); });
    if (!B.cine) strip(ctx, B); // (B.cine: a show's scene, js/gameshow.js -- no turn strip and no bar over it)
    if (B.skylight) D.text(ctx, B.skylight.name.toUpperCase() + '  ' + (G.standing(B.skylight) ? B.skylight.hp + '/' + B.skylight.maxhp : 'BROKEN'), D.W / 2, 14, G.standing(B.skylight) ? R('glow', 2) : R('red', 4), 'center'); // (the defend fight's object, under the strip)
    if (!B.menu && D.clog) D.clog.draw(ctx, B); // (the combat log, bottom left: js/clog.js, 12-02)
    if (!B.menu) cards(ctx, B); // (the M menu open: its cards go over it, below -- a cast's word from the menu sat under the menu, 11-05)
    var ey = B.dark && B.eyes; // (the one under the mouse, or the hero whose turn it is on a map with no light: js/light.js L.pass)
    if (ey) { var vm = D.light.viewMap(B, ey); D.text(ctx, 'EYES: ' + ey.name + ' · ' + [vm.blind ? 'blinded' : vm.dv ? 'darkvision ' + vm.dv : 'no darkvision', vm.bs ? (ey.truesight ? 'truesight ' : 'blindsight ') + vm.bs : ''].filter(Boolean).join(', '), 5, BAR_Y - 22, R('glow', 2)); } // (whose eyes the dark is drawn by: a line above the tooltip's bottom one)
    tooltip(ctx, B, hero);
    if (B.screenOver) B.screenOver(ctx); // (a host's own over the screen: a store's name on its sign while walking a town -- js/roam.js R.screenOver)
    // the square under the cursor, by the grid's own numbering, top right (Griz, 10-01: "Me getting better at pointing to the tile by
    // your numbering or some standardized tile referencing"): x counts from the far upper-left wall, y from the far upper-right, so
    // (0, 0) is the map's top corner; x grows down to the right, y down to the left -- he can say "4,1" and mean the seat's 4,1
    // (walking a floor the grid's cursor stands still, so the square under the mouse is the roam's own hover -- 10-21, Griz: "that 5, 10 up in the corner used to
    // identify the tile i was mousing over... that can help in communicating with seats")
    var cq = B.roam && (B.roam.mode === 'walk' || B.roam.mode === 'order') && !B.req && !B.menu ? B.roam.hover : B.cursor;
    if (cq && G.map.at(cq.x, cq.y)) D.text(ctx, cq.x + ',' + cq.y, D.W - 5, 3, R('silver', 5), 'right');
    if (!B.cine) bar(ctx, B, hero);
    if (hero && UI.style(B) === 'window') cmdWindow(ctx, B, hero);
    if (hero && UI.style(B) !== 'window') cmdRing(ctx, B, hero);
    if (hero && B.tool === 'spell' && B.spell && B.spell.g.shape === 'allies' && B.picks.length) castButton(ctx, B);
    var iw = B.inspect || (B.tool === 'spell' && B.spell && B.peek); if (iw) inspect(ctx, iw); // (B.peek: the one under the cursor while a spell is aimed)
    if (req && req.prompt) prompt(ctx, B, req.prompt);
    if (req && req.entry) entry(ctx, B);
    if (req && req.scene) scene(ctx, B, req.scene);
    if (req && req.victory) victory(ctx, B, req.victory);
    if (B.review && D.clog) D.clog.drawReview(ctx, B); // (the combat log's review over everything: js/clog.js, 12-02)
    if (B.menu) { menu(ctx, B); cards(ctx, B); } // (Tuesday 3, his 10-31 "the 'nothing happens' appears underneath the menus that don't drop when you click to cast it": a cast's card over the menu, the menu kept open for the next -- RULED 11-05, "go with leans")
  };
  UI.drawReq =function (ctx, B, req) { if (req.prompt) prompt(ctx, B, req.prompt); if (req.entry) entry(ctx, B); if (req.scene) scene(ctx, B, req.scene); if (req.victory) victory(ctx, B, req.victory); }; // (the simple fight's: its boxes under them -- js/simple.js)

  // the far steps' marks (10-04 night): a diamond on every standing figure in the side's colour -- ours glow-blue, a guest or an ally moss, a foe red -- the active one ringed gold
  UI.farMarks = function (ctx, B) { farMarks(ctx, B); }; // (for a bench: the marks a far step draws)
  function farMarks(ctx, B) {
    B.units.forEach(function (u) {
      if (!G.standing(u) || (u.riding && u.master) || u.object) return;
      if (D.fog && D.fog.hides && D.fog.hides(B, u)) return; // (one on a square the fog hides gets no mark either: 11-20, his "the 'see icons at far away zoom' included the ettercap in fog of war")
      var p = unitPos(B, u), col = u.side === 'foe' ? R('red', 4) : u.side === 'party' && !u.guest ? R('glow', 2) : R('moss', 3);
      var dia = function (r, h) { ctx.beginPath(); ctx.moveTo(p.x, p.y - h); ctx.lineTo(p.x + r, p.y); ctx.lineTo(p.x, p.y + h); ctx.lineTo(p.x - r, p.y); ctx.closePath(); };
      ctx.fillStyle = R('outline', 0); dia(7, 5); ctx.fill();
      ctx.fillStyle = col; dia(5, 3); ctx.fill();
      if (u === B.active) { ctx.strokeStyle = R('gold', 4); ctx.lineWidth = 1; dia(9, 7); ctx.stroke(); }
    });
  }
  // the rope bucket's coil (B.ropeBucket, 10-04 night): a few turns of hemp and the hook on the crate's top, in the sort just after the crate
  function bucketObjs(B) {
    var b = B.ropeBucket; if (!b) return [];
    return [{ depth: b[0] + b[1] + 0.55, gz: G.map.gz(b[0], b[1]), layer: 1, draw: function (ctx) {
      var c = D.iso.center(b[0], b[1], G.map.gz(b[0], b[1])), s = D.iso.toScreen(c.x, c.y), x = s.x, y = s.y - 14;
      ctx.save(); ctx.lineWidth = 2;
      [[9, 4, 3], [6, 3, 1], [3, 1.5, 3]].forEach(function (e) { ctx.strokeStyle = R('leather', e[2]); ctx.beginPath(); ctx.ellipse(x, y, e[0], e[1], 0, 0, Math.PI * 2); ctx.stroke(); });
      ctx.fillStyle = R('silver', 5); ctx.fillRect(x + 8, y - 4, 1, 4); ctx.fillRect(x + 7, y - 1, 3, 1); ctx.fillRect(x + 6, y - 2, 1, 1);
      ctx.restore();
    } }];
  }

  // the torch barrel's torches (B.torchBarrel, 10-05 night): three handles up out of the crate's top, a lamp's flame flickering on the tallest
  function barrelObjs(B) {
    var b = B.torchBarrel; if (!b) return [];
    return [{ depth: b[0] + b[1] + 0.55, gz: G.map.gz(b[0], b[1]), layer: 1, draw: function (ctx) {
      var c = D.iso.center(b[0], b[1], G.map.gz(b[0], b[1])), s = D.iso.toScreen(c.x, c.y), x = s.x, y = s.y - 13, f = (B.t >> 3) & 1;
      ctx.save();
      [[-6, 10, 2], [-1, 14, 3], [4, 9, 2]].forEach(function (h) { ctx.fillStyle = R('leather', h[2]); ctx.fillRect(x + h[0], y - h[1], 3, h[1]); ctx.fillStyle = R('stone', 1); ctx.fillRect(x + h[0] - 1, y - h[1] - 1, 5, 4); }); // (the handles, and their pitch-wrapped heads)
      ctx.fillStyle = R('gold', 3); ctx.fillRect(x - 2, y - 19, 5, 4); ctx.fillStyle = R('gold', 5); ctx.fillRect(x - 1, y - 22 - f, 3, 4 + f); // (the one taken to the door's lamp: alight)
      ctx.restore();
    } }];
  }

  // ------------------------------------------------------------------ a cutscene beat (the gimmick, Griz 09-28: "a quick cutscene close-up of Aurdin
  // and then that mp3, then a close up of the cloaker showing it hit, then big close up cloaker face"): one figure blown up over
  // a vignette, a caption under it; `hit` flashes it and lands three darts up its body; `face` frames its head
  function scene(ctx, B, sc) {
    if (sc.draw) { sc.draw(ctx, sc.t || 0, D.W, D.H); if ((sc.t || 0) > 60 && ((sc.t >> 5) & 1)) D.hint(ctx, 'E', D.W - 16, D.H - 14, R('stone', 5)); return; } // (a picture drawn by its own hand: the landlord's, js/wet.js)
    var t = sc.t || 0, u = sc.who, k = sc.scale || 3, red = sc.tone === 'red', blue = sc.tone === 'blue', top = D.spr.top(u.sheet); // (tone: red, or blue for the dunking booth -- 10-05)
    // `sheet` (11-24, the joke egg's faces -- Griz: "what about recut of gnoll laugh at a prettier scale?"): a CLOSE-UP sheet of the figure, cut `up` times its
    // grid sheet's size from the art desk's own pages (tools/pixelate.py write_closeup), drawn at the beat's scale over `up` and framed by the figure's own
    // sheet -- the same figure, the art desk's detail, where the grid's 53-px figure blown up 7 times was blocks of 49
    var sh = sc.sheet && D.SHEETS && D.SHEETS[sc.sheet] ? sc.sheet : u.sheet, up = sh !== u.sheet ? (D.SHEETS[sh].up || 1) : 1;
    // `outro` (10-02, Aurdin's joke: "then zoomed back out"): over the beat's last ticks the backdrop thins, the figure shrinks and fades, and the
    // fight comes up behind it
    var oq = sc.outro ? Math.max(0, Math.min(1, (t - ((sc.frames || 120) - sc.outro)) / sc.outro)) : 0;
    ctx.save(); ctx.globalAlpha = 1 - oq;
    ctx.fillStyle = red ? 'rgba(34,4,8,0.94)' : blue ? 'rgba(4,8,30,0.94)' : 'rgba(5,5,12,0.94)'; ctx.fillRect(0, 0, D.W, D.H);
    var g = ctx.createRadialGradient(D.W / 2, D.H / 2 - 10, 10, D.W / 2, D.H / 2 - 10, 210);
    g.addColorStop(0, red ? 'rgba(150,26,36,0.55)' : 'rgba(70,84,140,0.4)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, D.W, D.H);
    // `zoomFrom` (Griz, 09-29: the change from the cloak to the monster "could be smoother"): the scene opens at that scale and eases
    // into its own over the first half second, the foot going with it, so a cut from the last scene's figure becomes a push-in
    var zf = sc.zoomFrom, ez = zf ? (function (x) { return x * x * (3 - 2 * x); })(Math.min(1, t / 34)) : 1;
    var fAt = (up !== 1 && D.SHEETS[sh].faceAt) || sc.faceAt || 0.72; // (a close-up whose face sits otherwise carries its own framing: the hyena's, its head low)
    var footNow = sc.face ? Math.round(D.H / 2 + top * k * fAt) : Math.round(D.H / 2 + top * k / 2 - 8);
    var foot = zf ? Math.round((D.H / 2 + top * zf / 2 - 8) + (footNow - (D.H / 2 + top * zf / 2 - 8)) * ez) : footNow;
    if (zf) k = zf + (k - zf) * ez;
    var o = {}; if (sc.hit && t < 44 && ((t >> 2) & 1)) { o.tint = R('bone', 2); o.tintAlpha = 0.85; }
    var anim = sc.anim === 'fly' && D.spr.anim(sh, 'swoop') ? 'swoop' : sc.anim && D.spr.anim(sh, sc.anim) ? sc.anim : 'idle'; // (the cloaker's flight in is its `swoop` row since 10-28: `fly` is the row a flier plays aloft)
    if (anim === 'attack' || anim === 'reveal' || (sc.swoop && (anim === 'fly' || anim === 'swoop'))) { o.once = true; }
    var tA = Math.max(0, t - (sc.animAt || 0)); // (`animAt`: the tick its animation starts from -- the reveal plays from its own first frame)
    // `swoop` (Griz, 09-29: the sheet "looks like a sequence to play at the end of the easter egg"): the figure flies in from the right,
    // growing as it comes, through its flight's eight poses, the last held -- toward whoever it is coming for, at the left
    var px0 = D.W / 2, py0 = foot, kk = k * (1 - 0.55 * oq);
    // (10-02, Aurdin's joke) `pan`: the camera tilts down onto the figure over its first `panDur` ticks (it rises into the frame from `pan` px below);
    // `bob`: shaking with laughter, a sprite's pixel up and down
    if (sc.pan) { var pq = Math.min(1, t / (sc.panDur || 50)); py0 += Math.round(sc.pan * (1 - pq * pq * (3 - 2 * pq))); }
    if (sc.bob) py0 -= Math.round(Math.abs(Math.sin(t / 3.4)) * kk);
    if (sc.swoop) { var pr = Math.min(1, t / Math.max(1, (sc.frames || 84) - 24)), ee = pr * pr * (3 - 2 * pr); px0 = D.W + 90 - (D.W + 90 - D.W * 0.24) * ee; py0 = foot - 46 + 72 * ee; kk = k * (0.75 + 0.95 * ee); }
    // `morph` { from, at, dur }: the figure starts as another of its animations (the cloaker hung as a cloak) and dissolves into its own
    // over `dur` ticks from `at`, trembling as it changes -- the unfurling
    var ma = sc.morph && D.spr.anim(sh, sc.morph.from) ? Math.max(0, Math.min(1, (t - sc.morph.at) / sc.morph.dur)) : 1, shake = sc.morph && ma > 0 && ma < 1 ? Math.sin(t * 2.3) * 2.2 * Math.sin(Math.PI * ma) : 0;
    ctx.save(); ctx.translate(px0 + shake, py0); ctx.scale(kk / up, kk / up);
    // `morph.animAt`: the target plays from that tick; `morph.hold`: the figure it leaves is held on its last frame; `over` { anim, alpha }:
    // a faint second drawing laid over the figure, pulsing and swelling (the cloaker's Moan, the phantasm heads)
    var facing = sc.facing == null ? 0 : sc.facing, one = function (an, al, tt, once) { var oo = Object.assign({}, o); if (al < 1) oo.alpha = al; if (once) oo.once = true; if (sc.frame != null && an === anim) oo.frame = sc.frame; /* (`frame`: one pose held -- Aurdin down, the hyena's still face, the gnoll's yawn: 10-02) */ D.spr.draw(ctx, sh, an, facing, an === 'attack' ? Math.min(tt, 60) : tt, 0, 0, oo); };
    if (sc.morph && ma < 1) { one(sc.morph.from, 1 - ma * ma, sc.morph.hold ? 99999 : t, sc.morph.hold); if (ma > 0) one(anim, ma, tA); } else one(anim, 1, tA);
    if (sc.over && D.spr.anim(sh, sc.over.anim)) {
      var pu = 0.5 + 0.5 * Math.sin(t / 5), fade = Math.min(1, t / 20);
      ctx.save(); ctx.scale(1.05 + 0.1 * pu, 1.05 + 0.1 * pu); ctx.globalAlpha = (sc.over.alpha || 0.65) * fade * (0.75 + 0.25 * pu);
      D.spr.draw(ctx, sh, sc.over.anim, facing, t, 0, 0, {}); ctx.restore();
    }
    ctx.restore();
    if (sc.hit) for (var i = 0; i < 3; i++) { // the darts landing: three bursts up the body, in turn
      var tt = t - i * 9; if (tt < 0 || tt > 32) continue;
      var px = D.W / 2 + [-28, 24, 4][i], py = foot - top * k * [0.3, 0.55, 0.78][i];
      ctx.strokeStyle = R('violet', 4); ctx.globalAlpha = 1 - tt / 32; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, 3 + tt * 1.7, 0, 7); ctx.stroke();
      ctx.fillStyle = R('bone', 2); ctx.fillRect(px - 1, py - 1, 3, 3); ctx.globalAlpha = 1;
    }
    if (sc.caption) {
      var w = D.textWidth(sc.caption) + 18, x = Math.round((D.W - w) / 2), y = D.H - 42;
      ctx.fillStyle = 'rgba(8,6,14,.92)'; ctx.fillRect(x, y, w, 17);
      ctx.strokeStyle = red ? R('red', 4) : blue ? R('blue', 3) : R('gold', 3); ctx.strokeRect(x + 0.5, y + 0.5, w - 1, 16);
      D.text(ctx, sc.caption, D.W / 2, y + 5, red ? R('red', 4) : blue ? R('blue', 3) : R('gold', 4), 'center');
    }
    ctx.restore(); // (the outro's fade)
    if (t > 60 && ((t >> 5) & 1)) D.hint(ctx, 'E', D.W - 16, D.H - 14, R('stone', 5));
  }

  // on a rope: drawn on its line -- the edge between its top and its foot, a little out from the face -- not in the middle of the foot's square (10-05, Griz: "climbing shows left of
  // rope, but when they get up they seem to step on tile right of rope first"); the sort keeps it in front of the rope
  function ropeLine(r) { return [r.at[0] + (r.foot[0] - r.at[0]) * 0.65, r.at[1] + (r.foot[1] - r.at[1]) * 0.65]; }
  // one who walks on water stands on its surface (11-15, the Ring of Water Walking): on a map whose water is one flat sheet over steps (`waterLevel`, the Flooded Stair) the
  // figure is drawn up at the sheet, not on the step under it -- a drawing only, as UI.wading's cut is
  UI.waterLift = function (u, x, y) {
    var d = G.map && G.map.def, s = G.map && G.map.at(x, y); if (!d || d.waterLevel == null || !s || !(s.ch === '~' || s.deep) || !G.waterWalker || !G.waterWalker(u) || G.aloft(u)) return 0;
    return Math.max(0, d.waterLevel - G.map.gz(x, y));
  };
  function unitPos(B, u) {
    var s = u.size || 1, gx = u.drawAt ? u.drawAt.x : u.x, gy = u.drawAt ? u.drawAt.y : u.y, gz = G.gzAt(u, gx, gy) + (u.upZ || 0) + (u.liftZ || 0) + UI.waterLift(u, gx, gy); // (drawAt: where a caster stands while his floating weapon swings; upZ: a figure drawn a storey up, no rule in it -- the party at the big room's window, js/secondact.js A.atWindow, 11-12; liftZ: one drawn standing up on a thing, sorted where it stands -- Willem on the wagon's box, js/inn.js, 11-21)
    var hangR = u.hang && u.hang.rope && G.hanging(u) ? u.hang.rope : null, onR = hangR;
    if (hangR && !u.tween) { var L0 = ropeLine(hangR); gx = L0[0]; gy = L0[1]; }
    if (u.tween) {
      // (a cliff, battle.js moveAlong, 10-04 -- Griz: "can we move them vertical": 'climb' goes up the face, then over the lip; 'drop' steps out over the edge, then falls, faster as it goes;
      // 'slip' gets part way up the face and comes back down where it started)
      var tw = u.tween, k = tw.t / tw.dur, kxy = k, kz = k, fx = tw.fx, fy = tw.fy, tx = u.x, ty = u.y;
      if (tw.mode === 'climb') { kz = Math.min(1, k / 0.75); kxy = Math.max(0, (k - 0.75) / 0.25); }
      else if (tw.mode === 'drop') { kxy = Math.min(1, k / 0.3); kz = Math.max(0, (k - 0.3) / 0.7); kz *= kz; }
      else if (tw.mode === 'ropedown') { kxy = Math.min(1, k / 0.25); kz = Math.max(0, (k - 0.25) / 0.75); } // (over the edge onto a rope, then down it hand over hand)
      if ((tw.mode === 'climb' || tw.mode === 'ropedown') && B) { // (up or down a rope: its foot's end on the rope's line)
        var isFoot = function (r, x, y) { return r.foot[0] === x && r.foot[1] === y; }, isTop = function (r, x, y) { return r.at[0] === x && r.at[1] === y; };
        onR = (B.ropes || []).filter(function (r) { return !r.cut && ((isFoot(r, tw.fx, tw.fy) && (isTop(r, u.x, u.y) || hangR === r)) || (isTop(r, tw.fx, tw.fy) && isFoot(r, u.x, u.y))); })[0] || hangR;
        if (onR) { var L1 = ropeLine(onR); if (isFoot(onR, fx, fy)) { fx = L1[0]; fy = L1[1]; } if (hangR === onR && isFoot(onR, tx, ty)) { tx = L1[0]; ty = L1[1]; } }
      }
      gx = fx + (tx - fx) * kxy; gy = fy + (ty - fy) * kxy;
      // ('hurl': up and over on an arc to where it lands -- a body flung, js/trophy.js, 10-08)
      gz = tw.mode === 'slip' ? tw.fz + tw.peak * (k < 0.6 ? k / 0.6 : Math.pow(1 - (k - 0.6) / 0.4, 2)) : tw.mode === 'hurl' ? tw.fz + (gz - tw.fz) * k + (tw.peak || 0) * 4 * k * (1 - k) : tw.fz + (gz - tw.fz) * kz;
      // ('lunge': a claw's grab, battle.js clawIn, 11-06 -- out to the one it seizes in two fifths of the beat, eased, and back to its own square in the rest, carrying them)
      if (tw.mode === 'lunge') { var lk = k < 0.4 ? Math.sin(k / 0.4 * Math.PI / 2) : Math.max(0, 1 - (k - 0.4) / 0.6); if (k >= 0.4) lk = lk * lk * (3 - 2 * lk); gx = tx + (tw.lx || 0) * lk; gy = ty + (tw.ly || 0) * lk; gz = G.gzAt(u, tx, ty); }
    }
    var c = D.iso.center(gx + (s - 1) / 2, gy + (s - 1) / 2, gz), p = D.iso.toScreen(c.x, c.y), dep = gx + gy + (s - 1) + 0.6 + (u.upZ ? 6000 : 0); // (upZ: a figure on the floor above, drawn after the roof it stands over -- js/inn.js In.upView, 11-13)
    if (onR) dep = Math.max(dep, onR.foot[0] + onR.foot[1] + 0.4); // (in front of the rope, ropeObjs: its foot's depth + 0.3)
    if (u.bedSleep && u.drawAt && u.drawAt.bed) dep = u.x + u.y + 1.65; // (asleep on the longer bed, js/innprops.js IP.BED15: on top of its blanket, after both its squares' cuts -- not under it, 12-08)
    return { x: p.x, y: p.y, depth: dep, gz: gz };
  }
  UI.unitPos = unitPos;
  // THE LIVING OVER THE FALLEN (11-11, Griz's Bugbear Ambush: "aurdin (alive) standing on a dead bugbear and the bugbear was drawn over the top of him"): two figures whose
  // footprints share a square tie on depth (or a Huge one lying has the deeper corner), and the tie fell to the order of B.units. One lying -- dead, at 0, or prone -- is drawn
  // first: whoever stands on any square of it is drawn just after it. Riders and one held in claws keep their own place (perchPos, clawPos)
  UI.liftOverFallen = function (objs) {
    var us = objs.filter(function (o) { return o.unit && !o.unit.riding && !o.unit.inClaws && !(o.unit.conds && o.unit.conds.engulfed); }); // (nor one engulfed: insidePos, 11-25)
    var lies = function (u) { return u.dead || u.hp <= 0 || !!(u.conds && u.conds.prone); };
    var down = us.filter(function (o) { return lies(o.unit); }); if (!down.length) return objs;
    var meets = function (a, b) { var sa = a.size || 1, sb = b.size || 1; return a.x < b.x + sb && b.x < a.x + sa && a.y < b.y + sb && b.y < a.y + sa; };
    us.forEach(function (o) {
      if (lies(o.unit)) return;
      down.forEach(function (f) { if (meets(o.unit, f.unit) && o.depth <= f.depth) o.depth = f.depth + 0.01 + o.depth * 0.0001; }); // (+ its own depth a hair: two standing on one big body keep their order)
    });
    return objs;
  };
  // the door to see it (deep16/?fallenshow, an eyes row's, 11-11): the class floor staged once the fight is set -- the cleric standing on a dead bugbear, the wizard down
  // under a standing one, the fighter on the back square of a fallen stone giant; a goblin far off keeps the fight open, and the turn is yours
  UI.fallenShow = function () {
    var B = D.npcFight('?npc=bugbear,bugbear,stonegiant,goblin&vs=cleric:3,wizard:3,fighter:5&lvl=3', {}), en = B.enter;
    B.enter = function () {
      en.apply(this, arguments); while (!this.order.length) this.co.next(); this.dark = false;
      var m = G.map, at = null;
      for (var y = 1; y + 8 < m.h && !at; y++) for (var x = 1; x + 9 < m.w && !at; x++) { var z = m.gz(x, y), ok = true; for (var j = 0; j < 8 && ok; j++) for (var i = 0; i < 9 && ok; i++) { var s = m.at(x + i, y + j); if (!s || !s.walk || m.gz(x + i, y + j) !== z) ok = false; } if (ok) at = [x, y]; }
      if (!at) return;
      var X = at[0], Y = at[1], us = this.units, of = function (side, k, n) { return us.filter(function (u) { return u.side === side && (u.kind === k || u.cls === k); })[n || 0]; };
      var kill = function (u, B0) { u.hp = 0; u.dead = true; u.deadT = B0.t - 60; u.anim = 'hurt'; u.animT = B0.t - 200; };
      var b1 = of('foe', 'bugbear'), b2 = of('foe', 'bugbear', 1), sg = of('foe', 'stonegiant'), gb = of('foe', 'goblin'), cl = of('party', 'cleric'), wz = of('party', 'wizard'), fg = of('party', 'fighter');
      b1.x = X + 1; b1.y = Y + 1; kill(b1, this); cl.x = b1.x; cl.y = b1.y;
      b2.x = X + 4; b2.y = Y + 1; wz.x = b2.x; wz.y = b2.y; wz.hp = 0; wz.anim = 'hurt'; wz.animT = this.t - 200; wz.conds.stable = true;
      sg.x = X + 1; sg.y = Y + 4; kill(sg, this); fg.x = sg.x; fg.y = sg.y;
      gb.x = X + 8; gb.y = Y + 7; this.cache = null; G.setup(m, us); D.iso.lookAt(X + 3, Y + 3, m.gz(X, Y));
      this.card(['{y}THE LIVING OVER THE FALLEN (11-11){/}', 'The cleric stands on a dead bugbear, the wizard lies at 0 under a standing one,', 'the fighter stands on the back square of a fallen stone giant: each drawn over what is under it.', '{g}held still to look: E or a click plays the fight on{/}']);
      var up = this.update, held = true, I0 = D.input; // (the staged moment held -- the bugbear's turn is first: E or a click lets the fight go on)
      this.update = function () { if (held) { this.t++; if (I0.pressed('a') || I0.mouse.click) { held = false; I0.clear && I0.clear(); } return; } return up.apply(this, arguments); };
    };
    return B;
  };
  // THE POPUP RULE, SHOWN (deep16/?ringshow, 11-18, the popup-ring seat; an eyes row's door): each choice on your own turn raised on its hero's ring, in a fight of its own --
  // the class floor's six at level 9 beside a goblin, staged once it is set -- for his hands: the keys, the mouse or the pad answer it, the game's card says what it did, and
  // E goes on to the next (&p=<n>, 1 to 14, starts at that one; after the last, the first again). MENU STYLE: WINDOW (the M menu) shows each as its popup instead
  var RING_SHOW = [
    { t: 'COMMAND', who: 'c', say: 'The cleric casts Command at the goblin: the word.', go: function (B, o) { return D.magic.cast(B, o.c, 'command', 1, o.g); } },
    { t: 'ENHANCE ABILITY', who: 'c', say: 'The cleric touches the fighter: the aspect.', go: function (B, o) { return D.magic.cast(B, o.c, 'enhanceability', 2, o.f); } },
    { t: 'BESTOW CURSE', who: 'c', say: 'The cleric touches the goblin: the curse.', go: function (B, o) { return D.magic.cast(B, o.c, 'bestowcurse', 3, o.g); } },
    { t: 'DISPEL WHICH?', who: 'w', say: 'Six spells cast on one square -- Grease, Web, Spike Growth, Entangle, Fog Cloud, Darkness: the wizard\'s Dispel Magic takes one.', go: function (B, o) { var q = o.sq; return (function* () { var w = o.w; ['grease', 'web', 'spikegrowth', 'entangle', 'fogcloud', 'darkness'].forEach(function (id) { var sp = D.magic.data(id), g = D.magic.cast(B, w, id, (sp && sp.level) || 1, { x: q[0], y: q[1] }), st, k = 0; while (k++ < 4000 && !(st = g.next()).done) { /* (cast through: no prompt in these) */ } w.conc = null; }); B.cache = null; D.rules.startTurn(w); B.clearCards(); B.card(['{y}DISPEL WHICH?{/}  Grease, Web, Spike Growth, Entangle, Fog Cloud and Darkness lie on one square: the wizard\'s Dispel Magic takes one.'], 100000); yield* D.magic.cast(B, w, 'dispelmagic', 3, { x: q[0], y: q[1] }); })(); } }, // (11-18, his check "confirm other spells dispelled also and not just grease and web": each cast by the wizard, its concentration let go of so the next can be held -- the spells stay)
    { t: 'LESSER RESTORATION', who: 'c', say: 'The fighter is blind and poisoned: the cleric ends one.', go: function (B, o) { o.f.conds.blinded = { by: 'show' }; o.f.conds.poisoned = { by: 'show' }; return D.magic.cast(B, o.c, 'lesserrestoration', 2, o.f); } },
    { t: 'CONJURE ANIMALS', who: 'd', say: 'The druid conjures: twenty to pick, eight a page (MORE turns it).', go: function (B, o) { return D.magic.cast(B, o.d, 'conjureanimals', 3, { x: o.pt[0], y: o.pt[1] }); } },
    { t: 'POLYMORPH', who: 'w', say: 'The wizard polymorphs the fighter: twenty beasts, eight a page.', go: function (B, o) { return D.magic.cast(B, o.w, 'polymorph', 4, o.f); } },
    { t: 'WILD SHAPE', who: 'd', say: 'The druid takes a beast\'s shape (NOT NOW: X).', go: function (B, o) { return D.features.exec(B, o.d, { do: 'wildshape' }); } },
    { t: 'IRRESISTIBLE DANCE', who: 'f', say: 'The fighter starts the turn dancing: the save, or fight on.', go: function (B, o) { o.f.conds.dancing = { dc: 15, by: o.w.id }; D.rules.startTurn(o.f); return D.magic.danceAsk(B, o.f); } },
    { t: 'LAY ON HANDS', who: 'p', say: 'The fighter is hurt and poisoned: the paladin heals, or cures.', go: function (B, o) { o.f.hp = Math.max(1, o.f.maxhp - 12); o.f.conds.poisoned = { by: 'show' }; return B.layOnHands(o.p, o.f); } },
    { t: 'THE ROPE', who: 'f', say: 'A click on the fighter, standing on a rope\'s grapple: take it up (NOT NOW: X).', go: function (B, o) { B.ropes = [{ at: [o.f.x, o.f.y], foot: [o.f.x, o.f.y + 1], hp: 2, by: o.f.id }]; return B.exec(o.f, { do: 'takerope', x: o.f.x, y: o.f.y, ask: true }); } },
    { t: 'THE TORCH', who: 'm', say: 'A click on a torch burning beside the monk: take it up, or step there (NOT NOW: X).', go: function (B, o) { o.m.torch = { kind: 'torch', bright: 20, dim: 20 }; D.light.dropTorch(B, o.m, true); var tx = o.m.x, ty = o.m.y; o.m.x += 1; B.cache = null; D.rules.startTurn(o.m); return B.exec(o.m, { do: 'pickuptorch', x: tx, y: ty }); } },
    { t: 'SHOVE', who: 'f', say: 'The fighter shoves the goblin: push, or prone (NOT NOW: X).', go: function (B, o) { o.f.turn.attacksLeft = 1; o.f.turn.attackAction = true; return B.exec(o.f, { do: 'shove', target: o.g }); } },
    { t: 'WEAR THE BEAST', who: 'd', say: 'The druid of the Pelt wears a beast\'s part: two at level 9 (NOT NOW / NO SECOND: X).', go: function (B, o) { o.d.subclass = 'the Circle of the Pelt'; o.d.feats.wildShape = Math.max(2, o.d.feats.wildShape || 0); D.rules.startTurn(o.d); return D.features.exec(B, o.d, { do: 'wearbeast' }); } }
  ];
  UI.RING_SHOW = RING_SHOW;
  UI.ringShow = function (q, k) {
    var n = RING_SHOW.length, pm = /[?&]p=(\d+)/.exec(q || ''), i = k != null ? k : pm ? Math.max(0, Math.min(n - 1, +pm[1] - 1)) : 0, c = RING_SHOW[i];
    var B = D.npcFight('?npc=goblin&lvl=9&vs=cleric,wizard,druid,paladin,monk,fighter', {}), en = B.enter;
    B.enter = function () {
      en.apply(this, arguments); while (!this.order.length) this.co.next(); this.dark = false;
      var m = G.map, at = null, us = this.units;
      for (var y = 1; y + 8 < m.h && !at; y++) for (var x = 1; x + 9 < m.w && !at; x++) { var z = m.gz(x, y), ok = true; for (var j = 0; j < 8 && ok; j++) for (var ii = 0; ii < 9 && ok; ii++) { var s = m.at(x + ii, y + j); if (!s || !s.walk || m.gz(x + ii, y + j) !== z) ok = false; } if (ok) at = [x, y]; }
      if (!at) at = [2, 2];
      var X = at[0], Y = at[1], cl = function (k2) { return us.filter(function (u) { return u.side === 'party' && u.cls === k2; })[0]; };
      var o = { c: cl('cleric'), w: cl('wizard'), d: cl('druid'), p: cl('paladin'), m: cl('monk'), f: cl('fighter'), g: us.filter(function (u) { return u.side === 'foe'; })[0], sq: [X + 7, Y + 6], pt: [X + 1, Y + 6] };
      [[o.f, 2, 2], [o.g, 3, 2], [o.c, 1, 2], [o.p, 2, 3], [o.w, 2, 5], [o.d, 1, 4], [o.m, 4, 5]].forEach(function (r) { if (r[0]) { r[0].x = X + r[1]; r[0].y = Y + r[2]; } });
      o.g.hp = o.g.maxhp = 90;
      us.forEach(function (u) { D.rules.startTurn(u); u.reaction = 1; });
      this.cache = null; G.setup(m, us);
      var self = this, hero = o[c.who];
      this.co = (function* () {
        self.active = hero; self.focus(hero); self.clearCards();
        self.card(['{y}THE POPUP RULE, ' + (i + 1) + ' of ' + n + ': ' + c.t + '{/}  {g}(the M menu\'s MENU STYLE: WINDOW, the popup){/}', c.say], 100000);
        yield* c.go(self, o);
        yield 30; // (the press that answered it let go first)
        self.card([D.keys('{g}' + (i + 1) + ' of ' + n + ' done -- E for the next: ' + RING_SHOW[(i + 1) % n].t + '{/}')], 100000);
        for (;;) { if (D.input.pressed('a') || D.input.mouse.click) break; yield 1; }
        D.pop(); D.push(UI.ringShow(q, (i + 1) % n));
      })();
    };
    return B;
  };
  // READY! AT THE ASK, SHOWN (deep16/?readyshow, 11-18, the popup-ring seat's second piece; an eyes row's door -- Griz: "I'm aiming to have it go every time the popup where
  // the player has to choose to use it or not fires, so they realize the decision suddenly before them is the 'ready' from that character"): the fighter readies, the goblin
  // walks up into reach, and the ask comes with READY!, the gold ring and the ping over the fighter -- 1 the readied blade's aim (a click on the goblin swings, X holds),
  // 2 the readied Dodge's NOW / HOLD. E after each goes on to the other (&p=1 or 2)
  var READY_SHOW = [
    { t: 'THE READIED BLADE', c: { what: 'weapon' }, say: 'The fighter holds a swing for a foe that comes in reach, and the goblin walks up: swing (a click on it), or X to hold.' },
    { t: 'THE READIED DODGE', c: { what: 'cmd', cmd: 'dodge' }, say: 'The fighter holds a Dodge for a foe that comes in reach, and the goblin walks up: NOW, or HOLD.' }
  ];
  UI.READY_SHOW = READY_SHOW;
  UI.readyShow = function (q, k) {
    var n = READY_SHOW.length, pm = /[?&]p=(\d+)/.exec(q || ''), i = k != null ? k : pm ? Math.max(0, Math.min(n - 1, +pm[1] - 1)) : 0, c = READY_SHOW[i];
    var B = D.npcFight('?npc=goblin&lvl=5&vs=fighter,cleric', {}), en = B.enter;
    B.enter = function () {
      en.apply(this, arguments); while (!this.order.length) this.co.next(); this.dark = false;
      var m = G.map, at = null, us = this.units;
      for (var y = 1; y + 8 < m.h && !at; y++) for (var x = 1; x + 9 < m.w && !at; x++) { var z = m.gz(x, y), ok = true; for (var j = 0; j < 8 && ok; j++) for (var ii = 0; ii < 9 && ok; ii++) { var s = m.at(x + ii, y + j); if (!s || !s.walk || m.gz(x + ii, y + j) !== z) ok = false; } if (ok) at = [x, y]; }
      if (!at) at = [2, 2];
      var X = at[0], Y = at[1], of = function (side, k2) { return us.filter(function (u) { return u.side === side && (u.cls === k2 || side === 'foe'); })[0]; };
      var f = of('party', 'fighter'), cl = of('party', 'cleric'), g = of('foe');
      f.x = X + 4; f.y = Y + 1; if (cl) { cl.x = X + 1; cl.y = Y + 1; } g.x = X + 4; g.y = Y + 7; g.hp = g.maxhp = 60;
      us.forEach(function (u) { D.rules.startTurn(u); u.reaction = 1; });
      this.cache = null; G.setup(m, us);
      var self = this, path = [1, 2, 3, 4, 5].map(function (d) { return [X + 4, Y + 7 - d]; });
      this.co = (function* () {
        self.focus(f); self.clearCards();
        self.card(['{y}READY! AT THE ASK, ' + (i + 1) + ' of ' + n + ': ' + c.t + '{/}', c.say], 100000);
        self.active = f; D.rules.startTurn(f); yield* self.exec(f, Object.assign({ do: 'ready', trigger: 'near' }, c.c)); self.active = null;
        yield 50;
        self.active = g; D.rules.startTurn(g); yield* self.moveAlong(g, path, { spend: true }); self.active = null;
        yield 30;
        self.card([D.keys('{g}' + (i + 1) + ' of ' + n + ' done -- E for ' + READY_SHOW[(i + 1) % n].t + '{/}')], 100000);
        for (;;) { if (D.input.pressed('a') || D.input.mouse.click) break; yield 1; }
        D.pop(); D.push(UI.readyShow(q, (i + 1) % n));
      })();
    };
    return B;
  };
  UI.unitObj = function (B, u) { return unitObj(B, u); }; // (the figure as the next frame draws it -- .shown holds the row and frame it drew: dev/bench16.js mode=goblinhide1007, 10-07)
  // IN ITS CLAWS (battle.js clawIn, 11-06, Griz: "Can we make a successful grab look like a lunge-return to actual position?"): one a claw holds is drawn at the claw's point by the holder's
  // facing (D.Battle.clawPoint), lifted off the ground, in front of the holder or behind it as the claw is; while the lunge goes out (its first two fifths) it still stands where it stood,
  // and from the turn of it it comes in with the claw. k: the pixels' scale, as perchPos
  var CLAW_LIFT = 9;
  function clawPos(B, u) {
    var c = u.inClaws, h = B.units.filter(function (w) { return w.id === c.by; })[0];
    if (!h || h.left) return unitPos(B, u);
    var tw = h.tween, k = tw && tw.mode === 'lunge' && tw.grab === u.id ? tw.t / tw.dur : 1;
    if (k < 0.4 && c.from) return unitPos(B, { x: c.from[0], y: c.from[1], size: u.size });
    var hp = unitPos(B, h), cp = D.Battle.clawPoint(h, c.side), c0 = D.iso.center(0, 0, 0), c1 = D.iso.center(cp.x, cp.y, CLAW_LIFT), p0 = D.iso.toScreen(c0.x, c0.y), p1 = D.iso.toScreen(c1.x, c1.y);
    return { x: hp.x + p1.x - p0.x, y: hp.y + p1.y - p0.y, depth: hp.depth + cp.x + cp.y + 0.05, gz: hp.gz, claw: true };
  }
  UI.clawPos = clawPos; // (dev/bench16.js mode=innfights1106)
  // INSIDE IT (js/engulf.js, 11-25, Griz: "sounds like both are enemy and player sharing a square conditions as well, with the cutter firing out some fancy wiring"): one engulfed is
  // drawn at its holder's middle (several in the cube, each a little toward its own square of it), just in front of the holder's figure -- held up in the cube and drifting, faint
  // and tinted the ooze's green; sunk to the chest in the mound, its vines drawn over it (unitObj; js/engulf.js E.drawVines). Going in, it eases from where it stood (E.take's tween)
  function insidePos(B, u) {
    var e = u.conds && u.conds.engulfed, h = e && B.units.filter(function (w) { return w.id === e.by; })[0];
    if (!h || h.left) return null;
    var c = D.engulf && D.engulf.cfg(h), cube = !!(c && c.kind === 'cube'), hp = unitPos(B, h), s = h.size || 1, sl = e.slot || [0, 0], ws = u.size || 1;
    var ox = sl[0] + (ws - 1) / 2 - (s - 1) / 2, oy = sl[1] + (ws - 1) / 2 - (s - 1) / 2, kq = cube ? 0.45 : 0.2; // (its square from the holder's middle, drawn closer in)
    var c0 = D.iso.center(0, 0, 0), c1 = D.iso.center(ox * kq, oy * kq, 0), p0 = D.iso.toScreen(c0.x, c0.y), p1 = D.iso.toScreen(c1.x, c1.y);
    var bob = cube ? Math.round(2 * Math.sin(B.t / 14 + (u.id || '').length)) : 0, lift = cube ? 10 : c && c.kind === 'jacket' ? -18 : -14; // (up off the cube's floor, drifting; down into the heap; deeper into the Jacket Bruiser's jacket -- js/feast.js, 11-26)
    var p = { x: hp.x + p1.x - p0.x, y: hp.y + p1.y - p0.y - lift - bob, depth: hp.depth + 0.02, gz: hp.gz, inside: cube ? 'cube' : 'mound', base: hp.y + 2 };
    var tw = u.tween; if (tw && tw.dur && tw.t < tw.dur) { var q = unitPos(B, u), kk = Math.max(0, Math.min(1, tw.t / tw.dur)); p.x = q.x + (p.x - q.x) * kk; p.y = q.y + (p.y - q.y) * kk; }
    return p;
  }
  UI.insidePos = insidePos; // (dev/bench16.js mode=engulf1125)
  // where a rider sits on the one it rides -- drawn there (unitObj) and picked there by the mouse (UI.pickUnit; 10-01, Griz: "I can't get any indication I'm
  // mousing over the one on his head"). k: the pixels' scale (1 on the world canvas, the zoom on the screen). The one it rides drawn bigger (Enlarge) carries it higher
  // SEATS (11-03, Griz: "see stirge targetting difficulties"): several riders on one host (the stirges -- Battle.attach keeps each one's record) all took the one spot, drawn over each other and
  // picked by pickUnit's tie, the first's. Each takes a seat by its place among the host's riders on that perch (the order of B.units): the first where the perch puts it, the next on the
  // host's other shoulder (or other foot), the third up on the chest between them, then a row higher each three -- so each can be drawn, hovered and clicked
  // THE SHOULDER OF A CASTER WHOSE SHEET NAMES THEM (11-03, Griz: "Aurdin on top-down roam maps (silverton) should have his owl moved to the shoulder opposite the staff and better positioned"):
  // a familiar on the shoulder of a figure js/sprites.js S.shoulderAt answers for -- Aurdin's -- sits on the one opposite the staff, its feet on the shoulder's top (S.SHOULDER, by his
  // facing, in his sheet's px; the caster drawn bigger -- Enlarge -- carries it out and up with him). It was drawn from js/topview.js on the town's top-down view alone; here it is the one place,
  // the view's and the grid's, and the mouse picks the owl where it is drawn
  function riderSeat(B, u) {
    var n = 0, first = null;
    for (var i = 0; i < B.units.length; i++) {
      var r = B.units[i];
      if (r === u) return { n: n, first: first || u };
      if (r.riding && r.master === u.master && r.perch === u.perch && G.present(r) && r.hp > 0) { n++; first = first || r; }
    }
    return { n: 0, first: u };
  }
  function perchBase(B, u, k) {
    var m = u.master, mf = m.facing || 0, fore = mf === 0 || mf === 1 || mf === 2 || mf === 7, mp = unitPos(B, m), sk = D.spr.scaleOf(m), mt = D.spr.unitTop(m) * sk * k;
    // (the bat flutters about his head -- Griz, 09-30: "have it flutter around his head" -- a slow loop, in front of him and behind)
    var ba = B.t / 13 + (u.id || '').length, sh = u.perch === 'shoulder' && u.familiar ? D.spr.shoulderAt(m, !!B.roam) : null; // (!!B.roam: the roam's calm idle or the fight's -- the staff is held on another side at SW and SE: sprites.js S.SHOULDER_FIGHT)
    // (a darkmantle over the head it engulfs -- battle.js mount: sat on the head, in front of it, its foot a little below the crown)
    return u.perch === 'over' ? { x: mp.x, y: mp.y - mt + 13 * k, depth: mp.depth + 0.03, gz: mp.gz }
      : u.perch === 'shoulder' ? (sh ? { x: mp.x + Math.round(sh[0] * sk * k), y: mp.y - Math.round(sh[1] * sk * k), depth: mp.depth + 0.02, gz: mp.gz } : { x: mp.x + (fore ? -9 : 9) * k, y: mp.y - Math.round(mt * 0.48), depth: mp.depth + 0.02, gz: mp.gz })
      : u.perch === 'head' ? { x: mp.x + Math.round(11 * k * Math.cos(ba)), y: mp.y - Math.round(mt * 0.92) + Math.round(3 * k * Math.sin(ba * 2)), depth: mp.depth + (Math.sin(ba) > 0 ? 0.02 : -0.02), gz: mp.gz }
      : { x: mp.x + (fore ? 9 : -9) * k, y: mp.y + 3 * k, depth: mp.depth + 0.03, gz: mp.gz };
  }
  function perchPos(B, u, k) {
    var p = perchBase(B, u, k), st = riderSeat(B, u);
    if (!st.n) return p;
    p.depth += st.n * 0.001; // (the later seat in front: drawn over, and picked over, the one it overlaps)
    if (u.perch !== 'shoulder' && u.perch !== 'feet') return p; // (one head, one pair of eyes: the bat about it flutters on its own phase; a rat or a spider at the feet seats the same way as on a shoulder)
    var mp = unitPos(B, u.master), f = st.first === u ? p : perchBase(B, st.first, k), side = [1, -1, 0][st.n % 3], rows = Math.floor(st.n / 3) + (st.n % 3 === 2 ? 1 : 0);
    p.x = mp.x + side * (f.x - mp.x); p.y = f.y - rows * 14 * k;
    return p;
  }
  UI.perchPos = perchPos; // (dev/bench16.js mode=aloftclicks1103, mode=familiar1031)
  // in the water (10-02, Griz: "make the stair a stair and them be drawn underwater - barley looks like he's walking on top"): a map's `wade` (px of a figure under the
  // line on its water, the Flooded Stair's 13; none, a hand's depth, 3) on a still-water square; one held by a creature of the water (bound to it: the Keeper's Constrict,
  // its Drag Under) is drawn down under it to the crown of the head. What lives in the water (bound to it, a swimmer) and what flies is drawn as it was
  UI.wading = function (B, u) {
    var s = G.map && G.map.at(u.x, u.y); if (D.keeper && D.keeper.iced && D.keeper.iced(B, u.x, u.y)) return null; // (on ice: on top of it, not in the water -- js/keeper.js)
    if (u.kind === 'keeper' && D.keeper && s && s.ch === '~' && !u.dead) return D.keeper.wade(B, u); // (the Keeper stands in its pool as the heroes do: js/keeper.js K.wade)
    if (G.waterWalker && G.waterWalker(u)) return null; // (a Ring of Water Walking: on the water, not in it -- 11-15; UI.waterLift draws it on the surface)
    var s = G.map && G.map.at(u.x, u.y); if (!s || !(s.ch === '~' || s.deep) || u.bound || u.swims || u.riding || u.inClaws || u.ethereal || u.under) return null; // (inClaws: lifted in a chuul's claws, 11-06)
    var def = G.map.def || {}, cut = def.waterLevel != null ? Math.min(Math.max(2, def.waterLevel - G.map.gz(u.x, u.y)), Math.round(D.spr.unitTop(u) * 0.8)) : def.wadeAt ? def.wadeAt(u.x, u.y) : def.wade != null ? def.wade : 3, sink = 0, k = (u.size || 1); // (a map's `waterLevel`: one flat sheet, so the depth is the sheet less the floor under it -- the Flooded Stair's steps; a drawing only)
    var hold = u.conds && u.conds.restrained && B.units.filter(function (w) { return w.id === u.conds.restrained.by; })[0];
    if (hold && hold.bound && hold.kind !== 'keeper' && !hold.dead && hold.hp > 0) sink = Math.max(0, D.spr.unitTop(u) - cut - 6); // (the Keeper's held sit in its swirl, not sunk: js/keeper.js)
    return { cut: Math.round(cut * k), sink: Math.round(sink) };
  };
  function unitObj(B, u) {
    if (u.object) return null; // (the skylight: no figure -- the overlay rings it, the strip's line says its hit points; 10-04 night)
    var p = unitPos(B, u), has = function (a) { return !!D.spr.anim(u.sheet, a); };
    // a familiar riding its wizard (js/familiar.js): the owls perched on his shoulder, the rest at his feet, drawn just after him
    // (it faces as he does -- Griz, 09-29: "facing left when he's facing north" -- and sits on the shoulder, not above the ear; the shoulder
    // is the one on the viewer's left while he faces toward the viewer, on the right while he faces away)
    if (u.riding && u.master) { u.facing = u.master.facing || 0; p = perchPos(B, u, 1); }
    if (u.inClaws && !u.dead && !u.left) { p = clawPos(B, u); var hCl = p.claw && B.units.filter(function (w) { return w.id === u.inClaws.by; })[0]; if (hCl) u.facing = ((hCl.facing || 0) + 4) % 8; } // (in a chuul's claws: drawn at the claw, facing it -- battle.js clawIn, 11-06)
    if (u.conds && u.conds.engulfed && !u.dead && !u.left) { var ipE = insidePos(B, u); if (ipE) p = ipE; } // (engulfed: drawn inside its holder -- insidePos, js/engulf.js, 11-25)
    if (D.constructs && !u.left) { var wpC = D.constructs.wrapPos(B, u, p); if (wpC) p = wpC; } // (the rug of smothering set over onto the one it wraps, drawn after them -- js/constructs.js, 11-26)
    if (u.kind === 'keeper' && u.dead && B.t - (u.deadT || B.t) > 50) return null; // (a destroyed Keeper is gone from the water: only calm waves stay, js/keeper.js)
    if (u.left) return null; // out of the fight, the way they came in
    if (u.kind === 'keeper' && D.keeper && !u.dead && (!u.anim || u.anim === 'idle')) D.keeper.face(B, u); // (it faces the party, idle: js/keeper.js)
    if (u.unseen) return null; // (asleep under the water or in its puddle: the Settling's, js/wet.js)
    // (one that got away -- off the field with its hit points: `fled` -- leaves the screen, faded out where it went, and is never drawn lying there as the fallen are: 11-06, Griz on the yard's
    // Willem, "he falls prone and lies on the road if he escapes and amara dies?", and the chuul's take, "it looks like it dies")
    var fledUp = !!(u.dead && u.fled && u.hp > 0);
    if (u.dead && (!has('hurt') || fledUp) && B.t - (u.deadT || 0) > 50) return null;
    var obj = {
      depth: p.depth, gz: p.gz, layer: 1, unit: u, draw: function (ctx) {
        var o = { color: u.side === 'foe' ? R('violet', 3) : R('silver', 4), wield: D.spr.wieldOf(u), dense: u.dense }, anim = u.anim, t = B.t - (u.animT || 0); // (wield: the weapon drawn in an empty-handed sheet's hands -- sprites.js S.wield, 10-20)
        if (anim === 'stillflinch' && has('reveal') && t > D.spr.duration(u.sheet, 'stillflinch')) { t -= D.spr.duration(u.sheet, 'stillflinch'); anim = 'reveal'; } // (the lamia struck in her human form, then her Reveal, played once each -- battle.js hurt, 11-07)
        var down = u.dead || u.hp <= 0, sk = D.spr.scaleOf(u); // (sk: Enlarge and Reduce draw it bigger or smaller about its foot, sprites.js scaleOf)
        var oilDown = down && !u.dead && !!u.conds.oiled; // (one lying at 0 still shows its oil, and only that: js/looks.js -- 10-06, Griz: "we'll need on prone as well"; a troll is oiled where it lies)
        // the cloaker hangs as a cloak until something hurts it (Griz, 09-29)
        if (!down && u.sheet === 'cloaker_p2' && !u.woken && anim === 'idle' && has('roost')) anim = 'roost';
        // the stirge latched on (10-05, Griz: "making it look like the stinger went in"): its own row, drawn at the shoulder of the one it drains
        if (!down && u.riding && u.attached && (anim === 'idle' || anim === 'walk') && has('latched')) anim = 'latched';
        // the darkmantle over a head (battle.js mount, perch 'over'): its skirt shut round it, squeezing -- its Clamp row (his sheet, 10-08)
        if (!down && u.riding && u.perch === 'over' && (anim === 'idle' || anim === 'walk') && has('clamp')) anim = 'clamp';
        // the ettercap sits braiding on its stump till it has had a turn or been hurt ("It stops braiding when it sees you": Griz's
        // idle sheet, 09-30); a creature that charges has come 20 ft and more this turn, and runs (the giant boar's sprint row)
        if (!down && !u.woken && !u.acted && anim === 'idle' && has('braid')) anim = 'braid';
        // the roper stands as a stalagmite the same way till its first turn or a wound (its Still row; js/ai.js plays its Reveal then -- 10-01e)
        if (!down && !u.woken && !u.acted && anim === 'idle' && has('still')) anim = 'still';
        // Willem at the team's traces (the wagon night's yard, js/ai.js traces): his Traces row, the buckles at the horses' chest, while u.traces holds (11-05, the art desk's
        // HALFWAY-INN-WILLEM-COMBAT, art-wanted section 35: "the Traces row plays while u.traces holds")
        if (!down && u.traces && anim === 'idle' && has('traces')) anim = 'traces';
        if (!down && u.engulfing && anim === 'idle' && has('hold')) anim = 'hold'; // (the Jacket Bruiser with one folded inside: its Captive Hold row -- js/feast.js, 11-26)
        if (!down && anim === 'walk' && u.charge && u.turn && (u.turn.moved || 0) >= 20 && has('run')) anim = 'run';
        // aloft (10-28, RULED, Griz: "1 yes" to a sheet's fly row played while its unit is in the air): one off the ground (u.fz, G.aloft) plays its `fly` row in
        // place of its idle and its walk, a loop -- the manticore's and the gargoyle's; the cloaker's flight in is its egg's `swoop` row, never this
        if (!down) anim = UI.aloftRow(u, anim);
        // (the rug of smothering: its Hold while it holds one, its Release as it lets go, its Smother backed out on a miss -- js/constructs.js, 11-26)
        var crC = D.constructs && D.constructs.row(B, u, anim, down); if (crC) { anim = crC.anim; if (crC.frame != null) { o.frame = crC.frame; o.once = false; } }
        // climbing (10-04, Griz: "climbing poses - might use them as stand in for the edifice fight"): up a face, along a rope, or hanging on one part way,
        // a sheet with a climb row plays it (battle.js moveAlong's tween modes); one hanging still holds its first frame
        var climbing = !down && has('climb') && ((u.tween && (u.tween.mode === 'climb' || u.tween.mode === 'ropedown' || u.tween.mode === 'face')) || (u.hang && G.hanging(u)));
        if (climbing) { anim = 'climb'; o.once = false; if (!u.tween) o.frame = 0; }
        // clinging to a face (art 118, 12-08 -- Griz, of a spider's floor walk turned onto the wall by code: "weird, i thought we could just recut the floor walking spiders at 90
        // degree difference, I guess outbox the art request"): a sheet with a `cling` row is drawn in it while it hangs on a face, on the face and turned to it (UI.clingAt) --
        // its loop while it climbs the face from one height to another, frame 0 held while it clings still; stepping off, over the top or to the ground, it is the walk again
        var clingA = !down ? UI.clingAt(B, u) : null;
        // (its blow while it clings -- battle.js picks `clingbite` for a melee blow struck on a face: the row plays once on the face, below, and the still hold comes back after it: art 118, 12-09)
        if (clingA) { anim = u.anim === 'clingbite' && has('clingbite') ? 'clingbite' : 'cling'; o.once = false; if (!u.tween && anim === 'cling') o.frame = 0; if (!p.cling) p = { x: p.x + clingA.dx, y: p.y + clingA.dy, depth: p.depth, gz: p.gz, cling: true }; } // (p.cling: moved to the face once, however often this draws)
        // prone (10-01b; the frame is sprites.js S.proneFrame): a figure with a frame for it falls to it when it goes prone, lies there while
        // prone -- crawling, striking, whatever it does -- and gets up through the same frames backwards when the prone ends. Going down
        // from prone, the fall goes on from where it lies
        // a troll knitting up from 0 (ai.js u.knit; 10-08, Griz: "Make the row out of what we have and pretend you see wounds healing or something"): it lies as it fell, its
        // death row's last frame, while the wounds close (js/looks.js LK.knit), and gets up through that row played back when its prone ends -- the prone look follows
        // its prone without the prone row's own fall and get-up, which stood it up out of the death pose and knocked it over backwards before it rose
        if (!down && u.knit && has('hurt')) {
          var kl = D.spr.anim(u.sheet, 'hurt').frames - 1, kup = D.looks ? D.looks.knitUp(B, u) : kl;
          if (kup >= kl) delete u.knit; else { anim = 'hurt'; o.frame = kup < 0 ? kl : kl - 1 - kup; o.once = false; }
          u.proneLook = !!u.conds.prone; u.proneT = null;
        }
        var pf = D.spr.proneFrame(u.sheet), prow = D.spr.proneRow(u.sheet); // (prow: its own `prone` row, or its death row -- sprites.js S.proneRow, 10-02)
        if (pf >= 0 && !down && !!u.conds.prone !== !!u.proneLook) { u.proneLook = !!u.conds.prone; u.proneT = B.t; }
        if (down) {
          if (fledUp) { anim = has('walk') ? 'walk' : 'idle'; o.alpha = Math.max(0, 1 - (B.t - (u.deadT || 0)) / 50); } // (got away: walking off, fading -- no fall, no tint)
          else if (u.headless && has('headless')) { anim = 'headless'; o.once = true; } // (GreyFang's end, js/trophy.js, 10-08: his Fall without the head, its last frame held)
          // (a death of its own -- the skeleton's DEATH COLLAPSE, ART-170, 11-26: the standing guard gives at knees and hips and falls to a pile of bones and gear):
          // dead, a sheet with a `deathcollapse` row plays it once from the defeat (u.deadT) and holds the pile; one already lying when it is destroyed holds the
          // pile at once and never stands up into it. Its fall and get-up while it lives stay the Fall (`hurt`, sprites.js S.PRONE)
          else if (u.dead && has('deathcollapse')) { anim = 'deathcollapse'; o.once = true; if (u.deadT != null) t = B.t - u.deadT; if (u.proneLook) o.frame = D.spr.anim(u.sheet, 'deathcollapse').frames - 1; }
          else if (prow === 'prone' && u.proneLook) { anim = 'prone'; o.frame = pf; } // (down while it lies: it stays as it lies)
          else if (has('hurt')) { anim = 'hurt'; o.once = true; if (pf >= 0 && u.proneLook) t += Math.ceil(pf * 60 / (D.spr.anim(u.sheet, 'hurt').fps || 8)); }
          else if (u.dead) { anim = 'idle'; o.alpha = Math.max(0, 1 - (B.t - u.deadT) / 50); o.tint = R('violet', 4); o.tintAlpha = 0.5; }
          else { anim = 'idle'; o.lie = true; }
        } else if (/^to(bat|mist)$/.test(anim) && has(anim)) { // (a turn into a form plays once, then the form it turned into loops on from its end -- 12-11, Griz, of the vampire's To Bat and To Mist: "runs twice", "shows twice before he turns"; they had looped as rows no name here lists. recut-1219)
          var tdur = D.spr.duration(u.sheet, anim), form = anim.slice(2);
          if (t >= tdur && has(form)) { anim = form; t -= tdur; } else o.once = true;
        } else if ((u.blowRow && anim === u.blowRow && !/^(idle|walk|slither|roost|braid|run|still|climb|fly)$/.test(anim)) || anim === 'attack' || anim === 'cast' || anim === 'flinch' || anim === 'clack' || anim === 'burrow' || anim === 'reveal' || anim === 'stillflinch' || anim === 'reel' || /^(claw|bite|tendril|tentacles|beak|greatclub|rock|taunt|denimdamage|gaze|cannonball|socialsharing|socialflame|socialdistancing|honk|hottake|goingviral|spot|spotlight|guard|lobstahhug|grouphug|lifeline|scimitar|shortbow|nimble|hide|morningstar|javelin|ambush|catch|engulf|digest|slam|battleaxe|crush|darkness|backhand|pounce|drain|mirrorstrike|kneel|overfill|ascend|longbow|slash|volley|whirlwind|parry|backstep|pseudopod|bites|spittle|spikedboneclub|whelm|castup|defend|useitem|victory|attack|interact|secondwind|actionsurge|layonhands|divinesmite|greenagain|whatfallsfeeds|relentless|oilfire|breath|tailspike|tail|touch|antennae|song|enslave|sale|charged)\d?$/.test(anim)) { o.once = true; if (!has(anim) || t > D.spr.duration(u.sheet, anim) + 6) { anim = 'idle'; o.once = false; } } // (back to idle, and idle loops: the flinch's once held its last frame on anyone struck who then did not act -- the landlord, 09-30g) (breath, tailspike, tail: the winter wolf's Cold Breath, the manticore's volley, the aboleth's tail, 10-22) (u.blowRow: whatever row js/battle.js picked for the blow it is striking, so a blow's row no name here lists plays once too -- 11-21, Talmok's greataxe and the troopers' shoot and throw had looped)
        if (clingA && !down && anim === 'idle' && u.anim === 'clingbite') { anim = 'cling'; o.once = false; o.frame = 0; } // (the wall bite played out: back to the cling's still hold, never the floor idle on the face)
        // hiding (10-07, the goblin's Hide: its sheet's `hide` row, a crouch behind its shield): the row plays at the Hide (battle.js hide sets it, the once-rows above), and while it stays
        // hidden and would stand idle it keeps the row's last frame -- the crouch held; one that walks or strikes shows that, and one found stands up
        if (!down && u.inClaws && p.claw && has('flinch')) { anim = 'flinch'; o.frame = D.spr.anim(u.sheet, 'flinch').frames - 1; o.once = false; } // (in its claws: caught, the flinch's last frame held -- battle.js clawIn, 11-06)
        if (!down && p.inside && (anim === 'idle' || anim === 'walk') && has('flinch')) { anim = 'flinch'; o.frame = D.spr.anim(u.sheet, 'flinch').frames - 1; o.once = false; } // (engulfed: caught, the same -- js/engulf.js, 11-25)
        if (!down && u.conds.hidden && anim === 'idle' && has('hide')) { anim = 'hide'; o.frame = D.spr.anim(u.sheet, 'hide').frames - 1; o.once = false; }
        // the water elemental holding what it whelmed (SRD 5.1 Whelm, js/ai.js whelm): swollen round them, its Whelm row's last frame held, the hide's way (10-14)
        if (!down && anim === 'idle' && u.whelm && (u.holding || []).some(function (w) { return G.standing(w); }) && has('whelm')) { anim = 'whelm'; o.frame = D.spr.anim(u.sheet, 'whelm').frames - 1; o.once = false; }
        if (anim === 'idle' || anim === 'walk' || anim === 'slither' || anim === 'roost' || anim === 'braid' || anim === 'run' || anim === 'still' || anim === 'climb' || anim === 'cling' || anim === 'fly' || (u.charge && u.charge.gait && anim === u.charge.gait)) t =u.conds.paralyzed || u.conds.asleep ? 0 : B.t + (u.id ? u.id.length * 7 : 0);
        // (the Harbinger risen, 10-08: once he has stood to his full height -- js/traits.js, his `ascend` row -- he stands upright between blows, on his `uprightidle` row)
        if (!down && u.upright && anim === 'idle' && has('uprightidle')) anim = 'uprightidle';
        // (the werewolf as the priest, 11-14: no man rows were drawn, so one not yet shifted stands, walks and waits on its `shift` row's frame 1; the Shapechanger
        // action plays the row once from js/traits.js TR.shiftNow's u.shiftT -- data/foes.js werewolfpriest)
        if (!down && has('shift') && D.FOES && (D.FOES[u.kind] || {}).shift) {
          var shA = D.spr.anim(u.sheet, 'shift'), shK = u.shiftT != null ? Math.floor((B.t - u.shiftT) * (shA.fps || 8) / 60) : 0;
          if (u.shiftT != null ? shK < shA.frames : !u.shifted && (anim === 'idle' || anim === 'walk')) { anim = 'shift'; o.frame = Math.min(shK, shA.frames - 1); o.once = false; }
        }
        // (held by the Harbinger's Kneel, 10-08 -- Griz: "since they're paralyzed anyway": drawn kneeling, the look only (the hold is Hold Person's paralysis). A sheet's
        // `kneel` frame of its fall row, or an LPC figure's fourth, on both knees with the head bowed; a sheet with neither stands held as before)
        if (!down && anim === 'idle' && u.conds.paralyzed && u.conds.paralyzed.by && has('hurt')) {
          var kb = B.units.filter(function (w) { return w.id === u.conds.paralyzed.by; })[0], kd = kb && D.FOES && D.FOES[kb.kind], kf = (D.SHEETS && D.SHEETS[u.sheet] || {}).kneel;
          if (kf == null && /_p0$/.test(u.sheet)) kf = 3;
          if (kd && kd.kneel && kf != null) { anim = 'hurt'; o.frame = kf; o.once = false; }
        }
        // a hyena helpless with laughter rolls on the floor with it, for as long as it laughs (09-30; since 10-02 the hyenas caught by Aurdin's joke: js/grimoire.js M.hyena)
        if (!down && u.conds.laughing && has('rofl')) { anim = 'rofl'; o.once = false; t = B.t + (u.id ? u.id.length * 7 : 0); }
        // a gnoll's fit on its own row (10-02, Griz's order of its sheet's poses, beat by beat: js/grimoire.js M.LAUGH; the laughs fire there on the same beats)
        else if (!down && u.conds.laughing && has('laugh')) { anim = 'laugh'; o.frame = D.magic.laughFrame(B, u); }
        // one laughing with no fall frame and no rofl or laugh row: on its side (the gnolls stood there laughing, 10-02, before their sheet's own rows were cut)
        else if (!down && u.conds.laughing && pf < 0) { anim = 'idle'; o.lie = true; t = B.t + (u.id ? u.id.length * 7 : 0); o.rock = Math.sin(t / 3.5) * 0.14 * (Math.sin(t / 23) > -0.3 ? 1 : 0.3); } // (shaking with it, in fits)
        else if (!down && u.bedSleep && u.conds.asleep && has('sleep')) { anim = 'sleep'; o.frame = 0; o.once = false; } // (in a bed at the Halfway Inn, the head at the headboard: the sheet's own `sleep` frame, its facing NW or NE by the bed -- js/inn.js In.headNE, art-wanted 116, 12-08)
        else if (!down && u.conds.asleep && u.conds.prone && pf < 0) { anim = 'idle'; o.lie = true; if (u.lieTurn != null) { o.lieTurn = u.lieTurn; o.lieShift = Math.round(D.spr.unitTop(u) / 2); } } // (asleep on the ground with no fall frame of its own: on its side, the laughing's way -- 11-12, Griz on the stone at the Halfway Inn: "viv was standing with a z above her head")
        else if (pf >= 0 && !down && u.proneT != null) {
          var pk = Math.floor((B.t - u.proneT) * (D.spr.anim(u.sheet, prow).fps || 8) / 60);
          if (u.proneLook) { anim = prow; o.frame = Math.min(pk, pf); }
          else if (has('getup')) { var ga = D.spr.anim(u.sheet, 'getup'), gk = Math.floor((B.t - u.proneT) * (ga.fps || 8) / 60); if (gk < ga.frames) { anim = 'getup'; o.frame = gk; } } // (a sheet's own get-up, played forward: the gnolls', 10-02 -- off the back, over, onto its knees, up)
          else if (pk < pf) { anim = prow; o.frame = pf - 1 - pk; } // (getting up)
        }
        // under the ground (a burrower, js/ai.js, 10-01d): its mound, the Burrow row's last frame, sliding where it goes -- "like a fin through
        // water" (the 8-bit game's line for the bulette); a sheet with no Burrow row, the ethereal ghost below in earth's colour
        if (u.under && !down && has('burrow')) { // (going under: the row from where it began, then its last frame held -- 10-01d)
          var bf = D.spr.anim(u.sheet, 'burrow'), sinking = u.anim === 'burrow' ? Math.floor((B.t - (u.animT || 0)) * (bf.fps || 8) / 60) : bf.frames;
          anim = 'burrow'; o.frame = Math.min(bf.frames - 1, Math.max(0, sinking)); o.once = false;
        }
        else if (u.under && !down) { o.alpha = 0.3; o.tint = R('leather', 2); o.tintAlpha = 0.9; }
        else if (u.ethereal) { o.alpha = 0.16 + 0.06 * Math.sin(B.t / 9); o.tint = R('violet', 5); o.tintAlpha = 0.9; }
        if ((u.conds.hidden || u.conds.invisible) && !down) o.alpha = 0.5;
        if (u.faint) o.alpha = Math.min(o.alpha == null ? 1 : o.alpha, u.faint); // (the one gallery's staged fighter in front of the row it is struck by: js/show.js standIn, 11-13)
        if ((B.darks || []).length && D.magic.inDark(B, u)) o.alpha = u.side === 'foe' ? 0.33 : 0.5; // (inside the darkness: a shape, if that -- 0.33, not 0.2: 10-01, Griz, "if that's always true it's fine 20% - if not let's bump to 33%" -- the dashed ring that marks one the hero can't see shows only on a hero's own turn, and the darkmantle beside Aurdin looked dead)
        // in the dark where no one of the party sees (torchdark 09-28): the player sees it still, grey and faint; by darkvision, grey
        if (B.dark && u.side === 'foe' && !down && !u.flash) { var ps = D.light.partySees(B, u); if (ps < 2) { o.alpha = Math.min(o.alpha == null ? 1 : o.alpha, ps === 1 ? 0.85 : 0.6); o.tint = R('stone', 3); o.tintAlpha = ps === 1 ? 0.3 : 0.5; } }
        if (u.conds.petrified && !down) { anim = 'idle'; o.frame = 0; o.once = false; o.stone = true; } // (a statue: its first idle frame, still, in grey -- js/grimoire.js M.petrify, sprites.js, 10-08)
        var lt = D.looks && (!down || oilDown) && D.looks.tint(u, B); if (lt) { o.tint = lt[0]; o.tintAlpha = lt[1]; } // (stoneskin, barkskin, rage: js/looks.js)
        if (u.flash > 0) { var fe = u.flashEl && FX.EL && FX.EL[u.flashEl]; o.tint = fe ? fe.c[1] : R('bone', 2); o.tintAlpha = fe ? 0.55 : 0.85; } // (a blow of an element flashes its colour: js/looks.js)
        else if (u.conds.faerie && !down && !u.ethereal) { o.tint = R('violet', 5); o.tintAlpha = 0.25 + 0.15 * Math.sin(B.t / 7); }
        else if (u.conds.paralyzed || u.conds.stunned) { o.tint = R('violet', 4); o.tintAlpha = 0.35; }
        else if (u.conds.poisoned && !down) { var tP = UI.condTint(u, B.t); o.tint = tP[0]; o.tintAlpha = tP[1]; } // (poisoned, a tint of its own: UI.condTint, 11-24)
        else if (u.conds.restrained) { o.tint = R('bone', 1); o.tintAlpha = 0.3; } // (webbed, its web over the figure too: js/looks.js LK.web)
        if (!down && p.inside && !u.flash) { o.alpha = Math.min(o.alpha == null ? 1 : o.alpha, p.inside === 'cube' ? 0.62 : 0.6); o.tint = p.inside === 'cube' ? '#3f9c8c' : R('moss', 2); o.tintAlpha = 0.45; } // (inside it: faint, in its holder's colour -- js/engulf.js, 11-25)
        if (!u.ethereal && !clingA && !(u.dead && !has('hurt')) && !p.inside && !(u.riding && (u.perch === 'shoulder' || u.perch === 'head' || u.perch === 'over'))) {
          var s = u.size || 1, gp = p;
          if (G.aloft(u) && !u.tween) { var gc = D.iso.center(u.x + (s - 1) / 2, u.y + (s - 1) / 2, G.groundAt(u, u.x, u.y)); gp = D.iso.toScreen(gc.x, gc.y); if (!u.roofHang) { ctx.strokeStyle = 'rgba(214,220,232,.5)'; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(gp.x, gp.y); ctx.lineTo(p.x, p.y); ctx.stroke(); ctx.setLineDash([]); } } // (aloft: its shadow on the ground under it, a faint line up to it -- flight at a height, 10-08)
          ctx.fillStyle = gp !== p ? 'rgba(6,5,10,.6)' : 'rgba(10,8,16,.38)'; ctx.beginPath(); ctx.ellipse(gp.x, gp.y, 10 * s * sk + 1, 4 * s * sk + 1, 0, 0, 7); ctx.fill();
        }
        // the party sees it, the one whose turn it is does not (10-01b, the bond -- Griz: "yes 3"): a quiet dashed ring at its feet, so the
        // player knows this hero's spells that want "a creature you can see" and its attacks are not for it from here (magic.js seeWhy)
        var ah = B.active;
        if (u.side === 'foe' && !down && !u.ethereal && ah && ah.side === 'party' && !ah.guest && G.standing(ah) && B.req && B.req.turn === ah && !D.magic.sees(B, ah, u)) {
          var rs = u.size || 1; ctx.save(); ctx.setLineDash([2, 2]); ctx.strokeStyle = 'rgba(150,160,205,0.75)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.ellipse(p.x, p.y, 10 * rs * sk + 3, 4 * rs * sk + 2, 0, 0, 7); ctx.stroke(); ctx.restore();
        }
        // a rider's body (the drider's spider half) goes dark unless something else tints it; the rider on top
        if (u.roofHang && !down && u.fz != null) { o.flipY = 44; if (D.highway && D.highway.hangRoot) D.highway.hangRoot(ctx, p.x, p.y - 84, u.id); } // (hung from the roof: its base up in its root of stone, the figure upside down under it -- 12-21)
        var body = u.rider && !o.tint ? Object.assign({}, o, { tint: R('outline', 0), tintAlpha: 0.5 }) : o;
        if (sk !== 1) { ctx.save(); ctx.translate(p.x, p.y); ctx.scale(sk, sk); ctx.translate(-p.x, -p.y); } // (the figure and what stands behind it, grown about the foot)
        if (D.looks && (!down || oilDown) && !u.ethereal) D.looks.behind(ctx, B, u, p, anim === 'hurt' && !has('hurt') ? 'idle' : anim, t, o); // (false images, blur, haste: js/looks.js)
        // (a flier whose sheet walks on the ground -- the bat stand-in -- is drawn up in the air when out on the field, bobbing; its shadow stays below)
        var lift = u.lift && !u.riding && !down ? u.lift + (u.onCounter ? 0 : Math.round(2 * Math.sin(B.t / 6))) : 0; // (one sat on a counter does not bob: Ned's rat, js/town.js)
        var wet = !down && !lift && !p.inside ? UI.wading(B, u) : null, an0 = anim === 'hurt' && !has('hurt') ? 'idle' : anim; // (inside a holder: no water line of its own -- js/engulf.js, 11-25)
        if (!down) an0 = D.spr.inHand(u, an0, !!B.roam); // (what is in the hand: Aurdin's staff rows while he holds it, its planted rest on the roam -- sprites.js S.inHand, 10-20)
        if (u.kind === 'keeper' && u.flooding) { /* it is the swirl about someone: drawn with the walls' props (js/keeper.js), no humanoid */ }
        else if (wet) { // (in the water: the figure above its line, the rest a ghost under it, a ripple on the line; held by the Keeper, drawn down under it -- 10-02)
          var wl = p.y - wet.cut, sy = p.y + wet.sink, tallW = D.spr.unitTop(u) * sk + 8;
          var cw = u.kind === 'keeper' ? 100 : 60; ctx.save(); ctx.beginPath(); ctx.rect(p.x - cw, sy - tallW - 20, cw * 2, wl - (sy - tallW - 20)); ctx.clip(); D.spr.draw(ctx, u.sheet, an0, u.facing || 0, t, p.x, sy, body); ctx.restore();
          ctx.save(); ctx.beginPath(); ctx.rect(p.x - cw, wl, cw * 2, 80); ctx.clip(); D.spr.draw(ctx, u.sheet, an0, u.facing || 0, t, p.x, sy, Object.assign({}, body, { alpha: 0.28, tint: R('glow', 1), tintAlpha: 0.6 })); ctx.restore();
          var rw = 9 * (u.size || 1) * sk + Math.sin(B.t / 9) * 1.5, rh = rw * 0.38; if (u.kind === 'keeper') { rw = 58 + Math.sin(B.t / 9) * 2; rh = 29 + Math.sin(B.t / 9); } /* (the Keeper's water line is the ellipse in its own 2x2: Griz 10-03, "the 2x2 centred on the circle around his thighs") */ ctx.save(); ctx.strokeStyle = 'rgba(170,200,230,0.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(p.x, wl, rw, rh, 0, 0, 7); ctx.stroke(); ctx.restore();
          if (wet.sink) for (var bi = 0; bi < 3; bi++) { var bp = ((B.t + bi * 17) % 40) / 40; ctx.fillStyle = 'rgba(200,225,245,' + (0.7 * (1 - bp)).toFixed(2) + ')'; ctx.fillRect(Math.round(p.x - 4 + bi * 4 + Math.sin((B.t + bi * 9) / 5) * 1.5), Math.round(wl - bp * 14), 1 + (bi % 2), 1 + (bi % 2)); } // (the breath going up)
        } else if (p.inside === 'mound') { // (inside the shambling mound: sunk into the heap to the chest -- nothing drawn under its foot line -- and its vines over it: js/engulf.js, 11-25)
          ctx.save(); ctx.beginPath(); ctx.rect(p.x - 80, p.y - 240, 160, p.base - (p.y - 240)); ctx.clip(); D.spr.draw(ctx, u.sheet, an0, u.facing || 0, t, p.x, p.y, body); ctx.restore();
          var eK = u.conds.engulfed && u.conds.engulfed.kind; // (the Jacket Bruiser's: its jacket's flaps over the one inside, not vines -- Griz, 11-26: "if the visuals on the potato engulf were more like the gelatinous cube/shambling mound we just did - where you can see the fella inside"; js/feast.js)
          if (eK === 'jacket' && D.feast && D.feast.drawJacket) D.feast.drawJacket(ctx, B, u, p, 1); else if (D.engulf) D.engulf.drawVines(ctx, B, u, p, 1);
        } else D.spr.draw(ctx, u.sheet, an0, (an0 === 'cling' || an0 === 'clingbite') && clingA ? clingA.f : u.facing || 0, t, p.x + (lift && u.liftX ? u.liftX : 0), p.y - lift, body); // (clinging: turned to its face, UI.clingAt) // (u.liftX: one carried rides to the side, at the shoulder -- the inn's kept child, js/inn.js BY.shoulder, 11-18)
        // ?footprint: the Keeper's mechanical squares (what the grid, the ice and the area spells ask), their centre, and its water line, over the drawing (Griz 10-03: check the 2x2 against the ring)
        if (D.footprintDebug && u.kind === 'keeper' && !u.dead) {
          ctx.save(); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,60,60,0.9)';
          G.foot(u).forEach(function (q) { var c = D.iso.center(q[0], q[1], G.map.gz(q[0], q[1])), sc = D.iso.toScreen(c.x, c.y), hw = D.iso.TW / 2, hh = D.iso.TH / 2; ctx.beginPath(); ctx.moveTo(sc.x, sc.y - hh); ctx.lineTo(sc.x + hw, sc.y); ctx.lineTo(sc.x, sc.y + hh); ctx.lineTo(sc.x - hw, sc.y); ctx.closePath(); ctx.stroke(); });
          ctx.strokeStyle = 'rgba(60,255,60,0.9)'; ctx.beginPath(); ctx.moveTo(p.x - 6, p.y); ctx.lineTo(p.x + 6, p.y); ctx.moveTo(p.x, p.y - 6); ctx.lineTo(p.x, p.y + 6); ctx.stroke(); ctx.restore();
        }
        // what was drawn, for the x-ray after the world (a standing figure only: the fallen lie low)
        var hw = 10 * (u.size || 1) * sk, tall = clingA && (an0 === 'cling' || an0 === 'clingbite') ? D.spr.anim(u.sheet, 'cling').ay * sk : D.spr.unitTop(u); // (clinging: its bar over the cling row's cell, the body up the face above the anchor -- UI.clingAt)
        obj.shown = down || u.ethereal ? null : { anim: an0, t: t, once: !!o.once, frame: o.frame, x: p.x, y: p.y, k: sk, box: [p.x - hw, p.y - tall, p.x + hw, p.y] };
        if (u.rider && !down) D.spr.drawRider(ctx, u, anim, t, p.x, p.y, o);
        if (u.knit && !down && D.looks && D.looks.knit) D.looks.knit(ctx, B, u, p); // (a troll's wounds closing as it lies knitting: js/looks.js)
        // ((!down || u.cine): one a cutscene holds ripples where it lies too -- the Harbinger's body, GreyFang's end, 10-08: "start the mirror effect while he's still down please")
        if (!down && !u.ethereal && D.looks && D.looks.spark) D.looks.spark(ctx, B, u, an0, t, p.x, p.y - lift, body); // (a cast row's light drawn by the code, over her: js/looks.js LK.spark, 10-28)
        if ((!down || u.cine) && !wet && !u.ethereal && D.looks && D.looks.ripple) D.looks.ripple(ctx, B, u, an0, t, p.x, p.y - lift, body); // (the mirror ripple, over the figure just drawn: js/looks.js, 10-08)
        if (sk !== 1) ctx.restore();
        if (D.looks && (!down || oilDown) && !u.ethereal) D.looks.over(ctx, B, u, p); // (the marks of its conditions: js/looks.js; down, the oil's alone)
        if (!u.dead && !u.ethereal && (!u.riding || u.attached) && !u.onCounter && !u.laid) { // (a darkmantle on someone keeps its bar, over it; Ned's rat on the counter has none; nor a figure on the DM's lay floor, js/runes.js)
          var top = Math.max(tall, D.looks && D.looks.flameTop ? D.looks.flameTop(u, B) : 0), w = u.size > 1 ? 30 : 20, bx = p.x - w / 2, by = p.y - top - 5; // (a smouldering troll's bar over its flames, not across them -- facing north its head stands 30 px over `tall`: js/looks.js LK.flameTop, 10-07)
          ctx.fillStyle = R('outline', 0); ctx.fillRect(bx - 1, by - 1, w + 2, 4);
          ctx.fillStyle = R('stone', 1); ctx.fillRect(bx, by, w, 2);
          ctx.fillStyle = u.side === 'foe' ? R('red', 3) : u.hp <= u.maxhp / 4 ? R('fire', 1) : R('moss', 2);
          ctx.fillRect(bx, by, Math.max(0, Math.round(w * u.hp / u.maxhp)), 2);
          if (u.temp > 0) { ctx.fillStyle = R('glow', 2); ctx.fillRect(bx, by - 2, Math.min(w, u.temp * 2), 1); }
          if (u.conds.asleep && (B.t >> 5) & 1) D.text(ctx, 'z', p.x + 8, by - 10, R('bone', 2));
        }
      }
    };
    return obj;
  }

  // the x-ray (Griz, 09-28, the siphon stair: Vivian a step down behind a thug read as one square with him): a figure
  // mostly hidden behind what is drawn after it -- another figure, a stalagmite, a tree, a block, a raised square -- has
  // its outline drawn over everything, in its side's colour (gold for the one whose turn it is)
  var XRAY = 0.4; // how much of a figure must be hidden before it shows through
  function drawnAfter(a, b) { return (b.depth - a.depth || b.gz - a.gz || (b.layer || 0) - (a.layer || 0)) > 0; }
  function xray(ctx, B, objs, hero) {
    var iso = D.iso, HW = iso.TW / 2, HH = iso.TH / 2, shown = objs.filter(function (o) { return o.shown; }), cover = [];
    shown.forEach(function (o) { var b = o.shown.box; cover.push({ o: o, box: b, hit: function (x, y) { return x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]; } }); });
    var rocks = iso.map.rockImgs || {}, roofs = (iso.map.def && iso.map.def.roofs) || null;
    (iso.map.props || []).forEach(function (p) {
      if (!p.sq || (p.alpha != null && p.alpha < 0.6)) return;
      // a wall (10-29, Griz: "simple fight enemies hard to target behind walls - transparency on targeting mouseover?"): its column, the ground's rhombus up its height, as
      // iso.draw lays it (a cut stub's few pixels hide nobody; a town's roofs are the town's own)
      if (p.kind === 'rock') {
        var ri = rocks[p.sq.x + ',' + p.sq.y], top = ri && ri.canvas ? ri.ay - HH : 0; if (top < 12 || (roofs && roofs[p.sq.ch])) return;
        var cR = iso.center(p.sq.x, p.sq.y, 0), sR = iso.toScreen(cR.x, cR.y);
        cover.push({ o: p, box: [sR.x - HW, sR.y - HH - top, sR.x + HW, sR.y + HH], hit: function (x, y) { var k = 1 - Math.abs(x - sR.x) / HW; return k >= 0 && y >= sR.y - HH * k - top && y <= sR.y + HH * k; } });
        return;
      }
      if (p.kind === 'tile') { // a raised square: its top and the face below it, down to the floor
        var c = iso.center(p.sq.x, p.sq.y, p.gz), s = iso.toScreen(c.x, c.y);
        cover.push({ o: p, box: [s.x - HW, s.y - HH, s.x + HW, s.y + HH + p.gz], hit: function (x, y) { var k = 1 - Math.abs(x - s.x) / HW; return k >= 0 && y >= s.y - HH * k && y <= s.y + HH * k + p.gz; } });
        return;
      }
      if (!p.img || p.kind === 'stone') return;
      var cx = p.fx != null ? p.fx - 0.5 : p.sq.x, cy = p.fy != null ? p.fy - 0.5 : p.sq.y, c2 = iso.center(cx, cy, p.gz), s2 = iso.toScreen(c2.x, c2.y);
      var bx = [s2.x - p.img.ax, s2.y - p.img.ay, s2.x - p.img.ax + p.img.canvas.width, s2.y - p.img.ay + p.img.canvas.height];
      cover.push({ o: p, box: bx, hit: function (x, y) { return x >= bx[0] && x <= bx[2] && y >= bx[1] && y <= bx[3]; } });
    });
    shown.forEach(function (o) {
      var u = o.unit, b = o.shown.box, hid = 0;
      var over = cover.filter(function (c) { return c.o !== o && drawnAfter(o, c.o) && c.box[0] < b[2] && c.box[2] > b[0] && c.box[1] < b[3] && c.box[3] > b[1]; });
      if (B.edgeFoes && u.side === 'foe' && u.hp > 0 && !u.dead) D.spr.outline(ctx, u.sheet, o.shown.anim === 'hurt' && !D.spr.anim(u.sheet, 'hurt') ? 'idle' : o.shown.anim, u.facing || 0, o.shown.t, o.shown.x, o.shown.y, R('violet', 4), { alpha: 0.7, once: o.shown.once, frame: o.shown.frame, scale: o.shown.k }); // (a fight in the dark: each foe's edge, a look only -- js/raid.js)
      if (!over.length) return;
      for (var i = 0; i < 5; i++) for (var j = 0; j < 8; j++) {
        var x = b[0] + (b[2] - b[0]) * (i + 0.5) / 5, y = b[1] + (b[3] - b[1]) * (j + 0.5) / 8;
        if (over.some(function (c) { return c.hit(x, y); })) hid++;
      }
      if (hid / 40 < XRAY) return;
      var col = u === hero ? R('gold', 4) : u.side === 'foe' ? R('red', 4) : R('glow', 2), an = o.shown.anim === 'hurt' && !D.spr.anim(u.sheet, 'hurt') ? 'idle' : o.shown.anim;
      // the one under the mouse, hidden so: drawn whole through what hides it, see-through (his "transparency on targeting mouseover"), then its outline over that
      if (u === UI.xrayHover && u !== hero) { D.spr.draw(ctx, u.sheet, an, u.facing || 0, o.shown.t, o.shown.x, o.shown.y, { alpha: 0.6, once: o.shown.once, frame: o.shown.frame, scale: o.shown.k }); UI.xrayShown = u; }
      D.spr.outline(ctx, u.sheet, an, u.facing || 0, o.shown.t, o.shown.x, o.shown.y, col, { alpha: 0.9, once: o.shown.once, frame: o.shown.frame, scale: o.shown.k, flipY: u.roofHang && u.hp > 0 && !u.dead ? 44 : 0 });
    });
  }
  UI.xray = xray;

  // ------------------------------------------------------------------ the creature types (Griz, 09-29: "emoji's for the creature classes ...
  // wait, emoji's didn't exist in 8 or 16bit..."; then, having watched them over the foes: "add it to the right-click inspect and don't do the
  // thing I said (protection spell)"): a 9x9 pixel glyph per SRD type on a dark chip, the 16-bit status icon's way, shown in the inspect panel
  // beside the creature's type
  var GLYPH = {
    aberration: ['...kkk...', '.kkwwwkk.', 'kwwvvvwwk', 'kwvvpvvwk', 'kwwvvvwwk', '.kkwwwkk.', '...kkk...'],
    beast: ['..ll.ll..', '..ll.ll..', 'll.....ll', 'll.....ll', '...lll...', '..lllll..', '.lllllll.', '.lllllll.', '..ll.ll..'],
    celestial: ['..ggggg..', '.g.....g.', '..ggggg..', '....y....', '...yyy...', '.yyyyyyy.', '...yyy...', '..yy.yy..', '.y.....y.'],
    construct: ['...s.s...', '..sssss..', '.ssdddss.', 'ssdd.ddss', '.sd...ds.', 'ssdd.ddss', '.ssdddss.', '..sssss..', '...s.s...'],
    dragon: ['r........', 'rr.......', 'rrr..r...', 'rrRr.rr..', 'rrRRrrrr.', '.rrRRRrrr', '..rrRRrr.', '...rrrr..', '.....rr..'],
    elemental: ['....f....', '...fFf...', '..fFFf...', '..fFFFf..', '.fFFFFf..', '.ffFFff..', 'bb.fff.bb', '.bbb.bbb.', '..b...b..'],
    fey: ['.aa...aa.', 'aaaa.aaaa', 'aaaamaaaa', '.aaamaaa.', '...mmm...', '.aaamaaa.', 'aaa.m.aaa', '.a..m..a.'],
    fiend: ['r.......r', 'rr.....rr', '.rr...rr.', '.rrrrrrr.', 'rrRrrrRrr', 'rrrrrrrrr', '.rr.r.rr.', '..rrrrr..', '...rrr...'],
    giant: ['...ttt...', '.ttTTTtt.', 'tTTTTTTTt', 'tTTtTTTTt', 'tTTTTTtTt', 'tTTTTTTTt', '.tTTTTTt.', '..ttttt..'],
    humanoid: ['...bbb...', '...bbb...', '....b....', '.bbbbbbb.', '...bbb...', '...bbb...', '..bb.bb..', '..b...b..', '..b...b..'],
    monstrosity: ['o..o..o..', 'o..o..o..', '.o..o..o.', '.o..o..o.', '..o..o..o', '..o..o..o', '...o..o..'],
    ooze: ['...ggg...', '..gGGGg..', '.gGGGGGg.', 'gGGGGGGGg', 'gGGGGGGGg', '.gGGgGGg.', '..g..g.g.', '..g....g.', '.......g.'],
    plant: ['.MM...MM.', 'MMMM.MMMM', '.MMMMMMM.', '...MmM...', '....m....', '....m....', '..lllll..', '.lllllll.'],
    undead: ['..wwwww..', '.wwwwwww.', 'wwwwwwwww', 'wkkwwwkkw', 'wkkwwwkkw', 'wwwwkwwww', '.wwwwwww.', '..wkwkw..', '..wwwww..']
  };
  var GCOL = {
    aberration: { k: ['outline', 0], w: ['bone', 0], v: ['violet', 4], p: ['violet', 1] }, beast: { l: ['leather', 3] },
    celestial: { g: ['gold', 4], y: ['gold', 3] }, construct: { s: ['silver', 5], d: ['silver', 3] }, dragon: { r: ['red', 3], R: ['gold', 3] },
    elemental: { f: ['fire', 0], F: ['fire', 2], b: ['glow', 1] }, fey: { a: ['accent', 0], m: ['orc', 3] }, fiend: { r: ['red', 3], R: ['fire', 2] },
    giant: { t: ['stone', 4], T: ['stone', 6] }, humanoid: { b: ['bone', 0] }, monstrosity: { o: ['red', 4] },
    ooze: { g: ['orc', 3], G: ['orc', 2] }, plant: { M: ['orc', 3], m: ['orc', 2], l: ['leather', 2] }, undead: { w: ['bone', 1], k: ['outline', 0] }
  };
  UI.typeOf = function (u) { return u.type || 'humanoid'; }; // (the class NPCs and the heroes are people)
  // one chip: 11x11, the glyph centred in it; edge 'gold' | 'grey' | a colour (a rune's posture: js/runes.js, 11-10); cross: a red X over it; alpha for the faint ones
  UI.drawGlyph = function (ctx, type, x, y, o) {
    var rows = GLYPH[type], col = GCOL[type]; if (!rows) return;
    o = o || {}; ctx.save(); ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
    if (o.bare) { // (inline in a line of text, core.js D.text: the glyph alone over a one-pixel shadow)
      var by = y - 4 + Math.floor((9 - rows.length) / 2);
      ctx.fillStyle = '#05040a'; rows.forEach(function (row, j) { for (var i = 0; i < row.length; i++) if (col[row[i]]) ctx.fillRect(x - 3 + i, by + j + 1, 1, 1); });
      rows.forEach(function (row, j) { for (var i = 0; i < row.length; i++) { var cb = col[row[i]]; if (!cb) continue; ctx.fillStyle = R(cb[0], cb[1]); ctx.fillRect(x - 4 + i, by + j, 1, 1); } });
      ctx.restore(); return;
    }
    ctx.fillStyle = R('outline', 0); ctx.fillRect(x - 5, y - 5, 11, 11);
    ctx.fillStyle = o.edge === 'gold' ? R('gold', 3) : o.edge && o.edge !== 'grey' ? o.edge : R('silver', 3);
    ctx.fillRect(x - 5, y - 6, 11, 1); ctx.fillRect(x - 5, y + 6, 11, 1); ctx.fillRect(x - 6, y - 5, 1, 11); ctx.fillRect(x + 6, y - 5, 1, 11);
    var oy = y - 4 + Math.floor((9 - rows.length) / 2);
    rows.forEach(function (row, j) { for (var i = 0; i < row.length; i++) { var c = col[row[i]]; if (!c) continue; ctx.fillStyle = R(c[0], c[1]); ctx.fillRect(x - 4 + i, oy + j, 1, 1); } });
    if (o.cross) { ctx.fillStyle = R('red', 4); for (var k = -5; k <= 5; k++) { ctx.fillRect(x + k, y + k, 1, 1); ctx.fillRect(x + k, y - k, 1, 1); } }
    ctx.restore();
  };

  // the overlay: squares on the ledge are drawn after the ledge's tiles (deferred into the sort), the rest at once
  function onSq(x, y, fn) {
    var z = sqZ(x, y);
    if (z > 0 && DEFER) DEFER.push({ depth: x + y + 0.05, gz: z, layer: 0, draw: fn });
    else fn(WCTX || D.ctx);
  }
  // flight at a height (10-08): while LAYERZ is set, a square is drawn at the layer over the ground (the move's squares, its path, its cursor)
  var LAYERZ = null;
  function sqZ(x, y) { var g = G.map.gz(x, y); return LAYERZ != null ? Math.max(LAYERZ, g) : g; }
  function fillSq(ctx, x, y, color, alpha, inset) { var zq = sqZ(x, y); onSq(x, y, function (c) { D.iso.rhombus(c, x, y, zq, inset || 1); c.globalAlpha = alpha; c.fillStyle = color; c.fill(); c.globalAlpha = 1; }); }
  function lineSq(ctx, x, y, color, alpha, inset) { var zq = sqZ(x, y); onSq(x, y, function (c) { D.iso.rhombus(c, x, y, zq, inset == null ? 2 : inset); c.globalAlpha = alpha == null ? 1 : alpha; c.strokeStyle = color; c.lineWidth = 1; c.stroke(); c.globalAlpha = 1; }); }
  // ------------------------------------------------------------------ the webs in the round (Griz, 09-30: "compare your zoomed shot of
  // the ettercap to the grid right now - I think we need a bunch of webbing in the room" -- "compare with what we're using for the web
  // spell also" -- "the ground tiles look like they should change display when they form tetris pieces" -- "please do volumetric math
  // ... so the spider webs look even cooler"). Each patch of web (its squares joined edge to edge) is cut into pieces of up to four
  // squares, and each piece is one web in the round: a hub lifted off the floor over the piece's middle; spokes down to the piece's
  // outline on the floor, up the wall or over the ledge's lip it backs onto, and -- a Web spell's 20-ft cube -- up to the cube's top;
  // rings that sag between the spokes; touching pieces tied hub to hub. The points are worked in the grid's own three dimensions (corner
  // coordinates and a height in px) and projected as iso.center does; each piece is drawn in the sort at its hub, so one standing
  // behind the hub is seen through the silk and one standing before it is in front of it. The outline stays on the floor (overlay)
  var N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function webProj(x, y, z) { return D.iso.toScreen((x - y) * D.iso.TW / 2, (x + y) * D.iso.TH / 2 - z); }
  function webPiece(m, sqs, cube) {
    var inP = {}, anchors = [], seen = {}, wall = 0, gzSum = 0, maxGz = 0, hx = 0, hy = 0;
    sqs.forEach(function (q) { inP[q[0] + ',' + q[1]] = 1; });
    var add = function (x, y, z, up) { var k = x + ',' + y + ',' + z; if (seen[k]) return; seen[k] = 1; anchors.push({ x: x, y: y, z: z, up: !!up }); };
    sqs.forEach(function (q) {
      var s = m.at(q[0], q[1]), z = s ? s.gz : 0, sd = (q[0] * 7 + q[1] * 13) % 5;
      gzSum += z; maxGz = Math.max(maxGz, z); hx += q[0] + 0.5; hy += q[1] + 0.5;
      // its four edges: [toward dx, dy, corner a, corner b] in corner coordinates (square (x, y) spans x..x+1, y..y+1)
      [[0, -1, [0, 0], [1, 0]], [1, 0, [1, 0], [1, 1]], [0, 1, [1, 1], [0, 1]], [-1, 0, [0, 1], [0, 0]]].forEach(function (e) {
        var nx = q[0] + e[0], ny = q[1] + e[1]; if (inP[nx + ',' + ny]) return;
        var ax = q[0] + e[2][0], ay = q[1] + e[2][1], bx = q[0] + e[3][0], by = q[1] + e[3][1], n = m.at(nx, ny);
        add(ax, ay, z); add((ax + bx) / 2, (ay + by) / 2, z); add(bx, by, z);
        if ((!n || !n.open) && (e[0] < 0 || e[1] < 0)) {   // a far wall behind it (the edges toward the walls you see): tied up the face
          wall++; add((ax + bx) / 2, (ay + by) / 2, z + 34 + sd * 5, true); add(ax * 0.7 + bx * 0.3, ay * 0.7 + by * 0.3, z + 20 + sd * 3, true);
        } else if (n && n.open && n.gz > z) add((ax + bx) / 2, (ay + by) / 2, n.gz + 3, true);   // over the lip of the ledge above it
      });
    });
    var n = sqs.length; hx /= n; hy /= n;
    if (cube) anchors.filter(function (a) { return !a.up; }).forEach(function (a) { add(a.x, a.y, a.z + 44, true); });   // the cube's top
    var hz = gzSum / n + (cube ? 26 : 8 + n * 2 + (wall ? 6 : 0));
    anchors.forEach(function (a) { a.ang = Math.atan2(a.y - hy, a.x - hx); });
    anchors.sort(function (a, b) { return a.ang - b.ang || a.z - b.z; });
    return { sq: sqs, inP: inP, hx: hx, hy: hy, hz: hz, anchors: anchors, depth: hx + hy - 1 + 0.65, gz: maxGz, cube: cube, seed: (sqs[0][0] * 31 + sqs[0][1] * 17) % 23, ties: [] };
  }
  // the squares of a web that are drawn: a web a spell cast from outside a Globe of Invulnerability has no strands on the squares inside it (SRD 5.1: "the area
  // within the barrier is excluded from the areas affected by such spells"; js/grimoire.js M.zoneGlobed; 10-01, Griz: "let's fix it now"). A map's own strung webs
  // (`ground`) were not cast from anywhere, and are drawn whole
  function webSq(B, wb) {
    var Mg = D.magic; if (!Mg || !Mg.zoneGlobed || !(B.globes || []).length || wb.ground) return wb.sq;
    return wb.sq.filter(function (q) { return !Mg.zoneGlobed(B, wb, { x: q[0], y: q[1] }); });
  }
  function webGeo(B) {
    var m = G.map, key = (B.webs || []).map(function (w) { return w.by + ':' + webSq(B, w).map(function (q) { return q[0] + ',' + q[1]; }).join(' '); }).join('|');
    if (B.webGeo && B.webGeo.key === key && B.webGeo.map === m) return B.webGeo;
    var pieces = [];
    (B.webs || []).forEach(function (wb) {
      var cube = !!wb.dc && !wb.ground, left = {}, mine = [], wsq = webSq(B, wb);
      wsq.forEach(function (q) { left[q[0] + ',' + q[1]] = q; });
      for (var guard = 0; Object.keys(left).length && guard < 400; guard++) {
        // the back-most square left begins a piece, and takes up to three more, neighbours first (a tetromino, or less)
        var start = Object.keys(left).map(function (k) { return left[k]; }).sort(function (a, b) { return (a[0] + a[1]) - (b[0] + b[1]) || a[0] - b[0]; })[0];
        var piece = [start], open = [start]; delete left[start[0] + ',' + start[1]];
        while (open.length && piece.length < 4) {
          var cur = open.shift();
          for (var i = 0; i < 4 && piece.length < 4; i++) { var k = (cur[0] + N4[i][0]) + ',' + (cur[1] + N4[i][1]); if (left[k]) { piece.push(left[k]); open.push(left[k]); delete left[k]; } }
        }
        mine.push(webPiece(m, piece, cube));
      }
      // pieces of one patch that touch are tied hub to hub
      mine.forEach(function (p, i) { mine.slice(i + 1).forEach(function (o) { if (p.sq.some(function (q) { return N4.some(function (d) { return o.inP[(q[0] + d[0]) + ',' + (q[1] + d[1])]; }); })) p.ties.push(o); }); });
      pieces = pieces.concat(mine);
    });
    return (B.webGeo = { key: key, map: m, pieces: pieces });
  }
  function webPieceDraw(ctx, B, p) {
    var pul = 0.85 + 0.15 * Math.sin(B.t / 23 + p.seed), hub = { x: p.hx, y: p.hy, z: p.hz }, H = webProj(p.hx, p.hy, p.hz), A = p.anchors;
    var at = function (a, f, sag) { return { x: hub.x + (a.x - hub.x) * f, y: hub.y + (a.y - hub.y) * f, z: hub.z + (a.z - hub.z) * f - (sag || 0) }; };
    var P = function (q) { var s = webProj(q.x, q.y, q.z); return [s.x + 0.5, s.y + 0.5]; };
    ctx.save(); ctx.lineWidth = 1;
    // the spokes: floor strands brighter, the ones up a wall a little fainter
    ctx.strokeStyle = R('bone', 2);
    [false, true].forEach(function (up) {
      ctx.globalAlpha = (up ? 0.4 : 0.55) * pul; ctx.beginPath();
      A.forEach(function (a) { if (a.up !== up) return; var e = P(a); ctx.moveTo(H.x + 0.5, H.y + 0.5); ctx.lineTo(e[0], e[1]); });
      ctx.stroke();
    });
    // the rings: round the hub at each fraction of the way out, sagging between spokes (in height, so the sag is the world's)
    ctx.strokeStyle = R('bone', 1);
    [0.2, 0.42, 0.64, 0.86].forEach(function (f, j) {
      ctx.globalAlpha = (0.5 - j * 0.06) * pul; ctx.beginPath();
      for (var i = 0; i < A.length; i++) {
        var a = A[i], b = A[(i + 1) % A.length], gap = (b.ang - a.ang + Math.PI * 2) % (Math.PI * 2);
        if (A.length > 2 && gap > 2.2) continue;   // (a notch in an L: no thread across the open side)
        var r0 = at(a, f), r1 = at(b, f), mid = { x: (r0.x + r1.x) / 2, y: (r0.y + r1.y) / 2, z: (r0.z + r1.z) / 2 - (1.5 + 3.5 * f) };
        var s0 = P(r0), s1 = P(r1), sm = P(mid);
        ctx.moveTo(s0[0], s0[1]); ctx.quadraticCurveTo(2 * sm[0] - (s0[0] + s1[0]) / 2, 2 * sm[1] - (s0[1] + s1[1]) / 2, s1[0], s1[1]);
      }
      ctx.stroke();
    });
    // a few stray threads from the hub's neighbourhood to the floor, so a piece is not too neat
    ctx.globalAlpha = 0.3 * pul; ctx.strokeStyle = R('bone', 2); ctx.beginPath();
    for (var k = 0; k < 3; k++) { var a2 = A[(p.seed * (k + 3) + k * 5) % A.length], r2 = at(a2, 0.3 + k * 0.15), e2 = P({ x: a2.x + (k - 1) * 0.15, y: a2.y - (k - 1) * 0.1, z: a2.up ? a2.z - 10 : a2.z }), s2 = P(r2); ctx.moveTo(s2[0], s2[1]); ctx.lineTo(e2[0], e2[1]); }
    ctx.stroke();
    // tied to the next piece of the patch: two threads, hub to hub and a lower one, sagging
    p.ties.forEach(function (o) {
      var o0 = { x: o.hx, y: o.hy, z: o.hz }, mid = { x: (hub.x + o0.x) / 2, y: (hub.y + o0.y) / 2, z: (hub.z + o0.z) / 2 - 5 }, s0 = P(hub), s1 = P(o0), sm = P(mid);
      ctx.globalAlpha = 0.5 * pul; ctx.beginPath(); ctx.moveTo(s0[0], s0[1]); ctx.quadraticCurveTo(2 * sm[0] - (s0[0] + s1[0]) / 2, 2 * sm[1] - (s0[1] + s1[1]) / 2, s1[0], s1[1]); ctx.stroke();
      var l0 = P({ x: hub.x, y: hub.y, z: hub.z * 0.5 }), l1 = P({ x: o0.x, y: o0.y, z: o0.z * 0.5 }), lm = P({ x: mid.x, y: mid.y, z: mid.z * 0.5 - 3 });
      ctx.globalAlpha = 0.32 * pul; ctx.beginPath(); ctx.moveTo(l0[0], l0[1]); ctx.quadraticCurveTo(2 * lm[0] - (l0[0] + l1[0]) / 2, 2 * lm[1] - (l0[1] + l1[1]) / 2, l1[0], l1[1]); ctx.stroke();
    });
    ctx.restore();
  }
  // a rope (B.ropes, 10-04): hung straight down the face from the edge between its top and its foot, in the sort just in front of the face, so a figure hanging on it is
  // drawn over it; and at the top the grapple -- tiny, for the look (Griz: "yeah, tiny was for appearance in game")
  var HOOK = [[0, -3], [0, -2], [0, -1], [-2, -2], [-1, -1], [2, -2], [1, -1]];
  function ropeObjs(B) {
    return (B.ropes || []).filter(function (r) { return !r.cut; }).map(function (r) {
      var ex = (r.at[0] + r.foot[0]) / 2, ey = (r.at[1] + r.foot[1]) / 2, zt = G.map.gz(r.at[0], r.at[1]), zf = G.map.gz(r.foot[0], r.foot[1]);
      return { depth: r.foot[0] + r.foot[1] + 0.3, gz: zf, layer: 1, draw: function (ctx) {
        var a = D.iso.center(ex, ey, zt), b = D.iso.center(ex, ey, zf), p = D.iso.toScreen(a.x, a.y), q = D.iso.toScreen(b.x, b.y);
        ctx.fillStyle = R('outline', 0); ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y), 3, Math.max(1, Math.round(q.y - p.y)));
        ctx.fillStyle = R('leather', 3); ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, Math.max(1, Math.round(q.y - p.y)));
        for (var k = 4; k < q.y - p.y; k += 5) { ctx.fillStyle = R('leather', 1); ctx.fillRect(Math.round(p.x), Math.round(p.y) + k, 1, 1); } // (the lay of the hemp)
        ctx.fillStyle = R('outline', 0); HOOK.forEach(function (h) { ctx.fillRect(Math.round(p.x) + h[0] - 1, Math.round(p.y) + h[1] - 1, 3, 3); });
        ctx.fillStyle = R('silver', 5); HOOK.forEach(function (h) { ctx.fillRect(Math.round(p.x) + h[0], Math.round(p.y) + h[1], 1, 1); });
      } };
    });
  }
  function webObjs(B) {
    if (!(B.webs || []).some(function (w) { return webSq(B, w).length; })) return [];
    return webGeo(B).pieces.map(function (p) { return { depth: p.depth, gz: p.gz, layer: 1, draw: function (ctx) { webPieceDraw(ctx, B, p); } }; });
  }
  // the floor under a web: the patch's outline, so where it holds reads at a glance (the overlay, under everything)
  function webFloor(B) {
    (B.webs || []).forEach(function (wb) {
      var has = {}, wsq = webSq(B, wb); wsq.forEach(function (q) { has[q[0] + ',' + q[1]] = 1; });
      wsq.forEach(function (q) {
        fillSq(null, q[0], q[1], R('bone', 1), 0.07, 3);
        onSq(q[0], q[1], function (c) {
          var z = G.map.gz(q[0], q[1]);
          c.save(); c.lineWidth = 1; c.strokeStyle = R('bone', 1); c.globalAlpha = 0.3; c.beginPath();
          [[0, -1, [0, 0], [1, 0]], [1, 0, [1, 0], [1, 1]], [0, 1, [1, 1], [0, 1]], [-1, 0, [0, 1], [0, 0]]].forEach(function (e) {
            if (has[(q[0] + e[0]) + ',' + (q[1] + e[1])]) return;
            var a = webProj(q[0] + e[2][0], q[1] + e[2][1], z), b = webProj(q[0] + e[3][0], q[1] + e[3][1], z);
            c.moveTo(a.x + 0.5, a.y + 0.5); c.lineTo(b.x + 0.5, b.y + 0.5);
          });
          c.stroke(); c.restore();
        });
      });
    });
  }
  // the walls behind a map's strung webs, dressed floor to dark (Griz, 09-30: "can we take it across the ceiling on the wall tiles
  // (looks like 3 high, web only on bottom 1) and fancy up ... where the floor and two walls make a corner? More back wall webbing
  // on the whole"): a sheet on every far-wall face within a square of the webs the map starts with -- anchor threads to the top,
  // a hub and its rings -- and threads draped from the top out over the room; on the map's `webCorners` (a floor square with a wall
  // on both its far edges) a corner web strung across the two walls, a cocoon hung in it. Drawn as sorted objects just after the
  // wall they lie on (the overlay goes under the walls). Scenery: fire burns the floor's webs, not these
  function wallWebs(B) {
    var m = G.map, def = m.def || {};
    if (!def.webs || !def.webs.length) return [];
    if (!B.wallWebFaces || B.wallWebFaces.map !== m) {
      var near = {}, faces = [];
      def.webs.forEach(function (q) { for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) near[(q[0] + dx) + ',' + (q[1] + dy)] = 1; });
      m.sq.forEach(function (s) {
        if (!s.open || !near[s.x + ',' + s.y]) return;
        [[s.x - 1, s.y, 'L'], [s.x, s.y - 1, 'R']].forEach(function (b) {   // L: the square's upper-left edge, R: its upper-right
          var r = m.at(b[0], b[1]); if (!r || r.rock !== 'far') return;
          var top = 0; [[r.x + 1, r.y], [r.x, r.y + 1]].forEach(function (f) { var n = m.at(f[0], f[1]); if (n && n.open) top = Math.max(top, n.gz); });
          faces.push({ q: s, edge: b[2], span: D.iso.WALL + top - s.gz, depth: r.x + r.y + 0.05, h: ((s.x * 37 + s.y * 91 + (b[2] === 'L' ? 13 : 0)) % 101) / 101 });
        });
      });
      B.wallWebFaces = { map: m, faces: faces };
    }
    var out = [];
    B.wallWebFaces.faces.forEach(function (f) { out.push({ depth: f.depth, gz: 0, layer: 1, draw: function (ctx) { wallFace(ctx, B, f); } }); });
    // (just after the square's own tile -- a ledge's is a prop at its depth -- and before anyone standing on it)
    (def.webCorners || []).forEach(function (q) { var s = m.at(q[0], q[1]); if (s && s.open) out.push({ depth: q[0] + q[1] + 0.05, gz: s.gz, layer: 2, draw: function (ctx) { cornerWeb(ctx, B, s); } }); });
    return out;
  }
  // a square's four rhombus corners on screen (at its floor): left, top, right, bottom
  function sqCorners(s) {
    var p = D.iso.center(s.x, s.y, s.gz), c = D.iso.toScreen(p.x, p.y), HW = D.iso.TW / 2, HH = D.iso.TH / 2;
    return { c: c, l: [c.x - HW, c.y], t: [c.x, c.y - HH], r: [c.x + HW, c.y], b: [c.x, c.y + HH] };
  }
  function wallFace(ctx, B, f) {
    var k = sqCorners(f.q), a = f.edge === 'L' ? k.l : k.t, b = f.edge === 'L' ? k.t : k.r, H = f.span, h = f.h;
    var P = function (u, v) { return [Math.round(a[0] + (b[0] - a[0]) * u) + 0.5, Math.round(a[1] + (b[1] - a[1]) * u - v * H) + 0.5]; };
    var pul = 0.85 + 0.15 * Math.sin(B.t / 29 + f.q.x * 1.7 + f.q.y);
    var rnd = function (i) { var v = Math.sin(h * 917 + i * 12.9898) * 43758.5453; return v - Math.floor(v); };   // this face's own dice
    var kind = h < 0.45 ? 'sheet' : h < 0.8 ? 'ties' : 'hammock';
    ctx.save(); ctx.lineWidth = 1; ctx.strokeStyle = R('bone', 2);
    // anchor threads from the floor up, some to the top, leaning; fainter as they climb into the dark
    var n = 2 + Math.floor(rnd(1) * 3);
    for (var i = 0; i < n; i++) {
      var u0 = 0.08 + (i + rnd(2 + i) * 0.8) / n * 0.84, u1 = u0 + (rnd(9 + i) - 0.5) * 0.25, v1 = 0.55 + rnd(14 + i) * 0.45, p0 = P(u0, 0), p1 = P(u1, v1), pm = P((u0 + u1) / 2, v1 / 2);
      ctx.globalAlpha = 0.3 * pul; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(pm[0], pm[1]); ctx.stroke();
      ctx.globalAlpha = 0.18 * pul; ctx.beginPath(); ctx.moveTo(pm[0], pm[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
    }
    if (kind === 'sheet') {
      // a sheet: a hub off-centre, five to seven spokes to the face's edges, rings that sag between them
      var hu0 = 0.25 + rnd(3) * 0.5, hv0 = 0.3 + rnd(4) * 0.4, hub = P(hu0, hv0), rim = [], ns = 5 + Math.floor(rnd(5) * 3);
      for (var s2 = 0; s2 < ns; s2++) {   // each spoke walks out from the hub at its own angle till it meets the face's edge
        var a2 = (s2 + rnd(20 + s2) * 0.6) / ns * Math.PI * 2, uu = hu0, vv = hv0, tt = 12;
        while (tt-- > 0 && uu >= 0 && uu <= 1 && vv >= 0 && vv <= 1) { uu += Math.cos(a2) * 0.12; vv += Math.sin(a2) * 0.12; }
        rim.push(P(Math.max(0, Math.min(1, uu)), Math.max(0, Math.min(1, vv))));
      }
      ctx.globalAlpha = 0.42 * pul; ctx.beginPath();
      rim.forEach(function (e) { ctx.moveTo(hub[0], hub[1]); ctx.lineTo(e[0], e[1]); });
      ctx.stroke();
      ctx.strokeStyle = R('bone', 1);
      [0.22, 0.45, 0.7].forEach(function (t, j) {
        ctx.globalAlpha = (0.38 - j * 0.07) * pul; ctx.beginPath();
        rim.concat([rim[0]]).forEach(function (e, i, all) {
          var x = hub[0] + (e[0] - hub[0]) * t, y = hub[1] + (e[1] - hub[1]) * t;
          if (!i) { ctx.moveTo(x, y); return; }
          var p = all[i - 1], px = hub[0] + (p[0] - hub[0]) * t, py = hub[1] + (p[1] - hub[1]) * t;
          ctx.quadraticCurveTo((x + px) / 2, (y + py) / 2 + 3, x, y);   // the silk sags between spokes
        });
        ctx.stroke();
      });
    } else if (kind === 'ties') {
      // loose threads tied across the face at odd angles
      ctx.globalAlpha = 0.3 * pul; ctx.beginPath();
      for (var j2 = 0; j2 < 3; j2++) { var q0 = P(0, 0.15 + rnd(30 + j2) * 0.6), q1 = P(1, 0.15 + rnd(40 + j2) * 0.6); ctx.moveTo(q0[0], q0[1]); ctx.quadraticCurveTo((q0[0] + q1[0]) / 2, (q0[1] + q1[1]) / 2 + 5, q1[0], q1[1]); }
      ctx.stroke();
    } else {
      // a hammock slung across the lower face, sagging toward the floor
      var lo = 0.2 + rnd(6) * 0.2;
      ctx.globalAlpha = 0.36 * pul; ctx.beginPath();
      for (var j3 = 0; j3 < 4; j3++) { var e0 = P(0, lo + j3 * 0.07), e1 = P(1, lo + j3 * 0.07 + (rnd(50) - 0.5) * 0.1); ctx.moveTo(e0[0], e0[1]); ctx.quadraticCurveTo((e0[0] + e1[0]) / 2, (e0[1] + e1[1]) / 2 + 10 - j3 * 2, e1[0], e1[1]); }
      for (var j4 = 1; j4 < 4; j4++) { var r0 = P(j4 / 4, lo), r1 = P(j4 / 4, lo + 0.21); ctx.moveTo(r0[0], r0[1] + 8); ctx.lineTo(r1[0], r1[1] + 6); }
      ctx.stroke();
    }
    // over the top and out across the room: threads from the top of the wall, sagging, ending in the air over the floor in front
    ctx.strokeStyle = R('bone', 2); ctx.globalAlpha = 0.26 * pul; ctx.beginPath();
    [0.25, 0.7].forEach(function (u, i) {
      var t0 = P(u, 1), end = [k.c.x + (i ? 10 : -10) + (h - 0.5) * 16, k.c.y - 38 - h * 18];
      ctx.moveTo(t0[0], t0[1]); ctx.quadraticCurveTo((t0[0] + end[0]) / 2, Math.max(t0[1], end[1]) + 14, end[0], end[1]);
    });
    ctx.stroke();
    ctx.restore();
  }
  function cornerWeb(ctx, B, s) {
    var k = sqCorners(s), H = D.iso.WALL, t = k.t, pul = 0.85 + 0.15 * Math.sin(B.t / 31 + s.x);
    var A = function (u, v) { return [k.l[0] + (t[0] - k.l[0]) * u, k.l[1] + (t[1] - k.l[1]) * u - v * H]; }; // the upper-left wall
    var Bw = function (u, v) { return [t[0] + (k.r[0] - t[0]) * u, t[1] + (k.r[1] - t[1]) * u - v * H]; }; // the upper-right wall
    var hub = [t[0] + 0.5, Math.round(t[1] - H * 0.5 + 12) + 0.5];   // out from the corner, a little into the room
    var ends = [A(0.08, 0.06), A(0.12, 0.4), A(0.3, 0.78), A(0.75, 1), [t[0], t[1] - H], Bw(0.25, 1), Bw(0.7, 0.78), Bw(0.88, 0.4), Bw(0.92, 0.06),
      [(k.r[0] + k.c.x) / 2, (k.r[1] + k.c.y) / 2], [k.c.x, k.c.y + 2], [(k.l[0] + k.c.x) / 2, (k.l[1] + k.c.y) / 2]];
    ctx.save(); ctx.lineWidth = 1;
    ctx.strokeStyle = R('bone', 2); ctx.globalAlpha = 0.9 * pul; ctx.beginPath();   // (brighter than the walls' silk, so the corner reads)
    ends.forEach(function (e) { ctx.moveTo(hub[0], hub[1]); ctx.lineTo(Math.round(e[0]) + 0.5, Math.round(e[1]) + 0.5); });
    ctx.stroke();
    ctx.strokeStyle = R('bone', 2);
    [0.12, 0.22, 0.33, 0.45, 0.58, 0.72, 0.86].forEach(function (f, j) {
      ctx.globalAlpha = (0.78 - j * 0.05) * pul; ctx.beginPath();
      ends.forEach(function (e, i) {
        var x = hub[0] + (e[0] - hub[0]) * f, y = hub[1] + (e[1] - hub[1]) * f;
        if (!i) { ctx.moveTo(x, y); return; }
        var p = ends[i - 1], px = hub[0] + (p[0] - hub[0]) * f, py = hub[1] + (p[1] - hub[1]) * f;
        ctx.quadraticCurveTo((x + px) / 2 + (hub[0] - (x + px) / 2) * 0.08, (y + py) / 2 + (hub[1] - (y + py) / 2) * 0.08, x, y);   // each ring sags toward the hub
      });
      ctx.stroke();
    });
    ctx.restore();
    // what it caught: a cocoon hung below the hub
    var ck = s.x + ',' + s.y; B.cornerCocoons = B.cornerCocoons || {};
    if (D.art && D.art.cocoon) { var cc = B.cornerCocoons[ck] || (B.cornerCocoons[ck] = D.art.cocoon(D.hash('corner' + ck))); ctx.drawImage(cc.canvas, Math.round(hub[0] - cc.ax), Math.round(hub[1] + 30 - cc.ay)); }
  }
  // the path's dots are queued and drawn after the light pass (10-04, Griz: brighter, or not dimmed by the room's light): the overlay runs before D.light.pass,
  // so a dark room dimmed them; each is a 3x3 dot on a dark 5x5 backing, so the white reads on pale floor too
  var PATHDOTS = [];
  function dotSq(x, y, color) { var p = D.iso.center(x, y, sqZ(x, y)), s = D.iso.toScreen(p.x, p.y); PATHDOTS.push({ x: s.x, y: s.y, color: color }); }
  var LABELS = []; // (a few words pinned to a world point, drawn after the sort: the rung's height and cost -- 10-04 night)
  // (l.center: the words centred on their point and kept inside the view -- Sleep's "is in it" line, 12-01, Griz: "the text should be center-aligned on the cursor, now is a
  // sentence that is usually half off screen to the right")
  // (zoomed in, the view is narrower than the sentence -- 200 px against its 275 at the show's zoom: it then breaks at its ": " into two centred lines)
  function drawLabels(c) {
    LABELS.forEach(function (l) {
      if (!l.center) { D.text(c, l.text, l.x, l.y, l.color); return; }
      var cw = (c.canvas && c.canvas.width) || D.W, parts = [l.text], cut = l.text.indexOf(': ');
      if (D.textWidth(l.text) > cw - 4 && cut > 0) { var tag = (l.text.match(/^\{[a-z]\}/) || [''])[0]; parts = [l.text.slice(0, cut + 1) + (tag ? '{/}' : ''), tag + l.text.slice(cut + 2)]; }
      parts.forEach(function (t, i) { var w = D.textWidth(t); D.text(c, t, Math.round(Math.max(2, Math.min(cw - w - 2, l.x - w / 2))), l.y - (parts.length - 1 - i) * 9, l.color); });
    });
    LABELS = [];
  }
  function drawPathDots(c) { PATHDOTS.forEach(function (d) { c.fillStyle = R('outline', 0); c.fillRect(d.x - 2, d.y - 2, 5, 5); c.fillStyle = d.color; c.fillRect(d.x - 1, d.y - 1, 3, 3); }); PATHDOTS = []; }
  // difficult ground, marked while a move is being chosen (Griz, 10-04: "when a player's move is active, can there be markers on difficult terrain?"): a small gold X on each square the mover
  // could reach where a step in costs more than a plain one (rubble, water, web, ice, thorns); drawn with the dots, after the light pass
  // (10-04 again, Griz: "move the marker to the outside, use ^ instead of x... we could stack ^ for climbs"): a gold ^ toward the square's near edge, off the middle where the path's dots
  // run; and on a square a step into which climbs a cliff (grid.js G.climbsUp), cyan ^s stacked, one for every 5 ft of the climb (six at most)
  var PATHMARKS = [];
  function slowSquares(B, u, rc) {
    if (rc.slow) return rc.slow;
    var out = [], base = 5 + (G.prone(u) ? 5 : 0), seen = {};
    [rc.move, rc.dash || {}].forEach(function (m) { Object.keys(m).forEach(function (k) {
      var e = m[k]; if (!e.stand || seen[k]) return; seen[k] = 1;
      var c = G.stepCost(u, e.x, e.y, e.x, e.y), pv = e.prev && m[e.prev], cs = pv ? G.climbsUp(u, pv.x, pv.y, e.x, e.y) : 0;
      if (cs) out.push([e.x, e.y, 'climb', Math.min(6, Math.ceil(cs / 2))]);
      else if (c !== Infinity && c > base) out.push([e.x, e.y, 'slow', 1]);
    }); });
    return (rc.slow = out);
  }
  function markSq(x, y, kind, n) { var p = D.iso.center(x, y, G.map.gz(x, y)), s = D.iso.toScreen(p.x, p.y); PATHMARKS.push({ x: s.x, y: s.y + 9, kind: kind, n: n || 1 }); }
  var CARET = [[-2, 1], [-1, 0], [0, -1], [1, 0], [2, 1]];
  function drawPathMarks(c) {
    PATHMARKS.forEach(function (d) {
      for (var i = 0; i < d.n; i++) { var oy = d.y - 3 * i; c.fillStyle = R('outline', 0); CARET.forEach(function (q) { c.fillRect(d.x + q[0] - 1, oy + q[1] - 1, 3, 3); }); }
      c.fillStyle = d.kind === 'climb' ? R('glow', 2) : R('gold', 4);
      for (var j = 0; j < d.n; j++) { var oy2 = d.y - 3 * j; CARET.forEach(function (q) { c.fillRect(d.x + q[0], oy2 + q[1], 1, 1); }); }
    });
    PATHMARKS = [];
  }
  var WALL_COLS = ['#4cc9f0', '#f08a3c', '#c86be0', '#9bd24a', '#f0e04c', '#f06a8a']; // (a wall's number to its colour: the first four are his "4 different colors")
  function overlay(ctx, B, u) {
    // the aura of protection round a standing paladin: a dashed gold circle, 10 ft (Griz, 09-27: "auras as circles centered
    // on him"). Its radius, 2.9 squares, takes in the centre of every square within 10 ft -- the 5x5 block the rules
    // count, corners too -- and none past it; the cursor inside says what it is
    B.units.forEach(function (p) {
      if (!RU.auraOf(p)) return; // (the one test: js/rules.js; Devotion's inner line is js/looks.js LK.ground's)
      var q = unitPos(B, p), r = 2.9 * Math.SQRT2;
      ctx.save(); ctx.beginPath(); ctx.ellipse(q.x, q.y, r * D.iso.TW / 2, r * D.iso.TH / 2, 0, 0, Math.PI * 2);
      ctx.globalAlpha = 0.06; ctx.fillStyle = R('gold', 3); ctx.fill();
      ctx.globalAlpha = 0.75; ctx.strokeStyle = R('gold', 3); ctx.lineWidth = 1; ctx.setLineDash([4, 3]); ctx.stroke();
      ctx.restore();
    });
    // a web's floor: its outline (the silk itself stands in the sort: webObjs)
    webFloor(B);
    // a web burning (magic.js burnWebs: out the round it caught in): embers on the square
    (B.webFire || []).forEach(function (e) { if (e.round < B.round) return; e.sq.forEach(function (q) { var fl = 0.5 + 0.5 * Math.sin(B.t / 4 + q[0] * 2 + q[1]); fillSq(ctx, q[0], q[1], R('fire', 2), 0.18 + 0.14 * fl, 2); dotSq(q[0], q[1], (B.t >> 2) % 2 ? R('fire', 2) : R('gold', 4)); }); });
    // magical darkness, and the clouds that are heavily obscured like it: fog (pale), a stinking cloud (sulphur yellow), Cloudkill (a paler, greener poison), sleet (cold)
    // (10-01: the two poison clouds were the same moss; their colours are js/looks.js LK.CLOUD's, the volume drawn over this wash is theirs too)
    var CK = (D.looks && D.looks.CLOUD) || {};
    (B.darks || []).forEach(function (dk) {
      var k = dk.kind || 'darkness', col = k === 'fog' ? R('silver', 5) : k === 'stink' ? (CK.stink ? CK.stink.floor : R('orc', 3)) : k === 'kill' ? (CK.kill ? CK.kill.floor : R('moss', 2)) : k === 'sleet' ? R('glow', 1) : '#040308', a = k === 'darkness' ? 0.86 : k === 'sleet' ? 0.4 : 0.5;
      D.magic.darkSq(B, dk).forEach(function (q) { fillSq(ctx, q[0], q[1], col, a); });
    });
    if (D.looks) D.looks.ground(ctx, B, onSq); // the spell ground, holy rings, the darkness's edge (js/looks.js)
    // a torch's throw: the squares within 20 ft it may land on
    // the Rope & Grapple's picks: the tops of faces it can be tied to or thrown up to (the rope's 50 ft: ten squares out -- 10-05)
    if (u && B.tool === 'rope') for (var ry = u.y - 10; ry <= u.y + 10; ry++) for (var rx = u.x - 10; rx <= u.x + 10; rx++) if (D.Battle.ropeSq(B, u, rx, ry, null, B.ropeWith)) lineSq(ctx, rx, ry, R('gold', 3), 0.6, 4);
    if (u && B.tool === 'torch') for (var ty = u.y - 4; ty <= u.y + 4; ty++) for (var tx = u.x - 4; tx <= u.x + 4; tx++) if (UI.throwSq(u, tx, ty)) lineSq(ctx, tx, ty, R('gold', 3), 0.5, 4);
    // THE WALL'S MARK (2026-12-01, Griz: "on the tiles of wall members that indicate they're in a wall and which way they're facing drawn below each dwarf, colored by wall
    // number"): each set shield and set pike's square washed and edged in its wall's colour, an arrowhead at the square's front edge; one set alone (not joined) edged only,
    // fainter; a pike's arrowhead hollow. js/features.js F.wallMarks
    if (D.features && D.features.wallMarks) D.features.wallMarks(B).forEach(function (m) {
      var col = WALL_COLS[(m.n - 1) % WALL_COLS.length], zq = sqZ(m.x, m.y);
      if (m.joined) fillSq(ctx, m.x, m.y, col, 0.2, 2);
      lineSq(ctx, m.x, m.y, col, m.joined ? 0.95 : 0.5, 2);
      onSq(m.x, m.y, function (c) {
        var at = function (ax, ay) { var p = D.iso.center(m.x, m.y, zq), q = D.iso.center(m.x + 1, m.y, zq), r = D.iso.center(m.x, m.y + 1, zq), s0 = D.iso.toScreen(p.x, p.y), s1 = D.iso.toScreen(q.x, q.y), s2 = D.iso.toScreen(r.x, r.y); return [s0.x + (s1.x - s0.x) * ax + (s2.x - s0.x) * ay, s0.y + (s1.y - s0.y) * ax + (s2.y - s0.y) * ay]; };
        var f = m.face, pp = [-f[1], f[0]], tip = at(f[0] * 0.46, f[1] * 0.46), a = at(f[0] * 0.24 + pp[0] * 0.24, f[1] * 0.24 + pp[1] * 0.24), b = at(f[0] * 0.24 - pp[0] * 0.24, f[1] * 0.24 - pp[1] * 0.24);
        c.beginPath(); c.moveTo(tip[0], tip[1]); c.lineTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.closePath();
        c.globalAlpha = m.joined ? 0.95 : 0.55; c.strokeStyle = col; c.lineWidth = 1; c.stroke();
        if (!m.pike) { c.fillStyle = col; c.fill(); }
        c.globalAlpha = 1;
      });
    });
    if (B.active && !B.active.ethereal) G.foot(B.active).forEach(function (q) { lineSq(ctx, q[0], q[1], R('gold', 4), 0.9, 3); });
    // a pick on the grid (pickInput): the ones it may go to in gold, brighter under the cursor
    var pk = B.req && B.req.prompt && B.req.prompt.pick;
    if (pk) {
      var on = pickAt(B, B.req.prompt);
      pk.forEach(function (w) { var fc = w.fall ? 'red' : 'gold'; G.foot(w).forEach(function (q) { fillSq(ctx, q[0], q[1], R(fc, 3), w === on ? 0.34 : 0.13, 2); lineSq(ctx, q[0], q[1], R(fc, 4), w === on ? 1 : 0.65, 2); }); }); // (a square over an edge in red: Rootdrag's, a fall -- 10-30)
      if (!on) lineSq(ctx, B.cursor.x, B.cursor.y, R('bone', 1), 0.8, 1);
      // a pick that knows each one's way there -- the Flaming Sphere's roll, its ram (js/grimoire.js sqPrompt `paths`, 12-05, his "it doesn't do the pathing so you can't tell how
      // it's going to roll"): the squares it goes through to the one under the cursor, in gold dots, as a hero's MOVE dots its path
      var rpth = B.req.prompt.paths; if (rpth && on) (rpth[on.id != null ? '@' + on.id : on.x + ',' + on.y] || []).forEach(function (q) { dotSq(q[0], q[1], R('gold', 4)); });
    }
    if (!u) return;
    var T = u.turn, tool = B.tool, cx = B.cursor.x, cy = B.cursor.y;
    if (tool === 'move' || tool === 'menu' || tool === 'attack') {
      var rc = reachCache(B, u);
      if (rc.dash) Object.keys(rc.dash).forEach(function (k) { var e = rc.dash[k]; if (e.stand && !rc.move[k]) fillSq(ctx, e.x, e.y, R('glow', 1), 0.07); });
      if (tool === 'move' && T.move > 0 && !u.conds.restrained) slowSquares(B, u, rc).forEach(function (q) { markSq(q[0], q[1], q[2], q[3]); }); // (difficult ground and the climbs, marked: 10-04)
      if ((u.size || 1) > 1 && tool !== 'attack' && !(cx === u.x && cy === u.y) && !occ(cx, cy)) { // (a big creature's pick: all of the squares of its body at the cursor, green where it may stand, red where not -- 10-03, the Keeper's 2x2)
        var vv = UI.valid(B, u, cx, cy), okk = vv === 'ok' || vv === 'far';
        G.foot(u, cx, cy).forEach(function (q) { if (G.map.at(q[0], q[1])) { fillSq(ctx, q[0], q[1], okk ? R('moss', 2) : R('red', 3), 0.3, 2); lineSq(ctx, q[0], q[1], okk ? R('moss', 3) : R('red', 4), 0.95, 2); } });
      }
      LAYERZ = rc.layer != null ? rc.layer : null; // (flight at a height: the squares at the layer)
      Object.keys(rc.move).forEach(function (k) { var e = rc.move[k]; if (e.stand && e.cost > 0) fillSq(ctx, e.x, e.y, R('glow', 1), 0.17); });
      // (clinging: the squares the face walk reaches lit at the cling's height, as the ground move's are on the floor -- UI.clingWay, 12-19, his "can we get the highlight with dot we
      // get for ground move?")
      if (rc.face && UI.clinging(B, u)) { var lz0 = LAYERZ; LAYERZ = u.hang.z; Object.keys(rc.face).forEach(function (k) { var e = rc.face[k]; fillSq(ctx, e.x, e.y, R('glow', 1), 0.24); }); LAYERZ = lz0; B.faceLit = Object.keys(rc.face).length; } else B.faceLit = 0; // (dev/bench16.js mode=grid1219)
      var fq = fearSquares(B, u)[cx + ',' + cy]; if (fq) fillSq(ctx, fq.x, fq.y, FEAR_COL, 0.3); // (frightened: the square under the mouse the fear won't let them go to -- 10-30, his "the purple (frightened) when you mouse over is good, the tiles all colored is too much")
      if (LAYERZ != null) airColumn(cx, cy, LAYERZ, rc.move[cx + ',' + cy] || (rc.dash && rc.dash[cx + ',' + cy]), T.move, UI.valid(B, u, cx, cy)); // (the cursor itself is drawn at the layer below, red where it cannot go -- Griz, 10-08) // (the square in the air: a pale column down to the ground under it, as the rope's rung shows its height -- Griz, 10-08)
      LAYERZ = null;
      // a rogue's places to try hiding (no foe she knows of sees her there plainly): always, as she moves (Griz, 09-27)
      // the ways out: a pale marker on each (set design, 09-27)
      (B.exits || []).forEach(function (q) { lineSq(ctx, q[0], q[1], R('moss', 2), 0.7); }); // (plainer, 10-04: Griz's "Keeper Fight lacks fight escape" and the Wet's "not on wheel")
      if (u.cls === 'rogue') { var hs = hideSpots(B, u); Object.keys(hs).forEach(function (k) { if (!hs[k]) return; var q = k.split(','); fillSq(ctx, +q[0], +q[1], R('violet', 3), 0.42, 5); }); }
      if (T.attacksLeft || T.action) B.units.forEach(function (w) {
        if (!(G.hostile(u, w) && G.standing(w) && B.canHit(u, w)) && !bindOn(B, u, w)) return; // (or a friend bound by the webbing, a net or a tendril within reach: it, struck by the click -- bindOn, 12-05)
        G.foot(w).forEach(function (q) { lineSq(ctx, q[0], q[1], R('red', 4), 0.9); });
      });
      // flanking: a gold gem on each square (her own included) where she'd flank a foe with an ally across it (Griz, 09-27)
      var fs = flankSpots(B, u);
      Object.keys(fs).forEach(function (k) { var q = k.split(','); fillSq(ctx, +q[0], +q[1], R('gold', 4), 0.8, 11); });
      var e2 = rc.move[cx + ',' + cy] || (rc.dash && rc.dash[cx + ',' + cy]);
      // the path's dots (10-01b, Griz: "we have pathing dots when you're selecting a tile to move to that seem to be always white - how bout we
      // make those green for the bonus longstrider and yellow when you mouse into range that will ask you about your dash when you click"):
      // white within the move, green on the steps Longstrider's +10 ft pays for (the last 10 ft of the turn's move), yellow past the move
      // (clinging: a square along the face -- its dots along the face at the cling's height, the face walk's way, round the corner if it turns one -- and the word for what the click
      // does there: "along the face", or "climbs down" for a floor square the ground move takes it to, its dots the climb-down walk's as ever. UI.clingWay, 12-19, his "can't tell if
      // you'll go down or to a spot around the corner")
      var cwD = UI.clingWay(B, u, cx, cy); B.clingShown = cwD; // (dev/bench16.js mode=grid1219)
      if (cwD === 'along') {
        var lz1 = LAYERZ; LAYERZ = u.hang.z; G.facePath(rc.face, cx, cy).forEach(function (q) { var st = rc.face[q[0] + ',' + q[1]]; dotSq(q[0], q[1], st && st.cost > T.move ? R('gold', 4) : R('bone', 2)); }); LAYERZ = lz1;
        var feL = rc.face[cx + ',' + cy], plA = D.iso.center(cx, cy, u.hang.z), psA = D.iso.toScreen(plA.x, plA.y); LABELS.push({ x: psA.x + 18, y: psA.y + 5, text: '{c}along the face{/}' + (feL.d && rc.face[cx + ',' + cy] && (feL.d[0] !== Math.sign(u.hang.face[0] - u.hang.foot[0]) || feL.d[1] !== Math.sign(u.hang.face[1] - u.hang.foot[1])) ? ', round the corner' : '') + ', ' + feL.cost + ' ft', color: R('bone', 1) });
      } else if (cwD === 'down') {
        var edD = rc.move[cx + ',' + cy] || rc.dash[cx + ',' + cy], plD = D.iso.center(cx, cy, G.map.gz(cx, cy)), psD = D.iso.toScreen(plD.x, plD.y); LABELS.push({ x: psD.x + 18, y: psD.y - 4, text: '{o}climbs down{/} off the face, then walks: ' + edD.cost + ' ft', color: R('bone', 1) });
      }
      if (cwD !== 'along' && e2 && e2.stand && !G.occupant(cx, cy, u)) {
        var pmap = rc.dash && rc.dash[cx + ',' + cy] && !rc.move[cx + ',' + cy] ? rc.dash : rc.move, walked = T.moved || 0, budget = T.move + walked, ls = u.conds.longstrider ? 10 : 0;
        LAYERZ = rc.layer != null ? rc.layer : null; (G.path(pmap, cx, cy) || []).forEach(function (q) { var st = pmap[q[0] + ',' + q[1]], c = st ? st.cost : 0; dotSq(q[0], q[1], c > T.move ? R('gold', 4) : ls && walked + c > budget - ls ? R('orc', 3) : R('bone', 2)); }); // (the leaf green: the moss ramp is too dark to read as a dot)
      }
      // on a gem: the ally across the foe lit hard, and the line through the foe between them
      (fs[cx + ',' + cy] || []).forEach(function (fe) {
        G.foot(fe.ally).forEach(function (q) { lineSq(ctx, q[0], q[1], R('gold', 4), 1, 1); });
        G.foot(fe.foe).forEach(function (q) { lineSq(ctx, q[0], q[1], R('gold', 3), 0.9, 4); });
        var p0 = D.iso.center(cx, cy, G.map.gz(cx, cy)), s0 = D.iso.toScreen(p0.x, p0.y), a1 = UI.unitPos(B, fe.ally);
        DEFER.push({ depth: 1e6, gz: 0, draw: function (c) { // over the figures, so the foe between doesn't hide it
          c.strokeStyle = R('gold', 4); c.globalAlpha = 0.85; c.setLineDash([3, 3]);
          c.beginPath(); c.moveTo(s0.x, s0.y - 2); c.lineTo(a1.x, a1.y - 2); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
        } });
      });
      var f = G.occupant(cx, cy);
      if (f && G.hostile(u, f) && G.dist(u, f) <= 5) {
        var ally = G.flank(u, f);
        if (ally) {
          var a0 = UI.unitPos(B, u), a1 = UI.unitPos(B, ally);
          ctx.strokeStyle = R('gold', 4); ctx.globalAlpha = 0.7; ctx.setLineDash([3, 3]);
          ctx.beginPath(); ctx.moveTo(a0.x, a0.y - 2); ctx.lineTo(a1.x, a1.y - 2); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
        }
      }
    }
    if (tool === 'throw') { var thDs = D.Battle.throwSrc(B, u, B.toolSrc || u.throwPick), thD = thDs && thDs.atk; if (thD) B.units.forEach(function (w) { if (G.hostile(u, w) && G.standing(w) && !w.ethereal && G.range(u, w) <= thD.range[1] && G.los(u, w).clear) G.foot(w).forEach(function (q) { lineSq(ctx, q[0], q[1], G.range(u, w) <= thD.range[0] ? R('red', 4) : R('gold', 3), 0.9); }); }); } // (a foe in its reach: red, gold at long range)
    if (tool === 'grapple') B.units.forEach(function (w) { if (D.Battle.grabbable(u, w)) G.foot(w).forEach(function (q) { lineSq(ctx, q[0], q[1], R('bone', 2), 0.9); }); }); // (the foes a grapple may seize: 10-15)
    if (tool === 'offhand') B.units.forEach(function (w) { if (UI.valid(B, u, w.x, w.y) === 'ok') G.foot(w).forEach(function (q) { lineSq(ctx, q[0], q[1], R('bone', 2), 0.9); }); }); // (the foes the off hand may reach: 10-15)
    if (tool === 'shove') B.units.forEach(function (w) { if (G.hostile(u, w) && G.standing(w) && !w.object && G.dist(u, w) <= G.reachOf(u) && D.Battle.sizeCat(w) <= D.Battle.sizeCat(u) + 1) G.foot(w).forEach(function (q) { lineSq(ctx, q[0], q[1], D.Battle.knockSq(u, w) ? R('fire', 3) : R('bone', 2), 0.9); }); }); // (one at an edge: fire-orange)
    if (tool === 'help') B.units.forEach(function (w) { if ((G.hostile(u, w) && G.standing(w) && G.dist(u, w) <= 5) || D.Battle.helpable(u, w)) G.foot(w).forEach(function (q) { lineSq(ctx, q[0], q[1], G.hostile(u, w) ? R('bone', 2) : R('moss', 3), 0.9); }); }); // (a friend to help: green)
    if (tool === 'detach') D.Battle.pullable(u, B.units).forEach(function (r) { lineSq(ctx, r.master.x, r.master.y, R('moss', 3), 0.9); });
    if (tool === 'pullout') D.Battle.whelmed(u, B.units).forEach(function (w) { lineSq(ctx, w.x, w.y, R('blue', 3), 0.9); }); // (a friend the water elemental holds: blue)
    if (tool === 'freenet' && D.features) D.features.freeNetFor(B, u).forEach(function (w) { lineSq(ctx, w.x, w.y, R('moss', 3), 0.9); }); // (a friend in a dragger's net: green -- nets-1125) // (a friend with a darkmantle on: green)
    if (tool === 'lay') B.units.forEach(function (w) { if (w.side === u.side && !w.dead && (w === u || G.dist(u, w) <= 5)) G.foot(w).forEach(function (q) { lineSq(ctx, q[0], q[1], R('gold', 4), 0.9); }); });
    if (tool === 'item') B.units.forEach(function (w) { if (B.itemTargetOK(u, B.itemId, w)) G.foot(w).forEach(function (q) { lineSq(ctx, q[0], q[1], G.hostile(u, w) ? R('red', 4) : R('moss', 2), 0.9); }); });
    if (tool === 'spell') {
      var S = B.spell, g = S.g, M = D.magic, harm = S.sp.kind === 'save' || S.sp.kind === 'attack' || S.sp.kind === 'auto';
      if (g.shape === 'sphere' || g.shape === 'cube' || g.shape === 'cone' || g.shape === 'line' || g.shape === 'wave' || g.shape === 'wall' || g.shape === 'around') {
        var col = S.id === 'wallofstone' ? R('stone', 3) : S.id === 'wallofthorns' || S.id === 'conjureanimals' || S.id === 'conjurewoodlandbeings' ? R('moss', 2) : S.id === 'windwall' ? R('bone', 2) : S.id === 'web' ? R('bone', 1) : S.id === 'sleep' ? R('violet', 4) : S.sp.el === 'cold' || S.sp.el === 'lightning' ? R('glow', 1) : R('fire', 1);
        // (the Globe of Invulnerability, SRD 5.1: "the area within the barrier is excluded from the areas affected by such spells" -- a square the spell, cast now, could not reach is not tinted.
        // M.globed, js/grimoire.js, asks the globe against the spell's own level (S.sp.level, not the slot), from where the caster would cast it: where he stands, or, for a spell used again
        // (g.free: Moonbeam moved, the sphere rolled), where it was first cast, M.castOrigin -- as magic.js M.globeShuts does. 10-01, the fog-and-dark runner's find: the preview tinted them)
        var org = g.free && M.castOrigin ? M.castOrigin(B, u, g) : u, globes = (B.globes || []).length && M.globed;
        var shA = UI.areaShow(B, u, g, cx, cy), sqA = shA.sq; shA.tint.forEach(function (q) { if (globes && M.globed(B, org, { x: q[0], y: q[1] }, S.sp.level)) return; fillSq(ctx, q[0], q[1], col, 0.38); });
        if (sqA.oz != null && sqA.oz > G.map.gz(cx, cy) + G.map.def.step + 0.5) {
          airColumn(cx, cy, sqA.oz, null, 0, 'ok'); // (a point in the air: the column up to it and its height, as a flier's layer -- areas by height, 10-15)
        } // (and the area itself in the air, below: 12-08, his card eyes-aimtint-air-1021c, "looks like it hits the ground - no air squares highlighted")
        // THE AREA BY ITS HEIGHTS (2026-12-08, Griz: "when we detonate in air, highlight the squares included in the fireball or whatever the way on the floor but in the air, and
        // when we don't detonate in air too? - so a normal fireball will be a half-sphere made of squares"): every 5-ft layer the area fills, each square edged at the top of its
        // layer -- on the ground a half-sphere of squares, in the air the whole of it; the floor's tint is where one standing is caught, as before (UI.areaLayers)
        var vxA = UI.areaLayers(g, sqA, cx, cy);
        // (its skin, 2026-12-21: the tops with no square over them and the two sides toward the eye, FX.skin -- every square of every layer edged ran into one another, and the steps in
        // from layer to layer that make it a half-sphere were lost: his "looks more like a column")
        FX.skin(vxA, G.LAYER()).forEach(function (v) {
          LAYERZ = v.z; if (v.top) { fillSq(ctx, v.x, v.y, col, 0.16); lineSq(ctx, v.x, v.y, col, 0.7, 1); }
          if (v.se || v.sw) onSq(v.x, v.y, function (c) { c.fillStyle = col; c.globalAlpha = 0.26; if (v.se) { FX.side(c, v, G.LAYER(), 1); c.fill(); } c.globalAlpha = 0.36; if (v.sw) { FX.side(c, v, G.LAYER(), -1); c.fill(); } c.globalAlpha = 1; });
        });
        LAYERZ = null; B.airShown = vxA.length; // (dev/bench16.js mode=grid1208b)
        shA.caught.forEach(function (w) { G.foot(w).forEach(function (q) { lineSq(ctx, q[0], q[1], G.hostile(u, w) ? R('red', 4) : R('gold', 4), 0.8, 1); }); }); // (by height, who it catches is outlined: one in the air over its squares, not)
        // (Sleep's sphere on the party said in words beside the aim: the tint alone before (the gold outline only where height matters), and by the SRD its pool takes the weakest first, friend or foe -- 11-06, the desk's read of
        // his 17:42:29Z fight, Aurdin's Sleep on himself at R1, and two of the four in the 17:49 loss)
        // (shA.caught is filled only where height can matter -- sqA.inZ; on a flat floor, who stands in it: G.inArea)
        if (S.id === 'sleep') { var slF = (sqA.inZ ? shA.caught : B.units.filter(function (w) { return G.present(w) && !w.object && G.inArea(w, sqA); })).filter(function (w) { return !G.hostile(u, w) && !w.dead && w.hp > 0 && !w.conds.asleep; }); if (slF.length) { var slP = D.iso.center(cx, cy, G.map.gz(cx, cy)), slS = D.iso.toScreen(slP.x, slP.y); LABELS.push({ center: true, x: slS.x, y: slS.y - 22, text: '{o}' + slF.map(function (w) { return w.name + ' (' + w.hp + ')'; }).join(', ') + (slF.length > 1 ? ' are' : ' is') + ' in it: Sleep takes the weakest first, friend or foe{/}', color: R('bone', 1) }); } }
        shA.air.forEach(function (w) { var pa = UI.unitPos(B, w), ca = G.hostile(u, w) ? R('red', 4) : R('gold', 4); DEFER.push({ depth: 1e6, gz: 0, draw: function (c) { c.save(); c.globalAlpha = 0.9; c.strokeStyle = ca; c.lineWidth = 1; c.setLineDash([3, 2]); c.lineDashOffset = B.t / 4; c.beginPath(); c.ellipse(pa.x, pa.y, 12, 5.5, 0, 0, 7); c.stroke(); c.restore(); } }); }); // (caught up there: a ring where it flies -- the fold's 2(c))
      } else if (g.shape === 'teleport') B.mistyTargets(u, g.range, g.see).forEach(function (q) { lineSq(ctx, q[0], q[1], R('glow', 2), 0.6, 4); });
      else B.units.forEach(function (w) {
        if (!M.targetOK(B, u, g, w)) return;
        var picked = B.picks.filter(function (p) { return p === w; }).length;
        G.foot(w).forEach(function (q) { lineSq(ctx, q[0], q[1], G.hostile(u, w) ? R('red', 4) : R('gold', 4), picked ? 1 : 0.7, picked ? 1 : 2); });
        if (picked) { var pp = UI.unitPos(B, w); DEFER.push({ depth: 1e6, gz: 0, draw: function (c) { D.text(c, picked > 1 ? 'x' + picked : 'v', pp.x + 10, pp.y - 8, harm ? R('fire', 2) : R('gold', 4)); } }); }
      });
    }
    // the skylight (a defend fight, 10-04 night): the glass over the hole ringed, and its hit points' share as a wash
    if (B.skylight && G.standing(B.skylight)) { var skq = B.skylight, skf = skq.hp / skq.maxhp; fillSq(ctx, skq.x, skq.y, skf > 0.5 ? R('glow', 2) : skf > 0.25 ? R('gold', 3) : R('red', 4), 0.18 + 0.1 * Math.sin(B.t / 8), 2); lineSq(ctx, skq.x, skq.y, R('glow', 2), 0.9, 2); }
    // the passages (Battle.passageAt, 10-04 night): both ends outlined, so the vault door and the roof's hatch read as a pair
    if (B.passagesOpen) (B.passages || []).forEach(function (p) { lineSq(ctx, p.at[0], p.at[1], R('gold', 3), 0.55, 4); lineSq(ctx, p.to[0], p.to[1], R('gold', 3), 0.55, 4); });
    // a rung of a rope the mouse is on (ropeRung, 10-04 night): the face, the rung at the height picked, and where the figure will hang
    if (B.ropePick && (tool === 'move' || tool === 'menu' || tool === 'attack')) drawRung(B, u, B.ropePick);
    var clW = clingOf(B); if (clW) drawRung(B, u, { rope: { at: clW.hang.face, foot: clW.hang.foot }, z: clW.hang.z, ok: true, cling: true }); // (a figure clinging to a face, the mouse on it: the face, its height, the same gold -- clingOf, 10-05)
    // the cursor: red where the current thing can't go
    var s0 = G.map.at(cx, cy);
    var czP = tool === 'move' && UI.climber(B) === u ? UI.climbPick(B, u, cx, cy) : null; if (czP != null) { var cfP = UI.climbFace(B, u, cx, cy); if (cfP) airColumn(cfP.foot[0], cfP.foot[1], czP, null, 0, 'ok'); } // (a climber's height picked: the column at the face's foot to it, 'N ft up' -- §2.18, 10-15)
    var lzC = tool === 'move' && UI.flyer(B) === u ? UI.layerZ(B, u) : null; if (lzC != null) LAYERZ = lzC;
    var rcW = tool === 'move' && UI.climber(B) === u && czP == null ? reachCache(B, u) : null, feW = rcW && rcW.face && rcW.face[cx + ',' + cy]; if (feW) { LAYERZ = u.hang.z; airColumn(cx, cy, u.hang.z, feW, u.turn.move, 'ok'); } // (along the face at its height: the cursor there, 'N ft up', its cost -- G.faceReach, 12-09) // (a flier's move at a layer: the cursor at the layer, red where it cannot go -- Griz, 10-08, "when out of autodash move square becomes red to explain why clicking fails to move you")
    if (s0 && s0.open) { var v = UI.valid(B, u, cx, cy); lineSq(ctx, cx, cy, v === 'no' ? ((tool === 'move' || tool === 'menu' || tool === 'attack') && fearSquares(B, u)[cx + ',' + cy] ? FEAR_COL : R('red', 4)) : v === 'cut' ? R('fire', 2) : v === 'far' || v === 'rope' || v === 'rung' || v === 'take' || v === 'takelight' ? R('gold', 2) : v === 'self' ? R('gold', 4) : R('bone', 2), 1, 1); }
    LAYERZ = null;
    // A BIG ONE UNDER THE MOUSE, OUTLINED (12-08, the grid seat, his card eyes-cube-pick-1013: "on valid attack all the floor tiles associated with the giant highlight" -- the
    // card asked whether the stone giant outlines when its head or sides are hovered, and only its nine floor squares lit): the cube it is picked by (UI.cubeHull), its edge drawn
    // over the figures, red when the tool in hand would strike it, else the cursor's bone. A Medium one keeps its square
    var hvB = B.hoverUnit;
    if (hvB && tool !== 'move' && (hvB.size || 1) > 1 && !hvB.riding && !hvB.dead && G.present(hvB)) {
      var hull = UI.cubeHull(B, hvB), hcol = G.hostile(u, hvB) && (tool === 'attack' || tool === 'menu') && B.canHit(u, hvB) && UI.attackLeft(u) ? R('red', 4) : R('bone', 2);
      if (hull.length >= 3) DEFER.push({ depth: 1e6, gz: 0, draw: function (c) {
        c.save(); c.strokeStyle = hcol; c.globalAlpha = 0.9; c.lineWidth = 1; c.beginPath(); c.moveTo(hull[0].x, hull[0].y);
        for (var hi = 1; hi < hull.length; hi++) c.lineTo(hull[hi].x, hull[hi].y);
        c.closePath(); c.stroke(); c.restore();
      } });
      B.hullShown = hvB.id; // (dev/bench16.js mode=grid1208: the outline drawn for this one)
    } else B.hullShown = null;
  }

  // ------------------------------------------------------------------ the initiative strip, the cards, the tooltip
  function strip(ctx, B) {
    if (!B.order.length) return;
    var x = 4;
    x += D.text(ctx, 'R' + B.round, x, 3, R('gold', 3)) + 6;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, D.W - 34, 14); ctx.clip(); // (a long order stops short of the square's numbers in the corner, 12-23)
    var list = []; // (a familiar right after its caster: it has no initiative of its own, RULED 09-30)
    B.order.forEach(function (u) { list.push(u); var f = D.familiar && D.familiar.of(B, u); if (f && !f.away) list.push(f); });
    list.forEach(function (u) {
      var name = (u.familiar && D.familiar ? D.familiar.stripName(u) : B.shortName(u)) + (u.ethereal ? '~' : ''), w = D.textWidth(name) + 6;
      var col = u.dead || u.hp <= 0 ? R('accent', 2) : u.side === 'foe' ? R('red', 4) : R('glow', 2);
      if (u === B.active) { ctx.fillStyle = R('gold', 1); ctx.fillRect(x - 1, 1, w, 11); ctx.strokeStyle = R('gold', 3); ctx.strokeRect(x - 0.5, 1.5, w - 1, 10); }
      D.text(ctx, name, x + 2, 3, u === B.active ? R('gold', 4) : col);
      if (u.dead) { ctx.fillStyle = R('accent', 2); ctx.fillRect(x + 1, 7, w - 4, 1); }
      x += w + 2;
    });
    ctx.restore();
  }
  function cards(ctx, B) {
    var y = 15, logOn = D.clog && D.clog.on(B);
    B.cards.forEach(function (c, i) {
      if (logOn && !c.beat) return; // (a running log line is drawn at the bottom left: js/clog.js, 12-02; asks and story beats stay here)
      // a line wider than the screen wraps onto the next (Griz, 09-29: "spell can be complicated, add a line"), colour codes and glyphs kept
      var lines = [], w = 0;
      c.lines.filter(function (l) { return l; }).forEach(function (l) { (D.textWidth(l) > D.W - 18 ? D.wrap(l, D.W - 18) : [l]).forEach(function (x) { lines.push(x); }); });
      lines.forEach(function (l) { w = Math.max(w, D.textWidth(l)); });
      w = Math.min(D.W - 8, w + 10);
      var x = Math.round((D.W - w) / 2), h = lines.length * 9 + 5;
      var age = B.t - c.t0, fade = c.life - age < 30 ? (c.life - age) / 30 : 1;
      ctx.globalAlpha = (i === B.cards.length - 1 ? 1 : 0.6) * fade;
      ctx.fillStyle = 'rgba(10,8,16,.86)'; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = R('silver', 3); ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      lines.forEach(function (l, k) { D.text(ctx, l, x + 5, y + 3 + k * 9, R('bone', 1)); });
      ctx.globalAlpha = 1;
      y += h + 2;
    });
    B.cardsFoot = B.cards.length ? y : 0; // (what they cover: the gold marker keeps under it, js/counter.js C.paintPin)
  }
  // the tooltip's word on a foe in reach: "in reach" while a blow is left this turn, and "in reach, no attack left" once the action is spent (12-19, the grid seat grid-1219:
  // the menus lane's 12-11 lead, "REFUSED: No attack left this turn" six times in his records of 12-09 -- the hover said a green "in reach" after the one blow, and the big
  // one's outline went red, as if the swing were armed; Wild Shape was the action, as the SRD has it, and the refusal right)
  UI.attackLeft = function (u) { var T = u && u.turn; return !!(T && (T.attacksLeft || T.action || T.hasteAction || T.slamsLeft > 0)); };
  UI.reachWord = function (B, u, w) { if (!B.canHit(u, w)) return ''; var rg = u.weapon && u.weapon.ranged ? 'in range' : 'in reach'; return UI.attackLeft(u) ? ' {n}' + rg + '{/}' : ' {g}' + rg + ', no attack left{/}'; };
  function tooltip(ctx, B, u) {
    if (B.inspect || B.list || (B.req && ((B.req.prompt && !B.req.prompt.pick) || B.req.entry))) return; // (a pick on the grid keeps the tooltip)
    var w = underCursor(B), lines = []; // (a darkmantle on a head the mouse is on, or the one the attack cued would strike)
    if (w && w !== B.active && !w.noTip) { // (noTip: the DM's elder mage on the lay floor -- his wheel's words sit where his card would, js/runes.js)
      lines.push((w.side === 'foe' ? '{r}' : '{c}') + w.name + '{/}  HP ' + w.hp + '/' + w.maxhp + '  AC ' + RU.ac(w) + conds(w));
      if (w.hang && w.hang.face && G.hanging(w)) { var clZ = G.map.gz(w.hang.foot[0], w.hang.foot[1]), clS = G.map.def.step, clUp = Math.round((w.hang.z - clZ) / clS * 5) / 2, clTop = Math.round((G.map.gz(w.hang.face[0], w.hang.face[1]) - w.hang.z) / clS * 5) / 2; lines.push('{y}on the face{/}: ' + clUp + ' ft up, ' + clTop + ' ft to the top'); } // (a clinger: the rope's line for a face -- 10-05, Griz: "ensure 5 foot")
      if (u && G.hostile(u, w) && !w.dead) {
        var d = G.dist(u, w), l = G.los(u, w), sp = B.tool === 'spell' && (B.spell.g.shape === 'attack' || B.spell.g.shape === 'rays');
        var e = RU.edges(u, w, sp ? { spell: true, ranged: true, range: [B.spell.g.range, B.spell.g.range] } : u.weapon);
        var dR = G.range(u, w), rngd = B.tool === 'spell' && B.spell && B.spell.g ? !D.magic.touchRange(B.spell.g) && (B.spell.g.range || 5) > 5 : !!(u.weapon && u.weapon.ranged);
        var bits = [(rngd ? dR : d) + ' ft' + (dR !== d ? ' {g}(' + (rngd ? d + ' by squares' : dR + ' true') + '){/}' : '') + (!sp ? UI.reachWord(B, u, w) : '')];
        if (!l.clear) bits.push('{o}no line{/}');
        else if (l.cover && d > 5) bits.push('{c}' + (l.cover >= 5 ? 'three-quarters cover (+5)' : 'half cover (+2)') + ': ' + l.why + '{/}'); // (+5: the shield wall's, 11-20)
        else if (D.traditions && D.traditions.ringCover(u, w)) bits.push('{c}half cover (+2): the ring of stones{/}'); // (the Drystone's, from melee too: 2027-01-02)
        if (e.adv.length) bits.push('{n}adv: ' + e.adv.join(', ') + '{/}');
        if (e.dis.length) bits.push('{o}dis: ' + e.dis.join(', ') + '{/}');
        if (e.pen) bits.push('{o}' + e.penWhy + ' ' + e.pen + '{/}');
        lines.push(bits.join('  '));
        // who sees whom (torchdark): what the hero can't see, and what can't see him
        var s1 = D.magic.seeWhy(B, u, w), s2 = D.magic.seeWhy(B, w, u), sb = [];
        if (!s1.ok) sb.push('{o}unseen by ' + u.name + ': ' + s1.why + '{/}'); else if (s1.dv) sb.push('{c}seen by darkvision{/}');
        if (!s2.ok) sb.push('{n}it cannot see ' + u.name + ': ' + s2.why + '{/}');
        if (sb.length) lines.push(sb.join('  '));
      } else if (u && w !== u && !w.dead) { // (a friend's distance too, and whether the spell aimed reaches: Griz, 10-08, "trying to target flying ally with haste and bottom right card does not report distance like when i target the goblin?")
        var gA = B.tool === 'spell' && B.spell && B.spell.g, rgA = gA && gA.shape === 'touch' ? 5 : gA && gA.range, dA = rgA && rgA > 5 ? G.range(u, w) : G.dist(u, w);
        lines.push(dA + ' ft' + (rgA ? (dA <= rgA ? '  {n}in range{/}' : '  {o}out of range: ' + (gA.shape === 'touch' ? 'touch' : rgA + ' ft') + '{/}') : ''));
        var bdT = (B.tool === 'move' || B.tool === 'menu') && bindOn(B, u, w); // (what binds the friend, in reach: the click strikes it -- bindOn, 12-05)
        if (bdT) lines.push('{r}' + bdT.name + '{/}  HP ' + bdT.hp + '/' + bdT.maxhp + '  AC ' + bdT.ac + '  {n}in reach{/}' + (u.turn && (u.turn.attacksLeft || u.turn.action) ? ': a click strikes it' : '  {o}no attack left{/}'));
      }
      if (G.aloft(w)) lines.push('{c}aloft{/}: ' + Math.round((w.fz - G.groundAt(w, w.x, w.y)) / G.map.def.step * 2.5) + ' ft up'); // (flight at a height, 10-08)
    } else if (u && B.tool === 'rope') { // (the Rope & Grapple's pick under the cursor: the throw and its DC -- 10-05, Griz: "go with +2 DC per 5 beyond 30")
      var rqT = D.Battle.ropeSq(B, u, B.cursor.x, B.cursor.y, null, B.ropeWith);
      lines.push(rqT && rqT.item ? (rqT.top ? '{y}it fastens itself here{/}: no roll' : '{y}its far end climbs up to here{/}: ' + rqT.ft + ' ft, no throw  {g}(60 ft of silk){/}') : rqT ? (rqT.top ? '{y}tie the rope off here{/}: no roll' : '{y}throw the grapple up{/}: ' + rqT.ft + ' ft, {n}DEX DC ' + rqT.dc + '{/}  {g}(10 to 30 ft, 2 more each 5 ft past; 50 ft of rope){/}') : '{g}no top of a face the rope reaches from here{/}');
    } else if (u && B.tool === 'item' && B.itemId === 'oil' && D.oil) { // (the flask aimed: at whom, or at the ground -- js/oil.js, 10-05)
      var owT = G.occupant(B.cursor.x, B.cursor.y), lit0 = D.oil.lit(u);
      if (owT && B.itemTargetOK(u, 'oil', owT)) lines.push('{y}throw it at ' + D.Battle.nm(owT) + '{/}: an improvised ranged attack, ' + (lit0 ? 'lit -- {o}5 fire{/} on a hit' : 'a hit coats it (the next fire, 5 more)') + '; a miss oils its square');
      else if (!owT && D.oil.squareOK(B, u, B.cursor.x, B.cursor.y)) lines.push('{y}oil this square{/}' + (lit0 || (D.oil.at(B, B.cursor.x, B.cursor.y) || {}).lit != null || (B.lights || []).some(function (l) { return l.flame && Math.round(l.x) === B.cursor.x && Math.round(l.y) === B.cursor.y; }) ? ': {o}it catches{/} -- 2 rounds, 5 fire to enter it or end a turn in it' : ': no roll; a torch or any fire on it lights it'));
    } else if (u && (B.tool === 'move' || B.tool === 'menu' || B.tool === 'attack')) {
      var k = B.cursor.x + ',' + B.cursor.y;
      if (fearSquares(B, u)[k]) lines.push('{p}scared to go there{/}'); // (a square the fear refuses -- 10-30, his "add 'scared to go there' or a briefer equivalent")
      // a way out under the cursor (one of the pale squares: battle.js exits): says so, and how (10-06, the grid's rules §2.15 -- "the inspect of an exit square says it is a way out")
      if (!(B.o.embed && B.o.embed.canRun === false) && (B.exits || []).some(function (q) { return q[0] === B.cursor.x && q[1] === B.cursor.y; })) lines.push('{y}a way out{/}: LEAVE THE FIGHT from here' + (B.fight && B.fight.oneLeavesAll ? ' {g}(the party goes too){/}' : ''));
      if (u.conds.prone && B.cursor.x === u.x && B.cursor.y === u.y) { var halfS = Math.floor(u.speed / 2); lines.push('{y}prone{/}: ' + (RU.canRise(u) && u.turn.move >= halfS ? '{n}click here to stand (half the speed: ' + halfS + ' ft of the move){/}' : '{o}' + (!RU.canRise(u) ? 'cannot stand' : 'no move left to stand: ' + halfS + ' ft needed') + '{/}')); } // (10-04 night)
      if (!B.passagesOpen && (B.passages || []).some(function (p) { return p.at[0] === B.cursor.x && p.at[1] === B.cursor.y; })) lines.push('{y}' + (B.passages.filter(function (p) { return p.at[0] === B.cursor.x && p.at[1] === B.cursor.y; })[0].name) + '{/}: shut'); // (the passages shut by default, 10-04 night)
      var pgT = D.Battle.passageAt(B, B.cursor.x, B.cursor.y); if (pgT) lines.push('{y}' + pgT.name + '{/}: ' + (pgT.inward ? 'GO IN -- through it and up the stair inside, out onto the roof' : 'COME OUT -- down the stair inside, out onto the street') + '  {g}(stand on it: the rest of the move, half the speed at least){/}'); // (a passage, 10-04 night)
      if (B.torchBarrel && B.cursor.x === B.torchBarrel[0] && B.cursor.y === B.torchBarrel[1]) lines.push('{y}the torch barrel{/}: a lit torch for anyone beside it with a hand for one -- {n}free (the turn\'s object), and there is always another{/} (TAKE A TORCH on the ring)'); // (10-05 night)
      if (B.ropeBucket && B.cursor.x === B.ropeBucket[0] && B.cursor.y === B.ropeBucket[1]) lines.push('{y}the rope bucket{/}: a Rope & Grapple for anyone beside it -- {n}free, one a turn, and there is always another{/} (TAKE A ROPE on the ring)'); // (10-04 night)
      var rpT = !B.ropePick && D.Battle.ropeAt(B, B.cursor.x, B.cursor.y); // (a rope's grapple under the cursor: what the click does -- 10-04 night)
      if (rpT) {
        var cutT = D.Battle.canCutRope(B, u, rpT), hgT = D.Battle.ropeHanger(B, rpT), tkT = D.Battle.canTakeRope(B, u, rpT);
        if (cutT) lines.push('{y}the rope{/}: the ' + B.shortName(cutT.foe) + ' hangs on it, ' + cutT.ft + ' ft up  ' + (cutT.ok ? '{n}click: strike the rope (AC 11, 2 HP) -- cut, it drops the ' + B.shortName(cutT.foe) + ' ' + cutT.ft + ' ft{/}' : '{o}' + cutT.why + '{/}'));
        else if (hgT) lines.push('{y}the rope{/}: ' + hgT.name + ' hangs on it');
        else lines.push('{y}the rope\'s grapple{/}  ' + (tkT.ok ? '{n}click: take it up into the pack (the action)' + (B.cursor.x === u.x && B.cursor.y === u.y ? ' -- TAKE THE ROPE on the ring' : '') + '{/}' : '{g}' + tkT.why + '{/}'));
      }
      var ltT = D.light.torchAt(B, B.cursor.x, B.cursor.y); // (a light on the floor under the cursor: what the click does, as the grapple's line -- 10-05, Griz: "torch listed on bottom right?")
      var gdT = D.Battle.groundLine && D.Battle.groundLine(B, u, B.cursor.x, B.cursor.y); if (gdT) lines.push(gdT); // (a thrown weapon on the floor: battle.js, 11-10)
      var olT = D.oil && D.oil.lineAt(B, B.cursor.x, B.cursor.y); if (olT) lines.push(olT); // (oil on the ground, or burning: js/oil.js, 10-05)
      if (ltT) { var tkL = D.light.canTake(B, u, ltT), occL = G.occupant(B.cursor.x, B.cursor.y), selfL = B.cursor.x === u.x && B.cursor.y === u.y; lines.push('{y}a ' + D.light.word(ltT) + ' on the floor, burning{/}  ' + (tkL.ok && (selfL || !occL) ? '{n}click: take it up (free: the hand on an object)' + (selfL ? ' -- TAKE UP on the ring' : '') + '{/}' : '{g}' + (tkL.ok ? 'someone stands on it' : tkL.why) + '{/}')); }
      if (B.ropePick) { var rg = B.ropePick, rgFt = (rg.z - G.map.gz(rg.rope.foot[0], rg.rope.foot[1])) / G.map.def.step * 2.5; lines.push('{y}the rope{/}: ' + (rg.ground ? 'down to the ground' : (rg.up ? 'climb to ' : 'let down to ') + rgFt + ' ft up it and hang there') + '  ' + (rg.ok ? '{n}' : '{o}') + (rg.spent ? rg.spent + ' ft to its ' + (rg.up ? 'foot' : 'top') + ', then ' : '') + rg.cost + ' ft of movement' + (rg.ok ? '' : ' -- ' + rg.why) + '{/}'); } // (a rung of a rope the mouse is on: ropeRung, 10-04 night)
      if (B.dark) { var lv = D.light.levelAt(B, B.cursor.x, B.cursor.y), ps = D.light.partySeesSq(B, B.cursor.x, B.cursor.y); lines.push('{g}' + D.light.name(lv) + ' here' + (lv === 0 ? (ps === 1 ? ' (one of yours sees it by darkvision)' : ' (no one of yours sees it)') : '') + '{/}'); }
      B.units.forEach(function (p) {
        var au = RU.auraOf(p);
        if (!au || Math.max(Math.abs(B.cursor.x - p.x), Math.abs(B.cursor.y - p.y)) > 2) return;
        lines.push('{y}' + p.name + '\'s aura{/}: allies here add +' + au.protect + ' to saving throws' + (au.devotion ? ' and can\'t be charmed' : ''));
      });
      (flankSpots(B, u)[k] || []).forEach(function (fe) { lines.push('{y}flanking{/} the ' + B.shortName(fe.foe) + ' with ' + fe.ally.name + ': advantage in melee, both'); });
      if (u.cls === 'rogue') {
        var hs = hideSpots(B, u);
        if (hs[k] === true) lines.push('{p}a place to try hiding{/}: outside every foe\'s watch, or where it cannot see you'); // (you, not her: Rascal hides too -- 10-07, Griz: "rascal getting girl pronouns for being a rogue?")
        else if (hs[k] === false) lines.push('{g}in plain sight of a foe here{/}');
      }
    }
    if (!lines.length) return;
    // (a line wider than the screen is wrapped, not cut off at the left: 10-06, Griz, "Hoverline cropping left side in pane" -- the way-out line, the rope bucket's)
    lines = lines.reduce(function (a, l) { return a.concat(D.textWidth(l) > D.W - 20 ? D.wrap(l, D.W - 20) : [l]); }, []);
    var ww = 0; lines.forEach(function (l) { ww = Math.max(ww, D.textWidth(l)); });
    var x = Math.max(2, D.W - ww - 12), y = BAR_Y - lines.length * 9 - 8;
    if (UI.style(B) === 'window' && B.req && B.req.turn) x = 6;
    ctx.fillStyle = 'rgba(10,8,16,.82)'; ctx.fillRect(x, y, ww + 8, lines.length * 9 + 4);
    lines.forEach(function (l, i) { D.text(ctx, l, x + 4, y + 2 + i * 9, R('bone', 1)); });
  }
  function conds(w, all) {
    var c = [];
    if (w.madeState === 'withered') c.push('{g}WITHERED{/}'); else if (w.madeState === 'charged') c.push('{p}CHARGED{/}'); // (a made thing's state: js/seep.js THE MADE THINGS' STATES, 11-14)
    if (w.under) c.push('{o}under the ground{/}'); // (a burrower: out of reach till it comes up, js/ai.js)
    else if (w.ethereal && !(w.conds.stoning && w.conds.stoning.done)) c.push('{p}ethereal{/}'); // (a hero turned to stone is out of the world too, but says stone below)
    if (w.conds.poisoned) c.push('{n}poisoned{/}');
    if (w.conds.antitoxin) c.push('{n}antitoxin{/}'); // (advantage on saves against poison: battle.js, 10-14)
    if (w.conds.sickened) c.push('{n}sickened{/}'); // (Eyebite's: a WIS save at each turn's end)
    if (w.conds.contagion) c.push('{n}diseased{/}'); // (Contagion: poisoned too, the save at each turn's end)
    if (w.conds.faerie) c.push('{p}faerie fire{/}');
    if (w.conds.hidden) c.push('{c}hidden{/}');
    if (w.conds.invisible) c.push('{c}invisible{/}');
    if (w.conds.blinded) c.push('{o}blinded{/}');
    if (w.conds.deafened) c.push('{o}deafened{/}'); // (Divine Word's)
    if (w.conds.dodge) c.push('{c}dodging{/}');
    if (w.ready) c.push('{c}readied: ' + String(w.ready.name).toLowerCase() + '{/}'); // (the Ready action, 10-02)
    if (w.conds.ablaze) c.push('{o}blade ablaze{/}');
    if (w.torch) c.push('{o}' + (w.torch.kind === 'lantern' ? (w.torch.hood ? D.light.word(w.torch) + ' in hand, hooded' : D.light.word(w.torch) + ' in hand') : 'torch in hand') + '{/}');
    if (w.conds.light) c.push('{y}light{/}');
    if (w.conds.daylight) c.push('{y}daylight{/}');
    var fl = D.light.flameOn && D.light.flameOn(w); if (fl) c.push(fl.lit ? '{o}continual flame{/}' : '{g}continual flame on the ' + fl.on + ', not in hand{/}'); // (named lit only while it shines: light.js L.flameOn)
    if (w.conds.darkvision) c.push('{c}darkvision{/}');
    if (w.conds.seeInvisible) c.push('{c}sees the invisible{/}');
    if (w.conds.truesight) c.push('{c}truesight{/}');
    if (w.conds.pwt) c.push('{c}veiled{/}');
    if (w.displacement) c.push(w.conds.displaceOff ? '{g}displacement (next turn){/}' : '{c}displaced{/}');
    if (w.conds.shield) c.push('{c}shield{/}');
    if (w.conds.shieldOfFaith) c.push('{c}faith +2{/}');
    if (w.conds.blessed) c.push('{y}blessed{/}');
    if (w.conds.stoneskin) c.push('{c}stoneskin{/}');
    if (w.conds.heroism) c.push('{y}heroism{/}');
    if (w.conds.divineFavor) c.push('{y}favor{/}');
    if (w.conds.sacred) c.push('{y}sacred +' + w.conds.sacred.atk + '{/}');
    if (w.conds.helped) c.push('{w}helped{/}');
    if (w.conds.grappled) c.push(w.conds.grappled.hook ? '{w}on a hook{/}' : '{w}grappled{/}'); // (a hero's grapple: its speed 0 -- 10-15) (a dragger's hook on its net: js/features.js THE HOOK'S HOLD, 11-26)
    if (w.grappling && D.battle && D.Battle.heldBy(D.battle, w)) c.push('{w}grappling{/}');
    if (w.conds.restrained && !(w.conds.stoning && w.conds.restrained.kind === 'stone')) c.push(w.conds.restrained.grapple ? '{w}held{/}' + (w.conds.restrained.tendril ? '{g} (tendril ' + w.conds.restrained.tendril.hp + '/' + w.conds.restrained.tendril.max + '){/}' : '') : '{w}webbed{/}'); // (Flesh to Stone's hold says stone, below; the roper's tendril and what is left of it, 10-02)
    if (w.conds.stunned) c.push('{p}stunned{/}');
    if (w.conds.prone) c.push('{o}prone{/}');
    if (w.swarm) c.push('{g}swarm{/}');
    if (w.conds.paralyzed) c.push('{p}held{/}');
    if (w.conds.asleep) c.push('{p}asleep{/}');
    // what the spells and the features lay on it (10-01, the found-not-fixed list: deafened, dancing and sickened were missing, and these with them): the ones a
    // player acts on -- a debuff to cure or work round, a buff to keep up or to spend -- debuffs first, then the buffs. The flags only a spell's own code reads
    // stay out: noReact, metalEdge, recoiling, commanded, blindedBy, lethargic, frenzy (raging says it), turned and feared (frightened says it), killer, banished
    // (ethereal says it), the one-turn marks (acid, frosted, glassHand), guidance and resistance (a d4 on one roll), dangerSense (every barbarian's)
    var q = w.conds;
    if (q.stoning) c.push(q.stoning.done || q.petrified ? '{o}stone{/}' : q.stoning.once ? '{o}turning to stone{/}' : '{o}turning to stone ' + q.stoning.bad + '/3{/}');
    if (q.exhaustion) c.push('{o}exhausted ' + q.exhaustion.n + '{/}'); // (js/rules.js RU.exhaust)
    if (q.fearScale) c.push('{p}' + RU.FEAR[q.fearScale.n] + '{/}'); else if (q.frightened) c.push('{p}frightened{/}'); // (the fear scale: shaken, frightened, panicked -- js/rules.js RU.FEAR)
    if (q.hypnotized) c.push('{p}entranced{/}'); else if (q.charmed) c.push('{p}charmed{/}');
    if (q.laughing) c.push('{p}laughing{/}');
    if (q.confused) c.push('{p}confused{/}');
    if (q.dancing) c.push('{p}dancing{/}');
    if (q.incapacitated && !(q.paralyzed || q.stunned || q.asleep || q.laughing || q.hypnotized)) c.push('{p}incapacitated{/}'); // (the rule looks.js draws its badge by)
    if (q.surprised) c.push('{o}surprised{/}');
    if (q.slowed) c.push('{o}slowed{/}');
    if (q.enfeebled) c.push('{o}enfeebled{/}');
    if (q.feeble) c.push('{o}feebleminded{/}');
    if (q.cursed || (q.disAt && q.disAt.why === 'cursed')) c.push('{o}cursed{/}');
    if (q.baned) c.push('{o}baned{/}');
    if (q.noHeal) c.push('{o}no healing{/}');
    if (q.mocked) c.push('{o}mocked{/}');
    if (q.disarmed) c.push('{o}disarmed{/}');
    if (q.heated) c.push('{o}heated metal{/}');
    if (q.marked) c.push('{o}marked{/}');
    if (q.branded) c.push('{o}branded{/}');
    if (q.owed) c.push('{o}owes ' + q.owed.name + '{/}'); // (MARK THE DEBT, the Oath of the Ledger's)
    if (q.guided) c.push('{y}lit up{/}');
    if (D.traditions) c = c.concat(D.traditions.words(q)); // (the Open Question's marks: js/traditions.js)
    if (q.reckless) c.push('{o}reckless{/}');
    if (q.raging) c.push('{r}raging{/}');
    if (q.inspired) c.push('{y}inspired' + (q.inspired.n > 1 ? ' x' + q.inspired.n : '') + '{/}');
    if (q.countercharm) c.push('{y}countercharm{/}');
    if (q.hasted) c.push('{y}hasted{/}');
    if (q.enlarged) c.push(q.enlarged.down ? '{o}reduced{/}' : '{y}enlarged{/}');
    if (q.blur) c.push('{c}blurred{/}');
    if (q.sanctuary) c.push('{c}sanctuary{/}');
    if (q.trueStrike) c.push('{c}true strike{/}');
    if (q.retreat) c.push('{c}quick feet{/}');
    if (q.longstrider) c.push('{c}longstrider{/}');
    if (q.barkskin) c.push('{c}barkskin{/}');
    if (q.pfeg) c.push('{c}evil-ward{/}');
    if (q.energyWard) c.push('{c}ward: ' + q.energyWard.type + '{/}');
    if (q.fireShield) c.push('{o}' + q.fireShield.type + ' shield{/}');
    if (q.holyAura) c.push('{y}holy aura{/}');
    if (q.beacon) c.push('{y}beacon{/}');
    if (q.foresight) c.push('{y}foresight{/}');
    if (q.deathWard) c.push('{y}death ward{/}');
    if (q.poisonWard) c.push('{c}poison ward{/}');
    if (q.freeMove) c.push('{c}free movement{/}');
    if (q.mindBlank) c.push('{c}mind blank{/}');
    if (q.wardingBond) c.push('{c}warding bond{/}');
    if (q.keeperWard) c.push('{c}keeper ward{/}');
    if (q.regenerating) c.push('{n}regenerating{/}');
    if (q.enhanced) c.push('{c}enhanced{/}');
    if (q.blink) c.push('{p}blinking{/}');
    if (q.branding) c.push('{y}branding smite{/}');
    if (q.vampiric) c.push('{p}vampiric touch{/}');
    if (q.flameBlade) c.push('{o}flame blade{/}');
    if (q.magicWeapon) c.push('{c}magic weapon{/}');
    if (q.shillelagh) c.push('{c}shillelagh{/}');
    if (q.storm) c.push('{c}storm{/}');
    if (q.mageArmor) c.push('{c}mage armor{/}');
    if (q.aid) c.push('{y}aid +' + q.aid + '{/}');
    // what a Globe of Invulnerability holds off it (10-01c): set aside while it stands inside, back when it steps out -- at the front of the row, so the trimming
    // below never hides it
    var sv = D.magic && D.magic.shelved ? D.magic.shelved(w) : null;
    if (sv) { var idle = conds({ conds: sv, hp: 1 }).replace(/\{[a-z]*\}|\{\/\}/g, '').trim(); c.unshift('{c}idle in the globe:{/} {g}' + (idle || Object.keys(sv).join(' ')) + '{/}'); }
    var tail = [];
    // a troll burned since its last turn does not knit at its next (battle.js hurt sets it, ai.js clears it at the troll's turn start: looks.js smoulder draws it); one covered in oil takes 5 more
    // from the next fire (js/oil.js) -- both in the kept end of the row, long as they are: the trimming below drops the short conditions before them (10-06, the troll's marks)
    if (w.regen > 0 && w.burned && w.hp > 0 && !w.dead) tail.push('{o}burned: no knitting next turn{/}');
    if (q.oiled) tail.push('{o}oiled: the next fire burns 5 more{/}');
    if (w.conc) tail.push('{y}conc: ' + w.conc.name + '{/}');
    if (w.hp <= 0 && !w.dead) tail.push('{r}down{/}');
    if (all) return c.concat(tail); // (the whole list, one word a thing: the menu's EFFECTS page, UI.condList -- 11-24)
    // one row on a 480-px screen: what will not fit gives way to a count (the concentration and the down are kept)
    var left = 0;
    while (c.length > 1 && D.textWidth(c.concat(tail).join(' ')) > 300) { c.pop(); left++; }
    if (left) c.push('{g}+' + left + '{/}');
    c = c.concat(tail);
    return c.length ? '  ' + c.join(' ') : '';
  }
  UI.condText = conds; // (the inspect's and the hover's words for a figure's state; the bench reads them)
  // the same words untrimmed, a list (11-24, the menu's EFFECTS on STATUS -- RULED, his "EFFECTS instead of ON HIM", on his "barley seems to be a light source - can we get 'spells
  // carried' on the menu-status display": read from conds as the inspect reads them, so the two agree; js/menu.js MN effects)
  UI.condList = function (w) { return w && w.conds ? conds(w, true) : []; };
  // THE CONDITION TINTS for a hero's portrait on the menu, as the grid lays them on the figure (11-24, the seat eyes-1124 -- his "still want the fight effect applied to the
  // portrait (i think its' purple if poisoned, light gray web-looking restrained) - quick visual notification without reading when the menu opens"): paralyzed or stunned violet
  // (the grid's own); POISONED a tint of its own, here and on the grid (drawFigure) -- the poison's green, a slow pulse (its bubbles are green and violet, FX.EL.poison, and the
  // violet is paralyzed's: the purple remembered is the paralysis a spider's poison lays at 0 HP); restrained bone, a web's with its web (UI.webbed, js/looks.js LK.web).
  // [colour, alpha] or null
  UI.condTint = function (u, t) {
    var c = (u && u.conds) || {};
    if (c.paralyzed || c.stunned) return [R('violet', 4), 0.35];
    if (c.poisoned) return [R('orc', 3), 0.3 + 0.06 * Math.sin((t || 0) / 11)];
    if (c.restrained) return [R('bone', 1), 0.3];
    return null;
  };
  UI.webbed = function (u) { var r = u && u.conds && u.conds.restrained; return !!r && !r.grapple && !(u.conds.stoning && r.kind === 'stone'); }; // (a web's hold: not a grip, not stone)

  // ------------------------------------------------------------------ the bottom bar: portrait, HP, BARM, the keys, END TURN
  function bar(ctx, B, hero) {
    var u = hero || B.active, st = UI.style(B);
    ctx.fillStyle = 'rgba(10,8,16,.9)'; ctx.fillRect(0, BAR_Y, D.W, D.H - BAR_Y);
    ctx.fillStyle = R('silver', 2); ctx.fillRect(0, BAR_Y, D.W, 1);
    if (!u || (B.one && B.one.shelf === 'creatures')) return; // (the one gallery's CREATURES shelf: a staged blow's striker is no one's turn -- its name showed through at the column's foot and "its turn" beside it, 11-13)
    ctx.fillStyle = R('stone', 1); ctx.fillRect(4, BAR_Y + 4, 36, 38);
    ctx.save(); ctx.beginPath(); ctx.rect(4, BAR_Y + 4, 36, 38); ctx.clip();
    var face = u.rider || u.sheet; // (a drider's portrait is its rider's face)
    D.spr.draw(ctx, face, 'idle', 0, B.t, 22, D.spr.portraitY(face, BAR_Y + 4, 38), { alpha: u.ethereal ? 0.3 : 1 }); // (the head in the box, whatever its height: sprites.js S.portraitY, 10-14; a sheet's `face` centred as before -- the Harbinger's legs filled it, 10-08)
    ctx.restore();
    ctx.strokeStyle = u.side === 'foe' ? R('red', 3) : R('gold', 3); ctx.strokeRect(4.5, BAR_Y + 4.5, 35, 37);
    var cl = u.side === 'foe' ? 'foe' : u.cls ? (D.clsLabel(u.cls) + ' ' + u.lvl) : u.familiar ? 'familiar' : 'ally', clx = 44 + D.textWidth(u.name) + 6; // (a familiar has no class: it read "null 0", 10-02)
    D.text(ctx, u.name, 44, BAR_Y + 4, u.side === 'foe' ? R('red', 4) : R('gold', 4));
    D.text(ctx, cl, clx, BAR_Y + 4, R('accent', 2));
    ctx.fillStyle = R('stone', 1); ctx.fillRect(44, BAR_Y + 15, 100, 4);
    ctx.fillStyle = u.side === 'foe' ? R('red', 3) : R('moss', 2); ctx.fillRect(44, BAR_Y + 15, Math.round(100 * Math.max(0, u.hp) / u.maxhp), 4);
    D.text(ctx, 'HP ' + u.hp + '/' + u.maxhp + (u.temp ? ' +' + u.temp : '') + '   AC ' + RU.ac(u), 44, BAR_Y + 21, R('bone', 1));
    ctx.save(); ctx.beginPath(); ctx.rect(44, BAR_Y + 29, BX - 48, 12); ctx.clip(); // a long line of conditions stops short of the keys
    D.text(ctx, conds(u).trim() || slotLine(u, BX - 48), 44, BAR_Y + 31, R('accent', 2)); // (the slots as "L1 0/3", left of most: UI.slotLine)
    ctx.restore();
    if (!hero) { D.text(ctx, u.under ? 'under the ground...' : u.ethereal ? 'moving unseen...' : 'its turn', BX, BAR_Y + 16, R('accent', 2)); return; }
    var T = u.turn, px = clx + D.textWidth(cl) + 6;
    // BARM: bonus, action, reaction, move (the feet left) -- lit while there's one to spend (Griz, 09-27: "BARM #" after the class)
    [['B', T.bonus > 0, R('glow', 2)], ['A', T.action > 0 || T.attacksLeft > 0 || T.hasteAction > 0, R('gold', 3)], ['R', u.reaction > 0, R('violet', 4)], ['M ' + T.move, T.move > 0, R('glow', 1)]]
      .forEach(function (p) { px += pip(ctx, px, BAR_Y + 2, p[0], p[1], p[2]) + 2; });
    // END TURN in the bottom-right corner
    var eb = { x: BX + 3 * BP, y: BAR_Y + 30, w: BP - 2, h: 11, end: true };
    B.buttons.push(eb);
    ctx.fillStyle = B.hoverBtn === B.buttons.length - 1 ? R('stone', 3) : R('stone', 1); ctx.fillRect(eb.x, eb.y, eb.w, eb.h);
    ctx.strokeStyle = R('silver', 3); ctx.strokeRect(eb.x + 0.5, eb.y + 0.5, eb.w - 1, eb.h - 1);
    D.text(ctx, 'END TURN', eb.x + eb.w / 2, eb.y + 2, R('bone', 1), 'center');
    var spellRing = B.list && B.list.kind === 'spells';
    D.hint(ctx, st === 'window' ? (B.tool === 'menu' ? 'up/down, E: choose   X: menu' : 'E: here   X: back to the commands') : spellRing ? 'left/right turns the ring, up/down the slot, E: choose' : B.tool === 'menu' || B.list ? 'left/right turns the ring, E: choose   X: close' : B.tool === 'move' ? (UI.climber(B) && B.req && B.req.turn && UI.climbPick(B, B.req.turn, B.req.turn.x, B.req.turn.y) != null ? 'E on yourself: climb to the height picked   X or Q: the ring' : 'X, Q or E on yourself: the ring   M: menu') : 'E: here   X: back', BX, BAR_Y + 6, R('accent', 2));
    D.hint(ctx, UI.flyer(B) || UI.aimer(B) || UI.climber(B) ? 'C recentre  M menu  wheel zoom  Shift+wheel height' : 'C recentre  M menu  wheel or -/= zoom', BX, BAR_Y + 18, R('stone', 5)); // (a flier's move out: its height's keys -- flight at a height, 10-08)
  }
  function pip(ctx, x, y, label, lit, col) { // a small lit box round a letter; gives back its width
    var w = D.textWidth(label) + 3;
    ctx.fillStyle = lit ? col : R('stone', 1); ctx.fillRect(x, y, w, 10);
    if (lit) window.DS.text(ctx, label, x + 2, y + 2, R('outline', 0)); // dark on a lit box: no drop shadow, it smears
    else D.text(ctx, label, x + 2, y + 2, R('stone', 4));
    return w;
  }
  function costTag(c) { return c === 'A' ? '{y}A{/}' : c === 'B' ? '{c}B{/}' : c === 'M' ? '{c}M{/}' : ''; }
  // (a row with no count says nothing: READY's picks in the WINDOW list read "xundefined" -- 10-08, Griz: "saying nothing is better than undefined")
  // a caster's slots in words (11-05, the journal seat, on the desk's word -- Griz, his second playthrough at Web Gulch: "lymen's bottom left was showing 1:0 slots but spells
  // weren't an option... / he shows 0/3 here, is the 1:0 a cantrip indicator and he doesn't have those?"): each level's left of its most, "slots L1 0/3 L2 1/2", as the M menu's
  // "0/3"; where that runs past `room` (a high caster on the bar), the levels once and the counts after them, "L1-5 4/4 3/3 3/3 3/3 1/1". A level with none at all is left out
  function slotLine(u, room) {
    var lv = []; (u.slots || []).forEach(function (n, i) { var mx = u.slotsMax && u.slotsMax[i]; if (n > 0 || mx > 0) lv.push({ l: i + 1, t: n + (mx != null ? '/' + mx : '') }); });
    if (!lv.length) return '';
    var full = 'slots ' + lv.map(function (x) { return 'L' + x.l + ' ' + x.t; }).join(' ');
    if (room == null || D.textWidth(full) <= room) return full;
    var run = lv.every(function (x, k) { return x.l === lv[0].l + k; });
    return run && lv.length > 1 ? 'L' + lv[0].l + '-' + lv[lv.length - 1].l + ' ' + lv.map(function (x) { return x.t; }).join(' ') : lv.map(function (x) { return 'L' + x.l + ' ' + x.t; }).join(' ');
  }
  UI.slotLine = slotLine; // (dev/bench16.js mode=journal1105)
  function slotText(e) { return e.kind === 'spell' ? (e.level ? 'L' + e.slot + (e.levels.length > 1 ? ' <>' : '') : 'cantrip') : e.n != null ? 'x' + e.n : ''; }

  // a list (spells, items) as a popup: the BAR style's, and the WINDOW style's second window
  function listPopup(ctx, B, u, x, yBottom, w, win) {
    var L = B.list, rows = L.items, vis = Math.min(rows.length, 10), start = D.clamp(L.sel - 5, 0, Math.max(0, rows.length - vis));
    // (READY's WHEN?, 11-13: its long words run past one line -- wrapped, the box as tall as the longest needs so it does not jump as the hand moves)
    var whenL = L.kind === 'when' ? rows.map(function (r) { return D.wrap(r.note || '', w - 12).slice(0, 3); }) : null, extra = whenL ? (Math.max.apply(null, whenL.map(function (l) { return l.length; })) - 1) * 9 : 0;
    var h = vis * 11 + 26 + extra, y = yBottom - h;   // the rows, then the summary line clear of the last one
    win ? winBox(ctx, x, y, w, h) : box(ctx, x, y, w, h, R('glow', 1));
    B.uiRects.push({ x: x, y: y, w: w, h: h });
    var spT = L.kind === 'spells' ? L.title || 'SPELLS' : ''; // (its slots as the bar says them: UI.slotLine, in the room the title leaves)
    D.text(ctx, L.kind === 'spells' ? spT + (u.slots && u.slots.length ? '   ' + slotLine(u, w - 12 - D.textWidth(spT + '   ')) : '') : L.kind === 'items' ? 'ITEMS (an action)' : (L.title || ''), x + 6, y + 4, R('gold', 4));
    for (var k = 0; k < vis; k++) {
      var i = start + k, e = rows[i], r = { x: x + 3, y: y + 14 + k * 11, w: w - 6, h: 11, list: i };
      B.buttons.push(r);
      if (i === L.sel) { ctx.fillStyle = win ? R('blue', 2) : R('stone', 3); ctx.fillRect(r.x, r.y, r.w, r.h); if (win) hand(ctx, r.x - 10, r.y + 1); }
      D.text(ctx, (k + 1) + ' ' + e.name, r.x + 3, r.y + 2, e.ok ? R('bone', 2) : R('stone', 4));
      D.text(ctx, e.kind === 'cmd' ? costTag(e.cost) : slotText(e) + (e.g ? '  ' + costTag(e.g.time) : ''), r.x + r.w - 3, r.y + 2, e.ok ? R('silver', 5) : R('stone', 4), 'right');
    }
    var cur = rows[L.sel];
    var sy = y + h - 10 - extra;
    if (whenL && cur) { whenL[L.sel].forEach(function (l, k) { D.text(ctx, '{g}' + l + '{/}', x + 6, sy + k * 9, R('accent', 2)); }); return; }
    if (cur && !cur.ok && cur.why) D.text(ctx, '{g}' + cur.why + '{/}', x + 6, sy, R('accent', 2));
    else if (cur && cur.sp) D.text(ctx, '{g}' + D.typeText(D.magic.summary(cur, u)) + '{/}', x + 6, sy, R('accent', 2));
    else if (cur && cur.note) D.text(ctx, '{g}' + D.typeText(cur.note, true) + '{/}', x + 6, sy, R('accent', 2));
    else if (cur && cur.use) D.text(ctx, '{g}' + ({ heal: cur.use.dice + ' healing, touch', revive: 'a fallen ally beside you, up on 1 HP', antitoxin: 'advantage on saves vs poison, touch', cure: 'ends poison, touch', damage: 'thrown, 20 ft: DEX DC ' + (cur.use.dc || 10) + ' or ' + cur.use.dice + ' fire', light: D.light.blurb(cur.id) }[cur.use.effect] || '') + '{/}', x + 6, sy, R('accent', 2));
  }

  // ------------------------------------------------------------------ WINDOW: Chrono Trigger's command window, a pointing hand
  function winBox(ctx, x, y, w, h) {
    var g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, R('blue', 2)); g.addColorStop(1, R('blue', 0));
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = R('silver', 6); ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.strokeStyle = R('silver', 3); ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
  }
  function hand(ctx, x, y) { // a little pointing glove
    var m = ['..oooo....', '.owwwwoooo', 'owwwwwwwwo', 'owwwwoooo.', '.owwwo....', '..ooo.....'];
    for (var r = 0; r < m.length; r++) for (var q = 0; q < m[r].length; q++) { var ch = m[r][q]; if (ch === '.') continue; ctx.fillStyle = ch === 'o' ? R('outline', 0) : R('bone', 2); ctx.fillRect(x + q, y + r + 1, 1, 1); }
  }
  function cmdWindow(ctx, B, u) {
    var cmds = UI.cmds(B, u), w = 104, h = cmds.length * 11 + 8, x = D.W - w - 4, y = BAR_Y - h - 4, focus = B.tool === 'menu' && !B.list;
    winBox(ctx, x, y, w, h);
    B.uiRects.push({ x: x, y: y, w: w, h: h });
    ctx.globalAlpha = focus || B.list ? 1 : 0.75;
    cmds.forEach(function (c, i) {
      var r = { x: x + 12, y: y + 4 + i * 11, w: w - 16, h: 11, cmd: c, idx: i };
      B.buttons.push(r);
      var on = (c.tool && B.tool === c.tool && c.tool !== 'move') || (c.sub && B.list && B.list.kind === c.sub);
      D.text(ctx, c.label, r.x + 2, r.y + 2, on ? R('gold', 4) : c.ok && !c.toggleOnly ? R('bone', 2) : c.ok ? R('silver', 5) : R('silver', 3)); // (toggleOnly: a tab with only a free toggle to flip, between lit and spent -- chanFree, 11-26)
      D.text(ctx, costTag(c.cost), r.x + r.w - 2, r.y + 2, R('bone', 1), 'right');
      if (i === B.cmdSel && (focus || on)) hand(ctx, x + 1, r.y + 1);
    });
    ctx.globalAlpha = 1;
    if (B.list) { var lw = B.list.kind === 'when' ? 300 : 202; listPopup(ctx, B, u, x - lw - 4, y + h, lw, true); } // (WHEN?'s list wider, for its words: 11-13)
  }

  // ------------------------------------------------------------------ RING: Secret of Mana's ring of icons round the hero
  function castButton(ctx, B) {
    var S = B.spell, label = 'CAST ' + S.name.toUpperCase() + ': ' + B.picks.map(function (p) { return p.name; }).join(', ') + '  (E)', w = D.textWidth(label) + 14, r = { x: Math.round((D.W - w) / 2), y: BAR_Y - 20, w: w, h: 14, cast: true };
    B.buttons.push(r); B.uiRects.push(r);
    var hov = B.buttons[B.hoverBtn] === r || hit(r);
    ctx.fillStyle = hov ? R('gold', 2) : R('gold', 1); ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = R('gold', 4); ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
    D.text(ctx, label, r.x + 7, r.y + 3, R('gold', 4));
  }
  function cmdRing(ctx, B, u) {
    if (B.tool !== 'menu' && !B.list) return;
    var cmds = B.list ? B.list.items : UI.cmds(B, u), n = cmds.length, sel = B.list ? B.list.sel : B.cmdSel;
    if (!n) return;
    if (!(sel >= 0 && sel < n)) { sel = 0; if (B.list) B.list.sel = 0; else B.cmdSel = 0; } // (a cursor from a longer ring: MENU STYLE switched mid-turn, RING to RING2 -- 10-17, his "i tried to switch ring2 type to see if warlock had bonus actions left", the fight broke)
    // wider than it was (Griz, 09-27), and round the hero's middle at any zoom
    var p = UI.unitPos(B, u), cx = p.x, cy = Math.round(p.y - 26 * D.iso.zoom), rx = Math.max(52, n * 7), ry = Math.max(28, n * 3.5);
    // turn the ring smoothly toward the chosen icon (the chosen one sits at the front, at the bottom);
    // each ring keeps its own turn, so X from a level's spells comes back to the levels as they were
    var spells = B.list && B.list.kind === 'spells', target = -sel * (Math.PI * 2 / n), key = !B.list ? 'ringA' : spells ? 'ringC' : 'ringB';
    if (B[key] == null) B[key] = target;
    var dA = target - B[key]; while (dA > Math.PI) dA -= Math.PI * 2; while (dA < -Math.PI) dA += Math.PI * 2;
    if (!B.ringStill) B[key] += dA * 0.35; // (still while the mouse picks: it points where the icon is -- Griz, 09-27)
    // (ring2: the ACTIONS ring washed the action's yellow, the BONUSES ring the bonus action's blue -- 10-08, Griz: "colored the ring yellow and light blue when you click on them")
    var r2 = B.list && B.list.ring2;
    ctx.fillStyle = r2 === 'A' ? 'rgba(92,66,10,.55)' : r2 === 'B' ? 'rgba(12,52,100,.55)' : 'rgba(10,8,16,.35)'; ctx.beginPath(); ctx.ellipse(cx, cy, rx + 10, ry + 10, 0, 0, 7); ctx.fill();
    if (r2) { ctx.save(); ctx.globalAlpha = 0.75; ctx.lineWidth = 1.5; ctx.strokeStyle = r2 === 'A' ? R('gold', 3) : R('glow', 1); ctx.beginPath(); ctx.ellipse(cx, cy, rx + 10, ry + 10, 0, 0, 7); ctx.stroke(); ctx.restore(); }
    var order = cmds.map(function (c, i) { var a = Math.PI / 2 + B[key] + i * Math.PI * 2 / n; return { c: c, i: i, x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, z: Math.sin(a) }; });
    order.sort(function (a, b) { return a.z - b.z; });
    order.forEach(function (o) {
      var front = o.i === sel, s = front ? 2 : 1, ic = D.iconFor(o.c), bx = Math.round(o.x - 6 * s), by = Math.round(o.y - 6 * s);
      var r = { x: bx - 2, y: by - 2, w: 12 * s + 4, h: 12 * s + 4, cmd: B.list ? null : o.c, idx: o.i, list: B.list ? o.i : null };
      B.buttons.push(r); B.uiRects.push(r);
      ctx.fillStyle = front ? R('gold', 1) : r2 === 'A' ? R('gold', 0) : r2 === 'B' ? R('blue', 1) : R('stone', 1); ctx.fillRect(bx - 2, by - 2, 12 * s + 4, 12 * s + 4);
      var tgl = !!o.c.toggleOnly; if (tgl && ctx.setLineDash) ctx.setLineDash([2, 2]); // (a tab with only a free toggle to flip: a dashed rim, its icon at part strength -- chanFree, 11-26)
      ctx.strokeStyle = front ? R('gold', 4) : o.c.ok ? R('silver', 3) : R('stone', 3); ctx.strokeRect(bx - 1.5, by - 1.5, 12 * s + 3, 12 * s + 3);
      if (tgl && ctx.setLineDash) ctx.setLineDash([]);
      ctx.globalAlpha = !o.c.ok ? 0.4 : tgl ? 0.65 : 1; ctx.drawImage(ic, bx, by, 12 * s, 12 * s); ctx.globalAlpha = 1;
      if (o.c.ammo != null) { var amT = '[' + o.c.ammo + ']', amX = Math.round(bx + 12 * s + 3), amY = Math.round(by + 6 * s - 4); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(amX - 1, amY - 1, D.textWidth(amT) + 2, 9); D.text(ctx, amT, amX, amY, o.c.ammo <= 1 ? R('red', 3) : R('bone', 2)); } // (the quiver's count beside the bow's ATTACK, the last one in red -- battle.js commands, 12-02 evening)
      if (o.c.kind === 'level') D.text(ctx, o.c.level ? String(o.c.level) : 'C', bx + 6 * s, by + 3 * s, R('outline', 0), 'center');
      // a level's stars share colours by element, so the ones behind wear their initials (Shield of Faith: SF);
      // the one at the front is named in full below the ring
      if (o.c.kind === 'spell' && !front) D.text(ctx, initials(o.c.name), bx + 6, by + 6, o.c.ok ? R('bone', 2) : R('stone', 4), 'center');
    });
    if (B.list && B.list.title) { var tt = B.list.title, tw2 = D.textWidth(tt) + 10; box(ctx, Math.round(cx - tw2 / 2), Math.round(cy - ry - 30), tw2, 12, R('glow', 1)); D.text(ctx, tt, cx, Math.round(cy - ry - 28), R('gold', 4), 'center'); }
    if (B.list && B.list.kind === 'prompt') promptAsk(ctx, B, B.list, cx, Math.round(cy - ry - 30)); // (a prompt on the ring: its question and keys over the title -- THE POPUP RULE)
    var cur = cmds[sel], label = (cur.label || cur.name) + (cur.kind === 'item' ? '  ' + slotText(cur) : cur.kind === 'spell' && cur.level ? '  L' + cur.slot + (cur.levels.length > 1 ? ' ^v' : '') : '') + (cur.cost ? '  ' + costTag(cur.cost) : cur.g ? '  ' + costTag(cur.g.time) : '');
    var lw = D.textWidth(label) + 10, ly = cy + ry + 16;
    box(ctx, Math.round(cx - lw / 2), ly, lw, 12, R('gold', 3));
    D.text(ctx, label, cx, ly + 2, cur.ok ? R('bone', 2) : R('stone', 4), 'center');
    var sub = !cur.ok && cur.why ? cur.why : cur.kind === 'spell' ? D.typeText(D.magic.summary(cur, u)) : D.typeText(cur.note || '', true); // (the creature types as their glyphs)
    // its words under it, wrapped (10-01, Griz: "Spell descriptions need a second line on wheel-button mouseover, see haste Lvl 3"): up to
    // three lines 300 px wide, the box as wide as the longest
    if (sub) {
      var sl = D.wrap(sub, 300).slice(0, 3), ww = Math.max.apply(null, sl.map(function (s) { return D.textWidth(s); })) + 8, sh = sl.length * 10 + 1;
      var sy = ly + 13 + sh > BAR_Y - 2 ? ly - sh - 1 : ly + 13; // (a ring low on the screen: the words above its label, clear of the bar)
      box(ctx, Math.round(cx - ww / 2), sy, ww, sh, R('stone', 3));
      sl.forEach(function (s, k) { D.text(ctx, '{g}' + s + '{/}', cx, sy + 2 + k * 10, R('accent', 2), 'center'); });
    }
  }
  function initials(name) { var w = name.split(' ').filter(function (x) { return !/^(of|the)$/i.test(x); }); return w.length > 1 ? w.map(function (x) { return x[0]; }).join('').slice(0, 2) : name.slice(0, 2); }

  // ------------------------------------------------------------------ prompts, the entry card, inspect, the menu
  function box(ctx, x, y, w, h, edge) {
    ctx.fillStyle = 'rgba(10,8,16,.94)'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = edge || R('gold', 3); ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }
  function prompt(ctx, B, p) {
    if (p.pick) { // a pick on the grid: its title, its line, and what's under the cursor -- no buttons (pickInput)
      var pl = p.lines || [], on = pickAt(B, p), pw = 300, ph = 22 + pl.length * 9 + 12, px = (D.W - pw) / 2, py = BAR_Y - ph - 4;
      D.win8(ctx, px, py, pw, ph);
      D.text(ctx, p.title, px + 8, py + 6, D.WIN8.gold);
      pl.forEach(function (l, k) { D.text(ctx, l, px + 8, py + 18 + k * 9, D.WIN8.text); });
      var lab = on ? p.opts[p.pick.indexOf(on)].label : null;
      var nop = noOf(p), nol = nop >= 0 && p.squares ? p.opts[nop].label.toLowerCase() : 'not now'; // (a pick of squares says its own NO: Rootdrag's NOWHERE)
      D.text(ctx, D.keys(lab ? 'E: ' + lab + '   X/right-click: ' + nol : 'a gold square: E or a click   X/right-click: ' + nol), px + 8, py + ph - 11, lab ? R('gold', 3) : R('accent', 2));
      B.promptRects = [];
      return;
    }
    if (ringPrompt(B, p) && B.list && B.list.prompt === p) { B.promptRects = []; cmdRing(ctx, B, p.who); return; } // (a choice on your own turn: on the ring, no popup -- THE POPUP RULE, ringPrompt)
    // in the 8-bit game's window, as the menus are (10-01, Griz: "Can you blue the dash confirmation call and still use that number choice
    // method (that's handy to click on) - check how long the rogues boxes get though"): the numbered buttons kept, the box as wide as its
    // words and buttons need (a rogue's CUNNING DASH, DASH and NOT THAT FAR ran past its edge), a second row of buttons when one won't fit
    var W8 = D.WIN8, lines = p.lines || [], maxW = D.W - 16;
    var bws = p.opts.map(function (o, i) { return D.textWidth((i + 1) + ' ' + o.label) + 10; });
    var need = Math.max(D.textWidth(p.title), Math.max.apply(null, lines.map(function (l) { return D.textWidth(l); }).concat([0])), bws.reduce(function (s, b) { return s + b + 6; }, -6)) + 18;
    var w = Math.min(maxW, Math.max(300, need)), inner = w - 16, rows = [[]], rx = 0;
    bws.forEach(function (bw, i) { if (rx && rx + bw > inner) { rows.push([]); rx = 0; } rows[rows.length - 1].push(i); rx += bw + 6; });
    var so = p.opts[B.sel], footW = optOff(so) && so.why && lines.indexOf(so.why) < 0 ? D.wrap(String(so.why), inner) : []; // (the selected greyed option's why, unless the lines say it already)
    var h = 26 + lines.length * 9 + rows.length * 15 + 1 + footW.length * 9, x = Math.round((D.W - w) / 2), y = BAR_Y - h - 4;
    D.win8(ctx, x, y, w, h);
    D.text(ctx, p.title, x + 8, y + 6, W8.gold);
    lines.forEach(function (l, k) { D.text(ctx, l, x + 8, y + 18 + k * 9, W8.text); });
    B.promptRects = [];
    rows.forEach(function (row, ri) {
      var bx = x + 8, by = y + 22 + lines.length * 9 + ri * 15;
      row.forEach(function (i) {
        var o = p.opts[i], bw = bws[i], r = { x: bx, y: by, w: bw, h: 12 }, off = optOff(o);
        B.promptRects[i] = r;
        ctx.fillStyle = i === B.sel && !off ? W8.sel : '#0a0c24'; ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeStyle = i === B.sel ? W8.gold : W8.mid; ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
        D.text(ctx, (i + 1) + ' ' + o.label, r.x + 5, r.y + 2, off ? '#6c6c84' : i === B.sel ? W8.gold : W8.text); // (greyed: the counter's grey, js/counter.js)
        bx += bw + 6;
      });
    });
    footW.forEach(function (l, k) { D.text(ctx, l, x + 8, y + h - 10 - (footW.length - 1 - k) * 9, '#9a9ab4'); });
  }
  // THE VICTORY PANEL (11-05, Griz, the Warrens: "still would prefer end of fight reward text as a popup in the middle rather than an additional line at the top"; on the lean,
  // "4&5 yes"): a fight's pay -- the XP, the coin, the harvest -- in a window of the prompt's own (D.win8) in the middle of the fight's screen (the 10-29 ruling stands: victory on
  // the fight's screen), closed with E, a click or X; the fight's last card at the top says only how it ended. A request of its own, { victory: { title, lines } }: js/battle.js
  // finish, and the floor's own fights' gather (js/roam.js R.after). The benches pass it as a beat
  function victoryWrap(lines, w) {
    var out = [];
    [].concat(lines).forEach(function (l) { var words = String(l).split(' '), cur = ''; words.forEach(function (wd) { var t = cur ? cur + ' ' + wd : wd; if (cur && D.textWidth(t) > w) { out.push(cur); cur = wd; } else cur = t; }); if (cur) out.push(cur); });
    return out;
  }
  UI.victoryLayout = function (v) {
    var lines = v.lines || [], wide = Math.max.apply(null, lines.map(function (l) { return D.textWidth(l); }).concat([0])) + 24;
    var w = Math.max(240, Math.min(D.W - 40, wide)), ls = victoryWrap(lines, w - 24).slice(0, 14), h = 44 + ls.length * 10 + 14;
    var x = Math.round((D.W - w) / 2), y = Math.max(18, Math.round((BAR_Y - h) / 2));
    return { x: x, y: y, w: w, h: h, lines: ls };
  };
  function victory(ctx, B, v) {
    var W8 = D.WIN8, Lv = UI.victoryLayout(v);
    D.win8(ctx, Lv.x, Lv.y, Lv.w, Lv.h);
    ctx.save(); ctx.translate(D.W / 2, Lv.y + 8); ctx.scale(2, 2); D.text(ctx, v.title || 'VICTORY', 0, 0, W8.gold, 'center'); ctx.restore();
    Lv.lines.forEach(function (l, k) { D.text(ctx, l, Lv.x + 12, Lv.y + 34 + k * 10, W8.text); });
    D.text(ctx, D.keys('{g}E to close{/}'), D.W / 2, Lv.y + Lv.h - 13, R('accent', 2), 'center');
  }
  function victoryInput(B) {
    if (I.pressed('a') || I.pressed('b') || I.mouse.click || I.mouse.rclick) { D.sfx('confirm'); B.answer(); }
  }
  UI.victory = victory;
  function entry(ctx, B) {
    ctx.fillStyle = 'rgba(10,8,16,.7)'; ctx.fillRect(0, 0, D.W, D.H);
    var from = B.from, names = B.units.filter(function (u) { return u.side === 'party'; }).map(function (u) { return u.name; });
    var ago = from.when ? Math.max(1, Math.round((Date.now() - from.when) / 60000)) : 0;
    var F = B.fight;
    ctx.save(); ctx.translate(D.W / 2, 92); ctx.scale(2, 2); D.text(ctx, (F.name || B.map.def.name).toUpperCase(), 0, 0, R('gold', 4), 'center'); ctx.restore();
    D.text(ctx, F.sub || B.map.def.sub, D.W / 2, 116, R('silver', 5), 'center');
    // (a story fight called from a floor whose party is still behind a door: the words alone, wrapped -- js/skycall.js, 12-23; the line under it reads who is on the field, and nobody is)
    if (B.storyCard) { B.storyCard.forEach(function (l, k) { D.text(ctx, l, D.W / 2, 136 + k * 11, R('accent', 2), 'center'); }); if ((B.t >> 5) & 1) D.hint(ctx, 'E to begin', D.W / 2, 194, R('glow', 2), 'center'); return; }
    if (from.from === 'the ladder') D.text(ctx, names.join(', ') + ' at level ' + F.level + ': the ladder.', D.W / 2, 136, R('bone', 1), 'center');
    else if (B.o.embed) D.text(ctx, names.join(', ') + (B.reserve.length ? ', alone in the yard. The others are on their way out of the inn.' : '.'), D.W / 2, 136, R('bone', 1), 'center');
    else D.text(ctx, names.join(', ') + ' come in from ' + (from.from === 'the fixture' ? (B.o.fixture ? 'the fixture' : 'the fixture (no first game\'s save found)') : from.from + (ago ? ', saved ' + (ago < 120 ? ago + ' min' : Math.round(ago / 60) + ' h') + ' ago' : '')) + '.', D.W / 2, 136, R('bone', 1), 'center');
    var lv = B.units.filter(function (u) { return u.side === 'party'; }).map(function (u) { return u.lvl; });
    D.text(ctx, 'Level ' + (Math.min.apply(null, lv) === Math.max.apply(null, lv) ? lv[0] : Math.min.apply(null, lv) + '-' + Math.max.apply(null, lv)) + '.  ' + (B.intro || ''), D.W / 2, 150, R('accent', 2), 'center');
    if (B.canSwap) D.text(ctx, B.o.fixture ? '2: walk in from the first game\'s save instead' : '2: walk in as the fixture instead (the four at level 9; the fight is built for them)', D.W / 2, 164, R('silver', 5), 'center');
    D.hint(ctx, 'menu: ' + UI.style(B).toUpperCase() + (UI.style(B) !== 'window' ? ' (M or Tab, then MENU)' : ' (M or X/Esc, then MENU)'), D.W / 2, 194, R('stone', 5), 'center');
    if (B.dark) D.text(ctx, 'DARK GROUND: the four see by their lights and darkvision. You see it all: what they cannot is grey.', D.W / 2, 208, R('fire', 1), 'center');
    if ((B.t >> 5) & 1) D.hint(ctx, 'E to begin', D.W / 2, 180, R('glow', 2), 'center');
  }
  function inspect(ctx, u, at) {
    var ty = UI.typeOf(u);
    // A THING ON SOMEONE'S SQUARE (12-05, his card of the ettercap's web, Fire Bolt aimed: "undefined reading of join - fight broke"): the webbing, a net or a roper's
    // tendril (js/battle.js Battle.webStub, tendrilStub) is no creature -- the stub's `web` is a flag, not the Web attack the creature's lines read -- so its own lines
    if (u.tendril) return inspectPanel(ctx, u, ty, thingLines(u), at);
    var lines = ['{' + (u.side === 'foe' ? 'r' : 'c') + '}' + u.name + '{/}' + (u.cls ? '  ' + D.clsLabel(u.cls) + ' ' + u.lvl : '') + '  {g}' + ty + '{/}', 'HP ' + u.hp + '/' + u.maxhp + '  AC ' + RU.ac(u) + '  speed ' + u.speed + ' ft' + (u.size > 1 ? '  Large' : '')];
    var own = u.kind === 'keeper' && D.keeper && D.keeper.inspectLines ? D.keeper.inspectLines(D.battle, u) : null; // (the Keeper's own lines in place of its Slam's and its water's: js/keeper.js, 10-03)
    if (own) own.forEach(function (l) { lines.push(l); });
    else if (u.weapon) lines.push(u.weapon.name + ' ' + RU.sign(u.weapon.atk) + ', ' + u.weapon.dice + RU.sign(u.weapon.mod) + ' ' + u.weapon.type + (u.attacks > 1 ? ', x' + u.attacks : '') + UI.handsNote(u));
    if (u.attacks && !u.weapon) Object.keys(u.attacks).forEach(function (k) { var a = u.attacks[k]; if (a.noRoll) return lines.push(a.name + ': no attack roll' + (a.needsHeld ? ', one it holds' : '') + (a.paralyze ? ' -- DC ' + a.paralyze.dc + ' CON or poisoned and paralyzed' : '') + (a.reach > 5 ? ', reach ' + a.reach + ' ft' : '')); /* (the chuul's tentacles: battle.js Battle.noRollOn, 11-10) */ lines.push(a.name + ' ' + RU.sign(a.atk) + ', ' + a.dice + RU.sign(a.mod) + ' ' + a.type + (a.range ? ', ' + a.range.join('/') + ' ft' : '') + (a.extra ? ' +' + a.extra + ' ' + a.extraType : '') + (a.save ? ', DC ' + a.save.dc + ' ' + a.save.ab.toUpperCase() + ' or ' + a.save.dice + ' ' + a.save.type : '') + (a.poison ? ', DC ' + a.poison.dc + ' CON or poisoned' : '') + (a.reach > 5 ? ', reach ' + a.reach + ' ft' : '') + (a.grapple ? ', grips (escape DC ' + a.grapple.dc + ')' : '')); });
    if (u.jaunt) lines.push('{p}Ethereal Jaunt{/} (bonus action): steps out of the world, and back.');
    if (u.multi > 2 && u.attacks && u.attacks.bite) lines.push('{p}Multiattack{/}: three, sword or bow; one of them may be the bite.');
    if (u.fey || u.webWalker) lines.push([u.fey ? '{p}Fey Ancestry{/}: no magical sleep' : '', u.webWalker ? '{p}Web Walker{/}: webs do not hold it' : ''].filter(Boolean).join('  '));
    if (u.faerie) lines.push('{p}Faerie Fire{/} once' + (u.faerie.used ? ' (spent)' : ''));
    // the bestiary's traits (09-27)
    if (u.web) lines.push('{p}Web{/} (recharge ' + u.web.recharge + '-6): ' + RU.sign(u.web.atk) + ', ' + u.web.range.join('/') + ' ft, restrained (escape DC ' + u.web.dc + ')' + (u.web.ready ? '' : ' {g}(spent){/}'));
    if (u.slam) lines.push('{p}Tentacle Slam{/}: what it holds, CON DC ' + u.slam.dc + ' or ' + u.slam.dice + ' and stunned');
    if (u.bound && !own) lines.push('{p}Keeps to the water{/}: it will not leave its pool');
    if (u.packTactics) lines.push('{p}Pack Tactics{/}: advantage with an ally ' + (D.battle && D.battle.simple ? 'standing' : 'beside its target'));
    if (u.martial) lines.push('{p}Martial Advantage{/}: +' + u.martial + ' once a turn with an ally ' + (D.battle && D.battle.simple ? 'standing' : 'beside its target'));
    if (u.surprise) lines.push('{p}Surprise Attack{/}: +' + u.surprise + ' on the first round\'s hits');
    // (Soldiering, his words for the line -- 11-25, Griz: "42 - yes", on the leveling lane's 11-22 lean; a block trained by its own `soldiering` or by the fight's flag, js/features.js F.soldiering)
    if (D.features && D.features.soldiering && D.features.soldiering(u)) { lines.push('{p}Soldiering{/}: sets shields with a trained mate'); lines.push('{p}+2 AC{/}, cover behind, the push; a pike sets behind.'); }
    var dt = [u.immune ? 'immune ' + u.immune.join(', ') : '', u.resist ? 'resists ' + u.resist.join(', ') : '', u.vulnerable ? 'vulnerable ' + u.vulnerable.join(', ') : ''].filter(Boolean);
    if (dt.length) lines.push('{p}' + dt.join('  ·  ') + '{/}');
    // senses (torchdark): what it sees the dark by
    var sen = [];
    if (u.truesight) sen.push('truesight ' + u.truesight + ' ft');
    if (u.darkvision) sen.push('darkvision ' + u.darkvision + ' ft');
    if (u.blindsight) sen.push('blindsight ' + u.blindsight + ' ft -- no hiding from it within that' + (u.tremor ? ', unless aloft' : '') + (u.blind ? ' (blind past it)' : '')); // (what it means for a hider, from the start: 11-25, his "add the blindsight to the inspect card without the hide fail" -- the line had said the range alone; HIDE greys with it, battle.js Battle.hideFinders)
    if (u.devilSight) sen.push('sees through magical darkness');
    if (u.seeInvisible) sen.push('sees the invisible');
    lines.push(sen.length ? '{c}' + sen.join(', ') + '{/}' : '{g}no darkvision: it sees by light{/}');
    var c = conds(u).trim(); if (c) lines.push(c);
    // the one whose turn it is cannot see it (the dashed ring at its feet): say why -- the dark, the cloud, unseen (10-01b, the bond)
    var Bq = D.battle, ah = Bq && Bq.active;
    if (!at && u.side === 'foe' && ah && ah.side === 'party' && !ah.guest && Bq.req && Bq.req.turn === ah) { var sw = D.magic.seeWhy(Bq, ah, u); if (!sw.ok) lines.push('{o}' + ah.name + ' cannot see it{/} {g}(' + (sw.why === 'dark' ? 'the dark' : sw.why) + '){/}'); }
    return inspectPanel(ctx, u, ty, lines, at);
  }
  // the thing's lines (a stub: its name, what is left of it, what cuts it and what does not, whose square it is on)
  function thingLines(u) {
    var held = u.held, r = held && held.conds && held.conds.restrained;
    var out = ['{r}' + u.name + '{/}', 'HP ' + u.hp + '/' + u.maxhp + '  AC ' + u.ac + (held ? '  {g}on ' + held.name + '\'s square{/}' : '')];
    if ((u.immune || []).length) out.push('{g}immune to ' + u.immune.join(', ') + '{/}');
    if ((u.vuln || []).length) out.push('{o}vulnerable to ' + u.vuln.join(', ') + '{/}');
    if (u.web && r && r.dc) out.push('{g}or ' + held.name + ' breaks free: STR, DC ' + r.dc + ' (an action){/}');
    return out;
  }
  // the card drawn: its long lines wrapped to a width, then boxed where it does not sit over the aim
  function inspectPanel(ctx, u, ty, lines, at) {
    if (at && at.w) lines = [].concat.apply([], lines.map(function (l) { return D.textWidth(l) > at.w - 28 ? D.wrap(l, at.w - 28) : [l]; })); // (a card held to a width: its long lines wrapped)
    if (at && at.max) lines = lines.slice(0, at.max);
    var w = 0; lines.forEach(function (l) { w = Math.max(w, D.textWidth(l)); });
    // the upper left -- or the upper right while the mouse is where the card would be, so it never sits over what is being aimed at (10-05, Griz: "we have the inspect card
    // coming up during spell selection, but I think I need it to shift to the right side of the screen when the mouse is in the up left corner")
    var bw = w + 28, bh = lines.length * 9 + 8, m0 = I.mouse, by = at && at.y != null ? at.y : 40, bx = at ? D.W - bw - (at.right || 6) : m0 && m0.inside && m0.x <= 6 + bw + 12 && m0.y <= 40 + bh + 12 ? D.W - bw - 6 : 6;
    box(ctx, bx, by, bw, bh, u.side === 'foe' ? R('red', 3) : R('glow', 1));
    lines.forEach(function (l, k) { D.text(ctx, l, bx + 6, by + 4 + k * 9, R('bone', 1)); });
    if (!u.tendril) UI.drawGlyph(ctx, ty, bx + bw - 10, by + 10); // (its creature type: the glyphs above; a thing has none)
    return { x: bx, y: by, w: bw, h: bh };
  }
  // the card off the grid (11-05, the Pocket DM's shops: a creature picked, its card on the right -- js/pocketdm.js PD.pickCard): at { right, y, w, max } -- flush right, at y,
  // its lines held to w and to max of them; the turn's own line (who cannot see it) left out
  UI.inspect = function (ctx, u, at) { return inspect(ctx, u, at || { right: 6 }); };
  var menuCv = null;
  function menu(ctx, B) { // (the one menu: drawn at its own 256x240 and set on the screen as a window; the old grid menu cut 10-07)
    if (B.menu.m) UI.drawMenu(ctx, B.menu.m);
  }
  // (any one-menu on the grid's screen, its window where the M menu's stands: the fight's, the climb's level-up pick -- 10-14)
  UI.drawMenu = function (ctx, m) {
    if (!menuCv) { menuCv = document.createElement('canvas'); menuCv.width = 256; menuCv.height = 240; }
    var mc = menuCv.getContext('2d'); mc.imageSmoothingEnabled = false; mc.clearRect(0, 0, 256, 240);
    m.draw(mc);
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(menuCv, UI.MENU_X, UI.MENU_Y); ctx.restore();
  };
})();
