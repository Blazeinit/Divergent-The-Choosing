/* ==========================================================================
   OATHBOUND — pastimes (data): the unsworn ring in the ruins, the Teller
   tribunal's statement cases, and Lumen's problem board. Original to this
   game: every name, case and puzzle.
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;

  /* ---------------- the ring: a chalk square on a lot behind Gaines' Repairs ---------------- */
  const BOUTS = {
    bookie: {
      id: 'moss_okafor', name: 'Moss Okafor', age: 44, sex: 'm', faction: 'factionless', title: 'Runs the Ring',
      personality: 'Big, slow-spoken, keeps the book in his head; fair to a fault because the ring only works if it is.',
      at: [-226, 372], // (rough: placed by the ring)
      greet: ['A fight? You? Well, the ring doesn\'t ask what you were born. Put your stake down and I\'ll find you somebody.', 'Back for more. Good. Who\'s next on the board…'],
      rules: 'Chalk square. You step out, you lose. You go down and stay down, you lose. You say "enough," you lose, and nobody here will think less of you for it. Winner takes the purse. I take nothing — the stakes buy bread for the lot. That\'s the deal.',
      lore: 'The Houses fight for rank. We fight because a man who can win a purse on a Thursday can feed four people till Sunday. Same punches. Different reasons.',
      closed: 'Not tonight. Not since the sweeps. The Order counts people on the lot now, and a crowd is a list waiting to be written. Come back when it\'s over. If it\'s ever over.',
      champion: 'That\'s the whole board. Nobody left to put in front of you but the ones you\'ve already put on the ground. Teague says you hit like you mean it. From Teague, that\'s a speech.',
    },
    // the board, in order: each must be beaten before the next will fight you
    ladder: [
      { id: 'pip', name: 'Pip Lawler', sex: 'm', age: 19, stake: 4, purse: 10, style: 'novice', stats: { strength: 4, agility: 6, resolve: 4, perception: 4, melee: 22 }, line: 'Pip. Quick feet, nothing behind them yet. Everybody starts with Pip.' },
      { id: 'dagny', name: 'Dagny Rourke', sex: 'f', age: 31, stake: 6, purse: 15, style: 'cautious', stats: { strength: 5, agility: 6, resolve: 7, perception: 6, melee: 34 }, line: 'Dagny. She waits. You\'ll want her to come to you. She won\'t.' },
      { id: 'brick', name: 'Hollis Mayhew', sex: 'm', age: 38, stake: 8, purse: 22, style: 'brawler', stats: { strength: 8, agility: 4, resolve: 7, perception: 4, melee: 40 }, line: 'Hollis. They call him Brick, and he\'s heard every joke. Don\'t stand where he can reach you.' },
      { id: 'sela', name: 'Sela Quist', sex: 'f', age: 23, stake: 12, purse: 32, style: 'boxer', stats: { strength: 6, agility: 8, resolve: 6, perception: 7, melee: 48 }, line: 'Sela. Cut from the Wardens in her first year, and she has never forgiven a single one of them. Fights like it.' },
      { id: 'teague', name: 'Old Teague', sex: 'm', age: 57, stake: 15, purse: 45, style: 'boxer', stats: { strength: 7, agility: 6, resolve: 9, perception: 9, melee: 58 }, line: 'Teague. He\'s been on this lot longer than the lot\'s been a lot. He sees it before you\'ve thought it.' },
    ],
    // what the crowd shouts
    crowd: ['Go on!', 'Hit him!', 'Get up! GET UP!', 'Again!', 'That\'s it!', 'Ohhh!', 'Mind the line!'],
  };

  /* ---------------- the Tellers: the tribunal's statement cases ---------------- */
  // one a day from the clerk on the Hall's steps; three statements, the facts on file, and one of the
  // three doesn't fit them. Pick it, and say why
  const CASES = {
    clerk: {
      id: 'iris_achterberg', name: 'Iris Achterberg', age: 36, sex: 'f', faction: 'candor', title: 'Clerk to the Tribunal',
      personality: 'Brisk, precise, faintly amused by everyone; reads three files at once and remembers all of them.',
      at: [-122, 284],
      greet: ['The tribunal has more statements than readers. You have eyes. Want a file?', 'Another file? Good. The pile doesn\'t shrink by looking at it.'],
      lore: 'The Tellers don\'t catch liars by being clever. We catch them by writing everything down and reading it again. A lie is a sentence that doesn\'t agree with the other sentences. That\'s all.',
      closed: 'The tribunal isn\'t sitting. Not under the Continuity order. Statements go to the Directorate now, and nobody reads them twice. Go home.',
      none: 'That\'s your file for today. Come back tomorrow; there will be another one, there always is.',
    },
    files: [
      {
        id: 'window', title: 'The Print-Shop Window',
        facts: 'The print shop\'s front window was broken at twenty to ten on the night of the 3rd. The weather office logs heavy rain from nine until ten that night. The glass was found inside the shop.',
        says: [
          ['Ora Pike, passer-by', 'I was walking home at twenty to ten, dry as a bone, and I saw a boy throw a stone from across the street. I\'d know him again.'],
          ['Del Cruz, lives upstairs', 'I heard it go from my flat. I didn\'t go down; it was pouring, and it was dark, and it wasn\'t my window.'],
          ['Sam Ferro, owner', 'I locked up at nine, like always. The next morning the glass was all over my counter.'],
        ],
        liar: 0, why: 'Ora says she walked home dry at twenty to ten — in the middle of an hour of heavy rain. She wasn\'t out in it. Whatever she saw, she didn\'t see it from the street.',
      },
      {
        id: 'ledger', title: 'The Missing Ledger',
        facts: 'The stores ledger is kept in a locked drawer. Two keys: the clerk\'s, and the supervisor\'s. The truck log shows the supervisor rode out to the Tillers farm on Thursday at six in the morning and back at eight at night. On Friday the drawer was locked and the ledger gone.',
        says: [
          ['Hana Voss, clerk', 'I opened the drawer at noon on Thursday. The ledger was there. I locked it again after.'],
          ['Leo Brand, supervisor', 'I never lent my key. I was out on the farms all day Thursday, ask the driver.'],
          ['Jem Okoro, porter', 'I saw Mr. Brand at that drawer on Thursday afternoon, plain as you.'],
        ],
        liar: 2, why: 'Jem puts Brand at the drawer on Thursday afternoon. The truck log puts Brand on the farms from six till eight. Somebody was at the drawer — it wasn\'t Brand.',
      },
      {
        id: 'line', title: 'The Morning Train',
        facts: 'A notice went up at every Circle Line entrance on Sunday: the line closed Monday morning, six to noon, for repairs. The gates were chained; repair crews confirm nobody passed.',
        says: [
          ['Pell Ruiz', 'I rode the Circle Line to work on Monday morning, same as every day. Nothing odd about it.'],
          ['Ada Moll', 'I walked on Monday. The gates were chained. I was late and I said so.'],
          ['Fen Ulric', 'There was a notice up on Sunday. I read it and set off early on Monday.'],
        ],
        liar: 0, why: 'The line was shut and chained all Monday morning. Pell can\'t have ridden it to work. So where was Pell on Monday morning, and why does Pell need us to think otherwise?',
      },
      {
        id: 'bread', title: 'The Bread Count',
        facts: 'One hundred and twenty loaves were baked that morning and handed out that afternoon by three volunteers, forty each. The names on their lists add up to one hundred and seventeen.',
        says: [
          ['Ruth A., volunteer', 'I handed out all forty of mine and wrote down every name. Forty names.'],
          ['Gideon P., volunteer', 'I gave out thirty-seven. Three had gone stale; I threw them away.'],
          ['Marta L., volunteer', 'Forty given, forty names on my list. You can count them.'],
        ],
        liar: 1, why: 'The bread was baked that morning and given out that afternoon. Nothing goes stale in six hours. Gideon gave three loaves to someone he couldn\'t write down. [The tribunal clerk adds, in pencil: to an unsworn family at the end of the row. Recommend no further action.]',
      },
      {
        id: 'bar', title: 'The Fight at the Bar',
        facts: 'There was a fight in the bar on Kiln Street at ten past eleven. The power company\'s record shows the whole block cut off from eleven until dawn for the Order\'s works. The bar has no lamps of its own.',
        says: [
          ['Rory Fitch, barman', 'When the lights went out at eleven everyone started shouting. Then someone swung. I couldn\'t see who.'],
          ['Tamsin Lowe, drinker', 'I saw it clear as day by the sign over the bar. Cole threw the first punch, no question.'],
          ['Cole Barre, accused', 'It was pitch black. Somebody shoved me and I shoved back. That\'s all.'],
        ],
        liar: 1, why: 'Tamsin saw it "clear as day by the sign over the bar" — with the block\'s power off and no lamps in the place. She didn\'t see it. She decided it.',
      },
      {
        id: 'seal', title: 'The Tribunal\'s Seal',
        facts: 'The tribunal changed its seal on Monday: the new one has a ring round the scales. Every letter sealed from Monday on carries it. A letter "sealed on Tuesday morning" arrived bearing the old seal.',
        says: [
          ['Odile Gray, junior clerk', 'I sealed it myself on Tuesday morning and gave it to the runner.'],
          ['Ben Tal, runner', 'I took it from the desk at noon on Tuesday and carried it straight there.'],
          ['Mira Sand, recipient', 'It came on Tuesday afternoon. The wax was whole when I opened it.'],
        ],
        liar: 0, why: 'Anything sealed on Tuesday would have the new seal, with the ring. This one has the old. Odile sealed it before Monday — or someone else did, with a seal they shouldn\'t still have.',
      },
    ],
  };

  /* ---------------- Lumen: the problem board on the steps ---------------- */
  const PUZZLES = {
    fellow: {
      id: 'ansel_brightwater', name: 'Ansel Brightwater', age: 24, sex: 'm', faction: 'erudite', title: 'Junior Fellow, the Problem Board',
      personality: 'Earnest, delighted by anyone who tries, quietly hopeless at hiding it when they get it wrong.',
      at: [284, 300],
      greet: ['The problem board! One a day, open to anyone. The prize is a pencil and five scrip, and the respect of a junior fellow, which you may value as you like.', 'Today\'s problem is up. Take your time. Thinking is not a race. Although, statistically, the people who answer fast…'],
      lore: 'The board was the Directorate\'s idea: put a problem on the steps, and see who stops. You learn a great deal about a city by who stops.',
      none: 'You\'ve had today\'s. Tomorrow\'s goes up at eight.',
    },
    list: [
      { id: 'seq', q: 'The board reads: 2, 6, 12, 20, 30, … What comes next?', a: ['42', '40', '36', '44'], right: 0, why: 'The gaps go up by two each time: 4, 6, 8, 10 — so the next gap is 12, and 30 + 12 = 42. (They\'re n times n plus one.)' },
      { id: 'coins', q: 'Nine coins, one heavier than the rest, and a balance. What is the fewest weighings that always finds it?', a: ['Two', 'Three', 'Four', 'One'], right: 0, why: 'Three against three. If they balance, it\'s in the three left over; if not, it\'s in the heavier pan. Then one against one from that three, the same way. Two weighings.' },
      { id: 'liars', q: 'Three novices. A says "B is lying." B says "C is lying." C says "A and B are both lying." Who is telling the truth?', a: ['Only B', 'Only A', 'Only C', 'A and C'], right: 0, why: 'If C were truthful, A and B both lie — but then A\'s "B is lying" is false, so B is truthful. Contradiction: C lies. So A and B aren\'t both lying, and B\'s "C is lying" is true. Then A, saying B lies, is lying. Only B.' },
      { id: 'clock', q: 'At half past three, what is the angle between the hour hand and the minute hand?', a: ['75 degrees', '90 degrees', '60 degrees', '105 degrees'], right: 0, why: 'The minute hand is on the six: 180 degrees. The hour hand is halfway from three to four: 90 + 15 = 105. The difference is 75.' },
      { id: 'socks', q: 'A drawer in the dark holds ten grey socks and ten black. How many must you take out to be sure of a pair?', a: ['Three', 'Eleven', 'Two', 'Twenty-one'], right: 0, why: 'Two colours. With three socks, two of them must match. (You asked for a pair, not a grey pair.)' },
      { id: 'copy', q: 'Five clerks copy five reports in five minutes. How long do a hundred clerks take to copy a hundred reports?', a: ['Five minutes', 'A hundred minutes', 'Twenty minutes', 'One minute'], right: 0, why: 'Each clerk copies one report in five minutes. A hundred clerks, a hundred reports: still five minutes.' },
      { id: 'ages', q: 'A mother is thirty years older than her son. In five years she will be three times his age. How old is the son now?', a: ['Ten', 'Fifteen', 'Five', 'Twelve'], right: 0, why: 'In five years: son s + 5, mother s + 35. s + 35 = 3(s + 5) gives 2s = 20, so s = 10.' },
    ],
  };

  DV.PastimeData = { BOUTS, CASES, PUZZLES };
})();
