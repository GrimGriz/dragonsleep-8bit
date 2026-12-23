/* DRAGONSLEEP — the one menu (RULED 10-06, Griz: "ideal = identical menus"; one file for both games, "1 - lean"). The 8-bit's field
   menu and, next, DEEP16's M menu: the party panel on the left with the cursor kicked into it wherever a hero is chosen (ORDER keeps its
   own way, his word), the entries on the right, every page in the 8-bit's window style. It draws into a 256x240 context and reads its keys
   from its host, so either game can hold it: the 8-bit as a scene (js/scenes.js FieldMenu), the grid as a window over its own screen. The
   host hands it the party, the pack, and the actions that talk in the game's own voice (handoff-2026-10-06-the-menus.md §3).
   A host: { fight: null | { hero, acted }, party(), guests(), pack() [{id, n}], give(id, n), take(id, n), info() { silver, renown, place,
   time, steps, pin }, canSave(), walker(h), portrait(h), whyNot(id, h), light(h) -> { id, hooded } | null, journal() | null, exits(),
   run(kind, args, done) for 'item' { id, h }, 'cast' { h, sp, t }, 'skill' { h, s, t }, 'save', 'light-off' { h }, 'exit' { to },
   'kofi'; close(); notes() -- a host that keeps notes, NOTES after SAVE (the second game's) } */
'use strict';
(function () {
  var DS = window.DS = window.DS || {}, MN = DS.MENU = {};
  var C = { gold: '#F8D878', white: '#F8F8F8', pale: '#C8D0E8', grey: '#9C9C9C', dim: '#6C6C84', tan: '#E0C8A0', magic: '#B8B8F8', green: '#B8F8B8', hp: '#58D854', red: '#F85838', orange: '#F8B878', pink: '#F8A4C0', cyan: '#78D8F8' };
  function R() { return DS.R; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sgn(n) { return n >= 0 ? '+' + n : '' + n; }
  function mod(s) { return Math.floor((s - 10) / 2); }
  function sfx(n) { if (DS.audio && DS.audio.sfx) DS.audio.sfx(n); }
  function item(id) { return (id && typeof id === 'string' && DS.DATA.items[id]) || null; }
  function spell(id) { return DS.DATA.spells[id] || null; }
  function text(ctx, s, x, y, c) { return DS.text(ctx, String(s), x, y, c || C.white); }
  function right(ctx, s, xr, y, c) { return DS.textRight(ctx, String(s), xr, y, c || C.pale); }
  function wrap(s, w) { return DS.wrap(String(s || ''), w); }
  // cut a line to a width, a dot where it was cut (10-06: a long RING name ran off EQUIP's box)
  function fit(s, w) { s = String(s); if (DS.textWidth(s) <= w) return s; while (s.length > 1 && DS.textWidth(s + '.') > w) s = s.slice(0, -1); return s + '.'; }
  function clsName(h) { var c = R().CLASSES[h.cls]; return c ? c.name : h.cls === 'mpmon' ? 'Mascot' : (h.cls || ''); } // (the Mascot's class id is mpmon: 10-07, his "they show mpmon 5")

  // ------------------------------------------------------------------ the window (the 8-bit's: a silver frame on night blue)
  var BG = '#10123a', EDGE = '#e8e8f4', MID = '#6e6e98';
  function win(ctx, x, y, w, h, bg) {
    x = Math.round(x); y = Math.round(y);
    ctx.fillStyle = EDGE; ctx.fillRect(x + 1, y, w - 2, h); ctx.fillRect(x, y + 1, w, h - 2);
    ctx.fillStyle = MID; ctx.fillRect(x + 2, y + 1, w - 4, h - 2); ctx.fillRect(x + 1, y + 2, w - 2, h - 4);
    ctx.fillStyle = bg || BG; ctx.fillRect(x + 3, y + 2, w - 6, h - 4); ctx.fillRect(x + 2, y + 3, w - 4, h - 6);
  }
  function bar(ctx, x, y, w, frac, col) { ctx.fillStyle = '#000'; ctx.fillRect(x, y, w, 3); ctx.fillStyle = col; ctx.fillRect(x, y, Math.max(0, Math.round(w * clamp(frac, 0, 1))), 3); }
  MN.win = win;

  // ------------------------------------------------------------------ the glyphs: the tabs' labels (his "Heiroglyph labeled tabs"), 10x10
  var PX = { o: '#202028', w: '#F8F8F8', g: '#F8D878', y: '#F8B800', b: '#AC7C00', r: '#D83820', R: '#F87858', G: '#58D854', d: '#00A844', s: '#BCBCBC', S: '#7C7C88', l: '#A0622D', c: '#3CBCFC', p: '#9878F8', P: '#B8B8F8' };
  var GLYPH = {
    flask: ['....oo....', '...owwo...', '....oo....', '...orro...', '..orRRro..', '.orRRwRro.', '.orRRRRro.', '.orrRRRro.', '..orrrro..', '...oooo...'],
    torch: ['....oo....', '...oyyo...', '..oyRRyo..', '..oyRRyo..', '...oyyo...', '....ll....', '....ll....', '....ll....', '....ll....', '....oo....'],
    leaf: ['.......oo.', '.....ooGo.', '....oGGGo.', '...oGGdGo.', '..oGGdGGo.', '..oGdGGo..', '.oGdGGo...', '.odoooo...', 'od........', 'o.........'],
    key: ['..ooo.....', '.ogggo....', '.og.go....', '.ogggo....', '..ogo.....', '..ogo.....', '..oggo....', '..ogo.....', '..oggo....', '...o......'],
    sword: ['........oo', '.......osw', '......osw.', '.....osw..', '.o..osw...', '.boosw....', '..bbo.....', '..ob......', '.ob.b.....', 'ob........'],
    armor: ['.oo....oo.', 'osso..osso', 'osSSooSSso', '.osSSSSso.', '.osSSSSso.', '.osSssSso.', '.osSSSSso.', '.osSSSSso.', '..osSSso..', '...oooo...'],
    shield: ['.oooooooo.', 'osSSssSSso', 'osSSggSSso', 'osSggggSso', 'osSSggSSso', '.osSggSso.', '.osSSSSso.', '..osSSso..', '...osso...', '....oo....'],
    ring: ['....oo....', '...ocwo...', '....oo....', '..oggggo..', '.og....go.', '.og....go.', '.og....go.', '..oggggo..', '...oooo...', '..........'],
    cloak: ['...oooo...', '..opPpo...', '..opPPpo..', '.oppPPppo.', '.opppPppo.', 'opppppPppo', 'oppppppppo', 'opppppppo.', 'oppo.oppo.', 'ooo...ooo.'],
    boot: ['..oooo....', '..obbo....', '..obbo....', '..obbo....', '..obbo....', '..obbooo..', '..obbbbbo.', '.obbbbbbo.', '.oooooooo.', '..........'],
    arrow: ['........oo', '.......oso', '......oso.', '.....oso..', '....obo...', '...obo....', '..obo.....', '.wbo......', 'w.w.......', '.w........'],
    fight: ['......o', '.....ow', '....ow.', '.g.ow..', '..gw...', '.lg.g..', 'l......'] // (a row's mark: usable in a fight -- a sword with its guard)
  };
  var gcache = {};
  function glyph(name) {
    if (gcache[name]) return gcache[name];
    var map = GLYPH[name], cv = document.createElement('canvas'); cv.width = map[0].length; cv.height = map.length;
    var x = cv.getContext('2d');
    for (var r = 0; r < map.length; r++) for (var q = 0; q < map[r].length; q++) { var ch = map[r][q]; if (PX[ch]) { x.fillStyle = PX[ch]; x.fillRect(q, r, 1, 1); } }
    return (gcache[name] = cv);
  }
  MN.glyph = glyph;

  // ------------------------------------------------------------------ a list (the 8-bit's Menu, its keys from the host)
  function List(o) { o = o || {}; this.items = []; this.i = o.index || 0; this.scroll = 0; this.vis = o.visible || 10; this.set(o.items || []); }
  List.prototype.set = function (items) { this.items = items; this.i = clamp(this.i, 0, Math.max(0, items.length - 1)); this.fix(); };
  List.prototype.fix = function () {
    if (this.i < this.scroll) this.scroll = this.i;
    if (this.i >= this.scroll + this.vis) this.scroll = this.i - this.vis + 1;
    this.scroll = clamp(this.scroll, 0, Math.max(0, this.items.length - this.vis));
  };
  List.prototype.cur = function () { return this.items[this.i]; };
  // the mouse wheel: the rows scroll, the cursor kept in sight (10-14, Griz on the pick page: "mousewheel in spell selection")
  List.prototype.wheel = function (n) {
    var s0 = this.scroll; this.scroll = clamp(this.scroll + n, 0, Math.max(0, this.items.length - this.vis));
    if (this.i < this.scroll) this.i = this.scroll;
    if (this.i >= this.scroll + this.vis) this.i = this.scroll + this.vis - 1;
    if (this.scroll !== s0) sfx('cursor');
  };
  // 'pick' | 'back' | null
  List.prototype.update = function (k) {
    var n = this.items.length, old = this.i;
    if (n) { if (k.repeat('down')) this.i = (this.i + 1) % n; if (k.repeat('up')) this.i = (this.i - 1 + n) % n; }
    if (this.i !== old) { sfx('cursor'); this.fix(); }
    if (k.pressed('a')) { var it = this.cur(); if (!it || it.disabled) { sfx('error'); return it && it.disabled ? 'refused' : null; } sfx('confirm'); return 'pick'; }
    if (k.pressed('b')) { sfx('cancel'); return 'back'; }
    return null;
  };
  MN.List = List; // (dev/bench16.js mode=keys1028: the right column cut beside its label)
  // rows from (x, y), the right column ending at x + w; `t` blinks the cursor of a list that is not the one moving
  // (each row drawn is a place the mouse may point: the grid's players click -- HITS, gathered as the menu draws, read by Menu.update)
  var HITS = [], OWNER = null;
  List.prototype.draw = function (ctx, x, y, w, active, t, rowH, gutter) {
    rowH = rowH || 12;
    for (var r = 0; r < this.vis; r++) {
      var k = this.scroll + r, it = this.items[k]; if (!it) break;
      var yy = y + r * rowH, col = it.disabled ? C.dim : (it.color || C.white), lx = x + 8 + (gutter || 0);
      HITS.push({ list: this, k: k, owner: OWNER, x: x, y: yy - 2, w: w + 4, h: rowH });
      if (it.mark) ctx.drawImage(glyph(it.mark), x + 8, yy + 1);
      if (it.pre) text(ctx, it.pre, lx - 7, yy, it.preColor || C.gold);
      text(ctx, it.label, lx, yy, col);
      if (it.right != null) right(ctx, fit(it.right, Math.max(6, x + w - lx - DS.textWidth(String(it.label)) - 8)), x + w, yy, it.disabled ? C.dim : (it.rightColor || C.pale)); // (cut to the room beside its label, never over it -- 10-28, his OFFHAND's "explain text is overlapping")
      if (it.sub) text(ctx, it.sub, lx + 4, yy + 10, it.subColor || C.grey);
      if (k === this.i && (active || ((t >> 4) & 1) === 0)) text(ctx, '▶', x, yy, C.white);
    }
    if (this.scroll > 0) text(ctx, '▲', x + w - 5, y - 10, C.pale);
    if (this.scroll + this.vis < this.items.length) text(ctx, '▼', x + w - 5, y + this.vis * rowH - 4, C.pale);
  };
  // tabs: glyphs or words along a row; left/right steps them -- and, on a host with a mouse (the grid's), a click on one (10-21, the menus lane, Griz: "menu - no
  // reason mouse-click on the tabs shouldn't work"): drawTabs puts each tab in HITS, Menu.update leaves the one clicked here (TABCLICK), and the page's own
  // tabStep takes it as it takes the keys' steps, so each page does what it does on a step. `to`: the step each drawn tab stands for (STATUS draws its groups
  // and steps its pages). The 8-bit's host has no mouse: nothing changes there
  var TABCLICK = null;
  function tabStep(k, n, i) {
    if (TABCLICK != null) { var j = TABCLICK; TABCLICK = null; if (j >= 0 && j < n && j !== i) { sfx('cursor'); return j; } return i; }
    if (n < 2) return i; if (k.repeat('right')) { sfx('cursor'); return (i + 1) % n; } if (k.repeat('left')) { sfx('cursor'); return (i - 1 + n) % n; } return i;
  }
  function drawTabs(ctx, tabs, i, x, y, w, to) {
    var each = Math.floor(w / tabs.length);
    tabs.forEach(function (t, k) {
      var tx = x + k * each, on = k === i;
      HITS.push({ tab: to ? to[k] : k, owner: OWNER, x: tx, y: y - 2, w: each - 2, h: 14 });
      if (on) { ctx.fillStyle = '#2c3070'; ctx.fillRect(tx, y - 2, each - 2, 14); }
      var gx = tx + 2;
      if (t.glyph) { ctx.drawImage(glyph(t.glyph), gx, y); gx += 12; }
      var cw = t.count != null ? DS.textWidth(String(t.count)) + 4 : 0; // (room for the count beside the label: "METAMAGIC2" ran together, 10-17)
      if (t.label && (on || !t.glyph || each >= 40)) text(ctx, fit(t.label, each - (gx - tx) - 3 - cw), gx, y + 1, on ? C.gold : C.grey);
      if (t.count != null) right(ctx, t.count, tx + each - 4, y + 1, on ? C.pale : C.dim);
    });
  }
  // THE DESCRIPTION BOX: one box every description uses (11-05, the menus lane; Griz, 10-30: "why not build it so the current longest and forecasted longest are
  // scrollable and suddenly the overflow ones don't?", and 11-05: "it won't hurt to make that box bigger, but also have right arrow drop you into the box to scroll if
  // necessary, descriptions can get pretty long. Mousewheel on mouseover scroll also."): four lines (it was three), and a text longer than that scrolls -- the right
  // arrow (the pad's too) drops the cursor into the box, up/down scroll it, left, X or E come back; the mouse wheel scrolls it while the pointer is over it. Nothing is
  // cut, today's longest or any written later. Each page keeps its own box's place (OWNER._desc); a new row's words start at the top, the cursor back in the list.
  // A right from inside the box goes on to the page (a page with tabs steps them: right twice, the next tab -- the seat's call, his to overrule)
  var DBOX = { x: 4, y: 188, w: 248, h: 50, rows: 4, tx: 10, ty: 195, tw: 236, twS: 228 }, DLAST = null;
  MN.DBOX = DBOX;
  // the scrolling text in a box `g` ({ x, y, w, h: the box and where the mouse reads it; rows, tx, ty: the lines; tw, twS: the wrap, and the wrap with the bar }): parts
  // [[words, colour]] one after another; `key` the words that, changed, put it back at the top. The page drawing it keeps its place (OWNER._desc); the menu reads DLAST
  function scrollBox(ctx, g, parts, key) {
    var st = OWNER ? (OWNER._desc || (OWNER._desc = { key: null, off: 0, focus: false, max: 0 })) : { key: null, off: 0, focus: false, max: 0 };
    var lay = function (w) { var out = []; parts.forEach(function (p) { if (p[0]) wrap(p[0], w).forEach(function (l) { out.push([l, p[1]]); }); }); return out; };
    var ln = lay(g.tw); if (ln.length > g.rows) ln = lay(g.twS); // (room at the right for the arrows and the bar)
    var max = Math.max(0, ln.length - g.rows); key = String(key == null ? (parts[0] && parts[0][0]) || '' : key);
    if (st.key !== key) { st.key = key; st.off = 0; st.focus = false; }
    st.max = max; st.off = clamp(st.off, 0, max); st.lines = ln.map(function (l) { return l[0]; }); if (!max) st.focus = false;
    for (var i = 0; i < g.rows && st.off + i < ln.length; i++) text(ctx, ln[st.off + i][0], g.tx, g.ty + i * 10, ln[st.off + i][1]);
    if (max) {
      var ac = st.focus ? C.gold : C.pale, ty = g.y + 5, th = g.h - 10, bh = Math.max(4, Math.round(th * g.rows / ln.length)), ax = g.x + g.w - 13, ay = g.ty + (g.rows - 1) * 10;
      ctx.fillStyle = MID; ctx.fillRect(g.x + g.w - 6, ty, 1, th); // (the bar: where in the words the box stands)
      ctx.fillStyle = ac; ctx.fillRect(g.x + g.w - 7, ty + Math.round((th - bh) * st.off / max), 3, bh);
      if (st.focus) { if (st.off > 0) text(ctx, '▲', ax, g.ty, ac); if (st.off < max) text(ctx, '▼', ax, ay, ac); }
      else if (st.off < max) text(ctx, '▶', ax, ay, ((MN.T || 0) >> 4) & 1 ? C.pale : C.gold); // (more: the right arrow reads it)
    }
    DLAST = { owner: OWNER, st: st, g: g };
  }
  function descBox(ctx, s, extra, first) { // (first: a line over the words, seen before they are read on)
    win(ctx, DBOX.x, DBOX.y, DBOX.w, DBOX.h);
    scrollBox(ctx, DBOX, [[first, C.green], [s, C.tan], [extra, C.green]], s || '');
  }
  MN.descOf = function (page) { return page && page._desc || null; }; // (dev/bench16.js mode=descbox1105)
  function footer(ctx, s, y) { DS.textCenter(ctx, DS.keys ? DS.keys(s) : s, 128, y || 228, C.dim); }

  // ------------------------------------------------------------------ the menu
  function Menu(host) { this.host = host; this.t = 0; this.pages = []; this.toast = null; this.busy = false; this.closed = false; this.hits = []; this.root = new Root(this); }
  MN.open = function (host) { return new Menu(host); };
  Menu.prototype.push = function (p) { this.pages.push(p); return p; };
  Menu.prototype.pop = function () { this.pages.pop(); var p = this.top(); if (p.refresh) p.refresh(); };
  Menu.prototype.top = function () { return this.pages.length ? this.pages[this.pages.length - 1] : this.root; };
  Menu.prototype.say = function (lines, then, mid) { this.toast = { lines: [].concat(lines), then: then, mid: !!mid }; }; // (mid: in the middle of the page, a pop-up -- the level-up page's own, PickPage)
  // the toast's lines and window: at the foot of the menu, or (mid) in its middle -- Tuesday 30, his 10-31 "on the level up page, the first thing that appears at the bottom
  // ... should be centered like a pop-up" (RULED 11-05, "go with leans": the level-up page's toasts only; every other stays at the foot, over the description, its row in sight)
  Menu.prototype.toastBox = function () {
    var t = this.toast; if (!t) return null;
    var ls = []; t.lines.forEach(function (l) { ls = ls.concat(wrap(l, 214)); }); ls = ls.slice(0, 7);
    var hh = 12 + ls.length * 11;
    return { lines: ls, x: 12, y: t.mid ? Math.round((240 - hh) / 2) : 234 - hh, w: 232, h: hh };
  };
  Menu.prototype.close = function () { if (this.closed) return; this.closed = true; if (this.host.close) this.host.close(); };
  // an action that talks (a potion drunk, a spell cast): the host runs it in its own voice; the menu waits, then refreshes
  Menu.prototype.act = function (kind, args, then) {
    var self = this; this.busy = true;
    this.host.run(kind, args || {}, function (r) { self.busy = false; self.pages.forEach(function (p) { if (p.refresh) p.refresh(); }); if (then) then(r); });
  };
  Menu.prototype.update = function (k) {
    this.t++; TABCLICK = null; // (a tab clicked is taken this update or not at all)
    if (this.busy || this.closed) return;
    // the mouse (a host that has one: k.mouse = { x, y, moved, click, rclick } in the menu's own 256x240): pointing at a row of the page on top moves the
    // cursor there, a click is E on it, a right click is X
    var dsc = DLAST && DLAST.owner === this.top() && this.root.mode !== 'pick' ? DLAST.st : null, inBox = false; // (the description box the page on top drew: descBox)
    if (k.mouse && !this.toast) {
      var ms = k.mouse, top = this.root.mode === 'pick' ? null : this.top(), hit = null;
      if (top) for (var hi = this.hits.length - 1; hi >= 0; hi--) { var hh = this.hits[hi]; if (hh.owner === top && ms.x >= hh.x && ms.x < hh.x + hh.w && ms.y >= hh.y && ms.y < hh.y + hh.h) { hit = hh; break; } }
      if (hit && hit.tab != null) { if (ms.click) TABCLICK = hit.tab; } // (a tab: the page's tabStep takes it -- above)
      else if (hit && (ms.moved || ms.click) && hit.list.i !== hit.k) { hit.list.i = hit.k; hit.list.fix(); }
      // (the pointer down into the description box crosses the rows under the one it was reading, and each took the cursor: in the box, the row the cursor last rested
      // on is back, so the wheel there reads its words -- 11-05)
      this.still = ms.moved ? 0 : (this.still || 0) + 1;
      var gb = dsc && DLAST.g; inBox = !!gb && ms.x >= gb.x && ms.x < gb.x + gb.w && ms.y >= gb.y && ms.y < gb.y + gb.h;
      var rl = top && top.list;
      if (inBox && !this.inBox && this.rest && this.rest.list === rl && rl.i !== this.rest.k && this.rest.k < rl.items.length) { rl.i = this.rest.k; rl.fix(); }
      else if (rl && this.still >= 6 && !inBox) this.rest = { list: rl, k: rl.i };
      this.inBox = inBox;
      if (dsc && dsc.focus && ms.click && hit) dsc.focus = false; // (a click on a row or a tab: out of the box, and the click goes on)
      if (ms.click && hit && hit.tab == null) k = MN.keyAlso(k, 'a');
      else if (ms.rclick) k = MN.keyAlso(k, 'b');
    }
    // (a click or a right click lets a message go, as E or X does -- 10-14, Griz: "right-click as esc after confirmation click text shows (also on misclick for spell choice)")
    if (this.toast && k.mouse && (k.mouse.click || k.mouse.rclick)) k = MN.keyAlso(k, 'a');
    if (this.toast) { if (k.pressed('a') || k.pressed('b')) { sfx('confirm'); var th = this.toast.then; this.toast = null; if (th) th(); } return; }
    if (k.mouse && k.mouse.wheel && this.root.mode !== 'pick') {
      var tw = this.top();
      if (inBox && dsc.max > 0) { var o0 = dsc.off; dsc.off = clamp(dsc.off + (k.mouse.wheel > 0 ? 1 : -1), 0, dsc.max); if (dsc.off !== o0) sfx('cursor'); } // (over the box: its words, 11-05)
      else if (tw && tw.list && tw.list.wheel) tw.list.wheel(k.mouse.wheel > 0 ? 1 : -1); // (the wheel scrolls the page's rows, 10-14)
    }
    // the party panel when it asks WHO (EQUIP WHOM?, WHO CASTS?): the mouse over a card points at it, a click is E, the wheel walks the party (10-17, Griz: "mouse
    // stops working on 'menu' after you click equip (have to keyboard - need mousewheel through party")
    if (k.mouse && !this.toast && this.root.mode === 'pick' && this.root.pick) {
      var rt = this.root, pm = k.mouse, prow = rt.rows(rt.pick.guests), ly = rt.lay(prow), pr = Math.floor((pm.y - 10) / ly.h), p0 = rt.pi;
      if (pm.wheel) rt.pi = clamp(rt.pi + (pm.wheel > 0 ? 1 : -1), 0, prow.length - 1);
      else if (pm.x >= 2 && pm.x < 182 && pm.y >= 10 && pr >= 0 && pr < ly.per && prow[rt.ps + pr]) { if (pm.moved || pm.click) rt.pi = rt.ps + pr; if (pm.click) k = MN.keyAlso(k, 'a'); }
      if (rt.pi !== p0) { sfx('cursor'); if (rt.pi < rt.ps) rt.ps = rt.pi; if (rt.pi >= rt.ps + ly.per) rt.ps = rt.pi - ly.per + 1; }
    }
    if (this.root.mode === 'pick') { this.root.update(k); return; } // (the cursor kicked into the panel, over whatever page asked)
    // the description box's keys (descBox, 11-05): in it, up/down scroll, left, X or E come back, a fresh right goes on to the page; out of it, a right on words
    // longer than the box drops the cursor in
    if (dsc && dsc.focus) {
      if (k.repeat('down') && dsc.off < dsc.max) { dsc.off++; sfx('cursor'); }
      if (k.repeat('up') && dsc.off > 0) { dsc.off--; sfx('cursor'); }
      if (k.pressed('a') || k.pressed('b') || k.pressed('left')) { dsc.focus = false; sfx('cancel'); return; }
      if (!k.pressed('right')) return;
      dsc.focus = false;
    } else if (dsc && dsc.max > 0 && k.pressed('right')) { dsc.focus = true; sfx('cursor'); return; }
    this.top().update(k);
  };
  // a key pressed as well as what the host's keys say (the mouse's click as E)
  MN.keyAlso = function (k, b) { return { pressed: function (x) { return x === b || k.pressed(x); }, repeat: function (x) { return x === b || k.repeat(x); } }; };
  Menu.prototype.draw = function (ctx) {
    var self = this;
    HITS = []; OWNER = this.root; DLAST = null; MN.T = this.t;
    this.root.draw(ctx);
    this.pages.forEach(function (p) { OWNER = p; p.draw(ctx, p === self.top() && self.root.mode !== 'pick'); });
    OWNER = null; this.hits = HITS;
    if (this.root.mode === 'pick' && this.pages.length) this.root.drawPick(ctx);
    var tb = this.toastBox();
    if (tb) {
      win(ctx, tb.x, tb.y, tb.w, tb.h);
      tb.lines.forEach(function (l, i) { text(ctx, l, tb.x + 8, tb.y + 7 + i * 11, C.white); });
    }
  };

  // ------------------------------------------------------------------ the party panel, and the root
  var ENTRIES = [['ITEMS', 'items'], ['GEAR', 'gear'], ['MAGIC', 'magic'], ['SKILLS', 'skills'], ['EQUIP', 'equip'], ['STATUS', 'status'], ['ORDER', 'order'], ['JOURNAL', 'journal'], ['SAVE', 'save'], ['OPTIONS', 'options'], ['CREDITS', 'credits'], ['EXIT', 'exit']];
  // NOTES after SAVE for a host that keeps notes (the second game's: deep16/js/house.js H.notes, 10-28, Griz: "build the notes button in"); the first game has none
  // and WAIT after them on a floor whose host keeps the hour (the second game's Silverton: deep16/js/hours.js H16.wait, 10-28, Griz: "1 - I'm onboard", the lane's WAIT to the next bell)
  function entriesOf(host) { var e = host.notes ? ENTRIES.slice(0, 9).concat([['NOTES', 'notes']], ENTRIES.slice(9)) : ENTRIES; if (host.wait) { var k = e.map(function (x) { return x[1]; }).indexOf(host.notes ? 'notes' : 'save') + 1; e = e.slice(0, k).concat([['WAIT', 'wait']], e.slice(k)); } return e; }
  function Root(m) {
    this.m = m; this.mode = 'cmd'; this.pick = null; this.pi = 0; this.ps = 0; this.entries = entriesOf(m.host);
    this.cmds = new List({ visible: this.entries.length, index: m.host.fight ? 4 : 0 }); // (in a fight the cursor starts on EQUIP)
    this.refresh();
  }
  // the ring's own list in a fight whose host has one (the grid's: deep16/js/ui.js gridHost fight.ring -- items, spells, skills for the hero whose turn it is), or null
  function ringOf(m, kind) { var f = m.host.fight; return f && f.ring ? f.ring(kind) : null; }
  // a lit row's colour in the grid's fight, by what it costs (10-07, Griz: "can we color the actions actually available by their cost, bonus blue, action yellow and say
  // something like that there?"): the action yellow, the bonus action the turn bar's blue (its B pip), what is free white
  var COSTC = { A: C.gold, B: '#3CBCFC' };
  function costCol(c) { return COSTC[c] || C.white; }
  function costKey(ctx, x, y) { x += text(ctx, 'action', x, y, COSTC.A) + 5; x += text(ctx, 'bonus', x, y, COSTC.B) + 5; text(ctx, 'free', x, y, C.white); } // (the legend)
  function ringPick(m, kind, e) { m.host.fight.pick(kind, e); m.close(); } // (the pick to the ring's own flow -- the aim, the tool, the command -- and back to the turn)
  Root.prototype.refresh = function () {
    var host = this.m.host, fight = !!host.fight, party = host.party(), ring = fight && !!host.fight.ring;
    this.cmds.set(this.entries.map(function (e) {
      var off = (e[1] === 'order' && (fight || party.length < 2)) || (e[1] === 'save' && (fight || !host.canSave())) || (e[1] === 'journal' && !host.journal) || ((e[1] === 'equip' || (ring && (e[1] === 'magic' || e[1] === 'skills'))) && fight && !host.fight.hero);
      return { label: e[0], value: e[1], disabled: off };
    }));
  };
  Root.prototype.rows = function (guests) { var host = this.m.host, rows = host.party().slice(); return guests && host.guests ? rows.concat(host.guests()) : rows; };
  // the panel's rows: four at 40 px, as the story's party of four with its guests below (▼); a party of five or six -- the Pocket DM's seats -- has them all in the
  // panel at once, closer (11-26, Griz on the Pocket DM's camp: "Can't see 5th party member in camp party menu"); past six, six and the arrows. { per, h }
  Root.prototype.lay = function (rows) { var np = this.m.host.party().length, per = np > 4 ? Math.min(6, Math.max(np, rows ? rows.length : np)) : 4; return { per: per, h: per > 4 ? Math.floor(164 / per) : 40 }; };
  // kick the cursor into the panel: o { title, sub, guests, ok(h) -> true | why, then(h), back() }. One hero, no asking
  Root.prototype.choose = function (o) {
    var rows = this.rows(o.guests), oks = rows.filter(function (h) { return o.ok(h) === true; });
    if (!oks.length) { var why = rows.length && o.ok(rows[0]); sfx('error'); this.m.say(typeof why === 'string' ? why : 'No one can.'); return; }
    if (rows.length === 1) { o.then(rows[0]); return; }
    var per = this.lay(rows).per; this.pick = o; this.mode = 'pick'; this.pi = rows.indexOf(oks[0]); this.ps = clamp(this.pi - per + 1, 0, Math.max(0, rows.length - per));
  };
  Root.prototype.update = function (k) {
    var m = this.m;
    if (this.mode === 'pick') {
      var rows = this.rows(this.pick.guests), n = rows.length, old = this.pi;
      if (k.repeat('down')) this.pi = (this.pi + 1) % n;
      if (k.repeat('up')) this.pi = (this.pi - 1 + n) % n;
      var perP = this.lay(rows).per;
      if (old !== this.pi) { sfx('cursor'); if (this.pi < this.ps) this.ps = this.pi; if (this.pi >= this.ps + perP) this.ps = this.pi - perP + 1; }
      if (k.pressed('a')) {
        var h = rows[this.pi], ok = this.pick.ok(h);
        if (ok !== true) { sfx('error'); if (typeof ok === 'string') m.say(ok); return; }
        sfx('confirm'); var p = this.pick; this.mode = 'cmd'; this.pick = null; this.ps = 0; p.then(h);
      } else if (k.pressed('b')) { sfx('cancel'); var p2 = this.pick; this.mode = 'cmd'; this.pick = null; this.ps = 0; if (p2.back) p2.back(); }
      return;
    }
    if (k.pressed('menu')) { sfx('cancel'); m.close(); return; }
    var r = this.cmds.update(k);
    if (r === 'back') { m.close(); return; }
    if (r === 'pick') this.go(this.cmds.cur().value);
  };
  Root.prototype.go = function (v) {
    var m = this.m, host = m.host, self = this;
    if (v === 'items') m.push(new ItemsPage(m));
    if (v === 'gear') m.push(new GearPage(m));
    // (a fight with the ring's lists -- the grid's: MAGIC and SKILLS are the one whose turn it is, as EQUIP is; 10-07, his find: "doesn't work for items, skills, or magic")
    var ringH = host.fight && host.fight.ring ? host.fight.hero : null;
    if (v === 'magic' && ringH) { if (ringOf(m, 'spells').length) m.push(new MagicPage(m, ringH)); else { sfx('error'); m.say(ringH.name + ' casts no spells.'); } }
    else if (v === 'magic') this.choose({ title: 'WHO CASTS?', ok: function (h) { return bookOf(h).length ? true : h.name + ' casts no spells.'; }, then: function (h) { m.push(new MagicPage(m, h)); } });
    if (v === 'skills' && ringH) { if (ringOf(m, 'skills').length) m.push(new SkillsPage(m, ringH)); else { sfx('error'); m.say(ringH.name + ' has nothing to use here.'); } }
    else if (v === 'skills') this.choose({ title: 'WHOSE SKILLS?', ok: function (h) { return skillsOf(h).length ? true : h.name + ' has nothing to use here.'; }, then: function (h) { m.push(new SkillsPage(m, h)); } });
    if (v === 'equip') {
      // (a host whose fight equips its own way -- the grid's: the weapons in the pack and the shield, each costing the action, battle.js gearOptions /
      // swapGear -- lists those, each with what it costs or why not, and the change ends the menu: back to the turn)
      // (the same EQUIP page in both games -- Griz, 10-06, the two side by side: "why is not same?" -- the grid's choices behind its slot rows)
      if (host.fight) m.push(new EquipPage(m, host.fight.hero));
      else this.choose({ title: 'EQUIP WHOM?', ok: function () { return true; }, then: function (h) { m.push(new EquipPage(m, h)); } });
    }
    if (v === 'status') this.choose({ title: 'WHOSE STATUS?', guests: true, ok: function () { return true; }, then: function (h) { m.push(new StatusPage(m, h)); } });
    if (v === 'order') { if (host.order) { m.close(); host.order(); } else m.push(new OrderPage(m)); } // (a host that sets the order on its own floor -- the grid's party token, deep16/js/roam.js: they pop out round the leader)
    if (v === 'journal') m.push(new JournalPage(m));
    if (v === 'save') m.act('save');
    if (v === 'notes') { m.close(); host.notes(); }
    if (v === 'wait') { m.close(); host.wait(); }
    if (v === 'options') m.push(new OptionsPage(m));
    if (v === 'credits') m.push(new CreditsPage(m));
    if (v === 'exit') m.push(new ExitPage(m));
    self.refresh();
  };
  Root.prototype.drawPanel = function (ctx) {
    var m = this.m, host = m.host, picking = this.mode === 'pick', rows = this.rows(picking ? this.pick.guests : false), ps = picking ? this.ps : 0, np = host.party().length, R0 = R();
    var ly = this.lay(rows), tight = ly.h < 40; // (five or six: every row in the panel, its three lines closer and the figure cut at the row's foot -- Root.lay, 11-26)
    win(ctx, 2, 4, 180, 170);
    for (var r = 0; r < ly.per; r++) {
      var k = ps + r, h = rows[k]; if (!h) break;
      var y = 10 + r * ly.h, ok = !picking || this.pick.ok(h) === true, guest = k >= np, y1 = y + (tight ? 1 : 2), y2 = y + (tight ? 10 : 13), y3 = y + (tight ? 19 : 22);
      var spr = null; try { spr = host.walker && host.walker(h); } catch (e) { spr = null; }
      if (spr && tight) { ctx.save(); ctx.beginPath(); ctx.rect(4, y, 26, ly.h - 1); ctx.clip(); }
      if (spr) drawFace(ctx, spr, 10, y + (tight ? 1 : 4), spr.width, spr.height, lookOf(host, h, m.t), m.t); // (the grid's tint for what is on the hero, 11-24: drawFace below)
      if (spr && tight) ctx.restore();
      text(ctx, h.name, 32, y1, ok ? C.gold : C.dim);
      text(ctx, clsName(h) + ' ' + h.lvl, 96, y1, ok ? C.pale : C.dim);
      var col = h.ko ? C.grey : h.hp < h.maxhp / 4 ? C.red : C.white;
      text(ctx, (h.ko ? 'KO  ' : 'HP ') + Math.max(0, h.hp) + '/' + h.maxhp, 32, y2, ok ? col : C.dim);
      bar(ctx, 32, y3, 80, h.hp / h.maxhp, h.ko ? C.grey : C.hp);
      if (h.slotsMax && h.slotsMax.length) { // (three levels of n/m ran past the panel: then the slots left alone)
        var sl = 'Slots ' + (h.slots || []).map(function (n, q) { return n + '/' + h.slotsMax[q]; }).join(' ');
        if (DS.textWidth(sl) > 80) sl = 'Slots ' + (h.slots || []).join(' ');
        text(ctx, fit(sl, 82), 96, y2, ok ? C.magic : C.dim);
      }
      if (guest) text(ctx, 'GUEST', 120, y3, C.cyan);
      else { var nx = R0.nextXP(h); text(ctx, nx ? 'Next ' + (nx - h.xp) : 'MAX LEVEL', 120, y3, C.dim); }
      if (picking && k === this.pi) text(ctx, '▶', 4, y + (tight ? 6 : 8), ((m.t >> 3) & 1) ? C.white : C.gold);
    }
    var more = picking ? rows.length > ps + ly.per : !!(host.guests && host.guests().length);
    if (more) text(ctx, picking ? '▼' : '▼ GUESTS', picking ? 170 : 128, 164, C.cyan);
    if (picking && ps > 0) text(ctx, '▲', 170, 6, C.cyan);
  };
  Root.prototype.drawPick = function (ctx) {
    this.drawPanel(ctx);
    var ls = wrap(this.pick.title || 'WHO?', 56).concat(this.pick.sub ? wrap(this.pick.sub, 56) : []);
    win(ctx, 184, 4, 70, 14 + ls.length * 10);
    ls.forEach(function (l, i) { text(ctx, l, 191, 11 + i * 10, i < 1 ? C.gold : C.pale); });
  };
  Root.prototype.draw = function (ctx) {
    var m = this.m, host = m.host;
    this.drawPanel(ctx);
    win(ctx, 184, 4, 70, 160);
    this.cmds.draw(ctx, 190, 11, 58, this.mode === 'cmd' && !m.pages.length, m.t, this.entries.length > 13 ? 10 : this.entries.length > 12 ? 11 : 12); // (thirteen rows fit the window at 11, fourteen at 10)
    if (this.mode === 'pick' && !m.pages.length) {
      var ls = wrap(this.pick.title || 'WHO?', 56); win(ctx, 184, 166, 70, 14 + ls.length * 10);
      ls.forEach(function (l, i) { text(ctx, l, 191, 173 + i * 10, C.gold); });
    }
    var inf = host.info ? host.info() : {};
    win(ctx, 2, 176, 180, 60);
    if (inf.silver != null) text(ctx, '◆ ' + inf.silver + ' sp', 12, 184, C.white);
    if (inf.renown != null) text(ctx, '★ Renown ' + inf.renown, 96, 184, C.gold);
    text(ctx, fit(inf.place || '', 160), 12, 198, C.pale);
    if (inf.time != null) text(ctx, 'Time ' + inf.time, 12, 210, C.grey);
    if (inf.steps != null) text(ctx, 'Steps ' + inf.steps, 96, 210, C.grey);
    if (host.journal) text(ctx, fit(inf.pin ? '◆ ' + inf.pin : 'Pin a quest in JOURNAL', 162), 12, 222, inf.pin ? C.gold : C.dim);
    if (host.fight) {
      win(ctx, 184, 196, 70, 40);
      // (the grid's: what can be done now is lit in its cost's colour, and the box says which is which -- 10-07, Griz: "bonus blue, action yellow and say something like that there")
      if (host.fight.ring && host.fight.hero) { text(ctx, 'Can do now:', 190, 203, C.pale); text(ctx, 'action', 190, 213, COSTC.A); text(ctx, 'free', 222, 213, C.white); text(ctx, 'bonus action', 190, 223, COSTC.B); }
      else wrap(host.fight.ring ? 'A look only: no hero\'s turn.' : host.fight.acted ? 'Action spent: look, no changes.' : 'In a fight: weapon and shield before acting.', 58).slice(0, 3).forEach(function (l, i) { text(ctx, l, 190, 203 + i * 10, C.gold); });
    }
  };

  // ------------------------------------------------------------------ ITEMS: tabs by kind (his: consumables, utility -- the gear a fight can use -- components, quest)
  var ITEM_TABS = [{ label: 'USE', glyph: 'flask' }, { label: 'TOOLS', glyph: 'torch' }, { label: 'PARTS', glyph: 'leaf' }, { label: 'QUEST', glyph: 'key' }];
  function itemTab(it) {
    if (!it) return -1;
    if (it.kind === 'key') return 3;
    if (it.kind === 'part') return 2;
    if (it.kind === 'tool') return 1;
    if (it.kind === 'use') return /^(light|damage|rest|ward)$/.test(it.use && it.use.effect) ? 1 : 0;
    return -1; // (what is worn or wielded, and the ammunition: GEAR)
  }
  MN.itemTab = itemTab;
  function ItemsPage(m) { this.m = m; this.list = new List({ visible: 12 }); this.tab = 0; var self = this, pack = m.host.pack(); for (var t = 0; t < 4; t++) if (pack.some(function (s) { return itemTab(item(s.id)) === t; })) { this.tab = t; break; } this.refresh(); }
  // the ring's entry for a thing in the pack (the grid's ITEM list: battle.js itemList -- its ok and its why), or null
  function ringItem(m, id) { var l = ringOf(m, 'items'); return l ? l.filter(function (e) { return e.id === id; })[0] || null : null; }
  ItemsPage.prototype.refresh = function () {
    var host = this.m.host, self = this, pack = host.pack(), ring = !!ringOf(this.m, 'items');
    this.counts = [0, 1, 2, 3].map(function (t) { return pack.filter(function (s) { return itemTab(item(s.id)) === t; }).length; });
    this.list.set(pack.filter(function (s) { return itemTab(item(s.id)) === self.tab; }).map(function (s) {
      var it = item(s.id), why = host.whyNot ? host.whyNot(s.id, null) : '', re = ring ? ringItem(self.m, s.id) : null, now = ring ? !!(re && re.ok) : null;
      // (in a fight on the grid, what the turn's action economy lets the hero use now is lit, the rest grey: Griz, 10-06, "colored or greyed out by action economy" --
      // lit as the ring's ITEM lights it since 10-07: a torch wants a free hand, the rope a face to climb)
      return { label: fit(it.name, 168), right: 'x' + s.n, value: s.id, color: ring ? (now ? costCol(re.cost) : C.dim) : it.kind === 'key' ? C.gold : why || now === false ? C.dim : null, rightColor: ring && now ? costCol(re.cost) : null, mark: (it.use && it.use.battle) || s.id === 'rope' ? 'fight' : null }; // (the rope: the grid's THE ROPE, in a fight) // (the grid: lit in its cost's colour, 10-07)
    }));
  };
  ItemsPage.prototype.update = function (k) {
    var t = tabStep(k, 4, this.tab); if (t !== this.tab) { this.tab = t; this.list.i = 0; this.refresh(); }
    var r = this.list.update(k);
    if (r === 'back') { this.m.pop(); return; }
    if (r === 'pick') this.use(this.list.cur().value);
  };
  ItemsPage.prototype.use = function (id) {
    var m = this.m, host = m.host, it = item(id), u = it.use, self = this;
    // (the grid: the pick goes to the ring's ITEM -- drunk, lit, or aimed on the floor as the ring aims it -- 10-07, the menus lane §2.1, Griz: "using items from there")
    if (host.fight && host.fight.ring) { var re = ringItem(m, id); if (re && re.ok) { ringPick(m, 'items', re); return; } sfx('error'); m.say([it.name + ': ' + (re ? (re.why || 'not now') + '.' : (it.desc || '') + (u && u.battle ? '' : ' Not for a fight.'))]); return; }
    if (host.fight) { m.say([it.name + ': ' + (it.desc || '')].concat(u && u.battle ? ['In a fight, use it from the fight\'s ITEM.'] : [])); return; }
    if (!u || !u.field) { m.say([it.name + ': ' + (it.desc || 'Nothing to do with it here.')].concat(u && u.battle ? ['It is for a fight.'] : [])); return; }
    if (u.target === 'party') { m.act('item', { id: id }); return; }
    if (u.effect === 'learn') { var lw = host.whyNot(id, null); if (lw) { m.say(lw); return; } }
    m.root.choose({ title: u.effect === 'learn' ? 'WHO COPIES IT?' : u.effect === 'light' ? 'WHO CARRIES IT?' : 'USE ON WHOM?', sub: it.name,
      ok: function (h) {
        if (u.effect === 'learn') { var w = host.whyNot(id, h); return w || true; }
        if (u.target === 'revive') return h.ko ? true : h.name + ' is not down.';
        if (u.effect === 'heal') return h.hp < h.maxhp ? true : h.name + ' is unhurt.';
        if (u.effect === 'cure') { var cc = h.conds || {}; return cc.poisoned || cc.paralyzed || cc.blinded || cc.deafened ? true : h.name + ' has nothing to cure.'; } // (the Elixir of Health in the field: 10-13)
        return h.ko ? h.name + ' is down.' : true;
      },
      then: function (h) { m.act('item', { id: id, h: h }, function () { self.refresh(); }); } });
  };
  ItemsPage.prototype.draw = function (ctx, active) {
    var self = this;
    win(ctx, 2, 2, 252, 184);
    drawTabs(ctx, ITEM_TABS.map(function (t, i) { return { label: t.label, glyph: t.glyph, count: self.counts[i] }; }), this.tab, 8, 9, 240);
    if (!this.list.items.length) text(ctx, 'Nothing of this kind.', 24, 32, C.grey);
    this.list.draw(ctx, 10, 30, 234, active, this.m.t, 12, 9);
    var cur = this.list.cur(), it = cur && item(cur.value);
    var ring = !!ringOf(this.m, 'items'), re = it && ring ? ringItem(this.m, cur.value) : null;
    if (it) { var why = this.m.host.whyNot ? this.m.host.whyNot(cur.value, null) : ''; descBox(ctx, it.desc || '', why || (re ? (re.ok ? 'E: use it now.' : 'Not now: ' + (re.why || 'not now') + '.') : it.use && it.use.battle ? 'Usable in a fight.' : '')); }
    else descBox(ctx, '◀ ▶ the kinds   ' + (this.m.host.fight && !ring ? 'a look only, in a fight' : 'E: use'));
  };

  // ------------------------------------------------------------------ GEAR: to look at, tabs by kind; equipping is EQUIP's
  var GEAR_TABS = [{ label: 'WEAPONS', glyph: 'sword', kinds: ['weapon'] }, { label: 'ARMOR', glyph: 'armor', kinds: ['armor'] }, { label: 'OFFHAND', glyph: 'shield', kinds: ['shield'], off: true }, // (OFFHAND, RULED 10-15: the shields, the weapons worn in the off hand, the lights -- R.offhandOf)
    { label: 'RINGS', glyph: 'ring', kinds: ['ring'] }, { label: 'CLOAKS', glyph: 'cloak', kinds: ['cloak'] }, { label: 'MISC', glyph: 'boot', kinds: ['worn'] }, { label: 'AMMO', glyph: 'arrow', kinds: ['ammo'] }];
  function GearPage(m) { this.m = m; this.tab = 0; this.list = new List({ visible: 12 }); this.refresh(); }
  GearPage.prototype.refresh = function () {
    var host = this.m.host, tab = GEAR_TABS[this.tab], rows = [];
    host.pack().forEach(function (s) { var it = item(s.id); if (it && tab.kinds.indexOf(it.kind) >= 0) rows.push({ label: fit(it.name, 150), right: 'x' + s.n, value: s.id }); });
    if (tab.off) packLights(host).forEach(function (s) { var it = item(s.id); rows.push({ label: fit(it.name, 150), right: 'x' + s.n, value: s.id, light: true }); });
    if (tab.off) host.party().forEach(function (h) {
      var ow = h.equip && h.equip.offhand && item(h.equip.offhand), lt = host.light ? host.light(h) : null;
      if (ow) rows.push({ label: fit(ow.name, 150), right: 'off hand: ' + h.name, value: h.equip.offhand, who: h, slot: 'offhand' });
      if (lt) rows.push({ label: fit(lt.name, 150), right: 'lit: ' + h.name, value: lt.id, who: h, slot: 'offhand', light: true });
    });
    host.party().forEach(function (h) { Object.keys(h.equip || {}).forEach(function (sl) { var it = item(h.equip[sl]); if (sl !== 'torch' && it && tab.kinds.indexOf(it.kind) >= 0) rows.push({ label: fit(it.name, 150), right: 'on ' + h.name, value: h.equip[sl], who: h, slot: offSlot(sl), color: C.pale, rightColor: C.gold }); }); });
    this.list.set(rows);
  };
  // E on a row, out of a fight (Griz, 10-06: "when I see the Quarterstaff is on Ly click doesn't kick me into the equip tab with lymen selected" -- "(when out
  // of combat)"): a thing worn opens EQUIP on its wearer at its place; a thing in the pack kicks the cursor into the panel for who wears it, then its place
  // and the list of what goes there, the thing under the cursor
  GearPage.prototype.update = function (k) {
    var t = tabStep(k, GEAR_TABS.length, this.tab); if (t !== this.tab) { this.tab = t; this.list.i = 0; this.refresh(); }
    var r = this.list.update(k), m = this.m, host = m.host;
    if (r === 'back') { m.pop(); return; }
    if (r !== 'pick') return;
    var row = this.list.cur(), it = item(row.value);
    if (host.fight) { m.say([it.name + ': ' + (it.desc || '')].concat(['In a fight, EQUIP is the one whose turn it is.'])); return; }
    if (row.who) { m.push(new EquipPage(m, row.who, row.slot)); return; }
    if (it.kind === 'ammo') { m.say(it.name + ': ' + (it.desc || '') + ' It goes with the bow or crossbow that shoots it.'); return; }
    m.root.choose({ title: row.light ? 'WHO CARRIES IT?' : 'WHO WEARS IT?', sub: it.name, ok: function (h) { return row.light || R().canEquip(h, it) ? true : h.name + ' can\'t use it.'; },
      then: function (h) { var slot = row.light ? 'offhand' : offSlot(R().slotFor(h, it)), ep = m.push(new EquipPage(m, h, slot)), cp = m.push(new CandPage(m, h, slot, ep)); cp.list.i = Math.max(0, cp.list.items.map(function (x) { return x.value; }).indexOf(row.value)); cp.list.fix(); } });
  };
  // a weapon's dice, range and properties ahead of its words, unless its words already lead with them (the plain SRD weapons do; the story's and the +1s
  // said only words: 11-08, his note on the gear page)
  function gearDesc(it) {
    var d = it.desc || '', w = it.weapon; if (!w || !w.dmg || /^\d+d\d+/.test(d)) return d;
    var props = (w.props || []).filter(function (p) { return p !== 'ranged' && p !== 'versatile'; }).map(function (p, i) { return i ? p : p.charAt(0).toUpperCase() + p.slice(1); });
    var head = w.dmg + ' ' + (w.type || '') + (w.versatile ? ' (' + w.versatile + ' two-handed)' : '') + (w.range ? ', ranged (' + w.range[0] + '/' + w.range[1] + ' ft)' : '') + '.'
      + (props.length ? ' ' + props.join(', ') + '.' : '') + (w.bonus && !/\+\d+ to hit/.test(d) ? ' +' + w.bonus + ' to hit and damage.' : '');
    return d ? head + ' ' + d : head;
  }
  MN.gearDesc = gearDesc; // (dev/bench16.js mode=records1108)
  GearPage.prototype.draw = function (ctx, active) {
    var self = this, host = this.m.host;
    win(ctx, 2, 2, 252, 184);
    drawTabs(ctx, GEAR_TABS.map(function (t, i) { return { label: i === self.tab ? t.label : '', glyph: t.glyph }; }), this.tab, 8, 9, 240);
    if (!this.list.items.length) text(ctx, 'None in the pack, none worn.', 24, 32, C.grey);
    this.list.draw(ctx, 10, 30, 234, active, this.m.t);
    var cur = this.list.cur(), it = cur && item(cur.value);
    if (it) {
      var who = host.party().filter(function (h) { return R().canEquip(h, it); }).map(function (h) { return h.name; });
      descBox(ctx, gearDesc(it), (it.attune ? 'Wants a bond (attunement). ' : '') + (who.length === host.party().length ? '' : who.length ? 'For ' + who.join(', ') + '.' : 'No one here can use it.'));
    } else descBox(ctx, '◀ ▶ the kinds.');
    if (it && !host.fight) footer(ctx, cur.who ? 'E: ' + cur.who.name + '\'s EQUIP' : 'E: who wears it', 174);
  };

  // ------------------------------------------------------------------ spells: what a hero has to cast from, and their colours
  // (his: "rituals/component spells and 'travel buffs' (mage armor, aid, etc?) colored differently - battle ones would be greyed out")
  function bookOf(h) {
    var R0 = R(), ids = (h.known || []).slice();
    if (h.cls === 'paladin' && R0.PALADIN_SPELLS && R0.maxSlotLevel(h) > 0) ids = ids.concat(R0.PALADIN_SPELLS.filter(function (id) { var sp = spell(id); return sp && sp.level <= R0.maxSlotLevel(h); }));
    if (R0.oathSpells) ids = ids.concat(R0.oathSpells(h));
    return ids.filter(function (id, i, a) { return spell(id) && a.indexOf(id) === i; });
  }
  function spellCat(sp) { if (sp.ritual) return 'ritual'; if (sp.kind === 'rest' || sp.component) return 'rest'; if (sp.field && sp.buff) return 'lasting'; if (sp.field) return 'field'; return 'battle'; }
  var CAT = { ritual: { c: C.green, w: 'ritual' }, rest: { c: C.orange, w: 'rest' }, lasting: { c: C.magic, w: 'lasting' }, field: { c: C.white, w: 'field' }, battle: { c: C.pale, w: 'fight' } };
  MN.spellCat = spellCat; MN.MagicPage = MagicPage; // (dev/bench16.js mode=fieldrest1223 draws it)
  // readied today: one who prepares, the day's and the always-ready; anyone else, all he knows
  function readied(h, id) { if (!h.prepared) return true; return R().castable(h, 'field').concat(R().castable(h, 'battle')).indexOf(id) >= 0; }
  function levelsOf(h) { var ls = []; bookOf(h).forEach(function (id) { var lv = spell(id).level || 0; if (ls.indexOf(lv) < 0) ls.push(lv); }); return ls.sort(function (a, b) { return a - b; }); }
  function lvWord(lv) { return lv === 0 ? 'CANTRIPS' : ['', '1ST', '2ND', '3RD', '4TH', '5TH', '6TH', '7TH', '8TH', '9TH'][lv] + ' LEVEL'; }
  function legend(ctx, y) { var x = 10; ['ritual', 'rest', 'lasting', 'field', 'battle'].forEach(function (k) { text(ctx, CAT[k].w, x, y, CAT[k].c); x += DS.textWidth(CAT[k].w) + 9; }); }

  // ------------------------------------------------------------------ MAGIC: the caster from the panel, a tab per level
  // (in a fight with the ring's lists -- the grid's -- the page is the ring's SPELLS for the one whose turn it is, a tab a level: each lit as the ring lights it, its why
  // when not, and E on it is the ring's own aim at the slot the ring starts at; 10-07, his find on the grid's menu, "doesn't work for ... magic")
  function MagicPage(m, h) {
    this.m = m; this.h = h; this.ring = ringOf(m, 'spells'); this.tab = 0; this.list = new List({ visible: 10 });
    this.levels = this.ring ? this.ring.map(function (e) { return e.level || 0; }).filter(function (lv, i, a) { return a.indexOf(lv) === i; }).sort(function (a, b) { return a - b; }) : levelsOf(h);
    if (this.ring) { var self = this; this.ring.some(function (e) { if (e.ok) { self.tab = self.levels.indexOf(e.level || 0); return true; } return false; }); } // (the first tab with something to cast)
    this.refresh();
    if (this.ring) { var f = 0; this.list.items.some(function (x, i) { if (!x.disabled) { f = i; return true; } return false; }); this.list.i = f; this.list.fix(); }
  }
  MagicPage.prototype.refresh = function () {
    if (this.ring) {
      var lvR = this.levels[this.tab]; this.ring = ringOf(this.m, 'spells');
      this.list.set(this.ring.filter(function (e) { return (e.level || 0) === lvR; }).map(function (e) {
        var sp8 = spell(e.id), cc = costCol((e.g && e.g.time) || 'A'), rt = !e.level ? 'at will' : e.levels && e.levels.length ? 'L' + e.slot : 'no slot'; // (lit by its cost: a bonus-action spell blue, 10-07)
        return { label: fit(e.name, 150), right: rt, value: e, id: e.id, ready: true, ring: true, color: cc, disabled: !e.ok, rightColor: cc, desc: (sp8 && sp8.desc) || (e.sp && e.sp.desc) || '' };
      }));
      return;
    }
    var h = this.h, R0 = R(), fight = !!this.m.host.fight, lv = this.levels[this.tab], field = R0.castable(h, 'field');
    this.list.set(bookOf(h).filter(function (id) { return (spell(id).level || 0) === lv; }).map(function (id) {
      var sp = spell(id), cat = spellCat(sp), ready = readied(h, id), slot = sp.level && !sp.ritual ? R0.lowestSlot(h, sp.level) : 0;
      var can = !fight && !h.ko && sp.field && field.indexOf(id) >= 0 && (!sp.level || sp.ritual || slot) && sp.level <= Math.max(0, R0.maxSlotLevel(h));
      var rt = !sp.field ? 'fight' : sp.ritual ? 'ritual' : !sp.level ? 'at will' : slot ? 'L' + slot : 'no slot';
      return { label: fit(sp.name, 150), pre: h.prepared && ready ? '*' : null, right: rt, value: sp, id: id, ready: ready, color: CAT[cat].c, disabled: !can, rightColor: CAT[cat].c };
    }));
  };
  MagicPage.prototype.update = function (k) {
    var t = tabStep(k, this.levels.length, this.tab); if (t !== this.tab) { this.tab = t; this.list.i = 0; this.refresh(); if (this.ring) { var f = 0; this.list.items.some(function (x, i) { if (!x.disabled) { f = i; return true; } return false; }); this.list.i = f; this.list.fix(); } } // (the ring's: the first that can be cast)
    var r = this.list.update(k), m = this.m, h = this.h, self = this;
    if (r === 'back') { m.pop(); return; }
    if (r === 'refused' && this.ring) { var cR = this.list.cur().value; m.say(cR.name + ': ' + (cR.why || 'not now') + '.'); return; }
    if (r === 'pick' && this.ring) { ringPick(m, 'spells', this.list.cur().value); return; }
    if (r === 'refused') { var c0 = this.list.cur(), sp0 = c0.value; m.say(m.host.fight ? 'In a fight, cast from the fight\'s MAGIC.' : !sp0.field ? sp0.name + ' is for a fight.' : !c0.ready ? sp0.name + ' is not prepared today.' : h.ko ? h.name + ' is down.' : sp0.level > R().maxSlotLevel(h) ? 'Not yet: no slot of its level.' : 'No slot left for it.'); return; }
    if (r === 'pick') {
      var sp = this.list.cur().value;
      // a spell on one of the party: the cursor to the panel (Mage Armor on the unarmoured, a heal on the hurt, the fallen too)
      if (sp.kind === 'heal' || sp.kind === 'cure' || sp.kind === 'revive' || (sp.kind === 'buff' && sp.target !== 'allies' && sp.buff !== 'aid')) {
        var ma = sp.buff === 'mageArmor';
        m.root.choose({ title: sp.kind === 'revive' ? 'WHO COMES BACK?' : 'ON WHOM?', sub: sp.name, ok: function (x) { if (sp.kind === 'revive') return x.ko ? true : x.name + ' is not down.'; if (ma && R().armored(x)) return x.name + ' wears armor.'; if (sp.kind === 'heal') return x.hp < x.maxhp ? true : x.name + ' is unhurt.'; return x.ko ? x.name + ' is down.' : true; },
          then: function (x) { m.act('cast', { h: h, sp: sp, t: x }, function () { self.refresh(); }); } });
        return;
      }
      // the Light on whose gear (SRD 5.1: "You touch one object"): the cursor to the panel, a card clicked -- on a host whose field lays it on someone (the second game's: THE
      // WORLD's and a floor's, 10-28, Griz: "it doesn't seem to choose a target"); the first game's Light is a line, cast at once
      if (this.list.cur().id === 'light' && m.host.touch) { // (Daylight is not asked: the SRD's sphere shines from what the caster holds -- js/house.js FD.cast, 10-28 night, his "5- fix")
        m.root.choose({ title: 'WHO CARRIES IT?', sub: sp.name, guests: true, ok: function () { return true; }, then: function (x) { m.act('cast', { h: h, sp: sp, t: x }, function () { self.refresh(); }); } });
        return;
      }
      // Find Familiar on a host that asks the shape (the second game's THE WORLD and its floors, 10-31, Griz: "can you get find familiar working"): WHAT SHAPE?, of what
      // lives on the ground here (host.famForms; a line instead says why not), then the cast with it; the first game's ritual asks its own (js/familiar.js)
      if (sp.kind === 'familiar' && m.host.famForms) {
        var fms = m.host.famForms(h, sp), F0 = R().FAMILIARS;
        if (typeof fms === 'string') { sfx('error'); m.say(fms); return; }
        var shapes = function () {
          m.push(new ShapePage(m, 'WHAT SHAPE?', (fms || []).filter(function (k) { return F0[k]; }).map(function (k) { return { label: F0[k].name.toUpperCase(), right: F0[k].hp + ' HP', value: k, note: F0[k].gift }; }),
            function (k) { m.act('cast', { h: h, sp: sp, form: k }, function () { self.refresh(); }); }));
        };
        // one serves already (host.famHad): A NEW SHAPE? first, as the first game's ritual asks (first/js/familiar.js) -- LEAVE IT keeps it and the herbs (11-03 night, the house
        // lane's Tuesday 2: the not-yet of 10-31)
        var had = m.host.famHad ? m.host.famHad(h) : null;
        if (had && F0[had]) {
          var kp = (DS.DATA.text || {})['fam.keep'], kt = (kp && (kp.t || kp)) || '{name}\'s {form} serves already. A new shape?';
          kt = String(kt).split('{name}').join(h.name).split('{form}').join(F0[had].name);
          m.push(new ShapePage(m, 'A NEW SHAPE?', [{ label: 'A NEW SHAPE', value: 'y', note: kt }, { label: 'LEAVE IT', value: 'n', note: kt }], function (v) { if (v === 'y') shapes(); }));
          return;
        }
        shapes();
        return;
      }
      m.act('cast', { h: h, sp: sp }, function () { self.refresh(); });
    }
  };
  // what a rest spell would be worked with now, from the pack (js/rules.js R.restPart -- 2026-12-23, Rope Trick by a rope): kept, spent, or missing
  MagicPage.prototype.partSaid = function (sp) {
    if (!sp || sp.kind !== 'rest' || !sp.component || !this.m.host.pack) return '';
    var pack = this.m.host.pack(), p = R().restPart(sp, function (id) { return pack.some(function (s) { return s.id === id && s.n > 0; }); });
    return !p ? 'None in the pack: ' + (sp.tools ? 'no rope and no ' : 'no ') + item(sp.component).name + '.' : item(p.id).name + (p.kept ? ': used, and kept.' : ': one is spent.');
  };
  MagicPage.prototype.draw = function (ctx, active) {
    var h = this.h, self = this;
    win(ctx, 2, 2, 252, 184);
    text(ctx, h.name, 10, 9, C.gold); right(ctx, h.slotsMax && h.slotsMax.length ? 'slots ' + (h.slots || []).map(function (n, q) { return n + '/' + h.slotsMax[q]; }).join(' ') : '', 246, 9, C.magic);
    drawTabs(ctx, this.levels.map(function (lv) { return { label: lv ? 'L' + lv : 'C' }; }), this.tab, 8, 22, Math.min(240, this.levels.length * 34));
    text(ctx, lvWord(this.levels[this.tab]), 10, 38, C.pale);
    this.list.draw(ctx, 10, 52, 234, active, this.m.t);
    if (this.ring) costKey(ctx, 10, 174); else legend(ctx, 174); // (one row up for the description box's fourth line, 11-05)
    var cur = this.list.cur();
    if (cur && cur.ring) descBox(ctx, cur.desc, cur.disabled ? 'Not now: ' + (cur.value.why || 'not now') + '.' : 'E: cast it -- aimed as the ring aims.');
    else descBox(ctx, cur ? (cur.value.desc || '') : '', cur && !cur.ready ? 'Not prepared today.' : '', cur && cur.ready ? this.partSaid(cur.value) : '');
  };

  // ------------------------------------------------------------------ THE PICK: what a level gives that the player chooses (10-14, the level-up pick lane; Griz: "this
  // will be taking over that function and including all class level choices (at least the 4 for the game for now)"; the shape his 10-06 "4 - lean": the hero, a tab a
  // spell level, each one's line in the box below, the build's picks marked, E swaps, CONFIRM). One page a hero a level, every ask of that level on it (js/rules.js
  // R.levelUp leaves them: the ability scores, the two spells and the cantrip, Expertise, the archetype); the build's own come marked, so one press keeps them. Both
  // games open it -- the 8-bit's field (js/scenes.js PickScene), the grid's floor and the climb (deep16/js/picks.js) -- through MN.openPicks
  var PICK_WORD = { asi: 'SCORES', cantrip: 'CANTRIP', expertise: 'EXPERTISE', archetype: 'ARCHETYPE' };
  function pickNeedWord(g) {
    var a = g.ask, n = g.need;
    if (a.kind === 'asi') return 'ABILITY SCORES: +2 to one, +1 to two, or a feat';
    if (a.kind === 'spells') return (n === 1 ? 'A SPELL' : n === 2 ? 'TWO SPELLS' : n + ' SPELLS') + (a.book === false ? '' : ' FOR THE BOOK'); // (a wizard's book; the maker's others have none, 10-17)
    if (a.kind === 'cantrip') return n === 1 ? 'A CANTRIP' : n + ' CANTRIPS';
    if (a.kind === 'expertise') return 'EXPERTISE: ' + (n === 2 ? 'two skills' : n + ' skills') + ', proficiency twice over';
    if (a.kind === 'option') return (a.word || a.key.toUpperCase()) + (n > 1 ? ': ' + n + ' in all' : ': one'); // (a class option, 10-17)
    return a.word ? 'THE ' + a.word : 'THE ARCHETYPE';
  }
  function markWorth(id, n) { return /^feat:/.test(id) ? 2 * n : n; } // (a feat is the whole increase: both marks -- 10-15)
  function marksOf(g) { var n = 0; Object.keys(g.marks).forEach(function (k) { n += markWorth(k, g.marks[k]); }); return n; }
  function PickPage(m, h, rec, o, next) {
    var R0 = R(), self = this;
    this.m = m; this.h = h; this.rec = rec; this.o = o || {}; this.next = next; this.list = new List({ visible: 10 });
    this.groups = rec.asks.map(function (a) {
      var rows = R0.pickRows(h, rec, a, self.o), room = 0;
      rows.forEach(function (r) { if (!r.off) room += r.max; });
      return { ask: a, rows: rows, marks: R0.pickMarks(a), need: Math.min(a.need, room) };
    });
    // the tabs: the archetype, the scores, Expertise, the cantrip, then a tab each spell level
    this.tabs = [];
    ['archetype', 'asi', 'expertise', 'cantrip', 'spells'].forEach(function (kind) {
      self.groups.forEach(function (g) {
        if (g.ask.kind !== kind) return;
        if (kind !== 'spells') { self.tabs.push({ g: g, label: kind === 'archetype' && g.ask.word ? g.ask.word : PICK_WORD[kind] }); return; }
        g.rows.map(function (r) { return r.lv; }).filter(function (lv, i, a) { return a.indexOf(lv) === i; }).sort(function (a, b) { return a - b; })
          .forEach(function (lv) { self.tabs.push({ g: g, lv: lv, label: 'L' + lv }); });
      });
    });
    // (then the class's options, a tab each: INVOCATIONS, PACT, METAMAGIC, LAND, STYLE -- 10-17, the Pocket DM's maker and its cards)
    self.groups.forEach(function (g) { if (g.ask.kind === 'option') self.tabs.push({ g: g, label: g.ask.word || g.ask.key.toUpperCase() }); });
    // (the first tab with a default marked, so the build's pick is what he sees first; else the first)
    this.tab = 0; this.seen = {}; // (the tabs he has looked at: refresh marks the one it shows)
    this.tabs.some(function (t, i) { if (t.g.rows.some(function (r) { return (t.lv == null || r.lv === t.lv) && t.g.marks[r.id]; })) { self.tab = i; return true; } return false; });
    this.refresh();
    // (CONFIRM is the top row -- 10-14, Griz: "confirm at the top for spell selection" -- the cursor on it when the build's picks stand, else on the first choice)
    this.list.i = this.ready() ? 0 : Math.min(1, this.list.items.length - 1); this.list.fix();
  }
  PickPage.prototype.ready = function () { return this.groups.every(function (g) { return marksOf(g) === g.need; }); };
  // the next tab holding a mark he has not looked at, or -1 (10-16, Griz: "Each page of selection requires confirm, when you confirm ability it moves you spell
  // choice selection ... Confirming what you think is stats and miss out on change spell selection out of ignorance feels bad man"): CONFIRM walks to each of
  // them before it keeps the picks, so the build's spells are seen before they are kept; a tab with nothing marked stays one LEFT/RIGHT away
  PickPage.prototype.unseen = function () {
    var n = this.tabs.length;
    for (var s = 1; s <= n; s++) {
      var i = (this.tab + s) % n, t = this.tabs[i];
      if (!this.seen[i] && t.g.rows.some(function (r) { return (t.lv == null || r.lv === t.lv) && t.g.marks[r.id]; })) return i;
    }
    return -1;
  };
  PickPage.prototype.refresh = function () {
    var t = this.tabs[this.tab], g = t && t.g, h = this.h, items = [];
    if (t) this.seen[this.tab] = true;
    if (g) g.rows.forEach(function (r) {
      if (t.lv != null && r.lv !== t.lv) return;
      var n = g.marks[r.id] || 0, it = { value: r, label: fit(r.name, 140), pre: n ? '◆' : null, disabled: !!r.off, desc: r.desc || '' };
      if (g.ask.kind === 'asi' && r.feat) { it.right = r.off ? r.off : n ? 'taken' : 'feat'; it.rightColor = n ? C.gold : r.off ? C.dim : C.magic; it.color = r.off ? C.dim : C.magic; it.desc = r.desc; } // (a feat in place of the increase: 10-15)
      else if (g.ask.kind === 'asi') { it.right = r.score + (n ? ' -> ' + (r.score + n) : ''); it.rightColor = n ? C.gold : C.pale; it.desc = r.off ? '' : r.name + ' ' + r.score + (n ? ' -> ' + (r.score + n) : '') + ' (' + sgn(mod(r.score + n)) + ').'; }
      else if (r.lv != null && (g.ask.kind === 'spells' || g.ask.kind === 'cantrip')) {
        var sp = spell(r.id), cat = sp ? spellCat(sp) : 'battle';
        it.color = r.off ? C.dim : CAT[cat].c; it.right = r.off ? 'not built' : r.tag === 'grid' ? 'grid' : CAT[cat].w; it.rightColor = r.off ? C.dim : CAT[cat].c; // (coloured as MAGIC colours them)
      }
      items.push(it);
    });
    var ok = this.ready(), nx = this.unseen();
    items.unshift({ label: 'CONFIRM', confirm: true, color: ok ? C.gold : C.white, disabled: !ok && nx < 0, right: nx >= 0 ? 'then ' + this.tabs[nx].label : ok ? '' : this.short(), rightColor: C.dim, desc: '' });
    var i0 = this.list.i; this.list.set(items); this.list.i = Math.min(i0, items.length - 1); this.list.fix();
  };
  // what is still to choose, in a word
  PickPage.prototype.short = function () {
    var g = this.groups.filter(function (x) { return marksOf(x) !== x.need; })[0];
    if (!g) return '';
    var k = g.need - marksOf(g);
    return k > 0 ? k + ' more' : 'one too many';
  };
  PickPage.prototype.toggle = function (r, g) {
    if (r.feat) { if (g.marks[r.id]) { delete g.marks[r.id]; sfx('cancel'); } else { g.marks = {}; g.marks[r.id] = 1; sfx('cursor'); } this.refresh(); return; } // (a feat: the whole increase, the scores' marks let go)
    if (g.ask.kind === 'asi' && Object.keys(g.marks).some(function (k) { return /^feat:/.test(k); })) Object.keys(g.marks).forEach(function (k) { if (/^feat:/.test(k)) delete g.marks[k]; }); // (a score marked over a feat: the feat let go)
    var n = g.marks[r.id] || 0, total = marksOf(g);
    if (n < r.max && total < g.need) { g.marks[r.id] = n + 1; sfx('cursor'); }
    else if (n > 0) { delete g.marks[r.id]; sfx('cancel'); }
    else if (g.need === 1) { g.marks = {}; g.marks[r.id] = 1; sfx('cursor'); } // (one to pick: E moves it)
    else { sfx('error'); this.m.say(g.need + ' marked already: E on a marked one takes it off.'); return; }
    this.refresh();
  };
  PickPage.prototype.choice = function () {
    var ch = {};
    this.groups.forEach(function (g) {
      var ids = Object.keys(g.marks).filter(function (k) { return g.marks[k] > 0; });
      if (g.ask.kind === 'asi') { var a = {}; ids.forEach(function (k) { if (/^feat:/.test(k)) a.feat = k.slice(5); else a[k] = g.marks[k]; }); ch.asi = a; }
      else if (g.ask.kind === 'archetype') ch.archetype = ids[0];
      else if (g.ask.kind === 'option') ch[g.ask.key] = g.ask.one ? ids[0] : g.rows.filter(function (r) { return g.marks[r.id]; }).map(function (r) { return r.id; });
      else ch[g.ask.kind] = g.rows.filter(function (r) { return g.marks[r.id]; }).map(function (r) { return r.id; }); // (in the list's order)
    });
    return ch;
  };
  PickPage.prototype.update = function (k) {
    var t = tabStep(k, this.tabs.length, this.tab); if (t !== this.tab) { this.tab = t; this.list.i = 0; this.refresh(); }
    var r = this.list.update(k), m = this.m, cur = this.list.cur(), self = this, g = this.tabs[this.tab] && this.tabs[this.tab].g;
    if (r === 'back') { // (X: the last mark on this tab taken back; nothing leaves -- the build's picks are one press away)
      var ids = g ? Object.keys(g.marks) : [];
      if (ids.length) { delete g.marks[ids[ids.length - 1]]; this.refresh(); } else m.say('Choose, then CONFIRM. The build\'s picks come marked.');
      return;
    }
    if (r === 'refused') { m.say(cur.confirm ? 'Not yet: ' + this.short() + ' -- ' + pickNeedWord(this.groups.filter(function (x) { return marksOf(x) !== x.need; })[0] || this.groups[0]).toLowerCase() + '.' : cur.value.name + ': ' + cur.value.off + '.'); return; }
    if (r !== 'pick') return;
    if (!cur.confirm) { this.toggle(cur.value, g); return; }
    var nx = this.unseen();
    if (nx >= 0) { this.tab = nx; this.list.i = 0; this.refresh(); sfx('cursor'); return; } // (a marked tab not yet seen: CONFIRM shows it first)
    var lines = R().applyPick(this.h, this.rec, this.choice());
    sfx('levelup');
    m.say(lines.length ? lines : [this.h.name + ': done.'], function () { self.next(); }, true); // (centred, a pop-up: Menu.toastBox)
  };
  PickPage.prototype.draw = function (ctx, active) {
    var h = this.h, t = this.tabs[this.tab], g = t && t.g, self = this;
    win(ctx, 2, 2, 252, 184);
    var spr = null; try { spr = this.m.host.walker && this.m.host.walker(h); } catch (e) { spr = null; }
    if (spr) ctx.drawImage(spr, 232, 4, Math.min(16, spr.width), Math.min(24, spr.height));
    text(ctx, h.name, 10, 9, C.gold); text(ctx, this.rec.start ? clsName(h) + ' ' + h.lvl + ' -- ' + this.rec.start : clsName(h) + ' ' + this.rec.lvl + ' -- LEVEL UP', 12 + DS.textWidth(h.name) + 6, 9, C.pale); // (a hero's first choices, asked as it joins or begins: js/rules.js R.askStart, 11-03)
    drawTabs(ctx, this.tabs.map(function (tb) {
      var n = 0; tb.g.rows.forEach(function (r) { if (tb.lv == null || r.lv === tb.lv) n += markWorth(r.id, tb.g.marks[r.id] || 0); });
      return { label: tb.label, count: n || null };
    }), this.tab, 8, 22, this.tabs.some(function (tb) { return tb.label.length > 6; }) ? 240 : Math.min(240, this.tabs.length * 60)); // (a long word, METAMAGIC or INVOCATIONS: the whole bar)
    if (g) {
      // (a spell level with none of the group's marks says where they are: "2 of 2 on L2", not a bare "2 of 2" over an unmarked list -- 10-16, his "or one spell
      // left off auto-suggest")
      var here = 0; g.rows.forEach(function (r) { if (t.lv == null || r.lv === t.lv) here += markWorth(r.id, g.marks[r.id] || 0); });
      var onT = t.lv != null && !here && marksOf(g) ? ' on ' + this.tabs.filter(function (tb) { return tb.g === g && tb !== t && g.rows.some(function (r) { return r.lv === tb.lv && g.marks[r.id]; }); }).map(function (tb) { return tb.label; }).join('/') : '';
      text(ctx, fit(pickNeedWord(g), onT ? 150 : 186), 10, 38, C.pale); right(ctx, marksOf(g) + ' of ' + g.need + onT, 246, 38, marksOf(g) === g.need ? C.green : C.gold);
    }
    this.list.draw(ctx, 10, 52, 234, active, this.m.t, 12, 8); // (a gutter for the mark, clear of the cursor)
    if (this.list.scroll > 0 && this.ready()) { // (scrolled past CONFIRM: it stands at the top while the count is met -- "or appears at top when valid")
      ctx.fillStyle = '#2c3070'; ctx.fillRect(150, 6, 76, 12); text(ctx, 'CONFIRM ▲', 156, 9, C.gold);
      HITS.push({ list: this.list, k: 0, owner: OWNER, x: 150, y: 6, w: 76, h: 12 });
    }
    var def = this.groups.some(function (x) { return x.ask.took != null; }); // (an archetype comes with nothing marked: the player's choice, RULED 09-24)
    text(ctx, '◆', 10, 174, C.gold); text(ctx, def ? 'marked  ·  the build\'s picks come marked' : 'marked  ·  nothing comes marked: yours to choose', 20, 174, C.dim);
    var cur = this.list.cur();
    if (!cur) return;
    var nxD = this.unseen();
    if (cur.confirm) descBox(ctx, nxD >= 0 ? 'Next, the ' + this.tabs[nxD].label + ' tab: look before you keep them.' : this.ready() ? 'Keep these and go on.' : 'Not yet: ' + this.short() + '.',this.groups.length > 1 ? 'Every tab counts: ' + this.groups.map(function (x) { return (x.ask.kind === 'spells' ? 'spells' : (x.ask.word || PICK_WORD[x.ask.kind] || x.ask.kind).toLowerCase()) + ' ' + marksOf(x) + '/' + x.need; }).join(', ') + '.' : '');
    else descBox(ctx, cur.desc || '', cur.disabled ? 'Not offered: ' + cur.value.off + '.' : cur.value.tag === 'grid' ? 'Cast in the grid\'s fights (the story\'s); not in an 8-bit fight yet.' : 'E: mark or unmark.  ' + (self.groups.length > 1 || self.tabs.length > 1 ? 'Left/right: the tabs.' : ''));
  };
  // the pick pages for every hero with something to choose, one a hero a level, then done(); o: { pages, built } as R.pickRows takes them. The menu is the one
  // menu (its host the game's: the 8-bit's host8, the grid's), opened on the pages alone
  MN.openPicks = function (host, heroes, o, done) {
    if (!host.party) host.party = function () { return heroes; };
    if (!host.canSave) host.canSave = function () { return false; };
    var m = new Menu(host), q = [], last = null;
    heroes.forEach(function (h) { (h.picks || []).slice().sort(function (a, b) { return a.lvl - b.lvl; }).forEach(function (rec) { q.push({ h: h, rec: rec }); }); });
    function next() {
      if (m.pages.length) m.pages.pop();
      // (a record its page's choice gave more asks -- the Drillyard chosen, its three plays: js/rules.js R.applyPick -- opens once more on those, 11-03)
      var it = last && last.h.picks && last.h.picks.indexOf(last.rec) >= 0 && last.rec.asks.some(function (a) { return last.asks0.indexOf(a) < 0; }) ? last : q.shift();
      while (it && it.h.picks && it.h.picks.indexOf(it.rec) < 0) it = q.shift(); // (a record settled meanwhile)
      if (!it) { m.close(); if (done) done(); return; }
      it.asks0 = it.rec.asks.slice(); last = it;
      m.push(new PickPage(m, it.h, it.rec, o, next));
      // (the hero's level-up lines first, over the hero's own page -- "Barley is now level 4!", then Barley's choices, then Aurdin's lines and page: 10-16, kept on the
      // record by R.gainXP and said once)
      if (it.rec.lines && it.rec.lines.length) { m.say(it.rec.lines, null, true); delete it.rec.lines; } // (centred, a pop-up: Menu.toastBox -- Tuesday 30)
    }
    next();
    return m;
  };
  MN.PickPage = PickPage;

  // ------------------------------------------------------------------ SKILLS: a hero's, each with its line (his: "popup available skill with description line")
  function skillsOf(h) {
    var out = [], f = h.feats || {};
    if (h.cls === 'paladin' && f.lay != null) out.push({ s: 'lay', name: 'LAY ON HANDS', right: f.lay, ok: f.lay > 0, ally: true, desc: 'Heal by touch from a pool of 5 a level; it wakes the fallen. On one poisoned, 5 from the pool ends the poison and its paralysis.' });
    if (h.cls === 'wizard') out.push({ s: 'arcane', name: 'ARCANE RECOVERY', right: f.arcaneRecovery ? 'ready' : 'spent', ok: !!f.arcaneRecovery, desc: 'Once a day: spent slots back, ' + Math.ceil(h.lvl / 2) + ' levels of them.' });
    if (h.cls === 'fighter') out.push({ s: 'wind', name: 'SECOND WIND', right: f.secondWind ? 'ready' : 'spent', ok: !!f.secondWind, desc: 'Once a rest: 1d10 + ' + h.lvl + ' HP back.' });
    return out;
  }
  MN.skillsOf = skillsOf;
  // (in a fight with the ring's lists -- the grid's -- the page is the ring's SKILLS for the one whose turn it is: the class's features that spend something, the
  // Channel Divinity's, a martial's first-ring feature; each with its cost, lit as the ring lights it, and E on it is the ring's own -- 10-07, his find: "doesn't work for ... skills")
  var COSTW = { A: 'action', B: 'bonus', F: 'free', M: 'move', R: 'reaction' };
  function SkillsPage(m, h) { this.m = m; this.h = h; this.ring = !!ringOf(m, 'skills'); this.list = new List({ visible: 5 }); this.refresh(); var f = 0; this.list.items.some(function (x, i) { if (!x.disabled) { f = i; return true; } return false; }); this.list.i = f; this.list.fix(); }
  SkillsPage.prototype.refresh = function () {
    var h = this.h, fight = !!this.m.host.fight;
    if (this.ring) { this.list.set(ringOf(this.m, 'skills').map(function (c) { return { label: fit(c.label, 150), right: COSTW[c.cost] || '', value: c, sub: fit(c.ok ? (c.note || '') : 'not now: ' + (c.why || 'not now'), 196), disabled: !c.ok, color: costCol(c.cost), rightColor: costCol(c.cost) }; })); return; } // (lit by its cost, 10-07)
    this.list.set(skillsOf(h).map(function (s) { return { label: s.name, right: s.right, value: s, sub: s.desc, disabled: fight || h.ko || !s.ok }; }));
  };
  SkillsPage.prototype.update = function (k) {
    var r = this.list.update(k), m = this.m, h = this.h, self = this;
    if (r === 'back') { m.pop(); return; }
    if (r === 'refused' && this.ring) { var cR = this.list.cur().value; m.say(cR.label + ': ' + (cR.why || 'not now') + '.'); return; }
    if (r === 'pick' && this.ring) { ringPick(m, 'skills', this.list.cur().value); return; }
    if (r === 'refused') { m.say(m.host.fight ? 'In a fight, from the fight\'s SKILL.' : h.ko ? h.name + ' is down.' : 'Spent till the rest.'); return; }
    if (r !== 'pick') return;
    var s = this.list.cur().value;
    if (s.ally) { m.root.choose({ title: s.name, sub: h.feats.lay + ' left', ok: function (x) { return x.hp < x.maxhp ? true : x.name + ' is unhurt.'; }, then: function (x) { m.act('skill', { h: h, s: s.s, t: x }, function () { self.refresh(); }); } }); return; }
    m.act('skill', { h: h, s: s.s }, function () { self.refresh(); });
  };
  SkillsPage.prototype.draw = function (ctx, active) {
    var n = Math.max(1, Math.min(this.list.vis, this.list.items.length)), hh = 26 + n * 24; // (the ring's SKILLS may run past five: the list scrolls)
    win(ctx, 16, 36, 224, hh); // (up 14 for the description box's fourth line, 11-05)
    text(ctx, this.h.name + ': SKILLS', 24, 43, C.gold);
    this.list.draw(ctx, 22, 58, 208, active, this.m.t, 24);
    // what the one under the cursor does, in full, greyed or not (10-07, Griz, in a fight: "I was trying to find the feat descrip for social flame" -- a greyed
    // entry's line is why not, so its words were nowhere): the ring's note, and E's word when it can be used
    var cur = this.list.cur();
    if (cur && this.ring) descBox(ctx, cur.value.note || '', cur.disabled ? '' : 'E: use it -- aimed as the ring aims.');
  };

  // ------------------------------------------------------------------ EQUIP: the places a body wears things (RULED 10-06: CLOAK "definite"; the places as items come; two rings)
  // OFFHAND (RULED 10-15, Griz: "OFFHAND is shield hand, just change text and function for where that slot is among slots"; "6 - yeah, in the offhand instead of its own
  // slot"): SHIELD's place holds the one thing the other hand holds -- a shield, a weapon, or the light (js/rules.js R.offhandOf); the LIGHT row that stood under the
  // places is in it now. A two-handed weapon empties it; a shield on or off in a fight is the action (SRD 5.1: "Shield 1 action 1 action")
  // THE WAND IN THE MAIN HAND (RULED 2026-11-24, Griz: "Like a main hand weapon, with it's function showing on the front wheel when equipped in place of 'attack'"; his note
  // of 11-23 on the road: "no way to use the wand? Wouldn't the wand go in a weapon hand?"): the WAND row of 11-15 is gone -- the WEAPON row holds a weapon or a wand, and
  // the one put there sends the other to the pack. It is kept on the wand's own place (equip.wand, js/rules.js R.PLACES) with no weapon beside it, so its bond and its charges
  // read as they did. A sheet that has both (one saved between 11-15 and now) carries the wand at the belt and shows it on a WAND (CARRIED) row (wandCarried, below)
  var SLOTS = [['weapon', 'WEAPON'], ['armor', 'ARMOR'], ['offhand', 'OFFHAND'], ['ring', 'RING'], ['ring2', 'RING'], ['cloak', 'CLOAK'], ['feet', 'FEET'], ['neck', 'NECK'], ['eyes', 'EYES']];
  function isWand(it) { return !!(it && it.kind === 'worn' && it.place === 'wand'); }
  function wandHeld(h) { return h.equip && h.equip.wand && !h.equip.weapon ? h.equip.wand : null; } // (the wand in the main hand: the hand holds no weapon)
  function wandCarried(h) { return h.equip && h.equip.wand && h.equip.weapon ? h.equip.wand : null; } // (a weapon in hand and the wand at the belt: an older sheet's two)
  function wandWords(h, id) { var it = item(id); return it && it.wand ? (R().charges ? R().charges(h, id) + '/' + it.wand.charges + ' ' : '') + 'WEB on the ring' : ''; }
  MN.wandHeld = wandHeld;
  function offSlot(sl) { return sl === 'shield' || sl === 'torch' ? 'offhand' : sl; } // (a shield's place, and the light's, is the OFFHAND)
  function offhandThing(h, host) { var o = R().offhandOf(h); if (!o) return null; if (o.kind === 'light') { var lt = host && host.light ? host.light(h) : null; return { kind: 'light', id: lt ? lt.id : 'torch', name: lt ? lt.name : 'Torch', hooded: !!(lt && lt.hooded) }; } var it = item(o.id); return it ? { kind: o.kind, id: o.id, name: it.name } : null; }
  MN.offhandThing = offhandThing;
  function mainTwo(h) { var w = item(h.equip.weapon); return !!(w && w.weapon && (w.weapon.props || []).indexOf('two-handed') >= 0); }
  function offWord(h, id) { return R().offhandWord ? R().offhandWord(h, id) : 'off hand'; } // (what a weapon there does: its off-hand swing, or held -- R.offhandWord)
  function fitsSlot(it, slot) { if (slot === 'offhand') return !!it && (it.kind === 'shield' || R().offhandWeapon(it)); if (!it) return false; if (slot === 'ring' || slot === 'ring2') return it.kind === 'ring'; if (slot === 'feet' || slot === 'neck' || slot === 'wand' || slot === 'eyes') return it.kind === 'worn' && it.place === slot; if (slot === 'weapon' && isWand(it)) return true; return it.kind === slot; } // (a wand goes in the WEAPON row: the main hand, 11-24)
  // the bond's mark beside a worn thing: a gold diamond bonded, a dim one waiting for a rest (the font has no hollow diamond)
  function bondMark(h, id) { var b = R().bondState ? R().bondState(h, id) : ''; return b === 'bonded' ? '◆' : b === 'unbonded' ? '◆' : null; }
  function bondColor(h, id) { var b = R().bondState ? R().bondState(h, id) : ''; return b === 'unbonded' ? C.dim : b === 'bonded' ? C.gold : null; }
  function dmgText(h) { var d = R().damageExpr(h); return (d.dice === '0' ? '' : d.dice) + (d.mod ? sgn(d.mod) : ''); }
  function compare(h, slot, id) {
    var R0 = R(), save = h.equip[slot], out, it = item(id);
    if (slot === 'weapon' && isWand(it)) return it.attune && R0.bondState && R0.bondState(h, id) === 'unbonded' ? 'a rest to bond' : wandWords(h, id); // (the wand in the main hand: what it does, not a swing -- 11-24)
    if (slot === 'weapon') { h.equip.weapon = id; out = sgn(R0.attackBonus(h)) + ' ' + dmgText(h); h.equip.weapon = save; return out; }
    if (it && it.attune && R0.bondState && (!h.attuned || h.attuned.indexOf(id) < 0) && h.attuned) return 'a rest to bond';
    var before = R0.ac(h); h.equip[slot] = id; var after = R0.ac(h); h.equip[slot] = save;
    if (slot === 'armor' || slot === 'shield' || after !== before) return 'AC ' + after + (after > before ? ' ▲' : after < before ? ' ▼' : '');
    return '';
  }
  function EquipPage(m, h, at) { this.m = m; this.h = h; this.list = new List({ visible: 9 }); this.refresh(); if (at) { this.list.i = Math.max(0, this.list.items.map(function (x) { return x.value; }).indexOf(at)); this.list.fix(); } }
  // a grid choice's place (deep16/js/battle.js gearOptions kinds; the free hand's -- PUT AWAY, DRAW, the light -- name theirs: deep16/js/ui.js gridHost fightEquip)
  function optSlot(o) { return o.slot === 'light' || /^shield|^offhand/.test(o.kind || '') ? 'offhand' : o.slot || (o.kind === 'weapon' ? 'weapon' : /^armor/.test(o.kind) ? 'armor' : null); } // (the shield's and the light's choices: the OFFHAND's, 10-15)
  // a place with nothing to change it to: one wording wherever it is said (10-07, his find on the grid's menu: "\"nothing goes there in this fight\" vs \"no weapon barley
  // can swap to\"" -- the seat's pick)
  function emptyWhy(m, h) { return 'Nothing in the pack ' + h.name + ' can put there' + (m.host.fight ? ' in this fight.' : '.'); }
  function packLights(host) { return host.pack().filter(function (s) { var it = item(s.id); return s.n > 0 && it && it.use && it.use.effect === 'light'; }); }
  EquipPage.prototype.refresh = function () {
    var h = this.h, host = this.m.host, fight = !!host.fight, acted = fight && host.fight.acted, lt = host.light ? host.light(h) : null, lit = !!lt;
    var fo = this.fo = fight && host.fightEquip ? host.fightEquip() : null, away = host.wielding ? host.wielding(h) : ''; // (the grid: its own choices, each with what it costs or why not)
    var rows = SLOTS.map(function (s) {
      var off = fo ? !fo.some(function (o) { return optSlot(o) === s[0]; }) : (fight && (acted || (s[0] !== 'weapon' && s[0] !== 'offhand')));
      var thr = s[0] === 'offhand' && host.offThrown ? host.offThrown(h) : ''; // (the grid: the off hand's weapon thrown, the hand empty till it is taken up or drawn again -- 11-21)
      if (thr) return { label: s[1], right: fit('— (' + thr + ' thrown)', 128), value: 'offhand', disabled: off, rightColor: C.dim };
      if (s[0] === 'offhand') { var oh = offhandThing(h, host), ok0 = oh && oh.kind !== 'light' ? bondMark(h, oh.id) : null; return { label: s[1], right: oh ? fit((ok0 ? ok0 + ' ' : '') + oh.name + (oh.kind === 'light' ? ' (lit)' : ''), 128) : '—', value: 'offhand', disabled: off, rightColor: oh && oh.kind !== 'light' && bondColor(h, oh.id) === C.dim ? C.dim : null }; }
      var id = s[0] === 'weapon' && wandHeld(h) ? wandHeld(h) : h.equip[s[0]], it = item(id), mk = it ? bondMark(h, id) : null; // (the WEAPON row: the wand when it is the main hand's, 11-24)
      return { label: s[1], right: it ? fit((mk ? mk + ' ' : '') + it.name + (s[0] === 'weapon' && away ? ' (' + away + ')' : '') + (it.wand && R().charges ? ' ' + R().charges(h, id) + '/' + it.wand.charges : ''), 128) : '—', value: s[0], disabled: off, rightColor: it && bondColor(h, id) === C.dim ? C.dim : null };
    });
    // (an older sheet's wand beside a weapon: at the belt, on a row of its own till it goes in the hand or the pack -- 11-24)
    var wc = wandCarried(h), wcIt = wc && item(wc); if (wcIt) rows.splice(1, 0, { label: 'WAND', right: fit((bondMark(h, wc) ? bondMark(h, wc) + ' ' : '') + wcIt.name + (wcIt.wand && R().charges ? ' ' + R().charges(h, wc) + '/' + wcIt.wand.charges : '') + ' (carried)', 128), value: 'wand', disabled: fight, rightColor: bondColor(h, wc) === C.dim ? C.dim : null });
    // (the LIGHT row of 10-07 -- his "torches cannot be equipped" -- is the OFFHAND's since 10-15: the one in hand there, the pack's lights its choices, as ITEMS lights them)
    rows.push(altRow(h, host, fight)); // (ALT, last: 11-10)
    this.list.set(rows);
  };
  // ALT (11-10, his "4 - build", on his Pocket DM note of 11-09: thrown weapons from the pack): the second weapon a hero carries -- the class turn's swap, THROW's weapon
  // (deep16/js/battle.js Battle.throwable) -- set from the pack to a thrown one (the SRD 5.1's thrown property, content/items.json), thrown from the pack's own stack in a
  // fight, one gone a throw; nothing leaves the pack for it. Out of a fight only; "(its own)" puts back what the hero carried before
  function isThrown(it) { var wd = it && it.weapon; return !!(wd && ((wd.props || []).indexOf('thrown') >= 0 || wd.thrown)); }
  function packN(host, id) { var n = 0; host.pack().forEach(function (s) { if (s.id === id) n += s.n || 0; }); return n; }
  // (THROWN, 11-24, the seat eyes-1124 -- his "what is that 'alt' below wand on the equip character menu", the desk's lean RULED by his "leans otherwise approved": the row named
  // for what it is, the weapon THROW uses, and its note said under the list while it is picked -- MN.ALT_NOTE)
  MN.ALT_LABEL = 'THROWN';
  MN.ALT_NOTE = 'The weapon THROW takes, from the pack\'s own stack. NONE: nothing to throw.';
  function altRow(h, host, fight) { var it = item(h.alt); return { label: MN.ALT_LABEL, right: it ? fit(it.name + (h.altPack ? ' x' + packN(host, h.alt) : ''), 128) : '—', value: 'alt', disabled: fight, note: MN.ALT_NOTE }; }
  function altCands(h, host) {
    var rows = [];
    if (h.alt) rows.push({ label: 'NONE', right: 'nothing carried to throw', value: '__none' }); // (his "lacked a 'none' option to prevent accidental throwing", 11-11: the card's `noalt`, js/classes.js NPC.wear)
    if ((h.altPack || h.altNone) && h.altOwn !== undefined) { var own = item(h.altOwn); rows.push({ label: fit('(its own' + (own ? ': ' + own.name : '') + ')', 120), right: own ? 'carried' : 'none', value: '__own' }); }
    host.pack().forEach(function (s) {
      var it = item(s.id); if (!it || s.n <= 0 || !isThrown(it) || (h.altPack && h.alt === s.id)) return;
      rows.push({ label: fit(it.name, 120), right: 'x' + s.n + ', thrown ' + (it.weapon.thrown || it.weapon.range || [20, 60]).join('/'), value: s.id });
    });
    return rows;
  }
  MN.altCands = altCands;
  EquipPage.prototype.update = function (k) {
    var r = this.list.update(k), m = this.m, h = this.h, self = this;
    if (r === 'back') { m.pop(); return; }
    // (ARMOR in a fight, either game: the SRD's minutes -- RULED 10-07, Griz: "SRD everywhere", "(not in a fight) is plenty")
    if (r === 'refused' && this.list.cur().value === 'alt') { m.say(MN.ALT_LABEL + ': chosen out of a fight -- a thrown weapon from the pack.'); return; }
    if (r === 'refused') { m.say(m.host.fight && this.list.cur().value === 'armor' ? 'Armour: not in a fight.' : this.fo ? emptyWhy(m, h) : m.host.fight ? (m.host.fight.acted ? 'The action is spent: no changes now.' : 'In a fight: the weapon and the off hand only.') : emptyWhy(m, h)); return; }
    if (r !== 'pick') return;
    var slot = this.list.cur().value;
    m.push(new CandPage(m, h, slot, this, this.fo && this.fo.filter(function (o) { return optSlot(o) === slot; })));
  };
  // a small list over the page: one choice, then back
  function ChoicePage(m, title, rows, then, w) { this.m = m; this.title = title; this.then = then; this.w = w || 196; this.list = new List({ visible: Math.min(10, rows.length), items: rows }); }
  MN.ChoicePage = ChoicePage;
  ChoicePage.prototype.update = function (k) { var r = this.list.update(k); if (r === 'back') this.m.pop(); if (r === 'refused') { var c = this.list.cur(); if (c && typeof c.right === 'string') this.m.say(c.label + ': ' + c.right + '.'); } if (r === 'pick') { var v = this.list.cur().value; this.m.pop(); this.then(v); } };
  ChoicePage.prototype.draw = function (ctx, active) { var n = this.list.vis, x = Math.round((256 - this.w) / 2); win(ctx, x, 60, this.w, 24 + n * 12); text(ctx, this.title, x + 8, 67, C.gold); this.list.draw(ctx, x + 6, 81, this.w - 14, active, this.m.t); };
  EquipPage.prototype.draw = function (ctx, active) {
    var h = this.h, R0 = R(), fight = !!this.m.host.fight, n = this.list.items.length;
    win(ctx, 14, 16, 228, 22 + n * 12);
    text(ctx, h.name + '   AC ' + R0.ac(h) + '   ATK ' + sgn(R0.attackBonus(h)) + ' ' + dmgText(h), 22, 23, C.gold);
    this.list.draw(ctx, 22, 37, 210, active, this.m.t);
    var y = 42 + n * 12, c = R0.CLASSES[h.cls], nb = (h.attuned || []).length;
    win(ctx, 14, y, 228, 52);
    var curE = this.list.cur();
    if (curE && curE.value === 'alt' && curE.note) wrap(curE.note, 210).slice(0, 2).forEach(function (l, i) { text(ctx, l, 22, y + 7 + i * 11, C.tan); }); // (THROWN's words while it is picked, 11-24)
    else {
      var arT = c ? (R0.armorTypes ? R0.armorTypes(h) : c.armor) : []; // (a cleric's heavy armour by the Life Domain alone: R.armorTypes, 11-25)
      text(ctx, fit('Armor: ' + (arT.length ? arT.join(', ') : 'none'), 210), 22, y + 7, C.grey);
      text(ctx, fit('Weapons: ' + (c ? c.weapons.join(', ') : ''), 210), 22, y + 18, C.grey);
    }
    var bx = 22 + text(ctx, 'BONDS ' + nb + '/' + (R0.ATTUNE_MAX || 3) + '   ', 22, y + 29, C.magic);
    bx += text(ctx, '◆ bonded   ', bx, y + 29, C.pale); text(ctx, '◆ bonds at a rest', bx, y + 29, C.dim);
    if (fight) text(ctx, this.fo ? 'In a fight: each change costs the action.' : 'In a fight: weapon, shield, before acting.', 22, y + 40, C.gold);
  };
  // the things in the pack that go in a place, the change compared
  // (fo: the grid's choices for this place -- shown as the 8-bit's are, each with its cost or why not; a pick is the grid's swap, and back to the turn)
  function CandPage(m, h, slot, back, fo) { this.m = m; this.h = h; this.slot = slot; this.back = back; this.fo = fo || null; this.list = new List({ visible: 8 }); this.refresh(); }
  CandPage.prototype.refresh = function () {
    var h = this.h, slot = this.slot, host = this.m.host, lit = !!h.equip.torch, R0 = R(), rows = [];
    if (!this.fo && slot === 'offhand') { this.list.set(offhandCands(h, host)); return; }
    if (slot === 'alt') { this.list.set(this.fo ? [] : altCands(h, host)); return; } // (11-10)
    if (this.fo) { this.list.set(this.fo.map(function (o) { return { label: fit(o.label.replace(/^(WEAR|SHIELD ON): /, ''), 104), right: fit(o.ok ? o.short || o.note : o.why, 96), value: o, disabled: !o.ok, color: o.ok ? costCol(o.cost) : null, rightColor: o.ok ? costCol(o.cost) : C.dim }; })); return; } // (lit by its cost, 10-07)
    host.pack().forEach(function (s) {
      var it = item(s.id); if (!fitsSlot(it, slot) || !R0.canEquip(h, it)) return;
      if ((slot === 'ring' || slot === 'ring2') && h.equip[slot === 'ring' ? 'ring2' : 'ring'] === s.id && s.n < 1) return;
      var two = !!(it.weapon && (it.weapon.props || []).indexOf('two-handed') >= 0);
      rows.push({ label: fit(it.name, 120), right: two && lit ? 'both hands' : compare(h, slot, s.id), value: s.id, disabled: two && lit, note: slot === 'weapon' && isWand(it) ? 'In the main hand, as a weapon is: its Web on the ring\'s front in ATTACK\'s place. The weapon goes to the pack.' : '' });
    });
    if (slot === 'weapon' && wandCarried(h)) { var wci = item(wandCarried(h)); rows.unshift({ label: fit(wci.name + ' (carried)', 120), right: compare(h, 'weapon', wandCarried(h)), value: '__wandhand', note: 'From the belt into the main hand: its Web on the ring\'s front. The weapon goes to the pack.' }); } // (11-24)
    if (h.equip[slot] || (slot === 'weapon' && wandHeld(h))) rows.unshift({ label: '(remove)', value: '__none' });
    this.list.set(rows);
  };
  CandPage.prototype.update = function (k) {
    var r = this.list.update(k), m = this.m;
    if (r === 'back') { m.pop(); return; }
    if (r === 'refused') { var c0 = this.list.cur(); m.say(this.fo ? c0.value.label.replace(/^\(|\)$/g, '') + ': ' + c0.value.why + '.' : c0.why ? c0.label + ': ' + c0.why + '.' : 'Both hands on it, and a light in one: put the light away first.'); return; }
    if (r !== 'pick') return;
    var pick = this.list.cur().value, cur = this.list.cur(), h = this.h;
    if (!this.fo && this.slot === 'offhand') { // (the OFFHAND's: the light put out or away; a light taken up, what was there to the pack first; a shield or a weapon there)
      var back = this.back, again = function () { if (back && back.refresh) back.refresh(); };
      if (pick === '__lightoff') { m.pop(); m.act('light-off', { h: h }, again); return; }
      if (cur.kind === 'light') { m.pop(); m.act('item', { id: pick, h: h, clearOff: true }, again); return; }
      var lt0 = offhandThing(h, m.host), sl0 = pick === '__none' ? 'offhand' : cur.kind === 'shield' ? 'shield' : 'offhand';
      if (lt0 && lt0.kind === 'light') { m.pop(); m.act('light-off', { h: h }, function () { MN.swap(m, h, sl0, pick === '__none' ? null : pick); again(); }); return; }
      if (MN.swap(m, h, sl0, pick === '__none' ? null : pick)) m.pop();
      return;
    }
    if (this.slot === 'alt') { // (the ALT: the pack's stack named, nothing taken from it -- 11-10)
      if (pick === '__none') { if (h.altOwn === undefined) h.altOwn = h.alt || null; h.alt = null; h.altPack = false; h.altNone = true; m.say(h.name + ' carries no second weapon: nothing to throw but what is in hand.'); }
      else if (pick === '__own') { h.alt = h.altOwn; h.altPack = false; h.altNone = false; m.say(h.name + ' carries ' + (item(h.alt) ? 'the ' + item(h.alt).name.toLowerCase() : 'nothing more') + ' again.'); }
      else { if (h.altOwn === undefined) h.altOwn = h.alt || null; h.alt = pick; h.altPack = true; h.altNone = false; m.say(h.name + ' throws the pack\'s ' + item(pick).name.toLowerCase() + 's: THROW in a fight, one gone from the pack a throw.'); }
      sfx('confirm'); if (this.back && this.back.refresh) this.back.refresh(); m.pop(); return;
    }
    if (this.fo) { m.host.fightSwap(pick); m.close(); return; } // (the grid: the swap spends the action, back to the turn)
    if (MN.swap(m, this.h, this.slot, pick === '__none' ? null : pick)) m.pop();
  };
  // the OFFHAND's choices out of a grid fight (10-15): what is there taken off (the light put out or away), the pack's shields and one-handed melee weapons, and -- out
  // of a fight -- the pack's lights; a two-handed weapon in the main hand leaves it nothing (a light only by its own rule: the 8-bit's wants the hand free)
  function offhandCands(h, host) {
    var R0 = R(), oh = offhandThing(h, host), two = mainTwo(h), fight = !!host.fight, rows = [], wn = two ? (item(h.equip.weapon) || {}).name : '';
    if (oh && oh.kind === 'light') rows.push({ label: oh.hooded ? '(put it away)' : '(put it out)', right: oh.hooded ? 'to the pack' : 'spent', value: '__lightoff' });
    else if (oh) rows.push({ label: '(remove)', right: oh.kind === 'shield' && fight ? 'the action' : '', value: '__none' });
    host.pack().forEach(function (s) {
      var it = item(s.id); if (!it || s.n <= 0 || !R0.canEquip(h, it)) return;
      var why = two ? 'both hands on the ' + String(wn).toLowerCase() : '';
      if (it.kind === 'shield') rows.push({ label: fit(it.name, 120), right: two ? 'both hands' : compare(h, 'shield', s.id) + (fight ? ' (action)' : ''), value: s.id, kind: 'shield', disabled: two, why: why });
      else if (R0.offhandWeapon(it)) { // (the column says it short -- a swing, or held; the box under the list says why: 10-28, Griz: "whatever we're doing with offhand equip explain text is overlapping")
        var hw = Object.assign({}, h, { equip: Object.assign({}, h.equip, { offhand: s.id, shield: null, torch: null }) }), tw = R0.twoWeapon ? R0.twoWeapon(hw) : null;
        rows.push({ label: fit(it.name, 120), right: two ? 'both hands' : !tw ? offWord(hw, s.id) : tw.ok ? 'off-hand swing' + (tw.by === 'symmetric' ? ' (pair)' : '') : 'held, no swing', note: two || !tw ? '' : tw.ok ? 'Two-weapon fighting: a bonus-action swing with it.' : 'No off-hand swing: ' + tw.why + '.', value: s.id, kind: 'weapon', disabled: two, why: why });
      }
    });
    if (!fight) packLights(host).forEach(function (s) { var it = item(s.id), had = oh && oh.kind === 'light'; rows.push({ label: fit(it.name, 120), right: had ? 'one lit already' : 'lit, in hand', value: s.id, kind: 'light', disabled: had, why: had ? 'a light in that hand already' : '' }); });
    return rows;
  }
  MN.offhandCands = offhandCands; MN.CandPage = CandPage; // (dev/bench8.js menu1006: a place with nothing in the pack for it)
  // one change of gear: the pack gives and takes, two hands are two hands; the OFFHAND holds one thing (a shield put on sends a weapon there to the pack, and a weapon a
  // shield); a shield on or off in a fight is the action (SRD 5.1 -- the host's fight.spendAction)
  MN.swap = function (m, h, slot, pick) {
    var host = m.host, R0 = R(), hadShield = h.equip.shield || null;
    // THE MAIN HAND HOLDS A WEAPON OR THE WAND (11-24, his "Like a main hand weapon"): the wand from the belt into the hand, or one from the pack -- the weapon goes to the pack, a
    // wand there before it too; a weapon or (remove) with the wand in the hand -- the wand goes to the pack. Kept on equip.wand, so the bond and the charges stay its own
    if (slot === 'weapon' && pick === '__wandhand') { if (h.equip.weapon) host.give(h.equip.weapon, 1); h.equip.weapon = null; sfx('confirm'); m.say(h.name + ' takes the ' + item(h.equip.wand).name + ' in hand: its Web on the ring\'s front.'); return true; }
    if (slot === 'weapon' && pick && isWand(item(pick))) {
      if (h.equip.weapon) host.give(h.equip.weapon, 1); h.equip.weapon = null;
      if (h.equip.wand) host.give(h.equip.wand, 1);
      host.take(pick, 1); h.equip.wand = pick; sfx('confirm');
      m.say(R0.bondState && R0.bondState(h, pick) === 'unbonded' ? h.name + ' takes up the ' + item(pick).name + '. It wants a bond: it works after the next rest' + (R0.casts && !R0.casts(h) ? ', and only for a spellcaster.' : '.') : h.name + ' takes up the ' + item(pick).name + ': its Web on the ring\'s front.');
      return true;
    }
    if (slot === 'weapon' && wandHeld(h)) { host.give(h.equip.wand, 1); h.equip.wand = null; } // (a weapon in the hand, or (remove): the wand to the pack)
    if (slot === 'offhand' && !pick && h.equip.shield) slot = 'shield'; // ((remove) on the OFFHAND: whichever it holds)
    if (slot === 'offhand' && pick && mainTwo(h)) { m.say(item(h.equip.weapon).name + ' needs both hands. Nothing in the off hand with it.'); return false; }
    if (slot === 'shield' && pick && h.equip.offhand) { host.give(h.equip.offhand, 1); h.equip.offhand = null; }
    if (slot === 'offhand' && pick && h.equip.shield) { host.give(h.equip.shield, 1); h.equip.shield = null; }
    if (slot === 'shield' && pick) { var w = item(h.equip.weapon); if (w && (w.weapon.props || []).indexOf('two-handed') >= 0) { m.say(w.name + ' needs both hands. No shield with it.'); return false; } }
    if (slot === 'weapon' && pick) { var nw = item(pick); if ((nw.weapon.props || []).indexOf('two-handed') >= 0) { if (h.equip.shield) { host.give(h.equip.shield, 1); h.equip.shield = null; } if (h.equip.offhand) { host.give(h.equip.offhand, 1); h.equip.offhand = null; } } } // (a two-handed weapon empties the OFFHAND)
    if (h.equip[slot]) host.give(h.equip[slot], 1);
    h.equip[slot] = null;
    if (pick) { host.take(pick, 1); h.equip[slot] = pick; if (R0.ward) R0.ward(h); } // (a thing put on that bars a condition ends it -- the Periapt and a poison: js/rules.js R.ward, 10-07)
    if (host.fight && (h.equip.shield || null) !== hadShield && host.fight.spendAction) { host.fight.spendAction(); m.say(h.name + (h.equip.shield ? ' straps the shield on' : ' takes the shield off') + ': the action (SRD 5.1, a shield is an action on or off).'); }
    sfx('confirm');
    if (pick && R0.bondState && R0.bondState(h, pick) === 'unbonded') m.say(h.name + ' wears the ' + item(pick).name + '. It wants a bond: it works after the next rest' + ((h.attuned || []).length >= (R0.ATTUNE_MAX || 3) ? ', and three bonds are held already.' : '.'));
    return true;
  };
  CandPage.prototype.draw = function (ctx, active) {
    var n = Math.max(1, this.list.items.length), hh = 24 + Math.min(8, n) * 12;
    win(ctx, 30, 56, 196, hh);
    text(ctx, 'EQUIP ' + (SLOTS.filter(function (s) { return s[0] === this.slot; }, this)[0] || ['', this.slot.toUpperCase()])[1], 38, 63, C.gold);
    if (!this.list.items.length) wrap(emptyWhy(this.m, this.h), 172).slice(0, 2).forEach(function (l, i) { text(ctx, l, 44, 77 + i * 10, C.grey); });
    this.list.draw(ctx, 38, 77, 180, active, this.m.t);
    var cur = this.list.cur(), it = cur && item(cur.value);
    if (it) descBox(ctx, it.desc || '', cur.note || (it.attune ? 'Bonds at a rest (three at most).' : '')); // (cur.note: the OFFHAND's why, 10-28)
    else if (cur && this.fo) descBox(ctx, cur.value.label.replace(/^\(|\)$/g, '') + ': ' + (cur.value.note || ''), cur.value.ok ? '' : 'Not now: ' + (cur.value.why || 'not now') + '.'); // (the grid's choice: what it does and what it costs, or why not)
  };
  // a short list asked of the player, its pick handed on (10-31: Find Familiar's WHAT SHAPE? on the second game's hosts; not the level-up's PickPage); BACK asks nothing
  function ShapePage(m, title, rows, then) { this.m = m; this.title = title; this.then = then; this.list = new List({ visible: 8, items: rows }); }
  ShapePage.prototype.update = function (k) {
    var r = this.list.update(k), m = this.m;
    if (r === 'back') { m.pop(); return; }
    if (r !== 'pick') return;
    var v = this.list.cur().value; m.pop(); this.then(v);
  };
  ShapePage.prototype.draw = function (ctx, active) {
    var n = Math.max(1, this.list.items.length), hh = 24 + Math.min(8, n) * 12;
    win(ctx, 30, 56, 196, hh);
    text(ctx, this.title, 38, 63, C.gold);
    this.list.draw(ctx, 38, 77, 180, active, this.m.t);
    var cur = this.list.cur(); if (cur && cur.note) descBox(ctx, cur.note, '');
  };

  // ------------------------------------------------------------------ STATUS: features, spells by level, what is worn; a guest's own page
  // (his: "pull features and spells into separate tabs (arrow right left) with active and passive color distinction on features and spells
  // multiple pages by level with color and * for readied"; the designer asides went to CREDITS, the lore stays)
  function featureLines(h) {
    var d = DS.DATA.heroes[h.id] || {}, R0 = R(), out = [];
    (d.featText || []).forEach(function (f) {
      if ((f.lvl && f.lvl > h.lvl) || (f.sub && f.sub !== h.subclass)) return;
      if (f.style) { var st = R0.STYLES[R0.style(h)]; if (st) out.push({ t: 'Fighting Style: ' + st.name + ' (' + st.words + ')', use: false }); return; } // (the style the hero fights by, chosen as it joins or begins: 11-03)
      if (f.expertise) { // (the skills she chose: the 1st level's pair, R.expert1, and the 6th's -- 11-03; the sheet's words named only its own)
        var e1 = R0.expert1(h), ex = f.expertise === 1 ? e1 : (h.expertise || []).filter(function (x) { return e1.indexOf(x) < 0; });
        if (ex.length) out.push({ t: 'Expertise: ' + ex.join(', '), use: false }); return;
      }
      out.push({ t: f.t, use: !!f.use });
    });
    out.forEach(function (f) { // (the class's numbers in the sheet's own line: STATUS listed Sneak Attack twice, 10-06)
      if (/^Sneak Attack/.test(f.t)) f.t = f.t.replace(/^Sneak Attack/, 'Sneak Attack ' + R0.sneakDice(h.lvl));
      if (/^Lay on Hands/.test(f.t) && h.feats) f.t += ', ' + (h.feats.lay || 0) + ' left';
    });
    var merged = []; // (a name's lines joined: Expertise at 1 and at 6 is one line)
    out.forEach(function (f) { var mm = /^(Expertise):\s*(.*)$/.exec(f.t), prev = mm && merged.filter(function (g) { return g.key === mm[1]; })[0]; if (prev) prev.t += ', ' + mm[2]; else merged.push({ t: f.t, use: f.use, key: mm ? mm[1] : null }); });
    if (!d.featText) return classFeatureLines(h); // (a card with no sheet of its own: its class's, 11-10)
    return merged;
  }
  // a card with no lines written for it -- a made character (`npc-paladin3`), a class card, a guest of a class (11-10, his record of 11-09: STATUS > FEATURES said
  // "Nothing written on the sheet." for every made character): the character sheet's own list (deep16/js/sheetpdf.js SP.featureList -- the grid's register of class
  // features to its level and subclass, the fighting style, the race, the choices a level made, the feats), a line each with its words; ours flagged `ours`, and STATUS
  // shows it by its colour (11-10, Griz: "things should have a flag 'ours' for the back end and do need a player-facing side, but I'd much rather do it with a font-color change")
  MN.OURS_COLOR = C.cyan;
  function classFeatureLines(h) {
    var SPx = window.D16 && window.D16.sheetPdf, R0 = R(); if (!SPx || !SPx.featureList || !R0.CLASSES[h.cls]) return [];
    var fs = []; try { fs = SPx.featureList(h, null); } catch (e) { return []; }
    return fs.map(function (f) {
      var nm = f.name || '';
      if (/^Sneak Attack$/.test(nm) && R0.sneakDice) nm += ' ' + R0.sneakDice(h.lvl);
      if (/^Lay on Hands$/.test(nm) && h.feats) nm += ', ' + (h.feats.lay || 0) + ' left';
      return { t: nm + (f.words ? (nm ? ': ' : '') + f.words : ''), use: !!f.use, ours: !!f.ours };
    });
  }
  MN.featureLines = featureLines; MN.StatusPage = StatusPage; // (dev/bench16.js bugfix1110 reads the page's lines and their colours)
  // ------------------------------------------------------------------ WHAT RUNS ON A HERO: the portraits' tints and STATUS's EFFECTS (11-24, the seat eyes-1124)
  // the hero as it stands: its figure on the grid in a fight (host.unit, deep16/js/ui.js), else its own record -- what lasts out of a fight is on the record's conds (poisoned
  // and paralyzed with their hours, a Light's hour on the walk, the morning's Mage Armor; deep16/js/roam.js R.lasting)
  function liveOf(host, h) { var u = null; try { u = host && host.unit ? host.unit(h) : null; } catch (e) { u = null; } return u || { conds: h.conds || {}, hp: h.hp, maxhp: h.maxhp, name: h.name, id: h.id, torch: h.torch || null }; }
  function gridUI() { var D16 = window.D16; return D16 && D16.ui && D16.ui.condTint ? D16.ui : null; }
  // the grid's own look for the conditions on it (his "still want the fight effect applied to the portrait (i think its' purple if poisoned, light gray web-looking restrained) -
  // quick visual notification without reading when the menu opens"): the tint the grid lays on the figure (deep16/js/ui.js UI.condTint), a web's web, the poison's bubbles
  function lookOf(host, h, t) {
    var UI = gridUI(); if (!UI) return null;
    var w = liveOf(host, h), tn = UI.condTint(w, t), web = UI.webbed ? UI.webbed(w) : false, psn = !!(w.conds && (w.conds.poisoned || w.conds.sickened));
    return tn || web || psn ? { tint: tn, web: web, poison: psn } : null;
  }
  MN.lookOf = lookOf; // (dev/bench16.js mode=eyes1124 reads it)
  var TINTCV = null;
  function drawFace(ctx, spr, x, y, w, hh, lk, t) {
    if (!lk || !lk.tint) ctx.drawImage(spr, x, y, w, hh);
    else { // (the figure's own pixels tinted, as the grid's sprite tint: source-atop on a scratch canvas)
      var cv = TINTCV || (TINTCV = document.createElement('canvas')); if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; }
      var g = cv.getContext('2d'); g.clearRect(0, 0, w, hh); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(spr, 0, 0, w, hh);
      g.globalCompositeOperation = 'source-atop'; g.globalAlpha = lk.tint[1]; g.fillStyle = lk.tint[0]; g.fillRect(0, 0, w, hh); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      ctx.drawImage(cv, x, y);
    }
    var LK = window.D16 && window.D16.looks;
    if (lk && lk.web && LK && LK.web) LK.web(ctx, x + w / 2, y + hh * 0.55, w * 0.46, hh * 0.4, t, 0.85);
    if (lk && lk.poison) { var P0 = window.D16 && window.D16.PAL ? window.D16.PAL.ramps : null; for (var b = 0; b < 2; b++) { var ph = ((t || 0) * 0.5 + b * 13) % 26; ctx.globalAlpha = 1 - ph / 26; ctx.fillStyle = P0 ? (b ? P0.violet[4] : P0.orc[3]) : C.green; ctx.fillRect(Math.round(x + w * (0.3 + b * 0.4)), Math.round(y + hh * 0.5 - ph * 0.7), 2, 2); } ctx.globalAlpha = 1; } // (its bubbles rising, green and violet, as on the grid: js/looks.js)
  }
  // EFFECTS (RULED 11-24, his "EFFECTS instead of ON HIM", on his note "barley seems to be a light source - can we get 'spells carried' on the menu-status display"): what runs on
  // the hero -- spells carried, conditions, the concentration it holds -- in the words the grid's inspect gives them, read from the same conds (deep16/js/ui.js UI.condList), one
  // a line, with who laid it where the record says; then the lights it gives, each with its reach (deep16/js/light.js L.carried)
  var EFCOL = { n: C.green, p: C.magic, o: C.orange, y: C.gold, c: C.cyan, w: C.white, r: C.red, g: C.grey };
  function plainOf(s) { return String(s || '').replace(/\{\/?[a-z]*\}/g, '').trim(); }
  function nameOfId(host, id) {
    if (!id) return null; if (typeof id === 'object') id = id.id || id.name;
    var hs = (host.party ? host.party() : []).concat(host.guests ? host.guests() : []), hit = hs.filter(function (x) { return x.id === id || x.key === id; })[0];
    if (hit) return hit.name;
    var B = window.D16 && window.D16.battle, u = B && (B.units || []).filter(function (x) { return x.id === id; })[0];
    return u ? u.name : null;
  }
  function effectsOf(host, h) {
    var UI = gridUI(), w = liveOf(host, h), q = w.conds || {}, out = { on: [], lights: [] }; if (!UI || !UI.condList) return out;
    var words = []; try { words = UI.condList(w); } catch (e) { words = []; }
    var byWord = {}; // (each laid thing's own word, the list's way: one condition alone, and who laid it)
    Object.keys(q).forEach(function (k) {
      var r = q[k], by = r && typeof r === 'object' ? r.by : null; if (!by || by === w.id || by === h.id) return;
      var one = {}; one[k] = r; var ws = []; try { ws = UI.condList({ conds: one, hp: 1 }); } catch (e) { ws = []; }
      var nm = nameOfId(host, by); if (ws.length && nm) byWord[plainOf(ws[0])] = nm;
    });
    var L = window.D16 && window.D16.light, ls = []; try { ls = L && L.carried ? L.carried(Object.assign({ x: 0, y: 0 }, w)) : []; } catch (e) { ls = []; }
    // (a light is named once, under "gives light", with its reach and whose it is: the condition's own word for the same light is left out -- his 12-03 "says 2 and shows light in two different ways?"; 12-22)
    var ONCE = { light: 'light', daylight: 'daylight', flame: 'continual flame' }, given = {}; ls.forEach(function (l) { if (ONCE[l.kind]) given[ONCE[l.kind]] = true; });
    words.forEach(function (s) { var t = plainOf(s); if (!t || given[t]) return; var cm = /^\{([a-z])\}/.exec(String(s)); out.on.push({ t: t, c: (cm && EFCOL[cm[1]]) || C.pale, by: byWord[t] || null }); });
    var KW = { torch: 'a torch in hand', lantern: 'a lantern in hand', glow: 'its own glow', light: 'the Light cantrip', mote: 'a mote of light pinned to it', daylight: 'Daylight', sacred: 'Sacred Weapon\'s glow', flame: 'a Continual Flame', weapon: 'its weapon\'s own light' };
    ls.forEach(function (l) { var mk = l.maker ? nameOfId(host, l.maker) : null; out.lights.push({ t: (KW[l.kind] || (L.word ? L.word(l) : l.kind)) + (mk && mk !== h.name ? ', from ' + mk : '') + ': bright ' + l.bright + ' ft, dim ' + l.dim + ' more' }); });
    return out;
  }
  MN.effectsOf = effectsOf;
  function StatusPage(m, h) {
    this.m = m; this.h = h; this.scroll = 0;
    var guest = m.host.party().indexOf(h) < 0;
    this.pages = (guest ? [{ k: 'guest', g: 'GUEST' }] : []).concat([{ k: 'feat', g: 'FEATURES' }, { k: 'effects', g: 'EFFECTS' }], levelsOf(h).map(function (lv) { return { k: 'spells', lv: lv, g: 'SPELLS' }; }), [{ k: 'gear', g: 'GEAR' }]); // (EFFECTS, 11-24: what runs on the hero, effectsOf)
    this.p = 0; this.guest = guest;
  }
  StatusPage.prototype.lines = function () { // [{ t, c }] for the page shown
    var hostS = this.m.host, h = this.h, pg = this.pages[this.p], out = [], d = DS.DATA.heroes[h.id] || {}, R0 = R();
    function add(s, c, ind) { wrap(s, 230 - (ind || 0)).forEach(function (l, i) { out.push({ t: (i && ind ? '' : '') + l, c: c, x: i ? (ind || 0) + 8 : (ind || 0) }); }); }
    if (pg.k === 'guest') { add(d.classLine || clsName(h) + ' ' + h.lvl, C.pale); add(d.blurb || '', C.tan); out.push({ t: '', c: C.dim }); add('A guest of the party: fights on its own; its gear is its own.', C.dim); }
    if (pg.k === 'feat') {
      var fs = featureLines(h);
      if (!fs.length) add('Nothing written on the sheet.', C.grey);
      fs.forEach(function (f) { add('· ' + f.t, f.ours ? MN.OURS_COLOR : f.use ? C.gold : C.pale); });
      if (fs.some(function (f) { return f.ours; })) { out.push({ t: '', c: C.dim }); add('In blue: ours, past the SRD 5.1.', MN.OURS_COLOR); } // (the key to the colour, under the list -- 11-10)
      if (d.note) { out.push({ t: '', c: C.dim }); add(d.note, C.dim); }
    }
    if (pg.k === 'effects') {
      var ef = effectsOf(hostS, h);
      if (!ef.on.length && !ef.lights.length) add('Nothing runs on ' + h.name + ' now: no spell carried, no condition, no light.', C.grey);
      ef.on.forEach(function (e) { add('· ' + e.t + (e.by ? '  (from ' + e.by + ')' : ''), e.c); });
      if (ef.lights.length) { if (ef.on.length) out.push({ t: '', c: C.dim }); add(h.name + ' gives light:', C.gold); ef.lights.forEach(function (l) { add('· ' + l.t, C.tan, 6); }); }
    }
    if (pg.k === 'spells') {
      var lv = pg.lv;
      bookOf(h).filter(function (id) { return (spell(id).level || 0) === lv; }).forEach(function (id) {
        var sp = spell(id), cat = spellCat(sp);
        out.push({ t: ((h.prepared && readied(h, id)) ? '* ' : '  ') + sp.name, c: CAT[cat].c, r: CAT[cat].w });
      });
    }
    if (pg.k === 'gear') {
      var w = R0.weaponOf(h), dx = R0.damageExpr(h, w), wh = wandHeld(h), whIt = wh && item(wh), wcS = wandCarried(h), wcSIt = wcS && item(wcS);
      if (whIt) out.push({ t: 'WEAPON  ' + fit((bondMark(h, wh) ? bondMark(h, wh) + ' ' : '') + whIt.name, 170), c: bondColor(h, wh) === C.dim ? C.dim : C.white, r: wandWords(h, wh).replace(' on the ring', '') }); // (the wand in the main hand, 11-24)
      else out.push({ t: 'WEAPON  ' + w.name, c: C.white, r: sgn(R0.attackBonus(h, w)) + ' ' + (dx.dice === '0' ? '' : dx.dice) + sgn(dx.mod) });
      if (wcSIt) out.push({ t: 'WAND  ' + fit(wcSIt.name + ' (carried)', 170), c: bondColor(h, wcS) === C.dim ? C.dim : C.pale, r: wcSIt.wand && R0.charges ? R0.charges(h, wcS) + '/' + wcSIt.wand.charges : '' });
      SLOTS.slice(1).forEach(function (s) { if (s[0] === 'offhand') { var oh = offhandThing(h, hostS); out.push({ t: s[1] + '  ' + (oh ? fit(oh.name + (oh.kind === 'light' ? ' (lit)' : ''), 170) : '—'), c: oh ? C.pale : C.dim }); return; } var it = item(h.equip[s[0]]), mk = it ? bondMark(h, h.equip[s[0]]) : null; out.push({ t: s[1] + '  ' + (it ? fit((mk ? mk + ' ' : '') + it.name, 170) : '—'), c: it ? (bondColor(h, h.equip[s[0]]) === C.dim ? C.dim : C.pale) : C.dim, r: it && bondColor(h, h.equip[s[0]]) === C.dim ? 'at a rest' : it && it.wand && R0.charges ? R0.charges(h, h.equip[s[0]]) + '/' + it.wand.charges : null }); }); // (a wand's charges: the Wand of Web, 11-15)
      out.push({ t: '', c: C.dim });
      add('BONDS ' + (h.attuned || []).length + '/' + (R0.ATTUNE_MAX || 3) + ((h.attuned || []).length ? ': ' + h.attuned.map(function (id) { return (item(id) || { name: id }).name; }).join(', ') : ''), C.magic);
    }
    return out;
  };
  StatusPage.prototype.update = function (k) {
    var p = tabStep(k, this.pages.length, this.p); if (p !== this.p) { this.p = p; this.scroll = 0; }
    var n = this.lines().length, room = 10;
    if (k.repeat('down') && this.scroll + room < n) { this.scroll++; sfx('cursor'); }
    if (k.repeat('up') && this.scroll > 0) { this.scroll--; sfx('cursor'); }
    if (k.pressed('a') || k.pressed('b')) { sfx('cancel'); this.m.pop(); }
  };
  StatusPage.prototype.draw = function (ctx) {
    var h = this.h, m = this.m, R0 = R(), d = DS.DATA.heroes[h.id] || {}, self = this;
    win(ctx, 2, 2, 252, 236);
    var spr = null; try { spr = m.host.portrait && m.host.portrait(h); } catch (e) { spr = null; }
    if (spr) drawFace(ctx, spr, 12, 10, 32, 48, lookOf(m.host, h, m.t), m.t); // (the grid's tint for what is on the hero, 11-24)
    text(ctx, h.name, 52, 10, C.gold);
    text(ctx, clsName(h) + ' ' + h.lvl + (h.subclass ? ' · ' + h.subclass : ''), 52, 21, C.pale);
    text(ctx, fit((d.race || h.race || '') + (d.background ? ' · ' + d.background : ''), 196), 52, 32, C.grey);
    var nx = R0.nextXP(h);
    text(ctx, this.guest ? 'GUEST' : 'XP ' + h.xp + (nx ? '  next ' + nx : '  (cap)'), 52, 43, this.guest ? C.cyan : C.white);
    text(ctx, 'HP ' + Math.max(0, h.hp) + '/' + h.maxhp + '   AC ' + R0.ac(h) + '   PROF +' + R0.prof(h.lvl) + (R0.CLASSES[h.cls] && R0.CLASSES[h.cls].cast ? '   DC ' + R0.spellDC(h) : ''), 12, 62);
    R0.ABIL.forEach(function (a, i) {
      var x = 12 + (i % 3) * 80, y = 74 + Math.floor(i / 3) * 11, sv = (h.saveProf || []).indexOf(a) >= 0;
      text(ctx, a.toUpperCase() + ' ' + h.abil[a] + ' (' + sgn(mod(h.abil[a])) + ')' + (sv ? '*' : ''), x, y, sv ? C.white : C.pale);
    });
    // the tabs: the page's group lit; a spell page names its level
    var groups = [], gi = 0;
    this.pages.forEach(function (pg, i) { if (!groups.length || groups[groups.length - 1].g !== pg.g) groups.push({ g: pg.g, first: i }); if (i === self.p) gi = groups.length - 1; });
    var nEf = 0; if (this.pages.some(function (pg) { return pg.k === 'effects'; })) { var ef0 = effectsOf(m.host, h); nEf = ef0.on.length + ef0.lights.length; }
    drawTabs(ctx, groups.map(function (g) { return { label: g.g, count: g.g === 'EFFECTS' && nEf ? nEf : null }; }), gi, 8, 100, 240, groups.map(function (g) { return g.first; })); // (a click on a group: its first page; EFFECTS counts what runs on the hero)
    var pg = this.pages[this.p];
    if (pg.k === 'spells') { text(ctx, lvWord(pg.lv), 12, 114, C.pale); if (pg.lv && h.slotsMax) right(ctx, 'slots ' + (h.slots[pg.lv - 1] || 0) + '/' + (h.slotsMax[pg.lv - 1] || 0), 244, 114, C.magic); }
    var ls = this.lines(), y0 = pg.k === 'spells' ? 126 : 116;
    ls.slice(this.scroll, this.scroll + 10).forEach(function (l, i) { text(ctx, l.t, 12 + (l.x || 0), y0 + i * 10, l.c); if (l.r) right(ctx, l.r, 244, y0 + i * 10, l.c); });
    if (this.scroll > 0) text(ctx, '▲', 238, y0 - 2, C.pale);
    if (this.scroll + 10 < ls.length) text(ctx, '▼', 238, y0 + 92, C.pale);
    if (pg.k === 'spells') legend(ctx, 218); else if (pg.k === 'feat') { text(ctx, 'used', 12, 218, C.gold); text(ctx, 'always on', 42, 218, C.pale); }
    footer(ctx, '◀ ▶ pages   X back', 228);
  };

  // ------------------------------------------------------------------ ORDER: its own way (his: "don't go to char window for 'order select' that one is better that way")
  function OrderPage(m) { this.m = m; this.a = null; this.list = new List({ visible: 6 }); this.refresh(); }
  OrderPage.prototype.refresh = function () { var a = this.a; this.list.set(this.m.host.party().map(function (h) { return { label: h.name, right: (h.ko ? 'KO ' : '') + Math.max(0, h.hp) + '/' + h.maxhp, value: h, color: h === a ? C.gold : null }; })); };
  OrderPage.prototype.update = function (k) {
    var r = this.list.update(k), m = this.m;
    if (r === 'back') { if (this.a) { this.a = null; this.refresh(); } else m.pop(); return; }
    if (r !== 'pick') return;
    var h = this.list.cur().value;
    if (!this.a) { this.a = h; this.refresh(); return; }
    var p = m.host.party(), ia = p.indexOf(this.a), ib = p.indexOf(h);
    if (ia >= 0 && ib >= 0 && ia !== ib) { p[ia] = h; p[ib] = this.a; }
    m.pop();
  };
  OrderPage.prototype.draw = function (ctx, active) {
    var n = this.list.items.length;
    win(ctx, 60, 50, 136, 24 + n * 12);
    text(ctx, this.a ? 'SWAP WITH?' : 'MOVE WHOM?', 68, 57, C.gold);
    this.list.draw(ctx, 66, 71, 122, active, this.m.t);
  };

  // ------------------------------------------------------------------ JOURNAL: open, done (his: "extra tab to stow completed"), the talk
  var JBOX = { x: 6, y: 146, w: 244, h: 78, rows: 7, tx: 12, ty: 153, tw: 230, twS: 222 }; // (the mission's words: scrollBox, above the footer)
  MN.JBOX = JBOX;
  function JournalPage(m) { this.m = m; this.tab = 0; this.list = new List({ visible: 9 }); this.scroll = 0; this.refresh(); var j = m.host.journal(), self = this; (j.quests || []).forEach(function (q) { if (!q.done && q.id === j.pin) self.list.i = self.list.items.map(function (x) { return x.value; }).indexOf(q); }); this.list.fix(); }
  JournalPage.prototype.refresh = function () {
    var j = this.m.host.journal(), tab = this.tab;
    this.j = j;
    this.list.set((j.quests || []).filter(function (q) { return tab === 0 ? !q.done : tab === 1 ? q.done : false; }).map(function (q) {
      var pinned = j.pin === q.id;
      return { label: fit((q.done ? '★ ' : pinned ? '◆ ' : '') + q.name, 210), value: q, color: q.done ? C.grey : pinned ? C.gold : null, right: pinned ? 'PINNED' : null, rightColor: C.gold };
    }));
  };
  JournalPage.prototype.update = function (k) {
    var t = tabStep(k, 3, this.tab); if (t !== this.tab) { this.tab = t; this.list.i = 0; this.scroll = 0; this.refresh(); }
    if (this.tab === 2) {
      if (k.repeat('down')) this.scroll++; if (k.repeat('up') && this.scroll > 0) this.scroll--;
      if (k.pressed('a') || k.pressed('b')) { sfx('cancel'); this.m.pop(); }
      return;
    }
    var r = this.list.update(k);
    if (r === 'back') { this.m.pop(); return; }
    if (r === 'pick') { var q = this.list.cur().value; if (q.done) { sfx('error'); return; } this.j.setPin(this.j.pin === q.id ? null : q.id); this.refresh(); }
  };
  JournalPage.prototype.draw = function (ctx, active) {
    var j = this.j, self = this;
    win(ctx, 2, 2, 252, 236);
    var open = (j.quests || []).filter(function (q) { return !q.done; }).length, done = (j.quests || []).length - open;
    drawTabs(ctx, [{ label: 'OPEN', count: open }, { label: 'DONE', count: done }, { label: 'THE TALK' }], this.tab, 8, 9, 240);
    if (this.tab < 2) {
      text(ctx, '★ Renown ' + j.renown + '   ' + (j.title || ''), 12, 26, C.white);
      if (!this.list.items.length) text(ctx, this.tab ? 'Nothing finished yet.' : 'No open quests.', 24, 42, C.grey);
      this.list.draw(ctx, 10, 40, 234, active, this.m.t, 11);
      var cur = this.list.cur(), q = cur && cur.value;
      win(ctx, 6, 146, 244, 90);
      if (q) {
        // (the mission's words and its NEXT in the one scrolling box -- seven lines, then the right arrow or the wheel reads on; 11-05, the Five's pay split ran past the
        // five lines this box cut at)
        var qt = q.done ? (q.doneText || 'Done.') : q.text;
        scrollBox(ctx, JBOX, [[qt, q.done ? C.grey : C.tan], [!q.done && q.where ? 'NEXT: ' + q.where : '', C.green]], q.id + '|' + qt);
        footer(ctx, q.done ? 'X: back' : j.pin === q.id ? 'E: unpin   X: back' : 'E: pin (a marker shows the way)   X: back', 226);
      }
    } else {
      var ls = []; (j.rumors || []).forEach(function (r) { ls = ls.concat(wrap('· ' + r, 232)); ls.push(''); });
      this.scroll = clamp(this.scroll, 0, Math.max(0, ls.length - 19));
      if (!ls.length) text(ctx, 'Nothing heard yet. Talk to people.', 12, 28, C.grey);
      ls.slice(this.scroll, this.scroll + 19).forEach(function (l, i) { text(ctx, l, 12, 28 + i * 10, C.tan); });
    }
  };

  // ------------------------------------------------------------------ OPTIONS (his: "Menu ring to sounds from the grid menu into options")
  // the grid's own rows (deep16/js/ui.js UI.opts; Griz, 10-06: "OPTIONS - doesn't include ai message speed or end turn asks (even if greyed for menu
  // uniformity)"): kept where the grid keeps them, localStorage deep16.opts, so a story fight reads them when it opens; a host holding the grid live
  // applies them at once (host.optsChanged). The volumes were one store already (js/audio.js ds8-audio)
  var OPT_KEY = 'deep16.opts', PACES = [1, 1.25, 1.5, 2, 2.5, 3, 4], ASKS = ['idle', 'always', 'never'], ASKW = { idle: 'IF IDLE', always: 'ALWAYS', never: 'NEVER' };
  function readOpts() { var o = { help: false, style: 'ring', mpStyle: 'ring2', autoEnd: true, pace: 1.25, confirmEnd: 'idle', menu: null, scale: 0, logFull: false }; try { var s = JSON.parse(window.localStorage.getItem(OPT_KEY) || 'null'); if (s) Object.keys(o).forEach(function (k) { if (k in s) o[k] = s[k]; }); } catch (e) { } return o; }
  function cyc(list, v, d) { var i = list.indexOf(v); return list[((i < 0 ? 0 : i) + d + list.length) % list.length]; }
  // the front door's two (10-09, Griz: "OPTIONS button on the front door with a slider for a default &scale= value - translated into resolution sizes if possible (and
  // music off, a default 'menu type' select that is originally 'let the map decide' and overrides the mascots using Ring2 by default if it is set to ring 1"): GRID SCALE,
  // read by deep16/js/main.js where the address has no &scale= (0 AUTO: the grid fits the window); MENU TYPE, read by deep16/js/ui.js UI.style (null: the map decides)
  var MENUW = { ring: 'RING', ring2: 'RING2', window: 'WINDOW' }, SCALE_MAX = 8;
  // ONE OPTIONS (RULED 10-13, Griz: "Title screen options is not the same one from inside a save (no scale) - is this necessary (that they be different menus?) same
  // with 16 bit - are we making it the same menu through and through as much as possible?"; "8 - yes"): the same rows wherever the page opens -- the 8-bit's title,
  // its field menu in a save, a grid fight's M menu. GRID SCALE in all three (a fight that is not inside the 8-bit takes it at once: deep16/js/ui.js optsChanged);
  // MENU TYPE in MENU STYLE's old place, his 10-09 row: LET THE MAP DECIDE (the classes on the ring, a Mascot game on RING2 -- his 10-08 "mascot games default to menu
  // setting of ring two, not an overwrite"), or RING, RING2 or WINDOW in every fight, the Mascot games too. Back to LET THE MAP DECIDE puts each kind on its own default
  // again, so the row says what the fights do (the old MENU STYLE kept one per kind, set from inside a fight; a setting made there before stays till then)
  MN.gridRows = function (host) {
    var o = readOpts(), save = function () { try { window.localStorage.setItem(OPT_KEY, JSON.stringify(o)); } catch (e) { } if (host && host.optsChanged) host.optsChanged(o); };
    return [
      { label: 'GRID SCALE', key: 'scale', get: function () { return o.scale ? o.scale + 'X' : 'AUTO'; }, step: function (d) { o.scale = clamp((o.scale | 0) + d, 0, SCALE_MAX); save(); }, scale: function () { return o.scale | 0; } },
      { label: 'MENU TYPE', key: 'menu', get: function () { return MENUW[o.menu] || 'LET THE MAP DECIDE'; }, step: function (d) { o.menu = cyc([null, 'ring', 'ring2', 'window'], MENUW[o.menu] ? o.menu : null, d); if (!o.menu) { o.style = 'ring'; o.mpStyle = 'ring2'; } save(); }, // (RING2, 10-08: the ring by cost -- ACTIONS and BONUSES; deep16/js/ui.js)
        now: function () { return { style: o.style, mpStyle: o.mpStyle }; } },
      { label: 'AUTO END TURN', get: function () { return o.autoEnd ? 'ON' : 'OFF'; }, step: function () { o.autoEnd = !o.autoEnd; save(); } },
      { label: 'END TURN ASKS', get: function () { return ASKW[o.confirmEnd] || 'IF IDLE'; }, step: function (d) { o.confirmEnd = cyc(ASKS, o.confirmEnd, d); save(); } },
      { label: 'AI + MESSAGE TIME', get: function () { return o.pace + 'x'; }, step: function (d) { o.pace = cyc(PACES, o.pace, d); save(); } },
      // (the combat log at the bottom left, 12-02 -- deep16/js/clog.js: its scroll in SHORTHAND, his "a shorthand version, with less explicit math and icon versions of
      // words", or the FULL sentences; the review is always the full ones)
      { label: 'COMBAT LOG', key: 'logFull', get: function () { return o.logFull ? 'FULL' : 'SHORTHAND'; }, step: function () { o.logFull = !o.logFull; save(); } }
    ];
  };
  function OptionsPage(m) { this.m = m; this.grid = MN.gridRows(m.host); this.list = new List({ visible: 12 }); this.refresh(); }
  OptionsPage.prototype.rows = function () {
    var A = DS.audio || {}, extra = this.grid, mv = Math.round((A.musicVol || 0) * 10);
    var sv = Math.round((A.sfxVol || 0) * 10);
    return [{ label: 'MUSIC', right: mv ? 'ON  ' + mv : 'OFF', value: { k: 'music' } }, { label: 'SOUND', right: sv ? 'ON  ' + sv : 'OFF', value: { k: 'sound' } }] // (SOUND at 0 reads OFF, as MUSIC: 11-24)
      .concat(extra.map(function (o) { return { label: o.label, right: o.get(), value: { k: 'opt', o: o } }; }))
      .concat([{ label: 'SUPPORT THE EXPANSION', value: { k: 'kofi' }, color: C.pink }, { label: 'DONE', value: { k: 'done' } }]);
  };
  OptionsPage.prototype.refresh = function () { this.list.set(this.rows()); };
  // MUSIC and SOUND: E or a click goes up a step and past 10 to OFF -- off, 1 to 10, off again (11-24, the seat eyes-1124, his note "menu-options-mouseclick - music and sound
  // both cycle through off and settings (clicking music turns off, sound only increases on left-click), i.e. off, vol 1-10, return to off"; MUSIC's E had turned it off and back
  // on where it was since his "music off" of 10-09, and SOUND's climbed to 10 and stopped); left/right the volume as before, stopping at the ends
  var musicWas = 0.55;
  OptionsPage.prototype.cycle = function (k) {
    var A = DS.audio; if (!A) return;
    var key = k === 'music' ? 'musicVol' : 'sfxVol', n = Math.round((A[key] || 0) * 10) + 1;
    A[key] = n > 10 ? 0 : n / 10; if (k === 'music' && A.musicVol > 0) musicWas = A.musicVol;
    if (A.setVolumes) A.setVolumes(); if (A.savePrefs) A.savePrefs();
    this.refresh();
  };
  OptionsPage.prototype.musicToggle = function () { this.cycle('music'); }; // (the old name, kept for a reader: the cycle now)
  OptionsPage.prototype.step = function (v, d) {
    var A = DS.audio;
    if (v.k === 'music' && A) { A.musicVol = clamp(Math.round((A.musicVol + d * 0.1) * 10) / 10, 0, 1); if (A.musicVol > 0) musicWas = A.musicVol; if (A.setVolumes) A.setVolumes(); if (A.savePrefs) A.savePrefs(); }
    if (v.k === 'sound' && A) { A.sfxVol = clamp(Math.round((A.sfxVol + d * 0.1) * 10) / 10, 0, 1); if (A.setVolumes) A.setVolumes(); if (A.savePrefs) A.savePrefs(); }
    if (v.k === 'opt') v.o.step(d);
    this.refresh();
  };
  OptionsPage.prototype.update = function (k) {
    var cur = this.list.cur(), v = cur && cur.value;
    if (v && (v.k === 'music' || v.k === 'sound' || v.k === 'opt')) {
      if (k.repeat('left')) { this.step(v, -1); sfx('cursor'); return; }
      if (k.repeat('right')) { this.step(v, 1); sfx('cursor'); return; }
    }
    var r = this.list.update(k);
    if (r === 'back') { this.m.pop(); return; }
    if (r !== 'pick') return;
    if (v.k === 'kofi') this.m.act('kofi');
    else if (v.k === 'done') this.m.pop();
    else if (v.k === 'music' || v.k === 'sound') this.cycle(v.k);
    else this.step(v, 1);
  };
  OptionsPage.prototype.draw = function (ctx, active) {
    var n = this.list.items.length;
    win(ctx, 28, 30, 200, 36 + n * 13);
    text(ctx, 'OPTIONS', 36, 37, C.gold);
    this.list.draw(ctx, 34, 51, 186, active, this.m.t, 13);
    footer(ctx, '◀ ▶ adjust  (rows 3-' + (this.grid.length + 2) + ': the 16-bit fights)', 52 + n * 13);
    // the row under the cursor, said: the scale as a slider and its pixels, the menu type, the music
    var cur = this.list.cur(), v = cur && cur.value, o = v && v.o;
    if (o && o.key === 'scale') {
      var s = o.scale(), tx = 22, tw = 212, stops = SCALE_MAX + 1;
      win(ctx, 4, 196, 248, 40);
      ctx.fillStyle = '#3c3c64'; ctx.fillRect(tx, 205, tw, 2);
      for (var i = 0; i < stops; i++) { var sx = tx + Math.round(i * tw / (stops - 1)); ctx.fillStyle = i === s ? C.gold : MID; ctx.fillRect(sx - (i === s ? 2 : 0), 202 - (i === s ? 1 : 0), i === s ? 5 : 1, i === s ? 9 : 7); }
      var big = s && window.screen && (480 * s > window.screen.width * (window.devicePixelRatio || 1) || 270 * s > window.screen.height * (window.devicePixelRatio || 1));
      text(ctx, s ? s + 'X: ' + 480 * s + ' x ' + 270 * s + ' pixels' + (big ? ', bigger than this screen' : '') : 'AUTO: the grid fits the window', 10, 214, s ? C.tan : C.green);
      // (where it takes: a grid page of its own at once; inside the 8-bit -- its menu, or a story fight in its frame -- the frame decides, and the ladders and the Pocket DM take it)
      var D16 = window.D16, live = !!(this.m.host && this.m.host.optsChanged) && !(D16 && D16.embed && D16.embed.on);
      text(ctx, live ? 'this fight now, and the 16-bit pages after it' : 'the 16-bit pages\' size; the game\'s own fights fit it', 10, 224, C.grey);
    } else if (o && o.key === 'menu') {
      win(ctx, 4, 196, 248, 40);
      var nowM = o.now(), W_ = function (s) { return MENUW[s] || 'RING'; };
      wrap(MENUW[readOpts().menu] ? 'Every 16-bit fight on ' + MENUW[readOpts().menu] + ', the Mascot games too.' : 'Each fight its own: the classes on ' + W_(nowM.style) + ', a Mascot game on ' + W_(nowM.mpStyle) + '.', 236).slice(0, 3).forEach(function (l, i) { text(ctx, l, 10, 203 + i * 10, C.tan); });
    } else if (v && (v.k === 'music' || v.k === 'sound')) {
      win(ctx, 4, 196, 248, 40);
      text(ctx, 'A click or E: up a step, and past 10 to OFF', 10, 203, C.tan);
      text(ctx, '◀ ▶ the volume', 10, 213, C.grey);
    }
  };
  // the title's OPTIONS (10-09: in the PLAYTESTER LADDER's place on the 8-bit's front door, his "pull the playtester ladder option and put OPTIONS in its slot"): the
  // page alone, no party panel behind it; DONE or X closes it and the host's close pops the scene (js/scenes.js FrontOptions)
  // EQUIP alone, on one hero (10-17, the Pocket DM's card -- Griz: "Gear - why not open the regular menu with equip and that character selected?"): the same
  // page as everywhere, over the host's pack (host.pack, give, take); X on it closes the menu
  MN.openEquip = function (host, h) {
    var m = Object.create(Menu.prototype);
    m.host = host; m.t = 0; m.pages = []; m.toast = null; m.busy = false; m.closed = false; m.hits = [];
    m.root = { mode: null, draw: function () { }, update: function () { m.close(); }, drawPick: function () { } };
    m.pop = function () { Menu.prototype.pop.call(this); if (!this.pages.length) this.close(); };
    m.push(new EquipPage(m, h));
    return m;
  };
  MN.openOptions = function (host) {
    var m = Object.create(Menu.prototype); // (not new Menu: its Root reads the host's party, and the title has none)
    m.host = host; m.t = 0; m.pages = []; m.toast = null; m.busy = false; m.closed = false; m.hits = [];
    m.root = { mode: null, draw: function () { }, update: function () { m.close(); }, drawPick: function () { } };
    m.push(new OptionsPage(m)); // (the same page as everywhere since 10-15: ONE OPTIONS above)
    return m;
  };

  // ------------------------------------------------------------------ CREDITS: the game's, and the notes from the making that sat on STATUS (his "4 - I lean yes so hard")
  function CreditsPage(m) {
    this.m = m; this.y = 0;
    var lines = (DS.DATA.credits || []).slice(), notes = [];
    Object.keys(DS.DATA.heroes || {}).forEach(function (id) { var d = DS.DATA.heroes[id]; if (d && d.credit) notes.push({ t: d.name.toUpperCase(), c: C.gold }, { t: d.credit, c: C.grey, gap: 10 }); });
    if (notes.length) lines = lines.slice(0, Math.max(0, lines.length - 1)).concat([{ t: 'FROM THE MAKING', c: C.gold, gap: 8 }], notes, [{ t: '', gap: 8 }], lines.slice(-1));
    this.lines = lines;
  }
  CreditsPage.prototype.update = function (k) {
    if (k.repeat('down')) this.y += 6; if (k.repeat('up')) this.y = Math.max(0, this.y - 6);
    this.y += 0.25;
    if (k.pressed('b') || k.pressed('a')) { sfx('cancel'); this.m.pop(); }
    if (k.pressed('menu')) this.m.act('kofi');
  };
  CreditsPage.prototype.draw = function (ctx) {
    win(ctx, 2, 2, 252, 236);
    ctx.save(); ctx.beginPath(); ctx.rect(6, 6, 244, 210); ctx.clip();
    var y = 14 - this.y, total = 0;
    this.lines.forEach(function (l) {
      var ls = l.big ? [l.t] : wrap(l.t, 228);
      if (y > -24 && y < 220) ls.forEach(function (s, i) { if (l.big && DS.bigText) DS.bigText(ctx, s, 128, y, 2); else DS.textCenter(ctx, s, 128, y + i * 10, l.c || (l.big ? C.gold : C.white)); });
      var hh = l.big ? 24 : ls.length * 10 + (l.gap || 4); y += hh; total += hh;
    });
    ctx.restore();
    if (this.y > total) this.y = -200;
    footer(ctx, '▲▼ scroll   X back   M: Ko-fi', 224);
  };

  // ------------------------------------------------------------------ EXIT (his: "Exit 'to where' can happen where appropriate, or we can keep it just title")
  function ExitPage(m) { this.m = m; this.list = new List({ visible: 6 }); var ex = m.host.exits ? m.host.exits() : []; this.list.set(ex.map(function (e) { return { label: e.label, value: e }; }).concat([{ label: 'STAY', value: null }])); this.list.i = ex.length; }
  ExitPage.prototype.update = function (k) {
    var r = this.list.update(k), m = this.m;
    if (r === 'back') { m.pop(); return; }
    if (r !== 'pick') return;
    var e = this.list.cur().value;
    if (!e) { m.pop(); return; }
    m.act('exit', { to: e.value });
  };
  ExitPage.prototype.draw = function (ctx, active) {
    var n = this.list.items.length, cur = this.list.cur(), warn = cur && cur.value && cur.value.warn;
    win(ctx, 48, 60, 160, 26 + n * 12 + (warn ? 22 : 0));
    text(ctx, this.m.host.exitTitle || 'LEAVE FOR WHERE?', 56, 67, C.gold); // (the 8-bit's: QUIT TO THE TITLE? -- 10-13)
    this.list.draw(ctx, 54, 81, 146, active, this.m.t);
    if (warn) wrap(warn, 144).slice(0, 2).forEach(function (l, i) { text(ctx, l, 56, 85 + n * 12 + i * 10, C.red); });
  };
})();
