/* THE STREAMED TABLE's two pages (2027-01-02, the lanes desk; the relay is relay/, the looks cards-stream.css). Griz: "a 'streamed table' that maybe I had to join first (how jackbox
   seemed to do it) such that I'll have my playing hand in a browser window just like the other folk".
     cards-table.html  what he shares to StreamYard: all four rows, the pot, whose turn it is, the room's letters. It is never sent a hand. Its camera leans in on whoever is acting,
                       and its lower right corner is left empty for his own
     cards-join.html   what he and each viewer open: the letters and a name, then their own hand and buttons
   The relay plays the game and says what may be known (relay/src/room.mjs). This turns that back into the state cards.js draws, and cards.js draws it: every picture, word and button
   here is the card game's own. A player's own chair is always drawn as chair 0, so chairs are turned on the way in (`at`) and back on the way out.
   Checked by dev/stream-probe.py. */
'use strict';
(function () {
  var L = window.LoneKing, $ = function (id) { return document.getElementById(id); }, BIG = document.documentElement.dataset.page === 'table', C = null;
  var HERE = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), port = /[?&]relay=(\d+)/.exec(location.search), RELAY = HERE ? 'http://localhost:' + (port ? port[1] : 8930) : window.KBRELAY || '';
  var FACE = { Casper: 'casper', Talmok: 'talmok', Vera: 'vera', Korvin: 'korvin' };
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, q = [], busy = false, pend = [], t = null, h = null, seat = null, asking = null, sent = null, due = null, shown = '', code = '', said = [];
  var me = function () { return BIG ? 0 : seat || 0; }, at = function (i) { return i == null ? null : (i - me() + 4) % 4; }, real = function (i) { return (i + me()) % 4; };
  function keep(box, k, v) { try { if (v === undefined) return JSON.parse(box.getItem(k)); if (v === null) box.removeItem(k); else box.setItem(k, JSON.stringify(v)); } catch (e) { /* no storage: a refresh starts over */ } return null; }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
  function btn(text, fn, quiet) { var b = el('button', text, quiet ? 'quiet' : ''); b.type = 'button'; b.onclick = fn; return b; }
  function toast(text) { $('toast').textContent = text || ''; clearTimeout(toast.t); if (text) toast.t = setTimeout(function () { $('toast').textContent = ''; }, 7000); }

  // ------------------------------------------------------------ the line to the relay: it comes back by itself, and a chair comes back with its key
  var line = null, tries = 0, heard = false, hello = null, shut = true;
  function call(c, first) {
    hang(); code = c; shut = false; hello = first; var w = line = new WebSocket(RELAY.replace(/^http/, 'ws') + '/room/' + c), up = false;
    w.onopen = function () { up = true; if (hello) tell(hello); };
    w.onmessage = function (e) { if (w !== line || e.data === 'pong') return; var m; try { m = JSON.parse(e.data); } catch (x) { return; } tries = 0; heard = true; hear(m); };
    w.onclose = function () {
      if (w !== line || shut) return; line = null; tries++;
      if (!heard && tries > 1 || tries > 40) { shut = true; lost(); return; } // (never once heard: no such table)
      toast(heard ? 'The line dropped. Trying again\u2026' : ''); setTimeout(function () { if (!shut && !line) { var k = mine(); call(code, k ? { t: 'join', key: k.key } : hello); } }, Math.min(8000, 500 * tries));
    };
    w.onerror = function () { /* (onclose follows) */ };
  }
  function hang() { shut = true; var w = line; line = null; if (w) w.close(); }
  function tell(m) { if (line && line.readyState === 1) { line.send(JSON.stringify(m)); return true; } return false; }
  setInterval(function () { if (line && line.readyState === 1) line.send('ping'); }, 30000);

  function hear(m) {
    if (m.t === 'ev') { pend.push(m.ev); return; }
    if (m.t === 'table') { push({ t: m, h: null, ev: pend, at: performance.now() }); pend = []; return; }
    // (a hand always follows its table: it belongs to the same moment)
    if (m.t === 'hand') { var j = q[q.length - 1]; if (j && !j.h) { j.h = m; pump(); } else push({ t: t, h: m, ev: [], at: performance.now() }); return; }
    if (m.t === 'you') { seat = m.seat; hello = null; var k = { code: code, key: m.key, seat: m.seat }; keep(sessionStorage, 'kb.seat', k); keep(localStorage, 'kb.seat', k); toast(''); form(false); return; }
    if (m.t === 'no') no(m);
  }
  function no(m) {
    if (m.gone) { forget(); hang(); seat = null; q = []; off(); form(true, m.why); return; }
    if (!BIG && seat == null) { forget(); hang(); form(true, m.why); return; }
    if (sent != null && sent === asking) { sent = null; off(); if (h && h.ask && h.ask.n === asking) put(h.ask); } // (refused: the question still stands)
    toast(m.why);
  }
  function mine() { return BIG ? null : keep(sessionStorage, 'kb.seat'); }
  function forget() { var k = keep(sessionStorage, 'kb.seat'), o = keep(localStorage, 'kb.seat'); keep(sessionStorage, 'kb.seat', null); if (k && o && o.key === k.key) keep(localStorage, 'kb.seat', null); }

  // ------------------------------------------------------------ what is told, one moment after another
  function push(j) { q.push(j); if (BIG || seat == null || j.h) pump(); }
  async function pump() {
    if (busy) return; busy = true;
    try { while (q.length && (BIG || seat == null || q[0].h || q.length > 1)) await step(q.shift()); } finally { busy = false; }
  }
  async function step(j) {
    t = j.t; if (j.h) h = j.h; var a = h && h.ask, live = t && t.phase === 'play' && t.P; due = null;
    var w = a || (t && t.waiting); if (live && w && w.left != null) due = { i: a ? 0 : at(t.waiting.i), by: j.at + w.left };
    if (asking != null && (!a || a.n !== asking)) { if (sent !== asking) toast('Time ran out, so the house played that one for you.'); asking = null; off(); }
    if (!live) { front(); return; }
    table();
    if (j.ev.length && q.length < 4) for (var k = 0; k < j.ev.length; k++) { var ev = turned(j.ev[k]); lean(ev); await C.tell(ev); } else C.draw(); // (far behind, as a window long in the background is: the table as it stands, without the show)
    if (a && asking == null && h && h.ask === a) put(a);
  }
  function off() { C.off(); }
  function put(a) { asking = a.n; sent = null; C.ask(a.kind).then(function (v) { if (asking !== a.n) return; if (v && v.from) v = { from: v.from, to: real(v.to), at: v.at, queen: v.queen }; sent = a.n; if (!tell({ t: 'answer', n: a.n, a: v })) { sent = null; put(a); toast('No line to the table just now.'); } }); }
  // one happening, its chairs turned. A joker's `from` is chairs, an attack's is its own four slots
  function turned(e) {
    var o = Object.assign({}, e), pairs = function (x) { return x.map(function (p) { return [at(p[0]), p[1]]; }); };
    ['i', 'to', 'over', 'win', 'claim'].forEach(function (k) { if (o[k] != null) o[k] = at(o[k]); }); if (o.paid) o.paid = pairs(o.paid); if (o.split) o.split = o.split.map(at); if (o.t === 'joker') o.from = pairs(o.from); return o;
  }
  // the state cards.js draws from, made of what was told. What was not told is not there: a rival's hand is so many blanks
  function table() {
    var v = h && h.view, a = h && h.ask, up = 1 + Math.floor((t.round - 1) / L.RISE), P = [0, 1, 2, 3].map(function (i) {
      var r = real(i), p = t.P[r]; return { id: 's' + r, name: t.seats[r].name, hand: !BIG && !i && v ? v.hand.slice() : new Array(p.held).fill(2), front: p.front.slice(), silver: p.silver, out: p.out, hitBy: null, aces: p.aces, born: p.armed.map(function (x) { return x ? t.round - 1 : t.round; }) }; });
    var S = { v: 1, seed: 0, rng: 0, base: t.base, round: t.round, lead: at(t.lead), pot: t.pot, deck: [], disc: [], burnt: t.burnt, mult: t.round ? Math.round(t.ante / (t.base * up)) : 1, claim: at(t.claim), limbo: new Array(t.limbo).fill(1), dealt: t.round > 0, end: null, P: P,
      turn: t.turn ? { i: at(t.turn.i), tapped: t.turn.tapped.slice(), queen: !!(v && v.queenUsed), first: !!(a && a.first) } : null };
    C.S = S; $('front').hidden = true; $('game').hidden = false; document.documentElement.classList.add('on');
    var who = t.seats.map(function (s, i) { return face(at(i)) + s.name; }).join('|') + me(); if (who !== shown) { var came = !shown; shown = who; C.seats(); if (came && !BIG) scrollTo(0, innerWidth <= 700 ? $('game').offsetTop : 0); } // (a phone: the table's own top, the header scrolled off, as cards.js does)
    if (!BIG) bar(); else if ($('round')) { $('round').textContent = t.round ? 'Round ' + t.round : 'The opening'; $('small').textContent = t.code; }
  }
  function face(i) { var r = real(i), s = t && t.seats && t.seats[r]; return s && s.bot && FACE[s.name.replace(/ \d+$/, '')] || L.OWN[r]; }

  // ------------------------------------------------------------ what cards.js asks of this file
  window.KBSTREAM = { big: BIG, face: face,
    rate: function () { return q.length > 2 ? 0.3 : q.length ? 0.6 : 0.92; }, // (a little quicker than the relay, which waits the same pauses: a window that fell behind catches up)
    said: function (x) { if (!BIG || !x || said[said.length - 1] === x) return; said.push(x); said = said.slice(-3); var b = $('lines'); b.textContent = ''; said.forEach(function (s) { b.appendChild(el('li', s)); }); },
    tags: function (i) { var s = t.seats[real(i)], p = t.P && t.P[real(i)]; return !s || (p && p.out) ? [] : s.bot ? ['bot'] : s.away ? ['away'] : []; },
    up: function (c) { C = c; C.sound(BIG); start(); } };

  // ------------------------------------------------------------ the camera (the table alone)
  // StreamYard gives a page no way to move its layout, so the table moves itself: in on the one whose turn it is, on both ends of an attack, out again for the pot and the jokers
  function lean(ev) {
    if (!BIG || still) return; var x = 0.5, y = 0.5, z = 1, s = function (i) { return [i === 0 || i === 3 ? 0.2 : 0.8, i < 2 ? 0.27 : 0.73]; };
    if (ev.t === 'turn') { var a = s(ev.i); x = a[0]; y = a[1]; z = 1.3; } else if (ev.t === 'hit') { var b = s(ev.i), c = s(ev.to); x = (b[0] + c[0]) / 2; y = (b[1] + c[1]) / 2; z = b[0] === c[0] || b[1] === c[1] ? 1.12 : 1; } else if (ev.t === 'laid' || ev.t === 'swapped' || ev.t === 'came') return;
    var f = $('cam'), W = f.offsetWidth, H = f.offsetHeight, far = function (p, w) { return Math.max(w - w * z, Math.min(0, w / 2 - p * w * z)); }; f.style.transform = 'translate(' + far(x, W) + 'px,' + far(y, H) + 'px) scale(' + z + ')'; f.dataset.at = ev.t + ':' + (ev.i == null ? '' : ev.i);
  }
  setInterval(function () {
    var e = $('clock'); if (!e) return; var n = due && Math.ceil((due.by - performance.now()) / 1000), live = t && t.phase === 'play' && t.waiting;
    e.textContent = !live ? '' : BIG ? 'Waiting for ' + t.seats[t.waiting.i].name + (due ? ': ' + Math.max(0, n) : '') : due && asking != null && sent !== asking ? Math.max(0, n) + ' seconds left' : ''; e.classList.toggle('low', !!due && n <= 10);
  }, 250);

  // ------------------------------------------------------------ before a game and after it
  function last() { var l = t.last; return !l ? '' : l.split ? l.split.join(' and ') + ' split the last pot after ' + l.rounds + ' rounds.' : !l.name ? 'The table is clear.' : l.name + (l.broke ? ' takes the last pot after ' : ' clears the table in ') + l.rounds + ' rounds.'; }
  function front() {
    asking = null; off(); C.S = null; shown = ''; $('game').hidden = true; $('front').hidden = false; document.documentElement.classList.remove('on'); if (BIG) { bigFront(); return; }
    var b = $('room'), host = h && h.host; b.textContent = ''; if (seat == null) return; form(false); b.append(el('h1', t.last ? 'The table is clear' : 'You\u2019re sitting'));
    b.append(el('p', (last() + ' ' + (host ? 'Start when everyone is in. An empty chair is played by the house.' : 'Waiting for the host to start. Keep this window open.')).trim())); b.append(chairs());
    if (host) { var g = btn(t.last ? 'Start the next game' : 'Start the game', function () { tell({ t: 'start' }); }); g.id = 'start'; b.append(g, clockBox()); }
  }
  function chairs() {
    var u = el('ul', null, 'chairs'), host = h && h.host, play = t.phase === 'play';
    t.seats.forEach(function (s, i) {
      var li = el('li'), b = el('b', s ? s.name : 'An empty chair'); li.append(b); if (!s) b.className = 'none'; else li.append(el('span', i === seat ? 'you' : s.host ? 'the host' : s.bot ? 'played by the house' : s.away ? 'away' : ''));
      if (host && i !== seat) { var w = el('div'); if (s && !s.bot) { w.append(btn('Rename', function () { var n = window.prompt('A new name for ' + s.name, s.name); if (n) tell({ t: 'rename', seat: i, name: n }); }, 1), btn(play ? 'Give it to the house' : 'Remove', function () { if (window.confirm(s.name + ' loses the chair. Go on?')) tell({ t: 'remove', seat: i }); }, 1)); }
        else if (!play) w.append(s ? btn('Empty it', function () { tell({ t: 'remove', seat: i }); }, 1) : btn('Put a bot here', function () { tell({ t: 'bot', seat: i }); }, 1)); li.append(w); }
      u.append(li);
    });
    return u;
  }
  function clockBox() { var l = el('label', null, 'turnclock'), c = document.createElement('input'); c.type = 'checkbox'; c.checked = t.clock; c.onchange = function () { tell({ t: 'clock', on: c.checked }); }; l.append(c, 'A player has 45 seconds for each choice'); return l; }
  // the host's hold on a game already running
  function bar() { var b = $('bTable'); b.hidden = !(h && h.host); if (b.hidden || !$('dlg').open || !$('dlg').dataset.host) return; hostBox(); }
  function hostBox() { var d = $('dlg'), e = el('div', null, 'end'); d.textContent = ''; d.dataset.host = 1; d.onclose = function () { delete d.dataset.host; d.onclose = null; }; e.append(btn('Close', function () { d.close(); })); d.append(el('h2', 'The table'), chairs(), clockBox(), e); if (!d.open) d.showModal(); }

  // ------------------------------------------------------------ the joining
  var word = null, said0 = '';
  function form(on, why) { $('join').hidden = !on; $('room').hidden = on; if (on) { $('game').hidden = true; $('front').hidden = false; document.documentElement.classList.remove('on'); $('bTable').hidden = true; } said0 = why || ''; $('why').textContent = said0; $('sit').disabled = false; }
  function lost() { if (BIG) { keep(sessionStorage, 'kb.table', null); t = null; code = ''; bigFront('That table has closed.'); return; } var had = seat != null; if (had) forget(); seat = null; q = []; form(true, had ? 'That table has closed.' : 'No table answers to those letters. Check them on the stream.'); }
  function join() {
    var hash = /^#([A-Za-z]{4})(?:\.([0-9a-f]+))?$/.exec(location.hash), k = mine(), o = keep(localStorage, 'kb.seat'); if (hash) { $('code').value = hash[1].toUpperCase(); word = hash[2] || null; if (word) { keep(sessionStorage, 'kb.word', { code: $('code').value, word: word }); history.replaceState(null, '', location.pathname + location.search); } } // (the host's word leaves the address at once: it may be on a shared screen)
    else { var s = keep(sessionStorage, 'kb.word'); if (s && !k) { $('code').value = s.code; word = s.word; } }
    if (word) { $('title').textContent = 'Your own chair'; $('lead').textContent = 'You sit first, and then the letters show on the stream. Keep this window to yourself: your hand is in it.'; $('code').readOnly = true; }
    $('code').oninput = function () { $('code').value = $('code').value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); };
    $('form').onsubmit = function (e) { e.preventDefault(); var c = $('code').value, n = $('name').value.trim(); if (c.length !== 4) { $('why').textContent = 'The table has four letters. They are on the stream.'; return; } if (!n) { $('why').textContent = 'What should the table call you?'; return; }
      $('sit').disabled = true; $('why').textContent = 'Finding the table\u2026'; heard = false; tries = 0; call(c, word ? { t: 'join', name: n, host: word } : { t: 'join', name: n }); };
    if (!RELAY) { $('why').textContent = 'The streamed table isn\u2019t open yet.'; $('sit').disabled = true; return; }
    if (k && (!hash || hash[1].toUpperCase() === k.code)) { back(k); return; }
    if (o && !word) { var b = btn('Take back my chair at ' + o.code, function () { back(o); }, 1); b.id = 'back'; $('form').append(b); }
  }
  function back(k) { $('code').value = k.code; $('why').textContent = 'Finding your chair\u2026'; heard = false; tries = 0; call(k.code, { t: 'join', key: k.key }); }

  // ------------------------------------------------------------ the table's own front
  var made = null;
  function address() { return new URL('../join/', location.href).href; }
  function bigFront(why) {
    var b = $('front'), hosted = t && t.seats.some(function (s) { return s && s.host; }); b.textContent = ''; if ($('small')) $('small').textContent = '';
    b.append(el('h1', 'Knaves and Blades')); if (why) b.append(el('p', why, 'why'));
    if (!RELAY) { b.append(el('p', 'The relay isn\u2019t connected yet. Its address goes in deep16/cards-relay.js.', 'why')); return; }
    if (!t) { if (code) { b.append(el('p', 'Finding the table\u2026')); return; } b.append(el('p', 'Open the table before you share this window. You sit down first, from a window of your own.')); var g = btn('Open a table', open); g.id = 'open'; b.append(g); return; }
    if (!hosted) {
      var url = new URL('cards-join.html#' + made.code + '.' + made.host, location.href).href; b.append(el('p', 'Your chair first. This opens a window of your own: don\u2019t share that one. When you\u2019re sitting, the letters for everyone else show here.'));
      var w = el('div', null, 'two'), s = btn('Open my chair', function () { window.open(url, '_blank', 'width=900,height=960'); }), c = btn('Copy the link instead', function () { navigator.clipboard.writeText(url).then(function () { c.textContent = 'Copied'; }, function () { c.textContent = 'Copying is blocked here'; }); }, 1); s.id = 'mine'; w.append(s, c); b.append(w); return;
    }
    if (made && made.host) { made.host = null; keep(sessionStorage, 'kb.table', made); } // (the host sits: the word has done its work)
    if (t.last) b.append(el('p', last(), 'won')); var inn = el('p', 'Sit down at ', 'addr'); inn.append(el('b', address().replace(/^https?:\/\//, '').replace(/\/$/, ''))); b.append(inn, el('div', t.code, 'code')); var u = el('ul', null, 'chairs');
    t.seats.forEach(function (s, i) { var li = el('li'); li.append(el('b', s ? s.name : 'An empty chair', s ? '' : 'none'), el('span', !s ? '' : s.host ? 'the host' : s.bot ? 'played by the house' : s.away ? 'away' : 'sitting')); u.append(li); }); b.append(u);
  }
  function open() { $('open').disabled = true; fetch(RELAY + '/new', { method: 'POST' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (r) { made = r; keep(sessionStorage, 'kb.table', made); heard = false; tries = 0; call(made.code, null); bigFront(); }).catch(function () { bigFront('The relay doesn\u2019t answer. Try again in a moment.'); }); }
  function fit() { var z = Math.min(innerWidth / 1600, innerHeight / 900), s = $('stage'); s.style.transform = 'translate(' + (innerWidth - 1600 * z) / 2 + 'px,' + (innerHeight - 900 * z) / 2 + 'px) scale(' + z + ')'; }

  function start() {
    if (!BIG) { $('bTable').onclick = hostBox; join(); return; }
    fit(); addEventListener('resize', fit); made = keep(sessionStorage, 'kb.table'); if (made && RELAY) { code = made.code; call(made.code, null); } bigFront();
  }
  window.STREAM = { get C() { return C; }, get t() { return t; }, get h() { return h; }, get seat() { return seat; }, get asking() { return asking; }, get behind() { return q.length; }, drop: function () { if (line) line.close(); } }; // (for the check)
})();
