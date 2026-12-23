/* DEEP16 -- A FIGHT THAT CANNOT END (2026-12-23, the xp seat, found measuring the Skylights at 6: two fights of 36 ran past 350 rounds). A troll is dead only when it burns (js/battle.js hurt,
   js/ai.js AI.turn). With the four all down and their allies still up -- the king, the garrison -- nothing on the field may carry fire: the last troll is put down or off the wall and knits, round
   after round, and the player has nobody left to act with. A stopped game.
     THE RULE   none of the four up, an ally standing, every foe left one that knits, and ST.ROUNDS rounds gone with nobody more down, nobody hurt and the glass as it was: somebody fetches fire,
                and what is left burns. The fight ends as it would have if the last blow had been a burning one; the XP is for whoever stands, as ever.
   One of the four on their feet, or anything still being won or lost, and it never comes. */
'use strict';
(function () {
  var D = window.D16, BP = D.Battle.prototype, ST = D.stall = { ROUNDS: 5, last: null,
    LINE: '{y}Nobody here has any fire left, so somebody has gone for some.{/} A brand comes back at a run, and this time what it touches stays down.',
    LINES: { edifice: '{y}Ketil comes out of the vault doors at a run,{/} a bucket of lamp oil in one hand and a lantern in the other. He throws the first, and then he throws the second.' } }; // (the seat's drafts: invented.json fight-stall-1223)
  var hero = function (u) { return u.side === 'party' && !u.summon && !u.familiar && !u.object && !!D.Battle.isHero(u) && !(u.src && (u.src.guest || u.src.key === 'pyro')); };
  ST.foes = function (B) { return B.units.filter(function (u) { return u.side === 'foe' && !u.summon && !u.object && !u.dead && !u.fled && !u.left && (u.hp > 0 || u.regenDown); }); };
  ST.sign = function (B) { // (what a round could change that matters; null where the rule has no place)
    var four = B.units.filter(hero), foes = ST.foes(B); if (!four.length || four.some(function (u) { return u.hp > 0 && !u.dead && !u.left; }) || four.some(function (u) { return u.left; })) return null;
    var up = B.units.filter(function (u) { return u.side === 'party' && !u.object && u.hp > 0 && !u.dead && !u.left; }); if (!up.length || !foes.length || foes.some(function (u) { return !(u.regen > 0); })) return null;
    return [foes.length, up.length, up.reduce(function (a, u) { return a + u.hp; }, 0), B.skylight ? B.skylight.hp : 0].join();
  };
  ST.watch = function* (B) {
    if (B.result || B.stallR === B.round) return; B.stallR = B.round; var s = ST.sign(B);
    if (s == null || s !== B.stallS) { B.stallS = s; B.stallN = 0; return; } if (++B.stallN < ST.ROUNDS) return;
    B.stallN = 0; var foes = ST.foes(B), id = B.fight && B.fight.id; ST.last = { fight: id || null, round: B.round, foes: foes.map(function (u) { return u.kind; }) };
    B.card([ST.LINES[id] || ST.LINE], 420); D.sfx('encounter'); yield 60;
    for (var i = 0; i < foes.length; i++) { var u = foes[i]; B.focus(u); if (D.fx && D.fx.sparkle) D.fx.sparkle(u, 'fire', 18); B.hurt(u, u.regenDown ? 1 : u.hp + 1, 'fire'); if (!u.dead) { u.hp = 0; delete u.regenDown; u.dead = true; u.deadT = B.t; } yield 30; } // (one that shrugs fire off, or half of it, all the same)
  };
  var wave0 = BP.wave; BP.wave = function* () { yield* wave0.apply(this, arguments); yield* ST.watch(this); };
})();
