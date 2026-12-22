/* DEEP16 -- SÓLSKAFT ON THE GRID: THE STREET LEVEL (11-11, the Sólskaft build seat, started by the lanes desk on Griz's word: "We should be able to start the solskaft iso
   opus now"). The first of the town's floors as iso roam -- the one he walks first -- built on his reshaping of 11-11 (TarlynsPit/wiki/solskaft.md §The shape, his words
   CANON; pours-2026-11.md) and the weigh of the same day (cloud-notes/solskaft-iso-roam-weigh-2026-11-11.md, its floor-by-floor plan checked against MAPS.edifice), with
   his answers to it recorded in ..\handoff-2026-10-14-the-story-build.md (11-11): "6 - deserves iso tbh"; "what if we put another 30 feet of mainstreet between the stone
   and the throne?"; "Go with the leans, I meant the edifice walls and it didn't have any real footage, dug out mountain is correct".

   ONE FLOOR ON THE DIAMONDS (SK.ROWS, 38 x 32, north up the screen's right as the inn's): the Edifice's own width (its facade 190 ft, columns 11-48 of MAPS.edifice =
   x 0-37 here, the vault doors at 18-19 on its own squares), the front wall at the south row, and main street running north in his three stretches --
     SOUTH, under the glass, seven squares (35 ft) -- trade: inside the doors the cart ramp going down on the west (along the front wall, its mouth at the west end) and the
       guest stable on the east (ready, long empty, a little old fodder), the narrow ramp up at the east wall beside it; the tollhouse in the front-west corner at the ramp
       (the trade-counter facing it, the scales under their cloth, the tariff board, the quartermaster's counter -- Ingrith's ledger-room off the hallway since PASS TWO, 11-12); one deep store a side, shut,
       two storeys -- the lodging over -- and one window lit over the west one (Ásdís Scalebeam's, CANON 11-11).
     THE COURT, under the light, six squares (30 ft) -- faith: the oathstone on its pedestal where the Sunshaft's circle on MAPS.edifice puts it (centre 29.5, 4.8 there =
       18.5, 10.2 here), the beam on it by day; Rekknar's temple on the west, the Dormant's on the east (the realm page's reading); each drawn with room for a stair and
       none cut (OPEN: "how does down through the temples fit?").
     THE CROWN, under the rock, six squares (his thirty feet) through an arch in the back rim -- one storey, lamp-lit, the hero-wall down both walls, the doors of the
       treasury, the mint and the assay on the west, the garrison's stair on the east; then the throne room's doors, and the throne empty on its dais.
   The doors off this floor (the vault doors, both ramps, the store fronts, the lodging, the assay, mint and treasury, the garrison's stair) are drawn and marked and lead
   nowhere yet: each says where it will go. No story scene is wired (Pyro's meeting, Ingrith, the muster, the night crew are the story build lane's); the people stand with
   the first game's words as PLACEHOLDERS (first/content, first/js/deep.js -- not rewritten).
   It rides the top levels' floors (js/mines.js M.FLOORS: `own`, `iso`), PAGED (the weigh's fog section: a floor painted as the camera comes to it), with a first-visit
   flag `seen:solskaft` (RULED 11-11 with the fog's five: "7 - sounds good"); no room mask yet. The seat's words here are invented.json solskaft-street-floor. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, M = D.mines, T = D.town, W = D.world, SK = D.solskaft = {};
  if (!M || !T) return;
  SK.KEY = 'solskaft';
  SK.W = 38; SK.H = 32;
  SK.Y = function (r) { return SK.H - 1 - r; }; // (r counted north from the front wall, as the weigh counts: r0 the facade, r14 the back rim, r21 the throne room's doors)

  // ---------------------------------------------------------------- THE ASSAY HOUSE FURNISHED (11-12, the Solskaft seat of the reset: ART-140, art-wanted 53, his "2 - props alone" --
  // nobody stands in it): a block six squares by three against the room's north and west walls, laid from its south-west square SK.ASSAY (x, r), so the room can move whole.
  // Each piece [the cell, dx, dr, its word's key, its squares along x]; the walls' pieces [the cell, dx along the north wall | dr up the west wall, its word's key]. The door side
  // (dx 5) and the middle row (dr 1) kept clear: every piece is reached from an open square beside it. Its furnace cold (the assay closed seventy years).
  SK.ASSAY = [9, 19]; // (PASS TWO, 11-12: the assay house off the hallway's west wall, its door at his (16, 11) -- r20)
  SK.PILLARS = [[10, 15], [12, 15], [10, 17], [12, 17], [25, 15], [27, 15], [25, 17], [27, 17]]; // (down the temple halls' two long sides, clear of the walk from the door to the god's piece -- PASS TWO, 11-12)
  SK.HALLBENCH = [[16, 17], [16, 21], [21, 17], [21, 21]]; // (the hallway's stone benches, each two squares up the wall from x, r -- PASS TWO, his "hallway can be empty with benches")
  SK.ASSAYLAY = [['muffle_furnace_cold', 0, 2, 'furnace'], ['standard_ledger', 2, 2, 'assayLedger'], ['touch_needle_table', 3, 2, 'needles'], ['dwarf_stool', 4, 2, null],
    ['assay_balance', 0, 0, 'balance'], ['stone_bench_x', 1, 0, null, 2], ['assay_buttons_and_ingots', 3, 0, 'buttons'], ['locked_weights_case', 4, 0, 'weights']];
  SK.ASSAYWALL = { L: [['guilds_mark_x', 1, 'mark'], ['crucibles_and_cupels_x', 5, 'shelf']], R: [['crucibles_and_cupels_y', 1, 'shelf']] };
  SK.assayWord = function (k) { return SK.S8[k] || SK.LINES[k]; }; // (the needles and the weights the first game's, the rest the seat's)
  SK.assayAt = function (dx, dr) { return [SK.ASSAY[0] + dx, SK.ASSAY[1] + dr]; };
  // ---------------------------------------------------------------- the floor, carved: rock everywhere, then the rooms cut out of it (x west to east, r south to north)
  SK.build = function () {
    var g = [], x, r, Y = SK.Y;
    for (var y = 0; y < SK.H; y++) { g.push([]); for (x = 0; x < SK.W; x++) g[y].push('#'); }
    var set = function (x0, r0, x1, r1, c) { for (var rr = r0; rr <= r1; rr++) for (var xx = x0; xx <= x1; xx++) g[Y(rr)][xx] = c; };
    set(18, 0, 19, 0, 'D');            // the vault doors, in the facade (the Edifice's columns 29-30)
    // SOUTH STRETCH (r1-r7): main street 8 wide, x 15-22
    set(15, 1, 22, 7, '=');
    set(6, 1, 14, 2, 'v'); set(5, 1, 5, 2, 'X');            // the cart ramp down, west along the front wall; its mouth at the west end (to the cart level)
    set(5, 3, 7, 3, 'K'); set(8, 3, 8, 3, '=');              // the tollhouse's trade-counter facing the ramp, its gate at the east end (west of it, rock: the ramp's cut)
    set(1, 4, 8, 6, '='); set(5, 6, 5, 6, 's');              // the tollhouse, the ledger-room's corner its own since PASS TWO (11-12, his "to make room for toll-booth area": Ingrith's room is off the hallway)
                 // the tollhouse; the scales under their cloth, in its corner by the quartermaster (moved 11-12 off the gate's one square in: they had shut him in -- his "no way to talk to the assay guy")
    set(6, 5, 7, 5, 'K');                                    // the quartermaster's counter (the clerk behind it, to the north)
    set(10, 3, 14, 7, 'S');                                  // the west store, shut, its lodging over (two storeys)
    set(23, 3, 27, 7, 'S');                                  // the east store, the same
    set(23, 1, 36, 2, '=');                                  // the stable's apron by the doors (the drill drills on the cart level since 11-12)
    set(36, 2, 36, 5, 'v'); set(36, 6, 36, 6, 'X');          // the narrow ramp up from below at the east wall (its mouth at the north end)
    // the stable's front on the apron a HALF-WALL, open above it, with an opening two squares wide (11-12, his note from live at 31,29: "stable area with half-wall (hallway
    // side, top open for ventilation) and a 2-square wide opening, small amount of hay somewhere") -- it had been a whole storey with a one-square door at 31
    set(29, 3, 34, 3, 'P'); set(31, 3, 32, 3, '=');
    set(29, 4, 34, 6, '=');                                  // the stable
    set(34, 7, 34, 7, 'u');                                  // (12-08: the cistern stair, up into the rock behind the trough to the cistern room over the stable -- SK.CISTERN)
    set(29, 6, 32, 6, 'm'); set(33, 6, 33, 6, 't'); set(30, 5, 30, 5, 'h'); set(29, 4, 29, 4, 'h'); // (the first forkful off 34, r5 since 12-19: with the trough it boxed in the cistern stair's foot -- his "not if the player can't get to it...") // its mangers, the trough off the cistern, the little fodder there is (a second forkful by the half-wall, seen over it from the street: his "small amount of hay somewhere")
    // THE COURT (r8-r13): the oathstone under the light; a temple each side
    set(13, 8, 24, 13, '=');
    set(18, 10, 19, 10, 'O');                                // the pedestal and the oathstone, in the Sunshaft's circle
    [[16, 1], [21, 1], [15, 7], [22, 7], [15, 10], [22, 10]].forEach(function (q) { set(q[0], q[1], q[0], q[1], 'i'); }); // the lamp standards (SK.LAMPS, 11-12)
    // (the court stands alone with the stone since PASS TWO, 11-12: the temples are off the hallway now, his "west temple corner at 16, 16")
    // THE BACK RIM (r14): an arch the hallway's width
    set(16, 14, 21, 14, '=');
    // THE HALLWAY (r15-r24, PASS TWO 11-12 -- his "I still expected/wanted hallway ... hallway can be empty with benches"): main street on under the rock, 6 wide, its rooms
    // either side behind walls (x15 west, x22 east), a door each; four stone benches along its walls clear of the doors (SK.HALLBENCH)
    set(16, 15, 21, 24, '=');
    SK.HALLBENCH.forEach(function (b) { set(b[0], b[1], b[0], b[1] + 1, 'w'); });
    // WEST: Rekknar's temple at the hallway's first corner (his "west temple corner at 16, 16"), a closed hall, its door on the hallway; four pillars; his ledger-stone
    // against the back wall; the door in the back wall to the stair down (through the cart level's rock to the funerary's west hallway)
    set(8, 15, 14, 17, '='); set(15, 16, 15, 16, 'D');
    SK.PILLARS.filter(function (q) { return q[0] < 18; }).forEach(function (q) { set(q[0], q[1], q[0], q[1], 'p'); });
    set(8, 16, 8, 16, 'L'); set(7, 15, 7, 15, 'D'); set(7, 13, 7, 14, 'X');
    // the assay house (his "assay at 16, 11": its door r20), furnished (SK.ASSAYLAY, ART-140 and ART-135)
    set(9, 19, 14, 21, '='); set(15, 20, 15, 20, 'D');
    SK.ASSAYLAY.forEach(function (p) { var a = SK.assayAt(p[1], p[2]); set(a[0], a[1], a[0] + (p[4] || 1) - 1, a[1], p[3] === 'needles' ? 'n' : 'w'); });
    // Ingrith's ledger-room, off the hallway's west side (his "or get to ingrinths from hallway door west side?"), her desk
    set(11, 23, 14, 24, '='); set(15, 23, 15, 23, 'D'); set(12, 24, 12, 24, 'l');
    // EAST, the mirror: the Dormant's temple (the empty cut in its north wall, SK.CUT), its stair down; the garrison's guardroom, their stair up at its back, a spear rack,
    // a bench; the petitioners' room, a bench, nobody waiting (the "something symmetric")
    set(23, 15, 29, 17, '='); set(22, 16, 22, 16, 'D');
    SK.PILLARS.filter(function (q) { return q[0] > 18; }).forEach(function (q) { set(q[0], q[1], q[0], q[1], 'p'); });
    set(30, 15, 30, 15, 'D'); set(30, 13, 30, 14, 'X');
    set(23, 19, 28, 21, '='); set(22, 20, 22, 20, 'D'); set(28, 20, 28, 21, 'u'); set(23, 21, 25, 21, 'R'); set(25, 19, 26, 19, 'K');
    set(23, 23, 26, 24, '='); set(22, 23, 22, 23, 'D'); set(24, 24, 25, 24, 'w');
    // THE THRONE ROOM further back and narrower (PASS TWO, his "throne room further back as needed - not so wide of a throne room"): its doors r25, the room r26-r30
    set(17, 25, 20, 25, 'D');
    set(10, 26, 27, 30, '=');
    set(18, 29, 19, 29, 'T');                                // the high seat on its dais (SK.DAIS)
    set(15, 28, 15, 28, 'b'); set(22, 28, 22, 28, 'b');      // braziers either side of the dais
    // THE TREASURY (12-03, the Sólskaft seat solskaft-1203, his "1 - lean" on its answer to his "Where would the architects have put the treasury room?"): a strongroom off the
    // throne room's west end, the king's own door in its west wall, the garrison's stair balancing it on the east; open and empty, as the realm has it (TarlynsPit/wiki/solskaft.md,
    // "the treasury -- open, empty"; the first game's deep.treasury). It had been a door on the cart level by the forge with no room behind it (11-11 night, his "mint and treasury
    // can go under by the forge"); the mint stays there, by the smelters, where the silver is parted
    set(SK.TREASURY[0], SK.TREASURY[1], SK.TREASURY[2], SK.TREASURY[3], '='); set(SK.TREASURY[2] + 1, 28, SK.TREASURY[2] + 1, 28, 'D');
    return g.map(function (row) { return row.join(''); });
  };
  SK.TREASURY = [3, 26, 8, 30]; // (x0 r0 x1 r1: the strongroom's floor; its door at x1 + 1, r28, in the throne room's west wall)
  SK.ROWS = SK.build();
  SK.LEGEND = { '#': 'dwarfWall', '=': 'dwarfFloor', D: 'doorway', v: 'skRamp', X: 'skMouth', p: 'skPillar', u: 'skStair', K: 'skCounter', l: 'skDesk', s: 'skScales', S: 'skStore', n: 'skCounter', w: 'skScales',
    R: 'skRackS', m: 'skManger', t: 'skTrough', h: 'skFodder', O: 'skOathstone', i: 'skLamp', L: 'skLedgerStone', T: 'skThrone', b: 'firepit', P: 'skHalfWall' };
  Object.assign(M.LAY, { doorway: M.LAY.doorway || ['d'], skRamp: ['='], skMouth: ['d', 'X'], skStair: ['d', 'X'], skCounter: ['K'], skDesk: ['K'], skScales: ['k'], skManger: ['k'], skHalfWall: ['k'],
    skTrough: ['w'], skFodder: ['k'], skRackS: ['S'], skPillar: ['k'], skOathstone: ['k'], skLamp: ['k'], skLedgerStone: ['k'], skThrone: ['k'] });
  Object.assign(M.ROOF, { skStore: 'U' });
  SK.ROOFS = { U: { h: 9, roof: 'stone', wall: 'stone' } }; // (the stores two storeys over the token, their lodging the upper one: as the inn's house -- js/inn.js In.ROOFS)

  // ---------------------------------------------------------------- where things are (x, r)
  SK.STONE = [18.5, 10];
  SK.TEMPLEWALLS = [[7, 14, 15, 18], [22, 14, 30, 18]]; // (x0 r0 x1 r1: each temple hall and its walls; SK.PILLARS and SK.HALLBENCH are set before the floor is carved, above)
  SK.ROOMSAT = { templeW: [8, 15, 14, 17], templeE: [23, 15, 29, 17], assay: [9, 19, 14, 21], guard: [23, 19, 28, 21], ledger: [11, 23, 14, 24], petition: [23, 23, 26, 24], hall: [16, 15, 21, 24], throne: [10, 26, 27, 30], treasury: SK.TREASURY }; // (x0 r0 x1 r1, PASS TWO; the treasury 12-03)
  SK.LAMPS = [[16, 1, 'door'], [21, 1, 'door'], [15, 7, 'night'], [22, 7, 'night'], [15, 10, 'night'], [22, 10, 'night']]; // (11-12, his "not seeing the light sources on either side at the night scene": a lamp standard on each lamp's square -- the vault doors' burn always, the street's and the court's by night)
  SK.WHOLE = true;      // (the oathstone's middle: the Sunshaft's circle on MAPS.edifice, centre 29.5, 4.8 = local 18.5, 10.2)
  SK.DAIS = [14, 27, 23, 30]; // (the dais, x0 r0 x1 r1: drawn, not raised -- a step of height on the grid is ten feet)
  SK.CUT = [26, 17];          // (the Dormant's empty cut, in the hall's north wall over this square -- PASS TWO, 11-12)
  SK.WINDOW = [15, 3];        // (the lit window, high on the west store's face over this street square: Ásdís's -- over the lodging door since 11-12, the way up)
  SK.FOLK = [ // the first game's people who belong on this floor, with its looks (first/content/maps/solskaft.json), stood where the street puts them
    { id: 'pyro', at: [17, 1], dir: 'up', kind: 'trooper', sheet: 'pyro_p1' },     // (at the vault door, always -- CANON 07-24; 11-12, cutter-pyro: on his own town figure, pyro_p1, the art desk's ART-141 in all eight facings -- tools/pyro-town-sheet.py; his fight sheet pyro_p2 is his fights')
    { id: 'ketil', at: [20, 1], dir: 'up', kind: 'trooper', sheet: 'ketil_p1' },   // (beside him: "I stand beside him and count who goes by"; 11-13, the garrison cutter: on the trooper's town figure, trooper_p1, ART-142; 11-20, cutter-1120b: on his own, ketil_p1, the art desk's ART-149 in all eight facings -- tools/road-town-sheet.py, art-wanted 91)
    { id: 'quartermaster', at: [6, 6], dir: 'down', kind: 'trooper' },              // (behind the quartermaster's counter, in the tollhouse)
    { id: 'yardhand', at: [33, 5], dir: 'up', kind: 'trooper' },                    // (by the stable's trough: his word is the wheel and the fountains)
    { id: 'shaftwatch', at: [21, 12], dir: 'left', kind: 'trooper' }                // (by the oathstone: his word is the light)
  ];

  // ---------------------------------------------------------------- the words: the first game's signs verbatim where it has them (first/content/maps/solskaft.json, solskaft_deep.json,
  // first/content/text.json); the seat's where it has none, and every door's "where it will go" (invented.json solskaft-street-floor)
  SK.S8 = {
    scales: 'The assay-scales, under a cloth. Nobody has lifted it in seventy years; the dust on it is even.',
    tariff: 'THE TARIFF. Ingots by the stamp, lead by the pig, litharge by the jar. Charcoal, timber, salt, tallow, rope and bone-ash down. The prices are in a coin with a king\'s face nobody uses now.',
    throne: 'The high seat of the Silversands, on its dais. Empty. He stands at the door.',
    oath: 'The oath-stone of the Silversands, directly below the empty seat. Every one of them put a hand here once; the band of gold is worn bright at hand height. At noon the light lands here.',
    hero: 'The hero-wall: the highway\'s dead, names cut in rows. Where a row stops short, a family stopped.',
    rekknar: 'Rekknar\'s ledger-stone. Every line on it balances.',
    dormant: 'A plain cut in the rock with nothing in it. The Dormant\'s.',
    mint: 'The mint. A warranted door, and the runes are whole. The king sealed it.',
    needles: 'The touch-needles, laid out in their order. When the assay here closed, Fountain Street had to learn to weigh.',
    weights: 'A locked case: the standard weights of the assay, dwarven-true, each in its cut. The key is not here.',
    brick: 'Brick, and a red mark cut across it. The old cut a shaft crew broke into, sixty years ago. The water went bad through here, and then the town burned.'
  };
  SK.LINES = {
    arrive: ['Sólskaft, inside the vault doors: main street runs straight back into the mountain -- the stores under the glass, the oathstone in the light, and past it, under the rock, the way to the throne.'],
    hello: 'Main street: the ramp down on the left, the stable on the right, the court and the oathstone ahead; past the arch the hallway, the temples and the rooms off it, and the throne room.',
    counter: 'The trade-counter: a cart going down the ramp paid here.',
    ledger: 'Ingrith\'s ledger-room: a desk, a lamp, and the ledger.',
    stable: 'The guest stable: stalls swept and ready, mangers empty. There is a little fodder, and it is old.',
    trough: 'The trough. Its water comes down from the cistern over the stable, the same as the fountains\' out front.',
    fodder: 'The fodder: a forkful or two, gone grey. Nobody has stabled a horse here in a long time.',
    window: 'Up over the west store, one window lit. Somebody lives in the lodging.',
    rekknarIn: 'Rekknar\'s temple: a hall of pillars, lamplit, the ledger-stone against the back wall; a door in its corner to the stair down.',
    dormantIn: 'The Dormant\'s temple: a hall of pillars, bare walls, a cut in the far one with nothing in it; a door at the back to the stair down.',
    assayIn: 'The assay house: the needles laid out, the weights locked away, nobody at the table.',
    hallBench: 'A stone bench along the hallway wall, where folk sat to wait on the high seat.',
    ledgerIn: 'Ingrith\'s ledger-room, off the hallway: a desk, a lamp, and the ledger.',
    petitionIn: 'The petitioners\' room: a bench along the wall, where folk waited to be called before the high seat. Nobody is waiting.',
    petitionBench: 'The petitioners\' bench, worn hollow in two places.',
    guardIn: 'The garrison\'s guardroom at the foot of their stair: a rack of spears, a bench, the stair going up into the rock.',
    rack: 'A rack of spears, every one oiled.',
    bench: 'A bench worn smooth by a season of waiting for the relief.',
    // (the assay house's other pieces, 11-12: the seat's words -- invented.json solskaft-assay-words)
    furnace: 'The muffle furnace, cold. Its iron door is shut on old grey ash.',
    balance: 'The assay balance in its glass case: a brass beam and two pans, hanging level. Nothing has been weighed on it in seventy years.',
    assayLedger: 'The standard ledger, shut on its lectern. Every mark the assay stamped is in it, and the house it stamped it for.', // (its own key since 11-12 PASS TWO: as `ledger` it had taken Ingrith's desk's line)
    buttons: 'Silver buttons in two rows, each cupelled and weighed, and three ingots with the assay\'s stamp -- left on the table the day it closed.',
    mark: 'The assayers\' mark, cut in a dressed panel: a balance over a mountain.',
    shelf: 'A shelf of clay crucibles and bone-ash cupels, dry, stacked, waiting for silver.'
  };
  // the doors that lead off this floor, drawn and marked: where each will go (none of them opens yet)
  SK.DOORS = [
    { id: 'vault', at: [[18, 0], [19, 0]], step: true, title: 'THE VAULT DOORS', say: ['Out through the vault doors: Fountain Street and the fountains.'], to: 'Silverton, the Gate Plaza at the Edifice\'s foot.', cross: true },
    { id: 'rampW', at: [[5, 1], [5, 2]], step: true, title: 'THE CART RAMP', say: ['The cart ramp goes down under the west stores: the wagon holding and the loading lane.'], to: 'the cart level.', go: ['solskaft_cart', 5, null, [-1, 0]] },
    { id: 'rampE', at: [[36, 6]], step: true, title: 'THE NARROW RAMP', say: ['The narrow ramp up from the cart road\'s loop, coming out beside the stable.'], to: 'the cart level.', go: ['solskaft_cart', 36, 7, [0, -1]] },
    { id: 'templeW', at: [[7, 13], [7, 14]], step: true, title: 'THE STAIR DOWN', say: ['Down from Rekknar\'s temple to the funerary.'], to: 'the funerary.', go: ['solskaft_below', 6, null, [0, 1]] },
    { id: 'templeE', at: [[30, 13], [30, 14]], step: true, title: 'THE STAIR DOWN', say: ['Down from the Dormant\'s temple to the funerary.'], to: 'the funerary.', go: ['solskaft_below', 31, null, [0, 1]] },
    { id: 'stair', at: [[28, 20], [28, 21]], step: true, title: 'THE GARRISON\'S STAIR', say: ['A stair up into the rock: the garrison\'s, to the armory and the quarters behind the waterfall.'], to: 'the garrison\'s floor behind the falls (not yet built).' },
    // (the two stores' words without "(not yet built)" or "when it is open", 12-03: story-closed, his "they're storyline closed unless you're referencing something else", then
    // "4 - looks handled" -- the shut stores of a hold mostly sealed or dark, the realm's frame)
    { id: 'storeW', at: [[14, 4], [14, 5]], title: 'A TRADE STORE', say: ['A trade store, shut. Its wagons were loaded downstairs while their merchants shopped up here.'], to: 'nowhere now: shut, its loading on the cart level below.' },
    { id: 'lodgeW', at: [[14, 3]], title: 'THE LODGING DOOR', say: ['The lodging door, the one lit window over it: somebody\'s home up there, up the stair inside.'], to: 'Ásdís Scalebeam\'s place over the west store.', go: ['solskaft_asdis', 2, 3, [1, 0], 'raw'] },
    { id: 'storeE', at: [[23, 4], [23, 5], [23, 6]], title: 'A STORE OF FINISHED GOODS', say: ['A store of finished and fashioned things, shut.'], to: 'nowhere now: shut, its loading on the cart level below.' },
  ];
  (function () { var S8 = SK.S8, Ln = SK.LINES, o = {}; o[S8.scales] = 'the scales'; o[S8.tariff] = 'the tariff board'; o[S8.throne] = 'the high seat'; o[S8.oath] = 'the oathstone'; o[S8.hero] = 'the hero-wall';
    o[S8.rekknar] = 'Rekknar\'s ledger-stone'; o[S8.dormant] = 'the Dormant\'s cut'; o[Ln.counter] = 'the trade-counter'; o[Ln.ledger] = 'the ledger desk'; o[Ln.trough] = 'the trough'; o[Ln.fodder] = 'the fodder'; o[Ln.window] = 'the lit window'; SK.LABEL = o; })();
  SK.L = function (k) { return D.counter && D.counter.L ? D.counter.L(k) : k; };
  SK.doorById = function (id) { return SK.DOORS.concat(SK.CDOORS || [], SK.BDOORS || [], SK.LDOORS || [], SK.UPDOORS || SK.GDOORS || []).filter(function (z) { return z.id === id; })[0] || null; };
  SK.doorAt = function (x, r) { for (var i = 0; i < SK.DOORS.length; i++) if (SK.DOORS[i].at.some(function (q) { return q[0] === x && q[1] === r; })) return SK.DOORS[i]; return null; };
  SK.doorSay = function (d) {
    var c = SK.cdoorSay && SK.cdoorSay(d); if (c) return c;
    var said = d.say8 ? [SK.L(d.say8)] : d.id === 'mint' ? [SK.S8.mint] : d.id === 'assay' ? [SK.S8.needles] : d.say.slice();
    return ['{y}' + d.title + '{/}'].concat(said, ['{g}Where it goes: ' + d.to + '{/}']);
  };
  // the people's words: the first game's (content/npcs.json by T.say), and for the two whose first-game word is a scene, the line that stands when the scene is past
  SK.WORDS = {
    pyro: function () { return [SK.L('deep.pyro1')]; }, // (no "(His meeting at the door is the story's scene, to come.)" (11-16, Griz: "the is to come lines is either removed or built, not reworded" -- removed, the words-and-boxes seat))
    quartermaster: function () { var s = ((DS.DATA || {}).shops || {}).qm || {}; return [s.greeting || '']; } // (his counter open since 11-15: js/counter.js C.VENDORS.quartermaster)
  };

  // ---------------------------------------------------------------- the floor in the first game's shape (js/mines.js M.floor reads it): the light by the hour, the people, the squares' words
  SK.isDay = function (h) { return !M.night(h); };
  SK.lights = function (h) {
    var out = [], lamp = function (id, x, r, b, d) { out.push({ id: id, kind: 'map', x: x, y: SK.Y(r), bright: b || 10, dim: d || 10, color: 'fire', flame: true, seep: true }); };
    if (SK.isDay(h)) {
      out.push({ id: 'skBeam', kind: 'map', x: 18, y: SK.Y(10), bright: 15, dim: 25, color: 'bone', flame: false, seep: true });   // (the Sunshaft on the stone)
      out.push({ id: 'skBeam2', kind: 'map', x: 19, y: SK.Y(10), bright: 15, dim: 25, color: 'bone', flame: false, seep: true });
      [[18, 4], [12, 5], [25, 5], [18, 7]].forEach(function (q, i) { out.push({ id: 'skGlass' + i, kind: 'map', x: q[0], y: SK.Y(q[1]), bright: 10, dim: 20, color: 'bone', flame: false, seep: true }); }); // (the south stretch, open up to the orchard's floor: its light from the glass by day)
    } else { lamp('skCourtW', 15, 10); lamp('skCourtE', 22, 10); lamp('skStreetW', 15, 7); lamp('skStreetE', 22, 7); }
    lamp('skDoorW', 16, 1); lamp('skDoorE', 21, 1);                                   // (the vault doors' lamps)
    lamp('skToll', 5, 5, 5, 10); lamp('skLedger', 13, 24, 5, 5); lamp('skStable', 31, 4, 5, 10);
    lamp('skRekknar', 11, 16, 10, 10); lamp('skDormant', 26, 16, 10, 10); lamp('skAssayL', 12, 20, 5, 10); lamp('skGuardL', 25, 20, 5, 10); // (the halls and the rooms lamplit inside)
    [15, 19, 24].forEach(function (r) { lamp('skHallwayW' + r, 16, r, 5, 10); }); [15, 19, 24].forEach(function (r) { lamp('skHallwayE' + r, 21, r, 5, 10); }); // (the hallway under the rock: lamplight, day and night -- PASS TWO)
    lamp('skThrone', 18, 27, 10, 15); lamp('skHallW', 11, 27, 5, 10); lamp('skHallE', 26, 27, 5, 10);
    return out;
  };
  SK.LABEL = SK.LABEL || {}; // (the HUD's name for each sign by its words: js/roam.js R.USE_NAME)
  SK.sign = function (x, r, text) { var lb = SK.LABEL[text]; return { id: 'sign' + x + '_' + r, rect: [x, SK.Y(r), 1, 1], on: 'use', script: 'sk:sign', text: text, label: lb }; };
  SK.map = function (hour) {
    var trig = [], Y = SK.Y;
    trig.push(SK.sign(5, 6, SK.S8.scales), SK.sign(7, 7, SK.S8.tariff), SK.sign(18, 10, SK.S8.oath), SK.sign(19, 10, SK.S8.oath), SK.sign(18, 29, SK.S8.throne), SK.sign(19, 29, SK.S8.throne),
      SK.sign(8, 16, SK.S8.rekknar), SK.sign(SK.CUT[0], SK.CUT[1] + 1, SK.S8.dormant), SK.sign(12, 24, SK.LINES.ledger), SK.sign(33, 6, SK.LINES.trough), SK.sign(30, 5, SK.LINES.fodder), SK.sign(29, 4, SK.LINES.fodder));
    for (var x = 5; x <= 7; x++) trig.push(SK.sign(x, 3, SK.LINES.counter));
    SK.ASSAYLAY.forEach(function (p) { if (!p[3]) return; for (var i = 0; i < (p[4] || 1); i++) { var a = SK.assayAt(p[1] + i, p[2]); trig.push(SK.sign(a[0], a[1], SK.assayWord(p[3]))); } }); // (the assay house's pieces, 11-12)
    SK.ASSAYWALL.L.forEach(function (w) { var a = SK.assayAt(w[1], 3); trig.push(SK.sign(a[0], a[1], SK.assayWord(w[2]))); }); SK.ASSAYWALL.R.forEach(function (w) { var a = SK.assayAt(-1, w[1]); trig.push(SK.sign(a[0], a[1], SK.assayWord(w[2]))); });
    trig.push(SK.sign(23, 21, SK.LINES.rack), SK.sign(24, 21, SK.LINES.rack), SK.sign(25, 21, SK.LINES.rack), SK.sign(25, 19, SK.LINES.bench), SK.sign(26, 19, SK.LINES.bench));
    SK.HALLBENCH.forEach(function (b) { trig.push(SK.sign(b[0], b[1], SK.LINES.hallBench), SK.sign(b[0], b[1] + 1, SK.LINES.hallBench)); }); trig.push(SK.sign(24, 24, SK.LINES.petitionBench), SK.sign(25, 24, SK.LINES.petitionBench)); // (the hallway's benches, the petitioners' -- PASS TWO) // (the assay house and the guardroom; the hero-wall gone down to the funerary's north hallway, RE-CUT 11-11 night)
    trig.push({ id: 'skAssay', rect: [15, Y(20), 1, 1], on: 'step', script: 'sk:sign', text: SK.LINES.assayIn, once: true }, { id: 'skGuard', rect: [22, Y(20), 1, 1], on: 'step', script: 'sk:sign', text: SK.LINES.guardIn, once: true },
      { id: 'skLedgerIn', rect: [15, Y(23), 1, 1], on: 'step', script: 'sk:sign', text: SK.LINES.ledgerIn, once: true }, { id: 'skPetition', rect: [22, Y(23), 1, 1], on: 'step', script: 'sk:sign', text: SK.LINES.petitionIn, once: true },
      { id: 'skTreasury', rect: [SK.TREASURY[2] + 1, Y(28), 1, 1], on: 'step', script: 'sk:sign', text8: 'deep.treasury', once: true }); // (in at its door: the first game's word, "Open, and empty" -- 12-03)
    // (the lit window's signs gone 11-12: the window is over the lodging door, whose E names it -- "the one lit window over it" -- and a lamp standard stands at row 7)
    SK.DOORS.forEach(function (d) { d.at.forEach(function (q, i) { trig.push({ id: 'door_' + d.id + i, rect: [q[0], Y(q[1]), 1, 1], on: d.step ? 'step' : 'use', script: 'sk:door', door: d.id }); }); });
    trig.push({ id: 'skStable', rect: [31, Y(3), 1, 1], on: 'step', script: 'sk:sign', text: SK.LINES.stable, once: true },
      { id: 'skRekknar', rect: [15, Y(16), 1, 1], on: 'step', script: 'sk:sign', text: SK.LINES.rekknarIn, once: true },
      { id: 'skDormant', rect: [22, Y(16), 1, 1], on: 'step', script: 'sk:sign', text: SK.LINES.dormantIn, once: true });
    trig.forEach(function (t) { var d0 = t.door && SK.DOORS.filter(function (z) { return z.id === t.door; })[0], lb = t.label || (d0 && d0.title.toLowerCase().replace(/^(?!the )/, 'the ')); if (lb && D.roam && D.roam.USE_NAME) D.roam.USE_NAME[t.id] = lb; });
    var npcs = SK.FOLK.map(function (p) { return { id: p.id, x: p.at[0], y: Y(p.at[1]), look: p.id, dir: p.dir }; });
    return { id: SK.KEY, name: 'Sólskaft', rows: SK.ROWS.slice(), legend: SK.LEGEND, music: 'dungeon', exits: {}, dark: true, lights: SK.lights(hour), npcs: npcs, triggers: trig, chests: [] };
  };
  M.FLOORS[SK.KEY] = { src: SK.KEY, own: true, map: SK.map, door: 'solskaft', place: 'Sólskaft', sub: 'the street level: main street', save: true, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: M.seepPhase, phaseLine: function (h) { return M.night(h) ? 'Night in Sólskaft: the glass is dark, and the street goes by its lamps.' : 'Day on the glass: the light comes down the shaft onto the stone.'; },
    gates: { doors: [18, SK.Y(1), [0, -1]], court: [18, SK.Y(8), [0, -1]], crown: [18, SK.Y(15), [0, -1]], throne: [18, SK.Y(27), [0, -1]], rampW: [15, SK.Y(1), [1, 0]], rampE: [36, SK.Y(1), [0, 1]], templeW: [9, SK.Y(16), [-1, 0]], templeE: [28, SK.Y(16), [1, 0]] } }; // (save: false -- no way in from THE WORLD yet, so a SAVE here would have no door to stand the party at)
  // (the ramps stepped as the Keeper's flooded stair is, 11-11 night: SK.sheights / SK.cheights -- js/iso.js `heights`, a step a square at most, the grid walks it)
  // (the cart level's west ramp, 11-12 his note from live at 5,30: "i can't find my way back up the stairs I just went down" -- the ramp is the street's (it walks down it from
  // the doors past the tollhouse's gate, SK.RAMPH.w), and the cart level holds its FOOT: the way back up is the one step east of where the party comes down, up onto the ramp
  // at the street's own height there (1), to the street's ramp beside its mouth; under the rest of it, rock. It had been walked a second time on this floor, nine squares to a
  // stair at its far end, level for six of them -- the street dropping at its west end and this floor rising at its east)
  SK.RAMPC = { 6: 1, 5: 0 };
  SK.RAMPH = { w: { 14: 3, 13: 3, 12: 3, 11: 3, 10: 3, 9: 3, 8: 3, 7: 2, 6: 1, 5: 0 }, n: { 1: 3, 2: 3, 3: 2, 4: 1, 5: 1, 6: 0 } };
  SK.sheights = function () { return SK.ROWS.map(function (row, y) { var r = SK.H - 1 - y, out = ''; for (var x = 0; x < row.length; x++) { var h = 3; if ((r === 1 || r === 2) && x >= 5 && x <= 14) h = SK.RAMPH.w[x]; else if (x === 36 && r >= 2 && r <= 6) h = SK.RAMPH.n[r]; out += String(h); } return out; }); };
  SK.cheights = function () { return SK.CROWS.map(function (row, y) { var r = SK.H - 1 - y, out = ''; for (var x = 0; x < row.length; x++) { var h = 0; if ((r === 1 || r === 2) && SK.RAMPC[x] != null) h = SK.RAMPC[x]; else if (x === 36 && r === 6) h = 1; out += String(h); } return out; }); }; // (the narrow ramp's foot the same, 11-12: the one step up at r6, the street's ramp at 1 there)
  SK.isFloor = function (key) { return key === SK.KEY || key === SK.CART || key === 'solskaft_below' || key === 'solskaft_asdis' || !!(SK.UP && SK.UP[key]); }; // (the floors above, 12-03: the garrison, the falls-works, the orchard -- SK.UP)
  SK.CART = 'solskaft_cart';
  SK.folkOf = function (id) { return (SK.CFOLK_ALL ? SK.CFOLK_ALL() : SK.FOLK.concat(SK.CFOLK || [])).filter(function (p) { return p.id === id; })[0] || null; };
  SK.sheetOf = function (id) { var f = SK.folkOf(id); return f && f.sheet; };
  var floor0 = M.floor;
  M.floor = function (key, q, flags, hour) {
    var def = floor0.apply(this, arguments); if (!SK.isFloor(key)) return def;
    flags = flags || {};
    var cart = key === SK.CART, below = key === SK.BELOW, lodge = SK.isLodge && SK.isLodge(key), up = SK.UP && SK.UP[key];
    if (below) def.heights = SK.bheights(); else if (cart) def.heights = SK.cheights(); else if (key === SK.KEY) def.heights = SK.sheights(); // (the tiers a true heightmap: js/iso.js `heights`, a step a tier as the grid walks it)
    def.page = true;            // (paged: painted in pieces as the camera comes to it -- the weigh's measure, ~0 at the door; RULED 11-11, "7 - sounds good")
    def.ft = 5; def.stone = 'grey'; def.hud = 'Sólskaft'; def.where = function () { return SK.where(); };
    def.roofs = Object.assign({}, def.roofs, SK.ROOFS);
    if (!lodge && !up) def.doorClick = SK.doorClick; // (a click on a door drawn in its wall: in by it -- js/roam.js, as Silverton's T.doorClick; 11-12, his "doors like this to be clickable like silverton?")
    def.under = def.rows.map(function (row) { return row.split('').map(function (c) { return 'kKwUWf'.indexOf(c) >= 0 ? '=' : ' '; }).join(''); }); // (the dressed stone under the things standing on it, as the inn's boards: js/iso.js `under`)
    def.people.forEach(function (p) { var f = SK.folkOf(p.id); if (f) p.kind = f.kind; });
    var h = hour != null ? hour : M.hourNow(q), first = !flags['seen:' + key]; flags['seen:' + key] = 1; // (the first-visit flag, by floor: the fog's small half -- seen:solskaft, seen:solskaft_cart)
    def.firstVisit = first;
    // (a player's words, the hour added by js/roam.js R.script as on every floor's line: 11-16, the words-and-boxes seat -- not "on the grid's diamonds (38 x 32 squares)")
    def.hello = ['{y}SÓLSKAFT{/}, ' + (lodge ? SK.LODGE[key].name : up ? up.name : below ? 'the funerary, under the oathstone' : cart ? 'the cart level' : 'the street level') + '.']
      .concat(first ? (lodge ? SK.LLINES.arrive : up ? up.lines.arrive : below ? SK.BLINES.arrive : cart ? SK.CLINES.arrive : SK.LINES.arrive) : [], [lodge ? SK.LLINES.hello : up ? up.lines.hello : below ? SK.BLINES.hello : cart ? SK.CLINES.hello : SK.LINES.hello, '{g}Click to walk, or the arrows. E: a word, a door. O: the formation. L: the floor map.{/}']);
    return def;
  };
  // A CLICK ON A DOOR DRAWN IN ITS WALL (11-12, his note from live at 15,28, the lodging door: "doors like this to be clickable like silverton?"): Silverton's way -- js/town.js
  // T.doorClick, a top view's -- on the diamonds. Each door used by E (not stepped onto) stands on a solid square; its face the eye sees is toward an open square east of it
  // (its R face) or south of it (its L face), the threshold; the face is drawn up from that edge. The pointer on that face (a square's width round the edge's middle, from the
  // floor to a door's height) is the door: { trig, sq } -- the threshold, walked onto and the door used from it (js/roam.js R.walkInto). A door whose faces turn from the eye
  // (the east store's, on its west face) is E's only, as before
  SK.doorClick = function (B, sx, sy) {
    var R = D.roam, def = R && R.def, m = D.iso.map; if (!def || !m || !SK.isFloor(def.key) || (SK.isLodge && SK.isLodge(def.key))) return null;
    var list = def.key === SK.CART ? SK.CDOORS : def.key === SK.BELOW ? SK.BDOORS : SK.DOORS, trigs = (def.src8 && def.src8.triggers) || [], z = D.iso.inWorld ? 1 : D.iso.zoom, best = null;
    list.forEach(function (d) {
      if (d.step) return;
      d.at.forEach(function (q, i) {
        var y = SK.Y(q[1]), tr = trigs.filter(function (t) { return t.id === 'door_' + d.id + i; })[0]; if (!tr) return;
        [[1, 0], [0, 1]].forEach(function (o) {
          var th = m.at(q[0] + o[0], y + o[1]); if (!th || !th.open || th.walk === false) return;
          var c1 = D.iso.center(q[0], y, th.gz), c2 = D.iso.center(th.x, th.y, th.gz), e = D.iso.toScreen((c1.x + c2.x) / 2, (c1.y + c2.y) / 2);
          var dx = Math.abs(sx + 0.5 - e.x), up = e.y - (sy + 0.5);
          if (dx <= 18 * z && up >= -2 * z && up <= 64 * z && (!best || th.x + th.y > best.sq[0] + best.sq[1])) best = { trig: tr, sq: [th.x, th.y] };
        });
      });
    });
    // (12-19, his note on Asmund's card, "nothing happened, niche should be clickable", and his NOTE at 15,29 "card not triggered?": the funerary's niches, shrines and signs
    // stand on solid squares, which iso.pick never picks, so a click on one walked nowhere -- each USE in a wall answers a click on its face as a door does, from the square
    // in front of it: walked onto it, then used, as E; the solskaft-inn seat)
    // (12-21: the funerary's own niches are cut to knee-high slabs, not walls -- SK.nicheClick, below, takes them by what is drawn)
    if (!best && def.key === SK.BELOW && SK.nicheClick) { var nk = SK.nicheClick(B, sx, sy); if (nk) return nk; }
    if (!best) trigs.forEach(function (tr) {
      if (def.key === SK.BELOW && tr.script === 'sk:niche') return;
      if (tr.on !== 'use' || !tr.script || /^door_/.test(tr.id || '') || !tr.rect || tr.rect[2] !== 1 || tr.rect[3] !== 1) return;
      var q = tr.rect, s0 = m.at(q[0], q[1]); if (!s0 || s0.open) return;
      [[1, 0], [0, 1]].forEach(function (o) {
        var th = m.at(q[0] + o[0], q[1] + o[1]); if (!th || !th.open || th.walk === false) return;
        var c1 = D.iso.center(q[0], q[1], th.gz), c2 = D.iso.center(th.x, th.y, th.gz), e = D.iso.toScreen((c1.x + c2.x) / 2, (c1.y + c2.y) / 2);
        var dx = Math.abs(sx + 0.5 - e.x), up = e.y - (sy + 0.5);
        if (dx <= 14 * z && up >= 2 * z && up <= 52 * z && (!best || th.x + th.y > best.sq[0] + best.sq[1])) best = { trig: tr, sq: [th.x, th.y] };
      });
    });
    return best;
  };
  // the HUD's place by where the party stands
  SK.where = function () {
    var t = D.roam && D.battle && D.battle.roam && D.battle.roam.token, key = D.roam && D.roam.def && D.roam.def.key; if (!t) return 'main street';
    var r = SK.H - 1 - t.y;
    if (SK.isLodge && SK.isLodge(key)) return SK.LODGE[key].name;
    if (SK.UP && SK.UP[key]) return SK.UP[key].where(t); // (the floors above, 12-03)
    if (key === SK.BELOW) return SK.where3(t);
    if (key === SK.CART && r >= 26 && t.x >= 23 && t.x <= 25) return 'the mine lift\'s landing'; // (12-03)
    if (key === SK.CART) return r <= 7 && t.x <= 8 ? 'the wagon holding' : r <= 2 && t.x <= 14 ? 'the cart ramp' : t.x === 36 && r <= 6 ? 'the narrow ramp' : r <= 14 && t.x >= 9 && t.x <= 13 ? 'the west loading lane' : r <= 14 && t.x >= 24 && t.x <= 28 ? 'the east loading lane' : r <= 14 && t.x <= 8 ? 'the shroom farm' : r <= 14 && t.x >= 29 ? 'the road to the narrow ramp' : r <= 14 ? 'the road round the drum' : r >= 15 && r <= 17 && t.x >= 10 && t.x <= 13 ? 'the road behind the drum, at the mint\'s door' : r <= 17 && t.x <= 30 ? 'the road behind the drum' : t.x >= 31 ? 'the highway\'s mouth' : t.x <= 10 ? 'the Forge-Father\'s temple' : t.x <= 22 ? 'the forge' : 'the smelters';
    if (r >= 13 && r <= 15 && (t.x === 7 || t.x === 30)) return 'the stair down';
    if (r === 7 && t.x === 34) return 'the cistern stair'; // (12-08)
    var rm = function (k) { var b = SK.ROOMSAT[k]; return t.x >= b[0] && t.x <= b[2] && r >= b[1] && r <= b[3]; }; // (PASS TWO, 11-12: the hallway and the rooms off it)
    if (r >= 25 && rm('treasury')) return 'the treasury'; // (12-03: the strongroom off the throne room's west end)
    if (r >= 15 && r <= 24) return rm('templeW') ? 'Rekknar\'s temple' : rm('templeE') ? 'the Dormant\'s temple' : rm('assay') ? 'the assay house' : rm('guard') ? 'the garrison\'s guardroom' : rm('ledger') ? 'Ingrith\'s ledger-room' : rm('petition') ? 'the petitioners\' room' : 'the hallway, under the rock';
    return r <= 0 ? 'the vault doors' : r <= 7 ? (t.x <= 9 && r >= 3 ? 'the tollhouse' : t.x >= 28 && r >= 3 ? 'the guest stable' : 'main street, under the glass') : r <= 14 ? 'the court of the oathstone' : 'the throne room';
  };
  // the people's figures: the garrison's trooper and sergeant (data/foes.js), Pyro his own town figure (pyro_p1, 11-12; his fight sheet js/classes.js pyro_p2)
  var people0 = T.people;
  T.people = function (B) {
    people0.apply(this, arguments);
    var def = D.roam && D.roam.def; if (!def || !SK.isFloor(def.key)) return;
    var want = [];
    B.units.forEach(function (u) { var sh = typeof u.npc === 'string' && SK.sheetOf(u.npc); if (sh && (!D.SHEETS || D.SHEETS[sh] !== undefined || true)) { u.sheet = sh; want.push(sh); } if (typeof u.npc === 'string' && SK.JOB[u.npc]) u.name = SK.JOB[u.npc]; }); // (each by his job, not "Trooper": SK.JOB, 11-18)
    if (want.length && D.spr && D.spr.prefetch) D.spr.prefetch(want);
  };
  // a word with one of them: the first game's, or the standing line for the two whose first word is a scene
  var fire0 = T.fire;
  T.fire = function* (B, trig) {
    var def = D.roam.def;
    if (def && SK.isFloor(def.key) && trig.town === 'talk' && (SK.WORDS[trig.npc] || trig.npc === 'asdis') && !(SK.DWARF && SK.DWARF[trig.npc] && D.counter && D.counter.takes(trig.npc))) { // (a dwarf in costume: the counter's screen, below)
      if (trig.npc === 'asdis' && SK.asdisTalk) { yield* SK.asdisTalk(B, B.units.filter(function (x) { return x.npc === 'asdis'; })[0]); return; } // (her offer, the first game's way)
      var u = B.units.filter(function (x) { return x.npc === trig.npc; })[0], t = B.roam.token;
      if (u && !u.holdFacing) u.facing = D.spr.facingFor(t.x - u.x, t.y - u.y);
      if (trig.npc === 'pyro' && D.counter && D.counter.takes('pyro') && D.SHEETS && D.SHEETS.pt_pyro) { yield* D.counter.talk(B, 'pyro'); return; } // (11-12, the inn seat on the lanes desk's relay: the king's word on his talking portrait, pt_pyro -- js/counter.js C.VENDORS.pyro)
      B.card(D.roam.wrap(['{y}' + (u ? u.name : trig.npc) + '{/}'].concat(SK.WORDS[trig.npc](B))), 420); D.sfx('popup'); yield 20; return;
    }
    yield* fire0.apply(this, arguments);
  };
  // Pyro's word on his face (js/counter.js C.talk): the line grave -- "a compliment, and a warning" -- then the note that his meeting is to come, attentive
  if (D.counter && D.counter.SCRIPTS) D.counter.SCRIPTS.pyro = function* (sc) { var w = SK.WORDS.pyro(); yield sc.say([w[0]], 'grave'); if (w[1]) yield sc.say([w[1]], 'attentive'); }; // (a second box only when his words have a second line: since the "to come" line went (9f2245e4) the second box said "undefined" -- 11-16, Griz: "undefined second pyro block on live")
  // the squares: the signs, and the doors that say where they will go (a step onto a way off steps back)
  var trigger0 = M.trigger;
  M.trigger = function* (B, trig, at) {
    var s = trig.script; if (!/^sk:/.test(s || '')) { yield* trigger0.apply(this, arguments); return; }
    var say = [];
    if (s === 'sk:sign') say = trig.lines ? trig.lines.slice() : trig.text8 ? [SK.L(trig.text8)] : [trig.text || ''];
    else if (s === 'sk:niche') { var nn = SK.NICHE[trig.niche]; if (nn) say = SK.nicheSay(nn); }
    else if (s === 'sk:door') {
      var d = SK.doorById(trig.door);
      if (d && d.go && M.FLOORS[d.go[0]]) { var t = B.roam.token, rr = d.go[2] == null ? SK.H - 1 - t.y : d.go[2]; SK.lastSaid = d.title; yield* M.go(B, d.go[0], [d.go[1], d.go[4] === 'raw' ? d.go[2] : SK.Y(rr)], d.go[3]); return; } // (a ramp between the floors built: down or up it, on the same row of the ramp where it is two wide)
      if (d && d.cross) { yield* SK.toTown(B); return; }
      if (d) say = SK.doorSay(d); if (trig.on === 'step') M.stepBack(B);
    }
    if (!say.length) return;
    SK.lastSaid = say.join(' ');
    D.sfx('popup'); B.card(D.roam.wrap(say), 360); yield 20;
  };

  // ---------------------------------------------------------------- the code pieces on the diamonds (grey-box: no art desk tiles on the diamonds, RULED 10-29): the oathstone on its
  // pedestal and the beam on it by day, the throne on its dais, Rekknar's stone, the Dormant's cut, the scales under their cloth, the counters, the mangers, the ramps' chevrons,
  // the store fronts shuttered and the one lit window, the doors marked
  var TW = 64, TH = 32;
  var P = function (ox, oy, u, v, z) { return [ox + (u - v) * TW / 2, oy + (u + v) * TH / 2 - (z || 0)]; };
  var rgb = function (c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a == null ? 1 : a) + ')'; };
  var poly = function (cx, pts, col) { cx.beginPath(); pts.forEach(function (p, i) { if (i) cx.lineTo(Math.round(p[0]), Math.round(p[1])); else cx.moveTo(Math.round(p[0]), Math.round(p[1])); }); cx.closePath(); cx.fillStyle = col; cx.fill(); };
  // a box from (u0, v0) to (u1, v1) squares off the anchor's middle, z0 to z1 px up: its top and its two near faces
  var box = function (cx, ox, oy, u0, v0, u1, v1, z0, z1, ramp, lt, noTop) {
    lt = lt || [0.85, 0.55, 0.4];
    var R = function (f) { return rgb(ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(f * (ramp.length - 1))))]); };
    poly(cx, [P(ox, oy, u1, v0, z0), P(ox, oy, u1, v1, z0), P(ox, oy, u1, v1, z1), P(ox, oy, u1, v0, z1)], R(lt[1]));   // (the +u face)
    poly(cx, [P(ox, oy, u0, v1, z0), P(ox, oy, u1, v1, z0), P(ox, oy, u1, v1, z1), P(ox, oy, u0, v1, z1)], R(lt[2]));   // (the +v face)
    if (!noTop) poly(cx, [P(ox, oy, u0, v0, z1), P(ox, oy, u1, v0, z1), P(ox, oy, u1, v1, z1), P(ox, oy, u0, v1, z1)], R(lt[0]));   // (the top)
  };
  var canvas = function (w, h) { var cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
  SK.pic = {
    lamp: function (lit) { // (a lamp standard: a post of dressed stone, the lamp on it lit or dark -- the art desk's temple lamp when it has come, js/skart.js)
      var cv = canvas(64, 110), cx = cv.getContext('2d'), ox = 32, oy = 86, st = D.iso.ramp('stone');
      box(cx, ox, oy, -0.12, -0.12, 0.12, 0.12, 0, 56, st, [0.8, 0.55, 0.4]); box(cx, ox, oy, -0.2, -0.2, 0.2, 0.2, 56, 62, st);
      cx.fillStyle = lit ? 'rgb(255,214,120)' : 'rgb(60,56,52)'; var c = P(ox, oy, 0, 0, 70); cx.fillRect(Math.round(c[0]) - 3, Math.round(c[1]) - 4, 6, 7);
      return { canvas: cv, ax: ox, ay: oy };
    },
    pillar: function () { // (a temple's pillar: a squared column of dressed stone, a plinth and a capital)
      var cv = canvas(64, 150), cx = cv.getContext('2d'), ox = 32, oy = 126, st = D.iso.ramp('stone');
      box(cx, ox, oy, -0.3, -0.3, 0.3, 0.3, 0, 8, st); box(cx, ox, oy, -0.2, -0.2, 0.2, 0.2, 8, 100, st, [0.9, 0.65, 0.45]); box(cx, ox, oy, -0.3, -0.3, 0.3, 0.3, 100, 108, st);
      return { canvas: cv, ax: ox, ay: oy };
    },
    oathstone: function () { // (a pedestal two squares wide, the stone on it, a band of gold worn bright at hand height)
      var cv = canvas(160, 140), cx = cv.getContext('2d'), ox = 80, oy = 104, st = D.iso.ramp('stone'), gd = D.iso.ramp('gold') || st;
      box(cx, ox, oy, -0.9, -0.42, 0.9, 0.42, 0, 10, st);
      box(cx, ox, oy, -0.42, -0.26, 0.42, 0.26, 10, 46, st, [0.95, 0.7, 0.5]);
      box(cx, ox, oy, -0.43, -0.27, 0.43, 0.27, 24, 28, gd, [0.95, 0.8, 0.6], true); // (the band round it, its faces only)
      return { canvas: cv, ax: ox, ay: oy };
    },
    beam: function () { // (the Sunshaft's light down onto the stone: a column of pale light with motes in it -- the weigh's cheap stand-in, as the first game drew it)
      var cv = canvas(120, 330), cx = cv.getContext('2d'), ox = 60, oy = 300;
      var gr = cx.createLinearGradient(0, 0, 0, oy); gr.addColorStop(0, 'rgba(255,248,220,0)'); gr.addColorStop(0.35, 'rgba(255,248,220,0.10)'); gr.addColorStop(1, 'rgba(255,246,210,0.28)');
      cx.fillStyle = gr; cx.fillRect(ox - 34, 0, 68, oy - 8);
      cx.fillStyle = 'rgba(255,246,210,0.22)'; cx.beginPath(); cx.ellipse(ox, oy - 4, 56, 26, 0, 0, Math.PI * 2); cx.fill();
      for (var i = 0; i < 26; i++) { var hx = D.iso.noise.h2(i, 3, 11), hy = D.iso.noise.h2(i, 7, 11); cx.fillStyle = 'rgba(255,250,230,' + (0.35 + hx * 0.4).toFixed(2) + ')'; cx.fillRect(Math.round(ox - 30 + hx * 60), Math.round(20 + hy * (oy - 40)), 1, 1); }
      return { canvas: cv, ax: ox, ay: oy };
    },
    throne: function () { // (the high seat on its dais: a stone chair with a tall back, two squares wide)
      var cv = canvas(160, 160), cx = cv.getContext('2d'), ox = 80, oy = 124, st = D.iso.ramp('stone'), sv = D.iso.ramp('silver') || st;
      box(cx, ox, oy, -0.7, -0.35, 0.7, 0.35, 0, 14, st);                    // (the seat's block)
      box(cx, ox, oy, -0.7, -0.45, 0.7, -0.25, 14, 64, st, [0.9, 0.6, 0.45]); // (its back, to the north)
      box(cx, ox, oy, -0.8, -0.35, -0.6, 0.35, 14, 28, sv); box(cx, ox, oy, 0.6, -0.35, 0.8, 0.35, 14, 28, sv); // (its arms)
      return { canvas: cv, ax: ox, ay: oy };
    },
    dais: function (w, d) { // (the dais drawn on the floor: a pale slab with a dark edge, w by d squares, anchored on its far corner)
      var cv = canvas((w + d) * TW / 2 + 4, (w + d) * TH / 2 + 12), cx = cv.getContext('2d'), ox = d * TW / 2 + 2, oy = 6, st = D.iso.ramp('stone');
      poly(cx, [P(ox, oy, 0, 0, 0), P(ox, oy, w, 0, 0), P(ox, oy, w, d, 0), P(ox, oy, 0, d, 0)], rgb(st[st.length - 2], 0.55));
      poly(cx, [P(ox, oy, 0, d, 0), P(ox, oy, w, d, 0), P(ox, oy, w, d, -4), P(ox, oy, 0, d, -4)], rgb(st[1], 0.9));
      poly(cx, [P(ox, oy, w, 0, 0), P(ox, oy, w, d, 0), P(ox, oy, w, d, -4), P(ox, oy, w, 0, -4)], rgb(st[2], 0.9));
      return { canvas: cv, ax: ox, ay: oy };
    },
    stele: function () { // (Rekknar's ledger-stone: a slab with its lines cut)
      var cv = canvas(64, 110), cx = cv.getContext('2d'), ox = 32, oy = 86, st = D.iso.ramp('stone');
      box(cx, ox, oy, -0.35, -0.12, 0.35, 0.12, 0, 56, st, [0.95, 0.75, 0.5]);
      cx.fillStyle = rgb(st[1]); for (var i = 0; i < 6; i++) { var a = P(ox, oy, -0.28, 0.12, 12 + i * 7), b = P(ox, oy, 0.28, 0.12, 12 + i * 7); cx.fillRect(Math.round(a[0]), Math.round(a[1]), Math.round(b[0] - a[0]), 1); }
      return { canvas: cv, ax: ox, ay: oy };
    },
    cut: function () { // (the Dormant's: a plain cut in the back wall with nothing in it -- a dark slot on the north face)
      var cv = canvas(64, 128), cx = cv.getContext('2d'), ox = 32, oy = 104, dk = D.iso.ramp('outline')[0];
      poly(cx, [P(ox, oy, -0.2, -0.5, 14), P(ox, oy, 0.2, -0.5, 14), P(ox, oy, 0.2, -0.5, 70), P(ox, oy, -0.2, -0.5, 70)], rgb(dk));
      return { canvas: cv, ax: ox, ay: oy };
    },
    scales: function () { // (the assay-scales under their cloth: a grey draped shape on a bench)
      var cv = canvas(64, 80), cx = cv.getContext('2d'), ox = 32, oy = 56, st = D.iso.ramp('stone'), bn = D.iso.ramp('bone');
      box(cx, ox, oy, -0.35, -0.3, 0.35, 0.3, 0, 12, D.iso.ramp('leather'));
      box(cx, ox, oy, -0.25, -0.2, 0.25, 0.2, 12, 26, bn, [0.6, 0.45, 0.35]);
      return { canvas: cv, ax: ox, ay: oy };
    },
    stepsUp: function (dir) { // (the way back up, marked where the party comes down: three treads of dressed stone rising toward dir -- 'e' +x, 'w' -x, 's' +y, 'n' -y -- the code's stand-in; 11-12, his "i can't find my way back up the stairs I just went down", "no stairs I just came down to go back up")
      var cv = canvas(TW, 72), cx = cv.getContext('2d'), ox = TW / 2, oy = 52, st = D.iso.ramp('stone'), up = dir === 'e' || dir === 's', alongU = dir === 'e' || dir === 'w';
      var order = up ? [0, 1, 2] : [2, 1, 0]; // (the far tread first)
      order.forEach(function (k) {
        var a = up ? -0.45 + k * 0.3 : 0.45 - (k + 1) * 0.3, b = a + 0.3, z = (k + 1) * 6;
        if (alongU) box(cx, ox, oy, a, -0.4, b, 0.4, 0, z, st, [0.98, 0.62, 0.42]); else box(cx, ox, oy, -0.4, a, 0.4, b, 0, z, st, [0.98, 0.62, 0.42]);
      });
      return { canvas: cv, ax: ox, ay: oy };
    },
    chevron: function (dir) { // (a ramp's run, going down: pale chevrons pointing the way down)
      var cv = canvas(TW, TH + 2), cx = cv.getContext('2d'), ox = TW / 2, oy = TH / 2 + 1, bn = D.iso.ramp('stone');
      cx.strokeStyle = rgb(bn[bn.length - 1], 0.45); cx.lineWidth = 1;
      [-0.2, 0.15].forEach(function (k) {
        var a, b, c; if (dir === 'w') { a = P(ox, oy, k + 0.2, -0.3); b = P(ox, oy, k - 0.1, 0); c = P(ox, oy, k + 0.2, 0.3); } else { a = P(ox, oy, -0.3, k + 0.2); b = P(ox, oy, 0, k - 0.1); c = P(ox, oy, 0.3, k + 0.2); }
        cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.lineTo(c[0], c[1]); cx.stroke();
      });
      return { canvas: cv, ax: ox, ay: oy };
    },
    face: function (kind, side) { // (on a square's back face -- 'w' its west, 'n' its north -- a door shut, a shutter, a window lit or dark, the hero-wall's rows of names)
      var cv = canvas(TW, 170), cx = cv.getContext('2d'), ox = TW / 2, oy = 150, wd = D.iso.ramp('leather'), dk = D.iso.ramp('outline')[0], st = D.iso.ramp('stone');
      var Q = function (t, z) { return side === 'n' ? P(ox, oy, t - 0.5, -0.5, z) : P(ox, oy, -0.5, t - 0.5, z); };
      var rect = function (t0, t1, z0, z1, col) { poly(cx, [Q(t0, z0), Q(t1, z0), Q(t1, z1), Q(t0, z1)], col); };
      if (kind === 'door') { rect(0.18, 0.82, 0, 50, rgb(wd[1])); rect(0.22, 0.78, 3, 47, rgb(wd[2])); rect(0.66, 0.72, 22, 26, rgb(D.iso.ramp('gold') ? D.iso.ramp('gold')[2] : st[3])); }
      else if (kind === 'sealed') { rect(0.18, 0.82, 0, 50, rgb(st[2])); rect(0.22, 0.78, 3, 47, rgb(st[3])); for (var i = 0; i < 4; i++) rect(0.3 + i * 0.12, 0.36 + i * 0.12, 18, 30, rgb(D.iso.ramp('gold') ? D.iso.ramp('gold')[3] : st[5])); }
      else if (kind === 'shutter') { rect(0.08, 0.92, 4, 40, rgb(wd[1])); for (var j = 0; j < 6; j++) rect(0.08, 0.92, 8 + j * 5, 9 + j * 5, rgb(wd[0])); }
      else if (kind === 'lit') { rect(0.3, 0.7, 52, 70, rgb(dk)); rect(0.34, 0.66, 54, 68, 'rgb(255,206,110)'); rect(0.49, 0.51, 54, 68, rgb(wd[1])); }
      else if (kind === 'dark') { rect(0.3, 0.7, 52, 70, rgb(dk)); rect(0.34, 0.66, 54, 68, rgb(st[1])); }
      else if (kind === 'names') { for (var k = 0; k < 6; k++) for (var n = 0; n < 5; n++) { var l = D.iso.noise.h2(k, n, 23); if (l < 0.2) continue; rect(0.08 + n * 0.17, 0.08 + n * 0.17 + 0.05 + l * 0.08, 10 + k * 7, 11 + k * 7, rgb(st[st.length - 2], 0.8)); } }
      return { canvas: cv, ax: ox, ay: oy };
    }
  };
  // THE LADDERS BETWEEN THE GARRISON AND THE CATWALK, DRAWN, AND THE CATWALK'S LIT PANES (12-19, the solskaft-inn seat, his notes on the catwalk's card: "ladder up below and
  // ladder down on this side aren't clear (is ladder, right?)" -- they were: four bare squares -- and "4 lit glass panes the players technically can't reach would sell it better"):
  // below, the ladder up its shaft's face, as the mines' (js/mines.js M.ladderPic); on the catwalk, the shaft's mouth in the ledge at each end, the ladder's head standing out of it;
  // and high on the mountain's face over the ledge, out of reach, four panes of the glass's own top course, the day coming through them (dark at night)
  SK.UPLADDERS = { solskaft_garrison: [[30, 24, 'up'], [7, 24, 'up']], solskaft_catwalk: [[0, 1, 'down'], [23, 1, 'down']] }; // (x, y as the floor's rows: SK.GDOORS gUp, gUpW; SK.CWDOORS)
  SK.CWPANES = [3, 5, 18, 20]; // (x on the ledge's back wall, two either side of the curtain, the lamps at 1 and 22 left clear)
  SK.pic.ladderDown = function () { // (the shaft's mouth in the floor, a dark square inset, the ladder's two rails and a rung standing out of it)
    var cv = canvas(TW, TH + 40), cx = cv.getContext('2d'), ox = TW / 2, oy = TH / 2 + 34, wd = D.iso.ramp('leather'), dk = D.iso.ramp('outline')[0], st = D.iso.ramp('stone');
    poly(cx, [P(ox, oy, -0.36, -0.36), P(ox, oy, 0.36, -0.36), P(ox, oy, 0.36, 0.36), P(ox, oy, -0.36, 0.36)], rgb(st[1]));
    poly(cx, [P(ox, oy, -0.3, -0.3), P(ox, oy, 0.3, -0.3), P(ox, oy, 0.3, 0.3), P(ox, oy, -0.3, 0.3)], rgb(dk));
    var line = function (a, b, col, w) { cx.strokeStyle = col; cx.lineWidth = w; cx.beginPath(); cx.moveTo(Math.round(a[0]) + 0.5, Math.round(a[1]) + 0.5); cx.lineTo(Math.round(b[0]) + 0.5, Math.round(b[1]) + 0.5); cx.stroke(); };
    [[rgb(dk), 3], [rgb(wd[2]), 1]].forEach(function (s) {
      [-0.14, 0.14].forEach(function (t) { line(P(ox, oy, t, -0.22, -6), P(ox, oy, t, -0.26, 22), s[0], s[1]); });
      [6, 15].forEach(function (z) { line(P(ox, oy, -0.14, -0.23, z), P(ox, oy, 0.14, -0.23, z), s[0], s[1]); });
    });
    return { canvas: cv, ax: ox, ay: oy };
  };
  SK.pic.pane = function (lit) { // (a pane of the glass set high in the rock's face on a square's north edge, leaded in four)
    var cv = canvas(TW, 170), cx = cv.getContext('2d'), ox = TW / 2, oy = 150, dk = D.iso.ramp('outline')[0];
    var Q = function (t, z) { return P(ox, oy, t - 0.5, -0.5, z); }, rect = function (t0, t1, z0, z1, col) { poly(cx, [Q(t0, z0), Q(t1, z0), Q(t1, z1), Q(t0, z1)], col); };
    rect(0.16, 0.84, 62, 104, rgb(dk)); rect(0.2, 0.8, 65, 101, lit ? 'rgb(214,236,246)' : 'rgb(46,58,76)'); if (lit) rect(0.24, 0.5, 84, 98, 'rgb(246,252,255)');
    rect(0.49, 0.51, 65, 101, rgb(dk)); rect(0.2, 0.8, 82, 84, rgb(dk));
    return { canvas: cv, ax: ox, ay: oy };
  };
  SK.dressUpLadders = function (m, def, add) {
    (SK.UPLADDERS[def.key] || []).forEach(function (l) {
      var s = m.at(l[0], l[1]); if (!s || !s.open) return;
      if (l[2] === 'down') { add({ kind: 'decal', sq: s, depth: s.x + s.y - 0.45, gz: s.gz, skLadder: 'down' }, SK.pic.ladderDown); return; }
      var f = M.ladderFace && M.ladderFace(m, s); if (f) add({ kind: 'ladder', sq: s, depth: s.x + s.y - 0.4, gz: s.gz, skLadder: 'up' }, function () { return M.ladderPic(f); });
    });
    if (def.key === SK.CATWALK) { var day = def.skDay !== false; SK.CWPANES.forEach(function (x) { var s = m.at(x, 1); if (s && s.open) add({ kind: 'sk', sq: s, depth: s.x + s.y - 0.35, gz: s.gz, skPane: true }, function () { return SK.pic.pane(day); }); }); }
  };
  // the pieces laid on the floor's squares when it loads (as js/mines.js M.isoDress lays the first game's things)
  var load0 = D.iso.load;
  D.iso.load = function (def) {
    var m = load0.apply(this, arguments); if (!def || !SK.isFloor(def.key)) return m;
    var lazy = !!def.page, Y = SK.Y, add = function (p, f) { if (lazy) p.make = f; else p.img = f(); m.props.push(p); };
    var sq = function (x, r) { return m.at(x, Y(r)); }, off = function (s, name) { if (!s) return; s.stands = name; m.props = m.props.filter(function (p) { return p.sq !== s || p.kind !== 'block'; }); };
    var piece = function (x, r, f, o) { var s = sq(x, r); if (!s) return; o = o || {}; add({ kind: o.kind || 'sk', sq: s, depth: s.x + s.y + (o.d || 0.5), gz: s.gz, fx: o.fx, fy: o.fy, layer: o.layer }, f); };
    if (def.key === SK.CART) { SK.dressCart(m, def, sq, off, piece, add); m.sorted = null; return m; }
    if (def.key === SK.BELOW) { SK.dressBelow(m, def, sq, off, piece, add); m.sorted = null; return m; }
    if (SK.isLodge(def.key)) { m.sorted = null; return m; } // (the lodging: the grid's own beds and table, the hearth's fire -- code-drawn till ART-138)
    if (SK.UP && SK.UP[def.key]) { SK.dressUpLadders(m, def, add); m.sorted = null; return m; } // (the garrison's floor, 12-03: grey-boxed, the grid's own racks, bunks, fires and water -- his "it doesn't have to be pretty"; its ladders and the catwalk's drawn since 12-19)
    // the oathstone on its pedestal, and the beam on it by day
    off(sq(18, 10), 'the oathstone'); off(sq(19, 10), 'the oathstone');
    piece(18, 10, SK.pic.oathstone, { fx: 19, fy: Y(10) + 0.5, d: 1.5 });
    if (def.skDay) piece(18, 10, SK.pic.beam, { fx: 19, fy: Y(10) + 0.5, d: 1.7 });
    // the throne on its dais
    off(sq(18, 29), 'the high seat'); off(sq(19, 29), 'the high seat');
    var dz = sq(SK.DAIS[0], SK.DAIS[3]); if (dz) add({ kind: 'decal', sq: dz, depth: dz.x + dz.y - 0.6, gz: dz.gz, layer: -1 }, function () { return SK.pic.dais(SK.DAIS[2] - SK.DAIS[0] + 1, SK.DAIS[3] - SK.DAIS[1] + 1); });
    piece(18, 29, SK.pic.throne, { fx: 19, fy: Y(29) + 0.5, d: 1.5 });
    off(sq(8, 16), 'Rekknar\'s ledger-stone'); piece(8, 16, SK.pic.stele);
    SK.PILLARS.forEach(function (q) { off(sq(q[0], q[1]), 'a pillar'); piece(q[0], q[1], SK.pic.pillar); });
    if (SK.WHOLE) SK.TEMPLEWALLS.forEach(function (b) { for (var x2 = b[0]; x2 <= b[2]; x2++) for (var r2 = b[1]; r2 <= b[3]; r2++) { var w2 = sq(x2, r2); if (w2 && !w2.open && w2.rock === 'near') { w2.rock = 'far'; w2.skWhole = true; } } }); // (the temples' walls whole: the draw cut any wall with open floor behind it to a stub, and the halls read as roofless yards -- 'far' stands it whole, the occluder (js/roam.js R.occlude) still opening it while it hides the party)
    piece(SK.CUT[0], SK.CUT[1], SK.pic.cut, { d: -0.4 });
    off(sq(5, 6), 'the scales'); piece(5, 6, SK.pic.scales);
    SK.LAMPS.forEach(function (q) { off(sq(q[0], q[1]), 'a lamp'); piece(q[0], q[1], function () { return SK.pic.lamp(q[2] === 'door' || !def.skDay); }); });
    // the ramps' runs
    for (var x = 6; x <= 14; x++) [1, 2].forEach(function (r) { var s = sq(x, r); if (s) add({ kind: 'decal', sq: s, depth: s.x + s.y, gz: s.gz, layer: -1 }, function () { return SK.pic.chevron('w'); }); });
    for (var r = 2; r <= 5; r++) { var s2 = sq(36, r); if (s2) add({ kind: 'decal', sq: s2, depth: s2.x + s2.y, gz: s2.gz, layer: -1 }, function () { return SK.pic.chevron('n'); }); }
    // the faces: the west store's front shuttered and its lodging's windows (one lit), the lodging door; the crown's west wall -- the hero-wall and the three doors
    [4, 5].forEach(function (r) { piece(15, r, function () { return SK.pic.face('shutter', 'w'); }, { d: -0.4 }); });
    [3, 4, 5, 7].forEach(function (r) { piece(15, r, function () { return SK.pic.face('dark', 'w'); }, { d: -0.35 }); });
    piece(SK.WINDOW[0], SK.WINDOW[1], function () { return SK.pic.face('lit', 'w'); }, { d: -0.35 });
    piece(15, 3, function () { return SK.pic.face('door', 'w'); }, { d: -0.4 });
    // (the lodging's outside stair taken away 11-12 -- his "staircase to no-where next to pyro": its head met a blank wall; the way up is the lodging door, the lit window over it)
    m.sorted = null;
    return m;
  };
  // the day on the floor's def (the beam's prop, by the hour): read where the floor is made
  var floor1 = M.floor;
  M.floor = function (key, q, flags, hour) { var def = floor1.apply(this, arguments); if (SK.isFloor(key)) def.skDay = SK.isDay(hour != null ? hour : M.hourNow(q)); return def; };

  // ================================================================ THE CART LEVEL (11-11, the same seat, piece 2): fifteen feet under the street, the same squares (x, r) as the street's
  // so a thing over a thing stands over it -- his pour: "the ramp goes down to the basement level of the stores on the left (get your wagon loaded downstairs while you shop
  // upstairs) - so a wagon holding area further west of the ramp, where they pull out into the 'loading' lane once their merchants start ordering"; "The path of the ramp would
  // lead around it ... the forge probably behind/under the funery - with the road working in as a second import lane"; "The East Side stores ... with similar lower level wagon
  // loadings as the ramp-road circles around and out"; "we'll need a more narrow ramp up on the east side"; "walled drum with carvings and such we'll probably art dept".
  //   the west ramp's foot at its west end, the wagon holding in the front-west corner under the tollhouse (the stack his "that's front-west" asked after, PROPOSED 11-11);
  //   the west loading lane north under the west store, hoist-traps to it overhead; the road round the carved drum under the court (a wall: nothing of the funerary is seen
  //   through it); behind it the forge with the Copperbottom smith and the armory's racks, the Forge-Father's temple west of it, the cold smelters and the cupel-hearth east;
  //   the highway's mouth at the north-east, its gate shut and the ledger-lamp rack by it, the boarded trade hall on its west side, joining the road behind the drum as the
  //   second import lane; the east loading lane south under the east store, and the road east to the foot of the narrow ramp up at the east wall.
  //   In the dark off the west lane, the shroom farm (the realm page's PROPOSED placement).
  //   NOT here: the dead lifts lower down -- where they stand is OPEN (his "lower down lifts wouldn't have been used for forever (silver up to smelting?)"); the stairs down
  //   to the funerary -- OPEN; the drill running the loop -- the story's.
  // THE GATE DRAWN OPEN (12-03, the Sólskaft seat solskaft-1203, his "7 - can we build the gate open until we script the pyro part, and push scripting that to the tuesday tandem"):
  // the highway gate stands open, its bar up (the art desk's highway_gate_x_raised), the lane through it walked to the road's dark end, where a step says the road is coming soon
  // and steps back. Pyro's sending and the bar lifted on it (piece A, `pyroSends1`) are Tuesday's; SK.GATEOPEN false: the gate shut as it was
  // (12-09, the tandem seat solskaft-end-1209: the gate BARRED again till Pyro's sending and the gate watch's lifting have played -- SK.gateOpen(flags), set each time the
  // cart level is laid by SK.gateLay at this file's end; SK.GATEOPEN is what the floor laid last shows, read by its art -- js/skart.js)
  SK.GATEOPEN = false;
  SK.cbuild = function () {
    var g = [], x, Y = SK.Y;
    for (var y = 0; y < SK.H; y++) { g.push([]); for (x = 0; x < SK.W; x++) g[y].push('#'); }
    var set = function (x0, r0, x1, r1, c) { for (var rr = r0; rr <= r1; rr++) for (var xx = x0; xx <= x1; xx++) g[Y(rr)][xx] = c; };
    // the west ramp's FOOT, under the street's ramp: where the party comes down, and the one step up east of it back onto the street's ramp (11-12, his "i can't find my way
    // back up the stairs I just went down"); the rest of the ramp is the street's, rock under it here
    set(5, 1, 5, 2, '='); set(6, 1, 6, 2, 'U');
    // the wagon holding, front-west, under the tollhouse
    set(1, 1, 4, 2, '='); set(1, 3, 8, 7, '=');
    set(2, 5, 4, 5, 'W'); set(7, 7, 8, 7, 'k');                   // (one wagon waiting, under its cover; crates)
    // the west loading lane, under the west store, and the road north round the drum
    set(9, 3, 13, 14, '=');
    // the drum under the court: a ring of carved wall, the road round it
    set(14, 7, 23, 14, '=');
    [[7, 16, 21], [8, 15, 22], [9, 14, 23], [10, 14, 23], [11, 14, 23], [12, 14, 23], [13, 15, 22], [14, 16, 21]].forEach(function (q) { set(q[1], q[0], q[2], q[0], 'Q'); });
    // the east loading lane, under the east store
    set(24, 3, 28, 14, '=');
    // the road behind the drum (north)
    set(5, 15, 30, 17, '=');
    // the road east to the narrow ramp's foot, and the ramp up at the east wall (its head under the street's apron)
    set(29, 7, 35, 8, '='); set(36, 7, 36, 8, '='); set(36, 6, 36, 6, 'U');   // (the narrow ramp's foot the same way, 11-12: the one step up south of where the party comes down)
    // the shroom farm, in the dark off the west lane
    set(2, 9, 4, 13, 'n'); set(3, 8, 3, 8, 'D');            // (narrowed 11-11, piece 3: the west temple's stair goes down through the rock at x 5, r 11-12 -- nothing of it seen from the road)
    // the Forge-Father's temple, west of the forge
    set(2, 19, 10, 24, '='); set(6, 18, 6, 18, 'D'); set(6, 24, 6, 24, 'A');
    // the forge, and the armory's racks on its west wall
    set(13, 19, 22, 25, '='); set(16, 18, 19, 18, 'D');
    set(17, 25, 18, 25, 'b'); set(17, 22, 17, 22, 'A'); set(13, 20, 13, 24, 'S');
    // the smelters and the cupel-hearth, cold
    set(24, 19, 29, 25, '='); set(26, 18, 26, 18, 'D');
    set(25, 25, 27, 25, 'F'); set(29, 21, 29, 21, 'C');
    set(28, 23, 29, 24, 'H');                                     // the dead lift, an old shaft beside the smelters (RULED 11-11, lean 3)
    set(24, 26, 24, 26, 'D'); set(23, 27, 25, 30, '='); set(23, 31, 24, 31, 'M'); set(25, 31, 25, 31, 'Y'); // the working mine lift's landing north of the smelters, the raw ore up it to be processed, and its shaft going on down (12-03: SK.FALLS) -- the lift's foot at the back wall since 12-09 (r31), under the works' mine lift in the rock behind the throne room
    // the highway's mouth: the lane north from the road, the gate across it, the road beyond going away into the dark
    set(31, 15, 34, 25, '='); set(31, 26, 34, 26, SK.GATEOPEN ? 'g' : 'G'); set(31, 27, 34, 30, '='); // (the gate drawn open since 12-03, his "can we build the gate open until we script the pyro part": SK.GATEOPEN)
    return g.map(function (row) { return row.join(''); });
  };
  SK.CROWS = SK.cbuild();
  SK.WASH = [[23, 20, 'wash'], [23, 21, 'wash'], [29, 18, 'drain']]; // (x, r, the word: on the smelters' west wall and the wall behind them to the road -- 12-08, the tail water's end)
  SK.CLEGEND = { '#': 'dwarfWall', '=': 'dwarfFloor', D: 'doorway', v: 'skRamp', U: 'skStair', W: 'skWagon', k: 'crate', Q: 'skDrum', n: 'fungus', A: 'skAnvil', b: 'firepit',
    S: 'skRack', F: 'skFurnace', C: 'skCupel', G: 'skGate', g: 'skGateUp', H: 'skLift', M: 'skStair', Y: 'skMouth' };
  Object.assign(M.LAY, { skWagon: ['W'], skDrum: ['#'], skAnvil: ['k'], skRack: ['S'], skFurnace: ['k'], skCupel: ['k'], skGate: ['f'], skGateUp: ['='], skLift: ['k'] });
  SK.CFOLK = [
    { id: 'smith', at: [19, 22], dir: 'left', kind: 'trooper' },            // (the Copperbottom smith at the forge -- "AT THE FORGE" on the family's bar)
    { id: 'smelterhand', at: [27, 23], dir: 'down', kind: 'trooper' },      // (sweeping the cold smelters: "Orders.")
    { id: 'gatewatch', at: [33, 24], dir: 'down', kind: 'trooper', sheet: 'gatewatch_p2' }, // (the gate watch, inside the highway's gate; on his own drawn spear, gatewatch_p2, now the trooper's foe fights on trooper_p2)
    { id: 'shroomer', at: [4, 11], dir: 'down', kind: 'trooper' },          // (in the shroom farm's dark)
    // the drill, down in the wagon holding by its lamp (moved 11-12 off the street's apron, where it shut the way to the narrow ramp -- his "they could drill down here by the
    // wagon and mysterious glow (3, 28)-ish"; it had stood by the tollhouse and the stables, CANON 11-11)
    // (11-13, the garrison cutter: the drill's four on the trooper's town figure, trooper_p1 -- art-wanted section 55 block 4, the art desk's ART-142, tools/trooper-town-sheet.py)
    { id: 'drill1', at: [1, 3], dir: 'right', kind: 'trooper', sheet: 'trooper_p1' }, { id: 'drill2', at: [3, 3], dir: 'right', kind: 'trooper', sheet: 'trooper_p1' },
    { id: 'drill3', at: [1, 4], dir: 'right', kind: 'trooper', sheet: 'trooper_p1' }, { id: 'drill4', at: [3, 4], dir: 'right', kind: 'trooper', sheet: 'trooper_p1' },
    { id: 'drillmaster', at: [5, 4], dir: 'left', kind: 'drillsergeant', sheet: 'drillsergeant_p1' } // (his own drawn town figure, art-wanted 66, the art desk's DRILL-SERGEANT-TOWN-SOURCES cut 11-18 night by tools/trooper-town-sheet.py, the chevron band and the drill staff; till it came he stood on the trooper's, his four's -- RULED 11-18, Griz: "4 and 5 leans", after his "Drill sergeant first look figure is still LPC in the world". His fights keep drillsergeant_p0)
  ];
  // THE GENERIC DWARF (11-12, the Ingrith cutter on the lanes desk's relay; art-wanted section 54, his "include a 'generic dwarf' like we did for generic NPC, various
  // costumes"): the art desk's ART-141-DWARF, one face, each of Solskaft's unnamed in the costume of the job they stand at -- pt_dwarf (tools/portrait-sheet.py dwarf),
  // its still held the whole talk on the counter's screen, the generic man's way (js/counter.js C.GENERIC: added here, not there); their word the first game's as before
  // (C.words), the quartermaster's his standing line (SK.WORDS). Those who are not soldiers walk on the dwarf's own town figure, folkdwarf_p1 (tools/folkdwarf-town-sheet.py);
  // the drill and the gate watch keep the garrison's (11-13: the drill and Ketil on the trooper's town figure, trooper_p1 -- Ketil on his own, ketil_p1, since 11-20; the gate watch on his spear, gatewatch_p2). Ketil is named, and speaks on his own face, pt_ketil, since 12-03 (below). Drawn looking screen left: mirrored on the left (C.FACES_LEFT)
  SK.DWARF = { quartermaster: 'quartermaster', yardhand: 'yardhand', shaftwatch: 'shaftwatch', smith: 'smith', smelterhand: 'smelter', gatewatch: 'gatewatch', shroomer: 'shroom',
    drill1: 'trooper', drill2: 'trooper', drill3: 'trooper', drill4: 'trooper', drillmaster: 'sergeant' };
  SK.DWARFWALK = ['quartermaster', 'yardhand', 'shaftwatch', 'smith', 'smelterhand', 'shroomer'];
  // EACH BY HIS JOB (11-18, his note from Sylvia's table: "Mushroom and other's say "Trooper" instead of job, whereas copperbottom smith is correct"): the first game named four of
  // them "Trooper" (content/npcs.json, its names kept there); here they go by the job they stand at, on the figure and on the counter's screen, as the smith goes by his. The
  // drill's four are troopers, and say so
  SK.JOB = { yardhand: 'Yard hand', shaftwatch: 'Shaft watch', smelterhand: 'Smelter hand', shroomer: 'Shroom farmer' };
  SK.FOLK.concat(SK.CFOLK).forEach(function (p) { if (SK.DWARFWALK.indexOf(p.id) >= 0 && !p.sheet) p.sheet = 'folkdwarf_p1'; });
  (function () {
    var C = D.counter; if (!C || !C.VENDORS) return;
    Object.keys(SK.DWARF).forEach(function (id) { if (!C.VENDORS[id]) C.VENDORS[id] = { sheet: 'pt_dwarf', look: SK.DWARF[id], wait: '' }; if (SK.JOB[id]) C.VENDORS[id].name = SK.JOB[id]; }); // (his job on the screen: SK.JOB, 11-18)
    C.VENDORS.quartermaster.shop = 'qm'; // (his counter open, the garrison stores' shelf: 11-15, Griz on the counters' list, "leans"; its shelf the useful things since 12-03, his "If the dwarves have someone manning a store anyway, might as well sell useful stuff" -- content/shops.json qm)
    // KETIL ON HIS OWN FACE (12-03, the Sólskaft seat solskaft-1203, his "lean" on its survey's 3): Pyro's second at the vault doors speaks on pt_ketil (the art desk's ART-WANTED-87,
    // cut 11-21: idle, attentive, halt, dry, stern, proud) -- his words the first game's (content/npcs.json ketil, C.words: the blasphemy line when the party carried the dead's gear
    // in), the plain line attentive (he counts who goes by), the blasphemy one stern. His card had been the first game's T.say since the town figure came (11-20)
    if (!C.VENDORS.ketil) C.VENDORS.ketil = { sheet: 'pt_ketil', script: 'ketil' };
    if (C.SCRIPTS) C.SCRIPTS.ketil = function* (sc, B) { var st = C.state(B), bl = !!(st && st.flags && st.flags.blasphemy >= 1), w = C.words(B, 'ketil'); yield sc.say(w.length ? w : [''], bl ? 'stern' : 'attentive'); };
    C.VENDORS.smith.shop = 'copperbottom'; // (the Copperbottom at the forge, the garrison's smith, his shelves: 11-18, Griz: "It's not the shop-smith it's the garrison smith", then "one to make the copperbottom at the forge the vendor" -- the first game's shop, its stock and its buying; the store front by the ramp, storeW, stays shut)
    if (C.FACES_LEFT) C.FACES_LEFT.pt_dwarf = 1;
    var words0 = C.words; // (a dwarf with a standing line of the floor's own says it on the counter's screen, as on his card)
    C.words = function (B, id) { return SK.DWARF[id] && SK.WORDS[id] ? SK.WORDS[id](B) : words0.apply(this, arguments); }; // (B: the gate watch's word goes by the floor's flags since 12-09 -- SK.WORDS.gatewatch at this file's end)
  })();
  SK.CS8 = { // (the first game's words, verbatim: first/content/maps/solskaft_deep.json, solskaft.json)
    smelters: 'The smelters. Cold a long time. The slag-tip beside them has grown a skin of moss.',
    cupel: 'The cupel-hearth: a shallow bowl of bone-ash. This is where silver is parted from lead. The ash came from the knacker\'s yard across the river, once.',
    rack: 'The ledger-lamp rack. Three hooks, three lamps: one for each station down the road.',
    trade: 'The trade hall. NO SURFACE FOLK PAST THIS DOOR, cut in the lintel. The boards are nailed from this side.',
    anvil: 'The Forge-Father\'s niche: an anvil, worn to a saddle in the middle.',
    shrooms: 'The shroom farm: beds of spent ore-dust and dung in the dark, the caps pale in a hooded lamp. This is what Solskaft actually eats.'
  };
  SK.CLINES = {
    arrive: ['Under the street: the cart road. It comes down the ramp past the wagon holding, runs north under the stores, goes round a great carved drum, and comes back by the narrow ramp on the east.'],
    hello: 'The cart road: the ramp up at the head of the lane, the holding, the drum, the forge and the smelters behind it, the highway\'s gate in the north-east, the narrow ramp up on the east.',
    holding: 'The wagon holding: room for a dozen wagons to wait their turn. One is here, its cover lashed down.',
    trap: 'A hoist-trap overhead: the store above loads through it. Shut.',
    drum: 'A great drum of dressed stone, the road bending round it, carved its whole length. No door in it on this side.',
    forge: 'The forge: the one fire lit down here, the armory\'s racks along the wall.',
    rackArm: 'The armory\'s racks: splint and chain, axes and hammers, dwarven-made.',
    forgeAnvil: 'The smith\'s anvil, warm.',
    // (the tail water's two signs by the smelters, 12-08 -- words only, the floor's tiles as they were: SK.WASH)
    wash: 'A stone washing trough along the wall, a spout over it: the lift wheels\' tail water from behind the falls comes down here by its own race, never the covenant\'s, to wash the ore before the smelters. It runs slow now, and clean.',
    drain: 'The drain: a grated mouth in the wall where the washing water goes, out by its own adit through the rock to the mountain\'s foot. Never down the mine.',
    temple: 'The Forge-Father\'s temple: his anvil in the back wall, and the forge\'s noise through the wall.',
    gate: 'The highway gate, shut, its bar down.'
  };
  SK.CDOORS = [
    { id: 'cRampUp', at: [[6, 1], [6, 2]], step: true, title: 'THE CART RAMP', say: ['Up the ramp to main street, inside the vault doors.'], to: 'the street level.', go: ['solskaft', 6, null, [1, 0]] }, // (11-12: one step east of its foot, onto the street's ramp beside its mouth)
    { id: 'cNarrowUp', at: [[36, 6]], step: true, title: 'THE NARROW RAMP', say: ['Up the narrow ramp to the street, beside the stable.'], to: 'the street level.', go: ['solskaft', 36, 5, [0, 1]] }, // (11-12: one step south of its foot, onto the street's ramp above its mouth)
    SK.GATEOPEN ? { id: 'cGate', at: [[31, 30], [32, 30], [33, 30], [34, 30]], step: true, title: 'THE HIGHWAY', say: [null], to: 'the highway: four days and three lamps to Deepholm\'s door.' } // (the gate open, 12-03: a step at the road's dark end, past it)
      : { id: 'cGate', at: [[31, 26], [32, 26], [33, 26], [34, 26]], title: 'THE HIGHWAY GATE', say: [null], to: 'the highway: four days and three lamps to Deepholm\'s door.' }, /* (no "(its legs are floors to come)" (11-16, Griz: "the is to come lines is either removed or built, not reworded" -- removed, the words-and-boxes seat)) */
    { id: 'cTrade', at: [[30, 22]], title: 'THE TRADE HALL', say: [null], to: 'nowhere: it is boarded from this side.' }, // (no "(not yet built)": story-closed, 12-03, his "they're storyline closed unless you're referencing something else", then "4 - looks handled")
    { id: 'mint', at: [[11, 18]], title: 'THE MINT', say: [null], to: 'nowhere: the king sealed it.' },
    // (the mine lift's landing north of the smelters, 12-03 later, his "the mine one that goes down brings up raw to be processed, so from there to processing on the level with the
    // forge would be one way the area is entered": up it to the falls-works by the east wheel; its shaft going on down into the mines, not built -- a step there says so and steps back)
    { id: 'cMineLift', at: [[23, 31], [24, 31]], step: true, title: 'THE MINE LIFT', say: ['The mine lift, the raw ore riding it up to the smelters; up it to the falls-works by the east wheel.'], to: 'the falls-works behind the falls.', go: ['solskaft_garrison', 22, 9, [-1, 0], 'raw'] },
    { id: 'cShaft', at: [[25, 31]], step: true, title: 'THE MINE SHAFT', say: ['The lift\'s shaft goes on down into the mines below, cold air coming up it.'], to: 'down into the mines.' }
    // (the treasury's door gone from the cart level, 12-03, his "1 - lean": the treasury a strongroom off the throne room's west end on the street, SK.TREASURY)
  ];
  (function () { var o = SK.LABEL || (SK.LABEL = {}), S8 = SK.CS8, Ln = SK.CLINES; o[S8.smelters] = 'the smelters'; o[S8.cupel] = 'the cupel-hearth'; o[S8.rack] = 'the ledger-lamp rack'; o[S8.anvil] = 'the Forge-Father\'s anvil'; o[S8.shrooms] = 'the shroom beds'; o[Ln.wash] = 'the washing trough'; o[Ln.drain] = 'the drain';
    o[Ln.holding] = 'the wagon'; o[Ln.trap] = 'the hoist-trap'; o[Ln.drum] = 'the drum'; o[Ln.rackArm] = 'the armory\'s racks'; o[Ln.forgeAnvil] = 'the smith\'s anvil'; })();
  SK.WORDS.smith = function () { var s = ((DS.DATA || {}).shops || {}).copperbottom || {}; return [s.greeting || 'Welcome.']; }; /* (no "(His shop and the Winnower are to come.)" (11-16, Griz: "the is to come lines is either removed or built, not reworded" -- removed, the words-and-boxes seat)) */
  // (the gate watch's word with the gate open, 12-03: the first game's "The road's the king's. The gate opens when he walks it, not before." (deep.gateShut) stood against a gate
  // standing open -- the seat's draft, invented.json solskaft-gate-open-1203, till Tuesday's scene puts the bar up on Pyro's word)
  SK.GATEWORD = 'Bar\'s up. It\'s the king\'s road all the same -- go down it when he sends you.';
  SK.WORDS.gatewatch = function () { return [SK.GATEOPEN ? SK.GATEWORD : SK.L('deep.gateShut')]; }; // (no "(The gate and the muster are the story's, to come.)" (11-16, Griz: "the is to come lines is either removed or built, not reworded" -- removed, the words-and-boxes seat))
  // THE GATE, COMING SOON (12-03, the Sólskaft seat solskaft-1203, his "that's probably an area with a scripted scene, gate opening and such - I'd lean build this end of the hand
  // off and pop up a 'coming soon' if players try use it now", then "can we build the gate open until we script the pyro part"): the gate open, a step at the road's dark end past
  // it says the road is coming soon -- his words -- and steps back; the scene that opens it (piece A: Pyro's sending, the bar lifted) and the road past it are the road's to build
  SK.SOON = 'COMING SOON: the road to Deepholm.';
  SK.CLINES.gateUp = 'The highway gate stands open, its bar up.';
  SK.CLINES.road = 'The road goes on into the dark past the gate, cut and dressed, the way the lamps go.';
  SK.cdoorSay = function (d) { return d.id === 'cGate' ? ['{y}' + d.title + '{/}', SK.GATEOPEN ? SK.CLINES.road : SK.CLINES.gate, '{g}Where it goes: ' + d.to + '{/}'].concat(SK.GATEOPEN && !(SK.roadGo && SK.roadGo()) ? ['{y}' + SK.SOON + '{/}'] : []) : d.id === 'cTrade' ? ['{y}' + d.title + '{/}', SK.CS8.trade, '{g}Where it goes: ' + d.to + '{/}'] : null; };
  SK.DRUM = function () { var out = []; SK.CROWS.forEach(function (row, y) { for (var x = 0; x < row.length; x++) if (row.charAt(x) === 'Q') out.push([x, y]); }); return out; };
  SK.clights = function () {
    var out = [], Y = SK.Y, lamp = function (id, x, r, b, d, c) { out.push({ id: id, kind: 'map', x: x, y: Y(r), bright: b == null ? 10 : b, dim: d || 10, color: c || 'fire', flame: true, seep: true }); };
    lamp('ckRamp', 6, 2); lamp('ckHold', 4, 4); lamp('ckLaneW1', 11, 8); lamp('ckLaneW2', 11, 12); lamp('ckLaneE1', 26, 8); lamp('ckLaneE2', 26, 12);
    lamp('ckBack1', 12, 16); lamp('ckBack2', 20, 16); lamp('ckBack3', 28, 16); lamp('ckEast', 32, 8); lamp('ckNarrow', 36, 7);
    lamp('ckForge', 17, 24, 15, 15); lamp('ckTemple', 6, 22); lamp('ckSmelt', 27, 21, 5, 5); lamp('ckGate', 33, 25); lamp('ckShroom', 4, 11, 0, 5);
    return out;
  };
  SK.cmap = function () {
    var trig = [], Y = SK.Y, sign = SK.sign;
    trig.push(sign(3, 5, SK.CLINES.holding), sign(4, 5, SK.CLINES.holding), sign(27, 25, SK.CS8.smelters), sign(26, 25, SK.CS8.smelters), sign(25, 25, SK.CS8.smelters), sign(29, 21, SK.CS8.cupel),
      sign(30, 25, SK.CS8.rack), sign(6, 24, SK.CS8.anvil), sign(17, 22, SK.CLINES.forgeAnvil));
    SK.WASH.forEach(function (w) { trig.push(sign(w[0], w[1], SK.CLINES[w[2]])); }); // (the tail water, 12-08)
    for (var r = 20; r <= 24; r++) trig.push(sign(13, r, SK.CLINES.rackArm));
    (SK.LIFT || []).forEach(function (q) { trig.push(sign(q[0], q[1], SK.CLINES.lift)); });
    [[11, 4], [11, 6], [26, 4], [26, 6]].forEach(function (q) { trig.push(sign(q[0], q[1], SK.CLINES.trap)); });
    for (var y = 0; y < SK.H; y++) for (var x = 2; x <= 7; x++) if (SK.CROWS[y].charAt(x) === 'n' && !SK.CFOLK.some(function (p) { return p.at[0] === x && Y(p.at[1]) === y; })) trig.push({ id: 'sign' + x + '_' + (SK.H - 1 - y), rect: [x, y, 1, 1], on: 'use', script: 'sk:sign', text: SK.CS8.shrooms, label: SK.LABEL[SK.CS8.shrooms] });
    SK.DRUM().forEach(function (q) { var open = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (o) { var rw = SK.CROWS[q[1] + o[1]]; return rw && rw.charAt(q[0] + o[0]) === '='; }); if (open) trig.push({ id: 'drum' + q[0] + '_' + q[1], rect: [q[0], q[1], 1, 1], on: 'use', script: 'sk:sign', text: SK.CLINES.drum, label: 'the drum' }); });
    SK.CDOORS.forEach(function (d) { d.at.forEach(function (q, i) { trig.push({ id: 'door_' + d.id + i, rect: [q[0], Y(q[1]), 1, 1], on: d.step ? 'step' : 'use', script: 'sk:door', door: d.id, label: d.title.toLowerCase() }); }); });
    trig.push({ id: 'ckForge', rect: [16, Y(18), 4, 1], on: 'step', script: 'sk:sign', text: SK.CLINES.forge, once: true },
      { id: 'ckTemple', rect: [6, Y(18), 1, 1], on: 'step', script: 'sk:sign', text: SK.CLINES.temple, once: true });
    trig.forEach(function (t) { var lb = t.label || SK.LABEL[t.text]; if (lb && D.roam && D.roam.USE_NAME) D.roam.USE_NAME[t.id] = lb; });
    var npcs = SK.CFOLK.map(function (p) { return { id: p.id, x: p.at[0], y: Y(p.at[1]), look: p.id, dir: p.dir }; });
    return { id: SK.CART, name: 'Sólskaft', rows: SK.CROWS.slice(), legend: SK.CLEGEND, music: 'dungeon', exits: {}, dark: true, lights: SK.clights(), npcs: npcs, triggers: trig, chests: [] };
  };
  M.FLOORS[SK.CART] = { src: SK.CART, own: true, map: SK.cmap, door: 'solskaft_cart', place: 'Sólskaft', sub: 'the cart level: the road round the drum', save: true, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: M.seepPhase, phaseLine: function () { return ''; },
    gates: { rampW: [5, SK.Y(1), [-1, 0]], rampE: [36, SK.Y(7), [0, -1]], forge: [18, SK.Y(16), [0, -1]], gate: [32, SK.Y(22), [0, -1]] } }; // (save: false, as the street's)
  // its pieces: the ramps' runs, the drum's carving on the faces the eye sees, the hoist-traps, the anvils, the cold furnaces and the cupel, the lamp rack
  SK.pic.carve = function () { // (the drum's carving: bands of figures in low relief -- the art desk's later, his "we'll probably art dept")
    var cv = document.createElement('canvas'); cv.width = TW; cv.height = 170; var cx = cv.getContext('2d'), ox = TW / 2, oy = 150, st = D.iso.ramp('stone');
    var Q = function (t, z) { return P(ox, oy, -0.5, t - 0.5, z); }, rect = function (t0, t1, z0, z1, col) { poly(cx, [Q(t0, z0), Q(t1, z0), Q(t1, z1), Q(t0, z1)], col); };
    [10, 34, 58].forEach(function (z) { rect(0, 1, z, z + 2, rgb(st[st.length - 1], 0.55)); });
    for (var b = 0; b < 2; b++) for (var k = 0; k < 4; k++) { var z0 = 14 + b * 24, t = 0.1 + k * 0.22; rect(t, t + 0.08, z0 + 2, z0 + 16, rgb(st[st.length - 2], 0.7)); rect(t + 0.02, t + 0.06, z0 + 16, z0 + 19, rgb(st[st.length - 2], 0.7)); }
    return { canvas: cv, ax: ox, ay: oy };
  };
  SK.pic.trap = function () { var cv = document.createElement('canvas'); cv.width = TW; cv.height = TH + 2; var cx = cv.getContext('2d'), ox = TW / 2, oy = TH / 2 + 1, wd = D.iso.ramp('leather');
    poly(cx, [P(ox, oy, -0.35, -0.35), P(ox, oy, 0.35, -0.35), P(ox, oy, 0.35, 0.35), P(ox, oy, -0.35, 0.35)], rgb(wd[0], 0.6)); poly(cx, [P(ox, oy, -0.28, -0.28), P(ox, oy, 0.28, -0.28), P(ox, oy, 0.28, 0.28), P(ox, oy, -0.28, 0.28)], rgb(wd[1], 0.5)); return { canvas: cv, ax: ox, ay: oy }; };
  SK.pic.anvil = function () { var cv = document.createElement('canvas'); cv.width = 64; cv.height = 72; var cx = cv.getContext('2d'), ox = 32, oy = 52, ir = D.iso.ramp('stone');
    box(cx, ox, oy, -0.15, -0.15, 0.15, 0.15, 0, 14, ir, [0.5, 0.35, 0.25]); box(cx, ox, oy, -0.32, -0.16, 0.32, 0.16, 14, 22, ir, [0.6, 0.4, 0.3]); return { canvas: cv, ax: ox, ay: oy }; };
  SK.pic.furnace = function () { var cv = document.createElement('canvas'); cv.width = 64; cv.height = 110; var cx = cv.getContext('2d'), ox = 32, oy = 86, st = D.iso.ramp('stone'), dk = D.iso.ramp('outline')[0];
    box(cx, ox, oy, -0.4, -0.4, 0.4, 0.4, 0, 52, st, [0.7, 0.5, 0.35]); poly(cx, [P(ox, oy, 0.4, -0.15, 6), P(ox, oy, 0.4, 0.15, 6), P(ox, oy, 0.4, 0.15, 22), P(ox, oy, 0.4, -0.15, 22)], rgb(dk)); return { canvas: cv, ax: ox, ay: oy }; };
  SK.pic.cupel = function () { var cv = document.createElement('canvas'); cv.width = 64; cv.height = 50; var cx = cv.getContext('2d'), ox = 32, oy = 32, st = D.iso.ramp('stone'), bn = D.iso.ramp('bone');
    box(cx, ox, oy, -0.38, -0.38, 0.38, 0.38, 0, 10, st, [0.6, 0.45, 0.35]); cx.fillStyle = rgb(bn[2]); cx.beginPath(); cx.ellipse(ox, oy - 10, 14, 7, 0, 0, Math.PI * 2); cx.fill(); cx.fillStyle = rgb(bn[1]); cx.beginPath(); cx.ellipse(ox, oy - 10, 9, 4, 0, 0, Math.PI * 2); cx.fill(); return { canvas: cv, ax: ox, ay: oy }; };
  SK.pic.rack = function () { var cv = document.createElement('canvas'); cv.width = TW; cv.height = 170; var cx = cv.getContext('2d'), ox = TW / 2, oy = 150, wd = D.iso.ramp('leather');
    var Q = function (t, z) { return P(ox, oy, -0.5, t - 0.5, z); }, rect = function (t0, t1, z0, z1, col) { poly(cx, [Q(t0, z0), Q(t1, z0), Q(t1, z1), Q(t0, z1)], col); };
    rect(0.1, 0.9, 50, 53, rgb(wd[1])); [0.22, 0.5, 0.78].forEach(function (t) { rect(t - 0.02, t + 0.02, 40, 50, rgb(wd[0])); rect(t - 0.06, t + 0.06, 30, 40, 'rgb(220,190,120)'); }); return { canvas: cv, ax: ox, ay: oy }; };
  SK.dressCart = function (m, def, sq, off, piece, add) {
    var Y = SK.Y;
    SK.CDOORS.filter(function (d) { return /Up$/.test(d.id); }).forEach(function (d) { d.at.forEach(function (q) { piece(q[0], q[1], function () { return SK.pic.stepsUp(d.id === 'cNarrowUp' ? 's' : 'e'); }, { d: 0.1 }); }); }); // (the ways back up marked, one step from where the party comes down: 11-12)
    [[11, 4], [11, 6], [26, 4], [26, 6]].forEach(function (q) { var s = sq(q[0], q[1]); if (s) add({ kind: 'decal', sq: s, depth: s.x + s.y, gz: s.gz, layer: -1 }, SK.pic.trap); });
    SK.DRUM().forEach(function (q) { var e = m.at(q[0] + 1, q[1]); if (e && e.open) add({ kind: 'sk', sq: e, depth: e.x + e.y - 0.4, gz: e.gz }, SK.pic.carve); }); // (its faces toward the eye: the east ones -- the rest of its ring is seen from behind it)
    [[6, 24], [17, 22]].forEach(function (q) { off(sq(q[0], q[1]), 'the anvil'); piece(q[0], q[1], SK.pic.anvil); });
    [25, 26, 27].forEach(function (x2) { off(sq(x2, 25), 'the cold furnace'); piece(x2, 25, SK.pic.furnace); });
    off(sq(29, 21), 'the cupel-hearth'); piece(29, 21, SK.pic.cupel);
    piece(31, 25, SK.pic.rack, { d: -0.4 });
    (SK.LIFT || []).forEach(function (q) { off(sq(q[0], q[1]), 'the old lift'); }); piece(28, 23, SK.pic.lift, { fx: 29, fy: SK.Y(23), d: 2 });
    piece(31, 22, function () { return SK.pic.face('sealed', 'w'); }, { d: -0.4 }); // (the trade hall's boarded door on the lane's west side)
    piece(11, 17, function () { return SK.pic.face('sealed', 'n'); }, { d: -0.4 }); // (the mint's warranted door on the road behind the drum by the forge; the treasury's beside it gone up to the throne room since 12-03, SK.TREASURY)
  };
  // ---------------------------------------------------------------- the cart level, shown
  SK.CBEATS = [
    { id: 'rampfoot', key: 'solskaft_cart', label: 'THE CART LEVEL: the ramp\'s foot and the wagon holding', note: 'Ten in the morning at the foot of the cart ramp: the wagon holding in the front-west corner under the tollhouse, one wagon waiting under its cover; the way back up one step east, its treads marked (step onto them: the street\'s ramp beside its mouth -- 11-12, his "i can\'t find my way back up the stairs I just went down"); the west loading lane running north under the west store, its hoist-traps overhead.', at: [5, 1], hour: 10 },
    { id: 'drum', key: 'solskaft_cart', label: 'THE DRUM: the road round the funerary\'s wall', note: 'On the east loading lane beside the drum: a ring of dressed stone carved its whole length (grey-boxed: the carving is the art desk\'s later), nothing of what is inside seen, no door in it. E on it from any side of the road.', at: [24, 11], hour: 10 },
    { id: 'forge', key: 'solskaft_cart', label: 'THE FORGE, the Forge-Father\'s temple, the smelters', note: 'Behind the drum: the forge lit, the Copperbottom smith at his anvil, the armory\'s racks on the west wall; the Forge-Father\'s temple west of it (his anvil, worn to a saddle); the smelters east, cold, and the cupel-hearth, a trooper sweeping them.', at: [18, 17], hour: 10 },
    { id: 'gate', key: 'solskaft_cart', label: 'THE HIGHWAY\'S MOUTH: the gate, the ledger-lamp rack', note: 'In the highway\'s lane in the north-east: the gate standing open across it, its bar up (since 12-03; walk through it to the road\'s dark end: coming soon), the gate watch, the ledger-lamp rack beside the gate (three hooks, three lamps), the trade hall\'s boarded door on the west side. The lane joins the road behind the drum: the second import lane.', at: [32, 21], hour: 10 },
    { id: 'loop', key: 'solskaft_cart', label: 'THE LOOP, holding to the narrow ramp', note: 'From the holding: click the foot of the narrow ramp at the east wall and watch the cart road go -- north under the west store, round behind the drum past the forge, south under the east store, east to the ramp. Walk up it: the street, beside the stable.', at: [6, 4], hour: 10 }
  ];

  // ================================================================ THE THIRD LEVEL BELOW: THE FUNERARY (11-11, the same seat, piece 3; RULED 11-11, Griz: "approve the solskaft iso
  // seat's leans" -- the stairs in the two temples, the hallways and the closed homes on the level below the cart level, the dead lifts beside the smelters). On the street's squares
  // thirty feet down. His words (wiki/solskaft.md §The shape, CANON 11-11): the funerary "directly under the oathstone", Pyro's empty chamber beneath the pedestal; "a hallway
  // runs along its east side, and the flooded stair from the Warrens comes in at that hallway's southern end; the little shrines -- the Triad's chapel -- are on the east side of
  // that hallway. On the funerary's other side is a symmetrical hallway, with sealed access points into the closed residential"; "the tiers step down from each hallway toward
  // the bier in the middle" (his "2 - yes"); the family units "closed off", all ten doors barred.
  //   The first game's Burial (tools/mapgen.py build_deep, first/content/maps/burial.json) turned a quarter and halved: its one long hallway across the top becomes the two
  //   hallways (x 5-7 west, 30-32 east), its two straight stairs become one from each hallway down the middle row (r10) through four tiers to the chamber, and its eight
  //   wedge-places stand two north and two south of each stair -- eight places, seven families, one waiting (CANON 09-26e). Every niche reads what it read in the first game
  //   (its stone line by the first game's own key: SK.stone8). The tiers are a true heightmap: the hallways four steps up, each tier one lower, the chamber floor at the bottom.
  //   The four warranted doors of the first game's hallway are the west hallway's sealed access points (the weigh's reading); between them a grille, and through it the closed
  //   street, its ten lintels read through the bars (the seat's call: the grille). Lamp-lit only where a lamp is kept: the bier's, and the chapel's.
  //   Nobody stands here: the night crew at Geirmund's wedge, the bier's scene and the drained stair are the story's.
  SK.BELOW = 'solskaft_below';
  SK.BURIAL = { // (the first game's, verbatim: tools/mapgen.py WEDGES, first/js/deep.js FAM, NAMES, LAMPS, SEASON)
    FAM: [{ id: 'geirmund', name: 'GEIRMUND' }, { id: 'audun', name: 'AUDUN', title: 'door-warden' }, { id: 'orri', name: 'ORRI' }, { id: 'hallveig', name: 'HALLVEIG', her: true },
      { id: 'kolbein', name: 'KOLBEIN' }, { id: 'asmund', name: 'ASMUND' }, { id: 'brandr', name: 'BRANDR' }],
    WEDGES: [{ reach: 0, ended: true }, { reach: 2, ended: true, gear: 3 }, { reach: 0 }, { reach: 0 }, { reach: 1 }, { reach: 1, ended: true, gear: 3 }, { reach: 0 }],
    AT8: [[2, 5], [7, 10], [14, 16], [18, 20], [23, 25], [27, 29], [33, 36]], TIERS8: [8, 12, 16, 20], // (each wedge's columns on the first game's map, and its tiers' rows: the keys its niches read by)
    NAMES: ['ARI', 'BERA', 'DAGR', 'EIR', 'FINN', 'GUNNA', 'HALLR', 'INGI', 'JORA', 'KARI', 'LIV', 'MANI', 'NANNA', 'ODD', 'SIF', 'TOKI', 'UNA', 'VALI', 'YRSA', 'BJORN',
      'ESJA', 'GEIR', 'HILD', 'SVALA', 'THORA', 'ASA', 'BRYNJA', 'FRODE', 'GRIMA', 'HALLA', 'IVAR', 'LJOT', 'ROLF', 'SAGA', 'TOVE', 'VIGGA', 'OTTAR', 'RUNA', 'STEIN', 'DIS'],
    LAMPS: ['the First Lamp', 'the Second Lamp', 'the Third Lamp'], SEASON: [[1, 4], [5, 14], [15, 26], [27, 33]]
  };
  SK.mb32 = function (a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }; // (first/js/core.js DS.mulberry32)
  SK.hash8 = function (s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }; // (first/js/core.js DS.hash)
  SK.stone8 = function (key, info) { // (first/js/deep.js stone(): a name, a season-mark, and for the highway's dead the lamp they fell at -- by the first game's key, so each niche reads as it did)
    var Bu = SK.BURIAL, wi = info[0], ti = info[1], fam = Bu.FAM[wi], rng = SK.mb32(SK.hash8('niche:' + key));
    var s = Bu.SEASON[3 - ti], season = s[0] + Math.floor(rng() * (s[1] - s[0] + 1));
    if (info[2] === 'gear' && fam.id === 'audun') return 'AUDUN, door-warden, of the Silversands. Season 21. Fell at the Third Lamp.';
    if (info[2] === 'gear' && fam.id === 'asmund') return 'ASMUND, of the Silversands. Season 3. Fell at the Second Lamp.';
    var nm = ti === 3 ? fam.name : Bu.NAMES[Math.floor(rng() * Bu.NAMES.length)];
    var line = ti === 3 ? nm + ', of the Silversands, first of ' + (fam.her ? 'her' : 'his') + ' line.' : nm + ', ' + (ti === 2 ? (rng() < 0.5 ? 'son of ' : 'daughter of ') + fam.name : 'of ' + fam.name + '\'s line') + '.';
    line += ' Season ' + season + '.';
    if (rng() < (ti === 3 ? 0.3 : 0.45)) line += ' Fell at ' + Bu.LAMPS[Math.floor(rng() * 3)] + '.';
    return line;
  };
  // the eight places, each four rows: [x side ('w' or 'e'), r0 (its southmost row), the family (index; 7 the place that waits)] -- Geirmund's nearest the Warrens' stair (the east
  // hallway's south end), as the first game had it nearest the cut seal; Asmund's on the west (the weigh's)
  SK.PLACES = [['e', 2, 0], ['e', 6, 1], ['e', 11, 2], ['e', 15, 3], ['w', 6, 4], ['w', 2, 5], ['w', 11, 6], ['w', 15, 7]];
  SK.TIERX = { w: [8, 10, 12, 14], e: [29, 27, 25, 23] }; // (each side's niche columns, tier 0 -- the top, the newest dead -- down to tier 3, the patrons' base ring)
  SK.BSTAIR = 10; // (the row each hallway's stair runs down, to the bier)
  // THE WAY BACK UP RISES THE WAY THE STAIR CAME DOWN (11-18, his note from live: "there's insufficient transparency upstairs - it LOOKs like single downstairs from Rekknar facing a
  // different direction the stairs going up in the funerary"): each temple's stair comes down one square wide, going SOUTH from the door in the hall's back corner (SK.DOORS templeW,
  // templeE); here its flight was drawn rising WEST into the hallway's wall, two squares side by side (the art desk's stair_up_y on the west wall, the treads stepping west). Now it
  // is the same flight from below: one wide, two long (r13-14), rising NORTH into an arch in the rock at its head (the art desk's stair_up_x on that square's south face), and the
  // party comes down to its foot (r12), facing south as it came, the way back up the step behind it
  SK.BSTAIRUP = [[7, 15], [30, 15]]; // (12-09, the stacking: under the temples' own stairs, x 7 and x 30 -- they had come down two squares off them) // (x, r: the rock at each flight's head, the arch on its south face; stood whole as the temples' walls are -- SK.dressBelow)
  SK.BLAND = { w: [7, 12], e: [30, 12] }; // (x, r: where the stair down from each temple sets the party, at its flight's foot)
  [['templeW', 'w'], ['templeE', 'e']].forEach(function (p) { var d = SK.DOORS.filter(function (z) { return z.id === p[0]; })[0]; if (d) d.go = ['solskaft_below', SK.BLAND[p[1]][0], SK.BLAND[p[1]][1], [0, 1]]; }); // (down the temple's stair: to its flight's foot, facing south as the party came)
  SK.bbuild = function () {
    var g = [], x, r, Y = SK.Y;
    for (var y = 0; y < SK.H; y++) { g.push([]); for (x = 0; x < SK.W; x++) g[y].push('#'); }
    var set = function (x0, r0, x1, r1, c) { for (var rr = r0; rr <= r1; rr++) for (var xx = x0; xx <= x1; xx++) g[Y(rr)][xx] = c; };
    set(5, 2, 7, 18, '='); set(30, 2, 32, 18, '=');                       // the two hallways
    [9, 11, 13, 15, 22, 24, 26, 28].forEach(function (wx) { set(wx, 2, wx, 18, '='); }); // the tiers' walks
    set(15, 6, 22, 14, '=');                                                // the chamber at the bottom, doorless
    set(5, 19, 32, 20, '=');                                                // the north hallway across the top of the tiers, every walk opening on it, stepping down with them to the middle (11-11, his walk: "north should be a hallway as well (walks to the end of the row into a wall at present")
    set(8, SK.BSTAIR, 14, SK.BSTAIR, '='); set(23, SK.BSTAIR, 29, SK.BSTAIR, '='); // each hallway's stair down the middle row, through the tiers
    set(18, 10, 19, 10, 'Z'); set(20, 11, 20, 11, 'Y');                     // the bier, under the oathstone; the one lamp, kept
    set(7, 13, 7, 14, 'U'); set(30, 13, 30, 14, 'U');                       // the temples' stairs' feet, each in its own hallway, beside where the stair down sets the party (r13-14, the street's stairs' own rows since PASS TWO -- 11-12, his note from live at 6,17: "no stairs I just came down to go back up"; they had stayed at r11-12, two squares off)
    SK.BSTAIRUP.forEach(function (q) { set(q[0], q[1], q[0], q[1], '#'); }); // the rock each flight rises into, its arch on the south face (11-18: SK.BSTAIRUP)
    set(31, 1, 31, 1, 'z');                                                 // the flooded stair from the Warrens, at the east hallway's southern end
    set(34, 4, 36, 8, '='); set(33, 5, 33, 7, '=');                         // the Triad's chapel, the little shrines, off the east hallway
    set(36, 4, 36, 4, 'A'); set(36, 6, 36, 6, 'L'); set(34, 8, 34, 8, 'Y');  // the grave-anvil, Rekknar's ledger-stone, a lamp (the Dormant's cut in the north wall: SK.BCUT)
    set(1, 2, 3, 18, 'c');                                                  // the closed street, beyond the bars: seen, never walked
    set(4, 9, 4, 10, 'G');                                                  // the grille in the west hallway's wall
    // the niches: the wedges' rows in each tier's column (blank stone where a family's dead do not reach)
    var Bu = SK.BURIAL;
    SK.NICHE = {};
    SK.PLACES.forEach(function (pl) {
      var side = pl[0], r0 = pl[1], wi = pl[2], wd = Bu.WEDGES[wi];
      SK.TIERX[side].forEach(function (nx, ti) {
        if (wi < 7 && ti < wd.reach) return;
        var keys8 = [], a = wi < 7 ? Bu.AT8[wi] : null; if (a) for (var x8 = a[0]; x8 <= a[1]; x8++) keys8.push(x8 + ',' + Bu.TIERS8[ti]);
        for (var k = 0; k < 4; k++) {
          var rr = r0 + k, kind = wi === 7 ? 'waits' : ti === 3 ? 'patron' : 'row';
          if (wi < 7 && wd.gear === ti && k === 0) kind = 'gear'; else if (wi === 0 && ti === 0) kind = 'pried';
          g[Y(rr)][nx] = kind === 'gear' ? '$' : ti === 3 ? 'K' : 'N';
          SK.NICHE[nx + ',' + rr] = { wi: wi, ti: ti, kind: kind, key8: keys8[k] || ('solskaft:' + nx + ',' + rr) }; // (the first game's key for its k-th niche of that wedge and tier; past its width, one of our own)
        }
      });
    });
    return g.map(function (row) { return row.join(''); });
  };
  SK.BROWS = SK.bbuild();
  SK.BCUT = [35, 8];          // (the Dormant's empty cut, in the chapel's north wall over this square)
  SK.ACCESS = [3, 7, 14, 17]; // (the four warranted access points on the west hallway's west wall, by row)
  SK.bheights = function () { // (the tiers a true heightmap: the hallways 4, each tier one lower to the chamber's 0; a stair square takes its uphill side's)
    var hx = function (x) { var m = x <= 18 ? x : 37 - x; return m <= 8 ? 4 : m >= 15 ? 0 : 4 - Math.floor((m - 7) / 2); };
    return SK.BROWS.map(function (row, y) { var out = ''; for (var x = 0; x < row.length; x++) out += String(hx(x)); return out; });
  };
  SK.BLEGEND = { '#': 'dwarfWall', '=': 'dwarfFloor', U: 'skStair', z: 'skWarrens', Z: 'skBier', Y: 'skTombLamp', A: 'skAnvil', L: 'skLedgerStone', c: 'skClosed', G: 'skGrille',
    N: 'skNiche', K: 'skNiche', $: 'skNiche' };
  Object.assign(M.LAY, { skWarrens: ['d', 'X'], skBier: ['k'], skTombLamp: ['k'], skClosed: ['.'], skGrille: ['f'], skNiche: ['#'] });
  SK.BS8 = { // (the first game's Burial, verbatim: first/content/maps/burial.json signs, first/content/text.json)
    lamp: 'One lamp, kept. Somebody fills it.',
    kneel: 'A kneeling-stone, two hollows worn in it. Nobody comes down here to pray who has not come to bury.',
    anvil: 'The Forge-Father\'s niche. The anvil here is small, a grave-anvil; nothing was ever struck on it.',
    ledger: 'Rekknar\'s ledger-stone. The last line on it is a name, and the line under it is ruled and empty.',
    cut: 'A plain cut in the rock with nothing in it. The Dormant\'s. Down here it looks like an open niche.',
    sealed: 'A sealed door, warranted. The runes are whole. The ledger knows what is behind it; you do not.',
    waits: 'A wedge cut and dressed, and nobody in it. The eighth place. It waits.'
  };
  SK.BT8 = { bier: 'deep.bier', dead: 'deep.nicheDead', pried: 'deep.priedNiche', shield: 'deep.shieldSeen', hammer: 'deep.asmundGear' };
  // the closed street's ten lintels, the first game's words (first/content/maps/solskaft.json): the Scalebeam door barred with the rest since Ásdís went up to the lodging (RULED
  // 11-11) -- its line the first game's own barred line, the seat's change, said
  SK.LINTELS = {
    north: ['SCALEBEAM, cut in the lintel. Barred from outside since the clans went back deep. The dust on the step is even.',
      'GREYSEAM, cut in the lintel. Barred from outside since the clans went back deep. The dust on the step is even.',
      'ORRI, cut in the lintel. Barred from outside since the clans went back deep. The dust on the step is even.',
      'HALLVEIG, cut in the lintel. Barred from outside since the clans went back deep. The dust on the step is even.',
      'KOLBEIN, cut in the lintel. Barred from outside since the clans went back deep. The dust on the step is even.'],
    south: ['COPPERBOTTOM, cut in the lintel. Barred, like the rest, but somebody has chalked on the bar: AT THE FORGE.',
      'ASMUND, cut in the lintel. Barred from outside since the clans went back deep. The dust on the step is even.',
      'BRANDR, cut in the lintel. Barred from outside since the clans went back deep. The dust on the step is even.',
      'GEIRMUND, cut in the lintel. Barred. The line that lived here ended on the road; the ledger has the house.',
      'AUDUN, cut in the lintel. Barred. The line that lived here ended on the road; the ledger has the house.']
  };
  SK.BLINES = {
    arrive: ['The funerary: the tiers going down from the hallway toward a bier at the bottom, and one lamp beside it, kept.'],
    hello: 'The funerary: a hallway each side and one across the north, the tiers stepping down between them to the bier; the chapel off the east hallway, the Warrens\' stair at its south end; the closed homes behind the west one.',
    grille: 'Through the bars: the closed street, ten doors along it, every one barred. The lintels, in the dark:',
    stair: 'The stair up to the temple off the hallway.',
    graveGear: '' /* (no "(The law of the line -- what may be taken, by whose warrant -- is the story's, to come.)" (11-16, Griz: "the is to come lines is either removed or built, not reworded" -- removed, the words-and-boxes seat)) */
  };
  SK.BDOORS = [
    { id: 'bUpW', at: [[7, 13], [7, 14]], step: true, title: 'THE STAIR UP', say: ['Up to Rekknar\'s temple off the hallway.'], to: 'the street level.', go: ['solskaft', 8, 15, [1, 0]] }, // (PASS TWO, 11-12: the temples off the street's hallway; the stair's foot moved under the stair, r13-14, 11-12 later)
    { id: 'bUpE', at: [[30, 13], [30, 14]], step: true, title: 'THE STAIR UP', say: ['Up to the Dormant\'s temple off the hallway.'], to: 'the street level.', go: ['solskaft', 29, 15, [-1, 0]] },
    { id: 'bWarrens', at: [[31, 1]], step: true, title: 'THE FLOODED STAIR', say: ['The stair from the Warrens comes in here, through a cut seal: down it, the water.'], to: 'the Wet, under the Crawler Warrens.' } /* (no "(the drained stair's coming up this way is the story's, to come)" (11-16, Griz: "the is to come lines is either removed or built, not reworded" -- removed, the words-and-boxes seat)) */
  ];
  SK.blights = function () { var Y = SK.Y; return [{ id: 'bkBier', kind: 'map', x: 20, y: Y(11), bright: 10, dim: 25, color: 'fire', flame: true, seep: true }, { id: 'bkChapel', kind: 'map', x: 34, y: Y(8), bright: 5, dim: 15, color: 'fire', flame: true, seep: true }]; };
  SK.nicheSay = function (n) {
    if (n.kind === 'waits') return [SK.BS8.waits];
    var L8 = SK.L, line = SK.stone8(n.key8, [n.wi, n.ti, n.kind]);
    if (n.kind === 'pried') return [L8(SK.BT8.pried)];
    if (n.kind === 'gear') return [line, L8(n.wi === 1 ? SK.BT8.shield : SK.BT8.hammer)].concat(SK.BLINES.graveGear ? [SK.BLINES.graveGear] : []); // (its "to come" line removed 11-16: none said)
    return [line, L8(SK.BT8.dead)];
  };
  SK.bmap = function () {
    var trig = [], Y = SK.Y, sign = SK.sign, Bu = SK.BURIAL;
    trig.push(sign(20, 11, SK.BS8.lamp), sign(34, 8, SK.BS8.lamp), sign(36, 4, SK.BS8.anvil), sign(36, 6, SK.BS8.ledger), sign(35, 9, SK.BS8.cut), sign(35, 6, SK.BS8.kneel));
    trig.push({ id: 'bier18', rect: [18, Y(10), 1, 1], on: 'use', script: 'sk:sign', text8: SK.BT8.bier, label: 'the bier' }, { id: 'bier19', rect: [19, Y(10), 1, 1], on: 'use', script: 'sk:sign', text8: SK.BT8.bier, label: 'the bier' });
    SK.ACCESS.forEach(function (r) { trig.push(sign(4, r, SK.BS8.sealed)); });
    for (var nx = 5; nx <= 32; nx++) trig.push(sign(nx, 21, SK.S8.hero)); // (the wall of the dead's names, the north hallway's north wall: the first game's hero-wall words)
    trig.push({ id: 'grille9', rect: [4, Y(9), 1, 1], on: 'use', script: 'sk:sign', lines: [SK.BLINES.grille].concat(SK.LINTELS.north), label: 'the grille' },
      { id: 'grille10', rect: [4, Y(10), 1, 1], on: 'use', script: 'sk:sign', lines: [SK.BLINES.grille].concat(SK.LINTELS.south), label: 'the grille' });
    Object.keys(SK.NICHE).forEach(function (k) { var n = SK.NICHE[k], q = k.split(',').map(Number); trig.push({ id: 'niche' + q[0] + '_' + q[1], rect: [q[0], Y(q[1]), 1, 1], on: 'use', script: 'sk:niche', niche: k, label: n.kind === 'waits' ? 'the eighth place' : 'a niche' }); });
    SK.BDOORS.forEach(function (d) { d.at.forEach(function (q, i) { trig.push({ id: 'door_' + d.id + i, rect: [q[0], Y(q[1]), 1, 1], on: d.step ? 'step' : 'use', script: 'sk:door', door: d.id, label: d.title.toLowerCase() }); }); });
    trig.forEach(function (t) { var lb = t.label || SK.LABEL[t.text]; if (lb && D.roam && D.roam.USE_NAME) D.roam.USE_NAME[t.id] = lb; });
    return { id: SK.BELOW, name: 'Sólskaft', rows: SK.BROWS.slice(), legend: SK.BLEGEND, music: 'dungeon', exits: {}, dark: true, lights: SK.blights(), npcs: [], triggers: trig, chests: [] };
  };
  (function () { var o = SK.LABEL, S8 = SK.BS8; o[S8.lamp] = 'the lamp'; o[S8.kneel] = 'the kneeling-stone'; o[S8.anvil] = 'the grave-anvil'; o[S8.ledger] = 'Rekknar\'s ledger-stone'; o[S8.cut] = 'the Dormant\'s cut'; o[S8.sealed] = 'a sealed door'; })();
  M.FLOORS[SK.BELOW] = { src: SK.BELOW, own: true, map: SK.bmap, door: null, place: 'Sólskaft', sub: 'the funerary, under the oathstone', save: false, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: M.seepPhase, phaseLine: function () { return ''; },
    gates: { west: [SK.BLAND.w[0], SK.Y(SK.BLAND.w[1]), [0, 1]], east: [SK.BLAND.e[0], SK.Y(SK.BLAND.e[1]), [0, 1]], warrens: [31, SK.Y(2), [0, -1]], bier: [17, SK.Y(10), [1, 0]] } }; // (save: false -- the first game's Burial had none; the west and east gates at the temple stairs' feet since 11-18, SK.BLAND)
  // the pieces: the niche faces the eye sees (the west tiers', toward the bier), the bier, the kept lamps, the grave-anvil, the ledger-stone, the empty cut, the kneeling-stone, the grille's bars
  SK.pic.niches = function (kind) { // (a column of niche faces on a tier's wall: the slabs' outlines, a pried one gaping, the gear one a glint)
    var cv = document.createElement('canvas'); cv.width = TW; cv.height = 170; var cx = cv.getContext('2d'), ox = TW / 2, oy = 150, st = D.iso.ramp('stone'), dk = D.iso.ramp('outline')[0];
    var Q = function (t, z) { return P(ox, oy, -0.5, t - 0.5, z); }, rect = function (t0, t1, z0, z1, col) { poly(cx, [Q(t0, z0), Q(t1, z0), Q(t1, z1), Q(t0, z1)], col); };
    [8, 30].forEach(function (z) { rect(0.1, 0.9, z, z + 18, kind === 'pried' ? rgb(dk) : kind === 'waits' ? rgb(st[st.length - 1], 0.25) : rgb(st[st.length - 2], 0.55)); if (kind !== 'pried' && kind !== 'waits') rect(0.14, 0.86, z + 2, z + 16, rgb(st[2], 0.7)); });
    if (kind === 'gear') rect(0.4, 0.6, 14, 20, 'rgb(220,220,235)');
    return { canvas: cv, ax: ox, ay: oy };
  };
  SK.pic.bier = function () { var cv = document.createElement('canvas'); cv.width = 160; cv.height = 110; var cx = cv.getContext('2d'), ox = 80, oy = 76, st = D.iso.ramp('stone');
    box(cx, ox, oy, -0.85, -0.38, 0.85, 0.38, 0, 14, st, [0.7, 0.45, 0.3]); box(cx, ox, oy, -0.95, -0.45, 0.95, 0.45, 14, 20, st, [0.9, 0.6, 0.45]); return { canvas: cv, ax: ox, ay: oy }; };
  SK.pic.tombLamp = function () { var cv = document.createElement('canvas'); cv.width = 64; cv.height = 90; var cx = cv.getContext('2d'), ox = 32, oy = 66, st = D.iso.ramp('stone');
    box(cx, ox, oy, -0.12, -0.12, 0.12, 0.12, 0, 30, st, [0.6, 0.45, 0.3]); box(cx, ox, oy, -0.2, -0.2, 0.2, 0.2, 30, 36, st, [0.8, 0.55, 0.4]);
    cx.fillStyle = 'rgb(255,214,120)'; var c = P(ox, oy, 0, 0, 42); cx.fillRect(Math.round(c[0]) - 2, Math.round(c[1]) - 3, 4, 5); return { canvas: cv, ax: ox, ay: oy }; };
  SK.pic.kneel = function () { var cv = document.createElement('canvas'); cv.width = TW; cv.height = TH + 10; var cx = cv.getContext('2d'), ox = TW / 2, oy = TH / 2 + 6, st = D.iso.ramp('stone');
    box(cx, ox, oy, -0.3, -0.18, 0.3, 0.18, 0, 5, st, [0.85, 0.6, 0.45]); cx.fillStyle = rgb(st[1]); [-0.15, 0.15].forEach(function (u) { var c = P(ox, oy, u, 0, 5); cx.fillRect(Math.round(c[0]) - 3, Math.round(c[1]) - 1, 6, 2); }); return { canvas: cv, ax: ox, ay: oy }; };
  SK.pic.closedDoor = function () { // (a barred house door on the closed street's west wall, the bar across it)
    var cv = document.createElement('canvas'); cv.width = TW; cv.height = 170; var cx = cv.getContext('2d'), ox = TW / 2, oy = 150, wd = D.iso.ramp('leather'), ir = D.iso.ramp('stone');
    var Q = function (t, z) { return P(ox, oy, -0.5, t - 0.5, z); }, rect = function (t0, t1, z0, z1, col) { poly(cx, [Q(t0, z0), Q(t1, z0), Q(t1, z1), Q(t0, z1)], col); };
    rect(0.22, 0.78, 0, 46, rgb(wd[0])); rect(0.26, 0.74, 3, 43, rgb(wd[1])); rect(0.12, 0.88, 22, 26, rgb(ir[4])); return { canvas: cv, ax: ox, ay: oy };
  };
  SK.dressBelow = function (m, def, sq, off, piece, add) {
    Object.keys(SK.NICHE).forEach(function (k) { var n = SK.NICHE[k], q = k.split(',').map(Number); if (q[0] > 18) return; var e = sq(q[0] + 1, q[1]); if (!e || !e.open) return; add({ kind: 'sk', sq: e, depth: e.x + e.y - 0.4, gz: e.gz }, function () { return SK.pic.niches(n.kind); }); }); // (the west tiers' faces: toward the eye; the east tiers' face away from it, and read by E)
    off(sq(18, 10), 'the bier'); off(sq(19, 10), 'the bier'); piece(18, 10, SK.pic.bier, { fx: 19, fy: SK.Y(10) + 0.5, d: 1.5 });
    [[20, 11], [34, 8]].forEach(function (q) { off(sq(q[0], q[1]), 'the lamp'); piece(q[0], q[1], SK.pic.tombLamp); });
    off(sq(36, 4), 'the grave-anvil'); piece(36, 4, SK.pic.anvil); off(sq(36, 6), 'Rekknar\'s ledger-stone'); piece(36, 6, SK.pic.stele);
    piece(SK.BCUT[0], SK.BCUT[1], SK.pic.cut, { d: -0.4 });
    var kn = sq(35, 6); if (kn) add({ kind: 'decal', sq: kn, depth: kn.x + kn.y, gz: kn.gz, layer: -1 }, SK.pic.kneel);
    SK.ACCESS.forEach(function (r) { piece(5, r, function () { return SK.pic.face('sealed', 'w'); }, { d: -0.4 }); });
    for (var nx2 = 5; nx2 <= 32; nx2++) { var nq = sq(nx2, 20); if (nq) add({ kind: 'sk', sq: nq, depth: nq.x + nq.y - 0.4, gz: nq.gz }, function () { return SK.pic.face('names', 'n'); }); } // (the names along the north wall, toward the eye)
    [3, 6, 9, 12, 15].forEach(function (r) { var s = sq(1, r); if (s) add({ kind: 'sk', sq: s, depth: s.x + s.y - 0.4, gz: s.gz }, SK.pic.closedDoor); }); // (five of the ten on the wall the eye sees; the other five face away)
    SK.BDOORS.filter(function (d) { return /^bUp/.test(d.id); }).forEach(function (d) { d.at.forEach(function (q) { piece(q[0], q[1], function () { return SK.pic.stepsUp('n'); }, { d: 0.1 }); }); }); // (the ways back up marked where the stair down sets the party: 11-12; rising north, the way the temple's stair came down, since 11-18)
    SK.BSTAIRUP.forEach(function (q) { var s = sq(q[0], q[1]); if (s && !s.open) { s.rock = 'far'; s.skWhole = true; } }); // (the rock at each flight's head stands whole, its arch seen: with floor behind it the grid would cut it to a stub -- R.occlude still opens it while it hides the party)
  };
  SK.where3 = function (t) {
    var r = SK.H - 1 - t.y;
    if (r >= 19) return 'the north hallway';
    return t.x >= 33 ? 'the Triad\'s chapel' : t.x >= 30 ? 'the east hallway' : t.x <= 7 ? 'the west hallway' : t.x >= 15 && t.x <= 22 && r >= 6 && r <= 14 ? 'the king\'s chamber, at the bier' : 'the tiers';
  };
  // the dead lifts, on the cart level beside the smelters (RULED 11-11, lean 3: "an old shaft, a sign, nothing more"; his hedge on what they carried kept a hedge)
  SK.LIFT = [[28, 23], [29, 23], [28, 24], [29, 24]];
  SK.CLINES.lift = 'An old lift shaft beside the smelters: a platform down at the bottom of it, the chains rusted fast to the frame. It has not moved in a long time.';
  SK.LABEL[SK.CLINES.lift] = 'the old lift';
  SK.pic.lift = function () { // (an old shaft: a dark well two squares across, a frame of timbers over it, the chains hanging)
    var cv = document.createElement('canvas'); cv.width = 160; cv.height = 190; var cx = cv.getContext('2d'), ox = 80, oy = 120, wd = D.iso.ramp('leather'), dk = D.iso.ramp('outline')[0], st = D.iso.ramp('stone');
    poly(cx, [P(ox, oy, -0.9, -0.9), P(ox, oy, 0.9, -0.9), P(ox, oy, 0.9, 0.9), P(ox, oy, -0.9, 0.9)], rgb(dk));
    [[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]].forEach(function (c) { box(cx, ox, oy, c[0] - 0.06, c[1] - 0.06, c[0] + 0.06, c[1] + 0.06, 0, 70, wd, [0.6, 0.4, 0.3]); });
    box(cx, ox, oy, -0.96, -0.06, 0.96, 0.06, 70, 76, wd, [0.7, 0.5, 0.35]);
    cx.strokeStyle = rgb(st[3]); [[-0.2, 0], [0.2, 0]].forEach(function (c) { var a = P(ox, oy, c[0], c[1], 70), b = P(ox, oy, c[0], c[1], 6); cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke(); });
    return { canvas: cv, ax: ox, ay: oy };
  };

  SK.BBEATS = [
    { id: 'templestair', key: 'solskaft', label: 'THE TEMPLE STAIR: down from Rekknar\'s temple', note: 'In Rekknar\'s temple, a closed hall of pillars off the hallway\'s first corner (PASS TWO): the door in its back corner beside the ledger-stone opens on the stair down (the Dormant\'s the same). Through it: down past the cart level through the rock -- nothing of it seen from the cart road -- to the west hallway of the funerary.', at: [9, 16], hour: 10 },
    { id: 'chamber', key: 'solskaft_below', label: 'THE FUNERARY: the chamber and the empty bier', note: 'At the bottom, beside the bier under the oathstone: Pyro\'s chamber, doorless, nobody on the bier, one lamp kept (E on each). The tiers rise away to the west and the east, a step a tier, the niches in their walls; a stair down the middle row from each hallway.', at: [17, 10], hour: 10 },
    { id: 'easthall', key: 'solskaft_below', label: 'THE EAST HALLWAY: the shrines, the Warrens\' stair', note: 'In the east hallway by the Triad\'s chapel: the grave-anvil, Rekknar\'s ledger-stone, the Dormant\'s empty cut, the lamp, the kneeling-stone (E on each). South down the hallway, at its end, the flooded stair from the Warrens through its cut seal: it says where it goes and steps you back. Geirmund\'s wedge is the nearest, its top niches pried.', at: [31, 6], hour: 10 },
    { id: 'westhall', key: 'solskaft_below', label: 'THE WEST HALLWAY: the sealed doors, the closed street through the bars', note: 'In the west hallway: four warranted doors, sealed, on its west wall, and between them a grille -- through it the closed street in the dark, ten doors, every one barred (E on the grille: the lintels). The Scalebeam door barred with the rest: Ásdís lives over the stores now.', at: [6, 8], hour: 10 },
    { id: 'tiers', key: 'solskaft_below', label: 'THE TIERS: the seven families and the eighth place', note: 'On the west side\'s top tier: walk the tiers down by the stair and E on the niches -- a name, a season-mark, the lamp they fell at, each as the first game reads it; Asmund\'s gear at the base of his wedge, the eighth place waiting north of the stair. Audun\'s shield is on the east side, at the base of the wedge by Geirmund\'s.', at: [9, 9], hour: 10 },
    { id: 'lift', key: 'solskaft_cart', label: 'THE DEAD LIFT beside the smelters', note: 'On the cart level in the smelters: an old shaft in the corner, its frame and chains, the platform down at the bottom (E on it). Nothing else: no quest.', at: [27, 22], hour: 10 }
  ];
  // ================================================================ ÁSDÍS SCALEBEAM'S PLACE OVER THE WEST STORE: the one partial upper area (11-11 night, the same seat). RULED 11-11, Griz: "the
  // highway two stories below the orchard ground ceiling is correct - it might have to be made in partials, second story areas don't equate to an entire floor"; "didn't look like there
  // was an up to get to"; narrowed the same night, "we'll only need the upstairs place the scalebeam elder caring for ingrith offers the party i think". So of the lodging over the
  // stores only her place is walked: a small own floor -- her hearth, her table, her cot by the hearth, the window that is the one lit on main street -- reached by an outside stone
  // stair drawn up the west store's face (E on the door at its top), as the Halfway Inn's upstairs is its own small floor off its stair (js/inn.js In.UP). The rest of the lodging
  // stays shut fronts and dark windows from the street. Her words are the first game's (first/js/deep.js S.asdis): her greeting the first time and a line after, then her offer --
  // EAT AND SLEEP rests the party at her cot (the first game's asdisRest, a rest point; here the floor's long rest, js/mines.js M.sleep), NOT NOW.
  SK.ASDIS = 'solskaft_asdis';
  SK.LODGE = {
    solskaft_asdis: { side: 'w', name: 'Ásdís Scalebeam\'s place over the west store', rows: [
      '########',
      '#.H.T.k#',
      '#......#',
      '#S.....#',
      '########'], stair: [1, 3], at: [2, 3], face: [1, 0], hearth: [2, 1], window: [7, 2], cot: [6, 1],
      folk: [{ id: 'asdis', at: [3, 2], dir: 'down', kind: 'commonerwoman', sheet: 'asdis_p1' }] } // (11-19, cutter-asdis: on her own town figure, asdis_p1, the art desk's ART-WANTED-83 in all eight facings -- tools/asdis-town-sheet.py; the kind kept for what reads it)
  };
  SK.isLodge = function (key) { return !!SK.LODGE[key]; };
  SK.LABEL[SK.S8.needles] = 'the touch-needles'; SK.LABEL[SK.S8.weights] = 'the locked case'; SK.LABEL[SK.LINES.furnace] = 'the furnace'; SK.LABEL[SK.LINES.balance] = 'the balance';
  SK.LABEL[SK.LINES.assayLedger] = 'the standard ledger'; SK.LABEL[SK.LINES.hallBench] = 'the bench'; SK.LABEL[SK.LINES.petitionBench] = 'the petitioners\' bench'; SK.LABEL[SK.LINES.buttons] = 'the buttons and ingots'; SK.LABEL[SK.LINES.mark] = 'the assayers\' mark'; SK.LABEL[SK.LINES.shelf] = 'the crucible shelf'; SK.LABEL[SK.LINES.rack] = 'the spear rack'; SK.LABEL[SK.LINES.bench] = 'the bench';
  SK.LLEGEND = { '#': 'dwarfWall', '.': 'dwarfFloor', k: 'skBed', H: 'firepit', T: 'skCounter', S: 'skStair' };
  Object.assign(M.LAY, { skBed: ['k'] });
  SK.LLINES = {
    arrive: ['Up the stair inside the lodging door, over the west store: one room, a hearth lit, soup on it, and the window onto main street.'],
    hello: 'Her room: the hearth, the table, the cot by the hearth; the outside stair down to main street by the door.',
    cot: 'Her cot by the hearth, a blanket folded at its foot.',
    window: 'The window over main street, the light in it hers: the one lit window on the street.',
    hearth: 'Her hearth: a pot on the hook, the fire kept low.',
    stair: 'The stair, down to the lodging door on main street.',
    morning: 'Morning: the lamp still lit in her window, and the street waking under it.'
  };
  SK.LABEL[SK.LLINES.cot] = 'the cot'; SK.LABEL[SK.LLINES.window] = 'the window'; SK.LABEL[SK.LLINES.hearth] = 'the hearth';
  // her word, the first game's way (first/js/deep.js S.asdis): the greeting the first time, then one of her three lines in turn; then her offer, and the rest if it is taken (S.asdisRest)
  SK.asdisTalk = function* (B, u) {
    var R = D.roam, t = B.roam.token, f = B.roam.flags, i = f.asdisIdx || 0, said = i ? [SK.L(['deep.asdis1', 'deep.asdis2', 'deep.asdis3'][(i - 1) % 3])] : [].concat(SK.L('deep.asdis0'));
    f.asdisIdx = i + 1; if (u && !u.holdFacing) u.facing = D.spr.facingFor(t.x - u.x, t.y - u.y);
    D.sfx('popup');
    // (ONE LONG REST IN 24 HOURS, 11-18 -- his "only one long rest per 24 hour implementation not included in this sleep place": the house's own limiter, js/house.js H.longOpen, as
    // the bunks and the crews' fire ask it (js/mines.js M.longWhy, the bunk's eight hours): inside the 24 hours her cot is not offered, and the line says the hour a long rest opens at.
    // HER ASK ON HER OWN SCREEN (11-19, Griz, on the grey-button seat's question whether she should ask as the bunks and the inns do: "sort of - the standard button interface
    // is good, but if the offer came on the portrait screen like her dialog it'd be better than the standard counter, but her options are only meal + longrest, short rest meal,
    // and regular short rest. We won't stop them from waiting in her hours for hours via the menu, but I don't want to have it as a regular option since its her home"): the
    // ask on her portrait screen, her room dimmed behind it as her meals have it (js/asdis.js A.supper), the counter's buttons -- EAT AND SLEEP / HAVE A HOT MEAL / SHORT REST:
    // AN HOUR / NOT NOW, always the four; one she cannot give stands greyed (the counter's `off`) and her words say why; no WAIT TILL A LONG REST (the M menu's WAIT still waits)
    var why = M.longWhy ? M.longWhy(M.BUNK.restHours) : ''; SK.asdisWhy = why;
    var AS = D.asdis, hotWhy = AS && AS.hotWhy ? AS.hotWhy(f) : ''; SK.asdisHotWhy = hotWhy; // (the hot meal's six hours, 11-19, his "give the hot meal a 6 hour cool down once taken": inside them it stands greyed and her line says the hour it is again)
    var lines = said.concat([SK.L('deep.asdisAsk')], why ? [why] : [], hotWhy ? [hotWhy] : []), shortL = (D.hours && D.hours.REST && D.hours.REST.short) || 'SHORT REST: AN HOUR';
    var OPTS = [{ label: 'EAT AND SLEEP', value: 0, off: !!why }, { label: 'HAVE A HOT MEAL', value: 2, off: !!hotWhy }, { label: shortL, value: 3 }, { label: 'NOT NOW', value: 1 }]; SK.asdisOpts = OPTS; // (HAVE A HOT MEAL, 11-19, his "also 'have a hot meal' (short rest), which also triggers the conversations (available whether long rest is available or not)": js/asdis.js)
    var C = D.counter, a = 1;
    if (C && AS && AS.speaker) {
      var sc = new C.Counter(B, { id: 'asdisask', name: AS.NAME, place: 'Sólskaft', what: 'by her hearth', room: true, open: true, bg: AS.roomShot ? AS.roomShot(B) : null, script: function (s) { return (function* () { var lead = (B.roam.members || []).filter(function (m) { return m.src && !m.src.guest; })[0], lk = lead && (lead.src.key || lead.src.id); if (lead) { s.hero = { id: lk, key: lk, name: lead.name }; s.heroSide = 'left'; } /* (the lead answers her, as at her meals: her words in her box, the answers in theirs) */ var k = yield s.askBy(AS.speaker(u), lines, OPTS.map(function (o) { return o.off ? { label: o.label, off: true } : o.label; })); a = OPTS[k] && !OPTS[k].off ? OPTS[k].value : 1; })(); } });
      D.push(sc); while (!sc.done) yield 1;
    } else a = yield { prompt: { who: t, title: (u && u.name ? u.name : 'ASDIS SCALEBEAM').toUpperCase(), lines: R.wrap(lines), opts: OPTS.map(function (o) { return { label: o.label, value: o.value, off: o.off }; }) } }; // (no counter: the roam's popup, greyed the same -- js/ui.js optOff)
    SK.lastSaid = said.join(' ');
    if (a === 2 && !hotWhy) { if (AS && AS.hotTaken) AS.hotTaken(f); else f.asdisHot = (f.asdisHot || 0) + 1; if (AS && AS.supper) yield* AS.supper(B, u); B.card(R.wrap([(AS && AS.HOT) || 'A hot meal, and an hour by her hearth.'].concat(AS && AS.fed ? AS.fed(B) : [], M.shortRestHere(B))), 300); return; } // (the hour's short rest, the house's as the bunks give it: js/mines.js M.shortRestHere)
    if (a === 3) { B.card(R.wrap([(AS && (hotWhy ? AS.HOUR : AS.SIT)) || 'An hour by her fire.'].concat(M.shortRestHere(B))), 300); return; } // (the hour's short rest without the meal or a conversation: the house's, as the bunks give it -- inside the six hours, or any time)
    if (a !== 0 || why) return;
    f.asdisRested = (f.asdisRested || 0) + 1;
    if (D.asdis && D.asdis.supper) yield* D.asdis.supper(B, u); // (HER THREE MEALS, 11-18, his "Silent rolls on Asdis supper": one a night between the yes and the sleep, in order -- js/asdis.js)
    B.card(R.wrap([SK.L('deep.asdisRest')].concat(AS && AS.fed ? AS.fed(B) : [])), 240); yield 30; // (her food as Marta's: a level of exhaustion off each one worn, 11-19 -- js/asdis.js A.fed)
    yield* M.sleep(B, { morning: SK.LLINES.morning });
  };
  SK.LDOORS = [
    { id: 'lUpW', at: [[1, 3]], step: true, raw: true, title: 'THE STAIR DOWN', say: [SK.LLINES.stair], to: 'main street.', go: ['solskaft', 15, 3, [1, 0]] }
  ];
  SK.lmap = function (key) {
    var Lg = SK.LODGE[key], trig = [], rows = Lg.rows;
    trig.push({ id: 'lcot', rect: [Lg.cot[0], Lg.cot[1], 1, 1], on: 'use', script: 'sk:sign', text: SK.LLINES.cot, label: 'the cot' },
      { id: 'lhearth', rect: [Lg.hearth[0], Lg.hearth[1], 1, 1], on: 'use', script: 'sk:sign', text: SK.LLINES.hearth, label: 'the hearth' },
      { id: 'lwindow', rect: [Lg.window[0], Lg.window[1], 1, 1], on: 'use', script: 'sk:sign', text: SK.LLINES.window, label: 'the window' });
    SK.LDOORS.forEach(function (d) { d.at.forEach(function (q, i) { trig.push({ id: 'door_' + d.id + i, rect: [q[0], q[1], 1, 1], on: 'step', script: 'sk:door', door: d.id, label: 'the outside stair' }); }); });
    trig.forEach(function (t) { if (t.label && D.roam && D.roam.USE_NAME) D.roam.USE_NAME[t.id] = t.label; });
    var lights = [{ id: 'lkHearth', kind: 'map', x: Lg.hearth[0], y: Lg.hearth[1], bright: 10, dim: 15, color: 'fire', flame: true, seep: true }];
    return { id: key, name: 'Sólskaft', rows: rows.slice(), legend: SK.LLEGEND, music: 'inn', exits: {}, dark: true, lights: lights,
      npcs: (Lg.folk || []).map(function (p) { return { id: p.id, x: p.at[0], y: p.at[1], look: p.id, dir: p.dir }; }), triggers: trig, chests: [] };
  };
  Object.keys(SK.LODGE).forEach(function (key) {
    var Lg = SK.LODGE[key];
    // (SAVE ON, 12-03, the Sólskaft seat solskaft-1203, his "lean" on its survey's 5: her room a rest point that saves, as the Halfway Inn's upstairs does (js/inn.js In.UP) --
    // the morning after her cot asks for it, and a load stands the party where it saved: its own world door, below, as the street's and the cart level's. It had been `save: false`)
    M.FLOORS[key] = { src: key, own: true, map: function () { return SK.lmap(key); }, door: key, place: 'Sólskaft', sub: Lg.name, save: true, clock: true, iso: true,
      rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: M.seepPhase, phaseLine: function () { return ''; }, gates: { stair: [Lg.at[0], Lg.at[1], Lg.face] } };
  });
  SK.CFOLK_ALL = function () { var o = SK.FOLK.concat(SK.CFOLK || []); Object.keys(SK.LODGE).forEach(function (k) { o = o.concat(SK.LODGE[k].folk || []); }); return o; };
  // the outside stair on the street, drawn so it reads as a way up: a flight of steps with a rail climbing the store's face to the lodging's door
  SK.pic.outsideStair = function (side) {
    var cv = document.createElement('canvas'); cv.width = 96; cv.height = 200; var cx = cv.getContext('2d'), ox = 48, oy = 170, st = D.iso.ramp('stone'), wd = D.iso.ramp('leather');
    for (var k = 0; k < 8; k++) {
      var t0 = 0.08 + k * 0.1, z = 10 + k * 12, a = side === 'n' ? -0.5 : -0.5, A = function (t, zz, o) { return side === 'n' ? P(ox, oy, t - 0.5, -0.5 + o, zz) : P(ox, oy, -0.5 + o, t - 0.5, zz); };
      poly(cx, [A(t0, z, 0), A(t0 + 0.12, z, 0), A(t0 + 0.12, z, 0.32), A(t0, z, 0.32)], rgb(st[st.length - 2]));
      poly(cx, [A(t0, z, 0.32), A(t0 + 0.12, z, 0.32), A(t0 + 0.12, z - 12, 0.32), A(t0, z - 12, 0.32)], rgb(st[2]));
    }
    var r0 = side === 'n' ? P(ox, oy, -0.42, -0.18, 26) : P(ox, oy, -0.18, -0.42, 26), r1 = side === 'n' ? P(ox, oy, 0.42, -0.18, 112) : P(ox, oy, -0.18, 0.42, 112);
    cx.strokeStyle = rgb(wd[1]); cx.lineWidth = 2; cx.beginPath(); cx.moveTo(r0[0], r0[1]); cx.lineTo(r1[0], r1[1]); cx.stroke();
    return { canvas: cv, ax: ox, ay: oy };
  };

  // ================================================================ THE GARRISON'S FLOOR BEHIND THE FALLS (12-03, the Sólskaft seat solskaft-1203, his "10 - it doesn't have to be pretty,
  // but if we can get all of solskaft walkable its a win"): up the garrison's stair from the guardroom off the hallway. GREY-BOXED: the grid's own squares, no art desk tiles. The
  // realm's words (TarlynsPit/wiki/solskaft.md, CANON 11-11): "somewhere in there with a way to come out behind the waterfall"; "the armory and such would be behind the waterfall
  // with the garrison's sleeping quarters and such"; the kitchens with them (a plain meat smokehouse and the brewhouse, CANON 09-27); four dark barracks tiers out of six; a dozen
  // in the halls. Its own floor, raw squares (y down the rows, north up the screen's right as every floor's): the hall north from the stair's head to the fall's pool at its far
  // end; west off it the armory and a barracks of three tiers, stripped; east the smokehouse with the brewhouse vat and a barracks of three, two of them made up; past the pool the
  // garrison's way out behind the water, barred from this side. Nobody stands here yet (the muster is the road's, Tuesday's). Its words the seat's: invented.json solskaft-garrison-1203
  SK.GARRISON = 'solskaft_garrison';
  SK.GROWS = [ // (the garrison's half of the floor behind the falls, x 0-23: its squares as 12-03 laid them, so a save there stands where it stood; 12-08 the mouth by the fall at 16,1 opened
    // into the way behind the falls, a passage east through the rock at row 1 to the falls-works -- one floor since 12-08, SK.FROWS east of it)
    '########################',
    '########FFFFFFFF========',
    '########~~~~~~~~=#######',
    '#SSSSS=#========#kw=v=k#',
    '#S=====#========#=====k#',
    '#S=====D========D======#',
    '#S=====#========#=====w#',
    '#S=====#========#======#',
    '########========########',
    '#b=====#========#=====b#',
    '#======#========#======#',
    '#b=====D========D=====b#',
    '#======#========#======#',
    '#b=====#========#=====b#',
    '########========########',
    '###########UU###########',
    '########################'];
  SK.GLEGEND = { '#': 'dwarfWall', '=': 'dwarfFloor', D: 'doorway', S: 'skRackS', k: 'crate', w: 'firepit', v: 'skFurnace', b: 'skBed', '~': 'pool', F: 'water', U: 'skStair', X: 'skMouth',
    // (the falls-works' pieces, 12-08: grey-boxed stand-ins till art-wanted 117 comes back)
    L: 'skStair', G: 'skSluice', q: 'skLaunder', J: 'skSpout', W: 'skWheel', V: 'skWheel', C: 'skWeight', Q: 'skWinder', o: 'bridgeV', R: 'water', N: 'skSluice', P: 'skSpout' };
  // STACKED ON THE STREET'S GRID, TURNED (12-09, the tandem seat solskaft-end-1209 -- his walk's "far right 44 something up top is 24, 3 below?" and "are the floor openings lining
  // up appropriately?", then "2 is the big waterfall room is 'centered' and the room on the right lowers down to behind the forge. I was wondering if our verticals actually line
  // up between floors", "2 - yes", "Turn it", and "yes turn it - the workings should be deeper under the mountain and the lifts running behind the throne room"): the floor behind
  // the falls is laid on the street's own squares, its x the street's x and its y the street's r counted down from r40 (r = 40 - y). The garrison's half is turned end for end
  // (its squares as 12-03 laid them, SK.GROWS, through SK.GJ): the show fall is the hall's SOUTH end now, at r15 on the centre line -- the Skylights' curtain, where the garrison
  // comes out onto the glass (data/fights.js edifice: "Out of the falls' curtain at the back of the roof", the Edifice's 29-30,1 = the street's 18-19, r15) -- and the hall runs
  // north from it over the hallway to r28. The works are deeper under the mountain, north of the throne room (r30-40, SK.WROWS), their two lifts in the rock behind it at r31-32:
  // the mine lift over the cart level's landing, the orchard lift under the orchard's gallery. The garrison's stair stands over the guardroom's (28, r20-21), in the smokehouse; the
  // hall's north end opens into the works (19, r29-30); the way behind the falls ends at a ladder up to the catwalk behind the falls at the glass (SK.CATWALK) -- his "ladder to a
  // catwalk behind the falls at the glass level"
  SK.GOX = 7; SK.GOY = 26; SK.RY = 40;
  SK.GJ = function (x, y) { return [x + SK.GOX, SK.GOY - y]; };           // (a square of the garrison as 12-03 laid it -> the joined floor)
  SK.rOf = function (y) { return SK.RY - y; };                             // (a square's y on the floors above -> the street's r)
  SK.GAT = { stair: [27, 20], face: [-1, 0] }; // (where the stair up sets the party: beside its head in the smokehouse, facing west into the room)
  SK.GROOMS = { armory: [1, 3, 6, 7, 'the armory'], barracksW: [1, 9, 6, 13, 'the west barracks'], kitchen: [17, 3, 22, 7, 'the smokehouse'], barracksE: [17, 9, 22, 13, 'the east barracks'], hall: [8, 2, 16, 14, 'the garrison\'s hall'] }; // (x0 y0 x1 y1, raw)
  SK.GLINES = {
    arrive: ['Behind the falls: the garrison\'s hall with the show fall loud across its south end, and through its north end, deeper under the mountain, the falls-works -- two wheels turning in a room two storeys tall.'], // (re-cut 12-09: the floor turned and the works north of it -- the stacking)
    hello: 'Behind the falls, one floor: the garrison\'s hall, its armory, barracks and smokehouse, the stair down to the guardroom; the way behind the water either side of the hall, a ladder up to the catwalk at each end; through the hall\'s north end the falls-works -- the launder\'s drop, the two wheels, their lifts behind the throne room, the races and Ragna\'s wheel.', // (12-11: the way both sides, his "they'd do it symmetrical")
    armory: 'The armory: spears and axes racked on the walls, mail on its stands, all of it oiled and counted.', // (12-11: the racks on its walls, the mail's stands from art-wanted 139)
    mail: 'Mail on its stand, a plain iron helm on top, oiled against the damp of the falls.', // (12-11, art-wanted 139)
    bunkDark: 'A bunk tier, three high, stripped to the boards. Nobody has slept in it this season.',
    bunkMade: 'A bunk tier, three high, the blankets folded square: the watch off duty sleeps here.',
    smoke: 'The smokehouse: meat hung over a low fire, the smoke drawn off up a cut in the rock.',
    brew: 'The brewhouse vat, its lid weighted with a stone.',
    fall: 'The show fall: what the weir up on the orchard level lets go over its top notch, coming down past the end of the hall, loud enough to talk under. The working water goes round by the launder.',
    stores: 'Sacks and casks: the garrison\'s own stores.',
    behind: 'The way behind the falls: a wet passage cut along the back of the show fall either side of the garrison\'s hall, a ladder up to the catwalk at each end, so the troops off both barracks come out on the glass together.', // (12-11, his "they'd do it symmetrical")
    works: 'Through the hall\'s far end: the falls-works, deeper under the mountain, the lifts in the rock behind the throne room.'
  };
  SK.GBUNKS = { '1,9': 0, '1,11': 0, '1,13': 0, '22,9': 0, '22,11': 1, '22,13': 1 }; // (six tiers, four dark: "four dark barracks tiers out of six" -- 1 made up)
  SK.GDOORS = [
    { id: 'gDown', at: [[28, 19], [28, 20]], step: true, raw: true, title: 'THE GARRISON\'S STAIR', say: ['Down the stair to the guardroom off the hallway.'], to: 'the street level.', go: ['solskaft', 27, 20, [-1, 0]] }, // (12-09: in the smokehouse, over the guardroom's stair)
    { id: 'gUp', at: [[30, 24]], step: true, raw: true, title: 'THE LADDER', say: ['A ladder up a shaft in the rock, past the orchard\'s level to the catwalk behind the falls.'], to: 'the catwalk behind the falls, at the glass.', go: ['solskaft_catwalk', 29 - 7, 1, [-1, 0], 'raw'] }, // (12-09: his "ladder to a catwalk behind the falls at the glass level"; the catwalk's x the street's less 7 since 12-11, SK.CX)
    { id: 'gUpW', at: [[7, 24]], step: true, raw: true, title: 'THE LADDER', say: ['A ladder up a shaft in the rock, past the orchard\'s level to the catwalk behind the falls.'], to: 'the catwalk behind the falls, at the glass.', go: ['solskaft_catwalk', 1, 1, [1, 0], 'raw'] } // (12-11: the west ladder, his "they'd do it symmetrical")
    // (gOut and fGarrison, the two ends of "the way behind the falls", were doors between two floors till 12-08; the floors are one now and the way is a passage, SK.BEHIND)
  ];
  // ================================================================ THE FALLS-WORKS, THE SAME FLOOR (RE-CUT 12-08, the Sólskaft seat solskaft-1208, on the lanes desk's scheme for the water that he
  // answered "I like it better than what we have for Solskaft at present", then "go ahead and start it now"; his question to it: "Seems the waterfall comes down before the throne room
  // unless we redirect it on the above floor - I know that I want them to use the water to power the lifts ... I did get two separate seeming floors for the behind the falls area and
  // I'm not sure why"). The garrison and the falls-works are one storey: one floor since 12-08, the garrison west (x 0-23, its squares as before) and the works east of it (x 24-45,
  // SK.FX), joined by the way behind the falls. THE WATER, top to bottom: at the intake pool on the orchard level a weir splits the stream by notches at three heights -- the lowest
  // the covenant's, so the fountains have water first; the next the works'; the rest goes over the top as the show fall the garrison's hall ends at. The works' water runs in a
  // covered stone launder across the orchard and drops through the floor at the works' north end into a head trough; a sluice gate at each end of the trough feeds a wheel from
  // above (overshot) in the one-storey drop from the orchard level to this floor -- the works a tall room, both levels. OPENING A WHEEL'S SLUICE ENGAGES IT: the wheel turns a winding
  // drum, the drum winds the lift's rope over it, a counterweight hung on the far side. The wheels' tail water and what spills when both sluices are shut fall to the TAIL RACE down
  // the middle, which goes on down to the cart level, to the ore washing and out by its own drain. RE-CUT 12-08 later on his ruling, "Go with your cistern changes to Solskaft" (the
  // lanes desk's answer to his "What do you think, I don't know plumbing"): THE COVENANT'S WATER NEVER MEETS THE WORKS' -- it is the town's drinking water, and water that has been
  // over the lift wheels carries grease and grit, and the lowest notch only guarantees the fountains if its water stays apart. Its conduit comes down from the weir into the old
  // stamp-mill race beside the tail race (R), idle since the mill stopped, which carries only the covenant's water past Ragna's wheel -- still the meter, its cam lifting the covenant's
  // gate (N) -- and on to the cistern over the stable (solskaft_cistern). Words the seat's: invented.json solskaft-waterworks-1208.
  // THE WORKS DEEPER UNDER THE MOUNTAIN (12-09, the stacking -- his "the workings should be deeper under the mountain and the lifts running behind the throne room"): north of the
  // throne room, the street's x 8-27 and r30-40 (local x + SK.FX, local y = the joined y). The same works, re-laid north to south: the launder's drop at the north end (under the
  // orchard's gallery, r39) into the head trough, a sluice each end feeding a wheel from above, the tail pits under the wheels, the footbridge across both races, the winding drums
  // and the counterweights, and the two lifts on the south side in the rock behind the throne room (r31-32): the orchard lift west (x 11-12), the mine lift east (x 23-24, over the
  // cart level's landing). The tail race and the covenant's old stamp-mill race run south, Ragna's wheel in the old race, the covenant's gate below it, each to its own culvert in
  // the south wall. The door from the garrison's hall at 19, r29-30.
  SK.FX = 8; // (the works' local x 0 on the joined floor)
  SK.WROWS = [ // (local x 0-19, y 0-10 = r40-30: J the launder's drop, q the head trough, G a sluice gate, W a wheel, F water (the tail race; the tail pits under the wheels), o the footbridge, Q a winding drum, C a counterweight, L a lift's platform, P the covenant's conduit coming in, R the old stamp-mill race, V Ragna's wheel, N the covenant's gate)
    // (RE-LAID 12-11 for art-wanted 139, the Sólskaft map seat solskaft-map-1211 -- his "1 yes" to the head trough raised: the trough, its catch and both sluices hang at
    // 140 px over row 1 now, so the covenant's conduit comes out of the north wall under them (P, local 12 row 1) and the old race runs from it down past Ragna's wheel,
    // 2 x 3 since 139 (V, local 12-13, rows 6-8), to the covenant's gate (N, row 9) and its culvert)
    '####################',
    '#==GGqqqqJJqPqqGG==#',
    // (the two lift wheels 3 x 3 since the redraw of 12-21, the seat works-1222: local 3-5 and 14-16; the tail pits run out from under each, one square of them open to see at row 5)
    '#==WWW===FF=R=WWW==#',
    '#==WWW===FF=R=WWW==#',
    '#==WWW===FF=R=WWW==#',
    '#===F====oo=o==F===#',
    '#=Q======FF=VV===Q=#',
    '#CC======FF=VV===CC#',
    '#==LL====FF=VV=LL==#',
    '#==LL====FF=N==LL==#',
    '#########FF#R#######'];
  SK.JW = 38; SK.JH = 27; // (the joined floor: the street's 38 squares wide, r40 down to r14)
  SK.GMAIL = [[10, 20, 'mail_stand'], [12, 20, 'mail_stand_shield'], [10, 22, 'mail_stand']]; // (the armory's mail on its stands, joined squares -- art-wanted 139, 12-11: js/skart.js lays them)
  SK.JROWS = (function () {
    var g = [], x, y;
    for (y = 0; y < SK.JH; y++) { g.push([]); for (x = 0; x < SK.JW; x++) g[y].push('#'); }
    SK.WROWS.forEach(function (row, ly) { for (var lx = 0; lx < row.length; lx++) { var c = row.charAt(lx); if (c !== '#') g[ly][lx + SK.FX] = c; } });
    SK.GROWS.forEach(function (row, oy) { if (oy >= 15) return; for (var ox = 0; ox < row.length; ox++) { var c = row.charAt(ox), q = SK.GJ(ox, oy); if (c !== '#') g[q[1]][q[0]] = c; } }); // (the old stair's row and the wall below it left: the stair moved)
    g[11][19] = 'D'; g[10][19] = 'D';                    // the hall's north end into the works (19, r29-30)
    var s1 = SK.GJ(21, 6), s2 = SK.GJ(21, 7); g[s1[1]][s1[0]] = 'U'; g[s2[1]][s2[0]] = 'U'; // the garrison's stair, in the smokehouse over the guardroom's (28, r20-21)
    g[24][30] = 'U';                                     // the ladder up to the catwalk, north of the way behind the falls' end (30, r16)
    // THE GARRISON DRESSED, AND THE WAY BEHIND THE FALLS BOTH WAYS (12-11, the Sólskaft map seat solskaft-map-1211, his card notes: "do we need prop requests - there's a bunch of
    // square bales and a bookcase where it says armory", then "lean + 4"; "Does the way behind the water lead on to the ladder? ... yes, I think they'd do it symmetrical though",
    // then "6 yes"): the armory's racks hang on its north and west walls now (js/skart.js WA.GHANG), its floor clear; each bunk a cot or a made bed two squares long out from
    // its wall (the second square stands with it); the way behind the falls runs west as well as east, a ladder up to the catwalk at each end (7 and 30, r16)
    for (y = 0; y < SK.JH; y++) for (x = 0; x < SK.JW; x++) if (g[y][x] === 'S') g[y][x] = '=';
    [13, 15, 17].forEach(function (yy) { g[yy][9] = 'b'; g[yy][28] = 'b'; });
    for (x = 7; x <= 14; x++) g[25][x] = '=';             // the way behind the falls, west (r15)
    g[24][14] = '='; g[24][7] = 'U';                      // its end by the hall; the west ladder (7, r16)
    SK.GMAIL.forEach(function (q) { g[q[1]][q[0]] = 'k'; }); // the armory's mail stands (art-wanted 139, 12-11)
    g[23][26] = 'w'; g[21][29] = 'w';                     // the smokehouse fires' second squares: each two long (art-wanted 139, 12-11)
    return g.map(function (row) { return row.join(''); });
  })(); // (the floor behind the falls, 38 x 27, on the street's grid)
  SK.FROOMS = { wheelsW: [1, 1, 8, 5, 'the falls-works, by the west wheel'], wheelsE: [11, 1, 18, 5, 'the falls-works, by the east wheel'], bridge: [9, 5, 12, 5, 'the footbridge over the races'], covenant: [11, 1, 13, 10, 'the falls-works, by the covenant\'s channel'], /* (from the north wall since 12-11) */ liftW: [1, 6, 6, 9, 'the falls-works, by the orchard lift'], liftE: [13, 6, 18, 9, 'the falls-works, by the mine lift'], race: [1, 1, 18, 10, 'the falls-works, along the race'] }; // (works local x, y)
  SK.FLINES = {
    drop: 'The launder\'s drop: the works\' water, brought across the orchard overhead in its covered stone channel, comes down through the ceiling here into the head trough.',
    trough: 'The head trough, stone-lined, full to its lip, running out to a sluice gate at each end.',
    sluiceW: 'The west wheel\'s sluice gate. Open it and the trough pours onto the wheel from above and the wheel turns: that is how the orchard lift is engaged. Shut, the wheel stands and the brake holds the lift.',
    sluiceE: 'The east wheel\'s sluice gate. Open it and the wheel turns and winds the mine lift; it has two chutes, and the one opened decides whether the buckets go round to hoist or to lower.',
    wheelW: 'The west wheel, overshot, taller than two dwarves: the water falls into its buckets from the trough above and its weight turns it. Its axle drives the winding drum beside the orchard lift.',
    wheelE: 'The east wheel: a two-way hoist wheel, two rings of buckets facing opposite ways, so it turns whichever way the open chute fills it -- up for ore, down for the empties. A brake band on its axle holds the load.',
    drumW: 'The orchard lift\'s winding drum: the wheel\'s axle turns it, the lift\'s rope winds onto it, and the rope runs up over a sheave to the orchard level.',
    drumE: 'The mine lift\'s winding drum, the bigger of the two, its rope paid out a long way down the shaft.',
    weightW: 'The orchard lift\'s counterweight in its guides: stone in an iron cage, as heavy as the empty platform, so the wheel only lifts the load.',
    weightE: 'The mine lift\'s counterweight, iron pigs in a cage, riding its guides opposite the platform.',
    tail: 'The tail pit under the wheel: the spent water drops through a grating to the tail race below the floor.',
    fall: 'The spill under the drop: what the trough cannot hold, and all of it when both sluices are shut, falls straight to the tail race.',
    conduitIn: 'The covenant\'s conduit, out of the north wall under the head trough: down from the weir\'s lowest notch, its water falls here into the old stamp-mill race and never meets the works\' water.', // (12-11: out of the wall, his "where's the water north of ragna's wheel coming from?")
    channel: 'The old stamp-mill race, idle since the mill stopped: a narrow stone channel carrying the covenant\'s water alone, clear and cold, past Ragna\'s wheel to the cistern. Nothing off the lift wheels goes into it.',
    stamp: 'The stamp-mill wheel. The ore it broke is long gone; it turns because the covenant says the town\'s fountains must run, and the wheel is what meters them.', // (the first game's, verbatim: first/content/maps/solskaft.json)
    meter: 'The covenant\'s gate in the old race: Ragna\'s wheel turns a cam that lifts it a set height and no more, so the fountains\' water goes on to the cistern at the covenant\'s measure, and what is over spills sideways into the tail race and goes with it.',
    race: 'The tail race goes on under the floor through its culvert: the lift wheels\' water, greasy and gritty, down to the cart level for the ore washing, and out by its own drain.',
    covenantOut: 'The old race goes on under the floor through its own culvert: the covenant\'s water, and nothing else, to the cistern over the stable.',
    bridge: 'A footbridge across the tail race and the old race beside it, wet with the spray.'
  };
  SK.FDOORS = [ // (joined squares; the lifts in the rock behind the throne room, r31-32 -- 12-09)
    { id: 'fLiftW', at: [[11, 8], [12, 8], [11, 9], [12, 9]], step: true, raw: true, title: 'THE ORCHARD LIFT', say: ['The west wheel\'s lift, up the rock behind the throne room to the orchard\'s gallery.'], to: 'the orchard on the third floor.', go: ['solskaft_orchard', 7, 8, [0, 1], 'raw'] },
    { id: 'fLiftE', at: [[23, 8], [24, 8], [23, 9], [24, 9]], step: true, raw: true, title: 'THE MINE LIFT', say: ['The east wheel\'s lift, down the rock behind the throne room past the forge\'s level into the mines: it brings the raw ore up to be processed.'], to: 'the cart level, by the smelters.', go: ['solskaft_cart', 24, 30, [0, 1]] }
  ];
  SK.BEHIND = [[23, 25], [14, 25]]; // (the way behind the falls' ends by the hall, east and west since 12-11: a once-step word -- the other ends are the ladders, SK.GDOORS gUp, gUpW)
  SK.INTO = [[19, 10]];   // (the hall's north end into the works: a once-step word)
  SK.FSIGNS = function () { // [works local x, y, text, label]
    var L = SK.FLINES, s = [[9, 1, L.drop, 'the launder\'s drop'], [10, 1, L.drop, 'the launder\'s drop'], [5, 1, L.trough, 'the head trough'], [6, 1, L.trough, 'the head trough'], [7, 1, L.trough, 'the head trough'], [8, 1, L.trough, 'the head trough'],
      [11, 1, L.trough, 'the head trough'], [13, 1, L.trough, 'the head trough'], [14, 1, L.trough, 'the head trough'], [3, 1, L.sluiceW, 'the west sluice gate'], [4, 1, L.sluiceW, 'the west sluice gate'], // (12, 1 the covenant's conduit since 12-11)
      [15, 1, L.sluiceE, 'the east sluice gate'], [16, 1, L.sluiceE, 'the east sluice gate'], [2, 6, L.drumW, 'the winding drum'], [17, 6, L.drumE, 'the winding drum'],
      [1, 7, L.weightW, 'the counterweight'], [2, 7, L.weightW, 'the counterweight'], [17, 7, L.weightE, 'the counterweight'], [18, 7, L.weightE, 'the counterweight'],
      [4, 5, L.tail, 'the tail pit'], [15, 5, L.tail, 'the tail pit'], [9, 2, L.fall, 'the spill'], [10, 2, L.fall, 'the spill'],
      [12, 6, L.stamp, 'the stamp-mill wheel'], [12, 7, L.stamp, 'the stamp-mill wheel'], [12, 8, L.stamp, 'the stamp-mill wheel'], [13, 6, L.stamp, 'the stamp-mill wheel'], [13, 7, L.stamp, 'the stamp-mill wheel'], [13, 8, L.stamp, 'the stamp-mill wheel'], // (Ragna's wheel on 2 x 3 since 12-11, art-wanted 139)
      [12, 9, L.meter, 'the covenant\'s gate'], [9, 10, L.race, 'the culvert'], [10, 10, L.race, 'the culvert'], [9, 5, L.bridge, 'the footbridge'],
      [12, 1, L.conduitIn, 'the covenant\'s conduit'], [12, 10, L.covenantOut, 'the covenant\'s culvert'], [12, 2, L.channel, 'the covenant\'s channel'], [12, 3, L.channel, 'the covenant\'s channel'], [12, 4, L.channel, 'the covenant\'s channel']]; // (the conduit out of the north wall under the raised trough, the channel from it: 12-11)
    for (var y = 2; y <= 4; y++) { [3, 4, 5].forEach(function (x) { s.push([x, y, L.wheelW, 'the west wheel'], [x + 11, y, L.wheelE, 'the east wheel']); }); } // (3 x 3 since 12-21)
    return s;
  };
  SK.gmap = function () {
    var trig = [], sgn = function (x, y, text, label) { trig.push({ id: 'gsign' + x + '_' + y, rect: [x, y, 1, 1], on: 'use', script: 'sk:sign', text: text, label: label }); }, gs = function (ox, oy, text, label) { var q = SK.GJ(ox, oy); sgn(q[0], q[1], text, label); }; // (gs: the garrison's squares as 12-03 laid them, turned)
    for (var y = 3; y <= 7; y++) gs(1, y, SK.GLINES.armory, 'the armory\'s racks'); for (var x = 9; x <= 13; x++) sgn(x, 19, SK.GLINES.armory, 'the armory\'s racks'); // (the west wall's racks, and since 12-11 the north wall's -- js/skart.js WA.GHANG)
    SK.GMAIL.forEach(function (q) { sgn(q[0], q[1], SK.GLINES.mail, 'the mail stand'); }); // (12-11, art-wanted 139)
    Object.keys(SK.GBUNKS).forEach(function (k) { var q = k.split(',').map(Number); gs(q[0], q[1], SK.GBUNKS[k] ? SK.GLINES.bunkMade : SK.GLINES.bunkDark, 'the bunks'); });
    gs(18, 3, SK.GLINES.smoke, 'the smokehouse fire'); gs(22, 6, SK.GLINES.smoke, 'the smokehouse fire'); gs(20, 3, SK.GLINES.brew, 'the brewhouse vat'); gs(17, 3, SK.GLINES.stores, 'the stores'); gs(22, 3, SK.GLINES.stores, 'the stores'); gs(22, 4, SK.GLINES.stores, 'the stores');
    for (var fx = 8; fx <= 15; fx++) gs(fx, 1, SK.GLINES.fall, 'the show fall');
    SK.FSIGNS().forEach(function (s) { sgn(s[0] + SK.FX, s[1], s[2], s[3]); });
    SK.BEHIND.forEach(function (q, i) { trig.push({ id: i ? 'gBehind' + i : 'gOut', rect: [q[0], q[1], 1, 1], on: 'step', script: 'sk:sign', text: SK.GLINES.behind, once: true }); });
    SK.INTO.forEach(function (q) { trig.push({ id: 'gWorks', rect: [q[0], q[1], 1, 1], on: 'step', script: 'sk:sign', text: SK.GLINES.works, once: true }); });
    SK.GDOORS.concat(SK.FDOORS).forEach(function (d) { d.at.forEach(function (q, i) { trig.push({ id: 'door_' + d.id + i, rect: [q[0], q[1], 1, 1], on: 'step', script: 'sk:door', door: d.id, label: d.title.toLowerCase() }); }); });
    trig.forEach(function (t) { if (t.label && D.roam && D.roam.USE_NAME) D.roam.USE_NAME[t.id] = t.label; });
    var L = function (id, x, y, b, dm) { return { id: id, kind: 'map', x: x, y: y, bright: b, dim: dm, color: 'fire', flame: true, seep: true }; }, Lg = function (id, ox, oy, b, dm) { var q = SK.GJ(ox, oy); return L(id, q[0], q[1], b, dm); }, X = SK.FX;
    var lights = [Lg('gkHall1', 8, 4, 5, 10), Lg('gkHall2', 15, 4, 5, 10), Lg('gkHall3', 8, 12, 5, 10), Lg('gkHall4', 15, 12, 5, 10), Lg('gkArmory', 4, 5, 5, 10), Lg('gkSmoke', 21, 3, 10, 15), Lg('gkBarracks', 19, 11, 5, 10), // (the west barracks dark)
      Lg('gkBehind', 20, 1, 5, 5), L('fkW', X + 4, 7, 5, 10), L('fkE', X + 15, 7, 5, 10), L('fkN', X + 7, 2, 5, 10), L('fkStamp', X + 13, 7, 5, 10)];
    return { id: SK.GARRISON, name: 'Sólskaft', rows: SK.JROWS.slice(), legend: SK.GLEGEND, music: 'dungeon', exits: {}, dark: true, lights: lights, npcs: [], triggers: trig, chests: [] };
  };
  SK.whereG = function (t) {
    var inB = function (b, x, y) { return x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]; }, ks = Object.keys(SK.GROOMS), i;
    if (t.y <= 10) { var kf = Object.keys(SK.FROOMS); for (i = 0; i < kf.length; i++) if (inB(SK.FROOMS[kf[i]], t.x - SK.FX, t.y)) return SK.FROOMS[kf[i]][4]; return 'the falls-works'; }
    if (t.y === 11) return 'the garrison\'s hall, at the works\' door';
    var ox = t.x - SK.GOX, oy = SK.GOY - t.y; // (back onto the garrison's squares as 12-03 laid them)
    if (oy === 1 && (ox >= 16 || ox <= 7)) return 'the way behind the falls'; // (west of the hall too since 12-11)
    if (oy === 2 && (ox === 23 || ox === 0)) return 'the foot of the ladder';
    if (oy === 2 && ox === 7) return 'the way behind the falls';
    for (i = 0; i < ks.length; i++) if (inB(SK.GROOMS[ks[i]], ox, oy)) return SK.GROOMS[ks[i]][4];
    return oy <= 2 ? 'the fall\'s pool' : 'the garrison\'s stair';
  };
  M.FLOORS[SK.GARRISON] = { src: SK.GARRISON, own: true, map: SK.gmap, door: SK.GARRISON, place: 'Sólskaft', sub: 'behind the falls: the garrison and the falls-works', save: true, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: M.seepPhase, phaseLine: function () { return ''; }, gates: { stair: [SK.GAT.stair[0], SK.GAT.stair[1], SK.GAT.face] } };
  (function () { var d = SK.DOORS.filter(function (z) { return z.id === 'stair'; })[0]; if (d) { d.go = [SK.GARRISON, SK.GAT.stair[0], SK.GAT.stair[1], SK.GAT.face, 'raw']; d.to = 'the garrison\'s floor behind the falls.'; } })(); // (the guardroom's stair up goes there now: 12-03)
  Object.assign(M.LAY, { skWheel: ['k'], skSluice: ['f'], skLaunder: ['k'], skSpout: ['w'], skWeight: ['k'], skWinder: ['k'], skWeir: ['f'], skOfftake: ['k'], skPipe: ['k'], skCistern: ['D'], skRunnel: ['~'], skBrick: ['#'] }); // (the waterworks' grey-box stand-ins, 12-08)

  // ================================================================ THE FLOORS ABOVE, ONE REGISTRY (12-03; the falls-works folded into the garrison's floor 12-08): the orchard and the cistern room
  // each its own grid in raw squares (y down the rows); a save on the old falls-works floor (solskaft_falls, 12-03 to 12-08) loads onto the joined floor (SK.FALLSAT)
  SK.UP = {}; SK.UPDOORS = SK.GDOORS.concat(SK.FDOORS);
  SK.UP[SK.GARRISON] = { name: 'behind the falls', lines: SK.GLINES, where: SK.whereG };
  SK.upFloor = function (key, o) { // (o: name, sub, rows, legend, lines {arrive, hello}, doors, signs [[x, y, text, label]], lights(hour), rooms {k: [x0 y0 x1 y1 name]}, at [x, y], face, dflt)
    SK.UP[key] = { name: o.name, lines: o.lines, where: function (t) { var ks = Object.keys(o.rooms || {}); for (var i = 0; i < ks.length; i++) { var b = o.rooms[ks[i]]; if (t.x >= b[0] && t.x <= b[2] && t.y >= b[1] && t.y <= b[3]) return b[4]; } return o.dflt; } };
    SK.UPDOORS = SK.UPDOORS.concat(o.doors);
    M.FLOORS[key] = { src: key, own: true, door: key, place: 'Sólskaft', sub: o.sub, save: true, clock: true, iso: true, rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: M.seepPhase, phaseLine: function () { return ''; }, gates: { stair: [o.at[0], o.at[1], o.face] },
      map: function (hour) {
        var trig = [];
        (o.signs || []).forEach(function (s) { trig.push({ id: 'usign' + s[0] + '_' + s[1], rect: [s[0], s[1], 1, 1], on: 'use', script: 'sk:sign', text: s[2], label: s[3] }); });
        o.doors.forEach(function (d) { d.at.forEach(function (q, i) { trig.push({ id: 'door_' + d.id + i, rect: [q[0], q[1], 1, 1], on: 'step', script: 'sk:door', door: d.id, label: d.title.toLowerCase() }); }); });
        trig.forEach(function (t) { if (t.label && D.roam && D.roam.USE_NAME) D.roam.USE_NAME[t.id] = t.label; });
        return { id: key, name: 'Sólskaft', rows: o.rows.slice(), legend: o.legend, music: 'dungeon', exits: {}, dark: true, lights: o.lights(hour), npcs: [], triggers: trig, chests: [] };
      } };
  };
  SK.FALLS = SK.GARRISON; SK.ORCHARD = 'solskaft_orchard'; SK.CISTERN = 'solskaft_cistern'; // (SK.FALLS kept as a name for the works' floor: it is the garrison's since 12-08)
  SK.OLDFALLS = 'solskaft_falls';
  SK.FALLSAT = function (sq) { // (a square saved on the old falls-works floor, onto the joined one: the works' x + SK.FX where that square is open, else by the orchard lift)
    return [SK.FX + 5, 9]; // (since the stacking of 12-09 the works are laid anew: by the orchard lift, in the rock behind the throne room)
  };
  // a save on the floor behind the falls made before the stacking (12-09) names a square of the old floor: where it is not open on the new one, the party stands at the stair's head
  SK.GARRISONAT = function (sq) { var row = SK.JROWS[(sq || [])[1]] || '', c = row.charAt((sq || [])[0]); return c && '=Do'.indexOf(c) >= 0 ? sq : SK.GAT.stair.slice(); };
  // THE ORCHARD STACKED (12-09, the stacking): laid on the street's grid -- its x the street's x less 6, its y the street's r counted down from r39 (r = 39 - y) -- so its Sunshaft's
  // hole is over the oathstone (x 17-19, r9-11), its intake pool over the hall's show fall (x 15-22, r16; the lip at r15, the fall going down past it to the garrison's hall), and its
  // gallery runs north from the back wall into the mountain, the covered launder along it to the drop over the works' head trough (x 17-18, r39), the crop lift's head off it in the
  // rock behind the throne room (x 11-12, r31-32, over the works' orchard lift). The trees as before (apples west, pears and cherries east), the runnels from two offtakes; the
  // stream in from the mountain's face at the pool's east end, the weir at its west end, the covenant's notch below the weir. The ladder's shaft to the catwalk passes its corner (x30, r16)
  SK.OX = 6; SK.OY = 39;
  SK.OROWS = (function () {
    var W = 28, H = 37, g = [], x, y; for (y = 0; y < H; y++) { g.push([]); for (x = 0; x < W; x++) g[y].push('#'); }
    var set = function (X0, r0, X1, r1, c) { for (var r = r0; r <= r1; r++) for (var X = X0; X <= X1; X++) g[SK.OY - r][X - SK.OX] = c; };
    set(7, 4, 32, 16, 'g');                                                                          // the orchard under the glass
    [13, 11, 7, 5].forEach(function (r) { [11, 13, 15].forEach(function (X) { set(X, r, X, r, 'a'); }); });   // apples, west
    [13, 11].forEach(function (r) { [21, 23, 25, 27].forEach(function (X) { set(X, r, X, r, 'p'); }); });    // pears, east
    [7, 5].forEach(function (r) { [21, 23, 25, 27].forEach(function (X) { set(X, r, X, r, 'c'); }); });      // cherries, east
    set(17, 9, 19, 11, 'f');                                                                         // the Sunshaft's hole, railed, over the oathstone
    set(15, 16, 22, 16, 'F'); set(15, 15, 22, 15, 'F');                                              // the intake pool, and its lip over the show fall
    set(23, 16, 23, 17, 'F');                                                                        // the stream in from the mountain's face
    set(14, 16, 14, 16, 'Y'); set(14, 15, 14, 15, 'H');                                              // the weir; the covenant's notch, its conduit down
    set(12, 16, 12, 16, 'O'); set(24, 16, 24, 16, 'O');                                              // the offtakes (13, r16 left grass: the gallery's mouth)
    set(8, 16, 11, 16, 'r'); set(24, 4, 24, 15, 'r');                                                // their runnels: west along the north row, south between the pears and the cherries (from x 8 since 12-11: the west ladder's shaft in the corner)
    set(13, 17, 13, 39, '='); set(14, 17, 14, 38, 'q'); set(14, 39, 16, 39, 'q'); set(17, 39, 18, 39, 'J'); // the gallery north: its walk, the launder, the drop over the works' head trough
    // (12-11, the Sólskaft map seat solskaft-map-1211, his card notes "no reason for a 5-ft hallway - orchard related rooms?" and "there is no hole", then "orchard leans 1-7, save
    // the 'pools lip' all seemed to be pouring east and what you're describing I would expect to pour south"): the gallery's two working rooms off its west side -- the gardener's
    // store and the packing room at the crop lift's head -- their crates, baskets and straw on the far walls; and the slot in the floor in front of the pool's lip, railed, the
    // overflow going over the lip south into it and down to the garrison's hall
    set(8, 19, 11, 25, '='); set(8, 28, 11, 35, '=');                                              // the gardener's store; the packing room
    set(12, 22, 12, 22, '='); set(12, 29, 12, 29, '=');                                              // their doorways off the gallery (12-11 later: the gallery's west wall stood again for the covenant's pipe, art-wanted 139 page 3)
    [[8, 25], [8, 24], [8, 20], [8, 19], [8, 35], [9, 35], [8, 34], [8, 29], [9, 29], [8, 28]].forEach(function (q) { set(q[0], q[1], q[0], q[1], 'k'); }); // (the packing table two squares, 8-9, r29)
    // (the slot before the lip, a row of its own 12-11 to 139: since page 3 the overflow's own pieces carry the lip, the slot and its rail on the lip's squares, r15)
    set(11, 31, 12, 32, 'L');                                                                        // the crop lift's head, behind the throne room
    set(30, 16, 30, 16, '#');                                                                        // the ladder's shaft to the catwalk, in the corner
    set(7, 16, 7, 16, '#');                                                                          // the west ladder's shaft, in the other corner (12-11: the way behind the falls both ways)
    return g.map(function (row) { return row.join(''); });
  })();
  SK.OLINES = {
    arrive: ['Up the lift to the third floor: the orchard under the glass, light coming down through it onto rows of fruit trees, and the sound of water in the stone channel at the back wall.'],
    hello: 'The orchard under the glass: apples on the west side, pears and cherries on the east, the Sunshaft\'s hole railed in the middle over the oathstone; the intake pool along the back wall, the mountain\'s water falling into it, the weir at its west end and the railed slot before its lip; the gallery north into the mountain with the covered launder, the gardener\'s store off it, and the packing room at the crop lift\'s head behind the throne room.', // (12-11: the falls in, the slot, the two rooms)
    apple: 'Apple trees in their rows, pruned low and wide under the glass.',
    pear: 'Pear trees, the fruit set along the spurs.',
    cherry: 'Cherry trees in a short row, the fruit netted.',
    hole: 'The Sunshaft\'s hole in the orchard\'s floor, railed: straight down through the street to the oathstone.',
    pool: 'The intake pool: the mountain\'s water comes down into it over the back of the glass, and a stream off the face at its east end; it stills before the weir.', // (12-11: the falls coming in, his "there should be the falls water coming in")
    inflow: 'The stream in from the mountain\'s face, cold and quick.',
    lip: 'The pool\'s lip and its slot: what the weir does not take goes over the lip into the railed slot cut below it, down past the end of the garrison\'s hall a storey below, and out over the glass as the show fall.', // (12-11: the lip, the slot and the rail one piece since art-wanted 139 page 3)
    store: 'The gardener\'s store: pruning hooks and saws on the wall, twine, baskets stacked, a bale of straw, and a chest of grafting knives.', // (12-11, his "orchard related rooms?")
    packing: 'The packing room at the crop lift\'s head: the fruit packed in straw in crates for the lift down, the empties stacked to go back out to the trees.', // (12-11)
    weir: 'The weir: a dressed stone wall at the pool\'s west end with notches cut at three heights. The lowest is the covenant\'s, so the fountains drink first; the next is the works\', into the launder; what rises over both goes over the lip as the show fall.',
    covenant: 'The covenant\'s notch, the lowest in the weir: its water goes down a conduit of its own to the old stamp-mill race in the works and on to the cistern, before the works or the show fall have any, and never mixed with the works\' water. In a dry year it is the only one running.',
    launder: 'The launder: a stone channel with slab covers, carrying the works\' water north along the gallery to the drop.',
    offtake: 'An offtake: a little wooden gate lifted a hand\'s width. The orchard drinks off the works\' water as it goes by.',
    runnel: 'A runnel, a stone gutter a hand deep, carrying the offtake\'s water along the trees.',
    drop: 'The launder\'s drop: the channel ends at a stone mouth and the water goes down through the floor to the falls-works\' head trough, a storey below.',
    gallery: 'The gallery: a passage cut north into the mountain from the orchard\'s back wall, the launder along it, the gardener\'s store and the packing room off it, the crop lift\'s head in the packing room in the rock behind the throne room.' // (12-11: the two rooms)
  };
  SK.ODOORS = [
    { id: 'oLift', at: [[5, 7], [6, 7], [5, 8], [6, 8]], step: true, raw: true, title: 'THE ORCHARD LIFT', say: ['The crop lift down the rock behind the throne room, to the falls-works by the west wheel.'], to: 'the falls-works.', go: [SK.GARRISON, SK.FX + 5, 9, [1, 0], 'raw'] }
  ];
  SK.upFloor(SK.ORCHARD, { name: 'the orchard, under the glass', sub: 'the orchard, under the glass', rows: SK.OROWS, lines: SK.OLINES, doors: SK.ODOORS, at: [7, 8], face: [0, 1],
    legend: { '#': 'dwarfWall', '=': 'dwarfFloor', g: 'grass', a: 'tree', p: 'tree', c: 'tree', f: 'fence', L: 'skStair', F: 'water', Y: 'skWeir', H: 'skPipe', q: 'skLaunder', J: 'skSpout', O: 'skOfftake', r: 'skRunnel', k: 'crate' }, // (k the working rooms' stores: 12-11)
    signs: (function () { var s = [], Ln = SK.OLINES, by = { a: [Ln.apple, 'the apple trees'], p: [Ln.pear, 'the pear trees'], c: [Ln.cherry, 'the cherry trees'], f: [Ln.hole, 'the Sunshaft\'s hole'], Y: [Ln.weir, 'the weir'], H: [Ln.covenant, 'the covenant\'s notch'],
        q: [Ln.launder, 'the launder'], J: [Ln.drop, 'the launder\'s drop'], O: [Ln.offtake, 'an offtake'], r: [Ln.runnel, 'a runnel'] };
      SK.OROWS.forEach(function (row, y) { for (var x = 0; x < row.length; x++) { var c = row.charAt(x), w = by[c], X = x + SK.OX, r = SK.OY - y; if (c === 'F') w = X === 23 ? [Ln.inflow, 'the stream'] : r === 15 ? [Ln.lip, 'the lip'] : [Ln.pool, 'the intake pool']; if (c === 'k') w = r >= 28 ? [Ln.packing, 'the packing room\'s crates'] : [Ln.store, 'the gardener\'s store']; if (w) s.push([x, y, w[0], w[1]]); } }); return s; })(),
    rooms: { packing: [2, 4, 5, 11, 'the packing room, at the crop lift\'s head'], store: [2, 14, 5, 20, 'the gardener\'s store'], gallery: [6, 0, 9, 22, 'the orchard\'s gallery, north into the mountain'], intake: [7, 22, 18, 24, 'the orchard, by the intake pool'] }, dflt: 'the orchard, under the glass', // (the two rooms off the gallery, 12-11; x 2-5 since 139 page 3: the gallery's wall between, a doorway each)
    lights: function (hour) { var day = hour == null || !M.night(hour), out = []; if (day) [[6, 27], [18, 27], [6, 33], [18, 33], [12, 30], [12, 24]].forEach(function (q, i) { out.push({ id: 'okGlass' + i, kind: 'map', x: q[0], y: q[1], bright: 10, dim: 20, color: 'bone', flame: false, seep: true }); }); [[7, 20], [7, 12], [7, 4]].forEach(function (q, i) { out.push({ id: 'okGallery' + i, kind: 'map', x: q[0], y: q[1], bright: 5, dim: 10, color: 'fire', flame: true, seep: true }); }); return out; } }); // (the glass's light by day over the orchard; lamps down the gallery)
  // ================================================================ THE CATWALK BEHIND THE FALLS (12-09, his "ladder to a catwalk behind the falls at the glass level", then "yes, build it with the
  // catwalk"): a wet ledge cut into the mountain's face behind the show fall at the glass's height, up the ladder from the garrison's way behind the falls; the Skylights' garrison
  // comes out of the falls' curtain from here onto the glass ("Out of the falls' curtain at the back of the roof": the Edifice's 29-30,1 = the street's 18-19, r15). Its x the
  // street's less 14, its y the street's r counted down from r17. Grey-boxed; the curtain's two middle squares the way out onto the glass, which says where it goes and steps back
  // till a playthrough reaches the Skylights (his "we'll do skylights when a playthrough can get there again", 11-12). Words the seat's: invented.json solskaft-catwalk-1209
  // LENGTHENED WEST (12-11, the Sólskaft map seat solskaft-map-1211, his "yes, I think they'd do it symmetrical though", then "6 yes"): the ledge runs the width of the way behind
  // the falls below it, x 7-30, a ladder down at each end (SK.GDOORS gUp, gUpW); its x the street's less 7 now (14 till 12-11: a save there stands 7 squares west, still on the ledge)
  SK.CATWALK = 'solskaft_catwalk'; SK.CX = 7; SK.CY = 17;
  SK.CROWS2 = [ // (U the ladder down, F the show fall's curtain, X its two middle squares, the way out onto the glass)
    '########################',
    'U======================U',
    '########FFFXXFFF########'];
  SK.CWLINES = {
    arrive: ['Up the ladder: the catwalk, a wet ledge cut along the mountain\'s face behind the show fall, the light of the glass coming through the water.'],
    hello: 'The catwalk behind the falls, at the glass: the curtain of the show fall along it, the way out through the water onto the roof in its middle, a ladder down to the garrison at each end.',
    curtain: 'The show fall\'s curtain, close enough to touch: past it, through the water, the glass of the Edifice\'s roof.'
  };
  SK.CWDOORS = [
    { id: 'cwDown', at: [[23, 1]], step: true, raw: true, title: 'THE LADDER', say: ['Down the ladder to the garrison\'s way behind the falls.'], to: 'the garrison\'s floor behind the falls.', go: [SK.GARRISON, 30, 25, [-1, 0], 'raw'] },
    { id: 'cwDownW', at: [[0, 1]], step: true, raw: true, title: 'THE LADDER', say: ['Down the ladder to the garrison\'s way behind the falls.'], to: 'the garrison\'s floor behind the falls.', go: [SK.GARRISON, 7, 25, [1, 0], 'raw'] }, // (12-11: the west ladder)
    { id: 'cwOut', at: [[11, 2], [12, 2]], step: true, raw: true, title: 'THROUGH THE FALLS', say: ['Out through the falls\' curtain at the back of the roof: the garrison\'s way onto the glass.'], to: 'the Edifice\'s roof, the glass -- where the Skylights are fought.' }
  ];
  SK.upFloor(SK.CATWALK, { name: 'the catwalk behind the falls', sub: 'the catwalk behind the falls, at the glass', rows: SK.CROWS2, lines: SK.CWLINES, doors: SK.CWDOORS, at: [22, 1], face: [-1, 0],
    legend: { '#': 'dwarfWall', '=': 'dwarfFloor', U: 'skStair', F: 'water', X: 'skMouth' },
    signs: [8, 9, 10, 13, 14, 15].map(function (x) { return [x, 2, SK.CWLINES.curtain, 'the show fall\'s curtain']; }),
    rooms: {}, dflt: 'the catwalk behind the falls',
    lights: function (hour) { var day = hour == null || !M.night(hour), out = [{ id: 'cwLamp', kind: 'map', x: 22, y: 1, bright: 5, dim: 10, color: 'fire', flame: true, seep: true }, { id: 'cwLampW', kind: 'map', x: 1, y: 1, bright: 5, dim: 10, color: 'fire', flame: true, seep: true }]; if (day) out.push({ id: 'cwGlass', kind: 'map', x: 12, y: 1, bright: 10, dim: 20, color: 'bone', flame: false, seep: true }); return out; } });

  // ================================================================ THE CISTERN ROOM (12-08, the same seat): the realm's one small cistern -- "It stands at the east front of the second floor, over the
  // stable, and the bricked cut with the red mark is there" (TarlynsPit/wiki/solskaft.md, CANON 11-11, his "5 - yes"; the fountains' spouts 10 ft up the facade, so the cistern sits above
  // them). A header tank whose height pushes the fountains; the conduit in from the race behind the falls (the share Ragna's wheel meters); lead pipes down to Fountain Street's spouts
  // and to the stable's trough, an overflow to the cart level; the bricked cut in its north wall with the first game's words (SK.S8.brick -- in the falls-works' west wall 12-03 to 12-08,
  // moved here on the CANON). Up to it: a narrow stair from the stable's north-east corner, cut into the rock behind the trough (the street's one square carved, 34, r7). Grey-boxed.
  SK.CIROWS = [ // (T the header tank, P a lead pipe down, U the stair down; the conduit's mouth in the north wall over the tank and the bricked cut in it left of the tank since 12-21, js/skart.js WA.cisternWall)
    '#BB#######',
    '#==TTT==U#',
    '#==TTT===#',
    '#P=P=P===#',
    '#========#',
    '##########'];
  SK.CILINES = {
    arrive: ['Up the narrow stair behind the stable: the cistern room, low and close, a stone tank filling most of it and the sound of water dripping into it.'],
    hello: 'The cistern room over the stable: the header tank, the conduit in from behind the falls, the lead pipes down to the fountains and the trough; the bricked cut in the north wall; the stair down to the stable.',
    tank: 'The header tank: dwarf-cut stone, lead-lined, full. It stands higher than the fountains\' spouts out front, and its height is what pushes their water up and out.',
    conduit: 'The conduit\'s mouth, high in the wall over the tank: the covenant\'s water, straight from the weir\'s lowest notch by its own channel and metered at Ragna\'s wheel behind the falls, comes in here and falls into the tank.',
    pipeF: 'A lead pipe out of the tank\'s foot and down through the floor: to Fountain Street, the spouts ten feet up the Edifice\'s face.',
    pipeT: 'A lead pipe down through the floor to the stable\'s trough.',
    pipeO: 'The overflow: when the tank is full the rest runs off here, down a drain to the cart level.'
  };
  SK.CIDOORS = [
    { id: 'ciDown', at: [[8, 1]], step: true, raw: true, title: 'THE CISTERN STAIR', say: ['Down the narrow stair to the stable.'], to: 'the street level, the guest stable.', go: ['solskaft', 34, 6, [0, 1]] }
  ];
  SK.upFloor(SK.CISTERN, { name: 'the cistern room, over the stable', sub: 'the cistern room, over the stable', rows: SK.CIROWS, lines: SK.CILINES, doors: SK.CIDOORS, at: [7, 1], face: [-1, 0],
    legend: { '#': 'dwarfWall', '=': 'dwarfFloor', T: 'skCistern', P: 'skPipe', B: 'skBrick', U: 'skStair' },
    signs: [[3, 1, SK.CILINES.tank, 'the header tank'], [4, 1, SK.CILINES.tank, 'the header tank'], [5, 1, SK.CILINES.tank, 'the header tank'], [3, 2, SK.CILINES.tank, 'the header tank'], [4, 2, SK.CILINES.tank, 'the header tank'], [5, 2, SK.CILINES.tank, 'the header tank'],
      [6, 0, SK.CILINES.conduit, 'the conduit'] /* (12-21: read from the tank's end, the mouth over the water out of reach) */, [1, 3, SK.CILINES.pipeO, 'the overflow'], [3, 3, SK.CILINES.pipeF, 'the fountains\' pipe'], [5, 3, SK.CILINES.pipeT, 'the trough\'s pipe'], [1, 0, SK.S8.brick, 'the bricked cut'], [2, 0, SK.S8.brick, 'the bricked cut']],
    rooms: {}, dflt: 'the cistern room, over the stable',
    lights: function () { return [{ id: 'ciLamp', kind: 'map', x: 7, y: 3, bright: 5, dim: 10, color: 'fire', flame: true, seep: true }]; } });
  (function () { var d = { id: 'cistern', at: [[34, 7]], step: true, title: 'THE CISTERN STAIR', say: ['A narrow stair up into the rock behind the trough, to the cistern over the stable.'], to: 'the cistern room, over the stable.', go: [SK.CISTERN, 7, 1, [-1, 0], 'raw'] };
    if (!SK.doorAt(34, 7)) SK.DOORS.push(d); })(); // (the street's door up to it: 12-08)

  // ---------------------------------------------------------------- THE VAULT DOORS JOINED (RULED 11-11 night, his "go ahead and build your leans 1-3": the street joined to Silverton's
  // vault doors, saving on). Out: the vault doors onto the Gate Plaza a step south of the Edifice's threshold (js/town.js marks.vault). In: E at that threshold, Silverton's floor, to a
  // step inside the doors. A save on the street or the cart level names its own door (W.DOORS solskaft, solskaft_cart: no site of their own, as the Warrens' mouth camp) and a load
  // stands the party on the square it saved on (js/house.js H.atOf, H.toTown)
  if (W && W.DOORS) {
    W.DOORS.solskaft = { roam: SK.KEY, gates: { doors: [0, 1] } };
    W.DOORS.solskaft_cart = { roam: SK.CART, gates: { rampW: [0, 1] } };
    if (W.APPROACH) { W.APPROACH.solskaft = { mi: 4, z: Infinity }; W.APPROACH.solskaft_cart = { mi: 4, z: Infinity }; } // (as the Warrens' site-less door has: every door's approach the area's closest zoom, js/world.js W.closeZ -- bench world1103)
    Object.keys(SK.LODGE).concat(Object.keys(SK.UP || {})).forEach(function (k) { W.DOORS[k] = { roam: k, gates: { stair: [0, 1] } }; if (W.APPROACH) W.APPROACH[k] = { mi: 4, z: Infinity }; }); // (Ásdís's room and the garrison's floor save, 12-03: each its own door, as the street's)
  }
  // a save on the falls-works' own floor of 12-03 to 12-08 (solskaft_falls) loads onto the floor behind the falls it is part of now, its square carried over (SK.FALLSAT)
  if (D.house && D.house.toTown) { var toTown0 = D.house.toTown; D.house.toTown = function (id, gate, sq, dir) { if (id === SK.OLDFALLS) { id = SK.GARRISON; gate = 'stair'; sq = SK.FALLSAT(sq); } else if (id === SK.GARRISON && sq) sq = SK.GARRISONAT(sq); return toTown0.call(this, id, gate, sq, dir); }; }
  SK.WALK8 = '.=r,gdo'; // (the town's squares a party can stand on, as js/iso.js lays them: open and nothing standing)
  SK.vaultOut = function () { // (the plaza square nearest the threshold's south, ring by ring, that the party can stand on -- 11-12: the square a step south was a woodpile, and the town stood the party at its south gate)
    var L = (T.laidF && T.laidF[T.SCALE]) || (T.laidF = T.laidF || {}, T.laidF[T.SCALE] = T.lay(null, T.SCALE)), v = L.marks.vault; if (!v) return null;
    var ok = function (x, y) { var r = L.rows && L.rows[y]; return !!r && y > v[1] && SK.WALK8.indexOf(r.charAt(x)) >= 0; };
    for (var k = 1; k <= 4; k++) { var best = null; for (var dy = 1; dy <= k; dy++) for (var dx = -k; dx <= k; dx++) { if (Math.max(Math.abs(dx), dy) !== k && dy !== k) continue; if (ok(v[0] + dx, v[1] + dy) && (!best || Math.abs(dx) + dy < Math.abs(best[0] - v[0]) + best[1] - v[1])) best = [v[0] + dx, v[1] + dy]; } if (best) return best; }
    return [v[0], v[1] + 1];
  };
  SK.toTown = function* (B) { var at = SK.vaultOut(); SK.lastSaid = 'the vault doors'; yield* M.cross(B, 'silverton', 'south', at, ['{y}The vault doors{/}, out onto the Gate Plaza at the Edifice\'s foot: Silverton.']); };
  var tfloor0 = T.floor;
  T.floor = function (q, flags) {
    var def = tfloor0.apply(this, arguments), v = def && def.marks && def.marks.vault; if (!v) return def;
    var row = def.rows[v[1]] || '', x0 = v[0], x1 = v[0]; while (x0 > 0 && row.charAt(x0 - 1) === 'd') x0--; while (x1 < row.length - 1 && row.charAt(x1 + 1) === 'd') x1++;
    def.src8.triggers.push({ id: 'vault:solskaft', on: 'use', rect: [x0, v[1], x1 - x0 + 1, 1], town: 'door', door: { id: 'vault:solskaft', name: 'The vault doors of Sólskaft' } });
    if (D.roam && D.roam.USE_NAME) D.roam.USE_NAME['vault:solskaft'] = 'the vault doors';
    return def;
  };
  var fire1 = T.fire;
  T.fire = function* (B, trig) {
    if (trig && trig.id === 'vault:solskaft') { SK.lastSaid = 'in'; yield* M.go(B, SK.KEY, [18, SK.Y(1)], [0, -1], ['{y}SÓLSKAFT{/}, through the vault doors.']); return; }
    yield* fire1.apply(this, arguments);
  };
  // ---------------------------------------------------------------- SÓLSKAFT, shown (deep16/?solskaft -- the eyes row's door): a NEW GAME's four staged on the street level by the beat
  SK.BEATS = [
    { id: 'doors', label: 'THE VAULT DOORS: in off Fountain Street', note: 'Ten in the morning, a step inside the vault doors: Pyro on the left of them, Ketil on the right, facing in. Main street runs north up the screen\'s right: the cart ramp going down on the west along the front wall, the stable\'s apron on the east, the two shut stores, and the light on the oathstone ahead. Step back onto the doors: they say where they will go.', at: [18, 1], hour: 10 },
    { id: 'toll', label: 'THE TOLLHOUSE at the ramp', note: 'In the tollhouse in the front-west corner: the trade-counter facing the ramp, the scales under their cloth (E), the tariff board on the north wall (E from below it), the quartermaster behind his counter, the whole corner the tollhouse\'s (Ingrith\'s ledger-room is off the hallway since PASS TWO). Down the ramp\'s run to its mouth at the west end: the cart level.', at: [7, 4], hour: 10 },
    { id: 'stable', label: 'THE GUEST STABLE', note: 'On the apron by the stable door (the drill-sergeant and his four drill down in the wagon holding now). Into the stable: the stalls swept, the mangers empty, a forkful of old fodder, the trough off the cistern. The narrow ramp up at the east wall comes out here.', at: [31, 2], hour: 10 },
    { id: 'court', label: 'THE COURT AT NOON: the oathstone in the beam', note: 'Noon in the court: the oathstone on its pedestal in the Sunshaft\'s light (E on it), the trooper who watches the light. Past the arch north, the hallway: the temples at its first corners (PASS TWO, 11-12).', at: [18, 9], hour: 12 },
    { id: 'crown', label: 'THE HALLWAY: under the rock, the temples at its corners', note: 'Through the arch in the back rim (PASS TWO, 11-12, his "I still expected/wanted hallway"): main street on under the rock, fifty feet, lamp-lit, stone benches down its walls. West: Rekknar\'s temple at the first corner, the assay house, Ingrith\'s ledger-room; east: the Dormant\'s temple, the garrison\'s guardroom, the petitioners\' room. The throne room\'s doors at its end.', at: [18, 15], hour: 12 },
    { id: 'throne', label: 'THE THRONE ROOM: the empty seat', note: 'In the throne room, a few steps from its doors: the dais, the braziers, the high seat of the Silversands, empty (E on it). Walk back out: the oathstone sits straight down the street from the throne, and the doors beyond it.', at: [18, 26], hour: 12 },
    { id: 'night', label: 'THE STREET BY NIGHT', note: 'Ten at night inside the vault doors: the glass dark, no beam; the street by its lamps, the one lit window over the west store.', at: [18, 3], hour: 22 },
    { id: 'walk', label: 'THE WALK, doors to throne', note: 'The whole of it in one walk from the doors at nine in the morning: click the throne room\'s far end and watch the three stretches go by -- the glass, the light, the rock.', at: [18, 1], hour: 9 }
  ].concat(SK.CBEATS || [], SK.BBEATS || [], [
    { id: 'lodging', key: 'solskaft', label: 'THE WAY UP: the lodging door under the one lit window', note: 'On main street by the west store at dusk: the lodging door in its face, the lit window over it. E on the door: up into Ásdís Scalebeam\'s place, her one room over the store. The rest of the lodging over the stores stays shut fronts and dark windows.', at: [16, 3], hour: 18 },
    { id: 'asdis', key: 'solskaft_asdis', label: 'ÁSDÍS SCALEBEAM and her offer: a cot by the hearth', note: 'In her room over the west store at dusk. E on her: her first words, the first game\'s, and her offer -- EAT AND SLEEP (soup, bread, the cot by the hearth; the night\'s long rest, and morning) or NOT NOW. Again, and she has another word. Her hearth, her table, her cot, her window.', at: [4, 3], hour: 18 },
    { id: 'crownrooms', key: 'solskaft', label: 'THE HALLWAY\'S ROOMS: the assay house and Ingrith\'s west, the garrison and the petitioners east', note: 'Half way up the hallway: the assay house\'s door west (furnished from ART-140, nobody in it), the guardroom\'s east with the garrison\'s stair up; further, Ingrith\'s ledger-room west and the petitioners\' room east. The throne room ahead, narrower, further back.', at: [18, 19], hour: 12 },
    { id: 'ramp', key: 'solskaft', label: 'THE RAMP, STEPPED: down to the cart level as the Keeper\'s stair goes down', note: 'At the head of the cart ramp by the doors: walk west down it -- the floor drops a step every few squares (the slope tiles are the art desk\'s) to its mouth and the cart level.', at: [15, 2], hour: 10 },
    // (12-03, the Sólskaft seat solskaft-1203: the treasury off the throne room, the garrison's floor -- his "1 - lean", "10 - ... if we can get all of solskaft walkable its a win")
    { id: 'treasury', key: 'solskaft', label: 'THE TREASURY: the strongroom off the throne room', note: 'In the throne room by its west wall: the treasury\'s door, the king\'s own. Step in: open, and empty -- what it held went down to Deepholm at the withdrawal.', at: [11, 28], hour: 12 },
    { id: 'garrison', key: 'solskaft_garrison', label: 'THE GARRISON BEHIND THE FALLS: the hall, the armory, the barracks, the smokehouse', note: 'In the garrison\'s hall (turned 12-09, stacked on the street\'s grid): the show fall at its south end over the back rim, the troops\' way behind the water to the ladder up to the catwalk; west the armory and a barracks of three tiers, stripped; east the smokehouse with the brewhouse vat and the stair down to the guardroom, and a barracks, two tiers made up. At its north end, the door into the works. Grey-boxed: the grid\'s own squares.', at: [18, 22], hour: 10 },
    { id: 'falls', key: 'solskaft_garrison', label: 'THE FALLS-WORKS: the launder\'s drop, the two wheels, their sluices, drums and lifts, Ragna\'s wheel', note: 'In the works deeper under the mountain, through the hall\'s north end (12-09): the launder\'s drop at the north end into the head trough, a sluice gate at each end feeding a wheel from above, the drums and counterweights, and the two lifts in the rock behind the throne room -- the orchard lift west, the mine lift east over the cart level\'s landing. The tail race and the old stamp-mill race run south, Ragna\'s wheel standing in the old race.', at: [19, 9], hour: 10 },
    { id: 'orchard', key: 'solskaft_orchard', label: 'THE ORCHARD UNDER THE GLASS: the trees, the intake pool over the fall, the gallery north', note: 'In the orchard under the glass at noon (stacked 12-09): apple trees west, pears and cherries east, the Sunshaft\'s hole railed in the middle over the oathstone; along the back wall the intake pool over the show fall, its weir and the stream in; north from it the gallery into the mountain, the launder along it to the drop over the works, the crop lift\'s head off it behind the throne room. Grey-boxed.', at: [12, 26], hour: 12 },
    { id: 'cistern', key: 'solskaft_cistern', label: 'THE CISTERN ROOM over the stable: the header tank, the pipes, the bricked cut', note: 'Up the narrow stair behind the stable\'s trough: the header tank whose height pushes the fountains, the conduit in from behind the falls, the lead pipes down to Fountain Street and the trough, the overflow; in the north wall the bricked cut with its red mark (the first game\'s words). Grey-boxed.', at: [7, 1], hour: 10 },
    { id: 'minelift', key: 'solskaft_cart', label: 'THE MINE LIFT\'S LANDING by the smelters', note: 'On the cart level north of the smelters: the working mine lift, the raw ore riding it up to be processed, up it to the falls-works; its shaft going on down into the mines.', at: [24, 27], hour: 10 }
  ]);
  SK.play = function (bt) {
    var H = D.house, R = D.roam, rec = H.fresh(); rec.at = { town: null }; rec.flags = Object.assign({ councilNotice: 1, councilSeen: 1 }, bt.flags || {});
    H.begin(rec, 0, null);
    var S = W && W.state && W.state(); if (S && bt.hour != null) S.t = Math.floor((S.t || 0) / 24) * 24 + bt.hour;
    D.push(R.make('?roam=' + (bt.key || SK.KEY) + '&hour=' + bt.hour, { save: H.living(H.cur), opts: { at8: (SK.isLodge && SK.isLodge(bt.key)) || (SK.UP && SK.UP[bt.key]) ? bt.at.slice() : [bt.at[0], SK.Y(bt.at[1])] }, house: true })); // (the garrison's floor in raw squares, as the lodging's: 12-03)
  };
  SK.show = function (q) { return new D.roam.WetShow(q, { kind: 'solskaft', beats: SK.BEATS, play: SK.play, title: '{y}SÓLSKAFT, 11-11{/} -- the street level and the cart level on the diamonds (a show)' }); };

  // ================================================================ SÓLSKAFT'S END OF THE ROAD (2026-12-09, the tandem seat solskaft-end-1209, started by the lanes desk beside the
  // road seat road-1209 -- his "the rest can hold til Tuesday, probably in tandem rather than after road", "7 - can we build the gate open until we script the pyro part, and push
  // scripting that to the tuesday tandem", "D - right, tuesday scripting", and "Yar"): the scenes that send the party out of the highway gate, and the two hard gates that close
  // Sólskaft to them. The story build lane's piece A (..\handoff-2026-10-14-the-story-build.md §2 A) re-cut: Pyro no longer takes the road -- his 10-14 "pyro says 'meet me at the
  // first lamp' - if they don't stick around there until he shows up (they get to lamp 2 first - he won't be happy)" -- he sends the four down it alone (pyroSends1, provingWalk),
  // with no guest and no Ledger-Lamp (Ingrith hands it at First Lamp, piece C); the gate watch lifts the bar on his word (gateBarUp). His first-game words where they still stand
  // (deep.pyroSees, deep.pyroFirst, deep.pyroReads and its four answers, deep.gateOpens); the sending and the watch's words the seat's (invented.json solskaft-end-pyro-sends-1209)
  SK.END = {
    sends: ['The halls are her ledger\'s to show you. The road is mine, and I don\'t walk strangers down it. I send them.',
      'Four days to Deepholm\'s door, three lamps on it. Walk to the first on your own feet, and I\'ll know what you are by how you got there.'],
    meet: 'Meet me at the first lamp.',
    wait: 'Wait for me there. Go on past it without me, and we\'ll have words.',
    gateWord: 'The gate watch will have my word before you reach him.',
    after: 'First Lamp. The gate watch has my word, and I\'ll be there.',
    barred: 'The road\'s the king\'s. The bar comes up when he sends you down it, not before.',
    lift: 'The king\'s word came down ahead of you. Four of you, on your own feet. Right.',
    up: 'Bar\'s up, on the king\'s word. First Lamp\'s a long day down. Ulf keeps it.'
  };
  SK.flagsOf = function (B) { var b = B && B.roam ? B : D.battle; return (b && b.roam && b.roam.flags) || {}; };
  // THE GATE'S GO -- THE ONE CONSTANT: the road's first floor and the square the open gate's far end sets the party on ([floor key, x, y, face, 'raw']: raw grid squares).
  // The road seat road-1209 named it (its plan in the tandem's notes, 12-09: "Place one's floor key is `hw_mouth`; its entry square is x 12, y 58, facing north"). Until that
  // floor is on the page (M.FLOORS has it: deep16/js/highway.js, the road seat's) the far end says COMING SOON as since 12-03; change this line if the road moves its door
  SK.ROAD_GO = ['hw_mouth', 12, 58, [0, -1], 'raw'];
  SK.roadGo = function () { var g = SK.ROAD_GO; return g && M.FLOORS[g[0]] ? g : null; };
  // THE TWO HARD GATES THAT CLOSE SÓLSKAFT (the story review lane §4, his notes of 10-14 on the plot explorer, laned as "4a" and built on his 12-03 "D - right, tuesday scripting"):
  // the sack -- "if we let them keep it, they can equip the weapons but Solskaft never opens to them"; Asmund's gear -- "fight with the dwarves, if they live solskaft closed".
  // Built the smaller reading (the Sólskaft seat's 12-03 reading of both: "a hard branch ... the front door never opens"; "taking the dead's gear is a fight with the dwarves, not a
  // renown fine; survivors find Solskaft closed"): either flag shuts it -- the vault doors stay shut from the plaza, the highway's bar stays down, the king and the watch say why.
  // Asmund's hammer is taken at his niche on the funerary (below, SK.takeAsmund); the sack's keeping (sackKept) is the night crew's scene's to set, and that scene is not on the
  // grid yet (the crew, the pried niche's sack, the story's) -- so the sack's gate stands with nothing on the grid to open it. The seat's words: invented.json solskaft-end-gates-1209
  SK.shutBy = function (f) { f = f || {}; return f.sackKept ? 'sack' : f.asmundTaken ? 'gear' : null; };
  Object.assign(SK.END, {
    shutWatch: 'Not for you. Not the road, and not the door. Out the way you came, while the king still lets you.',
    shutPyro: 'You know what you did. The doors are behind you.',
    shutDoor: { sack: ['The vault doors stay shut.', 'From behind them, Ketil: "You kept what the crew pried off the Geirmund bones. Sólskaft doesn\'t open to you."'],
      gear: ['The vault doors stay shut.', 'From behind them, Ketil: "You took Asmund\'s hammer off his chest, and fought us for it. Sólskaft doesn\'t open to you."'] },
    gearTake: 'You lift the hammer off his chest.',
    gearComes: 'Boots on the stair behind you, a lot of them: the garrison comes down out of Rekknar\'s temple with its axes out.',
    gearFight: 'THE GARRISON, down Rekknar\'s stair for Asmund\'s hammer: the drill-sergeant and his four.'
  });
  // the gate's state, by the flags: open once the watch has lifted the bar on the king's word, and never for a party Sólskaft is shut to
  SK.gateOpen = function (f) { f = f || {}; return !!f.gateBarUp && !SK.shutBy(f); };
  SK.liftDue = function (f) { f = f || {}; return !!f.pyroSends1 && !f.gateBarUp && !SK.shutBy(f); };
  // THE MUSTER AT THE GATE (the first game's S.muster AS BUILT, its words verbatim -- the story review lane §6.11 "THE MUSTER AS BUILT"; his 11-18 "hold for road build", held for
  // the road till this tandem): the word from below come (wordBelow, the road's to set), the party at the lane -- the season mustered, Ingrith's ask, Pyro sends Brann and Hedda
  // with them as far as Third Lamp (into the token as guests: js/mines.js M.guestIn), or the road alone when the ledger doubts them (noEscort); the bar up with it
  SK.musterDue = function (f) { f = f || {}; return !!f.wordBelow && !f.mustered && !SK.shutBy(f); };
  SK.MUSTER = { ingrith: { name: 'Ingrith Scalebeam', sheet: 'pt_ingrith', side: 'right' }, pyro: { name: 'Pyronimus', sheet: 'pt_pyro', side: 'left' },
    hedda: { name: 'Hedda Greyseam', sheet: 'pt_hedda', side: 'right' }, brann: { name: 'Brann Silversands', sheet: 'pt_brann', side: 'left' } };
  SK.escortsIn = function (B) { var f = B.roam.flags; if (!f.escortsOut || f.raidWon) return; ['brann', 'hedda'].forEach(function (id) { if (!M.hasGuest(B, id) && ((DS.DATA || {}).heroes || {})[id]) M.guestIn(B, id); }); };
  SK.laneDue = function (f) { return SK.liftDue(f) || SK.musterDue(f); };
  // the cart level laid by them: the gate's row barred ('G') or open ('g'), its door the shut gate's (E: its card) or the open road's step at the lane's far end
  (function () {
    var gi = SK.CDOORS.map(function (d) { return d.id; }).indexOf('cGate'), shut = SK.CDOORS[gi];
    SK.GATEDOOR = { shut: shut, open: { id: 'cGate', at: [[31, 30], [32, 30], [33, 30], [34, 30]], step: true, title: 'THE HIGHWAY', say: [null], to: shut.to } };
    SK.gateLay = function (f) { var open = SK.gateOpen(f); SK.GATEOPEN = open; SK.CDOORS[gi] = open ? SK.GATEDOOR.open : SK.GATEDOOR.shut; return open; };
    var cmap0 = SK.cmap;
    SK.cmap = M.FLOORS[SK.CART].map = function (hour, flags) {
      var open = SK.gateLay(flags), m = cmap0.apply(this, arguments), y = SK.Y(26), row = m.rows[y];
      m.rows[y] = row.slice(0, 31) + (open ? 'gggg' : 'GGGG') + row.slice(35);
      if (SK.laneDue(flags)) m.triggers.push({ id: 'skLane', rect: [31, SK.Y(23), 4, 1], on: 'step', script: 'sk:lane' }); // (across the lane three squares short of the gate: the watch's word as the party comes up it -- laid only when he has one to say, so a walk up the lane is never stopped for nothing)
      return m;
    };
    SK.gateLay({});
  })();
  SK.WORDS.gatewatch = function (B) { var f = SK.flagsOf(B); return [SK.shutBy(f) ? SK.END.shutWatch : SK.gateOpen(f) ? SK.END.up : f.pyroSends1 ? SK.END.lift : SK.END.barred]; };
  // the floor laid again where the party stands, quietly (the bar up: the gate's squares open, its art raised) -- a scene's own cut, as the inn's wagon night's (M.go o.quiet)
  SK.relay = function* (B) { var t = B.roam.token; yield* M.go(B, D.roam.def.key, [t.x, t.y], B.roam.fw || [0, 1], null, null, { quiet: true }); };
  // Pyro's read of them: the lead's check, silent (the first game's EV.check, DC 10, flavour) -- a bench pins the die (SK.END_D20)
  SK.END_D20 = [];
  SK.endCheck = function (st, skill, ab, dc) {
    var C = D.counter, h = C && C.leadOf ? C.leadOf(st) : null, r = SK.END_D20.length ? SK.END_D20.shift() : D.roll('1d20').total, v = h && DS.R && DS.R.skill ? DS.R.skill(h, skill, ab) : 0, ok = r + v >= dc;
    if (D.house && D.house.trail) D.house.trail('check', 'PYRO AT THE VAULT DOORS: ' + (h ? h.name : 'the lead') + ' ' + skill + ' ' + r + '+' + v + ' vs ' + dc + (ok ? ', made' : ', missed'));
    return ok;
  };
  (function () {
    var C = D.counter; if (!C || !C.SCRIPTS) return;
    var Lx = function (k) { return [].concat(SK.L(k)); };
    // PYRO AT THE VAULT DOORS: the meeting, once; then his word that he will be at First Lamp
    C.SCRIPTS.pyro = function* (sc, B) {
      var st = sc.st || (B && C.state(B)) || { flags: SK.flagsOf(B), party: [], inv: [] }, f = st.flags || {};
      if (SK.shutBy(f)) { yield sc.say([SK.END.shutPyro], 'stern'); return; } // (the hard gates: Sólskaft shut to them)
      if (SK.musterDue(f)) { yield sc.say(Lx('deep.pyroToGate'), 'grave'); return; } // (the word from below come: to the gate, the first game's)
      if (f.pyroSends1) { yield sc.say([SK.END.after], 'attentive'); return; }
      yield sc.narr(Lx('deep.pyroSees'));
      yield sc.say(Lx('deep.pyroFirst'), 'welcoming');
      var a = yield sc.ask(Lx('deep.pyroReads'), ['LOOK HIM IN THE EYE', 'TAKE HIS HAND'], 'attentive');
      var ok = SK.endCheck(st, a === 0 ? 'Persuasion' : 'Athletics', a === 0 ? 'cha' : 'str', 10);
      yield sc.say(Lx(a === 0 ? (ok ? 'deep.pyroEyeYes' : 'deep.pyroEyeNo') : (ok ? 'deep.pyroGripYes' : 'deep.pyroGripNo')), ok ? 'welcoming' : 'grave');
      yield sc.say(SK.END.sends, 'grave');
      f.pyroSends1 = 1; f.provingWalk = 1; D.sfx('confirm');
      yield sc.say([SK.END.meet, SK.END.wait], 'stern');
      yield sc.say([SK.END.gateWord], 'attentive');
    };
    // THE GATE WATCH: his word by the flags; with the king's word come down, he lifts the bar, and the floor is laid again with the gate open
    if (C.VENDORS.gatewatch) C.VENDORS.gatewatch.script = 'skGatewatch';
    C.SCRIPTS.skGatewatch = function* (sc, B) {
      var f = sc.st.flags, was = SK.gateOpen(f);
      if (SK.musterDue(f)) yield* SK.muster(sc, B);
      else if (SK.liftDue(f)) { yield sc.say([SK.END.lift]); f.gateBarUp = 1; D.sfx('door'); yield sc.narr(Lx('deep.gateOpens')); }
      else { yield sc.say(SK.WORDS.gatewatch(B)); return; }
      sc.next = function* (B2) { SK.escortsIn(B2); if (!was && SK.gateOpen(SK.flagsOf(B2)) && D.roam.def && D.roam.def.key === SK.CART) yield* SK.relay(B2); };
    };
    // the muster, on the gate watch's screen: the season's line, then each who speaks stands top left or right on their own face (js/counter.js sc.by)
    SK.muster = function* (sc, B) {
      var f = sc.st.flags, W = SK.MUSTER;
      f.mustered = 1; f.gateBarUp = 1;
      yield sc.narr(Lx('deep.musterCome'));
      yield sc.by(W.ingrith, Lx('deep.ingrithAsk'), 'grave');
      yield sc.by(W.pyro, Lx('deep.pyroSends'), 'grave');
      if (f.noEscort) { yield sc.by(W.pyro, Lx('deep.musterAlone'), 'stern'); return; }
      yield sc.by(W.hedda, Lx('deep.heddaOrders'), 'command');
      yield sc.by(W.brann, Lx('deep.brannGo'), 'determined');
      f.escortsOut = 1; D.sfx('levelup');
      yield sc.narr(Lx('deep.guestsJoin'));
    };
  })();
  // THE GAME BEHIND THE WORDS (12-09, his note from the pane: "1 - default to game-as-dialog-background format, with exception for shops I guess?"): on Sólskaft's floors a talk
  // with anyone who keeps no shop opens on the open screen -- the floor as the camera has it, dimmed, under the words, the one speaking top right and the party's lead answering
  // (js/counter.js THE OPEN SCREEN; as Ásdís's offer, the inn's suppers, Papa Urtusk's) -- the king's meeting, the gate watch and the muster, Ketil, the folk at their jobs; a
  // shop (the quartermaster's shelves, the Copperbottom's) keeps its counter screen. Since his "3 default policy for all" (12-09) it is the house's default, not Sólskaft's alone:
  // js/counter.js C.talkOpen
  // the squares: the lane's step (the watch's word, when there is one to say), E on the barred gate with the king's word come (the same), the open road's far end
  var trigEnd0 = M.trigger;
  M.trigger = function* (B, trig, at) {
    var f = B.roam.flags, s = trig.script;
    if (s === 'sk:lane') { if (SK.laneDue(f)) yield* D.counter.talk(B, 'gatewatch'); return; }
    if (s === 'sk:door' && trig.door === 'cGate' && !SK.GATEOPEN && SK.laneDue(f)) { yield* D.counter.talk(B, 'gatewatch'); return; }
    if (s === 'sk:door' && trig.door === 'cGate' && SK.GATEOPEN && SK.roadGo()) { var g = SK.roadGo(); SK.lastSaid = 'THE HIGHWAY'; yield* M.go(B, g[0], [g[1], g[2]], g[3] || null); return; } // (the open gate's far end: down the road, SK.ROAD_GO)
    if (s === 'sk:niche' && SK.isAsmund(SK.NICHE[trig.niche])) { yield* SK.takeAsmund(B, trig); return; }
    yield* trigEnd0.apply(this, arguments);
  };
  // ASMUND'S HAMMER (the second hard gate): E on his niche, LEAVE IT or TAKE IT (the first game's S.niche asked the same); taken -- the dead's gear off a line not yet ended, no
  // warrant -- the garrison comes down Rekknar's stair for it, a fight on the funerary's own squares, and Sólskaft is shut to the party from then (SK.shutBy). The garrison: the
  // drill-sergeant and his four (data/foes.js drillsergeant, CR 3, and trooper, CR 1: 1500 XP, x2 for five, 3000 adjusted -- between medium 2400 and hard 3600 for four at 6,
  // the level the party leaves Sólskaft at -- DMG, not feel)
  SK.GARRISON_FIGHT = ['drillsergeant', 'trooper', 'trooper', 'trooper', 'trooper'];
  SK.isAsmund = function (n) { var fam = n && SK.BURIAL.FAM[n.wi]; return !!n && n.kind === 'gear' && !!fam && fam.id === 'asmund'; };
  SK.takeAsmund = function* (B, trig) {
    var R = D.roam, R0 = B.roam, f = R0.flags, n = SK.NICHE[trig.niche], line = SK.stone8(n.key8, [n.wi, n.ti, n.kind]);
    D.sfx('popup');
    if (f.asmundTaken) { B.card(R.wrap([line, SK.L('deep.asmundBare')]), 360); yield 20; return; }
    var a = yield { prompt: { who: R0.token, title: 'ASMUND\'S NICHE', lines: R.wrap([line, SK.L('deep.asmundGear')]), opts: [{ label: 'LEAVE IT', value: 0 }, { label: 'TAKE IT', value: 1 }] } };
    if (a !== 1) return;
    f.asmundTaken = 1; f.blasphemy = (f.blasphemy || 0) + 1; R.give(B, 'asmundhammer', 1, 'Asmund\'s niche'); D.sfx('chest');
    B.card(R.wrap([SK.END.gearTake, SK.END.gearComes]), 300); yield 40;
    yield* SK.floorFight(B, 'garrison', { seats: SK.GARRISON_SEATS, minGap: 6, flag: 'asmundFought', line: SK.END.gearFight, how: 'down Rekknar\'s stair' }); // (on the funerary's own squares since 12-21: SK.floorFight)
  };
  // the vault doors from the plaza: shut to a party Sólskaft is shut to
  var fireEnd0 = T.fire;
  T.fire = function* (B, trig) {
    var why = trig && trig.id === 'vault:solskaft' && SK.shutBy(SK.flagsOf(B));
    if (why) { SK.lastSaid = 'shut'; D.sfx('error'); B.card(D.roam.wrap(SK.END.shutDoor[why]), 420); yield 20; return; }
    yield* fireEnd0.apply(this, arguments);
  };
  SK.BEATS.push(
    { id: 'pyrosends', key: 'solskaft', label: 'PYRO AT THE VAULT DOORS: "meet me at the first lamp"', note: 'A step inside the vault doors at ten in the morning, Pyro on the left. E on him: he turns, reads you (LOOK HIM IN THE EYE or TAKE HIS HAND), and sends the four down the road alone -- "Meet me at the first lamp." Then the cart level: the highway gate is barred till the gate watch has his word.', at: [18, 1], hour: 10 },
    { id: 'gatebar', key: 'solskaft_cart', label: 'THE BAR LIFTED: the gate watch, on the king\'s word', note: 'On the cart level\'s lane to the highway, Pyro\'s word given. Walk north up the lane: three squares short of the gate the gate watch has the king\'s word, puts his shoulder under the bar, and the gate goes up into the rock. Walk on through it to the road\'s dark end.', at: [32, 19], hour: 10, flags: { pyroSends1: 1, provingWalk: 1 } },
    { id: 'muster', key: 'solskaft_cart', label: 'THE MUSTER AT THE GATE: Ingrith\'s ask, Pyro sends Brann and Hedda', note: 'The word from below come (Third Lamp gone dark). Walk north up the lane to the gate: the season mustered, Ingrith\'s ask, Pyro sends Brann and Hedda with you as far as Third Lamp -- they walk in the party after.', at: [32, 19], hour: 10, flags: { pyroSends1: 1, provingWalk: 1, gateBarUp: 1, wordBelow: 1 } },
    { id: 'catwalk', key: 'solskaft_catwalk', label: 'THE CATWALK BEHIND THE FALLS: the garrison\'s way out onto the glass', note: 'Up the ladder from the garrison\'s way behind the falls: a wet ledge behind the show fall at the glass\'s height. Walk west along it: in its middle, the way out through the curtain onto the roof -- where the Skylights\' garrison comes out (12-09, his "ladder to a catwalk behind the falls at the glass level").', at: [22, 1], hour: 12 }, // (the catwalk's x the street's less 7 since 12-11)
    { id: 'asmund', key: 'solskaft_below', label: 'ASMUND\'S HAMMER: taken, and the garrison comes for it', note: 'On the funerary\'s west side by Asmund\'s wedge, at the base. E on the niche west of you: LEAVE IT or TAKE IT. Taken: the garrison comes down Rekknar\'s stair -- the drill-sergeant and his four -- and from then Sólskaft is shut to the party: the highway\'s bar stays down, and the vault doors stay shut from the plaza.', at: [15, 2], hour: 10, flags: { pyroSends1: 1, provingWalk: 1 } }
  );
})();

// ================================================================ THE NIGHT CREW AT GEIRMUND'S WEDGE, AND AUDUN'S DOOR-SHIELD (2026-12-10, the seat nightcrew-1210, started by the
// lanes desk of 12-10 on his "we'll see if we can get the night crew in after these seats are done", "build with night crew if we have usage after these seats" and "We'll build
// this stuff to main"). The first game's S.crew (first/js/deep.js, the night crew, spec §5.3) and its Burial's law (S.niche, EV.ingrithArrives) on the funerary's own squares,
// its words verbatim (content/text.json deep.crew*, deep.hask*, deep.viv*, deep.cut*, deep.ingrith*, deep.sack*, deep.shield*); the seat's own words are SK.CREW.WORDS
// (invented.json nightcrew-1210). Hask, Skell, a crewman and the wheelwright stand at Geirmund's wedge (the pried niches, the east side's top tier by the Warrens' stair),
// one lamp between them, till they are dealt with or paid; the catch springs on a step into the east hallway's south end or down the tier's walk toward them (crewMet), and
// a word with any of them after asks again. CHALLENGE THEM -- the fight, the story's four (data/fights.js crew: the wheelwright runs when Hask falls), won: crewDealt, the
// sack in the pack; VIVIAN KNOWS THEM (she walks with the party; once; Persuasion DC 13) -- they drop the sack and go up the stair (crewDealt, crewOwed); TAKE A CUT (once;
// Intimidation DC 15) -- 200 silver, renown -1, they go with the sack (crewCut); LEAVE. Dealt with, Ingrith comes down with the ledger: what it felt, the warrant that
// releases Audun's shield (warrantShield), the sack's going back "by you". Paid, she comes and withholds it. THE SACK'S GATE: E on the pried niche with the sack -- PUT IT
// BACK (sackReturned) or KEEP IT (sackKept: the mail, the hammer and the ring in the pack, and Sólskaft shut to the party -- SK.shutBy, his "if we let them keep it, they
// can equip the weapons but Solskaft never opens to them"). THE DOOR-SHIELD: Audun's niche gives it once the warrant is given (shieldTaken), and asks to put it on Lymen
(function () {
  var D = window.D16, DS = window.DS, M = D.mines, T = D.town, SK = D.solskaft; if (!SK || !M || !T) return;
  var Y = function (r) { return SK.Y(r); };
  var Lt = function (k, o) { return D.counter && D.counter.L ? D.counter.L(k, o) : k; }, Lx = function (k, o) { return [].concat(Lt(k, o)); };
  SK.CREW = {
    IDS: ['hask', 'crewA', 'crewSkell', 'wheelwright'],                                             // (talk ids: the first game's npcs, Skell the second game's fourth -- data/fights.js crew)
    KIND: { hask: 'hask', crewA: 'crewman', crewSkell: 'skell', wheelwright: 'wheelwright' },         // (their figures: data/foes.js, each kind's own sheet)
    AT: { hask: [28, 5], crewA: [28, 4], crewSkell: [28, 3], wheelwright: [28, 2] },                 // (x, r: on the top tier's walk, before Geirmund's pried niches at x 29; the wheelwright nearest the stair)
    CATCH: [[30, 2, 3, 5], [28, 6, 1, 3]],                                                           // ([x, r0, w, h]: the east hallway's south end, and the tier's walk coming down to them)
    LAMP: [28, 4],
    CAM: [28, 3.5, 2],                                                                                   // (where the view goes for the catch: the middle of the four, held two squares low so the words' box is over them and not on them)
    D20: [],                                                                                          // (a bench pins the dice: SK.crewCheck)
    WHO: { hask: { name: 'Hask', sheet: 'pt_hask', side: 'right' }, vivian: { name: 'Vivian', sheet: 'pt_vivian', side: 'left' },
      ingrith: { name: 'Ingrith Scalebeam', sheet: 'pt_ingrith', side: 'right' } },
    WORDS: {
      fight: 'THE NIGHT CREW, at Geirmund\'s wedge: Hask and Skell with their pry-bars, a crewman, and the wheelwright by the lamp.',
      cutGone: 'The four of them shoulder the sack and go up the Warrens\' stair. The slabs stay where they left them.',
      keep: ['You keep them: the mail, the hammer, the ring.', 'The niches stay open behind you. The stone has their names on it, and nothing else now.'],
      offerShield: 'Put it on {name}?'
    },
    KEEP: ['chainshirt', 'warhammer', 'svalaring']                                                    // (KEEP IT: the sack's three as the pack's own -- Thora's mail a chain shirt, Ari's hammer a warhammer, Svala's ring)
  };
  Object.keys(SK.CREW.KIND).forEach(function (id) { T.KIND['nc_' + id] = SK.CREW.KIND[id]; });
  SK.JOB.crewSkell = 'Skell';
  SK.crewHere = function (f) { f = f || {}; return !f.crewDealt && !f.crewCut; };
  SK.isCrew = function (id) { return SK.CREW.IDS.indexOf(id) >= 0; };
  // the funerary laid with them on it, the catch's squares and their lamp, while they are there
  var bmapN0 = SK.bmap;
  SK.bmap = M.FLOORS[SK.BELOW].map = function (hour, flags) {
    var m = bmapN0.apply(this, arguments), f = flags || {}, CR = SK.CREW;
    if (!SK.crewHere(f)) return m;
    CR.IDS.forEach(function (id) { var q = CR.AT[id]; m.npcs.push({ id: id, x: q[0], y: Y(q[1]), look: 'nc_' + id, dir: 'right' }); });
    m.lights.push({ id: 'ncLamp', kind: 'map', x: CR.LAMP[0], y: Y(CR.LAMP[1]), bright: 5, dim: 15, color: 'fire', flame: true, seep: true });
    if (!f.crewMet) CR.CATCH.forEach(function (c, i) { m.triggers.push({ id: 'ncCatch' + i, rect: [c[0], Y(c[1] + c[3] - 1), c[2], c[3]], on: 'step', script: 'sk:crew' }); });
    return m;
  };
  // a check the scene rolls for one of them (the first game's EV.check, flavour): a bench pins the die
  SK.crewCheck = function (h, skill, ab, dc) {
    var r = SK.CREW.D20.length ? SK.CREW.D20.shift() : D.roll('1d20').total, v = h && DS.R && DS.R.skill ? DS.R.skill(h, skill, ab) : 0, ok = r + v >= dc;
    if (D.house && D.house.trail) D.house.trail('check', 'THE NIGHT CREW: ' + (h ? h.name : 'the lead') + ' ' + skill + ' ' + r + '+' + v + ' vs ' + dc + (ok ? ', made' : ', missed'));
    return ok;
  };
  // a scene on the open screen, the funerary under the words (js/highway.js HW.scene's way; his "default policy for all", 12-09)
  SK.scene = function* (B, what, fn) {
    var res = {}, C = D.counter;
    var sc = new C.Counter(B, { id: 'skscene', name: what.name, place: 'Sólskaft', what: what.what || '', room: true, open: true, bg: C.floorShot ? C.floorShot(B) : null, script: function (s) { return fn(s, res); } });
    SK.sceneLast = sc; D.push(sc); while (!sc.done) yield 1;
    return res;
  };
  SK.crewGone = function (B, lampStays) { // (off the floor: their figures, their words and the catch)
    var R = D.roam, src = R.def && R.def.src8;
    B.units = B.units.filter(function (u) { return !(typeof u.npc === 'string' && SK.isCrew(u.npc)); });
    if (src) src.triggers = src.triggers.filter(function (t) { return !(t.town === 'talk' && SK.isCrew(t.npc)) && !/^ncCatch/.test(t.id || ''); });
    if (!lampStays && R.def && R.def.ownLights) R.def.ownLights = R.def.ownLights.filter(function (l) { return l.id !== 'ncLamp'; });
    D.grid.setup(B.map, B.units);
  };
  SK.renownDown = function () { var H = D.house, C = D.counter; if (H && H.playing && H.cur) H.cur.renown = Math.max(0, (H.cur.renown || 0) - 1); else if (C) C.testRenown = Math.max(0, (C.testRenown || 0) - 1); };
  // THE CATCH: Hask's word, and what the party does about it
  SK.crewScene = function* (B) {
    var R0 = B.roam, f = R0.flags, C = D.counter, CR = SK.CREW, W = CR.WHO; if (!SK.crewHere(f)) return;
    var st = C.state(B), up = function (h) { return h && !h.dead && h.hp > 0; };
    var viv = st.party.filter(function (h) { return (h.key || h.id) === 'vivian' && up(h); })[0], lead = C.leadOf ? C.leadOf(st) : st.party[0];
    var t = R0.token; B.units.forEach(function (u) { if (typeof u.npc === 'string' && SK.isCrew(u.npc)) u.facing = D.spr.facingFor(t.x - u.x, t.y - u.y); });
    yield* SK.camOn(B, SK.CREW.CAM); // (12-21, his "cam could move to the crew": the view goes to them, and the catch's words are over them)
    var r = yield* SK.scene(B, { name: 'Hask', what: 'at Geirmund\'s wedge' }, function* (sc, res) {
      if (!f.crewMet) { f.crewMet = 1; yield sc.narr(Lx('deep.crewCatch')); } else yield sc.narr(Lx('deep.crewAgain'));
      yield sc.by(W.hask, Lx('deep.haskSees'), 'sneer');
      while (true) {
        var opts = [['CHALLENGE THEM', 'fight']];
        if (viv && !f.vivTried) opts.push(['VIVIAN KNOWS THEM', 'viv']);
        if (!f.cutTried) opts.push(['TAKE A CUT', 'cut']);
        opts.push(['LEAVE', 'leave']);
        var a = yield sc.askBy(W.hask, Lx('deep.crewAsk'), opts.map(function (o) { return o[0]; }), 'menace');
        var pick = (opts[a] || opts[opts.length - 1])[1];
        if (pick === 'leave') { f.crewLeft = 1; yield sc.narr(Lx('deep.crewLeave')); res.go = 'leave'; return; }
        if (pick === 'viv') { // (the candle-girl carries the crews' maps; they know her face -- CANON, wiki/vivian.md)
          f.vivTried = 1;
          yield sc.by(W.vivian, Lx('deep.vivSteps'), 'attentive');
          if (SK.crewCheck(viv, 'Persuasion', 'cha', 13)) { yield sc.narr(Lx('deep.vivWins')); f.crewDealt = 1; f.crewOwed = 1; res.go = 'viv'; return; }
          yield sc.by(W.hask, Lx('deep.vivFails'), 'laugh'); pick = 'fight';
        }
        if (pick === 'cut') {
          f.cutTried = 1;
          yield sc.narr(Lx('deep.cutName'));
          if (SK.crewCheck(lead, 'Intimidation', 'cha', 15)) {
            st.silver(200); D.sfx('coin');
            yield sc.by(W.hask, Lx('deep.cutTaken'), 'dismissive');
            f.crewCut = 1; SK.renownDown();
            yield sc.narr(Lx('g.foundSilver', { n: 200 }).concat(Lx('deep.renownDown'), [CR.WORDS.cutGone]));
            res.go = 'cut'; return;
          }
          yield sc.by(W.hask, Lx('deep.cutFails'), 'laugh');
          continue;
        }
        if (pick === 'fight') { yield sc.narr(Lx('deep.crewFight')); res.go = 'fight'; return; }
      }
    });
    SK.crewLast = { go: r.go };
    if (r.go === 'leave') { yield* SK.camOn(B, null); return; }
    if (r.go === 'viv') { SK.crewGone(B); yield* SK.crewAfter(B, { sack: true }); yield* SK.camOn(B, null); return; }
    if (r.go === 'cut') { SK.crewGone(B); yield* SK.ingrithDown(B, true); yield* SK.camOn(B, null); return; }
    // the fight: on the funerary's own squares (12-21, his "this should be a roam fight, climbing up stones maybe" -- SK.floorFight), the story's four where they stood, by their
    // own lamp; the wheelwright runs when Hask falls (data/foes.js bolts). Won, now or after a getaway and a chase: the sack and Ingrith (R.engage, below)
    SK.crewGone(B, true); f.wheelwrightRan = 0; R0.lastOutcome = null;
    var CS = SK.CREW, F0 = D.fight && D.fight('crew');
    yield* SK.floorFight(B, 'crew', { seats: CS.IDS.map(function (id) { return [CS.KIND[id]].concat(CS.AT[id]); }), minGap: 2, flag: 'crewDealt', line: CS.WORDS.fight, how: 'at Geirmund\'s wedge', music: F0 && F0.music });
    SK.crewLast.out = R0.lastOutcome;
  };
  // dealt with: the sack in the pack, and Ingrith down with the ledger
  SK.crewAfter = function* (B, o) {
    var R = D.roam, f = B.roam.flags, items = DS.DATA.items || {};
    R.give(B, 'crewsack', 1, 'the night crew'); D.sfx('chest');
    var first = o.fought ? Lx(f.wheelwrightRan ? 'deep.crewDownRan' : 'deep.crewDown') : Lx('deep.sackDropped');
    B.card(R.wrap(first.concat(Lx('g.got', { item: (items.crewsack || {}).name || 'the sack' }))), 300); yield 30;
    yield* SK.ingrithDown(B, false);
  };
  SK.packHas = function (B, id) { return (B.inv || []).some(function (x) { return x.id === id && x.n > 0; }); };
  SK.packTake = function (B, id) { var s = (B.inv || []).filter(function (x) { return x.id === id; })[0]; if (!s) return false; s.n -= 1; if (s.n <= 0) B.inv.splice(B.inv.indexOf(s), 1); return true; };
  // THE CLERIC COMES DOWN (the first game's EV.ingrithArrives, its words verbatim; on the open screen, her figure not walked in): the ledger felt it; dealt with, the warrant
  // for Audun's shield and the sack's going back by your hand; paid, the line withheld
  SK.ingrithDown = function* (B, cut) {
    var f = B.roam.flags, W = SK.CREW.WHO.ingrith, sack = SK.packHas(B, 'crewsack');
    yield* SK.scene(B, { name: 'Ingrith Scalebeam', what: 'at Geirmund\'s wedge' }, function* (sc) {
      yield sc.narr(Lx('deep.ingrithLamp'));
      yield sc.narr(Lx('deep.ingrithCome'));
      yield sc.by(W, Lx('deep.ingrithLedger'), 'grave');
      if (cut) { yield sc.by(W, Lx('deep.ingrithWithheld'), 'skeptical'); return; }
      yield sc.by(W, Lx('deep.ingrithStopped'), 'attentive');
      yield sc.by(W, Lx('deep.ingrithWarrant'), 'grave'); f.warrantShield = 1;
      if (sack) yield sc.by(W, Lx('deep.ingrithSack'), 'attentive');
    });
  };
  // THE PRIED NICHE, with the sack: PUT IT BACK or KEEP IT (the sack's gate)
  SK.priedNiche = function* (B) {
    var R = D.roam, R0 = B.roam, f = R0.flags, items = DS.DATA.items || {};
    if (f.sackReturned) { B.card(R.wrap(Lx('deep.geirmundNames').concat(Lx('deep.sackRests'))), 300); yield 20; return true; }
    if (!SK.packHas(B, 'crewsack') || f.sackKept) return false;
    D.sfx('popup');
    var a = yield { prompt: { who: R0.token, title: 'GEIRMUND\'S WEDGE', lines: R.wrap(Lx('deep.priedNiche').concat(Lx('deep.sackAsk'))), opts: [{ label: 'PUT IT BACK', value: 0 }, { label: 'KEEP IT', value: 1 }, { label: 'NOT NOW', value: 2 }] } };
    if (a === 0) { SK.packTake(B, 'crewsack'); f.sackReturned = 1; D.sfx('confirm'); B.card(R.wrap(Lx('deep.sackBack')), 360); yield 20; return true; }
    if (a === 1) {
      SK.packTake(B, 'crewsack'); f.sackKept = 1; D.sfx('chest');
      SK.CREW.KEEP.forEach(function (id) { R.give(B, id, 1, 'the crew\'s sack'); });
      B.card(R.wrap(SK.CREW.WORDS.keep.concat(SK.CREW.KEEP.map(function (id) { return Lt('g.got', { item: (items[id] || {}).name || id }); }))), 360); yield 20; return true;
    }
    return true;
  };
  // AUDUN'S NICHE: the Door-Shield, released by the warrant (words only without it, as since 11-16)
  SK.isAudun = function (n) { var fam = n && SK.BURIAL.FAM[n.wi]; return !!n && n.kind === 'gear' && !!fam && fam.id === 'audun'; };
  SK.shieldBearer = function (B) {
    var R = DS.R, it = (DS.DATA.items || {}).doorshield, hs = (B.roam.members || []).map(function (u) { return u.src; }).filter(function (h) { return h && h.equip && !h.guest && !h.dead; });
    var ok = function (h) { var w = R && R.weaponOf ? R.weaponOf(h) : null; return (!R || !R.canEquip || R.canEquip(h, it)) && !(w && w.weapon && (w.weapon.props || []).indexOf('two-handed') >= 0); };
    return hs.filter(function (h) { return (h.key || h.id) === 'lymen' && ok(h); })[0] || hs.filter(ok)[0] || null;
  };
  SK.audunNiche = function* (B, n) {
    var R = D.roam, R0 = B.roam, f = R0.flags, line = SK.stone8(n.key8, [n.wi, n.ti, n.kind]), it = (DS.DATA.items || {}).doorshield || { name: 'Door-Shield' };
    if (f.shieldTaken) { B.card(R.wrap([line].concat(Lx('deep.shieldGone'))), 300); yield 20; return true; }
    // THE SACK-KEEPERS TAKE IT TOO (12-10, his word to the desk on the seat's lean 4: "feels like we should allow it if they 'keep the sack' - but maybe trigger fight with
    // ingrith?", then "yeah, keep it simple - for most players its a reload", and "i remember typing about letting those that kept the sack take the shield"): a party that kept
    // the crew's sack (sackKept) may lift the shield off him with no warrant -- LEAVE IT or TAKE IT on the stone line, as the first game asked (S.niche, deep.shieldSeen,
    // deep.tookIt); nothing more comes of it than the sack already brought (Sólskaft shut, SK.shutBy). Anyone else: words only till the warrant
    if (!f.warrantShield && f.sackKept) {
      D.sfx('popup');
      var b = yield { prompt: { who: R0.token, title: 'AUDUN\'S NICHE', lines: R.wrap([line].concat(Lx('deep.shieldSeen'))), opts: [{ label: 'LEAVE IT', value: 0 }, { label: 'TAKE IT', value: 1 }] } };
      if (b !== 1) return true;
      f.shieldTaken = 1; f.blasphemy = (f.blasphemy || 0) + 1; R.give(B, 'doorshield', 1, 'Audun\'s niche, with no warrant'); D.sfx('chest');
      B.card(R.wrap(Lx('deep.tookIt').concat(Lx('g.got', { item: it.name }))), 360); yield 30;
    } else {
      if (!f.warrantShield) return false;
      f.shieldTaken = 1; R.give(B, 'doorshield', 1, 'Audun\'s niche, by the ledger\'s warrant'); D.sfx('chest');
      B.card(R.wrap([line].concat(Lx('deep.shieldWarrant'), Lx('g.got', { item: it.name }))), 360); yield 30;
    }
    var h = SK.shieldBearer(B); if (!h) return true;
    var a = yield { prompt: { who: R0.token, title: 'THE DOOR-SHIELD', lines: R.wrap([SK.CREW.WORDS.offerShield.split('{name}').join(h.name)]), opts: [{ label: 'YES', value: 0 }, { label: 'NO', value: 1 }] } };
    if (a !== 0) return true;
    if (h.equip.shield) R.addPack(B, h.equip.shield, 1);
    SK.packTake(B, 'doorshield'); h.equip.shield = 'doorshield'; D.sfx('confirm');
    if (R.regear) R.regear(B);
    return true;
  };
  // the squares and the words: the catch's step, a word with one of them, the two niches
  var trigN0 = M.trigger;
  M.trigger = function* (B, trig, at) {
    var s = trig.script;
    if (s === 'sk:crew') { if (SK.crewHere(B.roam.flags) && !B.roam.flags.crewMet) yield* SK.crewScene(B); return; }
    if (s === 'sk:niche') {
      var n = SK.NICHE[trig.niche];
      if (n && n.kind === 'pried' && (yield* SK.priedNiche(B))) return;
      if (SK.isAudun(n) && (yield* SK.audunNiche(B, n))) return;
    }
    yield* trigN0.apply(this, arguments);
  };
  var fireN0 = T.fire;
  T.fire = function* (B, trig) {
    var def = D.roam.def;
    if (def && def.key === SK.BELOW && trig.town === 'talk' && SK.isCrew(trig.npc)) { yield* SK.crewScene(B); return; }
    yield* fireN0.apply(this, arguments);
  };
  SK.BEATS.push(
    { id: 'nightcrew', key: 'solskaft_below', label: 'THE NIGHT CREW: Hask and his four at Geirmund\'s wedge', note: 'In the funerary\'s east hallway, at the night\'s second hour. Walk south toward the Warrens\' stair: the crew at Geirmund\'s pried niches, Hask\'s word, and CHALLENGE THEM, VIVIAN KNOWS THEM, TAKE A CUT or LEAVE.', at: [31, 9], hour: 2 },
    { id: 'doorshield', key: 'solskaft_below', label: 'THE DOOR-SHIELD: Audun\'s niche, by the ledger\'s warrant', note: 'On the east side\'s base tier by Audun\'s wedge, the crew dealt with and Ingrith\'s warrant given. E on the niche west of you: the shield off his chest, and the ask to put it on Lymen.', at: [24, 6], hour: 10, flags: { crewMet: 1, crewDealt: 1, warrantShield: 1 } },
    { id: 'shieldkept', key: 'solskaft_below', label: 'THE DOOR-SHIELD, THE SACK KEPT: taken with no warrant', note: 'The crew dealt with and their sack kept, no warrant given. E on Audun\'s niche west of you: LEAVE IT or TAKE IT -- taken, the first game\'s words, and the ask to put it on Lymen; Sólskaft already shut by the sack (12-10, his "letting those that kept the sack take the shield").', at: [24, 6], hour: 10, flags: { crewMet: 1, crewDealt: 1, sackKept: 1 } }
  );
})();

// ================================================================ THE FUNERARY'S FIGHTS ON ITS OWN FLOOR, ITS TOMBS CLIMBED, ITS NICHES UNDER THE MOUSE (2026-12-21, the seat
// solskaft-1221, on his ear file of 12-22 0236Z: "yes - but why is the garrison's fight not a roam-fight?"; "cam could move to the crew", "this should be a roam fight, climbing
// up stones maybe"; "I don't know that I could find it - see how weird the click to move was working as well"). THE FIGHTS: the garrison down Rekknar's stair for Asmund's hammer
// and the night crew at Geirmund's wedge were pulled onto a field cut from the floor (js/mines.js M.fieldFight); they are fought where the party stands now, as the Gulch's lad
// and the road's squad are (M.inPlace). THE TOMBS: a niche row is a wall to the walk, drawn as a slab a little over the tier behind it; while a fight is on, the slabs are ground:
// up onto one, ten feet of movement (difficult ground), and over it to the next tier. The dead's rows are 2-18 of the tiers. After it they are walls again, and anyone left on one
// steps down. THE CLICK: since 12-19 a niche answered a click on a wall's face, 52 px of it, from the edge in front -- but the slabs are cut to the knee, so those 52 px were the
// slab behind, the walk behind that, and more: a click on Audun's slab, or by it, took a niche a tier up and walked the party there. A niche is clicked by what is drawn of it
// now, reached from the nearest square beside it, and named under the mouse
(function () {
  var D = window.D16, SK = D.solskaft, M = D.mines, R = D.roam, G = D.grid; if (!SK || !M || !R) return;
  var Y = function (r) { return SK.Y(r); };

  // ---------------------------------------------------------------- the tombs, stood on for a fight
  SK.TOMBS = [[8, 2, 14, 18], [23, 2, 29, 18]]; // ([x0, r0, x1, r1]: the two flights of tiers between the hallways and the chamber)
  SK.tombSquares = function (m) {
    var out = []; SK.TOMBS.forEach(function (b) { for (var x = b[0]; x <= b[2]; x++) for (var r = b[1]; r <= b[3]; r++) { var s = m.at(x, Y(r)); if (s && (s.perch || (!s.open && s.rock === 'near'))) out.push(s); } });
    return out;
  };
  SK.tombs = function (B, on) {
    var m = B.map, def = m && m.def; if (!def || !m.sq || !!m.tombsOn === !!on) return 0;
    var list = SK.tombSquares(m), tops = list.map(function (s) { return D.iso.stubTop(m, s); });
    list.forEach(function (s, i) {
      if (on) { s.perch = { gz: s.gz, difficult: s.difficult }; s.open = s.walk = s.difficult = true; s.gz = tops[i]; }
      else { s.gz = s.perch.gz; s.difficult = s.perch.difficult; s.open = s.walk = false; delete s.perch; }
    });
    m.tombsOn = !!on; if (on) { m.climb0 = def.climb; def.climb = 2; } else if (m.climb0 == null) delete def.climb; else def.climb = m.climb0; // (`climb`: from the tier below, a slab is over one step)
    m.tallK = null; m.loZ = null; m.occKey = null; G.setup(m, B.units); B.cache = null;
    return list.length;
  };
  // the fight over: anyone still up on a slab down to the nearest square beside it (the party by a step, seen)
  SK.offTombs = function* (B) {
    var m = B.map, R0 = B.roam; if (!m || !m.tombsOn) return;
    var spot = function (u) {
      for (var k = 1; k <= 3; k++) { var best = null, bd = 1e9; for (var dy = -k; dy <= k; dy++) for (var dx = -k; dx <= k; dx++) { var s = m.at(u.x + dx, u.y + dy); if (!s || !s.open || s.perch || !G.canStand(u, s.x, s.y)) continue; var d = Math.abs(dx) + Math.abs(dy) + Math.abs(s.gz - m.gz(u.x, u.y)) / 100; if (d < bd) { bd = d; best = [s.x, s.y]; } } if (best) return best; }
      return null;
    };
    var ups = B.units.filter(function (u) { var s = m.at(u.x, u.y); return s && s.perch; });
    for (var i = 0; i < ups.length; i++) { var u = ups[i], q = spot(u); if (!q) continue; if (u === R0.token) { yield* R.step(B, u, q); u.anim = 'idle'; u.animT = B.t; } else { u.x = q[0]; u.y = q[1]; u.tween = null; } }
  };

  // ---------------------------------------------------------------- a set fight on the funerary's squares: `seats` [kind, x, r] each
  SK.GARRISON_SEATS = [['drillsergeant', 7, 10], ['trooper', 9, 10], ['trooper', 8, 10], ['trooper', 7, 11], ['trooper', 7, 9]]; // (off the stair's foot, 7,12, and onto the head of the hallway's stair to the bier, eight squares or more from Asmund's niche)
  SK.floorFight = function* (B, why, o) {
    var Gu = D.gulch, spec = o.seats.map(function (s) { return [s[0], s[1], Y(s[2])]; });
    var set = { list: spec.map(function (s) { return s[0]; }), at: [spec[0][1], spec[0][2]], flag: o.flag, line: o.line, how: o.how, music: o.music,
      place: function (B2, placed) { if (Gu && Gu.placeOn) Gu.placeOn(B2, placed, spec, o.minGap); set.placed = placed.map(function (u) { return u.kind + '@' + u.x + ',' + SK.Y(u.y); }); },
      onSpill: function (B2) { if (Gu && Gu.seatOn) set.opening = Gu.seatOn(B2, spec, o.minGap); } };
    SK.floorLast = set;
    yield* M.inPlace(B, 'sk' + why, set);
  };
  // every fight on this floor, a chase after a getaway too: the tombs ground from the spill to the gather's end; the crew's won, the sack and Ingrith
  var engage0 = R.engage;
  R.engage = function* (B, grp, lurk, why) {
    if (!R.def || R.def.key !== SK.BELOW || !grp) { yield* engage0.apply(this, arguments); return; }
    var f = B.roam.flags, dealt0 = f.crewDealt, foes = (grp.foes || []).slice(), spill0 = grp.onSpill;
    grp.onSpill = function (B2) { SK.tombs(B2, true); if (spill0) spill0.apply(this, arguments); };
    try { yield* engage0.apply(this, arguments); yield* SK.offTombs(B); } finally { SK.tombs(B, false); }
    if (foes.some(function (u) { return u.kind === 'wheelwright' && u.fled; })) f.wheelwrightRan = 1;
    if (!dealt0 && f.crewDealt && B.roam.mode !== 'over') { SK.crewGone(B); yield* SK.crewAfter(B, { sack: true, fought: true }); }
  };

  // ---------------------------------------------------------------- the view on someone else for a scene, and back to the party (null)
  SK.camOn = function* (B, at) {
    var t = B.roam.token, m = B.map, dn = (at && at[2]) || 0, q = at ? { gx: at[0] - dn, gy: SK.H - 1 - at[1] - dn, gz: m.gz(Math.round(at[0]), Y(Math.round(at[1]))) } : { gx: t.x, gy: t.y, gz: m.gz(t.x, t.y) };
    if (B.camTo) yield* B.camTo(q, D.iso.zoom, 24); if (D.ui && D.ui.clampCam) D.ui.clampCam();
    SK.camLast = at ? at.slice() : null;
  };

  // ---------------------------------------------------------------- the niches under the mouse: a slab by its drawn top and faces, the front-most thing at the point
  SK.nicheClick = function (B, sx, sy) {
    var iso = D.iso, m = iso.map, trigs = (R.def && R.def.src8 && R.def.src8.triggers) || [], z = iso.inWorld ? 1 : iso.zoom, hw = iso.TW / 2 * z, hh = iso.TH / 2 * z, best = null;
    trigs.forEach(function (tr) {
      if (tr.script !== 'sk:niche') return; var s = m.at(tr.rect[0], tr.rect[1]); if (!s || s.open) return;
      var c = iso.center(s.x, s.y, 0), p = iso.toScreen(c.x, c.y), k = 1 - Math.abs(sx + 0.5 - p.x) / hw; if (k < 0) return;
      var foot = [[1, 0], [0, 1]].map(function (d) { var n = m.at(s.x + d[0], s.y + d[1]); return n && n.open ? n.gz : null; }).filter(function (v) { return v != null; });
      var top = iso.stubTop(m, s), low = foot.length ? Math.min.apply(null, foot) : top, y = sy + 0.5;
      if (y < p.y - top * z - hh * k || y > p.y - low * z + hh * k) return;
      if (!best || s.x + s.y > best.s.x + best.s.y) best = { tr: tr, s: s };
    });
    if (!best) return null;
    var fl = iso.pick(sx, sy, null); if (fl && fl.x + fl.y > best.s.x + best.s.y) return null; // (the floor in front of it, drawn over it)
    var t = B.roam.token, sq = null, bl = Infinity;
    [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(function (d) {
      var n = m.at(best.s.x + d[0], best.s.y + d[1]); if (!n || !n.open || n.walk === false) return;
      var l = t.x === n.x && t.y === n.y ? 0 : (R.walkRoute(t, [n.x, n.y]) || { length: 9999 }).length; if (l < bl) { bl = l; sq = [n.x, n.y]; }
    });
    return sq ? { trig: best.tr, sq: sq, steps: bl } : null;
  };
  // E ON THE NICHE BESIDE THE PARTY: the squares round it were asked corner first, so stood square on to Audun's shield (24, r6, the card's own door) E read the niche a square north
  // of his, of his line, and at Asmund's hammer the one north of it. On this floor: what it faces, then the niche that holds something, then the four sides, then the corners
  var use0 = R.useNear;
  R.useNear = function (B) {
    var R0 = B.roam, t = R0 && R0.token; if (!t || !R.def || R.def.key !== SK.BELOW) return use0.apply(this, arguments);
    var at = function (d) { var x = t.x + d[0], y = t.y + d[1], tr = R.useAt(B, x, y); return tr ? { trig: tr, sq: [x, y] } : null; }, f = at(R0.fw); if (f && !(R0.fw[0] && R0.fw[1])) return f;
    var four = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(at).filter(Boolean), kindOf = function (h) { var n = h.trig.niche && SK.NICHE[h.trig.niche]; return !!n && (n.kind === 'gear' || n.kind === 'pried'); };
    return four.filter(kindOf)[0] || f || four[0] || use0.apply(this, arguments);
  };
  // each niche by whose it is: under the mouse, and on the foot line's E (js/roam.js R.USE_NAME)
  SK.nicheName = function (n) {
    var fam = n && SK.BURIAL.FAM[n.wi], nm = fam && fam.name.charAt(0) + fam.name.slice(1).toLowerCase(); if (!fam) return 'the eighth place';
    return n.kind === 'gear' ? nm + '\'s niche' + (fam.title ? ', the ' + fam.title : '') : n.kind === 'pried' ? 'a pried niche of ' + nm + '\'s line' : 'a niche of ' + nm + '\'s line';
  };
  Object.keys(SK.NICHE).forEach(function (k) { if (R.USE_NAME) R.USE_NAME['niche' + k.replace(',', '_')] = SK.nicheName(SK.NICHE[k]); });
  var map0 = SK.bmap;
  SK.bmap = M.FLOORS[SK.BELOW].map = function () { var m = map0.apply(this, arguments); m.triggers.forEach(function (t) { if (t.script === 'sk:niche') { t.label = SK.nicheName(SK.NICHE[t.niche]); if (R.USE_NAME) R.USE_NAME[t.id] = t.label; } }); return m; };
  var floor0 = M.floor;
  M.floor = function (key) { var def = floor0.apply(this, arguments); if (key === SK.BELOW && def) def.pickFront = true; return def; }; // (a click means the square the eye sees, on a floor of tiers: js/roam.js R.pickZ)
  // the mouse on a niche: the slab ringed, the way to it, its name -- where the walk's ring marked the floor hidden behind it
  var hover0 = R.hoverMarks;
  R.hoverMarks = function (c, B) {
    var R0 = B.roam, xy = R0.hoverXY, t = R0.token, iso = D.iso;
    if (!R.def || R.def.key !== SK.BELOW || !xy || B.req || B.menu || (R0.path && R0.path.length)) return hover0.apply(this, arguments);
    var hk = xy.join() + '|' + t.x + ',' + t.y + '|' + iso.cam.x + ',' + iso.cam.y + '|' + iso.zoom, h = R0.nicheHover;
    if (!h || h.key !== hk) h = R0.nicheHover = { key: hk, hit: SK.nicheClick(B, xy[0], xy[1]) };
    if (!h.hit) return hover0.apply(this, arguments);
    var s = B.map.at(h.hit.trig.rect[0], h.hit.trig.rect[1]), ok = h.hit.steps * 5 <= R.clickFt(), col = ok ? 'rgba(232,208,112,0.95)' : 'rgba(160,160,170,0.85)', top = iso.stubTop(B.map, s);
    if (ok && h.hit.steps) (R.walkRoute(t, h.hit.sq) || []).forEach(function (q) { iso.rhombus(c, q[0], q[1], G.map.gz(q[0], q[1]), 11); c.fillStyle = 'rgba(232,208,112,0.45)'; c.fill(); });
    iso.rhombus(c, s.x, s.y, top, 2); c.strokeStyle = col; c.lineWidth = 1.5; c.stroke(); c.lineWidth = 1;
    var p = iso.center(s.x, s.y, top), q = iso.toScreen(p.x, p.y), nm = SK.nicheName(SK.NICHE[h.hit.trig.niche]), w = D.textWidth(nm) + 8, x = Math.round(Math.max(2, Math.min(D.W - w - 2, q.x - w / 2))), y = Math.round(Math.max(14, q.y - 34 * (iso.zoom || 1)));
    c.fillStyle = 'rgba(10,8,16,.86)'; c.fillRect(x, y, w, 12); D.text(c, nm, x + 4, y + 2, ok ? '#f8d878' : '#b8b8c8');
  };

  // ---------------------------------------------------------------- AUDUN'S SHIELD SEEN: the east tiers' niches open toward the bier, away from the eye, so nothing on the screen said
  // which slab was his. His shield (the art desk's, off niche_gear_shield_y in skfun_p1) lies on it, till it is taken
  SK.SHIELD_AT = [23, 6];
  SK.pic.audunShield = function () {
    var A = SK.art, src = A && A.cell && A.cell('niche_gear_shield_y'), cv = document.createElement('canvas'); cv.width = 24; cv.height = 24; var cx = cv.getContext('2d'); if (!src || !src.canvas) return { canvas: cv, ax: 12, ay: 20, wait: true };
    cx.save(); cx.beginPath(); cx.ellipse(12, 12, 7.6, 8.8, 0.35, 0, 7); cx.clip(); cx.imageSmoothingEnabled = false; cx.drawImage(src.canvas, 4, 29, 24, 24, 0, 0, 24, 24); cx.restore();
    return { canvas: cv, ax: 12, ay: 19 };
  };
  SK.drawShield = function (ctx, B, lit) {
    var s = B.map.at(SK.SHIELD_AT[0], Y(SK.SHIELD_AT[1])), pic = SK.shieldPic; if (!s) return;
    if (!pic || pic.wait) pic = SK.shieldPic = SK.pic.audunShield();
    var iso = D.iso, z = iso.inWorld ? 1 : iso.zoom, c = iso.center(s.x, s.y, iso.stubTop(B.map, s)), p = iso.toScreen(c.x, c.y);
    ctx.save(); ctx.imageSmoothingEnabled = false; if (lit != null) ctx.globalAlpha = lit;
    ctx.drawImage(pic.canvas, Math.round(p.x - pic.ax * z), Math.round(p.y - pic.ay * z), 24 * z, 24 * z);
    var k = (B.t % 150) / 24; if (lit != null && k < 1) { ctx.globalAlpha = Math.sin(k * Math.PI); ctx.fillStyle = '#f4f8ff'; var gx = Math.round(p.x + 3 * z), gy = Math.round(p.y - 13 * z); ctx.fillRect(gx - 2, gy, 5, 1); ctx.fillRect(gx, gy - 2, 1, 5); } // (the truesilver rim, catching what light there is)
    ctx.restore();
  };
  SK.shieldThere = function (B) { return !!(B && B.roam && B.map && R.def && R.def.key === SK.BELOW && !(B.roam.flags || {}).shieldTaken); };
  var props0 = D.walls && D.walls.props;
  if (props0) D.walls.props = function (B) {
    var out = props0.apply(this, arguments), s = SK.shieldThere(B) && B.map.at(SK.SHIELD_AT[0], Y(SK.SHIELD_AT[1])); if (!s) return out;
    out.push({ skShield: true, depth: s.x + s.y + 0.3, gz: D.iso.stubTop(B.map, s), layer: 1, draw: function (ctx) { SK.drawShield(ctx, B); } });
    return out;
  };
  // (a slab is a wall to the light, so what lies on it is drawn under the dark: on the walk his shield is laid again over it, plain within thirty feet of the party and a glimmer
  // farther off -- not while someone stands in front of it)
  var over0 = R.marksOver;
  R.marksOver = function (c, B) {
    if (SK.shieldThere(B) && B.roam.mode === 'walk') {
      var q = SK.SHIELD_AT, y = Y(q[1]), t = B.roam.token, d = Math.max(Math.abs(t.x - q[0]), Math.abs(t.y - y)), front = B.units.some(function (u) { var a = u.x - q[0], b = u.y - y; return a + b > 1 && a + b < 6 && Math.abs(a - b) <= 1; });
      if (!front) SK.drawShield(c, B, d <= 6 ? 0.9 : 0.4);
    }
    return over0.apply(this, arguments);
  };
})();
