/* DEEP16 — THE ONE GALLERY (?gallery, 10-08; the lane `they live\handoff-2026-10-08-the-one-gallery.md`, Griz: "you spec sheet a gallery consolidation
   (into one tool) in service to 7 and we have a session build it"). The four galleries on one shelf-board, one screen and one key map:

     ?gallery                       the shelves: 1 SPELLS (js/gallery.js D.fxGallery), 2 FEATURES (D.fxFeatures), 3 MASCOTS (js/mpgallery.js), 4 CREATURES
                                    (js/show.js SH.rows); &shelf=spells|features|mascots|creatures, and each shelf's own start flag as before (spell=, feature=,
                                    ability= / who=, rows=), only=, lvl=, foe=, raw, keep, auto; &from=pocket: X goes back to the Pocket DM
     ?fxgallery, &features, &mascots, ?mpgallery, ?rows=   the old doors, every one landing on its shelf at its entry (&keeper stays the Keeper's own, js/keeper.js)

   The screen: the Mascot gallery's column down the left on every shelf (his 10-07 ruling, "hard to see moves") -- the shelves at its head (click one, or 1-4),
   the entry's card, the keys at its foot; the battle's own cards to its right. L swaps the card for the shelf's list (click to jump; on CREATURES the bestiary).
   The keys, the same on every shelf: LEFT/RIGHT the entry (SHIFT ten), UP/DOWN the level where the shelf has one (a spell's slot, a cantrip's caster, a
   Mascot's level), , and . turn the figure (CREATURES), E or a click on the floor again (SHIFT+E the row bare), SPACE pause and [ ] a frame while paused,
   F the dice (CREATURES: pinned to land, or as they fall), X back. A key during a demonstration is taken: it cuts it and goes (the shelf's loop is started
   over from its S.restart). The benches drive the shelves' own doors (dev/bench16.js), never this one. */
'use strict';
(function () {
  var D = window.D16, I = D.input;
  var OG = D.oneGallery = {};
  var COL = 150, LH = 9, STRIP = 3 * LH + 4, FOOT = 3 * LH + 5; // (the column's width and line: js/mpgallery.js's; the head: the shelves on two lines, the eyes waiting on the third)
  OG.COL = COL;
  OG.SHELVES = [
    { id: 'spells', name: 'SPELLS', req: 'gallery' }, { id: 'features', name: 'FEATURES', req: 'gallery' },
    { id: 'mascots', name: 'MASCOTS', req: 'mpgallery' }, { id: 'creatures', name: 'CREATURES', req: 'rows' }
  ];
  function shelfOf(q) {
    var m = /[?&]shelf=([a-z]+)/.exec(q);
    if (m && OG.SHELVES.some(function (s) { return s.id === m[1]; })) return m[1];
    if (/[?&]mpgallery\b/.test(q) || /[?&]mascots\b/.test(q)) return 'mascots';
    if (/[?&]rows=/.test(q)) return 'creatures';
    if (/[?&]features\b/.test(q)) return 'features';
    return 'spells';
  }
  // ------------------------------------------------------------------ the door
  OG.door = function (q) {
    q = q || '';
    if (/[?&]keeper\b/.test(q) && D.fxKeeper) return D.fxKeeper(q); // (the Keeper's scenes are not a shelf)
    var id = shelfOf(q), B;
    if (id === 'spells') B = D.fxGallery(q.replace(/[?&](features|mascots)\b/g, ''));
    else if (id === 'features') B = D.fxFeatures(q);
    else if (id === 'mascots') B = D.fxMascots(q);
    else B = D.show.rows(/[?&]rows=/.test(q) ? q : q + '&rows=' + (OG.lastRows || 'grick'));
    return OG.wrap(B, id, q);
  };
  OG.kinds = function () { // the bestiary with a sheet to show, by name (CREATURES' list)
    if (OG._kinds) return OG._kinds;
    var F = D.FOES || {};
    return (OG._kinds = Object.keys(F).filter(function (k) { var f = F[k]; return f && f.sheet && D.SHEETS && D.SHEETS[f.sheet]; })
      .sort(function (a, b) { var A = String(F[a].name || a), Bn = String(F[b].name || b); return A < Bn ? -1 : A > Bn ? 1 : 0; }));
  };

  // ------------------------------------------------------------------ the shelf's own state (each keeps its own: index, list, level)
  function st(B) { var s = B.one.shelf; return s === 'mascots' ? B.mpgallery : s === 'creatures' ? B.rowGallery : B.gallery; }
  function count(B) { var S = st(B); return S ? (S.ids || S.list || []).length : 0; }
  function restart(B) { // the shelf's loop over again from where its state now stands
    var S = st(B); if (!S || !S.restart) return;
    if (B.co && B.co.return) { try { B.co.return(); } catch (e) { /* (a demonstration cut mid-way: its own finally blocks have run) */ } }
    B.req = null; B.wait = 0; B.waitFx = false; B.active = null; B.one.paused = false;
    B.co = S.restart();
  }
  OG.restart = restart; // (a card's R on the FEATURES shelf: js/gallery.js)
  function step(B, d) {
    var S = st(B), n = count(B); if (!n) return;
    S.i = ((S.i + d) % n + n) % n;
    if (B.one.shelf === 'spells') { S.up = 0; S.cl = null; }
    if (B.one.shelf === 'features') S.add = 0;
    D.sfx('cursor'); restart(B);
  }
  var TIERS = [1, 5, 11, 17];
  function level(B, v) {
    var o = B.one, S = st(B);
    if (o.shelf === 'spells') {
      var sp = D.magic.data(S.ids[S.i]);
      if (sp && sp.level) { var up0 = S.up || 0; S.up = Math.max(0, up0 + v); if (S.up === up0) { D.sfx('error'); return; } }
      else { var cur = S.cl || 9, k = TIERS.filter(function (t) { return t <= cur; }).length - 1, k2 = Math.max(0, Math.min(3, k + v)); if (k2 === k && S.cl) { D.sfx('error'); return; } S.cl = TIERS[k2]; }
      D.sfx('cursor'); restart(B); return;
    }
    if (o.shelf === 'features') { // (the hero built that many levels above the feature's own, to its class's last: js/gallery.js specAt)
      var f = D.FEATURES && D.FEATURES[S.ids[S.i]]; if (!f) { D.sfx('error'); return; }
      var top = (D.npc.maxLvl ? D.npc.maxLvl(f.cls) : 9) - f.lvl, add0 = S.add || 0; S.add = Math.max(0, Math.min(top, add0 + v));
      if (S.add === add0) { D.sfx('error'); return; }
      D.sfx('cursor'); restart(B); return;
    }
    if (o.shelf === 'mascots' && S.rebuild) {
      var L2 = Math.max(1, Math.min(9, S.L + v)); if (L2 === S.L) { D.sfx('error'); return; }
      var old = ['denny', 'beholda', 'rascal', 'goose'].map(function (k3) { return S.M && S.M[k3]; }).filter(Boolean); // (the old level's four off the floor: js/mpgallery.js's own up/down)
      B.units = B.units.filter(function (u) { return old.indexOf(u) < 0; }); D.grid.setup(D.grid.map, B.units);
      S.L = L2; S.M = S.rebuild(S.L);
      D.sfx('cursor'); restart(B); return;
    }
    D.sfx('error'); // (no level on this shelf: the key line says so)
  }
  function turn(B, v) {
    if (B.one.shelf !== 'creatures') { D.sfx('error'); return; }
    var S = B.rowGallery; S.face = (S.face + (v > 0 ? 1 : 7)) % 8;
    D.sfx('cursor'); restart(B);
  }
  // a frame while paused: the figure whose row is playing, its clock moved a frame (the drawing reads B.t - animT: js/ui.js)
  function frameStep(B, v) {
    var u = null;
    if (B.one.shelf === 'creatures') { var R = B.rowGallery, it = R.list[R.i]; u = it && it.u; }
    if (!u || !u.anim || u.anim === 'idle') u = B.units.filter(function (w) { return w.anim && w.anim !== 'idle' && D.spr.anim(w.sheet, w.anim); }).sort(function (a, b) { return (b.animT || 0) - (a.animT || 0); })[0];
    var a = u && D.spr.anim(u.sheet, u.anim); if (!a) { D.sfx('error'); return; }
    var per = 60 / (a.fps || 8), dur = D.spr.duration(u.sheet, u.anim), el = B.t - (u.animT || 0);
    el = Math.max(0, Math.min(dur - 1, Math.floor(el / per) * per + v * per));
    u.animT = B.t - el; D.sfx('cursor');
  }
  function shelf(B, k) {
    var s = OG.SHELVES[k]; if (!s || s.id === B.one.shelf) { D.sfx('error'); return; }
    D.sfx('confirm'); OG.pending = '?gallery&shelf=' + s.id + (s.id === 'creatures' && OG.lastRows ? '&rows=' + OG.lastRows : '') + carry(B);
  }
  function carry(B) { var q = B.one.q, out = ''; ['lvl', 'from', 'tour', 'tourrow'].forEach(function (k) { var m = new RegExp('[?&]' + k + '=([^&]*)').exec(q); if (m) out += '&' + k + '=' + m[1]; }); return out; } // (tour, tourrow: her card on the address, so a reload keeps it -- the split seat, 11-18)
  // FROM A CARD (the split seat, 11-18, on his 11-17 "wasn't sure what pressing 'n' inthe one gallery would do with regard to the card interface i was trying to test" and
  // 11-18 "this opened a gallery i have to click up top to return to cards"): with Sylvia's bar on the page (../../js/tour.js, &tour= or &tourrow=) the gallery answers on
  // her card -- N and T bring her card up with its note line open, V brings it up for 1-5 (T.cardUp), and X (or Esc) twice goes to her table; S still saves the ear file.
  // The gallery's own N (the next row waiting, off her deck) and V (a verdict by the gallery) are for the gallery opened alone
  OG.card = function () { var T = window.DS && window.DS.TOUR; return T && T.bar ? T : null; };
  function cardKey(B, what) {
    var T = OG.card(); if (!T) return false;
    if (what === 'table') { var o = B.one; if (o.leaveAt && B.t - o.leaveAt < 150) { D.sfx('confirm'); T.nav(T.tableHref()); } else { o.leaveAt = B.t; D.sfx('cursor'); } return true; }
    if (!T.cardUp(what === 'note')) D.sfx('error'); return true;
  }
  OG.go = function (q2) { // a shelf for another: the scene stack emptied, the new door pushed, the address kept in step (a reload lands where you are)
    var old = D.battle;
    if (old && old.mpgallery && old.mpgallery.teardown) old.mpgallery.teardown();
    while (D.scenes.length) D.pop();
    try { history.replaceState(null, '', location.pathname + q2); } catch (e) { /* (a page with no history: the shelf still changes) */ }
    D.push(OG.door(q2));
  };

  // what a script or a bench asks of a shelf, the keys' own moves (dev/bench16.js mode=gallery1008)
  OG.act = function (B, what, v) { if (what === 'step') step(B, v); else if (what === 'level') level(B, v); else if (what === 'turn') turn(B, v); else restart(B); };

  // ------------------------------------------------------------------ the eyes (the lane's §3.6; the eyes lane): a row of js/eyes.js whose door is this entry
  // shows on the card, and V marks it -- works, broken, unclear, too hard, too easy, none -- into situations.html's own store on this device (the same origin),
  // so its Save carries the verdict in his ear file; notes stay in situations
  var FKEY = 'dsl-situations-feedback:v1', VERDICTS = [['works', 'works'], ['broken', 'broken'], ['unclear', 'unclear'], ['hard', 'too hard'], ['easy', 'too easy']]; // (situations.html's)
  function fbGet() { try { return JSON.parse(localStorage.getItem(FKEY) || '{}') || {}; } catch (e) { return {}; } }
  function fbPut(FB) { try { localStorage.setItem(FKEY, JSON.stringify(FB)); } catch (e) { /* (no store here: the mark is lost, the gallery goes on) */ } }
  function entryKey(B) { var o = B.one, S = st(B); if (!S) return null; if (o.shelf === 'creatures') { var it = S.list[S.i]; return it && (it.u.rowKind || it.u.kind); } return S.ids[S.i]; }
  // every eyes row whose door opens a shelf at an entry: { id, q (its door's query), shelf, want (the entries it names) }, most wanted first
  OG.galleryRows = function () {
    var E = window.DS && window.DS.EYES; if (!E) return [];
    if (OG._rows && OG._rowsOf === E) return OG._rows;
    OG._rowsOf = E;
    return (OG._rows = Object.keys(E).map(function (id) {
      var u = String(E[id].url || ''), at = u.indexOf('deep16/?'); if (at < 0) return null;
      var q = u.slice(at + 7); if (!/[?&](gallery|fxgallery|mpgallery)\b|[?&]rows=/.test(q) || /[?&]keeper\b/.test(q)) return null;
      var sh = shelfOf(q), g = function (k) { var m = new RegExp('[?&]' + k + '=([^&]*)').exec(q); return m ? decodeURIComponent(m[1]) : null; };
      var want = g({ spells: 'spell', features: 'feature', mascots: 'ability', creatures: 'rows' }[sh]) || g('only');
      return want ? { id: id, q: q, shelf: sh, want: want.split(','), pri: E[id].pri || 3 } : null;
    }).filter(Boolean).sort(function (a, b) { return a.pri - b.pri || (a.id < b.id ? -1 : 1); }));
  };
  OG.eyesFor = function (B) {
    var o = B.one, key = entryKey(B); if (!key) return [];
    if (o.eyesAt === key) return o.eyes;
    o.eyesAt = key; o.fb = null; // (the store read again for a new entry, not every frame)
    return (o.eyes = OG.galleryRows().filter(function (r) { return r.shelf === o.shelf && r.want.indexOf(key) >= 0; }).map(function (r) { return r.id; }));
  };
  function marked(FB, id) { var f = FB[id]; return !!(f && (f.v || f.note)); }
  function waiting(B) { var FB = B.one.fb || (B.one.fb = fbGet()); return OG.galleryRows().filter(function (r) { return !marked(FB, r.id); }); }
  // the eyes block at the head of the card (10-08, Griz: "so far only V i've noticed is 'more to scroll down'"): what this entry is waiting on his eye for, what
  // should happen (the row's look), and its verdict
  function eyesLines(B) {
    var rs = OG.eyesFor(B), E = window.DS && window.DS.EYES; if (!rs.length) return [];
    var FB = B.one.fb || (B.one.fb = fbGet()), out = [], k0 = (B.one.eyeK || 0) % rs.length;
    rs.forEach(function (id, k) {
      var f = FB[id] || {}, v = VERDICTS.filter(function (x) { return x[0] === f.v; })[0];
      // (11-15, the lanes desk, on Griz's "do the two more things": the row's one-line obj leads, as on Sylvia's card; its title under it in grey, the builders' note
      // (look) only where a row has no obj -- the card and situations.html keep the note folded)
      var obj = String(E[id].obj || '').trim();
      D.wrap('{o}YOUR EYE' + (rs.length > 1 ? ' ' + (k + 1) + '/' + rs.length : '') + ':{/} ' + (obj || E[id].title), COL - 12).forEach(function (l) { out.push(l); });
      D.wrap(obj ? String(E[id].title || '') : String(E[id].look || ''), COL - 12).forEach(function (l) { out.push('{g}' + l + '{/}'); });
      if (OG.card()) out.push((v ? '{y}' + v[1] + '{/}' : 'no verdict yet') + (k === k0 ? '  {y}V{/} her card  {y}N{/} note' : '')); // (from a card: answered on her card -- cardKey)
      else out.push((k === k0 ? '{y}V{/}: ' : '   ') + (v ? '{y}' + v[1] + '{/}' : 'no verdict yet') + (k === k0 ? '  {y}T{/} note' : '') + (k === k0 && rs.length > 1 ? '  {g}SHIFT+V next{/}' : ''));
      if (f.note) D.wrap('note: ' + f.note, COL - 12).forEach(function (l) { out.push('{g}' + l + '{/}'); }); // (his words with it, 10-28)
      out.push('');
    });
    return out;
  }
  function nextEyes(B) { // N: the next entry waiting on his eye, whatever its shelf (the row's own door, so its own flags too)
    var all = OG.galleryRows(); if (!all.length) { D.sfx('error'); return; }
    var w = waiting(B), pool = w.length ? w : all, here = OG.eyesFor(B), at = -1;
    pool.forEach(function (r, i) { if (here.indexOf(r.id) >= 0) at = i; });
    var r = pool[(at + 1) % pool.length];
    D.sfx('confirm'); OG.pending = r.q + carry(B);
  }
  function verdict(B, next) {
    var rs = OG.eyesFor(B); if (!rs.length) { D.sfx('error'); return; }
    var o = B.one; if (next) { o.eyeK = ((o.eyeK || 0) + 1) % rs.length; D.sfx('cursor'); return; }
    var id = rs[(o.eyeK || 0) % rs.length], FB = fbGet(), f = FB[id] = FB[id] || {}, order = VERDICTS.map(function (x) { return x[0]; }).concat(['']);
    f.v = order[(order.indexOf(f.v || '') + 1) % order.length]; f.at = new Date().toISOString();
    fbPut(FB); o.fb = FB; D.sfx('confirm');
    if (f.v === 'broken' || f.v === 'unclear') noteField(B, id); // (what broke, in his words, then and there)
  }
  // A NOTE WITH THE VERDICT (10-28, Griz: "i didn't see an option to type a note when marking it broken"): V onto broken or unclear opens a line over the column for
  // his words, T on any verdict; Enter or a click away keeps them (since 11-21 each keystroke too), Esc leaves the note as it was. The same store as situations.html's note, so SAVE carries it
  function noteField(B, id) {
    closeNote();
    var f0 = fbGet()[id] || {}, el = document.createElement('input');
    el.type = 'text'; el.value = f0.note || ''; el.placeholder = 'what you saw -- kept as you type; Enter keeps it, Esc leaves it as it was'; el.maxLength = 800;
    el.style.cssText = 'position:fixed;z-index:30;box-sizing:border-box;font:13px system-ui,sans-serif;padding:2px 5px;border:1px solid #c8a040;border-radius:3px;background:#14101e;color:#f0e8d8;outline:none;';
    var place = function () { var cv = D.canvas; if (!cv) return; var r = cv.getBoundingClientRect(), s = r.width / D.W; el.style.left = Math.round(r.left + 3 * s) + 'px'; el.style.top = Math.round(r.top + (STRIP + 1) * s) + 'px'; el.style.width = Math.round((COL - 6) * s) + 'px'; el.style.height = Math.max(20, Math.round(13 * s)) + 'px'; };
    var done = function (keep) {
      if (!OG.note || OG.note.el !== el) return;
      if (keep) { var F2 = fbGet(), g = F2[id] = F2[id] || {}; g.note = String(el.value || '').trim(); g.at = new Date().toISOString(); fbPut(F2); B.one.fb = F2; D.sfx('confirm'); }
      closeNote();
    };
    // (kept as he types -- 11-21, the shows-notes seat, the same fix as Sylvia's card line, js/tour.js: a reload or the browser's back with the line open dropped what was
    // typed; Griz, "note disappeared again." Esc still leaves the note as it was, the 10-28 rule: what the line opened with is put back)
    var putNote = function (s) { var F2 = fbGet(), g = F2[id] = F2[id] || {}; g.note = String(s || '').trim(); g.at = new Date().toISOString(); fbPut(F2); B.one.fb = F2; };
    el.addEventListener('input', function () { if (OG.note && OG.note.el === el) putNote(el.value); });
    el.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); done(true); } else if (e.key === 'Escape') { e.preventDefault(); if (OG.note && OG.note.el === el) putNote(f0.note || ''); done(false); } });
    el.addEventListener('blur', function () { done(true); });
    place(); document.body.appendChild(el); D.typing = true; D.input.held = {}; // (the V that opened it lifts while the field has the keys: let it go, or the next V is never a press)
    OG.note = { el: el, place: place, id: id, done: done };
    setTimeout(function () { try { el.focus(); } catch (e) { /* (no focus here: Enter still keeps it) */ } }, 0);
  }
  function closeNote() { var n = OG.note; if (!n) return; OG.note = null; D.typing = false; D.input.held = {}; try { n.el.remove(); } catch (e) { /* (gone) */ } }
  OG.noteField = noteField; OG.closeNote = closeNote; // (dev/bench16.js mode=keys1028)
  // SAVE: his ear file from the gallery (10-28, Griz: "I just 'marked' everything in rows - doesn't seem to give me a save a file for you option", then "the S
  // doesn't have to be S but we need a save button"): the box at the right of the YOUR EYE line, or S. The same file situations.html's Save writes (its savefb:
  // every noted row still on this device, the save before it, what is new since), so the fold takes it as one; its rows as situations.html builds them --
  // js/eyes.js's, and js/situations.js's where the page has them (the grid's has not: a story situation's note waits for situations.html's own Save)
  OG.earFile = function (now) {
    var FB = fbGet(), E = (window.DS && window.DS.EYES) || {}, S = (window.DS && window.DS.SITUATIONS) || {}, prev = null, rows = [];
    try { prev = localStorage.getItem('dsl-situations-lastsave'); } catch (e) { prev = null; }
    var noted = function (id) { var f = FB[id]; return !!(f && (f.v || String(f.note || '').trim())); };
    Object.keys(E).forEach(function (id) { if (noted(id)) rows.push({ id: id, s: E[id], pri: E[id].pri || 3, eyes: true }); });
    Object.keys(S).forEach(function (id) { if (noted(id)) rows.push({ id: id, s: S[id], pri: S[id].pri || 4, eyes: false }); });
    return { _readme: { what: 'Playtest feedback from situations.html: one verdict and note a row -- an eyes row (js/eyes.js: built, not yet seen) or a story situation (?at=<id>, js/situations.js).', fold_back: 'Fold every eyes row noted here that is still live in js/eyes.js (a folded row is already cut, so nothing folds twice; previous_save and new_since_last_save only hint at what is new -- RULED 10-15); a story situation note folds when its `at` is after the save of the last ear file folded. An eyes row noted at all is SEEN: a `seen` line in PATCHLOG.md with the note verbatim, and the row cut from js/eyes.js whatever the verdict (a fix that wants another look writes a fresh row). Broken and unclear become the fix list (in the lane its pt names); too hard / too easy are tuning; notes are the tester\'s words, verbatim.', saved_from: 'the one gallery (deep16/?gallery), its SAVE' },
      saved_at: now, previous_save: prev, items: rows.map(function (r) { var f = FB[r.id]; return { id: r.id, eyes: r.eyes, pri: r.pri, title: r.s.title, pt: r.s.pt, url: r.s.url || ('?at=' + r.id), verdict: f.v || '', note: f.note || '', at: f.at || '', new_since_last_save: !prev || (f.at || '') > prev }; }), game: OG.gameOf() };
  };
  // HIS GAME RIDES WITH THE FILE (12-05, Griz: "I need a way to bring sylvia's slot to you to parse when I save the other stuff, she'll be out of the game when it's done"):
  // the ear file carries the Sylvia's-moment slot (js/house.js H.saveSylvia, deep16.game.sylvia: the game as it stood at her booth) and the NOTES box's unsaved draft
  // (deep16.game.notes: 12-05 it held two notes of 11-30 that no save had carried), as this browser holds them -- for the desk to read, never folded. situations.html's
  // Save writes the same (its own copy of this, the page loading none of the game)
  OG.gameOf = function () {
    var get = function (k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } };
    var n = get('deep16.game.notes');
    return { sylvia: get('deep16.game.sylvia'), notes_draft: n && n.draft ? n.draft : null };
  };
  OG.earName = function (now) { var d = new Date(now), p = function (n) { return (n < 10 ? '0' : '') + n; }; return 'situations-ear-file-' + now.slice(0, 10) + '-' + p(d.getUTCHours()) + p(d.getUTCMinutes()) + 'Z.json'; }; // (situations.html's stampT)
  function saveEar(B) {
    var o = B.one, now = new Date().toISOString(), out = OG.earFile(now);
    if (!out.items.length && !out.game.sylvia) { D.sfx('error'); o.saved = { t: B.t, text: '{r}nothing marked yet{/}: V marks' }; return; } // (her slot alone is worth a file: OG.gameOf)
    try {
      var a = document.createElement('a'), url = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' }));
      a.href = url; a.download = OG.earName(now); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      localStorage.setItem('dsl-situations-lastsave', now);
    } catch (e) { D.sfx('error'); o.saved = { t: B.t, text: '{r}not saved{/}: situations.html' }; return; }
    var nu = out.items.filter(function (i) { return i.new_since_last_save; }).length;
    D.sfx('confirm'); o.saved = { t: B.t, text: '{y}SAVED{/} ' + out.items.length + ', ' + nu + ' new' }; // (the file lands where the browser puts downloads: play-records/ is his to move it to)
  }
  OG.save = saveEar; // (dev/bench16.js mode=keys1028)
  var SAVEW = 30; // (the SAVE box at the right of the YOUR EYE line)

  // ------------------------------------------------------------------ the list (L): the shelf's entries, or on CREATURES the bestiary
  function names(B) {
    var o = B.one, S = st(B);
    if (o.shelf === 'spells') return S.ids.map(function (id) { var sp = D.magic.data(id); return sp ? sp.name + (sp.level ? '  ' + sp.level : '  c') : id; });
    if (o.shelf === 'features') return S.ids.map(function (id) { var f = D.FEATURES && D.FEATURES[id]; return f ? f.name + '  ' + D.clsLabel(f.cls) + ' ' + f.lvl : id; });
    if (o.shelf === 'mascots') { var by = {}; ((D.mpgallery && D.mpgallery.ENTRIES) || []).forEach(function (e) { by[e.id] = e; }); return S.ids.map(function (id) { return by[id] ? by[id].name : id; }); }
    return OG.kinds().map(function (k) { return String(D.FOES[k].name || k); });
  }
  function current(B) {
    if (B.one.shelf !== 'creatures') return st(B).i;
    var f = B.rowGallery.foes && B.rowGallery.foes[0]; return f ? Math.max(0, OG.kinds().indexOf(f.rowKind || f.kind)) : 0;
  }
  function openList(B) {
    var o = B.one, ns = names(B), cur = current(B);
    o.listP.lines = ns.map(function (n, k) { return (k === cur ? '{y}> ' : '  ') + (k + 1) + ' ' + n + (k === cur ? '{/}' : ''); });
    o.listP.scroll = Math.max(0, cur - 4); o.list = true; D.sfx('confirm');
  }
  function pick(B, row) {
    var o = B.one, n = o.listP.lines.length; if (row < 0 || row >= n) return;
    o.list = false; D.sfx('confirm');
    if (o.shelf === 'creatures') { OG.pending = '?gallery&shelf=creatures&rows=' + OG.kinds()[row] + carry(B); return; }
    var S = st(B); S.i = row; if (o.shelf === 'spells') { S.up = 0; S.cl = null; } if (o.shelf === 'features') S.add = 0;
    restart(B);
  }

  // a click on a BY SLOT / BY LEVEL / BY THE CASTER'S LEVEL line (10-08, Griz: "whats to navigate 'by slot' since the arrows are busy - mouseclick doesn't seem
  // to do it"): the line's level read off its own text -- a run's first, "3rd-5th: ..." is the 3rd; a wrapped line's own start found above it
  function ladderAt(B, y) {
    var o = B.one; if (o.list) return null;
    var P = o.shelf === 'mascots' ? B.mpgallery.panel : o.panel, lines = eyesLines(B).concat(P.lines), i = Math.floor((y - STRIP - 3) / LH) + (P.scroll || 0);
    if (i < 0 || i >= lines.length) return null;
    var plain = function (l) { return window.DS && window.DS.stripCodes ? window.DS.stripCodes(String(l || '')) : String(l || '').replace(/\{[^}]*\}/g, ''); };
    var num = null, step = /^\s*>?\s*(\d+)(?:st|nd|rd|th)?(?:-\d+(?:st|nd|rd|th)?)?:/;
    for (var k = i; k >= 0; k--) {
      var t = plain(lines[k]), mm = step.exec(t);
      if (/^BY (SLOT|LEVEL|THE CASTER'S LEVEL)\s*$/.test(t.trim())) return num == null ? null : { n: num, by: t.trim() };
      if (mm) { if (num == null) num = +mm[1]; continue; }
      if (/^ {4}\S/.test(t)) continue; // (a wrapped line of a step)
      return null;
    }
    return null;
  }
  function jumpLevel(B, r) {
    var o = B.one, S = st(B);
    if (o.shelf === 'mascots') { if (r.n === S.L) { D.sfx('error'); return; } level(B, r.n - S.L); return; }
    if (o.shelf === 'spells') { if (r.by === 'BY SLOT') S.wantSlot = r.n; else S.cl = r.n; }
    else if (o.shelf === 'features') S.add = Math.max(0, r.n - ((S.lvAt || 0) - (S.add || 0)));
    else { D.sfx('error'); return; }
    D.sfx('cursor'); restart(B);
  }

  // ------------------------------------------------------------------ the keys, read every frame whether the shelf waits or plays (not under a prompt or the menu)
  function handle(B) {
    var o = B.one, m = I.mouse, over = !!(m.inside && m.x < COL), sh = o.shelf;
    if (over && m.click) {
      if (m.y < STRIP) { m.click = false; if (m.y >= 2 + 2 * LH) { if (m.x >= COL - SAVEW - 4) saveEar(B); else if (!cardKey(B, 'up')) nextEyes(B); } else shelf(B, (m.y < 2 + LH ? 0 : 2) + (m.x < COL / 2 ? 0 : 1)); return; }
      if (o.list && m.y < D.H - FOOT) { m.click = false; pick(B, Math.floor((m.y - STRIP - 2) / LH) + o.listP.scroll); return; }
      var lad = ladderAt(B, m.y); if (lad) { m.click = false; jumpLevel(B, lad); return; }
      // (a click on the little triangles, the top or the foot of the text, scrolls it a page; anywhere else on the column, nothing)
      var P = o.list ? o.listP : sh === 'mascots' ? B.mpgallery.panel : o.panel, topY = STRIP + 1, footY = D.H - FOOT;
      if (m.y < topY + LH) P.scroll -= Math.max(1, (P.rows || 10) - 2); else if (m.y >= footY - LH - 2 && m.y < footY) P.scroll += Math.max(1, (P.rows || 10) - 2);
      m.click = false; return;
    }
    if (over && m.wheel && (o.list || sh !== 'mascots')) { var P2 = o.list ? o.listP : o.panel; P2.scroll += m.wheel > 0 ? 3 : -3; m.wheel = 0; }
    for (var n = 1; n <= OG.SHELVES.length; n++) if (I.pressed('n' + n)) { shelf(B, n - 1); return; }
    if (I.pressed('list')) { if (o.list) { o.list = false; D.sfx('cursor'); } else openList(B); return; }
    if (I.pressed('b')) { if (o.list) { o.list = false; D.sfx('cursor'); } else if (o.from === 'pocket') location.href = location.pathname + '?pocket'; else cardKey(B, 'table'); return; }
    if (I.pressed('end')) { o.paused = !o.paused; D.sfx('cursor'); return; }
    if (o.paused) { if (I.repeat('bracketr')) frameStep(B, 1); else if (I.repeat('bracketl')) frameStep(B, -1); return; }
    if (I.pressed('verdict')) { if (!cardKey(B, 'up')) verdict(B, !!I.held.shift); return; }
    if (I.pressed('eyesnext')) { if (!cardKey(B, 'note')) nextEyes(B); return; }
    if (I.pressed('save')) { saveEar(B); return; }
    if (I.pressed('note') && cardKey(B, 'note')) return;
    if (I.pressed('note')) { var rsN = OG.eyesFor(B); if (!rsN.length) { D.sfx('error'); return; } noteField(B, rsN[(o.eyeK || 0) % rsN.length]); return; } // (T: a note on any verdict, 10-28) // (S: SAVE -- WASD's down too, so the level below waits while it is held)
    if (I.pressed('dice') && (sh === 'creatures' || sh === 'spells')) { var SD = st(B); SD.real = !SD.real; D.sfx('confirm'); restart(B); return; }
    var shift = !!I.held.shift, d = I.repeat('right') ? 1 : I.repeat('left') ? -1 : 0;
    if (d) { if (o.list) o.list = false; step(B, shift ? d * 10 : d); return; }
    var lv = I.repeat('up') ? 1 : I.repeat('down') && !I.held.save ? -1 : 0;
    if (lv) { level(B, lv); return; }
    var tn = I.repeat('turnr') || I.pressed('bumpr') ? 1 : I.repeat('turnl') || I.pressed('bumpl') ? -1 : 0;
    if (tn) { turn(B, tn); return; }
    if (I.pressed('a') || (m.click && !over && B.req)) {
      m.click = false;
      if (sh === 'creatures' && shift) B.rowGallery.bare = true;
      D.sfx('confirm'); restart(B);
    }
  }

  // ------------------------------------------------------------------ the picture: the column, the shelf's cards to its right
  function cardsRight(ctx, B, cards) { // (js/mpgallery.js's, for the shelves that have no column of their own)
    var y = 15, X0 = COL + 4, Wd = D.W - COL - 8;
    cards.forEach(function (c, i) {
      var lines = [], w = 0;
      c.lines.filter(function (l) { return l; }).forEach(function (l) { (D.textWidth(l) > Wd - 10 ? D.wrap(l, Wd - 10) : [l]).forEach(function (x) { lines.push(x); }); });
      lines.forEach(function (l) { w = Math.max(w, D.textWidth(l)); });
      w = Math.min(Wd, w + 10);
      var x = Math.round(X0 + (Wd - w) / 2), h = lines.length * LH + 5;
      var age = B.t - c.t0, fade = c.life - age < 30 ? (c.life - age) / 30 : 1;
      ctx.globalAlpha = (i === cards.length - 1 ? 1 : 0.6) * Math.max(0, fade);
      ctx.fillStyle = 'rgba(10,8,16,.86)'; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = D.PAL.ramps.silver[3]; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      lines.forEach(function (l, k) { D.text(ctx, l, x + 5, y + 3 + k * LH, D.PAL.ramps.bone[1]); });
      ctx.globalAlpha = 1;
      y += h + 2;
    });
  }
  function keyLines(B) {
    var o = B.one, S = st(B), sh = o.shelf;
    if (o.list) return ['Click one: there it is.', 'Wheel scrolls. L or X: back.', '1-4 a shelf'];
    var last = o.paused ? 'PAUSED  [ ] a frame  SPACE on' : 'L list  1-4 shelf  SPACE pause';
    if (sh === 'spells') { var sp = S && D.magic.data(S.ids[S.i]); return ['L/R spell  SHIFT ten  E again', (sp && !sp.level ? 'U/D caster level' : 'U/D the slot') + '  F dice: ' + (S && S.real ? 'fall' : 'pinned'), last]; }
    if (sh === 'features') return ['L/R feature  SHIFT ten  E again', "U/D the hero's level", last];
    if (sh === 'mascots') return ['L/R ability  SHIFT ten  E again', 'U/D the level (' + (S ? S.L : '') + ')', last];
    return ['L/R row  , . turn  E again', 'SHIFT+E bare  F dice: ' + (S && S.real ? 'as they fall' : 'pinned'), o.paused ? last : 'L creatures  1-4  SPACE pause'];
  }
  function column(ctx, B, P0) {
    var o = B.one, H = D.H, top = STRIP + 1, inner = H - top - FOOT - 2, rows = Math.max(1, Math.floor(inner / LH));
    var P = o.list ? o.listP : P0, lines = o.list ? P.lines : eyesLines(B).concat(P.lines), n = lines.length, maxS = Math.max(0, n - rows), bone = D.PAL.ramps.bone[1], rim = D.PAL.ramps.silver[3];
    P.scroll = Math.max(0, Math.min(maxS, P.scroll || 0)); P.rows = rows; P.maxS = maxS;
    ctx.save();
    ctx.fillStyle = 'rgba(10,8,16,.9)'; ctx.fillRect(0, 0, COL, H);
    ctx.strokeStyle = rim; ctx.strokeRect(0.5, 0.5, COL - 1, H - 1);
    OG.SHELVES.forEach(function (s, k) { D.text(ctx, (s.id === o.shelf ? '{y}' : '{g}') + (k + 1) + ' ' + s.name + '{/}', 5 + (k % 2) * (COL / 2), 2 + Math.floor(k / 2) * LH, bone); });
    if (OG.note) OG.note.place(); // (the note's line kept over the column as the window moves)
    var wt = waiting(B).length, all = OG.galleryRows().length, sv = o.saved && B.t - o.saved.t < 240 ? o.saved : null, ey = 2 + 2 * LH;
    var room = COL - SAVEW - 12, leaving = o.leaveAt && B.t - o.leaveAt < 150, says = sv ? [sv.text] : OG.card() ? (leaving ? ['{y}X{/} again: her table', '{y}X{/} again'] : ['{o}HER CARD{/}: {y}H{/} up  {y}X{/} table', '{o}CARD{/}: {y}H{/}  {y}X{/} table', '{y}H{/} card {y}X{/} table']) : all ?(wt ? ['{o}YOUR EYE{/}: ' + wt + ' left  {y}N{/} next', '{o}YOUR EYE{/}: ' + wt + '  {y}N{/} next', '{o}EYE{/}: ' + wt + ' left  {y}N{/}'] : ['{g}YOUR EYE: all ' + all + ' marked{/}', '{g}all ' + all + ' marked{/}']) : ['{g}YOUR EYE: none waiting{/}', '{g}none waiting{/}'];
    D.text(ctx, says.filter(function (t) { return D.textWidth(t) <= room; })[0] || says[says.length - 1], 5, ey, bone); // (the longest that clears the SAVE box)
    // SAVE (his ear file, as situations.html's Save): a box at the line's right, lit once anything is marked -- S the same
    var sx = COL - SAVEW - 4, lit = all > wt; ctx.fillStyle = lit ? 'rgba(60,38,8,.95)' : 'rgba(20,16,30,.92)'; ctx.fillRect(sx, ey - 2, SAVEW, LH + 1);
    ctx.strokeStyle = lit ? D.PAL.ramps.gold[3] : rim; ctx.strokeRect(sx + 0.5, ey - 1.5, SAVEW - 1, LH);
    D.text(ctx, (lit ? '{y}' : '{g}') + 'SAVE{/}', sx + SAVEW / 2, ey, bone, 'center');
    ctx.beginPath(); ctx.moveTo(1, STRIP - 0.5); ctx.lineTo(COL - 1, STRIP - 0.5); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.rect(0, top, COL, inner); ctx.clip();
    for (var k = 0; k < rows && P.scroll + k < n; k++) if (lines[P.scroll + k]) D.text(ctx, lines[P.scroll + k], 5, top + 2 + k * LH, bone);
    ctx.restore();
    // (more above or below: a small triangle, not a letter -- a 'v' read as the V key, 10-08)
    ctx.fillStyle = D.PAL.ramps.gold[3];
    if (P.scroll > 0) { ctx.beginPath(); ctx.moveTo(COL - 11, top + 7); ctx.lineTo(COL - 5, top + 7); ctx.lineTo(COL - 8, top + 3); ctx.fill(); }
    if (P.scroll < maxS) { var yb = H - FOOT - 4; ctx.beginPath(); ctx.moveTo(COL - 11, yb - 4); ctx.lineTo(COL - 5, yb - 4); ctx.lineTo(COL - 8, yb); ctx.fill(); }
    ctx.fillStyle = 'rgba(10,8,16,.96)'; ctx.fillRect(1, H - FOOT - 1, COL - 2, FOOT);
    ctx.strokeStyle = rim; ctx.beginPath(); ctx.moveTo(1, H - FOOT - 0.5); ctx.lineTo(COL - 1, H - FOOT - 0.5); ctx.stroke();
    keyLines(B).forEach(function (l, i) { D.text(ctx, '{g}' + D.keys(l) + '{/}', 4, H - FOOT + 1 + i * LH, bone); });
    ctx.restore();
    if (o.paused) D.text(ctx, '{y}PAUSED{/}', D.W - 40, 4, bone);
  }

  // ------------------------------------------------------------------ over a shelf's battle
  // THE REEL (2026-12-04, THE ASKING -- js/tour.js; Griz: "the battle plays then a pop-up (Does X (keep back) look right? (Yes, No, Replay) ... Then scene replays for the
  // next question"): on a card's page whose row asks, the creatures shelf plays the asked moves by itself -- each row its asks name (the row's `cues`; none named: the idle
  // and the walk) in the five drawn views, S, SE, E, NE and N (the other three their mirrors), held a beat past its length and named over the floor -- then tells her bar
  // the scene has played (T.played) and goes round again. A row or a turn of his own stops it: the shelf is his from there.
  var REEL_VIEWS = ['S', 'SE', 'E', 'NE', 'N'];
  function reelPlan(B) {
    var T = OG.card(), A = T && T.bar && T.bar.asking, R = B.rowGallery, F = (D.spr && D.spr.FACINGS) || [];
    if (!A || !R || !R.list || !R.list.length) return null;
    var cues = []; A.asks.forEach(function (a) { var c = a.cue && String(a.cue).toLowerCase(); if (c && cues.indexOf(c) < 0) cues.push(c); });
    var plan = [], add = function (c) { var i = -1; R.list.forEach(function (it, k) { if (i < 0 && it.row === c) i = k; }); if (i >= 0) REEL_VIEWS.forEach(function (f) { var fi = F.indexOf(f); if (fi >= 0) plan.push({ i: i, face: fi, row: c, f: f }); }); };
    cues.forEach(add); if (!plan.length) ['idle', 'walk'].forEach(add);
    return plan.length ? { plan: plan, k: -1, until: 0, laps: 0 } : null;
  }
  OG.reelPlan = reelPlan; // (the bench: dev/bench16.js mode=asking1204)
  // (THE MOMENT, later that day -- his "the pushback pop-up, show continues, shove pop-up - and all of that as one card", "replay taking back 10 seconds or whatever
  // parts of the scene show that move": a move's questions come up once its last view has played (T.moment), the reel waits on them (T.holding); R plays that
  // move's views again and asks again (T.replayer); what is left comes at the lap's end, T.played)
  function reelShow(B, k) {
    var o = B.one, r = o.reel, R = B.rowGallery, nx = r.plan[k], it = R.list[nx.i], sh = it && it.u && it.u.sheet, dur = (sh && D.spr.duration && D.spr.duration(sh, nx.row)) || 40;
    r.k = k; r.seq++; R.i = nx.i; R.face = nx.face; restart(B); r.until = B.t + Math.max(80, dur + 36);
  }
  function reelTick(B) {
    var o = B.one, R = B.rowGallery, T = OG.card(); if (o.reel === false) return;
    if (!o.reel) {
      if (!T || !R || !R.list || !R.list.length) return; o.reel = reelPlan(B) || false; if (!o.reel) return;
      o.reel.seq = 0;
      T.replayer = function (cue) { // (R on a move's question: its five views again, then the question)
        var rr = B.one.reel; if (!rr || D.battle !== B) return false;
        var at = -1; rr.plan.forEach(function (s, k) { if (at < 0 && s.row === cue) at = k; }); if (at < 0) return false;
        reelShow(B, at); return true;
      };
    }
    if (T && T.holding) return; // (a question up at a move's moment: the reel waits on it)
    var r = o.reel, cur = r.plan[r.k];
    if (cur && (R.i !== cur.i || R.face !== cur.face)) { o.reel = false; if (T) T.replayer = null; return; } // (he stepped or turned it himself)
    if (cur && B.t < r.until) return;
    if (cur && r.asked !== r.seq) { // (a move's last view done: its moment)
      r.asked = r.seq; var nx0 = r.plan[r.k + 1];
      if ((!nx0 || nx0.row !== cur.row) && T && T.moment && T.moment(cur.row)) return;
    }
    var k = r.k + 1; if (k >= r.plan.length) { k = 0; if (++r.laps === 1 && T && T.played) T.played('scene'); }
    reelShow(B, k);
  }
  OG.wrap = function (B, id, q) {
    var o = B.one = { shelf: id, req: OG.SHELVES.filter(function (s) { return s.id === id; })[0].req, q: q, wrapAt: COL - 12, list: false, paused: false,
      from: /[?&]from=pocket\b/.test(q) ? 'pocket' : null, panel: { lines: [], scroll: 0 }, listP: { lines: [], scroll: 0 }, head: null };
    if (id === 'creatures') { var rk = /[?&]rows=([a-z0-9,]+)/.exec(q); if (rk) OG.lastRows = rk[1]; }
    // the page's line under the screen says the gallery's keys, not a fight's (10-08, Griz: "Note the menu below the visible gallery")
    var hint = document.getElementById('hint');
    var byCard = /[?&]tour(row)?=/.test(q + (window.location.search || '')); // (her bar on this page: the keys answer on her card -- cardKey above)
    if (hint) hint.innerHTML = 'THE GALLERY &middot; LEFT/RIGHT the entry (SHIFT ten) &middot; UP/DOWN the slot or level, or click a BY line &middot; , . turn &middot; E again &middot; SPACE pause, [ ] a frame &middot; L list &middot; ' + (byCard ? 'H, V or a click on HER CARD: Sylvia\'s card up &middot; N or T a note on her card &middot; X twice her table' : 'N your eye &middot; V verdict &middot; T note') + ' &middot; S or SAVE your ear file &middot; F dice &middot; 1-4 or click a shelf &middot; WHEEL zoom' + (byCard ? '' : ' &middot; X back');
    var paint0 = B.paint, update0 = B.update;
    B.paint = function (ctx) {
      if (o.shelf === 'mascots') { paint0.apply(this, arguments); column(ctx, this, this.mpgallery.panel); return; } // (its own cards drawn right of the column already)
      var cs = this.cards, head = null, rest = [];
      cs.forEach(function (c) { if (c.id === 'gallery' || c.id === 'rows') head = c; else rest.push(c); });
      this.cards = [];
      try { paint0.apply(this, arguments); } finally { this.cards = cs; }
      cardsRight(ctx, this, rest);
      if (head !== o.head || (head && head.lines !== o.panel.lines)) { if (head !== o.head) o.panel.scroll = 0; o.head = head; o.panel.lines = head ? head.lines : []; }
      column(ctx, this, o.panel);
      var rl = o.reel && o.reel.plan[o.reel.k]; // (THE REEL's line over the floor: the move, the view, how far round)
      if (rl) D.text(ctx, '{y}' + rl.row.toUpperCase() + '{/}  facing ' + rl.f + '   {g}' + (o.reel.k + 1) + ' of ' + o.reel.plan.length + '{/}', COL + 8, 4, D.PAL.ramps.bone[1]);
    };
    B.update = function () {
      if (this.baking) return update0.apply(this, arguments);
      if (OG.pending) { var q2 = OG.pending; OG.pending = null; OG.go(q2); return; }
      if (!this.menu && (!this.req || this.req[o.req])) handle(this);
      if (OG.pending) return;
      if (o.shelf === 'creatures' && !o.paused) reelTick(this); // (THE REEL: a card's asked moves, played by themselves)
      if (o.paused) { D.ui.camera(this); return; } // (frozen: B.t holds, so every row holds its frame)
      return update0.apply(this, arguments);
    };
    return B;
  };

  // the shelves' own waits are answered above (the update): here only the camera, and the row gallery's prone clock (its get-up, js/show.js)
  var input0 = D.ui.input;
  D.ui.input = function (B, req) {
    var o = B && B.one;
    if (!o || !req || !req[o.req]) return input0(B, req);
    var R = B.rowGallery; if (o.shelf === 'creatures' && R && R.upAt && B.t >= R.upAt) { R.upAt = null; delete R.list[R.i].u.conds.prone; }
    var m = I.mouse; if (!(m.inside && m.x < COL)) D.ui.camera(B);
  };
  // the camera on a shelf without a column of its own: what it looks at, in the clear to the right of the column (js/mpgallery.js shifts its own)
  var look0 = D.iso.lookAt;
  D.iso.lookAt = function () {
    var r = look0.apply(this, arguments), B = D.battle;
    if (B && B.one && B.one.shelf !== 'mascots' && D.top && D.top() === B) D.iso.cam.x -= Math.round(COL / 2 / (D.iso.zoom || 1));
    return r;
  };
})();
