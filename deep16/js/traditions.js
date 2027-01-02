/* DEEP16 -- two wizard traditions of ours (RULED 2027-01-02, Griz on the two drafts: "go on the aurdin seat/seats"; the drafts are the last two sections of
   ..\leveling-feats-side-by-side.md, the register leveling-srd-by-class.md section 8, invented.json #the-open-question). The pick is js/rules.js R.SUBCLASSES.wizard.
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
})();
