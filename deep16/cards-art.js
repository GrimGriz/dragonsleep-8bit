/* KNAVES AND BLADES: where each picture of the card table stands on art/kb_table.png. WRITTEN BY tools/kbcut-sheet.py (art 158): change that, not this.
   Each frame is [x, y, w, h, ax, ay] in sheet pixels; draw it at 1/scale of that. (ax, ay) is the point to pin: the bowl's foot, the coin's centre, the foot of a
   stack, the handful, the purse and the burning card; the jokers are pinned by their top left. One group's frames are one size with one anchor, so they swap in place.
   pot: empty, small, large, heaped; tip1 to tip4 play when it is taken, then empty. coin1 to coin6 loop. ace1 to ace6 play once, then gone.
   ribbon: the joker's plain foot, as shares of the frame's height, for the word (top, bottom). */
'use strict';
window.KBART = {
  src: 'art/kb_table.png', scale: 2, sheet: [934, 775], ribbon: [0.80, 0.97],
  frames: {
    pot_empty: [0, 0, 226, 223, 101, 181],
    pot_small: [228, 0, 226, 223, 101, 181],
    pot_large: [456, 0, 226, 223, 101, 181],
    pot_heaped: [684, 0, 226, 223, 101, 181],
    pot_tip1: [0, 225, 226, 223, 101, 181],
    pot_tip2: [228, 225, 226, 223, 101, 181],
    pot_tip3: [456, 225, 226, 223, 101, 181],
    pot_tip4: [684, 225, 226, 223, 101, 181],
    coin1: [0, 450, 45, 46, 23, 23],
    coin2: [47, 450, 45, 46, 23, 23],
    coin3: [94, 450, 45, 46, 23, 23],
    coin4: [141, 450, 45, 46, 23, 23],
    coin5: [188, 450, 45, 46, 23, 23],
    coin6: [235, 450, 45, 46, 23, 23],
    five: [282, 450, 50, 53, 25, 53],
    ten: [334, 450, 50, 79, 25, 79],
    handful: [386, 450, 84, 43, 42, 43],
    purse: [472, 450, 64, 63, 32, 63],
    joker_awake: [538, 450, 168, 233, 0, 0],
    joker_asleep: [708, 450, 168, 233, 0, 0],
    ace1: [878, 450, 56, 90, 26, 90],
    ace2: [0, 685, 56, 90, 26, 90],
    ace3: [58, 685, 56, 90, 26, 90],
    ace4: [116, 685, 56, 90, 26, 90],
    ace5: [174, 685, 56, 90, 26, 90],
    ace6: [232, 685, 56, 90, 26, 90]
  }
};
