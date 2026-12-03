/* DEEP16 — THE COMBAT LOG at the bottom left (12-02 evening, the log seat; Griz: "I'm wanting to move the combat log from center screen and thinking like mmo over
   on the bottom left scrolling upwards, that you can click and scroll through if you wonder 'wtf just happened' after it fades"; the desk's route 1, the same font drawn
   on the canvas; then his ruling: "1 on the combat log, with a pass (the log is full sentences) where before you click to review it, it's a shorthand version, with less
   explicit math and icon versions of words").

   WHAT MOVES AND WHAT STAYS. Every card still goes into B.cards as before (the play record's "on screen" lines and the benches read that list) and every line into
   B.logEntries (the record's log, its sentences untouched). What changes is only where a card is DRAWN: a running log line scrolls here; an ASK or a story BEAT stays a
   card at the top centre (CL.isBeat): a card made by js/ui.js (an aim's words, a refusal, a show's caption: all asks), a card that never fades (life 10000 or more: a
   held caption, the fight's end), and the cards battle.js marks BEAT (INITIATIVE, the fight's opening and its announce, the ambush, an arrival). On a floor walked
   outside a fight (the roam's walk and order) every card stays at the centre as before: the log is the fight's.

   THE SHORTHAND. A card may carry its shorthand (Battle.card's fourth argument, or a function a blow registers for its card id: B.shorts) -- made by the code that made
   the full lines from the same values, never by reading the sentence back. Built here: CL.atk (a blow: hit, miss, crit, its damage), CL.save, CL.area (a spell on several),
   CL.heal, CL.cond (a condition on or off), CL.fall. A card with none shows its full lines joined, the grey asides "{g}(...){/}" left out, and cut to fit (CL.cut).
   Icons are the game's own (js/icons.js): the ring's sword for a weapon's blow, the spell star in its element's colour, the twin strike's pair; and three marks
   drawn for this in icons.js's way: `skull` (one falls), `saveok` (a shield: the save made), `savefail` (the shield cracked: the save failed). In a line: {i:name} or
   {i:name.tint}, 12 px.

   THE REVIEW. Clicking the log (or its tab), J, or the pad's BACK (View / Share) opens the whole fight's log, the full sentences, round and turn marked; the wheel,
   up/down, left/right (a page), the pad's d-pad and bumpers scroll it; X, J, BACK or a click outside closes it. While it is open the fight waits as it does under the
   M menu (Battle.frame returns before the turn's coroutine). After the fight it stays open to review till the floor takes over. The M menu's OPTIONS row COMBAT LOG
   (js/menu.js gridRows): SHORTHAND, or FULL -- the full sentences in the scroll too (UI.opts.logFull). */
'use strict';
(function () {
  var D = window.D16, I = D.input;
  var CL = D.clog = {};
  CL.ROWS = 5;      // the scroll's rows at most
  CL.W = 236;       // its widest row, px (under half the 480: the tooltip keeps the bottom right)
  CL.PITCH = 12;    // a row's height: an icon is 12
  CL.HOLD = 600;    // frames a row stays (the pace stretches it: Battle.prototype.pace), the last FADE of them fading
  CL.FADE = 60;
  CL.BEAT_LIFE = 10000;
  CL.ICON_W = 13;
  var BAR_Y = 226; // (js/ui.js BAR_Y: the bar at the foot)
  function R(n, i) { return D.PAL.ramps[n][i]; }
  function full() { return !!(D.ui && D.ui.opts && D.ui.opts.logFull); }

  // ------------------------------------------------------------------ where it runs: a fight (not a floor being walked), not a show's cutscene frame
  // (not during the Game Show's tutorial, a lesson -- B.gs.ghost, js/gstutorial.js GS.teach: its cards are its teaching, drawn under Denny's line as before, and its ghost's
  // clicks are the lesson's; the desk's full gate of 12-03 found gstutorial1007 stuck with the log taking them)
  CL.on = function (B) { return !!B && !(B.roam && B.roam.mode !== 'fight') && !B.cine && !(B.gs && B.gs.ghost); };
  // an ask or a story beat: stays a card at the centre (see the head). `mark` true: battle.js's BEAT
  CL.isBeat = function (B, life, id, mark) {
    if (mark === true) return true;
    if (id === 'fightend' || (life || 0) >= CL.BEAT_LIFE) return true;
    return fromUI();
  };
  // a card js/ui.js made (its aims, refusals and captions): the first caller outside battle.js's card and cardCut. (Read off the call's stack rather than an edit at
  // each of ui.js's fifty card calls; with no stack to read, a log line)
  function fromUI() {
    var st; try { st = String(new Error().stack || ''); } catch (e) { return false; }
    CL.lastStack = st; // (for a bench's eyes)
    var ls = st.split('\n');
    for (var i = 0; i < ls.length; i++) {
      var l = ls[i];
      if (/clog\.js/.test(l) || /(?:^|[\s.])(?:card|cardCut)(?:\s*\(|@)/.test(l)) continue; // (Chrome "at Battle.card (", Firefox "card@"; a wrapper of B.card -- the keeper's, the gallery's, a bench's -- read past too)
      if (/battle\.js|\.js/.test(l)) return /\/ui\.js/.test(l);
    }
    return false;
  }

  // ------------------------------------------------------------------ the feed: one entry a card, kept by the card's id (an updated card moves to the foot)
  CL.note = function (B, id, lines, life, sh, beat) {
    var f = B.feed || (B.feed = []), now = B.t || 0;
    if (beat || !CL.on(B)) return; // (a beat stays a card; a walked floor's words stay cards)
    if (id != null) for (var i = f.length - 1; i >= 0; i--) if (f[i].id === id) { f.splice(i, 1); break; }
    if (typeof sh === 'function') { try { sh = sh(); } catch (e) { sh = null; } }
    f.push({ id: id, lines: [].concat(lines).filter(Boolean), sh: sh == null ? null : sh, t0: now, hold: B.pace ? B.pace(Math.max(CL.HOLD, life || 0)) : CL.HOLD, rd: B.round });
    if (f.length > 40) f.splice(0, f.length - 40);
  };

  // ------------------------------------------------------------------ the shorthand's makers (each called by the code that made the full line, with its values)
  var ELT = { fire: 'fire', cold: 'cold', lightning: 'lightning', acid: 'acid', thunder: 'thunder', radiant: 'radiant', force: 'force', bludgeoning: 'cold' };
  CL.ic = function (name, tint) { return '{i:' + name + (tint ? '.' + tint : '') + '}'; };
  CL.nm = function (B, u) {
    if (!u) return '?';
    var n = u.side === 'foe' && B && B.shortName ? B.shortName(u) : (u.name || u.id || '?');
    return (u.side === 'foe' ? '{r}' : '{c}') + n + '{/}';
  };
  CL.spellIc = function (el, heal) { return heal ? CL.ic('spell', 'heal') : CL.ic('spell', ELT[el] || 'force'); };
  CL.verb = function (atk, twin) { return twin ? CL.ic(twin) : atk && atk.spell ? CL.spellIc(atk.type) : CL.ic('attack'); };
  // a blow: st { res: null (not yet decided) | 'hit' | 'miss' | 'crit', n: what landed (null: not yet rolled), twin: the twin strike's icon }
  CL.atk = function (B, att, tgt, atk, st) {
    st = st || {};
    var s = CL.nm(B, att) + ' ' + CL.verb(atk, st.twin) + ' ' + CL.nm(B, tgt);
    if (!st.res) return s;
    if (st.res === 'miss') return s + '  {g}miss{/}';
    var n = st.n == null ? '' : ' -' + st.n;
    return s + '  ' + (st.res === 'crit' ? '{y}CRIT' + n + '{/}' : n ? '{o}' + n.slice(1) + '{/}' : '{n}hit{/}');
  };
  // a save: the ability and the mark; `then`, what came of it (a condition on, the damage)
  CL.save = function (B, w, ab, ok, then) { return CL.nm(B, w) + ' ' + String(ab || '').toUpperCase() + ' ' + CL.ic(ok ? 'saveok' : 'savefail') + (then ? ' ' + then : ''); };
  CL.cond = function (name, on) { return on ? '{p}+' + name + '{/}' : '{n}-' + name + '{/}'; };
  CL.heal = function (B, by, w, amt, sp) { return (by && by !== w ? CL.nm(B, by) + ' ' + CL.spellIc(null, true) + ' ' : CL.spellIc(null, true) + ' ') + CL.nm(B, w) + ' {n}+' + amt + '{/}'; };
  CL.fall = function (B, u) { return CL.ic('skull') + ' ' + CL.nm(B, u); };
  // a spell on several: its head row, then each one caught -- name, the save's mark, what it took -- packed into rows that fit
  CL.area = function (B, u, sp, each) {
    var rows = [CL.nm(B, u) + ' ' + CL.spellIc(sp && sp.el) + ' {y}' + ((sp && sp.name) || 'the spell') + '{/}'], cur = ' ';
    (each || []).forEach(function (x) {
      var bit = CL.nm(B, x.w) + (x.ok == null ? '' : CL.ic(x.ok ? 'saveok' : 'savefail')) + (x.n != null ? '{o}' + x.n + '{/}' : '') + (x.what ? ' ' + x.what : '');
      if (cur !== ' ' && CL.width(cur + ' ' + bit) > CL.W - 6) { rows.push(cur); cur = ' '; }
      cur += ' ' + bit;
    });
    if (cur !== ' ') rows.push(cur);
    return rows;
  };

  // ------------------------------------------------------------------ measuring and cutting a line with icons in it
  var IT = /\{i:([a-z0-9]+)(?:\.([a-z]+))?\}/g;
  CL.width = function (s) { var n = 0; s = String(s).replace(IT, function () { n++; return ''; }); return D.textWidth(s) + n * CL.ICON_W; };
  // a card with no shorthand: its lines joined, the grey asides left out, cut to the scroll's width with ".."
  CL.cut = function (lines, w) {
    w = w || CL.W - 6;
    var ls = [].concat(lines).filter(Boolean).map(function (l) { return String(l).replace(/\s*\{g\}\([^{}]*\)\{\/\}/g, '').replace(/^\s+/, ''); }).filter(Boolean);
    // (whole lines while they fit, ".." for the rest -- the review has them; a first line too long is cut inside it)
    var s = ls[0] || '';
    for (var k = 1; k < ls.length; k++) { if (CL.width(s + '  ' + ls[k]) > w) { if (CL.width(s + ' ..') <= w) return s + '{/} {g}..{/}'; break; } s += '  ' + ls[k]; }
    if (CL.width(s) <= w) return s;
    var out = '', i = 0;
    while (i < s.length) {
      var m = /^\{(?:[a-z\/]|i:[a-z0-9.]+|:[a-z]+)\}/.exec(s.slice(i)), tok = m ? m[0] : s[i];
      if (!m && CL.width(out + tok + '..') > w) break;
      out += tok; i += tok.length;
    }
    return out.replace(/\s+$/, '') + '{/}..';
  };
  // a row drawn: text by D.text (its colours and creature glyphs), an icon at 12 px, the text set 3 px down to sit in the icon's middle
  CL.drawRow = function (ctx, s, x, y, col) {
    s = String(s); var cx = x, last = 0, m, open = '';
    IT.lastIndex = 0;
    var seg = function (t) { if (!t) return; var tt = open + t; cx += D.text(ctx, tt, cx, y + 3, col || R('bone', 1)); var mm = t.match(/\{([a-z\/])\}/g); if (mm) { var l = mm[mm.length - 1]; open = l === '{/}' ? '' : l; } };
    while ((m = IT.exec(s))) {
      seg(s.slice(last, m.index));
      if (D.icon) ctx.drawImage(D.icon(m[1], m[2] || ''), cx, y);
      cx += CL.ICON_W; last = IT.lastIndex;
    }
    seg(s.slice(last));
    return cx - x;
  };

  // ------------------------------------------------------------------ the rows the scroll shows now: newest at the foot
  CL.rows = function (B) {
    var f = B.feed || [], t = B.t || 0, out = [], fl = full();
    for (var i = f.length - 1; i >= 0 && out.length < CL.ROWS; i--) {
      var e = f[i], age = t - e.t0; if (age >= e.hold) continue;
      var a = e.hold - age < CL.FADE ? (e.hold - age) / CL.FADE : 1;
      var rs = fl ? e.lines.reduce(function (acc, l) { return acc.concat(CL.width(l) > CL.W - 6 ? D.wrap(l, CL.W - 6) : [l]); }, []) : e.sh != null ? [].concat(e.sh) : [CL.cut(e.lines)];
      for (var k = rs.length - 1; k >= 0 && out.length < CL.ROWS; k--) out.unshift({ s: rs[k], a: a, e: e });
    }
    return out;
  };
  CL.bottom = function (B) { return B.cine ? D.H - 4 : (B.dark && B.eyes ? BAR_Y - 24 : BAR_Y - 3); }; // (above the EYES line where it shows: js/ui.js draw)
  function padHand() { var P = window.DS && window.DS.pad; return !!(P && P.hand); }
  CL.tabLabel = function () { var P = window.DS && window.DS.pad; return padHand() ? (P.kind === 'ps' ? 'SHARE: LOG' : 'BACK: LOG') : 'J: LOG'; };
  CL.draw = function (ctx, B) {
    B.clogRects = [];
    if (!CL.on(B) || B.review) return;
    var rows = CL.rows(B), yb = CL.bottom(B), newest = (B.feed || []).length ? B.feed[B.feed.length - 1] : null;
    var slide = newest && rows.length && rows[rows.length - 1].e === newest ? Math.max(0, 6 - ((B.t || 0) - newest.t0)) * 2 : 0; // (the rows slide up as a new one comes in)
    // the tab, always there: the way back to a faded log
    var tl = CL.tabLabel(), tw = D.textWidth(tl) + 6, ty = yb - 9;
    ctx.globalAlpha = 0.85; ctx.fillStyle = 'rgba(10,8,16,.78)'; ctx.fillRect(3, ty, tw, 9);
    ctx.strokeStyle = R('silver', 2); ctx.strokeRect(3.5, ty + 0.5, tw - 1, 8);
    D.text(ctx, tl, 6, ty + 1, R('silver', 5)); ctx.globalAlpha = 1;
    B.clogRects.push({ x: 3, y: ty, w: tw, h: 9, tab: true });
    var y = ty - 2 - CL.PITCH + slide;
    // (a figure standing under the rows: the rows it is under thin to a third, so the feet and the square stay seen -- his "not cover what a player needs")
    var figs = []; if (D.ui && D.ui.unitPos && D.grid && D.grid.standing) (B.units || []).forEach(function (u) { if (!D.grid.standing(u) || (D.fog && D.fog.hides && D.fog.hides(B, u))) return; try { var p = D.ui.unitPos(B, u); if (p && p.x < CL.W + 16 && p.y > yb - 90) figs.push({ x0: p.x - 10, x1: p.x + 10, y0: p.y - 30, y1: p.y + 6 }); } catch (e) { } });
    for (var i = rows.length - 1; i >= 0; i--, y -= CL.PITCH) {
      var r = rows[i], w = Math.min(CL.W, CL.width(r.s) + 6), yy = y;
      var under = figs.some(function (f) { return f.x0 < 3 + w && f.x1 > 3 && f.y0 < yy + CL.PITCH && f.y1 > yy; });
      ctx.globalAlpha = r.a * (i === 0 && slide ? Math.max(0.3, 1 - slide / 12) : 1) * (under ? 0.35 : 1);
      ctx.fillStyle = 'rgba(10,8,16,.62)'; ctx.fillRect(3, y, w, CL.PITCH);
      ctx.save(); ctx.beginPath(); ctx.rect(3, y, CL.W, CL.PITCH); ctx.clip();
      CL.drawRow(ctx, r.s, 6, y, R('bone', 1));
      ctx.restore();
      B.clogRects.push({ x: 3, y: y, w: w, h: CL.PITCH, row: r });
    }
    ctx.globalAlpha = 1;
  };
  // the mouse over the log's tab, and not over the ring, a button or a prompt drawn above it. ONLY THE TAB OPENS THE REVIEW (2026-12-03, Griz: "the mouse-click on
  // the combat log is too large, we'll have to make them click a button"): the scrolling rows are no longer a click, so a click on the floor under them goes to the floor
  CL.over = function (B, x, y) {
    var inR = function (r) { return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h; };
    if ((B.uiRects || []).some(inR) || (B.buttons || []).some(inR)) return false;
    return (B.clogRects || []).some(function (r) { return r.tab && inR(r); });
  };

  // ------------------------------------------------------------------ the review: the whole fight's log, full sentences, round and turn marked
  CL.from = function (B) { var n = B.rec && B.rec.logFrom != null ? B.rec.logFrom : (B.logFight0 || 0); return Math.min(n, (B.logEntries || []).length); };
  CL.PANEL = { x: 6, y: 14, w: 468, h: 208 };
  CL.LINE = 9;
  CL.reviewRows = function (B) {
    var out = [], es = (B.logEntries || []).slice(CL.from(B)), rd = null, who;
    es.forEach(function (e) {
      var t = String(e && e.text != null ? e.text : e), m = /^R(\d+) /.exec(t), r = m ? +m[1] : rd, w = e && e.w !== undefined ? e.w : who;
      if (r !== rd || (w && w !== who)) { out.push({ head: true, s: '{y}ROUND ' + r + (w ? '{/}  {c}' + w + "'s turn" : '') + '{/}', i: -1 }); rd = r; who = w; }
      var body = m ? t.slice(m[0].length) : t;
      (D.textWidth(body) > CL.PANEL.w - 16 ? D.wrap(body, CL.PANEL.w - 16) : [body]).forEach(function (l, k) { out.push({ s: (k ? '   ' : '') + l, i: es.indexOf(e) }); });
    });
    return out;
  };
  CL.fits = function () { return Math.floor((CL.PANEL.h - 34) / CL.LINE); }; // (the head, and the keys' line at the foot inside the panel)
  CL.open = function (B) {
    var rows = CL.reviewRows(B);
    B.review = { rows: rows, top: Math.max(0, rows.length - CL.fits()) }; // (opened at the foot: the newest)
    D.sfx('popup');
  };
  CL.close = function (B) { B.review = null; D.sfx('cancel'); };
  CL.scroll = function (B, n) { var v = B.review; if (!v) return; v.top = Math.max(0, Math.min(Math.max(0, v.rows.length - CL.fits()), v.top + n)); };
  // a turn's frame: true when the log took it (the review open, or opened now) -- the fight waits, as under the M menu
  // (&logat=N in the address -- the eyes row's door: the review opens by itself once, at the first turn of round N, so the scroll is seen running and then the review)
  var LOGAT = /[?&]logat=(\d+)/.exec(location.search); LOGAT = LOGAT ? +LOGAT[1] : 0;
  CL.frame = function (B) {
    if (B.review) { CL.reviewInput(B); return true; }
    if (LOGAT && !B.logAtDone && CL.on(B) && B.round >= LOGAT && !B.menu) { B.logAtDone = true; CL.open(B); return true; }
    if (B.menu || !CL.on(B) && !B.result) return false;
    if (B.req && (B.req.entry || B.req.scene)) return false; // (a name being typed, a cutscene's beat: not now)
    var mo = I.mouse;
    if (I.pressed('log') || (mo.click && CL.over(B, mo.x, mo.y))) { CL.open(B); I.clear(); return true; }
    return false;
  };
  CL.reviewInput = function (B) {
    var mo = I.mouse, P = CL.PANEL, page = CL.fits() - 2;
    var ws = I.wheelStep ? I.wheelStep(mo.wheel, performance.now()) : (mo.wheel > 0 ? 1 : mo.wheel < 0 ? -1 : 0);
    if (ws) CL.scroll(B, ws * 3);
    if (I.repeat('up')) CL.scroll(B, -1);
    if (I.repeat('down')) CL.scroll(B, 1);
    if (I.repeat('left') || I.pressed('bumpl') || I.pressed('layerup')) CL.scroll(B, -page);
    if (I.repeat('right') || I.pressed('bumpr') || I.pressed('layerdown')) CL.scroll(B, page);
    if (I.pressed('center')) CL.scroll(B, -1e6); // (C / Home: the fight's first line)
    var cb = B.reviewClose, onClose = cb && mo.click && mo.x >= cb.x && mo.x < cb.x + cb.w && mo.y >= cb.y && mo.y < cb.y + cb.h;
    var outside = mo.click && !(mo.x >= P.x && mo.x < P.x + P.w && mo.y >= P.y && mo.y < P.y + P.h);
    if (I.pressed('b') || I.pressed('log') || I.pressed('menu') || onClose || outside || mo.rclick) { CL.close(B); I.clear(); }
  };
  CL.drawReview = function (ctx, B) {
    var v = B.review; if (!v) return;
    var P = CL.PANEL, n = CL.fits();
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, D.W, D.H);
    ctx.fillStyle = 'rgba(10,8,16,.95)'; ctx.fillRect(P.x, P.y, P.w, P.h);
    ctx.strokeStyle = R('silver', 3); ctx.strokeRect(P.x + 0.5, P.y + 0.5, P.w - 1, P.h - 1);
    D.text(ctx, "{y}THE FIGHT'S LOG{/}  " + (v.rows.length ? (v.top + 1) + '-' + Math.min(v.rows.length, v.top + n) + ' of ' + v.rows.length : 'nothing yet'), P.x + 6, P.y + 4, R('bone', 1));
    var cb = B.reviewClose = { x: P.x + P.w - 44, y: P.y + 2, w: 40, h: 11 };
    ctx.fillStyle = R('stone', 1); ctx.fillRect(cb.x, cb.y, cb.w, cb.h); ctx.strokeStyle = R('silver', 3); ctx.strokeRect(cb.x + 0.5, cb.y + 0.5, cb.w - 1, cb.h - 1);
    D.text(ctx, 'CLOSE', cb.x + cb.w / 2, cb.y + 2, R('bone', 1), 'center');
    ctx.fillStyle = R('silver', 2); ctx.fillRect(P.x + 4, P.y + 15, P.w - 8, 1);
    for (var i = 0; i < n && v.top + i < v.rows.length; i++) {
      var r = v.rows[v.top + i];
      D.text(ctx, r.s, P.x + 8, P.y + 19 + i * CL.LINE, r.head ? R('gold', 4) : R('bone', 1));
    }
    // the bar: where in the fight's log the page stands
    var bh = P.h - 36;
    if (v.rows.length > n) { var th = Math.max(6, Math.round(bh * n / v.rows.length)), ty = P.y + 18 + Math.round((bh - th) * v.top / Math.max(1, v.rows.length - n)); ctx.fillStyle = R('stone', 2); ctx.fillRect(P.x + P.w - 5, P.y + 18, 2, bh); ctx.fillStyle = R('silver', 5); ctx.fillRect(P.x + P.w - 5, ty, 2, th); }
    ctx.fillStyle = R('silver', 2); ctx.fillRect(P.x + 4, P.y + P.h - 14, P.w - 8, 1);
    D.hint(ctx, padHand() ? 'D-PAD scroll  LB/RB a page  B or BACK close' : 'wheel or up/down scroll  left/right a page  C the first line  X or J close', P.x + 6, P.y + P.h - 11, R('accent', 2));
  };
})();
