/* KNAVES AND BLADES, what moves over the table (2027-01-02, the cardtable seat; Griz: "Do an art request for the pot and for silver and let's animate it on top of the number
   change. animations for the jokers and their interplay as well"). The numbers change as they always did, at once; this only shows where the silver went, on a layer of its own
   over the felt, and nobody waits for it: cards.js calls it inside the pauses it already had. The joker's card under a row is cards.js's (drawn with the row); what flies is here.
   THE ART (ask 158, in hand 2027-01-02): one sheet and its map, cards-art.js. Until the sheet has loaded, and if it never does, each thing is drawn here by code as it was before.
   With `prefers-reduced-motion` nothing flies: the words beside each purse still say what was paid and for what. */
'use strict';
(function () {
  // a cell of the sheet by its name, or null while it is not there: a box the shape of the cell, filled from it
  var A = window.KBART || null, here = false, wake = [];
  if (A && typeof Image !== 'undefined') { var im = new Image(); im.onload = function () { here = true; wake.forEach(function (f) { f(); }); }; im.src = A.src; }
  function spot(n) { var q = A.frames[n]; return (A.sheet[0] > q[2] ? 100 * q[0] / (A.sheet[0] - q[2]) : 0) + '% ' + (A.sheet[1] > q[3] ? 100 * q[1] / (A.sheet[1] - q[3]) : 0) + '%'; }
  function pic(n) {
    if (!here || !A.frames[n]) return null; var q = A.frames[n], d = document.createElement('div'); d.className = 'art'; d.dataset.cell = n;
    d.style.cssText = 'background:url(' + A.src + ') ' + spot(n) + '/' + 100 * A.sheet[0] / q[2] + '% ' + 100 * A.sheet[1] / q[3] + '% no-repeat;aspect-ratio:' + q[2] + '/' + q[3]; return d;
  }
  // the cells of one canvas one after another, over ms; `on` and round again
  function roll(d, names, ms, on, wait) { if (!d || !d.animate) return; d.animate(names.map(function (n, k) { return { backgroundPosition: spot(n), offset: k / names.length, easing: 'steps(1,end)' }; }).concat([{ backgroundPosition: spot(names[on ? 0 : names.length - 1]), offset: 1 }]), { duration: ms, delay: wait || 0, iterations: on ? Infinity : 1, fill: 'both' }); }
  var POT = { empty: 'pot_empty', small: 'pot_small', large: 'pot_large', heaped: 'pot_heaped' }, SPIN = [1, 2, 3, 4, 5, 6].map(function (k) { return 'coin' + k; }), PILE = { coin: 'coin1', stack: 'five', tall: 'ten', handful: 'handful', purse: 'purse' };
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
    var mid = function (e) { var a = e.getBoundingClientRect(), b = o.layer.getBoundingClientRect(); var z = o.layer.offsetWidth ? b.width / o.layer.offsetWidth : 1; return [(a.left + a.width / 2 - b.left) / z, (a.top + a.height / 2 - b.top) / z]; }; // (z: the stream's camera leans in, and the layer with it)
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
    function piece(k, at) { var a = pic(PILE[k]), d = put('silver ' + k, a || (k === 'coin' ? COIN : STACK(k === 'stack' ? 3 : 6)), at); if (a && k === 'coin') roll(a, SPIN, 480 * o.rate(), true); return d; }
    // the words beside a purse: what went, and what for
    function chip(i, t, kind) {
      if (o.quiet) return; var q = o.seat(i), at = mid(q.purse), d = put('chip ' + kind, '', [at[0], at[1]]), ms = 1500 * Math.max(0.6, o.rate()); d.textContent = t; var half = d.offsetWidth / 2 + 2; d.style.left = Math.max(half, Math.min(o.layer.clientWidth - half, at[0])) + 'px';
      if (move()) d.animate([{ transform: 'translate(-50%,-50%)', opacity: 0 }, { transform: 'translate(-50%,-110%)', opacity: 1, offset: 0.15 }, { transform: 'translate(-50%,-130%)', opacity: 1, offset: 0.75 }, { transform: 'translate(-50%,-190%)', opacity: 0 }], { duration: ms, fill: 'both' }); else d.style.transform = 'translate(-50%,-120%)';
      after(ms, function () { d.remove(); });
    }
    function setBowl(at, redo) { F.big = at; if (o.quiet) return; var was = o.bowl.dataset.at; if (was === at && !redo) return; o.bowl.dataset.at = at; var p = pic(POT[at]); if (p) { o.bowl.textContent = ''; o.bowl.appendChild(p); } else o.bowl.innerHTML = bowl(at); }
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
      var r = o.rate(), from = mid(o.bowl), to = mid(o.seat(i).purse), all = silver(n, unit); held = true; want = want || 'empty'; var left = to[0] < from[0], art = o.bowl.querySelector('.art');
      // (drawn, the bowl is tipped and emptied in four cells, turned about for a winner on the left; a small pot goes from where it stands)
      if (art) { if (left) o.bowl.classList.add('mir'); roll(art, [art.dataset.cell].concat(/heaped/.test(art.dataset.cell) ? ['pot_tip1'] : [], ['pot_tip2', 'pot_tip3', 'pot_tip3', 'pot_tip4']), (420 + all.length * 80) * r, false); } else o.bowl.classList.add(left ? 'tipl' : 'tipr');
      if (here && n / unit >= 24) all.unshift('purse');
      all.forEach(function (k, j) { fly(piece(k, from), from, [to[0] + (j % 3 - 1) * 8, to[1]], (120 + j * 80) * r, 700 * r); });
      if (cut) { var d = piece('coin', from); d.classList.add('fine'); fly(d, from, [from[0], from[1] + 70], 200 * r, 700 * r); }
      after((420 + all.length * 80) * r, function () { held = false; o.bowl.className = 'bowl'; var w = want; want = null; if (w) setBowl(w, true); });
    };
    /* THE JOKER (2027-01-02, Griz: "make the animation of a joker being played come from the hand that played it and land in the middle, have the aces it pulls from hands come from those hands
       and swirl around it then 'burn', then slide the joker under a card of the person who played it - have the aces re-appear from fireballs around the second joker then fly into the hand
       of the person who played it"). hands(i): where every joker and ace lay, looked up before the table is drawn without them. joker(q): plays it, and says when he leaves the middle. */
    F.hands = function () {
      if (!move()) return null; var of = function (w) { return [].filter.call(document.querySelectorAll('#hand .card'), function (e) { return (e.getAttribute('aria-label') || '').indexOf(w) === 0; }).map(mid); };
      return { joker: of('joker'), aces: of('ace') };
    };
    F.later = function (ms, fn) { if (!move()) fn(); else after(ms, fn); };
    var centre = function () { var a = mid(o.pot.parentNode); return [o.layer.clientWidth / 2, a[1]]; };
    F.joker = function (q) {
      var n = q.take || q.burn.reduce(function (s, x) { return s + x[1]; }, 0); if (q.take) saw({ t: 'steal', i: q.i, n: n }); else saw({ t: 'burn', from: q.burn, n: n });
      if (!move()) return 0;
      var r = o.rate(), c = centre(), C = 'translate(-50%,-50%) ', R = Math.min(96, o.layer.clientWidth * 0.2), T = function (p, more) { return C + 'translate(' + (p[0] - c[0]) + 'px,' + (p[1] - c[1]) + 'px) ' + (more || ''); };
      var home = mid(o.seat(q.i).hand), start = q.mine && q.at && q.at.joker[0] || home, leave = (!n ? 1300 : q.take ? 2400 : 2450) * r, land = 550 * r, away = 420 * r;
      // he lies hidden under the card till he has come there himself
      var t = q.tuck, over = q.over; if (t) t.classList.add('hid'); if (over) over.classList.remove('over');
      var slot = t ? mid(t) : home, side = [slot[0], slot[1] + (t ? t.offsetHeight * 1.1 : 0) * (q.mine ? -1 : 1)], j = o.card(); j.classList.add('jk'); j.style.left = c[0] + 'px'; j.style.top = c[1] + 'px'; o.layer.appendChild(j);
      var scale = t ? t.offsetWidth / j.offsetWidth : 1, all = leave + away;
      j.animate([{ transform: T(start, 'scale(.6) rotate(-14deg)'), opacity: 0, easing: 'ease-out' }, { transform: T([(start[0] + c[0]) / 2, (start[1] + c[1]) / 2], 'scale(1.1) rotate(8deg)'), opacity: 1, offset: land * 0.5 / all }, { transform: T(c, 'scale(1.35) rotate(0deg)'), offset: land / all }, { transform: T(c, 'scale(1.25)'), offset: (land + 120 * r) / all },
        { transform: T(c, 'scale(1.3)'), offset: leave / all, easing: 'ease-in' }, { transform: T(side, 'scale(' + scale + ')'), opacity: 1 }], { duration: all, fill: 'both' });
      after(all, function () { j.remove(); if (t) t.classList.remove('hid'); if (over) over.classList.add('over'); });
      // a place on the ring: k of n, `turn` of the way round from its own start
      var ring = function (k, turn, far) { var w = 2 * Math.PI * (k / Math.max(3, n) + turn) - Math.PI / 2; return [c[0] + Math.cos(w) * R * far * 1.25, c[1] + Math.sin(w) * R * far * 0.8]; }, k = 0;
      var ace = function (cls, p) { var a = pic('ace1'), d = put('ace ' + cls + (a ? ' drawn' : ''), a || 'A', c); d.dataset.from = Math.round(p[0]) + ',' + Math.round(p[1]); return d; };
      if (q.take) for (; k < n; k++) (function (k) { // out of the fire: balls of it swell on the ring and turn, are aces again, and go to the hand that played him
        var d = ace('ball', home), t0 = land, dur = 1750 * r + k * 35 * r, f = [{ transform: T(ring(k, 0, 0.55), 'scale(.1)'), opacity: 0 }]; for (var s = 1; s <= 10; s++) f.push({ transform: T(ring(k, s * 0.09, Math.min(1, 0.55 + s * 0.09)), 'scale(' + Math.min(1.15, 0.3 + s * 0.17) + ')'), opacity: 1, offset: s * 0.06 });
        f.push({ transform: T(ring(k, 1, 1), 'scale(1.1)'), opacity: 1, offset: 0.68, easing: 'ease-in' }, { transform: T(home, 'scale(.7)'), opacity: 1, offset: 0.97 }, { transform: T(home, 'scale(.5)'), opacity: 0 });
        d.animate(f, { duration: dur, delay: t0, fill: 'both' }); roll(d.querySelector('.art'), ['ace4', 'ace3', 'ace3', 'ace2', 'ace1'], dur * 0.22, false, t0 + dur * 0.5); after(t0 + dur * 0.5, function () { d.classList.remove('ball'); }); after(t0 + dur, function () { d.remove(); });
      })(k);
      else q.burn.forEach(function (x) { for (var m = 0; m < x[1]; m++, k++) (function (k, m) { // in from the hands that held them, round him, and up in flames
        var h = !x[0] && q.at && q.at.aces[m] || mid(o.seat(x[0]).hand), d = ace('', h), t0 = (380 + k * 45) * r, dur = leave - t0, f = [{ transform: T(h, 'scale(.6)'), opacity: 0 }, { transform: T(h, 'scale(1)'), opacity: 1, offset: 0.06, easing: 'ease-in-out' }]; for (var s = 0; s <= 12; s++) f.push({ transform: T(ring(k, s * 0.11, 1 - s * 0.022), 'scale(1)'), opacity: 1, offset: 0.34 + s * 0.045 });
        f.push({ transform: T(ring(k, 1.42, 0.6), 'scale(.15) rotate(50deg)'), opacity: 0 }); d.animate(f, { duration: dur, delay: t0, fill: 'both' }); roll(d.querySelector('.art'), ['ace2', 'ace3', 'ace4', 'ace5', 'ace6'], dur * 0.34, false, t0 + dur * 0.64); after(t0 + dur * 0.68, function () { d.classList.add('burning'); }); after(t0 + dur, function () { d.remove(); });
      })(k, m); });
      return leave;
    };
    // the queen keeping a card: a light runs along the row from her to it
    F.kept = function (q, k, ace) { saw({ t: 'kept', ace: !!ace }); if (o.quiet || !q || !k) return; q.classList.add('keeper'); k.classList.add('kept'); if (ace) k.classList.add('kace'); if (!move()) return; var a = mid(q), b = mid(k), d = put('mote', '', a); fly(d, a, b, 0, 420 * o.rate()); };
    wake.push(function () { if (F.big && !o.quiet) setBowl(F.big, true); }); // (the sheet come in after the table: the bowl at once, the rest as it is next drawn)
    F.clear = function () { later.forEach(clearTimeout); later = []; held = false; want = null; o.layer.textContent = ''; o.bowl.className = 'bowl'; };
    return F;
  };
  window.KBFX.pic = pic; window.KBFX.art = function () { return here; };
})();
