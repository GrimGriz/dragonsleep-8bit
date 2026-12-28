/* DEEP16 -- THE SEAM, off the last stretch below Third Lamp (2026-12-23, a builder seat on the road to Deepholm's door; cloud-notes/road-to-deepholm/PLAN.md 6, QUEUE item 21). His
   10-14: "Pull the seam or put it optional". So: a working off hw_sealroad's WEST side that nothing asks for. A dig the road's makers started and left, a pale seam at the back of it, and
   the two xorns that are eating it (the first game's S.xorn; the grid's `xorns` on `seamwall`). The neck tells it; a few steps further in is the fight. Won, one stone out of what they
   spat is worth having. The made road is worked stone and nothing comes up through it (his 10-29, "dwarven road should be solid stone"): def.noBurrow. Fought as leg four's are, by
   js/highway4.js N4.fight; it waits for no flag. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, M = D.mines, HW = D.highway, R = D.roam, C = D.counter;
  if (!HW || !M || !R || !C || !HW.N3 || !HW.N4 || !HW.N4.FIGHTS) return;
  var KEY = HW.N3.SEAL, N4 = HW.N4, SM = HW.SEAM = { NECK: [16, 22, 2, 3], BOX: [9, 19, 7, 9], WALL: [[9, 22], [9, 23], [9, 24]], SAND: [[10, 22], [10, 23]], TEETH: [[14, 19], [15, 27]], RUBBLE: [[11, 22], [10, 24], [12, 25], [11, 20]] };
  var L = SM.L = { // (the seat's drafts, RULED 09-24 the drafts stand: invented.json sm-seam-1223)
    neck: 'A dig, off the west side: pick-marks for a dozen paces, and at the back of it something pale in the wall that takes your light and gives a little of it back. Nobody ever hauled any out. There is a sound in there like a millstone with grit in it.',
    seam: 'A pale seam, thick as a wrist. The edge of it is ragged and wet, and the marks on it are not from a pick.',
    after: 'What is left of the seam runs on into the rock, for somebody with a warrant and a season to spend on it.',
    gem: 'Most of it has been ground to sand. One stone hasn\'t.',
    keep: 'They do not follow you out onto the paving. The grinding starts up again before you are back at the road.'
  };
  var inR = function (r, x, y) { return x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3]; }, isIn = function (l, x, y) { return l.some(function (q) { return q[0] === x && q[1] === y; }); };
  HW.ROWS[KEY] = HW.ROWS[KEY].map(function (r, y) {
    return r.split('').map(function (ch, x) {
      if (inR(SM.NECK, x, y)) return ch === '#' ? '.' : ch; if (!inR(SM.BOX, x, y)) return ch;
      var dx = (x - 12) / 3.7, dy = (y - 23) / 4.7; if (dx * dx + dy * dy > 1.25) return '#'; return isIn(SM.TEETH, x, y) ? 'P' : isIn(SM.RUBBLE, x, y) ? 'r' : '.';
    }).join('');
  });
  // the seam drawn (art-wanted 151, hwline_p1): the vein along three squares of the dig's back wall with the bite out of its middle, and the sand it was ground to under it -- on the floor's
  // fittings whether the wide seal is cut or whole (js/wordbelow.js dresses it only once it is cut)
  SM.WHOLE = KEY + '_whole'; SM.FIT = SM.WALL.map(function (q, i) { return { id: 'seam' + i, k: 'hwline_p1', cells: [i === 1 ? 'seam_bite_y' : 'seam_left_y'], at: q.slice(), wall: true, bright: true }; })
    .concat(SM.SAND.map(function (q, i) { return { id: 'sand' + i, k: 'hwline_p1', cells: ['leavings'], at: q.slice(), flat: true }; }));
  HW.FIT[KEY] = (HW.FIT[KEY] || []).concat(SM.FIT); HW.FIT[SM.WHOLE] = SM.FIT;
  HW.ROOMS[KEY] = HW.ROOMS[KEY].concat([[SM.BOX[0], SM.BOX[1], SM.NECK[0] + 1, SM.BOX[1] + SM.BOX[3] - 1, 'the dig']]);
  N4.FIGHTS.xorns = { key: KEY, flag: 'xornDone', any: true, music: 'underroad', rects: [[13, 19, 1, 9]], at: [10, 22], how: 'out of the wall', minGap: 2, keep: L.keep, done: 'deep.xornDone', line: function () { return R.say8('deep.xorn'); },
    foes: [['xorn', 10, 21], ['xorn', 10, 25]], from: [[18, 23], [13, 23]], south: [21, 42], north: [21, 1],
    after: function* (B) { C.give(C.state(B), 'diamond', 1); D.sfx('chest'); B.card(R.wrap([L.gem, R.say8('g.got', { item: DS.DATA.items.diamond.name }).replace('{item}', DS.DATA.items.diamond.name)]), 360); yield 30; } };
  var map0 = HW.MAPX[KEY], where0 = HW.WHEREX[KEY], flo0 = HW.FLOORX[KEY];
  HW.MAPX[KEY] = function (cx) {
    map0.apply(this, arguments); var t = cx.trig, F = N4.FIGHTS.xorns;
    if (!cx.flags.xornDone) t.push({ id: 'smNeck', rect: SM.NECK.slice(), on: 'step', script: 'hw:sign', text: L.neck, once: true });
    t.push({ id: 'hw4F_xorns0', rect: F.rects[0].slice(), on: 'step', script: 'hw2:legfour', fight: 'xorns', cond: '!flag:xornDone' });
    SM.WALL.forEach(function (q, i) { t.push({ id: 'smSeam' + i, rect: q.concat([1, 1]), on: 'use', script: 'hw:sign', text: cx.flags.xornDone ? L.after : L.seam }); HW.USE_NAMES['smSeam' + i] = 'the seam'; });
  };
  HW.WHEREX[KEY] = function (t) { return t.x <= SM.NECK[0] + 1 && t.y >= SM.BOX[1] && t.y < SM.BOX[1] + SM.BOX[3] ? 'the dig off the road' : where0.apply(this, arguments); };
  HW.FLOORX[KEY] = function (def) { if (flo0) flo0.apply(this, arguments); def.noBurrow = '='; if (!def.hwDress) def.hwDress = SM.WHOLE; };
})();
