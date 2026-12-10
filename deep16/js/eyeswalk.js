/* DEEP16 -- THE EYES ROWS WALKED (11-16 night, the lanes desk, on Griz: "like clicking the card loads me into the place where the stuff to look at is like now, but
   when I'm there I have step by step 'walk and look' locations that complete like Winters errand deliveries", then "2 - card takes you to place, you complete all the
   arrows, 50 xp and next card"; a row's steps since CLAUDE.md's close of c0a6b960: steps: [['<floor key>', x, y, '<what to look at>'], ...]).
   On a page Sylvia's bar is on (../../js/tour.js T.bar, &tour=<card>) and a floor in walk, a row with steps:
   - THE ARROW: Sylvia's blue arrow with an eye over the next step on this floor -- the next in the row's order that lies here -- held at the screen's edge, pointing,
     when it is off it (the pen's arrow's shape, js/hours.js), so it reads as an eyes thing and not the JOURNAL's gold pin.
   - SEEN: one of the party on its square or beside it (the floor's members, js/counter.js C.state's), and its words on a card; her bar counts the steps (T.walk).
   - EVERY STEP SEEN: 50 XP to each one standing, banked for the long rest as the true word's is (js/house.js H.bank), once a row on this browser; her card comes up
     with E: the next card (a note "(walked every step, no note)" -- his 11-13 rule's walked-past, so the fold cuts the row) or any answer as ever.
   Progress is per browser, as her deck is. Through her bar only: a player never meets it.
   THE GLIDE (2026-12-04, a runner for the eyes seat; Griz: "the battle plays then a pop-up (Does X (keep back) look right? (Yes, No, Replay) ... Then scene replays for
   the next question", then "That's the build."; for the cards about how a place reads, the plan he approved: "the camera glides along the walk the row already lists and
   stops at each spot with its question, instead of you walking it"): a row of `kind: 'places'` on a floor that holds some of its steps -- a roam floor or a fight's map --
   once her card is down and the floor stands calm, the camera pans (eased, EW.GLIDE) to each of this floor's steps in the row's order, holds on it with its words in a
   caption in her blue (the arrow over the spot), ticks it seen, and after the last calls T.played('scene') -- the question box, and the scene again for the next one. The
   party does not walk and the play is held (Battle.wait) while it goes; only the camera moves. Steps on another floor are said, not visited. Her card up: it waits. A key
   or a click from him stops it, and that key or click does nothing else: the floor is his, the arrows as ever. Once a page. Any other kind: the walk as before. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, T = DS && DS.TOUR, C = D && D.counter; if (!D || !T || !C || !C.paintPin || !T.walk) return;
  var EW = D.eyeswalk = {};
  EW.XP = 50;
  EW.BLUE = '#6fb7e0'; EW.DARK = '#0c1a24';
  // the row on her bar, when it has steps
  EW.row = function () { var b = T.bar, h = b && b.row && b.row(); return h && h.r && Array.isArray(h.r.steps) && h.r.steps.length ? h : null; };
  // where the party stands: the party's token where the floor walks one (a town and its rooms: js/town.js T.goIn moves the token, the members keep the street's squares --
  // his "broke when I entered a building"), else the members themselves
  function members(B) {
    var R0 = B && B.roam, t = R0 && R0.token; if (t && t.x != null) return [t];
    return ((R0 && R0.members) || []).filter(function (u) { return u && u.x != null && !u.dead && !(u.hp <= 0); });
  }
  // the floor's key as a step names it: the Wet's floor carries none (js/roam.js R.wholeWet), so its steps say 'wet' (the split seat, 11-18; the eyes-steps seat's find 2)
  EW.key = function (def) { return def ? def.key || (def.wet ? 'wet' : null) : null; };
  EW.near = function (B, s) { return members(B).some(function (u) { return Math.max(Math.abs(u.x - s[1]), Math.abs(u.y - s[2])) <= 1; }); };
  // the step the arrow points at on this floor: the first not yet seen, in the row's order, that lies here
  EW.here = function (h, key) { var w = T.walk(h.id); for (var i = 0; i < h.r.steps.length; i++) if (w.done.indexOf(i) < 0 && h.r.steps[i][0] === key) return i; return -1; };
  // the XP seen paid (11-16 night, Griz: "is there any visual indication of the 50 xp award?", then "Yes, add it" to a gold float over the party): "+50 XP" floating up in
  // gold over the party -- its token where the floor walks one, else the first standing -- and a gold ring at their feet, as READY! does (js/battle.js readySpring)
  EW.float = function (B) {
    var R0 = B && B.roam, fu = R0 && R0.token && R0.token.x != null ? R0.token : members(B)[0]; EW.floated = null; if (!fu || !D.fx || !D.fx.float) return;
    try { var txt = '+' + EW.XP + ' XP'; D.fx.float(txt, fu, (D.PAL && D.PAL.ramps && D.PAL.ramps.gold && D.PAL.ramps.gold[4]) || '#ffd76a', true); if (D.fx.ring) D.fx.ring(fu, 'gold', 30); EW.floated = txt; } catch (e) { /* (no figure to float over) */ }
  };
  // THE PAY, one road for every card (2026-12-10, the card seat cards-1210; Griz: "Yes, pay every card", to the lanes desk's "Should every answered card pay its 50 XP, not
  // just the walked ones?"): the XP to the game that came to her booth, written into that save and nothing else -- never to the card's own staged party (his "the only thing
  // that should carry back to the game for the player who enters via sylvia is the xp"); "+50 XP" floated where a floor stands; counted for her way-in line by how it was
  // earned (how: 'walked', every step seen; 'asked', a card answered to its end -- js/tour.js T.payCard). Returns { paid, each, said }
  EW.pay = function (B, how) {
    var H = D.house, slot = T.walkFrom ? T.walkFrom() : null, rec = slot != null && H && H.read ? H.read(slot) : null;
    if (!rec) return { paid: false, each: 0, said: '{g}(No game came to her booth: the XP goes to one that does.){/}' };
    var standing = rec.party.filter(function (p) { return p.hp > 0 && !p.dead; }), bk = standing.length && H.bank ? H.bank(EW.XP * standing.length, standing) : null;
    if (!bk) return { paid: false, each: 0, said: '' };
    D.store.set(H.key(slot), rec); EW.paid = { slot: slot, each: bk.each, how: how || 'walked' };
    if (B) EW.float(B);
    if (T.walkEarn) T.walkEarn(bk.each, how);
    return { paid: true, each: bk.each, said: String(bk.line || '').replace(/\.?$/, '') + ' in your game.' };
  };
  T.payHook = function (how) { var B = D.top ? D.top() : null; try { return EW.pay(B && (B.roam || B.units) ? B : null, how); } catch (e) { return null; } };
  // BACK IN THE GAME (his "the 'leave' sylvias table didn't hand off or notice of xp and hand off back to the game i talked to her with"): her table's LEAVE takes up the game
  // that came to her booth (deep16/?resume=<slot>, js/main.js; deep16/js/swann.js), and the first thing on screen says what the cards earned it
  EW.welcome = function () {
    var e = T.walkTakeEarned ? T.walkTakeEarned() : null; EW.welcomed = e; if (!e) return null;
    var wk = e.cards ? e.cards + ' card' + (e.cards === 1 ? '' : 's') + ' walked' : '', ak = e.asked ? (wk ? e.asked + ' answered' : e.asked + ' card' + (e.asked === 1 ? '' : 's') + ' answered') : ''; // (12-10: the answered cards pay too)
    var lines = ['{y}SYLVIA\'S CARDS{/}: ' + [wk, ak].filter(Boolean).join(', ') + '.', 'Each one standing gained ' + e.each + ' XP.'];
    setTimeout(function () { var s = D.top(); if (s && s.card) { s.card(lines, 360); if (D.sfx) D.sfx('chest'); } }, 700);
    return lines;
  };
  // a frame on the floor: a step reached is seen; the last one seen pays the XP and brings her card up
  EW.tick = function (B) {
    var h = EW.row(), def = D.roam && D.roam.def; if (!h || !def || !B) return null;
    var w = T.walk(h.id), steps = h.r.steps, hit = [], hitI = [];
    var key = EW.key(def); steps.forEach(function (s, i) { if (w.done.indexOf(i) < 0 && s[0] === key && EW.near(B, s)) { w.done.push(i); hit.push(s); hitI.push(i); } });
    // THE MOMENT AT A STEP, his feet (2026-12-04, the seat: a `walk` places row -- what the party must be there for, the see-through, an E -- or any row he walks): the
    // question tied to a step (its cue 'step<i>') comes up as the party reaches it
    if (hitI.length && T.moment) hitI.some(function (i) { return T.moment('step' + i); });
    if (!hit.length && !(w.done.length >= steps.length && !w.xp)) return null;
    var lines = hit.map(function (s) { return '{y}SEEN{/}: ' + s[3] + '.'; });
    if (w.done.length >= steps.length && !w.xp) {
      w.xp = true;
      lines.push('{y}EVERY STEP SEEN.{/} ' + EW.pay(B, 'walked').said);
      if (D.sfx) D.sfx('chest');
    } else if (D.sfx) D.sfx('confirm');
    T.walkPut(h.id, w);
    if (B.card) B.card(lines, 240);
    if (w.xp && !w.asked && T.walked) T.walked();
    return { seen: hit.length, done: w.done.length, of: steps.length, xp: !!w.xp };
  };
  function arrow(ctx, B, x, y) {
    var iso = D.iso, c = iso.center(x, y, (B.map && B.map.gz ? B.map.gz(x, y) : 0) + 30), p = iso.toScreen(c.x, c.y);
    var m = 14, sx = Math.max(m, Math.min(D.W - m, p.x)), sy = Math.max(m + 26, Math.min(D.H - 40, p.y)), off = sx !== p.x || sy !== p.y, bob = Math.sin(B.t / 10) * 2;
    ctx.save(); ctx.translate(Math.round(sx), Math.round(sy + (off ? 0 : bob))); if (off) ctx.rotate(Math.atan2(p.y - sy, p.x - sx) - Math.PI / 2);
    ctx.fillStyle = EW.DARK; ctx.beginPath(); ctx.moveTo(-7, -9); ctx.lineTo(7, -9); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = EW.BLUE; ctx.beginPath(); ctx.moveTo(-5, -8); ctx.lineTo(5, -8); ctx.lineTo(0, 1); ctx.closePath(); ctx.fill();
    if (!off && D.icon) { try { ctx.drawImage(D.icon('eye'), -6, -22, 12, 12); } catch (e) { /* (no glyph: the arrow alone) */ } }
    ctx.restore();
    EW.marked = [x, y]; EW.markedN = EW.drawN; // (which picture drew it: THE GLIDE's caption draws the arrow where the floor's did not, EW.glideDraw)
  }
  // THE CARD IN THE JOURNAL (his "can we put it in the journal with what the next thing we're looking at visible as the current step of the mission?"): while her bar is on
  // a row with steps, SYLVIA'S CARD heads the JOURNAL's missions -- the card's headline, its current step the next thing to look at (where, and which of how many); every
  // step seen, done. Nothing is written to the save: it is there while the card is.
  EW.where = function (s) { return s[3] + ' -- ' + (s[0] === 'room' ? 'inside' : s[0]) + ', ' + s[1] + ',' + s[2]; };
  var q0 = C.quests;
  C.quests = function (st) {
    var out = q0.apply(this, arguments), h = EW.row(); if (!h) return out;
    var w = T.walk(h.id), steps = h.r.steps, i = -1; for (var k = 0; k < steps.length; k++) if (w.done.indexOf(k) < 0) { i = k; break; }
    var s = i >= 0 ? steps[i] : null, step = s ? { where: EW.where(s) + ' (step ' + (i + 1) + ' of ' + steps.length + ')', eyes: true } : null;
    return [{ id: 'swanncard', name: 'SYLVIA\'S CARD', text: T.head(h.r), doneText: 'Every step seen.' + (T.walkFrom() != null ? ' 50 XP to each one standing in your game.' : ''), done: !!w.xp, where: step && step.where, step: step }].concat(out);
  };
  var pp0 = C.paintPin;
  C.paintPin = function (ctx, B) {
    pp0.apply(this, arguments);
    EW.marked = null;
    var R0 = B && B.roam, def = D.roam && D.roam.def; if (!R0 || !def || B.menu || R0.mode !== 'walk' || !EW.row()) return;
    EW.tick(B);
    var h = EW.row(), i = h ? EW.here(h, EW.key(def)) : -1; if (i < 0) return;
    var s = h.r.steps[i]; arrow(ctx, B, s[1], s[2]);
  };

  // ------------------------------------------------------------------ THE GLIDE (the head's last paragraph)
  // hold: the frames on a spot (3 s at the loop's 60); speed: the pan's average, screen px a frame (smoothstep: half again at its middle), from `min` to `max` frames;
  // calm: the frames the floor must stand still first (no prompt, no walk, her card down); at: where the spot sits on the screen, the height's share from the top
  EW.GLIDE = { hold: 180, speed: 5, min: 36, max: 120, calm: 20, at: 0.55 }; // (at: what stands on the spot and the arrow over it clear of the floor's own card at the top -- a roam floor's hello is six lines for 7 s)
  EW.glide = null; EW.glided = false; EW.calm = 0;
  EW.floorName = function (f) { return f === 'room' ? 'inside' : 'on ' + f; };
  EW.rest = function (away) { // ("the rest are on <floor>": the floors named as the journal's step names them, EW.where)
    if (!away.length) return ''; var fl = []; away.forEach(function (s) { if (fl.indexOf(s[0]) < 0) fl.push(s[0]); });
    return 'The rest ' + (away.length === 1 ? 'is ' : 'are ') + fl.map(EW.floorName).join(' and ') + '.';
  };
  // the floor's key as a step names it: a roam floor's own (EW.key), a fight's its map's (data/fights.js `map`: the fight map's key on the grid, CLAUDE.md's steps)
  var floorKey = EW.floorKey = function (B) { return B.roam ? EW.key(D.roam && D.roam.def) : (B.fight && B.fight.map) || EW.key(B.map && B.map.def); };
  // the camera that puts a step's square at the middle across and EW.GLIDE.at down the screen (iso.toScreen: y = (wy - cam.y) * zoom + H / 2)
  function aim(B, s) { var c = D.iso.center(s[1], s[2], B.map && B.map.gz ? B.map.gz(s[1], s[2]) : 0); return { x: c.x, y: c.y + (0.5 - EW.GLIDE.at) * D.H / D.iso.zoom }; }
  function camSet(p) { var cam = D.iso.cam; cam.x = Math.round(p.x); cam.y = Math.round(p.y); if (D.ui && D.ui.clampCam) D.ui.clampCam(); }
  function panFrames(a, b) { var d = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y)) * D.iso.zoom; return Math.max(EW.GLIDE.min, Math.min(EW.GLIDE.max, Math.round(d / EW.GLIDE.speed))); }
  // is the floor calm, its glide due? (the page's top scene; a roam floor in walk, no one walking or coming; a fight between beats or on a turn of his; no menu)
  function calm(B) {
    var bar = T.bar; if (!bar || bar.leaving || bar.up || D.top() !== B || B.menu || B.review || B.result) return false;
    var R0 = B.roam, RM = D.roam; if (R0 && (R0.mode !== 'walk' || (RM.walking && RM.walking(R0)) || (RM.tracking && RM.tracking(R0).length))) return false;
    return !B.req || !!B.req.turn;
  }
  // his key or click: the glide stops, and that key or click goes no further (her card up when it came is hers; a field being typed in is its own)
  function stopper(e) {
    var g = EW.glide, t = e.target; if (!g || !g.on) return;
    if (g.upSeen) { if (e.type === 'mousedown' && t === D.canvas) e.stopPropagation(); return; } // (the click that lays her card down: hers alone, never a walk queued behind the held play)
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (e.type === 'keydown') { if (D.typing || e.ctrlKey || e.metaKey || e.altKey) return; }
    else { if (e.type === 'pointerdown' && e.pointerType === 'mouse') return; if (t !== D.canvas && !(t && t.closest && t.closest('#pad'))) return; }
    EW.glideEnd(g, e.type === 'keydown' ? 'key' : e.type === 'wheel' ? 'wheel' : 'click');
    if (e.type !== 'wheel') { e.preventDefault(); e.stopPropagation(); } // (the wheel zooms as ever)
  }
  var STOPS = ['keydown', 'mousedown', 'pointerdown', 'wheel'];
  EW.glideEnd = function (g, why) {
    if (!g || !g.on) return; g.on = false; g.why = why;
    STOPS.forEach(function (k) { window.removeEventListener(k, stopper, true); });
  };
  function start(B, h) {
    var key = floorKey(B), steps = h.r.steps, list = [], away = [];
    steps.forEach(function (s, i) { if (s[0] === key) list.push(i); else away.push(s); });
    EW.glided = true;
    var g = EW.glide = { B: B, id: h.id, key: key, list: list, k: 0, rest: EW.rest(away), on: !!list.length, ticked: [], holds: [] };
    if (!list.length) { g.note = away.length ? 'The steps on this card are ' + EW.rest(away).replace(/^The rest (is|are) /, '') : ''; g.noteTill = B.t + EW.GLIDE.hold + 60; return g; } // (none here: said, nothing played)
    g.cur = { x: D.iso.cam.x, y: D.iso.cam.y }; g.from = g.cur; g.to = aim(B, steps[list[0]]); g.dur = panFrames(g.from, g.to); g.phase = 'pan'; g.t = 0;
    STOPS.forEach(function (k) { window.addEventListener(k, stopper, k === 'wheel' ? { capture: true, passive: true } : true); });
    // R on a step's question: the camera glides back to that spot and holds, and the question comes up again (js/tour.js T.replayer, THE MOMENT)
    T.replayer = function (cue) {
      var m = /^step(\d+)$/.exec(String(cue || '')), k = m ? g.list.indexOf(+m[1]) : -1; if (k < 0 || EW.glide !== g) return false;
      if (!g.on) { g.on = true; STOPS.forEach(function (e) { window.addEventListener(e, stopper, e === 'wheel' ? { capture: true, passive: true } : true); }); }
      g.k = k; g.from = { x: D.iso.cam.x, y: D.iso.cam.y }; g.to = aim(B, steps[g.list[k]]); g.dur = panFrames(g.from, g.to); g.phase = 'pan'; g.t = 0; g.replayOf = cue;
      return true;
    };
    return g;
  }
  // a frame of the floor's own, after it ran (Battle.prototype.frame, below)
  EW.glideTick = function (B) {
    var g = EW.glide;
    if (!g) {
      var h = EW.row(); if (EW.glided || !h || !h.r || h.r.kind !== 'places' || h.r.walk) return; // (a `walk` row is his feet's, not the camera's: no glide)
      if (!calm(B)) { EW.calm = 0; return; }
      if (++EW.calm < EW.GLIDE.calm) return;
      g = start(B, h); if (!g.on) return;
    }
    if (!g.on || g.B !== B) return;
    var bar = T.bar; if (!bar || bar.leaving) { EW.glideEnd(g, 'left'); return; }
    g.upSeen = !!bar.up;
    if (!bar.up && !B.menu && !B.review) { // (her card up, or the menu: held where it is)
      var steps = EW.row() ? EW.row().r.steps : [];
      g.t++;
      if (g.phase === 'pan') {
        var q = Math.min(1, g.t / g.dur), e = q * q * (3 - 2 * q);
        g.cur = { x: g.from.x + (g.to.x - g.from.x) * e, y: g.from.y + (g.to.y - g.from.y) * e };
        if (g.t >= g.dur) { g.phase = 'hold'; g.t = 0; g.cur = g.to; g.holds.push({ i: g.list[g.k], at: B.t }); }
      } else if (g.t >= EW.GLIDE.hold) { // (the hold done: the step seen, on to the next, or the scene has played)
        var i = g.list[g.k], w = T.walk(g.id);
        // THE MOMENT AT A STEP (2026-12-04, the seat; Griz: "do the place ones too, we're setting the format for the seat that's going to build them from future eye rows"):
        // a question the row ties to this step (its cue 'step<i>', the step's own index) comes up here, the glide held on the spot till it is answered; once a hold
        if (g.asked !== g.holds.length) { g.asked = g.holds.length; g.replayOf = null; if (T.moment && T.moment('step' + i)) return; }
        if (T.holding) return;
        if (w.done.indexOf(i) < 0) { w.done.push(i); T.walkPut(g.id, w); }
        g.ticked.push(i); g.k++;
        if (g.k >= g.list.length) { EW.glideEnd(g, 'played'); if (T.played) T.played('scene'); return; }
        g.from = { x: D.iso.cam.x, y: D.iso.cam.y }; g.to = aim(B, steps[g.list[g.k]]); g.dur = panFrames(g.from, g.to); g.phase = 'pan'; g.t = 0;
      }
    }
    camSet(g.cur);
  };
  // its caption over the floor, in her blue: LOOK and the step's words, then which step, where the rest are, and how to stop it
  EW.glideDraw = function (ctx, B) {
    var g = EW.glide; if (!g || g.B !== B) return;
    var lines = null, sub = '';
    if (g.on) {
      var h = EW.row(), s = h && h.r.steps[g.list[g.k]]; if (!s) return;
      if (!(EW.marked && EW.markedN === EW.drawN && EW.marked[0] === s[1] && EW.marked[1] === s[2])) arrow(ctx, B, s[1], s[2]); // (the walk's own arrow, unless the floor drew it there in this picture: js/counter.js C.paintPin)
      sub = (g.list.length > 1 ? 'step ' + (g.k + 1) + ' of ' + g.list.length + ' here. ' : '') + (g.rest ? g.rest + ' ' : '') + 'A key or click: the floor is yours.';
      lines = g.phase === 'hold' ? D.wrap('{b}LOOK{/}: ' + s[3] + '.', D.W - 60) : [];
    } else if (g.note && B.t < g.noteTill) lines = D.wrap(g.note, D.W - 60);
    if (!lines) return;
    var all = lines.concat(sub ? D.wrap(sub, D.W - 60) : []), w = 0; all.forEach(function (l) { w = Math.max(w, D.textWidth(l)); });
    w = Math.min(D.W - 12, w + 30); var hh = all.length * 10 + 7, x = Math.round((D.W - w) / 2), y = 222 - hh; // (its foot over a fight's bar, js/ui.js BAR_Y)
    ctx.save(); ctx.globalAlpha = 0.92; ctx.fillStyle = EW.DARK; ctx.fillRect(x, y, w, hh); ctx.globalAlpha = 1;
    ctx.strokeStyle = EW.BLUE; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, hh - 1);
    if (D.icon) { try { ctx.drawImage(D.icon('eye'), x + 5, y + 4, 12, 12); } catch (e) { /* (no glyph) */ } }
    all.forEach(function (l, k) { D.text(ctx, l, x + 21, y + 4 + k * 10, k < lines.length ? '#f0e8d8' : '#9ab8cc'); });
    ctx.restore();
  };
  // the hooks: every fight and floor is a D.Battle (js/battle.js) -- the play held while the glide goes, its tick after the frame, its caption after the picture
  var BP = D.Battle && D.Battle.prototype;
  if (BP && BP.frame && BP.draw) {
    var frame0 = BP.frame, draw0 = BP.draw;
    BP.frame = function () {
      var g = EW.glide; if (g && g.on && g.B === this) this.wait = Math.max(this.wait || 0, 1); // (the play held: js/battle.js frame waits out this.wait before it steps)
      var t0 = this.t, out = frame0.apply(this, arguments);
      if (this.t !== t0) { try { EW.glideTick(this); } catch (e) { if (EW.glide) EW.glideEnd(EW.glide, 'broke'); if (window.console) console.error('DEEP16: the eyes glide broke', e); } }
      return out;
    };
    BP.draw = function (ctx) { EW.drawN = (EW.drawN || 0) + 1; draw0.apply(this, arguments); if (EW.glide) { try { EW.glideDraw(ctx, this); } catch (e) { /* (no caption this frame) */ } } };
  }
})();
