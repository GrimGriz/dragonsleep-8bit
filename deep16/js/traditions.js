/* DEEP16 -- two wizard traditions of ours (RULED 2027-01-02, Griz on the two drafts: "go on the aurdin seat/seats"; the drafts are the last two sections of
   ..\leveling-feats-side-by-side.md, the register leveling-srd-by-class.md section 8, invented.json #the-open-question and #the-drystone). The pick is js/rules.js R.SUBCLASSES.wizard.
   Loaded after the rules, the spells, the class AI and the monsters' wraps of RU.save (js/monsterrules.js), so what it reads off a save is the save's last word --
   a Legendary Resistance taken counts as the save made. */
'use strict';
(function () {
  var D = window.D16, G = D.grid, RU = D.rules, M = D.magic, TX = D.tactics, F = D.features, FX = D.fx;
  var WT = D.traditions = {};
  function sub(u, name, lvl) { return !!u && u.cls === 'wizard' && u.subclass === name && u.lvl >= lvl; }
  function Nm(B, w) { return w.side === 'foe' && !w.named ? D.Battle.nm(w, true) : w.name; }
  function nm(B, w) { return w.side === 'foe' && !w.named ? D.Battle.nm(w) : w.name; }
  function unit(B, id) { return (B.units || []).filter(function (w) { return w.id === id; })[0] || null; }

  // ------------------------------------------------------------------ THE OPEN QUESTION (Divination's role): for a wizard who learns by being wrong
  // THE WRONG ANSWER (2): a creature saves against a spell of the 1st level or higher the wizard cast, and its next save of the same ability against a spell of his within a
  // minute is at disadvantage; once for each creature between long rests. Cantrips teach nothing (one may still be the spell its next save is against).
  // TELL THE OTHERS (6): when he learns it, the first attack a friend makes at it before the end of his next turn has advantage.
  // The seat's calls, standing for his overrule: foes only (a friend caught in his Fireball teaches nothing); the count of who has answered is the fight's (B.answered), as the
  // creatures of a fight are; a save an effect asks later -- the Web's, a Hold's at the turn's end -- is a save against that spell (js/rules.js RU.saveBy)
  WT.QUESTION = 'the Open Question';
  WT.question = function (u, lvl) { return sub(u, WT.QUESTION, lvl || 2); };
  var WRONG = 'wrongAnswer:', TOLD = 'told:';
  // whose spell a save is being made against, and its level: the one a caller named (B.saveBy), else the cast under way; null for none
  WT.spellOf = function (B) {
    if (!B) return null;
    if (B.saveBy) return B.saveBy.by != null ? B.saveBy : null;
    return B.castLevel != null && B.castBy != null ? { by: B.castBy, lv: B.castLevel } : null;
  };
  // the mark u's spells left on w for saves of `ab`, or null
  WT.wrong = function (u, w, ab) { var c = u && w && w.conds && w.conds[WRONG + u.id]; return c && (!ab || c.ab === ab) ? c : null; };
  // what is marked on w, for the words under its name (js/ui.js conds)
  WT.words = function (q) {
    var out = [];
    Object.keys(q || {}).forEach(function (k) {
      if (k.indexOf(WRONG) === 0) out.push('{c}wrong answer: ' + String(q[k].ab).toUpperCase() + '{/}');
      if (k.indexOf(TOLD) === 0) out.push('{y}told of{/}');
    });
    return out;
  };
  function learn(B, u, w, ab) {
    var seen = B.answered = B.answered || {}, key = u.id + '>' + w.id;
    if (seen[key]) return false;
    seen[key] = ab;
    w.conds[WRONG + u.id] = { by: u.id, ab: ab, till: { who: u.id, at: 'start', n: 10 } };
    var tell = WT.question(u, 6);
    if (tell) w.conds[TOLD + u.id] = { by: u.id, side: u.side, till: { who: u.id, at: 'end', n: B.active === u ? 2 : 1 } };
    (B.learnt = B.learnt || []).push({ u: u, w: w, ab: ab, tell: tell });
    return true;
  }
  var save0 = RU.save;
  RU.save = function (w, ab, dc, adv0, against) {
    var B = D.battle, sp = against === 'concentration' ? null : WT.spellOf(B), u = sp ? unit(B, sp.by) : null;
    if (!u || u === w || !w || !w.conds || w.object || !WT.question(u) || !G.hostile(u, w)) return save0.apply(this, arguments);
    var mark = WT.wrong(u, w, ab), a = Array.prototype.slice.call(arguments);
    if (mark) { delete w.conds[WRONG + u.id]; while (a.length < 7) a.push(undefined); a[6] = true; }
    var r = save0.apply(this, a);
    if (mark && r) r.wrongAnswer = 1;
    if (!mark && r && r.ok && sp.lv >= 1 && w.hp > 0 && !w.dead) learn(B, u, w, ab);
    return r;
  };
  var text0 = RU.saveText;
  RU.saveText = function (sv) { var s = text0.apply(this, arguments); return sv && sv.wrongAnswer && !sv.auto ? s + ' {c}(dis: the wrong answer){/}' : s; };
  // the harm a blow does can ask a save of its own (a climber's hold on the wall, the Keeper's concentration): none of those is a save against the spell that hurt
  var hurt0 = D.Battle.prototype.hurt;
  D.Battle.prototype.hurt = function () { var k = this.saveBy; this.saveBy = { by: null }; try { return hurt0.apply(this, arguments); } finally { this.saveBy = k; } };
  // what was learned, said on a card after the one that names the saves (one card for all a spell taught)
  var card0 = D.Battle.prototype.card;
  D.Battle.prototype.card = function () {
    var r = card0.apply(this, arguments), L = this.learnt;
    if (L && L.length) {
      this.learnt = null;
      var u = L[0].u, by = {};
      L.forEach(function (x) { (by[x.ab] = by[x.ab] || []).push(nm(D.battle, x.w)); FX.ring(x.w, 'glow', 26); });
      var lines = ['{y}' + Nm(this, u) + '{/}: {c}THE WRONG ANSWER{/}'];
      Object.keys(by).forEach(function (ab) { lines.push('  ' + by[ab].filter(function (n, i, a) { return a.indexOf(n) === i; }).map(function (n) { var k = by[ab].filter(function (m) { return m === n; }).length; return k > 1 ? n + ' x' + k : n; }).join(', ') + ': the next ' + ab.toUpperCase() + ' save against ' + u.name + '\'s spells at disadvantage'); });
      if (L[0].tell) lines.push('  {y}TELL THE OTHERS{/}: the first friend to strike at ' + (L.length > 1 ? 'each' : 'it') + ' has advantage');
      this.card(lines, 300);
    }
    if (this.laid) laidCards(this); // (a Shield's ring, below: said after the card of the blow it answered)
    return r;
  };
  // TELL THE OTHERS: the first attack a friend makes at the one he learned of
  WT.toldOn = function (att, tgt) { return Object.keys((tgt && tgt.conds) || {}).filter(function (k) { return k.indexOf(TOLD) === 0 && tgt.conds[k].side === att.side && tgt.conds[k].by !== att.id; }); };
  WT.spendTold = function (att, tgt) { WT.toldOn(att, tgt).forEach(function (k) { delete tgt.conds[k]; }); };
  var edges0 = RU.edges;
  RU.edges = function (att, tgt) {
    var e = edges0.apply(this, arguments);
    if (e && att && WT.toldOn(att, tgt).length) { e.adv.push('tell the others'); e.net = e.dis.length ? 0 : 1; }
    return e;
  };
  // the class AI: a spell weighed by a wizard of the Open Question counts on the save his mark spoils (js/tactics.js spellPlans names who is weighing)
  var pFail0 = TX.pFail;
  TX.pFail = function (w, ab) { var p = pFail0.apply(this, arguments); return TX.weighing && w && WT.wrong(TX.weighing, w, ab) ? 1 - (1 - p) * (1 - p) : p; };

  // ------------------------------------------------------------------ THE DRYSTONE (Abjuration's role): the one who builds walls
  // LAY A COURSE (2): an abjuration of the 1st level or higher cast in a fight stands a low ring of force stones round the caster's square till the end of his next turn. He and any
  // friend within 5 ft of that square have half cover from attacks from outside the ring (+2 AC and DEX saves). It stays where it was laid. Cover does not stack with cover.
  // TOPPLE IT (6): a bonus action while the ring stands: each foe within 5 ft of it saves STR against his spell DC or falls prone, and the ring is gone.
  // The seat's calls, standing for his overrule: "outside the ring" is more than 5 ft from the laid square, for the blow as for the shelter; one ring a wizard, a new one in the old
  // one's place; the blow a Shield answers was rolled before the stones stood; a spell countered lays nothing; one up off the floor (a flier, a climber on the face) is not toppled.
  // B.rings = [{ by, side, x, y, n (the ends of his turns left), born (the round), t (the frame) }]
  WT.DRYSTONE = 'the Drystone';
  WT.drystone = function (u, lvl) { return sub(u, WT.DRYSTONE, lvl || 2); };
  function spot(r) { return { x: r.x, y: r.y, size: 1, conds: {} }; }
  WT.ringOf = function (B, u) { return ((B && B.rings) || []).filter(function (r) { return r.by === u.id; })[0] || null; };
  WT.lay = function (B, u) {
    if (!B || B.roam || !WT.drystone(u) || u.dead || u.hp <= 0) return false;
    var old = WT.ringOf(B, u);
    B.rings = (B.rings || []).filter(function (r) { return r !== old; }).concat([{ by: u.id, side: u.side, x: u.x, y: u.y, n: B.active === u ? 2 : 1, born: B.round || 0, t: B.t || 0 }]);
    FX.ring(u, 'glow', 30);
    (B.laid = B.laid || []).push({ u: u, again: !!old });
    return true;
  };
  function laidCards(B) {
    var L = B.laid; if (!L || !L.length) return;
    B.laid = null;
    L.forEach(function (x) { B.card(['{y}' + Nm(B, x.u) + '{/}: {c}LAY A COURSE{/}' + (x.again ? ' -- the ring is laid anew' : ''), '  a low ring of force stones: half cover (+2 AC, DEX saves) for ' + x.u.name + ' and any friend within 5 ft of it, from outside it, till the end of ' + x.u.name + '\'s next turn'], 260); });
  }
  // (the school is the spell's own record, content/spells.json: Resilient Sphere is an evocation there and in the SRD, and lays none -- RULED 2027-01-02)
  // the cast: a wrap of the whole of it, so the ring stands once the spell is out. A spell's own use again (the sphere rolled, the lights moved) is no casting
  var cast0 = M.cast, ask0 = M.counterAsk;
  M.cast = function* (B, u, id, slot, t) {
    var sp = M.data(id), lays = !!(B && !B.roam && WT.drystone(u) && sp && sp.school === 'abjuration' && sp.level >= 1);
    if (lays) { var ex = M.EFFECT && M.EFFECT[id], g = ex && ex.geo ? ex.geo(B, u, M.geo(id)) || M.geo(id) : M.geo(id); if (g && (g.again || g.move)) lays = false; u.castLost = false; }
    var r = yield* cast0.apply(this, arguments);
    if (lays && !u.castLost && WT.lay(B, u)) { laidCards(B); yield 16; }
    if (lays) delete u.castLost;
    return r;
  };
  // Counterspell is cast in answer, not through M.cast: whoever spent the slot on it lays a course; and the caster whose spell it stopped lays none
  M.counterAsk = function* (B, u) {
    var ds = B && B.units && !B.roam ? B.units.filter(function (w) { return WT.drystone(w) && w.reaction > 0; }).map(function (w) { return { w: w, n: (w.slots || []).reduce(function (a, k) { return a + k; }, 0) }; }) : [];
    var r = yield* ask0.apply(this, arguments);
    if (r && u) u.castLost = true;
    ds.forEach(function (d) { if (!(d.w.reaction > 0) && (d.w.slots || []).reduce(function (a, k) { return a + k; }, 0) < d.n) WT.lay(B, d.w); });
    laidCards(B);
    return r;
  };
  // the ring's own clock; a wizard who never ends another turn (dead, gone) leaves it two rounds at most
  var tick0 = M.tick;
  M.tick = function (B, u, at) {
    var r = tick0.apply(this, arguments);
    if (B && B.rings && B.rings.length) B.rings = B.rings.filter(function (k) {
      if (k.by === u.id && at === 'end') k.n--;
      if (k.n > 0 && (B.round || 0) < k.born + 2) return true;
      B.card(['{g}The ring of stones goes out.{/}'], 200); return false;
    });
    return r;
  };
  // the cover: 2 when a ring of b's own side shelters b and a stands outside it, else 0
  WT.ringCover = function (a, b, ax, ay) {
    var B = D.battle, R = B && B.rings;
    if (!R || !R.length || !a || !b || a === b || !b.side) return 0;
    return R.some(function (r) { var s = spot(r), o = unit(B, r.by); return (o ? o === b || !G.hostile(o, b) : r.side === b.side) && G.dist(s, b) <= 5 && G.dist(s, a, null, null, ax, ay) > 5; }) ? 2 : 0;
  };
  var los0 = G.los;
  G.los = function (a, b, ax, ay, hide) {
    var r = los0.apply(this, arguments);
    if (hide || !r.clear || r.cover >= 2 || !WT.ringCover(a, b, ax, ay)) return r;
    return Object.assign({}, r, { cover: 2, why: 'the ring of stones', wall: false });
  };

  WT.toppleAt = function (B, u) { var r = WT.ringOf(B, u), s = r && spot(r); return r ? B.units.filter(function (w) { return G.hostile(u, w) && G.standing(w) && !w.object && !w.conds.prone && !G.aloft(w) && !(w.hang && G.hanging(w)) && G.dist(s, w) <= 5; }) : []; };
  WT.topple = function* (B, u) {
    var r = WT.ringOf(B, u), ws = WT.toppleAt(B, u); if (!r || !ws.length) return false;
    u.turn.bonus = 0; B.rings = B.rings.filter(function (k) { return k !== r; });
    u.facing = B.faceTo(u, ws[0]); if (D.spr.anim(u.sheet, 'cast')) { u.anim = 'cast'; u.animT = B.t; }
    yield 10;
    D.sfx('bump'); B.shakeT = 10; WT.fall = { x: r.x, y: r.y, t: B.t, B: B };
    var lines = ['{y}' + Nm(B, u) + '{/}: {c}TOPPLE IT{/} -- the stones go over  STR DC ' + u.spellDC + '  {g}(the bonus action; the ring is gone){/}'];
    ws.forEach(function (w) {
      var sv = RU.save(w, 'str', u.spellDC), keeps = !sv.ok && (w.noProne || RU.immuneTo(w, 'prone')), held = !sv.ok && !keeps && F.holdGround && F.holdGround(B, w, 'prone');
      if (!sv.ok && !keeps && !held) w.conds.prone = true;
      lines.push('  ' + Nm(B, w) + ': ' + RU.saveText(sv) + (sv.ok || keeps || held ? ' {n}keeps its feet{/}' : ' {o}knocked prone{/}'));
    });
    B.card(lines, 300); yield 30; u.anim = 'idle';
    return true;
  };
  var cmd0 = F.commands, exec0 = F.exec;
  F.commands = function (B, u) {
    var out = cmd0.apply(this, arguments);
    if (!u || u.side !== 'party' || u.guest || !WT.drystone(u, 6)) return out;
    var T = u.turn || {}, r = WT.ringOf(B, u), n = r ? WT.toppleAt(B, u).length : 0;
    out.push({ id: 'toppleit', label: 'TOPPLE IT', cost: 'B', icon: 'wall', skill: true, ok: !!r && n > 0 && T.bonus > 0 && RU.canAct(u),
      why: !r ? 'no ring stands: an abjuration of the 1st level or more lays one' : !(T.bonus > 0) ? 'the bonus action is spent' : !n ? 'no foe on its feet within 5 ft of the ring' : 'not now',
      note: 'the ring comes down on each foe within 5 ft of it' + (n ? ' (' + n + ' now)' : '') + ': STR DC ' + u.spellDC + ' or prone; the ring is gone' });
    return out;
  };
  F.exec = function* (B, u, c) {
    if (!c || c.do !== 'toppleit') return yield* exec0.apply(this, arguments);
    if (!WT.drystone(u, 6) || !(u.turn.bonus > 0) || !WT.toppleAt(B, u).length) { D.sfx('error'); return; }
    yield* WT.topple(B, u);
  };
  // the class AI (the seat's call, his to overrule): the ring that would go out at this turn's end comes down on whoever is beside it first; a fresh one is left up to shelter
  TX.AFTER.push(function* (B, u) {
    if ((u.side === 'party' && !u.guest) || !WT.drystone(u, 6) || !u.turn || !(u.turn.bonus > 0) || !RU.canAct(u)) return;
    var r = WT.ringOf(B, u); if (r && r.n <= 1 && WT.toppleAt(B, u).length) yield* WT.topple(B, u);
  });

  // ---- the look: two courses of pale stones round the laid square, the far side behind whoever stands in it and the near side before; the ground it shelters edged faintly.
  // Drawn by the engine, no sheet
  function P(r, i) { return D.PAL.ramps[r][i]; }
  function stones(ctx, r, near, up, fall) {
    var I = D.iso, c = I.center(r.x, r.y, I.map.gz(r.x, r.y)), s = I.toScreen(c.x, c.y), hw = I.TW / 2 - 3, hh = I.TH / 2 - 2, k, lay;
    ctx.save();
    for (lay = 0; lay < 2; lay++) {
      if (up < (lay ? 0.55 : 0.05)) continue;
      for (k = 0; k < 8; k++) { // (eight a side-pair: west corner to east corner, by the near corner or the far one)
        var f = (k + (lay ? 1 : 0.5)) / 8; if (f > 0.99) continue;
        var x = s.x - hw + 2 * hw * f, y = s.y + (near ? 1 : -1) * hh * (1 - Math.abs(2 * f - 1)) - lay * 5, w = 8 + ((k * 5 + lay * 3) % 3) - 1;
        if (fall) { var out = fall * (10 + (k % 3) * 4); x += (x - s.x) / hw * out; y += (near ? 1 : -1) * out * 0.5 + lay * 5 * fall - Math.sin(fall * Math.PI) * 5; }
        x = Math.round(x - w / 2); y = Math.round(y);
        ctx.globalAlpha = (fall ? 1 - fall : 1) * 0.95;
        ctx.fillStyle = P('silver', 1); ctx.fillRect(x - 1, y - 6, w + 2, 7);
        ctx.fillStyle = P('silver', 4 - ((k + lay) % 2)); ctx.fillRect(x, y - 5, w, 5);
        ctx.fillStyle = P('glow', (k + lay) % 3 ? 1 : 2); ctx.fillRect(x, y - 5, w, 1);
        ctx.fillStyle = P('glow', 0); ctx.fillRect(x + w - 1, y - 4, 1, 4);
      }
    }
    ctx.restore();
  }
  if (D.looks && D.looks.props) {
    var props0 = D.looks.props, ground0 = D.looks.ground;
    D.looks.props = function (B) {
      var out = props0.apply(this, arguments) || [], f = WT.fall;
      var add = function (r, up, fall) { [false, true].forEach(function (near) { out.push({ depth: r.x + r.y + (near ? 0.45 : -0.45), gz: D.iso.map.gz(r.x, r.y), layer: 1, draw: function (ctx) { stones(ctx, r, near, up, fall); } }); }); };
      ((B && B.rings) || []).forEach(function (r) { add(r, Math.min(1, Math.max(0, (B.t - r.t) / 18)), 0); });
      if (f && f.B === B) { var k = (B.t - f.t) / 26; if (k >= 1 || k < 0) WT.fall = null; else add(f, 1, Math.max(0.01, k)); }
      return out;
    };
    D.looks.ground = function (ctx, B, onSq) {
      ((B && B.rings) || []).forEach(function (r) {
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) (function (dx, dy) {
          var x = r.x + dx, y = r.y + dy, s = G.map.at(x, y); if (!s || !s.open) return;
          onSq(x, y, function (c) {
            var I = D.iso, z = I.map.gz(x, y), at = function (a, b) { var q = I.center(x + a, y + b, z); return I.toScreen(q.x, q.y); }, edge = function (p, q) { c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke(); };
            c.save(); I.rhombus(c, x, y, z, 0); c.globalAlpha = 0.14; c.fillStyle = P('glow', 1); c.fill();
            // (the edge in the stones' pale grey over a dark line: the blue it had was the move squares' own, and was lost under them)
            for (var k = 0; k < 2; k++) {
            c.globalAlpha = k ? 0.95 : 0.6; c.strokeStyle = k ? P('silver', 6) : P('outline', 0); c.lineWidth = k ? 1 : 3;
            if (dy === -1) edge(at(-0.5, -0.5), at(0.5, -0.5)); if (dy === 1) edge(at(-0.5, 0.5), at(0.5, 0.5)); if (dx === -1) edge(at(-0.5, -0.5), at(-0.5, 0.5)); if (dx === 1) edge(at(0.5, -0.5), at(0.5, 0.5));
            }
            c.restore();
          });
        })(dx, dy);
      });
      return ground0.apply(this, arguments);
    };
  }
})();
