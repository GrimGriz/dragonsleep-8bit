/* KNAVES AND BLADES, the page (deep16/cards.html, whose head has Griz's words): the lobby, the four tables, the player's hand. The rules are cards-rules.js's; nothing here
   decides what is lawful. The state is saved at every round's start, so a page closed mid-table comes back to that round. */
'use strict';
(function () {
  var L = window.LoneKing, $ = function (id) { return document.getElementById(id); }, KEY = 'deep16.loneking.v1';
  var PROBE = /[?&]probe\b/.test(location.search), WATCH = /[?&]watch\b/.test(location.search) || location.hash === '#watch', WATCHFACE = L.OWN.slice();
  // THE STREAMED TABLE (2027-01-02, cards-stream.js): this page drawing a game the relay runs. NET: what that file gives; BIG: the table on the stream, all four at once and nobody's hand
  var NET = window.KBSTREAM || null, BIG = !!(NET && NET.big);
  // HOST (2026-12-25): this page as a table in the Hex, in a frame over the gambling floor (js/felt.js). ?host=<table>&who=<hero>&name=<name>&silver=<what the party has left>: that table and
  // no lobby, the purse the party's, nothing read from or written to the card game's own save; the silver goes back by 'lk:done'
  var HM = /[?&]host=(\d)/.exec(location.search), HOST = HM && window.parent !== window ? +HM[1] : null, QP = function (k) { var m = new RegExp('[?&]' + k + '=([^&#]*)').exec(location.search); return m ? decodeURIComponent(m[1]) : ''; };
  var CELL = L.CELL;
  var LOOK = { idle: 0, attentive: 1, welcoming: 2, skeptical: 3, concerned: 4, work: 5 };
  CELL.reginald = [225, 160]; // (THE SHARP's own face, art-wanted 157; `cuff`: his hand at his cuff, `sleeve`: a card's corner showing at it -- two frames of his `work`)
  var MOMENT = { cuff: [5, 1], sleeve: [5, 3] };
  var HEROES = [['vivian_full', 'Vivian'], ['lymen_full', 'Lymen'], ['aurdin_ochre_full', 'Aurdin'], ['barley_coat_full', 'Barley']];
  var fresh = function () { return { v: 1, purse: 100, open: 1, hero: 0, fast: false, sound: true, best: 100, beat: false, table: null }; };
  var st = fresh();
  try { var got = PROBE || HOST != null || NET ? null : JSON.parse(localStorage.getItem(KEY)); if (got && got.v === 1) st = Object.assign(st, got); } catch (e) { /* no storage: play without it */ }
  function save() { if (PROBE || HOST != null || NET) return; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* the same */ } }

  var TR = null; // (the tricks of a table in the Hex, below)
  if (HOST != null) {
    st.purse = Math.max(0, +QP('silver') || 0) + L.TABLES[HOST].ante * L.BUY; st.sound = !/[?&]mute\b/.test(location.search); document.documentElement.classList.add('host');
    var tq = QP('tr').split(',').map(Number); if (tq.length === 5) TR = { used: false, dc: +QP('dc') || 12, v: { read: tq[0], count: tq[1], stare: tq[2], palm: tq[3], talk: tq[4] }, again: /[?&]again\b/.test(location.search), stare: null };
    var hw = HEROES.map(function (q) { return q[1].toLowerCase(); }).indexOf(QP('who')); if (hw < 0) { HEROES.push(['', QP('name') || 'You']); hw = HEROES.length - 1; } st.hero = hw;
  }

  // ------------------------------------------------------------ the pictures
  var imgs = {};
  function img(face) { return imgs[face] || (imgs[face] = new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = 'art/pt_' + face + '.png'; })); }
  // drawn at three times its cell with hard pixels, so the browser only ever scales it down
  function paint(cv, face, look, flip, frame) {
    if (!CELL[face]) return cv; // (a hero with no face here sits without one)
    var c = CELL[face], mo = MOMENT[look], r = mo ? mo[0] : LOOK[look] || 0, k = 3; if (mo) frame = mo[1];
    if (cv.width !== c[0] * k) { cv.width = c[0] * k; cv.height = c[1] * k; } cv.setAttribute('aria-hidden', 'true'); cv.dataset.look = look || 'idle';
    var want = cv.dataset.look; img(face).then(function (im) { if (!im || cv.dataset.look !== want) return; var x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.imageSmoothingEnabled = false; if (flip) { x.translate(cv.width, 0); x.scale(-1, 1); } x.drawImage(im, (frame || 0) * c[0], r * c[1], c[0], c[1], 0, 0, cv.width, cv.height); });
    return cv;
  }
  var SUIT = ['M12 2C9 7 3 10 3 15a4.4 4.4 0 0 0 8 2.6L9.500 22h5L13 17.600A4.400 4.400 0 0 0 21 15c0-5-6-8-9-13z', 'M12 21C5 15 2 11.500 2 7.800A5 5 0 0 1 12 5.500 5 5 0 0 1 22 7.800C22 11.500 19 15 12 21z',
    'M12 2l8 10-8 10L4 12z', 'M12 2a4.600 4.600 0 0 1 4 7 4.600 4.600 0 1 1-2.800 8.300L14.500 22h-5l1.300-4.700A4.600 4.600 0 1 1 8 9a4.600 4.600 0 0 1 4-7z'];
  var PIC = { // drawn for this page: what each card does, not who it is
    13: '<path d="M6 44 2 14l14 12L30 5l14 21 14-12-4 30z" fill="#b5381f"/><path d="M6 44h48v9H6z" fill="#5a1712"/><g fill="#fff3c4"><circle cx="30" cy="5" r="4"/><circle cx="3" cy="14" r="3"/><circle cx="57" cy="14" r="3"/><circle cx="30" cy="36" r="5"/></g>',
    12: '<path d="M8 6h44c0 18-8 28-19 30v10h11v7H16v-7h11V36C16 34 8 24 8 6z" fill="#5b3a86"/><path d="M14 11h32c-1 8-4 14-8 17 1-6 0-11-2-17z" fill="#b79ae0"/><circle cx="30" cy="20" r="5" fill="#ffe9a8"/>',
    11: '<path d="M30 3l24 8c1 22-6 36-24 46C12 47 5 33 6 11z" fill="#28548f"/><path d="M30 9l18 6c0 17-5 27-18 35z" fill="#5d8fd0"/><path d="M27 14h6v30h-6z M16 23h28v6H16z" fill="#f4ead4"/>',
    1: '<path d="M30 2l7 10v24H23V12z" fill="#7f8ca3"/><path d="M30 2l7 10v24h-7z" fill="#c3cede"/><path d="M12 36h36v6H12z" fill="#8a5a1c"/><path d="M26 42h8v11h-8z" fill="#3e2612"/><circle cx="30" cy="55" r="4" fill="#dca238"/>',
    14: '<path d="M8 40C2 24 6 10 16 12c6 1 9 8 11 14C28 12 34 3 42 5c9 2 14 16 10 35z" fill="#c83c30"/><path d="M27 26C28 12 34 3 42 5c9 2 14 16 10 35H27z" fill="#e8b33c"/><path d="M6 40h48v9H6z" fill="#fcfcf4"/><g fill="#f8d67a"><circle cx="13" cy="13" r="4"/><circle cx="43" cy="5" r="4"/><circle cx="55" cy="33" r="4"/></g>'
  };
  function cardHTML(c) {
    var r = L.rank(c), s = L.suit(c), n = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K', 14: '\u2605' }[r] || r;
    return '<span class="n">' + n + '</span>' + (r === 14 ? '' : '<svg class="s" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="' + SUIT[s] + '"/></svg>') +
      (PIC[r] ? '<svg class="g" viewBox="0 0 60 60" aria-hidden="true">' + PIC[r] + '</svg>' : '<span class="big" aria-hidden="true">' + n + '</span>');
  }
  function cardEl(c, o) {
    o = o || {}; var e = document.createElement(o.click ? 'button' : 'div'), r = L.rank(c), s = L.suit(c);
    e.className = 'card' + (r === 14 ? ' joker' : r > 10 ? ' face' : '') + ((s === 1 || s === 2) && r !== 14 ? ' r' : '') + (o.cls ? ' ' + o.cls : '');
    e.innerHTML = cardHTML(c) + (o.armed ? '<span class="arm">11</span>' : o.led ? '<span class="arm">' + o.led + '</span>' : ''); if (o.armed) e.classList.add('armed'); e.setAttribute('aria-label', L.say(c) + (o.armed ? ', armed: hits for 11' : o.led ? ', the queen beside: hits for ' + o.led : '') + (o.note ? ', ' + o.note : '')); if (!o.click) e.setAttribute('role', 'img');
    if (o.click) { e.type = 'button'; e.onclick = o.click; if (o.pressed != null) e.setAttribute('aria-pressed', o.pressed); }
    return e;
  }
  var slotEl = function () { var d = document.createElement('div'); d.className = 'slot'; return d; };
  var btn = function (t, fn, quiet) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = fn; if (quiet) b.className = 'quiet'; return b; };

  // ------------------------------------------------------------ the sound: a few short notes, no file
  var AC = null;
  function beep(list) {
    if (!st.sound || PROBE) return;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); var t = AC.currentTime;
      list.forEach(function (n) { var o = AC.createOscillator(), g = AC.createGain(); o.type = n[2] || 'triangle'; o.frequency.value = n[0]; g.gain.setValueAtTime(0.09, t + n[1]); g.gain.exponentialRampToValueAtTime(0.001, t + n[1] + 0.16); o.connect(g); g.connect(AC.destination); o.start(t + n[1]); o.stop(t + n[1] + 0.18); });
    } catch (e) { /* no sound here */ }
  }
  var SND = { court: [[392, 0], [523, 0.12], [659, 0.24], [784, 0.36]], lay: [[330, 0]], hit: [[180, 0, 'square'], [120, 0.06, 'square']], ace: [[880, 0], [1320, 0.07], [220, 0.16, 'square']], joker: [[523, 0], [415, 0.1], [622, 0.2], [311, 0.3]], pot: [[660, 0], [880, 0.09], [1100, 0.18]], out: [[220, 0], [165, 0.14], [110, 0.28]] };

  // ------------------------------------------------------------ the table on the screen
  // THE PLAY HISTORY (2026-12-25, Griz: "Button to save play history when a table ends"): every event, and the whole table at each round's start, kept with the table so a reload
  // loses none of it; saved at the end as one file, or copied where a browser inside an app will not download
  var hist = null;
  function note(ev) { if (!hist || WATCH) return; if (ev.t === 'ante') hist.rounds.push({ round: S.round, ante: ev.ante, lead: S.lead, pot: S.pot, table: S.P.map(function (p) { return { silver: p.silver, out: p.out, row: p.front.slice(), hand: p.hand.slice() }; }), events: [] }); else { var r = hist.rounds[hist.rounds.length - 1]; if (r && ev.t !== 'turn') r.events.push(ev.t === 'laid' || ev.t === 'swapped' ? { t: ev.t, i: ev.i, row: S.P[ev.i].front.slice() } : JSON.parse(JSON.stringify(ev))); } }
  function history(title) {
    var now = new Date(), two = function (n) { return (n < 10 ? '0' : '') + n; }, read = function (c) { return c == null ? null : { 1: 'A', 11: 'J', 12: 'Q', 13: 'K', 14: 'joker' }[L.rank(c)] || L.rank(c); }, deep = function (x) { return Array.isArray(x) ? x.map(deep) : x; };
    var name = 'knaves-and-blades-' + now.getUTCFullYear() + '-' + two(now.getUTCMonth() + 1) + '-' + two(now.getUTCDate()) + '-' + two(now.getUTCHours()) + two(now.getUTCMinutes()) + 'Z.json';
    var plain = hist.rounds.map(function (r) { return Object.assign({}, r, { table: r.table.map(function (p) { return Object.assign({}, p, { row: p.row.map(read), hand: p.hand.map(read) }); }), events: r.events.map(function (e) { var o = Object.assign({}, e); ['card', 'kept', 'slain', 'splash', 'shield'].forEach(function (k) { if (o[k] != null) o[k] = read(o[k]); }); ['used', 'row'].forEach(function (k) { if (o[k]) o[k] = o[k].map(read); }); return o; }) }); });
    return { name: name, text: JSON.stringify({ game: 'KNAVES AND BLADES', kind: 'lone-king-play', v: 1, table: hist.table, ante: hist.ante, seats: hist.seats, began: hist.began, ended: now.toISOString(), result: title, log: hist.log, rounds: plain }, null, 1) };
  }
  var S = null, T = null, bots = null, mode = null, sel = [], draft = null, keep = true, leaving = false, seatEls = [], run = 0;
  var pause = function (ms) { return PROBE ? Promise.resolve() : new Promise(function (ok) { setTimeout(ok, (st.fast ? ms * 0.35 : ms) * (NET ? NET.rate() : 1)); }); };
  var oth = function (i) { return i !== 0 || WATCH || BIG; }; // (somebody other than the player: everybody, when four bots are watched)
  var nm = function (i) { return oth(i) ? S.P[i].name : 'You'; }, vb = function (i, a, b) { return nm(i) + ' ' + (oth(i) ? b : a); };
  function say(t) { $('say').textContent = t; if (NET) NET.said(t); }
  function log(t, cls) { if (hist && !WATCH) hist.log.push(t); var li = document.createElement('li'); li.textContent = t; if (cls) li.className = cls; $('log').appendChild(li); while ($('log').children.length > 90) $('log').firstChild.remove(); $('log').scrollTop = 1e6; }

  var turned = function (i) { return i === 0 || i === (BIG ? 3 : 1); }; // (who is turned to face the table: on the stream the two on the left)
  function seatsUp() {
    led = null; seatEls = []; $('rivals').textContent = ''; $('me').textContent = '';
    S.P.forEach(function (p, i) {
      var d = document.createElement('div'), face = NET ? NET.face(i) : WATCH ? WATCHFACE[i] : i ? T.seats[i - 1].face : HEROES[st.hero][0], f = document.createElement('div'), cv = document.createElement('canvas');
      var pk = document.createElement('span'); pk.className = 'puck'; pk.hidden = true; pk.innerHTML = PUCK; pk.setAttribute('role', 'img'); pk.setAttribute('aria-label', 'went first this round'); f.className = 'pic'; f.append(cv, pk); paint(cv, face, oth(i) ? 'skeptical' : 'idle', turned(i)); // (the painted faces look to our left: the left-hand chair is turned to the table)
      var who = document.createElement('div'); who.className = 'who'; who.textContent = oth(i) || NET ? p.name : HEROES[st.hero][1];
      var stat = document.createElement('div'); stat.className = 'stat'; var tags = document.createElement('div'); tags.className = 'tags'; var row = document.createElement('div'); row.className = 'row';
      var habit = document.createElement('div'); habit.className = 'habit';
      if (i || BIG) { d.className = 'seat'; d.append(f, who, stat, tags, habit, row); $('rivals').appendChild(d); }
      else { d.className = 'seat mine'; d.append(f, who, stat, tags); var r = document.createElement('div'); r.append(row); $('me').append(d, r); }
      seatEls.push({ d: d, cv: cv, puck: pk, stat: stat, tags: tags, habit: habit, row: row, face: face, flip: turned(i) });
    });
    fxUp();
  }
  function fxUp() {
    $('game').style.setProperty('--r', st.fast ? 0.35 : 1);
    if (FX) FX.clear();
    FX = window.KBFX({ layer: $('fx'), pot: document.querySelector('.pot'), bowl: $('bowl'), still: STILL, quiet: PROBE, rate: function () { return st.fast ? 0.35 : 1; },
      seat: function (i) { var q = seatEls[i]; return { purse: BIG ? q.tags : q.stat.querySelector('b') || q.stat, face: q.cv, hand: i || BIG ? q.stat.querySelector('span') || q.stat : $('hand') }; }, card: function () { var e = cardEl(14), art = window.KBFX.pic('joker_awake'); if (art) { e.classList.add('drawn'); e.textContent = ''; e.appendChild(art); } return e; } }); JK = { i: null, k: 0, slid: false, burns: null, up: null };
  }
  function look(i, l) { var q = seatEls[i]; if (q && q.cv.dataset.look !== l) paint(q.cv, q.face, l, q.flip); }

  // how a rival sits while you think: skeptical, or the habit that may mean an ace (cards-rules.js THE TELLS), the look and a few words under the name
  function tellOf(i) { var q = i && T && T.seats[i - 1]; return q && mode && S.round && L.shows(S, i, q.tell) ? q.tell : null; }
  function rest(i) { var q = tellOf(i); return !i ? 'idle' : q ? q.look : 'skeptical'; }
  // the sixth look, `work` (Griz, 12-24: "a lot have 6 expressions"): while the table waits on the player, one of the others goes back to what they do -- Papa his mug,
  // Casper his scales, Talmok his wraps -- six frames, then the skeptical look again
  var STILL = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, fidgetT = 0;
  function fidget() {
    clearTimeout(fidgetT); if (PROBE || STILL) return;
    fidgetT = setTimeout(function () {
      var up = S ? L.alive(S).filter(function (i) { return i && !tellOf(i); }) : []; if (!mode || !up.length) return;
      var q = seatEls[up[Math.floor(Math.random() * up.length)]], n = 0;
      (function step() {
        if (!mode) { paint(q.cv, q.face, 'skeptical', q.flip); return; }
        if (n < 12) { paint(q.cv, q.face, 'work', q.flip, n % 6); n++; fidgetT = setTimeout(step, 260); } else { paint(q.cv, q.face, 'skeptical', q.flip); fidget(); }
      })();
    }, 2600);
  }

  /* THE JOKER ON THE TABLE (2027-01-02, Griz: "the 'jokers with how they play' where the joker slides under an existing card to show you've got the pot (effectively functions as a king, right)"):
     while a claim stands the joker lies under one of his owner's cards, its edge showing. Bright, he would take the pot as it stands; any king on the table puts him to sleep, and the last
     king's fall wakes him. Nothing can attack him: he is no button. The second joker burns the first where he lies. JK: where he lies, and what the next drawing shows once */
  var JK = { i: null, k: 0, slid: false, burns: null, up: null }, FX = null;
  /* THE BUTTON (2027-01-02, Griz: "code-draw a 'button' that shows who went first that round"): a disc on the portrait of whoever leads; it crosses to the next chair as a round opens */
  var PUCK = '<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="23.500" r="20" fill="#5b3a12"/><circle cx="22" cy="21.500" r="20" fill="#f0c55c"/><circle cx="22" cy="21.500" r="20" fill="none" stroke="#9c2b22" stroke-width="4" stroke-dasharray="7.850 7.850"/><circle cx="22" cy="21.500" r="14.500" fill="#fffaf0" stroke="#6a430f" stroke-width="1.200"/><text x="22" y="26.500" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="14" fill="#231812">1st</text></svg>', led = null;
  function button() {
    var now = S.round && !S.P[S.lead].out ? S.lead : null, was = led; led = now; seatEls.forEach(function (q, i) { q.puck.hidden = i !== now; });
    if (now == null || was == null || was === now || STILL || PROBE || !seatEls[was] || !seatEls[now].puck.animate) return;
    var a = seatEls[was].d.querySelector('.pic').getBoundingClientRect(), b = seatEls[now].d.querySelector('.pic').getBoundingClientRect(), z = b.width / (seatEls[now].d.querySelector('.pic').offsetWidth || b.width) || 1;
    seatEls[now].puck.animate([{ transform: 'translate(' + (a.left + a.width / 2 - b.left - b.width / 2) / z + 'px,' + (a.top + a.height / 2 - b.top - b.height / 2) / z + 'px) rotate(-360deg)' }, { transform: 'none' }], { duration: 650 * (st.fast ? 0.35 : 1), easing: 'ease-in-out' });
  }
  /* WHO TAKES IT AS THE TABLE STANDS (the same day, his: "a highlight when it becomes the case that a player will take the pot (i.e. only king) that properly vanishes on my turn when I put out
     the king, even if I haven't finalized"): by the rows as they are seen, so the one still being laid counts already. rowOf: a chair's row as it is on this screen */
  function rowOf(i) { return i === 0 && draft && !BIG ? draft : S.P[i].front; }
  function kingsOf(i) { return S.P[i].out ? 0 : rowOf(i).filter(function (c) { return c != null && L.rank(c) === 13; }).length; }
  function kingsOut() { return S.P.reduce(function (n, p, i) { return n + kingsOf(i); }, 0); }
  function holder() { if (!S.round || S.end) return null; var n = kingsOut(); if (n === 1) return S.P.findIndex(function (p, i) { return kingsOf(i) === 1; }); return !n && S.claim != null && !S.P[S.claim].out ? S.claim : null; }
  function tuck(row, k, cls, strip, say) {
    var e = cardEl(14, { cls: 'tuck ' + cls, note: say }), s = document.createElement('span'); s.className = 'strip'; s.textContent = strip; var art = window.KBFX.pic(strip === 'asleep' ? 'joker_asleep' : 'joker_awake'); if (art) { e.classList.add('drawn'); e.textContent = ''; e.appendChild(art); } e.appendChild(s);
    e.style.setProperty('--c', k + 1); e.style.setProperty('--c2', k % 2 + 1); e.style.setProperty('--r2', (k >> 1) + 1); row.appendChild(e);
  }
  function jokers(i, p, row, shown) {
    if (JK.burns && JK.burns[0] === i) { tuck(row, JK.burns[1], 'burns', 'burned', 'burned by the other joker'); }
    if (S.claim !== i || p.out) return;
    if (JK.i !== i) { JK.i = i; JK.k = 0; } if (shown[JK.k] == null) { var at = [0, 1, 2, 3].filter(function (k) { return shown[k] != null; })[0]; if (at != null) JK.k = at; } // (his card fallen, he lies under the next; none left, in the open)
    var up = !kingsOut(), cls = (up ? 'up' : 'zz') + (JK.slid ? ' slid' : up && JK.up === false ? ' wake' : ''); JK.up = up; if (shown[JK.k] != null) row.children[JK.k].classList.add('over');
    tuck(row, JK.k, cls, up ? 'claim' : 'asleep', (oth(i) ? p.name + '\u2019s' : 'your') + ' claim on the pot, ' + (up ? 'good while no king is on the table' : 'asleep while a king is on the table') + '; nothing can attack it');
  }
  // ghosts: { seat: { slot: [card, class] } }, what an attack just took off the table, shown leaving it
  function draw(ghosts) {
    if (!S) return;
    ghosts = ghosts || {}; var hold = holder();
    S.P.forEach(function (p, i) {
      var q = seatEls[i], on = (S.turn && S.turn.i === i) || (mode && mode.kind !== 'hit' && i === 0);
      q.d.className = 'seat' + (i ? '' : ' mine') + (on ? ' on' : '') + (p.out ? ' gone' : '') + (hold === i ? ' takes' : '');
      q.stat.innerHTML = p.sand ? 'on the sand' : p.left ? 'gone with ' + p.silver : p.out ? 'out of silver' : '<b>' + p.silver + '</b> silver' + (i || BIG ? ' <span>' + p.hand.length + ' in hand</span>' : '');
      q.tags.textContent = '';
      var tag = function (t, k) { var s = document.createElement('span'); s.className = 'tag' + (k ? ' k' : ''); s.textContent = t; q.tags.append(s, ' '); };
      if (!p.out) { if (S.claim === i) { tag('claim', 1); if (kingsOut()) q.tags.firstChild.className += ' z'; } if (S.round && !L.dressed(p)) tag('peasant'); if ((i || BIG) && p.aces) tag('+' + p.aces + (p.aces === 1 ? ' ace' : ' aces')); } if (NET) NET.tags(i).forEach(function (t) { tag(t); });
      var tl = tellOf(i); q.habit.textContent = tl ? tl.say : '';
      q.row.textContent = '';
      var shown = []; for (var k = 0; k < 4; k++) { var gh = (ghosts[i] || {})[k]; shown.push(gh ? gh[0] : i === 0 && draft ? draft[k] : p.front[k]); var ce = slotFor(i, k, p, gh); if (hold === i && !gh && shown[k] != null && L.rank(shown[k]) === 13) ce.classList.add('takes'); q.row.appendChild(ce); }
      jokers(i, p, q.row, shown);
    });
    button(); JK.slid = false; JK.burns = null; if (S.claim == null) { JK.i = null; JK.up = null; } FX.pot(S.pot, S.base);
    $('pot').textContent = S.pot;
    $('ante').textContent = S.round ? 'in the pot \u00b7 round ' + S.round + ', ante ' + L.ante(S) : 'in the pot';
    var up = S.round ? L.RISE - ((S.round - 1) % L.RISE) : 0, w = hold, nk = kingsOut();
    $('own').textContent = !S.round ? '' : (w != null ? 'As it stands, ' + (oth(w) ? nm(w) + ' takes' : 'you take') + ' the pot.' : nk > 1 ? nk + ' kings are out: as it stands, nobody takes the pot.' : 'No king is out: as it stands, the pot carries over.') +
      (S.claim != null && nk && !S.P[S.claim].out ? ' ' + (oth(S.claim) ? nm(S.claim) + '\u2019s' : 'Your') + ' joker sleeps till no king is left.' : ' The ante rises ' + (up === 1 ? 'next round.' : 'in ' + up + ' rounds.'));
    hand(); acts();
    if (!NET) $('purse').textContent = WATCH ? 'Watching four bots' : 'Purse: ' + st.purse + ' silver';
  }
  function slotFor(i, k, p, ghost) {
    if (ghost) return cardEl(ghost[0], { cls: ghost[1] });
    var c = p.front[k];
    if (i === 0 && draft) {
      c = draft[k]; if (c == null) return slotEl();
      var free = mode.kind === 'swap', mine = free || p.front[k] == null;
      return cardEl(c, mine ? { cls: p.front[k] === c ? '' : 'new', note: 'take it back', click: function () { draft[k] = null; beep(SND.lay); draw(); } } : {});
    }
    if (c == null) return slotEl();
    var tapped = S.turn && S.turn.i === i && S.turn.tapped.indexOf(k) >= 0, armed = L.armed(S, i, k), led = L.led(p.front, c) ? L.val(S, i, k) : 0;
    if (mode && mode.kind === 'hit') {
      if (i === 0) { if (L.ready(S, 0).indexOf(k) < 0) return cardEl(c, { armed: armed, led: led, cls: tapped ? 'tap' : '' }); return cardEl(c, { armed: armed, led: led, cls: sel.indexOf(k) >= 0 ? 'sel' : '', pressed: sel.indexOf(k) >= 0, note: 'attack with it', click: function () { var at = sel.indexOf(k); if (at >= 0) sel.splice(at, 1); else sel.push(k); prompt(); draw(); } }); }
      var a = { from: sel, to: i, at: k, queen: false }, ok = sel.length ? !L.hitBad(S, 0, a) : !!cheapest(i, k);
      var behind = L.has(p.front, 11) && L.rank(c) !== 11; // (a jack's row: the rest shaded, 12-25, Griz: "Why can't I attack the 7?")
      return cardEl(c, { armed: armed, led: led, cls: (ok ? (sel.length ? 'can' : 'no') : 'no') + (behind ? ' behind' : ''), note: S.P[i].name + '\u2019s, ' + (behind ? 'behind the jack' : 'costs ' + L.cost(c)), click: function () { target(i, k); } });
    }
    return cardEl(c, { armed: armed, led: led, cls: tapped ? 'tap' : '' });
  }
  // the fewest cards, then the least over, that knock this one out
  function cheapest(to, at) {
    var rd = L.ready(S, 0), best = null, bs = 1e9;
    for (var m = 1; m < 1 << rd.length; m++) { var f = rd.filter(function (x, b) { return m >> b & 1; }); if (L.hitBad(S, 0, { from: f, to: to, at: at, queen: false })) continue;
      var s = f.length * 100 + f.reduce(function (n, x) { return n + L.val(S, 0, x); }, 0); if (s < bs) { bs = s; best = f; } }
    return best;
  }
  function target(i, k) {
    if (!sel.length) { var f = cheapest(i, k); if (!f && L.has(S.P[i].front, 11) && L.rank(S.P[i].front[k]) !== 11) { say(S.P[i].name + '\u2019s jack guards that row. Knock him out first: he costs 10.'); return; } if (f) { sel = f; prompt(); draw(); return; } }
    var a = { from: sel.slice(), to: i, at: k, queen: false }, bad = L.hitBad(S, 0, a);
    if (/jack/.test(bad || '')) { say(S.P[i].name + '\u2019s jack guards that row. Knock him out first: he costs 10.'); return; }
    if (bad) { say(/^costs/.test(bad) ? 'That one ' + bad + '.' : bad.charAt(0).toUpperCase() + bad.slice(1) + '.'); return; }
    if (keep && !S.turn.queen && L.has(S.P[0].front, 12)) a.queen = true;
    answer(a);
  }
  function hand() {
    if (BIG) return; // (the table on the stream was never sent one)
    var h = $('hand'), p = S.P[0]; h.textContent = '';
    var left = draft ? pool().slice() : p.hand.slice(); left.sort(function (a, b) { return L.rank(a) - L.rank(b) || a - b; });
    $('handLbl').textContent = p.out ? '' : WATCH ? p.name + '\u2019s hand' : 'Your hand';
    left.forEach(function (c) {
      var can = draft && L.rank(c) !== 14 && (L.rank(c) !== 1 || p.front.indexOf(c) >= 0) && draft.indexOf(null) >= 0;
      h.appendChild(cardEl(c, can ? { note: 'lay it', click: function () { draft[draft.indexOf(null)] = c; beep(SND.lay); draw(); } } : {}));
    });
  }
  // what is left to lay from while a row is being made
  function pool() { var p = S.P[0], a = p.hand.concat(p.front.filter(function (c) { return c != null; })); draft.forEach(function (c) { if (c != null) a.splice(a.indexOf(c), 1); }); return a; }
  function acts() {
    var a = $('acts'); a.textContent = ''; $('leave').textContent = '';
    if (mode) {
      if (mode.kind === 'lay' || mode.kind === 'swap') {
        var b = btn(mode.kind === 'lay' ? 'Lay these' : 'Done', function () { answer(draft.slice()); }); b.disabled = !!L.layBad(S.P[0], draft, mode.kind === 'swap'); b.id = 'go'; a.appendChild(b);
        if (mode.kind === 'swap') a.appendChild(btn('Keep my row as it was', function () { answer(null); }, true));
      } else if (mode.kind === 'joker') { var j = btn('Play the joker', function () { answer(true); }); j.id = 'go'; a.append(j, btn('Hold it', function () { answer(false); }, true)); }
      else if (mode.kind === 'court') {
        [11, 12, 13].forEach(function (r) { var c = L.courtiers(S, 0).filter(function (x) { return L.rank(x) === r; })[0]; if (c == null) return; var nm1 = L.say(c), cb = btn(nm1.charAt(0).toUpperCase() + nm1.slice(1), function () { answer(c); }); cb.setAttribute('aria-label', 'Bring my ' + nm1 + ' to court'); cb.dataset.card = c; a.appendChild(cb); });
        var pay = btn('Pay ' + Math.min(S.P[0].silver, L.ante(S)), function () { answer(null); }, true); pay.id = 'go'; a.appendChild(pay);
      }
      else if (mode.kind === 'hit') {
        if (L.has(S.P[0].front, 12) && !S.turn.queen) { var l = document.createElement('label'), c = document.createElement('input'); c.type = 'checkbox'; c.id = 'queen'; c.checked = keep; c.onchange = function () { keep = c.checked; }; l.append(c, sel.length ? 'Queen keeps my ' + L.say(S.P[0].front[L.keeps(S.P[0].front, [0, 1, 2, 3].map(function (k) { return S.P[0].front[k] == null ? 0 : L.val(S, 0, k); }), sel)]) : 'Queen keeps my best'); // (the one she would keep, by name, once the cards are picked)
          a.appendChild(l); }
        var e = btn(L.gaps(S.P[0]) ? 'Done attacking' : 'End my turn', function () { answer(null); }); e.id = 'go'; a.appendChild(e);
      }
    }
    if (TR && !TR.used && mode && (mode.kind === 'hit' || (mode.kind === 'lay' && S.dealt))) { var tb = btn('A trick', tricks, true); tb.id = 'trick'; a.appendChild(tb); }
    if (NET) return;
    if (WATCH) { $('leave').appendChild(btn('Back to the workshop', function () { location.href = 'cards-bots.html'; }, true)); return; }
    if (S && !S.end) { var w = btn(HOST != null ? (leaving ? 'Leaving when a pot is taken' : 'Leave when a pot is taken') : leaving ? 'Leaving after this round' : 'Leave the table', function () { leaving = !leaving; draw(); }, true); w.setAttribute('aria-pressed', leaving); $('leave').appendChild(w); }
  }
  /* THE SHARP (2026-12-26, Griz: "For the game, at least the 20sp table, we need a cheater that can be caught and show us how it is"; "name the cheat just Reginald,
     passing through, no history"), in Old Hob's chair at the Rail. The first time the party plays there (&sharp=1) he palms at every chance and is always caught in the
     end, by you or by Casper, and never believed: so a player sees what the sand is before risking it. Some nights after that he is back (&sharp=2): half the time his cuff is only a cuff,
     and calling him wrong costs an ante. Caught, the rules are the player's own: talk, or the sand (js/felt.js FT.watch); lost, what he had in front of him goes in the pot. */
  var REGINALD = { id: 'reginald', name: 'Reginald', face: 'reginald', style: 'counter', how: 'Passing through.', tell: { look: 'cuff', say: 'smooths his cuffs', t: 0.8, f: 0.3 } };
  var SH = null, resume = null;
  if (HOST === 0 && /[?&]sharp=(\d)/.test(location.search)) SH = { lesson: /[?&]sharp=1/.test(location.search), sees: (+QP('per') || 10) >= 14, tries: 0, over: false };
  async function sharp(i) {
    var P = S.P[i], held = function (r) { return S.disc.filter(function (c) { return L.rank(c) === r; })[0]; };
    var got = L.has(P.hand, 1) ? held(10) || held(1) : held(1) || held(10), low = P.hand.filter(function (c) { return L.rank(c) > 1 && L.rank(c) < 10; }).sort(function (a, b) { return L.rank(a) - L.rank(b); })[0];
    if (!SH || SH.over || S.round < 2 || got == null || low == null || (!SH.lesson && SH.tries >= 3)) return;
    var real = SH.lesson || Math.random() < 0.5, A = P.name; SH.tries++;
    if (real) { P.hand.splice(P.hand.indexOf(low), 1, got); S.disc.splice(S.disc.indexOf(got), 1, low); }
    var casper = S.P.filter(function (p) { return p.name === 'Casper Venn' && !p.out; })[0], caller = SH.lesson && SH.tries >= 3 ? (casper || S.P.filter(function (p, j) { return j && j !== i && !p.out; })[0]) : null;
    if (S.P[0].out && !caller) return;
    look(i, real && (SH.sees || caller) ? 'sleeve' : 'cuff'); // (the corner of the card only where his hand is seen: what is said of it is all a duller eye gets)
    var saw = real && SH.sees ? 'You see it plainly: one card goes up ' + A + '\u2019s sleeve, and another comes down.' : SH.sees && !real ? A + ' straightens his cuff over the discards. As far as you can see, his hands are clean.' : A + '\u2019s cuff brushes the discards. It might be nothing.';
    if (caller) told(caller.name + ' has ' + A + ' by the wrist. \u201cShow the table your sleeve.\u201d', true);
    else {
      say(saw); var k = await box(A, saw + (SH.lesson ? ' Palming a card is cheating, and anyone at the table may call it.' : ' Call it wrong, and you owe the table an ante.'), [['Call him out'], ['Say nothing']]);
      if (k) { log(A + '\u2019s cuff brushes the discards. You say nothing.'); return; }
      if (!real) { var fine = Math.min(S.P[0].silver, L.ante(S)); S.P[0].silver -= fine; S.pot += fine; FX.pay([[0, fine]], 'fine', S.base); told('You call ' + A + ' out, and his sleeve is empty. You owe the pot an ante for it: ' + fine + ' silver.', true); await pause(1500); return; }
      told('You call ' + A + ' out, and the card is in his sleeve.', true);
    }
    var at = P.hand.indexOf(got); P.hand.splice(at, 1, low); S.disc.splice(S.disc.indexOf(low), 1, got); SH.over = true; look(i, 'concerned');
    var d = SH.lesson ? 1 + Math.floor(Math.random() * 8) : d20(), n = d + 3, line = A + ': Persuasion ' + d + ' + 3 = ' + n + ' against ' + TR.dc + '. ';
    window.parent.postMessage({ type: 'lk:sharp' }, '*');
    if (n >= TR.dc) { var pay = Math.min(P.silver, L.ante(S)); P.silver -= pay; S.pot += pay; FX.pay([[i, pay]], 'fine', S.base); told(line + 'He is so sorry, and so polite about it, that they let it go for an ante.', true); await pause(1800); return; }
    log(line + 'Nobody believes him.', 'big');
    var w = await box('The sand', line + 'Nobody believes him. ' + 'The Hex has one answer for a cheat: alone, on the sand, to a knockout. If he wins, his chair is waiting. If he loses, his ' + P.silver + ' silver goes in the pot.', [['Watch from the rail'], ['Stay at the table']]), won;
    if (!w) { won = await new Promise(function (ok) { resume = ok; window.parent.postMessage({ type: 'lk:watch' }, '*'); }); } else won = Math.random() < 0.1;
    if (won) { told(A + ' comes back up the stairs, bleeding on his good coat, and takes his chair. Nobody can say a word about it.', true); await pause(2200); return; }
    var left = P.silver; S.pot += left; FX.pay([[i, left]], 'left', S.base); P.silver = 0; P.out = true; P.sand = true; S.disc = S.disc.concat(P.hand, P.front.filter(function (c) { return c != null; })); P.hand = []; P.front = [null, null, null, null];
    beep(SND.out); told(A + ' isn\u2019t coming back up. The ' + left + ' silver he left goes in the pot.', true); await pause(2400);
  }
  /* THE TRICKS (2026-12-25, a table in the Hex; Griz, 12-24: "options where skill check rolls from players might apply"; "cheating = fighting a fighting slave in the sand (persuasion save
     first caught)"; the spec's "The tricks"): one a game, the hero's own skill, one d20 against the table's number. READ THEM and STARE THEM DOWN and COUNT THE DECK are lawful; PALM A CARD
     is cheating, and a miss is caught: the first time that day a Persuasion save, the ante and the card back; missed, or caught again the same day, the sand (js/felt.js FT.sand). */
  var TRICKS = [
    { id: 'read', name: 'Read them', skill: 'Insight', at: 'hit', what: 'Learn whether one of them is holding an ace.' },
    { id: 'count', name: 'Count the deck', skill: 'Investigation', at: 'hit', what: 'Learn how many kings and aces are still in the pile.' },
    { id: 'stare', name: 'Stare them down', skill: 'Intimidation', at: 'hit', what: 'One of them leaves you alone until your next turn. Miss, and they come for you first.' },
    { id: 'palm', name: 'Palm a card', skill: 'Sleight of Hand', at: 'lay', what: 'Trade your lowest number for an ace or a 10 from the discards. This is cheating. Miss, and you are caught.' }];
  function d20() { return window.CARDS.pin && window.CARDS.pin.length ? window.CARDS.pin.shift() : 1 + Math.floor(Math.random() * 20); }
  function roll(skill, v) { var d = d20(), n = d + v, ok = n >= TR.dc; return { ok: ok, t: HEROES[st.hero][1] + ': ' + skill + ' ' + d + (v < 0 ? ' - ' : ' + ') + Math.abs(v) + ' = ' + n + ' against ' + TR.dc + '. ' }; }
  var odds = function (v) { return Math.max(0, Math.min(100, (21 - TR.dc + v) * 5)); };
  function lowest() { return S.P[0].hand.filter(function (c) { return L.rank(c) > 1 && L.rank(c) < 10; }).sort(function (a, b) { return L.rank(a) - L.rank(b); })[0]; }
  function box(title, text, opts) { // a dialog of the table's own: closing it any other way is the last answer
    return new Promise(function (done) {
      var d = $('dlg'), h = document.createElement('h2'), p = document.createElement('p'), e = document.createElement('div'), ans = opts.length - 1; e.className = 'end'; d.textContent = ''; h.textContent = title; p.textContent = text;
      opts.forEach(function (o, i) { var b = btn(o[0], function () { ans = i; d.close(); }, i > 0); if (o[2]) b.disabled = true; if (o[1]) { var w = document.createElement('div'); w.className = 'tr'; w.append(b, o[1]); e.appendChild(w); } else e.appendChild(b); });
      d.append(h, p, e); d.onclose = function () { d.onclose = null; done(ans); }; if (!d.open) d.showModal(); var f = e.querySelector('button:not(:disabled)'); if (f) f.focus();
    });
  }
  function told(t, big) { log(t, big ? 'big' : ''); draw(); say(t); }
  async function tricks() {
    if (!TR || TR.used || !mode) return;
    var m = mode, can = function (q) { return q.at === m.kind && (q.id !== 'palm' || (lowest() != null && S.disc.some(function (c) { return L.rank(c) === 1 || L.rank(c) === 10; }))); };
    var k = await box('One trick a game', 'Each is one roll of the d20 against ' + TR.dc + '.', TRICKS.map(function (q) { return [q.name, q.skill + ', ' + odds(TR.v[q.id]) + '%. ' + q.what + (can(q) ? '' : q.at !== m.kind ? (q.at === 'lay' ? ' Only while you fill your row.' : ' Only while you attack.') : ' Nothing to trade just now.'), !can(q)]; }).concat([['Not now']]));
    if (mode !== m || k >= TRICKS.length) return;
    var q = TRICKS[k], who = null, up = L.alive(S).filter(function (i) { return i; });
    if (q.id === 'read' || q.id === 'stare') { var w = await box(q.name, 'Who?', up.map(function (i) { return [S.P[i].name]; }).concat([['Nobody, after all']])); if (mode !== m || w >= up.length) return; who = up[w]; }
    if (q.id === 'palm') { var has = [1, 10].filter(function (r) { return S.disc.some(function (c) { return L.rank(c) === r; }); }), c = await box(q.name, 'Your ' + L.say(lowest()) + ' for which?', has.map(function (r) { return [r === 1 ? 'An ace' : 'A 10']; }).concat([['Neither, after all']])); if (mode !== m || c >= has.length) return; who = has[c]; }
    TR.used = true; var r = roll(q.skill, TR.v[q.id]);
    if (q.id === 'read') { if (r.ok) look(who, L.has(S.P[who].hand, 1) ? 'concerned' : 'skeptical'); told(r.t + (!r.ok ? S.P[who].name + ' gives nothing away.' : L.has(S.P[who].hand, 1) ? S.P[who].name + ' is holding an ace.' : S.P[who].name + ' has no ace.'), true); }
    else if (q.id === 'count') { var n = function (x) { return S.deck.filter(function (c) { return L.rank(c) === x; }).length; }, a = n(13), b = n(1); told(r.t + (r.ok ? 'In the ' + S.deck.length + ' cards of the pile: ' + a + (a === 1 ? ' king, ' : ' kings, ') + b + (b === 1 ? ' ace.' : ' aces.') : 'You lose the count.'), true); }
    else if (q.id === 'stare') { TR.stare = { i: who, ok: r.ok }; look(who, r.ok ? 'concerned' : 'skeptical'); told(r.t + (r.ok ? S.P[who].name + ' looks away, and will leave you alone until your next turn.' : S.P[who].name + ' doesn\u2019t like that, and will come for you first.'), true); }
    else {
      var low = lowest(), got = S.disc.filter(function (c) { return L.rank(c) === who; })[0], P = S.P[0];
      if (r.ok) { P.hand.splice(P.hand.indexOf(low), 1, got); S.disc.splice(S.disc.indexOf(got), 1, low); draft = P.front.slice(); told(r.t + 'Nobody sees. The ' + L.say(low) + ' is gone, and ' + (who === 1 ? 'an ace is' : 'a 10 is') + ' in your hand.', true); return; }
      draft = P.front.slice(); told(r.t + 'A hand closes on your wrist. You are caught.', true); S.P.forEach(function (p, i) { if (i) look(i, 'skeptical'); });
      if (!TR.again) {
        await box('Caught', r.t + 'The whole table has seen the card. You can still talk: Persuasion, ' + odds(TR.v.talk) + '%.', [['Talk your way out of it']]);
        var s = roll('Persuasion', TR.v.talk), pay = Math.min(P.silver, L.ante(S)); TR.again = true;
        if (s.ok) { P.silver -= pay; S.pot += pay; FX.pay([[0, pay]], 'fine', S.base); told(s.t + 'They let it go for the price of an ante: ' + pay + ' silver into the pot, and the card back where it was.', true); window.parent.postMessage({ type: 'lk:caught' }, '*'); return; }
        await box('The sand', s.t + 'Nobody at the table believes a word. The Hex has one answer for a cheat: alone, on the sand, to a knockout. Win, and your chair is waiting. Lose, and your silver stays on the table.', [['Go down to the sand']]);
      } else await box('The sand', r.t + 'Caught twice in one day, and nobody wants to hear it. Alone, on the sand, to a knockout. Win, and your chair is waiting. Lose, and your silver stays on the table.', [['Go down to the sand']]);
      log(HEROES[st.hero][1] + ' goes down to the sand.', 'big'); hold = true; window.parent.postMessage({ type: 'lk:sand', silver: P.silver }, '*');
    }
  }
  var hold = false;
  if (HOST != null) window.addEventListener('message', function (e) { if (e.source === window.parent && e.data && e.data.type === 'lk:back' && resume) { var go = resume; resume = null; go(!!e.data.won); } else if (e.source === window.parent && e.data && e.data.type === 'lk:back' && hold) { hold = false; told('Back from the sand. Nobody at the table says a word.', true); prompt(); } });
  // a gambler stared at: he can't see you to attack you; one who took it badly sees only you, for his first attack
  function stared(i, k) {
    var q = TR && TR.stare; if (!q || q.i !== i || k !== 'hit') return S;
    if (!q.ok && q.done) return S; var c = Object.assign({}, S, { P: S.P.map(function (p, j) { return (q.ok ? j === 0 : j !== 0 && j !== i) ? Object.assign({}, p, { out: true }) : p; }) }); return c;
  }
  async function askBot(i, k) {
    if (SH && k === 'lay' && S.dealt && !(S.turn && S.turn.first) && T.seats[i - 1].id === 'reginald') { await sharp(i); if (S.P[i].out) return [null, null, null, null]; }
    var s = stared(i, k), a = await bots[i - 1].ask(k, i, s);
    if (s !== S && !TR.stare.ok) { TR.stare.done = true; if (!a) a = await bots[i - 1].ask(k, i, S); }
    return a;
  }
  function prompt() {
    if (!mode) return;
    if (mode.kind === 'lay') say(S.turn && S.turn.first ? 'Nothing in your row can attack. Fill the gaps first, then attack.' : S.dealt ? 'End of your turn. Fill the gaps in your row from your hand.' : 'Lay four cards in front of you to open.' + (L.has(S.P[0].hand, 1) ? ' An ace in your hand saves a jack.' : ''));
    else if (mode.kind === 'court') say('A king holds court, and you have no face card out. Bring one from your hand, or pay the tax: ' + Math.min(S.P[0].silver, L.ante(S)) + ' silver.');
    else if (mode.kind === 'swap') say('Rearrange your row if you like: any card back to hand, any card out.');
    else if (mode.kind === 'joker') say(S.claim != null ? 'Answer with your joker? You take the claim and ' + S.limbo.length + (S.limbo.length === 1 ? ' ace' : ' aces') + '. The ante triples for good: ' + L.ante(S) / (S.mult || 1) + ' more each.' : 'Play your joker? The ante ' + (S.mult === 2 ? 'triples' : 'doubles') + ' for good: ' + L.ante(S) / (S.mult || 1) + ' more each.');
    else { var n = sel.reduce(function (t, k) { return t + L.val(S, 0, k); }, 0); say(sel.length ? 'Attacking with ' + n + '. Pick what to knock out; what\u2019s left over can splash.' : 'Your turn. Attack: pick your cards, then a target. Or pick a target first.' + (L.has(S.P[0].front, 12) && L.ready(S, 0).some(function (k) { return L.isFace(S.P[0].front[k]); }) ? ' Your queen lets your ' + (L.has(S.P[0].front, 11) ? L.has(S.P[0].front, 13) ? 'jack and king' : 'jack' : 'king') + ' attack too.' : '')); }
  }
  function answer(v) { var m = mode; if (!m) return; mode = null; clearTimeout(fidgetT); S.P.forEach(function (p, k) { if (k) look(k, 'skeptical'); }); draft = null; sel = []; m.ok(v); }
  function askMe(kind) {
    return new Promise(function (ok) {
      mode = { kind: kind, ok: ok }; sel = []; draft = kind === 'lay' || kind === 'swap' ? S.P[0].front.slice() : null;
      S.P.forEach(function (p, k) { if (k) look(k, rest(k)); });
      prompt(); draw(); fidget();
      if (PROBE) setTimeout(function () { probeAnswer(kind); }, 0);
    });
  }

  // ------------------------------------------------------------ what happened, shown
  async function tell(ev) {
    var i = ev.i, t; note(ev); if (ev.t === 'turn' && i === 0 && TR) TR.stare = null;
    if (ev.t === 'dealt') { draw(); return; }
    if (ev.t === 'ante') { log('Round ' + S.round + ': everyone pays ' + ev.ante + '.', 'rd'); say('Round ' + S.round + '. Everyone pays ' + ev.ante + '. ' + (!oth(S.lead) ? 'You go first.' : nm(S.lead) + ' goes first.')); S.P.forEach(function (p, k) { look(k, oth(k) ? 'skeptical' : 'idle'); }); draw(); FX.pay(L.alive(S).map(function (k) { return [k, ev.ante]; }), 'ante', S.base); await pause(1000); return; }
    if (ev.t === 'turn') { S.P.forEach(function (p, k) { look(k, k === i ? 'attentive' : oth(k) ? 'skeptical' : 'idle'); }); if (oth(i)) { say(nm(i) + '\u2019s turn.'); draw(); await pause(450); } return; }
    if (ev.t === 'laid') { beep(SND.lay); draw(); if (oth(i)) await pause(450); return; }
    if (ev.t === 'joker') {
      beep(SND.joker);
      var n = ev.aces + (ev.aces === 1 ? ' ace' : ' aces');
      t = (ev.second ? vb(i, 'answer', 'answers') + ' with the other joker, and ' + (oth(i) ? 'takes' : 'take') + ' the claim and ' + n + '. ' : vb(i, 'play', 'plays') + ' a joker: ' + n + ' burned. No king by the end, and the pot is ' + (oth(i) ? nm(i) + '\u2019s. ' : 'yours. ')) +
        'The ante ' + (ev.mult === 2 ? 'doubles' : 'triples') + ' for good: ' + ev.each + ' more each.';
      say(t); log(t, 'big'); if (oth(i)) look(i, 'welcoming'); JK.slid = true; if (ev.second && JK.i != null) JK.burns = [JK.i, JK.k]; JK.up = null; var from = FX.hands(i); draw();
      // (from the hand that played him to the middle; the aces round him; then under his owner's card: cards-fx.js THE JOKER. The silver goes in as he leaves the middle)
      var row = seatEls[i].row, go = FX.joker({ i: i, at: from, mine: !i && !BIG, take: ev.second ? ev.aces : 0, burn: ev.from, tuck: row.querySelector('.tuck:not(.burns)'), over: row.querySelector('.card.over') }); FX.later(go, function () { FX.pay(ev.paid, 'stake', S.base, ev.mult); }); await pause(4000); return;
    }
    if (ev.t === 'came') { t = vb(i, 'bring', 'brings') + ' a ' + L.say(ev.card) + ' to court, and ' + (oth(i) ? 'pays' : 'pay') + ' no tax.' + (L.rank(ev.card) === 13 ? ' Another king is out.' : ''); beep(SND.lay); say(t); log(t); look(i, 'welcoming'); draw(); await pause(1100); return; }
    if (ev.t === 'court') {
      var who = ev.paid.map(function (q) { return !oth(q[0]) ? 'you' : nm(q[0]); }), some = who.length > 1 ? who.slice(0, -1).join(', ') + ' and ' + who[who.length - 1] : who[0];
      t = vb(i, 'hold', 'holds') + ' court! ' + (!who.length ? 'Everyone has a face card out, and nobody pays.' : 'No face card, no invitation: ' + some + (who.length > 1 ? ' pay ' : who[0] === 'you' ? ' pay ' : ' pays ') + 'the peasant tax, ' + ev.ante + (who.length > 1 ? ' each.' : '.'));
      say(t); log(t, 'big'); beep(SND.court); look(i, 'welcoming'); ev.paid.forEach(function (q) { look(q[0], 'concerned'); }); draw(); FX.pay(ev.paid, 'tax', S.base); await pause(who.length ? 1900 : 1300); return;
    }
    if (ev.t === 'swapped') { t = vb(i, 'rearrange your', 'rearranges the') + ' row.'; log(t); if (oth(i)) say(t); draw(); await pause(700); return; }
    if (ev.t === 'burnt') { log(ev.n + (ev.n === 1 ? ' ace is' : ' aces are') + ' gone from the game.'); return; }
    if (ev.t === 'hit') {
      var g = {}, a = g[i] = {}, d = g[ev.to] = {};
      ev.from.forEach(function (k, n) { if (ev.used[n] !== ev.kept) a[k] = [ev.used[n], 'spent']; }); d[ev.at] = [ev.card, ev.ace ? 'struck' : 'dead']; if (ev.splash != null) d[ev.splashAt] = [ev.splash, 'dead splash'];
      // (the last king down with a claim on the pot: the joker wakes, and it is said with the attack that did it)
      var wakes = S.claim != null && !S.P[S.claim].out && !kingsOut() && [ev.card, ev.splash, ev.slain].concat(ev.used.filter(function (c) { return c !== ev.kept; })).some(function (c) { return c != null && L.rank(c) === 13; }) ? ' No king is left, and ' + (oth(S.claim) ? nm(S.claim) + '\u2019s' : 'your') + ' joker wakes.' : '';
      var tgt = !oth(ev.to) ? 'your ' : nm(ev.to) + '\u2019s ';
      t = vb(i, 'spend ', 'spends ').replace(/ $/, '') + ' ' + ev.used.map(L.say).join(' + ') + (ev.splash != null && L.rank(ev.splash) === 13 ? ' and ' + (oth(i) ? 'takes ' : 'take ') + tgt + 'king and ' + L.say(ev.card) // (the king named first: 16 kills a king and a 5 whichever is aimed at -- 12-26, his "Yes to leans")
        : ' on ' + tgt + L.say(ev.card) + (ev.splash != null ? ', and the splash takes the ' + L.say(ev.splash) : '')) + (ev.kept != null ? '; the queen keeps the ' + L.say(ev.kept) : '') + '.' + (ev.ace ? '' : wakes);
      say(t); log(t); beep(SND.hit); look(ev.to, 'concerned'); draw(g); if (ev.kept != null) { var kr = seatEls[i].row.children, qk = [0, 1, 2, 3].filter(function (k) { return S.P[i].front[k] != null && L.rank(S.P[i].front[k]) === 12; })[0]; FX.kept(kr[qk], kr[ev.from[ev.used.indexOf(ev.kept)]], L.rank(ev.kept) === 1); } await pause(ev.ace ? 750 : oth(i) ? 1050 : 750);
      if (ev.ace) {
        t = (!oth(ev.to) ? 'Your ace' : nm(ev.to) + '\u2019s ace') + ' takes the blow for the jack' + (ev.slain != null ? ' and kills ' + (!oth(i) ? 'your ' : nm(i) + '\u2019s ') + L.say(ev.slain) : '') + '!' + wakes;
        g = {}; if (ev.slain != null) { g[i] = {}; var gap = [0, 1, 2, 3].filter(function (k) { return S.P[i].front[k] == null && ev.from.indexOf(k) < 0; }); g[i][gap[0]] = [ev.slain, 'dead']; } if (ev.shield != null) (g[ev.to] = g[ev.to] || {})[ev.at] = [ev.shield, 'dead'];
        say(t); log(t, 'big'); beep(SND.ace); look(ev.to, 'welcoming'); look(i, 'concerned'); draw(g); await pause(1700);
      }
      draw(); return;
    }
    if (ev.t === 'pot') {
      t = ev.win == null ? (ev.kings > 1 ? ev.kings + ' kings standing. Nobody takes it: ' : 'No king standing. ') + ev.pot + ' silver carries over.' : (ev.joker ? 'No king came out. ' + vb(ev.win, 'steal', 'steals') : vb(ev.win, 'hold', 'holds') + ' the only king and ' + (oth(ev.win) ? 'takes' : 'take')) + ' the pot: ' + (ev.pot - (ev.cut || 0)) + ' silver.' + (ev.cut ? ' The house keeps ' + ev.cut + '.' : '');
      say(t); log(t, ev.win == null ? '' : 'big'); if (ev.win != null) { beep(SND.pot); look(ev.win, 'welcoming'); S.P.forEach(function (p, k) { if (k !== ev.win) look(k, 'skeptical'); }); }
      if (ev.win != null) FX.take(ev.win, ev.pot - (ev.cut || 0), S.base, ev.cut); draw(); await pause(ev.win == null ? 1300 : 2100); return;
    }
    if (ev.t === 'up') { t = nm(ev.i) + ' has had enough, and gets up with ' + ev.silver + ' silver.'; say(t); log(t, 'big'); beep(SND.out); look(ev.i, 'welcoming'); draw(); await pause(1700); return; }
    if (ev.t === 'end' && ev.broke && ev.pot) { var who2 = ev.split || [ev.win], ns = who2.map(function (k) { return oth(k) ? nm(k) : 'you'; }), nn = ns.length > 1 ? ns.slice(0, -1).join(', ') + ' and ' + ns[ns.length - 1] : ns[0], each = Math.floor(ev.pot / who2.length);
      t = 'Nobody can pay the ante. ' + nn.charAt(0).toUpperCase() + nn.slice(1) + (ns.length > 1 || nn === 'you' ? ' have' : ' has') + ' the most silver left, and ' + (ns.length > 1 ? 'split' : nn === 'you' ? 'take' : 'takes') + ' the ' + ev.pot + ' in the pot.';
      say(t); log(t, 'big'); beep(SND.pot); who2.forEach(function (k) { look(k, 'welcoming'); FX.take(k, each, S.base); }); draw(); await pause(2600); return; }
    if (ev.t === 'end' && ev.win != null && ev.pot) { t = vb(ev.win, 'are', 'is') + ' the last one sitting, and ' + (oth(ev.win) ? 'takes' : 'take') + ' the ' + ev.pot + ' silver left in the pot.'; say(t); log(t, 'big'); beep(SND.pot); FX.take(ev.win, ev.pot, S.base); draw(); await pause(1700); return; }
    if (ev.t === 'out') { t = vb(ev.i, 'can\u2019t', 'can\u2019t') + ' make the ante, and ' + (oth(ev.i) ? 'leaves' : 'leave') + ' the table.'; say(t); log(t, 'big'); beep(SND.out); draw(); await pause(1400); }
  }

  async function sit(ti, back) {
    var me = ++run, who = back && st.table && st.table.who; T = Object.assign({}, L.TABLES[ti]); T.seats = who ? who.map(function (id) { return L.TABLES[ti].seats.filter(function (q) { return q.id === id; })[0]; }) : L.lineup(T); if (SH && ti === 0) T.seats = T.seats.map(function (q) { return q.id === 'oldhob' ? REGINALD : q; }); who = T.seats.map(function (q) { return q.id; }); leaving = false; mode = null; draft = null; sel = [];
    if (back) S = back;
    else {
      var cost = T.ante * L.BUY; if (st.purse < cost) return; st.purse -= cost;
      S = L.deal([{ id: 'you', name: 'You' }].concat(T.seats.map(function (q) { return { id: q.id, name: q.name }; })), T.ante, (Math.random() * 4294967296) | 0);
      if (HOST != null) S.house = { rake: 0.05, up: T.seats.map(function (q, k) { return q.guest || q.id === 'papa' || q.id === 'reginald' ? 0 : k + 1; }).filter(Boolean) }; // (Papa never leaves his own table; the bots sent in play as they were sent)
      hist = { table: T.name, ante: T.ante, seats: [HEROES[st.hero][1]].concat(T.seats.map(function (q) { return q.name; })), began: new Date().toISOString(), log: [], rounds: [] };
      st.table = { ti: ti, who: who, hist: hist, S: JSON.parse(JSON.stringify(S)) }; save();
    }
    if (back) hist = JSON.parse(JSON.stringify(st.table && st.table.hist || { table: T.name, ante: T.ante, seats: ['You'].concat(T.seats.map(function (q) { return q.name; })), began: null, log: [], rounds: [] }));
    bots = T.seats.map(function (q) { return L.player(q); });
    $('lobby').hidden = true; $('game').hidden = false; $('log').textContent = ''; seatsUp(); draw(); window.scrollTo(0, window.innerWidth <= 700 ? $('game').offsetTop : 0); // (a phone: the table's own top, the header scrolled off)
    var walked = false;
    await L.play(S, {
      ask: function (k, i) { return i === 0 ? askMe(k) : askBot(i, k); },
      tell: tell,
      left: function () { return S.P[0].out; },
      round: function () {
        if (leaving && (HOST == null || S.taken)) { walked = true; return true; }
        st.table = { ti: ti, who: who, hist: JSON.parse(JSON.stringify(hist)), S: JSON.parse(JSON.stringify(S)) }; save(); return false;
      }
    });
    if (me !== run) return;
    settle(ti, walked);
  }
  // THE WAY INTO THE REALM (Griz, 12-24: "Beating the urtusk table congratulations and link to start the realm game with that silver?"): the second game's NEW GAME, the purse
  // and whoever sat down carried in the link (js/company.js CO.purseDoor). Off the game's own site the link is the live game's
  function realm() {
    var a = document.createElement('a'), home = /(^|\.)github\.io$|^localhost$|^127\./.test(location.hostname) || location.protocol === 'file:' ? 'index.html' : 'https://grimgriz.github.io/dragonsleep-8bit/deep16/';
    a.className = 'go'; a.id = 'realm'; a.href = home + '?purse=' + st.purse + '&lead=' + HEROES[st.hero][1].toLowerCase(); a.textContent = 'Start Dragonsleep as ' + HEROES[st.hero][1] + ' with ' + st.purse + ' silver';
    if (home !== 'index.html') a.target = '_blank'; return a;
  }
  // FOUR BOTS WATCHED (cards.html?watch, from the workshop, cards-bots.html): its four seats at the first table's ante, each answering from a worker, so one that never
  // stops only loses its chair to the house. No purse is touched
  async function watch() {
    var cfg = null, me = ++run, W, n = 0, wait = {}, slow = [false, false, false, false];
    try { cfg = JSON.parse(localStorage.getItem('deep16.loneking.bots.v1')); } catch (e) { /* none kept */ }
    var seats = cfg && cfg.seats && cfg.seats.length === 4 ? cfg.seats : ['miser', 'brawler', 'grudge', 'counter'].map(function (s) { return { style: s }; }), all = L.TABLES.reduce(function (a, T) { return a.concat(T.seats); }, []);
    var names = seats.map(function (q, i) { if (q.style) return (all.filter(function (s) { return s.style === q.style; })[0] || { name: 'The house' }).name; var m = /\bname\s*:\s*(["'`])(.{1,28}?)\1/.exec(q.code || ''); return m ? m[2] : 'Bot ' + (i + 1); });
    seats.forEach(function (q, i) { WATCHFACE[i] = L.faceOf(q, i); });
    names = names.map(function (x, i) { return names.indexOf(x) !== names.lastIndexOf(x) ? x + ' ' + (i + 1) : x; });
    T = { ante: 1, name: 'THE WORKSHOP', seats: [{}, {}, {}] }; mode = null; draft = null; sel = [];
    S = L.deal(names.map(function (x, i) { return { id: 'b' + i, name: x }; }), 1, (Math.random() * 4294967296) | 0);
    var src = L.src + '\n(' + function () { var L = self.LoneKing, B = null; self.onmessage = async function (m) { var d = m.data; if (d.seats) { B = d.seats.map(function (q) { return q.style ? L.gambler(q.style) : L.compile(q.code, function () { })(); }); return; } self.postMessage({ id: d.id, a: await B[d.i].ask(d.kind, d.i, d.S) }); }; } + ')();';
    var up = function () { W = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); W.onmessage = function (m) { var f = wait[m.data.id]; delete wait[m.data.id]; if (f) f(m.data.a); }; W.postMessage({ seats: seats.map(function (q, i) { return slow[i] ? { style: 'counter' } : q; }) }); };
    up(); $('lobby').hidden = true; $('game').hidden = false; $('log').textContent = ''; seatsUp(); draw();
    await L.play(S, { tell: tell, round: function () { return me !== run; }, ask: function (kind, i) {
      return new Promise(function (ok) { var id = ++n, late = setTimeout(function () { delete wait[id]; slow[i] = true; W.terminate(); up(); log(S.P[i].name + ' took too long: the house plays that chair now.', 'big'); ok(L.gambler('counter').ask(kind, i, S)); }, 3000);
        wait[id] = function (a) { clearTimeout(late); ok(a); }; W.postMessage({ id: id, kind: kind, i: i, S: S }); });
    } });
    W.terminate(); if (me !== run) return;
    var d = $('dlg'), h = document.createElement('h2'), q = document.createElement('p'), e = document.createElement('div'), w = S.end.win; e.className = 'end'; d.textContent = '';
    h.textContent = w == null ? 'The last pot is split' : S.P[w].name + ' clears the table'; q.textContent = 'One game, ' + S.round + ' rounds. Run a thousand in the workshop to know who is better.';
    e.append(btn('Watch another', function () { d.onclose = null; d.close(); watch(); }), btn('Back to the workshop', function () { location.href = 'cards-bots.html'; }, true)); d.append(h, q, e); d.onclose = function () { location.href = 'cards-bots.html'; };
    if (PROBE) { var pr = document.createElement('pre'); pr.id = 'probe'; pr.textContent = JSON.stringify({ win: w, name: h.textContent, rounds: S.round, slow: slow }); document.body.appendChild(pr); }
    if (!d.open) d.showModal();
  }
  /* ONE ROUND SHOWN (cards.html?show, 2027-01-02): the silver and the jokers as they move, by the game's own rules on a made table, every choice already made. The ante; Casper's joker burns the
     aces held; Vilar's burns his and takes them; Old Hob's king comes out, holds court and puts the claim to sleep; your jack takes the king, your queen keeps the jack, the joker wakes and the
     pot is Vilar's. No purse is read or kept */
  async function show() {
    var me = ++run, H = 16; T = L.TABLES[0]; mode = null; draft = null; sel = []; hist = null;
    S = L.deal([{ id: 'you', name: 'You' }].concat(T.seats.map(function (q) { return { id: q.id, name: q.name }; })), T.ante, 7); S.dealt = true; S.round = 5; S.lead = 0; S.pot = 14;
    [[[12, 11, 8, 4], [2, 3, 5, 6, 7, 1 + H, 9]], [[12 + H, 6, 3, 10], [14, 4, 5, 7, 8, 9, 2]], [[9 + H, 5, 7, 4], [13, 1 + 2 * H, 3, 2, 6, 8, 10]], [[8 + H, 6, 5, 10 + H], [14 + H, 2, 4, 7, 9, 3, 6]]].forEach(function (q, i) { S.P[i].front = q[0]; S.P[i].hand = q[1]; S.P[i].born = [1, 1, 1, 1]; S.P[i].silver = [17, 12, 20, 17][i]; });
    $('lobby').hidden = true; $('game').hidden = false; $('log').textContent = ''; seatsUp(); draw(); await pause(900);
    var hit = { 2: [{ from: [0], to: 1, at: 1, queen: false }], 0: [{ from: [1], to: 2, at: 0, queen: true }] }, once = false;
    await L.play(S, { tell: tell, round: function () { if (once || me !== run) return true; once = true; return false; }, ask: async function (k, i) {
      if (k === 'joker') return i === 1 || i === 3; if (k === 'swap' || k === 'court') return null; if (k === 'hit') { var a = (hit[i] || []).shift() || null; if (a && !i) await pause(900); return a; }
      var row = S.P[i].front.slice(), pool = S.P[i].hand.filter(function (c) { return L.rank(c) !== 1 && L.rank(c) !== 14; }).sort(function (a, b) { return L.rank(b) - L.rank(a); }); return row.map(function (c) { return c == null ? pool.shift() : c; }); } });
    if (me !== run) return; if (PROBE) { var pr = document.createElement('pre'); pr.id = 'probe'; pr.textContent = JSON.stringify({ seen: FX.seen, silver: S.P.map(function (p) { return p.silver; }), pot: S.pot, said: [].map.call($('log').children, function (l) { return l.textContent; }) }); document.body.appendChild(pr); return; }
    $('acts').textContent = ''; $('leave').textContent = ''; $('acts').append(btn('Show it again', show), btn('To the gambling floor', function () { location.href = 'cards.html'; }, true));
  }
  // a table in the Hex ended: what happened, the history to save, and back to the floor with the silver
  function settleHost(ti, walked) {
    var won = !!S.end && S.end.win === 0, back = S.P[0].silver, all = st.purse + back, d = $('dlg'), h = document.createElement('h2'), p = document.createElement('p'), e = document.createElement('div'), papa = won && ti === L.LAST, sent = false; e.className = 'end'; d.textContent = '';
    h.textContent = papa ? 'You beat Papa Urtusk' : won ? 'You clear the table' : walked ? 'You get up from the table' : S.end && S.end.split ? 'The last pot is split' : 'You are out';
    p.textContent = (papa ? 'Papa Urtusk looks at you for a long moment and says nothing, which from Papa is a great deal. ' : '') + (back ? 'You bring ' + back + ' silver back to the party, ' + all + ' in all.' : 'Nothing comes back. The party has ' + all + ' silver.');
    if (papa) { var cv = document.createElement('canvas'); paint(cv, 'papa', 'welcoming'); d.appendChild(cv); }
    var go = btn('Back to the gambling floor', function () { d.close(); }); go.id = 'back'; e.appendChild(go); histBtns(e, h);
    d.append(h, p, e); mode = null; draw(); $('leave').textContent = '';
    d.onclose = function () { if (sent) return; sent = true; window.parent.postMessage({ type: 'lk:done', silver: back, won: won, walked: walked, rounds: S.round }, '*'); }; if (!d.open) d.showModal(); go.focus();
  }
  function settle(ti, walked) {
    if (HOST != null) { settleHost(ti, walked); return; }
    var won = S.end && S.end.win === 0, back = S.P[0].silver, side = L.TABLES[ti].side, next = !side && ti < L.LAST ? L.TABLES[ti + 1] : null, first = won && st.open === ti + 1 && next, papa = won && ti === L.LAST;
    st.purse += back; st.table = null; st.best = Math.max(st.best, st.purse); if (first) st.open = ti + 2; if (papa) st.beat = true; save();
    var broke = st.purse < L.TABLES[0].ante * L.BUY, d = $('dlg'); d.textContent = '';
    var h = document.createElement('h2'), p = document.createElement('p'), e = document.createElement('div'); e.className = 'end';
    h.textContent = papa ? 'Congratulations! You beat Papa Urtusk' : won ? 'You clear the table' : walked ? 'You walk away' : S.end && S.end.split ? 'The last pot is split' : 'You are out';
    p.textContent = papa ? 'Papa Urtusk looks at you for a long moment and says nothing, which from Papa is a great deal. You leave his table with ' + back + ' silver, ' + st.purse + ' in all. It spends in the realm, too.'
      : won ? 'The last chair is yours: ' + back + ' silver. Your purse holds ' + st.purse + '.' + (first ? ' There is a seat for you at a bigger table now, ' + next.ante + ' silver a hand.' : '')
      : broke ? 'Your purse is down to ' + st.purse + ' silver, and the cheapest chair costs ' + L.BUY + '.' : 'You bring ' + back + ' silver back from the table. Your purse holds ' + st.purse + '.';
    if (papa) { var cv = document.createElement('canvas'); paint(cv, 'papa', 'welcoming'); d.appendChild(cv); }
    if (papa) e.appendChild(realm());
    if (broke) e.appendChild(btn('Start again with 100 silver', function () { var o = st; st = fresh(); st.hero = o.hero; st.fast = o.fast; st.sound = o.sound; st.best = o.best; save(); d.close(); }));
    else e.appendChild(btn('Back to the floor', function () { d.close(); }));
    histBtns(e, h);
    d.append(h, p, e); S.end = S.end || {}; d.onclose = lobby; if (PROBE) { window.PROBED = { won: won, purse: st.purse, open: st.open, back: back, title: h.textContent, rounds: S.round, errs: window.PROBE_ERR || [] }; var pr = document.createElement('pre'); pr.id = 'probe'; pr.textContent = JSON.stringify(window.PROBED); document.body.appendChild(pr); } if (!d.open) d.showModal();
  }
  function histBtns(e, h) {
    if (hist && hist.rounds.length) {
      var keepB = btn('Save the play history', function () { var f = history(h.textContent), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([f.text], { type: 'application/json' })); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 8000); keepB.textContent = 'Saved: ' + f.name; }, true); keepB.id = 'keepHist';
      var copyB = btn('Copy it', function () { var no = function () { copyB.textContent = 'Copying is blocked here'; }; try { navigator.clipboard.writeText(history(h.textContent).text).then(function () { copyB.textContent = 'Copied'; }, no); } catch (x) { no(); } }, true);
      e.append(keepB, copyB);
    }
  }

  // ------------------------------------------------------------ the lobby
  function lobby() {
    run++; S = null; mode = null; $('game').hidden = true; var b = $('lobby'); b.hidden = false; b.textContent = '';
    if (st.purse < L.BUY && !st.table) { var o = st; st = fresh(); st.hero = o.hero; st.fast = o.fast; st.sound = o.sound; st.best = o.best; save(); }
    $('purse').textContent = 'Purse: ' + st.purse + ' silver';
    var h = document.createElement('h1'); h.textContent = 'The gambling floor'; var p = document.createElement('p');
    p.textContent = 'Four chairs, two decks, one pot. Keep the only king on the table when the round ends and the pot is yours. Be the last one able to pay the ante, and the next table opens.' + (st.best > 100 ? ' Your best purse: ' + st.best + ' silver.' : '') + (st.beat ? ' You have beaten Papa Urtusk.' : '');
    var hs = document.createElement('div'); hs.className = 'heroes'; hs.setAttribute('role', 'group'); hs.setAttribute('aria-label', 'Who sits down');
    HEROES.forEach(function (q, i) { var c = btn('', function () { st.hero = i; save(); lobby(); }); c.setAttribute('aria-pressed', st.hero === i); c.append(paint(document.createElement('canvas'), q[0], 'idle'), q[1]); hs.appendChild(c); });
    var g = document.createElement('div'); g.className = 'tables';
    L.TABLES.forEach(function (t, i) {
      var c = document.createElement('article'), open = t.side || i < st.open, cost = t.ante * L.BUY, here = st.table && st.table.ti === i; c.className = 'tbl' + (i === L.LAST ? ' papa' : '') + (t.side ? ' side' : '') + (open ? '' : ' shut');
      var hd = document.createElement('h2'), nmT = t.name.toLowerCase().replace(/(^|\s)(papa|the)/, function (m) { return m.charAt(0).toUpperCase() + m.slice(1); }).replace('cosmu', 'CosMu'); hd.textContent = nmT;
      var f = document.createElement('div'); f.className = 'faces'; t.seats.forEach(function (q, k) { f.appendChild(paint(document.createElement('canvas'), q.face, 'skeptical', k === 0)); });
      var u = document.createElement('ul'); t.seats.forEach(function (q) { var li = document.createElement('li'), n = document.createElement('b'); n.textContent = q.name + '. '; li.append(n, q.how); u.appendChild(li); });
      var credit = null; if (t.side) { var cr = document.createElement('p'), ln = document.createElement('a'); cr.className = 'credit'; ln.href = 'cards-bots.html'; ln.textContent = 'Bring one of your own.'; cr.append('Bots by ' + t.by + ', sent in by ' + t.from + '. Three of the four sit, and two of them are always partners. ', ln); credit = cr; hd.textContent += ', the hardest table'; }
      var go = btn(here ? 'Back to your chair' : !open ? 'Win the table before it' : st.purse < cost ? 'Needs ' + cost + ' silver' : 'Sit down: ' + cost + ' silver, ante ' + t.ante, function () { sit(i, here ? st.table.S : null); });
      go.id = 'sit' + i; go.disabled = !here && (!open || st.purse < cost || !!st.table); c.append(hd, f, u); if (credit) c.appendChild(credit); c.appendChild(go); g.appendChild(c);
    });
    var tx = document.createElement('div'), it = document.createElement('div'); it.className = 'intro'; tx.append(h, p); if (st.beat && !st.table) tx.appendChild(realm()); var wk = document.createElement('a'); wk.className = 'go bots'; wk.href = 'cards-bots.html'; wk.textContent = 'Bring a bot, win a chair beside Papa'; tx.appendChild(wk); it.append(tx, hs); b.append(it, g);
  }

  function rules() {
    var d = $('dlg'); if (d.open) return; d.onclose = null;
    d.innerHTML = '<h2>How it plays</h2><p>Two decks and two jokers, shuffled together. Everyone buys in for 20 antes, lays four cards in front of them and holds seven.</p>' +
      '<h3>A round</h3><ol><li>Everyone pays the ante. It goes up every four rounds.</li><li>Anyone holding a joker may play it.</li><li>Each player in turn attacks, then fills their row back to four and draws up to seven. If nothing in your row can attack when your turn comes, you fill it first.</li><li>If exactly one king is on the table, his owner takes the pot. If not, it carries over.</li><li>The lead passes on.</li></ol>' +
      '<h3>Attacking</h3><p>Number cards attack, and add together. While your queen is on the table your jacks and kings can attack too, for 11. A number costs its value to knock out; a face card costs 10. Cards you attack with are spent.</p><p><b>Splash:</b> what is left over can take one more card from the same row. It takes the dearest one that costs at least one less than what you have left. An 8 on a 3 leaves 5, so it takes a 4 as well, but not a 5.</p>' +
      '<h3>The cards that matter</h3><ul><li><b>Jack:</b> while he stands, nothing else in his row can be hit.</li><li><b>Queen:</b> your jacks and kings can attack while she stands. Once a turn she keeps one attacker on the table: a king first, then a jack, then your hardest hitter. It can\u2019t attack again that turn.</li><li><b>King:</b> alone on the table at the end of the round, he wins the pot. Two kings win nobody anything, even when both are yours. When he comes out he <b>holds court</b>: every other player with no jack, queen or king on deck is a peasant, and pays the ante again into the pot. If you have a face card in hand and an empty slot, you can bring it out instead of paying.</li><li><b>Ace:</b> held in hand, it saves your jack. When he\u2019s knocked down the ace is discarded instead and he stays, and it kills a face card of the attacker\u2019s: king first, then queen, then jack. You never lay an ace.</li>' +
      '<li><b>Joker:</b> burns every ace in every hand, lets you rearrange your row, and takes the pot if no king is out when the round ends. If somebody answers with the other joker, theirs burns yours and gets the claim and the burned aces. One each a round. A joker never comes back.</li><li><b>The stakes:</b> one joker doubles the ante for the rest of the table, and the second triples it, in that round or any later one. Everyone pays the difference at once, and the peasant tax goes up with it. If you can\u2019t cover it, you pay what you have left.</li></ul>' +
      (NET ? '' : '<h3>Faces</h3><p>Everyone at the table has a habit, and some of them mean an ace in hand. Some mean nothing. The better the table, the less it shows.</p>') +
      '<h3>Out</h3><p>If you can\u2019t pay the ante you are out, and keep what you have left. The last one sitting takes what is in the pot. If nobody can pay, whoever has the most silver left takes it, and a tie splits it. ' + (NET ? 'Close your window or run out of time and the house plays your chair; come back and it is yours again.' : HOST != null ? '</p><h3>Tricks</h3><p>One a game, on your turn, by the skill of whoever sits: read a player for an ace, count the kings and aces left in the pile, stare somebody down, or palm a card. Only palming is cheating, and you aren\u2019t the only one who might try it. Get caught and you talk your way out, or you fight for your chair on the sand.</p><h3>Getting up</h3><p>You may get up with the silver in front of you only when a pot has just been taken, and so may the others. The house keeps 5% of each pot won, in whole silver.' : 'You may leave after any round with the silver in front of you, but only winning the table opens the next.') + '</p><div class="end"></div>';
    d.querySelector('.end').appendChild(btn('Close', function () { d.close(); })); d.showModal(); d.scrollTop = 0;
  }
  function chrome() { $('bFast').textContent = st.fast ? 'Quick' : 'Steady'; $('bFast').setAttribute('aria-pressed', st.fast); $('bFast').setAttribute('aria-label', 'Speed: ' + (st.fast ? 'quick' : 'steady')); $('bSound').textContent = 'Sound ' + (st.sound ? 'on' : 'off'); $('bSound').setAttribute('aria-pressed', st.sound); }
  $('bRules').onclick = rules; $('bFast').onclick = function () { st.fast = !st.fast; $('game').style.setProperty('--r', st.fast ? 0.35 : 1); save(); chrome(); }; $('bSound').onclick = function () { st.sound = !st.sound; save(); chrome(); };

  // the check's own hand: a bot's choice made through the page's own buttons and cards (cards.html?probe)
  var auto = null;
  function probeAnswer(kind) {
    if (!mode) return;
    auto = auto || L.gambler('counter'); var want = auto.ask(kind, 0, S), err = function (m) { (window.PROBE_ERR = window.PROBE_ERR || []).push(m); }, cardsIn = function (id) { return Array.prototype.slice.call(document.querySelectorAll(id)); };
    if (kind === 'lay' || kind === 'swap') {
      if (kind === 'swap') for (var z = 0; z < 4; z++) { var bk = seatEls[0].row.children[z]; if (bk.tagName === 'BUTTON') bk.click(); }
      want.forEach(function (c, k) { if (c == null || draft[k] != null) return; var at = pool().sort(function (a, b) { return L.rank(a) - L.rank(b) || a - b; }).indexOf(c), e = cardsIn('#hand .card')[at]; if (!e || e.tagName !== 'BUTTON') err('no card to lay: ' + L.say(c)); else e.click(); });
      var g = $('go'); if (g.disabled) { err(kind + ' refused: ' + L.layBad(S.P[0], draft, kind === 'swap')); answer(want); } else g.click();
    } else if (kind === 'court') { var cq = want == null ? $('go') : document.querySelector('#acts [data-card="' + want + '"]'); if (cq) cq.click(); else { err('no such face card to bring'); answer(null); } }
    else if (kind === 'joker') { if (want) $('go').click(); else $('acts').children[1].click(); }
    else if (!want) $('go').click();
    else { want.from.forEach(function (k) { seatEls[0].row.children[k].click(); }); var q = $('queen'); if (q && q.checked !== want.queen) q.click(); var te = seatEls[want.to].row.children[want.at]; if (te.tagName !== 'BUTTON' || !te.classList.contains('can')) err('the target does not light'); te.click(); if (mode && mode.kind === 'hit' && sel.length) { err('the attack was not taken'); answer(null); } }
  }
  window.CARDS = { get sharp() { return SH; }, sit: sit, bot: askBot, get fx() { return FX; }, get S() { return S; }, get st() { return st; } };
  // KEYS AND THE PAD at a table in the Hex, where the rest of the game is played so: the arrows or WASD (the pad's cross or stick) go to the nearest button that way, E or Enter (A) presses
  // it. The table is drawn anew at every step, so the place is kept, not the button
  function steer() {
    var at = null, live = function () { var r = $('dlg').open ? $('dlg') : document; return Array.prototype.filter.call(r.querySelectorAll('button:not(:disabled),input'), function (b) { return b.offsetParent; }); };
    var mid = function (b) { var q = b.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; };
    var go = function (dx, dy) {
      var bs = live(), a = document.activeElement, on = bs.indexOf(a) >= 0, p = on ? mid(a) : at, best = null, bd = 1e9; if (!bs.length) return;
      if (!p) { best = $('dlg').open ? bs[0] : document.querySelector('#hand button') || ($('go') && !$('go').disabled ? $('go') : bs[0]); }
      else bs.forEach(function (b) { if (b === a) return; var q = mid(b), x = q[0] - p[0], y = q[1] - p[1], al = x * dx + y * dy, off = Math.abs(x * dy) + Math.abs(y * dx), d = al + off * 2.5; if (al > 4 && d < bd) { bd = d; best = b; } });
      if (best) { best.focus(); at = mid(best); best.scrollIntoView({ block: 'nearest' }); }
    };
    var press = function () { var a = document.activeElement, bs = live(); if (bs.indexOf(a) < 0) { if (!at) { go(0, 0); return; } a = bs.sort(function (m, n) { var f = function (b) { var q = mid(b); return Math.hypot(q[0] - at[0], q[1] - at[1]); }; return f(m) - f(n); })[0]; if (!a) return; a.focus(); return; } at = mid(a); a.click(); setTimeout(function () { if (live().indexOf(document.activeElement) < 0) { var full = draft && $('go') && !$('go').disabled && !$('dlg').open && !document.querySelector('#hand button'), b = full ? $('go') : live().sort(function (m, n) { var f = function (z) { var q = mid(z); return Math.hypot(q[0] - at[0], q[1] - at[1]); }; return f(m) - f(n); })[0]; if (b) b.focus(); } }, 30); };
    var K = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
    window.addEventListener('keydown', function (e) { if (e.ctrlKey || e.metaKey || e.altKey) return; if (K[e.code]) { e.preventDefault(); go(K[e.code][0], K[e.code][1]); } else if (e.code === 'KeyE' && !e.repeat) { e.preventDefault(); press(); } });
    var was = {}; setInterval(function () {
      var ps = navigator.getGamepads ? navigator.getGamepads() : [], n = { l: 0, r: 0, u: 0, d: 0, a: 0 };
      for (var i = 0; i < ps.length; i++) { var g = ps[i]; if (!g) continue; var b = function (k) { return g.buttons[k] && g.buttons[k].pressed; }; if (b(14) || g.axes[0] < -0.6) n.l = 1; if (b(15) || g.axes[0] > 0.6) n.r = 1; if (b(12) || g.axes[1] < -0.6) n.u = 1; if (b(13) || g.axes[1] > 0.6) n.d = 1; if (b(0)) n.a = 1; }
      if (n.l && !was.l) go(-1, 0); if (n.r && !was.r) go(1, 0); if (n.u && !was.u) go(0, -1); if (n.d && !was.d) go(0, 1); if (n.a && !was.a) press(); was = n;
    }, 40);
  }
  chrome();
  if (NET) { T = { seats: [{}, {}, {}] }; NET.up({ get S() { return S; }, set S(s) { S = s; }, get mode() { return mode; }, get fx() { return FX; }, seats: seatsUp, draw: draw, tell: tell, ask: askMe, say: say, rules: rules, sound: function (on) { st.sound = on; chrome(); },
    off: function () { mode = null; draft = null; sel = []; clearTimeout(fidgetT); } }); return; }
  if (HOST != null) { steer(); window.parent.postMessage({ type: 'lk:up' }, '*'); sit(HOST); if (PROBE) st.sound = false; return; }
  if (WATCH) { watch(); return; }
  if (/[?&]show\b/.test(location.search)) { show(); return; }
  lobby();
  if (PROBE) { st.purse = 1000; sit(+(/probe=(\d)/.exec(location.search) || [0, 0])[1] || 0); }
})();
