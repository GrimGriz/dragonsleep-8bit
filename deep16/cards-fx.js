/* KNAVES AND BLADES, what moves over the table (2027-01-02, the cardtable seat; Griz: "Do an art request for the pot and for silver and let's animate it on top of the number
   change. animations for the jokers and their interplay as well"). The numbers change as they always did, at once; this only shows where the silver went, on a layer of its own
   over the felt, and nobody waits for it: cards.js calls it inside the pauses it already had. The joker's card under a row is cards.js's (drawn with the row); what flies is here.
   THE ART IS OWED (deep16-art-wanted.md section 158): each thing is drawn here by code till then. When a page is cut, name it in ART below and nothing else changes:
     pot:    { src: 'art/kb_pot.png', cell: [w, h], at: { empty: 0, small: 1, large: 2, heaped: 3, taking: 4 } }    (a row of cells)
     silver: { src: 'art/kb_silver.png', cell: [w, h], at: { coin: 0, stack: 1, tall: 2 } }
     joker:  { src: 'art/kb_joker.png', cell: [w, h], at: { awake: 0, asleep: 1 } }    (the card under a row; its word is written over the plain ribbon at the foot)
     ember:  { src: 'art/kb_ember.png', cell: [w, h], at: { lit: 0 } }    (an ace on fire)
   With `prefers-reduced-motion` nothing flies: the words beside each purse still say what was paid and for what. */
'use strict';
(function () {
  var ART = { pot: null, silver: null, joker: null, ember: null };
  function pic(kind, at) { // a cell of the art, or null while it is owed
    var a = ART[kind]; if (!a) return null;
    var d = document.createElement('div'), n = Object.keys(a.at).length; d.className = 'art';
    d.style.cssText = 'background:url(' + a.src + ') ' + (n > 1 ? 100 * a.at[at] / (n - 1) : 0) + '% 0/' + n * 100 + '% 100%;aspect-ratio:' + a.cell[0] + '/' + a.cell[1]; return d;
  }
  // the stand-in bowl: a wide wooden one with a plain dark belly for the number, and its silver by how much is in it
  var HEAP = { empty: [], small: [[44, 27], [60, 25], [75, 27]], large: [[34, 26], [49, 24], [65, 23], [81, 25], [90, 27], [42, 18], [58, 15], [74, 18]],
    heaped: [[30, 26], [45, 25], [61, 24], [77, 25], [92, 26], [37, 18], [52, 16], [68, 16], [84, 18], [45, 9], [60, 6], [75, 9], [20, 30], [102, 30]] };
  function bowl(at) {
    var c = (HEAP[at] || []).map(function (q) { return '<ellipse cx="' + q[0] + '" cy="' + (q[1] + 2) + '" rx="10" ry="5" fill="#5d6672"/><ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="10" ry="5" fill="#cfd8e2" stroke="#3d4450" stroke-width="1"/><ellipse cx="' + (q[0] - 2) + '" cy="' + (q[1] - 1) + '" rx="5" ry="2" fill="#f7fbff"/>'; }).join('');
    return '<svg viewBox="0 0 122 78" aria-hidden="true"><ellipse cx="61" cy="30" rx="56" ry="11" fill="#1d0f08"/>' + c + '<path d="M5 30c0 26 20 46 56 46s56-20 56-46c-4 8-26 12-56 12S9 38 5 30z" fill="#4a2a15" stroke="#1d0f08" stroke-width="2"/><path d="M9 38c8 7 28 9 52 9s44-2 52-9" fill="none" stroke="#9a6a36" stroke-width="3"/></svg>';
  }
  var COIN = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#cfd8e2" stroke="#3d4450" stroke-width="1.500"/><circle cx="10" cy="10" r="5.500" fill="none" stroke="#8d99a8" stroke-width="1.500"/><path d="M5 7a6 6 0 0 1 5-3" fill="none" stroke="#fff" stroke-width="1.500"/></svg>';
  var STACK = function (n) { var s = ''; for (var k = 0; k < n; k++) s += '<path d="M2 ' + (n * 5 - k * 5) + 'v4c0 6 20 6 20 0v-4z" fill="#8d99a8" stroke="#3d4450"/><ellipse cx="12" cy="' + (n * 5 - k * 5) + '" rx="10" ry="4" fill="#dbe3ec" stroke="#3d4450"/>'; return '<svg viewBox="0 0 24 ' + (n * 5 + 10) + '" aria-hidden="true">' + s + '</svg>'; };

  /* o: { layer, pot (the .pot box), bowl, seat(i) -> { purse, face } elements, still, quiet (the check: nothing drawn), rate() -> 1 steady, less when quick } */
  window.KBFX = function (o) {
    var F = { seen: [], big: 'empty' }, later = [], held = false, want = null;
    var saw = function (x) { F.seen.push(x); if (F.seen.length > 400) F.seen.shift(); };
    var after = function (ms, fn) { var t = setTimeout(function () { later.splice(later.indexOf(t), 1); fn(); }, ms); later.push(t); };
    var mid = function (e) { var a = e.getBoundingClientRect(), b = o.layer.getBoundingClientRect(); return [a.left + a.width / 2 - b.left, a.top + a.height / 2 - b.top]; };
    var move = function () { return !o.still && !o.quiet && o.layer.animate; };
    function put(cls, html, at) { var d = document.createElement('div'); d.className = cls; if (typeof html === 'string') d.innerHTML = html; else d.appendChild(html); d.style.left = at[0] + 'px'; d.style.top = at[1] + 'px'; o.layer.appendChild(d); return d; }
    // one thing from here to there in an arc; it is gone by the clock, so a page in the background never fills up with them
    function fly(d, a, b, wait, ms, end) {
      var dx = b[0] - a[0], dy = b[1] - a[1], up = Math.min(60, 20 + Math.hypot(dx, dy) * 0.12), C = 'translate(-50%,-50%) ';
      d.animate([{ transform: C + 'scale(.5)', opacity: 0 }, { transform: C + 'translate(' + dx * 0.12 + 'px,' + (dy * 0.12 - up * 0.5) + 'px) scale(1)', opacity: 1, offset: 0.15 }, { transform: C + 'translate(' + dx * 0.55 + 'px,' + (dy * 0.55 - up) + 'px) scale(1.1)', opacity: 1, offset: 0.55 }, { transform: C + 'translate(' + dx + 'px,' + dy + 'px) scale(.8)', opacity: 1 }], { duration: ms, delay: wait, easing: 'ease-in-out', fill: 'both' });
      after(wait + ms, function () { d.remove(); if (end) end(); });
    }
    // so many silver, in the table's own antes: a stack for five, a coin for one, eight things at the most
    function silver(n, unit) { var u = Math.max(1, Math.round(n / unit)), a = []; while (u >= 10 && a.length < 5) { a.push('tall'); u -= 10; } while (u >= 5 && a.length < 6) { a.push('stack'); u -= 5; } while (u > 0 && a.length < 8) { a.push('coin'); u--; } return a; }
    function piece(k, at) { return put('silver ' + k, pic('silver', k) || (k === 'coin' ? COIN : STACK(k === 'stack' ? 3 : 6)), at); }
    // the words beside a purse: what went, and what for
    function chip(i, t, kind) {
      if (o.quiet) return; var q = o.seat(i), at = mid(q.purse), d = put('chip ' + kind, '', [at[0], at[1]]), ms = 1500 * Math.max(0.6, o.rate()); d.textContent = t; var half = d.offsetWidth / 2 + 2; d.style.left = Math.max(half, Math.min(o.layer.clientWidth - half, at[0])) + 'px';
      if (move()) d.animate([{ transform: 'translate(-50%,-50%)', opacity: 0 }, { transform: 'translate(-50%,-110%)', opacity: 1, offset: 0.15 }, { transform: 'translate(-50%,-130%)', opacity: 1, offset: 0.75 }, { transform: 'translate(-50%,-190%)', opacity: 0 }], { duration: ms, fill: 'both' }); else d.style.transform = 'translate(-50%,-120%)';
      after(ms, function () { d.remove(); });
    }
    function setBowl(at) { F.big = at; if (o.quiet) return; var was = o.bowl.dataset.at; if (was === at) return; o.bowl.dataset.at = at; var p = pic('pot', at); if (p) { o.bowl.textContent = ''; o.bowl.appendChild(p); } else o.bowl.innerHTML = bowl(at); }
    // the pot as it stands: by how many of the table's antes are in it (a pot is taken at 16 on the average)
    F.pot = function (n, unit) { var u = n / unit, at = n <= 0 ? 'empty' : u < 10 ? 'small' : u < 24 ? 'large' : 'heaped'; if (held) { want = at; return; } setBowl(at); };
    function bump() { if (move()) o.bowl.animate([{ transform: 'translateX(-50%)' }, { transform: 'translateX(-50%) scale(1.07,.94)' }, { transform: 'translateX(-50%)' }], { duration: 180 }); }
    /* silver into the pot. list: [[seat, silver]]; kind: 'ante', 'tax' (a court held: the peasants pay), 'stake' (a joker down: everybody pays again), 'fine' (the Hex's), 'left' (a chair emptied into it) */
    F.pay = function (list, kind, unit, times) {
      saw({ t: 'pay', kind: kind, list: list.map(function (q) { return q.slice(); }) }); if (o.quiet) return;
      var r = o.rate(), to = mid(o.bowl), W = { ante: '', tax: ' tax', stake: times === 3 ? ' again, \u00d73' : ' more, \u00d72', fine: ' fine', left: ' left behind' };
      list.forEach(function (q) { if (q[1] <= 0) { if (kind !== 'ante') chip(q[0], 'nothing left', kind); return; }
        chip(q[0], '\u2212' + q[1] + W[kind], kind); if (!move()) return;
        var from = mid(o.seat(q[0]).purse); silver(q[1], unit).forEach(function (k, n) { var d = piece(k, from); d.classList.add(kind); fly(d, from, to, n * 70 * r, 620 * r, bump); }); });
    };
    // the pot taken: the bowl tips, and what was in it goes to whoever won it; `cut` is the house's
    F.take = function (i, n, unit, cut) {
      saw({ t: 'take', i: i, n: n, cut: cut || 0 }); if (o.quiet) return; chip(i, '+' + n, 'won'); if (!move()) return;
      var r = o.rate(), from = mid(o.bowl), to = mid(o.seat(i).purse), all = silver(n, unit); held = true; want = want || 'empty'; if (ART.pot) setBowl('taking'); o.bowl.classList.add(to[0] < from[0] ? 'tipl' : 'tipr');
      all.forEach(function (k, j) { fly(piece(k, from), from, [to[0] + (j % 3 - 1) * 8, to[1]], (120 + j * 80) * r, 700 * r); });
      if (cut) { var d = piece('coin', from); d.classList.add('fine'); fly(d, from, [from[0], from[1] + 70], 200 * r, 700 * r); }
      after((420 + all.length * 80) * r, function () { held = false; o.bowl.className = 'bowl'; var w = want; want = null; if (w) setBowl(w); });
    };
    /* the first joker: every ace held goes from its hand onto the fire by the pot, and lies there burning till the round's jokers are done. from: [[seat, how many]]. The second
       joker takes them out of it (F.steal); nobody answering, they are ash (F.ash) */
    var fire = null; function hearth() { if (fire && fire.isConnected) return fire; fire = document.createElement('div'); fire.className = 'fire'; o.pot.appendChild(fire); return fire; }
    var ACE = ART.ember ? pic('ember', 'lit').outerHTML : '<b>A</b>';
    F.burn = function (from) {
      var n = from.reduce(function (s, q) { return s + q[1]; }, 0); saw({ t: 'burn', from: from, n: n }); if (o.quiet || !n) return; var r = o.rate(), h = hearth(), j = 0; h.textContent = '';
      var lit = function () { var c = document.createElement('div'); c.className = 'ember'; c.innerHTML = ACE; h.appendChild(c); };
      from.forEach(function (q) { for (var k = 0; k < q[1]; k++) { if (!move()) { lit(); continue; } var a = mid(o.seat(q[0]).face), d = put('ember loose', ACE, a); fly(d, a, mid(o.bowl), (250 + j++ * 90) * r, 650 * r, lit); } });
    };
    F.steal = function (i, n) { saw({ t: 'steal', i: i, n: n }); if (o.quiet) return; var h = fire, r = o.rate(), a = mid(o.bowl), b = mid(o.seat(i).face); if (h) h.remove(); fire = null; if (!move()) return; for (var k = 0; k < Math.min(8, n); k++) { var d = put('ember loose cool', ACE, a); fly(d, a, b, (350 + k * 90) * r, 700 * r); } };
    F.ash = function (n) { saw({ t: 'ash', n: n }); var h = fire; fire = null; if (!h) return; h.classList.add('out'); after(move() ? 700 : 0, function () { h.remove(); }); };
    // the queen keeping a card: a light runs along the row from her to it
    F.kept = function (q, k, ace) { saw({ t: 'kept', ace: !!ace }); if (o.quiet || !q || !k) return; q.classList.add('keeper'); k.classList.add('kept'); if (ace) k.classList.add('kace'); if (!move()) return; var a = mid(q), b = mid(k), d = put('mote', '', a); fly(d, a, b, 0, 420 * o.rate()); };
    F.clear = function () { later.forEach(clearTimeout); later = []; held = false; want = null; o.layer.textContent = ''; if (fire) fire.remove(); fire = null; o.bowl.className = 'bowl'; };
    return F;
  };
  window.KBFX.ART = ART; window.KBFX.pic = pic;
})();
