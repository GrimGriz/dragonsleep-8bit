/* DEEP16 — the play record (09-29, Griz at the usage cliff: "give &party=ours a 'you play them human' mode that records how I
   play them into a file I can run by you"). On the tester ladder with P (YOU PLAY), a fight's o.record keeps every answer the
   player gives: the command (or the prompt answered), where the one answering stood and what was left of the turn, and at the start
   of each of our four's turns the state round them and what the class AI would have done there (js/tactics.js TX.plans, its best
   three for the action and two for the bonus action). What happened after each answer (the fight's log lines) rides with it.
   Kept per browser (deep16.plays, the last 40 fights); R on the tester ladder saves them all to one file, and C after it clears the ones
   that file holds (10-04: each save writes the whole record, so an uncleared one is written again into the next). */
'use strict';
(function () {
  var D = window.D16, G = D.grid;
  // (and no more than ROOM characters of the browser's storage, 10-03: forty whole fights filled it to its edge and the Pocket DM's roster
  // write was the one refused -- and grimgriz.github.io is one origin for every game on his Pages, so the room is shared)
  var KEY = 'deep16.plays', KEEP = 40, ROOM = 1500000;
  var REC = D.rec = {};
  // THE SNOOT'S GRID FIGHTS, KEPT APART (11-24, Griz, day 16 of a play: "any of the snoot make it into play records?"): a Snoot day sends the grid many battles
  // (deep16/js/headless.js H.serve, H.record: `fight: 'snoot-headless'`), and forty of them in deep16.plays would push every story fight out of it. So they keep in
  // a store of their own, SNOOT, with its own count and its own room, written straight to the browser's storage -- never through D.store.set, whose refusals
  // are made room for out of deep16.plays (js/core.js) -- and they are the first to give way: a save or a story fight the browser refuses takes their oldest
  // half before it takes a story fight (REC.room, write below). R's file carries them after the story's fights, each marked by its `fight`; CLEAR RECORD takes
  // them with the rest of what that file holds; REC.count counts them (it is what R would write)
  var SNOOT = 'deep16.plays.snoot', SNOOT_KEEP = 40, SNOOT_ROOM = 600000;
  REC.SNOOT_KEY = SNOOT; REC.SNOOT_KEEP = SNOOT_KEEP; REC.SNOOT_ROOM = SNOOT_ROOM;
  function snootAll() { try { var v = window.localStorage.getItem(SNOOT); var a = v ? JSON.parse(v) : []; return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function snootSet(all) { try { if (all.length) window.localStorage.setItem(SNOOT, JSON.stringify(all)); else window.localStorage.removeItem(SNOOT); return true; } catch (e) { return false; } }
  // the Snoot's oldest half gone, for a write refused elsewhere (false: it had none to give)
  function snootGive() { var a = snootAll(); if (!a.length) return false; a.splice(0, Math.ceil(a.length / 2)); if (!snootSet(a)) snootSet([]); return true; }
  REC.snootAll = snootAll;
  REC.keepSnoot = function (r) {
    if (!r || !r.started) return false;
    r = JSON.parse(JSON.stringify(r)); r.fight = r.fight || 'snoot-headless';
    var all = snootAll().filter(function (f) { return !(f && f.fight === r.fight && f.started === r.started); });
    all.push(r);
    while (all.length > SNOOT_KEEP) all.shift();
    var sizes = all.map(function (f) { return JSON.stringify(f).length; }), total = sizes.reduce(function (a, b) { return a + b; }, 0);
    while (total > SNOOT_ROOM && all.length > 1) { total -= sizes.shift(); all.shift(); }
    if (total > SNOOT_ROOM) all.forEach(function (f) { if (f.log && f.log.length > 400) f.log = f.log.slice(0, 200).concat(['... (' + (f.log.length - 400) + ' lines cut: the Snoot\'s room is ' + SNOOT_ROOM + ' characters) ...']).concat(f.log.slice(-200)); }); // (one fight past the whole room: its log's head and tail)
    var ok = snootSet(all);
    while (!ok && all.length > 1) { all.shift(); ok = snootSet(all); }
    if (!ok) { all.forEach(function (f) { delete f.log; }); ok = snootSet(all); }
    return ok;
  };

  function logText(e) { return typeof e === 'string' ? e : (e && e.text) || ''; }
  function isUnit(v) { return v && typeof v === 'object' && v.id != null && v.side && v.hp != null; }
  // a command made plain for the file: a unit becomes its id, the rest kept to a shallow copy (no functions, no loops)
  function plain(v, depth) {
    depth = depth || 0;
    if (v == null || typeof v !== 'object') return typeof v === 'function' ? undefined : v;
    if (isUnit(v)) return v.id;
    if (depth > 3) return '...';
    if (Array.isArray(v)) return v.map(function (x) { return plain(x, depth + 1); });
    var o = {};
    Object.keys(v).forEach(function (k) { var x = plain(v[k], depth + 1); if (x !== undefined) o[k] = x; });
    return o;
  }
  // one off its ground, in the record's words (12-11, Griz: "'SQUARES and the move lines should print a flier's height. It isn't built.' - definitely, creatures are on a
  // 3D grid really"): grid.js G.heightWord; null on its ground, or where the grid cannot say
  function upOf(w) { try { return G.heightWord ? G.heightWord(w) : null; } catch (e) { return null; } }
  function brief(B, w, u) {
    var o = { id: w.id, name: w.name, at: [w.x, w.y], hp: w.hp, maxhp: w.maxhp, conds: Object.keys(w.conds || {}) };
    if ((w.size || 1) > 1) o.size = w.size; // (a big one's squares from its corner: dev/records.py prints it with the square, 11-05)
    var up = upOf(w); if (up) o.up = up; // (off its ground: "aloft 10 ft", "clinging 15 ft up", "riding Lymen" -- G.heightWord, 12-11: a stirge over a centipede read as two on 9,9)
    if (typeof w.facing === 'number' && D.spr && D.spr.FACINGS) o.facing = D.spr.FACINGS[w.facing] || w.facing; // (which way it looks, S..SE: a hide against its sight cone read from the record -- RULED 12-03, Griz: "leans 1-6 from the fixes seat", the audit's 4; his 11-30 23:14:47 SEEN-then-HIDDEN could not be settled without it)
    if (u) { o.dist = G.dist(u, w); try { o.seen = !!D.magic.sees(B, u, w); } catch (e) { /* (the sight question can't be asked here) */ } }
    return o;
  }
  // (11-03, the desk's read of his Hex bout: `hp: u.maxhp` read 26 for a hero who came in at 13/26, hiding the wounds carried into the fight. hp is the hero's hit points as the
  // block is taken -- at the first answer the player gives, note() below -- and maxhp stands beside it; a fight's rec.hp0 { id: hp }, where REC.start snapshots it, is the
  // hp at the very start and wins when it is there, for a hero struck before that first answer)
  function startHp(u) { var h0 = D.battle && D.battle.rec && D.battle.rec.hp0; return h0 && h0[u.id] != null ? h0[u.id] : u.hp; }
  // (11-10, his record of 11-09 read: PARTY wrote `slots: u.slotsMax`, the maxima, so a fight entered with slots spent read whole, and no gear at all -- a record could not show what a
  // ladder carried between its fights. Now `slots` is what it came in with (rec.slots0, as hp0), `slotsMax` beside it, `equip` what it wears, and the fight's pack rides the record)
  function startSlots(u) { var s0 = D.battle && D.battle.rec && D.battle.rec.slots0; return s0 && s0[u.id] ? s0[u.id].slice() : u.slots && u.slots.slice(); }
  function worn(u) { var e = u.src && u.src.equip, o = {}; if (!e) return undefined; Object.keys(e).forEach(function (k) { if (e[k]) o[k] = e[k]; }); if (u.offhandThrown && o.offhand) { o.offhandThrown = o.offhand; delete o.offhand; } return o; } // (the off hand's weapon thrown and not yet back: the hand empty, its weapon named apart -- 11-21, his "party 'equip' menu showed dagger equipped (round after 2 throws)")
  REC.partyEquip = worn;
  function packOf(B) { return (B.inv || []).filter(function (s) { return s && s.n > 0; }).map(function (s) { return { id: s.id, n: s.n }; }); }
  // ours in the party blocks: the heroes and the guests, a familiar -- not a summoned beast (11-10: Conjure Animals' eight wolves stood in PARTY END as party)
  // (11-16, the bug seat, his record's lead "town0 barnGoblin in the inn fight's PARTY": a floor's own people stand on its fights as allies, side 'party', with no hero's sheet
  // -- js/town.js, the chained one in the inn's barn among them -- and are nobody's party)
  function folk(w) { return typeof w.npc === 'string' && !w.src && !w.familiar; }
  function ours(w) { return w.side === 'party' && !w.summon && !folk(w); }
  function sheet(u) {
    return { id: u.id, name: u.name, cls: u.cls, lvl: u.lvl, subclass: u.subclass, hp: startHp(u), maxhp: u.maxhp, ac: D.rules && D.rules.ac ? D.rules.ac(u) : u.baseAC,
      weapon: u.weapon && u.weapon.id, slots: startSlots(u), slotsMax: u.slotsMax && u.slotsMax.slice(), equip: worn(u), known: (u.known || []).slice(), darkvision: u.darkvision || 0 };
  }
  function partyBlock(B) { var r = B.rec; var us = B.units.filter(ours); r.party = us.map(sheet); r.pack = packOf(B); r.partyUnits = (r.partyUnits || []).concat(us.filter(function (w) { return (r.partyUnits || []).indexOf(w) < 0; })); } // (partyUnits: the figures themselves, for PARTY END -- write, below)
  // (11-10, the LEAD in his record of 11-09: a watched turn's "AI would" read "TypeError: Cannot read properties of undefined (reading 'action')" in round 1 -- REC.aiTurn runs as the
  // turn comes up, before the AI's own turn begins it (RU.startTurn), so round 1 had no turn and later rounds the last one, spent. `fresh`: weighed on a turn as it begins)
  function freshTurn(u) { return { move: D.rules && D.rules.speedNow ? D.rules.speedNow(u) : u.speed || 30, action: 1, bonus: 1, attacksLeft: 0, attackAction: false, sneakUsed: false, disengaged: false, spellAction: null, bonusSpell: false, moved: 0, freeObj: false, climbLeft: u.climbs || 0 }; }
  function plans(B, u, bonus, n, fresh) {
    var had = Object.prototype.hasOwnProperty.call(u, 'turn'), T0 = u.turn, swap = fresh || !T0;
    try {
      if (swap) u.turn = freshTurn(u);
      var ps = D.tactics.plans(B, u, bonus).slice(0, n).map(function (p) { return { why: p.why, score: Math.round(p.score * 100) / 100 }; });
      // no plan worth the action (11-14, the AI lane: "AI would:" read blank with no foe in reach): what the turn does instead -- the walk, the Dash, READY -- said first
      var idle = !bonus && (!ps.length || ps[0].score <= 0.5) && D.tactics.idleWhy ? D.tactics.idleWhy(B, u) : null;
      if (idle) ps.unshift({ why: idle, score: 0 });
      return ps.slice(0, n);
    }
    catch (e) { return [{ why: 'the AI could not weigh this turn: ' + e, score: 0 }]; }
    finally { if (swap) { if (had) u.turn = T0; else delete u.turn; } }
  }
  // the state at the start of one of our four's turns, and what the AI would do there
  function turnStart(B, u, fresh) {
    var live = function (w) { return !w.dead && w.hp > 0 && !w.left && !w.fled; };
    var o = { slots: u.slots && u.slots.slice(), conds: Object.keys(u.conds || {}), torch: u.torch && u.torch.lit ? (u.torch.kind === 'lantern' ? (u.torch.hood ? (u.torch.item || 'lantern') + ' (hooded)' : (u.torch.item || 'lantern')) : true) : false,
      foes: B.units.filter(function (w) { return w.side !== u.side && live(w) && !w.bystander; }).map(function (w) { return brief(B, w, u); }),
      allies: B.units.filter(function (w) { return w.side === u.side && w !== u && live(w) && !folk(w) && !w.bystander; }).map(function (w) { return brief(B, w, u); }),
      folk: B.units.filter(function (w) { return w !== u && live(w) && (folk(w) || w.bystander); }).map(function (w) { return brief(B, w, u); }), // (a bystander -- the lake's yielded Gennet, the offering; Elsbeth on the path -- folk, never a foe or an ally: his lake fight of 11-30 08:41:21 listed Gennet under foes, 12-02 evening) // (11-21, the reader of his 11-20 record: the gulch's Ettercap stood among ALLIES -- a floor's own people stand on its fights on the party's side, nobody's allies (ours, above): their own list, dev/records.py prints it)
      ai: u.hp > 0 && !u.dead ? plans(B, u, false, 3, fresh) : [], aiBonus: u.hp > 0 && !u.dead ? plans(B, u, true, 2, fresh) : [] }; // (one who is down has no plan to show: his Fare Home record's "AI would: strikes ... | disengages from 1" beside "Drill is down", 11-26)
    try { o.light = D.light.name(D.light.levelAt(B, u.x, u.y)); } catch (e) { /* (a lit map: nothing to say) */ }
    var up = upOf(u); if (up) o.up = up; // (the one whose turn it is, off its ground: the transcript's == header says it after its square, 12-11)
    return o;
  }
  // the log since the last answer goes to it: what that answer did
  // (11-03, the desk's read of his record: a card with an id REPLACES its own log entries -- battle.js Battle.card filters them out and pushes the new ones at the END, the log the
  // same length -- so flushing by count never saw a re-carded line: the Shield reaction's "SHIELD +5 ... MISS" and a TAKE IT's "HIT" never reached a transcript. Now the entries are
  // told by identity: an entry not seen before is new; one that re-cards a card's line is kept only where its text differs from what that card's line said when last written)
  // (11-03 night, the play records lane 2: written so, an amended line read twice -- the d20 once without its verdict, once with. A card AMENDED in place -- its head line
  // the same, as an attack's card is when the Shield or a TAKE IT changes its verdict -- now takes its earlier form of a changed line out of wherever it was written, so the
  // transcript reads the final form once, where it was last written. A card id reused for a NEW card, its head changed (the trophy's beats, one after another under one id),
  // keeps every line: those are the story, not drafts. cardAt[k][i] { s: the step it went under, or null for the opening; text }: where each card line was last written)
  function flush(B) {
    var r = B.rec, ls = B.logEntries || [], seen = r.seen || (r.seen = new WeakSet()), card = r.cardTxt || (r.cardTxt = {}), at = r.cardAt || (r.cardAt = {}), pos = {}, amend = {}, fresh = [], placed = [];
    var bare = function (t) { return String(t || '').replace(/^R\d+ /, ''); }; // (the round on the front of every card line: an amendment a round later is still the same card)
    ls.forEach(function (e) { // (the log's entries are all { id, text } objects: battle.js Battle.card, ai.js, roam.js, hex.js)
      if (!e || typeof e !== 'object') return;
      var k = e.id != null ? String(e.id) : null, i = k == null ? 0 : (pos[k] = (pos[k] == null ? 0 : pos[k] + 1));
      if (seen.has(e)) return;
      seen.add(e);
      if (k == null) { fresh.push(logText(e)); return; } // (an entry with no card: new once, as ever)
      var was = card[k] || (card[k] = []), wh = at[k] || (at[k] = []);
      if (i === 0) amend[k] = was[0] != null && bare(was[0]) === bare(e.text); // (the head the same: this card amended, not a new one under the old id)
      if (was[i] === e.text) return;
      if (amend[k] && wh[i]) unwrite(r, wh[i]); // (the line's earlier form out: only its final form stays)
      was[i] = e.text; fresh.push(logText(e)); placed.push({ k: k, i: i, text: logText(e) }); // (a card's line: new, or changed since it was last written)
    });
    if (!fresh.length) return;
    var dest = r.last || null;
    if (dest) dest.then = (dest.then || []).concat(fresh);
    else r.opening = (r.opening || []).concat(fresh); // (before the first answer -- the foes' first turns: kept for the transcript's head, 10-29)
    placed.forEach(function (p) { at[p.k][p.i] = { s: dest, text: p.text }; });
  }
  function unwrite(r, w) { var arr = w.s ? w.s.then : r.opening, j = arr ? arr.lastIndexOf(w.text) : -1; if (j >= 0) arr.splice(j, 1); }
  // what the answer came from, so a slip (a click that was meant for the wheel, the space bar early) can be told from a choice:
  // a mouse click (with where), the END key (space), the confirm key, another key by its name, or code (a helper, a test)
  function via(B) {
    if (B && B.recVia) return B.recVia; // (AUTO END by name: js/ui.js turnInput sets it round its own command -- it read 'code', the one answer that still did; the audit's 5, RULED 12-03)
    var I = D.input, m = I.mouse, E = I.edge || {}, k = Object.keys(E).filter(function (n) { return E[n]; });
    if (m.click) return 'click ' + m.x + ',' + m.y;
    if (m.rbtn) return 'right-click ' + m.x + ',' + m.y; // (the mouse's own right button: it ends a turn off anyone, asked only with no action taken -- js/ui.js; it read 'code' till 12-02, and the dens' two turns of 11-01 were taken for AUTO END's)
    if (E.end) return 'space (END)';
    if (E.a) return 'confirm key';
    return k.length ? 'key ' + k.join('+') : 'code';
  }
  var short = function (c) {
    if (!c || typeof c !== 'object') return String(c);
    var t = c.target && typeof c.target === 'object' ? (c.target.name || c.target.id || (c.target.units ? c.target.units.length + ' aimed' : '')) : c.target;
    return c.do + (c.id ? ' ' + c.id : '') + (c.slot ? ' L' + c.slot : '') + (t ? ' -> ' + t : '') + (c.x != null ? ' to ' + c.x + ',' + c.y : '');
  };
  // what a refused click was on: the tool, the square, the figure there (REC.refused)
  var clicked = function (c) { return (c.tool ? c.tool + ' ' : '') + (c.x != null ? 'at ' + c.x + ',' + c.y : '') + (c.name ? ' (' + c.name + ')' : ''); };
  // the fight as plain reading, for comparing tactics: each turn's start, each answer with how it was made, and what the log said after
  function transcript(steps, opening) {
    var out = (opening || []).length ? ['== before the first answer'].concat(opening.map(function (l) { return '      ' + l; })) : []; // (10-29, the notes seat in his record: the wolf spider's opening bite that dropped Aurdin was in the log alone)
    steps.forEach(function (s) {
      if (s.turnStart) out.push('', '== R' + s.round + ' ' + s.who + '  hp ' + s.hp + '  at ' + s.at.join(',') + (s.turnStart.up ? ' ' + s.turnStart.up : '') + '  AI would: ' + (s.turnStart.ai || []).map(function (a) { return a.why + ' ' + a.score; }).join(' | '));
      out.push('  ' + (s.tool && !s.cmd ? 'picked ' + s.tool + (s.spell ? ' (' + s.spell + ')' : '') + ', put away with no answer' : s.cmd ? (s.readied ? 'readied ' + s.readied + ': ' : '') + short(s.cmd) : s.ai ? '(the AI\'s turn)' : s.turnOf ? '(the ' + s.turnOf + '\'s turn)' : s.refused != null ? 'REFUSED' + (s.times > 1 ? ' x' + s.times : '') + ': ' + s.refused + (s.clicked ? '  -- ' + clicked(s.clicked) : '') : (s.prompt ? '[' + s.prompt.title + '] ' + s.answer : '?')) + '   (' + s.via + ')' + (s.left ? '  left: move ' + s.left.move + ', action ' + s.left.action + ', bonus ' + s.left.bonus + (s.left.attacksLeft ? ' (' + s.left.attacksLeft + ' attack' + (s.left.attacksLeft > 1 ? 's' : '') + ' of the action left)' : '') : '')); // (attacksLeft: Extra Attack's swing still in hand reads action 0 -- 12-19, the grid seat, his record of 12-09 20:35:13Z)
      (s.screen || []).forEach(function (l) { out.push('      on screen: ' + l); });
      (s.then || []).forEach(function (l) { out.push('      ' + l); });
    });
    return out;
  }
  function note(B, v) {
    var r = B.rec, req = B.req;
    if (!req || r.done) return;
    // (req.aim: a readied thing sprung, aimed by the player on another's turn -- js/ui.js aimInput. 11-06, the desk's read of his record: unwritten, its answer left no step, and
    // REC.tried took the spring's own orange card -- "Lymen: the readied Longsword, at the Darkmantle." -- for the why of a refusal. Now it is an answer, `readied`)
    var u = req.turn || (req.prompt && req.prompt.who) || (req.aim && req.aim.who);
    if (!u || u.side !== 'party') return; // (a prompt of the foes' is the AI's; only ours are the player's)
    flush(B);
    if (!r.party.length) partyBlock(B);
    var step = { round: B.round, who: u.id, at: [u.x, u.y], hp: u.hp, via: via(B) };
    r.nAns = (r.nAns || 0) + 1; // (answers counted: a tool picked and put away with none between is a step of its own -- toolWatch, below)
    var shown = (B.cards || []).map(function (c) { return (c.lines || []).map(function (l) { return window.DS.stripCodes(String(l)); }).join(' / '); }).filter(Boolean);
    if (shown.length) step.screen = shown; // (the cards on the screen when it was answered: what the player was looking at)
    if (req.turn) {
      var key = B.round + ':' + u.id;
      if (r.turnKey !== key) { r.turnKey = key; step.turnStart = turnStart(B, u); }
      step.cmd = plain(v);
      var T = u.turn || {};
      step.left = { move: T.move, action: T.action, bonus: T.bonus, attacksLeft: T.attacksLeft };
    } else if (req.aim) {
      var rdA = req.aim.rd || {};
      step.readied = rdA.what === 'move' ? 'move' : rdA.name || rdA.what || 'the readied';
      if (v) step.cmd = plain(v);
      else { step.prompt = { title: u.name + ': THE READIED ' + String(step.readied).toUpperCase() + ' (aimed)', lines: [req.aim.ctx && req.aim.ctx.why].filter(Boolean), opts: ['aim', 'HOLD'] }; step.answer = 'HOLD'; } // (X or the right button: held)
    } else {
      var p = req.prompt, opts = p.opts || [], hit = opts.filter(function (o) { return o.value === v; })[0];
      step.prompt = { title: p.title, lines: p.lines, opts: opts.map(function (o) { return o.label; }) };
      step.answer = hit ? hit.label : plain(v);
    }
    r.steps.push(step); r.last = step;
  }
  // A CLICK THE GAME TURNS AWAY (11-03, the play records lane 1: his clicks refused -- "No attack left this turn", out of reach, a dart refused -- reached the record only as a
  // card line in the log, never as a step, so a desk could not see what he tried; the 11-01 off-hand clicks were found only by their cards). A step of its own, `refused`
  // (the why: the card's words, or the error sound alone) and `clicked` { x, y, who, name, tool }, in its place among the answers; no `cmd`, so a reader counting the
  // answers skips it. The same refusal again at once counts up (`times`) rather than writing another
  REC.refused = function (B, u, why, at) {
    var r = B && B.rec;
    if (!r || r.done || !u || u.side !== 'party') return;
    flush(B);
    var L = r.last, same = L && L.refused === why && L.who === u.id && L.round === B.round && JSON.stringify(L.clicked || null) === JSON.stringify(at || null);
    if (same) { L.times = (L.times || 1) + 1; return; }
    if (!r.party.length) partyBlock(B);
    var step = { round: B.round, who: u.id, at: [u.x, u.y], hp: u.hp, via: via(), refused: why };
    if (at) step.clicked = at;
    if (B.req && B.req.turn === u) {
      var key = B.round + ':' + u.id, T = u.turn || {};
      if (r.turnKey !== key) { r.turnKey = key; step.turnStart = turnStart(B, u); }
      step.left = { move: T.move, action: T.action, bonus: T.bonus, attacksLeft: T.attacksLeft };
    }
    r.steps.push(step); r.last = step;
  };
  // A SWAP FROM THE M MENU'S EQUIP (12-02 evening, the fixes seat fixes-1202b, on the readers' lead "THE QUIVER IS EMPTY, NOT NOW still swaps": his 11-30 23:22:36 dens, R2,
  // read NOT NOW, then "Vivian stows one weapon and takes up the Quarterstaff (the action)" with no step between -- the prompt's NOT NOW benched clean (dev/bench16.js
  // records1202 1); the one way to that line with no answer is EQUIP in the M menu, js/ui.js fightSwap -> battle.js swapGear, and it wrote nothing). A step of its own now,
  // `cmd` { do: 'equip', id, kind } and `via` 'M menu EQUIP', in its place among the answers, so a reader sees the swap was the menu's and not the prompt's
  REC.equip = function (B, u, o) {
    var r = B && B.rec;
    if (!r || r.done || !u || u.side !== 'party' || !o) return;
    try {
      flush(B);
      if (!r.party.length) partyBlock(B);
      var step = { round: B.round, who: u.id, at: [u.x, u.y], hp: u.hp, via: 'M menu EQUIP', cmd: { do: 'equip', id: o.id || (o.cmd && o.cmd.id) || (o.e && o.e.id) || o.kind, kind: o.kind } };
      var T = u.turn || {};
      if (B.req && B.req.turn === u) { var key = B.round + ':' + u.id; if (r.turnKey !== key) { r.turnKey = key; step.turnStart = turnStart(B, u); } step.left = { move: T.move, action: T.action, bonus: T.bonus, attacksLeft: T.attacksLeft }; }
      r.steps.push(step); r.last = step;
    } catch (e) { (r.errors = r.errors || []).push(String(e)); } // (the record must never stop the swap)
  };
  // the click run (js/ui.js actAt, READY's aim): an answer came of it -- note() wrote it -- or it was turned away, with a refusal's card ({o} or {p}, the orange and the fear's
  // purple) or the error sound; a click that did nothing and said nothing (a wall clicked on MOVE) is not a refusal and leaves nothing. The card's own log lines are the why,
  // so they are not written again under it
  var CARD_NO = /^\{[op]\}/;
  REC.tried = function (B, u, at, run) {
    var r = B && B.rec;
    if (!r || r.done || r.trying || !u || u.side !== 'party') return run();
    flush(B);
    var n0 = r.steps.length, cards0 = (B.cards || []).slice(), err = false, sfx0 = D.sfx, out;
    r.trying = true;
    D.sfx = function (id) { if (id === 'error') err = true; return sfx0.apply(this, arguments); };
    try { out = run(); } finally { D.sfx = sfx0; r.trying = false; }
    if (r.done || r.steps.length !== n0) return out;
    var said = [];
    (B.cards || []).forEach(function (c) { if (cards0.indexOf(c) < 0 && c.lines && CARD_NO.test(String(c.lines[0] || ''))) c.lines.forEach(function (l) { said.push(window.DS.stripCodes(String(l))); }); });
    if (!said.length && !err) return out;
    try {
      var seen = r.seen || (r.seen = new WeakSet());
      (B.logEntries || []).forEach(function (e) { if (e && typeof e === 'object' && !seen.has(e) && said.some(function (s) { return logText(e).slice(-s.length) === s; })) seen.add(e); });
      REC.refused(B, u, said.length ? said.join(' / ') : 'the error sound, no card', at);
    } catch (e) { (r.errors = r.errors || []).push(String(e)); } // (the record must never stop the click)
    return out;
  };

  // A WATCHED FIGHT'S TURNS (11-03 night, the play records lane 4: the Wagon Road's fights 2-6 under &watch, 11-01, read `steps 0`, the log only): in a fight run with
  // &watch -- the ladder's, the class floor's, the bench-balance pipeline's seeds -- each turn the AI plays for our side is a step, `ai: true`, with the turn's start (where it
  // stood, its foes, what the AI weighed) and its log lines under it, so a watched fight reads like a played one. Called by battle.js's round loop as the turn begins
  // (never by wrapping D.ai.turn: a bench reads its source)
  REC.aiTurn = function (B, u) {
    var r = B && B.rec;
    // (A GUEST'S, A LENT ALLY'S, A SUMMONS' AND A FAMILIAR'S TURN IN A PLAYED FIGHT -- RULED 12-03, Griz: "leans 1-6 from the fixes seat", the audit's 6: their lines hung under the
    // last step of ours, so the owl's Help read as Aurdin's. Their turns are the AI's in any fight, so each gets its header too, its via saying whose it is: battle.js's round loop,
    // js/roam.js's, js/familiar.js FM.after)
    var whose = !u ? null : u.familiar ? 'familiar' : u.summon ? 'summons' : u.guest ? 'guest' : u.ally ? 'lent ally' : null;
    if (!r || r.done || !u || u.side !== 'party' || (!B.o.watch && !whose)) return;
    flush(B);
    if (!r.party.length) partyBlock(B);
    // (in a played fight it is a HEADER, `turnOf`, never an AI step: records1103's 11-03 rule, "a played fight's guests stay in the log" -- the desk's RED of 12-03 on the first
    // build, which wrote them `ai`. A watched fight's turns of ours are AI steps, as ever)
    var step = { round: B.round, who: u.id, at: [u.x, u.y], hp: u.hp, via: 'the AI (' + (B.o.watch ? 'watched' : whose) + ')' };
    if (B.o.watch) step.ai = true; else step.turnOf = whose;
    r.turnKey = B.round + ':' + u.id; step.turnStart = turnStart(B, u, true); // (fresh: the AI's own turn has not begun it yet)
    r.steps.push(step); r.last = step;
  };

  // (a fight on a floor's own squares starts mid-log, the walk's lines above it: logFrom keeps only its own -- js/roam.js R.engage, 10-31)
  // A FOE'S WALK, IN THE RECORD ONLY (RULED 2026-11-18, Griz: "1-3 leans can stand", on the small-fixes seat's lean -- his record of 11-16, the Glowseep at 22:18:00Z: two fire beetles
  // high in initiative walked their 30 ft and reached no one, and a walk logs nothing, so their turns read as none taken): a foe's turn that ends off the square it began on writes
  // "R1 Fire Beetle's turn: 6,7 to 12,7 (30 ft)." into the transcript, ahead of what its turn logged -- never into the battle's log on the screen. foeFrom at the turn's top
  // (the lines before it placed first), foeWalked at its end
  // (EVERY STOP OF ITS WALKS -- 12-02, the grid seat, the lanes desk's lead from his record of 11-29 21:09:23Z: "Sergeant (the Blade)'s turn: 4,5 to 4,7 (10 ft)." read as one step
  // beside Barley, yet Barley's opportunity attack came and the Handaxe line put the sergeant at 6,8 -- it had walked out to 6,8, thrown, surged and walked back. Now each walk's end is
  // a stop on the line, "4,5 to 6,8 to 4,7 (25 ft)", the feet the legs walked: u.recWay, kept by the moveAlong wrap below)
  // (ITS HEIGHT AT EACH STOP -- 12-11, Griz: "'SQUARES and the move lines should print a flier's height. It isn't built.' - definitely, creatures are on a 3D grid really":
  // a stop is [x, y, its height in words (G.heightWord, null on its ground), its feet up]; the line says the height where it changes -- "6,7 to 9,9 aloft 10 ft (25 ft)", "9,9 aloft
  // 10 ft to 9,10 on the ground" -- and a rise or a fall in place is a walk too; the feet count the rise as the grid charges it, 5 ft a 5 ft)
  function stop(u) { var ft = 0, z = 0; try { ft = G.upFt ? G.upFt(u) : 0; z = G.gzAt(u, u.x, u.y); } catch (e) { ft = 0; z = 0; } return [u.x, u.y, upOf(u), ft, z]; }
  // (the feet a leg's rise or fall costs a flier or a climber: by the height it is at, G.feetUp as Battle.flyMove prices it, not by its feet over a floor that falls away under it --
  // his 12-19 record's stirge, flown level over a drop, "(45 ft)" at a fly speed of 40; none for a walk, both ends on the ground, as ever -- 12-21)
  function riseFt(a, b) { return (a[3] || b[3]) && G.feetUp ? G.feetUp((b[4] || 0) - (a[4] || 0)) : 0; }
  function sameStop(a, b) { return a[0] === b[0] && a[1] === b[1] && (a[2] || null) === (b[2] || null); }
  REC.foeFrom = function (B, u) { if (!B || !B.rec || B.rec.done || !u || u.side === 'party') return null; flush(B); u.recWay = []; return stop(u); };
  var moveAlong0 = D.Battle.prototype.moveAlong;
  // (WHERE THE WALK BEGAN, IN THE LINE'S ORDER -- 12-19, the grid seat grid-1219, the play records lane's 12-11 items 9 and 10: the walk's line went in at the turn's END, after
  // whatever the turn had logged, so a readied blow with a prompt split from its damage by it -- the Highway 12-09 20:35:13Z R1, "Lymen > Worg ... HIT", [DIVINE SMITE?], "Worg's turn:
  // 13,40 to 13,44", then the smite's damage -- and a bite before the walk read as at the square it walked to: the Harbinger 12-11 00:24:41Z R4, "Mirror Hyena's turn: 13,9 to 13,8",
  // then "Bite (Mirror Hyena at 13,9", the Night Crew's Skell and the Fresh Breach's bulette the same. Now the place in the lines where its first step is taken is kept
  // (u.recAnchor: the step and how many lines it had), and the walk's one line goes in there: before what it walked into, after what it did before it set off)
  function anchorOf(B, u) { var r = B && B.rec; if (!r || r.done || !u || !u.recWay || u.recAnchor) return; flush(B); var st = r.last || null; u.recAnchor = { step: st, n: st ? (st.then || []).length : (r.opening || []).length }; }
  if (moveAlong0) D.Battle.prototype.moveAlong = function* (u) { anchorOf(this, u); var r = yield* moveAlong0.apply(this, arguments); if (u && u.recWay) { var l = u.recWay[u.recWay.length - 1], s = stop(u); if (!l || !sameStop(l, s)) u.recWay.push(s); } return r; };
  REC.foeWalked = function (B, u, from) {
    var r = B && B.rec; if (!r || r.done || !from || !u) return;
    var end = stop(u), way = [from].concat((u.recWay || []).filter(function (q, i, a) { return i < a.length - 1 || !sameStop(q, end); })).concat([end]), anc = u.recAnchor; delete u.recWay; delete u.recAnchor;
    way = way.filter(function (q, i) { return i === 0 || !sameStop(q, way[i - 1]); });
    if (!sameStop(from, end) || way.length > 2) {
      var ft = 0; for (var wi = 1; wi < way.length; wi++) ft += Math.max(Math.abs(way[wi][0] - way[wi - 1][0]), Math.abs(way[wi][1] - way[wi - 1][1])) * 5 + riseFt(way[wi - 1], way[wi]);
      var at = function (q, i) { var h = q[2] || null, was = i ? (way[i - 1][2] || null) : null; return q[0] + ',' + q[1] + (h !== was ? ' ' + (h || 'on the ground') : ''); };
      var line = 'R' + B.round + ' ' + (u.name || u.id) + '\'s turn: ' + way.map(at).join(' to ') + ' (' + ft + ' ft).';
      if (anc) { if (anc.step) { var tA = anc.step.then || []; anc.step.then = tA.slice(0, anc.n).concat([line]).concat(tA.slice(anc.n)); } else { var oA = r.opening || []; r.opening = oA.slice(0, anc.n).concat([line]).concat(oA.slice(anc.n)); } } // (where its first step began: anchorOf, above)
      else { var dest = r.last || null; if (dest) dest.then = (dest.then || []).concat([line]); else r.opening = (r.opening || []).concat([line]); }
    }
    flush(B); // (what its turn logged, after the walk)
  };
  // WHERE THE FIGHT CAME FROM (12-11, Griz: "make sure the fights coming in as fight records from cards are labeled as such, a lot of cards are showing me specific
  // animations and have pinned dice and such"; the records-tidy seat tidy-1211, on the lanes desk's relay -- the desk's readers had taken staged and pinned scenes for
  // his play): `from` on every record begun, { door: the page's query, card: the card of Sylvia's it was opened under (js/tour.js: her bar over the page, else
  // &tourrow=<row id>, else &tour=<n> on her deck, DKEY), seed: the door's &seed= (the dice pinned), staged: a show or a beat (any ...show, a gallery, &rows=, &beat=,
  // a ...fail door), watched: &watch (the AI plays ours) }. dev/records.py heads the fight with it. The bar may mount after the fight begins (the door's script runs
  // first), so a record that has no card yet takes it again as it is written (write, below)
  var STAGED = /^(?:[a-z0-9]*show|gallery|fxgallery|mpgallery|rows|beat|[a-z]+fail)$/;
  function query(loc) {
    var q = String(((loc || window.location) || {}).search || '').replace(/^\?/, ''), keys = {};
    q.split('&').forEach(function (kv) {
      if (!kv) return; var i = kv.indexOf('='), k = i < 0 ? kv : kv.slice(0, i), v = i < 0 ? '' : kv.slice(i + 1);
      try { v = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (e) { /* (a broken escape: as written) */ }
      if (!Object.prototype.hasOwnProperty.call(keys, k)) keys[k] = v;
    });
    return { q: q, keys: keys };
  }
  function cardOf(keys) {
    var T = window.DS && window.DS.TOUR;
    try { var b = T && T.bar, row = b && b.row ? b.row() : null; if (row && row.id) return String(row.id); } catch (e) { /* (her bar, half built) */ }
    if (keys.tourrow) return keys.tourrow;
    if (keys.tour) {
      try { var d = JSON.parse(window.localStorage.getItem((T && T.DKEY) || 'dsl-swann-deck:v1') || 'null'), id = d && d.ids && d.ids[Math.max(0, (+keys.tour | 0) - 1)]; if (id) return String(id); } catch (e) { /* (no deck held) */ }
      return 'card ' + keys.tour + ' of her deck';
    }
    return null;
  }
  REC.origin = function (loc) {
    var Q = query(loc), k = Q.keys, o = { door: Q.q };
    var c = cardOf(k); if (c) o.card = c;
    if (k.seed != null && k.seed !== '') o.seed = k.seed;
    var st = Object.keys(k).filter(function (x) { return STAGED.test(x); });
    if (st.length) o.staged = st.map(function (x) { return k[x] ? x + '=' + k[x] : x; }).join(' ');
    if (Object.prototype.hasOwnProperty.call(k, 'watch')) o.watched = true;
    return o;
  };
  REC.start = function (B, what) {
    var n = (B.logEntries || []).length;
    // (simple: 11-15, the records seat's read of his fresh game -- every door passed `simple` and this dropped it, so a simple fight's SQUARES (each one's home in the lineup)
    // read as blows struck at 20-40 ft; the record now says which way the fight was fought, `B.o.simple` the battle's own switch where a door passed none)
    var from = null; try { from = REC.origin(); } catch (e) { from = { door: null, errors: String(e) }; } // (where it came from: a card, the door, the dice pinned, staged, watched -- above)
    B.rec = { v: 1, fight: what.fight, name: what.name, level: what.level, simple: !!(what.simple || (B.o && B.o.simple)), started: new Date().toISOString(), from: from, party: [], steps: [], logAt: n, logFrom: n, seen: new WeakSet((B.logEntries || []).filter(function (e) { return e && typeof e === 'object'; })), cardTxt: {}, cardAt: {}, hp0: {}, slots0: {} }; // (seen: what the log held before this fight -- not its own) (hp0: each party unit's hit points as the fight begins, for the PARTY block -- startHp, above; slots0 its slots, 11-10)
    REC.snap(B);
  };
  // hp0 { id: hp }: written once a unit, never over (11-03, the desk's read of his Hex bout). REC.start runs at the top of Battle.enter, before the units are built, so this runs again as enter returns (below)
  REC.snap = function (B) {
    var r = B && B.rec; if (!r) return;
    r.hp0 = r.hp0 || {}; r.slots0 = r.slots0 || {};
    (B.units || []).forEach(function (w) { if (w.side !== 'party' || folk(w)) return; if (r.hp0[w.id] == null) r.hp0[w.id] = w.hp; if (w.slots && r.slots0[w.id] == null) r.slots0[w.id] = w.slots.slice(); });
  };
  REC.finish = function (B, result) {
    var r = B.rec;
    if (!r || r.done) return;
    r.done = true;
    write(B, result);
    if (B.roam) B.recTail = { fight: r.fight, started: r.started, seen: new WeakSet((B.logEntries || []).filter(function (e) { return e && typeof e === 'object'; })), lines: [], t0: B.t || 0 }; // (the floor's cards after it: tailTick, below)
  };
  // a fight not over yet, kept as far as it has gone: at each round's turn (battle.js, the round's top) and as the tab goes (pagehide,
  // below) -- 10-02, Griz, a bulette fight lost to a closed tab: "yes, if it's overwriting (or not really) that should be pretty cheap".
  // It writes over its own line in deep16.plays (the fight and its start), and REC.finish writes over it again at the end
  // (11-03 night, the play records lane 3: a fight decided -- its victory card up, the host's door still to close it after E -- checkpoints as its outcome, r.outcome, not
  // 'unfinished': a road fight won and the tab closed at the card read unfinished)
  REC.checkpoint = function (B) {
    var r = B && B.rec;
    if (!r || r.done || (!r.steps.length && !(B.logEntries || []).length)) return; // (a fight the AI plays has no hand's steps, only its log: kept too -- todo §6, the Skylights' small ones, 10-14)
    write(B, r.outcome || 'unfinished');
  };
  function write(B, result) {
    var r = B.rec;
    flush(B);
    // (a fight written before any answer -- left at once, or watched, or kept at a checkpoint -- still says who fought it: the PARTY block is taken at the first answer (note), and
    // his `roadday` of 11-30 23:39:53, left after 73 s with none, read PARTY [] beside a full PARTY END; the play records lane's 12-02 evening list, item 13. hp0 keeps it the start's)
    try { if (!r.party.length) partyBlock(B); } catch (e) { (r.errors = r.errors || []).push(String(e)); }
    try { if (r.from && !r.from.card) { var c0 = cardOf(query().keys); if (c0) r.from.card = c0; } } catch (e) { /* (her bar mounted after the fight began: its card, now -- REC.origin) */ }
    r.result = result; r.rounds = B.round; r.ended = new Date().toISOString();
    // (A LEVEL THE DOOR DID NOT GIVE: the party's highest, and said so -- 12-19, the grid seat grid-1219, the play records lane's 12-11 item 12: the Wet's record of 12-11 00:23:40Z
    // read "LNone" at records.py's head; its door passes none)
    if (r.level == null && r.party.length) { r.level = Math.max.apply(null, r.party.map(function (p) { return +p.lvl || 0; })) || null; if (r.level != null) r.levelFrom = 'party'; }
    // (EVERY ONE WHO FOUGHT, AT THE END: on a floor's fight the party walks back into the first of them still standing (js/roam.js R.into) before the last write, and PARTY END
    // listed only that one -- 12-19, the grid seat, the play records lane's 12-11 item 12: Web Gulch of 12-07 04:45:53Z, Barley alone and the rest lost from the head; Gennet's
    // yield of 12-08 03:14:29Z, Barley, Orrin and Pell. The figures the PARTY block was taken from are kept (partyBlock), and one no longer on the field is written as it stands)
    var endU = B.units.filter(ours); (r.partyUnits || []).forEach(function (w) { if (endU.indexOf(w) < 0 && B.units.indexOf(w) < 0) endU.push(w); });
    r.partyEnd = endU.map(function (w) { var o = { id: w.id, hp: Math.max(0, w.hp), maxhp: w.maxhp, down: !!(w.ko || w.hp <= 0 || (w.dead && !w.left)), left: w.left ? true : undefined }; /* (11-14, the play records lane 10: Battle.leave marks one who gets out `dead` beside `left`, so the getaway wrote Barley down at 26/26 -- out on their feet is not down) */ if (w.slots) o.slots = w.slots.slice(); var e = worn(w); if (e) o.equip = e; return o; }); // (the slots and the gear it ends with, 11-10)
    r.packEnd = packOf(B);
    r.log = (B.logEntries || []).slice(r.logFrom || 0).map(logText);
    try { r.transcript = transcript(r.steps, r.opening); } catch (e) { (r.errors = r.errors || []).push(String(e)); }
    var out = {}; Object.keys(r).forEach(function (k) { if (k !== 'last' && k !== 'turnKey' && k !== 'logAt' && k !== 'logFrom' && k !== 'done' && k !== 'seen' && k !== 'cardTxt' && k !== 'cardAt' && k !== 'trying' && k !== 'outcome' && k !== 'toolOn' && k !== 'nAns' && k !== 'partyUnits') out[k] = r[k]; });
    out = JSON.parse(JSON.stringify(out)); // (a copy: the live record goes on growing, and the shrink below must not cut its log)
    var all = D.store.get(KEY) || [], at = -1;
    all.forEach(function (f, i) { if (f.fight === r.fight && f.started === r.started) at = i; });
    if (at >= 0) all[at] = out; else all.push(out);
    while (all.length > KEEP) all.shift();
    // (browser storage is small: past ROOM, or past what the browser will take, the oldest fights go first, then the full logs, which the steps repeat)
    var sizes = all.map(function (f) { return JSON.stringify(f).length; }), total = sizes.reduce(function (a, b) { return a + b; }, 0);
    while (total > ROOM && all.length > 1) { total -= sizes.shift(); all.shift(); }
    if (total > ROOM) all.forEach(function (f) { delete f.log; });
    // (11-24: refused by the browser, the Snoot's grid fights give way before a story fight does -- his "any of the snoot make it into play records?" kept them, apart; SNOOT above)
    var wrote = D.store.set(KEY, all);
    while (!wrote && snootGive()) wrote = D.store.set(KEY, all);
    while (!wrote && all.length > 1) { all.shift(); wrote = D.store.set(KEY, all); }
    if (!wrote) { all.forEach(function (f) { delete f.log; }); D.store.set(KEY, all); }
  }
  REC.count = function () { return (D.store.get(KEY) || []).length + snootAll().length; }; // (the Snoot's too since 11-24: what R would write)
  REC.ROOM = ROOM;
  // room for a save the browser refused (D.store.set, js/core.js): the oldest half of the kept fights go, and the save is tried again --
  // a roster, a camp or a ladder is worth more than an old fight's record (false: nothing left to give)
  REC.room = function () {
    if (snootGive()) return true; // (11-24: the Snoot's grid fights first -- worth less than a story fight's record; SNOOT above)
    var all = D.store.get(KEY) || [];
    if (!all.length) return false;
    all.splice(0, Math.ceil(all.length / 2));
    if (!D.store.set(KEY, all)) { try { window.localStorage.removeItem(KEY); } catch (e) { return false; } } // (a shorter list refused too: the record goes whole, so the asking stops)
    return true;
  };
  // what the last save wrote (10-04, Griz: "add a 'clear record' after you save on the ladder"): every R writes every kept fight, so a record that is
  // never cleared is written again whole into the next file (seven saves held 72 fights, 34 of them once each). CLEAR RECORD, after a save, takes the
  // fights that file holds and none played since -- and only after a save, so nothing goes that no file has
  var fileHas = null;
  function tag(f) { return f.fight + '|' + f.started; }
  REC.lastFile = function () { return fileHas ? fileHas.name : null; };
  // how many of the kept fights the last save holds (0: nothing saved yet, or all cleared)
  REC.clearable = function () {
    if (!fileHas) return 0;
    return (D.store.get(KEY) || []).concat(snootAll()).filter(function (f) { return fileHas.tags.indexOf(tag(f)) >= 0; }).length; // (the Snoot's grid fights in the file too, 11-24)
  };
  // the fights the last save holds leave the browser; { gone, kept (played since), file }, or false (nothing saved, or the browser refused)
  REC.clear = function () {
    if (!fileHas) return false;
    var all = D.store.get(KEY) || [], keep = all.filter(function (f) { return fileHas.tags.indexOf(tag(f)) < 0; });
    var sn = snootAll(), snKeep = sn.filter(function (f) { return fileHas.tags.indexOf(tag(f)) < 0; }); // (11-24: the Snoot's that file holds go with the rest)
    if (!D.store.set(KEY, keep)) return false;
    if (snKeep.length !== sn.length) snootSet(snKeep);
    var r = { gone: all.length - keep.length + sn.length - snKeep.length, kept: keep.length + snKeep.length, file: fileHas.name };
    fileHas = null;
    return r;
  };
  // SINCE THE LAST SAVE (11-03 night, the play records lane 7, his "yes to those two leans": every save re-writes every fight the browser kept, 1.4 MB a file, and the desk deduped):
  // a save writes `since`, the last save's own stamp (none the first time), and marks each fight new or changed since it `fresh` (its `ended` -- or, unfinished, its `started` --
  // at or after it), with `fresh` counted at the top; nothing is cut. The stamp is kept per kind of save (`key`) as the download goes
  REC.marks = function (fights, key, when) {
    var since = D.store.get(key) || null, n = 0;
    var out = fights.map(function (f) { var at = (f && (f.ended || f.started)) || ''; if (!since || at >= since) { n++; return Object.assign({}, f, { fresh: true }); } return f; });
    return { since: since, fresh: n, fights: out, keep: function () { D.store.set(key, when); } };
  };
  REC.SAVED_KEY = 'deep16.plays.saved';
  // R on the tester ladder: every kept fight to one file (a download: the browser asks where, or drops it in Downloads)
  REC.saveBody = function (d) {
    var sn = snootAll(), all = (D.store.get(KEY) || []).concat(sn); // (11-24, his "any of the snoot make it into play records?": the Snoot's grid fights after the rest, `fight: 'snoot-headless'`)
    if (!all.length) return null;
    d = d || new Date(); var pad = function (n) { return (n < 10 ? '0' : '') + n; }, mk = REC.marks(all, REC.SAVED_KEY, d.toISOString());
    var name = 'deep16-play-record-' + d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '-' + pad(d.getHours()) + pad(d.getMinutes()) + '.json';
    return { name: name, all: all, keep: mk.keep, file: { what: 'DEEP16 play record: every fight this browser kept at this address -- the tester ladder played (P), ?fight=, ?npc= (the class floor, since 10-06), the Pocket DM, the story inside the 8-bit (js/record.js); and after them the Snoot\'s grid fights, fought unseen (fight \'snoot-headless\', kept apart since 11-24: deep16/js/headless.js H.record)', saved: d.toISOString(), since: mk.since, fresh: mk.fresh, snoot: sn.length, fights: mk.fights } };
  };
  REC.save = function () {
    var sb = REC.saveBody();
    if (!sb) return false;
    var name = sb.name, body = JSON.stringify(sb.file, null, 1);
    var a = document.createElement('a'), url = URL.createObjectURL(new Blob([body], { type: 'application/json' }));
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    sb.keep();
    fileHas = { name: name, tags: sb.all.map(tag) };
    return name;
  };

  // THE FIGHTS IN A NOTES SAVE (RULED 12-03, Griz: "leans 1-6 from the fixes seat", the audit's 1 -- his 11-28 "do the fight records save with these, or do i still need to get
  // them from pocket DM fight record?"): every NOTES box's SAVE (js/house.js Notes.save -- the game's M menu, a card of Sylvia's, the Pocket DM's) carries `fightRecords`, the
  // fights this browser kept that ended (or, unfinished, began) since the last NOTES save, the Snoot's after the story's, each whole as R writes it; `fightRecordsSince` the
  // last NOTES save's stamp (none the first time). Their own stamp (NOTES_KEY), apart from R's: an R between two NOTES saves takes nothing from the next. No cap past the
  // browser's own: it keeps 40 fights in 1.5 MB and the Snoot's 40 in 0.6 MB (KEEP, ROOM, SNOOT_ROOM above), so a 40-fight evening's NOTES save is about 1 to 1.5 MB
  REC.NOTES_KEY = 'deep16.plays.notesSaved';
  REC.notesFights = function (d) {
    var all = (D.store.get(KEY) || []).concat(snootAll()), mk = REC.marks(all, REC.NOTES_KEY, (d || new Date()).toISOString());
    return { since: mk.since, fights: mk.fights.filter(function (f) { return f.fresh; }).map(function (f) { var o = Object.assign({}, f); delete o.fresh; return o; }), keep: mk.keep };
  };
  // A TOOL PICKED AND PUT AWAY (RULED 12-03, the audit's 2: his 11-30 23:22 dens' "THROW THE CANDLE-KNIFE" card read as if it came from NOT NOW -- a tool taken up off the ring
  // and put down with no answer left only its card, when it carded). Watched frame by frame: while a turn of ours is asked, an aimed tool (any but the ring's own `menu` and
  // the walk's `move`; a spell once one is picked) that goes -- put away, or changed for another -- with no answer since it was taken up is a step, `tool` (and `spell`),
  // no `cmd`, its via the key or button that put it away. A refusal in between is not an answer: it is written as ever, and the tool's step after it
  function aimedKey(B) { var t = B.tool; if (!t || t === 'menu' || t === 'move' || (t === 'spell' && !B.spell)) return null; return t + '|' + (t === 'spell' && B.spell ? (B.spell.id || B.spell.name || '') : ''); }
  function toolWatch(B) {
    var r = B.rec; if (!r || r.done) return;
    var req = B.req, u = req && req.turn, mine = u && u.side === 'party', k = mine ? aimedKey(B) : null, w = r.toolOn;
    if (w && (k !== w.key || req !== w.req)) {
      r.toolOn = null;
      if (req === w.req && (r.nAns || 0) === w.n) {
        flush(B);
        var step = { round: B.round, who: w.who.id, at: [w.who.x, w.who.y], hp: w.who.hp, via: via(B), tool: w.tool };
        if (w.spell) step.spell = w.spell;
        r.steps.push(step); r.last = step;
      }
    }
    if (k && !r.toolOn) r.toolOn = { key: k, req: req, n: r.nAns || 0, who: u, tool: B.tool, spell: B.tool === 'spell' && B.spell ? (B.spell.name || B.spell.id) : null };
  }
  REC.toolWatch = toolWatch;
  // THE FLOOR'S CARDS AFTER A FIGHT (RULED 12-03, the audit's 3: Gennet's yield line, the inn's after-talk came after the record had closed): a fight on a floor (B.roam), once
  // closed, keeps writing the floor's new log lines into its record's `after` until the party walks again (the token off the square it stood on when the walk came back), another
  // fight's record begins, 80 lines, or the tab goes. Written into the kept fight at the close (dev/records.py prints it: AFTER)
  var TAIL_MAX = 80;
  function tailTick(B, end) {
    var t = B.recTail; if (!t) return;
    (B.logEntries || []).forEach(function (e) { if (!e || typeof e !== 'object' || t.seen.has(e)) return; t.seen.add(e); var s = logText(e); if (s && t.lines.length < TAIL_MAX) t.lines.push(s); });
    var R0 = B.roam, tok = R0 && R0.token, moved = false;
    if (R0 && R0.mode === 'walk' && tok) { if (!t.at) t.at = [tok.x, tok.y]; else moved = tok.x !== t.at[0] || tok.y !== t.at[1]; }
    if (!(end || moved || t.lines.length >= TAIL_MAX || (B.rec && !B.rec.done && B.rec.started !== t.started) || !R0)) return;
    B.recTail = null;
    if (!t.lines.length) return;
    var all = D.store.get(KEY) || [], hit = false;
    all.forEach(function (f) { if (f.fight === t.fight && f.started === t.started) { f.after = t.lines.slice(); hit = true; } });
    if (hit) D.store.set(KEY, all);
  }
  REC.tailTick = tailTick;
  var frame0 = D.Battle.prototype.frame;
  if (frame0) D.Battle.prototype.frame = function () {
    var out = frame0.apply(this, arguments);
    try { if (this.rec) toolWatch(this); if (this.recTail) tailTick(this); } catch (e) { /* (the record must never stop the frame) */ }
    return out;
  };
  window.addEventListener('pagehide', function () { try { (D.scenes || []).concat([D.battle]).forEach(function (s) { if (s && s.recTail) tailTick(s, true); }); } catch (e) { /* (nothing to keep) */ } });

  // the seam: every answer passes Battle.answer; a fight asked to record starts at its enter (so RESTART records the new one, and
  // the one it replaced is kept as 'restarted')
  var P = D.Battle.prototype, answer0 = P.answer, enter0 = P.enter;
  P.answer = function (v) {
    if (this.rec) { try { note(this, v); } catch (e) { (this.rec.errors = this.rec.errors || []).push(String(e)); } }
    return answer0.call(this, v);
  };
  P.enter = function () {
    var prev = D.battle;
    if (prev && prev !== this && prev.rec && !prev.rec.done && prev.rec.steps.length) REC.finish(prev, prev.rec.outcome || 'restarted'); // (one decided and never closed by its door: its outcome)
    if (this.o.record && !this.rec) { REC.start(this, this.o.record); this.recFresh = true; }
    var r = enter0.apply(this, arguments);
    if (this.rec) REC.snap(this); // (the units are built: their hit points as the fight begins -- before the first blow, the first answer)
    return r;
  };
  // (11-05, the desk's read of his Web Gulch record, the 06:49:49Z fight lost: hp0 and the PARTY block read every hero whole, where the first steps had Lymen at 12 and Aurdin at 1.
  // A fight pulled in from a floor (js/roam.js R.pullIn0) and a Hex bout give the figures the floor's own wounds in an enter of their own, AFTER this one's: the snap above took the
  // fresh sheets. So a record begun at enter takes its hit points again at the fight's first step -- after every enter has done, before the script's first beat -- over the first)
  var step0 = P.step;
  P.step = function () {
    if (this.recFresh) { this.recFresh = false; if (this.rec && !this.rec.done && !this.rec.steps.length) { this.rec.hp0 = {}; this.rec.slots0 = {}; REC.snap(this); } }
    return step0.apply(this, arguments);
  };
  // the fight's end closes its record where no door of its own does (10-06: ?fight= and ?npc= have no onDone -- the ladder, the climb and the Pocket DM finish
  // theirs there -- so their records stood 'unfinished' at the last round's checkpoint; Griz's Skylights of 10-05 is one). The story inside the 8-bit HAS an
  // onDone (js/embed.js E.done, which hands the fight back and never finished the record): every story fight he played to 10-12, won or run from, read
  // 'unfinished' (10-13, the road §7g; Griz: "a lot of story fights I ran from, fix if broken") -- so an embedded fight closes its record here too
  var finish0 = P.finish;
  // A fight whose door closes its own record after E (an onDone: the road's and the camp's, World.fight's recEnd; a floor's, the Hex's, the Pocket DM's) is checkpointed with its
  // outcome as it is decided, and again once the victory card is up (its pay and its words in): the tab closed at the card keeps the result (11-03 night, the lane's 3)
  P.finish = function* (o) {
    var own = typeof this.o.onDone !== 'function' || this.o.embed;
    if (this.rec && !this.rec.done) {
      try { if (own) REC.finish(this, o || 'ended'); else { this.rec.outcome = o || 'ended'; REC.checkpoint(this); } } catch (e) { /* (the record must never stop the fight's end) */ }
    }
    var out = yield* finish0.apply(this, arguments);
    if (!own && this.rec && !this.rec.done) { try { REC.checkpoint(this); } catch (e) { /* (as above) */ } }
    return out;
  };
  // the tab closed, reloaded or sent away mid-fight: the fight as far as it went (REC.checkpoint)
  window.addEventListener('pagehide', function () { try { REC.checkpoint(D.battle); } catch (e) { /* (nothing to keep) */ } });
})();
