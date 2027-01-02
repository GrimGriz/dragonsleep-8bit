/* DEEP16 — the fight (proof 2): four heroes (+ a guest if the save has one) against two drow and a phase spider, on
   the grid, with the fuller rules: movement you can split round your action, one action, one bonus action if a
   feature gives one, one reaction a round, opportunity attacks, cover, flanking, one area spell, and END TURN one press
   away with anything unspent -- no prompt, no nag (Griz: "people end up with bonus actions available they end their
   turn without using"). The fight runs as a generator: it yields a number to wait, {fx} to let effects land, or an
   input request (the hero's turn, a reaction prompt) that the player answers. */
'use strict';
(function () {
  var D = window.D16, I = D.input, G = D.grid, RU = D.rules, FX = D.fx;
  var STEP_FRAMES = 8;

  function Battle(o) { this.o = o || {}; }
  D.Battle = Battle;

  // A big floor's bake is a pause of a second or more (10-04 night: a 60x46 2.3 s, a 90x70 5.3 s; Griz: "yes" to a baking frame): pushed, the fight says BAKING THE FLOOR for a
  // frame and enters on the next (core.js D.push reads `bakes`; update and draw carry the wait). Never on the bench, which calls enter itself; never without a screen
  Battle.BAKE_SQ = 1200;
  Battle.prototype.bakes = function () {
    if (this.o.bench || !D.ctx) return false;
    var F = this.o.fightDef || (typeof D.fight === 'function' ? D.fight(this.o.fight || 'gallery') : null), m = F && D.MAPS[F.map];
    return !!(m && m.rows && m.rows.length * m.rows[0].length >= Battle.BAKE_SQ);
  };
  Battle.prototype.bakingFrame = function (ctx) {
    var F = this.o.fightDef || (typeof D.fight === 'function' ? D.fight(this.o.fight || 'gallery') : null), m = F && D.MAPS[F.map];
    ctx.fillStyle = '#05040a'; ctx.fillRect(0, 0, D.W, D.H);
    D.text(ctx, 'BAKING THE FLOOR', D.W / 2, D.H / 2 - 10, '#e8d8a0', 'center');
    D.text(ctx, (m && m.name ? m.name.toUpperCase() + '  --  ' : '') + (m ? m.rows[0].length + ' by ' + m.rows.length + ' squares' : ''), D.W / 2, D.H / 2 + 4, '#9a94a8', 'center');
  };
  Battle.prototype.enter = function () {
    var F = this.fight = this.o.fightDef || D.fight(this.o.fight || 'gallery'), m = this.map = D.iso.load(D.MAPS[F.map]), self = this;
    // on the ladder: the four at the fight's level, by the 8-bit game's own rules (nothing read from a save).
    // Otherwise walk in from the save (the door's snapshot or the newest slot), or as the fixture: the entry card offers both
    // from the camp (js/camp.js): the four as the morning left them; copied, so RESTART starts from the camp again
    // inside the 8-bit game (js/embed.js, this.o.embed): the party it handed over, as it stood when the fight began
    if (this.o.data) this.from = { from: this.o.embed ? 'the 8-bit game' : this.o.house ? 'the road' : 'the camp', when: null, data: JSON.parse(JSON.stringify(this.o.data)) }; // (the road: THE SECOND GAME's house, js/house.js)
    else if (this.o.ladder || this.o.npc) this.from = { from: this.o.pocket ? 'the Pocket DM' : this.o.npc ? 'the class floor' : 'the ladder', when: null, data: D.save.fixture(Math.min(9, this.o.level || F.level)) }; // (the four stop at 9: a druid 12 on the class floor meets them at 9) (o.level: a fight's door or bench at another level -- ?fight=edifice&lvl=7, 10-05)
    else this.from = this.o.fixture ? { from: 'the fixture', when: null, data: D.save.fixture() } : D.save.load();
    // a story fight's own guests, made as the 8-bit game makes them (js/deep.js EV.guestSheet), where the party walking in brings none of that name: the Edifice's Pyro (10-05, Griz:
    // "Have pyro come out followed by the party"). Inside the 8-bit game the scene sends its own
    if (F.guests && !this.o.embed && this.from && this.from.data) { var gd = this.from.data; gd.guests = (gd.guests || []).slice(); F.guests.forEach(function (gid) { if (!gd.guests.some(function (g) { return (g.key || g.id) === gid; })) gd.guests.push(D.save.guest(gid)); }); }
    this.canSwap = !this.o.ladder && !this.o.npc && !this.o.embed && !this.o.house && (this.o.fixture || this.from.from !== 'the fixture'); // (the house's party is the save's: no swap for the fixture)
    var party = D.save.units(this.from.data, this.o.climb ? Object.assign({}, F, { looks: null }) : F); // the climb: Barley is Barley
    // the class floor (js/classes.js): a band of class NPCs instead of the four when asked (class against class), and on the bench
    // everyone on the party's side is run by the class tactics too (js/tactics.js); so in a watch (09-28h: ?npc=...&watch, and the
    // tester ladder, ?ladder&party=ours: "AI now, buttons later")
    var NB = this.o.npc;
    // (a word -- 'talmok:5:grown' -- or a spec the camp made up for the morning, js/camp.js o.ours; its id is the camp's)
    // (A BESTIARY BLOCK ON THE PARTY'S SQUARES, 2026-12-02, the soldiering seat -- Griz: "bench those groups against various groups of opponents"; his set-aside of 11-26,
    // "can a DM make a party (can you?) of Domion, sgt 2 foot and 2 draggers?": a word `foe:<kind>` in the class floor's band, the door's &side=, is that data/foes.js block
    // standing with the party and run by the AI, as dev/bench16.js mode=sides1126 seated one by hand -- not a fight's lent `ally`: it is the side itself, and the side
    // falls with the last of them)
    var selfNB = this;
    if (NB && NB.party) party = NB.party.map(function (w, i) { var fk = typeof w === 'string' && /^foe:/.test(w) ? w.slice(4) : null; if (fk) { if (!D.FOES[fk]) return null; var fu = selfNB.makeFoe({ id: 'p' + i + '-' + fk, kind: fk, side: 'party', at: [0, 0] }); if (fu) { fu.guest = true; fu.ally = false; fu.sideBlock = true; } return fu; } return D.npc.build(w, F.level, 'party', { id: typeof w === 'string' ? 'p' + i + '-' + String(w).split(':')[0].split('.')[0].split('+')[0] : w.id || ('p' + i + '-' + String(w.word || 'x').split(':')[0].split('.')[0].split('+')[0]) }); }).filter(Boolean); // (a `~` code or a `+item` word keeps a short id: js/classes.js NPC.spec, 10-02)
    if ((NB && (this.o.bench || this.o.watch)) || (this.o.watch && this.o.ladder)) party.forEach(function (u) { u.guest = true; if (!u.sideBlock) u.classAI = true; }); // (a block on the party's squares keeps its own AI, js/ai.js: 12-02) (and a ladder fight's &watch, 10-08: its four as the bench runs them)
    // the wizard's familiar, if the save has one and he is here (Find Familiar: js/familiar.js)
    var famData = this.o.familiar ? { flags: { familiar: this.o.familiar } } : NB ? null : this.from.data; // (the camp's pick for our four: o.familiar)
    // a rung's own familiar (data/fights.js `familiar`) when the save brings none: the Bat Swarms' bat on the four's wizard (10-02, Griz: "slap a familiar bat on
    // Aurdin (this is just ladder, 8bit folks should be leveled by then)") -- its blindsight in the roost's dark
    if (F.familiar && !NB && !(famData && famData.flags && famData.flags.familiar)) { var fwz = party.filter(function (w) { return w.cls === 'wizard'; })[0], FRM = window.DS.R.FAMILIARS && window.DS.R.FAMILIARS[F.familiar]; if (fwz && FRM) famData = { flags: { familiar: { kind: F.familiar, by: fwz.id, hp: FRM.hp } } }; }
    var fam = D.familiar && famData && D.familiar.unit(this, famData, party); if (fam) party.push(fam);
    // a familiar to each of a band (the class floor's &fam=owl,bat,...: js/classes.js npcFight, 10-01): the first keeps the one id
    (this.o.familiars || []).forEach(function (f, i) { var fu = D.familiar && D.familiar.unit(self, { flags: { familiar: f } }, party); if (fu) { fu.id = 'familiar' + (i || ''); party.push(fu); if (fu.master) fu.master.name += ' (' + window.DS.R.FAMILIARS[f.kind].name + ')'; } }); // (seven Wizard 5s told apart by their familiars)
    // (the Settling, 09-30: the 8-bit trigger that fired puts the lead on its own square -- embed.at -- and the rest beside him)
    // (a way in by name, 10-03: the Flooded Stair's 'rune' -- a hand on the mark, the party by it, the map's entryRune -- or 'ledge', waded in, its entry. The 8-bit scene says which
    // (this.o.embed.start, js/events.js S.mark and S.stair); ?keeperfight&start= and the bench pass this.o.start. A map without that list keeps its entry)
    var start = (this.o.embed && this.o.embed.start) || this.o.start || null, byStart = start && start !== 'ledge' ? m.def['entry' + start.charAt(0).toUpperCase() + start.slice(1)] : null;
    this.startAt = byStart ? start : null; // (the named start the party came in by, or none: the map's entry -- the Keeper's log and the probe read it)
    var entry = (this.o.embed && this.o.embed.at ? [this.o.embed.at] : (byStart || F.entry || m.def.entry)).slice(); this.entrySq = entry;
    // the ways out (LEAVE THE FIGHT): every square on an open edge of the map you can stand on (a road running on, the mouth
    // the party came in by), and a map's named doors (`doors`: the inn's); a map closed all round keeps the way in
    // riders (a fight's scenery figures: the wagon's glamoured children, the team in its traces): drawn where they stand,
    // never in the fight. `foot` [w, h] for a big one (a horse is 2 x 1), `blocks` holds its squares, `team` startles when the run begins
    this.riders = (F.riders || []).map(function (r) { return { x: r.at[0], y: r.at[1], sheet: r.sheet, after: r.after, facing: r.facing || 0, gz: r.gz || 0, foot: r.foot || [1, 1], team: !!r.team, anim: 'idle', animT: 0 }; });
    (F.riders || []).forEach(function (r) { if (!r.blocks) return; var f = r.foot || [1, 1]; for (var j = 0; j < f[1]; j++) for (var i = 0; i < f[0]; i++) { var s = m.at(r.at[0] + i, r.at[1] + j); if (s) { if (!s.teamHeld) s.teamHeld = { walk: s.walk }; s.walk = false; } } });
    // the lone investigator (the 8-bit wagon night's INVESTIGATE, this.o.embed.solo): one hero in the yard; the rest come out
    // of the inn at round this.o.embed.join (the 8-bit battle's `join`), onto the squares by the door
    var solo = this.o.embed && this.o.embed.solo;
    var out = solo && party.some(function (u) { return u.id === solo; }) ? party.filter(function (u) { return u.id !== solo; }) : [];
    this.reserve = out.filter(function (u) { return u.hp > 0; });
    this.stayed = out.filter(function (u) { return u.hp <= 0; }); // (one already down stays in the inn: embed.js still reports them)
    party = party.filter(function (u) { return out.indexOf(u) < 0; });
    this.exits = [];
    for (var ey = 0; ey < m.h; ey++) for (var ex = 0; ex < m.w; ex++) { var es = m.at(ex, ey); if (es && es.walk && (ex === 0 || ey === 0 || ex === m.w - 1 || ey === m.h - 1)) this.exits.push([ex, ey]); }
    (m.def.doors || []).forEach(function (q) { self.exits.push(q); });
    if (!this.exits.length) this.exits = entry.slice();
    // more of them than the map has entry squares (the 8-bit game's guests: the nest's Halldor and his four) stand on the
    // nearest free squares behind the first
    var seat = {};
    party.forEach(function (u, i) {
      if (u.riding) return; // (the familiar rides its wizard: js/familiar.js)
      var e = entry[i];
      if (!e || seat[e[0] + ',' + e[1]]) {
        var bd = Infinity, e0 = entry[0];
        for (var y = 0; y < m.h; y++) for (var x = 0; x < m.w; x++) {
          var q = m.at(x, y); if (!q || !q.walk || seat[x + ',' + y]) continue;
          var dd = Math.max(Math.abs(x - e0[0]), Math.abs(y - e0[1])) + (y < e0[1] ? 0.5 : 0) + 0.01 * Math.hypot(x - e0[0], y - e0[1]);
          if (dd < bd) { bd = dd; e = [x, y]; }
        }
      }
      seat[e[0] + ',' + e[1]] = 1; u.x = e[0]; u.y = e[1]; u.facing = 5;
    });
    // inside the 8-bit game, the 8-bit scene's own foes (this.o.embed.enemies, Battle.roster), or only those still out there
    // (this.o.embed.only: the chase's road fights)
    // (a fight with its own cast -- `ownCast`: the Skylights, named and scripted, its waves by id -- keeps it inside the 8-bit game too; the 8-bit's list pays the XP on a win
    // (js/embed.js marks the whole list dead). 10-05 night: the 8-bit's two stone giants found one spot of their kind, and Steinarr -- his own kind -- never came)
    var only = this.o.embed && this.o.embed.only, list = this.o.embed && !F.ownCast && this.o.embed.enemies;
    // (a spot `listOnly` is a seat for a sent list's men and not fielded by the fight's door alone -- the Snoot's wagon's own guard, 11-25: data/fights.js snootwagon)
    var foes = (list ? this.roster(F.foes || m.def.foes, list, m, party) : (F.foes || m.def.foes).filter(function (f) { return (!only || only.indexOf(f.kind) >= 0) && !f.listOnly; }))
      .map(function (f) { return self.makeFoe(f); });
    // (a word that names no class and no named one may name a creature of the bestiary, data/foes.js: ?npc=hyena,hyena,hyena&vs=bard&lvl=3 --
    // the Pocket DM's monsters dropped in, 09-30, first for Hideous Laughter's hyena)
    var missed = [], LURK = { grick: 1, roper: 1, darkmantle: 1, xorn: 1, grimlock: 1, cube: 1, gelatinouscube: 1 }; // (the natural lurkers: the ones the story fights start hidden -- Griz 10-04, the Pocket DM's did not)
    if (NB && NB.foes && NB.foes.length) foes = this.seatBand(NB.foes.map(function (w, i) { var fid = 'f' + i + '-' + String(w).split(':')[0]; var b = D.npc.build(w, F.level, 'foe', { id: fid }) || (typeof w === 'string' && D.FOES[w] ? self.makeFoe({ id: fid, kind: w, hidden: !!LURK[w] }) : null); if (!b) missed.push(String(w)); else b.rword = w; return b; }).filter(Boolean), m, party);
    if (missed.length) console.warn('DEEP16: not a class or a bestiary monster: ' + missed.join(', '));
    if (NB && this.o.foeAt) foes.forEach(function (u, i) { var p = self.o.foeAt[i]; if (p) { u.x = p[0]; u.y = p[1]; } }); // (the class floor's &foeat= and &partyat=: js/classes.js npcFight)
    if (NB && this.o.partyAt && party[0]) { party[0].x = this.o.partyAt[0]; party[0].y = this.o.partyAt[1]; }
    // (&hang=<ft> with &foeat=: each climber set on its square starts clinging that high up the face behind it -- the face one square up y, else up x -- as mode=cling1208 stages it; a show of
    // the cling row and the wall bite, which no fight brings about by luck. 12-09, the card seat cards-1209, for his "not all climbers, but spiders for sure" cards)
    if (NB && this.o.hangTest > 0 && this.o.foeAt) foes.forEach(function (u, i) { var p = self.o.foeAt[i], st = m.def.step || 1, n = Math.max(1, Math.round(self.o.hangTest / 2.5)); if (!p || !u.climbs) return; [[0, -1], [-1, 0]].some(function (d) { var fx = p[0] + d[0], fy = p[1] + d[1]; if (!m.at(fx, fy) || m.gz(fx, fy) - m.gz(p[0], p[1]) <= n * st) return false; u.hang = { face: [fx, fy], foot: [p[0], p[1]], z: m.gz(p[0], p[1]) + n * st }; return true; }); });
    // A MAP'S PERCHES (12-10, the seat wallmap-1210 -- the Crawling Walls, data/maps.js crawlwalls; Griz: "slap together a new map for all the wall-crawler moves to happen on"):
    // a map's `perches: [[x, y, ft], ...]` -- the foot square and the height -- each of the fight's foes with Spider Climb, one square wide, starts clinging on the next free one,
    // that high up the face behind it (north, else west: the faces the camera shows), `perched` -- it holds the wall till someone comes under it (js/ai.js AI.turn). A door that
    // seats the foes itself (&foeat=) is left as it says; its &hang= on such a map is a perch too
    if (m.def.perches && !(this.o.foeAt && this.o.foeAt.length)) (function () {
      var st = m.def.step || 1, taken = {}; party.concat(foes).forEach(function (u) { taken[u.x + ',' + u.y] = 1; });
      foes.forEach(function (u) {
        if (!u.spiderClimb || !u.climbs || (u.size || 1) > 1 || u.hang) return;
        m.def.perches.some(function (p) {
          var n = Math.max(2, Math.round(p[2] / 2.5)), sq = m.at(p[0], p[1]); if (taken[p[0] + ',' + p[1]] || !sq || !sq.walk) return false;
          return [[0, -1], [-1, 0]].some(function (d) { var fx = p[0] + d[0], fy = p[1] + d[1], fq = m.at(fx, fy); if (!fq || !fq.open || m.gz(fx, fy) - m.gz(p[0], p[1]) <= n * st) return false; delete taken[u.x + ',' + u.y]; taken[p[0] + ',' + p[1]] = 1; u.x = p[0]; u.y = p[1]; u.hang = { face: [fx, fy], foot: [p[0], p[1]], z: m.gz(p[0], p[1]) + n * st }; u.perched = true; u.hidden0 = false; return true; });
        });
      });
    })();
    if (m.def.perches && this.o.foeAt && this.o.foeAt.length) foes.forEach(function (u) { if (u.hang && u.hang.face && u.spiderClimb) u.perched = true; });
    if (NB && this.o.runes) this.seatRunes(foes, this.o.runes, m, party); // (the DM's runes: each unit where he laid it, its posture on each -- Battle.seatRunes, js/runes.js)
    if (this.o.embed && this.o.embed.revealed) foes.forEach(function (u) { u.hidden0 = false; }); // (seen coming: the roper under the ledger-lamp)
    var lent = (F.allies || []).map(function (f) { return self.makeFoe(Object.assign({ side: 'party', ally: true }, f)); }); // (ours for the fight, the brute's to run: the Skylights' stable fighters up the south road, the garrison behind the hatch -- 10-05)
    foes.forEach(function (u) { if (u.roofHang) u.fz = u.roofHang * (m.def.step || 10); }); // (hung from the roof: js/highway2.js HW.hangRoper)
    this.units = party.concat(foes, lent);
    if (D.constructs && D.constructs.seatOwn) D.constructs.seatOwn(this); // (a shield guardian's amulet on its master, a fight's own `master`: js/constructs.js, 12-02)
    // (11-10, his record of 11-09: Talmok on each side, and the cards read "R1 Talmok > Talmok  Battleaxe" -- a foe that has the name of one of ours is "(foe)" on every card
    // and in the record; fname: its own name on the cards, not the bestiary's short one -- shortName)
    var ourNames = party.map(function (u) { return u.name; }); foes.forEach(function (u) { if (u.name && ourNames.indexOf(u.name) >= 0) { u.name += ' (foe)'; u.fname = true; } });
    if (this.o.flyTest) party.forEach(function (u) { if (!u.familiar) u.flies = true; }); // (&fly: the testing room's wings for the party -- flight at a height, 10-08)
    if (this.o.wieldTest && window.DS.DATA.items[this.o.wieldTest] && window.DS.DATA.items[this.o.wieldTest].weapon) { var hwT = party.filter(function (u) { return !u.familiar && u.src && u.src.equip; })[0]; if (hwT) { hwT.src.equip.weapon = this.o.wieldTest; hwT.weapon = D.save.weaponOf(hwT.src); } } // (&wield=<item>: the first hero's main hand, the testing room's -- the eyes door of the quiver's count, 12-02 evening)
    if (this.o.fearTest && foes[0]) { var hfT = party.filter(function (u) { return !u.familiar; })[(+this.o.fearTest || 1) - 1]; if (hfT) hfT.conds.frightened = { by: foes[0].id }; } // (&afraid=<n>: the nth hero frightened of the first foe -- the testing room's, 10-29: the squares the fear refuses, js/ui.js fearSquares)
    if (this.o.spellsTest) party.forEach(function (u) { if (!u.known || !u.slots) return; String(this.o.spellsTest).split(',').forEach(function (id) { if (D.SPELLS && D.SPELLS[id] && u.known.indexOf(id) < 0) u.known.push(id); }); }, this); // (&spells=fly,...: the testing room's casters given those spells to try -- 10-08)
    // (&legend and &breath=cold|fire|lightning|stone: the testing room's first foe made legendary -- three actions, a blow and Detect, three Legendary Resistances -- or given a breath,
    // the winter wolf's, a red's, a blue's, the gorgon's numbers; the rules before the monsters that use them, js/traits.js, 10-08)
    // (&mine: on our first hero instead, played by hand -- the ring's BREATH and the legendary ask, 10-15)
    var f0T = this.o.mineTest ? party.filter(function (w) { return !w.familiar; })[0] : foes[0], brT = this.o.breathTest && { cold: { name: 'Cold Breath', shape: 'cone', ft: 15, ab: 'dex', dc: 12, dice: '4d8', type: 'cold', recharge: 5 }, fire: { name: 'Fire Breath', shape: 'cone', ft: 15, ab: 'dex', dc: 13, dice: '7d6', type: 'fire', recharge: 5 }, lightning: { name: 'Lightning Breath', shape: 'line', ft: 30, ab: 'dex', dc: 12, dice: '4d10', type: 'lightning', recharge: 5 }, stone: { name: 'Petrifying Breath', shape: 'cone', ft: 30, ab: 'con', dc: 13, stone: true, recharge: 5 } }[this.o.breathTest];
    if (f0T && brT) f0T.breath = brT;
    if (this.o.shakenTest) party.forEach(function (w) { if (!w.familiar) (w.conds = w.conds || {}).fearScale = { n: 1, by: foes[0] && foes[0].id, dc: 13 }; }); // (by: the fear's source, their first foe -- with none standing the scale lapses, js/traits.js fearKeep) // (&shaken: our heroes start shaken, the fear scale's first step -- its -2 on the checks to be seen, 10-15)
    if (this.o.gazeTest && foes[0]) foes[0].gaze = { range: 30, dc: 12, ab: 'con', stone: true, mirror: true, title: 'THE BASILISK GAZE' }; // (&gaze: the basilisk's Petrifying Gaze on their first foe, its reflection too -- the testing room's, 10-15)
    if (f0T && this.o.legendTest) { var mkT = this.o.mineTest ? 'weapon' : Object.keys(f0T.attacks || {}).filter(function (k) { return !f0T.attacks[k].ranged; })[0]; f0T.legendary = { n: 3, acts: [{ name: 'A Swipe', cost: 1, atk: mkT }, { name: 'Detect', cost: 1, detect: true }] }; f0T.legendaryResist = 3; }
    // the pack: DEEP16 lends every ladder and climb party a crossbow and bolts (save.js armoury); inside the 8-bit game the party
    // carries only what it brought (Griz, 09-27: "unless the players bring crossbows/range, they shouldn't have one")
    var pack = JSON.parse(JSON.stringify(this.o.pack || this.from.data.inv || [])).map(function (s) { return Array.isArray(s) ? { id: s[0], n: s[1] } : s; }); // (o.pack: the Pocket DM's party pack, 10-17)
    // (NO LOANS, 11-10 -- Griz: "just pull the lends straight out and have the doors put stuff in the pack if they need to?", then "yes": the fight lends nothing. A door that
    // wants the crossbow, the bolts, the arrows and the rope puts them in its own pack -- the ladder's, the class floor's, ?fight= and the shows' party is the fixture's,
    // armed by save.js SV.fixture (SV.armoury); the Pocket DM's party carries what the table owns, its kit's ammunition given at MAKE -- js/pocket.js)
    this.inv = pack;
    (this.o.itemsTest || []).forEach(function (s) { var st = self.inv.filter(function (x) { return x.id === s[0]; })[0]; if (st) st.n = s[1]; else self.inv.push({ id: s[0], n: s[1] }); }); // (the class floor's &items=: js/classes.js npcFight)
    // (a class hero's second weapon is no longer put in the fight's pack (10-01c, the rogue's shortbow): it is carried -- EQUIP offers it as the hero's own and a swap
    // trades the two, gearOptions and swapGear below -- 11-10, the loans pulled)
    // (AN ALT FROM THE PACK, 11-10 -- his "4 - build", on his note of 11-09 "thrown weapons from the pack": EQUIP's ALT row, js/menu.js, the sheet's altPack): the thrown weapon
    // chosen is thrown from the pack's own stack, its kit's own first when it is the same weapon (u.alt.count, Battle.thrownLeft), at the item's own range (content/items.json
    // `thrown`, the SRD's property); none in the pack and none of its own, none to throw. Not lent: it is the pack's
    if (!this.o.embed) { var inv1 = this.inv; party.forEach(function (u) { var a = u.alt, it = a && u.src && u.src.altPack && window.DS.DATA.items[a.id], wd = it && it.weapon; if (!wd || u.side !== 'party') return; var rng = wd.thrown || ((wd.props || []).indexOf('thrown') >= 0 ? wd.range : null) || (D.npc.THROWN || {})[a.id]; if (!rng) return; a.ranged = true; a.thrown = true; a.range = rng.slice(); if (wd.versatile && a.dice === wd.versatile) a.dice = wd.dmg; if (u.src.altOwn !== a.id) a.count = 0; else if (a.count == null) a.count = 1; var stk = inv1.filter(function (s) { return s.id === a.id; })[0]; if (stk) a.stack = stk; }); }
    this.units.forEach(function (u) { u.anim = 'idle'; u.animT = 0; u.flash = 0; u.reaction = 1; delete u.ready; u.conds = u.conds || {}; if (u.hp <= 0 && u.side === 'party') u.ko = true; if (u.hidden0) u.conds.hidden = true; });    G.setup(m, this.units); // (delete u.ready: no Ready rides in from the last fight -- 11-24, the 11-22 desk's find 4, his "ettercap fight - pre-initiative lymen still ready")
    this.ropes = ((m.def && m.def.ropes) || []).map(function (r) { return { at: [r[0], r[1]], foot: [r[2], r[3]], hp: 2, fixed: true }; }); // (a map's ropes; a Rope & Grapple adds its own: grid.js G.ropeOn, exec 'rope')
    this.torchBarrel = m.def && m.def.torchBarrel ? m.def.torchBarrel.slice() : null; // (the Edifice's barrel of torches behind the houses south of the street: a lit torch for anyone beside it with a hand for one, free, endless -- 10-05 night, Griz; exec 'barreltorch')
    this.ropeBucket = m.def && m.def.ropeBucket ? m.def.ropeBucket.slice() : null; // (Fountain Street's bucket: a Rope & Grapple for anyone beside it, free, one a turn, endless -- 10-04 night, Griz; exec 'bucketrope')
    this.passages = ((m.def && m.def.passages) || []).map(function (p) { return { at: [p[0], p[1]], to: [p[2], p[3]], name: p[4] || 'the door' }; }); // (a door and its far side: the Edifice's vault to the roof -- 10-04 night, Griz: "Front doors possible?"; exec 'passage')
    // shut unless the fight opens them (Griz, 10-04 night: "that works, but turned off by default"): the fight's `passages: true`, the battle's option, the 8-bit's embed, or `&doors` on the URL
    this.passagesOpen = !!(F.passages || this.o.passages || (this.o.embed && this.o.embed.passages) || /[?&]doors\b/.test(location.search));
    m.doorsOpen = this.passagesOpen; // (the doors drawn: shut unless the passages are open -- iso.js draws a door square's open canvas while this is set; Battle.arrive opens them as the party comes out)
    if (D.walls && D.walls.seatConjured) D.walls.seatConjured(this); // (an elemental conjured at the camp walks in beside its caster: js/walls.js)
    // torchdark (09-28): dark ground -- the fight's own word, else the 8-bit map's `dark` when the fight is fought from there
    // (js/embed.js), else the grid map's -- and the lights the place keeps (a lamp, a fire, a glow: [x, y, r, color, dimOnly]);
    // a torch the party walked in holding (the 8-bit field's, or the camp's A TORCH IN HAND) is in that hero's hand from the first round
    this.dark = F.dark != null ? !!F.dark : (this.o.embed && this.o.embed.dark != null) ? !!this.o.embed.dark : !!m.def.dark;
    this.lights = (F.lights || m.def.lights || []).map(function (l, i) { return { id: 'map' + i, kind: 'map', x: l[0], y: l[1], bright: l[4] ? 0 : l[2], dim: l[2], color: l[3] || 'gold', flame: !l[3] || l[3] === 'gold' || l[3] === 'fire' }; });
    var torchBy = (this.o.embed && this.o.embed.torch) || this.o.torch, torchKind = (this.o.embed && this.o.embed.torchKind) || this.o.torchKind || 'torch';
    // (a lantern walked in under a roost has its hood down: dim 5 ft, and the roof sleeps -- RULED 09-29)
    // (the Ledger-Lamp, 09-30, walks in as a lantern with its own id: torchKind 'ledgerlamp'. If nobody can take it up -- the bearer is down, or his hands are full -- it is
    // put in the pack, and the seam hands it back to the 8-bit game's: a lantern is never lost)
    if (torchBy) {
      var torchHeld = false;
      // (a hand for it as js/light.js L.handForLight has it since 10-05 -- a two-hander carries it in one, and it falls when he swings: Griz, "two handers holding a torch that
      // drops when they attack". The walk-in asked for a hand free, and a two-hander's lamp went to the pack -- found 11-19 when Talmok took up his greataxe off the sand)
      this.units.forEach(function (u) { if (u.id === torchBy && u.side === 'party' && u.hp > 0 && D.light.handForLight(u)) { u.torch = D.light.isLantern(torchKind) ? D.light.make(torchKind, !!F.roost) : { lit: true }; D.light.regrip(u); torchHeld = true; } });
      if (!torchHeld && D.light.isLantern(torchKind)) { var lp = this.inv.filter(function (s) { return s.id === torchKind; })[0]; if (lp) lp.n++; else this.inv.push({ id: torchKind, n: 1 }); this.lampReturned = torchKind; }
    }
    // the sides the AI runs walk in lit where they need it (11-13, Griz 09-29: "the various participants should already be holding torch, lantern, or someone glowing with
    // Light as logical" -- js/aidark.js AD.prelight: the foes, and a band of ours the AI runs; never the player's own four)
    if (D.aidark) D.aidark.prelight(this);
    // strung webs a fight starts with (Web Gulch, the nest): difficult ground for all but the web-walkers, and a hazard (RULED 09-30,
    // Griz: "for purposes of Pocket GM Horizon goal best to use the hazard people will expect"): entering them the first time in a
    // turn, or starting a turn in them, DEX or restrained; an action's STR check tears free -- the SRD Web spell's shape (magic.js
    // webCatch, breakFree), at the DC of whatever spun them (the map's webDC: the ettercap's 11, a giant spider's 12). Fire burns them
    var webs = F.webs || m.def.webs;
    this.webs = webs ? [{ by: 'the ground', sq: webs.slice(), dc: F.webDC || m.def.webDC || 11, ground: true }] : [];
    // a Ring of Binding (the lake: fight.ring { hero, rounds, con }): its wearer saves CON better, and on the named rounds
    // the thing in the water must turn on them (ai.js brute)
    this.taunt = null; this.intro = (this.o.embed && this.o.embed.revealed && F.introSeen) || F.intro;
    var ring = F.ring;
    // inside the 8-bit game the ring is whoever wears it, standing (its S.lakeFight), and its +3 is already in their saves
    // (the 8-bit R.saveBonus); nobody wearing it, no taunt, and the card says so (fight.introNoRing)
    if (ring && this.o.embed) {
      var wr = party.filter(function (u) { return u.hp > 0 && u.src && DS.R.wears(u.src, 'ringofbinding'); })[0]; // (either ring hand, 10-06)
      ring = wr ? Object.assign({}, ring, { hero: wr.id, con: 0 }) : null;
      this.intro = wr ? (F.introRing || F.intro).replace('{ring}', wr.name) : F.introNoRing || F.intro;
    }
    if (ring) { var rw = party.filter(function (u) { return u.id === ring.hero; })[0]; if (rw) { rw.saves = Object.assign({}, rw.saves); rw.saves.con += ring.con || 0; rw.ring = true; this.taunt = { u: rw, rounds: ring.rounds, why: ring.why }; } }
    FX.clear();
    this.t = 0; this.cards = []; this.round = 0; this.order = []; this.active = null;
    this.tool = 'move'; this.cursor = { x: 5, y: 10 }; this.req = null; this.wait = 0; this.waitFx = false; this.result = null;
    D.iso.lookAt(5, 10);
    this.co = this.run();
    D.battle = this;
    // the fight's own sheets before its first frame, and what it may call on later fetched behind (10-03, the lazy sheets: Battle.sheets);
    // the spell gallery wants every creature a spell may call, so it has them all coming
    var want = this.sheets();
    D.spr.gate(this, want.now);
    D.spr.prefetch(want.soon);
    if (this.o.gallery) D.spr.ensureAll();
    if (F.arrive) this.offstage(); // (they walk in after the entry card: Battle.arrive -- their sheets are already asked for)
  };
  // the sheets a fight draws (10-03): `now`, what stands on the field as it opens -- every unit's figure (those still in the inn too),
  // a rider's, the scenery's -- which its first frame waits for; `soon`, what it may bring on later: the figure a split or a win swaps
  // in, a druid's wild shapes, the creatures its casters' spells call (the summons' pools, Polymorph's beasts, a conjured elemental, the
  // familiars, Guardian of Faith's guard), fetched behind it at low priority. One missed here is fetched as it is first drawn (js/sprites.js S.draw)
  Battle.prototype.sheets = function () {
    var now = [], soon = [], kinds = [], add = function (to, n) { if (n && to.indexOf(n) < 0) to.push(n); };
    var all = this.units.concat(this.reserve || [], this.stayed || []);
    all.forEach(function (u) { add(now, u.sheet); add(now, u.rider); add(soon, u.small); (D.spr.unders ? D.spr.unders(u.sheet) : []).forEach(function (n) { add(now, n); }); }); // (a sheet's `under` sheets stand with it: Barley's walk on barley_p0, 10-20)
    (this.riders || []).forEach(function (r) { add(now, r.sheet); add(soon, r.after); });
    var kind = function (k) { if (k && kinds.indexOf(k) < 0) kinds.push(k); };
    all.forEach(function (u) {
      if (u.cls === 'druid' && D.features && D.features.beastsFor) D.features.beastsFor(u).forEach(kind);
      (u.known || []).concat(u.prepared || []).forEach(function (id) {
        var SM = D.SUMMON && D.SUMMON[id];
        if (SM && SM.fixed) Object.keys(SM.fixed).forEach(kind);
        else if (SM && D.pool) D.pool(SM.type, Math.max.apply(null, SM.options.map(function (o) { return o[1]; }))).forEach(function (p) { kind(p.kind); });
        if (id === 'polymorph' && D.pool) D.pool('beast').forEach(function (p) { kind(p.kind); });
        if (id === 'conjureelemental' && D.walls && D.walls.elementals) D.walls.elementals().forEach(kind);
        if (id === 'guardianoffaith') kind('guard');
        if (id === 'findfamiliar') Object.keys(D.FOES).forEach(function (k) { if (/^fam_/.test(k)) kind(k); });
      });
    });
    if (((this.fight && this.fight.arrive && this.fight.arrive.waves) || []).some(function (wv) { return wv.flee; })) Battle.FOLK.forEach(kind); // (the street's people a wave sends running: Battle.townsfolk, 10-27)
    kinds.forEach(function (k) { add(soon, D.FOES[k] && D.FOES[k].sheet); ((D.FOES[k] || {}).looks || []).forEach(function (n) { add(soon, n); }); }); // (every look a kind may be called in: the skeleton's two, Battle.lookOf)
    return { now: now, soon: soon.filter(function (n) { return now.indexOf(n) < 0; }) };
  };

  // the 8-bit game's monster ids where DEEP16's kinds differ (its drow are DEEP16's drowlings; its blade-captain, DEEP16's drow)
  var KIND8 = { drow: 'drowling', drowcaptain: 'drow' };
  D.kind8 = function (id8) { return KIND8[id8] || id8; };
  D.id8 = function (kind) { var k = Object.keys(KIND8).filter(function (i) { return KIND8[i] === kind; })[0]; return k || (KIND8[kind] ? null : kind); }; // (and back: our kind's 8-bit id -- none for a kind that is only the 8-bit's name for another)
  // the fight inside the 8-bit game (RULED 09-28, Griz: the 8-bit's list): the foes the 8-bit scene sends, sized there for
  // the party and its guests (EV.guestWeight: Pyro is worth two), each on the fight's own spot for its kind; one the fight
  // has no spot for is set down on the nearest free square beside one of its kind (hidden or in the rock as that one is),
  // else beside the fight's first foe. Spots nobody takes stay empty. Each carries its place in the 8-bit list (i8), so
  // js/embed.js knows which 8-bit foe died or got away
  Battle.prototype.roster = function (spots, list, m, party) {
    var used = [], taken = {}, out = [], extra = [];
    function mark(x, y, s) { for (var j = 0; j < s; j++) for (var i = 0; i < s; i++) taken[(x + i) + ',' + (y + j)] = 1; }
    party.forEach(function (u) { mark(u.x, u.y, 1); });
    list.forEach(function (id8, n) {
      var kind = D.kind8(id8);
      if (!D.FOES[kind]) { console.warn('DEEP16: no foe for the 8-bit game\'s ' + id8); return; }
      var seat = D.FOES[kind].seatAs || kind; // (a look of another kind takes that kind's spots: the Gray Keeping's gnolls, data/foes.js gnollgray -- 10-15)
      for (var j = 0; j < spots.length; j++) if (used.indexOf(j) < 0 && spots[j].kind === seat) { used.push(j); out.push(Object.assign({}, spots[j], { i8: n, kind: kind })); mark(spots[j].at[0], spots[j].at[1], D.FOES[kind].size || 1); return; }
      extra.push({ kind: kind, i8: n });
    });
    var nth = {};
    extra.forEach(function (e) {
      // (beside each spot of its kind in turn: five phase spiders out of three walls, not two out of one)
      var d = D.FOES[e.kind], s = d.size || 1, likes = spots.filter(function (p) { return p.kind === (d.seatAs || e.kind); });
      var like = likes.length ? likes[(nth[e.kind] = (nth[e.kind] || 0) + 1) % likes.length] : null;
      var at = (like || spots[0] || { at: [Math.floor(m.w / 2), 2] }).at, best = null, bd = Infinity;
      for (var y = 0; y < m.h; y++) for (var x = 0; x < m.w; x++) {
        var ok = true;
        for (var j = 0; j < s && ok; j++) for (var i = 0; i < s && ok; i++) { var q = m.at(x + i, y + j); ok = !!(q && q.walk && !taken[(x + i) + ',' + (y + j)] && (!d.bound || q.ch === d.bound)); }
        if (!ok) continue;
        var dd = Math.max(Math.abs(x - at[0]), Math.abs(y - at[1])) + 0.01 * Math.hypot(x - at[0], y - at[1]);
        // (not in the party's lap: a square beside a hero costs as if it were three further off)
        if (party.some(function (u) { return Math.abs(u.x - x) <= s && Math.abs(u.y - y) <= s; })) dd += 3;
        if (dd < bd) { bd = dd; best = [x, y]; }
      }
      if (!best) { console.warn('DEEP16: no room for the 8-bit game\'s ' + e.kind); return; }
      mark(best[0], best[1], s);
      var hidden = like ? like.hidden : spots.length && spots.every(function (p) { return p.hidden; });
      out.push({ id: e.kind + '-' + e.i8, kind: e.kind, at: best, hidden: !!hidden, ethereal: !!(like && like.ethereal), under: !!(like && like.under), i8: e.i8 });
    });
    return out.sort(function (a, b) { return a.i8 - b.i8; });
  };

  // a band of class NPCs across the floor from the party: the free squares farthest north, spread a square apart
  Battle.prototype.seatBand = function (band, m, party) {
    var taken = {}, pts = [];
    party.forEach(function (u) { taken[u.x + ',' + u.y] = 1; });
    for (var y = 0; y < m.h; y++) for (var x = 0; x < m.w; x++) { var q = m.at(x, y); if (q && q.walk) pts.push([x, y]); }
    // only where a walk reaches the party: a pocket sealed off -- the North Cut's back row behind its crate wall, where Halldor's unit hides in the story -- seats no one
    // (10-13, the maps §2b: the Visiting Barbarian stood there nine rounds, "paces: it cannot get at anyone"; Griz: "row of stalagmites block the row farthest from party spawn")
    var reach = {}, fr = party.map(function (u) { return [u.x, u.y]; }).filter(function (p) { var q = m.at(p[0], p[1]); return q && q.walk; });
    fr.forEach(function (p) { reach[p[0] + ',' + p[1]] = 1; });
    while (fr.length) { var p0 = fr.shift(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var nx = p0[0] + d[0], ny = p0[1] + d[1], k = nx + ',' + ny, q = m.at(nx, ny); if (!reach[k] && q && q.walk) { reach[k] = 1; fr.push([nx, ny]); } }); }
    var reached = pts.filter(function (p) { return reach[p[0] + ',' + p[1]]; });
    if (reached.length) pts = reached;
    var cx = (m.w - 1) / 2;
    pts.sort(function (a, b) { return a[1] - b[1] || Math.abs(a[0] - cx) - Math.abs(b[0] - cx); });
    // (a Large or Huge one needs its whole footprint on open ground, and none of it taken: the Pocket DM seats the bestiary here too -- 10-02)
    var fits = function (u, p, loose) {
      var s = u.size || 1;
      for (var j = 0; j < s; j++) for (var i = 0; i < s; i++) { var q = m.at(p[0] + i, p[1] + j); if (!q || !q.walk || taken[(p[0] + i) + ',' + (p[1] + j)]) return false; }
      if (loose) return true;
      for (var jj = -1; jj <= s; jj++) for (var ii = -1; ii <= s; ii++) if (taken[(p[0] + ii) + ',' + (p[1] + jj)]) return false;
      return true;
    };
    band.forEach(function (u) {
      var at = pts.filter(function (p) { return fits(u, p, false); })[0] || pts.filter(function (p) { return fits(u, p, true); })[0] || pts.filter(function (p) { return !taken[p[0] + ',' + p[1]]; })[0];
      if (!at) return;
      u.x = at[0]; u.y = at[1]; u.facing = 1;
      var s = u.size || 1; for (var j = 0; j < s; j++) for (var i = 0; i < s; i++) taken[(at[0] + i) + ',' + (at[1] + j)] = 1;
    });
    return band;
  };
  // THE DM'S RUNES AT PLAY (11-10, runes seat A; js/runes.js, the plan's step 4): each rune's members on the squares the DM laid them -- the square he set where its whole
  // footprint stands free on ground it can hold and a walk from the party reaches it (seatBand's reach), else the nearest such to the rune -- at the rune's height when he laid
  // every member aloft (u.fz: his 11-10 "else that's the altitude that binding group starts at"), facing as he turned them, and each with the rune's posture. THE SEAM with runes
  // seat B (the postures in js/ai.js and js/tactics.js): u.post = { kind: 'stand'|'ambush'|'patrol'|'defend', at: [x, y], to: [x, y] (patrol's second square, or defend's
  // ward), r: ft }. A foe no rune names keeps the square seatBand gave it
  Battle.prototype.seatRunes = function (foes, runes, m, party) {
    var used = [], taken = {}, reach = {}, step = (m.def && m.def.step) || 10, out = [], mems = [];
    var mark = function (u, x, y) { var s = u.size || 1; for (var j = 0; j < s; j++) for (var i = 0; i < s; i++) taken[(x + i) + ',' + (y + j)] = 1; };
    party.forEach(function (u) { if (!u.riding) taken[u.x + ',' + u.y] = 1; });
    var fr = party.filter(function (u) { var q = m.at(u.x, u.y); return !u.riding && q && q.walk; }).map(function (u) { return [u.x, u.y]; });
    fr.forEach(function (p) { reach[p[0] + ',' + p[1]] = 1; });
    var open = function (x, y) { var q = m.at(x, y); return !!(q && (q.walk || q.deep)); };
    while (fr.length) { var p0 = fr.shift(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var nx = p0[0] + d[0], ny = p0[1] + d[1], k = nx + ',' + ny; if (!reach[k] && open(nx, ny)) { reach[k] = 1; fr.push([nx, ny]); } }); }
    var anyReach = Object.keys(reach).length > 0;
    var fits = function (u, x, y, aloft) {
      var s = u.size || 1, lo = 1e9, hi = -1e9;
      for (var j = 0; j < s; j++) for (var i = 0; i < s; i++) {
        var q = m.at(x + i, y + j), k = (x + i) + ',' + (y + j);
        if (!q || taken[k] || (anyReach && !reach[k])) return false;
        if (!q.walk && !(q.deep && (aloft || u.flies || u.swims || (u.bound && u.bound.indexOf(q.ch) >= 0) || G.waterWalker(u)))) return false; // (a Ring of Water Walking, 11-15: grid.js G.waterWalker)
        if (u.bound && u.bound.indexOf(q.ch) < 0) return false;
        var z = m.gz(x + i, y + j); lo = Math.min(lo, z); hi = Math.max(hi, z);
      }
      return s === 1 || hi - lo <= step;
    };
    // (the foes seated north by seatBand stand off the squares the runes want, first: the runes' units are picked out of them)
    var mine = []; runes.forEach(function (r) { (r.foes || []).forEach(function (k) { var u = foes.filter(function (f) { return used.indexOf(f) < 0 && (f.rword || f.kind) === k; })[0]; if (u) { used.push(u); mine.push(u); } }); });
    foes.forEach(function (u) { if (mine.indexOf(u) < 0) mark(u, u.x, u.y); });
    used = [];
    runes.forEach(function (r) {
      var mem = [];
      (r.foes || []).forEach(function (k) { var u = foes.filter(function (f) { return used.indexOf(f) < 0 && (f.rword || f.kind) === k; })[0]; if (u) { used.push(u); mem.push(u); } });
      mems.push(mem);
      var aloft = !!r.z && mem.length > 0 && mem.every(function (u) { return u.flies || (u.kind && D.FOES[u.kind] && D.FOES[u.kind].fly); }), fw = r.fw || null, toP = party[0] ? [party[0].x, party[0].y] : null;
      mem.forEach(function (u, j) {
        var want = r.sq && r.sq[j], at = want && fits(u, want[0], want[1], aloft) ? want : null;
        if (!at) { var bd = Infinity; for (var y = 0; y < m.h; y++) for (var x = 0; x < m.w; x++) { if (!fits(u, x, y, aloft)) continue; var d = Math.max(Math.abs(x - r.at[0]), Math.abs(y - r.at[1])) + 0.01 * Math.hypot(x - r.at[0], y - r.at[1]); if (d < bd) { bd = d; at = [x, y]; } } }
        if (!at) return;
        u.x = at[0]; u.y = at[1]; mark(u, at[0], at[1]);
        var f = fw || (toP ? [Math.sign(toP[0] - at[0]), Math.sign(toP[1] - at[1])] : [0, 1]); u.facing = D.spr.facingFor(f[0], f[1]);
        if (aloft) { var g = 0, s = u.size || 1; for (var jj = 0; jj < s; jj++) for (var ii = 0; ii < s; ii++) g = Math.max(g, m.gz(at[0] + ii, at[1] + jj)); u.fz = g + r.z / 2.5 * step; }
        u.post = { kind: r.post || 'stand', at: r.at.slice(), to: r.to ? r.to.slice() : null, r: r.r || 15 };
        out.push(u);
      });
    });
    if (D.constructs && D.constructs.seatRunes) D.constructs.seatRunes(this, runes, mems); // (a shield guardian's amulet on the master its rune names -- js/runes.js r.amulet, js/constructs.js; 12-02)
    return out;
  };
  // a story fight: one the 8-bit game sent (this.o.embed), or a story fight's own (data/fights.js `story`) at its door or on the bench -- never the Pocket DM,
  // the class floor or the climb. (10-06, Griz: "Can we successfully differentiate between ... the game grid and the pocket DM grid?")
  Battle.prototype.isStory = function () { return !!(this.o.embed || (this.fight && this.fight.story && !this.o.pocket && !this.o.npc && !this.o.climb)); };
  // THE SOLDIERING FLAG BY THE FIGHT (RULED 2026-11-25, Griz: "2 - assuming the guard is used multiple places, a 'soldiering' flag determined by the engine building the fight?",
  // then "build both"): a block worn in many places -- the Line Guard's, at the Line, the gulch, the inn, the Hex, the towns -- is trained only where a fight fields it in
  // formation. The fight's `soldiering` (true: every foe of it; a list: the foes whose id, kind or group it names) or a foe entry's own `soldiering` (true, or false to leave one
  // plain) sets u.soldiering as the unit is built, which js/features.js F.soldiering reads beside a block's own `soldiering: true` (the dwarves', the Dominion's) -- the same
  // block at a gate stays plain. data/fights.js `line` is the first
  Battle.prototype.drilled = function (f) {
    if (!f) return false;
    if (f.soldiering != null) return !!f.soldiering;
    var s = this.fight && this.fight.soldiering;
    if (s === true) return (f.side || 'foe') === 'foe';
    return !!(s && s.indexOf && (s.indexOf(f.id) >= 0 || s.indexOf(f.kind) >= 0 || (f.group != null && s.indexOf(f.group) >= 0)));
  };
  Battle.prototype.makeFoe = function (f) {
    var u = Battle.prototype.makeFoe1.call(this, f); // (by the prototype: js/pocketdm.js borrows makeFoe on a reading object of its own, with makeFoe0 and isStory alone)
    if (u && Battle.prototype.drilled.call(this, f)) u.soldiering = true;
    if (u && f.roof) u.roofHang = f.roof; // (a spot on the roof, its height in the grid's steps: seated below, where the map is there to read -- 12-21)
    return u;
  };
  Battle.prototype.makeFoe1 = function (f) {
    var d = D.FOES[f.kind];
    // a sheet's `srd`: the SRD's reading of it everywhere but the story, which keeps its own (the cloaker's grip, an egg -- RULED 10-06, Griz: "Story Cloaker is riding
    // as is for the time being, it's an easter egg one. Cloaker's that are used in the Pocket DM should match SRD")
    if (d && d.srd && !this.isStory()) d = Object.assign({}, d, d.srd);
    if (d.build && D.npc && D.npc.NAMED[d.build]) { // (a named caster built by its class: js/classes.js)
      var nb = D.npc.fromFoe(this, f, d);
      ['legendary', 'legendaryResist'].forEach(function (k) { if (d[k] != null) nb[k] = JSON.parse(JSON.stringify(d[k])); }); // (the Gray Keeping's Eldest, 10-16: a class-built boss keeps her sheet's legendary actions)
      return nb;
    }
    var u = this.makeFoe0(f, d);
    // the bestiary's traits (js/traits.js): the sheet's own, carried on the unit
    if (D.traits) D.traits.FIELDS.forEach(function (k) { if (d[k] != null) u[k] = JSON.parse(JSON.stringify(d[k])); });
    // a stat block's spells (the SRD Mage, the Spirit Naga: data/foes.js `caster`), cast for real by the class tactics (js/tactics.js)
    if (d.caster) { var cs = d.caster; u.known = cs.known.slice(); u.slots = cs.slots.slice(); u.slotsMax = cs.slots.slice(); u.spellDC = cs.dc; u.spellAtk = cs.atk; u.castAb = cs.ab; u.lvl = cs.lvl; u.prof = Math.ceil(1 + cs.lvl / 4); u.classAI = true; u.weave = null; }
    return u;
  };
  // a block's look, one of its `looks` where it has two or more (11-26, the skeleton's two drawn looks -- Griz: "two skeletons (randomly assigned when skeletons
  // call for combat - i had it make two variants)"): every unit made with no `sheet` of its own -- a fight's, a ladder's, the gallery's stage, a wave, the Pocket
  // DM's -- takes one, read off the fight's dice as they stand (D.seed, js/core.js) mixed with the unit's id and square, and not drawn from them: a seeded bench, a
  // show with its seed pinned and a replay pick the same looks, and no roll after the pick moves. data/foes.js `sheet` stays the one a shelf or a list shows
  Battle.lookOf = function (f, d) {
    var L = d && d.looks; if (!L || L.length < 2) return d && d.sheet;
    var s = String(f.id || '') + '@' + (f.at ? f.at.join(',') : ''), h = (D.seed | 0) ^ 0x2545f491;
    for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
    h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b); h ^= h >>> 16;
    return L[(h >>> 0) % L.length];
  };
  Battle.prototype.makeFoe0 = function (f, d) {
    return {
      // the creature type (RULED 09-28: on every sheet) and the challenge rating (Turn Undead's destroying reads it)
      // (`f.sheet`: a fight's own figure for one of its units, its numbers the kind's -- Bloodsnout's four in the Line Guard's spear figure, 11-19, Griz: "put them in guard_p2 for now")
      id: f.id, kind: f.kind, name: f.name || d.name, fname: !!f.name, i8: f.i8, side: f.side || 'foe', ally: !!f.ally, hatch: !!f.hatch, free: !!f.free, sheet: f.sheet || Battle.lookOf(f, d), type: d.type || null, cr: d.cr, rider: d.rider || null, x: f.at ? f.at[0] : 0, y: f.at ? f.at[1] : 0, facing: 1, // (a fight's own name for it: the Skylights' giants, 10-05; side 'party' with `ally`: one of ours the brute runs -- the Hex's stable fighters, the garrison behind the hatch (`hatch`: held till it opens); `free`: no mission)
      // (f.hp: a fight's own number for one -- GreyFang's pit, where the Harbinger is there to be stomped, 10-08)
      hp: f.hp || d.hp, maxhp: f.hp || d.hp, baseAC: d.ac, speed: d.speed, size: d.size, reach: d.reach, abil: d.abil, saves: d.saves,
      // (athletics: the block's own skill -- the stone giant's +12 never reached the unit, so his Shove rolled STR's +6: 10-05 night, the Skylights show's find)
      init: d.init, perception: d.perception, athletics: d.athletics != null ? d.athletics : undefined, attacks: d.attacks, multi: d.multi, jaunt: d.jaunt, faerie: d.faerieFire ? JSON.parse(JSON.stringify(d.faerieFire)) : null,
      fey: !!d.fey, webWalker: !!d.webWalker, webSense: !!d.webSense, regen: d.regen || 0, conds: {}, lvl: 5, inorganic: !!d.inorganic, // (inorganic: stone, crystal or metal -- Shatter's save at disadvantage, js/magic.js; 10-06)
      // (`armor`: the leather, studded leather or hide its block's AC names -- the pudding's Corrosive Form eats any plain armour, traits.js; 10-22, the grid's rules seat. Armoured, either way: no Mage Armor on it, magic.js)
      armor: d.armor || undefined, armored: d.armor || d.metalArmor ? true : undefined,
      metalArmor: d.metalArmor || undefined, shield: !!d.shield, // (the armour the SRD block's AC names, when it is metal -- Heat Metal, Shocking Grasp, the pudding's and the ooze's corrosion: grimoire.js M.metalArmor, 10-21 night; `shield`: kept when the armour is eaten through, traits.js acWithout)
      climbs: d.climbs || 0, // (a climb speed, SRD 5.1: up and down a map's cliffs at no extra cost, no check -- grid.js G.climbsUp, 10-04)
      spiderClimb: !!d.spiderClimb, // (Spider Climb, SRD 5.1: it climbs "without needing to make an ability check" -- read as the hold no blow shakes off the face: hurt, below; a push still does. data/foes.js giantspider -- 10-05 night)
      // the bestiary's traits (09-27, the ladder): read by rules.js (packTactics), hurt() (resist/immune/vulnerable),
      // ai.js brute() (web, slam, bound, martial, surprise) and attack() (a grapple on a hit)
      packTactics: !!d.packTactics, resist: d.resist || null, immune: d.immune || null, vulnerable: d.vulnerable || null,
      // condition immunities cross from the 8-bit sheet (review 09-28 #9: the Keeper is not webbed, the pudding not put to sleep, the
      // roper not knocked down); a grid-only kind names its own. Light sensitivity (#7): bright light (the Light cantrip, Daylight)
      // costs it its next turn the first time and disadvantage while the light holds, as the 8-bit battle's dazzle does
      // (the 8-bit sheet by the 8-bit's own id: its drow is our drowling, its blade-captain our drow -- KIND8 read backwards; 10-06, it was looked up by our kind)
      condImmune: (d.condImmune || (window.DS.DATA.monsters[D.id8(f.kind)] || {}).condImmune || null),
      lightSensitive: !!(d.lightSensitive || ((window.DS.DATA.monsters[D.id8(f.kind)] || {}).traits || {}).lightSensitive),
      // a soldier's own second wind and action surge (the Dominion line, review 09-28 #16): ai.js brute()
      secondWind: d.secondWind || null, actionSurge: !!d.actionSurge,
      web: d.web ? { atk: d.web.atk, range: d.web.range, dc: d.web.dc, recharge: d.web.recharge, ready: true } : null,
      slam: d.slam || null, bound: d.bound || null, martial: d.martial || null, surprise: d.surprise || null, holding: [],
      ethereal: !!f.ethereal || !!f.under, // a phase spider may start in the rock (the north cut: "They come out of the walls")
      // a burrower (SRD 5.1 burrow; the bulette, 10-01d: js/ai.js burrower): under the ground it is out of reach the way an ethereal one is
      // (ethereal too, for every rule that asks), drawn as its mound (js/ui.js); a fight may start it there (fights.js `under`)
      burrow: d.burrow || 0, under: !!f.under, walkWithin: d.walkWithin || 0,
      weave: d.weave ? JSON.parse(JSON.stringify(d.weave)) : null, sneak: d.sneak || null, assassinate: !!d.assassinate, stealth: d.stealth || 0, keenSenses: !!d.keenSenses, keen: d.keen || null, /* (a sheet's keen senses: data/foes.js KEEN, rules.js RU.keen -- 11-07) */ /* (keen hearing and smell on a sheet: the winter wolf's, 10-22 -- GreyFang's rule, below) */
      enlarge: d.enlarge ? { dice: d.enlarge.dice, used: false } : null, split: !!d.split, small: d.small || null,
      bolts: d.bolts || null, // runs for the map's exit when the named one falls (the wheelwright, when Hask does)
      reckless: !!d.reckless, rageOnHit: !!d.rageOnHit, raging: false,
      // (the 8-bit wagon yard, fight.runWhenHurt: nobody runs until the one at the traces is hit -- then both do, Battle.startRun)
      yields: !!d.yields, // (stops at half his hit points: Battle.over's 'yielded', the 8-bit game's yield)
      flees: !!d.flees && !(this.fight && (this.fight.noFlee || this.fight.runWhenHurt)), traces: !!f.traces, master0: f.master || null, stored0: f.stored || null, /* (a shield guardian's master and its stored spell, a fight's own: js/constructs.js C.seatOwn) */ transfer: !!d.transfer, images: 0, named: !!d.named || !!f.name, swims: !!d.swims, swarm: !!d.swarm, noProne: !!d.noProne,
      moan: d.moan ? Object.assign({ ready: true }, d.moan) : null,
      gibber: d.gibber || null, aberrant: d.aberrant || null, spittle: d.spittle ? Object.assign({ ready: true }, d.spittle) : null, whelm: d.whelm ? Object.assign({ ready: true }, d.whelm) : null, freeze: !!d.freeze, // (the water elemental's Whelm and Freeze, SRD 5.1: js/ai.js whelm, Battle.hurt -- 10-14) // (the gibbering mouther, SRD 5.1: js/traits.js, ai.js spit -- 10-06)
      leap: d.leap ? Object.assign({ ready: true }, d.leap) : null,
      phantasms: d.phantasms ? { when: d.phantasms, used: false } : null,
      darkness: d.darkness ? { r: d.darkness.r, range: d.darkness.range, chance: d.darkness.chance, used: false } : null, // (Amara's, once, the turn she runs; the drow's on the 8-bit's chance: magic.js castDarkness)
      hidden0: !!f.hidden,
      from0: f.from ? f.from.slice() : null, // (walks in from there to `at` before the first round: a fight's `arrive` -- the Edifice's foes down the north road, Battle.arrive, 10-05)
      then0: f.then ? f.then.slice() : null, // (a second leg of the walk-in, a wave's `move`: the Skylights' front trolls come on down the street -- 10-05)
      ownRope: f.rope != null ? f.rope : f.ally ? 0 : undefined, // (a lent ally's own Rope & Grapple -- the garrison's one each; never the party's pack: exec 'rope', ai.js ropeUp, 10-05)
      chase: f.chase ? { to: f.chase.to.slice(), till: f.chase.till || 1 } : null, // (a scripted run for its first rounds: the Skylights' first trolls after the street's people, ai.js brute, 10-05)
      keepLevel: !!f.keepLevel, // (holds its level: no step down 10 ft or more -- the garrison keeps the roof, grid.js stepCost, 10-05)
      climbAt: f.climbAt ? f.climbAt.slice() : null, // (the columns a roof guard goes up the face by: Hallvör's west bay, away from the vault doors -- ai.js brute, 10-05 night)
      missionOnly: !!f.only, guard: f.guard || null, rocks: f.rocks != null ? f.rocks : null,
      roofGuard: !!f.roofGuard, noGlass: !!f.roofGuard, streetFirst: !!f.streetFirst, huntsClimbers: !!f.huntsClimbers, // (huntsClimbers: any of ours on a rope or a face first -- the Skylights' spiders, ai.js brute, 10-05 evening) // (the roof first and never the glass -- Hallvör; the street first while anyone it can see stands on it -- the trolls: ai.js brute, 10-05) // (nothing but the mission's target; guarding the one with that id; the rocks it carried -- the Skylights' giants and trolls, ai.js brute, 10-05)
      // senses (SRD 5.1; torchdark 09-28): how far it sees in the dark, or by blindsight (and blind past it: the oozes, the darkmantle),
      // and what it does with the dark itself (the darkmantle's aura, the duergar's Invisibility: ai.js brute)
      darkvision: d.darkvision || 0, blindsight: d.blindsight || 0, tremor: !!d.tremor, blind: !!d.blind, truesight: d.truesight || 0, devilSight: !!d.devilSight,
      aura: d.darknessAura ? { used: false } : null, invis: d.invisibility ? { used: false, atWill: d.invisibility === 'atwill' } : null, glow: d.glow || null, // (glow: a creature that sheds light -- the will-o'-wisp; js/light.js L.carried)
      mirrorEye: !!d.mirrorEye // the Mirror's warlocks (RULED 09-28): no hiding or invisibility before her, in light (magic.js inMirror)
    };
  };
  // a damage type against a foe's resistances, immunities and vulnerabilities (SRD: immune 0, resist half, vulnerable x2)
  Battle.prototype.typed = function (u, n, type) {
    var t = type || '', has = function (l) { return l && l.some(function (k) { return t.indexOf(k) >= 0; }); };
    if (has(u.immune)) return { n: 0, why: 'immune' };
    if (has(u.resist)) return { n: Math.floor(n / 2), why: 'resists' };
    if (has(u.vulnerable)) return { n: n * 2, why: 'vulnerable' };
    return { n: n, why: '' };
  };
  // the pudding splits: each half has half its hit points and is one size smaller (Large -> Medium -> Small, and a Small
  // one does not split); the new one takes the nearest free square and acts right after it in the order
  Battle.prototype.splitOff = function (u) {
    var cls = u.sizeClass || (u.size > 1 ? 'L' : 'M'), next = cls === 'L' ? 'M' : 'S', half = Math.floor(u.hp / 2);
    var n = this.makeFoe({ id: u.id + '-' + (this.splitSeq = (this.splitSeq || 0) + 1), kind: u.kind });
    n.size = 1; if (u.small) n.sheet = u.small;
    var best = null, bd = Infinity, ux = u.x + ((u.size || 1) - 1) / 2, uy = u.y + ((u.size || 1) - 1) / 2;
    var wasSize = u.size; u.size = 1; // (its own footprint shrinks first, so the half can take a square it held)
    for (var y = 0; y < G.map.h; y++) for (var x = 0; x < G.map.w; x++) {
      if ((x === u.x && y === u.y) || !G.canStand(n, x, y)) continue;
      var d = Math.hypot(x - ux, y - uy); if (d < bd) { bd = d; best = [x, y]; }
    }
    if (!best) { u.size = wasSize; return; } // no room: it does not split
    u.hp = u.maxhp = half; u.sizeClass = next; if (u.small) u.sheet = u.small;
    n.hp = n.maxhp = half; n.sizeClass = next; n.x = best[0]; n.y = best[1]; n.facing = u.facing;
    n.anim = 'idle'; n.animT = this.t; n.flash = 10; n.reaction = 1; n.initRoll = u.initRoll;
    this.units.push(n);
    this.order.splice(this.order.indexOf(u) + 1, 0, n);
    FX.sparkle(n, 'stone', 16); FX.sparkle(u, 'stone', 16); D.sfx('poison');
    this.card(['{r}' + Battle.theName(u) + ' splits in two!{/}  {g}(' + half + ' HP each, one size smaller){/}'], 360);
  };
  // let go of whatever u holds (it fell, or its grip was out of reach)
  Battle.prototype.release = function (u, only) {
    this.units.forEach(function (w) {
      var r = w.conds.restrained;
      if (r && r.by === u.id && r.grapple && (!only || only === w)) delete w.conds.restrained;
      if (w.conds.stunned && w.conds.stunned.by === u.id && (w.conds.stunned.fresh !== undefined || w.conds.stunned.till) && !only) delete w.conds.stunned; // (a foe's slam or moan -- laid with `fresh` -- or a blow's, on its laying one's turns' clock; a spell's stun holds without its caster: Power Word Stun, Divine Word, Symbol)
      if (w.conds.blinded && w.conds.blinded.by === u.id && w.conds.blinded.held && (!only || only === w)) delete w.conds.blinded; // (the darkmantle off the head, the cloaker's fold)
      if (w.conds.attached && Battle.attOf(w, u) && (!only || only === w)) Battle.unattach(w, u); // (a darkmantle that was attached: SRD 5.1; one of several stirges on one, its own record -- Battle.attOf)
    });
    var selfR = this; this.units.forEach(function (w) { if (w.inClaws && w.inClaws.by === u.id && (!only || only === w)) selfR.clawDrop(w); }); // (out of its claws, set down beside it: Battle.clawIn, 11-06)
    u.holding = (u.holding || []).filter(function (w) { return only && w !== only && w.conds.restrained && w.conds.restrained.by === u.id; });
    this.units.forEach(function (w) { if (w.tendrilUp && w.tendrilUp.by === u.id && (!only || only === w)) selfR.tendrilDrop(w); });
  };
  // the tendril that held one up in the air has let go, whatever ended it -- broken, cut, slipped, its holder dead: a fall, there and then (SRD 5.1, Falling: 1d6 a 10 ft, and prone),
  // but for one with wings of its own (js/ai.js reelUp; Griz, 12-20: "they fall if broken free")
  Battle.prototype.tendrilDrop = function (w) {
    if (!w.tendrilUp) return; delete w.tendrilUp; if (w.left || w.fled) { w.fz = null; return; }
    if (Battle.flyWhy(w)) this.flyFall(w, 'the tendril lets go'); else if (!G.aloft(w)) w.fz = null;
  };
  // and one it held up that is somewhere else by its own doing -- a Misty Step: it stands where it came out; or whose grip is gone with no release told of it: it falls
  Battle.prototype.tendrilCheck = function () {
    var self = this; this.units.forEach(function (w) {
      var t = w.tendrilUp; if (!t) return;
      if (t.x !== w.x || t.y !== w.y) { delete w.tendrilUp; w.fz = null; self.cache = null; return; }
      var r = w.conds.restrained; if (!r || r.by !== t.by) self.tendrilDrop(w);
    });
  };
  // attached (the darkmantle: SRD 5.1 Crush, "it moves with the target"; 10-01, Griz in the Fork: "it looks like it's on his head, but it's actually in
  // the square straight in front him... so when a mouse fella is trying to target it they have to find the square it's actually in"): it rides the one
  // it holds -- on that one's square, holding none of its own (grid.js occupant), drawn over the head (ui.js perch 'over') or at the shoulder when it
  // did not get the head. Struck at through that square (ui.js valid: the attack tool on a friend's square); a natural 1 lands on the friend (attack)
  // the riders' records on one they ride (10-29, several on one -- the stirges): the first's is conds.attached as it always was, the rest in its `more`; each one's own by its id
  Battle.attOf = function (host, u) { var a = host && host.conds && host.conds.attached, id = u && typeof u === 'object' ? u.id : u; if (!a || id == null) return null; if (a.by === id) return a; return (a.more || []).filter(function (m) { return m.by === id; })[0] || null; };
  Battle.attach = function (host, rec) { var a = host.conds.attached; if (!a) { host.conds.attached = rec; return; } (a.more = a.more || []).push(rec); };
  Battle.unattach = function (host, u) {
    var a = host.conds.attached, id = u && typeof u === 'object' ? u.id : u; if (!a) return;
    if (a.by !== id) { a.more = (a.more || []).filter(function (m) { return m.by !== id; }); if (!a.more.length) delete a.more; return; }
    var rest = a.more || []; if (!rest.length) { delete host.conds.attached; return; }
    var nx = rest[0]; nx.more = rest.slice(1); if (!nx.more.length) delete nx.more; host.conds.attached = nx; // (the next rider's record the first)
  };
  Battle.headTaken = function (host) { var a = host && host.conds && host.conds.attached; return !!a && (a.head || (a.more || []).some(function (m) { return m.head; })); };
  Battle.prototype.mount = function (u, host) {
    if (!u.rideXY) { // (its square follows the one it rides, as a familiar's does: js/familiar.js)
      var mx = u.x, my = u.y; u.rideXY = true;
      Object.defineProperty(u, 'x', { get: function () { return u.riding && u.master ? u.master.x : mx; }, set: function (v) { mx = v; }, enumerable: true, configurable: true });
      Object.defineProperty(u, 'y', { get: function () { return u.riding && u.master ? u.master.y : my; }, set: function (v) { my = v; }, enumerable: true, configurable: true });
    }
    u.tween = { fx: u.x, fy: u.y, fz: 0, t: 0, dur: this.pace(10, true) };
    var at = Battle.attOf(host, u); u.riding = true; u.attached = true; u.master = host; u.perch = at && at.head ? 'over' : 'shoulder';
    u.facing = host.facing;
  };
  // off the one it rode, however the grip ended -- broken, pulled off, let go, either of them down (10-01, Griz: "we might be best moving it off his square
  // when he breaks free. He normally couldn't occupy the same square"): it drops to the nearest open square beside, as a creature does that is pushed out
  // of a space it cannot share (the SRD names no square: invented.json)
  // pulled off by a friend (`by`: RULED 10-01, Griz: "pull off should land 'nearest available square to puller and victim' - (closer to Ly in this instance)"):
  // the open square nearest the two of them together, and of those the one nearer the puller
  Battle.prototype.dismount = function (u, by) {
    var host = u.master, hx = u.x, hy = u.y, best = null, bd = Infinity, bp = Infinity;
    var hb = host && host.conds.blinded, sawNot = !!(hb && hb.held && hb.by === u.id);
    if (host) this.release(u, host); // (what it laid on the one it rode goes with it: the attachment, the blindness over the head)
    if (sawNot && !host.conds.blinded && G.standing(host)) this.card(['{g}' + nameOf(host) + ' can see again.{/}'], 200);
    u.riding = false; u.attached = false; u.master = null; u.perch = null;
    for (var r = 1; r <= 4 && !best; r++) for (var y = hy - r; y <= hy + r; y++) for (var x = hx - r; x <= hx + r; x++) {
      if (Math.max(Math.abs(x - hx), Math.abs(y - hy)) !== r || !G.canStand(u, x, y)) continue;
      var dp = by ? Math.hypot(x - by.x, y - by.y) : 0, d = Math.hypot(x - hx, y - hy) + dp;
      if (d < bd - 1e-9 || (Math.abs(d - bd) < 1e-9 && dp < bp)) { bd = d; bp = dp; best = [x, y]; }
    }
    u.x = best ? best[0] : hx; u.y = best ? best[1] : hy;
    u.tween = { fx: hx, fy: hy, fz: 18, t: 0, dur: this.pace(12, true) };
    this.forced(u); // (set down by another's doing: the readied strikes are asked when the action is done -- readyForced, the grid's rules §2.5)
    if (host && !u.dead && u.hp > 0) { var upD = G.aloft(u) ? G.upFt(u) : 0; this.card(['{g}' + Battle.theName(u) + (upD > 0 ? ' drops off ' + nameOf(host) + ' and stays in the air beside, ' + upD + ' ft up.' : ' drops off ' + nameOf(host) + ' to the floor beside.') + '{/}'], 220); } // (a flier stays aloft: his 12-19 record's stirge "to the floor beside", then `aloft 5 ft` -- 12-21)
  };
  // a creature's size where a rule names one (SRD 5.1: Tiny 0, Small 1, Medium 2, Large 3, Huge 4, Gargantuan 5): its body's squares (one Medium, two Large, three Huge,
  // four Gargantuan); a one-square body Small by its race (a halfling, a gnome) or a split ooze's `sizeClass`, Tiny a familiar; a beast's shape its own size (Wild Shape and
  // Polymorph keep the druid's square on the grid: the giant spider is Large all the same -- the grid's rules §2.3, 10-06); Enlarge a size up, Reduce one down
  Battle.SIZE = { T: 0, S: 1, M: 2, L: 3, H: 4, G: 5 };
  // the size a grip takes: its sheet's `grapple.size`; the ladder's old Keeper's record is frozen as it stood at ed7be2a (RULED 10-03, "the ladder's fight is the old fight
  // unchanged": dev/keeper-probe.py diffs it field for field), so its Water Weird's "Medium or smaller" is kept here
  var GRIP_SIZE = { keeperold: 'M' };
  function gripSize(att, atk) { return (atk.grapple && atk.grapple.size) || GRIP_SIZE[att.kind] || null; }
  Battle.gripSize = gripSize;
  Battle.sizeCat = function (u) {
    var bf = u.beast && D.FOES && D.FOES[u.beast.kind], n = bf ? (bf.size || 1) : (u.size || 1);
    var c = n > 1 ? n + 1 : (bf ? 2 : u.sizeClass === 'S' || /halfling|gnome/i.test(u.race || '') ? 1 : u.familiar || u.sizeClass === 'T' ? 0 : 2); // (sizeClass 'T': the Tiny spider, 12-08)
    var en = u.conds && u.conds.enlarged; if (en) c += en.down ? -1 : 1;
    return Math.max(0, Math.min(5, c));
  };
  // bigger than Medium: two squares and more, or a Medium (not a halfling's or a gnome's Small) Enlarged a size up (SRD 5.1 Enlarge: "from Medium to Large"), or in a Large beast's shape
  Battle.overMedium = function (u) { return Battle.sizeCat(u) > Battle.SIZE.M; };
  // each step of the coroutine (step, below): a rider whose hold is gone comes off -- its host or itself down, gone off the plane, banished, turned, asleep on the
  // floor (prone) -- and one whose host has grown past Medium since it got on (Enlarge) is thrown off, as if pulled off, to the nearest open square (RULED 10-01,
  // Griz: "only when he's Medium or smaller"; then "treat if 'victim enlarge' = pull it off to nearby square")
  Battle.prototype.rideSync = function () {
    for (var i = 0; i < this.units.length; i++) {
      var u = this.units[i]; if (!u.attached || !u.riding || u.lettingGo) continue; // (lettingGo: a stirge full on this drink says its own going -- js/ai.js brute, 11-18)
      var h = u.master, at = h && Battle.attOf(h, u);
      if (!h || u.dead || u.hp <= 0 || h.dead || h.hp <= 0 || !at || h.ethereal || u.ethereal || h.conds.banished || u.conds.banished || u.conds.prone || !G.hostile(u, h)) { this.dismount(u); continue; }
      if (!at.big && Battle.overMedium(h)) { this.card(['{g}' + nameOf(h) + ' swells past it: ' + Battle.theWord(u) + ' is thrown off.{/}'], 240); this.dismount(u); }
    }
  };

  // ------------------------------------------------------------------ the coroutine
  Battle.prototype.step = function (v) {
    for (var guard = 0; guard < 200; guard++) {
      if (this.globes && D.magic.globeSync) D.magic.globeSync(this); // (a Globe of Invulnerability: what it holds off a creature that has stepped in, set aside; what it no longer does, put back -- js/grimoire.js, 10-01c)
      this.rideSync(); // (a darkmantle off the one it rode, its grip gone: dismount)
      var r = this.co.next(v); v = undefined;
      if (r.done) { this.co = null; return; }
      var y = r.value;
      if (typeof y === 'number') { if (y > 0) { this.wait = this.pace(y, true); return; } continue; }
      if (y && y.fx) { this.waitFx = true; return; }
      if (y) { this.req = y; this.onRequest(y); return; }
    }
  };
  // the pace (10-01, Griz: "if adjustable, slow down the ai-turn and message display times by 25%"): D.PACE (js/ui.js: 1.25 by default; the M menu's PACE row,
  // 1 / 1.25 / 1.5) stretches the generator's waits while an AI-run unit has the turn -- a foe, a guest, a hero the class tactics run -- so what the AI does is
  // easier to follow. A player's own steps and swings keep their time (his hero should feel the same), as does everything between turns. Rounded, never 0.
  // Only the frames a person watches go through here (step: a wait; card: a message's life; moveAlong: a step's tween): the benches drive the coroutine
  // and never wait, so they run at one speed whatever it is
  Battle.prototype.pace = function (n, wait) {
    var P = D.PACE;
    if (!(P > 0) || P === 1 || !(n > 0)) return n;
    if (wait && !(this.active && byAI(this.active))) return n; // (a wait is the AI's only while an AI-run unit has the turn; a message's life is the pace's whoever's turn)
    return Math.max(1, Math.round(n * P));
  };
  // a wait in the row's own ticks: what to yield so the pace's stretch (above) gives n back, never short of it -- a blow on a row's release frame (attack, 10-15)
  Battle.prototype.unpace = function (n) { var P = D.PACE; if (!(P > 0) || P === 1 || !(n > 0) || !(this.active && byAI(this.active))) return n; return Math.max(1, Math.ceil(n / P)); };
  Battle.prototype.answer = function (v) { this.req = null; this.step(v); };
  // the turn in play, as a key: the turn of the one whose turn it is (its `turn`, new at each RU.startTurn -- so a show that starts a hero's turn again starts a new one), or, between
  // turns, this fight's round. What "once per turn" is counted on -- Sneak Attack, Martial Advantage -- since the SRD's "turn" is any creature's, not the one who strikes (11-06, the
  // grid's rules lane: a rogue's opportunity attack on a foe's turn, and one before her own first turn). A serial, never the object: a hero's sheet walks into the next fight
  Battle.prototype.turnKey = function () {
    var a = this.active, t = a && a.turn, nx = function () { return (Battle.turnKeyN = (Battle.turnKeyN || 0) + 1); };
    if (t) return 't' + (t.tk || (t.tk = nx()));
    return 'r' + (this.turnKeyB || (this.turnKeyB = nx())) + ':' + this.round;
  };
  // the floor (10-03, Griz: "1 - yes", to: a fight that breaks mid-way goes back where it came from as it was): a fight with a way back -- the Pocket DM, the
  // ladder, the climb (o.onDone) -- that throws in its turn, or whose picture keeps failing (DRAW_BAD frames in a row; one bad frame is logged and it plays on),
  // ends there: the play record kept as 'broke', and the host told { broke, how } through onDone with no result. Inside the 8-bit game the 8-bit takes the fight
  // instead (js/embed.js d16:crash); a bench, a gallery or a bare URL keeps the throw where it can be seen
  Battle.DRAW_BAD = 30;
  Battle.prototype.floorable = function () { return !this.o.embed && !this.o.bench && typeof this.o.onDone === 'function'; };
  Battle.prototype.broke = function (e, how) {
    if (this.brokeHow) return;
    this.brokeHow = how;
    var msg = String(e && e.message || e || 'unknown error');
    if (window.console) console.error('DEEP16: the fight broke (' + how + '); back to where it came from', e);
    if (this.rec && D.rec && D.rec.finish) { try { (this.rec.errors = this.rec.errors || []).push(how + ': ' + msg); D.rec.finish(this, 'broke'); } catch (e2) { /* (the record as far as it went) */ } }
    this.co = null; this.req = null; this.menu = null;
    if (D.top() === this) D.pop();
    D.music('title');
    this.o.onDone(null, { broke: msg, how: how });
  };
  Battle.prototype.update = function () {
    if (this.baking) { if (++this.bakeT >= 2) { this.baking = false; this.enter(); } return; } // (the baking frame: Battle.prototype.bakes)
    if (!this.floorable()) return this.frame();
    if (this.paintBroke) return this.broke(this.paintBroke, 'drawing the field'); // (out of the draw loop first: the scenes are not changed under it)
    try { this.frame(); } catch (e) { this.broke(e, 'in a turn'); }
  };
  Battle.prototype.frame = function () {
    if (D.spr.held(this)) return; // (its figures still coming: the beat is drawn, and nothing moves -- js/sprites.js S.gate)
    this.t++;
    if (this.shakeT > 0) this.shakeT--;
    FX.update();
    this.units.forEach(function (u) { if (u.flash > 0) u.flash--; if (u.tween) { u.tween.t++; if (u.tween.t >= u.tween.dur) delete u.tween; } });
    if (D.features && D.features.restFront) D.features.restFront(this); // (a set wall faces its front at rest: js/features.js F.restFront, 11-25 -- his "41 - yes")
    if (this.ambient) this.ambient(this); // (a beat played behind a card or the VICTORY panel, frame by frame: Web Gulch's drummer boy running to the crew boss -- js/gulch.js Gu.boyRuns, 11-20)
    this.flyCheck(); // (a flier aloft that can no longer stay up falls: flight at a height, 10-08)
    this.cards = this.cards.filter(function (c) { return this.t - c.t0 < c.life; }, this);
    if (D.magic.laughTick) { if (this.req && this.req.scene) D.magic.laughHold(this); else D.magic.laughTick(this); } // (a gnoll's fit and its laughs on their beats, js/grimoire.js M.LAUGH -- held still under a cutscene beat, the egg's: the fight pauses)
    if (D.clog && D.clog.frame(this)) return; // (the combat log's review open, or opened now: the fight waits as under the M menu -- js/clog.js, 12-02)
    if (this.menu) { D.ui.menuInput(this); return; }
    if (I.pressed('menu')) { D.ui.openMenu(this); return; }
    if (this.req) { D.ui.input(this, this.req); return; }
    D.ui.camera(this);
    if (this.waitFx) { if (FX.busy()) return; this.waitFx = false; }
    if (this.wait > 0) { this.wait--; return; }
    if (this.co) this.step();
    else if (this.result) D.ui.resultInput(this);
  };

  // ------------------------------------------------------------------ cards: every roll on screen, the 8-bit game's CheckScene in small
  // a card with an id updates in place (an attack's card grows as the reactions and the damage come in), in the log too:
  // the log keeps { id, text } so an update replaces its own lines even after the screen's cards were cleared
  // (this.logTail[id]: words the log and the play record keep after a card's head line and the screen does not show -- a foe's attack's squares and sizes, Battle.atkTail; 11-05)
  // (sh, 12-02 the log seat: the card's SHORTHAND for the combat log at the bottom left -- a string or rows, made from the same values as the lines; or BEAT, a story beat or an
  // ask that stays a card at the centre. Left out: a blow's own maker registered under its id (this.shorts), else the full lines cut to fit -- js/clog.js. The lines, the log
  // and the play record are as they were; `w` on a log entry is whose turn it was, for the review's marks)
  Battle.prototype.card = function (lines, life, id, sh) {
    var round = this.round, ls = [].concat(lines), last = this.cards[this.cards.length - 1], lt = id != null && this.logTail ? this.logTail[id] : null, who = this.active ? this.active.name : null;
    if (D.STREAM) ls = RU.streamLines(ls); // (the stream, 10-07: names and numbers, no dice -- js/rules.js RU.streamLines; &stream or ?gameshow, js/core.js D.STREAM)
    this.logEntries = (this.logEntries || []).filter(function (e) { return !id || e.id !== id; });
    ls.forEach(function (l, k) { if (l) this.logEntries.push({ id: id, text: 'R' + round + ' ' + window.DS.stripCodes(l) + (k === 0 && lt ? lt : ''), w: who }); }, this);
    this.log = this.logEntries.map(function (e) { return e.text; });
    var beat = D.clog ? D.clog.isBeat(this, life, id, sh === BEAT) : true;
    if (D.clog) D.clog.note(this, id, ls, life, sh === BEAT ? null : sh !== undefined ? sh : id != null && this.shorts && this.shorts[id] ? this.shorts[id] : undefined, beat);
    if (id && last && last.id === id) { last.lines = ls; last.t0 = this.t; last.beat = beat; return; }
    this.cards.push({ lines: ls, t0: this.t, life: this.pace(life || 300), id: id, beat: beat }); // (the message's time: D.PACE, whoever's turn -- Battle.prototype.pace)
    if (this.cards.length > 3) this.cards.shift();
  };
  var BEAT = Battle.BEAT = { beat: true };
  // a long card cut to the lines the screen holds, every line kept in the log (11-24, the grid seat: his Ice Storm of 11-23 on five gnolls and two hyenas -- the card held its
  // head and six saves, and the seventh, the second hyena's, was in neither the card nor the play record, while "The Hyena falls" was twice)
  Battle.prototype.cardCut = function (lines, n, life, sh) { var ls = [].concat(lines); this.card(ls.slice(0, n), life, undefined, sh); if (ls.length > n) this.logOnly(ls.slice(n)); };
  Battle.prototype.clearCards = function () { this.cards = []; };
  // lines for the log (and the play record's transcript) with no card on the screen: what the VICTORY panel says (finish, js/roam.js R.after; 11-05)
  Battle.prototype.logOnly = function (lines) {
    var round = this.round; this.logEntries = this.logEntries || [];
    var who = this.active ? this.active.name : null; [].concat(lines).forEach(function (l) { if (l) this.logEntries.push({ id: null, text: 'R' + round + ' ' + window.DS.stripCodes(l), w: who }); }, this);
    this.log = this.logEntries.map(function (e) { return e.text; });
  };
  // THE VICTORY PANEL, shown (deep16/?victoryshow -- the eyes row's door, 11-05): the class floor, a goblin and a wolf against four, the two fallen as the fight opens, and
  // the panel up in the middle with the pay as the house words it (js/house.js H.payFight: the XP of the fallen shared by those standing, the spoils by the first game's own
  // roll, js/rules.js R.spoils); E closes it, the card at the top says how it ended, and E again plays it again. &lvl= the level, &npc= the fallen
  Battle.victoryShow = function (q) {
    var b = D.npcFight(/[?&]npc=/.test(q) ? q : q + '&npc=goblin,wolf', {}), e0 = b.enter; // (no &vs=: our four)
    b.o.backTo = 'the show'; b.o.onDone = function () { D.push(Battle.victoryShow(q)); }; // (E on the last card: the show again)
    b.enter = function () {
      e0.apply(this, arguments);
      this.dark = false; this.units.forEach(function (u) { if (u.side === 'foe') { u.hp = 0; u.dead = true; } }); // (fallen as it opens: the end comes at once)
      var self = this; this.co = (function* () { yield 40; yield* self.finish('won'); })(); // (no turn first: the fight's end, its pay in the panel)
    };
    b.o.payNow = function (bb) {
      var R = window.DS.R, H = D.house, xp = 0, fell = [], up = bb.units.filter(function (u) { return u.side === 'party' && !u.familiar && u.hp > 0 && !u.dead; });
      bb.units.forEach(function (u) { if (u.side !== 'foe' || u.summon) return; var x = H && H.xpOf ? H.xpOf(u.kind) : { xp: 0, m: null }; xp += x.xp; if (x.m) fell.push({ m: x.m }); });
      var each = up.length ? Math.floor(xp / up.length) : 0, lines = ['{y}Victory!{/}', 'Each one standing gains ' + each + ' XP.'];
      try { if (fell.length && R.spoils) lines = lines.concat(R.spoils(fell, up.map(function (u) { return u.src; }).filter(Boolean), { roll: function (e) { return D.roll(e).total; }, rng: D.rand }, function () { }).lines || []); } catch (eS) { /* (the show says the XP alone) */ }
      return lines;
    };
    return b;
  };
  // THE YIELDED SIT (11-05, Griz: "Yes, sit them", on the Waterby cutter's lean): a fight ended `yielded`, the one who gave up -- a foe who `yields`, standing at half or under
  // (Battle.over's own test) -- sits on its sheet's Sit row: Gennet on the path and at the poison dinner, Doran at the dinner (gennet_p2, doran_p2). One with no Sit row stays as
  // it was. Called where each fight ends that way: Battle.finish (a fight of its own) and js/roam.js R.after (a floor's: the second act's). -> how many sat
  Battle.sitYielded = function (B) {
    var n = 0;
    (B && B.units || []).forEach(function (u) { if (u.side === 'foe' && u.yields && !u.dead && u.hp > 0 && u.hp <= u.maxhp / 2 && D.spr.anim(u.sheet, 'sit')) { u.anim = 'sit'; u.animT = B.t; n++; } });
    return n;
  };
  // THE PAIR ON THE GREYS (11-05, RULED, Griz: "Yes, as leaned", on the lanes desk's lean): one who takes a horse (`mounted`: the yard's team loose, js/ai.js traces; the road day's
  // flight, js/wagon.js; the chase on the greys, js/chase.js) wears its mounted sheet -- horse and rider one figure, the art desk's HALFWAY-INN-AMARA-MOUNTED and -WILLEM-MOUNTED -- and
  // takes the horse's Large space, a 2x2 with its own square in it (SRD 5.1: a rider shares its mount's space), else stays on its one square. One figure: a blow at it is a blow at
  // the rider (the horse as a creature of its own, the SRD's "attack the mount instead", is on deep16-dream-polish.md). Not the engine's rider (u.rider, js/sprites.js S.drawRider):
  // that draws a rider on a mount's own figure; these sheets are one drawing. Dropped, it comes off the horse: its foot sheet back, its one square (Battle.dismount)
  Battle.MOUNTED = { amara: 'amaramounted_p1', willem: 'willemmounted_p1' };
  Battle.mountSheet = function (u) { var s = (u && (Battle.MOUNTED[u.kind] || u.kind + 'mounted_p1')) || null; return s && D.SHEETS && D.SHEETS[s] ? s : null; };
  Battle.mountUp = function (B, u, speed) {
    if (!u) return u;
    if (u.footSpeed == null) u.footSpeed = u.speed || 30; /* (its own speed kept for the ground: Battle.dismount, 11-13) */
    u.mounted = true; u.speed = Math.max(u.speed || 30, speed || 40);
    var s = Battle.mountSheet(u); if (!s) return u;
    if (u.sheet !== s) { u.footSheet = u.footSheet || u.sheet; u.sheet = s; if (D.spr.prefetch) D.spr.prefetch([s]); }
    if ((u.size || 1) < 2 && G.map) {                    // (Large: the first free 2x2 that holds its own square -- its square as the top-left, then the other three ways)
      var x0 = u.x, y0 = u.y, sz0 = u.size, at = null; u.size = 2;
      [[0, 0], [-1, 0], [0, -1], [-1, -1]].some(function (d) { if (G.canStand(u, x0 + d[0], y0 + d[1])) { at = [x0 + d[0], y0 + d[1]]; return true; } return false; });
      if (at) { u.footSize = sz0 || 1; u.x = at[0]; u.y = at[1]; } else u.size = sz0;
    }
    if (B) B.cache = null;
    return u;
  };
  // the team away from the wagon (the yard's traces loose, the road day's pair up on the greys): off the picture, and its squares given back as they were (a blocking rider
  // marks them unwalkable: the setup above, js/inn.js In.teamBlock) -- a rider on a grey is a 2x2 and needs the road the team stood on
  Battle.teamAway = function (B) {
    (B.riders || []).forEach(function (r) { if (!r.team) return; var f = r.foot || [1, 1]; for (var j = 0; j < f[1]; j++) for (var i = 0; i < f[0]; i++) { var s = B.map && B.map.at(r.x + i, r.y + j); if (s && s.teamHeld) { s.walk = s.teamHeld.walk; delete s.teamHeld; } } });
    B.riders = (B.riders || []).filter(function (r) { return !r.team; }); B.cache = null;
  };
  Battle.dismount = function (B, u) {
    if (!u || !u.mounted) return;
    if (u.footSheet) { u.sheet = u.footSheet; delete u.footSheet; }
    if (u.footSize) { u.size = u.footSize === 1 ? undefined : u.footSize; if (u.size === undefined) delete u.size; delete u.footSize; }
    if (u.footSpeed != null) { u.speed = u.footSpeed; delete u.footSpeed; } /* (11-13, his fight of 03:09Z: Amara, come down off her grey at the south mouth, dashed 80 ft -- the grey's 40 a stride was still hers on foot) */
    u.mounted = false; if (B) B.cache = null;
  };
  // the escaped fight's last line (11-15, Griz: "3 fix the line" -- at Web Gulch Vivian's LEAVE took the party out and the card said only OUT THE WAY THEY CAME IN.;
  // a floor's fight has no leave card, noCards): where one out takes the party (Battle.takesParty), the line names the one who led them out
  Battle.outLine = function (B) {
    var r = B.retreat, u = r && B.takesParty() ? B.units.filter(function (w) { return w.id === r.by; })[0] : null;
    return u ? u.name.toUpperCase() + ' GETS THE PARTY OUT THE WAY THEY CAME IN.' : 'OUT THE WAY THEY CAME IN.';
  };
  // the VICTORY panel's request from a fight's pay lines (theirs start with the head, '{y}Victory!{/}' or '{y}What fell{/}'): null when there is no pay to show (js/ui.js victory)
  Battle.victoryOf = function (paid) {
    paid = [].concat(paid || []).filter(Boolean); if (!paid.length) return null;
    var h = window.DS.stripCodes(paid[0]).trim(), head = /^(victory!?|what fell)$/i.test(h);
    return { title: head ? h.replace(/!$/, '').toUpperCase() : 'VICTORY', lines: head ? paid.slice(1) : paid };
  };

  // A FIGHT OVER IN THE MIDDLE OF A MOVE (11-07, the gridfix-1107 seat; his play of 11-06, Gennet on the path: she walked, took Vivian's and Lymen's opportunity attacks to
  // 16 of 33 -- she yields at half -- and then shot Aurdin, Lymen asked for his opportunity attack and a Divine Smite on her after she had yielded): read after each
  // opportunity attack and readied strike on a mover, it stops the walk there, asks no more reactions, and ends an AI mover's turn (ai.js AI.turn catches AI.TURN_OVER;
  // the end itself is read at the turn's end as ever, below)
  Battle.prototype.overStop = function (u) { if (!this.over()) return false; u.anim = 'idle'; if (this.aiMover === u && D.ai && D.ai.TURN_OVER) throw D.ai.TURN_OVER; return true; };
  Battle.prototype.alive = function (side) { return this.units.filter(function (u) { return u.side === side && !u.dead && u.hp > 0; }); };
  function besideHung(u, h) { // (is there a square beside the hung one u stands on or could?)
    if (G.dist(h, u) <= 5) return true;
    for (var y = h.y - 1; y <= h.y + (h.size || 1); y++) for (var x = h.x - 1; x <= h.x + (h.size || 1); x++) if (G.map.at(x, y) && G.canStand(u, x, y) && G.dist(h, u, null, null, x, y) <= 5) return true;
    return false;
  }
  Battle.prototype.over = function () {
    // a fight that must not let them go (the wagon yard: fight.noEscape): one got away, and it is lost
    if (this.fight.noEscape && !this.alive('foe').length && this.units.some(function (u) { return u.fled; })) return 'lost';
    // a fight that ends when one got away and none of them is left standing on the field (the wagon yard and the chase's first catch, fight.fledEnds -- RULED 11-06, Griz on the yard:
    // "the fight shouldn't end when only one of them escapes - we'll have to work on that", then "4 - lean": 'fled' only with no foe left standing and one away; both down is won, below;
    // one killed and one gone, the chase goes after the one -- js/inn.js In.yardFight, js/chase.js. It reverses 09-27's "either of the pair on the road is the chase")
    if (this.fight.fledEnds && !this.alive('foe').filter(function (u) { return !u.summon; }).length && this.units.some(function (u) { return u.side === 'foe' && u.fled; })) return 'fled';
    // bright light under the roost (the Light cantrip, Daylight): the roof lets go -- the 8-bit game's RoostFail runs on it
    // (RULED 09-28: the roost law is canon; fire and thunder stay greyed, the one thing to remember is not to cast light)
    if (this.roostBroken) return 'roost';
    // the skylight broken (a defend fight, 10-04 night): the Edifice is breached, and it is lost
    if (this.units.some(function (u) { return u.object && u.breachLoses && (u.dead || u.hp <= 0); })) return 'lost';
    // (a foe turned wholly to stone -- Flesh to Stone's third failed save -- holds no fight open: it had stalled one for good, 10-01)
    if (!this.alive('foe').filter(function (u) { return !u.summon && !u.screenPane /* (the General's great screen, js/generalcut.js: glass is no opponent) */ && !u.dominated && !u.conds.petrified && !u.idleGuard /* (a shield guardian idle, its amulet on the floor: no opponent -- his 11-26 "qualifies as win if no other opponents", js/constructs.js) */ && !(u.conds.stoning && u.conds.stoning.done); }).length && !this.units.some(function (u) { return u.side === 'foe' && u.regenDown && !u.dead; }) && !(this.late || []).some(function (l) { return l.foes && l.foes.length && l.round !== Infinity; })) return 'won'; // (a troll down and knitting holds it open: 10-05) (so does a late wave of foes still to come: Battle.lateOut -- not one held for a call that never came, the Skylights' spiders, 10-05 evening)
    // one who yields when he is beaten (the cleric at Deepholm's door): at half his hit points, standing, it is over (the
    // 8-bit battle's `yields`: a blow that drops him from above half to nothing kills him instead)
    if (this.units.some(function (u) { return u.side === 'foe' && u.yields && u.hp > 0 && u.hp <= u.maxhp / 2; })) return 'yielded';
    // one whose fall ends it (a guest the party swore to bring back: Corwen Dace in the deep gallery -- RULED 10-01c, Griz: "game over if the kid falls")
    if (this.units.some(function (u) { return u.vital && u.side === 'party' && (u.dead || u.hp <= 0); })) return 'lost';
    // one of the party killed outright in a story fight (massive damage, Battle.hurt): the game is over (RULED 10-06)
    if (this.slainLost) return 'lost';
    // the four all down, and a guest alone left standing, out of its tendrils' reach (in it, it reels him up: js/ai.js reelUp), who cannot get beside one hung from the roof, the last
    // of them -- on the floor under it, or every square by it taken by the fallen: it cannot come to him nor he to it, and the fight went on for good (the class bench's hwroper, 3 of 60 -- js/highway2.js HW.hangRoper, 12-21)
    var hungF = this.alive('foe'), upP = this.alive('party').filter(function (u) { return !u.familiar && !u.summon; });
    if (hungF.length && upP.length && hungF.every(function (u) { return u.roofHang && u.fz != null; }) && upP.every(function (u) { return u.src && u.src.guest && hungF.every(function (h) { return G.dist(h, u) > Battle.gripReach(h) && (h.fz - G.gzAt(u, u.x, u.y) >= 4 * G.map.def.step || !besideHung(u, h)); }); })) return 'lost';
    // one out, all out (a fight's `oneLeavesAll`: the Wet since 09-30e, the Keeper 10-04 -- Griz: "can we do the 'pull the rest of the party' we do with the Wet escape?"; and every
    // fight but a story's since 10-15: Battle.takesParty)
    if (this.takesParty() && this.units.some(function (u) { return u.side === 'party' && u.left && !u.familiar && !u.summon && !u.ally; })) return 'escaped';
    // none of the party left on the field: lost, unless one of them got out (the climb's campfire; Griz, 09-27), or the rest
    // are still on their way out of the inn (this.reserve)
    // (a familiar left alone keeps no fight going, and one sent to its pocket of the world got nobody out)
    // (nor do summoned creatures: they go when their caster's concentration does)
    // (nor a hero turned to stone -- Flesh to Stone's third failed save, the foe side's test above: it never acts again; a party all stone is a lost fight, 10-01)
    if (!this.alive('party').filter(function (u) { return !u.object && !u.familiar && !u.summon && !u.ally && !u.dominated && !u.loose && !(u.conds && (u.conds.petrified || (u.conds.stoning && u.conds.stoning.done))); }).length) return this.reserve.length || (this.late || []).some(function (l) { return l.party; }) ? null : this.units.some(function (u) { return u.left && !u.familiar && !u.summon; }) ? this.escapeEnd() : 'lost'; // (the party still behind the doors is no lost fight: Battle.lateOut, 10-05)
    return null;
  };
  // the rest of the party out of the inn (the lone investigator's round-two help): onto the free squares nearest the fight's
  // entry, each on its own initiative
  Battle.prototype.joinReserve = function* (from) { // (from: the square they come out by -- the inn's front door on the floor's own yard fight, js/roam.js R.fight, 11-18)
    var self = this, come = this.reserve, e0 = from || ((this.entrySq || (this.fight && this.fight.entry) || this.map.def.entry) || [])[0], names = []; // (this.entrySq: the squares the party came in on -- a named start's, Battle.enter)
    this.reserve = [];
    come.forEach(function (u) {
      if (u.familiar) { self.units.push(u); return; } // (a familiar comes riding its wizard, and has no initiative of its own)
      var at = null, bd = Infinity;
      for (var y = 0; y < G.map.h; y++) for (var x = 0; x < G.map.w; x++) { if (!G.canStand(u, x, y)) continue; var d = Math.hypot(x - e0[0], y - e0[1]); if (d < bd) { bd = d; at = [x, y]; } }
      if (!at) return;
      u.x = at[0]; u.y = at[1]; u.facing = 5; u.anim = 'idle'; u.animT = self.t; u.flash = 0; u.reaction = 1; u.conds = u.conds || {};
      if (u.hp <= 0) u.ko = true;
      self.units.push(u); names.push(u.name);
      u.initRoll = D.d(20) + u.init;
      var k = 0; while (k < self.order.length && self.order[k].initRoll >= u.initRoll) k++;
      self.order.splice(k, 0, u);
      FX.sparkle(u, 'gold', 10);
    });
    if (!names.length) return;
    this.focus(come[0]); D.sfx('popup');
    this.card(['{y}' + names.join(', ') + '{/} ' + (names.length > 1 ? 'come' : 'comes') + ' out of the inn!  {g}(' + come.map(function (u) { return shortName(u) + ' ' + u.initRoll; }).join(' · ') + '){/}'], 360, undefined, BEAT);
    yield 50;
  };

  // the way from where it stands to a square, eight ways, round the walls (and round the others too, when `solid`), on the level it starts from (the street's ground; the roof's
  // glass for the garrison out of the hatch, 10-05): the steps, not the square it starts on
  Battle.route = function (u, to, solid) {
    var key = function (x, y) { return x + ',' + y; }, prev = {}, q = [[u.x, u.y]], seen = {}, z0 = G.gzAt(u, u.x, u.y); seen[key(u.x, u.y)] = 1;
    var ok = function (x, y) { return G.canStand(u, x, y, solid ? null : { ghost: true }) && Math.abs(G.gzAt(u, x, y) - z0) <= G.map.def.step; }; // (on its own level: a climber's big body may straddle any face, and the walk-in took the trolls over the top of the facade above the first fountain -- 10-05, Griz: "Monsters are walking on top of the wall over the first fountain on entry")
    while (q.length) {
      var c = q.shift(); if (c[0] === to[0] && c[1] === to[1]) break;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
        var nx = c[0] + dx, ny = c[1] + dy; if ((!dx && !dy) || seen[key(nx, ny)]) continue;
        if (!ok(nx, ny) || (dx && dy && (!ok(c[0] + dx, c[1]) || !ok(c[0], c[1] + dy)))) continue; // (no corner cut past a wall)
        seen[key(nx, ny)] = 1; prev[key(nx, ny)] = c; q.push([nx, ny]);
      }
    }
    if (!seen[key(to[0], to[1])]) return null;
    var out = [], p = to; while (p && !(p[0] === u.x && p[1] === u.y)) { out.unshift(p); p = prev[key(p[0], p[1])]; }
    return out;
  };
  // walk a file of them in: each { u, from, to, face, froms? -- its own other ways in }, the next set down on its `from` once that is clear, a step each a beat (the Skylights' waves, Battle.arrive; the garrison
  // out of the hatch, Battle.hatchOut -- 10-05)
  Battle.prototype.walkIn = function* (file, look) {
    var self = this, U = this.units, pending = file.slice(), going = [], guard = 0;
    var froms = []; file.forEach(function (f) { if (!froms.some(function (q) { return q[0] === f.from[0] && q[1] === f.from[1]; })) froms.push(f.from); });
    // (a late wave walks onto a street already fought over -- 10-05, Griz: "seemed like i broke it when the dwarves came outside, but I think it came back": a trooper's square was taken,
    // it gave up on the vault's doorstep, and the next one out of that door waited the walk-in's whole guard, twenty seconds, before it was set down. Now a square taken is traded for the
    // nearest open one, never a door or a road's mouth the file comes in by; one waiting on a blocked way in takes another of the file's)
    var retarget = function (g) { if (G.canStand(g.u, g.to[0], g.to[1])) return false; var alt = Battle.nearSq(g.u, g.to, froms); if (!alt) return false; g.to = alt; return true; };
    while ((pending.length || going.length) && guard++ < 150) {
      var nx0 = pending[0];
      if (nx0) { var hx = nx0.u.x, hy = nx0.u.y; nx0.u.x = nx0.from[0]; nx0.u.y = nx0.from[1];
        // (its way in blocked: another of the file's -- its own `froms` when it has them, the nearest first. 10-08, Griz: "one of the rats in the game show (tier 1 wave 2/2) starts
        // from the north and runs past everyone to join the other 2": the file's first clear way in was the goblins' west road, and a rat walked the whole hall)
        if (!G.canStand(nx0.u, nx0.u.x, nx0.u.y)) { var f0 = nx0.from, frA = (nx0.froms || froms).filter(function (q) { return G.canStand(nx0.u, q[0], q[1]); }).sort(function (a, b) { return Math.hypot(a[0] - f0[0], a[1] - f0[1]) - Math.hypot(b[0] - f0[0], b[1] - f0[1]); })[0]; if (frA) { nx0.from = frA; nx0.u.x = frA[0]; nx0.u.y = frA[1]; } }
        if (G.canStand(nx0.u, nx0.u.x, nx0.u.y)) {
          pending.shift(); U.push(nx0.u); (nx0.riders || []).forEach(function (r) { U.push(r); });
          retarget(nx0); nx0.u.anim = 'idle'; nx0.u.animT = self.t; nx0.steps = Battle.route(nx0.u, nx0.to) || []; nx0.held = 0; going.push(nx0);
          if (nx0.spark) FX.sparkle(nx0.u, 'gold', 10);
        } else { nx0.u.x = hx; nx0.u.y = hy; }
      }
      going.forEach(function (g) {
        for (var sN = 0, nS = g.dash ? 2 : 1; sN < nS && g.steps.length; sN++) { // (`dash`: two squares a beat, the tween sliding both -- the Skylights' first trolls at a run, 10-05)
          var to = g.steps[0];
          if (!G.canStand(g.u, to[0], to[1])) { if (++g.held % 4 === 0) { if (retarget(g)) g.held = 0; var r2 = Battle.route(g.u, g.to, true); if (r2) g.steps = r2; else if (g.held >= 8) g.steps = []; } return; } // (another in the way: wait, then go round -- its own square taken, the nearest open one instead -- and with no way round, it stops where it is: 10-05, Griz: "is it freezing with the second troll still trying to walk?")
          g.held = 0; g.steps.shift();
          if (!sN) g.u.tween = { fx: g.u.x, fy: g.u.y, fz: G.gzAt(g.u, g.u.x, g.u.y), t: 0, dur: STEP_FRAMES, mode: null };
          g.u.facing = D.spr.facingFor(to[0] - g.u.x, to[1] - g.u.y); g.u.anim = 'walk'; g.u.x = to[0]; g.u.y = to[1];
        }
      });
      going = going.filter(function (g) { if (g.steps.length && guard < 149) return true; if (g.u.x !== g.to[0] && G.canStand(g.u, g.to[0], g.to[1])) { g.u.x = g.to[0]; g.u.y = g.to[1]; } g.u.anim = 'idle'; g.u.facing = g.face; return false; });
      if (look) look(going[0] || file[file.length - 1]);
      yield STEP_FRAMES;
    }
    pending.forEach(function (p) { var to = G.canStand(p.u, p.to[0], p.to[1]) ? p.to : Battle.nearSq(p.u, p.to); if (to) { p.u.x = to[0]; p.u.y = to[1]; U.push(p.u); (p.riders || []).forEach(function (r) { U.push(r); }); p.u.anim = 'idle'; p.u.facing = p.face; } }); // (one that never got its way in: set down where it was to stand -- or, that taken, the nearest open square on its level: a late wave comes in on a street already fought over, 10-05)
  };
  // the nearest square to `to` that u may stand on, on to's own level, a ring at a time (Battle.walkIn's last resort)
  Battle.nearSq = function (u, to, avoid) { // (avoid: squares not to settle on -- a walk-in's doors and road mouths, 10-05)
    var z0 = G.map.gz(to[0], to[1]), st = G.map.def.step;
    for (var r = 1; r <= 8; r++) for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      var x = to[0] + dx, y = to[1] + dy, s = G.map.at(x, y);
      if ((avoid || []).some(function (q) { return q[0] === x && q[1] === y; })) continue;
      if (s && G.canStand(u, x, y) && Math.abs(G.map.gz(x, y) - z0) <= st) return [x, y];
    }
    return null;
  };
  // a fight's opening before the first round (a fight's `arrive`; the Edifice's, 10-05, Griz: "Have pyro come out followed by the party then the doors lock behind them. Have the
  // monsters come from the north road, the team pop out and then initiative" -- and the same day, the waves: "villagers that flee from the buildings to the south road as 2 trolls
  // come in, then a group of 4 from each of silverton's stables that will engage those trolls, with the two that come in with the giants and the party popping out after"): the
  // waves in their order (arrive.waves: each { foes: [ids], allies: [ids], flee: { from: [[x, y]], to: [[x, y]] }, card } -- with none, every foe with a `from` as one wave under
  // arrive.road): the foes walk in from their `from` to the squares they hold, in step, each setting off when its way in is clear, the townsfolk running for the south road beside the
  // first (made here, gone once they are down it), the lent allies up from theirs; then the doors (arrive.doors) stand open and the party comes out of them -- its guests first, then
  // the four in their order -- each to the square it was seated on; then the doors shut behind them (arrive.lock), and the fight rolls initiative. Before the fight: nothing spent, no
  // one provoked. A bench counts the beats (mode=skylights1005)
  Battle.prototype.arrive = function* () {
    var self = this, A = this.fight.arrive, U = this.units, m = this.map;
    var W8 = this.arriving || this.offstage(), foes = W8.foes, ours = W8.ours, riders = W8.riders, allies = W8.allies || []; this.arriving = null;
    var byId = function (ids, pool) { return (ids || []).map(function (id) { return pool.filter(function (u) { return u.id === id; })[0]; }).filter(Boolean); };
    var look = function (g) { if (g) self.keepInView(g.u); };
    var waves = A.waves || [{ foes: foes.map(function (u) { return u.id; }), card: A.road }];
    var late = this.late = this.late || []; // (a wave with a `round`, and the party when arrive.party has one: held off the field till the start of that round -- Battle.lateOut, 10-05)
    this.beats = 0;
    for (var w = 0; w < waves.length; w++) {
      if (waves[w].round || waves[w].king || waves[w].whistle) { late.push({ round: waves[w].round || Infinity, king: waves[w].king || 0, whistle: !!waves[w].whistle, wave: waves[w], foes: byId(waves[w].foes, foes), allies: byId(waves[w].allies, allies) }); continue; } // (`king`: held with no round till the king goes up his own way -- js/pyro.js S.toRoof gives it one; the Skylights' second garrison wave, 10-05 evening) (`whistle`: held till the fight's `whistler` calls it -- ai.js whistle; the Skylights' spiders, the same evening)
      var wv = waves[w], fs = byId(wv.foes, foes), als = byId(wv.allies, allies), mvs = byId(wv.move, U).filter(function (u) { return u.then0; }), file = [];
      if (fs.length) { this.focus({ x: fs[0].from0[0], y: fs[0].from0[1] + 4, size: fs[0].size }); D.sfx('encounter'); }
      else if (als.length) { this.focus({ x: als[0].from0[0], y: als[0].from0[1] - 4, size: 1 }); D.sfx('popup'); }
      else if (mvs.length) this.focus(mvs[0]);
      if (wv.card) this.card([wv.card], 360, undefined, BEAT);
      fs.forEach(function (u) { file.push({ u: u, from: u.from0, to: [u.x, u.y], face: D.spr.facingFor(1, 0), dash: !!wv.dash }); });
      mvs.forEach(function (u) { file.push({ u: u, from: [u.x, u.y], to: u.then0.slice(), face: D.spr.facingFor(1, 0) }); }); // (a second leg for those already on the field, to each one's `then` -- 10-05, Griz: "give the front trolls another move before the troops arrive")
      var folk = wv.flee ? this.townsfolk(wv.flee) : [];
      folk.forEach(function (f) { file.push(f); });
      als.forEach(function (u) { file.push({ u: u, from: u.from0, to: [u.x, u.y], face: D.spr.facingFor(-1, 0) }); });
      if (file.length) { yield* this.walkIn(file, look); yield 30; }
      if (wv.flee && wv.flee.stay) self.folkStay = (self.folkStay || []).concat(folk.map(function (f) { return f.u; })); // (they wait at the road's foot till the next ones come up it -- Battle.lateOut; the Skylights' first trolls run at them, 10-05)
      else folk.forEach(function (f) { var k = U.indexOf(f.u); if (k >= 0) U.splice(k, 1); }); // (off down the south road and gone)
      this.beats++;
    }
    var lateU = []; late.forEach(function (l) { lateU = lateU.concat(l.foes || [], l.allies || []); });
    var left = foes.concat(allies).filter(function (u) { return U.indexOf(u) < 0 && lateU.indexOf(u) < 0; }); // (any the waves never named -- the bench's `plus` trolls -- come in last, down the road behind the rest)
    if (left.length) { yield* this.walkIn(left.map(function (u) { return { u: u, from: u.from0, to: [u.x, u.y], face: D.spr.facingFor(1, 0) }; }), look); yield 20; }
    if (ours.length && A.party && A.party.round) { late.push({ round: A.party.round, party: true, ours: ours, riders: riders }); return; } // (the party behind the doors till its round: Battle.lateOut)
    if (ours.length) yield* this.doorsOut(ours, riders);
  };
  // the party out of the doors (arrive.doors): its guests first (Pyro leads them out), then the four in their order, each to the square it was seated on; the doors shut behind them
  Battle.prototype.doorsOut = function* (ours, riders) {
    var self = this, A = this.fight.arrive, m = this.map, look = function (g) { if (g) self.keepInView(g.u); };
    var lead = function (u) { return (self.fight.guests || []).indexOf(u.id) >= 0 ? 1 : 0; }; // (the fight's own guests: the bench makes everyone a guest)
    ours.sort(function (a, b) { return lead(b) - lead(a); });
    m.doorsOpen = true; this.focus({ x: A.doors[0][0], y: A.doors[0][1] + 1, size: 1 }); if (A.open) this.card([A.open], 300, undefined, BEAT); D.sfx('earth');
    yield 30;
    yield* this.walkIn(ours.map(function (u, i) { return { u: u, from: A.doors[i % A.doors.length], to: [u.x, u.y], face: D.spr.facingFor(-1, 0), spark: true, riders: (riders || []).filter(function (r) { return r.master === u; }) }; }), look);
    m.doorsOpen = this.passagesOpen;
    if (A.lock) { this.card(['{y}' + A.lock + '{/}'], 360, undefined, BEAT); D.sfx('clack'); }
    yield 40;
  };
  // the late ones (10-05, Griz: "I'd also like to stall them another round (citizens go get them) and stall another round before the heroes show up (word went down the road quick and a
  // teleport is fast, but the action should be in play before they get there - potential lever)"): at the start of a wave's `round`, or arrive.party.round, they come in as they would
  // have before the first round -- a wave down its road under its card, the party out of the doors -- and are dealt into the order on their own rolls
  Battle.prototype.lateOut = function* () {
    var self = this, now = (this.late || []).filter(function (l) { return l.round <= self.round; }), look = function (g) { if (g) self.keepInView(g.u); };
    if (!now.length) return;
    this.late = this.late.filter(function (l) { return now.indexOf(l) < 0; });
    if (this.folkStay) { var U0 = this.units; this.folkStay.forEach(function (f) { var k = U0.indexOf(f); if (k >= 0) U0.splice(k, 1); }); this.folkStay = null; } // (the street's people at the road's foot, gone down it as the next ones come: a wave's flee.stay, 10-05)
    for (var i = 0; i < now.length; i++) {
      var l = now[i], before = this.units.slice();
      if (l.party) yield* this.doorsOut(l.ours, l.riders);
      else if (l.walk) { // (one on its way back onto the field -- Pyro out of the falls' curtain, js/pyro.js: its turn kept in the order)
        if (l.card) this.card(['{y}' + l.card + '{/}'], 320, undefined, BEAT); this.focus({ x: l.walk[0].from[0], y: l.walk[0].from[1], size: 1 }); yield 20;
        yield* this.walkIn(l.walk.map(function (w) { return { u: w.u, from: w.from, to: w.to, face: w.face != null ? w.face : D.spr.facingFor(0, 1), spark: true }; }), look);
        l.walk.forEach(function (w) { delete w.u.away; });
      }
      else {
        var wv = l.wave, file = [];
        if (l.foes.length) { this.focus({ x: l.foes[0].from0[0], y: l.foes[0].from0[1] + 4, size: l.foes[0].size }); D.sfx('encounter'); }
        else if (l.allies.length) { this.focus({ x: l.allies[0].from0[0], y: l.allies[0].from0[1] - 4, size: 1 }); D.sfx('popup'); }
        if (wv.card) this.card([wv.card], 360, undefined, BEAT);
        l.foes.forEach(function (u) { file.push({ u: u, from: u.from0, to: [u.x, u.y], face: D.spr.facingFor(1, 0), dash: !!wv.dash }); });
        l.allies.forEach(function (u) { file.push({ u: u, from: u.from0, to: [u.x, u.y], face: D.spr.facingFor(-1, 0) }); });
        if (file.length) { yield* this.walkIn(file, look); yield 20; }
        if (this.skylight) l.foes.forEach(function (u) { if (!u.free) u.mission = 'skylight'; });
      }
      var ordered = this.order; this.dealIn(this.units.filter(function (u) { return before.indexOf(u) < 0 && !u.familiar && !u.object && !u.look && ordered.indexOf(u) < 0; })); // (one back on the field keeps its place in the order)
      yield 30;
    }
  };
  // into the order on their own rolls, mid-fight (the garrison out of the hatch, the late waves)
  Battle.prototype.dealIn = function (came) {
    var self = this;
    came.forEach(function (u) {
      var d = D.d(20); if (u.initAdv) d = Math.max(d, D.d(20)); u.initRoll = d + u.init;
      var at = 0; while (at < self.order.length && (self.order[at].initRoll > u.initRoll || (self.order[at].initRoll === u.initRoll && self.order[at].abil.dex >= u.abil.dex))) at++;
      self.order.splice(at, 0, u);
    });
    if (came.length) this.card(['{y}INITIATIVE{/}  ' + came.map(function (u) { return shortName(u) + ' ' + u.initRoll; }).join(' · ')], 300, undefined, BEAT);
  };
  // the street's people (a wave's `flee`, 10-05): townsfolk made for the look of it -- ours, no one's target, never in the order -- each at a door or an alley's mouth, running for a
  // square down the south road; walked with the wave by walkIn and taken off the field after. They wear the art desk's townsfolk since 10-27 -- the man, the woman and
  // the child in turn (data/foes.js commoner: ART-09 and ART-52, tools/townsfolk-sheet.py); the plain men's sheets before, kept as the fallback
  Battle.FOLK = ['commoner', 'commonerwoman', 'commonerchild'];
  Battle.prototype.townsfolk = function (fl) {
    var self = this, kinds = Battle.FOLK.filter(function (k) { return !!D.FOES[k]; }), out = [];
    if (!kinds.length) kinds = ['crewman', 'thug', 'bandit', 'brawler'].filter(function (k) { return !!D.FOES[k]; });
    (fl.from || []).forEach(function (fr, i) {
      var u = self.makeFoe({ id: 'folk' + i, kind: kinds[i % kinds.length], at: fr, side: 'party', ally: true });
      u.name = 'Townsfolk'; u.look = true; u.attacks = {}; u.multi = 1; u.hp = u.maxhp = 4; u.lvl = 1;
      var to = (fl.to || [])[i % Math.max(1, (fl.to || []).length)] || fr;
      out.push({ u: u, from: fr, to: to, face: D.spr.facingFor(0, 1) });
    });
    return out;
  };
  // the garrison out of the hatch (the fight's `hatch`: { from: [[x, y]], after: rounds, card }, its allies those marked `hatch`, held off the field; 10-05, Griz: "In the 8 bit
  // there's a solskaft guy 'drilling' soldiers (I think 4?) that group could come out the top door when the first bang hits the skylight (next round, maybe 2 after)"): `after` rounds
  // past the first blow that hurts the glass (Battle.hurt sets skyHit; 1, the seat's call between his "next round, maybe 2 after"), they walk out of the hatch's squares onto the roof
  // to the squares they hold, roll initiative and are dealt into the order
  Battle.prototype.hatchOut = function* () {
    var self = this, H = this.fight.hatch, held = this.held || []; this.held = [];
    if (!H || !held.length) return;
    if (H.doors) { this.map.doorsOpen = true; D.sfx('earth'); } // (out of the vault's doors, the leaves open while they come -- the Skylights since 10-05 late)
    this.focus({ x: H.from[0][0], y: H.from[0][1] + (H.doors ? 1 : 0), size: 1 }); D.sfx('clack'); if (H.card) this.card(['{y}' + H.card + '{/}'], 420, undefined, BEAT); yield 30;
    yield* this.walkIn(held.map(function (u, i) { return { u: u, from: H.from[i % H.from.length], to: [u.x, u.y], face: D.spr.facingFor(0, H.doors ? 1 : -1), spark: true }; }), function (g) { if (g) self.keepInView(g.u); });
    if (H.doors) this.map.doorsOpen = this.passagesOpen;
    var dealt = held.filter(function (u) { return self.units.indexOf(u) >= 0; });
    dealt.forEach(function (u) {
      u.initRoll = D.d(20) + u.init;
      var at = 0; while (at < self.order.length && (self.order[at].initRoll > u.initRoll || (self.order[at].initRoll === u.initRoll && self.order[at].abil.dex >= u.abil.dex))) at++;
      self.order.splice(at, 0, u);
    });
    this.hatched = this.round;
    this.card(['{y}INITIATIVE{/}  ' + dealt.map(function (u) { return shortName(u) + ' ' + u.initRoll; }).join(' · ')], 300, undefined, BEAT);
    yield 30;
  };
  // off the field until they arrive (Battle.enter, as soon as everyone is made, so the entry card shows an empty street): the foes on the road and everyone behind the doors, kept
  // on this.arriving with the squares they were seated on (a bench marks this.arriving.ours as it marks the units)
  Battle.prototype.offstage = function () {
    var U = this.units, A = this.fight.arrive || {};
    var foes = U.filter(function (u) { return u.side === 'foe' && u.from0; }), ours = A.doors ? U.filter(function (u) { return u.side === 'party' && !u.object && !u.riding && !u.ally; }) : [];
    var allies = U.filter(function (u) { return u.ally && u.from0 && !u.hatch; }), held = U.filter(function (u) { return u.ally && u.hatch; }); // (the lent ones that walk in with a wave; those held behind the hatch till it opens -- Battle.hatchOut, 10-05)
    var riders = U.filter(function (u) { return u.riding && ours.indexOf(u.master) >= 0; });
    foes.concat(ours, riders, allies, held).forEach(function (u) { U.splice(U.indexOf(u), 1); });
    this.held = held;
    return (this.arriving = { foes: foes, ours: ours, riders: riders, allies: allies });
  };
  // a line said the first time a foe goes up a face (a fight's `climbLine`, { who, line }; the Edifice's, 10-05, Griz: "Have pyro say 'they're going for the skylights' when the first one
  // climbs?"): after the turn it climbed in, 10 ft or more up or clinging to the face, by the one the fight names -- if that one is up to say it
  Battle.prototype.climbSay = function* () {
    var CL = this.fight.climbLine, st = this.map.def.step;
    if (!CL || this.climbSaid) return;
    var up =this.units.filter(function (w) { return w.side === 'foe' && G.standing(w) && ((w.hang && w.hang.face && G.hanging(w)) || G.gzAt(w, w.x, w.y) >= 4 * st); })[0];
    if (!up) return;
    var who = this.units.filter(function (w) { return (w.id === CL.who || w.kind === CL.who) && G.standing(w) && !w.left; })[0];
    if (!who) return; // (not out yet -- the party late behind the doors, 10-05: he says it when he is, if one is still up there)
    this.climbSaid = true;
    this.focus(up); D.sfx('popup');
    this.card(['{y}' + who.name + '{/}: "' + CL.line + '"'], 420, undefined, BEAT);
    yield 50;
  };

  // the defend fight's glass on the field (run, below; and the Skylights show, js/skyshow.js, 10-05 night)
  Battle.prototype.skyUp = function () {
    // (spellProof: no spell aimed at it takes it, whatever its words say of objects -- Shatter's area alone reaches it, magic.js area. 10-05 night, Griz: "we got 1 thunder spell
    // that's AoE should damage - and as far as I know, we're not letting other ones impact it"; before, "SRD only shatter is even nicer")
    var skd = this.map.def.skylight, sky = { id: 'skylight', name: skd.name || 'the skylight', kind: 'object', object: true, spellProof: true, breachLoses: true, side: 'party', x: skd.at[0], y: skd.at[1], size: 1, hp: skd.hp || 120, maxhp: skd.hp || 120, ac: skd.ac || 13, threshold: skd.threshold || 0, resistAll: true, immune: ['poison', 'psychic'], condImmune: { all: true }, abil: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, saves: {}, conds: {}, attacks: {}, speed: 0, initRoll: -99, lvl: 1, prof: 0, sheet: null, facing: 0 };
    this.units.push(sky); this.skylight = sky;
    this.units.forEach(function (w) { if (w.side === 'foe' && !w.free) w.mission = 'skylight'; }); // (a foe marked `free` has no mission: the Skylights' first two trolls, met in the street -- 10-05)
    return sky;
  };
  // ------------------------------------------------------------------ the run: entry card, initiative, rounds
  Battle.prototype.run = function* () {
    var self = this;
    D.music(this.fight.music || 'battle'); // (it starts on the first key or click: browsers hold sound till then; a set piece's boss tune)
    if (D.postures) D.postures.start(this); // (the DM's laid foes, each by its rune's posture: its home, and the ambushers hidden with their Stealth held -- js/postures.js, 11-10)
    if (!this.fight.noCards) yield { entry: true }; // (the wet has none: RULED 09-30c, "no press e, just go")
    if (this.fight.announce) { this.card(this.fight.announce, 720, undefined, BEAT); D.sfx('popup'); yield 90; } // (said as the title card goes: the rings of flying's room -- js/flight-ai.js, 10-08)
    if (this.fight.arrive) yield* this.arrive(); // (the foes walk in and the party comes out, before initiative: the Edifice's, 10-05)
    // initiative: d20 + DEX (and the fighter's Remarkable Athlete), rolled once
    var rolls = this.units.map(function (u) { var d = D.d(20); if (u.initAdv) d = Math.max(d, D.d(20)); u.initRoll = d + u.init + (u.kind === 'keeper' && D.keeper ? D.keeper.CFG.initBonus : 0); return { u: u, d: d }; }); // (initAdv: the barbarian's Feral Instinct, 7; the Keeper's initiative bonus: js/keeper.js K.CFG.initBonus, 0 -- so a fight can be scripted for it to go first)
    // (a familiar has no initiative: its turn comes right after its caster's -- RULED 09-30, js/familiar.js FM.after)
    // a defend fight (F.defend; 10-04 night, Griz: "make the glass above the hole their target with a high damage resist that they'd eventually beat through - like they're trying to make
    // entry into the dwarven place and this is a defend mission"): the map's `skylight` stands on the field as a thing of the party's side -- AC, hit points, a damage threshold, resistance
    // to everything (hurt) -- no turn of its own, no square to stand on; every foe's mission (ai.js brute); broken, the fight is lost (over)
    if (this.fight && this.fight.defend && this.map && this.map.def && this.map.def.skylight) this.skyUp();
    this.order = this.units.filter(function (u) { return !u.familiar && !u.object && !u.look; }).sort(function (a, b) { return b.initRoll - a.initRoll || b.abil.dex - a.abil.dex; }); // (!u.look: the street's people waiting at the road's foot take no turns -- 10-05)
    this.card(['{y}INITIATIVE{/}  ' + this.order.map(function (u) { return shortName(u) + ' ' + u.initRoll; }).join(' · ')], 360, undefined, BEAT);
    yield 50;
    // SURPRISE (RULED 11-10, Griz: "we should have 'real' surprise"): any fight where creatures start hidden -- a lurker, a rune's AMBUSH, a story's hidden foes, one of
    // ours who hid -- rolls the SRD's (Battle.surpriseRoll, below: each hider's Stealth against each passive Perception on the other side); a story's `ambush` (the sect
    // blades at the rest) counts every foe as hiding. Inside the 8-bit game its scene has already said who saw whom (the 8-bit battle's `surprised`: the watch that missed
    // the blades, the roper's grab, the crept-up raid), so that side loses the first round and nothing is rolled here
    // (a story fight's own `surprised` at its door or on the bench: GreyFang's pit, 10-08 -- the Harbinger comes for him before anyone can move)
    var sur = (this.o.embed && this.o.embed.surprised) || (!this.o.embed && this.isStory() && this.fight.surprised) || null;
    if (sur === 'party' || sur === 'foes') {
      var side = sur === 'party' ? 'party' : 'foe';
      this.units.forEach(function (w) { if (w.side === side && w.hp > 0) w.conds.surprised = true; });
      this.card([sur === 'party' ? '{r}CAUGHT OFF GUARD{/}: they have the first round.' : '{y}THEY NEVER SAW YOU COMING{/}: the first round is yours.'], 360, undefined, BEAT);
      D.sfx(sur === 'party' ? 'encounter' : 'popup');
      yield 60;
    } else if (!this.o.embed) yield* this.surpriseRoll(null, { allHide: this.fight.ambush ? 'foe' : null }); // (the story's ambush rolled one Stealth, the best bonus, for every foe till 11-10)
    if (D.familiar && D.familiar.alarm) yield* D.familiar.alarm(this); // (the frog familiar's croak: its caster is never caught off guard)
    if (D.postures && D.postures.seenComing) yield* D.postures.seenComing(this); // (a rune's AMBUSH that was noticed is off: a plain fight from round 1 -- js/postures.js, 11-25)
    while (true) {
      this.round++;
      if (this.rec && D.rec && D.rec.checkpoint) D.rec.checkpoint(this); // (the play record kept as far as the fight has gone, each round: js/record.js, 10-02)
      if (this.reserve.length && this.round >= ((this.o.embed && this.o.embed.join) || 2)) yield* this.joinReserve();
      if (this.late && this.late.length) yield* this.lateOut(); // (a wave or the party held for its round: the Skylights' stables and heroes, 10-05)
      if (this.held && this.held.length && this.skyHit != null && this.round >= this.skyHit + ((this.fight.hatch && this.fight.hatch.after) || 1)) yield* this.hatchOut(); // (the garrison out of the hatch, the round after the first bang on the glass -- 10-05)
      for (var i = 0; i < this.order.length; i++) {
        var u = this.order[i];
        if (u.dead || u.away) continue; // (u.away: off the field on its way somewhere -- Pyro up the stair inside, js/pyro.js, 10-05)
        this.active = u;
        this.carryCheck(); // (a carrier fallen, or the carried up again: set down -- 10-13)
        if (u.carriedBy) { this.active = null; continue; } // (carried: no turn of its own)
        if (u.engulfing && D.engulf) yield* D.engulf.turnStart(this, u); // (the ones it has engulfed, at the start of its turn: the mound's crush, the cube's acid -- js/engulf.js, 11-25)
        if (D.constructs) { yield* D.constructs.turnStart(this, u); if (u.dead) { this.active = null; this.sweep(); var oC = this.over(); if (oC) { yield* this.finish(oC); return; } continue; } } // (at the start of its turn: the rug's Smother on the one it holds, its air -- js/constructs.js, 11-26)
        if (u.side === 'party' && !u.guest && !u.ally) yield* this.heroTurn(u);
        else if (this.show && u.show) yield* D.show.turn(this, u); // (the test ground's director, js/show.js: the AI's turn with its nudges about it)
        else { var fromR = null; if (this.rec && D.rec && D.rec.aiTurn) { try { D.rec.aiTurn(this, u); fromR = D.rec.foeFrom ? D.rec.foeFrom(this, u) : null; } catch (eR) { /* (the record must never stop a turn) */ } } if (G.aloft(u) && !u.floats && !u.roofHang && !u.tendrilUp && !(D.flightAI && D.flightAI.on(this.fight) && u.flies)) yield* this.flyTo(u, G.groundAt(u, u.x, u.y), true); yield* D.ai.turn(this, u); if (fromR) { try { D.rec.foeWalked(this, u, fromR); } catch (eR2) { /* (as above) */ } } } // (a watched fight's turns of ours are steps in its play record: js/record.js REC.aiTurn, 11-03 night; a foe's walk a line of the record's own, REC.foeWalked, 11-18) // (the AI keeps to the surface: one aloft comes down first -- flight at a height, 10-08)
        this.active = null;
        this.flyCheck();
        this.noteSeen(); // (what each one sees of its enemies at this turn's end: where an AI that sees no one goes to look, lastSeenOf)
        if (D.traits && D.traits.legendary && !this.over()) yield* D.traits.legendary(this, u); // (at the end of another creature's turn: a legendary action -- js/traits.js, 10-08)
        if (D.traits && D.traits.afterTurn && !this.over()) yield* D.traits.afterTurn(this, u); // (the mirror hyenas' laugh at a fall, the fear scale's turn-end save, the Harbinger's double -- js/traits.js, 10-08)
        if (this.readyArmed()) yield* this.readyAfter({ turnOf: u }); // (one of us down by what no blow or spell of the turn told: a turn's-end save, the ring's spirits -- the readied healers, 10-02)
        if (D.familiar && !u.familiar) yield* D.familiar.after(this, u); // (his familiar's turn, right after his: js/familiar.js)
        yield* this.wave();
        if (this.fight.climbLine && !this.climbSaid) yield* this.climbSay(); // (the first foe up a face: the fight's line -- Pyro's on the Edifice, 10-05)
        this.sweep();
        var o = this.over();
        if (o) { yield* this.finish(o); return; }
        i = this.order.indexOf(u); // (a new foe may have been dealt in ahead of it)
      }
    }
  };
  // a foe's name with its article: none for a named one (The Keeper) or a name that opens with its own ("The thing in the lake" -- secondact.js; 11-10, his record of 11-09,
  // his list RULED "fix": "The The thing in the lake falls")
  Battle.theName = function (u) { var s = shortName(u); return (u.named || /^the /i.test(s) ? '' : 'The ') + s; };
  Battle.theWord = function (u) { var s = shortName(u); return u.named ? s : /^the /i.test(s) ? 'the ' + s.slice(4) : 'the ' + s; }; // (the same mid-line: "swing at the thing in the lake", "at The Keeper" -- 11-10, his record: HELP's "at the The thing in the lake")
  var SHORT = { drow: 'Captain', phasespider: 'Spider', drider: 'Drider', spellweaver: 'Weaver', bugbearchief: 'Chief', hobsergeant: 'Sergeant', assassin: 'Blade', stonegiant: 'Giant', pudding: 'Pudding', giantspider: 'Spider', willem: 'Willem' };
  // (11-14, the bestiary lane's §47 open 2: the Giant Spider read "Spider" with Wolf Spiders in the same fight -- the short word only while no other kind of foe there reads as it too)
  function shortName(u) {
    if (u.side !== 'foe' || u.fname) return u.name;
    var sh = SHORT[u.kind]; if (!sh) return u.name;
    var B = this && this.units ? this : D.battle;
    if (B && (B.units || []).some(function (w) { return w !== u && w.side === 'foe' && w.kind !== u.kind && (SHORT[w.kind] === sh || (w.name || '').indexOf(sh) >= 0); })) return u.name;
    return sh;
  }

  // the second wave: when the gallery goes still, the cocoon on the far wall splits and what was in it drops out,
  // dealt into the initiative on its own roll. The hero whose blow did it keeps the rest of the turn.
  Battle.prototype.wave = function* () {
    var w = this.fight.wave !== undefined ? this.fight.wave : this.map.def.wave;
    if (!w || this.waved || this.over() !== 'won') return;
    this.waved = true;
    var u = this.makeFoe(w), best = null, bd = Infinity;
    for (var y = 0; y < G.map.h; y++) for (var x = 0; x < G.map.w; x++) {
      if (!G.canStand(u, x, y)) continue;
      var d = Math.hypot(x + (u.size - 1) / 2 - w.from[0], y + (u.size - 1) / 2 - w.from[1]);
      if (d < bd) { bd = d; best = [x, y]; }
    }
    if (!best) return;
    u.x = best[0]; u.y = best[1]; u.facing = 0;
    u.anim = 'idle'; u.animT = this.t; u.flash = 0; u.reaction = 1;
    u.tween = { fx: w.from[0] - (u.size - 1) / 2, fy: w.from[1] - (u.size - 1) / 2, fz: 46, t: 0, dur: this.pace(26, true) }; // the drop from the wall (paced on an AI's turn, as a step is: the pace runner's found list, 10-01c)
    this.units.push(u);
    // the split cocoon stays on the wall as a husk
    this.map.props.forEach(function (p) { if (p.kind === 'cocoon' && p.sq.x === w.from[0] && p.sq.y === w.from[1]) p.alpha = 0.3; });
    u.initRoll = D.d(20) + u.init;
    var at = 0;
    while (at < this.order.length && (this.order[at].initRoll > u.initRoll || (this.order[at].initRoll === u.initRoll && this.order[at].abil.dex >= u.abil.dex))) at++;
    this.order.splice(at, 0, u);
    this.focus(u);
    FX.sparkle(u, 'bone', 24);
    D.sfx('encounter'); D.music('boss');
    this.card(['{r}A cocoon on the far wall splits.{/} Something drops out of it on eight legs.', '{r}A DRIDER{/}: a drow above, a spider below.  {g}initiative ' + u.initRoll + '{/}'], 420, undefined, BEAT);
    yield 70;
  };
  Battle.prototype.shortName = shortName;
  // a foe's name with its article, "the"/"The" (cap) -- none for a named one, and one only for a name that opens with its own: the thing in the lake, the webbing on a hero, the
  // tendril (11-18: his records of 11-12, "REFUSED: The The thing in the lake is 10 ft away"; Battle.nm, the spells' and traits' own nm/Nm, the opportunity attack's words)
  function artName(u, cap, s) { return u.named ? s : (cap ? 'The ' : 'the ') + (/^the /i.test(s) ? s.slice(4) : s); }
  Battle.prototype.theOf = function (u, cap) { return u.side !== 'foe' ? u.name : artName(u, cap, this.shortName(u)); };
  // A hero's grapple (SRD 5.1, srd/08-combat.md Grappling; RULED 10-15, Griz: "Grapple should go on the action menu with dodge and help and such, appearing conditionally (empty hand, adjacent enemy)"): the one u holds; who may be seized (beside it, no more than one size larger, standing, not immune, not held by it already); the drag's half
  // speed (two or more sizes smaller: carried at its own); the grapple ended -- let go, escaped, out of reach, the grappler incapacitated (sweep)
  Battle.heldBy = function (B, u) { if (!u || !u.grappling) return null; var w = B.units.filter(function (x) { return x.id === u.grappling; })[0]; return w && !w.dead && w.conds.grappled && w.conds.grappled.by === u.id ? w : null; };
  Battle.grabbable = function (u, w) { return !!(w && G.hostile(u, w) && G.standing(w) && !w.object && !w.ethereal && !w.dead && w.hp > 0 && G.dist(u, w) <= 5 && G.dist(u, w) <= G.reachOf(u) && Battle.sizeCat(w) <= Battle.sizeCat(u) + 1 && !RU.immuneTo(w, 'grappled') && !(w.conds.grappled && w.conds.grappled.by === u.id)); };
  Battle.dragHalves = function (u) { var B = D.battle, w = B && (Battle.heldBy(B, u) || Battle.clawHeld(B, u).sort(function (a, b) { return Battle.sizeCat(b) - Battle.sizeCat(a); })[0]); return !!w && Battle.sizeCat(w) > Battle.sizeCat(u) - 2; }; // (and one carried in its claws: Battle.clawIn, 11-06)
  // Grappler (SRD 5.1, srd/05-feats.md; RULED 10-15, Griz: "1 - lets add grappler."): a hero with the feat and STR 13 (SRD 5.1, Feats: "If your Strength is reduced below 13 ... you can't benefit from the Grappler feat until your Strength is restored"), and
  // its advantage against the one it holds (rules.js RU.edges)
  Battle.grappler = function (u) { var h = u && u.src; return !!(h && window.DS.R.hasFeat(h, 'grappler') && (u.abil || h.abil).str >= 13); };
  Battle.grapplerOn = function (att, tgt) { return !!(tgt && tgt.conds && tgt.conds.grappled && tgt.conds.grappled.by === att.id && Battle.grappler(att)); };
  // the reach a creature's grip holds at: its longest attack's (the roper's 50-ft tendril, the chuul's 10-ft pincer -- js/ai.js keeps the same at its turn's start)
  Battle.gripReach = function (u) { var r = u.reach; Object.keys(u.attacks || {}).forEach(function (k) { r = Math.max(r || 0, (u.attacks[k] && u.attacks[k].reach) || 0); }); return G.reachOf(u, r); };
  // a hero's grip on a creature takes a hand: its versatile weapon in one hand while it holds (js/rules.js R.GRIPPING, R.twoHanded), re-gripped as a torch re-grips it (js/light.js
  // L.regrip) -- the d8, not the d10 (11-03 night, his "1 - longsword yes")
  Battle.gripFor = function (u) {
    var R = window.DS.R, h = u && u.src; if (!h || !h.equip || u.guest || !R.GRIPPING) return;
    if (u.grappling) R.GRIPPING.add(h); else R.GRIPPING.delete(h);
    if (D.light && D.light.regrip) D.light.regrip(u);
  };
  Battle.prototype.letGo = function (g, w, why) {
    if (!w || !w.conds.grappled) return;
    var hk = !!w.conds.grappled.hook; // (a dragger's hook on the net: js/features.js THE HOOK'S HOLD, 11-26 -- the one let go is in the net still, so never "free")
    delete w.conds.grappled; if (g && g.grappling === w.id) { delete g.grappling; Battle.gripFor(g); }
    if (w.conds.restrained && w.conds.restrained.pin) delete w.conds.restrained; if (g && g.conds.restrained && g.conds.restrained.pin) delete g.conds.restrained; // (a pin ends with the grapple: Grappler)
    var nm = w.side === 'foe' ? Battle.nm(w, true) : w.name;
    if (hk) { var gn = g ? g.name : 'the dragger'; this.card([why === 'hookdown' ? '{g}(' + nm + ' is down: ' + gn + '\'s hook lets go -- the net stays on){/}' : why === 'hooknet' ? '{g}(the net is off ' + nm + ': ' + gn + '\'s hook has nothing){/}' : why === 'reach' ? '{g}(' + nm + ' is out of the pike\'s reach: ' + gn + '\'s hook is off){/}' : why === 'incap' ? '{g}(' + gn + ' can hold no longer: the hook is off ' + nm + '){/}' : '{y}' + gn + '{/} takes the hook off ' + nm + '.'], 180); return; }
    if (why === 'release') this.card(['{y}' + g.name + '{/} lets go of ' + nm + '.'], 160);
    else if (why === 'escape') this.card(['{o}' + nm + ' breaks ' + (g ? g.name + '\'s' : 'the') + ' hold.{/}'], 180);
    else if (why === 'reach') this.card(['{g}(' + nm + ' is out of ' + (g ? g.name + '\'s' : 'the') + ' reach: the grapple ends){/}'], 180);
    else if (why === 'incap') this.card(['{g}(' + (g ? g.name : 'the grappler') + ' can hold no longer: ' + nm + ' is free){/}'], 180);
  };

  // the conditions' housekeeping after every turn (09-27, Griz: "check the rest of the status effects for the similar issue
  // poison and restrained were having"): what a creature holds ends with it. A stun or a fright it laid (the slam's, the
  // Moan's: till the end of its next turn) ends when it is gone, since that turn never comes; its concentration ends when it
  // is incapacitated (paralyzed, stunned, asleep: SRD), and so does a grip it holds (a grapple ends when the grappler is)
  Battle.prototype.sweep = function () {
    var self = this;
    this.units.forEach(function (s) {
      // a summoned creature at 0 HP is gone (SRD: "it disappears when it drops to 0 hit points")
      if (s.summon && s.hp <= 0 && !s.dead) { s.dead = true; s.left = true; s.deadT = self.t; FX.sparkle(s, 'moss', 8); }
      if (s.conds.paralyzed && s.conds.paralyzed.poison && !s.conds.poisoned) delete s.conds.paralyzed; // (paralyzed while poisoned: the poison ended -- Protection from Poison, a cure -- and the hold with it, 10-29)
      if (s.familiar && s.hp <= 0 && !s.dead && D.familiar && D.familiar.vanish) D.familiar.vanish(self, s); // (and a familiar: SRD 5.1, "it disappears")
      var gone = s.dead || s.fled || s.left || s.hp <= 0, incap = gone || s.conds.paralyzed || s.conds.stunned || s.conds.asleep || s.conds.incapacitated; // (incapacitated itself: Hideous Laughter's, Hypnotic Pattern's -- a concentrating foe kept its spell under them till 10-03, the review)
      if (gone) self.units.forEach(function (w) { ['stunned', 'frightened'].forEach(function (c) { if (w.conds[c] && w.conds[c].by === s.id && !(c === 'frightened' && w.conds.turned) && !(c === 'stunned' && w.conds[c].fresh === undefined && !w.conds[c].till)) delete w.conds[c]; }); }); // (a prayer's turning runs its minute out, whoever fell; nor does a spell's stun -- only the slam's and the moan's, laid with `fresh`, and a blow's, on a clock of its laying one's turns, go with the one who laid them)
      if (incap && s.conc) D.magic.endConc(self, s, gone ? 'gone' : 'incapacitated');
      // a spell held on creatures alone, every one of them dead or gone (M.concentrate's `on`): nothing left to hold -- END <the spell> leaves the ring (10-21)
      var off = function (m) { return m.dead || m.fled || m.left; };
      if (off(s)) self.units.forEach(function (w) { if (w !== s && w.conc && w.conc.on && w.conc.on.indexOf(s) >= 0 && w.conc.on.every(off)) D.magic.endConc(self, w, w.conc.on.length > 1 ? 'every one it held is gone' : 'nothing left to hold'); });
      if (incap && s.holding && s.holding.length) self.release(s);
      // a hero's grapple ends when the grappler is incapacitated, or when the one held is out of its reach (SRD 5.1, grappled: "if an effect removes the grappled creature from the reach") -- 10-15
      // (a dragger's HOOK holds the NET on one awake -- js/features.js THE HOOK'S HOLD, 11-26, his "the hook-hold and draggers lose interest at 0 hp, but healed from 0 folks still
      // have a net to deal with": the one held down at 0, the hook lets go there and then and the net stays on; the net off, the hook has nothing. From 11-25 to then one at 0 held
      // by a dragger stayed its cargo)
      if (s.conds.grappled) { var gS = self.units.filter(function (x) { return x.id === s.conds.grappled.by; })[0], gIn = !gS || gS.dead || gS.fled || gS.left || gS.hp <= 0 || gS.conds.paralyzed || gS.conds.stunned || gS.conds.asleep || gS.conds.incapacitated; var hookG = !!s.conds.grappled.hook; if (gone || gIn) self.letGo(gS, s, gone ? (hookG && gS && !s.dead && !s.fled && !s.left ? 'hookdown' : 'gone') : 'incap'); else if (hookG && !(s.conds.restrained && s.conds.restrained.net)) self.letGo(gS, s, 'hooknet'); else if (G.dist(gS, s) > G.reachOf(gS)) self.letGo(gS, s, 'reach'); }
      // and a creature's grip (restrained { grapple, by }: the chuul's pincer, the roper's tendril, a hug) the moment the one held is out of the holder's reach -- a shove, a
      // push, a step it was moved -- not at the holder's next turn (10-21, his 10-19 question "if chull grapple vivian and is shoved 5ft is vivian dragged 5 ft?": the SRD 5.1,
      // no -- the shove moves only the one shoved -- and the grapple ends when "an effect removes the grappled creature from the reach of the grappler"). The swirl and Whelm hold
      // within the holder's own space: theirs
      var rH = s.conds.restrained;
      if (rH && rH.grapple && !rH.pin && !rH.water && !rH.whelm && !gone && !s.conds.grappled) { var hH = self.units.filter(function (x) { return x.id === rH.by; })[0]; if (hH && !hH.dead && hH.hp > 0 && G.dist(hH, s) > Battle.gripReach(hH)) { self.release(hH, s); self.card(['{g}' + Battle.nm(s, true) + ' is out of ' + Battle.nm(hH) + "'s reach: the grip lets go.{/}"], 200); } }
      // in its claws (Battle.clawIn, 11-06): the grip gone however it went (a spell's Freedom of Movement, the holder fallen), or the one held down -- set down beside it, the body let fall
      if (s.inClaws && !s.left) { var hC = self.units.filter(function (x) { return x.id === s.inClaws.by; })[0], rC = s.conds.restrained, gripC = !!(hC && rC && rC.grapple && rC.by === hC.id); if (!hC || hC.dead || hC.left || hC.hp <= 0 || !gripC || s.hp <= 0 || s.dead) { if (gripC) self.release(hC, s); else self.clawDrop(s); } }
      // a blinding hold (the darkmantle over the head, the cloaker's fold) ends with the grip, however the grip ended
      var bl = s.conds.blinded;
      if (bl && bl.held && !(s.conds.restrained && s.conds.restrained.by === bl.by && s.conds.restrained.grapple) && !Battle.attOf(s, bl.by)) { delete s.conds.blinded; self.card(['{g}' + (s.side === 'foe' ? Battle.nm(s, true) : s.name) + ' can see again.{/}'], 200); }
    });
  };

  // the pair run (the 8-bit wagon yard, fight.runWhenHurt; Griz 09-27: "willem try to unhook them for the first part of the
  // fight (until he takes damage) - then amara and willem will try to make the escape on foot"; and "him getting hit should
  // not [do anything] in the fight - but start them both running for the escape tile on their next move"): the blow only
  // marks it (hurt: this.hitAtTraces); each of the pair breaks for the road at the start of its own next turn (ai.js turn)
  Battle.prototype.startRun = function (u) {
    u.flees = true;
    D.sfx('run');
    if (u.traces) {
      u.traces = false;
      this.riders.forEach(function (r) { if (r.team) { r.anim = 'hurt'; r.animT = this.t; } }, this); // (the team flinches in its harness; it stays hitched)
      this.card(['{r}' + shortName(u) + ' lets go of the traces{/} and breaks for the road, on foot.  "Leave them!"'], 400); // (whoever had them: the buckle's coin, 11-24 -- not "He")
    } else this.card(['{r}' + shortName(u) + ' breaks for the road, on foot.{/}'], 400);
  };

  // WHO A FIGHT'S ALLIES WERE, AND WHO WALKED OUT (11-19, the forge-smith seat; Griz: "Even if what/who we send in with Talmok changes, what people Silverton sends into the fight
  // and how many make it out need to pass back to the save file for other purposes"): a fight with `allies` (data/fights.js -- the Skylights' Talmok, Bloodsnout's four, the
  // garrison) leaves its record on the save it was entered with, flags.allies[<fight id>], whatever the ending: each ally sent by its id (kind, name, `group`, came onto the field,
  // out on its feet at the end, its HP), and the groups counted (sent, came, out). Who goes in is the fight's list; the record reads it, so a changed list is recorded as it stands
  Battle.allyRecord = function (B, o) {
    var F = B.fight; if (!F || !F.allies || !F.allies.length) return null;
    var rec = { fight: F.id, result: o || null, round: B.round || 0, sent: {}, groups: {} };
    F.allies.forEach(function (a) {
      var u = B.units.filter(function (w) { return w.id === a.id && w.side === 'party'; })[0], d = D.FOES[a.kind] || {};
      var s = rec.sent[a.id] = { kind: a.kind, name: a.name || d.name || a.kind, group: a.group || a.id, came: !!u, out: !!(u && !u.dead && u.hp > 0 && !u.fled), hp: u ? Math.max(0, u.hp) : null };
      var g = rec.groups[s.group] = rec.groups[s.group] || { sent: 0, came: 0, out: 0 }; g.sent++; if (s.came) g.came++; if (s.out) g.out++;
    });
    B.allyRec = rec;
    var data = B.from && B.from.data; if (data) { data.flags = data.flags || {}; data.flags.allies = data.flags.allies || {}; data.flags.allies[F.id] = rec; }
    return rec;
  };
  Battle.tellDelay = 1800; // (ms: the fight's last card read first; 0 tells at once -- the bench, mode=asking1204)
  Battle.tellCard = function (B) {
    var TR = window.DS && window.DS.TOUR, selfP = !!(B.show || (B.o && B.o.watch)), tell = function () { TR.played(selfP ? 'scene' : 'done'); };
    if (!TR || !TR.bar || !TR.played) return;
    if (Battle.tellDelay) setTimeout(tell, Battle.tellDelay); else tell();
  };
  Battle.prototype.finish = function* (o) {
    this.result = o;
    // an eyes card on the page (js/tour.js, Sylvia's bar): the scene has played, so its question comes up -- a show or a watched fight a `scene` that plays again for the
    // next question, a fight his hands won `done` (THE ASKING, 12-04, his "the battle plays then a pop-up"); a beat after the end, the fight's last card read first
    Battle.tellCard(this);
    Battle.allyRecord(this, o); // (the allies' record on the save, first: whatever comes after, the ending is known -- Battle.allyRecord)
    var gth = Battle.prototype.gatherThrown.call(this, o); if (gth) { this.card([gth], 260); yield 30; } // (the thrown weapons on a held field back in the pack: 11-10; by the prototype -- a bench's stand-in battle runs finish too)
    var RG = window.DS.R.GRIPPING; if (RG) this.units.forEach(function (u) { if (u.src) RG.delete(u.src); }); // (no grip outlives its fight: Battle.gripFor)
    // a trooper left lying when the party got out (escapeEnd): a word for each, and the 8-bit lets them go (embed.js leftBehind -- 10-13, his: "continue with sad note on 'troop' NPCs")
    var lb = o === 'escaped' ? this.units.filter(function (u) { return u.leftBehind; }) : [];
    if (lb.length) { this.card(lb.map(function (u) { return '{g}' + u.name + ' is left where they fell. No one goes back.{/}'; }), 320); yield 40; }
    this.rideSync(); // (a rider whose hold ended on the last blow comes off before the fight is read: what the 8-bit's sheet saves after sees no darkmantle's blindness)
    if (D.magic && D.magic.globeLift) D.magic.globeLift(this); // (what a Globe of Invulnerability held off anyone is put back on, the globes gone: what the 8-bit's sheet saves after sees the creature whole -- js/grimoire.js, 10-01c)
    // the glamour broken: the riders are what they were all along (the wagon yard's children)
    if (o === 'won') this.riders.forEach(function (r) { if (r.after) { r.sheet = r.after; FX.sparkle({ x: r.x, y: r.y, size: 1 }, 'gold', 14); } });
    if (o === 'won') this.units.forEach(function (u) { if (u.side === 'party' && !u.dead && u.hp > 0 && D.spr.anim(u.sheet, 'victory')) { u.anim = 'victory'; u.animT = this.t; } }, this); // (a sheet's Victory row, once, the fight won: Aurdin's ART-72, 10-18)
    if (o === 'yielded') Battle.sitYielded(this); // (the one who gave up sits on its Sit row: Battle.sitYielded, 11-05)
    if (o !== 'fled' && o !== 'yielded') D.music(o === 'won' ? 'victory' : 'gameover'); // (one got away: the boss tune runs on into the chase)
    // the roost coming down as a picture on the grid (torchdark 09-28; the 8-bit's swarm() the model): the ceiling lets go over the
    // iso map, the shake every ten frames, then the hand-off to the 8-bit game's RoostFail as before
    if (o === 'roost') { D.sfx('encounter'); this.card(['{r}' + (this.roostBroken === 'daylight' ? 'Daylight' : this.roostBroken === 'fire' ? 'Fire' : 'Bright light') + ' under a roosted ceiling. The whole roof shifts at once: millions of wings.{/}'], 1e9); FX.swarm(); this.shakeT = 170; for (var sk = 0; sk < 17; sk++) { D.sfx('miss'); yield 10; } yield 30; }
    yield 30;
    var F = this.fight, gone = this.units.some(function (u) { return u.fled; }) && this.alive('party').length;
    var head = o === 'roost' ? '{r}THE ROOST COMES DOWN.{/}' : o === 'yielded' ? '{y}' + ((this.o.embed && this.o.embed.yieldText) || F.yielded || 'HE LOWERS HIS HANDS.') + '{/}' : o === 'won' ? '{y}' + (F.won || 'THE GALLERY IS STILL.') + '{/}' : o === 'escaped' ? '{y}' + Battle.outLine(this) + '{/}' : '{r}' + (gone ? (F.escaped || 'THEY GOT AWAY.') : this.slainLost && this.slainLine ? this.slainLine : (F.lost || 'THE DARK KEEPS THEM.')) + '{/}';
    // one of the party dead for good in a game being played (Battle.prototype.lostForGood): the game is over on a card of its own, the line by name, then CONTINUE FROM A
    // SAVE or the title -- whatever fight it was, a story's, the road's, a floor's (js/seep.js S.gameOver; 11-13, Griz: "build it and have it end the game")
    if (o === 'lost' && this.slainLost && this.slainLine && D.seep && D.seep.gameOver && D.seep.playing()) { this.card([head], 1e9, 'fightend'); yield this.pace ? this.pace(150) : 150; D.seep.gameOver(this.slainLine); return; }
    // the victory on this last card, the XP and the spoils (RULED 10-29, Griz: "Leans stand" -- his "can we do victory (xp rewards, etc) on the fight screen instead of the
    // roam screen after return from the fight?"): a host that pays its fights pays here (o.payNow: a floor's, js/roam.js R.pullPay; the road's and the night's watches', js/house.js H.payFight)
    var paid = this.o.payNow ? [].concat(this.o.payNow(this, o) || []) : [];
    if (F && F.onEnd) paid = [].concat(F.onEnd(this, o, paid) || paid); // (a fight's own lines on its VICTORY panel, and what plays behind it: Web Gulch's watches, the drummer boy -- js/gulch.js, 11-20)
    // (the pay in the VICTORY panel in the middle, closed with E -- 11-05, Griz: "still would prefer end of fight reward text as a popup in the middle rather than an additional
    // line at the top"; "4&5 yes" -- the card at the top the ending alone while it is up, then the way on under it; the pay in the log and the record as it was)
    var vic = Battle.victoryOf(paid);
    // STRAIGHT BACK TO THE FLOOR (11-15, Griz, on his Glowseep note "it says 'the way is clear' 3 different times": "VICTORY - popup straight back to the floor, line when you're
    // back on the floor"): a floor's fight (o.straightBack -- js/mines.js, js/gulch.js) closes the VICTORY panel onto the floor at once; its line said there (js/mines.js M.fieldBack)
    var straight = !!(vic && this.o.onDone && this.o.straightBack);
    if (vic) {
      if (straight) this.logOnly([head]); else this.card([head], 1e9, 'fightend'); this.logOnly(paid);
      yield { victory: vic };
      if (straight) { this.autoBack = true; return; }
    }
    this.card([head, D.keys('{g}' + (this.o.embed ? 'E to go on' : this.o.onDone ? (this.o.backTo ? 'E back to ' + this.o.backTo : this.o.climb ? 'E back to the climb' : this.o.pocket ? 'E back to the Pocket DM' : this.o.world ? 'E back to the road' : 'E back to the ladder') : 'E fight again') + ' · M the menu{/}')], 1e9, 'fightend');
  };

  // ------------------------------------------------------------------ a hero's turn: the player acts until END TURN
  Battle.prototype.heroTurn = function* (u) {
    RU.startTurn(u);
    this.reloadAtStart(u); // (the off hand thrown with the free draw spent: drawn again now, by this turn's -- the throw, 11-11)
    this.focus(u);
    delete u.caughtR1; if (u.conds.surprised) u.caughtR1 = true; // (caught unaware at the fight's start: the mark Surprise Attack reads the rest of round 1, after the lost turn -- Battle.caught, 11-10)
    if (u.conds.surprised && D.features && D.features.feral && (yield* D.features.feral(this, u))) delete u.conds.surprised; // (Feral Instinct: he rages, and acts)
    if (u.conds.surprised) { delete u.conds.surprised; this.card(['{g}' + u.name + ' is caught unaware: no turn this round.{/}']); yield 40; return; }
    // charmed by a harpy's Luring Song (js/monsterrules.js, 10-28): incapacitated, the turn is the song's -- the walk to her, the save at its end
    if (D.monsterRules && D.monsterRules.lured(this, u) && (yield* D.monsterRules.luredTurn(this, u))) { yield 20; D.magic.endTurn(this, u); return; }
    if (RU.canAct(u)) D.sfx('popup'); // your turn
    if (!RU.canAct(u)) {
      // (the down said at the first turn down, not every round after -- "Vivian is down." R3 to R11 in his Keeper fight of 19:03:49Z, 11-06; `downSaid` goes at the fall, below)
      var downQ = u.hp <= 0 && u.downSaid;
      // (the why said, 12-19, the solskaft-inn seat, from his record of the lake's night: "R1 Lymen cannot act. / R1 Vivian cannot act." -- they were asleep on the supper's
      // draught, js/secondact.js, as the foes' own line already said, js/ai.js)
      if (!downQ) this.card(['{g}' + u.name + (u.hp <= 0 ? ' is down.' : u.conds.paralyzed ? ' is held fast.' : u.conds.stunned ? ' is stunned.' : u.conds.asleep ? (u.conds.asleep.by === 'draught' ? ' sleeps on the supper\'s draught.' : ' sleeps.') : u.conds.petrified ? ' is stone.' : u.conds.incapacitated ? ' is incapacitated.' : ' cannot act.') + '{/}']);
      if (u.hp <= 0) u.downSaid = true;
      yield downQ ? 12 : 40;
      if (u.hp > 0) D.magic.endTurn(this, u); // a held hero still gets the save at the end of the turn (the weaver's Hold, the chuul)
      return;
    }
    // banished or sealed in a sphere; confused (js/grimoire.js)
    if (u.conds.banished) { this.card(['{g}' + u.name + ' is not here.{/}']); yield 40; D.magic.endTurn(this, u); return; }
    if (u.conds.confused && D.magic.confusedTurn && (yield* D.magic.confusedTurn(this, u))) { yield 30; D.magic.endTurn(this, u); return; }
    if (u.conds.dominated && D.mpmon && (yield* D.mpmon.dominatedTurn(this, u))) { yield 30; D.magic.endTurn(this, u); return; } // (Baleful Gaze, js/mpmon.js)
    // Fear's run (a foe's Fear, js/grimoire.js): the Dash away from it, and the turn is over
    if (D.magic.mustFlee && D.magic.mustFlee(u) && (yield* D.tactics.fleeFear(this, u))) { yield 30; D.magic.endTurn(this, u); return; } // (cornered: the turn is the player's, js/tactics.js TX.cornered)
    // a word of Command obeyed (a foe's Command, js/grimoire.js): the turn is the word's
    if (u.turn.lost) { if (u.turn.fleeFrom) yield* D.magic.flee(this, u); yield 40; D.magic.endTurn(this, u); return; }
    // Irresistible Dance (10-01, Griz: "agree, player choice, ai takes irresistible seriously ;)"): the player's dancer is asked -- SHAKE IT OFF (the WIS
    // save, the action spent) or FIGHT ON (no save, the action kept, no move): js/grimoire.js M.danceAsk. The AI's dancer saves in M.onStart
    if (u.turn.danceAsk && D.magic.danceAsk) yield* D.magic.danceAsk(this, u);
    if (u.turn.gazeAsk && D.magic.gazeAsk) yield* D.magic.gazeAsk(this, u); // (a gaze in reach at the turn's start -- LOOK AWAY or MEET IT: js/traits.js, 10-08)
    this.tool = 'move'; this.cursor = { x: u.x, y: u.y };
    while (true) {
      var cmd = yield { turn: u };
      // prone at END TURN with the half to stand: it stands, as any player would have (10-04 night, Griz: "if prone at end turn with movement left stand to stand from prone, stand?" --
      // the fighter fell off the arch sill six turns running and lay there with 15 ft unspent every time; SRD 5.1: standing is half the speed, from the turn's movement)
      if (cmd && cmd.do === 'end' && u.conds.prone && u.hp > 0 && RU.canRise(u) && u.turn.move >= RU.riseCost(u)) RU.rise(this, u);
      if (!cmd || cmd.do === 'end') break;
      yield* this.exec(u, cmd);
      yield* this.wave();
      if (this.over() || !RU.canAct(u) || u.turn.waits) break; // (waits: READY ends the turn -- exec 'ready', RULED 10-05)
      this.keepInView(u);
    }
    D.magic.endTurn(this, u);
    this.tool = 'move';
  };

  // what a hero can do right now (the bar's buttons, and the harness's)
  Battle.prototype.commands = function (u) {
    var T = u.turn, out = [], has = function (id) { return u.known && u.known.indexOf(id) >= 0; };
    var slot = function (min) { for (var i = min - 1; i < (u.slots || []).length; i++) if (u.slots[i] > 0) return i + 1; return 0; };
    // a swing is only there to take with a foe in reach, or the feet left to walk to one (Lymen's second attack, 09-27)
    var foeNear = this.foeInReach(u), canWalk = T.move > 0 && !u.conds.restrained;
    // TWIN STRIKE (11-03 night, his design of Symmetric Fighting): with the feat and a pair in hand, the default -- both weapons in one attack at +2, the Attack's swing and the
    // bonus action together, once a turn; ATTACK beside it swings one, and OFF HAND follows that (Battle.twinOK, twinOpen; exec 'twinstrike'; ui.js actAt's default click)
    // (11-12: on the ring only while something can pay for it -- Battle.twinPay; his 11-07 "pull twin-strike from the wheel once the bonus action is gone ... when it can't be used
    // pull from the wheel" -- and back when two swings can; its note names the cost)
    var twinC = Battle.twinOK(u), twinP = twinC && Battle.twinPay(u);
    // (its own glyph by the pair in hand -- 11-18, his 11-07 "two maces and one with two swords depending on char equip (blunt/slashing & piercing (for now)": js/icons.js twinmaces, twinswords)
    if (twinP) out.push({ id: 'twinstrike', twin: true, pay: twinP, icon: Battle.twinIcon(u), label: 'TWIN STRIKE', cost: 'A', ok: foeNear || canWalk, why: 'no foe in reach, and no feet left', tool: 'attack', note: 'both weapons in one attack at +2 -- one roll, each weapon\'s own damage; ' + (twinP === 'swings' ? 'it takes two of the Attack\'s swings' : 'it takes a swing and the bonus action') });
    // THE QUIVER'S COUNT (12-02 evening, Griz, on the fixes seat's read that the count showed only in the M menu's pack: "when bow attack icon has a [ammo count] next to it -
    // warning on last arrow like we do last handaxe?"): a weapon that shoots ammunition -- bow, crossbow, sling -- wears what is left in the pack beside its ATTACK, [n], on the
    // ring by the icon (js/ui.js cmdRing) and in its label; the last one asked first (exec 'attack', Battle.lastShot)
    var ammoN = u.weapon && u.weapon.ammo ? this.ammoLeft(u) : null;
    out.push({ id: 'attack', icon: (u.weapon && u.weapon.icon) || null, ammo: ammoN, label: (T.attacksLeft ? 'ATTACK (' + T.attacksLeft + ')' : !T.action && T.hasteAction ? 'ATTACK (HASTE)' : 'ATTACK' + (u.attacks > 1 ? ' x' + u.attacks : '')) + (ammoN != null ? ' [' + ammoN + ']' : ''), cost: 'A',ok: (T.attacksLeft > 0 || T.action > 0 || T.hasteAction > 0) && (foeNear || canWalk), why: foeNear || canWalk ? '' : 'no foe in reach, and no feet left', tool: 'attack' });
    // SKIP ATTACK: the attacks left this turn let go, free -- Lymen's second on the rope had no one in reach and no way to put it down (10-13, the grid's rules §2h;
    // Griz: "No way to cancel left over attack player can't figure out how to spend"). It holds no turn open (ui.js spent): the auto end passes over it
    if (T.attacksLeft > 0) out.push({ id: 'skipattack', icon: 'back', label: 'SKIP ATTACK', cost: 'F', ok: true, why: '', note: 'the attack' + (T.attacksLeft > 1 ? 's' : '') + ' left this turn go unspent' });
    // OFF HAND: two-weapon fighting (SRD 5.1; RULED 10-15 -- js/rules.js R.twoWeapon): after the Attack action, the bonus action, the weapon in the off hand at a foe in reach -- or
    // thrown, a weapon with the thrown property; no ability modifier on its damage unless negative, or the style (R.offhandDamage). Pyro's maces are his script's: a mace is not light
    // (since 11-21 the OTHER hand's: Battle.bonusHand -- the off hand's, or the main hand's when the Attack action threw from the off hand; the command named for what it swings)
    var bhO = Battle.bonusHand(u), twO = bhO ? window.DS.R.twoWeapon(u.src) : null;
    // (a Twin Strike hand: OFF HAND only after a one-weapon ATTACK -- his "the bonus attack appearing on the ring if they do use the single attack", 11-03 night)
    if (twO && twO.ok && !(twinC && (!T.attacked || T.twinDone))) { var reachO = this.foeInReach(u), thrO = Battle.handThrow(bhO.id), mainO = bhO.hand === 'main'; out.push({ id: 'offhand', label: (mainO ? 'BONUS ATTACK: ' : 'OFF HAND: ') + bhO.w.name.toUpperCase() + (mainO ? ' (MAIN HAND)' : ''), cost: 'B', icon: bhO.w.icon || 'attack', ok: !!T.attackAction && !!T.attacked && T.bonus > 0 && !T.offhandDone && (reachO || !!thrO) && !u.conds.disarmed, why: !T.attackAction || !T.attacked ? 'after the Attack action' : T.offhandDone || !(T.bonus > 0) ? 'the bonus action is spent' : 'no foe in reach' + (thrO ? ' or in throwing range' : ''), tool: 'offhand', note: 'the bonus action: ' + bhO.w.dice + RU.sign(window.DS.R.offhandDamage(u.src, window.DS.R.item(bhO.id)).mod) + ' ' + bhO.w.type + (mainO ? ' -- the main hand: the Attack action threw from the off hand' : '') + (twO.by === 'symmetric' ? ' (Symmetric Fighting)' : '') }); }
    if (u.conds.restrained && !u.conds.restrained.pin && u.conds.restrained.kind !== 'stone') out.push({ id: 'breakfree', label: 'BREAK FREE', cost: 'A', ok: T.action > 0 && !T.attacksLeft, icon: 'free' });
    // ESCAPE THE HOLD (SRD 5.1, Escaping a Grapple: "A grappled creature can use its action to escape ... your Strength (Athletics) or Dexterity (Acrobatics) check contested by the
    // grappler's Strength (Athletics)") -- a hero held awake by a dragger's Wagon Drill (js/features.js, nets-1125: till then only one at 0 was held); a pin is BREAK FREE's
    // (not from a dragger's hook: it holds the net, and the net's own BREAK FREE above is the way out -- js/features.js THE HOOK'S HOLD, 11-26)
    if (u.conds.grappled && !u.conds.grappled.hook && !(u.conds.restrained && u.conds.restrained.pin)) out.push({ id: 'escapegrip', label: 'ESCAPE THE HOLD', cost: 'A', ok: T.action > 0 && !T.attacksLeft, why: 'the action is spent', icon: 'free', note: 'your action: your Athletics or Acrobatics against the holder\'s Athletics -- free, you may stand and walk' });
    // FREE FROM THE NET (SRD 5.1, the net: "A creature can use its action to make a DC 10 Strength check, freeing itself or another creature within its reach"): a friend's
    var netFr = D.features && D.features.freeNetFor ? D.features.freeNetFor(this, u) : [];
    if (netFr.length) out.push({ id: 'freenet', label: 'FREE FROM THE NET', cost: 'A', icon: 'free', tool: 'freenet', ok: T.action > 0 && !T.attacksLeft && !u.conds.restrained, why: u.conds.restrained ? 'held fast yourself' : 'the action is spent', note: 'a STR check, DC 10: the net off ' + netFr[0].name }); // (the "or 5 slashing to the net" came off this note, 11-26 -- Griz: "the slash is in the break-free text and shouldn't be": cutting it is an ATTACK at the net, not this button)
    var spells = D.magic.list(this, u);
    // (greyed with its reason, 11-03 -- the desk's read of his record: "SPELLS: not now." when the slots were spent and nothing said so. Every spell's own `why` is in the list, js/magic.js M.list: one reason
    // they all share is the command's; else the action gone says so; else the slots -- and for which levels)
    var spOk = spells.some(function (e) { return e.ok; }), spWhy = '';
    if (spells.length && !spOk) {
      var spWs = [], spNoSlot = [];
      spells.forEach(function (e) { if (e.why && spWs.indexOf(e.why) < 0) spWs.push(e.why); if (e.level > 0 && !e.levels.length && spNoSlot.indexOf(e.level) < 0) spNoSlot.push(e.level); });
      // (every one refused for want of a slot: said as slots, with the rest that brings them back -- 11-05, the journal seat on the desk's word, Griz at Web Gulch: "lymen's
      // bottom left was showing 1:0 slots but spells weren't an option..."; the spells' shared "no slot of level 1 or higher" said nothing of the rest)
      var spSlotsOnly = spNoSlot.length && spWs.length && spWs.every(function (w) { return /^no slot of level/.test(w); }), spAllOut = !(u.slots || []).some(function (n) { return n > 0; });
      spWhy = spSlotsOnly ? (spAllOut ? 'no spell slots left (a rest brings them back)' : 'no spell slots left for your level ' + spNoSlot.sort(function (a, b) { return a - b; }).join(', ') + ' spells (a rest brings them back)') : spWs.length === 1 ? spWs[0] : !(T.action > 0) || T.attacksLeft ? 'the action is spent' : spNoSlot.length ? 'no spell slots left for your level ' + spNoSlot.join(', ') + ' spells (a rest brings them back)' : spWs[0] || 'nothing to cast';
    }
    if (spells.length) out.push({ id: 'spells', label: 'SPELLS', cost: 'A', ok: spOk, why: spWhy, sub: 'spells', icon: 'spell' });
    var items = this.itemList(u);
    var fast = u.subclass === 'Thief' && T.bonus > 0; // Fast Hands: the Thief uses an item with her bonus action
    if (items.length) out.push({ id: 'items', label: 'ITEM', cost: fast ? 'B' : 'A', ok: fast || (T.action > 0 && !T.attacksLeft), sub: 'items', icon: 'item' });
    if (u.cls === 'fighter') {
      out.push({ id: 'secondwind', label: '2ND WIND', cost: 'B', ok: T.bonus > 0 && u.feats.secondWind > 0, why: u.feats.secondWind > 0 ? '' : 'spent (a short rest brings it back)', note: '1d10+' + u.lvl + ' HP, ' + (u.feats.secondWind > 0 ? '1 use' : 'spent') + ' (short rest)' });
      if (u.lvl >= 2) out.push({ id: 'surge', label: 'SURGE', cost: 'F', ok: u.feats.actionSurge > 0 && !T.action && !T.attacksLeft, why: u.feats.actionSurge > 0 ? 'after your action' : 'spent (a short rest brings it back)', note: 'one more action, ' + (u.feats.actionSurge > 0 ? '1 use' : 'spent') + ' (short rest)' });
    }
    // HIDE sits on the rogue's first ring (Griz, 09-27: "Rogues gonna hide allatime"): Cunning Action's bonus action from
    // level 2, and the action when the bonus is gone (or before level 2, as the tabletop's Hide action)
    var cun = u.cls === 'rogue' && u.lvl >= 2 && T.bonus > 0;
    var mirH = u.cls === 'rogue' ? Battle.mirrorOn(this, u) : []; // (the Mirror's eye on her: HIDE greyed, the why said -- 11-03 night, his "2 - fair")
    // HIDE GREYED WHERE IT CANNOT WORK (2026-11-25, Griz: "2 half of Viv's wasted bonus actions are 'end turn without' vs 'might as well try a hide' - add the blindsight to the inspect
    // card without the hide fail, but grey out with reason"; the grid's rules lane 11-22 ~19:30Z lead 11, five Cunning Action hides SEEN): a foe that perceives her without sight finds her
    // whatever she rolls (Battle.hideFinders) -- on the grid one such foe is enough (Battle.spots: every foe must lose her); in the simple fight a hide from one foe is a hide, so it
    // greys only when every foe that could notice her finds her so (js/simple.js S.judge). Where some do and the rest may not, HIDE stays lit and its note names them
    var hfH = u.cls === 'rogue' ? Battle.hideFinders(this, u) : null, hfOut = hfH && hfH.finders.length && (!this.simple || hfH.finders.length >= hfH.foes.length);
    var hfWhy = hfH && hfH.finders.length ? Battle.hideFindersWhy(this, u, hfH.finders) : '';
    if (u.cls === 'rogue') out.push({ id: 'hide', label: 'HIDE', cost: cun ? 'B' : 'A', ok: !u.conds.hidden && !(u.conds.restrained || u.conds.attached) && !mirH.length && !hfOut && (cun || (Battle.acts(T) && !T.attacksLeft)), why: u.conds.hidden ? 'already hidden' : u.conds.restrained || u.conds.attached ? 'held fast: nowhere to hide' : mirH.length ? 'the mirror on ' + Battle.theWord(mirH[0]) + ' has you: nothing hides in front of the Mirror\'s eye' : hfOut ? hfWhy + ': no hiding from it' : 'the action is spent', note: (cun ? 'Cunning Action: ' : '') + 'Stealth against their eyes' + (hfWhy && !hfOut ? ' (' + hfWhy + ': it finds you still)' : '') });
    // Flame Tongue: a bonus action lights it or puts it out (not under the roost: its one law is no fire)
    if (u.weapon && u.weapon.flame) {
      var roostF = this.fight && this.fight.roost && !u.conds.ablaze;
      out.push({ id: u.conds.ablaze ? 'douse' : 'ignite', label: u.conds.ablaze ? 'DOUSE' : 'IGNITE', cost: 'B', icon: 'sacred', ok: T.bonus > 0 && !roostF, why: roostF ? 'the roost overhead: no fire' : 'the bonus action is spent', note: u.conds.ablaze ? 'the blade goes dark' : u.weapon.name + ': +' + u.weapon.flame + ' fire on a hit, light 40 ft' });
    }
    // torches are hands (torchdark, 09-28; the lighting is ITEM: a torch out of the pack, an action): the lit one in his hand may be
    // dropped (the turn's free hand on an object: it burns where it falls), thrown to a square within 20 ft (an action), or put out
    // (free, back in the pack); one burning at his feet is taken up (free, a free hand)
    var Lt = D.light, freeWhy = 'the free hand on an object is spent this turn';
    var floorLight = !u.torch && !u.guest && Lt.torchAt(this, u.x, u.y);
    if (u.torch && !u.guest && Lt.kindOf(u.torch) === 'lantern') {
      // the hooded lantern (RULED 09-29): the hood is the free hand on an object; up is bright light (under a roost, the one law: refused)
      // (the Ledger-Lamp, 09-30, is the same law at its own radii: the wheel reads them off the light, and calls it a LAMP)
      var roostL = this.fight && this.fight.roost, upR = Lt.radii(Lt.make(u.torch.item, false)), lampTag = Lt.tag(u.torch);
      if (u.torch.hood) out.push({ id: 'hoodup', label: 'HOOD UP', cost: 'F', icon: 'lantern', ok: !T.freeObj && !roostL, why: roostL ? 'the roost overhead: bright light would wake it' : freeWhy, note: 'bright ' + upR.bright + ' ft and dim ' + upR.dim + ' more' + (roostL ? ' -- {r}BRIGHT LIGHT, UNDER THE ROOST{/}' : '') });
      else out.push({ id: 'hooddown', label: 'HOOD DOWN', cost: 'F', icon: 'lantern', ok: !T.freeObj, why: freeWhy, note: 'dim light 5 ft only: nothing is dazzled, and a roost sleeps' });
      out.push({ id: 'droptorch', label: 'SET DOWN ' + lampTag, cost: 'F', icon: 'lantern', ok: !T.freeObj, why: freeWhy, note: 'it burns where it stands' });
      out.push({ id: 'dousetorch', label: 'DOUSE ' + lampTag, cost: 'F', icon: 'lantern', ok: !T.freeObj, why: freeWhy, note: 'out, and back in the pack' });
    } else if (u.torch && !u.guest) {
      out.push({ id: 'droptorch', label: 'DROP TORCH', cost: 'F', icon: 'torch', ok: !T.freeObj, why: freeWhy, note: 'it burns where it falls' });
      out.push({ id: 'throwtorch', label: 'THROW TORCH', cost: 'A', icon: 'torch', ok: T.action > 0 && !T.attacksLeft, why: 'the action is spent', tool: 'torch', note: 'to a square within 20 ft: it burns there -- at a foe, an improvised throw: 1 fire on a hit' });
      out.push({ id: 'dousetorch', label: 'DOUSE TORCH', cost: 'F', icon: 'torch', ok: !T.freeObj, why: freeWhy, note: 'out, and back in the pack' });
    } else if (floorLight) out.push({ id: 'pickuptorch', label: 'TAKE UP ' + Lt.tag(floorLight), cost: 'F', icon: floorLight.kind === 'lantern' ? 'lantern' : 'torch', ok: !T.freeObj && Lt.handForLight(u), why: T.freeObj ? freeWhy : Lt.handsWhy(u), note: 'the one burning at your feet' });
    // PICK UP a thrown weapon from the square stood on (11-21, Battle.prototype.pickUpThrown): free with the turn's interaction, the action after it
    var gHere = !u.guest && Battle.isHero(u) ? this.groundHere(u) : [];
    if (gHere.length) { var gBy = this.units.filter(function (w) { return w.id === gHere[0].by; })[0], gFree = !T.freeObj;
      out.push({ id: 'pickup', label: 'PICK UP ' + (gBy && gBy !== u ? gBy.name.toUpperCase() + '\'S ' : '') + gHere[0].name.toUpperCase() + (gHere.length > 1 ? ' (' + gHere.length + ' HERE)' : ''), cost: gFree ? 'F' : 'A', icon: 'attack', ok: gFree || (T.action > 0 && !T.attacksLeft), why: 'the hand on an object and the action are both spent', note: 'from the square you stand on' + (gFree ? ' (free: the hand on an object)' : ' (a second object this turn: the action)') + (gBy && gBy !== u ? '; it goes back to ' + gBy.name : '') }); }
    // the weapon put away and drawn again (10-05, Griz: "Add 'put away'? ... Go ahead and build what you were planning on"; SRD 5.1, the free interaction with an object: "draw or sheathe a
    // sword"): put away, the hand is empty -- a torch taken up or lit, the lit flask (js/oil.js) -- and its blows are an unarmed strike till it is drawn; drawn, a hand to hold it
    if (!u.guest && u.src && u.src.equip) {
      if (u.sheathed) { var dHands = Lt.handsFree(u) > 0; out.push({ id: 'drawweapon', label: 'DRAW ' + u.sheathed.name.toUpperCase(), cost: 'F', icon: 'attack', ok: !T.freeObj && dHands, why: T.freeObj ? freeWhy : Lt.handsWhy(u), note: 'back in hand: ' + u.sheathed.name + ' ' + RU.sign(u.sheathed.atk) + ', ' + u.sheathed.dice + RU.sign(u.sheathed.mod) });
      }
      if (u.offhand && u.offhandSheathed && !u.script) { var oFree = D.light.handForLight(u); out.push({ id: 'drawoffhand', label: 'DRAW ' + u.offhand.name.toUpperCase() + ' (OFF HAND)', cost: 'F', icon: 'attack', ok: !T.freeObj && oFree, why: T.freeObj ? freeWhy : D.light.lightWhy(u), note: 'back in the off hand' }); } // (the OFFHAND's weapon, put away for a light: 10-15)
      if (u.sheathed) { } else if (u.weapon && u.weapon.id && u.weapon.id !== 'unarmed') out.push({ id: 'putaway', label: 'PUT AWAY ' + u.weapon.name.toUpperCase(), cost: 'F', icon: 'attack', ok: !T.freeObj, why: freeWhy, note: 'the hand free (a torch, the lit flask); an unarmed strike till it is drawn' });
    }
    if (u.cls === 'paladin') out.push({ id: 'lay', label: 'LAY HANDS', cost: 'A', ok: T.action > 0 && !T.attacksLeft && u.feats.lay > 0, tool: 'lay', note: 'a pool of ' + (u.feats.lay || 0) + ' HP (long rest), touch' });
    // Sacred Weapon (Channel Divinity, Oath of Devotion): the 8-bit game's SKILL beside Lay on Hands, an action there as here
    if (u.cls === 'paladin' && u.lvl >= 3 && RU.devoted(u)) out.push({ id: 'sacred', label: 'SACRED WEAPON', cost: 'A', ok: T.action > 0 && !T.attacksLeft && u.feats.channel > 0 && !u.conds.sacred, why: u.conds.sacred ? 'it is shining already' : u.feats.channel > 0 ? '' : 'Channel Divinity is spent (a short rest brings it back)', note: '+' + Math.max(1, D.mod(u.abil.cha)) + ' to hit for a minute; Channel Divinity ' + (u.feats.channel > 0 ? '1/1' : '0/1') + ' (short rest)' + (this.fight && this.fight.roost ? ' -- {r}BRIGHT LIGHT, UNDER THE ROOST{/}' : '') });
    // the class features the AI runs for itself, as buttons when the player runs one (js/features.js F.commands; SKILLS)
    if (D.features && D.features.commands) out = out.concat(D.features.commands(this, u));
    // DASH, DISENGAGE, DODGE, HELP: the same ACTIONS for all four (Griz, 09-27: "uniform like the paladin"). The rogue's
    // Dash and Disengage are Cunning Action's (the bonus action) while she has the bonus, the plain actions after
    if (cun) {
      out.push({ id: 'cdash', label: 'DASH', cost: 'B', ok: !u.conds.restrained && !u.conds.dancing, why: u.conds.dancing ? 'dancing in place: no move to add a Dash to' : 'held fast: her speed is 0, and a Dash adds her speed', note: 'Cunning Action: +' + Battle.dashFeet(u) + ' ft this turn', icon: 'dash' });
      out.push({ id: 'cdisengage', label: 'DISENGAGE', cost: 'B', ok: !T.disengaged, note: 'Cunning Action: leaving reach provokes nothing', icon: 'disengage' });
    } else {
      if (G.aloft(u) && G.winged(u)) { var ftLd = G.feetUp(u.fz - G.groundAt(u, u.x, u.y)); out.push({ id: 'land', label: 'LAND (' + ftLd + ' FT)', cost: 'F', icon: 'move', ok: T.move >= ftLd, why: 'the move left is ' + T.move + ' ft: coming down ' + ftLd + ' ft costs ' + ftLd, note: 'straight down to the ground under you' }); } // (flight at a height: Griz, 10-08, "trouble landing in the square I'm above")
      out.push({ id: 'dash', label: 'DASH', cost: 'A', ok: Battle.acts(T) && !T.attacksLeft && !u.conds.restrained && !u.conds.dancing && !(D.features && D.features.heldLine && D.features.heldLine(u)), why: (D.features && D.features.heldLine && D.features.heldLine(u)) ? 'shields set: leave the wall first' : u.conds.dancing ? 'dancing in place: no move to add a Dash to' : u.conds.restrained ? 'held fast: the speed is 0, and a Dash adds your speed' : 'the action is spent', note: '+' + Battle.dashFeet(u) + ' ft this turn' });
      out.push({ id: 'disengage', label: 'DISENGAGE', cost: 'A', ok: Battle.acts(T) && !T.attacksLeft && !T.disengaged, note: 'leaving reach provokes nothing this turn' });
      // Expeditious Retreat (SRD 5.1: "as a bonus action on each of your turns until the spell ends, you can take the Dash action"): the mark
      // js/grimoire.js sets each turn (T.bonusDash) while the spell holds -- a second DASH, for the bonus action
      if (T.bonusDash && u.conds.retreat) out.push({ id: 'cdash', label: 'RETREAT DASH', cost: 'B', ok: T.bonus > 0 && !u.conds.restrained && !u.conds.dancing, why: u.conds.dancing ? 'dancing in place: no move to add a Dash to' : u.conds.restrained ? 'held fast: the speed is 0, and a Dash adds your speed' : 'the bonus action is spent', note: 'Expeditious Retreat: +' + Battle.dashFeet(u) + ' ft this turn', icon: 'dash' });
    }
    // out the way the party came in (the fight's entry squares): the tabletop's walking off the table (Griz, 09-27: the climb's escape)
    // (inside the 8-bit game, only where its own battle had RUN: this.o.embed.canRun)
    if (!(this.o.embed && this.o.embed.canRun === false) && (this.exits || []).length) {
      var hbL = this.heldBack(u); // (no one out while one of the four lies down or bound -- 10-13, his: "your allies refuse - not while Aurdin is paralyzed!")
      if (this.onExit(u)) out.push({ id: 'leave', label: 'LEAVE THE FIGHT', cost: 'M', icon: 'back', ok: T.move >= 5 && !u.conds.restrained && !hbL, why: hbL ? Battle.refuseText(hbL) : u.conds.restrained ? 'held fast' : 'no move left', note: 'out the way you came in' + (this.takesParty() ? ', and the party goes too' : '') + ': a foe beside you gets its swing' });
      // (10-04, Griz: "Keeper Fight lacks fight escape", and the Wet at level 3, "not on wheel": off a way out the command still shows, greyed, and says where to go)
      else out.push({ id: 'leave', label: 'LEAVE THE FIGHT', cost: 'M', icon: 'back', ok: false, why: 'not from here: walk to one of the pale squares at the edge first (' + this.exits.length + ' way' + (this.exits.length === 1 ? '' : 's') + ' out)', note: 'out the way you came in' });
    }
    out.push({ id: 'dodge', label: 'DODGE', cost: 'A', ok: T.action > 0 && !T.attacksLeft, note: 'attacks at you at disadvantage till your next turn' });
    out.push({ id: 'search', label: 'SEARCH', cost: 'A', ok: T.action > 0 && !T.attacksLeft, note: 'a Perception check against anyone hiding in sight, all round you' }); // (SRD 5.1 Search; 10-04)
    // TAKE THE ROPE (10-04 night, Griz: "if one clicks on a square where a grapple is they should be able to take it"): a rope fixed on this square or one beside it, up top, nobody on it -- coiled back into the pack for the action
    var rpN = Battle.ropeNear(this, u); if (rpN) { var tkN = Battle.canTakeRope(this, u, rpN); out.push({ id: 'takerope', label: 'TAKE THE ROPE', cost: 'A', ok: tkN.ok, why: tkN.why, icon: 'item', note: 'coil the rope and its grapple back into the pack (an object used: the action)' }); }
    if (this.torchBarrel && Battle.besideBarrel(this, u)) out.push({ id: 'barreltorch', label: 'TAKE A TORCH', cost: 'F', icon: 'torch', ok: !u.torch && !T.freeObj && Lt.handForLight(u) && !(u.hang && G.hanging(u)), why: u.torch ? 'a light in hand already' : T.freeObj ? 'the free hand on an object is spent this turn' : !Lt.handForLight(u) ? Lt.handsWhy(u) : 'not while hanging', note: 'a lit torch out of the barrel: free, and there is always another' }); // (10-05 night)
    if (this.ropeBucket && Battle.besideBucket(this, u)) out.push({ id: 'bucketrope', label: 'TAKE A ROPE', cost: 'F', ok: !T.tookRope && !u.guest, why: T.tookRope ? 'one a turn' : 'a guest keeps its hands to itself', icon: 'item', note: 'a Rope & Grapple out of the bucket: free, one a turn, and there is always another' }); // (10-04 night)
    var psgN = Battle.passageAt(this, u.x, u.y); if (psgN) { var occN = G.occupant(psgN.dest[0], psgN.dest[1]), halfN = Math.floor(u.speed / 2); out.push({ id: 'passage', label: psgN.inward ? 'GO IN' : 'COME OUT', cost: 'M', ok: T.move >= halfN && !occN && !u.conds.restrained && (u.size || 1) === 1, why: occN ? 'someone stands at the other end' : T.move < halfN ? 'half the speed at least (' + halfN + ' ft)' : u.conds.restrained ? 'held fast' : 'too big for the door', icon: 'move', note: 'through ' + psgN.name + (psgN.inward ? ' and up the stair inside, out onto the roof' : ' and down the stair, out onto the street') + ': the rest of this turn\'s movement' }); } // (a passage: Battle.passageAt, 10-04 night)
    // Help (the attack kind) only with a foe beside you (Griz, 09-27) -- and on a friend beside you who needs a hand (10-01c, Griz: "repurpose the help action to
    // conditionally target allies as well as current target enemy"): a sleeper shaken awake (SRD 5.1 Sleep: "someone uses an action to shake or slap the sleeper
    // awake"), one held in a web or a grip given advantage on its next check to get out (SRD 5.1 Help: "advantage on the next ability check it makes")
    var helpFoe = this.units.some(function (w) { return G.hostile(u, w) && G.standing(w) && G.dist(u, w) <= 5; }), helpMate = this.units.some(function (w) { return Battle.helpable(u, w); });
    // (a sleeper beside you named: "shake Aurdin awake" -- 11-06, Griz: "ah yes, the sleeping heroes - 'help' should be the 'shake to wake', like I tried to click")
    var helpSl = this.units.filter(function (w) { return Battle.helpable(u, w) && Battle.shakable(w); }).map(Battle.nm), mateN = helpSl.length ? 'shake ' + helpSl.join(' and ') + ' awake' + (helpSl.length < this.units.filter(function (w) { return Battle.helpable(u, w); }).length ? '; a hand out of a web or a grip' : '') : 'a hand out of a web or a grip';
    if (helpFoe || helpMate)
      out.push({ id: 'help', label: 'HELP', cost: 'A', ok: T.action > 0 && !T.attacksLeft, tool: 'help', note: helpFoe && helpMate ? 'a foe beside you: the next ally to swing at it has advantage; a friend beside you: ' + mateN : helpFoe ? 'the next ally to swing at a foe beside you has advantage' : mateN });
    // SHOVE (SRD 5.1, Shoving a Creature: one attack of the Attack action, at one in your reach no more than one size larger; your Athletics against its Athletics or Acrobatics, its
    // pick; won, it is knocked prone or pushed 5 ft away -- over an edge of 10 ft or more, it falls. 10-13, Griz: "2 yes", a hero's SHOVE; ai.js shoveOff)
    var shoveT = this.units.some(function (w) { return G.hostile(u, w) && G.standing(w) && !w.object && G.dist(u, w) <= G.reachOf(u) && Battle.sizeCat(w) <= Battle.sizeCat(u) + 1; });
    // THROW (the grid's rules §2.21; SRD 5.1, the thrown property: "you can throw the weapon to make a ranged attack", 20/60 the handaxe and the dagger): a hand's throw of the
    // thrown weapon it carries -- a class hero's two handaxes or daggers (js/classes.js `alt`), one of the count gone a throw (Battle.spendThrow). Before, only READY's pick threw it
    // A BREATH ON THE RING (the grid's rules §2.20, 10-15): one played by hand with a `breath` (js/traits.js M.breathe -- the testing room's &breath=..&mine on our first hero; a
    // monster played by hand, when one is) breathes it as its action, aimed as a spell's cone or line is (ui.js aimCommand), and waits on its recharge as the AI's does
    if (u.breath) { var brU = u.breath; out.push({ id: 'breath', label: (brU.name || 'BREATH').toUpperCase(), cost: 'A', icon: 'skills', skill: true, ok: T.action > 0 && !T.attacksLeft && !u.breathSpent && !D.magic.breathHeld(u), why: u.breathSpent ? 'not back yet (a d6 of ' + (brU.recharge || 5) + ' or more at the turn\'s start)' : D.magic.breathHeld(u) ? 'not while it has a creature grappled' : 'the action is spent', aim: { shape: brU.shape || 'cone', len: brU.ft, kind: 'save', el: brU.type || null }, aimText: brU.ft + '-ft ' + (brU.shape || 'cone') + ', ' + (brU.ab || 'dex').toUpperCase() + ' DC ' + brU.dc + (brU.dice ? ', ' + brU.dice + ' ' + brU.type + ', half on a save' : brU.stone ? ', or begin to turn to stone' : '') + ' -- aim it', note: 'its action: a ' + brU.ft + '-ft ' + (brU.shape || 'cone') + (brU.dice ? ', ' + brU.dice + ' ' + brU.type : '') + '; back on a d6 of ' + (brU.recharge || 5) + '-6' }); }
    // LOOK AT IT (the grid's rules §2.20, 10-15; SRD 5.1 the basilisk's and the medusa's gaze: "If it looks at the basilisk in the meantime, it must immediately make the save"): eyes
    // averted from a gazer, a free look -- the save at once, and then it sees it (js/traits.js M.lookAt); a blow at it asks the same (exec 'attack')
    var avU = u.conds.averted, gzU = avU ? this.units.filter(function (m) { return m.gaze && G.standing(m) && avU.from.indexOf(m.id) >= 0; })[0] : null;
    if (gzU) out.push({ id: 'lookat', label: 'LOOK AT ' + Battle.nm(gzU, true).toUpperCase(), cost: 'F', icon: 'search', ok: true, why: '', note: 'your eyes are averted: look now, and the gaze save at once (' + (gzU.gaze.ab || 'con').toUpperCase() + ' DC ' + gzU.gaze.dc + '); then you see it' });
    // THROW (RULED 11-11 -- Battle.throwSrcs): under ACTIONS, what can be thrown and from where, each its own pick; once one is thrown in a fight it is remembered (u.throwPick)
    // and sits on the first ring beside ATTACK as THROW <IT> (his "it adds throw to the wheel next to attack"), till it runs out (the desk's lean 1, approved: "approve leans 1 & 2")
    var thSs = Battle.throwSrcs(this, u), thAtk = T.action > 0 || T.attacksLeft > 0 || T.hasteAction > 0, B0t = this;
    if (u.throwPick && !this.throwKept(u)) delete u.throwPick;
    var thItem = function (s) {
      var thIn = B0t.units.some(function (w) { return G.hostile(u, w) && G.standing(w) && !w.ethereal && G.range(u, w) <= s.atk.range[1] && G.los(u, w).clear; });
      return { id: 'throw', src: s.key, label: 'THROW ' + Battle.throwLabel(s), cost: 'A', icon: 'attack', tool: 'throw', ok: s.ok && thAtk && thIn, why: !s.ok ? s.why : !thAtk ? 'no attack left' : 'no foe within ' + s.atk.range[1] + ' ft in sight',
        note: 'one attack of the Attack action' + (s.carried ? ', drawn with the free draw' : s.from === 'off' ? ', the off hand empty after it' : s.from === 'main' ? ', the hand empty after it' : '') + ': ' + s.atk.range[0] + ' ft, out to ' + s.atk.range[1] + ' at disadvantage -- it lands, and walking over it takes it up' };
    };
    if (thSs.length) { var thIt = thSs.map(thItem); out.push({ id: 'throw', label: 'THROW', cost: 'A', icon: 'attack', ok: thIt.some(function (x) { return x.ok; }), why: (thIt.filter(function (x) { return !x.ok; })[0] || {}).why || '', sub: 'throw', items: thIt, note: 'a thrown weapon: from a hand, or drawn with the free draw into a free hand' }); }
    if (u.throwPick) { var thP = Battle.throwSrc(this, u, u.throwPick); var thPi = thP ? thItem(thP) : { id: 'throw', src: u.throwPick, label: 'THROW ' + u.offhand.name.toUpperCase(), cost: 'A', icon: 'attack', tool: 'throw', ok: false, why: 'the off hand is empty: another is drawn with the next free draw' };
      out.push(Object.assign({}, thPi, { id: 'throwpick', label: 'THROW ' + (thP ? thP.name.toUpperCase().replace(/^THROWN /, '') : u.offhand.name.toUpperCase()) })); }
    // GRAPPLE (a hero's grapple (SRD 5.1, srd/08-combat.md Grappling; RULED 10-15, Griz: "Grapple should go on the action menu with dodge and help and such, appearing conditionally (empty hand, adjacent enemy)")): with DODGE and HELP, shown only with an empty hand and a foe beside no more than one size
    // larger; the SRD's special melee attack -- one attack of the Attack action, the rest left (ATTACK (n) says so); LET GO, free ("no action required")
    var grT = !u.grappling && D.light.handsFree(u) > 0 && this.units.some(function (w) { return Battle.grabbable(u, w); });
    if (grT) out.push({ id: 'grapple', label: 'GRAPPLE', cost: 'A', ok: (T.action > 0 || T.attacksLeft > 0) && !u.conds.restrained, why: u.conds.restrained ? 'held fast' : 'no attack left', tool: 'grapple', note: 'one attack of the Attack action: a foe beside you, no more than one size larger -- your Athletics against its Athletics or Acrobatics; held, its speed is 0 and yours is halved to drag it' });
    var heldG = Battle.heldBy(this, u);
    // PIN (Grappler (SRD 5.1, srd/05-feats.md; RULED 10-15, Griz: "1 - lets add grappler.")): the action, a second grapple check -- won, both restrained till the grapple ends; held already, not again
    if (heldG && Battle.grappler(u) && !(heldG.conds.restrained && heldG.conds.restrained.pin)) out.push({ id: 'pin', label: 'PIN ' + (heldG.side === 'foe' ? shortName(heldG) : heldG.name).toUpperCase(), cost: 'A', ok: T.action > 0 && !T.attacksLeft && !T.attackAction, why: 'the action is spent', icon: 'free', note: 'Grappler: your action, another grapple check -- won, you and it both restrained till the grapple ends' });
    // END <the spell held> (SRD 5.1: "You can end concentration at any time (no action required)" -- 10-17, Griz: "i just discovered in the pane the need for a free action 'end concentration spell' i think.."): free, the spell lets go (D.magic.endConc)
    if (u.conc) out.push({ id: 'endconc', label: 'END ' + String(u.conc.name || 'CONCENTRATION').toUpperCase(), cost: 'F', ok: true, why: '', icon: 'free', note: 'free: you stop concentrating on ' + (u.conc.name || 'the spell') + ' (SRD 5.1: no action required)' });
    if (heldG) out.push({ id: 'letgo', label: 'LET GO OF ' + (heldG.side === 'foe' ? shortName(heldG) : heldG.name).toUpperCase(), cost: 'F', ok: true, why: '', icon: 'free', note: 'free: your grapple ends' });
    if (shoveT) out.push({ id: 'shove', label: 'SHOVE', cost: 'A', ok: (T.action > 0 || T.attacksLeft > 0) && !u.conds.restrained, why: u.conds.restrained ? 'held fast' : 'no attack left', tool: 'shove', note: 'one attack of the Attack action: a foe in your reach, no more than one size larger, pushed 5 ft away (off an edge, it falls) or knocked prone -- your Athletics against its Athletics or Acrobatics' });
    // PULL IT OFF (SRD 5.1 Darkmantle: "A creature can detach the darkmantle by making a successful DC 13 Strength check as an action" -- any creature, not only
    // the one it rides; 10-01, Griz: "allies can strength check detach per SRD, I could only find the 'help' part"): a friend beside you with one riding on
    var pulls = Battle.pullable(u, this.units);
    if (pulls.length) out.push({ id: 'detach', label: 'PULL IT OFF', cost: 'A', icon: 'free', tool: 'detach', ok: T.action > 0 && !T.attacksLeft && !u.conds.restrained, why: u.conds.restrained ? 'held fast yourself' : 'the action is spent', note: (((Battle.attOf(pulls[0].master, pulls[0]) || pulls[0].master.conds.attached || {}).dc || 13) > 1 ? 'a STR check, DC ' + ((Battle.attOf(pulls[0].master, pulls[0]) || pulls[0].master.conds.attached || {}).dc || 13) : 'an action, no check') + ': ' + Battle.theWord(pulls[0]) + ' off ' + (pulls[0].master === u ? 'you' : pulls[0].master.name) }); // (a stirge comes off for the action alone, SRD 5.1: the note said "a STR check, DC 1" -- the bestiary lane's 2.2, 11-13; the rider's own record, not the first one's: Battle.attOf)
    // PULL OUT (SRD 5.1 Water Elemental, Whelm: anyone within 5 ft of the elemental, a DC 14 STR check as an action): a friend it holds (10-14)
    var drowning = Battle.whelmed(u, this.units);
    if (drowning.length) out.push({ id: 'pullout', label: 'PULL OUT', cost: 'A', icon: 'free', tool: 'pullout', ok: T.action > 0 && !T.attacksLeft && !u.conds.restrained, why: u.conds.restrained ? 'held fast yourself' : 'the action is spent', note: 'a STR check, DC ' + drowning[0].conds.restrained.dc + (drowning[0].conds.restrained.engulf ? ': a friend out of the gelatinous cube, the cube beside you -- 3d6 acid to your arm' : ': a friend out of the water elemental, the elemental beside you') }); // (the cube's: js/engulf.js, 11-25)
    // BREAK THE TENDRIL (SRD 5.1 Roper: "A tendril can also be broken if a creature takes an action and succeeds on a DC 15 Strength check against it"): the one it holds,
    // or a friend beside; the tendril is struck at with ATTACK on the held one's square (tendrilOn). 10-02, handoff-2026-10-01-the-tendrils-and-ready
    var brks = Battle.breakable(u, this.units);
    if (brks.length) { var bt0 = brks[0].conds.restrained.tendril; out.push({ id: 'breaktendril', label: 'BREAK THE TENDRIL', cost: 'A', icon: 'free', tool: 'breaktendril', ok: T.action > 0 && !T.attacksLeft, why: 'the action is spent', note: 'a STR check, DC ' + (bt0.breakDC || 15) + (u.conds.restrained && u.conds.restrained.weak ? ' (at disadvantage: held)' : '') + ': the tendril off ' + (brks[0] === u ? 'you' : brks[0].name) + ' (' + bt0.hp + '/' + bt0.max + ' HP to cut it instead)' }); }
    // READY (SRD 5.1: "you can take the Ready action on your turn, which lets you act using your reaction before the start of your next turn"): one of four triggers -- a foe
    // within reach (a bow, a spell: into sight), a foe's attack at one of us, one of us down, a foe's spell -- and the strike, the spell or the move held for it (exec 'ready',
    // readySpring). 10-02, handoff-2026-10-01-the-tendrils-and-ready §4.2; the triggers and the wheel the same evening, Griz
    out.push({ id: 'ready', label: 'READY', cost: 'A', ok: T.action > 0 && !T.attacksLeft && !u.ready, why: u.ready ? 'readied already' : 'the action is spent', note: 'pick a trigger, then what you hold for it -- a strike, a spell, a move: your turn ends, and your reaction springs it on another\'s turn, aimed then' });
    return out;
  };
  // the roper's tendril on w (SRD 5.1 Grasping Tendrils; 10-02): a grip that carries `tendril` -- w held by it, its holder standing and hostile to u, w not (or w is u). The thing u
  // strikes at or breaks: a target of its own (tendrilStub) on w's square, never a unit of the fight (grid.js knows nothing of it)
  Battle.tendrilOn = function (u, w, units) {
    var r0 = w && w.conds && w.conds.restrained; if (r0 && r0.webbing && r0.webbing.hp > 0 && (w === u || !G.hostile(u, w)) && G.standing(w)) return Battle.webStub(w, units.filter(function (x) { return x.id === r0.by; })[0] || null); // (the webbing: struck at as the tendril is, its maker standing or not -- 11-16)
    var r = w && w.conds && w.conds.restrained; if (!r || !r.grapple || !r.tendril || (w !== u && G.hostile(u, w)) || !G.standing(w)) return null;
    var h = units.filter(function (x) { return x.id === r.by; })[0];
    return h && G.hostile(u, h) && G.standing(h) ? Battle.tendrilStub(w, h) : null;
  };
  Battle.tendrilStub = function (held, holder) {
    var t = held.conds.restrained.tendril, s = { tendril: true, held: held, by: holder, name: 'the tendril on ' + held.name, side: holder.side, size: 1, hp: t.hp, maxhp: t.max, ac: t.ac, conds: {}, abil: {}, blindsight: 999, immune: t.immune }; // (blindsight: a thing sees no one, and no one is an unseen attacker to it -- rules.js edges)
    Object.defineProperty(s, 'x', { get: function () { return held.x; }, enumerable: true }); Object.defineProperty(s, 'y', { get: function () { return held.y; }, enumerable: true });
    return s;
  };
  // THE WEBBING ON ONE WEBBED (SRD 5.1, the ettercap's and the giant spider's Web; 11-16, the bug seat): a thing as the tendril is -- AC 10, 5 hit points, vulnerable to fire,
  // immune to bludgeoning, poison and psychic -- on the webbed one's square; at 0 it is cut away and the webbed one is free (webGone). Its maker need not be standing
  Battle.webStub = function (held, maker) {
    var t = held.conds.restrained.webbing, s = { tendril: true, web: true, net: !!t.net, held: held, by: maker, name: (t.net ? 'the net on ' : 'the webbing on ') + held.name, side: maker ? maker.side : 'foe', size: 1, hp: t.hp, maxhp: t.max, ac: t.ac, conds: {}, abil: {}, blindsight: 999, immune: t.immune, vuln: t.vuln }; // (t.net: a dragger's net, the SRD's -- AC 10, 5 HP, only slashing cuts it: js/features.js F.netOn, nets-1125)
    Object.defineProperty(s, 'x', { get: function () { return held.x; }, enumerable: true }); Object.defineProperty(s, 'y', { get: function () { return held.y; }, enumerable: true });
    return s;
  };
  Battle.prototype.webGone = function (held, how) {
    var netG = !!(held.conds.restrained && held.conds.restrained.net); // (a dragger's net: js/features.js, nets-1125)
    delete held.conds.restrained;
    if (this.active === held && held.turn) { var T0 = held.turn; T0.move = held.conds.dancing ? 0 : Math.max(0, (T0.moveFull != null ? T0.moveFull : held.speed) - (T0.moved || 0)); } // (cut on its own turn: the walk the turn would have had)
    FX.sparkle(held, 'bone', 10); D.sfx('hit');
    this.card(['{n}The ' + (netG ? 'net' : 'webbing') + ' is ' + how + ':{/} ' + nameOf(held) + ' is free.'], 260);
  };
  // the held ones u could break the tendril off (BREAK THE TENDRIL: the one held, or anyone beside it -- SRD 5.1, "a creature takes an action"); not the webbing, whose STR check is the webbed one's own (BREAK FREE)
  Battle.breakable = function (u, units) { return units.filter(function (w) { var st = (w === u || (!G.hostile(u, w) && G.dist(u, w) <= 5)) && Battle.tendrilOn(u, w, units); return !!st && !st.web; }); };
  // a tendril cut through or broken: the grip ends with it, and its holder is one tendril short till its next turn (rules.js startTurn: tendrilsLost back to 0)
  Battle.prototype.tendrilGone = function (holder, held, how) {
    var blind0 = !!(held.conds.blinded && held.conds.blinded.held && held.conds.blinded.by === holder.id);
    holder.tendrilsLost = (holder.tendrilsLost || 0) + 1;
    this.release(holder, held);
    if (this.active === held && held.turn) { var T0 = held.turn; T0.move = held.conds.dancing ? 0 : Math.max(0, (T0.moveFull != null ? T0.moveFull : held.speed) - (T0.moved || 0)); } // (cut on its own turn: the walk the turn would have had, as breakFree gives it back)
    if (blind0 && !held.conds.blinded) this.card(['{g}' + held.name + ' can see again.{/}'], 200);
    FX.sparkle(held, 'bone', 10); D.sfx('hit');
    var ta = Object.keys(holder.attacks || {}).map(function (k) { return holder.attacks[k]; }).filter(function (a) { return a && a.tendril; })[0];
    var left = Math.max(0, (ta && ta.grapple && ta.grapple.max || 6) - (holder.holding || []).length - holder.tendrilsLost);
    this.card(['{n}The tendril is ' + how + ':{/} ' + nameOf(held) + ' is free.  {g}(' + Battle.theWord(holder) + ' has ' + left + ' tendril' + (left === 1 ? '' : 's') + ' to spare till its next turn){/}'], 280);
  };
  // a friend u may Help: beside it, asleep (shaken awake), entranced by a Hypnotic Pattern (shaken out of it -- SRD 5.1: "someone else uses an action to shake the creature
  // out of its stupor"; 11-10, his record of 11-09: Vivian stood entranced five rounds with friends beside her, RULED "1 - fix") or held in a web or a grip (advantage on its
  // next check to get out; a hand already lent is the one hand)
  Battle.helpable = function (u, w) { return !!(w && w !== u && !G.hostile(u, w) && !w.dead && w.hp > 0 && !w.ethereal && G.dist(u, w) <= 5 && (w.conds.asleep || w.conds.hypnotized || ((w.conds.restrained || w.conds.attached) && !w.conds.helpedCheck))); }; // (attached: a darkmantle on -- the hand is on the STR check to pull it off)
  // THE SELF-CLICK ON A ROPE OR A LIGHT AT ONE'S FEET (11-10, Griz: "the pickup of the lamp prevents mouse-only open of q menu I think" -- it did: standing on a light or a rope's
  // grapple one can take, every click on oneself asked TAKE IT UP, and NOT NOW opened nothing). The question now has THE RING, and a NOT NOW holds for the turn: the next click
  // on oneself opens the ring (ui.js actAt reads T.selfNo; the next request's tool is B.nextTool)
  Battle.SELF_NO = ['{g}(NOT NOW: the next click on yourself this turn opens the ring){/}'];
  Battle.selfNo = function (B, u, ans) { if (u.turn) u.turn.selfNo = true; if (ans === 'ring') { B.nextTool = 'menu'; D.sfx('popup'); } };
  Battle.shakable = function (w) { return !!(w && w.conds && (w.conds.asleep || w.conds.hypnotized)); }; // (Help on these shakes them out of it: the 'help' exec, the ring's words)
  // why a HELP click is turned away, in the card's words (js/ui.js; 11-06, his 17:49:00Z loss, R8: Aurdin's HELP on Vivian six times, "Help: a foe beside you, or a friend beside you
  // asleep or held fast." -- Vivian at 0 hp by then, woken from his Sleep and dropped by a bat's bite. The down are not the asleep: Help wakes no one at 0 hp)
  Battle.helpWhyNot = function (u, w, foe) {
    if (foe && G.hostile(u, foe)) return Battle.nm(foe, true) + ' is ' + G.dist(u, foe) + ' ft away: Help at a foe is at one beside you.';
    if (w && w !== u && !G.hostile(u, w)) {
      if (w.dead) return w.name + ' is dead: past any hand.';
      if (w.hp <= 0) return w.name + ' is down, not asleep: a healer\'s kit, a potion or healing gets ' + w.name + ' up.';
      if (G.dist(u, w) > 5) return w.name + ' is ' + G.dist(u, w) + ' ft away: Help is a hand beside you.';
      if (w.conds.helpedCheck && !Battle.shakable(w)) return w.name + ' has a hand already, on the next check to get free.';
      if (!(Battle.shakable(w) || w.conds.restrained || w.conds.attached)) return w.name + ' is awake and free: nothing to help with.';
    }
    return 'Help: a foe beside you, or a friend beside you asleep, entranced or held fast.';
  };
  // the riders u could pull off a friend beside it (a darkmantle attached: PULL IT OFF)
  Battle.pullable = function (u, units) { return units.filter(function (w) { return w.attached && w.riding && w.master && !G.hostile(u, w.master) && G.hostile(u, w) && G.standing(w) && G.dist(u, w.master) <= 5; }); }; // (the one it rides, too: SRD 5.1, "a creature")
  // the friends u could pull out of a water elemental (SRD 5.1 Whelm: "A creature within 5 feet of the elemental can pull a creature or object out of it by taking an
  // action to make a DC 14 Strength [check] and succeeding"): held by its Whelm, u beside the elemental (10-14)
  Battle.whelmed = function (u, units) { return units.filter(function (w) { var r = w.conds && w.conds.restrained; if (!r || !r.whelm || w === u || G.hostile(u, w) || !G.standing(w)) return false; var h = units.filter(function (x) { return x.id === r.by; })[0]; return !!(h && G.standing(h) && G.dist(u, h) <= 5); }); };
  // the rider on w that u may strike at through w's square (ui.js valid: the attack tool on a friend's square, or one's own)
  // every rider on w, in the units' order (the keyboard's , and . step through them: ui.js keyRider -- 12-02, the menus lane's open of 11-03: "the mouse picks each one but the keyboard
  // reaches only the first"); riderOn is the first, the one a key's pick takes when none is stepped to
  Battle.ridersOn = function (u, w, units) { return w && !G.hostile(u, w) ? units.filter(function (r) { return r.attached && r.riding && r.master === w && G.hostile(u, r) && G.standing(r); }) : []; };
  Battle.riderOn = function (u, w, units) { return Battle.ridersOn(u, w, units)[0] || null; };
  // the dashes u has left this turn, 'a' and 'b' (10-04, Griz: "If she has dash and cunning dash should she be able to try the steepest climb?"): its action's, while the
  // Attack action is not begun, and a bonus action's -- Cunning Action, Expeditious Retreat; each is its speed more (ui.js reachCache: the squares a click dashes to; exec 'dashmove')
  // a dash's feet (SRD 5.1 Dash: "The increase equals your speed, after applying any modifiers"): the speed this turn is set from -- RU.speedNow (exhaustion, the
  // Drillyard's stride, the Pelt's HAUNCHES, a drag) and the turn's own (grimoire.js M.onStart: Ray of Frost, Freeze, Slow, Haste). 11-10, his record of 11-09, his list RULED
  // "fix": the Dash and the cunning dash added the bare speed, HAUNCHES and the stride and exhaustion missed
  Battle.dashFeet = function (u) { var c = u.conds || {}, s = RU.speedNow(u); if (c.frosted) s = Math.max(0, s - 10); if (c.frozen) s = Math.max(0, s - 20); if (c.slowed) s = Math.floor(s / 2); if (c.hasted) s *= 2; return s; };
  Battle.dashes = function (u) { var T = u.turn || {}, n = []; if (u.conds.restrained || u.conds.dancing) return n; if (T.action && !T.attacksLeft) n.push('a'); if (T.bonus && ((u.cls === 'rogue' && u.lvl >= 2) || u.cunning || (T.bonusDash && u.conds.retreat))) n.push('b'); return n; };
  // A rope's square (10-04 night, Griz: "if one clicks on a square where a grapple is they should be able to take it (unless someone is on it - in which case I think
  // they'll attack it if that's not an ally)"): the uncut rope fixed at (x, y); who hangs on it; whether u can take it up (on its square or beside it at its height, nobody
  // on it, the action free -- an object used, as setting it was) or cut it (a foe hangs on it, and u's weapon reaches its top: melee within reach, a bow within its range
  // and in line; Battle.cutRope, the AI's own blow at it). The ui.js click and tooltip read these; the ring's TAKE THE ROPE (actions) the first
  Battle.ropeAt = function (B, x, y) { return ((B && B.ropes) || []).filter(function (r) { return !r.cut && r.at[0] === x && r.at[1] === y; })[0] || null; };
  Battle.ropeHanger = function (B, r) { return (B.units || []).filter(function (h) { return h.hang && h.hang.rope === r && G.hanging(h) && G.standing(h); })[0] || null; };
  Battle.ropeNear = function (B, u) { return ((B && B.ropes) || []).filter(function (r) { return !r.cut && Math.max(Math.abs(u.x - r.at[0]), Math.abs(u.y - r.at[1])) <= 1 && Math.abs(G.gzAt(u, u.x, u.y) - G.map.gz(r.at[0], r.at[1])) <= G.map.def.step; })[0] || null; };
  // the rope's 5 ft marks (10-05, Griz: "any reason not to do the climb in 5 ft increments instead of 2.5?" -- "1 yes"; the SRD 5.1 has no 2.5 ft, the half step is the maps' drawing unit):
  // a hang is on a mark every 5 ft (two steps) above the foot's ground, never a half step; each step along the rope is still 5 ft of movement (each foot climbed costs one more: 10 a mark).
  // Battle.ropeSteps: the steps a climber at height z0 goes toward the top (up) or the foot with `move` ft -- the whole way if the move pays it (unless `part`: part way only), else to the
  // farthest mark it reaches, an odd 5 ft of movement left unspent; 0 none. Battle.ropeMark: the mark nearest a height, the ends included (exec 'ropeclimb' with z; ui.js ropeRung's rungs)
  // (a knotted Rope of Climbing, 11-16: 2.5 ft of movement a step, half -- Battle.ropeFt; a whole climb's cost rounded up to the 5, Battle.ropeCost)
  Battle.ropeFt = function (r) { return r && r.knot ? 2.5 : 5; };
  Battle.ropeCost = function (r, steps) { return Math.ceil(steps * Battle.ropeFt(r) / 5) * 5; };
  Battle.ropeSteps = function (r, z0, up, move, part) {
    var st = G.map.def.step, zf = G.map.gz(r.foot[0], r.foot[1]), n = Math.round((G.map.gz(r.at[0], r.at[1]) - zf) / st), h = Math.round((z0 - zf) / st), a = Math.floor(Math.max(0, move || 0) / Battle.ropeFt(r)), m;
    if (up) { if (!part && h + a >= n) return Math.max(0, n - h); m = Math.floor(Math.min(h + a, n - 1) / 2) * 2; return m > h ? m - h : 0; }
    if (!part && h - a <= 0) return Math.max(0, h); m = Math.ceil(Math.max(h - a, 1) / 2) * 2; return m < h ? h - m : 0;
  };
  // the next climber on the same rope the way u goes (10-14, Griz, the grid's rules §2h: "make sure the players have to stay 5 feet below the other on the rope"): no one passes
  // another on a rope, and a climb stops 5 ft short of the next one up (or down) it -- the height it may go to, or null when no one is in the way. Its own hang and the ground are its
  // own business (the foot's stander: exec 'ropeclimb'). moveAlong's rope step, the let-down to a rung and ui.js ropeRung read it; dev/bench16.js fix1014
  Battle.ropeCap = function (B, u, r, z0, up) {
    var st = G.map.def.step, cap = null;
    ((B && B.units) || []).forEach(function (h) {
      if (h === u || !h.hang || h.hang.rope !== r || !G.hanging(h) || h.dead) return;
      var zh = h.hang.z;
      if (up && zh > z0 && (cap == null || zh - 2 * st < cap)) cap = zh - 2 * st;
      if (!up && zh < z0 && (cap == null || zh + 2 * st > cap)) cap = zh + 2 * st;
    });
    return cap;
  };
  Battle.ropeMark = function (r, z) { var st = G.map.def.step, zf = G.map.gz(r.foot[0], r.foot[1]), zt = G.map.gz(r.at[0], r.at[1]); return Math.max(zf, Math.min(zt, zf + Math.round((z - zf) / (2 * st)) * 2 * st)); };
  Battle.canTakeRope = function (B, u, r) {
    var T = u.turn || {}, h = Battle.ropeHanger(B, r), near = Math.max(Math.abs(u.x - r.at[0]), Math.abs(u.y - r.at[1])) <= 1 && Math.abs(G.gzAt(u, u.x, u.y) - G.map.gz(r.at[0], r.at[1])) <= G.map.def.step;
    if (h) return { ok: false, why: (h.side === 'party' || !G.hostile(u, h) ? h.name : Battle.nm(h)) + ' hangs on it' };
    if (!near) return { ok: false, why: 'not from here: stand on its square or beside it, up top' };
    if (u.hang && G.hanging(u)) return { ok: false, why: 'not while hanging on it' };
    if (!(T.action > 0) || T.attacksLeft) return { ok: false, why: 'the action is spent' };
    return { ok: true, why: '' };
  };
  Battle.canCutRope = function (B, u, r) {
    return canCut0(B, u, r);
  };
  // a passage (10-04 night, Griz: "Front doors possible?" -- and earlier, "might let players walk in them and come out up top for a movement cost"): a map's `passages: [[x, y, tx, ty, name]]`,
  // a door square and its far side (the Edifice's vault door on the street and the roof's hatch above it). Standing on either end, GO IN / COME OUT (the ring; a hand's walk that ends on
  // one asks): the rest of the turn's movement, half the speed at least, and the figure is at the other end. { p, from, dest, inward, name } or null
  Battle.passageAt = function (B, x, y) {
    var ps = (B && B.passagesOpen && B.passages) || []; // (shut by default: B.passagesOpen)
    for (var i = 0; i < ps.length; i++) { var p = ps[i]; if (p.at[0] === x && p.at[1] === y) return { p: p, from: p.at, dest: p.to, inward: true, name: p.name }; if (p.to[0] === x && p.to[1] === y) return { p: p, from: p.to, dest: p.at, inward: false, name: p.name }; }
    return null;
  };
  // the rope bucket (10-04 night, Griz: "there should be a bucket by one of the fountain street houses that is an endless supply of rope and grapple while on the map"): a map's
  // `ropeBucket: [x, y]` (its square a crate, 'k'); anyone of ours beside it takes a Rope & Grapple out of it for nothing -- an object interaction, one a turn -- and it is never empty
  // the torch barrel (10-05 night, Griz: "Should we add a torch barrel like the rope barrel?" -- "1 barrel yes 2 barrel yes", the barrel the answer to Pyro's "Torch him!"): a map's
  // `torchBarrel: [x, y]` (its square a crate, 'k'); anyone beside it with a hand for a light takes a torch out, lit -- the turn's free object (RULED 10-05 night: "no, that's good" to an action) -- and it is never empty
  Battle.besideBarrel = function (B, u) { var b = B && B.torchBarrel; return !!(b && Math.max(Math.abs(u.x - b[0]), Math.abs(u.y - b[1])) <= 1 && Math.abs(G.gzAt(u, u.x, u.y) - G.map.gz(b[0], b[1])) <= G.map.def.step); };
  Battle.besideBucket = function (B, u) { var b = B && B.ropeBucket; return !!(b && Math.max(Math.abs(u.x - b[0]), Math.abs(u.y - b[1])) <= 1 && Math.abs(G.gzAt(u, u.x, u.y) - G.map.gz(b[0], b[1])) <= G.map.def.step); };
  function canCut0(B, u, r) {
    var T = u.turn || {}, h = Battle.ropeHanger(B, r); if (!h || !G.hostile(u, h)) return null;
    var w = u.weapon, spot = { x: r.at[0], y: r.at[1], size: 1 }, d = (w && w.ranged ? G.range : G.dist)(u, spot), reach = w && w.ranged ? ((w.range && (w.range[1] || w.range[0])) || 0) : G.armOf(u);
    var inR = d <= reach && (!(w && w.ranged) || G.losPoint(u.x, u.y, r.at[0], r.at[1]));
    return { foe: h, ok: !!(w && inR && (T.attacksLeft || T.action > 0) && !u.conds.disarmed), why: !w ? 'no weapon' : !inR ? 'the rope\'s top is ' + d + ' ft off (' + (w.ranged ? 'range' : 'reach') + ' ' + reach + ')' : u.conds.disarmed ? 'the weapon is dropped' : 'no attack left this turn',
      ft: Math.round((h.hang.z - G.map.gz(h.x, h.y)) / G.map.def.step) * 2.5 };
  };
  // where a Rope & Grapple can be set (10-04, Griz: "as an item on the item wheel"): the top of a face -- an open square with one beside it two steps lower or more (open, or the
  // setter's own) and no rope there yet -- on a map whose cliffs can be climbed. From up there (on it, or beside it at its height) it is tied off with no roll; from below the
  // grapple is thrown up to it, as far as the rope is long and in sight (Battle.seesFrom, Battle.throwDC: 10-05; it was 30 ft at most), a Dexterity check, DC 10 to 30 ft (his lean and the seat's: the SRD 5.1 lists a grappling hook, 2 gp, 4 lb, and gives it no
  // rule). `foot`: the square it is to hang to (a climb's own); else the nearest, square-on before corner-wise. { at, foot, top } or null
  // (`item`: a rope that is an item of its own -- the Rope of Climbing, 11-15: Battle.ropeItem -- reaches as far as it is long, 60 ft, and from below its far end climbs the face
  // and fastens itself at the lip: no throw, so no DC. Left out, the Rope & Grapple's 50 ft and its throw, as ever)
  Battle.ropeSq = function (B, u, x, y, foot, item) {
    var d = G.map.def, top = G.map.at(x, y); if (!d.climb || !top || !top.walk || (u.size || 1) > 1) return null;
    if ((B.ropes || []).some(function (r) { return !r.cut && r.at[0] === x && r.at[1] === y; })) return null;
    var zt = G.map.gz(x, y), feet = [];
    [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (q, i) { var fx = x + q[0], fy = y + q[1], s = G.map.at(fx, fy), w = G.occupant(fx, fy); if (s && s.walk && zt - G.map.gz(fx, fy) >= 2 * d.step && !(w && w.id !== u.id)) feet.push({ at: [fx, fy], diag: i > 3 ? 1 : 0 }); });
    if (foot) feet = feet.filter(function (f) { return f.at[0] === foot[0] && f.at[1] === foot[1]; });
    if (!feet.length) return null;
    feet.sort(function (a, b) { return (a.diag - b.diag) || (G.dist(u, { x: a.at[0], y: a.at[1], size: 1 }) - G.dist(u, { x: b.at[0], y: b.at[1], size: 1 })); }); // (square-on first, straight down the face; corner-wise only where nothing is square under it -- 10-05, Griz: "climbing shows left of rope, but when they get up they seem to step on tile right of rope first": Vivian's from the fountain rim hung corner-wise)
    var uz = G.gzAt(u, u.x, u.y);
    var rcI = Battle.ropeItem(item), lenI = rcI ? rcI.ft : Battle.ROPE_FT;
    if (Math.max(Math.abs(u.x - x), Math.abs(u.y - y)) <= 1 && Math.abs(uz - zt) <= d.step) return { at: [x, y], foot: feet[0].at, top: true, item: rcI ? item : null };
    // (the throw's reach is the straight line to the lip, across and up -- 10-05, Griz: "especially if that means throw from the bottom": a rim 45 ft up and 45 ft out is some 64 ft
    // off, past a 50 ft rope, where the grid's distance read 45; the DC by the line in whole 5s, rounded down: the 45 ft facade from its foot still 45 ft, DC 16)
    var hzF = Math.max(Math.abs(u.x - x), Math.abs(u.y - y)) * 5, vzF = Math.max(0, (zt - uz) / d.step * 2.5), lineF = Math.sqrt(hzF * hzF + vzF * vzF), tFt = Math.floor(lineF / 5 + 1e-9) * 5;
    if (uz < zt && lineF <= lenI + 1e-9 && (Battle.seesFrom(u, x, y, zt) || feet.some(function (f) { return Battle.seesFrom(u, f.at[0], f.at[1], G.map.gz(f.at[0], f.at[1])); }))) return { at: [x, y], foot: feet[0].at, top: false, ft: tFt, dc: rcI ? 0 : Battle.throwDC(tFt), item: rcI ? item : null };
    return null;
  };
  // the throw's reach and its DC (10-05, Griz: "go with +2 DC per 5 beyond 30"): as far as the rope is long (fifty feet, content/items.json rope), DC 10 to 30 ft and 2 more for each
  // 5 ft past it -- 35 ft 12, 40 ft 14, 45 ft 16, 50 ft 18 (the Edifice's 45 ft facade from the street, 16)
  Battle.ROPE_FT = 50;
  // a rope that is an item of its own (content/items.json `ropeClimbing`: the Rope of Climbing, SRD 5.1 -- 60 ft, AC 20 and 20 hit points; 11-15, the magic-items seat): its numbers, or null
  Battle.ropeItem = function (id) { var it = id && window.DS && DS.DATA && DS.DATA.items[id]; return it && it.ropeClimbing ? it.ropeClimbing : null; };
  Battle.throwDC = function (ft) { return 10 + 2 * Math.max(0, Math.ceil((ft - 30) / 5)); };
  // in sight for a throw, from where the thrower is -- a hanger's eye at its hang, not at the rope's foot -- to a square's floor at height z (10-05, Griz: "2 yes" to: sight read from the
  // thrower's own height, and the top edge of a face you stand under counts as seen). ropeSq asks it of the top and of the squares under it the rope would hang to: nothing overhangs a
  // face, so whoever sees its foot sees its lip
  // the edge a blow from `from` would knock `u` off (10-05, the male giant's rocks): the square 5 ft straight back from the thrower's middle, open, free, and 10 ft or more below where
  // u stands -- { at, ft } -- or nothing (no edge there: the rock only knocks prone, as the SRD has it). One square's body; one hanging on a rope or a face is not standing on an edge
  Battle.knockSq = function (from, u) {
    if ((u.size || 1) > 1 || (u.hang && G.hanging(u)) || G.aloft(u)) return null; // (one aloft is not standing on an edge: pushed, it moves in the air -- 10-13)
    var fs = from.size || 1, cx = from.x + (fs - 1) / 2, cy = from.y + (fs - 1) / 2, ddx = u.x - cx, ddy = u.y - cy, sx = Math.abs(ddx) < 0.5 ? 0 : Math.sign(ddx), sy = Math.abs(ddy) < 0.5 ? 0 : Math.sign(ddy);
    if (!sx && !sy) return null;
    var px = u.x + sx, py = u.y + sy, s = G.map.at(px, py), st = G.map.def.step, drop = G.map.gz(u.x, u.y) - G.map.gz(px, py);
    if (!s || !s.walk || G.occupant(px, py, u, { z: G.map.gz(px, py), h: G.bodyH(u) }) || drop < 4 * st) return null; // (one hanging high over the landing square is not on it -- 10-05)
    return { at: [px, py], ft: Math.floor(drop / st) * 2.5 };
  };
  // the camera's own beat (the dunking booth -- 10-05, Griz: "I mean zoom on the game map if possible, showing the rock throw and fall"): eased over `ticks` from where it is to a zoom
  // and a point -- a unit's, a square's ({ gx, gy, gz }), or a camera's own ({ cam, zoom }) -- so the map itself is the close-up. The UI clamps the camera to the map each frame as always
  Battle.prototype.camTo = function* (at, zoom, ticks) {
    var iso = D.iso, c = at.cam ? null : (at.gx != null ? at : FX.at(at)), p = c ? iso.center(c.gx, c.gy, c.gz || 0) : null, x1 = c ? Math.round(p.x) : at.cam.x, y1 = c ? Math.round(p.y - 20 - (at.sheet ? D.spr.unitTop(at) / 2 : 0)) : at.cam.y; // (a figure framed at its middle, not its feet: a Huge giant fills the frame at 3)
    var z0 = iso.zoom, x0 = iso.cam.x, y0 = iso.cam.y;
    for (var i = 1; i <= ticks; i++) { var q = i / ticks, e = q * q * (3 - 2 * q); iso.zoom = z0 + (zoom - z0) * e; iso.cam.x = x0 + (x1 - x0) * e; iso.cam.y = y0 + (y1 - y0) * e; yield 1; }
    iso.zoom = zoom; iso.cam.x = x1; iso.cam.y = y1;
  };
  // (`att`: who knocked it off. The rock's flight is on the field already when this runs -- the dice roll after it, battle.js attack -- so the booth's beats come before the fall, on the
  // map itself (10-05, Griz: "Zoom in for rock throw, pause, zoom in on target - target falls out of zoom, zoom in on fountain and show character landing in it, special water splash
  // effect - show egg"): the camera in on the giant and the throw again, a pause, in on the one hit, who drops out of the frame, then the fountain as it lands, the splash, the egg)
  Battle.prototype.knockOff = function* (u, sq, att) {
    var z0 = G.gzAt(u, u.x, u.y), tl = G.map.at(sq.at[0], sq.at[1]), dunk = !!(tl && tl.ch === '~' && u.side === 'party' && !u.guest && !u.ally && !u.summon && !u.familiar);
    var fd = D.roll(Math.max(1, Math.floor(sq.ft / (dunk ? 20 : 10))) + 'd6'), iso = D.iso, cam0 = { cam: { x: iso.cam.x, y: iso.cam.y }, zoom: iso.zoom };
    if (dunk) {
      var dT = this.pace(STEP_FRAMES + 14, true);
      if (att && att.sheet) { yield* this.camTo(att, 3, 26); att.anim = 'attack'; att.animT = this.t; this.card(['{y}' + nameOf(att) + '{/} lets fly.'], 220); yield 18; FX.projectile(att, u, 'bolt'); yield { fx: 1 }; att.anim = 'idle'; yield 14; }
      yield* this.camTo(u, 3, 22); yield 10;
      u.tween = { fx: u.x, fy: u.y, fz: z0, t: 0, dur: dT, mode: 'drop' }; u.x = sq.at[0]; u.y = sq.at[1]; delete u.hang; this.forced(u);
      yield Math.floor(dT / 2); // (the camera holds on the edge: it drops out of the frame)
      yield* this.camTo({ gx: sq.at[0], gy: sq.at[1], gz: 0 }, 3, Math.max(1, Math.ceil(dT / 2))); // (and the fountain, as it lands)
      D.sfx('splash'); FX.ring(u, 'bone', 30); FX.sparkle(u, 'blue', 28); FX.float('SPLASH', u, D.PAL.ramps.blue[3]); yield 24;
    } else {
      u.tween = { fx: u.x, fy: u.y, fz: z0, t: 0, dur: this.pace(STEP_FRAMES + 6, true), mode: 'drop' };
      u.x = sq.at[0]; u.y = sq.at[1]; delete u.hang; this.keepInView(u);
      this.forced(u); // (knocked down off the edge: readyForced)
      yield STEP_FRAMES + 6;
    }
    // the dunking booth (10-05, Griz: "do similar (zoomed in) fall on whichever player character (only) that not only gets rocked off the ledge but also into a fountain - 'dunking booth'
    // blue egg"): one of the four, knocked off the edge and down into a fountain's water -- the splash, a close-up of the one in the water, the fall's dice halved (the water takes
    // the rest: the seat's call, his to overrule), and the blue egg once a save (js/grimoire.js M.EGGS dunk). A guest, an ally or a foe goes over as before
    // prone where it lands, before the card and the egg (todo §6, the Skylights' small ones: "Barley drawn standing in the fountain after the dunk" -- the callers set it only once
    // this returned, after the splash, the close-up and the egg's scene; theirs is a repeat now)
    if (!u.dead && u.hp > 0 && !u.noProne && !RU.immuneTo(u, 'prone')) u.conds.prone = true;
    this.card(['{o}' + nameOf(u) + (dunk ? ' goes over the edge and into the fountain with a splash: ' + sq.ft + ' ft, ' + fd.total + ' bludgeoning -- the water took the rest -- and sits up in it, prone.' : ' goes over the edge: ' + sq.ft + ' ft, ' + fd.total + ' bludgeoning, and lands prone.') + '{/}'], 240);
    this.hurt(u, fd.total, 'bludgeoning', {});
    yield 20;
    if (dunk) { yield 20; yield* this.camTo(cam0, cam0.zoom, 24); if (D.magic.egg) yield* D.magic.egg(this, 'dunk'); }
  };
  Battle.seesFrom = function (u, x, y, z) {
    var st = G.map.def.step, ez = G.gzAt(u, u.x, u.y) + 2 * st, L = G.line(u.x, u.y, x, y);
    if (!L.every(function (p) { var q = G.map.at(p[0], p[1]); return q && q.open; })) return false;
    return !(G.tall() && G.overFloor(u.x, u.y, ez, x, y, z + 2 * st));
  };
  // the first climb on a hand's path that takes a check, while the pack has a Rope & Grapple and the action is free: where the grapple could go instead (exec 'move' asks USE GRAPPLE)
  // (`item`: the Rope of Climbing in the pack instead, 11-15 -- its far end climbs to the lip by itself, no throw: tdc 0. Battle.silkIn names the pack's)
  Battle.silkIn = function (B) { var s = ((B && B.inv) || []).filter(function (x) { return x.n > 0 && Battle.ropeItem(x.id); })[0]; return s ? s.id : null; };
  Battle.prototype.grappleAt = function (u, path, item) {
    var T = u.turn, idG = item && Battle.ropeItem(item) ? item : 'rope', s = (this.inv || []).filter(function (x) { return x.id === idG && x.n > 0; })[0];
    if (!s || !T || !T.action || T.attacksLeft || !G.map.def.climb || (u.size || 1) > 1) return null;
    var x = u.x, y = u.y;
    for (var i = 0; i < path.length; i++) {
      var nx = path[i][0], ny = path[i][1], cs = G.climbsUp(u, x, y, nx, ny), dc = G.climbDC(cs, u, G.faceKind(nx, ny));
      if (dc) { var gq = Battle.ropeSq(this, Object.assign({}, u, { x: x, y: y }), nx, ny, [x, y], idG !== 'rope' ? idG : null); return gq ? { i: i, at: [nx, ny], foot: [x, y], ft: cs * 2.5, dc: dc, tdc: gq.top || idG !== 'rope' ? 0 : gq.dc, item: idG !== 'rope' ? idG : null } : null; } // (tdc: the throw's own DC, 10-05)
      x = nx; y = ny;
    }
    return null;
  };
  // a rope struck at (10-04, Griz: "so long as they only bother to consider it as a target when someone is climbing it" -- ai.js brute): an object by the SRD 5.1, AC 11
  // (Statistics for Objects: rope), 2 hit points (Adventuring Gear: Rope), immune to poison and psychic damage. At 0 it parts, and whoever hangs on it falls to its foot
  // (Falling: 1d6 a 10 ft) and lands prone
  Battle.prototype.cutRope = function* (w, r, atk) {
    var T = w.turn; if (T) { T.action = 0; T.attacksLeft = 0; }
    w.facing = D.spr.facingFor(r.at[0] - w.x, r.at[1] - w.y); w.anim = 'attack'; w.animT = this.t; D.sfx('hit'); yield 12;
    var acR = r.ac || 11; // (the Rope of Climbing's AC 20 and 20 hit points, 11-15; a plain rope's AC 11 and 2)
    var d20 = D.d(20), tot = d20 + (atk.atk || 0), hit = d20 === 20 || (d20 !== 1 && tot >= acR), dmg = hit && atk.type !== 'poison' && atk.type !== 'psychic' ? Math.max(1, D.roll(atk.dice).total + (atk.mod || 0)) : 0;
    r.hp -= dmg;
    this.card(['{r}' + nameOf(w) + '{/} goes for the rope: ' + (atk.name || 'a blow') + ' d20 ' + d20 + ' ' + RU.sign(atk.atk || 0) + ' = ' + tot + ' vs AC ' + acR + '  ' + (!hit ? 'MISS' : r.hp <= 0 ? (r.item ? '{o}it parts, and the silk is destroyed!{/}' : '{o}it parts!{/}') : '{o}' + dmg + '{/}, and it holds' + (r.item ? ' (' + r.hp + ' hit points left)' : ''))], 220);
    w.anim = 'idle'; yield 20;
    if (r.hp > 0) return;
    r.cut = true;
    for (var i = 0; i < this.units.length; i++) {
      var h = this.units[i]; if (!(h.hang && h.hang.rope === r)) continue;
      var fz = h.hang.z, ft = Math.round((fz - G.map.gz(h.x, h.y)) / G.map.def.step) * 2.5; delete h.hang; this.forced(h); // (dropped down into reach, maybe: readyForced)
      h.tween = { fx: h.x, fy: h.y, fz: fz, t: 0, dur: this.pace(STEP_FRAMES + 6, true), mode: 'drop' }; yield STEP_FRAMES + 6;
      var onR = this.under(h), fd = ft >= 10 ? D.roll(Math.floor(ft / 10) + 'd6') : null; // (onto whoever stood at the rope's foot: the cushion, the dice split -- 10-05, landOn)
      this.card(['{o}' + nameOf(h) + ' falls ' + ft + ' ft' + (onR.length ? ' onto ' + onR.map(nameOf).join(' and ') + (fd ? ': ' + fd.total + ' bludgeoning, split,' : ',') + ' and lands prone.' :(fd ? ': ' + fd.total + ' bludgeoning,' : ',') + ' and lands prone.') + '{/}'], 220);
      if (onR.length) { this.landOn(h, ft, fd); continue; }
      if (fd) this.hurt(h, fd.total, 'bludgeoning', {}); h.conds.prone = true;
    }
  };
  // what a walk along `path` risks on a map whose cliffs can be climbed (10-04, Griz: "can we add 'Drop?' when a movement click results in fall damage (avoid
  // misclick fall damage)"): a line for every drop of 10 ft or more (SRD 5.1 Falling: 1d6 a 10 ft, and prone; moveAlong) and every climb over 10 ft (its miss
  // falls, moveAlong) -- none for a safe walk. exec asks a hand's move with them first, and the dash's question says them
  Battle.prototype.fallLines = function (u, path) {
    var d = G.map.def, out = [], x = u.x, y = u.y;
    if (!d.climb || u.flies || u.climbs) return out;
    for (var i = 0; i < path.length; i++) {
      var nx = path[i][0], ny = path[i][1], dz = (G.gzAt(u, nx, ny) - G.gzAt(u, x, y)) / d.step, ft = Math.abs(dz) * 2.5, cs = G.climbsUp(u, x, y, nx, ny);
      if (dz < 0 && ft >= 10) out.push('A drop of ' + ft + ' ft on the way: ' + Math.floor(ft / 10) + 'd6 bludgeoning, and prone.');
      else if (cs && ft > 10) out.push('A climb of ' + ft + ' ft' + (G.faceKind(nx, ny) ? ' up a ' + G.faceKind(nx, ny) + ' face' : '') + ': Athletics DC ' + G.climbDC(cs, u, G.faceKind(nx, ny)) + ', and a miss falls (' + Math.floor(ft / 10) + 'd6, prone).');
      x = nx; y = ny;
    }
    return out;
  };

  // ------------------------------------------------------------------ commands
  Battle.prototype.exec = function* (u, c) {
    var T = u.turn, self = this;
    switch (c.do) {
      case 'move': {
        if (c.fz != null && G.winged(u)) { yield* this.flyMove(u, c.x, c.y, c.fz); return; } // (at a layer: flight at a height, 10-08)
        if (c.cz != null && u.climbs && u.hang && u.hang.face && G.hanging(u) && c.x === u.x && c.y === u.y && !(c.face && (c.face[0] !== u.hang.face[0] || c.face[1] !== u.hang.face[1]))) { yield* this.clingTo(u, c.cz); return; } // (clinging: up or down its face to the height picked -- the grid's rules §2.18, 10-15)
        if (c.face && u.climbs) { yield* this.faceClimb(u, c.x, c.y, c.face, c.cz); return; } // (a face picked, not its top: to its foot and up it to the height picked -- 12-09)
        if (c.cz == null && u.climbs && u.hang && u.hang.face && G.hanging(u) && !byAI(u)) { var frM = G.faceReach(u, T.move); if (frM[c.x + ',' + c.y]) { yield* this.faceWalk(u, frM, c.x, c.y); return; } } // (clinging: along the face at its height -- 12-09)
        var rm = G.reach(u, T.move), path = G.path(rm, c.x, c.y);
        if (!path || !path.length || !rm[c.x + ',' + c.y].stand) return;
        if (!byAI(u)) { // (a hand's click that would fall, or risk it: asked first -- fallLines; and a climb that takes a check, a Rope & Grapple in the pack: USE GRAPPLE -- 10-04, Griz)
          var fLs = this.fallLines(u, path), fDrop = fLs.some(function (s) { return /^A drop/.test(s); }), gA = this.grappleAt(u, path), sIdM = Battle.silkIn(this), gS = sIdM ? this.grappleAt(u, path, sIdM) : null; // (gS: the Rope of Climbing's offer beside the grapple's, 11-15)
          if ((gA || gS) && !fLs.some(function (s) { return /^A climb/.test(s); })) fLs.push('A climb of ' + (gA || gS).ft + ' ft: Athletics DC ' + (gA || gS).dc + ', and a miss slides back prone.');
          if (fLs.length) {
            var cdPath = null; // (a drop of 10 ft or more: CLIMB DOWN too, where the move can pay it -- the SRD's cost of a climb, a check over 5 ft, a miss a fall)
            if (fDrop) { u.cdown = true; try { var rmD = G.reach(u, T.move), pD = G.path(rmD, c.x, c.y); if (pD && pD.length && rmD[c.x + ',' + c.y].stand) cdPath = pD; } finally { delete u.cdown; } }
            var mOpts = [{ label: fDrop ? 'DROP' : 'CLIMB', value: 'go' }]; if (cdPath) mOpts.push({ label: 'CLIMB DOWN', value: 'down' }); if (gA) mOpts.push({ label: 'USE GRAPPLE (your action)', value: 'grapple' }); if (gS) mOpts.push({ label: 'USE THE ROPE OF CLIMBING (your action)', value: 'silk' }); mOpts.push({ label: 'NOT THAT WAY', value: 0 });
            var mAns = yield { prompt: { who: u, title: u.name + (fDrop ? ': DROP?' : ': CLIMB?'), lines: fLs.concat(cdPath ? ['CLIMB DOWN: 5 ft of movement a step, a Strength (Athletics) check over 5 ft; a miss falls.'] : []).concat(gA ? ['USE GRAPPLE: ' + (gA.tdc ? 'throw it up first (DC ' + gA.tdc + ' DEX)' : 'tie it off first (no roll)') + ', then climb the rope with no check.'] : []).concat(gS ? ['THE ROPE OF CLIMBING: told, its far end climbs to the lip and fastens (no roll), then climb it with no check.'] : []), opts: mOpts } };
            if (!mAns) return;
            if (mAns === 'down') { u.cdown = true; try { yield* this.moveAlong(u, cdPath, { spend: true }); } finally { delete u.cdown; } return; }
            if (mAns === 'grapple' || mAns === 'silk') { // to the foot of the face, the grapple up (or the silk told up: 11-15), and on up the rope -- part way, if the move runs out
              var gX = mAns === 'silk' ? gS : gA;
              if (gX.i) yield* this.moveAlong(u, path.slice(0, gX.i), { spend: true });
              if (u.x !== gX.foot[0] || u.y !== gX.foot[1] || u.hp <= 0 || u.dead) return;
              yield* this.exec(u, { do: 'rope', x: gX.at[0], y: gX.at[1], foot: gX.foot, item: gX.item || null });
              if (!G.ropeOn(u, u.x, u.y, gX.at[0], gX.at[1])) return;
              yield* this.moveAlong(u, path.slice(gX.i), { spend: true, partial: true });
              return;
            }
          }
        }
        yield* this.moveAlong(u, path, c.cz != null && u.climbs ? { spend: true, climbZ: c.cz } : { spend: true }); // (climbZ: a climber's stop on the last face, the height its hand picked -- §2.18, 10-15)
        if (!byAI(u) && Battle.passageAt(this, u.x, u.y) && T.move >= Math.floor(u.speed / 2)) yield* this.exec(u, { do: 'passage', ask: true }); // (the walk ended on a door: GO IN? / COME OUT? -- 10-04 night)
        return;
      }
      case 'rope': { // a Rope & Grapple set on a face (10-04, Griz: "as an item on the item wheel"; Battle.ropeSq): tied off from up there with no roll, or the grapple thrown up from below
        var rid = c.item && Battle.ropeItem(c.item) ? c.item : 'rope', rcR = Battle.ropeItem(rid); // (the Rope of Climbing, 11-15: its own stack, its own length, no throw)
        var rq = Battle.ropeSq(this, u, c.x, c.y, c.foot, rcR ? rid : null), rs0 = (this.inv || []).filter(function (x) { return x.id === rid && x.n > 0; })[0];
        var ownR = !rcR && u.ownRope != null; // (a lent ally's own Rope & Grapple, never the party's pack -- 10-05, Griz: "do the 'each trooper get one grappling hook' we did for the guests using party inventory - had to send barley back coz the troopers kept throwing them")
        if (!rq || (ownR ? !(u.ownRope > 0) : !rs0) || !T.action || T.attacksLeft) return;
        T.action = 0; u.facing = D.spr.facingFor(c.x - u.x, c.y - u.y); u.anim = D.spr.anim(u.sheet, 'interact') ? 'interact' : 'attack'; u.animT = this.t; yield 10; // (a sheet's Interact row for a hand on a thing -- here and at the rope taken, the barrel, the bucket: Barley's ART-75, 10-20)
        if (!rq.top && !rcR) {
          var re = RU.checkEdges(u, 'dex'), rr = re.dis.length && !re.adv.length ? Math.min(D.d(20), D.d(20)) : re.adv.length && !re.dis.length ? Math.max(D.d(20), D.d(20)) : D.d(20), rb = D.mod(u.abil ? u.abil.dex : 10) - RU.shaken(u), rt = rr + rb;
          var tdc = rq.dc || 10; // (10 to 30 ft, 2 more each 5 ft past: Battle.throwDC, 10-05)
          this.card(['{y}' + nameOf(u) + '{/} throws the grapple up ' + rq.ft + ' ft: DEX d20 ' + rr + ' ' + RU.sign(rb) + ' = ' + rt + ' against DC ' + tdc + '  ' + (rt >= tdc ? '{n}IT CATCHES{/}' : '{o}IT CLATTERS BACK{/}')], 200);
          yield 20; if (rt < tdc) { u.anim = 'idle'; return; }
        }
        var rFt = Math.round((G.map.gz(rq.at[0], rq.at[1]) - G.map.gz(rq.foot[0], rq.foot[1])) / G.map.def.step) * 2.5;
        // THE KNOT (RULED 2026-11-16, Griz: "half the movement cost for characters climbing the self-knotting rope as our invention"): the Rope of Climbing knots itself as it is set on a face no taller than its
        // knotted length (the SRD's 50 ft), and a climb on a knotted rope costs half -- a foot of movement a foot climbed, not two (Battle.ropeFt). Ours; invented.json rope-knot-1116
        var knR = !!(rcR && rFt <= (rcR.knotFt || 50));
        if (ownR) u.ownRope--; else rs0.n--; this.ropes.push(rcR ? { at: rq.at.slice(), foot: rq.foot.slice(), hp: rcR.hp, ac: rcR.ac, item: rid, by: u.id, knot: knR } : { at: rq.at.slice(), foot: rq.foot.slice(), hp: 2, by: u.id }); D.sfx('confirm');
        if (rcR) this.card(['{y}' + nameOf(u) + '{/} speaks the word' + (rq.top ? ' and the rope fastens itself at the lip and lets itself down' : ': the far end of the silk climbs the face by itself and fastens at the lip') + ': ' + rFt + ' ft of it down the face' + (knR ? ', and it knots itself as it hangs' : '') + '.  {g}(the Rope of Climbing: no throw; AC 20, 20 hit points; climbed with no check' + (knR ? '; knotted, a climb on it costs half' : '') + '){/}'], 300);
        else this.card(['{y}' + nameOf(u) + '{/} ' + (rq.top ? 'ties the rope off and lets it down' : 'has the rope up') + ': ' + rFt + ' ft of it down the face.  {g}(climbed with no check; a climber may stop on it){/}'], 280);
        u.anim = 'idle'; yield 16; return;
      }
      case 'takerope': { // the rope's grapple taken up (10-04 night, Griz: "if one clicks on a square where a grapple is they should be able to take it"): from the ring, or a click on its square from beside it
        var rT = c.x != null ? Battle.ropeAt(this, c.x, c.y) : Battle.ropeNear(this, u); if (!rT) return;
        var tkT = Battle.canTakeRope(this, u, rT); if (!tkT.ok) { this.card(['{o}' + nameOf(u) + ' cannot take the rope up: ' + tkT.why + '.{/}'], 160); return; }
        if (!byAI(u) && c.x != null && (c.ask || !(u.x === rT.at[0] && u.y === rT.at[1]))) { // (c.ask: the self-click on the grapple's square -- Griz, 10-04 night: "standing on it makes me select character?") // (the click from beside it: take it, or only step onto its square)
          var rmT = G.reach(u, T.move), stepT = !(u.x === rT.at[0] && u.y === rT.at[1]) && !!(rmT[rT.at[0] + ',' + rT.at[1]] || {}).stand;
          var ansT = yield { prompt: { who: u, ring: true, title: u.name + ': THE ROPE', lines: ['Take the rope and its grapple up and into the pack (the action)' + (stepT ? ', or just step onto its square.' : '.')].concat(c.ask ? Battle.SELF_NO : []), opts: [{ label: 'TAKE IT UP', value: 'take', icon: 'rope', note: 'The rope and its grapple up and into the pack: your action.' }].concat(stepT ? [{ label: 'STEP THERE', value: 'step', icon: 'move', note: 'Only step onto its square; the rope stays where it lies.' }] : []).concat(c.ask ? [{ label: 'THE RING', value: 'ring', icon: 'actions', note: 'Your own ring instead: what else you might do.' }] : []).concat([{ label: 'NOT NOW', value: false, icon: 'back', note: c.ask ? 'Leave it: the next click on yourself this turn opens your ring.' : 'Leave it where it lies.' }]) } }; // (ring: THE POPUP RULE -- js/ui.js promptRing, 11-18)
          if (ansT === 'step') { var pT = G.path(rmT, rT.at[0], rT.at[1]); if (pT) yield* this.moveAlong(u, pT, { spend: true }); return; }
          if (c.ask && ansT !== 'take') { Battle.selfNo(this, u, ansT); return; }
          if (ansT !== 'take') return;
        }
        T.action = 0; u.facing = D.spr.facingFor(rT.at[0] - u.x, rT.at[1] - u.y); u.anim = D.spr.anim(u.sheet, 'interact') ? 'interact' : 'attack'; u.animT = this.t; yield 10;
        rT.cut = true; var iT = this.ropes.indexOf(rT); if (iT >= 0) this.ropes.splice(iT, 1);
        var idT = rT.item && Battle.ropeItem(rT.item) ? rT.item : 'rope'; // (the Rope of Climbing comes back as itself, 11-15)
        var rsT = (this.inv || []).filter(function (x) { return x.id === idT; })[0]; if (rsT) rsT.n = (rsT.n || 0) + 1; else (this.inv = this.inv || []).push({ id: idT, n: 1 });
        D.sfx('confirm'); this.card([idT !== 'rope' ? '{y}' + nameOf(u) + '{/} tells the rope to unfasten: it coils itself and goes back into the pack.' : '{y}' + nameOf(u) + '{/} hauls the rope up and coils it, grapple and all, back into the pack.'], 240);
        u.anim = 'idle'; yield 16; return;
      }
      case 'stand': { // up off the floor by a click on your own square (10-04 night, Griz: "if prone with move left and click on tile your end stand"): half the speed, from the move (rules.js RU.rise)
        if (!u.conds.prone || !RU.rise(this, u)) return;
        u.anim = 'idle'; yield 8; return;
      }
      case 'passage': { // through the vault door and up the stair inside, out onto the roof -- and back down (10-04 night, Griz: "Front doors possible?"): Battle.passageAt; the rest of the turn's move, half the speed at least
        var ps = Battle.passageAt(this, u.x, u.y); if (!ps) return;
        var halfP = Math.floor(u.speed / 2), occP = G.occupant(ps.dest[0], ps.dest[1]);
        if (T.move < halfP || occP || u.conds.restrained || (u.size || 1) > 1 || (u.hang && G.hanging(u))) { this.card(['{o}' + nameOf(u) + ' cannot go through ' + ps.name + ': ' + (occP ? 'someone stands at the other end' : T.move < halfP ? 'it takes half the speed at least (' + halfP + ' ft)' : 'not like this') + '.{/}'], 180); return; }
        if (!byAI(u) && c.ask) { var ansP = yield { prompt: { who: u, title: u.name + ': ' + (ps.inward ? 'GO IN?' : 'COME OUT?'), lines: ['Through ' + ps.name + (ps.inward ? ' and up the stair inside, out onto the roof' : ' and down the stair, out onto the street') + ': the rest of this turn\'s movement (' + T.move + ' ft).'], opts: [{ label: ps.inward ? 'GO IN' : 'COME OUT', value: true }, { label: 'NOT NOW', value: false }] } }; if (!ansP) return; }
        u.facing = D.spr.facingFor(ps.dest[0] - u.x, ps.dest[1] - u.y); u.anim = 'walk'; yield 10;
        T.moved = (T.moved || 0) + T.move; T.move = 0;
        delete u.hang; u.x = ps.dest[0]; u.y = ps.dest[1]; u.tween = null; u.anim = 'idle';
        this.card(['{y}' + nameOf(u) + '{/} goes through ' + ps.name + (ps.inward ? ' and up the stair inside: out onto the roof.' : ' and down the stair inside: out onto the street.')], 240);
        this.keepInView(u); yield 12;
        if (u.hp > 0 && !u.dead) { this.lostCover(u); if (RU.canAct(u)) this.findsHidden(u); }
        return;
      }
      case 'barreltorch': { // a lit torch out of the barrel behind the houses (10-05 night, Griz: "barrel yes"; lit and free, "no, that's good"): the turn's free object, a hand for it, never the last
        if (!this.torchBarrel || !Battle.besideBarrel(this, u) || u.torch || T.freeObj || !D.light.handForLight(u) || (u.hang && G.hanging(u))) return;
        T.freeObj = true; u.facing = D.spr.facingFor(this.torchBarrel[0] - u.x, this.torchBarrel[1] - u.y); u.anim = D.spr.anim(u.sheet, 'interact') ? 'interact' : 'attack'; u.animT = this.t; yield 8;
        u.torch = { lit: true }; D.light.regrip(u); D.sfx('fire');
        this.card(['{y}' + nameOf(u) + '{/} takes a torch from the barrel and strikes it alight.  {g}(there is always another){/}'], 220);
        u.anim = 'idle'; yield 12; return;
      }
      case 'bucketrope': { // a Rope & Grapple out of Fountain Street's bucket (10-04 night, Griz): free, one a turn, never the last
        if (!this.ropeBucket || !Battle.besideBucket(this, u) || T.tookRope || u.guest) return;
        T.tookRope = true; u.facing = D.spr.facingFor(this.ropeBucket[0] - u.x, this.ropeBucket[1] - u.y); u.anim = D.spr.anim(u.sheet, 'interact') ? 'interact' : 'attack'; u.animT = this.t; yield 8;
        var rsB = (this.inv || []).filter(function (x) { return x.id === 'rope'; })[0]; if (u.ownRope != null) u.ownRope++; else if (rsB) rsB.n = (rsB.n || 0) + 1; else (this.inv = this.inv || []).push({ id: 'rope', n: 1 }); // (a lent ally's own: never the party's pack, 10-05)
        D.sfx('confirm'); this.card(['{y}' + nameOf(u) + '{/} takes a Rope & Grapple out of the bucket.  {g}(there is always another){/}'], 220);
        u.anim = 'idle'; yield 12; return;
      }
      case 'cutrope': { // a blow at a rope a foe hangs on, from its top (10-04 night, Griz: "unless someone is on it - in which case I think they'll attack it if that's not an ally"): Battle.cutRope, the AI's own
        var rC = Battle.ropeAt(this, c.x, c.y); if (!rC) return;
        var ctC = Battle.canCutRope(this, u, rC); if (!ctC || !ctC.ok) { if (ctC) this.card(['{o}' + nameOf(u) + ' cannot strike the rope: ' + ctC.why + '.{/}'], 160); return; }
        if (u.conds.hidden) { delete u.conds.hidden; delete u.hidTotal; } // (a blow struck from hiding gives it away, as any attack does)
        yield* this.cutRope(u, rC, u.weapon);
        return;
      }
      case 'ropeclimb': { // part way along a rope, and hang there (10-04, Griz: "a roped face is gonna be a movement stopping point"; ui.js: a rope's far end, past the move -- or, with c.z, a
        // rung the mouse picked (10-04 night, Griz: "I can't currently target half-way up the rope with a highlighted wall and choose that as my intentional move" -- "better than
        // half-way stop plz, these are 45 ft ropes i think"; ui.js ropeRung): to exactly that height, up or down, from an end or from where it hangs, and the ground if a hanger picked it
        var rr0 = (this.ropes || []).filter(function (r) { return !r.cut && ((r.at[0] === c.x && r.at[1] === c.y) || (r.foot[0] === c.x && r.foot[1] === c.y)); })[0];
        if (!rr0 || (u.size || 1) > 1) return;
        var hangR = !!(u.hang && G.hanging(u) && u.hang.rope === rr0), stZr = G.map.def.step;
        var near = hangR ? rr0.foot : rr0.at[0] === c.x && rr0.at[1] === c.y ? rr0.foot : rr0.at, rmR = G.reach(u, T.move), here = hangR || (u.x === near[0] && u.y === near[1]), pre = here ? [] : G.path(rmR, near[0], near[1]);
        if (!pre || (!here && !(rmR[near[0] + ',' + near[1]] || {}).stand)) return;
        var left = T.move - (here ? 0 : rmR[near[0] + ',' + near[1]].cost), zFrom = hangR ? u.hang.z : G.map.gz(near[0], near[1]);
        if (c.z != null) { // a rung picked: no question, the pick was the intent
          var zTo = Battle.ropeMark(rr0, c.z), stepsR = Math.round(Math.abs(zTo - zFrom) / stZr); // (on a 5 ft mark above the foot, or an end -- a height off the marks is taken to the nearest: 10-05)
          if (stepsR < 1 || left < stepsR * 5) return; // (5 ft of movement a step along the rope: 10 a 5 ft mark)
          if (hangR && zTo < zFrom) { // down the rope from where it hangs, to a lower rung or to its foot (the rope's found-not-built of 10-04: a hanger could go up or step off, never down part way)
            var capD = Battle.ropeCap(this, u, rr0, zFrom, false); // (5 ft over the next one down it: Battle.ropeCap, 10-14)
            if (capD != null && zTo < capD) { zTo = capD; stepsR = Math.round(Math.abs(zTo - zFrom) / stZr); if (stepsR < 1) { this.card(['{o}' + nameOf(u) + ' cannot let down: the next one on the rope is 5 ft below.{/}'], 200); return; } }
            var ground = zTo <= G.map.gz(u.x, u.y) + 0.5, underR = ground ? G.occupant(u.x, u.y, u, { z: G.map.gz(u.x, u.y), h: G.bodyH(u) }) : null;
            if (underR) { this.card(['{o}' + nameOf(u) + ' cannot come down: ' + nameOf(underR) + ' stands at the foot of the rope.{/}'], 200); return; } // (one standing at the foot holds it; the hanger hangs on -- 10-05)
            u.tween = { fx: u.x, fy: u.y, fz: zFrom, t: 0, dur: this.pace(STEP_FRAMES + 2 * stepsR, true), mode: 'ropedown' };
            if (ground) delete u.hang; else u.hang.z = zTo;
            T.move -= stepsR * 5; T.moved = (T.moved || 0) + stepsR * 5;
            this.card(['{y}' + nameOf(u) + '{/} lets down ' + stepsR * 2.5 + ' ft of the rope and ' + (ground ? 'stands at its foot.' : 'hangs there, ' + Math.round((zTo - G.map.gz(u.x, u.y)) / stZr) * 2.5 + ' ft up.')], 260);
            this.keepInView(u); yield STEP_FRAMES + 2 * stepsR; u.anim = 'idle';
            if (ground && u.hp > 0 && !u.dead) { this.lostCover(u); if (RU.canAct(u)) this.findsHidden(u); }
            return;
          }
          var endR = zTo > zFrom ? rr0.at : rr0.foot;
          yield* this.moveAlong(u, pre.concat([[endR[0], endR[1]]]), { spend: true, stopZ: zTo });
          return;
        }
        var allFt = Math.round(Math.abs(G.map.gz(c.x, c.y) - zFrom) / stZr) * 2.5, gotFt = Battle.ropeSteps(rr0, zFrom, G.map.gz(c.x, c.y) > zFrom, left) * 2.5; // (to the farthest 5 ft mark the move pays, 10 ft of movement a mark: 10-05)
        if (gotFt <= 0) return;
        var ansR = yield { prompt: { who: u, title: u.name + ': CLIMB THE ROPE?', lines: ['The rope is ' + allFt + ' ft from here; the move left takes ' + nameOf(u) + ' ' + gotFt + ' ft along it, to hang there.', '(Or point at the face itself: the rung the mouse is on is where the climb stops.)'], opts: [{ label: 'CLIMB', value: true }, { label: 'NOT NOW', value: false }] } };
        if (!ansR) return;
        yield* this.moveAlong(u, pre.concat([[c.x, c.y]]), { spend: true, partial: true });
        return;
      }
      case 'attack': {
        if (!c.target || c.target.dead || (c.target.hp <= 0 && !c.target.regenDown)) return; // (no target: nothing is spent -- a stray command burned Katarina's action 09-29. A troll down at 0 and knitting is a target: blows change nothing but fire or acid, and a player may spend one there -- 10-13, Griz: "should have been able to burn unspendable attack on non-fire/non-acid down troll")
        if (RU.charmedBy(u, c.target)) { this.card(['{o}' + u.name + ' is charmed: no raising a hand to ' + (c.target.side === 'foe' ? Battle.nm(c.target) : c.target.name) + '.{/}'], 200); return; }
        if (u.conds.disarmed) { this.card(['{o}' + u.name + ' has dropped the weapon: no swing with it this turn (it is back in hand next turn, a free pickup).{/}'], 200); return; } // (11-03, his "if it's a free pickup we can leave it as is": Command's DROP and Heat Metal mark it till this turn's end, the weapon never leaves the sheet)
        // (eyes averted from the gazer it swings at: blind, at disadvantage, or a look -- the save at once, SRD 5.1; the hand is asked, the AI swings blind. 10-15, §2.20)
        var avA = u.conds.averted, gzA = !byAI(u) && avA && c.target.gaze && avA.from.indexOf(c.target.id) >= 0;
        if (gzA) {
          var lkA = yield { prompt: { who: u, title: u.name + ': LOOK AT IT?', lines: ['Your eyes are averted from ' + Battle.nm(c.target) + ': you cannot see it, and a blow at it is at disadvantage.', 'LOOK AT IT: the gaze save now, ' + (c.target.gaze.ab || 'con').toUpperCase() + ' DC ' + c.target.gaze.dc + ' -- then the blow as one who sees it.'], opts: [{ label: 'SWING BLIND', value: 'blind' }, { label: 'LOOK AT IT', value: 'look' }, { label: 'NOT THAT', value: 0 }] } };
          if (!lkA) return;
          if (lkA === 'look') { D.magic.lookAt(this, u, c.target); if (u.dead || u.hp <= 0 || !RU.canAct(u) || u.conds.petrified) return; }
        }
        // (the quiver empty: checked before the Attack is opened, so the shot that cannot be made costs nothing -- it took Vivian's action in the Grick Den, 10-13)
        if (u.weapon.ammo && !this.ammoLeft(u)) { yield* this.emptyQuiver(u); return; }
        if (u.weapon.ammo && this.ammoLeft(u) === 1 && !byAI(u) && !(yield* this.lastShot(u, c.target))) return; // (the last arrow asked first, as the last handaxe's throw is: Battle.lastShot)
        if (!Battle.openAttack(u)) return; // (the action's attacks -- Slow's one -- else Haste's one: js/grimoire.js)
        T.attacksLeft--;
        if (u.weapon.ammo) this.spendAmmo(u);
        var debutT = u.subclass === 'Cutthroat' && !c.target.tendril && !c.target.acted && G.hostile(u, c.target) ? c.target : null; // (Stab Debut: one that has not had its first turn)
        if (c.target.tendril) yield* this.strikeTendril(u, c.target, u.weapon); // (the roper's tendril on a friend, or on you: tendrilOn, 10-02)
        else yield* this.attack(u, c.target, u.weapon);
        if (debutT && !T.debutDone) yield* this.stabDebut(u, debutT);
        if (u.conds.hidden) delete u.conds.hidden;
        // THE OFF HAND AFTER EXTRA ATTACK (11-24, the desk's B9, RULED by his "leans otherwise approved"; his Festival bout of 11-23 at 5th: two clicks were the Attack's two
        // swings, the turn ended with the bonus action unspent -- at 4th the second click had been the off hand): the Attack's last swing taken with the off hand's open, said
        if (!byAI(u) && !T.attacksLeft && (u.attacks || 1) > 1 && !u.dead && u.hp > 0) { var ohN = this.commands(u).filter(function (x) { return x.id === 'offhand'; })[0]; if (ohN && ohN.ok) this.card(['{g}' + ohN.label + ': the bonus action is still open -- a click on a foe in reach swings it.{/}'], 240); }
        return;
      }
      case 'whichheld': { // (WHICH ONE? -- two of ours in one holder's claws, the click on neither figure: js/ui.js heldIn, 11-24; nothing spent on NOT NOW)
        var amH = this.units.filter(function (w) { return c.among.indexOf(w.id) >= 0 && !w.dead && !w.left; });
        var pickH = amH.length === 1 ? amH[0].id : yield { prompt: { who: u, ring: true, title: u.name + ': WHICH ONE?', lines: ['Two of yours in its claws: which one takes it?'], opts: amH.map(function (h) { return { label: h.name.toUpperCase() + (h.hp <= 0 ? ' (DOWN)' : ' (' + h.hp + '/' + h.maxhp + ' HP)'), value: h.id, fig: h.sheet, note: h.name + (h.hp <= 0 ? ' is down' : ', ' + h.hp + ' of ' + h.maxhp + ' hit points') }; }).concat([{ label: 'NOT NOW', value: 0, no: true }]) } };
        var tH = pickH && this.units.filter(function (w) { return w.id === pickH; })[0];
        if (tH) yield* this.exec(u, Object.assign({}, c.cmd, { target: tH }));
        return;
      }
      case 'cast': {
        if (D.magic.data(c.id) && D.magic.data(c.id).kind !== 'buff') this.noteHeard(u); // (a spell at someone gives the square away too: 10-01c)
        yield* D.magic.cast(this, u, c.id, c.slot, c.target);
        if (u.conds.hidden && D.magic.data(c.id).kind !== 'buff') delete u.conds.hidden;
        if (this.units.some(function (w) { return w.ready && w.reaction > 0; })) yield* this.readyHook(u); // (a spell that brings a foe into sight -- a darkness ended, the invisible lit -- or moves one: the readied strikes, 10-02)
        if (!(c.id === 'dancinglights' && u.conc && u.conc.id === 'dancinglights' && u.turn.bonusSpell === false)) this.endInvis(u, 'the spell'); // (Invisibility, Mislead: a spell cast ends it)
        return;
      }
      case 'item': {
        // (a click on the hero's own square with an item aimed: asked first, nothing spent on NOT NOW -- 10-05 night, his play: the pie refused on Aurdin, down, then a click on Lymen's own
        // square ate it and his action; ui.js actAt sends askSelf)
        // a light that wants the weapon's hand (10-15, the menus lane §2.4, Griz: "Remove put-it-away from the menu ring. If they have the action and the bonus to light the torch
        // and click on it, pop-up confirmation PUT AWAY WEAPON?"): asked first; yes puts the weapon away with the turn's free hand on an object (SRD 5.1: sheathing a sword is
        // one), then the light takes the action as ever; NOT NOW spends nothing. itemList marks it (`putAway`) only when that free hand is unspent and putting away frees one
        if (c.putAway && !byAI(u)) {
          var itP = window.DS.DATA.items[c.id], wpP = u.offhand && u.offhand.name; // (the off hand's weapon: the light's hand since 10-15)
          var okP = yield { prompt: { who: u, title: 'PUT AWAY WEAPON?', lines: [nameOf(u) + ' has no free hand for the ' + (itP ? itP.name.toLowerCase() : 'light') + '.', 'The ' + (wpP || 'weapon').toLowerCase() + ' goes away (the free hand on an object), then it is lit (' + (c.cost === 'B' ? 'the bonus action' : 'the action') + ').'], opts: [{ label: 'PUT AWAY THE ' + String(wpP || 'weapon').toUpperCase(), value: true }, { label: 'NOT NOW', value: false }] } };
          if (okP !== true) return;
          this.putAwayOff(u);
          if (!u.offhandSheathed || !D.light.canLight(this, u, c.id).ok) return;
        }
        if (c.askSelf && !byAI(u)) { var itS = window.DS.DATA.items[c.id], okS = yield { prompt: { who: u, title: u.name + ': ' + (itS ? itS.name.toUpperCase() : 'THE ITEM') + '?', lines: ['On ' + u.name + '?'], opts: [{ label: 'USE IT ON ' + u.name.toUpperCase(), value: true }, { label: 'NOT NOW', value: 0 }] } }; if (!okS) return; }
        yield* this.useItem(u, c.id, c.target, c); return;
      } // (c: the oil flask's square, c.x/c.y, when it is thrown at the ground -- js/oil.js)
      case 'breakfree': { yield* D.magic.breakFree(this, u); return; }
      case 'droptorch': T.freeObj = true; D.light.dropTorch(this, u); return;
      case 'skipattack': { // (the attacks left this turn let go: SKIP ATTACK on the ring)
        if (!T.attacksLeft) return;
        T.attacksLeft = 0; D.sfx('cancel'); this.card(['{y}' + u.name + '{/} lets the attack left go.'], 160); return;
      }
      case 'putaway': { // (PUT AWAY, 10-05: the weapon kept on u.sheathed, an unarmed strike in its place -- the save's equip untouched; off the ring since 10-15, EQUIP's and the torch's ask)
        this.putAway(u); return;
      }
      case 'twinstrike': { // TWIN STRIKE (11-03 night, his design of Symmetric Fighting; his answers "1 - one strike roll at +2, damage individual swings combined", "2&3 - yes"): one
        // attack roll with the main weapon at +2; a hit lands each weapon's own damage -- the second through Battle.twinOff, its own type and magic, STR on both; the Attack's
        // swing and the bonus action spent together, once a turn (the Attack's other swings, Extra Attack's, are one weapon each) -- or, with three attacks, two swings (11-12: Battle.twinPay)
        var tgW = c.target, payW = Battle.twinPay(u);
        if (!tgW || tgW.dead || (tgW.hp <= 0 && !tgW.regenDown) || !payW) return;
        if (RU.charmedBy(u, tgW)) { this.card(['{o}' + u.name + ' is charmed: no raising a hand to ' + (tgW.side === 'foe' ? Battle.nm(tgW) : tgW.name) + '.{/}'], 200); return; }
        if (!Battle.openAttack(u, true)) return;
        if (payW === 'swings') { T.attacksLeft -= 2; T.twinSwing = T.atkN; } // (two of this Attack action's swings, one such strike an action: Action Surge's is another)
        else { T.attacksLeft--; T.bonus = 0; T.offhandDone = true; T.twinDone = true; }
        var RW = window.DS.R, offW = RW.item((u.offhand && u.offhand.id) || u.src.equip.offhand), oxW = RW.damageExpr(u.src, offW), hitW = null, critW = false;
        var mainW = Object.assign({}, u.weapon, { atk: (u.weapon.atk || 0) + 2, twin: true, twinPay: payW }); // (offW: the weapon in the off hand now -- Pyro's flip puts the plain mace there, 11-12)
        this.atkCard = null; // (the strike's own card, set in attack -- the second weapon's line goes on it)
        yield* this.attack(u, tgW, mainW, { onHit: function (w, cr) { hitW = w; critW = !!cr; } });
        if (hitW && !tgW.dead && (tgW.hp > 0 || tgW.regenDown)) yield* this.twinOff(u, tgW, offW, oxW, critW);
        if (u.conds.hidden) delete u.conds.hidden;
        return;
      }
      case 'offhand': { // (two-weapon fighting's swing, the bonus action -- RULED 10-15; Pyro's script never sends it)
        var bhX = Battle.bonusHand(u), twX = bhX ? window.DS.R.twoWeapon(u.src) : null, tgX = c.target; // (the OTHER hand's, 11-21: Battle.bonusHand)
        if (!twX || !twX.ok || !tgX || tgX.dead || (tgX.hp <= 0 && !tgX.regenDown) || !T.attackAction || !(T.bonus > 0) || T.offhandDone) return;
        if (RU.charmedBy(u, tgX)) { this.card(['{o}' + u.name + ' is charmed: no raising a hand to ' + (tgX.side === 'foe' ? Battle.nm(tgX) : tgX.name) + '.{/}'], 200); return; }
        var hX = bhX.hand, wpX = bhX.w, odX = window.DS.R.offhandDamage(u.src, window.DS.R.item(bhX.id)), atkX = Object.assign({}, wpX, { dice: odX.dice, mod: odX.mod, offhandSwing: true });
        var thX = G.dist(u, tgX) > G.reachOf(u) ? Battle.handThrow(bhX.id) : null;
        if (G.dist(u, tgX) > G.reachOf(u) && !thX) return;
        // (thrown: a hand's throw, no count -- before 11-11 it was `count: 1` under the weapon's name, and Drill's off-hand dagger spent his carried ALT dagger of the same name)
        if (thX) atkX = Object.assign(atkX, { ranged: true, range: thX.range, thrown: true, hand: hX, count: null, id: bhX.id, name: wpX.name });
        var srcX = thX ? Battle.throwSrc(this, u, hX) : null;
        if (srcX && !byAI(u)) { var wX = this.throwWarn(u, srcX); if (wX.length) { var aX = yield { prompt: { who: u, title: u.name + ': THROW THE ' + wpX.name.toUpperCase() + '?', lines: ['The bonus action: the ' + (hX === 'main' ? 'main' : 'off') + ' hand\'s ' + wpX.name.toLowerCase() + ' at ' + Battle.theWord(tgX) + ', ' + G.range(u, tgX) + ' ft.'].concat(wX), opts: [{ label: 'THROW', value: true }, { label: 'NOT NOW', value: false }] } }; if (!aX) return; } } // (the warnings, 11-11)
        T.bonus = 0; T.offhandDone = true;
        if (hX === 'main') this.card(['{g}(two-weapon fighting: the Attack action threw from the off hand, so the bonus attack is the ' + wpX.name.toLowerCase() + ' in the main hand){/}'], 160);
        yield* this.attack(u, tgX, atkX);
        if (thX) this.throwAfter(u, srcX || { from: hX, atk: atkX, name: wpX.name });
        if (u.conds.hidden) delete u.conds.hidden;
        return;
      }
      case 'drawoffhand': { // (the off hand's weapon taken up again: the off hand empty -- no light, no shield; 10-15)
        if (!u.offhand || !u.offhandSheathed || T.freeObj || !D.light.handForLight(u)) return;
        T.freeObj = true; u.offhandSheathed = false;
        D.sfx('confirm'); this.card(['{y}' + u.name + '{/} draws the ' + u.offhand.name + ' in the off hand.'], 180); return;
      }
      case 'drawweapon': { // (DRAW: back in hand -- a hand for it)
        if (!u.sheathed || T.freeObj || D.light.handsFree(u) <= 0) return;
        T.freeObj = true; u.weapon = u.sheathed; delete u.sheathed; D.light.regrip(u);
        D.sfx('confirm'); this.card(['{y}' + u.name + '{/} draws the ' + u.weapon.name + '.'], 180); return;
      }
      case 'dousetorch': T.freeObj = true; D.light.douseTorch(this, u); return;
      case 'pickup': if (this.pickUpThrown(u)) yield 10; return; // (a thrown weapon off the square stood on, 11-21)
      case 'pickuptorch': { // from the ring at its feet; or, as the rope's grapple, a click on its square from beside it -- take it up, or only step there, asked -- and the self-click on it asked (10-05, Griz: "torch pick up works like grapple hook")
        var lxP = c.x != null ? c.x : u.x, lyP = c.y != null ? c.y : u.y, tP = D.light.torchAt(this, lxP, lyP); if (!tP) return;
        var tkP = D.light.canTake(this, u, tP); if (!tkP.ok) { this.card(['{o}' + nameOf(u) + ' cannot take the ' + D.light.word(tP) + ' up: ' + tkP.why + '.{/}'], 160); return; }
        if (!byAI(u) && c.x != null && (c.ask || !(u.x === lxP && u.y === lyP))) {
          var rmP = G.reach(u, T.move), stepP = !(u.x === lxP && u.y === lyP) && !G.occupant(lxP, lyP) && !!(rmP[lxP + ',' + lyP] || {}).stand;
          var ansP = yield { prompt: { who: u, ring: true, title: u.name + ': THE ' + D.light.tag(tP), lines: ['Take the ' + D.light.word(tP) + ' up (free: the hand on an object this turn)' + (stepP ? ', or just step onto its square.' : '.')].concat(c.ask ? Battle.SELF_NO : []), opts: [{ label: 'TAKE IT UP', value: 'take', icon: D.light.tag(tP) === 'TORCH' ? 'torch' : 'lantern', note: 'The ' + D.light.word(tP) + ' up into your hand: free, the hand on an object this turn.' }].concat(stepP ? [{ label: 'STEP THERE', value: 'step', icon: 'move', note: 'Only step onto its square; the ' + D.light.word(tP) + ' stays where it lies.' }] : []).concat(c.ask ? [{ label: 'THE RING', value: 'ring', icon: 'actions', note: 'Your own ring instead: what else you might do.' }] : []).concat([{ label: 'NOT NOW', value: false, icon: 'back', note: c.ask ? 'Leave it: the next click on yourself this turn opens your ring.' : 'Leave it where it lies.' }]) } }; // (ring: THE POPUP RULE -- js/ui.js promptRing, 11-18)
          if (ansP === 'step') { var pP = G.path(rmP, lxP, lyP); if (pP) yield* this.moveAlong(u, pP, { spend: true }); return; }
          if (c.ask && ansP !== 'take') { Battle.selfNo(this, u, ansP); return; }
          if (ansP !== 'take') return;
        }
        T.freeObj = true; D.light.pickUp(this, u, lxP, lyP); return;
      }
      case 'land': { if (!G.aloft(u)) return; var ftL = G.feetUp(u.fz - G.groundAt(u, u.x, u.y)); if (T.move < ftL) return; T.move -= ftL; yield* this.flyLeave(u, G.groundAt(u, u.x, u.y)); if (u.dead || u.hp <= 0 || !G.aloft(u)) { this.cache = null; return; } yield* this.flyTo(u, G.groundAt(u, u.x, u.y), true); this.cache = null; return; } // (a flier straight down: flight at a height, 10-08)
      case 'throwtorch': { yield* D.light.throwTorch(this, u, c.x, c.y); return; }
      case 'hooddown': T.freeObj = true; yield* D.light.hood(this, u, true); return;
      case 'hoodup': T.freeObj = true; yield* D.light.hood(this, u, false); return;
      case 'dashmove': {
        var flyD = c.fz != null && G.winged(u); // (at a layer: the flight's own reach, and the flight there -- flight at a height, 10-08)
        var dsh = Battle.dashes(u), dfD = Battle.dashFeet(u), rmF = flyD ? G.flyReach(u, c.fz, T.move + dfD * dsh.length) : G.reach(u, T.move + dfD * dsh.length), far = rmF[c.x + ',' + c.y], opts = [];
        if (!far || u.conds.restrained || u.conds.dancing) return;
        var fLsD = flyD ? [] : this.fallLines(u, G.path(rmF, c.x, c.y) || []); // (a drop or a tall climb on the way: said in the dash's own question -- NOT THAT FAR declines both)
        var bName = (u.cls === 'rogue' && u.lvl >= 2) || u.cunning ? 'CUNNING DASH' : 'RETREAT DASH', bWhy = bName === 'CUNNING DASH' ? 'Cunning Action' : 'Expeditious Retreat';
        if (far.cost > T.move + dfD) { if (dsh.length > 1) opts.push({ label: 'DASH + ' + bName + ' (action and bonus)', value: 'ab' }); } // (it takes both: 10-04, Griz -- the rogue and the 30 ft face)
        else {
          if (dsh.indexOf('b') >= 0) opts.push({ label: bName + ' (bonus)', value: 'b' }); // (Cunning Action; Expeditious Retreat)
          if (dsh.indexOf('a') >= 0) opts.push({ label: 'DASH (your action)', value: 'a' });
        }
        if (!opts.length) { this.card(['{g}No dash left this turn.{/}']); return; }
        opts.push({ label: 'NOT THAT FAR', value: 0 });
        var how = yield { prompt: { who: u, title: u.name + ': DASH THERE?', lines: ['That square is ' + far.cost + ' ft away; ' + T.move + ' ft of move is left.'].concat(fLsD), opts: opts } };
        if (!how) return;
        if (how.indexOf('b') >= 0) T.bonus = 0; if (how.indexOf('a') >= 0) T.action = 0;
        T.move += dfD * how.length;
        this.card(['{y}' + u.name + '{/}' + (how === 'ab' ? ' dashes twice (Dash and ' + bWhy + ')' : (how === 'b' ? ' (' + bWhy + ')' : '') + ' dashes') + ': {c}+' + dfD * how.length + ' ft{/}.']);
        if (flyD) { yield* this.flyMove(u, c.x, c.y, c.fz); return; }
        var rm2 = G.reach(u, T.move), path2 = G.path(rm2, c.x, c.y);
        if (path2 && path2.length) yield* this.moveAlong(u, path2, { spend: true });
        return;
      }
      case 'leave': { yield* this.leave(u); return; }
      case 'ignite': T.bonus = 0; u.conds.ablaze = true; D.sfx('fire'); FX.sparkle(u, 'fire', 18); this.card(['{y}' + u.name + '{/} speaks the word: the ' + u.weapon.name + ' {o}bursts into flame{/} (+' + u.weapon.flame + ' fire on a hit).']); return;
      case 'douse': T.bonus = 0; delete u.conds.ablaze; this.card(['{y}' + u.name + '{/} speaks the word again: the blade goes dark.']); return;
      case 'dash': if (u.conds.restrained || u.conds.dancing || (D.features && D.features.heldLine && D.features.heldLine(u))) return; D.sfx('run'); Battle.payAction(T); var spD = Battle.dashFeet(u), dsh = u.carrying ? Math.floor(spD / 10) * 5 : spD; T.move += dsh; this.card(['{y}' + u.name + '{/} dashes: {c}+' + dsh + ' ft{/}' + (u.carrying ? ' (carrying: half)' : '') + '.']); return; // (SRD 5.1 Dash: "your speed, after applying any modifiers" -- Haste's double, Slow's half: 10-13; the rest of them, Battle.dashFeet: 11-10)
      case 'cdash': if (u.conds.restrained || u.conds.dancing || (D.features && D.features.heldLine && D.features.heldLine(u))) return; D.sfx('run'); T.bonus = 0; var cdF = Battle.dashFeet(u); T.move += cdF; this.card(['{y}' + u.name + '{/} (' + ((u.cls === 'rogue' && u.lvl >= 2) || u.cunning ? 'Cunning Action' : 'Expeditious Retreat') + ') dashes: {c}+' + cdF + ' ft{/}.']); return;
      case 'disengage': D.sfx('run'); Battle.payAction(T); T.disengaged = true; this.card(['{y}' + u.name + '{/} disengages: leaving reach provokes nothing this turn.']); return;
      case 'cdisengage': D.sfx('run'); T.bonus = 0; T.disengaged = true; this.card(['{y}' + u.name + '{/} (Cunning Action) disengages.']); return;
      case 'sacred': {
        if (!RU.devoted(u)) return; // (Devotion's alone: the Green Return's paladin has none -- 10-30)
        D.sfx('buff');
        T.action = 0; u.feats.channel = 0;
        var sb = Math.max(1, D.mod(u.abil.cha));
        u.conds.sacred = { atk: sb, rounds: 10 };
        FX.ring(u, 'gold', 40); FX.sparkle(u, 'gold', 16);
        var sacredLines = ['{y}' + u.name + '{/}: SACRED WEAPON. The blade takes Kalindel\'s light: +' + sb + ' to hit with it for a minute (Channel Divinity).'];
        // its glow is bright light (SRD: 20 ft): under the roost the one law broken, as the Light cantrip (RULED 09-28: "paladin
        // weapon glows and such should probably roost too"); the fight ends 'roost' and the 8-bit game's RoostFail runs
        if (this.fight && this.fight.roost && !this.roostBroken) { this.roostBroken = 'sacred'; sacredLines.push('{r}Bright light under a roosted ceiling.{/}'); D.sfx('encounter'); }
        this.card(sacredLines);
        return;
      }
      case 'dodge': D.sfx('bump'); T.action = 0; u.conds.dodge = true; if (D.spr.anim(u.sheet, 'defend')) { u.anim = 'defend'; u.animT = this.t; } /* (a sheet's Defend row: the guard up -- Barley's ART-75, 10-20) */ this.card(['{y}' + u.name + '{/} dodges: attacks against at disadvantage till the next turn.']); return;
      case 'breath': { // (a breath on the ring, its action -- the grid's rules §2.20, 10-15: js/traits.js M.breathe)
        if (!u.breath || u.breathSpent || D.magic.breathHeld(u) || !T.action || T.attacksLeft || !c.target || c.target.x == null) return;
        yield* D.magic.breathe(this, u, c.target);
        return;
      }
      case 'lookat': { // (eyes averted, a look at the gazer: the save at once -- js/traits.js M.lookAt, 10-15)
        var avL = u.conds.averted, mL = c.target || (avL ? this.units.filter(function (m) { return m.gaze && G.standing(m) && avL.from.indexOf(m.id) >= 0; })[0] : null);
        if (mL) D.magic.lookAt(this, u, mL);
        return;
      }
      case 'throw': { // (a hand's throw of its thrown weapon, one attack of the Attack action -- the grid's rules §2.21, 10-15)
        // (11-11: `src` the pick -- main, off, alt, pack:<id> (Battle.throwSrcs); none named, the one remembered, else the first that can go; `ask`: the click on a foe out of
        // reach, asked first; the warnings and the ask one prompt, a player's only -- an AI's throw is the AI's own pick)
        var thSs2 = Battle.throwSrcs(this, u), thK = c.src || u.throwPick, ths = thSs2.filter(function (s) { return s.key === thK; })[0] || (!c.src ? thSs2.filter(function (s) { return s.ok; })[0] : null), tht = c.target;
        if (!ths || !tht || tht.dead || (tht.hp <= 0 && !tht.regenDown)) return;
        var thw = ths.atk;
        if (!ths.ok) { this.card(['{o}Throw the ' + ths.name.toLowerCase() + ': ' + ths.why + '.{/}'], 160); return; }
        if (RU.charmedBy(u, tht)) { this.card(['{o}' + u.name + ' is charmed: no raising a hand to ' + (tht.side === 'foe' ? Battle.nm(tht) : tht.name) + '.{/}'], 200); return; }
        if (G.range(u, tht) > thw.range[1] || !G.los(u, tht).clear) { this.card(['{o}Throw: a foe within ' + thw.range[1] + ' ft, in sight.{/}'], 160); return; }
        if (!(T.attacksLeft > 0 || T.action > 0 || T.hasteAction > 0)) return;
        if (!byAI(u)) {
          var thWarn = this.throwWarn(u, ths);
          if (thWarn.length || c.ask) {
            var thR = G.range(u, tht), thL = (c.ask ? ['At ' + Battle.theWord(tht) + ', ' + thR + ' ft' + (thR > thw.range[0] ? ' (past ' + thw.range[0] + ': at disadvantage)' : '') + ' -- one attack' + (ths.carried ? ', drawn with the free draw' : '') + '.'] : []).concat(thWarn);
            var thA = yield { prompt: { who: u, title: u.name + ': THROW THE ' + ths.name.toUpperCase().replace(/^THROWN /, '') + '?', lines: thL, opts: [{ label: 'THROW', value: true }, { label: 'NOT NOW', value: false }] } };
            if (!thA) return;
          }
        }
        if (!Battle.openAttack(u)) return;
        T.attacksLeft--;
        if (ths.carried) T.freeObj = true; // (the draw: the turn's one free object interaction)
        u.throwPick = ths.key; // (remembered for the fight: THROW beside ATTACK -- his "once a player digs into action to do a throw (each fight)")
        if (ths.from === 'off') T.offAttacked = true; else if (ths.from === 'main') T.mainAttacked = true; // (which hand the Attack action used: the bonus attack is the other's -- Battle.bonusHand, 11-21)
        yield* this.attack(u, tht, thw);
        this.throwAfter(u, ths);
        if (u.conds.hidden) delete u.conds.hidden;
        return;
      }
      case 'shove': { // (the SRD's Shove, a hero's -- 10-13: the push, over an edge a fall, or prone; ai.js shoveOff rolls it)
        var sw = c.target; if (!sw || sw.dead || sw.hp <= 0 || !G.hostile(u, sw)) return;
        if (Battle.sizeCat(sw) > Battle.sizeCat(u) + 1 || G.dist(u, sw) > G.reachOf(u)) { this.card(['{o}Shove: a foe in your reach, no more than one size larger.{/}'], 160); return; }
        var offW = Battle.knockSq(u, sw), how = c.how;
        if (!how) how = byAI(u) ? 'push' : yield { prompt: { who: u, ring: true, title: u.name + ': SHOVE ' + (sw.side === 'foe' ? Battle.nm(sw, true) : sw.name).toUpperCase() + '?', lines: ['One attack of your Attack action: your Athletics against its Athletics or Acrobatics.' + (offW ? ' Pushed, it goes over the edge: ' + offW.ft + ' ft down.' : '')], opts: [{ label: offW ? 'PUSH -- OVER THE EDGE' : 'PUSH 5 FT AWAY', value: 'push', icon: 'shove', note: offW ? 'Pushed off the edge: a fall of ' + offW.ft + ' ft.' : 'Pushed 5 ft straight away from you.' }, { label: 'KNOCK PRONE', value: 'prone', icon: 'grovel', note: 'Knocked prone: blows from beside it at advantage, and getting up costs it half its move.' }, { label: 'NOT NOW', value: 0, icon: 'back', note: 'No shove: the attack kept.' }] } }; // (ring: THE POPUP RULE -- js/ui.js promptRing, 11-18)
        if (!how) return;
        if (!Battle.openAttack(u, true)) { if (T.hasteAttack) this.card(['{o}The attack Haste gives is a weapon attack: no shove with it.{/}'], 160); return; } // (a shove is an attack of the Attack action, not Haste's: "one weapon attack only")
        T.attacksLeft--;
        yield* D.ai.shoveOff(this, u, sw, { how: how, paid: true });
        return;
      }
      case 'grapple': { // (a hero's grapple (SRD 5.1, srd/08-combat.md Grappling; RULED 10-15, Griz: "Grapple should go on the action menu with dodge and help and such, appearing conditionally (empty hand, adjacent enemy)"))
        var gw = c.target; if (!gw || gw.dead || gw.hp <= 0 || u.grappling) return;
        if (!Battle.grabbable(u, gw) || D.light.handsFree(u) <= 0) { this.card(['{o}Grapple: a foe beside you, no more than one size larger -- and a hand empty.{/}'], 160); return; }
        if (!Battle.openAttack(u, true)) { if (T.hasteAttack) this.card(['{o}The attack Haste gives is a weapon attack: no grapple with it.{/}'], 160); return; } // (the Attack action's, not Haste's: "one weapon attack only")
        T.attacksLeft--;
        if (yield* D.ai.grappleCheck(this, u, gw)) {
          gw.conds.grappled = { by: u.id }; u.grappling = gw.id; Battle.gripFor(u); // (the hand that holds it: a versatile weapon in one hand)
          if (Battle.dragHalves(u)) T.move = Math.floor(T.move / 2); // (the rest of the walk at half, to drag it)
          this.card(['{y}' + u.name + '{/} has ' + (gw.side === 'foe' ? Battle.nm(gw, true) : gw.name) + ': {o}GRAPPLED{/}  {g}(its speed 0; ' + (Battle.dragHalves(u) ? 'yours halved to drag it' : 'small enough to carry at your speed') + '; LET GO is free)' + (T.attacksLeft > 0 ? '  ' + T.attacksLeft + ' attack' + (T.attacksLeft > 1 ? 's' : '') + ' left' : '') + '{/}'], 260);
        }
        return;
      }
      case 'letgo': { var lg = Battle.heldBy(this, u); if (lg) this.letGo(u, lg, 'release'); return; }
      case 'endconc': { if (u.conc) D.magic.endConc(this, u); return; } // (free, 10-17)
      case 'pin': { // (Grappler (SRD 5.1, srd/05-feats.md; RULED 10-15, Griz: "1 - lets add grappler."))
        var pw = Battle.heldBy(this, u); if (!pw || !Battle.grappler(u) || !(T.action > 0) || T.attacksLeft || T.attackAction || (pw.conds.restrained && pw.conds.restrained.pin)) return; // (the turn's own action: Haste's has no pin in it)
        T.action = 0;
        if (yield* D.ai.grappleCheck(this, u, pw, 'PIN')) {
          pw.conds.restrained = { by: u.id, pin: true }; u.conds.restrained = { by: u.id, pin: true, self: true };
          this.card(['{y}' + u.name + '{/} pins ' + (pw.side === 'foe' ? Battle.nm(pw, true) : pw.name) + ': {o}both RESTRAINED{/}  {g}(till the grapple ends: LET GO, or it breaks free){/}'], 260);
        }
        return;
      }
      case 'help': {
        if (!c.target) return;
        D.sfx('buff');
        T.action = 0;
        if (!G.hostile(u, c.target)) { // (a friend: 10-01c)
          if (Battle.shakable(c.target)) { // (asleep, or entranced by a Hypnotic Pattern: the shake ends both -- the pattern's charm and stupor with it, as a hurt does: grimoire.js M.onHurt)
            var hyS = c.target.conds.hypnotized, slS = c.target.conds.asleep; delete c.target.conds.asleep;
            if (hyS) { delete c.target.conds.hypnotized; if (c.target.conds.incapacitated && c.target.conds.incapacitated.by === hyS.by) delete c.target.conds.incapacitated; if (c.target.conds.charmed && c.target.conds.charmed.by === hyS.by) delete c.target.conds.charmed; }
            FX.float(slS ? 'awake!' : 'shaken!', c.target, D.PAL.ramps.bone[2]); this.card(['{y}' + u.name + '{/} shakes ' + c.target.name + (slS ? ' awake' : ' out of the pattern') + (c.target.conds.prone ? ' (still down: getting up costs half the move)' : '') + '.']);
          }
          else { c.target.conds.helpedCheck = { by: u.id }; this.card(['{y}' + u.name + '{/} lends ' + c.target.name + ' a hand: advantage on the next check to get free.']); }
          FX.sparkle(c.target, 'bone', 8);
          return;
        }
        c.target.conds.helped = { by: u.id, side: u.side };
        this.card(['{y}' + u.name + '{/} helps: the next ally to swing at ' + Battle.theWord(c.target) + ' does it with advantage.']);
        FX.sparkle(c.target, 'bone', 8);
        return;
      }
      case 'detach': { // PULL IT OFF: a darkmantle off a friend (SRD 5.1: "a successful DC 13 Strength check as an action"; Athletics, as breakFree reads it)
        var rd = c.target, host = rd && rd.riding && rd.master; if (!host) return;
        var hr = Battle.attOf(host, rd), dc = (hr && hr.dc) || 13, en1 = u.conds.enlarged, ce1 = RU.checkEdges(u, 'str');
        if (dc <= 1) { T.action = 0; RU.spendHelp(u); D.sfx('run'); this.card(['{y}' + u.name + '{/} pulls ' + Battle.theWord(rd) + (host === u ? '' : ' off ' + host.name) + ' {n}OFF{/}  {g}(no check: SRD 5.1, an action){/}']); this.release(rd, host); this.dismount(rd, u); yield 30; return; } // (the stirge: "a creature, including the target, can use its action to detach the stirge")
        var adv1 = !!(en1 && !en1.down) || ce1.adv.length > 0, dis1 = !!(u.conds.poisoned || u.conds.frightened || (en1 && en1.down)) || ce1.dis.length > 0;
        var a1 = D.d(20), a2 = D.d(20), d20 = adv1 && !dis1 ? Math.max(a1, a2) : dis1 && !adv1 ? Math.min(a1, a2) : a1;
        var pb = D.mod(u.abil.str) + (u.cls === 'fighter' ? u.prof : 0) - RU.shaken(u), ptot = d20 + pb, blind0 = !!(host.conds.blinded && host.conds.blinded.held && host.conds.blinded.by === rd.id);
        T.action = 0; RU.spendHelp(u); D.sfx('run');
        this.card(['{y}' + u.name + '{/} gets hold of ' + Battle.theWord(rd) + (host === u ? '' : ' on ' + host.name) + ' and pulls: STR d20 ' + d20 + (adv1 !== dis1 ? (adv1 ? ' {n}(advantage){/}' : ' {o}(disadvantage){/}') : '') + ' ' + RU.sign(pb) + ' = ' + ptot + ' vs DC ' + dc + '  ' + (ptot >= dc ? '{n}OFF{/}' : '{g}it holds on{/}')]);
        if (ptot >= dc) { this.release(rd, host); if (blind0 && !host.conds.blinded) this.card(['{g}' + host.name + ' can see again.{/}'], 200); this.dismount(rd, u); } // (to the square nearest the puller and the one it rode)
        yield 30; return;
      }
      case 'pullout': { // PULL OUT: a friend out of the water elemental (SRD 5.1 Whelm: a DC 14 STR check as an action; Athletics, as breakFree and PULL IT OFF read it)
        var pw = c.target, pr = pw && pw.conds.restrained; if (!pr || !(pr.whelm || pr.engulf) || Battle.whelmed(u, this.units).indexOf(pw) < 0) return; // (or out of the gelatinous cube: js/engulf.js, 11-25)
        var ph = this.units.filter(function (x) { return x.id === pr.by; })[0], en2 = u.conds.enlarged, ce2 = RU.checkEdges(u, 'str');
        var adv2 = !!(en2 && !en2.down) || ce2.adv.length > 0, dis2 = !!(u.conds.poisoned || u.conds.frightened || (en2 && en2.down)) || ce2.dis.length > 0;
        var b1 = D.d(20), b2 = D.d(20), e20 = adv2 && !dis2 ? Math.max(b1, b2) : dis2 && !adv2 ? Math.min(b1, b2) : b1;
        var pb2 = D.mod(u.abil.str) + (u.cls === 'fighter' ? u.prof : 0) - RU.shaken(u), pt2 = e20 + pb2;
        T.action = 0; RU.spendHelp(u); D.sfx('run');
        this.card(['{y}' + u.name + '{/} reaches into ' + Battle.theWord(ph) + ' for ' + pw.name + ' and pulls: STR d20 ' + e20 + (adv2 !== dis2 ? (adv2 ? ' {n}(advantage){/}' : ' {o}(disadvantage){/}') : '') + ' ' + RU.sign(pb2) + ' = ' + pt2 + ' vs DC ' + pr.dc + '  ' + (pt2 >= pr.dc ? '{n}OUT{/}' : '{g}the water holds on{/}')]);
        if (pt2 >= pr.dc) { this.release(ph, pw); FX.sparkle(pw, 'blue', 12); }
        // (the cube's: "the creature making the attempt takes 10 (3d6) acid damage", SRD 5.1 -- out or not; js/engulf.js, 11-25)
        var pcE = pr.engulf && D.engulf && ph && D.engulf.cfg(ph), plE = pcE && pcE.pull;
        if (plE) { var raE = D.roll(plE.dice); this.card(['{y}' + u.name + '{/}\'s arm in the ooze: ' + plE.dice + ' ' + RU.fmtRolls(raE.rolls) + ' = {r}' + raE.total + '{/} ' + plE.type], 220); this.hurt(u, raE.total, plE.type, {}); }
        yield 30; return;
      }
      case 'escapegrip': { if (u.conds.grappled && !u.conds.grappled.hook && T.action > 0 && !T.attacksLeft) yield* D.ai.escapeGrip(this, u); return; } // ESCAPE THE HOLD (SRD 5.1, Escaping a Grapple -- js/ai.js escapeGrip; nets-1125)
      case 'freenet': { var nw = c.target; if (nw && D.features && D.features.freeNetFor(this, u).indexOf(nw) >= 0 && !u.conds.restrained) yield* D.features.freeNet(this, u, nw); return; } // FREE FROM THE NET (SRD 5.1, the net's DC 10 STR check -- js/features.js F.freeNet; nets-1125)
      case 'breaktendril': { // BREAK THE TENDRIL (SRD 5.1 Roper: "A tendril can also be broken if a creature takes an action and succeeds on a DC 15 Strength check against it"):
        // the one it holds (at disadvantage on STR checks while held: `weak`) or anyone beside; Athletics, as breakFree and PULL IT OFF read it. 10-02
        var hw = c.target, st2 = hw && Battle.tendrilOn(u, hw, this.units); if (!st2 || st2.web) return;
        var tn = hw.conds.restrained.tendril, dc2 = tn.breakDC || 15, en2 = u.conds.enlarged, ce2 = RU.checkEdges(u, 'str');
        var adv2 = !!(en2 && !en2.down) || ce2.adv.length > 0, dis2 = !!(u.conds.poisoned || u.conds.frightened || (en2 && en2.down) || (u.conds.restrained && u.conds.restrained.weak)) || ce2.dis.length > 0;
        var b1 = D.d(20), b2 = D.d(20), bd20 = adv2 && !dis2 ? Math.max(b1, b2) : dis2 && !adv2 ? Math.min(b1, b2) : b1;
        var pb2 = D.mod(u.abil.str) + (u.cls === 'fighter' ? u.prof : 0) - RU.shaken(u), btot = bd20 + pb2;
        T.action = 0; RU.spendHelp(u); D.sfx('run'); if (hw !== u) this.turnTo(u, faceTo(u, hw));
        var luck2 = RU.darkLuck(u, dc2 - btot); if (luck2) btot += luck2;
        this.card(['{y}' + u.name + '{/} takes hold of the tendril' + (hw === u ? '' : ' on ' + hw.name) + ' and wrenches: STR d20 ' + bd20 + (adv2 !== dis2 ? (adv2 ? ' {n}(advantage){/}' : ' {o}(disadvantage){/}') : '') + ' ' + RU.sign(pb2) + (luck2 ? ' {y}+' + luck2 + ' dark one\'s own luck{/}' : '') + ' = ' + btot + ' vs DC ' + dc2 + '  ' + (btot >= dc2 ? '{n}BROKEN{/}' : '{g}it holds{/}')]);
        if (btot >= dc2) this.tendrilGone(st2.by, hw, 'broken');
        yield 30; return;
      }
      case 'ready': { // READY (SRD 5.1: "you can take the Ready action on your turn, which lets you act using your reaction before the start of your next turn" -- the trigger, then the
        // action): one trigger here, the first foe that comes within reach -- for a bow or a spell, into its sight and range -- a burrower up out of the ground, a phase spider
        // out of the Ethereal, one walking up, the invisible seen; and the action a single weapon attack, or an attack spell cast now and held ("When you ready a spell, you cast it
        // as normal but hold its energy ... holding onto the spell's magic requires concentration"). Sprung by readyHook; let go at the next turn (rules.js startTurn).
        // 10-02, handoff-2026-10-01-the-tendrils-and-ready §4.2; invented.json ready-one-trigger
        // THE TRIGGER, THEN THE WHEEL (10-02, Griz: "what if we use the menu you used to give 2 or 3 trigger conditions, then they navigate the wheel to what they're
        // readying - yes closer to SRD"; "go with 1&2 - let's make 3 'an ally goes down' for readied healers. foe casts a spell you can see, if you mean foe you can see
        // casts a spell"; "we'll just not have buttons they can't click"): a player's READY asks WHEN (Battle.READY_TRIGGERS, a numbered menu) and leaves B.readying for
        // the wheel (js/ui.js readyRing: the weapon, the spells that take an action -- the level tiers greyed where there's no slot -- or a move); its pick comes back
        // as { do: 'ready', trigger, what, id, slot }, and only then is the action spent. The AI's (c.pick: 'weapon', 'alt' or a spell's entry) is the first trigger.
        // SRD 5.1: "First, you decide what perceivable circumstance will trigger your reaction. Then, you choose the action you will take in response to that trigger,
        // or you choose to move up to your speed in response to it"
        if (!T.action || T.attacksLeft || u.ready) return;
        if (!c.trigger && !c.pick) {
          // WHEN? IS A RING (11-13; his 10-06 "if you put ready on the ring, the expanded text shows below when it highlights, when the person picks the thing that text
          // could have the 'next' instruction"): no popup -- B.readying is left with no trigger yet, and js/ui.js opens the ring of Battle.READY_TRIGGERS (whenRing), then
          // readyRing for what is held. Nothing spent till the second pick
          if (!byAI(u)) this.readying = { who: u, trigger: null };
          return;
        }
        this.readying = null;
        var trig = c.trigger || 'near', pk = c.pick || c.what, rd = { trigger: trig };
        if (pk === 'attack') { // (one of a stat block's own attacks -- the brute's, which has no `weapon`: its blade, or its bow. The postures' Ready, js/postures.js, 11-10)
          var ra = u.attacks && typeof u.attacks === 'object' ? u.attacks[c.atk] : null; if (!ra || !ra.dice || u.conds.disarmed) return;
          rd.what = 'weapon'; rd.name = ra.name; rd.wp = ra;
        } else if (pk === 'weapon' || pk === 'alt') {
          var rw = pk === 'alt' ? u.alt : u.weapon; if (!rw || !rw.name || u.conds.disarmed) return;
          rd.what = 'weapon'; rd.name = rw.name; rd.wp = rw;
        } else if (pk === 'move') {
          if (!(u.speed > 0) || u.conds.restrained) return;
          rd.what = 'move'; rd.name = 'move';
        } else if (pk === 'cmd') { // a class feature or a plain action that takes the action (10-02, Griz: "1 - yes but not disengage"): Lay on Hands, a Channel Divinity, Help, Dodge, Hide ...
          var cm = this.commands(u).filter(function (x) { return x.id === c.cmd && (x.ok || x.ready) && x.cost === 'A'; })[0]; if (!cm) return; // (`ready`: a Mascot's special open to READY with no one in range yet -- js/mpmon.js, 10-08, Griz: "why can't I ready cannonball")
          rd.what = 'cmd'; rd.name = cm.label.toLowerCase(); rd.cmd = cm.id; rd.tool = cm.tool || null;
          if (cm.ready) { rd.range = cm.ready.range; rd.see = !!cm.ready.see; rd.self = !!cm.ready.self; } // (the trigger's reach is the special's own: readyTargets; `self`, one centred on its user -- Group Hug, the Fountain: the reach is the user's own, 10-08)
        } else if (pk === 'item') { // an item used (Griz: "Add usable items beyond potions as well")
          var itm = this.itemList(u).filter(function (x) { return x.id === c.item && x.ok; })[0]; if (!itm) return;
          rd.what = 'item'; rd.name = itm.name; rd.item = itm.id; rd.self = /^(bucket|light)$/.test(itm.use.effect);
        } else {
          if (T.bonusSpell) return; // (a bonus-action spell cast this turn: no spell readied, a cantrip neither -- RULED 10-05, Griz: "Casting a spell with a bonus action means you can't ready a spell (other actions still ready-able)")
          var sid = typeof pk === 'object' && pk ? pk.id : c.id, re = D.magic.list(this, u, { anyTarget: true }).filter(function (e) { return e.id === sid && e.ok && e.g && e.g.time === 'A'; })[0];
          if (!re) return;
          var rsl = (typeof pk === 'object' && pk && pk.slot) || c.slot || re.slot; if (re.level && re.levels && re.levels.indexOf(rsl) < 0) rsl = re.slot;
          rd.what = 'spell'; rd.name = re.name; rd.id = re.id; rd.slot = rsl; rd.level = re.level;
        }
        T.action = 0;
        if (rd.what === 'spell' && rd.level) u.slots[rd.slot - 1]--;
        if (rd.what === 'spell') T.spellAction = rd.level ? 'leveled' : 'cantrip'; // (cast now and held: the turn's action spell, as magic.js cast marks it)
        // READY ENDS THE TURN (RULED 10-05, Griz: "Making yourself ready and waiting to do it implies you've decided to wait for a trigger until your next turn and that you're
        // done moving and using bonus actions - but the action stored as reaction goes off if triggered on someone else's turn"): the move and the bonus action left go
        // with it (heroTurn breaks on T.waits), and it springs only on another's turn (readyHook, readyOn). The SRD's own order holds before it: move and the bonus action first
        T.move = 0; T.bonus = 0; T.waits = true;
        u.ready = rd;
        if (trig === 'near') rd.had = this.readyHad(u, rd);
        this.readySnap(); // (who stands now: "one of us goes down" is told from it)
        if (rd.what === 'spell') D.magic.concentrate(this, u, 'ready', 'a readied ' + rd.name, function () { if (u.ready && u.ready.what === 'spell') delete u.ready; }); // (concentration broken: the held magic dissipates, and the slot with it)
        if (u.conds.hidden && u.side === 'foe') { yield 4; return; } // (a foe lying in wait readies unseen: no ring, no word -- the ambush's, js/postures.js, 11-10)
        D.sfx('buff'); FX.ring(u, 'silver', 20);
        this.card(['{y}' + u.name + '{/} readies ' + (rd.what === 'weapon' ? 'the ' + rd.name : rd.what === 'move' ? 'a move' : rd.what === 'cmd' ? rd.name.toUpperCase() : rd.what === 'item' ? 'the ' + rd.name.toLowerCase() : rd.name + (rd.level ? ' (L' + rd.slot + ')' : '')) + ': ' + Battle.readyWhen(rd) + '.  {g}(the turn ends: the reaction, on another\'s turn, before the next){/}']);
        yield 24; return;
      }
      case 'secondwind': {
        T.bonus = 0; u.feats.secondWind = 0;
        var swRow = D.spr.anim(u.sheet, 'secondwind'); if (swRow) { u.anim = 'secondwind'; u.animT = this.t; } // (a sheet's Second Wind row: the breath caught, the guard back -- Barley's ART-75, 10-20)
        var r = D.roll('1d10+' + u.lvl), n = Math.min(u.maxhp - u.hp, r.total);
        u.hp += n; FX.float('+' + n, u, D.PAL.ramps.moss[2]); FX.sparkle(u, 'moss', 10);
        this.card(['{y}' + u.name + '{/}: SECOND WIND  1d10+' + u.lvl + ' ' + RU.fmtRolls(r.rolls) + ' = {n}' + r.total + '{/}' + (n < r.total ? ' (' + n + ' to full)' : '')]);
        yield swRow ? Math.max(20, D.spr.duration(u.sheet, 'secondwind')) : 20; return;
      }
      case 'surge': {
        D.sfx('buff');
        u.feats.actionSurge = 0; T.action = 1; T.surgeUp = true; // (surgeUp: the turn comes back up on ATTACK with a foe in reach -- js/ui.js UI.onRequest, 11-15)
        var asRow = D.spr.anim(u.sheet, 'actionsurge'); if (asRow) { u.anim = 'actionsurge'; u.animT = this.t; } // (a sheet's Action Surge row: set for the extra action -- Barley's ART-75, 10-20)
        this.card(['{y}' + u.name + '{/}: ACTION SURGE -- a second action.']); FX.ring(u, 'gold', 30);
        yield asRow ? Math.max(20, D.spr.duration(u.sheet, 'actionsurge')) : 20; return;
      }
      case 'hide': { yield* this.hide(u); return; }
      case 'search': { yield* this.search(u); return; }
      case 'lay': { yield* this.layOnHands(u, c.target, c.cure); return; }
      default: if (D.features && D.features.exec) yield* D.features.exec(this, u, c); // (a class feature's button: js/features.js)
    }
  };

  // ------------------------------------------------------------------ movement, square by square, provoking as it goes
  // SPIDERS' WALL CLIMB BY THE LAYER (the grid's rules §2.18; 10-08, Griz: "I think it'll end up in your lane - gonna need spiders wall climb similar"; built 10-15): a climber clinging
  // to a face goes up or down it to the height its hand picked (ui.js UI.stepClimb: Shift+wheel on the move, as a flier picks its layer) -- 5 ft of its move a 5 ft mark (a climb
  // speed's cost: grid.js stepCost), no more than the turn's climb, never into a body clinging on the same column; to the ground under it, it lets go and stands. The way on up
  // over the lip is the walk onto the face square, as before
  Battle.prototype.clingTo = function* (u, z) {
    var T = u.turn, h = u.hang, st = G.map.def.step, zF = G.groundAt(u, u.x, u.y), zT = G.map.gz(h.face[0], h.face[1]), self = this;
    if (z >= zT) z = zT - 2 * st; if (z < zF) z = zF;
    var n = Math.round((z - h.z) / st), up = n > 0; n = Math.abs(n); if (!n) return;
    var bud = Math.floor(Math.min(T.move, T.climbLeft != null ? T.climbLeft : u.climbs) / 5) * 5, can = Math.min(n, Math.floor(bud / 2.5));
    if ((Math.round((h.z - zF) / st) + (up ? can : -can)) % 2) can -= 1; // (to a 5 ft mark over the ground, as the cling)
    var others = this.units.filter(function (w) { return w !== u && w.hang && G.hanging(w) && w.x === u.x && w.y === u.y; });
    while (can >= 1 && others.some(function (w) { return G.sharesZ(w, { z: h.z + (up ? can : -can) * st, h: G.bodyH(u) }); })) can -= 2; // (under the one above, over the one below)
    if (can < 1) { D.sfx('error'); this.card(['{o}' + nameOf(u) + ' cannot climb ' + (up ? 'up' : 'down') + ' the face: ' + (bud < 5 ? 'no climb left this turn' : 'another clings there') + '.{/}'], 180); return; }
    var z1 = h.z + (up ? can : -can) * st, spent = Math.ceil(can * 2.5 / 5) * 5;
    u.anim = 'walk'; u.tween = { fx: u.x, fy: u.y, fz: h.z, t: 0, dur: this.pace(STEP_FRAMES + 2 * can, true), mode: 'climb' };
    if (z1 <= zF + 0.5) delete u.hang; else u.hang = { face: h.face, foot: h.foot, z: z1, down: h.down && !up };
    T.move -= spent; T.moved = (T.moved || 0) + spent; if (T.climbLeft != null) T.climbLeft = Math.max(0, T.climbLeft - spent);
    this.card(['{y}' + nameOf(u) + '{/} climbs ' + can * 2.5 + ' ft ' + (up ? 'up' : 'down') + ' the face' + (u.hang ? ' and clings there, ' + Math.round((z1 - zF) / st) * 2.5 + ' ft above the ground.' : ' to the ground.')], 260);
    this.keepInView(u); yield STEP_FRAMES + 2 * can; u.anim = 'idle';
    if (this.readyArmed()) yield* this.readyHook(u, 'move');
  };
  // ALONG THE FACE, AND UP IT FROM ITS FOOT (12-09, Griz: "the climbing up the wall only works if you can target a 'top' of that wall and you can seem to move horizontally once
  // you're on the wall"; the grid's rules item 13). faceWalk: a clinger moves along its face at its height to a square of G.faceReach, step by step through moveAlong (each step
  // 5 ft off its move and its turn's climb; opportunity attacks reckoned at the cling's height -- G.onSlide), its hang carried square to square, turned round a corner where the walk
  // turns one. faceClimb: a face picked at its foot (ui.js: the mouse on the face, or Shift+wheel with the cursor on its foot), not its top -- to the foot (along the face if it
  // clings already, else walking), then up the face to the height picked and it clings there (clingTo); the top need not be a square it could stand on
  Battle.prototype.faceWalk = function* (u, fr, x, y) {
    var path = G.facePath(fr, x, y), h = u.hang; if (!path.length || !h) return;
    var sl = {}; path.forEach(function (p) { sl[p[0] + ',' + p[1]] = fr[p[0] + ',' + p[1]]; }); h.slide = sl;
    var n0 = path.length;
    try { yield* this.moveAlong(u, path, { spend: true, face: true }); }
    finally { delete h.slide; if (u.hang) delete u.hang.slide; }
    if (u.hang && u.hang.face && G.hanging(u) && u.hp > 0 && !u.dead) this.card(['{y}' + nameOf(u) + '{/} climbs ' + n0 * 5 + ' ft along the face and clings there, ' + Math.round((u.hang.z - G.groundAt(u, u.x, u.y)) / G.map.def.step) * 2.5 + ' ft above the ground.'], 240);
  };
  Battle.prototype.faceClimb = function* (u, x, y, face, cz) {
    var T = u.turn, L = G.LAYER(), d = [Math.sign(face[0] - x), Math.sign(face[1] - y)];
    if (!(u.x === x && u.y === y)) { yield* this.exec(u, { do: 'move', x: x, y: y }); if (u.x !== x || u.y !== y || u.hp <= 0 || u.dead || this.overStop(u)) return; }
    if (cz == null) return;
    var hung = !!(u.hang && u.hang.face && G.hanging(u)), z0 = hung ? u.hang.z : G.groundAt(u, x, y);
    var fa = G.faceAt(u, x, y, Math.max(z0, G.groundAt(u, x, y) + L), d, false);
    if (!fa) { D.sfx('error'); this.card(['{o}' + nameOf(u) + ' has no face to climb there.{/}'], 160); return; }
    if (!hung) u.hang = { face: fa.face, foot: [x, y], z: z0 }; else { u.hang.face = fa.face; delete u.hang.down; }
    yield* this.clingTo(u, cz);
    if (u.hang && !hung && u.hang.z <= G.groundAt(u, u.x, u.y) + 0.5) delete u.hang; // (no climb made: still on the floor)
  };
  // the drag (SRD 5.1, "When you move, you can drag or carry the grappled creature with you"; 10-15): after the grappler's walk, the one it holds is pulled into the last square
  // behind it -- along the way it came -- or, with nowhere to stand, let go
  Battle.prototype.moveAlong = function* (u, path, o) {
    var heldM = Battle.heldBy(this, u), fromM = { x: u.x, y: u.y };
    yield* moveAlong0.call(this, u, path, o);
    if (!heldM || !heldM.conds.grappled || G.dist(u, heldM) <= G.reachOf(u)) return;
    var trail = [[fromM.x, fromM.y]].concat(path), spot = null;
    for (var i = trail.length - 2; i >= 0 && !spot; i--) { var q = trail[i]; if (G.canStand(heldM, q[0], q[1]) && G.dist(u, heldM, null, null, q[0], q[1]) <= G.reachOf(u) && !(q[0] === u.x && q[1] === u.y)) spot = q; }
    if (!spot) { this.letGo(u, heldM, 'reach'); return; }
    heldM.tween = { fx: heldM.x, fy: heldM.y, fz: G.gzAt(heldM, heldM.x, heldM.y), t: 0, dur: this.pace(STEP_FRAMES, true), mode: 'walk' }; heldM.x = spot[0]; heldM.y = spot[1];
    if (heldM.conds.grappled.hook) { yield STEP_FRAMES; return; } // (a dragger's hook hauls it: the haul says so itself -- js/features.js THE HOOK'S HOLD, 11-26)
    this.card(['{y}' + u.name + '{/} drags ' + (heldM.side === 'foe' ? Battle.nm(heldM, true) : heldM.name) + ' along.'], 160); yield STEP_FRAMES;
  };
  // the charge's run-in (`charge.gait`, js/traits.js: the gorgon's gallop, its `charge` row, 12-19, the bestiary seat bestiary-1219 -- Griz: "1 yes to charging gorgon", asked "Should a
  // charging gorgon (or boar) play its drawn gallop row as it runs in?"): a walk of its own turn that brings what it has walked to the charge's run-up or more, its charge not
  // spent this turn, and that ends with a foe it can strike in reach -- the gallop, not the walk. Only a run that ends in the blow (2026-12-21, the grid seat grid-1221, his card
  // eyes-gorgon-trample-1220: "either it didn't do it, or the charge didn't result in damage" -- it had galloped in and breathed): none on the walk to a square to breathe from
  // (`o.toBreathe`, js/traits.js) and none with its action spent. The boar has no such row and no `gait`: it walks, as before
  Battle.chargeGait = function (B, u, path, o) {
    var c = u.charge, T = u.turn;
    if (!c || !c.gait || !T || T.charged || !(T.action > 0) || !o || !o.spend || o.toBreathe || !path || !path.length || !D.spr.anim(u.sheet, c.gait)) return null;
    if ((T.moved || 0) + path.length * 5 < (c.ft || 20)) return null;
    var end = path[path.length - 1], units = (B && B.units) || [];
    return units.some(function (w) { return w !== u && G.hostile(u, w) && G.standing(w) && G.dist(u, w, end[0], end[1]) <= G.reachOf(u); }) ? c.gait : null;
  };
  function* moveAlong0(u, path, o) {
    var T = u.turn;
    // the gait: a sheet with a `slither` row plays it for a move of three squares or more, its walk for less (the grick, 10-02, Griz: "can we
    // do the old one for 1-2 squares and the new if they're going 3 squares or more" -- coiled and swaying for a step or two, laid flat to go far)
    var gait = o && o.gait && D.spr.anim(u.sheet, o.gait) ? o.gait : Battle.chargeGait(this, u, path, o) || (path.length >= 3 && D.spr.anim(u.sheet, 'slither') ? 'slither' : 'walk'); // (o.gait: a step of a row's own -- the Grey Road's Give Ground plays `backstep`, 10-08)
    u.anim = gait;
    // flat when it sets off: it gets up for half its speed if the walk has it, else it crawls (grid.js G.prone, rules.js RU.rise; SRD 5.1)
    if (u.conds.prone && o && o.spend && !u.ethereal) RU.rise(this, u);
    var fell = false, shifted = false;
    for (var i = 0; i < path.length; i++) {
      // bodies moved in front of it on the last step (a readied leap, Give Ground): the way on is cut to what it may still walk -- through squares it may pass, to the last
      // one it may stand on before a block (10-13, the grid's rules §2h: Denny's readied Cannonball landed him on the last square of the xorn's walk, and the xorn walked onto it)
      if (shifted) { shifted = false; var keepP = u.ethereal ? path.length : Battle.pathLeft(u, path, i); if (keepP < path.length) { path = path.slice(0, keepP); if (i >= path.length) break; } }
      var nx = path[i][0], ny = path[i][1], cost = G.stepCost(u, u.x, u.y, nx, ny, { ghost: u.ethereal });
      if (fell && o && o.spend && T.move < cost) { u.anim = 'idle'; return; } // (knocked down on the way and up again, or crawling: the walk runs out short of the square)
      // leaving a hostile's reach without Disengage provokes, right before the step
      if (!T.disengaged && !u.ethereal && !(o && o.noOA)) {
        var selfO = this, prov = this.units.filter(function (w) {
          return G.hostile(u, w) && !w.bystander && !w.offering && !(w.inClaws && w.inClaws.by === u.id) // (never a bystander -- the inn lady sat yielded as the offering took swings at the party, 11-06, his record; nor one carried in the mover's claws, battle.js clawIn)
            && G.standing(w) && RU.canAct(w) && w.reaction > 0 && !w.conds.turned && !w.ethereal && !w.riding && !w.familiar && !(w.weapon && w.weapon.ranged) && !w.missionOnly // (nothing but the window takes no swing at anyone: 10-05) (a rider -- a darkmantle attached, "can attack no other creature except the target"; a familiar on its wizard -- takes none)
            && G.dist(w, u) <= G.armOf(w) && G.dist(w, u, null, null, nx, ny) > G.armOf(w) && !(w.conds.hidden && false) // (a reach weapon's opportunity attack at 10 ft: G.armOf, 10-30)
            && (!u.conds.hidden || (u.hidTotal != null ? !!selfO.spots(w, u) : selfO.seenBy(w, u) === 2)) // (SRD 5.1: "a hostile creature that you can see" -- one it cannot see she leaves unseen; 10-04, Griz: fix)
            && D.magic.sees(D.battle, w, u) && !RU.charmedBy(w, u) // (a creature you can see: not into or out of darkness; and never at its charmer)
            && !(!w.acted && D.features && D.features.openingNight && D.features.openingNight(u))
            && !(D.features && D.features.hookBusy && D.features.hookBusy(selfO, w)); // (a dragger holding one on its hook makes no attack, an opportunity attack neither: js/features.js THE NET ON THE HOOK, 11-26 -- his "up the net DC to 14 when the net is hooked (dragger can't attack while holding netted hook)") (Opening Night, Cutthroat's 9th: none from one that has not had its first turn -- 11-03)
        });
        for (var k = 0; k < prov.length; k++) {
          var w = prov[k], take = true;
          if (w.side === 'party' && !w.guest && !w.ally) { // (a lent ally's opportunity attack is the AI's, never the hand's to approve -- 10-05, Griz after his play: "ai needs to approve opp attacks for NPCs")
            u.anim = 'idle';
            take = yield { prompt: { who: w, title: w.name + ': OPPORTUNITY ATTACK?', lines: [(u.side === 'foe' ? Battle.nm(u, true) : u.name) + ' is leaving ' + w.name + "'s reach." + (w.ready ? '  (the reaction is what the readied ' + w.ready.name + ' waits on)' : '')], opts: [{ label: 'STRIKE', value: true }, { label: 'LET IT GO', value: false }] } }; // (a readied strike waits on the same reaction: SRD 5.1, one a round -- 10-02)
            u.anim = gait;
          }
          if (take) {
            w.reaction = 0;
            if (w.kind === 'keeper' && D.keeper && D.keeper.CFG.oaWave) { // (the Keeper's opportunity attack as a wave toward the deep -- not ruled, behind D16.keeper.CFG.oaWave, off: js/keeper.js)
              var pushed = yield* D.keeper.oaWave(this, w, u);
              if (u.hp <= 0 || u.dead) { u.anim = 'idle'; return; }
              if (this.overStop(u)) return; // (the fight over by it: Battle.overStop, 11-07)
              if (pushed) { u.anim = 'idle'; if (o && o.spend) T.move = 0; return; }
              continue;
            }
            // (not a blow that needs its hold -- the vampire's Bite, SRD 5.1 only at one it has grappled, incapacitated or restrained -- nor a grapple's own: 12-19, the seat ai-1219, found by
            // vampire1209 8, the vampire's opportunity attack a Bite at the cleric it did not hold, refused below as "not in its grip")
            var oaOK = function (a) { return a && !a.ranged && !a.needsHeld && !a.holdOnly; }, wa = w.attacks || {};
            var atk = w.weapon || [wa.shortsword, wa.longsword, wa.bite].filter(oaOK)[0]
              || wa[Object.keys(wa).filter(function (k) { return oaOK(wa[k]); })[0]]; // any melee attack (the morningstar)
            if (!atk) continue; // (no card for a swing it has nothing to make: 11-08, his record -- "Aurdin's owl: an opportunity attack on Willem." and nothing after)
            this.card(['{o}' + w.name + '{/}: an opportunity attack on ' + this.theOf(u) + '.']);
            if (u.conds.hidden) { delete u.conds.hidden; delete u.hidTotal; this.card(['{o}' + nameOf(u) + ' gives the position away: no longer hidden.{/}  {g}(an opportunity attack breaks stealth){/}'], 200); } // (10-04, Griz)
            yield* this.attack(w, u, atk, { oa: true });
            if (u.hp <= 0 || u.dead) { u.anim = 'idle'; return; }
            if (this.overStop(u)) return; // (the fight over by it -- a foe that yields at half: no more walk, no more reactions asked, its turn done: Battle.overStop, 11-07)
            // held by the blow (a grip on the hit: the darkmantle's crush, a tendril), or stunned or put down by it: no more walking -- its speed is 0
            // (10-01, Griz in the Fork: the darkmantle's opportunity attack took Barley and he walked on a square, held from 10 ft)
            if (u.conds.restrained || u.conds.paralyzed || u.conds.stunned || u.conds.asleep) { u.anim = 'idle'; if (o && o.spend) T.move = 0; return; }
            // knocked flat by it (the Keeper's Slam; 10-03, Griz after the stream: "prone too long?"): it stands for half its speed if the walk has that
            // much left (SRD 5.1), else it crawls on; the walk runs out where it runs out
            if (u.conds.prone && o && o.spend && !u.ethereal && !(o.face && !(u.hang && G.hanging(u)))) { RU.rise(this, u); fell = true; cost = G.stepCost(u, u.x, u.y, nx, ny, { ghost: u.ethereal }); if (T.move < cost) { u.anim = 'idle'; return; } } // (not one fallen off a face it walked along: that walk is over -- faceWalk, 12-09)
          }
        }
      }
      if (o && o.face && !(u.hang && u.hang.slide && G.hanging(u))) { u.anim = 'idle'; return; } // (along a face and off it on the way -- a blow's fall, a shove: the walk along it ends there, 12-09)
      if (!(o && o.keepFacing)) u.facing = D.spr.facingFor(nx - u.x, ny - u.y); // (o.keepFacing: a step back that keeps its face to the foe -- Give Ground, 10-08)
      var wasIn = D.magic.webAt(this, u), stepFrom = { x: u.x, y: u.y }; // (stepFrom: the square it left -- the Keeper's readied wall asks which way it stepped along the stair; the tween is gone by then in the page's frame loop)
      var csN = G.climbsUp(u, u.x, u.y, nx, ny), kindN = G.faceKind(nx, ny), cDC = G.climbDC(csN, u, kindN), z0 = G.gzAt(u, u.x, u.y), z1 = G.gzAt(u, nx, ny), stZ = G.map.def.step;
      // up a face: up it first and then over the lip; off one: out over the edge and then down (10-04, Griz: "can we move them vertical"); a longer step for a taller face (ui.js unitPos)
      var cliffM = z1 - z0 > stZ ? 'climb' : z0 - z1 > stZ ? 'drop' : null, stF = STEP_FRAMES + (cliffM ? 2 * Math.round(Math.abs(z1 - z0) / stZ) : 0);
      if (G.winged(u) && (u.fz != null || u.flies) && !u.floats) { stF = Math.max(3, Math.round(stF / 2)); cliffM = null; } // (a flier's step twice a walker's pace, over any ledge without a climb: Griz, 10-08, "so flight looks faster than walking")
      // a rope (grid.js G.ropeOn): along it, no check and no fall, up the face or out over the edge and down it; off one part way up, down it first and then the step
      var rpS = G.ropeOn(u, u.x, u.y, nx, ny), hung0 = !!(u.hang && G.hanging(u));
      if (rpS) cliffM = z1 > z0 ? 'climb' : 'ropedown'; else if (hung0) cliffM = o && o.face && G.onSlide(u, nx, ny) ? 'face' : 'climb'; // ('face': along the face at its height, level -- faceWalk, 12-09)
      // part way along it, as far as the move goes, and it hangs there (10-04, Griz: "a roped face is gonna be a movement stopping point"; exec 'ropeclimb' asks it)
      // ... or to the rung the hand picked (o.stopZ: exec 'ropeclimb' with z, 10-04 night), whether or not the move could have taken it the whole way
      // ... and 5 ft short of the next climber on it, a hang there (Battle.ropeCap, 10-14: "stay 5 feet below the other on the rope"); already that close, no climb
      var capS = rpS && o && o.spend ? Battle.ropeCap(this, u, rpS, z0, z1 > z0) : null, stopZr = o && o.stopZ != null ? o.stopZ : null;
      if (capS != null && (stopZr == null || (z1 > z0 ? stopZr > capS : stopZr < capS))) stopZr = capS;
      if (capS != null && Math.round(Math.abs(capS - z0) / stZ) < 1) { this.card(['{o}' + nameOf(u) + ' cannot climb on: the next one on the rope is 5 ft ' + (z1 > z0 ? 'above.' : 'below.') + '{/}'], 200); u.anim = 'idle'; return; }
      var stopR = !!(rpS && o && o.spend && stopZr != null) && Math.round(Math.abs(stopZr - z0) / stZ) < Math.round(Math.abs(z1 - z0) / stZ);
      if (rpS && o && o.spend && (stopR || (o.partial && T.move < cost))) {
        var upR = z1 > z0, stpR = stopR ? Math.round(Math.abs(stopZr - z0) / stZ) : Battle.ropeSteps(rpS, z0, upR, T.move, true);
        if (stopR && stopZr === capS && T.move < Battle.ropeCost(rpS, stpR)) stpR = Battle.ropeSteps(rpS, z0, upR, T.move, true); // (short of the cap by the move: as far as the move goes)
        if (stpR < 1 || T.move < Battle.ropeCost(rpS, stpR)) { u.anim = 'idle'; return; } // (to the farthest 5 ft mark the move pays, 10 ft of movement a mark; an odd 5 ft left unspent -- 10-05)
        var zH = z0 + (upR ? 1 : -1) * stpR * stZ, endZ = upR ? G.map.gz(rpS.at[0], rpS.at[1]) : G.map.gz(rpS.foot[0], rpS.foot[1]);
        u.tween = { fx: u.x, fy: u.y, fz: z0, t: 0, dur: this.pace(STEP_FRAMES + 2 * stpR, true), mode: upR ? 'climb' : 'ropedown' };
        u.x = rpS.foot[0]; u.y = rpS.foot[1]; u.hang = { rope: rpS, z: zH };
        if (o.spend) { var rcS = Battle.ropeCost(rpS, stpR); T.move -= rcS; T.moved = (T.moved || 0) + rcS; } // (half on a knotted Rope of Climbing, 11-16)
        this.card(['{y}' + nameOf(u) + '{/} ' + (upR ? 'climbs' : 'lets down') + ' ' + stpR * 2.5 + ' ft of the rope and hangs there, ' + Math.round(Math.abs(endZ - zH) / stZ) * 2.5 + ' ft to go.'], 260);
        this.keepInView(u); yield STEP_FRAMES + 2 * stpR; u.anim = 'idle';
        if (this.readyArmed()) yield* this.readyHook(u, 'move'); // (part way up a rope is a move too -- 10-05)
        return;
      }
      // ... and down one (10-05 night, the spiders' handoff: "a `climbs` unit going down a face drops in one step today ... build the way down that clings too"): the turn's climb pays
      // the height (grid.js stepCost), and short of the ground it clings part way down -- its foot the square below, its face the square it left, `down` for the AI to let itself
      // down the rest next turn (ai.js climbRest) -- on a 5 ft mark above the ground, under no body already in that band of the column. No fall: a climb, by its climb speed
      if (u.climbs && !rpS && !hung0 && z0 - z1 > stZ && G.map.def.climb && !u.flies) {
        var needD = Math.round((z0 - z1) / stZ), budD = Math.floor(Math.min(T.move, T.climbLeft != null ? T.climbLeft : u.climbs) / 5) * 5, rawD = Math.floor(budD / 2.5), zB1 = 0;
        G.foot(u, nx, ny).forEach(function (p) { zB1 = Math.max(zB1, G.map.gz(p[0], p[1])); });
        var wantD = o && o.climbZ != null && i === path.length - 1 && o.climbZ < z0 && o.climbZ > zB1 + 0.5 ? Math.round((o.climbZ - zB1) / stZ) : null; // (the height its hand picked on the way down: §2.18, 10-15)
        if (rawD < needD || wantD != null) {
          var h0D = Math.round((z0 - zB1) / stZ), hD = Math.max(2, h0D - rawD, wantD || 0); if (hD % 2) hD += 1;
          var hangersD = this.units.filter(function (w) { return w !== u && w.hang && G.hanging(w) && w.x === nx && w.y === ny; });
          while (hD < h0D && hangersD.some(function (w) { return G.sharesZ(w, { z: zB1 + hD * stZ, h: G.bodyH(u) }); })) hD += 2;
          var canD = h0D - hD; if (canD < 1) { u.anim = 'idle'; return; }
          var spentD = Math.ceil(canD * 2.5 / 5) * 5;
          u.tween = { fx: u.x, fy: u.y, fz: z0, t: 0, dur: this.pace(STEP_FRAMES + 2 * canD, true), mode: 'climb' };
          u.hang = { face: [u.x, u.y], foot: [nx, ny], z: zB1 + hD * stZ, down: true }; u.x = nx; u.y = ny;
          if (o && o.spend) { T.move -= spentD; T.moved = (T.moved || 0) + spentD; if (T.climbLeft != null) T.climbLeft = Math.max(0, T.climbLeft - spentD); }
          this.card(['{y}' + nameOf(u) + '{/} climbs ' + canD * 2.5 + ' ft down the face and clings there, ' + hD * 2.5 + ' ft above the ground.'], 260);
          this.keepInView(u); yield STEP_FRAMES + 2 * canD; u.anim = 'idle';
          if (this.readyArmed()) yield* this.readyHook(u, 'move');
          return;
        }
        if (o && o.spend && T.climbLeft != null) T.climbLeft = Math.max(0, T.climbLeft - Math.ceil(needD * 2.5 / 5) * 5); // (the whole face this turn: off the turn's climb)
      }
      // a climb speed up a face it cannot top this turn (10-04 night, Griz: "a slow climb speed, like they're forcefully digging their way into the walls"): as far as the turn's climb
      // allows (T.climbLeft, its climb speed in feet, and the move's feet), and it clings to the face there -- u.hang with `face` and `foot`, read as a rope's hang is (G.hanging, G.gzAt,
      // the drawing) -- and the AI takes the climb up again first thing next turn (ai.js AI.turn)
      if (u.climbs && !rpS && z1 > z0 && G.map.def.climb && !u.flies) {
        var needC = Math.round((z1 - z0) / stZ), budC = Math.floor(Math.min(T.move, T.climbLeft != null ? T.climbLeft : u.climbs) / 5) * 5, zB = 0;
        G.foot(u, u.x, u.y).forEach(function (p) { zB = Math.max(zB, G.map.gz(p[0], p[1])); }); // (the ground under it: the cling stops on a 5 ft mark above it, an even number of steps -- 10-05, Griz: "1 yes")
        var hB = Math.round((z0 - zB) / stZ), rawC = Math.floor(budC / 2.5), canC = rawC;
        // (or to the height its hand picked on this face, the last of the walk -- Shift+wheel on the move, as a flier's layer: the grid's rules §2.18, 10-15, Griz: "gonna need spiders wall climb similar")
        var wantC = o && o.climbZ != null && i === path.length - 1 && o.climbZ > z0 && o.climbZ < z1 ? Math.round((o.climbZ - z0) / stZ) : null;
        if (rawC < needC || wantC != null) {
          canC = Math.floor((hB + Math.min(rawC, wantC != null ? wantC : rawC)) / 2) * 2 - hB; // (short of the top: down to the mark)
          var hangersC = this.units.filter(function (w) { return w !== u && w.hang && G.hanging(w) && w.x === u.x && w.y === u.y; }); // (others clinging on this column of the face)
          while (canC >= 1 && hangersC.some(function (w) { return G.sharesZ(w, { z: z0 + canC * stZ, h: G.bodyH(u) }); })) canC -= 2; // (no two bodies in one band of the face: it stops under the one above, a file up the wall -- 10-05, the pane: two giants and a troll clinging on one square, the giants at one height, the troll under them unpickable)
          if (canC < 1) { u.anim = 'idle'; return; }
          var zC = z0 + canC * stZ, spentC = Math.ceil(canC * 2.5 / 5) * 5;
          u.tween = { fx: u.x, fy: u.y, fz: z0, t: 0, dur: this.pace(STEP_FRAMES + 2 * canC, true), mode: 'climb' };
          u.hang = { face: [nx, ny], foot: [u.x, u.y], z: zC };
          if (o && o.spend) { T.move -= spentC; T.moved = (T.moved || 0) + spentC; if (T.climbLeft != null) T.climbLeft = Math.max(0, T.climbLeft - spentC); }
          this.card(['{y}' + nameOf(u) + '{/} ' + (wantC != null && canC >= wantC ? 'climbs ' : 'digs ') + canC * 2.5 + ' ft up the face and clings there, ' + (needC - canC) * 2.5 + ' ft to go.'], 260);
          this.keepInView(u); yield STEP_FRAMES + 2 * canC; u.anim = 'idle';
          if (this.readyArmed()) yield* this.readyHook(u, 'move'); // (a climb is a move: the readied bow or spell that sees it -- 10-05)
          return;
        }
        if (o && o.spend && T.climbLeft != null) T.climbLeft = Math.max(0, T.climbLeft - Math.ceil(needC * 2.5 / 5) * 5); // (the whole face this turn: off the turn's climb)
      }
      if (cDC) { // (a cliff over 5 ft: SRD 5.1, "climbing a slippery vertical surface or one with few handholds requires a successful Strength (Athletics) check" -- G.climbDC; a 5 ft ledge is pulled up onto)
        var ce0 = RU.checkEdges(u, 'str'), cr = ce0.dis.length && !ce0.adv.length ? Math.min(D.d(20), D.d(20)) : ce0.adv.length && !ce0.dis.length ? Math.max(D.d(20), D.d(20)) : D.d(20), cb = G.athletics(u) - RU.shaken(u), ct = cr + cb;
        this.card(['{y}' + nameOf(u) + '{/} climbs: Athletics d20 ' + cr + ' ' + RU.sign(cb) + ' = ' + ct + ' against DC ' + cDC + ' (' + csN * 2.5 + ' ft' + (kindN ? ', a ' + kindN + ' face' : '') + ')  ' + (ct >= cDC ? '{n}UP{/}' : '{o}SLIPS{/}')], 160);
        if (ct < cDC) {
          if (D.features && D.features.dueGain) D.features.dueGain(u); // (Fortune's Due: a failed check, a Due -- 10-30)
          if (o && o.spend) { T.move -= cost; T.moved = (T.moved || 0) + cost; }
          // the slip, seen: up the face a way and back down to the foot of it, prone (10-04, Griz: "can we move them vertical and drop to prone on failed climb?"); over 10 ft it
          // is a fall (Griz: "climbs > 10 = str check or fall"; SRD 5.1 Falling: 1d6 bludgeoning for every 10 feet)
          u.tween = { fx: u.x, fy: u.y, fz: z0, t: 0, dur: this.pace(stF, true), mode: 'slip', peak: (z1 - z0) * 0.6 }; u.anim = 'idle';
          yield stF;
          var cFt = csN * 2.5;
          if (cFt > 10) { var cFd = D.roll(Math.floor(cFt / 10) + 'd6'); this.card(['{o}' + nameOf(u) + ' falls ' + cFt + ' ft from the face: ' + cFd.total + ' bludgeoning, and lands prone.{/}'], 200); this.hurt(u, cFd.total, 'bludgeoning', {}); }
          else this.card(['{o}' + nameOf(u) + ' slides back down the face and lands prone.{/}'], 200);
          u.conds.prone = true; u.anim = 'idle'; return;
        }
      }
      // down a face by climbing (u.cdown: the hand chose CLIMB DOWN, exec 'move'): the climb's own check over 5 ft; made, it is down with no fall, missed, it falls the height as a drop
      var csD = u.cdown ? G.climbsDown(u, u.x, u.y, nx, ny) : 0, cDCd = G.climbDC(csD, u, G.faceKind(u.x, u.y)), csDmiss = false;
      if (csD) cliffM = 'ropedown';
      if (cDCd) {
        var ce1 = RU.checkEdges(u, 'str'), cr1 = ce1.dis.length && !ce1.adv.length ? Math.min(D.d(20), D.d(20)) : ce1.adv.length && !ce1.dis.length ? Math.max(D.d(20), D.d(20)) : D.d(20), cb1 = G.athletics(u) - RU.shaken(u), ct1 = cr1 + cb1;
        this.card(['{y}' + nameOf(u) + '{/} climbs down: Athletics d20 ' + cr1 + ' ' + RU.sign(cb1) + ' = ' + ct1 + ' against DC ' + cDCd + ' (' + csD * 2.5 + ' ft)  ' + (ct1 >= cDCd ? '{n}DOWN{/}' : '{o}LOSES ITS HOLD{/}')], 160);
        csDmiss = ct1 < cDCd; if (csDmiss) if (D.features && D.features.dueGain) D.features.dueGain(u); // (Fortune's Due, 10-30)
      }
      u.tween = { fx: u.x, fy: u.y, fz: z0, t: 0, dur: this.pace(stF, true), mode: cliffM }; // (an AI-run unit's step is paced with its wait, below, so the walk keeps to its beat)
      u.x = nx; u.y = ny;
      if (u.carrying) this.carryAlong(u); // (one carried out of the fight rides along: pickUp, 10-13)
      if (u.clawing) this.clawAlong(u); // (and one in its claws: Battle.clawIn, 11-06)
      if (u.engulfing && D.engulf) D.engulf.sync(this, u); // (and the ones it has engulfed, inside it: js/engulf.js, 11-25)
      var dropFt = G.map.def.climb && !u.flies && !u.climbs && !rpS && !hung0 ? (z0 - z1) / stZ * 2.5 : 0; // (a drop down a cliff: SRD 5.1 Falling -- 1d6 bludgeoning for every 10 feet, and it lands prone; one with a climb speed climbs down, as one on a rope does)
      if (csD && !csDmiss) dropFt = 0; // (climbed down: no fall)
      var slE = cliffM === 'face' && u.hang && u.hang.slide && u.hang.slide[nx + ',' + ny]; if (slE) { u.hang.face = slE.face.slice(); u.hang.foot = [nx, ny]; if (o && o.spend && T.climbLeft != null) T.climbLeft = Math.max(0, T.climbLeft - cost); } // (along the face: the hang goes with it, onto the face beside this square -- faceWalk, 12-09)
      if (u.hang && !G.hanging(u)) delete u.hang; // (off the rope: at its top, or stepped away from its foot)
      if (o && o.spend) { T.move -= cost; T.moved = (T.moved || 0) + cost; } // (moved: what it has walked this turn -- the Thief's Supreme Sneak asks)
      this.keepInView(u);
      yield stF;
      // the landing, once it is down: the walk ends there, flat (it gets up on its next move, for half its speed)
      if (dropFt >= 10) { var onD = this.under(u); if (onD.length) { var fdD = D.roll(Math.floor(dropFt / 10) + 'd6'); this.card(['{o}' + nameOf(u) + ' drops ' + dropFt + ' ft onto ' + onD.map(nameOf).join(' and ') + ': ' + fdD.total + ' bludgeoning, split, and lands prone.{/}'], 200); this.landOn(u, dropFt, fdD); u.anim = 'idle'; return; } var fd = D.roll(Math.floor(dropFt / 10) + 'd6'); this.card(['{o}' + nameOf(u) + ' drops ' + dropFt + ' ft: ' + fd.total + ' bludgeoning, and lands prone.{/}'], 200); this.hurt(u, fd.total, 'bludgeoning', {}); u.conds.prone = true; u.anim = 'idle'; if (u.hp > 0 && !u.dead) { this.lostCover(u); if (RU.canAct(u)) this.findsHidden(u); } return; }
      // hidden no more (SRD 5.1: "You can't hide from a creature that can see you clearly"): one hidden who steps where a foe sees it clearly is found, and
      // one hidden from the mover that the mover now sees clearly (10-01c, the rogue runner: she crossed 50 ft of lit floor hidden and struck with advantage)
      // (10-04, Griz's notion: a Stealth total holds outside every foe's 15 ft -- the square it stands in and the eight round it -- and inside, each square she moves
      // through or stops in is a contest of that total against the foe's passive Perception plus a bonus by which side of it she is on and the light: Battle.spots)
      this.lostCover(u);
      if (RU.canAct(u)) this.findsHidden(u);
      // into a spell's web (from outside it): the SRD's save for one who enters it during its turn; stuck, it stops there
      if (!u.ethereal && !wasIn && D.magic.webCatch(this, u, 'enters')) { if (o && o.spend) T.move = 0; yield 24; break; }
      // onto a Sleet Storm's ice (the first square of it this turn): DEX or down, and the move ends there
      if (!u.ethereal && D.magic.sleetCatch(this, u)) { if (o && o.spend) T.move = 0; yield 24; break; }
      // a spell's ground (09-28, js/grimoire.js): grease underfoot, spikes, the guardians' ring -- a fall ends the move there
      if (!u.ethereal && D.magic.stepInto) { var si = D.magic.stepInto(this, u); if (u.hp <= 0 || u.dead) { u.anim = 'idle'; return; } if (si) { if (o && o.spend) T.move = 0; yield 24; break; } }
      if (this.ground && this.ground.length) this.groundStep(u); // (a thrown weapon on this square: taken up on the way -- Battle.groundStep, 11-10)
      // out of a Globe of Invulnerability that held a spell off it (10-01c): a hold, a sleep, a web's grip, a dance takes hold again on the square it steps
      // out onto, and the walk ends there (filming it, the fighter walked on a square held)
      if (this.globes && D.magic.globeSync) { D.magic.globeSync(this); if (!RU.canAct(u) || u.conds.restrained || u.conds.dancing) { if (o && o.spend) T.move = 0; u.anim = 'idle'; yield 24; break; } }
      // the Keeper's readied Ice Wall (js/keeper.js, 10-03): one of ours stepping toward the exit springs it
      if (this.kp && this.kp.ready && D.keeper) yield* D.keeper.watch(this, u, stepFrom);
      // a readied strike (exec 'ready', 10-02): one that steps within a readier's reach, or into its sight, gets it -- and held, stunned or put down by it, walks no farther
      // GIVE GROUND (the Grey Road, 7; ours, 10-08): a Grey Road ranger this step brought within reach of steps 5 ft back, the reaction (js/features.js F.giveGround)
      if (D.features && D.features.giveGround && !u.ethereal && !(o && o.noGive)) { yield* D.features.giveGround(this, u, stepFrom); if (u.hp <= 0 || u.dead) { u.anim = 'idle'; return; } shifted = true; }
      // KEEP BACK (Long Guard, a feat of ours, 10-30 -- js/features.js F.keepBack): a step into a Long Guard's reach, its STR save or held off and the walk ends there;
      // SET AGAINST THE CHARGE kept step by step (F.chargeStep)
      if (D.features && D.features.keepBack && !u.ethereal) { var kbk = yield* D.features.keepBack(this, u, stepFrom); if (u.hp <= 0 || u.dead) { u.anim = 'idle'; return; } if (kbk) { if (o && o.spend) T.move = 0; u.anim = 'idle'; return; } }
      if (D.features && D.features.chargeStep && !u.ethereal) D.features.chargeStep(this, u, stepFrom);
      if (this.units.some(function (w) { return w.ready && w.reaction > 0; })) {
        var proneR = !!u.conds.prone;
        yield* this.readyHook(u, 'move'); shifted = true;
        if (u.hp <= 0 || u.dead) { u.anim = 'idle'; return; } if (this.overStop(u)) return; if (u.conds.restrained || u.conds.paralyzed || u.conds.stunned || u.conds.asleep) { u.anim = 'idle'; if (o && o.spend) T.move = 0; return; }
        // knocked flat by the readied thing (the Cannonball): it stands for half its speed if the walk has that much, else crawls, as after an opportunity attack (10-13)
        if (!proneR && u.conds.prone && o && o.spend && !u.ethereal) { RU.rise(this, u); fell = true; }
        u.anim = gait;
      }
    }
    u.anim = 'idle';
  };
  // HASTE (SRD 5.1: "an additional action on each of its turns. That action can be used only to take the Attack (one weapon attack only), Dash, Disengage, Hide, or Use
  // an Object action"): T.hasteAction, its own action beside the turn's (js/grimoire.js startTurn) -- till 10-13 it was one swing more inside the Attack action, so a
  // spell or a special and then a blow, or a Dash, got nothing (the grid's rules §2h; Denny under Beholda's Spotlight, his 10-12 note: "DIdn't seem like the spotlight
  // haste gave denny and extra attack"). Battle.acts: an action that Haste's may stand in for is there; payAction spends the turn's own first
  Battle.acts = function (T) { return T.action > 0 || T.hasteAction > 0; };
  Battle.payAction = function (T) { if (T.action > 0) T.action = 0; else T.hasteAction = 0; };
  // the Attack opened: by the action (its attacks, or Slow's one), else by Haste's (one weapon attack). notHaste: a shove, which Haste's action cannot be
  // TWIN STRIKE (js/rules.js R.twinPair): a hero holding the pair, both in hand; open while the Attack's swing (not Haste's) and the bonus action are there, once a turn
  Battle.twinIcon = function (u) { var t = String((u && u.weapon && u.weapon.type) || ''); return /bludgeon/.test(t) ? 'twinmaces' : 'twinswords'; }; // (TWIN STRIKE's glyph: a blunt pair the maces, a slashing or piercing pair the swords -- js/icons.js, 11-18)
  Battle.twinOK = function (u) { return !!(u && u.src && u.src.equip && u.offhand && !u.offhandSheathed && !u.offhandThrown && !u.sheathed && !(u.conds && u.conds.disarmed) && window.DS.R.twinPair(u.src)); };
  // What pays for it (11-12, RULED -- Griz: "they can do a twin-strike with 2 attacks the way they can with an attack and a bonus"; "3 attack only (can only use 2 attacks to do it if
  // you're doing twin strike #2? whichever way is cleanest mechanically)"; the three leans agreed: three attacks only, one such an Attack action, so Action Surge allows another):
  // 'bonus' -- a swing of the Attack (not Haste's) and the bonus action, once a turn, as since 11-03 night; else 'swings' -- with three attacks (the fighter's Extra Attack (2), 11),
  // two swings of one Attack action, once that action. The bonus first while it is there, the swings for EITHER strike (the seat's pick of his open hand: a turn whose bonus went to
  // Second Wind still has its Twin Strike, and nothing need count which strike is the second). null: nothing can pay for it now (the ring drops it)
  Battle.twinPay = function (u) {
    var T = u && u.turn; if (!T || !Battle.twinOK(u)) return null;
    var fresh = !T.attacksLeft && T.action > 0, inAct = T.attacksLeft > 0 && !T.hasteAttack; // (fresh: the strike opens a new Attack action)
    if (T.bonus > 0 && !T.offhandDone && !T.twinDone && (inAct || fresh)) return 'bonus';
    if ((u.attacks || 0) >= 3 && ((inAct && T.attacksLeft >= 2 && T.twinSwing !== T.atkN) || (fresh && !T.slowed))) return 'swings';
    return null;
  };
  Battle.twinOpen = function (u) { return !!Battle.twinPay(u); };
  // TWIN STRIKE's second weapon on the one hit: its dice (doubled on the crit), STR and its own bonus (his "str bonuses would apply per weapon"), its type and its magic -- so a
  // resistance or an immunity reads each weapon as itself (his "a longsword+2 paired with a longsword vs immune to non-magic weapon targets")
  // The second weapon's line goes in the strike's own box (11-05, his "The card for twin-strike puts the second blade on its own line for some reason, see why it isn't the box with
  // the main strike (too wordy?)" -- it was given a card id of its own, so it drew as a box of its own after the strike's): one line more on the strike's card, both weapons' total at its
  // end; its own box only when another card came between (a feature's rider on the hit)
  // ...and its own riders (11-12, RULED -- Griz: "Important bug found undersold, should be no penalty to the second weapon attacks, we've made the player spend a style and a feat"):
  // what the weapon does on a hit of its own it does here, read off the weapon in the off hand as attack() reads a blow (js/save.js weaponOf) -- a Flame Tongue alight its fire, the
  // Mace of Disruption its radiant on a fiend or undead and, one left at its number or fewer, the save; the Winnower's critical, prone. Its magic bonus is in its damage (R.damageExpr).
  // (A Sneak Attack's poison and the attacker's own riders -- a mark, a smite, Stunning Strike -- belong to the one attack, and ride the strike's roll in attack())
  Battle.prototype.twinOff = function* (u, tgt, off, ox, crit) {
    var ob = u.offhand || {}, mag = !!(ob.magic || (off && off.weapon && (off.weapon.bonus || off.weapon.magic))), dr = RU.damage(ox.dice, ox.mod, { crit: crit }), blT = this.blow();
    var rides = [], partsT = [];
    if (ob.flame && u.conds.ablaze) { var flT = D.roll(ob.flame, { crit: crit }); rides.push([flT.total, 'fire']); partsT.push('{o}flame ' + ob.flame + ' ' + RU.fmtRolls(flT.rolls) + ' = ' + flT.total + ' fire{/}'); }
    var disT = ob.disrupt && ob.disrupt.vs.indexOf(tgt.type || '') >= 0 ? ob.disrupt : null;
    if (disT) { var drT = D.roll(disT.dice, { crit: crit }); rides.push([drT.total, 'radiant']); partsT.push('{y}disruption ' + disT.dice + ' ' + RU.fmtRolls(drT.rolls) + ' = ' + drT.total + ' radiant{/}'); }
    var all = dr.total + rides.reduce(function (a, r) { return a + r[0]; }, 0);
    var mc = this.atkCard, lastT = this.cards[this.cards.length - 1], onMain = !!(mc && lastT && lastT.id === mc.id);
    var cidT = onMain ? mc.id : 'twin' + (++this.cardSeq || (this.cardSeq = 1));
    var lineT = function (took) {
      return '{y}+ the ' + off.name.toLowerCase() + '{/}  ' + ox.dice + RU.sign(ox.mod) + ' ' + RU.fmtRolls(dr.rolls) + RU.sign(ox.mod) + (partsT.length ? ' + ' + partsT.join(' + ') : '') + ' = {r}' + all + '{/} ' + (rides.length ? '' : ox.type || '') + (crit ? '  {y}CRITICAL{/}' : '') +
        (took !== all ? ', {o}' + took + ' after the ' + (blT.transfer ? 'Damage Transfer' : took > all ? 'vulnerability' : took === 0 ? Battle.zeroWhy(blT) : 'resistance') + '{/}' : '') + // (what lands, as the main blow's card says it)
        (onMain ? '  both {r}' + (mc.dealt + took) + '{/}' : '');
    };
    var cardT = function (took) { return onMain ? mc.lines.concat([lineT(took)]) : ['{y}' + nameOf(u) + '{/} ' + lineT(took)]; };
    var bT = this, shT = function (took) { return D.clog ? D.clog.atk(bT, u, tgt, off, { res: crit ? 'crit' : 'hit', n: onMain ? mc.dealt + took : took, twin: Battle.twinIcon(u) }) : undefined; }; // (the pair's shorthand, from the same `took` as its line: both blows' sum on the main card, as its "both N" -- js/clog.js, 12-02)
    this.card(cardT(all), 300, cidT, shT(all));
    var self = this;
    rides.forEach(function (r) { if (!tgt.dead) self.hurt(tgt, r[0], r[1], { magic: true, blow: blT }); }); // (the riders their own kind, as attack()'s)
    if (!tgt.dead) this.hurt(tgt, dr.total, ox.type, { magic: mag, blow: blT });
    if (D.features && D.features.debtPaid) D.features.debtPaid(this, u, tgt); // (the off hand's hit is a hit too: the Oath of the Ledger's)
    var tookT = blT.took - (blT.oil || 0); // (the oil's own burn apart: js/oil.js, its own card -- 12-02 evening)
    if (all > 0 && tookT !== all && !tgt.dead && tgt.hp > 0) this.card(cardT(tookT), 300, cidT, shT(tookT));
    this.blowEnd(tgt, blT);
    if (disT && !tgt.dead && tgt.hp > 0 && tgt.hp <= disT.hp) { // (the disruption's save, as attack()'s)
      var dsT = RU.save(tgt, 'wis', disT.dc, false, 'frightened');
      this.card(['  {y}the mace of disruption{/}: ' + nameOf(tgt) + ' WIS ' + RU.saveText(dsT) + ' vs DC ' + disT.dc + '  ' + (dsT.ok ? '{o}FRIGHTENED{/}' : '{y}DESTROYED{/}')], 260);
      FX.ring(tgt, 'gold', 30); FX.sparkle(tgt, 'gold', 18);
      if (!dsT.ok) this.hurt(tgt, tgt.hp, 'radiant');
      else if (!RU.immuneTo(tgt, 'frightened')) tgt.conds.frightened = { by: u.id, fresh: true };
    }
    if (crit && ob.onCrit === 'prone' && !tgt.dead && tgt.hp > 0 && !tgt.conds.prone && !tgt.noProne && !RU.immuneTo(tgt, 'prone')) { // (the Winnower's critical, as attack()'s)
      if (!(D.features && D.features.holdGround && D.features.holdGround(this, tgt, 'prone'))) { tgt.conds.prone = true; this.card(['  {o}' + nameOf(tgt) + ' is threshed flat: PRONE{/}'], 220); }
    }
    yield 20;
  };
  Battle.openAttack = function (u, notHaste) {
    var T = u.turn;
    if (T.attacksLeft) return !(notHaste && T.hasteAttack);
    if (T.action) { T.action = 0; T.attackAction = true; T.hasteAttack = false; T.attacksLeft = T.slowed ? 1 : u.attacks; T.atkN = (T.atkN || 0) + 1; return true; } // (atkN: which Attack action this turn -- TWIN STRIKE's swings, one strike an action: twinPay)
    if (T.hasteAction && !notHaste) { T.hasteAction = 0; T.hasteAttack = true; T.attacksLeft = 1; return true; }
    return false;
  };
  // the length of a walk's path it may still take from step i: through squares it may pass, to the last one it may stand on before the first it may not (moveAlong, 10-13)
  Battle.pathLeft = function (u, path, i) {
    for (var j = i; j < path.length; j++) {
      if (j === path.length - 1 ? G.canStand(u, path[j][0], path[j][1]) : G.canPass(u, path[j][0], path[j][1])) continue;
      for (var k = j - 1; k >= i; k--) if (G.canStand(u, path[k][0], path[k][1])) return k + 1;
      return i;
    }
    return path.length;
  };
  // Invisibility and Mislead end for one who attacks or casts (SRD); the caster's concentration goes with them (Greater
  // Invisibility, the duergar's own, keep on: theirs has no `ends`)
  Battle.prototype.endInvis = function (u, why) {
    var iv = u.conds.invisible;
    if (!iv || !iv.ends) return;
    var caster = iv.by && this.units.filter(function (w) { return w.id === iv.by && w.conc && (w.conc.id === 'invisibility' || w.conc.id === 'mislead'); })[0];
    if (caster) D.magic.endConc(this, caster, why); else { delete u.conds.invisible; this.card(['{g}' + (u.side === 'foe' ? Battle.nm(u, true) : u.name) + ' is seen again (' + why + ').{/}'], 240); }
    if (u.conds.invisible && u.conds.invisible.ends) delete u.conds.invisible; // (the undo missed it: a foe's own)
  };

  // ------------------------------------------------------------------ an attack: the roll, the reactions, the damage
  // Sanctuary's new target (SRD 5.1: "must choose a new target or lose the attack or spell"): another foe of the one warded that the attack or spell can take (in reach, or in range and sight; not hidden,
  // not itself warded). `was` the warded one; `atk` the attack (or { spell, ranged, range } for a spell); `o.g` a spell's geometry. Returns it, or null (nothing else to take: the attack is lost, said on a card)
  Battle.prototype.sanctuaryNew = function* (att, was, atk, o) {
    o = o || {};
    if (o.oa) return null;
    var melee = !atk.ranged && (!atk.spell || atk.touch), self = this;
    var cand = this.units.filter(function (w) {
      if (w === was || w === att || !G.hostile(att, w) || !G.standing(w) || w.ethereal || w.dead || w.isWall || (w.conds && (w.conds.sanctuary || w.conds.hidden))) return false;
      if (o.g && D.magic.targetOK) return D.magic.targetOK(self, att, o.g, w) && (melee ? G.dist(att, w) <= G.reachOf(att, atk.reach || att.reach) : G.range(att, w) <= ((atk.range && atk.range[1]) || 60));
      return melee ? G.dist(att, w) <= G.reachOf(att, atk.reach || att.reach) : G.range(att, w) <= ((atk.range && atk.range[1]) || 60) && G.los(att, w).clear;
    });
    var human = att.side === 'foe' ? !!(D.keeperPlay && D.keeperPlay.human && D.keeperPlay.human(this, att)) : !(att.classAI || att.guest || att.ally || att.summon || att.familiar || att.ai);
    if (!cand.length) { this.card(['{g}' + nameOf(att) + ' has no other target: the ' + (atk.spell ? 'spell' : 'attack') + ' is lost.{/}'], 160); return null; }
    var pick = null;
    if (human && cand.length) {
      var opts = cand.map(function (w, i) { return { label: w.name.toUpperCase() + ' (' + G.dist(att, w) + ' FT)', value: i + 1 }; }); opts.push({ label: 'LOSE IT', value: 0 });
      var v = yield { prompt: { who: att, title: 'SANCTUARY: A NEW TARGET', lines: ['The ward turns the blow: a new target, or it is lost.'], opts: opts, pick: cand } };
      pick = v ? cand[v - 1] : null;
    } else pick = cand.slice().sort(function (a, b) { return a.hp - b.hp; })[0];
    this.card([pick ? '{y}' + nameOf(att) + '{/} turns on ' + nameOf(pick) + ' instead.' : '{g}' + nameOf(att) + ' lets it go: the ' + (atk.spell ? 'spell' : 'attack') + ' is lost.{/}'], 160);
    return pick;
  };
  // an action with no attack roll, on one the creature holds (atk.noRoll: the chuul's tentacles -- SRD 5.1, "One creature grappled by the chuul must succeed on a DC 13 Constitution
  // saving throw or be poisoned for 1 minute. Until this poison ends, the target is paralyzed"): the save and nothing else -- no d20 to hit, so nothing that answers an attack roll is
  // asked or rolled (Protection's prompt, Shield, a false image, a 1 or a 20), and no damage. 11-10, his record of 11-09, his list RULED "fix": the tentacles were a +6 attack for
  // 1d1-1, Protection was asked and a nat 1 read HIT. Its pose and wind-up are the attack's (the chuul's row), and the attack's seams after it (READY, the last-thrown) stand
  Battle.prototype.noRollOn = function* (att, tgt, atk, o) {
    var held = (att.holding || []).indexOf(tgt) >= 0 || !!(tgt.conds.grappled && tgt.conds.grappled.by === att.id) || !!(tgt.conds.restrained && tgt.conds.restrained.by === att.id);
    var head = '{y}' + nameOf(att) + '{/} > {r}' + nameOf(tgt) + '{/}  ' + atk.name + '  {g}(no attack roll: a save){/}';
    if (atk.needsHeld && !held) { this.card([head, '{g}' + nameOf(tgt) + ' is not in its grip: nothing.{/}'], 200); return; }
    var pz = atk.paralyze, why = tgt.dead || tgt.hp <= 0 ? 'down' : !pz ? '' : tgt.conds.paralyzed ? 'paralyzed already' : RU.immuneTo(tgt, 'paralyzed') || RU.immuneTo(tgt, 'poisoned') ? 'cannot be poisoned' : '';
    if (!pz || why) { this.card([head, '{g}' + nameOf(tgt) + ': ' + (why || 'nothing') + '.{/}'], 200); return; }
    var ps = RU.save(tgt, 'con', pz.dc, false, 'poisoned'); // (the save is against being poisoned: the paralysis lasts as long as the poison)
    this.card([head, '{r}' + nameOf(tgt) + '{/}: CON save  ' + RU.saveText(ps) + ' vs DC ' + ps.dc + '  ' + (ps.ok ? '{n}SAVED{/}' : '{p}POISONED and PARALYZED{/} {g}(a CON save at the end of each turn){/}')]);
    if (!ps.ok) { D.sfx('poison'); tgt.conds.poisoned = { paralysis: true }; tgt.conds.paralyzed = { save: 'con', dc: pz.dc, by: att.id, poison: true }; FX.sparkle(tgt, 'moss', 12); }
    yield 30;
  };
  Battle.prototype.attack = function* (att, tgt, atk, o) {
    o = o || {};
    if (D.postures && (att.post || (tgt && tgt.post))) D.postures.blow(this, att, tgt); // (a blow, hit or miss, breaks the striker's posture and its target's -- a defender's never: js/postures.js, 11-10)
    if (!o.oa) this.noteHeard(att); // (the blow gives the square away: SRD 5.1, Hiding -- every swing and shot, the player's or the AI's; 10-01c)
    if (!tgt || tgt.dead || tgt.ethereal) return;
    if (this.thrownLeft(att, atk) <= 0) { this.card(['{o}' + Battle.nm(att, true) + ' has no ' + atk.name.toLowerCase().replace(/^thrown /, '') + ' left to throw.{/}'], 120); return; } // (thrown weapons run out: spendThrow)
    // a two-handed weapon swung (or a bow drawn) with a torch in the other hand: the torch is let fall first, burning at the attacker's feet -- free, as letting go is (10-05, Griz:
    // "two handers holding a torch that drops when they attack"; light.js handsUsed: carried in one hand till then)
    if (att.torch && att.weapon && atk && !atk.spell && (atk === att.weapon || atk.name === att.weapon.name) && (att.weapon.props || []).indexOf('two-handed') >= 0) {
      var ltW = D.light.word(att.torch), twoW = att.weapon.name; D.light.dropTorch(this, att, true); // (twoW: named before the drop -- its regrip (light.js L.regrip) puts the sheet's own weapon back in u.weapon, and the line named Gennet's Dagger as she raised the crossbow: 11-06, his record)
      this.card(['{y}' + nameOf(att) + '{/} lets the ' + ltW + ' fall to take the ' + twoW + ' in both hands.  {g}(it burns where it fell){/}'], 220);
    } else if (att.torch && D.aidark && D.aidark.twoHands(att, atk)) { // (a sheet foe the same: its crossbow, its bow, its greataxe -- js/aidark.js, 11-13)
      var ltF = D.light.word(att.torch); D.light.dropTorch(this, att, true);
      this.card(['{y}' + nameOf(att) + '{/} lets the ' + ltF + ' fall to take the ' + String(atk.name).toLowerCase() + ' in both hands.  {g}(it burns where it fell){/}'], 220);
    }
    // Sanctuary (SRD 5.1): "any creature who targets the warded creature with an attack ... must first make a Wisdom saving throw. On a failed save, the creature must choose a new target or lose the
    // attack" -- the save, then a new target (an AI picks the weakest other foe it can reach; a player's pick is asked) or the attack is lost (10-03; before, a failed save only lost it)
    if (tgt.conds && tgt.conds.sanctuary && G.hostile(att, tgt) && D.magic.sanctuary && !D.magic.sanctuary(this, att, tgt)) {
      var alt = yield* this.sanctuaryNew(att, tgt, atk, o);
      if (!alt) { yield o.oa ? 16 : 24; att.anim = 'idle'; return; }
      tgt = alt;
    }
    if (att.conds && att.conds.sanctuary && D.magic.unward) D.magic.unward(this, att, 'an attack'); // (SRD 5.1 Sanctuary: "If the warded creature makes an attack ... this spell ends" -- 10-03)
    if (att.turn) att.turn.attacked = (att.turn.attacked || 0) + 1; // (it struck at something this turn: a burrower dives after a bite, not after a turn of nothing -- ai.js diveAfter, 10-02)
    if (att.turn && !atk.offhandSwing && !(o && o.oa) && atk.hand !== 'off' && att.weapon && (atk === att.weapon || atk.hand === 'main' || atk.name === att.weapon.name)) att.turn.mainAttacked = true; // (the main hand struck this turn: Battle.bonusHand, 11-21)
    this.spendThrow(att, atk, tgt); // (out of the hand, hit or miss)
    var self = this, melee = !atk.ranged && (!atk.spell || atk.touch), cid = 'atk' + (++this.cardSeq || (this.cardSeq = 1));
    // (the blow's SHORTHAND for the combat log, read each time its card is said, from this blow's own values: who, at whom, hit or miss or critical, and what landed --
    // the card's "= N", or what its parts took where the card is said again with that. js/clog.js CL.atk; 12-02, the log seat)
    if (D.clog) (this.shorts = this.shorts || {})[cid] = function () { return D.clog.atk(self, att, tgt, atk, { res: hit == null ? null : crit ? 'crit' : hit ? 'hit' : 'miss', n: !hit || !atkL ? null : bl ? bl.took - (bl.oil || 0) : dmg + fire + rad + ext + xtra.reduce(function (a, x) { return a + x[0]; }, 0) }); };
    if (Battle.tailWanted(att, tgt)) (this.logTail = this.logTail || {})[cid] = Battle.atkTail(att, tgt, atk, melee); // (the log's: where each stood, 11-05; and how high, a blow of ours too when either is off its ground, 12-11)
    // (one in a claw: its holder striking it keeps its facing -- the held one is in the claw already, and kept on the holder's own corner square the turn swung the claw, and the
    // held one with it, round to that corner; anyone else turns to the claw it is drawn at, Battle.clawSquare. 11-24, his lake fight: the second Pincer at Barley turned the chuul
    // to its own corner and brought him round beside Lymen, "that shielding (lymen) is sus (grappled, positioning)")
    var faceAt = tgt.inClaws ? (tgt.inClaws.by === att.id ? null : Battle.clawSquare(this, tgt)) : tgt;
    if (faceAt) this.turnTo(att, faceTo(att, faceAt));
    // a spell's shot leaves at the height of the cast pose (the spell animation pass, 09-28h): the pose the cast began runs on
    // (o.ride: a blow riding the one before it in one move -- the Grey Road's Sweep the Ring and Covering Volley, 10-08: the row plays once, its second and third blows land on it)
    var posing = !!o.ride || (atk.spell && (att.anim === 'attack' || att.anim === 'cast') && this.t - (att.animT || 0) < (D.spr.duration(att.sheet, att.anim) || 18));
    // (a spell's shot, or a floating weapon sent at its mark, from the cast pose where the sheet has one)
    if (!posing) { att.anim = atk.spell && (!melee || atk.spirit) && D.spr.anim(att.sheet, 'cast') ? 'cast' : 'attack'; att.animT = this.t; }
    // a row of its own for the blow, where the sheet has one (10-01d, the xorn first: Griz, "since this is prototype, go fancy"): the
    // attack's name (claw, bite), and its second and third use in a turn the numbered rows (claw2, claw3: a blow from each of its arms)
    if (!posing && att.anim === 'attack' && atk.name) {
      // (atk.row: a blow that names its row -- Sweep the Ring plays `whirlwind`, 10-08)
      var rk = atk.row || (atk.twin === true && D.spr.twinRow(att) ? 'twinstrike' : String(atk.name).toLowerCase().replace(/[^a-z]/g, '')); // (a TWIN STRIKE blow plays the sheet's `twinstrike` row where it has one: Pyro's pyro_p2, 11-12)
      // (a named weapon plays its sort's row where the sheet has none by its name: GreyFang's Bow +1 is a longbow, and every arrow of his played the
      // `attack` fallback, his sword's slash, till 10-14 -- the show of his sheet found it: longbow 0, attack 26; js/save.js weaponOf carries the kind)
      if (!atk.row && atk.kind && !D.spr.anim(att.sheet, rk) && D.spr.anim(att.sheet, atk.kind)) rk = atk.kind;
      var rt = att.turn || {}, rn = ((rt.rowN = rt.rowN || {})[rk] = (rt.rowN[rk] || 0) + 1);
      var rw = rn > 1 && D.spr.anim(att.sheet, rk + rn) ? rk + rn : rk;
      if (rk && D.spr.anim(att.sheet, rw)) att.anim = rw;
      else if (rn > 1 && D.spr.anim(att.sheet, 'attack' + rn)) att.anim = 'attack' + rn; // (a sheet's attack2: the second blow of a turn where no row is named for the weapon -- Extra Attack, or the blow after an Action Surge: Barley's FlailOverhead, ART-75, 10-20)
      // (THE PIKE RANK's thrust, 11-20 -- Soldiering, js/features.js: a trained piker's pike through a set shield wall, or its thrust when the wall pushes, plays the sheet's
      // `pikerank` row where it has one -- the pike trooper's, trooperpike_p2: over the shoulders of the rank in front)
      if (melee && D.spr.anim(att.sheet, 'pikerank') && D.features && D.features.pikeThrough && D.features.pikeThrough(att, atk) && ((o && o.pikeRank) || (G.dist(att, tgt) > 5 && G.los(att, tgt).wall))) att.anim = 'pikerank';
      // (Surprise Attack's blow: a foe with it, its first melee blow of round one, plays its ambush row -- the bugbears' sheets, 10-07)
      if (att.surprise && this.round === 1 && melee && rn === 1 && Battle.caught(tgt, att) && D.spr.anim(att.sheet, 'ambush')) att.anim = 'ambush'; // (on one it surprised: Battle.caught, 11-10)
      // (aloft, a blow's flying row where the sheet has one -- the wyvern's `airattack`, `airsting`: its ground rows with the legs cut off, 11-15, Griz at the parade:
      //  "see if the wyvern cutter needs attacks while in flight and if it can cut off the legs on the attacks and use those")
      if (G.aloft(att) && D.spr.anim(att.sheet, 'air' + att.anim)) att.anim = 'air' + att.anim;
      // (clinging to a face, a melee blow plays the sheet's `clingbite` row where it has one -- the giant spider's Bite on the wall, art-wanted 118, 12-09: the row is drawn on the face,
      //  turned to it, as the cling row is, js/ui.js UI.clingAt; a Web or a spell keeps the attack row's, and a sheet with no such row plays the attack as before)
      if (melee && att.hang && att.hang.face && att.hang.foot && G.hanging(att) && att.anim === 'attack' && D.spr.anim(att.sheet, 'clingbite')) att.anim = 'clingbite';
      // (Martial Advantage's blow: the drilled lunge where the sheet has one, a melee blow while an ally who can act stands by the target and the
      // turn's Martial Advantage is unspent -- hit or miss, the drill shows either way; its dice are the hit's, below. The hobgoblins' sheets, 10-07)
      if (att.martial && melee && !(att.turn && att.turn.martialUsed) && D.spr.anim(att.sheet, 'martial') && this.units.some(function (w) { return w !== att && w.side === att.side && G.standing(w) && RU.canAct(w) && RU.allyNear(w, tgt); })) att.anim = 'martial';
      // (the panther's Pounce, SRD 5.1, 12-19: a claw that has moved 20 ft or more first plays the sheet's `pounce` row, the leap -- atk.proneMoved, below; the save is the knockdown's)
      if (atk.proneMoved && melee && att.turn && (att.turn.moved || 0) >= atk.proneMoved && D.spr.anim(att.sheet, 'pounce')) att.anim = 'pounce';
      // (the Harbinger's Pounce, 10-08: the first melee blow of a turn he has moved 20 ft or more is the leap -- his `pounce` row, the hit on its frame 6 (the row's `release`, below);
      // js/traits.js lands it; the mirror ripple runs over him as he leaves the ground)
      if (att.pounce && melee && att.turn && !att.turn.pounceTried && (att.turn.moved || 0) >= (att.pounce.min || 20) && D.spr.anim(att.sheet, 'pounce')) {
        att.turn.pounceTried = true; att.anim = 'pounce';
        if (D.ripple) D.ripple(att, { region: 'body' });
      }
    }
    // (the row this blow plays, marked so js/ui.js plays it ONCE and goes back to idle -- 11-21, the shows-notes seat: a blow's row missing from ui.js's list of once-rows
    // looped for as long as the blow held it, so one swing drew twice or three times; Griz at the show doors: "looks like he's taking two swings, is that two attacks or one
    // attack animation issue?" -- Talmok's greataxe, the scout's and the crossbowman's shoot, the trooper's throw, the werewolf's claws)
    if (!posing) att.blowRow = att.anim;
    if (atk.smother) att.smotherAt = tgt.id; // (the rug lunges at the one it smothers as its row plays: js/constructs.js C.look, 11-26)
    // (a blow from a row that names its release frame -- the goblin's shortbow, 10-07: the arrow leaves as the bow hand opens, not 10 ticks in; and since 10-08 a melee row's too,
    // the Harbinger's pounce landing on its frame 6. A melee row with no release still strikes 10 ticks in)
    var rel = !atk.spell && D.spr.anim(att.sheet, D.spr.inHand(att, att.anim)), relT = rel && rel.release != null ? Math.ceil(rel.release * 60 / (rel.fps || 8)) : 0;
    if (o.ride) yield 4; // (riding the blow before it: no new wind-up)
    // (on the release frame at every pace -- RULED 10-15, Griz: "Arrow timing to the grid lane please"; the hobgoblin seat's find: the wait to it was stretched by the pace (step) while
    // the row plays on the unstretched clock, so an AI's arrow left a frame late -- the hobgoblin's on its 6th, not its 5th. Battle.unpace asks for the wait the pace will stretch back)
    else if (!o.oa) yield atk.spell && !melee ? Math.max(4, Math.round((D.spr.duration(att.sheet, att.anim) || 18) * 0.55) - (this.t - att.animT)) : relT ? this.unpace(Math.max(4, relT - (this.t - att.animT))) : 10;
    if (!melee) { FX.projectile(att, tgt, atk.fx || 'bolt'); yield { fx: 1 }; }
    if (atk.noRoll) { yield* this.noRollOn(att, tgt, atk, o); yield o.oa ? 16 : 24; att.anim = 'idle'; return; } // (no attack roll: the chuul's tentacles -- Battle.noRollOn)
    var los = G.los(att, tgt), cover = melee && G.dist(att, tgt) <= 5 ? 0 : los.cover;
    if (melee && cover && los.wall && D.features && D.features.pikeThrough && D.features.pikeThrough(att, atk)) cover = 0;
    if (D.features && D.features.wallShot) D.features.wallShot(att, tgt, atk, melee); // (a missile at a set shield wall: its count of rounds under fire -- js/features.js, 11-20) // (Soldiering's pike rank: a pike strikes through the wall at no penalty -- js/features.js, 11-20)
    if (cover < 2 && D.traditions && D.traditions.ringCover(att, tgt)) cover = 2; // (the Drystone's ring, from melee too: a blow from outside it -- js/traditions.js, 2027-01-02)
    if (!melee && tgt.hcover && cover < 2) cover = 2; // (the Snoot's headless field, js/headless.js: one who holds his walls is behind half cover from every shot -- SRD 5.1 Cover, 11-14)
    if (!melee && !atk.spell && cover === 2 && D.features && D.features.breathOn && D.features.breathOn(att)) cover = 0; // (Held Breath, a feat of ours: half cover ignored -- 10-30)
    if (att.conc && att.conc.id === 'calledtoaccount' && D.magic.accountedBy && G.hostile(att, tgt)) { var acT0 = D.magic.accountedBy(this, att); if (acT0 && acT0 !== tgt) D.magic.endConc(this, att, 'an attack at another'); } // (Called to Account ends: 10-30)
    var ac = RU.ac(tgt, att) + cover, e = RU.edges(att, tgt, atk);
    if (att.conds.upAdv && !atk.spell) delete att.conds.upAdv; // (the Threshing Floor's rise: its advantage on this, the first blow -- RU.startTurn, 10-30)
    // Follow-Through's WIDE SWING (a feat of ours, 10-30 -- js/features.js): this heavy melee blow; after one that missed, this one at disadvantage
    var wide = !!(att.conds.wideSwing && melee && !atk.spell && (atk.props || []).indexOf('heavy') >= 0); if (wide) delete att.conds.wideSwing;
    if (att.conds.wideMiss && !atk.spell) { delete att.conds.wideMiss; e.dis.push('wide swing'); e.net = e.adv.length && !e.dis.length ? 1 : e.dis.length && !e.adv.length ? -1 : 0; }
    // the Hunter's Defensive Tactics (ranger 7; js/classes.js u.hunterDef): Escape the Horde -- an opportunity attack against it is at
    // disadvantage; Multiattack Defense -- once a creature has hit it, that one's later attacks this turn meet AC +4
    if (o.oa && !o.answer && tgt.hunterDef === 'horde') { e.dis.push('escape the horde'); e.net = e.adv.length && !e.dis.length ? 1 : e.dis.length && !e.adv.length ? -1 : 0; }
    // the Grey Road (ours, 10-08; js/features.js): GIVE GROUND's shot -- out of its reach, his next bow shot at that one before his next turn ends has advantage;
    // COVERING VOLLEY's arrow -- one it hit attacks at disadvantage, once, before the archer's next turn (conds.covered, gone at his turn's start)
    if (!melee && !atk.spell && att.gaveGround && att.gaveGround.on === tgt.id) { if (this.round <= att.gaveGround.till) { e.adv.push('gave ground'); e.net = e.adv.length && !e.dis.length ? 1 : e.dis.length && !e.adv.length ? -1 : 0; } delete att.gaveGround; }
    if (att.conds.covered && !atk.save) { e.dis.push('covered'); e.net = e.adv.length && !e.dis.length ? 1 : e.dis.length && !e.adv.length ? -1 : 0; delete att.conds.covered; }
    var madAC = tgt.hunterDef === 'multiattack' && tgt.madHit && tgt.madHit[att.id] === this.round + ':' + (this.active ? this.active.id : '-') ? 4 : 0;
    ac += madAC;
    // Fighting Style: Protection (SRD 5.1: "When a creature you can see attacks a target other than you that is within 5 feet of you, you can use
    // your reaction to impose disadvantage on the attack roll. You must be wielding a shield." -- 10-06, the Pocket DM's maker picks it)
    if (!atk.save && e.net >= 0) {
      // (or a Mascot Tank's BODYGUARD, 6th, the same without the shield: js/mpmon.js `bodyguard`, 10-06 night)
      // NOT WHILE A READY IS HELD (RULED 11-24, Griz, on his 11-23 gnolls fight, where SHIELD THEM spent the reaction Lymen's readied Longsword waited on and two gnolls then
      // walked up to him unanswered: "should we not let it fire when readied instead? Check which position locations allow the protection, leave the coverage SRD"): one who holds a
      // Ready is not asked -- the reaction is the Ready's. WHERE THEY STAND (the same word): the SRD's coverage as it was (the target within 5 ft of the protector, the attacker seen,
      // no facing; the diagonal a square, as every reach on the grid), but one in a claw is measured from the claw it is drawn in (Battle.clawSquare), not the holder's corner square
      // it is kept on -- his 11-23 lake fight: the chuul's first Pincer took Barley from 15 ft off into its own corner square, 5 ft from Lymen, and the second Pincer asked Lymen to
      // shield him ("that shielding (lymen) is sus (grappled, positioning)"). A protector held in a claw shields from his claw too (grappled, restrained: a reaction is still his)
      var protD = function (w) { var a = Battle.clawSquare(self, w), b = Battle.clawSquare(self, tgt); return G.dist(w, tgt, a.x, a.y, b.x, b.y); };
      var prot = this.units.filter(function (w) { return w !== tgt && w !== att && w.side === tgt.side && ((w.style === 'protection' && w.src && w.src.equip && w.src.equip.shield) || w.bodyguard) && w.reaction > 0 && !w.ready && G.standing(w) && RU.canAct(w) && protD(w) <= 5 && M16().sees(self, w, att); })[0];
      if (prot) {
        var pz = byAI(prot) ? true : yield { prompt: { who: prot, title: prot.name + ': ' + (prot.bodyguard ? 'BODYGUARD?' : 'PROTECTION?'), lines: [nameOf(att) + ' attacks ' + nameOf(tgt) + (atk.name ? ' (' + atk.name + ')' : '') + '. ' + (prot.bodyguard ? 'Step in the way' : 'The shield in the way') + ': the roll at disadvantage? (the reaction)'], opts: [{ label: prot.bodyguard ? 'STEP IN' : 'SHIELD THEM', value: true }, { label: 'NOT NOW', value: false }] } }; // (the blow named: his lake fight's ask came up with the first Pincer's card still on screen and read as shielding a blow already landed)
        if (pz) { prot.reaction = 0; D.sfx('bump'); FX.ring(tgt, 'silver', 18); e.dis.push('protection'); if (prot.bodyguard && D.spr.anim(prot.sheet, 'guard')) { prot.anim = 'guard'; prot.animT = this.t; } e.net = e.adv.length && !e.dis.length ? 1 : e.dis.length && !e.adv.length ? -1 : 0; }
      }
    }
    // a Wind Wall between them (js/walls.js): an arrow, a bolt, a thrown weapon is torn upward and misses
    if (D.walls && D.walls.shellTurns(this, att, tgt, atk)) { this.card([(att.side === 'foe' ? '{r}' + shortName(att) + '{/}' : '{y}' + att.name + '{/}') + ': the blow meets the Antilife Shell and goes nowhere.']); D.sfx('bump'); yield 20; att.anim = 'idle'; return; }
    if (D.walls && D.walls.windStops(this, att, tgt, atk)) { this.card([(att.side === 'foe' ? '{r}' + shortName(att) + '{/}' : '{y}' + att.name + '{/}') + ': ' + (atk.name || 'the shot') + ' -- the wind wall tears it upward.  {g}MISS{/}']); D.sfx('miss'); yield 20; att.anim = 'idle'; return; }
    // a Globe of Invulnerability (SRD 5.1, js/grimoire.js M.globed): a spell of its level or lower, cast from outside it, "can target creatures and
    // objects within the barrier, but the spell has no effect on them" -- a spell attack at one inside it goes nowhere (no roll, no damage, no rider)
    if (atk.spell && D.magic.globed && D.magic.globed(this, att, tgt, atk.level)) { this.card([(att.side === 'foe' ? '{r}' + shortName(att) + '{/}' : '{y}' + att.name + '{/}') + ': ' + (atk.name || 'the spell') + ' -- it breaks on the globe about ' + nameOf(tgt) + ' and does nothing.  {c}NO EFFECT{/}']); D.sfx('bump'); yield 20; att.anim = 'idle'; return; }
    if (att.side === 'foe' && att.conds.hidden) delete att.conds.hidden; // a foe that strikes from hiding is seen (the gricks)
    this.endInvis(att, 'the attack'); // (Invisibility: the swing has its advantage, then the spell is gone)
    // false images (Mirror Image -- Willem's, a wizard's -- Mislead's double, the Doubling): a d20 says whether the blow goes at an image (3: 6+, 2: 8+, 1: 11+), at AC 10 + DEX.
    // The cloaker's duplicates are the SRD's Phantasms (11-03, Griz: "SRD except for script and easter egg" -- the deep gallery's story cloaker too, whose images took blows at AC 12
    // inside Aurdin's Light): gone the moment it stands in bright light (magic.js M.dupesLit); "that creature rolls randomly to determine whether it targets the cloaker or one of the
    // duplicates" -- a die of one side more than the duplicates, its 1 the cloaker (M.dupeRoll); "A duplicate has the cloaker's AC". Neither fools one who can't see the target or
    // has it in its blindsight or truesight (M.imagesFool -- the SRD's words for both, Phantasms and Mirror Image)
    var dupes = !!(tgt.images > 0 && D.magic.dupesUp && D.magic.dupesUp(tgt)), imgSay = '';
    if (dupes && D.magic.dupesLit(this, tgt)) dupes = false;
    if (tgt.images > 0 && !atk.save && (!(dupes || tgt.conds.mirrorImage) || !D.magic.imagesFool || D.magic.imagesFool(this, att, tgt))) {
      var nI = Math.min(3, tgt.images), need = dupes ? 2 : [0, 11, 8, 6][nI], id20 = D.d(dupes ? nI + 1 : 20);
      if (id20 >= need) {
        var ir = RU.d20(e.net), itot = ir.pick + atk.atk, iac = dupes ? ac : 10 + D.mod(tgt.abil.dex), ihit = ir.pick === 20 || (ir.pick !== 1 && itot >= iac);
        if (ihit) tgt.images--;
        if (ihit && D.features && D.features.rimeDouble) D.features.rimeDouble(this, att, tgt); // (the Rimeglass: the double breaks to rime)
        D.sfx(ihit ? 'hit' : 'miss'); FX.sparkle(tgt, 'violet', 14);
        // (both dice and the reasons, as the attack's own card shows them: a frightened roper's bite at one of Willem's images showed one d20 and no "dis", 10-02, Griz: "please fix card")
        var iwhy = (e.adv.length ? '  {n}adv: ' + e.adv.join(', ') + '{/}' : '') + (e.dis.length ? '  {o}dis: ' + e.dis.join(', ') + '{/}' : '');
        this.card(['{y}' + nameOf(att) + '{/} > {r}' + nameOf(tgt) + '{/}  ' + atk.name, (dupes ? 'd' + (nI + 1) + ' ' + id20 + ': {p}a duplicate{/}' : 'd20 ' + id20 + ' vs ' + need + ': {p}a false image{/}') + '  d20 ' + (ir.rolls.length > 1 ? RU.fmtRolls(ir.rolls) + '>' : '') + ir.pick + ' ' + RU.sign(atk.atk) + ' = ' + itot + ' vs AC ' + iac + '  ' + (ihit ? '{n}the ' + (dupes ? 'duplicate' : 'image') + ' bursts{/} (' + tgt.images + ' left)' : '{g}MISS{/}') + iwhy], 300, cid);
        yield o.oa ? 16 : 26; att.anim = 'idle'; return;
      }
      // (the die that went at the one that is there, said on the blow's own line: his inn yard of 11-30 06:44:45, R2 -- Willem's three images up, Lymen's swing printed no image
      // roll at all and the readers took the spell for doing nothing; the play records lane's 12-02 evening list, item 3, the fixes seat fixes-1202b)
      imgSay = '  {p}' + (dupes ? 'd' + (nI + 1) + ' ' + id20 + ': not a duplicate' : 'd20 ' + id20 + ' vs ' + need + ': not an image') + '{/}';
    }
    if (tgt.conds.helped && tgt.conds.helped.side === att.side) delete tgt.conds.helped; // help is spent on the first swing
    // the one-shot marks, spent by this roll: Guiding Bolt's glow on the target, Vicious Mockery on the attacker, True Strike
    if (tgt.conds.guided) delete tgt.conds.guided;
    if (D.traditions) D.traditions.spendTold(att, tgt); // (Tell the Others, the Open Question's 6th: js/traditions.js)
    if (att.conds.mocked) delete att.conds.mocked;
    if (att.conds.trueStrike && att.conds.trueStrike.ready && att.conds.trueStrike.at === tgt.id) { delete att.conds.trueStrike; if (att.conc && att.conc.id === 'truestrike') D.magic.endConc(this, att, 'the swing'); } // (True Strike: the first attack roll at it on the next turn -- advantage, and the spell is spent: rules.js edges, magic.js startTurn)
    var sacred = att.conds.sacred && !atk.spell ? att.conds.sacred.atk : 0; // (Sacred Weapon: the weapon he holds, a bow as well as a blade -- SRD 5.1; 10-06, it was melee only)
    var baneR = att.conds.baned ? D.d(4) : 0;
    var r = RU.d20(e.net, att), nat = r.pick, bless = att.conds.blessed ? D.d(4) : 0, pen = (e.pen || 0) - baneR, total = nat + atk.atk + bless + sacred + pen;
    if (baneR && !e.pen) e.penWhy = 'bane';
    var critAt = att.crit || 20;
    var hit = nat === 20 || (nat !== 1 && total >= ac)
      || !!(atk.autoHitHeld && tgt.conds.restrained && tgt.conds.restrained.by === att.id) // the cloaker's bite on the one it has engulfed
      || !!(this.show && (att.show || tgt.show)); // the show (js/show.js, the test ground): every blow at or from the creature on show lands, so every row plays
    // a bard's dice (js/features.js): Bardic Inspiration turns a miss, Cutting Words a hit
    if (!hit && nat !== 1 && att.conds.inspired && D.features) { var bi = D.features.inspire(att, ac - total); if (bi) { total += bi; pen += bi; hit = total >= ac; } }
    // Fortune's Due (a feat of ours, 10-30 -- js/features.js F.fortuneAtk): a miss the Dues could turn, asked of the player after the d20 (an AI-run hero's by the save's rule)
    var dueA = 0; if (!hit && nat !== 1 && D.features && D.features.fortuneAtk) { dueA = yield* D.features.fortuneAtk(this, att, ac - total, total, ac); if (dueA) { total += dueA; hit = total >= ac; } }
    if (hit && nat !== 20 && D.features) { var cw = D.features.cutting(this, att, tgt, total - ac); if (cw) { total -= cw; pen -= cw; hit = total >= ac; } }
    // the Hand on the Neck (the Window, Kat's domain: js/features.js): the glass takes the first blow that would land -- rolled again,
    // and the second roll stands
    var glass = '';
    if (hit && tgt.conds.glassHand && G.hostile(att, tgt)) {
      delete tgt.conds.glassHand;
      var r2 = RU.d20(e.net, att); nat = r2.pick; total = nat + atk.atk + bless + sacred + pen;
      hit = nat === 20 || (nat !== 1 && total >= ac);
      glass = '  {p}the glass takes it: again, d20 ' + nat + ' = ' + total + '{/}';
    }
    var crit = hit && (nat >= critAt || (((tgt.hp <= 0 && !tgt.dead) || tgt.conds.paralyzed || tgt.conds.asleep) && G.dist(att, tgt) <= 5) // (SRD 5.1, paralyzed and unconscious: ANY attack that hits from within 5 ft -- a spell's, a bow's -- not the melee alone, 10-05: Aurdin's Scorching Ray beside a troll lying at 0)
      || (att.assassinate && tgt.conds.surprised)); // Assassinate: any hit on one caught unaware is a critical (the SRD's Assassin, a foe; the Cutthroat's Opening Cut that did the same gave way to Stab Debut, 10-29)
    var rivets = crit && tgt.critProof; if (rivets) crit = false; // (SRD 5.1, Adamantine Armor: "any critical hit against you becomes a normal hit" -- the Game Show's Rivet Job, deep16/js/supplies.js, 10-07)
    var head ='{y}' + nameOf(att) + '{/} > {r}' + nameOf(tgt) + '{/}  ' + atk.name + (atk.twin === true /* (a TWIN STRIKE blow; a foe's `twin: 'spear'` names its other attack -- data/foes.js the gnoll, 11-12, his record: "Thrown Spear (twin strike: a swing and the bonus)") */ ? ' {c}(twin strike: ' + (atk.twinPay === 'swings' ? 'two swings' : 'a swing and the bonus') + '){/}' : '') + (o.ready ? ' {c}(readied){/}' : ''); // (readied: the Ready action's strike, sprung -- readyHook, 10-02)
    var line = 'd20 ' + (r.rolls.length > 1 ? RU.fmtRolls(r.rolls) + '>' : '') + nat + ' ' + RU.sign(atk.atk) + (bless ? ' {y}+' + bless + ' bless{/}' : '') + (sacred ? ' {y}+' + sacred + ' sacred{/}' : '') + (pen ? ' {o}' + pen + ' ' + e.penWhy + '{/}' : '') + (dueA ? ' {y}+' + dueA + ' fortune\'s due{/}' : '') + ' = ' + total + '  vs AC ' + RU.ac(tgt, att) + (RU.ac(tgt) > RU.ac(tgt, att) ? ' {c}(not from its wall\'s front: no +2){/}' : '') /* (the +2 the front's: js/features.js F.wallFronts, 11-26) */ + (cover ? ' {c}+' + cover + ' cover{/}' : '') + (madAC ? ' {c}+4 multiattack defense{/}' : '') + glass + (rivets ? '  {c}RIVETS: not a critical{/}' : '') + imgSay;
    var why = (e.adv.length ? '  {n}adv: ' + e.adv.join(', ') + '{/}' : '') + (e.dis.length ? '  {o}dis: ' + e.dis.join(', ') + '{/}' : '') + ((r2 || r).lucky ? '  {y}lucky: a 1 rolled again{/}' : ''); // (the halfling's Lucky, rules.js RU.d20 -- 11-14)
    // Shield: Aurdin's reaction, +5 AC against this and every attack till his turn (a class NPC's too, 09-28: it takes it whenever
    // the +5 turns the blow; one run by the AI never asks)
    if (hit && nat !== 20 && tgt.reaction > 0 && !tgt.conds.shield && RU.canAct(tgt) && (tgt.known || []).indexOf('shield') >= 0 && slotFor(tgt, 1) && total < ac + 5 && (!tgt.guest || tgt.classAI)) {
      this.card([head, line + why], 300, cid);
      var yes = byAI(tgt) ? true : yield { prompt: { who: tgt, title: tgt.name + ': SHIELD?', lines: ['The ' + total + ' would hit AC ' + ac + '.', '+5 AC makes it ' + (ac + 5) + ': a miss. (a level-' + slotFor(tgt, 1) + ' slot, the reaction' + (tgt.ready ? ': ' + Battle.readyGone(tgt.ready) : '') + ')'], opts: [{ label: 'CAST SHIELD', value: true }, { label: 'TAKE IT', value: false }] } }; // (a ready held: it waits on that reaction -- 12-05, readyLetGo)
      if (yes) {
        var sl = slotFor(tgt, 1); tgt.slots[sl - 1]--; tgt.reaction = 0; tgt.conds.shield = true;
        if (tgt.ready) this.readyLetGo(tgt, 'the reaction went to Shield');
        FX.ring(tgt, 'glow', 50); D.sfx('buff');
        if (D.spr.anim(tgt.sheet, 'defend')) { tgt.anim = 'defend'; tgt.animT = this.t; } // (a sheet's Defend row as the barrier goes up: Aurdin's ART-72, 10-18)
        else if (D.spr.anim(tgt.sheet, 'castup')) { tgt.anim = 'castup'; tgt.animT = this.t; } // (or its gesture for a spell aimed at no one creature: the General's Hand Weave, 11-10)
        ac += 5; hit = false; crit = false;
        line += '  {c}SHIELD +5{/}';
        if (D.traditions) D.traditions.lay(this, tgt); // (the Drystone: a Shield lays a course -- js/traditions.js, 2027-01-02)
      }
    }
    // the SHIELD GUARDIAN's Shield (SRD 5.1, its reaction: "When a creature makes an attack against the wearer of the guardian's amulet, the guardian grants a +2 bonus to the
    // wearer's AC if the guardian is within 5 feet of the wearer"): taken as Parry is, when the +2 turns the blow (js/constructs.js C.shieldFor; the grid seat 12-02)
    var sgd = hit && nat !== 20 && D.constructs && D.constructs.shieldFor ? D.constructs.shieldFor(this, tgt) : null;
    if (sgd && total < ac + 2) { D.constructs.shieldUp(this, sgd, tgt); ac += 2; hit = false; crit = false; line += '  {c}THE SHIELD GUARDIAN +2{/}'; }
    // Parry (the Bandit Captain, SRD 5.1: "The captain adds 2 to its AC against one melee attack that would hit it. To do so, the captain must see the attacker and be
    // wielding a melee weapon." -- a reaction, taken when the +2 turns the blow: a natural 20 is not turned, AC does not make it a miss; 10-02)
    if (hit && nat !== 20 && melee && tgt.parry && tgt.reaction > 0 && RU.canAct(tgt) && !tgt.conds.disarmed && total < ac + tgt.parry && D.magic.seeWhy(this, tgt, att).ok && G.los(tgt, att).clear) {
      tgt.reaction = 0; FX.ring(tgt, 'silver', 26); D.sfx('bump');
      // (the sheet's `parry` row, where it has one, as TURN IT ASIDE plays it below -- Hask's hask_p2, 11-21: the art desk's Parry, the bar brought up across
      // the body; till then the reaction turned the blow with no pose. Skell's bandit_p1 and the Bandit Captain's hask_p0 have none)
      if (D.spr.anim(tgt.sheet, 'parry')) { tgt.facing = D.spr.facingFor(att.x - tgt.x, att.y - tgt.y); tgt.anim = 'parry'; tgt.animT = this.t; }
      ac += tgt.parry; hit = false; crit = false;
      line += '  {c}PARRY +' + tgt.parry + '{/}';
    }
    // TURN IT ASIDE (the Grey Road, 3; ours, 10-08 -- Griz: "Turn it aside is good"): a Grey Road ranger within 5 ft of the one attacked, holding a
    // melee weapon and seeing the attacker, adds his WIS to its AC against the blow -- his reaction, taken when it turns the hit (js/features.js F.turnAside)
    if (hit && nat !== 20 && D.features && D.features.turnAside) {
      var ta = D.features.turnAside(this, att, tgt, atk, total, ac);
      if (ta && (byAI(ta.w) || ta.w.ally || (yield { prompt: { who: ta.w, title: ta.w.name + ': TURN IT ASIDE?', lines: [nameOf(att) + "'s " + total + ' would hit ' + nameOf(tgt) + ' (AC ' + ac + ').', '+' + ta.bonus + ' AC makes it ' + (ac + ta.bonus) + ': a miss. (the reaction)'], opts: [{ label: 'TURN IT', value: true }, { label: 'LET IT LAND', value: false }] } }))) {
        ta.w.reaction = 0; FX.ring(tgt, 'silver', 22); D.sfx('bump');
        if (D.spr.anim(ta.w.sheet, 'parry')) { ta.w.facing = D.spr.facingFor(att.x - ta.w.x, att.y - ta.w.y); ta.w.anim = 'parry'; ta.w.animT = this.t; }
        ac += ta.bonus; hit = false; crit = false;
        line += '  {c}' + shortName(ta.w).toUpperCase() + ' TURNS IT ASIDE +' + ta.bonus + '{/}';
      }
    }
    // STAND IN (a feat of ours, 10-30 -- js/features.js F.standIn): a friend beside the one hit leans in and takes it, and the blow meets the friend's own AC (no one moves, 10-31)
    if (hit && G.hostile(att, tgt) && D.features && D.features.standIn) {
      var stw = yield* D.features.standIn(this, att, tgt, total, nat);
      if (stw) { line += '  {c}' + nameOf(stw).toUpperCase() + ' STANDS IN (AC ' + RU.ac(stw, att) + '){/}'; tgt = stw; ac = RU.ac(stw, att); hit = nat === 20 || (nat !== 1 && total >= ac); if (!hit) crit = false; }
    }
    D.sfx(crit ? 'crit' : hit ? 'hit' : 'miss');
    this.card([head, line + '  ' + (crit ? '{y}CRITICAL{/}' : hit ? '{n}HIT{/}' : '{g}MISS{/}') + why], 300, cid);
    if (this.flying && this.flying.u === att && this.flying.atk === atk) this.flying.hit = hit; // (where a thrown weapon lands: Battle.landThrow)
    o.struck = hit ? tgt : null; // (the one this blow hit, for READY's "a friend strikes a foe": the attack's seam below reads it -- 11-13)
    // (the card said after the blow's own: the attack's card is re-carded in place with its damage below, and a re-carded card goes to the log's foot -- so said here, the found
    // line read above the blow that found her, under the last MISS. 11-06, his 21:43:45Z R2 the Crawler, read by the lanes desk. foundTxt: said where the blow's card is done)
    var foundTxt = null;
    if (hit && tgt.conds.hidden && tgt.hp > 0) { delete tgt.conds.hidden; delete tgt.hidTotal; foundTxt = '{o}' + nameOf(tgt) + ' is found by the blow: no longer hidden.{/}  {g}(a hit tells where you are; hiding is not invisibility -- RULED 10-04){/}'; } // (10-04 night, Griz: "lose stealth on successful hit")
    if (!hit) {
      if (D.features && D.features.dueGain) D.features.dueGain(att); // (Fortune's Due: a miss, a Due -- js/features.js, 10-30)
      if (wide) att.conds.wideMiss = true; // (the WIDE SWING missed: the next attack this turn at disadvantage)
      // a natural 1 at a darkmantle riding one of ours (10-01, RULED, Griz: "if SRD says nothing about hurting ally, only hurt ally on natural 1 (ignoring
      // bonuses)" -- the SRD says nothing): the blow lands on the one it rides instead -- the weapon's damage, no critical, no riders (invented.json)
      var host = tgt.riding && tgt.attached && tgt.master;
      if (nat === 1 && host && G.standing(host) && !G.hostile(att, host) && atk.dice) {
        var hd = RU.damage(atk.dice, atk.mod || 0, {});
        D.sfx('hit'); FX.float('OOF', host, D.PAL.ramps.fire[2]);
        this.card(['{o}A natural 1:{/} the blow meant for ' + Battle.theWord(tgt) + ' lands on ' + nameOf(host) + '.  ' + atk.dice + RU.sign(atk.mod || 0) + ' ' + RU.fmtRolls(hd.rolls) + ' = {r}' + hd.total + '{/} ' + (atk.type || '')], 320);
        this.hurt(host, hd.total, atk.type, { magic: !!(atk.magic || atk.spell) });
        yield o.oa ? 16 : 30; att.anim = 'idle'; return;
      }
      if (o.onMiss) o.onMiss(tgt); FX.float('MISS', tgt, D.PAL.ramps.silver[5]);
      if (nat >= 15 && !atk.spell) this.doorWard(tgt); // (the Door-Shield: a miss it could have caused)
      yield o.oa ? 16 : 24; att.anim = 'idle';
      if (D.features && D.features.answerBack) yield* D.features.answerBack(this, att, tgt, atk, melee); // (the Path of the Sand, 6)
      return;
    }
    if (atk.noDamage) { if (foundTxt) this.card([foundTxt], 200); if (o.onHit) o.onHit(tgt, crit); if (atk.intoxicate) yield* this.intoxicate(att, tgt); if (atk.smother && D.constructs) yield* D.constructs.take(this, att, tgt, atk); yield o.oa ? 18 : 26; att.anim = 'idle'; return; } // (atk.smother: the rug's grip, no damage on the hit -- js/constructs.js, 11-26) // (a throw that only lands: the oil flask unlit coats, js/oil.js -- 10-05)
    // Rock Catching (the stone giant, SRD 5.1: "If a rock or similar object is hurled at the giant, the giant can, with a successful DC 10 Dexterity saving throw, catch the missile and take
    // no bludgeoning damage from it" -- a trait, not a reaction: every rock, as often as they come; data/foes.js `rockCatch`, the DC): a hurled rock (a giant's Rock, `hurled`) that hits one
    // who has it is caught on the save -- no damage, and nothing the blow carries (a caught rock knocks no one down: the seat's reading, 10-08); she turns to the thrower and her CATCH row
    // plays, the rock in her hand (built 10-08, Griz: "make the unnecessary rock catch animation"; the grid's rules §2.7 -- only a giant against a giant ever throws one at her). A miss
    // is not asked: it does nothing either way
    if (tgt.rockCatch && atk.hurled && !atk.spell && !tgt.dead && tgt.hp > 0) {
      var rcs = RU.save(tgt, 'dex', tgt.rockCatch);
      this.card(['{r}' + nameOf(tgt) + '{/}: DEX save  ' + RU.saveText(rcs) + ' vs DC ' + rcs.dc + '  ' + (rcs.ok ? '{n}CAUGHT{/}  {g}(Rock Catching: no damage){/}' : '{o}NOT CAUGHT{/}')], 300);
      if (rcs.ok) {
        this.turnTo(tgt, faceTo(tgt, att));
        if (D.spr.anim(tgt.sheet, 'catch')) { tgt.anim = 'catch'; tgt.animT = this.t; }
        D.sfx('bump'); FX.float('CAUGHT', tgt, D.PAL.ramps.silver[5]);
        if (foundTxt) this.card([foundTxt], 200);
        yield o.oa ? 18 : Math.max(26, (D.spr.duration(tgt.sheet, 'catch') || 0) + 4); att.anim = 'idle';
        return;
      }
      yield 16;
    }
    // damage
    if (tgt.hunterDef === 'multiattack') { (tgt.madHit = tgt.madHit || {})[att.id] = this.round + ':' + (this.active ? this.active.id : '-'); } // (Multiattack Defense: that one meets +4 AC for the rest of the turn)
    var dice = att.swarm && atk.halfHP && att.hp <= att.maxhp / 2 ? atk.halfHP : atk.dice; // a swarm at half its hit points bites for less
    // (holdOnly -- the roper's tendril, the grab: "1d1 - 1 = 0", no damage in the SRD -- is no die to double on a critical: 12-19, the grid seat, his record of the Roper card
    // 12-10 21:44:55Z R1, "1d1-1 [1,1]-1 = 1 bludgeoning" and then a concentration save; the plain hits printed 0)
    var dr = RU.damage(dice, atk.mod, { crit: crit && !atk.holdOnly, gwf: atk.gwf }), dmg = dr.total, parts = [dice + RU.sign(atk.mod) + ' ' + RU.fmtRolls(dr.rolls) + RU.sign(atk.mod) + ' = ' + dr.total + ' ' + atk.type];
    // Savage Attacks (the half-orc, SRD 5.1): a melee critical rolls one of the weapon's dice once more
    if (crit && melee && att.savage && /d/.test(dice)) { var sv0 = D.roll('1' + String(dice).replace(/^\d*/, '')); dmg += sv0.total; parts.push('{o}savage +' + sv0.total + '{/}'); }
    // Brutal Critical (the barbarian, 9; SRD 5.1): the same, once more (two at 13, three at 17). Fists have no die: nothing to add
    if (crit && melee && att.cls === 'barbarian' && att.lvl >= 9 && /d/.test(dice)) { var bc9 = D.roll((att.lvl >= 17 ? 3 : att.lvl >= 13 ? 2 : 1) + String(dice).replace(/^\d*/, '')); dmg += bc9.total; parts.push('{o}brutal +' + bc9.total + '{/}'); }
    // the class NPCs' riders (09-28): Rage's +2 on a STR blow; Enlarge's +1d4 (Reduce's -1d4); Ray of Enfeeblement halves a STR weapon's
    var strBlow = melee && !atk.finesse || (atk.finesse && att.abil && att.abil.str >= att.abil.dex && melee);
    if (att.conds.raging && strBlow && !atk.plain) { dmg += att.conds.raging.dmg || 2; parts.push('{o}rage +' + (att.conds.raging.dmg || 2) + '{/}'); }
    if (att.conds.enlarged && !atk.spell && !(atk.plain && !att.conds.enlarged.down)) { var en = D.roll('1d4', { crit: crit }); dmg += att.conds.enlarged.down ? -en.total : en.total; parts.push((att.conds.enlarged.down ? '{g}reduced -' : '{o}enlarged +') + en.total + '{/}'); dmg = Math.max(1, dmg); }
    if (att.conds.enfeebled && strBlow && !atk.spell) { var cut0 = Math.ceil(dmg / 2); dmg -= cut0; parts.push('{g}enfeebled -' + cut0 + '{/}'); }
    if (att.dmgFrac && !atk.spell) { var cutM = dmg - Math.max(1, Math.floor(dmg * att.dmgFrac)); dmg -= cutM; parts.push('{g}the mirror share ' + D.traits.fracName(att.dmgFrac) + ' -' + cutM + '{/}'); } // (the Harbinger's mirror double: js/traits.js mirrorDouble, 10-08)
    // (atk.plain -- Stab Debut's stab: the weapon's dice alone, so none of the riders below, to the Divine Smite, and no rage or Enlarge above; a penalty still holds, and a
    // critical's own extras above ride it -- Savage Attacks, Brutal Critical; a weapon's on-a-critical below, the Winnower's -- RULED 10-30, Griz: "restore the 'on crit' properties to it")
    var sneaked = false, fire = 0, rad = 0, ext = 0, xtra = [], dis = null;
    if (!atk.plain) {
    // Sneak Attack: once a turn, a finesse or ranged weapon, with advantage or an ally at the target's side
    // (SRD 5.1: "once per turn" -- any creature's turn, not only hers: keyed to the turn in play, Battle.turnKey, so an opportunity attack or a readied strike on a foe's turn
    // sneaks too, and one before her own first turn. 11-06, his fights read by the lanes desk: Vivian's OA at 19:30:08Z R2 with Barley and Lymen at the target, no sneak)
    var sneaked = false, snK = this.turnKey();
    if (att.cls === 'rogue' && att.sneakAt !== snK && (atk.finesse || atk.ranged) && e.net >= 0) {
      var ally = this.units.some(function (w) { return w !== att && w.side === att.side && !w.bystander && G.standing(w) && RU.canAct(w) && RU.allyNear(w, tgt); }); // (never a bystander: the inn's children take no part -- 11-05, as G.flank)
      var ownL = !(e.net > 0 || ally) && D.features && D.features.ownLight && D.features.ownLight(this, att, tgt); // (By Her Own Light, the Lampwright's 9: in light she made, neither needed -- 11-03)
      if (e.net > 0 || ally || ownL) {
        att.sneakAt = snK; if (att.turn) att.turn.sneakUsed = true; sneaked = true; // (turn.sneakUsed kept for the AI's own-turn weighing: js/tactics.js)
        if (ownL) parts.push('{c}BY HER OWN LIGHT{/}'); // (the feature's name)
        var sn = D.roll(RU.sneakDice(att), { crit: crit }); dmg += sn.total;
        parts.push('{p}sneak ' + RU.sneakDice(att) + ' ' + RU.fmtRolls(sn.rolls) + ' = ' + sn.total + '{/}');
      }
    }
    if (!melee && !atk.spell && att.turn && !att.turn.breathHit && /d/.test(dice) && D.features && D.features.breathOn && D.features.breathOn(att)) { att.turn.breathHit = true; var hbD = D.roll('1' + String(dice).replace(/^\d*/, ''), { crit: crit }); dmg += hbD.total; parts.push('{c}held breath +' + hbD.total + '{/}'); } // (Held Breath's first hit: one more weapon die, 10-30)
    if (wide) { var wsB = 2 * (att.prof || 2); dmg += wsB; parts.push('{o}wide swing +' + wsB + '{/}'); } // (Follow-Through's: twice the proficiency bonus, 10-30)
    // the Drillyard's CALL THE MARK (ours, 10-30; js/features.js F.callMark): each friend's first hit on the marked one, 2 more damage, till the caller's next turn
    var cmk = tgt.conds.calledMark;
    if (cmk && cmk.side === att.side && cmk.by !== att.id && !cmk.hit[att.id]) { cmk.hit[att.id] = 1; dmg += 2; parts.push('{y}the mark +2{/}'); }
    // the Threshing Floor's Threshing (a fighter of ours at 7, 10-30 -- js/rules.js R.SUBCLASSES.fighter): once a turn, a melee weapon hit on a prone one deals one more weapon die
    if (melee && !atk.spell && RU.hardGround(att) && att.lvl >= 7 && tgt.conds.prone && att.turn && !att.turn.threshUsed && /d/.test(dice)) {
      att.turn.threshUsed = true; var thr = D.roll('1' + String(dice).replace(/^\d*/, ''), { crit: crit }); dmg += thr.total; parts.push('{o}threshing +' + thr.total + '{/}');
    }
    // Long Guard's SET AGAINST THE CHARGE (a feat of ours, 10-30 -- js/features.js F.chargeStep): the next weapon hit on the one that charged it deals one more weapon die
    var sagC = tgt.conds.setAgainst;
    if (sagC && sagC.by === att.id && melee && !atk.spell && /d/.test(dice)) { delete tgt.conds.setAgainst; var sgr = D.roll('1' + String(dice).replace(/^\d*/, ''), { crit: crit }); dmg += sgr.total; parts.push('{o}set against the charge +' + sgr.total + '{/}'); }
    // Flame Tongue (SRD 5.1): while it burns, +2d6 fire on a hit, dealt as fire (a troll's knitting reads it; fire resistance halves it)
    // the riders land as their own kind of damage (09-28: the ochre jelly is immune to slashing, not to a smite): fire, radiant, a foe's extra
    var fire = 0, rad = 0, ext = 0, xtra = []; // (xtra: [n, type] riders of their own kind: a mark's psychic, a curse's necrotic)
    if (atk.flame && att.conds.ablaze && !atk.spell) { var fl = D.roll(atk.flame, { crit: crit }); fire = fl.total; parts.push('{o}flame ' + atk.flame + ' ' + RU.fmtRolls(fl.rolls) + ' = ' + fl.total + ' fire{/}'); }
    // the Mace of Disruption (SRD 5.1; Pyro's, 09-30): a fiend or undead takes 2d6 radiant more (and after the blow, the save below)
    var dis = atk.disrupt && !atk.spell && atk.disrupt.vs.indexOf(tgt.type || '') >= 0 ? atk.disrupt : null;
    if (dis) { var dr = D.roll(dis.dice, { crit: crit }); rad += dr.total; parts.push('{y}disruption ' + dis.dice + ' ' + RU.fmtRolls(dr.rolls) + ' = ' + dr.total + ' radiant{/}'); }
    if (att.conds.divineFavor && !atk.spell) { var df = D.roll('1d4', { crit: crit }); rad += df.total; parts.push('{y}favor 1d4 [' + df.rolls.join(',') + '] radiant{/}'); }
    // the marks (09-28, js/grimoire.js): Hunter's Mark (+1d6 on a weapon's hit), Mirror's Gaze (+1d6 psychic on any of her hits), Bestow
    // Curse's +1d8 necrotic, Branding Smite's +2d6 radiant on the next weapon hit (and the struck one glows, seen)
    // (the Globe of Invulnerability, SRD 5.1: a mark or a curse is an effect on the creature of a spell cast from where it was cast -- if that was outside a globe the creature
    // now stands in, "the spell has no effect on them": no extra die, and the card says so; D.magic.zoneGlobed reads where from and the spell's level off the record)
    // Gnawing Word (ours, 10-30 -- grimoire.js E.gnawingword): each hit its caster lands, psychic one more than the last, to its cap
    var gnw = tgt.conds.gnawed; if (gnw && gnw.by === att.id) { gnw.n = Math.min(gnw.cap, gnw.n + 1); xtra.push([gnw.n, 'psychic']); parts.push('{p}gnawing word ' + gnw.n + ' psychic{/}'); }
    var mk = tgt.conds.marked, mkGl = mk && mk.by === att.id && (mk.any || !atk.spell) && D.magic.zoneGlobed && D.magic.zoneGlobed(this, mk, tgt);
    if (mk && mk.by === att.id && (mk.any || !atk.spell) && !mkGl) { var hm = D.roll('1d6', { crit: crit }); if (mk.type) xtra.push([hm.total, mk.type]); else dmg += hm.total; parts.push('{p}' + (mk.name || 'mark') + ' 1d6 [' + hm.rolls.join(',') + ']' + (mk.type ? ' ' + mk.type : '') + '{/}'); }
    else if (mkGl) parts.push('{c}' + (mk.name || 'mark') + ': inside the globe, untouched{/}');
    var cuGl = tgt.conds.cursed && tgt.conds.cursed.by === att.id && tgt.conds.cursed.dmg && D.magic.zoneGlobed && D.magic.zoneGlobed(this, tgt.conds.cursed, tgt);
    if (tgt.conds.cursed && tgt.conds.cursed.by === att.id && tgt.conds.cursed.dmg && !cuGl) { var bc = D.roll('1d8', { crit: crit }); xtra.push([bc.total, 'necrotic']); parts.push('{p}curse 1d8 [' + bc.rolls.join(',') + '] necrotic{/}'); }
    else if (cuGl) parts.push('{c}the curse: inside the globe, untouched{/}');
    if (att.conds.branding && !atk.spell) { var bs = D.roll(att.conds.branding.dice || '2d6', { crit: crit }); rad += bs.total; parts.push('{y}branding ' + (att.conds.branding.dice || '2d6') + ' [' + bs.rolls.join(',') + '] radiant{/}'); delete att.conds.branding; tgt.conds.branded = { by: att.id }; if (tgt.conds.invisible) delete tgt.conds.invisible; }
    // a foe's poisoned blade
    if (atk.extra) { var ex = D.roll(atk.extra, { crit: crit }); ext += ex.total; parts.push(atk.extra + ' ' + RU.fmtRolls(ex.rolls) + ' ' + atk.extraType); }
    // Martial Advantage (the hobgoblins): once a turn, +2d6 while an ally who can act stands within 5 ft of the target
    // (Martial Advantage and a foe's Sneak Attack: "once per turn" by the SRD as hers above -- the turn in play, Battle.turnKey, 11-06)
    if (att.martial && att.martialAt !== this.turnKey() && this.units.some(function (w) { return w !== att && w.side === att.side && G.standing(w) && RU.canAct(w) && RU.allyNear(w, tgt); })) {
      att.martialAt = this.turnKey(); if (att.turn) att.turn.martialUsed = true; var ma = D.roll(att.martial, { crit: crit }); dmg += ma.total; parts.push('{o}martial ' + att.martial + ' ' + RU.fmtRolls(ma.rolls) + '{/}');
    }
    // a foe's Sneak Attack (the sect blades): once a turn, with advantage or an ally beside the target, and not at disadvantage
    if (att.sneak && att.sneakAt !== this.turnKey() && e.net >= 0 && (e.net > 0 || this.units.some(function (w) { return w !== att && w.side === att.side && !w.bystander && G.standing(w) && RU.canAct(w) && RU.allyNear(w, tgt); }))) {
      att.sneakAt = this.turnKey(); if (att.turn) att.turn.sneakUsed = true; var fs = D.roll(att.sneak, { crit: crit }); dmg += fs.total; parts.push('{p}sneak ' + att.sneak + ' ' + RU.fmtRolls(fs.rolls) + ' = ' + fs.total + '{/}');
    }
    // Surprise Attack (the bugbears; SRD 5.1: "If the bugbear surprises a creature and hits it with an attack during the first round of combat, the target takes an extra 7 (2d6)
    // damage" -- RULED 11-10, his "5 - aye"): only on one caught unaware at this fight's start (Battle.caught), in round 1. It was every round-1 hit, the 8-bit game's reading,
    // till 11-10: his record of 11-09 had a bugbear take a fighter from 36 to 0 in a round with nobody surprised
    if (att.raging && atk.rage) { dmg += atk.rage; parts.push('{o}rage +' + atk.rage + '{/}'); }
    if (att.surprise && this.round === 1 && Battle.caught(tgt, att)) { var sa = D.roll(att.surprise, { crit: crit }); dmg += sa.total; parts.push('{o}surprise attack ' + att.surprise + ' ' + RU.fmtRolls(sa.rolls) + '{/}'); }
    // Divine Smite: after the hit, spend a slot
    if (att.cls === 'paladin' && melee && (!att.guest || att.classAI) && (att.slots || []).some(function (n) { return n > 0; })) {
      var opts = [], smUF = /^(undead|fiend)$/.test(tgt.type || ''), smN = function (lv) { return Math.min(5, 1 + lv) + (smUF ? 1 : 0); }; // (SRD 5.1: "The damage increases by 1d8 if the target is an undead or a fiend" -- 10-05, Griz: "yes, thought it was there")
      [1, 2, 3].forEach(function (lv) { if (att.slots[lv - 1] > 0) opts.push({ label: 'L' + lv + ' ' + smN(lv) + 'd8', value: lv }); });
      opts.push({ label: 'NO SMITE', value: 0 });
      this.card([head, line + '  ' + (crit ? '{y}CRITICAL{/}' : '{n}HIT{/}') + why], 300, cid);
      // the AI's paladin (09-28): the best slot on a critical; else the lowest, on one the blow alone won't drop and worth the slot
      var lv = byAI(att) ? (crit ? opts[opts.length - 2].value : (tgt.hp > dmg + 4 && tgt.maxhp >= 15 ? opts[0].value : 0)) : yield { prompt: { who: att, title: att.name + ': DIVINE SMITE?', lines: ['The blow lands' + (crit ? ' -- a critical: the smite dice double.' : '.')], opts: opts } };
      if (lv) {
        att.slots[lv - 1]--; D.sfx('magic');
        var sm = D.roll(smN(lv) + 'd8', { crit: crit }); rad += sm.total;
        parts.push('{y}smite ' + smN(lv) + 'd8 ' + RU.fmtRolls(sm.rolls) + ' = ' + sm.total + ' radiant' + (smUF ? ' (+1d8: ' + tgt.type + ')' : '') + '{/}');
        FX.ring(tgt, 'gold', 30); FX.sparkle(tgt, 'gold', 16);
        var dsR = D.spr.anim(att.sheet, 'divinesmite'); if (dsR) { att.anim = 'divinesmite'; att.animT = this.t; yield Math.max(16, D.spr.duration(att.sheet, 'divinesmite')); } // (a sheet's own Divine Smite row, its beat after the hit: the radiance on 3 and 4 -- Lymen's, art-wanted 59, 11-15)
      }
    }
    } // (atk.plain: the riders skipped)
    // Uncanny Dodge: Vivian's reaction halves a hit from an attacker she can see
    if (tgt.cls === 'rogue' && tgt.lvl >= 5 && tgt.reaction > 0 && RU.canAct(tgt) && (!tgt.guest || tgt.classAI) && M16().sees(this, tgt, att)) {
      this.card([head, line + '  ' + (crit ? '{y}CRITICAL{/}' : '{n}HIT{/}') + why, parts.join('  ')], 300, cid);
      var ud = byAI(tgt) ? (dmg + fire + rad + ext >= 6) : yield { prompt: { who: tgt, title: tgt.name + ': UNCANNY DODGE?', lines: ['The blow would deal ' + (dmg + fire + rad + ext) + '. Halve it to ' + (Math.floor(dmg / 2) + Math.floor(fire / 2) + Math.floor(rad / 2) + Math.floor(ext / 2)) + '? (the reaction)'], opts: [{ label: 'DODGE IT', value: true }, { label: 'TAKE IT', value: false }] } };
      if (ud) { D.sfx('run'); tgt.reaction = 0; dmg = Math.floor(dmg / 2); fire = Math.floor(fire / 2); rad = Math.floor(rad / 2); ext = Math.floor(ext / 2); parts.push('{c}uncanny dodge: halved to ' + (dmg + fire + rad + ext) + '{/}'); }
    }
    // Deflect Missiles (the monk, js/features.js): the reaction that catches it
    if (D.magic.deflect && atk.ranged && !atk.spell) { var dfl = D.magic.deflect(this, tgt, atk, dmg); if (dfl) { dmg -= dfl; parts.push('{c}deflected -' + dfl + '{/}'); } }
    // resistance to non-magical weapons (the grick): the weapon's own damage halved unless the weapon is magic
    // (the whole of it: the dice, the sneak, the martial advantage -- resistance halves the damage of that type, SRD; review 09-28 #10)
    // ('mundaneps': piercing and slashing only -- the xorn's, SRD 5.1 "piercing and slashing from nonmagical attacks that aren't adamantine"; a plain mace lands whole, 10-02)
    if (tgt.resist && (tgt.resist.indexOf('mundane') >= 0 || (tgt.resist.indexOf('mundaneps') >= 0 && /piercing|slashing/.test(atk.type))) && !atk.spell && !atk.magic && /bludgeoning|piercing|slashing/.test(atk.type)) {
      var cut = dmg - Math.floor(dmg / 2); dmg -= cut; parts.push('{g}-' + cut + ': it shrugs off plain steel{/}');
    }
    // IMMUNITY to non-magical weapons (the werewolf, 11-11, the owlbear cutter: SRD 5.1 "bludgeoning, piercing, and slashing from nonmagical attacks not made with
    // silvered weapons"): a weapon's own bludgeoning, piercing or slashing comes to nothing unless the weapon is magic. Silvered weapons are not in the game yet, so
    // a silvered blade is turned like any plain one -- the question is Griz's (the bestiary lane, 2026-11-11 werewolf section)
    if (tgt.immune && tgt.immune.indexOf('mundane') >= 0 && !atk.spell && !atk.magic && /bludgeoning|piercing|slashing/.test(atk.type) && dmg + (/bludgeoning|piercing|slashing/.test(atk.extraType || atk.type) ? ext : 0) > 0) {
      var nulled = dmg + (/bludgeoning|piercing|slashing/.test(atk.extraType || atk.type) ? ext : 0); dmg = 0; if (/bludgeoning|piercing|slashing/.test(atk.extraType || atk.type)) ext = 0;
      parts.push('{g}-' + nulled + ': immune to plain steel{/}'); FX.float('immune: plain steel', tgt, D.PAL.ramps.silver[5]);
    }
    var atkL = [head, line + '  ' + (crit ? '{y}CRITICAL{/}' : '{n}HIT{/}') + why, parts.join('  ') + '  = {r}' + (dmg + fire + rad + ext + xtra.reduce(function (a, x) { return a + x[0]; }, 0)) + '{/}'];
    this.card(atkL, 300, cid);
    if (melee) FX.slash(tgt, crit ? D.PAL.ramps.gold[4] : null);
    // (one blow, one concentration save on all it dealt: the fire, the smite, a mark's, the blade's, and a bite's poison on a failed save below -- B.blowEnd, the grid's rules §2.1)
    var hp0FT = tgt.hp; // (Follow-Through's carry reads what it had: below)
    var bl = this.blow(); bl.melee = melee; tgt.blowIn = bl; // (melee: a `spared` one's knock-out reads it, in hurt()) (what rides the weapon's hit from js/features.js -- Colossus Slayer, Divine Strike -- banks here too: `blow: tgt.blowIn`)
    if (fire) { FX.sparkle(tgt, 'fire', 12); this.hurt(tgt, fire, 'fire', { blow: bl }); }
    if (rad && !tgt.dead) this.hurt(tgt, rad, 'radiant', { blow: bl });
    var blowSrc = { magic: !!(atk.magic || atk.spell), blow: bl }; // (the weapon's magic, or a spell attack's: Stoneskin reads it in hurt())
    if (ext && !tgt.dead) this.hurt(tgt, ext, atk.extraType || atk.type, blowSrc);
    for (var xi = 0; xi < xtra.length; xi++) if (!tgt.dead) this.hurt(tgt, xtra[xi][0], xtra[xi][1], { magic: true, blow: bl }); // (a mark's, a curse's: a spell's)
    if (!tgt.dead) this.hurt(tgt, dmg, atk.type, blowSrc);
    if (D.features && D.features.debtPaid) D.features.debtPaid(this, att, tgt); // (a hit on one that owes: the Oath of the Ledger's, 2027-01-01)
    // the card's total says what lands (11-03 night, his "3 - yes": "= 15" read on the card and "Talmok resists slashing: 8 > 4" on the next line, 11 dealt): the blow re-carded
    // in place with what its parts took (`bl.took`, after resistance, vulnerability, immunity, a ward) -- unless it killed mid-blow, its later parts never dealt
    var sumT = dmg + fire + rad + ext + xtra.reduce(function (a, x) { return a + x[0]; }, 0);
    var tookB = bl.took - (bl.oil || 0); // (the oil's own burn apart -- js/oil.js, its own card "The oil on it catches: 5 fire more": his 11-29 03:45:55 Fire Bolt on an oiled Rat Swarm read "1 fire = 1, 6 after the vulnerability"; the play records lane's 12-02 evening list)
    if (sumT > 0 && tookB !== sumT && !tgt.dead && tgt.hp > 0) this.card(atkL = [head, line + '  ' + (crit ? '{y}CRITICAL{/}' : '{n}HIT{/}') + why, parts.join('  ') + '  = {r}' + sumT + '{/}, {o}' + tookB + ' after the ' + (bl.transfer ? 'Damage Transfer' : tookB > sumT ? 'vulnerability' : tookB === 0 ? Battle.zeroWhy(bl) : 'resistance') + '{/}'], 300, cid);
    if (foundTxt && !tgt.dead && tgt.hp > 0) this.card([foundTxt], 200); // (found by the blow, said under it -- above)
    this.atkCard = { id: cid, lines: atkL, dealt: bl.took }; // (the blow's card as it stands: TWIN STRIKE's second weapon joins it -- Battle.twinOff, 11-05)
    // Called to Account (ours, 10-30 -- grimoire.js): the one called, harming anyone but its caller, takes the radiant
    var acc = att.conds && att.conds.accounted, dealtAC = dmg + fire + rad + ext + xtra.reduce(function (a, x) { return a + x[0]; }, 0);
    if (acc && tgt.id !== acc.by && dealtAC > 0 && !att.dead && !(this.castLevel != null && this.castBy === att.id)) { /* (a spell's attack: answered once a cast by M.accountAnswer, below in hurt) */ var acR = D.roll(acc.dice); this.card(['  {y}CALLED TO ACCOUNT{/}: ' + nameOf(att) + ' answers for it  {y}' + acR.total + ' radiant{/}'], 220); FX.ring(att, 'gold', 20); this.hurt(att, acR.total, 'radiant', { magic: true }); }
    if ((tgt.dead || tgt.hp <= 0) && tgt.conds.gnawed) { var gwC = this.units.filter(function (w) { return w.id === tgt.conds.gnawed.by; })[0]; delete tgt.conds.gnawed; if (gwC && gwC.conc && gwC.conc.id === 'gnawingword') D.magic.endConc(this, gwC, 'the gnawed one fell'); } // (Gnawing Word ends when it drops)
    // Follow-Through's carry (a feat of ours, 10-30 -- js/features.js F.followThrough): a heavy melee blow that drops it carries what went past its last hit point on to
    // another foe within reach, the weakest -- no roll, once
    if (melee && !atk.spell && hp0FT > 0 && (tgt.dead || tgt.hp <= 0) && (atk.props || []).indexOf('heavy') >= 0 && D.features && D.features.followThrough && D.features.followThrough(att)) {
      var overFT = dmg + fire + rad + ext + xtra.reduce(function (a, x) { return a + x[0]; }, 0) - hp0FT;
      var nextFT = overFT > 0 ? this.units.filter(function (w) { return w !== tgt && G.hostile(att, w) && G.standing(w) && w.hp > 0 && !w.object && G.dist(att, w) <= G.reachOf(att, atk.reach || null); }).sort(function (a, b) { return a.hp - b.hp; })[0] : null;
      if (nextFT) { this.card(['  {o}FOLLOW-THROUGH{/}: ' + overFT + ' carries on into ' + nameOf(nextFT) + '  {g}(' + atk.type + '){/}'], 220); this.hurt(nextFT, overFT, atk.type, blowSrc); }
    }
    // disruption: one left at 25 HP or fewer saves WIS DC 15 or is destroyed; on a success it is frightened of the wielder till the
    // end of his next turn (`fresh`: the Slam's idiom -- ai.js's end-of-turn sweep spares it once)
    if (dis && !tgt.dead && tgt.hp > 0 && tgt.hp <= dis.hp) {
      var dsv = RU.save(tgt, 'wis', dis.dc, false, 'frightened');
      this.card(['  {y}the mace of disruption{/}: ' + nameOf(tgt) + ' WIS ' + RU.saveText(dsv) + ' vs DC ' + dis.dc + '  ' + (dsv.ok ? '{o}FRIGHTENED{/}' : '{y}DESTROYED{/}')], 260);
      FX.ring(tgt, 'gold', 30); FX.sparkle(tgt, 'gold', 18);
      if (!dsv.ok) this.hurt(tgt, tgt.hp, 'radiant');
      else if (!RU.immuneTo(tgt, 'frightened')) tgt.conds.frightened = { by: att.id, fresh: true };
    }
    // the 8-bit game's named weapons (09-28g): the Winnower threshes one flat on a critical; the Greyseam knife's Sneak Attack
    // poisons, CON 13, till the end of its next turn (the 8-bit battle's own reading, js/battle.js heroAttack)
    if (crit && atk.onCrit === 'prone' && !atk.spell && !tgt.dead && tgt.hp > 0 && !tgt.conds.prone && !tgt.noProne && !RU.immuneTo(tgt, 'prone')) {
      if (!(D.features && D.features.holdGround && D.features.holdGround(this, tgt, 'prone'))) { tgt.conds.prone = true; this.card(['  {o}' + nameOf(tgt) + ' is threshed flat: PRONE{/}'], 220); } // (HOLD GROUND, the Drillyard's: js/features.js, 10-30)
    }
    if (sneaked && atk.sneakPoison && !tgt.dead && tgt.hp > 0 && !tgt.conds.poisoned && !RU.immuneTo(tgt, 'poisoned')) {
      var gsv = RU.save(tgt, 'con', atk.sneakPoison, false, 'poisoned'); // (against being poisoned: Protection from Poison)
      this.card(['  {p}the greyseam{/}: ' + nameOf(tgt) + ' CON ' + RU.saveText(gsv) + ' vs DC ' + atk.sneakPoison + '  ' + (gsv.ok ? '{n}SAVED{/}' : '{o}POISONED{/}')], 240);
      if (!gsv.ok) { D.sfx('poison'); tgt.conds.poisoned = { till: { who: tgt.id, at: 'end', n: 1 } }; FX.sparkle(tgt, 'moss', 10); }
    }
    if (o.onHit) o.onHit(tgt, crit); // (a spell attack's rider: js/grimoire.js)
    if (D.magic.onWeaponHit && !atk.spell && !tgt.dead) yield* D.magic.onWeaponHit(this, att, tgt, atk, crit); // (Stunning Strike, Open Hand, Colossus Slayer: js/features.js)
    if (D.features && D.features.pastime && att.feats && att.feats.pastime > 0 && !tgt.dead && tgt.hp > 0) yield* D.features.pastime(this, att, tgt, 'hit'); // (THE PASTIME, the Fae King's 14th: a creature she hits drawn into the glass -- js/features.js, 11-25)
    yield o.oa ? 18 : 26;
    // a reaction to the blow (11-25, js/features.js): GONE FROM SIGHT, the Fae King's 6th, asked first -- one reaction, the AI's to go unseen when the blow leaves it at half or less
    if (D.features && D.features.goneFromSight && tgt.feats && tgt.feats.goneFromSight > 0 && !tgt.dead && tgt.hp > 0 && !tgt.conds.banished && !att.dead) yield* D.features.goneFromSight(this, tgt, att);
    // a reaction to the blow (09-28, js/grimoire.js): Hellish Rebuke from one who took it and can see who gave it
    if (D.magic.rebuke && !tgt.dead && tgt.hp > 0 && !tgt.conds.banished && !att.dead) yield* D.magic.rebuke(this, tgt, att);
    // riders: the drow's poisoned bolt, the spider's venom
    if (!tgt.dead && tgt.hp > 0 && atk.poison && !tgt.conds.poisoned && !RU.immuneTo(tgt, 'poisoned')) {
      var sv = RU.save(tgt, 'con', atk.poison.dc, false, 'poisoned');
      this.card(['{r}' + nameOf(tgt) + '{/}: CON save vs poison  ' + RU.saveText(sv) + ' vs DC ' + sv.dc + '  ' + (sv.ok ? '{n}SAVED{/}' : '{o}POISONED{/}')]);
      // (a poison that wears off, the ettercap's: a CON save at the end of each of its turns, magic.js endTurn; the drow's lasts the fight)
      if (!sv.ok) { D.sfx('poison'); tgt.conds.poisoned = atk.poison.repeat ? { save: 'con', dc: atk.poison.dc } : true; FX.sparkle(tgt, 'moss', 10); }
      yield 30;
    }
    // a grapple on the hit (the otyugh's tentacles): while it has a tentacle free; grappled and restrained -- of the size its own sheet names, `grapple.size` (the otyugh's "Medium
    // or smaller" 'M', the chuul's "Large or smaller" 'L'), and of any size where it names none (the roper's tendril, the frog's bite): 10-06, the grid's rules §2.3, on the lane's
    // lean ("per grappler, by each SRD sheet"); before, every grappler took the otyugh's Medium or smaller, and a Large wild-shaped hero could not be held by a roper
    // (tendrilsLost: a roper's tendrils cut or broken this round are not there to grab with till its next turn -- SRD 5.1, "can extrude a replacement tendril on its next turn"; tendrilGone, rules.js startTurn)
    var grabbed = false;
    if (atk.grapple && !tgt.dead && tgt.hp > 0 && (!gripSize(att, atk) || Battle.sizeCat(tgt) <= Battle.SIZE[gripSize(att, atk)]) && !tgt.conds.restrained && !RU.immuneTo(tgt, 'grappled') && (att.holding || []).length + (att.tendrilsLost || 0) < (atk.grapple.max || 1)) {
      grabbed = true;
      tgt.conds.restrained = { dc: atk.grapple.dc, by: att.id, grapple: true, weak: !!atk.weakens, only: !!atk.grapple.only }; // (weak: the roper's tendril, disadvantage on STR: js/traits.js; only: grappled and no more -- the chuul's pincer, SRD 5.1, no restraint, rules.js edges, 10-06)
      // the roper's tendril is a thing on the grid (SRD 5.1 Grasping Tendrils: "Each tendril can be attacked (AC 20; 10 hit points; immunity to poison and psychic damage).
      // Destroying a tendril deals no damage to the roper ... A tendril can also be broken if a creature takes an action and succeeds on a DC 15 Strength check against it"):
      // it rides the grip -- struck at through the held one's square (tendrilOn, strikeTendril) or broken (exec breaktendril) -- and the grip ends with it (tendrilGone).
      // 10-02, handoff-2026-10-01-the-tendrils-and-ready
      if (atk.tendril) tgt.conds.restrained.tendril = { hp: atk.tendril.hp, max: atk.tendril.hp, ac: atk.tendril.ac, immune: atk.tendril.immune || [], breakDC: atk.tendril.breakDC || 15 };
      att.holding = (att.holding || []).concat([tgt]);
      D.sfx('poison'); FX.ring(tgt, 'bone', 26);
      this.card(['{r}' + nameOf(att) + '{/} has ' + nameOf(tgt) + ': {o}GRAPPLED' + (atk.grapple.only ? '' : ' and RESTRAINED') + '{/}  {g}(escape DC ' + atk.grapple.dc + ', an action' + (atk.tendril ? '; the tendril AC ' + atk.tendril.ac + ', ' + atk.tendril.hp + ' HP -- strike it, or break it with a DC ' + (atk.tendril.breakDC || 15) + ' STR check' : '') + '){/}']);
      if (Battle.clawsOn(att, atk, tgt)) yield* this.clawIn(att, tgt); else yield 30; // (in its claws: the lunge, and the held one comes in with the claw -- Battle.clawIn, 11-06)
      // (pulled in: below)
    }
    // pulled into the water (10-02, Griz: "can we make the stair a stair and them be drawn underwater"; the Water Weird's own Constrict "pulls the target 5 feet
    // toward it"): a hit with `pull` on one it holds draws it a square toward the puller -- off the stair, into the water -- where it is drawn down under it (js/ui.js UI.wading)
    if (atk.pull && !tgt.dead && tgt.hp > 0 && tgt.conds.restrained && tgt.conds.restrained.by === att.id && G.dist(att, tgt) > 5) {
      var pbest = null, pd = G.dist(att, tgt);
      for (var pdy = -1; pdy <= 1; pdy++) for (var pdx = -1; pdx <= 1; pdx++) { var pnx = tgt.x + pdx, pny = tgt.y + pdy; if ((!pdx && !pdy) || !G.canStand(tgt, pnx, pny) || G.occupant(pnx, pny)) continue; var pnd = G.dist(att, tgt, null, null, pnx, pny); if (pnd < pd) { pd = pnd; pbest = [pnx, pny]; } }
      if (pbest) { tgt.tween = { fx: tgt.x, fy: tgt.y, fz: G.gzAt(tgt, tgt.x, tgt.y), t: 0, dur: this.pace(12, true) }; tgt.x = pbest[0]; tgt.y = pbest[1]; D.sfx('splash'); this.card(['{r}' + nameOf(att) + '{/} drags ' + nameOf(tgt) + ' toward it' + ((G.map.at(pbest[0], pbest[1]) || {}).ch === '~' ? ', down into the water.' : '.')], 220); yield 18; }
    }
    if (grabbed) { // (the rest of a fresh grip, as it was)
      // a hold over the eyes (torchdark 09-28: the sheet todos): the cloaker's fold blinds the one it engulfs; the darkmantle's
      // crush blinds when it had advantage on the roll (SRD: it engulfs the head). Blind till the grip is broken (release)
      if (atk.blindHeld && !tgt.conds.blinded && (atk.blindHeld === 'always' || e.net > 0)) {
        tgt.conds.blinded = { by: att.id, held: true };
        this.card(['{r}' + nameOf(tgt) + '{/} is {o}BLINDED{/}: ' + (atk.blindHeld === 'always' ? 'folded inside it' : 'it is over ' + nameOf(tgt) + '\'s head') + ' -- nothing seen till the grip is broken.']); // (the name, never "his": 10-01, Vivian read "over his head")
        yield 24;
      }
      // Reel (the roper's tendril): the one it holds is dragged in to its side
      if (atk.reel && G.dist(att, tgt) > 5) {
        var rs = null, rd = Infinity, S = att.size || 1;
        for (var ry = att.y - 1; ry <= att.y + S; ry++) for (var rx = att.x - 1; rx <= att.x + S; rx++) {
          if (!G.canStand(tgt, rx, ry) || G.dist(att, tgt, null, null, rx, ry) > 5) continue;
          var dd = Math.hypot(rx - tgt.x, ry - tgt.y); if (dd < rd) { rd = dd; rs = [rx, ry]; }
        }
        if (rs) { if (D.spr.anim(att.sheet, 'reel')) { att.anim = 'reel'; att.animT = this.t; } tgt.tween = { fx: tgt.x, fy: tgt.y, fz: 0, t: 0, dur: this.pace(18, true) }; tgt.x = rs[0]; tgt.y = rs[1]; this.card(['{r}' + nameOf(att) + '{/} reels ' + nameOf(tgt) + ' in.']); D.sfx('run'); yield 24; } // (its Reel row where the sheet has one: the tendrils hauling in -- 10-01e)
      }
    }
    // attached (the darkmantle's Crush: SRD 5.1, "the darkmantle attaches to the target"; RULED 10-01, Griz: "go SRD"): no grapple, no restraint -- the one it is
    // on still walks, and it goes along, riding (mount, above). Over the head when the target is Medium or smaller and it had advantage on the roll: blinded
    // (and unable to breathe) while it is on. Off with a DC 13 STR check as an action, by the one it is on or anyone beside (exec 'detach': PULL IT OFF)
    // (on already, at the shoulder, and the one it rides Medium or smaller again -- an Enlarge ended -- a hit with advantage takes the head: the SRD's "attaches by
    // engulfing the target's head", read on every hit)
    var atNow = Battle.attOf(tgt, att);
    var headOK = atk.attach && (atk.attach.large ? (tgt.size || 1) <= 2 : !Battle.overMedium(tgt)); // (attach.large: the cloaker takes a Large one's head too, SRD 5.1 -- 10-06)
    if (atk.attach && atNow && !atNow.head && !Battle.headTaken(tgt) && !tgt.dead && tgt.hp > 0 && e.net > 0 && headOK) {
      atNow.head = true; att.perch = 'over'; if (!tgt.conds.blinded) tgt.conds.blinded = { by: att.id, held: true };
      this.card(['{r}' + nameOf(att) + '{/} gets ' + nameOf(tgt) + '\'s head: {o}BLINDED{/}, no breath to draw.']); yield 24;
    }
    // (several on one: each that hits attaches -- SRD 5.1's stirge, RULED 10-29, Griz: "notes has leans - approved" on the notes seat's "several stirges on one target, as the SRD has it":
    // fight 1 of his 10-29 play, the second stirge's hit (23 vs AC 12) never took hold. The head one's alone: a second rider takes the shoulder)
    if (atk.attach && !tgt.dead && tgt.hp > 0 && !att.riding && !atNow && !(atk.attach.large && (tgt.size || 1) > 2)) { // (the cloaker: Large or smaller, SRD 5.1)
      var onHead = !atk.stinger && headOK && e.net > 0 && !Battle.headTaken(tgt); // (Medium or smaller: SRD 5.1 -- an Enlarged one is a size up, Large -- RULED 10-01, Griz: "only when he's Medium or smaller")
      Battle.attach(tgt, { by: att.id, dc: atk.attach.dc, head: onHead, big: Battle.overMedium(tgt) }); // (big: Large already when it got on -- an Enlarge after throws it off, rideSync)
      if (onHead && !tgt.conds.blinded) tgt.conds.blinded = { by: att.id, held: true };
      D.sfx('poison'); FX.ring(tgt, 'bone', 26);
      this.card(['{r}' + nameOf(att) + '{/} attaches to ' + nameOf(tgt) + (onHead ? ': over ' + nameOf(tgt) + '\'s head -- {o}BLINDED{/}, no breath to draw' : '') + '.  {g}(' + (atk.attach.dc > 1 ? 'DC ' + atk.attach.dc + ' STR to pull it off' : 'no check to pull it off') + ', an action: ' + nameOf(tgt) + ', or anyone beside){/}']);
      this.mount(att, tgt); if (atk.stinger) att.drained = atk.slots ? 0 : 5; // (the stirge: the hit's average counts toward the 10 it drinks; the mirror stirge drinks magic, and its bite's blood counts for nothing -- 11-13)
      yield 30;
    }
    // a knockdown (the wolf's bite, the worg's, Talmok's fists, the giant's rock): STR or prone
    // (atk.proneRage: only while the attacker rages -- Talmok's greataxe off the sand, data/foes.js talmokroad: the Path of the Sand's Down in the Sand, raging, 11-19)
    // (atk.knockOff: the same save against being knocked back off the edge it stands on -- the Skylights' male giant's rocks, 10-05, Griz: "the male throws his two rocks at people on
    // the edge (once he's made it to the window) with a save vs knockback off the edge": failed, 5 ft straight back from the thrower and down, the fall's 1d6 a 10 ft, prone)
    var offSq = atk.knockOff && atk.prone && !tgt.dead && tgt.hp > 0 ? Battle.knockSq(att, tgt) : null;
    // (atk.unspell: a made thing's knockdown falls on its prey's magic, not its body -- the mirror wolf's on a spell held, the mirror worg's on a slot; true when it had magic to
    // fall on, and then there is no knockdown: js/seep.js S.mirrorBite, 11-13)
    var unsp = atk.unspell && atk.prone && !tgt.dead && tgt.hp > 0 && D.seep && D.seep.mirrorBite ? yield* D.seep.mirrorBite(this, att, tgt, atk) : false;
    if (!unsp && atk.prone && !(atk.proneRage && !att.raging) && !(atk.proneMoved && !(att.turn && (att.turn.moved || 0) >= atk.proneMoved)) && !tgt.dead && tgt.hp > 0 && !(atk.proneMax && (tgt.size || 1) > atk.proneMax) && (offSq || (!tgt.conds.prone && !tgt.noProne && !RU.immuneTo(tgt, 'prone')))) { // (proneMax: the largest it can knock down -- the mouther's bite, Medium or smaller, 10-06)
      var ks = RU.save(tgt, 'str', atk.prone);
      this.card(['{r}' + nameOf(tgt) + '{/}: STR save  ' + RU.saveText(ks) + ' vs DC ' + ks.dc + '  ' + (ks.ok ? (offSq ? '{n}HOLDS THE EDGE{/}' : '{n}STAYS UP{/}') : offSq ? '{o}KNOCKED OFF THE EDGE{/}' : '{o}KNOCKED PRONE{/} {g}(half the move to rise){/}')]);
      if (!ks.ok) { if (offSq) yield* this.knockOff(tgt, offSq, att); if (!tgt.noProne && !RU.immuneTo(tgt, 'prone') && !(D.features && D.features.holdGround && D.features.holdGround(this, tgt, 'prone'))) tgt.conds.prone = true; D.sfx('hit'); }
      yield 24;
    }
    // (atk.proneBonus: the blow of its block it may make at a prone target of this hit, as a bonus action -- the charge's `bonus` shape, struck by js/traits.js TR.after at its
    // turn's end. The panther's Pounce, SRD 5.1: "If the target is prone, the panther can make one bite attack against it as a bonus action"; 12-19, the bestiary seat
    // bestiary-1219, Griz: "yes to both"; then, asked "Should one already down get bitten too?", "any prone target" -- knocked down by this pounce or lying there already;
    // the run-up its knockdown asks (atk.proneMoved) is the pounce's, so it is asked here too)
    if (atk.proneBonus && !unsp && tgt.conds.prone && !tgt.dead && tgt.hp > 0 && att.turn && !(atk.proneMoved && (att.turn.moved || 0) < atk.proneMoved)) { att.turn.trample = tgt.id; att.turn.trampleWith = atk.proneBonus; }
    // a blow that begins the stone (atk.petrify: { dc } -- the cockatrice's bite, SRD 5.1: "against being magically petrified ... begins to turn to stone and is restrained";
    // the save again at the end of its next turn: js/grimoire.js M.stoneBegin, the grid's rules §2.7, 10-08)
    if (atk.petrify && !tgt.dead && tgt.hp > 0 && !tgt.conds.petrified && !tgt.conds.stoning && !RU.immuneTo(tgt, 'petrified')) {
      var pt = RU.save(tgt, 'con', atk.petrify.dc, false, 'petrified');
      this.card(['{r}' + nameOf(tgt) + '{/}: CON save  ' + RU.saveText(pt) + ' vs DC ' + pt.dc + '  ' + (pt.ok ? '{n}SAVED{/}' : '{o}BEGINS TO TURN TO STONE{/} {g}(restrained; the save again at the end of its next turn){/}')]);
      if (!pt.ok) D.magic.stoneBegin(this, tgt, { dc: atk.petrify.dc, by: att.id });
      yield 30;
    }
    // the chuul's tentacles on one it holds: CON or poisoned, and paralyzed while the poison lasts (a CON save each turn)
    if (atk.paralyze && !tgt.dead && tgt.hp > 0 && !tgt.conds.paralyzed && !RU.immuneTo(tgt, 'paralyzed') && !RU.immuneTo(tgt, 'poisoned')) {
      var ps = RU.save(tgt, 'con', atk.paralyze.dc, false, 'poisoned'); // (the chuul's poison: paralyzed while it lasts -- the save is against being poisoned)
      this.card(['{r}' + nameOf(tgt) + '{/}: CON save  ' + RU.saveText(ps) + ' vs DC ' + ps.dc + '  ' + (ps.ok ? '{n}SAVED{/}' : '{p}POISONED and PARALYZED{/} {g}(a CON save at the end of each turn){/}')]);
      if (!ps.ok) { D.sfx('poison'); tgt.conds.poisoned = { paralysis: true }; tgt.conds.paralyzed = { save: 'con', dc: atk.paralyze.dc, by: att.id, poison: true }; FX.sparkle(tgt, 'moss', 12); }
      yield 30;
    }
    // the werewolf's curse (11-11, the owlbear cutter: SRD 5.1 Bite, "If the target is a humanoid, it must succeed on a DC 12 Constitution saving throw or be cursed
    // with werewolf lycanthropy"): the save is rolled and the card says how it went; nothing lasts past the fight -- what the curse does to one of ours is Griz's
    // question (the bestiary lane, 2026-11-11 werewolf section). A fallen one is still a target ("the target"), so it rolls at 0 HP too
    if (atk.curse && !tgt.dead && D.magic.humanoid && D.magic.humanoid(tgt)) {
      var cs = RU.save(tgt, 'con', atk.curse.dc, false, null);
      this.card(['{r}' + nameOf(tgt) + '{/}: CON save  ' + RU.saveText(cs) + ' vs DC ' + cs.dc + '  ' + (cs.ok ? '{n}SAVED{/} {g}(the curse of ' + atk.curse.name + ' does not take){/}' : '{p}FAILED: cursed with ' + atk.curse.name + '{/} {g}(the curse is not played past this fight yet){/}')]);
      if (!cs.ok) { tgt.cursedBy = tgt.cursedBy || []; tgt.cursedBy.push(atk.curse.name); FX.sparkle(tgt, 'moss', 10); }
      yield 24;
    }
    // (one of ours the blow itself dropped still makes the save and takes the poison: SRD 5.1 "must succeed on ... or take", the target is a target at 0. There are no death saves on the
    // grid, so what the poison does to one lying there is MASSIVE DAMAGE's reckoning alone -- hurt(), as any blow on one at 0; and it is not the poison that "reduces the target to 0", so
    // `zero` holds no one the bite felled. His 12-19 record: the centipede's bite dropped Grimgriz and no save was rolled -- 12-21)
    var fellB = tgt.hp <= 0 && tgt.ko && tgt.side === 'party';
    if (!tgt.dead && atk.save && (tgt.hp > 0 || fellB)) {
      var pr = D.roll(atk.save.dice), s2 = RU.save(tgt, atk.save.ab, atk.save.dc, atk.save.type === 'poison' && RU.vsPoison(tgt), null, pr.total), ev2 = atk.save.half && atk.save.ab === 'dex' && RU.evasion(tgt); // (Evasion: none on a success, half on a failure -- the breath weapons too)
      var pd = ev2 ? (s2.ok ? 0 : Math.floor(pr.total / 2)) : s2.ok && atk.save.half ? Math.floor(pr.total / 2) : s2.ok ? 0 : pr.total;
      this.card(['{r}' + nameOf(tgt) + '{/}: ' + atk.save.ab.toUpperCase() + ' save  ' + RU.saveText(s2) + ' vs DC ' + s2.dc + '  ' + (s2.ok ? '{n}SAVED{/}' + (atk.save.half && !ev2 ? ' (half)' : '') : '{o}FAILED{/}'), atk.save.dice + ' ' + RU.fmtRolls(pr.rolls) + ' = ' + pr.total + ' ' + atk.save.type + '  = {r}' + pd + '{/}']);
      if (pd) this.hurt(tgt, pd, atk.save.type, { blow: bl });
      // the poison that drops one (atk.save.zero: SRD 5.1's giant centipede, giant spider, giant wolf spider, phase spider -- "If the poison damage reduces the target to 0 hit
      // points, the target is stable but poisoned for 1 hour, even after regaining hit points, and is paralyzed while poisoned in this way"; RULED 10-29, Griz: "notes has leans -
      // approved"): poisoned and paralyzed, no save; healed, still held; the hour on THE WORLD's clock off the fight (js/roam.js R.lasting, js/house.js H.lightsOut). One
      // ailment for Lesser Restoration (magic.js ailments), and the paralysis ends with the poison (sweep)
      if (pd && atk.save.zero && !fellB && tgt.hp <= 0 && !tgt.dead && !tgt.summon && !RU.immuneTo(tgt, 'poisoned')) {
        tgt.conds.poisoned = { paralysis: true, hour: true, by: att.id }; tgt.conds.paralyzed = { poison: true, hour: true, by: att.id };
        D.sfx('poison'); FX.sparkle(tgt, 'moss', 12);
        var cures = this.poisonCures(tgt); // (11-05, the desk's lean on his Gulch record: the card said only Lesser Restoration, and Lymen's Lay on Hands could have ended it)
        this.card(['{p}' + nameOf(tgt) + ': the poison takes hold{/} -- POISONED for an hour, and PARALYZED while it lasts, even healed.', '{g}' + (cures.length ? 'A cure ends it: ' + cures.join(', ') + '.' : 'A cure ends it: Lay on Hands (5 from the pool), Lesser Restoration or Protection from Poison.') + '{/}']);
      }
      yield 30;
    }
    this.blowEnd(tgt, bl);
    att.anim = 'idle';
    if (!o.ready && !o.oa && this.units.some(function (w) { return w.ready && w.reaction > 0; })) yield* this.readyHook(att); // (a blow from hiding, or from the invisible, gives its maker away: the readied strikes, 10-02)
  };
  // THE SPAN AFTER THE SHOT (11-13, the garrison cutter; Griz to the lanes desk: "we can do without the animation playing during the turn, but if the animation shows up
  // we can run it. It'd be during the turn and not a separate turn if SRD says 1 per turn, the reload wouldn't add one"): a loading weapon's shot, from a sheet with a
  // `span` row (trooperxbow_p2, ART-142), is followed in the same turn by the span -- a boot in the stirrup, the string drawn, a bolt laid. A look only: no rule, no
  // cost, no step in the turn's order (SRD 5.1 Loading is one shot a turn and nothing more); a sheet with no `span` row, or a shooter down or posed otherwise, skips it
  var attackUnspanned = Battle.prototype.attack;
  Battle.prototype.attack = function* (att, tgt, atk, o) {
    yield* attackUnspanned.apply(this, arguments);
    if (!atk || !atk.loading || !att || att.dead || att.hp <= 0 || att.anim !== 'idle' || !D.spr.anim(att.sheet, 'span')) return;
    att.anim = 'span'; att.animT = this.t; att.spans = (att.spans || 0) + 1;
    yield D.spr.duration(att.sheet, 'span') || 24;
    if (att.anim === 'span') att.anim = 'idle';
  };
  // the lamia's Intoxicating Touch (SRD 5.1: "The target is magically cursed for 1 hour. Until the curse ends, the target has disadvantage on Wisdom saving throws and
  // all ability checks" -- 10-27): an hour is the fight; rules.js RU.save (traits.js RU.saveDis) and RU.checkEdges read `intoxicated`, Greater Restoration lifts it (grimoire.js)
  Battle.prototype.intoxicate = function* (att, tgt) {
    if (tgt.dead || tgt.hp <= 0 || tgt.object) return;
    var again = !!tgt.conds.intoxicated;
    tgt.conds.intoxicated = { by: att.id };
    D.sfx('poison'); FX.sparkle(tgt, 'violet', 16);
    this.card(['{r}' + nameOf(tgt) + '{/} is ' + (again ? 'still ' : '') + '{p}INTOXICATED{/}: cursed  {g}(disadvantage on WIS saves and every ability check, the fight through){/}']);
    yield 24;
  };
  // a blow at the roper's tendril (SRD 5.1 Grasping Tendrils: "Each tendril can be attacked (AC 20; 10 hit points; immunity to poison and psychic damage). Destroying a tendril
  // deals no damage to the roper"; 10-02, handoff-2026-10-01-the-tendrils-and-ready): from wherever the held one could be struck from -- beside it with a blade, a shot at its
  // square -- the seat's call (invented.json tendril-struck-from). The weapon's own dice and a critical's double, a flaming blade's fire, a rage's +2; no Sneak Attack, no smite,
  // no mark (each is for "a creature": the tendril is a thing). At 0 the grip ends (tendrilGone). A natural 1 lands on the one it holds, as at a darkmantle on a friend's
  // head (RULED 10-01, Griz: "only hurt ally on natural 1")
  Battle.prototype.strikeTendril = function* (att, st, atk, o) {
    o = o || {};
    var held = st.held, holder = st.by, web = !!st.web, t = held.conds.restrained && (web ? held.conds.restrained.webbing : held.conds.restrained.tendril);
    if (!t || !G.standing(held) || (!web && (!G.standing(holder) || held.conds.restrained.by !== holder.id))) return;
    if (this.thrownLeft(att, atk) <= 0) return;
    this.spendThrow(att, atk, holder || held); // (a handaxe thrown at a tendril is thrown: spendThrow)
    if (!o.oa && !o.ready) this.noteHeard(att);
    var melee = !atk.ranged, cid = 'atk' + (++this.cardSeq || (this.cardSeq = 1));
    if (held !== att) this.turnTo(att, faceTo(att, held));
    att.anim = 'attack'; att.animT = this.t;
    if (!o.oa) yield 10;
    if (!melee) { FX.projectile(att, held, atk.fx || 'bolt'); yield { fx: 1 }; }
    var los = G.los(att, held), cover = melee && G.dist(att, held) <= 5 ? 0 : los.cover, ac = t.ac + cover;
    var e = RU.edges(att, st, atk); // (the attacker's own edges -- restrained, prone, blinded, the dark; a thing is never flanked, helped or prone: the stub has no conds)
    e.adv = e.adv.filter(function (a) { return !/flanking/.test(a); }); e.net = e.adv.length && !e.dis.length ? 1 : e.dis.length && !e.adv.length ? -1 : 0;
    var r = RU.d20(e.net, att), nat = r.pick, bless = att.conds.blessed ? D.d(4) : 0, sacred = att.conds.sacred && !atk.ranged ? att.conds.sacred.atk : 0, pen = e.pen || 0, total = nat + atk.atk + bless + sacred + pen;
    var hit = nat === 20 || (nat !== 1 && total >= ac), crit = hit && nat >= (att.crit || 20);
    var head = '{y}' + nameOf(att) + '{/} > {r}' + st.name + '{/}  ' + atk.name + (o.ready ? ' {c}(readied){/}' : '');
    var line = 'd20 ' + (r.rolls.length > 1 ? RU.fmtRolls(r.rolls) + '>' : '') + nat + ' ' + RU.sign(atk.atk) + (bless ? ' {y}+' + bless + ' bless{/}' : '') + (sacred ? ' {y}+' + sacred + ' sacred{/}' : '') + (pen ? ' {o}' + pen + ' ' + e.penWhy + '{/}' : '') + ' = ' + total + '  vs AC ' + t.ac + (cover ? ' {c}+' + cover + ' cover{/}' : '');
    var why = (e.adv.length ? '  {n}adv: ' + e.adv.join(', ') + '{/}' : '') + (e.dis.length ? '  {o}dis: ' + e.dis.join(', ') + '{/}' : '');
    D.sfx(crit ? 'crit' : hit ? 'hit' : 'miss');
    this.card([head, line + '  ' + (crit ? '{y}CRITICAL{/}' : hit ? '{n}HIT{/}' : '{g}MISS{/}') + why], 300, cid);
    if (!hit) {
      if (nat === 1 && atk.dice && held !== att && !G.hostile(att, held)) {
        var hd = RU.damage(atk.dice, atk.mod || 0, {});
        D.sfx('hit'); FX.float('OOF', held, D.PAL.ramps.fire[2]);
        this.card(['{o}A natural 1:{/} the blow meant for the tendril lands on ' + nameOf(held) + '.  ' + atk.dice + RU.sign(atk.mod || 0) + ' ' + RU.fmtRolls(hd.rolls) + ' = {r}' + hd.total + '{/} ' + (atk.type || '')], 320);
        this.hurt(held, hd.total, atk.type, { magic: !!(atk.magic || atk.spell) });
      } else FX.float('MISS', held, D.PAL.ramps.silver[5]);
      yield o.oa ? 16 : 24; att.anim = 'idle'; return;
    }
    var dr = RU.damage(atk.dice, atk.mod, { crit: crit, gwf: atk.gwf }), dmg = dr.total, parts = [atk.dice + RU.sign(atk.mod) + ' ' + RU.fmtRolls(dr.rolls) + RU.sign(atk.mod) + ' = ' + dr.total + ' ' + atk.type];
    if (att.conds.raging && melee && !atk.finesse) { dmg += att.conds.raging.dmg || 2; parts.push('{o}rage +' + (att.conds.raging.dmg || 2) + '{/}'); }
    if (att.conds.enlarged && !atk.spell) { var en = D.roll('1d4', { crit: crit }); dmg += att.conds.enlarged.down ? -en.total : en.total; parts.push((att.conds.enlarged.down ? '{g}reduced -' : '{o}enlarged +') + en.total + '{/}'); dmg = Math.max(1, dmg); }
    var fire = 0;
    if (atk.flame && att.conds.ablaze) { var fl = D.roll(atk.flame, { crit: crit }); fire = fl.total; parts.push('{o}flame ' + atk.flame + ' ' + RU.fmtRolls(fl.rolls) + ' = ' + fl.total + ' fire{/}'); }
    // (A DAGGER CUTS A NET -- RULED 2026-11-26, Griz, asked whether daggers cut it: "4 - yes, let it be like slash attack not new cut-free button or anything": its blow at
    // the net on the netted one's square counts as a slashing one; the SRD's dagger is piercing, and one with a shortsword and a dagger had no blade for a net)
    var netDagger = !!(t.net && atk.type === 'piercing' && /dagger/i.test(atk.name || ''));
    if (netDagger) parts.push('{g}the dagger\'s edge cuts a net{/}');
    else if ((t.immune || []).indexOf(atk.type) >= 0) { parts.push('{g}immune to ' + atk.type + '{/}'); dmg = 0; }
    if ((t.vuln || []).indexOf(atk.type) >= 0) { dmg *= 2; parts.push('{o}vulnerable to ' + atk.type + ': x2{/}'); } // (the webbing and fire, 11-16)
    if (fire && (t.vuln || []).indexOf('fire') >= 0) { fire *= 2; parts.push('{o}the webbing burns: fire x2{/}'); }
    if (fire && (t.immune || []).indexOf('fire') >= 0) { fire = 0; parts.push('{g}the flame does not cut it{/}'); } // (a net: only slashing -- js/features.js F.netOn, nets-1125)
    var all = dmg + fire;
    this.card([head, line + '  ' + (crit ? '{y}CRITICAL{/}' : '{n}HIT{/}') + why, parts.join('  ') + '  = {r}' + all + '{/}'], 300, cid);
    if (melee) FX.slash(held, crit ? D.PAL.ramps.gold[4] : null);
    t.hp = Math.max(0, t.hp - all);
    FX.float('-' + all, held, D.PAL.ramps.bone[2]);
    if (t.hp <= 0) { if (web) this.webGone(held, 'cut away'); else this.tendrilGone(holder, held, 'cut through'); }
    else this.card(['{g}' + (web ? (t.net ? 'the net' : 'the webbing') : 'the tendril') + ': ' + t.hp + ' of ' + t.max + ' left{/}'], 200);
    yield o.oa ? 18 : 26;
    att.anim = 'idle';
  };

  // ------------------------------------------------------------------ Ready (SRD 5.1; exec 'ready', 10-02): the readied strikes, sprung by what brings a foe to one
  // the foes u could strike now with what it readied (a weapon's reach; a bow's or a spell's range, and sight); a readied action springs for one that joins the list -- walks
  // within reach, comes up out of the ground, steps out of the Ethereal, comes into the light, out of a darkness, is seen again. Beside you it is felt: no sight asked of a blade
  Battle.prototype.readyTargets = function (u, rd) {
    var self = this, wp = rd && rd.wp, g = rd && rd.id ? D.magic.geo(rd.id) : null;
    return this.units.filter(function (w) {
      if (!G.hostile(u, w) || !G.standing(w) || w.ethereal || w.under || (w.riding && !w.attached) || RU.charmedBy(u, w)) return false;
      if (rd && rd.range) return G.range(u, w) <= rd.range && (!rd.see || G.dist(u, w) <= 5 || (G.los(u, w).clear && D.magic.sees(self, u, w))); // (a readied special: its own reach, and sight where it aims by sight -- 10-08)
      // a spell from the caster outward (a cone, a line, Thunderwave's cube): the one its length reaches, seen -- targetOK read it as touch, 5 ft, so a readied Burning Hands sprang
      // only for one beside the wizard (11-15, Griz, his NOTES from the Glowseep: "should the 3rd snake making his first move have triggered aurdins burning hands ready?" -- it
      // crawled into sight 15 ft off and nothing sprang; the first snake, a step beside him a round later, sprang it)
      var reachG = g && (g.shape === 'cone' || g.shape === 'line' ? g.len : g.shape === 'wave' ? g.size : 0);
      if (reachG) return G.range(u, w) <= reachG && (G.dist(u, w) <= 5 || (G.los(u, w).clear && D.magic.sees(self, u, w)));
      if (g) return !!D.magic.targetOK(self, u, g, w);
      if (wp && wp.ranged) return G.range(u, w) <= wp.range[1] && G.los(u, w).clear && (D.magic.sees(self, u, w) || G.dist(u, w) <= 5);
      return G.dist(u, w) <= G.reachOf(u, wp && wp.reach);
    });
  };
  Battle.prototype.readyHad = function (u, rd) { var h = {}; this.readyTargets(u, rd).forEach(function (w) { h[w.id] = 1; }); return h; };
  // A READY WITH NO REACTION TO RELEASE IT (12-05, Griz's card eyes-ready-once-1201: "After HOLD, is it asked only once for that goblin's walk? No: yes, but the second goblin
  // didn't trigger the held ready?" -- his record of 12-05 01:55Z: the wizard held his readied Burning Hands for the first goblin, cast SHIELD on that goblin's blow, and the
  // second goblin walked up unasked: Shield had spent the one reaction the ready waits on, and nothing said so. SRD 5.1, Ready: "When the trigger occurs, you can either take
  // your reaction right after the trigger finishes or ignore the trigger"; Shield is "1 reaction"): the readied thing is let go and the card says why -- at once where the
  // reaction goes to Shield (the SHIELD? ask says so first), and at its next trigger where something else took it (an opportunity attack, a Protection, a Shocking Grasp)
  Battle.prototype.readyLetGo = function (w, why) {
    var rd = w && w.ready; if (!rd) return;
    delete w.ready; if (rd.what === 'spell' && w.conc && w.conc.id === 'ready') delete w.conc; // (the held magic goes, and the slot with it: rules.js startTurn's dissipating)
    this.card(['{o}' + w.name + '\'s readied ' + (rd.what === 'move' ? 'move' : rd.what === 'cmd' ? rd.name.toUpperCase() : rd.name) + ' is let go{/}: ' + why + '.'], 200);
  };
  Battle.readyGone = function (rd) { return 'the readied ' + (rd.what === 'move' ? 'move' : rd.what === 'cmd' ? rd.name.toUpperCase() : rd.name) + ' goes with it'; }; // (the SHIELD? ask's warning)
  // asked of every event that could bring a foe to a readier: a step (moveAlong), a burrower up (ai.js rise), a phase spider out, a spell's end (exec cast), a blow from hiding
  // (attack). Each readier with its reaction looks at who it could strike now against who it could before: a new one springs it -- a player's hero asked, the AI's at once --
  // and the list is kept either way. `about`: the one whose doing it was, struck first when it is among the new
  // (how 'move': `about` took a step. For a bow or a spell, one already in sight moving springs it too -- 10-05, Griz: "just OR if there's already in sight": Aurdin's readied ray
  // let the male giant climb in plain view twice. Asked once a move: held, it is not asked again for the same one's same turn; a refused trigger waits for the next -- SRD 5.1,
  // "you can either take your reaction right after the trigger finishes or ignore the trigger", till the start of the readier's turn)
  // (never the readier's own turn: RULED 10-05, "the action stored as reaction goes off if triggered on someone else's turn" -- exec 'ready')
  Battle.prototype.readyHook = function* (about, how) {
    var self = this, rs = this.units.filter(function (w) { return w.ready && (w.ready.trigger || 'near') === 'near' && RU.canAct(w) && G.standing(w) && w !== self.active; }); // (one with no reaction left too: its trigger lets the ready go, readyLetGo -- 12-05)
    for (var i = 0; i < rs.length; i++) {
      var w = rs[i], rd = w.ready; if (!rd || !RU.canAct(w)) continue; // (sprung already from inside another's strike -- a readied spell's own attack asks the hook again: the ready is gone)
      var now = this.readyTargets(w, rd), fresh = now.filter(function (t) { return !(rd.had || {})[t.id]; });
      rd.had = {}; now.forEach(function (t) { rd.had[t.id] = 1; });
      var sight = rd.what === 'spell' || (rd.wp && rd.wp.ranged) || !!rd.see, mvKey = about ? about.id + '@' + this.round + ':' + (this.active ? this.active.id : '') : null;
      var mover = !fresh.length && how === 'move' && sight && about && now.indexOf(about) >= 0 && rd.heldFor !== mvKey ? about : null;
      if (!fresh.length && !mover) continue;
      var foe = mover || (about && fresh.indexOf(about) >= 0 ? about : fresh[0]);
      if (w.reaction <= 0) { this.readyLetGo(w, Battle.nm(foe, true) + (mover ? ' moves' : ' comes ' + (sight ? 'into sight' : 'within reach')) + ', and no reaction is left to release it'); continue; } // (12-05: spent since the readying -- readyLetGo)
      var sprung = yield* this.readySpring(w, rd, { foe: foe, why: Battle.nm(foe, true) + (mover ? ' moves.' : ' comes ' + (sight ? 'into sight' : 'within reach') + '.') });
      if (!sprung && w.ready && mvKey && foe === about) w.ready.heldFor = mvKey; // (HOLD on "comes into sight" holds for the rest of that walk too -- 11-24, the desk's B5, his 11-23 hyenas: a readied Burning Hands asked "comes into sight" and then "moves" for one hyena's one walk)
      if (about && (about.dead || about.hp <= 0)) return;
    }
  };
  // the four triggers (10-02, Griz: 1 and 2 of the seat's draft, "let's make 3 'an ally goes down' for readied healers", and "foe you can see casts a spell").
  // 'near' is the old one (readyHook, above); the other three are told after the attack, the spell or the turn that made them (readyAfter) -- SRD 5.1: "When the
  // trigger occurs, you can either take your reaction right after the trigger finishes or ignore the trigger"
  // (short, so the prompt is one row of buttons under one line, as the others are -- 10-06, a pad player: "trigger renders text box above selection, unlike
  // other options (3 rows of text instead of 1 or 2)"; it stood three rows tall over the hero. The long words are Battle.readyWhen's, on the card after)
  // FOUR MORE, SPRUNG BY A FRIEND'S ACTION (11-13, Griz, from play: "During playthough I realized we need a set of readied actions triggered by friendly actions (other
  // than being downed) - at a table readied is often to follow up or set up a team combo"; the four names his plan's): A FRIEND STRIKES A FOE ('strike': a friend's
  // attack hits one -- the held thing goes at that foe), A FRIEND CASTS ('fcast': after the friend's spell resolves), A FRIEND HARRIES A FOE ('harry': a friend lands a
  // condition on a foe, shoves or grapples it -- at that foe), A FRIEND ENDS THEIR TURN ('turn': as that friend's turn closes). Told at the same seams as the old three
  // (readyAfter; harryTold); never on the readier's own turn (RULED 10-05). The readings are the seat's, standing for his overrule; heroes only -- no AI picks them.
  // TWO CHOICES FIRST (11-13 evening, Griz, with the ring of eight in his hands: "perfect - kick down a ring behind two choices 'when a friend' and 'when a foe' (rephrasing
  // allowed)"): `side` says which of the two a trigger sits behind -- a foe's doing, or a friend's (ONE OF US DOWN with the friends, as GOES DOWN: the seat's call) -- and
  // `short` is its name on that ring, the side's name over it (js/ui.js whenRing, whenSide)
  // Eight do not fit a row of buttons: WHEN? is a ring (js/ui.js whenRing), each with its icon, its long words (readyWhen) and where the held thing goes (`hint`)
  Battle.READY_TRIGGERS = [
    { id: 'near', side: 'foe', short: 'COMES IN REACH', label: 'A FOE IN REACH', icon: 'move', hint: 'at the one that comes' },
    { id: 'ally', side: 'foe', short: 'ATTACKS ONE OF US', label: 'A FOE ATTACKS US', icon: 'claw', hint: 'at the attacker, if it is in your reach' },
    { id: 'down', side: 'friend', short: 'GOES DOWN', label: 'ONE OF US DOWN', icon: 'secondwind', hint: 'for the healers: on the one who fell' },
    { id: 'cast', side: 'foe', short: 'CASTS A SPELL', label: 'A FOE CASTS', icon: 'spell', tint: 'fire', hint: 'at the caster, or at what the spell did' },
    { id: 'strike', side: 'friend', short: 'STRIKES A FOE', label: 'A FRIEND STRIKES A FOE', icon: 'attack', hint: 'the follow-up: at the foe your friend hit' },
    { id: 'fcast', side: 'friend', short: 'CASTS A SPELL', label: 'A FRIEND CASTS', icon: 'spell', tint: 'buff', hint: 'once the spell is done: aimed where you like' },
    { id: 'harry', side: 'friend', short: 'HARRIES A FOE', label: 'A FRIEND HARRIES A FOE', icon: 'shove', hint: 'at the foe put down, held or shoved' },
    { id: 'turn', side: 'friend', short: 'ENDS THEIR TURN', label: 'A FRIEND ENDS THEIR TURN', icon: 'end', hint: 'right after the next friend to act: aimed where you like' }
  ];
  Battle.readyWhen = function (rd) {
    if (rd.trigger === 'ally') return 'when a foe attacks one of us in sight';
    if (rd.trigger === 'down') return 'when one of us goes down';
    if (rd.trigger === 'cast') return 'when you see a foe cast a spell';
    if (rd.trigger === 'strike') return 'when a friend\'s attack hits a foe';
    if (rd.trigger === 'fcast') return 'when a friend casts a spell';
    if (rd.trigger === 'harry') return 'when a friend lays a condition on a foe, shoves it or grapples it';
    if (rd.trigger === 'turn') return 'when a friend ends their turn';
    if (!rd.what) return 'when a foe comes within reach (a bow or a spell: into sight, or one in sight moves)'; // (the ring's, before what is held is picked)
    return 'when a foe comes ' + (rd.what === 'spell' || (rd.wp && rd.wp.ranged) || rd.see ?'into sight, or one in sight moves' : 'within reach');
  };
  Battle.sawEffect = function (B, w, ef) { return !!(ef && ((ef.units || []).some(function (x) { return x === w || D.magic.sees(B, w, x); }) || (ef.sq || []).some(function (q) { return D.magic.seesSq(B, w, q[0], q[1]); }))); };
  Battle.nm = function (w, cap) { return w.side !== 'foe' ? w.name : artName(w, cap, shortName(w)); }; // (a name that has its own article keeps the one: "REFUSED: The thing in the lake is 10 ft away" -- 11-18, his records of 11-12 read "The The thing in the lake", as Battle.theWord was mended 11-10)
  // who stands now (the units up and about): "one of us goes down" is the one stood at the last look and down at this
  Battle.prototype.readySnap = function () { var s = this.upSeen = {}; this.units.forEach(function (w) { if (!w.dead && w.hp > 0) s[w.id] = 1; }); };
  Battle.prototype.readyArmed = function () { return this.units.some(function (w) { return w.ready && w.reaction > 0; }); };
  // after an attack (ctx.kind 'ally': ctx.foe struck at ctx.ally), a spell (ctx.kind 'cast': ctx.foe cast it), or a turn: the readied ones it springs
  // (ctx.turnOf: the one whose turn just ended -- its end's saves are still its turn: the turn loop; `own` is never sprung, RULED 10-05)
  Battle.prototype.readyAfter = function* (ctx) {
    if (!this.readyArmed() || this.over()) return;
    ctx = ctx || {};
    var self = this, seen = this.upSeen || {}, downs = this.units.filter(function (w) { return seen[w.id] && (w.dead || w.hp <= 0); }), own = ctx.turnOf || this.active;
    this.readySnap();
    if (ctx.kind === 'ally' && ctx.foe && ctx.ally) yield* this.readyOn('ally', { foe: ctx.foe, ally: ctx.ally, why: Battle.nm(ctx.foe, true) + ' attacks ' + Battle.nm(ctx.ally) + '.' }, own);
    if (ctx.kind === 'cast' && ctx.foe) yield* this.readyOn('cast', { foe: ctx.foe, effect: ctx.effect, why: Battle.nm(ctx.foe, true) + ' casts ' + (D.magic.data(ctx.spell) ? D.magic.data(ctx.spell).name : 'a spell') + '.' }, own);
    for (var i = 0; i < downs.length; i++) yield* this.readyOn('down', { ally: downs[i], foe: ctx.foe && G.hostile(ctx.foe, downs[i]) ? ctx.foe : null, why: Battle.nm(downs[i], true) + ' goes down.' }, own);
    // the friends' four (11-13): a blow that hit (ctx.hit: the one struck -- told to the striker's friends), a spell done (to the caster's), a turn closed (to that one's)
    if (ctx.kind === 'ally' && ctx.hit && ctx.foe && G.hostile(ctx.foe, ctx.hit)) yield* this.readyOn('strike', { foe: ctx.hit, ally: ctx.foe, why: Battle.nm(ctx.foe, true) + ' hits ' + Battle.nm(ctx.hit) + '.' }, own);
    if (ctx.kind === 'cast' && ctx.foe) { var ef = ctx.effect || {}, cf = (ef.units || []).filter(function (x) { return G.hostile(ctx.foe, x) && G.standing(x); })[0] || null; yield* this.readyOn('fcast', { ally: ctx.foe, foe: cf, seen: ctx.effect, why: Battle.nm(ctx.foe, true) + ' casts ' + (D.magic.data(ctx.spell) ? D.magic.data(ctx.spell).name : 'a spell') + '.' }, own); }
    if (ctx.turnOf && !ctx.kind && !ctx.turnOf.dead && ctx.turnOf.hp > 0 && !ctx.turnOf.object) yield* this.readyOn('turn', { ally: ctx.turnOf, foe: null, why: Battle.nm(ctx.turnOf, true) + ' ends the turn.' }, own);
  };
  // A FRIEND HARRIES A FOE (11-13): told at the end of every command, attack and spell (the seams below) from a look taken at its start -- a foe of the one acting that
  // wears a condition it did not (Battle.HARRY: the SRD's, and the spells' holds), or was set down by force (forced: a shove, a push, a pull). Looked at only while a
  // 'harry' ready is armed; an inner seam's look is the outer's too, so one landing is told once
  Battle.HARRY = { prone: 'prone', grappled: 'grappled', restrained: 'restrained', pinned: 'pinned', stunned: 'stunned', paralyzed: 'paralyzed', blinded: 'blinded', deafened: 'deafened', frightened: 'frightened', charmed: 'charmed', poisoned: 'poisoned', incapacitated: 'incapacitated', asleep: 'asleep', slowed: 'slowed', dancing: 'dancing', laughing: 'laughing', hypnotized: 'entranced', confused: 'confused', faerie: 'outlined in light' };
  Battle.prototype.harryArmed = function () { return this.units.some(function (w) { return w.ready && w.ready.trigger === 'harry' && w.reaction > 0; }); };
  Battle.prototype.harrySnap = function () {
    if (!this.harryArmed()) { this.harrySeen = null; return; }
    var s = this.harrySeen = {}; this.harryPushed = [];
    this.units.forEach(function (w) { if (w.dead || w.hp <= 0) return; var c = s[w.id] = {}; Object.keys(w.conds || {}).forEach(function (k) { if (Battle.HARRY[k] && w.conds[k]) c[k] = 1; }); });
  };
  Battle.prototype.harryTold = function* (actor) {
    var seen = this.harrySeen, pushed = this.harryPushed || [];
    if (!seen || !actor || !this.harryArmed() || this.over()) return;
    var got = [];
    this.units.forEach(function (w) {
      if (!seen[w.id] || w === actor || !G.hostile(actor, w) || !G.standing(w)) return;
      var k = Object.keys(w.conds || {}).filter(function (c) { return Battle.HARRY[c] && w.conds[c] && !seen[w.id][c]; })[0];
      if (k || pushed.indexOf(w) >= 0) got.push({ w: w, k: k });
    });
    this.harrySnap();
    for (var i = 0; i < got.length; i++) yield* this.readyOn('harry', { foe: got[i].w, ally: actor, why: Battle.nm(actor, true) + (got[i].k ? ' has ' + Battle.nm(got[i].w) + ' ' + Battle.HARRY[got[i].k] : ' shoves ' + Battle.nm(got[i].w)) + '.' });
  };
  Battle.prototype.readyOn = function* (kind, ctx, own) {
    var self = this, rs = this.units.filter(function (w) { return w.ready && w.ready.trigger === kind && RU.canAct(w) && G.standing(w) && w !== (own || self.active); }); // (one with no reaction left too: readyLetGo, below -- 12-05)
    for (var i = 0; i < rs.length; i++) {
      var w = rs[i]; if (!w.ready || w.ready.trigger !== kind || !RU.canAct(w) || this.over()) continue;
      if (kind === 'ally' && (!G.hostile(w, ctx.foe) || G.hostile(w, ctx.ally) || !(ctx.ally === w || D.magic.sees(self, w, ctx.ally)))) continue; // (one of us: you too)
      if (kind === 'down' && (ctx.ally === w || G.hostile(w, ctx.ally))) continue; // (heard, if not seen: a cry, a fall)
      // (you see it cast: the caster in sight, or what it does -- a creature it lands on (you too), a square of what it lays. 10-02, Griz: "could we 'you see a spell cast'
      // then target based on readied action (i.e the spell effect if eligible, the caster for a bow shot)" -- "2 - yes")
      if (kind === 'cast' && (!G.hostile(w, ctx.foe) || !(D.magic.sees(self, w, ctx.foe) || Battle.sawEffect(self, w, ctx.effect)))) continue;
      // (the friends' four, 11-13: the one acting is a friend and not you; a strike or a harrying, at a foe of yours still up, one of the two in your sight; a friend's
      // spell seen as a foe's is -- the caster, or what it did)
      var fr = kind === 'strike' || kind === 'harry' || kind === 'fcast' || kind === 'turn', cx = ctx;
      if (fr && (!cx.ally || cx.ally === w || G.hostile(w, cx.ally))) continue;
      if ((kind === 'strike' || kind === 'harry') && (!cx.foe || !G.hostile(w, cx.foe) || !G.standing(cx.foe) || !(D.magic.sees(self, w, cx.foe) || D.magic.sees(self, w, cx.ally)))) continue;
      if (kind === 'fcast' && !(D.magic.sees(self, w, cx.ally) || Battle.sawEffect(self, w, cx.seen))) continue;
      // (a friend's spell or turn's end points at no foe of its own: the held blade, shot or spell goes at the nearest one it can reach -- a player aims it anyway)
      if ((kind === 'fcast' || kind === 'turn') && !this.readyCan(w, w.ready, cx, kind)) {
        var near = this.units.filter(function (x) { return G.hostile(w, x) && G.standing(x) && !x.ethereal && !x.under; }).sort(function (a, b) { return G.dist(w, a) - G.dist(w, b); })
          .filter(function (x) { return self.readyCan(w, w.ready, Object.assign({}, ctx, { foe: x }), kind); })[0];
        if (near) cx = Object.assign({}, ctx, { foe: near });
      }
      if (!this.readyCan(w, w.ready, cx, kind)) continue; // (out of its reach: not asked, and it waits for the next -- readyCan)
      if (w.reaction <= 0) { this.readyLetGo(w, (cx.why ? String(cx.why).replace(/[.\s]+$/, '') + ', and ' : '') + 'no reaction is left to release it'); continue; } // (12-05: spent since the readying -- readyLetGo)
      yield* this.readySpring(w, w.ready, cx);
    }
  };
  // WITHIN REACH (11-05, his record of the Wet's Crawler, R1-R2: Lymen's readied Longsword, "a foe attacks one of us", was offered at the Crawler 20 ft off and refused it as out of
  // reach, twice; the lean, his "10 agreed"): a readied blade springs on 'ally' or 'cast' only when the foe who did it is within the blade's reach, a readied shot only in its range
  // and sight; a readied spell, a feature or an item only when it can reach someone the trigger points at (readyAuto's own answer: the foe, or the one of us struck or fallen); a
  // readied move always. One that cannot is not asked, and keeps its reaction for the next trigger (SRD 5.1: "you can either take your reaction right after the trigger finishes or
  // ignore the trigger")
  // the cures of a poison on one of `tgt`'s side that its friends standing hold now (the card of a poison that drops one, attack above): a paladin's Lay on Hands with 5 in
  // the pool (layOnHands' CURE POISON), Lesser Restoration or Protection from Poison castable now. Words for the card, "Lymen's Lay on Hands (5 from the pool)"
  Battle.prototype.poisonCures = function (tgt) {
    var self = this, out = [], CURES = { lesserrestoration: 'Lesser Restoration', protectionfrompoison: 'Protection from Poison' };
    this.units.forEach(function (w) {
      if (w === tgt || w.side !== tgt.side || w.dead || !(w.hp > 0) || w.summon || w.familiar || w.object) return;
      if (w.feats && (w.feats.lay || 0) >= 5) out.push(w.name + '\'s Lay on Hands (5 from the pool)');
      var es = []; try { es = D.magic.list(self, w, { anyTarget: true }) || []; } catch (e) { /* (no spells to ask) */ }
      Object.keys(CURES).forEach(function (id) { if (es.some(function (e) { return e.id === id && e.ok; })) out.push(w.name + '\'s ' + CURES[id]); });
    });
    return out;
  };
  Battle.prototype.readyCan = function (w, rd, ctx, kind) {
    if (!rd || rd.what === 'move') return true;
    var wk = w.weapon; if (rd.what === 'weapon' && rd.wp) w.weapon = rd.wp;
    try {
      if (rd.what === 'weapon' && kind !== 'down') return !!(ctx.foe && G.hostile(w, ctx.foe) && G.standing(ctx.foe) && this.canHit(w, ctx.foe));
      return !!this.readyAuto(w, rd, ctx);
    } catch (e) { return true; } finally { w.weapon = wk; } // (a question this can't answer: asked, as before)
  };
  // the readied thing, sprung: a player's hero aims it now (a request of its own, { aim }: js/ui.js -- the cursor on the one that set it off, X or the right button
  // holds it; 10-02, Griz: "or were you letting them pick target when the trigger went off, that's probably better"), the AI's goes where the trigger points (readyAuto).
  // It is done on a turn of its own (one weapon attack, the spell, or a move up to the speed), and the readier's own turn put back after. Held, it waits for the next
  Battle.prototype.readySpring = function* (w, rd, ctx) {
    var g = rd.what === 'spell' ? D.magic.geo(rd.id) : null, keep = w.turn, wk = w.weapon, cmd = null;
    w.turn = { move: rd.what === 'move' ? w.speed : 0, action: rd.what === 'move' ? 0 : 1, bonus: 0, attacksLeft: rd.what === 'weapon' ? 1 : 0, attackAction: rd.what === 'weapon', sneakUsed: false, disengaged: false, spellAction: null, bonusSpell: false, moved: 0, freeObj: false, readied: true };
    if (rd.what === 'weapon') w.weapon = rd.wp; // (the other weapon readied: in hand for the strike)
    try {
      // (a readied special centred on its user -- Group Hug, the Fountain -- with no one it would mend now: held on for the next trigger, the reaction kept. 10-08, Griz: "Just checked
      // and Goose can't ready Group Hug"; sprung on a miss it would have spent the special on nobody)
      if (rd.what === 'cmd' && rd.self && !this.commands(w).some(function (x) { return x.id === rd.cmd && x.ok; })) return false;
      // THE PING AT THE ASK (11-13 evening, Griz, playing it: "the 'ready' ping should play when i get the choice to use it or not"): a player's hero hears `ready` as the
      // choice comes up -- the aim, or NOW / HOLD -- whether it is then used or held; it is the ask's one sound (`quiet`: no popup under it; js/ui.js aimStart says none).
      // READY! and the gold ring still mark the firing, below; the AI's, never asked, sounds as it fires
      // THE WORD AT THE ASK (11-18, Griz: "I'm aiming to have it go every time the popup where the player has to choose to use it or not fires, so they realize the decision
      // suddenly before them is the 'ready' from that character"; his NOTES of 11-16, the Glowseep: "the ready word popup lands after the readied action?"): READY! in gold over
      // the one who holds it and the gold ring at their feet come up with the ping, as the choice does -- the aim, or NOW / HOLD -- not after the pick; used or held, once
      // (the one who readied brought into view first: the camera had followed the foe that walked up, and the word went up off the screen's edge)
      var asked = !byAI(w); if (asked) { if (this.keepInView) this.keepInView(w); D.sfx('ready'); FX.float('READY!', w, D.PAL.ramps.gold[4], true); if (FX.ring) FX.ring(w, 'gold', 30); this.readyAsked = { who: w.id, t: this.t, n: ((this.readyAsked && this.readyAsked.n) || 0) + 1 }; }
      if (byAI(w)) cmd = this.readyAuto(w, rd, ctx);
      else if (g && g.shape === 'self') cmd = yield { prompt: { quiet: true, who: w, title: w.name + ': THE READIED ' + rd.name.toUpperCase() + '?', lines: [ctx.why], opts: [{ label: 'CAST', value: { do: 'cast', target: w } }, { label: 'HOLD', value: null }] } };
      else if ((rd.what === 'cmd' && !rd.tool) || (rd.what === 'item' && rd.self)) cmd = yield { prompt: { quiet: true, who: w, title: w.name + ': THE READIED ' + rd.name.toUpperCase() + '?', lines: [ctx.why], opts: [{ label: 'NOW', value: rd.what === 'item' ? { do: 'item', id: rd.item, target: w } : { do: rd.cmd, target: rd.range ? ctx.foe : undefined } }, { label: 'HOLD', value: null }] } }; // (a readied special goes at the one that sprang it)
      else cmd = yield { aim: { who: w, rd: rd, ctx: ctx } };
      var fit = cmd && (rd.what === 'weapon' ? cmd.do === 'attack' && cmd.target : rd.what === 'move' ? cmd.do === 'move' : rd.what === 'cmd' ? cmd.do === rd.cmd : rd.what === 'item' ? cmd.do === 'item' && cmd.id === rd.item : cmd.do === 'cast');
      if (!fit) { if (!byAI(w)) this.card(['{g}' + w.name + ' holds the readied ' + rd.name + '.{/}'], 120); return false; }
      w.reaction = 0; delete w.ready;
      // THE READY FIRES, SEEN AND HEARD (11-13, his 10-13 "An indicator on screen with a sound when a readied action fires"): READY! in gold over the one who held it, a gold
      // ring at their feet and a sound of its own (js/audio.js `ready`), as it springs -- a hero's or a foe's, before the blow's own card and sounds
      this.readyFired = { who: w.id, t: this.t, n: ((this.readyFired && this.readyFired.n) || 0) + 1 }; if (!asked) { FX.float('READY!', w, D.PAL.ramps.gold[4], true); if (FX.ring) FX.ring(w, 'gold', 30); D.sfx('ready'); } // (a player's saw and heard it at the ask, above; the AI's, never asked, as it fires)
      if (w.conc && w.conc.id === 'ready') delete w.conc; // (the held magic is let go into the cast: no undo)
      var tn = cmd.target && cmd.target.id != null ? cmd.target : cmd.target && cmd.target.units && cmd.target.units[0];
      this.card(['{o}' + w.name + '{/}: the readied ' + (rd.what === 'move' ? 'move' : rd.what === 'cmd' ? rd.name.toUpperCase() : rd.name) + (tn && tn !== w ? ', at ' + Battle.nm(tn) : '') + '.  {g}(' + ctx.why + '){/}']);
      if (rd.what === 'weapon') {
        if (rd.wp.ammo) { var left = this.ammoLeft(w); if (left) this.spendAmmo(w); else { this.card(['{o}' + w.name + ' has no ' + this.itemName(rd.wp.ammo).toLowerCase() + ' left.{/}'], 120); return true; } }
        if (cmd.target.tendril) yield* this.strikeTendril(w, cmd.target, rd.wp); else yield* this.attack(w, cmd.target, rd.wp, { ready: true });
      } else if (rd.what === 'spell') {
        if (rd.level) w.slots[rd.slot - 1]++; // (spent at the readying; the cast spends it again)
        yield* D.magic.cast(this, w, rd.id, rd.slot, cmd.target);
      } else if (rd.what === 'cmd' || rd.what === 'item') {
        yield* this.exec(w, cmd); // (the feature, the action or the item, as on a turn: the readier's own turn for it, battle.js above)
      } else {
        var rm = G.reach(w, w.turn.move), path = G.path(rm, cmd.x, cmd.y);
        if (path && path.length && rm[cmd.x + ',' + cmd.y] && rm[cmd.x + ',' + cmd.y].stand) yield* this.moveAlong(w, path, { spend: true });
      }
      return true;
    } finally { w.turn = keep; w.weapon = wk; }
  };
  // the AI's readied thing, where the trigger points: a blade or a foe's spell at the one that set it off (or another in reach), a friend's spell on the one struck or
  // fallen (or itself), an area on the foe's square; a move back out of its reach, or to the side of the one who fell. null: nothing it can do with it now (held)
  Battle.prototype.readyAuto = function (w, rd, ctx) {
    var self = this, M = D.magic, foe = ctx.foe && G.hostile(w, ctx.foe) && G.standing(ctx.foe) ? ctx.foe : null, ally = ctx.ally && !G.hostile(w, ctx.ally) && !ctx.ally.dead ? ctx.ally : null;
    if (rd.what === 'weapon') {
      var t = foe && this.canHit(w, foe) ? foe : this.units.filter(function (x) { return G.hostile(w, x) && G.standing(x) && !x.ethereal && self.canHit(w, x); })[0];
      return t ? { do: 'attack', target: t } : null;
    }
    if (rd.what === 'spell') {
      var g = M.geo(rd.id), ok = function (x) { return !!(x && M.targetOK(self, w, g, x)); };
      if (g.shape === 'self') return { do: 'cast', target: w };
      if (g.effects && ctx.effect) { // (Dispel Magic readied against a spell: an empty square of what it laid, else the one of ours it marked -- the trigger's own target, 10-02)
        var sqs = (ctx.effect.sq || []).filter(function (q) { return !G.occupant(q[0], q[1]) && M.effectsAt(self, q[0], q[1]).length && Math.max(Math.abs(q[0] - w.x), Math.abs(q[1] - w.y)) * 5 <= (g.range || 0) && G.losPoint(w.x, w.y, q[0], q[1]); });
        if (sqs.length) return { do: 'cast', target: { x: sqs[0][0], y: sqs[0][1] } };
        var mk = (ctx.effect.units || []).filter(function (x) { return !G.hostile(w, x) && ok(x); })[0];
        if (mk) return { do: 'cast', target: mk };
      }
      if (/^(rays|darts)$/.test(g.shape)) { if (!ok(foe)) return null; var n = (g.n || 1) + Math.max(0, (rd.slot || 0) - (rd.level || 0)), us = []; for (var k = 0; k < n; k++) us.push(foe); return { do: 'cast', target: { units: us } }; }
      if (/^(sphere|cube)$/.test(g.shape)) return foe && M.area(w, g, foe.x, foe.y, M.aimAt(foe, g)).length ? { do: 'cast', target: { x: foe.x, y: foe.y, z: M.aimAt(foe, g) } } : null; // (at the foe's height: areas by height, 10-15)
      if (/^(cone|line|wave)$/.test(g.shape)) return foe && M.area(w, g, foe.x, foe.y, M.aimAt(foe, g)).length ? { do: 'cast', target: { x: foe.x, y: foe.y, z: M.aimAt(foe, g) } } : null;
      if (g.shape === 'allies') { var a = ok(ally) ? ally : ok(w) ? w : null; return a ? { do: 'cast', target: { units: [a] } } : null; }
      if (g.side === 'ally' || g.shape === 'touch') { var b = ok(ally) ? ally : ok(w) ? w : null; return b ? { do: 'cast', target: b } : null; }
      return ok(foe) ? { do: 'cast', target: foe } : null;
    }
    if (rd.what === 'cmd') { // (a feature or an action: at once, or -- one that takes a target -- Help at the foe beside it, Lay on Hands on the friend beside it)
      if (!rd.tool) return { do: rd.cmd };
      if (rd.cmd === 'help') return foe && G.dist(w, foe) <= 5 ? { do: 'help', target: foe } : null;
      if (rd.cmd === 'lay') return ally && G.dist(w, ally) <= 5 ? { do: 'lay', target: ally } : null;
      return null;
    }
    if (rd.what === 'item') { // (a potion on the friend who fell, a flask at the foe, or its own)
      if (rd.self) return { do: 'item', id: rd.item, target: w };
      var it = [ally, foe, w].filter(function (x) { return x && self.itemTargetOK(w, rd.item, x); })[0];
      return it ? { do: 'item', id: rd.item, target: it } : null;
    }
    var to = rd.trigger === 'down' ? ally : null, from = to ? null : foe;
    if (!to && !from) return null;
    var rm = G.reach(w, w.turn.move), best = null, bs = -1e9;
    Object.keys(rm).forEach(function (k) { var e = rm[k]; if (!e.stand) return; var s = (to ? -G.dist(to, w, null, null, e.x, e.y) : G.dist(from, w, null, null, e.x, e.y)) * 10 - e.cost / 10; if (s > bs) { bs = s; best = e; } });
    return best && (best.x !== w.x || best.y !== w.y) ? { do: 'move', x: best.x, y: best.y } : null;
  };
  // the seams the other three triggers are told at: after every attack (a foe's at one of us: 'ally'; one of us down by it: 'down'), and after every spell (a foe's in
  // sight: 'cast'; and the downs again). The readied ones go "right after the trigger finishes" (SRD 5.1)
  var attack0 = Battle.prototype.attack;
  Battle.prototype.attack = function* (att, tgt, atk, o) {
    var throws0 = this.thrownLeft(att, atk);
    o = o || {}; this.harrySnap(); // (o.struck: the one the blow hit -- "a friend strikes a foe"; harrySnap: the look "a friend harries a foe" is told from, 11-13)
    var str0 = this.striker; this.striker = att; // (whose blow this is, for its length: js/features.js F.harmed)
    try { yield* attack0.call(this, att, tgt, atk, o); } finally { this.striker = str0; }
    if (this.flying && this.flying.u === att) this.landThrow(); // (the thrown weapon on the floor, or gone: 11-10)
    if (throws0 > 0 && throws0 !== Infinity && !this.thrownLeft(att, atk)) this.card(['{g}(' + Battle.nm(att) + ' has thrown ' + (att.side === 'foe' && !att.named ? 'its' : 'the') + ' last ' + atk.name.toLowerCase().replace(/^thrown /, '') + '){/}'], 160); // (spendThrow)
    yield* this.readyForced();
    if (D.features && D.features.greenAsk) yield* D.features.greenAsk(this); // (WHAT FALLS, FEEDS: a player's Green Return paladin is asked once the blow that dropped one is done -- js/features.js F.greenAsk; a seam here since 11-03, F.greenHook wrapped this from outside)
    if (tgt && this.readyArmed()) yield* this.readyAfter({ kind: 'ally', foe: att, ally: tgt, hit: o.struck });
    yield* this.harryTold(att);
    if (D.features && D.features.preyAfter) yield* D.features.preyAfter(this, att, tgt, atk, o); // (the Hunter's Prey, SRD 5.1: Giant Killer's blow back, Horde Breaker's one more -- js/features.js, 11-20)
  };
  // Stab Debut (the game's Cutthroat, 10-29 -- Griz: "replace 'opening cut' with 'Stab Debut' where she gets a straight weapon damage attack (no bonuses) on targets that
  // haven't first-turned"): with the Attack action at one that has not had its first turn, one more attack at it, its damage the weapon's dice alone -- no ability modifier,
  // no Sneak Attack, no rider (atk.plain); a critical doubles its dice and keeps its own extras (10-30, his "restore the 'on crit' properties to it"). The seat's reading: free,
  // once a turn, the same one, while it stands; a bow spends its arrow
  Battle.prototype.stabDebut = function* (u, tgt) {
    var T = u.turn; if (!T || T.debutDone || !tgt || tgt.dead || tgt.hp <= 0 || !RU.canAct(u) || u.dead || u.hp <= 0) return;
    // (any weapon attack, a bow's too -- RULED 10-31, Griz: "weapon attack, check arrow burn": the shot spends its arrow at the Attack, the debut its own, one an attack as the
    // SRD spends ammunition; the quiver empty after the first, said, not skipped in silence)
    if (u.weapon.ammo) { if (!this.ammoLeft(u)) { this.card(['{g}(' + nameOf(u) + ' has no ' + this.itemName(u.weapon.ammo).toLowerCase() + ' left for the stab debut.){/}'], 120); return; } this.spendAmmo(u); }
    T.debutDone = true;
    this.card(['{y}' + nameOf(u) + '{/}: {o}STAB DEBUT{/}  {g}(' + Battle.nm(tgt) + ' has not had its first turn: one more, the weapon\'s dice alone){/}'], 160);
    yield* this.attack(u, tgt, Object.assign({}, u.weapon, { mod: 0, plain: true, name: u.weapon.name + ' (stab debut)' }));
  };
  // forced moves (10-06, the grid's rules §2.5; SRD 5.1 Ready: "right after the trigger finishes"): a body set down by something not its own walk -- pushed (Thunderwave, Gust of
  // Wind, Repelling Blast, a shove: magic.js M.push), a rider pulled off or thrown off and dropped beside (dismount), a cushion shoved out from under a fall (landOn), one knocked over
  // a ledge (knockOff) -- goes on B.shoved where it lands, and the readied strikes are asked of it once the action that moved it is done: the end of every exec, of every attack, and
  // the AI's own shove (ai.js shoveOff). The Keeper's Wave asks the hook itself (keeper.js, the pattern this follows); asked twice, the second finds nothing new (readyHook's `had`)
  Battle.prototype.forced = function (w) { if (w && w.tendrilUp) { w.tendrilUp.x = w.x; w.tendrilUp.y = w.y; } /* (pushed in the air, still on the tendril) */ if (w && !w.dead) { (this.shoved = this.shoved || []).push(w); if (this.harrySeen) (this.harryPushed = this.harryPushed || []).push(w); } }; // (harryPushed: "a friend harries a foe", harryTold -- 11-13)
  Battle.prototype.readyForced = function* () {
    var s = this.shoved; if (!s || !s.length) return;
    this.shoved = [];
    if (!this.readyArmed() || this.over()) return;
    for (var i = 0; i < s.length; i++) if (s.indexOf(s[i]) === i && G.standing(s[i])) yield* this.readyHook(s[i]);
  };
  var exec0 = Battle.prototype.exec;
  Battle.prototype.exec = function* (u, c) { this.harrySnap(); var r = yield* exec0.apply(this, arguments); this.tendrilCheck(); yield* this.readyForced(); yield* this.harryTold(u); /* (a shove, a grapple, a feature that lays a condition: "a friend harries a foe", 11-13) */ if (D.features && D.features.greenAsk) yield* D.features.greenAsk(this); /* (WHAT FALLS, FEEDS, as in attack above: the command done) */ return r; };
  var cast0 = D.magic.cast, ZK = ['grounds', 'zones', 'darks', 'webs', 'walls', 'auras', 'wards', 'beads', 'lights', 'spirits', 'shells'];
  D.magic.cast = function* (B, u, id, slot, t) {
    // (what the spell does, for "you see a foe cast a spell": the creatures it hurt or marked, the squares of what it laid -- told only with a ready armed)
    var pre = B && B.readyArmed && B.units && B.readyArmed() ? { z: {}, hp: {}, c: [] } : null;
    if (pre) { ZK.forEach(function (k) { pre.z[k] = (B[k] || []).slice(); }); B.units.forEach(function (w) { pre.hp[w.id] = w.hp; Object.keys(w.conds || {}).forEach(function (k) { var c = w.conds[k]; if (c && typeof c === 'object') pre.c.push(c); }); }); }
    // Sanctuary (SRD 5.1: "If the warded creature ... casts a spell that affects an enemy creature, this spell ends" -- 10-03, M.unward had no caller): a foe it was
    // aimed at, or one it hurt or laid something on (an area's catch), ends the caster's ward; a spell on friends keeps it
    var ward = u && u.conds && u.conds.sanctuary && B && B.units ? { hp: {}, c: {} } : null;
    if (ward) B.units.forEach(function (w) { if (!G.hostile(u, w)) return; ward.hp[w.id] = w.hp; ward.c[w.id] = Object.assign({}, w.conds); });
    if (B && B.harrySnap && B.units) B.harrySnap(); // ("a friend harries a foe": the look before the spell -- harryTold below, 11-13)
    var r = yield* cast0.apply(this, arguments);
    if (ward && u.conds.sanctuary && D.magic.unward) {
      var aimed = t && t.units ? t.units : t && t.hp != null ? [t] : [];
      var touched = aimed.some(function (w) { return w && w.hp != null && G.hostile(u, w); }) || B.units.some(function (w) { return ward.hp[w.id] != null && (w.hp < ward.hp[w.id] || w.dead || Object.keys(w.conds || {}).some(function (k) { return ward.c[w.id][k] !== w.conds[k]; })); });
      if (touched) D.magic.unward(B, u, 'a spell at a foe');
    }
    if (B && B.readyAfter && B.units && B.readyArmed()) {
      var ef = { units: [], sq: [] };
      if (pre) {
        ZK.forEach(function (k) { (B[k] || []).forEach(function (z) { if (pre.z[k].indexOf(z) < 0 && D.magic.effectSq) ef.sq = ef.sq.concat(D.magic.effectSq(B, k, z)); }); });
        B.units.forEach(function (w) { var hurt = pre.hp[w.id] != null && w.hp < pre.hp[w.id], marked = Object.keys(w.conds || {}).some(function (k) { var c = w.conds[k]; return c && typeof c === 'object' && pre.c.indexOf(c) < 0; }); if (hurt || marked) ef.units.push(w); });
      }
      yield* B.readyAfter({ kind: 'cast', foe: u, spell: id, effect: ef });
    }
    if (B && B.harryTold && B.units) yield* B.harryTold(u);
    if (B && D.features && D.features.greenAsk) yield* D.features.greenAsk(B); // (WHAT FALLS, FEEDS, as in attack above: the spell done)
    return r;
  };
  // leaving everyone's reach at once -- down into the ground, up into the air -- with no step to provoke on (moveAlong provokes square by square): the opportunity attacks of
  // those beside it that see it, each asked of a player's hero (SRD 5.1: "when a hostile creature that you can see moves out of your reach"). 10-02
  // `to` { fz }: a flier's rise or drop in place (flyLeave) -- only those whose reach it leaves at that height, the height's squares counted (10-21, his "reach to include
  // height-squares against flying opponents"; the fold's 2(b): the wizard rose 10 ft beside three goblins and no one struck)
  Battle.prototype.provoke = function* (u, why, to) {
    var T = u.turn || {}, self = this;
    if (T.disengaged || u.ethereal) return;
    var outAt = function (w) { if (!to) return true; var f0 = u.fz; u.fz = to.fz; try { return G.dist(w, u) > G.armOf(w); } finally { u.fz = f0; } };
    var prov = this.units.filter(function (w) { return G.hostile(u, w) && G.standing(w) && RU.canAct(w) && w.reaction > 0 && !w.conds.turned && !w.ethereal && !w.riding && !w.familiar && !(w.weapon && w.weapon.ranged) && G.dist(w, u) <= G.armOf(w) && outAt(w) && D.magic.sees(self, w, u) && !RU.charmedBy(w, u) && !(!w.acted && D.features && D.features.openingNight && D.features.openingNight(u)); }); // (Opening Night: 11-03)
    for (var k = 0; k < prov.length; k++) {
      var w = prov[k], take = true;
      if (w.side === 'party' && !w.guest && !w.ally) take = yield { prompt: { who: w, title: w.name + ': OPPORTUNITY ATTACK?', lines: [(u.side === 'foe' ? Battle.nm(u, true) : u.name) + ' is ' + (why || 'leaving') + ', out of ' + w.name + "'s reach." + (w.ready ? '  (the reaction is what the readied ' + w.ready.name + ' waits on)' : '')], opts: [{ label: 'STRIKE', value: true }, { label: 'LET IT GO', value: false }] } };
      if (!take) continue;
      w.reaction = 0;
      this.card(['{o}' + w.name + '{/}: an opportunity attack on ' + this.theOf(u) + ', ' + (why || 'leaving') + '.']);
      var atk = w.weapon || w.attacks.shortsword || w.attacks.longsword || w.attacks.bite || w.attacks[Object.keys(w.attacks).filter(function (k) { return !w.attacks[k].ranged; })[0]];
      if (!atk) continue;
      yield* this.attack(w, u, atk, { oa: true });
      if (u.hp <= 0 || u.dead) return;
      if (this.overStop(u)) return; // (Battle.overStop, 11-07)
    }
  };
  function nameOf(u) { return u.side === 'foe' ? u.name : u.name; }
  // a foe's attack as the log and the play record keep its head (11-05, Griz: "might be worth while to record attacker coordinates in the fights?", then "go on attacker location
  // to record"): after the head, "Crawler > Vivian  Feelers  (Crawler at 7,27, Large; Vivian at 6,26; reach 10 ft, 10 ft off)" -- each one's square (a big one's by its least x and
  // y, the grid's own), its size past Medium, the blow's reach or the shot's range, and the distance between them as the grid counts it. The head itself as ever (the benches and
  // the readers find a blow by "X > Y"); the card on the screen keeps its short head (Battle.card's logTail)
  Battle.SIZE_WORD = { 2: 'Large', 3: 'Huge', 4: 'Gargantuan' };
  // (12-11, Griz: "'SQUARES and the move lines should print a flier's height. It isn't built.' - definitely, creatures are on a 3D grid really": each one off its ground says
  // how high, "Stirge at 9,9, aloft 10 ft" -- G.heightWord; and a blow of ours carries the squares too when either is off its ground, Battle.tailWanted)
  Battle.upOf = function (u) { try { return G.heightWord ? G.heightWord(u) : null; } catch (e) { return null; } };
  Battle.tailWanted = function (att, tgt) { return att.side === 'foe' || !!(Battle.upOf(att) || Battle.upOf(tgt)); };
  Battle.atkTail = function (att, tgt, atk, melee) {
    var sq = function (u) { var s = u.size || 1, d = u === att && u.drawAt, up = Battle.upOf(u); return window.DS.stripCodes(String(nameOf(u))) + ' at ' + (d ? d.x + ',' + d.y : u.x + ',' + u.y) + (s > 1 ? ', ' + Battle.SIZE_WORD[Math.min(4, s)] : '') + (up ? ', ' + up : '') + (d ? ', its weapon at ' + u.x + ',' + u.y : ''); }; // (drawAt: a caster whose floating weapon swings -- Spiritual Weapon, js/grimoire.js -- stood beside the target for the blow; its own square is drawAt. 12-02, the grid seat: "Mender at 10,12" was the weapon's)
    var reach = melee ? (atk.reach || (atk === att.weapon ? G.armOf(att) : G.reachOf(att, null))) : 0, rg = !melee && atk.range ? [].concat(atk.range).join('/') + ' ft' : '';
    var ft = '?'; try { ft = G.dist(att, tgt); } catch (e) { /* (a thing with no square of its own) */ }
    return '  (' + sq(att) + '; ' + sq(tgt) + '; ' + (melee ? 'reach ' + reach + ' ft, ' : rg ? 'range ' + rg + ', ' : '') + ft + ' ft off)';
  };
  // a unit the AI runs (a foe, a guest, a hero on the bench): its reactions are decided, never asked (09-28, the class NPCs)
  function byAI(u) { return u.side !== 'party' || !!u.guest; }
  function M16() { return D.magic; }
  function slotFor(u, min) { for (var i = min - 1; i < (u.slots || []).length; i++) if (u.slots[i] > 0) return i + 1; return 0; }
  function faceTo(a, b) {
    var ax = a.x + ((a.size || 1) - 1) / 2, ay = a.y + ((a.size || 1) - 1) / 2, bx = b.x + ((b.size || 1) - 1) / 2, by = b.y + ((b.size || 1) - 1) / 2;
    var dx = bx - ax, dy = by - ay, m = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
    if (!dx && !dy && typeof a.facing === 'number') return a.facing; // (at one's own square -- a spell cast on oneself, Shield of Faith, Healing Word: the facing kept; it read as S. 12-05, Griz: "Katarina - does she face south when self casting (vs whatever she was facing at start of turn)?")
    return D.spr.facingFor(Math.round(dx / m), Math.round(dy / m));
  }
  Battle.prototype.faceTo = faceTo;
  // a unit turns (to a blow's target, a spell's, a friend it helps): its watch is on a new side, so it looks again at the hidden among its enemies (battle.js findsHidden;
  // 10-04, Griz: every turn of the model -- two foes flanking it, two blows, two looks -- and a step turns it too, moveAlong)
  Battle.prototype.turnTo = function (u, f) { if (u.facing === f) return; u.facing = f; if (RU.canAct(u) && u.hp > 0) this.findsHidden(u); };

  // one blow of several kinds, one concentration save (the grid's rules §2.1, RULED 10-06 on the lane's lean): `parts` [[n, type], ...] land in order on u, each
  // its own hurt (resistance by kind), their `blow` banking what u took; then one save, DC 10 or half the sum (SRD 5.1 Concentration: "you make a separate saving
  // throw for each source of damage"). A part after u is dead is not dealt (one down still takes it, as before)
  Battle.prototype.blow = function () { return { took: 0 }; };
  // what brought a blow to 0, in the card's words: an immunity, or a resistance that rounded it down (11-10, his record of 11-09, his list RULED "fix": a resisted 1 read
  // "0 after the immunity"). Battle.hurt marks the blow (immune, halved)
  Battle.zeroWhy = function (bl) { return bl && bl.immune && bl.halved ? 'immunity and resistance' : bl && bl.immune ? 'immunity' : 'resistance'; };
  Battle.prototype.blowEnd = function (u, blow) {
    if (u.blowIn === blow) delete u.blowIn; if (blow && blow.took > 0 && !u.dead && u.hp > 0) D.magic.concCheck(this, u, blow.took); if (blow) blow.took = 0;
    if (blow && blow.cling) { var cl = blow.cling; blow.cling = 0; if (this.clingHurt(u)) this.clingSave(u, cl); } // (and one save for its hold on a face, on the same sum: his 12-10 record, the ettercap's one Bite, "HOLDS" at its teeth and "loses its hold" at its poison -- 12-21)
  };
  // one clinging to a face by its hands, that a blow may shake off (not one with Spider Climb, whose hold is no check's -- 10-05 night)
  Battle.prototype.clingHurt = function (u) { return !u.dead && u.hp > 0 && !!u.hang && !!u.hang.face && G.hanging(u) && !u.spiderClimb; };
  Battle.prototype.hurtAll = function (u, parts, src) {
    var bl = this.blow(), s = Object.assign({}, src || {}, { blow: bl });
    for (var i = 0; i < parts.length; i++) if (parts[i][0] > 0 && !u.dead) this.hurt(u, parts[i][0], parts[i][1], s);
    this.blowEnd(u, bl);
  };
  // damage lands: a flash, a number, and at 0 a hero goes down (and can be brought back), a foe dies
  Battle.prototype.hurt = function (u, n, type, src) { // (src: { magic: true } when the blow is magical -- a spell, a magic weapon, a monster's magical attacks)
    if (n <= 0) return;
    if (u.unhurt) return; // (one nothing hurts: the Feast's lamp -- js/waves.js lampUp `lampSafe`, 11-27)
    if (D.traits && D.traits.absorbs && D.traits.absorbs(this, u, n, type)) return; // (Lightning Absorption, the shambling mound: it heals instead -- js/traits.js, 11-14)
    if (this.castBy != null && this.castLevel != null && D.magic.accountAnswer) D.magic.accountAnswer(this, u, n); // (Called to Account: a called foe's spell that harms another -- js/grimoire.js, 10-30)
    var wasStill = !u.woken && !u.acted; // (a disguise this wound ends -- its Reveal plays below, not at its turn: js/ai.js wasStill)
    u.woken = true; // (the cloaker hangs as a cloak till it takes damage: ui.js unitObj)
    // Freeze (the water elemental, SRD 5.1: "If the elemental takes cold damage, it partially freezes; its speed is reduced by 20 feet until the end of its next turn" -- grimoire.js onStart)
    if (u.freeze && type === 'cold' && !u.dead) { var fz = !u.conds.frozen; u.conds.frozen = { till: { who: u.id, at: 'end', n: this.active === u ? 2 : 1 } }; if (fz) this.card(['{c}' + Battle.theName(u) + ' partially freezes:{/} {g}its speed 20 ft less till the end of its next turn{/}'], 200); }
    if (D.magic.preHurt) { n = D.magic.preHurt(this, u, n, type); if (n <= 0) return; } // (the Vigil's Keeper's Ward: js/features.js)
    // an object with a damage threshold (SRD 5.1 Objects: a blow under it is superficial) and resistance to everything (the skylight, 10-04 night)
    if (u.threshold && n < u.threshold) { FX.float('glances off', u, D.PAL.ramps.silver[5]); return; }
    if (u.object && u === this.skylight && this.skyHit == null) this.skyHit = this.round; // (the first bang on the glass: the garrison's hatch opens the round after -- Battle.hatchOut, 10-05)
    if (u.resistAll && !/^(poison|psychic)$/.test(type || '') && !(u.object && type === 'thunder')) /* (thunder shatters glass: the skylight's resistance to everything -- magically harder than glass -- stands against all but Shatter, the one area the SRD lets hurt an object; its threshold of 8 still holds. 10-05, Griz: "SRD only shatter is even nicer") */ { n = Math.floor(n / 2); if (n <= 0) return; }
    if (/fire|acid/.test(type || '')) u.burned = true; // a troll's regeneration reads this at its next turn
    if (type === 'fire' && D.magic.burnWebs) D.magic.burnWebs(this, G.foot(u)); // (fire on one standing in a web burns the web: magic.js)
    // Talmok rages when he is first hit: blades and fists do half from then on, his own blows +2
    // (the resistance is raised AFTER this blow's damage is reckoned, below -- 11-03, the desk's read of his record: "12 bludgeoning ... rages! ... resists bludgeoning: 12 > 6", the blow that
    // woke the rage halved by it. A rage is a bonus action in the SRD: the blow that lands before it lands whole)
    var rageNow = false;
    if (u.rageOnHit && !u.raging && !u.dead) { u.raging = true; rageNow = true; FX.ring(u, 'red', 30); D.sfx('crit'); this.card(['{r}' + u.name + '{/} roars and rages!  {g}(half from blades and blows; +2 to his own){/}']); }
    // Split (the black pudding): slashing or lightning on one of Medium size or more with 10 HP or more halves it into two
    // (`split: true` only -- the Jacket Bruiser's `split` is its mash's block, js/feast.js: since 11-26 a blade on the baked one halved it into two, his 11-27 "it split like an ooze")
    if (u.split === true && !u.dead && /slashing|lightning/.test(type || '') && u.hp >= 10 && (u.sizeClass || (u.size > 1 ? 'L' : 'M')) !== 'S' && this.alive('foe').length < 8) this.splitOff(u);
    // resistance halves a blow once, however many say so (SRD 5.1: "Multiple instances of resistance or vulnerability that affect the same
    // damage type count as only one instance" -- 10-03, the review seat's find: a raging barbarian under Warding Bond took a quarter)
    var resisted = false, n0 = n, whyN = '', self = this;
    // (what the halving made of the blow, in the log as well as the float -- 10-29, the notes seat reading his play record: "1d10+3 [4]+3 = 7 bludgeoning = 7" took the rat swarm
    // 22 to 19, and nothing on the page said why). Log only: the card on the screen stands as it is
    var noteN = function () { if (whyN && n !== n0 && self.logEntries) { self.logEntries.push({ id: null, text: 'R' + self.round + ' ' + (u.name || u.id) + ' ' + whyN + ': ' + n0 + ' > ' + Math.max(0, n) }); self.log = self.logEntries.map(function (e) { return e.text; }); } };
    if (u.immune || u.resist || u.vulnerable) {
      var ty = this.typed(u, n, type);
      if (src && src.blow && ty.why === 'immune') src.blow.immune = true; else if (src && src.blow && ty.why === 'resists') src.blow.halved = true; // (the card's word for a blow that came to 0: Battle.zeroWhy)
      if (ty.why) FX.float(ty.why === 'immune' ? 'immune: ' + type : ty.why, u, ty.why === 'vulnerable' ? D.PAL.ramps.gold[4] : D.PAL.ramps.silver[5]); // (says to what: the jelly and a blade)
      if (ty.why === 'resists') resisted = true;
      if (ty.why) whyN = ty.why === 'immune' ? 'is immune to ' + type : ty.why + ' ' + type;
      n = ty.n;
      if (n <= 0) { if (rageNow) u.resist = ['bludgeoning', 'piercing', 'slashing']; noteN(); return; }
    }
    if (rageNow) u.resist = ['bludgeoning', 'piercing', 'slashing']; // (Talmok's rage, raised: the NEXT blow is the first halved)
    // Damage Transfer (the cloaker): while it has someone engulfed -- or rides one, attached (the SRD's cloaker, 10-06) -- it "takes only half the damage dealt to it (rounded down),
    // and that creature takes the other half" (SRD 5.1; 11-03 -- till then the cloaker kept the half rounded up, and a single point whole)
    if (u.transfer && ((u.holding && u.holding.length) || (u.attached && u.riding && u.master)) && n > 0) {
      var vic = (u.holding && u.holding[0]) || u.master, keep = Math.floor(n / 2);
      if (vic && !vic.dead) { var pass = n - keep; n = keep; if (src && src.blow) src.blow.transfer = true; if (vic.hp > 0) { FX.float('transfer', vic, D.PAL.ramps.violet[4]); this.hurt(vic, pass, type); } if (n <= 0) return; } // (the half kept with the one it holds lying down too: no death saves here, so the other half goes nowhere -- 11-08, his record: Lymen's blows landed whole on it while Vivian lay at 0)
    }
    // a statue (petrified, SRD 5.1: "resistance to all damage", "immune to poison" -- js/grimoire.js M.petrify, 10-08)
    if (u.conds.petrified) { if (type === 'poison') { FX.float('immune: poison', u, D.PAL.ramps.silver[5]); if (src && src.blow) src.blow.immune = true; return; } if (!resisted) { n = Math.floor(n / 2); resisted = true; whyN = 'resists, stone'; FX.float('stone', u, D.PAL.ramps.silver[5]); } if (n <= 0) { noteN(); return; } }
    // Stoneskin (SRD 5.1: "resistance to nonmagical bludgeoning, piercing, and slashing damage" -- 10-03: a magic blade or a spell's hail lands whole)
    if (!resisted && u.conds.stoneskin && /bludgeoning|piercing|slashing/.test(type || '') && !(src && src.magic)) { n = Math.floor(n / 2); resisted = true; whyN = 'resists, Stoneskin'; FX.float('stoneskin', u, D.PAL.ramps.silver[5]); }
    // the class NPCs' wards (09-28, js/grimoire.js): Protection from Energy (one element halved), Protection from Poison, Rage (blades and
    // blows halved), Warding Bond (all of it halved -- and the one who bound it takes as much)
    var ward = u.conds;
    if (!resisted && ((ward.energyWard && ward.energyWard.type === type) || (ward.poisonWard && type === 'poison') || (ward.raging && /bludgeoning|piercing|slashing/.test(type || '')))) { n = Math.floor(n / 2); resisted = true; whyN = 'resists ' + type; FX.float('resists', u, D.PAL.ramps.silver[5]); }
    if (ward.wardingBond && n > 0) {
      if (!resisted) { n = Math.floor(n / 2); resisted = true; whyN = 'resists, Warding Bond'; } // (the bond's resistance counts once too; the one who bound it still takes what the ward-bearer takes)
      var bondBy = this.units.filter(function (w) { return w.id === ward.wardingBond.by && !w.dead && w.hp > 0; })[0];
      if (bondBy && bondBy !== u && n > 0) { FX.float('bond', bondBy, D.PAL.ramps.gold[4]); this.hurt(bondBy, n, 'bond'); if (bondBy.hp <= 0) delete ward.wardingBond; }
    }
    // concentration reads the damage taken, temporary hit points and a beast's shape included (SRD 5.1: "Whenever you take damage while you
    // are concentrating"; the DC "half the damage you take") -- one save a blow: the rest a reverted druid carries into their own shape
    // comes back `carried` and rolls none (10-03, the review: a temp-HP soak and Wild Shape both returned before the save)
    // (a blow of two kinds -- Ice Storm's hail and cold, Flame Strike's fire and radiant, a blade and its fire or a bite and its poison -- is one source, one save on the sum:
    // its parts carry one `blow` record and bank what they took, and the caller asks once at the end, Battle.blowEnd -- the grid's rules §2.1, SRD 5.1 "half the damage you take")
    noteN();
    if (resisted && src && src.blow) src.blow.halved = true;
    if (n > 0 && D.features && D.features.harmed) D.features.harmed(this, u); // (who has harmed whom: MARK THE DEBT, the Oath of the Ledger's -- js/features.js, 2027-01-01)
    var took = n, conc = function (B) { if (took > 0 && !(src && src.carried)) { if (src && src.blow) src.blow.took += took; else D.magic.concCheck(B, u, took); } };
    // the hurt hooks read the damage taken as concentration does, a temp-HP soak and a beast's hit points included: a pattern's trance broken, a laughing one's save, FIRST
    // BLOOD's rage, a Turn Undead's terror ended (D.magic.onHurt's chain: grimoire.js, features.js, monsterrules.js) -- once a blow, with the whole of it (11-10, his record of
    // 11-09, RULED "1 - fix": a blow on Vivian's temporary hit points left her entranced; till then a soaked blow, or one a beast's shape took, returned before the hooks)
    var hooks = function (B) { if (took > 0 && !(src && src.carried) && D.magic.onHurt && u.hp > 0 && !u.dead) D.magic.onHurt(B, u, took, type); };
    if (u.temp > 0) { var soak = Math.min(u.temp, n); u.temp -= soak; n -= soak; }
    if (u.conds.asleep && took > 0) { delete u.conds.asleep; FX.float('awake!', u, D.PAL.ramps.bone[2]); } // (a beast's shape asleep wakes too: it took the damage)
    // Wild Shape (js/features.js): the beast's hit points take it first; at 0 the druid comes back with the rest
    if (u.beast && n > 0) { if (n < u.beast.hp) { u.beast.hp -= n; u.flash = 10; FX.float('-' + n, u, D.PAL.ramps.red[4]); conc(this); hooks(this); return; } var over = n - u.beast.hp; conc(this); D.features.unshape(this, u, over, false, type, src); hooks(this); return; } // (the rest lands as the blow's own kind, its magic with it: the grid's rules §2.2; carried, it calls no hooks of its own -- these are the blow's, after it)
    if (n <= 0) { conc(this); hooks(this); return; }
    // a troll down at 0 (u.regenDown, below): more blows change nothing but the burning -- fire or acid, and it is dead there and then (RULED 10-06, Griz: "if hp drops to
    // 0 while burning = true, trigger troll death"; his "troll HP = 0 AND fire/acid = True ... trigger troll death" -- ours, not the SRD's wait for the start of its turn)
    if (u.regenDown && !u.dead) {
      u.flash = 10; FX.float('-' + n, u, D.PAL.ramps.red[4]);
      if (/fire|acid/.test(type || '')) { delete u.regenDown; u.dead = true; u.deadT = this.t; D.sfx('die'); this.card(['{o}' + Battle.theName(u) + ' burns where it lies. It is dead.{/}'], 260); }
      return;
    }
    // SPARED (12-21, the lanes desk; his card eyes-sacrifice-full-1112, "killed doran with a crit...", then "Let's leave them at 1 HP, Doran dying would be a save reload in most plays
    // and is fine rare"): one marked `spared` (the Waterbys at the supper, js/secondact.js) that a melee blow would drop is left at 1, and yields as anyone at half does. The SRD's own
    // choice, made for the player (Knocking a Creature Out: "When an attacker reduces a creature to 0 hit points with a melee attack, the attacker can knock the creature out"). A
    // spell, a shot or a throw kills as ever
    if (u.spared && u.side === 'foe' && u.hp > 0 && n >= u.hp && src && src.blow && src.blow.melee) n = u.hp - 1;
    var hp0 = u.hp; u.hp = Math.max(0, u.hp - n);
    if (u.hp <= 0 && u.mounted) Battle.dismount(this, u); // (a rider dropped comes off the grey: its own figure and square to fall in -- Battle.mountUp, 11-05)
    if (u.traces) this.hitAtTraces = true; // (nothing shows now: from their next moves they run, or he turns to fight: ai.js turn)
    if (u.displacement) u.conds.displaceOff = true; // the cloak falters when a blow lands
    u.flash = 10;
    // a sheet with a hit row flinches (played once, ui.js unitObj) when the blow doesn't drop it and it isn't mid-swing or mid-stride
    // the wound that ends a disguise (a sheet with Still and Reveal: the lamia's robed woman, the roper's stalagmite, the gargoyle's statue, the grick's rock) plays
    // the Reveal at once, the lamia's struck woman (`stillflinch`, the art desk's ART-125 batch H) first -- ui.js runs the one into the other (11-07, Griz: "Build it now");
    // before, the wound woke it straight to its idle and the Reveal waited for a turn it began still, so a blow popped the disguise with no reveal
    var spH = function (a) { return D.spr.anim(u.sheet, a) ? D.spr.duration(u.sheet, a) : 0; };
    if (u.hp > 0 && wasStill && D.spr.anim(u.sheet, 'still') && D.spr.anim(u.sheet, 'reveal')) { u.anim = D.spr.anim(u.sheet, 'stillflinch') ? 'stillflinch' : 'reveal'; u.animT = this.t; }
    else if (u.hp > 0 && (!u.anim || u.anim === 'idle' || u.anim === 'flinch' || ((u.anim === 'stillflinch' || u.anim === 'reveal') && this.t - (u.animT || 0) > spH('stillflinch') + spH('reveal'))) && D.spr.anim(u.sheet, 'flinch')) { u.anim = 'flinch'; u.animT = this.t; } // (a blow after the reveal has played: the creature's own flinch)
    FX.float('-' + n, u, D.PAL.ramps.red[4]);
    if (u.conds.hidden) delete u.conds.hidden;
    // massive damage (SRD 5.1: "When damage reduces you to 0 hit points and there is damage remaining, you die if the remaining damage equals or exceeds your hit point maximum";
    // at 0 already, a blow of the maximum): one of the party -- a hero, a guest, the Pocket DM's own -- is dead, not down, and no Relentless holds it (it is for "not killed
    // outright"); Death Ward's 1 HP still does, below. In a story fight the game is over (RULED 10-06, Griz: "This should probably go in both, and force a game-over reload in
    // story fights"). Foes fall at 0 as ever
    var past = hp0 > 0 ? n - hp0 : n;
    if (u.hp <= 0 && u.side === 'party' && !u.object && !u.familiar && !u.summon && !u.ally && !u.conds.deathWard && !u.dead && !u.fated && past >= u.maxhp) {
      var story = Battle.endsGame(this, u);
      this.card(['{r}' + u.name + ' is killed by MASSIVE DAMAGE.{/}  {g}(' + past + ' past 0, against ' + u.maxhp + ' hit points' + (story ? ' -- the story cannot go on without them' : '') + '){/}'], 400); // (RULED 11-13, Griz: "if MASSIVE DAMAGE is the only 'outright' go with MASSIVE DAMAGE" -- it is the only path that said "killed outright"; the card and the game-over line name it)
      this.lostForGood(u, u.name + ' was killed by MASSIVE DAMAGE.');
      if (D.traits && D.traits.onDown) D.traits.onDown(this, this.active, u);
      return;
    }
    // one of the party down already (at 0 before this blow, lying there): no second fall -- no "goes down." again, no Relentless at 1 from the floor, no second Rampage
    // (12-19, the grid seat grid-1219: his record of 12-09 20:37:54Z, the black pudding's Pseudopod, 5 bludgeoning then its acid on the druid the bludgeoning dropped,
    // "R4 Druid 3 goes down." twice -- a blow's later part fell on one its first had dropped; ai.js's own blows guard it, the attack's parts did not). MASSIVE DAMAGE above still reads it
    if (hp0 <= 0 && u.ko && u.side === 'party' && !u.object) return;
    if (u.hp <= 0 && (u.side === 'party' && !u.guest || u.npc) && u.feats && u.feats.relentless > 0) {
      // Relentless (the 8-bit game's own, js/battle.js: Lymen, once a day): the blow that would drop him leaves him at 1 (review 09-28 #3)
      // (a half-orc class NPC's Relentless Endurance too: js/classes.js)
      u.feats.relentless = 0; u.hp = 1; FX.ring(u, 'gold', 30); D.sfx('buff');
      if (D.spr.anim(u.sheet, 'relentless')) { u.anim = 'relentless'; u.animT = this.t; } // (a sheet's own Relentless row: to a knee, the sword planted, up -- Lymen's, art-wanted 59, 11-15)
      this.card(['{y}' + u.name + ' refuses to fall!{/}  {g}(Relentless: once a day, at 1 HP){/}']);
      conc(this); hooks(this); // (hurt, and still up: the hooks as any blow's)
      return;
    }
    // Death Ward (js/grimoire.js): the first fall stops at 1 (Goose's NOT TODAY lends it for a blow and says so itself: js/mpmon.js)
    if (u.hp <= 0 && u.conds.deathWard) { var dw = u.conds.deathWard; delete u.conds.deathWard; u.hp = 1; if (!dw.notToday) { FX.ring(u, 'gold', 30); this.card(['{y}' + (u.side === 'foe' ? Battle.nm(u, true) : u.name) + ' does not fall: the death ward holds.{/}']); } conc(this); hooks(this); return; }
    // Relentless (the giant boar: js/traits.js): a small blow that would drop it leaves it at 1
    if (u.hp <= 0 && D.traits && D.traits.refuse && D.traits.refuse(this, u, n)) { conc(this); hooks(this); return; }
    if (u.hp <= 0) {
      u.anim = 'hurt'; u.animT = this.t;
      if (D.traits && D.traits.onDown) D.traits.onDown(this, this.active, u); // (the gnoll's Rampage)
      D.sfx(u.side === 'party' ? 'ko' : 'die');
      if (u.familiar && D.familiar && D.familiar.vanish) D.familiar.vanish(this, u); // (a familiar at 0 HP is gone, not down: SRD 5.1)
      else if (u.ally && !u.fated) { u.dead = true; u.deadT = this.t; delete u.conds.ablaze; if (u.holding && u.holding.length) this.release(u); this.card(['{r}' + u.name + ' is cut down.{/}']); } // (one of ours the fight lent -- the Hex's men, the garrison: it dies as a foe does, 10-05)
      else if (u.side === 'party' && !u.object) { if (u.conds.pelt && D.features && D.features.peltOff) D.features.peltOff(this, u); u.ko = true; delete u.downSaid; /* (the Pelt's parts go at 0, 10-30) */ /* (downSaid: a fresh fall is said again at the turn, heroTurn -- 11-06) */ delete u.conds.ablaze; D.light.fell(this, u); var ltF = D.light.torchAt(this, u.x, u.y); this.card(['{r}' + u.name + ' goes down.{/}' + (ltF ? '  {g}The ' + D.light.word(ltF) + ' burns where ' + u.name + ' fell.{/}' : '')], undefined, undefined, D.clog ? D.clog.fall(this, u) + ' {o}down{/}' : undefined); } // (the name, never "him"; the light by its own word -- "The torch burns beside Aurdin" was the Ledger-Lamp on his own square, the Breach 10-11)
      else if (u.screenPane) { u.dead = true; u.deadT = this.t; D.generalCut.paneDown(this, u); } // (js/generalcut.js, 12-23)
      else if (u.object) { u.dead = true; u.deadT = this.t; this.breached = true; D.sfx('crit'); this.card(['{r}' + u.name.charAt(0).toUpperCase() + u.name.slice(1) + ' gives way!{/}  {g}(the Edifice is breached){/}'], 300); }
      // a troll at 0 is down, not dead (SRD 5.1 Regeneration: "The troll dies only if it starts its turn with 0 hit points and doesn't regenerate"; acid or fire stops it -- 10-05,
      // Griz: "i think the regen is there it's just turning off when they die"): it lies there, still a target, and gets up at its turn unless it burned (ai.js AI.turn)
      // (burned since the start of its last turn -- this blow's fire or acid, or an earlier one's: dead at once, RULED 10-06, Griz: "if hp drops to 0 while burning = true,
      // trigger troll death")
      else if (u.regen > 0 && u.burned) { u.dead = true; u.deadT = this.t; this.card(['{y}' + Battle.theName(u) + ' falls, burning. It will not knit: it is dead.{/}'], 300); if (u.holding && u.holding.length) this.release(u); }
      else if (u.regen > 0) { u.regenDown = true; u.conds.prone = true; delete u.knit;this.card(['{y}' + Battle.theName(u) + ' falls -- and starts to knit.{/}  {g}(fire or acid before its turn, and it is dead){/}'], 300); if (u.holding && u.holding.length) this.release(u); }
      else { u.dead = true; u.deadT = this.t; this.card(['{y}' + Battle.theName(u) + ' falls.{/}'], undefined, undefined, D.clog ? D.clog.fall(this, u) : undefined); /* (a named foe -- The Keeper -- has its own article: "The The Keeper falls", 10-02; and a name that opens with one, the lake's: Battle.theName) */ if (u.holding && u.holding.length) this.release(u); }
      // a darkmantle down off the one it rode, or off one who went down, now -- not at the coroutine's next step: the blow that ends the fight leaves no
      // next step, and the one it rode kept "attached" and "blinded" (10-01, the roper window's bench: Barley and Vivian, their darkmantles dead)
      this.rideSync();
      if (D.magic.onKill) D.magic.onKill(this, this.active, u); // (Dark One's Blessing: js/features.js)
      if (u.conc) D.magic.endConc(this, u, 'down');
      // one who runs the moment the one in charge is down (the wheelwright, when Hask falls): gone up the stair at once, before
      // anyone can cut him down -- the 8-bit's foeBolt, certain (review 09-28 #11: the wheelwright quest hangs on his getting away)
      if (u.side === 'foe') { var self = this; this.units.forEach(function (w) { if (w.side === 'foe' && w.bolts && w.bolts === u.kind && !w.dead && w.hp > 0) { w.dead = true; w.fled = true; w.deadT = self.t; if (w.holding && w.holding.length) self.release(w); D.sfx('run'); self.card(['{r}' + w.name + '{/} drops what he was holding and runs for the stair. He is gone.']); } }); }
    } else conc(this);
    hooks(this); // (a laughing one's save with advantage, a pattern broken: js/grimoire.js -- the hooks above)
    if (took > 0 && !(src && src.fall) && this.clingHurt(u)) { if (src && src.blow) src.blow.cling = (src.blow.cling || 0) + took; else this.clingSave(u, took); } // (a clinging climber hit: the hold, or the fall -- 10-04 night; a blow of several parts asks once, on the sum, at its end: blowEnd, 12-21)
  };
  // FLIGHT AT A HEIGHT (the grid's rules §2.17; RULED 10-08, Griz: "Where the mousewheel becomes the vertical selection - yes"; js/grid.js u.fz, G.flyReach): the move to
  // (x, y) at the layer z -- up first, or down last, level between; a rise or a sink 5 ft of movement a 5 ft (SRD 5.1 Flying). On the ground under it again, it is on the surface
  Battle.prototype.flyMove = function* (u, x, y, z) {
    var T = u.turn, e = G.flyReach(u, z, T.move)[x + ',' + y];
    if (!e || !e.stand) return false;
    var cur = G.gzAt(u, u.x, u.y), tr = Math.max(cur, z), v = G.feetUp(z - cur), path = [];
    if (x !== u.x || y !== u.y) { var f0 = u.fz; u.fz = tr; try { path = G.path(G.reach(u, T.move - v), x, y); } finally { u.fz = f0; } if (!path || !path.length) return false; }
    if (z > cur) { T.move -= v; yield* this.flyLeave(u, z); if (u.dead || u.hp <= 0 || !G.winged(u)) { this.cache = null; return true; } yield* this.flyTo(u, z); } else if (path.length) u.fz = tr;
    if (path.length) yield* this.moveAlong(u, path, { spend: true });
    if (z < cur && !u.dead && u.hp > 0 && G.winged(u) && T.move >= v) { T.move -= v; yield* this.flyLeave(u, z); if (!u.dead && u.hp > 0 && G.winged(u)) yield* this.flyTo(u, z); }
    if (u.fz != null && u.fz <= G.groundAt(u, u.x, u.y)) u.fz = null; // (down on the ground there: on the surface again)
    this.cache = null;
    return true;
  };
  // a rise or a drop in place to z leaves the reach of those it was beside: their opportunity attacks first (provoke's `to`; Disengage spares it, as a walk's)
  Battle.prototype.flyLeave = function* (u, z) { yield* this.provoke(u, z > G.gzAt(u, u.x, u.y) ? 'rising out of reach' : 'dropping out of reach', { fz: z <= G.groundAt(u, u.x, u.y) ? null : z }); };
  // up or down in place to z, a frame at a time (`land`: to the ground under it, and on the surface)
  Battle.prototype.flyTo = function* (u, z, land) {
    var z0 = G.gzAt(u, u.x, u.y), n = Math.max(4, Math.round(Math.abs(z - z0) / 4));
    // (a rise off the ground on a sheet with its own take-off -- the pegasus's `takeflight`, the art desk's 11-16 redraw (tools/pegasus-sheet.py): the row plays
    // once while the rise lifts it by the row's own `rise`, the share of the climb drawn at each frame (its first frames still on the ground, the wings
    // gathering); at the top it is aloft and its idle is its fly row (js/ui.js UI.aloftRow). The drawn lift was stripped at the cut: the grid's lift alone)
    var tk = z > z0 && !G.aloft(u) && D.spr.anim(u.sheet, 'takeflight');
    if (tk) {
      var tkF = tk.frames, tkS = (tk.fps || 10) / 60, tkR = tk.rise || null, tkD = Math.ceil(tkF / tkS);
      u.anim = 'takeflight'; u.animT = this.t;
      for (var k = 1; k < tkD; k++) {
        var tkP = k * tkS, tkI = Math.min(tkF - 1, Math.floor(tkP)), tkJ = Math.min(tkF - 1, tkI + 1);
        var tkL = tkR ? tkR[tkI] + (tkR[tkJ] - tkR[tkI]) * (tkP - Math.floor(tkP)) : Math.min(1, tkP / (tkF - 1));
        u.fz = z0 + (z - z0) * tkL; yield 1;
      }
      u.fz = land || z <= G.groundAt(u, u.x, u.y) ? null : z; u.anim = 'idle'; u.animT = this.t;
      return;
    }
    u.anim = 'walk'; u.animT = this.t;
    for (var i = 1; i <= n; i++) { u.fz = z0 + (z - z0) * i / n; yield 1; }
    u.fz = land || z <= G.groundAt(u, u.x, u.y) ? null : z; u.anim = 'idle'; u.animT = this.t;
  };
  // what brings a flier down (SRD 5.1 Flying Movement: "knocked prone, has its speed reduced to 0, or is otherwise deprived of the ability to move ... unless it has the ability to
  // hover"): down or dead, wingless (a Wild Shape's bat gone back to a druid), prone, held, unable to act, no speed. A floater hovers while it stands (RULED 10-06: it floats)
  Battle.flyWhy = function (u) {
    if (u.fz == null || !G.aloft(u)) return null;
    if (u.tendrilUp) return null; // (held up in the air by the tendril that has it, awake or down, till the grip ends: js/ai.js reelUp, 12-21)
    if (u.cine) return null; // (held up by a cutscene, whatever it is: GreyFang's end, js/trophy.js -- the Harbinger floating, GreyFang carried into the sky, 10-08)
    var c = u.conds || {};
    if (u.dead || u.hp <= 0) return u.dead ? 'dead' : 'down';
    if (u.floats) return null;
    if (u.roofHang) return null; // (hung from the roof by its base: held up while it lives, down when it dies -- 12-21)
    if (!u.flies) return 'no wings';
    if (c.prone) return 'knocked prone';
    if (c.restrained) return 'held';
    if (c.paralyzed || c.stunned || c.asleep || c.incapacitated || c.petrified) return 'it cannot act';
    if (u.speed === 0 || (RU.speedNow && RU.speedNow(u) === 0)) return 'no speed';
    return null;
  };
  Battle.prototype.flyCheck = function () { var self = this; this.tendrilCheck(); this.units.forEach(function (u) { if (u.fz == null) return; var why = Battle.flyWhy(u); if (why) self.flyFall(u, why); else if (!G.aloft(u) && !u.tween) u.fz = null; }); };
  // the fall (SRD 5.1 Falling: 1d6 bludgeoning a 10 ft, prone), as the cling's: down the tween, onto whoever stands under (the cushion: landOn)
  Battle.prototype.flyFall = function (u, why) {
    var fz = u.fz, ft = Math.round((fz - G.groundAt(u, u.x, u.y)) / G.map.def.step) * 2.5;
    u.fz = null; this.cache = null;
    u.tween = { fx: u.x, fy: u.y, fz: fz, t: 0, dur: this.pace(STEP_FRAMES + 6, true), mode: 'drop' };
    if (u.dead) return;
    this.forced(u);
    var onC = this.under(u), fd = ft >= 10 ? D.roll(Math.floor(ft / 10) + 'd6') : null;
    this.card(['{o}' + nameOf(u) + ' falls ' + ft + ' ft from the air (' + why + ')' + (onC.length ? ' onto ' + onC.map(nameOf).join(' and ') + (fd ? ': ' + fd.total + ' bludgeoning,' : ',') + ' and lands prone.' : (fd ? ': ' + fd.total + ' bludgeoning, and lands prone.' : ', and lands prone.')) + '{/}'], 260);
    if (onC.length) this.landOn(u, ft, null, { srd: true }); // (those under: shoved out, unhurt -- landOn's `srd`; the faller's whole fall below)
    if (!u.noProne && !RU.immuneTo(u, 'prone') && !(D.features && D.features.holdGround && D.features.holdGround(this, u, 'prone'))) u.conds.prone = true; // (HOLD GROUND, the Aura of Deep Roots, 10-30)
    if (fd) this.hurt(u, fd.total, 'bludgeoning', { fall: true });
  };
  // a clinging climber hit (10-04 night, Griz: "SRD say anything about clinging climbers, cause I think dex saving throws on damage..." -- the SRD 5.1 has nothing for a climber; a flier
  // knocked prone or held still falls, and concentration's save is the shape taken): a Dexterity save, DC 10 or half the damage, whichever is higher, or it loses its hold and falls
  // the height it had climbed (1d6 a 10 ft, prone). Ours, not the SRD's; the fall's own damage asks no second save
  // (`knocked`: the text of a forced fall -- a push -- in place of the save, which it does not get: magic.js M.push, 10-05)
  Battle.prototype.clingSave = function (u, dmg, knocked) {
    var dc = Math.max(10, Math.floor(dmg / 2)), sv = knocked ? null : RU.save(u, 'dex', dc), fz = u.hang.z, ft = Math.round((fz - G.map.gz(u.x, u.y)) / G.map.def.step) * 2.5;
    if (sv && sv.ok) { this.card(['{y}' + nameOf(u) + '{/} keeps its hold on the face: DEX ' + RU.saveText(sv) + ' against DC ' + dc + '  {n}HOLDS{/}'], 200); return; }
    delete u.hang; this.forced(u); u.tween = { fx: u.x, fy: u.y, fz: fz, t: 0, dur: this.pace(STEP_FRAMES + 6, true), mode: 'drop' }; // (a fall is a forced move: readyForced)
    var onC = this.under(u), fd = ft >= 10 ? D.roll(Math.floor(ft / 10) + 'd6') : null; // (onto whoever stood under it: the cushion, the dice split -- 10-05, landOn)
    this.card(['{o}' + nameOf(u) + (knocked || ' loses its hold: DEX ' + RU.saveText(sv) + ' against DC ' + dc) + ' -- falls ' + ft + ' ft' + (onC.length ? ' onto ' + onC.map(nameOf).join(' and ') + (fd ? ': ' + fd.total + ' bludgeoning, split,' : ',') + ' and lands prone.' : (fd ? ': ' + fd.total + ' bludgeoning,' : ',') + ' and lands prone.') + '{/}'], 240);
    if (onC.length) { this.landOn(u, ft, fd); return; }
    if (!u.noProne && !RU.immuneTo(u, 'prone') && !(D.features && D.features.holdGround && D.features.holdGround(this, u, 'prone'))) u.conds.prone = true; // (HOLD GROUND, the Aura of Deep Roots, as a fall from the air: the leveling lane, 10-31)
    if (fd) this.hurt(u, fd.total, 'bludgeoning', { fall: true });
  };
  // one who falls onto a square another stands on (10-05, Griz: "see about being under climbing heroes (and a giant falling on someone)" -- "make a climbing giant fall on the idgit
  // who ran underneath him (which will shove him to the nearest available square)" -- then, the same day: "A fall is a lot more time for players to wail on him, and melee might get
  // under him before he climbs too high... I'm thinking softening his landing is good and is story battle so SRD deviation is less problematic" · "idgit as a cushion"): whoever stood
  // under it is the cushion -- it takes the fall's damage (SRD 5.1 Falling: 1d6 bludgeoning a 10 ft), is knocked flat, and is shoved out from under to the nearest open square along
  // the ground, the faller's far side first; the faller lands prone too, by the SRD's Falling, its fall damage only the dice's other half (the Cowork seat's lean of 10-05, on its feet, OVERRULED the same evening, Griz: "It kicks out the person she falls on to the side and splits damage, but I think the giant should still prone and it is not currently set like that"; the lost climb is its cost). No
  // save for the cushion: it ran under a giant. On stone, the full SRD fall (the callers). One hanging over the square is not under it. Battle.under lists the cushions; landOn does
  // it to them. Called where a fall lands: clingSave, cutRope, moveAlong's drop
  Battle.prototype.under = function (u) {
    var foot = G.foot(u);
    return this.units.filter(function (w) {
      if (w === u || !G.present(w) || w.riding || (w.hang && G.hanging(w)) || G.aloft(w)) return false;
      return G.foot(w).some(function (q) { return foot.some(function (p) { return p[0] === q[0] && p[1] === q[1]; }); });
    });
  };
  // (fd: the fall's dice, rolled once by the caller; split -- the cushion takes the half rounded up, the faller the rest, and the faller lands prone: Griz, 10-05, on the cushion taking it all,
  // "little harsh, split damage?"; then that evening "I think the giant should still prone")
  // (`o.srd`: a flier's fall, 10-08 -- those under shoved out to the nearest square, no damage, no prone; the faller's own fall its caller's)
  Battle.prototype.landOn = function (u, ft, fd, o) {
    var srd = !!(o && o.srd), under = this.under(u), half = fd && !srd ? Math.ceil(fd.total / 2) : 0, rest = fd && !srd ? Math.floor(fd.total / 2) : 0;
    for (var i = 0; i < under.length; i++) {
      var w = under[i], to = Battle.shoveSq(w, u);
      this.card(['{o}' + nameOf(u) + ' comes down on ' + nameOf(w) + (fd ? ': ' + half + ' of the ' + fd.total + ' bludgeoning' : '') + ' -- ' + nameOf(w) + ' is shoved out from under' + (srd ? '' : ', flat') + (to ? ', to the nearest open square.' : ', with nowhere to go.') + '{/}'], 260); D.sfx('hit');
      if (half) this.hurt(w, half, 'bludgeoning', { fall: true });
      if (!srd && !w.noProne && !RU.immuneTo(w, 'prone') && !(D.features && D.features.holdGround && D.features.holdGround(this, w, 'prone'))) w.conds.prone = true;
      if (to) { w.tween = { fx: w.x, fy: w.y, fz: G.gzAt(w, w.x, w.y), t: 0, dur: this.pace(STEP_FRAMES + 4, true) }; w.x = to[0]; w.y = to[1]; w.anim = 'idle'; this.forced(w); }
    }
    if (under.length && rest > 0) this.hurt(u, rest, 'bludgeoning', { fall: true }); // (the faller's half)
    if (under.length && !u.noProne && !RU.immuneTo(u, 'prone') && !(D.features && D.features.holdGround && D.features.holdGround(this, u, 'prone'))) u.conds.prone = true; // (and the faller lands prone too, by the SRD's Falling -- Griz, 10-05 evening: "the giant should still prone")
    return under;
  };
  // the nearest open square to w along the ground (a ring at a time), the far side of u first
  Battle.shoveSq = function (w, u) {
    var fs = u.size || 1, cx = u.x + (fs - 1) / 2, cy = u.y + (fs - 1) / 2, z0 = G.gzAt(w, w.x, w.y), st = G.map.def.step, best = null, bd = 1e9;
    for (var r = 1; r <= 6 && !best; r++) for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      var x = w.x + dx, y = w.y + dy;
      if (!G.canStand(w, x, y) || Math.abs(G.gzAt(w, x, y) - z0) > st) continue; // (not over an edge, not up a face)
      var d = -Math.hypot(x - cx, y - cy); if (d < bd) { bd = d; best = [x, y]; }
    }
    return best;
  };
  // DEAD FOR GOOD (11-13, Griz, on the wisp's Consume Life: "build it and have it end the game 'character was lost the seep' - check for that with permadeath from massive
  // damage or what-have-you as well"): every way one of the party dies outright comes through here -- massive damage (hurt, above), the sixth level of exhaustion (js/rules.js
  // RU.exhaust), Consume Life (js/seep.js) -- dead, not down, and no healing reaches them (heal, below). Where a game is being played the fight is lost there and then
  // (over: slainLost) and its last card is `line`, the death's own by name (finish; in the house's game the game-over card after it, js/seep.js S.gameOver). Before 11-13 only a
  // story fight ended on it, and on the fight's own words; a road's or a floor's fight went on, and the dead one came back to the save merely down (js/house.js H.takeBack read
  // no death), healed by the next rest. On the Pocket DM's table and the class floor nothing is at stake past the fight: dead for the fight, and it goes on
  Battle.endsGame = function (B, u) { return !!(u && u.side === 'party' && !u.object && !u.familiar && !u.summon && !u.ally && (B.isStory() || (D.seep && D.seep.playing() && !B.o.pocket && !B.o.npc))); };
  Battle.prototype.lostForGood = function (u, line) {
    u.hp = 0; u.dead = true; u.slain = true; u.ko = true; u.deadT = this.t; u.anim = 'hurt'; u.animT = this.t; delete u.conds.ablaze; u.slainLine = line;
    D.sfx('ko'); FX.ring(u, 'red', 30); if (D.light && D.light.fell) D.light.fell(this, u);
    if (u.holding && u.holding.length) this.release(u);
    this.rideSync();
    if (u.conc) D.magic.endConc(this, u, 'dead');
    if (Battle.endsGame(this, u)) { this.slainLost = u; this.slainLine = line; }
  };
  Battle.prototype.heal = function (u, n) {
    var was = u.hp;
    if (u.slain) { this.card(['{g}' + u.name + ' is dead: no healing reaches them.{/}'], 240); return 0; } // (killed outright, massive damage: 10-06)
    // Chill Touch (SRD 5.1): no hit points come back till the caster's next turn
    if (u.conds.noHeal) { FX.float('no healing', u, D.PAL.ramps.violet[4]); this.card(['{p}' + u.name + ' cannot be healed: the grave\'s hand is on them.{/}'], 240); return 0; }
    // Beacon of Hope (SRD 5.1): a heal on one under it is the most it could be (the caster's heal says so: o.max)
    if (u.conds.beacon && arguments[2] && arguments[2].max) n = arguments[2].max;
    u.hp = Math.min(u.maxhp, u.hp + n);
    if (was <= 0 && u.hp > 0) { u.ko = false; u.anim = 'idle'; }
    FX.float('+' + (u.hp - was), u, D.PAL.ramps.moss[2]);
    if (u.hp > was) D.sfx('heal');
    return u.hp - was;
  };

  // ------------------------------------------------------------------ gear in the fight: the MENU's EQUIP, not a ring button (Griz, 09-27: "Don't add
  // a button for gear swapping, but ... apply the action cost for weapon swaps"). A swap is stowing one weapon and drawing
  // another: the turn's one free object interaction and a second one, which takes the action (SRD 5.1, Use an Object),
  // so a swap costs the action. A shield on or off is an action too; armour doesn't change in a fight. A weapon drawn into an EMPTY
  // hand is the free interaction alone (11-14: gearOptions).
  Battle.prototype.itemName = function (id) { var it = window.DS.DATA.items[id]; return it ? it.name : id; };
  function packOf(B, id) { return B.inv.filter(function (x) { return x.id === id; })[0]; }
  Battle.prototype.ammoLeft = function (u) { var s = packOf(this, u.weapon.ammo); return s ? s.n : 0; };
  // a shot with the quiver empty: said, nothing spent, and -- the action still whole -- another weapon offered, the swap the action as ever (10-13, the grid's rules §2h, Vivian
  // in the Grick Den; Griz: "warning bow is empty before weapon switch, offer weapon switch without arrow costing action on empty quiver (weapon switch would burn action)")
  Battle.prototype.emptyQuiver = function* (u) {
    var B = this, msg = u.name + ' has no ' + this.itemName(u.weapon.ammo).toLowerCase() + ' left for the ' + u.weapon.name + '.';
    var opts = byAI(u) ? [] : this.gearOptions(u).filter(function (o) { var wd = o.kind === 'weapon' && o.ok && window.DS.DATA.items[o.id].weapon; return wd && !(wd.ammo && !(packOf(B, wd.ammo) || {}).n); });
    if (!opts.length) { this.card(['{o}' + msg + '{/}'], 160); return; }
    var ans = yield { prompt: { who: u, title: u.name + ': THE QUIVER IS EMPTY', lines: [msg, 'Take up another weapon instead? The swap is the action.'],
      opts: opts.map(function (o) { return { label: o.label.toUpperCase(), value: o }; }).concat([{ label: 'NOT NOW', value: false }]) } };
    if (ans) this.swapGear(u, ans);
  };
  // THE LAST ARROW (12-02 evening, Griz: "warning on last arrow like we do last handaxe?"): the last handaxe's throw is asked first -- "THROW THE HANDAXE?", the warning "Your
  // last handaxe.", THROW or NOT NOW (Battle.throwWarn, exec 'throw') -- so the last of a bow's, a crossbow's or a sling's ammunition is asked the same way: SHOOT or NOT NOW,
  // nothing spent on NOT NOW. True: shoot it
  Battle.prototype.lastShot = function* (u, t) {
    var one = this.itemName(u.weapon.ammo).toLowerCase().replace(/s$/, '');
    var ans = yield { prompt: { who: u, title: u.name + ': SHOOT THE ' + u.weapon.name.toUpperCase() + '?', lines: ['At ' + Battle.theWord(t) + ', ' + G.range(u, t) + ' ft.', 'Your last ' + one + '.'],
      opts: [{ label: 'SHOOT', value: true }, { label: 'NOT NOW', value: false }] } };
    return !!ans;
  };
  Battle.prototype.spendAmmo = function (u) { var s = packOf(this, u.weapon.ammo); if (s && s.n > 0) s.n--; };
  // thrown weapons run out (the grid's rules §2.16; RULED 10-06, Griz: "pickup is bound to be a headache (art), they'll not use up ammo in 8-bit - gotta do it for pocket DM, do it"):
  // a thrown attack's `count` -- a foe's sheet (the ogre's three javelins, data/foes.js), a class hero's kit (two handaxes, SRD 5.1: js/classes.js) -- is spent a throw and never
  // picked up; with none left it is gone from the choices: off the unit's own sheet (and its `twin`, the melee of the one weapon: the gnoll's one spear), the class hero's alt
  // put away. Spent in this fight only; the 8-bit battle spends none
  Battle.thrownLeft = function (u, atk) {
    if (!atk || atk.count == null || !atk.ranged || atk.spell) return Infinity;
    return Math.max(0, atk.count - ((u.thrown || {})[atk.name] || 0)) + (atk.stack ? Math.max(0, atk.stack.n || 0) : 0); // (an ALT from the pack: its stack too -- 11-10)
  };
  Battle.prototype.thrownLeft = function (u, atk) { return Battle.thrownLeft(u, atk); };
  // the off hand's weapon thrown instead (SRD 5.1, two-weapon fighting: "If either weapon has the thrown property, you can throw the weapon"): its range, or none
  // THE BONUS ATTACK GOES TO THE OTHER HAND (RULED 2026-11-21, Griz -- "Drill threw his offhand weapon as attack and drew another one, kinda 3-weapon fighting. or two-weapon
  // one-hand fighting... doesn't seem appropriate to this feat"; "aha! but if both weapons are light and legal, the main hand becomes the offhand if you use your attack for the
  // throw?"; on the desk's "the bonus attack goes to the other hand from the one that made the action's attack, both weapons light", "yeah, let's get that in there"). SRD 5.1
  // (srd/08-combat.md, Two-Weapon Fighting): the bonus attack is "with a different light melee weapon that you're holding in the other hand". The turn's Attack action thrown
  // from the off hand (T.offAttacked, exec 'throw'): the bonus attack is the MAIN hand's weapon -- swung, or thrown if it has the property -- and the off hand's (drawn again or
  // not) does not swing that turn; otherwise the off hand's, as ever. The pair still R.twoWeapon's (both light, or his Symmetric Fighting pair); its damage R.offhandDamage's
  // (no ability modifier without the style), whichever hand. Null where there is no bonus attack to make
  Battle.bonusHand = function (u) {
    var T = (u && u.turn) || {}, R = window.DS.R, e = u && u.src && u.src.equip; if (!e || (u.conds && u.conds.disarmed)) return null;
    if (!R.twoWeapon(u.src).ok) return null;
    if (T.offAttacked && !T.mainAttacked) {
      if (!u.weapon || !e.weapon || u.sheathed || u.mainThrown || u.weapon.id === 'unarmed') return null;
      return { hand: 'main', w: u.weapon, id: e.weapon };
    }
    if (!u.offhand || u.offhandSheathed || u.offhandThrown) return null;
    return { hand: 'off', w: u.offhand, id: e.offhand };
  };
  Battle.handThrow = function (id) { var it = id && window.DS.R.item(id), wd = it && it.weapon; return wd && (wd.props || []).indexOf('thrown') >= 0 ? { range: wd.thrown || wd.throw || wd.range || [20, 60] } : null; };
  Battle.offThrow = function (u) { var it = u && u.src && u.src.equip && window.DS.R.item(u.src.equip.offhand), wd = it && it.weapon; return wd && (wd.props || []).indexOf('thrown') >= 0 ? { range: wd.thrown || wd.throw || wd.range || [20, 60] } : null; }; // (the item's own `thrown` range: content/items.json, the SRD's property on every thrown weapon since 11-10)
  // THROWN WEAPONS ARE PICKED UP (RULED 11-10, Griz: "pickup with auto-pack ground items at fight end (with an exception flag for metal items thrown into the ooze or jelly that
  // destroys them, rustmonster, etc - some projectiles won't be retrieval - probably probe the SRD for which we should apply that to)"; before, every throw was spent, his 10-06
  // "pickup is bound to be a headache (art)"). One of ours throws (spendThrow notes it, `flying`); the roll read (attack), it lands (landThrow): a hit at the target's feet, a miss
  // on the square past it from the thrower (or at its feet, where that is no floor); on deep water or nothing it is lost. On the floor it is `B.ground`, drawn there (groundObjs)
  // and named under the cursor (groundLine). One of the four walking onto it takes it up with the turn's free object interaction (groundStep: the pack's stack, the class kit's
  // count, the off hand -- back to whoever threw it); with that spent, it says so once and lies there. The fight won, or the foe yielded or fled, what still lies there is gathered
  // into the pack (gatherThrown, Battle.finish); a fight lost or run from leaves it. THE EXCEPTION (the SRD 5.1's three): a nonmagical weapon that HITS the gray ooze (Corrode
  // Metal, metal) or the rust monster (Rust Metal, metal) or the black pudding (Corrosive Form, metal or wood) is gone -- the SRD corrodes a weapon (-1, gone at -5) and destroys
  // ammunition; a stack keeps no one dagger's wear, so here it is destroyed, his flag. The ochre jelly and the gelatinous cube eat nothing that hits them (the SRD's blocks)
  Battle.eatsThrown = function (t, f) {
    var it = f.id && window.DS.R.item(f.id), wd = (it && it.weapon) || {}; if (!t || f.atk.magic || wd.bonus || wd.magic) return '';
    var metal = !/club|staff|sling|dart|whip|net\b/i.test(f.id || f.atk.name || '');
    if (t.corrosive === 'form') return 'is eaten in ' + Battle.theWord(t);
    if ((t.corrosive === 'metal' || t.corrosive === 'rust' || t.rustMetal) && metal) return t.rustMetal || t.corrosive === 'rust' ? 'rusts to nothing in ' + Battle.theWord(t) : 'is eaten in ' + Battle.theWord(t);
    return '';
  };
  Battle.floorAt = function (x, y) { var s = G.map && G.map.at(x, y); return !!(s && s.walk); }; // (a thrown weapon can lie there: not deep water, not a wall)
  Battle.prototype.landThrow = function () {
    var f = this.flying; this.flying = null; if (!f) return;
    var u = f.u, t = f.tgt, nmF = (f.id && window.DS.R.item(f.id) ? window.DS.R.item(f.id).name : f.atk.name || 'weapon').replace(/^Thrown /, ''), lc = nmF.toLowerCase();
    var eat = f.hit && Battle.eatsThrown(t, f);
    if (eat) { this.card(['{o}The ' + lc + ' ' + eat + '.{/}  {g}(gone: a nonmagical weapon that hits it is not picked up -- SRD 5.1){/}'], 220); return; }
    var sq = null;
    if (t) {
      var dx = Math.sign(t.x - u.x), dy = Math.sign(t.y - u.y), sz = t.size || 1, past = [dx > 0 ? t.x + sz : dx < 0 ? t.x - 1 : t.x, dy > 0 ? t.y + sz : dy < 0 ? t.y - 1 : t.y];
      sq = !f.hit && Battle.floorAt(past[0], past[1]) ? past : Battle.floorAt(t.x, t.y) ? [t.x, t.y] : null;
    } else if (Battle.floorAt(u.x, u.y)) sq = [u.x, u.y];
    if (!sq) { this.card(['{g}The ' + lc + ' is lost' + (t && G.map.at(t.x, t.y) && G.map.at(t.x, t.y).deep ? ' in the deep water' : '') + '.{/}'], 200); return; }
    (this.ground = this.ground || []).push({ id: f.id, name: nmF, x: sq[0], y: sq[1], by: u.id, how: f.how, atk: f.atk, alt: f.alt });
    this.logOnly([(u.name || u.id) + '\'s ' + lc + ' lies at ' + sq[0] + ',' + sq[1] + (f.hit ? ' (a hit: at its feet)' : ' (a miss)')]);
  };
  // the one thrown back where it came from: the pack's stack, the class kit's count, the off hand -- the thrower's again, whoever took it up
  Battle.prototype.groundBack = function (g) {
    var by = this.units.filter(function (w) { return w.id === g.by; })[0], went = 'kit'; // (went: where it went -- 'pack', 'off', 'main', 'alt', 'kit' (the class kit's count); the cards say it, 11-24)
    if (g.how === 'pack') { went = 'pack'; var st = (g.atk && g.atk.stack) || (this.inv || []).filter(function (s) { return s.id === g.id; })[0]; if (st) { st.n = (st.n || 0) + 1; if ((this.inv || []).indexOf(st) < 0) (this.inv = this.inv || []).push(st); } else (this.inv = this.inv || []).push({ id: g.id, n: 1 }); }
    else if (g.how === 'off' || g.how === 'main') { // (a hand's: back in the hand it left -- or, that hand filled again since (the off hand's draw, 11-11), with what is carried)
      if (by && g.how === 'off' && by.offhandThrown) { delete by.offhandThrown; went = 'off'; }
      else if (by && g.how === 'main' && by.mainThrown) { by.weapon = by.mainThrown; delete by.mainThrown; went = 'main'; }
      else if (by && (by.alt || g.alt) && (by.alt || g.alt).id === g.id && by.thrown && by.thrown[(by.alt || g.alt).name] > 0) { var aH = by.alt || g.alt; by.thrown[aH.name]--; by.alt = aH; went = 'alt'; } // (the ALT it was drawn from, back)
      else { went = 'pack'; var stH = (this.inv || []).filter(function (s) { return s.id === g.id; })[0]; if (stH) stH.n = (stH.n || 0) + 1; else (this.inv = this.inv || []).push({ id: g.id, n: 1 }); }
    }
    else if (by && by.thrown && g.atk && by.thrown[g.atk.name]) by.thrown[g.atk.name]--;
    if (by && g.how !== 'off' && g.how !== 'main' && !by.alt && g.alt) by.alt = g.alt; // (thrown to the last, its ALT put away: spendThrow -- back in hand)
    return went;
  };
  Battle.WENT = { pack: '; into the pack', off: '; back in the off hand', main: '; back in hand', alt: '; carried again', kit: '' }; // (groundBack's answer, said on the card: his 4-ogre door's "takes up the dagger on the way" was the second dagger into the pack, read as a free second dagger -- 11-24)
  // walking onto it: taken up with the turn's free object interaction (moveAlong, each square)
  Battle.prototype.groundStep = function (u) {
    if (!this.ground || !this.ground.length || !Battle.isHero(u) || this.active !== u || !u.turn || u.dead || u.hp <= 0) return;
    // ONLY ITS OWN (11-24, the desk's B4, RULED by his "leans otherwise approved"; his 4-ogre door of 11-24: Shield 3, sword and shield in hand, walked over Pike 4's handaxe and took it
    // up on the way, its free hand on an object spent unasked): the walk takes up the walker's own thrown weapon, as the turn's start does (groundUnder) -- a friend's waits for PICK UP
    var here = this.ground.filter(function (g) { return g.x === u.x && g.y === u.y && g.by === u.id; }); if (!here.length) return;
    var g = here[0], whose = 'the ';
    if (u.turn.freeObj) { if (!u.turn.groundSaid) { u.turn.groundSaid = true; this.card(['{g}' + u.name + ' passes over ' + whose + g.name.toLowerCase() + ': the hand on an object is spent this turn.{/}'], 180); } return; }
    u.turn.freeObj = true; this.ground.splice(this.ground.indexOf(g), 1); var wentS = this.groundBack(g); D.sfx('confirm');
    this.card(['{y}' + u.name + '{/} takes up ' + whose + g.name.toLowerCase() + ' on the way.  {g}(free: the hand on an object' + (Battle.WENT[wentS] || '') + '){/}'], 200);
  };
  // the fight's end: on a held field what still lies there comes back (won, the foe yielded or fled); lost or run from, it stays
  Battle.prototype.gatherThrown = function (o) {
    if (this.flying) Battle.prototype.landThrow.call(this);
    var gs = this.ground || []; if (!gs.length) return '';
    if (o !== 'won' && o !== 'yielded' && o !== 'fled') { this.ground = []; return ''; }
    var self = this, n = {}; gs.forEach(function (g) { Battle.prototype.groundBack.call(self, g); n[g.name] = (n[g.name] || 0) + 1; }); this.ground = [];
    return '{g}The thrown weapons are gathered up: ' + Object.keys(n).map(function (k) { return n[k] > 1 ? n[k] + ' ' + k.toLowerCase() + (/s$/.test(k) ? '' : 's') : 'a ' + k.toLowerCase(); }).join(', ') + '.{/}';
  };
  // under the cursor (ui.js, the square's line, bottom right)
  Battle.groundLine = function (B, u, x, y) {
    var gs = (B.ground || []).filter(function (g) { return g.x === x && g.y === y; }); if (!gs.length) return '';
    var by = B.units.filter(function (w) { return w.id === gs[0].by; })[0];
    return '{y}' + (by ? by.name + '\'s ' : 'a ') + gs[0].name.toLowerCase() + (gs.length > 1 ? ' and ' + (gs.length - 1) + ' more' : '') + ' on the floor{/}  ' + (u && Battle.isHero(u) ? (u.turn && u.turn.freeObj ? '{g}walked over, it waits: the hand on an object is spent this turn{/}' : '{n}walk over it: taken up (free: the hand on an object){/}') : '{g}picked up by one of the party walking over it{/}');
  };
  // drawn on its square: a tiny blade, axe, hammer or spear (ui.js, the floor's objects)
  var GLYPH = { blade: [[0, 0, 's'], [1, -1, 's'], [2, -2, 's'], [-1, 1, 'h'], [-2, 2, 'h'], [-1, -1, 'g'], [1, 1, 'g']], axe: [[-2, 2, 'h'], [-1, 1, 'h'], [0, 0, 'h'], [1, -1, 'h'], [2, -2, 's'], [1, -2, 's'], [2, -1, 's'], [3, -2, 's'], [2, -3, 's']],
    hammer: [[-2, 2, 'h'], [-1, 1, 'h'], [0, 0, 'h'], [1, -1, 's'], [2, -2, 's'], [0, -2, 's'], [2, 0, 's']], spear: [[-3, 3, 'h'], [-2, 2, 'h'], [-1, 1, 'h'], [0, 0, 'h'], [1, -1, 'h'], [2, -2, 's'], [3, -3, 's']] };
  Battle.groundObjs = function (B) {
    var P = D.PAL.ramps;
    return (B.ground || []).map(function (g, i) {
      var k = /axe/i.test(g.id || g.name) ? 'axe' : /hammer/i.test(g.id || g.name) ? 'hammer' : /spear|javelin|trident/i.test(g.id || g.name) ? 'spear' : 'blade', gz = G.map.gz(g.x, g.y);
      return { depth: g.x + g.y + 0.2, gz: gz, layer: 1, draw: function (ctx) {
        var c = D.iso.center(g.x, g.y, gz), p = D.iso.toScreen(c.x, c.y), ox = Math.round(p.x) + (i % 3) * 2 - 2, oy = Math.round(p.y) + (i % 2) * 2;
        var sc = Math.max(1, Math.round((D.iso.zoom || 1) * 0.6)); // (a pixel of it a pixel far out, more as the camera comes in)
        ctx.fillStyle = P.outline[0]; GLYPH[k].forEach(function (q) { ctx.fillRect(ox + q[0] * sc - 1, oy + q[1] * sc - 1, sc + 2, sc + 2); });
        GLYPH[k].forEach(function (q) { ctx.fillStyle = q[2] === 's' ? P.silver[5] : q[2] === 'g' ? P.gold[4] : P.leather[3]; ctx.fillRect(ox + q[0] * sc, oy + q[1] * sc, sc, sc); });
      } };
    });
  };
  // the thrown weapon a unit carries to throw, with one left (the ring's THROW, 10-15): a class hero's `alt` handaxes or daggers
  Battle.throwable = function (u) { var a = u && u.alt; return a && a.thrown && a.ranged && a.range && !(u.conds && u.conds.disarmed) && Battle.thrownLeft(u, a) > 0 ? a : null; };
  // THE THROW (RULED 2026-11-11, Griz to the desk, on his play of the bugbear ambush -- "couldn't figure out how to throw a dagger with drill, and I don't think I like the 'alt'
  // thing (which lacked a 'none' option to prevent accidental throwing)"; then "if offhand or pack contains throwable weapon (dagger, handaxe, etc) and hand is empty, in the wheel
  // under actions is 'throw', if offhand warn 'throw your offhand weapon'?", "1 -yes", "2 - swapping weapons is an action due to putting away, if offhand throw + more in-pack
  // auto-reload?", "3 - yes", "What about once a player digs into action to do a throw (each fight), it adds throw to the wheel next to attack and makes that click offering",
  // "approve leans 1 & 2 re throw"). By the SRD 5.1 (srd/08-combat.md: one free object interaction a turn -- "draw or sheathe a sword"; two-weapon fighting: "If either weapon has
  // the thrown property, you can throw the weapon"; srd/04-equipment.md Thrown): a throw is an attack -- one of the Attack action's, or the two-weapon bonus attack -- and the DRAW
  // of a carried one is the turn's free object interaction. What can be thrown (Battle.throwSrcs): the weapon in the main hand, the one in the off hand, or one CARRIED -- the
  // ALT (a class kit's handaxes, a card's second weapon, EQUIP's ALT from the pack) or a thrown weapon in the party's pack -- with a hand free to draw it (a two-handed weapon
  // lets one go, as a light is carried: js/light.js) and the free draw unspent
  Battle.isThrownItem = function (id) { var it = id && window.DS.R.item(id), wd = it && it.weapon; return !!(wd && (wd.thrown || (wd.props || []).indexOf('thrown') >= 0)); };
  Battle.thrownRange = function (id) { var it = id && window.DS.R.item(id), wd = (it && it.weapon) || {}; return (wd.thrown || wd.throw || (D.npc && D.npc.THROWN || {})[id] || [20, 60]).slice(); };
  Battle.drawHand = function (u) { var h = D.light.handsUsed(u); return D.light.handsFree(u) > 0 || (h.two && !h.torch && !h.off && !h.sh); };
  // a weapon in hand made a throw: its own die (a versatile die is a two-handed melee blow's), its range, `hand` -- counted by no count: it leaves the hand (Battle.throwAfter)
  function handThrowAtk(w, hand, id) {
    var it = id && window.DS.R.item(id), wd = (it && it.weapon) || {};
    var a = Object.assign({}, w, { ranged: true, thrown: true, range: Battle.thrownRange(id), hand: hand, id: id, count: null });
    if (wd.versatile && a.dice === wd.versatile) a.dice = wd.dmg;
    if (hand === 'off') a.offhandSwing = true; // (the off hand's item: js/monsterrules.js reads which weapon it was)
    return a;
  }
  // a pack's thrown weapon as an attack, built as the class sheet builds its ALT (js/classes.js NPC.unit): one a stack, kept on the unit for the fight
  Battle.packThrowAtk = function (u, s) {
    u.packThrows = u.packThrows || {};
    var a = u.packThrows[s.id];
    if (!a) {
      var h = u.src, it = window.DS.R.item(s.id), two = it && it.weapon && (it.weapon.props || []).indexOf('two-handed') >= 0;
      a = D.save.weaponOf(Object.assign({}, h, { equip: Object.assign({}, h.equip, { weapon: s.id, shield: two ? null : h.equip.shield }) }));
      a = handThrowAtk(a, null, s.id); delete a.hand; a.count = 0; a.packThrow = true;
      u.packThrows[s.id] = a;
    }
    a.stack = s; return a;
  };
  // the carried reserve of an item: the ALT when it is that weapon, and the pack's stack of it (one of the four's)
  Battle.prototype.reserveOf = function (u, id) {
    var n = 0; if (!id) return 0;
    if (u.alt && u.alt.thrown && u.alt.id === id) n += Battle.thrownLeft(u, u.alt);
    if (Battle.isHero(u)) (this.inv || []).forEach(function (s) { if (s.id === id && !(u.alt && u.alt.stack === s)) n += Math.max(0, s.n || 0); });
    return n === Infinity ? 99 : n;
  };
  Battle.throwSrcs = function (B, u) {
    var out = [], T = u && u.turn || {}; if (!u || !u.src || !u.src.equip || u.guest || (u.conds && u.conds.disarmed)) return out;
    var drawWhy = !Battle.drawHand(u) ? D.light.handsWhy(u) : T.freeObj ? 'the free draw is spent this turn' : '';
    if (u.weapon && u.weapon.id && u.weapon.id !== 'unarmed' && !u.sheathed && !u.mainThrown && Battle.isThrownItem(u.weapon.id)) out.push({ key: 'main', from: 'main', atk: handThrowAtk(u.weapon, 'main', u.weapon.id), name: u.weapon.name, n: 1, ok: true, why: '' });
    var oid = u.src.equip.offhand;
    if (u.offhand && !u.offhandSheathed && !u.offhandThrown && Battle.offThrow(u)) out.push({ key: 'off', from: 'off', atk: handThrowAtk(u.offhand, 'off', oid), name: u.offhand.name, n: 1, ok: true, why: '' });
    if (u.alt && u.alt.thrown && u.alt.ranged && u.alt.range && Battle.thrownLeft(u, u.alt) > 0) { var nA = Battle.thrownLeft(u, u.alt); out.push({ key: 'alt', from: 'alt', carried: true, atk: u.alt, name: u.alt.name, n: nA === Infinity ? 99 : nA, ok: !drawWhy, why: drawWhy }); }
    if (B && Battle.isHero(u)) (B.inv || []).forEach(function (s) {
      if (!(s.n > 0) || !Battle.isThrownItem(s.id) || (u.alt && u.alt.stack === s)) return;
      var a = Battle.packThrowAtk(u, s); out.push({ key: 'pack:' + s.id, from: 'pack', carried: true, atk: a, name: a.name, n: s.n, ok: !drawWhy, why: drawWhy });
    });
    return out;
  };
  Battle.throwSrc = function (B, u, key) { return key ? Battle.throwSrcs(B, u).filter(function (s) { return s.key === key; })[0] || null : null; };
  // what the source is called on the wheel: "DAGGER (OFF HAND)", "HANDAXE (PACK, 2)"
  Battle.throwLabel = function (s) { var nm = s.name.toUpperCase().replace(/^THROWN /, ''); return nm + (s.from === 'off' ? ' (OFF HAND)' : s.from === 'main' ? ' (IN HAND)' : s.from === 'pack' ? ' (PACK, ' + s.n + ')' : ' (CARRIED, ' + s.n + ')'); };
  // the remembered throw still there to throw this fight: its source, or an off hand that the next draw refills, or a hand's weapon with more carried
  Battle.prototype.throwKept = function (u) {
    var k = u.throwPick; if (!k) return false;
    if (Battle.throwSrc(this, u, k)) return true;
    if (k === 'off' && u.offhand && u.offhandThrown && this.reserveOf(u, u.src.equip.offhand) > 0) return true;
    return false;
  };
  // the warnings (his "if offhand warn 'throw your offhand weapon'?", "if the weapon from the pack wasn't in offhand but is magical or 'last' also warn?"): the lines, or none
  Battle.prototype.throwWarn = function (u, s) {
    var out = [], nm = s.name.toLowerCase().replace(/^thrown /, ''), id = s.atk.id;
    if (s.from === 'off') out.push('Throw your off-hand ' + nm + '? No off-hand swing until another is drawn.');
    if (s.from === 'main') out.push('Throw the ' + nm + ' in your hand? The hand is empty after it: an unarmed strike till it is taken up.');
    var left = s.carried ? s.n - 1 : this.reserveOf(u, id);
    if (left <= 0) out.push('Your last ' + nm + '.');
    if (s.atk.magic) out.push('A magic weapon: it lies where it lands until picked up.');
    return out;
  };
  // the off hand drawn again from the carried (his "if offhand throw + more in-pack auto-reload?", the desk's lean 2 approved: not with the free draw spent -- then at the turn's
  // start, by that turn's free draw): one of the reserve into the off hand, the free draw spent, said in the log
  Battle.prototype.reloadOff = function (u, atStart) {
    if (!u || !u.offhandThrown || !u.offhand || !u.turn || u.turn.freeObj || u.dead || u.hp <= 0) return false;
    var id = u.src && u.src.equip && u.src.equip.offhand; if (!id || this.reserveOf(u, id) <= 0) return false;
    var st = Battle.isHero(u) ? (this.inv || []).filter(function (s) { return s.id === id && s.n > 0 && !(u.alt && u.alt.stack === s); })[0] : null;
    if (st) st.n--; else if (u.alt && u.alt.id === id) this.takeCarried(u, u.alt); else return false;
    delete u.offhandThrown; u.turn.freeObj = true;
    this.card(['{y}' + Battle.nm(u, true) + '{/} draws another ' + u.offhand.name.toLowerCase() + ' into the off hand.  {g}(the free draw' + (atStart ? ' of this turn' : '') + '){/}'], 180);
    return true;
  };
  // THE FLOOR UNDERFOOT (2026-11-21 -- Griz's card note on Drill's daggers: "standing on dagger squares on the floor, bonus attack offhand wasn't in wheel"; then "how does the floor
  // pickup work as coded?", and on the desk's "Build pick-up from the square you stand on, and the equip menu's empty off hand?", "either send that to a seat ..."): a hero who
  // STARTS its turn on its own thrown weapon takes it up with that turn's free object interaction, before the off hand's draw from the carried (so the reserve is kept). The
  // seat's call, standing for his overrule: only its own at the turn's start -- another's waits for PICK UP, so a turn's free hand is not spent on a friend's axe unasked
  Battle.prototype.groundUnder = function (u, atStart) {
    if (!this.ground || !this.ground.length || !Battle.isHero(u) || !u.turn || u.turn.freeObj || u.dead || u.hp <= 0 || !RU.canAct(u)) return false;
    var here = this.ground.filter(function (g) { return g.x === u.x && g.y === u.y && (!atStart || g.by === u.id); }); if (!here.length) return false;
    var g = here.filter(function (x) { return x.by === u.id && x.how === 'off' && u.offhandThrown; })[0] || here.filter(function (x) { return x.by === u.id; })[0] || here[0];
    var by = this.units.filter(function (w) { return w.id === g.by; })[0], whose = by && by !== u ? by.name + '\'s ' : 'the ';
    u.turn.freeObj = true; this.ground.splice(this.ground.indexOf(g), 1); var wentU = this.groundBack(g); D.sfx('confirm');
    this.card(['{y}' + Battle.nm(u, true) + '{/} takes up ' + whose + g.name.toLowerCase() + ' from underfoot.  {g}(free: the hand on an object' + (atStart ? ' of this turn' : '') + (Battle.WENT[wentU] || '') + '){/}'], 200);
    return true;
  };
  Battle.prototype.reloadAtStart = function (u) { if (!u) return; this.groundUnder(u, true); if (u.offhandThrown) this.reloadOff(u, true); };
  // PICK UP (the ring, 11-21): one thrown weapon from the square stood on -- the turn's free interaction while it is unspent, else the action (SRD 5.1, srd/08-combat.md: "If you
  // want to interact with a second object, you need to use your action"; the seat's call, standing for his overrule)
  Battle.prototype.groundHere = function (u) { return (this.ground || []).filter(function (g) { return g.x === u.x && g.y === u.y; }); };
  Battle.prototype.pickUpThrown = function (u) {
    var T = u.turn, here = this.groundHere(u); if (!here.length || !T) return false;
    if (T.freeObj) { if (!(T.action > 0) || T.attacksLeft) return false; Battle.payAction(T); T.freeObj = false; var ok = this.groundUnder(u); T.freeObj = true; return ok; }
    return this.groundUnder(u);
  };
  // one of a counted thrown weapon taken (a throw, or the off hand's draw): its own first, then the pack's stack; with none left, gone from the choices
  Battle.prototype.takeCarried = function (u, atk) {
    if (atk.stack && !(atk.count - ((u.thrown || {})[atk.name] || 0) > 0)) atk.stack.n = Math.max(0, (atk.stack.n || 0) - 1); // (its own thrown first, then the pack's: gone from the pack -- 11-10)
    else { u.thrown = u.thrown || {}; u.thrown[atk.name] = (u.thrown[atk.name] || 0) + 1; }
    if (this.thrownLeft(u, atk) > 0) return;
    if (u.alt && u.alt.ranged && u.alt.name === atk.name && !(Battle.thrownLeft(u, u.alt) > 0)) u.alt = null;
    if (u.attacks && typeof u.attacks === 'object') { // (its own copy: the sheet's attacks are every one of its kind's)
      var own = Object.assign({}, u.attacks);
      Object.keys(own).forEach(function (k) { var a = own[k]; if (a && a.ranged && a.name === atk.name) delete own[k]; });
      if (atk.twin) delete own[atk.twin];
      u.attacks = own;
    }
  };
  // after a hand's throw: the hand empty (the off hand till the next draw; the main hand an unarmed strike till it is taken up)
  Battle.prototype.throwAfter = function (u, s) {
    if (s.from === 'off') { u.offhandThrown = true; if (!this.reloadOff(u)) this.card(['{g}(the ' + u.offhand.name.toLowerCase() + ' is thrown: the off hand empty' + (this.reserveOf(u, s.atk.id) > 0 ? ' -- another is drawn at the next free draw' : ' till it is taken up') + '){/}'], 160); }
    if (s.from === 'main' && !u.mainThrown) { u.mainThrown = u.weapon; u.weapon = D.save.weaponOf(Object.assign({}, u.src, { equip: Object.assign({}, u.src.equip, { weapon: null }) })); }
  };
  Battle.prototype.spendThrow = function (u, atk, tgt) {
    if (atk.hand) { // (a weapon in hand thrown: no count -- it leaves the hand (throwAfter), lands, and the hand it left takes it back: groundBack)
      if (u.side === 'party' && !atk.spell) { if (this.flying) this.landThrow(); this.flying = { u: u, atk: atk, tgt: tgt || null, how: atk.hand, id: atk.id || null, alt: u.alt, hit: false }; }
      return;
    }
    if (this.thrownLeft(u, atk) === Infinity) return;
    if (u.side === 'party' && atk.thrown && !atk.spell) { // (the throw in flight: where it lands once the roll is read -- Battle.landThrow, 11-10)
      if (this.flying) this.landThrow();
      var howF = atk.offhandSwing ? 'off' : atk.stack && !(atk.count - ((u.thrown || {})[atk.name] || 0) > 0) ? 'pack' : 'kit';
      this.flying = { u: u, atk: atk, tgt: tgt || null, how: howF, id: howF === 'off' ? (u.src && u.src.equip && u.src.equip.offhand) || null : atk.id || null, alt: u.alt, hit: false };
    }
    this.takeCarried(u, atk);
  };
  Battle.prototype.gearOptions = function (u) {
    var R = window.DS.R, h = u.src, T = u.turn, B = this, out = [];
    if (!h || u.guest || !T || !h.equip) return out;
    var busy = Battle.acts(T) && !T.attacksLeft ? '' : 'the action is spent', cur = R.item(h.equip.weapon); // (Haste's action may Use an Object: 10-13)
    var curTwo = cur && cur.weapon && (cur.weapon.props || []).indexOf('two-handed') >= 0;
    // THE DRAW INTO AN EMPTY HAND (11-14, Griz: "Check how we did away with ALT to make sure it's still true, then fix." -- probed: THE THROW of 11-11 made a carried weapon's draw the
    // turn's free object interaction, EQUIP's ALT row took NONE, and EQUIP here still charged the action for every change): a weapon taken up in a hand that holds none is one
    // interaction with an object -- "draw or sheathe a sword", SRD 5.1 -- so it is the turn's free one (T.freeObj, the same one PUT AWAY, the throw's draw and a torch spend);
    // with that spent it is the action, as a second interaction is. A swap (one stowed, one drawn) and a shield stay the action. o.free marks it for swapGear and the menu
    var emptyHand = (!h.equip.weapon || !!u.sheathed) && !(D.magicItems && D.magicItems.inHand(u)), freeNow = !T.freeObj, FREEW = '; free: the turn\'s one draw'; // (the Wand of Web in the main hand is not an empty hand: a weapon for it is a swap, the action -- 11-24)
    this.inv.forEach(function (s) {
      var it = window.DS.DATA.items[s.id];
      if (!it || it.kind !== 'weapon' || s.n <= 0 || !R.canEquip(h, it)) return;
      var wd = it.weapon, two = (wd.props || []).indexOf('two-handed') >= 0, drawW = emptyHand && freeNow, why = (drawW ? '' : busy) || (two && h.equip.shield ? 'two hands: the shield comes off first' : two && h.equip.offhand ? 'two hands: the off hand empties first' : ''); // (with a torch it is carried in one hand, and the torch falls when it swings: battle.js attack, 10-05)
      var ammo = wd.ammo ? ', ' + (packOf(B, wd.ammo) ? packOf(B, wd.ammo).n : 0) + ' ' + B.itemName(wd.ammo).toLowerCase() : '';
      out.push({ kind: 'weapon', id: s.id, label: it.name, note: wd.dmg + ' ' + wd.type + (wd.range ? ', ' + wd.range.join('/') + ' ft' : ', melee') + ammo + (drawW ? FREEW : ''), ok: !why, why: why, free: drawW });
    });
    // THE SECOND WEAPON CARRIED (11-10, the loans pulled -- it was put in the fight's pack, 10-01c): the hero's own `alt` (not an ALT named from the pack), and a swap trades
    // the two -- the carried one in hand, the one in hand carried (swapGear; kept after a Pocket DM fight, js/pocket.js PK.fightKept). The action, as any swap (his "2 - hold")
    var aIt = h.alt && !h.altPack && h.alt !== h.equip.weapon ? window.DS.DATA.items[h.alt] : null, aWd = aIt && aIt.kind === 'weapon' && aIt.weapon;
    if (aWd && R.canEquip(h, aIt) && !out.some(function (o) { return o.kind === 'weapon' && o.id === h.alt; })) {
      var aTwo = (aWd.props || []).indexOf('two-handed') >= 0, drawA = emptyHand && freeNow, aWhy = (drawA ? '' : busy) || (aTwo && h.equip.shield ? 'two hands: the shield comes off first' : aTwo && h.equip.offhand ? 'two hands: the off hand empties first' : '');
      var aAmmo = aWd.ammo ? ', ' + (packOf(B, aWd.ammo) ? packOf(B, aWd.ammo).n : 0) + ' ' + B.itemName(aWd.ammo).toLowerCase() : '';
      out.push({ kind: 'weapon', id: h.alt, own: true, label: aIt.name + ' (carried)', note: aWd.dmg + ' ' + aWd.type + (aWd.range ? ', ' + aWd.range.join('/') + ' ft' : ', melee') + aAmmo + (h.equip.weapon ? '; the ' + R.item(h.equip.weapon).name.toLowerCase() + ' carried' : '') + (drawA ? FREEW : ''), ok: !aWhy, why: aWhy, free: drawA });
    }
    // armour: never in a fight (SRD 5.1, Getting Into and Out of Armor: a minute or more to don or doff, a shield an action -- RULED 10-07, Griz: "SRD everywhere",
    // "I suspect my ladder exception was prior to the camp or an oversight"; the ladder's ARMOUR OFF and WEAR of 09-27 cut, and with them the ?fight= doors' that
    // rode on its mark). The camp's EQUIP changes it before a rung, free
    if (h.equip.shield) out.push({ kind: 'shieldoff', label: 'SHIELD OFF', note: 'into the pack: -' + ((R.item(h.equip.shield).shield || {}).ac || 2) + ' AC', ok: !busy, why: busy });
    else {
      var sh = this.inv.filter(function (s) { var it = window.DS.DATA.items[s.id]; return it && it.kind === 'shield' && s.n > 0 && R.canEquip(h, it); })[0];
      if (sh) out.push({ kind: 'shieldon', id: sh.id, label: 'SHIELD ON: ' + this.itemName(sh.id), note: '', ok: !busy && !curTwo && !u.torch && !h.equip.offhand, why: busy || (curTwo ? 'the weapon takes both hands' : u.torch ? 'the torch is in that hand' : h.equip.offhand ? 'the ' + this.itemName(h.equip.offhand).toLowerCase() + ' is in the off hand' : '') });
    }
    // the OFFHAND's weapon (RULED 10-15): into the pack, or one from it -- one-handed and melee -- each the action, as a weapon from the pack is (a light one swings as the off-hand attack)
    // (stowing alone is the free interaction too -- 11-14, Griz: "Yes, free", to "Make stowing alone through EQUIP in a fight free too?": "draw or sheathe a sword", SRD 5.1; as the ring's PUT AWAY)
    if (h.equip.offhand) out.push({ kind: 'offhandoff', label: 'OFF HAND: STOW ' + this.itemName(h.equip.offhand).toUpperCase(), note: 'into the pack' + (freeNow ? '; free: the turn\'s one object interaction' : ''), ok: freeNow || !busy, why: freeNow ? '' : busy, free: freeNow });
    else if (!h.equip.shield) this.inv.forEach(function (s) {
      var it = window.DS.DATA.items[s.id]; if (!it || s.n <= 0 || !R.offhandWeapon || !R.offhandWeapon(it) || !R.canEquip(h, it)) return;
      var why = (freeNow ? '' : busy) || (curTwo ? 'the weapon takes both hands' : u.torch ? 'the ' + D.light.word(u.torch) + ' is in that hand' : ''); // (the off hand is empty here: a draw, 11-14)
      out.push({ kind: 'offhandon', id: s.id, label: 'OFF HAND: ' + it.name, note: (R.offhandWord ? R.offhandWord(Object.assign({}, h, { equip: Object.assign({}, h.equip, { offhand: s.id }) }), s.id) : 'in the off hand') + (freeNow ? FREEW : ''), ok: !why, why: why, free: freeNow });
    });
    return out;
  };
  // the unit's second weapon as the grid reads it, after a trade (js/classes.js NPC.unit builds it at the start: the same reading -- held for the swing, a thrown one at the
  // item's own range with its one-handed die; one of it carried)
  Battle.altUnit = function (h) {
    var it = h.alt && window.DS.DATA.items[h.alt], wd = it && it.weapon; if (!wd) return null;
    var two = (wd.props || []).indexOf('two-handed') >= 0, a = D.save.weaponOf(Object.assign({}, h, { equip: Object.assign({}, h.equip, { weapon: h.alt, shield: two ? null : h.equip.shield }) }));
    var rng = wd.thrown || ((wd.props || []).indexOf('thrown') >= 0 ? wd.range : null) || (D.npc.THROWN || {})[h.alt];
    if (rng) { a.ranged = true; a.thrown = true; a.range = rng.slice(); if (wd.versatile && a.dice === wd.versatile) a.dice = wd.dmg; a.count = 1; }
    return a;
  };
  Battle.prototype.swapGear = function (u, o) {
    var R = window.DS.R, h = u.src, B = this;
    function give(id) { if (!id) return; var s = packOf(B, id); if (s) s.n++; else B.inv.push({ id: id, n: 1 }); }
    function take(id) { var s = packOf(B, id); if (s) s.n--; }
    if (!u.equip0) { u.equip0 = JSON.parse(JSON.stringify(h.equip || {})); u.alt0 = h.altPack ? undefined : (h.alt || null); } // (as it stood before the first swap: the Pocket DM keeps what the fight changed, js/pocket.js PK.fightKept -- 11-10; alt0: its own second weapon)
    var freeDraw = !!o.free && !u.turn.freeObj; // (a draw into an empty hand: the turn's one free object interaction -- gearOptions, 11-14)
    var wandWas = o.kind === 'weapon' && !!(D.magicItems && D.magicItems.inHand(u)); // (the wand in the main hand: back at the belt as the weapon comes up -- 11-24)
    if (freeDraw) u.turn.freeObj = true; else Battle.payAction(u.turn);
    D.sfx('confirm');
    if (o.kind === 'weapon' && o.own) { var held = h.equip.weapon || null; h.equip.weapon = h.alt; h.alt = held; u.alt = Battle.altUnit(h); delete u.conds.ablaze; } // (the carried one in hand, the one in hand carried: 11-10)
    else if (o.kind === 'weapon') { give(h.equip.weapon); take(o.id); h.equip.weapon = o.id; delete u.conds.ablaze; } // sheathed: the flame goes out
    if (o.kind === 'shieldoff') { give(h.equip.shield); h.equip.shield = null; }
    if (o.kind === 'shieldon') { take(o.id); h.equip.shield = o.id; }
    if (o.kind === 'offhandoff') { give(h.equip.offhand); h.equip.offhand = null; }
    if (o.kind === 'offhandon') { take(o.id); h.equip.offhand = o.id; }
    u.offhand = D.save.offhandOf(h); delete u.offhandSheathed; delete u.offhandThrown; // (the OFFHAND's weapon read again: 10-15)
    delete u.sheathed; u.weapon = D.save.weaponOf(h); u.attacks = u.weapon.loading ? 1 : u.attacksBase; // (a swap takes the new one up in hand: no weapon put away after it -- 10-05)
    // Mage Armor ends when its wearer puts on armour (robes aren't armour to it)
    if (R.armored(h) && (u.conds.mageArmor || (h.conds && h.conds.mageArmor))) { delete u.conds.mageArmor; if (h.conds) delete h.conds.mageArmor; }
    var ac = R.ac(h); if (u.conds.mageArmor && !R.armored(h)) ac = Math.max(ac, 13 + D.mod(u.abil.dex)); // Mage Armor cast in this fight
    u.baseAC = ac; u.armored = R.armored(h);
    var did = { weapon: (freeDraw ? 'takes up the ' : wandWas ? 'puts the wand at the belt and takes up the ' : 'stows one weapon and takes up the ') + u.weapon.name, shieldoff: 'slings the shield', shieldon: 'takes up the shield', offhandoff: 'stows the off hand\'s weapon', offhandon: 'takes up the ' + (u.offhand ? u.offhand.name : 'weapon') + ' in the off hand' }[o.kind];
    this.card(['{y}' + u.name + '{/} ' + did + (freeDraw ? (o.kind === 'offhandoff' ? ' (free: the turn\'s one object interaction).  AC ' : ' (free: the turn\'s one draw).  AC ') : ' (the action).  AC ') + RU.ac(u) + '  ' + u.weapon.name + ' ' + RU.sign(u.weapon.atk) + ', ' + u.weapon.dice + RU.sign(u.weapon.mod) + (u.weapon.ranged ? '  ' + u.weapon.range.join('/') + ' ft' : '')], 240);
  };

  // ------------------------------------------------------------------ leaving: out the way the party came in. Stepping off the map leaves any foe's reach,
  // so its opportunity attack comes first (unless the hero disengaged); then the hero is out of the fight, not dead
  Battle.prototype.onExit = function (u) { return (this.exits || []).some(function (q) { return q[0] === u.x && q[1] === u.y; }); };
  // LEAVING TOGETHER (10-13, Griz: "grid fights no escape per char unless no down, no bound - 'your allies refuse - not while Aurdin is paralyzed!'"; the guests go "When the
  // first party member escapes"; "I like your guest grabs a fallen hero, but that'll be like 'if falls after first party member escaped while he was up' logics"; "Fallen guests fail
  // at story NPCs, continue with sad note on 'troop' NPCs"; "4 - yes to both": bound is paralyzed, restrained, grappled, stunned, petrified or in a tendril's grip, and the Wet's
  // and the Keeper's one-out-all-out keep theirs). No one steps out while one of the four lies down or bound; once one is out, ours run by the AI follow (js/tactics.js
  // TX.retreatTurn), picking up whoever falls after and carrying them out at half speed; at the end a story guest or one of the four left on the floor loses the fight, a trooper is
  // left behind with a word
  Battle.isHero = function (u) { return u.side === 'party' && !u.ally && !u.summon && !u.familiar && !u.object && !(u.src && u.src.guest); }; // (one of the four: not the 8-bit's guest, not a fight's ally)
  var TROOP = /^(trooper|trooperxbow|trooperpike|drillsergeant|gatewatch|fileleader|roadpatrol|stablefighter|guard)$/; // (the garrison's other ranks since 11-12: data/foes.js) // (the 8-bit's troopers, the Skylights' garrison and Bloodsnout's men; the street's folk by their ids)
  Battle.isTroop = function (u) { return !Battle.isHero(u) && ((u.src && u.src.id === 'trooper') || TROOP.test(u.kind || '') || /^folk/.test(u.id || '')); };
  Battle.boundBy = function (u) {
    var c = u.conds || {}, r = c.restrained;
    if (c.paralyzed) return 'paralyzed';
    if (c.petrified || (c.stoning && c.stoning.done)) return 'turned to stone';
    if (c.stunned) return 'stunned';
    if (r) return r.weak || r.tendril ? 'in a tendril\'s grip' : r.grapple || r.kind === 'tentacles' ? 'grappled' : 'held fast';
    return null;
  };
  // the first of the four who holds the rest: down and not carried, or bound (the one asking never holds itself)
  // TAKE THE PARTY WITH YOU (RULED 10-15, Griz: "1 - yes, story fight is pretty limited too - like once the drow raid fight starts (win or reload, no escape). If none of the party is held
  // or down 'take the party with you' works"): outside a story fight (Battle.isStory -- the Pocket DM, the class floor, the ladders, the climb), the first of the four out takes the
  // rest with it -- the leave is still refused while one of the four is down or bound (heldBack), so none is left behind. A story fight keeps the walk-out above; the Wet's and
  // the Keeper's `oneLeavesAll` go as before
  Battle.prototype.takesParty = function () { return !!(this.fight && this.fight.oneLeavesAll) || !this.isStory(); };
  Battle.prototype.heldBack = function (u) {
    if (this.fight && this.fight.oneLeavesAll) return null;
    var w = this.units.filter(function (x) { return x !== u && Battle.isHero(x) && !x.left && !x.dead && !x.carriedBy && (x.hp <= 0 || Battle.boundBy(x)); })[0];
    return w ? { who: w, why: w.hp <= 0 ? 'down' : Battle.boundBy(w) } : null;
  };
  Battle.refuseText = function (hb) { return 'Your allies refuse -- not while ' + hb.who.name + ' is ' + hb.why + '!'; };
  // the fight over because the party got out: anyone of ours left lying on the floor
  Battle.prototype.escapeEnd = function () {
    if (this.fight && this.fight.oneLeavesAll) return 'escaped';
    var behind = this.units.filter(function (x) { return x.side === 'party' && !x.left && !x.dead && x.hp <= 0 && !x.summon && !x.familiar && !x.object && !x.loose && !x.dominated && !x.carriedBy; });
    if (behind.some(function (x) { return !Battle.isTroop(x); })) return 'lost';
    behind.forEach(function (x) { x.leftBehind = true; });
    return 'escaped';
  };
  // carrying one who fell (SRD 5.1: a creature you grapple moves with you, your speed halved -- an unconscious one resists nothing): the pick-up is the carrier's action, the
  // carried rides on its square (G.occupant passes it by) and goes out with it
  Battle.prototype.carriedOf = function (u) { return u.carrying ? this.units.filter(function (x) { return x.id === u.carrying; })[0] || null : null; };
  Battle.prototype.pickUp = function* (u, w) {
    var T = u.turn; T.action = 0; u.carrying = w.id; w.carriedBy = u.id; T.move = Math.floor(T.move / 10) * 5;
    w.tween = { fx: w.x, fy: w.y, fz: G.gzAt(w, w.x, w.y), t: 0, dur: this.pace(10, true) }; w.x = u.x; w.y = u.y;
    D.sfx('confirm'); this.card(['{y}' + u.name + '{/} picks up ' + w.name + ' to carry out.  {g}(half speed, carrying){/}'], 220); yield 20;
  };
  Battle.prototype.carryAlong = function (u) { var w = this.carriedOf(u); if (!w || w.left || w.dead) { delete u.carrying; return; } w.x = u.x; w.y = u.y; w.tween = u.tween ? Object.assign({}, u.tween) : null; };
  // set down: the carrier fallen, or the carried up again -- on the nearest free square
  Battle.prototype.setDown = function (u) {
    var c = u.carriedBy && this.units.filter(function (x) { return x.id === u.carriedBy; })[0];
    delete u.carriedBy; if (c) delete c.carrying;
    if (!G.canStand(u, u.x, u.y)) { for (var r = 1; r < 6; r++) { var sq = null; for (var dy = -r; dy <= r && !sq; dy++) for (var dx = -r; dx <= r && !sq; dx++) if (G.canStand(u, u.x + dx, u.y + dy)) sq = [u.x + dx, u.y + dy]; if (sq) { u.x = sq[0]; u.y = sq[1]; break; } } }
    this.card(['{g}' + u.name + ' is set down.{/}'], 160);
  };
  Battle.prototype.carryCheck = function () {
    var self = this;
    this.units.forEach(function (u) { if (!u.carriedBy) return; var c = self.units.filter(function (x) { return x.id === u.carriedBy; })[0]; if (!c || c.dead || c.hp <= 0 || u.hp > 0) self.setDown(u); });
  };
  // ------------------------------------------------------------------ IN ITS CLAWS (RULED 11-06, Griz to the lanes desk: "i'm tempted to break the SRD and have it actually have the grappled
  // character in its claws, discuss", then "Yeah, the lake fight is climax, we should go fancy. Can we make a successful grab look like a lunge-return to actual position?" -- the desk's lean
  // taken whole). A grip with `grapple.claws` (the chuul's pincer, a house rule on its row in data/foes.js) that takes hold plays as a lunge: the body surges out until the claw meets the one
  // it seizes and comes back to its own square, the held one coming in with the claw (js/ui.js unitPos 'lunge', clawPos) -- pulled in from its 10-ft reach to its side, the break from the SRD.
  // Held so, it holds no square of its own (grid.js G.occupant): it rides at the holder's square, drawn at the claw, moved with it at every step (clawAlong) -- the SRD's carry, at half speed
  // (Battle.dragHalves; a Medium one to a Large holder) -- and set down beside it, at the claw's side, when the grip ends however it ends (release; the sweep: the holder fallen, the held one
  // down, a Freedom of Movement). It never carries a hero into the deep: stepping into it, it lets go at the water's edge; only the offering goes down (js/secondact.js, the take).
  // The seat's leans on the edges (11-06): a Large one is held where it stands, not pulled in (no claw closes on a body its own size); a second grab while one is held takes the other
  // claw, one each side; a held one carried and the claw's side square taken at the set-down -- the nearest free square to the claw's point
  var CLAW8 = [[1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1], [1, 0]], LUNGE = 26; // (a facing's step, js/sprites.js STEP turned round; the lunge's frames, out in two fifths, back in three)
  Battle.clawHeld = function (B, u) { return ((B && B.units) || []).filter(function (w) { return w.inClaws && w.inClaws.by === u.id && !w.left; }); };
  // the square one in a claw is drawn on (js/ui.js clawPos: the holder's centre and the claw's point, Battle.clawPoint) -- it is kept on the holder's corner square (clawIn), which
  // can be the far side of the holder from the claw; anyone else, its own square. Where Protection measures from (11-24, his "check which position locations allow the protection")
  Battle.clawSquare = function (B, w) {
    var c = w && w.inClaws, h = c && ((B && B.units) || []).filter(function (x) { return x.id === c.by; })[0];
    if (!h || h.left || w.x !== h.x || w.y !== h.y) return { x: w.x, y: w.y };
    var s = h.size || 1, ws = w.size || 1, cp = Battle.clawPoint(h, c.side);
    return { x: Math.round(h.x + (s - 1) / 2 + cp.x - (ws - 1) / 2), y: Math.round(h.y + (s - 1) / 2 + cp.y - (ws - 1) / 2) };
  };
  Battle.clawsOn = function (att, atk, tgt) { return !!(atk && atk.grapple && atk.grapple.claws && tgt && !tgt.object && !tgt.left && !tgt.inClaws && Battle.sizeCat(tgt) <= Battle.SIZE.M && Battle.clawHeld(D.battle, att).length < 2); };
  // the claw's point, from the holder's centre in squares: out in front of it by its facing, one claw to each side (side 1 or -1)
  Battle.clawPoint = function (h, side) {
    var s = h.size || 1, d = CLAW8[((h.facing || 0) % 8 + 8) % 8], n = d[0] && d[1] ? Math.SQRT1_2 : 1, ux = d[0] * n, uy = d[1] * n, f = s / 2 + 0.1, l = (side || 1) * 0.3 * s;
    return { x: ux * f - uy * l, y: uy * f + ux * l };
  };
  Battle.LUNGE5 = 0.45; // (the least surge of a grab, in squares: one in close still sees the claw reach -- 11-21)
  Battle.prototype.clawIn = function* (att, tgt) {
    var held = Battle.clawHeld(this, att), side = held.some(function (w) { return w.inClaws.side === 1; }) ? -1 : 1, s = att.size || 1, ts = tgt.size || 1;
    var cx = att.x + (s - 1) / 2, cy = att.y + (s - 1) / 2, tx = tgt.x + (ts - 1) / 2, ty = tgt.y + (ts - 1) / 2, cp = Battle.clawPoint(att, side), lx = tx - cx - cp.x, ly = ty - cy - cp.y;
    var d = CLAW8[((att.facing || 0) % 8 + 8) % 8], dl = Math.sqrt(d[0] * d[0] + d[1] * d[1]) || 1, pr = (lx * d[0] + ly * d[1]) / dl; if (pr < 0) { lx -= pr * d[0] / dl; ly -= pr * d[1] / dl; } // (never a surge backward: one already in close is taken where the claw is)
    // A LUNGE AT 5 FT TOO (RULED 11-21, Griz, "inn - 4 and 5 leans", on the seat's lean to his "it walks up within 5 feet and doesn't seem to lunge" and "the lunge animation plays on
    // attacks from 10 ft": "a short lunge on its 5-ft pincer too, so every grab reads"): one in close is reached for all the same -- the surge at least Battle.LUNGE5 of a square along its facing
    var ll = Math.sqrt(lx * lx + ly * ly); if (ll < Battle.LUNGE5) { var fw = Battle.LUNGE5 - ll; lx += fw * d[0] / dl; ly += fw * d[1] / dl; var l2 = Math.sqrt(lx * lx + ly * ly) || 1; if (l2 < Battle.LUNGE5) { lx *= Battle.LUNGE5 / l2; ly *= Battle.LUNGE5 / l2; } }
    att.tween = { fx: att.x, fy: att.y, fz: G.gzAt(att, att.x, att.y), t: 0, dur: this.pace(LUNGE, true), mode: 'lunge', lx: lx, ly: ly, grab: tgt.id };
    tgt.inClaws = { by: att.id, side: side, from: [tgt.x, tgt.y] };
    tgt.x = att.x; tgt.y = att.y; delete tgt.tween; tgt.anim = 'idle';
    att.clawing = true;
    if (att.turn && Battle.dragHalves(att)) att.turn.move = Math.floor(att.turn.move / 10) * 5; // (the rest of its walk at half, carrying -- SRD 5.1; RU.speedNow halves its next turns')
    yield LUNGE;
  };
  Battle.prototype.clawAlong = function (u) {
    var self = this, held = Battle.clawHeld(this, u); if (!held.length) { delete u.clawing; return; }
    var deep = G.foot(u).some(function (q) { var s = G.map.at(q[0], q[1]); return !!(s && s.deep); });
    held.forEach(function (w) {
      w.x = u.x; w.y = u.y;
      if (deep && !w.offering) { self.release(u, w); self.card(['{r}' + Battle.nm(u, true) + '{/} lets ' + nameOf(w) + ' go at the water\'s edge: it takes no one down but its offering.'], 240); }
    });
  };
  Battle.prototype.clawDrop = function (w) {
    var c = w.inClaws; if (!c) return; delete w.inClaws;
    var h = this.units.filter(function (x) { return x.id === c.by; })[0];
    if (h && !Battle.clawHeld(this, h).length) delete h.clawing;
    if (w.left || !h || w.x !== h.x || w.y !== h.y) return; // (moved out of it some other way -- a teleport: it stays where it went)
    var s = h.size || 1, ws = w.size || 1, cp = Battle.clawPoint(h, c.side), px = h.x + (s - 1) / 2 + cp.x, py = h.y + (s - 1) / 2 + cp.y, best = null, bd = 1e9;
    for (var y = h.y - 8; y <= h.y + s + 7; y++) for (var x = h.x - 8; x <= h.x + s + 7; x++) {
      if (!G.canStand(w, x, y)) continue;
      var dd = Math.pow(x + (ws - 1) / 2 - px, 2) + Math.pow(y + (ws - 1) / 2 - py, 2); if (dd < bd) { bd = dd; best = [x, y]; }
    }
    if (!best) return;
    w.tween = { fx: px - (ws - 1) / 2, fy: py - (ws - 1) / 2, fz: G.gzAt(w, best[0], best[1]) + 6, t: 0, dur: this.pace(10, true), mode: 'walk' }; // (let fall from the claw to the square)
    w.x = best[0]; w.y = best[1]; w.anim = 'idle'; w.animT = this.t;
  };
  Battle.prototype.leave = function* (u) {
    var T = u.turn;
    var hb = this.heldBack(u);
    if (hb) { D.sfx('miss'); this.card(['{o}' + Battle.refuseText(hb) + '{/}'], 260); yield 20; return; }
    if (!T.disengaged) {
      var prov = this.units.filter(function (w) { return G.hostile(u, w) && !w.bystander && G.standing(w) && RU.canAct(w) && w.reaction > 0 && !w.ethereal && !w.familiar && G.dist(w, u) <= G.armOf(w) && !(w.weapon && w.weapon.ranged); }); // (!bystander: as moveAlong's, 11-06)
      for (var k = 0; k < prov.length; k++) {
        var w = prov[k], keys = Object.keys(w.attacks || {}).filter(function (key) { return !w.attacks[key].ranged; }), atk = w.weapon || (keys.length ? w.attacks[keys[0]] : null);
        if (!atk) continue;
        w.reaction = 0;
        this.card(['{o}' + (w.side === 'foe' ? Battle.nm(w, true) : w.name) + '{/}: an opportunity attack on ' + u.name + ', leaving.']);
        yield* this.attack(w, u, atk, { oa: true });
        if (u.hp <= 0) return;
      }
    }
    T.move = 0; u.left = true; u.dead = true; u.deadT = this.t; delete u.conds.ablaze;
    if (u.conc) D.magic.endConc(this, u, 'out of the fight');
    var cw = this.carriedOf(u); delete u.carrying;
    if (cw) { cw.left = true; cw.dead = true; cw.deadT = this.t; delete cw.carriedBy; } // (the one carried goes out with the carrier)
    if (Battle.isHero(u) && !this.retreat) this.retreat = { by: u.id, round: this.round }; // (the first of the four out: ours run by the AI follow, js/tactics.js TX.retreatTurn)
    D.sfx('run');
    if (!this.fight.noCards) this.card(['{y}' + u.name + '{/} gets out the way the party came in' + (cw ? ', carrying ' + cw.name : '') + (this.takesParty() ? ', and the party goes too' : '') + '.  {g}(out of the fight){/}']); // (the wet asked already: no card -- 09-30e)
    yield 30;
  };

  // ------------------------------------------------------------------ items: the save's own (a potion, a kit, an antitoxin, an oil flask)
  // fortify (09-28g): Marta's bat-wing pie, eaten in a fight -- +2 CON (+1 to CON saves) and +5 HP till it ends (the 8-bit battle's)
  var ITEM_OK = { heal: 1, revive: 1, antitoxin: 1, cure: 1, damage: 1, light: 1, fortify: 1, bucket: 1, mirror: 1 }; // (mirror: the steel mirror at a gazer, 10-15 -- js/traits.js M.mirror) // (bucket: the landlord's, js/wet.js)
  // a torch is lit as a bonus action by the Thief (Fast Hands), or by anyone if the seat's default is flipped (js/light.js LIGHT_COST)
  function torchFast(u) { return u.subclass === 'Thief' || D.light.LIGHT_COST === 'B'; }
  Battle.prototype.itemList = function (u) {
    var T = u.turn, roost = this.fight && this.fight.roost, self = this;
    // a story guest's one flask is its own (u.ownFlask, set where the guest is made -- save.js SV.units; 10-05, Griz: "must NOT spend the player's oil", "once ... not reduce party inventory"):
    // the pack's oil is not on its list, its own flask is
    var stacks = u.ownFlask != null ? (this.inv || []).filter(function (s) { return s.id !== 'oil'; }).concat([{ id: 'oil', n: u.ownFlask }]) : (this.inv || []);
    return stacks.map(function (s) {
      var it = window.DS.DATA.items[s.id];
      // the Rope & Grapple (the 8-bit game's rope; 10-04, Griz: "as an item on the item wheel"): set on a face, an action -- exec 'rope', the tool picks the face's top (ui.js)
      if (it && it.ropeClimbing && s.n > 0) { var clC = !!(G.map.def.climb && (u.size || 1) === 1); return { id: s.id, name: it.name, n: s.n, use: { effect: 'rope', item: s.id }, ok: clC && T.action > 0 && !T.attacksLeft && !u.guest, why: !clC ? 'no face here to climb' : T.action > 0 ? '' : 'the action is spent' }; } // (the Rope of Climbing, 11-15: set as the rope is, exec 'rope' with its item)
      if (s.id === 'rope' && s.n > 0) { var cl0 = !!(G.map.def.climb && (u.size || 1) === 1); return { id: 'rope', name: (it && it.name) || 'Rope & Grapple', n: s.n, use: { effect: 'rope' }, ok: cl0 && T.action > 0 && !T.attacksLeft && !u.guest, why: !cl0 ? 'no face here to climb' : T.action > 0 ? '' : 'the action is spent' }; }
      if (!it || !it.use || !(it.use.battle || it.use.grid) || !ITEM_OK[it.use.effect] || s.n <= 0) return null; // (use.grid: the grid's alone, never the 8-bit battle's list -- the steel mirror, 10-15)
      if (roost && it.use.effect === 'light' && !D.light.isLantern(s.id)) return { id: s.id, name: it.name, n: s.n, use: it.use, ok: false, why: 'the roost overhead: no fire' }; // (the torch, greyed as the first game greys it; the oil thrown there catches -- js/oil.js, 10-28 night, his "2 - as the first game")
      if (it.use.effect === 'light') { // a torch (torchdark 09-28), or a lantern (09-29; under a roost it is lit hood down): a free hand, and the action (or the Thief's bonus)
        var cl = D.light.canLight(self, u, s.id), can = (torchFast(u) && T.bonus > 0) || (T.action > 0 && !T.attacksLeft);
        // (no hand only for the weapon, and the turn's free hand on an object unspent: lit with PUT AWAY WEAPON? asked first -- exec 'item' c.putAway; the menus lane §2.4, 10-15)
        // (since 10-15 the light goes in the OFFHAND: the weapon put away is the off hand's, the shield never -- its doff is the action, EQUIP's SHIELD OFF)
        var pa = !cl.ok && !u.guest && !T.freeObj && !!u.offhand && !u.offhandSheathed && !u.offhandThrown && D.light.canLight(self, Object.assign({}, u, { offhandSheathed: true }), s.id).ok;
        return { id: s.id, name: it.name, n: s.n, use: it.use, ok: (cl.ok || pa) && can && !u.guest, putAway: !!pa, why: !cl.ok && !pa ? cl.why : can ? '' : 'the action is spent', cost: torchFast(u) && T.bonus > 0 ? 'B' : 'A' };
      }
      return { id: s.id, name: it.name, n: s.n, use: it.use, ok: (u.subclass === 'Thief' && T.bonus > 0) || (T.action > 0 && !T.attacksLeft), why: T.action > 0 ? '' : 'the action is spent' };
    }).filter(Boolean);
  };
  // PUT AWAY (exec 'putaway', and the light's ask in exec 'item' -- 10-15): the weapon kept on u.sheathed, an unarmed strike in its place, the turn's free hand on an object spent
  Battle.prototype.putAway = function (u) {
    var T = u.turn || {};
    if (u.sheathed || !u.weapon || !u.weapon.id || T.freeObj) return false;
    T.freeObj = true; u.sheathed = u.weapon; u.weapon = D.save.weaponOf(Object.assign({}, u.src, { equip: Object.assign({}, u.src.equip, { weapon: null }) }));
    D.sfx('confirm'); this.card(['{y}' + u.name + '{/} puts the ' + u.sheathed.name + ' away: a hand free.  {g}(' + u.weapon.name + ' ' + RU.sign(u.weapon.atk) + ', ' + u.weapon.dice + RU.sign(u.weapon.mod) + ' till it is drawn){/}'], 220);
    return true;
  };
  // the off hand's weapon put away (the light's ask, exec 'item'; 10-15): at the belt, the turn's free hand on an object; DRAW (the off hand) takes it up again
  Battle.prototype.putAwayOff = function (u) {
    var T = u.turn || {};
    if (!u.offhand || u.offhandSheathed || T.freeObj) return false;
    T.freeObj = true; u.offhandSheathed = true;
    D.sfx('confirm'); this.card(['{y}' + u.name + '{/} puts the ' + u.offhand.name + ' away: the off hand free.'], 200);
    return true;
  };
  Battle.prototype.itemTargetOK = function (u, id, w) {
    var use = window.DS.DATA.items[id].use;
    if (!w || w.dead) return false;
    if (use.effect === 'damage') return G.hostile(u, w) && (w.hp > 0 || !!w.regenDown) && G.range(u, w) <= 20 && G.los(u, w).clear; // (a troll lying at 0 and knitting is a target for the flask: the oil runner's find, 10-05)
    if (use.effect === 'light') return w === u;
    if (use.effect === 'mirror') return !!(D.magic.mirrorWhy && !D.magic.mirrorWhy(this, u, w)); // (a gazer that sees its own reflection: js/traits.js, 10-15)
    var heldReach = false; // (one held in a claw or engulfed: touched within 5 ft of the holder's body, as layOnHands and js/ui.js heldNear measure it)
    if (w !== u && w.side === u.side) { if (w.conds && w.conds.engulfed && D.engulf) heldReach = D.engulf.near(this, u, w); else if (w.inClaws) { var byI = this.units.filter(function (c) { return c.id === w.inClaws.by; })[0]; heldReach = !!byI && G.dist(u, byI) <= 5; } }
    if (w.side !== u.side || (w !== u && G.dist(u, w) > 5 && !heldReach)) return false;
    if (use.effect === 'revive') return w.hp <= 0;
    if (use.effect === 'heal') return w.hp < w.maxhp;
    if (use.effect === 'fortify') return w.hp > 0; // (a second while one holds: eaten, nothing more -- his 11-08, js/rules.js R.eatPie)
    if (use.effect === 'antitoxin') return !w.conds.antitoxin; // (one dose does it: the SRD's, 10-14)
    return true;
  };
  // the Door-Shield (the 8-bit game's, RULED 09-26 by Griz: "no rule text, just the named item"; invented.json #door-shield): on a
  // miss at its bearer that rolled a natural 15 or more, a 3% chance -- energy out from the shield and down onto the party, +3 AC
  // to all of them till the bearer's next turn (rules.js RU.ac; cleared in RU.startTurn). On the grid since 09-28g
  Battle.prototype.doorWard = function (t) {
    var R = window.DS.R, sh = t.src && t.src.equip && R.item(t.src.equip.shield), self = this;
    if (!sh || !sh.shield || !sh.shield.doorward || this.doorWardOn || t.side !== 'party' || t.hp <= 0) return;
    if (D.rand() >= (window.DS.doorWardChance != null ? window.DS.doorWardChance : 0.03)) return;
    this.doorWardOn = t; D.sfx('buff'); FX.ring(t, 'glow', 60);
    this.units.forEach(function (w) { if (w.side === 'party' && w.hp > 0 && !w.dead) FX.sparkle(w, 'silver', 14); });
    this.card(['{c}The ' + sh.name + ' protects the party.{/}  {g}(+3 AC to all, till ' + t.name + '\'s next turn){/}'], 320);
  };
  Battle.prototype.useItem = function* (u, id, w) {
    if (id === 'rope' || Battle.ropeItem(id)) return; // (and the Rope of Climbing, 11-15) (the Rope & Grapple is set with exec 'rope', on a face's top -- never as a target's item; a READY on it springs nothing)
    var it = window.DS.DATA.items[id], use = it.use, s = this.inv.filter(function (x) { return x.id === id; })[0];
    if (((use.effect === 'light' && torchFast(u)) || u.subclass === 'Thief') && u.turn.bonus > 0) u.turn.bonus = 0; else u.turn.action = 0; // Fast Hands
    if (D.spr.anim(u.sheet, 'useitem')) { u.anim = 'useitem'; u.animT = this.t; } // (a sheet's UseItem row: the thing out of the pouch, used, put away -- Aurdin's ART-72, 10-18)
    if (use.effect === 'light') { yield* D.light.lightTorch(this, u, id); yield 20; return; } // (lightTorch takes it from the pack)
    if (id === 'oil' && u.ownFlask != null) u.ownFlask = Math.max(0, u.ownFlask - 1); else if (!use.keep) s.n--; // (use.keep: a thing used and kept -- the steel mirror)
    if (use.effect === 'mirror') { yield* D.magic.mirror(this, u, w); return; } // (a story guest throws its own flask, never the pack's: itemList)
    var who = w === u ? 'drinks' : 'gives ' + w.name;
    if (use.effect === 'heal') { var r = D.roll(use.dice), got = this.heal(w, r.total); this.card(['{y}' + u.name + '{/} ' + who + ' a ' + it.name + ': ' + use.dice + ' ' + RU.fmtRolls(r.rolls) + ' = {n}' + r.total + '{/}' + (got < r.total ? ' (' + got + ' to full)' : '')]); FX.sparkle(w, 'moss', 12); }
    if (use.effect === 'revive') { this.heal(w, use.hp || 1); this.card(['{y}' + u.name + '{/} works the ' + it.name + ' on ' + w.name + ': up, on ' + w.hp + ' HP.']); }
    // the antitoxin by the SRD (RULED 10-14, Griz: "Antitoxin is more generous - match SRD"): "advantage on saving throws against poison for 1 hour" -- the fight -- and it ends
    // nothing; "no benefit to undead or constructs". The 8-bit's has been the SRD's all along (js/battle.js conds.antitoxin). RU.save reads it beside Protection from Poison's ward
    if (use.effect === 'antitoxin') {
      var noUse = /^(undead|construct)$/.test(w.type || '');
      if (!noUse) w.conds.antitoxin = true;
      this.card(['{y}' + u.name + '{/} ' + who + ' the ' + it.name + (noUse ? ': it does nothing for ' + w.name + '.' : ': {n}advantage on saves against poison{/} for the fight' + (w.conds.poisoned ? ' {g}(the poison already in ' + w.name + ' stays){/}' : '') + '.')]); FX.sparkle(w, 'moss', 10);
    }
    if (use.effect === 'cure') {
      // the Elixir of Health by the SRD (RULED 10-13, Griz: "SRD, didn't realize it was that good"): any disease, and the blinded, deafened, paralyzed and poisoned
      // conditions -- the grid's one disease (Contagion) and the blinding and deafness by Heal's own (js/grimoire.js M.cureSick)
      var gone = []; if (w.conds.poisoned) { delete w.conds.poisoned; gone.push('the poison'); }
      if (use.effect === 'cure') { if (w.conds.paralyzed) { delete w.conds.paralyzed; gone.push('the paralysis'); } gone = gone.concat(D.magic.cureSick ? D.magic.cureSick(w) : []); }
      this.card(['{y}' + u.name + '{/} ' + who + ' the ' + it.name + (gone.length ? ': ' + (gone.length > 1 ? gone.slice(0, -1).join(', ') + ' and ' + gone[gone.length - 1] : gone[0]) + ' gone.' : ': nothing to cure.')]); FX.sparkle(w, 'moss', 10);
    }
    if (use.effect === 'fortify') { // (11-08, his: "can we do the pie like a light spell (lasts an hour) and edible outside of combat (with no added benefit for allowed consumed multiples)", then "not to stack with aid, whichever is greater (unless SRD disagrees)" -- the pie is ours, not the SRD's; its nearest rule, temporary hit points, never stacks either)
      var RP = window.DS.R, Hp = D.house, nowP = Hp && Hp.playing && Hp.cur ? Hp.clock(Hp.cur) : null, whoP = (w === u ? u.name + '{/} eats' : u.name + '{/} gives ' + w.name) + ' a ' + it.name, addP = RP.eatPie(w, nowP);
      if (addP === false) this.card(['{y}' + whoP + ': {g}nothing more -- the one before still holds.{/}']);
      else {
        w.fortified = addP; // (js/embed.js's carry-out, the old seam's)
        if (nowP != null && w.src && w.src !== w) RP.eatPie(w.src, nowP); // (on the sheet too, so the door's hand-back keeps it: a clockless fight's pie -- the Pocket DM's, the show's -- is the fight's)
        this.card(['{y}' + whoP + ': {n}+' + addP + ' HP{/} and +2 CON {g}(+1 to CON saves) ' + (nowP != null ? 'for an hour' : 'for the fight') + (addP < RP.PIE.hp ? ' -- Aid\'s ' + (w.conds.aid || 0) + ' the greater' : '') + '{/}']); FX.sparkle(w, 'moss', 12);
      }
    }
    if (use.effect === 'damage') {
      D.sfx('fire');
      FX.projectile(u, w, 'fire'); yield { fx: 1 };
      var sv = RU.save(w, use.save || 'dex', use.dc || 10), dmg = sv.ok ? 0 : D.roll(String(use.dice)).total;
      this.card(['{y}' + u.name + '{/} throws the ' + it.name + ' at ' + Battle.theWord(w) + ': DEX ' + RU.saveText(sv) + ' vs DC ' + (use.dc || 10) + '  ' + (sv.ok ? '{n}dodged{/}' : '{o}burning: ' + dmg + ' fire{/}')]);
      if (dmg) this.hurt(w, dmg, 'fire');
    }
    yield 30;
  };

  // ------------------------------------------------------------------ Fireball: the area proof (DEX save for half; Evasion; the aura)
  Battle.prototype.fireball = function* (u, cx, cy) {
    var T = u.turn, sl = slotFor(u, 3), self = this;
    T.action = 0; T.spell = 'leveled'; u.slots[sl - 1]--;
    var sq = G.sphere(cx, cy, 20), dice = (8 + sl - 3) + 'd6';
    this.turnTo(u, faceTo(u, { x: cx, y: cy, size: 1 }));
    u.anim = 'attack'; u.animT = this.t;
    yield 12;
    FX.projectile(u, { x: cx, y: cy, size: 1 }, 'fire'); yield { fx: 1 };
    FX.bloom(cx, cy, sq);
    var r = D.roll(dice), caught = this.units.filter(function (w) { return G.present(w) && G.inArea(w, sq); });
    var lines = ['{y}' + u.name + '{/}: FIREBALL (L' + sl + ')  ' + dice + ' ' + RU.fmtRolls(r.rolls) + ' = {o}' + r.total + '{/} fire  DEX DC ' + u.spellDC];
    var hits = [];
    caught.forEach(function (w) {
      var sv = RU.save(w, 'dex', u.spellDC, false, null, r.total), evade = RU.evasion(w);
      var d = sv.ok ? (evade ? 0 : Math.floor(r.total / 2)) : (evade ? Math.floor(r.total / 2) : r.total);
      lines.push('  ' + nameOf(w) + ': ' + RU.saveText(sv) + ' ' + (sv.ok ? '{n}saved{/}' : '{o}failed{/}') + (evade ? ' {c}evasion{/}' : '') + ' -> {r}' + d + '{/}');
      hits.push([w, d]);
    });
    if (!caught.length) lines.push('  {g}no one in it.{/}');
    this.card(lines.slice(0, 6), 420);
    yield { fx: 1 };
    hits.forEach(function (h) { self.hurt(h[0], h[1], 'fire'); });
    u.anim = 'idle';
    yield 30;
  };

  // ------------------------------------------------------------------ Misty Step: a bonus action, 30 ft to a square you can see
  // the squares a teleport reaches (Misty Step's 30 ft; Dimension Door's 500, js/grimoire.js): free, and seen
  Battle.prototype.mistyTargets = function (u, range, see) { // (see: Misty Step's "an unoccupied space that you can see" -- data/spells.js `see`, 10-02)
    var out = [], n = Math.floor((range || 30) / 5);
    for (var y = u.y - n; y <= u.y + n; y++) for (var x = u.x - n; x <= u.x + n; x++) {
      if (x === u.x && y === u.y) continue;
      if (!G.canStand(u, x, y) || !G.losPoint(u.x, u.y, x, y)) continue;
      if (D.magic.inRange && !D.magic.inRange(u, { shape: 'teleport', range: range || 30 }, x, y)) continue; // (the true distance, up and down as well as across: G.range, 10-21)
      if (see && D.magic.seesSq && !D.magic.seesSq(this, u, x, y)) continue;
      out.push([x, y]);
    }
    return out;
  };
  Battle.prototype.misty = function* (u, x, y) {
    var T = u.turn, sl = slotFor(u, 2);
    T.bonus = 0; T.bonusSpell = true; u.slots[sl - 1]--;
    D.sfx('magic');
    if (u.conds.hidden) delete u.conds.hidden;
    FX.sparkle(u, 'silver', 16);
    this.card(['{y}' + u.name + '{/}: MISTY STEP (L' + sl + ') -- silver mist, and he is ' + (Math.max(Math.abs(x - u.x), Math.abs(y - u.y)) * 5) + ' ft away.']);
    yield 16;
    u.x = x; u.y = y; delete u.tween;
    FX.sparkle(u, 'silver', 16);
    this.keepInView(u);
    yield 16;
  };

  // ------------------------------------------------------------------ Hide (Cunning Action): Stealth against each foe's passive Perception;
  // a foe with a clear, coverless look at her sees her anyway
  // how well w sees u for hiding (above): 2 clearly, 1 dimly (its darkvision, or dim light), 0 not at all or behind cover. u may be a stand-in
  // for her on another square (ui.js: the places to try hiding, tinted) -- one question for the tint and the roll, so they cannot disagree
  // where a blow or a spell came from (SRD 5.1, Hiding: "you give away your location when the attack hits or misses") -- the square, by its maker,
  // and the round; a foe that sees no one goes for the newest such square of its enemies, this round's or the last (ai.js brute, tactics.js TX.turn).
  // 10-01c, the rogue runner: a foe that could see no one did nothing, so a rogue who shot and hid again was never answered (a troll at 9, thirty
  // fights in thirty, at full health)
  Battle.prototype.noteHeard = function (u) { if (u && u.id) (this.heard = this.heard || {})[u.id] = { x: u.x, y: u.y, round: this.round }; };
  // what each one last saw of its enemies (10-21, the AI and the dark §5: an AI that knew of no foe stood where it was -- Rascal and Vivian on the Mascot bench, both hidden,
  // never walked toward where the other had been; the lean, "walks toward where it last saw one ... and searches from there"): at every turn's end, the square each enemy it
  // sees stands on, and the round. lastSeenOf: the newest of them for one standing and out of its sight now, not yet looked at -- where it goes when it sees no one and heard
  // nothing (ai.js, tactics.js TX.turn); lookedAt: that square reached, the memory spent
  Battle.prototype.noteSeen = function () {
    var self = this, S = this.seen = this.seen || {};
    this.units.forEach(function (u) { if (!G.standing(u) || u.object) return; self.units.forEach(function (w) { if (w !== u && G.hostile(u, w) && G.standing(w) && !w.object && !w.conds.hidden && D.magic.sees(self, u, w)) (S[u.id] = S[u.id] || {})[w.id] = { x: w.x, y: w.y, round: self.round }; }); });
  };
  Battle.prototype.lastSeenOf = function (u) {
    var self = this, mine = (this.seen || {})[u.id] || {}, best = null;
    Object.keys(mine).forEach(function (id) {
      var h = mine[id], w = self.units.filter(function (x) { return x.id === id; })[0];
      if (!w || !G.standing(w) || !G.hostile(u, w) || (!w.conds.hidden && D.magic.sees(self, u, w))) return;
      if (!best || h.round > best.round) best = { x: h.x, y: h.y, size: 1, round: h.round, who: w, id: id };
    });
    return best;
  };
  Battle.prototype.lookedAt = function (u, spot) { if (spot && spot.id && this.seen && this.seen[u.id]) delete this.seen[u.id][spot.id]; };
  Battle.prototype.heardOf = function (u) {
    var self = this, best = null;
    Object.keys(this.heard || {}).forEach(function (id) {
      var h = self.heard[id], w = self.units.filter(function (x) { return x.id === id; })[0];
      if (!w || !G.standing(w) || !G.hostile(u, w) || self.round - h.round > 1) return;
      if (!best || h.round > best.round) best = { x: h.x, y: h.y, size: 1, round: h.round, who: w };
    });
    return best;
  };
  Battle.prototype.seenBy = function (w, u, hide) {
    var s = D.magic.seeWhy(this, w, u), l = G.los(w, u, undefined, undefined, hide); if (!s.ok || !l.clear || l.cover) return 0;
    if (!this.dark || (w.blindsight && G.dist(w, u) <= w.blindsight && !(w.tremor && G.aloft(u))) || (w.truesight && G.dist(w, u) <= w.truesight)) return 2;
    return s.dv || (D.light && (D.light.levelSeen || D.light.levelOf)(this, u) < 2) ? 1 : 2; // (a Lampwright's own light shows her to no one: light.js L.levelSeen, 11-03)
  };
  // ---- the neighbourhood (10-04, Griz: "the stealth roll hides outside of 15 feet of each opponent, that 15' divided into front and back (squares 1-3 front,
  // 4 & 6 the sides, 7-9 the back) ... a hidden entering squares 1-3 would get a perception check +5 that had to beat the stealth roll, and 4 & 6 would be +3 (bright
  // light); dim +3 front, +1 sides; dark none except night vision, familiar vision; eyes in the back treat all squares as front; the facing is the one the sprite shows)
  var FACE_STEP = [[1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1], [1, 0]]; // (sprites.js STEP, inverted)
  var NEAR_BONUS = { front: [0, 7, 9], side: [0, 5, 7], back: [0, 1, 3] }; // (by Battle.seenBy: 0 unseen/dark, 1 dim or darkvision, 2 clear; Griz 10-04: cone +9, sides +7, rear three +3 in the bright; dim 2 down is the seat's)
  // w's watch over u: the 3x3 round it (front 1-3, the sides 4 and 6, the back 7-9) and, ahead of it, the cone widening a square a side each row (3, 5, 7 ... -- Griz 10-04:
  // "keep coning it out to their vision distance"), every front square at the front's bonus by the light; null if u is in neither, else { side, bonus, lvl }.
  // The reach is Battle.seenBy's -- a clear line, no cover, in light or by the seer's sense -- so the dark and the cover end the cone, not a number of squares
  Battle.prototype.nearOf = function (w, u) {
    var ring = G.foot(w).some(function (q) { return Math.max(Math.abs(q[0] - u.x), Math.abs(q[1] - u.y)) <= 1; });
    var c = ((w.size || 1) - 1) / 2, vx = u.x - (w.x + c), vy = u.y - (w.y + c), f = FACE_STEP[((w.facing || 0) % 8 + 8) % 8], fl = Math.hypot(f[0], f[1]), vl = Math.hypot(vx, vy) || 1;
    var fwd = (vx * f[0] + vy * f[1]) / fl, lat = Math.abs(vx * f[1] - vy * f[0]) / fl, cone = fwd > 0 && lat <= fwd + 1e-6, all = !!(w.twoHeads || w.allAround || (w.blindsight && G.dist(w, u) <= w.blindsight && !(w.tremor && G.aloft(u))));
    // (blindsight has no front: within its range every square is the front, as the ettin's two heads -- echolocation, a tremor in the stone. 10-06, Griz: "blindsight like the
    // ettin or blindsight like the echolocation, dealer's choice" -- the seat's pick, the echolocation's: all round, but only as far as the sense reaches; past it, its eyes if any)
    if (!ring && !cone && !all) return null;
    var side = all || cone ? 'front' : fwd / vl < -0.5 ? 'back' : 'side', lvl = this.seenBy(w, u, true);
    var base = NEAR_BONUS[side][lvl], wis = w.abil && w.abil.wis != null ? Math.floor((w.abil.wis - 10) / 2) : 0; // (Griz, 10-04: "try add wisdom bonuses to the cone", then "wisdom on the 9-square they're in (back and sides included)" -- the watcher's Wisdom modifier on top, in its cone and its 3x3)
    return { side: side, bonus: base && (ring || cone) ? base + Math.max(0, wis) : base, lvl: lvl };
  };
  // what u's Stealth check has to its side or against it (the one place it is read -- the roll below and the class AI's Hide estimate, tactics.js rogueCoverTurn, ask it): Supreme Sneak's
  // advantage only on her own turn, if she has walked no more than half her speed (`moved`: what she would have walked by then; the turn's own if none is given), RU.checkEdges, and what is worn
  // (SRD 5.1, the Boots of Elvenkind: "advantage on Dexterity (Stealth) checks that rely on moving silently" -- the grid's hide and held roll are the one Stealth, so all of it; js/rules.js
  // R.gear, only what works): its name on the card with the other edges. A foe has no sheet (u.src) and wears nothing
  Battle.prototype.stealthEdges = function (u, moved) {
    var T = u.turn || {}, supreme = u.subclass === 'Thief' && u.lvl >= 9 && (this.active === u || !this.active) && (moved == null ? (T.moved || 0) : moved) <= u.speed / 2, ce = RU.checkEdges(u, 'dex');
    var shod = u.src && DS.R.gear ? DS.R.gear(u.src).filter(function (g) { return (g.adv || []).indexOf('Stealth') >= 0; }).map(function (g) { return g.name.toLowerCase(); }) : [];
    if (shod.length) ce = { adv: ce.adv.concat(shod), dis: ce.dis };
    return { supreme: supreme, ce: ce, hadv: supreme || ce.adv.length > 0, hdis: ce.dis.length > 0 };
  };
  // THE FEAR SCALE ON CHECKS (RULED 10-15, Griz: "3 - SRD when we can, yes" -- the d20 SRD's shaken: -2 on attack rolls, saving throws, skill checks and ability checks): shaken's -2
  // (rules.js RU.shaken) on every check the grid rolls -- the Hide and the Search, the climbs, the grapple thrown up, PULL IT OFF, PULL OUT, BREAK THE TENDRIL -- as it was on the
  // attacks, the saves, the shove and the break-free; a card that rolls one says so
  // caught unaware at this fight's start (SRD 5.1 Surprise): still waiting on its lost turn (conds.surprised), or past it this round (caughtR1, set as that turn began --
  // heroTurn, ai.js turnOf); the bugbear's Surprise Attack reads it, in round 1 (attack, 11-10)
  // `by`: the attacker -- surprise is a side's (SRD 5.1: the opposing side's Stealth), so one caught unaware was surprised by every enemy of it (the bugbear's "If the bugbear
  // surprises a creature": one of its side's)
  Battle.caught = function (w, by) { return !!(w && w.conds && (w.conds.surprised || w.caughtR1) && (!by || G.hostile(by, w))); };
  // SURPRISE, any fight (SRD 5.1 Combat: "The GM determines who might be surprised. If neither side tries to be stealthy, they automatically notice each other. Otherwise,
  // the GM compares the Dexterity (Stealth) checks of anyone hiding with the passive Wisdom (Perception) score of each creature on the opposing side. Any character or
  // monster that doesn't notice a threat is surprised at the start of the encounter." RULED 11-10, Griz: "we should have 'real' surprise"). Either side: the hiders are
  // whoever is hidden as the fight begins (o.allHide: every one of that side -- a story's `ambush`), each with its own Stealth -- the one it holds (a Hide, the ambush
  // posture's), else a check rolled now for the surprise alone (a lurker lying in wait keeps the plain rule after it: lostCover); a block with no Stealth checks with its
  // DEX. Each creature with a hider among its enemies notices a threat when its passive Perception meets one of their totals, or when it can see an enemy not hiding;
  // the rest are surprised -- no turn in round 1, no reaction till then (heroTurn, ai.js turnOf; rules.js RU.canAct). `units`: the fight's own (the roam's floors are one
  // Battle: js/roam.js R.fight passes its order); a mark left by a fight before is cleared. battle.js run, and the roam's fights, call it
  Battle.prototype.stealthCheck = function (u) { var s0 = u.stealth; u.stealth = u.stealth || D.mod(u.abil ? u.abil.dex : 10); try { return this.stealthRoll(u).total; } finally { u.stealth = s0; } };
  Battle.prototype.surpriseRoll = function* (units, o) {
    o = o || {}; var self = this;
    var list = (units || this.units).filter(function (w) { return w && !w.dead && w.hp > 0 && !w.object && !w.look && !w.bystander && !w.away; });
    list.forEach(function (w) { delete w.caughtR1; delete w.seenComing; });
    var hiders = list.filter(function (w) { return (w.conds && w.conds.hidden) || (o.allHide && w.side === o.allHide); });
    if (!hiders.length) return 0;
    var tot = {}; hiders.forEach(function (w) { tot[w.id] = w.conds.hidden && w.hidTotal != null ? w.hidTotal : self.stealthCheck(w); });
    var nm = function (w) { return w.side === 'party' ? w.name : shortName(w); }, lines = [], caught = 0, sides = [];
    hiders.forEach(function (w) { if (sides.indexOf(w.side) < 0) sides.push(w.side); });
    sides.forEach(function (sd) {
      var by = {}, order = [];
      hiders.filter(function (w) { return w.side === sd; }).forEach(function (w) { var k = nm(w); if (!by[k]) { by[k] = []; order.push(k); } by[k].push(tot[w.id]); });
      lines.push((sd === 'party' ? '{y}UNSEEN{/}: our Stealth ' : '{r}AMBUSH{/}: their Stealth ') + order.map(function (k) { return k + ' ' + by[k].join(', '); }).join('; ') + ' against each passive Perception');
    });
    var rows = [];
    list.forEach(function (h) {
      var hs = hiders.filter(function (w) { return G.hostile(h, w); }); if (!hs.length) return;
      // (a tie is the hider's -- SRD 5.1: the passive score is what the Stealth check is set against, and "if the total equals or exceeds the DC, the ability check is a success";
      // a contest tied "remains the same as it was before": hidden. Battle.spots, the finding in the fight, has always read it so. It read as noticed here till 11-25: his
      // BUGBEAR AMBUSH of 11-21, Aurdin's 9 against a bugbear's 9 "sees them coming". `seenComing`: the hider noticed by one of the other side -- js/postures.js P.seenComing)
      var pp = h.perception || 10, saw = hs.filter(function (w) { return pp > tot[w.id]; });
      saw.forEach(function (w) { w.seenComing = true; });
      var plain = list.filter(function (f) { return G.hostile(h, f) && hs.indexOf(f) < 0 && !(f.conds && f.conds.hidden) && G.standing(f) && D.magic.sees(self, h, f) && G.los(h, f).clear; });
      if (!saw.length && !plain.length) { h.conds.surprised = true; caught++; }
      rows.push({ h: h, line: '  ' + nm(h) + ' ' + pp + ': ' + (saw.length ? '{n}sees them coming{/}' : plain.length ? '{n}sees ' + nm(plain[0]) + ' plainly{/}' : '{o}caught unaware{/}') });
    });
    rows.sort(function (a, b) { return (a.h.side === 'party' ? 0 : 1) - (b.h.side === 'party' ? 0 : 1); }); // (ours first: the card's few lines are the party's)
    var all = lines.concat(rows.map(function (r) { return r.line; }));
    this.card(all.length > 8 ? all.slice(0, 7).concat(['  ... and ' + (all.length - 7) + ' more (in the log)']) : all, 480);
    if (all.length > 8) all.slice(7).forEach(function (l) { self.logOnly(l); }); // (the rest in the log: a crowd of foes surprised)
    D.sfx(caught ? 'encounter' : 'popup');
    yield 70;
    return caught;
  };
  Battle.shakenTag = function (u) { var s = RU.shaken(u); return s ? ' {p}-' + s + ' ' + RU.FEAR[RU.fearLvl(u)] + '{/}' : ''; };
  // a Stealth roll for u now: the d20 and the total
  Battle.prototype.stealthRoll = function (u) {
    var se = this.stealthEdges(u), supreme = se.supreme, ce = se.ce, hadv = se.hadv, hdis = se.hdis, ra = D.d(20);
    var r = hadv !== hdis ? (hadv ? Math.max(ra, D.d(20)) : Math.min(ra, D.d(20))) : ra;
    return { r: r, total: r + u.stealth + (u.conds.pwt ? 10 : 0) - RU.shaken(u), shaken: RU.shaken(u), supreme: supreme, ce: ce, hadv: hadv, hdis: hdis }; // (shaken: the fear scale's -2 on every ability check -- RULED 10-15, Battle.shakenTag)
  };
  // w finds u (hidden by B.hide): its passive Perception plus the bonus of where u stands beats the Stealth total u rolled when it hid (held -- Griz 10-04, "the existing
  // roll, not a fresh one at each step"; an active Search is the foe's own roll, Battle.search); the line for the card, or null
  Battle.prototype.spots = function (w, u) {
    if (D.features && D.features.ownLight && G.hostile(w, u) && D.features.ownLight(this, w, u)) return 'in ' + shortName(w) + '\'s own light: By Her Own Light'; // (the Lampwright's 9: nothing hides from her in light she made -- 11-03)
    // what perceives without sight finds her whatever she rolled: blindsight to its range (SRD 5.1, "without relying on sight" -- the bats' and the darkmantle's 60 ft; not what a
    // tremorsense one cannot feel aloft), the snake familiar's caster to its 15 ft -- as rules.js RU.edges `knows` and simple.js S.perceives judge it. Before, the Hide said HIDDEN
    // and the edges took the advantage away (11-06, his guano dens fight read by the lanes desk: 18:03:07Z R1-R2, a giant bat's blindsight)
    // (a simple fight's hider is left to its own judge: the sense already counted her seen by that one alone, simple.js S.judge `seenBy`, and she stays hidden from the rest)
    var simpleH = u.conds.hidden && u.conds.hidden.simple;
    if (!simpleH && w.blindsight && G.dist(w, u) <= w.blindsight && !(w.tremor && G.aloft(u))) return 'within ' + Battle.nm(w) + '\'s blindsight (' + w.blindsight + ' ft): it perceives ' + Battle.nm(u) + ' without sight';
    if (!simpleH && w.senseHidden && G.dist(w, u) <= w.senseHidden) return 'within ' + Battle.nm(w) + '\'s ' + w.senseHidden + ' ft: the snake familiar\'s sense';
    var n = this.nearOf(w, u); if (!n || !n.bonus) return this.earSpots(w, u); // (none of its watch on her: by ear and nose, if it has them -- 11-07)
    var kp = RU.keenPP(this, w, u), pp = w.perception + (w.twoHeads ? 5 : 0) + kp + n.bonus; if (pp <= u.hidTotal) return null; // (kp: a keen sense, rules.js RU.keen -- 11-07)
    return 'Stealth ' + u.hidTotal + ' against ' + shortName(w) + "'s passive Perception " + w.perception + (w.twoHeads ? ' +5 (two heads)' : '') + (kp ? ' +5 (' + RU.keen(this, w, u) + ')' : '') + ' +' + n.bonus + ' (' + n.side + (n.lvl === 1 ? ', dim' : '') + ') = ' + pp;
  };
  // BY EAR AND NOSE (RULED 11-07, rules.js RU.earNose): a keen hearing or smell's passive Perception +5 against the hider it cannot see -- all round, to RU.EARSHOT, no wall or shut door
  // between; earPP its score there (0: none), earSpots the card's line or null (a simple fight's hider is its own judge's, simple.js S.judge)
  Battle.prototype.earPP = function (w, u) { return u.conds.hidden && u.conds.hidden.simple ? 0 : RU.earNose(this, w, u) && RU.earNoseReach(w, u, RU.EARSHOT) ? (w.perception || 10) + RU.KEEN_PP : 0; };
  Battle.prototype.earSpots = function (w, u) {
    var pp = this.earPP(w, u); if (!pp || u.hidTotal == null || pp <= u.hidTotal) return null;
    return 'Stealth ' + u.hidTotal + ' against ' + shortName(w) + "'s passive Perception " + (w.perception || 10) + ' +5 (' + RU.earNose(this, w, u) + ', without sight, ' + G.dist(w, u) + ' ft) = ' + pp;
  };
  // the Search action (SRD 5.1: an action; "you devote your attention to finding something" -- a Wisdom (Perception) check, which is what contests a hider's Stealth, "any creature
  // that actively searches"): d20 + Perception against each hidden enemy it has a clear, lit look at, from where it stands and all round it (no facing: it looks about);
  // the bonus of its own watch (the 3x3, the cone) counts where the hider is in it. The hider rolls Stealth again against it (Griz, 10-04: an active search calls a re-roll; a pass through a watch is the held total against passive + bonus).
  Battle.prototype.search = function* (u) {
    var T = u.turn, self = this, any = false, f0 = u.facing || 0;
    T.action = 0; D.sfx('run');
    // the look about: the figure turns a step and two to one side, back past where it faced to the other, and home (the facing is set directly: a turn is not a look of its own here)
    var sweep = [1, 2, 1, 0, -1, -2, -1, 0];
    for (var si = 0; si < sweep.length; si++) { u.facing = ((f0 + sweep[si]) % 8 + 8) % 8; yield 9; }
    this.units.forEach(function (w) {
      // (in sight, cover or none: a hider behind a stalagmite is what a search is for -- seenBy asks for no cover, the watch's reach, and the search had asked it too. 10-08, the fix
      // session's probe on the AI lane's duel: Vivian, 25 ft off in the bright with a clear line, never rolled against Rascal hidden in a stalagmite's half cover, his or the AI's)
      var sw = D.magic.seeWhy(self, u, w), lw = G.los(u, w, undefined, undefined, true);
      if (!w.conds.hidden || !G.hostile(u, w) || !G.standing(w) || !lw.clear) return;
      var ear = !sw.ok ? RU.earNose(self, u, w) : ''; if (!sw.ok && !(ear && G.dist(u, w) <= RU.EARSHOT_SEARCH)) return; // (no look at her: by ear and nose, to 30 ft -- rules.js RU.earNose, 11-07)
      // (a keen sense -- GreyFang's hearing and smell, 10-08; every sheet's since 11-07, rules.js RU.keen -- advantage on the roll)
      var kS = RU.keen(self, u, w), n = self.nearOf(u, w), bonus = n && n.bonus ? n.bonus : 0, held = self.stealthRoll(w).total, r = kS ? Math.max(D.d(20), D.d(20)) : D.d(20), tot = r + (u.perception - 10) + bonus - RU.shaken(u), got = tot > held;
      any = true;
      self.card(['{y}' + nameOf(u) + '{/} searches: Perception d20 ' + r + (kS ? ' {n}(' + kS + (ear ? ', without sight' : '') + ': advantage){/}' : '') + ' ' + RU.sign(u.perception - 10) + (bonus ? ' +' + bonus + ' (' + n.side + ')' : '') + Battle.shakenTag(u) + ' = ' + tot + ' against ' + nameOf(w) + "'s Stealth " + held + '  ' + (got ? '{o}FOUND{/}' : '{n}nothing{/}')], 200);
      if (got) { delete w.conds.hidden; delete w.hidTotal; }
    });
    if (!any && u.side === 'party') this.card(['{g}' + nameOf(u) + ' searches: no one hidden in sight.{/}']);
    yield 30;
  };
  // u, hidden, is looked at where it stands (a hide with no held total -- a foe lying in wait -- keeps the plain rule: any foe that sees it clearly)
  Battle.prototype.lostCover = function (u) {
    if (!u.conds.hidden) return false;
    var self = this, why = null, rr = {};
    this.units.forEach(function (w) {
      if (why || !G.hostile(u, w) || !G.standing(w) || !RU.canAct(w)) return;
      if (u.hidTotal != null) { var t = self.spots(w, u, rr); if (t) why = t; } else if (self.seenBy(w, u) === 2) why = 'in plain sight';
    });
    if (!why) return false;
    delete u.conds.hidden; delete u.hidTotal; this.card(['{o}' + nameOf(u) + ' is found: no longer hidden.{/}  {g}(' + why + '){/}'], 200); return true;
  };
  // o looks at the hidden among its enemies: each in o's watch that o spots, and (no held total) each o sees clearly, is found
  Battle.prototype.findsHidden = function (o) {
    var self = this;
    this.units.forEach(function (w) {
      if (!w.conds.hidden || !G.hostile(o, w) || !G.standing(w)) return;
      var why = w.hidTotal != null ? self.spots(o, w, {}) : self.seenBy(o, w) === 2 ? 'plainly' : null; if (!why) return;
      delete w.conds.hidden; delete w.hidTotal; self.card(['{o}' + nameOf(o) + ' finds ' + nameOf(w) + '.{/}  {g}(' + why + '){/}'], 200);
    });
  };
  // (`bonus`: the Hide is this one's bonus action by a trait of its own -- the goblin's Nimble Escape, js/traits.js after: SRD 5.1, "the Disengage or Hide action as a bonus action
  // on each of its turns" -- and never reads its level for it. T.hid: one Hide to a turn, whichever action paid it -- 10-07, Griz: "4 yes")
  // the Mirror's eye (the Mirror's warlocks, RULED 09-28: no hiding before it): the foes whose mirror has u -- standing, able, in line, u in its mirror (js/magic.js M.inMirror).
  // Read by Battle.hide, the ring's HIDE (greyed with the why: his "2 - fair", 11-03 night) and the class AI's cover play (js/tactics.js), which hid into it every round and never
  // struck (his Harbinger fight of 11-03, read that night)
  Battle.mirrorOn = function (B, u) { return B.units.filter(function (w) { return w.mirrorEye && G.hostile(u, w) && G.standing(w) && RU.canAct(w) && G.los(w, u).clear && D.magic.inMirror(B, w, u); }); };
  // who finds a hider whatever she rolls (11-25, the HIDE row's grey): the foes that could notice her (Battle.hide's list: against her, standing, able to act), and of them the ones
  // that perceive her without sight -- blindsight to its range (not what a tremorsense one cannot feel, aloft), the snake familiar's caster to its 15 ft (Battle.spots); in the simple
  // fight also one with blindsight she will meet in melee, a melee weapon in her hand (js/simple.js S.meetsInMelee)
  Battle.hideFinders = function (B, u) {
    var foes = B.units.filter(function (w) { return G.hostile(u, w) && G.standing(w) && RU.canAct(w) && !w.object && !w.left; });
    var finders = foes.filter(function (w) { var d = G.dist(w, u); return (w.blindsight && d <= w.blindsight && !(w.tremor && G.aloft(u))) || (w.senseHidden && d <= w.senseHidden) || !!(B.simple && D.simple && D.simple.meetsInMelee && D.simple.meetsInMelee(w, u)); });
    return { foes: foes, finders: finders };
  };
  Battle.hideFindersWhy = function (B, u, finders) {
    var w = finders[0], more = finders.length > 1 ? ' and ' + (finders.length - 1) + ' more' : '';
    return w.blindsight ? 'within ' + Battle.nm(w) + '\'s blindsight (' + w.blindsight + ' ft)' + more : 'within ' + Battle.nm(w) + '\'s ' + w.senseHidden + ' ft' + more;
  };
  Battle.prototype.hide = function* (u, bonus) {
    var T = u.turn;
    if (Battle.mirrorOn(this, u).length && !(u.side === 'party' && !u.guest && !u.classAI)) return; // (one the AI runs sees the mirror and does not try: no action spent on it)
    if (T.bonus > 0 && (bonus || u.nimble || u.cunning || (u.cls === 'rogue' && u.lvl >= 2))) T.bonus = 0; else Battle.payAction(T); // a rogue's Cunning Action from level 2 (or a stat block's: the Spy; the goblin's Nimble Escape); the Hide action before -- and for anyone else, whatever its level (every bestiary foe is made at 5, makeFoe0: its level is no Cunning Action -- 10-07, Griz: "4 please fix")
    T.hid = true;
    D.sfx('run');
    var foes = this.units.filter(function (w) { return G.hostile(u, w) && G.standing(w) && RU.canAct(w); }), self = this; // (whoever is against her: a rogue NPC hides from the four)
    var mirror = Battle.mirrorOn(self, u); // (the Mirror's eye: no hiding before it, in light)
    // Supreme Sneak (the Thief's 9; SRD 5.1): advantage on the Stealth check if it moved no more than half its speed this turn -- what she has walked BEFORE the
    // roll (hide first and the whole move is hers after) -- and Enhance Ability on DEX, Heat Metal's burning armour against every check: rules.js checkEdges
    var q = this.stealthRoll(u), r = q.r, supreme = q.supreme, ce = q.ce, hadv = q.hadv, hdis = q.hdis;
    RU.spendHelp(u); // (a friend's Help, spent on the Stealth check -- 10-01c)
    var total = q.total;
    if (mirror.length) {
      this.card(['{y}' + u.name + '{/} tries to hide, but the mirror on ' + mirror.map(shortName).join(' and ') + ' has her: {p}nothing hides in front of the Mirror\'s eye{/}.', '{g}Get behind her, or out of its light.{/}']);
    } else {
      // the roll hides her outside every foe's watch (its 3x3 and the cone before it); inside, the foe's passive Perception plus its bonus must not beat it -- and each
      // square she moves into after, a fresh roll (Battle.spots)
      var worst = function () { return foes.map(function (w) { var n = self.nearOf(w, u); return n && n.bonus ? w.perception + (w.twoHeads ? 5 : 0) + RU.keenPP(self, w, u) + n.bonus : self.earPP(w, u); }).concat([0]).reduce(function (a, b) { return Math.max(a, b); }); };
      // Guidance (SRD 5.1: a d4 to one ability check, "before or after making the ability check"): spent after the roll, on a check the d4 could turn
      var gd = u.conds.guidance && !u.conds.faerie && !u.conds.pinned && total < worst() && total + 4 >= worst() && D.magic.spendGuidance ? D.magic.spendGuidance(this, u) : 0;
      total += gd; u.hidTotal = total;
      var rr = { t: total, r: r }, why = '';
      foes.forEach(function (w) { if (!why) why = self.spots(w, u, rr) || ''; });
      var ok = !why && !u.conds.faerie && !u.conds.pinned; // (faerie: outlined in violet light, nowhere to hide; pinned: the Lampwright's mote on it, the same -- 11-03)
      if (!why && u.conds.pinned) why = 'a mote of light clings to ' + u.name + ': nowhere to hide';
      this.card(['{y}' + u.name + '{/} hides: Stealth d20 ' + r + (supreme ? ' {n}(supreme sneak: advantage){/}' : '') + (!supreme && hadv !== hdis ? (hadv ? ' {n}(advantage: ' + ce.adv.join(', ') + '){/}' : ' {o}(disadvantage: ' + ce.dis.join(', ') + '){/}') : '') + ' ' + RU.sign(u.stealth) + Battle.shakenTag(u) + (gd ? ' {c}+' + gd + ' guidance{/}' : '') + ' = ' + total + (ok ? '  {n}HIDDEN{/}' : '  {o}SEEN{/}'), ok ? '{g}Out of every foe\'s watch, or not seen in it; ' + u.name + '\'s next attack has advantage' + (u.cls === 'rogue' || u.sneak ? ' (and Sneak Attack)' : '') + '.{/}' : why ? '{g}' + why + '.{/}' : '']);
      if (ok) u.conds.hidden = true; else delete u.hidTotal;
    }
    // a sheet's own hide row (the goblin's crouch behind its shield, 10-07): played at the Hide, held while it stays hidden (js/ui.js) -- the row is the try, so a Hide that fails stands up again
    if (D.spr.anim(u.sheet, 'hide')) { u.anim = 'hide'; u.animT = this.t; }
    yield 30;
  };

  // ------------------------------------------------------------------ Lay on Hands: an action, touch -- the target must be adjacent (or himself)
  // the card for a touch that would mend nothing -- at full hit points, no poison to cure -- or null (layOnHands, and the ring's tool before the command: js/ui.js, 11-06)
  Battle.layNothing = function (tgt) {
    if (!tgt || tgt.hp < tgt.maxhp || tgt.conds.poisoned) return null;
    return '{o}' + tgt.name + ' is at full hit points (' + tgt.hp + '/' + tgt.maxhp + '): Lay on Hands would mend nothing.{/}  {g}(the action kept)' + (tgt.conds.asleep ? '  ' + tgt.name + ' is asleep, and healing wakes no sleeper: HELP shakes ' + tgt.name + ' awake.' : '') + '{/}';
  };
  Battle.prototype.layOnHands = function* (u, tgt, cure) {
    var T = u.turn;
    var byL = tgt.inClaws && this.units.filter(function (c) { return c.id === tgt.inClaws.by; })[0], dL = byL ? G.dist(u, byL) : G.dist(u, tgt); // (one held in a claw: touched within the holder's reach -- js/ui.js heldIn, 11-21)
    if (tgt !== u && dL > 5) { this.card(['{o}Lay on Hands is touch: ' + tgt.name + ' is ' + dL + ' ft away.{/}']); return; }
    var pool = u.feats.lay, full = tgt.hp >= tgt.maxhp;
    // (at full hit points the HEAL would mend nothing: not offered, and with no poison to cure the touch is turned away before the action is spent -- 11-06, his fight of 17:42:29Z
    // R3, "Lymen lays on hands: +0 to Aurdin" at 12/12, Aurdin asleep in his own Sleep. Healing wakes no sleeper by the SRD; a shake does: the card points at HELP)
    if (cure === undefined && tgt.conds.poisoned && pool >= 5) {
      cure = yield { prompt: { who: u, ring: true, title: u.name + ': LAY ON HANDS', lines: [tgt.name + ' is poisoned' + (full ? ', at full hit points' : '') + '. Pool: ' + pool + '.'], opts: (full ? [] : [{ label: 'HEAL', value: false, icon: 'lay', note: 'Hit points from the pool, as many as ' + tgt.name + ' is missing (' + Math.min(tgt.maxhp - tgt.hp, pool) + ' of ' + pool + '); the poison stays.' }]).concat([{ label: 'CURE POISON (5)', value: true, icon: 'item', tint: 'antitoxin', note: 'Five from the pool: the poison goes out of ' + tgt.name + '.' }], full ? [{ label: 'NOT NOW', value: null, icon: 'back', note: 'The action kept.' }] : []) } }; // (ring: THE POPUP RULE -- js/ui.js promptRing, 11-18)
      if (cure === null) return; // (NOT NOW: the action kept)
    }
    if (!cure && full) { if (u.side === 'party') D.sfx('error'); this.card([Battle.layNothing(tgt) || '{o}' + tgt.name + ' is at full hit points: Lay on Hands would mend nothing, and the pool (' + pool + ') is short of the 5 a poison takes.{/}  {g}(the action kept){/}'], 200); return; }
    T.action = 0;
    var loh = D.spr.anim(u.sheet, 'layonhands'); if (loh) { u.anim = 'layonhands'; u.animT = this.t; } // (a sheet's own Lay on Hands row: the left palm lit on 3 and 4 -- Lymen's, art-wanted 59, 11-15)
    if (cure) {
      u.feats.lay -= 5; delete tgt.conds.poisoned;
      this.card(['{y}' + u.name + '{/} lays on hands: the poison goes out of ' + tgt.name + '. {g}(pool ' + u.feats.lay + '){/}']);
    } else {
      var want = Math.min(tgt.maxhp - tgt.hp, pool);
      u.feats.lay -= want;
      var got = this.heal(tgt, want);
      this.card(['{y}' + u.name + '{/} lays on hands: {n}+' + got + '{/} to ' + tgt.name + '. {g}(pool ' + u.feats.lay + '){/}']);
    }
    FX.sparkle(tgt, 'gold', 18);
    yield loh ? Math.max(30, D.spr.duration(u.sheet, 'layonhands')) : 30;
  };

  // ------------------------------------------------------------------ the camera: snap to a unit; recentre only when it nears the edge
  Battle.prototype.foeInReach = function (u) {
    var self = this;
    return this.units.some(function (w) { return G.hostile(u, w) && G.standing(w) && !w.dead && self.canHit(u, w); }); // (G.standing: a troll down at 0 and knitting is still a target -- 10-13)
  };
  // can u's weapon reach w from where u stands? A ranged one (a hero's crossbow) out to its long range, if it can see w
  Battle.prototype.canHit = function (u, w) {
    if (RU.charmedBy(u, w)) return false; // (charmed: never its charmer)
    var wp = u.weapon;
    if (wp && wp.ranged) return G.range(u, w) <= wp.range[1] && G.los(u, w).clear;
    return G.dist(u, w) <= G.armOf(u); // (a reach weapon's 10 ft: G.armOf, 10-30)
  };
  Battle.prototype.focus = function (u) { var c = FX.at(u); D.iso.lookAt(c.gx, c.gy, c.gz); if (D.ui && D.ui.clampCam) D.ui.clampCam(); }; // (kept in the floor's bounds at once, not a frame later: js/ui.js UI.clampCam)
  Battle.prototype.keepInView = function (u) {
    var c = FX.at(u), w = D.iso.center(c.gx, c.gy, c.gz), s = D.iso.toScreen(w.x, w.y);
    if (s.x < 110 || s.x > D.W - 110 || s.y < 70 || s.y > D.H - 90) this.focus(u);
  };

  Battle.prototype.opaque = true; // (the ladder under it needn't draw)
  Battle.prototype.draw = function (ctx) {
    if (this.baking) return this.bakingFrame(ctx);
    if (!this.floorable()) return this.paint(ctx);
    try { this.paint(ctx); this.badFrames = 0; }
    catch (e) { // (the floor, above: whatever the broken piece left set is put back, so the next frame paints true)
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      this.badFrames = (this.badFrames || 0) + 1;
      if (this.badFrames === 1 && window.console) console.error('DEEP16: a frame failed to paint (the fight plays on)', e);
      if (this.badFrames >= Battle.DRAW_BAD) this.paintBroke = e;
    }
  };
  Battle.prototype.paint = function (ctx) { if (D.spr.held(this, true)) D.spr.beat(ctx, this); else D.ui.drawBattle(ctx, this); };
  Battle.prototype.onRequest = function (req) { D.ui.onRequest(this, req); };
})();
