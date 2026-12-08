/* DEEP16 — THE AI ON WINGS, AND THE RINGS OF FLYING (10-08; the lanes window, Griz: "arrange a room we can throw on the ladder where the party gets rings of fly or
   flying rings (make them equip them themselves - announce after title card drops) against flying monsters and bench test for bugs"). Built on the grid's rules
   lane's flight at a height (§2.17: js/grid.js u.fz, G.flyReach, G.flyTop; battle.js flyMove, flyTo, flyCheck), whose two leftovers the lanes window took for
   this, on that seat's go: the SRD's fliers flying, and the AI flying.

     every fight, since 10-21     every foe whose sheet has a fly speed (data/foes.js `fly`) has wings in it -- the bats, the stirges, the darkmantle, the cloaker
                                  (FA.on; before, a fight's `fliers: true` only). A fight's `fliers: false` keeps them walking (the simple fight's lineup).
     a fight's `pack: [{ id, n }]` in the party's pack as the fight begins (not inside the 8-bit game: its pack is the save's)
     a worn ring with `ring.fly`  (content/items.json ringofflying -- ours, the SRD 5.1 Winged Boots' flying speed on a finger) PUT ON from the pack: the free object
                                  interaction (SRD 5.1, as drawing a blade), and the one who wears it has wings: a flying speed equal to the walking one
     a fight's `announce`         the lines said as the title card goes (battle.js run)

   The foe with wings, in such a fight (ai.js, before the brute): it keeps to the air. The nearest of ours a blow of its can reach from somewhere in its move -- a square
   and a layer 5 ft over that one first (in reach and off the ground), then level with it, then 10 ft over -- the cheapest by the move; there it strikes with the brute's
   own blows, its walk spent (a walk would take it down). No one in reach this turn: it closes on the nearest, 5 ft over its height. The class AI (js/tactics.js TX.FIRST):
   the ring on first, and a fighter of blows with wings whose foes are all out of reach, one of them aloft, flies up to strike it. */
'use strict';
(function () {
  var D = window.D16, G = D.grid, RU = D.rules, FX = D.fx, Battle = D.Battle;
  var FA = D.flightAI = {};
  function item(id) { return window.DS && DS.DATA && DS.DATA.items ? DS.DATA.items[id] : null; }
  FA.finger = function (u) { var e = u.src && u.src.equip; return !e ? 'ring' : !e.ring ? 'ring' : !e.ring2 ? 'ring2' : null; }; // (the ring finger free for one: two rings at most)
  FA.ringsIn = function (B) { return (B.inv || []).filter(function (x) { var it = x.n > 0 && item(x.id); return !!(it && it.ring && it.ring.fly); }); };
  // the SRD's fliers fly in every fight (the grid's rules §2.21, 10-21 night, the lanes desk's order on his "grid seats leans and above into grid's next lane": before, only a
  // fight marked `fliers: true` had them -- the roost's two, the testing room, the roam -- and everywhere else they moved their fly speed on the ground). A fight that must keep
  // them on the ground says `fliers: false` (THE SIMPLE FIGHT's lineup, js/world.js). Those on the field as it begins (a wave brought in later walks, as before)
  FA.on = function (F) { return !F || F.fliers !== false; };

  // ------------------------------------------------------------------ the fight's own: the pack, the wings
  var enter0 = Battle.prototype.enter;
  Battle.prototype.enter = function () {
    var r = enter0.apply(this, arguments), F = this.fight || {}, inv;
    if (F.pack && !this.o.embed && !this.packed) {
      this.packed = true; inv = this.inv = this.inv || [];
      F.pack.forEach(function (p) { var h = inv.filter(function (x) { return x.id === p.id; })[0]; if (h) h.n = (h.n || 0) + p.n; else inv.push({ id: p.id, n: p.n }); });
    }
    // ... and they begin in the air, 5 ft over their ground (12-08, the grid seat, his card eyes-fliers-every-1021c: "probably, but they start on the ground" -- each took off on
    // its first turn): one on a face, a rope or a host, under the ground, or with no room under the ceiling stays where the fight put it
    if (FA.on(F)) this.units.forEach(function (u) {
      var d = u.side === 'foe' && u.kind && D.FOES[u.kind]; if (!(d && d.fly)) return;
      u.flies = true; u.speed = Math.max(u.speed || 0, d.fly);
      if (u.fz != null || u.hang || u.riding || u.master || u.under || u.dead || u.object || !G.winged(u)) return;
      if (D.spr && (D.spr.anim(u.sheet, 'rearback') || D.spr.anim(u.sheet, 'takeflight'))) return; // (one whose sheet has its own going-up -- the pegasus rears back, then takes flight: ai.js -- begins on the ground for it)
      var g0 = G.groundAt(u, u.x, u.y), z1 = Math.min(g0 + G.LAYER(), G.flyTop(u)); if (z1 > g0 + 0.5) { u.fz = z1; u.startAloft = true; }
    });
    // a Ring of Flying already worn -- on a ring finger by the camp's EQUIP or the save's -- has its wings from the first round (10-13, the menus §2.3; Griz: "should use
    // standard equip ring interface (but make the not the binding type i think)": a ring slot like any ring, and no bond, as content/items.json has it)
    this.units.forEach(function (u) { if (u.side !== 'party' || u.flies || !u.src || !u.src.equip) return; var id = [u.src.equip.ring, u.src.equip.ring2].filter(function (x) { var it = x && item(x); return !!(it && it.ring && it.ring.fly); })[0]; if (id) { u.flies = true; u.ringFly = id; } });
    return r;
  };

  // ------------------------------------------------------------------ PUT ON THE RING: a ring command while one is in the pack and the hero has no wings
  var cmds0 = Battle.prototype.commands;
  Battle.prototype.commands = function (u) {
    var out = cmds0.apply(this, arguments);
    if (u && u.side === 'party' && !u.flies && !u.floats && !u.familiar && !u.beast && !u.object) {
      var rg = FA.ringsIn(this)[0], T = u.turn || {}, fing = FA.finger(u);
      if (rg) {
        var it = item(rg.id);
        out.push({ id: 'puton', label: 'PUT ON ' + it.name.toUpperCase(), cost: 'F', icon: 'ring', item: rg.id, slot: fing || 'ring', ok: !T.freeObj && RU.canAct(u) && !!fing,
          why: !fing ? 'a ring on each hand already' : T.freeObj ? 'the free object interaction is spent this turn' : 'not now',
          note: 'free, as drawing a blade: a flying speed of ' + (u.speed || 30) + ' ft while you wear it -- with MOVE out, Shift+wheel or [ ] picks your height (' + rg.n + ' in the pack)' });
      }
    }
    return out;
  };
  var exec0 = Battle.prototype.exec;
  Battle.prototype.exec = function* (u, c) {
    if (c && c.do === 'puton') return yield* putOn(this, u, c);
    return yield* exec0.apply(this, arguments);
  };
  function* putOn(B, u, c) {
    var T = u.turn; if (!T || T.freeObj || u.flies) return;
    var rg = (B.inv || []).filter(function (x) { return x.n > 0 && x.id === (c.item || (FA.ringsIn(B)[0] || {}).id); })[0]; if (!rg) return;
    var it = item(rg.id); if (!it || !it.ring || !it.ring.fly) return;
    var fing = FA.finger(u); if (!fing) return;
    rg.n--; T.freeObj = true; u.flies = true; u.ringFly = rg.id;
    if (u.src && u.src.equip) { if (!u.equip0) u.equip0 = JSON.parse(JSON.stringify(u.src.equip)); u.src.equip[fing] = rg.id; } // (on a ring finger, as EQUIP shows it: the standard ring -- 10-13; equip0: the Pocket DM keeps it on, js/pocket.js PK.fightKept -- 11-10)
    D.sfx('buff'); if (FX && FX.ring) FX.ring(u, 'glow', 24);
    B.card(['{y}' + u.name + '{/} puts on the ' + it.name + '.  {g}(wings: a flying speed of ' + (u.speed || 30) + ' ft; with MOVE out, Shift+wheel or [ ] picks the height){/}'], 300);
    yield 20;
  }

  // ------------------------------------------------------------------ where to fly to strike: a square and a layer in the move from which reach covers one of hs
  //   the nearest four of hs; for each, 5 ft over its height (pref 0), 10 ft over (1), level with it (2); the cheapest by cost + 8 a preference. None this turn: the
  //   square at 5 ft over the nearest that comes closest to it. Returns { x, y, z } or null
  FA.spotFor = function (B, u, hs, rch) {
    var L = G.LAYER(), top = G.flyTop(u), budget = (u.turn && u.turn.move) || 0, best = null;
    var near = hs.slice().sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); }).slice(0, 4);
    function distAt(t, x, y, z) { var f0 = u.fz; u.fz = z > G.groundAt(u, x, y) ? z : null; try { return G.dist(u, t, x, y); } finally { u.fz = f0; } }
    near.forEach(function (t) {
      var tz = G.gzAt(t, t.x, t.y);
      [tz + L, tz + 2 * L, tz].forEach(function (z, pref) { // (the air first: on a flat floor the ground was 2 ft cheaper than the rise, and the roost's bats walked -- 10-08, the flight bench)
        if (z > top) return;
        var rm = G.flyReach(u, z, budget);
        Object.keys(rm).forEach(function (k) {
          var c = rm[k]; if (!c.stand) return;
          if (distAt(t, c.x, c.y, z) > rch) return;
          var score = c.cost + pref * 8;
          if (!best || score < best.score) best = { x: c.x, y: c.y, z: z, score: score };
        });
      });
    });
    if (best || !near.length) return best;
    var t0 = near[0], z0 = Math.min(top, G.gzAt(t0, t0.x, t0.y) + L), rm0 = G.flyReach(u, z0, budget), b0 = null;
    Object.keys(rm0).forEach(function (k) {
      var c = rm0[k]; if (!c.stand) return;
      var d = distAt(t0, c.x, c.y, z0);
      if (!b0 || d < b0.d || (d === b0.d && c.cost < b0.cost)) b0 = { x: c.x, y: c.y, z: z0, d: d, cost: c.cost };
    });
    return b0 && (b0.x !== u.x || b0.y !== u.y || b0.z !== G.gzAt(u, u.x, u.y)) ? b0 : null;
  };

  // ------------------------------------------------------------------ the foe with wings (ai.js turn, before the brute, in a fight whose fliers fly)
  FA.foeTurn = function* (B, u) {
    var T = u.turn, AI = D.ai;
    var hs = AI.heroes(B, u).filter(function (w) { return !w.object && G.standing(w); });
    // (the brute's own aims first, as ai.js brute has them: the one the darts found in the dark comes first (the darkness's grudge, the gimmick), and the cloaker hunts the vital
    // one (RULED 10-01c) -- it flies for that one. 10-21 night: with every flier flying, the sleep1001c bench found the cloaker biting the fighter beside it instead)
    var grH = u.grudge && B.units.filter(function (w) { return w.id === u.grudge && G.standing(w); })[0];
    if (grH) hs = [grH]; else if (u.kind === 'cloaker') { var vtH = hs.filter(function (w) { return w.vital; })[0]; if (vtH) hs = [vtH]; }
    var rch = AI.reachOf(u, hs);
    if (hs.length && T.move > 0 && G.winged(u) && !u.riding && !u.conds.grappled && !hs.some(function (w) { return G.dist(u, w) <= rch; })) {
      var spot = FA.spotFor(B, u, hs, rch);
      if (spot) { yield* B.flyMove(u, spot.x, spot.y, spot.z); if (u.dead || u.hp <= 0) return; }
    }
    T.move = 0; // (the brute's blows, its walk spent: a walk would take it down to the ground)
    yield* AI.brute(B, u);
  };

  // ------------------------------------------------------------------ the class AI: the ring on first; up to a foe aloft that nothing reaches from the ground
  if (D.tactics && D.tactics.FIRST) {
    D.tactics.FIRST.unshift(function* ringOn(B, u) {
      var c = B.commands(u).filter(function (x) { return x.id === 'puton' && x.ok; })[0];
      if (c) yield* B.exec(u, { do: 'puton', item: c.item });
    });
    D.tactics.FIRST.push(function* flyUp(B, u) {
      var T = u.turn;
      if (!u.flies || !G.winged(u) || !(T.move > 0) || (u.weapon && u.weapon.ranged) || u.conds.restrained || u.conds.grappled) return;
      var fs = D.tactics.foesOf ? D.tactics.foesOf(B, u) : [], rch = G.reachOf(u);
      if (!fs.length || fs.some(function (t) { return G.dist(u, t) <= rch; }) || !fs.some(G.aloft)) return;
      var spot = FA.spotFor(B, u, fs, rch);
      if (spot) yield* B.flyMove(u, spot.x, spot.y, spot.z);
    });
  }
})();
