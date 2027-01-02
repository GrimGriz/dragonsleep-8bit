/* DEEP16 — the looks (the spell animation pass, 09-28h; handoff-2026-09-28-spell-animation-pass.md). Griz: "code for most", "if we
   make animations for them, they should take as long as they need to play", "The lack of spirit weapon as such is what made me
   see the need for this pass". Every spell gets its four beats without being touched one by one:
     the cast    -- light gathers at the caster's hands in the spell's colours (FX.flare), and the cast pose;
     the travel  -- a shot inside a cast is the spell's own (FX.ctx: a frost shard, a radiant mote, a necrotic wisp, force darts that
                    fan and come home, a held beam, a jagged bolt), and a spell with no shot drifts its colours to whom it reaches;
     the arrival -- every hurt of an element shows on the body it lands on (FX.hit: flame licks, frost, sparks, a shock ring, drips,
                    bubbles, a drain, a shaft of light, a star, rings about the head), every heal rises through it (FX.heal), and the
                    area spells stream out over their squares (cones, lines, waves) or fall from the sky (Call Lightning, Flame Strike);
     what lasts  -- drawn each frame from the battle's lists and the creatures' conditions (below, asked for by js/ui.js).
   The element language is FX.EL (js/fx.js): the palette's own fifteen ramps ("you creative from 15 sounds fine"). */
'use strict';
(function () {
  var D = window.D16, FX = D.fx, M = D.magic, G = D.grid;
  var LK = D.looks = {};
  var P = function (r, i) { return D.PAL.ramps[r][i]; };

  // ------------------------------------------------------------------ what each spell looks like
  // the look of a spell that deals no damage of its own: its school's colours
  var SCHOOL = {
    holy: 'bless shieldoffaith divinefavor heroism aid sanctuary protectionfromevilandgood wardingbond beaconofhope deathward dispelevilandgood holyaura guardianoffaith brandingsmite magicweapon resistance guidance divineword spiritualweapon',
    radiant: 'light daylight dancinglights continualflame',
    heal: 'curewounds healingword masshealingword masscurewounds heal regenerate massheal lesserrestoration greaterrestoration protectionfrompoison revivify',
    arcane: 'mageArmor shield invisibility greaterinvisibility seeinvisibility darkvision trueseeing mistystep dimensiondoor blink etherealness mislead mirrorimage blur detectmagic dispelmagic enlargereduce haste slow longstrider expeditiousretreat globeofinvulnerability resilientsphere banishment maze mindblank foresight protectionfromenergy freedomofmovement enhanceability truestrike arcanesword',
    charm: 'sleep command hideouslaughter hypnoticpattern confusion holdperson holdmonster mirrorsgaze irresistibledance powerwordstun colorspray prismaticspray symbol faeriefire',
    shadow: 'darkness bane bestowcurse blindnessdeafness fear eyebite powerwordkill passwithouttrace blacktentacles falselife',
    nature: 'entangle spikegrowth barkskin shillelagh huntersmark insectplague conjureanimals conjurewoodlandbeings wallofthorns',
    earth: 'grease stoneskin fleshtostone earthquake web wallofstone',
    cold: 'icestorm fogcloud',
    thunder: 'gustofwind windwall'
  };
  var LOOKOF = {};
  Object.keys(SCHOOL).forEach(function (el) { SCHOOL[el].split(' ').forEach(function (id) { LOOKOF[id] = el; }); });
  // the shot a spell throws, where its element's usual shot isn't it
  var TRAVEL = {
    rayoffrost: 'beam', eldritchblast: 'beam', scorchingray: 'ray', guidingbolt: 'mote', chilltouch: 'wisp', rayofenfeeblement: 'beam',
    inflictwounds: 'wisp', vampirictouch: 'wisp', contagion: 'wisp', shockinggrasp: 'jag', witchbolt: 'jag', disintegrate: 'beam',
    firebolt: 'fire', produceflame: 'fire', acidarrow: 'glob', magicmissile: 'dart', shatter: 'orb', icestorm: 'frost', sleetstorm: 'frost'
  };
  var BY_EL = { fire: 'fire', cold: 'frost', lightning: 'jag', thunder: 'orb', acid: 'glob', poison: 'glob', necrotic: 'wisp', radiant: 'mote', force: 'dart', psychic: 'orb' };
  // spells whose own code throws a shot at a single creature: no drift of motes as well
  var SHOOTS = { poisonspray: 1, chainlightning: 1, disintegrate: 1, arcanesword: 1, spiritualweapon: 1 };
  // what falls from the sky onto an area
  var SKY = { calllightning: 'jag', flamestrike: 'pillar', sunbeam: 'pillar', sunburst: 'pillar', meteorswarm: 'rain', firestorm: 'rain', holyaura: 'pillar' };
  LK.of = function (id) {
    var sp = M.data(id) || {}, g = M.geo(id), el = LOOKOF[id] || (FX.EL[sp.el] ? sp.el : null) || (sp.kind === 'heal' || sp.kind === 'cure' || sp.kind === 'revive' ? 'heal' : 'arcane');
    var travel = TRAVEL[id] || (g.shape === 'rays' ? 'ray' : g.shape === 'darts' ? 'dart' : g.shape === 'splash' ? 'glob' : BY_EL[sp.el] || BY_EL[el] || 'orb');
    return { id: id, el: el, dmgEl: FX.EL[sp.el] ? sp.el : null, travel: travel, shape: g.shape, reach: !SHOOTS[id] && /^(single|touch|allies)$/.test(g.shape), sky: SKY[id] };
  };

  // the sound of a cast (js/audio.js, shared with the 8-bit game): the element's voice, and its heavier second for the big ones and
  // the signatures (Griz 09-28h: "one per element and an additional alternate for special cases")
  var VOICE = { fire: 'fire', cold: 'frost', lightning: 'zap', thunder: 'thunder', acid: 'acid', poison: 'poison', necrotic: 'necrotic', radiant: 'radiant',
    force: 'force', psychic: 'psychic', heal: 'heal', holy: 'buff', arcane: 'magic', charm: 'charm', shadow: 'shadow', nature: 'nature', earth: 'earth' };
  var SECOND = { fire: 'fire2', cold: 'frost2', lightning: 'zap2', thunder: 'thunder2', acid: 'acid2', poison: 'poison2', necrotic: 'necrotic2', radiant: 'radiant2',
    force: 'force2', psychic: 'psychic2', heal: 'heal2', holy: 'holy2', arcane: 'magic2', charm: 'psychic2', shadow: 'necrotic2', nature: 'nature', earth: 'earth' };
  var BIG = 'fireball meteorswarm firestorm delayedblastfireball flamestrike coneofcold icestorm freezingsphere lightningbolt chainlightning calllightning shatter ' +
    'sunburst sunbeam guidingbolt disintegrate eldritchblast circleofdeath fingerofdeath harm weird feeblemind phantasmalkiller massheal heal masscurewounds ' +
    'holyaura divineword spiritguardians prismaticspray earthquake blacktentacles insectplague cloudkill mirrorimage hypnoticpattern powerwordkill powerwordstun';
  var BIGSET = {}; BIG.split(' ').forEach(function (id) { BIGSET[id] = 1; });
  // (a big area spell: its voice at the hands, the heavy one where it lands -- the bloom below; a big one at a creature: the heavy one
  // at once)
  LK.sound = function (id) { var L = LK.of(id); return (BIGSET[id] && !/^(sphere|cube|cone|line|wave)$/.test(L.shape) ? SECOND : VOICE)[L.el] || 'magic'; };
  LK.landSound = function (id) { var L = LK.of(id); return BIGSET[id] ? SECOND[L.dmgEl || L.el] : null; };
  var sound0 = M.sound;
  M.sound = function (sp) { var c = FX.ctx; return c && c.id ? LK.sound(c.id) : sound0(sp); };

  // ------------------------------------------------------------------ the hooks
  // the cast: the context every shot and bloom inside it reads, the flare at the hands, the drift to whom it reaches
  var cast0 = M.cast;
  M.cast = function* (B, u, id, slot, t) {
    var L = LK.of(id), prev = FX.ctx;
    FX.ctx = { id: id, el: L.el, dmgEl: L.dmgEl, travel: L.travel, caster: u, shape: L.shape, sky: L.sky };
    if (LK.hasSpark(u)) u.sparkEl = L.el; // (a sheet with its cast light drawn by the code: LK.spark draws it at the hand, in this spell's colours)
    else if (L.shape !== 'around') FX.flare(u, L.el); // (not Searing Scourge's: his hands are at his sides, and nothing is drawn over him -- Griz, 10-14: "don't overlay the wizard"; FX.scourge)
    if (L.reach && t) (t.units ? t.units : [t]).forEach(function (w) { if (w && w !== u && w.sheet) FX.reach(u, w, L.el); });
    // Beacon of Hope, 09-29 (Griz: "for beacon of hope can we get a sunbeam coming down on the caster"). The spell is a self cast, so
    // nothing reaches anyone by itself: a sunbeam comes down on the caster, and the gold drifts out to each ally in 30 ft who will
    // carry the hope (the same reckoning as js/grimoire.js E.beaconofhope makes, done here only to know where to send the motes).
    if (id === 'beaconofhope') {
      sunbeam(u);
      B.units.forEach(function (w) { if (w && w !== u && w.side === u.side && !w.dead && w.hp > 0 && w.sheet && G.dist(u, w) <= 30) FX.reach(u, w, 'holy'); });
    }
    try { yield* cast0.apply(this, arguments); } finally { FX.ctx = prev; }
  };
  // the arrival: a hurt of an element on the body; the flash in its colour (a blade's flash stays white)
  var BP = D.Battle.prototype, hurt0 = BP.hurt, heal0 = BP.heal;
  BP.hurt = function (u, amt, type) {
    var el = FX.EL[type] ? type : null;
    if (u) u.flashEl = el;
    var r = hurt0.apply(this, arguments);
    if (el && amt > 0) FX.hit(u, el, amt);
    return r;
  };
  if (heal0) BP.heal = function (u, amt) { var r = heal0.apply(this, arguments); if (amt > 0 && u && !u.dead) FX.heal(u); return r; };
  // an area: the element's own colours for the damage spells' blooms, the stream out over a cone, a line or a wave, the bolt down a
  // Lightning Bolt's line, and what falls from the sky
  var bloom0 = FX.bloom, DEFAULT_RAMPS = { fire: 1, glow: 1, silver: 1, bone: 1 };
  FX.bloom = function (cx, cy, squares, ramp) {
    var c = FX.ctx;
    if (c && c.dmgEl && DEFAULT_RAMPS[ramp || 'fire']) ramp = c.dmgEl;
    var f = bloom0.call(this, cx, cy, squares, ramp, { core: !(c && /^(cone|line|wave|around)$/.test(c.shape)) }); // (around: its heart is the caster, and the tendrils have been -- FX.scourge)
    if (!c || !c.caster || !squares || !squares.length) return f;
    var ls = LK.landSound(c.id); if (ls) D.sfx(ls);
    var u = c.caster, el = c.dmgEl || c.el;
    if (/^(cone|line|wave)$/.test(c.shape)) {
      FX.stream(u, squares, el);
      if (el === 'lightning' && c.shape === 'line') {
        var far = squares.slice().sort(function (a, b) { return Math.hypot(b[0] - u.x, b[1] - u.y) - Math.hypot(a[0] - u.x, a[1] - u.y); })[0];
        FX.jag(u, { x: far[0], y: far[1], size: 1 }, 'lightning', { blocking: false, dur: 26 });
      }
    }
    if (c.sky === 'jag') FX.jag(null, { x: cx, y: cy, size: 1 }, 'lightning', { sky: true, blocking: false, dur: 24 });
    if (c.sky === 'pillar') pillar(cx, cy, el, squares);
    if (c.sky === 'rain') rain(squares, el);
    return f;
  };
  // light down from the sky over an area (Flame Strike, Sunbeam, Sunburst)
  function pillar(cx, cy, el, squares) {
    var E = FX.el(el);
    FX.add({ kind: 'pillar', dur: 34, draw: function (ctx) {
      var t = this.t, k = Math.sin(Math.PI * t / this.dur), c0 = D.iso.center(cx, cy, D.iso.map.gz(cx, cy)), s = D.iso.toScreen(c0.x, c0.y);
      var w = 10 + Math.min(4, squares.length) * 6;
      ctx.globalAlpha = 0.35 * k; ctx.fillStyle = E.c[2]; ctx.fillRect(Math.round(s.x - w), Math.round(s.y - 200), w * 2, 200);
      ctx.globalAlpha = 0.6 * k; ctx.fillStyle = E.c[1]; ctx.fillRect(Math.round(s.x - w / 2), Math.round(s.y - 200), w, 200);
      ctx.globalAlpha = 0.9 * k; ctx.fillStyle = E.c[0]; ctx.fillRect(Math.round(s.x - 2), Math.round(s.y - 200), 4, 200);
      ctx.globalAlpha = 1;
    } });
  }
  // Beacon of Hope's sunbeam, 09-29 (Griz: "a sunbeam coming down on the caster"). Sunlight, not a strike: a broad column that widens
  // as it goes up, gold at the edge and bone-white at the heart, coming down from the top of the screen to the caster's feet in the
  // first dozen ticks, with a few pale streaks sliding in it and dust drifting down through it. It leaves a pool of light on the floor
  // and a flash at the crown where it lands, then thins away. It stays 50 ticks, longer than Flame Strike's column, and never blocks.
  function sunbeam(u) {
    var E = FX.el('holy'), H = 200, dust = [];
    for (var i = 0; i < 20; i++) dust.push({ x: Math.random() * 2 - 1, d: Math.random() * 60, sp: 0.7 + Math.random() * 0.7, c: i % 3 });
    FX.add({ kind: 'sunbeam', dur: 50, draw: function (ctx) {
      var t = this.t, T = this.dur, b = FX.body(u), k = Math.min(1, t / 8) * Math.min(1, (T - t) / 16), fall = Math.min(1, t / 12), y, w;
      // the column, row by row from its foot: the edge, the body and the heart, each a little wider at the top and a little fainter
      for (y = 0; y < H; y += 2) {
        var q = y / H;
        if (q < 1 - fall) continue;
        w = 9 + q * 13;
        ctx.globalAlpha = 0.17 * k * (1 - q * 0.45); ctx.fillStyle = E.c[1]; ctx.fillRect(Math.round(b.x - w), Math.round(b.y - y), Math.round(w * 2), 2);
        ctx.globalAlpha = 0.4 * k * (1 - q * 0.45); ctx.fillStyle = E.c[1]; ctx.fillRect(Math.round(b.x - w * 0.55), Math.round(b.y - y), Math.round(w * 1.1), 2);
        ctx.globalAlpha = 0.75 * k * (1 - q * 0.45); ctx.fillStyle = E.c[0]; ctx.fillRect(Math.round(b.x - 2 - q * 2), Math.round(b.y - y), 4 + Math.round(q * 4), 2);
      }
      // pale streaks sliding sideways through it, and dust falling down it
      for (var s = 0; s < 3 && fall >= 1; s++) {
        var sx = b.x + Math.sin(t / 11 + s * 2.3) * 7;
        ctx.globalAlpha = 0.4 * k; ctx.fillStyle = E.c[0]; ctx.fillRect(Math.round(sx), Math.round(b.y - H * 0.8), 1, Math.round(H * 0.8));
      }
      dust.forEach(function (m) {
        var ph = ((t * m.sp + m.d) % 60) / 60, my = b.y - H * 0.6 * (1 - ph);
        if (t < 10) return;
        ctx.globalAlpha = k * Math.sin(Math.PI * ph); px(ctx, b.x + m.x * (8 + (1 - ph) * 8) + Math.sin(t / 9 + m.d) * 1.5, my, E.c[m.c], m.c ? 1 : 2);
      });
      // the pool of light where it lands, and the flash at the crown
      ctx.globalAlpha = 1;
      glow(ctx, b.x, b.y, E.c[2], 22, 0.3 * k); glow(ctx, b.x, b.y, E.c[1], 13, 0.35 * k); glow(ctx, b.x, b.y, E.c[0], 6, 0.3 * k);
      ctx.save(); ctx.globalAlpha = 0.5 * k; ctx.strokeStyle = E.c[1]; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(b.x, b.y, 15 + (t % 25) * 0.3, 7 + (t % 25) * 0.15, 0, 0, 7); ctx.stroke(); ctx.restore();
      if (t >= 8 && t < 24) { var fk = (t - 8) / 16; ctx.globalAlpha = 1 - fk; glow(ctx, b.x, b.y - b.top, E.c[0], 5 + fk * 9, 0.4 * (1 - fk)); ctx.globalAlpha = 1 - fk; FX.star(ctx, b.x, b.y - b.top, E, 3 + Math.round(fk * 7)); }
      ctx.globalAlpha = 1;
    } });
  }
  // the floating weapon's swing: the attack it makes (grimoire.js E.spiritualweapon, E.arcanesword: atk.spirit) marks its record, and
  // the drawing below swings it at the one struck
  var attack0 = BP.attack;
  BP.attack = function (att, tgt, atk) {
    if (atk && atk.spirit) { var sw = (this.spirits || []).filter(function (s) { return s.by === att.id; })[0]; if (sw) { sw.swingT = this.t; sw.swingAt = tgt; } }
    return attack0.apply(this, arguments);
  };

  // fire falling out of the sky onto the squares (Meteor Swarm, Fire Storm)
  function rain(squares, el) {
    var E = FX.el(el), drops = [];
    for (var i = 0; i < Math.min(14, 4 + squares.length); i++) { var q = squares[Math.floor(Math.random() * squares.length)]; drops.push({ q: q, d: Math.random() * 18 }); }
    FX.add({ kind: 'rain', dur: 40, draw: function (ctx) {
      var t = this.t;
      drops.forEach(function (dp) {
        var k = (t - dp.d) / 12; if (k < 0 || k > 1.3) return;
        var c0 = D.iso.center(dp.q[0], dp.q[1], D.iso.map.gz(dp.q[0], dp.q[1])), s = D.iso.toScreen(c0.x, c0.y), kk = Math.min(1, k);
        var x = s.x + 40 * (1 - kk), y = s.y - 160 * (1 - kk);
        if (k <= 1) { for (var j = 0; j < 6; j++) FX.px(ctx, x + j * 2.2, y - j * 8, j < 2 ? E.c[0] : E.c[j < 4 ? 1 : 2], j < 2 ? 3 : 2); }
        else { ctx.globalAlpha = 1 - (k - 1) / 0.3; FX.px(ctx, s.x, s.y - 3, E.c[0], 5); ctx.globalAlpha = 1; }
      });
    } });
  }

  // ================================================================== what lasts, drawn every frame (js/ui.js asks for each part)
  var px = FX.px, glow = FX.glow;
  function sq(x, y) { var c = D.iso.center(x, y, D.iso.map.gz(x, y)); return D.iso.toScreen(c.x, c.y); }
  function hsh(a, b) { var h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); } // (a steady random per square)
  // a square (or a point, rounded to its square) inside a Globe of Invulnerability the zone was cast from outside of: "the area within the barrier is excluded from the areas
  // affected by such spells" (SRD 5.1; M.zoneGlobed, js/grimoire.js) -- the picture draws the zone nowhere there (10-01, Griz: "let's fix it now")
  function shut(B, z, x, y) { return !!(M.zoneGlobed && M.zoneGlobed(B, z, { x: Math.round(x), y: Math.round(y) })); }

  // the floating weapons, as pixel art made from shapes: a flanged spectral mace (the cleric's Spiritual Weapon) and a sword (the
  // Arcane Sword, a wizard's Spiritual Weapon), lit from the upper left, outlined. o outline, d edge, m body, h light
  function carve(W, H, inside) {
    var g = [], rows = [];
    for (var y = 0; y < H; y++) { g.push([]); for (var x = 0; x < W; x++) g[y].push(!!inside(x, y)); }
    var at = function (x, y) { return y >= 0 && y < H && x >= 0 && x < W && g[y][x]; };
    for (var y2 = 0; y2 < H; y2++) {
      var r = '';
      for (var x2 = 0; x2 < W; x2++) {
        if (g[y2][x2]) r += !at(x2 - 1, y2) || !at(x2, y2 - 1) ? 'h' : !at(x2 + 1, y2) || !at(x2, y2 + 1) ? 'd' : 'm';
        else r += at(x2 - 1, y2) || at(x2 + 1, y2) || at(x2, y2 - 1) || at(x2, y2 + 1) ? 'o' : '.';
      }
      rows.push(r);
    }
    return rows;
  }
  var MACE = carve(17, 34, function (x, y) {
    var cx = 8, head = Math.hypot(x - cx, (y - 7) * 1.05) <= 5.2;
    var flange = (x === cx && y >= 0 && y <= 14) || (y === 7 && x >= 1 && x <= 15) || (Math.abs(x - cx) === Math.abs(y - 7) && Math.abs(x - cx) >= 3 && Math.abs(x - cx) <= 6);
    var shaft = Math.abs(x - cx) <= 1 && y > 12 && y <= 30, grip = Math.abs(x - cx) === 2 && y >= 24 && y <= 29 && y % 2 === 0;
    return head || flange || shaft || grip || Math.hypot(x - cx, y - 31.5) <= 2.1;
  });
  var SWORD = carve(15, 38, function (x, y) {
    var cx = 7, blade = (y >= 3 && y <= 25 && Math.abs(x - cx) <= 1.5) || (y < 3 && Math.abs(x - cx) <= y * 0.5);
    var guard = (y === 26 || y === 27) && x >= 1 && x <= 13, grip = y >= 28 && y <= 33 && Math.abs(x - cx) <= 1;
    return blade || guard || grip || Math.hypot(x - cx, y - 35) <= 1.8;
  });
  var bmCache = {};
  function bitmap(rows, E, key) {
    if (bmCache[key]) return bmCache[key];
    var c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length;
    var x = c.getContext('2d'), col = { o: E.c[3], d: E.c[2], m: E.c[1], h: E.c[0] };
    rows.forEach(function (r, yy) { for (var xx = 0; xx < r.length; xx++) { var ch = r[xx]; if (col[ch]) { x.fillStyle = col[ch]; x.fillRect(xx, yy, 1, 1); } } });
    return (bmCache[key] = c);
  }
  function drawWeapon(ctx, B, sw) {
    var owner = B.units.filter(function (w) { return w.id === sw.by; })[0], sword = sw.sword || (owner && owner.cls !== 'cleric' && owner.cls !== 'paladin' && owner.cls !== 'druid');
    var E = sw.sword ? FX.EL.force : FX.EL.holy, img = bitmap(sword ? SWORD : MACE, E, (sword ? 'sword' : 'mace') + (sw.sword ? 'F' : 'H'));
    // it hangs beside the one it is set on, on the caster's side of it, a head higher than a man
    var s = sq(sw.x, sw.y), t = B.t, op = owner ? D.ui.unitPos(B, owner) : null, side = op ? (op.x <= s.x ? -1 : 1) : -1;
    var bob = Math.sin(t / 14 + sw.x) * 2.5, ang = Math.sin(t / 23) * 0.16, st = sw.swingT != null ? t - sw.swingT : 99;
    var px0 = s.x + side * 17, py0 = s.y - 30 + bob; // the pivot: the grip
    // the swing: drawn back, away from the one struck, then brought through it and back up (a positive turn tips the head right)
    var back = side * 0.7, thru = -side * 1.7;
    if (st < 30) {
      var k = st / 30;
      ang = k < 0.35 ? back * (k / 0.35) : k < 0.55 ? back + (thru - back) * ((k - 0.35) / 0.2) : thru * (1 - (k - 0.55) / 0.45);
      py0 -= k < 0.35 ? 6 * (k / 0.35) : 6 * Math.max(0, 1 - (k - 0.35) / 0.3);
    }
    var pulse = 0.78 + 0.18 * Math.sin(t / 7), hx = px0 + Math.sin(ang) * img.height * 0.7, hy = py0 - Math.cos(ang) * img.height * 0.7;
    // its light on the floor under it, and a soft halo about the head
    ctx.globalAlpha = 0.3; ctx.fillStyle = E.c[1]; ctx.beginPath(); ctx.ellipse(px0, s.y + 1, 12, 5, 0, 0, 7); ctx.fill();
    glow(ctx, hx, hy, E.c[2], 14, 0.2 * pulse); glow(ctx, hx, hy, E.c[1], 7, 0.25 * pulse);
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(px0), Math.round(py0)); ctx.rotate(ang);
    ctx.globalAlpha = 0.92 * pulse; ctx.drawImage(img, -Math.floor(img.width / 2), -Math.round(img.height * 0.88));
    ctx.restore(); ctx.globalAlpha = 1;
    // motes that fall off it, and the arc of a swing
    for (var i = 0; i < 5; i++) { var ph = (t * 0.6 + i * 9) % 30; ctx.globalAlpha = 1 - ph / 30; px(ctx, hx + Math.sin(i * 2.3 + t / 9) * 7, hy + 6 + ph * 0.9, i % 2 ? E.c[0] : E.c[1], 2); }
    if (st < 24 && st > 10) { var a0 = back - Math.PI / 2, a1 = thru - Math.PI / 2; ctx.globalAlpha = 1 - (st - 10) / 14; ctx.strokeStyle = E.c[0]; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px0, py0, img.height * 0.78, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  // Guardian of Faith: a spectral guardian at its post, halberd raised -- the line guard's own figure in the holy light
  function drawWard(ctx, B, wd) {
    var s = sq(wd.x, wd.y), t = B.t, E = FX.EL.holy, sheet = (D.FOES && D.FOES.guard && D.FOES.guard.sheet) || 'guard_p1';
    ctx.globalAlpha = 0.3; ctx.fillStyle = E.c[1]; ctx.beginPath(); ctx.ellipse(s.x, s.y, 16, 7, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    D.spr.draw(ctx, sheet, 'idle', 0, t, s.x, s.y - 2 + Math.sin(t / 16) * 1.5, { alpha: 0.62 + 0.1 * Math.sin(t / 9), tint: E.c[1], tintAlpha: 0.75 });
    for (var i = 0; i < 5; i++) { var ph = (t * 0.5 + i * 12) % 40; ctx.globalAlpha = (1 - ph / 40) * 0.9; px(ctx, s.x + Math.sin(i * 1.7) * 9, s.y - 4 - ph * 1.2, E.c[0], 2); }
    ctx.globalAlpha = 1;
  }
  // Spirit Guardians: spirits wheeling round the caster on the aura's edge (gold, or the violet of the Dormant's cold ones);
  // the half of the wheel behind him drawn before him, the near half after
  function drawAura(ctx, B, a, front) {
    var u = B.units.filter(function (w) { return w.id === a.by; })[0]; if (!u || u.dead || u.hp <= 0) return;
    var p = D.ui.unitPos(B, u), E = a.ramp === 'violet' || a.type === 'necrotic' ? FX.EL.necrotic : FX.EL.holy, R2 = (a.r || 15) / 5 * 0.95, t = B.t;
    var rx = R2 * D.iso.TW / 2 * Math.SQRT2 * 0.72, ry = rx / 2;
    for (var i = 0; i < 8; i++) {
      var an = t / 40 + i * Math.PI / 4, x = p.x + Math.cos(an) * rx, y = p.y + Math.sin(an) * ry, isFront = Math.sin(an) > 0;
      if (isFront !== front) continue;
      // a spirit whose square is inside a Globe of Invulnerability the ring was cast from outside of is not drawn there (the screen ellipse is a world circle of R2 * 0.72 squares: back to the grid)
      if (shut(B, a, u.x + R2 * 0.72 * Math.cos(an - Math.PI / 4), u.y + R2 * 0.72 * Math.sin(an - Math.PI / 4))) continue;
      var hy = y - 14 - Math.sin(t / 10 + i) * 3;
      glow(ctx, x, hy, E.c[2], 5, 0.25);
      // a small spirit: a head, a body that trails away the way it wheels
      px(ctx, x, hy - 2, E.c[0], 3); px(ctx, x, hy + 1, E.c[1], 3); px(ctx, x - Math.sin(an) * 2, hy + 4, E.c[1], 2); px(ctx, x - Math.sin(an) * 4, hy + 6, E.c[2], 1);
      for (var k = 1; k <= 3; k++) { var an2 = an - k * 0.08; ctx.globalAlpha = 0.5 - k * 0.14; px(ctx, p.x + Math.cos(an2) * rx, p.y + Math.sin(an2) * ry - 12, E.c[2], 2); ctx.globalAlpha = 1; }
    }
  }
  // Moonbeam (09-29): a shaft of pale light standing on its squares, motes drifting up it
  function drawBeam(ctx, B, z) {
    var s = sq(z.x, z.y), t = B.t, w = D.iso.TW * 1.2, h = 96, pul = 0.8 + 0.2 * Math.sin(t / 9);
    ctx.save();
    ctx.globalAlpha = 0.16 * pul; ctx.fillStyle = P('bone', 2);
    ctx.beginPath(); ctx.ellipse(s.x, s.y, w * 0.55, w * 0.27, 0, 0, 7); ctx.fill();
    var g = ctx.createLinearGradient(0, s.y - h, 0, s.y);
    g.addColorStop(0, 'rgba(252,252,244,0)'); g.addColorStop(0.35, 'rgba(232,240,255,0.10)'); g.addColorStop(1, 'rgba(252,252,244,0.30)');
    ctx.globalAlpha = pul; ctx.fillStyle = g; ctx.fillRect(s.x - w * 0.4, s.y - h, w * 0.8, h);
    ctx.globalAlpha = 0.5 * pul; ctx.fillStyle = P('glow', 2); ctx.fillRect(Math.round(s.x - w * 0.4), s.y - h, 1, h); ctx.fillRect(Math.round(s.x + w * 0.4) - 1, s.y - h, 1, h);
    for (var i = 0; i < 7; i++) { var ph = (t * 0.7 + i * 13) % 90; ctx.globalAlpha = (1 - ph / 90) * 0.9; px(ctx, s.x + Math.sin(i * 2.3 + t / 20) * w * 0.32, s.y - 4 - ph, i % 2 ? P('bone', 2) : P('glow', 2), i % 3 ? 1 : 2); }
    ctx.restore();
  }
  // Flaming Sphere (09-29): a ball of fire on its square, rolling (its dark spots turn), sparks off it, a shadow under
  function drawSphere(ctx, B, z) {
    var s = sq(z.x, z.y), t = B.t, r = 7 + Math.sin(t / 4) * 0.6, cy = s.y - 7;
    ctx.save();
    ctx.globalAlpha = 0.35; ctx.fillStyle = P('outline', 0); ctx.beginPath(); ctx.ellipse(s.x, s.y - 1, 8, 3.5, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 0.25; ctx.fillStyle = P('fire', 1); ctx.beginPath(); ctx.ellipse(s.x, cy, r + 6, r + 4, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 1; ctx.fillStyle = P('fire', 0); ctx.beginPath(); ctx.ellipse(s.x, cy, r, r, 0, 0, 7); ctx.fill();
    ctx.fillStyle = P('fire', 1); ctx.beginPath(); ctx.ellipse(s.x - 1, cy - 1, r * 0.72, r * 0.72, 0, 0, 7); ctx.fill();
    ctx.fillStyle = P('fire', 2); ctx.beginPath(); ctx.ellipse(s.x - 2, cy - 2, r * 0.4, r * 0.4, 0, 0, 7); ctx.fill();
    for (var i = 0; i < 4; i++) { var an = t / 7 + i * 1.57; px(ctx, s.x + Math.cos(an) * r * 0.7, cy + Math.sin(an) * r * 0.7, i % 2 ? P('fire', 0) : P('red', 3), 2); }
    for (var k = 0; k < 4; k++) { var ph = (t * 1.3 + k * 11) % 24; ctx.globalAlpha = 1 - ph / 24; px(ctx, s.x + Math.sin(k * 1.9 + t / 5) * 6, cy - r - ph * 0.8, k % 2 ? P('fire', 2) : P('bone', 2), 1); }
    ctx.restore();
  }
  // the things that stand up off the floor, in the depth sort with the figures (ui.js drawBattle)
  LK.props = function (B) {
    var out = [];
    // the Globe of Invulnerability (10-01b: "a shimmering globe about" its caster had no look at all -- found filming it for Griz): a faint
    // ring on the floor at its 10 ft (the aura's circle: js/ui.js overlay), and over it a dome the figures show through, its rim lit, a band
    // of light sliding slowly up and down it, a glint or two on its skin. Drawn after the figures standing in it, faint enough to see them
    (B.globes || []).forEach(function (g) {
      out.push({ depth: g.x + g.y + 4.7, gz: D.iso.map.gz(g.x, g.y), layer: 2, draw: function (ctx) { drawGlobe(ctx, B, g); } }); // (after the front-most square inside it, 2 and 2 out: all within show through its skin)
    });
    // a globe that has fallen (its caster's concentration gone): the skin thins and lifts away over a third of a second (10-01c)
    if (B.globesGone) B.globesGone = B.globesGone.filter(function (g) { return B.t - g.t0 < GONE; });
    (B.globesGone || []).forEach(function (g) { out.push({ depth: g.x + g.y + 4.7, gz: D.iso.map.gz(g.x, g.y), layer: 2, draw: function (ctx) { drawGlobe(ctx, B, g, (B.t - g.t0) / GONE); } }); });
    // the zones that move (09-29): the moonbeam's shaft, the flaming sphere rolling
    (B.zones || []).forEach(function (z) {
      if (z.id === 'gustofwind') return; // (the wind has no body: its line is drawn on the floor, LK.ground's zones below)
      if (shut(B, z, z.x, z.y)) return; // (the shaft or the ball on a square inside a globe it was cast from outside of: nothing stands there to draw)
      out.push({ depth: z.x + z.y + (z.id === 'moonbeam' ? 0.3 : 0.5), gz: D.iso.map.gz(z.x, z.y), layer: 1, draw: function (ctx) { if (z.id === 'moonbeam') drawBeam(ctx, B, z); else drawSphere(ctx, B, z); } });
    });
    (B.spirits || []).forEach(function (sw) { if (sw.rounds > 0 || sw.rounds == null) out.push({ depth: sw.x + sw.y + 0.7, gz: D.iso.map.gz(sw.x, sw.y), layer: 1, draw: function (ctx) { drawWeapon(ctx, B, sw); } }); });
    (B.wards || []).forEach(function (wd) { if (wd.left > 0 && !shut(B, wd, wd.x, wd.y)) out.push({ depth: wd.x + wd.y + 0.6, gz: D.iso.map.gz(wd.x, wd.y), layer: 1, draw: function (ctx) { drawWard(ctx, B, wd); } }); });
    (B.auras || []).forEach(function (a) {
      var u = B.units.filter(function (w) { return w.id === a.by; })[0]; if (!u) return;
      out.push({ depth: u.x + u.y + 0.2, gz: 0, layer: 1, draw: function (ctx) { drawAura(ctx, B, a, false); } });
      out.push({ depth: u.x + u.y + 1.1, gz: 0, layer: 1, draw: function (ctx) { drawAura(ctx, B, a, true); } });
    });
    // the locusts (Insect Plague): a cloud over each square, in front of what stands there
    (B.grounds || []).forEach(function (g) {
      if (g.kind !== 'insects') return;
      g.sq.forEach(function (q) { if (M.zoneGlobed && M.zoneGlobed(B, g, { x: q[0], y: q[1] })) return; out.push({ depth: q[0] + q[1] + 0.9, gz: D.iso.map.gz(q[0], q[1]), layer: 1, draw: function (ctx) {
        var s = sq(q[0], q[1]), t = B.t, E = FX.EL.nature;
        for (var i = 0; i < 9; i++) { var a = t / (6 + i) + i * 2.1 + hsh(q[0], q[1]) * 6, r = 6 + (i % 3) * 4; px(ctx, s.x + Math.cos(a) * r, s.y - 10 - (i % 4) * 5 + Math.sin(a * 1.3) * r * 0.5, i % 3 ? P('outline', 0) : E.c[2], (t + i) % 4 ? 1 : 2); }
      } }); });
    });
    return out;
  };

  // under the figures: the spell ground, the rings of a holy ward, the edge of a magical darkness (ui.js overlay)
  // (10-01c, Griz: "If the visual of the globe of invulnerability starts from it's center and expands outward to its full size - everything cast from outside of it gets
  // cleared" -- "the location targeted not the wizard"): it swells out from the square it was cast on (M.globeR, the radius the rule reads too, so a figure's spells go
  // idle the frame the edge reaches it), its rim a bright front while it grows; `gone` (0..1): fallen, the skin thinning and lifting as it goes
  var GONE = 22;
  function drawGlobe(ctx, B, g, gone) {
    var I = D.iso, c = I.center(g.x, g.y, D.iso.map.gz(g.x, g.y)), s = I.toScreen(c.x, c.y), t = B.t, E = FX.EL.arcane;
    var k = (M.globeR ? M.globeR(g) : 2.9) / 2.9 * (gone ? 1 + gone * 0.18 : 1), swell = g.grow != null && !gone;
    var rx = k * 2.9 * Math.SQRT2 * I.TW / 2, ry = k * 2.9 * Math.SQRT2 * I.TH / 2, H = rx * 0.72;   // (the aura's 10-ft circle; the dome a little lower than round, as a sphere seen from above the floor)
    if (rx < 1) return;
    ctx.save();
    if (gone) ctx.globalAlpha = Math.max(0, 1 - gone);
    if (swell || gone) { // the front: a bright rim on the floor and over the dome, a spray of motes along it -- and as it falls, the rim flashing once and its motes lifting off
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(225,245,255,' + (swell ? 0.9 - 0.4 * g.grow : 0.95).toFixed(2) + ')';
      ctx.beginPath(); ctx.ellipse(s.x, s.y, rx, ry, 0, 0, 2 * Math.PI); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(s.x, s.y, rx, H, 0, Math.PI, 2 * Math.PI); ctx.stroke();
      for (var m = 0; m < (gone ? 16 : 10); m++) { var am = m * (gone ? 0.393 : 0.628) + t / 9, up = gone ? gone * (14 + (m % 3) * 8) : 0; FX.star(ctx, s.x + Math.cos(am) * rx, s.y + Math.sin(am) * (m % 2 && gone ? H : ry) * (m % 2 && gone ? -1 : 1) - up, E, 2); }
      ctx.lineWidth = 1;
    }
    // the skin: a soft wash, brighter toward the rim
    var gr = ctx.createRadialGradient(s.x, s.y - H * 0.45, H * 0.2, s.x, s.y - H * 0.4, rx);
    gr.addColorStop(0, 'rgba(150,200,255,0.03)'); gr.addColorStop(0.85, 'rgba(150,200,255,0.09)'); gr.addColorStop(1, 'rgba(190,230,255,0.16)');
    ctx.beginPath(); ctx.ellipse(s.x, s.y, rx, H, 0, Math.PI, 2 * Math.PI); ctx.ellipse(s.x, s.y, rx, ry, 0, 0, Math.PI); ctx.fillStyle = gr; ctx.fill();
    // the rim, and the floor's ring
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(200,235,255,' + (0.42 + 0.1 * Math.sin(t / 23)).toFixed(2) + ')';
    ctx.beginPath(); ctx.ellipse(s.x, s.y, rx, H, 0, Math.PI, 2 * Math.PI); ctx.stroke();
    ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(200,235,255,0.32)'; ctx.beginPath(); ctx.ellipse(s.x, s.y, rx, ry, 0, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
    // a band of light sliding up and down the dome: a line of latitude, its front half bright, its back half faint
    var ph = (t % 240) / 240, k = 0.5 - 0.5 * Math.cos(ph * 2 * Math.PI), hb = H * (0.12 + 0.8 * k), w = Math.sqrt(Math.max(0, 1 - (hb / H) * (hb / H)));
    ctx.strokeStyle = 'rgba(210,240,255,0.22)'; ctx.beginPath(); ctx.ellipse(s.x, s.y - hb, rx * w, ry * w, 0, Math.PI, 2 * Math.PI); ctx.stroke();
    ctx.strokeStyle = 'rgba(210,240,255,0.5)'; ctx.beginPath(); ctx.ellipse(s.x, s.y - hb, rx * w, ry * w, 0, 0, Math.PI); ctx.stroke();
    // a glint or two on the skin
    for (var i = 0; i < 3; i++) { var a = (t / 90 + i * 2.1) % (2 * Math.PI), tw = (t + i * 37) % 70; if (tw > 18) continue; var gx = s.x + Math.cos(a) * rx * 0.8, gy = s.y - Math.abs(Math.sin(a)) * H * 0.75 - 4; ctx.globalAlpha = Math.sin(Math.PI * tw / 18); FX.star(ctx, gx, gy, E, 3); }
    ctx.restore();
  }
  // the two poison clouds each their own colour (10-01, the runners' found-not-fixed: Cloudkill and Stinking Cloud were the same moss on the floor, js/ui.js). SRD 5.1: Stinking Cloud "a sphere of
  // yellow, nauseating gas", Cloudkill "a sphere of poisonous, yellow-green fog" -- the one a sulphur yellow, the other the greener, paler, sicklier of the two. `floor` is the wash laid on
  // the squares (here, and in the ui.js overlay, which reads it); `puff` the two colours of the gas that roils up out of it
  LK.CLOUD = { stink: { floor: '#c8bc3c', puff: [P('gold', 4), P('orc', 3)] }, kill: { floor: '#9ee07e', puff: [P('bone', 1), P('orc', 3)] } };
  LK.ground = function (ctx, B, onSq) {
    var t = B.t;
    (B.grounds || []).forEach(function (g) {
      g.sq.forEach(function (q) { if (M.zoneGlobed && M.zoneGlobed(B, g, { x: q[0], y: q[1] })) return; onSq(q[0], q[1], function (c) { groundSq(c, g, q[0], q[1], t); }); }); // (no spikes, grease or vines drawn where a Globe of Invulnerability keeps the spell out: M.zoneGlobed)
    });
    // magical darkness and the clouds (fog, the stinking cloud, sleet): a volume, not a stain -- the gaps between the squares filled, a
    // wall of it standing up along its edge, and what it is made of roiling up out of it (black smoke with violet in it, white fog,
    // yellow-green gas, sleet falling)
    (B.darks || []).forEach(function (dk) {
      var kind = dk.kind || 'darkness', sqs = D.magic.darkSq(B, dk), has = {}; sqs.forEach(function (q) { has[q[0] + ',' + q[1]] = 1; });
      var CL = kind === 'fog' ? [P('silver', 6), P('silver', 5), P('bone', 1), 0.28] : kind === 'stink' ? [LK.CLOUD.stink.floor, LK.CLOUD.stink.puff[0], LK.CLOUD.stink.puff[1], 0.3] : kind === 'kill' ? [LK.CLOUD.kill.floor, LK.CLOUD.kill.puff[0], LK.CLOUD.kill.puff[1], 0.34] : kind === 'sleet' ? [P('bone', 2), P('glow', 2), P('silver', 5), 0.22] : [P('outline', 0), P('violet', 1), P('violet', 3), 0.55];
      sqs.forEach(function (q) {
        var edgeN = !has[q[0] + ',' + (q[1] - 1)], edgeW = !has[(q[0] - 1) + ',' + q[1]], edgeS = !has[q[0] + ',' + (q[1] + 1)], edgeE = !has[(q[0] + 1) + ',' + q[1]];
        onSq(q[0], q[1], function (c) {
          var s = sq(q[0], q[1]), h = hsh(q[0], q[1]), i;
          D.iso.rhombus(c, q[0], q[1], D.iso.map.gz(q[0], q[1]), 0); c.globalAlpha = kind === 'darkness' ? 0.9 : CL[3] * 0.6; c.fillStyle = CL[0]; c.fill();
          // the wall along the near edges (south and east face the viewer): a column that thins as it rises
          if (edgeS || edgeE) for (var k = 0; k < 20; k++) { c.globalAlpha = (kind === 'darkness' ? 0.75 : CL[3]) * (1 - k / 20); c.fillStyle = CL[0]; c.fillRect(Math.round(s.x - (edgeS && edgeE ? 30 : 16) + (edgeE && !edgeS ? 14 : 0)), Math.round(s.y + 6 - k * 2.4), edgeS && edgeE ? 60 : 32, 3); }
          // what roils up out of it
          var n = kind === 'sleet' ? 5 : (edgeN || edgeW || edgeS || edgeE) ? 4 : 3;
          for (i = 0; i < n; i++) {
            var ph = (t * (kind === 'fog' ? 0.18 : 0.3) + i * 13 + h * 50) % 36, bx = s.x + (hsh(q[0] + i, q[1] - i) - 0.5) * 30, by = s.y + (hsh(q[0] - i, q[1] + i) - 0.5) * 12;
            if (kind === 'sleet') { var fy = (t * 1.6 + i * 17 + h * 90) % 44; c.globalAlpha = 0.8; px(c, bx + fy * 0.3, by - 44 + fy, CL[i % 2], 1); px(c, bx + fy * 0.3 - 1, by - 45 + fy, CL[1], 1); continue; }
            // a puff of it: soft, swelling as it rises, a paler rim on the darkness's (violet in the black)
            var fa = Math.sin(Math.PI * ph / 36), sz = 3 + ph / 6, pxx = bx + Math.sin(ph / 6 + i) * 3, pyy = by - ph;
            glow(c, pxx, pyy, i % 3 === 2 ? CL[2] : CL[i % 2], sz, fa * (kind === 'darkness' ? 0.55 : 0.4));
            if (kind === 'darkness' && i % 2) glow(c, pxx - 1, pyy - 1, CL[2], sz * 0.4, fa * 0.35);
          }
          if (kind === 'sleet' && ((t >> 3) + Math.floor(h * 9)) % 5 === 0) { c.globalAlpha = 0.5; px(c, s.x + (h - 0.5) * 20, s.y, P('bone', 1), 2); } // ice on the floor
          c.globalAlpha = 1;
        });
      });
    });
    // a creature under Sanctuary, Protection from Evil and Good, a warding bond, Death Ward, Protection from Poison, the holy aura: a soft
    // ring of light at its feet, one for each ward (09-29: each past the first stands a step further out, so two wards read as two
    // rings): the bond pale platinum-blue, Death Ward studded at its four points, the poison ward green and broken
    B.units.forEach(function (u) {
      if (u.dead || u.hp <= 0) return;
      var cd = u.conds, list = [];
      if (cd.holyAura) list.push([3, 'holy']);
      if (cd.sanctuary) list.push([2, 'holy']);
      if (cd.pfeg || cd.beacon) list.push([1, 'holy']);
      if (cd.wardingBond) list.push([1, 'bond']);
      if (cd.deathWard) list.push([1, 'death']);
      if (cd.poisonWard) list.push([1, 'poison']);
      if (!list.length) return;
      var p = D.ui.unitPos(B, u), pul = 0.75 + 0.25 * Math.sin(t / 12 + u.x);
      list.forEach(function (w, n) {
        var kind = w[0], E = w[1] === 'bond' ? FX.EL.cold : w[1] === 'poison' ? FX.EL.nature : FX.EL.holy, rx = 13 + kind * 2 + n * 4, ry = 6 + kind + n * 2;
        ctx.save(); ctx.strokeStyle = kind === 2 ? E.c[0] : E.c[1]; ctx.lineWidth = kind === 3 ? 2 : 1;
        if (w[1] === 'poison') { ctx.setLineDash([3, 2]); ctx.lineDashOffset = t / 4; }
        ctx.beginPath(); ctx.ellipse(p.x, p.y, rx, ry, 0, 0, 7);
        ctx.globalAlpha = 0.09 * pul; ctx.fillStyle = E.c[2]; ctx.fill(); // (a faint light on the floor within it, so the ring reads on a dithered floor)
        ctx.globalAlpha = (kind === 3 ? 0.85 : 0.7) * pul; ctx.stroke();
        if (kind >= 2) { ctx.setLineDash([2, 3]); ctx.lineDashOffset = -t / 3; ctx.beginPath(); ctx.ellipse(p.x, p.y, rx + 4, ry + 2, 0, 0, 7); ctx.stroke(); }
        ctx.restore();
        if (w[1] === 'death') for (var sk = 0; sk < 4; sk++) { var sa = t / 90 + sk * Math.PI / 2; ctx.globalAlpha = 0.5 + 0.4 * pul; px(ctx, p.x + Math.cos(sa) * rx, p.y + Math.sin(sa) * ry, E.c[0], 2); ctx.globalAlpha = 1; }
      });
    });
    // a thread along the floor from the one who holds a bond to the one it holds (09-29): a warding bond (platinum, from the caster), Hunter's
    // Mark and Mirror's Gaze (red, violet: from the hunter to the quarry), a grapple (bone: from the grappler to the held), a spark running its length
    B.units.forEach(function (u) {
      if (u.dead || u.hp <= 0 || u.left || u.ethereal) return;
      var cd = u.conds, ties = [];
      if (cd.wardingBond && cd.wardingBond.by) ties.push([cd.wardingBond.by, FX.EL.cold.c[1], 0.8, 'bond']);
      if (cd.marked && cd.marked.by) ties.push([cd.marked.by, cd.marked.gaze ? P('violet', 5) : P('red', 3), 0.7, 'hunt']);
      if (cd.restrained && cd.restrained.grapple && cd.restrained.by) ties.push([cd.restrained.by, P('bone', 1), 0.9, 'grip']);
      ties.forEach(function (tie) {
        var src = B.units.filter(function (w) { return w.id === tie[0]; })[0]; if (!src || src === u || src.dead || src.hp <= 0 || src.left || src.ethereal) return;
        var a = D.ui.unitPos(B, src), b = D.ui.unitPos(B, u), k = (t % 50) / 50;
        ctx.save(); ctx.globalAlpha = tie[2]; ctx.strokeStyle = tie[1]; ctx.lineWidth = 1; ctx.setLineDash(tie[3] === 'grip' ? [5, 1] : [3, 3]); ctx.lineDashOffset = -t / 3;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.restore();
        ctx.globalAlpha = Math.sin(Math.PI * k); px(ctx, a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, tie[1], 2); ctx.globalAlpha = 1;
        // at the hunter's foot, a small ring of its own colour, so the one who hunts can be picked out from the one who is hunted
        if (tie[3] === 'hunt' || tie[3] === 'bond') { ctx.save(); ctx.globalAlpha = 0.6; ctx.strokeStyle = tie[1]; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(a.x, a.y, 7, 3, 0, 0, 7); ctx.stroke(); ctx.restore(); }
      });
    });
    // the paladin's aura (RU.auraOf: Protection from 6, Devotion from 7), 09-29. js/ui.js overlay already lays the gold protection ring (dashed,
    // 2.9 squares, its own copy of the paladin test); this adds Devotion's line, a second, paler one inside it. AURA_RING: set it true, and
    // take that block out of js/ui.js overlay, to have the protection ring drawn from here as well (one test for rules and looks)
    var RU = D.rules, AURA_RING = false;
    if (RU && RU.auraOf) B.units.forEach(function (pa) {
      var au = RU.auraOf(pa); if (!au) return;
      var q = D.ui.unitPos(B, pa), pl = 0.6 + 0.4 * Math.sin(t / 20), rr = au.r / 5 * 1.45 * Math.SQRT2; // (10 ft: 2.9 squares, the corners of the 5x5 block within it)
      ctx.save();
      if (AURA_RING) { ctx.beginPath(); ctx.ellipse(q.x, q.y, rr * D.iso.TW / 2, rr * D.iso.TH / 2, 0, 0, 7); ctx.globalAlpha = 0.06; ctx.fillStyle = P('gold', 3); ctx.fill(); ctx.globalAlpha = 0.75; ctx.strokeStyle = P('gold', 3); ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]); }
      if (au.devotion) { var ri = rr - 0.5 * Math.SQRT2; ctx.beginPath(); ctx.ellipse(q.x, q.y, ri * D.iso.TW / 2, ri * D.iso.TH / 2, 0, 0, 7); ctx.globalAlpha = 0.28 + 0.14 * pl; ctx.strokeStyle = P('bone', 2); ctx.lineWidth = 1; ctx.stroke(); }
      ctx.restore();
    });
    // the zones that move (09-29): Moonbeam's squares washed pale and the Flaming Sphere's reach warm, so one can see what is in them, and a
    // ring at the feet of each creature caught in one (the beam takes whoever enters it or starts a turn there; the sphere whoever ends a turn beside it)
    (B.zones || []).forEach(function (z) {
      // (Gust of Wind's line, 10-21 night: washed silver, streaks blowing along it the way it points, and a ring at the feet of whoever stands in it -- the caster's own not drawn)
      var gust = z.id === 'gustofwind', moon = z.id === 'moonbeam' || gust, sqs = zoneSquares(z, B).filter(function (q) { return !shut(B, z, q[0], q[1]); }), ZC = gust ? [P('silver', 6), P('silver', 6)] : moon ? [P('bone', 2), P('glow', 2)] : [P('fire', 1), P('fire', 0)], zp = 0.6 + 0.4 * Math.sin(t / 10);
      var gdx = gust ? (z.vx - z.vy) * D.iso.TW / 2 : 0, gdy = gust ? (z.vx + z.vy) * D.iso.TH / 2 : 0, gl = Math.hypot(gdx, gdy) || 1; gdx /= gl; gdy /= gl;
      sqs.forEach(function (q) {
        onSq(q[0], q[1], function (c) {
          D.iso.rhombus(c, q[0], q[1], D.iso.map.gz(q[0], q[1]), 2); c.globalAlpha = (gust ? 0.13 : 0.08) + 0.06 * zp; c.fillStyle = ZC[0]; c.fill();
          c.globalAlpha = (gust ? 0.45 : 0.3) * zp; c.strokeStyle = ZC[1]; c.lineWidth = 1; c.stroke(); c.globalAlpha = 1;
          if (gust) { var s = sq(q[0], q[1]); for (var k = 0; k < 3; k++) { var ph = ((t * 0.9 + hsh(q[0] + k * 7, q[1]) * 40) % 40) - 20, ox = (hsh(q[0], q[1] + k * 5) - 0.5) * 16, oy = (hsh(q[0] + k, q[1] - k) - 0.5) * 7, px0 = s.x + ox + gdx * ph, py0 = s.y + oy + gdy * ph; c.globalAlpha = 0.85 * (1 - Math.abs(ph) / 20); c.strokeStyle = P('bone', 1); c.beginPath(); c.moveTo(px0, py0); c.lineTo(px0 + gdx * 9, py0 + gdy * 9); c.stroke(); } c.globalAlpha = 1; }
        });
      });
      B.units.forEach(function (u) {
        if (gust && u.id === z.by) return;
        if (!G.standing(u) || u.left || u.fled || !(moon ? G.inArea(u, sqs) : G.dist(u, { x: z.x, y: z.y, size: 1 }) <= 5 && !shut(B, z, u.x, u.y))) return; // (no ring at the feet of one a globe keeps it off)
        var p = D.ui.unitPos(B, u);
        ctx.save(); ctx.globalAlpha = 0.75; ctx.strokeStyle = ZC[1]; ctx.lineWidth = 1; ctx.setLineDash([3, 2]); ctx.lineDashOffset = t / 4;
        ctx.beginPath(); ctx.ellipse(p.x, p.y, 12, 5.5, 0, 0, 7); ctx.stroke(); ctx.restore();
        ctx.globalAlpha = 0.6; px(ctx, p.x + Math.cos(t / 9) * 12, p.y + Math.sin(t / 9) * 5.5, ZC[0], 2); ctx.globalAlpha = 1;
      });
    });
  };
  // the squares a zone bites: the beam's (js/grimoire.js zoneSq), and every open square within 5 ft of the sphere
  function zoneSquares(z, B) {
    if (z.id === 'moonbeam') return M.zoneSq ? M.zoneSq(z) : [[z.x, z.y]];
    if (z.id === 'gustofwind') return M.gustSq ? M.gustSq(B, z) : []; // (the line from where the caster stands now: js/grimoire.js gustSq)
    var out = [];
    for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var s = G.map.at(z.x + dx, z.y + dy); if (s && s.open) out.push([z.x + dx, z.y + dy]); }
    return out;
  }
  function groundSq(c, g, x, y, t) {
    var s = sq(x, y), h = hsh(x, y), i, E;
    if (g.kind === 'vines') { // Entangle: green tendrils, swaying, a leaf here and there
      E = FX.EL.nature; D.iso.rhombus(c, x, y, D.iso.map.gz(x, y), 1); c.globalAlpha = 0.4; c.fillStyle = E.c[3]; c.fill(); c.globalAlpha = 1;
      for (i = 0; i < 6; i++) {
        var bx = s.x + (hsh(x + i, y) - 0.5) * 38, by = s.y + (hsh(x, y + i) - 0.5) * 16, hgt = 10 + hsh(x + i, y + i) * 12, sway = Math.sin(t / 18 + i + h * 6) * 3.5;
        for (var k = 0; k < hgt; k += 1) { var q = k / hgt; px(c, bx + Math.sin(q * 5 + i) * 2.5 + sway * q, by - k, q > 0.75 ? E.c[1] : q > 0.35 ? E.c[2] : E.c[3], q < 0.5 ? 2 : 1); }
        px(c, bx + sway + 3, by - hgt * 0.55, E.c[0], 3); px(c, bx + sway * 0.6 - 3, by - hgt * 0.3, E.c[1], 2); // (leaves)
      }
    } else if (g.kind === 'spikes') { // Spike Growth: tiny stalagmites, stone cones rising from the floor, a glint on a tip now and then
      for (i = 0; i < 7; i++) {
        var dy = ((i + hsh(x, y + i * 3)) / 7 - 0.5) * 18, half = (32 - Math.abs(dy) * 2) * 0.8; // (bands run back to front, so the near cones overlap the far ones)
        var sx = Math.round(s.x + (hsh(x + i * 3, y) * 2 - 1) * half), sy = Math.round(s.y + dy);
        var sh = 4 + Math.floor(hsh(x + i, y + i * 2) * 5), sw = sh > 7 ? 4 : sh > 5 ? 3 : 2; // (4 to 8 tall, 2 to 4 wide at the foot)
        c.globalAlpha = 0.55; for (var j = 0; j <= sw; j++) px(c, sx - Math.floor(sw / 2) + j, sy + 1, P('outline', 0), 1); c.globalAlpha = 1; // (a shadow at the foot)
        for (var k3 = 0; k3 < sh; k3++) {
          var w3 = k3 === sh - 1 ? 1 : Math.max(1, Math.round(sw * (1 - k3 / sh))), l3 = sx - Math.floor(w3 / 2), lv = k3 === sh - 1 ? 6 : k3 < sh * 0.34 ? 3 : k3 < sh * 0.7 ? 4 : 5;
          for (var m = 0; m < w3; m++) px(c, l3 + m, sy - k3, P('stone', w3 > 1 && m === 0 ? lv + 1 : w3 > 2 && m === w3 - 1 ? lv - 1 : lv), 1); // (lit on the left, the base a shade darker than the tip)
        }
        if ((t + i * 7 + h * 60) % 60 < 4) px(c, sx, sy - sh + 1, P('stone', 7), 1);
      }
    } else if (g.kind === 'grease' && g.sauce) { // the Cranberry Can's Sauce Spill (js/feast.js, 11-26): the art desk's glossy sauce tile on the square, a red sheen till it has come
      var stI = D.feast && D.feast.sauceImg ? D.feast.sauceImg() : null;
      if (stI) c.drawImage(stI, Math.round(s.x - 32), Math.round(s.y - 16));
      else { D.iso.rhombus(c, x, y, D.iso.map.gz(x, y), 2); c.globalAlpha = 0.55; c.fillStyle = P('red', 2); c.fill(); c.globalAlpha = 1; }
      var gs = ((t * 0.5 + h * 60) % 60) / 60; c.globalAlpha = 0.6 * Math.sin(Math.PI * gs); px(c, s.x - 14 + gs * 28, s.y - 3 + gs * 4, P('red', 4), 2); c.globalAlpha = 1;
    } else if (g.kind === 'grease') { // Grease: a dark sheen, a glint sliding over it
      D.iso.rhombus(c, x, y, D.iso.map.gz(x, y), 2); c.globalAlpha = 0.45; c.fillStyle = P('stone', 1); c.fill(); c.globalAlpha = 1;
      var gl = ((t * 0.5 + h * 60) % 60) / 60; c.globalAlpha = 0.6 * Math.sin(Math.PI * gl); px(c, s.x - 14 + gl * 28, s.y - 3 + gl * 4, P('bone', 1), 2); px(c, s.x - 12 + gl * 28, s.y - 2 + gl * 4, P('silver', 5)); c.globalAlpha = 1;
    } else if (g.kind === 'tentacles') { // Evard's -- black tentacles: black ground, and tentacles writhing up out of it
      E = FX.EL.shadow; D.iso.rhombus(c, x, y, D.iso.map.gz(x, y), 2); c.globalAlpha = 0.5; c.fillStyle = P('outline', 0); c.fill(); c.globalAlpha = 1;
      for (i = 0; i < 3; i++) {
        var tx = s.x + (hsh(x + i, y * 2) - 0.5) * 30, ty = s.y + (hsh(x * 2, y + i) - 0.5) * 12, th = 10 + hsh(x + i, y + i) * 10;
        for (var k2 = 0; k2 < th; k2++) { var q2 = k2 / th; px(c, tx + Math.sin(q2 * 4 + t / 9 + i * 2) * 4 * q2, ty - k2, q2 > 0.8 ? E.c[1] : P('outline', 0), q2 < 0.5 ? 3 : 2); }
      }
    } else if (g.kind === 'glyph') { // Glyph of Warding: a faint gold rune, turning
      E = FX.EL.holy; var pl = 0.45 + 0.25 * Math.sin(t / 10);
      c.save(); c.globalAlpha = pl; c.strokeStyle = E.c[1]; c.lineWidth = 1; c.beginPath(); c.ellipse(s.x, s.y, 14, 7, 0, 0, 7); c.stroke();
      for (i = 0; i < 6; i++) { var an = t / 50 + i * Math.PI / 3; px(c, s.x + Math.cos(an) * 10, s.y + Math.sin(an) * 5, E.c[0], 2); }
      c.restore();
    } else if (g.kind === 'quake') { // Earthquake: the floor split and heaving
      E = FX.EL.earth; c.globalAlpha = 0.8;
      var cx0 = s.x - 16 + h * 8, cy0 = s.y - 2; for (i = 0; i < 8; i++) { px(c, cx0 + i * 4, cy0 + Math.sin(i * 1.7 + h * 9) * 3, P('outline', 0), 2); }
      if ((t + Math.floor(h * 20)) % 24 < 6) { c.globalAlpha = 0.5; px(c, s.x + (h - 0.5) * 20, s.y - 4, E.c[1], 3); }
      c.globalAlpha = 1;
    } else if (g.kind === 'hail') { // Ice Storm: the hailstones lying where they fell, pale, a glint on one now and then (10-03)
      D.iso.rhombus(c, x, y, D.iso.map.gz(x, y), 2); c.globalAlpha = 0.25; c.fillStyle = P('silver', 6); c.fill(); c.globalAlpha = 1;
      for (i = 0; i < 9; i++) { var hx = Math.round(s.x + (hsh(x + i * 5, y) - 0.5) * 34), hy = Math.round(s.y + (hsh(x, y + i * 5) - 0.5) * 14); px(c, hx, hy + 1, P('outline', 0), 2); px(c, hx, hy, P('silver', i % 3 ? 5 : 6), 2); }
      if ((t + Math.floor(h * 40)) % 50 < 3) px(c, s.x + (h - 0.5) * 24, s.y - 1, P('bone', 1), 1);
    } else if (g.kind !== 'insects') { // anything else a spell leaves on the floor: a faint wash of its colour
      D.iso.rhombus(c, x, y, D.iso.map.gz(x, y), 2); c.globalAlpha = 0.2; c.fillStyle = P('violet', 3); c.fill(); c.globalAlpha = 1;
    }
  }

  // before the figure: its false images (Mirror Image, Mislead's double, the Doubling, the phantasms), blur's shiver, haste's
  // afterimages. A false image struck breaks like glass where it stood
  var IMG_OFF = [[-15, 2], [15, -2], [0, -7]];
  // the oil's pool under the feet (10-06, Griz: "maybe with dripping to the ground"): where the drips land, dark amber with a gloss on it, breathing a little
  function oilPool(ctx, B, u, p) {
    var osz = (u.size || 1) * (D.spr.scaleOf ? D.spr.scaleOf(u) : 1), orx = 15 * osz, ory2 = 6 * osz, opk = 0.94 + 0.06 * Math.sin(B.t / 20);
    ctx.save();
    ctx.globalAlpha = 0.62; ctx.fillStyle = P('leather', 0); ctx.beginPath(); ctx.ellipse(p.x, p.y + 1, orx * opk, ory2 * opk, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 0.5; ctx.fillStyle = P('gold', 2); ctx.beginPath(); ctx.ellipse(p.x - orx * 0.35, p.y - ory2 * 0.15, orx * 0.32, 1.5 * osz, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  var LKDRAW = new WeakMap(); // (a figure's frame as LK.behind saw it, kept off the unit itself so nothing that copies or saves units carries it)
  LK.behind = function (ctx, B, u, p, anim, t, o) {
    if (u.conds.oiled) LKDRAW.set(u, { anim: anim, t: t, o: o }); // (the frame the figure is about to be drawn with: the oil's gloss draws it again, clipped, after -- overMore)
    if (u.hp <= 0) { if (u.conds.oiled && !u.dead) oilPool(ctx, B, u, p); return; } // (down at 0: ui.js asks only for the oil -- 10-06)
    if (u.regen > 0 && u.burned && u.hp > 0 && !u.dead) hairNote(B, u, anim, t, o); // (a burned troll's crown, off the frame about to be drawn: smoulder, below)
    if (breathes(u, anim)) { EXH.set(u, B.t); var bf = (u.facing || 0) % 8; if (bf >= 3 && bf <= 5) exhale(ctx, B, u, p); } // (its breath on the air: facing away, behind its head -- BREATH ON THE AIR, below)
    // Longstrider and Expeditious Retreat (10-01b, Griz, of the green dashes off the heels: "looks like the guy is pooping lines of green?
    // Maybe green like the old bat sonar only in the tile he's in"): his own square glows green, a ring running out from his feet to its
    // edge and again -- the 09-30 sonar's tint and ping, kept to one square, under him
    if (u.conds.longstrider || u.conds.retreat) {
      var lsw = D.iso.TW / 2 * (u.size || 1), lsh = D.iso.TH / 2 * (u.size || 1), EN = FX.EL.nature, lph = ((B.t + (u.id || '').length * 9) % 40) / 40, lk = 0.25 + 0.75 * lph;
      var dia = function (k) { ctx.beginPath(); ctx.moveTo(p.x, p.y - lsh * k); ctx.lineTo(p.x + lsw * k, p.y); ctx.lineTo(p.x, p.y + lsh * k); ctx.lineTo(p.x - lsw * k, p.y); ctx.closePath(); };
      ctx.save();
      dia(1); ctx.globalAlpha = 0.3; ctx.fillStyle = EN.c[0]; ctx.fill(); // (the leaf green, not the moss: the moss is too dark to read on the stone)
      dia(lk); ctx.globalAlpha = 0.95 * (1 - lph); ctx.strokeStyle = '#c8e090'; ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
    }
    if (u.conds.oiled && !u.dead) oilPool(ctx, B, u, p);
    var n = Math.max(0, u.images || 0), was = u._imgs || 0;
    if (n < was) for (var k = n; k < was; k++) { var off = IMG_OFF[k % 3]; shatter(u, off); }
    u._imgs = n;
    var E = FX.EL.arcane;
    for (var i = 0; i < n; i++) {
      var of = IMG_OFF[i % 3], bob = Math.sin(B.t / 9 + i * 2) * 1.5, shim = 0.5 + 0.12 * Math.sin(B.t / 5 + i * 2.1);
      D.spr.draw(ctx, u.sheet, anim, u.facing || 0, t + i * 5, p.x + of[0] + bob, p.y + of[1], { alpha: shim + 0.12, tint: E.c[1], tintAlpha: 0.3 });
      if (((B.t >> 2) + i * 3) % 11 === 0) FX.star(ctx, p.x + of[0] + bob, p.y + of[1] - D.spr.unitTop(u) * 0.7, E, 3); // (a glint: glass)
    }
    if (u.conds.blur) { var jx = Math.sin(B.t / 3) * 2; D.spr.draw(ctx, u.sheet, anim, u.facing || 0, t, p.x + jx, p.y, { alpha: 0.3, tint: E.c[1], tintAlpha: 0.4 }); D.spr.draw(ctx, u.sheet, anim, u.facing || 0, t, p.x - jx, p.y, { alpha: 0.3, tint: E.c[2], tintAlpha: 0.4 }); }
    if (u.conds.hasted && anim !== 'idle') { var hf = FACE_BACK[(u.facing || 0) % 8]; for (var h2 = 1; h2 <= 2; h2++) D.spr.draw(ctx, u.sheet, anim, u.facing || 0, t - h2 * 3, p.x + hf[0] * h2 * 4, p.y + hf[1] * h2 * 2, { alpha: 0.35 - h2 * 0.1, tint: FX.EL.cold.c[2], tintAlpha: 0.6 }); }
    // Blink: a moment in every fifty or so the figure slips a step to either side, violet, and is back (while it is solid; when it is out of the world js/ui.js fades it)
    if (u.conds.blink) { var bk = (B.t + uph(u)) % 52; if (bk < 7) { var bo = 6 * Math.sin(Math.PI * bk / 7); [-1, 1].forEach(function (sd) { D.spr.draw(ctx, u.sheet, anim, u.facing || 0, t, p.x + sd * bo, p.y, { alpha: 0.4, tint: E.c[2], tintAlpha: 0.55 }); }); } }
  };
  var FACE_BACK = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
  function shatter(u, off) {
    var E = FX.EL.arcane, sh = []; for (var i = 0; i < 16; i++) { var a = Math.random() * 6.283, v = 0.8 + Math.random() * 1.6; sh.push({ vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, c: i % 3 }); }
    D.sfx('crit');
    FX.add({ kind: 'shatter', dur: 30, draw: function (ctx) {
      var b = FX.body(u), cx = b.x + off[0], cy = b.y + off[1] - b.top * 0.5, t = this.t;
      sh.forEach(function (s) { var x = cx + s.vx * t, y = cy + s.vy * t + 0.06 * t * t; ctx.globalAlpha = 1 - t / 30; px(ctx, x, y, E.c[s.c], 2); px(ctx, x + s.vx * 0.8, y + s.vy * 0.8, E.c[0]); });
      if (t < 8) { ctx.globalAlpha = 1 - t / 8; FX.star(ctx, cx, cy, E, 6 + t); }
      ctx.globalAlpha = 1;
    } });
  }

  // ------------------------------------------------------------------ the troll's marks (10-06, Griz: "surely we should re-blender his hair all up and in the shape of flames and...
  // yeah, smoulder and hoverlines, color tint for coated in oil cheap enough?" -- the seat's lean he took: no re-render, no new sheet). A troll burned since its last turn (u.burned:
  // battle.js hurt sets it on fire or acid, ai.js clears it at the troll's own turn start, so it will not knit at its next) smoulders for as long as the flag holds: flame licking up
  // off its hair, sparks rising, a thin wisp of smoke drifting off (smoulder, below). Where the head is read off the frame being drawn -- the troll's blue hair is the only blue on
  // its sheet -- because the sheet's `top` is the height of the figure facing the eye and the head stands 30 px over that facing north, and 40 px to one side facing east or west.
  // Per frame and cached, so after the first time round nothing is read or allocated; where a sheet cannot be read (a page served off a file) or has no hair on the frame, the head is
  // taken for the top of the figure over its foot. (Coated in oil: the tint is LK.tint's, the gloss is overMore's.)
  var HAIR = {}, HAIRAT = {}, hairCv = null;
  function crownOf(d, fw, fh, blue) { // the topmost row of hair (or, failing it, of the figure) and where the top six rows of it lie
    var ty = -1, y, x, i;
    for (y = 0; y < fh && ty < 0; y++) for (x = 0; x < fw; x++) { i = (y * fw + x) * 4; if (d[i + 3] > 40 && (!blue || (d[i + 2] > d[i] + 30 && d[i + 2] > d[i + 1]))) { ty = y; break; } }
    if (ty < 0) return null;
    var s = 0, k = 0, lo = fw, hi = 0;
    for (y = ty; y < ty + 6 && y < fh; y++) for (x = 0; x < fw; x++) { i = (y * fw + x) * 4; if (d[i + 3] > 40 && (!blue || (d[i + 2] > d[i] + 30 && d[i + 2] > d[i + 1]))) { s += x; k++; if (x < lo) lo = x; if (x > hi) hi = x; } }
    return k >= (blue ? 12 : 1) ? { ty: ty, cx: s / k, lo: lo, hi: hi } : null;
  }
  function hairOf(u, anim, t, o) { // the crown of the hair on the frame drawn, as pixels from the foot, in the sheet's own scale: { x: its middle, y: its top, w: half its width } or null (not cached: the sheet is still on its way)
    var name = u.sheet, sh = D.SHEETS && D.SHEETS[name]; if (!sh || !D.spr.has(name)) return null;
    var an = sh.anims[anim] ? anim : 'idle', a = sh.anims[an]; if (!a) return null;
    var fw = a.fw || sh.fw, fh = a.fh || sh.fh, ax = a.ax != null ? a.ax : sh.ax, ay = a.ay != null ? a.ay : sh.ay;
    var n = Math.floor(t * (a.fps || 8) / 60), fr = o && o.frame != null ? Math.max(0, Math.min(a.frames - 1, o.frame)) : o && o.once ? Math.min(a.frames - 1, n) : n % a.frames; // (as sprites.js frameOf)
    var face = (u.facing || 0) % 8, key = name + ':' + an + ':' + face + ':' + fr, h = HAIR[key];
    if (h !== undefined) return h;
    var img = D.images && D.images[sh.image]; if (!img || !img.naturalWidth) return null;
    if (!hairCv) hairCv = document.createElement('canvas');
    if (hairCv.width !== fw || hairCv.height !== fh) { hairCv.width = fw; hairCv.height = fh; }
    var cx = hairCv.getContext('2d', { willReadFrequently: true }), d, c;
    cx.clearRect(0, 0, fw, fh); cx.drawImage(img, fr * fw, (a.y != null ? a.y : a.row * sh.fh) + face * fh, fw, fh, 0, 0, fw, fh);
    try { d = cx.getImageData(0, 0, fw, fh).data; } catch (e) { return (HAIR[key] = null); }
    c = crownOf(d, fw, fh, true) || crownOf(d, fw, fh, false);
    return (HAIR[key] = c ? { x: (c.lo + c.hi) / 2 - ax, y: c.ty - ay, w: (c.hi - c.lo) / 2 } : null);
  }
  // (told by LK.behind, which is handed the frame, for LK.over, which is not: one record to a creature, written over, not made again)
  function hairNote(B, u, anim, t, o) {
    var k = u.id || u.name, e = HAIRAT[k] || (HAIRAT[k] = { ok: false, t: -1, x: 0, y: 0, w: 0 }), h = hairOf(u, anim, t, o);
    e.t = B.t; e.ok = !!h; if (h) { e.x = h.x; e.y = h.y; e.w = h.w; }
  }
  function smoulder(ctx, B, u, p, top) {
    var t = B.t, ph = uph(u), sk = D.spr.scaleOf ? D.spr.scaleOf(u) : 1, e = HAIRAT[u.id || u.name], EF = FX.EL.fire, i, k;
    var ok = e && e.ok && e.t === t, hx = ok ? p.x + e.x * sk : p.x, hy = ok ? p.y + e.y * sk : p.y - top;
    var hw = ok ? Math.max(5, Math.min(13, e.w * sk)) : 9; // (half the width of the crown, the flames spread over it)
    // the hair a-light: a faint glow about the head, five tongues of flame along the crown, each its own flicker (orange at the root, yellow at the tip, narrowing as it goes)
    glow(ctx, hx, hy - 2, EF.c[2], 11, 0.14 + 0.06 * Math.sin(t / 5 + ph));
    for (i = 0; i < 5; i++) {
      var fph = t / 3 + i * 1.9 + ph, fh2 = Math.max(5, Math.round(10 + 4.5 * Math.sin(fph) + 2 * Math.sin(fph * 2.3))), fx = hx + (i - 2) * hw / 2;
      for (k = 0; k < fh2; k++) {
        var fq = k / fh2, fsw = Math.sin(fph + k * 0.6) * 1.6 * fq;
        px(ctx, fx + fsw, hy + 4 - k, fq < 0.35 ? EF.c[2] : fq < 0.7 ? EF.c[1] : EF.c[0], fq < 0.5 ? 4 : fq < 0.85 ? 3 : 1);
      }
    }
    // sparks off the crown, six of them in turn, drifting up and thinning
    for (i = 0; i < 6; i++) {
      var sa = (t * 0.8 + i * 7 + ph) % 40, sx = hx + (i - 2.5) * hw / 3 + Math.sin(sa / 6 + i * 1.7) * 4;
      ctx.globalAlpha = 1 - sa / 40; px(ctx, sx, hy - 5 - sa * 0.9, sa < 10 ? EF.c[0] : sa < 24 ? EF.c[1] : EF.c[2], sa < 20 ? 2 : 1);
    }
    // the smoke: one thin grey wisp, a dozen motes of it climbing a slow curve off the back of the head, fading in and out
    for (i = 0; i < 12; i++) {
      var sm = ((i * 3 + t * 0.5 + ph) % 36) / 36;
      ctx.globalAlpha = 0.8 * Math.sin(Math.PI * sm); px(ctx, hx + 3 + Math.sin(sm * 7 + ph) * (1 + sm * 5), hy - 8 - sm * 34, sm < 0.5 ? P('silver', 5) : P('silver', 4), sm < 0.4 ? 2 : 1);
    }
    ctx.globalAlpha = 1;
  }
  // ------------------------------------------------------------------ BREATH ON THE AIR (11-15, the cutter-fresh-1115 seat, on the lanes desk's relay of Griz's ruling: of the
  // hell hound's drawn smoke, "i thought it would look silly like that animated and should be done with the engine like we're doing other things", "i recall it doing the winter
  // wolf breath like that and it animating like a static speech bubble"; then, to the desk's leans for the frost giant's fog and the winter wolf's frost, "1-3 leans"). ONE
  // emitter for every creature whose breath shows: data/foes.js `exhale` names its style here (the young frost giant 'frost'; the hell hound's 'smoke' and the winter wolf's
  // frost to come). The mouth is read off the art desk's own drawing at the cut -- where its drawn breath met the face, a facing each -- and kept on the sheet: the Idle row's
  // `mouth`, [x from the anchor, y from the ground line, and the drawn cloud's way out, dx, dy] (tools/frostgiant-sheet.py; the drawn breath itself stripped from the frames). A breath every `every` ticks while it stands
  // on its Idle: a stream of motes off the lips, a little out the way it faces, then up -- in screen space, so it climbs the same way in every facing and never flips with the
  // mirrored ones -- growing and fading as it goes. Facing away (NW N NE) it is drawn behind the figure, its head before it; else over it
  LK.EXHALE = {
    frost: { c: [['silver', 6], ['silver', 5]], a: 0.7, every: 150, life: 84, n: 9 }, // (white, faint: the frost giant's breath in the cold)
    smoke: { c: [['stone', 3], ['stone', 2]], a: 0.6, every: 110, life: 96, n: 10 }  // (grey: for the hell hound, when its pages come)
  };
  var EXH = new WeakMap(); // (the row and tick LK.behind saw it drawn on, for LK.over)
  var FACE_FWD = [[0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1], [1, 0], [1, 1]]; // (the way each facing looks, on the screen: 0 S, 1 SW .. 7 SE)
  LK.mouthOf = function (u) { var sh = D.SHEETS && D.SHEETS[u.sheet], a = sh && sh.anims && sh.anims.idle, m = a && a.mouth; return m ? m[(u.facing || 0) % 8] || null : null; };
  LK.exhaleOf = function (u) { var f = u && u.kind && D.FOES && D.FOES[u.kind]; return f && f.exhale && LK.EXHALE[f.exhale] || null; };
  function exhale(ctx, B, u, p) {
    var X = LK.exhaleOf(u), m = LK.mouthOf(u); if (!X || !m) return 0;
    var sk = D.spr.scaleOf ? D.spr.scaleOf(u) : 1, face = (u.facing || 0) % 8, fw = m.length >= 4 ? [m[2], m[3] * 2] : FACE_FWD[face], ph = uph(u), c = (B.t + ph * 7) % X.every, drawn = 0; // (out the way the art desk drew it drifting, where the sheet keeps it; else the way it faces)
    if (c >= X.life) return 0;
    var mx = p.x + m[0] * sk, my = p.y + m[1] * sk, i, q, x, y;
    ctx.save();
    for (i = 0; i < X.n; i++) {
      q = (c - i * 4) / (X.life - (X.n - 1) * 4); if (q < 0 || q > 1) continue; // (each mote leaves the lips four ticks after the one before)
      var out = 3 + 20 * Math.sqrt(q), up = 12 * q * q + 2 * q, sway = Math.sin(q * 6 + i * 1.3 + ph) * (1 + 3 * q); // (out in front of the face as the drawn cloud was, about 20 px, then up)
      x = mx + fw[0] * out + sway; y = my + fw[1] * out * 0.5 - up;
      ctx.globalAlpha = X.a * Math.sin(Math.PI * Math.min(1, q * 1.4)) * (1 - 0.5 * q);
      var col = P(X.c[q < 0.45 ? 0 : 1][0], X.c[q < 0.45 ? 0 : 1][1]), sz = q < 0.25 ? 2 : q < 0.6 ? 3 : 4, ga = ctx.globalAlpha;
      px(ctx, x, y, col, sz); ctx.globalAlpha = ga * 0.6; px(ctx, x + (i % 2 ? 2 : -2), y + 1, col, sz - 1); px(ctx, x, y - sz + 1, col, sz - 1); // (a little cloud: a core and two softer lobes)
      drawn++;
    }
    ctx.restore();
    return drawn;
  }
  LK.exhale = exhale; // (dev/bench16.js mode=frostgiant1115 draws it on a canvas of its own)
  function breathes(u, anim) { return anim === 'idle' && u.hp > 0 && !u.dead && !u.conds.prone && !u.conds.unconscious && !u.proneLook && LK.exhaleOf(u); }
  // how high over its foot, in screen pixels, the flames of a smouldering troll reach, or 0 for any other: what stands over a head (the HP bar, js/ui.js; the badges and the wheel, LK.over) is
  // lifted to clear of it. The crown is the one smoulder reads (HAIRAT, told by LK.behind this frame): facing north the head stands 30 px over the sheet's `top` and the bar, kept
  // at `top` + 5, lay across the head and its fire (10-07, the troll runner's find: "as before the flames"); where the crown is not known the flames start at `top`, so
  // the reach is that. The longest tongue is 12 px over the crown (smoulder: 4 down, 16 up); the bar's foot (border and all) lies 2 rows over the height this gives,
  // so 12 here leaves two clear rows between the bar and the tip
  LK.flameTop = function (u, B) {
    if (!(u && u.regen > 0 && u.burned && u.hp > 0 && !u.dead)) return 0;
    var e = HAIRAT[u.id || u.name], sk = D.spr.scaleOf ? D.spr.scaleOf(u) : 1;
    return Math.round(e && e.ok && e.t === B.t ? -e.y * sk : D.spr.unitTop(u)) + 12;
  };

  // a tint for the whole figure from what is on it (the conditions ui.js tints for itself come after and win)
  function OIL_TINT(B) { return [P('leather', 1), 0.42 + 0.04 * Math.sin(B.t / 14)]; } // (oil, not shadow: brown, 10-06)
  LK.tint = function (u, B) {
    var c = u.conds;
    if (u.hp <= 0) return c.oiled && !u.dead ? OIL_TINT(B) : null; // (down at 0: ui.js asks only for the oil -- 10-06)
    if ((c.stoneskin || c.stoning) && !c.petrified) return [P('stone', 5), 0.35]; // (a statue is drawn grey, its own shading: js/ui.js o.stone, 10-08)
    if (c.barkskin) return [P('leather', 3), 0.3];
    // (a barbarian's Rage is a condition; a foe that rages when hurt -- rageOnHit, js/battle.js -- is a flag on the creature itself)
    if (c.raging || u.raging) return [P('red', 3), 0.12 + 0.08 * Math.sin(B.t / 6)];
    if (c.enlarged) return null;
    if (c.oiled) return OIL_TINT(B); // (covered in oil, js/oil.js: the next fire on it burns 5 more -- a dark brown coat over the figure (10-06: brown, not the outline's black -- oil, not shadow), the gloss and the drips are overMore's, the pool LK.behind's; before the fire's below, which the oil would feed)
    if (c.ablaze || c.heated) return [P('fire', 1), 0.18 + 0.1 * Math.sin(B.t / 4)];
    if (c.frosted) return [FX.EL.cold.c[1], 0.3];
    return null;
  };

  // after the figure: the marks of what is on it, small, over the head or about the body
  // the dominated's spiral (Beholda's, 10-07; the spell's since 10-15): twenty-two motes turning out from the middle over the head, every third white, each ringed dark.
  // (x, y): the top of the head, as js/mpmon.js measures it
  LK.domSpiral = function (ctx, x, y, t) {
    ctx.save();
    for (var k = 0; k < 22; k++) {
      var a = -t / 6 + k * 0.62, rr2 = 0.6 + k * 0.32, sx = Math.round(x + Math.cos(a) * rr2 * 1.3), sy = Math.round(y - 4 + Math.sin(a) * rr2 * 0.8), big = k > 12 ? 2 : 1;
      ctx.fillStyle = '#1a0526'; ctx.fillRect(sx - 1, sy - 1, big + 2, big + 2);
      ctx.fillStyle = k % 3 ? '#c77dff' : '#ffffff'; ctx.fillRect(sx, sy, big, big);
    }
    ctx.restore();
  };
  // A WEB over a figure or a portrait (11-24, his "light gray web-looking restrained"): seven strands from a knot a little off its middle out past the edge of (rx, ry), three
  // rings across them, the outer one sagging a little as the strands sway; pale grey, one pixel. (cx, cy) the middle, a the alpha (0.75)
  LK.web = function (ctx, cx, cy, rx, ry, t, a) {
    var n = 7, sp = [], X = function (v) { return Math.round(v) + 0.5; }, kx = cx + rx * 0.12, ky = cy - ry * 0.1;
    for (var i = 0; i < n; i++) { var an = 0.35 + i * Math.PI * 2 / n + 0.2 * Math.sin(i * 2.3); sp.push([Math.cos(an), Math.sin(an)]); }
    ctx.save(); ctx.globalAlpha = a == null ? 0.75 : a; ctx.strokeStyle = P('bone', 1); ctx.lineWidth = 1; ctx.beginPath();
    sp.forEach(function (s) { ctx.moveTo(X(kx), X(ky)); ctx.lineTo(X(kx + s[0] * rx * 1.08), X(ky + s[1] * ry * 1.08)); });
    [0.32, 0.62, 0.92].forEach(function (k, j) {
      sp.concat([sp[0]]).forEach(function (s, i) { var sag = j === 2 ? 0.8 * Math.sin((t || 0) / 24 + i) : 0, x = X(kx + s[0] * rx * k), y = X(ky + s[1] * ry * k + sag); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
    });
    ctx.stroke(); ctx.restore();
  };
  LK.over = function (ctx, B, u, p) {
    var c = u.conds, t = B.t, top = D.spr.unitTop(u), hx = p.x, hy = p.y - Math.max(top, LK.flameTop(u, B)) - 11, E; // (the marks over the head clear of a smouldering troll's flames: LK.flameTop, 10-07)
    if (u.hp <= 0) { if (c.oiled && !u.dead) oilMarks(ctx, B, u, p, top); return; } // (down at 0: ui.js asks only for the oil -- 10-06, a troll oiled where it lies)
    // blessed: gold motes wheeling over the head; baned, cursed: dark ones
    if (c.blessed || c.guided || c.inspired || c.helped) orbit(ctx, hx, hy, FX.EL.holy, 2, t, 7);
    if (c.baned || c.cursed || c.intoxicated || c.contagion) orbit(ctx, hx, hy, FX.EL.shadow, 2, t + 40, 7);
    // Beacon of Hope, 09-29 (Griz: "a status effect animation for 'maximized healing with wis bonus' or what-have-you until the spell
    // gets dropped"). A small sun over the head of each one who has hope on them: a gold disc with a bright spot, eight short rays that
    // turn slowly, and about once a second the whole sun flares, the disc swelling and the rays lengthening. It is drawn from the
    // condition itself, so it goes when the caster's concentration lifts it. It rides a few pixels above blessed's wheeling motes
    // when the same creature has both, and sits about where the other head marks do when it does not.
    if (c.beacon) {
      E = FX.EL.holy;
      var bsy = c.blessed || c.guided || c.inspired || c.helped ? hy - 10 : hy - 5, bph = t % 64, bfl = bph < 12 ? Math.sin(Math.PI * bph / 12) : 0, bsa = t / 60;
      glow(ctx, hx, bsy, E.c[2], 5 + bfl * 4, 0.25 + bfl * 0.3);
      for (var bri = 0; bri < 8; bri++) {
        var bsn = bsa + bri * Math.PI / 4, bsl = (bri % 2 ? 4 : 5) + (bfl > 0.5 ? 1 : 0);
        for (var brr = 3; brr <= bsl; brr++) px(ctx, hx + Math.cos(bsn) * brr, bsy + Math.sin(bsn) * brr, brr < 5 ? E.c[1] : E.c[2], 1);
      }
      px(ctx, hx, bsy, E.c[1], bfl > 0.5 ? 4 : 3);
      px(ctx, hx - 1, bsy - 1, E.c[0], bfl > 0.5 ? 2 : 1);
      if (bfl > 0.15) FX.star(ctx, hx, bsy, E, 3 + Math.round(bfl * 4));
    }
    // marked (Hunter's Mark, the Hex): a red sigil over the head
    if (c.marked || c.branded) { E = FX.EL.fire; var mk = (t >> 3) & 1; px(ctx, hx, hy - 4, P('red', 4), 2); px(ctx, hx - 3, hy - 4, P('red', 3)); px(ctx, hx + 3, hy - 4, P('red', 3)); px(ctx, hx, hy - 7, P('red', 3)); px(ctx, hx, hy - 1, P('red', 3)); if (mk) glow(ctx, hx, hy - 4, P('red', 2), 5, 0.3); }
    // hasted: blue ticks at the heels; slowed: a heavy drip
    if (c.hasted) { E = FX.EL.cold; for (var i = 0; i < 3; i++) { var ph = (t * 1.5 + i * 7) % 20; ctx.globalAlpha = 1 - ph / 20; px(ctx, p.x - 8 + i * 8, p.y - 4 - ph * 0.5, E.c[1], 2); } ctx.globalAlpha = 1; }
    if (c.slowed || c.lethargic) { E = FX.EL.thunder; var dp = (t * 0.3) % 24; ctx.globalAlpha = 1 - dp / 24; px(ctx, p.x + 6, p.y - top * 0.6 + dp, E.c[2], 2); ctx.globalAlpha = 1; }
    // frightened: sweat and a shiver
    if (c.frightened || c.feared || c.turned || c.fearScale) { E = FX.EL.shadow; for (var f = 0; f < 2; f++) { var fp = (t * 0.8 + f * 10) % 20; ctx.globalAlpha = 1 - fp / 20; px(ctx, hx - 7 + f * 14, hy + 6 + fp * 0.6, FX.EL.cold.c[1], 2); } ctx.globalAlpha = 1; }
    // DOMINATED (10-15, Griz: "dominate I'd like something like beholda has that shows the target dominated"): Dominate Person, Beast or Monster's creature wears Beholda's
    // own mark -- the turning spiral over the head, violet and white (her Baleful Gaze's, js/mpmon.js) -- for as long as the spell holds it (u.dominated: js/grimoire.js), in
    // place of the charm's pink
    var domS = u.dominated && c.charmed && c.charmed.dominated;
    if (domS) LK.domSpiral(ctx, hx, p.y - top - 6, t);
    // charmed, hypnotized, confused, laughing, commanded: pink turning over the head
    if ((c.charmed && !domS) || c.hypnotized || c.confused || c.laughing || c.commanded) { E = FX.EL.charm; for (var s2 = 0; s2 < 6; s2++) { var an = t / 8 + s2 * 0.9, r = 2 + s2 * 1.1; px(ctx, hx + Math.cos(an) * r, hy + Math.sin(an) * r * 0.5, s2 % 2 ? E.c[1] : E.c[2], 2); } }
    // stunned: stars round the head
    if (c.stunned) { E = FX.EL.lightning; for (var st = 0; st < 3; st++) { var sa = t / 10 + st * 2.1; px(ctx, hx + Math.cos(sa) * 9, hy + 3 + Math.sin(sa) * 3, E.c[1], 2); px(ctx, hx + Math.cos(sa) * 9, hy + 3 + Math.sin(sa) * 3 - 2, E.c[0]); } }
    // poisoned, sickened: green bubbles; acid on it: drips
    if (c.poisoned || c.sickened) bubbles(ctx, p.x, p.y - top * 0.5, FX.EL.poison, t);
    if (c.acid) { E = FX.EL.acid; for (var a2 = 0; a2 < 2; a2++) { var ap = (t * 0.7 + a2 * 13) % 26; ctx.globalAlpha = 1 - ap / 26; px(ctx, p.x - 4 + a2 * 8, p.y - top * 0.6 + ap, E.c[1], 2); } ctx.globalAlpha = 1; }
    // Shield of Faith: a thin gold shimmer about the body
    if (c.shieldOfFaith || c.shield) { E = FX.EL.holy; ctx.save(); ctx.globalAlpha = 0.45 + 0.2 * Math.sin(t / 6); ctx.strokeStyle = c.shield ? FX.EL.arcane.c[1] : E.c[1]; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.lineDashOffset = t / 2; ctx.beginPath(); ctx.ellipse(p.x, p.y - top / 2, 14, top / 2 + 5, 0, 0, 7); ctx.stroke(); ctx.restore(); }
    // a blade made bright (Divine Favor, Magic Weapon, the Flame Blade, Shillelagh, the smite waiting): a glint at the hands
    if (c.divineFavor || c.magicWeapon || c.flameBlade || c.shillelagh || c.branding || c.sacred) { E = c.flameBlade ? FX.EL.fire : FX.EL.holy; var hg = FX.hands(u); if ((t >> 2) % 4 === 0) FX.star(ctx, hg.x, hg.y, E, 4); else px(ctx, hg.x, hg.y, E.c[1], 2); }
    // held by the vines (Entangle) or the tentacles: they wind up its legs
    var rs = c.restrained;
    if (rs && (B.grounds || []).some(function (g) { return (g.kind === 'vines' || g.kind === 'tentacles') && g.sq.some(function (q) { return q[0] === u.x && q[1] === u.y; }); })) {
      var tent = (B.grounds || []).some(function (g) { return g.kind === 'tentacles' && g.sq.some(function (q) { return q[0] === u.x && q[1] === u.y; }); }), VE = tent ? FX.EL.shadow : FX.EL.nature;
      for (var vi = 0; vi < 3; vi++) for (var vk = 0; vk < 22; vk++) { var vq = vk / 22, vx = p.x + Math.sin(vq * 9 + vi * 2.1 + t / 20) * (7 - vq * 2), vy = p.y - vk * 1.1; px(ctx, vx, vy, tent ? (vq > 0.8 ? VE.c[1] : P('outline', 0)) : vq > 0.7 ? VE.c[1] : VE.c[2], 2); }
    }
    // WEBBED (11-24, the seat eyes-1124, his "light gray web-looking restrained"): a web over the figure (LK.web), pale grey -- not one held in a grip (the clamps, overMore) nor
    // wound in vines or tentacles (above); the grid's bone tint under it (js/ui.js), and the menu's portrait wears the same web (js/menu.js)
    else if (D.ui && D.ui.webbed && D.ui.webbed(u)) LK.web(ctx, p.x, p.y - top * 0.5, 11 * (u.size || 1), Math.max(10, top * 0.52), t, 0.8);
    // Faerie Fire: violet motes crawling the outline (the tint is ui.js's)
    if (c.faerie) { E = FX.EL.charm; for (var fm = 0; fm < 8; fm++) { var fa = t / 14 + fm * 0.785; px(ctx, p.x + Math.cos(fa) * 10, p.y - top / 2 + Math.sin(fa) * (top / 2), (fm + (t >> 2)) % 2 ? P('violet', 5) : P('violet', 4), 2); } }
    // Heroism: a gold glint now and then; Fire Shield: flames about it
    if (c.heroism && (t % 40) < 6) FX.star(ctx, hx, hy + 2, FX.EL.holy, 4);
    if (c.fireShield) { E = FX.EL.fire; for (var fs = 0; fs < 6; fs++) { var fa2 = t / 12 + fs * 1.05, fy = (t * 0.8 + fs * 5) % 10; px(ctx, p.x + Math.cos(fa2) * 12, p.y - top / 2 + Math.sin(fa2) * 6 - fy, fy < 4 ? E.c[0] : E.c[1], 2); } }
    if (u.regen > 0 && u.burned && u.hp > 0 && !u.dead) smoulder(ctx, B, u, p, top); // (a troll burned since its last turn: it will not knit at its next -- above)
    if (EXH.get(u) === t) { var of_ = (u.facing || 0) % 8; if (of_ < 3 || of_ > 5) exhale(ctx, B, u, p); } // (its breath on the air, facing the eye: over it -- LK.behind saw it on its Idle this tick)
    overMore(ctx, B, u, p, top, hx, hy);
  };

  // ------------------------------------------------------------------ the rest of what lasts (09-29; Griz: "Approve your recommend on the status
  // effect visuals for players" -- every lasting condition a player would act on gets a mark: a buff worth keeping up, a debuff worth curing
  // or exploiting; the instantaneous and the self-evident -- prone, dead, the fade of invisible or hidden, a size grown -- do not).
  // The head has one crowded spot already (the wheel, the sun, the sigil), so what is left goes elsewhere and each in a place of its own:
  // small badges in a row above the head (a dark plaque, its edge violet for a curse or a loss and gold for a gift, an icon on it), the
  // body (brackets, clamps, a sheen, guards), the hands, the heels. The long buffs (Mage Armor, Aid, Longstrider) move only now and
  // then, so a creature carrying four things is not a smear. Floor rings, threads and zones are LK.ground's.
  function uph(u) { var s = String(u.id || u.name || 'x'), h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997; return h; } // (a phase of its own, from its name)
  // a pixel with a dark drop shadow under it, so a mark of a pixel or two shows against a pale sprite as against a dark floor
  function dpx(ctx, x, y, c, s) { var a = ctx.globalAlpha; ctx.globalAlpha = a * 0.6; px(ctx, x + 1, y + 1, P('outline', 0), s); ctx.globalAlpha = a; px(ctx, x, y, c, s); }
  function plus(ctx, x, y, E) { for (var d = 1; d <= 2; d++) { dpx(ctx, x - d, y, E.c[1]); dpx(ctx, x + d, y, E.c[1]); dpx(ctx, x, y - d, E.c[1]); dpx(ctx, x, y + d, E.c[1]); } dpx(ctx, x, y, E.c[0], 2); }
  function chev(ctx, x, y, E) { dpx(ctx, x, y, E.c[0], 2); for (var d = 1; d <= 3; d++) { dpx(ctx, x - d, y + d, d < 3 ? E.c[1] : E.c[2]); dpx(ctx, x + d, y + d, d < 3 ? E.c[1] : E.c[2]); } }
  // an icon: rows of letters, one pixel each, the colour of each letter from `col` (a letter with none is left clear); x, y its middle
  function icon(ctx, x, y, rows, col) {
    var w = rows[0].length, ox = Math.round(x) - Math.floor(w / 2), oy = Math.round(y) - 2;
    for (var r = 0; r < rows.length; r++) for (var q = 0; q < w; q++) { var ch = rows[r].charAt(q); if (ch !== '.' && col[ch]) { ctx.fillStyle = col[ch]; ctx.fillRect(ox + q, oy + r, 1, 1); } }
  }
  // the plaque behind an icon: 9 by 7, dark, an edge of the given colour (the icon is 5 tall, at most 7 wide)
  function badge(ctx, x, y, edge) {
    x = Math.round(x); y = Math.round(y);
    ctx.globalAlpha = 0.7; ctx.fillStyle = P('outline', 0); ctx.fillRect(x - 4, y - 3, 9, 7);
    ctx.globalAlpha = 0.65; ctx.fillStyle = edge; ctx.fillRect(x - 4, y - 3, 9, 1); ctx.fillRect(x - 4, y + 3, 9, 1); ctx.fillRect(x - 4, y - 3, 1, 7); ctx.fillRect(x + 4, y - 3, 1, 7);
    ctx.globalAlpha = 1;
  }
  var ICON_SHUT = ['.......', '#.....#', '.#####.', '.#.#.#.', '.......'], ICON_EYE = ['..###..', '.#ooo#.', '#ooXoo#', '.#ooo#.', '..###..'];
  var ICON_NOHEAL = ['x.#..', '.x#..', '##x##', '..#x.', '..#.x'], ICON_CROWN = ['H..H..H', 'MM.M.MM', 'MMMMMMM', 'DDDDDDD', '.......'];
  var ICON_SHIELD = ['hhhhh', '#ooo#', '#ooo#', '.#o#.', '..#..'], ICON_THOUGHT = ['.###...', '#...#..', '.###...', '....o..', '.....o.'];
  var ICON_BANG = ['..#..', '..#..', '..#..', '.....', '..#..'], ICON_CLOUD = ['..AAA..', '.ABBBB.', 'BBBBBBC', '...Z...', '..Z....'];
  var ICON_HELD = ['..#..', '.#o#.', '#oXo#', '.#o#.', '..#..'], ICON_DOME = ['..###..', '.#...#.', '#..o..#', '#.....#', '#######'];
  var ICON_COIN = ['.###.', '#hoo#', '#oXo#', '#ooo#', '.###.']; // (a debt owed: the Oath of the Ledger's, 2027-01-01)
  var RING8 = [[0, -2], [1, -1], [2, 0], [1, 1], [0, 2], [-1, 1], [-2, 0], [-1, -1]];
  // the colours of the spell a creature holds (its school's, or the element of its damage: LK.of), asked once per spell
  var CONC_EL = {};
  function concEl(id) { if (!CONC_EL[id]) { var el = 'arcane'; try { el = LK.of(id).el; } catch (e) { el = 'arcane'; } CONC_EL[id] = FX.EL[el] || FX.EL.arcane; } return CONC_EL[id]; }
  function overMore(ctx, B, u, p, top, hx, hy) {
    // bw: half the width of the sprite, a foot-soldier's 13 and more for a big creature, so the body marks stand clear of it
    var c = u.conds, t = B.t, ph = uph(u), E, i, k, bodyY = p.y - top * 0.5, hb = FACE_BACK[(u.facing || 0) % 8], bw = (13 + 9 * ((u.size || 1) - 1)) * (D.spr.scaleOf ? D.spr.scaleOf(u) : 1);

    // badges over the head, in a row centred on it and clear of the wheel, the sun and the sigil: blinded (a closed eye), unable to heal
    // (Chill Touch: a plus struck through), the mind gone (Feeblemind: an empty thought), unable to act with no other sign of it (a slow
    // ellipsis), caught off guard (the first round: a bang); then the gifts: heroism (a crown), foresight (an open eye, blinking now
    // and then), a ward against one kind of harm (Protection from Energy: a shield in its colour), Freedom of Movement (a ring with a
    // gap that turns), Mind Blank (a sealed ring), a storm called (Call Lightning: a cloud that flashes)
    var by = c.beacon ? (c.blessed || c.guided || c.inspired || c.helped ? hy - 10 : hy - 5) - 9 : c.marked || c.branded ? hy - 12 : c.blessed || c.guided || c.inspired || c.helped || c.baned || c.cursed || c.intoxicated || c.contagion ? hy - 8 : hy - 4;
    var L = [], VI = P('violet', 3), GO = P('gold', 3);
    if (c.blinded) L.push(function (x) { badge(ctx, x, by, VI); icon(ctx, x, by, ICON_SHUT, { '#': P('silver', 5) }); });
    if (c.noHeal) L.push(function (x) { badge(ctx, x, by, P('glow', 0)); icon(ctx, x, by, ICON_NOHEAL, { '#': P('glow', 2), x: P('red', 3) }); });
    if (c.feeble) L.push(function (x) { badge(ctx, x, by, VI); icon(ctx, x, by, ICON_THOUGHT, { '#': P('stone', 5), o: (t >> 4) & 1 ? P('stone', 4) : P('stone', 3) }); });
    if (c.incapacitated && !(c.paralyzed || c.stunned || c.asleep || c.laughing || c.hypnotized)) L.push(function (x) { badge(ctx, x, by, VI); for (var d = 0; d < 3; d++) px(ctx, x - 2 + d * 2, by + 1, Math.floor(t / 9) % 3 === d ? P('bone', 1) : P('stone', 4)); });
    if (c.surprised) L.push(function (x) { badge(ctx, x, by, P('fire', 1)); icon(ctx, x, by, ICON_BANG, { '#': (t >> 3) & 1 ? P('bone', 2) : P('gold', 4) }); });
    if (c.heroism) L.push(function (x) { var HE = FX.EL.holy; badge(ctx, x, by, GO); icon(ctx, x, by, ICON_CROWN, { H: HE.c[0], M: HE.c[1], D: HE.c[2] }); });
    if (c.owed) L.push(function (x) { badge(ctx, x, by, P('red', 3)); icon(ctx, x, by, ICON_COIN, { '#': P('gold', 3), o: P('gold', 4), h: P('bone', 2), X: (t + ph) % 40 < 20 ? P('red', 3) : P('gold', 2) }); }); // (it owes a paladin of the Ledger)
    if (c.foresight) L.push(function (x) { badge(ctx, x, by, GO); var shut = (t + ph) % 100 < 5; icon(ctx, x, by, shut ? ICON_SHUT : ICON_EYE, { '#': shut ? P('bone', 1) : P('gold', 3), o: P('bone', 2), X: P('glow', 1) }); });
    if (c.energyWard) L.push(function (x) { var EW = FX.EL[c.energyWard.type] || FX.EL.arcane; badge(ctx, x, by, EW.c[2]); icon(ctx, x, by, ICON_SHIELD, { h: EW.c[0], '#': EW.c[1], o: EW.c[2] }); });
    if (c.freeMove) L.push(function (x) { badge(ctx, x, by, GO); var gap = Math.floor(t / 7) % 8; RING8.forEach(function (q, j) { if (j !== gap && j !== (gap + 1) % 8) px(ctx, x + q[0], by + q[1], P('glow', 2)); }); px(ctx, x + RING8[gap][0], by + RING8[gap][1], P('bone', 2)); });
    if (c.mindBlank) L.push(function (x) { badge(ctx, x, by, P('violet', 4)); RING8.forEach(function (q) { px(ctx, x + q[0], by + q[1], P('violet', 5)); }); px(ctx, x, by, (t >> 4) & 1 ? P('bone', 2) : P('violet', 4)); });
    if (c.storm) L.push(function (x) { var TE = FX.EL.thunder, fl = (t + ph) % 34 < 5; badge(ctx, x, by, P('blue', 3)); icon(ctx, x, by, ICON_CLOUD, { A: TE.c[1], B: TE.c[2], C: TE.c[3], Z: fl ? FX.EL.lightning.c[1] : null }); });
    // spells a Globe of Invulnerability holds off it (10-01c): a little dome, a dim spark under it that wakes now and then -- what it is, on the condition line
    if (M.shelved && M.shelved(u)) L.push(function (x) { badge(ctx, x, by, P('glow', 1)); icon(ctx, x, by, ICON_DOME, { '#': P('glow', 2), o: (t + ph) % 60 < 8 ? P('violet', 4) : P('stone', 4) }); });
    // a spell held (either side; Griz's rule: a held spell on a foe is one to act on -- strike the caster and it may break): the last badge in
    // the row, a diamond in the spell's own colours with a bright heart that beats, so a caster who is holding something can be picked out
    if (u.conc) L.push(function (x) { var CE = concEl(u.conc.id); badge(ctx, x, by, CE.c[1]); icon(ctx, x, by, ICON_HELD, { '#': CE.c[0], o: CE.c[1], X: (t + ph) % 44 < 22 ? P('bone', 2) : CE.c[0] }); });
    L.forEach(function (f, n) { f(Math.round(hx + (n - (L.length - 1) / 2) * 10)); });

    // held (Hold Person, Hold Monster, the spider's venom): four violet corner brackets round the body, a bright spark going round them
    // (the figure itself is frozen and tinted by js/ui.js)
    if (c.paralyzed) {
      var bx0 = p.x - bw - 3, bx1 = p.x + bw + 3, by0 = p.y - top - 1, by1 = p.y + 2, lk = 0.65 + 0.3 * Math.sin(t / 7), sp = Math.floor(t / 7) % 4;
      [[bx0, by0, 1, 1], [bx1, by0, -1, 1], [bx1, by1, -1, -1], [bx0, by1, 1, -1]].forEach(function (q, j) {
        ctx.globalAlpha = lk;
        for (var a = 0; a < 5; a++) { dpx(ctx, q[0] + q[2] * a * 2, q[1], P('violet', 5), 2); if (a) dpx(ctx, q[0], q[1] + q[3] * a * 2, P('violet', 5), 2); }
        ctx.globalAlpha = 1;
        if (j === sp) dpx(ctx, q[0] + q[2] * 3, q[1] + q[3] * 3, P('bone', 2), 3);
      });
    }
    // grappled (the roper's tendril, a giant's grip): a pair of bone clamps at the waist, squeezing (and, under the feet, the thread to the one who holds: LK.ground)
    if (c.restrained && c.restrained.grapple) {
      var gy = p.y - top * 0.42, gq = Math.round(Math.sin(t / 9));
      for (k = -1; k <= 1; k += 2) { for (i = -2; i <= 2; i++) dpx(ctx, p.x + k * (bw + 1 - gq), gy + i * 2, P('bone', 1), 2); dpx(ctx, p.x + k * (bw - 2 - gq), gy - 4, P('bone', 1), 2); dpx(ctx, p.x + k * (bw - 2 - gq), gy + 4, P('bone', 1), 2); }
    }
    // Ray of Enfeeblement: the strength running out of the arm, dull drops falling past it (at the edge of the sprite, where they can be seen)
    if (c.enfeebled) { for (i = 0; i < 3; i++) { var eph = (t * 0.55 + i * 10) % 30; ctx.globalAlpha = 1 - eph / 30; dpx(ctx, p.x + bw - 3 + (i % 2) * 4, bodyY + 2 + eph * 0.9, i % 2 ? P('violet', 5) : P('stone', 6), 2); } ctx.globalAlpha = 1; }
    // Reckless Attack (till its next turn: every blow at it has the advantage): red slashes flung out to either side, the pair flipping like arms in a swing
    if (c.reckless) { var rf = (t >> 3) & 1, rly = p.y - top * 0.46; for (k = -1; k <= 1; k += 2) for (i = 0; i < 4; i++) dpx(ctx, p.x + k * (bw + 1 + i * 2), rly + (rf ? -i * 2 : i * 2), i > 1 ? P('red', 4) : P('red', 3), 2); }
    // Dodge (till its next turn: blows at it are at a disadvantage): a pale guard, a thin arc to either side of the chest
    if (c.dodge) { E = FX.EL.cold; ctx.globalAlpha = 0.75 + 0.2 * Math.sin(t / 10); for (k = 0; k < 6; k++) { var da = Math.sin(Math.PI * k / 5) * 3, dy = p.y - top * 0.66 + k * top * 0.09; dpx(ctx, p.x - bw - 3 - da, dy, E.c[1], 2); dpx(ctx, p.x + bw + 3 + da, dy, E.c[1], 2); } ctx.globalAlpha = 1; }
    // Irresistible Dance: the feet will not keep still, they hop in turn, and a note or two drifts up (the violet motes are Faerie Fire's, which it carries as well)
    if (c.dancing) {
      E = FX.EL.charm; var dh = (t >> 3) & 1, dn = (t * 0.6 + ph) % 36;
      dpx(ctx, p.x - 5, p.y - (dh ? 3 : 0), E.c[1], 3); dpx(ctx, p.x + 5, p.y - (dh ? 0 : 3), E.c[2], 3);
      ctx.globalAlpha = 1 - dn / 36; var nx = p.x + bw + 2 + Math.sin(dn / 5) * 2, ny = p.y - top * 0.35 - dn * 0.8; dpx(ctx, nx, ny, E.c[0], 2); dpx(ctx, nx + 1, ny - 2, E.c[0]); dpx(ctx, nx + 1, ny - 3, E.c[0]); dpx(ctx, nx + 1, ny - 4, E.c[0]); ctx.globalAlpha = 1;
    }
    // Mage Armor (Griz, 09-30/10-01: the chest's two bright bars read as "two glowing sticks" -- "a head-to-toe sheen quite a bit fainter"
    // -- then "let's not go all the way to his feet, and shape it like the top of an egg was placed snugly over him, given the shorter
    // vertical a slightly slower slide"): now and then a faint band of force slides down a dome set over him, from just above the head to
    // about the waist, as wide as the egg is at each height (a rounded point at the top, its widest at the bottom, snug to the body),
    // bowed a little toward the eye as a line round a dome is; its edges dithered, blue-white
    if (c.mageArmor) {
      var ms = (t + ph) % 130;
      if (ms < 56) {
        E = FX.EL.arcane;
        var dTop = p.y - top - 2, dH = Math.max(8, top * 0.62 + 2), dW = bw - 1;   // the dome: its crown, its height, its half-width at the base
        var mf = ms / 56, my0 = dTop + mf * dH, mfade = Math.sin(Math.PI * mf);
        for (var row = -2; row <= 2; row++) {
          var ry = Math.round(my0 + row), ef = (ry - dTop) / dH;
          if (ef < 0 || ef > 1) continue;
          var hw2 = Math.round(dW * Math.sqrt(1 - (1 - ef) * (1 - ef)) * (0.82 + 0.18 * ef));   // the top of an egg: a rounded point, widest at the base
          ctx.globalAlpha = (row === 0 ? 0.26 : Math.abs(row) === 1 ? 0.15 : 0.07) * mfade; ctx.fillStyle = row === 0 ? E.c[0] : E.c[1];
          for (var mx2 = -hw2; mx2 <= hw2; mx2++) {
            if (row !== 0 && ((mx2 + ry + (t >> 2)) & 1)) continue;
            var bow = hw2 ? Math.round(1.6 * ef * (1 - (mx2 / hw2) * (mx2 / hw2))) : 0;   // a line round a dome, seen from above, bows toward the eye
            ctx.fillRect(Math.round(p.x) + mx2, ry + bow, 1, 1);
          }
        }
        ctx.globalAlpha = 1;
      }
    }
    // Aid (the day through): a small gold plus rises off the left shoulder every so often; Regenerate: a green one, steadier; Enhance Ability: two gold chevrons rise off the right
    if (c.aid) { var aq = (t + ph * 3) % 120; if (aq < 44) { ctx.globalAlpha = Math.sin(Math.PI * aq / 44); plus(ctx, p.x - bw, bodyY - aq * 0.32, FX.EL.holy); ctx.globalAlpha = 1; } }
    if (c.regenerating) { var rq = (t + ph * 5) % 70; ctx.globalAlpha = Math.sin(Math.PI * rq / 70); plus(ctx, p.x - bw, bodyY + 6 - rq * 0.25, FX.EL.heal); ctx.globalAlpha = 1; }
    if (c.enhanced) { var eq = (t + ph * 2) % 90; if (eq < 40) { ctx.globalAlpha = Math.sin(Math.PI * eq / 40); chev(ctx, p.x + bw, bodyY - eq * 0.3, FX.EL.holy); chev(ctx, p.x + bw, bodyY + 6 - eq * 0.3, FX.EL.holy); ctx.globalAlpha = 1; } }
    // (Longstrider and Expeditious Retreat: under the figure now -- LK.behind)
    // Pass without Trace: smoke-grey wisps at the feet, drifting up and thinning
    if (c.pwt) for (i = 0; i < 3; i++) { var wp = (t * 0.35 + i * 14) % 42; glow(ctx, p.x - 8 + i * 8 + Math.sin(wp / 7 + i) * 2, p.y - 1 - wp * 0.2, i % 2 ? P('stone', 4) : P('violet', 3), 4 + wp / 10, 0.5 * (1 - wp / 42)); }
    if (c.oiled) oilMarks(ctx, B, u, p, top); // (covered in oil: below, its own, since one lying at 0 shows it too)
    // Vampiric Touch waiting: the hand dark with it, a violet glow and a green glint (the touch is the caster's action each turn)
    if (c.vampiric) { E = FX.EL.necrotic; var vh = FX.hands(u); glow(ctx, vh.x, vh.y, E.c[1], 6, 0.22 + 0.12 * Math.sin(t / 8)); px(ctx, vh.x, vh.y, E.c[0], 2); if ((t >> 2) % 6 === 0) FX.star(ctx, vh.x, vh.y, E, 3); }
  }
  // covered in oil (js/oil.js; the brown coat itself is LK.tint's, the pool under the feet LK.behind's). 10-06, Griz, of the first look's slanting glints: "looks like
  // feathers swirling around its arm to me" -- "request similar to mage armor but more visible, maybe with dripping to the ground"; then, of a thinner band with a
  // pale leading edge: "bright wasn't right - I think the thicker is doing the work - that's pretty good - we'll need on prone as well". So: a thick band of amber
  // slides down him as Mage Armor's force does, but the whole way down (oil runs), no bright edge -- the figure itself drawn again in amber, clipped to a strip, so
  // the gloss lies on the body and never bridges the gap between the legs (a flat bar there read as a stick); drops gather at the hem and fall to the ground. One
  // lying (prone, or down at 0 -- a troll oiled where it lies, which is the oil's whole use on it) gets it over the height it lies at. The frame is the one
  // LK.behind saw just before the figure was drawn; a flier aloft or one wading gets the drips alone
  var OIL_STRIPS = [[-11, 4, 'leather', 3, 0.34], [-7, 4, 'gold', 2, 0.5], [-3, 4, 'gold', 2, 0.62]]; // (the band: its dimmer tail above, its fullest at the foot; 12 px)
  function oilMarks(ctx, B, u, p, top) {
    var t = B.t, ph = uph(u), k, sk = D.spr.scaleOf ? D.spr.scaleOf(u) : 1, bw = (13 + 9 * ((u.size || 1) - 1)) * sk, oW = bw - 2;
    var lying = u.hp <= 0 || !!u.conds.prone, oH = Math.max(8, lying ? Math.round(top * 0.45) : top + 1), oTop = p.y - oH - (lying ? 2 : 1), sd = LKDRAW.get(u);
    var os = (t + ph * 3) % 100;
    if (os < 76 && sd && !(u.lift && !u.riding) && !(D.ui && D.ui.wading && D.ui.wading(B, u))) {
      var of = os / 76, oy0 = Math.round(oTop + of * (oH + 6)), ofade = Math.min(1, 1.6 * Math.sin(Math.PI * of));
      ctx.save();
      if (sk !== 1) { ctx.translate(p.x, p.y); ctx.scale(sk, sk); ctx.translate(-p.x, -p.y); }
      for (k = 0; k < OIL_STRIPS.length; k++) {
        var st = OIL_STRIPS[k]; ctx.save(); ctx.beginPath(); ctx.rect(p.x - 120, oy0 + st[0], 240, st[1]); ctx.clip();
        D.spr.draw(ctx, u.sheet, sd.anim, u.facing || 0, sd.t, p.x, p.y, Object.assign({}, sd.o, { tint: P(st[2], st[3]), tintAlpha: 1, alpha: st[4] * ofade }));
        ctx.restore();
      }
      ctx.restore();
    }
    for (k = 0; k < 3; k++) {   // the drips: off the hem at either side and the middle, swelling, then falling faster to the ground
      var dq = (t * 0.7 + ph * 5 + k * 23) % 46, ddx = Math.round(p.x + (k - 1) * oW * 0.7 + ((ph + k) % 3) - 1), dy0 = p.y - (lying ? oH * 0.5 : top * 0.32);
      ctx.globalAlpha = 0.95;
      if (dq < 16) dpx(ctx, ddx, dy0, P('gold', 2), dq < 8 ? 1 : 2);
      else { var dfl = (dq - 16) / 30, dyy = Math.round(dy0 + (p.y - dy0) * dfl * dfl); dpx(ctx, ddx, dyy, P('gold', 2), 2); }
    }
    ctx.globalAlpha = 1;
  }
  // ------------------------------------------------------------------ the mirror ripple
  // (10-08, Griz: "have him ripple mirrors - see the way people described the first movie Mystique's transformation"; "that's just a thing we
  // can apply to everything now?"; of the harbinger, "Gonna cry if he doesn't apply your effect to the pounce"; of a dominator, "we mightcould
  // use the effect on the victim"). deep16/js/ripple.js lays the scales over the frame just drawn, from its own pixels; this decides who
  // ripples, when, and what the mirrors show: the floor round the figure's feet, read off the canvas, so whatever the light lays over the
  // figure it lays over the mirrors too. Who:
  //   D.ripple(u, { region, dur })              one pass now (the harbinger's Pounce, at the leap and the land)
  //   a foe's def ripple: { region, every, dur }  a pass every `every` frames on its own (the harbinger's mane; Mr. Ripples, the body)
  //   a foe's def ripple: { victims: true }       whoever it has dominated ripples, the whole body, while it lasts
  //   B.showRipple ('body' or 'mane')           every shown creature (deep16/?show=...&ripple=body, js/show.js)
  LK.RIPPLE = { dur: 54, every: 150 }; // (frames at 60 Hz: a pass in 0.9 s, one every 2.5 s)
  D.ripple = function (u, o) { var B = D.battle; if (!u || !B) return; o = o || {}; u.rippleOnce = { t0: B.t, dur: o.dur || LK.RIPPLE.dur, region: o.region || 'body' }; };
  function ripplePass(B, u) { // { region, s } for the pass running over u now, or null
    var R0 = LK.RIPPLE, off = String(u.id).split('').reduce(function (h, ch) { return (h * 31 + ch.charCodeAt(0)) % 997; }, 7), q; // (its own beat: two of a kind never ripple together)
    var run = function (region, t0, every, dur) { var k = ((B.t - t0) % every + every) % every; return k < dur ? { region: region, s: -0.5 + 2.1 * k / dur } : null; };
    if (u.rippleOnce) { q = (B.t - u.rippleOnce.t0) / u.rippleOnce.dur; if (q >= 0 && q < 1) return { region: u.rippleOnce.region, s: -0.5 + 2.1 * q }; if (q >= 1) u.rippleOnce = null; }
    var def = D.FOES && D.FOES[u.kind], rp = def && def.ripple;
    if (rp && rp.region && rp.every) { var a = run(rp.region, off, rp.every, rp.dur || R0.dur); if (a) return a; }
    var dm = u.dominated || (u.conds && u.conds.dominated), by = dm && B.units.filter(function (w) { return w.id === dm.by; })[0], bd = by && D.FOES && D.FOES[by.kind];
    if (bd && bd.ripple && bd.ripple.victims) { var v = run('body', off, bd.ripple.every || 110, bd.ripple.dur || R0.dur); if (v) return v; }
    // (`held`: one it holds -- the Harbinger's Kneel, Hold Person -- ripples head to foot every `heldEvery` while the hold lasts; 10-08, Griz watching: "held by kneel with
    // no mirror effect or indicator of hold")
    var hl = u.conds && u.conds.paralyzed, hb = hl && hl.by && B.units.filter(function (w) { return w.id === hl.by; })[0], hd = hb && D.FOES && D.FOES[hb.kind];
    if (hd && hd.ripple && hd.ripple.held) { var hv = run('body', off, hd.ripple.heldEvery || 90, hd.ripple.dur || R0.dur); if (hv) return hv; }
    if (B.showRipple && u.show) return run(B.showRipple, off, R0.every, R0.dur);
    return null;
  }
  var ripCv = null;
  function rippleTones(ctx, B, u, x, y) { // the floor round its feet, dark to light, and a brightened top for the glint; read again every half second
    var c = u.rippleTones; if (c && B.t - c.at < 30) return c.tones;
    var m = ctx.getTransform(), X = Math.round(m.a * (x - 14) + m.c * y + m.e), Y = Math.round(m.b * x + m.d * (y + 1) + m.f), W = Math.max(4, Math.round(28 * m.a)), H = Math.max(2, Math.round(6 * m.d)), d;
    try { d = ctx.getImageData(Math.max(0, X), Math.max(0, Y), W, H).data; } catch (e) { u.rippleTones = { at: B.t, tones: null }; return null; }
    var px = [];
    for (var i = 0; i < d.length; i += 4) if (d[i + 3] > 200) px.push([d[i], d[i + 1], d[i + 2]]);
    if (px.length < 6) { u.rippleTones = { at: B.t, tones: null }; return null; } // (off the canvas, or nothing under it: the mirrors stay silver)
    px.sort(function (a, b) { return (a[0] * 3 + a[1] * 6 + a[2]) - (b[0] * 3 + b[1] * 6 + b[2]); });
    var tones = [0.04, 0.2, 0.4, 0.6, 0.8, 0.96].map(function (f) { return px[Math.floor(f * (px.length - 1))]; });
    var top = tones[tones.length - 1]; tones.push([Math.round(top[0] + (255 - top[0]) * 0.55), Math.round(top[1] + (255 - top[1]) * 0.55), Math.round(top[2] + (255 - top[2]) * 0.55)]);
    u.rippleTones = { at: B.t, tones: tones };
    return tones;
  }
  // a cast row's light drawn by the code (10-28, the second cutter seat -- Griz, of the lamia: "magic spark on spell cast appears behind her, have code draw it when
  // she casts"): a sheet whose cast row carries `spark` (tools/castspark.py took the art desk's light out of its frames and kept where it sat at the hand,
  // [dx, dy, k] a frame a facing against the anchor) has it drawn here, over the figure just drawn, in the spell's colours (u.sparkEl, set as it casts) or the
  // sheet's own (`sparkEl`): a glow, a star and motes drawn in to the hand, k its brightness -- the gather, the release, the fade
  LK.hasSpark = function (u) { var sh = u && D.SHEETS && D.SHEETS[u.sheet], a = sh && sh.anims && sh.anims.cast; return !!(a && a.spark); };
  LK.spark = function (ctx, B, u, anim, t, x, y, o) {
    if (anim !== 'cast' || (o && o.lie)) return;
    var sh = D.SHEETS && D.SHEETS[u.sheet], a = sh && sh.anims && sh.anims.cast; if (!a || !a.spark) return;
    var per = 60 / (a.fps || 8), fr = Math.min(a.frames - 1, Math.max(0, Math.floor(t / per))), q = (a.spark[(u.facing || 0) % 8] || [])[fr]; if (!q) return;
    var E = FX.el(u.sparkEl || a.sparkEl || 'arcane'), k = q[2], hx = x + q[0], hy = y + q[1], in1 = (t % per) / per, al = o && o.alpha != null ? o.alpha : 1;
    ctx.save(); ctx.globalAlpha = al;
    glow(ctx, hx, hy, E.c[2], 4 + 7 * k, 0.28 * k); glow(ctx, hx, hy, E.c[1], 2 + 4 * k, 0.45 * k);
    if (k >= 0.5) FX.star(ctx, hx, hy, E, Math.round(3 + 5 * k));
    for (var i = 0; i < 6; i++) { var an = i * 1.047 + t / 9, r = (5 + 9 * k) * (1 - ((in1 + i / 6) % 1)); px(ctx, hx + Math.cos(an) * r, hy + Math.sin(an) * r * 0.7, E.c[1 + (i % 2)], k > 0.5 && i % 3 === 0 ? 2 : 1); }
    px(ctx, hx, hy, E.c[0], k >= 0.5 ? 3 : 2);
    ctx.restore();
  };
  // drawn over the figure (js/ui.js, just after it, with the same arguments the figure was drawn with)
  LK.ripple = function (ctx, B, u, anim, t, x, y, o) {
    if (!window.RIPPLE || (o && o.alpha != null && o.alpha < 0.9) || (o && o.lie)) return;
    var pass = ripplePass(B, u); if (!pass) return;
    var m = ctx.getTransform(), sx0 = m.a * x + m.c * y + m.e; if (sx0 < -120 || sx0 > ctx.canvas.width + 120) return; // (off the screen: nothing to draw)
    var f = D.spr.frameAt && D.spr.frameAt(u.sheet, anim, u.facing || 0, t, o); if (!f) return;
    var tones = rippleTones(ctx, B, u, x, y);
    window.RIPPLE.draw(ctx, f.img, f.sx, f.sy, f.fw, f.fh, Math.round(x - f.ax), Math.round(y - f.ay), 1, pass.region, u.sheet + ':' + f.sx + ':' + f.sy + ':' + pass.region, { s: pass.s, tones: tones });
  };
  // ------------------------------------------------------------------ a troll knitting up from 0
  // (10-08, Griz: "Make the row out of what we have and pretend you see wounds healing or something" -- no sheet for it, no Regrow row: "we don't" need one). At its
  // turn a troll down at 0 knits (js/ai.js, u.knit): it lies as it fell, on its death row's last frame, while three wounds across its body close from their ends in to
  // nothing, a pale fleck at each closing tip, for LK.KNIT frames; when its prone ends (its stand, ai.js -- or a walk that stands it) it gets up through the death row
  // played back (js/ui.js reads LK.knitUp), never the prone row's fall and get-up. The wounds are laid on the lying frame once a facing, off its own pixels: across
  // the body's long line, two pixels inside its outline
  LK.KNIT = 48; // (frames at 60 Hz the wounds take to close; ai.js holds the turn for them)
  LK.knitRise = function (u) { var a = D.spr.anim(u.sheet, 'hurt'); return a ? Math.ceil((a.frames - 1) * 60 / (a.fps || 8)) : 0; }; // (how long the get-up takes)
  // how far into the get-up it is, in the death row's frames back from its last (-1: still lying); the get-up starts when the prone ends, and not before the wounds have closed
  LK.knitUp = function (B, u) {
    var kn = u.knit, a = D.spr.anim(u.sheet, 'hurt'); if (!kn || !a) return -1;
    if (kn.up == null && !u.conds.prone) kn.up = Math.max(B.t, kn.t0 + LK.KNIT);
    return kn.up == null || B.t < kn.up ? -1 : Math.floor((B.t - kn.up) * (a.fps || 8) / 60);
  };
  var KNITAT = {}, knitCv = null;
  function knitCuts(u, face) { // the wounds on the lying frame, in the frame's own pixels: { ax, ay, cuts: [{ o: the middle, a: [[x, y]...] out one way, b: the other }] }, or null
    var name = u.sheet, sh = D.SHEETS && D.SHEETS[name], a = sh && sh.anims.hurt; if (!a || !D.spr.has(name)) return null;
    var key = name + ':' + face; if (KNITAT[key] !== undefined) return KNITAT[key];
    var img = D.images && D.images[sh.image]; if (!img || !img.naturalWidth) return null; // (not cached: the sheet is still on its way)
    var w = a.fw || sh.fw, h = a.fh || sh.fh, ax0 = a.ax != null ? a.ax : sh.ax, ay0 = a.ay != null ? a.ay : sh.ay, d, x, y, k;
    if (!knitCv) knitCv = document.createElement('canvas');
    knitCv.width = w; knitCv.height = h; var kx = knitCv.getContext('2d', { willReadFrequently: true });
    kx.clearRect(0, 0, w, h); kx.drawImage(img, (a.frames - 1) * w, (a.y != null ? a.y : a.row * sh.fh) + face * h, w, h, 0, 0, w, h);
    try { d = kx.getImageData(0, 0, w, h).data; } catch (e) { return (KNITAT[key] = null); }
    var m = new Uint8Array(w * h); // (its hide alone: green -- not the blue hair, the brown loincloth or the dark outline)
    for (k = 0; k < w * h; k++) { var r = d[k * 4], g = d[k * 4 + 1], b = d[k * 4 + 2]; m[k] = d[k * 4 + 3] > 40 && g > 40 && g >= r && g >= b ? 1 : 0; }
    var inn = function (x, y) { if (x < 2 || y < 2 || x >= w - 3 || y >= h - 3) return false; for (var j = -2; j <= 2; j++) for (var i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2 && !m[(y + j) * w + x + i]) return false; return true; };
    var sx = 0, sy = 0, n = 0, pts = [];
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (inn(x, y)) { sx += x; sy += y; n++; pts.push(x, y); }
    if (n < 30) return (KNITAT[key] = null);
    var cx = sx / n, cy = sy / n, xx = 0, yy = 0, xy = 0;
    for (k = 0; k < pts.length; k += 2) { var dx = pts[k] - cx, dy = pts[k + 1] - cy; xx += dx * dx; yy += dy * dy; xy += dx * dy; }
    var ang = 0.5 * Math.atan2(2 * xy, xx - yy), ux = Math.cos(ang), uy = Math.sin(ang), len = Math.sqrt(Math.max(1, (xx * ux * ux + yy * uy * uy + 2 * xy * ux * uy) / n)); // (the body's long line, and its spread along it)
    var cuts = [-0.7, 0.05, 0.75].map(function (f, i) {
      var tx = cx + ux * len * f, ty = cy + uy * len * f, best = 0, bd = 1e9, q;
      for (q = 0; q < pts.length; q += 2) { var d = (pts[q] - tx) * (pts[q] - tx) + (pts[q + 1] - ty) * (pts[q + 1] - ty); if (d < bd) { bd = d; best = q; } }
      var ox = pts[best], oy = pts[best + 1], ca = ang + Math.PI / 2 + (i - 1) * 0.45, vx = Math.cos(ca), vy = Math.sin(ca), one = [], two = [];
      for (var s = 1; s <= 8; s++) { // (out from the middle each way, across the body, as far as it stays on the hide)
        var ax = Math.round(ox + vx * s), ay = Math.round(oy + vy * s), bx = Math.round(ox - vx * s), by = Math.round(oy - vy * s);
        if (one.length === s - 1 && inn(ax, ay)) one.push([ax, ay]);
        if (two.length === s - 1 && inn(bx, by)) two.push([bx, by]);
      }
      return { o: [ox, oy], a: one, b: two };
    });
    return (KNITAT[key] = { ax: ax0, ay: ay0, cuts: cuts });
  }
  // drawn over the figure (js/ui.js, just after it): the wounds while it lies knitting, each closing on its own beat; nothing once it is getting up
  LK.knit = function (ctx, B, u, p) {
    var kn = u.knit; if (!kn || LK.knitUp(B, u) >= 0) return;
    var q = (B.t - kn.t0) / LK.KNIT; if (q < 0 || q >= 1.2) return;
    var kc = knitCuts(u, (u.facing || 0) % 8); if (!kc) return;
    var x0 = Math.round(p.x - kc.ax), y0 = Math.round(p.y - kc.ay);
    var dot = function (pt, c) { ctx.fillStyle = c; ctx.fillRect(x0 + pt[0], y0 + pt[1], 1, 1); };
    ctx.save();
    kc.cuts.forEach(function (c, i) {
      var qi = Math.max(0, Math.min(1, (q - i * 0.12) / 0.7)), open = 1 - qi * qi * (3 - 2 * qi), n = Math.round(Math.max(c.a.length, c.b.length) * open), s;
      var cut = function (pt, c1) { dot([pt[0], pt[1] + 1], P('red', 1)); dot([pt[0] + 1, pt[1] + 1], P('red', 1)); dot(pt, c1); dot([pt[0] + 1, pt[1]], P('red', 3)); }; // (two pixels wide, on a dark lip below)
      if (open > 0.03) { glow(ctx, x0 + c.o[0], y0 + c.o[1], P('orc', 3), 2 + 4 * open, 0.12 + 0.1 * Math.sin(B.t / 3 + i)); cut(c.o, P('red', 4)); }
      for (s = 0; s < n; s++) [c.a[s], c.b[s]].forEach(function (pt) { // (the cut: a wet red line, brightest at its middle, its closing tips pale)
        if (!pt) return;
        if (s === n - 1) { dot(pt, P('orc', 3)); dot([pt[0] + 1, pt[1]], P('bone', 0)); return; }
        cut(pt, s < 2 ? P('red', 4) : P('red', 3));
      });
      if (qi > 0.8 && qi < 1) { ctx.globalAlpha = (1 - qi) / 0.2; dot(c.o, P('bone', 1)); dot([c.o[0], c.o[1] - 2 - Math.round((qi - 0.8) * 20)], P('orc', 3)); ctx.globalAlpha = 1; } // (shut: a glint, and a spark rising off it)
    });
    ctx.restore();
  };
  function orbit(ctx, x, y, E, n, t, r) { for (var i = 0; i < n; i++) { var a = t / 12 + i * Math.PI * 2 / n, ox = x + Math.cos(a) * r, oy = y + Math.sin(a) * r * 0.35; glow(ctx, ox, oy, E.c[2], 3, 0.3); px(ctx, ox, oy, E.c[i % 2 ? 1 : 0], 2); } }
  function bubbles(ctx, x, y, E, t) { for (var i = 0; i < 3; i++) { var ph = (t * 0.5 + i * 9) % 26; ctx.globalAlpha = 1 - ph / 26; var bx = x - 6 + i * 6 + Math.sin(ph / 4 + i) * 2, by = y - ph; px(ctx, bx - 1, by, E.c[0]); px(ctx, bx + 1, by, E.c[0]); px(ctx, bx, by - 1, E.c[0]); px(ctx, bx, by + 1, E.c[0]); } ctx.globalAlpha = 1; }
})();
