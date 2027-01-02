"""One command, green or red (10-01b: the gate question, Griz: "the gate bit is about how we're just constantly changing the live version
of the game and that's a bad way to do things?" -- the seat's call: no deploy gate while he is the only player, but no push on red;
since 2026-10-14 Pages deploys from the `live` branch and main is the workshop -- CLAUDE.md).
The after-every-edit benches in one run; exit 0 green, 1 red. From PowerShell (headless Edge answers nothing from the Bash sandbox).

  python dev/check.py          quick: the every-spell check, the quick fights, the last week's modes by their names' dates, the quick probes
  python dev/check.py seat     the quick gate and the inn's two walkthroughs (walk1113, walkbarn1113): a seat's gate before its report
  python dev/check.py all      every mode in bench16.js, the 8-bit battle benches, the wet and Pyro probes
"""
import datetime, os, re, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import bench16

SPELLS_BY_DESIGN = {'calllightning', 'plantgrowth', 'conjurewoodlandbeings'}  # no sky, no plants, nothing to answer
QUICK_FIGHTS = [
    {'foes': 'trooper,trooper,trooper,trooperpike,trooperpike,trooperxbow,trooperxbow,fileleader', 'vs': 'fighter:3,cleric:3,warlock:3,~wizard.3.gnome.8-14-14-17-12-10.quarterstaff_robes_______.Za.firebolt-rayoffrost-light-magicmissile-shield-mageArmor-sleep-web-holdperson', 'lvl': '3', 'n': '6', 'seed': '1'},   # (the garrison's wall against a Web, 11-26: a restrained shield-bearer set its wall and the turn threw reading its front -- F.canSet, the team-fable seat's find)
    {'foes': 'x', 'fight': 'brood', 'lvl': '5', 'n': '2', 'seed': '1'},
    {'foes': 'cleric:9,wizard:9', 'lvl': '9', 'n': '4', 'seed': '1'},
    {'foes': 'goblin,goblin,goblin', 'vs': 'wizard,wizard,wizard', 'lvl': '5', 'n': '4', 'seed': '1'},
    {'foes': 'harbinger', 'lvl': '7', 'n': '3', 'seed': '1'},   # (the Harbinger alone against the four at 7th, 10-08: his Pounce, Drink Light, Foretell, Kneel run without an error)
    {'foes': 'harbinger', 'vs': 'greyfang:11,fighter:7,cleric:7,wizard:7', 'lvl': '7', 'n': '2', 'seed': '3'},   # (GreyFang and the Grey Road against him, 10-08: Turn It Aside, Give Ground, Sweep the Ring run without an error)
    {'foes': 'gnoll,gnoll,gnoll,gnoll', 'vs': 'greyfang:11,fighter:7', 'lvl': '7', 'n': '2', 'seed': '5'},   # (his Covering Volley round the fighter)
    {'foes': 'x', 'fight': 'greyfang', 'lvl': '7', 'n': '2', 'seed': '2'},   # (GreyFang's pit, 10-08: the hunt, his fall, and the ending -- js/trophy.js -- run without an error)
    {'foes': 'harbinger', 'vs': 'greyfang:11,lymen:7', 'lvl': '7', 'n': '2', 'seed': '1', 'callN': 'read'},   # (the party read, 10-08 evening; his toying cut 12-08, his "lose the toying" -- the two against him with no pack)
    {'foes': 'harbinger', 'vs': 'aurdin:9,vivian:9,barley:9,lymen:9', 'lvl': '9', 'n': '2', 'seed': '1', 'callN': 'read'},   # (his mirror double, the pack's laugh and the fear scale -- js/traits.js mirrorDouble, packLaugh; rules.js RU.FEAR)
    {'foes': 'gnollmatriarcheldest,gnollmatriarchguard,gnollmatriarchguard,gnollmatriarchguard,gnollmatriarch,gnollmatriarch,gnollmatriarch', 'lvl': '8', 'n': '2', 'seed': '1'},   # (the Snoot's death-watch on the grid, 10-16: the Eldest's legendary actions -- js/traits.js `cast`, `call` -- and her Legendary Resistance run without an error)
]
ALL_MODES = ['shelfask0102', 'drystone0101', 'openquestion0101', 'ledgeroath0101', 'roadfix20101', 'roadfix0101', 'pump1227', 'after1227', 'lamp3art1227', 'wideseal1227', 'giantcut1227', 'fortwall1227', 'skfalls1227', 'hold1227', 'window1227', 'northcut1227', 'rulings1227', 'purse1224', 'songs1223', 'aidsheet1223', 'stall1223', 'skyhome1223', 'stairplay1223', 'stairlate1223', 'stairhold1223', 'roadpay1223', 'roadstart1223', 'roadconsult1223', 'roadleave1223', 'skycall1223', 'skyfight1223', 'pocketlabel1223', 'fieldrest1223', 'roadafter1223', 'roadwhole1223', 'roadseen1223', 'roadnights1223', 'roadraid1223', 'roadcleric1223', 'roadblades1223', 'roadcaves1223', 'roadhold1223', 'roadword1223', 'roadfights1223', 'roadnest1223', 'roadskwheel1223', 'roadpetition1223', 'roadpinned1223', 'roaddoor1223', 'roadleg41223', 'roadlamp31223', 'roadnorth1223', 'general1223', 'beholda1223', 'generalcut1222', 'staircards1222', 'voices1222', 'doors1222', 'roadreel1221', 'cistern1221', 'fields1221', 'solskaft1221', 'road1221', 'allysimple1221', 'spared1221', 'ai1221', 'grid1221', 'bestiary1219', 'gorgon1219', 'ailead1219', 'density1219', 'hwroad1219', 'hwwheel1219', 'hwbridge1219', 'solskaftinn1219', 'grid1219', 'medusa1219', 'panther1219', 'deathdog1219', 'skworks1211', 'skmap1211', 'recheight1211', 'recfrom1211', 'hwbreach1211', 'paycards1210', 'hwsecond1210', 'hwdelve1210', 'hwbay1210', 'counterbg1210', 'wallmap1210', 'nightcrew1210', 'keepers1210', 'stack1209', 'skwalk1209', 'cards1209', 'hwexits1209', 'hwbeats1209', 'hwlamp1209', 'hwgrick1209', 'solskaftend1209', 'hwbreach1209', 'hwrandom1209', 'hwmouth1209', 'vampirespawn1209', 'vampire1209', 'wallwalk1209', 'spiderswarm1208', 'spiders1208', 'clingbite1209', 'cling1208', 'bulette1209', 'cards1208a', 'cards1208b', 'cards1208c', 'skwater1208', 'bulette1208', 'mapart1208', 'solskaft1208', 'quicken1208', 'grid1208b', 'grid1208', 'faces1208', 'inn1208', 'soldier1208b', 'soldier1208', 'ravine1205', 'farm1205', 'rock1205', 'fixes1205', 'sides1205', 'field1204', 'modules1204', 'castall1204', 'moment1204', 'asking1204', 'cast1204', 'outdoor1203', 'signature1203', 'stock1203', 'water1203', 'scenery1203', 'plants1203', 'caves1203', 'solskaft1203', 'recaudit1203', 'log1202', 'snootdoor1202', 'records1202', 'wagonleads1202', 'amulet1202', 'autoend1202', 'orcskin1202', 'pdmrework1202', 'ekeyring1202', 'poisonhour1202', 'mexit1202', 'acby1202', 'command1202', 'papadoor1202', 'riders1202', 'soldier1202', 'soldierai1202', 'costume1127', 'sylvia1128', 'notes1201', 'pike1201', 'bow1127', 'shelf1127', 'split1127', 'taunt1127', 'gsretry1126', 'gsfeast1126', 'merrick1116', 'glowseep1115', 'feast1126', 'ai1126', 'wall1126', 'town1126', 'pocket1126', 'constructs1126', 'skel1126', 'drag1126', 'rest1126', 'fare1125', 'shows1125', 'cap1125', 'slots1125', 'ambush1125', 'townclock1125', 'engulf1125', 'ledger1125', 'snoot1125', 'shops1125', 'nets1125', 'grid1125c', 'grid1125b', 'patrons1125', 'pact1125', 'odds1125', 'mailpin1124', 'drum1124', 'world1124', 'seekers1124', 'egghover1124', 'snootrec1124', 'scenes1124', 'soldier1125', 'grid1125', 'rims1124', 'inn1124', 'grid1124', 'eyes1124', 'wagonnotes1121', 'notes1121', 'showrows1121', 'otherhand1121', 'pickup1121', 'pikewall1121', 'watchwall1120', 'gulchmouth1120', 'rows1120', 'forming1120', 'dexcover1120', 'formation1120', 'gulchlair1120', 'gulchrandom1120', 'gulchfog1120', 'pikerank1120', 'wallcover1120', 'shieldwall1120', 'wheel1120', 'gulchlad1120', 'gulchcamp1120', 'invoc1120', 'prey1120', 'greypop1119', 'allies1119', 'rowboat1118', 'arrive1118', 'day1118', 'asdis1118', 'smith1118', 'harm1118', 'ring1118', 'split1118', 'fixes1118', 'popupring1118', 'eyeswalk1116', 'items1116', 'book1116', 'hedge1116', 'campage1116', 'words1116', 'magicitems1115', 'blackegg1115', 'armor1115', 'cockatrice1115', 'replay1115', 'pegasus1115', 'icemephit1115', 'violetfungus1115', 'greenhag1115', 'parade1115', 'rulings1115q', 'hellhound1115', 'winterwolf1115', 'folk1115', 'frostgiant1115', 'wyvern1115', 'surge1115', 'coldridge1115', 'lymen1115', 'records1115', 'notes1115', 'snootroad1114', 'mound1114', 'hunger1114', 'sweep1114', 'shift1114', 'aileads1114', 'races1114', 'gsbugs1114', 'made1114', 'ripples1113', 'ready1113', 'travel1113', 'made1113', 'seep1113', 'walkpoison1113', 'walkbarn1113', 'ailights1113', 'walk1113', 'world1113', 'garrison1112', 'vessel1112', 'pocket1114', 'pocketmade1112', 'twin1112', 'pocketmenu1112', 'solskaft1111', 'ambush1111', 'bugs1111', 'inn1111', 'katfight1111', 'grimmono1111', 'knellres1111', 'general1110', 'trueword1111', 'swann1111', 'generalgrimworld1110', 'generalgrim1110', 'stealth1110', 'swarms1110', 'knellback1110', 'throw1111', 'bugfix1110', 'rosterlooks1110', 'barnwagon1110', 'gridfix1110', 'postures', 'runes', 'pie1108', 'records1108', 'eldermage1107', 'wound1107', 'gridfix1107', 'pocketrec1106', 'waterby1106', 'innfights1106', 'gridfixes1106', 'faces1106', 'hobshift1106', 'pitword1106', 'simplelight1105', 'tuesgrid1105', 'pocketpick1105', 'camprest1105', 'house1105', 'words1105', 'world1105', 'riders1105', 'willem1105', 'waterby1105', 'winters1105', 'fights1105', 'journal1105', 'rest24h1105', 'rests1105', 'innrest1105', 'kat1105', 'heroes1105', 'secondact1104', 'chase1104', 'wagon1104', 'house1104', 'inn1104', 'inn1116', 'inn1118', 'opening1116', 'barley1116', 'web1116', 'party1116', 'finish1103', 'lampwright1103', 'fights1103', 'storyasks1103', 'records1103', 'world1103', 'aloftclicks1103', 'metamagic1031', 'affinity1031', 'ancestor1031', 'lands1031', 'schools1031', 'flail1031', 'seconddraft1031', 'clinger1031', 'familiar1031', 'seewords1031', 'staged1030', 'sit1030', 'smallones1030', 'firstfeats1030', 'greenreturn1030', 'fortune1030', 'longguard1030', 'reach1030', 'accountwords1030', 'followshelf1030', 'rootclick1030', 'pelt1030', 'breath1030', 'account1030', 'rootdrag1030', 'gnaw1030', 'follow1030', 'drill1030', 'threshing1030', 'house1030', 'stabdebut1029', 'house1029o', 'story1029n', 'house1029n', 'levelcls1029', 'victory1029', 'board1029', 'rules1029', 'story1029b', 'galleries1029', 'notes1029d', 'gridclicks1029', 'notes1029c', 'roads1029', 'notes1029', 'isoroams1029', 'cut1029', 'cutscene1029', 'generic1028', 'housefix1028c', 'deepgallery1028', 'gulch1028', 'roost1028', 'gridlight1028', 'hours1028', 'maps1028', 'housefix1028b', 'housefix1028', 'turn1028', 'notes1028', 'opening1028', 'housenotes1028', 'spark1028', 'hexart1028', 'glowseep1028', 'keys1028', 'pocketkeys1027', 'wet1022', 'house1022', 'hex1022', 'near1022', 'world1022', 'services1022', 'toplevels1021', 'mines1022', 'simple1021', 'winters1021', 'ned1021', 'house1021', 'town1020', 'ratswarm1020', 'barleychain1020', 'barleyshow', 'barley1020', 'aurdin1018', 'module1017', 'market1017', 'conc1017', 'mpmon1006', 'mpgallery1007', 'gstutorial1007', 'gswaves1007', 'gssupplies1007', 'doorfloor1006', 'items', 'lantern', 'ledgerlamp', 'druid12', 'rulings0930', 'featurewalk', 'ring0930', 'campcast', 'druidlast', 'charms',
             'walls', 'zones', 'subs', 'auras', 'familiar', 'features', 'matrix', 'globe1001c', 'ring1001c', 'sleep1001c', 'show', 'tendrils1002', 'ready1002', 'ready1002b', 'ready1005', 'skyshow', 'dispel1002', 'joke1002', 'pocket1002', 'pocketdm1009', 'pocket1021', 'sheetpdf1026', 'fixes1003', 'lazy1003', 'rules1003', 'drawfloor1003', 'rungs1004', 'edifice1004', 'fixes1005', 'under1005', 'oil1005', 'torch1005', 'skylights1005', 'spiders1005', 'rules1006', 'looks1007', 'menus1007', 'goblinhide1007', 'rockcatch1008', 'thrown1008', 'rules1008', 'rules1013', 'rules1015', 'rules1021', 'rules1021b', 'rules1021c', 'rules1022', 'spray1022', 'monsters1028', 'touch1027', 'fly1028', 'leave1013', 'leave1015', 'shaken1015', 'release1015', 'fix1013', 'fix1014', 'flight1008', 'gallery1008', 'flyrings1008', 'scourge1014', 'roam1013', 'roam1014', 'campfire1014', 'levelpick1014', 'options1015', 'qcam1015', 'putaway1015', 'ring2spells1015', 'twf1015', 'feats1015', 'grapple1015', 'grappler1015']
QUICK_DAYS = 7
QUICK_CORE = ['show']  # (show: 11-21, Griz: "Yes, build it" -- the test ground's rows, two seconds; it ran only in the full gate and refused a seat's GREEN work on 11-20)


def quick_modes(today=None):
    """THE QUICK GATE'S MODES PICK THEMSELVES (2026-11-27, Griz: "yeah, let's see if we can do that and we'll watch if issues arrive during next
    week's usage", on the review's lean): the modes of ALL_MODES whose name carries a date in the last QUICK_DAYS days, and QUICK_CORE. Till then
    the quick list was kept by hand, every seat added its bench "in both gates" and nothing left it: 39 modes on 10-07, 339 of the full gate's
    375 on 11-27, 495 s where this file's head said 20. An older mode runs in the full gate alone -- the desk's batch gate before a landing, and
    GitHub's after every push. A new bench goes in ALL_MODES, its date in its name, and is in the quick gate for its first week by that alone."""
    today = today or datetime.datetime.now(datetime.timezone.utc).date()
    out = []
    for m in ALL_MODES:
        d = re.search(r'(\d\d)(\d\d)[a-z]?$', m)
        if m in QUICK_CORE:
            out.append(m)
            continue
        if not d:
            continue
        try:
            when = datetime.date(today.year, int(d.group(1)), int(d.group(2)))
        except ValueError:
            continue
        if when > today + datetime.timedelta(days=1):  # (a name of last year's, read in January)
            when = when.replace(year=today.year - 1)
        if (today - when).days <= QUICK_DAYS:
            out.append(m)
    return out


QUICK_MODES = quick_modes()
SEAT_MODES = ['walk1113', 'walkbarn1113', 'solskaft1111']  # (THE SEAT TIER, 11-21, Griz: "Yes, build it": the inn's two walkthroughs, two to three minutes each, ran only in the full gate, so a seat's quick gate was GREEN three times on 11-20 on work the desk's full gate then refused. `check.py seat` = the quick gate and these; a seat a desk started runs it on the gate lock (`land.py gate --seat`) before its one report, and the desk's batch gate stays the one full gate. A check that refuses a seat's GREEN work from the full gate is added here.)
QUICK_SCRIPTS = [['dev/eyes-probe.py'], ['dev/notesline-probe.py'], ['dev/waterby-probe.py'], ['dev/barnwagon-probe.py'], ['dev/innsee-probe.py'], ['dev/pages-probe.py'], ['dev/loadcheck-probe.py'], ['dev/snoot-probe.py'], ['dev/world-probe.py'], ['tools/flags.py'], ['tools/spell-schools.py', 'check'], ['tools/spell-lists.py', 'check'], ['tools/first-lock.py', 'check']] # (world-probe, 11-03 night: the baked land itself -- the mountain pulled back off the road to the Warrens) (loadcheck-probe, 11-18: deep16/index.html's loading check -- the doors GREEN, a script withheld, broken or older than the page RED; his "D.hours.canWait is not a function") (pages-probe, 10-08: a merge's leftover marker line or a script loaded twice in a page -- 898b215's rode eight GREEN pushes) (snoot-probe, 10-14: the Snoot mode -- the books' numbers, his rules, eight whole battles, the notes box at the end, the stamps)
# (dev/innsee-probe.py, 11-11, the inn seat: the Halfway Inn's see-through by the party's presence by its pixels -- the figure seen behind the big fire's chimney, the stack upstairs and the house's north wall, and at the front step under the cutaway; whole where nothing hides it)
# (dev/barnwagon-probe.py, 11-10, the cutter of the barn and wagon's angle pass: the stalls' feet on their diamonds and their open edges, the wagon in its span and its rim its own pixels)
# (dev/waterby-probe.py, 11-06, the cutter of the Waterbys' 11-06 pages: the pixels the benches cannot read -- Doran's armed idle a loop that meets his chop, Gennet's fight walk with her head level and no lantern, her town walk keeping it; since 11-10, Doran's axe walk: the axe in his hands every frame, his town walk keeping the bucket)
# (10-06: the eyes list draws on situations.html -- his ear; 3d4f63f shipped js/eyes.js unparseable for a commit and the page drew no eyes rows; ~5 s, so before every push)
# (tools/flags.py, the flags registry: every flag read or set named in content/flags.json -- compile.py refuses the same; in the quick gate since 10-21, Griz: "yes to all 3" -- 6993e1c's `cond: 'mageArmor'` in deep16/js passed the quick gate and stopped the 8-bit's compile for two hours; about a second)
# (tools/first-lock.py, 10-31, the freeze: the first game runs from first/ and each of its files is locked by hash in first/MANIFEST.json -- a change without `fix "<why>"` is RED; first/README.md)
ALL_SCRIPTS = [['dev/snoot-headless-probe.py', 'days=5'], ['dev/bench8.py', 'lymen'], ['dev/bench8.py', 'ingrith'], ['dev/bench8.py', 'sheets1001c'], ['dev/bench8.py', 'srd1002'], ['dev/bench8.py', 'familiar'], ['dev/bench8.py', 'ledgerlamp8'], ['dev/bench8.py', 'ledgerlamp8seam'], ['dev/bench8.py', 'fixes1003'], ['dev/bench8.py', 'reactions1003'], ['dev/bench8.py', 'wet3'],
               ['dev/wet-probe.py'], ['dev/wet8-probe.py'], ['dev/pyro-probe.py'], ['dev/pyro8-probe.py'], ['dev/srdleft-probe.py'],
               ['dev/bench8.py', 'floor1003'], # (the floor under the player: a story fight is the 8-bit battle at once -- till 10-20 a grid crash or no ready fell back to it -- a bad save loads, a warp's throw fades back -- the review, 10-03)
               ['dev/bench8.py', 'xp1005'], ['dev/bench8.py', 'ending1020'], ['dev/bench8.py', 'door1020'], # (THE FIRST GAME's ending, 10-20 -- in place of skylights8, the call from the surface: the raid to the credits THE ROAD IS HELD by the 8-bit battle, no frame, a save from the Skylights' weeks onto that road; and the ship's door, ?at=ending)
               # (the guests stand in the XP split and bank nothing, RULED 10-05: a fight's pool and the landlord's fed XP, a guest down or never fielded not counted, a solo fight one hero's)
               ['dev/bench8.py', 'migrate'], # (the only old-save test: an older save walked on through DS.startFrom -- the review, 10-03)
               ['dev/bench8.py', 'menus1003'], # (a menu's title wraps inside its box: the reaction ask for every spell the 8-bit knows, 10-03)
               ['dev/loaderr-probe.py'], # (bench8.py hands back a script that failed to load though the page wrote its result -- the todo §6, 10-07)
               ['dev/bench8.py', 'menu1006'], # (the one menu, js/menu.js: every entry opens and draws, the panel's pick asked once, STATUS's two old bugs, ITEMS and GEAR hold the pack, the bonds -- 10-06)
               ['dev/bench8.py', 'menu8fight1007'], ['dev/bench8.py', 'fixes1008'], # (the 8-bit's in-fight menu acts as the grid's: ITEMS, MAGIC and SKILLS the fight's own lists, lit by cost, a pick the turn's command -- 10-07)
               ['dev/bench8.py', 'wear1007'], # (the wearables' finds, 10-07: the Poison Periapt ends a poison carried to it -- R.ward, a rest reads it; the 8-bit's line for a blow of a type a worn thing bars says "immune", not "for 0")
               ['dev/bench8.py', 'battle1006'], # (the 8-bit battle lane, 10-06: the dice off the particles, the small SRD misses, the guest turn, the prone cue, the floor's last holes)
               ['dev/bench8.py', 'levelpick1014'], # (the level-up pick, 10-14: the asks the level-up leaves, the page over the field, the pool, a swap that a load keeps, the archetype and Expertise on it)
               ['dev/bench8.py', 'scourge1014'], # (Searing Scourge in the 8-bit, 10-14: the sheets copied, the three it takes, Deathhand's two dice by slot)
               ['dev/bench8.py', 'fixes1014'], # (the bug-fix seat's 8-bit checks, 10-14: the halls hand off to the Keeper's Water while Halldor mends; the arrow's way walked, Skarn's gate shut or open; the arrow down the spine)
               ['dev/bench8.py', 'fixes1020'], # (the first game's 8-bit fixes, 10-20 -- in place of snootcall1015, THE SNOOT from the road, out with the Skylights: Dace at the pit, under the cloaker and at the mine's mouth, the drummer at his drum, the shops and the starter gear, END HOLD on a dead mark, the dock and the chuul's corpse)
               ['dev/bench8.py', 'conc1017'], # (END <the spell held>, free, in the 8-bit: SKILL's row, the turn goes on -- 10-17)
               ['dev/bench8.py', 'stalescript1103'], # (a script left waiting on a scene the title or a load cleared ends with it, so the next game takes keys -- 11-03, his "my keyboard doesn't seem to be working after starting a game")
               ['dev/bench8.py', 'stabdebut1029'], # (Stab Debut in the 8-bit, 10-29: Vivian's Cutthroat stabs once more, the dice alone, at a foe that hasn't had a turn -- in place of Opening Cut)
               ['dev/bench8.py', 'twf1015'], # (two-weapon fighting in the 8-bit, 10-15: FIGHT's off-hand swing without the modifier, and Pyro's own swings as they were)
               ['dev/bench8.py', 'offhand1015'], # (the OFFHAND, 10-15, the menus lane §2.5: EQUIP's place, its list, the light there in the field and the fight, a shield the action)
               ['dev/bench8.py', 'noeggs1021'], # (the eggs off the first game's load screen, 10-21, his "pull the eggs off the 8 bit loads": no row carries them, CONTINUE FROM and SAVE WHERE? draw one line a save; eggs1015 before it)
               ['dev/bench8.py', 'wetfloor1020'], # (the Wet on its own 8-bit floor again, 10-20 -- in place of roam8, the Wet on the grid: no frame in warrens_d, a save there loads on the floor, the Settling's triggers play the 8-bit battle)
               ['dev/bench8.py', 'payout1014'], # (a won fight's payout lifted into js/rules.js, 10-14, the party-token map lane: the same XP, coin, drops, parts, tally and lines -- one copy the grid's roam pays by too)
               ['dev/bench8.py', 'fixes1013'], # (the bug-fix seat's 8-bit checks, 10-13: a paladin's level-up names what opens; the Elixir of Health in the field; walking into a person talks)
               ['dev/bench8.py', 'lamp1013'], # (the one Ledger-Lamp, 10-13: a save holding two -- the Skylights' doubled pack -- loads with one, the lit one kept)
               ['dev/bench8.py', 'escorts1013'], # (the escorts and the save, 10-13: Brann and Hedda through a save and a load, the Raid lets them go, a save past it mended, a fallen guest's sit-out said once)
               ['dev/bench8.py', 'story1006'], # (the story walk, 10-06: the spine beat by beat, the journal's door there, in reach from Silverton and played to move the story; every flag read named in content/flags.json)
               ['dev/bench8.py', 'countdown1003'], # (the encounter countdown carried across map loads, RULED 10-03: a load, a warp and the chalk keep it; a new field rolls; a carried count fires)
               ['dev/keeper-probe.py'], # (10-03, the stream's fixes: the Keeper's own probe, its fixes' checks in it -- the retreat, the break-free, the swirl's end, the prone rules, the opener, the log, the card)
               ['dev/glide-probe-1204.py'], # (12-04, THE ASKING's runner: on a places card the camera glides along the row's steps, holds on each, ticks it, and her question comes up -- deep16/js/eyeswalk.js THE GLIDE)
               ['dev/faces-probe-1204.py'], # (12-04, THE ASKING's runner: on an eyes card the portraits step by themselves and her question comes up after the last face -- deep16/js/counter.js C.autoFaces)
               ['dev/records.py', 'selftest'], # (12-11, the records-tidy seat, his "make sure the fights coming in as fight records from cards are labeled as such": each fight's FROM line -- a card, staged, watched, the dice pinned, a card's NOTES stamp, a card paired by time and said so; no browser)
               ['dev/records-tidy.py', 'selftest'], # (12-11, the records-tidy seat, his "folder the processed": a made-up play-records/ tidied -- records.py's fights and a SINCE by a moved file the same after, nothing lost, a clear and a changed verdict kept out of redundant/; no browser, a second)
               ['dev/scenes-probe.py'], # (11-25, the scenes seat, his "15-17, sure": the scene simulator, deep16/scenes.html, headless -- every REVIEW row and a scene of each kind played by the game's own code, their words and marks, nothing broke, nothing saved; `all` stays by hand)
               ['dev/relay.py', 'check'], # (2027-01-02, the streamed table's relay, relay/: whole games by several windows, none sent another's cards, a room put to sleep and woken; six seconds)
               ['dev/stream-probe.py'], # (2027-01-02, the streamed table's two pages: a table opened, a host and two viewers sat, a whole game by their own buttons, a drop and a refresh, no hand on the stream)
               ['dev/cards-probe.py'], # (12-24, the card game by itself, deep16/cards.html: its rules one by one, sixty whole games a table, and the page played to an end by its own buttons)
               ['dev/walk8.py', 'leg=gulch', 'n=1', 'check']] # (here-to-there, 10-03: one walk of the shortest leg sure to meet a fight -- 35 steps in the gulch's zone against a countdown of at most 26 -- so the walker can't rot)


def spells():
    r = bench16.run({'mode': 'spells'})
    if 'error' in r:
        return ['spells: LOAD FAILED ' + str(r)[:300]]
    bad = [e for e in r.get('errors', []) if e.split(':')[0].strip() not in SPELLS_BY_DESIGN]
    return ['spells: ' + e[:300] for e in bad]


def fight(p):
    r = bench16.run(p)
    name = p['foes'] + (' fight=' + p['fight'] if p.get('fight') else '') + (' vs=' + p['vs'] if p.get('vs') else '')
    if 'error' in r:
        return [name + ': LOAD FAILED ' + str(r)[:300]]
    return [name + ': ' + e.replace('\n', ' ')[:300] for e in r.get('errors') or []]


MODE_FOES = {'items': 'fighter:5', 'show': 'medusa,panther,deathdog,vampire,grick,xorn,roper,troll,stonegiant,stonegiantm,gnollmatriarchlama,knellback,owlbear,werewolf,werewolfpriest,shamblingmound,griffon,wyvern,frostgiant,worg,mirrorworg,mirrorwolf,winterwolf,hellhound,crewboss,greenhag,pegasus'}  # (a mode that fights its foes wants real ones; the rest set up their own. show: the Blender monsters on the test ground, every row twice -- 10-02; the Gray Keeping's matriarch on her ART-68 sheet, the band's Lama for her prayers, 10-16; the knellback, its Ring staged by the show, 11-10)

NO_CHECKS = {'matrix', 'featurewalk', 'soldier1202'}  # (the two the full gate of 11-27 named: the duels' table and the features' walk by class, each with errors its only RED)  # (11-27, the gate-holes review, Griz: "fix what you found": a mode name bench16.js does not know fell through to an empty fight, "won" it, and read ok --
# `mode=nosuchmode1127` was GREEN. A mode that answers with no checks is RED now; a mode that is a table by design, with errors its only RED, is named here.)


def mode(m):
    r = bench16.run({'foes': MODE_FOES.get(m, 'x'), 'mode': m, 'lvl': '5', 'n': '1', 'seed': '1'}, timeout=900)
    if 'error' in r:
        return [m + ': LOAD FAILED ' + str(r)[:300]]
    if not r.get('checks') and m not in NO_CHECKS:
        return [m + ': NO CHECKS -- the bench page answered with none: is the name spelled as dev/bench16.js has it, and is the mode still there?']
    out = [m + ': ' + c[:300] for c in r.get('checks', []) if c.startswith('FAIL')]
    out += [m + ': ' + str(e).replace('\n', ' ')[:300] for e in r.get('errors') or []]
    return out


def script(cmd):
    p = subprocess.run([sys.executable] + cmd, cwd=ROOT, capture_output=True, timeout=900)
    txt = p.stdout.decode('utf-8', 'replace') + p.stderr.decode('utf-8', 'replace')
    bad = [l for l in txt.splitlines() if re.search(r'\bFAIL|Traceback|LOADERR|Error:|no result', l)] # (no result: a probe whose browser never answered printed it and exited 0, and read ok -- five probes in every cloud seat's gate till 10-03, the review seat's find)
    if p.returncode and not bad:
        bad = ['exit ' + str(p.returncode) + ': ' + txt.strip().splitlines()[-1][:200] if txt.strip() else 'exit ' + str(p.returncode)]
    return [' '.join(cmd) + ': ' + l[:300] for l in bad]


SLOW_FIRST = ['inn1104', 'walkpoison1113', 'walkbarn1113', 'winters1105', 'walk1113', 'rowboat1118', 'inn1118', 'inn1116', 'secondact1104', 'hunger1114']
# (2026-11-27, Griz: "can you 3 today?" -- the desk's lean 3, "inn1104 gets split or trimmed so the gate can finish faster": the gate's ten slowest
# modes on 11-27, slowest first, start first, so none starts late and runs on alone after the rest are done; inn1104 sat 184th of 375 and took 346 s.
# A mode that grows slow joins this list; a name here that no gate runs is skipped.)

PATCHLOG_LINE_MAX = 400  # (a line is a line, RULED 10-06 -- 20 of the first 55 ran past 400 characters)


def patchlog_long():
    """The new PATCHLOG lines past 400 characters -- a WARNING, never RED (RULED 2026-11-17, Griz: "warning", on a review of the
    patchlog that counted 717 lines past 400 since the 10-06 rule). New = in this tree and not on origin/main, so a seat sees its
    own lines at `land.py push`; on GitHub's clean checkout there are none. No origin/main, no git: no warning."""
    try:
        p = subprocess.run(['git', 'diff', '--no-color', '-U0', 'origin/main', '--', 'PATCHLOG.md'], cwd=ROOT, capture_output=True, timeout=60)
    except Exception:
        return []
    if p.returncode:
        return []
    out = []
    for l in p.stdout.decode('utf-8', 'replace').splitlines():
        if l.startswith('+- ') and len(l) - 1 > PATCHLOG_LINE_MAX:
            out.append('%d characters: %s...' % (len(l) - 1, l[1:110]))
    return out


def swallowed():
    """The `//` that may swallow code (dev/swallow-probe.py) -- a WARNING, never RED yet (2026-12-02, the gate-health seat; laned 11-27,
    Griz: "Yes, lane them" -- the lane's plan: a WARN until its false alarms are zero, then RED). About three seconds."""
    try:
        p = subprocess.run([sys.executable, 'dev/swallow-probe.py'], cwd=ROOT, capture_output=True, timeout=120)
    except Exception as e:
        return ['the probe did not run: %s' % e]
    txt = p.stdout.decode('utf-8', 'replace') + p.stderr.decode('utf-8', 'replace')
    return [l[5:] for l in txt.splitlines() if l.startswith('warn ')] or ([] if p.returncode == 0 else ['exit %d: %s' % (p.returncode, txt.strip()[-200:])])


def say(s):
    print(s.encode(sys.stdout.encoding or 'utf-8', 'replace').decode(sys.stdout.encoding or 'utf-8'))  # (a PATCHLOG line's · or Ó never stops the gate on a cp1252 pipe)


def main(argv):
    # (a failing line holds whatever the game prints -- a star, a dash: 11-25 the summary died on '\u2605' in a Windows console and the lines were lost; the lanes desk)
    for st in (sys.stdout, sys.stderr):
        if hasattr(st, 'reconfigure'): st.reconfigure(encoding='utf-8', errors='replace')
    full = 'all' in argv
    seat = 'seat' in argv and not full
    jobs = [('spells', spells, None)] + [('fight', fight, p) for p in QUICK_FIGHTS] + [('mode ' + m, mode, m) for m in (ALL_MODES if full else QUICK_MODES + (SEAT_MODES if seat else []))]
    jobs.sort(key=lambda j: SLOW_FIRST.index(j[2]) if j[1] is mode and j[2] in SLOW_FIRST else len(SLOW_FIRST))  # (the slow walks first; the sort is stable, so the rest keep their order)
    t0 = time.time()
    took = []  # (2026-11-27, Griz: "full gates take 30 minute all the time. what's the longest process we're asking from it" -- each check's own seconds, four at a time, so a slow one is slower beside three others; and when it started)
    def timed(name, f):
        t1 = time.time()
        r = f()
        took.append((time.time() - t1, name, t1 - t0))
        return (name, r)
    # (how many checks run at once: four at the desk; DEEP16_GATE_JOBS sets it elsewhere -- GitHub's runner runs two (.github/workflows/gate.yml) since 2026-11-27,
    # Griz: "assume you're right and cap how many checks run at once on github" -- two runs there were killed (exit 143) three to five minutes in, before a check
    # had answered, the night the gate began starting its four slowest together; the desk's guess is the runner's memory, not proved)
    at_once = max(1, int(os.environ.get('DEEP16_GATE_JOBS', '4') or 4))
    with ThreadPoolExecutor(at_once) as ex:
        res = list(ex.map(lambda j: timed(j[0], (lambda: j[1](j[2])) if j[2] is not None else j[1]), jobs))
    t_mid = time.time()
    scripts = QUICK_SCRIPTS + (ALL_SCRIPTS if full else []) # (the quick gate runs the eyes probe too, 10-06)
    with ThreadPoolExecutor(at_once) as ex: # (four at a time since 10-06: the 8-bit bench and the probes each write a page of their own now, not one by a fixed name)
        res += list(ex.map(lambda c: timed(' '.join(c), lambda: script(c)), scripts))
    jobs += scripts
    red = [line for _, lines in res for line in lines]
    for name, lines in res:
        print(('RED   ' if lines else 'ok    ') + name)
    for line in red:
        print('  ' + line)
    long_lines = patchlog_long()
    if long_lines:
        say('WARN  PATCHLOG.md: %d new line%s past %d characters -- a line is a line (the hash, one sentence of what, his words); trim the what, never his words' % (len(long_lines), '' if len(long_lines) == 1 else 's', PATCHLOG_LINE_MAX))
        for line in long_lines:
            say('  ' + line)
    sw = swallowed()
    if sw:
        say('WARN  dev/swallow-probe.py: %d `//` after code on a line whose comment reads as code -- move the code before the `//`' % len(sw))
        for line in sw:
            say('  ' + line)
    took.sort(reverse=True)
    print('slowest: ' + ', '.join('%s %.0f s (from %.0f)' % (n, s, a) for s, n, a in took[:10]))
    print('the fights and modes %.0f s, then the scripts %.0f s' % (t_mid - t0, time.time() - t_mid))
    print('%s  (%d checks, %.0f s)' % ('RED' if red else 'GREEN', len(jobs), time.time() - t0))
    sys.exit(1 if red else 0)


if __name__ == '__main__':
    main(sys.argv[1:])
