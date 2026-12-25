/* DEEP16 -- THE COUNTER: a Silverton keeper's talking portrait, their words, and their shelves (10-21, the Winters seat, started by the lanes desk). Griz, to the
   desk: "There's a handful of vendor art in Fresh, start a seat to get Winters set up for giving the starter mission and doing sales"; of the sheets, 10-20: "Those
   are for the new silverton buy/sell etc. interfaces - can wait until 16 bit silverton map gets made" (it is made: js/town.js).

   The screen (C.Counter): the keeper's portrait on the left over a counter -- the art desk's waist-up sheets, cut by tools/portrait-sheet.py into deep16/art/pt_<id>
   (idle, the four dialogue stills, the work) -- their words on the right, and every choice a button: a click, or the arrows and E, X back (his aim for every second-
   game screen, 10-21: "playable by mouse only as well as our other options"). One screen for every keeper, driven by a script (a generator yielding sc.say, sc.ask,
   sc.shelves); a keeper whose sales come later gets the same screen with their words only.

   Ambrose Winters (C.winters): the first game's scene (js/events.js S.winters, S.wintersWork) on the grid -- WORK, THE SHELVES, LEAVE; Winters' Errands, the first
   game's opener (content/quests.json `errands`), its two errands walked to Androit and Casper Venn (their rooms) and to Mical and Brennan (their doors), each
   person's own first-game words (content/npcs.json) with what they do (set, take: C.effects); his shelves by the first game's shop rules (js/scenes.js Shop:
   content/shops.json `winters`, buysNoSell -- he buys what any shop buys and what a quest gave; open after the first errand, as his words say). Held: his Ring of
   Binding and the copper scraping (the first game's lake story -- the second game's story pass decides).

   The flags, the pack and the purse are the floor's (js/roam.js B.roam.flags, B.inv, B.roam.silver), which the house writes into its save (js/house.js H.fromFloor);
   the renown is the save's (H.cur.renown). C.journal is the house's JOURNAL (the one menu, js/menu.js JournalPage), C.paintPin the pinned step's marker on the floor. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, I = D.input, C = D.counter = {};
  // THE VENDORS, one shape for every keeper (RULED 10-21, Griz: "Winters should only buy magic items - art for all the vendors like this should come in at some
  // point"): by their door's name (js/town.js T.DOORS), each `sheet` its talking portrait (tools/portrait-sheet.py); `shop` the first game's shop it sells from
  // (content/shops.json: its stock, prices, greeting, thanks) -- a counter with no shop speaks only; `buys` what it takes in (default the first game's rule for that
  // shop, js/scenes.js Shop; 'magic' only magic items, C.magic); `script` a scene of its own (Winters'); `own` Griz's own, waiting on his word. A new vendor is a line
  C.VENDORS = {
    winters: { sheet: 'pt_winters', shop: 'winters', buys: 'magic', script: 'winters' }, // (his errands, then his shelves; he buys magic items only -- his word above)
    casper: { sheet: 'pt_casper', wait: '' }, androit: { sheet: 'pt_androit', wait: '' }, aldric: { sheet: 'pt_aldric', wait: '' }, // (wait '': no "is to come" line -- 11-15, Griz on the counters' list, "leans": the seven with nothing a party would buy say their word and no more)
    warda: { sheet: 'pt_warda', wait: '' }, // (Warda of the Hex's third floor: the art desk's ART-123-WARDA, 10-29 -- her face for the portraits' show; her word on the floor stays the first game's card, js/hex.js HX.SCENES)
    harrow: { sheet: 'pt_harrow', wait: '' }, // (Ottak Harrow of the council: the art desk's ART-123-HARROW, 10-29, on Griz's "harrows in, might as well spin up another cutter for skarn" -- the council's sittings speak on his face by C.PT)
    skarn: { sheet: 'pt_skarn', wait: '' }, // (Skarn the Warrener at the Crawler Warrens' mouth camp: the art desk's ART-123-SKARN, 10-29, on Griz's "harrows in, might as well spin up another cutter for skarn" -- the camp's scenes speak on his face, js/mines.js M.talk by C.PT; he keeps no shop)
    edric: { sheet: 'pt_edric', wait: '' }, // (Edric Pellam, the Warrens' tally-man: the art desk's ART-123-EDRIC, 10-29, on Griz's "New in Play Records and Dace will be in Fresh soon" -- the camp's scenes speak on his face, js/mines.js M.talk by C.PT; his tally-house's counter wears it too, js/mines.js VENDORS.tally)
    dace: { sheet: 'pt_dace', wait: '' }, // (Corwen Dace of the Guano Galleries: the art desk's ART-123-DACE, 10-29, the same word -- his scenes at the mouth and in the deep gallery speak on his face, js/mines.js M.talk by C.PT; the shaft head's card (dacedown) stays a card)
    sabeth: { sheet: 'pt_sabeth', wait: '' }, // (Sabeth Pollard at the Galleries' mouth: the art desk's ART-123-SABETH, 10-29, the lanes desk's standing rule -- the cull's word, TAKE THE WORK and the one law, on her face, js/mines.js M.talk by C.PT; she keeps no shop)
    jory: { sheet: 'pt_jory', wait: '' }, // (Jory Slade, the Warrens' crew boss: the art desk's ART-123-JORY, 10-30, the lanes desk's standing rule -- the camp's scenes and his word down the stalls' stair speak on his face; at the pens he is `jorypens`, C.SHEETOF below)
    oldhob: { sheet: 'pt_oldhob', wait: '' }, // (Old Hob Rennick: the art desk's ART-123-OLDHOB, 10-30, the lanes desk's standing rule -- his word in Silverton, at his kitchen and down the Warrens on his face; at the pens' WORK A SHIFT his line too, js/mines.js M.HOB_SHEET; his other places' ids by C.SHEETOF below)
    warrenspete: { sheet: 'pt_pete', wait: '' }, // (Warrens Pete: the art desk's ART-123-PETE, 10-30, on Griz's "have the cutter start pete" -- in the Hex by the west bar, on his face. The one Pete since 11-26: the street's by Gull removed, the Hex's on his portrait and giving The Missing Five -- RULED 11-22, his "Make this one the one that gives the mission info", "instead of the one standing outside by Gull (which to remove)")
    elsbeth: { sheet: 'pt_elsbethtub', wait: '' }, // (Elsbeth at the Halfway Inn's kitchen tub, the candle girl at home: the art desk's HALFWAY-INN-ELSBETH-TUB-PORTRAITS, 11-04, art-wanted section 35, tools/portrait-sheet.py elsbethtub -- her word at the tub and her gift the morning after, js/inn.js M.talk; the tub drawn in her portrait, its rim her ledge)
    willem: { sheet: 'pt_willem', wait: '' }, // (Willem Glass of the wagon: the art desk's HALFWAY-INN-WILLEM-PORTRAITS, 11-05, art-wanted section 35, tools/portrait-sheet.py willem -- his face on the portraits shelf; he has no line of his own yet: the road's talk is Amara's (js/wagon.js), the yard and the fork are cards, and no floor stands an npc `willem`)
    generalgrim: { sheet: 'pt_generalgrim', wait: '', name: 'General Grimlock Grim', allFaces: true }, // (the General of the road redraft from Griz's Beholda stream table: the art desk's GENERAL-GRIM-PORTRAITS-A1, -A2 and -A3-MONOLOGUE, 11-10, tools/portrait-sheet.py generalgrim -- idle 6, nine moods (stern, amused, angry, surprised, weary beside the four), speaking 6, command 6 and the monologue's three cues (crossing, accusation, order); his face on the portraits shelf, every row (`allFaces`); no scene speaks on him yet -- the story build's)
    amara: { sheet: 'pt_amara', wait: '' }, // (Amara of the wagon: the art desk's HALFWAY-INN-AMARA-PORTRAITS, 11-04, art-wanted section 35, tools/portrait-sheet.py amara -- her face on the portraits shelf; the road's talk (js/wagon.js, id wagonRoad) still shows the wagon's own picture)
    linnet: { sheet: 'pt_linnet', wait: '' }, // (Linnet Pellam, Edric's niece at the Warrens' camp: the art desk's ART-123-LINNET, 10-30, on Griz's "if cutter isn't done, my take on the usage is he can start NPC in fresh" -- her word at the camp on her face, js/town.js T.people)
    ottilie: { sheet: 'pt_ottilie', wait: '' }, // (Ottilie Skerrow, the Galleries' final word at the mouth: the art desk's ART-123-OTTILIE, 10-30, the same word -- the roost law and the lights on her face, js/mines.js M.talk by C.PT; she keeps no shop)
    idony: { sheet: 'pt_idony', wait: '' }, // (Idony Fell, the notary's senior clerk on Silverton's street: the art desk's ART-123-IDONY, 10-30, the lanes desk's relay -- her word by the notary's on her face)
    signy: { sheet: 'pt_signy', shop: 'signy' }, // (her shelf since 11-25: Rope & Grapple, content/shops.json signy -- Griz, the shop review's three moves, "Lane these."; the seat nets-1125) (Signy the rope-maker of the Shaft Rows on Silverton's street, pin 26: the art desk's ART-123-SIGNY-PORTRAITS, 11-07, art-wanted section 26, tools/portrait-sheet.py signy -- her first-game word on her face)
    elsbethCandles: { sheet: 'pt_elsbethCandles', wait: '' }, // (Elsbeth the candle girl on Silverton's street: the art desk's ART-123-ELSBETH-PORTRAITS-PARTIAL, 11-04, by the cutter of 11-04 -- idle and the four moods; her Work held by the art desk, so none)
    wynn: { sheet: 'pt_wynn', wait: '' }, // (Old Wynn Pollard at the Galleries' mouth: the art desk's ART-123-WYNN, 10-29, on the lanes desk's relay -- his scene, SEND HIM HOME, on his face, js/mines.js M.talk by C.PT; half-blind, his left eye clouded)
    dacedisp: { sheet: 'pt_dacedisp', wait: '', name: 'Corwen Dace, in the cloak of displacement' }, // (the art desk's ART-123-DACE-DISPLACEMENT, 10-29, on Griz's "Dace in Displacement Cloak sprites to follow": a second look, its cloak worn as the magic item -- no floor stands `dacedisp`; since his word, 10-29 later, Dace's own scenes wear this face till he gives the party the cloak, C.SHEETOF.dace)
    talmok: { sheet: 'pt_talmok', wait: '' }, // (Talmok, the Hex's champion by the sand: the art desk's ART-123-TALMOK, 10-29, on the lanes desk's "Take Talmok after Dace" -- his word in the Hex on his face, js/town.js T.fire by C.takes; he keeps no shop, and fights in his own talmok_p1)
    papa: { sheet: 'pt_papa', wait: '' }, // (Papa Urtusk in the Hex's front door: the art desk's ART-123-URTUSK, 10-29, on Griz's "Urtusk just landed in fresh, give the cutscene its own cutter" -- the council's sittings speak on his face (js/hours.js H16.sitting: C.PT), and his word at the door; no counter line, he keeps no shop)
    falstaff: { sheet: 'pt_falstaff', shop: 'falstaff', buys: 'sheets' }, // (11-15, Griz: "only give him one spell sheet to sell for now, and let him buy the ones the party finds" -- his shelf C.SHOP16.falstaff) // (the factor house's other door, pin 7a, beside Aldric's: the art desk's ART-123-FALSTAFF, 10-29, on Griz's "pinged the art dept for his north facings, got some tiles in to cut" -- his first-game words at his door on his face, no shop in either game)
    pyro: { sheet: 'pt_pyro', script: 'pyro', allFaces: true }, // (Pyro, King of Solskaft, at his vault doors: the art desk's ART-141, cut 11-12 by cutter-pyro, tools/portrait-sheet.py pyro -- idle 6, attentive, welcoming, grave, stern, grieved; wired 11-12 by the inn seat on the lanes desk's relay: his word at the doors on his face, js/solskaft.js C.SCRIPTS.pyro -- his meeting is the story build's)
    hessle: { sheet: 'pt_hessle', script: 'hessle' }, // (the Weigh-House board's bounties, the first game's S.hessle: C.hessle, 10-22)
    kessler: { sheet: 'pt_kessler', shop: 'kessler' }, calla: { sheet: 'pt_calla', shop: 'calla' }, // (the pawnbroker and the apothecary sell and buy by their first-game shops -- 10-21, Griz: "Yes, open Kessler's and Calla Voss's counters with their first-game shops")
    barber: { sheet: 'pt_barber', wait: '', script: 'barber' }, // (Venn's stitching since 11-26: C.SCRIPTS.barber)
    marin: { sheet: 'pt_marin', wait: '' }, kasten: { sheet: 'pt_kasten', shop: 'kasten' }, // (10-21, Griz: "is the marin voss lack the zip file I just put in Fresh? Lucia and 88 should be in there now"; Kasten Wheal the chandler sells by his first-game shop since 10-22, his 10-21 close: "shops and the rest of NPC portraits next session")
    lucia: { sheet: 'pt_lucia', name: 'Lucia', shop: 'lucia' }, // (Mama's Pharmakaiea's keeper -- the first game's shop names her; the town's keeper table says "Mama"; her first-game shelf since 10-22, Griz: "yes", on "Lucia also sells in 8 bit, dome whorls and calling herbs maybe?")
    sylvia: { sheet: 'pt_sylvia', own: true }, // (Griz's own: her portrait at her booth, her particulars on his word -- js/town.js T.TRADE `own`)
    // the last six of art-wanted section 20, each on its first-game shop (10-21 evening, Griz to the lanes desk: "we have shopkeep NPCs in Fresh"; his "shops and the rest
    // of NPC portraits next session"): the show-armorer, the provisioner, charms and chalk, Percy's Particulars (a fifth for road harvest, rendered: its buyRate)
    vilar: { sheet: 'pt_vilar', shop: 'vilar' }, marko: { sheet: 'pt_marko', shop: 'marko' }, lisbet: { sheet: 'pt_lisbet', shop: 'lisbet' }, percy: { sheet: 'pt_percy', shop: 'percy' },
    cassia: { sheet: 'pt_cassia', script: 'inn' }, // (the coaching inn: her rooms, the first game's S.inn -- C.inn, 10-22)
    // the chapel and the leech-house (10-22, the services seat): no portrait yet, so the counter screen's plain shape where the face will go, as the keepers had before their art;
    // Davos Kren's came the same night (the art desk's ART-98; the desk's relay of Griz's "4 should be in fresh"): his scene as it was, on his face; Aldwin's on 10-28
    // (the art desk's ART-114, on Griz's 10-22 "we need for Aldwin of the free rest" -- the mission almoner, pin 30, not Aldwyn Androit the notary)
    aldwin: { sheet: 'pt_aldwin', script: 'chapel' }, davos: { sheet: 'pt_davos', name: 'Davos Kren', script: 'leech' },
    ned: { sheet: 'pt_ned', script: 'ned' }, // (Percy's partner, behind the same counter -- C.BESIDE; Percy's counter is Percy's face, Ned's own word his scene: C.ned)
    // two of the non-shop folk at their doors (10-21 night, Griz to the lanes desk: "non shop folk also have art in Fresh"): Mela Sorris of the Stew, and Mical of the
    // riverside warehouse, whose door signs Winters' crate off her books (her first-game talk, its `set` done by C.words); Mical sells nothing, so no line for a counter to come
    mela: { sheet: 'pt_mela', wait: '' }, mical: { sheet: 'pt_mical', wait: '' },
    merrick: { sheet: 'pt_merrick', script: 'lantern' }, // (the message-lantern house, behind its grille: he sells nothing on a shelf, his window sends -- BUILT 11-16, C.LANTERN below, on Griz's "so for merrick we need for him to offer to send those messages at that prices"; the "is to come" line it replaces was removed 11-16 by the words-and-boxes seat)
    // three more (10-22, Griz to the lanes desk: "more NPC art is in", then "one cutter for all 3"): Brennan the smith at his forge's door, his first-game talk (the
    // Pryor purse taken when Mical has signed: C.words) and no first-game shop, so his counter is to come; Venn Hale at the fighters' stables' door, her word and its
    // rumour (the Hex's card), selling nothing; Korvin of the Hex's betting slate, his portrait for the Hex seat to place (his slate and card are its scene)
    brennan: { sheet: 'pt_brennan', wait: '' }, venhale: { sheet: 'pt_venhale', wait: '' }, korvin: { sheet: 'pt_korvin', name: 'Korvin', words: 'hex.korvin' }, // (`words`: his first-game line, content/text.json, for the portraits' show -- his own talk is the slate's)
    // two more (10-22, the desk's relay of Griz's "more NPC in fresh"): Marta Venn at her cook-stalls on the street, her first-game talk and her bat-wing pies (the first
    // game's S.marta: C.marta, 10-22); Madame Ondine Vess of the School, whose door neither game has yet -- her portrait for the show till it comes. (Tam Vere's, ART-100,
    // was held 10-22: drawn a man, and Tam is a woman; the re-roll came 10-28, below)
    marta: { sheet: 'pt_marta', script: 'marta' }, ondine: { sheet: 'pt_ondine', name: 'Madame Ondine Vess', wait: '' },
    // Tam Vere of the dream-smoke den (10-28, the second cutter seat: the art desk's re-roll of ART-100, a woman): her first-game word on her face; her couch and her
    // pipe come after the lake in the first game (js/deep.js S.tam), which the second game has not built -- so no counter line
    tam: { sheet: 'pt_tam', wait: '' },
    // the night crews' five on the shaft rows (10-28, the second cutter seat: the art desk's ART-104 to ART-108, new identities from their original briefs): Gull of
    // the day-labor corner, Kael of the timber yard, Brennock the renderer-knacker (not Brennan), Vera the rag-and-bone (not Venn Hale), on the street where they stood;
    // Kess of the flop-cellars (not Kessler) beside her door. None has a first-game shop: their first-game word on their faces, as their cards said it, no counter line
    // Kael's shelf since 11-25 (Griz: "32 - yes", on "Kale - polearm shelf?"): the SRD's polearms at the timber yard, content/shops.json kael -- odds-1125
    gull: { sheet: 'pt_gull', wait: '' }, kael: { sheet: 'pt_kael', shop: 'kael' }, brennock: { sheet: 'pt_brennock', wait: '' }, vera: { sheet: 'pt_vera', wait: '' }, kess: { sheet: 'pt_kess', wait: '' },
    // the Hex's two hatches onto the concourse (10-28, Griz: "we need Higertha in the window on mama's side and consider a concessions vendor" -- js/hex.js HX.PEOPLE): Higertha
    // at Mama's, her shelves (Higertha is the register's reserved: no words of hers, the scene's line only); the cold-food concession's hired youth, its own shelf (C.SHOP16)
    // (her own shelf since 10-28 later, C.SHOP16.higertha: his "Lucia is mama and is saying Higertha's line" -- the first game's "Mama mixes, I sell" is the hatch's, not Mama's)
    higertha: { name: 'Higertha', shop: 'higertha', script: 'hatch' }, concession: { name: 'The concession\'s hand', shop: 'concession', script: 'hatch', sheet: 'pt_genman', wait: '' } // (the concession's hand the generic man in his own clothes since 11-26, on his own face and figure: C.GENERIC below -- RULED 11-22, his "concession hand as generic NPC and generic NPC portrait")
  };
  // the unnamed in costume (10-28 evening, the fourth cutter seat: the art desk's ART-122, on Griz's "as a specific person with each function as a costume/look they have"):
  // two people, the generic man and woman (pt_genman, pt_genwoman -- tools/portrait-sheet.py; the townsfolk's man and woman, folkman_p1 and folkwoman_p1), each unnamed id
  // one of them in the costume of the job they stand at, its still for the whole talk where the named have their moods (Counter `look`); the street's townsman and townswoman
  // in their own clothes, the idle breathing. Their word as their card said it (C.words), no counter line. The man or the woman by the ask's lean
  // (deep16/_src/art-desk/sent/ASK-2026-10-28-generic-man-and-woman.md); the crawler hand's costume waits for an id; the street's boy and girl (towns4, towns8) keep their card
  C.GENERIC = { towns1: ['man', 'idle'], towns2: ['woman', 'idle'], hexpatron1: ['man', 'drinker'], hexpatron2: ['woman', 'drinker'], gambler1: ['man', 'gambler'],
    gambler2: ['woman', 'gambler'], bartenderS: ['man', 'barkeep'], bartenderE: ['woman', 'barkeep'], towns3: ['man', 'hired'], ropewar: ['woman', 'hired'], towns5: ['man', 'shaft'],
    crew1: ['man', 'shaft'], crew2: ['woman', 'shaft'], scraper1: ['man', 'scraper'], scraper2: ['woman', 'scraper'], scrapeboss: ['woman', 'crewboss'], drivecrew: ['man', 'drivespear'],
    guard1: ['man', 'guard'], dunmoreLine: ['woman', 'guard'], towns6: ['woman', 'clerk'], towns7: ['man', 'agent'], seepcrew1: ['woman', 'lightcrew'], seepcrew2: ['man', 'lightcrew'],
    seepcrew3: ['man', 'lightcrew'], concession: ['man', 'idle'] };
  Object.keys(C.GENERIC).forEach(function (id) { var g = C.GENERIC[id]; if (!C.VENDORS[id]) C.VENDORS[id] = { sheet: 'pt_gen' + g[0], look: g[1] === 'idle' ? null : g[1], wait: '' }; });
  // a shop of the second game's own (not the first game's content/shops.json): the cold-food concession's -- the house's not-hot side, no oven (the realm's the-hex.md, CANON
  // 09-13), so the pies cold, a silver apiece; it buys nothing (invented.json hex-concession). Into DS.DATA.shops where the counter's shelves read them
  // and Higertha's hatch (10-28 later, Griz: "Lucia is mama and is saying Higertha's line"): Mama's own jars at Mama's prices (`from`: the first game's lucia shelf), with the
  // first game's greeting and thanks there -- "Mama mixes, I sell", the apprentice's words, his "Higertha's line" -- where Lucia, who is Mama, no longer says them (C.GREET)
  C.SHOP16 = { concession: { name: 'The Cold-Food Concession', items: ['batpie'], prices: { batpie: 1 }, buys: false, greeting: 'Cold pies, by the piece.', thanks: ['Cold, mind.', 'There you go.'] },
    higertha: { name: 'Mama\'s Pharmakaiea, the hatch', from: 'lucia' },
    // Falstaff, the wizard-nation factor's clerk (11-15, Griz: "only give him one spell sheet to sell for now, and let him buy the ones the party finds"): Hideous Laughter on his
    // shelf; the sheets the party finds bought at half -- a sheet 500 sp a spell level (the seat's call: the SRD's copying cost, 50 gp a level). His words the seat's draft,
    // invented.json falstaff-shelf-words
    falstaff: { name: 'The Factor\'s Clerk', keeper: 'Falstaff', items: ['sheet_hideouslaughter'], prices: { sheet_hideouslaughter: 500, sheet_grease: 500, sheet_findfamiliar: 500, sheet_mirrorimage: 1000 },
      buyRate: 0.5, greeting: 'Tower paper. One sheet I can spare. Any of the Tower\'s you dig up, I buy, at half.', nothingText: 'Nothing of the Tower\'s on you.', thanks: ['Mind the ink.', 'Written for steadier hands. Yours now.'] } };
  C.shop16 = function () {
    var S = (window.DS && DS.DATA && DS.DATA.shops) || null; if (!S) return;
    Object.keys(C.SHOP16).forEach(function (k) { if (S[k]) return; var o = C.SHOP16[k], f = o.from && S[o.from]; S[k] = f ? Object.assign({}, f, o) : o; });
  }; // (at a talk: C.talk)
  // at a hatch: the scene's one line (C.HATCH), then THE SHELVES / LEAVE at once -- the line the question, no OK before it (C.SCRIPTS.hatch)
  C.HATCH = { higertha: 'Higertha works Mama\'s hatch onto the concourse, the jars on the shelf behind her.', concession: 'A town youth on the concession\'s hatch: cold pies, a silver apiece.' };
  C.BESIDE = { percy: ['ned'] }; // (who stands behind a counter beside its keeper: js/town.js T.goIn)
  C.PETS = { ned: 'rat' }; // (a keeper's familiar on the counter in front of them: Ned's rat -- js/rules.js R.FAMILIARS, js/town.js T.goIn)
  // the keepers' own figures on the town floor (10-21, Griz: "Got south idles for several existing shopkeeps in Fresh"): the art desk's south idles, cut by
  // tools/keeper-town-sheet.py, drawn facing south only -- every other facing falls back on the stand-in (the sheet's `under`), so a keeper in one stays facing
  // south (C.dress; js/town.js T.fire turns no one who holds it) -- till the art desk's ART-121 draws them all round (SE, E, NE, N; Winters first, 10-28: no
  // `drawn` on the sheet, so C.dress holds them no more). Behind their counters (js/town.js T.goIn), and beside their doors where they have no room
  C.FIG = { winters: 'winters_p1', casper: 'casper_p1', androit: 'androit_p1', hessle: 'hessle_p1', aldric: 'aldric_p1', kessler: 'kessler_p1', calla: 'calla_p1', barber: 'barber_p1', marin: 'marin_p1', kasten: 'kasten_p1', lucia: 'lucia_p1',
    cassia: 'cassia_p1', lisbet: 'lisbet_p1', marko: 'marko_p1', vilar: 'vilar_p1', percy: 'percy_p1', ned: 'ned_p1',
    sylvia: 'sylvia_p1', // (Sylvia Swann at her booth, her owl on her shoulder -- 10-21 night, Griz: "I got sylvia's - let's put it together as best we can and push it to live")
    mela: 'mela_p1', mical: 'mical_p1', merrick: 'merrick_p1', // (10-21 night, Griz: "got 3 more south idles in Fresh too": Mela and Mical beside their doors, Merrick behind his grille)
    brennan: 'brennan_p1', venhale: 'venhale_p1', korvin: 'korvin_p1', // (10-22: Brennan and Venn Hale beside their doors; Korvin's for the Hex seat, his waistcoat slate as on his portrait)
    davos: 'davos_p1', // (10-22: Davos Kren behind the leech-house's counter)
    marta: 'marta_p1', ondine: 'ondine_p1', // (10-22: Marta Venn at her stalls on the street -- js/town.js T.PLACE; Madame Ondine Vess's for a door to come)
    aldwin: 'aldwin_p1', tam: 'tam_p1', // (10-28: Aldwin behind the mission chapel's counter; Tam Vere beside her den's door)
    gull: 'gull_p1', kael: 'kael_p1', brennock: 'brennock_p1', vera: 'vera_p1', kess: 'kess_p1', // (10-28: the night crews' five, four on the shaft rows' street, Kess at her door)
    warda: 'warda_p1', // (10-29: Warda all round, in the lounge behind the council's table, on the night's picture and in the cutscene: js/hex.js HX.PEOPLE)
    harrow: 'harrow_p1', // (10-29: Ottak Harrow all round, at the council's long table, on the night's picture and up the spiral in the cutscene: js/hours.js)
    skarn: 'skarn_p1', // (10-29, the Skarn cutter seat: Skarn all round, his spear planted beside him, 54 to his crown -- at the Warrens' mouth camp where the first game stands him: js/mines.js M.floor, js/town.js T.people)
    edric: 'edric_p1', // (10-29, the Edric and Dace cutter seat: Edric Pellam all round, at the Warrens' mouth camp by the tally-house where the first game stands him: js/town.js T.people)
    dace: 'dace_p1', // (10-29, the same seat: Corwen Dace all round, his grandfather's cloak, by the beam at the Galleries' mouth where the first game stands him; taken into the party token he fights as the class floor's wizard, js/save.js SV.LOOK -- this sheet is an idle's only)
    sabeth: 'sabeth_p1', // (10-29, the Edric and Dace cutter seat: Sabeth Pollard all round at the Galleries' mouth by the weigh-beam, where the first game stands her: js/town.js T.people)
    jory: 'jory_p1', // (10-30, the cutter of 10-29 night: Jory Slade all round, at the Warrens' camp and at the pens, where the first game stands him -- content/maps/warrens_a.json `jory`, warrens_b.json `jorypens`; and down the stalls' stair, js/roam.js R.JORY)
    oldhob: 'oldhob_p1', hobCamp: 'oldhob_p1', // (10-30, the cutter of 10-29 night: Old Hob all round -- in Silverton till he is met, then at the camp's kitchen, the pens and the deep stalls: content/maps silverton `oldhob`, warrens_a `hobCamp`, _b `hobB`, _c `hobC`)
    warrenspete: 'pete_p1', // (10-30, the cutter of 10-29 night: Warrens Pete all round, in the Hex by the west bar (in Silverton by pin 18 too till 11-26), where the first game stands him -- content/maps silverton `pete`, hex `warrenspete`)
    linnet: 'linnet_p1', // (10-30, the Keeper cutter: Linnet Pellam all round, at the Warrens' camp where the first game stands her -- content/maps/warrens_a.json `linnet`)
    ottilie: 'ottilie_p1', // (10-30, the Keeper cutter: Ottilie Skerrow all round, at the Galleries' mouth where the first game stands her -- content/maps/galleries_g1.json `ottilie`; standing, the art desk drew no stool)
    signy: 'signy_p1', // (11-07, the desk of 11-07: Signy the rope-maker, pin 26, all eight facings -- the art desk's ART-123-SIGNY-TOWN, tools/keeper-town-sheet.py signy)
    idony: 'idony_p1', elsbethCandles: 'elsbethCandles_p1', // (10-30, the Keeper cutter: Idony Fell by the notary's, pin 5, south only on Griz's "i think south-facing for when she's not 'watchful'"; all eight since 11-04, the art desk's ART-123-IDONY-TOWN-FINAL by the cutter of 11-04 -- south at rest, turning to whoever speaks or watches. Elsbeth the candle girl by vice row, pin 23: ART-123-ELSBETH-TOWN, all eight, 11-04)
    doranYard: 'doran_p1', doranIn: 'doran_p1', gennet: 'gennet_p1', gennetGrief: 'gennet_p1', gennetYard: 'gennet_p1', dueLady: 'gennet_p1', // (11-05, the Waterby cutter: Doran and Gennet Waterby at the Halfway Inn -- Doran at the woodpile and behind his bar, Gennet in the common room, after the lake, in the yard on the wagon night and on the due's walk to the point with her lantern (js/inn.js In.FOLK, In.YARDFOLK, In.unit) -- in the art desk's HALFWAY-INN-DORAN-TOWN and -GENNET-TOWN all round, tools/doran-sheet.py and tools/gennet-sheet.py, in place of the townsfolk stand-ins; their fights wear doran_p2 and gennet_p2, data/foes.js)
    katarina: 'katarina_p1', katYard: 'katarina_p1', // (11-05, cutter-1105: Katarina at the Halfway Inn -- by the common room's fire and in the yard on the wagon night, js/inn.js In.FOLK, In.YARDFOLK -- in the art desk's HALFWAY-INN-KATARINA-TOWN all round, tools/katarina-sheet.py, in place of the townswoman stand-in; her talking portrait, pt_katarina, is her talk's to name, js/inn.js)
    wynn: 'wynn_p1', // (10-29, the Edric and Dace cutter seat: Old Wynn all round at the Galleries' mouth, where the first game stands him: js/town.js T.people)
    dacedisp: 'dacedisp_p1', // (10-29, the Edric and Dace cutter seat: Dace in the cloak of displacement all round, its afterimage trailing him -- for the shows only, as C.VENDORS.dacedisp)
    papa: 'papa_p1', // (10-29, the cutscene cutter seat: Papa Urtusk all round, 58 px -- the largest thing in any room -- in the Hex's front door, at the council's long table and on the night's picture of it: js/hours.js, js/hex.js)
    falstaff: 'falstaff_p1' }; // (10-29: Falstaff's, all eight since his NE from behind came, FALSTAFF-NE.png -- the first sent as NE was drawn from the front: tools/keeper-town-sheet.py. His door has no room behind it (js/town.js T.ROOMS), so no figure in town: his word at the door on his portrait, as Brennan's)
  // who stands on the street beside a door with no room behind it (js/town.js T.floor). Nobody since 10-28 later (RULED, Griz: "Off the street unless it makes NPC sense, the
  // counterless portraits versions when people lean in the door is good"; his "Smoke lady doesn't need to be outside just because we have a facing portrait popup on door"):
  // Marin Voss, Venn the barber, Mela Sorris, Mical, Brennan, Venn Hale, Tam Vere and Kess each keep a house of their own -- the dyer's, the barber-surgeon's chair, the Stew,
  // the warehouse, the smithy, the stables, the den, the flop-cellars -- so each is inside it, and a click on their door or E at it is their word on their portrait as it was
  // (T.fire: C.takes). A keeper whose trade is the street itself goes back in this list, `{ id, door }`
  C.AT_DOOR = [];
  // THE UNNAMED HEAD TO FOOT (11-15, the NPC cutter seat, art-wanted 65; Griz from the Glowseep's floor: "are we missing art for the worldmap figures for these guys?"): each
  // C.GENERIC id stands on its floor in its costume's own figure, folkman_<costume>_p1 or folkwoman_<costume>_p1 (tools/folk-costume-sheet.py: the light crew's first), and
  // till its costume is cut in the townsfolk's own man or woman (folkman_p1, folkwoman_p1, the street's townsman and townswoman in their own clothes) -- not the borrowed
  // fighter with a weapon in hand (js/town.js T.KIND). Drawn all round: they keep the way their floor stands them, and turn to the party as a keeper does (js/town.js T.watch)
  C.folkFig = function (id) { var g = C.GENERIC[id]; if (!g) return null; var own = 'folk' + g[0] + (g[1] === 'idle' ? '' : '_' + g[1]) + '_p1'; return D.SHEETS && D.SHEETS[own] ? own : 'folk' + g[0] + '_p1'; };
  C.dress = function (u, id) {
    var f = C.FIG[id], folk = !f && C.folkFig(id); f = f || folk; if (!u || !f || !D.SHEETS || !D.SHEETS[f]) return false;
    var an = D.SHEETS[f].anims && D.SHEETS[f].anims.idle;
    u.sheet = f; u.holdFacing = !!(an && an.drawn); if (!folk) u.facing = 0; // (0: south, on the town's north-up floor and on the diamonds alike; held there while south is all that is drawn -- a keeper the art desk drew all round, ART-121, turns to whoever speaks: js/town.js T.fire)
    if (D.spr.prefetch) D.spr.prefetch([f]);
    return true;
  };
  // a face by the story (10-29 later, Griz's answer 1: "in portrait unless he gives the party the cloak, when walking with the party"): Corwen Dace wears his grandfather's cloak of
  // displacement on his face (pt_dacedisp, ART-123-DACE-DISPLACEMENT) till the party takes it off his back after the cloaker (js/mines.js M.daceDeep, THE CLOAK: flags.daceCloak),
  // the plain look after -- THE PAGE leaves it on him. C.PT keeps the plain one, for the portraits' show
  C.SHEETOF = { dace: function (st) { return st && st.flags && st.flags.daceCloak ? 'pt_dace' : 'pt_dacedisp'; },
    doranIn: function () { return D.SHEETS && D.SHEETS.pt_doran ? 'pt_doran' : null; }, doranYard: function () { return D.SHEETS && D.SHEETS.pt_doranaxe ? 'pt_doranaxe' : D.SHEETS && D.SHEETS.pt_doran ? 'pt_doran' : null; }, // (pt_doranaxe: Doran with the woodaxe, asked 11-12 -- art-wanted section 52; it drops in by name)
     gennet: function () { return D.SHEETS && D.SHEETS.pt_gennet ? 'pt_gennet' : null; }, gennetGrief: function () { return D.SHEETS && D.SHEETS.pt_gennet ? 'pt_gennet' : null; }, gennetYard: function () { return D.SHEETS && D.SHEETS.pt_gennet ? 'pt_gennet' : null; }, // (Doran Waterby behind his bar and at the woodpile, and Gennet in the common room, after the lake and in the yard: every word on their own counter screens -- js/inn.js M.talk -- on the art desk's HALFWAY-INN-DORAN- and -GENNET-PORTRAITS, 11-05, cutter-1105; by C.SHEETOF, not C.VENDORS, so no counter takes their talk from the inn's)
    hobCamp: function () { return 'pt_oldhob'; } }; // (one Old Hob and one Jory since 11-26, the camp's, his "Leans approved": the pens' and the deep stalls' copies cut) // (Old Hob at his kitchen, the pens and the deep stalls: his one face, 10-30. Warrens Pete in the Hex has his own C.VENDORS line since 11-26)
  C.PT = {}; C.OWN = {}; C.SHOPS = {};
  Object.keys(C.VENDORS).forEach(function (id) { var v = C.VENDORS[id]; if (v.sheet) C.PT[id] = v.sheet; if (v.own) C.OWN[id] = 1; if (v.shop) C.SHOPS[id] = v.shop; });
  C.takes = function (id) { var v = C.VENDORS[id]; return !!v && (!!v.script || !!v.shop || !!(v.sheet && D.SHEETS && D.SHEETS[v.sheet])); };
  // a magic item, by the SRD's: a weapon or armour +N, a thing that takes attunement or gives a resistance, an immunity or advantage (a ring, the boots, the
  // periapt), and the SRD's potions and elixir by name -- not the Charm (Lisbet's trinket), plain plate, antitoxin or a diamond
  C.MAGIC_USE = ['potion', 'greaterpotion', 'superiorpotion', 'elixir'];
  C.magic = function (id, it) {
    it = it || DS.DATA.items[id]; if (!it) return false;
    return ((it.weapon && it.weapon.bonus) || (it.armor && it.armor.bonus) || 0) > 0 || !!(it.attune || it.resist || it.immune || it.condImmune || it.adv || it.aura) || C.MAGIC_USE.indexOf(id) >= 0 ||
      !!(it.ring && Object.keys(it.ring).length); // (a ring that does something -- the SRD's rings are all magic: the Ring of Water Walking, which no rule above caught; the Charm's empty `ring` not. 11-25, world-1124, with C.WINTERS_KEEP)
  };

  // the grid's own lines: the JOURNAL's hint (invented.json winters-journal-grid), the first game's winters.journalHint with the grid's menu key (RULED 10-21, Griz,
  // on the JOURNAL and its marker: "should function the same as the 8-bit unless we add a feature"); and Winters' word when his work is put off (invented.json
  // winters-not-now: the first game has no NOT NOW -- his 10-21 "Need to 'not now' option the work/mission 'offers'")
  C.LINES = { journalGrid: 'Winters\' errand is in your JOURNAL now (M, then JOURNAL), and pinned: the gold arrow marks who is next, and the NEXT line says it in words.',
    journalKept: 'Winters\' errand is in your JOURNAL now (M, then JOURNAL). Your pin stays where it is: pick the errand there and press E to follow it instead.', // (11-18: nothing takes a live pin -- js/hours.js H16.LINES.lesson)
    notNow: '"The dead keep. Come back when your hands are free."' };
  function L(k, o) { var r = (DS.DATA.text || {})[k], s = r ? r.t : k; var sub = function (x) { Object.keys(o || {}).forEach(function (n) { x = x.split('{' + n + '}').join(o[n]); }); return x; }; return Array.isArray(s) ? s.map(sub) : sub(s); }
  C.L = L;
  function pick(a) { return a[Math.floor(D.rand() * a.length)]; }

  // ---------------------------------------------------------------- what the party holds: on a floor the floor's own (js/roam.js), else the house's save
  C.state = function (B) {
    var H = D.house, R0 = B && B.roam;
    if (R0) { B.inv = B.inv || []; return { B: B, flags: R0.flags, inv: B.inv, party: R0.members.map(function (u) { return u.src || u; }).filter(function (h) { return h && h.equip; }), silver: function (d) { if (d) R0.silver = (R0.silver || 0) + d; return R0.silver || 0; } }; }
    var rec = H && H.playing && H.cur; if (!rec) return null;
    return { B: null, flags: rec.flags, inv: rec.inv, party: rec.party, silver: function (d) { if (d) rec.silver += d; return rec.silver; } };
  };
  function count(st, id) { var s = st.inv.filter(function (x) { return x.id === id; })[0]; return s ? s.n : 0; }
  function give(st, id, n) { n = n || 1; var s = st.inv.filter(function (x) { return x.id === id; })[0]; if (s) s.n += n; else st.inv.push({ id: id, n: n }); }
  function take(st, id, n) { n = n || 1; var s = st.inv.filter(function (x) { return x.id === id; })[0]; if (!s) return false; s.n -= n; if (s.n <= 0) st.inv.splice(st.inv.indexOf(s), 1); return true; }
  C.count = count; C.give = give; C.take = take;
  // the 8-bit's conditions (flag:, has:, hired:, lead:, &, |, !) on what the party holds -- js/town.js T.cond's reading; in the house, hired: and lead: read its save
  // as the first game's do (G.hired, ever hired; G.lead, the one who leads -- js/house.js H.fresh)
  C.cond = function (c, st) {
    var names = st.party.map(function (h) { return h.key || h.id; }), rec = D.house && D.house.playing && D.house.cur, hired = rec && rec.hired || names, lead = rec && rec.lead || names[0];
    return D.town.cond(c, st.flags, function (k, v) { return k === 'has' ? count(st, v) > 0 || st.party.some(function (h) { return h.equip && Object.keys(h.equip).some(function (s) { return h.equip[s] === v; }); }) : k === 'hired' ? hired.indexOf(v) >= 0 : k === 'lead' ? lead === v : k === 'renown' ? C.renownOf() >= +v : k === 'with' ? names.indexOf(v) >= 0 : false; }); // (with:<hero> -- in the party now, 11-26: Brennock's word with Vivian there)
  };
  // (renown:N -- the party's renown at N or more, a talk branch's condition like flag: and has: (11-24, his NOTES day 8 15:00 at the Hex: "NPC dialog one-liners changing with renown
  // level"; the lean RULED on his "leans otherwise approved"): C.renownOf, the save's; js/town.js T.cond reads the word)
  // renown (the first game's js/events.js EV.renown): a point on the save, and the milestone XP -- 250 a point to everyone standing -- banked for the long rest (the
  // house's way, js/house.js H.bank). Returns the lines
  // what the corridor calls the party: the renown's own title, and High Roller after it once Papa Urtusk's table is beaten (12-25, js/felt.js; Griz: "Beating urtusks table grants reknown of 'high roller'")
  C.title = function (st, r) { var ts = (DS.DATA.config || {}).renownTitles || ['a stranger']; return ts[Math.min(r, ts.length - 1)] + (st && st.flags['hex:highRoller'] ? ', High Roller' : ''); };
  C.renown = function (st, n, why) {
    var H = D.house, r;
    if (H && H.playing && H.cur) r = H.cur.renown = (H.cur.renown || 0) + n; else r = C.testRenown = (C.testRenown || 0) + n; // (a test floor, no house: kept for the page's life)
    D.sfx('levelup');
    var lines = [L('g.renown', { n: n, why: why ? L(why) : '', title: why === 'renown.papa' ? 'High Roller' : C.title(st, r) })];
    var standing = st.party.filter(function (h) { return h.hp > 0 && !h.dead; });
    if (H && H.bank && standing.length) { var bk = H.bank(250 * n * standing.length, standing); if (bk.line) lines.push(bk.line); }
    return lines;
  };
  C.renownOf = function () { var H = D.house; return H && H.playing && H.cur ? H.cur.renown || 0 : C.testRenown || 0; };
  // a talk entry's doing (js/events.js EV.dialog): its flags set, a rumour heard, an item taken or given, silver, renown. Returns the lines it adds
  // a flag set by a word: `work:<where>` is an option of Finding Work (js/hours.js), kept in the order heard (10-28, Griz: "Finding work as a quest fills up with options as you
  // talk to various NPC"); a rumour that points at work opens its mission (C.RUMOR_OPENS: "pinnable rumor missions")
  C.flagOn = function (st, k) {
    var f = st.flags; if (!k) return; f[k] = 1;
    var w = /^work:(\w+)$/.exec(k); if (w) { f.heardWork = 1; var o = (f.workOrder || '').split(',').filter(Boolean); if (o.indexOf(w[1]) < 0) o.push(w[1]); f.workOrder = o.join(','); }
  };
  C.RUMOR_OPENS = {};
  C.heard = function (st, rid) { st.flags['heard:' + rid] = 1; [].concat(C.RUMOR_OPENS[rid] || []).forEach(function (k) { C.flagOn(st, k); }); };
  C.effects = function (st, br) {
    var out = [];
    [].concat(br.set || []).forEach(function (f) { C.flagOn(st, f); });
    [].concat(br.rumor || []).forEach(function (rid) { C.heard(st, rid); });
    if (br.take) take(st, br.take, 1);
    if (br.give) { give(st, br.give, 1); D.sfx('chest'); out.push(L('g.got', { item: DS.DATA.items[br.give].name })); }
    if (br.silver) { st.silver(br.silver); D.sfx('coin'); out.push(L('g.foundSilver', { n: br.silver })); }
    if (br.renown) out = out.concat(C.renown(st, br.renown, br.renownWhy));
    return out;
  };
  // a person's word: their first talk whose condition holds, done (js/town.js T.say's choice, with its doing -- the errands' seals and signatures). The second game's own
  // branches first (C.TALK16, js/hours.js: content/npcs.json is the first game's, and it takes bug fixes only), then the first game's; a branch with `once` is passed over
  // once said. A person with rumours and no branch for now says the next of theirs not yet said (the first game's EV.dialog), heard into the JOURNAL's THE TALK
  C.TALK16 = {};
  C.TALK16.guard1 = [{ say: [D.town.LINE.guard1] }]; // (the west gate's hand: the floor's own word, as on his card before he came to the counter in costume -- C.GENERIC)
  C.words = function (B, id) {
    var st = C.state(B), N = ((DS.DATA || {}).npcs || {})[id] || {}, own = C.TALK16[id] || [];
    var pick = function (list, tag) { for (var i = 0; i < list.length; i++) { var e = list[i]; if (e.once && st.flags['said:' + tag + i]) continue; if (C.cond(e['if'], st)) return { e: e, k: tag + i }; } return null; };
    var hit = st && (pick(own, id + ':16:') || pick(N.talk || [], id + ':'));
    if (hit && hit.e.say) { if (hit.e.once) st.flags['said:' + hit.k] = 1; return hit.e.say.slice().concat(C.effects(st, hit.e)); }
    var rs = st && !(N.talk || []).length ? (N.rumors || []).filter(function (r) { return !C.rumorHeld || !C.rumorHeld(r, st); }) : [];
    if (rs.length) {
      var ki = 'rumorIdx:' + id, i0 = st.flags[ki] || 0, rid = rs[i0 % rs.length], all = DS.DATA.rumors || [], r = Array.isArray(all) ? all.filter(function (z) { return z.id === rid; })[0] : all[rid];
      if (r) { st.flags[ki] = i0 + 1; C.heard(st, rid); return [r.t || String(r)]; }
    }
    return D.town.say(B, id);
  };
  // THE TOWN KNOWS YOU (11-24, world-1124 -- his NOTES day 8 15:00, the Hex (the sand and the bars) 38,29: "NPC dialog one-liners changing with renown level"; the lean RULED on his
  // "leans otherwise approved", the desk's list E15): the unnamed in costume (C.GENERIC: the street's townsfolk, the Hex's drinkers and gamblers, the crews, the hands at the
  // gates) say first a line of how they know the party by its renown -- nothing for a stranger, then a face in the crowd, a name at the bars, on the board, up and down the
  // road, the corridor's own, a local hero (content/config.json renownTitles) -- one of two for each, turn and turn about, and then their word as ever. A named keeper's own
  // branch may ask renown:N (C.cond). The words the seat's drafts (invented.json renown-one-liners-1124)
  C.RENOWN_SAYS = [null,
    ['"Seen you about."', '"You\'re not from here. Are you?"'],
    ['"You\'re the ones they talk about at the bars."', '"Heard your name over a drink. Thought you\'d be taller."'],
    ['"Your name\'s on Hessle\'s board, isn\'t it? Thought so."', '"Board-work, is it? Good coin, if you live."'],
    ['"They know you on the road now, I hear."', '"Carters talk about you. Mostly good."'],
    ['"The corridor\'s own. Somebody buy them a drink."', '"Whole corridor knows your faces now."'],
    ['"It\'s you. Mind if I shake a hand?"', '"Make way -- that\'s them."']];
  C.renownSay = function (st, id) {
    if (!C.GENERIC[id] || !st) return null; var r = C.renownOf(), band = Math.min(r, C.RENOWN_SAYS.length - 1), ls = C.RENOWN_SAYS[band]; if (!ls) return null;
    var k = 'renownSay:' + id, n = st.flags[k] || 0; st.flags[k] = n + 1; return ls[n % ls.length];
  };
  var words0 = C.words;
  C.words = function (B, id) { var out = words0.apply(this, arguments), st = C.GENERIC[id] ? C.state(B) : null, ln = st && C.renownSay(st, id); return ln ? [ln].concat(out || []) : out; };

  // ---------------------------------------------------------------- the portrait: the sheet's own rows (tools/portrait-sheet.py), drawn on its anchor -- the head's
  // middle over the hands' line, where the screen's counter is
  C.drawPortrait = function (ctx, name, anim, frame, x, y) {
    var sh = D.SHEETS && D.SHEETS[name]; if (!sh) return false;
    if (!D.spr.has(name)) { if (!D.spr.offline) D.spr.load(sh.image); return false; }
    var a = sh.anims[anim] || sh.anims.idle, im = D.images[sh.image];
    ctx.drawImage(im, (frame % a.frames) * sh.fw, a.y, sh.fw, sh.fh, Math.round(x - sh.ax), Math.round(y - sh.ay), sh.fw, sh.fh);
    return true;
  };
  // which frame plays: the idle -- its six once in two seconds, then the first held three -- or a still held a while, or the work once through
  C.IDLE = { fps: 3, rest: 180 }; C.HOLD = 150; C.WORK = { fps: 4, hold: 60 };
  C.frameAt = function (sh, face, t) {
    var a = sh && sh.anims;
    if (face && a && a[face.anim]) {
      var dt = t - face.t0, an = a[face.anim];
      if (face.anim !== 'idle' && an.frames > 1) { /* (a row of frames plays through and holds its last: work, Sylvia's stretch, Winters' present and drawer -- 11-04, ART-78-SCENES) */ var per = 60 / C.WORK.fps, f = Math.floor(dt / per); if (f < an.frames + C.WORK.hold / per) return { anim: face.anim, frame: Math.min(an.frames - 1, f) }; }
      else if (dt < (face.hold || C.HOLD)) return { anim: face.anim, frame: 0 };
    }
    var n = a && a.idle ? a.idle.frames : 1, run = n * 60 / C.IDLE.fps, c = t % (run + C.IDLE.rest);
    return { anim: 'idle', frame: c < run ? Math.floor(c / (60 / C.IDLE.fps)) : 0 };
  };

  // ---------------------------------------------------------------- the screen
  // the portrait on the right, the words and buttons on the left (10-21, Griz: "looks like all the portraits are facing left - can we put them on the right side of the
  // screen instead?" -- every keeper is drawn looking screen left, so from the right they look at the conversation)
  var PW = 190, PX = D.W - 8 - PW, PY = 8, PH = 214, CY = PY + PH - 26, RX = 8, RW = PX - 8 - RX, WY = 34, WH = 100;
  // a hero in the talk (10-22, Griz, at Ned's counter: "Can we put Aurdin's portrait in the bottom left and have his text choices be in his speech bubble? / Such that
  // when Aurdin is choosing what to say, his line it answers "I decided to stick around" is still on the screen"): a script that sets sc.hero has that hero's portrait
  // bottom left (HB) and every question's answers in the hero's bubble beside it (BB), the keeper's words paged in their box as a say's, the answers up on the last page
  var HB = { x: 8, y: 146, w: 86, h: 104 }, BB = { x: 104, y: 142, w: RX + RW - 104, h: 108 };
  function Counter(B, o) {
    this.kind = 'counter'; this.opaque = true; this.t = 0; this.B = B; this.o = o; this.st = C.state(B);
    this.id = o.id; this.sheet = (C.SHEETOF[o.id] && C.SHEETOF[o.id](this.st)) || C.PT[o.id] || (C.VENDORS[o.id] || {}).sheet || null; this.face = null; this.wait = null; this.msg = ''; this.hov = -1; this.i = 0; this.done = false; this.regear = false; // (sheet: a counter added after this file, with a keeper's face -- js/mines.js VENDORS.tally, Edric's)
    this.look = (C.VENDORS[o.id] || {}).look || null; // (an unnamed one's costume, held the whole talk: C.GENERIC)
    this.co = o.script(this);
    this.step();
  }
  C.Counter = Counter;
  C.LAYOUT = { portrait: [PX, PY, PW, PH], words: [RX, WY, RW, WH], hero: [HB.x, HB.y, HB.w, HB.h], bubble: [BB.x, BB.y, BB.w, BB.h] };
  Counter.prototype.say = function (lines, face) { return { say: [].concat(lines), face: face }; };
  // the answer under the cursor as a question opens: none on a question that commits -- two answers or more, the confirm key does nothing till the mouse or the arrows
  // pick one (the hire's preselect, his 10-31 Sabeth note "Did pinning the mission count as a first talk without interacting with NPC?": TAKE THE WORK stood under the
  // cursor, and the E that paged her words took it; RULED 11-05, "go with leans"). A one-answer ask (a hero's line to say) keeps its one
  C.preHov = function (w) { return w && w.ask && (w.opts || []).length < 2 ? 0 : -1; };
  Counter.prototype.ask = function (prompt, opts, face) { return { ask: [].concat(prompt), opts: opts, face: face }; };
  Counter.prototype.shelves = function (shop) { return { shelves: shop }; };
  Counter.prototype.setFace = function (f) { if (f) this.face = { anim: f, t0: this.t }; };
  Counter.prototype.step = function (v) {
    var r = this.co.next(v);
    if (r.done) { this.close(); return; }
    this.wait = r.value; this.i = 0; this.hov = C.preHov(this.wait); this.page = 0;
    if (this.wait.face) this.setFace(this.wait.face);
    if (this.wait.say) this.pages = this.paginate(this.wait.say);
    if (this.wait.ask && this.hero) { this.pages = this.paginate(this.wait.ask); this.echo = null; } // (a hero's question: the keeper's words paged, the answers in the bubble)
    if (this.wait.shelves) { this.openShelves(this.wait.shelves); if (D.hours && D.hours.took) D.hours.took(this, 'counter'); } // (a counter visit, 15 minutes on the town's clock: js/hours.js H16.spend, 11-25)
  };
  // the hero's answers up: a question in a hero's talk, on its last page of the keeper's words
  Counter.prototype.bubbling = function () { var w = this.wait || {}; return !!(this.hero && w.ask && this.page >= this.pages.length - 1); };
  Counter.prototype.paging = function () { var w = this.wait || {}; return !!(w.say || (this.hero && w.ask && !this.bubbling())); };
  Counter.prototype.close = function () { if (this.done) return; this.done = true; if (D.top() === this) D.pop(); };
  // the words in the box: each line wrapped, and as many boxes as they need (a page a box)
  Counter.prototype.paginate = function (lines) {
    var rows = [], per = Math.floor((WH - 26) / 10), out = [];
    lines.forEach(function (l, k) { if (k) rows.push(''); rows = rows.concat(D.wrap(l, RW - 18)); });
    for (var i = 0; i < rows.length; i += per) out.push(rows.slice(i, i + per));
    return out.length ? out : [[]];
  };
  // the buttons on the screen now: [{ x, y, w, h, label, go, off }]
  Counter.prototype.buttons = function () {
    var w = this.wait || {}, out = [], self = this;
    if (this.sub) return this.subButtons();
    if (this.paging()) { var last = this.page >= this.pages.length - 1, lk = w.look && this.o && this.o.open && C.lookBox ? C.lookBox(this) : null; out.push({ x: lk ? lk.x + lk.w - 62 : RX + RW - 70, y: lk ? lk.y + lk.h + 3 : WY + WH - 20, w: 62, h: 15, label: w.say && last ? 'OK' : 'NEXT', go: 'next' }); } // (a look's OK sits under its caption, not up by the face: 11-11)
    if (this.bubbling()) return this.bubbleButtons();
    var yo = 0; // (an option may be { label, color }: Ned's Insight, his "insight text a different color"; one too long for its box wraps onto two lines in a taller one)
    if (w.ask && !this.hero) w.opts.forEach(function (lb, k) { var o = typeof lb === 'object' ? lb : { label: lb }, ls = D.textWidth(o.label) > RW - 28 ? D.wrap(o.label, RW - 28) : null, h = ls ? 6 + ls.length * 10 : 16; out.push({ x: RX + 8, y: WY + WH + 8 + k * 19 + yo, w: RW - 16, h: h, label: o.label, lines: ls, color: o.color, off: !!o.off, go: 'opt', k: k }); yo += h - 16; }); // (o.off: greyed, refused -- a long rest inside the 24 hours, 11-05)
    if (w.shelves) {
      var tw = 76;
      out.push({ x: RX, y: 86, w: tw, h: 15, label: 'BUY', go: 'tab', tab: 'buy', on: this.tab === 'buy', off: !this.shop.items || !this.shop.items.length });
      out.push({ x: RX + tw + 6, y: 86, w: tw, h: 15, label: 'SELL', go: 'tab', tab: 'sell', on: this.tab === 'sell', off: this.shop.buys === false });
      out.push({ x: RX + RW - tw, y: 86, w: tw, h: 15, label: 'BACK', go: 'back' });
      var rows = this.rows(), vis = 7;
      this.scroll = Math.max(0, Math.min(this.scroll || 0, rows.length - vis));
      rows.slice(this.scroll, this.scroll + vis).forEach(function (r, k) { out.push({ x: RX, y: 106 + k * 13, w: RW - (rows.length > vis ? 14 : 0), h: 12, label: r.label, right: r.right, go: 'row', k: self.scroll + k, off: r.off, row: true }); });
      if (rows.length > vis) { out.push({ x: RX + RW - 12, y: 106, w: 12, h: 12, label: '▲', go: 'up', off: !this.scroll }); out.push({ x: RX + RW - 12, y: 106 + (vis - 1) * 13, w: 12, h: 12, label: '▼', go: 'down', off: this.scroll + vis >= rows.length }); }
    }
    return out;
  };
  // the hero's answers, a line each in the bubble (wrapped to its width), hovered or picked as any choice
  Counter.prototype.bubbleButtons = function () {
    var out = [], y = BB.y + 6, tw = BB.w - 20;
    this.wait.opts.forEach(function (lb, k) { var o = typeof lb === 'object' ? lb : { label: lb }, ls = D.wrap(o.label, tw), h = 4 + ls.length * 10; out.push({ x: BB.x + 4, y: y, w: BB.w - 8, h: h, label: o.label, lines: ls, color: o.color, off: !!o.off, go: 'opt', k: k, bubble: true }); y += h + 3; }); // (o.off: greyed in the bubble as at the counter -- Asdis's ask, 11-19)
    return out;
  };
  // a first-game shop's greeting said the second game's way, by the shop's id (the first game's content/shops.json left as it is): Marko hires out no guards
  // here (10-22, Griz: "change line for now", on his "Gonna have to let the players hire fighters if we keep Marko's dialogue...")
  // Lucia is Mama (10-28 later, Griz: "Lucia is mama and is saying Higertha's line"): the first game's "Mama mixes, I sell" and "Mama says take it with food" are Higertha's
  // at the hatch (C.SHOP16.higertha), and Mama's counter has the first game's own card for her (content/text.json lucia.card) till her openers (held, his 10-28 note)
  C.GREET = { marko: 'Rope, tents, torches, lanterns. Arrows and bolts by the bundle.', lucia: 'Lucia is behind the counter, sleeves rolled, a mortar going.' };
  C.THANKS = { lucia: ['Two swallows, not one.', 'For the sand or the road, it works the same.'] };
  C.greeting = function (shopId) { var sh = (DS.DATA.shops || {})[shopId]; return C.GREET[shopId] || (sh && sh.greeting); };
  C.thanks = function (shopId, shop) { return C.THANKS[shopId] || (shop && shop.thanks) || ['A fair trade.', 'Yours.', 'Mind how you carry it.']; };
  // the shelves: the first game's js/scenes.js Shop -- its prices, what it buys and at what (the half, or the shop's own rate), the thanks
  Counter.prototype.openShelves = function (id) {
    this.shop = (DS.DATA.shops || {})[id] || { items: [] }; this.shopId = id; this.tab = this.shop.items && this.shop.items.length ? 'buy' : 'sell'; this.scroll = 0; this.cur = 0;
    this.msg = C.greeting(id) || 'Welcome.'; this.setFace('welcoming');
  };
  Counter.prototype.price = function (id) { var o = this.shop.prices && this.shop.prices[id]; return o != null ? o : DS.DATA.items[id].price; };
  Counter.prototype.offer = function (it, id) { var p = id && this.shop.prices && this.shop.prices[id] != null ? this.shop.prices[id] : it.price; return Math.max(1, Math.floor(p * (this.shop.buyRate || 0.5))); }; // (`id`: a shop's own price for what it buys -- Falstaff's sheets, 11-15)
  C.sellable = function (shop, it) { return it.kind !== 'key' && it.price > 0 && (!it.noSell || shop.buysNoSell) && (shop.buysKind ? shop.buysKind.indexOf(it.kind) >= 0 : it.kind !== 'part'); };
  // what a vendor takes in: its own rule (`buys`), else the first game's for its shop -- a quest's magic weapon is magic, so Winters takes it (the first game's buysNoSell)
  C.buys = function (v, shop, id, it) { if (v && v.buys === 'sheets') return /^sheet_/.test(id) && !!(shop.prices && shop.prices[id] > 0); if (v && v.buys === 'magic') return it.kind !== 'key' && it.price > 0 && C.magic(id, it); return C.sellable(shop, it); };
  Counter.prototype.rows = function () {
    var self = this, st = this.st, d = this.shop, v = C.VENDORS[this.id];
    if (this.tab === 'buy') return (d.items || []).map(function (id) { var it = DS.DATA.items[id], p = self.price(id); return { id: id, label: it.name, right: p + ' sp', off: p > st.silver() }; });
    return st.inv.filter(function (s) { var it = DS.DATA.items[s.id]; return it && s.n > 0 && C.buys(v, d, s.id, it); }).map(function (s) { var it = DS.DATA.items[s.id], his = self.id === 'winters' && s.id === C.WRING; return { id: s.id, label: it.name + ' x' + s.n, right: his ? '--' : self.offer(it, s.id) + ' sp', refuse: his }; });
  };
  // WINTERS WON'T BUY BACK HIS OWN RING (RULED 2026-11-25, Griz to the lanes desk, asked "don't let him buy that particular ring?" on the desk's lean: "Yes, refuse it"): the
  // Ring of Water Walking he held for whoever faced the lake (C.WRING, C.wintersRing) shows on his SELL shelf at "--", and offering it is his word, not a sale. The line the
  // seat world-1124's draft in his voice (invented.json winters-keeps-ring-1125)
  C.WINTERS_KEEP = '"Not that one. Keep it -- it was always for whoever faced the lake."';
  // what a keeper says, buying a thing a quest wants: Percy, sold a snake tongue while Ned's is asked for, says so -- and buys it anyway, at his fifth (RULED 10-21
  // night, Griz: "looks good - have percy 'Didn't Ned want one of those?' while the quest is active, but will buy them anyway after saying it"; the house lane's
  // THE SCENE item 12 -- the seat had held one back from his list)
  Counter.prototype.remark = function (id) { return this.shopId === 'percy' && id === C.NED.part && C.nedOpen(this.st) ? C.NED_LINES.percyTongue : null; };
  function stacks(it) { return it.kind === 'use' || !!it.stack; }
  function gear(it) { return it.kind === 'weapon' || it.kind === 'armor' || it.kind === 'shield'; }
  Counter.prototype.buy = function (id, n) {
    var st = this.st, it = DS.DATA.items[id], p = this.price(id);
    if (p * n > st.silver()) { D.sfx('error'); this.msg = L('g.poor'); this.setFace('concerned'); return; }
    st.silver(-p * n); give(st, id, n); D.sfx('coin');
    this.msg = pick(C.thanks(this.shopId, this.shop)); this.setFace('welcoming');
    if (gear(it)) { var fits = st.party.filter(function (h) { return !h.dead && DS.R.canEquip(h, it); }); if (fits.length) this.sub = { kind: 'equip', id: id, fits: fits }; }
  };
  Counter.prototype.sell = function (id, k) {
    var st = this.st, it = DS.DATA.items[id];
    take(st, id, k); st.silver(this.offer(it, id) * k); D.sfx('coin');
    this.msg = this.remark(id) || pick(this.shop.boughtText || ['Done.']); this.setFace('work'); // (his acquisition: unwrapped, looked over, set on the counter)
  };
  // PERCY SELLS WHAT THE PARTY SELLS HIM (RULED 11-22, the house lane's townsfolk-claims item 3, his "have him sell, reselling what barley sells him (available increases when
  // party sells)"): each part he buys goes on his shelf at its price beside the Dome Whorl, his stock growing as the party sells -- kept in the save (flags.percyStock,
  // 'id:n,...'); bought off the shelf, it comes off. The guano and sulfur paper his words price (content/npcs.json percy) is on it once the party has sold him guano
  C.percyStock = function (st) { var o = {}; String((st && st.flags.percyStock) || '').split(',').forEach(function (kv) { var a = kv.split(':'); if (a[0] && +a[1] > 0) o[a[0]] = +a[1]; }); return o; };
  C.percyStockSet = function (st, o) { st.flags.percyStock = Object.keys(o).filter(function (k) { return o[k] > 0; }).map(function (k) { return k + ':' + o[k]; }).join(','); };
  var rowsP0 = Counter.prototype.rows, buyP0 = Counter.prototype.buy, sellP0 = Counter.prototype.sell;
  Counter.prototype.rows = function () {
    var r = rowsP0.apply(this, arguments); if (this.shopId !== 'percy' || this.tab !== 'buy') return r;
    var self = this, st = this.st, stock = C.percyStock(st);
    Object.keys(stock).forEach(function (id) { var it = DS.DATA.items[id]; if (!it) return; var p = self.price(id); r.push({ id: id, label: it.name + ' x' + stock[id], right: p + ' sp', off: p > st.silver() }); });
    return r;
  };
  Counter.prototype.buy = function (id, n) {
    var stock = this.shopId === 'percy' ? C.percyStock(this.st) : null; if (!stock || !stock[id] || (this.shop.items || []).indexOf(id) >= 0) return buyP0.apply(this, arguments);
    n = Math.min(n || 1, stock[id]); var s0 = this.st.silver(); buyP0.call(this, id, n);
    if (this.st.silver() < s0) { stock[id] -= n; C.percyStockSet(this.st, stock); }
  };
  Counter.prototype.sell = function (id, k) {
    sellP0.apply(this, arguments);
    var it = DS.DATA.items[id]; if (this.shopId === 'percy' && it && it.kind === 'part') { var stock = C.percyStock(this.st); stock[id] = (stock[id] || 0) + (k || 1); C.percyStockSet(this.st, stock); }
  };
  // the first game's equip-it-now (js/scenes.js Shop.go): a two-hander takes the shield off, a shield will not go on beside one, what was worn goes to the pack
  Counter.prototype.equip = function (h, id) {
    var st = this.st, it = DS.DATA.items[id], R = DS.R;
    if (it.kind === 'shield') { var w = R.item(h.equip.weapon); if (w && w.weapon && (w.weapon.props || []).indexOf('two-handed') >= 0) { this.msg = h.name + '\'s weapon needs both hands.'; D.sfx('error'); return; } }
    if (it.kind === 'weapon' && (it.weapon.props || []).indexOf('two-handed') >= 0 && h.equip.shield) { give(st, h.equip.shield, 1); h.equip.shield = null; }
    if (h.equip[it.kind]) give(st, h.equip[it.kind], 1);
    take(st, id, 1); h.equip[it.kind] = id; D.sfx('confirm'); this.regear = true;
  };
  function avg(expr) { var m = /^(\d+)d(\d+)$/.exec(String(expr || '')); return m ? +m[1] * (+m[2] + 1) / 2 : 0; }
  // ▲ ▼ = beside each hero who can use it: the first game's better() -- a weapon's average blow and half its to-hit, or the armour class
  C.better = function (h, it) {
    var R = DS.R, slot = it.kind, save = h.equip[slot];
    var score = function () { if (slot === 'weapon') { var d = R.damageExpr(h); return avg(d.dice) + d.mod + R.attackBonus(h) * 0.5; } return R.ac(h); };
    var b = score(); h.equip[slot] = it.id || null; var a = score(); h.equip[slot] = save;
    return a > b ? 1 : a < b ? -1 : 0;
  };
  Counter.prototype.subButtons = function () {
    var s = this.sub, out = [], bx = RX + 8, self = this;
    if (s.kind === 'qty') {
      if (!s.one) out.push({ x: bx, y: 160, w: 26, h: 16, label: '-', go: 'qminus', off: s.n <= 1 }, { x: bx + 90, y: 160, w: 26, h: 16, label: '+', go: 'qplus', off: s.n >= s.max });
      if (!s.one) out.push({ x: bx + 124, y: 160, w: 30, h: 16, label: 'MAX', go: 'qmax', off: s.n >= s.max });
      out.push({ x: bx, y: 186, w: 110, h: 16, label: s.sell ? 'SELL' : 'BUY', go: 'qok' }, { x: bx + 120, y: 186, w: 90, h: 16, label: 'BACK', go: 'qback' });
    }
    if (s.kind === 'equip') {
      s.fits.forEach(function (h, k) { out.push({ x: bx, y: 132 + k * 19, w: RW - 16, h: 16, label: h.name, go: 'who', hero: h, cmp: C.better(h, DS.R.item(s.id) || {}) }); });
      out.push({ x: bx, y: 132 + s.fits.length * 19, w: RW - 16, h: 16, label: 'NOT NOW', go: 'notnow' });
    }
    return out;
  };
  Counter.prototype.press = function (b) {
    var w = this.wait || {}, s = this.sub, self = this;
    if (!b || b.off) { D.sfx('error'); return; }
    D.sfx(b.go === 'back' || b.go === 'qback' || b.go === 'notnow' ? 'cancel' : 'cursor');
    if (b.go === 'next') { if (this.page < this.pages.length - 1) { this.page++; if (this.bubbling()) this.hov = C.preHov(w); } else this.step(); return; } // (onto a hero's answers: NEXT's place under the cursor is not the first answer's -- C.preHov)
    if (b.go === 'opt') { if (b.bubble) this.echo = D.wrap(b.label.replace(/ \(insight\)$/, ''), BB.w - 20); this.step(b.k); return; } // (the hero's line stays in the bubble while the keeper answers)
    if (b.go === 'tab') { this.tab = b.tab; this.scroll = 0; this.cur = 0; if (b.tab === 'sell') { this.setFace('skeptical'); if (!this.rows().length) this.msg = this.shop.nothingText || 'You have nothing I want.'; } return; }
    if (b.go === 'back') { this.shop = null; this.step(); return; }
    if (b.go === 'up') { this.scroll = Math.max(0, this.scroll - 1); return; }
    if (b.go === 'down') { this.scroll++; return; }
    if (b.go === 'row') {
      var r = this.rows()[b.k]; if (!r) return; this.cur = b.k;
      var it = DS.DATA.items[r.id];
      if (this.tab !== 'buy' && r.refuse) { this.sub = null; this.msg = C.WINTERS_KEEP; this.setFace('welcoming'); return; } // (his own ring, offered back: his word, no sale -- C.WINTERS_KEEP, RULED 11-25)
      if (this.tab === 'buy') { var p = this.price(r.id); if (stacks(it)) { var mx = Math.min(99, Math.floor(this.st.silver() / p)); if (mx > 1) { this.sub = { kind: 'qty', id: r.id, n: 1, max: mx, price: p }; return; } } this.buy(r.id, 1); }
      else { var cnt = count(this.st, r.id); if (cnt > 1) { this.sub = { kind: 'qty', id: r.id, n: 1, max: cnt, price: this.offer(it, r.id), sell: true }; this.setFace('skeptical'); return; } this.sub = { kind: 'qty', id: r.id, n: 1, max: 1, price: this.offer(it, r.id), sell: true, one: true }; this.setFace('skeptical'); } // (one of a thing: SELL IT? and its price, SELL or BACK -- 11-24, his NOTES day 8 15:00, Silverton 45,32: "reloading, seems i sold the wrong rope..."; the lean RULED on his "leans otherwise approved")
      return;
    }
    if (s && b.go === 'qminus') { s.n--; return; }
    if (s && b.go === 'qplus') { s.n++; return; }
    if (s && b.go === 'qmax') { s.n = s.max; return; }
    if (s && b.go === 'qok') { this.sub = null; if (s.sell) this.sell(s.id, s.n); else this.buy(s.id, s.n); return; }
    if (s && b.go === 'qback') { this.sub = null; return; }
    if (s && b.go === 'who') { this.sub = null; this.equip(b.hero, s.id); return; }
    if (s && b.go === 'notnow') { this.sub = null; return; }
  };
  Counter.prototype.update = function () {
    this.t++;
    var m = I.mouse, bs = this.buttons(), self = this;
    var hit = m.inside ? bs.filter(function (q) { return m.x >= q.x && m.x < q.x + q.w && m.y >= q.y && m.y < q.y + q.h; })[0] : null;
    if (m.moved || m.click) this.hov = hit ? bs.indexOf(hit) : -1;
    var w = this.wait || {};
    if (m.click && m.inside) {
      if (hit) { this.press(hit); return; }
      if (this.paging() && !this.sub && m.x >= RX && m.x < RX + RW && m.y >= WY && m.y < WY + WH) { this.press(bs[0]); return; } // (a click on the words goes on)
    }
    if (m.wheel && this.shop && !this.sub) { this.scroll = Math.max(0, (this.scroll || 0) + (m.wheel > 0 ? 1 : -1)); m.wheel = 0; }
    var live = bs.filter(function (q) { return !q.off; });
    if (I.repeat('down') || I.repeat('right')) { var k0 = live.indexOf(bs[this.hov]); this.hov = bs.indexOf(live[(k0 + 1) % live.length]); D.sfx('cursor'); }
    if (I.repeat('up') || I.repeat('left')) { var k1 = live.indexOf(bs[this.hov]); this.hov = bs.indexOf(live[(k1 < 0 ? live.length - 1 : k1 - 1 + live.length) % live.length]); D.sfx('cursor'); }
    if (I.pressed('a')) { this.press(bs[this.hov] || (w.say || (this.paging() && !this.sub) ? bs[0] : null)); return; } // (words to page, a hero's question's too, go on; a question's answers wait for a pick -- C.preHov)
    if (I.pressed('b') || m.rclick) { // back: the words go on, a question takes its last answer (LEAVE), the shelves go back
      var back = this.sub ? bs.filter(function (q) { return q.go === 'qback' || q.go === 'notnow'; })[0] : w.say ? bs[0] : w.ask ? bs[bs.length - 1] : bs.filter(function (q) { return q.go === 'back'; })[0];
      this.press(back);
    }
  };
  Counter.prototype.draw = function (ctx) {
    var self = this, W8 = D.WIN8, st = this.st, w = this.wait || {};
    var g = ctx.createLinearGradient(0, 0, 0, D.H); g.addColorStop(0, '#0a0c22'); g.addColorStop(1, '#1a1426'); ctx.fillStyle = g; ctx.fillRect(0, 0, D.W, D.H);
    if (this.o.bg) this.o.bg(ctx, 0, 0, D.W, D.H, false); // (a place's picture behind the screen: the council's night sitting over the Hex's third floor, js/hours.js H16.backdrop)
    // the portrait over its counter
    D.win8(ctx, PX, PY, PW, PH, '#0b1430');
    ctx.save(); ctx.beginPath(); ctx.rect(PX + 3, PY + 3, PW - 6, PH - 6); ctx.clip();
    if (this.o.bg) this.o.bg(ctx, PX + 3, PY + 3, PW - 6, PH - 6, true); // (and behind the one speaking)
    var sh = this.sheet && D.SHEETS[this.sheet], fr = this.look && sh && sh.anims[this.look] ? { anim: this.look, frame: 0 } : C.frameAt(sh, this.face, this.t);
    if (this.o.pic) this.o.pic(ctx, PX + 3, PY + 3, PW - 6, PH - 6, this.t, CY); // (a place's own picture where a keeper's portrait stands: the Glowseep's crews' fire, js/mines.js M.firePic)
    else if (sh && C.drawPortrait(ctx, this.sheet, fr.anim, fr.frame, PX + PW / 2, CY + 1)) { if (this.id === 'ned') C.drawNedRat(ctx, PX + PW / 2, CY + 1, this.t); }
    else if (!(this.bare && this.o.bg)) { // (a page with no one speaking over a place's picture: the place alone -- js/hours.js H16.sitting)
      ctx.fillStyle = '#1c2348'; ctx.beginPath(); ctx.arc(PX + PW / 2, CY - 92, 26, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(PX + PW / 2 - 48, CY - 60, 96, 60); // (no sheet yet, or a keeper with none: a shape)
    }
    if (this.o.room) { ctx.fillStyle = '#0b1430'; ctx.fillRect(PX + 3, CY, PW - 6, PY + PH - 3 - CY); } // (a room, not a shop: no counter under the one speaking -- the council's sittings, js/hours.js H16.sitting, 10-29)
    else { ctx.fillStyle = '#4a2e1a'; ctx.fillRect(PX + 3, CY, PW - 6, PY + PH - 3 - CY); ctx.fillStyle = '#8a5e3a'; ctx.fillRect(PX + 3, CY, PW - 6, 2); ctx.fillStyle = '#2a1a10'; ctx.fillRect(PX + 3, CY + 2, PW - 6, 1); }
    ctx.restore();
    D.text(ctx, '{y}' + this.o.name + '{/}', PX + PW / 2, CY + 9, W8.text, 'center');
    if (!this.o.room) { D.win8(ctx, PX, PY + PH + 4, PW, 22); D.text(ctx, '◆ ' + (st ? st.silver() : 0) + ' silver', PX + 10, PY + PH + 10, W8.text); } // (and no purse)
    // the words
    D.text(ctx, '{y}' + (this.o.place || this.o.name) + '{/}', RX, 10, W8.text);
    if (this.o.what) D.text(ctx, this.o.what, RX, 21, '#9c9cb4');
    if (this.shop) {
      D.win8(ctx, RX, WY, RW, 48);
      D.wrap(this.msg, RW - 18).slice(0, 4).forEach(function (l, i) { D.text(ctx, l, RX + 9, WY + 6 + i * 10, W8.text); });
    } else {
      D.win8(ctx, RX, WY, RW, WH);
      var rows = w.say || (this.hero && w.ask) ? this.pages[this.page] || [] : w.ask ? this.paginate(w.ask)[0] : [];
      rows.forEach(function (l, i) { D.text(ctx, l, RX + 9, WY + 6 + i * 10, W8.text); });
      if ((w.say || (this.hero && w.ask)) && this.pages.length > 1) D.text(ctx, (this.page + 1) + '/' + this.pages.length, RX + 10, WY + WH - 16, '#9c9cb4');
    }
    if (this.hero) this.drawHero(ctx);
    var bs = this.buttons();
    var rws = this.o.bg ? bs.filter(function (q) { return q.row; }) : []; // (the shelves' rows over the floor: a window under the list, as every other part of the screen has -- the prices over bricks unread, 12-10, C.talkBack)
    if (rws.length && !this.sub) { var ry0 = Math.min.apply(null, rws.map(function (q) { return q.y; })), ry1 = Math.max.apply(null, rws.map(function (q) { return q.y + q.h; })), rx0 = Math.min.apply(null, rws.map(function (q) { return q.x; })), rx1 = Math.max.apply(null, rws.map(function (q) { return q.x + q.w; })); D.win8(ctx, rx0 - 3, ry0 - 4, rx1 - rx0 + 6, ry1 - ry0 + 6); }
    if (this.sub) {
      var s = this.sub, it = DS.DATA.items[s.id];
      D.win8(ctx, RX, 104, RW, 140);
      if (s.kind === 'qty') {
        D.text(ctx, '{y}' + (s.sell ? 'SELL' : 'BUY') + (s.one ? ' IT?' : ' HOW MANY?') + '{/}  ' + it.name, RX + 9, 112, W8.text);
        if (!s.one) D.text(ctx, s.n + '', RX + 8 + 58, 164, W8.gold, 'center');
        D.text(ctx, s.n + ' x ' + s.price + ' = ' + (s.n * s.price) + ' sp', RX + 9, 132, W8.text);
      } else D.text(ctx, '{y}EQUIP IT NOW?{/}  ' + it.name + ' -- who takes it?', RX + 9, 112, W8.text);
    }
    bs.forEach(function (q, k) {
      var hov = k === self.hov, on = q.on;
      if (q.bubble) { // (a hero's answer: a line of the bubble, lit under the mouse)
        if (hov) { ctx.fillStyle = W8.sel; ctx.fillRect(q.x, q.y, q.w, q.h); }
        q.lines.forEach(function (l, i) { D.text(ctx, l, q.x + 6, q.y + 2 + i * 10, q.off ? '#6c6c84' : hov ? W8.gold : q.color || W8.text); }); // (q.off: greyed -- Asdis's ask, 11-19)
        return;
      }
      if (q.row) {
        if (hov || (self.cur === q.k && !self.sub && !(bs[self.hov] && bs[self.hov].row))) { ctx.fillStyle = W8.sel; ctx.fillRect(q.x, q.y - 1, q.w, q.h); } // (the row under the mouse, else the last one picked)
        D.text(ctx, q.label, q.x + 6, q.y + 1, q.off ? '#6c6c84' : hov ? W8.gold : W8.text);
        D.text(ctx, q.right, q.x + q.w - 6, q.y + 1, q.off ? '#6c6c84' : W8.text, 'right');
        return;
      }
      ctx.fillStyle = hov ? W8.sel : on ? '#2c2470' : 'rgba(16,18,58,.92)'; ctx.fillRect(q.x, q.y, q.w, q.h);
      ctx.strokeStyle = hov || on ? W8.gold : W8.mid; ctx.strokeRect(q.x + 0.5, q.y + 0.5, q.w - 1, q.h - 1);
      (q.lines || [q.label]).forEach(function (l, i) { D.text(ctx, l, q.x + q.w / 2, q.y + 3 + i * 10, q.off ? '#6c6c84' : hov ? W8.gold : q.color || W8.text, 'center'); });
      if (q.cmp != null) D.text(ctx, q.cmp > 0 ? '▲' : q.cmp < 0 ? '▼' : '=', q.x + q.w - 12, q.y + 3, q.cmp > 0 ? '#58f898' : q.cmp < 0 ? '#f85838' : '#c8d0e8');
    });
    if (this.shop && !this.sub) { // what it is, and who could use it
      var rs = this.rows(), r = rs[Math.max(0, bs[this.hov] && bs[this.hov].row ? bs[this.hov].k : this.cur)], it2 = r && DS.DATA.items[r.id];
      D.win8(ctx, RX, 200, RW, 50);
      if (it2) {
        D.wrap(it2.desc || '', RW - 18).slice(0, 2).forEach(function (l, i) { D.text(ctx, l, RX + 9, 206 + i * 10, '#e0c8a0'); });
        if (gear(it2)) { var x = RX + 9; st.party.forEach(function (h) { var ok = !h.dead && DS.R.canEquip(h, it2), c = ok ? C.better(h, it2) : null, lb = h.name + (ok ? ' ' + (c > 0 ? '▲' : c < 0 ? '▼' : '=') : ''); D.text(ctx, lb, x, 228, !ok ? '#6c6c84' : c > 0 ? '#58f898' : c < 0 ? '#f85838' : '#c8d0e8'); x += D.textWidth(lb) + 10; }); }
        else if (!rs.length) D.text(ctx, this.tab === 'sell' ? (this.shop.nothingText || 'You have nothing I want.') : '', RX + 9, 206, '#9c9cb4');
      } else D.text(ctx, this.tab === 'sell' ? (this.shop.nothingText || 'You have nothing I want.') : 'The shelves are bare.', RX + 9, 206, '#9c9cb4');
    }
    ctx.fillStyle = 'rgba(4,3,10,.95)'; ctx.fillRect(0, D.H - 14, D.W, 14);
    D.hint(ctx, 'click a choice · arrows choose · E pick · X back', D.W / 2, D.H - 11, '#9a96a8', 'center');
  };
  // the hero bottom left, and the bubble beside: the answers while the hero chooses, the line chosen while the keeper answers it
  Counter.prototype.drawHero = function (ctx) {
    var W8 = D.WIN8, h = this.hero, w = this.wait || {}, bs = this.bubbling() ? this.bubbleButtons() : null;
    D.win8(ctx, HB.x, HB.y, HB.w, HB.h, '#0b1430');
    ctx.save(); ctx.beginPath(); ctx.rect(HB.x + 3, HB.y + 3, HB.w - 6, HB.h - 20); ctx.clip();
    var pt = C.heroPortrait(h), fu = C.heroFull(pt);
    if (fu) C.drawPortrait(ctx, fu, 'idle', 0, HB.x + HB.w / 2, HB.y + 3 + C.HERO_BOX.top + D.SHEETS[fu].ay); // (at the keepers' bust, 1x -- the keeper's own face size across the screen -- head and shoulders in the box, the crown C.HERO_BOX.top under its edge: 11-06, his "I thought I had the art dept make the same size as urtusk")
    else if (pt) C.drawPortrait(ctx, pt, 'idle', 0, HB.x + HB.w / 2, HB.y + HB.h - 17); // (his portrait, its cut edge on the name strip; nothing the frame it loads)
    else C.drawHeroFace(ctx, h, HB.x + 3, HB.y + 3, HB.w - 6, HB.h - 20, this.t);
    ctx.restore();
    D.text(ctx, '{y}' + h.name + '{/}', HB.x + HB.w / 2, HB.y + HB.h - 14, W8.text, 'center');
    var echo = !bs && w.say && this.echo, bh = bs ? bs[bs.length - 1].y + bs[bs.length - 1].h + 5 - BB.y : echo ? 8 + echo.length * 10 : 0;
    if (!bh) return;
    bubble(ctx, BB.x, BB.y, BB.w, Math.max(30, bh));
    if (echo) echo.forEach(function (l, i) { D.text(ctx, l, BB.x + 10, BB.y + 6 + i * 10, '#9c9cb4'); });
  };
  C.HERO_BOX = { top: 1 }; // (the bust's frame top under the hero box's inner edge: the cut's crown sits 2 px down its frame, so the hair just clears the edge)
  function bubble(ctx, x, y, w, h) { // (a speech bubble, its tail at the portrait)
    ctx.fillStyle = 'rgba(14,16,46,.96)'; ctx.strokeStyle = '#c8d0e8'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + 4, y + 0.5); ctx.lineTo(x + w - 4, y + 0.5); ctx.lineTo(x + w - 0.5, y + 4); ctx.lineTo(x + w - 0.5, y + h - 4); ctx.lineTo(x + w - 4, y + h - 0.5);
    ctx.lineTo(x + 4, y + h - 0.5); ctx.lineTo(x + 0.5, y + h - 4); ctx.lineTo(x + 0.5, y + 22); ctx.lineTo(x - 9, y + 15); ctx.lineTo(x + 0.5, y + 9); ctx.lineTo(x + 0.5, y + 4); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
  function bubbleDown(ctx, x, y, w, h, tx, ty) { // (a speech bubble whose pointer drops from its foot toward the one speaking, below it)
    var bx = Math.max(x + 8, Math.min(x + w - 22, tx - 4)), by = y + h - 0.5, py = Math.max(by + 4, ty);
    ctx.fillStyle = 'rgba(14,16,46,.96)'; ctx.strokeStyle = '#c8d0e8'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + 4, y + 0.5); ctx.lineTo(x + w - 4, y + 0.5); ctx.lineTo(x + w - 0.5, y + 4); ctx.lineTo(x + w - 0.5, y + h - 4); ctx.lineTo(x + w - 4, by);
    ctx.lineTo(bx + 12, by); ctx.lineTo(Math.round(tx - 6), py); ctx.lineTo(bx, by); ctx.lineTo(x + 4, by); ctx.lineTo(x + 0.5, y + h - 4); ctx.lineTo(x + 0.5, y + 4); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
  function bubbleSide(ctx, x, y, w, h, right, ty) { // (a speech bubble beside the one speaking, its tail off the side toward them at their mouth's height: the hero at the keepers' bust stands beside it, 11-06)
    var c = Math.max(y + 11, Math.min(y + h - 11, ty)), tip = Math.max(c - 8, Math.min(c + 8, ty)), ex = right ? x + w - 0.5 : x + 0.5, tx = right ? x + w + 9 : x - 9;
    ctx.fillStyle = 'rgba(14,16,46,.96)'; ctx.strokeStyle = '#c8d0e8'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + 4, y + 0.5); ctx.lineTo(x + w - 4, y + 0.5); ctx.lineTo(x + w - 0.5, y + 4);
    if (right) { ctx.lineTo(ex, c - 6); ctx.lineTo(tx, Math.round(tip) + 0.5); ctx.lineTo(ex, c + 7); }
    ctx.lineTo(x + w - 0.5, y + h - 4); ctx.lineTo(x + w - 4, y + h - 0.5); ctx.lineTo(x + 4, y + h - 0.5); ctx.lineTo(x + 0.5, y + h - 4);
    if (!right) { ctx.lineTo(ex, c + 7); ctx.lineTo(tx, Math.round(tip) + 0.5); ctx.lineTo(ex, c - 6); }
    ctx.lineTo(x + 0.5, y + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  C.blush = function (ctx, cx, cy, a, k, spread, sz) { if (!(a > 0)) return; k = k || 1; spread = spread || 10; sz = sz || 1; ctx.save(); ctx.fillStyle = 'rgba(255,96,120,' + (0.42 * a).toFixed(3) + ')'; [-1, 1].forEach(function (s) { ctx.beginPath(); ctx.ellipse(Math.round(cx + s * spread * k), Math.round(cy), 6 * k * sz, 3 * k * sz, 0, 0, Math.PI * 2); ctx.fill(); }); ctx.restore(); }; // (`sz`: a smaller face's cheeks -- C.CHEEKS' fourth, Vivian's, 11-05)
  // ---------------------------------------------------------------- THE OPEN SCREEN (o.open: the company scene's alone, js/hours.js H16.papaScene -- 10-30, Griz on the pane:
  // "can we lose the boxes around the characters and jam the edge of their textbox so their portrait overlaps it?", "this one is special for being wordy and outside, council
  // is good until further notice", "extend the top textbox wider and allow fewer lines. Move urtusk more top right, make him smaller a little bit if necessary. run lymens text
  // box underneath, as long as the lengthened top. Try render him about 200% that size (as close as looks good)", "do a rapid 'typing out' of each in order instead of all text
  // instant", "papa's first card should be centered to start the conversation - its narration not dialog"). No frames: the one speaking top right, a little smaller, over the
  // edge of a wide, short words' box; the hero bottom left at twice his size over the bubble, which runs under the top box as long as it; each line typed out in turn, his then
  // the hero's, a click or a key finishing the typing before it goes on; a narration (s.narr) in a box in the middle, no one standing. Every other counter screen is as it was
  // (and after his next notes on the pane: "one of lymen's lines is to barley, try throwing his portrait on the bottom right, lymen size, when papa says finishes saying 'there are
  // some standing around', then remove lymen while papa finishes what he says to barley", "little pause and maybe a code-drawn blush on barley after 'standing around' then cut
  // urtusks text box while he says his line to barley", "maps told me there are certain pixel zooms that work better than others - try find the next size down one for lymen",
  // "Lymen's text bubble top should be just under 'papa urtusk' text (shifted closer to where the text bubble mouth pointer is near lymen's mouth)": the hero one crisp zoom down
  // from 2 -- (2R-1)/R, whole device pixels at the screen's scale D.R, core.js -- the bubble just under the keeper's name, its pointer dropping from its foot to the hero's
  // mouth, the hero standing so his hair just overlaps its foot; a wait's `lead` puts the party's lead bottom right at the hero's size, facing in ('after': once the words are
  // out and a pause), its `blush` a blush on the lead's face, its `noHero` the hero gone)
  C.OPEN = { under: 24, cps: 1.6, papa: { s: 0.8, right: 478, top: 2 }, words: { x: 8, y: 34, h: 56 }, hero: { left: 2, drop: 40 }, narr: { w: 300, h: 66, pad: 34, rows: 16 }, pause: 30, blush: 20, faceZoom: 3 };
  C.OPEN.heroS = function () { var R = Math.max(1, Math.round(D.R || 1)); return Math.max(1, (2 * R - 1) / R); };
  // THE HERO BOX ON AN OPEN SCREEN (11-25, odds-1125 -- his NOTES of 11-22, Silverton: "horrible portrait of barley on Vivian recruiting dialog that blocks the conversation
  // interface..."; then 11-25, "it was the lack of chain portrait (i think) that made him look horrible, but the element placing on screen that blocks the talk isn't an art
  // issue"): a hero answering with no talking portrait for the look worn (Barley in mail before ART-161; a guest) stands in the counter's hero box, his figure's face -- and the
  // box sat on the answers' bubble, laid out for a portrait standing under it, hiding the first answer's start and the rest whole. Now the bubble stands beside the box, its
  // tail at his face, as the flip's already did (openOn)
  C.OPEN.boxGap = 12;
  C.openBoxed = function (sc) { var w = sc.wait || {}; return !!sc.hero && !w.noHero && !C.heroPortrait(sc.hero); };
  // THE SIDES (11-04, the lanes desk; Griz at the inn's supper on the pane: "we want to show the main room with people seated for dinner, and maybe decide what side the
  // portrait shows while they're talking based on what side they're on in the background", after "It's returned to the default solid blue background and boxes. The council
  // scene and lymen/papa conversations look better"): a say or an ask may name who speaks (sc.by, sc.askBy: { name, sheet | unit, side }) -- the one speaking stands top
  // left or top right by their side, the words' box beside them; the hero bottom left or bottom right (sc.heroSide) with the bubble beside; one with no talking portrait
  // shows the face of the figure they wear on the floor (C.drawUnitFace), as a hero without one does. The company scene's shape (speaker right, hero left) is the default
  C.OPEN.papa.left = 2;
  Counter.prototype.by = function (who, lines, face) { var w = this.say(lines, face); w.who = who; return w; };
  // THE LOOK (11-11, the supper seat; Griz on the built supper: "feel like 'gennet looks at him' and 'see's you noticing and eats no more' should get actual looks instead of
  // just text box"): sc.lookAt(who, lines, at) -- the one looking stands as a speaker does, held, with no words' box and no hero; the one looked at (`at`: a speaker's
  // { name, sheet | unit }) stands on the other side; what passes is a caption along the screen's foot, in the look's colour
  C.LOOK = { col: '#d8c8f0', strip: 'rgba(8,10,28,.72)' };
  C.lookBox = function (sc) { var rows = (sc.pages && sc.pages[sc.page]) || [], h = 8 + rows.length * 10, x = Math.round((D.W - RW) / 2), y = Math.max(Math.max(C.openGeo(sc).foot, 128) + 22, Math.round((D.H - 14 - h - 20) / 2) + 10); return { x: x, y: y, w: RW, h: h }; }; // (THE LOOK's caption: the middle of the screen, under the faces -- 11-11, Griz: "Maybe make those pop-ups in the middle?"; its OK right under it, Counter.buttons)
  Counter.prototype.lookAt = function (who, lines, at) { var w = this.say(lines); w.who = who; w.look = true; w.at = at || null; w.noHero = true; return w; };
  Counter.prototype.askBy = function (who, prompt, opts, face) { var w = this.ask(prompt, opts, face); w.who = who; return w; };
  Counter.prototype.spk = function () { var w = this.wait || {}; return w.who || null; };
  Counter.prototype.spSide = function () { var sp = this.spk(); return sp && sp.side === 'left' ? 'left' : 'right'; };
  Counter.prototype.hSide = function () { return this.heroSide === 'right' ? 'right' : 'left'; };
  C.spSheet = function (sc) { var sp = sc.spk(); return sp ? (sp.sheet && D.SHEETS[sp.sheet] ? sp.sheet : null) : sc.sheet; }; // (the one speaking: the wait's, or the counter's own)
  // THE KEEPERS' BUST (11-05 a trial on `&herofull`, the lanes desk, Griz: "do a test of the new NPC scale cut such that more of their bust is included in the hero box with current
  // verse trial on the lymen/papa conversation"; THE RULE since 11-06, faces-1106, on his "why so tiny?", "I thought I had the art dept make the same size as urtusk" and "I thought
  // I approved them and they'd be worked in"): wherever an open screen draws a hero -- the one answering, or the party's lead brought in -- it is that hero's NPC-scale cut
  // (pt_<name>_full, tools/portrait-sheet.py <name>_full: the same pages at the keepers' 150 px bust) at the keeper's own size (C.OPEN.papa.s), the whole bust standing on the
  // screen's foot, the bubble beside; the hero box of a counter screen (Counter.drawHero) and the company's talk (js/company.js CO.face) take the same cut at the keepers'
  // 1x. A hero with no _full cut keeps the hero-size cut, as ever
  C.heroFull = function (pt) { var f = pt ? pt + '_full' : null; return f && D.SHEETS && D.SHEETS[f] ? f : null; };
  C.heroW = function (sc) { var h = sc.hero, pt = h && C.heroPortrait(h), fu = C.heroFull(pt), sh = pt && D.SHEETS[fu || pt]; return sh ? sh.fw * (fu ? C.OPEN.papa.s : C.OPEN.heroS()) : HB.w; };
  C.leadW = function (w) { var ld = w && w.leadHero, pt = ld && C.heroPortrait(ld), fu = C.heroFull(pt); return fu ? Math.round(D.SHEETS[fu].fw * C.OPEN.papa.s) : 0; }; // (the lead brought in at the bust, bottom right: how much of the screen's foot it takes -- the hero's bubble stops short of it)
  C.MOUTH = { pt_lymen_full: [87, 51], pt_aurdin_ochre_full: [71, 52], pt_aurdin_red_full: [70, 53], pt_barley_coat_full: [78, 53], pt_vivian_full: [74, 52],
              pt_lymen: [38, 23], pt_vivian: [33, 22], pt_aurdin_ochre: [31, 23], pt_aurdin_red: [31, 23], pt_barley_coat: [34, 24] }; // (where a hero portrait's mouth is on its frame: the bubble's pointer aims there -- the four re-cut 11-05 from the art desk's dialogue portraits; the bust's, 11-06, read off each cut)
  C.CHEEKS = { pt_barley_coat: [35, 20, 4, 0.45], pt_vivian: [34, 20, 4, 0.45],
               pt_barley_coat_full: [77, 45, 9, 1], pt_vivian_full: [73, 44, 9, 1], pt_aurdin_ochre_full: [70, 45, 9, 1], pt_aurdin_red_full: [69, 45, 9, 1], pt_lymen_full: [84, 44, 10, 1] }; // (a portrait's cheeks on its frame as cut -- the middle, the height, half the spread, and a smaller face's blush size: where C.blush goes)
  Counter.prototype.narr = function (lines) { return { say: [].concat(lines), narr: true }; };
  C.drawPortraitAt = function (ctx, name, anim, frame, x, y, s) {
    if (!s || s === 1) return C.drawPortrait(ctx, name, anim, frame, x, y);
    var sh = D.SHEETS && D.SHEETS[name]; if (!sh) return false;
    if (!D.spr.has(name)) { if (!D.spr.offline) D.spr.load(sh.image); return false; }
    var a = sh.anims[anim] || sh.anims.idle, im = D.images[sh.image];
    ctx.drawImage(im, (frame % a.frames) * sh.fw, a.y, sh.fw, sh.fh, Math.round(x - sh.ax * s), Math.round(y - sh.ay * s), Math.round(sh.fw * s), Math.round(sh.fh * s));
    return true;
  };
  // A PORTRAIT FACES INTO THE SCREEN (11-12, the inn seat; Griz on sacrifice night's full tell, 11-12 0043Z, at the look "until Gennet says her name": "mirror gennet
  // portrait so she's facing the correct direction"): Gennet's portrait is drawn looking screen left -- right when she stands top right, and backwards when a look puts
  // her top LEFT (the one looked at stands opposite the one looking: Elsbeth, come round the table to the right). A portrait named in C.FACES_LEFT is mirrored on the left
  C.FACES_LEFT = { pt_gennet: 1, pt_ingrith: 1, pt_asdis: 1, pt_pyro: 1, pt_elsbethcut: 1, pt_elsbethtub: 1, pt_amara: 1 }; // (pt_amara too, 11-18: she looks screen left as cut, and the wagon night's greeting stands her top left, the inn lady opposite -- js/inn.js In.greeting) // (pt_elsbethcut and its tub page, 11-18, Griz on the Bucket List: "elsbeth should be facing the other way when she catches gennets look (she's looking left like gennet is)" -- the art desk's tub portrait looks screen left as cut)   // (pt_ingrith, 11-12, cutter-ingrith: the art desk's ART-141 drew her looking screen left; pt_pyro: he looks screen left as cut, 11-12)
  C.faceFlip = function (name, side) { return side === 'left' && !!C.FACES_LEFT[name]; };
  C.drawFacing = function (ctx, g, anim, frame) {
    if (!C.faceFlip(g.sheet, g.side)) return C.drawPortraitAt(ctx, g.sheet, anim, frame, g.x, g.foot, g.s);
    ctx.save(); ctx.translate(g.left + g.right, 0); ctx.scale(-1, 1); var r = C.drawPortraitAt(ctx, g.sheet, anim, frame, g.x, g.foot, g.s); ctx.restore(); return r;
  };
  C.nameTag = function (ctx, name, x, y) { var w = D.textWidth(name) + 10; ctx.fillStyle = 'rgba(11,20,48,.85)'; ctx.fillRect(Math.round(x - w / 2), y - 2, w, 12); D.text(ctx, '{y}' + name + '{/}', x, y, D.WIN8.text, 'center'); };
  C.typeLen = function (l) { return String(l).replace(/\{[^}]*\}/g, '').length; };
  C.typeCut = function (l, n) { var out = '', k = 0, i = 0; l = String(l); while (i < l.length && k < n) { if (l[i] === '{') { var j = l.indexOf('}', i); if (j < 0) j = l.length - 1; out += l.slice(i, j + 1); i = j + 1; continue; } out += l[i]; k++; i++; } return out; };
  C.openGeo = function (sc) {
    var O = C.OPEN, nm = C.spSheet(sc), sh = nm && D.SHEETS[nm], sp = sc.spk(), face = !sh && sp && sp.unit, fw = sh ? sh.fw : face ? HB.w + 8 : 217, ax = sh ? sh.ax : face ? (HB.w + 8) / 2 : 114, ay = sh ? sh.ay : face ? HB.h - 20 : 153, s = face ? 1 : O.papa.s;
    var side = sc.spSide(), left = side === 'left' ? O.papa.left : Math.round(O.papa.right - fw * s);
    return { left: left, right: Math.round(left + fw * s), x: left + ax * s, cx: left + fw * s / 2, foot: Math.round(O.papa.top + ay * s), s: s, side: side, sheet: nm, face: !!face };
  };
  // the screen's places, swapped in for an open screen's calls and back (one call at a time: nothing else runs between)
  var SAVED = null;
  function openOn(sc) {
    SAVED = { RX: RX, RW: RW, WY: WY, WH: WH, BB: BB }; var O = C.OPEN, w = sc.wait || {};
    if (w.narr) { // (a narration's box as tall as its wrapped lines, NEXT clear under the last -- never under 66, so a short one is as it was; 11-04, Griz after the supper: "the insight popup and 'fire is let down' popup break the box they're displayed in")
      RW = O.narr.w; var n = 0; [].concat(w.say || []).forEach(function (l, k) { n += (k ? 1 : 0) + D.wrap(l, RW - 18).length; }); // (as paginate counts them: a blank between lines)
      WH = Math.max(O.narr.h, O.narr.pad + Math.min(n, O.narr.rows) * 10); RX = Math.round((D.W - RW) / 2); WY = Math.round((D.H - 14 - WH) / 2);
    }
    else {
      var g = C.openGeo(sc), hr = sc.hSide() === 'right';
      if (g.side === 'left') { RX = g.right + 6; WY = O.words.y; WH = O.words.h; RW = D.W - 8 - RX; } else { RX = O.words.x; WY = O.words.y; WH = O.words.h; RW = g.left - RX; }
      var hw = C.heroW(sc), pt0 = sc.hero && C.heroPortrait(sc.hero), fu = C.heroFull(pt0), boxed = C.openBoxed(sc), bx = fu && !hr ? O.hero.left + hw + 4 : boxed && !hr ? HB.x + HB.w + C.OPEN.boxGap : 0, bw = Math.min(RW, hr ? D.W - 16 - hw - (boxed ? C.OPEN.boxGap : 0) : bx ? D.W - 8 - bx : D.W - 40); // (the bubble as long as the words' box, beside the hero on his side -- at the keepers' bust: clear of him; in the hero box, clear of the box: C.openBoxed)
      var lw = !hr && C.leadW(w); if (lw && bx) bw = Math.min(bw, D.W - 2 - lw - 6 - bx); // (and short of the lead brought in bottom right at the bust, when this wait has one -- the papa beat's "standing about", 11-06)
      BB = { x: hr ? D.W - 2 - hw - 6 - (boxed ? C.OPEN.boxGap : 0) - bw : bx || O.hero.left + 6 + O.under, y: g.foot + 17, w: bw, h: SAVED.BB.h }; // (the bubble's top just under the keeper's name)
      if (w.flip && !hr && !fu) { var fx = boxed ? HB.x + HB.w + C.OPEN.boxGap : O.hero.left + hw + 4; BB ={ x: fx, y: BB.y, w: D.W - 8 - fx, h: BB.h }; } // (THE FLIP, 11-05: its bubble runs taller than an answer's, so it stands beside the hero, clear of them)
    }
  }
  function openOff() { if (!SAVED) return; RX = SAVED.RX; RW = SAVED.RW; WY = SAVED.WY; WH = SAVED.WH; BB = SAVED.BB; SAVED = null; }
  function inOpen(sc, f, args) { if (!sc.o || !sc.o.open || SAVED) return f.apply(sc, args); openOn(sc); try { return f.apply(sc, args); } finally { openOff(); } }
  ['paginate', 'buttons', 'bubbleButtons'].forEach(function (k) { var f = Counter.prototype[k]; Counter.prototype[k] = function () { return inOpen(this, f, arguments); }; });
  // A NEW WAIT IS PAGED IN ITS OWN BOX (11-12, the inn seat; Griz at Sylvia's table on the barn's yard: "i'll raise her as mine falls out her text box, check for other
  // spills"): a press comes from inside the screen's update, where the places of the wait that is UP are swapped in -- so the wait it stepped to was wrapped to the LAST
  // speaker's box (the child's look, a face and a wide box, then Gennet's words in her narrower one: her line ran out past her portrait). The step lays the old places
  // down first, pages the new wait in its own, and leaves the new wait's places standing for whatever the caller does next
  var stepOpen = Counter.prototype.step;
  Counter.prototype.step = function () {
    if (!this.o || !this.o.open || !SAVED) return stepOpen.apply(this, arguments);
    openOff(); try { return stepOpen.apply(this, arguments); } finally { if (!SAVED) openOn(this); }
  };
  // the typing: from a page's first frame, C.OPEN.cps characters a frame, the keeper's words then the hero's answers
  // (THE ASK'S OWN WORDS WITH NO HERO, 11-21, his note on eyes-wagon-bribe-kat-1118: "there was no text above 'take gold'" -- an open screen's ask by one speaking with no hero
  // answering, Amara's bribe, drew its choices under an empty box: its prompt is the box's words now, the first page of it, typed out before the choices take a click)
  Counter.prototype.openRows = function () { var w = this.wait || {}; if (w.ask && !w.say && !this.hero) { var ar = this.askRows; if (!ar || ar.w !== w) ar = this.askRows = { w: w, rows: this.paginate(w.ask)[0] || [] }; return ar.rows; } return w.say || (this.hero && w.ask) ? this.pages[this.page] || [] : []; };
  Counter.prototype.typeSync = function () { var ta = this.typeAt; if (!ta || ta.w !== this.wait || ta.page !== this.page) this.typeAt = { w: this.wait, page: this.page, t0: this.t, doneT: null }; return this.typeAt; };
  Counter.prototype.sinceTyped = function () { var ta = this.typeSync(); if (ta.doneT == null && this.typed()) ta.doneT = this.t; return ta.doneT == null ? -1 : this.t - ta.doneT; };
  Counter.prototype.typeN = function () { return Math.floor((this.t - this.typeSync().t0) * C.OPEN.cps); };
  Counter.prototype.typeTotal = function () {
    var self = this; return inOpen(this, function () {
      var n = self.openRows().reduce(function (a, l) { return a + C.typeLen(l); }, 0);
      if (self.bubbling()) { n += C.beatLen(self.wait); self.bubbleButtons().forEach(function (q) { q.lines.forEach(function (l) { n += C.typeLen(l); }); }); }
      return n;
    }, []);
  };
  Counter.prototype.typed = function () { return !this.o.open || this.typeN() >= this.typeTotal(); };
  // A BEAT BEFORE THE ANSWER (11-15, his playthrough NOTES at the Hex's door: "Alone? should be a question, and should pause a beat before Lymen answers"): a wait's `beat`, in
  // frames, held between the keeper's words typed out and the hero's answer starting -- counted as the characters the typing would have put out in that time; a click skips it
  C.beatLen = function (w) { return w && w.beat ? Math.round(w.beat * C.OPEN.cps) : 0; };
  var update0 = Counter.prototype.update;
  Counter.prototype.update = function () {
    if (!this.o || !this.o.open) return update0.apply(this, arguments);
    if (this.o.tick) this.o.tick(this); // (o.tick: what moves on the floor under an open screen while its words are up -- the floor's own frame does not run under a screen: js/inn.js In.barnYard, 11-12)
    if (!this.typed()) { // (typing: a click or a key finishes it, and goes no further)
      this.t++; var m = I.mouse;
      if ((m.click && m.inside) || I.pressed('a') || I.pressed('b') || m.rclick) this.typeAt.t0 = -1e9;
      return;
    }
    return inOpen(this, update0, arguments);
  };
  var draw0 = Counter.prototype.draw;
  Counter.prototype.draw = function (ctx) { if (!this.o || !this.o.open) return draw0.apply(this, arguments); return inOpen(this, this.drawOpen, [ctx]); };
  Counter.prototype.drawOpen = function (ctx) {
    var self = this, W8 = D.WIN8, w = this.wait || {}, O = C.OPEN, left = this.typeN(), done = this.typed();
    ctx.fillStyle = '#0a0c22'; ctx.fillRect(0, 0, D.W, D.H);
    if (this.o.bg) this.o.bg(ctx, 0, 0, D.W, D.H, false);
    var typed = function (lines, x, y, col) { lines.forEach(function (l, i) { if (left <= 0) return; var L = C.typeLen(l); D.text(ctx, left >= L ? l : C.typeCut(l, left), x, y + i * 10, col); left -= L; }); };
    var rows = this.openRows(), bs = this.buttons();
    if (w.narr) { D.win8(ctx, RX, WY, RW, WH); typed(rows, RX + 9, WY + 6, W8.text); } // (a narration: the middle, no one standing)
    else {
      var g = C.openGeo(this), sp = this.spk(), spL = g.side === 'left', tx = spL ? RX : O.words.x;
      if (!(w.look && w.at)) { D.text(ctx, '{y}' + (this.o.place || this.o.name) + '{/}', tx, 10, W8.text); if (this.o.what) D.text(ctx, this.o.what, tx, 21, '#9c9cb4'); } // (a look at someone: both top corners are faces)
      if (rows.length && !w.look) { D.win8(ctx, spL ? RX - O.under : RX, WY, RW + O.under, WH); typed(rows, RX + 9, WY + 6, W8.text); } // (the box runs under the one speaking's edge, whichever side)
      var sh = g.sheet && D.SHEETS[g.sheet], fr = sp && sp.look && sh && sh.anims[sp.look] ? { anim: sp.look, frame: 0 } : C.frameAt(sh, this.face, this.t); // (the one speaking, top right -- or top left, by their side -- over their box's edge; `look`: an unnamed one in a costume, its still for the whole talk, 12-22)
      if (sh) C.drawFacing(ctx, g, fr.anim, fr.frame);
      else if (g.face) C.drawUnitFace(ctx, sp.unit, g.left + 4, g.foot - (HB.h - 20), HB.w, HB.h - 20, this.t, spL); // (no talking portrait yet: the face of the figure they wear)
      if (sp || sh || g.face) C.nameTag(ctx, sp && sp.name ? sp.name : this.o.name, g.cx, g.foot + 3); // (nobody drawn, nobody named: a place's name hung in the air, 12-23)
      if (w.look) { // (THE LOOK: the one looked at on the other side, the caption along the foot)
        if (w.at) {
          var who0 = w.who, at2 = {}; Object.keys(w.at).forEach(function (k) { at2[k] = w.at[k]; }); at2.side = g.side === 'left' ? 'right' : 'left'; w.who = at2;
          var g2 = C.openGeo(this), sh2 = g2.sheet && D.SHEETS[g2.sheet];
          if (sh2) C.drawFacing(ctx, g2, 'idle', 0); else if (g2.face) C.drawUnitFace(ctx, at2.unit, g2.left + 4, g2.foot - (HB.h - 20), HB.w, HB.h - 20, this.t, g2.side === 'left');
          if (sh2 || g2.face) C.nameTag(ctx, at2.name, g2.cx, g2.foot + 3);
          w.who = who0;
        }
        var lb = C.lookBox(this); ctx.fillStyle = C.LOOK.strip; ctx.fillRect(lb.x, lb.y, lb.w, lb.h); typed(rows, lb.x + 8, lb.y + 4, C.LOOK.col);
      }
      if (this.bubbling()) left -= C.beatLen(w); // (the beat before the answer: the bubble waits it out -- C.beatLen)
      var h = this.hero, pt = h && C.heroPortrait(h), hs = C.OPEN.heroS(), since = this.sinceTyped(), hR = this.hSide() === 'right';
      var hfu = C.heroFull(pt); if (hfu) { pt = hfu; hs = O.papa.s; } // (the keepers' bust, the rule since 11-06 -- C.heroFull)
      var hsh = pt && D.SHEETS[pt], hfoot = hfu ? D.H - 14 : BB.y + O.hero.drop + (hsh ? hsh.ay : 68) * hs, hW = hsh ? hsh.fw * hs : HB.w, hL = hR ? D.W - 2 - hW : O.hero.left; // (his hair just over the bubble's foot; his edge by his side)
      if (h && !w.noHero) {
        var bb = this.bubbling() ? bs.filter(function (q) { return q.bubble; }) : null, echo = !bb && w.say && this.echo;
        var bh = bb && bb.length ? bb[bb.length - 1].y + bb[bb.length - 1].h + 5 - BB.y : echo ? 8 + echo.length * 10 : 0;
        if (bh && (echo || left > 0)) {
          var mo = C.MOUTH[pt] || [42, 25], mx = hR ? hL + hW - mo[0] * hs : hL + mo[0] * hs, my = hfoot - ((hsh ? hsh.ay : 68) - mo[1]) * hs; // (on the right he is mirrored: his mouth counted from his other edge)
          if (hfu) bubbleSide(ctx, hR ? BB.x : BB.x - O.under, BB.y, BB.w + O.under, Math.max(30, bh), hR, my); // (at the bust he stands beside it: the tail off its side at his mouth)
          else if (!hsh) bubbleSide(ctx, BB.x, BB.y, BB.w, Math.max(30, bh), hR, HB.y + 30); // (in the hero box, no talking portrait: the bubble beside the box, its tail at his face -- C.openBoxed, 11-25)
          else bubbleDown(ctx, hR ? BB.x : BB.x - O.under, BB.y, BB.w + O.under, Math.max(30, bh), hR ? mx - 14 : mx + 14, my);
          if (echo) echo.forEach(function (l, i) { D.text(ctx, l, BB.x + 10, BB.y + 6 + i * 10, '#9c9cb4'); });
          else bb.forEach(function (q) { var hov = done && bs.indexOf(q) === self.hov; if (q.shade && C.FLIP && !hov) { ctx.fillStyle = C.FLIP.shade; ctx.fillRect(q.x, q.y, q.w, q.h); } if (hov) { ctx.fillStyle = W8.sel; ctx.fillRect(q.x, q.y, q.w, q.h); } if (q.shade && C.FLIP) { ctx.fillStyle = C.FLIP.bar; ctx.fillRect(q.x, q.y, 3, q.h); if (q.tag && done) D.text(ctx, q.tag, q.x + q.w - 4, q.y + 2, C.FLIP.bar, 'right'); } typed(q.lines, q.x + 6, q.y + 2, q.off ? '#6c6c84' : hov ? W8.gold : q.color || W8.text); }); /* (q.off: a greyed answer in the counter's grey -- Asdis's ask, 11-19) */
        }
        if (hsh) { if (hR) { ctx.save(); ctx.translate(hL + hW, 0); ctx.scale(-1, 1); C.drawPortraitAt(ctx, pt, 'idle', 0, hsh.ax * hs, hfoot, hs); ctx.restore(); } else C.drawPortraitAt(ctx, pt, 'idle', 0, hL + hsh.ax * hs, hfoot, hs); C.nameTag(ctx, h.name, hL + hW / 2, D.H - 28); }
        else { var hx = hR ? D.W - 8 - HB.w : HB.x; D.win8(ctx, hx, HB.y, HB.w, HB.h, '#0b1430'); ctx.save(); ctx.beginPath(); ctx.rect(hx + 3, HB.y + 3, HB.w - 6, HB.h - 20); ctx.clip(); C.drawHeroFace(ctx, h, hx + 3, HB.y + 3, HB.w - 6, HB.h - 20, this.t, hR); ctx.restore(); D.text(ctx, '{y}' + h.name + '{/}', hx + HB.w / 2, HB.y + HB.h - 14, W8.text, 'center'); }
      }
      // the party's lead bottom right, the hero's size, facing in (his portrait mirrored, or his figure's face zoomed and turned): Lymen's line to him, and Papa's after
      var ld = w.leadHero, showLd = ld && (w.lead === true || (w.lead === 'after' && since >= O.pause));
      if (showLd) {
        var lpt = C.heroPortrait(ld), lfu = C.heroFull(lpt); if (lfu) lpt = lfu; // (at the keepers' bust as the hero is, where the lead has its cut: 11-06)
        var lsh = lpt && D.SHEETS[lpt] && D.spr.has(lpt) ? D.SHEETS[lpt] : null, ref = lsh || hsh; // (his own size where he has a portrait, else the hero's)
        // (the largest crisp zoom, no more than the hero's, at which he fits between the keeper's name and the strip, his cut edge on the strip -- at the bust, the keeper's own size)
        var R1 = Math.max(1, Math.round(D.R || 1)), lfoot = D.H - 14, lfit = (lfoot - (C.openGeo(this).foot + 19)) / (ref ? ref.fh : 71), ls = Math.max(1, Math.min(hs, Math.floor(lfit * R1) / R1));
        if (R1 > 1) ls = Math.min(hs, Math.max(1 / R1, Math.floor(lfit * R1) / R1));
        if (lfu) ls = O.papa.s;
        var LW = Math.round((ref ? ref.fw : 77) * ls), LH = Math.round((ref ? ref.fh : 71) * ls), lx = D.W - 2 - LW, ly = Math.round(lfoot - (ref ? ref.ay : 68) * ls);
        if (lpt && !lsh && D.SHEETS[lpt] && !D.spr.offline) D.spr.load(D.SHEETS[lpt].image);
        ctx.save(); ctx.translate(lx + LW, 0); ctx.scale(-1, 1); // (mirrored: looking left, at Lymen and Papa)
        if (lsh) C.drawPortraitAt(ctx, lpt, 'idle', 0, lsh.ax * ls, lfoot, ls);
        else { ctx.beginPath(); ctx.rect(0, ly, LW, Math.max(0, D.H - 14 - ly)); ctx.clip(); var F0 = C.HERO_FACE, z0 = F0.zoom; F0.zoom = O.faceZoom; C.drawHeroFace(ctx, ld, 0, ly, LW, LH, this.t); F0.zoom = z0; }
        ctx.restore();
        var ck = lsh && C.CHEEKS[lpt], bx0 = ck ? lx + LW - ck[0] * ls : lx + LW / 2, by0 = ck ? ly + ck[1] * ls : ly + LH * 0.42; // (mirrored: his cheeks counted from the right)
        if (w.blush || (w.lead === 'after' && since >= O.pause + O.blush)) C.blush(ctx, bx0, by0, Math.min(1, w.blush ? 1 : (since - O.pause - O.blush) / 20), ls, ck ? ck[2] : 10, ck && ck[3]); // (code-drawn: his "maybe a code-drawn blush on barley")
        C.nameTag(ctx, ld.name, lx + LW / 2, D.H - 28);
      }
    }
    if (done) bs.forEach(function (q, k) { // (NEXT, once the words are out)
      if (q.bubble) return; var hov = k === self.hov;
      ctx.fillStyle = hov ? W8.sel : 'rgba(16,18,58,.92)'; ctx.fillRect(q.x, q.y, q.w, q.h);
      ctx.strokeStyle = hov ? W8.gold : W8.mid; ctx.strokeRect(q.x + 0.5, q.y + 0.5, q.w - 1, q.h - 1);
      D.text(ctx, q.label, q.x + q.w / 2, q.y + 3, hov ? W8.gold : W8.text, 'center');
    });
    ctx.fillStyle = 'rgba(4,3,10,.95)'; ctx.fillRect(0, D.H - 14, D.W, 14);
    D.hint(ctx, done ? 'click a choice · arrows choose · E pick · X back' : 'click or E: all the words', D.W / 2, D.H - 11, '#9a96a8', 'center');
  };
  // ---------------------------------------------------------------- THE FLIP (11-05, the supper seat; Griz: "I sort of want the player to be able to flip through characters at the
  // dinner (which have different perception etc. checks) that let the player choose responses and questions of the innkeeps", then "when it's the party's opening in the conversation"
  // and a read "would appear above vivian's conversation options for that turn"): sc.flip(who, prompt, list, at) -- an ask on the open screen whose answers are one hero's at a time,
  // list[i] = { hero, side, key, reads: [lines], opts: [labels] }; the heroes' names in a row at the bubble's head (click one, or left and right), the one shown's silent reads in
  // the insight colour above that hero's answers (never picked); it gives back { at, k, seen: [every i shown while it waited] }. Every other ask is as it was.
  C.FLIP = { foot: 14, more: '▼ MORE', read: '#7CF8E8', off: '#7c7c98', shade: 'rgba(70,110,200,.30)', bar: '#8fb0ff', // (shade, bar: a skill-shaped answer is SHADED, its skill's name at its right, and no die is shown -- RULED 11-07, "have the skill-influenced chat options shaded as such")
    said: /\s*\((insight|perception|deception|persuasion|history|religion|arcana|survival|intimidation)\)$/i };
  C.flipSaid = function (l) { return String(l).replace(C.FLIP.said, ''); }; // (the line as the hero says it: the check's name off its end)
  Counter.prototype.flip = function (who, prompt, list, at) {
    var f = { list: list, at: Math.max(0, Math.min(list.length - 1, at || 0)), seen: {} }, w = this.askBy(who, prompt, list[f.at].opts);
    w.flip = f; f.seen[f.at] = 1; this.hero = list[f.at].hero; this.heroSide = list[f.at].side; return w;
  };
  Counter.prototype.flipTo = function (k) {
    var w = this.wait || {}, f = w.flip; if (!f) return; var n = f.list.length; k = ((k % n) + n) % n; if (k === f.at) return;
    f.at = k; f.seen[k] = 1; f.from = 0; var e = f.list[k]; w.opts = e.opts; this.hero = e.hero; this.heroSide = e.side;
    if (this.typeAt) this.typeAt.t0 = -1e9; // (a flip shows that hero's answers at once: only the first hero's are typed out)
    var bs = this.buttons(), o = bs.filter(function (q) { return q.go === 'opt'; })[0]; this.hov = o ? bs.indexOf(o) : -1; D.sfx('cursor');
  };
  Counter.prototype.flipButtons = function () { // (inside the open screen's places: BB is the bubble's)
    var w = this.wait, f = w.flip, out = [], x = BB.x + 4, y = BB.y + 5, tw = BB.w - 20, W8 = D.WIN8;
    var tab = function (lb, k, color) { var wd = D.textWidth(lb) + 12; out.push({ x: x, y: y, w: wd, h: 12, label: lb, lines: [lb], go: 'flip', k: k, bubble: true, tab: true, color: color }); x += wd + 1; };
    if (f.list.length > 1) { tab('◀', f.at - 1, C.FLIP.off); f.list.forEach(function (e, i) { tab(e.hero.name, i, i === f.at ? W8.gold : C.FLIP.off); }); tab('▶', f.at + 1, C.FLIP.off); y += 15; }
    (f.list[f.at].reads || []).forEach(function (r) { var ls = D.wrap(r, tw); out.push({ x: BB.x + 4, y: y, w: BB.w - 8, h: 4 + ls.length * 10, label: r, lines: ls, go: 'read', off: true, bubble: true, color: C.FLIP.read }); y += 4 + ls.length * 10 + 2; });
    // THE FIT (11-11, Griz at renown 3: "text is enough options its ending up below the screen"): the shown hero's answers are laid from `f.from`; when the rest would
    // run under the screen's foot (C.FLIP.foot) the list stops short and a MORE row turns to the next of them, round to the first. One read and the names stay on every page
    var rows = (w.opts || []).map(function (lb, k) { var o = typeof lb === 'object' ? lb : { label: lb }, mk = (f.list[f.at].marks || [])[k] || {}, ls = D.wrap(o.label, tw - (mk.tag ? D.textWidth(mk.tag) + 10 : 0)); return { o: o, mk: mk, ls: ls, h: 4 + ls.length * 10, k: k }; });
    var foot = D.H - C.FLIP.foot, total = rows.reduce(function (a, r) { return a + r.h + 3; }, 0), fits = y + total <= foot, from = 0, n = 0;
    f.pages = fits ? 1 : 2; // (a bench's: more than one page)
    var row = function (r) { out.push({ x: BB.x + 4, y: y, w: BB.w - 8, h: r.h, label: r.o.label, lines: r.ls, color: r.o.color, shade: !!r.mk.shade, tag: r.mk.tag || null, go: 'opt', k: r.k, bubble: true }); y += r.h + 3; };
    if (fits) { rows.forEach(row); return out; }
    // (the last answer -- TO BED at supper -- stays on every page, under MORE)
    var body = rows.slice(0, -1), tail = rows[rows.length - 1], keep = 15 + tail.h + 3; from = Math.max(0, Math.min(body.length - 1, f.from || 0));
    for (var i = from; i < body.length; i++) { if (n > 0 && y + body[i].h + 3 + keep > foot) break; row(body[i]); n++; }
    f.next = from + n >= body.length ? 0 : from + n;
    out.push({ x: BB.x + 4, y: y, w: BB.w - 8, h: 12, label: C.FLIP.more, lines: [C.FLIP.more], color: C.FLIP.off, go: 'more', bubble: true }); y += 15;
    row(tail);
    return out;
  };
  var bubbleF = Counter.prototype.bubbleButtons;
  Counter.prototype.bubbleButtons = function () { var self = this; if (!(this.wait || {}).flip) return bubbleF.apply(this, arguments); return inOpen(this, function () { return self.flipButtons(); }, []); };
  var pressF = Counter.prototype.press;
  Counter.prototype.press = function (b) {
    var w = this.wait || {}, f = w.flip, self = this;
    if (!f || !b) return pressF.apply(this, arguments);
    if (b.go === 'flip') { this.flipTo(b.k); return; }
    if (b.go === 'read') return;
    if (b.go === 'more') { f.from = f.next || 0; var bs2 = this.buttons(), o2 = bs2.filter(function (q) { return q.go === 'opt'; })[0]; this.hov = o2 ? bs2.indexOf(o2) : -1; D.sfx('cursor'); return; }
    if (b.go === 'opt') { D.sfx('cursor'); this.echo = inOpen(this, function () { return D.wrap(C.flipSaid(b.label), BB.w - 20); }, []); this.step({ at: f.at, k: b.k, seen: Object.keys(f.seen).map(Number) }); return; } // (the hero's line stays in the bubble while the hosts answer)
    return pressF.apply(this, arguments);
  };
  var updateF = Counter.prototype.update;
  Counter.prototype.update = function () {
    var w = this.wait || {}, self = this;
    if (!w.flip || !this.o || !this.o.open || !this.typed()) return updateF.apply(this, arguments);
    return inOpen(this, function () { return self.flipUpdate(); }, []);
  };
  Counter.prototype.flipUpdate = function () { // (left and right flip the hero, up and down the answer, E says it; a click on a name flips, on an answer says it)
    if (!this.bubbling()) return update0.apply(this, arguments);
    this.t++;
    var m = I.mouse, bs = this.buttons(), f = this.wait.flip, opts = bs.filter(function (q) { return q.go === 'opt'; });
    if (!f.hov0) { f.hov0 = 1; this.hov = opts.length ? bs.indexOf(opts[0]) : -1; }
    var hit = m.inside ? bs.filter(function (q) { return m.x >= q.x && m.x < q.x + q.w && m.y >= q.y && m.y < q.y + q.h; })[0] : null;
    if (m.moved || m.click) this.hov = hit && !hit.off ? bs.indexOf(hit) : this.hov;
    if (m.click && m.inside && hit) { this.press(hit); return; }
    if (I.repeat('left')) { this.flipTo(f.at - 1); return; }
    if (I.repeat('right')) { this.flipTo(f.at + 1); return; }
    var k0 = opts.indexOf(bs[this.hov]);
    var more = bs.filter(function (q) { return q.go === 'more'; })[0];
    if (I.repeat('down') && opts.length) { if (more && k0 === opts.length - 1) { this.press(more); return; } this.hov = bs.indexOf(opts[(k0 + 1) % opts.length]); D.sfx('cursor'); } // (down off the last answer shown: the next of them)
    if (I.repeat('up') && opts.length) { this.hov = bs.indexOf(opts[k0 < 0 ? opts.length - 1 : (k0 - 1 + opts.length) % opts.length]); D.sfx('cursor'); }
    if (I.pressed('a')) { var q = bs[this.hov]; this.press(q && (q.go === 'opt' || q.go === 'flip') ? q : opts[0]); }
  };
  var drawOpenF = Counter.prototype.drawOpen;
  Counter.prototype.drawOpen = function (ctx) {
    drawOpenF.apply(this, arguments); var w = this.wait || {};
    if (w.flip && this.bubbling() && this.typed()) { ctx.fillStyle = 'rgba(4,3,10,.95)'; ctx.fillRect(0, D.H - 14, D.W, 14); D.hint(ctx, '◀ ▶ whose words · click a name or a line · up down choose · E say it', D.W / 2, D.H - 11, '#9a96a8', 'center'); }
  };
  // a hero's portrait by the figure the hero wears (js/save.js SV.look): the big bust on the first page of the art desk's package, a still (tools/hero-portrait.py;
  // 10-22, Griz: "The first page of the characters stuff was supposed to have a big one, if you can find that use the one based on the outfit he's in") --
  // Aurdin's Red Mantle out of robes, his Ochre in them
  C.HERO_PT = { aurdin_p3: 'pt_aurdin_red', aurdin_p2: 'pt_aurdin_ochre', lymen_p0: 'pt_lymen', lymen_p1: 'pt_lymen', lymen_p2: 'pt_lymen', barley_p2: 'pt_barley_coat', barley_p3: 'pt_barley_mail', vivian_p0: 'pt_vivian', vivian_p2: 'pt_vivian', vivian_p3: 'pt_vivian' }; // (barley_p3, his chain, on his own chain-mail bust since the art desk's ART-161 came, 11-24 -- the coat's stood in for it the same day on Griz's "if we lack the barley chain portrait the regular portrait is better than what we're using"; cut at the coat's frame and anchor, tools/portrait-sheet.py barley_mail, and C.heroFull finds pt_barley_mail_full for the open screens) (Lymen's talking portrait, art-wanted §33, cut mirrored to sit bottom left: the company scene, js/hours.js H16.papaScene, 10-30; Vivian's, art-wanted §37, the same way, 11-05)
  C.heroPortrait = function (h) { var pt = C.HERO_PT[C.heroSheet(h)]; return pt && D.SHEETS && D.SHEETS[pt] ? pt : null; };
  // a hero with no portrait: the figure the hero wears on the floor, turned to the keeper (south-east), head and shoulders at HERO_FACE.zoom, breathing in its idle
  C.HERO_FACE = { facing: 7, zoom: 3, anim: 'idle', above: 4 }; // (at 2 the whole figure shows small; at 3 the head and the mantle: the seat's eye, 10-22)
  C.heroSheet = function (h) { var id = h.key || h.id, L0 = D.save && D.save.look ? D.save.look(id, null, h) : null; return (L0 && L0.sheet) || id + '_p0'; };
  C.drawHeroFace = function (ctx, h, x, y, w, hh, t, mirror) { return C.drawSheetFace(ctx, C.heroSheet(h), C.HERO_FACE.facing, x, y, w, hh, t, mirror); };
  C.drawSheetFace = function (ctx, name, facing, x, y, w, hh, t, mirror) { // (a figure's head and shoulders off its sheet, at HERO_FACE.zoom; mirrored to face in from the right)
    var F = C.HERO_FACE, sh = name && D.SHEETS && D.SHEETS[name]; if (!sh) return false;
    if (!D.spr.has(name)) { if (!D.spr.offline) D.spr.load(sh.image); return false; }
    var fr = D.spr.frameAt(name, F.anim, facing, t); if (!fr || !fr.img) return false;
    var sw = w / F.zoom, sht = hh / F.zoom, sx = fr.sx + fr.ax - sw / 2, sy = fr.sy + Math.max(0, fr.ay - (sh.top || 52) - F.above);
    ctx.save(); ctx.imageSmoothingEnabled = false; if (mirror) { ctx.translate(x + w, 0); ctx.scale(-1, 1); x = 0; } ctx.drawImage(fr.img, Math.round(sx), Math.round(sy), sw, sht, x, y, w, hh); ctx.restore();
    return true;
  };
  // one speaking with no talking portrait (the Halfway Inn's people till art-wanted section 35 comes back): the face of the figure they wear on the floor, turned in toward the screen's middle
  C.drawUnitFace = function (ctx, u, x, y, w, hh, t, fromLeft) {
    D.win8(ctx, x - 3, y - 3, w + 6, hh + 6, '#0b1430');
    if (!u || !u.sheet) return false;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, hh); ctx.clip();
    var ok = C.drawSheetFace(ctx, u.sheet, D.spr.facingFor(fromLeft ? 1 : -1, 1), x, y, w, hh, t, false);
    ctx.restore(); return ok;
  };

  // THE GAME BEHIND THE WORDS, THE DEFAULT (2026-12-09, the tandem seat solskaft-end-1209; Griz, from the pane at the highway gate's bar: "1 - default to game-as-dialog-background
  // format, with exception for shops I guess?", then to the lanes desk, "3 default policy for all, but I was at opening the gate when i typed it"): a talk with someone on a floor
  // opens on THE OPEN SCREEN (below: the floor as the camera has it, dimmed, under the words; the one speaking top right, the party's lead answering) -- as the inn's suppers,
  // Papa Urtusk's and Ásdís's offer did already. The exception is a shop: a keeper with shelves (a shop, a script that opens them, Winters', Ned's work) or a counter reached by
  // its building's door (a store, the inn's rooms, the chapel) keeps the counter screen. A screen made by a scene itself (new C.Counter) is that scene's own, as before
  C.floorShot = function (B) {
    return function (ctx, x, y, w, h, behind) {
      if (behind || !D.ui || !D.ui.drawBattle) return false;
      var cards0 = B.cards; B.cards = [];
      ctx.save(); try { D.ui.drawBattle(ctx, B); } catch (e) { ctx.restore(); B.cards = cards0; return false; } ctx.restore(); B.cards = cards0;
      ctx.fillStyle = (D.hours && D.hours.SHOT && D.hours.SHOT.dim) || 'rgba(8,10,28,0.2)'; ctx.fillRect(0, 0, D.W, D.H); return true;
    };
  };
  // THE SERVICES THAT KEEP THEIR COUNTER (2026-12-10, the keepers seat keepers-1210, on the lanes desk's slot of his "have lanes slot that for next session"): a keeper
  // whose script sells, or takes silver for a service across a counter, keeps the counter screen -- named here, one by one, so a script's words cannot move a keeper by
  // chance (the 12-09 test read each script's source for "shelves", "C.inn", "C.chapel" or "services", and the inn's, the leech-house's, Venn's, Hessle's, Marta's, Merrick's
  // and Sylvia's carried none of them). The Hex's hatches and Mama's (shelves); Cassia's rooms, Aldwin's floor, Davos's stitching, Venn's (the rest offers and the stitch
  // paid); Hessle's scales; Marta's pies cooked for silver; Merrick's window; Sylvia's reading (five silver the cup); the Hex's bar (a gallon and a short rest).
  // A word at a door with no room behind it (Mela at the Stew's, Mical, Brennan at the forge, Venn Hale, Tam, Kess) is a talk, over the game, unless its keeper is one of these
  // (Venn the barber stitches at his): the 12-09 rule kept every door's word on the counter, and his rule's one exception is a shop
  C.COUNTER = { hatch: 1, lucia: 1, inn: 1, chapel: 1, leech: 1, barber: 1, hessle: 1, marta: 1, lantern: 1, swann: 1, bar: 1 };
  C.isShopTalk = function (v, shop, door) {
    if (shop || v.shop || v.own || v.script === 'winters' || v.script === 'ned' || C.COUNTER[v.script]) return true;
    var f = v.script && C.SCRIPTS[v.script]; return !!f && /shelves/.test(String(f));
  };
  // SILVERTON TURNED (2026-12-10, keepers-1210): its floors -- the street, a room off it, the Hex -- held on the counter screen 12-09 till a pass of their own; turned now,
  // the house rule there too. A floor named here keeps the counter screen for every talk on it (none: the switch stays for a floor that must)
  C.OPEN_HELD = {};
  C.talkOpen = function (B, id, v, shop, door) {
    var def = D.roam && D.roam.def;
    if (!B || !B.roam || !def || C.OPEN_HELD[def.key] || !D.ui || !D.ui.drawBattle || C.isShopTalk(v || {}, shop, door)) return null;
    return { room: true, open: true, bg: C.floorShot(B) };
  };
  // THE COUNTER OVER THE GAME TOO (2026-12-10, keepers-1210; Griz, to the lanes desk, on the seat's three questions: "Keepers - switches broke gates once, shelf interface would
  // look fine with game background as far as I can tell"): a shop or a service keeps its counter screen -- its portrait over the counter, its words, its shelves, its purse,
  // every button where it was -- and the floor the party stands on is drawn behind it, dimmed as the open screen's is, where the screen's own dark gradient was. Only the
  // backdrop: no switch, nothing a bench clicks moves. A screen a scene makes for itself keeps its own (new C.Counter with its own bg)
  C.talkBack = function (B) {
    var def = D.roam && D.roam.def;
    return B && B.roam && def && D.ui && D.ui.drawBattle ? { bg: C.floorShot(B) } : null;
  };
  // ---------------------------------------------------------------- at a counter or a door: the screen up, the floor waiting under it (js/town.js T.fire)
  C.talk = function* (B, id, door) {
    C.shop16();
    if (D.house && D.house.trail) D.house.trail('talk', id); // (the trail his NOTES carry: deep16/js/house.js H.trail)
    var N = ((DS.DATA || {}).npcs || {})[id] || {}, T = D.town, kp = B.roam && D.roam.def && D.roam.def.keeper && D.roam.def.keeper.id === id ? D.roam.def : null;
    var v = C.VENDORS[id] || {}, shop = (DS.DATA.shops || {})[v.shop];
    var nm = v.name || (door && door.name) || T.KEEPER['shop:' + id] || T.KEEPER['warp:' + id] || T.KEEPER['keeper:' + id] || T.KEEPER['inn:' + id] || N.name || id; // (inn: Cassia's)
    var rm = !kp && B.roam && D.roam.def && D.roam.def.room && (D.roam.def.beside || {})[id] ? D.roam.def : null; // (one who stands beside the keeper: Ned at Percy's)
    var o = { id: id, name: nm, place: kp ? kp.name : rm ? rm.name : (door && door.name) || nm, what: kp ? (kp.name !== nm ? nm + ' at the counter' : '') : rm ? nm + ', behind the counter' : (door && door.what) || '' };
    o.script = v.script === 'winters' ? function (sc) { return C.winters(sc); } : v.script === 'ned' ? function (sc) { return C.ned(sc, B); } : v.script && C.SCRIPTS[v.script] ? function (sc) { return C.SCRIPTS[v.script](sc, B, id); } : shop && !v.own ? function (sc) { return C.shopkeeper(sc, B, id); } : function (sc) { return C.keeper(sc, B, id); };
    if (shop) o.place = shop.name;
    var oo = (C.talkOpen && C.talkOpen(B, id, v, shop, door)) || C.talkBack(B); if (oo) Object.assign(o, oo); // (a talk on the open screen, the floor dimmed behind the words: C.talkOpen below, 12-09)
    var Hc = D.hours && D.hours.spend && B && B.roam && D.hours.townFloor(B) ? D.hours : null, c0 = Hc ? Hc.clockAt(B) : null; // (the town's clock by what the party does: js/hours.js H16.spend, 11-25)
    var sc = new Counter(B, o); D.push(sc);
    while (!sc.done) yield 1;
    if (sc.regear && B.roam && D.roam.regear) D.roam.regear(B); // (bought and put on: the floor's figures wear it -- js/roam.js R.regear)
    if (sc.next) yield* sc.next(B); // (what the talk leads to once the screen is down: a night slept -- C.inn, C.chapel)
    if (Hc && Hc.clockAt(B) === c0) Hc.spend(B, Hc.tookMin(sc)); // (a talk 10 minutes, a counter 15, a service its length -- unless the visit's own bed, rest or wait moved the clock: that is its length)
  };
  // a keeper whose sales are to come: their word (and its doing) -- a shopkeeper with no word of their own says their first-game shop's greeting -- then a line
  // for the counter (js/town.js T.fire's, as before the screen)
  C.keeper = function* (sc, B, id) {
    // (their words, else their shop's greeting, else a welcome: no "Their scene is the 8-bit's; on the grid it is to come.", "The counter -- buying and selling -- is to come."
    // or "Griz's own: the counter waits on his word." since 11-16 (11-16, Griz: "the is to come lines is either removed or built, not reworded" -- removed, the words-and-boxes seat); a vendor's own `wait` line still said where it is one)
    var said = C.words(B, id), shop = (DS.DATA.shops || {})[id], v = C.VENDORS[id] || {};
    if (!said.length) said = [(shop && shop.greeting) || 'Welcome.'];
    yield sc.say(said.concat(v.wait ? ['{g}' + v.wait + '{/}'] : []), 'welcoming');
  };

  // a vendor with a shop and no scene of its own (one line in C.VENDORS opens it): their word, then THE SHELVES / LEAVE -- the first game's shop on this screen.
  // Words that fit the box are the question itself, no OK before it (10-28, Griz: "Have we already addressed superfluous 'ok' (when a keeper's text is a single line, no
  // point in having to click 'ok' for shelves and leave."); more than a box, the pages first as before, the last line the question
  C.oneBox = function (lines) { return Counter.prototype.paginate([].concat(lines)).length <= 1; };
  C.shopkeeper = function* (sc, B, id) {
    var said = C.words(B, id), shop = (DS.DATA.shops || {})[C.VENDORS[id].shop], wings = C.VENDORS[id].shop === 'percy' && count(sc.st, 'batwings') > 0; // (the wings he won't have, sent on to Marta: the first game's S.percyShop)
    if (!said.length) said = [C.greeting(C.VENDORS[id].shop) || 'Welcome.']; // (no word of their own: the shop's greeting -- the placeholder line removed 11-16)
    var q = said.concat(wings ? L('percy.wings') : []), one = C.oneBox(q), face = wings && one ? 'skeptical' : 'welcoming';
    if (!one) { yield sc.say(said, 'welcoming'); if (wings) yield sc.say(L('percy.wings'), 'skeptical'); q = said[said.length - 1]; }
    while ((yield sc.ask(q, ['THE SHELVES', 'LEAVE'], face)) === 0) { yield sc.shelves(C.VENDORS[id].shop); face = 'welcoming'; }
  };

  // ---------------------------------------------------------------- Ambrose Winters (the first game's js/events.js S.winters and S.wintersWork, on the grid). His words
  // are the first game's (content/text.json winters.*); the one new line is the JOURNAL's hint, the grid's menu named (invented.json winters-journal-grid)
  // THE RING OF BINDING AT THE LEAD'S 3RD (11-05, the Winters seat, winters-1105; the Halfway Inn lane's item 8): the first game's scene (S.winters: given at the main's 4th, RULED
  // 09-23) at the second game's 3rd -- RULED 10-29, the difficulty, Griz: "1 - change Winters requirement" -- in the first game's words: Elsbeth's errand said by the one who leads
  // (winters.askLake), "you are not yet ready" below it (winters.watching, his words 09-25), then "Now you're ready." and the ring, put on whoever has a finger free (the lead
  // first); not ready, his look as the talk ends names level 3 (winters.notReady). invented.json winters-ring-at-3-1105
  C.RING_LVL = 3;
  // WINTERS' RING IS THE RING OF WATER WALKING (RULED 2026-11-16, Griz: "We could script the chuul to target that ring wearer and have Winters make it the ring he was holding for someone ready for the chuul", then "Yes to both."): the SRD's ring (content/items.json ringwaterwalking,
  // js/grid.js G.waterWalker), and the thing in the lake goes for its wearer on the rounds the Ring of Binding named (js/secondact.js A.lakeFight). Every check of
  // Winters' ring reads C.WRING; an older save's Ring of Binding becomes it as the save is read (js/house.js H.ringNow). invented.json winters-ring-waterwalking-1116
  C.WRING = 'ringwaterwalking';
  C.leadOf = function (st) { var rec = D.house && D.house.playing && D.house.cur, k = rec && rec.lead, p = st.party.filter(function (h) { return h && !h.dead; }); return p.filter(function (h) { return (h.key || h.id) === k; })[0] || p[0] || st.party[0] || null; };
  C.ringReady = function (st) { var ld = C.leadOf(st); return !!ld && (ld.lvl || 1) >= C.RING_LVL; };
  // THE RING AFTER THE LAKE (RULED 2026-11-18, Griz: "If they talk to Winters after it's dead, he gives the ring 'I was saving this for ... you didn't need it, but maybe
  // it will serve you well' - then he tells the history of the inn, first wife was the daughter of a friend of his"): the thing in the lake dead by any door and the ring
  // not had, his ring for nothing at any level, then the inn's history as the realm has it (TarlynsPit/wiki/halfway-inn-and-lake.md "The history", CANON 11-11: the
  // trader's Half-Cellar, the road friend's family and the grandson's gambling, Doran the freed fighter given the inn, the good years with Anwen and Tobin, the thing down
  // the drainage, Anwen gone the third night; Gennet after) -- Anwen the daughter of a friend of his. The lines the seat's drafts on his shape (invented.json winters-lake-ring-1118)
  C.WINTERS_LAKE = {
    give: ['Winters takes a plain ring out of a drawer and turns it over in his fingers. "I was saving this for the thing in the lake."', '"You didn\'t need it. But maybe it will serve you well."'],
    history: ['He sits back. "That inn was a trader\'s once. The Half-Cellar, they called it then. He did well enough off it to pay for a proper inn, and a road friend of his kept it. That family kept it till a grandson gambled it away."',
      '"The man who won it bet on a slave who fought his way free. Doran. He won so much on him that he gave him the inn."',
      '"Anwen was the daughter of a friend of mine. She married Doran, and for a few years that was the best stop on the road. Then something came down the drainage from the bogs. The third night, she was gone. Tobin too, in the end."',
      '"Gennet came after. The rest you know better than I do."'],
    text: 'Ambrose Winters, Acquisitions & Estates, Fountain Street. The thing in the lake is dead, and Winters has something for you anyway.',
    step: 'Winters, on Fountain Street: the thing in the lake is dead, and he has something for you anyway.',
    doneText: 'The Ring of Water Walking, which Winters was saving for the thing in the lake. You didn\'t need it.' };
  C.wintersRing = function* (sc, lake) {
    var st = sc.st, f = st.flags, ld = C.leadOf(st), WL = C.WINTERS_LAKE;
    if (!lake) yield sc.say(L('winters.ready'), 'welcoming');
    D.sfx('ring'); give(st, C.WRING, 1); f.wintersRing = 1; if (lake) f.wintersLakeRing = 1;
    yield sc.say(lake ? WL.give : L('winters.ring'), 'attentive');
    var free = function (h) { return h && h.equip && !h.dead && (!h.equip.ring || !h.equip.ring2); }; // (two ring fingers on the grid: camp.js SLOTS ring, ring2)
    var who = free(ld) ? ld : st.party.filter(free)[0] || ld;
    if (who && who.equip && (yield sc.ask(L('winters.equipAsk', { name: who.name }), ['YES', 'NO'], 'attentive')) === 0) {
      var slot = !who.equip.ring ? 'ring' : !who.equip.ring2 ? 'ring2' : 'ring';
      if (who.equip[slot]) give(st, who.equip[slot], 1);
      who.equip[slot] = C.WRING; take(st, C.WRING, 1); sc.regear = true; D.sfx('confirm');
    }
    if (D.house && D.house.trail) D.house.trail('ring', 'Winters gave the Ring of Water Walking' + (who && who.equip && (who.equip.ring === C.WRING || who.equip.ring2 === C.WRING) ? ', on ' + who.name : ', to the pack') + (lake ? ', the lake dead' : '') + ' (the lead at ' + (ld ? ld.lvl : '?') + ')');
    if (lake) { f.wintersInnTold = 1; yield sc.say(WL.history, 'attentive'); } // (the inn's history, after the ring: his "then he tells the history of the inn")
  };
  // BACK TO WINTERS AFTER THE LAKE, THE RING HAD (RULED 2026-11-24, Griz to the lanes desk, verbatim: "world seat winters question is yes (it had asked to keep when you're ready
  // mission open til monster was dead, i said keep it open after monster and make them go to winters and get the same history they get if they kill it without picking up the
  // ring"): WHEN YOU'RE READY stays open past the lake to a last step, Winters on Fountain Street (C.RING_LAKE.back), and talking to him there he hears it is done and tells the
  // inn's history, the same lines the lake-first path has after his ring (C.WINTERS_LAKE.history); wintersInnTold closes the mission. His word before the history the seat
  // world-1124's draft (invented.json ring-lake-night-1124)
  C.wintersAfterLake = function* (sc) {
    var f = sc.st.flags; yield sc.say(C.RING_LAKE.heard, 'attentive');
    f.wintersInnTold = 1; yield sc.say(C.WINTERS_LAKE.history, 'attentive');
    if (D.house && D.house.trail) D.house.trail('ring', 'Winters told the inn\'s history, the lake dead and his ring worn');
  };
  C.winters = function* (sc) {
    var st = sc.st, f = st.flags, ld = C.leadOf(st), had = function () { return count(st, C.WRING) > 0 || st.party.some(function (h) { return h.equip && (h.equip.ring === C.WRING || h.equip.ring2 === C.WRING); }); };
    if (!f.wintersMet) {
      f.wintersMet = 1;
      yield sc.say(L('winters.first'), 'attentive');
      yield sc.say(L('winters.words'), 'welcoming');
      if (st.party.some(function (h) { return (h.key || h.id) === 'vivian' && !h.dead; })) yield sc.say(L('winters.vivian'), 'skeptical');
    }
    // Elsbeth sent you (the first game's, RULED 09-25): the one who leads says so, and hears why not yet
    if (f.elsbethSent && !f.wintersAsked && !had() && !f.lakeDone) {
      f.wintersAsked = 1;
      yield sc.say(['{y}' + (ld ? ld.name : 'The party') + ':{/} "' + L('winters.askLake') + '"'], 'attentive');
      if (!C.ringReady(st)) yield sc.say(L('winters.watching'), 'attentive');
    }
    if (!had() && f.lakeDone && !f.wintersRing) { yield* C.wintersRing(sc, true); return; } // (the lake dead first: his ring anyway, and the inn's history -- C.WINTERS_LAKE, RULED 11-18)
    if (had() && f.lakeDone && !f.wintersInnTold) { yield* C.wintersAfterLake(sc); return; } // (the ring had and the lake dead: back to him for the inn's history -- C.wintersAfterLake, RULED 11-24)
    if (!had() && !f.lakeDone && C.ringReady(st)) { yield* C.wintersRing(sc); return; } // (the first game's: the ring ends the talk)
    // (an errand brought back closes as soon as you walk in, and the next one comes with it -- the first game's playtest 09-25 round four)
    var notReady = function () { // (once at each of the lead's levels below the 3rd, as the talk ends: the first game said it at every leaving; the JOURNAL keeps it between)
      var lv = ld ? ld.lvl || 1 : 1; if (had() || f.lakeDone || C.ringReady(st) || f.wintersLooked === lv) return null;
      f.wintersLooked = lv; return sc.say(L('winters.notReady', { lvl: lv, at: C.RING_LVL }), 'skeptical');
    };
    var back = (f.wErrA && !f.wErrADone && f.wValued) || (f.wErrB && !f.wErrBDone && f.wPaid);
    if (back) {
      yield* C.wintersWork(sc);
      if (f.wErrADone && !f.wErrB && (yield* C.wintersWork(sc)) === 'leave') { var n0 = notReady(); if (n0) yield n0; return; }
    }
    while (true) {
      var a = yield sc.ask(L(had() ? 'winters.after' : 'winters.menu'), ['WORK', 'THE SHELVES', 'LEAVE']);
      if (a === 0) { if ((yield* C.wintersWork(sc)) === 'leave') break; }
      else if (a === 1) {
        if (!f.wErrADone) { yield sc.say(L('winters.shelvesShut'), 'concerned'); continue; }
        yield sc.shelves('winters');
      } else break;
    }
    var n1 = notReady(); if (n1) yield n1; // (the first game's: his look as you go, the level named)
  };
  // an offer of work or a mission, any keeper's (10-21, Griz, on the counter: "Need to 'not now' option the work/mission 'offers'"): its words, the last as the
  // question, then TAKE IT or NOT NOW -- NOT NOW (a click, or X) closes it untaken, and it is offered again on a later visit. True when taken
  C.offerWork = function* (sc, lines, face) {
    lines = [].concat(lines);
    if (lines.length > 1) yield sc.say(lines.slice(0, -1), face);
    return (yield sc.ask(lines[lines.length - 1], ['TAKE IT', 'NOT NOW'], face)) === 0;
  };
  C.wintersWork = function* (sc) {
    var st = sc.st, f = st.flags, items = DS.DATA.items;
    if (!f.wErrA) {
      if (!(yield* C.offerWork(sc, L('winters.errandA'), 'attentive'))) { yield sc.say(C.LINES.notNow, 'attentive'); return; }
      f.wErrA = 1; give(st, 'estatepapers', 1); D.sfx('chest');
      yield sc.say(L('g.got', { item: items.estatepapers.name }));
      var keptW = C.quests(st).some(function (q) { return q.id === f.pin && !q.done; }); if (!keptW) f.pin = 'errands'; // (pinned only when nothing live is -- RULED 11-18, his "we don't need to ever take the quest marker from what was pinned by player": Finding Work's first card is the JOURNAL's lesson now, js/hours.js H16.LINES.lesson; his 11-15 note C's When You're Ready can no more take it than the errand can) (the first errand teaches the journal: the first game's playtest 09-25; and since 11-15 over a pin these papers just finished -- Finding Work, done on wErrA -- his playthrough NOTES at Winters': "'when your ready' ended up pinned instead of the one he just gave you to carry papers")
      f['q:errands'] = 1; // (his own word on the JOURNAL below: no card of its opening besides -- js/hours.js H16.missionDue)
      yield sc.say(D.keys(keptW ? C.LINES.journalKept : C.LINES.journalGrid));
      return 'leave';
    }
    if (!f.wErrADone) {
      if (!f.wValued) { yield sc.say(L(f.wSealed ? 'winters.errandAtoCasper' : 'winters.errandAtoAndroit'), 'skeptical'); return; }
      take(st, 'estatepapers', 1); f.wErrADone = 1;
      yield sc.say(L('winters.errandAdone'), 'welcoming');
      st.silver(12); D.sfx('coin'); yield sc.say(L('g.foundSilver', { n: 12 }));
      return;
    }
    if (!f.wErrB) {
      if (!(yield* C.offerWork(sc, L('winters.errandB'), 'attentive'))) { yield sc.say(C.LINES.notNow, 'attentive'); return; }
      f.wErrB = 1; give(st, 'debtpurse', 1); D.sfx('chest');
      yield sc.say(L('g.got', { item: items.debtpurse.name }));
      return 'leave';
    }
    if (!f.wErrBDone) {
      if (!f.wPaid) { yield sc.say(L(f.wSigned ? 'winters.errandBtoBrennan' : 'winters.errandBtoMical'), 'skeptical'); return; }
      f.wErrBDone = 1;
      yield sc.say(L('winters.errandBdone'), 'welcoming');
      st.silver(20); give(st, 'potion', 1); D.sfx('coin');
      yield sc.say([L('g.foundSilver', { n: 20 }), L('g.got', { item: items.potion.name })]);
      yield sc.say(C.renown(st, 1, 'renown.errandB'), 'welcoming');
      return;
    }
    yield sc.say(L('winters.noWork'), 'concerned');
  };

  // ---------------------------------------------------------------- SILVERTON'S SERVICES (10-22, the services seat, started by the lanes desk on his word: "do we have anyone
  // adding functionality to silverton NPCs (the Inn, the Free church sleep, etc?)", then "Start a seat on Silverton's services: Cassia's rooms, Aldwin's chapel sleep, Davos's
  // leech-house, Hessle's board, Merrick's sendings, from the first game's scenes"). The first game's own scenes (js/events.js S.inn, S.chapel, S.leech, S.hessle) on the
  // counter screen, in its words (content/text.json; content/shops.json cassia; content/npcs.json aldwin); a night slept wakes to the house's morning (js/house.js
  // H.sleepOnFloor: the night's bonds, the day's spells, the save). Merrick's window: the first game has no sendings (his talk and a rumour only); the second game's is
  // C.LANTERN below (11-16, his word)
  C.SCRIPTS = {};
  // a night slept on the floor once the screen is down (the first game's EV.rest('inn'): the inn's tune through the night, at the inn and on the chapel's floor)
  C.sleep = function* (B) { if (B && B.roam && D.house && D.house.sleepOnFloor) yield* D.house.sleepOnFloor(B, { music: 'inn' }); };
  // the inn (S.inn): STAY or LEAVE at her price -- the good bed for one, the long room for a company (content/shops.json cassia: price, partyPrice; RULED 09-24), then the night
  C.SCRIPTS.hatch = function* (sc, B, id) { while ((yield sc.ask([C.HATCH[id]], ['THE SHELVES', 'LEAVE'], 'welcoming')) === 0) yield sc.shelves(C.VENDORS[id].shop); }; // (the Hex's hatches, 10-28: C.HATCH)
  // THE REST OFFERS (RULED 2026-11-16, Griz: "1 rest options everywhere as above", "2 still offer as functional 'wait until dawn bell' at inns and take players silver for it";
  // js/hours.js H16.restOffers -- the 11-05 "offer both", STAY TILL RESTED, gone): her rooms LONG REST: 8 HOURS at her price / SHORT REST: AN HOUR / LEAVE; inside the 24 hours
  // the long rest greyed, WAIT TILL A LONG REST where they stand (then "A long rest now?"), and A NIGHT'S SLEEP: TILL THE DAWN BELL at her price, no long rest
  C.BED_HOURS = 8;
  C.SCRIPTS.inn = C.inn = function* (sc, B, id) {
    var st = sc.st, inn = (DS.DATA.shops || {})[id] || {}, n = st.party.filter(function (h) { return !h.dead; }).length, cost = n > 1 && inn.partyPrice ? inn.partyPrice : inn.price * n;
    var H6 = D.hours, again = false;
    while (true) {
      var o = H6.restOffers({ hours: C.BED_HOURS, price: cost, night: true }), a = yield sc.ask((again ? H6.REST.again : inn.greeting + ' ' + L('g.innAsk', { n: cost })) + (o.why ? ' ' + o.why : ''), o.opts, 'welcoming'), k = o.idOf(a);
      if (k === 'wait') { yield sc.say(H6.placeTill(B, C.BED_HOURS)); again = true; continue; } // (the wait is free: the room is paid for its rest)
      if (k === 'short') { yield sc.say(H6.placeHour(B)); return; }
      if (k !== 'long' && k !== 'night') return;
      if (st.silver() < cost) { D.sfx('error'); yield sc.say(L('g.poor'), 'concerned'); return; }
      st.silver(-cost); D.sfx('coin');
      var dawn = k === 'night' ? H6.toDawn(H6.hourNow(D.roam && D.roam.q, B)) : 0;
      sc.next = k === 'night' ? function (B2) { return C.sleep(B2, { hours: dawn, noLong: true }); } : C.sleep;
      return;
    }
  };
  // the mission chapel (S.chapel): Aldwin's word (his first talk whose condition holds, the first game's EV.dialog), then the rest offers -- the floor is free. On his
  // face (10-28): his "Bread at six" as he breaks a loaf and holds out half (his work), the floor offered welcoming (the art desk's brief for that still).
  // THE REST OFFERS (RULED 11-16, js/hours.js H16.restOffers): LONG REST: 8 HOURS / SHORT REST: AN HOUR / LEAVE; inside the 24 hours the long rest greyed and WAIT TILL A LONG REST
  C.SCRIPTS.chapel = C.chapel = function* (sc, B) {
    yield sc.say(C.words(B, 'aldwin'), 'work');
    var H6 = D.hours, again = false;
    while (true) {
      var o = H6.restOffers({ hours: C.BED_HOURS }), a = yield sc.ask((again ? H6.REST.again : L('chapel.ask')) + (o.why ? ' ' + o.why : ''), o.opts, 'welcoming'), k = o.idOf(a);
      if (k === 'wait') { yield sc.say(H6.placeTill(B, C.BED_HOURS)); again = true; continue; }
      if (k === 'short') { yield sc.say(H6.placeHour(B)); return; }
      if (k === 'long') sc.next = C.sleep;
      return;
    }
  };
  // the leech-house (S.leech): five silver a body for the fallen, stood up at half their hit points. On a floor the fallen are its figures, whose hit points are the floor's
  // (as the floor's own revive: js/roam.js R.menuAct)
  C.SCRIPTS.leech = C.leech = function* (sc, B) {
    var st = sc.st, R0 = B && B.roam, bodies = R0 ? R0.members.filter(function (u) { return u.src; }) : st.party.filter(function (h) { return !h.dead; }), down = bodies.filter(function (u) { return u.hp <= 0 || u.ko; });
    yield sc.say(L('leech.greet'));
    if (!down.length) { yield sc.say(L('leech.none')); return; }
    var cost = 5 * down.length;
    if ((yield sc.ask(L('leech.ask', { n: cost, names: down.map(function (u) { return u.name; }).join(', ') }), ['PAY', 'LEAVE'])) !== 0) return;
    if (st.silver() < cost) { D.sfx('error'); yield sc.say(L('g.poor')); return; }
    st.silver(-cost); D.sfx('coin'); if (D.hours && D.hours.took) D.hours.took(sc, 'stitch'); // (Davos' stitching, an hour on the town's clock: js/hours.js H16.spend, 11-25)
    down.forEach(function (u) { u.ko = false; u.hp = Math.max(1, Math.floor(u.maxhp / 2)); if (u.hp > 0) u.dead = false; if (u.src) { u.src.ko = false; u.src.hp = u.hp; } });
    D.sfx('heal');
    yield sc.say(L('leech.done'));
  };
  // VENN STITCHES (RULED 11-22, the house lane's townsfolk-claims item 5, his "Approve Venn lean": "Venn stitches -- his own kit used on a hero down at 0 (up at 1 HP) out of a
  // fight, 2 sp a hero (a skilled hireling's hour, rounded up); 'shave, tooth' stay words"): the barber's word, then -- one of the party down at 0 -- STITCH or LEAVE, each one
  // down up at 1 hit point, an hour on the town's clock as Davos's. The words the seat's drafts (invented.json venn-stitch-1126)
  C.VENN = { each: 2, ask: '"Down, are they? I can stitch that. Two silver a body, and they get up -- not much more than up." {names}: {n} silver.', done: 'Venn works quick and quiet out of his kit. Up, all of them, barely: one hit point each.' };
  C.SCRIPTS.barber = function* (sc, B) {
    var st = sc.st, R0 = B && B.roam, bodies = R0 && R0.members ? R0.members.filter(function (u) { return u.src; }) : st.party.filter(function (h) { return !h.dead; }), down = bodies.filter(function (u) { return !u.dead && (u.hp <= 0 || u.ko); });
    var said = (D.hours && D.hours.outWords && D.hours.outWords('barber')) || C.words(B, 'barber'); if (said.length) yield sc.say(said, 'welcoming'); // (at dusk, out at his evening spot, the evening's word: js/hours.js H16.outWords)
    if (!down.length) return;
    var cost = C.VENN.each * down.length;
    if ((yield sc.ask([C.VENN.ask.replace('{names}', down.map(function (u) { return u.name; }).join(', ')).replace('{n}', cost)], ['STITCH', 'LEAVE'], 'concerned')) !== 0) return;
    if (st.silver() < cost) { D.sfx('error'); yield sc.say(L('g.poor')); return; }
    st.silver(-cost); D.sfx('coin'); if (D.hours && D.hours.took) D.hours.took(sc, 'stitch');
    down.forEach(function (u) { u.ko = false; u.hp = 1; if (u.src) { u.src.ko = false; u.src.hp = 1; } });
    D.sfx('heal'); yield sc.say([C.VENN.done], 'welcoming');
  };
  // the Weigh-House (S.hessle): his word and the board heard; what is brought paid at the scales -- the ettercap's fangs (500 sp), the cloaker's tail (the drawer's 400), true
  // word on the Snoot (the anchor-pin, 500), Amara's order (500, "not for any board") -- renown for the two beasts (EV.renown's MAJOR; no weapon in kind since 10-29, below); then what still
  // stands on the board, and the council's word on the five, once
  // (the Snoot's paper goes up the morning after the council funds it -- the second game's council, js/hours.js C1; before it the board holds the old papers only, and
  // Hessle's word is the board's without the notice)
  C.noticeUp = function (f) { return !D.hours || !!f.councilNotice; };
  C.bounties = function (f) { var out = []; if (!f.ettercapDone) out.push(L('hessle.boardEttercap')); if (!f.cloakerDone) out.push(L('hessle.boardCloaker')); if (!f.snootWord && C.noticeUp(f)) out.push(L('hessle.boardSnoot')); return out; };
  C.SCRIPTS.hessle = C.hessle = function* (sc) {
    var st = sc.st, f = st.flags, paid = false;
    var major = function* (why) { yield sc.say(C.renown(st, 1, why), 'welcoming'); };
    yield sc.say(C.noticeUp(f) ? L('hessle.greet') : D.hours.HESSLE.before, 'attentive');
    // (since 10-29 the board is on the wall outside, its papers taken one by one -- js/hours.js H16.BOARD, Griz: "the way hessle reads the board should instead be clickable missions
    // below it (as if they're taking the mission off the board)": Hessle no longer opens every paper and reads them out; he keeps the scales)
    var hb = D.hours && D.hours.papers;
    if (!hb) { f.heardEttercap = 1; f.heardCloaker = 1; f['heard:r-ettercap'] = 1; f['heard:r-cloaker'] = 1; }
    if (count(st, 'ettercapfangs') > 0) { take(st, 'ettercapfangs', 1); st.silver(500); f.ettercapDone = 1; D.sfx('coin'); paid = true; yield sc.say(L('hessle.ettercapPaid'), 'work'); yield* major('renown.ettercap'); }
    if (count(st, 'cloakertail') > 0) { take(st, 'cloakertail', 1); f.cloakerDone = 1; paid = true; yield sc.say(L('hessle.cloakerDrawer'), 'work'); st.silver(400); D.sfx('coin'); yield sc.say(L('g.foundSilver', { n: 400 }), 'welcoming'); yield* major('renown.cloaker'); }
    if (count(st, 'anchorpin') > 0) { take(st, 'anchorpin', 1); f.snootWord = 1; paid = true; yield sc.say(L('hessle.snootWord'), 'work'); st.silver(500); D.sfx('coin'); yield sc.say(L('g.foundSilver', { n: 500 }), 'welcoming');
      if (D.trueword) yield sc.say(D.trueword.turnIn(st), 'work'); } // (11-11: TRUE WORD OF THE GNOLLS turned in -- the gold static, each piece the party brings written down and its XP banked: js/trueword.js TW.turnIn)
    if (count(st, 'wagonorder') > 0) { take(st, 'wagonorder', 1); f.orderWord = 1; paid = true; yield sc.say(L('hessle.orderWord'), 'skeptical'); st.silver(500); D.sfx('coin'); yield sc.say(L('g.foundSilver', { n: 500 }), 'welcoming'); }
    if (hb) { if (!paid && !D.hours.papers(f).length) yield sc.say(L('hessle.boardClear'), 'attentive'); } // (nothing brought and nothing left on the board outside)
    else {
      var open = C.bounties(f); f.boardRead = 1; // (the board read: work found, and each paper whose ground is built a mission -- js/hours.js, his "Board adds each entry as pinnable area pointer mission")
      if (open.length) yield sc.say([L('hessle.boardRead')].concat(open), 'attentive');
      else if (!paid) yield sc.say(L('hessle.boardClear'), 'attentive');
    }
    if (f.fiveDone && !f.fiveNotice) { f.fiveNotice = 1; yield sc.say(f.stockDead ? L('hessle.fiveDead') : !D.hours || f.councilHerd ? L('hessle.fiveAlive') : D.hours.HESSLE.five, 'concerned'); } // (the council's word on the herd only if it sat: js/hours.js C3)
  };
  // NO WEAPONS IN KIND (RULED 10-29, Griz to the lanes desk, for the difficulty seat: "I noted that 'pays in kind' magical item rewards carried over from the 8bit and that's making
  // things more easy than intended, as those 'in kind' magic items were meant to be discontinued in game 2"): C.questWeapons, the first game's EV.questWeapons on the grid (a
  // +1 of the hero's own kind to the lead and one other for each of the two beasts, Hessle's majors), is gone; the bounties pay their silver and renown. The first game keeps its own (js/events.js EV.questWeapons)
  // MARTA VENN's bat-wing pies (10-22, the house seat, started by the lanes desk on Griz's "looks like its opens that weren't art is the bat wing cooking in silverton"): the
  // first game's js/events.js S.marta on her counter screen, in its words (content/text.json marta.*). Wings in the pack: COOK THEM or NOT NOW -- a silver a wing, free with
  // Vivian in the party (her daughter, RULED 09-24) -- and the pies into the pack (the floor's, which the house saves: C.state; the grid's fights eat them, js/battle.js
  // fortify). NOT NOW, or no wings: her word, as before
  C.SCRIPTS.marta = C.marta = function* (sc, B) {
    var st = sc.st, n = count(st, 'batwings');
    if (n > 0) {
      var free = st.party.some(function (h) { return (h.key || h.id) === 'vivian'; }), cost = free ? 0 : n;
      if ((yield sc.ask(L(free ? 'marta.wingsViv' : 'marta.wings', { n: n, cost: cost }), ['COOK THEM', 'NOT NOW'], 'attentive')) === 0) {
        if (cost > st.silver()) { D.sfx('error'); yield sc.say(L('g.poor'), 'concerned'); return; }
        if (cost) { st.silver(-cost); D.sfx('coin'); }
        take(st, 'batwings', n); give(st, 'batpie', n); D.sfx('chest'); if (D.hours && D.hours.took) D.hours.took(sc, 'counter'); // (her pies cooked from what the party brought: a counter visit's 15 minutes, the seat's call -- js/hours.js H16.spend, 11-25)
        yield sc.say(L('marta.pies', { n: n }), 'work');
        return;
      }
    }
    yield* C.meal(sc, B);
  };
  // MARTA'S HOT MEAL (10-28, Griz: "Viv's mom should sell some food item regularly that functions as if it were used when it were bought - like 'hot meal' that clears a
  // level of exhaustion or something"): every day, off her fire, eaten where it is bought -- a silver a head for those standing (the SRD's modest meals, 3 sp a day, a
  // meal of the three), Vivian's free at her mother's stall. Each one who eats with a level of exhaustion sheds one (H.exhaust, the SRD's six: the fourth's halved hit
  // points given back below it); with nobody worn it is supper and no more, and her word says so before a coin goes down. invented.json marta-hot-meal (the lines: the seat's)
  C.MEAL = { price: 1, offer: 'A hot meal off the fire, eaten here: {cost}.', worn: 'Somebody\'s dragging. Hot food takes the edge off.', fed: 'Nobody here\'s dragging. It\'s supper, no more.',
    served: 'Bowls of her stew, bread to wipe them, eaten standing at the stall.', less: '{name} is less worn (exhausted {n}).', clear: '{name} eats the weariness off: not exhausted now.', none: 'Warm and fed.' };
  // any meal eaten that is a MEAL: Marta's rule and Marta's words for each one who sheds a level, none when nobody is worn (11-24, his NOTES day 12 07:10 at the Halfway Inn: "home-cooked
  // meal also does exhaustion like Viv's mom"; the lean RULED on his "leans otherwise approved") -- the inn's supper (js/inn.js In.meal) calls it; Asdis's food has its own (js/asdis.js A.fed)
  C.mealFed = function (B) { var out = []; C.mealEaters(B).forEach(function (u) { if (!C.mealOne(u)) return; var n = D.house.exh(u.src); out.push((n ? C.MEAL.less : C.MEAL.clear).split('{name}').join(u.name).split('{n}').join(n)); }); return out; };
  C.mealEaters = function (B) { var R0 = B && B.roam; return R0 ? R0.members.filter(function (u) { return u.src && !u.dead && u.hp > 0 && !u.src.dead; }) : []; };
  C.mealCost = function (B) { return C.mealEaters(B).filter(function (u) { return (u.src.key || u.src.id) !== 'vivian'; }).length * C.MEAL.price; };
  // one who eats: a level of exhaustion off the sheet, and the figure on the floor as the sheet now stands. The levels shed
  C.mealOne = function (u) {
    var H = D.house, h = u.src || u, n = H && H.exh ? H.exh(h) : 0; if (!n) return 0;
    H.exhaust(h, -1);
    if (u.src) { u.conds = u.conds || {}; if (h.conds && h.conds.exhaustion) u.conds.exhaustion = JSON.parse(JSON.stringify(h.conds.exhaustion)); else delete u.conds.exhaustion; if (u.maxhp != null) { u.maxhp = h.maxhp; if (u.hp > u.maxhp) u.hp = u.maxhp; } }
    return 1;
  };
  C.meal = function* (sc, B) {
    var st = sc.st, M = C.MEAL, F = function (s, o) { Object.keys(o || {}).forEach(function (k) { s = s.split('{' + k + '}').join(o[k]); }); return s; };
    var eat = C.mealEaters(B), cost = C.mealCost(B), worn = eat.some(function (u) { return D.house.exh(u.src) > 0; }), viv = eat.some(function (u) { return (u.src.key || u.src.id) === 'vivian'; });
    var said = C.words(B, 'marta'), q = [F(M.offer, { cost: cost ? cost + ' silver' + (viv ? ', Viv\'s on me' : '') : 'Viv\'s on me' }), worn ? M.worn : M.fed];
    if (!eat.length) { yield sc.say(said, 'welcoming'); return; }
    if (C.oneBox(said.concat(q))) q = said.concat(q); else yield sc.say(said, 'welcoming'); // (her word and the offer in one box when they fit: no OK before the choice)
    if ((yield sc.ask(q, ['A HOT MEAL (' + cost + ' sp)', 'LEAVE'], 'welcoming')) !== 0) return;
    if (cost > st.silver()) { D.sfx('error'); yield sc.say(L('g.poor'), 'concerned'); return; }
    if (cost) { st.silver(-cost); D.sfx('coin'); }
    if (D.hours && D.hours.took) D.hours.took(sc, 'meal'); // (a meal, half an hour on the town's clock: js/hours.js H16.spend, 11-25)
    var lines = [M.served];
    eat.forEach(function (u) { if (C.mealOne(u)) { var n = D.house.exh(u.src); lines.push(F(n ? M.less : M.clear, { name: u.name, n: n })); } });
    if (lines.length === 1) lines.push(M.none);
    D.sfx('chest');
    yield sc.say(lines, 'work');
  };
  // ---------------------------------------------------------------- MERRICK'S WINDOW: THE SENDINGS (11-16, the merrick-window seat, started by the lanes desk; the second game's
  // house lane, "2026-11-16 evening, later -- MERRICK'S WINDOW RULED"). Griz, verbatim: "so for merrick we need for him to offer to send those messages at that prices - doors with
  // a specific school submenu, the Pit, Capital City work for now. A suggested send for each hero and no in-game effect. Offer options about the Old One or Mirror creatures as
  // send items after player has encountered them."
  // THE PRICES: the realm's rate card (TarlynsPit/wiki/the-lantern-network.md, CANON 08-25: dusk ~10 gp, midday ~25 gp, the paper-suppression premium +~25 gp) at the house's ten
  // silver a gold -- 100 sp at dusk, 250 sp by day (his talk's "a noon sending tells everyone it's urgent"), 250 sp more to keep the sender's name off the house's paper.
  // WHERE: the Doors, by school -- the eight of the Doors' Council, one delegate a school (the-doors.md, PROPOSED 11-09), the sending to the delegate's door; Tarlyn's Pit's
  // lantern; Capital City's (his name, "for now"). WHAT: a send drafted for each hero in the party (their realm pages: barley.md, aurdin.md, vivian.md, the-urtusks.md, solskaft.md),
  // and, once met in play, one about the Old One (the black egg's pass, eggStars, or his own card met: js/blackegg.js S.stars.met) and one about the mirror-made (THE WORLD's
  // sawMirror / mirrorFought: js/trueword.js, js/world.js). NO IN-GAME EFFECT: the coin is spent and the window says it went -- no flag, no item, no answer; the play record's
  // trail notes it (H.trail). The words are the seat's drafts (invented.json merrick-window-1116, merrick-send-*-1116). Door deep16/?at=merrick16 / merrickmet16; bench merrick1116
  C.LANTERN = { price: { dusk: 100, day: 250, name: 250 },
    again: 'Anything else going out?',
    where: 'Where to? A hundred silver at dusk, with the evening\'s word. Two hundred and fifty to light it by day, and everyone on the line knows it\'s urgent. Two hundred and fifty more keeps your name off the house\'s paper.',
    doors: 'The Doors. Eight schools, and a delegate each on their Council. Name the school and it goes to the delegate\'s door.',
    what: 'What does it say? Here\'s how I\'d write it for each of you.',
    when: 'When does it go?',
    went: { dusk: 'It goes up with the dusk lanterns tonight.', day: 'Lit now, by day. Every keeper on the line will know somebody paid to hurry.', name: 'Your name stays off the house\'s paper.' },
    sentTo: '{g}Sent to {to}.{/}',
    PLACES: [{ id: 'doors', label: 'THE DOORS' }, { id: 'pit', label: 'TARLYN\'S PIT', to: 'the lantern at Tarlyn\'s Pit' }, { id: 'capital', label: 'CAPITAL CITY', to: 'the lantern at Capital City' }],
    SCHOOLS: [{ id: 'conjuration', label: 'CONJURATION', to: 'Maren Sedge, senior Doorwarden, for Conjuration' }, { id: 'enchantment', label: 'ENCHANTMENT', to: 'Ysabet Rusk, keyholder of the valley, for Enchantment' },
      { id: 'transmutation', label: 'TRANSMUTATION', to: 'Orren Flint, for Transmutation' }, { id: 'divination', label: 'DIVINATION', to: 'Maud Fenwick, senior reader, for Divination' },
      { id: 'illusion', label: 'ILLUSION', to: 'Sera Pell, for Illusion' }, { id: 'abjuration', label: 'ABJURATION', to: 'Hadrik Cairn, Sealward captain, for Abjuration' },
      { id: 'necromancy', label: 'NECROMANCY', to: 'Valoran Vindicar of Thresholding Hold, for Necromancy' }, { id: 'evocation', label: 'EVOCATION', to: 'Dagna Ash of the Furnace, for Evocation' }],
    // a hero's own send, by the hero's id (who they are on their realm page: what they would put on a lantern, to whoever holds it at the other end)
    SENDS: { barley: 'From Barley, off the farm the Grant took. Still standing. Tell whoever asks.',
      aurdin: 'From Aurdin, wizard, sixteen, off the farms by Newland. My spellbook was my uncle\'s, my mother\'s brother. Did anyone there know him?',
      vivian: 'From V. Candles, good tallow, by the crate or the stub. Crews going under, ask for the candle-girl at Silverton\'s lantern house.',
      lymen: 'From Lymen of the Hex, in Silverton, sworn to Kalindel by his own oath. He asks after Ser Corwin Ashby, last known in the Bogs. Is he living?',
      ingrith: 'From Ingrith Scalebeam, who keeps Sólskaft\'s ledger in Rekknar\'s name. The dwarves of Sólskaft would trade with the surface again: ingots and lead going up, salt, timber and charcoal coming down. Honest carters will be heard.' },
    // once met: the Old One (his card met, else the stars going out as he passed) and the mirror-made
    MET: { met: { label: 'THE GNOLL WITH STARS', say: 'Word from the Silverton road: a gnoll walks it alone, unhurried, with stars in its hide. It does not turn aside. Keep your people off its road.' },
      stars: { label: 'THE STARS GONE OUT', say: 'Word from the Silverton road: one night every star in the sky went out at once, and came back. Something old walks that road. Keep your people off it.' },
      mirror: { label: 'THE MIRROR-EYED', say: 'Word from the Silverton road: beasts with mirrors where their eyes should be. They were ordinary beasts once. Something is making them. Watch your roads.' } } };
  // what the party has met (the save's flags, the floor's over them; the black egg's record of his card met)
  C.lanternMet = function (st) {
    var f = (st && st.flags) || {}, hf = (D.house && D.house.cur && D.house.cur.flags) || {}, S = null;
    try { S = D.world && D.world.state ? D.world.state() : null; } catch (e) { S = null; }
    var met = !!(S && S.stars && S.stars.met != null);
    return { oldOne: met ? 'met' : (f.eggStars || hf.eggStars) ? 'stars' : null, mirror: !!(f.sawMirror || f.mirrorFought || hf.sawMirror || hf.mirrorFought) };
  };
  // the sends on offer: each standing hero's own, then the met ones -- [{ label, say, who }]
  C.lanternSends = function (st) {
    var L0 = C.LANTERN, out = [], m = C.lanternMet(st);
    st.party.forEach(function (h) { var id = h.key || h.id, s = h && !h.dead && L0.SENDS[id]; if (s) out.push({ label: 'FROM ' + String(h.name || id).toUpperCase(), say: s, who: id }); });
    if (m.oldOne) out.push({ label: L0.MET[m.oldOne].label, say: L0.MET[m.oldOne].say, who: 'oldone' });
    if (m.mirror) out.push({ label: L0.MET.mirror.label, say: L0.MET.mirror.say, who: 'mirror' });
    return out;
  };
  // an ask's answers two to a row (its `cols`), the odd last one across the foot: the Doors' eight schools and BACK, and a long list of sends -- on this screen only (the
  // counter's own buttons, then laid out again; Counter.prototype.buttons untouched)
  C.cols2 = function (sc) {
    if (sc.cols2) return; sc.cols2 = true; var base = sc.buttons;
    sc.buttons = function () {
      var out = base.call(this), w = this.wait || {}; if (!w.cols || this.sub || this.shop || this.hero) return out;
      var ops = out.filter(function (b) { return b.go === 'opt'; }), n = ops.length, cw = Math.floor((RW - 16 - 6) / 2);
      ops.forEach(function (b, i) { var across = i === n - 1 && n % 2 === 1, r = Math.floor(i / 2), c = i % 2; b.x = RX + 8 + (across ? 0 : c * (cw + 6)); b.w = across ? RW - 16 : cw; b.y = WY + WH + 8 + r * 19; b.h = 16; b.lines = null; });
      return out;
    };
  };
  function cols(w) { w.cols = 2; return w; }
  C.SCRIPTS.lantern = C.lantern = function* (sc, B) {
    var L0 = C.LANTERN, out = D.hours && D.hours.outWords ? D.hours.outWords('merrick') : null; C.cols2(sc);
    if (out) { yield sc.say(out, 'welcoming'); return; } // (out at his evening spot on the street at dusk: his evening word, as every keeper out says -- js/hours.js H16.outWords; the window is shut)
    var said = C.words(B, 'merrick'), q = said.length ? said : [L0.again];
    if (!C.oneBox(q)) { yield sc.say(q.slice(0, -1), 'welcoming'); q = q.slice(-1); }
    while ((yield sc.ask(q, ['SEND WORD', 'LEAVE'], 'welcoming')) === 0) { yield* C.lanternSend(sc); q = [L0.again]; }
  };
  // SEND WORD: where, then what, then when -- BACK a step at each; true when it went
  C.lanternSend = function* (sc) {
    var L0 = C.LANTERN, st = sc.st, P = L0.price;
    while (true) {
      var a = yield sc.ask(L0.where, L0.PLACES.map(function (p) { return p.label; }).concat(['BACK']), 'attentive');
      if (a == null || a >= L0.PLACES.length) return false;
      var pl = L0.PLACES[a], to = pl.to;
      if (pl.id === 'doors') { var k = yield cols(sc.ask(L0.doors, L0.SCHOOLS.map(function (s) { return s.label; }).concat(['BACK']), 'attentive')); if (k == null || k >= L0.SCHOOLS.length) continue; to = L0.SCHOOLS[k].to + ', at the Doors'; }
      while (true) {
        var sends = C.lanternSends(st), w = sc.ask(L0.what, sends.map(function (s) { return s.label; }).concat(['BACK']), 'attentive');
        var p = yield (sends.length + 1 > 6 ? cols(w) : w); if (p == null || p >= sends.length) break;
        var sd = sends[p], msg = ['To ' + to + ':', '"' + sd.say + '"'], purse = st.silver();
        var opts = [['dusk', false, 'AT DUSK'], ['day', false, 'BY DAY, URGENT'], ['dusk', true, 'AT DUSK, NAME OFF THE PAPER'], ['day', true, 'BY DAY, NAME OFF THE PAPER']].map(function (o) { var c = P[o[0]] + (o[1] ? P.name : 0); return { label: o[2] + ': ' + c + ' SP', off: c > purse, cost: c, when: o[0], name: o[1] }; });
        var ask = msg; if (!C.oneBox(msg)) { yield sc.say(msg, 'attentive'); ask = [L0.when]; }
        var c0 = yield sc.ask(ask, opts.concat(['NOT THIS ONE']), 'attentive'); if (c0 == null || c0 >= opts.length) continue;
        var o = opts[c0]; if (o.cost > st.silver()) { D.sfx('error'); yield sc.say(L('g.poor'), 'concerned'); continue; }
        st.silver(-o.cost); D.sfx('coin');
        if (D.house && D.house.trail) D.house.trail('lantern', 'Merrick sent ' + sd.who + '\'s word to ' + to + ' (' + o.when + (o.name ? ', name off' : '') + ', ' + o.cost + ' sp)');
        yield sc.say([L0.went[o.when]].concat(o.name ? [L0.went.name] : [], [L0.sentTo.replace('{to}', to)]), 'work');
        return true;
      }
    }
  };
  // the services, shown (deep16/?services -- the eyes row's door, 10-22): a NEW GAME staged by the beat -- the four hurt, a level banked, a ring that wants a bond, the
  // fallen, the bounties' proofs -- and stood at the door (the camp's on THE WORLD), the rest in the player's hands: a click on the door (or E), E at the counter.
  // &beat=<id> opens one; X back to the title
  C.SERVICE_BEATS = [
    { id: 'cassia', door: 'inn:cassia', label: 'CASSIA\'S ROOMS: a night at the inn, and the morning', note: 'The four hurt, the slots spent, Aurdin a level due, Vivian in a ring not yet bonded; 40 silver. STAY: the night, MORNING, the picks, the bonds, the spells, the save.', hurt: true, spent: true, level: true, ring: true, silver: 40 },
    { id: 'aldwin', door: 'chapel:aldwin', label: 'ALDWIN\'S FLOOR: the chapel\'s free sleep', note: 'The four hurt, no silver: Aldwin\'s word, SLEEP, the morning.', hurt: true, spent: true, silver: 0 },
    { id: 'davos', door: 'leech:davos', label: 'DAVOS KREN: the fallen stitched', note: 'Vivian and Lymen down, 20 silver: five silver a body, PAY, both up at half their hit points.', down: ['vivian', 'lymen'], silver: 20 },
    { id: 'hessle', door: 'keeper:hessle', label: 'HESSLE: the bounties paid at the scales', note: 'The ettercap\'s fangs, the cloaker\'s tail, the anchor-pin and Amara\'s order in the pack: paid, renown twice, no weapon in kind (10-29), the board clear.', inv: [['ettercapfangs', 1], ['cloakertail', 1], ['anchorpin', 1], ['wagonorder', 1]] },
    { id: 'board', door: 'keeper:hessle', label: 'HESSLE: nothing brought', note: 'His word, and the board read through the glass: the three bounties standing.' },
    { id: 'camp', label: 'THE CAMP\'S MORNING, on THE WORLD', note: 'The four hurt at Silverton\'s hex, a quiet night: CAMP, THE NIGHT, BEGIN THE NIGHT -- the same MORNING page as the inn\'s, woken 8 hours after they lie down (the inn\'s rooms wake at 07:00).', world: true, hurt: true, spent: true, level: true, ring: true }
  ];
  C.serviceStage = function (bt) { // a beat's NEW GAME: the second game's four (js/house.js H.fresh), the beat's own on top
    var H = D.house, R = DS.R, rec = H.fresh(), hero = function (id) { return rec.party.filter(function (h) { return h.id === id; })[0]; };
    if (bt.hurt) rec.party.forEach(function (h) { h.hp = Math.max(1, Math.round(h.maxhp * 0.45)); });
    if (bt.spent) rec.party.forEach(function (h) { h.slots = (h.slots || []).map(function () { return 0; }); });
    if (bt.level) { var a = hero('aurdin'); a.xp = R.XP_LEVEL[a.lvl + 1]; }
    if (bt.ring) hero('vivian').equip.ring = 'ringofprotection'; // (worn and not yet bonded: the night bonds it -- NEW on THE NIGHT'S BONDS)
    (bt.down || []).forEach(function (id) { var h = hero(id); h.hp = 0; h.ko = true; });
    Object.keys(bt.exh || {}).forEach(function (id) { H.exhaust(hero(id), bt.exh[id]); }); // (worn: levels of exhaustion on the sheet -- Marta's hot meal, 10-28)
    (bt.inv || []).forEach(function (s) { H.add(rec.inv, s[0], s[1]); });
    if (bt.silver != null) rec.silver = bt.silver;
    if (bt.world) rec.at = { town: null };
    else if (bt.near) { // (beside a person on the street, facing them: Marta at her stalls -- the house seat's show, 10-22)
      var fl = D.town.floor('', rec.flags || {}), pp = fl.people.filter(function (p) { return p.id === bt.near; })[0], taken = {}; fl.people.forEach(function (p) { taken[p.at[0] + ',' + p.at[1]] = 1; });
      var o0 = [[0, 1], [-1, 0], [1, 0], [0, -1]].filter(function (o) { var x = pp.at[0] + o[0], y = pp.at[1] + o[1], r = fl.rows[y]; return r && '.,='.indexOf(r.charAt(x)) >= 0 && !taken[x + ',' + y]; })[0];
      var stl = fl.marks.stall && fl.marks.stall[bt.near]; // (one with a stall of their own -- Marta's, 10-28: in front of the stall, facing it and her across it)
      rec.at = stl ? { town: 'silverton', gate: 'west', sq: [stl[0], stl[1] + 1], dir: D.roam.DIR8['0,-1'] } : { town: 'silverton', gate: 'west', sq: [pp.at[0] + o0[0], pp.at[1] + o0[1]], dir: D.roam.DIR8[(-o0[0]) + ',' + (-o0[1])] };
    } else { var F = D.town.SCALE, Lt = (D.town.laidF = D.town.laidF || {})[F] || (D.town.laidF[F] = D.town.lay(null, F)), dq = Lt.marks.doors[bt.door]; rec.at = { town: 'silverton', gate: 'west', sq: dq.slice(), dir: D.roam.DIR8['0,-1'] }; } // (on the door's threshold, facing it)
    return rec;
  };
  C.servicePlay = function (bt) {
    var H = D.house, W = D.world; H.begin(C.serviceStage(bt), 0);
    if (bt.world) { var S = W.state(), e = W.M().hex[W.K(S.at[0], S.at[1])]; S.zone = W.zoneOf(e); S.count = 1e9; } // (a quiet night: nothing out of the dark on the watches' checks)
  };
  function ServicesShow(q, beats, title) { // (beats, title: another show of NEW GAMEs staged the same way -- C.houseShow, 10-22)
    this.kind = 'servicesshow'; this.opaque = true; this.t = 0; this.hov = 0; this.beats = beats || C.SERVICE_BEATS; this.title = title || '{y}SILVERTON\'S SERVICES{/} -- a NEW GAME staged at the door; the rest is yours (a show)';
    var b = /[?&]beat=([a-z0-9]+)/.exec(String(q || '')); if (b) this.pending = this.beats.filter(function (x) { return x.id === b[1]; })[0] || null;
  }
  ServicesShow.prototype.buttons = function () { var st = Math.min(34, Math.floor((D.H - 46) / this.beats.length)); return this.beats.map(function (bt, k) { return { x: 12, y: 26 + k * st, w: D.W - 24, h: st - 3, bt: bt }; }); }; // (more than six beats: tighter rows, the note one line)
  ServicesShow.prototype.update = function () {
    this.t++; var m = I.mouse;
    if (this.pending) { var p0 = this.pending; this.pending = null; C.servicePlay(p0); return; }
    var bs = this.buttons(), hit = m.inside ? bs.filter(function (q) { return m.x >= q.x && m.x < q.x + q.w && m.y >= q.y && m.y < q.y + q.h; })[0] : null;
    if (m.moved || m.click) this.hov = hit ? bs.indexOf(hit) : this.hov;
    if (I.repeat('down')) this.hov = (this.hov + 1) % bs.length; if (I.repeat('up')) this.hov = (this.hov - 1 + bs.length) % bs.length;
    if ((m.click && hit) || I.pressed('a')) { D.sfx('confirm'); C.servicePlay((hit || bs[this.hov]).bt); return; }
    if (I.pressed('b') || m.rclick) { D.scenes.length = 0; if (D.house && D.house.Title) D.push(new D.house.Title()); }
  };
  ServicesShow.prototype.draw = function (ctx) {
    var self = this, W8 = D.WIN8; ctx.fillStyle = '#0a0c22'; ctx.fillRect(0, 0, D.W, D.H);
    D.text(ctx, this.title, 10, 10, W8.text);
    this.buttons().forEach(function (q, k) {
      var on = k === self.hov; D.win8(ctx, q.x, q.y, q.w, q.h, on ? W8.sel : null);
      D.text(ctx, q.bt.label, q.x + 8, q.y + 3, on ? W8.gold : W8.text);
      D.wrap(q.bt.note, q.w - 16).slice(0, q.h >= 30 ? 2 : 1).forEach(function (l, i) { D.text(ctx, l, q.x + 8, q.y + 12 + i * 9, '#9c9cb4'); });
    });
    D.hint(ctx, 'click a beat · in town: click the square they stand on, E at the counter · X: the title', D.W / 2, D.H - 12, '#9a96a8', 'center');
  };
  C.servicesShow = function (q) { return new ServicesShow(q); };
  // the house seat's show (deep16/?houseshow -- its eyes rows' door, 10-22): a NEW GAME staged beside Marta with bat wings in the pack, at Percy's door with them, at Kasten's,
  // and on two thresholds of doors moved into a wall (js/town.js T.lay)
  C.HOUSE_BEATS = [
    { id: 'marta', near: 'marta', label: 'MARTA VENN\'S PIES: six bat wings, Vivian along', note: 'A click on Marta (or E beside her): COOK THEM, free for Viv\'s friends -- six pies into the pack, eaten in a fight. NOT NOW: her word, as before.', inv: [['batwings', 6]] },
    { id: 'meal', near: 'marta', label: 'MARTA\'S HOT MEAL: Aurdin and Barley worn', note: 'In front of her stall: a click on it (or E): her word, then A HOT MEAL -- a silver a head, Vivian free. Aurdin exhausted 2 and Barley 1 each shed a level as they eat.', exh: { aurdin: 2, barley: 1 }, silver: 20 },
    { id: 'percy', door: 'warp:percy', label: 'PERCY: the wings he won\'t have', note: 'Two bat wings in the pack. In at the door, E at the counter: his word, then "Wings? Not in my jars. Take them to Marta Venn..."', inv: [['batwings', 2]] },
    { id: 'kasten', door: 'shop:kasten', label: 'KASTEN WHEAL, THE CHANDLER: his shelves', note: 'In at his door, E at the counter: his greeting, THE SHELVES -- oil, torches, the hooded lantern, candles -- and he buys, at half.', silver: 60 },
    { id: 'cassia', door: 'inn:cassia', label: 'THE DOORS IN THE WALLS: Cassia\'s inn', note: 'On her threshold, her door in the inn\'s south wall -- the first card says "SILVERTON, at Cassia\'s door". A click on the door, E, or the arrow up into it: in.' },
    { id: 'davos', door: 'leech:davos', label: 'THE DOORS ON THEIR OWN HOUSES: Davos Kren\'s leech-house', note: 'Out in the Arena Plaza, where v6 has no house for him: the arena\'s own surgery, a small house round its cots, the door under the leech sign. The first card: "at Davos Kren\'s door".' },
    { id: 'vilar', door: 'shop:vilar', label: 'THE DOORS ON THEIR OWN HOUSES: Vilar\'s forge-booth, by Mama\'s', note: 'The show-armorer\'s pin is in the open plaza too: a forge-booth on Mama\'s pattern beside hers by the Hex, the sword sign over his door.' },
    { id: 'lisbet', door: 'shop:lisbet', label: 'THE DOORS ON THEIR OWN HOUSES: Lisbet\'s and Calla\'s, one house', note: 'Both pins name the one house: their doors side by side in its wall (Lisbet\'s had been four squares west, on the next house).' },
    { id: 'marin', door: 'keeper:marin', label: 'THE DOORS ON THEIR OWN HOUSES: Marin Voss, at the back', note: 'At the town\'s scale her house stands back to back with the next row: a lane cut through two squares of the house behind to her south wall. She is inside since 10-28 later: a click on her door is her word on her portrait.' }
  ];
  C.houseShow = function (q) { return new ServicesShow(q, C.HOUSE_BEATS, '{y}THE HOUSE, 10-22{/} -- a NEW GAME staged; the rest is yours (a show)'); };
  C.ServicesShow = ServicesShow; // (another lane's show of staged NEW GAMEs: js/hours.js H16.show, 10-28)

  // ---------------------------------------------------------------- NED HALLOWAY and Find Familiar (10-21 night, the keepers cutter seat, on the house lane's "Ned and
  // Find Familiar", THE SCENE, RULED). His design: "pick a school that isn't evocation and Ned tell story about how if you didn't have a familiar, they wouldn't accept
  // you as a student. He finally learned the spell, but decided to stay in town ... let aurdin ask 'can i copy it from you' (Ned will sell it for 50 silver) and also
  // have him make a silent insight check - if he makes it add dialog 'because the components are fascinating?' - he'll agree then offer quest for some component from
  // the glowseep - he wants a fresh one - and will trade the paper for that"; his flow: "You know that spell - back in, where no explains vision and touch spell
  // delivery - where yes goes 'can you cast it' - where yes = 'show me' bluff unless he knows the spell (this dialog doesn't happen if he does) - bluff caught = laugh
  // end of conversation, animal harvest message after until they leave and come back"; "1 conjuration", "4 - agreed, insight text a different color and (insight)
  // after it". Ned's words are the seat's drafts (invented.json ned-familiar-grid; his "Griz's words set them later"), his two first-game lines his own (content/npcs.json
  // `ned`). The save's flags (the floor's): nedStory his story heard, nedSaw the Insight made (its choice stays), nedQuest the tongue asked for, nedDone the page
  // given. A visit's own -- the bluff caught, the Insight rolled -- ride the room's visit (B.townAway, new at every door: "until they leave and come back")
  // His notes of 10-22 (his ear file, eyes-ned-familiar-1021e, "easy"): "Can we put Aurdin's portrait in the bottom left and have his text choices be in his speech
  // bubble? / Such that when Aurdin is choosing what to say, his line it answers "I decided to stick around" is still on the screen / where he'll say 'deal' instead of
  // player clicking 'take it' / with quest taken Aurdin "what did you want for that find familiar spell?" instead of 'can i copy it" again / text should be same as
  // fight end, where 'sheet: Find Familiar" or whatever is awarded, where player has to use it as an item to put it in spellbook (vs text saying he copied it into his
  // book) - some times Ned rips it out page (good) - hands him a copied page is good too, letting him copy out of book text is not" · "Not having harvester shouldn't
  // prevent quest acceptance" · "Aurdin knows it - no spell talk:  Looks like you're learning without the classes - only asks about familiar by type if Aurdin has one
  // with him". So Aurdin is the screen's hero (sc.hero: Counter.drawHero), his answers C.NED_REPLIES; the page is a sheet in the pack (C.nedPage), torn out for the
  // tongue or a fair copy for the silver, and nedDone is the page given either way
  C.NED = { price: 50, dc: 12, part: 'snaketongue', spell: 'findfamiliar', sheet: 'sheet_findfamiliar', insight: '#8ce0f8', harvest: ['Survival', 'Nature'], rat: { sheet: 'giantrat_p1', dx: 42, dy: -80, facing: 1, scale: 1 } };
  C.NED_LINES = {
    harvest: ['"Spell components? Half of them are walking around inside whatever comes at you on the road. A snake\'s tongue, a bat\'s fur, a spider\'s silk."',
      '"Take them off what attacks you, if one of you has the hands for it, and bring them here. Percy pays a fifth, once they\'re rendered."'],
    story: ['"I went up the mountain road to study with the Doorwardens. Conjuration. Their door is the cut beside the Great Door."',
      '"They read my letters, and looked at my hands, and then at my shoulder. No familiar. They won\'t take a student without one."'],
    know: '"You know that spell?"',
    explain: ['"Find Familiar. A spirit takes a small shape and stays with you -- an owl, a cat, a rat."',
      '"You see through its eyes and hear through its ears. And a spell that wants a touch, it carries the touch for you, to wherever it has to go."',
      '"A conjurer who has to walk up and lay hands on everything he works doesn\'t last long. That\'s their reasoning, anyway."'],
    cast: '"Can you cast it?"',
    showMe: ['"Show me."', '{g}Aurdin\'s hands go through the shapes. Nothing answers.{/}'],
    laugh: ['Ned laughs -- not unkindly, but it takes him a while to stop.', '"Fair. I said the same at the cut."'],
    rest: ['"I learned it in the end. Down here, out of a book I paid too much for."', 'The rat on his shoulder washes its face.',
      '"And then I didn\'t go back up. The road was still there in the morning. I decided to stick around."'],
    back: ['"Back again." Ned looks at Aurdin\'s book, then at the rat.'],
    copyPrice: '"I can let you copy it. Fifty silver -- the book cost me more than that, and the ink isn\'t free."',
    poor: ['"Fifty. I\'m sorry. Come back when the purse is heavier."'],
    copied: ['Ned counts the silver twice, then slides a loose page out from under the jar labels -- the ritual, copied out fair in his own hand.'],
    paid: ['"Feed it, whatever it turns out to be. They remember who feeds them."'],
    notNow: ['"It\'ll keep. So will I."'],
    copyQuest: ['"We said a snake\'s tongue from the Glowseep. A fresh one. I\'ll keep to that, if you will."'],
    owned: ['Ned stops, then smiles, caught out.', '"They are. The spell is the easy part. It\'s the components I can\'t get any more -- I don\'t go out past the gate."'],
    noHands: ['"It wants someone who can take a tongue off a snake without ruining it, though -- someone who knows animals, or the wild. Find one, and bring them along."'],
    quest: ['"Bring me a snake\'s tongue from the Glowseep. Fresh -- off the snake, not out of a jar."', '"Do that, and the page is yours. No silver."'],
    taken: ['"The bog, then. Mind the frogs."'],
    tongue: ['Ned turns the tongue over in the lamplight. "Fresh. Good."', 'He tears a page out of his book along a fold worn soft, and holds it out.'],
    page: ['"It was always going to be somebody\'s."'],
    pageWaits: ['"That page wants to be in your book, not your pack. The rat has opinions about loose paper."'],
    learning: '"Looks like you\'re learning without the classes."', // (his words, 10-22)
    famAsk: '"How\'s the {kind}? Mine eats better than I do."', // (only with Aurdin's familiar out with him: flags.familiar, js/familiar.js)
    bye: ['"Mind how you go."'],
    journal: '{g}Ned\'s page is in your JOURNAL now (M, then JOURNAL), pinned.{/}',
    percyTongue: '"Didn\'t Ned want one of those?"' // (Percy's, selling him a snake tongue while Ned's is asked for: his words, RULED 10-21 night -- Counter.remark)
  };
  // Aurdin's side, in his bubble: his words where he gave them ("Can I copy it from you?", "Because the components are fascinating?", "Deal.", "What did you want for
  // that Find Familiar spell?"), the rest the seat's drafts (invented.json ned-aurdin-replies-grid)
  C.NED_REPLIES = { yes: 'Yes.', no: 'No.', copy: 'Can I copy it from you?', whatFor: 'What did you want for that Find Familiar spell?', insight: 'Because the components are fascinating?',
    tongue: 'One snake\'s tongue. Fresh.', pay: 'Fifty it is.', deal: 'Deal.', notNow: 'Not now.', leave: 'We should get going.' };
  C.nedRoll = function () { return D.roll('1d20').total; }; // (the Insight's die: the bench and the show pin it)
  C.nedAurdin = function (st) { return st.party.filter(function (h) { return (h.key || h.id) === 'aurdin' && !h.dead; })[0] || null; };
  C.knowsFF = function (h) { return !!h && (h.known || []).indexOf(C.NED.spell) >= 0; };
  // who can take a tongue off a snake: the first game's harvest (js/rules.js R.spoils -- a part's skills, content/monsters.json `snake`: Survival or Nature)
  C.canHarvest = function (st) { return st.party.some(function (h) { return !h.dead && C.NED.harvest.some(function (s) { return h.skills && h.skills[s] != null; }); }); };
  C.nedOpen = function (st) { return !!(st && st.flags.nedQuest && !st.flags.nedDone); };
  C.nedVisit = function (B) { var o = B && B.townAway; if (!o) o = C.nedLoose = C.nedLoose || {}; return o.ned = o.ned || {}; };
  // the page into the pack, as a story's end gives a sheet (js/mines.js, Edric's page): "Received: Sheet: Find Familiar." -- used from the pack, the house's learn
  // copies it into the book (js/house.js FD.item `learn`). The page given: nedDone, by the tongue or the silver
  C.nedPage = function (st) { give(st, C.NED.sheet, 1); st.flags.nedDone = 1; D.sfx('chest'); return [L('g.got', { item: DS.DATA.items[C.NED.sheet].name })]; };
  // his familiar by its kind, if it is out with him (js/familiar.js: flags.familiar, by whom)
  C.nedFam = function (st, h) { var fm = st.flags.familiar, form = fm && fm.by === (h.key || h.id) && DS.R.FAMILIARS[fm.kind]; return form ? [C.NED_LINES.famAsk.split('{kind}').join(form.name)] : []; };
  C.ned = function* (sc, B) {
    var st = sc.st, f = st.flags, NL = C.NED_LINES, AS = C.NED_REPLIES, au = C.nedAurdin(st), vis = C.nedVisit(B);
    var school = ((((DS.DATA.npcs || {}).ned || {}).talk || []).filter(function (e) { return e['if'] === 'hired:aurdin'; })[0] || {}).say || [];
    var wd = C.nedWandDue(st); if (wd && !vis.wand) { vis.wand = 1; yield* C.nedWand(sc, B, wd); return; } // (the wand first, once a visit: C.nedWand, 11-16)
    sc.hero = au; // (Aurdin bottom left, his answers in his bubble; no one without him)
    if (!au || vis.laughed) { yield sc.say(NL.harvest, vis.laughed ? 'skeptical' : 'attentive'); return; } // (8: no Aurdin, or the bluff caught this visit)
    if (C.knowsFF(au)) { yield sc.say(school.concat([NL.learning], C.nedFam(st, au)), 'welcoming'); return; } // (2: he knows it -- none of the spell talk)
    if (f.nedDone) { yield sc.say(NL.pageWaits, 'welcoming'); return; } // (the page his and still in the pack)
    var said;
    if (!f.nedStory) {
      yield sc.say(school, 'attentive');
      yield sc.say(NL.story, 'concerned');
      if ((yield sc.ask(NL.know, [AS.yes, AS.no], 'attentive')) === 0) { // (4: YES, CAN YOU CAST IT? -- YES is the bluff, "Show me.")
        if ((yield sc.ask(NL.cast, [AS.yes, AS.no], 'skeptical')) === 0) { yield sc.say(NL.showMe, 'skeptical'); vis.laughed = 1; yield sc.say(NL.laugh, 'welcoming'); return; }
      } else yield sc.say(NL.explain, 'attentive'); // (3: NO -- what a familiar is for)
      said = NL.rest; f.nedStory = 1; // (5: the rest of his story, on the screen while Aurdin answers it)
    } else said = NL.back;
    // 6: the silent Insight -- Aurdin's, DC 12, once a visit; nothing on the screen but the choice it opens
    if (!vis.rolled && !f.nedSaw && !f.nedQuest) { vis.rolled = 1; var d20 = C.nedRoll(); vis.insight = { d20: d20, total: d20 + DS.R.skill(au, 'Insight', 'wis') }; if (vis.insight.total >= C.NED.dc) f.nedSaw = 1; }
    while (true) { // (each answer's reply stays in Ned's box under the next choice)
      var opts = [], acts = [];
      if (C.nedOpen(st) && C.count(st, C.NED.part) > 0) { opts.push(AS.tongue); acts.push('tongue'); }
      opts.push(f.nedQuest ? AS.whatFor : AS.copy); acts.push('copy');
      if (f.nedSaw && !f.nedQuest) { opts.push({ label: AS.insight + ' (insight)', color: C.NED.insight }); acts.push('insight'); }
      opts.push(AS.leave); acts.push('leave');
      var a = acts[yield sc.ask(said, opts, 'attentive')];
      if (a === 'leave') { yield sc.say(NL.bye, 'welcoming'); return; }
      if (a === 'copy') { // (5: the sale -- not while the quest he gave stands: his line names it)
        if (f.nedQuest) { said = NL.copyQuest; continue; }
        if ((yield sc.ask(NL.copyPrice, [AS.pay, AS.notNow], 'attentive')) !== 0) { said = NL.notNow; continue; }
        if (st.silver() < C.NED.price) { D.sfx('error'); said = NL.poor; continue; }
        st.silver(-C.NED.price); D.sfx('coin'); yield sc.say(NL.copied, 'work'); yield sc.say(C.nedPage(st).concat(NL.paid), 'welcoming'); return;
      }
      if (a === 'insight') { // (6, 7: he owns it, and offers the tongue -- with no one to take it he says so, and offers it all the same)
        if ((yield sc.ask(NL.owned.concat(C.canHarvest(st) ? [] : NL.noHands, NL.quest), [AS.deal, AS.notNow], 'welcoming')) !== 0) { said = NL.notNow; continue; } // (9: turned down, the choice stays)
        f.nedQuest = 1; var live = C.quests(st).filter(function (q) { return q.id === f.pin && !q.done; })[0];
        if (!live) f.pin = 'nedpage'; // (his word says the JOURNAL; and since 10-30 -- Griz: the same fancy 'in your journal now' as the board's -- the page is not marked seen here: the screen closed, the floor's beat gives the card and the fly-in, js/hours.js H16.missionDue)
        said = NL.taken; continue; // (no "in your JOURNAL" of his own since 10-30: the card and its fly-in as his screen closes say it -- Griz, "that's solid (all 5)" on the desk's lean, the d20 a 20 against DC 14)
      }
      if (a === 'tongue') { // (9: the tongue handed in: the page torn out and given)
        C.take(st, C.NED.part, 1); if (f.pin === 'nedpage') delete f.pin;
        yield sc.say(NL.tongue, 'work'); yield sc.say(C.nedPage(st).concat(NL.page), 'welcoming'); return;
      }
    }
  };
  // ---------------------------------------------------------------- NED'S WAND (RULED 2026-11-16, Griz to the lanes desk: "I think for the Web Wand we have Ned ask them about the ettercap
  // bounty when they come into percy's, have him ask about the braid rumor and offer to make them the wand in exchange for the Ettercap braid"; its making time his "Yes" to the desk's
  // lean: ready the morning after the party brings him the braid). The braid is the ettercap's Braided Cord (content/items.json cord), cut out of its web when it is beaten (js/gulch.js
  // Gu.ettercap). Coming into Percy's (js/town.js T.goIn -> C.atDoor) Ned speaks up, once a visit, while he has something to say: the braid in the pack (since 11-18 no offer before it), the wand ready; E on
  // him says it too (C.ned, first). Flags: nedWand (asked), nedBraid (THE WORLD's hour the braid came in), nedWandGot. Words the seat's drafts, invented.json ned-wand-1116
  C.WAND = { item: 'wandofweb', braid: 'cord', morning: 5 }; // (ready from 06:00 the day after the braid came in: invented.json wand-morning-1116; from the dawn bell, 05:00, since 11-24 -- his NOTES day 9 05:55 dawn, Silverton 33,49: "not yet, in the morning - but it's morning?", the lean RULED on his "leans otherwise approved": THE WORLD's clock says dawn from 05:00, js/world.js W.todAt)
  // RE-CUT 2026-11-18 (his NOTES of 11-16 night, Silverton 33,49: "Nothing from Ned regarding the wand until you have it, then happen to walk into Percy's. Then Ned interrupts like
  // he's doing now with "You killed the Ettercap. My Rat says you have it's braid. I could make you a wand with that.""): no offer before the braid -- the bounty and the braid
  // rumour lines are gone; the braid in the pack, coming into Percy's, his line (verbatim, "it's" its), then the braid handed over and the morning after as before
  C.NED_WAND = {
    heard: ['"You killed the Ettercap. My Rat says you have its braid. I could make you a wand with that."'],
    braidAsk: '"Is that the braid?"',
    braid: ['Ned turns the braid over in the lamplight. "Even-handed. Patient." He winds it round two fingers and puts it in his coat.', '"Come back at first light. It\'ll be ready."'],
    keep: ['"It keeps. Bring it when you want the wand."'],
    waiting: ['"Not yet. At first light -- silk wants a night."'],
    ready: ['"Morning." Ned sets a slim wand on the counter, grey and ridged, like a braid pulled tight.', '"Seven webs in it, and it finds a few more each dawn. It wants a spellcaster to hold it."'] };
  C.NED_WAND_REPLIES = { give: 'Here it is.', keep: 'Not yet.' };
  // a save that beat the ettercap before 11-16 was told "There is a braided cord in the web" and never given it: in the pack once, here
  C.braidOwed = function (st) { var f = st.flags; if (!f.cordTaken && (f['trig:ettercap'] || f.ettercapDone) && !count(st, C.WAND.braid) && f.nedBraid == null && !f.nedWandGot) { give(st, C.WAND.braid, 1); f.cordTaken = 1; } };
  C.wandReady = function (f) { var H = D.house, now = H && H.now ? H.now() : null; return now == null || f.nedBraid == null || now >= (Math.floor(f.nedBraid / 24) + 1) * 24 + C.WAND.morning; };
  // what Ned has to say of the wand: 'braid' (it is in the pack), 'waiting', 'ready', or null -- nothing before the braid (11-18, his "Nothing from Ned regarding the wand until you have it")
  C.nedWandDue = function (st) {
    var f = st.flags; if (f.nedWandGot) return null; C.braidOwed(st);
    if (f.nedBraid != null) return C.wandReady(f) ? 'ready' : 'waiting';
    return count(st, C.WAND.braid) > 0 ? 'braid' : null;
  };
  C.nedWand = function* (sc, B, due) {
    var st = sc.st, f = st.flags, NW = C.NED_WAND, AS = C.NED_WAND_REPLIES; sc.hero = C.leadOf(st); // (the one who leads answers: the wand is the party's, not Aurdin's alone)
    if (due === 'waiting') { yield sc.say(NW.waiting, 'work'); return; }
    if (due === 'ready') {
      f.nedWandGot = 1; give(st, C.WAND.item, 1); D.sfx('chest'); if (f.pin === 'nedwand') delete f.pin;
      yield sc.say(NW.ready.concat([L('g.got', { item: DS.DATA.items[C.WAND.item].name })]), 'welcoming'); return;
    }
    var first = !f.nedWand; f.nedWand = 1;
    if (first && !C.quests(st).some(function (q) { return q.id === f.pin && !q.done; })) f.pin = 'nedwand'; // (pinned unless another is: the card and its fly-in as the screen closes, as Ned's page -- js/hours.js H16.missionDue)
    // the braid in the pack: the first time his word on it (the Rat told him), after that "Is that the braid?"
    if ((yield sc.ask(first ? NW.heard : [NW.braidAsk], [AS.give, AS.keep], 'attentive')) !== 0) { yield sc.say(NW.keep, 'welcoming'); return; }
    take(st, C.WAND.braid, 1); var H = D.house, now = H && H.now ? H.now() : null; f.nedBraid = now != null ? now : 0; D.sfx('confirm');
    yield sc.say(NW.braid, 'work');
  };
  // coming into a room (js/town.js T.goIn, the room's first card said): a keeper's word before E -- Ned at Percy's, the wand, once a visit, in the house
  C.atDoor = function* (B, def) {
    if (!def || !def.keeper || def.keeper.id !== 'percy' || !(D.house && D.house.playing)) return;
    var st = C.state(B), due = st && C.nedWandDue(st);
    if (!due || due === 'waiting' || C.nedVisit(B).wand) return;
    yield* C.talk(B, 'ned');
  };
  // his rat on his shoulder on the counter screen (10: "on neds shoulder on counter screen"): the grid's rat familiar's sheet (js/rules.js R.FAMILIARS.rat), at the
  // portrait's pixels, on the shoulder away from his gaze (measured on pt_ned: every row's shoulder line within a pixel or two of the idle's)
  C.drawNedRat = function (ctx, x, y, t) {
    var r = C.NED.rat; if (!D.SHEETS || !D.SHEETS[r.sheet] || !D.spr.has(r.sheet)) { if (D.SHEETS && D.SHEETS[r.sheet] && D.spr.load && !D.spr.offline) D.spr.load(D.SHEETS[r.sheet].image); return; }
    ctx.save(); ctx.translate(Math.round(x + r.dx), Math.round(y + r.dy)); if (r.scale !== 1) ctx.scale(r.scale, r.scale);
    D.spr.draw(ctx, r.sheet, 'idle', r.facing, t, 0, 0, {}); ctx.restore();
  };

  // ---------------------------------------------------------------- the house's JOURNAL (the one menu's JournalPage, js/menu.js): the quests the grid plays, by the
  // first game's own records (content/quests.json: show, done, steps' `if` and `where`), on what the party holds now. The rest of the first game's quests are its own
  C.QUESTS = ['errands', 'warrens', 'nedpage'];
  // the second game's own quests, in the first game's record shape (content/quests.json stays the first game's): Ned's page (C.ned)
  C.OWN_QUESTS = [{ id: 'nedpage', name: 'Ned\'s Page', show: 'flag:nedQuest', done: 'flag:nedDone',
    text: 'Ned Halloway, behind Percy\'s counter, will trade the page with Find Familiar on it for a snake\'s tongue from the Glowseep -- a fresh one, off the snake. Someone with Survival or Nature has to take it.',
    doneText: 'Ned has his tongue, and Aurdin the page: Sheet: Find Familiar, to copy into his book from the pack.',
    steps: [{ 'if': '!has:snaketongue', site: 'glowseep', where:'A fresh snake\'s tongue, off one of the Glowseep\'s snakes: the bog, out on THE WORLD.' },
      { 'if': 'has:snaketongue', door: 'percy', npc: 'ned', where: 'Ned Halloway, behind the counter at Percy\'s Particulars: the tongue for the page.' }] },
    // the way to the Warrens (10-28 later, Griz: "having a difficult time figuring out how to get to the warrens"): once Warrens Pete has talked of them -- in the Hex or on the
    // street, his first-game talk's heardWarrens (his "Talking to a 'nearby start' NPC to add the things to the journal, not just in there without trigger. i.e. warrens pete"),
    // or the rumor's heardPete, or the camp reached -- till the camp's tally-house has the party's names: the feed track off Silverton's east edge (js/mines.js M.FEED; the town map
    // marks it, js/roam.js R.paintMap). invented.json warrens-journal-way
    { id: 'warrens', name: 'The Crawler Warrens', show: 'flag:heardWarrens|flag:heardPete|flag:tallyMet', done: 'flag:tallyMet',
      text: 'Across the river, the Crawler Warrens: the mouth camp, where the cradles take hands on by the shift and the bunkhouse gives a bed for the night.',
      doneText: 'The mouth camp: Edric Pellam has your names in his book. The feed track runs between it and Silverton.',
      steps: [{ where: 'The feed track: walk off Silverton\'s east edge where it leaves the town, over the bridge to the mouth camp. The town map (L) marks it.' }] }];
  // WHEN YOU'RE READY moves on as it happens (11-05, the Winters seat, over the journal seat's content/quests.json `ring` at level 3): below the lead's 3rd its own words; at the
  // 3rd its words say he is ready and its step is a KEY step (js/hours.js H16.keyCard: it flies into the JOURNAL as the lead reaches it); the ring had, done, and onward to the lake
  // in Winters' words (winters.ring: "For the thing in the lake"). invented.json winters-ring-at-3-1105
  C.RING_WORDS = { text: 'Ambrose Winters, Acquisitions & Estates, Fountain Street. The one who leads you is ready now, and Winters has something for you.',
    step: 'Winters, on Fountain Street: the one who leads you is level 3 now, and ready.', // (no "he": the one who leads may be any of the four -- 11-24, world-1124)
    doneText: 'The Ring of Water Walking, for the thing in the lake, Winters says. The Halfway Inn, down the road.' };
  // NED'S WAND (C.nedWand, 11-16): in the JOURNAL once he has spoken of the braid (11-18: no offer before it), done with the wand in hand
  C.OWN_QUESTS.push({ id: 'nedwand', name: 'Ned\'s Wand', show: 'flag:nedWand', done: 'flag:nedWandGot',
    text: 'Ned Halloway, behind Percy\'s counter, will make a wand that throws web out of the ettercap\'s braid -- the cord it braids at Web Gulch\'s strung end. One night\'s work.',
    doneText: 'The Wand of Web, out of the ettercap\'s braid. It wants a spellcaster to hold it.',
    steps: [{ 'if': '!has:cord & !flag:nedBraid', site: 'webgulch', where: 'The ettercap\'s braid, out of its web at Web Gulch\'s strung end: out of Silverton by the west gate, to the fork on THE WORLD, then south down the Pit road.' },
      { 'if': 'has:cord & !flag:nedBraid', door: 'percy', npc: 'ned', where: 'Ned Halloway, behind the counter at Percy\'s Particulars: the braid for the wand.' },
      { 'if': 'flag:nedBraid', door: 'percy', npc: 'ned', where: 'Ned has the braid. The wand will be ready in the morning, at Percy\'s Particulars.' }] });
  // TO THE INN BY THE LAKE'S NIGHT (11-24, world-1124 -- his NOTES day 15 12:15, bog hex 60,28: "discuss - adding steps to 'when you're ready' that get you to the inn on sacrifice
  // night"; the lean RULED on his "leans otherwise approved", the desk's list E16): the ring had, WHEN YOU'RE READY stays open till the thing in the lake is dead (lakeDone), its
  // step the Halfway Inn by dusk on the next due night (js/inn.js In.nightsToDue: day 15, then every 28 -- 43, 71), counted from THE WORLD's day, and on the night itself
  // "Tonight"; a party past it is sent to the next. Its arrow THE WORLD's site, the inn. Done: Winters' ring words with the lake quiet. Till then it was done with the ring in
  // hand, and nothing said when the lake is fed. The words the seat's drafts (invented.json ring-lake-night-1124)
  C.RING_LAKE = { by: 'The Halfway Inn by dusk on day {day}: the thing in the lake is fed that night ({when}). Winters\' ring walks the one who wears it out on the water.',
    tonight: 'Tonight, at the Halfway Inn: the thing in the lake is fed. Be there by dusk.',
    back: 'Winters, on Fountain Street: the thing in the lake is dead. He will want to hear it.', backText: 'The thing in the lake is dead, with Winters\' ring on your hand. Ambrose Winters, on Fountain Street, will want to hear it.',
    heard: ['Winters hears you out without a word. "So it\'s done, and the ring did its work. Then you should know what that inn was."'],done: 'The Ring of Water Walking, for the thing in the lake, Winters said. The lake is quiet now.' };
  C.ringLakeSteps = function (st) {
    var In = D.inn, W = D.world, d = NaN; try { d = W && W.day ? W.day() : NaN; } catch (e) { } if (!In || !In.nightsToDue || !isFinite(d)) return [{ site: 'inn', where: C.RING_WORDS.doneText }];
    var n = In.nightsToDue(st.flags, d); return [{ site: 'inn', where: n <= 0 ? C.RING_LAKE.tonight : C.RING_LAKE.by.replace('{day}', d + n).replace('{when}', n === 1 ? 'tomorrow' : 'in ' + n + ' days') }];
  };
  C.OWN_QUESTS.push({ id: 'ring', done: 'has:ringwaterwalking & flag:lakeDone & flag:wintersInnTold', /* (and his history heard since 11-24: C.wintersAfterLake) */ doneText: function (st) { return st && st.flags && st.flags.wintersLakeRing ? C.WINTERS_LAKE.doneText : C.RING_LAKE.done; }, // (the lake dead first: C.WINTERS_LAKE)
    text: function (st) { var q = (DS.DATA.quests || []).filter(function (x) { return x.id === 'ring'; })[0] || {}; return st && st.flags && st.flags.lakeDone && !st.flags.wintersRing ? C.WINTERS_LAKE.text : st && st.flags && st.flags.lakeDone && !st.flags.wintersInnTold && C.cond('has:ringwaterwalking', st) ? C.RING_LAKE.backText : st && C.cond('has:ringwaterwalking', st) ? C.RING_WORDS.doneText : C.ringReady(st) ? C.RING_WORDS.text : q.text; },
    steps: function (st) { var q = (DS.DATA.quests || []).filter(function (x) { return x.id === 'ring'; })[0] || {}; if (st && st.flags && st.flags.lakeDone && !st.flags.wintersRing) return [{ map: 'winters', npc: 'winters', where: C.WINTERS_LAKE.step }]; if (st && st.flags.lakeDone && !st.flags.wintersInnTold && C.cond('has:ringwaterwalking', st)) return [{ map: 'winters', npc: 'winters', where: C.RING_LAKE.back }]; if (st && !st.flags.lakeDone && C.cond('has:ringwaterwalking', st)) return C.ringLakeSteps(st); return C.ringReady(st) ? [{ map: 'winters', npc: 'winters', key: 'ready', where: C.RING_WORDS.step }] : q.steps || []; } });
  // (a second game's record of a first-game id stands over it, field by field -- its show, its words, its steps: js/hours.js; `text` and `steps` may be read off the state; the
  // list in C.QUESTS's order)
  C.quests = function (st) {
    var by = {}; (DS.DATA.quests || []).forEach(function (q) { by[q.id] = q; }); C.OWN_QUESTS.forEach(function (q) { by[q.id] = by[q.id] ? Object.assign({}, by[q.id], q) : q; });
    return C.QUESTS.map(function (id) { return by[id]; }).filter(function (q) { return q && C.cond(q.show, st); }).map(function (q) {
      var done = C.cond(q.done, st), steps = typeof q.steps === 'function' ? q.steps(st) : q.steps || [], step = !done && steps.filter(function (s) { return C.cond(s['if'], st); })[0];
      return { id: q.id, name: typeof q.name === 'function' ? q.name(st) : q.name, text: typeof q.text === 'function' ? q.text(st) : q.text, doneText: typeof q.doneText === 'function' ? q.doneText(st) : q.doneText, done: done, where: step && step.where, step: step || null }; // (a name or done words by the save: Finding Work as Gull's Reward, 11-18 -- js/hours.js H16.GULL)
    });
  };
  C.journal = function (B) {
    var st = C.state(B); if (!st) return null;
    var r = C.renownOf(st);
    return {
      renown: r, title: C.title(st, r), pin: st.flags.pin || null, quests: C.quests(st),
      rumors: (DS.DATA.rumors || []).filter(function (x) { return st.flags['heard:' + x.id]; }).map(function (x) { return x.t; }),
      setPin: function (id) { if (id) { st.flags.pin = id; D.sfx('confirm'); } else { delete st.flags.pin; D.sfx('cancel'); } }
    };
  };
  // the pinned quest's next step, as a door of the town (js/town.js T.DOORS) and the person behind it
  C.pinned = function (st) {
    var q = st && st.flags.pin && C.quests(st).filter(function (x) { return x.id === st.flags.pin && !x.done; })[0], s = q && q.step;
    if (!s) return null;
    var who = s.npc || s.door, dk = s.door || s.npc, door = D.town.DOORS.filter(function (d) { return d.id.split(':')[1] === dk; })[0]; // (a step's door and the one behind it: Ned at Percy's)
    return door ? { q: q, who: who, door: door.id } : null;
  };
  // on the town floor: a gold marker over the next door -- or, in a room, over the keeper it wants, else over the way out -- the first game's pinned marker (js/world.js
  // DS.pinnedQuest: "a marker bobs over whoever (or whatever) it wants next. On another map, the marker sits on the way there"), held at the screen's edge, pointing,
  // when the square is off it (the town is bigger than the screen); the step in words is the JOURNAL's NEXT line, as the first game's (RULED 10-21, Griz: "should
  // function the same as the 8-bit unless we add a feature")
  C.paintPin = function (ctx, B) {
    var R = D.roam, R0 = B && B.roam, def = R && R.def; if (!R0 || !def || !def.town || B.menu) return;
    var st = C.state(B), p = C.pinned(st); if (!p) return;
    var sq = null;
    if (def.room) sq = def.keeper && def.keeper.id === p.who ? def.keeper.at : def.room === p.door && (def.beside || {})[p.who] ? def.beside[p.who].at : (def.doors || [])[0];
    else sq = def.marks && def.marks.doors && def.marks.doors[p.door];
    if (!sq) return;
    var iso = D.iso, c = iso.center(sq[0], sq[1], (B.map && B.map.gz ? B.map.gz(sq[0], sq[1]) : 0) + 30), s = iso.toScreen(c.x, c.y);
    var m = 14, x = Math.max(m, Math.min(D.W - m, s.x)), y = Math.max(m + 14, (B.cardsFoot || 0) + 12, Math.min(D.H - 40, s.y)), off = x !== s.x || y !== s.y, bob = Math.sin(B.t / 10) * 2;
    ctx.save(); ctx.translate(Math.round(x), Math.round(y + (off ? 0 : bob)));
    if (off) ctx.rotate(Math.atan2(s.y - y, s.x - x) - Math.PI / 2);
    ctx.fillStyle = '#1a1206'; ctx.beginPath(); ctx.moveTo(-7, -9); ctx.lineTo(7, -9); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = D.WIN8.gold; ctx.beginPath(); ctx.moveTo(-5, -8); ctx.lineTo(5, -8); ctx.lineTo(0, 1); ctx.closePath(); ctx.fill();
    ctx.restore();
  };

  // ---------------------------------------------------------------- the keepers standing, shown (deep16/?keepers -- the eyes row's door, 10-21): every keeper's own
  // figure in its south idle, named, at twice the game's size, with Barley and Aurdin among them for the size; X or a right click back to the title. Two rows a page, at most
  // C.SHOW_PAGE keepers on one (seventeen since the last six of art-wanted section 20, 10-21 evening): the arrows or a click on either half turn the page; &page=N opens
  // on one, and &who=cassia,lisbet,... stands only those (an eyes row's door)
  C.SHOW_PAGE = 12;
  function KeepersShow(q) {
    this.kind = 'keepersshow'; this.opaque = true; this.t = 0; q = String(q || '');
    var who = /[?&]who=([A-Za-z0-9_,]+)/.exec(q), ids = Object.keys(C.FIG).filter(function (k) { return !who || who[1].split(',').indexOf(k) >= 0; }), ks = ids.map(function (k) { return C.FIG[k]; });
    var np = Math.max(1, Math.ceil(ks.length / C.SHOW_PAGE)), per = Math.ceil(ks.length / np);
    this.pages = [];
    for (var p = 0; p < np; p++) { var pk = ks.slice(p * per, (p + 1) * per), half = Math.ceil(pk.length / 2); this.pages.push([['barley_p2'].concat(pk.slice(0, half)), ['aurdin_p2'].concat(pk.slice(half))]); }
    var pg = /[?&]page=(\d+)/.exec(q); this.page = Math.max(0, Math.min(np - 1, (pg ? +pg[1] : 1) - 1)); this.rows = this.pages[this.page];
    if (D.spr.prefetch) D.spr.prefetch(['barley_p2', 'aurdin_p2'].concat(ks, ['crewman_p1']));
  }
  KeepersShow.prototype.turn = function (d) { var n = this.pages.length; if (n < 2) return; this.page = (this.page + d + n) % n; this.rows = this.pages[this.page]; D.sfx('cursor'); };
  KeepersShow.prototype.update = function () {
    this.t++; var m = I.mouse;
    if (I.pressed('b') || m.rclick) { D.scenes.length = 0; if (D.house && D.house.Title) D.push(new D.house.Title()); return; }
    if (I.pressed('right') || I.pressed('down') || (m.click && m.inside && m.x >= D.W / 2)) this.turn(1);
    else if (I.pressed('left') || I.pressed('up') || (m.click && m.inside && m.x < D.W / 2)) this.turn(-1);
  };
  KeepersShow.prototype.draw = function (ctx) {
    var self = this, k = 2, names = {}; Object.keys(C.FIG).forEach(function (id) { names[C.FIG[id]] = ((C.VENDORS[id] || {}).name || D.town.KEEPER['shop:' + id] || D.town.KEEPER['warp:' + id] || D.town.KEEPER['keeper:' + id] || D.town.KEEPER['inn:' + id] || (((DS.DATA || {}).npcs || {})[id] || {}).name || id); });
    names.barley_p2 = 'Barley (hero)'; names.aurdin_p2 = 'Aurdin (hero)';
    ctx.fillStyle = '#0e1634'; ctx.fillRect(0, 0, D.W, D.H);
    D.text(ctx, '{y}SILVERTON\'S KEEPERS{/}, their town figures, facing south (x2; two heroes for size)', 8, 6, D.WIN8.text);
    this.rows.forEach(function (row, r) {
      var base = 118 + r * 122, gap = (D.W - 16) / row.length;
      ctx.fillStyle = '#2a2236'; ctx.fillRect(4, base + 1, D.W - 8, 2);
      row.forEach(function (name, i) {
        var x = 8 + gap * (i + 0.5);
        ctx.save(); ctx.translate(Math.round(x), base); ctx.scale(k, k); D.spr.draw(ctx, name, 'idle', 0, self.t, 0, 0, {}); ctx.restore();
        D.text(ctx, names[name] || name, Math.round(x), base + 6, name.indexOf('_p2') > 0 ? '#9c9cb4' : D.WIN8.gold, 'center');
      });
    });
    D.hint(ctx, (this.pages.length > 1 ? 'page ' + (this.page + 1) + ' of ' + this.pages.length + ' -- arrows or a click turn it   ' : '') + 'X back to the title', D.W / 2, D.H - 12, '#9a96a8', 'center');
  };
  C.keepersShow = function (q) { return new KeepersShow(q); }; // (q: the page's query -- &page=, &who=)

  // ---------------------------------------------------------------- the portraits, shown (deep16/?portraits&who=mela,mical -- an eyes row's door, 10-21 night): each
  // keeper's own counter screen as the game draws it, their first-game word on it, a face at a time -- the idle, the four stills, the work -- OK for the next face and
  // the next keeper; X back to the title
  C.FACES = ['idle', 'attentive', 'welcoming', 'skeptical', 'concerned', 'work'];
  function PortraitShow(q) {
    this.kind = 'portraitshow'; this.q = String(q || ''); this.opaque = true; this.t = 0; this.k = -1; this.cur = null;
    var who = /[?&]who=([A-Za-z0-9_,]+)/.exec(String(q || '')); this.ids = who ? who[1].split(',').filter(function (k) { return !!C.PT[k] || !!C.heroPt(k) || !!C.anyPt(k); }) : Object.keys(C.PT).filter(function (k) { return !C.GENERIC[k]; }); // (in the order asked; the unnamed by name only)
  }
  // (a hero's talking portrait on the same screen, by its sheet's name less pt_ -- who=vivian, aurdin_red, barley_coat, lymen -- every row the sheet has, Vivian's coin and Lymen's
  // earnest among them: 11-05, cutter-1105, the art desk's hero portraits; in the game they stand in the hero box, C.HERO_PT)
  // (and at the keepers' bust, 11-06, faces-1106: who=vivian shows her pt_vivian_full -- the face the open screens draw -- and who=vivian_small the hero-size cut;
  // who=vivian_full names the bust outright)
  C.heroPt = function (k) {
    var sm = /_small$/.test(k), base = 'pt_' + k.replace(/_(small|full)$/, ''), ok = Object.keys(C.HERO_PT).some(function (s) { return C.HERO_PT[s] === base; }) && D.SHEETS && D.SHEETS[base];
    return !ok ? null : sm ? base : C.heroFull(base) || base;
  };
  // (and any talking portrait by its sheet's name less pt_, one a scene names itself and no counter takes -- Katarina's at the Halfway Inn, pt_katarina, 11-05: her talk,
  // js/inn.js, is hers to wire; here only shown)
  C.anyPt = function (k) { var pt = 'pt_' + k, s = D.SHEETS && D.SHEETS[pt]; return s && s.portrait ? pt : null; };
  C.wordsOf = function (id) { var N = ((DS.DATA || {}).npcs || {})[id] || {}, plain = (N.talk || []).filter(function (e) { return !e['if']; })[0], sh = C.greeting((C.VENDORS[id] || {}).shop || id), wd = (C.VENDORS[id] || {}).words; return plain ? plain.say.slice() : wd ? [].concat(L(wd)) : sh ? [sh] : ['(no first-game word)']; };
  // ON A CARD THE SHOW PLAYS ITSELF (12-04, the eyes seat's runner; Griz, of the eyes cards Sylvia deals: "the battle plays then a pop-up (Does X (keep back) look
  // right? (Yes, No, Replay) - with a notes box that pops up on "No". Then scene replays for the next question. All questions answered finishes the card and flips
  // the next one."; for the talking portraits, the seat's plan he approved: "the portrait plays each mood with a line spoken over it, then the questions"): on a page
  // with her bar (js/tour.js DS.TOUR.bar) each face stays up C.FACE_DWELL frames a page of its words (3 s), and at least its row as the counter plays it (C.faceLen:
  // the idle's run, a still's hold, a row played through and its last held -- C.frameAt's own rates), then the next face, the next keeper; after the last keeper the
  // scene has played (DS.TOUR.played('scene'): her questions up) and the show starts over from the first, never to the title. A key or a click still steps at once.
  // Off a card nothing changes: OK for the next face
  C.FACE_DWELL = 180;
  C.onCard = function () { var T = window.DS && window.DS.TOUR; return !!(T && T.bar); };
  C.faceLen = function (sc, face) {
    var sh = sc.sheet && D.SHEETS && D.SHEETS[sc.sheet], a = sh && sh.anims, an = a && face && a[face], n;
    if (sc.look || !a) return C.FACE_DWELL; // (an unnamed one's costume: one still the whole talk -- or no sheet yet)
    if (an && face !== 'idle' && an.frames > 1) n = an.frames * 60 / C.WORK.fps + C.WORK.hold; // (a row of frames: played through, its last held)
    else if (an && face !== 'idle') n = C.HOLD; // (a still, held before the idle comes back)
    else n = ((a.idle || {}).frames || 1) * 60 / C.IDLE.fps; // (the idle's run; a face the sheet has no row for shows the idle)
    return Math.max(C.FACE_DWELL, Math.ceil(n));
  };
  // (the show's counter, its own update first -- his key or click -- then, on a card, the face up long enough goes on: a page of the words, else the next face)
  C.autoFaces = function (cu) {
    var up0 = cu.update;
    cu.update = function () {
      var r = up0.apply(this, arguments), w = this.wait, a;
      if (!C.onCard() || this.done || !w || !w.say || this.sub) return r;
      a = this.auto; if (!a || a.w !== w) a = this.auto = { w: w, t0: this.t, page: this.page, p0: this.t, len: C.faceLen(this, w.face) };
      if (a.page !== this.page) { a.page = this.page; a.p0 = this.t; }
      if (this.t - a.p0 < C.FACE_DWELL) return r;
      if (this.page < this.pages.length - 1) { this.page++; a.page = this.page; a.p0 = this.t; }
      else if (this.t - a.t0 >= a.len) this.step();
      return r;
    };
    return cu;
  };
  PortraitShow.prototype.update = function () {
    this.t++;
    if (this.cur && !this.cur.done) return;
    if (++this.k >= this.ids.length) {
      if (!C.onCard() || !this.ids.length) { D.scenes.length = 0; if (D.house && D.house.Title) D.push(new D.house.Title()); return; }
      this.k = 0; this.loops = (this.loops || 0) + 1; // (on a card: the scene has played -- her questions up -- and it plays again from the first keeper)
      var T = window.DS.TOUR; if (T.played) T.played('scene');
    }
    var id = this.ids[this.k], n = this.ids.length, k = this.k, nm = (C.VENDORS[id] || {}).name || D.town.KEEPER['shop:' + id] || D.town.KEEPER['warp:' + id] || D.town.KEEPER['keeper:' + id] || D.town.KEEPER['inn:' + id] || (((DS.DATA || {}).npcs || {})[id] || {}).name || id, words = C.wordsOf(id);
    var g = C.GENERIC[id], faces = g ? [g[1]] : C.FACES; // (an unnamed one: their costume, the one page)
    if (!g && (C.VENDORS[id] || {}).allFaces && D.SHEETS && D.SHEETS[C.PT[id]]) faces = Object.keys(D.SHEETS[C.PT[id]].anims); // (`allFaces`: every row his sheet has -- General Grim's fifteen, 11-10)
    var hp = !C.PT[id] && C.heroPt(id), op = !C.PT[id] && !hp && C.anyPt(id); // (a hero's: the name, a line, and the sheet's own rows; or one whose face a scene names itself -- Katarina's at the inn)
    if (hp) { var hk = id.split('_')[0], hb = hp.replace(/_full$/, ''); nm = hk.charAt(0).toUpperCase() + hk.slice(1); words = ['(' + (hb !== hp ? 'at the keepers\' bust, the open screens and the hero box' : 'the hero-size cut') + ': ' + Object.keys(C.HERO_PT).filter(function (s) { return C.HERO_PT[s] === hb; }).join(', ') + ')']; faces = Object.keys(D.SHEETS[hp].anims); }
    else if (op) { hp = op; faces = Object.keys(D.SHEETS[op].anims); if (nm === id) nm = id.charAt(0).toUpperCase() + id.slice(1); } // (a name the data has none for: the sheet's, capitalised -- Doran)
    // (&faces=trooper,cook: those rows of the sheet alone, in the order asked -- an eyes card shows the faces it asks about, not all nineteen of the generic dwarf's; 12-21, cards-1221)
    var fq = /[?&]faces=([A-Za-z0-9_,]+)/.exec(this.q || ''), fs = fq && !g ? fq[1].split(',').filter(function (f) { return faces.indexOf(f) >= 0; }) : []; if (fs.length) faces = fs;
    // (the face's name: the expression drawn, where the sheet's row is a costume -- the generic peoples' rows carry it as `mood` (tools/portrait-sheet.py `moods`); 12-19,
    // Griz, his ear file of 12-11: "text box is showing costume names not displayed expression". recut-1219)
    var shOf = hp || C.PT[id], an = shOf && D.SHEETS && D.SHEETS[shOf] && D.SHEETS[shOf].anims;
    var faceName = function (f) { var md = an && an[f] && an[f].mood; return md ? md.toUpperCase() + '{/}  {g}(the ' + f + ')' : f.toUpperCase(); };
    this.cur = new Counter(null, { id: id, name: nm, place: 'THE PORTRAITS (a show)', what: nm + ', ' + (k + 1) + ' of ' + n, script: function* (sc) {
      for (var i = 0; i < faces.length; i++) yield sc.say(['{y}' + (g ? 'THE ' + g[0].toUpperCase() + ' -- ' : '') + faceName(faces[i]) + '{/}'].concat(words), faces[i]);
    } });
    if (hp) this.cur.sheet = hp;
    C.autoFaces(this.cur);
    D.push(this.cur);
  };
  PortraitShow.prototype.draw = function (ctx) { ctx.fillStyle = '#0a0c22'; ctx.fillRect(0, 0, D.W, D.H); };
  C.portraitShow = function (q) { return new PortraitShow(q); };

  // ---------------------------------------------------------------- Ned's scene, shown (deep16/?nedshow -- the eyes row's door, 10-21 night): every branch of C.ned staged
  // on his own counter screen, the Insight's die pinned; pick a beat, play it by the mouse, X back to the beats. &beat=<id> opens one
  C.NED_BEATS = [
    { id: 'bluff', label: 'THE BLUFF: Yes., then Yes. -- "Show me."', note: 'Aurdin bottom left in his Red Mantle\'s portrait, his answers in his bubble. He laughs; talk again: the harvest line.', d20: 3, again: true },
    { id: 'robes', label: 'IN HIS ROBES: the Ochre Mantle\'s portrait', note: 'Wizard\'s Robes on: the portrait is the Ochre\'s, as his figure on the floor is.', d20: 3, robe: 'robes' },
    { id: 'no', label: 'NO: what a familiar is for, his story, the sale', note: '"I decided to stick around." stays up while Aurdin answers; Fifty it is.: a copied page, the sheet.', d20: 3, silver: 60 },
    { id: 'insight', label: 'THE INSIGHT MADE (the die 15)', note: 'Because the components are fascinating? (insight), in its own colour: the quest offered -- Deal.', d20: 15 },
    { id: 'stays', label: 'TURNED DOWN BEFORE: the choice stays', note: 'A later visit: his story heard, the Insight made once; no roll, the choice is there.', d20: 1, flags: { nedStory: 1, nedSaw: 1 } },
    { id: 'taken', label: 'THE QUEST TAKEN: no sale', note: 'What did you want for that Find Familiar spell? -- his line names the tongue you said you would bring.', d20: 1, flags: { nedStory: 1, nedSaw: 1, nedQuest: 1 } },
    { id: 'tongue', label: 'THE TONGUE BROUGHT: the page torn out', note: 'One snake\'s tongue. Fresh. -- the page torn out of his book: Received: Sheet: Find Familiar.', d20: 1, flags: { nedStory: 1, nedSaw: 1, nedQuest: 1 }, inv: [['snaketongue', 1]] },
    { id: 'nohands', label: 'NO ONE TO TAKE IT (no Survival, no Nature)', note: 'Barley away: Ned says the job wants someone with the hands for it, and offers it anyway -- Deal.', d20: 15, away: ['barley'] },
    { id: 'noaurdin', label: 'NO AURDIN: the harvest line', note: 'Aurdin away: Ned says where spell components come from.', d20: 1, away: ['aurdin'] },
    { id: 'pagewaits', label: 'THE PAGE IN THE PACK, NOT YET IN HIS BOOK', note: 'After the page: Ned says it wants to be in his book. Use it from the pack (M, then ITEMS).', d20: 1, flags: { nedStory: 1, nedSaw: 1, nedQuest: 1, nedDone: 1 }, inv: [['sheet_findfamiliar', 1]] },
    { id: 'knows', label: 'AURDIN KNOWS IT: no spell talk, no familiar out', note: '"Looks like you\'re learning without the classes." -- nothing of a familiar, with none out.', d20: 1, flags: { nedStory: 1, nedSaw: 1, nedQuest: 1, nedDone: 1 }, knows: true },
    { id: 'knowsowl', label: 'AURDIN KNOWS IT, HIS OWL WITH HIM', note: 'The same, and his familiar asked after by its kind: "How\'s the owl?"', d20: 1, flags: { nedStory: 1, nedSaw: 1, nedQuest: 1, nedDone: 1, familiar: { kind: 'owl', by: 'aurdin', hp: 1 } }, knows: true },
    { id: 'percy', label: 'PERCY, SOLD A SNAKE TONGUE WHILE NED WAITS', note: 'THE SHELVES, SELL a tongue: "Didn\'t Ned want one of those?" -- and he buys it anyway.', d20: 1, flags: { nedStory: 1, nedSaw: 1, nedQuest: 1 }, inv: [['snaketongue', 2]], who: 'percy' }
  ];
  C.beatTalk = function (bt, B) { return bt.who === 'percy' ? new Counter(B, { id: 'percy', name: 'Percy', place: 'Percy\'s Particulars', what: 'Percy at the counter', script: function (sc) { return C.shopkeeper(sc, B, 'percy'); } }) : C.nedTalk(B); };
  C.nedStage = function (bt) { // a beat's party, purse, pack and flags -- the second game's start (js/house.js H.start), the beat's own on top
    var R = DS.R, party = ['barley', 'aurdin', 'vivian', 'lymen'].filter(function (id) { return (bt.away || []).indexOf(id) < 0; }).map(function (id) { var h = R.makeHero(id); return D.house && D.house.start ? D.house.start(h) : h; });
    if (bt.knows) party.forEach(function (h) { if (h.id === 'aurdin') h.known.push(C.NED.spell); });
    if (bt.robe) party.forEach(function (h) { if (h.id === 'aurdin') h.equip.armor = bt.robe; }); // (the look by what he wears: js/save.js SV.look)
    return { roam: { flags: Object.assign({}, bt.flags || {}), members: party, silver: bt.silver != null ? bt.silver : 20 }, inv: (bt.inv || []).map(function (s) { return { id: s[0], n: s[1] }; }), townAway: {}, show: bt.id };
  };
  C.nedTalk = function (B) { return new Counter(B, { id: 'ned', name: 'Ned Halloway', place: 'Percy\'s Particulars', what: 'Ned Halloway, behind the counter', script: function (sc) { return C.ned(sc, B); } }); };
  function NedShow(q) {
    this.kind = 'nedshow'; this.opaque = true; this.t = 0; this.hov = 0; this.cur = null; this.B = null; this.bt = null; this.n = 0;
    var b = /[?&]beat=([a-z]+)/.exec(String(q || '')); if (b) { var bt = C.NED_BEATS.filter(function (x) { return x.id === b[1]; })[0]; if (bt) this.pending = bt; } // (played on the first update: the show is on the stack by then)
  }
  NedShow.prototype.play = function (bt) {
    var self = this; this.bt = bt; this.B = C.nedStage(bt); this.n = 0; this.roll0 = C.nedRoll; C.nedRoll = function () { return bt.d20; };
    this.cur = C.beatTalk(bt, this.B); D.push(this.cur);
  };
  NedShow.prototype.buttons = function () { var dy = Math.min(23, Math.floor((D.H - 42) / C.NED_BEATS.length)); return C.NED_BEATS.map(function (bt, k) { return { x: 12, y: 24 + k * dy, w: D.W - 24, h: dy - 2, bt: bt }; }); }; // (as many beats as fit the screen)
  NedShow.prototype.update = function () {
    this.t++; var m = I.mouse, self = this;
    if (this.pending) { var p0 = this.pending; this.pending = null; this.play(p0); return; }
    if (this.cur) {
      if (!this.cur.done) return;
      if (this.bt.again && ++this.n < 2) { this.cur = C.nedTalk(this.B); D.push(this.cur); return; } // (the bluff's beat: Ned again, the same visit)
      this.cur = null; C.nedRoll = this.roll0; return;
    }
    var bs = this.buttons(), hit = m.inside ? bs.filter(function (q) { return m.x >= q.x && m.x < q.x + q.w && m.y >= q.y && m.y < q.y + q.h; })[0] : null;
    if (m.moved || m.click) this.hov = hit ? bs.indexOf(hit) : this.hov;
    if (I.repeat('down')) this.hov = (this.hov + 1) % bs.length; if (I.repeat('up')) this.hov = (this.hov - 1 + bs.length) % bs.length;
    if ((m.click && hit) || I.pressed('a')) { D.sfx('confirm'); this.play((hit || bs[this.hov]).bt); return; }
    if (I.pressed('b') || m.rclick) { D.scenes.length = 0; if (D.house && D.house.Title) D.push(new D.house.Title()); }
  };
  NedShow.prototype.draw = function (ctx) {
    var self = this, W8 = D.WIN8; ctx.fillStyle = '#0a0c22'; ctx.fillRect(0, 0, D.W, D.H);
    D.text(ctx, '{y}NED HALLOWAY AND FIND FAMILIAR{/} -- a beat at a time, the Insight\'s die pinned (a show)', 10, 10, W8.text);
    this.buttons().forEach(function (q, k) {
      var on = k === self.hov; D.win8(ctx, q.x, q.y, q.w, q.h, on ? W8.sel : null);
      var tight = q.h < 21; D.text(ctx, q.bt.label, q.x + 8, q.y + (tight ? 1 : 2), on ? W8.gold : W8.text); D.text(ctx, q.bt.note, q.x + 8, q.y + (tight ? 9 : 11), '#9c9cb4');
    });
    D.hint(ctx, 'click a beat · arrows and E · X back to the title', D.W / 2, D.H - 12, '#9a96a8', 'center');
  };
  C.nedShow = function (q) { return new NedShow(q); };
})();
