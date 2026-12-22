/* DEEP16 — the show (10-02, Griz: "build a permanent 'test ground' with various lighting levels in it, and script a fight that should display all
   the animations twice ... Should probably include NPCs with different views (wizard with bat & snake, someone with dark vision)"): a creature's
   sheet in a real fight on the test ground (data/maps.js testground: bright, dim and dark; slate), every row of it played twice.

     deep16/?show=grick                two of it (&n=) against four who watch by different eyes, the class AI on both sides: a wizard with a bat
                                       (its blindsight: the sonar), a wizard with a snake (the tongue), a dwarf fighter (darkvision), a human rogue
                                       (by the room's lamp alone). &lvl= the watchers' level (3); &stone=brown|grey (the test ground is slate); several
                                       creatures: ?show=grick,xorn
                                       &ripple=body|mane: every shown creature ripples mirrors every 2.5 s (js/looks.js LK.ripple, 10-08)

   The director (the seat's calls, 10-02: a test, never a rule of the game) --
     * the creature goes first, so its Still and its Reveal play before anyone can wake it;
     * every blow at it or from it lands (js/battle.js attack: B.show), so a blow that follows a hit -- the grick's beak -- plays, and the flinch;
     * no one drops below 1 HP till the director says (the watchers stay up to watch; the creature lives till it has shown its rows), and the
       creature has three times its hit points, so it flinches a while before it is down to its last;
     * one that has not walked by the end of a turn is walked toward the watchers (a roper holds its ground): a step or two for its walk,
       three squares and more for its slither where it has one; one with a thrown blow of its own row it has not shown by the end of its
       second turn throws it at the nearest watcher (the stone giant's rock, 10-06); one no one has hit by the end of its second turn has a
       stone flung at it (its flinch);
     * once in the fight, at the end of its second turn, each is knocked flat: its prone frame, and getting up at its next turn;
     * one with a laugh row (the gnolls') or a rofl row (the hyenas'), at the end of its third turn, is told a joke: helpless with laughter a
       moment, its fit on its row;
   * one that rises at half its hit points (the Harbinger's ascend, 10-15) is brought there as its second turn starts, and stands upright
       after; one that drinks the light overfills on its second drink; one that Foretells steps clear of the watchers at the end of its
       second turn and raises its hand, and a watcher with a blade steps in at the start of its own turn and springs its Mirror Strike;
     * at the start of a turn, one that has shown every row it has (or any, from round 8) goes down: its death row.
   The tally counts what the engine plays, not what is drawn: a row set on the unit (a run of sets between two steps of the fight is the last
   one), a fall, a death, the Still from the start, and the two rows js/ui.js draws off a condition with no row set -- a sheet's own get-up
   as it stands from prone, its laugh (or its rofl) while it laughs (10-15: the gnoll's and the hyena's, never counted before), its upright idle
   while it stands risen (the Harbinger's, 10-15). The fight's last card reads it -- each row's count, and what played fewer than twice;
   B.showTally and B.showReport hold it. dev/bench16.py <creature> mode=show runs it headless: FAIL for a row under two. Recipe:
   deep16/blender-monsters.md, step 12. */
'use strict';
(function () {
  var D = window.D16;
  var SH = D.show = {};
  SH.ROUNDS = 8;    // by this round every one on show goes down, shown or not
  SH.HP = 3;        // its hit points, times
  var LOOPS = { idle: 1, walk: 1, slither: 1, roost: 1, braid: 1, run: 1, still: 1, fly: 1, sit: 1, rofl: 1, charge: 1 }; // (charge: the gorgon's gallop, a gait -- 12-19, bestiary-1219) // (a loop counts when it starts, not each time it is set again)

  // the rows a sheet has, and 'prone' where it has a prone frame (js/sprites.js S.PRONE, the LPC fall row)
  SH.rowsOf = function (sheet) {
    var sh = D.SHEETS && D.SHEETS[sheet]; if (!sh) return [];
    var r = Object.keys(sh.anims);
    if (D.spr.proneFrame(sheet) >= 0 && r.indexOf('prone') < 0) r.push('prone'); // (a `prone` row of its own counts as the fall: the tally's 'prone')
    return r;
  };
  function see(B, u, row, note) {
    var sk = (u.made0 && u.made0.sheet) || u.sheet, t = B.showTally[sk] = B.showTally[sk] || {}; // (a made thing that feeds in the show changes sheet mid-fight -- js/seep.js, 11-14: its rows are tallied under the sheet it was made on, the same rows on the same cell)
    t[row] = (t[row] || 0) + 1;
    (u.showSeen = u.showSeen || {})[row] = (u.showSeen[row] || 0) + 1;
    if (D.asking) D.asking.saw(B, u, sk, row); /* (THE MOMENT AND THE REPLAY, js/asking.js: each play kept -- who, which row, when) */
    // (a blow's flying row is that blow seen: the wyvern's airsting is its sting, played aloft -- js/battle.js, 11-15. Not wanted on its own; the parade flies it, js/parade.js ALOFT)
    var gr = /^air./.test(row) && D.spr.anim(u.sheet, row.slice(3)) ? row.slice(3) : null;
    if (gr) { t[gr] = (t[gr] || 0) + 1; u.showSeen[gr] = (u.showSeen[gr] || 0) + 1; }
    // the count over its head as the row plays (11-21, the shows-notes seat: the show plays every row twice on purpose -- two of the creature, and the director's
    // own blow where one has shown fewer than two -- and on screen that read as a row playing twice by mistake; Griz at the doors: "rows look good but play
    // multiple times"). A loop (idle, walk) and the Still from the start are not counted aloud
    var asked = !!B.showCast && B.showCast.ask.indexOf(row) >= 0; // (THE CAST, below: a row a card asks about)
    if (!LOOPS[row] && D.fx && D.fx.float && D.PAL && (!u.cast || asked)) D.fx.float(row + ' ' + t[row] + (t[row] <= 2 ? ' of 2' : ''), u, D.PAL.ramps.bone[3]);
    // THE CAST's caption: the asked row named as it plays, and who -- "KEEPBACK -- the Dragger" -- so the moment the card's question is about is marked
    // (its first two on the sheet, the two the show counts: with every pike thrust captioned, a fight held up to 25 -- the seat, 12-04)
    if (asked && B.card && t[row] <= 2) B.card(['{c}THE SHOW{/}: {y}' + (CAST_WORD[row] && !u.showFree && D.spr.anim(u.sheet, 'deathcollapse') ? CAST_WORD[row] : row.toUpperCase() + (row === 'hurt' && u.showFree ? ' (knocked flat)' : '')) + (note ? ', ' + note : '') + '{/} -- ' + whoOf(u) + '  {g}(' + t[row] + (t[row] <= 2 ? ' of 2' : '') + ' on its sheet){/}'], 220);
  }
  var CAST_WORD = { hurt: 'HURT (the knockdown: down, and up again)' }; // (on a sheet with a death of its own, its Fall is only the knockdown: the skeleton's, 11-26)
  function whoOf(u) { var lk = u.kind && D.FOES[u.kind] && D.FOES[u.kind].looks, m = lk && /_([a-z]+)_p\d+$/.exec(u.sheet || ''); return 'the ' + (m ? m[1] + ' ' : '') + u.name; } // (one block in two drawn looks: "the helmed Skeleton", "the bare Skeleton")
  // every set of u.anim bumps a count; the step after reads what it was left at
  function watch(u) {
    var cur = u.anim;
    u.showSeq = 0;
    Object.defineProperty(u, 'anim', { configurable: true, enumerable: true, get: function () { return cur; }, set: function (v) { cur = v; u.showSeq++; } });
  }
  function poll(B) {
    B.units.forEach(function (u) {
      if (!u.show && !u.cast) return;
      var s = u.showState = u.showState || { seq: 0, anim: u.anim, down: false, prone: false }, down = u.hp <= 0 || !!u.dead;
      var shownA = !down && D.ui && D.ui.aloftRow ? D.ui.aloftRow(u, u.anim) : u.anim; // (the row the draw shows: aloft, its fly row in place of idle and walk -- js/ui.js, 10-28)
      if (!down && (u.showSeq !== s.seq || shownA !== s.anim)) {
        s.seq = u.showSeq;
        if (shownA && D.spr.anim(u.sheet, shownA) && (!LOOPS[shownA] || shownA !== s.anim)) see(B, u, shownA);
        s.anim = shownA;
      }
      var dc = !!u.dead && !!D.spr.anim(u.sheet, 'deathcollapse'); // (a death of its own: the skeleton's DEATH COLLAPSE, js/ui.js -- 11-26, ART-170)
      var lyingC = dc && (s.prone || !!u.conds.prone); // (destroyed where it lies: js/ui.js holds the pile at once)
      if (down && !s.down && dc && B.showCast) { var ccP = B.showCast.collapse[u.sheet] = B.showCast.collapse[u.sheet] || { standing: 0, lying: 0 }; ccP[lyingC ? 'lying' : 'standing']++; }
      if (down && !s.down && (dc || D.spr.anim(u.sheet, 'hurt'))) see(B, u, dc ? 'deathcollapse' : 'hurt', dc && B.showCast ? (lyingC ? 'destroyed lying' : 'destroyed standing') : null);
      s.down = down;
      var pr = !!u.conds.prone && !down;
      if (pr && !s.prone && D.spr.proneFrame(u.sheet) >= 0) { see(B, u, 'prone'); if (D.spr.proneRow(u.sheet) === 'hurt' && D.spr.anim(u.sheet, 'deathcollapse')) see(B, u, 'hurt'); } // (where its death is its own row, its Fall plays only as it is knocked down)
      if (!pr && s.prone && !down && D.spr.anim(u.sheet, 'getup')) see(B, u, 'getup'); // (up again: js/ui.js plays its own get-up off the prone clock)
      s.prone = pr;
      var lrow = D.spr.anim(u.sheet, 'rofl') ? 'rofl' : D.spr.anim(u.sheet, 'laugh') ? 'laugh' : null; // (js/ui.js plays a rofl row first, then a laugh row)
      var lg = !down && !!u.conds.laughing && !!lrow; // (js/ui.js plays its fit while it laughs, beat by beat: grimoire.js M.LAUGH; a hyena rolls on its rofl)
      if (lg && !s.laugh) see(B, u, lrow);
      s.laugh = lg;
      var cl = !down && !!u.riding && u.perch === 'over' && !!D.spr.anim(u.sheet, 'clamp'); // (on a head: js/ui.js plays its Clamp row there, the darkmantle's -- 10-08)
      if (cl && !s.clamp) see(B, u, 'clamp');
      s.clamp = cl;
      var smw = !down && !!D.constructs && D.constructs.smothering(u) && !!D.spr.anim(u.sheet, 'smotherhold'); // (wrapped round one: js/ui.js plays its Hold, and its Release as it lets go -- the rug's, js/constructs.js, 11-26)
      if (smw && !s.smw) see(B, u, 'smotherhold');
      if (!smw && s.smw && !down && D.spr.anim(u.sheet, 'smotherrelease')) see(B, u, 'smotherrelease');
      s.smw = smw;
      var up = !down && !!u.upright && u.anim === 'idle' && !!D.spr.anim(u.sheet, 'uprightidle'); // (risen, js/ui.js draws his idle as his upright idle: the Harbinger's -- 10-15)
      if (up && !s.up) see(B, u, 'uprightidle');
      s.up = up;
    });
  }
  // a sheet's `attack` row is only the fallback for a blow with no row of its own: where every one of the creature's attacks has its own (the
  // xorn's claw, claw2, claw3, bite -- js/battle.js attack picks the attack's name), it never plays. Not wanted twice; the report says so
  SH.fallback = function (sheet, kind) {
    var d = kind && D.FOES[kind], sh = D.SHEETS && D.SHEETS[sheet];
    if (!d || !sh || !sh.anims.attack) return false;
    var ks = Object.keys(d.attacks || {});
    return ks.length > 0 && ks.every(function (k) { var a = d.attacks[k]; return a.spell || sh.anims[String(a.name || k).toLowerCase().replace(/[^a-z]/g, '')]; });
  };
  // (a climb row is not wanted here: the test ground is flat, nothing to climb -- it plays on a face or a rope, js/ui.js; the troll's and the stone giant's, 10-04.
  // Nor a wall cling, a Spider Climb creature's `cling` (12-08, art-wanted 118 to 120): the wall face's, drawn in one view.
  // A hide row is: the goblin's Hide is built since 10-07 -- the AI's own after its turn, and the director's beat below where it has not shown it twice)
  // (nor a cutscene's row: GreyFang's `headless` plays only in his end, js/trophy.js -- 10-14)
  // (nor a row that is another's drawing under a second name, its sheet's `same`: the Harbinger's `kneel` is his `cast`, the row the engine plays for his Kneel -- 10-15)
  // (nor a row the grid never plays: the matriarch's `cackle`, the Snoot mode's own -- 10-15)
  // (nor a blow's row that only another kind on the sheet strikes with: the Gray Keeping's sheet carries the gnoll's longbow since 11-10, and its glory-seeker
  // has none -- a row named for an attack, battle.js's way, that this creature's block lacks and another block on the same sheet has)
  SH.othersBlows = function (sheet, kind) {
    var mine = kind && D.FOES[kind], rowOf = function (a, k) { return String(a.name || k).toLowerCase().replace(/[^a-z]/g, ''); }, own = {}, out = {};
    if (!mine) return out;
    Object.keys(mine.attacks || {}).forEach(function (k) { var a = mine.attacks[k]; own[rowOf(a, k)] = 1; if (a.kind) own[a.kind] = 1; });
    Object.keys(D.FOES).forEach(function (fk) { var d = D.FOES[fk]; if (fk === kind || !d || d.sheet !== sheet) return; Object.keys(d.attacks || {}).forEach(function (k) { var r = rowOf(d.attacks[k], k); if (!own[r]) out[r] = 1; }); });
    return out;
  };
  // (nor a shapechanger's shift on a kind that does not shift: the werewolf's `shift` is the priest's, data/foes.js werewolfpriest -- the road's hybrid never
  // plays it; nor the werewolf's `towolf`, which no fight plays yet -- the wolf form is not on the grid; the row gallery, ?gallery&shelf=creatures&rows=werewolf,
  // plays both: 11-14, the hyena-stirge seat; nor the Shove's `shove` and the Long Guard feat's `keepback`, which a show's blows never bring about -- the Line
  // Guard's guard_p2, ART-WANTED-86, 11-19, the cutter-guard seat: the gallery, ?rows=guard_p2, plays both; nor Soldiering's `pikerank` and `push`, which play only through and in a set shield wall -- the pike trooper's and Halldor's and Hedda's sheets, 11-20: the gallery's wall, ?gallery&shelf=features&feature=soldiering_wall, plays both; nor a `sit` row on one that never yields -- a fight plays it only on a yielder at half, js/battle.js, and Talmok's show door ended every run "sit 0" in red, 11-21, the shows-notes seat)
  // (nor Willem's `traces`, the wagon night's harness alone, played while u.traces holds there -- js/ai.js traces, js/ui.js; nor Torvald's `sitdown`, which no fight plays
  // yet -- a yielder sits on its `sit` row, js/battle.js Battle.sitYielded, and the sit-down waits for a hook of its own, the story build lane's 11-21: the gallery,
  // ?rows=willemglass_p2 and ?rows=torvald_p2, plays both -- 11-25, the seat module-1125, on the desk's "fix them")
  // (nor a foe block's `showSkip` rows -- the vampire's forms, charm, call and burn, 12-09: its sheet has them, no rule of the grid plays them yet)
  // (nor the shield guardian's `shield`, `bound` and `storedcast`, which nothing plays yet -- its amulet waits for a grid seat, RULED 11-26, Griz: "cutter can leave it a
  // brute, the rest is grid seat stuff if all the animations are wired"; the cutter seat cutter-1126-constructs. The gallery, ?rows=shieldguardian, plays all three)
  // (nor cling, the Spider Climb sheets' row on a cliff face, which a show's floor never brings about -- art 118, 12-08, the cutter seat cut118-1208; mode=cling1208 stages it)
  var WEARERS = { shield: 1, bound: 1, storedcast: 1 };
  SH.wanted = function (sheet, kind) { var fb = SH.fallback(sheet, kind), an = (D.SHEETS[sheet] || {}).anims || {}, ob = SH.othersBlows(sheet, kind), shf = kind && D.FOES[kind] && D.FOES[kind].shift, gd = kind && D.FOES[kind] && D.FOES[kind].guardian, sk = kind && D.FOES[kind] && D.FOES[kind].showSkip; return SH.rowsOf(sheet).filter(function (r) { return !(gd && WEARERS[r]) && !(sk && sk.indexOf(r) >= 0) && !(fb && r === 'attack') && r !== 'climb' && r !== 'cling' && r !== 'clingbite' && r !== 'headless' && r !== 'cackle' && r !== 'towolf' && r !== 'shove' && r !== 'keepback' && r !== 'pikerank' && r !== 'push' && r !== 'traces' && r !== 'sitdown' && !(r === 'shift' && !shf) && !(r === 'sit' && !(kind && D.FOES[kind] && D.FOES[kind].yields)) && !(an[r] && (an[r].same || an[r].held)) && !ob[r] && !(/^air./.test(r) && an[r.slice(3)]); }); }; // (held: a row cut and not played yet -- the lamia's human walk and cast, 10-28)
  // has it shown every row it has (but its death)?
  // every row it has shown -- on its SHEET's tally, twice, as the report counts (2026-12-02, the gate-health seat: till then each one went down once it had shown
  // each row once itself, the two of a kind making the two; one of the pair stuck behind the crowd all fight, and the other went down with the sheet at one -- seed
  // 17's owlbear and mound. Now the one still up stays till the sheet has them twice, or round 8). With no tally (no show), its own rows once, as before
  function shown(u, B) {
    var t = B && B.showTally && B.showTally[(u.made0 && u.made0.sheet) || u.sheet];
    return SH.wanted(u.sheet, u.kind).concat(SH.ownWant(B, u.sheet, u.kind)).every(function (r) { return r === 'hurt' || r === 'deathcollapse' || (t ? (t[r] || 0) >= 2 : (u.showSeen || {})[r]); }); // (and a show's own &want=: THE CAST below)
  }
  // a show with no &side= (THE CAST below, 12-04): its &want= rows are the SHOWN's -- each one its sheet has and the director's list passes by (the pike trooper's `pikerank`),
  // held to it and staged at its turn's end as the cast stages a side's
  SH.ownWant = function (B, sheet, kind) {
    var C = B && B.showCast; if (!C || !C.own || !C.want.length) return [];
    var w = SH.wanted(sheet, kind); return C.want.filter(function (r) { return w.indexOf(r) < 0 && !!D.spr.anim(sheet, r); });
  };

  // ------------------------------------------------------------------ the director: the creature's turns (js/battle.js run hands them here; D.ai.turn
  // itself is left as it is -- dev/bench16.js reads its source for a rule)
  var turn0 = function (B, u) { return D.ai.turn(B, u); };
  // the watchers within `reach` of it, nearest first -- with none, it comes up into reach first, by the shortest way (one that keeps its distance: a caster)
  function* inReach(B, u, reach, pick) { // (pick: only the watchers it passes -- the lamia's touch, at one not cursed yet, 10-27)
    var watch = B.units.filter(function (w) { return w.side === 'party' && D.grid.standing(w) && !w.familiar && (!pick || pick(w)); });
    var near = function () { return watch.filter(function (w) { return D.grid.dist(u, w) <= reach; }).sort(function (a, b) { return D.grid.dist(u, a) - D.grid.dist(u, b); }); };
    if (!near().length && u.speed > 0 && !u.conds.restrained) {
      var rm = D.grid.reach(u, u.speed), best = null, blen = Infinity;
      Object.keys(rm).forEach(function (k) {
        var c = rm[k]; if (!c.stand || !c.prev) return;
        if (!watch.some(function (w) { return Math.max(Math.abs(w.x - c.x), Math.abs(w.y - c.y)) * 5 <= reach; })) return;
        var len = D.grid.path(rm, c.x, c.y).length; if (len < blen) { blen = len; best = c; }
      });
      if (best) { yield* B.moveAlong(u, D.grid.path(rm, best.x, best.y), { noOA: true }); u.anim = 'idle'; }
    }
    return near();
  }
  // none in reach and no square in its move that reaches one (a crowded field -- the line-up's two of every kind round the four, and since the AI's cope round a lone hero
  // (js/ai.js, 11-25) a creature with no room beside him waits with its blow readied): the nearest watcher brought up beside it, the director's step -- the square in the blow's
  // reach nearest where that watcher stood (11-25, the seat engulf-1125-show: the green hag's claw shown once on the desk's batch, the show's catch-all blow never coming)
  function bringUp(B, u, reach, pick) {
    var watch = B.units.filter(function (w) { return w.side === 'party' && D.grid.standing(w) && !w.familiar && (!pick || pick(w)) && !(w.conds && (w.conds.restrained || w.conds.grappled || w.conds.engulfed)) && !w.riding; })
      .sort(function (a, b) { return D.grid.dist(u, a) - D.grid.dist(u, b); });
    for (var i = 0; i < watch.length; i++) {
      var w = watch[i], s = u.size || 1, r = Math.ceil(reach / 5), best = null, bd = Infinity;
      for (var y = u.y - r; y < u.y + s + r; y++) for (var x = u.x - r; x < u.x + s + r; x++) {
        if (!D.grid.canStand(w, x, y) || D.grid.dist(u, w, null, null, x, y) > reach) continue;
        var d = Math.hypot(x - w.x, y - w.y); if (d < bd) { bd = d; best = [x, y]; }
      }
      if (!best) continue;
      w.tween = { fx: w.x, fy: w.y, fz: D.grid.gzAt(w, w.x, w.y), t: 0, dur: B.pace ? B.pace(12, true) : 12, mode: 'walk' }; w.x = best[0]; w.y = best[1];
      B.card(['{c}THE SHOW{/}: no room to get at anyone -- ' + w.name + ' steps up beside the ' + u.name + '.'], 160);
      return w;
    }
    return null;
  }
  // u out of every foe's `reach` by the shortest way: a square with no foe within it, familiars too -- the test js/traits.js foretellUp asks
  // (10-15: the Harbinger's Foretell)
  function* clearOf(B, u, reach) {
    var near = function (x, y) { return D.grid.foesNear(u, x, y, reach).length > 0; };
    if (!near(u.x, u.y) || !(u.speed > 0) || u.conds.restrained || u.conds.grappled) return;
    var rm = D.grid.reach(u, u.speed), best = null, blen = Infinity;
    Object.keys(rm).forEach(function (k) {
      var c = rm[k]; if (!c.stand || !c.prev || near(c.x, c.y)) return;
      var len = D.grid.path(rm, c.x, c.y).length; if (len < blen) { blen = len; best = c; }
    });
    if (!best) return;
    yield* B.moveAlong(u, D.grid.path(rm, best.x, best.y), { noOA: true, noGive: true }); u.anim = 'idle';
  }
  // m up within `reach` of t by the shortest way (the director's step: no opening, no Give Ground)
  function* closeTo(B, m, t, reach) {
    if (D.grid.dist(m, t) <= reach || !(m.speed > 0) || m.conds.restrained || m.conds.grappled) return;
    var rm = D.grid.reach(m, m.speed), best = null, blen = Infinity;
    Object.keys(rm).forEach(function (k) {
      var c = rm[k]; if (!c.stand || !c.prev || D.grid.dist(m, t, c.x, c.y) > reach) return;
      var len = D.grid.path(rm, c.x, c.y).length; if (len < blen) { blen = len; best = c; }
    });
    if (!best) return;
    if (!m.turn) m.turn = { move: 0, action: 0, bonus: 0 };
    yield* B.moveAlong(m, D.grid.path(rm, best.x, best.y), { noOA: true, noGive: true }); m.anim = 'idle';
  }
  // ONE STREAM A CREATURE (2026-12-02, the gate-health seat -- the eyes lane's 34, the lean he approved: "a fix to the director's design (a beat per row, or a
  // stream per creature), not a patch per seed"). Till now every one on the test ground rolled from the fight's one D.seed, so a roll more or less in the grick's
  // turn moved whose blow came up for the troll five creatures later: seeds 4 and 5 left the troll's claws, the wyvern's rake and the mirror worg's walk short
  // (11-25), and any seat's change to any creature could do it again. Now each unit on the floor -- every creature on show and every watcher -- rolls from a
  // stream of its own, seeded off the fight's seed and its own key (its kind and which of that kind it is, so adding a creature to the line-up moves no other's
  // dice), switched in around every step of its turn and back out after, so what one rolls never moves what another rolls. Between turns (a familiar's, a
  // legendary's, the round's own) the fight's stream goes on as before.
  function keyOf(B, u) {
    if (u.showKey) return u.showKey;
    var same = B.units.filter(function (w) { return w.side === u.side && (w.kind || w.id) === (u.kind || u.id); });
    return (u.showKey = u.side + ':' + (u.kind || u.id) + '#' + Math.max(0, same.indexOf(u)));
  }
  function streamOf(B, u) {
    if (u.showStream != null) return u.showStream;
    var s = keyOf(B, u), h = (B.showSeed0 | 0) ^ 0x2545f491; // (the mix js/battle.js Battle.lookOf reads a look by)
    for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
    h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b); h ^= h >>> 16;
    return (u.showStream = h | 0);
  }
  function* onStream(B, u, gen) {
    var v, r, g0;
    while (true) {
      g0 = D.seed; D.seed = streamOf(B, u);
      try { r = gen.next(v); } finally { u.showStream = D.seed; D.seed = g0; }
      if (r.done) return r.value;
      v = yield r.value;
    }
  }
  SH.onStream = onStream;
  SH.turn = function* (B, u) { return yield* onStream(B, u, turnOnShow(B, u)); };
  function* turnOnShow(B, u) {
    if (u.hp > 0 && !u.dead && ((shown(u, B) && castDone(B) && !u.conds.prone) || B.round >= SH.ROUNDS)) { // (one knocked flat gets up first: the prone row played back) (castDone: THE CAST's asked rows first, below)
      u.showFree = true; B.focus(u);
      // THE CAST: a sheet with a death of its own (the skeleton's DEATH COLLAPSE) shows it both ways -- the first of a sheet destroyed standing, the next knocked flat and
      // destroyed where it lies (js/ui.js: the pile at once), turn about
      var ccD = B.showCast && D.spr.anim(u.sheet, 'deathcollapse') ? (B.showCast.collapse[u.sheet] = B.showCast.collapse[u.sheet] || { standing: 0, lying: 0 }) : null;
      if (ccD) {
        var lieD = ccD.standing > ccD.lying && !u.conds.prone && !u.noProne && D.spr.proneFrame(u.sheet) >= 0;
        B.card(['{c}THE SHOW{/}: ' + whoOf(u) + (shown(u, B) ? ' has shown every row it has twice.' : ' is out of time (round ' + SH.ROUNDS + ').') + (u.conds.prone ? ' Destroyed where it lies.' : lieD ? ' Knocked flat, and destroyed where it lies.' : ' Destroyed standing.')], 260);
        if (lieD) { u.conds.prone = true; yield 70; }
        yield 30; B.hurt(u, u.hp, 'force'); yield 90; return;
      }
      B.card(['{c}THE SHOW{/}: the ' + u.name + (shown(u, B) ? ' has shown every row it has twice.' : ' is out of time (round ' + SH.ROUNDS + ').') + ' Down it goes.'], 260);
      yield 30; B.hurt(u, u.hp, 'force'); yield 60; return;
    }
    // one that rises at half its hit points (the Harbinger: js/traits.js rise) and has not shown its rise by its second turn: cut to the mark,
    // as the &rise door does (js/main.js D.RISE_NOW), so it rises as this turn starts -- its ascend, then its upright idle between blows
    if (u.rise && !u.risen && D.spr.anim(u.sheet, 'ascend') && !(u.showSeen || {}).ascend && (u.showTurns || 0) >= 1 && u.hp > 1) {
      B.card(['{c}THE SHOW{/}: the ' + u.name + ' is brought to half its hit points, to see it rise.'], 220);
      u.hp = Math.min(u.hp, Math.floor(u.maxhp * (u.rise.at || 0.5))); yield 30;
    }
    // and its Drink Light (js/traits.js): once it has drunk one, the next it drinks is too much, to see it overfill
    if (u.drinkLight && D.spr.anim(u.sheet, 'overfill') && (u.showSeen || {}).drain && !(u.showSeen || {}).overfill) u.showOverfill = true;
    // and one with a breath that burrows (the ankheg's Acid Spray, 10-22): the breath waits till it has dug and come up -- a spray from afar on its
    // first turn, then walked in by the director, and it never digs (set aside for the turn, so its recharge is not rolled either: D.ai.turn starts the turn)
    var brWait = u.breath && u.burrow && D.spr.anim(u.sheet, 'burrow') && !((u.showSeen || {}).burrow && (u.showSeen || {}).reveal) ? u.breath : null;
    if (brWait) u.breath = null;
    try { yield* turn0(B, u); } finally { if (brWait) u.breath = brWait; }
    if (u.hp <= 0 || u.dead) return;
    var seen = u.showSeen || {}, RU = D.rules;
    u.showTurns = (u.showTurns || 0) + 1;
    // one that Foretells (the Harbinger: js/traits.js foretellUp, its own at a turn's end with no one in its reach) and has not by the end of
    // its second turn: it steps clear of every watcher's reach and raises its hand -- the first to step in springs its Mirror Strike, on their turn
    if (u.foretell && D.spr.anim(u.sheet, 'foretell') && !seen.foretell && u.showTurns >= 2 && !u.ready && u.reaction > 0 && RU.canAct(u) && !u.conds.prone && D.traits.foretellUp) {
      yield* clearOf(B, u, D.grid.reachOf(u));
      if (!D.grid.foesNear(u, u.x, u.y, D.grid.reachOf(u)).length) {
        B.card(['{c}THE SHOW{/}: the ' + u.name + ' steps clear, to see it Foretell.'], 200);
        yield* D.traits.foretellUp(B, u);
      }
    }
    // one that has not walked by the end of its turn (a roper holds its ground and reels): a few squares toward the watchers, to see its walk --
    // a step or two for its `walk`, three squares or more for its `slither` where it has one (js/battle.js moveAlong picks the gait by the length)
    // (a flier aloft walks on its fly row since 10-28, js/ui.js: one whose walk has shown fewer than twice lands for the step -- the show's, never a rule)
    var landFly = D.ui && D.ui.aloftRow && D.ui.aloftRow(u, 'walk') === 'fly' && (seen.walk || 0) < 2;
    // (and a `run` row of its own: four squares and more at a run, through the engine's own move -- js/battle.js moveAlong's `gait`. A charger's run plays off its charge (js/ui.js),
    // Amara's and Willem's only in the road's chase (js/chase.js), so their shows saw none: 11-25, the seat module-1125, RULED -- the desk's "fix them", Griz's "good on the leans")
    // (and a gait its sheet has shown fewer than twice, though this one walked it once: its fellow held fast all fight -- seed 11's roper, 12-02, the gate-health seat, with shown() above)
    var tallyG = (B.showTally || {})[(u.made0 && u.made0.sheet) || u.sheet] || {};
    // (and a charger's gallop, charge.gait -- js/battle.js Battle.chargeGait plays it on a run-in to a foe in reach; here, four squares and more toward the watchers, the show's: the gorgon, 12-19, the bestiary seat bestiary-1219)
    var chG = u.charge && u.charge.gait;
    var gaits = [['walk', 1, 2], ['slither', 3, 6], ['run', 4, 6]].concat(chG ? [[chG, 4, 6]] : []).filter(function (g) { return (!seen[g[0]] || (tallyG[g[0]] || 0) < 2 && (seen[g[0]] || 0) < 2 && u.showTurns >= 2 || (landFly && g[0] === 'walk')) && D.spr.anim(u.sheet, g[0]) && (g[0] === 'walk' || D.spr.anim(u.sheet, 'walk')); });
    // THE RUG OF SMOTHERING (11-26, js/constructs.js): one wrapped round a watcher since its last turn -- the held one's turn has seen the 2d6 + 3 -- lets go: the held one breaks
    // free (the show's, never a rule), to see its Release; a rug that never walked walks after
    var smH = D.constructs && D.constructs.heldBy(u);
    if (smH && smH.conds.restrained && smH.conds.restrained.smother && smH.conds.restrained.smother.turns >= 1 && ((u.showSeen || {}).smotherrelease || 0) < 2) {
      B.card(['{c}THE SHOW{/}: ' + smH.name + ' breaks free of the ' + u.name + ', to see it let go.'], 200);
      B.release(u, smH); if (smH.conds.blinded && smH.conds.blinded.by === u.id) delete smH.conds.blinded; yield 30;
    }
    if (gaits.length && u.speed > 0 && RU.canAct(u) && !u.conds.restrained && !u.conds.prone && !(D.constructs && D.constructs.smothering(u))) { // (holding someone too: a roper's tendrils reach 50 ft) (not a rug wrapped round one: it would let go)
      var g = gaits[0], them = B.units.filter(function (w) { return w.side === 'party' && D.grid.standing(w) && !w.familiar; });
      if (landFly && g[0] === 'walk') u.fz = null;
      var rm = D.grid.reach(u, Math.min(g[2] * 5 + 10, u.speed)), best = null, bd = Infinity;
      Object.keys(rm).forEach(function (k) {
        var c = rm[k]; if (!c.stand || !c.prev) return;
        var len = D.grid.path(rm, c.x, c.y).length; if (len < g[1] || len > g[2]) return;
        var d = Math.min.apply(null, them.map(function (w) { return Math.max(Math.abs(w.x - c.x), Math.abs(w.y - c.y)); }).concat([99]));
        if (d >= 1 && d < bd) { bd = d; best = c; }
      });
      if (best) {
        B.card(['{c}THE SHOW{/}: the ' + u.name + ' has not shown its ' + g[0] + ' yet. ' + (g[0] === 'walk' ? 'A step or two' : g[0] === 'run' ? 'Four squares and more at a run' : g[0] === chG ? 'Four squares and more at a gallop' : 'Three squares and more') + ', to see it.'], 200);
        yield* B.moveAlong(u, D.grid.path(rm, best.x, best.y), { noOA: true, gait: g[0] === 'run' || g[0] === chG ? g[0] : null });
        u.anim = 'idle';
      }
    }
    // one with Invisible Passage at will and a `vanish` row of its own (the green hag, 11-15) that has not faded twice by the end of its second turn: it
    // fades again, its Vanish -- the AI fades only with no one in its reach (js/ai.js), and in the gate's whole line-up that came once
    if (u.invis && u.invis.atWill && D.spr.anim(u.sheet, 'vanish') && (seen.vanish || 0) < 2 && u.showTurns >= 2 && RU.canAct(u) && !u.conds.prone) {
      B.card(['{c}THE SHOW{/}: the ' + u.name + ' fades out of sight again (its Invisible Passage), to see it twice.'], 200);
      u.conds.invisible = { ends: true }; delete u.conds.hidden; u.anim = 'vanish'; u.animT = B.t; yield D.spr.duration(u.sheet, 'vanish') + 4; u.anim = 'idle';
    }
    // one with a thrown or shot blow of its own row it has not shown by the end of its second turn (the stone giant's rock: the AI throws only
    // with no one in its reach, and on the test ground a giant's 15 ft always has someone -- 10-06): one throw at the nearest watcher it sees,
    // through the engine's own attack
    var rk = Object.keys(u.attacks || {}).filter(function (k) { var a = u.attacks[k], r = String(a.name || k).toLowerCase().replace(/[^a-z]/g, ''); return a.ranged && a.range && !(u.showSeen || {})[r] && D.spr.anim(u.sheet, r); })[0];
    if (rk && u.showTurns >= 2 && RU.canAct(u) && !u.conds.prone) {
      var ra = u.attacks[rk], tw = B.units.filter(function (w) { return w.side === 'party' && D.grid.standing(w) && !w.familiar && D.grid.dist(u, w) <= ra.range[1] && D.magic.sees(B, u, w); }).sort(function (a, b) { return D.grid.dist(u, a) - D.grid.dist(u, b); })[0];
      if (tw) {
        B.card(['{c}THE SHOW{/}: the ' + u.name + ' has not shown its ' + String(ra.name || rk).toLowerCase() + ' yet. One at ' + tw.name + ', to see it.'], 200);
        yield* B.attack(u, tw, ra); u.anim = 'idle';
      }
    }
    // THE DRAGGER'S NET AND HOOK (11-25, the seat module-1125 -- RULED, Griz: "good on the leans", on his "27 - we're building a module with those guys in it?": the rows were
    // held till a show threw a net): one with a net (data/foes.js `net`, js/features.js F.netOf) still in hand and its `net` row shown fewer than twice by the end of its second
    // turn throws it at the nearest watcher it can net (up within its 15 ft first); one with the hooked pike, its `hook` at one standing within the pike's 10 ft -- through the
    // engine's own throw and hook (F.throwNet, F.hook), the action lent for the beat, the dice as they fall: a net thrown once each, so two of the creature show it twice
    var FT = D.features; // (the hook first, from the end of its FIRST turn: a net that lands may bring the hook's hold, and a dragger holding makes no attack -- js/features.js THE HOOK'S HOLD, 11-26; till then a hook or a net brought the hand's hold and the pike was dropped)
    if (FT && FT.hook && u.attacks && u.attacks.pike && D.spr.anim(u.sheet, 'hook') && ((u.showSeen || {}).hook || 0) < 2 && u.showTurns >= 1 && RU.canAct(u) && !u.conds.prone && u.hp > 0 && !u.riding) {
      var hw = (yield* inReach(B, u, u.attacks.pike.reach || 10, function (w) { return !w.conds.prone && !w.noProne && !RU.immuneTo(w, 'prone'); }))[0];
      if (hw) {
        B.card(['{c}THE SHOW{/}: the ' + u.name + ' has not shown its hook yet. At ' + hw.name + ', to see it.'], 200);
        if (u.turn) u.turn.action = 1; yield* FT.hook(B, u, hw); u.anim = 'idle'; u.animT = B.t;
      }
    }
    if (FT && FT.netOf && FT.netOf(u) && !u.netGone && D.spr.anim(u.sheet, 'net') && ((u.showSeen || {}).net || 0) < 2 && u.showTurns >= 2 && RU.canAct(u) && !u.conds.prone && u.hp > 0 && !u.riding) {
      var nw = (yield* inReach(B, u, (FT.netOf(u).range || [5, 15])[1], function (w) { return FT.netCan(u, w); }))[0];
      if (nw) {
        B.card(['{c}THE SHOW{/}: the ' + u.name + ' has not thrown its net yet. At ' + nw.name + ', to see it.'], 200);
        if (u.turn) u.turn.action = 1; yield* FT.throwNet(B, u, nw); u.anim = 'idle'; u.animT = B.t;
      }
    }
    // one with a breath row of its own it has not shown twice, from the end of its second turn (the winter wolf's Cold Breath, 10-22: the AI breathes when it catches
    // two, or one with nobody in its reach, and walked in among the watchers it seldom has either; spent, it comes back on a 5 or 6): the breath back, and at the
    // watchers through the rule's own M.breathe, aimed as the AI aims it
    if (u.breath && D.spr.anim(u.sheet, 'breath') && ((u.showSeen || {}).breath || 0) < 2 && u.showTurns >= 2 && RU.canAct(u) && !u.conds.prone && !D.magic.breathHeld(u)) {
      var aimB = D.magic.breathAim(B, u);
      if (aimB) {
        B.card(['{c}THE SHOW{/}: the ' + u.name + ' has not shown its ' + String(u.breath.name || 'breath').toLowerCase() + (seen.breath ? ' twice' : '') + ' yet. Its breath back, to see it.'], 200);
        u.breathSpent = false; yield* D.magic.breathe(B, u, aimB); u.anim = 'idle';
      }
    }
    // one with a Ring it has not shown twice, from the end of its second turn (the knellback's, 11-10 -- ours, a ChatGPT invention: the AI rings when two of its foes
    // stand within 10 ft, or one when it is down to half, and a show seldom brings either): its Ring back, and sounded through the rule's own MR.ring at whoever is near
    // -- and the resonance (11-11, Griz: "i think i want resonance where it hitting other knellbacks makes it worse for non-knellbacks"; js/monsterrules.js MR.ringReach): at
    // its second Ring, when no kin stands within 10 ft yet, the nearest other knellback up is walked in first (the show's, never a rule) -- to a square within 10 ft of
    // it, one that also brings in a watcher the Ring alone would miss where it can -- so its shell rings back and the watchers save at the higher DC, the Ring carried
    if (u.knell && D.monsterRules && D.spr.anim(u.sheet, 'ring') && ((u.showSeen || {}).ring || 0) < 2 && u.showTurns >= 2 && RU.canAct(u) && !u.conds.prone) {
      var MRs = D.monsterRules, rr = MRs.ringReach;
      if ((u.showSeen || {}).ring && !B.showRes && rr && !rr(B, u).res.length) {
        var kin = B.units.filter(function (w) { return w !== u && w.knell && !w.dead && w.hp > 0 && RU.canAct(w) && !w.conds.prone && w.speed > 0; }).sort(function (a, b) { return D.grid.dist(u, a) - D.grid.dist(u, b); })[0];
        if (kin) {
          var rk2 = (u.knell.r || 10), wat = B.units.filter(function (w) { return w.side === 'party' && D.grid.standing(w) && !w.familiar; }), rmk = D.grid.reach(kin, 60), bk = null, bs = -1;
          Object.keys(rmk).forEach(function (kk) {
            var c = rmk[kk]; if (!c.stand || D.grid.dist(kin, u, c.x, c.y) > rk2) return;
            var len = c.prev ? D.grid.path(rmk, c.x, c.y).length : 0;
            var more = wat.filter(function (w) { return D.grid.dist(u, w) > rk2 && D.grid.dist(kin, w, c.x, c.y) <= rk2; }).length, sc = more * 100 - len;
            if (sc > bs) { bs = sc; bk = c; }
          });
          if (bk) {
            B.card(['{c}THE SHOW{/}: the other ' + kin.name + ' comes within 10 ft of it, to hear the two shells ring together: the RESONANCE.'], 220);
            if (bk.prev) yield* B.moveAlong(kin, D.grid.path(rmk, bk.x, bk.y), { noOA: true });
            kin.anim = 'idle';
          }
        }
      }
      var resN = rr ? rr(B, u).res.length : 0;
      B.card(['{c}THE SHOW{/}: the ' + u.name + ' has not shown its ring' + ((u.showSeen || {}).ring ? ' twice' : '') + ' yet. Its Ring back, to hear it.'], 200);
      u.knellSpent = false; yield* MRs.ring(B, u); u.anim = 'idle';
      if (resN) B.showRes = (B.showRes || 0) + 1;
    }
    // one with a catch row it has not shown by the end of its second turn (the stone giant's Rock Catching, 10-08: in a fight only another giant ever throws a rock at
    // her): a rock hurled at it through the engine's own attack -- a fellow's Rock where one stands (its own kind first), else the nearest watcher's stone -- with the
    // d20 pinned to a 20, so the DEX save holds and the catch is seen (js/battle.js attack: CAUGHT, its row)
    if (u.rockCatch && D.spr.anim(u.sheet, 'catch') && !(u.showSeen || {}).catch && u.showTurns >= 2 && u.hp > 1 && !u.conds.prone) {
      var hurls = function (w) { return Object.keys(w.attacks || {}).filter(function (k) { return w.attacks[k].hurled; })[0]; };
      var by = B.units.filter(function (w) { return w !== u && !w.dead && w.hp > 0 && hurls(w) && RU.canAct(w); }).sort(function (a, b) { return (a.kind === u.kind ? 0 : 1) - (b.kind === u.kind ? 0 : 1) || D.grid.dist(u, a) - D.grid.dist(u, b); })[0];
      var ha = by ? by.attacks[hurls(by)] : { name: 'Stone', atk: 5, dice: '1d4', mod: 0, type: 'bludgeoning', range: [20, 60], ranged: true, fx: 'rock', hurled: true };
      if (!by) by = B.units.filter(function (w) { return w.side === 'party' && D.grid.standing(w) && !w.familiar; }).sort(function (a, b) { return D.grid.dist(u, a) - D.grid.dist(u, b); })[0];
      if (by) {
        B.card(['{c}THE SHOW{/}: the ' + u.name + ' has not shown its catch yet. ' + (by.side === u.side ? 'A fellow giant' : by.name) + ' hurls a rock at it, the d20 pinned, to see it caught.'], 220);
        var dc0 = D.d; D.d = function (n) { return n === 20 ? 20 : dc0.apply(this, arguments); };
        try { yield* B.attack(by, u, ha); } finally { D.d = dc0; }
        by.anim = 'idle'; u.anim = 'idle';
      }
    }
    // one with a hide row it has not shown twice by the end of its second turn (the goblin's crouch behind its shield, 10-07): its Hide through the engine's own Battle.hide -- the
    // bonus action, the d20 pinned to a 20 and its Stealth lifted past what any watcher's eyes could beat (the human rogue's passive Perception 18 and the front's +11 stood at 29 on
    // the first run: the dice must bring a Hide that holds, so that the row is seen held) -- one it already holds from the AI's own Hide is let go first (the watchers looked), and
    // one the AI hid this turn is not hidden again. The row is held while it stays hidden (js/ui.js); a watcher's Search or a blow at it ends it
    if (D.spr.anim(u.sheet, 'hide') && ((u.showSeen || {}).hide || 0) < 2 && u.showTurns >= 2 && u.turn && !u.turn.hid && RU.canAct(u) && !u.conds.prone && u.hp > 0) {
      delete u.conds.hidden; delete u.hidTotal; u.turn.bonus = 1;
      B.card(['{c}THE SHOW{/}: the ' + u.name + ' has not shown its hide yet. Its Hide, the d20 pinned, a Stealth no watcher beats, to see it held.'], 200);
      var d0 = D.d, st0 = u.stealth; D.d = function (n) { return n === 20 ? 20 : d0.apply(this, arguments); }; u.stealth = 40;
      try { yield* B.hide(u, true); } finally { D.d = d0; u.stealth = st0; }
      u.anim = 'idle'; u.animT = B.t;
    }
    // one that drinks a damage type (`absorb`: the shambling mound's Lightning Absorption, 11-14) and has not shown its charged row twice by its second turn:
    // a bolt of that type at it, as a spell would land it, through the engine's own hurt -- js/traits.js TR.absorbs heals it and plays the row
    var abS = (D.FOES[u.kind] || {}).absorb;
    if (abS && D.spr.anim(u.sheet, 'charged') && ((u.showSeen || {}).charged || 0) < 2 && u.showTurns >= 2 && u.hp > 0) {
      B.card(['{c}THE SHOW{/}: the ' + u.name + ' has not shown its charged row yet. A bolt of ' + abS[0] + ' at it (8 damage), to see what it does with it.'], 200);
      u.hp = Math.max(1, u.hp - 8); B.hurt(u, 8, abS[0], { magic: true }); yield 50;
      u.anim = 'idle'; u.animT = B.t;
    }
    // one with a clamp row it has not shown by the end of its second turn (the darkmantle over a head, his sheet, 10-08): its Crush takes the head only with
    // advantage on one Medium or smaller (js/battle.js attack, perch 'over'; js/ui.js plays the row there), and the watchers rarely give it that -- one Crush
    // through the engine's own attack at the one it rides or the nearest such watcher in reach, the d20 pinned to a 20 and its edge set to advantage
    var ck = Object.keys(u.attacks || {}).filter(function (k) { return u.attacks[k].attach && !u.attacks[k].stinger; })[0];
    if (ck && D.spr.anim(u.sheet, 'clamp') && !(u.showSeen || {}).clamp && u.showTurns >= 2 && RU.canAct(u) && u.hp > 1 && !u.conds.prone && u.perch !== 'over') {
      var ca = u.attacks[ck], cw = u.riding && u.master && !D.Battle.overMedium(u.master) ? u.master : B.units.filter(function (w) { return w.side === 'party' && D.grid.standing(w) && !w.familiar && !D.Battle.overMedium(w) && D.grid.dist(u, w) <= (ca.reach || 5); }).sort(function (a, b) { return D.grid.dist(u, a) - D.grid.dist(u, b); })[0];
      if (cw) {
        B.card(['{c}THE SHOW{/}: the ' + u.name + ' has not shown its clamp yet. Its ' + (ca.name || ck) + ' at ' + cw.name + ', the d20 pinned and with advantage, to see it take the head.'], 220);
        var dk0 = D.d, ed0 = RU.edges; D.d = function (n) { return n === 20 ? 20 : dk0.apply(this, arguments); };
        RU.edges = function (a) { var e = ed0.apply(this, arguments); if (a === u) { e.adv = (e.adv || []).concat(['the show']); e.dis = []; e.net = 1; } return e; };
        try { yield* B.attack(u, cw, ca); } finally { D.d = dk0; RU.edges = ed0; }
        u.anim = 'idle'; u.animT = B.t;
      }
    }
    // one with a blow of its own row it has not shown by the end of its second turn, a watcher in its reach (the spirit naga casts every turn and never bit, 10-08):
    // one swing through the engine's own attack, the dice as they fall -- a miss shows the row as well as a hit
    // (or the `attack` row a blow with no row of its own plays -- the matriarch prays every turn and swung her skull-staff once, 10-15)
    var rowOf = function (a, k) { var r = a.row || String(a.name || k).toLowerCase().replace(/[^a-z]/g, ''); /* (a.row: a blow that names its row, battle.js -- the gargoyle's Claws, 10-22) */ return D.spr.anim(u.sheet, r) ? r : D.spr.anim(u.sheet, 'attack') ? 'attack' : null; };
    // (11-20, the formation seat: shown FEWER THAN TWICE, as the show's own law -- every row twice -- and the check (dev/bench16.js mode=show) read it; till then a row seen once
    // was let be, and when the SRD's cover on DEX saves turned the show's dice the green hag's claw and the shambling mound's Engulf each came up one short. A blow that wants
    // one it holds -- the mound's Engulf -- is struck at the one it holds, where it holds one in reach)
    // ENGULF BY THE SRD (11-25, js/engulf.js): one that engulfs when a pair of its blows both land (the shambling mound's two Slams) and has shown its engulf fewer than twice
    // by its second turn -- the one inside let go, then the pair at a watcher in reach, the d20 pinned to land: the take through the engine's own blows (the show's line-up
    // is one run of dice -- bestiary lane, 11-15: "a beat with the dice pinned for the mound would end it")
    var egK = D.engulf && D.engulf.cfg(u) && Object.keys(u.attacks || {}).filter(function (k) { return u.attacks[k].engulfPair; })[0];
    if (egK && D.spr.anim(u.sheet, 'engulf') && ((u.showSeen || {}).engulf || 0) < 2 && u.showTurns >= 2 && RU.canAct(u) && !u.conds.prone && u.hp > 1 && !u.riding) {
      var egP = function (w) { return !w.conds.engulfed && D.Battle.sizeCat(w) <= D.Battle.SIZE.M && w.hp > 0; }, egA = u.attacks[egK], egW = (yield* inReach(B, u, egA.reach || u.reach || 5, egP))[0];
      if (!egW) { egW = bringUp(B, u, egA.reach || u.reach || 5, egP); if (egW) yield 12; } // (no room on a crowded field: a watcher brought up beside it -- bringUp)
      if (egW) {
        D.engulf.inside(B, u).forEach(function (w) { B.release(u, w); });
        B.card(['{c}THE SHOW{/}: the ' + u.name + ' has not shown its engulf twice yet. Both ' + String(egA.name).toLowerCase() + 's at ' + egW.name + ', the dice pinned, to see it.'], 200);
        var d0E = D.d, act0 = B.active; D.d = function (n) { return n === 20 ? 17 : d0E.apply(this, arguments); }; B.active = u; if (u.turn) u.turn.engulfPair = {};
        try { yield* B.attack(u, egW, egA); if (D.grid.standing(egW) && egW.hp > 0) yield* B.attack(u, egW, egA); } finally { D.d = d0E; B.active = act0; }
        u.animT = B.t;
      }
    }
    var heldBy = function (w) { var c = w.conds || {}; return [c.grappled, c.restrained, c.engulfed].some(function (h) { return h && h.by === u.id; }); };
    // (A CREATURE BUILT BY ITS CLASS swings its weapon, u.weapon -- its `attacks` empty, data/foes.js `build:` -- as js/battle.js's opportunity attack reads it: 11-25, the seat
    // module-1125, RULED -- Griz: "good on the leans", on the mender's one mace in her show where two are wanted (a cleric who "would rather not" casts every turn; her one swing
    // was an opportunity attack by chance), Willem's and Torvald's the same. One whose weapon is a bow swings its other weapon, u.alt (or what is in its off hand): GreyFang's
    // shortsword, the `attack` row he showed none of, every turn at the bow -- his Sweep the Ring swings it on its own row. The show's beat only: their AIs keep their own way)
    var blowsU = Object.assign({}, u.attacks || {}), mel = function (w) { return w && w.name && !w.ranged ? w : null; };
    if (!Object.keys(blowsU).length) { var wpU = mel(u.weapon) || mel(u.alt) || mel(u.offhand); if (wpU) blowsU.weapon = wpU; }
    // (A BEAT A ROW, 2026-12-02, the gate-health seat -- the eyes lane's 34, with ONE STREAM A CREATURE above: till then one beat a turn, for the first row short, so a
    // creature of three blows -- the troll's bite and two claws -- that spent turns out of reach ran out of rounds on what the dice had brought; seed 6 left the troll's
    // claws, the stone giant's second club and the hag's claw at one once the streams were split. Now every blow row short of two gets its own beat each turn from its
    // second, and with no one in reach a watcher is brought up beside it from its third turn (or two rounds before the show's last), not only on its last turn)
    var mks = Object.keys(blowsU).filter(function (k) { var a = blowsU[k], r = rowOf(a, k); return !a.ranged && !a.spell && r && ((u.showSeen || {})[r] || 0) < 2 && (!a.needsHeld || B.units.some(function (w) { return w !== u && !w.dead && w.hp > 0 && heldBy(w) && D.grid.dist(u, w) <= (a.reach || u.reach || 5); })); });
    for (var mi = 0; mi < mks.length; mi++) {
      var mk = mks[mi], ma = blowsU[mk];
      if (!(u.showTurns >= 2 && RU.canAct(u) && !u.conds.prone && u.hp > 0 && !u.dead && !u.riding) || B.over()) break;
      if (((u.showSeen || {})[rowOf(ma, mk)] || 0) >= 2) continue; // (shown twice by a blow of this turn's: a multiattack plays its rows together)
      var mw = (yield* inReach(B, u, ma.reach || u.reach || 5, ma.needsHeld ? heldBy : function (w) { return !(w.conds.engulfed && (w.conds.engulfed.by === u.id || D.engulf.sealedFrom(u, w))); }))[0]; // (not at the one it has engulfed, left for its crush, nor one inside another's cube, out of reach -- js/engulf.js, 11-25)
      if (!mw && !ma.needsHeld && (u.showTurns >= 3 || B.round >= SH.ROUNDS - 2)) { mw = bringUp(B, u, ma.reach || u.reach || 5, function (w) { return !w.conds.engulfed; }); if (mw) yield 12; } // (no room, and time short: a watcher brought up beside it -- bringUp, 11-25)
      if (mw) {
        B.card(['{c}THE SHOW{/}: the ' + u.name + ' has not shown its ' + String(ma.name || mk).toLowerCase() + ' yet. One at ' + mw.name + ', to see it.'], 200);
        yield* B.attack(u, mw, ma); u.anim = 'idle'; u.animT = B.t;
      }
    }
    // the lamia's Intoxicating Touch (10-27): its routine lays it only on one its curse is not on yet, and the watchers stand off, so a show saw it once --
    // by the end of its second turn, a touch shown fewer than twice: one more at a watcher not cursed, through the engine's own attack
    var tk = Object.keys(u.attacks || {}).filter(function (k) { var a = u.attacks[k]; return a.intoxicate && ((u.showSeen || {})[rowOf(a, k)] || 0) < 2; })[0];
    if (tk && u.showTurns >= 2 && RU.canAct(u) && !u.conds.prone && u.hp > 0 && !u.riding) {
      var ta = u.attacks[tk], tw = (yield* inReach(B, u, ta.reach || u.reach || 5, function (w) { return !w.conds.intoxicated; }))[0];
      if (tw) {
        B.card(['{c}THE SHOW{/}: the ' + u.name + ' has not shown its ' + String(ta.name).toLowerCase() + ' twice yet. One at ' + tw.name + ', to see it.'], 200);
        yield* B.attack(u, tw, ta); u.anim = 'idle'; u.animT = B.t;
      }
    }
    // the rows its kit's features play (GreyFang's, 10-14: the Grey Road's Covering Volley `volley` and Sweep the Ring `whirlwind`, its 11th, and Give
    // Ground's `backstep`, its 7th -- js/features.js) come only when the field offers the feature: a friend with two foes round it, two foes in reach, a
    // foe stepping in with no friend beside him. The watchers seldom do (his show of 10-14 played none of the three), so by the end of its second turn,
    // each one it has not shown, as the feature makes it, through the engine's own attack and move: the bow with the volley's row at up to three
    // watchers it sees in range; the blade with the whirlwind's at up to three in reach (up into reach first); a 5-ft step back from the nearest, its gait the backstep
    var kit = [u.weapon, u.alt].filter(function (a) { return a && a.name && !a.spell; });
    var kbow = kit.filter(function (a) { return a.ranged && !a.thrown; })[0], kblade = kit.filter(function (a) { return !a.ranged; })[0];
    var free = function () { return u.showTurns >= 2 && RU.canAct(u) && !u.conds.prone && u.hp > 0 && !u.dead && !u.riding; };
    var watchers = function () { return B.units.filter(function (w) { return w.side === 'party' && D.grid.standing(w) && !w.familiar; }).sort(function (a, b) { return D.grid.dist(u, a) - D.grid.dist(u, b); }); };
    if (kbow && kbow.range && !(u.showSeen || {}).volley && D.spr.anim(u.sheet, 'volley') && free()) {
      var vs = watchers().filter(function (w) { return D.grid.dist(u, w) <= kbow.range[1] && D.grid.los(u, w).clear && D.magic.sees(B, u, w); }).slice(0, 3);
      if (vs.length) {
        B.card(['{c}THE SHOW{/}: the ' + u.name + ' has not shown its volley yet. ' + vs.length + ' arrow' + (vs.length > 1 ? 's' : '') + ', to see it.'], 200);
        var va = Object.assign({}, kbow, { row: 'volley', cover: true });
        for (var vi = 0; vi < vs.length; vi++) if (D.grid.standing(vs[vi]) && free()) yield* B.attack(u, vs[vi], va, vi ? { ride: true } : {});
        u.anim = 'idle'; u.animT = B.t;
      }
    }
    if (kblade && !(u.showSeen || {}).whirlwind && D.spr.anim(u.sheet, 'whirlwind') && free()) {
      var ring = (yield* inReach(B, u, kblade.reach || u.reach || 5)).slice(0, 3);
      if (ring.length) {
        B.card(['{c}THE SHOW{/}: the ' + u.name + ' has not shown its whirlwind yet. A sweep of the ring, to see it.'], 200);
        var wa = Object.assign({}, kblade, { row: 'whirlwind', sweep: true });
        for (var wi = 0; wi < ring.length; wi++) if (D.grid.standing(ring[wi]) && free()) yield* B.attack(u, ring[wi], wa, wi ? { ride: true } : {});
        u.anim = 'idle'; u.animT = B.t;
      }
    }
    if (!(u.showSeen || {}).backstep && D.spr.anim(u.sheet, 'backstep') && u.speed > 0 && !u.conds.restrained && !u.conds.grappled && free()) {
      var bn = watchers()[0], brm = bn ? D.grid.reach(u, 5, { upright: true }) : {}, bp = null;
      Object.keys(brm).forEach(function (k) {
        var e = brm[k]; if (!e.stand || (e.x === u.x && e.y === u.y)) return;
        var d = D.grid.dist(u, bn, e.x, e.y); if (!bp || d > bp.d) bp = { x: e.x, y: e.y, d: d };
      });
      if (bp) {
        B.card(['{c}THE SHOW{/}: the ' + u.name + ' has not shown its backstep yet. Five feet back from ' + bn.name + ', to see it.'], 200);
        if (!u.turn) u.turn = { move: 0, action: 0, bonus: 0 };
        yield* B.moveAlong(u, [[bp.x, bp.y]], { noOA: true, gait: 'backstep', keepFacing: true, noGive: true });
        u.facing = D.spr.facingFor(bn.x - u.x, bn.y - u.y); u.anim = 'idle'; u.animT = B.t;
      }
    }
    // and Turn It Aside's `parry` (the Grey Road's 3rd) comes only when a watcher's blow lands on a friend within 5 ft of it while it holds steel: by the end
    // of its second turn, unshown, up beside its friend (the show stands two of a kind) and the nearest watcher with a blade at the friend -- on the test
    // ground every blow at a creature on show lands, and the feature takes any it can turn (js/battle.js attack, js/features.js F.turnAside)
    if (kblade && !(u.showSeen || {}).parry && D.spr.anim(u.sheet, 'parry') && u.reaction > 0 && free()) {
      var pf = B.units.filter(function (w) { return w !== u && w.side === u.side && D.grid.standing(w) && !w.familiar && w.hp > 0; }).sort(function (a, b) { return D.grid.dist(u, a) - D.grid.dist(u, b); })[0];
      if (pf) yield* closeTo(B, u, pf, 5);
      var pw = pf && D.grid.dist(u, pf) <= 5 && watchers().filter(function (w) { return w.weapon && !w.weapon.ranged && RU.canAct(w); }).sort(function (a, b) { return D.grid.dist(pf, a) - D.grid.dist(pf, b); })[0];
      if (pw) {
        yield* closeTo(B, pw, pf, D.grid.reachOf(pw));
        if (D.grid.dist(pw, pf) <= D.grid.reachOf(pw) && D.magic.sees(B, u, pw)) {
          B.card(['{c}THE SHOW{/}: the ' + u.name + ' has not shown its parry yet. ' + pw.name + ' swings at the ' + pf.name + ' beside it, to see it turned aside.'], 220);
          yield* B.attack(pw, pf, pw.weapon); pw.anim = 'idle'; u.anim = 'idle'; u.animT = B.t;
        }
      }
    }
    // one no one has hit by the end of its second turn (the watchers fight what is nearest; a roper stays back): a stone flung at it, through
    // the engine's own hurt, to see it flinch
    if (!(u.showSeen || {}).flinch && D.spr.anim(u.sheet, 'flinch') && u.showTurns >= 2 && u.hp > 1) {
      u.anim = 'idle';
      B.card(['{c}THE SHOW{/}: a stone flung at the ' + u.name + ', to see it flinch.'], 200);
      B.hurt(u, 1, 'bludgeoning'); yield 30;
    }
    if (!u.conds.prone && !seen.prone && D.spr.proneFrame(u.sheet) >= 0 && !u.noProne && u.showTurns >= 2) {
      u.conds.prone = true;
      B.card(['{c}THE SHOW{/}: the ' + u.name + ' is knocked flat, to see it lie there. It gets up on its turn.'], 240);
      yield 50;
    }
    // one with a laugh row it has not shown (the gnolls'; the hyenas' rofl, 10-15), up again by its third turn: a joke, and a moment's fit -- the
    // laugh the egg's Hideous Laughter brings (js/grimoire.js), without the spell; it ends here, before the turn does
    var lrow = D.spr.anim(u.sheet, 'rofl') ? 'rofl' : D.spr.anim(u.sheet, 'laugh') ? 'laugh' : null;
    if (lrow && !seen[lrow] && u.showTurns >= 3 && !u.conds.prone && u.hp > 0 && !u.dead) {
      u.anim = 'idle'; u.conds.laughing = { by: u.id, joke: true };
      B.card(['{c}THE SHOW{/}: a joke told to the ' + u.name + ', to see it laugh.'], 240);
      yield 150;
      delete u.conds.laughing;
    }
    // a show's own &want= (no &side=, THE CAST below): the rows the director passes by, staged now as the cast stages a side's
    if (B.showCast && B.showCast.own && SH.ownWant(B, u.sheet, u.kind).length && u.hp > 0 && !u.dead && !B.over()) yield* castBeats(B, u);
  };
  // a watcher's turn done while a creature on show holds a Foretell it has not sprung twice (the Harbinger's Mirror Strike, 10-15): one with a
  // blade steps into its reach -- between turns, no one's own, so the readied strike springs (js/battle.js readyHook: never on the readier's
  // turn). (The watchers are the bench's guests, their turns D.ai.turn's, left as it is: so after the turn, js/traits.js afterTurn)
  var after0 = D.traits.afterTurn;
  D.traits.afterTurn = function* (B, w) {
    if (after0) yield* after0.apply(this, arguments);
    if (!B.show || !w || w.side !== 'party' || w.familiar || !D.grid.standing(w) || !D.rules.canAct(w) || !w.weapon || w.weapon.ranged || B.over()) return;
    var f = B.units.filter(function (u) { return u.show && u.foretell && u.ready && u.ready.wp === u.foretell && u.reaction > 0 && ((u.showSeen || {}).mirrorstrike || 0) < 2 && u.hp > 0 && !u.dead; })[0];
    if (!f || D.grid.dist(w, f) <= D.grid.reachOf(f)) return;
    B.card(['{c}THE SHOW{/}: ' + w.name + ' steps up to the ' + f.name + ', into its Foretell.'], 200);
    yield* closeTo(B, w, f, D.grid.reachOf(f));
  };
  // ==================================================================== THE CAST (2026-12-04, the eyes seat's runner -- Griz, of Sylvia's cards: "I'm loading up an eye rows
  // card for two pike moves within 10 cards of me testing wall functions in which I had pike rows guys doing moves", then "With the pike and skeleton example, the battle plays
  // then a pop-up (Does X (keep back) look right? (Yes, No, Replay) ... Then scene replays for the next question", "That's the build"): a show that stands one side against
  // another, with the rows a card asks about staged till each has played twice.
  //   deep16/?show=skeleton&side=dragger,guardpike&want=keepback,shove,pikerank,attack&ask=shortsword,shortbow,hurt,deathcollapse&lvl=3[&seed=N]
  // &side=: bestiary blocks (or class words) on the watchers' squares, &n= of each (2), run by their own AI (js/battle.js `foe:<kind>`), in good light; a pike among them is
  // trained for the fight (u.soldiering, as a fight's `soldiering` fields the Line Guard). A shown kind of several drawn looks (the skeleton's two) stands &n= of EACH look.
  // &want=: the asked rows -- each named on a card as it plays ("KEEPBACK -- the Dragger"), and on the side's sheets staged by the director at the end of each one's turn,
  // through the game's own action, till its sheet has it twice:
  //   * shove: the SRD's Shove at the nearest of the shown in its reach (up beside it first), js/ai.js shoveOff, the contest's d20s pinned so the push is seen;
  //   * keepback: from its second turn, a PIKE LINE set by the rule's own F.setPikes with the nearest fellow pike brought up beside it, the front toward one of the shown,
  //     who then walks up into the squares ahead of it -- its KEEP BACK fires by js/features.js F.keepBack off that step, its reaction lent, the save as the dice fall;
  //   * attack, pikerank: from its second turn its own blow through js/battle.js attack at one in its reach -- pikerank the same blow on the rank's row (o.pikeRank: in a
  //     fight that row is the thrust from behind a set shield wall, and this floor has no shields);
  //   * any other, and any of those the field never allowed by the show's last rounds: the row played as a bare beat facing the nearest foe, and said so (B.showCast.forced).
  // The shown go down only once the side's asked rows are in (or round 8); a sheet with a death of its own goes standing first, then knocked flat and destroyed lying
  // (turnOnShow, poll). &ask=: rows named on a card as they play and staged by no one here -- the shown's own, which the show's director brings as ever. &seed=N pins the dice as dev/bench16.js mode=cast1204 seeds them. B.showCast holds it: want, ask (the named: want and &ask), sheets (the side's), collapse, forced
  function castDone(B) {
    var C = B.showCast; if (!C) return true;
    return Object.keys(C.sheets).every(function (sh) { var t = B.showTally[sh] || {}; return C.want.every(function (r) { return !D.spr.anim(sh, r) || (t[r] || 0) >= 2; }); });
  }
  SH.castDone = castDone;
  // the rows a sheet is held to on the last card: the side's, the asked rows it has; the shown, as ever
  SH.castRows = function (B, sheet) { var C = B.showCast; return C && C.sheets[sheet] ? C.want.filter(function (r) { return D.spr.anim(sheet, r); }) : SH.wanted(sheet, B.showKind[sheet]).concat(SH.ownWant(B, sheet, B.showKind[sheet])); }; // (a show of its own: its &want= too, SH.ownWant)
  function* keepBackBeat(B, u) {
    var G = D.grid, F = D.features, RU = D.rules;
    if (!F || !F.keepBack || !F.setPikes || !F.pikeArm || !F.pikeArm(u) || !F.soldiering(u)) return false;
    var ok = function (w) { return G.standing(w) && w.hp > 0 && !w.dead && RU.canAct(w) && !w.conds.prone && !w.conds.restrained && !w.conds.grappled && !w.riding && !w.grappling; };
    var mates = B.units.filter(function (w) { return w !== u && w.cast && w.side === u.side && ok(w) && F.pikeArm(w) && F.soldiering(w) && !F.bearsShield(w); });
    var plan = null, at = function (x, y) { return B.units.filter(function (w) { return w !== u && G.standing(w) && w.x === x && w.y === y; })[0] || null; };
    for (var pass = 0; pass < 2 && !plan; pass++) {
    var movers = B.units.filter(function (w) { return w.show && G.hostile(u, w) && ok(w) && w.speed > 0 && w.hp > 1 && (w.size || 1) === 1; }).sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); });
    if (pass) {
      // no one free to walk (the draggers' own drill: the shown lie netted and flat before the pikes): the nearest such is let up for the walk -- the net off it by the
      // engine's own B.webGone, on its feet -- the show's step, never a rule
      var dn = B.units.filter(function (w) { var c = w.conds; return w.show && G.hostile(u, w) && G.standing(w) && w.hp > 1 && !w.dead && RU.canAct(w) && !c.grappled && !w.riding && w.speed > 0 && (w.size || 1) === 1 && (c.prone || c.restrained) && (!c.restrained || F.netted(w)); }).sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); })[0];
      if (!dn) break;
      B.card(['{c}THE SHOW{/}: no one is free to walk up to ' + whoOf(u) + ' -- ' + whoOf(dn) + ' is let up' + (dn.conds.restrained ? ', the net off it' : '') + ', for the walk.'], 220);
      if (dn.conds.restrained && B.webGone) B.webGone(dn, 'taken off'); delete dn.conds.restrained; delete dn.conds.prone; yield 40;
      movers = [dn];
    }
    for (var si = 0; si < movers.length && !plan; si++) {
      var s = movers[si], dx = s.x - u.x, dy = s.y - u.y;
      var dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]].filter(function (f) { return f[0] * dx + f[1] * dy > 0; }).sort(function (a, b) { return (b[0] * dx + b[1] * dy) - (a[0] * dx + a[1] * dy); });
      for (var di = 0; di < dirs.length && !plan; di++) {
        var f = dirs[di], a1 = [u.x + f[0], u.y + f[1]], a2 = [u.x + 2 * f[0], u.y + 2 * f[1]];
        if (at(a1[0], a1[1]) || at(a2[0], a2[1]) || !G.canStand(s, a1[0], a1[1]) || !G.canStand(s, a2[0], a2[1])) continue; // (the two squares ahead of it open, and the walker on neither)
        var rmS = G.reach(s, 90), cS = rmS[a2[0] + ',' + a2[1]]; if (!cS || !cS.stand || !cS.prev) continue;
        var sqs = [[u.x - f[1], u.y + f[0]], [u.x + f[1], u.y - f[0]]], mq = null, mm = null;
        sqs.forEach(function (q) { // (a fellow already beside it across the front first; else the nearest who can stand there)
          var here = mates.filter(function (w) { return w.x === q[0] && w.y === q[1]; })[0];
          if (here) { if (!mm || mm.x !== mq[0] || mm.y !== mq[1]) { mm = here; mq = q; } return; }
          if (mm) return;
          var c = mates.filter(function (w) { return G.canStand(w, q[0], q[1]); }).sort(function (a, b) { return Math.hypot(a.x - q[0], a.y - q[1]) - Math.hypot(b.x - q[0], b.y - q[1]); })[0];
          if (c) { mm = c; mq = q; }
        });
        if (mm) plan = { s: s, f: f, a2: a2, m: mm, mq: mq };
      }
    }
    }
    if (!plan) return false;
    var m = plan.m, sP = plan.s, FW = { '0,-1': 'north', '1,0': 'east', '0,1': 'south', '-1,0': 'west' }[plan.f.join(',')];
    B.focus(u);
    B.card(['{c}THE SHOW{/}: ' + whoOf(u) + ' has not shown its KEEP BACK twice yet. A pike line with ' + whoOf(m) + ' beside, facing ' + FW + ', and ' + whoOf(sP) + ' walks up to it, to see it.'], 260);
    yield 20;
    if (m.x !== plan.mq[0] || m.y !== plan.mq[1]) {
      delete m.conds.pikes;
      var rmM = G.reach(m, 90), cM = rmM[plan.mq[0] + ',' + plan.mq[1]];
      if (!m.turn) m.turn = { move: 0, action: 0, bonus: 0 };
      if (cM && cM.stand && cM.prev) { yield* B.moveAlong(m, G.path(rmM, plan.mq[0], plan.mq[1]), { noOA: true, noGive: true }); m.anim = 'idle'; }
      if (m.x !== plan.mq[0] || m.y !== plan.mq[1]) { if (!G.canStand(m, plan.mq[0], plan.mq[1])) return false; m.tween = { fx: m.x, fy: m.y, fz: G.gzAt(m, m.x, m.y), t: 0, dur: B.pace ? B.pace(12, true) : 12, mode: 'walk' }; m.x = plan.mq[0]; m.y = plan.mq[1]; yield 14; } // (no way round: the director's step, as bringUp)
    }
    [m, u].forEach(function (w) { // (the line set by the rule's own hand, the bonus action lent: F.setPikes on the front given)
      delete w.conds.pikes; if (!w.turn) w.turn = { move: 0, action: 0, bonus: 0 };
      w.turn.bonus = 1; F.setPikes(B, w, plan.f);
    });
    yield 30;
    if (!F.pikeJoined(u, B)) return false;
    // the walk: only this pike's reaction is up for it (a fellow's own KEEP BACK on the way would stop the walker short of the squares ahead of this one)
    var held = B.units.filter(function (w) { return w !== u && w.side === u.side && w.reaction > 0; }), r0 = held.map(function (w) { return w.reaction; }), n0 = (u.showSeen || {}).keepback || 0;
    held.forEach(function (w) { w.reaction = 0; }); u.reaction = Math.max(1, u.reaction || 0);
    try {
      var rm2 = G.reach(sP, 90), c2 = rm2[plan.a2[0] + ',' + plan.a2[1]];
      if (c2 && c2.stand && c2.prev) { if (!sP.turn) sP.turn = { move: 0, action: 0, bonus: 0 }; yield* B.moveAlong(sP, G.path(rm2, plan.a2[0], plan.a2[1]), { noOA: true, noGive: true }); if (sP.hp > 0 && !sP.dead) sP.anim = 'idle'; }
    } finally { held.forEach(function (w, i) { w.reaction = r0[i]; }); }
    yield 20; // (a step on, so the tally has read the row)
    return ((u.showSeen || {}).keepback || 0) > n0;
  }
  function* castBeats(B, u) {
    var C = B.showCast, RU = D.rules, G = D.grid;
    var tal = function (r) { return (B.showTally[u.sheet] || {})[r] || 0; }, has = function (r) { return u.cast ? C.want.indexOf(r) >= 0 && !!D.spr.anim(u.sheet, r) : SH.ownWant(B, u.sheet, u.kind).indexOf(r) >= 0; }; // (one on show: its own &want=, SH.ownWant)
    var free = function () { return u.hp > 0 && !u.dead && RU.canAct(u) && !u.conds.prone && !u.conds.restrained && !u.conds.grappled && !u.riding && !B.over(); };
    var foes = function () { return B.units.filter(function (w) { return (u.cast ? w.show : w.side === 'party' && !w.familiar) && G.hostile(u, w) && G.standing(w) && w.hp > 0 && !w.dead; }).sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); }); }; // (one on show: the watchers)
    u.castTurns = (u.castTurns || 0) + 1;
    if (!u.turn) u.turn = { move: 0, action: 0, bonus: 0 };
    var act0 = B.active; B.active = u; // (the beat is its own: the waits at the AI's pace)
    try {
      // SHOVE: the SRD's Shove (js/ai.js shoveOff, as a hero's SHOVE pays it) at the nearest of the shown it can shove, up beside it first; the contest's d20s pinned (its own high,
      // the other's low) so the push is seen. One not flat already: a shove moves it
      if (has('shove') && tal('shove') < 2 && free() && D.ai && D.ai.shoveOff) {
        var sw = foes().filter(function (w) { return !w.conds.prone && D.Battle.sizeCat(w) <= D.Battle.sizeCat(u) + 1 && !w.riding; })[0];
        if (sw) {
          if (G.dist(u, sw) > 5) { delete u.conds.pikes; yield* closeTo(B, u, sw, 5); }
          if (G.dist(u, sw) <= G.reachOf(u) && free()) {
            B.focus(u);
            B.card(['{c}THE SHOW{/}: ' + whoOf(u) + ' has not shown its SHOVE twice yet. One at ' + whoOf(sw) + ', the d20s pinned, to see it.'], 220);
            yield 16;
            var dS0 = D.d, ce0 = RU.checkEdges, lastS = null;
            RU.checkEdges = function (a) { lastS = a; return ce0.apply(this, arguments); };
            D.d = function (n) { return n === 20 ? (lastS === u ? 17 : 4) : dS0.apply(this, arguments); };
            try { yield* D.ai.shoveOff(B, u, sw, { paid: true }); } finally { D.d = dS0; RU.checkEdges = ce0; }
            u.anim = 'idle'; u.animT = B.t; yield 20;
          }
        }
      }
      // KEEP BACK: from its second turn, the pike line and the walk into it
      if (has('keepback') && tal('keepback') < 2 && u.castTurns >= 2 && free()) yield* keepBackBeat(B, u);
      // THE THRUST and PIKE RANK (the coordinator's addition, 12-04: the cards eyes-dragger-fight-1124 and eyes-guardpike-fight-1124 in the same sitting): from its second
      // turn, its own blow through the engine's attack at one of the shown in its reach (up into reach first) -- `attack` as its AI strikes it; `pikerank` with the rank's
      // flag (js/battle.js attack, o.pikeRank: in the game the row plays only for a thrust from behind a set shield wall -- through it, or on its push -- and this floor
      // has no shields, so the director calls the same blow on that row, at the pike's full reach where one stands there)
      var FTc = D.features, armC = (FTc && FTc.pikeArm && FTc.pikeArm(u)) || Object.keys(u.attacks || {}).map(function (k) { return u.attacks[k]; }).filter(function (a) { return !a.ranged && !a.spell; })[0] || (u.weapon && !u.weapon.ranged ? u.weapon : null);
      var blows = [['attack', null, 'thrust'], ['pikerank', { pikeRank: true }, 'PIKE RANK thrust']];
      for (var bi = 0; bi < blows.length; bi++) {
        var bw = blows[bi];
        if (!armC || !has(bw[0]) || tal(bw[0]) >= 2 || u.castTurns < 2 || !free()) continue;
        if (bw[1] && !(FTc && FTc.pikeThrough && FTc.pikeThrough(u, armC))) continue;
        var rchC = armC.reach || u.reach || 5, inC = function () { return foes().filter(function (w) { return G.dist(u, w) <= rchC; }); };
        if (!inC().length && foes().length) { delete u.conds.pikes; yield* closeTo(B, u, foes()[0], rchC); }
        var tC = inC().sort(function (a, b) { return bw[1] ? G.dist(u, b) - G.dist(u, a) : G.dist(u, a) - G.dist(u, b); })[0]; // (the rank's thrust at the far one: the pike's length)
        if (!tC) continue;
        B.focus(u);
        B.card(['{c}THE SHOW{/}: ' + whoOf(u) + ' has not shown its ' + bw[2] + ' twice yet. One at ' + whoOf(tC) + ', to see it.' + (bw[1] ? '  {g}(in a fight: the thrust from behind a set shield wall){/}' : '')], 220);
        yield 16;
        yield* B.attack(u, tC, armC, bw[1] || {}); u.anim = 'idle'; u.animT = B.t; yield 20;
      }
      // what nothing in the game brought (an asked row with no action of its own here; or the field never gave the shove or the walk room, and the show is on its last
      // rounds): the row itself, a bare beat facing the nearest foe -- said on its card, and counted apart (B.showCast.forced)
      var last = B.round >= SH.ROUNDS - 2;
      for (var i = 0; i < C.want.length; i++) {
        var r = C.want[i];
        if (!has(r) || tal(r) >= 2 || u.hp <= 0 || u.dead || B.over()) continue;
        if ((r === 'shove' || r === 'keepback' || r === 'attack' || r === 'pikerank') ? !last : u.castTurns < 2) continue;
        var nf = foes()[0]; if (nf && B.faceTo) u.facing = B.faceTo(u, nf);
        B.card(['{c}THE SHOW{/}: nothing on the floor brought ' + whoOf(u) + '\'s ' + r.toUpperCase() + ' -- the row alone, as a beat' + (nf ? ', facing ' + whoOf(nf) : '') + '.'], 220);
        C.forced[u.sheet + ' ' + r] = (C.forced[u.sheet + ' ' + r] || 0) + 1;
        u.anim = r; u.animT = B.t; yield (D.spr.duration(u.sheet, r) || 30) + 6; u.anim = 'idle'; u.animT = B.t; yield 10;
      }
    } finally { B.active = act0; }
  }
  var after1 = D.traits.afterTurn;
  D.traits.afterTurn = function* (B, w) {
    if (after1) yield* after1.apply(this, arguments);
    if (!B.show || !B.showCast || !w || !w.cast || w.hp <= 0 || w.dead || B.over()) return;
    yield* onStream(B, w, castBeats(B, w));
  };
  // no one drops below 1 HP till the director lets it
  var hurt0 = D.Battle.prototype.hurt;
  D.Battle.prototype.hurt = function (u, n, type) {
    if (this.show && u && u.hp > 0 && !u.showFree && (u.show || u.side === 'party')) n = Math.min(n, u.hp - 1);
    return hurt0.call(this, u, n, type, arguments[3]); // (the blow's magic, Stoneskin's: 10-03)
  };

  // ------------------------------------------------------------------ the report
  SH.report = function (B) {
    var lines = ['{c}THE SHOW{/}: what the engine played (two of each wanted)'];
    Object.keys(B.showTally).forEach(function (sheet) {
      var t = B.showTally[sheet], kind = B.showKind[sheet], rows = SH.castRows(B, sheet), bits = rows.map(function (r) { var c = t[r] || 0; return (c >= 2 ? '{n}' : '{r}') + r + ' ' + c + '{/}'; });
      lines.push(sheet + ':');
      for (var i = 0; i < bits.length; i += 5) lines.push('  ' + bits.slice(i, i + 5).join('  '));
      var low = rows.filter(function (r) { return (t[r] || 0) < 2; });
      lines.push(low.length ? '  {r}under two: ' + low.join(', ') + '{/}' : '  {n}every row twice{/}');
      var CR = B.showCast;
      if (CR && CR.collapse[sheet]) lines.push('  ' + (CR.collapse[sheet].standing && CR.collapse[sheet].lying ? '{n}' : '{r}') + 'destroyed standing ' + CR.collapse[sheet].standing + ', destroyed lying ' + CR.collapse[sheet].lying + '{/}');
      if (CR) Object.keys(CR.forced).filter(function (k) { return k.indexOf(sheet + ' ') === 0; }).forEach(function (k) { lines.push('  {o}' + k.slice(sheet.length + 1) + ': ' + CR.forced[k] + ' played as a bare beat (nothing on the floor brought it){/}'); });
      if (CR && CR.sheets[sheet]) return; // (one of the side: held to the asked rows alone)
      if (SH.fallback(sheet, kind)) lines.push('  {g}(its `attack` row never plays: every blow has a row of its own){/}');
      var an = (D.SHEETS[sheet] || {}).anims || {};
      Object.keys(an).filter(function (r) { return an[r].same; }).forEach(function (r) { lines.push('  {g}(its `' + r + '` row is its `' + an[r].same + '` drawn again: seen as that one plays){/}'); });
      // (10-02, Griz: "make sure if it can be prone it looks prone when it is": one that can be knocked flat but has no frame for it stands while prone)
      var d = kind && D.FOES[kind];
      if (D.spr.proneFrame(sheet) < 0 && d && !d.noProne && (d.condImmune || []).indexOf('prone') < 0) lines.push('  {o}no prone frame: it stands while prone (deep16-art-wanted.md, PRONE someday){/}');
    });
    return lines;
  };

  // ------------------------------------------------------------------ the fight
  SH.fight = function (q, o) {
    var get = function (k) { var m = new RegExp('[?&]' + k + '=([^&]*)').exec(q); return m ? decodeURIComponent(m[1]) : null; };
    var L = Math.max(1, Math.min(9, +get('lvl') || 3)), kinds = (get('show') || 'grick').split(',').filter(function (k) { return D.FOES[k]; }), n = Math.max(1, +get('n') || 2);
    if (!kinds.length) kinds = ['grick'];
    // THE CAST (12-04, above): &side= the kinds on the watchers' squares, &want= the asked rows, &seed= the dice as the bench seeds them
    var sideQ = get('side'), wantQ = (get('want') || '').split(',').filter(Boolean), askQ = (get('ask') || '').split(',').filter(Boolean), seedQ = get('seed');
    var sideKinds = sideQ ? (D.npc && D.npc.groupKinds ? D.npc.groupKinds(sideQ) : sideQ.split(',').filter(Boolean)) : [], cast = sideKinds.length > 0;
    // A SHOW OF ITS OWN (12-04, the cast runner -- Griz: "we did that for only one battle and now have to apply the principle across the cardset, right"): &want=, &ask= and
    // &seed= with no &side= -- the four watch as ever; the asked rows named as they play, the shown's &want= staged (SH.ownWant), the dice pinned, so a card's Replay puts it back
    var asked = cast || wantQ.length > 0 || askQ.length > 0 || (seedQ != null && /^\d+$/.test(seedQ));
    if (asked && seedQ != null && /^\d+$/.test(seedQ)) D.seed = (+seedQ | 0) * 7919;
    var stone = get('stone'), mapId = 'testground';
    if (stone && stone !== 'slate') { mapId = 'testground_' + stone; D.MAPS[mapId] = Object.assign({}, D.MAPS.testground, { stone: stone === 'brown' ? undefined : stone }); }
    var foes = []; kinds.forEach(function (k) { var per = cast && D.FOES[k].looks ? n * D.FOES[k].looks.length : n; for (var i = 0; i < per; i++) foes.push(k); }); // (the cast: n of each drawn look)
    var sideParty = []; sideKinds.forEach(function (k) { var blk = !!D.FOES[k], per = blk && sideQ.indexOf('@') < 0 ? n : 1; for (var i = 0; i < per; i++) sideParty.push(blk ? 'foe:' + k : k); }); // (a block n times; a class word or a group's line-up as written)
    var F = { id: 'show', level: L, map: mapId, name: 'The Test Ground', sub: 'the show: ' + kinds.join(', ') + (stone ? ' (' + stone + ')' : ''),
      intro: 'Bright by the lamp, dim past it, dark at the far end. Four watch by their own eyes. Every row, twice: ' + (n > 1 ? n + ' of it on the floor, and ' : '') + 'each row\'s count over its head as it plays (a blow plays its row once).',
      from: 'js/show.js (10-02)', won: 'THE SHOW IS OVER.', lost: 'THE SHOW WENT WRONG.', foes: [], wave: null, noFlee: true };
    if (cast) { // (the cast: one side against another in good light, the asked rows named as they play)
      F.dark = false; F.sub = 'the show: ' + kinds.join(', ') + ' against ' + sideKinds.join(', ');
      F.intro = 'One side against the other, each by its own AI, in good light.' + (wantQ.length + askQ.length ? ' Asked about: ' + wantQ.concat(askQ).join(', ').toUpperCase() + ' -- each named on a card as it plays, twice a sheet, and the fight ends itself when all are in.' : '');
    } else if (wantQ.length + askQ.length) F.intro += ' Asked about: ' + wantQ.concat(askQ).join(', ').toUpperCase() + ' -- each named on a card as it plays.';
    // a creature whose numbers are final says them (`hitDice` on its sheet, data/foes.js): the General's, RULED 11-25, "not until finalized after fight is built and benched"; 12-22, "They stand"
    kinds.forEach(function (k, i) { var fd = D.FOES[k]; if (fd && fd.hitDice && kinds.indexOf(k) === i) F.intro += ' ' + fd.name + ': CR ' + fd.cr + ', hit dice ' + fd.hitDice + ', ' + fd.hp + ' HP.'; });
    var B = new D.Battle(Object.assign({ npc: { foes: foes, party: cast ? sideParty : ['wizard:' + L, 'wizard:' + L, 'fighter:' + L + ':dwarf', 'rogue:' + L + ':human'] }, watch: true,
      familiars: cast ? [] : [{ kind: 'bat', by: 'p0-wizard' }, { kind: 'snake', by: 'p1-wizard' }], fightDef: F }, o || {}));
    B.show = true; B.showTally = {}; B.showKind = {}; B.showRipple = get('ripple'); // (&ripple=body|mane: js/looks.js LK.ripple)
    if (asked) B.showCast = { want: wantQ, ask: wantQ.concat(askQ), sheets: {}, collapse: {}, forced: {}, own: !cast }; // (own: no &side=, the &want= rows the shown's -- SH.ownWant)
    // &sheet=<name>: the creatures wear that sheet, as on ?rows= -- a sheet no foe wears yet, every row twice in a fight (10-15, the LPC
    // fighter's: `?show=trooper&sheet=npcfighter_p0`, dev/bench16.py trooper mode=show sheet=npcfighter_p0)
    var look = get('sheet'); look = look && D.SHEETS && D.SHEETS[look] ? look : null;
    var enter0 = B.enter;
    B.enter = function () {
      enter0.apply(this, arguments); if (look) this.units.forEach(function (u) { if (u.side === 'foe') u.sheet = look; });
      if (cast) { // (every drawn look of a shown kind on the floor, turn about -- not the fight's dice, Battle.lookOf; the side marked, its pikes trained for the fight)
        var nth = {};
        this.units.forEach(function (u) {
          var lk = u.side === 'foe' && !look && u.kind && D.FOES[u.kind] && D.FOES[u.kind].looks;
          if (lk && lk.length) { var i = nth[u.kind] = nth[u.kind] || 0; u.sheet = lk[i % lk.length]; nth[u.kind]++; }
          if (u.side === 'party' && !u.familiar) { u.cast = true; if (D.features && D.features.pikeArm && D.features.pikeArm(u) && !D.features.bearsShield(u)) u.soldiering = true; }
        });
      }
      SH.setup(this);
    };
    B.finish = function* (res) { this.showReport = SH.report(this); this.card(this.showReport, 1e9); yield* D.Battle.prototype.finish.call(this, res); };
    B.heroTurn = function (u) { return onStream(this, u, D.Battle.prototype.heroTurn.call(this, u)); }; // (the watchers on streams of their own too: ONE STREAM A CREATURE, above)
    return B;
  };
  // ==================================================================== the row gallery (?rows=<creature>[,<creature>], 10-08 -- Griz: "I think shows would
  // technically be more effective if you did it like the spell gallery now that you bring it up. Arrow keys to repeat the animation"): every row of a sheet,
  // one at a time, as the engine draws it, on the class floor in good light -- left/right the row before or after, up/down turn it a facing (S, SW, W ...
  // js/sprites.js S.FACINGS), E (or a click) play it again. No fight and no dice: a row that needs a moment gets it set by hand -- the fall at 0 hit
  // points, prone on its side and then up, Still before it has acted, Burrow under the floor, Clamp over a head and Latched at a shoulder (a fighter
  // stands by to be the head), the rest played as the engine plays them. &lvl= the fighter's, &ripple=body|mane as on ?show= (js/looks.js LK.ripple).
  // The fight that shows them in play is ?show= (above; dev/bench16.js mode=show calls SH.fight)
  // A name in rows= that is a sheet and no creature (`?rows=aurdin_p4`) is worn by a stand-in (SH.STANDIN: a plain man's block, his club the blow its
  // attack row is staged as); &beside stands every figure asked side by side, each row played on all of them at once and turned together -- a look set
  // beside the one it was made from (10-28, the code-drawn mantle: `?rows=aurdin_p4,aurdin_p3&beside`, Aurdin's star mantle by his Red Mantle)
  SH.HELD_ROWS = /^(idle|walk|run|sit|still|roost|braid|slither|fly|stillwalk)$/; // (rows that loop or hold: put on at once in the row gallery, no idle beat first -- play() below, 12-08)
  SH.STANDIN = 'commoner'; SH.FAINT = 0.35; // (FAINT: the staged fighter where it stands between the eye and the creature -- standIn)
  SH.rows = function (q) {
    var get = function (k) { var m = new RegExp('[?&]' + k + '=([^&]*)').exec(q); return m ? decodeURIComponent(m[1]) : null; };
    var L = Math.max(1, Math.min(9, +get('lvl') || 3));
    var asked = (get('rows') || 'grick').split(',').map(function (k) { return D.FOES[k] ? { kind: k } : D.SHEETS && D.SHEETS[k] && D.FOES[SH.STANDIN] ? { kind: SH.STANDIN, sheet: k } : null; }).filter(Boolean);
    if (!asked.length) asked = [{ kind: 'grick' }];
    var kinds = asked.map(function (a) { return a.kind; });
    var B = new D.Battle({ npc: { foes: kinds.slice(), party: ['fighter:' + L + ':human'] },
      fightDef: D.classFight(L, { what: 'the row gallery', intro: 'Every row of its sheet, one at a time. Left/right the row, up/down turn it, E again.' }) });
    B.showRipple = get('ripple');
    var S = B.rowGallery = { list: [], i: 0, face: 7, bare: false, real: false, beside: /[?&]beside\b/.test(q) && asked.length > 1 };
    S.restart = function () { return loop(); }; // (the one gallery starts the loop over at S.i: js/onegallery.js)
    var enter0 = B.enter;
    B.enter = function () {
      enter0.apply(this, arguments);
      var cx = Math.floor(D.grid.map.w / 2), cy = Math.floor(D.grid.map.h / 2);
      S.mate = B.units.filter(function (w) { return w.side === 'party' && !w.familiar; })[0];
      S.foes = B.units.filter(function (w) { return w.side === 'foe'; });
      // (rowKind: the bestiary word it was asked by -- a named foe built by its class, GreyFang, has the kind `npcranger`, so the one gallery's
      // eyes rows (`rows=greyfang`) found nothing to mark and N came back to him: Griz, 10-14, "couldn't greyfang or the 'n' after")
      S.foes.forEach(function (u) { var w = String(u.id || '').replace(/^f\d+-/, ''); u.rowKind = D.FOES[w] ? w : u.kind; });
      S.mate.x = cx - 2; S.mate.y = cy + 1; S.mate.facing = 6; S.home = [cx, cy];
      S.foes.forEach(function (u) { u.show = true; u.bound = null; u.maxhp = u.hp; }); // (show: the ripple's mark, js/looks.js; bound to water, on a dry floor: let loose)
      // &sheet=<name>: the creature wears that sheet -- a new sheet seen on the floor before anything is built to wear it (10-08, GreyFang's isometric
      // views: Griz, "The sheets still need cutting and playback checks against the map"; `?rows=gnoll&sheet=greyfang_p1`)
      var look = get('sheet'), named = function (sh) { return D.SHEETS[sh].name || sh.replace(/_p\d+$/, '').replace(/^./, function (c) { return c.toUpperCase(); }); };
      if (look && D.SHEETS && D.SHEETS[look]) S.foes.forEach(function (u) { u.sheet = look; u.name = named(look); });
      S.foes.forEach(function (u, k) { var a = asked[k]; if (a && a.sheet) { u.sheet = a.sheet; u.name = named(a.sheet); u.rowKind = a.sheet; } }); // (a sheet asked by name: the stand-in wears it)
      // (its `attack` row left out where every blow has a row of its own: there it is only the fallback, a copy -- the show's tally says the same)
      var copyOnly = function (u) { var ks = Object.keys(u.attacks || {}); return ks.length && ks.every(function (k) { var a = u.attacks[k]; return a.spell || D.spr.anim(u.sheet, String(a.name || k).toLowerCase().replace(/[^a-z]/g, '')); }); };
      (S.beside ? S.foes.slice(0, 1) : S.foes).forEach(function (u) { SH.rowsOf(u.sheet).forEach(function (r) { if (!(r === 'attack' && copyOnly(u))) S.list.push({ u: u, row: r }); if (r === 'deathcollapse' && !S.beside && D.spr.proneFrame(u.sheet) >= 0) S.list.push({ u: u, row: r, lying: true }); }); }); // (beside: the first one's rows, played on all; a death of its own a second time, destroyed while it lies -- the skeleton's, 11-26)
      S.zoom0 = D.iso.zoom || 1; // (close in, by its size: a row is judged at the size of a figure, not of the floor -- the wheel takes it in or out)
      S.list.sort(function (a, b) { return S.foes.indexOf(a.u) - S.foes.indexOf(b.u) || (a.row === 'idle' ? -1 : b.row === 'idle' ? 1 : 0); });
      B.req = null; B.co = loop();
    };
    function off(u) { // (back to standing, whole, on its square: off any head, out of the floor, every mark gone)
      if (u.riding) { var h = u.master; u.riding = false; u.attached = false; u.master = null; u.perch = null; if (h) { delete h.conds.attached; delete h.conds.blinded; } }
      u.x = S.home[0]; u.y = S.home[1]; u.facing = S.face; u.hp = u.maxhp; u.conds = {}; u.dead = false; u.ko = false; u.deadT = null;
      u.under = false; u.ethereal = false; u.proneLook = false; u.proneT = null; u.woken = true; u.acted = true; u.flash = 0; u.anim = 'idle'; u.animT = B.t;
    }
    function card(it, how) {
      var a = D.spr.anim(it.u.sheet, it.row), n = a ? a.frames + ' frames at ' + (a.fps || 8) + ' fps' : 'its fall frame';
      var beat = it.lying ? 'Knocked flat, then destroyed where it lies: the pile at once.' : it.row === 'deathcollapse' ? 'Destroyed standing: it falls to its pile.' : it.row === 'hurt' && D.spr.anim(it.u.sheet, 'deathcollapse') ? 'Its Fall is its knockdown: down, and up again.' : null; // (a death of its own, 11-26: the skeleton's)
      if (beat) how = beat;
      B.clearCards();
      if (B.one) { // (the one gallery's column, js/onegallery.js: no key line here, it has its own)
        var ls = ['{y}' + it.u.name.toUpperCase() + '{/}', (S.i + 1) + ' / ' + S.list.length + '   {y}' + it.row.toUpperCase() + '{/}', '{g}' + n + '{/}', '{g}facing ' + D.spr.FACINGS[S.face] + '{/}'];
        if (how) { ls.push(''); ls = ls.concat(D.wrap(how, B.one.wrapAt).map(function (l) { return '{c}' + l + '{/}'; })); }
        B.card(ls, 1e9, 'rows'); return;
      }
      B.card(['{y}' + it.u.name.toUpperCase() + '  ' + (S.i + 1) + ' / ' + S.list.length + '   ' + it.row.toUpperCase() + '{/}  ' + n,
        '{g}facing ' + D.spr.FACINGS[S.face] + '   left/right the row · up/down turn it · E again{/}'], 1e9, 'rows');
    }
    // ---- the staging (the one gallery, 10-08 -- Griz: "The row gallery didn't make the connection of setting up victims of abilities it to effects it wanted to show"):
    // a row that is the look of a blow is played as that blow, through the engine's own attack, at the fighter set on the square it wants along the way the creature
    // faces (in reach for a swing, 20-30 ft off for a shot); the flinch is the fighter's blow at it, the catch a stone hurled at it (the d20 pinned, so the save
    // holds), the hide its Hide. B.show lands every blow at or from it, as on the test ground, and keeps everyone above 0 -- F lets the dice fall instead (S.real)
    var STEP = [[1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1], [1, 0]]; // (js/sprites.js S.FACINGS' order: S, SW, W, NW, N, NE, E, SE)
    var STONE = { name: 'Stone', atk: 5, dice: '1d4', mod: 0, type: 'bludgeoning', range: [20, 60], ranged: true, fx: 'rock', hurled: true }; // (the show's, SH.turn)
    function rowName(a, k) { return String(a.name || k).toLowerCase().replace(/[^a-z]/g, ''); }
    function blowFor(u, r) { // the blow a row is the look of: the one of its own name, or for `attack` the first blow with no row of its own
      var ks = Object.keys(u.attacks || {}).filter(function (k) { return !u.attacks[k].spell && !u.attacks[k].needsHeld; });
      var own = ks.filter(function (k) { var n = rowName(u.attacks[k], k); return n === r || n + 's' === r || n === r + 's'; })[0]; // (a row named for the blow in the plural, the aboleth's `tentacles` for its Tentacle: 11-13, it played bare)
      if (own) return u.attacks[own];
      if (r !== 'attack') return null;
      var plain = ks.filter(function (k) { return !D.spr.anim(u.sheet, rowName(u.attacks[k], k)); })[0];
      return plain ? u.attacks[plain] : ks[0] ? u.attacks[ks[0]] : null;
    }
    function standIn(u, a) { // the fighter on the square the blow wants, straight out from the way the creature faces
      var d = STEP[S.face], m = S.mate, sz = u.size || 1, reach = a.reach || u.reach || 5, far = a.ranged ? Math.min(30, (a.range && a.range[0]) || 30) : reach, last = null;
      // THE FIGHTER SEEN THROUGH (11-13, his eye on the staged blows, 10-10: BROKEN, no note -- by a seat's headless shots the fighter stood over the blow): in the facings
      // toward the screen (S, SW, SE) the fighter stands nearer the eye than the creature and at the shelf's closeness covers the row being judged, so there he is drawn
      // faint (js/ui.js, a unit's `faint`); beside it or behind it he is solid
      var set = function () { D.grid.setup(D.grid.map, B.units); u.facing = S.face; m.facing = B.faceTo(m, u); m.faint = d[0] + d[1] > 0 ? SH.FAINT : null; return true; };
      for (var k = 1; k <= 14; k++) {
        var x = S.home[0] + d[0] * k + (d[0] > 0 ? sz - 1 : 0), y = S.home[1] + d[1] * k + (d[1] > 0 ? sz - 1 : 0);
        if (x >= u.x && x < u.x + sz && y >= u.y && y < u.y + sz) continue;
        if (!D.grid.canStand(m, x, y)) continue;
        m.x = x; m.y = y; var ft = D.grid.dist(u, m); last = [x, y];
        if (a.ranged ? ft >= far || k === 14 : ft <= reach) return set();
      }
      if (a.ranged && last) { m.x = last[0]; m.y = last[1]; return set(); } // (a shot with the floor's edge nearer than its 30 ft: from the last square that way -- the stone giant's rock facing SE said "the blow lands" and threw nothing)
      return false;
    }
    function* fire(gen) { var v; for (var k = 0; k < 20000; k++) { var r = gen.next(v); v = undefined; if (r.done) return r.value; var y = r.value; if (y && y.prompt) { v = y.prompt.opts[0].value; continue; } v = yield y; } }
    function* blow(att, tgt, a, d20) { // one blow through the engine's own attack, as the show lands it (or as the dice fall: S.real)
      var show0 = B.show, d0 = D.d; B.show = !S.real;
      if (d20) D.d = function (n) { return n === 20 ? d20 : d0.apply(this, arguments); };
      B.active = att; D.rules.startTurn(att);
      try { yield* fire(B.attack(att, tgt, a)); } finally { B.show = show0; D.d = d0; B.active = null; }
      yield 40;
    }
    function stageFor(u, r) {
      var a = blowFor(u, r), m = S.mate, nm = function (x) { return String(x.name || 'blow'); };
      if (a) return { say: 'Its ' + nm(a) + ' at the fighter, ' + (a.ranged ? 'from across the floor' : 'in its reach') + ': the blow lands.', go: function* () { if (standIn(u, a)) yield* blow(u, m, a); else { u.anim = r; u.animT = B.t; } } };
      if (r === 'flinch') return { say: "The fighter's blow at it: it flinches.", go: function* () { if (standIn(u, { reach: 5 })) yield* blow(m, u, m.weapon); } };
      if (r === 'stillflinch') return { say: "Standing as the robed woman, the fighter's blow at her: struck, she drops the disguise -- her Reveal after the flinch (battle.js hurt).", go: function* () { if (standIn(u, { reach: 5 })) { u.woken = false; u.acted = false; u.anim = 'idle'; yield 30; yield* blow(m, u, m.weapon); } } }; // (11-07, the art desk's ART-125 batch H)
      if (r === 'vanish' && u.invis) return { say: 'Its Invisible Passage, at will: it fades out of sight (its Vanish) -- in a fight, when no one is in its reach (ai.js).', go: function* () { u.anim = 'vanish'; u.animT = B.t; yield D.spr.duration(u.sheet, 'vanish') + 4; u.anim = 'idle'; } }; // (the green hag's, 11-15: the AI's choice brought it once in the gate's whole line-up)
      if (r === 'catch' && u.rockCatch) return { say: 'A stone hurled at it, the d20 pinned so the save holds: it catches it.', go: function* () { if (standIn(u, { ranged: true, range: [20, 60] })) { m.facing = B.faceTo(m, u); yield* blow(m, u, STONE, 20); } } };
      if (r === 'hide' && B.hide) return { say: 'Its Hide, the d20 pinned and a Stealth no eye beats: the row held while it stays hidden.', go: function* () {
        D.rules.startTurn(u); if (u.turn) u.turn.bonus = 1;
        var d0 = D.d, st0 = u.stealth; D.d = function (n) { return n === 20 ? 20 : d0.apply(this, arguments); }; u.stealth = 40;
        try { yield* fire(B.hide(u, true)); } finally { D.d = d0; u.stealth = st0; }
        yield 40; } };
      return null;
    }
    function* together(it) { // &beside: every figure on the floor in a row across the screen, the same row, the same facing, played at once and bare
      var r = it.row, n = S.foes.length;
      B.units = [S.mate].concat(S.foes);
      S.foes.forEach(function (w, k) { off(w); w.x = S.home[0] + k; w.y = S.home[1] - k; }); // (a square east and one north: the next one along the screen)
      D.grid.setup(D.grid.map, B.units);
      if (S.lastKind !== 'beside') { S.lastKind = 'beside'; D.iso.zoom = Math.max(S.zoom0, 2.4); }
      D.iso.lookAt(S.home[0] + (n - 1) / 2, S.home[1] - (n - 1) / 2, D.grid.map.gz(S.home[0], S.home[1]));
      card(it, 'Side by side, left to right: ' + S.foes.map(function (w) { return w.name; }).join(', ') + '.');
      yield 12;
      S.foes.forEach(function (w) { if (D.spr.anim(w.sheet, r)) { w.anim = r; w.animT = B.t; } });
    }
    function* play(it) {
      if (S.beside) { yield* together(it); return; }
      var u = it.u; S.upAt = null;
      B.units = [S.mate, u]; S.foes.forEach(function (w) { if (w !== u) off(w); }); off(u);
      var mt = S.mate; mt.x = S.home[0] - 2; mt.y = S.home[1] + 1; mt.facing = 6; mt.hp = mt.maxhp; mt.conds = {}; mt.dead = false; mt.ko = false; mt.faint = null; mt.anim = 'idle'; mt.animT = B.t; // (the fighter back where it stood, whole)
      D.grid.setup(D.grid.map, B.units);
      var r = it.row, at = r === 'clamp' || r === 'latched' ? S.mate : u; // (the camera on where it will be: on the fighter's head for those two)
      if (S.lastKind !== u.kind) { S.lastKind = u.kind; var sz = Math.max(u.size || 1, r === 'clamp' || r === 'latched' ? 1 : 0); D.iso.zoom = Math.max(S.zoom0, sz >= 3 ? 1.0 : sz === 2 ? 1.4 : 2.4); } // (a new creature, its own closeness; within one, the wheel's is kept)
      var up = (u.size || 1) >= 2 && at === u ? 0.5 : 0; // (a tall one: the camera half a square up the screen, so the head clears the card)
      D.iso.lookAt(at.x - up, at.y - up, D.grid.map.gz(at.x, at.y));
      var sg = B.one && !S.bare ? stageFor(u, r) : null; S.bare = false; // (the one gallery stages a row with what it is the look of: SHIFT+E plays it bare)
      card(it, sg ? sg.say + (S.real ? ' (the dice as they fall: F pins them)' : '') : B.one ? 'The row alone.' : null);
      if (sg) { yield 12; yield* sg.go(); return; }
      // (a row that loops or holds -- her walk, her sit, the lamia's Still -- is on the figure from the first tick: the beat of rest below stood it in its idle between
      // each of the card's five views, 12-08, Griz on Katarina: "keeps flashing to a standing idle, walk did too (keeps showing standing with her book)", and on the
      // lamia: "the lamia form is flashing in what i'm seeing..." -- off() above stands every figure in its idle, the lamia's lion; the cutter seat recut-1208)
      if (SH.HELD_ROWS.test(r) && !it.lying) { if (r === 'still' || r === 'roost' || r === 'braid') { u.woken = false; u.acted = false; } else { u.anim = r; u.animT = B.t; } }
      yield 12;
      if (it.lying) { u.conds.prone = true; yield Math.ceil(D.spr.duration(u.sheet, D.spr.proneRow(u.sheet)) * 1.2); u.hp = 0; u.dead = true; u.deadT = B.t; u.animT = B.t; } // (knocked flat, and destroyed where it lies: js/ui.js holds the pile at once)
      else if (r === 'hurt' && D.spr.anim(u.sheet, 'deathcollapse')) { u.conds.prone = true; S.upAt = B.t + 100; } // (its Fall is its knockdown alone, its death its own row: down and up again, the prone's way -- the skeleton's, 11-26)
      else if (r === 'hurt' || r === 'deathcollapse') { u.hp = 0; u.dead = true; u.deadT = B.t; u.anim = 'idle'; u.animT = B.t; }
      else if (r === 'prone') { u.conds.prone = true; S.upAt = B.t + 100; } // (down on its side, then up again by itself -- the input below keeps the clock, so a key is never lost)
      else if (r === 'still' || r === 'roost' || r === 'braid') { u.woken = false; u.acted = false; }
      else if (r === 'burrow') { u.under = true; u.anim = 'burrow'; u.animT = B.t; }
      else if (r === 'clamp' || r === 'latched') { S.mate.conds.attached = { by: u.id, dc: 13, head: r === 'clamp' }; B.mount(u, S.mate); }
      else if (u.anim !== r) { u.anim = r; u.animT = B.t; } // (a held row already on since the first tick runs on from there, not from its frame 1 again)
    }
    function* loop() {
      while (true) {
        var it = S.list[S.i];
        yield* play(it);
        var v = yield { rows: true };
        if (v === 'up' || v === 'down') { S.face = (S.face + (v === 'up' ? 1 : 7)) % 8; continue; } // (the same row, turned)
        if (typeof v === 'number' && v) S.i = ((S.i + v) % S.list.length + S.list.length) % S.list.length;
      }
    }
    return B;
  };
  var input0 = D.ui.input;
  D.ui.input = function (B, req) {
    if (!req.rows) return input0(B, req);
    var S = B.rowGallery; if (S && S.upAt && B.t >= S.upAt) { S.upAt = null; delete S.list[S.i].u.conds.prone; } // (prone's get-up: the same row played back, js/sprites.js S.proneRow)
    D.ui.camera(B);
    var I = D.input, v = I.repeat('right') ? 1 : I.repeat('left') ? -1 : I.repeat('up') ? 'up' : I.repeat('down') ? 'down' : I.pressed('a') || I.mouse.click ? 0 : null;
    if (v != null) { D.sfx(v === 0 ? 'confirm' : 'cursor'); B.answer(v); }
  };
  SH.setup = function (B) {
    B.showSeed0 = D.seed | 0; // (the fight's seed as the floor is set: every unit's own stream is read off it -- ONE STREAM A CREATURE, above)
    B.units.forEach(function (u) {
      if (u.cast && B.showCast) { watch(u); B.showTally[u.sheet] = B.showTally[u.sheet] || {}; B.showKind[u.sheet] = u.kind; B.showCast.sheets[u.sheet] = true; return; } // (THE CAST: the side's rows tallied too, held to the asked ones)
      if (u.side !== 'foe') return;
      u.show = true; u.maxhp = u.hp = u.hp * SH.HP; u.init = (u.init || 0) + 100; // (first in the order: its Still and Reveal before anyone wakes it)
      if (u.bound) u.bound = null; // (bound to water -- the spirit naga, `bound: '~'` -- on a dry test ground it never moved: let loose for the show, 10-08)
      watch(u);
      B.showTally[u.sheet] = B.showTally[u.sheet] || {}; B.showKind[u.sheet] = u.kind;
      if (D.spr.anim(u.sheet, 'still')) see(B, u, 'still'); // (shown from the start till its first turn: js/ui.js)
    });
    // (no torch: the room's own lamp is the light -- 10-02, Griz: "please pull the torch ... and have the test room light source be in the room")
    var inner = B.co;
    B.co = (function* () { var v; while (true) { var r = inner.next(v); poll(B); if (r.done) return r.value; v = yield r.value; } })();
  };
})();
