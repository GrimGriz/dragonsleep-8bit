/* THE BOT WORKSHOP (deep16/cards-bots.html, whose head has Griz's words): four seats, each a house gambler or the visitor's code; the games run in a worker made of the
   game's own rules (LoneKing.src) and the bots, so a bot that never stops is stopped here, and one that is wrong is only a fault. Kept in deep16.loneking.bots.v1. */
'use strict';
(function () {
  var L = window.LoneKing, $ = function (i) { return document.getElementById(i); }, KEY = 'deep16.loneking.bots.v1', PROBE = /[?&]probe\b/.test(location.search);
  var STARTER = [
    '({',
    '  name: "Number Nine",',
    '  by: "your name here",',
    '  say: "Stops while the pot is theirs.",',
    '',
    '  // THE EASY WAY: turn these up and down. No code needed.',
    '  knobs: {',
    '    kill: 1.8,    // wanting to knock out anything at all',
    '    hunt: 5,      // wanting kings down',
    '    face: 0.9,    // extra for any face card',
    '    cost: 0.9,    // hating to spend a card',
    '    fear: 0.7,    // of the ace behind a jack',
    '    rich: 0.3,    // going for the one with the most silver',
    '    grudge: 0,    // going for whoever hit you last',
    '    weak: 0,      // going for the thinnest row',
    '    pot: 9,       // antes in the pot before a joker is worth it',
    '    wild: 0,      // pure chance',
    '    read: true,   // sees when a king\'s fall helps somebody else',
    '    king: "late"  // "now" lays a king at once, "late" waits',
    '  },',
    '',
    '  // THE FUN WAY: write any of lay, swap, joker or hit yourself.',
    '  hit(v, t) {',
    '    const mine = t.kings(v, v.me) > 0;',
    '    // a joker of mine is down: every king has to go',
    '    if (v.claim === v.me) {',
    '      const king = t.legal(v).find(a => t.rank(a.card) === 13);',
    '      if (king) return king;',
    '    }',
    '    // my king is out and I play last: the pot is mine, so stop here',
    '    if (mine && v.after === 0 && v.P.every((p, i) => i === v.me || !t.kings(v, i))) return null;',
    '    return t.house.hit(v);',
    '  }',
    '})'].join('\n');
  var HOUSE = []; L.TABLES.forEach(function (T) { T.seats.forEach(function (q) { if (!HOUSE.some(function (h) { return h[0] === q.style; })) HOUSE.push([q.style, q.name, q.how]); }); });
  var st = { seats: [{ code: STARTER }, { style: 'miser' }, { style: 'brawler' }, { style: 'counter' }], at: 0 };
  try { var g = PROBE ? null : JSON.parse(localStorage.getItem(KEY)); if (g && g.seats && g.seats.length === 4) st = g; } catch (e) { /* no storage: the starter */ }
  function save() { if (PROBE) return; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* the same */ } }

  function nameOf(q, i) { if (q.style) return (HOUSE.filter(function (h) { return h[0] === q.style; })[0] || ['', 'The house'])[1]; var m = /\bname\s*:\s*(["'`])(.{1,28}?)\1/.exec(q.code || ''); return m ? m[2] : 'Your bot ' + (i + 1); }
  function field(k, d) { var m = new RegExp('\\b' + k + '\\s*:\\s*(["\'`])(.{1,80}?)\\1').exec(st.seats[st.at].code || ''); return m ? m[2] : d; }

  // ------------------------------------------------------------ the seats
  function draw(res) {
    var h = $('seats'); h.textContent = '';
    st.seats.forEach(function (q, i) {
      var d = document.createElement('section'), cv = document.createElement('canvas'), lb = document.createElement('label'), sl = document.createElement('select'), face = L.faceOf(q, i), c = L.CELL[face];
      d.className = 'seat' + (!q.style && st.at === i ? ' on' : ''); cv.width = c[0] * 2; cv.height = c[1] * 2; cv.setAttribute('aria-hidden', 'true');
      var im = new Image(); im.onload = function () { var x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(im, 0, 3 * c[1], c[0], c[1], 0, 0, cv.width, cv.height); }; im.src = 'art/pt_' + face + '.png';
      sl.id = 'seat' + i; lb.htmlFor = sl.id; lb.textContent = 'Seat ' + (i + 1) + ': ' + nameOf(q, i);
      [['', 'My own code']].concat(HOUSE.map(function (o) { return [o[0], o[1] + ', ' + o[2].charAt(0).toLowerCase() + o[2].slice(1).replace(/\.$/, '')]; })).forEach(function (o) { var e = document.createElement('option'); e.value = o[0]; e.textContent = o[1]; if ((q.style || '') === o[0]) e.selected = true; sl.appendChild(e); });
      sl.onchange = function () { var old = st.seats[i].code; st.seats[i] = sl.value ? { style: sl.value, code: old } : { code: old || STARTER.replace('Number Nine', 'Number ' + (i + 1)) }; if (!sl.value) st.at = i; save(); draw(); editor(); };
      d.append(cv, lb, sl);
      if (!q.style) { var b = document.createElement('button'); b.type = 'button'; b.className = 'quiet'; b.id = 'edit' + i; b.textContent = st.at === i ? 'Editing this one' : 'Edit this one'; b.onclick = function () { st.at = i; save(); draw(res); editor(); $('code').focus(); }; d.appendChild(b); }
      if (res) {
        var p = 100 * res.wins[i] / res.done, w = document.createElement('div'), br = document.createElement('div'), it = document.createElement('i'), s = document.createElement('div');
        w.className = 'win'; w.textContent = p.toFixed(1) + '%'; br.className = 'bar'; it.style.width = Math.min(100, p) + '%'; br.appendChild(it); s.className = 'small'; s.textContent = 'won ' + res.wins[i] + ' of ' + res.done; d.append(w, br, s);
      }
      h.appendChild(d);
    });
  }
  function editor() {
    var q = st.seats[st.at]; if (q.style) { var k = st.seats.findIndex(function (x) { return !x.style; }); if (k >= 0) { st.at = k; q = st.seats[k]; } }
    $('edit').hidden = !!q.style; if (q.style) return; $('ttl').textContent = 'Seat ' + (st.at + 1) + ': ' + nameOf(q, st.at); if ($('code').value !== q.code) $('code').value = q.code; send();
  }
  function send() {
    var code = st.seats[st.at].code || '', nm = nameOf(st.seats[st.at], st.at), head = '**A bot for Knaves and Blades**\n\nName: ' + nm + '\nBy: ' + field('by', '') + '\n\nI agree it can ship in Dragonsleep under the game\'s licence (CC BY-NC-SA 4.0), with my name.\n\n', long = code.length > 4200;
    $('send').href = 'https://github.com/GrimGriz/dragonsleep-8bit/issues/new?title=' + encodeURIComponent('Bot: ' + nm) + '&body=' + encodeURIComponent(head + '```js\n' + (long ? '(paste the code here: it is too long for the link, use "Copy the code")' : code) + '\n```\n');
  }

  // ------------------------------------------------------------ the games, in a worker
  var W = null, dog = 0;
  function worker(body) { var u = URL.createObjectURL(new Blob([L.src + '\n' + body], { type: 'text/javascript' })), w = new Worker(u); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); return w; }
  function stop(msg) { if (W) W.terminate(); W = null; clearTimeout(dog); $('run').textContent = 'Run the games'; if (msg != null) $('state').textContent = msg; }
  function faults(list) { var f = $('faults'); f.hidden = !list.length; f.textContent = list.join('\n'); }
  var BATCH = '(' + function () {
    self.onmessage = async function (m) {
      var L = self.LoneKing, d = m.data, faults = [], count = [0, 0, 0, 0], mk = d.seats.map(function (q, i) { return q.style ? function () { return L.gambler(q.style); } : L.compile(q.code, function (t) { count[i]++; if (count[i] <= 3) faults.push([i, t]); }); });
      var wins = [0, 0, 0, 0], house = 0, rounds = 0, g;
      for (g = 0; g < d.n; g++) {
        var B = mk.map(function (f) { return f(); }), rot = g % 4, who = [0, 1, 2, 3].map(function (k) { return (k + rot) % 4; }); // (the chairs move round, so no seat is lucky)
        var S = L.deal(who.map(function (k) { return { id: String(k), name: 'seat ' + (k + 1) }; }), 1, d.seed + g * 7919);
        await L.play(S, { ask: function (kind, i, S) { return B[who[i]].ask(kind, i, S); } });
        if (S.end.win == null) house++; else wins[who[S.end.win]]++; rounds += S.round;
        if (g % 20 === 19 || g === d.n - 1) self.postMessage({ done: g + 1, wins: wins, house: house, rounds: rounds, faults: faults, count: count, end: g === d.n - 1 });
      }
    };
  } + ')();';
  function run(n, cb) {
    stop(); faults([]); $('run').textContent = 'Stop'; $('state').textContent = 'Dealing.';
    var pet = function () { clearTimeout(dog); dog = setTimeout(function () { stop('Stopped: a bot took more than eight seconds over a move. Look for a loop that never ends.'); if (cb) cb(null); }, 8000); };
    try { W = worker(BATCH); } catch (e) { stop('This browser would not start the games: ' + e.message); return; }
    W.onerror = function (e) { stop('The games broke: ' + e.message); if (cb) cb(null); };
    W.onmessage = function (m) {
      var r = m.data; pet(); $('state').textContent = r.done + ' games.';
      if (!r.end) return;
      draw(r); faults(r.faults.map(function (f) { return 'Seat ' + (f[0] + 1) + ', ' + nameOf(st.seats[f[0]], f[0]) + ': ' + f[1]; }).concat(r.count.map(function (c, i) { return c > 3 ? 'Seat ' + (i + 1) + ': ' + c + ' faults in all; the house played those moves.' : ''; }).filter(Boolean)));
      stop(r.done + ' games, ' + (r.rounds / r.done).toFixed(1) + ' rounds each. ' + r.house + ' ended in a split pot. An even share is 25%, give or take ' + (100 / Math.sqrt(r.done) * 0.87).toFixed(1) + ' points of luck.'); if (cb) cb(r);
    };
    pet(); W.postMessage({ seats: st.seats, n: n, seed: PROBE ? 11 : (Math.random() * 1e9) | 0 });
  }

  function copy(t, b) { var was = b.textContent, say = function (x) { b.textContent = x; setTimeout(function () { b.textContent = was; }, 1600); }; if (!navigator.clipboard) { say('Copying is blocked here'); return; } navigator.clipboard.writeText(t).then(function () { say('Copied'); }, function () { say('Copying is blocked here'); }); }
  function brief() {
    return 'Write a bot for KNAVES AND BLADES, a card game for four. Answer with one JavaScript object in parentheses, nothing else, in the shape of the starter below.\n\nTHE GAME\n' +
      '- Two decks and two jokers, one shared pile. Four cards face up in front of each player (the row), seven in hand. Everyone starts with 20 silver.\n- A round: all pay the ante (it rises by 1 every 4 rounds); jokers may be played; each player in turn attacks, then fills their row to four and draws to seven (if nothing in the row can attack as the turn begins, it is filled first too, without a draw); then the pot is checked.\n' +
      '- Attack: number cards in your row add together and are discarded. A number costs its value to knock out, a face card costs 10. While a queen is on your row your jacks and kings attack for 11 (spent like any attacker, unless she keeps one); without her, and she herself, face cards never attack.\n- Splash, automatic: what is left over also takes one more card from the same row, the dearest that costs at least one less than what is left. Never more than one. An ace that saves a jack stops it.\n- An ace is never laid and never stands in a row.\n- Jack: while he stands, nothing else in his row can be hit. Queen: once a turn she saves one of the cards you attack with: a king first, then a jack, then the hardest hitter. King: if exactly one king is on the table when the round ends, his owner takes the pot; otherwise it carries over.\n' +
      '- Ace in hand: when your jack is knocked down the ace is discarded instead, he stays where he is, and it kills a face card of the attacker (king, then queen, then jack).\n- Holding court: when a king is laid, every other player with no face card in their row pays the ante again. One who has an empty slot and a face card in hand may put it there instead of paying. A king brought so holds no court, but counts as a king.\n' +
      '- Joker: burns all aces in hands, lets its player rearrange their row, and claims the pot if no king is out at the end. It doubles the ante for the rest of the game. A second player may answer with the other joker: it takes the claim and the burned aces. Once both jokers have been played, in one round or two, the ante is tripled for good.\n- If you cannot pay the ante you are out. The last one sitting wins. If nobody can pay, whoever has the most silver left takes the pot; a tie splits it.\n\n' +
      'THE INTERFACE\n- lay(v, t): return the row, four cards, never an ace from the hand (leave a slot null only if aces and jokers are all you have); cards already in v.P[v.me].front keep their places. swap(v, t): any four, or null. joker(v, t): true to play it. hit(v, t): one of t.legal(v) or null to stop; asked again after each hit. court(v, t): a face card from v.hand to bring to court, or null to pay. Leave any out and the house plays it.\n' +
      '- v: me, hand, pot, ante, base, round, claim (seat or null), burnt (jokers gone), order, after (players still to act), last, queenUsed, ready (slots that can attack), vals (what each of your slots hits for), P[i] = { name, front, held, silver, out, hitBy, aces, armed (always false now) }.\n- t: rank(card), isFace(card), cost(card), kings(v, i), dressed(v, i), legal(v) -> [{ from, to, at, queen, card, spend, splash (the second card it takes, or null) }], house.lay / swap / joker / hit / court.\n- Cards are numbers: use t.rank. No network, no page, no timers. Be quick: thousands of games are played.\n\nTHE STARTER\n' + STARTER + '\n';
  }

  // ------------------------------------------------------------ the buttons
  $('code').addEventListener('input', function () { st.seats[st.at].code = $('code').value; save(); $('ttl').textContent = 'Seat ' + (st.at + 1) + ': ' + nameOf(st.seats[st.at], st.at); send(); });
  $('code').addEventListener('change', function () { draw(); });
  $('run').onclick = function () { if (W) { stop('Stopped.'); return; } run(+$('n').value); };
  $('all').onclick = function () { st.seats = st.seats.map(function (q, i) { return q.style ? { code: q.code || STARTER.replace('Number Nine', 'Number ' + (i + 1)) } : q; }); save(); draw(); editor(); };
  $('watch').onclick = function () { save(); location.href = 'cards.html#watch'; };
  $('copy').onclick = function () { copy(st.seats[st.at].code, $('copy')); }; $('brief').onclick = function () { copy(brief(), $('brief')); };
  $('reset').onclick = function () { st.seats[st.at].code = STARTER; save(); draw(); editor(); };
  draw(); editor();
  window.BOTS = { run: run, st: st, brief: brief, draw: draw };
  if (PROBE) { // (the check: the starter against the house, then four scripted seats -- one that throws, one that answers nonsense, one that tries to reach out -- then one that never ends)
    var out = {}, fin = function () { var p = document.createElement('pre'); p.id = 'probe'; p.textContent = JSON.stringify(out); document.body.appendChild(p); };
    run(200, function (r) {
      out.starter = r; st.seats = [{ code: '({ name: "T", hit() { throw new Error("oops") } })' }, { code: '({ name: "N", lay() { return [99, 99, 99, 99] }, hit() { return { from: [0], to: 9, at: 0 } } })' },
        { code: '({ name: "K", knobs: { kill: 3 }, joker(v) { return typeof fetch === "function" || typeof postMessage === "function" || "deck" in v } })' }, { code: '({ name: "broken' }];
      run(100, function (r2) { out.four = r2; st.seats = [{ code: '({ hit() { while (true) {} } })' }, { style: 'miser' }, { style: 'miser' }, { style: 'miser' }]; if (/noloop/.test(location.search)) { fin(); return; } run(20, function (r3) { out.loop = r3; out.said = $('state').textContent; fin(); }); });
    });
  }
})();
