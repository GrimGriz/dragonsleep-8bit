/* DRAGONSLEEP — core: namespace, dice, canvas, input, loop, scenes, scripts.
   Classic script (no ES modules) so index.html also runs from file://. */
'use strict';
(function () {
  var DS = window.DS = window.DS || {};
  DS.W = 256; DS.H = 240;
  DS.frame = 0;

  // ---------------------------------------------------------------- dice & math
  // the dice's own stream (10-06, the 8-bit battle lane §2.7; review A5): every roll the game makes -- a die, a pick, a shuffle, a chance, the encounter
  // countdown -- draws from DS.rng, and the particles, the shake, the title's stars and the wanderers' idling draw from Math.random through DS.fxInt.
  // So an effect or a frame's timing never moves a roll, and a bench seeds the dice alone (DS.seedDice)
  DS.rng = Math.random;
  DS.seedDice = function (s) { DS.rng = DS.mulberry32(s >>> 0); };
  DS.rint = function (n) { return Math.floor(DS.rng() * n); };
  DS.d = function (n) { return 1 + Math.floor(DS.rng() * n); };
  DS.pick = function (a) { return a[Math.floor(DS.rng() * a.length)]; };
  DS.fxInt = function (n) { return Math.floor(Math.random() * n); }; // (the look's, never a roll's)
  DS.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  DS.mod = function (score) { return Math.floor((score - 10) / 2); };
  DS.sgn = function (n) { return n >= 0 ? '+' + n : '' + n; };
  DS.shuffle = function (a) {
    for (var i = a.length - 1; i > 0; i--) { var j = DS.rint(i + 1); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  DS.weighted = function (list, wkey) {
    var tot = 0, i; for (i = 0; i < list.length; i++) tot += list[i][wkey || 'w'] || 1;
    var r = DS.rng() * tot;
    for (i = 0; i < list.length; i++) { r -= list[i][wkey || 'w'] || 1; if (r < 0) return list[i]; }
    return list[list.length - 1];
  };
  // parse "2d6+3", "1d8", "7", "3d6-1"
  DS.parseDice = function (expr) {
    if (typeof expr === 'number') return { n: 0, s: 0, m: expr };
    var m = /^\s*(\d*)d(\d+)\s*([+-]\s*\d+)?\s*$/.exec(expr);
    if (!m) return { n: 0, s: 0, m: parseInt(expr, 10) || 0 };
    return { n: m[1] === '' ? 1 : parseInt(m[1], 10), s: parseInt(m[2], 10), m: m[3] ? parseInt(m[3].replace(/\s/g, ''), 10) : 0 };
  };
  // roll dice; opts.crit doubles dice; opts.reroll12 = Great Weapon Fighting
  DS.roll = function (expr, opts) {
    var p = DS.parseDice(expr), n = p.n * ((opts && opts.crit) ? 2 : 1), t = 0;
    for (var i = 0; i < n; i++) {
      var r = DS.d(p.s);
      if (opts && opts.reroll12 && r <= 2) r = DS.d(p.s);
      t += r;
    }
    return t + p.m;
  };
  DS.avgDice = function (expr) { var p = DS.parseDice(expr); return Math.floor(p.n * (p.s + 1) / 2) + p.m; };
  DS.mulberry32 = function (a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };
  DS.hash = function (s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  // ---------------------------------------------------------------- storage (always guarded)
  DS.store = {
    get: function (k) { try { var v = window.localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del: function (k) { try { window.localStorage.removeItem(k); } catch (e) { } }
  };

  // ---------------------------------------------------------------- canvas
  DS.initCanvas = function () {
    var c = DS.canvas = document.getElementById('screen');
    c.width = DS.W; c.height = DS.H;
    DS.ctx = c.getContext('2d');
    DS.ctx.imageSmoothingEnabled = false;
    window.addEventListener('resize', DS.fit);
    DS.fit();
    // the mouse on the screen (12-02): where it points in the game's 256x240, and its buttons and wheel as this update's edges (DS.input)
    function at(e) {
      var r = c.getBoundingClientRect(), m = I.mouse || (I.mouse = { x: 0, y: 0, moved: false, click: false, rclick: false, wheel: 0, down: false });
      m.x = (e.clientX - r.left) * DS.W / (r.width || 1); m.y = (e.clientY - r.top) * DS.H / (r.height || 1);
      return m;
    }
    c.addEventListener('mousemove', function (e) { at(e).moved = true; });
    c.addEventListener('mousedown', function (e) {
      var m = at(e); e.preventDefault();
      if (e.button === 0) { m.click = true; m.down = true; } else if (e.button === 2) m.rclick = true;
      DS.audio && DS.audio.unlock && DS.audio.unlock();
    });
    window.addEventListener('mouseup', function (e) { if (I.mouse && e.button === 0) I.mouse.down = false; });
    c.addEventListener('mouseleave', function () { if (I.mouse) I.mouse.down = false; });
    c.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    c.addEventListener('wheel', function (e) { if (!e.deltaY) return; e.preventDefault(); at(e).wheel += e.deltaY > 0 ? 1 : -1; }, { passive: false });
  };
  DS.fit = function () {
    var c = DS.canvas, pad = document.getElementById('pad');
    var touch = document.body.classList.contains('touch');
    var availW = window.innerWidth, availH = window.innerHeight;
    if (touch && pad) {
      var portrait = availH > availW;
      if (portrait) availH -= Math.min(260, availH * 0.42);
      else availW -= 300;
    }
    var s = Math.min(availW / DS.W, availH / DS.H);
    if (s >= 2) s = Math.floor(s); // integer scale when there is room
    s = Math.max(1, s);
    c.style.width = Math.floor(DS.W * s) + 'px';
    c.style.height = Math.floor(DS.H * s) + 'px';
  };

  // ---------------------------------------------------------------- input
  var KEYMAP = {
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    // E for WASD hands (playtest 09-26), Z for arrow hands
    KeyE: 'a', KeyZ: 'a', Enter: 'a', Space: 'a', NumpadEnter: 'a', KeyX: 'b', Escape: 'b', Backspace: 'b',
    KeyM: 'menu', Tab: 'menu', ShiftLeft: 'menu', ShiftRight: 'menu', KeyC: 'menu'
  };
  var I = DS.input = { held: {}, edge: {}, since: {}, sources: {} };
  I.press = function (btn, src, quiet) { // (quiet: the game pad, whose press can't unlock sound -- js/pad.js)
    I.sources[btn] = I.sources[btn] || {};
    var was = I.held[btn];
    I.sources[btn][src] = true;
    I.held[btn] = true;
    if (!was) { I.edge[btn] = true; I.since[btn] = DS.frame; }
    if (!quiet) DS.audio && DS.audio.unlock && DS.audio.unlock();
  };
  I.release = function (btn, src) {
    if (!I.sources[btn]) return;
    delete I.sources[btn][src];
    if (Object.keys(I.sources[btn]).length === 0) I.held[btn] = false;
  };
  I.pressed = function (btn) { return !!I.edge[btn]; };
  I.down = function (btn) { return !!I.held[btn]; };
  I.repeat = function (btn) {
    if (I.edge[btn]) return true;
    if (!I.held[btn]) return false;
    var t = DS.frame - I.since[btn];
    return t > 16 && (t % 5) === 0;
  };
  I.any = function () { return I.edge.a || I.edge.b || I.edge.menu; };
  // the mouse (2026-12-02, Griz 11-27: "I need the mouse to work on the 8-bit game"): I.mouse = { x, y, moved, click, rclick, wheel, down } in the
  // screen's own 256x240, null till the mouse first comes over the screen; moved/click/rclick/wheel are this update's and go with the keys' edges.
  // The menus (js/menu.js) read it as the grid's do; I.tap() is a left click (E), I.rtap() a right click (X)
  I.mouse = null;
  function mouseEdges() { var m = I.mouse; if (m) { m.moved = false; m.click = false; m.rclick = false; m.wheel = 0; } }
  I.clearEdges = function () { I.edge = {}; mouseEdges(); };
  I.flush = function () { I.edge = {}; mouseEdges(); };
  I.tap = function () { return !!(I.mouse && I.mouse.click); };
  I.rtap = function () { return !!(I.mouse && I.mouse.rclick); };
  I.mdown = function () { return !!(I.mouse && I.mouse.down); };
  I.dir = function () { // held direction, most recent wins
    var best = null, bt = -1;
    ['up', 'down', 'left', 'right'].forEach(function (d) { if (I.held[d] && I.since[d] > bt) { bt = I.since[d]; best = d; } });
    return best;
  };
  window.addEventListener('keydown', function (e) {
    var b = KEYMAP[e.code];
    if (!b) return;
    e.preventDefault();
    if (!e.repeat) I.press(b, 'k:' + e.code);
  });
  window.addEventListener('keyup', function (e) {
    var b = KEYMAP[e.code];
    if (!b) return;
    e.preventDefault();
    I.release(b, 'k:' + e.code);
  });
  window.addEventListener('blur', function () { I.held = {}; I.sources = {}; if (I.mouse) I.mouse.down = false; });

  // the game pad (js/pad.js, loaded after this): the left stick and the d-pad walk; the face buttons as the keys are laid out,
  // A to act, B and X back, Y the menu (start and back too)
  var PADMAP = {
    buttons: { 0: 'a', 1: 'b', 2: 'b', 3: 'menu', 8: 'menu', 9: 'menu', 12: 'up', 13: 'down', 14: 'left', 15: 'right' },
    ls: { up: 'up', down: 'down', left: 'left', right: 'right' },
    hint: {
      xbox: 'LEFT STICK/D-PAD move &middot; A talk &amp; choose &middot; B/X menu &amp; back &middot; Y/START menu',
      ps: 'LEFT STICK/D-PAD move &middot; &#10005; talk &amp; choose &middot; &#9675;/&#9633; menu &amp; back &middot; &#9651;/OPTIONS menu'
    }
  };
  // the hints drawn in the game, in the pad's names while the hand is on it (DS.keys wraps each hint where it's drawn)
  var SAY = [[/\bE\/ENTER\b/g, 'A', '✕'], [/\bM\/SHIFT\b/g, 'Y', '△'], [/\bE\b/g, 'A', '✕'], [/\bX\b/g, 'B', '○']];
  DS.keys = function (s) { return DS.pad ? DS.pad.say(s, SAY) : s; };
  function padPress(b) { I.press(b, 'pad', true); }
  function padRelease(b) { I.release(b, 'pad'); }
  I.pollPad = function () { if (DS.pad) DS.pad.poll(PADMAP, padPress, padRelease); };

  DS.initTouch = function () {
    var pad = document.getElementById('pad');
    if (!pad) return;
    var isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    if (isTouch) document.body.classList.add('touch');
    // d-pad: one pointer can slide between directions
    var dpad = document.getElementById('dpad');
    var active = {};
    function dirAt(ev) {
      var r = dpad.getBoundingClientRect();
      var x = ev.clientX - (r.left + r.width / 2), y = ev.clientY - (r.top + r.height / 2);
      if (Math.abs(x) < r.width * 0.12 && Math.abs(y) < r.height * 0.12) return null;
      return Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : (y < 0 ? 'up' : 'down');
    }
    function setDir(id, d) {
      var prev = active[id];
      if (prev === d) return;
      if (prev) I.release(prev, 'p:' + id);
      active[id] = d;
      if (d) I.press(d, 'p:' + id);
      ['up', 'down', 'left', 'right'].forEach(function (k) {
        var el = dpad.querySelector('[data-d="' + k + '"]');
        if (el) el.classList.toggle('on', !!I.held[k]);
      });
    }
    dpad.addEventListener('pointerdown', function (e) { e.preventDefault(); dpad.setPointerCapture(e.pointerId); setDir(e.pointerId, dirAt(e)); });
    dpad.addEventListener('pointermove', function (e) { if (e.pointerId in active) setDir(e.pointerId, dirAt(e)); });
    function up(e) { if (e.pointerId in active) { setDir(e.pointerId, null); delete active[e.pointerId]; } }
    dpad.addEventListener('pointerup', up); dpad.addEventListener('pointercancel', up);
    Array.prototype.forEach.call(document.querySelectorAll('[data-btn]'), function (el) {
      var b = el.getAttribute('data-btn');
      el.addEventListener('pointerdown', function (e) { e.preventDefault(); el.setPointerCapture(e.pointerId); el.classList.add('on'); I.press(b, 'b:' + e.pointerId); });
      function rel(e) { el.classList.remove('on'); I.release(b, 'b:' + e.pointerId); }
      el.addEventListener('pointerup', rel); el.addEventListener('pointercancel', rel);
    });
    document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('#pad')) e.preventDefault(); });
    DS.fit();
  };

  // ---------------------------------------------------------------- scenes
  DS.scenes = [];
  DS.push = function (s) { if (DS.startingScript && !s.waitedBy) s.waitedBy = DS.startingScript; DS.scenes.push(s); if (s.enter) s.enter(); return s; };
  DS.pop = function (s) {
    var i = s ? DS.scenes.lastIndexOf(s) : DS.scenes.length - 1;
    if (i < 0) return;
    var sc = DS.scenes.splice(i, 1)[0];
    if (sc.exit) sc.exit();
    if (sc.onClose) { var cb = sc.onClose; sc.onClose = null; cb(sc.result); }
    DS.input.flush();
  };
  DS.top = function () { return DS.scenes[DS.scenes.length - 1]; };
  // (11-03, Griz on live: "my keyboard doesn't seem to be working after starting a game" -- a script waiting on a scene that clearScenes took (a game over's or
  // the lake's TITLE, a load) waited for good, DS.scriptActive() stayed true, and the field (world.js Field.busy) took no keys in the game started after. A scene
  // pushed while a script's waiter starts is that script's (DS.push, Script.step); cleared with no close to come, the script waiting on it is ended)
  DS.clearScenes = function () {
    while (DS.scenes.length) {
      var s = DS.scenes.pop(); if (s.exit) s.exit();
      var by = s.waitedBy; s.waitedBy = null;
      if (by && !by.done && by.wait && !by.wait.update) { by.done = true; by.wait = null; s.onClose = null; }
    }
  };
  DS.find = function (kind) { for (var i = DS.scenes.length - 1; i >= 0; i--) if (DS.scenes[i].kind === kind) return DS.scenes[i]; return null; };

  // ---------------------------------------------------------------- scripts (generator coroutines)
  // A script yields "waiters": {start(script), update()->bool, result}. Scene waiters resolve via onClose.
  DS.scripts = [];
  function Script(gen, onDone) { this.gen = gen; this.wait = null; this.done = false; this.onDone = onDone; }
  Script.prototype.step = function (val) {
    for (var guard = 0; guard < 10000; guard++) {
      var r;
      try { r = this.gen.next(val); } catch (e) {
        console.error('script error', e); this.done = true;
        // (a script that throws with the screen faded out leaves it black for good: the fade comes back up, whichever fade-out/fade-in pair it threw between --
        // 10-03, Griz "3 yes" to the floor's runner's find: a dozen pairs in events.js, deep.js, familiar.js, scenes.js had EV.warp's hole)
        if (DS.fadeLevel > 0) DS.fadeLevel = 0;
        return;
      }
      if (r.done) { this.done = true; if (this.onDone) this.onDone(r.value); return; }
      var w = r.value;
      if (!w) { val = undefined; continue; }
      if (typeof w === 'function') w = { start: w };
      this.wait = w; w.finished = false;
      if (w.start) { var st0 = DS.startingScript; DS.startingScript = this; try { w.start(this); } finally { DS.startingScript = st0; } } // (the scenes it pushes are its: DS.clearScenes, 11-03)
      if (w.finished) { this.wait = null; val = w.result; continue; }
      return;
    }
  };
  Script.prototype.resume = function (w, result) {
    if (this.wait !== w) return;
    this.wait = null; w.result = result;
    this.step(result);
  };
  Script.prototype.update = function () {
    if (this.wait && this.wait.update && this.wait.update()) { var w = this.wait; this.resume(w, w.result); }
  };
  DS.run = function (genFn, onDone) {
    var s = new Script(genFn(), onDone);
    DS.scripts.push(s);
    s.step(undefined);
    return s;
  };
  DS.scriptActive = function () { for (var i = 0; i < DS.scripts.length; i++) if (!DS.scripts[i].done) return true; return false; };
  // waiter helpers
  DS.W8 = {
    scene: function (sc) { // push a scene; resume with its result when it closes
      return {
        start: function (script) {
          var self = this;
          sc.onClose = function (res) { self.finished = true; self.result = res; setTimeout(function () { script.resume(self, res); }, 0); };
          DS.push(sc);
        }
      };
    },
    frames: function (n) { return { t: n, update: function () { return --this.t <= 0; } }; },
    until: function (fn) { return { update: function () { return !!fn(); } }; },
    call: function (fn) { return { start: function () { this.result = fn(); this.finished = true; } }; }
  };

  // ---------------------------------------------------------------- transitions
  DS.fadeLevel = 0; // 0 = clear, 1 = black
  DS.fade = function (to, frames) {
    var from = DS.fadeLevel, t = 0;
    return {
      update: function () { t++; DS.fadeLevel = from + (to - from) * Math.min(1, t / frames); return t >= frames; }
    };
  };

  // ---------------------------------------------------------------- main loop
  var last = 0, acc = 0, STEP = 1000 / 60;
  DS.paused = false;
  function tick(now) {
    requestAnimationFrame(tick);
    if (!last) last = now;
    var dt = Math.min(250, now - last); last = now;
    if (DS.paused) return;
    acc += dt;
    var steps = 0;
    while (acc >= STEP && steps < 4) {
      update(); acc -= STEP; steps++;
    }
    if (steps >= 4) acc = 0;
    draw();
  }
  function update() {
    DS.frame++;
    DS.input.pollPad();
    var top = DS.top();
    if (top && top.update) {
      try { top.update(); } catch (e) { console.error(e); DS.lastError = e; }
    }
    // background scene ticks (animations) for scenes that ask for it
    for (var i = 0; i < DS.scenes.length - 1; i++) if (DS.scenes[i].tick) DS.scenes[i].tick();
    for (var j = 0; j < DS.scripts.length; j++) DS.scripts[j].update();
    DS.scripts = DS.scripts.filter(function (s) { return !s.done; });
    if (DS.wave && ++DS.wave.t >= DS.wave.dur) DS.wave = null;
    if (DS.audio && DS.audio.update) DS.audio.update();
    DS.input.clearEdges();
  }
  // a ripple over the whole frame (the glamour breaking): DS.wave = { t, dur, amp, tint }; rows shear on a sine that rises and settles
  var waveBuf = null;
  function drawWave(ctx) {
    var w = DS.wave, env = Math.sin(Math.PI * Math.min(1, w.t / w.dur)), amp = (w.amp || 5) * env;
    if (!waveBuf) { waveBuf = document.createElement('canvas'); waveBuf.width = DS.W; waveBuf.height = DS.H; }
    var b = waveBuf.getContext('2d');
    b.clearRect(0, 0, DS.W, DS.H); b.drawImage(ctx.canvas, 0, 0);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, DS.W, DS.H);
    for (var y = 0; y < DS.H; y += 2) {
      var dx = Math.round(Math.sin(y * 0.09 + w.t * 0.22) * amp);
      ctx.drawImage(waveBuf, 0, y, DS.W, 2, dx, y, DS.W, 2);
    }
    if (w.tint) { ctx.globalAlpha = 0.28 * env; ctx.fillStyle = w.tint; ctx.fillRect(0, 0, DS.W, DS.H); ctx.globalAlpha = 1; }
  }
  function draw() {
    var ctx = DS.ctx;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, DS.W, DS.H);
    var start = 0;
    for (var i = DS.scenes.length - 1; i >= 0; i--) if (DS.scenes[i].opaque) { start = i; break; }
    for (var k = start; k < DS.scenes.length; k++) {
      try { DS.scenes[k].draw(ctx); } catch (e) { console.error(e); DS.lastError = e; }
    }
    if (DS.wave) drawWave(ctx);
    if (DS.fadeLevel > 0) {
      ctx.globalAlpha = DS.clamp(DS.fadeLevel, 0, 1);
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, DS.W, DS.H);
      ctx.globalAlpha = 1;
    }
    if (DS.flashColor) { ctx.globalAlpha = DS.flashAlpha || 0.5; ctx.fillStyle = DS.flashColor; ctx.fillRect(0, 0, DS.W, DS.H); ctx.globalAlpha = 1; }
  }
  DS.start = function () { requestAnimationFrame(tick); };
})();
