/* ==========================================================================
   DIVERGENT — the night markets (data). Rows of stalls on open ground, under
   strings of lights, food cooking, people buying. Before the curfew, two of
   them; after it, one more that isn't supposed to be there.
   Original to this game: every stall, dish and line.
   ========================================================================== */
(function () {
  'use strict';
  const DV = window.DV;

  // a stall: kind ('food' cooks; 'goods' sells things), its awning colour, what it's called, and (food) what you
  // can buy: [dish, price, stamina]
  const FOOD = [
    { name: 'Noodles from a Big Pot', dish: ['a bowl of noodles', 3, 60], line: 'Noodles! Hot, and more of them than you need!' },
    { name: 'Skewers over Coals', dish: ['two skewers', 2, 40], line: 'Skewers, two for two, off the coals!' },
    { name: 'Dumplings, Steamed', dish: ['a paper of dumplings', 3, 50], line: 'Dumplings — six in a paper, still steaming.' },
    { name: 'Flatbread and Onions', dish: ['a flatbread', 2, 35], line: 'Flatbread, fresh off the plate!' },
    { name: 'Amity Apple Fritters', dish: ['an apple fritter', 2, 30], line: 'Apple fritters, from the farms this morning!' },
    { name: 'Roasted Corn', dish: ['an ear of corn', 1, 25], line: 'Corn! Roasted, salted, one scrip.' },
    { name: 'Sweet Tea Urn', dish: ['a cup of sweet tea', 1, 20], line: 'Sweet tea, hot and sweet and one scrip.' },
    { name: 'Bean Stew', dish: ['a cup of bean stew', 2, 45], line: 'Bean stew! The good kind, with the bread.' },
  ];
  const GOODS = [
    { name: 'Second-hand Coats', line: 'Coats, warm, worn by somebody nice.' },
    { name: 'Buttons, Thread and Needles', line: 'Mend it yourself! Buttons by the cup.' },
    { name: 'Batteries and Bulbs', line: 'Bulbs that work, mostly. Batteries that work, sometimes.' },
    { name: 'Seeds and Cuttings', line: 'Grow it on your sill. Grow it anywhere.' },
    { name: 'Old Books by the Pound', line: 'Books! Weighed, not counted.' },
    { name: 'Pots, Pans and Spoons', line: 'Pans with handles! Spoons with spoons!' },
    { name: 'Candles and Lamp Oil', line: 'For after midnight, when the windows go dark.' },
  ];
  // on a blanket on the ground: a seller sitting behind what they've brought (cloth colour, goods colours)
  const MATS = [
    { name: 'Odd Shoes', cloth: [0.5, 0.18, 0.16], goods: [[0.25, 0.18, 0.12], [0.4, 0.3, 0.2], [0.15, 0.15, 0.16]] },
    { name: 'Tin Toys', cloth: [0.16, 0.3, 0.42], goods: [[0.75, 0.2, 0.15], [0.2, 0.5, 0.75], [0.85, 0.75, 0.2]] },
    { name: 'Herbs in Paper', cloth: [0.3, 0.36, 0.2], goods: [[0.35, 0.55, 0.25], [0.5, 0.6, 0.3], [0.8, 0.75, 0.6]] },
    { name: 'Spare Parts', cloth: [0.22, 0.22, 0.24], goods: [[0.45, 0.45, 0.48], [0.6, 0.5, 0.35], [0.3, 0.32, 0.35]] },
    { name: 'Hand-knitted Hats', cloth: [0.55, 0.45, 0.3], goods: [[0.7, 0.2, 0.2], [0.2, 0.4, 0.6], [0.85, 0.8, 0.7]] },
    { name: 'Glass Jars', cloth: [0.4, 0.2, 0.35], goods: [[0.6, 0.75, 0.7], [0.7, 0.8, 0.75], [0.5, 0.65, 0.6]] },
    { name: 'Radios that Hum', cloth: [0.18, 0.2, 0.18], goods: [[0.3, 0.22, 0.15], [0.12, 0.12, 0.12], [0.5, 0.45, 0.4]] },
    { name: 'Painted Stones', cloth: [0.62, 0.58, 0.5], goods: [[0.8, 0.4, 0.2], [0.3, 0.6, 0.7], [0.75, 0.7, 0.3]] },
  ];
  // a food truck: an old van with its side open, a flap propped over the hatch, a board lit up with what it does
  const TRUCKS = [
    { name: 'The Rolling Griddle', color: 0xc8b048, dish: ['a griddle sandwich', 3, 55], line: 'Sandwiches off the griddle — the queue moves fast!' },
    { name: 'Soup Wagon', color: 0x8a3a2a, dish: ['a cup of hot soup', 2, 45], line: 'Soup! Hot soup, warm hands, two scrip!' },
    { name: 'Fry Truck', color: 0x3a6a8a, dish: ['a cone of fried potatoes', 2, 40], line: 'Fried potatoes in a paper cone, salt on top!' },
    { name: 'Sugar Van', color: 0xb06a8a, dish: ['a sugared bun', 1, 20], line: 'Sugared buns, one scrip, and you can lick the paper.' },
    { name: 'The Late Kitchen', color: 0x4a4a44, dish: ['a tin plate of rice and greens', 2, 50], line: 'Rice and greens, no questions, eat it here.' },
  ];
  const AWNINGS = [[0.62, 0.18, 0.12], [0.86, 0.62, 0.16], [0.18, 0.36, 0.52], [0.24, 0.46, 0.26], [0.56, 0.22, 0.42], [0.82, 0.8, 0.7], [0.72, 0.36, 0.14]];

  const MARKETS = [
    { id: 'twilight', name: 'The Twilight Market', near: [220, 510], stalls: 16, trucks: [0, 1, 2], hours: [18 * 60, 21 * 60 + 45], legal: true, crowd: { erudite: 2, candor: 3, abnegation: 2, amity: 2, dauntless: 1, factionless: 1 },
      about: 'On the open ground a couple of blocks from the Hub, from six until a quarter to ten: everyone, every faction, cooking and selling and arguing about prices before the curfew sends them home.' },
    { id: 'marts', name: 'The Mart Steps Market', near: [-150, 340], stalls: 12, trucks: [3, 2], hours: [18 * 60, 21 * 60 + 45], legal: true, crowd: { candor: 5, erudite: 1, abnegation: 1, amity: 1 },
      about: 'Below the Merciless Mart: Candor traders, loud and honest about it.' },
    { id: 'underlamp', name: 'The Under-Lamp Market', near: [-300, 410], stalls: 10, trucks: [4], hours: [21 * 60 + 30, 3 * 60], legal: false, crowd: { factionless: 7, dauntless: 1, candor: 1 },
      about: 'In the ruins after the curfew, under one lamp somebody wired off the old mains: the factionless, trading what nobody asks about. The Office would like to know it\'s here.' },
  ];

  DV.MarketData = { MARKETS, FOOD, GOODS, MATS, TRUCKS, AWNINGS };
})();
