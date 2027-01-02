/* DRAGONSLEEP -- SWANN'S READING: the eyes rows (js/eyes.js) as a deck Sylvia Swann deals, six cards at a time, each card a door with a bar over it
   (11-11, the Swann tour seat, started by the lanes desk). His words: 11-10, "I think I'm going to need the coordinating seat to try to string together a
   walkthrough of what's on the eyerows, some kind of gamification. Loading up the situations page doesn't seem a good way to get me to do it. we've discussed
   sylvia as mission-seat teleport for similar before."; 11-11, on the desk's plan, "2 go"; on what a finished deck earns, "reduced frustration I imagine my dev
   team has given they've made all them eye rows"; on the PASS key, "4 yes".

   THE STORE is situations.html's own (its FKEY, one { v, note, at } a row, this device, this address): a card answered here is a row noted there, so his Save
   there, the one gallery's SAVE (deep16/js/onegallery.js OG.earFile) and her table's SAVE (deep16/js/swann.js) carry it in his ear file, and the fold takes it as
   ever -- CLAUDE.md's close: a noted row is a `seen` line with his note verbatim and is cut, whatever the verdict. PASS ("don't need to see it") is the note
   "passed": a noted row, so a pass cuts the row at the fold.
   THE DECK: the rows not yet noted on this device whose door the bar can ride (a deep16/ page, or tools/sheet-play.html: T.dealable), most wanted first (pri),
   then by place within a priority -- the biggest place first, every row of a place together (T.place: the inn's, the gallery's, the class floor's) -- the newest
   first within a place (situations.html's dated()); six at a time. Held on this device (DKEY) once dealt, so a card's door is the same card till the deck is done.
   The rows whose door is elsewhere (snoot-mode/, the first game's index.html, none) wait on the situations page; her table says how many.
   THE BAR (T.mount, any page with &tour=<card> on its address, this file and js/eyes.js loaded): her face, the deck's six as small cards, the card's title. Its
   card is UP on arrival -- what should happen (the row's look) over the top of the page, and every key the card's: 1 works, 2 broken, 3 unclear, 4 too hard,
   5 too easy (situations.html's five), N a note, P PASS, the arrows the deck's other cards; Enter or Esc lays it down (a click on the game too) and the page's
   keys are the game's again; H brings it back up. 2 and 3 open the note at once (what broke, in his words, then and there: the gallery's rule). An answer
   goes on to the next card face down; the last sends him to her table (deep16/?cards).
   THE CARD'S HEAD (11-15, the card-text seat, started by the lanes desk; his words: "review the situations page/syvia's deck. Particularly the text. Where you
   can, draft a version where what they want eyes on is a quest objective. ..."; then "that'll help so much, start a seat for the card text"): her line, then the
   row's `obj` -- one line, what to do and where, then what to judge -- as the headline, the row's title under it small, and the builders' note (the row's look
   and its pt) folded behind a toggle, shut on every card: a click on it, or B. A row with no obj is the card as before (its title, its note open). The bar's
   line, with the card down, is the obj too. */
'use strict';
(function () {
  var DS = window.DS = window.DS || {};
  var T = DS.TOUR = {};
  var FKEY = T.FKEY = 'dsl-situations-feedback:v1', DKEY = T.DKEY = 'dsl-swann-deck:v1', SWKEY = T.SWKEY = 'deep16.tester';
  T.PER = 6; T.PASS = 'passed';
  T.VERDICTS = [['works', 'works', '1'], ['broken', 'broken', '2'], ['unclear', 'unclear', '3'], ['hard', 'too hard', '4'], ['easy', 'too easy', '5']]; // (situations.html's five)
  T.COLORS = { works: '#2f6d8f', broken: '#8f2f1c', unclear: '#a8552a', hard: '#b8892a', easy: '#b8892a', pass: '#6a6478', note: '#4f7a5a' }; // (situations.html's chips)
  function get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { if (v == null) window.localStorage.removeItem(k); else window.localStorage.setItem(k, v); } catch (e) { /* (no store here: the mark is lost, the page goes on) */ } }
  T.fb = function () { try { return JSON.parse(get(FKEY) || '{}') || {}; } catch (e) { return {}; } };
  T.fbPut = function (FB) { put(FKEY, JSON.stringify(FB)); };
  T.noted = function (FB, id) { var f = FB[id]; return !!(f && (f.v || String(f.note || '').trim())); }; // (situations.html's noted())
  T.passed = function (FB, id) { var f = FB[id]; return !!(f && !f.v && String(f.note || '').trim() === T.PASS); };
  var me = document.currentScript && document.currentScript.src || '';
  T.root = me.replace(/js\/tour\.js(\?.*)?$/, ''); // (the site's root: every eyes door is written from it)

  // ------------------------------------------------------------------ the tester switch: her booth's READ THE CARDS (deep16/js/swann.js), never in the story.
  // On by her table's own door (deep16/?cards), &tester=1 on any address; off by &tester=0 or the switch on her table
  T.tester = function () { return get(SWKEY) === '1'; };
  T.setTester = function (on) { put(SWKEY, on ? '1' : null); };
  (function () { var m = /[?&]tester=([01])\b/.exec(window.location.search || ''); if (m) T.setTester(m[1] === '1'); })();

  // ------------------------------------------------------------------ the deck
  T.isTable = function (u) { return /^deep16\/\?cards\b/.test(String(u || '')); };
  T.scenes = function () { return (window.DS && window.DS.EYES_SCENES) || {}; }; // (rows that play in one scene together: js/eyes.js DS.EYES_SCENES, a card each -- THE ASKING below)
  T.door = function (r) { var sc = r && r.scene && T.scenes()[r.scene]; return String((sc && sc.url) || (r && r.url) || ''); }; // (a row's door: its scene's, or its own)
  T.dealable = function (r) { var u = T.door(r); return (/^deep16\/\?/.test(u) && !T.isTable(u)) || /^tools\/sheet-play\.html/.test(u); };
  var PLACES = { npc: 'the class floor', pocket: 'the Pocket DM', portraits: 'the keepers\' portraits', keepers: 'the keepers standing', gallery: 'the one gallery', rows: 'the one gallery',
    fxgallery: 'the one gallery', mpgallery: 'the one gallery', innshow: 'the Halfway Inn', fight: 'the fights', rulesshow: 'the rules, shown', hoursshow: 'Silverton\'s hours',
    restshow: 'the rests and the waits', world: 'the world map', at: 'the second game\'s situations', houseshow: 'the house\'s keepers', company: 'the Company', wetshow: 'the Wet', cradle: 'the Cradle',
    ladder: 'the ladders', runes: 'the runes', gameshow: 'the Game Show', nedshow: 'Ned\'s counter', services: 'Silverton\'s services', victoryshow: 'the victory panel', wagonshow: 'the wagon',
    skyshow: 'the Skylights', mpshow: 'the Mascots', broke: 'the broken card', keeperfight: 'the Keeper', isoshow: 'the floors on the diamonds', fresh: 'the title',
    solskaft: 'Sólskaft', stairshow: 'the drained stair', stairplay: 'the drained stair, in play', survivorsshow: 'the survivors\' talk', trueshow: 'the road south', grimshow: 'General Grimlock Grim', starsshow: 'the black egg' }; // (the shows a card opens on one beat: the split seat, 11-18)
  var GALLERY = { gallery: 1, rows: 1, fxgallery: 1, mpgallery: 1 };
  var ROAMS = { silverton: 'Silverton', warrens: 'the Warrens', glowseep: 'the Glowseep', galleries: 'the Guano Galleries', hex: 'the Hex', wet: 'the Wet' };
  T.place = function (url) {
    var u = String(url || '');
    if (/^tools\/sheet-play\.html/.test(u)) return { k: 'sheets', name: 'the sheet player' };
    var m = /^deep16\/\?([a-z0-9]+)(?:=([^&#]*))?/.exec(u); if (!m) return { k: 'elsewhere', name: 'off the grid' };
    var key = m[1], val = m[2] || '';
    if (key === 'roam') { var b = val.replace(/_.*$/, ''); return { k: 'roam:' + b, name: ROAMS[b] || b }; }
    if (key === 'show') return val === 'secondact' ? { k: 'secondact', name: 'the second act' } : { k: 'show', name: 'the test ground' };
    return { k: GALLERY[key] ? 'gallery' : key, name: PLACES[key] || key };
  };
  function dated(id) { var m = /-(\d{4})([a-z]?)$/.exec(id); return m ? (+m[1] + (+m[1] < 900 ? 1200 : 0)) * 30 + (m[2] ? m[2].charCodeAt(0) - 96 : 0) : 0; } // (situations.html's. An id says no year, and the list began in an October: a month before September is the year after's -- 2027-01-02, when -0102 was dealt as the oldest card of all; bench: mode=shelfask0102)
  // the order she deals in: the rows not yet noted whose door the bar rides, pri first, then by place (the biggest first -- counted over the whole list, noted or
  // not, so a place's leftovers are dealt next and not sent to the back), the newest first in a place
  T.order = function (E, FB) {
    E = E || DS.EYES || {}; FB = FB || T.fb();
    var rows = [], n = 0, size = {};
    Object.keys(E).forEach(function (id) {
      var r = E[id]; if (!T.dealable(r)) { n++; return; }
      var p = T.place(T.door(r)), k = (r.pri || 3) + '|' + p.k; size[k] = (size[k] || 0) + 1;
      if (!T.noted(FB, id)) rows.push({ id: id, pri: r.pri || 3, p: p, o: n, sc: r.scene || null }); n++;
    });
    rows.sort(function (a, b) {
      if (a.pri !== b.pri) return a.pri - b.pri;
      if (a.p.k !== b.p.k) return size[b.pri + '|' + b.p.k] - size[a.pri + '|' + a.p.k] || (a.p.k < b.p.k ? -1 : 1);
      return dated(b.id) - dated(a.id) || b.o - a.o;
    });
    var had = {}; // (a scene's rows are one card: the first of them dealt, the rest answered with it -- THE ASKING)
    return rows.filter(function (r) { if (!r.sc) return true; if (had[r.sc]) return false; had[r.sc] = 1; return true; }).map(function (r) { return r.id; });
  };
  T.deck = function () { try { var d = JSON.parse(get(DKEY) || 'null'); return d && d.ids && d.ids.length ? d : null; } catch (e) { return null; } };
  T.dealt = function () { try { var d = JSON.parse(get(DKEY) || 'null'); return (d && d.no) || 0; } catch (e) { return 0; } }; // (decks dealt on this device)
  T.deal = function (E, FB) {
    var ids = T.order(E, FB).slice(0, T.PER), d = { no: T.dealt() + 1, at: new Date().toISOString(), ids: ids, shown: [] };
    if (!ids.length) d.no--; // (nothing to deal: the count stands)
    put(DKEY, JSON.stringify(d)); return ids.length ? d : null;
  };
  T.keep = function (d) { put(DKEY, JSON.stringify(d)); }; // (her table's turned cards: d.shown)
  // each card: { id, k, row, gone (cut from js/eyes.js since the deal), up (answered: face up), v, note, pass }
  T.cards = function (d, E, FB) {
    E = E || DS.EYES || {}; FB = FB || T.fb();
    return (d ? d.ids : []).map(function (id, k) { var r = E[id], f = FB[id] || {}; return { id: id, k: k, row: r || null, gone: !r, up: !r || T.noted(FB, id), v: f.v || '', note: String(f.note || ''), pass: T.passed(FB, id) }; });
  };
  // the next card face down after card k (round the deck), or -1: every card is up
  T.nextCard = function (d, k, FB) {
    var cs = T.cards(d, null, FB), n = cs.length;
    for (var i = 1; i <= n; i++) { var c = cs[((k < 0 ? -1 : k) + i + n) % n]; if (!c.up) return c.k; }
    return -1;
  };
  T.done = function (d, FB) { return !!d && T.cards(d, null, FB).every(function (c) { return c.up; }); };
  // the owl's count: of every row in the list now, how many are noted on this device; and what is left to deal, and what waits on the situations page
  T.count = function (E, FB) {
    E = E || DS.EYES || {}; FB = FB || T.fb(); var ids = Object.keys(E);
    return { seen: ids.filter(function (id) { return T.noted(FB, id); }).length, all: ids.length, left: T.order(E, FB).length,
      elsewhere: ids.filter(function (id) { return !T.dealable(E[id]) && !T.isTable(E[id].url) && !T.noted(FB, id); }).length };
  };
  // ------------------------------------------------------------------ the answers, into situations.html's store
  function stamp(f) { f.at = new Date().toISOString(); }
  T.mark = function (id, v) { var FB = T.fb(), f = FB[id] = FB[id] || {}; f.v = v || ''; if (v && String(f.note || '').trim() === T.PASS) f.note = ''; stamp(f); T.fbPut(FB); return f; }; // (a verdict after a pass: he looked after all)
  T.note = function (id, text) { var FB = T.fb(), f = FB[id] = FB[id] || {}; f.note = String(text || '').trim(); stamp(f); T.fbPut(FB); return f; };
  T.pass = function (id) { var FB = T.fb(), f = FB[id] = FB[id] || {}; f.note = T.PASS; stamp(f); T.fbPut(FB); return f; };
  // ------------------------------------------------------------------ the walk (11-16 night, the lanes desk: Griz, "2 - card takes you to place, you complete all the arrows,
  // 50 xp and next card"): a row's `steps` seen on the floor (deep16/js/eyeswalk.js), kept per browser as the deck is: { <row id>: { done: [step indexes], xp: true once paid } }
  var WKEY = 'dsl-eyeswalk:v1';
  T.WALKED = '(walked every step, no note)'; // (E after every step seen: a note, so the deck goes on and the fold cuts the row -- his 11-13 "I walked past that with no note")
  T.walkAll = function () { try { return JSON.parse(get(WKEY) || '{}') || {}; } catch (e) { return {}; } };
  T.walk = function (id) { var w = T.walkAll()[id] || {}; w.done = w.done || []; return w; };
  T.walkPut = function (id, w) { var a = T.walkAll(); a[id] = w; put(WKEY, JSON.stringify(a)); if (T.bar && T.bar.el) draw(T.bar); };
  // the game that came to her booth (js/../deep16/js/swann.js: READ THE CARDS from a game in play, his slot): the one place a card's walk pays -- Griz, 11-16 night, "the only
  // thing that should carry back to the game for the player who enters via sylvia is the xp" (a card's door is a staged game: SAVE refuses, js/house.js H.saveTo). 12 hours good
  T.walkFrom = function () { var f = T.walkAll()._from; return f && f.slot != null && Date.now() - (f.at || 0) < 12 * 3600 * 1000 ? f.slot : null; };
  // what the cards earned that game, said when it is taken up again (T.walkTakeEarned; deep16/js/eyeswalk.js EW.welcome) -- 11-16 night, his "the 'leave' sylvias table didn't
  // hand off or notice of xp and hand off back to the game i talked to her with"
  T.walkEarn = function (each, how) { var a = T.walkAll(), f = a._from; if (!f) return; if (how === 'asked') f.asked = (f.asked || 0) + 1; else f.cards = (f.cards || 0) + 1; f.earned = (f.earned || 0) + (each || 0); put(WKEY, JSON.stringify(a)); };
  T.walkTakeEarned = function () { var a = T.walkAll(), f = a._from; if (!f || !(f.cards || f.asked)) return null; var r = { cards: f.cards || 0, asked: f.asked || 0, each: f.earned || 0 }; f.cards = 0; f.asked = 0; f.earned = 0; put(WKEY, JSON.stringify(a)); return r; };
  // EVERY CARD PAYS (2026-12-10, the card seat cards-1210; Griz: "Yes, pay every card", to the lanes desk's "Should every answered card pay its 50 XP, not just the walked
  // ones?"): a card answered to its end -- its asks, or a verdict -- pays its 50 once, whatever its kind, by the walk's own road (deep16/js/eyeswalk.js EW.pay, set here as
  // T.payHook): one pay a card, a scene's rows together; a card its walk paid already (or any of its rows) pays nothing more; a pass pays nothing; with no game at her booth
  // nothing is paid, as the walk's. Marked on the walk's store as the walk marks it (xp), `asked` beside it so the card never reads as walked. Returns EW.pay's, or null
  T.payHook = null;
  T.paidAny = function (ids) { var a = T.walkAll(); return (ids || []).some(function (id) { return a[id] && a[id].xp; }); };
  T.payCard = function (ids) {
    ids = (ids || []).filter(Boolean); if (!ids.length || !T.payHook || T.paidAny(ids)) return null;
    var r = T.payHook('asked'), a = T.walkAll();
    ids.forEach(function (id) { var w = a[id] || {}; w.done = w.done || []; w.xp = true; w.asked = true; a[id] = w; }); put(WKEY, JSON.stringify(a));
    return r;
  };
  T.setWalkFrom = function (slot) { var a = T.walkAll(); if (slot == null) delete a._from; else a._from = { slot: slot, at: Date.now() }; put(WKEY, JSON.stringify(a)); };
  T.walked = function () { var B = T.bar; if (!B) return; B.walked = true; if (B.el) raise(B); }; // (every step seen: her card up, E the next card)
  // THE ONE GALLERY OPENED FROM A CARD (the split seat, 11-18, on his 11-17 "wasn't sure what pressing 'n' inthe one gallery would do with regard to the card interface i was
  // trying to test"): the gallery's own N, V and T answer on her card, not on its own list -- N and T bring the card up with its note line open, V brings it up for 1-5
  // (deep16/js/onegallery.js); false with no card on this page
  T.cardUp = function (note) { var B = T.bar; if (!B || B.leaving || !B.row() || !B.row().r) return false; if (note) act(B, B.asking ? 'no' : 'note'); else raise(B); return true; };

  // ------------------------------------------------------------------ THE ASKING (2026-12-04, a Code tab he opened on the eyes rows and her card; Griz, from his seat:
  // "I'm loading up an eye rows card for two pike moves within 10 cards of me testing wall functions in which I had pike rows guys doing moves. There's 400 cards to
  // go."; then "With the pike and skeleton example, the battle plays then a pop-up (Does X (keep back) look right? (Yes, No, Replay) - with a notes box that pops up on
  // "No". Then scene replays for the next question. All questions answered finishes the card and flips the next one."; then "That's the build."):
  // a row's `asks` -- yes/no questions, Yes always right -- one at a time in a box over the game once the scene has played (T.played: a fight's end, js/battle.js
  // Battle.prototype.finish -- a show or a watched fight is a `scene`) or on H. Y yes, N no (a line for his words, Enter goes on), R the scene again. (The first cut
  // played the scene again for each next question; since his "game-engine pop-ups" later that day the scene plays once -- THE MOMENT below.) The last answer marks every
  // row of the card: works if all yes, broken if any no -- the noes in its note, his words after each question -- and the answers kept on the row's store as `asks`.
  // A row's `scene`: rows that play in one scene together (DS.EYES_SCENES[scene] in js/eyes.js: its url, the door), one card, each row's asks and its own verdict.
  var AKEY = T.AKEY = 'dsl-swann-asking:v1';
  function askText(a) { return String(Array.isArray(a) ? a[0] || '' : a || '').trim(); }
  // the card a dealt row makes: { id, key, ids (its scene's rows not yet noted, itself first), asks: [{ id, q, cue }], url }, or null for a row with no asks
  T.asking = function (id, E, FB) {
    E = E || DS.EYES || {}; FB = FB || T.fb(); var r = E[id]; if (!r) return null;
    var key = r.scene || null, ids = [id];
    if (key) Object.keys(E).forEach(function (k) { if (k !== id && E[k].scene === key && !T.noted(FB, k)) ids.push(k); });
    // (a question two rows of a scene share -- the dragger's and the Line Guard pikeman's "Does the PIKE RANK look right?" -- asked once, its answer each one's)
    var asks = [], byQ = {};
    ids.forEach(function (k) { var R = E[k]; (Array.isArray(R.asks) ? R.asks : []).forEach(function (a, i) {
      var q = askText(a), key = q.toLowerCase(); if (!q) return; if (byQ[key]) { byQ[key].ids.push(k); return; }
      asks.push(byQ[key] = { id: k, ids: [k], q: q, cue: (Array.isArray(R.cues) && R.cues[i]) || null, kind: R.kind || '' }); }); });
    var sc = key && T.scenes()[key]; // (a scene's own line over its questions: the rows' obj each name their old door)
    return asks.length ? { id: id, key: key, ids: ids, asks: asks, url: T.door(r), obj: String((sc && sc.obj) || '').trim() } : null;
  };
  // the asking held across the scene's replays: { id, i (the question now), ans: [{ a: 'yes'|'no', note }], self (the scene played itself), draft (a note being typed) }
  T.askState = function (id) { try { var s = JSON.parse(get(AKEY) || 'null'); return s && s.id === id && Array.isArray(s.ans) ? s : null; } catch (e) { return null; } };
  T.askPut = function (s) { put(AKEY, s ? JSON.stringify(s) : null); };
  // a door that plays by itself (a show, a watched fight, the one gallery's demonstrations): the card arrives down and the scene plays first. Any other arrives up: what
  // to do, and the first question, before he goes to do it. A door that signals a `scene` is taken to play itself from then on
  T.playsItself = function (u) { u = String(u || ''); return /[?&]watch\b/.test(u) || /^deep16\/\?(show|skyshow|parade|mpshow|gallery|rows|fxgallery|mpgallery|portraits|stairshow)\b/.test(u); }; // (portraits: the faces step by themselves on a card, deep16/js/counter.js C.autoFaces; stairshow: the scene opens itself and DONE brings the questions, deep16/js/stairshow.js)
  // THE MOMENT (2026-12-04, later; Griz, watching the first cut: "so, I was thinking game-engine pop-ups, for example when it's shown me all the pushbacks, the pushback
  // pop-up, show continues, shove pop-up - and all of that as one card"; then "right, with replay taking back 10 seconds or whatever parts of the scene show that move"):
  // ONE PLAY OF THE SCENE. The engine says when it has shown every play of a move the card asks about (T.moment: deep16/js/asking.js in a show, deep16/js/onegallery.js
  // THE REEL); the fight is held (T.holding) and that move's questions come up there; answered, the scene goes on. R puts back the parts of the scene that showed
  // that move (T.replayer, the page's own) and asks again where it stood. What no moment asked -- a question about the whole figure, a move the floor never showed --
  // comes when the scene has played (T.played), one after another. A door his hands work: H brings the questions up, one after another. No scene played twice.
  T.holding = false;
  T.replayer = null; // (set by the page whose scene can put a move back: function (cue) -> true if it will, and it calls T.moment(cue) again when done)
  function unanswered(B) { var A = B.asking, s = B.ask, out = []; if (A && s) A.asks.forEach(function (q, i) { if (!s.ans[i]) out.push(i); }); return out; }
  T.cues = function () { var B = T.bar, out = []; if (!B || !B.asking || B.leaving) return out; unanswered(B).forEach(function (i) { var c = B.asking.asks[i].cue; c = c && String(c).toLowerCase(); if (c && out.indexOf(c) < 0) out.push(c); }); return out; };
  T.moment = function (cue) {
    var B = T.bar; if (!B || !B.asking || B.leaving || !B.ask) return false;
    cue = String(cue || '').toLowerCase();
    var mine = unanswered(B).filter(function (i) { return String(B.asking.asks[i].cue || '').toLowerCase() === cue; });
    if (!mine.length) return false;
    B.momentQ = mine; B.ask.i = mine[0]; B.replaying = null; T.holding = true; T.askPut(B.ask);
    raise(B); return true;
  };
  // the scene has played: what is left asked now, one after another (once a page -- a demonstration that loops calls it again) -- what: 'scene' (it played itself), 'done'
  T.played = function (what) {
    var B = T.bar; if (!B || B.leaving || !B.d || !B.row() || !B.row().r) return false;
    if (what === 'scene' && B.ask && !B.ask.self) { B.ask.self = true; T.askPut(B.ask); }
    if (B.playedOnce) return false; B.playedOnce = true; B.atEnd = true;
    if (B.asking) { var left = unanswered(B); if (!left.length) return false; B.momentQ = null; B.ask.i = left[0]; }
    if (!B.up) raise(B); return true;
  };
  function askAnswer(B, a, note) {
    var s = B.ask, A = B.asking; if (!A || !s || s.i < 0 || s.i >= A.asks.length || s.ans[s.i]) return;
    s.ans[s.i] = { a: a, note: a === 'no' ? String(note || '').trim() : '' }; s.draft = ''; B.noting = null;
    var left = unanswered(B);
    if (!left.length) { T.holding = false; askFinish(B); return; }
    if (B.momentQ) { // (a moment's questions: the next of them, else the scene goes on)
      B.momentQ = B.momentQ.filter(function (i) { return !s.ans[i]; });
      if (B.momentQ.length) { s.i = B.momentQ[0]; T.askPut(s); draw(B); return; }
      B.momentQ = null; T.holding = false; s.i = left[0]; T.askPut(s); lower(B); return;
    }
    s.i = left[0]; T.askPut(s); draw(B); // (the scene played, or a door his hands work: the next at once)
  }
  function askFinish(B) {
    var s = B.ask, A = B.asking, FB = T.fb();
    A.ids.forEach(function (id) {
      var mine = []; A.asks.forEach(function (q, i) { if (q.ids.indexOf(id) >= 0) mine.push({ q: q.q, a: (s.ans[i] || {}).a || '', note: (s.ans[i] || {}).note || '' }); });
      if (!mine.length) return;
      var noes = mine.filter(function (x) { return x.a === 'no'; }), f = FB[id] = FB[id] || {};
      f.v = noes.length ? 'broken' : 'works';
      f.note = noes.map(function (x) { return x.q + ' No' + (x.note ? ': ' + x.note : '.'); }).join(' | ');
      f.asks = mine; stamp(f);
    });
    T.fbPut(FB); T.askPut(null);
    answered(B, 'asked', T.payCard(A.ids)); // (answered to its end: the card's 50 XP to the game at her booth -- 12-10, "Yes, pay every card")
  }
  function askPass(B) { T.holding = false; B.asking.ids.forEach(function (id) { T.pass(id); }); T.askPut(null); answered(B, 'pass'); }
  // R: the parts of the scene that showed this move put back (the page's replayer), then the question again where it stood; with no replayer for it -- no move to
  // watch, or a scene that cannot put one back -- the whole scene again from the top, the answers kept
  function askReplay(B) {
    var s = B.ask, q = B.asking && s && B.asking.asks[s.i], cue = q && q.cue && String(q.cue).toLowerCase();
    if (cue && typeof T.replayer === 'function') {
      T.holding = false; B.momentQ = null; B.replaying = cue; T.askPut(s);
      var ok = false; try { ok = !!T.replayer(cue); } catch (e) { ok = false; }
      if (ok) { lower(B); return; }
      B.replaying = null;
    }
    if (s) T.askPut(s); B.card.className = 'down'; B.leaving = true; B.el.querySelector('.t').innerHTML = '<b>the scene again</b>'; go(window.location.href);
  }
  // ------------------------------------------------------------------ the doors
  T.cardHref = function (row, k) { var u = T.door(row); return T.root + u + (u.indexOf('?') >= 0 ? '&' : '?') + 'tour=' + (k + 1); };
  T.tableHref = function () { return T.root + 'deep16/?cards'; };
  T.navDelay = 450; // (the answer shown in the bar a beat, then the door: 0 goes at once -- the bench)
  T.nav = function (href) { window.location.href = href; };
  function go(href) { if (T.navDelay) setTimeout(function () { T.nav(href); }, T.navDelay); else T.nav(href); }
  // after card k: the next face-down card's door, or her table
  T.onFrom = function (d, k) { var nx = T.nextCard(d, k); return nx < 0 ? T.tableHref() : T.cardHref((DS.EYES || {})[d.ids[nx]], nx); };

  // ------------------------------------------------------------------ her words (the seat's drafts, the no-stubs law; invented.json swann-cards-1111, fold `game`)
  T.LINES = {
    first: 'Six cards. Each one is a door your builders left open for you. Walk through, tell the owl what you saw, and come back to my table.',
    deal: 'Six more. A door each, and the owl wants to know.',
    back: 'Not done. {n} still face down.',
    // a deck's end: nothing won but this (11-11, Griz: "reduced frustration I imagine my dev team has given they've made all them eye rows")
    end: ['Six face up. Somewhere a builder who made one of these just stopped wondering whether anybody would look.',
      'That\'s the deck. Six fewer questions keeping your builders up at night.',
      'All read. The ones who built these were half sure nobody ever would. Now they know.',
      'Done. Every card made for you, turned over by you. That\'s a weight off a workshop.',
      'Six more answered. The workshop breathes a little easier every time you sit down here.'],
    empty: 'The deck\'s empty. The owl has seen every card I hold. Go and play something nobody built for you to check.',
    elsewhere: 'And {n} aren\'t mine to deal: their doors open off the grid. The situations page has them.',
    booth: 'Not the cup. The cards -- the ones your builders left for you.',
    leave: 'The cards open their own doors: this walk isn\'t kept when you go. Save first if you want it.',
    owl: 'The owl has seen {seen} of {all}.',
    card: ['First card.', 'Second card.', 'Third card.', 'Fourth card.', 'Fifth card.', 'Last card.'],
    none: 'No deck in hand. My table deals one.'
  };
  T.endLine = function (no) { var L = T.LINES.end; return L[((no || 1) - 1) % L.length]; };
  T.owl = function (c) { return T.LINES.owl.replace('{seen}', c.seen).replace('{all}', c.all); };

  // ------------------------------------------------------------------ THE BAR
  var CSS = '#swann-bar{position:fixed;top:0;left:0;right:0;z-index:40;height:40px;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:0 8px;' +
    'background:linear-gradient(#24143a,#160c26);border-bottom:1px solid #c8a040;font:13px/1.3 system-ui,sans-serif;color:#f0e8d8;-webkit-user-select:none;user-select:none}' +
    '#swann-bar canvas{width:50px;height:36px;flex:none;cursor:pointer}' +
    '#swann-bar .deck{display:flex;gap:3px;flex:none}' +
    '#swann-bar .deck i{display:block;width:10px;height:14px;border:1px solid #c8a040;border-radius:2px;background:#3a2058;cursor:pointer;box-sizing:border-box}' +
    '#swann-bar .deck i.here{outline:2px solid #f8d878;outline-offset:1px}' +
    '#swann-bar .t{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}' +
    '#swann-bar .t b{color:#f8d878;font-weight:600}' +
    '#swann-bar .t .pl{color:#b8a8d0}' +
    '#swann-bar button{background:#1c1230;border:1px solid #6a5488;color:#f0e8d8;border-radius:5px;padding:2px 7px;font:12px system-ui,sans-serif;cursor:pointer;flex:none}' +
    '#swann-bar button:hover{border-color:#f8d878}' +
    '#swann-bar button.on{background:#f0e8d8;color:#1c1230}' +
    '#swann-card{position:fixed;top:40px;left:0;right:0;z-index:39;max-height:56vh;overflow:auto;box-sizing:border-box;padding:8px 16px 10px 66px;' +
    'background:rgba(22,12,38,.97);border-bottom:1px solid #6a5488;font:14px/1.45 system-ui,sans-serif;color:#f0e8d8}' +
    '#swann-card .her{color:#f8d878;font-style:italic;margin:0 0 3px}' +
    '#swann-card h2{font:600 16px/1.35 system-ui,sans-serif;margin:0 0 3px;max-width:52em}' +
    '#swann-card .ttl{font-size:12px;color:#b8a8d0;margin:0 0 5px}' + // (the row's title, under the obj: 11-15)
    '#swann-card .bn{background:none;border:0;padding:0;margin:0 0 6px;color:#c8a040;font:12px system-ui,sans-serif;cursor:pointer}' +
    '#swann-card .bn:hover{color:#f8d878}' +
    '#swann-card .bnote{border-left:2px solid #6a5488;padding-left:10px;margin:0 0 6px}' +
    '#swann-card .look{margin:0 0 6px;max-width:62em}' +
    '#swann-card .pt{font-size:12px;color:#9a8eb0;margin:0 0 6px}' +
    '#swann-card .now{font-size:13px;margin:0 0 6px}' +
    '#swann-card .keys{font-size:12px;color:#b8a8d0}' +
    '#swann-card .keys kbd{font:600 11px ui-monospace,Consolas,monospace;background:#f0e8d8;color:#1c1230;border-radius:3px;padding:0 4px;margin:0 2px 0 6px}' +
    '#swann-card input{width:100%;max-width:56em;box-sizing:border-box;font:14px system-ui,sans-serif;padding:4px 7px;margin:2px 0 6px;border:1px solid #c8a040;border-radius:4px;background:#100a1c;color:#f0e8d8;outline:none}' +
    '#swann-card.down{display:none}' +
    // THE ASKING's box: over the game's middle, the question big, Yes / No / Replay under it (12-04)
    '#swann-card.ask{top:50%;left:50%;right:auto;transform:translate(-50%,-50%);width:min(640px,92vw);max-height:76vh;padding:12px 18px;border:1px solid #c8a040;border-radius:8px;box-shadow:0 12px 44px rgba(0,0,0,.65)}' +
    '#swann-card .qn{display:inline-block;font:600 12px/1.6 system-ui,sans-serif;color:#1c1230;background:#c8a040;border-radius:3px;padding:0 6px;margin-right:8px;vertical-align:3px}' +
    '#swann-card .ask-b{margin:8px 0 8px}' +
    '#swann-card .ask-b button{font:600 15px system-ui,sans-serif;padding:6px 18px;margin-right:10px;border-radius:5px;border:1px solid #6a5488;background:#1c1230;color:#f0e8d8;cursor:pointer}' +
    '#swann-card .ask-b button.y{border-color:#4f9fc8}#swann-card .ask-b button.n{border-color:#c8553a}#swann-card .ask-b button:hover{border-color:#f8d878}' +
    '#swann-card .got{font-size:12px;color:#b8a8d0;margin:0 0 5px}#swann-card .got b{color:#f0e8d8;font-weight:600}';
  var ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'last'];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function vName(v) { var x = T.VERDICTS.filter(function (q) { return q[0] === v; })[0]; return x ? x[1] : ''; }
  T.head = function (r) { return r ? String(r.obj || '').trim() || r.title || '' : ''; }; // (a row's headline: its obj, else its title -- 11-15)
  // her face: the idle's first frame of her talking portrait (deep16/art/pt_sylvia.png), head and owl
  function face(cv) {
    var sh = window.D16 && window.D16.SHEETS && window.D16.SHEETS.pt_sylvia, src = T.root + 'deep16/' + (sh ? sh.image : 'art/pt_sylvia.png');
    var im = new Image(); im.onload = function () { var x = cv.getContext('2d'); x.imageSmoothingEnabled = true; x.clearRect(0, 0, cv.width, cv.height); x.drawImage(im, 38, 0, 112, 81, 0, 0, cv.width, cv.height); };
    im.src = src;
  }
  // T.mount(k): the bar for the dealt deck's card k (0-based) over this page; o.deck a deck to use in place of the one held (the bench)
  T.mount = function (k, o) {
    o = o || {};
    if (T.bar) T.unmount();
    var d = o.deck || T.deck(), E = DS.EYES || {}, B = { k: k, up: true, noting: null, d: d };
    T.bar = B;
    // THE ASKING: a card whose row (or scene) has asks -- arriving down on a door that plays itself, the question held across the scene's replays
    var id0 = d && d.ids[k]; B.asking = id0 && E[id0] ? T.asking(id0, E) : null;
    if (B.asking) {
      B.ask = T.askState(id0); if (!B.ask) B.ask = { id: id0, i: 0, ans: [], self: false, draft: '' };
      var left0 = unanswered(B); if (!left0.length) { B.ask = { id: id0, i: 0, ans: [], self: false, draft: '' }; left0 = unanswered(B); }
      B.ask.i = left0[0]; T.holding = false; T.replayer = null; // (the first question not yet answered; a page's own replayer is set by the page)
      var R0 = E[id0], glides = R0.kind === 'places' && !R0.walk && Array.isArray(R0.steps) && R0.steps.length > 0; // (a place's walk the camera glides: deep16/js/eyeswalk.js THE GLIDE; a `walk` row is his feet's -- up, what to do)
      B.up = !(B.ask.self || glides || T.playsItself(B.asking.url));
    }
    var st = document.createElement('style'); st.id = 'swann-css'; st.textContent = CSS; document.head.appendChild(st);
    var bar = B.el = document.createElement('div'); bar.id = 'swann-bar';
    var card = B.card = document.createElement('div'); card.id = 'swann-card';
    document.body.appendChild(bar); document.body.appendChild(card);
    // room for the bar: the page pushed down under it, and DEEP16's canvas fit to what is left (deep16/js/core.js D.fit: D.barH)
    B.pad0 = document.body.style.paddingTop; B.box0 = document.body.style.boxSizing;
    document.body.style.paddingTop = '40px'; document.body.style.boxSizing = 'border-box';
    var D = window.D16; if (D) { D.barH = 40; if (D.canvas && D.fit) D.fit(); }
    B.row = function () { var id = B.d && B.d.ids[B.k]; return id ? { id: id, r: E[id] || null } : null; };
    B.draw = function () { draw(B); };
    B.keyH = function (e) { keydown(B, e); };
    B.keyU = function (e) { if (!B.up || B.noting || e.target === (B.noting && B.noting.el)) return; e.stopImmediatePropagation(); };
    B.click = function (e) { if (B.up && D && D.canvas && e.target === D.canvas) lower(B); };
    window.addEventListener('keydown', B.keyH, true); window.addEventListener('keyup', B.keyU, true); window.addEventListener('mousedown', B.click, true);
    B.leave = function () { keepTyped(B); }; window.addEventListener('pagehide', B.leave); window.addEventListener('beforeunload', B.leave); // (the page left with the line open: a reload, back, LEAVE)
    bar.addEventListener('click', function (e) { barClick(B, e); });
    card.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-k]'); if (b) act(B, b.getAttribute('data-k')); });
    draw(B);
    if (D && D.input) { D.input.held = {}; D.input.clear(); }
    return B;
  };
  T.unmount = function () {
    var B = T.bar; if (!B) return; T.bar = null; T.holding = false; T.replayer = null;
    window.removeEventListener('keydown', B.keyH, true); window.removeEventListener('keyup', B.keyU, true); window.removeEventListener('mousedown', B.click, true);
    keepTyped(B); window.removeEventListener('pagehide', B.leave); window.removeEventListener('beforeunload', B.leave);
    [B.el, B.card, document.getElementById('swann-css')].forEach(function (e) { if (e && e.parentNode) e.parentNode.removeChild(e); });
    document.body.style.paddingTop = B.pad0; document.body.style.boxSizing = B.box0;
    var D = window.D16; if (D) { D.barH = 0; if (D.canvas && D.fit) D.fit(); }
  };
  function draw(B) {
    var FB = T.fb(), cs = T.cards(B.d, null, FB), here = B.row(), r = here && here.r, f = (here && FB[here.id]) || {}, p = r ? T.place(T.door(r)) : null, n = cs.length; // (the place its door opens: a scene's, else its own)
    var deck = cs.map(function (c, i) { var col = !c.up ? '' : c.pass ? T.COLORS.pass : c.v ? T.COLORS[c.v] : T.COLORS.note; return '<i data-card="' + i + '"' + (i === B.k ? ' class="here"' : '') + ' title="' + esc((c.row ? T.head(c.row) : 'cut since the deal') + (c.up ? ' -- ' + (c.pass ? 'passed' : vName(c.v) || 'noted') : '')) + '"' + (col ? ' style="background:' + col + '"' : '') + '></i>'; }).join('');
    if (B.asking && r) { drawAsk(B, deck, here, r, p, n); return; } // (THE ASKING: the question box)
    var title = !B.d ? esc(T.LINES.none) : !r ? 'This card was cut from the list since the deal.' : '<b>CARD ' + (B.k + 1) + '/' + n + '</b> <span class="pl">' + esc(p.name) + '</span> &middot; ' + esc(T.head(r));
    var keys = T.VERDICTS.slice(0, 3).map(function (v) { return '<button data-k="' + v[0] + '"' + (f.v === v[0] ? ' class="on"' : '') + ' title="' + v[1] + '">' + v[2] + ' ' + v[1] + '</button>'; }).join('') +
      '<button data-k="note" title="a note in your words">N note</button><button data-k="pass" title="don\'t need to see it"' + (T.passed(FB, here && here.id) ? ' class="on"' : '') + '>P pass</button>' +
      '<button data-k="card" title="H: the card up or down">' + (B.up ? '▴' : '▾ H') + '</button><button data-k="table" title="her table">table</button>';
    B.el.innerHTML = '<canvas width="100" height="72" title="Sylvia Swann"></canvas><span class="deck">' + deck + '</span><span class="t">' + title + '</span>' + (B.d && r ? keys : '<button data-k="table">her table</button>');
    face(B.el.querySelector('canvas'));
    B.card.className = B.up && B.d && r ? '' : 'down';
    if (!(B.up && B.d && r)) { B.card.innerHTML = ''; return; }
    var now = (f.v ? 'Marked: <b>' + esc(vName(f.v)) + '</b>' : '') + (String(f.note || '').trim() ? (f.v ? ' &middot; ' : '') + 'note: ' + esc(f.note) : '');
    // the obj leads, the title under it small, the builders' note shut till a click or B (11-15); a row with no obj: its title, its note open, as before
    var obj = String(r.obj || '').trim(), open = obj ? !!B.noteOpen : true;
    var note = '<p class="look">' + esc(r.look || '') + '</p><p class="pt">' + esc(r.pt || '') + '</p>';
    // the walk: each step ticked as it is seen, the floor named where it is another's; every step seen, the 50 XP said and E the next card (deep16/js/eyeswalk.js)
    var steps = Array.isArray(r.steps) && r.steps.length ? r.steps : null, wk = steps ? T.walk(here.id) : null;
    if (wk && wk.xp && !wk.asked) B.walked = true; // (paid by its answer, 12-10, not its walk: not walked)
    if (steps) now += (now ? '</p><p class="now">' : '') + '<b>WALK AND LOOK</b> ' + wk.done.length + '/' + steps.length + ': ' + steps.map(function (s, i) { return (wk.done.indexOf(i) >= 0 ? '&#10003; ' : '&#9675; ') + esc(s[3]) + ' <span class="pl">(' + esc(s[0]) + ' ' + s[1] + ',' + s[2] + ')</span>'; }).join(' &middot; ') +
      (B.walked ? '</p><p class="now"><b>Every step seen' + (T.walkFrom() != null ? ': 50 XP to each one standing in your game.' : '.') + '</b> <kbd>E</kbd> the next card, or answer as ever.' : '');
    B.card.innerHTML = '<p class="her">' + esc((T.LINES.card[B.k] || ('Card ' + (B.k + 1) + '.')) + ' ' + cap(p.name) + '.') + '</p><h2>' + esc(obj || r.title) + '</h2>' +
      (obj ? '<p class="ttl">' + esc(r.title) + '</p><button class="bn" data-k="bnote" title="B: the builders\' note, open or shut">' + (open ? '&#9662;' : '&#9656;') + ' the builders\' note</button>' + (open ? '<div class="bnote">' + note + '</div>' : '') : note) +
      (now ? '<p class="now">' + now + '</p>' : '') +
      (B.noting ? '<input id="swann-note" type="text" maxlength="800" autocomplete="off" placeholder="what you saw -- kept as you type; Enter goes on, Esc closes the line">' : '') +
      '<p class="keys">' + T.VERDICTS.map(function (v) { return '<kbd>' + v[2] + '</kbd>' + v[1]; }).join(' ') + ' <kbd>N</kbd>a note <kbd>P</kbd>pass (don\'t need to see it) <kbd>&larr;</kbd><kbd>&rarr;</kbd>the other cards' + (obj ? ' <kbd>B</kbd>the builders\' note' : '') +
      ' <kbd>Enter</kbd>lay the card down and look (<kbd>H</kbd>brings it back)</p>';
    if (B.noting) noteField(B);
  }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  // THE ASKING's bar and box: down, the bar says what to watch for; up, the question, Yes / No / Replay, the answers so far, the walk where the row has one
  function drawAsk(B, deck, here, r, p, n) {
    var A = B.asking, s = B.ask, m = A.asks.length, i = Math.min(s.i, m - 1), q = A.asks[i], E = DS.EYES || {};
    // (down: how far, and how the questions come -- at each move's moment where the scene shows moves, else when he brings them up; a replay named)
    var done = s.ans.filter(function (x) { return !!x; }).length, cued = A.asks.some(function (x) { return !!x.cue; });
    var title = '<b>CARD ' + (B.k + 1) + '/' + n + '</b> <span class="pl">' + esc(p.name) + '</span> &middot; ' + (B.up ? esc(A.obj || T.head(r)) :
      B.replaying ? '<b>REPLAY</b>: ' + esc(String(B.replaying).toUpperCase()) + ' &middot; <span class="pl">its question comes back after it</span>' :
      (m > 1 ? done + ' of ' + m + ' answered &middot; ' : '') + (cued && T.playsItself(A.url) ? 'each question comes up as the scene shows its move' : 'next: ' + esc(q.q)) + ' &middot; <span class="pl">H to answer now</span>');
    var keys = '<button data-k="yes" title="Y: yes, it\'s right">Y yes</button><button data-k="no" title="N: no -- a line for what\'s off">N no</button><button data-k="replay" title="R: the scene again">R replay</button>' +
      '<button data-k="pass" title="don\'t need to see it">P pass</button><button data-k="card" title="H: the question up or down">' + (B.up ? '▴' : '▾ H') + '</button><button data-k="table" title="her table">table</button>';
    B.el.innerHTML = '<canvas width="100" height="72" title="Sylvia Swann"></canvas><span class="deck">' + deck + '</span><span class="t">' + title + '</span>' + keys;
    face(B.el.querySelector('canvas'));
    B.card.className = B.up ? 'ask' : 'down';
    if (!B.up) { B.card.innerHTML = ''; return; }
    var got = s.ans.map(function (x, j) { return '<p class="got">' + (x.a === 'yes' ? '&#10003;' : '&#10007;') + ' ' + esc(A.asks[j] ? A.asks[j].q : '') + ' <b>' + esc(x.a) + '</b>' + (x.note ? ': ' + esc(x.note) : '') + '</p>'; }).join('');
    var many = A.ids.length > 1, open = !!B.noteOpen;
    var notes = A.ids.map(function (id) { var R = E[id] || {}; return '<p class="look">' + (many ? '<b>' + esc(R.title || id) + '</b> ' : '') + esc(R.look || '') + '</p><p class="pt">' + esc(R.pt || '') + '</p>'; }).join('');
    var steps = Array.isArray(r.steps) && r.steps.length ? r.steps : null, wk = steps ? T.walk(here.id) : null, walk = '';
    if (steps) walk = '<p class="now"><b>WALK AND LOOK</b> ' + wk.done.length + '/' + steps.length + ': ' + steps.map(function (st, j) { return (wk.done.indexOf(j) >= 0 ? '&#10003; ' : '&#9675; ') + esc(st[3]) + ' <span class="pl">(' + esc(st[0]) + ' ' + st[1] + ',' + st[2] + ')</span>'; }).join(' &middot; ') + '</p>';
    B.card.innerHTML = '<p class="her">' + esc((T.LINES.card[B.k] || ('Card ' + (B.k + 1) + '.')) + ' ' + cap(p.name) + '.') + '</p>' +
      '<p class="ttl">' + esc(A.obj || T.head(r)) + '</p>' + walk + got +
      '<h2>' + (m > 1 ? '<span class="qn">' + (i + 1) + ' of ' + m + '</span>' : '') + esc(q.q) + '</h2>' +
      (B.noting ? '<input id="swann-note" type="text" maxlength="800" autocomplete="off" placeholder="what\'s off, in your words -- kept as you type; Enter goes on, Esc back to the question">' :
        '<p class="ask-b"><button class="y" data-k="yes">Yes</button><button class="n" data-k="no">No</button><button data-k="replay">Replay</button></p>') +
      '<button class="bn" data-k="bnote" title="B: the builders\' note, open or shut">' + (open ? '&#9662;' : '&#9656;') + ' the builders\' note</button>' + (open ? '<div class="bnote">' + notes + '</div>' : '') +
      '<p class="keys"><kbd>Y</kbd>yes <kbd>N</kbd>no (a line for what\'s off) <kbd>R</kbd>the scene again <kbd>P</kbd>pass (don\'t need to see it) <kbd>&larr;</kbd><kbd>&rarr;</kbd>the other cards <kbd>B</kbd>the builders\' note <kbd>Enter</kbd>lay it down and look (<kbd>H</kbd>brings it back)</p>';
    if (B.noting) askNoteField(B);
  }
  // No's line: his words kept in the asking as he types (a reload keeps them), Enter answers no with them and goes on, Esc back to the question
  function askNoteField(B) {
    var el = B.card.querySelector('#swann-note'); if (!el) return;
    el.value = B.ask.draft || ''; B.noting.el = el;
    el.addEventListener('input', function () { B.ask.draft = el.value; T.askPut(B.ask); });
    el.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); askAnswer(B, 'no', el.value); } else if (e.key === 'Escape') { e.preventDefault(); B.noting = null; draw(B); } });
    el.addEventListener('keyup', function (e) { e.stopPropagation(); });
    setTimeout(function () { try { el.focus(); } catch (e) { /* (no focus: Enter still goes on) */ } }, 0);
  }
  function noteField(B) {
    var el = B.card.querySelector('#swann-note'), here = B.row(); if (!el || !here) return;
    var f = T.fb()[here.id] || {}; el.value = String(f.note || '').trim() === T.PASS ? '' : f.note || ''; B.noting.el = el;
    var done = function (keep) {
      if (!B.noting || B.noting.el !== el) return;
      var then = B.noting.then; B.noting = null;
      if (keep) T.note(here.id, el.value);
      if (keep && then) { answered(B, 'note'); return; }
      draw(B);
    };
    // KEPT AS HE TYPES (11-21, the shows-notes seat -- Griz on eyes-ambush-r1-1111, "note disappeared again.", then "'notes' in question is the sylvia card row note (typed one
    // before the one that mentions they disappeared, it disappeared - we've fixed similar before)"): the line was kept only by Enter, by a blur on a line N opened, or by a
    // verdict key (the 11-19 fix) -- a click on the game (lower), Esc, a reload, the browser's back, LEAVE or another card each dropped what was typed, and a line 2 or 3
    // opened was never kept on a blur. Every keystroke goes into the store now, and Esc closes the line keeping what is in it (Enter, as ever, keeps it and goes on)
    el.addEventListener('input', function () { if (B.noting && B.noting.el === el) T.note(here.id, el.value); });
    el.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); done(true); } else if (e.key === 'Escape') { e.preventDefault(); T.note(here.id, el.value); B.noting = null; draw(B); } });
    el.addEventListener('keyup', function (e) { e.stopPropagation(); });
    el.addEventListener('blur', function () { if (B.noting && B.noting.el === el) { if (B.noting.then) T.note(here.id, el.value); else done(true); } });
    B.noting.done = done;
    setTimeout(function () { try { el.focus(); } catch (e) { /* (no focus: Enter still keeps it) */ } }, 0);
  }
  function raise(B) { B.up = true; var D = window.D16; if (D && D.input) { D.input.held = {}; D.input.clear(); } draw(B); }
  function keepTyped(B) {
    if (B.asking) { if (B.noting && B.noting.el && B.ask) { B.ask.draft = B.noting.el.value; T.askPut(B.ask); } return; } // (THE ASKING: No's line into the asking, never the row's note -- a note marks the row)
    var here = B.row(); if (B.noting && B.noting.el && here && here.r) T.note(here.id, B.noting.el.value); } // (what is in the line, into the store: laid down, the page left)
  function lower(B) { keepTyped(B); B.up = false; B.noting = null; draw(B); var D = window.D16; if (D && D.canvas) try { D.canvas.focus(); } catch (e) { /* (no focus) */ } }
  // an answer: a beat in the bar, then on to the next card face down, or her table
  function answered(B, what, pay) {
    var FB = T.fb(), here = B.row(), f = FB[here.id] || {}, nx = T.nextCard(B.d, B.k, FB);
    B.el.querySelector('.t').innerHTML = '<b>' + esc(what === 'pass' ? 'passed' : what === 'walked' ? 'walked' : what === 'asked' ? 'answered' : f.v ? vName(f.v) : 'noted') + '</b> &middot; ' +
      (pay && pay.paid ? '<b>+' + pay.each + ' XP</b> to each one standing in your game &middot; ' : '') + (nx < 0 ? 'to her table' : 'on to the ' + ORD[Math.min(nx, 5)] + ' card');
    B.card.className = 'down'; B.leaving = true; // (no second answer in the beat before the door changes)
    go(T.onFrom(B.d, B.k));
  }
  function act(B, k) {
    if (B.leaving) return;
    var here = B.row(); if (!here || !here.r) { if (k === 'table') go(T.tableHref()); return; }
    if (B.asking) { // (THE ASKING: yes, no with his line, the scene again, a pass for every row of the card; the card, the table and the other cards as ever)
      if (k === 'yes') { askAnswer(B, 'yes'); return; }
      if (k === 'no') { B.up = true; B.noting = { ask: true }; draw(B); return; }
      if (k === 'replay') { askReplay(B); return; }
      if (k === 'pass') { askPass(B); return; }
      if (k === 'bnote') { B.noteOpen = !B.noteOpen; draw(B); return; }
      if (k === 'walked') { raise(B); return; }
    }
    // a note being typed is kept before a verdict or N redraws the card (11-19, Griz: "I open the note on the sylvia card and type it in, and then set the number for the card
    // and it empties the note box for me to fill it or something?" -- a note opened by 2 or 3 was not kept on blur, and the redraw filled the line from the store, empty)
    if ((k === 'works' || k === 'broken' || k === 'unclear' || k === 'hard' || k === 'easy' || k === 'note') && B.noting && B.noting.el && String(B.noting.el.value || '').trim()) T.note(here.id, B.noting.el.value);
    if (k === 'works' || k === 'hard' || k === 'easy') { T.mark(here.id, k); answered(B, k, T.payCard([here.id])); return; } // (a verdict answers a card too: its 50, 12-10)
    if (k === 'broken' || k === 'unclear') { T.mark(here.id, k); T.payCard([here.id]); B.up = true; B.noting = { then: true }; draw(B); return; } // (what broke, in his words, then and there)
    if (k === 'note') { B.up = true; B.noting = { then: false }; draw(B); return; }
    if (k === 'pass') { T.pass(here.id); answered(B, 'pass'); return; }
    if (k === 'walked') { if (!B.walked) return; T.note(here.id, T.WALKED); answered(B, 'walked'); return; } // (every step seen: the next card -- deep16/js/eyeswalk.js)
    if (k === 'bnote') { if (String(here.r.obj || '').trim()) { B.noteOpen = !B.noteOpen; draw(B); } return; } // (the builders' note, open or shut: 11-15)
    if (k === 'card') { if (B.up) lower(B); else raise(B); return; }
    if (k === 'table') { go(T.tableHref()); return; }
    if (k === 'prev' || k === 'next') { var n = B.d.ids.length, to = (B.k + (k === 'next' ? 1 : -1) + n) % n, r = (DS.EYES || {})[B.d.ids[to]]; go(r ? T.cardHref(r, to) : T.tableHref()); }
  }
  function barClick(B, e) {
    var c = e.target.closest && e.target.closest('[data-card]'), b = e.target.closest && e.target.closest('[data-k]');
    if (c) { var i = +c.getAttribute('data-card'), r = (DS.EYES || {})[B.d.ids[i]]; if (i !== B.k && r) go(T.cardHref(r, i)); return; }
    if (b) { act(B, b.getAttribute('data-k')); return; }
    if (e.target.closest && e.target.closest('.t, canvas')) act(B, 'card');
  }
  var KEYS = { Digit1: 'works', Numpad1: 'works', Digit2: 'broken', Numpad2: 'broken', Digit3: 'unclear', Numpad3: 'unclear', Digit4: 'hard', Numpad4: 'hard', Digit5: 'easy', Numpad5: 'easy',
    KeyN: 'note', KeyP: 'pass', KeyB: 'bnote', ArrowLeft: 'prev', ArrowRight: 'next', Enter: 'card', NumpadEnter: 'card', Escape: 'card', KeyH: 'card' };
  var AKEYS = { KeyY: 'yes', Digit1: 'yes', Numpad1: 'yes', KeyN: 'no', Digit2: 'no', Numpad2: 'no', KeyR: 'replay', Digit3: 'replay', Numpad3: 'replay', // (THE ASKING's: 1-3 as the old first three)
    KeyP: 'pass', KeyB: 'bnote', ArrowLeft: 'prev', ArrowRight: 'next', Enter: 'card', NumpadEnter: 'card', Escape: 'card', KeyH: 'card' };
  function keydown(B, e) {
    var t = e.target, D = window.D16;
    if (B.noting && t === B.noting.el) return; // (the note's own: its keys stop there)
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return; // (a field of the page's own -- the gallery's note, a name)
    if ((D && D.typing) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (B.leaving) { e.stopImmediatePropagation(); e.preventDefault(); return; } // (answered: the next door is opening)
    if (!B.up) { if (e.code === 'KeyH') { e.preventDefault(); e.stopImmediatePropagation(); raise(B); } return; } // (the card down: every key the game's but H)
    e.stopImmediatePropagation(); // (the card up: the game hears none of it -- immediate, as the game listens on window too: deep16/js/core.js)
    var k = B.asking ? AKEYS[e.code] : B.walked && e.code === 'KeyE' ? 'walked' : KEYS[e.code]; if (!k) return; // (every step seen: E the next card; asking, its own keys)
    e.preventDefault(); if (e.repeat) return;
    if (!B.row() || !B.row().r) { if (k === 'card') lower(B); return; }
    act(B, k);
  }
  // on any page whose address carries &tour=<card>: the bar, once the page is there
  var tq = /[?&]tour=(\d+)/.exec(window.location.search || '');
  if (tq) { var k0 = Math.max(0, +tq[1] - 1); if (window.D16) window.D16.barH = 40; if (document.body) T.mount(k0); else document.addEventListener('DOMContentLoaded', function () { T.mount(k0); }); }
  // &tourrow=<row id>: that one row's card on her bar, a deck of one (an eyes row's own door to its card -- 11-16 night, the walk's row; answered, on to her table)
  T.mountRow = function (id) { return T.mount(0, { deck: { ids: [id], no: 0, shown: [] } }); };
  var trq = !tq && /[?&]tourrow=([a-z0-9-]+)/.exec(window.location.search || '');
  if (trq) { if (window.D16) window.D16.barH = 40; if (document.body) T.mountRow(trq[1]); else document.addEventListener('DOMContentLoaded', function () { T.mountRow(trq[1]); }); }
})();
