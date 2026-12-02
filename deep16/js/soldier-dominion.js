/* THE DOMINION' SOLDIERING AI -- its own weights and play over the house's wall AI (js/features.js F.aiWall, F.WALL_AI, F.WALL_TEAMS).
   2026-12-02, Griz: "can we spin up opus seats for each that, I dunno each get a bench of fights and get a turn to alter the AI for their team, then they both get the
   new benches from that set up. Do that for 3 turns and see where we're at on their AI?" -- this file is the dominion seat's, turn by turn; the bench is
   dev/bench_soldier.py (mode=soldier1202). It changes no rule: it only chooses among what a trained one may do (SET SHIELDS, SET PIKES, THE PUSH, MARCH, DRESS, PIVOT,
   FORM UP, LEAVE, CORNER -- each with its cost as js/features.js has it).
     knobs  -- over F.WALL_AI for this team's units: centre, turn, idle, lone, rejoin, formup, dress, corner (fallen is a rule's switch, the house's alone)
     before -- function* (B, u, K): run at the head of this team's wall turn; return true when it has done the turn's wall business, false to go on to the house's
   THE TURNS (what was changed, and the numbers that asked for it):
   TURN 1 (the dominion seat) -- PICK THE FIGHT FOR THE WALL. turn0.md against turn0-old-and-nowall.md (wins of 18, wall on / no wall): the Line 10/16 against three
     ogres, the Lady 2/5 and 0/4 against the four and the made four, 7/15 against ten crossbows, the Mender 6/10 and 1/7 against the four and the made four. Its log
     (ogres, seed 2): the wall sets, three ogres walk round its ends to the draggers in the rank, a soldier MARCHES the wall 15 ft past them through two opportunity
     attacks, and it breaks to re-form. A wall of six holds a front; it does not hold three ogres or four heroes who can walk round it. So the wall was called only
     when the foes outnumber the side and it has shields to make one; otherwise nobody sets, and they fight as soldiers. Decided once a fight (B.domWall).
     Benched seeds 1-18, profile off / on: Line v ogres 10/16, Lady v the four 2/5, Mender v the made four 1/7, Lady v crossbows 7/15. Table turn1: dominion 197 -> 232.
   TURN 2 (the dominion seat) -- ONLY AGAINST A CROWD OF SHOOTERS. turn1.md's cells where the wall still formed, benched seeds 1-18 wall / never: the Line and the
     Mender against ten crossbows 12/9 and 11/9 (the wall earns its keep: the cover against bolts); against fourteen goblins 7/7 and 13/14 (even); against the
     dwarf lines 9/11, 6/7, 15/15, 14/17 (the wall loses: a melee crowd walks round it as the ogres did); the Lady's two-shield wall against the Dominion Line
     8/11. So: three shields or more, the foes outnumbering the side, and half of them or more carrying a bow or crossbow (thrown handaxes, with a count, do not
     count). The ten cells: 103 -> 113. Tried and dropped: draggers kept out of the rank (102), idle 1 (102). Table turn2: dominion 232 -> 237.
   TURN 3 (the dominion seat) -- NOT AGAINST A SWARM. On the engine of 12-02 late (CORNER, SET AS CORNER, THE SPLIT, the march at speed less 5 ft with no +2 while it
     moves, the rank's throw), seeds 1-18, eleven cells, the wall ALWAYS called against the turn-2 rule: 106 / 114 -- the corner does not yet let the wall stand
     against the melee crowds: the four 0/1 and 3/10, ogres 14/16 and 18/17, the dwarf lines 12/6, 8/11, 6/9, 17/16. So the rule was not widened. Against the
     crowds it does call, wall / never: ten crossbows 9/9, 12/9, 17/15 (it keeps paying); fourteen goblins 6/7, 13/14, 7/9 (it loses: half its set turns alone, 107
     of 218 -- a swarm over twice the side's number wraps both ends). So the wall is not called against more than twice the side's number. Six cells: 64 -> 68.
     Tried and dropped: SET AS CORNER for a shield arriving on a wall's end with a foe at that flank (63 against 64; it fired about once in six fights). */
(function () {
  'use strict';
  var D = window.D16, F = D.features, G = D.grid;
  var OFF = false; // (true: the house's wall for this team, as if this file were not here -- for a bench)
  var MIN_SHIELDS = 3; // (shields of the side able to set, for a wall worth calling)
  function alive(w) { return w && !w.dead && w.hp > 0 && !w.object && !w.familiar; }
  function shooter(w) { var as = w.attacks || {}; return (w.weapon && w.weapon.ranged) || Object.keys(as).some(function (k) { return as[k] && as[k].ranged && as[k].count == null; }); }
  function callWall(B, u) {
    var memo = B.domWall || (B.domWall = {});
    if (memo[u.side] != null) return memo[u.side];
    var mine = B.units.filter(function (w) { return alive(w) && w.side === u.side; });
    var foes = B.units.filter(function (w) { return alive(w) && G.hostile(u, w); });
    var shields = mine.filter(function (w) { return F.bearsShield(w) && F.wallReady(w); }).length;
    var shooters = foes.filter(shooter).length;
    return (memo[u.side] = foes.length > mine.length && foes.length <= 2 * mine.length && shields >= MIN_SHIELDS && shooters * 2 >= foes.length);
  }
  F.WALL_TEAMS.dominion = {
    knobs: {},
    calls: function (B, u) { return OFF || callWall(B, u); }, // (the seat's, 12-02: the house asks before the commander's readied FORM UP -- js/features.js F.callsWall)
    before: function* (B, u, K) {
      if (OFF || callWall(B, u)) return false; // (the house's wall, as ever)
      if (F.wallSet(u)) { F.leaveWall(B, u); yield 8; } // (never here: nobody sets in a fight it does not call)
      return true;
    }
  };
})();
