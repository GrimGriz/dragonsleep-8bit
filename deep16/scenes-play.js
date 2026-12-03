/* DEEP16 -- THE SCENE SIMULATOR's PLAY-THROUGH (deep16/scenes.html#play; 2026-12-02, the seat scenes-1202 of the lanes desk; the eyes lane). Griz, 12-02 evening, to the
   lanes desk: "'scene simulator' reminds me of that html that didn't simulate playthrough at all, can we set it up (opus seat) so that I select the flags at the top,
   then click the NPC to simulate a play-through version of the conversation - with a N, notes that does like the main menu notes but is its own file".

   WHAT IT IS: THE STATE at the top -- the flags (content/flags.json's names that the second game's own scene code reads, grouped by the file that reads them or by the
   JOURNAL's missions that name them, a search box), the day and hour, the renown, the level, who is in the party and who speaks first, the silver, what is carried; three
   presets (a fresh game, after the council, after the lake) and RESET. Then THE PLACE and WHO IS HERE: the place is staged as the game's own shows stage a NEW GAME
   (js/hours.js C.servicePlay's hours beats, js/inn.js In.play for the inn) with the state laid on it, the floor's script runs, and its people and doors are listed as the
   floor has them in that state (js/roam.js triggers, as WHO IS HERE in scenes.js). A click on one walks to them and talks as E on them does (D.roam.walkTo / fire) --
   the game's own talk code says every line; the answers are buttons, the branch taken is followed. When the floor is quiet again the bar is brought up to the floor:
   the flags the talk set are SET in the bar (gold ring), the clock, the renown, the silver and the pack as the floor holds them -- so a second click on the same person
   gets what a player gets the second time. An edit to the bar stages the place again with it; RESET puts the preset back. The game's own screen (a counter's portrait,
   a talk's picture) is drawn beside the words by its own draw.
   Nothing here is saved to a game: scenes.html's sandbox holds the game's storage in memory (unchanged).

   THE NOTES (his "N, notes that does like the main menu notes but is its own file"): N, NOTES, or a line's NOTE stamps the draft, as the M menu's NOTES does (js/house.js
   Notes: a stamp a line, `-- day ... --`, H.unstamp drops a stamp with nothing typed under it), with the day and hour, the place, who he was talking to, the line on
   screen and the flags set. The draft is kept in deep16.scenes.playnotes (the page's own key, never the game's deep16.game.notes). SAVE writes its own file,
   scene-notes-<YYYY-MM-DD-HHMM>Z.json:
     { game: 'DRAGONSLEEP', kind: 'scene-notes', v: 1, from: 'the scene simulator: the play-through', at: <ISO>, page: <url>,
       notes: <the draft, stamps and his words, as a NOTES save's `notes` -- `-- day ... --` lines, so records.py-style readers split it by H.STAMP_RE>,
       items: [ { stamp, note: <his words under it>, place, npc, line: { n, who, said }, state: { day, hour, renown, lvl, lead, party, silver, inv, flags },
                  lastTalk: { npc, set: { <flag>: [was, now] } }, at } ] }
   dev/scenes-probe.py clicks it through (SIM.playProbe below). */
'use strict';
(function () {
  var SIM = window.SCENES = window.SCENES || {}, $ = function (id) { return document.getElementById(id); };
  var PL = SIM.PL = { on: false, P: null, done: null, talk: null, lastSet: {}, reads: {}, history: [], files: {}, reg: {}, byPlace: [], byStory: [], gen: 0 };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var strip = function (s) { var DS = window.DS; return DS && DS.stripCodes ? DS.stripCodes(String(s == null ? '' : s)) : String(s == null ? '' : s); };
  var copy = function (o) { return o == null ? o : JSON.parse(JSON.stringify(o)); };
  var D = function () { return window.D16; };

  // ================================================================ THE PLACES: staged as the game's own shows stage a NEW GAME there
  PL.PLACES = [
    { id: 'street', name: 'Silverton\'s street, at Cassia\'s door', bt: { door: 'inn:cassia' } },
    { id: 'hex', name: 'the Hex, the ground floor (by the west bar)', bt: { door: 'inn:cassia', hexAt: [6, 18] } },
    { id: 'camp', name: 'the Crawler Warrens\' mouth camp', bt: { camp: [8, 8] } },
    { id: 'mouth', name: 'the Guano Galleries\' mouth', bt: { at: ['mouth', 'east', [24, 10], '1,0'] } },
    { id: 'seep', name: 'the Glowseep, the crews\' fire', bt: { at: ['glowseep', 'east', [30, 11], '-1,0'] } },
    { id: 'inn', name: 'the Halfway Inn, inside', inn: { at: [24, 17] } }
  ];
  PL.place = function (id) { return PL.PLACES.filter(function (p) { return p.id === id; })[0] || PL.PLACES[0]; };
  // THE PRESETS: the common states. Their flags are the game's own shows' where one stages that state (the council's long table, the inn's kept due), read at boot
  PL.PRESETS = [
    { id: 'fresh', name: 'a fresh game: Barley alone, as NEW GAME begins (day 1, nine in the morning)', P: { place: 'street', day: 1, hour: 9, renown: 0, flags: {}, party: ['barley'] } }, // (NEW GAME walks in one hero, the others hired by their scenes: js/company.js)
    { id: 'council', name: 'after the council (day 3: Papa met, the notice, the council\'s look at renown 2)', P: { place: 'street', day: 3, hour: 10, renown: 2, flags: { papaLymen: 1, councilNotice: 1, councilSeen: 1, councilCalled: 1 } } },
    { id: 'lake', name: 'after the lake (day 17 at the inn: the thing in the lake dead on day 16, the due kept)', P: { place: 'inn', day: 17, hour: 9, renown: 3, flags: { lakeDone: 1, lakeDay: 16, lakeGiftGot: 1, chuulSeen: 1 }, beat: 'sackept' } } // (what js/secondact.js A.meet sets when the thing in the lake is killed)
  ];
  function fresh(pr) {
    var H = D().house, p = copy(pr.P);
    if (p.beat) { var bt = (D().inn.BEATS || []).filter(function (b) { return b.id === p.beat; })[0]; p.flags = Object.assign({}, copy((bt && bt.flags) || {}), p.flags); delete p.beat; }
    return Object.assign({ preset: pr.id, lvl: 3, lead: '', party: (H.HEROES || ['lymen', 'aurdin', 'vivian', 'barley']).slice(), silver: null, inv: null }, p);
  }

  // ================================================================ THE FLAGS' LISTS: content/flags.json's names, found in the second game's own scene code
  var FILES = [['town.js', 'SILVERTON\'S STREET AND ITS PEOPLE'], ['counter.js', 'SILVERTON\'S KEEPERS AND COUNTERS'], ['hours.js', 'SILVERTON\'S HOURS, THE COUNCIL, THE MISSIONS'], ['hex.js', 'THE HEX'],
    ['mines.js', 'THE MINES: THE WARRENS, THE GALLERIES, THE GLOWSEEP'], ['inn.js', 'THE HALFWAY INN'], ['innprops.js', 'THE HALFWAY INN'], ['secondact.js', 'THE INN\'S SECOND ACT: THE LAKE AND THE DUE'],
    ['wagon.js', 'THE ROAD: THE WAGON'], ['survivors.js', 'THE ROAD: THE SURVIVORS'], ['general.js', 'THE ROAD: THE GENERAL'], ['trueword.js', 'THE ROAD: THE GLORY-SEEKERS AND THE TRUE WORD'], ['chase.js', 'THE ROAD: THE WAGON'],
    ['snootroad.js', 'THE ROAD: THE SNOOT'], ['gulch.js', 'WEB GULCH'], ['cradle.js', 'THE CRADLES'], ['blackegg.js', 'THE BLACK EGG'], ['asdis.js', 'ASDIS'], ['solskaft.js', 'SÓLSKAFT'],
    ['company.js', 'THE COMPANY'], ['hunger.js', 'THE MADE THINGS'], ['campfire.js', 'THE WORLD, THE CAMP AND THE HOUSE'], ['camp.js', 'THE WORLD, THE CAMP AND THE HOUSE'], ['world.js', 'THE WORLD, THE CAMP AND THE HOUSE'],
    ['house.js', 'THE WORLD, THE CAMP AND THE HOUSE'], ['roam.js', 'THE WORLD, THE CAMP AND THE HOUSE']];
  var reEsc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  PL.lists = function () {
    var srcOf = {}; Array.prototype.forEach.call(document.scripts, function (s) { var m = /(?:^|\/)js\/([a-z0-9]+\.js)\?/.exec(s.getAttribute('src') || ''); if (m && !/\.\.\//.test(s.getAttribute('src'))) srcOf[m[1]] = s.getAttribute('src'); });
    return window.SCENES_GET('../content/flags.json').then(function (t) { var j = JSON.parse(t); PL.reg = j.flags || {}; PL.fam = j.families || {}; }).catch(function () { PL.reg = {}; PL.fam = {}; }).then(function () {
      var names = Object.keys(PL.reg), groups = {}, order = [];
      return Promise.all(FILES.filter(function (f) { return srcOf[f[0]]; }).map(function (f) {
        return window.SCENES_GET(srcOf[f[0]].split('?')[0]).then(function (txt) { PL.files[f[0]] = txt; }).catch(function () { });
      })).then(function () {
        FILES.forEach(function (f) {
          var txt = PL.files[f[0]]; if (!txt) return;
          if (!groups[f[1]]) { groups[f[1]] = {}; order.push(f[1]); }
          names.forEach(function (n) { if (new RegExp('[.\'"]' + reEsc(n) + '(?![A-Za-z0-9_])').test(txt)) groups[f[1]][n] = 1; });
        });
        // the talk branches of content/npcs.json (their `if`): read by the talk code, named there
        var NP = ((window.DS || {}).DATA || {}).npcs || {}, nb = {};
        Object.keys(NP).forEach(function (id) { (Array.isArray(NP[id].talk) ? NP[id].talk : []).forEach(function (br) { String(br.if || '').replace(/[A-Za-z_][A-Za-z0-9_:]*/g, function (w) { if (PL.reg[w]) nb[w] = 1; return w; }); }); });
        if (Object.keys(nb).length) { groups['A PERSON\'S TALK BRANCHES (content/npcs.json)'] = nb; order.push('A PERSON\'S TALK BRANCHES (content/npcs.json)'); }
        PL.byPlace = order.map(function (g) { return [g, Object.keys(groups[g]).sort()]; }).filter(function (g) { return g[1].length; });
        var seen = {}; PL.byPlace.forEach(function (g) { g[1].forEach(function (n) { seen[n] = 1; }); }); PL.known = seen;
        // by storyline: each JOURNAL mission (js/hours.js H16.MISSIONS) and the flags its show, done and steps name; q:<id> its card seen
        var MS = (D().hours && D().hours.MISSIONS) || [];
        PL.byStory = MS.map(function (m) {
          var fl = {}; JSON.stringify(m).replace(/flag:([A-Za-z0-9_:]+)/g, function (a, n) { fl[n] = 1; return a; }); fl['q:' + m.id] = 1;
          return [strip(m.name || m.id).toUpperCase() + ' (' + m.id + ')', Object.keys(fl).sort()];
        });
        var inStory = {}; PL.byStory.forEach(function (g) { g[1].forEach(function (n) { inStory[n] = 1; }); });
        PL.byStory.push(['THE REST (no mission names them)', Object.keys(seen).filter(function (n) { return !inStory[n]; }).sort()]);
      });
    });
  };

  // ================================================================ THE STAGING: a NEW GAME at the place, the state laid on it (scenes.js stage() hands a play stage here)
  SIM.playStage = function (e, o) {
    var d = D(), H = d.house, W = d.world, P = o.P, pl = PL.place(e.stage.play), f0 = H.fresh, lv0 = H.freshLvl;
    H.freshLvl = P.lvl || 3;
    H.fresh = function (lead) {
      var rec = f0.apply(this, arguments);
      if (!lead) {
        var keep = rec.party.filter(function (h) { return P.party.indexOf(h.id) >= 0; }); if (keep.length) rec.party = keep;
        var ld = P.lead && rec.party.filter(function (h) { return h.id === P.lead; })[0]; if (ld) { rec.party.splice(rec.party.indexOf(ld), 1); rec.party.unshift(ld); }
        rec.lead = rec.party[0].id; rec.hired = rec.party.map(function (h) { return h.id; });
      }
      rec.renown = P.renown || 0; if (P.silver != null) rec.silver = P.silver; if (P.inv) rec.inv = copy(P.inv);
      return rec;
    };
    try {
      if (pl.inn) d.inn.play({ key: d.inn.KEY, at: pl.inn.at.slice(), inside: true, day: P.day, hour: P.hour, renown: P.renown, lvl: P.lvl || 3, flags: copy(P.flags) });
      else d.counter.servicePlay(Object.assign({ hours: 1, id: 'play' }, copy(pl.bt), { flags: copy(P.flags), renown: P.renown, t: W.tAt(P.day) + P.hour }));
    } finally { H.fresh = f0; H.freshLvl = lv0; }
    if (pl.inn && d.house.cur) { if (P.silver != null) d.house.cur.silver = P.silver; } // (the inn's show gives a stranger 60 silver: his own laid back)
    PL.staged = { place: pl.id, gen: ++PL.gen };
    return 'the play-through: ' + pl.name + ', day ' + P.day + ' at ' + clock(P.hour) + (P.lead ? ', ' + P.lead + ' speaking first' : '');
  };
  function clock(h) { h = +h || 0; var hh = Math.floor(h), mm = Math.round((h - hh) * 60); if (mm === 60) { hh++; mm = 0; } return ('0' + (hh % 24)).slice(-2) + ':' + ('0' + mm).slice(-2); }

  // ================================================================ THE FLOOR QUIET: the bar brought up to the floor, the cast listed, his click awaited
  function sync(B) {
    var d = D(), H = d.house, W = d.world, P = PL.P, was = copy(P.flags), now = {};
    try { now = JSON.parse(JSON.stringify(B.roam.flags || {})); } catch (e) { now = copy(P.flags); }
    var set = {};
    Object.keys(now).forEach(function (k) { if (JSON.stringify(now[k]) !== JSON.stringify(was[k])) set[k] = [was[k] === undefined ? null : was[k], now[k]]; });
    Object.keys(was).forEach(function (k) { if (!(k in now)) set[k] = [was[k], null]; });
    P.flags = now;
    try { var S = W.state && W.state(); if (S && S.t != null) { P.day = W.dayAt(S.t); P.hour = Math.round((((S.t % 24) + 24) % 24) * 4) / 4; } } catch (e) { /* (the clock as it was) */ }
    if (H.cur) P.renown = H.cur.renown || 0;
    if (B.roam.silver != null) P.silver = B.roam.silver;
    P.inv = (B.inv || []).filter(function (s) { return s && s.n > 0; }).map(function (s) { return { id: s.id, n: s.n }; });
    var who = PL.talk ? PL.talk.who : 'the staging';
    if (PL.talk || !PL.history.length || Object.keys(set).length) {
      if (PL.talk && PL.through && !Object.keys(set).length) { /* (only in at the door: the talk beyond is the one to mark) */ }
      else if (PL.talk) { PL.lastSet = set; PL.lastWho = who; PL.lastReads = PL.reads; PL.history.push({ who: who, set: set, at: clock(P.hour) }); }
      else if (Object.keys(set).length) PL.history.push({ who: 'the staging', set: set, at: clock(P.hour) });
    }
    PL.talk = null; PL.reads = {};
  }
  SIM.playIdle = async function (B, o) {
    if (!PL.on || !o.play) return false;
    sync(B); drawBar(); drawSet();
    var d = D(), R = d.roam, people = SIM.trigsHere(B);
    PL.people = people;
    // in at a door he clicked: the talk is with whoever keeps it, E at the counter beyond as a player's next key (the door's name in theirs: shop:lucia -> talk:lucia)
    var thru = PL.through; PL.through = null;
    if (thru && thru.indexOf(':') > 0) {
      var nm = thru.split(':')[1], inner = people.filter(function (p) { return !p.door && (String(p.g.id || '').indexOf(nm) >= 0 || String(p.g.npc || '') === nm); })[0] || (people.filter(function (p) { return !p.door; }).length === 1 ? people.filter(function (p) { return !p.door; })[0] : null);
      if (inner) { PL.talk = { who: inner.who, g: inner.g }; SIM.sys('E on ' + inner.who + ' (in at the door, at the counter) -- the play-through'); SIM.fire(B, inner.g); return true; }
    }
    $('pWhere').textContent = 'standing on ' + strip((R.def && R.def.name) || '') + (R.def && R.def.sub ? ' (' + strip(R.def.sub) + ')' : '') + ' · day ' + PL.P.day + ' · ' + clock(PL.P.hour);
    var pick;
    try { pick = await SIM.choose(function (done) {
      PL.done = done; PL.idleN = (PL.idleN || 0) + 1;
      var box = $('pPeople'); box.innerHTML = people.length ? '' : '<div class="dimmed">nobody to talk to here, in this state</div>';
      people.slice(0, 50).forEach(function (p, i) {
        var b = document.createElement('button'); b.className = 'opt' + (p.door ? ' door' : '') + (PL.lastWho === p.who ? ' last' : ''); b.setAttribute('data-who', p.who); b.setAttribute('data-key', keyOf(p));
        b.innerHTML = (p.door ? 'IN AT ' : 'TALK TO ') + esc(p.who) + ' <span class="sk">' + p.d + ' sq</span>';
        b.onclick = function () { done({ talk: p }); };
        box.appendChild(b);
      });
    }); } finally { PL.done = null; }
    if (!pick || !pick.talk || SIM.stop) return false;
    PL.talk = pick.talk; PL.reads = {}; if (pick.talk.door) PL.through = keyOf(pick.talk);
    SIM.sys('E on ' + pick.talk.who + (pick.talk.d > 1 ? ' (walked to)' : '') + ' -- the play-through');
    SIM.fire(B, pick.talk.g);
    return true;
  };
  var keyOf = function (p) { return (p.g && (p.g.npc || p.g.id)) || p.who; };
  // a click on the cast while the floor is not waiting on one (a talk mid-way, or the bar changed): the place staged again, and that person talked to at once
  PL.restage = function (talkKey, talkWho) {
    if (!PL.on) return Promise.resolve();
    var P = PL.P, e = { id: 'play', title: 'THE PLAY-THROUGH · ' + PL.place(P.place).name, why: 'The state at the top; click who is here. Every line is the game\'s own.', stage: { play: P.place }, talk: talkKey || null };
    PL.talk = talkKey ? { who: talkWho || talkKey } : null; PL.reads = {};
    return SIM.play(e, { P: P, lvl: P.lvl, renown: P.renown, day: P.day, hour: P.hour, flags: {}, lead: '' });
  };
  var editT = null;
  function edited() { PL.lastSet = {}; PL.lastWho = null; drawBar(); clearTimeout(editT); editT = setTimeout(function () { PL.restage(null); }, 450); }

  // ================================================================ THE BAR
  function heroName(id) { var h = (((window.DS || {}).DATA || {}).heroes || {})[id]; return strip((h && h.name) || id); }
  function drawBar() {
    var P = PL.P; if (!P) return;
    $('pPreset').value = P.preset; $('pDay').value = P.day; $('pHour').value = P.hour; $('pRenown').value = P.renown; $('pLvl').value = P.lvl; $('pSilver').value = P.silver == null ? '' : P.silver; $('pSilver').placeholder = '(the new game\'s)';
    $('pLead').innerHTML = '<option value="">(the party\'s first)</option>' + P.party.map(function (id) { return '<option value="' + esc(id) + '">' + esc(heroName(id)) + '</option>'; }).join(''); $('pLead').value = P.lead || '';
    var HE = D().house.HEROES || ['lymen', 'aurdin', 'vivian', 'barley'];
    $('pParty').innerHTML = 'in the party: ' + HE.map(function (id) { return '<label><input type="checkbox" data-hero="' + esc(id) + '"' + (P.party.indexOf(id) >= 0 ? ' checked' : '') + '>' + esc(heroName(id)) + '</label>'; }).join(' ');
    Array.prototype.forEach.call($('pParty').querySelectorAll('[data-hero]'), function (x) { x.onchange = function () { var id = x.getAttribute('data-hero'), i = P.party.indexOf(id); if (x.checked && i < 0) P.party.push(id); else if (!x.checked && i >= 0 && P.party.length > 1) P.party.splice(i, 1); if (P.party.indexOf(P.lead) < 0) P.lead = ''; edited(); }; });
    var IT = ((window.DS || {}).DATA || {}).items || {};
    $('pInv').innerHTML = P.inv ? P.inv.map(function (s, i) { return '<span class="inv" data-i="' + i + '" title="click to take one away">' + esc(strip((IT[s.id] || {}).name || s.id)) + (s.n > 1 ? ' x' + s.n : '') + ' ×</span>'; }).join(' ') : '<span class="dimmed">(the new game\'s pack -- staged, it shows here)</span>';
    Array.prototype.forEach.call($('pInv').querySelectorAll('[data-i]'), function (x) { x.onclick = function () { var s = P.inv[+x.getAttribute('data-i')]; s.n--; if (s.n <= 0) P.inv.splice(P.inv.indexOf(s), 1); edited(); }; });
    drawFlags();
  }
  function chip(n) {
    var P = PL.P, v = P.flags[n], on = v != null && v !== 0 && v !== false && v !== '', had = n in P.flags;
    var cls = 'flag' + (on ? ' on' : '') + (PL.lastSet[n] ? ' new' : '') + (PL.lastReads && PL.lastReads[n] ? ' read' : '');
    var val = had && v !== 1 && v !== true ? '=' + (typeof v === 'object' ? JSON.stringify(v).slice(0, 30) : v) : '';
    return '<span class="' + cls + '" data-f="' + esc(n) + '" title="' + esc((PL.reg[n] || (PL.fam[(n.split(':')[0] || '') + ':'] || '')) + (PL.lastSet[n] ? '  -- set by ' + PL.lastWho : '')) + '">' + esc(n + val) + '</span>';
  }
  function drawFlags() {
    var P = PL.P, q = ($('pFind').value || '').toLowerCase().trim(), mode = $('pGroup').value, html = '', shown = {}, nOn = 0;
    var hit = function (n) { return !q || n.toLowerCase().indexOf(q) >= 0 || String(PL.reg[n] || '').toLowerCase().indexOf(q) >= 0; };
    var grp = function (title, names, why) { names = names.filter(hit); if (!names.length) return; html += '<div class="fgrp"><b>' + esc(title) + ' <i>' + names.length + (why ? ' · ' + esc(why) : '') + '</i></b><div class="fchips">' + names.map(function (n) { shown[n] = 1; return chip(n); }).join('') + '</div></div>'; };
    var onNow = Object.keys(P.flags).filter(function (n) { var v = P.flags[n]; return v != null && v !== 0 && v !== false && v !== ''; }).sort(); nOn = onNow.length;
    if (Object.keys(PL.lastSet).length) grp('SET BY THE LAST TALK (' + PL.lastWho + ')', Object.keys(PL.lastSet).sort(), 'gold ring');
    if (PL.lastReads && Object.keys(PL.lastReads).length) grp('READ WHILE ' + String(PL.lastWho || '').toUpperCase() + ' TALKED', Object.keys(PL.lastReads).filter(function (n) { return PL.reg[n] || n in P.flags; }).sort(), 'dashed: what the talk and the floor looked at');
    grp('SET NOW', onNow);
    if (mode === 'place') PL.byPlace.forEach(function (g) { grp(g[0], g[1]); });
    else if (mode === 'story') PL.byStory.forEach(function (g) { grp(g[0], g[1]); });
    $('pFlags').innerHTML = html || '<div class="dimmed">no flag of that name</div>';
    $('pCount').textContent = nOn + ' set · ' + Object.keys(PL.known || {}).length + ' the scene code reads';
    Array.prototype.forEach.call($('pFlags').querySelectorAll('[data-f]'), function (x) { x.onclick = function () { var n = x.getAttribute('data-f'), v = P.flags[n]; if (v != null && v !== 0 && v !== false && v !== '') delete P.flags[n]; else P.flags[n] = 1; edited(); }; });
  }
  function drawSet() {
    var box = $('pSet'); if (!PL.history.length) { box.textContent = 'nothing talked yet'; return; }
    box.innerHTML = PL.history.slice(-6).reverse().map(function (h) { var ks = Object.keys(h.set); return '<div><b style="color:var(--ink)">' + esc(h.who) + '</b> <span class="dimmed">' + esc(h.at) + '</span>: ' + (ks.length ? ks.map(function (k) { return '<span class="tag fset">' + esc(k + (h.set[k][1] == null ? ' cleared' : h.set[k][1] === 1 ? '' : '=' + JSON.stringify(h.set[k][1]).slice(0, 24))) + '</span>'; }).join(' ') : '<span class="dimmed">set nothing</span>') + '</div>'; }).join('');
  }
  function bindBar() {
    $('pPreset').innerHTML = PL.PRESETS.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + '</option>'; }).join('');
    $('pPlace').innerHTML = PL.PLACES.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + '</option>'; }).join('');
    $('pPreset').onchange = function () { PL.reset($('pPreset').value); };
    $('pReset').onclick = function () { PL.reset(PL.P.preset); };
    $('pPlace').onchange = function () { PL.P.place = $('pPlace').value; PL.lastSet = {}; PL.restage(null); };
    [['pDay', 'day', 1], ['pHour', 'hour', 0], ['pRenown', 'renown', 0], ['pLvl', 'lvl', 3]].forEach(function (a) { $(a[0]).onchange = function () { var v = +$(a[0]).value; PL.P[a[1]] = isNaN(v) ? a[2] : v; edited(); }; });
    $('pSilver').onchange = function () { var v = $('pSilver').value; PL.P.silver = v === '' ? null : +v || 0; edited(); };
    $('pLead').onchange = function () { PL.P.lead = $('pLead').value; edited(); };
    $('pFind').oninput = drawFlags; $('pGroup').onchange = drawFlags;
    $('pFold').onclick = function () { $('pFlags').classList.toggle('folded'); };
    var add = function () { var v = $('pAdd').value.trim(); if (!v) return; var p = v.split('='), k = p[0].trim(), val = p.length > 1 ? (isNaN(+p[1]) ? p[1].trim() : +p[1]) : 1; if (!k) return; PL.P.flags[k] = val; $('pAdd').value = ''; edited(); };
    $('pAddBtn').onclick = add; $('pAdd').onkeydown = function (ev) { if (ev.key === 'Enter') add(); };
    var IT = ((window.DS || {}).DATA || {}).items || {};
    $('pItems').innerHTML = Object.keys(IT).map(function (id) { return '<option value="' + esc(strip(IT[id].name || id)) + '">'; }).join('');
    $('pInvAdd').onchange = function () {
      var nm = $('pInvAdd').value.trim().toLowerCase(), id = Object.keys(IT).filter(function (k) { return strip(IT[k].name || k).toLowerCase() === nm || k === nm; })[0]; if (!id) return;
      var P = PL.P; if (!P.inv) P.inv = []; var s = P.inv.filter(function (x) { return x.id === id; })[0]; if (s) s.n++; else P.inv.push({ id: id, n: 1 }); $('pInvAdd').value = ''; edited();
    };
    $('pMarks').onchange = function () { $('player').classList.toggle('nomarks', !$('pMarks').checked); };
    // a click on the cast's button when the floor is not waiting (a talk going on): the place staged again and that person at once
    $('pPeople').addEventListener('click', function (ev) { var b = ev.target.closest('[data-key]'); if (b && !PL.done) PL.restage(b.getAttribute('data-key'), b.getAttribute('data-who')); });
  }
  PL.reset = function (id, place) {
    var pr = PL.PRESETS.filter(function (p) { return p.id === id; })[0] || PL.PRESETS[0];
    PL.P = fresh(pr); if (place) PL.P.place = place; PL.lastSet = {}; PL.lastWho = null; PL.lastReads = null; PL.history = []; PL.talk = null;
    $('pPlace').value = PL.P.place; drawBar(); drawSet();
    return PL.restage(null);
  };

  // ================================================================ THE GAME'S SCREEN: a counter's portrait, a talk's picture -- drawn by its own draw
  function paintScreen() {
    if (!PL.on) return;
    var d = D(), s = d && d.top ? d.top() : null, cv = $('pScreen'), note = $('pScreenNote');
    if (!s || s.roam || (d.world && s === d.world.scene) || typeof s.draw !== 'function') { cv.style.opacity = '.25'; note.textContent = s && s.roam ? 'the floor: the game\'s screen is drawn here while someone talks' : ''; return; }
    try { var ctx = cv.getContext('2d'); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height); s.draw(ctx); cv.style.opacity = '1'; note.textContent = ''; } catch (e) { note.textContent = '(the screen did not draw here: ' + e.message + ')'; }
  }

  // ================================================================ THE NOTES: N, its own file
  var NKEY = 'deep16.scenes.playnotes', RE = /^-- day .* --$/;
  var store = function () { return window.SCENES_STORE; };
  var notes = (function () { try { return JSON.parse(store().real.get.call(window.localStorage, NKEY) || 'null') || {}; } catch (e) { return {}; } })();
  notes.draft = typeof notes.draft === 'string' ? notes.draft : ''; notes.items = Array.isArray(notes.items) ? notes.items : [];
  var keep = function () { try { store().real.set.call(window.localStorage, NKEY, JSON.stringify(notes)); } catch (e) { $('pnMsg').textContent = 'could not keep the draft: ' + e; } };
  var unstamp = function (t) { var H = D() && D().house; return H && H.unstamp ? H.unstamp(t, RE) : t; };
  function lineNow() { // the line on screen: the last said in the log
    var ls = Array.prototype.slice.call(document.querySelectorAll('#log .ln:not(.sys)')), d = ls[ls.length - 1];
    if (!d) return null; return { n: +d.getAttribute('data-n'), who: ((d.querySelector('.who') || {}).textContent || '').trim(), said: ((d.querySelector('.said') || {}).textContent || '').trim() };
  }
  PL.stamp = function (ln) {
    var P = PL.P, d = D(), R = d.roam, place = strip((R && R.def && R.def.name) || PL.place(P.place).name), npc = (PL.talk && PL.talk.who) || PL.lastWho || '(no one yet)';
    var on = Object.keys(P.flags).filter(function (n) { var v = P.flags[n]; return v != null && v !== 0 && v !== false && v !== ''; }).sort();
    var said = ln ? String(ln.said).replace(/\s+/g, ' ') : '';
    var stamp = '-- day ' + P.day + ' · ' + clock(P.hour) + ' · ' + place + ' · talking to ' + npc + (ln ? ' · line ' + ln.n + (ln.who ? ' (' + ln.who + ')' : '') + ': "' + said.slice(0, 70) + (said.length > 70 ? '…' : '') + '"' : '') +
      ' · renown ' + P.renown + ' · flags set: ' + (on.length ? on.slice(0, 8).join(', ') + (on.length > 8 ? ' (+' + (on.length - 8) + ' more)' : '') : 'none') + ' --';
    stamp = stamp.replace(/\n/g, ' ');
    notes.items.push({ stamp: stamp, place: place, npc: npc, line: ln, state: { day: P.day, hour: P.hour, renown: P.renown, lvl: P.lvl, lead: P.lead || null, party: P.party.slice(), silver: P.silver, inv: copy(P.inv), flags: copy(P.flags) },
      lastTalk: PL.lastWho ? { npc: PL.lastWho, set: copy(PL.lastSet) } : null, at: new Date().toISOString() });
    if (notes.items.length > 400) notes.items.splice(0, notes.items.length - 400);
    return stamp;
  };
  PL.openNotes = function (ln) {
    var stamp = PL.stamp(ln === undefined ? lineNow() : ln), t = unstamp(notes.draft);
    if (t.indexOf(stamp) < 0) notes.draft = t.replace(/\s+$/, '') + (t.trim() ? '\n\n' : '') + stamp + '\n';
    keep(); $('pnotes').classList.remove('hidden');
    var ta = $('pnText'); ta.value = notes.draft; ta.focus(); ta.selectionStart = ta.selectionEnd = ta.value.length; ta.scrollTop = ta.scrollHeight;
  };
  SIM.playNote = function (n, who, said) { PL.openNotes({ n: n, who: who || '', said: strip(said) }); };
  PL.closeNotes = function () { notes.draft = unstamp($('pnText').value); keep(); $('pnotes').classList.add('hidden'); };
  PL.fileName = function (dt) { dt = dt || new Date(); var p = function (n) { return (n < 10 ? '0' : '') + n; }; return 'scene-notes-' + dt.getUTCFullYear() + '-' + p(dt.getUTCMonth() + 1) + '-' + p(dt.getUTCDate()) + '-' + p(dt.getUTCHours()) + p(dt.getUTCMinutes()) + 'Z.json'; };
  // the file to his downloads: only ever from his own SAVE click. A probe never reaches this -- SIM.playProbe swaps PL.write for a capture of the text (12-02, the lanes
  // desk relaying Griz, "i keep getting a scene notes popup to save a json": the seat's probes in the pane fired real downloads at him)
  PL.write = function (name, text) {
    var a = document.createElement('a'), url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  };
  PL.save = function () {
    var text = unstamp($('pnText').value);
    if (!text.replace(/^--.*--$/gm, '').trim()) { $('pnMsg').textContent = 'Nothing written yet: type what you noticed under a stamp, then SAVE.'; return null; }
    var live = notes.items.filter(function (it) { var i = text.indexOf(it.stamp); if (i < 0) return false; it.note = text.slice(i + it.stamp.length).split(/\n-- day .* --\n?/)[0].trim(); return !!it.note; });
    var name = PL.fileName(), file = { game: 'DRAGONSLEEP', kind: 'scene-notes', v: 1, from: 'the scene simulator: the play-through', at: new Date().toISOString(), page: location.origin + location.pathname + '#play', notes: text, items: live };
    try {
      PL.write(name, JSON.stringify(file, null, 1));
      $('pnMsg').textContent = 'Saved ' + name + ' where your browser puts downloads (' + live.length + ' note' + (live.length === 1 ? '' : 's') + ').';
    } catch (e) { $('pnMsg').textContent = 'Could not write the file: ' + e; return null; }
    PL.lastSaved = { name: name, file: file };
    return name;
  };
  function bindNotes() {
    $('pnText').addEventListener('input', function () { notes.draft = this.value; keep(); });
    $('pnSave').onclick = PL.save; $('pnClose').onclick = PL.closeNotes;
    $('pnText').addEventListener('keydown', function (ev) { if (ev.key === 'Escape') PL.closeNotes(); ev.stopPropagation(); });
    var nb = $('notesBtn'), n0 = nb.onclick; nb.onclick = function () { if (PL.on) PL.openNotes(); else if (n0) n0.apply(this, arguments); };
    document.addEventListener('keydown', function (ev) {
      if (!PL.on || ev.ctrlKey || ev.altKey || ev.metaKey) return;
      var t = ev.target, tg = t && t.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || (t && t.isContentEditable)) return;
      if (ev.key === 'n' || ev.key === 'N') { ev.preventDefault(); PL.openNotes(); }
      else if (ev.key === 'Escape' && !$('pnotes').classList.contains('hidden')) PL.closeNotes();
    });
  }

  // ================================================================ THE VIEW: #play
  SIM.playRoute = function (id) {
    var on = id === 'play';
    if (PL.on && !on) { PL.on = false; SIM.playOn = false; $('playbar').classList.add('hidden'); $('player').classList.remove('play', 'nomarks'); $('pnotes').classList.add('hidden'); $('toPlay').classList.remove('hidden'); }
    if (!on) return false;
    PL.on = true; SIM.playOn = true;
    $('front').classList.add('hidden'); $('player').classList.remove('hidden'); $('playbar').classList.remove('hidden'); $('player').classList.add('play'); $('player').classList.toggle('nomarks', !$('pMarks').checked);
    $('toFront').classList.remove('hidden'); $('toPlay').classList.add('hidden'); $('notes').classList.add('hidden');
    if (!PL.P) PL.reset('fresh'); else PL.restage(null);
    window.scrollTo(0, 0);
    return true;
  };
  SIM.playBoot = function () {
    $('toPlay').onclick = function () { location.hash = 'play'; };
    bindBar(); bindNotes();
    // the flags each talk reads: the floor's flags are watched by scenes.js (SIM.watch, a Proxy); here, every name read while he is talking is kept for the bar
    var d = D(), R = d && d.roam;
    if (R && SIM.watch && !SIM.watch.__play) { var w0 = SIM.watch; SIM.watch = function (B) { w0(B); if (B && B.roam && B.roam.flags && !B.roam.flags.__playWatch) { var inner = B.roam.flags; B.roam.flags = new Proxy(inner, { get: function (t, k) { if (k === '__playWatch') return true; if (PL.on && PL.talk && typeof k === 'string') PL.reads[k] = 1; return t[k]; } }); } }; SIM.watch.__play = true; }
    setInterval(paintScreen, 300);
    return PL.lists();
  };

  // ================================================================ THE PROBE (scenes.js SIM.probe calls it on ?probe): three people of three places, clicked as he would
  // A run: the preset's state, the place staged; `talk` clicked in WHO IS HERE; `picks` answered in order (a button's words); then `flag` must be in the bar's chips,
  // set (and ringed); the same person clicked again must say something the first talk did not (`again`: words of the second-time talk); then N, a note typed, SAVE --
  // the file's shape checked
  PL.PROBES = [
    { id: 'lucia', place: 'street', preset: 'fresh', talk: 'shop:lucia', who: 'Mama', picks: ['LEAVE'], flag: 'luciaMet', unset: true },
    { id: 'hexpatron', place: 'hex', preset: 'fresh', talk: 'hexpatron1', who: '', picks: [], flag: 'heardCloaker' }, // (a patron's rumours, the next one each time: content/npcs.json rumorIdx -- Warrens Pete says his "Six" every time, as the game has him)
    { id: 'edric', place: 'camp', preset: 'fresh', talk: 'edric', who: 'Edric Pellam', picks: [], flag: 'tallyMet' }
  ];
  SIM.playProbe = async function () {
    var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, out = [];
    var waitCast = async function (n0, ms) { for (var t = 0; t < ms; t += 100) { if (PL.done && (PL.idleN || 0) > n0) return true; await sleep(100); } return false; }; // (a cast drawn after the step, not the one before it)
    var said = function () { return Array.prototype.slice.call(document.querySelectorAll('#log .ln:not(.sys) .said')).map(function (x) { return x.textContent; }); };
    var queue = [];
    SIM.auto = { next: function () { // (a choice pending that is not the cast: the next pick, else the first answer offered)
      if (PL.done) return;
      var opts = Array.prototype.slice.call(document.querySelectorAll('#ask .opt'));
      if (!opts.length) return;
      var want = queue.shift(), hit = want ? opts.filter(function (x) { return x.textContent.toUpperCase().indexOf(want.toUpperCase()) >= 0; })[0] : null;
      (hit || opts.filter(function (x) { return !x.classList.contains('off'); }).pop() || opts[0]).click();
    } };
    var write0 = PL.write, captured = []; PL.write = function (name, text) { captured.push({ name: name, text: text }); }; // (never a real download from a probe: the text captured and read back)
    try { return await runAll(); } finally { PL.write = write0; SIM.auto = null; }
    async function runAll() {
    location.hash = 'play'; await sleep(50); if (!PL.on) SIM.playRoute('play');
    for (var i = 0; i < PL.PROBES.length; i++) {
      var p = PL.PROBES[i], r = { id: p.id, place: p.place, talk: p.talk, flagSet: p.flag };
      try {
        var k0 = PL.idleN || 0; $('pPreset').value = p.preset; PL.reset(p.preset, p.place);
        r.cast = await waitCast(k0, 25000);
        var btn = function () { return document.querySelector('#pPeople [data-key="' + p.talk + '"]') || (p.who ? document.querySelector('#pPeople [data-who="' + p.who + '"]') : null); }; // (the second time, maybe inside the door already: the keeper by name)
        r.inCast = !!btn(); r.castList = (PL.people || []).map(keyOf).slice(0, 30);
        if (!r.inCast) { out.push(r); continue; }
        var n0 = said().length; queue = (p.picks || []).slice();
        k0 = PL.idleN; btn().click();
        r.cast1 = await waitCast(k0, 25000);
        var first = said().slice(n0); r.first = first.slice(0, 4).map(function (s) { return s.slice(0, 90); }); r.lines1 = first.length;
        r.picked = (p.picks || []).length - queue.length;
        var chipEl = document.querySelector('#pFlags [data-f="' + p.flag + '"]');
        r.flagInBar = !!(chipEl && chipEl.classList.contains('on')); r.flagRinged = !!(chipEl && chipEl.classList.contains('new')); r.setByTalk = Object.keys(PL.lastSet || {});
        var n1 = said().length; queue = (p.picks || []).slice();
        if (!btn()) { r.again = 'gone from the cast'; out.push(r); continue; }
        k0 = PL.idleN; btn().click();
        r.cast2 = await waitCast(k0, 25000);
        var second = said().slice(n1); r.second = second.slice(0, 4).map(function (s) { return s.slice(0, 90); }); r.lines2 = second.length;
        r.differs = r.lines2 > 0 && second.join('\n') !== first.join('\n');
        if (p.unset) { // the bar edited by hand: the flag's chip clicked off, the place staged again, the same person -- the first-time talk again
          var ch = document.querySelector('#pFlags [data-f="' + p.flag + '"]'); k0 = PL.idleN; if (ch) ch.click();
          r.unsetCast = await waitCast(k0, 25000); r.unsetOff = !PL.P.flags[p.flag];
          var n2 = said().length; queue = (p.picks || []).slice(); k0 = PL.idleN; if (btn()) btn().click();
          await waitCast(k0, 25000); var third = said().slice(n2); r.unsetAgain = third.length > 0 && third.join('\n') === first.join('\n');
        }
        // N: a note, stamped, typed, saved in its own file's shape
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'n', bubbles: true }));
        var ta = $('pnText'); r.noteOpen = !$('pnotes').classList.contains('hidden');
        ta.value = ta.value.replace(/\s+$/, '') + '\nprobe note on ' + p.id + '\n'; ta.dispatchEvent(new Event('input'));
        PL.lastSaved = null; captured.length = 0; PL.save(); PL.closeNotes();
        var f = captured.length ? JSON.parse(captured[captured.length - 1].text) : null, it; r.captured = captured.length; // (the file's shape read from the text the save wrote, not the page's object)
        it = f && f.items.filter(function (x) { return x.note === 'probe note on ' + p.id; })[0];
        r.file = f ? { name: captured[captured.length - 1].name, kind: f.kind, from: f.from, items: f.items.length, stamp: it ? it.stamp : null, npc: it ? it.npc : null, hasLine: !!(it && it.line && it.line.said), flagInState: !!(it && it.state.flags[p.flag]), stampRead: !!(it && RE.test(it.stamp) && f.notes.indexOf(it.stamp) >= 0) } : null;
      } catch (e) { r.error = String(e && e.message || e); }
      out.push(r);
    }
    SIM.auto = null;
    // the draft is the page's own key; the probe's notes cleared from it
    notes.draft = ''; notes.items = []; keep();
    PL.on = false; SIM.playOn = false; SIM.clean();
    return { runs: out, places: PL.PLACES.length, presets: PL.PRESETS.map(function (p) { return p.id; }), flagsKnown: Object.keys(PL.known || {}).length, groups: PL.byPlace.length, stories: PL.byStory.length };
    }
  };
})();
