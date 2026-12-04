/* DEEP16 -- THE MOMENT AND THE REPLAY (2026-12-04, a runner for the eyes seat; Griz, watching the first cut of Sylvia's asking: "so, I was thinking game-engine
   pop-ups, for example when it's shown me all the pushbacks, the pushback pop-up, show continues, shove pop-up - and all of that as one card"; then "right, with
   replay taking back 10 seconds or whatever parts of the scene show that move"). The engine's side of ../../js/tour.js THE MOMENT, in a show (js/show.js):
   - THE RECORD: each play of a row the show tallies (js/show.js see) is kept on the fight -- which unit, which sheet, which row, when it started and how long it
     runs -- on two clocks of the fight's own: its STEPS (each js/battle.js Battle.prototype.step, the coroutine going on: what the dice and the floor go by) and its
     FRAMES (each frame it ran and was not held for a question). B.asked holds it: plays, steps, clock, clockAt (the frame clock as each step began).
   - THE MOMENT: for a move her card still asks about (DS.TOUR.cues()), once every sheet on the floor that is held to that row (js/show.js SH.castRows) has played
     it twice, as the show counts, and the last of those plays has finished on screen and a beat more -- DS.TOUR.moment(cue). A move no sheet on the floor is held
     to: never a moment (her bar asks it at the end).
   - THE HOLD: while DS.TOUR.holding the fight waits (THE GLIDE's way, js/eyeswalk.js: Battle.wait pinned) -- nothing moves, nothing rolls, what is playing finishes.
   - THE REPLAY (DS.TOUR.replayer, set here on a show that pinned its dice with &seed=): the fight built again from its own door, the dice pinned as the door pinned
     them, run on with nothing drawn to a little before each recorded play of that move (A.LEAD), that part played live to a little after it (A.TAIL; parts that
     overlap are one), on to the next, and at last to the very step the question came up on -- and DS.TOUR.moment(cue) again. While it goes: no moment fires, no
     `played` is told, a line on the floor names it (REPLAY: KEEPBACK, 2 of 4), and a key or a click goes straight to the question. A show with no &seed=, or a
     fight his hands play: no replayer (her bar plays the whole scene again).
   Loaded after js/show.js and before ../js/tour.js: DS.TOUR is looked up as it is needed, never at load. dev/bench16.js mode=moment1204. */
'use strict';
(function () {
  var D = window.D16; if (!D || !D.show || !D.Battle || !D.show.fight) return;
  var A = D.asking = {}, SH = D.show, BP = D.Battle.prototype;
  var TR = function () { return (window.DS && window.DS.TOUR) || null; };
  A.WANT = 2;      // the plays a sheet owes a row, as the show counts
  A.BEAT = 20;     // frames after the last play's end, then the moment
  A.LEAD = 45;     // a replayed part starts this long before its play (0.75 s)
  A.TAIL = 30;     // and ends this long after it (0.5 s)
  A.CHUNK = 12;    // ms of running on between two looks at the page
  A.GRACE = 300;   // ms after R in which a key or click is not yet a skip (the R itself, held)
  A.sync = false;  // (a bench drives A.pump itself: no timers, no pause)
  A.rp = null;     // the replay in hand
  A.last = null;   // the last replay's figures, for the bench and the curious
  var now = function () { return window.performance && performance.now ? performance.now() : Date.now(); };

  // ------------------------------------------------------------------ the record
  function fresh() { return { steps: 0, clock: 0, clockAt: [0], plays: [], fired: {}, moments: {}, order: [] }; }
  A.of = function (B) { return B && B.show && B.showTally ? (B.asked = B.asked || fresh()) : null; };
  // the fight's own door, kept as it was opened (js/show.js SH.fight: the query, and what the page handed it)
  var fight0 = SH.fight;
  SH.fight = function (q, o) { var B = fight0.apply(this, arguments); B.askDoor = { q: String(q || ''), o: o }; B.asked = fresh(); return B; };
  // a show that can be put back: one that pinned its own dice (js/show.js: a cast's &seed=N)
  A.can = function (B) { return !!(B && B.show && B.showCast && B.askDoor && /[?&]seed=\d+(&|$)/.test(B.askDoor.q)); };
  // js/show.js see(): a row has started on a unit
  A.saw = function (B, u, sheet, row) {
    var a = A.of(B); if (!a) return;
    a.plays.push({ unit: B.units.indexOf(u), id: u.id, name: u.name, sheet: sheet, row: row, at: a.clock, step: a.steps, dur: D.spr.duration(sheet, row) || 30 });
  };
  // the sheets on the floor held to a row, and when the last of their counted plays is over (null: not yet, or never)
  A.sheetsFor = function (B, cue) { return Object.keys(B.showTally || {}).filter(function (sh) { return SH.castRows(B, sh).indexOf(cue) >= 0; }); };
  A.due = function (B, cue) {
    var a = A.of(B), sheets = a ? A.sheetsFor(B, cue) : [], end = 0; if (!sheets.length) return null;
    for (var i = 0; i < sheets.length; i++) {
      var ps = a.plays.filter(function (p) { return p.sheet === sheets[i] && p.row === cue; }); if (ps.length < A.WANT) return null;
      var p = ps[A.WANT - 1]; end = Math.max(end, p.at + p.dur);
    }
    return end + A.BEAT;
  };
  // a frame of the fight about to run: the move whose moment has come, the earliest first, told to her bar
  A.moments = function (B) {
    var T = TR(), a = A.of(B); if (!T || !a || A.rp || !T.cues || !T.moment || T.holding || B.result) return null;
    var cues = T.cues(), best = null, at = 0;
    for (var i = 0; i < cues.length; i++) {
      var c = cues[i]; if (a.fired[c]) continue;
      var d = A.due(B, c); if (d == null || a.clock < d) continue;
      if (best == null || d < at) { best = c; at = d; }
    }
    if (best == null) return null;
    a.fired[best] = true; a.moments[best] = { cue: best, clock: a.clock, steps: a.steps, due: at }; a.order.push(best);
    if (T.replayer == null && A.can(B)) T.replayer = A.replayer; // (her bar's mount clears it: set as the first moment comes)
    var took = false; try { took = !!T.moment(best); } catch (e) { if (window.console) console.error('DEEP16: the moment broke', e); }
    a.moments[best].took = took;
    return best;
  };
  A.held = function (B) {
    var T = TR(), rp = A.rp;
    if (rp && rp.B === B) return rp.phase === 'live' && B.asked.steps >= rp.final; // (a replayed part's tail never runs past the step the question came up on)
    return !!(T && T.holding && B.asked);
  };

  // ------------------------------------------------------------------ the replay
  // the parts of the fight that showed a move, up to its moment: [{ from, to (the frame clock), step (the step to run on to), plays, upto (how many plays by its end), tail }]
  A.parts = function (a, cue) {
    var m = a.moments[cue], ps = m ? a.plays.filter(function (p) { return p.row === cue && p.step <= m.steps; }) : [], out = [];
    ps.forEach(function (p, i) {
      var from = p.at - A.LEAD, to = p.at + p.dur + A.TAIL, s = out[out.length - 1];
      if (s && from <= s.to) { s.to = Math.max(s.to, to); s.plays.push(p); s.upto = i + 1; s.lastAt = p.at; }
      else out.push({ from: from, to: to, plays: [p], upto: i + 1, lastAt: p.at });
    });
    out.forEach(function (s) {
      var n = 0; while (n + 1 < a.clockAt.length && n + 1 < s.plays[0].step && a.clockAt[n + 1] <= s.from) n++; // (the last step begun by then, and before the play's own)
      s.step = n; s.tail = Math.max(1, s.to - s.lastAt);
    });
    return out;
  };
  function count(a, cue) { var n = 0; for (var i = 0; i < a.plays.length; i++) if (a.plays[i].row === cue) n++; return n; }
  var STOPS = ['keydown', 'mousedown'];
  function stopper(e) {
    var rp = A.rp, t = e.target; if (!rp) return;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (e.type === 'keydown' && (e.ctrlKey || e.metaKey || e.altKey || /^(Shift|Control|Alt|Meta)/.test(e.key || ''))) return;
    e.preventDefault(); e.stopPropagation(); // (the key or click is the skip's alone: nothing answered under it)
    if (e.repeat || now() - rp.t0 < A.GRACE) return;
    A.skip();
  }
  function listen(on) { STOPS.forEach(function (k) { if (on) window.addEventListener(k, stopper, true); else window.removeEventListener(k, stopper, true); }); }
  // DS.TOUR.replayer: true when the move will be put back (and DS.TOUR.moment(cue) called again when it has been)
  A.replayer = function (cue) {
    cue = String(cue || '').toLowerCase();
    var B0 = D.battle, a0 = B0 && B0.asked, m = a0 && a0.moments[cue];
    if (A.rp || !m || !A.can(B0)) return false;
    var segs = A.parts(a0, cue); if (!segs.length) return false;
    var total = 0; segs.forEach(function (s) { total += s.plays.length; });
    var rp = A.rp = { cue: cue, old: B0, B: null, a0: a0, segs: segs, k: 0, total: total, final: m.steps, phase: 'ff', target: segs[0].step, t0: now(), ffN: 0, ffMs: 0, liveN: 0, stall: 0, skipped: false, said: 'rewinding' };
    if (!A.sync) { try { D.draw(); } catch (e) { /* (no picture: the bench) */ } } // (the frame that stands while it runs on says so: A.draw)
    // the fight again from its own door: the dice pinned as the door pinned them (SH.fight reads &seed=)
    var B = SH.fight(B0.askDoor.q, B0.askDoor.o), i = D.scenes.indexOf(B0);
    B.asked.replay = true; rp.B = B;
    if (i >= 0) D.scenes[i] = B;
    B.enter();
    if (!A.sync) { listen(true); D.paused = true; setTimeout(A.pump, 0); }
    return true;
  };
  function upd(B) { if (D.top() === B) D.update(); else B.update(); }
  // run on with nothing drawn till the step wanted (a chunk at a time on a page: A.CHUNK ms, then the page breathes)
  A.pump = function (budget) {
    var rp = A.rp; if (!rp || rp.phase !== 'ff') return;
    var B = rp.B, a = B.asked, t0 = now(), n = 0, sfx0 = D.sfx, stalled = false;
    budget = typeof budget === 'number' ? budget : (A.sync ? Infinity : A.CHUNK);
    D.sfx = function () { };
    try {
      while (a.steps < rp.target && B.co && !B.result) {
        var t1 = B.t, s1 = a.steps; upd(B);
        if (B.t === t1) { stalled = true; break; } // (its figures still coming -- js/sprites.js S.held -- or the floor baking: a tick, and on)
        rp.ffN++;
        rp.stall = a.steps === s1 ? rp.stall + 1 : 0; if (rp.stall > 3600) { rp.broke = 'no step in a minute of frames'; break; } // (something waits on a hand: straight to the question)
        if ((++n & 15) === 0 && now() - t0 > budget) break;
      }
    } finally { D.sfx = sfx0; rp.ffMs += now() - t0; }
    if (a.steps >= rp.target || !B.co || B.result || rp.broke) return arrive();
    if (!A.sync) setTimeout(A.pump, stalled ? 16 : 0);
  };
  function arrive() {
    var rp = A.rp, B = rp.B, a = B.asked;
    if (!rp.skipped && !rp.broke && rp.k < rp.segs.length && a.steps < rp.final && B.co && !B.result) { // a part of the scene, live
      rp.phase = 'live'; rp.endIn = null; rp.liveT = 0; rp.said = null; (rp.marks = rp.marks || []).push({ k: rp.k, steps: a.steps, ffN: rp.ffN, ffMs: Math.round(rp.ffMs) });
      if (!A.sync) D.paused = false;
      return;
    }
    if (a.steps < rp.final && B.co && !B.result && !rp.broke) { rp.target = rp.final; rp.phase = 'ff'; if (!A.sync) setTimeout(A.pump, 0); else A.pump(); return; } // (skipped, or the parts done: on to the question's step)
    // where the question came up: the moments already asked stay asked, and it is asked again
    a.fired = rp.a0.fired; a.moments = rp.a0.moments; a.order = rp.a0.order; a.replay = false;
    A.last = { cue: rp.cue, parts: rp.segs.length, plays: rp.total, ffN: rp.ffN, ffMs: Math.round(rp.ffMs), liveN: rp.liveN, marks: rp.marks || [], skipped: rp.skipped, broke: rp.broke || null, steps: a.steps, final: rp.final };
    A.rp = null; listen(false);
    if (!A.sync) D.paused = false;
    var T = TR(); if (T && T.moment) { try { T.moment(rp.cue); } catch (e) { if (window.console) console.error('DEEP16: the moment broke', e); } }
  }
  // a frame of a part played live (after the fight's own): its last play seen and its tail run out -- the next part, or back to the question
  function liveTick(B) {
    var rp = A.rp, a = B.asked, s = rp.segs[rp.k];
    rp.liveN++; rp.liveT++;
    if (rp.endIn == null && count(a, rp.cue) >= s.upto) rp.endIn = s.tail;
    if (rp.endIn != null) rp.endIn--;
    if ((rp.endIn != null && rp.endIn <= 0) || rp.liveT > (s.to - s.from) + 900 || !B.co || B.result) { // (900: a part that never showed its play is left, not waited on for ever)
      rp.k++;
      var nx = rp.segs[rp.k];
      if (nx && a.steps >= nx.step && a.steps < rp.final) { rp.endIn = null; rp.liveT = 0; return; } // (the next part has begun already: played on)
      rp.target = nx ? nx.step : rp.final;
      goOn(nx ? 'on to the next' : 'back to the question');
    }
  }
  function goOn(said) {
    var rp = A.rp; rp.phase = 'ff'; rp.said = said;
    if (A.sync) return;
    if (rp.B.asked.steps < rp.target) { try { D.draw(); } catch (e) { /* (no picture) */ } D.paused = true; }
    setTimeout(A.pump, 0);
  }
  // a key or a click: straight to the question
  A.skip = function () {
    var rp = A.rp; if (!rp || rp.skipped) return; rp.skipped = true;
    if (rp.phase === 'live') { rp.target = rp.final; goOn('back to the question'); }
  };
  // its line on the floor, in her blue (THE GLIDE's caption: js/eyeswalk.js EW.glideDraw)
  A.caption = function () {
    var rp = A.rp; if (!rp) return null;
    var n = rp.B && rp.phase === 'live' ? Math.max(1, Math.min(rp.total, count(rp.B.asked, rp.cue) + (rp.endIn == null ? 1 : 0))) : 0;
    return ['{b}REPLAY{/}: ' + rp.cue.toUpperCase() + (n ? ', ' + n + ' of ' + rp.total : rp.said ? ' -- ' + rp.said + '...' : ''), 'A key or click: straight to the question.'];
  };
  A.draw = function (ctx, B) {
    var rp = A.rp; if (!rp || (B !== rp.B && B !== rp.old)) return;
    var all = A.caption(), w = 0; all.forEach(function (l) { w = Math.max(w, D.textWidth(l)); });
    w = Math.min(D.W - 12, w + 30); var hh = all.length * 10 + 7, x = Math.round((D.W - w) / 2), y = 222 - hh; // (its foot over the fight's bar, as the glide's)
    ctx.save(); ctx.globalAlpha = 0.92; ctx.fillStyle = '#0c1a24'; ctx.fillRect(x, y, w, hh); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#6fb7e0'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, hh - 1);
    if (D.icon) { try { ctx.drawImage(D.icon('eye'), x + 5, y + 4, 12, 12); } catch (e) { /* (no glyph) */ } }
    all.forEach(function (l, k) { D.text(ctx, l, x + 21, y + 4 + k * 10, k ? '#9ab8cc' : '#f0e8d8'); });
    ctx.restore();
  };

  // ------------------------------------------------------------------ the hooks (js/battle.js: the step counted, the frame held, the caption after the picture, no `played` under a replay)
  var step0 = BP.step, frame0 = BP.frame, draw0 = BP.draw, tell0 = D.Battle.tellCard;
  BP.step = function () { var a = this.asked; if (a) { a.steps++; a.clockAt[a.steps] = a.clock; } return step0.apply(this, arguments); };
  BP.frame = function () {
    var a = this.asked; if (!a || !this.show) return frame0.apply(this, arguments);
    try { A.moments(this); } catch (e) { if (window.console) console.error('DEEP16: the moment broke', e); }
    var held = A.held(this); if (held) this.wait = Math.max(this.wait || 0, 1); // (the play held: js/battle.js frame waits out this.wait before it steps)
    var t0 = this.t, out = frame0.apply(this, arguments);
    if (this.t !== t0) { if (!held) a.clock++; if (A.rp && A.rp.B === this && A.rp.phase === 'live') liveTick(this); }
    return out;
  };
  BP.draw = function (ctx) { draw0.apply(this, arguments); if (A.rp) { try { A.draw(ctx, this); } catch (e) { /* (no caption this frame) */ } } };
  D.Battle.tellCard = function (B) { if (A.rp) return; return tell0.apply(this, arguments); };
})();
