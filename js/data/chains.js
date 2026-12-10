/* ==========================================================================
   DIVERGENT — faction storylines (data). One a faction, three parts each:
   someone at the faction's door with a problem; someone across the city at
   the heart of it, and a choice there; back to the first, and what it came to.
   Original to this game: every name, line and choice.
   Places are rough (js/game/chains.js puts each person on the nearest pavement).
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;

  const CHAINS = [
    {
      id: 'abnegation', faction: 'abnegation', title: 'The Winter Coats',
      steps: [
        {
          who: { id: 'ch_elias_penn', name: 'Elias Penn', sex: 'm', age: 52, faction: 'abnegation', title: 'Keeper of the Hall Stores', at: [-268, -84], hours: [8, 19] },
          goal: 'Hear Elias Penn out at the Council Hall',
          text: 'Forty winter coats went into the store in autumn, for the factionless camps. Thirty-one came out. I counted twice, and then I prayed, and then I counted again. Nobody here would take a coat. Which means somebody here did, and I can\'t ask, because asking is an accusation.',
          choices: [{ text: 'I\'ll ask. Nobody has to know it came from you.', next: 1, say: 'Thank you. Wren keeps the camp by Gaines\' Repairs. If the coats went anywhere, she\'ll have seen them.' }],
        },
        {
          who: { id: 'ch_wren', name: 'Wren', sex: 'f', age: 40, faction: 'factionless', title: 'Keeps the Camp', at: [-244, 350], hours: [7, 22] },
          goal: 'Find Wren by Gaines\' Repairs in the ruins',
          text: 'Coats? [She laughs, once.] Nine grey coats, still folded, came round the camp a fortnight ago. A Candor man selling them, two scrip apiece. Said they were "surplus." People bought them. People were cold. I don\'t ask a coat where it\'s been.',
          choices: [
            { text: 'Tell me the trader\'s name. The tribunal will want it.', next: 2, set: 'ch_abn_tribunal', rep: { candor: 2, factionless: -2 }, say: 'Pell Varro. You\'ll make an enemy of him, and he\'ll make one of us. Fine. I\'ve had worse.' },
            { text: 'I\'ll pay back what people paid. [18 scrip]', next: 2, set: 'ch_abn_paid', cost: 18, rep: { factionless: 4, abnegation: 2 }, say: '[She takes it slowly, as if it might be taken back.] I\'ll see it gets to the ones who paid. Nobody\'s done that before.' },
            { text: 'Keep the coats. They\'re where they were meant to go.', next: 2, set: 'ch_abn_let', rep: { factionless: 2 }, say: 'Huh. One of you with sense. Tell your storekeeper the coats are warm.' },
          ],
        },
        {
          who: 'ch_elias_penn',
          goal: 'Go back to Elias Penn',
          text: (F) => F('ch_abn_tribunal') ? 'The tribunal took the man\'s name and his stall. [He folds his hands.] I asked for the truth and I got it. I don\'t know why it feels like a weight.' : F('ch_abn_paid') ? 'You paid them back yourself? [He is quiet a long moment.] Then the coats went where they were meant, and someone was cheated, and you made it right with your own hands. I\'ll not tell anyone. That\'s rather the point.' : 'Warm. [He says the word twice.] Then the coats are where we sent them, by a longer road. I\'ll stop counting.',
          choices: [{ text: 'It\'s done.', end: true }],
          reward: { xp: 60, rep: { abnegation: 4 } },
        },
      ],
    },
    {
      id: 'erudite', faction: 'erudite', title: 'Small Questions',
      steps: [
        {
          who: { id: 'ch_tamsin', name: 'Tamsin Oyelaran', sex: 'f', age: 26, faction: 'erudite', title: 'Junior Researcher', at: [276, 296], hours: [8, 19] },
          goal: 'Talk to Tamsin Oyelaran by Erudite\'s steps',
          text: 'I\'m surveying how often the drones stop over people, and whom. It\'s meant to be dull: a baseline. But the numbers came back strange — the drones stop over some streets ten times as often as others. I need someone who can talk to people I can\'t. The factionless won\'t speak to a blue coat.',
          choices: [{ text: 'Who should I ask?', next: 1, say: 'There\'s a man called Abel who sleeps under the old rail bridge in the West Yards. He kept a tally, I\'m told. Of the drones. Ask him what he counted.' }],
        },
        {
          who: { id: 'ch_abel', name: 'Abel Kostic', sex: 'm', age: 61, faction: 'factionless', title: 'Counts the Drones', at: [-600, -110], hours: [6, 23] },
          goal: 'Find Abel Kostic in the West Yards',
          text: '[He opens a tin and shows you a strip of cardboard covered in marks.] Every night for a year. They don\'t stop over everyone. They stop over people who\'ve been to the Mart for a hearing, and people who came out of the testing with a long face, and the families on the grey street with a door that sticks. They\'re not looking. They\'re checking.',
          choices: [
            { text: 'I\'ll take your tally to her, exactly as it is.', next: 2, set: 'ch_eru_true', rep: { factionless: 2 }, say: 'Then give her this too: they never stop over Erudite. Not once in a year.' },
            { text: 'I\'ll tell her you counted nothing worth writing down.', next: 2, set: 'ch_eru_hide', rep: { factionless: 3 }, say: '[He nods slowly.] Better for her. Better for me. Go on, then.' },
          ],
        },
        {
          who: 'ch_tamsin',
          goal: 'Take what you learned to Tamsin Oyelaran',
          text: (F) => F('ch_eru_true') ? '[She reads the tally twice, then folds it very small.] It isn\'t a baseline. It\'s a list. Somebody is keeping a list, and the drones are how they read it. [She looks up at the tower.] I\'m going to write that the survey was inconclusive. And then I\'m going to keep this somewhere they don\'t look.' : 'Nothing? [She frowns at her own numbers.] Then they\'re noise, and I\'m seeing patterns because I want one. That\'s what they\'ll say. [She doesn\'t sound convinced.] Thank you for asking.',
          choices: [{ text: 'Be careful with it.', end: true }],
          reward: { xp: 60, rep: { erudite: 3 }, practice: 'logic' },
        },
      ],
    },
    {
      id: 'candor', faction: 'candor', title: 'Both Sides of a Stop',
      steps: [
        {
          who: { id: 'ch_odell', name: 'Odell Marsh', sex: 'm', age: 34, faction: 'candor', title: 'Writes for the Candor Daily', at: [-118, 280], hours: [9, 20] },
          goal: 'Talk to Odell Marsh by the Merciless Mart',
          text: 'A boy was stopped on Monroe last week and held three hours. The Report says he "obstructed an officer." His mother says he stood still and gave his name. I have one side. Candor prints both or prints nothing. The Order won\'t talk to the Daily. They might talk to you.',
          choices: [{ text: 'Who do I ask?', next: 1, say: 'Sergeant Ilse Varga. She takes her coffee at the stall by the Order Station before the night shift. Off duty, she\'s almost human.' }],
        },
        {
          who: { id: 'ch_varga', name: 'Sgt. Ilse Varga', sex: 'f', age: 41, faction: 'dauntless', title: 'Order Sergeant (off duty)', at: [200, -372], hours: [16, 22] },
          goal: 'Find Sergeant Varga by the Order Station',
          text: '[She looks at you over the cup.] Off the record? The boy did nothing. The stop was on a list I didn\'t write, and the hold was on an order I didn\'t sign. I did my job. That\'s all I\'ll say. On the record, I said nothing at all.',
          choices: [
            { text: 'Can I print what you just said, without your name?', next: 2, set: 'ch_can_print', rep: { candor: 3, dauntless: -2 }, say: '[A long pause.] Without my name. And if anyone comes asking, I\'ll say I never saw you.' },
            { text: 'Then you said nothing. I\'ll tell him the Order declined.', next: 2, set: 'ch_can_soft', rep: { dauntless: 2 }, say: 'Good. [She almost smiles.] You\'d have made a decent Dauntless.' },
          ],
        },
        {
          who: 'ch_odell',
          goal: 'Go back to Odell Marsh',
          text: (F) => F('ch_can_print') ? '"An officer, who asked not to be named, said the boy did nothing, and the order came from above." [He reads it back to you, delighted and frightened at once.] That\'s the story. That\'s the whole story. They\'ll hate it upstairs and they\'ll print it anyway.' : '"The Office declined to comment." [He sighs.] Then it\'s half a story, and the Report wins by default. You did what you could. Next time, ask harder.',
          choices: [{ text: 'It\'s yours.', end: true }],
          reward: { xp: 60, rep: { candor: 3 }, practice: 'persuasion' },
        },
      ],
    },
    {
      id: 'dauntless', faction: 'dauntless', title: 'The Flag on Addison',
      steps: [
        {
          who: { id: 'ch_kip', name: 'Kip Arroyo', sex: 'm', age: 20, faction: 'dauntless', title: 'Bored, and Proud of It', at: [320, -96], hours: [10, 23] },
          goal: 'Talk to Kip Arroyo by the Dauntless compound',
          text: 'There\'s a red flag on top of the water tower on Addison, out in the North Wards. Somebody put it up in my first year and nobody\'s brought it down since, because the old woman who lives under the tower throws things. Bring it back and you\'re a legend by supper. Don\'t, and you\'re not.',
          choices: [{ text: 'Consider it brought.', next: 1, say: 'Ha! The North Wards, the tower on Addison. Mind Nan. She has a good arm.' }],
        },
        {
          who: { id: 'ch_nan', name: 'Old Nan Pryce', sex: 'f', age: 74, faction: 'factionless', title: 'Lives Under the Tower', at: [-40, -680], hours: [6, 23] },
          goal: 'Find the water tower on Addison, in the North Wards',
          text: '[A small, fierce woman sits on a crate under the tower, sorting nails.] You\'re after the flag. They always are. [She doesn\'t look up.] My grandson put that flag up. He went Dauntless and didn\'t come back to see it. Every fool who climbs for it, I throw a nail at. Well? Do you climb?',
          choices: [
            { text: 'No. Tell me about your grandson instead.', next: 2, set: 'ch_dau_listen', rep: { factionless: 4 }, say: '[She talks for a long while. When you leave, she presses a single bent nail into your hand.] Give that to whoever sent you. Tell him the flag stays.' },
            { text: 'I climb. [Take the flag.]', next: 2, set: 'ch_dau_flag', rep: { dauntless: 3, factionless: -3 }, say: '[A nail pings off the ladder beside your hand all the way up. At the top the wind takes your breath. When you come down she\'s gone inside.]' },
          ],
        },
        {
          who: 'ch_kip',
          goal: 'Go back to Kip Arroyo',
          text: (F) => F('ch_dau_flag') ? '[He grabs the flag and waves it over his head, yelling.] LEGEND! [Then, quieter, turning it over:] There\'s a name sewn on the back. Huh. I knew him. He was in my year. [He stops waving it.]' : 'A nail? You went all the way out there and came back with a nail? [You tell him about the grandson. He goes quiet.] I knew him. He was in my year. [He puts the nail in his pocket and doesn\'t joke about it again.]',
          choices: [{ text: 'Yeah.', end: true }],
          reward: { xp: 60, rep: { dauntless: 3 }, practice: 'athletics' },
        },
      ],
    },
    {
      id: 'amity', faction: 'amity', title: 'Heavy Crates',
      steps: [
        {
          who: { id: 'ch_juniper', name: 'Juniper Oakes', sex: 'f', age: 29, faction: 'amity', title: 'Drives the Farm Truck', at: [-690, 282], hours: [6, 19] },
          goal: 'Talk to Juniper Oakes by the Amity truck',
          text: 'Silly thing, really. The crates for the ration depot — the apple crates — they\'re heavier than apples. I lift them every day, I know what apples weigh. I don\'t want to make trouble. I just want to know what I\'m carrying, so I can sing about it properly.',
          choices: [{ text: 'I\'ll ask at the depot.', next: 1, say: 'Oh, would you? The man who signs for them is Benedek. He\'s kind. He looks tired.' }],
        },
        {
          who: { id: 'ch_benedek', name: 'Benedek Szabo', sex: 'm', age: 47, faction: 'abnegation', title: 'Signs for the Depot\'s Deliveries', at: [-198, -140], hours: [7, 18] },
          goal: 'Find Benedek Szabo at the ration depot on Grand Ave',
          text: '[He looks up from a ledger with the look of a man who has been waiting for this question.] The crates are apples. And under the apples, in every fourth crate, a box from the Erudite dispensary, addressed to the depot\'s cellar, which I don\'t have a key to. I sign. I don\'t open. I\'ve been told not to open.',
          choices: [
            { text: 'Show me the manifest.', next: 2, set: 'ch_ami_manifest', rep: { abnegation: -1 }, say: '[He turns the ledger round. "Supplementary: 12 units. Code 33." That\'s all it says. He turns it back.] I didn\'t show you that.' },
            { text: 'Then don\'t open them. I won\'t ask again.', next: 2, set: 'ch_ami_leave', rep: { abnegation: 2 }, say: '[He lets out a breath.] Thank you. Tell her they\'re apples. Mostly.' },
          ],
        },
        {
          who: 'ch_juniper',
          goal: 'Go back to Juniper Oakes',
          text: (F) => F('ch_ami_manifest') ? 'Code thirty-three. [She repeats it, frowning, the way you\'d hold something that might be sharp.] That\'s not a song. I\'ll carry them. But I\'ll count them now. And if anyone asks, someone should know what they are.' : 'Apples, mostly. [She smiles, but it doesn\'t quite reach.] Mostly is a funny word to put in front of apples. I\'ll stop lifting the heavy ones, then. Somebody else can.',
          choices: [{ text: 'Take care, Juniper.', end: true }],
          reward: { xp: 60, rep: { amity: 4 }, practice: 'empathy', clue: true },
        },
      ],
    },
  ];

  // friends: someone you keep running into, over three days. Each meeting on a later day than the last;
  // what you say decides what they become to you
  const FRIENDS = [
    {
      id: 'f_lena', faction: 'abnegation', title: 'Lena Vos', friend: 'An Abnegation volunteer at the bread line, who wonders what she would have chosen.',
      steps: [
        {
          who: { id: 'fr_lena', name: 'Lena Vos', sex: 'f', age: 19, faction: 'abnegation', title: 'Bread Line Volunteer', at: [-262, -70], hours: [10, 17] },
          goal: 'Meet Lena Vos at the bread line on the grey street',
          text: '[She hands a loaf to a factionless man and watches him go.] Do you ever think about the other bowl? Not the one you chose. One of the others. I think about it every time I hand someone bread. I would have been good at something else. I don\'t know what. That\'s the part that keeps me up.',
          choices: [
            { text: 'You\'d have been good at anything. You still could be.', next: 1, rel: 8, say: '[She flushes.] That\'s not a thing we\'re supposed to want to hear. Come back another day. I\'ll pretend I didn\'t like it.' },
            { text: 'You\'re good at this. That counts.', next: 1, rel: 5, say: 'Maybe it does. Come by again. Nobody here asks me questions.' },
          ],
        },
        {
          who: 'fr_lena', later: true,
          goal: 'See Lena again (another day)',
          text: 'I tried something. [She shows you her hands: chalk dust.] I drew a map of the street from memory, on the back of a ration card. It was terrible. I loved doing it. Is that selfish? You can tell me. I\'d rather hear it from you.',
          choices: [
            { text: 'It\'s not selfish to make something. Keep drawing.', next: 2, rel: 10, say: '[She laughs, and covers it with her hand.] All right. All right. Next time I\'ll draw you.' },
            { text: 'Be careful who sees them.', next: 2, rel: 4, say: '[She nods, sobered.] I know. I know. Thank you for saying it kindly.' },
          ],
        },
        {
          who: 'fr_lena', later: true,
          goal: 'Lena has something for you (another day)',
          text: '[She presses a folded card into your hand: a drawing of you, not very good, very careful.] There. Now there\'s one thing in the world I made just because I wanted to. I\'m keeping the bread line. But I\'m keeping this too.',
          choices: [{ text: 'I\'ll keep it safe.', end: true, rel: 10 }],
          reward: { xp: 50, rep: { abnegation: 2 }, practice: 'empathy' },
        },
      ],
    },
    {
      id: 'f_rafe', faction: 'erudite', title: 'Rafe Calloway', friend: 'An Erudite archivist with a forbidden love of old maps.',
      steps: [
        {
          who: { id: 'fr_rafe', name: 'Rafe Calloway', sex: 'm', age: 27, faction: 'erudite', title: 'Archivist', at: [300, 286], hours: [9, 18] },
          goal: 'Meet Rafe Calloway by Erudite Headquarters',
          text: '[He is holding a map up to the light, very carefully.] Look at this. A bus route. Forty stops, all over the city, out past where the Fence is now. Nobody in the archive will tell me when it was drawn. I think they don\'t know. I think that frightens them more than they say.',
          choices: [
            { text: 'Show me where the route goes.', next: 1, rel: 8, say: '[He traces it for you, stop by stop, and forgets you\'re there for a while.] Come back. I find more of these than anyone wants me to.' },
            { text: 'Maybe some things are better not knowing.', next: 1, rel: 2, say: 'Spoken like a member of the Directorate. [He smiles to show he\'s joking. Mostly.] Come back anyway.' },
          ],
        },
        {
          who: 'fr_rafe', later: true,
          goal: 'See Rafe again (another day)',
          text: 'Someone took the bus map from my desk. Signed out "for review." [He keeps his voice level.] I have a copy. I made a copy the first day. I\'ve never done anything like that before. I feel sick and I feel wonderful.',
          choices: [
            { text: 'Give the copy to Ned Calder. He keeps things nobody else will.', next: 2, rel: 10, say: '[He stares at you, then laughs.] A factionless junk collector as the city\'s real archive. That is either very wise or very funny. Both, probably.' },
            { text: 'Burn it. Don\'t let them find it on you.', next: 2, rel: 3, say: '[He goes pale, then nods.] You\'re right. You\'re right. I hate that you\'re right.' },
          ],
        },
        {
          who: 'fr_rafe', later: true,
          goal: 'Rafe wants to see you (another day)',
          text: 'I\'ve started a list. Not of people. Of things the city used to know and doesn\'t. Every week, one more line. [He taps his temple.] Kept here. They can sign out my desk. Not this.',
          choices: [{ text: 'Put me down for a line.', end: true, rel: 10 }],
          reward: { xp: 50, rep: { erudite: 2 }, practice: 'logic' },
        },
      ],
    },
    {
      id: 'f_saskia', faction: 'candor', title: 'Saskia Moreau', friend: 'A Candor debater who cannot lie, and sometimes wishes she could.',
      steps: [
        {
          who: { id: 'fr_saskia', name: 'Saskia Moreau', sex: 'f', age: 22, faction: 'candor', title: 'Debater', at: [-140, 270], hours: [11, 20] },
          goal: 'Meet Saskia Moreau by the Merciless Mart',
          text: 'My friend asked me if her new coat suited her. It does not. It makes her look like a wet umbrella. I said so. She hasn\'t spoken to me in four days. [She frowns.] Candor says the truth is a kindness. Nobody told me what to do when it isn\'t.',
          choices: [
            { text: 'You could have said what you did like about it.', next: 1, rel: 8, say: '[She thinks about that for a long moment.] That\'s... still true. That\'s allowed. Why did nobody ever say that\'s allowed?' },
            { text: 'Some people want the truth. Find them.', next: 1, rel: 5, say: 'You want the truth? Good. You have terrible posture. [She grins.] See? Friends already.' },
          ],
        },
        {
          who: 'fr_saskia', later: true,
          goal: 'See Saskia again (another day)',
          text: 'I tried your trick. I told her the colour was good on her. It was. She cried and hugged me. [She looks baffled.] I didn\'t lie. I chose. I\'ve never chosen before. It felt like lying, and it wasn\'t. Am I still Candor?',
          choices: [
            { text: 'Candor\'s about not lying, not about saying everything.', next: 2, rel: 10, say: '[She writes that down. Actually writes it, on her arm.] I\'m going to argue that in front of the whole hall, and I\'m going to win.' },
            { text: 'Does it matter what you are, if you\'re kind?', next: 2, rel: 6, say: 'That\'s a very un-Candor question. [Pause.] I\'ll think about it. Honestly.' },
          ],
        },
        {
          who: 'fr_saskia', later: true,
          goal: 'Saskia won something (another day)',
          text: 'I won the hall debate. Motion: "the truth need not be all of the truth to be true." They gave me a ribbon and two of the elders won\'t look at me. [She pins the ribbon on your collar.] Half of that is yours. The better half.',
          choices: [{ text: 'You did it yourself.', end: true, rel: 10 }],
          reward: { xp: 50, rep: { candor: 2 }, practice: 'persuasion' },
        },
      ],
    },
    {
      id: 'f_bram', faction: 'dauntless', title: 'Bram Okonkwo', friend: 'A Dauntless guard who walks the Fence and wonders what is past it.',
      steps: [
        {
          who: { id: 'fr_bram', name: 'Bram Okonkwo', sex: 'm', age: 24, faction: 'dauntless', title: 'Fence Guard, Off Shift', at: [340, -84], hours: [12, 23] },
          goal: 'Meet Bram Okonkwo by the Dauntless compound',
          text: 'Six months on the Fence. You know what you see from up there? Grass. Miles of it. Nothing out there trying to get in. [He shrugs.] So I started asking who the guns are for. Turns out that\'s not a question you ask out loud.',
          choices: [
            { text: 'Ask it to me. I won\'t tell.', next: 1, rel: 8, say: '[He looks at you a long time.] Another day. Somewhere quieter. You\'re all right.' },
            { text: 'Maybe the grass is what they\'re afraid of.', next: 1, rel: 5, say: '[He laughs, short.] Maybe. Come find me. I like people who say weird things.' },
          ],
        },
        {
          who: 'fr_bram', later: true,
          goal: 'See Bram again (another day)',
          text: 'Last night a light went on out past the Fence. One light, far off, for an hour. Then off. I wrote it in the log. This morning the page was gone. [He keeps his voice down.] I\'m not crazy. Tell me I\'m not crazy.',
          choices: [
            { text: 'You\'re not. Keep your own log. Somewhere they won\'t look.', next: 2, rel: 10, say: '[He breathes out.] Yeah. Yeah. Thanks. I needed one person to say it.' },
            { text: 'Drop it, Bram. Pages that vanish take people with them.', next: 2, rel: 4, say: '[He nods slowly.] You\'re probably right. That\'s the worst part.' },
          ],
        },
        {
          who: 'fr_bram', later: true,
          goal: 'Bram saw it again (another day)',
          text: 'It came back. The light. Two of them this time. [He grins, wild and young.] Someone\'s out there. Someone\'s living out there. Whatever they tell us — the world didn\'t end at the wall. I just wanted to tell somebody who\'d believe me.',
          choices: [{ text: 'I believe you.', end: true, rel: 10 }],
          reward: { xp: 50, rep: { dauntless: 2 }, practice: 'athletics' },
        },
      ],
    },
    {
      id: 'f_fennel', faction: 'amity', title: 'Fennel Brooks', friend: 'A boy off the Amity truck who would rather stay in the city.',
      steps: [
        {
          who: { id: 'fr_fennel', name: 'Fennel Brooks', sex: 'm', age: 17, faction: 'amity', title: 'Rides the Farm Truck', at: [-680, 290], hours: [8, 18] },
          goal: 'Meet Fennel Brooks by the Amity truck',
          text: '[He is staring down Madison Street at the towers.] Everyone at home is so... nice. All the time. Here people shout and argue and run for trains. I love it. Is that terrible? I think I\'m supposed to find it frightening.',
          choices: [
            { text: 'It\'s not terrible. The city\'s worth loving.', next: 1, rel: 8, say: '[His face lights up.] Next time I\'m in, show me something? Anything. A street I\'ve never seen.' },
            { text: 'Be careful. It\'s not as kind as it looks.', next: 1, rel: 5, say: 'Nothing is. [He smiles anyway.] Next time, then.' },
          ],
        },
        {
          who: 'fr_fennel', later: true,
          goal: 'See Fennel again (another day)',
          text: 'I asked the elders if I could do my service in the city. Work the depot, or the printers. They said "we\'ll see," which in Amity means no, with a hug. [He kicks the truck\'s tyre gently.] Is it worth a fight, to want something?',
          choices: [
            { text: 'Ask again. Ask every season. Wanting things isn\'t a fight.', next: 2, rel: 10, say: '[He nods, determined.] Every season. They\'ll get tired of hugging me.' },
            { text: 'Maybe the farm needs you more.', next: 2, rel: 4, say: '[His shoulders drop a little.] Maybe. Probably. I\'ll still come in on the truck.' },
          ],
        },
        {
          who: 'fr_fennel', later: true,
          goal: 'Fennel has news (another day)',
          text: 'They said yes! One season. The ration depot, Thursdays to Sundays. [He holds out an apple, the best one, clearly chosen.] For the first person in the city who said I could.',
          choices: [{ text: 'Welcome to the city, Fennel.', end: true, rel: 10 }],
          reward: { xp: 50, rep: { amity: 2 }, practice: 'empathy' },
        },
      ],
    },
  ];

  DV.ChainData = { CHAINS: CHAINS.concat(FRIENDS) };
})();
