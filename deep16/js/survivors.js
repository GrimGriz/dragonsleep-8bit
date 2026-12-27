/* THE SURVIVORS' TALK -- a band of survivors met on THE WORLD, in portraits (the survivors-talk seat, 2026-11-14, Opus; the clock lane's 2026-11-14 survivors-talk
   section). His words, typed to the clock seat, on the card the meeting showed: "portrait back and forth with generic npc portrait and party?"; then "Portrait talk -
   should be easy enough for an opus to do, write a primer and include to use the format from the inn supper where each party member might roll an insight, perception
   type check (compare proficiencies for best fit) - let the survivors have expository pieces a player can get to."

   THE SHAPE is the Halfway Inn's supper (js/inn.js In.meal) on the open counter screen (js/counter.js THE FLIP): the band's one speaking stands top right on the generic
   man's or woman's portrait (pt_genman, pt_genwoman: the unnamed's faces, C.GENERIC), the party bottom left, a hero at a time. At each opening the player flips through the
   four and picks ONE line of one hero's. A piece behind a skill is offered only to the hero best at that skill (In.best's comparison: the highest skill total of the
   party standing) and is SHADED with the skill's name -- one shaded a hero an opening, the rest held for the next; its check is rolled silently into the play record, as
   the supper's are (ruling 4 of the supper, his "quit showing die rolls and have the skill-influenced chat options shaded as such"). A made check opens the piece; a missed
   one gets a thinner answer, never a false one. One silent read (Perception, passive) as the supper has them, shown above its hero's lines. WALK ON is on every list.

   WHAT A SURVIVOR CAN TELL is only what the engine knows of the band (js/hunger.js HG.refugees): the making's ground (W.makingZone: the marsh's wisp and stirge, the
   mountains' wolf and worg -- which of the two stood over this band is the band's own, by its id), where it fed (the band's kind: a farm, a hamlet, a road, open
   country), the dawn it fed, which way the marker went on at that dawn (HG.sim's trail), and where the band is bound. What the made things do is sourced: they stand over
   a sleeper at first light and do not bite; the one stood over cannot lift a bucket after (the supper's heardMade, js/inn.js In.MEAL.bands); they feed on magic -- the one
   they stand over is the one with a little of it, who did not know (his 11-14, the clock lane section 11: "early morning attacks (during spell prep) on those that didn't
   know they had magic (survivor stories)"). A band whose ground is not a making's (the Snoot's burnt-out, the clock seat's next) gets the talk's frame and its road alone.
   Every line here is the seat's draft (RULED 09-24: the drafts stand; invented.json survivors-*). The show: deep16/?survivorsshow. The bench: mode=hunger1114, check 7. */
'use strict';
(function () {
  var D = window.D16, W = D.world, HG = D.hunger, SV = D.survivors = {};
  SV.DC = { Insight: 12, Medicine: 12, Survival: 12, Arcana: 13, Perception: 12, History: 13, read: 13 }; // (the seat's numbers, the supper's band of them: a level-3 party's best makes them more often than not; Perception and History the Snoot's, 11-15)
  SV.AB = { Insight: 'wis', Medicine: 'wis', Survival: 'wis', Arcana: 'int', Perception: 'wis', History: 'int' };
  SV.TURNS = 5; SV.CAP = 5; SV.WALK = 'WALK ON'; // (TURNS 5 since 12-01, 4 till then: a made thing's four pieces now wait for "What drove you out?", so the first opening is that one and four are left for them)
  SV.MADE = { glowseep: ['wisp', 'stirge'], doors: ['wolf', 'worg'] }; // (js/world.js W.MADE: the two of each ground's table he makes over; the gnoll hills' hyenas send nobody)

  // ---------------------------------------------------------------- the band, by its kind: who speaks, who was stood over, how they are seen on the road
  // (sight: what the party sees as it comes up -- js/hunger.js HG.LINES[kind], the same words as the card that stands in where no game is up)
  SV.KINDS = {
    farm: { name: 'The farmer', sheet: 'pt_genman', who: 'his wife', obj: 'her', pos: 'her', Subj: 'She', over: 'over her bed', inside: true,
      opener: '"It came {when}. Our farm\'s {back} back. We\'re for {to}, all we own on the cart, and we don\'t stop."', back: '"Our farm\'s {back} back."',
      chose: '"It came in past the boy\'s cot. Past me. It went to her like it knew the way."',
      hands: '"She can\'t lift the boy. Since that morning she can\'t lift her own boy."',
      magic: '"Magic? She\'s a farmer\'s wife."' },
    hamlet: { name: 'A woman of the hamlet', sheet: 'pt_genwoman', who: 'the smith', obj: 'him', pos: 'his', Subj: 'He', over: 'over the smith\'s bed', inside: true,
      opener: '"It came {when}. The hamlet\'s {back} back, and nobody left in it. Every soul of us is on these carts, for {to}."', back: '"The hamlet\'s {back} back, and nobody left in it."',
      chose: '"It went down the row past every door to his. Not the first house, not the nearest. His."',
      hands: '"Our smith. He can\'t lift his own hammer. He walks at the back so nobody sees."',
      magic: '"Him? He shoes horses."' },
    road: { name: 'The drover', sheet: 'pt_genman', who: 'my brother', obj: 'him', pos: 'his', Subj: 'He', over: 'over my brother where he lay by the fire', inside: false,
      opener: '"It came {when}, at our fire, {back} back up the road. The beasts ran. We\'re for {to} on foot."', back: '"Our fire was {back} back up the road."',
      chose: '"Two of us at that fire, and it stepped over me to get to him."',
      hands: '"He can\'t carry his own pack. I carry both."',
      magic: '"Him? He can\'t read his own name."' },
    wild: { name: 'The trapper', sheet: 'pt_genman', who: 'me', obj: 'me', pos: 'my', Subj: 'I', self: true, over: 'over me where I lay', inside: false,
      opener: '"It came {when}, out where I set my lines, {back} back. I\'m for {to}. I don\'t know what else to do."', back: '"My lines are {back} back."',
      chose: '"I\'ve slept out thirty years. Nothing comes to a fire. This came to mine, and to me, like I was what it came for."',
      hands: '"I can\'t lift my own line. I\'ve wound it round my neck to carry it."',
      magic: '"Me? I trap rabbits."' }
  };
  // what stood over them, by the creature (the house look: the mirror eye, the ripple over its body; the wolves' coats with Mr. Ripples' starfield fixed in them --
  // data/foes.js THE MIRROR WISP, THE MIRROR STIRGE, THE MIRROR WOLF and THE MIRROR WORG); the eyes that give your own face are the supper's word (heardMade)
  SV.CREATURES = {
    wisp: '"A light. It came in like the lights on the bog, only the wrong colour, violet, and it grew. It stood {over} till first light. It never touched {obj}."',
    stirge: '"A stirge, we took it for. Off the bog. Only it never drank. It hung {over} with its beak down and never touched {obj}, till the sun was up."',
    wolf: '"A wolf{in}, and its coat full of stars like a clear night. It didn\'t bite. It stood {over} and waited for the light."',
    worg: '"Bigger than any wolf has a right to be. It stood {over} till first light, and it never bit."'
  };
  SV.EYES = '"And its eyes. You looked in them and it was your own face looking back."';
  // the pieces behind a skill: `ask` the hero's line (shaded with the skill), `made` and `missed` what comes back -- each list of { by: 'them' | narr } in order
  SV.PIECES = [
    { id: 'chose', skill: 'Insight', ask: function (b) { return b.K.self ? 'There\'s more to it than that. Why you?' : 'There\'s more to it than that. Why ' + b.K.obj + '?'; },
      made: function (b) { return [{ by: b.K.chose }]; }, missed: function (b) { return [{ by: b.K.nothing || '"There\'s nothing more to it. It came, and we went."' }]; } },
    { id: 'look', skill: 'Medicine', ask: function (b) { return b.K.self ? 'Hold still. Let me look at you.' : 'Let me look at ' + b.K.obj + '.'; },
      made: function (b) { return [{ narr: '(medicine) No wound on ' + SV.him(b) + ', no fever, nothing broken. Only the strength gone out of ' + SV.his(b) + ' arms' + (b.K.gone || ', the way it goes out of the very old.') }]; }, // (12-22: one alone is "him" here, not the "me" of his own lines -- the trapper's read "No wound on me")
      missed: function (b) { return [{ narr: '(medicine) ' + (b.K.self ? 'He' : b.K.Subj) + ' is weak. More than that you cannot tell on the road.' }]; } },
    { id: 'went', skill: 'Survival', ask: 'When it left you, which way did it go, and how?',
      made: function (b) { return [{ by: (b.K.went || '"{Dir}, at first light. Not running. Walking, like it knew where it was going."').split('{Dir}').join(b.dir.charAt(0).toUpperCase() + b.dir.slice(1)) }]; },
      missed: function (b) { return [{ by: b.K.wentNot || '"Off with the light. Nobody watched which way."' }]; } },
    { id: 'why', skill: 'Arcana', ask: function (b) { return b.K.self ? 'Have you ever had a knack you couldn\'t explain?' : 'Has ' + b.K.Subj.toLowerCase() + ' ever had a knack nobody could explain?'; },
      made: function (b) { return [{ by: b.K.magic }, { narr: '(arcana) A thing that feeds on magic would pass every sleeper with none in them. The one it stood over had a little, and never knew it.' }]; },
      missed: function (b) { return [{ by: b.K.magic }, { narr: '(arcana) Why that one and not another, you cannot say.' }]; } }
  ];
  SV.him = function (b) { return b.K.self ? 'him' : b.K.obj; }; SV.his = function (b) { return b.K.self ? 'his' : b.K.pos; };
  // the plain asks (no check): what drove them out; where they will go; and what the read opens
  SV.ASKS = {
    what: { say: 'What drove you out?' },
    bound: { say: 'Where will you go?', back: '"{to}. There\'s people there. After that, I don\'t know."' },
    hands: { say: function (b) { return b.K.self ? 'What\'s wrong with your hands?' : 'What\'s wrong with ' + b.K.pos + ' hands?'; } }
  };
  SV.READ = { skill: 'Perception', text: function (b) { return b.K.read ? '(perception) ' + b.K.read : b.K.self ? '(perception) The trapper has not once used his hands since you came up. The snare-line is wound round his neck.' : '(perception) ' + (b.kind === 'farm' ? 'The woman on the cart' : b.kind === 'hamlet' ? 'The big man at the back' : 'The other drover') + ' has not once used ' + b.K.pos + ' hands since you came up. They hang.'; } };
  SV.MORE = ['"Ask, if you\'re asking. We\'re not stopping."', '"Walk with us, then, if you want more."', '"Is that all?"'];
  SV.GOING = 'They are making for {to}. They do not stop.';
  SV.NOTMADE = '"We\'re for {to}. Let us by."'; // (a band whose ground is no making's and is not the Snoot's: its road alone)

  // ---------------------------------------------------------------- THE SNOOT'S BURNT-OUT (11-15, Griz: "The 'snoot survivors' only get a 'talks frame'?", then "yes, it has landed" to
  // the lean to give them pieces of their own once js/snootroad.js was on main): a band of survivors off a farm or a hamlet a snooting band burned (SR.sim's ref, zone 'snoot').
  // What they can tell is the engine's: which band it was (its tribe), how many gnolls and hyenas were in it at that hour (SR.left), which way it came (its trail's step
  // before), how many farms it burned there, the hour; the tribes as the realm names them (TarlynsPit/wiki/gnoll-hills.md: the Wall-Laugh, "the tribe that laughs", the seat
  // facing the Castegut road; the Gray Keeping, "the king's tribe"; the Skull-Gate, "the border tribe", the young blood's tribe, the eastern seat); "young ones, laughing,
  // and no chief over them" the supper's heardFarmers and the clock seat's card (HG.LINES.said.snoot).
  // WHAT A FARMER SAW OF THEM (11-15, Griz on the seat's call 2: "it said the wiki didn't describe the tribe, but at least the death watch is visually distinct in game? some
  // other kind of sign?"; on its "above": "that line also says 'above' which implies north, but it does say moot ground"): the game's own looks, the farmer's to tell and
  // History's to read the tribe from -- the Hills' blue cloth (gnoll_p2, RULED 09-28), the Snoot's young blood in the Desert tribe's red (gloryseeker_p2, the same ruling),
  // the Gray Keeping's dark gray cloth and grayer fur (graykeeping_p2, his "D - the darker cloth and grayer fur", 10-15). The death-watch never leaves the Mane and raids no
  // farm, so no farmer saw it. The Wall-Laugh's (11-15, Griz: "The Wall-Laugh is the group Katarina visits in her book, read that section of it and decide what a good distinguisher might be"): serial-castegut installment 04 -- they meet you as a WALL, males shoulder to shoulder in a still line, and their laugh is "a rolling, passed-along laugh, one ring to the next"; the Hills' blue on them, none of the young blood's red. (The skull cairn at their seat is left out: skulls are the Skull-Gate's border sign too.)
  // The places by THE WORLD (deep16/data/world.js): the moot ground some 45 miles west of the Halfway Inn -- where the Gray Keeping's young blood set out from
  // (js/snootroad.js SR.start), not their home (his 11-14: "the Gray Keeping would withdraw to their home-place, which is south and closer in the hills near rhollor's ruins, the
  // moot was at special moot location"); the Skull-Gate's seat some ten miles west of Web Gulch (SR.SEATS.skull)
  SV.SNOOT = {
    KINDS: {
      farm: { name: 'The farmer', sheet: 'pt_genman', sight: 'A cart on the {where}, everything a farm owns roped onto it, and soot on all of it. A man leads the ox. A woman walks beside it with a boy by the hand.',
        opener: '"Gnolls came {when}. Our farm\'s {back} back, what\'s left of it. We\'re for {to}."', back: '"Our farm\'s {back} back, what\'s left of it."',
        burned: function (b) { return b.r.n > 1 ? '"Ours and the next farm over, the same hour. House, barn, the stacks. They threw fire on all of it and stood back to watch."' : '"The house. The barn. The stacks. They threw fire on all of it and stood back to watch."'; } },
      hamlet: { name: 'A woman of the hamlet', sheet: 'pt_genwoman', sight: 'Carts nose to tail on the {where}, black with smoke, and people walking beside them who do not talk. A whole hamlet, by the count of the children.',
        opener: '"Gnolls came {when}. The hamlet\'s {back} back, and burning yet. Every soul of us is on these carts, for {to}."', back: '"The hamlet\'s {back} back, and burning yet."',
        burned: function () { return '"Every roof in the place. They went from door to door with the fire, laughing."'; } }
    },
    TRIBES: {
      wall: '(history) The Hills\' blue; a line shoulder to shoulder, and the laugh passed down it one to the next: the Wall-Laugh\'s young blood. The tribe that laughs, whose seat faces the Castegut road.',
      gray: '(history) Gray cloth and gray fur: the Gray Keeping, the king\'s tribe. Its young blood, out from the moot ground west of the Halfway Inn.',
      skull: '(history) The Hills\' blue, and the big ones in red with them: a Skull-Gate band. The border tribe, the young blood\'s own, from the eastern seat by Web Gulch.'
    },
    // what the farmer saw on them, by the band as it was that hour (SR.left): the gray, the red, the blue
    look: function (b) {
      var X = (b.K && b.K.looks) || {}, L = b.left || {}, gray = (L.gnollgray || 0) + (L.gloryseekergray || 0) + (L.gnollgrayfemale || 0), red = L.gloryseeker || 0, blue = (L.gnoll || 0) + (L.gnollfemale || 0);
      if (gray) return X.gray || '"Gray. Gray rags on them, and grayer in the fur than any gnoll I ever saw."';
      if (red && blue) return X.both || '"Blue rags on most of them. And the big ones in red, out in front."';
      if (red) return X.red || '"Big ones, in red."';
      return b.r.tribe === 'wall' ? X.wall || '"Blue rags. They came across the field in a line, shoulder to shoulder, like a wall. And the laugh went down the line, one to the next."' : X.blue || '"Blue rags, every one of them."';
    },
    PIECES: [
      { id: 'count', skill: 'Perception', ask: 'How many were there? Think. What did you see?',
        made: function (b) { return [{ by: b.K.count ? b.K.count(b) : '"' + b.gn + ' of them. I counted them at the barley\'s edge. And ' + (b.hy ? b.hy + ' of their hyenas' : 'no hyenas') + '."' }]; },
        missed: function (b) { return [{ by: b.K.countNot || '"Too many. We didn\'t stay to count them."' }]; } },
      { id: 'came', skill: 'Survival', ask: 'Which way did they come at you from?',
        made: function (b) { return [{ by: b.K.cameFrom ? b.K.cameFrom(b) : '"Out of the ' + b.came + '. Through the barley at a lope, all of them at once."' }]; },
        missed: function (b) { return [{ by: b.K.cameNot || '"We didn\'t see them come. We heard them."' }]; } },
      { id: 'tribe', skill: 'History', ask: 'What were they wearing? Anything you\'d know them by again?',
        made: function (b) { return [{ by: SV.SNOOT.look(b) }, { narr: SV.SNOOT.TRIBES[b.r.tribe] || SV.SNOOT.TRIBES.skull }]; },
        missed: function (b) { return [{ by: SV.SNOOT.look(b) }, { narr: '(history) Gnolls of the hills. Which tribe, you cannot say.' }]; } },
      // (11-15, Griz on the seat's call 3: "they burned everything... and they were taking trophies, we ran as fast as we could..." -- his line, the farmer's; the narration
      // under it says nothing his line does not)
      { id: 'want', skill: 'Insight', ask: 'How did you get clear of them?',
        made: function (b) { return [{ by: (b && b.K.want) || '"They burned everything... and they were taking trophies, we ran as fast as we could..."' }, { narr: '(insight) They got clear while the gnolls were at the burning and the trophies.' }]; },
        missed: function (b) { return [{ by: b.K.wantNot || '"I don\'t know. We ran."' }]; } }
    ],
    READ: { skill: 'Perception', text: function (b) { return b && b.K.read ? '(perception) ' + b.K.read : '(perception) Soot on every one of them, and the smell of smoke in their clothes. None of them is hurt.'; } },
    OPENS: { id: 'burned', say: 'What did they burn?' }
  };
  SV.SNOOT.READ.opens = SV.SNOOT.OPENS;

  // ---------------------------------------------------------------- the band read off the engine
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  // ---------------------------------------------------------------- THE SPEAKERS (voices-1222, 2026-12-22; Griz, off his Lymen playthrough: "The only escapees I encountered during my
  // lymen playthrough all said the same thing", then "i do want variant speakers, lane it"). Each kind's first speaker is the one above, as it was; the others here, each with
  // an opener, a telling of the thing, and answers of their own. A band's speaker is the band's own (SV.speaker: its id, the hex it happened in, the save's seed), so the same one every time
  // that band is met, on the road or at the inn after. Every one tells the same engine's facts (the creature, the miles, the day, the way it went, the Snoot's numbers and
  // colours): only who saw them changes. A field left out falls back on the first speaker's or the shared line.
  //   id, name, sheet and look (the portrait and its costume, js/counter.js C.GENERIC's rows), cast (who stands at the inn: '<kind>' or '<kind>:<figure sheet>'), sight (what
  //   the party sees), read (the Perception line), turn (the opener's road words, and what they are once the band has come in), only (a ground this speaker belongs to)
  // Where they come from is the realm's (TarlynsPit/wiki): the farm belt on the river's south bank worked by gangs who own none of it (silverton.md, the-slave-economy.md); the
  // Glowseep's light crews and the wisp the old hands call a dead colleague (glowseep.md); the escort market on the Pit road, unpatrolled (the-road.md); the Dominion's farms and
  // the hands who walk off them, bound for where the riders stop, and the lantern house's thirty silver (the-road.md, castegut-as-map.md, the-slave-economy.md)
  SV.SPEAKERS = {
    farm: [
      { id: 'hand', name: `The field hand`, sheet: 'pt_genhalforcwoman', cast: ['commonerwoman:folkhalforcwoman_p1', 'commoner', 'commonerwoman'], only: function (r) { return r.to === 'silverton'; }, // (Silverton's own belt)
        who: `the overseer`, obj: 'him', pos: 'his', Subj: 'He', over: `over the overseer's cot`, inside: true,
        sight: `A farm cart on the {where}. A man in good boots sits up on the sacks, his arms in his lap. Everyone else walks, barefoot, and a half-orc woman leads the ox.`,
        opener: `"It came {when}, {back} back, on the master's farm. We're for {to}, him and us, because nobody's told us to stop."`, back: `"The farm's {back} back."`,
        turn: [`We're for {to}, him and us, because nobody's told us to stop.`, `We came to {to}, him and us. Nobody told us to stop.`],
        saw: { wisp: `"A light, the wrong colour. Violet. It went along under the eaves and in at the overseer's window, and it got big in there. We watched through the boards till sunup. It never touched him."`,
          stirge: `"A stirge off the bog. We know stirges. They come for the field gangs. This one didn't drink. It hung over the overseer with its beak down till the sun was up, and never touched him."`,
          wolf: `"A wolf, with the night sky in its coat, stars and all. It walked in at the overseer's door and stood over him. It didn't bite. We'd have heard."`,
          worg: `"A worg, we'd have said, but a worg eats. It had to turn its shoulders to get in at the door. It stood over the overseer till first light and never put a tooth in him."` },
        eyes: `"It looked round once, at the gap in our boards. I saw my own face in its eyes. Mine, looking out."`,
        chose: `"Thirty of us asleep in the bunkhouse. It went past us to the one man with a room of his own."`,
        nothing: `"The overseer's business is the overseer's. We don't ask."`,
        hands: `"He locks the bunkhouse, nights. That morning he couldn't turn the key to let us out. We stood inside and listened to him try."`,
        magic: `"Him? He counts the sacks with his eyes shut, and he's never been out by one. We thought that was only him being mean."`,
        went: `"{Dir}, when the light came. Down between the rows, and it didn't tread on one. It wasn't hurrying."`,
        wentNot: `"There's no gap in the boards on that side. It left with the light."`,
        bound: `"{to}. He has a cousin there. What we are once he's set down at the door, nobody's said."`, boundIn: `"Here. He has a cousin here. What we are now he's set down at the door, nobody's said."`,
        read: `The man in the good boots has not once used his hands since you came up. There is a key on his belt, and all the others keep looking at it.`,
        more: [`"Ask quick. He doesn't like us standing."`, `"Is there more? Nobody's asked us this much before."`] },
      { id: 'wife', name: `The farmer's wife`, sheet: 'pt_genwoman', cast: ['commonerwoman', 'commoner', 'commonerchild'],
        who: `her boy`, obj: 'him', pos: 'his', Subj: 'He', over: `over the cot`, inside: true,
        sight: `A cart on the {where}, a house's worth of things roped on in a hurry, a crate of hens on top. A woman leads the ox and does not look back. A small boy sits up by the hens, his hands in his lap.`,
        opener: `"It came {when}. The farm's {back} back, the door standing open and the bread still in. We're for {to}."`, back: `"The farm's {back} back."`,
        saw: { wisp: `"A light, in my kitchen. Violet. It was small as a candle when it came under the door, and tall as my husband by the time it stood at the cot. It stood there till sunup. It never touched him."`,
          stirge: `"One of those bloodsuckers off the bog, I thought, and I went for the broom. It didn't want blood. It hung over the cot with its beak down till sunup and never touched him, and I couldn't make my feet go."`,
          wolf: `"A wolf, in my house, and stars in its coat, as if somebody had cut it out of the night. It put its head over the cot. I waited for it to bite. It only stood there, till it was light."`,
          worg: `"I thought the cow had got in. That size. It stood over the cot till first light, and it never bit him."` },
        eyes: `"I looked it in the eye, to keep it on me. And it was me looking back. My own face."`,
        chose: `"I was nearer. I was awake, and I was nearer, and I said, take me. It went round me."`,
        nothing: `"He's my boy, and it came to him. What more is there?"`,
        hands: `"He's six. He can't lift his spoon. I feed him, and he says sorry."`,
        magic: `"He's six. The hens come to him. He doesn't call them. He only thinks it, and they come. I thought that was hens."`,
        went: `"{Dir}. I watched it the whole way, to be sure of it. It didn't run. It never once looked back at us."`,
        wentNot: `"I didn't look. I had him in my arms."`,
        bound: `"{to}. Somebody there will know what to do for him. Somebody must."`, boundIn: `"Here, till somebody tells me what to do for him. Somebody must know."`,
        read: `The boy by the hens has not once used his hands since you came up. One hen has got into his lap, and he only looks at it.`,
        more: [`"What else? I'd sooner talk than think."`, `"Be quick. He's cold."`] }
    ],
    hamlet: [
      { id: 'miller', name: `The miller`, sheet: 'pt_genman', look: 'hired', cast: ['commoner:folkman_hired_p1', 'commonerwoman', 'commonerchild'],
        who: `the midwife`, obj: 'her', pos: 'her', Subj: 'She', over: `over the midwife's bed`, inside: true, gone: `, and it is not her age: she had it a week ago.`,
        sight: `Carts on the {where}, close together, and the whole of a hamlet walking beside them. An old woman rides on the first one with a shawl tucked round her arms. Nobody will let her get down.`,
        opener: `"It came {when}. The hamlet's {back} back, every door in it open, and every one of us on the road. We're for {to}."`, back: `"The hamlet's {back} back, every door in it open."`,
        saw: { wisp: `"A light in the lane, violet, where there's no lamp. It got bigger the nearer it came to the midwife's door, and it stood over her till sunup. She says it never touched her."`,
          stirge: `"I heard wings, and thought, stirge, and put the bar across. It went in at the midwife's. It hung over her with its beak down till the sun was up, and never drank a drop."`,
          wolf: `"A wolf came down our lane with the stars in its coat. I don't mean on it. In it. It stood over the midwife's bed till it was light, and it didn't bite."`,
          worg: `"It was too big for a wolf. It filled the lane. It stood over the midwife's bed till first light and never laid a tooth on her."` },
        eyes: `"It looked in at my shutter, going by, and it had my face in its eyes. I didn't care for how I looked."`,
        chose: `"It stopped at my door first, and I lay there. Then it went on to hers, and I was glad. I'll say it, so you needn't ask."`,
        nothing: `"It came down the lane and it picked a door. That's all I'll say to it."`,
        hands: `"She's caught every child on these carts. There's another one due any day, and she can't hold a cup."`,
        magic: `"Her? She'd be at your door with her bag before the pains started. Forty years, every time. We called it practice."`,
        went: `"{Dir}, once it was light. I had the shutter open a finger by then. It went out past the mill as if it had the whole day."`,
        wentNot: `"I had the bar across and my back to it. Ask somebody braver."`,
        bound: `"{to}. I can mill anywhere there's a wheel. It's the rest of them I don't know about."`, boundIn: `"Here, for now. I can mill anywhere there's a wheel. It's the rest of them I don't know about."`,
        read: `The old woman on the first cart has not once used her hands since you came up. The shawl slips, and somebody else puts it back.`,
        more: [`"Go on. I've nobody else to say it to."`, `"Was there something else?"`] }
    ],
    road: [
      { id: 'lighthand', name: `A light-crew hand`, sheet: 'pt_genwoman', look: 'lightcrew', cast: ['commonerwoman:folkwoman_lightcrew_p1', 'commoner:folkman_lightcrew_p1'], only: function (r) { return r.zone === 'glowseep'; }, // (the marsh's own)
        who: `her partner`, obj: 'him', pos: 'his', Subj: 'He', over: `over my partner where he slept`, inside: false,
        sight: `Two of a light crew on foot on the {where}, jars of moss at their belts, still glowing a little. The woman carries both lantern-poles. The man beside her walks with his arms hanging.`,
        opener: `"It came {when}, {back} back. We'd worked the night and lain down by the road. We're for {to}, and the moss can rot."`, back: `"We'd lain down {back} back, by the road."`,
        turn: [`We're for {to}, and the moss can rot.`, `We came to {to}, and the moss can rot.`],
        saw: { wisp: `"There's a light on the seep the old hands say is a dead man of ours, still working. This wasn't him. It was violet, and it grew, and it stood over my partner till sunup. It never touched him."`,
          stirge: `"You learn stirges on the seep. Smoke, and a glove on your neck. This one came through the smoke and hung over my partner with its beak down till sunup. It never drank. I never saw one not drink."` },
        eyes: `"I held the pole up to see it. It had my face in its eyes, one in each. Small, and looking at me."`,
        chose: `"I sat up. I had the pole in my hand. It went by me like I was reeds, and on to him."`,
        nothing: `"Bad luck. You get it on the seep, and now you get it off the seep."`,
        hands: `"He can't twist the lid off a jar. He's done ten thousand of them."`,
        magic: `"Him? His moss keeps. A jar of mine's dark in a week. He's got one at home from the spring, and you could read by it."`,
        went: `"{Dir}, when the sun was up, and no hurry about it. I know what a thing looks like when it's hunting. It wasn't hunting. It had somewhere to be."`,
        wentNot: `"The sun was in my eyes. I'm not used to it."`,
        bound: `"{to}. He can sit down there. I'll find out what comes after that once he's sat down."`, boundIn: `"Here. He can sit down here. I'll find out what comes after that once he's sat down."`,
        read: `The other one of the crew has not once used his hands since you came up. His gloves are on the wrong hands: somebody put them on for him.`,
        more: [`"Ask. This is the middle of my night, but ask."`, `"Keep your voice down. He's only just stopped shaking."`] },
      { id: 'guard', name: `The hired guard`, sheet: 'pt_genwoman', look: 'guard', cast: ['commonerwoman:folkwoman_guard_p1', 'commoner'],
        who: `the carter`, obj: 'him', pos: 'his', Subj: 'He', over: `over the carter where he slept`, inside: false,
        sight: `A man and a woman on foot on the {where}. She has a spear, and walks half a step in front. He has a set of reins looped over his shoulder and no mule at the other end of them.`,
        opener: `"It came {when}, {back} back, on my watch. Put that first. The mules bolted. I'm walking the carter to {to}."`, back: `"It was {back} back, on my watch."`,
        turn: [`I'm walking the carter to {to}.`, `We came to {to} on foot, the carter and me.`],
        saw: { wisp: `"A light. Violet. I took it for a lantern and called out to it. It came on, and it got bigger, and it stood over the carter till sunup. It never touched him."`,
          stirge: `"A stirge, and I've killed stirges. But it never went to drink, so I stood there like a fool with my spear up. It hung over the carter till sunup and never touched him."`,
          wolf: `"A wolf. One, and wolves don't come one at a time. Stars all through its coat. It stood over the carter and waited for the light. It didn't bite."`,
          worg: `"Too big for a wolf. It stood over the carter till first light, and it never bit. I'd have known what to do if it bit."` },
        eyes: `"I had my spear up. Then I looked it in the eye, and it was my face in there, and I put the spear down. I don't know why I did that."`,
        chose: `"I was the one standing. I was the one with a spear. It looked me over and went to the man asleep."`,
        nothing: `"I had the watch, and it got by me. That's the whole of it."`,
        hands: `"He can't hold the reins. He can't do up his own belt. He hired me to see that nothing happened to him."`,
        magic: `"Him? He'd have the sheet over the load before there was a cloud in the sky. I never saw him wrong. I thought that was carters."`,
        went: `"{Dir}, at first light, and not fast. It didn't look round to see if I'd follow. I didn't."`,
        wentNot: `"I was seeing to him. I ought to have marked it, and I didn't."`,
        bound: `"{to}. I get him there, and I give him his money back."`, boundIn: `"Here. I got him here, and I gave him his money back."`,
        read: `The man with the reins has not once used his hands since you came up. The reins slide off his shoulder, and the woman puts them back without looking.`,
        more: [`"Next question."`, `"Ask it. I've been asking it myself."`] }
    ],
    wild: [
      { id: 'runaway', name: `A man with no pack`, sheet: 'pt_genhalforcman', look: 'shaft', cast: ['commoner:folkhalforcman_p1'],
        who: 'me', obj: 'me', pos: 'my', Subj: 'I', self: true, over: `over me where I lay`, inside: false,
        sight: `A half-orc alone on the {where}, no pack, no coat, keeping to the edge of it. He has seen you a long while before you see him, and he comes on anyway.`,
        opener: `"It came {when}, {back} back, where I was lying up. I'm for {to}. If anybody asks, you never saw me."`, back: `"I was lying up {back} back."`,
        turn: [`I'm for {to}. If anybody asks, you never saw me.`, `I've come to {to}. If anybody asks, you never saw me.`],
        saw: { wisp: `"A light. I thought it was them, with a lantern, and I lay flat. It was violet. It came in over the grass and got big, and it stood over me till sunup. It never touched me."`,
          stirge: `"Wings. A stirge, I thought, and I let it. I was too tired to hit it. It hung there over me with its beak down till sunup, and it never drank."`,
          wolf: `"I heard feet, and thought, they've put the dogs on me. It was a wolf, and it had stars in its coat. It stood over me till the light came. It didn't bite."`,
          worg: `"Too big for a dog. I was glad of that, for about a breath. It stood over me till first light, and it never bit."` },
        eyes: `"It had eyes like a still bucket. My own face was in them. I hadn't seen it in a while."`,
        chose: `"I thought they'd sent it. But it had no rope with it, and nobody came up behind. It wasn't there to fetch me back. It wanted something off me, and I think it got it."`,
        nothing: `"Why anybody? I was lying there."`,
        hands: `"Last week these could lift a plough out of wet clay. This morning I couldn't get my own boot on."`,
        magic: `"No." He looks at the road behind him. "Locks. Locks come open, some nights, if I want it enough. I put it down to cheap locks."`,
        went: `"{Dir}, when it got light. Not fast. I know how a thing walks off when it's done with you."`,
        wentNot: `"I had my face in the grass. When I looked up it was day."`,
        bound: function (b) { return b.r.to === 'silverton' ? `"{to}. There's a house there with a lantern on it, they say, and a price. Thirty, silver. I've got a shirt."` : b.r.to === 'pit' ? `"{to}. It's where their riders stop. That's all I know about it."` : `"{to}. There's a roof, and nobody's name on me under it. After that I don't know."`; },
        boundIn: function (b) { return b.r.to === 'silverton' ? `"There's a house here with a lantern on it, they say, and a price. Thirty, silver. I've got a shirt."` : `"Here. There's a roof, and nobody's name on me under it. After that I don't know."`; },
        read: `There is a pale band round his neck, where something sat for years. He has not once used his hands since you came up.`,
        more: [`"What else? I don't like to stand still."`, `"You haven't asked where I walked off from. Thank you."`] }
    ]
  };
  // the Snoot's burnt-out: the ones he met most (some eighteen farms a save by day 25, against nine off the made things). His own line on how they got clear stays the farmer's
  SV.SNOOT.SPEAKERS = {
    farm: [
      { id: 'orchard', name: `The orchard-keeper`, sheet: 'pt_genhalforcman', cast: ['commoner:folkhalforcman_p1', 'commonerwoman', 'commonerchild'],
        sight: `A handcart on the {where}, black with soot, and a row of young trees standing in it, their roots tied up in wet sacking. A half-orc pushes it. A woman and a boy walk behind and watch the way they came.`,
        opener: `"Gnolls came {when}. My trees are {back} back, what were trees. We're for {to}."`, back: `"My trees are {back} back, what were trees."`,
        what: `"Gnolls, in under the boughs. Young ones, laughing at all of it, and no chief with them to say enough."`,
        burned: function (b) { return b.r.n > 1 ? `"Mine and the next farm over. A house I can build again. They burned the trees. That's forty years, and I haven't got another forty."` : `"The house, but a house I can build again. They burned the trees. That's forty years, and I haven't got another forty."`; },
        count: function (b) { return `"${b.gn} of them. I count fruit for my living, I can count gnolls. And ${b.hy ? b.hy + ' of their hyenas' : 'no hyenas'}."`; }, countNot: `"More than I had trees to stand behind."`,
        cameFrom: function (b) { return `"Out of the ${b.came}, straight down the rows, all of them together. You can see the whole way down a row. I saw them the whole way."`; }, cameNot: `"They were in the rows before I looked up from the grafting."`,
        looks: { gray: `"Gray cloth. And gray in the fur under it, on young ones. I took it for ash, and there wasn't any ash yet."`, both: `"Blue cloth, most of them. The big ones wore red, and went first."`, red: `"Red, and big with it."`,
          wall: `"Blue cloth. They stood in a line at the end of the rows, shoulder to shoulder, as if I'd planted them. And the laugh went along it, one to the next."`, blue: `"Blue cloth. All of them the same blue."` },
        want: `"They lit it, and then they wanted something to carry home from it. Two of them fell out over my gatepost. We went while they were at that."`, wantNot: `"I had a tree under each arm. I don't remember the rest."`,
        bound: `"{to}. They have dirt there, I suppose. I need some before these dry out."`, boundIn: `"Here. They have dirt here, I suppose. I need some before these dry out."`,
        read: `Soot on all of them, and smoke in their clothes. None of them is hurt. The sacking round the roots is wet: he has been giving the trees his water.`,
        more: [`"Ask. I've only the trees to talk to."`, `"What else do you want to know?"`] },
      { id: 'pigman', name: `The hired man`, sheet: 'pt_genman', look: 'hired', cast: ['commoner:folkman_hired_p1', 'commonerwoman', 'commonerchild'],
        sight: `A cart on the {where}, soot on all of it, and a farmer's wife and her boy walking beside it who will not look round. Behind them on a rope comes a pig, and a man talking to the pig.`,
        opener: `"Gnolls came {when}. It's {back} back, the farm, or it was. We're for {to}. I've got the pig."`, back: `"It's {back} back, the farm, or it was."`,
        what: `"Gnolls, and not one of them grown, I'd swear to it, laughing fit to burst. And no chief. You'd think there'd be somebody in charge."`,
        burned: function (b) { return b.r.n > 1 ? `"Ours and the next one over. House, barn, stacks. I'd only just finished the stacks."` : `"The house, the barn, the stacks. I'd only just finished the stacks."`; },
        count: function (b) { return `"${b.gn}. I was up on the stack, I had the view. ${b.gn} gnolls, and ${b.hy ? b.hy + ' of those hyenas' : 'not one hyena'}, and me with a fork."`; }, countNot: `"I don't know. It felt like all the gnolls there are."`,
        cameFrom: function (b) { return `"Out of the ${b.came}, across the barley, running, like it was a race. I waved. I thought it was people."`; }, cameNot: `"I looked down to spit, and I looked up, and there they were."`,
        looks: { gray: `"Gray. Gray rags, gray fur, gray all over, and they weren't old. I never saw one like it."`, both: `"Blue rags. Only the big ones had red on, and they were out in front, showing off."`, red: `"Red. Great big ones, in red."`,
          wall: `"Blue rags, and they did this thing, they stood in a line, all touching, like a fence. And the laugh went along the fence."`, blue: `"Blue rags. That's all. Blue."` },
        want: `"They took the scarecrow's head. For a trophy. They held it up, and they were so pleased with it, and the barn going up behind them. That's when we ran."`, wantNot: `"I went back for the pig. Don't ask me how. I went back, and I got her."`,
        bound: `"{to}. She's walked to market before, she knows how it goes. I don't know what they'll want with me."`, boundIn: `"Here. She'll be all right, everybody wants a pig. I don't know what they'll want with me."`,
        read: `Soot on every one of them, and none of them hurt. The man's hands shake whenever he stops talking, so he does not stop.`,
        more: [`"Ask me another. I can't seem to stop talking."`, `"She's a good pig. What was it you wanted?"`] }
    ],
    hamlet: [
      { id: 'reeve', name: `The hamlet's reeve`, sheet: 'pt_genman', look: 'clerk', cast: ['commoner:folkman_clerk_p1', 'commonerwoman', 'commonerchild'],
        sight: `Carts nose to tail on the {where}, black with smoke. A man goes up and down the line of them with a sheet of paper, and touches each person on the shoulder as he passes.`,
        opener: `"Gnolls came {when}. The hamlet's {back} back, and burning yet. Forty-one of us, for {to}. I have the list."`, back: `"The hamlet's {back} back, and burning yet."`,
        turn: [`Forty-one of us, for {to}.`, `Forty-one of us came to {to}.`],
        what: `"Gnolls. Young, all of them, and laughing. I looked for their chief, to talk to. There wasn't one."`,
        burned: function () { return `"Eleven roofs, which is all of them. They did it in order, door to door, laughing. I could give you the names in order."`; },
        count: function (b) { return `"${b.gn} gnolls, ${b.hy ? 'and ' + b.hy + ' hyenas' : 'and no hyenas'}. I wrote it down. Somebody will want it written down."`; }, countNot: `"I was counting ours."`,
        cameFrom: function (b) { return `"From the ${b.came}. The dogs told us first, and then nobody needed telling."`; }, cameNot: `"From every side, it seemed. It can't have been."`,
        looks: { gray: `"Gray cloth, gray fur. I've put down 'gray' and underlined it."`, both: `"Blue cloth on the most of them. Red on the large ones, who went ahead."`, red: `"Large, and in red."`,
          wall: `"Blue cloth. They came on in one line, shoulder to shoulder, and passed the laugh along it like a bucket at a fire."`, blue: `"Blue cloth. Every one of them."` },
        want: `"They were taking things. A door-knocker. The sign off the alehouse. I got everyone out past them while they argued over who had the best of it."`, wantNot: `"I read the names out, and they came. I don't know how else to say it."`,
        bound: `"{to}. I'll hand somebody the list, and they'll tell me where forty-one people go."`, boundIn: `"Here, if I can find who to hand the list to. Somebody must know where forty-one people go."`,
        read: `Soot on every one of them, and none of them hurt. The man with the list is counting them again while he talks to you. His lips move.`,
        more: [`"Yes? I've lost my place. Go on."`, `"Forty-one. Sorry. What did you ask?"`] }
    ]
  };
  // who speaks for a band: the band's own, by its id and the hex it happened in and the save's seed (Mr. Ripples' makings
  // stand where they stand in every save, so a road's few bands are the same few each time: without the seed the same one spoke for them in every playthrough). The die is mixed
  // first: a bare remainder of this hash runs in step with SV.creature's
  SV.pinWho = null; // (a bench's: the id of the one to speak, or 'first' for each kind's first)
  SV.speakers = function (r) { // (every one who could speak for this band, its kind's first at the head)
    var sn = r.zone === 'snoot', T = sn ? SV.SNOOT : SV, KS = T.KINDS, kind = KS[r.kind] ? r.kind : 'farm', first = Object.assign({ id: 'first' }, KS[kind]);
    if (!sn && !SV.MADE[r.zone]) return [first]; // (a band off no making's ground says its road alone)
    return [first].concat((T.SPEAKERS[kind] || []).filter(function (s) { return !s.only || s.only(r); }));
  };
  SV.speaker = function (r) {
    var l = SV.speakers(r), pin = SV.pinWho && l.filter(function (s) { return s.id === SV.pinWho; })[0]; if (pin) return pin;
    var S = W.state(), was = S && S.svWho && S.svWho[r.id], kept = was && l.filter(function (s) { return s.id === was; })[0]; if (kept) return kept; // (met: the one who spoke, for good)
    if (S && l.length > 1 && (S.metRef || []).indexOf(r.id) < 0) { var got = SV.heard(), nw = l.filter(function (s) { return !got[SV.voiceKey(r, s.id)]; }); if (nw.length) l = nw; } // (not met yet: a voice this save has not heard, while its kind has one)
    return SV.drawn(r, l);
  };
  // A VOICE NOT YET HEARD (RULED 2026-12-27, Griz, "1-3 yes", on "should a band pick a voice you haven't heard yet in that save?"): a band not met yet draws among its kind's voices
  // this save has not heard, and among all of them once every one has spoken. S.svWho keeps who spoke for each band met (SV.hear, as its talk opens), so a met band never
  // changes its speaker; one met before this was kept is told by the old draw, which is the one that spoke
  SV.voiceKey = function (r, id) { return (r.zone === 'snoot' ? 'snoot' : 'made') + ' ' + r.kind + ' ' + id; };
  SV.heard = function () {
    var S = W.state(), out = {}, met = (S && S.metRef) || [], who = (S && S.svWho) || {}; if (!met.length) return out;
    HG.sim(S.t).ref.concat(HG.more ? HG.more(S.t) : []).forEach(function (r) { if (met.indexOf(r.id) >= 0) out[SV.voiceKey(r, who[r.id] || SV.drawn(r, SV.speakers(r)).id)] = 1; });
    return out;
  };
  SV.hear = function (r) { var S = W.state(); if (!S) return; (S.svWho = S.svWho || {})[r.id] = SV.speaker(r).id; if (W.save) W.save(); };
  SV.drawn = function (r, l) { // (one of a list, by the band's own hash)
    var S = W.state(), h = hash(((S && S.seed) >>> 0) + '#' + r.id + '@' + (r.hex0 || []).join(',') + '#who'); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h = (h ^ (h >>> 15)) >>> 0;
    return l[h % l.length];
  };
  SV.creature = function (r) { var two = SV.MADE[r.zone]; return two ? two[hash(r.id + '@' + (r.hex0 || []).join(',')) % two.length] : null; }; // (which of its ground's two stood over this band: the band's own and the hex it happened in -- 11-15, his "add hex it happened in to 4" -- the same every time)
  // HOW FAR BACK IT HAPPENED (11-15, Griz: "have the survivors with a 'my 'farm'(whatever) x miles back'"): the miles from the hex it happened in (the band's `from`, its
  // middle) to where the band is on its road this hour, the cart's straight line (js/hunger.js HG.refugees)
  SV.milesBack = function (r) { var pt = r.pt; if (!pt) { var lv = HG.refugees().filter(function (x) { return x.id === r.id; })[0]; pt = lv ? lv.pt : r.from; } return r.from && pt ? Math.hypot(pt[0] - r.from[0], pt[1] - r.from[1]) : 0; };
  SV.miles = function (n) { return n < 1.5 ? 'a mile' : Math.round(n) + ' miles'; };
  SV.COMPASS = ['east', 'north-east', 'north', 'north-west', 'west', 'south-west', 'south', 'south-east'];
  SV.dirOf = function (dx, dy) { var a = Math.atan2(-dy, dx); return SV.COMPASS[((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8]; }; // (THE WORLD's y runs south: Silverton's is the smallest)
  SV.went = function (r) { // (the marker's step at the dawn it fed this band: from hex0 to the trail's hex that dawn)
    var MW = W.Mworld(), x = HG.sim(r.t0 + 1).by[r.day], dn = Math.floor((r.t0 - HG.DAWN) / 24), s = x && x.trail.filter(function (q) { return q.dn === dn; })[0];
    if (!MW || !s) return null; var w = MW.w, c0 = [w * (r.hex0[0] + r.hex0[1] / 2), w * Math.sqrt(3) / 2 * r.hex0[1]], c1 = [w * (s.hex[0] + s.hex[1] / 2), w * Math.sqrt(3) / 2 * s.hex[1]];
    return SV.dirOf(c1[0] - c0[0], c1[1] - c0[1]);
  };
  SV.when = function (r) { // (the day and the hour it happened: a made thing's at first light, the Snoot's at the hour of its step -- js/snootroad.js SR.HOURS)
    var d = W.day() - (W.dayAt(r.t0)), h = ((r.t0 % 24) + 24) % 24, part = h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
    if (h <= HG.DAWN) return d <= 0 ? 'this morning, at first light' : d === 1 ? 'yesterday, at first light' : d + ' mornings back, at first light';
    return d <= 0 ? 'this ' + part : d === 1 ? 'yesterday ' + part : d + ' days back, in the ' + part;
  };
  SV.snoot = function (r) { // (a Snoot band's own facts: its tribe, its numbers at that hour, the way it came)
    var SR = D.snootroad; if (r.zone !== 'snoot' || !SR || !SR.BANDS) return null;
    var bd = SR.BANDS.filter(function (x) { return x.id === r.band; })[0]; if (!bd) return null;
    var left = SR.left(bd, r.t0), gn = 0, hy = left.hyena || 0; Object.keys(left).forEach(function (k) { if (k !== 'hyena') gn += left[k]; });
    var x = SR.sim(r.t0).by[r.band], tr = x ? x.trail : [], i = -1; tr.forEach(function (s, j) { if (s.T === r.t0) i = j; });
    var prev = i > 0 ? tr[i - 1].hex : SR.start(bd), MW = W.Mworld(), came = null;
    if (MW && prev && r.hex0 && (prev[0] !== r.hex0[0] || prev[1] !== r.hex0[1])) { var w = MW.w, c0 = [w * (r.hex0[0] + r.hex0[1] / 2), w * Math.sqrt(3) / 2 * r.hex0[1]], c1 = [w * (prev[0] + prev[1] / 2), w * Math.sqrt(3) / 2 * prev[1]]; came = SV.dirOf(c1[0] - c0[0], c1[1] - c0[1]); }
    return { gn: gn, hy: hy, came: came, left: left };
  };
  SV.band = function (r) {
    var sn = SV.snoot(r), cr = sn ? null : SV.creature(r), K = SV.speaker(r); // (K: the one speaking for it, 12-22)
    var b = { r: r, fam: sn ? 'snoot' : cr ? 'made' : null, kind: (sn ? SV.SNOOT.KINDS : SV.KINDS)[r.kind] ? r.kind : 'farm', K: K, cr: cr, dir: cr ? SV.went(r) : null, when: SV.when(r), to: r.toName, back: SV.miles(SV.milesBack(r)) };
    if (sn) { b.gn = sn.gn; b.hy = sn.hy; b.came = sn.came; b.left = sn.left; }
    return b;
  };
  SV.piecesOf = function (b) { return b.fam === 'made' ? SV.PIECES.filter(function (p) { return p.id !== 'went' || b.dir; }) : b.fam === 'snoot' ? SV.SNOOT.PIECES.filter(function (p) { return p.id !== 'came' || b.came; }) : []; };
  SV.readOf = function (b) { return b.fam === 'made' ? { skill: SV.READ.skill, text: SV.READ.text, opens: { id: 'hands', say: SV.ASKS.hands.say, back: function (bb) { return bb.K.hands; } } } : b.fam === 'snoot' ? { skill: SV.SNOOT.READ.skill, text: SV.SNOOT.READ.text, opens: { id: 'burned', say: SV.SNOOT.OPENS.say, back: function (bb) { return bb.K.burned(bb); } } } : null; };
  SV.fill = function (l, b) { return String(l).split('{back}').join(b.back).split('{to}').join(b.to).split('{when}').join(b.when).split('{over}').join(b.K.over).split('{obj}').join(b.K.obj).split('{in}').join(b.K.inside ? ' indoors' : ''); };
  SV.notMade = function (b) { var said = HG.LINES && HG.LINES.said && HG.LINES.said[b.r.zone]; return [said, b.K.back, SV.NOTMADE].filter(Boolean).join(' ').replace(/" "/g, ' '); }; // (a band off no making's ground -- the Snoot's burnt-out: js/snootroad.js gives HG.LINES.said.snoot, "Gnolls in the barley ..." -- its ground's line, the miles back, the road)
  SV.what = function (b) { var said = b.K.what || (HG.LINES && HG.LINES.said && HG.LINES.said.snoot); return b.cr ? [SV.fill((b.K.saw && b.K.saw[b.cr]) || SV.CREATURES[b.cr], b), b.K.eyes || SV.EYES] : b.fam === 'snoot' && said ? [said] : [SV.fill(SV.notMade(b), b)]; };
  SV.bound = function (b) { var k = b.r.arrivedAt && b.K.boundIn ? 'boundIn' : 'bound', l = b.K[k]; return (typeof l === 'function' ? l(b) : l) || SV.ASKS.bound.back; }; // (where they will go: the speaker's own, turned once the band is in)
  SV.trail = function (s) { if (D.house && D.house.trail) D.house.trail('check', 'THE SURVIVORS: ' + s); };
  SV.d20 = function () { var In = D.inn; return In && In.d20 ? In.d20() : D.roll('1d20').total; }; // (the supper's die: a show's In.pinned pins it)
  SV.skill = function (h, sk) { return DS.R.skill(h, sk, SV.AB[sk]); };
  SV.best = function (four, sk) { var b = null; four.forEach(function (e) { var v = SV.skill(e.h, sk); if (!b || v > b.v) b = { e: e, v: v }; }); return b; }; // (js/inn.js In.best's comparison, over the four standing)

  // ---------------------------------------------------------------- the talk (the shape of js/inn.js In.meal: the flip, one line an opening, the shaded one a hero)
  SV.talk = function* (sc, r) {
    var st = sc.st, b = SV.band(r), sp = { name: b.K.name, sheet: b.K.sheet, look: b.K.look || null, side: 'right' }, MORE = b.K.more || SV.MORE;
    var four = st.party.filter(function (h) { return h && !h.dead && !h.ko && h.hp > 0 && !h.guest; }).map(function (h) { var k = h.key || h.id; return { h: h, key: k, hero: { id: k, key: k, name: h.name }, side: 'left' }; });
    if (D.spr && D.spr.prefetch && D.SHEETS && D.SHEETS[sp.sheet]) D.spr.prefetch([sp.sheet]); // (fetched while the sight is read: a half-orc's sheet is laid twice, for the skin's step, and came in late)
    var T = { b: b, asked: {}, rolls: {}, out: [], read: null, readSeen: false };
    var by = function (line) { T.out.push({ by: SV.fill(line, b) }); }, narr = function (line) { T.out.push({ narr: SV.fill(line, b) }); };
    var made = function (e, sk) { var k = e.key + ':' + sk; if (T.rolls[k] == null) { var d = SV.d20(), v = SV.skill(e.h, sk), need = SV.DC[sk]; T.rolls[k] = d + v >= need; SV.trail(e.hero.name + ' ' + sk + ' ' + d + (v >= 0 ? ' + ' : ' - ') + Math.abs(v) + ' = ' + (d + v) + ' vs DC ' + need + (T.rolls[k] ? ', made' : ', missed') + ' (silent)'); } return T.rolls[k]; };
    var wait = function (o) { return o.narr ? sc.narr([o.narr]) : sc.by(sp, [o.by], 'concerned'); };
    SV.trail('the ' + b.kind + ' band of the day-' + r.day + ' making (' + (r.zone || 'no making') + ', ' + (b.cr || 'none') + '), ' + b.K.name + ' (' + b.K.id + ') speaking, bound for ' + r.toName + '; it went ' + (b.dir || '?') + ' at the dawn it fed');
    // the pieces this band has, each to the hero best at its skill
    var pieces = SV.piecesOf(b), owner = {}, RD = SV.readOf(b);
    pieces.forEach(function (p) { var bb = four.length ? SV.best(four, p.skill) : null; if (bb) owner[p.id] = bb.e.key; });
    // the read: the party's best passive Perception against its DC, once, shown above that hero's lines at the first opening
    if (RD && four.length) { var rb = SV.best(four, RD.skill), pv = 10 + rb.v; SV.trail('passive Perception ' + pv + ' (' + rb.e.hero.name + ') vs DC ' + SV.DC.read + (pv >= SV.DC.read ? ', read' : ', not read')); if (pv >= SV.DC.read) T.read = rb.e.key; }
    narr((b.K.sight || (HG.LINES[b.kind] || HG.LINES.farm)[0]).split('{where}').join(SV.where(r)));
    var prompt = { by: SV.fill(b.fam ? b.K.opener : SV.notMade(b), b) }; // (a band off no making's ground: nothing of a made thing said)
    for (var i = 0; i < T.out.length; i++) yield wait(T.out[i]);
    var optsOf = function (e) {
      var out = [], shaded = 0, add = function (id, label, sk) { if (out.length >= SV.CAP) return; if (sk) { if (shaded) return; shaded++; } out.push({ id: id, label: label, shade: !!sk, tag: sk || null }); };
      if (RD && T.read === e.key && (T.turn === 1 || T.readSeen) && !T.asked[RD.opens.id]) add(RD.opens.id, typeof RD.opens.say === 'function' ? RD.opens.say(b) : RD.opens.say); // (what the read opens, at the head of the reader's list)
      // (A MADE THING'S PIECES WAIT FOR WHAT IT WAS -- 2026-12-01, Griz, of the drovers on his Lymen playthrough: "there's this weird conversational thing that happens -
      // like stuff barley can and aurdin can say seem to follow up coherently only vivian says her thing first (stirge, two drovers one with weak arms)". The opener says
      // only "It came ...": "Let me look at him", "Has he ever had a knack ...", "Why him?" and "When it left you ..." all lean on the answer to "What drove you out?" --
      // the creature, and whom it stood over. Till that is asked they are held; the Snoot's burnt-out name their gnolls in the opener and keep theirs from the first)
      var held = b.fam === 'made' && !T.asked.what;
      pieces.forEach(function (p) { if (held || T.asked[p.id] || owner[p.id] !== e.key) return; add(p.id, typeof p.ask === 'function' ? p.ask(b) : p.ask, p.skill); });
      if (!T.asked.what && b.fam) add('what', SV.ASKS.what.say);
      if (!T.asked.bound) add('bound', SV.ASKS.bound.say);
      return out.concat([{ id: 'walk', label: SV.WALK, shade: false, tag: null }]);
    };
    var walked = false, k = 0;
    for (var turn = 1; turn <= SV.TURNS && four.length; turn++) {
      T.turn = turn; var list = four.map(function (e) { var ops = optsOf(e); return { e: e, hero: e.hero, side: e.side, key: e.key, reads: turn === 1 && T.read === e.key ? [RD.text(b)] : [], ops: ops,
        opts: ops.map(function (p) { return p.label; }), marks: ops.map(function (p) { return p.shade ? { shade: true, tag: p.tag } : null; }), ids: ops.map(function (p) { return p.id; }), shaded: ops.filter(function (p) { return p.shade; }).length }; });
      var pk = yield sc.flip(sp, [prompt.by], list, 0), x = list[pk && pk.at != null ? pk.at : 0] || list[0], p = x.ops[pk && pk.k != null ? pk.k : x.ops.length - 1] || x.ops[x.ops.length - 1];
      if (turn === 1 && T.read) ((pk && pk.seen) || [0]).forEach(function (j) { if (list[j] && list[j].key === T.read) T.readSeen = true; }); // (the read's follow-up only where the player looked: the supper's way)
      if (turn === 1 && T.read && !T.readSeen) T.read = null;
      if (p.id === 'walk') { walked = true; break; }
      var e = x.e; T.asked[p.id] = 1; T.out = []; sc.hero = e.hero; sc.heroSide = e.side;
      SV.trail(e.hero.name + ': ' + p.label);
      if (p.id === 'what') SV.what(b).forEach(function (l) { by(l); });
      else if (p.id === 'bound') by(SV.bound(b));
      else if (RD && p.id === RD.opens.id) by(RD.opens.back(b));
      else { var pc = pieces.filter(function (q) { return q.id === p.id; })[0], ok = made(e, pc.skill); (ok ? pc.made(b) : pc.missed(b)).forEach(function (o) { if (o.by) by(o.by); else narr(o.narr); }); }
      var lo = T.out[T.out.length - 1], last = turn < SV.TURNS && lo && lo.by && lo.by.length <= 150 ? T.out.pop() : null; // (the last word the next opening's question, as the supper has it)
      for (i = 0; i < T.out.length; i++) yield wait(T.out[i]);
      prompt = last || { by: MORE[k++ % MORE.length] };
    }
    sc.echo = null; sc.hero = null;
    yield sc.narr([SV.fill(SV.GOING, b)]);
    // THE TRUE WORD (11-15, Griz: "each talk should count toward the true word quest, 75 xp"): a talk where the party asked anything is a telling Hessle writes down
    // (js/trueword.js TW.PIECES survivors: TW.SURVIVOR_XP to each one standing, a talk, paid at the scales)
    if (Object.keys(T.asked).length && st.flags) { st.flags.survivorsTalks = (st.flags.survivorsTalks || 0) + 1; SV.trail('a telling for the true word (' + st.flags.survivorsTalks + ' talks)'); if (W.save) W.save(); }
    return { walked: walked, asked: Object.keys(T.asked) };
  };
  SV.where = function (r) { var MW = W.Mworld(), k = r.hex[0] + ',' + r.hex[1], e = MW.hex[k]; return MW.road[k] ? 'road' : (e && MW.terr[e.t] ? MW.terr[e.t].name.replace(/^the /i, '').replace(/ \(.*\)$/, '').replace(/ \/ .*$/, '') : 'track'); }; // (js/hunger.js HG.card's reading of the ground)

  // THE WORLD UNDER THE TALK (11-14, Griz to this seat, on the talk in the pane: "let the world map it pops over serve as background"): THE WORLD's scene drawn live
  // under the open screen and dimmed, as the inn's room is under its supper (js/inn.js In.roomShot, js/hours.js H16.streetShot's way)
  SV.DIM = 'rgba(8,10,28,0.35)';
  SV.worldShot = function (scene) {
    if (!scene || !scene.draw) return null;
    return function (ctx, x, y, w, h, behind) {
      if (behind) return false;
      ctx.save(); try { scene.draw(ctx); } catch (e) { ctx.restore(); return false; } ctx.restore();
      ctx.fillStyle = SV.DIM; ctx.fillRect(0, 0, D.W, D.H); return true;
    };
  };
  // the meeting: the talk on the open counter screen over THE WORLD (js/wagon.js Wg.meet's way), the world's line after it. No game up (a bench's bare world): false, the card
  SV.open = function (scene, r) {
    var C = D.counter, st = C && C.state(null); if (!C || !st || !st.party) return false;
    var b = SV.band(r), res = null;
    if (scene) { scene.walk = null; scene.plan = null; }
    var sc = new C.Counter(null, { id: 'survivors', name: b.K.name, place: 'On the way', what: SV.where(r) === 'road' ? 'on the road, ' + W.timeOfDay() : 'on the ' + SV.where(r) + ', ' + W.timeOfDay(), open: true, bg: SV.worldShot(scene),
      script: function (s) { return (function* () { res = yield* SV.talk(s, r); })(); } });
    D.push(sc); SV.last = sc;
    if (scene && D.wagon && D.wagon.then) D.wagon.then(scene, function () { if (scene.say) scene.say('The survivors go on toward ' + r.toName + ', ' + W.timeOfDay() + '.'); });
    return true;
  };

  // ---------------------------------------------------------------- THE SURVIVORS' TALK, shown (deep16/?survivorsshow -- the eyes row's door): a NEW GAME's four at level 3 on THE WORLD in the hex of a
  // band of the beat's ground and kind, three hours after the dawn it fled; the talk opens at once. The dice pinned: every check made, or (the last beat) every one missed
  SV.BEATS = [
    { id: 'marshfarm', label: 'THE MARSH, A FARM: a farm\'s family off the bog\'s edge (the wisp or the stirge)', note: 'A farm fed on by a making on the marsh. Flip the four (left and right): each piece is on the hero best at its skill, shaded with the skill\'s name -- Insight (why that bed), Medicine (look at the one stood over), Survival (which way it went), Arcana (why that one). The dice pinned high: every check made. The Perception read shows above the best reader\'s lines on the first opening, and opens a line of theirs.', zone: 'glowseep', kinds: ['farm', 'hamlet'], dice: [18, 18, 18, 18, 18, 18] },
    { id: 'marshroad', label: 'THE MARSH, THE ROAD OR OPEN COUNTRY: drovers off a road, or a trapper alone', note: 'A making on the marsh fed at a road\'s fire or a trapper\'s camp. The dice pinned high.', zone: 'glowseep', kinds: ['road', 'wild'], dice: [18, 18, 18, 18, 18, 18] },
    { id: 'mountfarm', label: 'THE MOUNTAINS, A FARM: the wolf or the worg at a farm under the Coldridge', note: 'A making in the mountains (the wolf or the worg, the coat full of stars). The dice pinned high.', zone: 'doors', kinds: ['farm', 'hamlet'], dice: [18, 18, 18, 18, 18, 18] },
    { id: 'mountroad', label: 'THE MOUNTAINS, THE ROAD OR OPEN COUNTRY', note: 'A making in the mountains fed on the road or in the open. The dice pinned high.', zone: 'doors', kinds: ['road', 'wild'], dice: [18, 18, 18, 18, 18, 18] },
    { id: 'snoot', label: 'BURNED OUT BY THE SNOOT: a farm or a hamlet a snooting band burned', note: 'People a gnoll band burned out (js/snootroad.js): Perception (how many gnolls and hyenas), Survival (which way they came), History (which tribe: the Wall-Laugh, the Gray Keeping, the Skull-Gate), Insight (how they got clear: his line, the burning and the trophies); the Perception read (soot, nobody hurt) opens WHAT DID THEY BURN. The dice pinned high.', zone: 'snoot', kinds: ['farm', 'hamlet'], dice: [18, 18, 18, 18, 18, 18] },
    { id: 'inn', arrive: 'inn', label: 'A BAND IN AT THE HALFWAY INN WHILE YOU ARE THERE (11-18)', note: 'The four at level 3 in the common room, an hour after a band of survivors bound for the inn was due: they come in off the Pit road at the first free moment -- a card, then their talk over the inn, its lines "We came to", not "We\'re for". The dice pinned high.', dice: [18, 18, 18, 18, 18, 18] },
    { id: 'town', arrive: 'silverton', label: 'A BAND IN AT SILVERTON WHILE YOU ARE THERE (11-18)', note: 'The four at level 3 on Silverton\'s street by Cassia\'s door, a little after a band bound for Silverton was due: in at the gate, a card, then their talk over the street. The dice pinned high.', dice: [18, 18, 18, 18, 18, 18] },
    { id: 'missed', label: 'EVERY CHECK MISSED: the thinner answers (a marsh band)', note: 'The first marsh band again with the dice pinned at 1: every piece still answers, thinner and never false.', zone: 'glowseep', kinds: ['farm', 'hamlet', 'road', 'wild'], dice: [1, 1, 1, 1, 1, 1] }
  ];
  // A DOOR A SPEAKER (12-22, voices-1222): the meeting itself, a band of that speaker's staged and the talk open at once, every check made -- deep16/?survivorsshow&beat=v<id>&lvl=3
  [['farm', 'made', ['glowseep', 'doors']], ['hamlet', 'made', ['glowseep', 'doors']], ['road', 'made', ['glowseep', 'doors']], ['wild', 'made', ['glowseep', 'doors']], ['farm', 'snoot', ['snoot']], ['hamlet', 'snoot', ['snoot']]].forEach(function (g) {
    ((g[1] === 'snoot' ? SV.SNOOT : SV).SPEAKERS[g[0]] || []).forEach(function (s) {
      SV.BEATS.push({ id: 'v' + s.id, who: s.id, label: 'WHO SPEAKS: ' + s.name.toUpperCase() + (g[1] === 'snoot' ? ', burned out by the Snoot' : '') + ' (12-22)', note: 'A ' + (g[0] === 'wild' ? 'traveler alone' : g[0] === 'road' ? 'band off the road' : g[0]) + (g[1] === 'snoot' ? ' the gnolls burned' : ' a made thing stood over') + ', met on THE WORLD. Ask WHAT DROVE YOU OUT first; the shaded lines come after it. The dice pinned high.', zones: g[2], kinds: [g[0]], dice: [18, 18, 18, 18, 18, 18] });
    });
  });
  SV.LVL = 3;
  SV.find = function (zone, kinds, S, who) { // (a save's seed with a band of that ground -- or grounds -- and kind on the road, and that speaker's if one is named: the first of 400)
    for (var sd = 1; sd <= 400; sd++) { S.seed = sd; var tF = W.tAt(40) + 12, R = { ref: HG.sim(tF).ref.concat(HG.more ? HG.more(tF) : []) }, r = R.ref.filter(function (x) { return [].concat(zone).indexOf(x.zone) >= 0 && kinds.indexOf(x.kind) >= 0 && x.arrive - x.t0 > 6 && (!who || SV.speaker(x).id === who); })[0]; if (r) return { seed: sd, r: r }; }
    return null;
  };
  SV.play = function (bt) {
    if (bt.arrive) { SV.playArrive(bt); return; } // (THE BANDS' ARRIVAL TIMES, 11-18: staged on the place's floor, below)
    var H = D.house, In = D.inn, rec = H.fresh(); rec.at = { town: null }; rec.flags = { councilNotice: 1, councilSeen: 1 }; rec.silver = Math.max(rec.silver || 0, 60);
    var RL = DS.R; rec.party.forEach(function (h) { for (var g = 0; g < 20 && h.lvl < SV.LVL; g++) { RL.levelUp(h); RL.autoPicks(h); } if (RL.XP_LEVEL && RL.XP_LEVEL[h.lvl] != null) h.xp = Math.max(h.xp || 0, RL.XP_LEVEL[h.lvl]); h.hp = h.maxhp; if (h.slotsMax) h.slots = h.slotsMax.slice(); }); // (a level 3 party on every door: RULED 11-12, js/inn.js In.SHOW_LVL)
    H.begin(rec, 0, '?world');
    var S = W.state(), f = SV.find(bt.zones || bt.zone, bt.kinds, S, bt.who), as = null;
    if (!f && bt.who) { as = bt.kinds[0]; f = SV.find(bt.zones, ['farm'], S); } // (no save of the 400 has a hamlet a made thing fed on: a farm's band stands in, met as one)
    if (!f) { if (W.scene) W.scene.say('No band of that ground and kind in 400 saves.'); return; }
    S.seed = f.seed; S.metRef = []; S.svWho = {}; S.madeFed = {}; S.t = f.r.t0 + 3; S.today = 0; S.todayHex = 0;
    var live = HG.refugees().filter(function (x) { return x.id === f.r.id; })[0] || f.r; if (as) live = Object.assign({}, live, { kind: as }); SV.pinWho = bt.who || 'first'; /* (the beats of 11-14 keep each kind's first speaker: their cards ask about those words) */ S.at = live.hex.slice(); S.pos = null; S.from = null; S.rv = null;
    var pt = W.hc ? W.hc(S.at[0], S.at[1]) : null; // (the party stood in the band's hex, the camera on it: THE WORLD behind the talk is the place it happened -- js/wagon.js Wg.play's way)
    if (pt) { try { var sc0 = W.scene, lk = sc0.lookAt(pt[0], pt[1]); sc0.cam.cx = lk[0]; sc0.cam.cy = lk[1]; } catch (e) { /* (the camera only) */ } }
    W.save(); if (In) In.pinned = bt.dice ? bt.dice.slice() : null;
    HG.meet(W.scene, live); SV.pinWho = null; // (the talk's script reads its speaker as the screen opens)
  };
  // ---------------------------------------------------------------- THE BANDS' ARRIVAL TIMES (the clock-road seat, 2026-11-18; the clock lane's 11-16 section, RULED, Griz:
  // "bands should have an arrival time and arrive while the player is there", on the lanes order's find that a party inside a place rolls no road percent, so the bands
  // never reach the inn or Silverton while the party is in). Each band already has its hour (js/hunger.js r.arrive, a cart's pace; the Snoot's burnt-out the same,
  // js/snootroad.js). Now one whose hour falls while the party is on that place's floors -- the Halfway Inn's (In.KEY, In.UP) or Silverton's street, rooms and Hex
  // (H16.inSilverton) -- comes in there: at the first free moment after its hour (js/hours.js H16.BEATS asks SV.arriveDue each frame, as the Pit's word at its hour),
  // a card and the survivors' talk on the open screen over the floor, the band counted met (S.metRef). The party's coming to a place is kept in the save (S.svAt: the
  // place and the hour it came; THE WORLD's step clears it), so a band in before the party came, or one that came while it was out on THE WORLD, does not play. The
  // talk's lines for a band that has arrived say so (SV.ARRIVED): "We came to", not "We're for". The card's and the turned lines are the seat's drafts (invented.json
  // survivors-arrive-1118). The show: deep16/?survivorsshow&beat=inn / &beat=town. The bench: mode=arrive1118.
  SV.ARRIVE = {
    inn: { card: '{y}Into the yard{/}, {tod}: survivors, in off the Pit road.', at: 'Pit road, turning in at the yard', place: 'The Halfway Inn', what: 'in the yard' },
    silverton: { card: '{y}In at the gate{/}, {tod}: survivors, in off the road.', at: 'road in at the gate', place: 'Silverton', what: 'at the gate' }
  };
  SV.ARRIVED = [ // (the talk's own lines, turned for a band that has come where it was going)
    ['We\'re for {to}, all we own on the cart, and we don\'t stop.', 'We\'ve come to {to}, all we own on the cart.'],
    ['Every soul of us is on these carts, for {to}.', 'Every soul of us came on these carts, to {to}.'],
    ['We\'re for {to} on foot.', 'We came to {to} on foot.'],
    ['I\'m for {to}. I don\'t know what else to do.', 'I\'ve come to {to}. I don\'t know what else to do.'],
    ['We\'re for {to}.', 'We came to {to}.'],
    ['"{to}. There\'s people there. After that, I don\'t know."', '"Here, for now. There\'s people here. After that, I don\'t know."'],
    ['They are making for {to}. They do not stop.', 'They stay on at {to}, for now.']
  ];
  var fill0 = SV.fill;
  SV.fill = function (l, b) { if (b && b.r && b.r.arrivedAt) (b.K && b.K.turn ? [b.K.turn] : []).concat(SV.ARRIVED).forEach(function (p) { l = String(l).split(p[0]).join(p[1]); }); return fill0(l, b); };
  var where0 = SV.where;
  SV.where = function (r) { return r && r.arrivedAt && SV.ARRIVE[r.arrivedAt] ? SV.ARRIVE[r.arrivedAt].at : where0(r); };
  SV.siteOf = function (def) { var In = D.inn, H6 = D.hours; if (!def) return null; if (In && (def.key === In.KEY || def.key === In.UP)) return 'inn'; return H6 && H6.inSilverton && H6.inSilverton(def) ? 'silverton' : null; };
  SV.arrivals = function (site, from, to) { // (the bands bound for the site whose hour falls after `from` and by `to`, not met: the earliest first)
    var S = W.state(); if (!HG.on || !S) return []; var met = S.metRef || [];
    return HG.sim(to).ref.concat(HG.more ? HG.more(to) : []).filter(function (r) { return r.to === site && r.arrive > from && r.arrive <= to && met.indexOf(r.id) < 0; }).sort(function (a, b) { return a.arrive - b.arrive; });
  };
  SV.arriveDue = function (B) {
    var R = D.roam, R0 = B && B.roam, S = W.state && W.state(); if (!R || !R.def || !R0 || !R.house || !R.house() || !S || S.t == null) return false;
    var site = SV.siteOf(R.def); if (!site) return false;
    if (!S.svAt || S.svAt.site !== site) { S.svAt = { site: site, since: S.t }; return false; } // (just come: the hour kept)
    if (R0.mode !== 'walk' || R.walking(R0)) return false;
    if (site === 'inn' && D.inn && R.def.key === D.inn.UP) return false; // (INTO THE YARD, NOT THE ROOM, 11-24 -- his NOTES of 11-23 at dawn upstairs: "all that 'into the yard' (escaped Ox (art request?)) stuff playing in the room isn't right": a band's coming waits for the party downstairs or out in the yard; the hour kept)
    var r = SV.arrivals(site, S.svAt.since, S.t)[0]; if (!r) return false;
    SV.next = r; return true;
  };
  SV.arrivePlay = function* (B) {
    var r = SV.next, S = W.state(), site = SV.siteOf(D.roam.def), A = SV.ARRIVE[site]; SV.next = null; if (!r || !A) return;
    SV.hear(r); (S.metRef = S.metRef || []).push(r.id); W.save();
    var MW = W.Mworld(), sx = MW && MW.sites.filter(function (s) { return s.id === site; })[0];
    var live = Object.assign({}, r, { pt: r.toPt.slice(), hex: sx && sx.hex ? sx.hex.slice() : (r.hex0 || [0, 0]).slice(), there: true, arrivedAt: site });
    SV.trail('the ' + r.kind + ' band ' + r.id + ' in at ' + A.place + ' at ' + (D.house && D.house.clockAt ? D.house.clockAt(r.arrive) : r.arrive) + ', the party there (since ' + (D.house && D.house.clockAt ? D.house.clockAt(S.svAt.since) : S.svAt.since) + ')');
    if (DS.autoPicks || !D.ctx) { SV.lastArrive = { id: r.id, site: site }; return; } // (no one to watch: counted met, nothing played)
    D.sfx('confirm'); B.card(D.roam.wrap(A.card.split('{tod}').join(W.timeOfDay())), 140); yield 30;
    var C = D.counter, st = C && C.state(B); if (!C || !st || !st.party) return;
    var b = SV.band(live), shot = { draw: function (c) { if (D.ui && D.ui.drawBattle) D.ui.drawBattle(c, B); } };
    var sc = new C.Counter(null, { id: 'survivors', name: b.K.name, place: A.place, what: A.what + ', ' + W.timeOfDay(), open: true, bg: SV.worldShot(shot),
      script: function (s) { return (function* () { SV.lastArrive = { id: r.id, site: site, res: yield* SV.talk(s, live) }; })(); } });
    D.push(sc); SV.last = sc;
    while (!sc.done && D.scenes.indexOf(sc) >= 0) yield 1;
    var IN = D.inn; if (site === 'inn' && IN && IN.lay && D.roam.def && D.roam.def.key === IN.KEY) IN.lay(B, D.roam.def.inside || null, true); // (the band stood where it stays on, in the yard or at the table's far end: js/inn.js In.bandFolk, 11-24)
    B.focus(B.roam.token); yield 1;
  };
  SV.findArrive = function (site, S) { // (a save's seed with a band bound for the site whose hour falls by day 30, not in the first morning: the first of 400)
    for (var sd = 1; sd <= 400; sd++) { S.seed = sd; var tF = 30 * 24, r = HG.sim(tF).ref.concat(HG.more ? HG.more(tF) : []).filter(function (x) { return x.to === site && x.arrive > 30 && x.arrive < tF; }).sort(function (a, b) { return a.arrive - b.arrive; })[0]; if (r) return { seed: sd, r: r }; }
    return null;
  };
  SV.raise = function (party) { var RL = DS.R; party.forEach(function (h) { for (var g = 0; g < 20 && h.lvl < SV.LVL; g++) { RL.levelUp(h); RL.autoPicks(h); } if (RL.XP_LEVEL && RL.XP_LEVEL[h.lvl] != null) h.xp = Math.max(h.xp || 0, RL.XP_LEVEL[h.lvl]); h.hp = h.maxhp; if (h.slotsMax) h.slots = h.slotsMax.slice(); }); };
  SV.playArrive = function (bt) { // (the show's two: the place's floor a little after the band's hour, the party come an hour before it -- it plays at the first free moment)
    var H = D.house, In = D.inn, C = D.counter, rec = H.fresh(); rec.at = { town: null }; H.begin(rec, 0, '?world');
    var S0 = W.state(), f = SV.findArrive(bt.arrive, S0); if (!f) { if (W.scene) W.scene.say('No band bound there in 400 saves.'); return; }
    var t = f.r.arrive + (bt.arrive === 'inn' ? 1 : 0.5);
    if (bt.arrive === 'inn') In.play({ key: In.KEY, at: [24, 17], day: W.dayAt(t), hour: t % 24, inside: true, lvl: SV.LVL, flags: { reachedInn: 1, gennetNamed: 1, mealHad: 1 } });
    else { C.servicePlay({ hours: 1, door: 'inn:cassia', t: t, flags: { councilNotice: 1, councilSeen: 1 } }); if (H.cur) SV.raise(H.cur.party); }
    var S = W.state(); S.seed = f.seed; S.metRef = []; S.svWho = {}; S.madeFed = {}; S.t = t; S.svAt = { site: bt.arrive, since: f.r.arrive - 1 }; W.save();
    if (In) In.pinned = bt.dice ? bt.dice.slice() : null;
  };
  var stepA0 = W.onStep;
  W.onStep = function (scene, st) { var S = W.state && W.state(); if (S && S.svAt) delete S.svAt; return stepA0 ? stepA0.apply(this, arguments) : false; }; // (out on THE WORLD: the place left)

  SV.show = function (q) { return new D.roam.WetShow(q, { kind: 'survivorsshow', beats: SV.BEATS, play: SV.play, title: '{y}THE SURVIVORS\' TALK, 11-14{/} -- a band met on THE WORLD, in portraits (a show)' }); };
})();
