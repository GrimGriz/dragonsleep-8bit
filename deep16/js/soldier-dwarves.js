/* THE DWARVES' SOLDIERING AI -- its own weights and play over the house's wall AI (js/features.js F.aiWall, F.WALL_AI, F.WALL_TEAMS).
   2026-12-02, Griz: "can we spin up opus seats for each that, I dunno each get a bench of fights and get a turn to alter the AI for their team, then they both get the
   new benches from that set up. Do that for 3 turns and see where we're at on their AI?" -- this file is the dwarves seat's, turn by turn; the bench is
   dev/bench_soldier.py (mode=soldier1202). It changes no rule: it only chooses among what a trained one may do (SET SHIELDS, SET PIKES, THE PUSH, MARCH, DRESS, PIVOT,
   FORM UP, LEAVE -- each with its cost as js/features.js has it).
     knobs  -- over F.WALL_AI for this team's units: centre, turn, idle, lone, rejoin, formup, dress (fallen is a rule's switch, the house's alone)
     before -- function* (B, u, K): run at the head of this team's wall turn; return true when it has done the turn's wall business, false to go on to the house's
   THE TURNS (what was changed, and the numbers that asked for it):
   TURN 1 (the dwarves seat) -- centre 150 -> 50: the forming line weighs ground forward over squaring to the foes' middle. turn0.md against the no-wall baseline the
     three dwarf groups were even overall (249 / 250 wins), the bows' group behind against the four (4 / 8) and three casters (13 / 16). A sweep of the knobs over eight
     matchups, 18 fights each, seeds 1-18 (wins: centre 0 / 50 / 100 / 300 = 75 / 79 / 75 / 74; the bows against the four 4 -> 7); against the Dominion's three groups,
     both sides, unchanged (62 / 62). Tried and NOT kept: idle 0, 1, 4 (no gain; idle 1 lost 2 against the Dominion); lone off and formup off (worse against the four);
     pikes never setting (net +1, the cleric's group against the four 12 -> 8); no forming till a foe is within 30 ft (even overall, the cleric's -4 again); a set wall
     with a foe in front within 15 ft that holds instead of breaking idle (62 -> 55 against the Dominion: the idle break is worth keeping).
   TURN 2 (the dwarves seat) -- PICK THE FIGHT: the wall is called once a fight a side, only when the foes bring two or more armoured fighters (AC 16 or more); else
     nobody sets and they fight loose. turn1.md: the dwarves level with no wall (249). Benched wall always / never, 20 cells, 18 fights each, both sides against the
     Dominion (dwarves' wins, always - never): the four +4, the made four -1, three casters -2 (the bows' group 12 / 16), fourteen goblins -3 (the cleric's 12 / 15),
     the Dominion as a -1 and as b +2, ogres 0 -- the wall earns its keep against a front of armour, not against casters or a swarm (the casters' Magic Missile
     dropped the set 11-HP troopers where they stood, seed 1). The rule against the wall always, paired runs: +4 the bows against the casters, +3 the cleric's against
     the goblins, -1 and -1 the line's and cleric's against the casters, every other cell the same (net +5). dw=wall / dw=off in a bench's query force it.
     WHAT IT COUNTS (Griz read it "melee with good armor?"): every living foe whose armour class is 16 or more, melee or not -- in practice the armoured ones: the
     four's Barley (17) and Lymen (19), a made fighter or cleric, every Dominion soldier and sergeant (19-20); not goblins (15), ogres (11) or the casters (12-13).
   TURN 3 (the dwarves seat) -- THE DRILL-SERGEANT BEHIND THE LINE (below, behindLine; Griz: "weights his survival and ability to call commands?"). On the engine of
     turn 3 (march to speed less 5 ft, no +2 while it moves; rank pikes throw), paired runs, 14 cells where the wall is called, dwarves' wins, behind / not (dw=dsoff):
     110 / 93. Against the Dominion as b: the line 12 / 4, the Lady 14 / 11, the Mender 17 / 15, the cleric's against the Mender 6 / 2; as a the same within 2;
     the one loss, the line against the four 0 / 3. */
(function () {
  'use strict';
  var D = window.D16, F = D.features;
  var HEAVY_AC = 16, MIN_HEAVY = 2;
  var TEST = (/[?&]dw=(\w+)/.exec((window.location && window.location.search) || '') || [])[1]; // (a bench's own switch: dw=wall always forms, dw=off never; none, the rule)
  function alive(w) { return w && !w.dead && w.hp > 0 && !w.object && !w.familiar; }
  function callWall(B, u) { // (once a fight a side, at its first wall turn: the foes bring two or more armoured fighters, AC 16 or more -- a front worth holding)
    var memo = B.dwWall || (B.dwWall = {});
    if (memo[u.side] != null) return memo[u.side];
    if (TEST === 'wall') return (memo[u.side] = true);
    if (TEST === 'off') return (memo[u.side] = false);
    // (the seat's, at the close: the rule is the SHIELD wall's -- a side with no trained shield, pikes alone, forms its pike line as the house has it; without this the
    // three Pike Troopers of eyes-pike-line-1201's door stood loose against a fighter and a wizard and never set the line the card asks him to judge)
    if (!B.units.some(function (w) { return alive(w) && w.side === u.side && F.wallReady(w); })) return (memo[u.side] = true);
    var heavy = B.units.filter(function (w) { return alive(w) && D.grid.hostile(u, w) && (w.baseAC || w.ac || 0) >= HEAVY_AC; }).length;
    return (memo[u.side] = heavy >= MIN_HEAVY);
  }
  function hasShot(u) { var as = u.attacks || {}; return !!((u.weapon && u.weapon.ranged) || (u.alt && u.alt.ranged) || Object.keys(as).some(function (k) { return as[k] && as[k].ranged; })); }
  // THE DRILL-SERGEANT BEHIND THE LINE (turn 3; Griz on the seat's lead: "weights his survival and ability to call commands?"): a commander with no shield, a missile
  // and no foe at his elbow, his side's wall set -- he calls FORM UP where he can, then walks to a square two behind the line (behind the rank) and shoots from there
  function* behindLine(B, u, K) {
    if (TEST === 'dsoff' || !F.commander(u) || F.bearsShield(u) || !hasShot(u)) return false;
    if (B.units.some(function (w) { return alive(w) && D.grid.hostile(u, w) && D.grid.dist(u, w) <= 5; })) return false; // (a foe at his elbow: he fights)
    if (K.formup && u.turn.bonus > 0 && F.canFormUp(B, u)) yield* F.formUp(B, u);
    var set = B.units.filter(function (w) { return alive(w) && w.side === u.side && F.wallSet(w); });
    if (!set.length) return false;
    var spots = [];
    set.forEach(function (m) { var f = m.conds.wall.face, q = [m.x - 2 * f[0], m.y - 2 * f[1]]; if ((q[0] === u.x && q[1] === u.y) || (!D.grid.occupant(q[0], q[1]) && D.grid.canStand(u, q[0], q[1]))) spots.push(q); });
    if (spots.some(function (q) { return q[0] === u.x && q[1] === u.y; })) { u.turn.move = 0; return true; }
    var rm = u.turn.move > 0 ? D.grid.reach(u, u.turn.move) : {}, best = null;
    spots.forEach(function (q) { var e = rm[q[0] + ',' + q[1]]; if (e && e.stand && (!best || e.cost < best.c)) best = { q: q, c: e.cost }; });
    if (!best) return false;
    yield* B.exec(u, { do: 'move', x: best.q[0], y: best.q[1] });
    if (u.turn) u.turn.move = 0;
    return true;
  }
  F.WALL_TEAMS.dwarves = {
    knobs: { centre: 50 },
    calls: callWall, // (the seat's, 12-02: the house asks before the commander's readied FORM UP -- js/features.js F.callsWall)
    before: function* (B, u, K) {
      if (callWall(B, u)) return yield* behindLine(B, u, K);
      if (F.wallSet(u)) { F.leaveWall(B, u, true); yield 8; }
      if (F.pikeSet(u, B)) { F.leavePikes(B, u); yield 8; }
      return true;
    }
  };
})();
