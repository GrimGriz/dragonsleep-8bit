/* DEEP16 — the spell gallery (?fxgallery; the spell animation pass, 09-28h: "every look gets judged in the pane"). Every spell on the
   grid cast in turn, at game speed, on the class floor: a caster (a wizard for the arcane, a cleric for the divine, a druid for the
   wild -- 09-29), a friend beside them, three foes a few squares off. Between casts everyone is made whole again and whatever the last
   spell left on the floor is swept away. Keys: left/right the spell before or after, up/down ten at a time, E (or A) cast it again, M
   the menu. &spell=<id> starts at that spell; &auto casts on down the list by itself; &only=a,b,c keeps to those; &keep skips the
   sweep between casts (E casts the same spell again at the same creature, on whatever the last cast left -- Enlarge twice); &foe=<kind>
   puts three of a bestiary creature (data/foes.js) where the fighters stand (&foe=hyena, first for Hideous Laughter's hyena egg, 09-30; since 10-02 the egg is Aurdin's joke on the gnolls -- js/grimoire.js).
   A showcase, not a testground (Griz, 09-29: "please have the animation gallery show the animation and spell description only; the
   testing rooms will have to be set-up special per spell that needs testing on demand"): the card is the spell's name, its
   description (the 8-bit game's player-facing text, where it has one) and the rules line the ring shows. It rides the class floor's
   battle (js/classes.js D.npcFight) and runs the spell through the battle's own exec, so what it shows is what a fight shows. The
   same pick of target as the bench's mode=spells (dev/bench16.js).
   ?fxgallery&features is the twin for the CLASS FEATURES (09-30, the feature walk; below, D.fxFeatures): the same stage and keys, the
   register data/features.js, dev/bench16.js mode=featurewalk, dev/feature-walk-lamp.html. Everything above it is the spell mode, as it was. */
'use strict';
(function () {
  var D = window.D16, I = D.input;
  function ordinal(n) { return n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); }
  // the dice pinned while a demonstration runs in the one gallery (RULED 10-06, CLAUDE.md's show rule: a thing to be seen, the dice pinned; Griz, 10-08, on the
  // feature shelf's Brutal Critical: "why not a scripted crit? dice pinned as in 3 (nice)"): pick({ who, save, k }) gives a d20's face -- or null, as it falls.
  // RU.save is wrapped to know a save and its saver (k counts the saves, and the other d20s, apart); both are put back in the finally
  function* pinWith(B, gen, pick) {
    var d0 = D.d, sv0 = D.rules.save, saver = [], k = { save: 0, roll: 0 };
    D.rules.save = function (w) { saver.push(w); try { return sv0.apply(this, arguments); } finally { saver.pop(); } };
    D.d = function (n) {
      if (D.battle === B && n === 20) { var w = saver[saver.length - 1], v = pick({ who: w || B.active, save: !!w, k: w ? k.save++ : k.roll++ }); if (v != null) return v; }
      return d0.apply(this, arguments);
    };
    try { return yield* gen; } finally { D.d = d0; D.rules.save = sv0; }
  }
  function onList(cls, id) { var c = D.npc.CLASSES[cls], sp = (c && c.spells) || {}; return Object.keys(sp).some(function (k) { return Array.isArray(sp[k]) && sp[k].indexOf(id) >= 0; }); }
  // who casts it: the druid for a druid's or ranger's spell that no wizard or cleric has; the cleric for a divine one; the wizard for the rest
  function casterOf(id) {
    var arcane = ['wizard', 'sorcerer', 'warlock'].some(function (c) { return onList(c, id); }), divine = ['cleric', 'paladin'].some(function (c) { return onList(c, id); });
    var wild = ['druid', 'ranger'].some(function (c) { return onList(c, id); });
    return wild && !arcane && !divine ? 'druid' : divine && !arcane ? 'cleric' : 'wizard';
  }

  // the gallery's foes are normies (10-02, Griz: "targets of the effects are normies with all 8s on their stats but like 100 hp"): every score 8
  // (-1), no proficient saves, no Indomitable, no Second Wind -- a save or a blow shows what the spell does, not what a ninth-level fighter
  // shrugs off -- and 100 hp so nothing dies mid-demonstration
  function normie(w) {
    ['str', 'dex', 'con', 'int', 'wis', 'cha'].forEach(function (k) { w.abil[k] = 8; if (w.base) w.base[k] = 8; });
    w.saves = { str: -1, dex: -1, con: -1, int: -1, wis: -1, cha: -1 }; w.saveProf = []; w.feats = {};
    w.maxhp = w.hp = 100; w.temp = 0;
    return w;
  }

  D.fxGallery = function (q) {
    if (/[?&]keeper\b/.test(q) && D.fxKeeper) return D.fxKeeper(q); // (the Keeper's looks and rules, one scene at a time: js/keeper.js, 10-03)
    if (/[?&]features\b/.test(q)) return D.fxFeatures(q); // (the feature walk, below: &features; the spell mode is as it was)
    if (/[?&]mascots\b/.test(q) && D.fxMascots) return D.fxMascots(q); // (the Mascots' kits, one ability at a time, up/down the level: js/mpgallery.js, 10-07; ?mpgallery is the short door)
    var get = function (k) { var m = new RegExp('[?&]' + k + '=([^&]*)').exec(q); return m ? decodeURIComponent(m[1]) : null; };
    var only = get('only'), auto = /[?&]auto\b/.test(q), keep = /[?&]keep\b/.test(q); // (&keep: the stage is not swept between casts: E casts again at the same one)
    var ids = Object.keys(D.SPELLS).filter(function (id) {
      var g = D.magic.geo(id), sp = D.magic.data(id);
      return sp && g.shape !== 'none' && g.shape !== 'reaction';
    }).sort(function (a, b) { var A = D.magic.data(a), Bq = D.magic.data(b); return (A.level - Bq.level) || (A.name < Bq.name ? -1 : 1); });
    if (only) ids = only.split(',').filter(function (id) { return ids.indexOf(id) >= 0; });
    var start = Math.max(0, ids.indexOf(get('spell') || ''));
    var B = new D.Battle({ gallery: true, npc: { party: ['wizard:9', 'cleric:9', 'druid:9', 'fighter:9'], foes: ['fighter:9', 'fighter:9', 'fighter:9'] },
      fightDef: D.classFight(9, { what: 'the spell gallery', intro: 'Every spell on the grid, one after another.' }) });
    var S = B.gallery = { i: start, ids: ids, auto: auto, home: null, units: null };
    var enter0 = B.enter;
    B.enter = function () {
      enter0.apply(this, arguments);
      var P = B.units.filter(function (w) { return w.side === 'party'; }), F = B.units.filter(function (w) { return w.side === 'foe'; });
      // &foe=hyena: the three foes are that creature of the bestiary (data/foes.js) in the fighters' place -- a testing room on demand
      // (09-30, Hideous Laughter's hyena: ?fxgallery&spell=hideouslaughter&foe=hyena)
      var fk = get('foe');
      if (fk && D.FOES[fk]) { F = F.map(function (w, i) { return B.makeFoe({ id: 'gf' + i + '-' + fk, kind: fk }); }); B.units = P.concat(F); }
      // the stage: the casters at the south (the friend behind them), the foes four squares north of them, bunched so an area catches two
      if (!(fk && D.FOES[fk]) && !/[?&]raw/.test(q)) F.forEach(normie); // (the plain foes only: a bestiary creature asked for by &foe= keeps its own sheet)
      var cx = Math.floor(D.grid.map.w / 2), cy = Math.floor(D.grid.map.h / 2) + 3;
      var spots = { party: [[cx, cy], [cx + 1, cy], [cx - 1, cy], [cx, cy + 1]], foe: [[cx, cy - 4], [cx + 1, cy - 5], [cx - 1, cy - 5]] };
      P.forEach(function (w, i) { w.x = spots.party[i][0]; w.y = spots.party[i][1]; w.facing = 4; });
      F.forEach(function (w, i) { w.x = spots.foe[i][0]; w.y = spots.foe[i][1]; w.facing = 0; });
      S.units = B.units.slice();
      // (and what a spell writes on the figure itself, not in its conds, which reset() empties without running their undo: the weapon in hand
      // -- Shillelagh, Magic Weapon -- its speed -- Longstrider's +10 stacked a scene at a time -- its AC, size and look. 10-01b, Griz: "in
      // the spell gallery last time I checked the ethereal state of one spell was carrying over multiple scenes")
      S.home = S.units.map(function (w) { return { w: w, x: w.x, y: w.y, facing: w.facing, hp: w.maxhp, slots: (w.slots || []).slice(), known: (w.known || []).slice(), weapon: w.weapon, attacks: w.attacks, speed: w.speed, baseAC: w.baseAC, size: w.size, drawScale: w.drawScale, sheet: w.sheet }; });
      B.req = null;
      B.co = loop();
    };
    function reset() {
      B.units = S.units.slice();
      S.home.forEach(function (h) {
        var w = h.w;
        if (w.conc && D.magic.endConc) { try { D.magic.endConc(B, w, 'the gallery'); } catch (e) { w.conc = null; } }
        if (w.beast && D.features && D.features.unshape) { try { D.features.unshape(B, w, 0, true); } catch (e2) { delete w.beast; } }
        w.x = h.x; w.y = h.y; w.facing = h.facing; w.maxhp = h.hp; w.hp = h.hp; w.temp = 0; w.conds = {}; w.dead = false; w.ko = false;
        w.images = 0; w._imgs = 0; w.anim = 'idle'; w.animT = B.t; w.torch = null; w.fled = false; w.left = false; w.reaction = 1;
        w.slots = h.slots.slice(); w.known = h.known.slice();
        w.ethereal = false; w.weapon = h.weapon; w.attacks = h.attacks; w.speed = h.speed; w.baseAC = h.baseAC; w.size = h.size; w.drawScale = h.drawScale; w.sheet = h.sheet; // (out of the Ethereal, Banishment, the Maze or the sphere; the rest as it first stood)
        delete w.corrodedAC; delete w.scaleEase; delete w.proneLook; delete w.proneT; delete w.helpedRound;
      });
      ['grounds', 'auras', 'wards', 'spirits', 'darks', 'webs', 'zones', 'beads', 'walls', 'shells'].forEach(function (k) { if (B[k]) B[k] = []; }); B.wallMap = null; B.overgrown = null;
      B.lights = (B.lights || []).filter(function (l) { return l.kind === 'map'; });
      B.lightMap = null;
      D.grid.setup(D.grid.map, B.units);
    }
    // the card: the spell's name, what the 8-bit game says of it (where it says anything), the rules line the ring shows, the keys.
    // B.card does not wrap a line, so the description and the rules line are wrapped here, at a width that leaves the card inside the screen
    function header(id, sp, e, u, st) {
      var wrapAt = B.one ? B.one.wrapAt : 440, rules = ''; // (the one gallery's column is narrower: js/onegallery.js)
      try { rules = e ? D.magic.summary(e, u) : ''; } catch (x) { rules = ''; }
      var lines = ['{y}' + (S.i + 1) + ' / ' + S.ids.length + '   ' + sp.name.toUpperCase() + '{/}' + (sp.level ? '  (level ' + sp.level + ')' : '  (cantrip)')];
      if (B.one) return headerOne(D.wrap('{y}' + (S.i + 1) + '/' + S.ids.length + '  ' + sp.name.toUpperCase() + '{/}', wrapAt).concat(['{g}' + (sp.level ? 'level ' + sp.level : 'cantrip') + '{/}']), sp, e, u, st, rules, wrapAt);
      // the creature types they name show as their glyphs (Griz, 09-29), and "(inspect)" once after both when any is named
      var desc = D.typeText(sp.desc || '', true); rules = D.typeText(rules, true);
      if (/\{:/.test(desc + rules)) { if (rules) rules += ' (inspect)'; else desc += ' {g}(inspect){/}'; }
      if (desc) lines = lines.concat(D.wrap(desc, wrapAt));
      if (rules) lines = lines.concat(D.wrap(rules, wrapAt).map(function (l) { return '{g}' + l + '{/}'; }));
      if (st && st.tip) lines = lines.concat(D.wrap('TIP: ' + st.tip, wrapAt).map(function (l) { return '{c}' + l + '{/}'; })); // (what a new player takes from it: how to aim it)
      lines.push('{g}left/right the next · up/down ten · E again{/}');
      B.clearCards(); S.card = null;
      B.card(lines, 1e9, 'gallery'); S.card = B.cards[B.cards.length - 1];
    }
    // the one gallery's card (?gallery, js/onegallery.js, 10-08 -- Griz: "the raise level of character (shows expanding spell radius, etc) that might should go in
    // the spell effect gallery"): what the 8-bit says, the rules line at the slot it is cast at, the TIP, and BY SLOT -- the rules line at every slot from the
    // spell's own to the 9th, a run of the same said once -- or, for a cantrip, BY THE CASTER'S LEVEL (1, 5, 11, 17: its dice grow with the caster). Up/down
    // steps it (S.up, S.cl); the column draws it, so no key line here
    function headerOne(lines, sp, e, u, st, rules, wrapAt) {
      var desc = D.typeText(sp.desc || '', true); rules = D.typeText(rules, true);
      if (desc) lines = lines.concat(D.wrap(desc, wrapAt));
      if (e && e.ok) lines.push('', sp.level ? '{c}CAST AT ' + nth(S.slotAt || sp.level) + ' LEVEL{/}' : '{c}THE CASTER AT ' + nth(u.lvl) + ' LEVEL{/}');
      if (rules) lines = lines.concat(D.wrap(rules, wrapAt).map(function (l) { return '{g}' + l + '{/}'; }));
      if (st && st.tip) { lines.push(''); lines = lines.concat(D.wrap('TIP: ' + st.tip, wrapAt).map(function (l) { return '{c}' + l + '{/}'; })); }
      var lad = e && e.ok ? ladder(sp, e, u, wrapAt) : [];
      if (lad.length) { lines.push('', sp.level ? '{c}BY SLOT{/}' : "{c}BY THE CASTER'S LEVEL{/}"); lines = lines.concat(lad); }
      B.clearCards(); S.card = null;
      B.card(lines, 1e9, 'gallery'); S.card = B.cards[B.cards.length - 1];
    }
    function nth(n) { return n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); }
    var TIERS = [1, 5, 11, 17];
    function ladder(sp, e, u, wrapAt) {
      var steps = [], lv0 = u.lvl;
      try {
        if (sp.level) { for (var s = sp.level; s <= 9; s++) if ((e.levels || []).indexOf(s) >= 0) steps.push({ k: s, now: s === (S.slotAt || sp.level), say: D.magic.summary(Object.assign({}, e, { slot: s }), u) }); }
        else { var tNow = TIERS.filter(function (t) { return t <= lv0; }).pop() || 1; TIERS.forEach(function (t) { u.lvl = t; steps.push({ k: t, now: t === tNow, say: D.magic.summary(e, u) }); }); }
      } catch (x) { steps = []; } finally { u.lvl = lv0; }
      var runs = [];
      steps.forEach(function (st2) { var last = runs[runs.length - 1]; if (last && last.say === st2.say) { last.b = st2.k; last.now = last.now || st2.now; } else runs.push({ a: st2.k, b: st2.k, say: st2.say, now: st2.now }); });
      if (runs.length < 2) return []; // (the same at every slot: nothing to step through)
      // only what changes from slot to slot: a part of the rules line (split at its dots) that every run says alike is the rules line's, above
      var parts = runs.map(function (r) { return String(r.say).split(' · '); });
      var same = parts[0].filter(function (p) { return parts.every(function (ps) { return ps.indexOf(p) >= 0; }); });
      runs.forEach(function (r, k) { var left = parts[k].filter(function (p) { return same.indexOf(p) < 0; }); r.say = left.length ? left.join(' · ') : r.say; });
      var out = [];
      runs.forEach(function (r) {
        var tag = (r.a === r.b ? nth(r.a) : nth(r.a) + '-' + nth(r.b)) + ': ' + D.typeText(r.say, true);
        D.wrap(tag, wrapAt - 10).forEach(function (x, k) { out.push((k ? '    ' : r.now ? '{c}> ' : '  ') + (r.now ? '{c}' + x + '{/}' : x)); });
      });
      return out;
    }
    S.restart = function () { return loop(); }; // (the one gallery starts the loop over at S.i: js/onegallery.js)
    // the dice pinned for the cast in the one gallery (the lane's §3.4; RULED 10-06, CLAUDE.md's show rule: a thing to be seen, the dice pinned): an attack's
    // d20 a 19 (a hit, not a crit), a foe's save a 2 -- the spell lands as it is meant to. F lets them fall (S.real). A friend's save, and everything outside the
    // cast (a stage's own blow before or after it), rolls as ever
    function* pinned(gen) {
      if (!B.one || S.real) return yield* gen;
      return yield* pinWith(B, gen, function (r) { return !r.save ? 19 : r.who && r.who.side === 'foe' ? 2 : null; });
    }
    // B.card keeps three cards and lets the oldest go: a cast that says three things (Eldritch Blast, Moonbeam, Scorching Ray,
    // the mass heals, Meteor Swarm) would push the spell's own card off the screen mid-animation. This one stays, first, and the cast's
    // own cards take the other two places.
    var card0 = B.card;
    B.card = function () {
      var r = card0.apply(this, arguments), g = S.card;
      if (g && this.cards.indexOf(g) < 0) { this.cards.unshift(g); while (this.cards.length > 3) this.cards.splice(1, 1); }
      return r;
    };
    function cx0() { return Math.floor(D.grid.map.w / 2); }
    function cy0() { return Math.floor(D.grid.map.h / 2) + 3; }
    // a stage (D16.SPELLSTAGE[id], deep16/data/stages/<class>.js): a spell shown the way it is meant to be used.
    //   foes:  [{ word: 'fighter:3' | kind: 'wolf', at: [dx, dy], hp, abil: { wis: 8 }, conds: { prone: true }, normie: false }] -- dx east, dy NORTH of the
    //          party's centre square; replaces the three fighters for this spell. A `fighter:N` word is made a normie (every score 8, 100 hp) unless it
    //          says `normie: false`; a bestiary `kind` keeps its own sheet unless `hp` / `abil` say otherwise. Left off, the three normie fighters stand
    //   mate:  { hp: 'full' | n, at: [dx, dy], conds: {} } -- the friend (hurt to a third by default, for a heal; `hp: 'full'` for a ward)
    //   target(c, e) -> a unit, { x, y } or { units: [...] }: the aim; pre(c, t, e) / after(c, t, e): generators run before and after the cast
    //   slot: the slot to cast at; tip: a line or two on the card -- how to use the spell
    // c = { B, S, D, id, u (the caster), mate, pals, foes, cx, cy }; reset() sweeps everything between spells
    function* applyStage(c, st) {
      if (st.foes) {
        var P = S.units.filter(function (w) { return w.side === 'party'; }), fs = st.foes.map(function (f, i) {
          var w = f.kind ? B.makeFoe({ id: 'gs' + i + '-' + f.kind, kind: f.kind }) : D.npc.build(f.word, null, 'foe', { id: 'gs' + i + '-' + String(f.word).split(':')[0] });
          if (!w) throw new Error('stage ' + c.id + ': no foe for ' + (f.kind || f.word));
          if (!f.kind && f.normie !== false && !/[?&]raw/.test(q)) normie(w);
          if (f.abil) Object.keys(f.abil).forEach(function (k) { w.abil[k] = f.abil[k]; if (w.saves && !f.keepSaves) w.saves[k] = D.mod(f.abil[k]); });
          if (f.hp) { w.maxhp = w.hp = f.hp; }
          var at = f.at || [i, 4];
          w.x = c.cx + at[0]; w.y = c.cy - at[1]; w.facing = 0; w.anim = 'idle'; w.animT = B.t; w.flash = 0; w.reaction = 1; w.conds = Object.assign({}, f.conds || {}); w.dead = false; w.ko = false;
          return w;
        });
        B.units = P.concat(fs); c.foes = fs; D.grid.setup(D.grid.map, B.units);
      }
      if (st.mate) {
        var m = c.mate, ms = st.mate;
        if (ms.at) { m.x = c.cx + ms.at[0]; m.y = c.cy - ms.at[1]; }
        if (ms.hp === 'full') m.hp = m.maxhp; else if (typeof ms.hp === 'number') m.hp = ms.hp;
        if (ms.conds) Object.assign(m.conds, ms.conds);
        D.grid.setup(D.grid.map, B.units);
      }
    }
    function* loop() {
      for (var round = 0; ; round++) {
        if (!keep || !round) reset(); // (&keep: only the first time, to set the stage; after it what the last cast did stays)
        var id = S.ids[S.i], sp = D.magic.data(id);
        var P = S.units.filter(function (w) { return w.side === 'party'; }), byCls = {}; P.forEach(function (w) { byCls[w.cls] = w; });
        var u = byCls[casterOf(id)] || P[0], mate = P[3], pals = P.filter(function (w) { return w !== u && w !== mate; });
        u.known = [id]; u.slots = [4, 3, 3, 3, 2, 1, 1, 1, 1]; u.slotsMax = u.slots.slice();
        if (B.one) u.lvl = sp.level ? 9 : (S.cl || 9); // (the one gallery: a cantrip at the caster's level up/down steps -- 1, 5, 11, 17 -- else the gallery's 9th)
        if (!keep || !round) mate.hp = Math.floor(mate.maxhp / 3); // (a heal wants someone hurt)
        B.round = 1; D.rules.startTurn(u);
        var foes = S.units.filter(function (w) { return w.side === 'foe'; });
        var st = (D.SPELLSTAGE || {})[id] || null, c = { B: B, S: S, D: D, id: id, u: u, mate: mate, pals: pals, foes: foes, cx: cx0(), cy: cy0() };
        if (st) { yield* applyStage(c, st); foes = c.foes; }
        var e = D.magic.list(B, u).filter(function (x) { return x.id === id; })[0];
        // (the one gallery: the slot up/down asks for, from the stage's own or the lowest -- S.up steps above it, held to the slots the caster has)
        var base = st && st.slot ? st.slot : e && e.slot;
        S.slotAt = null;
        if (B.one && e && sp.level) {
          var lv = (e.levels || []).filter(function (s2) { return s2 >= base; });
          if (S.wantSlot) { var wi = lv.indexOf(S.wantSlot); if (wi >= 0) S.up = wi; S.wantSlot = null; } // (a click on a BY SLOT line: js/onegallery.js)
          S.up = Math.max(0, Math.min(S.up || 0, lv.length - 1)); S.slotAt = lv[S.up] || base;
        }
        header(id, sp, e, u, st);
        if (!e || !e.ok) { B.card(['{r}' + sp.name + ': not castable here (' + (e ? e.why : 'no entry') + '){/}'], 1e9, 'gallery-why'); }
        else {
          var ev = (D.magic.EFFECT[id] && D.magic.EFFECT[id].ai) || D.tactics.EVAL[id] || D.tactics.EVAL['shape:' + e.g.shape], t = null;
          var pick = null; try { pick = ev ? ev(B, u, e, e.slot, D.tactics.foesOf(B, u), D.tactics.alliesOf(B, u)) : null; } catch (x) { pick = null; }
          t = pick && pick.t;
          // &keep, the same spell again: at the same creature as the last cast (a second Enlarge on the one already enlarged), whatever the weighing says now
          if (keep && S.last && S.last.id === id && S.last.t && S.last.t.conds && S.last.t.hp > 0) t = S.last.t;
          if (!t) t = e.g.shape === 'self' ? u : /touch|allies/.test(e.g.shape) || e.g.side === 'ally' ? (e.g.shape === 'allies' ? { units: [u].concat(pals, [mate]) } : (D.grid.dist(u, mate) <= 5 ? mate : u))
            : /sphere|cube|cone|line|wave|teleport/.test(e.g.shape) ? { x: foes[0].x, y: foes[0].y } : /rays|darts/.test(e.g.shape) ? { units: [foes[0], foes[1], foes[0]].slice(0, e.g.n || 3) } : foes[0];
          if (st && st.target) t = st.target(c, e) || t; // (the stage's own aim: the creature, the square, the spell's whole point)
          S.last = { id: id, t: t };
          var f0 = t.units ? t.units[0] : t;
          if (f0 && f0.x != null) { var mx = Math.round((u.x + f0.x) / 2), my = Math.round((u.y + f0.y) / 2); D.iso.lookAt(mx, my, D.grid.map.gz(mx, my)); }
          yield 20;
          if (st && st.pre) yield* st.pre(c, t, e); // (what the scene needs first: a foe struck, a wall raised, a friend's blessing)
          yield* pinned(B.exec(u, { do: 'cast', id: id, slot: S.slotAt || (st && st.slot ? st.slot : e.slot), target: t }));
          if (st && st.after) { yield 30; yield* st.after(c, t, e); } // (and what follows: the blow that lands on the sleeper)
        }
        yield 50;
        var v = S.auto ? 1 : yield { gallery: true };
        S.i = ((S.i + (v == null ? 1 : v)) % S.ids.length + S.ids.length) % S.ids.length;
      }
    }
    return B;
  };

  // ==================================================================== the feature gallery (?fxgallery&features)
  // The feature walk (09-30; Griz, on whether the new spell-like effects go into the spell gallery: "4 separate"): the class features
  // get a gallery of their own beside the spells', the same stage and the same keys. Every feature in the register (data/features.js,
  // D16.FEATURES), one at a time, by class and then level: the class NPC built at the feature's level on the party side, a hurt friend
  // beside it, a foe (or the dead, for a turning) across the floor, and the feature fired through the battle's own exec -- what the ring
  // fires (B.commands says whether the button is there and ok; a button that is not shows why, in red). A prompt the feature asks is
  // answered with its first option. A feature that is always on, or the class AI's alone, is its card; and where a short
  // demonstration is cheap (a blow for a Divine Smite, a fireball at a monk for Evasion, a blow at a rogue for Uncanny Dodge) it is
  // shown. The card is the feature's name, its class and level, and its words. &feature=<id> starts at one; &only=a,b,c keeps to
  // those; &auto goes on by itself. The register absent (index.html not yet loading data/features.js): a card that says so.
  var CLASS_ORDER = ['barbarian', 'bard', 'cleric', 'druid', 'fighter', 'monk', 'paladin', 'ranger', 'rogue', 'sorcerer', 'warlock', 'wizard'];
  var KIND_TAG = { button: 'a ring button', passive: 'always on', ai: 'the class AI uses it (no button)' };
  // the stage a feature asks of the floor (all optional). foe: rows north of the hero (default 1, beside; 0 none); skel: skeletons where
  // the foes would stand (a turning wants the dead); mate: 'hurt' (default), 'flank' (beside the foe), 'whole', or null (none);
  // lvl: the hero built at this level for the demonstration; wiz: a wizard across the floor, to cast at the hero; hurt: the hero hurt
  // to half; foeHurt: the foe already hurt
  var STAGE = {
    sneakattack: { mate: 'flank' },
    colossusslayer: { foe: 3, foeHurt: 1 }, hordebreaker: { foe: 3, mate: null }, giantkiller: { nfoe: 1, mate: null },fightingstyle_archery: { foe: 3 }, extraattack_ranger: { foe: 3 },
    turnundead: { skel: 2 }, turntheunholy: { skel: 2 }, destroyundead: { skel: 2 },
    deflectmissiles: { foe: 4, mate: null }, uncannydodge: { mate: null }, firstblood: { mate: null }, answerback: { mate: null }, rimedoubles: { mate: null },
    hardground: { mate: null }, upoffthefloor: { mate: null }, threshing: { mate: null }, // (the Threshing Floor, ours, 10-30)
    followthrough: { mate: null, nfoe: 2 }, // (the feat Follow-Through, ours, 10-30)
    fortunesdue: { mate: null, nfoe: 1 }, // (the feat Fortune's Due, ours, 10-30)
    holdthethread: { mate: null, nfoe: 1 }, untempled: { mate: null, nfoe: 1 }, suddendark: { mate: null, nfoe: 1 }, standin: { mate: 'flank', nfoe: 1 }, // (the first batch's feats, ours, 10-30)
    greenagain: { nfoe: 1 }, whatfallsfeeds: { mate: 'flank', nfoe: 1 }, auraofdeeproots: { nfoe: 1 }, // (the Oath of the Green Return, ours, 10-30)
    markthedebt: { nfoe: 1 }, callitin: { foe: 5, nfoe: 2 }, auraofarrears: { foe: 2, nfoe: 1 }, // (the Oath of the Ledger, ours, 2027-01-01)
    keepback: { foe: 4, nfoe: 1, mate: null }, setagainst: { foe: 6, nfoe: 1, mate: null }, // (the feat Long Guard, ours, 10-30: the foe 20 ft and 30 ft off)
    heldbreath: { foe: 3, mate: null }, // (the feat Held Breath, ours, 10-30: a shot from where it stands)
    wearthebeast: { mate: null }, thickpelt: { mate: null }, twoparts: { mate: null }, // (the Circle of the Pelt, ours, 10-30)
    soldiering_wheel: { mate: null, nfoe: 1 }, soldiering_wall: { mate: null, nfoe: 2 }, soldiering_pike: { mate: null, foe: 2, nfoe: 1 }, soldiering_pikewall: { mate: null, nfoe: 1 }, // (the feat Soldiering, ours, 11-20: the demo builds its own mates; the pike wall 11-21)
    setplays: { mate: null }, callthemark: { mate: 'flank' }, holdground: { mate: null }, moreplays: { mate: null }, // (the Drillyard, ours, 10-30)
    takethelegs: { mate: null }, spook: { mate: null }, strikeback: { mate: null }, // (the Ledger's three, 11-25)
    stabdebut: { mate: null }, openingnight: { mate: null }, // (Cutthroat, ours: a foe that hasn't had its turn)
    wicklore: { mate: null }, hoodedlamp: { mate: null }, pinthelight: { foe: 3, mate: null }, byherownlight: { mate: null }, // (the Lampwright, ours, 11-03: no friend beside the foe)
    evasion_monk: { foe: 0, mate: null, wiz: 1 }, evasion_rogue: { foe: 0, mate: null, wiz: 1 },
    sculptspells: { foe: 3, mate: 'flank', lvl: 5 }, potentcantrip: { foe: 3, mate: null }, elementalaffinity: { foe: 2 }, rimestep: { foe: 3 },
    wronganswer: { foe: 2, mate: null }, telltheothers: { foe: 2, mate: 'flank' }, // (the Open Question, ours, 2027-01-02)
    layacourse: { foe: 3, mate: 'whole' }, toppleit: { foe: 1, mate: 'whole' }, // (the Drystone, ours, 2027-01-02)
    quickenedspell: { foe: 3 }, twinnedspell: { foe: 3 }, carefulspell: { foe: 2, mate: 'flank' }, heightenedspell: { foe: 2 }, subtlespell: { foe: 2 }, empoweredspell: { foe: 2 },
    secondwind: { hurt: 1 }, wholenessofbody: { hurt: 1 }, blessedhealer: { hurt: 1 },
    hide: { foe: 3, nfoe: 1, mate: 'between' }, supremesneak: { foe: 3, nfoe: 1, mate: 'between' }, cunningaction: { foe: 3, nfoe: 1, mate: 'between' },
    steelwill: { foe: 0, mate: null, wiz: 1 }, mindlessrage: { foe: 0, mate: null, wiz: 1 },
    auraofprotection: { foe: 0, mate: 'whole', wiz: 1 }, auraofdevotion: { foe: 0, mate: 'whole', wiz: 1 }, wakeful: { foe: 0, mate: 'whole', wiz: 1 },
    darkonesblessing: { foe: 3, foeHurt: 1 }, agonizingblast: { foe: 3 }, repellingblast: { foe: 3 },
    gonefromsight: { mate: null, nfoe: 1 }, heshowsneverspeaks: { foe: 0, mate: null, wiz: 1 }, thepastime: { foe: 3, nfoe: 1, mate: null }, // (the Pact of the Fae King, ours, 11-25)
    // (10-08, the one gallery: the passives that were a card only and can be shown -- a crit, a save rerolled, an AC a blow just misses)
    brutalcritical: { mate: null }, improvedcritical: { mate: null },
    dangersense: { foe: 0, mate: null, wiz: 1 }, indomitable: { foe: 0, mate: null, wiz: 1 },
    unarmoreddefense_barbarian: { mate: null }, unarmoreddefense_monk: { mate: null }, fightingstyle_defense: { mate: null }
  };
  // what the hero is built from beyond its class and level (js/classes.js NPC.spec); the register's subclass is added
  var SPEC = {
    pitfists: { equip: { weapon: 'unarmed' }, alt: null },
    carefulspell: { metamagic: ['careful', 'heightened'] }, heightenedspell: { metamagic: ['careful', 'heightened'] }, subtlespell: { metamagic: ['subtle', 'empowered'] }, empoweredspell: { metamagic: ['subtle', 'empowered'] }, // (the SRD's, 10-31)
    // (the ranger's kit weapon, js/classes.js, is 'longbow', which content/items.json does not have -- a ranger built as it stands swings Fists; the gallery gives it the shortbow)
    fightingstyle_archery: { equip: { weapon: 'shortbow' } }, colossusslayer: { equip: { weapon: 'shortbow' } }, extraattack_ranger: { equip: { weapon: 'shortbow' } },
    giantkiller: { prey: 'giantkiller', equip: { weapon: 'shortsword' } }, hordebreaker: { prey: 'hordebreaker', equip: { weapon: 'shortbow' } }, // (the Hunter's Prey, 11-20)
    escapethehorde: { hunterDefense: 'horde', equip: { weapon: 'shortbow' } }, multiattackdefense: { hunterDefense: 'multiattack', equip: { weapon: 'shortbow' } }, steelwill: { hunterDefense: 'steelwill', equip: { weapon: 'shortbow' } },
    followthrough: { picks: { 4: { asi: { feat: 'followthrough' } } } }, // (the feat taken at 4, 10-30)
    fortunesdue: { picks: { 4: { asi: { feat: 'fortunesdue' } } } }, // (Fortune's Due at 4, 10-30)
    holdthethread: { picks: { 4: { asi: { feat: 'holdthethread' } } } }, untempled: { picks: { 4: { asi: { feat: 'untempled' } } } }, suddendark: { picks: { 4: { asi: { feat: 'suddendark' } } } }, standin: { picks: { 4: { asi: { feat: 'standin' } } } }, // (the first batch's, at 4)
    keepback: { picks: { 4: { asi: { feat: 'longguard' } } }, equip: { weapon: 'glaive' } }, setagainst: { picks: { 4: { asi: { feat: 'longguard' } } }, equip: { weapon: 'glaive' } }, // (Long Guard at 4, a glaive in hand)
    heldbreath: { picks: { 4: { asi: { feat: 'heldbreath' } } }, equip: { weapon: 'shortbow' } }, // (the feat at 4, a bow in hand)
    soldiering_wheel: { picks: { 4: { asi: { feat: 'soldiering' } } } }, soldiering_wall: { picks: { 4: { asi: { feat: 'soldiering' } } } }, soldiering_pike: { picks: { 4: { asi: { feat: 'soldiering' } } }, equip: { weapon: 'pike' } }, soldiering_pikewall: { picks: { 4: { asi: { feat: 'soldiering' } } }, equip: { weapon: 'pike', shield: null } }, // (Soldiering at 4)
    callthemark: { plays: ['callmark', 'bind', 'breakstride'] }, holdground: { plays: ['holdground', 'bind', 'breakstride'] }, // (the Drillyard's plays to show, 10-30)
    takethelegs: { plays: ['takelegs', 'spook', 'strikeback'] }, spook: { plays: ['takelegs', 'spook', 'strikeback'] }, strikeback: { plays: ['takelegs', 'spook', 'strikeback'] }, // (the Ledger's three, 11-25)
    pactoftheblade: { pact: 'blade' }, mirrorseye: { patron: 'mirror' }, fiendishvigor: { invocations: ['agonizing', 'fiendishvigor'] },
    heshowsneverspeaks: { maxLvl: 14 }, thepastime: { maxLvl: 14 }, // (the Fae King's 10th and 14th: a warlock stood past the class's 9, as a named one is -- 11-25)
    // (the SRD's invocations of 11-20: the Armor wants no armour worn, the Blade its pact weapon at 5)
    armorofshadows: { invocations: ['agonizing', 'armorofshadows'], equip: { armor: null } }, eldritchspear: { invocations: ['agonizing', 'eldritchspear'] }, thirstingblade: { pact: 'blade', invocations: ['agonizing', 'thirstingblade'] }
  };

  D.fxFeatures = function (q) {
    var get = function (k) { var m = new RegExp('[?&]' + k + '=([^&]*)').exec(q); return m ? decodeURIComponent(m[1]) : null; };
    var only = get('only'), auto = /[?&]auto\b/.test(q), FEAT = D.FEATURES || null;
    var ids = FEAT ? Object.keys(FEAT).sort(function (a, b) {
      var A = FEAT[a], Bq = FEAT[b];
      return (CLASS_ORDER.indexOf(A.cls) - CLASS_ORDER.indexOf(Bq.cls)) || (A.lvl - Bq.lvl) || ((A.sub || '') < (Bq.sub || '') ? -1 : (A.sub || '') > (Bq.sub || '') ? 1 : 0) || (A.name < Bq.name ? -1 : A.name > Bq.name ? 1 : 0) || (a < b ? -1 : 1);
    }) : [];
    if (only) ids = only.split(',').filter(function (id) { return ids.indexOf(id) >= 0; });
    var start = Math.max(0, ids.indexOf(get('feature') || ''));
    var B = new D.Battle({ gallery: true, npc: { party: ['fighter:9'], foes: ['fighter:9'] },
      fightDef: D.classFight(9, { what: 'the feature gallery', intro: 'Every class feature on the grid, one after another.' }) });
    var S = B.gallery = { features: true, i: start, ids: ids, auto: auto, report: {}, card: null };
    S.restart = function () { return loop(); }; // (the one gallery starts the loop over at S.i: js/onegallery.js)
    var enter0 = B.enter, cx = 0, cy = 0;
    B.enter = function () {
      enter0.apply(this, arguments);
      cx = Math.floor(D.grid.map.w / 2); cy = Math.floor(D.grid.map.h / 2) + 3;
      B.req = null;
      B.co = loop();
    };

    // ---- the stage
    function place(w, x, y, facing) { w.x = x; w.y = y; w.facing = facing; w.anim = 'idle'; w.animT = B.t; w.flash = 0; w.reaction = 1; w.conds = w.conds || {}; w.dead = false; w.ko = false; return w; }
    function make(word, side, id, x, y, facing) {
      var w = word === 'skeleton' ? B.makeFoe({ id: id, kind: 'skeleton', at: [x, y] }) : D.npc.build(word, null, side, { id: id });
      if (!w) throw new Error('no unit for ' + word);
      return place(w, x, y, facing);
    }
    // the hero's spec at a level (the one gallery's UP/DOWN steps S.add levels above the feature's own, to its class's last: js/classes.js NPC.maxLvl)
    function specAt(id, f, add) {
      var st = STAGE[id] || {}, base = st.lvl || f.lvl, spec = { cls: f.cls, lvl: Math.min(Math.max(base, D.npc.maxLvl ? D.npc.maxLvl(f.cls) : 9), base + (add || 0)), race: 'human' };
      if (f.sub && f.sub !== 'The Mirror') spec.subclass = f.sub;
      if (f.cls === 'warlock') spec.pact = 'tome';
      return Object.assign(spec, SPEC[id] || {});
    }
    function stage(id, f) {
      var st = STAGE[id] || {}, spec = specAt(id, f, B.one ? S.add : 0);
      S.lvAt = spec.lvl;
      var rows = st.foe == null ? 1 : st.foe, hero = place(D.npc.build(spec, spec.lvl, 'party', { id: 'g-hero' }), cx, cy, 4);
      var units = [], foes = [], skel = [], mate = null, wiz = null;
      if (st.mate !== null) {
        mate = st.mate === 'between' ? make('fighter:5', 'party', 'g-mate', cx, cy - 1, 4) // (a body in the way: cover, for a rogue who would hide)
          : make('fighter:5', 'party', 'g-mate', cx - 1, st.mate === 'flank' ? cy - Math.max(1, rows) : cy, 4);
        if (st.mate !== 'whole') mate.hp = Math.max(1, Math.floor(mate.maxhp / 3)); // (a heal wants someone hurt)
        units.push(mate);
      }
      units.push(hero);
      if (st.skel) { for (var s = 0; s < st.skel; s++) { var sk = make('skeleton', 'foe', 'g-sk' + s, cx + s, cy - 3, 0); skel.push(sk); units.push(sk); } }
      else if (rows > 0) {
        // (the foes are soft, AC 10: a demonstration should land its blow, not miss it four times running)
        for (var k = 0; k < (st.nfoe || 2); k++) { var fo = make('fighter:9', 'foe', 'g-foe' + k, cx + k, cy - rows, 0); fo.baseAC = 10; if (!/[?&]raw/.test(q)) normie(fo); if (st.foeHurt) fo.hp = fo.maxhp - 6; foes.push(fo); units.push(fo); }
      }
      if (st.wiz) { wiz = make('wizard:9', 'foe', 'g-wiz', cx, cy - 5, 0); units.push(wiz); }
      if (st.hurt) hero.hp = Math.max(1, Math.floor(hero.maxhp / 2));
      B.units = units; D.grid.setup(D.grid.map, B.units);
      ['grounds', 'auras', 'wards', 'spirits', 'darks', 'webs', 'zones', 'beads', 'walls', 'shells'].forEach(function (k2) { if (B[k2]) B[k2] = []; }); B.wallMap = null; B.overgrown = null; B.answered = null; B.learnt = null; B.rings = []; B.laid = null;
      B.lights = (B.lights || []).filter(function (l) { return l.kind === 'map'; }); B.lightMap = null;
      // (a bow needs its arrows in the pack; the pack is the fixture's)
      if (hero.weapon && hero.weapon.ammo && !B.inv.some(function (x) { return x.id === hero.weapon.ammo; })) B.inv.push({ id: hero.weapon.ammo, n: 99 });
      B.round = 1; B.active = hero; D.rules.startTurn(hero);
      var tg = foes[0] || skel[0] || wiz || mate, mx = Math.round((hero.x + tg.x) / 2), my = Math.round((hero.y + tg.y) / 2);
      D.iso.lookAt(mx, my, D.grid.map.gz(mx, my));
      return { id: id, f: f, st: st, hero: hero, mate: mate, foes: foes, skel: skel, wiz: wiz };
    }

    // ---- the card: the feature's name, its class and level, its words (B.card does not wrap a line: wrapped here, as the spell mode's)
    function header(id, f) {
      var desc = D.typeText(f.words, true), lines = ['{y}' + (S.i + 1) + ' / ' + S.ids.length + '   ' + f.name.toUpperCase() + '{/}  (' + D.clsLabel(f.cls) + ' ' + f.lvl + (f.sub ? ', ' + f.sub : '') + ')'];
      if (B.one) lines = D.wrap('{y}' + (S.i + 1) + '/' + S.ids.length + '  ' + f.name.toUpperCase() + '{/}', B.one.wrapAt).concat(D.wrap('{g}' + D.clsLabel(f.cls) + ' ' + f.lvl + (f.sub ? ', ' + f.sub : '') + '{/}', B.one.wrapAt));
      if (/\{:/.test(desc)) desc += ' {g}(inspect){/}';
      lines = lines.concat(D.wrap(desc, B.one ? B.one.wrapAt : 440)); // (the one gallery's column is narrower: js/onegallery.js)
      lines.push('{g}' + KIND_TAG[f.kind] + (/\bours\b|our own/i.test(f.src || '') ? ' · ours' : '') + '{/}');
      if (!B.one) lines.push('{g}left/right the next · up/down ten · E again{/}');
      else { // (the one gallery: the hero's level, and BY LEVEL -- the ring's line for its button at each level from the feature's own, what changes said once)
        lines.push('', '{c}THE ' + D.clsLabel(f.cls).toUpperCase() + ' AT ' + ordinal(S.lvAt || f.lvl) + ' LEVEL{/}');
        var lad = featLadder(id, f);
        if (lad.length) { lines.push('', '{c}BY LEVEL{/}'); lines = lines.concat(lad); }
      }
      B.clearCards(); S.card = null;
      B.card(lines, 1e9, 'gallery'); S.card = B.cards[B.cards.length - 1];
    }
    S.ladders = {};
    function featLadder(id, f) {
      if (S.ladders[id]) return S.ladders[id].map(function (r) { return r; }).reduce(function (out, r) { return out.concat(ladLines(r)); }, []);
      var cmd = f.kind === 'button' && f.cmd ? f.cmd.split(/\s+/)[0] : null, runs = [];
      if (cmd) {
        var base = specAt(id, f, 0).lvl, top = D.npc.maxLvl ? D.npc.maxLvl(f.cls) : 9;
        for (var L = base; L <= top; L++) {
          var say = '';
          try { var w = D.npc.build(specAt(id, f, L - base), L, 'party', { id: 'g-lad' }); D.rules.startTurn(w); var e = B.commands(w).filter(function (x) { return x.id === cmd; })[0]; say = e ? String(e.note || '') : ''; } catch (x) { say = ''; }
          if (!say) continue;
          var last = runs[runs.length - 1]; if (last && last.say === say) last.b = L; else runs.push({ a: L, b: L, say: say });
        }
      }
      if (runs.length < 2) runs = [];
      var parts = runs.map(function (r) { return r.say.split(/ · |; |, /); });
      var same = parts.length ? parts[0].filter(function (p) { return parts.every(function (ps) { return ps.indexOf(p) >= 0; }); }) : [];
      runs.forEach(function (r, k) { var left = parts[k].filter(function (p) { return same.indexOf(p) < 0; }); if (left.length) r.say = left.join(' · '); });
      S.ladders[id] = runs;
      return featLadder(id, f);
    }
    function ladLines(r) {
      var now = (S.lvAt || 0) >= r.a && (S.lvAt || 0) <= r.b, tag = (r.a === r.b ? ordinal(r.a) : ordinal(r.a) + '-' + ordinal(r.b)) + ': ' + D.typeText(r.say, true);
      return D.wrap(tag, B.one.wrapAt - 10).map(function (x, k) { return (k ? '    ' : now ? '{c}> ' : '  ') + (now ? '{c}' + x + '{/}' : x); });
    }
    var card0 = B.card;
    B.card = function () {
      var r = card0.apply(this, arguments), g = S.card;
      if (g && this.cards.indexOf(g) < 0) { this.cards.unshift(g); while (this.cards.length > 3) this.cards.splice(1, 1); }
      return r;
    };

    // ---- firing: a feature's generator run inside this one, any prompt it asks answered with its first option
    function* fire(gen) {
      var v;
      for (;;) {
        var r = gen.next(v); v = undefined;
        if (r.done) return r.value;
        var y = r.value;
        if (y && y.prompt) { v = y.prompt.opts[0].value; continue; }
        v = yield y;
      }
    }
    // a swing at t (the first on the turn as it stands when keep, a fresh turn else), again up to tries times till it lands
    // (arm: a play readied on the ring's PLAYS before each swing that has none readied -- the Drillyard's plays and Soldiering's WHEEL are chosen moves since 11-20, his "3 - agreed")
    function* swing(c, t, tries, keep, arm) {
      var u = c.hero; t = t || c.foes[0] || c.skel[0]; if (!t) return false;
      for (var i = 0; i < (tries || 3); i++) {
        if (i || !keep) D.rules.startTurn(u);
        B.active = u;
        if (arm && !(arm === 'play_wheel' ? u.turn.armWheel : u.turn.armPlay)) { yield* fire(B.exec(u, { do: arm })); yield 30; }
        var hp0 = t.hp + (t.temp || 0);
        yield* fire(B.exec(u, { do: 'attack', target: t }));
        if (t.dead || t.hp + (t.temp || 0) < hp0) return true;
        yield 14;
      }
      return false;
    }
    // a foe's walk of n squares straight at the hero, on its own turn, then the hero's turn back (Long Guard's demos, 10-30)
    function* foeWalk(c, t, n) {
      var u = c.hero, dx = Math.sign(u.x - t.x), dy = Math.sign(u.y - t.y), path = [];
      for (var i = 1; i <= n; i++) path.push([t.x + dx * i, t.y + dy * i]);
      D.rules.startTurn(t); B.active = t; yield* fire(B.moveAlong(t, path, { spend: true })); D.rules.startTurn(u); B.active = u;
    }
    function* twice(c) { // (Extra Attack: two swings on the one action)
      var u = c.hero, t = c.foes[0] || c.skel[0]; D.rules.startTurn(u); B.active = u;
      yield* fire(B.exec(u, { do: 'attack', target: t })); yield 14;
      yield* fire(B.exec(u, { do: 'attack', target: t }));
    }
    // a foe swings at the hero (its blow made sure to land unless o.atk says otherwise; the hero made whole between) until o.until says done
    function* foeStrike(c, tries, o) {
      var u = c.hero, foe = c.foes[0]; if (!foe) return;
      for (var i = 0; i < tries; i++) {
        D.rules.startTurn(foe); B.active = foe; u.hp = u.maxhp; u.reaction = 1;
        var wp = Object.assign({}, o.ranged ? foe.alt : foe.weapon, { atk: o.atk != null ? o.atk : 40 });
        yield* fire(B.attack(foe, u, wp));
        if (o.until(c)) break;
        yield 14;
      }
      B.active = u;
    }
    // the spell picks its target the way the spell mode does (the AI's weighing, else a plain one for its shape)
    function autoTarget(c, e) {
      var u = c.hero, foes = c.foes.concat(c.skel), ev = (D.magic.EFFECT[e.id] && D.magic.EFFECT[e.id].ai) || D.tactics.EVAL[e.id] || D.tactics.EVAL['shape:' + e.g.shape], pick = null;
      try { pick = ev ? ev(B, u, e, e.slot, D.tactics.foesOf(B, u), D.tactics.alliesOf(B, u)) : null; } catch (x) { pick = null; }
      if (pick && pick.t) return pick.t;
      return e.g.shape === 'self' ? u : /touch|allies/.test(e.g.shape) || e.g.side === 'ally' ? (e.g.shape === 'allies' ? { units: [u].concat(c.mate ? [c.mate] : []) } : (c.mate && D.grid.dist(u, c.mate) <= 5 ? c.mate : u))
        : /sphere|cube|cone|line|wave|teleport/.test(e.g.shape) ? { x: foes[0].x, y: foes[0].y } : /rays|darts/.test(e.g.shape) ? { units: [foes[0], foes[1] || foes[0], foes[0]].slice(0, e.g.n || 3) } : foes[0];
    }
    // Burning Hands cast till the first foe has saved against it once (the one gallery pins the first save made, FPIN; where the dice fall as they fall its save is made sure)
    function* wrongOnce(c) {
      var t = c.foes[0], own = t.saves; if (!B.one) t.saves = Object.assign({}, own, { dex: 30 });
      for (var i = 0; i < 6 && !D.traditions.wrong(c.hero, c.foes[0]); i++) { if (i) { D.rules.startTurn(c.hero); B.active = c.hero; } yield* castOne(c, 'burninghands', { x: c.foes[0].x, y: c.foes[0].y }); yield 20; }
      c.learnt = true; t.saves = own;
    }
    function* castOne(c, id, target) {
      var u = c.hero;
      if ((u.known || []).indexOf(id) < 0) u.known = (u.known || []).concat([id]);
      var e = D.magic.list(B, u).filter(function (x) { return x.id === id; })[0];
      if (!e || !e.ok) { B.card(['{r}' + id + ': not castable here (' + (e ? e.why : 'no entry') + '){/}'], 300); return; }
      yield* fire(B.exec(u, { do: 'cast', id: id, slot: e.slot, target: target || autoTarget(c, e) }));
    }

    // ---- a button: what must be so before the ring offers it (PRE), who it is aimed at (AIM), and what follows to show it working (THEN)
    var PRE = {
      toppleit: function* (c) { yield* castOne(c, 'protectionfromevilandgood', c.hero); yield 60; }, // (a ring to topple: the Drystone, 2027-01-02)
      surge: function* (c) { yield* swing(c, null, 1, true); c.hero.turn.action = 0; c.hero.turn.attacksLeft = 0; }, // (Action Surge is after the action)
      flurry: function* (c) { yield* swing(c, null, 1, true); },                                                    // (after the Attack action)
      unshape: function* (c) { yield* D.features.wildShape(B, c.hero, 'wolf'); },                                   // (a shape to come out of)
      greenagain: function* (c) { var m = c.mate; if (m) { m.hp = 0; m.ko = true; m.conds.prone = true; } yield 20; }, // (one of ours down beside the paladin: the Green Return, 10-30)
      // (the Oath of the Ledger, 2027-01-01: the foe's blow on the friend beside him, which is the debt; then two that owe, across the floor)
      markdebt: function* (c) { var f = c.foes[0], m = c.mate; f.x = m.x; f.y = m.y - 1; D.grid.setup(D.grid.map, B.units); B.active = f; yield* fire(B.attack(f, m, Object.assign({}, f.weapon, { atk: 40, dice: '1d4' }))); B.active = c.hero; yield 40; },
      callin: function* (c) { c.foes.forEach(function (f) { f.harms = {}; f.harms[c.mate.id] = B.harmN = (B.harmN || 0) + 1; f.conds.owed = { by: c.hero.id, name: c.hero.name, till: B.round + 10 }; }); yield 50; },
      suddendark: function* (c) { B.lights = (B.lights || []).concat([{ id: 'gal-torch', kind: 'torch', x: c.hero.x + 2, y: c.hero.y - 2, bright: 20, dim: 20, color: 'gold', flame: true }]); B.lightMap = null; yield 30; } // (a torch burning on the floor: Sudden Dark, 10-30)
    };
    var AIM = { lay: function (c) { return c.mate || c.hero; }, greenagain: function (c) { return c.mate; }, suddendark: function (c) { var l = (B.lights || []).filter(function (x) { return x.id === 'gal-torch'; })[0]; return l ? { x: l.x, y: l.y, l: l, name: 'the torch on the floor' } : null; } };
    var THEN = {
      markdebt: function* (c) { yield 20; yield* swing(c, c.foes[0], 2, false); yield 40; }, // (his hits on the one that owes: the friend healed -- 2027-01-01)
      rage: function* (c) { yield* swing(c, null, 3, true); }, reckless: function* (c) { yield* swing(c, null, 1, true); }, sacred: function* (c) { yield* swing(c, null, 3, false); },
      'meta-quickened': function* (c) { yield* castOne(c, 'magicmissile'); },
      'meta-twinned': function* (c) { if (c.hero.turn.meta && c.foes[1]) c.hero.turn.meta.t2 = c.foes[1]; yield* castOne(c, 'firebolt', c.foes[0]); },
      'meta-careful': function* (c) { yield* castOne(c, 'burninghands', { x: c.foes[0].x, y: c.foes[0].y }); },
      'meta-heightened': function* (c) { yield* castOne(c, 'burninghands', { x: c.foes[0].x, y: c.foes[0].y }); },
      'meta-subtle': function* (c) { yield* castOne(c, 'firebolt', c.foes[0]); }, 'meta-empowered': function* (c) { yield* castOne(c, 'firebolt', c.foes[0]); }, // (10-31)
      // Follow-Through's WIDE SWING (ours, 10-30): the swing it winds up, at a foe on 2 HP -- the hit's "wide swing +", and what goes past its last hit point carried on
      // into the other beside the fighter, "FOLLOW-THROUGH". The button alone only wound it up (10-30, his eye on the shelf, broken: "no visible action")
      wideswing: function* (c) {
        var u = c.hero, t = c.foes[0], o = c.foes.filter(function (w) { return w !== t; })[0];
        if (o && D.grid.dist(u, o) > D.grid.reachOf(u)) { var sq = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].map(function (d) { return [u.x + d[0], u.y + d[1]]; }).filter(function (q) { return D.grid.canStand(o, q[0], q[1]); })[0]; if (sq) { o.x = sq[0]; o.y = sq[1]; } }
        t.hp = 2; yield 20; yield* swing(c, t, 1, true);
      }
    };
    // ---- a feature that is always on: the short demonstration, where one is cheap
    // (the wizard across the floor casts at the hero: a fireball for Evasion and Danger Sense, a Fear for Steel Will, a Charm Person for the Aura of Devotion ...)
    function wizCast(id) { return function* (c) {
      var w = c.wiz; if (!w) return;
      w.known = [id]; w.slots = [4, 3, 3, 3, 2, 1, 1, 1, 1]; w.slotsMax = w.slots.slice(); B.active = w; D.rules.startTurn(w);
      var e = D.magic.list(B, w).filter(function (x) { return x.id === id; })[0];
      if (!e || !e.ok) { B.card(['{r}' + id + ': not castable here (' + (e ? e.why : 'no entry') + '){/}'], 300); return; }
      yield* fire(B.exec(w, { do: 'cast', id: id, slot: e.slot, target: /sphere|cube|cone|line|wave/.test(e.g.shape) ? { x: c.hero.x, y: c.hero.y } : c.hero }));
      B.active = c.hero;
    }; }
    var evasion = wizCast('fireball');
    function struck(c) { return c.hero.hp < c.hero.maxhp || c.hero.reaction === 0; }
    function swings(n) { return function* (c) { yield* swing(c, null, n); }; }
    // a spell at the foe, again on a fresh turn till it has hurt it (a bolt can miss)
    function* castTry(c, id, tries) {
      var t = c.foes[0];
      for (var i = 0; i < (tries || 3); i++) {
        if (i) { D.rules.startTurn(c.hero); B.active = c.hero; }
        var hp0 = t.hp + (t.temp || 0);
        yield* castOne(c, id, t);
        if (t.dead || t.hp + (t.temp || 0) < hp0) return true;
        yield 14;
      }
      return false;
    }
    var DEMO = {
      sneakattack: swings(6), fightingstyle_gwf: swings(2), fightingstyle_archery: swings(5), colossusslayer: swings(5), pitfists: swings(5),
      divinesmite: swings(5), stunningstrike: swings(5), divinestrike_life: swings(6), divinestrike_window: swings(6), divinestrike_vigil: swings(6),
      extraattack_barbarian: twice, extraattack_fighter: twice, extraattack_monk: twice, extraattack_paladin: twice, extraattack_ranger: twice,
      openhandtechnique: function* (c) { // (a flurry after a swing, again till the foe is down on the floor)
        var t = c.foes[0];
        for (var i = 0; i < 3 && !t.conds.prone; i++) { yield* swing(c, t, 1, false); yield* fire(B.exec(c.hero, { do: 'flurry' })); yield 14; }
      },
      downinthesand: function* (c) { yield* fire(B.exec(c.hero, { do: 'rage' })); yield* swing(c, null, 4, true); },
      firstblood: function* (c) { yield* foeStrike(c, 4, { until: function (k) { return !!k.hero.conds.raging; } }); },
      // the Hunter's Prey (SRD 5.1, 11-20): HORDE BREAKER -- a shot at one of two side by side, and one more at the other; GIANT KILLER -- a Large one must swing at
      // it, so the stage's fighter stands down for an ogre (two squares north: its footprint is beside the hero), whose club misses and is answered
      hordebreaker: swings(5),
      thirstingblade: twice, // (the SRD's invocation, 11-20: the pact weapon's two attacks on the one Attack action)
      giantkiller: function* (c) {
        var og = place(B.makeFoe({ id: 'g-ogre', kind: 'ogre', at: [c.hero.x, c.hero.y - 2] }), c.hero.x, c.hero.y - 2, 0); B.units = B.units.filter(function (w) { return c.foes.indexOf(w) < 0; }).concat([og]); c.foes = [og]; D.grid.setup(D.grid.map, B.units);
        var club = Object.assign({}, og.weapon || (og.attacks && og.attacks[Object.keys(og.attacks)[0]]), { atk: -20 });
        for (var i = 0; i < 3; i++) { D.rules.startTurn(og); B.active = og; c.hero.hp = c.hero.maxhp; c.hero.reaction = 1; yield* fire(B.attack(og, c.hero, club)); if (c.hero.reaction === 0) break; yield 14; }
        B.active = c.hero;
      },
      // (once a rage since 11-25, his "Answer Back seems a little strong": the first miss answered, then one more miss in the same rage that is not -- the card says so)
      answerback: function* (c) {
        yield* fire(B.exec(c.hero, { do: 'rage' })); yield* foeStrike(c, 4, { atk: -20, until: function (k) { return k.hero.reaction === 0; } });
        yield 40; B.card(['{g}The same rage: another miss.{/}'], 160); yield* foeStrike(c, 1, { atk: -20, until: function () { return true; } });
        if (c.hero.reaction > 0 && c.hero.conds.raging && c.hero.conds.raging.answered) B.card(['{g}' + c.hero.name + ' has answered back once this rage: not again till the next.{/}'], 260);
        yield 40;
      },
      // the Threshing Floor (ours, 10-30; deep16/js/rules.js RU.hardGround, RU.startTurn): a blow from the ground with no disadvantage, the foe's at it with no advantage, up for
      // 5 ft; down at 0, up at its turn with its first blow at advantage; a prone foe threshed for one more weapon die
      hardground: function* (c) {
        var u = c.hero; u.conds.prone = true; yield 20; yield* swing(c, null, 1, true);
        u.conds.prone = true; yield* foeStrike(c, 1, { until: function () { return true; } });
        u.conds.prone = true; D.rules.startTurn(u); B.active = u; yield 40;
      },
      upoffthefloor: function* (c) {
        var u = c.hero; u.hp = 0; u.ko = true; u.conds.prone = true; if (u.feats) u.feats.upOff = 1; yield 40;
        D.rules.startTurn(u); B.active = u; yield 50; yield* swing(c, null, 1, true);
      },
      threshing: function* (c) { c.foes[0].conds.prone = true; yield 20; yield* swing(c, null, 3, true); },
      // the Lampwright (ours, 11-03; js/features.js F.ownLight): her mote on the foe, no friend beside it and no advantage -- her blow's Sneak Attack, BY HER OWN LIGHT
      stabdebut: function* (c) { yield* swing(c, c.foes[0], 3, true); }, // (Cutthroat's: the foe has not had its turn -- the stab follows the blow, 10-29)
      byherownlight: function* (c) { var t = c.foes[0]; t.conds.pinned = { by: c.hero.id, till: { who: c.hero.id, at: 'start', n: 1 } }; B.lightMap = null; yield 30; yield* swing(c, t, 3, true); },
      // the Drillyard (ours, 10-30; js/features.js F.drill): a hit and its play (the first offered: BIND); the mark called and a friend's hit on it; a push that does not move it
      followthrough: function* (c) { var t = c.foes[0]; t.hp = 2; yield* fire(B.exec(c.hero, { do: 'wideswing' })); yield 20; yield* swing(c, t, 3, true); }, // (the wide swing's hit on one at 2 HP: its excess carried on to the next beside)
      heldbreath: swings(4), // (a shot without a step: "held breath +" one more die on the first hit)
      // Long Guard (ours, 10-30; js/features.js F.keepBack, F.chargeStep): the foe walks at the fighter -- into the glaive's 10 ft, KEEP BACK (its save pinned to fail) and it is
      // held off 5 ft back; then from 30 ft, the reaction spent, it comes 20 ft straight in and stands at 10 ft -- SET AGAINST THE CHARGE, and the glaive's hit one more die
      // Fortune's Due (ours, 10-30; js/features.js): three misses, three Dues (FPIN pins the d20s low); the fourth swing misses by 3 and spends them -- "fortune's due +" and a hit
      // the Oath of the Green Return (ours, 10-30; js/features.js): a foe at 1 HP beside a hurt friend, struck down -- WHAT FALLS, FEEDS; a push at the friend and at the paladin
      // of the 7th -- the roots hold
      whatfallsfeeds: function* (c) { var t = c.foes[0], m = c.mate; if (m) m.hp = Math.max(1, Math.floor(m.maxhp / 2)); t.hp = 1; yield 20; yield* swing(c, t, 3, true); yield 40; },
      auraofdeeproots: function* (c) { yield 20; if (c.mate) { D.magic.push(B, c.foes[0], c.mate, 2); yield 50; } D.magic.push(B, c.foes[0], c.hero, 2); yield 50; },
      // the AURA OF ARREARS (the Oath of the Ledger's 7, 2027-01-01): one that owes starts its turn 10 ft off, and burns
      auraofarrears: function* (c) { var f = c.foes[0]; f.harms = {}; f.harms[c.mate.id] = B.harmN = (B.harmN || 0) + 1; f.conds.owed = { by: c.hero.id, name: c.hero.name, till: B.round + 10 }; yield 40; D.rules.startTurn(f); yield 60; },
      // the first batch's feats (ours, 10-30; js/features.js): HOLD THE THREAD -- Blur held, a hard blow, the save pinned to fail and a slot spent; UNTEMPLED -- a short rest's
      // half pool; STAND IN -- a foe's blow at the friend beside, which hits the friend's AC and not the fighter's: the fighter leans in, takes it, and it misses (no one moves since 10-31)
      holdthethread: function* (c) { var u = c.hero; D.magic.concentrate(B, u, 'blur', 'Blur', function () {}); yield 20; B.hurt(u, 8, 'slashing', {}); D.magic.concCheck(B, u, 24); yield 50; },
      untempled: function* (c) { var u = c.hero, h = { cls: 'paladin', lvl: u.lvl, feats: { lay: 0 }, featIds: ['untempled'] }; window.DS.R.refresh(h, false); u.feats.lay = h.feats.lay; B.card(['{y}' + u.name + '{/} rests a short hour: Lay on Hands 0 -> ' + h.feats.lay + ' of ' + 5 * u.lvl + '  {g}(UNTEMPLED){/}'], 400); yield 70; },
      standin: function* (c) { var m = c.mate, f = c.foes[0]; if (!m || !f) return; m.baseAC = D.rules.ac(c.hero) - 6; D.rules.startTurn(f); B.active = f; c.hero.reaction = 1; yield* fire(B.attack(f, m, Object.assign({}, f.weapon, { atk: D.rules.ac(c.hero) - 21 }))); B.active = c.hero; yield 40; },
      fortunesdue: function* (c) { var t = c.foes[0]; c.hero.feats.dues = 0; t.baseAC = 12 + (c.hero.weapon.atk || 0) + 3; yield* swing(c, t, 4, true); },
      keepback: function* (c) { yield* foeWalk(c, c.foes[0], 3); },
      setagainst: function* (c) { c.hero.reaction = 0; yield* foeWalk(c, c.foes[0], 4); yield 20; yield* swing(c, c.foes[0], 3, true); },
      thickpelt: function* (c) { D.features.wearBeast(B, c.hero, ['claws']); yield 30; yield* swing(c, null, 3, true); }, // (the claws on, the temporary HP, a blow with them)
      twoparts: function* (c) { D.features.wearBeast(B, c.hero, ['hide', 'claws']); yield 30; yield* swing(c, null, 3, true); }, // (hide and claws on one use, a blow with magical claws)
      setplays: function* (c) { yield* swing(c, null, 4, false, 'play_' + ((c.hero.plays || []).filter(function (p) { return /^(pinshield|bind|breakstride)$/.test(p); })[0] || 'bind')); }, // (readied on the ring's PLAYS, then the hit carries it -- 11-20)
      // the feat Soldiering (ours, 11-20; js/features.js): WHEEL -- the fighter hurt to half, a trained friend beside, a hit, and the two trade squares; THE WALL -- a trained mate set
      // beside the fighter, a foe before each, a trained piker behind the fighter, the next round THE PUSH with the dice pinned (re-cut 11-20, his "a unified movement of the
      // wall"): both foes fail, the line steps forward as one, the piker steps with it and thrusts past the wall (its reaction); THE PIKE
      // RANK -- two trained mates set before the piker, the foe 10 ft off beyond them, the pike's blow with no cover
      soldiering_wheel: function* (c) { var u = c.hero, t = c.foes[0], m = make('fighter:5', 'party', 'g-mate', u.x - 1, u.y, 4); m.soldiering = true; B.units.push(m); D.grid.setup(D.grid.map, B.units); u.hp = Math.floor(u.maxhp / 2); yield 30; yield* swing(c, t, 4, true, 'play_wheel'); yield 40; },
      soldiering_wall: function* (c) {
        var u = c.hero, f0 = c.foes[0], f1 = c.foes[1], m = make('fighter:5', 'party', 'g-mate', u.x + 1, u.y, 4); m.soldiering = true; m.src = m.src || {}; m.src.equip = Object.assign({}, m.src.equip || {}, { shield: 'shield' });
        u.src.equip = Object.assign({}, u.src.equip || {}, { shield: 'shield' }); B.units.push(m); f0.x = u.x; f0.y = u.y - 1; f1.x = m.x; f1.y = m.y - 1;
        var pk = make('fighter:5', 'party', 'g-pike', u.x, u.y + 1, 4); pk.soldiering = true; pk.src = pk.src || {}; pk.src.equip = Object.assign({}, pk.src.equip || {}, { weapon: 'pike', shield: null }); pk.weapon = D.save.weaponOf(pk.src); B.units.push(pk); u.sheet = m.sheet = 'halldor_p2'; pk.sheet = 'trooperpike_p2'; D.grid.setup(D.grid.map, B.units); // (the drawn rows, 11-20: Halldor's `push`, the pike trooper's `pikerank`)
        D.rules.startTurn(u); B.active = u; yield* fire(B.exec(u, { do: 'setshields' })); yield 40;
        D.rules.startTurn(m); B.active = m; yield* fire(B.exec(m, { do: 'setshields' })); yield 40;
        D.rules.startTurn(pk); B.active = pk; yield* fire(B.exec(pk, { do: 'setpikes' })); yield 40; // (THE PIKE WALL, 11-21: the pike sets behind the fighter, then braces the push and thrusts)
        D.rules.startTurn(m); D.rules.startTurn(pk); D.rules.startTurn(u); B.active = u; var d0 = D.d, k = 0; D.d = function (n) { return n === 20 ? (k++ < 2 ? 1 : 15) : d0(n); };
        try { yield* fire(B.exec(u, { do: 'wallpush' })); } finally { D.d = d0; }
        yield 60;
      },
      soldiering_pike: function* (c) {
        var u = c.hero, t = c.foes[0], a = make('fighter:5', 'party', 'g-mate', u.x, u.y - 1, 4), b = make('fighter:5', 'party', 'g-mate2', u.x + 1, u.y - 1, 4);
        [a, b].forEach(function (w) { w.soldiering = true; w.src = w.src || {}; w.src.equip = Object.assign({}, w.src.equip || {}, { shield: 'shield' }); B.units.push(w); });
        t.x = u.x; t.y = u.y - 2; D.grid.setup(D.grid.map, B.units);
        [a, b].forEach(function (w) { D.rules.startTurn(w); B.active = w; D.features.setShields(B, w); });
        yield 40; yield* swing(c, t, 4, false); yield 40;
      },
      // THE PIKE WALL (Soldiering's, Shape A, 11-21): two trained mates set shields before the piker, the piker SETS PIKES behind the first; the foe walks up the column straight at
      // that shield and into the square ahead of it: KEEP BACK, its save pinned to fail, held off 5 ft and its walk ended
      soldiering_pikewall: function* (c) {
        var u = c.hero, t = c.foes[0], a = make('fighter:5', 'party', 'g-mate', u.x, u.y - 1, 4), b = make('fighter:5', 'party', 'g-mate2', u.x + 1, u.y - 1, 4);
        [a, b].forEach(function (w) { w.soldiering = true; w.src = w.src || {}; w.src.equip = Object.assign({}, w.src.equip || {}, { shield: 'shield' }); B.units.push(w); });
        if (D.SHEETS.halldor_p2) a.sheet = b.sheet = 'halldor_p2'; if (D.SHEETS.trooperpike_p2) u.sheet = 'trooperpike_p2';
        t.x = u.x; t.y = u.y - 7; D.grid.setup(D.grid.map, B.units);
        [a, b].forEach(function (w) { D.rules.startTurn(w); B.active = w; D.features.setShields(B, w); });
        yield 30; D.rules.startTurn(u); B.active = u; yield* fire(B.exec(u, { do: 'setpikes' })); yield 40;
        var d0 = D.d; D.d = function (n) { return n === 20 ? 1 : d0(n); };
        try { D.rules.startTurn(t); B.active = t; yield* fire(B.exec(t, { do: 'move', x: a.x, y: a.y - 1 })); } finally { D.d = d0; }
        B.active = u; yield 60;
      },
      callthemark: function* (c) { yield* fire(B.exec(c.hero, { do: 'callmark' })); yield 30; if (c.mate) { D.rules.startTurn(c.mate); B.active = c.mate; yield* fire(B.exec(c.mate, { do: 'attack', target: c.foes[0] })); B.active = c.hero; } },
      holdground: function* (c) { var u = c.hero; u.reaction = 1; yield 20; D.magic.push(B, c.foes[0], u, 10); yield 50; },
      // the Ledger's three (11-25): each on-hit play readied on the ring's PLAYS and carried by the hit, its save on the card; STRIKE BACK on a foe's missed blow (the prompt's
      // first answer, STRIKE BACK)
      takethelegs: function* (c) { yield* swing(c, null, 4, false, 'play_takelegs'); yield 30; },
      spook: function* (c) { yield* swing(c, null, 4, false, 'play_spook'); yield 30; },
      strikeback: function* (c) { yield* foeStrike(c, 4, { atk: -20, until: function (k) { return k.hero.reaction === 0; } }); yield 40; },
      uncannydodge: function* (c) { yield* foeStrike(c, 5, { until: struck }); },
      deflectmissiles: function* (c) { yield* foeStrike(c, 5, { ranged: true, until: struck }); },
      rimedoubles: function* (c) { c.hero.images = 3; yield* foeStrike(c, 6, { atk: 40, until: function (k) { return !!(k.foes[0].conds.frosted); } }); },
      evasion_monk: evasion, evasion_rogue: evasion,
      destroyundead: function* (c) { yield* fire(B.exec(c.hero, { do: 'turnundead' })); },
      discipleoflife: function* (c) { yield* castOne(c, 'curewounds', c.mate); },
      blessedhealer: function* (c) { yield* castOne(c, 'curewounds', c.mate); },
      elementalaffinity: function* (c) { yield* castOne(c, 'burninghands', { x: c.foes[0].x, y: c.foes[0].y }); }, // (a cantrip's attack roll carries no affinity: a spell the target saves against does)
      sculptspells: function* (c) { yield* castOne(c, 'fireball', { x: c.foes[0].x, y: c.foes[0].y }); },
      potentcantrip: function* (c) { yield* castOne(c, 'acidsplash', c.foes[0]); },
      rimestep: function* (c) { yield* castOne(c, 'mirrorimage', c.hero); },
      // the Drystone (ours, 2027-01-02): an abjuration cast, the ring up, and a shot at the friend beside the wizard, +2 on the AC it must beat
      layacourse: function* (c) { var m = c.mate, f = c.foes[0]; yield* castOne(c, 'protectionfromevilandgood', c.hero); yield 60; if (!m || !f) return; D.rules.startTurn(f); B.active = f; var far = Object.assign({}, f.alt || f.weapon, { ranged: true, range: [80, 320], atk: D.rules.ac(m) - 18 }); yield* fire(B.attack(f, m, far)); B.active = c.hero; yield 60; },
      // the Open Question (ours, 2027-01-02): Burning Hands saved against, and the mark; the same spell again, and the foe's DEX save at disadvantage. TELL THE OTHERS: the
      // friend beside the foe strikes first, with advantage
      wronganswer: function* (c) { yield* wrongOnce(c); yield 70; D.rules.startTurn(c.hero); B.active = c.hero; yield* castOne(c, 'burninghands', { x: c.foes[0].x, y: c.foes[0].y }); yield 50; },
      telltheothers: function* (c) { yield* wrongOnce(c); yield 70; if (c.mate) { D.rules.startTurn(c.mate); B.active = c.mate; yield* fire(B.exec(c.mate, { do: 'attack', target: c.foes[0] })); B.active = c.hero; } yield 50; },
      auraofprotection: evasion,
      steelwill: wizCast('fear'), auraofdevotion: wizCast('charmperson'), wakeful: wizCast('sleep'),
      mindlessrage: function* (c) { yield* fire(B.exec(c.hero, { do: 'rage' })); yield* wizCast('fear')(c); },
      supremesneak: function* (c) { yield* fire(B.exec(c.hero, { do: 'hide' })); },
      darkonesblessing: function* (c) { c.foes[0].hp = 1; yield* castTry(c, 'eldritchblast', 5); },
      agonizingblast: function* (c) { yield* castTry(c, 'eldritchblast', 5); }, repellingblast: function* (c) { yield* castTry(c, 'eldritchblast', 5); },
      pactofthetome: function* (c) { yield* castTry(c, 'sacredflame', 3); },
      // the Pact of the Fae King (ours, 11-25): GONE FROM SIGHT -- the foe's blow lands and the warlock goes unseen (asked, and the walk says yes); HE SHOWS, NEVER SPEAKS -- the
      // wizard's Charm Person finds the warlock proof against it; THE PASTIME -- an Eldritch Blast lands, the foe is drawn into the glass, and at the end of the warlock's next turn
      // (the clock run on here) it is put back within 30 ft with the 10d10
      gonefromsight: function* (c) { yield* foeStrike(c, 4, { until: function (k) { return !!k.hero.conds.invisible; } }); yield 40; },
      heshowsneverspeaks: wizCast('charmperson'),
      thepastime: function* (c) {
        var t = c.foes[0]; yield* castTry(c, 'eldritchblast', 5);
        if (t && t.conds.banished && t.conds.banished.glass) { yield 70; for (var k = 0; k < 2 && t.conds.banished; k++) D.magic.tick(B, c.hero, 'end'); var mx = Math.round((c.hero.x + t.x) / 2), my = Math.round((c.hero.y + t.y) / 2); D.iso.lookAt(mx, my, D.grid.map.gz(mx, my)); yield 70; } // (the camera on where it came back)
      },
      pactoftheblade: swings(5),
      // (10-08, the one gallery: shown with the dice pinned -- FPIN below; with F's dice as they fall they show what the dice bring)
      brutalcritical: swings(1), improvedcritical: swings(1),
      dangersense: evasion, indomitable: wizCast('holdperson'),
      unarmoreddefense_barbarian: acShow, unarmoreddefense_monk: acShow, fightingstyle_defense: acShow
    };
    // an AC shown by the blow that just misses it, then the one that just meets it: the foe's bonus set to +0 and its d20 pinned to AC - 1, then AC (FPIN)
    function* acShow(c) {
      var foe = c.foes[0]; if (!foe) return;
      var ac = D.rules.ac(c.hero); c.acPins = [Math.max(2, Math.min(19, ac - 1)), Math.max(2, Math.min(19, ac))];
      yield* foeStrike(c, 2, { atk: 0, until: function () { return false; } });
    }
    // the dice the one gallery pins for a feature (the default: our blows and checks a 19, our saves a 19, a foe's save a 2, a foe's blow a 19), and a
    // feature's own where its point is the die: Brutal Critical's 20, the Champion's 19 a crit, Indomitable's first save failed and its reroll made, an AC's two
    var FPIN = {
      holdthethread: function (r) { return r.save && r.who && r.who.side === 'party' ? 2 : undefined; }, // (the concentration save fails: Hold the Thread, 10-30)
      fortunesdue: function (r, c) { if (r.save || !r.who || r.who.side !== 'party') return undefined; c.fdK = (c.fdK || 0) + 1; return c.fdK <= 3 ? 2 : 12; }, // (three misses, then 12: 3 short)
      brutalcritical: function (r) { return !r.save && r.who && r.who.side === 'party' ? 20 : undefined; },
      improvedcritical: function (r) { return !r.save && r.who && r.who.side === 'party' ? 19 : undefined; },
      indomitable: function (r) { return r.save && r.who && r.who.side === 'party' ? (r.k === 0 ? 2 : 19) : undefined; },
      wronganswer: wrongPin, telltheothers: wrongPin, // (the Open Question: the first save made, the next one's two dice 17 and 4)
      unarmoreddefense_barbarian: acPin, unarmoreddefense_monk: acPin, fightingstyle_defense: acPin
    };
    function wrongPin(r, c) { return r.save && r.who && r.who.side === 'foe' ? (!c.learnt ? 18 : (c.wrongDie = (c.wrongDie || 0) + 1) % 2 ? 17 : 4) : undefined; } // (each foe's pair: counted from what he learned, not from the demonstration's first save -- both dice fell 4 and nothing showed as the worse)
    function acPin(r, c) { return !r.save && r.who && r.who.side === 'foe' && c.acPins && c.acPins.length ? c.acPins.shift() : undefined; }
    function pick(c) { return function (r) { var f = FPIN[c.id], v = f ? f(r, c) : undefined; return v !== undefined ? v : r.save ? (r.who && r.who.side === 'foe' ? 2 : 19) : 19; }; }

    function* run(c) {
      var f = c.f, u = c.hero, n0 = (B.logEntries || []).length, pre = (B.logEntries || []).slice(), how = 'card', why = '';
      if (f.kind === 'button' && f.cmd) {
        var cmds = f.cmd.split(/\s+/).filter(Boolean), fired = 0;
        for (var k = 0; k < cmds.length && !why; k++) {
          var id = cmds[k];
          if (k) { D.rules.startTurn(u); B.active = u; }
          if (PRE[id]) yield* fire(PRE[id](c));
          var e = B.commands(u).filter(function (x) { return x.id === id; })[0];
          if (!e || !e.ok) { why = id + ': ' + (e ? (e.why || 'not now') : 'no such button'); break; }
          var cmd = { do: id }; if (AIM[id]) cmd.target = AIM[id](c);
          yield 20;
          yield* fire(B.exec(u, cmd)); fired++;
          if (THEN[id]) yield* fire(THEN[id](c));
          yield 30;
        }
        how = why ? 'blocked: ' + why : 'fired';
        if (why) B.card(['{r}' + f.name + ': not usable here (' + why + '){/}'], 1e9, 'gallery-why');
      } else if (DEMO[c.id]) { yield 20; yield* fire(DEMO[c.id](c)); how = 'demo'; }
      S.report[c.id] = { how: how, cards: (B.logEntries || []).length - n0, tail: (B.logEntries || []).filter(function (e) { return pre.indexOf(e) < 0; }).map(function (e) { return e.text; }).slice(-24) }; // (the bench reads it: dev/bench16.js mode=featurewalk)
    }

    function* loop() {
      for (;;) {
        var id = S.ids[S.i], f = FEAT && id ? FEAT[id] : null;
        B.clearCards(); S.card = null;
        if (!f) {
          B.card(['{r}The feature register is not loaded.{/}', 'deep16/index.html wants  <script src="data/features.js">  after data/summons.js.'], 1e9, 'gallery'); S.card = B.cards[B.cards.length - 1];
        } else {
          try { var c = stage(id, f); header(id, f); yield 20; if (B.one && !S.real) yield* pinWith(B, run(c), pick(c)); else yield* run(c); } // (the one gallery's dice pinned: F lets them fall)
          catch (err) {
            S.report[id] = { how: 'error: ' + String(err && err.stack || err).slice(0, 400), cards: 0 };
            B.card(['{r}' + f.name + ': something broke (' + String(err && err.message || err).slice(0, 90) + '){/}'], 1e9, 'gallery-why');
          }
        }
        yield 50;
        if (asked(id)) { // (her card: this one's questions now, the shelf held while they are up; then the next asked about, and after the last what no feature asked)
          var T = window.DS.TOUR; if (T.moment(id)) while (T.holding) yield 1;
          if (S.i + 1 < S.ids.length) { S.i++; continue; }
          T.played('scene');
        }
        var v = S.auto ? 1 : yield { gallery: true };
        if (S.ids.length) S.i = ((S.i + (v == null ? 1 : v)) % S.ids.length + S.ids.length) % S.ids.length;
      }
    }
    // A CARD'S FEATURES, ONE AFTER ANOTHER (2027-01-02, the card seat cards-0102; THE MOMENT, ../js/tour.js): on a card whose questions name features of an &only= list as
    // their `cues`, the shelf plays down the list by itself, each feature's questions up once it has been shown; R plays that feature again and asks again. Before, the shelf
    // stopped at the first and no question ever came up but by H. (bench: mode=shelfask0102)
    function asked(id) {
      var T = B.one && window.DS && window.DS.TOUR, A = T && T.bar && T.bar.asking; if (!A || !only || S.auto) return false;
      var at = function (cue) { return S.ids.map(function (x) { return x.toLowerCase(); }).indexOf(String(cue || '').toLowerCase()); };
      if (!A.asks.some(function (a) { return a.cue && at(a.cue) >= 0; })) return false;
      if (!S.played) { S.played = true; T.replayer = function (cue) { var k = at(cue); if (D.battle !== B || k < 0) return false; S.i = k; D.oneGallery.restart(B); return true; }; }
      return true;
    }
    return B;
  };

  // the gallery waits between casts on its own request (the battle's other requests -- a spell's prompt -- go as ever)
  var input0 = D.ui.input;
  D.ui.input = function (B, req) {
    if (!req.gallery) return input0(B, req);
    D.ui.camera(B);
    var d = I.repeat('right') ? 1 : I.repeat('left') ? -1 : I.repeat('down') ? 10 : I.repeat('up') ? -10 : I.pressed('a') || I.mouse.click ? 0 : null;
    if (d != null) { D.sfx(d ? 'cursor' : 'confirm'); B.answer(d); }
  };
})();
