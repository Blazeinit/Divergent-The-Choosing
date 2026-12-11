/* ==========================================================================
   OATHBOUND — the papers (pure data)
   Two papers come out every morning. THE ACUMEN REPORT is the Directorate's:
   measured, reasonable, and every day a little further against the Temperance
   council. VERACITY DAILY prints what the Report leaves out, and argues
   with everyone. One issue of each per story day (Day 1 is Reading Day,
   Day 2 Oathday, 3–6 the first week, 7–13 the Chalk Year); after that
   the late editions come round again.

   You read them out of the newspaper boxes on the city's pavements and off
   the noticeboards (js/game/news.js); every issue you read is kept in the
   Codex under Documents, and the city's people talk about today's (topics).
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;

  const REPORT_HEAD = 'THE ACUMEN REPORT\nPublished by the Directorate of Public Information · What is measured can be mended\n\n';
  const DAILY_HEAD = 'VERACITY DAILY\nPrinted at Register Hall · If it isn\'t true, it isn\'t news\n\n';

  // the Acumen Report: [headline, body]
  const report = {
    1: ['THE QUEUE',
      'This morning our volunteers stood with a stopwatch at the ration window in Sector 4. The average wait was forty-one minutes. The longest was an hour and twelve. Two people fainted; both were helped, kindly, by Temperance volunteers who had no chairs to offer them.\n\n' +
      'We do not doubt the kindness. We doubt the method. The council has never once published how long its queues are, how much its parcels weigh, or how many of them run short by the afternoon. It does not measure, so it cannot mend.\n\n' +
      'A city of this size deserves better than good intentions. We will stand at the window again tomorrow.\n\n— for the Directorate, O. Vance'],
    2: ['THE CHILDREN VOTE WITH THEIR FEET',
      'Today the city\'s sixteen-year-olds choose. Last year, one in five raised in Temperance chose another House. No other House loses so many of its own.\n\n' +
      'We make no accusation. We simply note that the House which governs fifty seats of the council cannot persuade its own children to stay at its table. Children are honest about what they want. The council might ask what they are leaving.\n\n' +
      'To every novice, whichever bowl you bleed into: welcome to the rest of your life. Read everything.'],
    3: ['WHERE DO THE APPLES GO?',
      'On Monday the Concord trucks brought forty-two crates of apples through the Wall gate. The Steadfast guard counted them in. On Tuesday the Acumen canteens received three.\n\n' +
      'We are told the rest went to the unsworn kitchens and to "those in need". We are not told who decided who was in need, or why the decision is never written down. The council keeps no ledger it is willing to show us.\n\n' +
      'We do not accuse anyone of taking fruit. We ask for a ledger. A House with nothing to hide has nothing to lose by keeping one.'],
    4: ['A HOUSE WITH THE CURTAINS DRAWN',
      'Neighbours of Councillor Aaron Hayes have told this paper of raised voices behind his door, late, more than once, and of a child in the household who "flinches when the door goes".\n\n' +
      'We print this with no pleasure. We print it because the council will not investigate itself, and because a man who governs the city ought to be able to show that he governs his own house gently.\n\n' +
      'Councillor Hayes did not answer our letter. Temperance does not answer letters about itself; it says that would be self-regard. It is a convenient virtue.'],
    5: ['FIFTY CHAIRS',
      'There are fifty chairs in the council chamber at the Hub, and fifty Temperance sit in them. The other four Houses may send a representative to speak. None of them may vote.\n\n' +
      'The founders gave the council to the selfless because they believed the selfless could not want power. It is time to say plainly what a century has shown: not wanting a thing is no qualification for doing it well.\n\n' +
      'We propose nothing radical. Only this: that those who are governed should choose those who govern them. Every other city in history that lasted did.'],
    6: ['THE COST OF KINDNESS',
      'The unsworn kitchens fed 2,140 people yesterday. The food came from the city\'s common stores — that is, from you. Not one of the people fed works for the city in any recorded capacity.\n\n' +
      'Temperance calls this charity. Charity given with somebody else\'s bread has another name. We do not ask that the hungry go hungry. We ask that help be measured, earned where it can be, and accounted for where it cannot.\n\n' +
      'Five years ago the council voted the Steadfast out of the unsworn sector on the grounds that "the poor need help, not policing". Crime there has not been counted since.'],
    7: ['A SIXTH CIRCLE',
      'A sixth body was found at dawn, again with the chalk drawn round it, again in a street no Order drone had been permitted to fly over after dark.\n\n' +
      'The Office of Public Order has asked the council four times for full night authority. Four times the council has declined, on the grounds that the people of the city "are not to be watched". The people of the city are being killed.\n\n' +
      'Stay indoors after nine. Report anything unusual. Trust the Order: it is the only office in the city that is trying to count the dead.'],
    8: ['WHAT TEMPERANCE WILL NOT TELL YOU',
      'The Temperance sector is the only part of the city where the Order may not patrol after curfew. Its streets are walked instead by volunteers in grey with lamps.\n\n' +
      'Three of the six dead lived within a mile of those streets. We ask a simple question, and we will keep asking it: what is a House protecting, when it will not let the city protect itself?'],
    9: ['FOR CONTINUITY',
      'Today the Directorate lays before the council a short act of three clauses. The Continuity Act would (1) give the Office of Public Order emergency authority after curfew in every sector, Temperance\'s included; (2) put the city\'s rations on a single standard — one loaf, one parcel, the same for everyone; (3) suspend the council\'s rule of unanimity while the emergency lasts; and (4) authorise the Loomhouse to hold a general Reading of the whole city, by Loom and by drone, "to restore calm".\n\n' +
      'None of this is new. It is what a city does when it is frightened and wants to stop being frightened. Read it. Then ask your representative why they would vote against being safe.'],
    10: ['TO OUR FRIENDS AMONG THE STEADFAST',
      'You guard the Wall. You keep the lake lamps lit. You ride the Order\'s patrols when you are asked, and you are asked more every week. And still the council treats you as a pack of children to be fed and not consulted.\n\n' +
      'Acumen has never thought so. Courage that is not respected is wasted; courage that is organised keeps a city alive. Under the Continuity Act, the Steadfast would have a voice — and a vote — on the city\'s security for the first time in its history.\n\n' +
      'Think about who has ever offered you a seat.'],
    11: ['WHEN FEAR IS REASONABLE',
      'Some will say this paper frightens people. We say people are already frightened, and have reason to be. The difference between panic and prudence is information.\n\n' +
      'Since the first circle: six dead, all between sixteen and thirty, all found in the early morning, none robbed. The Order believes one man is responsible. It needs the authority to find him. The council meets tomorrow.'],
    12: ['TOMORROW, AT THE HUB',
      'Tomorrow the council will hear the Continuity Act. The chamber on the twentieth floor will be open to the public for the first time in eleven years. Come. Watch your government decide whether you may be protected.\n\n' +
      'The Directorate will present its figures in full. We invite Temperance to present theirs. We expect them to bring none.'],
    13: ['TODAY',
      'Whatever is decided at the Hub this morning, the Directorate will publish every vote, every figure and every word said, by this evening. That is what Acumen is for.\n\n' +
      'A city that cannot measure itself cannot mend itself. Today it chooses whether it wants to.'],
  };
  // later days: the Report keeps on; these come round in turn
  const reportLate = [
    ['THE FIGURES, AGAIN', 'The ration queue in Sector 4 this week averaged thirty-eight minutes. We will keep standing at the window until somebody else does.'],
    ['ON SELF-DENIAL', 'A man who refuses a coat in winter is not virtuous. He is cold. A government that refuses its people comfort in their name is not selfless. It is simply in charge.'],
    ['NIGHT LIGHT', 'Readers ask why the Directorate\'s windows are lit after the midnight ordinance. Research does not keep office hours. Neither, we would point out, does fear.'],
  ];

  // the Daily Tell: [headlines (title: body, ...), a letter]
  const daily = {
    1: [['READING DAY', 'Every sixteen-year-old in the city is tested today; results are private, and anyone who asks you yours is a fool or worse. Oathday is tomorrow at the Hub.'],
      ['ORDER EXTENDS NIGHT PATROLS', 'Drones over the streets after nine "until further notice". Asked why, the Office of Public Order said only that citizens should stay in. Asked about the body found by the river last week, it said it does not comment on rumours. We do. It was a body.'],
      ['CONCORD AT THE GATE', 'The apple trucks come through the Wall gate at seven most mornings. Steadfast count them in. Concord sing while they wait; Steadfast pretend not to listen.'],
      'LETTERS: "My neighbour waters his plants at four in the morning. I have told him to his face. He says I am too honest. There is no such thing." — R., Sector 2'],
    2: [['OATHDAY', 'The ceremony is at the Hub, twentieth floor, at ten. Five bowls: stones, water, earth, coals, glass. The hosting comes round the Houses in turn; this year it is Temperance\'s, which means the speech will be short and nobody will be thanked. Families sit in five sections. Transfers will be called traitors by somebody; they are not.'],
      ['STEADFAST TRAFFIC WARNING', 'After the ceremony the Steadfast will leave by the stairs, all of them, at a run, and then onto a moving train. Keep off the stairs. Keep off the tracks. Do not try to follow them; people have.'],
      'LETTERS: "My son chose Acumen last year and wrote to me twice. The second letter was mostly footnotes. I have never been prouder or more confused." — A., Temperance sector'],
    3: [['THE APPLE LEDGER EXISTS', 'Yesterday\'s Report asked where the apples go. We asked the council. A clerk in grey handed us the stores ledger without a word: every crate, every kitchen, every signature, kept since before any of us were born. It has been in a cupboard at the Council Hall the whole time. Nobody from Acumen has ever asked to read it.'],
      ['WALL WATCH', 'New Steadfast members begin fence rotation this week. The gate locks from the outside. Nobody we asked could tell us why.'],
      'LETTERS: "Acumen say the queue is forty-one minutes. I have stood in it. It is forty, and the Temperance lady at the front remembers your name." — M., Sector 4'],
    4: [['WE ASKED FOR THE SOURCE', 'The Report printed claims about Councillor Hayes\'s household this morning. Veracity wrote to the Directorate asking who the neighbours were. The Directorate declined to say. A claim with no name behind it is a rumour wearing a tie.'],
      ['KIN DAY SET', 'House compounds will open to families on the first Sunday after novitiate begins. Acumen has said Temperance visitors will not be admitted to its compound this year. It did not say why. We will ask again.'],
      'LETTERS: "Is it true the Steadfast have a river inside? My cousin says so but my cousin says many things." — T., Concord'],
    5: [['ONE TOWER STILL BURNING', 'Under the lights ordinance every building in the city goes dark at midnight. Every building but one. The Acumen Directorate\'s windows were lit until dawn on four of the last five nights. A spokesman told us "research does not keep office hours". We asked what research. He told us that was a very Veracity question. It was.'],
      ['TRAINS', 'The Steadfast trains run all night through the city and never stop. The unsworn who drive them have asked again for a second engineer per train. The council has agreed. The Directorate, which supplies the timetables, has not replied.'],
      'LETTERS: "If Acumen want an elected council, I want an elected Acumen." — anonymous, sent from inside the Directorate (we checked the postmark)'],
    6: [['THE KITCHENS', 'The unsworn kitchens fed more people yesterday than on any day in ten years. The Report calls that a cost. We went and stood in the line. It is mostly children and the old, and the work they do for the city — rubbish, roads, the trains — is on no ledger because nobody has ever bothered to write it on one.'],
      ['FIRST WEEK', 'Novices in all five Houses are into their first week. Steadfast novices jumped from a moving train onto a roof on their first night; we were told this is a tradition. Veracity novices were tested with the lie-detector every morning; this is also a tradition, and a better one.'],
      'LETTERS: "I am unsworn. I read your paper off the pavement. Thank you for writing about the kitchens without calling us anything." — no name given'],
    7: [['SIXTH CIRCLE', 'A sixth body this morning, chalk round it again. The Order says one killer. The Order also asked us not to print where the body was found, which we have not, and not to print that it was found inside an area the drones had flown over that night, which we just have.'],
      ['CURFEW', 'Nine o\'clock, every sector. Steadfast exempt on duty. Temperance volunteers walk their own streets with lamps; the Order would like them not to.'],
      'LETTERS: "Six. Six people. Will somebody in authority please say a single true sentence about it." — the whole office, Register Hall'],
    8: [['THE ORDER HAS NO WARRANT', 'A Veracity tribunal heard yesterday from three families whose homes were searched after curfew. No warrants were shown. The Order says the emergency is its warrant. The tribunal said there is no emergency in law until the council declares one. The council has not.'],
      ['TEMPERANCE LAMPS', 'The grey volunteers who walk the Temperance sector at night are not a patrol. They carry lamps and bread and walk people home. Nobody has been hurt in their streets this year.'],
      'LETTERS: "Acumen say they want to count the dead. Then count them out loud, with names." — R.M., Veracity tribunal'],
    9: [['THE CONTINUITY ACT, IN PLAIN WORDS', 'Clause one: the Order may enter any house after curfew. Clause two: everybody eats the same bread, from the same ovens, which the Directorate will supervise. Clause three: the council stops needing to agree. That is the whole Act. We printed it in full on page two so you do not have to take anyone\'s word for it, including ours.'],
      ['A QUESTION ABOUT BREAD', 'Why does an act about a murderer say anything about bread?'],
      'LETTERS: "I have read clause two four times and it gets worse every time." — Concord farmer, name withheld at her request'],
    10: [['STEADFAST WILL NOT SAY', 'Asked whether the Steadfast leadership supports the Continuity Act, a Steadfast leader told this paper: "The Steadfast don\'t do speeches." Asked whether that was a yes, she said, "It\'s a door," and closed it.'],
      ['WALL', 'Two Concord trucks were held at the gate for six hours yesterday while their crates were opened "for inspection". The apples were fine. Concord were not, by the end.'],
      'LETTERS: "My daughter is a Steadfast now. She used to tell me everything. Now she tells me she can\'t say." — B., Veracity'],
    11: [['NOT SEEN SINCE', 'We have been keeping a list. People between sixteen and thirty, from every House, reported by their families as not seen for more than three days since the spring. It is longer than six. It is longer than six by a great deal. We are printing the names on page three and we will keep printing them.'],
      ['THE HEARING', 'The council hears the Continuity Act tomorrow. The chamber is open to the public. Veracity will be there with pencils.'],
      'LETTERS: "Page three has my brother on it. Thank you. Nobody else would write him down." — no name given'],
    12: [['TOMORROW', 'The council sits at nine. Bring your questions. Bring the names on page three. If you have something true to say and nobody will let you say it, find a Veracity; we will.'],
      'LETTERS: "Whatever happens: thank you for the list." — a reader in grey'],
    13: [['TODAY', 'The council votes. We will print what is said, who said it, and how they voted, and if anyone in the chamber lies we will print that too, in larger type.'],
      'LETTERS: "Be honest. Be brave. Be kind. Think. Give something away. It is not complicated." — written on the back of a ration slip and pushed under our door'],
  };
  const dailyLate = [
    [['THE CITY GOES ON', 'Trains, kitchens, the Wall, the gate at seven. Whatever the council does, the apples still come in and the rubbish still goes out, and the people who do both are still not on any ledger.'],
      'LETTERS: "Why does every argument in this city end with somebody\'s bread?" — a baker'],
    [['ONE TOWER', 'The Directorate\'s lights were on again until dawn. We will keep saying so until somebody tells us what is being worked on at three in the morning.'],
      'LETTERS: "Four Houses sleep. One doesn\'t. Shouldn\'t that worry somebody?" — K., Sector 2'],
  ];

  function reportFor(day) {
    const r = report[day] || reportLate[(Math.max(0, day - 14)) % reportLate.length];
    return { kind: 'report', day, title: 'The Acumen Report — ' + r[0], headline: r[0], text: REPORT_HEAD + r[0] + '\n\n' + r[1] };
  }
  function dailyFor(day) {
    const d = daily[day] || dailyLate[(Math.max(0, day - 14)) % dailyLate.length];
    const items = d.filter((x) => Array.isArray(x)), letter = d.find((x) => typeof x === 'string');
    const text = DAILY_HEAD + items.map((x) => x[0] + '\n' + x[1]).join('\n\n') + (letter ? '\n\n' + letter : '');
    return { kind: 'daily', day, title: 'The Daily Tell — ' + items[0][0], headline: items[0][0], text };
  }

  DV.NewsData = {
    report: reportFor,
    daily: dailyFor,
    // what the issue's day is for a given story day (the papers stop changing past the last day we wrote: they cycle)
    issue(kind, day) { return kind === 'report' ? reportFor(day) : dailyFor(day); },
  };
})();
