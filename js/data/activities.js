/* ==========================================================================
   DIVERGENT — the city's own things to do (data): street runs, relics of the
   old city, the people who deal in them, and the night work that only exists
   once the Order starts sweeping the grey street (Act III).
   Places are rough: js/game/activities.js puts each on the nearest pavement.
   Every line here is original to this game.
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;

  /* ---------------- street runs: chalk arrows on a lamp post, a line through the streets ---------------- */
  // pts: the start (and the finish, if it comes back) then the checkpoints, in order
  const RUNS = [
    { id: 'hub_loop', title: 'The Hub Loop', sector: 'Downtown', pts: [[98, 352], [150, 340], [164, 404], [110, 430], [62, 400], [98, 352]],
      chalk: 'HUB LOOP — touch every lamp with a ribbon on it. Fastest this month: B.R.' },
    { id: 'grey_mile', title: 'The Grey Mile', sector: 'Abnegation', pts: [[-300, -40], [-300, -120], [-240, -126], [-236, -44], [-300, -40]],
      chalk: 'GREY MILE. Run it quiet. They\'re asleep by nine.' },
    { id: 'lakefront', title: 'The Lakefront', sector: 'The Pier', pts: [[430, 84], [404, 148], [362, 92], [398, 22], [430, 84]],
      chalk: 'LAKEFRONT — mind the boards. Nobody\'s fixing them.' },
    { id: 'under_tracks', title: 'Under the Tracks', sector: 'Dauntless', pts: [[330, -80], [362, -138], [300, -162], [276, -92], [330, -80]],
      chalk: 'UNDER THE TRACKS. If the train\'s overhead, you\'re slow.' },
  ];

  /* ---------------- relics of the old city ---------------- */
  // each is somewhere along a pavement near (x, z); the note is what the Codex keeps
  const RELICS = [
    { id: 'token', name: 'a transit token', at: [60, 122], note: 'Brass, with a hole through the middle, good for one fare on a line nobody alive has ridden. Someone wore it on a string until the string went.' },
    { id: 'pennant', name: 'a felt pennant', at: [150, 300], note: 'A ball team\'s pennant, the felt faded to the colour of weak tea and the name rubbed off. Whoever hung it up cheered for something every week.' },
    { id: 'keytag', name: 'a hotel key tag', at: [190, 232], note: 'Green plastic, ROOM 1208 stamped into it. The hotel is a shell of floors with the windows out. Somebody once stayed the night here because they were passing through.' },
    { id: 'record', name: 'a gramophone record', at: [284, 290], note: 'Black vinyl in a split card sleeve. There is no machine in the city that will play it, and the Erudite who could build one say there are better uses for the time.' },
    { id: 'plate', name: 'a car\'s number plate', at: [-128, 280], note: 'Letters and numbers on a blue band, bolted to nothing. Every car in the old city had one, so the city could tell them apart. There used to be that many.' },
    { id: 'glove', name: 'a ball glove', at: [-200, 300], note: 'Leather, cracked, shaped to a hand bigger than yours. The lacing still holds. Somebody oiled it every spring.' },
    { id: 'phone', name: 'a pocket telephone', at: [-300, 350], note: 'Glass and metal, the size of a palm, the glass crazed. No battery, no wires, nothing inside anyone can read. They say everybody carried one and never looked up.' },
    { id: 'menu', name: 'a diner menu', at: [-231, 352], note: 'Laminated card: eggs any style, pie by the slice, coffee with refills. The prices are in a money nobody uses. The coffee, apparently, never ran out.' },
    { id: 'badge', name: 'a school badge', at: [-350, 210], note: 'A lamp over an open book, and a motto in a language only the Erudite still read. The school had no factions in it. Just children, all together, every day.' },
    { id: 'stub', name: 'a concert ticket stub', at: [-300, -62], note: 'Admit one, row K. The hall on the ticket is where the factionless sleep now, under the balconies. The band\'s name is a joke you don\'t get.' },
    { id: 'globe', name: 'a snow globe', at: [-250, -150], note: 'The skyline under glass, every tower in it lit. Shake it and it snows on a city that had all its lights on at once, all night.' },
    { id: 'compass', name: 'a brass compass', at: [-100, -100], note: 'The needle still swings to north. Of everything here, the one thing still doing exactly what it was made to do.' },
    { id: 'coin', name: 'an old coin', at: [0, -200], note: 'A stranger\'s head in profile on one side and a building with columns on the other. Somebody whose face was on money. Nobody remembers who.' },
    { id: 'map', name: 'a folded street map', at: [100, -150], note: 'The city, printed in four colours, with no Fence on it. The roads run off the edge of the paper and keep going. Fold it back up carefully. It doesn\'t want to.' },
    { id: 'camera', name: 'a camera with film in it', at: [208, -380], note: 'Twenty-four pictures, the counter says, all taken, none ever seen. Whatever somebody thought was worth keeping is still in there, in the dark.' },
    { id: 'sign', name: 'an enamel street sign', at: [330, -100], note: 'A street name, white on blue, for a street that has been renamed twice since and is called by neither name now. The Dauntless use the back as a target.' },
    { id: 'bottle', name: 'an embossed glass bottle', at: [400, -30], note: 'Pale green glass with a name moulded into it, for a drink that tasted of something you\'ll never know. The Amity grow nothing that would make it.' },
    { id: 'libcard', name: 'a library card', at: [430, 90], note: 'Stamped with a due date in a year nobody counts from any more. Whoever had it brought every book back on time.' },
    { id: 'watch', name: 'a wristwatch', at: [300, 150], note: 'Stopped at ten past two. Wind it and it ticks for a minute, sure of itself, then stops at ten past two again.' },
    { id: 'spaceman', name: 'a toy spaceman', at: [244, 300], note: 'Plastic, white, a helmet with a gold visor, one arm up as if waving from very far away. People once meant to go past the sky. Now nobody goes past the Fence.' },
  ];

  // Ned Calder buys them: factionless, by Gaines' Repairs in the ruins, a tray of old things on a crate
  const NED = {
    id: 'ned_calder', name: 'Ned Calder', age: 63, sex: 'm', faction: 'factionless', title: 'Collector of Old Things', at: [-237, 361, -Math.PI / 2],
    personality: 'Talks to the relics more than to people; knows the old street names; never asks where you found anything.',
    greet: ['Old things? I buy old things. Not junk. Old. There\'s a difference and I\'ll tell you what it is.', 'Back again. Show me what the city gave up this time.'],
    // what he pays: a little more the more of a set you bring him
    price: (n) => 4 + Math.min(8, Math.floor(n / 3)),
    lore: 'Before the Fence there were twenty million things in this city that nobody needed and everybody kept. The factions threw them out. I keep them. Somebody should remember we used to be careless. It was the best thing about us.',
    done: 'Twenty. All of it, more or less, what a city keeps when nobody\'s told it what to keep. Here. The map\'s yours. Look how far the roads go.',
  };

  /* ---------------- the night work (Act III: once the Order starts sweeping) ---------------- */
  // Hester Quaile: Abnegation, a widow on California Avenue, who knows which doors have someone behind them
  const HESTER = {
    id: 'hester_quaile', name: 'Hester Quaile', age: 58, sex: 'f', faction: 'abnegation', title: 'Widow, California Avenue', at: [-303, -36, Math.PI / 2],
    personality: 'Quiet, exact, never in a hurry, never wastes a word or a minute; prays without moving her lips.',
    before: [
      'There\'s nothing for you to carry for me, and I pray there never will be. Go home before nine.',
      'You keep coming by. That\'s kind. Go home. If the day comes when I need a pair of quick feet, I\'ll know where to look.',
    ],
    greet: 'You came. Good. Keep your voice down. The drones listen for voices more than for feet.',
    brief: 'Three doors on the grey street have people behind them the Order wants. Medicine for one, bread for one, a letter for the last. After nine, when the street is empty. Don\'t knock. Leave it on the step and keep walking. If a drone puts its light on you, don\'t run. Running is what they look for.',
    thanks: ['All three. They\'ll eat tonight and take their pills and read the letter twice. You\'ll never meet them, and that\'s how it should be.', 'Thank you. Go home a different way than you came.'],
    lore: 'We were taught that the self is a thing to set down. I always thought that meant you set it down for someone. Tonight it does.',
    drops: [
      { what: 'the medicine', to: [-300, -72], house: 'the Lindqvist house (the boy with the cough)' },
      { what: 'the bread', to: [-262, -112], house: 'the Mbeki house (four children, no ration card since Tuesday)' },
      { what: 'the letter', to: [-332, -104], house: 'the Fairley house (the husband taken on the first night)' },
    ],
  };

  // the Office's drone masts: a pole, a charging cradle, a blue light; from Act III, you can cut the feed
  const MASTS = [
    { id: 'm_station', at: [214, -372], where: 'by the Order Station' },
    { id: 'm_grey', at: [-282, -76], where: 'on the grey street' },
    { id: 'm_hub', at: [116, 330], where: 'downtown, by the Hub' },
    { id: 'm_mart', at: [-128, 262], where: 'across from the Merciless Mart' },
    { id: 'm_tracks', at: [334, -104], where: 'under the tracks' },
  ];

  /* ---------------- the snatch: a thief, a bag, a choice ---------------- */
  const SNATCH = {
    cry: ['Stop him! My bag!', 'Hey! HEY! That\'s mine!', 'Somebody stop him!', 'My bag — he took my bag!'],
    run: ['Out of the way!', 'Move!', 'Not today!'],
    caught: ['All right! All right. Take it.', 'Fine. Fine! Don\'t hit me.', 'Here. Here, take it, it\'s nothing in it anyway.'],
    plea: 'I haven\'t eaten since yesterday. There\'s bread money in it, that\'s all. You\'ve got a faction. You eat every day.',
    gone: ['Gone. Of course he\'s gone.', 'Never mind. It\'s only things.'],
    back: { abnegation: 'Thank you. Truly. There\'s a letter in it I would have been sorry to lose.', erudite: 'Thank you. My notes are in there — three months of them. Here, for your trouble.', candor: 'You actually caught him? Good for you. I mean it. Here.', amity: 'Oh, thank you! Here — take this, please, it\'s the least I can do.', dauntless: 'Huh. Fast. Thanks.' },
    tip: { abnegation: 0, erudite: 6, candor: 5, amity: 4, dauntless: 3 },
  };

  DV.ActivityData = { RUNS, RELICS, NED, HESTER, MASTS, SNATCH };
})();
