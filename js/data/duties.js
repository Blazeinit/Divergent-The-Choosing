/* ==========================================================================
   DIVERGENT — faction duties (pure data)
   Morrowind's guilds, the city's way: each faction keeps someone at its door
   in the city who hands out the small work that keeps it running — bread to
   the factionless, a survey of what people believe, a statement delivered, a
   night patrol — to anyone willing, member or not. The work raises what that
   faction thinks of you (and a member rises through its ranks: the titles
   are DV.FactionStanding's); every third duty, the officer has something to
   say about what the faction is for, and what it has become.

   Types (js/game/duties.js runs them):
     deliver { what, to }          carry something to a place and hand it over (E there)
     ask     { topic, n, f? }      ask n people in the street about a topic (by topics)
     feed    { n }                 give bread to n factionless (the officer gives you the bread)
     carry   { n }                 help n people carry what they're carrying
     read    { kinds }             read today's papers (the Report, the Daily, or both)
     visit   { to: [..], night }   go to each place in turn (after dark, if night)
   Places are landmark ids, or one of PLACES below.
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;

  // places that aren't on the city map's landmark list (the Commons is the Testing Center's own)
  const PLACES = {
    commons_rations: { name: 'the ration market in the Commons', at: [3, 128.5] },
    commons_camp: { name: 'the factionless camp in the Commons', at: [58.5, 129] },
    commons_court: { name: 'the Unity statue in the Commons', at: [40, 112] },
    testing_gate: { name: 'the Testing Center gate', at: [40, 78] },
  };

  const D = {
    abnegation: {
      officer: { id: 'duty_abnegation', name: 'Ruth Ingram', age: 58, sex: 'f', title: 'Volunteer steward, Council Hall', at: [-271, -93.5, 0],
        personality: 'Runs the Council Hall\'s volunteers with a clipboard and a memory for everyone\'s shoe size. Never sits while anyone else is standing.' },
      greet: ['There\'s always something. Come in out of the wind.', 'You came back. Good. There\'s more to do than hands to do it.'],
      lore: 'Service before self. People hear that and think it means "the self doesn\'t matter". It means the self is never the only one in the room. [She hands you a cup of water you didn\'t ask for.] The founders gave us the council because we were the ones who wouldn\'t want it. Some days I wonder whether not wanting a thing is the same as being good at it. Then I go and do the rota.',
      ranks: [
        'You\'ve done three now. Nobody will thank you — that\'s rather the point — but I noticed.',
        'Six. The kitchens ask for you by name. I told them you\'d rather they didn\'t.',
        'Nine. You\'re the first person I think of now when something needs doing at an awkward hour. That isn\'t a compliment. It\'s a duty roster.',
      ],
      duties: [
        { type: 'feed', n: 3, brief: 'The kitchens are short and the line\'s long. Take these rolls — three — and give them to factionless people in the street. Don\'t make a show of it. Hand them over the way you\'d pass the salt.' },
        { type: 'carry', n: 2, brief: 'People carrying things on their own, all over the city. Help two of them. That\'s the whole task. It\'s never the whole task, but it\'s the task.' },
        { type: 'deliver', what: 'a ration parcel', to: 'commons_camp', brief: 'A parcel for the factionless camp in the Commons, by the drum fires. Leave it with whoever\'s there. Don\'t wait to be thanked.' },
        { type: 'deliver', what: 'the stores ledger, copied out', to: 'merciless_mart', brief: 'Candor asked to see the stores ledger. Every crate, every kitchen. Take them this copy at the Mart. If the Erudite want to read it too, they can walk to the Mart like anyone else.' },
      ],
    },
    erudite: {
      officer: { id: 'duty_erudite', name: 'Simon Hurst', age: 41, sex: 'm', title: 'Directorate survey office, Erudite HQ', at: [276, 288.5, Math.PI],
        personality: 'Spectacles he doesn\'t need, a clipboard he does. Believes every argument can be ended with a large enough sample.' },
      greet: ['Ah. A pair of legs and, I hope, a pencil.', 'You again. Your last numbers were clean. I like clean numbers.'],
      lore: 'Ignorance made the war. That\'s what the founders believed, and they weren\'t wrong — people who don\'t understand each other end up shooting each other. [He polishes the spectacles.] The Directorate believes the city should understand itself. Some of my colleagues believe the city should be understood by the Directorate. Those aren\'t the same thing. Write that down somewhere I can\'t see it.',
      ranks: [
        'Three surveys, all usable. You\'d be surprised how rare that is.',
        'Six. I\'ve put your initials in the methodology section. Nobody reads it, but it\'s there.',
        'Nine. A Directorate associate asked me who collects my field data. I told them it was a trade secret. They\'ve started watching the door.',
      ],
      duties: [
        { type: 'ask', topic: 'news', n: 4, brief: 'Public opinion on this morning\'s Report. Ask four people in the street what they make of the news. Don\'t lead them. Don\'t argue. Just listen and remember.' },
        { type: 'visit', to: ['millennium', 'hub', 'merciless_mart'], brief: 'A footfall survey. Go to Millennium, then the Hub, then Merciless Mart, and stand a minute at each. I want to know where people are, not where we\'re told they are.' },
        { type: 'read', kinds: ['daily'], brief: 'Read the Candor Daily. Today\'s. All of it. Know what the opposition is saying before they say it to you.' },
        { type: 'ask', topic: 'reports', n: 3, brief: 'Three people on the Reports themselves. What do they believe? What don\'t they? It\'s for a paper. It\'s always for a paper.' },
      ],
    },
    candor: {
      officer: { id: 'duty_candor', name: 'Bea Lowell', age: 36, sex: 'f', title: 'Night editor, the Candor Daily', at: [-116, 288.5, Math.PI],
        personality: 'Ink to the elbows, a pencil behind each ear. Says the rude thing first so the true thing has room.' },
      greet: ['You. Good. I need someone who doesn\'t lie and can walk.', 'Back for more? Excellent. Truth\'s on a deadline.'],
      lore: 'The founders said the lie made the war. I think they were half right. The lie made it possible. Fear made it necessary. [She taps the front page.] We print what happened. Some days the most radical thing in the city is a sentence with a subject, a verb and a name in it.',
      ranks: [
        'Three. You haven\'t made anything up yet. I check.',
        'Six. I\'d put your name on the masthead if you\'d let me. You\'d have to let me.',
        'Nine. The tribunal asked if you\'d testify about the night searches, if it came to it. I said you\'d tell the truth whether they wanted it or not. They took that as a yes.',
      ],
      duties: [
        { type: 'read', kinds: ['report', 'daily'], brief: 'Read both papers. Theirs and ours. Then come back and tell me where they disagree, because that\'s where the story is.' },
        { type: 'ask', topic: 'order', n: 3, brief: 'Three people on the Order and the curfew. Not officials — people. What are they actually afraid of?' },
        { type: 'deliver', what: 'a tribunal summons', to: 'order_station', brief: 'A summons from the tribunal for the Order\'s records clerk. Take it to Order Station, hand it in at the front, and watch their faces. That\'s the real story.' },
        { type: 'ask', topic: 'divergent', n: 2, gate: 'knows_divergent', brief: 'Two people on a word nobody wants to say. You know the one. Ask carefully. We\'re not printing it — not yet. I just want to know who goes pale.' },
      ],
    },
    amity: {
      officer: { id: 'duty_amity', name: 'Willa Fenn', age: 49, sex: 'f', title: 'Keeper of the allotments, the Commons', at: [21, 113.4, Math.PI],
        personality: 'Soil under her nails and a laugh you can hear across the Commons. Has never once raised her voice and has never once lost an argument.' },
      greet: ['Hello, love! You look like you could use something to do with your hands.', 'There you are! The beans missed you.'],
      lore: 'They say we\'re soft. [She laughs.] Try mediating a water dispute between two farms at five in the morning. Peace isn\'t quiet. Peace is work — the hardest kind, because nobody notices when it\'s done right. The founders laid down violence. Some of us still pick it up in our heads every day and have to put it down again.',
      ranks: [
        'Three! You\'re a natural. Don\'t tell anyone I said so, they\'ll all want a turn.',
        'Six. The truck lads have started saving you an apple. That\'s practically a ceremony.',
        'Nine. Come out to the farms some evening, when the circle meets. No reason. Just come.',
      ],
      duties: [
        { type: 'feed', n: 2, brief: 'Two rolls, two hungry people, out in the streets. Factionless, mostly — they won\'t ask, so you have to notice. Smile when you hand it over. That\'s half the bread.' },
        { type: 'deliver', what: 'a basket of apples', to: 'commons_rations', brief: 'Apples for the ration market, the end stall, before the line forms. The ones with bruises taste best — don\'t let them tell you otherwise.' },
        { type: 'carry', n: 2, brief: 'Somebody\'s always carrying something heavier than they should. Help two of them. Chat if they want to chat.' },
        { type: 'ask', topic: 'faction', n: 3, brief: 'Ask three people what their faction means to them. Just ask, and really listen. You\'ll be amazed what people say when someone actually wants to know.' },
      ],
    },
    dauntless: {
      officer: { id: 'duty_dauntless', name: 'Cal Mercer', age: 33, sex: 'm', title: 'Fence-watch sergeant, the compound', at: [360, -90.5, 0],
        personality: 'Shaved head, a burn scar up one arm he never explains, and the patience of somebody who has stood on a wall in the rain for ten years.' },
      greet: ['You again. Good. Legs work? Then I\'ve got something.', 'Look who wants a job. Don\'t make me regret it.'],
      lore: 'The manifesto says ordinary acts of bravery. Standing up for someone. [He looks at the compound\'s glass front.] Not jumping off trains for the crowd. Not ganging up on initiates in the dark. Somewhere along the way we started confusing loud with brave. I stand on the Fence in the rain so nobody has to think about the Fence. That\'s brave enough for me.',
      ranks: [
        'Three. You don\'t complain and you don\'t skip the boring bits. That\'s rarer than guts.',
        'Six. I put you down for the Fence roster as a reserve. Don\'t thank me. It\'s cold up there.',
        'Nine. Some of the leaders are asking for "reliable" people for night duty with the Order. I told them I didn\'t know any. I meant you.',
      ],
      duties: [
        { type: 'visit', to: ['hancock', 'ferris', 'dauntless_compound'], night: true, brief: 'Night patrol. After dark — nine onwards — walk the Hancock, the old pier, then back here. Look, don\'t touch. If you see something, remember it.' },
        { type: 'deliver', what: 'the night roster', to: 'order_station', brief: 'The Order wants our night roster. Take it to Order Station. Hand it over and don\'t answer any questions they ask you about it.' },
        { type: 'carry', n: 2, brief: 'Being strong\'s no use if you only use it on bags. Help two people carry their loads. Yes, really. That\'s the job.' },
        { type: 'visit', to: ['fence_gate'], brief: 'Go out to the Fence gate and see it for yourself. Stand there a minute. Then come back and tell me if it\'s still locked from the outside.' },
      ],
    },
  };

  DV.DutyData = { factions: D, PLACES };
})();
