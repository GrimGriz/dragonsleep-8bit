/* DEEP16 -- THE RESTS ON THE ROAD, AND THE COMPUTER'S (2026-12-23, the rests seat on the road to Deepholm's door; cloud-notes/road-to-deepholm/QUEUE.md item 26), on his words:
   "Tiny hut let's them sleep anywhere on the road but dome whorls are pricey"; "the AI might have to learn it can use rope trick and tiny hut. Having a rope work for rope trick (it
   runs on spider web) might need built".
     THE FLOOR   Rope Trick and the Tiny Hut from the menu on the road's own floors (hw_*), as on THE WORLD: FA.floorRest gives js/house.js H.fieldOnFloor its tent, its hour and its
                 night; the hut's night is the house's own sleep (H.sleepOnFloor), eight hours, one in twenty-four, no watches
     THE AI      a party the computer plays, between fights: FA.rest(B, o), a floor's generator. It asks FA.plan (what, and why) and does it by the menu's own casts and the house's
                 own rests, till nothing is worth doing. Off unless FA.on. FA.shop(B) buys the whorl and the rope from whoever sells them where they stand; FA.wake(B) is the day
                 the AI prepares; FA.keeps(u) the slot it keeps for the rope
   Nothing here gives a rest the player's menu would refuse. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, H = D.house, HW = D.highway, R = D.roam, M = D.mines, MG = D.magic, Cn = D.counter, H16 = D.hours;
  if (!H || !HW || !M || !H.field) return;
  var FA = D.fieldai = { on: false, log: [] }, FD = H.field, RU = DS.R;
  var spell = function (id) { return DS.DATA.spells[id]; }, itemName = function (id) { return (DS.DATA.items[id] || {}).name || id; };

  // ---------------------------------------------------------------- THE FLOOR
  FA.LINES = { coming: 'Not with them coming.', bed: 'There are beds here, and a hearth. No need of it.', wake: 'The dome thins, and goes. The road is as you left it.' }; // (the seat's drafts: invented.json fieldrest-1223)
  FA.tentWhy = function (B) { // ('' where a rest spell may be cast on a floor now; else why not)
    if (!B || !B.roam || !R.def || !HW.isFloor(R.def.key) || R.def.room || B.roam.mode !== 'walk') return DS.DATA.text['g.noRestHere'].t;
    if (FA.STATIONS.indexOf(R.def.key) >= 0) return FA.BEDS[R.def.key](B.roam.flags || {}) ? FA.LINES.bed : DS.DATA.text['g.noRestHere'].t; // (a station with its own beds; and Third Lamp while the drow have it)
    return R.tracking(B.roam).length ? FA.LINES.coming : '';
  };
  FA.STATIONS = [HW.LAMP1, HW.LAMP2, HW.LAMP3];
  FD.floorRest = function (B, env) { // (js/house.js H.fieldOnFloor hands its env over)
    env.tentWhy = FA.tentWhy(B); env.tent = !env.tentWhy; if (!env.tent) return;
    env.shortRest = function () { return FA.ropeRest(B); };
    env.longRest = function () { B.roam.hutNight = 1; B.menu = null; if (B.menuClosed) B.menuClosed(); return []; }; // (the night is the floor's next beat: FA.hutPlay)
  };
  FA.ropeRest = function (B) { // (the hour, the tent's rest on every sheet, the figures again)
    var lo = M.clockOn(B, 1), ls = H.shortRestOnFloor(B, { rest: function (party) { H.trail('rest', 'Rope Trick: a short rest'); return FD.tentRest(party); } }), ln = M.lightNow(B); return ls.concat(lo, ln ? [ln] : []);
  };
  // the dome, seen (12-23, the eyes seat: the morning said it thinned and went, and there had never been one on the screen): a stand-in drawn in code, over the party's five squares, up over a third of a second and thinned out after
  FA.dome = function (B) {
    var t = B.roam.token, m = B.map, iso = D.iso, s = m.at(t.x, t.y), t0 = B.t, end = null, p = { kind: 'hutdome', sq: s, depth: t.x + t.y + 2.6, gz: s ? s.gz : 0, draw: function (ctx) {
      var a = Math.min(1, (B.t - t0) / 20) * (end == null ? 1 : Math.max(0, 1 - (B.t - end) / 45)), c = iso.center(t.x, t.y, p.gz), q = iso.toScreen(c.x, c.y), rx = 100, ry = 48, h = 92;
      if (end != null && a <= 0) { m.props = m.props.filter(function (w) { return w !== p; }); m.sorted = null; return; }
      ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(q.x, q.y, rx, h, 0, Math.PI, 0); ctx.ellipse(q.x, q.y, rx, ry, 0, 0, Math.PI); ctx.closePath(); ctx.fillStyle = 'rgba(96,120,200,0.26)'; ctx.fill(); ctx.strokeStyle = 'rgba(176,200,255,0.75)'; ctx.stroke();
      ctx.strokeStyle = 'rgba(176,200,255,0.22)'; [0.35, 0.7].forEach(function (k) { ctx.beginPath(); ctx.ellipse(q.x, q.y, rx * k, h, 0, Math.PI, 0); ctx.stroke(); }); ctx.beginPath(); ctx.ellipse(q.x, q.y - h * 0.5, rx * 0.86, ry * 0.8, 0, 0, Math.PI); ctx.stroke(); ctx.restore();
    } };
    m.props.push(p); m.sorted = null; return { p: p, off: function () { if (end == null) end = B.t; } };
  };
  // THE DOOR TO SEE IT (an eyes card's; ?roam=<a road floor>&hut): the hut's night the floor's next beat, once, nothing cast and nothing carried
  FA.door = function (B) { var q = String(R.q || ''); if (!/[?&]roam=/.test(q) || !/[?&]hut(&|=|$)/.test(q) || FA.doorDone === q || !B || !B.roam || B.roam.mode !== 'walk' || B.t < 60 || FA.tentWhy(B)) return; FA.doorDone = q; B.roam.hutNight = 1; B.card(R.wrap([DS.DATA.text['g.tinyHut'].t]), 260); };
  FA.hutDue = function (B) { FA.door(B); return !!(B && B.roam && B.roam.hutNight && B.roam.mode === 'walk' && !B.menu); };
  FA.hutPlay = function* (B) {
    B.roam.hutNight = 0; B.roam.path = null; H.trail('rest', 'the Tiny Hut, on ' + R.def.key); var dm = FA.dome(B); yield 90; // (the whorl's words read before the dark, the dome over them)
    var hrs = H.LONG_HOURS, h1 = (M.hourNow(R.q, B) + hrs) % 24, def = R.def, s0 = def.save; if (!(R.house() && H.playing)) B.roam.hour = h1;
    def.save = true; try { yield* H.sleepOnFloor(B, { line: FA.LINES.wake, title: M.wakeAt(h1).title, music: 'inn', hours: hrs, dome: true, before: function () { M.lightNow(B); } }); } finally { def.save = s0; dm.off(); } // (the save asked, as in the caves' pocket: his 09-28 "allow saves")
  };
  if (H16 && H16.BEATS) H16.BEATS.push({ due: FA.hutDue, play: FA.hutPlay });

  // ---------------------------------------------------------------- WHAT THE COMPUTER SEES
  // (the four's own figures: the bench's driver marks every figure a guest, so the sheet is asked)
  FA.four = function (B) { return B.roam.members.filter(function (u) { return u.src && !u.src.guest && !u.dead; }); };
  var has = function (B) { return function (id) { return (B.inv || []).some(function (s) { return s.id === id && s.n > 0; }); }; };
  var hdOf = function (u) { return u.src.hdLeft != null ? u.src.hdLeft : u.src.lvl; };
  var sheet = function (u) { return Object.assign({}, u.src, { slots: u.slots, slotsMax: u.slotsMax || u.src.slotsMax }); };
  FA.caster = function (B, id) { // (one on their feet who could cast it from the menu now: the day's, the slot, the part)
    var sp = spell(id); if (!RU.restPart(sp, has(B))) return null;
    return FA.four(B).filter(function (u) { var h = sheet(u); return u.hp > 0 && RU.castable(h, 'field').indexOf(id) >= 0 && sp.level <= RU.maxSlotLevel(h) && (sp.ritual || RU.lowestSlot(h, sp.level)); })[0] || null;
  };
  FA.look = function (B) {
    var f = FA.four(B), hp = 0, mx = 0, sl = 0, sm = 0, dice = 0, rope = 0, spent = [];
    f.forEach(function (u) {
      var miss = u.maxhp - Math.max(0, u.hp), one = ((RU.CLASSES[u.src.cls] || {}).hd || 8) / 2 + 0.5 + DS.mod(u.src.abil.con); hp += Math.max(0, u.hp); mx += u.maxhp;
      dice += Math.min(miss, Math.floor(hdOf(u) * Math.max(0, one))); if (u.hp > 0) rope += Math.min(miss, Math.ceil(u.maxhp / 2));
      (u.slotsMax || u.src.slotsMax || []).forEach(function (n, i) { sm += n * (i + 1); sl += ((u.slots || [])[i] || 0) * (i + 1); });
      if (u.src.cls === 'fighter' && !(u.feats || {}).actionSurge) spent.push(u.name + '\'s Action Surge');
    });
    var pct = function (a, b) { return b ? Math.round(100 * a / b) : 100; };
    var wz = f.filter(function (u) { if (u.src.cls !== 'wizard' || !(u.feats || {}).arcaneRecovery || u.hp <= 0) return false; var gone = 0; (u.slotsMax || []).slice(0, 5).forEach(function (n, i) { gone += (n - (u.slots[i] || 0)) * (i + 1); }); return gone >= Math.ceil(u.src.lvl / 2); })[0] || null;
    return { hp: pct(hp, mx), slots: pct(sl, sm), dice: pct(dice, mx), rope: pct(rope, mx), arcane: wz, spent: spent, down: f.filter(function (u) { return u.hp <= 0; }).length, long: H.longOpen(H.LONG_HOURS) };
  };
  // the beds of the road: where one is open now, and how many floors off (the journal's own ways: js/roadheld.js WY.ways)
  FA.BEDS = {}; FA.BEDS[HW.LAMP1] = FA.BEDS[HW.LAMP2] = function () { return true; }; FA.BEDS[HW.LAMP3] = function (f) { return HW.lamp3Held(f) && (!!f.lamp3 || R.def.key === HW.LAMP3); }; if (D.solskaft) FA.BEDS[D.solskaft.GARRISON] = function (f) { return !!f.captainHome; };
  if (HW.WAR) FA.BEDS['hw_deepway'] = function (f) { return !!f['seen:hw_deepway']; };
  FA.bed = function (B) {
    var f = B.roam.flags || {}, q = [[R.def.key, 0, null]], seen = {}, W = HW.GUIDE; seen[R.def.key] = 1;
    while (q.length) { var c = q.shift(); if (FA.BEDS[c[0]] && FA.BEDS[c[0]](f)) return { key: c[0], off: c[1], way: c[2] }; if (W) W.ways(c[0]).forEach(function (w) { if (!seen[w[0]]) { seen[w[0]] = 1; q.push([w[0], c[1] + 1, c[2] || w[1]]); } }); }
    return null;
  };
  FA.setAhead = function (B) { var W = HW.GUIDE, f = B.roam.flags || {}; return !!(W && W.mine(f.pin) && !/^(halls|hwbringhome)$/.test(f.pin)); }; // (the journal's pinned mission still has its fight to come)

  // ---------------------------------------------------------------- THE PLAN: { do: 'hour' | 'rope' | 'hut' | 'bed' | 'wait' | 'go' | null, why }. o.ahead: a set fight ahead (else the journal's word)
  FA.HURT = 75; FA.WORN = 50; FA.SPENT = 35; FA.NEAR = 1; FA.FAR = 3; FA.WAIT = 16; // (FA.WAIT: the longest it will wait, by the menu's own TILL A LONG REST, for the day's long rest to come round)
  FA.plan = function (B, o) {
    o = o || {}; var s = FA.look(B), ahead = o.ahead != null ? !!o.ahead : FA.setAhead(B), bed = FA.bed(B), st = s.hp + ' in 100 hit points, ' + s.slots + ' of the slots', no = function (w) { return { do: null, why: w, saw: s }; }, yes = function (d, w, x) { return Object.assign({ do: d, why: w, saw: s }, x || {}); };
    if (B.roam.mode !== 'walk' || R.tracking(B.roam).length) return no('not now');
    var worn = s.slots < FA.WORN || s.hp + s.dice < FA.WORN, here = bed && bed.off === 0;
    if (s.long && here && (worn || s.hp < FA.HURT)) return yes('bed', 'a bed where they stand, the day\'s long rest owed: ' + st);
    if (s.long && worn) {
      if (bed && bed.off <= FA.NEAR && !o.stay) return yes('go', 'a bed ' + bed.off + ' floor off, and the day\'s long rest owed: ' + st, { to: bed });
      var hc = ahead && !FA.tentWhy(B) && FA.caster(B, 'tinyhut'); if (hc) return yes('hut', 'the day\'s long rest owed, a set fight ahead and no bed near: ' + st + '. It costs a ' + itemName('domewhorl'), { by: hc });
    }
    if (s.down && s.dice) return yes('hour', s.down + ' down: ' + st);
    var rc = !FA.tentWhy(B) && FA.caster(B, 'ropetrick');
    if (s.hp < FA.HURT) {
      if (s.hp + s.dice >= FA.HURT || (s.dice && !rc)) return yes('hour', 'hurt, and the hit dice are there: ' + st);
      if (rc && s.rope >= 20) return yes('rope', 'hurt past what the hit dice give (' + s.dice + ' in 100), and the rope gives ' + s.rope + ': worth the 2nd-level slot', { by: rc });
      if (s.dice) return yes('hour', 'hurt, and the last of the hit dice: ' + st);
    }
    if (s.arcane) return yes('hour', s.arcane.name + '\'s Arcane Recovery is worth an hour: ' + st);
    if (!s.long && (s.slots < FA.SPENT || s.hp + s.dice < FA.WORN) && H.longWait(H.LONG_HOURS) <= FA.WAIT && !o.hurry) { // (slept too lately, and the short rests have given what they can: the wait, then the bed here or the hut -- a short rest goes with it, as the menu's does)
      if (here || (ahead && !FA.tentWhy(B) && FA.caster(B, 'tinyhut'))) return yes('wait', 'too worn to go on, and ' + Math.round(H.longWait(H.LONG_HOURS) * 10) / 10 + ' hours till the day\'s long rest, with ' + (here ? 'a bed here' : 'a ' + itemName('domewhorl') + ' for it') + ': ' + st);
    }
    if (s.long && worn && bed && bed.off <= FA.FAR && !o.stay) return yes('go', 'no hut to be had, and a bed ' + bed.off + ' floors off: ' + st, { to: bed });
    return no('fit to go on: ' + st);
  };

  // ---------------------------------------------------------------- THE REST, done. A floor's generator: `yield* D.fieldai.rest(B)` between fights. Returns (and leaves in FA.last) what was done, each { do, why }.
  // 'go' is not walked here: the caller walks to `to.way`, floor by floor, and asks again there. o: { ahead, stay: never ask for the walk to a bed }
  FA.rest = function* (B, o) {
    var did = FA.last = []; if (!FA.on || !B || !B.roam) return did;
    for (var k = 0; k < 5; k++) {
      var p = FA.plan(B, o), id = p.do === 'rope' ? 'ropetrick' : 'tinyhut', t0 = H.now(); if (!p.do) { FA.why = p.why; break; }
      var rec = { do: p.do, why: p.why, at: R.def.key, to: p.to }; did.push(rec); FA.log.push(rec); if (p.do === 'go') break;
      if (p.do === 'hour') B.card(R.wrap(M.shortRestHere(B)), 240);
      else if (p.do === 'wait') B.card(R.wrap(H16.placeTill(B, H.LONG_HOURS)), 240); // (M > WAIT > TILL A LONG REST: js/hours.js)
      else if (p.do === 'bed') yield* H.sleepOnFloor(B, { hours: H.LONG_HOURS });
      else { var said = H.fieldOnFloor(B, 'cast', { h: p.by, sp: spell(id) }, function (u) { return u; }); B.card(R.wrap(said), 240); if (FA.hutDue(B)) yield* FA.hutPlay(B); else if (H.now() === t0) { rec.refused = said.join(' '); break; } }
      if (B.roam.mode !== 'walk' || D.top() !== B) break; // (the night brought somebody, and it went badly)
      if (p.do === 'bed' || p.do === 'hut') FA.wake(B); else FA.arcane(B, rec);
      yield 20;
    }
    return did;
  };
  FA.arcane = function (B, rec) { var s = FA.look(B); if (s.arcane) { rec.arcane = true; H.fieldOnFloor(B, 'skill', { h: s.arcane, s: 'arcane' }, function (u) { return u; }); } };

  // ---------------------------------------------------------------- THE DAY'S SPELLS, by the computer. A fight's own day leaves Rope Trick out (RULED 10-05, "2 yes": js/rules.js prepRanked, untouched). On the
  // road, with a rope or a skein in the pack, it takes a place: a free one, else the last-ranked fight spell's, and that is SAID, on the card and in what is returned:
  // { rope: prepared, instead: the fight spell that went, or null }. The Tiny Hut is a ritual and takes no place
  FA.day = function (h, part) {
    if (h.cls !== 'wizard' || (h.known || []).indexOf('ropetrick') < 0) return { rope: false, instead: null };
    var n = RU.prepCount(h), day = D.save.prepDefault(h).slice(0, n), was = null;
    if (part && day.indexOf('ropetrick') < 0) { if (day.length >= n) was = day.pop(); day.push('ropetrick'); }
    h.prepared = day; return { rope: day.indexOf('ropetrick') >= 0, instead: was };
  };
  FA.DAY = '{who} prepares Rope Trick today, and leaves {spell} in the book.';
  FA.wake = function (B) { // (only on waking: after a long rest, or by a bench that stands them rested at a bed)
    if (!FA.on) return null; var out = null;
    FA.four(B).forEach(function (u) { if (u.src.cls !== 'wizard') return; out = FA.day(u.src, !!RU.restPart(spell('ropetrick'), has(B))); u.known = RU.castable(u.src, 'battle', D.save.spell); if (u.prepared) u.prepared = u.src.prepared.slice(); /* (the figure casts by its own list: js/save.js knownOf) */ if (out.instead) { out.said = FA.DAY.replace('{who}', u.name).replace('{spell}', spell(out.instead).name); B.card(R.wrap([out.said]), 240); } });
    // (and the morning's Mage Armor, as a player's morning page offers it: its slot paid)
    FA.four(B).forEach(function (u) { var h = sheet(u); if (u.hp > 0 && u.src.prepared && u.src.prepared.indexOf('mageArmor') >= 0 && !RU.armored(u.src) && !(u.conds || {}).mageArmor && RU.lowestSlot(h, 1)) H.fieldOnFloor(B, 'cast', { h: u, t: u, sp: spell('mageArmor') }, function (x) { return x; }); });
    return FA.dayLast = out;
  };

  // THE SLOT KEPT: the last 2nd-level slot of a computer's caster who could work the rope, till a friend is down
  FA.keeps = function (u) {
    var B = D.battle; if (!FA.on || !u || !u.classAI || !u.src || !B || !B.roam || (u.slots || [])[1] !== 1 || (u.src.prepared || []).indexOf('ropetrick') < 0 || !RU.restPart(spell('ropetrick'), has(B))) return false;
    return !FA.four(B).some(function (x) { return x.hp <= 0; });
  };
  var levels0 = MG.slotLevels;
  MG.slotLevels = function (u, lvl) { var out = levels0.apply(this, arguments); return FA.on && FA.keeps(u) ? out.filter(function (l) { return l !== 2; }) : out; };

  // ---------------------------------------------------------------- THE SHELVES: one whorl and a rope, from whoever sells them on the floor they stand on, at the shelf's price. FA.PURSE: silver kept back
  FA.PURSE = 50;
  FA.shop = function (B) {
    var bought = [], got = has(B), knows = function (id) { return FA.four(B).some(function (u) { return (u.src.known || []).indexOf(id) >= 0; }); };
    var want = [['domewhorl', knows('tinyhut') && !got('domewhorl')], ['rope', knows('ropetrick') && !RU.restPart(spell('ropetrick'), got)]].filter(function (w) { return w[1]; });
    if (!Cn || !want.length) return bought; var st = Cn.state(B);
    B.units.forEach(function (u) {
      var v = u.npc && Cn.VENDORS[u.npc], sh = v && v.shop && (DS.DATA.shops || {})[v.shop]; if (!sh) return;
      want.forEach(function (w) { var id = w[0], pr = (sh.prices || {})[id] || DS.DATA.items[id].price; if (got(id) || (sh.items || []).indexOf(id) < 0 || st.silver() < pr + FA.PURSE) return; st.silver(-pr); Cn.give(st, id, 1); bought.push({ id: id, price: pr, from: u.npc }); });
    });
    return bought;
  };
})();
