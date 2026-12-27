/* KNAVES AND BLADES's guests: bots people sent to the workshop (cards-bots.html), read by a person and taken in. Each is the sender's code as it came, whole, with its credit,
   under the game's licence (LICENSE.md, CC BY-NC-SA 4.0) as they agreed in sending it. They play through LoneKing.custom, as in the workshop: a view, the tools, and the
   house for any move that is not lawful. Never edit one: a bot changed is not the sender's. The brackets after `return` stay: a bot that opens with a comment
   and has none returns nothing, and the house sits in its chair unseen (12-25, for half a day). A new one is an entry here, a face, and a chair in cards-rules.js L.TABLES. */
'use strict';
(function (root) {
  var G = {};

  // issue #1, thecosmicmuffet, 2026-12-25
  G.maren = function () { return (
// Maren, the Crown — Pair 1 (The Briar & the Crown) of a four-bot quartet
// Crafted by the six seats of Encyclopedia Ludodoxia (ctx: mpqd, creative-impulse,
// art-studio, technical-artist, games-participation, ludodoxia-curator) on behalf of Sam Kite.
// Recognizes Vesper across anonymized seats purely by row geometry (faces in even slots 2,0).
({
  name: "Maren, the Crown",
  by: "Encyclopedia Ludodoxia (ctx) on behalf of Sam Kite",
  say: "Pay the court, darling, or keep your crown in your pocket.",

  knobs: {
    kill: 1.9,
    hunt: 5.5,
    face: 1.3,
    cost: 0.85,
    fear: 0.9,
    rich: 0.35,
    grudge: 0.2,
    weak: 0.15,
    pot: 8,
    wild: 0,
    read: true,
    king: "late"
  },

  _init() {
    if (!this._st) this._st = { briarScore: [0, 0, 0, 0], lastSeenRound: -1 };
    return this._st;
  },

  // Detects Briar's odd-slot (3, 1) face tell + non-aggression (zero false-match with house or Pair 2)
  _observe(v, t) {
    const st = this._init();
    const alive = v.P.filter(p => !p.out).length;
    if (alive <= 2) return -1;
    if (st.lastSeenRound !== v.round) {
      st.lastSeenRound = v.round;
      for (let i = 0; i < v.P.length; i++) {
        if (i === v.me || v.P[i].out) { st.briarScore[i] = 0; continue; }
        if (v.P[v.me].hitBy === i) { st.briarScore[i] = Math.max(-4, st.briarScore[i] - 3.5); continue; }
        const f = v.P[i].front;
        const isF = f.map(c => c != null && t.isFace(c));
        const isN = f.map(c => c != null && !t.isFace(c));
        let s = 0;
        if (isF[3] && isN[0] && isN[2]) s += 2.5;
        if (isF[1] && isF[3] && isN[0] && isN[2]) s += 1.5;
        if (isF[0] || isF[2]) s -= 1.0;
        st.briarScore[i] = Math.max(-4, Math.min(8, st.briarScore[i] + s));
      }
    }
    let best = -1, bestVal = 2.0;
    for (let i = 0; i < v.P.length; i++) {
      if (i !== v.me && !v.P[i].out && st.briarScore[i] >= bestVal) {
        bestVal = st.briarScore[i];
        best = i;
      }
    }
    return best;
  },

  _buildRow(v, t, free) {
    const me = v.P[v.me];
    const row = free ? [null, null, null, null] : me.front.slice();
    const pool = (free ? me.front.filter(c => c != null).concat(v.hand) : v.hand.slice())
      .filter(c => t.rank(c) !== 14);
    const partner = this._observe(v, t);
    const alive = v.P.filter(p => !p.out).length;

    const undressed = v.P.reduce((n, p, i) => i === v.me || p.out ? n : n + (t.dressed(v, i) ? 0 : 1), 0);
    const rivalKings = v.P.reduce((n, p, i) => i === v.me || p.out ? n : n + t.kings(v, i), 0);
    const myKingsOnDeck = row.filter(c => c != null && t.rank(c) === 13).length;
    const partnerHasKing = (partner >= 0 && alive >= 3 && t.kings(v, partner) > 0);

    // Disciplined Holding Court timing: counter rival Jokers/Kings, tax 2+ undressed, or claim in late seat
    const wantKing = v.round > 0 && myKingsOnDeck === 0 && !partnerHasKing && (() => {
      if (v.claim === v.me && rivalKings === 0) return false;
      if (partner >= 0 && v.claim === partner && rivalKings === 0) return false;
      if (v.claim != null && v.claim !== v.me && v.claim !== partner) return true;
      if (rivalKings === 1) return true;
      if (undressed >= 2 && (v.after <= 1 || v.ante >= v.base * 2 || v.pot >= v.ante * 4)) return true;
      if (v.after === 0 && rivalKings === 0) return true;
      if (alive <= 2 && rivalKings === 0 && v.pot >= v.ante * 3) return true;
      return false;
    })();

    const emptySlots = [];
    for (let s = 0; s < 4; s++) if (row[s] == null) emptySlots.push(s);
    if (!emptySlots.length) return row;

    const chosen = [];
    const cur = row.filter(c => c != null);
    const hasRank = (r) => cur.some(c => t.rank(c) === r) || chosen.some(c => t.rank(c) === r);
    const hasAceInPool = () => pool.some(c => t.rank(c) === 1);

    for (let step = 0; step < emptySlots.length && pool.length; step++) {
      let best = 0, bs = -1e9;
      for (let idx = 0; idx < pool.length; idx++) {
        const c = pool[idx], r = t.rank(c);
        let sc = r;
        if (r === 1) sc = -12;
        else if (r === 13) sc = (wantKing && !hasRank(13)) ? 46 : -6;
        else if (r === 12) sc = hasRank(12) ? -3 : 35;
        else if (r === 11) sc = hasRank(11) ? -2 : (hasAceInPool() ? 36 : 25);
        else sc = r >= 8 ? 14 + r : 4 + r;
        if (sc > bs) { bs = sc; best = idx; }
      }
      chosen.push(pool.splice(best, 1)[0]);
    }

    // Crown's even-slot tell (slot 2 first, then slot 0): unique even with 1 face, zero house collision
    const faces = chosen.filter(c => t.isFace(c)).sort((a, b) => t.rank(b) - t.rank(a));
    const nums = chosen.filter(c => !t.isFace(c)).sort((a, b) => t.rank(b) - t.rank(a));
    const faceOrder = [2, 0].filter(s => emptySlots.includes(s));
    const numOrder = [1, 3].filter(s => emptySlots.includes(s));
    const remSlots = [];

    for (const s of faceOrder) {
      if (faces.length) row[s] = faces.shift();
      else remSlots.push(s);
    }
    for (const s of numOrder) {
      if (nums.length) row[s] = nums.shift();
      else remSlots.push(s);
    }
    const leftovers = faces.concat(nums);
    for (let k = 0; k < remSlots.length && k < leftovers.length; k++) {
      row[remSlots[k]] = leftovers[k];
    }
    return row;
  },

  lay(v, t) { return this._buildRow(v, t, false); },
  swap(v, t) { return this._buildRow(v, t, true); },

  joker(v, t) {
    const partner = this._observe(v, t);
    const me = v.P[v.me];
    const potAntes = v.pot / Math.max(1, v.ante);
    if (v.claim != null) {
      if (partner >= 0 && v.claim === partner) return false;
      return me.silver >= v.ante || potAntes >= 3.5;
    }
    let rivalKings = 0;
    for (let i = 0; i < v.P.length; i++) if (i !== v.me && !v.P[i].out) rivalKings += t.kings(v, i);
    if (rivalKings > 0) return false;
    const undressed = v.P.reduce((n, p, i) => i === v.me || p.out ? n : n + (t.dressed(v, i) ? 0 : 1), 0);
    const hasKing = v.hand.some(c => t.rank(c) === 13) || t.kings(v, v.me) > 0;
    if (hasKing && undressed >= 2 && potAntes >= 5.5) return true;
    if (v.after === 0 && potAntes >= 5.5) return true;
    if (me.silver < v.ante * 2 && potAntes >= 4) return true;
    return potAntes >= 8.5;
  },

  hit(v, t) {
    const partner = this._observe(v, t);
    const acts = t.legal(v);
    if (!acts.length) return null;

    const me = v.P[v.me];
    const ks = v.P.map((p, i) => p.out ? 0 : t.kings(v, i));
    const holds = (arr) => {
      const n = arr.reduce((a, b) => a + b, 0);
      return n === 1 ? arr.indexOf(1) : (n === 0 ? v.claim : null);
    };
    const nowHolder = holds(ks);

    if (v.after === 0 && (nowHolder === v.me || (partner >= 0 && nowHolder === partner))) {
      return null;
    }

    const myFaces = me.front.filter(c => c != null && t.isFace(c)).length;
    const myHasKing = ks[v.me] > 0;
    const hasKingInHand = v.hand.some(c => t.rank(c) === 13);
    const totalReadySum = v.ready.reduce((s, k) => s + t.rank(me.front[k]), 0);
    const myReadyHigh = Math.max(...v.ready.map(k => t.rank(me.front[k])));
    const myOrderPos = v.order.indexOf(v.me);
    const postJoker1Safe = (seat) => {
      if (v.burnt === 1 && v.claim != null && v.P[seat].aces === 0) {
        return v.order.indexOf(seat) > myOrderPos;
      }
      return false;
    };
    const topSilver = Math.max(...v.P.map((p, i) => i === v.me || p.out ? -1 : p.silver));

    let best = null, bestScore = 0;
    for (const a of acts) {
      const o = v.P[a.to];
      const r = t.rank(a.card);
      const isPartner = (partner >= 0 && a.to === partner);
      if (isPartner && !(r === 13 && nowHolder !== v.me && nowHolder !== partner)) continue;

      const maxUsed = Math.max(...a.from.map(k => t.rank(me.front[k])));
      const useQueen = a.queen && (maxUsed >= 7 || a.from.length >= 2 || maxUsed === myReadyHigh);
      const cardsSpent = a.from.length - (useQueen ? 1 : 0);

      let sc = 1.65 - 0.95 * cardsSpent - 0.08 * (a.spend - t.cost(a.card));
      if (t.isFace(a.card)) sc += 1.05;

      if (r === 13) {
        const k2 = ks.slice(); k2[a.to]--;
        const thenHolder = holds(k2);
        if (thenHolder === v.me) sc += 9.0;
        else if (partner >= 0 && thenHolder === partner) sc += 5.5;
        else if (thenHolder != null && thenHolder !== nowHolder) sc -= 7.0;
        else if (nowHolder === a.to) sc += 6.2;
        else sc += 0.3;
      }

      if (r === 11) {
        const hasKingBehind = ks[a.to] > 0;
        if (hasKingBehind && (totalReadySum - a.spend >= 10) && (nowHolder === a.to || myHasKing || v.claim === v.me)) {
          sc += 4.3;
        }
        const aceProb = postJoker1Safe(a.to) ? 0.0 : (o.aces > 0 ? 1.0 : Math.min(0.75, o.held * 0.075));
        const riskWeight = myFaces === 0 ? 0.15 : (1.0 + myFaces + (myHasKing ? 2.5 : 0));
        sc -= 0.78 * aceProb * riskWeight;
        if (aceProb === 0) sc += 0.9;
      }

      // Crown signature: strip rival's last face card to open Peasant Tax!
      const oppFaces = o.front.filter(c => c != null && t.isFace(c)).length;
      if (t.isFace(a.card) && r !== 13 && oppFaces === 1) {
        sc += hasKingInHand ? 2.2 : (partner >= 0 ? 1.1 : 0.7);
      }

      if (o.silver === topSilver) sc += 0.4;
      if (v.claim === v.me && r === 13) sc += 3.0;

      if (sc > bestScore) {
        bestScore = sc;
        best = { from: a.from, to: a.to, at: a.at, queen: useQueen };
      }
    }
    return best;
  }
})
); };

  // issue #2, thecosmicmuffet, 2026-12-25
  G.vesper = function () { return (
// Vesper, the Briar — Pair 1 (The Briar & the Crown) of a four-bot quartet
// Crafted by the six seats of Encyclopedia Ludodoxia (ctx: mpqd, creative-impulse,
// art-studio, technical-artist, games-participation, ludodoxia-curator) on behalf of Sam Kite.
// Recognizes Maren across anonymized seats purely by row geometry (faces in odd slots 3,1).
({
  name: "Vesper, the Briar",
  by: "Encyclopedia Ludodoxia (ctx) on behalf of Sam Kite",
  say: "Touch the jack if you like; my heart's already behind it.",

  knobs: {
    kill: 1.7,
    hunt: 5.2,
    face: 1.1,
    cost: 0.9,
    fear: 0.95,
    rich: 0.3,
    grudge: 0.4,
    weak: 0.2,
    pot: 9,
    wild: 0,
    read: true,
    king: "late"
  },

  _init() {
    if (!this._st) this._st = { crownScore: [0, 0, 0, 0], lastSeenRound: -1 };
    return this._st;
  },

  // Detects Crown's even-slot (2, 0) face tell + non-aggression (zero false-match with house or Pair 2)
  _observe(v, t) {
    const st = this._init();
    const alive = v.P.filter(p => !p.out).length;
    if (alive <= 2) return -1;
    if (st.lastSeenRound !== v.round) {
      st.lastSeenRound = v.round;
      for (let i = 0; i < v.P.length; i++) {
        if (i === v.me || v.P[i].out) { st.crownScore[i] = 0; continue; }
        if (v.P[v.me].hitBy === i) { st.crownScore[i] = Math.max(-4, st.crownScore[i] - 3.5); continue; }
        const f = v.P[i].front;
        const isF = f.map(c => c != null && t.isFace(c));
        const isN = f.map(c => c != null && !t.isFace(c));
        let s = 0;
        if (isF[2] && isN[1] && !isF[3]) s += 2.5;
        if (isF[0] && isF[2] && isN[1] && isN[3]) s += 1.5;
        if (isF[1] || isF[3]) s -= 1.0;
        st.crownScore[i] = Math.max(-4, Math.min(8, st.crownScore[i] + s));
      }
    }
    let best = -1, bestVal = 2.0;
    for (let i = 0; i < v.P.length; i++) {
      if (i !== v.me && !v.P[i].out && st.crownScore[i] >= bestVal) {
        bestVal = st.crownScore[i];
        best = i;
      }
    }
    return best;
  },

  _buildRow(v, t, free) {
    const me = v.P[v.me];
    const row = free ? [null, null, null, null] : me.front.slice();
    const pool = (free ? me.front.filter(c => c != null).concat(v.hand) : v.hand.slice())
      .filter(c => t.rank(c) !== 14);
    const partner = this._observe(v, t);
    const alive = v.P.filter(p => !p.out).length;

    const myKingsOnDeck = row.filter(c => c != null && t.rank(c) === 13).length;
    const partnerHasKing = (partner >= 0 && alive >= 3 && t.kings(v, partner) > 0);
    const rivalKings = v.P.reduce((n, p, i) => i === v.me || p.out ? n : n + t.kings(v, i), 0);
    const undressed = v.P.reduce((n, p, i) => i === v.me || p.out ? n : n + (t.dressed(v, i) ? 0 : 1), 0);

    const wantKing = v.round > 0 && myKingsOnDeck === 0 && !partnerHasKing && (() => {
      if (v.claim === v.me && rivalKings === 0) return false;
      if (partner >= 0 && v.claim === partner && rivalKings === 0) return false;
      if (v.claim != null && v.claim !== v.me && v.claim !== partner) return true;
      if (rivalKings === 1) return true;
      if (undressed >= 2 && v.after <= 1) return true;
      if (v.after === 0 && rivalKings === 0) return true;
      if (alive <= 2 && rivalKings === 0 && v.pot >= v.ante * 3) return true;
      return false;
    })();

    const emptySlots = [];
    for (let s = 0; s < 4; s++) if (row[s] == null) emptySlots.push(s);
    if (!emptySlots.length) return row;

    const chosen = [];
    const cur = row.filter(c => c != null);
    const hasRank = (r) => cur.some(c => t.rank(c) === r) || chosen.some(c => t.rank(c) === r);
    const hasAceInPool = () => pool.some(c => t.rank(c) === 1);

    for (let step = 0; step < emptySlots.length && pool.length; step++) {
      let best = 0, bs = -1e9;
      for (let idx = 0; idx < pool.length; idx++) {
        const c = pool[idx], r = t.rank(c);
        let sc = r;
        if (r === 1) sc = -15; // fiercely guard Aces for Jack traps
        else if (r === 13) sc = (wantKing && !hasRank(13)) ? 45 : -6;
        else if (r === 11) sc = hasRank(11) ? -2 : (hasAceInPool() ? 42 : 28); // Briar's thorn fortress
        else if (r === 12) sc = hasRank(12) ? -3 : 33;
        else sc = r >= 7 ? 12 + r : 4 + r;
        if (sc > bs) { bs = sc; best = idx; }
      }
      chosen.push(pool.splice(best, 1)[0]);
    }

    // Briar's odd-slot tell (slot 3 first, then slot 1): unique even with 1 face, zero house collision
    const faces = chosen.filter(c => t.isFace(c)).sort((a, b) => t.rank(b) - t.rank(a));
    const nums = chosen.filter(c => !t.isFace(c)).sort((a, b) => t.rank(b) - t.rank(a));
    const faceOrder = [3, 1].filter(s => emptySlots.includes(s));
    const numOrder = [0, 2].filter(s => emptySlots.includes(s));
    const remSlots = [];

    for (const s of faceOrder) {
      if (faces.length) row[s] = faces.shift();
      else remSlots.push(s);
    }
    for (const s of numOrder) {
      if (nums.length) row[s] = nums.shift();
      else remSlots.push(s);
    }
    const leftovers = faces.concat(nums);
    for (let k = 0; k < remSlots.length && k < leftovers.length; k++) {
      row[remSlots[k]] = leftovers[k];
    }
    return row;
  },

  lay(v, t) { return this._buildRow(v, t, false); },
  swap(v, t) { return this._buildRow(v, t, true); },

  joker(v, t) {
    const partner = this._observe(v, t);
    const me = v.P[v.me];
    const potAntes = v.pot / Math.max(1, v.ante);
    const myAcesInHand = v.hand.filter(c => t.rank(c) === 1).length;
    if (v.claim != null) {
      if (partner >= 0 && v.claim === partner) return false;
      return me.silver >= v.ante || potAntes >= 3.5;
    }
    let rivalKings = 0;
    for (let i = 0; i < v.P.length; i++) if (i !== v.me && !v.P[i].out) rivalKings += t.kings(v, i);
    if (rivalKings > 0) return false;
    if (myAcesInHand >= 2 && potAntes < 10) return false; // don't burn own Ace fortress!
    if (v.after === 0 && potAntes >= 6) return true;
    return potAntes >= 9.5;
  },

  hit(v, t) {
    const partner = this._observe(v, t);
    const acts = t.legal(v);
    if (!acts.length) return null;

    const me = v.P[v.me];
    const ks = v.P.map((p, i) => p.out ? 0 : t.kings(v, i));
    const holds = (arr) => {
      const n = arr.reduce((a, b) => a + b, 0);
      return n === 1 ? arr.indexOf(1) : (n === 0 ? v.claim : null);
    };
    const nowHolder = holds(ks);

    if (v.after === 0 && (nowHolder === v.me || (partner >= 0 && nowHolder === partner))) {
      return null;
    }

    const myFaces = me.front.filter(c => c != null && t.isFace(c)).length;
    const myHasKing = ks[v.me] > 0;
    const totalReadySum = v.ready.reduce((s, k) => s + t.rank(me.front[k]), 0);
    const myReadyHigh = Math.max(...v.ready.map(k => t.rank(me.front[k])));
    const myOrderPos = v.order.indexOf(v.me);
    const postJoker1Safe = (seat) => {
      if (v.burnt === 1 && v.claim != null && v.P[seat].aces === 0) {
        return v.order.indexOf(seat) > myOrderPos;
      }
      return false;
    };
    const topSilver = Math.max(...v.P.map((p, i) => i === v.me || p.out ? -1 : p.silver));

    let best = null, bestScore = 0;
    for (const a of acts) {
      const o = v.P[a.to];
      const r = t.rank(a.card);
      const isPartner = (partner >= 0 && a.to === partner);
      if (isPartner && !(r === 13 && nowHolder !== v.me && nowHolder !== partner)) continue;

      const maxUsed = Math.max(...a.from.map(k => t.rank(me.front[k])));
      const useQueen = a.queen && (maxUsed >= 7 || a.from.length >= 2 || maxUsed === myReadyHigh);
      const cardsSpent = a.from.length - (useQueen ? 1 : 0);

      let sc = 1.45 - 1.0 * cardsSpent - 0.08 * (a.spend - t.cost(a.card));
      if (t.isFace(a.card)) sc += 1.0;

      if (r === 13) {
        const k2 = ks.slice(); k2[a.to]--;
        const thenHolder = holds(k2);
        if (thenHolder === v.me) sc += 9.0;
        else if (partner >= 0 && thenHolder === partner) sc += 5.5;
        else if (thenHolder != null && thenHolder !== nowHolder) sc -= 7.2;
        else if (nowHolder === a.to) sc += 6.4;
        else sc -= 0.3;
      }

      if (r === 11) {
        const hasKingBehind = ks[a.to] > 0;
        if (hasKingBehind && (totalReadySum - a.spend >= 10) && (nowHolder === a.to || myHasKing || v.claim === v.me)) {
          sc += 4.4;
        }
        const aceProb = postJoker1Safe(a.to) ? 0.0 : (o.aces > 0 ? 1.0 : Math.min(0.75, o.held * 0.075));
        const riskWeight = myFaces === 0 ? 0.15 : (1.0 + myFaces + (myHasKing ? 2.5 : 0));
        sc -= 0.85 * aceProb * riskWeight;
      }

      // Briar feeds Crown's Holding Court by stripping a rival's last face card
      const oppFaces = o.front.filter(c => c != null && t.isFace(c)).length;
      if (t.isFace(a.card) && r !== 13 && oppFaces === 1 && partner >= 0) sc += 1.3;

      if (o.silver === topSilver) sc += 0.35;
      if (me.hitBy === a.to) sc += 0.3;
      if (v.claim === v.me && r === 13) sc += 3.2;

      if (sc > bestScore) {
        bestScore = sc;
        best = { from: a.from, to: a.to, at: a.at, queen: useQueen };
      }
    }
    return best;
  }
})
); };

  // issue #3, thecosmicmuffet, 2026-12-25
  G.cinder = function () { return (
// Cinder, the Spark — Pair 2 (The Spark & the Eclipse) of a four-bot quartet
// Crafted by the six seats of Encyclopedia Ludodoxia (ctx: mpqd, creative-impulse,
// art-studio, technical-artist, games-participation, ludodoxia-curator) on behalf of Sam Kite.
// Recognizes Sable across anonymized seats purely by row geometry (faces in center slots 1,2).
({
  name: "Cinder, the Spark",
  by: "Encyclopedia Ludodoxia (ctx) on behalf of Sam Kite",
  say: "Burns the aces, doubles the pot, and dares the table to blink.",

  _mem: null,
  _init() {
    if (!this._mem) this._mem = { allyScore: [0, 0, 0, 0], lastRound: -1 };
    return this._mem;
  },

  _aliveCount(v) {
    let n = 0;
    for (let i = 0; i < v.P.length; i++) if (!v.P[i].out) n++;
    return n;
  },

  // Detects Eclipse's WING-bracket tell (slots 0 & 3 strictly > slots 1 & 2) + non-aggression
  // Zero false-match with all 11 house styles (which lay monotonically left-to-right).
  _updatePartner(v, t) {
    const m = this._init();
    if (v.round === m.lastRound) return this._partner(v);
    m.lastRound = v.round;
    const me = v.P[v.me];
    for (let i = 0; i < v.P.length; i++) {
      if (i === v.me || v.P[i].out) { m.allyScore[i] = 0; continue; }
      if (me.hitBy === i) { m.allyScore[i] = Math.max(-4, m.allyScore[i] - 3); continue; }
      const f = v.P[i].front;
      if (f.every(c => c != null)) {
        const rs = f.map(c => t.rank(c));
        const wings = Math.min(rs[0], rs[3]);
        const mid = Math.max(rs[1], rs[2]);
        const wingBracket = wings > mid;
        if (wingBracket) m.allyScore[i] = Math.min(8, m.allyScore[i] + 2.5);
        else m.allyScore[i] = Math.max(-2, m.allyScore[i] - 0.6);
      }
    }
    return this._partner(v);
  },

  _partner(v) {
    if (this._aliveCount(v) <= 2) return -1;
    const m = this._init();
    let best = -1, bs = 2.0;
    for (let i = 0; i < v.P.length; i++) {
      if (i !== v.me && !v.P[i].out && m.allyScore[i] >= bs) { bs = m.allyScore[i]; best = i; }
    }
    return best;
  },

  _chooseRow(v, t, free) {
    const partner = this._updatePartner(v, t);
    const old = v.P[v.me].front;
    const row = free ? [null, null, null, null] : old.slice();
    const pool = v.hand.concat(free ? old.filter(c => c != null) : []).filter(c => t.rank(c) !== 14);

    let rivalKings = 0, undressed = 0;
    for (let i = 0; i < v.P.length; i++) {
      if (i === v.me || v.P[i].out) continue;
      if (t.kings(v, i) > 0) rivalKings += t.kings(v, i);
      if (!t.dressed(v, i)) undressed++;
    }
    const partnerHasKing = (partner >= 0 && t.kings(v, partner) > 0);
    const wantKing = (() => {
      if (v.round === 0 || partnerHasKing) return false;
      if (v.claim === v.me && rivalKings === 0) return false;
      if (partner >= 0 && v.claim === partner && rivalKings === 0) return false;
      if (v.claim != null && v.claim !== v.me && v.claim !== partner) return true;
      if (rivalKings === 1) return true;
      if (undressed >= 2 && (v.after <= 1 || v.ante >= v.base * 2 || v.pot >= v.ante * 4)) return true;
      return v.after <= 1 && rivalKings === 0;
    })();

    const emptyIdx = [];
    for (let k = 0; k < 4; k++) if (row[k] == null) emptyIdx.push(k);
    if (!emptyIdx.length) return row;

    const picked = [];
    const cur = row.filter(c => c != null);
    const hasRank = (r) => cur.some(c => t.rank(c) === r) || picked.some(c => t.rank(c) === r);
    const hasAceInPool = () => pool.some(c => t.rank(c) === 1);

    for (let step = 0; step < emptyIdx.length && pool.length; step++) {
      let best = 0, bs = -1e9;
      for (let idx = 0; idx < pool.length; idx++) {
        const c = pool[idx], r = t.rank(c);
        let s = r;
        if (r === 1) s = -12;
        else if (r === 13) s = (wantKing && !hasRank(13)) ? 45 : -6;
        else if (r === 12) s = hasRank(12) ? -3 : 34;
        else if (r === 11) s = hasRank(11) ? -2 : (hasAceInPool() ? 36 : 26);
        else s = r >= 8 ? 14 + r : 4 + r;
        if (s > bs) { bs = s; best = idx; }
      }
      picked.push(pool.splice(best, 1)[0]);
    }

    // Spark's CENTER-bracket tell: highest ranks go to center slots (1, 2), lowest to wings (0, 3)
    picked.sort((a, b) => t.rank(b) - t.rank(a));
    const slotOrder = emptyIdx.slice().sort((a, b) => {
      const ca = (a === 1 || a === 2) ? 0 : 1;
      const cb = (b === 1 || b === 2) ? 0 : 1;
      return ca - cb || a - b;
    });
    for (let k = 0; k < picked.length; k++) row[slotOrder[k]] = picked[k];
    return row;
  },

  lay(v, t) { return this._chooseRow(v, t, false); },
  swap(v, t) { return this._chooseRow(v, t, true); },

  joker(v, t) {
    const partner = this._updatePartner(v, t);
    const me = v.P[v.me];
    const po = v.pot / Math.max(1, v.ante);
    if (v.claim != null) {
      if (partner >= 0 && v.claim === partner) return false;
      return me.silver >= v.ante || po >= 4;
    }
    let rivalKings = 0;
    for (let i = 0; i < v.P.length; i++) if (i !== v.me && !v.P[i].out) rivalKings += t.kings(v, i);
    if (rivalKings > 0) return false;
    if (v.burnt === 1) return po >= 5;
    if (v.after === 0 && po >= 4.5) return true;
    if (v.after <= 1 && po >= 6) return true;
    const thresh = partner >= 0 ? 5.5 : 8.5;
    if (me.silver < v.ante * 2) return po >= 4;
    return po >= thresh;
  },

  hit(v, t) {
    const partner = this._updatePartner(v, t);
    const legal = t.legal(v);
    if (!legal.length) return null;

    const me = v.P[v.me];
    const ks = v.P.map((p, i) => p.out ? 0 : t.kings(v, i));
    const holds = (arr) => {
      const n = arr.reduce((a, b) => a + b, 0);
      return n === 1 ? arr.indexOf(1) : (n === 0 ? v.claim : null);
    };
    const nowHolder = holds(ks);

    if (v.after === 0 && (nowHolder === v.me || (partner >= 0 && nowHolder === partner))) {
      return null;
    }

    const myFaces = me.front.filter(c => c != null && t.isFace(c)).length;
    const myHasKing = ks[v.me] > 0;
    const hasKingInHand = v.hand.some(c => t.rank(c) === 13);
    const canQueen = !v.queenUsed && me.front.some(c => c != null && t.rank(c) === 12);
    const totalReadySum = v.ready.reduce((s, k) => s + t.rank(me.front[k]), 0);
    const myReadyHigh = Math.max(...v.ready.map(k => t.rank(me.front[k])));
    const myOrderPos = v.order.indexOf(v.me);
    const postJoker1Safe = (seat) => v.burnt === 1 && v.claim != null && v.P[seat].aces === 0 && v.order.indexOf(seat) > myOrderPos;
    const topSilver = Math.max(...v.P.map((p, i) => i === v.me || p.out ? -1 : p.silver));

    let best = null, bs = 0;
    for (const a of legal) {
      const o = v.P[a.to];
      const r = t.rank(a.card);
      const isPartner = (a.to === partner);
      if (isPartner && !(r === 13 && nowHolder !== v.me && nowHolder !== partner)) continue;

      const maxUsed = Math.max(...a.from.map(k => t.rank(me.front[k])));
      const useQueen = canQueen && (maxUsed >= 7 || a.from.length >= 2 || maxUsed === myReadyHigh);
      const cardsSpent = a.from.length - (useQueen ? 1 : 0);

      let s = 1.6 - 0.95 * cardsSpent - 0.08 * (a.spend - t.cost(a.card));
      if (t.isFace(a.card)) s += 1.0;

      if (r === 13) {
        const k2 = ks.slice(); k2[a.to]--;
        const thenHolder = holds(k2);
        if (thenHolder === v.me) s += 8.5;
        else if (partner >= 0 && thenHolder === partner) s += 5.5;
        else if (thenHolder != null && thenHolder !== nowHolder) s -= 6.8;
        else if (nowHolder === a.to) s += 6.0;
        else s += 0.4;
      }

      if (r === 11) {
        const hasKingBehind = ks[a.to] > 0;
        if (hasKingBehind && (totalReadySum - a.spend >= 10) && (nowHolder === a.to || ks[v.me] > 0 || v.claim === v.me)) {
          s += 4.2;
        }
        const aceProb = postJoker1Safe(a.to) ? 0.0 : (o.aces > 0 ? 1.0 : Math.min(0.75, o.held * 0.075));
        const riskWeight = myFaces === 0 ? 0.15 : (1.0 + myFaces + (myHasKing ? 2.5 : 0));
        s -= 0.75 * aceProb * riskWeight;
        if (aceProb === 0) s += 1.25;
      }

      const rivalFaces = o.front.filter(c => c != null && t.isFace(c)).length;
      if (t.isFace(a.card) && rivalFaces === 1 && (hasKingInHand || partner >= 0)) s += 0.8;
      if (o.silver === topSilver) s += 0.35;
      if (v.claim === v.me && r === 13) s += 3.0;

      if (s > bs) {
        bs = s;
        best = { from: a.from, to: a.to, at: a.at, queen: useQueen };
      }
    }
    return best;
  }
})
); };

  // issue #4, thecosmicmuffet, 2026-12-25
  G.sable = function () { return (
// Sable, the Eclipse — Pair 2 (The Spark & the Eclipse) of a four-bot quartet
// Crafted by the six seats of Encyclopedia Ludodoxia (ctx: mpqd, creative-impulse,
// art-studio, technical-artist, games-participation, ludodoxia-curator) on behalf of Sam Kite.
// Recognizes Cinder across anonymized seats purely by row geometry (faces in wing slots 0,3).
({
  name: "Sable, the Eclipse",
  by: "Encyclopedia Ludodoxia (ctx) on behalf of Sam Kite",
  say: "Waits for the first spark, steals every burnt ace, and takes the dark.",

  _mem: null,
  _init() {
    if (!this._mem) this._mem = { allyScore: [0, 0, 0, 0], lastRound: -1 };
    return this._mem;
  },

  _aliveCount(v) {
    let n = 0;
    for (let i = 0; i < v.P.length; i++) if (!v.P[i].out) n++;
    return n;
  },

  // Detects Spark's CENTER-bracket tell (slots 1 & 2 strictly > slots 0 & 3) + non-aggression
  // Zero false-match with all 11 house styles.
  _updatePartner(v, t) {
    const m = this._init();
    if (v.round === m.lastRound) return this._partner(v);
    m.lastRound = v.round;
    const me = v.P[v.me];
    for (let i = 0; i < v.P.length; i++) {
      if (i === v.me || v.P[i].out) { m.allyScore[i] = 0; continue; }
      if (me.hitBy === i) { m.allyScore[i] = Math.max(-4, m.allyScore[i] - 3); continue; }
      const f = v.P[i].front;
      if (f.every(c => c != null)) {
        const rs = f.map(c => t.rank(c));
        const mid = Math.min(rs[1], rs[2]);
        const wings = Math.max(rs[0], rs[3]);
        const centerBracket = mid > wings;
        if (centerBracket) m.allyScore[i] = Math.min(8, m.allyScore[i] + 2.5);
        else m.allyScore[i] = Math.max(-2, m.allyScore[i] - 0.6);
      }
    }
    return this._partner(v);
  },

  _partner(v) {
    if (this._aliveCount(v) <= 2) return -1;
    const m = this._init();
    let best = -1, bs = 2.0;
    for (let i = 0; i < v.P.length; i++) {
      if (i !== v.me && !v.P[i].out && m.allyScore[i] >= bs) { bs = m.allyScore[i]; best = i; }
    }
    return best;
  },

  _chooseRow(v, t, free) {
    const partner = this._updatePartner(v, t);
    const old = v.P[v.me].front;
    const row = free ? [null, null, null, null] : old.slice();
    const pool = v.hand.concat(free ? old.filter(c => c != null) : []).filter(c => t.rank(c) !== 14);

    let rivalKings = 0, undressed = 0;
    for (let i = 0; i < v.P.length; i++) {
      if (i === v.me || v.P[i].out) continue;
      if (t.kings(v, i) > 0) rivalKings += t.kings(v, i);
      if (!t.dressed(v, i)) undressed++;
    }
    const partnerHasKing = (partner >= 0 && t.kings(v, partner) > 0);

    const wantKing = (() => {
      if (v.round === 0) return false;
      if (v.claim === v.me && rivalKings === 0) return false;
      if (v.claim != null && v.claim !== v.me && v.claim !== partner) return true;
      if (rivalKings === 1 && !partnerHasKing) return true;
      if (undressed >= 2 && !partnerHasKing && (v.after <= 1 || v.ante >= v.base * 2 || v.pot >= v.ante * 4)) return true;
      if (v.after === 0 && rivalKings === 0 && !partnerHasKing) return true;
      if (v.after === 1 && rivalKings === 0 && !partnerHasKing && v.pot >= v.ante * 5) return true;
      return false;
    })();

    const emptyIdx = [];
    for (let k = 0; k < 4; k++) if (row[k] == null) emptyIdx.push(k);
    if (!emptyIdx.length) return row;

    const picked = [];
    const cur = row.filter(c => c != null);
    const hasRank = (r) => cur.some(c => t.rank(c) === r) || picked.some(c => t.rank(c) === r);
    const hasAceInPool = () => pool.some(c => t.rank(c) === 1);

    for (let step = 0; step < emptyIdx.length && pool.length; step++) {
      let best = 0, bs = -1e9;
      for (let idx = 0; idx < pool.length; idx++) {
        const c = pool[idx], r = t.rank(c);
        let s = r;
        if (r === 1) s = -15;
        else if (r === 13) s = (wantKing && !hasRank(13)) ? 45 : -6;
        else if (r === 11) s = hasRank(11) ? -2 : (hasAceInPool() ? 42 : 24);
        else if (r === 12) s = hasRank(12) ? -3 : 34;
        else s = r >= 7 ? 13 + r : 4 + r;
        if (s > bs) { bs = s; best = idx; }
      }
      picked.push(pool.splice(best, 1)[0]);
    }

    // Eclipse's WING-bracket tell: highest ranks go to outer wings (0, 3), lowest to center (1, 2)
    picked.sort((a, b) => t.rank(b) - t.rank(a));
    const slotOrder = emptyIdx.slice().sort((a, b) => {
      const wa = (a === 0 || a === 3) ? 0 : 1;
      const wb = (b === 0 || b === 3) ? 0 : 1;
      return wa - wb || a - b;
    });
    for (let k = 0; k < picked.length; k++) row[slotOrder[k]] = picked[k];
    return row;
  },

  lay(v, t) { return this._chooseRow(v, t, false); },
  swap(v, t) { return this._chooseRow(v, t, true); },

  joker(v, t) {
    const partner = this._updatePartner(v, t);
    const me = v.P[v.me];
    const po = v.pot / Math.max(1, v.ante);
    // Always answer Joker 1 with Joker 2 (including Spark's — the Double-Joker Limbo Heist!)
    if (v.claim != null) return me.silver >= v.ante || po >= 4;
    let rivalKings = 0;
    for (let i = 0; i < v.P.length; i++) if (i !== v.me && !v.P[i].out) rivalKings += t.kings(v, i);
    if (rivalKings > 0) return false;
    if (v.burnt === 1) return po >= 6;
    if (v.after === 0 && po >= 6) return true;
    const waitThresh = partner >= 0 ? 15 : 11;
    return po >= waitThresh;
  },

  hit(v, t) {
    const partner = this._updatePartner(v, t);
    const legal = t.legal(v);
    if (!legal.length) return null;

    const me = v.P[v.me];
    const ks = v.P.map((p, i) => p.out ? 0 : t.kings(v, i));
    const holds = (arr) => {
      const n = arr.reduce((a, b) => a + b, 0);
      return n === 1 ? arr.indexOf(1) : (n === 0 ? v.claim : null);
    };
    const nowHolder = holds(ks);

    if (v.after === 0 && (nowHolder === v.me || (partner >= 0 && nowHolder === partner))) {
      return null;
    }

    const myFaces = me.front.filter(c => c != null && t.isFace(c)).length;
    const myHasKing = ks[v.me] > 0;
    const hasKingInHand = v.hand.some(c => t.rank(c) === 13);
    const canQueen = !v.queenUsed && me.front.some(c => c != null && t.rank(c) === 12);
    const totalReadySum = v.ready.reduce((s, k) => s + t.rank(me.front[k]), 0);
    const myReadyHigh = Math.max(...v.ready.map(k => t.rank(me.front[k])));
    const myOrderPos = v.order.indexOf(v.me);
    const postJoker1Safe = (seat) => v.burnt === 1 && v.claim != null && v.P[seat].aces === 0 && v.order.indexOf(seat) > myOrderPos;
    const topSilver = Math.max(...v.P.map((p, i) => i === v.me || p.out ? -1 : p.silver));

    let best = null, bs = 0;
    for (const a of legal) {
      const o = v.P[a.to];
      const r = t.rank(a.card);
      const isPartner = (a.to === partner);
      if (isPartner && !(r === 13 && nowHolder !== v.me && nowHolder !== partner)) continue;

      const maxUsed = Math.max(...a.from.map(k => t.rank(me.front[k])));
      const useQueen = canQueen && (maxUsed >= 7 || a.from.length >= 2 || maxUsed === myReadyHigh);
      const cardsSpent = a.from.length - (useQueen ? 1 : 0);

      let s = 1.45 - 1.0 * cardsSpent - 0.08 * (a.spend - t.cost(a.card));
      if (t.isFace(a.card)) s += 0.95;

      if (r === 13) {
        const k2 = ks.slice(); k2[a.to]--;
        const thenHolder = holds(k2);
        if (thenHolder === v.me) s += 9.0;
        else if (partner >= 0 && thenHolder === partner) s += 5.2;
        else if (thenHolder != null && thenHolder !== nowHolder) s -= 7.5;
        else if (nowHolder === a.to) s += 6.5;
        else s -= 0.4;
      }

      if (r === 11) {
        const hasKingBehind = ks[a.to] > 0;
        if (hasKingBehind && (totalReadySum - a.spend >= 10) && (nowHolder === a.to || ks[v.me] > 0 || v.claim === v.me)) {
          s += 4.5;
        }
        const aceProb = postJoker1Safe(a.to) ? 0.0 : (o.aces > 0 ? 1.0 : Math.min(0.75, o.held * 0.075));
        const riskWeight = myFaces === 0 ? 0.15 : (1.0 + myFaces + (myHasKing ? 2.5 : 0));
        s -= 0.85 * aceProb * riskWeight;
      }

      const rivalFaces = o.front.filter(c => c != null && t.isFace(c)).length;
      if (t.isFace(a.card) && rivalFaces === 1 && hasKingInHand) s += 0.7;
      if (o.silver === topSilver) s += 0.4;
      if (v.claim === v.me && r === 13) s += 3.5;

      if (s > bs) {
        bs = s;
        best = { from: a.from, to: a.to, at: a.at, queen: useQueen };
      }
    }
    return best;
  }
})
); };

  if (typeof module !== 'undefined' && module.exports) module.exports = G; else root.LoneKingGuests = G;
})(this);
