/* DEEP16 — THE DM'S POCKET DM (10-09), and what both Pocket DMs gained that day. Griz: "on the Pocket DM main menu, if you click the throne and then the
   right lamp and then the left lamp, it takes you to the DM's Pocket DM where the cool new stuff in URLs and the stuff in test runs unlocks (i.e. GreyFang)";
   "only the DM, the current front face is 'release edition' with this secret tester feedback area the shape the front will likely eventually take";
   "CAMPAIGN button shows with the 3 clicks and thats where you build your own ladder".
   THE DOOR: the high seat, the right lamp, the left lamp, in that order, on the title (Pocket.titleClick); the same three put it away. st.dm is the switch.
   THE DM'S TABLE (js/pocket.js reads st.dm): no locks -- the level cap 12, Pyro without the trial, GreyFang and every Mascot on the roster, the story's named
   in the dial's pot; the class floor's knobs on the foes screen (the party flies, a legendary foe, a breath, the dark); DOORS, every door of URLS.md.
   THE CAMPAIGN (his: "each of the icons (and humanoids) is it's own shop and CR is in silver, i.e. 50 silver = 1/2 CR and the creatures are priced top to bottom
   (or otherwise sortable). Store the receipts of what they purchase as a 'unit' at that CR value"; "one store can be 'aberrations, oozes, etc.'"; "they start
   with 1000 and get double the CR of the ladder encounter for each fight on the ladder (always able to create units)"): five shops by the creature's type, 100 sp
   a CR (1/8 is 12 sp 5 cp -- the purse is kept in copper; CR 0 is 10 sp, his "CR 0 at 10 SP or something"). A purchase is a receipt; receipts picked (click, shift+
   click, ctrl+click) and bound are one UNIT, its CR theirs summed (his: "Visiting Barbarian and two stable fighters - that was supposed to make a 'unit'"). THE
   LADDER (his: "a ladder button, where their stored units replace randomly assigned units on the ladder" -- "3 - yes"; "build a ladder. Next to each map a CR
   up/down, when you click the map it puts it in the next available slot of your campaign ladder, fills CR with units first, from most recently created units
   first"): a table's CR filled with whole units, the newest first, never spent, each once a table; five slots, four rungs and the trial; three floors struck
   from the random draw ("4 - yes": his "limited number of ladder map exclusions").
   BOTH EDITIONS: DOORS' SITUATIONS (USEFULS' till 10-17) opens a notes box that saves hero_situations_feedback-<UTC>.json, the campaign's particulars in it ("separate from the
   campaign file (but includes pertinent information from the campaign file)"; "No on opening the situations page ... we'll just see what they notice enough to
   type about"). THE EGGS, a Mascot each (10-06 night: "'make your own character the first time' = unlock denny"; 10-09: "Making a campaign should unlock Beholda
   when you haven't bothered to do the 3 clicks"; Goose: "let this unlock a lobstamonkee - flash an easter egg the first time they've actually typed something in
   and pressed the save button" -- "Goose is the only one I personally can't select at the moment"; Rascal: "Creating first 'unit' ;)"): js/mpmon.js MP.unlock keeps
   them in st.mascots. */
'use strict';
(function () {
  var D = window.D16, I = D.input, PK = D.pocket, Pocket = D.Pocket, MP = D.mpmon, NPC = D.npc, DS = window.DS;
  if (!PK || !Pocket) return;
  var P = function (r, i) { return D.PAL.ramps[r][i]; };
  var PD = D.pocketdm = {};

  // ------------------------------------------------------------------ the DM's roster: GreyFang (js/classes.js NPC.NAMED.greyfang, a ranger to his 11), and every Mascot
  var pyAt = PK.STOCK.map(function (s) { return s.w; }).indexOf('pyro');
  PK.STOCK.splice(pyAt < 0 ? PK.STOCK.length : pyAt, 0, { w: 'greyfang', lo: 1, hi: 11, dm: true }, { w: 'eldermage', lo: 1, hi: 12, dm: true }, // (the elder mage, 11-07: js/classes.js NPC.NAMED.eldermage, the DM's figure on his map)
    // the story's villains of a class on the play roster at the DM's table (10-17, step C; Griz: "allows villains in the play roster in that mode also"): the Gray
    // Keeping's two matriarchs, clerics of the Keeping by js/classes.js NPC.NAMED (their bestiary blocks on THE VILLAINS' shelf, gnollmatriarcheldest and -lama)
    { w: 'matriarch', lo: 1, hi: 12, dm: true, villain: true }, { w: 'matriarchlama', lo: 1, hi: 12, dm: true, villain: true });
  if (MP && MP.unlocked) { var unl0 = MP.unlocked; MP.unlocked = function (st, w) { return !!(st && st.dm) || unl0(st, w); }; }

  // ------------------------------------------------------------------ the campaign's store (st.camp, kept with the rest in deep16.pocket and in SAVE CAMPAIGN's file)
  PD.START = 10000;          // the purse at the start: 1000 sp, in copper
  PD.CP8 = 125;              // an eighth of a CR in copper: 100 sp a CR, so 50 sp is 1/2 and 12 sp 5 cp is 1/8
  PD.CP0 = 100;              // a CR 0 creature: 10 sp (10-09, Griz: "CR 0 at 10 SP or something, should be able to include them")
  PD.SLOTS = 5;              // the built ladder: four rungs and the trial
  PD.STRIKES = 3;            // the floors the random draw may be kept off
  // THE RECEIPTS AND THE UNITS (10-09, Griz, on the first cut: "I went to the store and got Visiting Barbarian and two stable fighters - that was supposed to make a
  // 'unit'. click, shift click and ctrl click to select units then a 'bind as unit' button?"): a purchase is a receipt (c.bought); receipts picked and bound are ONE
  // unit (c.units: { id, members: [{ kind, paid }], at }), its CR the sum of theirs -- the unit is what a ladder takes, whole
  PD.camp = function (st) {
    var c = st.camp = st.camp && typeof st.camp === 'object' ? st.camp : {};
    if (typeof c.purse !== 'number') c.purse = PD.START;
    c.bought = Array.isArray(c.bought) ? c.bought : []; c.units = Array.isArray(c.units) ? c.units : [];
    // (the first cut's units were single purchases: those are receipts, to bind)
    if (c.units.some(function (u) { return u && u.kind && !u.members; })) { c.bought = c.bought.concat(c.units.filter(function (u) { return u && u.kind && !u.members; })); c.units = c.units.filter(function (u) { return u && u.members; }); }
    c.strike = Array.isArray(c.strike) ? c.strike : []; c.plan = Array.isArray(c.plan) ? c.plan : [];
    c.mapCR = c.mapCR && typeof c.mapCR === 'object' ? c.mapCR : {}; c.next = c.next || 1;
    // (10-17, step C) the maps bought (c.maps: { id, paid, at }), the modules by name (c.modules: { id, name, about, slots, at }; c.edit the one on BUILD), the
    // stock cards' marks (c.marks: word -> 'villain' | 'only'), a stock villain's level on the shelf (c.vlvl)
    c.maps = Array.isArray(c.maps) ? c.maps : []; c.modules = Array.isArray(c.modules) ? c.modules : [];
    c.marks = c.marks && typeof c.marks === 'object' ? c.marks : {}; c.vlvl = c.vlvl && typeof c.vlvl === 'object' ? c.vlvl : {};
    // (the one ladder of 10-09 to 10-17 is a module now, its rests as its file read: a short rest and the market between, a long rest before a fifth)
    if (c.plan.length && !c.planMoved) {
      var m0 = PK.moduleOf({ game: 'DRAGONSLEEP', kind: PK.LADDER_KIND, plan: c.plan });
      c.modules.push({ id: c.next++, name: 'YOUR LADDER', about: '', at: Date.now(), slots: c.plan.map(function (s, i) { return Object.assign(JSON.parse(JSON.stringify(s)), { rest: m0 && m0.slots[i] ? m0.slots[i].rest : { short: true, long: false, market: false } }); }) });
      c.plan = []; c.planMoved = true;
    }
    // (a map a module already stands on is the campaign's, paid nothing: what was built before THE LOCATIONS keeps its floors)
    c.modules.forEach(function (m) { (m.slots || []).forEach(function (s) { if (s && s.map && D.MAPS[s.map] && !c.maps.some(function (x) { return x.id === s.map; })) c.maps.push({ id: s.map, paid: 0, at: Date.now() }); }); });
    // (a fight whose runes are no longer its foes -- R on a page from before the runes rolled it again and left them on the slot, 11-10: the runes dropped, the roll kept; a laid
    // fight is its runes, js/runes.js)
    if (D.runes && D.runes.stale) c.modules.forEach(function (m) { (m.slots || []).forEach(function (s) { if (D.runes.stale(s)) s.runes = []; }); });
    return c;
  };
  PD.price = function (kind) { var f = PK.foe(kind); if (!f) return 0; var e = PK.cr8(f.cr); return e > 0 ? e * PD.CP8 : PD.CP0; }; // (a villain's word at its level's CR, js/pocket.js PK.foe)
  PD.unitCR8 = function (u) { return PK.sum8((u.members || []).map(function (m) { return m.kind; })); };
  PD.unitKinds = function (u) { return (u.members || []).map(function (m) { return m.kind; }); };
  PD.unitName = function (u) { return PK.foesText(PD.unitKinds(u)); };
  PD.fmt = function (cp) {
    cp = Math.round(cp || 0); var neg = cp < 0; cp = Math.abs(cp);
    var sp = Math.floor(cp / 10), c = cp % 10, s = String(sp).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '-' : '') + s + ' sp' + (c ? ' ' + c + ' cp' : '');
  };
  // the units in the order a table takes them: the newest first (his "from most recently created units first"), and a unit that has fought on a ladder at the back of
  // the line, the longest ago used first (10-09b, Griz: "Once a unit is used in a ladder, treat it as 'used' or 'purchased last'"); `back` (the builder's) puts units
  // already in a slot behind the rest, by the slot, so five slots built in a row don't all take the same newest unit
  PD.newest = function (cp, back) {
    back = back || {};
    // (12-02, piece F: an order the DM set by hand on THE UNITS -- u.ord, PD.moveUnit -- stands over the rest: the units he has placed in his order, one bound since ahead
    // of them as the newest, one that has fought sent to the back of his order, Pocket.afterFight; the builder's `back` behind all, as before)
    var rank = function (u) { return back[u.id] != null ? 1e15 + back[u.id] : (u.usedAt || 0); };
    return cp.units.slice().sort(function (a, b) {
      var ba = back[a.id] != null, bb = back[b.id] != null; if (ba !== bb) return ba ? 1 : -1; if (ba && bb) return back[a.id] - back[b.id];
      var oa = a.ord != null, ob = b.ord != null; if (oa !== ob) return oa ? 1 : -1; if (oa && ob && a.ord !== b.ord) return a.ord - b.ord;
      var ra = rank(a), rb = rank(b); if (!ra !== !rb) return ra ? 1 : -1; if (ra && rb && ra !== rb) return ra - rb; return (b.at - a.at) || (b.id - a.id);
    });
  };
  PD.placed = function (plan, skip) { var back = {}; (plan || []).forEach(function (s, i) { if (i !== skip) (s.units || []).forEach(function (id) { if (back[id] == null) back[id] = i; }); }); return back; };
  function water(mapId) { var def = D.MAPS[mapId]; return !!def && def.rows.join('').indexOf('~') >= 0; }
  function fits(kind, mapId) { var f = PK.foe(kind); return !!f && !(f.bound && !water(mapId)); }

  // ------------------------------------------------------------------ the five shops
  PD.SHOPS = [
    { id: 'beasts', name: 'BEASTS', types: ['beast'], icon: 'paw', sub: 'the wild and the hungry' },
    { id: 'monstrosities', name: 'MONSTROSITIES', types: ['monstrosity'], icon: 'claw', sub: 'the made wrong and the made on purpose' },
    { id: 'humanoids', name: 'HUMANOIDS', types: ['humanoid'], icon: 'sword', sub: 'bandits, drow, gnolls, the plain folk' }, // (the story's named to VILLAINS, RULED 10-17: "4-8 yes")
    { id: 'giants', name: 'GIANTS', types: ['giant'], icon: 'boulder', sub: 'the big ones' },
    { id: 'etc', name: 'ABERRATIONS, OOZES, ETC.', short: 'ABERRATIONS, OOZES, ETC.', types: null, icon: 'eye', sub: 'aberrations, oozes, elementals, the undead, the rest' },
    // THE VILLAINS (10-17, step C; Griz: "pull villains into a new store and allow 'make' from there as well as going through the existing roster and being able to
    // mark as villain or villain only"): the story's named, of every type, and yours -- made here, or marked on THE MARKS -- at their level's CR (PK.levelCR)
    { id: 'villains', name: 'VILLAINS', named: true, icon: 'crown', sub: 'the story\'s named, and your own: made here or marked from the roster' }
  ];
  var TYPED = ['beast', 'monstrosity', 'humanoid', 'giant'];
  // (talmok, 11-19: the pit's sheet is the Hex's alone; the shelf's one Talmok is talmokroad, the greataxe -- Griz, "he'd be axe-wielding in pocket DM fights (if preventing doubles means one version)")
  // (11-27, Griz: "I think the gnolls vary by clan (grey keeping, etc) and should be in the shop in case DM wants matching colors" -- the Gray Keeping's gnoll and
  // glory-seeker back on the shelf, each row told apart by its `shelfTag`, data/foes.js; and "also remove combat children and disguised as goblin children from
  // purchaseable units" -- the two children and the glamour's goblin off it)
  PD.OUT = ['keeperold', 'talmok', 'stonegiantm', 'gnollmatriarch', 'gnollmatriarchguard', 'werewolfpriest', 'commonerchild', 'keptchild', 'glamourgoblin']; // (the werewolf as the priest, 11-14: the same block before its shift -- a story fight's, and the road's stay hybrid; the ladder's old Keeper; the stone giant's second look and the Gray Keeping's gnolls and matriarchs, the same blocks -- one of each on the shelf)
  PD.shelf = function (shop, sort) {
    var out = Object.keys(D.FOES).filter(function (k) {
      var f = D.FOES[k]; if (!f || /^fam_/.test(k) || f.object || PD.OUT.indexOf(k) >= 0) return false; // (CR 0 on the shelves since his 10-09, at 10 sp: a hyena in a unit)
      if (shop.named || f.named) return !!shop.named && !!f.named; // (the story's named on THE VILLAINS' shelf alone)
      return shop.types ? shop.types.indexOf(f.type) >= 0 : TYPED.indexOf(f.type) < 0;
    });
    var nm = function (k) { return String(D.FOES[k].name || k); };
    out.sort(sort === 'name' ? function (a, b) { return nm(a) < nm(b) ? -1 : nm(a) > nm(b) ? 1 : 0; }
      : sort === 'dear' ? function (a, b) { return PD.price(b) - PD.price(a) || (nm(a) < nm(b) ? -1 : 1); }
      : function (a, b) { return PD.price(a) - PD.price(b) || (nm(a) < nm(b) ? -1 : 1); });
    return out;
  };
  // a purchase is a receipt, to bind into a unit
  PD.buy = function (st, kind) {
    var cp = PD.camp(st), cost = PD.price(kind), fk = PK.foe(kind);
    if (!fk || cost <= 0) return { ok: false, why: 'not for sale' };
    if (cp.purse < cost) return { ok: false, why: 'the purse holds ' + PD.fmt(cp.purse) + ': ' + fk.name + ' is ' + PD.fmt(cost) };
    cp.purse -= cost; var r = { id: cp.next++, kind: kind, at: Date.now(), paid: cost }; cp.bought.push(r);
    return { ok: true, receipt: r };
  };
  // a receipt let go goes back to its shop for what was paid (the seat's call: the purse is a limit on how many at once, not a tax)
  PD.dismiss = function (st, id) {
    var cp = PD.camp(st), r = cp.bought.filter(function (x) { return x.id === id; })[0]; if (!r) return null;
    cp.bought = cp.bought.filter(function (x) { return x !== r; }); cp.purse += PD.paidOf(r); return r;
  };
  // what a receipt goes back for: what was paid -- nothing, for one the roll gave free (js/runes.js RN.toStable, 12-02); its shop price where an old save kept no figure
  PD.paidOf = function (r) { return typeof r.paid === 'number' ? r.paid : PD.price(r.kind); };
  // BIND AS UNIT: the receipts picked become one unit (in the order bought); UNBIND gives them back as receipts
  PD.bind = function (st, ids) {
    var cp = PD.camp(st), pick = cp.bought.filter(function (x) { return ids.indexOf(x.id) >= 0; });
    if (!pick.length) return null;
    cp.bought = cp.bought.filter(function (x) { return pick.indexOf(x) < 0; });
    var u = { id: cp.next++, members: pick.map(function (x) { return { kind: x.kind, paid: x.paid }; }), at: Date.now() };
    cp.units.push(u);
    return u;
  };
  PD.unbind = function (st, id) {
    var cp = PD.camp(st), u = cp.units.filter(function (x) { return x.id === id; })[0]; if (!u) return null;
    cp.units = cp.units.filter(function (x) { return x !== u; });
    u.members.forEach(function (m) { cp.bought.push({ id: cp.next++, kind: m.kind, at: Date.now(), paid: m.paid }); });
    return u;
  };

  // ------------------------------------------------------------------ the units on a ladder
  // a table at a CR, filled from the units first (his 4: "fills CR with units first, from most recently created units first"): each unit whole, the newest first, while its
  // CR fits what is left and its heads fit the floor's room; each unit once a table, never spent; the rest rolled from the DM's pot. The dial's own ladder (his 3: "their stored
  // units replace randomly assigned units on the ladder") is the same at the rung's rolled CR: the units take the place of rolled foes, the CR the same
  // (`want`, 12-02, BUILD's WHICH UNIT: the fight's own list of unit ids -- those units whole, whatever their CR against the fight's, and no others; the rest rolled to
  // what CR is left. None given, the table's pick as above)
  PD.fill = function (pk, mapId, cr8, back, want) {
    var cp = PD.camp(pk.st), room = PK.roomOn(mapId), rem = cr8, take = [], used = [];
    PD.newest(cp, back).forEach(function (u) {
      var ks = PD.unitKinds(u), c = PD.unitCR8(u);
      if (Array.isArray(want)) {
        if (want.indexOf(u.id) < 0 || !ks.length || take.length + ks.length > room || !ks.every(function (k) { return fits(k, mapId); })) return;
        take = take.concat(ks); rem = Math.max(0, rem - c); used.push(u.id); return;
      }
      if (!ks.length || c > rem || take.length + ks.length > room || !ks.every(function (k) { return fits(k, mapId); })) return;
      if (c === 0 && rem === 0) return; // (a unit of CR 0s rides with a table that has CR to fill, not on its own)
      take = take.concat(ks); rem -= c; used.push(u.id);
    });
    var rest = rem > 0 && take.length < room ? PK.roll(rem, PK.pot(pk.words(), mapId, true), room - take.length) : [];
    return { foes: take.concat(rest), mine: take.length, units: used };
  };
  Pocket.prototype.ladderFoes = function (kinds, mapId) {
    if (!this.st.dm || !PD.camp(this.st).units.length) return kinds;
    var r = PD.fill(this, mapId, PK.sum8(kinds)); if (this.st.run) { this.st.run.mine = r.mine; this.st.run.units = r.units; }
    return r.foes;
  };
  Pocket.prototype.planRung = function (run) {
    if (!run || !run.plan) return false;
    var slot = run.plan[run.trial ? 4 : run.rung - 1]; if (!slot) return false;
    var map = this.mapIds().indexOf(slot.map) >= 0 ? slot.map : this.randomMap();
    var fresh = !run.module && !(slot.runes && slot.runes.length) && (this.rerolling || !slot.foes || !slot.foes.length || map !== slot.map); // (a module's foes are its own, whatever floor: js/pocket.js startModule, 10-17) (and a laid fight is its runes -- js/runes.js, his 7 of 11-07)
    var f = fresh ? PD.fill(this, map, slot.cr8) : { foes: slot.foes.slice(), mine: slot.mine || 0, units: (slot.units || []).slice() };
    this.fightMap = run.map = map; this.foes = run.foes = f.foes; run.mine = f.mine; run.units = f.units;
    return true;
  };
  // ------------------------------------------------------------------ THE MODULES of the campaign (10-17, step C; Griz: "A DM will want to save multiple ladders (modules?)",
  // "First page ... should be the DMs units and maps, with load module or build module", "DM flag when he adds each map if he allows short rest, long rest, market visit
  // between runs of his module(ladder)"): several, each a name, up to PK.MODULE_MAX fights, each fight a floor, its CR, the foes its units made and what follows it
  // (`rest`: a short rest on, a long rest and the market off -- RULED 10-17, "4-8 yes"). c.edit is the one on BUILD. They play at the DM's table from THE CAMP's
  // LOAD MODULE (js/pocket.js PK.modules, 'table:<id>') and go out as a file to the modules folder (SAVE TO THE FOLDER)
  PD.REST0 = function () { return { short: true, long: false, market: false }; };
  PD.MODULES_MAX = 30;
  PD.module = function (st, id) { var cp = PD.camp(st); return cp.modules.filter(function (m) { return m.id === id; })[0] || null; };
  PD.editing = function (st) { var cp = PD.camp(st); return cp.edit != null ? PD.module(st, cp.edit) : null; };
  PD.newModule = function (st, name) {
    var cp = PD.camp(st); if (cp.modules.length >= PD.MODULES_MAX) return null;
    var n = 1; while (cp.modules.some(function (m) { return m.name === 'MODULE ' + n; })) n++;
    var m = { id: cp.next++, name: String(name || 'MODULE ' + n).toUpperCase().slice(0, 24), about: '', at: Date.now(), slots: [] };
    cp.modules.push(m); cp.edit = m.id; return m;
  };
  PD.copyModule = function (st, id) {
    var cp = PD.camp(st), m = PD.module(st, id); if (!m || cp.modules.length >= PD.MODULES_MAX) return null;
    var c = JSON.parse(JSON.stringify(m)); c.id = cp.next++; c.name = (m.name + ' AGAIN').slice(0, 24); c.at = Date.now(); cp.modules.push(c); return c;
  };
  PD.dropModule = function (st, id) { var cp = PD.camp(st); cp.modules = cp.modules.filter(function (m) { return m.id !== id; }); if (cp.edit === id) cp.edit = null; };
  // a fight onto the module: the floor at a CR, its units first (the ones in its other fights behind the rest -- his 'used' rule, 10-09b)
  PD.addSlot = function (pk, m, mapId, cr8) {
    if (!m || m.slots.length >= PK.MODULE_MAX) return null;
    var f = PD.fill(pk, mapId, cr8, PD.placed(m.slots)), s = { map: mapId, cr8: cr8, foes: f.foes, mine: f.mine, units: f.units, rest: PD.REST0() };
    m.slots.push(s); return s;
  };
  // a module from a file (FROM A FILE on LOAD MODULE): the campaign's to change, its maps the campaign's at no cost (they came with it)
  PD.takeModule = function (st, mod) {
    var cp = PD.camp(st); if (!mod || cp.modules.length >= PD.MODULES_MAX) return null;
    var m = { id: cp.next++, name: String(mod.name || 'A MODULE').toUpperCase().slice(0, 24), about: mod.about || '', at: Date.now(),
      slots: mod.slots.map(function (s) {
        var o = { map: s.map, cr8: PK.sum8(s.foes), foes: s.foes.slice(), mine: 0, units: [], name: s.name || null, intro: s.intro || null, rest: Object.assign(PD.REST0(), s.rest || {}) };
        // (a v2 file's runes and the party's way in, by kind: none of the campaign's units -- the ids never travel -- so each is laid as the file has it, js/runes.js)
        var RN = D.runes, rr = RN ? RN.clean(s.runes, s.map, s.foes) : null, en = RN ? RN.cleanEntry(s.entry, s.map) : null;
        if (rr) o.runes = rr.map(function (r) { r.unit = null; return r; }); if (en) o.entry = en;
        return o;
      }) };
    cp.modules.push(m); PD.camp(st); return m;
  };
  // the module as a file (PK.moduleOf reads it at any table: its villains' words build anywhere). v2 since 11-10 (the DM's runes, js/runes.js): a fight's `runes` by kind and
  // its `entry`, the party's way in -- a marker only, nothing reads `v`; a page from before them drops the two and plays the same creatures seated north, as v1
  PD.moduleFile = function (m) {
    return { game: 'DRAGONSLEEP', kind: PK.MODULE_KIND, v: 2, at: new Date().toISOString(), name: m.name, by: 'a DM', party: null, about: m.about || ('A module of ' + m.slots.length + ' fight' + (m.slots.length === 1 ? '' : 's') + '.'),
      slots: m.slots.map(function (s) {
        var o = { map: s.map, foes: s.foes.slice(), rest: Object.assign(PD.REST0(), s.rest || {}) }; if (s.name) o.name = s.name; if (s.intro) o.intro = s.intro;
        if (D.runes && s.runes && s.runes.length) o.runes = D.runes.fileRunes(s); if (s.entry) o.entry = s.entry.slice();
        return o;
      }) };
  };
  // SAVE TO THE FOLDER (10-17, the two Pocket DMs; his "re 5 - can we when DM saves module store a pointer to a folder" -- "2 yes"): written into the modules folder --
  // picked the first time, kept after (PK.folder), one allow after a restart -- where THE CAMP's LOAD MODULE reads it; without folder access, a download.
  // THE FILE BY THE MODULE'S NAME ALONE (11-03 night, Griz: "pull the timestamp off the module save so that the folder doesn't read 4 different versions of the same module, save
  // 'overwrite' warning should be handled by windows"): pocket-module-<name>.json, no stamp. In the folder a save again replaces the module's own file, and says so; a download is
  // the browser's to name (Brave writes "name (1).json" beside the old one unless its "Ask where to save each file" is on -- then Windows asks to replace it)
  PD.moduleFileName = function (m) { return 'pocket-module-' + (String(m && m.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'module') + '.json'; };
  PD.saveModule = function (pk, m) {
    m = m || PD.editing(pk.st); if (!m || !m.slots.length) return null;
    var file = PD.moduleFileName(m), text = JSON.stringify(PD.moduleFile(m), null, 1);
    var download = function () {
      try { var a = document.createElement('a'), url = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.href = url; a.download = file; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 4000); pk.say('saved ' + file + ': THE CAMP, LOAD MODULE, FROM A FILE plays it', 420); }
      catch (e) { pk.msg = { text: 'could not write the file: ' + e, t: 300, bad: true }; }
    };
    if (!PK.canFolder()) { download(); return file; }
    var h = PK.folder, got = h ? PK.folderAllowed(h, true, true).then(function (ok) { return ok ? h : PK.folderPick(); }) : PK.folderPick();
    got.then(function (fh) {
      var had = fh.getFileHandle(file).then(function () { return true; }, function () { return false; }); // (one of its name there already: the save replaces it)
      return had.then(function (was) { return PK.folderWrite(fh, file, text).then(function () { pk.say((was ? 'saved ' + m.name + ' over its file in ' : 'saved ' + m.name + ' to the folder ') + fh.name + ': THE CAMP\'s LOAD MODULE lists it', 420); }); });
    })
      .catch(function (e) { if (e && e.name === 'AbortError') { pk.say('no folder picked: nothing saved', 300); return; } pk.say('the folder would not take it (' + (e && e.message || e) + '): a download instead', 300); download(); });
    return file;
  };

  // ------------------------------------------------------------------ THE LOCATIONS (10-17, step C; Griz: "We'll need a 'locations' store that works like the monster store by tileset
  // (i.e. underground, urban, outdoors - probably matching world tile) sorted by map size. Maps chosen/bought here show up on the ladder building screen (instead of all
  // available maps)"): every floor the table deals, by its ground -- a map's own `land` where it has one, else this table (the seat's read of each floor, 10-17; a floor
  // not here goes UNDERGROUND when dark and OUTDOORS when not) -- sorted small to large by the squares one can stand on, priced by size band (RULED 10-17, "4-8 yes":
  // 50 / 100 / 200 sp). A map bought is the campaign's (c.maps); let go, its silver back. STRIKE (the random draw's) lives here since BUILD shows only maps bought
  PD.LANDS = [['underground', 'UNDERGROUND', 'caves, the king\'s road, the Warrens'], ['urban', 'URBAN', 'halls, yards, the made places'], ['outdoors', 'OUTDOORS', 'roads, hills, water, open sky']];
  PD.LAND = {
    floodstair: 'underground', pool: 'underground', drain: 'underground', cut: 'underground', siphon: 'underground', roost: 'underground', cutwalls: 'underground',
    threshold: 'underground', settling: 'underground', seamwall: 'underground', giantcamp: 'underground', trollcave: 'underground', camp: 'underground', burial: 'underground',
    grickden: 'underground', deep: 'underground', roperfork: 'underground', nest: 'underground', barricade: 'underground', breach: 'underground', lamp: 'underground',
    cavern: 'underground', causeway: 'underground', restcamp: 'underground', cistern: 'underground', lampcircle: 'underground',
    hexfloor: 'urban', yard: 'urban', greyfangpit: 'urban', edifice: 'urban', lighthouse: 'urban',
    gulch: 'outdoors', bridge: 'outdoors', bog: 'outdoors', snootroad: 'outdoors', dominionroad: 'outdoors', northroad: 'outdoors', southroad: 'outdoors', gnollhills: 'outdoors', point: 'outdoors', climbfloor: 'outdoors', // (southroad: the wagon on the Pit road by day, 11-04 -- data/maps.js)
    harvestbowl: 'urban', // (the Harvest Bowl, the Thanksgiving special's arena, 11-26 -- a built arena, beside the Hex's floor and the lighthouse; the seat's call)
    pithills: 'outdoors', // (the Pit road in the open hills, 11-24, his "roaded hills map/one without walls" for the glory-seekers -- data/maps.js)
    crawlwalls: 'outdoors' // (the Crawling Walls, 12-10, his "slap together a new map for all the wall-crawler moves to happen on into locations as well" -- a strung ravine under the sky, data/maps.js)
  };
  PD.landOf = function (id) { var d = D.MAPS[id] || {}; return d.land || PD.LAND[id] || (d.dark ? 'underground' : 'outdoors'); };
  var sizeC = {};
  PD.sizeOf = function (id) { // (the squares one can stand on, as PK.roomOn counts them)
    if (sizeC[id] != null) return sizeC[id];
    var def = D.MAPS[id], n = 0; if (!def) return 0;
    try { var m = D.iso.load(def); for (var y = 0; y < m.h; y++) for (var x = 0; x < m.w; x++) { var q = m.at(x, y); if (q && q.walk) n++; } } catch (e) { n = 0; }
    return (sizeC[id] = n);
  };
  PD.BANDS = [[150, 'SMALL', 500], [250, 'MEDIUM', 1000], [Infinity, 'LARGE', 2000]]; // (under 150 squares, under 250, the rest; the price in copper: 50 / 100 / 200 sp)
  PD.bandOf = function (id) { var n = PD.sizeOf(id); for (var i = 0; i < PD.BANDS.length; i++) if (n < PD.BANDS[i][0]) return PD.BANDS[i]; return PD.BANDS[PD.BANDS.length - 1]; };
  PD.mapPrice = function (id) { return PD.bandOf(id)[2]; };
  PD.owns = function (st, id) { return PD.camp(st).maps.some(function (x) { return x.id === id; }); };
  PD.locations = function (pk, land) {
    return pk.mapIds().filter(function (id) { return !land || PD.landOf(id) === land; }).sort(function (a, b) { return PD.sizeOf(a) - PD.sizeOf(b) || (String((D.MAPS[a] || {}).name) < String((D.MAPS[b] || {}).name) ? -1 : 1); });
  };
  PD.buyMap = function (st, id) {
    var cp = PD.camp(st), cost = PD.mapPrice(id);
    if (!D.MAPS[id]) return { ok: false, why: 'no such floor' };
    if (PD.owns(st, id)) return { ok: false, why: 'yours already' };
    if (cp.purse < cost) return { ok: false, why: 'the purse holds ' + PD.fmt(cp.purse) + ': ' + (D.MAPS[id].name || id) + ' is ' + PD.fmt(cost) };
    cp.purse -= cost; cp.maps.push({ id: id, paid: cost, at: Date.now() }); return { ok: true };
  };
  PD.letGoMap = function (st, id) {
    var cp = PD.camp(st), r = cp.maps.filter(function (x) { return x.id === id; })[0]; if (!r) return null;
    if (cp.modules.some(function (m) { return m.slots.some(function (s) { return s.map === id; }); })) return { ok: false, why: 'a module of yours stands on it: take its fight off first' };
    cp.maps = cp.maps.filter(function (x) { return x !== r; }); cp.purse += r.paid || 0; return { ok: true, back: r.paid || 0 };
  };
  PD.myMaps = function (pk) { var cp = PD.camp(pk.st), ids = pk.mapIds(); return cp.maps.map(function (x) { return x.id; }).filter(function (id) { return ids.indexOf(id) >= 0; }).sort(function (a, b) { var la = PD.landOf(a), lb = PD.landOf(b); return la !== lb ? (la < lb ? -1 : 1) : PD.sizeOf(a) - PD.sizeOf(b); }); };

  // ------------------------------------------------------------------ THE VILLAINS of a class: what THE MARKS and MAKE put on THE VILLAINS' shelf, each at a level (its CR, PK.levelCR)
  // a stock card marked (st.camp.marks) at the level the shelf's arrows set (c.vlvl, the card's own lowest at first); a made one -- MAKE's, or one of the roster marked
  // -- at its own (EDIT it in the maker for another)
  PD.stockName = function (w) { var n = NPC.NAMED[w], h = DS.DATA.heroes && DS.DATA.heroes[w]; return (n && n.name) || (h && h.name) || (w.charAt(0).toUpperCase() + w.slice(1)); }; // (Ingrith's register names her nowhere else)
  PD.villainRows = function (st) {
    var cp = PD.camp(st), out = [];
    PK.STOCK.forEach(function (s) {
      if (s.king || !cp.marks[s.w]) return;
      var hi = Math.min(s.hi || 12, 12), L = Math.max(s.lo, Math.min(hi, cp.vlvl[s.w] || Math.max(s.lo, 5)));
      var sp = null; try { sp = NPC.spec(s.w + ':' + L); } catch (e) { sp = null; } if (!sp) return;
      out.push({ key: 'w:' + s.w, w: s.w, word: s.w + ':' + L, lvl: L, lo: s.lo, hi: hi, name: PD.stockName(s.w), cls: sp.cls || (DS.DATA.heroes[sp.hero] || {}).cls, mark: cp.marks[s.w], tag: 'MARKED' });
    });
    st.roster.forEach(function (c, i) {
      if (!c.dm && !c.mark) return;
      out.push({ key: 'c:' + i, i: i, word: c.code, lvl: c.lvl, name: c.name, cls: c.cls, mark: c.mark || 'villain', tag: c.dm ? 'MADE' : 'MARKED' });
    });
    return out;
  };
  PD.MARKS = [null, 'villain', 'only'];
  PD.markWord = function (m) { return m === 'only' ? 'VILLAIN ONLY' : m === 'villain' ? 'VILLAIN' : '--'; };
  PD.setMark = function (st, e, m) { var cp = PD.camp(st); if (e.kind === 'custom') { var c = st.roster[e.i]; if (!c) return; if (m) c.mark = m; else delete c.mark; } else if (m) cp.marks[e.w] = m; else delete cp.marks[e.w]; };
  Pocket.prototype.makeVillain = function (i) { var rec = i != null ? this.st.roster[i] : null; this.makeNew(-1, rec, i != null ? i : null); this.mk.villain = true; };
  // what a ladder fight pays the DM (his: "double the CR of the ladder encounter for each fight on the ladder"): won or lost, twice the table's CR in silver
  Pocket.prototype.afterFight = function (res, run, info) {
    if (!this.st.dm || !run || (res !== 'won' && res !== 'lost')) return;
    var cp = PD.camp(this.st), pay = PK.sum8(info.kinds) * PD.CP8 * 2, now = Date.now();
    cp.purse += pay;
    // the units that fought go to the back of the line, in the order they stood (his "treat it as 'used' or 'purchased last'")
    var last = cp.units.reduce(function (n, x) { return x.ord != null && x.ord > n ? x.ord : n; }, -1);
    (run.units || []).forEach(function (id, i) { var u = cp.units.filter(function (x) { return x.id === id; })[0]; if (u) { u.usedAt = now + i; if (u.ord != null) u.ord = last + 1 + i; } }); // (in an order set by hand, to its back: 12-02)
    if (this.result) (this.result.lines = this.result.lines || []).push('The DM\'s purse: +' + PD.fmt(pay) + ' (twice the table\'s CR) -- ' + PD.fmt(cp.purse) + ' now');
  };

  // ------------------------------------------------------------------ the knobs (the class floor's, js/classes.js D.npcFight: &fly &legend &breath= &dark)
  var BREATHS = [null, 'cold', 'fire', 'lightning', 'stone'], DARKS = [null, true, false];
  Pocket.prototype.knobs = function () { if (!this.st.dm) return null; var k = this.st.knobs = this.st.knobs || {}; return { fly: !!k.fly, legend: !!k.legend, breath: k.breath || null, dark: k.dark === true ? true : k.dark === false ? false : null }; };
  Pocket.prototype.drawKnobs = function (ctx) {
    if (!this.st.dm) return;
    var self = this, k = this.st.knobs = this.st.knobs || {}, y = 184, step = function (list, v) { var i = list.indexOf(v === undefined ? null : v); return list[(i + 1) % list.length]; };
    var set = function (key, v) { k[key] = v; self.keep(); };
    this.btn(ctx, 'PARTY FLIES: ' + (k.fly ? 'ON' : 'OFF'), 60, y, 92, 13, function () { set('fly', !k.fly); }, { on: !!k.fly, small: true });
    this.btn(ctx, 'LEGENDARY FOE: ' + (k.legend ? 'ON' : 'OFF'), 156, y, 108, 13, function () { set('legend', !k.legend); }, { on: !!k.legend, small: true });
    this.btn(ctx, 'BREATH: ' + (k.breath ? k.breath.toUpperCase() : 'NONE'), 268, y, 92, 13, function () { set('breath', step(BREATHS, k.breath || null)); }, { on: !!k.breath, small: true });
    this.btn(ctx, 'DARK: ' + (k.dark === true ? 'ON' : k.dark === false ? 'OFF' : 'THE MAP\'S'), 364, y, 96, 13, function () { set('dark', step(DARKS, k.dark === true || k.dark === false ? k.dark : null)); }, { on: k.dark != null, small: true });
  };

  // ------------------------------------------------------------------ the door: the high seat, the right lamp, the left lamp (js/pocket.js drawHall draws them)
  var THRONE = [218, 54, 262, 122], RLAMP = [322, 80, 340, 108], LLAMP = [140, 80, 158, 108], ORDER = ['throne', 'right', 'left'];
  function inR(r, m) { return m.x >= r[0] && m.x < r[2] && m.y >= r[1] && m.y < r[3]; }
  Pocket.prototype.titleClick = function () {
    var m = I.mouse; if (!m.click || !m.inside) return false;
    var what = inR(THRONE, m) ? 'throne' : inR(RLAMP, m) ? 'right' : inR(LLAMP, m) ? 'left' : null;
    if (!what) { this.seq = 0; return false; } // (a click anywhere else breaks it -- a button's click still goes to the button)
    this.flare = { what: what, t: this.t };
    if (what === ORDER[this.seq || 0]) { this.seq = (this.seq || 0) + 1; if (this.seq === 3) { this.seq = 0; PD.toggle(this); } }
    else this.seq = what === 'throne' ? 1 : 0;
    return true;
  };
  PD.toggle = function (pk) {
    pk.st.dm = !pk.st.dm; if (pk.st.dm) PD.camp(pk.st);
    pk.cache = {}; pk.keep();
    PD.egg(pk, pk.st.dm ? 'dm' : 'release');
  };
  Pocket.prototype.drawTitleDM = function (ctx) {
    var self = this, f = this.flare, dt = f ? this.t - f.t : 99;
    if (dt < 24) { // (each of the three answers a click: a lamp flares, the high seat glints -- nothing says which order)
      var a = 1 - dt / 24;
      if (f.what === 'throne') { ctx.strokeStyle = 'rgba(248,214,122,' + a + ')'; ctx.strokeRect(220.5, 53.5, 39, 71); }
      else { var lx = f.what === 'right' ? 330 : 150; ctx.fillStyle = 'rgba(255,226,140,' + (a * 0.45) + ')'; ctx.fillRect(lx - 12, 82, 25, 26); ctx.fillStyle = 'rgba(255,248,214,' + a + ')'; ctx.fillRect(lx - 2, 90, 5, 9); }
    }
    if (!this.st.dm) return;
    var cp = PD.camp(this.st), x = 22, w = 110, y = 120;
    this.btn(ctx, 'CAMPAIGN', x, y, w, 18, function () { self.go('camp'); }, { pri: true }); // (DOORS stands in the right column on both tables since 10-17)
    D.text(ctx, '{y}' + PD.fmt(cp.purse) + '{/}  ' + cp.units.length + ' unit' + (cp.units.length === 1 ? '' : 's') + (cp.bought.length ? ' {g}+' + cp.bought.length + '{/}' : ''), x + w / 2, y + 22, P('bone', 1), 'center');
  };

  // ------------------------------------------------------------------ THE PICK BEHIND THE PAGE (11-05; the lane's 11-03 night item 3, RULED 11-03 night -- Griz: "Should be able to select
  // items - and selecting items should load them as the background image (location/monster) - discuss"; on the lean, "re the pocket DM items - for the beasts drawn in the background,
  // it should cycle through special attack animations and show the 'infocard' (at least the same as 'inspect') on the right side"; 11-05, "in monster shops you can highlight/select
  // (other than buy button) and it replaces the background with a gallery of the monster and show's it statbloc/inspect card, with similar notion of background preview version for
  // locations"): in a shop, THE VILLAINS and THE LOCATIONS the row the cursor is on -- the keys', the pad's, the mouse over it, a click on the row (its BUY still buys) -- is the pick,
  // and stays the pick when the cursor leaves the list (a page's first row at first). A creature picked stands behind the page, dimmed, playing its rows one after another -- its
  // blows and its specials, as the row gallery has them (js/show.js SH.wanted), an idle between -- with the grid's own inspect card on the right (js/ui.js UI.inspect); a location
  // picked is its floor as the grid draws it (js/iso.js), dimmed behind the list
  PD.PICK = { alpha: 0.78, floor: 0.6, veil: 'rgba(6,5,12,.5)', zoom: 1, tall: 124, idle: 45, card: 178, cx: 386, foot: 222 }; // (the seat's calls: a half veil over the hall; the figure on the right under its card -- beside the list, not under its words -- about 124 px tall at most and a little dimmed; a floor at 0.6 under the whole list; 3/4 s of idle between rows; the card 178 px at most)
  // the pick of a list: rows [{ word, b: [the row's buttons] }] as drawn; the cursor on one makes it the pick (pickT: when, for its rows to start from the first)
  PD.pickRows = function (pk, key, rows) {
    var k = pk.ksel, at = null, picks = pk.picks = pk.picks || {};
    rows.forEach(function (r) { if (r.b.indexOf(k) >= 0) at = r.word; });
    if (at == null && picks[key] == null && rows.length) at = rows[0].word;
    if (at != null && picks[key] !== at) { picks[key] = at; pk.pickT = pk.t; }
    return picks[key] == null ? null : picks[key];
  };
  PD.setPick = function (pk, key, word) { (pk.picks = pk.picks || {})[key] = word; pk.pickT = pk.t; }; // (a click, or E, on the row: picked again, its rows from the first)
  PD.picked = function (pk, key) { return pk.picks && pk.picks[key] != null ? pk.picks[key] : null; };
  // a creature as the grid would field it (js/battle.js makeFoe, or js/classes.js NPC.build for a villain's word), once a word: the card reads it and its sheet is drawn
  var unitC = {}, benchB = null;
  PD.unitFor = function (word) {
    if (unitC[word] !== undefined) return unitC[word];
    var u = null;
    try {
      if (!benchB) benchB = { o: { pocket: true }, fight: null, isStory: function () { return false; }, makeFoe0: D.Battle.prototype.makeFoe0 }; // (a fight of none: the Pocket DM's reading, never the story's)
      u = (NPC && NPC.build ? NPC.build(word, 5, 'foe', { id: 'pick' }) : null) || (D.FOES[word] ? D.Battle.prototype.makeFoe.call(benchB, { id: 'pick', kind: word }) : null);
    } catch (e) { u = null; }
    if (u) { u.conds = u.conds || {}; u.side = 'foe'; }
    return (unitC[word] = u);
  };
  // its rows to play: the gallery's, less the walks, the waits and the falls (the seat's call: what it does, not how it moves)
  var NOT_SHOWN = { idle: 1, walk: 1, run: 1, slither: 1, fly: 1, roost: 1, braid: 1, still: 1, sit: 1, rofl: 1, climb: 1, hurt: 1, prone: 1, flinch: 1 };
  var rowsC = {};
  PD.pickRowsOf = function (u) {
    var sh = u && u.sheet; if (!sh || !D.SHEETS || !D.SHEETS[sh]) return [];
    if (rowsC[sh + '|' + u.kind]) return rowsC[sh + '|' + u.kind];
    var all = D.show && D.show.wanted ? D.show.wanted(sh, u.kind) : Object.keys(D.SHEETS[sh].anims);
    return (rowsC[sh + '|' + u.kind] = all.filter(function (r) { return !NOT_SHOWN[r] && !!D.spr.anim(sh, r); }));
  };
  // which row plays t frames after the pick, and how far in: each row once, an idle between (only an idle where it has no other)
  PD.pickBeat = function (u, t) {
    var sh = u.sheet, S = D.spr, seq = [];
    PD.pickRowsOf(u).forEach(function (r) { seq.push([r, Math.max(24, S.duration(sh, r))]); seq.push(['idle', PD.PICK.idle]); });
    if (!seq.length) seq = [['idle', 600]];
    var T = seq.reduce(function (n, s) { return n + s[1]; }, 0), tt = ((t % T) + T) % T, i = 0;
    while (i < seq.length - 1 && tt >= seq[i][1]) { tt -= seq[i][1]; i++; }
    return { row: seq[i][0], t: tt, n: PD.pickRowsOf(u).length };
  };
  PD.drawCreature = function (ctx, u, t, cx, foot) {
    var sh = u && u.sheet, S = D.spr; if (!sh || !D.SHEETS || !D.SHEETS[sh]) return null;
    var sd = D.SHEETS[sh], fw = sd.fw || 64, ax = sd.ax != null ? sd.ax : fw / 2;
    // ONE ZOOM FOR EVERY FIGURE, THE GRID'S OWN (12-02, the rework's piece D; Griz, 11-27, on the Thug and the Hired Blade: "they're both chibi heads and it was weird they
    // were shown at different zoom levels"; 11-28, "the gnoll zoom looks good, and looks like large will be obviously large at that zoom"): till then the zoom was a whole
    // number picked from the sheet's height, floor(124 / top) -- the Thug at 2 and the Hired Blade at 1, the line between them at 62 px. Now 1 for all, as a fight draws them
    var bt = PD.pickBeat(u, t), k = PD.PICK.zoom;
    cx = Math.min(cx, D.W - 2 - (fw - ax) * k); // (its frame inside the screen's right edge)
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(cx), Math.round(foot)); ctx.scale(k, k);
    S.draw(ctx, sh, bt.row, 1, bt.t, 0, 0, { alpha: PD.PICK.alpha, once: bt.row !== 'idle' }); // (facing SW, toward the list; a sheet still on its way is fetched by S.draw and drawn when it lands)
    ctx.restore();
    return bt;
  };
  // a floor's picture: the map as the grid bakes and draws it, at its own size, once a map (eight kept); the grid's camera put back as it was
  var picC = {}, picN = [];
  PD.floorPic = function (id) {
    if (picC[id] !== undefined) return picC[id];
    var def = D.MAPS[id], IS = D.iso, out = null; if (!def || !IS || !IS.load || !IS.draw) return null;
    var keep = { map: IS.map, x: IS.cam.x, y: IS.cam.y, zoom: IS.zoom, inWorld: IS.inWorld };
    try {
      var m = IS.load(def), b = m.bake;
      if (b && b.canvas && !b.paged) {
        var pad = 110, W = b.canvas.width, H = b.canvas.height + pad, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        var cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
        IS.inWorld = true; IS.zoom = Math.min(D.W / W, D.H / H); // (the world's way of drawing: unscaled, the view as big as the picture, so nothing in it is culled)
        IS.cam.x = b.x + D.W / IS.zoom / 2; IS.cam.y = b.y - pad + D.H / IS.zoom / 2;
        IS.draw(cx, [], null);
        out = PD.cropPic(cv);
      }
    } catch (e) { out = null; }
    finally { IS.map = keep.map; IS.cam.x = keep.x; IS.cam.y = keep.y; IS.zoom = keep.zoom; IS.inWorld = keep.inWorld; }
    picC[id] = out; picN.push(id); if (picN.length > 8) delete picC[picN.shift()];
    return out;
  };
  // the picture cut to what is drawn in it (the bake leaves room round a floor for its heights and walls)
  PD.cropPic = function (cv) {
    var W = cv.width, H = cv.height, px = cv.getContext('2d').getImageData(0, 0, W, H).data, x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (var y = 0; y < H; y += 2) for (var x = 0; x < W; x += 2) if (px[(y * W + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(W - 1, x1 + 2); y1 = Math.min(H - 1, y1 + 2);
    var out = document.createElement('canvas'); out.width = x1 - x0 + 1; out.height = y1 - y0 + 1; out.getContext('2d').drawImage(cv, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
    return out;
  };
  PD.drawFloor = function (ctx, id) {
    var pic = PD.floorPic(id); if (!pic) return false;
    var aw = D.W - 8, ah = D.H - 34, s = Math.min(aw / pic.width, ah / pic.height); if (s >= 1) s = Math.floor(s);
    var w = Math.round(pic.width * s), h = Math.round(pic.height * s);
    ctx.save(); ctx.globalAlpha = PD.PICK.floor; ctx.imageSmoothingEnabled = s < 1; ctx.drawImage(pic, Math.round((D.W - w) / 2), 30 + Math.round((ah - h) / 2), w, h); ctx.restore();
    return true;
  };
  // behind the page: the veil, then the pick (a creature, or with `floor` a map); its card on the right after the list (pickCard)
  PD.backdrop = function (pk, ctx, key, floor) {
    var w = PD.picked(pk, key); if (w == null) return;
    ctx.fillStyle = PD.PICK.veil; ctx.fillRect(0, 0, D.W, D.H);
    if (floor) PD.drawFloor(ctx, w);
    else { var u = PD.unitFor(w); if (u) pk.pickPlay = PD.drawCreature(ctx, u, pk.t - (pk.pickT || 0), PD.PICK.cx, PD.PICK.foot); }
  };
  PD.pickCard = function (pk, ctx, key, tag) {
    var w = PD.picked(pk, key), u = w != null ? PD.unitFor(w) : null; if (!u || !D.ui || !D.ui.inspect) return null;
    var r = D.ui.inspect(ctx, u, { right: 6, y: 32, w: PD.PICK.card, max: 19 }), bt = pk.pickPlay;
    var say = [tag || '', bt && bt.n ? '{g}playing{/} ' + String(bt.row).toUpperCase() : bt ? '{g}no blow of its own drawn{/}' : ''].filter(Boolean).join('  ·  ');
    if (r && say) D.text(ctx, say, r.x + r.w - 4, r.y + r.h + 3, P('stone', 5), 'right');
    return r;
  };

  // ------------------------------------------------------------------ the screens: the campaign, the shops, a shop, the villains, the marks, the units, the locations, the modules,
  // the builder, the doors, the notes
  var BACKTO = { camp: 'title', doors: 'title', shops: 'camp', units: 'camp', build: 'camp', locations: 'camp', dmmods: 'camp', shop: 'shops', villains: 'shops', marks: 'villains', feedback: 'doors' };
  Pocket.prototype.backMore = function (s) {
    if (!BACKTO[s]) return false;
    if (s === 'build' && this.naming) { this.naming = false; this.dropField(); return true; } // (X from the name's field lets the field go, not the builder)
    if (s === 'build' && this.unitPick != null) { this.unitPick = null; this.scroll = 0; return true; } // (X from WHICH UNIT is BUILD's maps again: 12-02)
    if (s === 'units' && this.unitsTab === 'unbound') { this.toUnits('bound'); return true; } // (UNBOUND is a page of THE UNITS: back to YOUR BINDINGS, its landing page -- 12-02)
    this.keep(); this.go(BACKTO[s]); return true; // (USEFULS till 10-17 for the notes; THE CAMPAIGN's own pages back to it, a shop's to THE SHOPS since 10-17)
  };
  Pocket.prototype.scrolls = function (s) { return ['shop', 'units', 'build', 'doors', 'locations', 'villains', 'marks', 'dmmods'].indexOf(s) >= 0; };
  Pocket.prototype.drawMore = function (ctx, s) {
    if (s === 'camp') this.drawCamp(ctx);
    else if (s === 'shops') this.drawShops(ctx);
    else if (s === 'shop') this.drawShop(ctx);
    else if (s === 'villains') this.drawVillains(ctx);
    else if (s === 'marks') this.drawMarks(ctx);
    else if (s === 'units') this.drawUnits(ctx);
    else if (s === 'locations') this.drawLocations(ctx);
    else if (s === 'dmmods') this.drawDmMods(ctx);
    else if (s === 'build') this.drawBuild(ctx);
    else if (s === 'doors') this.drawDoors(ctx);
    else if (s === 'feedback') this.drawFeedback(ctx);
  };
  function head(ctx, title, sub) {
    ctx.save(); ctx.translate(D.W / 2, 6); ctx.scale(2, 2); D.text(ctx, title, 0, 0, P('gold', 4), 'center'); ctx.restore();
    if (sub) D.text(ctx, sub, D.W / 2, 24, P('silver', 5), 'center');
  }
  function panel(ctx, x, y, w, h) { ctx.fillStyle = 'rgba(14,12,24,.84)'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = P('stone', 3); ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); }
  function crOf(kind) { return String((PK.foe(kind) || {}).cr || '?'); }
  function nameOf(kind) { var f = PK.foe(kind) || {}; return (f.name || kind) + (f.shelfTag ? ' (' + f.shelfTag + ')' : ''); } // (a receipt reads as its shelf row does: 11-27)
  // A SHELF ROW'S NAME (11-27, Griz, on three rows all reading "Gnoll (Longbow)": "Good to fix the duplicate shop labels"): a kind with a `shelfTag` (data/foes.js: a
  // clan's look, a woman of the band) reads "Name (tag)"; two untagged kinds of one name are told apart by their last blow, as before (the trooper and the crossbow)
  PD.shelfLabels = function (list) {
    var n = {}, out = {};
    list.forEach(function (k) { var f = D.FOES[k]; if (!f.shelfTag) n[f.name] = (n[f.name] || 0) + 1; });
    list.forEach(function (k) {
      var f = D.FOES[k], a = f.attacks && f.attacks[Object.keys(f.attacks).slice(-1)[0]]; // (its LAST blow: both troopers' first is the spear -- 11-12)
      out[k] = f.shelfTag ? f.name + ' (' + f.shelfTag + ')' : n[f.name] > 1 && a ? f.name + ' (' + a.name + ')' : f.name;
    });
    return out;
  };
  function cut(s, w) { s = String(s); if (D.textWidth(s) <= w) return s; while (s.length > 1 && D.textWidth(s + '..') > w) s = s.slice(0, -1); return s + '..'; }
  function clsOf(c) { return c && DS.R.CLASSES[c] ? DS.R.CLASSES[c].name : ''; }
  PD.shopById = function (id) { return PD.SHOPS.filter(function (s) { return s.id === id; })[0] || null; };
  Pocket.prototype.toShop = function (id) { this.shop = id; this.scroll = 0; this.go(id === 'villains' ? 'villains' : 'shop'); };

  // THE CAMPAIGN, the first page (10-17, step C; Griz: "First page (currently when DM clicks 'campaign') should be the DMs units and maps, with load module or build
  // module - or clicking a button near their units and maps where they can buy and add more to their campaign without starting to build a module"): the purse; your
  // units with THE SHOPS and THE UNITS beside them; your maps with THE LOCATIONS; your modules with BUILD MODULE and LOAD MODULE; the campaign's file
  Pocket.prototype.drawCamp = function (ctx) {
    var self = this, st = this.st, cp = PD.camp(st);
    head(ctx, 'THE CAMPAIGN', 'your units and your maps, then your modules · CR in silver: 100 sp a CR');
    ctx.save(); ctx.translate(20, 34); ctx.scale(2, 2); D.text(ctx, PD.fmt(cp.purse), 0, 0, P('gold', 4)); ctx.restore();
    D.text(ctx, 'the purse · a fight of yours played here pays twice its CR in silver, won or lost', 20, 52, P('stone', 5));
    var ty = 64, ph = 92, lx = 16, lw = 218, us = PD.newest(cp), nb = cp.bought.length;
    panel(ctx, lx, ty, lw, ph);
    D.text(ctx, '{y}YOUR UNITS{/}  ' + us.length + (nb ? '  {g}+' + nb + ' receipt' + (nb === 1 ? '' : 's') + ' to bind{/}' : ''), lx + 6, ty + 5, P('bone', 1));
    us.slice(0, 5).forEach(function (u, i) { D.text(ctx, cut(PD.unitName(u), lw - 56), lx + 6, ty + 17 + i * 10, P('bone', 1)); D.text(ctx, 'CR ' + PK.fmt8(PD.unitCR8(u)), lx + lw - 6, ty + 17 + i * 10, P('gold', 4), 'right'); });
    if (!us.length) D.text(ctx, nb ? 'bind your receipts into a unit: THE UNITS' : 'none yet: buy in THE SHOPS, then bind', lx + 6, ty + 17, P('stone', 5));
    else if (us.length > 5) D.text(ctx, '{g}and ' + (us.length - 5) + ' more{/}', lx + 6, ty + 67, P('stone', 5));
    this.btn(ctx, 'THE SHOPS', lx + 6, ty + 74, 100, 14, function () { self.go('shops'); }, { pri: true });
    this.unitsBtn(ctx, lx + 112, ty + 74, 100, 14);
    var rx = 246, rw = D.W - rx - 16, mine = PD.myMaps(this);
    panel(ctx, rx, ty, rw, ph);
    D.text(ctx, '{y}YOUR MAPS{/}  ' + mine.length, rx + 6, ty + 5, P('bone', 1));
    mine.slice(0, 5).forEach(function (id, i) { D.text(ctx, cut((D.MAPS[id] || {}).name || id, rw - 92), rx + 6, ty + 17 + i * 10, P('bone', 1)); D.text(ctx, '{g}' + PD.landOf(id).toUpperCase() + '{/}', rx + rw - 6, ty + 17 + i * 10, P('stone', 5), 'right'); });
    if (!mine.length) D.text(ctx, 'none yet: THE LOCATIONS sells them', rx + 6, ty + 17, P('stone', 5));
    else if (mine.length > 5) D.text(ctx, '{g}and ' + (mine.length - 5) + ' more{/}', rx + 6, ty + 67, P('stone', 5));
    this.btn(ctx, 'THE LOCATIONS', rx + 6, ty + 74, 112, 14, function () { self.scroll = 0; self.go('locations'); }, { pri: true });
    // the modules, the newest first
    var my = 162, mods = cp.modules.slice().sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
    panel(ctx, 16, my, D.W - 32, 66);
    D.text(ctx, '{y}YOUR MODULES{/}  ' + mods.length + '  {g}play one from THE CAMP\'s LOAD MODULE: with DM mode on it pays this purse{/}', 22, my + 5, P('bone', 1));
    mods.slice(0, 4).forEach(function (m, i) {
      self.btn(ctx, cut(m.name, 150) + '  {g}' + m.slots.length + ' fight' + (m.slots.length === 1 ? '' : 's') + '{/}', 22 + (i % 2) * 220, my + 17 + Math.floor(i / 2) * 14, 212, 12, function () { cp.edit = m.id; self.scroll = 0; self.keep(); self.go('build'); }, { small: true });
    });
    if (!mods.length) D.text(ctx, 'none yet: BUILD MODULE -- a fight a map, your units first', 22, my + 19, P('stone', 5));
    this.btn(ctx, 'BUILD MODULE', 22, my + 47, 120, 14, function () { var m = PD.newModule(st); if (!m) { D.sfx('error'); self.say(PD.MODULES_MAX + ' modules already: let one go on YOUR MODULES', 300); return; } self.scroll = 0; self.keep(); self.go('build'); }, { pri: true });
    this.btn(ctx, 'YOUR MODULES', 148, my + 47, 110, 14, function () { /* ("LOAD MODULE" till 12-02: that name is THE CAMP's alone, where a module is played) */ self.scroll = 0; self.go('dmmods'); });
    if (mods.length > 4) D.text(ctx, '{g}and ' + (mods.length - 4) + ' more on YOUR MODULES{/}', 266, my + 51, P('stone', 5));
    this.btn(ctx, 'BACK', 20, 236, 60, 15, function () { self.back(); });
    this.btn(ctx, 'SAVE CAMPAIGN', 88, 236, 114, 15, function () { self.saveTable(); });
    this.btn(ctx, 'LOAD CAMPAIGN', 208, 236, 114, 15, function () { self.loadTable(); });
    if (st.run) D.text(ctx, '{o}under way: ' + (st.run.module ? cut(st.run.module.name, 80) + ', fight ' + st.run.rung : st.run.trial ? 'the trial' : 'rung ' + st.run.rung) + '{/}', D.W - 20, 240, P('fire', 1), 'right');
  };

  // THE SHOPS: the six, an icon each (THE VILLAINS the sixth since 10-17)
  Pocket.prototype.drawShops = function (ctx) {
    var self = this, cp = PD.camp(this.st), tw = 70, gap = 6, x0 = Math.round((D.W - (PD.SHOPS.length * tw + (PD.SHOPS.length - 1) * gap)) / 2), ty = 46, th = 50, hov = null;
    head(ctx, 'THE SHOPS', 'creatures by kind, priced top to bottom · CR in silver: 100 sp a CR · the purse ' + PD.fmt(cp.purse));
    PD.SHOPS.forEach(function (sh, i) {
      var x = x0 + i * (tw + gap), n = sh.id === 'villains' ? PD.shelf(sh).length + PD.villainRows(self.st).length : PD.shelf(sh).length;
      var b = self.btn(ctx, '', x, ty, tw, th, function () { self.toShop(sh.id); }); if (self.btns.length - 1 === self.ksel) hov = sh;
      ctx.drawImage(icon(sh.icon), 0, 0, 12, 12, x + tw / 2 - 12, ty + 5, 24, 24);
      var lines = sh.id === 'etc' ? ['ABERRATIONS,', 'OOZES, ETC.'] : [sh.name];
      lines.forEach(function (l, j) { D.text(ctx, l, x + tw / 2, ty + 34 + j * 8 - (lines.length - 1) * 4, P('bone', 2), 'center'); });
      D.text(ctx, '{g}' + n + '{/}', x + tw - 4, ty + 3, P('stone', 5), 'right');
      return b;
    });
    D.text(ctx, hov ? '{y}' + hov.name + '{/}: ' + hov.sub : 'a purchase is a receipt; receipts bound on THE UNITS are one unit, at their CRs summed', D.W / 2, ty + th + 10, P('bone', 1), 'center');
    D.text(ctx, '{y}THE RECEIPTS{/}  ' + cp.bought.length + ' to bind  ·  {y}THE UNITS{/}  ' + cp.units.length, D.W / 2, ty + th + 26, P('bone', 1), 'center');
    this.btn(ctx, 'BACK', 20, 236, 60, 15, function () { self.back(); });
    this.unitsBtn(ctx);
    this.btn(ctx, 'THE LOCATIONS', D.W - 130, 236, 110, 15, function () { self.scroll = 0; self.go('locations'); });
  };

  // THE VILLAINS (10-17, step C): the story's named, and yours -- a stock card marked on THE MARKS at the level its arrows set, one of your own marked, one MAKE made
  Pocket.prototype.drawVillains = function (ctx) {
    var self = this, st = this.st, cp = PD.camp(st), sh = PD.shopById('villains'), per = 11;
    var rows = PD.villainRows(st).map(function (v) { return { v: v, word: v.word }; }).concat(PD.shelf(sh, 'cheap').map(function (k) { return { story: true, word: k }; }));
    var pkey = 'villains';
    PD.backdrop(this, ctx, pkey); // (the row picked, behind the page: 11-05)
    head(ctx, 'VILLAINS', 'yours first, then the story\'s named · a villain of a class at its level\'s CR · the purse ' + PD.fmt(cp.purse));
    ctx.drawImage(icon('crown'), 0, 0, 12, 12, 14, 4, 24, 24);
    var from = Math.min(this.scroll, Math.max(0, rows.length - per)); this.scroll = from;
    var have = {}; cp.bought.forEach(function (r) { have[r.kind] = (have[r.kind] || 0) + 1; }); cp.units.forEach(function (u) { PD.unitKinds(u).forEach(function (k) { have[k] = (have[k] || 0) + 1; }); });
    // (the columns closer since 11-05: the picked villain's card stands on the right, past 290 -- its STORY / MARKED / MADE under the card, a made one's EDIT on the bar)
    D.text(ctx, '{g}price{/}', 14, 34, P('stone', 5)); D.text(ctx, '{g}villain{/}', 112, 34, P('stone', 5)); D.text(ctx, '{g}level{/}', 196, 34, P('stone', 5)); D.text(ctx, '{g}CR{/}', 256, 34, P('stone', 5)); D.text(ctx, '{g}yours{/}', 274, 34, P('stone', 5));
    var b0 = this.btns.length, prow = [], pw = PD.picked(this, pkey), pr = null;
    rows.slice(from, from + per).forEach(function (r, i) {
      var yy = 44 + i * 16, k = r.word, cost = PD.price(k), f = PK.foe(k) || { name: k }, v = r.v, at = self.btns.length;
      self.btn(ctx, 'BUY  ' + PD.fmt(cost), 14, yy, 92, 13, function () {
        var res = PD.buy(st, k);
        if (res.ok) { self.keep(); self.say('bought ' + f.name + ' for ' + PD.fmt(cost) + ' -- ' + PD.fmt(PD.camp(st).purse) + ' left; bind it on THE UNITS', 240); }
        else { D.sfx('error'); self.say(res.why, 300); }
      }, { small: true, dis: cp.purse < cost, why: 'the purse holds ' + PD.fmt(cp.purse) + ': a fight of yours pays twice its CR' });
      self.btn(ctx, '', 108, yy, 84, 13, function () { PD.setPick(self, pkey, k); }, { ghost: true, on: pw === k }); // (the row's name: the pick -- its BUY still buys, its arrows still level)
      D.text(ctx, cut(v ? v.name : f.name, 80), 112, yy + 3, pw === k ? P('gold', 4) : r.story ? P('bone', 1) : P('gold', 3));
      if (v && v.w) { // (a stock card: its level by the arrows)
        self.btn(ctx, '<', 194, yy, 13, 13, function () { cp.vlvl[v.w] = Math.max(v.lo, v.lvl - 1); self.keep(); }, { small: true, dis: v.lvl <= v.lo });
        D.text(ctx, clsOf(v.cls).slice(0, 3).toUpperCase() + ' ' + v.lvl, 222, yy + 3, P('bone', 1), 'center');
        self.btn(ctx, '>', 237, yy, 13, 13, function () { cp.vlvl[v.w] = Math.min(v.hi, v.lvl + 1); self.keep(); }, { small: true, dis: v.lvl >= v.hi });
      } else if (v) D.text(ctx, cut(clsOf(v.cls).slice(0, 3).toUpperCase() + ' ' + v.lvl, 56), 196, yy + 3, P('bone', 1));
      else D.text(ctx, '{g}' + cut(f.type || '', 56) + '{/}', 196, yy + 3, P('stone', 5));
      D.text(ctx, crOf(k), 256, yy + 3, P('gold', 4));
      if (have[k]) D.text(ctx, '{n}' + have[k] + '{/}', 278, yy + 3, P('moss', 2));
      prow.push({ word: k, b: self.btns.slice(at).map(function (b, j) { return at + j; }) });
      if (k === pw) pr = r;
    });
    if (!PD.villainRows(st).length) D.text(ctx, '{g}none of your own yet: MAKE A VILLAIN, or mark one on THE MARKS{/}', 150, 44 + Math.min(per, rows.length) * 16 + 4, P('stone', 5), 'center');
    this.listRows(b0, 44, 16, rows.length, per, from); // (the arrows scroll every list, js/pocket.js listRows: 10-27)
    var pwN = PD.pickRows(this, pkey, prow); if (pwN !== pw) { pr = rows.filter(function (r) { return r.word === pwN; })[0] || null; }
    PD.pickCard(this, ctx, pkey, pr ? '{g}' + (pr.story ? 'THE STORY\'S' : pr.v.mark === 'only' ? 'VILLAIN ONLY' : pr.v.tag === 'MADE' ? 'MADE HERE' : 'MARKED') + '{/}' : '');
    this.pager(ctx, 14, 222, rows.length, per, from); // (^ v under every list, js/pocket.js pager: 10-27)
    this.btn(ctx, 'BACK', 20, 236, 60, 15, function () { self.back(); });
    this.unitsBtn(ctx);
    this.btn(ctx, 'MAKE A VILLAIN', 222, 236, 104, 15, function () { self.makeVillain(null); }, { pri: true });
    this.btn(ctx, 'THE MARKS', 330, 236, 80, 15, function () { self.scroll = 0; self.go('marks'); });
    var ed = pr && pr.v && pr.v.i != null ? pr.v : null; // (EDIT, the maker on the one picked -- its level, its gear, its spells -- where it is one of yours: on the row till 11-05)
    this.btn(ctx, 'EDIT', D.W - 64, 236, 48, 15, function () { if (ed) self.makeVillain(ed.i); }, { dis: !ed, why: 'pick one of your own (MADE or MARKED from the roster) to edit it' });
  };
  // THE MARKS (his "going through the existing roster and being able to mark as villain or villain only to add to villain store and remove from 'campaign' available
  // party members"): every card of the roster, the king aside, and the mark it carries -- --, VILLAIN, VILLAIN ONLY, a click the next
  Pocket.prototype.drawMarks = function (ctx) {
    var self = this, st = this.st, per = 11;
    var es = PK.STOCK.filter(function (s) { return !s.king && !s.mascot; }).map(function (s) { return { kind: 'stock', w: s.w, word: s.w + ':' + s.lo }; })
      .concat(st.roster.map(function (c, i) { return { kind: 'custom', i: i, word: c.code, made: !!c.dm }; }));
    head(ctx, 'THE MARKS', 'VILLAIN: on THE VILLAINS\' shelf too  ·  VILLAIN ONLY: there, and off the roster at this table');
    var from = Math.min(this.scroll, Math.max(0, es.length - per)); this.scroll = from;
    var b0 = this.btns.length;
    es.slice(from, from + per).forEach(function (e, k) {
      var yy = 36 + k * 16, f = PK.foe(e.word) || {}, m = PK.markOf(st, e), at = PD.MARKS.indexOf(m);
      D.text(ctx, (m ? '{y}' : '') + cut(e.kind === 'custom' ? st.roster[e.i].name : PD.stockName(e.w), 150) + (m ? '{/}' : ''), 20, yy + 3, P('bone', 1));
      D.text(ctx, '{g}' + clsOf(f.cls) + (e.kind === 'custom' ? ' ' + st.roster[e.i].lvl + (e.made ? ', made in THE VILLAINS' : ', your own') : '') + '{/}', 180, yy + 3, P('stone', 5));
      self.btn(ctx, PD.markWord(m), D.W - 140, yy, 120, 13, function () { PD.setMark(st, e, PD.MARKS[(at + 1) % PD.MARKS.length]); self.cache = {}; self.keep(); }, { small: true, on: !!m });
    });
    this.listRows(b0, 36, 16, es.length, per, from);
    this.pager(ctx, 20, 36 + per * 16 - 1, es.length, per, from);
    D.text(ctx, 'a seat already holding one marked VILLAIN ONLY keeps it till the arrows move on', D.W / 2, 224, P('stone', 5), 'center');
    this.btn(ctx, 'BACK', 20, 236, 60, 15, function () { self.back(); });
    this.btn(ctx, 'THE VILLAINS', D.W - 120, 236, 100, 15, function () { self.back(); });
  };
  // THE LOCATIONS: by ground, small to large; BUY (or LET GO, its silver back); STRIKE keeps a floor out of the random draw at this table
  Pocket.prototype.drawLocations = function (ctx) {
    var self = this, st = this.st, cp = PD.camp(st), land = this.landTab || 'underground', per = 9, pkey = 'locations:' + land; // (a pick a ground: each tab its own)
    PD.backdrop(this, ctx, pkey, true); // (the floor picked, drawn behind the page: 11-05)
    head(ctx, 'THE LOCATIONS', 'the floors by their ground, small to large · 50 / 100 / 200 sp by size · the purse ' + PD.fmt(cp.purse));
    PD.LANDS.forEach(function (L, k) { self.btn(ctx, L[1] + '  ' + PD.locations(self, L[0]).length, 20 + k * 148, 34, 142, 13, function () { self.landTab = L[0]; self.scroll = 0; }, { on: land === L[0], small: true }); });
    var list = PD.locations(this, land), from = Math.min(this.scroll, Math.max(0, list.length - per)); this.scroll = from;
    D.text(ctx, '{g}' + (PD.LANDS.filter(function (L) { return L[0] === land; })[0] || [])[2] + '{/}', 20, 52, P('stone', 5));
    var b0 = this.btns.length, prow = [], pw = PD.picked(this, pkey);
    list.slice(from, from + per).forEach(function (id, i) {
      var yy = 62 + i * 16, d = D.MAPS[id], own = PD.owns(st, id), band = PD.bandOf(id), cost = band[2], struck = cp.strike.indexOf(id) >= 0, at = self.btns.length;
      if (own) self.btn(ctx, 'YOURS: LET GO', 14, yy, 96, 13, function () { var r = PD.letGoMap(st, id); if (r && r.ok) { self.keep(); self.say((d.name || id) + ' let go: +' + PD.fmt(r.back), 240); } else { D.sfx('error'); self.say(r ? r.why : 'not yours', 300); } }, { small: true, on: true });
      else self.btn(ctx, 'BUY  ' + PD.fmt(cost), 14, yy, 96, 13, function () { var r = PD.buyMap(st, id); if (r.ok) { self.keep(); self.say((d.name || id) + ' is yours: BUILD offers it', 240); } else { D.sfx('error'); self.say(r.why, 300); } }, { small: true, dis: cp.purse < cost, why: 'the purse holds ' + PD.fmt(cp.purse) });
      self.btn(ctx, '', 112, yy, D.W - 64 - 116, 13, function () { PD.setPick(self, pkey, id); }, { ghost: true, on: pw === id }); // (the row itself: the pick, its floor behind the page -- BUY and STRIKE beside it as they were)
      D.text(ctx, cut(d.name || id, 150), 116, yy + 3, own || pw === id ? P('gold', 4) : P('bone', 1));
      D.text(ctx, band[1] + '  {g}' + PD.sizeOf(id) + ' squares{/}', 272, yy + 3, P('bone', 1));
      if (d.dark) D.text(ctx, '{p}DARK{/}', 372, yy + 3, P('violet', 5));
      self.btn(ctx, struck ? 'STRUCK' : 'STRIKE', D.W - 64, yy, 50, 13, function () {
        if (struck) cp.strike = cp.strike.filter(function (x) { return x !== id; });
        else if (cp.strike.length >= PD.STRIKES) { D.sfx('error'); self.say('three floors struck already: let one back in first', 240); return; }
        else cp.strike.push(id);
        self.keep();
      }, { small: true, on: struck });
      prow.push({ word: id, b: [at, at + 1, at + 2] });
    });
    this.listRows(b0, 62, 16, list.length, per, from);
    PD.pickRows(this, pkey, prow);
    this.pager(ctx, 14, 62 + per * 16, list.length, per, from);
    D.text(ctx, 'STRIKE keeps a floor out of every random draw at this table (' + cp.strike.length + ' of ' + PD.STRIKES + ') · BUILD offers the floors you own (' + cp.maps.length + ')', D.W / 2, 224, P('stone', 5), 'center');
    this.btn(ctx, 'BACK', 20, 236, 60, 15, function () { self.back(); });
    var ed = PD.editing(st); if (ed) this.btn(ctx, 'BACK TO BUILD', D.W - 130, 236, 110, 15, function () { self.scroll = 0; self.go('build'); });
  };
  // YOUR MODULES (the DM's side; "LOAD MODULE" on THE CAMPAIGN till 12-02 -- RULED 11-28: "THE CAMPAIGN's LOAD MODULE button is YOUR MODULES, and LOAD MODULE is THE CAMP's
  // alone"): the campaign's modules, one picked shown whole; OPEN it on BUILD, COPY, LET GO, or one FROM A FILE taken into the campaign. THE GAME'S OWN UNDER THEM (12-02,
  // the rework's piece E; Griz, 11-27: "i couldn't load the modules the seats have made for me as I don't know where they are" -- they showed on THE CAMP's list alone;
  // RULED 11-28, "else leans": "YOUR MODULES lists the game's own under his, each with COPY TO MINE"): data/modules.js, read as THE CAMP reads them (PK.modules), each
  // shown whole when picked; COPY TO MINE takes it into the campaign as FROM A FILE takes a file -- yours to change, its floors the campaign's at no cost
  PD.gameModules = function (st) { return PK.modules(st).filter(function (m) { return m.builtin; }); };
  Pocket.prototype.drawDmMods = function (ctx) {
    var self = this, st = this.st, cp = PD.camp(st), mods = cp.modules.slice().sort(function (a, b) { return (b.at || 0) - (a.at || 0); }), own = PD.gameModules(st), per = 10;
    head(ctx, 'YOUR MODULES', 'yours: open one on BUILD, copy it, let it go, or take one in FROM A FILE · the game\'s own: COPY TO MINE');
    var rows = mods.map(function (m) { return { id: m.id, name: m.name, m: m }; });
    if (own.length) rows.push({ head: 'THE GAME\'S OWN' });
    own.forEach(function (x) { rows.push({ id: x.key, name: x.name, x: x }); });
    var picks = rows.filter(function (r) { return !r.head; });
    if (!picks.some(function (r) { return r.id === self.dmSel; })) this.dmSel = picks.length ? picks[0].id : null;
    var from = Math.min(this.scroll, Math.max(0, rows.length - per)); this.scroll = from;
    var b0 = this.btns.length;
    rows.slice(from, from + per).forEach(function (r, i) {
      var yy = 36 + i * 17;
      if (r.head) { D.text(ctx, '{g}' + r.head + '{/}', 16, yy + 5, P('stone', 5)); ctx.strokeStyle = P('stone', 3); ctx.beginPath(); ctx.moveTo(16 + D.textWidth(r.head) + 6, yy + 8.5); ctx.lineTo(154, yy + 8.5); ctx.stroke(); return; }
      self.btn(ctx, cut(r.name, 128), 14, yy, 140, 15, function () { self.dmSel = r.id; }, { on: self.dmSel === r.id, small: true });
    });
    this.listRows(b0, 36, 17, rows.length, per, from);
    this.pager(ctx, 14, 36 + per * 17, rows.length, per, from);
    var sel = picks.filter(function (r) { return r.id === self.dmSel; })[0] || null, m = sel && sel.m ? sel.m : null, x = sel && sel.x ? sel.x : null, show = m || x;
    var px = 162, py = 34, pw = D.W - px - 10, ph = 194;
    panel(ctx, px, py, pw, ph);
    if (show) {
      var yy = py + 5, abt = x ? D.wrap(x.about || '', pw - 12).slice(0, 2) : [];
      D.text(ctx, '{y}' + cut(show.name, pw - 110) + '{/}  {g}' + (x ? 'the game\'s own · ' + show.slots.length + ' fight' + (show.slots.length === 1 ? '' : 's') + (x.party ? ' · for ' + x.party.n + ' at ' + x.party.lvl : '') : show.slots.length + ' of ' + PK.MODULE_MAX + ' fights') + '{/}', px + 6, yy, P('gold', 4)); yy += 12;
      abt.forEach(function (l) { D.text(ctx, '{g}' + l + '{/}', px + 6, yy, P('stone', 5)); yy += 9; }); if (abt.length) yy += 2;
      // (ten fit the panel; past ten, since the 20 of 11-25, nine a page with ^ v at its foot and the wheel over it; a game's own gives its words two lines of them)
      var room = 10 - (abt.length ? Math.ceil((abt.length * 9 + 2) / 18) : 0), per2 = show.slots.length > room ? room - 1 : room, from2 = Math.min(this.scroll2For('dmmods:' + sel.id), Math.max(0, show.slots.length - per2)); this.scroll2 = from2;
      show.slots.slice(from2, from2 + per2).forEach(function (s, k) {
        var i = from2 + k;
        D.text(ctx, cut('{y}' + (i + 1) + '{/} ' + ((D.MAPS[s.map] || {}).name || s.map) + '  {g}CR ' + PK.fmt8(PK.sum8(s.foes || [])) + '{/}  ' + PK.foesText(s.foes || []), pw - 12), px + 6, yy, P('bone', 1)); yy += 9;
        if (i < show.slots.length - 1) { D.text(ctx, '{g}then ' + PK.restText(s.rest) + '{/}', px + 16, yy, P('stone', 5)); yy += 9; }
      });
      this.pager(ctx, px + 6, py + ph - 14, show.slots.length, per2, from2, 'scroll2', true, true);
      if (!show.slots.length) D.text(ctx, 'no fights yet: OPEN it on BUILD', px + 6, yy, P('stone', 5));
    } else D.text(ctx, 'none yet: BUILD MODULE on THE CAMPAIGN, or FROM A FILE', px + pw / 2, py + 80, P('stone', 5), 'center');
    this.btn(ctx, 'BACK', 20, 236, 60, 15, function () { self.back(); });
    this.btn(ctx, 'FROM A FILE', 86, 236, 90, 15, function () { PK.readJSON(function (text) { var f = self.readModule(text); if (!f) return; var t = PD.takeModule(st, f); if (!t) { self.say(PD.MODULES_MAX + ' modules already', 300); return; } self.dmSel = t.id; self.keep(); self.say(t.name + ': ' + t.slots.length + ' fights, yours to change', 300); }); });
    if (x) { // (one of the game's own picked: the one thing to do with it)
      this.btn(ctx, 'COPY TO MINE', D.W - 130, 236, 110, 15, function () {
        var t = PD.takeModule(st, x); if (!t) { D.sfx('error'); self.say(PD.MODULES_MAX + ' modules already: let one of yours go first', 300); return; }
        self.dmSel = t.id; self.scroll = 0; self.keep(); self.say(t.name + ': ' + t.slots.length + ' fights, a copy of the game\'s own, yours to change -- OPEN ON BUILD', 360);
      }, { pri: true });
      return;
    }
    this.btn(ctx, 'COPY', 182, 236, 54, 15, function () { var c = PD.copyModule(st, m.id); if (c) { self.dmSel = c.id; self.keep(); } }, { dis: !m, small: true });
    this.btn(ctx, 'LET GO', 242, 236, 62, 15, function () { var ask = self.ask || D.askTwice.bind(null, self); if (ask('Let ' + m.name + ' go? It cannot be had back (but a file of it can).')) { PD.dropModule(st, m.id); self.keep(); } }, { dis: !m, small: true });
    this.btn(ctx, 'OPEN ON BUILD', D.W - 130, 236, 110, 15, function () { cp.edit = m.id; self.scroll = 0; self.keep(); self.go('build'); }, { pri: true, dis: !m, why: 'no module picked' });
  };
  // a shop: its creatures priced top to bottom, or by name, or the dearest first
  var SORTS = [['cheap', 'PRICE: LOW FIRST'], ['dear', 'PRICE: HIGH FIRST'], ['name', 'BY NAME']];
  Pocket.prototype.drawShop = function (ctx) {
    var self = this, st = this.st, cp = PD.camp(st), sh = PD.SHOPS.filter(function (s) { return s.id === self.shop; })[0] || PD.SHOPS[0];
    var sort = this.shopSort || 'cheap', list = PD.shelf(sh, sort), per = 12, pkey = 'shop:' + sh.id;
    PD.backdrop(this, ctx, pkey); // (the row picked, behind the page: 11-05)
    head(ctx, sh.name, sh.sub + ' · the purse: ' + PD.fmt(cp.purse));
    ctx.drawImage(icon(sh.icon), 0, 0, 12, 12, 14, 4, 24, 24);
    var from = Math.min(this.scroll, Math.max(0, list.length - per)); this.scroll = from;
    var have = {}; cp.bought.forEach(function (r) { have[r.kind] = (have[r.kind] || 0) + 1; }); cp.units.forEach(function (u) { PD.unitKinds(u).forEach(function (k) { have[k] = (have[k] || 0) + 1; }); });
    // two kinds of one name on a shelf (the trooper and the trooper with the crossbow) are told apart by their first blow
    var labels = PD.shelfLabels(list), label = function (k) { return labels[k]; }; // (a tagged kind by its tag: PD.shelfLabels, 11-27)
    // (the columns closer since 11-05: the picked creature's card stands on the right, past 290)
    D.text(ctx, '{g}price{/}', 14, 34, P('stone', 5)); D.text(ctx, '{g}creature{/}', 112, 34, P('stone', 5)); D.text(ctx, '{g}CR{/}', 236, 34, P('stone', 5)); D.text(ctx, '{g}yours{/}', 258, 34, P('stone', 5));
    var b0 = this.btns.length, prow = [], pw = PD.picked(this, pkey);
    list.slice(from, from + per).forEach(function (k, i) {
      var yy = 44 + i * 15, cost = PD.price(k), f = D.FOES[k], at = self.btns.length;
      self.btn(ctx, 'BUY  ' + PD.fmt(cost), 14, yy, 92, 13, function () {
        var r = PD.buy(st, k);
        if (r.ok) { self.keep(); self.say('bought ' + (/^[aeiou]/i.test(f.name) ? 'an ' : 'a ') + f.name + ' for ' + PD.fmt(cost) + ' -- ' + PD.fmt(PD.camp(st).purse) + ' left; BIND makes your receipts a unit', 240); }
        else { D.sfx('error'); self.say(r.why, 300); }
      }, { small: true, dis: cp.purse < cost, why: 'the purse holds ' + PD.fmt(cp.purse) + ': a fight of yours pays twice its CR' });
      self.btn(ctx, '', 108, yy, 182, 13, function () { PD.setPick(self, pkey, k); }, { ghost: true, on: pw === k }); // (the row itself: the pick -- its BUY beside it still buys)
      D.text(ctx, cut(label(k), 122), 112, yy + 3, pw === k ? P('gold', 4) : P('bone', 1));
      D.text(ctx, crOf(k), 236, yy + 3, P('gold', 4));
      if (have[k]) D.text(ctx, '{n}' + have[k] + '{/}', 262, yy + 3, P('moss', 2));
      if (f.bound) D.text(ctx, '{g}~{/}', 280, yy + 3, P('stone', 5)); // (water-bound: its card says "Keeps to the water")
      prow.push({ word: k, b: [at, at + 1] });
    });
    this.listRows(b0, 44, 15, list.length, per, from);
    PD.pickRows(this, pkey, prow); PD.pickCard(this, ctx, pkey);
    this.pager(ctx, 14, 44 + per * 15 - 1, list.length, per, from);
    var si = SORTS.map(function (s) { return s[0]; }).indexOf(sort);
    this.btn(ctx, 'BACK', 20, 236, 60, 15, function () { self.back(); });
    this.unitsBtn(ctx); // (to THE UNITS, where receipts bind: "BIND (n)" here till 12-02)
    this.btn(ctx, SORTS[si < 0 ? 0 : si][1], 222, 236, 124, 15, function () { self.shopSort = SORTS[(si + 1) % SORTS.length][0]; self.scroll = 0; }, { small: true });
    var j = PD.SHOPS.indexOf(sh);
    this.btn(ctx, 'NEXT SHOP >', D.W - 110, 236, 90, 15, function () { self.toShop(PD.SHOPS[(j + 1) % PD.SHOPS.length].id); }); // (THE VILLAINS the sixth: its own page, 10-17)
  };
  // THE UNITS, BY KIND (12-02, the rework's piece B; Griz, 11-28, on a page of 158 receipts a row each: "split the 'your bindings' as the landing page (on the left) with a
  // slightly different colored button 'unbound' at the top that takes you to unbound receipts - replace the right-pane with the bound units ... on the right side at a zoom
  // based on their formation foot print (probably 1 zoom closer than the whole footprint onscreen) - on the bind screen the units selected that will be included in their
  // bind"). Two pages, each a list on the left and a picture on the right. YOUR BINDINGS, the landing page: the bound units in the order a table takes them, the arrows on a
  // row moving it (piece F), the one the cursor is on drawn on the right in its formation -- its last, kept on the unit (js/runes.js RN.keepForm), or the default. UNBOUND:
  // the receipts one row a kind with its count, - and + (or E on the row: one more, and past the count none) for how many are picked, the picked drawn on the right as the
  // unit they would make; BIND AS UNIT makes them one. The file-list picking of 10-09 (a click, shift+click, ctrl+click) went with the row a receipt
  PD.receiptKinds = function (cp) {
    var by = {}, out = [];
    cp.bought.forEach(function (r) { var g = by[r.kind]; if (!g) { g = by[r.kind] = { kind: r.kind, ids: [], paid: 0 }; out.push(g); } g.ids.push(r.id); g.paid += PD.paidOf(r); });
    out.sort(function (a, b) { var na = nameOf(a.kind), nb = nameOf(b.kind); return PD.price(a.kind) - PD.price(b.kind) || (na < nb ? -1 : na > nb ? 1 : 0); });
    return out;
  };
  // the receipts picked: of each kind the first n bought (pk.pickN: kind -> n), kept inside what there is
  PD.pickedIds = function (pk) {
    var cp = PD.camp(pk.st), n = pk.pickN = pk.pickN || {}, ids = [], kinds = [];
    PD.receiptKinds(cp).forEach(function (g) { var k = Math.max(0, Math.min(g.ids.length, n[g.kind] || 0)); g.ids.slice(0, k).forEach(function (id) { ids.push(id); kinds.push(g.kind); }); });
    Object.keys(n).forEach(function (k) { var g = cp.bought.filter(function (r) { return r.kind === k; }).length; if (!g || !n[k]) delete n[k]; else if (n[k] > g) n[k] = g; });
    return { ids: ids, kinds: kinds };
  };
  // THE ORDER A TABLE TAKES THEM, SET BY HAND (piece F: "THE UNITS says 'in the order a table takes them' and nothing sets the order ... Arrows on a unit would"): the list as
  // it stands is numbered (u.ord) and the two swapped; PD.newest reads it. A unit bound after stands first, the newest, till it is moved or fights
  PD.moveUnit = function (st, id, d) {
    var cp = PD.camp(st), list = PD.newest(cp), i = list.map(function (u) { return u.id; }).indexOf(id), j = i + d;
    if (i < 0 || j < 0 || j >= list.length) return false;
    list.forEach(function (u, k) { u.ord = k; }); list[i].ord = j; list[j].ord = i;
    return true;
  };
  // A UNIT IN ITS FORMATION, drawn in a pane (his "at a zoom based on their formation foot print (probably 1 zoom closer than the whole footprint onscreen)"): each member on
  // its square off the rune -- form: [ahead, right] a member, js/runes.js RN.keepForm; none, RN.FORM's default -- facing the list. The zoom (the seat's reading, his "probably"):
  // of 0.5, 1, 2 and 3, the closest at which the squares all fit the pane, then one closer where the figures still stand inside it
  PD.ZOOMS = [0.5, 1, 2, 3];
  PD.formSquares = function (kinds, form) {
    var F0 = (D.runes && D.runes.FORM) || [[0, 0], [0, 1], [-1, 0], [-1, 1], [-2, 0], [-2, 1], [-3, 0], [-3, 1], [-4, 0]];
    return kinds.map(function (k, i) { var o = form && Array.isArray(form[i]) ? form[i] : F0[i] || [-(i + 1), 0]; return [-o[1], o[0]]; }); // (facing +gy, SW on the screen: ahead is +gy, right is -gx)
  };
  PD.formView = function (kinds, form, w, h) {
    var TW = D.iso.TW, TH = D.iso.TH, sq = PD.formSquares(kinds, form), us = kinds.map(function (k) { return PD.unitFor(k); });
    var pts = sq.map(function (p, i) { var s0 = ((us[i] && us[i].size) || 1) - 1; return { x: (p[0] + s0 / 2 - (p[1] + s0 / 2)) * TW / 2, y: (p[0] + s0 / 2 + p[1] + s0 / 2) * TH / 2, s: s0 + 1, u: us[i], g: p }; });
    var box = function (k, fig) {
      var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      pts.forEach(function (p) {
        var sh = p.u && p.u.sheet && D.SHEETS[p.u.sheet], hw = p.s * TW / 2, top = fig && sh ? Math.max(D.spr.top(p.u.sheet), p.s * TH / 2) : p.s * TH / 2;
        x0 = Math.min(x0, (p.x - hw) * k); x1 = Math.max(x1, (p.x + hw) * k); y0 = Math.min(y0, (p.y - top) * k); y1 = Math.max(y1, (p.y + p.s * TH / 2) * k);
      });
      return { x0: x0, x1: x1, y0: y0, y1: y1, fits: x1 - x0 <= w && y1 - y0 <= h };
    };
    var Z = PD.ZOOMS, fit = 0; Z.forEach(function (k, i) { if (box(k, false).fits) fit = i; });
    var at = Math.min(Z.length - 1, fit + 1); while (at > 0 && !box(Z[at], true).fits) at--;
    return { k: Z[at], fit: Z[fit], pts: pts, box: box(Z[at], true) };
  };
  PD.drawFormation = function (ctx, kinds, form, x, y, w, h, t) {
    if (!kinds.length) return null;
    var V = PD.formView(kinds, form, w, h), k = V.k, TW = D.iso.TW, TH = D.iso.TH, S = D.spr;
    var ox = Math.round(x + w / 2 - (V.box.x0 + V.box.x1) / 2), oy = Math.round(y + h / 2 - (V.box.y0 + V.box.y1) / 2);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.imageSmoothingEnabled = k < 1;
    V.pts.forEach(function (p, i) { // (the squares they stand on; the rune's own, the first's, in gold)
      var cx = ox + p.x * k, cy = oy + p.y * k, hw = p.s * TW / 2 * k, hh = p.s * TH / 2 * k;
      ctx.beginPath(); ctx.moveTo(cx, cy - hh); ctx.lineTo(cx + hw, cy); ctx.lineTo(cx, cy + hh); ctx.lineTo(cx - hw, cy); ctx.closePath();
      ctx.fillStyle = i ? 'rgba(150,170,210,.07)' : 'rgba(248,214,122,.10)'; ctx.fill(); ctx.strokeStyle = i ? 'rgba(150,170,210,.35)' : 'rgba(248,214,122,.7)'; ctx.stroke();
    });
    V.pts.map(function (p, i) { return { p: p, i: i }; }).sort(function (a, b) { return (a.p.y - b.p.y) || (a.i - b.i); }).forEach(function (e) {
      var u = e.p.u; if (!u || !u.sheet || !D.SHEETS[u.sheet]) return;
      ctx.save(); ctx.translate(Math.round(ox + e.p.x * k), Math.round(oy + e.p.y * k)); ctx.scale(k, k);
      S.draw(ctx, u.sheet, 'idle', 1, t, 0, 0, {}); // (a sheet still on its way is fetched by S.draw and drawn when it lands)
      ctx.restore();
    });
    ctx.restore();
    return V;
  };
  var wheel0 = Pocket.prototype.wheelTo; // (js/pocket.js's: THE MODULES' fights, 11-25)
  Pocket.prototype.wheelTo = function (w) { // (THE MARKET's pack too, 10-17; BUILD's fights and YOUR MODULES' since the 20 of 11-25; THE UNITS is one list a page since 12-02)
    var mine = (this.screen === 'market' && I.mouse.x >= 256) || (this.screen === 'build' && I.mouse.x >= 236) || (this.screen === 'dmmods' && I.mouse.x >= 162);
    if (!mine) return wheel0.call(this, w);
    this.scroll2 = Math.max(0, (this.scroll2 || 0) + w); return true;
  };
  // a button of another colour (his "slightly different colored button 'unbound'"): the page's own box under a row's ghost, so the keys' cursor still shows on it
  Pocket.prototype.btnTeal = function (ctx, label, x, y, w, h, fn, o) {
    ctx.fillStyle = 'rgba(14,44,52,.95)'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = '#58b8c8'; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    var b = this.btn(ctx, '', x, y, w, h, fn, Object.assign({ ghost: true }, o || {})); b.label = label;
    D.text(ctx, label, x + w / 2, y + Math.floor((h - 8) / 2), '#b4ecf4', 'center');
    return b;
  };
  // ONE NAME FOR THE WAY TO THE UNITS (12-02, the rework's piece E; RULED 11-28 on "leans 1-3": "the way to THE UNITS reads 'THE UNITS (n)' at one place on every bar, n
  // the receipts unbound"): it read "THE UNITS (102 TO BIND)" on THE SHOPS, "BIND (102)" in a shop and "THE UNITS (102)" on THE VILLAINS, at three places. On a bar it
  // stands second, after BACK; THE CAMPAIGN's own, beside THE SHOPS in its panel, reads the same
  Pocket.prototype.unitsBtn = function (ctx, x, y, w, h) {
    var self = this, cp = PD.camp(this.st);
    // (130 wide and never greyed: it stands under a shop's list, and the arrows leave the list by the button below its rows -- greyed or narrower, they could not: pocketkeys1027)
    return this.btn(ctx, 'THE UNITS (' + cp.bought.length + ')', x == null ? 86 : x, y == null ? 236 : y, w || 130, h || 15, function () { if (!cp.bought.length && !cp.units.length) { D.sfx('error'); self.say('nothing bought yet: THE SHOPS', 240); return; } self.toUnits(); });
  };
  // the two pages' names at the head of the list, on both: YOUR BINDINGS, and UNBOUND in its own colour with the receipts waiting
  Pocket.prototype.unitsTabs = function (ctx, lx, lw, nU, nb) {
    var self = this, un = this.unitsTab === 'unbound';
    this.btn(ctx, 'YOUR BINDINGS (' + nU + ')', lx, 34, 108, 14, function () { self.toUnits('bound'); }, { small: true, on: !un });
    var b = this.btnTeal(ctx, 'UNBOUND (' + nb + ')', lx + 112, 34, lw - 112, 14, function () { self.toUnits('unbound'); }, { dis: !nb && !un, why: 'no receipts waiting: THE SHOPS sell them' });
    if (un) { ctx.strokeStyle = '#b4ecf4'; ctx.strokeRect(b.x + 1.5, b.y + 1.5, b.w - 3, b.h - 3); } // (the page one is on)
  };
  Pocket.prototype.toUnits = function (tab) { this.scroll = 0; this.scroll2 = 0; this.unitsTab = tab === 'unbound' ? 'unbound' : 'bound'; this.go('units'); };
  Pocket.prototype.drawUnits = function (ctx) {
    var self = this, st = this.st, cp = PD.camp(st), us = PD.newest(cp), nb = cp.bought.length;
    var lx = 10, lw = 190, rx = 204, rw = D.W - rx - 10, py = 34, ph = 186; // (the pane the wider half)
    if (this.unitsTab === 'unbound') {
      // ---------------- UNBOUND: the receipts, a row a kind
      var gs = PD.receiptKinds(cp), pk = PD.pickedIds(this), ids = pk.ids, pickedKinds = pk.kinds, nN = this.pickN, per = 10;
      head(ctx, 'THE UNITS', 'UNBOUND: a row a kind · + and - pick how many · BIND AS UNIT makes them one');
      this.unitsTabs(ctx, lx, lw, us.length, nb);
      var from = Math.min(this.scroll, Math.max(0, gs.length - per)); this.scroll = from;
      var b0 = this.btns.length;
      gs.slice(from, from + per).forEach(function (g, k) {
        var yy = 52 + k * 16, n = g.ids.length, on = nN[g.kind] || 0;
        self.btn(ctx, '', lx, yy, 138, 14, function () { nN[g.kind] = on >= n ? 0 : on + 1; }, { on: on > 0, small: true }); // (a click, or E: one more of them -- past the count, none)
        D.text(ctx, cut(nameOf(g.kind), 72) + ' {g}x' + n + '{/}', lx + 5, yy + 3, on ? P('gold', 4) : P('bone', 1));
        D.text(ctx, 'CR ' + crOf(g.kind), lx + 134, yy + 3, P('gold', 4), 'right');
        self.btn(ctx, '-', lx + 142, yy, 14, 14, function () { nN[g.kind] = Math.max(0, on - 1); }, { small: true, dis: on <= 0, why: 'none of them picked' });
        D.text(ctx, String(on), lx + 166, yy + 3, on ? P('gold', 4) : P('stone', 4), 'center'); // (how many of them are picked)
        self.btn(ctx, '+', lx + 176, yy, 14, 14, function () { nN[g.kind] = Math.min(n, on + 1); }, { small: true, dis: on >= n, why: 'that is all ' + n + ' of them' });
      });
      if (!gs.length) D.text(ctx, 'none: what you buy in THE SHOPS waits here', lx + 6, 58, P('stone', 5));
      this.listRows(b0, 52, 16, gs.length, per, from);
      this.pager(ctx, lx, 52 + per * 16, gs.length, per, from);
      // the bind: the ones picked, as the unit they would make
      panel(ctx, rx, py, rw, ph);
      D.text(ctx, '{y}THE BIND{/}' + (ids.length ? '  ' + ids.length + ' head' + (ids.length === 1 ? '' : 's') + ' · CR ' + PK.fmt8(PK.sum8(pickedKinds)) : ''), rx + 6, py + 5, P('bone', 1));
      if (ids.length) {
        D.wrap(PK.foesText(pickedKinds), rw - 12).slice(0, 2).forEach(function (l, k) { D.text(ctx, l, rx + 6, py + 16 + k * 9, P('bone', 2)); });
        var fit = pickedKinds.slice(0, 12); PD.drawFormation(ctx, fit, null, rx + 4, py + 38, rw - 8, ph - 52, this.t);
        D.text(ctx, '{g}' + (pickedKinds.length > fit.length ? 'the first ' + fit.length + ' shown, ' : '') + 'as the unit they would make{/}', rx + rw / 2, py + ph - 11, P('stone', 5), 'center');
      } else D.wrap('Pick receipts on the left. They stand here as the unit they would make.', rw - 24).forEach(function (l, k) { D.text(ctx, l, rx + rw / 2, py + 76 + k * 10, P('stone', 5), 'center'); });
      this.btn(ctx, 'BACK', 20, 236, 60, 15, function () { self.back(); });
      this.btn(ctx, ids.length ? 'BIND AS UNIT (' + ids.length + ': CR ' + PK.fmt8(PK.sum8(pickedKinds)) + ')' : 'BIND AS UNIT', 86, 236, 170, 15, function () {
        var u = PD.bind(st, ids); if (!u) return;
        self.pickN = {};
        var rascal = MP && MP.unlock ? MP.unlock(st, 'rascal') : false; // (the first unit bound: Rascal -- his 10-09, "Creating first 'unit' ;)")
        self.keep(); self.toUnits('bound'); PD.setPick(self, 'units', u.id); // (to YOUR BINDINGS, the new unit picked: its formation on the right)
        self.say('one unit: ' + PD.unitName(u) + ', CR ' + PK.fmt8(PD.unitCR8(u)), 300);
        if (rascal) PD.egg(self, 'rascal');
      }, { pri: true, dis: !ids.length, why: 'pick a receipt or more first: + on a row, or E' });
      this.btn(ctx, 'LET GO', 262, 236, 62, 15, function () {
        var back = 0, n = 0; ids.forEach(function (id) { var g = PD.dismiss(st, id); if (g) { back += PD.paidOf(g); n++; } });
        self.pickN = {}; self.keep(); self.say(n + ' back to the shops: +' + PD.fmt(back), 240);
      }, { dis: !ids.length, why: 'pick the receipts to let go first', small: true });
      this.btn(ctx, ids.length === nb && nb ? 'NONE' : 'ALL', 330, 236, 46, 15, function () { var all = ids.length !== nb; self.pickN = {}; if (all) gs.forEach(function (g) { self.pickN[g.kind] = g.ids.length; }); }, { dis: !nb, small: true });
      this.btn(ctx, 'THE SHOPS', D.W - 90, 236, 70, 15, function () { self.go('shops'); }, { small: true }); // (THE SHOPS' own page since 10-17)
      return;
    }
    // ---------------- YOUR BINDINGS, the landing page: the bound units, the one picked in its formation
    var perU = 10, pkey = 'units';
    head(ctx, 'THE UNITS', 'YOUR BINDINGS: a unit fights whole · MOVE UP and DOWN set the order a table takes them');
    this.unitsTabs(ctx, lx, lw, us.length, nb);
    D.text(ctx, '{g}the purse ' + PD.fmt(cp.purse) + ' · a unit unbound is receipts again, on UNBOUND{/}', D.W / 2, 224, P('stone', 5), 'center');
    var fromU = Math.min(this.scroll, Math.max(0, us.length - perU)); this.scroll = fromU;
    var bU = this.btns.length, prow = [], pw = PD.picked(this, pkey);
    if (pw != null && !us.some(function (u) { return u.id === pw; })) { this.picks[pkey] = null; pw = null; } // (the one picked was unbound)
    us.slice(fromU, fromU + perU).forEach(function (u, k) {
      var i = fromU + k, yy = 52 + k * 16, at = self.btns.length, on = pw === u.id;
      self.btn(ctx, '', lx, yy, lw, 14, function () { PD.setPick(self, pkey, u.id); }, { on: on, small: true });
      D.text(ctx, '{g}' + (i + 1) + '{/}', lx + 4, yy + 3, P('stone', 5));
      D.text(ctx, cut(PD.unitName(u), lw - 66), lx + 20, yy + 3, on ? P('gold', 4) : P('bone', 1));
      D.text(ctx, 'CR ' + PK.fmt8(PD.unitCR8(u)), lx + lw - 5, yy + 3, P('gold', 4), 'right');
      prow.push({ word: u.id, b: [at] });
    });
    if (!us.length) D.wrap(nb ? 'No units yet. UNBOUND holds your ' + nb + ' receipt' + (nb === 1 ? '' : 's') + ': pick them there and BIND AS UNIT.' : 'No units yet, and no receipts: buy in THE SHOPS, then bind what you bought.', lw - 12).forEach(function (l, k) { D.text(ctx, l, lx + 6, 58 + k * 10, P('stone', 5)); });
    this.listRows(bU, 52, 16, us.length, perU, fromU);
    var pwN = PD.pickRows(this, pkey, prow), sel = us.filter(function (u) { return u.id === pwN; })[0] || null;
    this.pager(ctx, lx, 52 + perU * 16, us.length, perU, fromU);
    panel(ctx, rx, py, rw, ph);
    if (sel) {
      var ks = PD.unitKinds(sel);
      D.wrap(PD.unitName(sel), rw - 12).slice(0, 2).forEach(function (l, k) { D.text(ctx, '{y}' + l + '{/}', rx + 6, py + 5 + k * 9, P('gold', 4)); });
      D.text(ctx, 'CR ' + PK.fmt8(PD.unitCR8(sel)) + '  {g}' + ks.length + ' head' + (ks.length === 1 ? '' : 's') + (sel.usedAt ? ' · fought' : '') + '{/}', rx + 6, py + 25, P('gold', 4));
      PD.drawFormation(ctx, ks.slice(0, 12), sel.form, rx + 4, py + 38, rw - 8, ph - 52, this.t);
      D.text(ctx, sel.form ? '{g}its formation, as you last set it{/}' : '{g}never laid: the default formation{/}', rx + rw / 2, py + ph - 11, P('stone', 5), 'center');
    } else D.wrap('A unit picked on the left stands here in its formation.', rw - 24).forEach(function (l, k) { D.text(ctx, l, rx + rw / 2, py + 76 + k * 10, P('stone', 5), 'center'); });
    this.btn(ctx, 'BACK', 20, 236, 60, 15, function () { self.back(); });
    // (the order's arrows act on the unit picked, from the bar, so a second press carries the same unit on: the page follows it)
    var at0 = sel ? us.indexOf(sel) : -1, carry = function (d) { if (!PD.moveUnit(st, sel.id, d)) return; var j = at0 + d; if (j < fromU) self.scroll = j; else if (j >= fromU + perU) self.scroll = j - perU + 1; self.keep(); };
    this.btn(ctx, 'MOVE UP', 86, 236, 66, 15, function () { carry(-1); }, { dis: at0 <= 0, why: sel ? 'the first already' : 'no unit picked', small: true });
    this.btn(ctx, 'MOVE DOWN', 156, 236, 78, 15, function () { carry(1); }, { dis: at0 < 0 || at0 >= us.length - 1, why: sel ? 'the last already' : 'no unit picked', small: true });
    this.btn(ctx, 'UNBIND', 240, 236, 62, 15, function () { var g = PD.unbind(st, sel.id); if (g) { self.keep(); self.say(PD.unitName(g) + ': receipts again, on UNBOUND', 240); } }, { dis: !sel, why: 'no unit picked', small: true });
    this.btn(ctx, 'THE SHOPS', D.W - 90, 236, 70, 15, function () { self.go('shops'); }, { small: true }); // (THE SHOPS' own page since 10-17)
  };
  // BUILD (his: "Next to each map a CR up/down, when you click the map it puts it in the next available slot"; 10-17, step C: "Maps chosen/bought here show up on the ladder
  // building screen (instead of all available maps). DM flag when he adds each map if he allows short rest, long rest, market visit between runs of his module(ladder)"):
  // the maps you own on the left, a CR each; the module on the right -- its name (RENAME), its fights, and SAVE TO THE FOLDER writes it as a module file.
  // THE ROWS RE-CUT (12-02, the rework's piece F, RULED 11-28 "else leans" on the draft's findings: six one-letter buttons, W R x S L M at 12 x 9 px, drawn over the line
  // that names a fight's foes; the help line off both edges of the screen; U / R / O / D wanting a legend; nothing to say which unit fights where but W). A fight is three
  // lines now: its floor and CR, its foes whole, and under them its buttons by name -- WALK (the floor, to lay runes: js/runes.js), ROLL (filled again), UNIT (which of your
  // units fight here) and OFF (taken off), then what follows it, SHORT, LONG and MARKET (a short rest on, the rest off: RULED 10-17). The maps stand under their ground's
  // name, spelled out, a dark one marked DARK. Five fights a page, ^ v under them past five
  PD.buildPer = function () { return 5; };
  // WHICH UNIT (piece F: "A clicked map fills itself; the only way to say which unit fights where is W. A 'which unit' pick on a fight's row would"): the fight's UNIT opens
  // your bound units in the maps' place, each ticked or not; a tick changed sets the fight's own list (slot.want) and fills it again -- those units whole, the rest rolled to
  // its CR -- and ROLL keeps to it. AUTO gives the pick back to the table (the newest first, as a map clicked fills). A laid fight is its runes: WALK it
  PD.setWant = function (pk, m, i, want) {
    var sl = m.slots[i]; if (!sl) return null;
    if (want) sl.want = want.slice(); else delete sl.want;
    var f = PD.fill(pk, sl.map, sl.cr8, PD.placed(m.slots, i), sl.want); sl.foes = f.foes; sl.mine = f.mine; sl.units = f.units;
    if (sl.want) sl.want = sl.want.filter(function (id) { return f.units.indexOf(id) >= 0; }); // (one that would not go on this floor is not kept on its list)
    m.at = Date.now(); return f;
  };
  Pocket.prototype.drawBuild = function (ctx) {
    var self = this, st = this.st, cp = PD.camp(st), m = PD.editing(st), ids = PD.myMaps(this), per = 11;
    if (!m) { this.go('camp'); return; }
    head(ctx, 'BUILD A MODULE', 'a map clicked adds a fight at its CR, your units first, the rest rolled · WALK a fight\'s floor to lay runes');
    var dflt = this.crI >= 0 ? this.crI : 5, full = m.slots.length >= PK.MODULE_MAX, px = 236, pw = D.W - px - 8;
    if (this.unitPick != null && (!m.slots[this.unitPick] || (m.slots[this.unitPick].runes || []).length)) this.unitPick = null;
    if (this.unitPick != null) {
      // ---------------- WHICH UNIT: your bound units in the maps' place, for one fight
      var ui = this.unitPick, usl = m.slots[ui], us = PD.newest(cp, PD.placed(m.slots, ui)), inIt = usl.want || usl.units || [], perU = 9;
      D.text(ctx, '{y}FIGHT ' + (ui + 1) + '{/}: WHICH UNITS  {g}CR ' + PK.fmt8(usl.cr8) + ' to fill{/}', 14, 37, P('bone', 1));
      var fromU = Math.min(this.scroll, Math.max(0, us.length - perU)); this.scroll = fromU;
      var bU = this.btns.length;
      us.slice(fromU, fromU + perU).forEach(function (u, k) {
        var yy = 50 + k * 16, on = inIt.indexOf(u.id) >= 0;
        self.btn(ctx, '', 14, yy, 208, 14, function () {
          var want = inIt.filter(function (id) { return id !== u.id && cp.units.some(function (x) { return x.id === id; }); }); if (!on) want.push(u.id);
          var f = PD.setWant(self, m, ui, want); self.keep();
          if (!on && f.units.indexOf(u.id) < 0) { D.sfx('error'); self.say(PD.unitName(u) + ' will not go on this floor: no room for its heads, or it keeps to water', 300); }
          else self.say('FIGHT ' + (ui + 1) + ': ' + PK.foesText(usl.foes) + (usl.mine ? ' (' + usl.mine + ' yours)' : ''), 300);
        }, { on: on, small: true });
        D.text(ctx, on ? '{y}x{/}' : '{g}.{/}', 19, yy + 3, P('bone', 1));
        D.text(ctx, cut(PD.unitName(u), 138), 30, yy + 3, on ? P('gold', 4) : P('bone', 1));
        D.text(ctx, 'CR ' + PK.fmt8(PD.unitCR8(u)), 218, yy + 3, P('gold', 4), 'right');
      });
      if (!us.length) D.wrap('No units bound yet: THE UNITS binds your receipts. Till then every fight is rolled.', 200).forEach(function (l, k) { D.text(ctx, l, 20, 54 + k * 10, P('stone', 5)); });
      this.listRows(bU, 50, 16, us.length, perU, fromU);
      this.pager(ctx, 14, 50 + perU * 16, us.length, perU, fromU);
      this.btn(ctx, 'AUTO', 14, 210, 66, 14, function () { PD.setWant(self, m, ui, null); self.keep(); self.say('FIGHT ' + (ui + 1) + ': the table picks again, your newest first -- ' + PK.foesText(usl.foes), 300); }, { small: true, on: !usl.want });
      this.btn(ctx, 'DONE', 84, 210, 66, 14, function () { self.unitPick = null; self.scroll = 0; }, { pri: true });
      D.text(ctx, usl.want ? '{g}this fight\'s own list{/}' : '{g}the table\'s pick{/}', 156, 213, P('stone', 5));
    } else {
      // ---------------- the maps you own, under their ground's name
      var rows = [], lastL = null; ids.forEach(function (id) { var L = PD.landOf(id); if (L !== lastL) { rows.push({ head: (PD.LANDS.filter(function (x) { return x[0] === L; })[0] || [L, String(L).toUpperCase()])[1] }); lastL = L; } rows.push({ id: id }); });
      var from = Math.min(this.scroll, Math.max(0, rows.length - per)); this.scroll = from;
      var b0 = this.btns.length;
      rows.slice(from, from + per).forEach(function (r, i) {
        var yy = 36 + i * 16;
        if (r.head) { D.text(ctx, '{g}' + r.head + '{/}', 16, yy + 5, P('stone', 5)); ctx.strokeStyle = P('stone', 3); ctx.beginPath(); ctx.moveTo(16 + D.textWidth(r.head) + 6, yy + 8.5); ctx.lineTo(222, yy + 8.5); ctx.stroke(); return; }
        var id = r.id, def = D.MAPS[id], ci = cp.mapCR[id] == null ? dflt : cp.mapCR[id];
        var b = self.btn(ctx, '', 14, yy, 132, 14, function () {
          var s = PD.addSlot(self, m, id, PK.VALUES[ci]); if (!s) { D.sfx('error'); self.say('all ' + PK.MODULE_MAX + ' fights are set: take one off on the right', 240); return; }
          self.scroll2 = Math.max(0, m.slots.length - PD.buildPer(m.slots.length)); // (the page with the new fight on it: 11-25)
          m.at = Date.now(); self.keep(); self.say('FIGHT ' + m.slots.length + ': ' + (def.name || id) + ', ' + PK.foesText(s.foes) + (s.mine ? ' (' + s.mine + ' yours)' : ''), 300);
        }, { small: true, dis: full, why: 'all ' + PK.MODULE_MAX + ' fights are set: take one off on the right' });
        b.label = def.name || id;
        D.text(ctx, cut(def.name || id, def.dark ? 98 : 124), 19, yy + 3, full ? P('stone', 4) : P('bone', 1));
        if (def.dark) D.text(ctx, '{p}DARK{/}', 142, yy + 3, P('violet', 5), 'right');
        self.btn(ctx, '<', 150, yy, 14, 14, function () { cp.mapCR[id] = Math.max(0, ci - 1); self.keep(); }, { small: true });
        D.text(ctx, 'CR ' + PK.fmt8(PK.VALUES[ci]), 186, yy + 3, P('gold', 4), 'center');
        self.btn(ctx, '>', 208, yy, 14, 14, function () { cp.mapCR[id] = Math.min(PK.VALUES.length - 1, ci + 1); self.keep(); }, { small: true });
      });
      if (!ids.length) { D.text(ctx, 'no maps of your own yet:', 20, 44, P('stone', 5)); this.btn(ctx, 'THE LOCATIONS', 20, 56, 120, 14, function () { self.scroll = 0; self.go('locations'); }, { pri: true }); }
      this.listRows(b0, 36, 16, rows.length, per, from);
      this.pager(ctx, 14, 36 + per * 16, rows.length, per, from);
    }
    // the module
    D.win8(ctx, px, 32, pw, 192);
    if (this.naming) {
      this.useField('input', { x: px + 6, y: 35, w: pw - 60, h: 13 }, m.name, function (v) { m.name = String(v || '').toUpperCase().slice(0, 24) || 'A MODULE'; self.keep(); });
      if (this.field && this.t - (this.nameT || 0) > 10 && document.activeElement !== this.field.el) { this.naming = false; this.dropField(); } // (Enter or a click away: the name kept)
    } else D.text(ctx, '{y}' + cut(m.name, pw - 70) + '{/}', px + 6, 38, P('gold', 4));
    this.btn(ctx, this.naming ? 'DONE' : 'RENAME', px + pw - 52, 35, 46, 12, function () { if (self.naming) { self.naming = false; self.dropField(); } else { self.naming = true; self.nameT = self.t; } }, { small: true, on: !!this.naming });
    D.text(ctx, '{g}' + m.slots.length + ' of ' + PK.MODULE_MAX + ' fights · after each: SHORT, LONG, MARKET{/}', px + 6, 50, P('stone', 5));
    // (20 fights since 11-25, his "raise the ceiling on it?" -- "Yes, 20": past what fits it pages, ^ v under the rows, the wheel over it and the arrows walking off its
    // top or foot as every list here does)
    var per2 = PD.buildPer(m.slots.length), from2 = Math.min(this.scroll2For('build:' + m.id), Math.max(0, m.slots.length - per2)); this.scroll2 = from2;
    var b1 = this.btns.length, RH = 28, wOf = function (l) { return D.textWidth(l) + 7; };
    m.slots.slice(from2, from2 + per2).forEach(function (sl, k) {
      var i = from2 + k, yy = 60 + k * RH, last = i === m.slots.length - 1, rs = sl.rest = sl.rest || PD.REST0();
      var nR = sl.runes && sl.runes.length ? sl.runes.length : 0; // (the DM's runes laid on it: js/runes.js)
      if (self.unitPick === i) { ctx.fillStyle = 'rgba(248,214,122,.08)'; ctx.fillRect(px + 3, yy - 2, pw - 6, RH - 1); }
      D.text(ctx, '{y}' + (i + 1) + '{/} ' + cut((D.MAPS[sl.map] || {}).name || sl.map, pw - 124) + '  {g}CR ' + PK.fmt8(PK.sum8(sl.foes || [])) + (nR ? ' · ' + nR + ' rune' + (nR === 1 ? '' : 's') : sl.mine ? ' · ' + sl.mine + ' yours' : '') + (sl.want ? ' · picked' : '') + '{/}', px + 6, yy, P('bone', 1));
      D.text(ctx, cut(PK.foesText(sl.foes || []), pw - 14), px + 12, yy + 9, nR ? P('gold', 4) : P('stone', 6)); // (the foes' line whole: no button stands on it)
      var bx = px + 6, by = yy + 18, put = function (label, fn, o) { var w = wOf(label), b = self.btn(ctx, label, bx, by, w, 9, fn, Object.assign({ small: true }, o || {})); bx += w + 2; return b; };
      // WALK: the fight's floor, the elder mage, LAY THE RUNE (js/runes.js RN.floor; his 11-10, "seats on the DM placing his bound units on specific locations in the map")
      put('WALK', function () { if (!D.runes || !D.MAPS[sl.map]) return; self.unitPick = null; self.keep(); D.push(D.runes.floor(self, m, i)); }, { on: !!nR });
      put('ROLL', function () {
        var ask = self.ask || D.askTwice.bind(null, self);
        if (nR && !ask('Fight ' + (i + 1) + ' is its ' + nR + ' rune' + (nR === 1 ? '' : 's') + '. Clear them and roll its CR again?')) return; // (ROLL on a laid fight asks first: it clears the runes -- his 7 of 11-07)
        if (nR) sl.runes = [];
        var f = PD.fill(self, sl.map, sl.cr8, PD.placed(m.slots, i), sl.want); sl.foes = f.foes; sl.mine = f.mine; sl.units = f.units; self.keep();
      }); // (filled again: its own units where UNIT set them, else the units as they stand now; a fresh roll for the rest)
      put('UNIT', function () { self.unitPick = self.unitPick === i ? null : i; self.scroll = 0; }, { on: self.unitPick === i, dis: !!nR, why: 'fight ' + (i + 1) + ' is laid: WALK it to change who stands where, or ROLL clears its runes' });
      put('OFF', function () { m.slots.splice(i, 1); self.unitPick = null; self.keep(); });
      if (!last) {
        var rr = [['short', 'SHORT'], ['long', 'LONG'], ['market', 'MARKET']], tw = rr.reduce(function (n, q) { return n + wOf(q[1]) + 2; }, -2); bx = px + pw - 6 - tw;
        rr.forEach(function (q) { put(q[1], function () { rs[q[0]] = !rs[q[0]]; if (q[0] === 'long' && rs.long) rs.short = false; if (q[0] === 'short' && rs.short) rs.long = false; self.keep(); }, { on: !!rs[q[0]] }); }); // (a long rest or a short one, not both)
      } else D.text(ctx, '{g}the end{/}', px + pw - 6, yy + 19, P('stone', 5), 'right');
    });
    this.listRows(b1, 60 + 18, RH, m.slots.length, per2, from2, 'scroll2');
    this.pager(ctx, px + 6, 60 + per2 * RH + 2, m.slots.length, per2, from2, 'scroll2');
    if (!m.slots.length) D.text(ctx, 'click a map on the left: it is fight 1', px + pw / 2, 90, P('stone', 5), 'center');
    this.btn(ctx, 'BACK', 20, 236, 60, 15, function () { self.back(); });
    this.btn(ctx, 'THE LOCATIONS', 86, 236, 100, 15, function () { self.scroll = 0; self.go('locations'); }, { small: true });
    this.btn(ctx, 'CLEAR IT', 192, 236, 64, 15, function () { var ask = self.ask || D.askTwice.bind(null, self); if (ask('Take every fight off ' + m.name + '?')) { m.slots = []; self.unitPick = null; self.keep(); } }, { dis: !m.slots.length, small: true });
    this.btn(ctx, 'SAVE TO THE FOLDER', D.W - 150, 236, 130, 15, function () { PD.saveModule(self, m); }, { pri: true, dis: !m.slots.length, why: 'no fights yet' }); // (into the modules folder, THE CAMP's LOAD MODULE reads it; a download without one)
  };
  // DOORS: every door of URLS.md (10-08 and before), opened in a tab of its own so the table stays where it is
  PD.DOORS = [
    ['STORY REALM GAME', './', 'the second game, from its title (11-06: the Pocket DM\'s way out, as the front page\'s button)'],
    ['THE FIRST GAME', '../', 'the first game, the story from its title'], // (not "THE 8-BIT GAME": 11-16, his "references to 8-bit as well")
    ['ROUND SIX', '../?round6', 'all four at 4th on Fountain Street, nearly every quest done'],
    ['LEVEL THREE', '../?lvl3', 'all four just made 3rd, the first two quests done'],
    ['DOWN TO THE WET', '../?at=wet3&lead=lymen', 'a level-3 party led by Lymen, the gates down to the Wet open'],
    ['PRONE, 8-BIT', '../?at=prone8', 'a show: sleet over two ogres and a worg, each falling on its side'],
    ['THE SKYLIGHTS', '?fight=edifice', 'the Edifice\'s defend fight: two stone giants, two trolls, Pyro'],
    ['THE SKYLIGHTS, SQUASHED', '?fight=edifice&hscale=1', 'the same with heights drawn half as tall, as every map was before 10-14'],
    ['GREYFANG\'S PIT', '?fight=greyfang', 'the Harbinger comes for GreyFang in public; GreyFang\'s end'],
    ['GREYFANG\'S PIT, READ', '?fight=greyfang&callN=read', 'the pack, the toying and the mirror double read off the party'],
    ['THE HARBINGER', '?fight=harbinger', 'the made gnoll on the Gnoll Hills: the ladder\'s 7th'],
    ['RINGS OF FLYING', '?fight=flyingrings', 'four rings in the pack, put them on and fly at bats and stirges'],
    ['RINGS OF FLYING, WATCHED', '?fight=flyingrings&watch', 'the AI puts the rings on and flies'],
    ['THE ONE GALLERY', '?gallery&from=pocket', 'spells, features, the Mascots, every creature\'s rows'],
    ['THE KEEPER\'S LOOKS', '?fxgallery&keeper', 'the Keeper\'s looks and rules, a scene at a time'],
    ['ROWS: DARKMANTLE', '?rows=darkmantle', 'every row of a creature\'s sheet (rows=<creature>)'],
    ['SHOW: THE GRICK', '?show=grick', 'two of a creature against four watchers, every row twice'],
    ['THE GAME SHOW', '?gameshow', 'the Monster Party Game Show: the lighthouse, the jump in'],
    ['THE GAME SHOW AT THE LAMP', '?gameshow&at=lamp', 'straight to Third Lamp Station'],
    ['THE MASCOT GALLERY', '?mpgallery', 'the four Mascots\' kits, an ability at a time, 1st to 9th'],
    ['THE MASCOTS, OPEN', '?pocket&mascots', 'this table with all four Mascots on the roster'],
    ['THE LADDER', '?ladder', 'the story\'s fights, rung by rung, the four heroes'],
    ['THE TESTER LADDER', '?ladder&party=ours', 'Talmok, Willem, Katarina, Torvald: watched, or P to play'],
    ['THE CLIMB', '?climb', 'one party from 1st to 9th'],
    ['THE CLASS FLOOR', '?npc=cleric,wizard&lvl=5', 'the listed foes against our four at a level'],
    ['HIDEOUS LAUGHTER', '?npc=hyena,hyena,hyena&vs=bard&lvl=3', 'a bard against three hyenas: cast it yourself'],
    ['SEVEN FAMILIARS', '?npc=clacker,goblin,goblin&vs=wizard,wizard,wizard,wizard,wizard,wizard,wizard&fam=owl,snowyowl,bat,rat,spider,frog,snake&lvl=5&dark', 'seven wizards, one of each familiar, in the dark'],
    ['THE CLACKERS', '?npc=clacker,clacker&lvl=4', 'two clackers against our four at 4th'],
    ['THE COCOON GALLERY', '?fight=gallery', 'two drow captains and a phase spider'], // (by its id since 11-26: ./ is the second game's title, STORY REALM GAME above)
    ['THE GATE', '?gate', 'the stop-and-look gate'],
    ['THE CAVERN', '?view', 'the cavern with a cursor, and no fight'],
    ['THE BROKEN CARD', '?broke', 'the card a door shows when it breaks, with a sample'],
    ['THE CARD TABLES', '../deep16/cards.html', 'KNAVES AND BLADES, the gambling floor\'s card game by itself: 100 silver, up to Papa Urtusk'],
    ['THE BOT WORKSHOP', '../deep16/cards-bots.html', 'write a gambler for KNAVES AND BLADES, or have your AI write one: four seats, a thousand games'],
    ['TEST RUNS', '../test-runs.html', 'the page that builds any URL of the game, row by row'],
    ['SITUATIONS PAGE', '../situations.html', 'the eyes rows and the ?at= situations, marked and saved'],
    ['EVERY URL', 'https://github.com/GrimGriz/dragonsleep-8bit/blob/main/URLS.md', 'URLS.md: the whole list, with what each does']
  ];
  // ONE DOORS (10-17, Griz: "Usefuls is a less functional version of DOORS"): the release's title had USEFULS, eight rows that left the page; both tables now have
  // DOORS, each door in a tab of its own. The release's are the eight (PD.PUBLIC); the DM's table every door above, with the notes first and the Discord last.
  // A row's link 'notes:' opens SITUATIONS' notes box, not a page
  PD.NOTES = ['SITUATIONS', 'notes:', 'what you noticed, in your own words: a notes file of its own (hero_situations_feedback)'];
  PD.DISCORD = ['THE DISCORD', PK.DISCORD, 'the game\'s Discord'];
  PD.PUBLIC = [
    ['THE LADDER', '?ladder', 'the story\'s fights, rung by rung, the four at each level'],
    ['THE TESTER LADDER', '?ladder&party=ours', 'Talmok, Willem, Katarina and Torvald; you watch, or play (P) and it is recorded'],
    ['THE CLIMB', '?climb', 'one party from level 1 to 9, your own picks at each level'],
    ['THE GALLERY', '?gallery&from=pocket', 'spells, features, the Mascots and every creature\'s rows: one door, one set of keys'],
    ['THE CARD TABLES', '../deep16/cards.html', 'KNAVES AND BLADES, the gambling floor\'s card game by itself: 100 silver, up to Papa Urtusk'],
    ['THE BOT WORKSHOP', '../deep16/cards-bots.html', 'write a gambler for KNAVES AND BLADES, or have your AI write one: four seats, a thousand games'],
    ['TEST RUNS', '../test-runs.html', 'the page that builds any URL of the game, row by row'],
    PD.NOTES,
    ['EVERY URL', 'https://github.com/GrimGriz/dragonsleep-8bit/blob/main/URLS.md', 'URLS.md: the whole list, with what each does'],
    PD.DISCORD
  ];
  // THE SCENE SIMULATOR, the top door on both tables (12-02, Griz to the lanes desk: "html scenes leans stand, make it the top door in the pocket DM doors"): its front
  // page, PLAY-THROUGH the top button there (deep16/scenes.html; the seat scenes-1202b). '../deep16/' so it resolves from deep16/ or deep16/index.html alike (PD.doorUrl)
  PD.SCENES = ['THE SCENE SIMULATOR', '../deep16/scenes.html', 'the talks without loading a game: PLAY-THROUGH sets the flags and you click a person; the scenes and REVIEW'];
  PD.doorsFor = function (st) { return [PD.SCENES].concat(st && st.dm ? [PD.NOTES].concat(PD.DOORS, [PD.DISCORD]) : PD.PUBLIC); };
  PD.doorUrl = function (u) { if (/^https?:/.test(u)) return u; if (/^\.\.\//.test(u) || u === './') return new URL(u, location.href).href; return location.origin + location.pathname + u; };
  Pocket.prototype.drawDoors = function (ctx) {
    var self = this, per = 11, list = PD.doorsFor(this.st);
    head(ctx, 'DOORS', this.st.dm ? 'every door of the game, each in a tab of its own · the whole list is URLS.md' : 'the other doors of the grid and the pages beside the game, each in a tab of its own');
    var from = Math.min(this.scroll, Math.max(0, list.length - per)); this.scroll = from;
    var b0 = this.btns.length;
    list.slice(from, from + per).forEach(function (r, i) {
      var yy = 36 + i * 16;
      self.btn(ctx, cut(r[0], 150), 14, yy, 160, 14, function () { if (r[1] === 'notes:') self.go('feedback'); else self.open(PD.doorUrl(r[1])); }, { small: true });
      D.text(ctx, cut(r[2], D.W - 200), 182, yy + 3, P('bone', 1));
    });
    this.listRows(b0, 36, 16, list.length, per, from);
    this.pager(ctx, 14, 36 + per * 16, list.length, per, from);
    this.btn(ctx, 'BACK', 20, 236, 60, 15, function () { self.back(); });
  };

  // ------------------------------------------------------------------ SITUATIONS: the notes, and their own file
  PD.feedbackFile = function (pk) {
    var st = pk.st, sh = pk.sheets(), run = st.run, cp = st.camp, fights = (st.fights || []).slice(0, 5);
    return {
      game: 'DRAGONSLEEP', kind: 'hero-situations-feedback', v: 1, at: new Date().toISOString(), notes: String((st.feedback || {}).draft || ''),
      edition: st.dm ? 'the DM\'s Pocket DM' : 'release', page: location.origin + location.pathname,
      campaign: {
        party: sh.map(function (s) { return s.h ? { name: s.h.name, cls: s.h.cls, lvl: s.h.lvl, word: PK.wordOf(st, s.slot) } : null; }).filter(Boolean),
        roster: (st.roster || []).map(function (c) { return { name: c.name, cls: c.cls, lvl: c.lvl, code: c.code }; }), pyro: !!st.pyro, mascots: st.mascots || {},
        ladder: run ? { rung: run.trial ? 'trial' : run.rung, won: run.won || 0, map: run.map, foes: run.foes, built: !!run.plan } : null,
        dm: cp ? { purse: PD.fmt(cp.purse), units: (cp.units || []).map(function (u) { return PD.unitName(u) + ' (CR ' + PK.fmt8(PD.unitCR8(u)) + ')'; }), receipts: (cp.bought || []).map(function (r) { return r.kind; }), strike: cp.strike || [], maps: (cp.maps || []).map(function (x) { return x.id; }), modules: (cp.modules || []).map(function (m) { return m.name + ': ' + (m.slots || []).map(function (s) { return s.map + ' CR ' + PK.fmt8(PK.sum8(s.foes || [])); }).join(', '); }), marks: cp.marks || {} } : null
      },
      fights: fights.map(function (f) { return { at: new Date(f.t).toISOString(), result: f.result, rounds: f.rounds, foes: f.foes, cr: f.cr, diff: f.diff, map: f.mapName, party: f.party, rung: f.rung, notes: f.notes || '' }; }),
      // the second game's three slots as last saved (10-28: his notes from playing it came through this box with none of it), each its slot line and its trail's last ten
      secondGame: window.D16 && window.D16.house && window.D16.house.read ? [1, 2, 3].map(function (n) { var H2 = window.D16.house, r = H2.read(n); return r ? { slot: n, line: H2.line(n, r).l + '  ' + H2.line(n, r).r, at: r.at, saved: r.saved ? new Date(r.saved).toISOString() : null, trail: (r.trail || []).slice(-10) } : null; }) : null
    };
  };
  PD.feedbackName = function (d) { d = d || new Date(); var p = function (n) { return (n < 10 ? '0' : '') + n; }; return 'hero_situations_feedback-' + d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate()) + '-' + p(d.getUTCHours()) + p(d.getUTCMinutes()) + 'Z.json'; };
  Pocket.prototype.saveFeedback = function () {
    var st = this.st, fb = st.feedback = st.feedback || {}, text = String(fb.draft || '');
    if (!text.trim()) { D.sfx('error'); this.say('nothing written yet: type what you noticed, then SAVE', 300); return null; }
    var name = PD.feedbackName();
    try {
      var a = document.createElement('a'), url = URL.createObjectURL(new Blob([JSON.stringify(PD.feedbackFile(this), null, 1)], { type: 'application/json' }));
      a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    } catch (e) { this.msg = { text: 'could not write the file: ' + e, t: 300, bad: true }; return null; }
    fb.saved = new Date().toISOString(); fb.n = (fb.n || 0) + 1;
    var goose = MP && MP.unlock ? MP.unlock(st, 'goose') : false; // (the first notes saved: Goose -- MP.unlock says true only the once)
    this.keep();
    this.say('saved ' + name + ' -- where your browser puts downloads', 360);
    if (goose) PD.egg(this, 'goose');
    return name;
  };
  // NOTES ON THE M MENU (11-12, Griz, on his Bugbear Ambush fight's card: "still looking for the 'same menu' (with a notes section) on the 'm' key"; to the lanes desk:
  // "the 'same menu on M' in the pocket DM lane gets us the 'notes' in the menu the story realm hand, that's handy"): the M menu of a Pocket DM fight, of THE CAMP and of
  // THE PARTY carries NOTES after SAVE, as the story game's does, and it opens the story game's own box (js/house.js H.Notes) on SITUATIONS' draft -- one set of notes,
  // whichever door wrote them. Each opening stamps a line: the hour (UTC), the table's screen or the fight with its round and its record's `started` (dev/records.py
  // pairs a note with that fight's transcript by it). SAVE writes the same hero_situations_feedback-<UTC>.json SITUATIONS' SAVE does, with `now`: where it was written
  PD.NOTE_RE = /^-- the Pocket DM .* --$/;
  PD.tableOf = function () { var pk = null; (D.scenes || []).forEach(function (s) { if (s instanceof Pocket) pk = s; }); return pk; };
  PD.SCREENS = { hub: 'THE CAMP', party: 'THE PARTY', result: 'a fight\'s result', rest: 'the short rest', morning: 'THE LONG REST', market: 'THE MARKET', cr: 'THE FOES', map: 'THE MAP' };
  PD.nowOf = function (pk, B) {
    var run = pk && pk.st.run, F = D.house && D.house.fightNow ? D.house.fightNow() : null, rec = (B && B.rec && B.rec.started ? B.rec : null) || F;
    return {
      screen: B ? 'fight' : pk ? pk.screen : null,
      run: run ? (run.module ? run.module.name + ', fight ' + run.rung + ' of ' + run.plan.length : 'the ladder, ' + (run.trial ? 'the trial' : 'rung ' + run.rung)) : null,
      fight: B ? { name: String((rec && (rec.name || rec.fight)) || (B.fight && (B.fight.title || B.fight.name)) || (D.MAPS[B.o.map] || {}).name || 'a fight'), started: rec ? rec.started : null, round: B.round || 0 } : null
    };
  };
  PD.noteStamp = function (pk, B) {
    var n = PD.nowOf(pk, B), d = new Date(), p = function (v) { return (v < 10 ? '0' : '') + v; };
    var where = n.fight ? 'in the fight ' + n.fight.name.replace(/\s*--\s*/g, ' ').slice(0, 48) + ', round ' + n.fight.round + (n.fight.started ? ' (started ' + n.fight.started + ')' : '') : (PD.SCREENS[n.screen] || n.screen || 'the table');
    return '-- the Pocket DM · ' + d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate()) + ' ' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) + 'Z · ' + where + (n.run ? ' · ' + n.run : '') + (D.house && D.house.cardTag ? D.house.cardTag() : '') + ' --';
  };
  PD.notesSrc = function (pk, B) {
    var st = pk.st, fb = function () { return st.feedback = st.feedback || {}; };
    return {
      get: function () { return String(fb().draft || ''); },
      set: function (text) { fb().draft = text; pk.keep(); },
      stamp: function () { return PD.noteStamp(pk, B); }, re: PD.NOTE_RE,
      file: function (text) { var f = PD.feedbackFile(pk); f.notes = String(text || ''); f.from = 'the Pocket DM'; f.now = PD.nowOf(pk, B); f.card = D.house && D.house.cardNow ? D.house.cardNow() : null; f.page = location.origin + location.pathname + location.search; return f; },
      name: function () { return PD.feedbackName(); },
      title: '{y}NOTES{/}  what did you notice? the hour, the fight and its round go with it',
      saved: function () { var f = fb(); f.saved = new Date().toISOString(); f.n = (f.n || 0) + 1; var goose = MP && MP.unlock ? MP.unlock(st, 'goose') : false; pk.keep(); if (goose && !B) PD.egg(pk, 'goose'); } // (Goose on the first notes saved, as SITUATIONS'; shown at the table, not over a fight)
    };
  };
  // B: the fight the M menu was opened in (js/ui.js gridHost), none at the table. False when there is no table to keep them (a class-floor URL opened by itself)
  PD.notes = function (B, pk) {
    pk = pk || PD.tableOf(); if (!pk || !D.house || !D.house.Notes) return false;
    D.push(new D.house.Notes(PD.notesSrc(pk, B || null))); return true;
  };
  Pocket.prototype.drawFeedback = function (ctx) {
    var self = this, st = this.st, fb = st.feedback = st.feedback || {};
    head(ctx, 'SITUATIONS', 'what did you notice? what broke, what surprised you, what felt right or wrong -- in your own words');
    if (!this.egg) this.useField('area', { x: 20, y: 36, w: D.W - 40, h: 170 }, fb.draft || '', function (v) { fb.draft = v; self.keep(); }); // (the box sits over the canvas: not over an egg)
    D.text(ctx, 'SAVE writes hero_situations_feedback-<the time>.json, your party and campaign in it' + (fb.saved ? '  ·  {y}last saved ' + new Date(fb.saved).toLocaleTimeString() + '{/}' : ''), 20, 214, P('stone', 5));
    this.btn(ctx, 'BACK', 20, 236, 60, 15, function () { self.back(); });
    this.btn(ctx, 'SAVE', D.W - 100, 236, 80, 15, function () { self.saveFeedback(); }, { pri: true });
    this.btn(ctx, 'THE DISCORD', D.W - 200, 236, 90, 15, function () { self.open(PK.DISCORD); }, { small: true });
  };

  // ------------------------------------------------------------------ THE REWORK'S TRY TABLES (12-02; js/pocket.js PK.TRIES, `deep16/?pocket&try=<name>`): a DM's table of
  // its own for the eyes rows' doors, laid fresh each time the page opens -- his own table is neither read nor written. His 11-27 screenshot in small: receipts by the
  // handful of a kind, five units bound (the goblins' formation set by hand), maps of every ground, a module of three fights as rolled, 300 sp
  PD.tryTable = function () {
    var st = { dm: true, party: PK.defaultParty ? PK.defaultParty() : null, roster: [], fights: [], pyro: false, run: null, purse: 100, pack: [] }, cp = PD.camp(st);
    cp.purse = 1e7;
    var buyN = function (k, n) { var ids = []; for (var i = 0; i < n && PK.foe(k); i++) { var r = PD.buy(st, k); if (r.ok) ids.push(r.receipt.id); } return ids; };
    var bind = function (list) { var ids = []; list.forEach(function (e) { ids = ids.concat(buyN(e[0], e[1])); }); return ids.length ? PD.bind(st, ids) : null; };
    var uG = bind([['goblin', 2], ['hobgoblin', 1]]), uO = bind([['ogre', 1]]); bind([['wolf', 3]]); bind([['giantbat', 2]]); bind([['bugbear', 1], ['goblin', 4]]);
    if (uG) uG.form = [[0, 0], [1, 1], [1, -1]]; // (a goblin on the rune, the others a square ahead on either hand: a formation set by hand, kept on the unit)
    [['skeleton', 6], ['giantboar', 6], ['bandit', 4], ['thug', 2], ['wolf', 5], ['gnoll', 3], ['guard', 4], ['giantspider', 2], ['hyena', 7], ['wolfspider', 3], ['phasespider', 1], ['owlbear', 1], ['stirge', 8]].forEach(function (e) { buyN(e[0], e[1]); });
    ['hexfloor', 'yard', 'gulch', 'bridge', 'cavern', 'pool', 'northroad', 'trollcave'].forEach(function (id) { if (D.MAPS[id]) cp.maps.push({ id: id, paid: 0, at: Date.now() }); });
    var m = PD.newModule(st, 'THE REWORK TEST'), ok = function (ks) { return ks.filter(function (k) { return !!PK.foe(k); }); };
    var slot = function (map, foes, rest) { foes = ok(foes); if (D.MAPS[map] && foes.length) m.slots.push({ map: map, cr8: PK.sum8(foes), foes: foes, mine: 0, units: [], rest: Object.assign(PD.REST0(), rest || {}) }); };
    slot('hexfloor', ['wolf', 'wolf', 'wolf', 'bandit', 'bandit', 'thug']); slot('gulch', ['gnoll', 'gnoll', 'hyena', 'hyena', 'hyena'], { short: false, long: true, market: true }); slot('cavern', ['ogre', 'goblin', 'goblin', 'goblin']);
    void uO; cp.purse = 3000;
    return st;
  };
  PD.TRY_OPEN = {
    unbound1202: function (pk) { pk.unitsTab = 'unbound'; },
    shop1202: function (pk) { pk.shop = 'humanoids'; var sh = PD.shopById('humanoids'), k = PD.shelf(sh, 'cheap').filter(function (x) { return D.FOES[x].name === 'Thug'; })[0]; if (k) { PD.setPick(pk, 'shop:humanoids', k); var i = PD.shelf(sh, 'cheap').indexOf(k); pk.scroll = Math.max(0, i - 3); pk.ksel = (i - pk.scroll) * 2 + 1; } } // (the cursor on the Thug's row: two buttons a row, drawShop)
  };
  ['units1202', 'unbound1202', 'shop1202', 'mods1202', 'build1202', 'camp1202'].forEach(function (n) {
    var open = { units1202: 'units', unbound1202: 'units', shop1202: 'shop', mods1202: 'dmmods', build1202: 'build', camp1202: 'camp' }[n];
    PK.TRIES[n] = function () { return { open: open, st: PD.tryTable() }; };
  });
  var enterPD = Pocket.prototype.enter;
  Pocket.prototype.enter = function () { var r = enterPD.apply(this, arguments), f = PK.tryOn() && PD.TRY_OPEN[PK.TRY]; if (f && !this.st.run) f(this); return r; };

  // ------------------------------------------------------------------ the eggs: Denny on the first character made, Beholda on the first campaign saved (the release
  // edition's), Goose on the first notes saved; and the door itself
  var made0 = Pocket.prototype.saveMade;
  Pocket.prototype.saveMade = function () {
    var r = made0.apply(this, arguments);
    if (MP && MP.unlock && MP.unlock(this.st, 'denny')) { this.keep(); PD.egg(this, 'denny'); }
    return r;
  };
  Pocket.prototype.onCampaignSaved = function () {
    if (this.st.dm || !MP || !MP.unlock) return; // (his "when you haven't bothered to do the 3 clicks": at the DM's table she is already there)
    if (MP.unlock(this.st, 'beholda')) { this.keep(); PD.egg(this, 'beholda'); }
  };
  // the words are the seat's drafts (CLAUDE.md: the drafts stand till he changes them; invented.json pocket-dm-eggs)
  PD.EGGS = {
    dm: { title: 'THE DM\'S POCKET DM', lines: ['The high seat takes you.', 'Every creature on the shelves, every door of the game, and a campaign of your own: CAMPAIGN and DOORS, on the left.', '{g}The seat, the right lamp, the left lamp again puts it away.{/}'], sfx: 'levelup' },
    release: { title: 'THE RELEASE EDITION', lines: ['The high seat is empty again.', '{g}Your campaign keeps; the DM\'s screens wait behind the same three.{/}'], sfx: 'cancel' },
    denny: { who: 'denny', title: 'DENNY JOINS THE ROSTER', lines: ['A Lobstamonkee in a denim jacket drops off the high seat.', '"Somebody new at the table? Make room. DENIM DAMAGE!"', '{g}Denny is on the roster now: cycle a seat at THE PARTY.{/}'], sfx: 'levelup', clip: 'audio/denim_damage.mp3' },
    beholda: { who: 'beholda', title: 'BEHOLDA JOINS THE ROSTER', lines: ['An eye opens in the Sunshaft\'s light, and floats down to the stone.', '"A whole campaign, saved? Oh, I have to watch this one."', '{g}Beholda is on the roster now: cycle a seat at THE PARTY.{/}'], sfx: 'levelup' },
    rascal: { who: 'rascal', title: 'RASCAL JOINS THE ROSTER', lines: ['A Lobstamonkee pops up from between the receipts, grinning.', '"A unit of villains? Every unit needs a rascal."', '{g}Rascal is on the roster now: cycle a seat at THE PARTY.{/}'], sfx: 'levelup' },
    goose: { who: 'goose', title: 'GOOSE JOINS THE ROSTER', lines: ['HONK.', '"You wrote it down! Somebody reads these, you know."', '{g}Goose is on the roster now: cycle a seat at THE PARTY.{/}'], sfx: 'honk' }
  };
  PD.egg = function (pk, id) {
    var e = PD.EGGS[id]; if (!e) return;
    pk.dropField();
    pk.egg = { id: id, t0: pk.t };
    if (e.who) { var sp = null; try { sp = D.npc.spec(e.who + ':5'); } catch (x) { sp = null; } pk.egg.look = PK.lookOf(sp); if (pk.egg.look) D.spr.ensure([pk.egg.look]); }
    D.sfx(e.sfx);
    if (e.clip && D.clip) setTimeout(function () { D.clip(e.clip, function () { }); }, 500);
    if (id === 'goose') setTimeout(function () { D.sfx('honk'); }, 700);
  };
  Pocket.prototype.eggUpdate = function () {
    var g = this.egg; if (!g) return;
    if (this.t - g.t0 < 40) return; // (a beat before it can be let go: a click that saved is not the click that closes)
    if (I.pressed('a') || I.pressed('b') || I.mouse.click) { D.sfx('confirm'); var back = this.screen; this.egg = null; if (back === 'feedback') this.go('feedback'); }
  };
  Pocket.prototype.drawEgg = function (ctx) {
    var g = this.egg, e = PD.EGGS[g.id], dt = this.t - g.t0, a = Math.min(1, dt / 20);
    ctx.fillStyle = 'rgba(5,4,10,' + (0.72 * a) + ')'; ctx.fillRect(0, 0, D.W, D.H);
    var w = 380, h = 150, x = (D.W - w) / 2, y = 54 + Math.round((1 - a) * 20);
    // the burst behind the window: gold rays turning
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(D.W / 2, y + 50);
    for (var i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6 + dt / 400); ctx.fillStyle = 'rgba(248,214,122,' + (0.06 * a) + ')'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-14, -170); ctx.lineTo(14, -170); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    D.win8(ctx, x, y, w, h);
    ctx.save(); ctx.translate(D.W / 2, y + 8); ctx.scale(2, 2); D.text(ctx, '{y}' + e.title + '{/}', 0, 0, P('gold', 4), 'center'); ctx.restore();
    var ty = y + 30, tx = x + 16, tw = w - 32;
    if (g.look) {
      var fx = x + 50, fy = y + 112;
      if (D.spr.has(g.look)) { ctx.save(); ctx.globalAlpha = a; D.spr.draw(ctx, g.look, 'idle', 0, this.t, fx, fy, {}); ctx.restore(); }
      else if (!D.spr.failed(g.look)) D.text(ctx, ['.', '..', '...'][(this.t >> 4) % 3], fx, fy - 30, P('stone', 5), 'center');
      for (var s = 0; s < 8; s++) { var an = s * Math.PI / 4 + dt / 30, rr = 26 + Math.sin(dt / 12 + s) * 4; ctx.fillStyle = s % 2 ? P('gold', 4) : P('bone', 2); ctx.fillRect(Math.round(fx + Math.cos(an) * rr), Math.round(fy - 26 + Math.sin(an) * rr * 0.8), 2, 2); }
      tx = x + 100; tw = w - 116;
    }
    e.lines.forEach(function (l) { D.wrap(l, tw).forEach(function (t) { D.text(ctx, t, tx, ty, P('bone', 1)); ty += 10; }); ty += 4; });
    if (dt >= 40) D.hint(ctx, 'E, X or a click', D.W / 2, y + h - 12, P('stone', 4), 'center');
  };

  // ------------------------------------------------------------------ the shops' icons, 12 x 12 (as js/icons.js draws the ring's: a map, the palette's colours)
  var ICONS = {
    paw: ['............', '..oo....oo..', '.oLLo..oLLo.', '.oLLo..oLLo.', '..oo.oo.oo..', '....oLLo....', '..ooLLLLoo..', '.oLLLllLLLo.', '.oLLllllLLo.', '..oLLLLLLo..', '...oooooo...', '............'],
    claw: ['............', '..oooo......', '.oRRRRo.....', 'oRRRRRRo....', 'oRRooRRRo...', '.oo..oRRRo..', '......oRRRoo', '...oooooRRRo', '..oRRRRRRRo.', '.oRRRRRRRo..', '..oooooo....', '............'],
    sword: ['.........oo.', '........oSso', '.......oSso.', '......oSso..', '.oo..oSso...', '.ogo.Sso....', '..ogoso.....', '...ogo......', '..oLgo......', '.oLo.ogo....', 'oLo...oo....', '.o..........'],
    boulder: ['............', '....oooo....', '..ooSSSSoo..', '.oSSsSSSSSo.', '.oSsssSSSSo.', 'oSSSSSSsSSSo', 'oSSSSSSssSSo', 'oSSsSSSSSSSo', '.oSSSSSSSSo.', '..ooSSSSoo..', '....oooo....', '............'],
    eye: ['............', '....oooo....', '..ooVVVVoo..', '.oVVwwwwVVo.', 'oVVwwoowwVVo', 'oVwwooMowwVo', 'oVwwoooowwVo', 'oVVwwoowwVVo', '.oVVwwwwVVo.', '..ooVVVVoo..', '....oooo....', '............'],
    crown: ['............', '............', '.o...oo...o.', 'oRo.oRRo.oRo', 'ogo.oggo.ogo', 'oggoggggoggo', 'oggggggggggo', 'ogRggVVggRgo', 'oggggggggggo', 'oooooooooooo', '............', '............'] // (THE VILLAINS, 10-17)
  };
  var icache = {};
  function icon(name) {
    if (icache[name]) return icache[name];
    var R = D.PAL.ramps, col = { o: R.outline[0], w: R.bone[2], s: R.silver[6], S: R.silver[4], g: R.gold[3], R: R.red[4], L: R.leather[3], l: R.leather[1], V: R.violet[4], M: R.moss[2] };
    var map = ICONS[name] || ICONS.eye, cv = document.createElement('canvas'); cv.width = 12; cv.height = 12;
    var x = cv.getContext('2d');
    for (var r = 0; r < 12; r++) for (var q = 0; q < 12; q++) { var ch = map[r][q]; if (ch !== '.' && col[ch]) { x.fillStyle = col[ch]; x.fillRect(q, r, 1, 1); } }
    return (icache[name] = cv);
  }
  PD.icon = icon;
})();
