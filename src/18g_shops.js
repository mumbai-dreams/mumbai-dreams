/* ============================================================
   18g  WHAT THE SHOPS SELL: goods, prices, shopkeepers' talk, and what each thing does once it is yours
   ============================================================ */
const eat_ = (hp, st, x) => Object.assign({ t: 'eat', hp, st }, x),
  sip_ = (hp, st, x) => Object.assign({ t: 'eat', drink: 1, hp, st }, x),
  bag_ = id => ({ t: 'bag', id }),
  own_ = (id, v = 1) => ({ t: 'own', id, v }),
  put_ = o => ({ t: 'look', o }),
  hold_ = k => ({ t: 'item', k }),
  do_ = (f, s) => ({ t: 'do', f, s });
const C_ = h => srgb(h);
/* id: [name, price, model, effect, a word about it] */
const GOODX = {
  /* tea, coffee, cold drinks */
  chai: ['Cutting chai', 10, 'chai', sip_(25, 100), 'Half a glass, full power.'],
  masalachai: ['Special masala chai', 20, 'chai', sip_(40, 100), 'Ginger, cardamom and fresh gossip.'],
  iranichai: ['Irani chai', 25, 'chai2', sip_(40, 100), 'Milky, sweet and in no hurry.'],
  filter: [
    'Filter coffee',
    30,
    'coffee',
    sip_(25, 100, { m: ['run', 1.08, 90, 'Coffee legs'] }),
    'Poured from a great height. Quick feet for a minute and a half.',
  ],
  blackcoffee: [
    'Black coffee',
    35,
    'coffee',
    sip_(10, 100, { m: ['st', 1, 90, 'Endless breath'] }),
    'You will not get tired for a while. You will not sleep either.',
  ],
  coldcoffee: ['Cold coffee', 80, 'coldcoffee', sip_(35, 100, { m: ['run', 1.08, 120, 'Coffee legs'] }), 'With a small hill of cream.'],
  chaas: ['Masala chaas', 25, 'chaas', sip_(20, 80), 'Buttermilk, salt, roasted cumin. Cools the head.'],
  milk: ['Milk packet', 30, 'milk', sip_(25, 30), 'Bite the corner. Everybody does.'],
  soda: ['Masala soda', 25, 'masalasoda', sip_(10, 100), 'Goes up the nose, clears the mind.'],
  raspberry: ['Raspberry soda', 40, 'raspberry', sip_(20, 100), 'Red as a stop signal. The taste of every Irani cafe.'],
  mosambi: ['Mosambi juice', 50, 'mosambi', sip_(50, 100), 'Sweet lime, squeezed while you wait.'],
  cane: ['Sugarcane juice', 25, 'sugarcane', sip_(30, 100), 'Two rollers, one lemon, no ice please.'],
  melon: ['Watermelon juice', 40, 'melon', sip_(40, 100), 'A whole beach holiday in one glass.'],
  kokum: ['Kokum sherbet', 30, 'kokum', sip_(30, 100), 'Konkan sunset, chilled.'],
  aamras: ['Aamras', 70, 'aamras', sip_(60, 60), 'Mango pulp. Some people cry when the season ends.'],
  falooda: ['Falooda', 90, 'falooda', sip_(70, 100), 'Drink it, chew it, wear some of it.'],
  solkadhi: ['Sol kadhi', 40, 'solkadhi', sip_(35, 80), 'Coconut and kokum. Pink, and proud of it.'],
  coconut: ['Fresh coconut', 50, 'coconutw', sip_(45, 100, { after: 'coco' }), 'Drink it here. The shell is yours to keep, or to throw.'],
  /* eating */
  vada: ['Vada pav', 20, 'vada', eat_(30, 60), 'The city runs on it.'],
  schez: [
    'Schezwan vada pav',
    35,
    'schez',
    eat_(35, 70, { m: ['hit', 1.15, 90, 'Chilli in the fists'] }),
    'Red enough to stop traffic. Hits harder for a while.',
  ],
  samosa: ['Samosa pav', 25, 'samosa', eat_(30, 50), 'Carbohydrate, inside carbohydrate, inside carbohydrate.'],
  misal: ['Misal pav', 60, 'misal', eat_(50, 90), 'Sprouts, farsan and a lake of fire. Extra pav is free.'],
  bhaji: ['Kanda bhaji', 30, 'bhaji', eat_(28, 40), 'Onion fritters. Best while it is raining.'],
  pavbhaji: ['Pav bhaji', 90, 'misal', eat_(65, 90), 'Mostly butter, with a rumour of vegetables.'],
  idli: ['Idli sambar', 50, 'idli', eat_(38, 60), 'Two soft idlis, one swimming pool of sambar.'],
  dosa: ['Masala dosa', 80, 'dosa', eat_(58, 80), 'Longer than the plate. That is the rule.'],
  wada: ['Medu vada', 55, 'wada', eat_(40, 60), 'A doughnut that went to a better school.'],
  poori: ['Poori bhaji', 70, 'poori', eat_(50, 70), 'Inflated by hand.'],
  thali: ['Rice plate', 120, 'thali', eat_(100, 100), 'Unlimited dal. Limited sympathy.'],
  vegthali: ['Veg thali', 110, 'thali', eat_(100, 100), 'Four bowls, two chapatis, one nap.'],
  fishthali: [
    'Surmai thali',
    260,
    'fishthali',
    eat_(100, 100, { m: ['hit', 1.2, 240, 'Fish-fed fists'] }),
    'Kingfish straight from Sassoon Dock. Strong arms for four minutes.',
  ],
  fishfry: ['Bangda fry', 150, 'fishthali', eat_(60, 70), 'Mackerel in red masala. Mind the bones.'],
  prawn: ['Prawn curry rice', 220, 'curry', eat_(85, 90), 'Coconut, chilli and a moment of silence.'],
  bunmaska: ['Bun maska', 35, 'bunmaska', eat_(28, 40), 'Butter first, bun second.'],
  brun: ['Brun maska', 40, 'brun', eat_(30, 40), 'Crust like a kerb, heart like a pillow.'],
  kheema: ['Kheema pav', 120, 'kheema', eat_(70, 80), 'Minced, spiced and gone in four minutes.'],
  akuri: ['Akuri on toast', 90, 'egg', eat_(55, 70), 'Parsi scrambled eggs. Do not call them scrambled eggs.'],
  omelette: ['Omelette pav', 45, 'egg', eat_(40, 60), 'Two eggs, one griddle, no questions.'],
  cutlet: ['Veg cutlet', 60, 'cutlet', eat_(38, 50), 'With the same ketchup since 1948.'],
  mawa: ['Mawa cake', 35, 'cake', eat_(25, 40), 'Cardamom, milk solids and nostalgia.'],
  creamroll: ['Cream roll', 20, 'creamroll', eat_(18, 40), 'Bite carefully. It bites back.'],
  khari1: ['Khari', 15, 'khari', eat_(14, 30), 'Sixty layers, all of them on your shirt.'],
  pavs: ['Six hot pavs', 24, 'pavs', eat_(30, 40), 'Straight off the paddle.'],
  ladoo: ['Motichoor ladoo', 20, 'ladoo', eat_(20, 60), 'For good news. Or to cause some.'],
  jalebi: ['Hot jalebi', 40, 'jalebi', eat_(26, 100), 'Geometry, fried in ghee.'],
  gulab: ['Gulab jamun', 40, 'gulab', eat_(28, 70), 'Two, because one is an insult.'],
  fruitplate: ['Cut fruit plate', 45, 'fruitplate', eat_(40, 80), 'With chaat masala, or it does not count.'],
  paan1: ['Sada paan', 15, 'paan', eat_(8, 40), 'Spit in the bin, not on the city.'],
  paan2: [
    'Meetha paan',
    30,
    'paan',
    eat_(15, 80, { m: ['pay', 1.08, 240, 'Sweet talk'] }),
    'Rose jam and coconut. Passengers enjoy the smell.',
  ],
  elaichi: ['Cardamom pouch', 10, 'elaichi', eat_(3, 20, { m: ['pay', 1.05, 300, 'Fresh breath'] }), 'Fresh breath, better tips.'],
  saunf: [
    'Sugared fennel',
    12,
    'saunf',
    eat_(3, 30, { m: ['pay', 1.05, 300, 'Fresh breath'] }),
    'After every meal. Before every passenger.',
  ],
  /* for the bag */
  biscuit: ['Glucose biscuits', 10, 'biscuit', bag_('biscuit'), 'Dips into chai for exactly two seconds.'],
  farsan: ['Farsan mix', 35, 'farsan', bag_('farsan'), 'Crunch for the traffic jam.'],
  chips: ['Banana chips', 40, 'chips', bag_('chips'), 'Fried in coconut oil.'],
  chikki: ['Peanut chikki', 20, 'chikki', bag_('chikki'), 'Dentists recommend it. To their enemies.'],
  nankhatai: ['Nankhatai', 60, 'nankhatai', bag_('nankhatai'), 'Shortbread that learned Hindi.'],
  khari: ['Khari packet', 30, 'khari', bag_('khari'), 'Flaky, like most promises.'],
  toast: ['Rusk toast', 35, 'toast', bag_('toast'), 'Two years old on the day it was baked.'],
  ration: ['Ship’s biscuits', 40, 'ration', bag_('ration'), 'They have been to Mombasa and back.'],
  tinfruit: ['Tinned pineapple', 90, 'tinfruit', bag_('tinfruit'), 'Opener not included. Good luck.'],
  mirchi: ['Mirchi powder', 40, 'mirchi', bag_('mirchi'), 'Kolhapuri. Throw it from your bag and crew members forget why they came.'],
  /* chemist */
  tablets: ['Headache tablets', 20, 'tablets', bag_('tablets'), 'One for the horn, one for the reply.'],
  bandage: ['Bandage and iodine', 60, 'bandage', bag_('bandage'), 'Heals everything except pride.'],
  ors: [
    'Rehydration salts',
    22,
    'ors',
    sip_(15, 100, { m: ['st', 1, 120, 'Endless breath'] }),
    'Tastes of the sea. Two minutes without getting tired.',
  ],
  syrup: ['Cough syrup', 75, 'syrup', sip_(50, 0), 'Honey and tulsi. Do not drive a crane.'],
  balm: ['Pain balm', 35, 'balm', bag_('balm'), 'You will smell of eucalyptus until Thursday.'],
  tonic: [
    'Vitamin tonic',
    140,
    'tonic',
    sip_(100, 100, { m: ['hurt', 0.8, 300, 'Thick skin'] }),
    'The label says for tiredness. It also stops punches a little.',
  ],
  patchup: [
    'See the doctor',
    80,
    'inhaler',
    do_(() => {
      feed(100, 100);
      return 'Say aaa. Good. Now stop getting hit.';
    }, 'Health full'),
    'Two minutes, one injection, no sympathy.',
  ],
  checkup: [
    'Dental check-up',
    200,
    'tooth',
    do_(() => {
      feed(100, 60);
      addMod('pay', 1.1, 600, 'A clean smile');
      return 'Floss, Arjun. Floss! Thirty-one teeth, all yours.';
    }, 'Health full, better tips for ten minutes'),
    'He talks. You cannot answer.',
  ],
  brush: [
    'Toothbrush and paste',
    45,
    'brush',
    do_(() => {
      addMod('pay', 1.06, 600, 'A clean smile');
      return 'Up and down, not left and right.';
    }, 'Better tips for ten minutes'),
    'Smile. The meter is running.',
  ],
  eyedrop: [
    'Eye drops',
    40,
    'eyedrop',
    do_(() => {
      feed(15, 60);
      return 'Now you can see the potholes.';
    }, 'Health +15'),
    'For dust, diesel and bad films.',
  ],
  /* soap, oil and things for the house */
  soap: [
    'Sandalwood soap',
    32,
    'soap',
    do_(() => {
      addMod('pay', 1.1, 600, 'Sandalwood');
      return 'Your passengers thank me already.';
    }, 'Better tips for ten minutes'),
    'The whole taxi smells of a temple town.',
  ],
  hairoil: [
    'Coconut hair oil',
    45,
    'hairoil',
    do_(() => {
      feed(5, 40);
      addMod('pay', 1.05, 600, 'Shiny hair');
      return 'Shine like a new bonnet.';
    }, 'Slightly better tips for ten minutes'),
    'One spoon. Not one bottle.',
  ],
  powder: [
    'Talcum powder',
    38,
    'powder',
    do_(() => {
      PL.st = 100;
      addMod('pay', 1.05, 600, 'Talcum cloud');
      return 'White neck, happy life.';
    }, 'Stamina full'),
    'For the month of May.',
  ],
  matches: [
    'Box of matches',
    2,
    'matches',
    do_(() => 'Fifty sticks. Forty-eight light up. God’s own average.', 'You never know'),
    'The most lent object in the city.',
  ],
  candle: [
    'Candles',
    15,
    'candle',
    do_(() => 'For when the power goes. And it goes.', 'For power cuts'),
    'Three, wrapped in yesterday’s news.',
  ],
  bulb: ['Light bulb', 25, 'bulb', do_(() => 'Sixty watts of optimism.', 'For the room at home'), 'Somebody has to fix the landing.'],
  sodab: [
    'Soda in glass bottle',
    20,
    'it_bottle',
    sip_(10, 80, { after: 'bottle' }),
    'Bottle deposit five rupees. Bring it back, or throw it at somebody.',
  ],
  coco: ['Whole coconut', 35, 'it_coco', hold_('coco'), 'For the temple. Or for a windscreen.'],
  crate: ['Fruit crate', 180, 'it_crate', hold_('crate'), 'Oranges, one layer of them good.'],
  stool: ['Plastic stool', 90, 'it_stool', hold_('stool'), 'Seat, table, ladder and argument-settler.'],
  /* cloth and clothes */
  saree: ['Cotton sari', 650, 'saree', bag_('saree'), 'Six yards of Sunday.'],
  nauvari: ['Nauvari sari', 1400, 'nauvari', bag_('nauvari'), 'Nine yards, worn like armour.'],
  paithani: ['Silk Paithani', 4200, 'paithani', bag_('paithani'), 'Peacocks in gold thread. Insure it.'],
  shawl: ['Wool shawl', 480, 'shawl', bag_('shawl'), 'Mumbai has one cold week. Be ready.'],
  dupatta: ['Block-print dupatta', 260, 'dupatta', bag_('dupatta'), 'Every print slightly different, on purpose.'],
  kurta1: ['Cream kurta', 520, 'kurta', put_({ top: 'kurta', shirt: C_('#efe6d0') }), 'For weddings, elections and Fridays.'],
  kurta2: ['Blue kurta', 560, 'kurtablue', put_({ top: 'kurta', shirt: C_('#7fa0b8') }), 'Looks expensive from the third row.'],
  kurta3: ['Saffron kurta', 540, 'kurta', put_({ top: 'kurta', shirt: C_('#d8822e') }), 'You will be seen from the Sea Link.'],
  pantk: ['Khaki trousers', 400, 'pantk', put_({ pant: C_('#8f7446') }), 'The union’s favourite.'],
  pantb: ['Black trousers', 450, 'pantb', put_({ pant: C_('#1b1d22') }), 'Hides grease and guilt.'],
  pantg: ['Grey trousers', 450, 'pantg', put_({ pant: C_('#70757c') }), 'For meeting somebody’s father.'],
  pantd: ['Blue denim', 480, 'pantd', put_({ pant: C_('#35506f') }), 'Washed by the sea, says the label.'],
  pantw: ['Cream trousers', 500, 'pantw', put_({ pant: C_('#cfc6b2') }), 'Brave, in the monsoon.'],
  pantm: ['Maroon trousers', 460, 'pantb', put_({ pant: C_('#5a1f28') }), 'Last seen in a film from 1978.'],
  shirtk: ['Union khaki shirt', 380, 'shirt', put_({ top: 'shirt', shirt: C_('#b39a63') }), 'Your own, only new.'],
  shirtw: ['White shirt', 420, 'shirtblue', put_({ top: 'shirt', shirt: C_('#e8e6df') }), 'Stays white for one signal.'],
  shirtb: ['Sky-blue shirt', 420, 'shirtblue', put_({ top: 'shirt', shirt: C_('#7fa6c8') }), 'Office on top, taxi underneath.'],
  shirtm: ['Maroon shirt', 440, 'checks', put_({ top: 'shirt', shirt: C_('#7a2430') }), 'Paan does not show.'],
  shirtg: ['Bottle-green shirt', 440, 'shirt', put_({ top: 'shirt', shirt: C_('#2f5a44') }), 'The colour of a good loading truck.'],
  linen: [
    'Linen shirt, no cap',
    620,
    'shirtblue',
    put_({ top: 'linen', head: 'bare', shirt: C_('#c9d6dd') }),
    'Loose, cool, and the cap comes off.',
  ],
  safari: [
    'Grey safari suit',
    1100,
    'safari',
    put_({ top: 'half', shirt: C_('#8f8b80'), pant: C_('#6f6b62') }),
    'Shirt and trousers from one roll. Pens not included.',
  ],
  safari2: [
    'Beige safari suit',
    1100,
    'safari',
    put_({ top: 'half', shirt: C_('#b8a47c'), pant: C_('#9a8862') }),
    'Every uncle’s armour since 1974.',
  ],
  /* shoes */
  canvas: ['Canvas shoes', 550, 'canvas', put_({ shoes: 'canvas' }), 'School sports day, every day. Five per cent faster.'],
  runner: ['Running shoes', 1400, 'runner', put_({ shoes: 'runner' }), 'Ten per cent faster. Red goes faster, everybody knows.'],
  leathers: ['Leather shoes', 900, 'leathers', put_({ shoes: 'leathers' }), 'They squeak with authority.'],
  kolhapuri: [
    'Kolhapuri chappals',
    450,
    'kolhapuri',
    put_({ shoes: 'kolhapuri' }),
    'Hand-stitched. They break you in, not the other way round.',
  ],
  hawai: ['Rubber slippers', 120, 'hawai', put_({ shoes: 'hawai' }), 'Blue straps, white soul. Slightly slower, much happier.'],
  polish: [
    'Shoe polish and brush',
    40,
    'polish',
    do_(() => {
      addMod('pay', 1.05, 600, 'Shining shoes');
      return 'Now you can see your face. Sorry about that.';
    }, 'Slightly better tips'),
    'Cherry blossom season for shoes.',
  ],
  socks: [
    'Socks, three pairs',
    90,
    'socks',
    do_(() => {
      addMod('st', 1, 120, 'Endless breath');
      return 'Same colour, all six. A miracle.';
    }, 'No tired feet for two minutes'),
    'Six socks. Five will survive the wash.',
  ],
  /* spectacles, watches, photographs */
  aviator: ['Aviator goggles', 350, 'aviator', put_({ eyes: 'aviator' }), 'Every hero entry begins with these.'],
  wayfarer: ['Black goggles', 300, 'wayfarer', put_({ eyes: 'wayfarer' }), 'Square, dark, says nothing.'],
  roundg: ['Round tinted glasses', 280, 'roundg', put_({ eyes: 'roundg' }), 'Poet by day, driver by night.'],
  reading: ['Clear spectacles', 220, 'reading', put_({ eyes: 'reading' }), 'People will ask you for tax advice.'],
  sporty: ['Orange sports goggles', 450, 'sporty', put_({ eyes: 'sporty' }), 'For cricket, and for looking like cricket.'],
  noglass: ['No glasses', 0, 'eyedrop', put_({ eyes: null }), 'Your own two eyes.'],
  watchs: ['Steel watch', 900, 'watchs', put_({ wrist: 'watchs' }), 'Wind it every morning. The time appears by the street name.'],
  watchl: ['Leather-strap watch', 700, 'watchl', put_({ wrist: 'watchl' }), 'Gold rim, brown strap, a certain retirement feeling.'],
  watchd: ['Digital watch', 250, 'watchd', put_({ wrist: 'watchd' }), 'It beeps every hour and nobody knows how to stop it.'],
  strap: ['No watch', 0, 'clock', put_({ wrist: null }), 'Time is for passengers.'],
  clockr: [
    'Alarm clock repair',
    60,
    'clock',
    do_(() => 'It was the spring. It is always the spring.', 'It rings again'),
    'Your landlord’s, of course.',
  ],
  kada: ['Steel kada', 120, 'kada', put_({ kada: 1 }), 'A plain steel bangle for the right wrist.'],
  nokada: ['Take the kada off', 0, 'bangles', put_({ kada: 0 }), ''],
  portrait: [
    'Studio portrait',
    60,
    'frame',
    do_(() => {
      photoStudio();
      return 'Chin down. Not that down. Perfect.';
    }, 'Goes into your album'),
    'Hold still. Think of the Sea Link.',
  ],
  lens: ['Phone zoom lens', 400, 'lens', own_('lens'), 'Clips on the phone. Photo mode zooms twice as far.'],
  /* books and paper */
  history: [
    'History of the seven islands',
    90,
    'book1',
    do_(() => readStory('city'), 'A true story about the city'),
    'Second-hand, with somebody’s bus ticket inside.',
  ],
  pulp: ['Old detective novel', 40, 'book5', do_(() => readStory('pulp'), 'Two pages of suspense'), 'The butler lives in Parel.'],
  filmbook: [
    'Film songs and stories',
    60,
    'magazine',
    do_(() => readStory('film'), 'A true story about the talkies'),
    'Every page smells of popcorn.',
  ],
  trainbook: ['Railway stories', 70, 'book2', do_(() => readStory('rail'), 'A true story about the trains'), 'Published late, naturally.'],
  guide: [
    'Guide map of the city',
    120,
    'map',
    do_(() => guideMap(), 'Marks hidden brass tiffins on your map'),
    'Somebody has made small crosses on it in pencil.',
  ],
  comic: [
    'Second-hand comic',
    30,
    'comic',
    do_(() => {
      feed(5, 100);
      return 'Page nine is missing. Page nine is always missing.';
    }, 'Stamina full'),
    'He flies. In a vest.',
  ],
  newspaper: [
    'Today’s newspaper',
    5,
    'paper',
    do_(() => readNews(), 'See what they write about you'),
    'Yesterday’s rain, tomorrow’s promises.',
  ],
  diary: [
    'Diary and pen',
    40,
    'notebook',
    do_(() => {
      saveGame();
      return 'Dear diary: today I drove. (Your progress is saved.)';
    }, 'Writes down your progress'),
    'Two hundred pages for one busy life.',
  ],
  paperweight: ['Glass paperweight', 60, 'paperweight', hold_('brick'), 'Heavy. For paper, officially.'],
  pens: ['Three pens', 15, 'pen', do_(() => 'One writes, one leaks, one gets borrowed.', 'Very useful'), 'Blue, red, black.'],
  stamps: [
    'Postcard and stamps',
    10,
    'stamps',
    do_(() => {
      LIFE.gifts.home = (LIFE.gifts.home || 0) + 10;
      PL.hp = Math.min(100, PL.hp + 10);
      return 'Posted. Your grandmother in Satara will read it to the whole lane.';
    }, 'Write to Aaji in Satara'),
    'Dear Aaji, I am eating well.',
  ],
  novelg: ['Gift-wrapped novel', 90, 'book3', bag_('novel'), 'For somebody who reads faster than you.'],
  visiting: [
    'Visiting cards',
    150,
    'cards',
    do_(() => {
      addMod('pay', 1.15, 1200, 'Visiting cards');
      return 'ARJUN. TAXI. ANY TIME. I left out the poetry.';
    }, 'Better fares for twenty minutes'),
    'One hundred, slightly crooked.',
  ],
  posters: [
    'Taxi posters',
    200,
    'poster',
    do_(() => {
      addMod('pay', 1.2, 900, 'Posters everywhere');
      FARE.t = Math.min(FARE.t, 2);
      return 'They are going up on every wall that says do not stick bills.';
    }, 'Better fares for fifteen minutes'),
    'Yellow and black, what else.',
  ],
  receipts: [
    'Receipt book',
    40,
    'notebook',
    do_(() => {
      addMod('pay', 1.08, 900, 'Proper receipts');
      return 'Office people tip when there is a receipt.';
    }, 'Slightly better fares'),
    'Numbered. Honest. Rare.',
  ],
  wedcard: [
    'Wedding card samples',
    25,
    'card',
    do_(() => 'No, there is no bride’s name yet. I was only looking.', 'Just looking'),
    'Gold ink, forty-two relatives.',
  ],
  /* presents */
  bangles: ['Glass bangles, a dozen', 60, 'bangles', bag_('bangles'), 'They sound like arriving.'],
  lac: ['Lac bangles', 180, 'lac', bag_('lac'), 'Made over a coal fire, sold over an argument.'],
  goldset: ['Gold-plated set', 750, 'goldset', bag_('goldset'), 'From six feet away nobody can tell.'],
  nath: ['Maharashtrian nath', 240, 'nath', bag_('nath'), 'Pearls in the shape of a comma.'],
  bindi: ['Bindi packet', 20, 'bindi', bag_('bindi'), 'Nine kinds of red.'],
  flowers: ['Marigold garland', 40, 'flowers', bag_('flowers'), 'Fresh from Dadar at five in the morning.'],
  card: ['Greeting card', 30, 'card', bag_('card'), 'It plays a tune. You have been warned.'],
  frame: ['Photo frame', 180, 'frame', bag_('frame'), 'With two strangers smiling in it.'],
  gateway: ['Brass Gateway of India', 300, 'gateway', bag_('gateway'), 'Rather lighter than the real one.'],
  teddy: ['Teddy bear', 250, 'teddy', bag_('teddy'), 'Nobody is too old.'],
  attar: ['Bottle of attar', 350, 'perfume', bag_('perfumeg'), 'Rose and sandal. One drop lasts a week.'],
  attarme: [
    'A dab of attar for you',
    20,
    'perfume',
    do_(() => {
      addMod('pay', 1.1, 600, 'Attar');
      return 'Now you smell like a wedding.';
    }, 'Better tips for ten minutes'),
    'Behind the ears only.',
  ],
  sweetbox: ['Kaju katli box', 320, 'sweetbox', bag_('sweetbox'), 'Silver diamonds. Pass it round and two police stars forget you.'],
  pedha: ['Pedha box', 180, 'pedha', bag_('pedha'), 'For exam results and small mistakes. One star drops.'],
  barfi: ['Barfi box', 240, 'barfi', bag_('barfi'), 'Three colours, one diet, over.'],
  dryfruit: ['Dry fruit box', 420, 'dryfruit', bag_('dryfruit'), 'A bank locker you can eat.'],
  plum: ['Plum cake', 120, 'cake', bag_('plum'), 'Soaked since October.'],
  goda: ['Goda masala', 80, 'goda', bag_('goda'), 'Somebody’s grandmother’s, by the gram.'],
  garam: [
    'Garam masala tea spice',
    60,
    'masala',
    do_(() => {
      feed(20, 100);
      return 'One pinch in the flask. Your eyes are open now.';
    }, 'Stamina full'),
    'The smell reaches the traffic signal.',
  ],
  haldi: [
    'Haldi for haldi-doodh',
    30,
    'haldi',
    do_(() => {
      feed(45, 20);
      return 'Turmeric and hot milk. Aai’s orders.';
    }, 'Health +45'),
    'Yellow teeth, strong bones.',
  ],
  kesar: ['Kashmiri saffron', 450, 'kesar', bag_('kesar'), 'Weighed on a jeweller’s scale.'],
  pickle: [
    'Mango pickle',
    90,
    'pickle',
    do_(() => {
      feed(15, 60);
      addMod('hit', 1.12, 120, 'Pickle punch');
      return 'It bites. Now so do you.';
    }, 'Hits harder for two minutes'),
    'Ready since last summer.',
  ],
  papad: [
    'Udad papad',
    40,
    'papad',
    do_(() => {
      feed(10, 30);
      return 'Roasted on the spot. Crack!';
    }, 'Health +10'),
    'Rolled by ladies who do not lose arguments.',
  ],
  /* electric, hardware, sport */
  torch: ['Steel torch', 180, 'torch', own_('torch'), 'For power cuts and dark lanes. The headlight key switches it on.'],
  radio: ['Transistor radio', 650, 'radio', own_('radio'), 'Music while you walk. The radio key switches it on.'],
  bigradio: ['World-band radio', 1500, 'bigradio', own_('radio'), 'Gets London, Colombo, and the neighbour’s cordless phone.'],
  battery: [
    'Pair of batteries',
    30,
    'battery',
    do_(() => 'Roll them in your hands first. It is science.', 'For the torch and the radio'),
    'Made for torches. Used in everything.',
  ],
  fan: [
    'Pocket fan',
    250,
    'fan',
    do_(() => {
      addMod('st', 1, 300, 'Pocket breeze');
      return 'Point it at your face, not at my papers.';
    }, 'No tired legs for five minutes'),
    'Four batteries, one small monsoon.',
  ],
  bigbulb: [
    'Fuse and wire',
    45,
    'bulb',
    do_(() => {
      if (PL.hp > 20) PL.hp -= 3;
      return 'Main switch first. MAIN SWITCH FIRST!';
    }, 'A shocking experience'),
    'Repairs made at your own risk.',
  ],
  rod: ['Iron rod', 120, 'it_rod', hold_('rod'), 'For construction. Of what, we do not ask.'],
  lathi: ['Bamboo lathi', 90, 'it_lathi2', hold_('lathi2'), 'Long reach, light hands.'],
  hockey: ['Hockey stick', 450, 'it_hockey', hold_('hockey'), 'For the field. Strictly.'],
  bat: [
    'Cricket bat',
    600,
    'bat',
    do_(() => {
      if (PL.item) letGo();
      PL.hasBat = true;
      PL.weapon = 'bat';
      UI.weapon();
      return 'Kashmir willow. Oil it, love it.';
    }, 'Into your hands'),
    'Straight bat, straight life.',
  ],
  tyre: ['Old tyre', 40, 'it_tyre', hold_('tyre'), 'Swing, flowerpot or argument.'],
  cbell: [
    'Brass horn',
    90,
    'horn',
    do_(() => {
      SND.hornOn(true, { H: { eng: 'bus' } });
      setTimeout(() => SND.hornOn(false), 700);
      return 'Horn OK please!';
    }, 'Pom pom'),
    'The original social network.',
  ],
  rope: [
    'Coil of rope',
    60,
    'rope',
    do_(() => 'Sailors know forty knots. You know one, and it opens.', 'Always handy'),
    'Sixty feet, tarred.',
  ],
  flute: [
    'Bamboo flute',
    150,
    'flute',
    do_(() => {
      SND.jingle('win');
      PL.st = 100;
      return 'Sa re ga... the crows are leaving. Good sign.';
    }, 'Play a small tune'),
    'Six holes and ten years of practice.',
  ],
  umb: ['Black umbrella', 220, 'umbrella', own_('umb', C_('#17181b')), 'Opens by itself when it rains, if your hands are free.'],
  umb2: ['Maroon umbrella', 260, 'umbrellar', own_('umb', C_('#8e1f33')), 'Easy to find at the railway lost property.'],
  umbfix: [
    'Umbrella repair',
    30,
    'umbrella',
    do_(() => 'One spoke, one stitch. It will outlive us both.', 'Good as new'),
    'Every June, a queue to the corner.',
  ],
  gamcha: [
    'Checked towel',
    80,
    'gamcha',
    do_(() => {
      PL.st = 100;
      return 'Neck, face, seat, windscreen. In that order.';
    }, 'Stamina full'),
    'Never leave home without it.',
  ],
  /* rooms */
  bath: [
    'Hot bucket bath',
    40,
    'bath',
    do_(() => {
      feed(35, 100);
      addMod('pay', 1.08, 600, 'Freshly bathed');
      return 'Water stops at nine. Be quick.';
    }, 'Health +35, better tips'),
    'One bucket, one mug, one song.',
  ],
  nap: [
    'A bed for an hour',
    120,
    'bed',
    do_(() => {
      napHere(1);
      return 'Room four. Mind the fan.';
    }, 'Health full, an hour goes by'),
    'The mattress remembers better days.',
  ],
  sitdown: [
    'Sit down, tell me something',
    0,
    'chai2',
    do_(() => {
      cafeSit();
      return false;
    }, 'Rest your legs and listen'),
    'A chair, a marble table, and all the time in the world.',
  ],
  /* hair */
  capoff: ['Haircut, cap off', 80, 'trim', put_({ head: 'bare' }), 'Short at the sides, honest on top.'],
  capon: ['Put the old cap back on', 0, 'capb', put_({ head: 'cap' }), 'Like meeting an old friend.'],
  capk: ['Canvas cap', 110, 'capb', put_({ head: 'khaki' }), 'Faded in all the right places.'],
  beard0: ['Clean shave', 40, 'razor', put_({ beard: 0, shave: 1 }), 'Alum, slap, mirror.'],
  beard1: ['Moustache', 50, 'razor', put_({ beard: 1, shave: 1 }), 'Policemen salute it by mistake.'],
  beard2: ['Full beard', 60, 'razor', put_({ beard: 2, shave: 0 }), 'Three weeks of growth in three minutes. Do not ask.'],
  beard3: ['Stubble', 40, 'razor', put_({ beard: 3, shave: 1 }), 'The hero in the second half.'],
  grey: ['Let the grey show', 30, 'champi', put_({ age: 0.55 }), 'Salt, pepper and experience.'],
  black: ['Black hair dye', 70, 'hairoil', put_({ age: 0 }), 'Twenty years younger, one stained towel.'],
  champi: [
    'Head massage',
    60,
    'champi',
    do_(() => {
      feed(40, 100);
      addMod('run', 1.05, 120, 'Light head');
      return 'Tel maalish! Now your head belongs to you again.';
    }, 'Health +40, stamina full'),
    'He cracks your neck and three of your worries.',
  ],
  hottowel: [
    'Hot towel',
    20,
    'towelhot',
    do_(() => {
      feed(20, 60);
      return 'Aaah. That is the sound I like.';
    }, 'Health +20'),
    'Straight from the steamer.',
  ],
};
/* which board sells what; the first few are always there, the rest change from shop to shop */
const STOCKX = [
  'thali idli dosa wada poori filter chaas',
  'chai masalachai bunmaska omelette khari1 creamroll biscuit',
  'biscuit farsan soap sodab matches milk candle chips crate',
  'patchup bandage tablets ors balm syrup tonic eyedrop',
  'vada schez samosa misal bhaji pavbhaji chai',
  'pantk pantb pantg pantd pantw shirtk shirtb shirtg safari safari2 pantm',
  'iranichai bunmaska brun kheema akuri mawa raspberry sitdown',
  'sweetbox pedha ladoo jalebi gulab barfi dryfruit farsan',
  'torch radio battery fan bulb bigbulb lens',
  'history guide pulp trainbook filmbook comic newspaper novelg',
  'paan1 paan2 elaichi saunf soda coconut newspaper matches',
  'saree nauvari paithani shawl dupatta kurta1 kurta2 kurta3',
  'aviator wayfarer roundg reading sporty noglass eyedrop',
  'vegthali nap bath chai sitdown fishfry',
  'umb umb2 umbfix gamcha',
  'watchs watchl watchd clockr battery strap',
  'mosambi cane melon coconut kokum aamras fruitplate falooda',
  'canvas runner kolhapuri leathers hawai polish socks',
  'biscuit chikki coco sodab soap farsan milk haldi stool matches',
  'bangles lac goldset kada nath bindi nokada',
  'portrait lens frame battery card',
  'flute radio battery card',
  'pavs khari nankhatai mawa creamroll toast plum brun',
  'fishthali prawn fishfry solkadhi vegthali sitdown',
  'visiting posters receipts newspaper wedcard pens',
  'cbell rod tyre torch rope battery',
  'capoff beard0 beard1 beard2 beard3 champi hottowel capon capk black grey',
  'checkup brush tablets ors',
  'guide diary pens comic stamps newspaper paperweight',
  'mirchi goda garam haldi pickle papad kesar',
  'card gateway teddy frame hockey bat attar attarme flowers',
  'filter blackcoffee coldcoffee cutlet omelette sitdown',
  'radio torch bigradio battery fan bigbulb',
  'rod lathi torch ration tinfruit rope biscuit',
].map(s => s.split(' '));
/* what the shopkeepers say. The first list is for everybody */
const HELLO = [
    'Aaiye, aaiye!',
    'Yes boss, tell me.',
    'Come inside, it is raining somewhere.',
    'Only looking also is free.',
    'For taxi drivers, special price. Higher.',
    'Aaj kya chahiye, bhau?',
    'Mind the step. The last one did not.',
  ],
  AGAIN = [
    'Again you! I will put your photo on the wall.',
    'The usual?',
    'Arjun! My best customer who never buys enough.',
    'Back so soon? I must be cheap.',
  ];
const HELLOX = {
  0: ['Sit anywhere, share the table.', 'Rice plate is ready. Rice plate is always ready.'],
  1: ['Cutting or full? Full is only two cuttings.', 'Tapri talk is free, chai is ten.'],
  3: ['Prescription? Never mind, show me where it hurts.', 'Bleeding is extra. Joking!'],
  4: ['Two vada pav? Three? Say three.', 'Chutney dry or wet or both? Both.'],
  5: ['Stand straight. You are not that thin.', 'Measure twice, cut once, deliver late.'],
  6: ['No talking loudly, no combing hair, no discussing politics. What will you have?', 'Two chairs free. One has all its legs.'],
  7: ['One taste is free. Two tastes is theft.', 'For whom? Everybody says for guests.'],
  8: ['If it does not work, it was working when you bought it.', 'Original piece. Nearly.'],
  9: ['Ask me for any book. I will find another one.', 'Read here, but turn the pages quietly.'],
  10: ['Meetha, sada, or life story?', 'The usual leaf for the usual man.'],
  11: ['Two hundred colours of red, sir. Sit, sit.', 'For wife? For mother? For peace at home?'],
  12: ['Read the last line. No, that is the electricity bill.', 'You look like somebody in these.'],
  13: ['Room by the hour, bath by the bucket, thali by the plate.', 'No visitors, no cooking, no ghosts.'],
  14: ['Rain is my marketing department.', 'Every June I become a rich man for eleven weeks.'],
  15: ['Your time has come. Sorry. Shop joke.', 'All watches here are correct twice a day.'],
  16: ['With ice, without ice, without questions?', 'The mixer is loud, the juice is not.'],
  17: ['Size? Never mind the size, feel the comfort.', 'Walk up to the door and back. Not further!'],
  19: ['Small wrist? Big wrist? Whose wrist?', 'Listen to this one. Chhan-chhan!'],
  20: ['Smile with the eyes. Other eyes.', 'Passport in five minutes, fame in ten.'],
  22: ['Just out of the oven. Careful!', 'At five in the morning this street smells of heaven.'],
  23: ['The fish came by boat, not by truck.', 'Eat with the hand. The spoon has no feelings.'],
  24: ['Hundred copies or thousand? Same trouble.', 'One spelling mistake is included in the price.'],
  26: ['Haircut, shave, or political opinion?', 'Sit. Who did this to you last time?'],
  27: ['Open wide. Wider. That is a taxi garage in there.', 'This will not hurt me at all.'],
  28: ['Exams are coming. Exams are always coming.', 'Ruler, eraser, courage?'],
  29: ['Do not sneeze near the turmeric.', 'Kolhapuri or for normal people?'],
  30: ['Birthday? Anniversary? Apology?', 'Apologies are our biggest section.'],
  31: ['We have had this table since 1948. Please do not lean.', 'Strong, or stronger?'],
  32: ['Bass, treble and one loose wire.', 'It needs a slap on the left side. Not you, the set.'],
  33: ['Everything a ship needs. Also socks.', 'Captain or cook?'],
};
/* gossip: jokes, and a true hint now and then */
const GOSSIP = [
  'They say forty brass tiffins went missing from a dabbawala’s cycle. Whoever finds one hears a bell.',
  'The lift in this building is under repair since my wedding.',
  'Marine Drive lamps look like a necklace only from Malabar Hill. From here they look like lamps.',
  'When it pours, passengers pay more. When it floods, they pay in advance.',
  'Police forget you in a minute if they cannot see you. My wife remembers since 1996.',
  'Hit a jeep and they come in jeeps. Give a box of kaju katli and they come for seconds.',
  'My nephew says kick the tyres before buying. The car, not the owner.',
  'The crews fight in turns, like a queue. Watch the arm go back, then block.',
  'If your engine smokes, take her to Kaka’s garage. If you smoke, go to the chemist.',
  'A fresh coat of paint and nobody knows the taxi. That is not advice. That is chemistry.',
  'The sea link at night, windows down. That is my whole religion.',
  'Buy a proper map. Somebody in the book bazaar marks the tiffins with small crosses.',
  'Meter down, blood pressure up.',
  'There are two kinds of people: those with umbrellas and those with mine.',
  'The pigeons at the Gateway have a union. A strong one.',
  'In May we complain of heat, in July of rain, in December of tourists.',
  'Red shoes are faster. I sell shoes, I should know.',
  'A present to the right person comes back double. Ask any politician. No, do not ask.',
  'I have seen Rocky eat three misals and cry. So he is human.',
  'That corner? It was a corner in my father’s time also.',
  'If you must fall in the sea, do it near a fishing boat.',
  'The train is on time today. Everybody missed it.',
  'My shutter has a voice. At night it says my name.',
  'A cutting chai is not half a chai. It is a full chai that respects your time.',
];
/* ---------- what is on these particular shelves ---------- */
const usable = id => {
  const g = GOODX[id];
  if (!g) return false;
  const f = g[3];
  if (f.t !== 'look') return true;
  const o = f.o;
  if (o.top && !canTop(o.top)) return false;
  if (o.head && !canHead(o.head)) return false;
  if (('beard' in o || 'age' in o) && !LOOKNEW()) return false;
  return true;
};
function stockOf(s) {
  if (s.stock) return s.stock;
  const all = STOCKX[s.board].filter(usable),
    keep = all.slice(0, 5),
    rest = all.slice(5),
    want = Math.min(8, all.length) - (s.h(9) < 0.5 && all.length > 6 ? 1 : 0);
  for (let i = 0; keep.length < want && rest.length; i++) keep.push(rest.splice(Math.floor(s.h(20 + i) * rest.length), 1)[0]);
  const k = 0.9 + s.h(8) * 0.24;
  return (s.stock = keep.map(id => [id, priceAt(GOODX[id][1], k)]));
}
const priceAt = (p, k) =>
  p <= 0 ? 0 : p < 20 ? Math.max(1, Math.round(p * k)) : p < 200 ? Math.round((p * k) / 5) * 5 : Math.round((p * k) / 10) * 10;
const fxText = f =>
  f.t === 'eat'
    ? f.hp >= 95
      ? 'Health and stamina full'
      : 'Health +' + f.hp + (f.st >= 95 ? ', stamina full' : f.st ? ', stamina +' + f.st : '')
    : f.t === 'bag'
      ? BAGIT[f.id].g
        ? 'A present, or for later'
        : BAGIT[f.id].hot
          ? 'Goes in your bag'
          : 'For your bag'
      : f.t === 'item'
        ? 'Into your hands'
        : f.t === 'own'
          ? f.id === 'umb'
            ? 'For rainy days'
            : 'Yours to keep'
          : f.t === 'look'
            ? f.o.shoes
              ? SHOES[f.o.shoes].k >= 1
                ? '+' + Math.round(SHOES[f.o.shoes].k * 100 - 100) + '% running speed'
                : 'Comfort first'
              : 'Try it on'
            : f.s || '';
const same3 = (a, b) => Array.isArray(a) && Array.isArray(b) && a.every((v, i) => Math.abs(v - b[i]) < 0.004);
const hasLook = o_ => {
  const o = lookFull(o_);
  return Object.keys(o).every(k => {
    const a = LIFE.look[k],
      b = o[k];
    return Array.isArray(b)
      ? same3(a, b)
      : (a || null) === (b || null) || (k === 'top' && (a || 'shirt') === b) || (k === 'head' && (a || 'cap') === b);
  });
};
const NOROOM = () => {
  panelSay(
    PANEL.o && PANEL.o.who,
    bagRoom() > 0 ? 'Nine is enough of anything. Use one first.' : 'Your bag is full. Eat something, or send a present.',
  );
  SND.jingle('fail');
  return false;
};
/* one line of the panel for one thing on the shelf */
function goodRow(id, p) {
  const [n, , pic, f, d] = GOODX[id],
    r = { id, n, p, pic, s: fxText(f), d };
  if (f.t === 'look') {
    r.look = () => {
      lookApply(f.o);
    };
    r.has = () => (hasLook(f.o) ? 'WEARING' : LIFE.own['w_' + id] ? 'OWNED' : false);
    r.on = () => {
      lookSet(f.o);
      SND.step(0.6);
    };
    r.buy = () => {
      LIFE.own['w_' + id] = 1;
      lookSet(f.o);
      SND.step(0.6);
      return PRAISE[Math.floor(rng() * PRAISE.length)];
    };
    if (!f.o.shoes && !('wrist' in f.o)) r.show = false;
    if (p === 0) {
      r.has = () => (hasLook(f.o) ? 'NOW' : false);
    }
  } else if (f.t === 'own') {
    r.has = () => !!LIFE.own[f.id] && (f.id !== 'umb' || same3(LIFE.own.umb, f.v));
    r.buy = () => {
      LIFE.own[f.id] = f.v;
      return 'Use it well.';
    };
  } else if (f.t === 'bag') {
    r.buy = () => {
      if (!bagAdd(f.id)) return NOROOM();
      return LIFE.bag[f.id] > 1
        ? 'That makes ' + LIFE.bag[f.id] + ' in the bag.'
        : 'In your bag it goes.  (' + (PAD.on ? 'it is in the phone, under Bag' : 'bag: ' + BIND.bag[0]) + ')';
    };
  } else if (f.t === 'item')
    r.buy = () => {
      if (PL.item) letGo();
      const t = newItem(f.k, PL.x, PL.y, PL.z);
      t.mine = true;
      const s = PL.yaw;
      take(t);
      PL.yaw = s;
      return 'Careful with that.';
    };
  else if (f.t === 'eat')
    r.buy = () => {
      favBump(id);
      if (f.m) addMod(...f.m);
      eatNow(pic, f.drink);
      feed(f.hp, f.st);
      if (f.after && LIFE.eat)
        LIFE.eat.fin = () => {
          if (!PL.item && !PL.on) {
            const t = newItem(f.after, PL.x, PL.y, PL.z);
            t.mine = true;
            const s = PL.yaw;
            take(t);
            PL.yaw = s;
          }
        };
      return YUM[Math.floor(rng() * YUM.length)];
    };
  else r.buy = () => f.f();
  return r;
}
/* what he always has here: after three times they start making it when they see him */
const favBump = id => {
    const s = PANEL.o && PANEL.o.shop;
    if (!s || !s.id) return;
    const F = LIFE.fav || (LIFE.fav = {}),
      q = F[s.id] || (F[s.id] = {});
    q[id] = (q[id] || 0) + 1;
    const k = Object.keys(F);
    if (k.length > 60) delete F[k[0]];
  },
  favOf = s => {
    const q = LIFE.fav && LIFE.fav[s.id];
    if (!q) return null;
    const id = Object.keys(q).sort((a, b) => q[b] - q[a])[0];
    return q[id] > 2 && stockOf(s).some(x => x[0] === id) ? id : null;
  };
const usualRow = s => {
  const id = favOf(s);
  if (!id) return null;
  const p = stockOf(s).find(x => x[0] === id)[1],
    r = goodRow(id, Math.max(1, Math.round(p * 0.9)));
  r.n = 'The usual: ' + r.n.toLowerCase();
  r.d = 'Ten per cent off for a face they know.';
  return r;
};
const PRAISE = [
    'Hero! Total hero!',
    'It was made for you. Or for somebody very near you.',
    'Now even your meter will look at you.',
    'Do not take it off. I threw the old one away.',
    'Your mother will ask who you are.',
  ],
  YUM = [
    'Hot, no? Blow on it.',
    'Slowly, slowly. The city will wait.',
    'Good? Of course good.',
    'One more? No? I will ask again.',
    'That is how you eat after an honest day.',
  ];
/* ---------- things people will buy from you ---------- */
const SELLX = {
  bottle: [5, [2, 18, 16, 1, 10, 33]],
  coco: [20, [16, 10, 18, 7, 0, 23]],
  crate: [90, [2, 16, 18, 33, 23]],
  carton: [12, [24, 28, 9, 2, 18, 8, 32]],
  stool: [30, [1, 4, 26, 0, 31, 6]],
  can: [110, [7, 1, 22, 6, 31]],
  tyre: [25, [25, 17, 33]],
  rod: [40, [33, 25, 32, 8]],
  lathi2: [30, [33, 14]],
  hockey: [160, [30]],
  plank: [8, [22, 33, 25]],
  brick: [3, [33]],
};
function sellRow(s) {
  const k = PL.item,
    q = k && SELLX[k];
  if (!q || !q[1].includes(s.board)) return null;
  return {
    n: 'Sell: ' + IT[k].n,
    p: -Math.max(1, Math.round(q[0] * (0.85 + s.h(12) * 0.4))),
    pic: 'it_' + k,
    s: 'You are holding it',
    d: 'Second-hand, first-class.',
    buy: () => {
      PL.item = null;
      PL.weapon = 'fist';
      UI.weapon();
      return ['Hm. Fine. I did not see where it came from.', 'For you, a very average price.', 'I will clean it and sell it back to you.'][
        Math.floor(rng() * 3)
      ];
    },
  };
}
/* everything this kind of shop has, tried on in front of the glass */
const fitRow = s => {
  const has = f =>
      stockOf(s).some(([id]) => {
        const g = GOODX[id][3];
        return g.t === 'look' && f(g.o);
      }),
    tab = has(o => o.top || o.pant)
      ? 0
      : has(o => o.shoes)
        ? 2
        : has(o => 'head' in o || 'beard' in o)
          ? has(o => 'beard' in o)
            ? 4
            : 3
          : 5;
  return {
    n: tab === 4 ? 'The barber’s mirror' : s.stall ? 'Try things on' : 'Fitting room',
    p: 0,
    pic: tab === 2 ? 'canvas' : tab > 3 ? 'razor' : 'shirt',
    s: 'Every colour he has, on you',
    d: s.stall ? 'Behind a bedsheet that his cousin holds up. Nobody looks. Much.' : 'A small room, a round stage, and nobody laughs.',
    show: false,
    buy: () => {
      closePanel();
      openWardrobe('shop', s, null, tab);
    },
  };
};
/* ---------- walking up to the counter ---------- */
function shopOpen(s) {
  if (PANEL.on || PL.busy > 0) return;
  const owe = BZ.owe[s.id],
    who = bzWho(s),
    k = s.stall ? s.stall.p : bzKeeper(s),
    n = (BZ.met[s.id] = (BZ.met[s.id] || 0) + 1),
    wear = !owe && stockOf(s).some(([id]) => GOODX[id][3].t === 'look');
  if (Object.keys(BZ.met).length > 400) delete BZ.met[Object.keys(BZ.met)[0]];
  /* step up to the front of the shop and face it */ const ku = k ? (k.x - s.x) * s.f.c - (k.z - s.z) * s.f.s : 0,
    u = k ? clamp(ku, -0.9, 0.9) + (ku > 0 ? -0.55 : 0.55) : 0,
    q = bzP(s, u, k ? 1.35 : 1.15),
    free = !distSolid(q[0], q[1], 0.3);
  /* to try things on he turns his back to the shop and looks into the street, where the light is */ LIFE.pose = {
    st: 'idle',
    p: [PL.x, PL.y, PL.z, PL.yaw],
    to: s.stall
      ? /* he is at the stall already: he only turns to it */ [
          PL.x,
          PL.y,
          PL.z,
          wear ? s.yaw : k ? Math.atan2(k.x - PL.x, k.z - PL.z) : s.yaw + PI,
        ]
      : [free ? q[0] : PL.x, PL.y, free ? q[1] : PL.z, s.yaw + (wear ? 0 : PI + (k ? (ku > 0 ? -0.45 : 0.45) : 0))],
    t: 0,
  };
  if (k) {
    /* the man at the stall keeps frying */ if (!s.stall) {
      k.st = 'talk';
      k.tm = 20;
    }
    SND.shout(k);
  }
  const L = HELLOX[s.board],
    hello =
      favOf(s) && !owe
        ? pickL([
            'The usual, Arjun bhau? It is already on the fire.',
            'I saw your taxi and started pouring.',
            'Same as always? Same as always.',
          ])
        : owe
          ? 'You! First pay for the ' + IT[owe.k].n.toLowerCase() + '.'
          : n > 3 && rng() < 0.5
            ? AGAIN[Math.floor(rng() * AGAIN.length)]
            : L && rng() < 0.75
              ? L[Math.floor(rng() * L.length)]
              : HELLO[Math.floor(rng() * HELLO.length)];
  const rows = () =>
    BZ.owe[s.id]
      ? [
          {
            n: 'Pay for the ' + IT[owe.k].n.toLowerCase(),
            p: owe.p,
            pic: 'it_' + owe.k,
            s: 'Then we are friends again',
            d: 'He has already told the next three shops.',
            buy: () => {
              delete BZ.owe[s.id];
              WANTED.heat = Math.max(0, WANTED.heat - 0.3);
              return 'Good. Now, what can I do for you?';
            },
          },
        ]
      : [
          sellRow(s),
          usualRow(s),
          wear && LOOKNEW() && CUT.C ? fitRow(s) : null,
          ...stockOf(s).map(([id, p]) => goodRow(id, p)),
          {
            n: 'Chat for a minute',
            p: 0,
            pic: 'chai',
            s: 'News, jokes, advice',
            d: '',
            show: false,
            buy: () => {
              if (k && !s.stall) {
                k.st = 'talk';
                k.tm = 9;
              }
              return GOSSIP[(Math.floor(s.h(13) * GOSSIP.length) + (s.say = (s.say || 0) + 1) * 7) % GOSSIP.length];
            },
          },
        ];
  openPanel({
    board: s.stall ? undefined : s.board,
    dev: s.stall ? s.dev : undefined,
    title: s.name,
    who,
    line: hello,
    rows,
    shop: s,
    look: r => {
      if (wear && !r.look) lookApply();
    },
    close: () => {
      lookApply();
      if (s.stall && wear && LIFE.pose && LIFE.pose.p) LIFE.pose.p[3] = PL.yaw = Math.atan2(s.stall.x - PL.x, s.stall.z - PL.z);
      LIFE.pose = null;
      if (k && !s.stall) {
        k.st = 'idle';
        k.tm = 6;
      }
    },
    cam: () => shopCam(s, k, wear),
    turn: wear,
    light: wear ? 1 : 0.8,
  });
}
/* over his shoulder at the counter; or, for things you wear, round to the front of him */
function shopCam(s, k, wear) {
  if (wear) {
    const r = PANEL.L && PANEL.L[PANEL.i],
      f = r && r.id && GOODX[r.id][3];
    return wearCam(f && f.t === 'look' ? f.o : null);
  }
  const x = k ? (PL.x + k.x) / 2 : (PL.x + s.x) / 2,
    z = k ? (PL.z + k.z) / 2 : (PL.z + s.z) / 2;
  if (s.side === undefined) {
    let b = -1;
    for (const q of [0.62, -0.62, 0.25, -0.25]) {
      const c = clearCam(x, 1.5, z, x + Math.sin(s.yaw + q) * 3, 1.9, z + Math.cos(s.yaw + q) * 3),
        d = hyp(c[0] - x, c[2] - z);
      if (d > b + 0.3) {
        b = d;
        s.side = q;
      }
    }
  }
  return camAt(x, PL.y + 1.22, z, s.yaw + s.side, 2.9, 0.13, 0.3, 42);
}
/* close to whatever part of him is being dressed */
function wearCam(o) {
  const near = o && ('eyes' in o || 'beard' in o || 'head' in o || 'age' in o) && !o.top,
    wrist = o && ('wrist' in o || 'kada' in o),
    foot = o && o.shoes,
    leg = o && o.pant && !o.top;
  return near
    ? camAt(PL.x, PL.y + 1.6, PL.z, PL.yaw + 0.35, 1.05, 0.02, 0.34, 30)
    : foot
      ? camAt(PL.x, PL.y + 0.22, PL.z, PL.yaw + 0.55, 1.35, 0.28, 0.32, 34)
      : wrist
        ? camAt(PL.x, PL.y + 0.98, PL.z, PL.yaw + ('kada' in o ? -0.7 : 0.7), 1.35, 0.1, 0.32, 34)
        : camAt(PL.x, PL.y + (leg ? 0.88 : 1.08), PL.z, PL.yaw + 0.32, leg ? 3.2 : 2.8, 0.05, 0.34, 38);
}
/* the short walk to the counter */
HOOK.sim.push(dt => {
  const q = LIFE.pose;
  if (!q || !q.to || !q.p) return;
  q.t = Math.min(1, q.t + dt * 2.2);
  const k = smooth(0, 1, q.t);
  if (!q.from) q.from = q.p.slice();
  q.p = [lerp(q.from[0], q.to[0], k), q.from[1], lerp(q.from[2], q.to[2], k), q.from[3] + wrapA(q.to[3] - q.from[3]) * k];
});
/* ---------- reading ---------- */
const READ = {
  city: [
    [
      'Seven islands',
      'Colaba, Old Woman’s Island, Bombay, Mazagaon, Parel, Worli and Mahim were once separate islands. Over many decades the water between them was filled in, until by the middle of the nineteenth century they were one piece of land. When a street here floods in July, the sea is only remembering.',
    ],
    [
      'A wedding present',
      'In 1661 Bombay was promised to King Charles II of England in the marriage treaty with Catherine of Braganza of Portugal. A few years later he rented the whole place to the East India Company for ten pounds a year. Every landlord in the city still tells this story with tears in his eyes.',
    ],
    [
      'The gate and the ship',
      'The Gateway of India was planned to mark a royal visit in 1911, but the king was shown a cardboard model: the real arch was finished only in 1924. In February 1948 the last British troops walked out through it.',
    ],
    [
      'The hotel by the water',
      'The Taj Mahal Palace opened in December 1903, about twenty years before the Gateway stood in front of it. For travellers coming in from the sea it was the first big thing they saw.',
    ],
    [
      'The curved road',
      'Marine Drive stands on land won from Back Bay. Its Art Deco houses went up in the 1930s and 40s. Together with the Victorian buildings round the Oval they became a World Heritage site in 2018.',
    ],
  ],
  rail: [
    [
      'The first train',
      'On 16 April 1853 India’s first passenger train left Bori Bunder for Thane: fourteen carriages, about four hundred guests, three engines called Sahib, Sindh and Sultan, and a twenty-one gun salute. Thirty-four kilometres took about an hour.',
    ],
    [
      'A station like a palace',
      'The terminus by Frederick William Stevens took about ten years to build and opened in the 1880s. Look for the carved peacocks and monkeys. It has been a World Heritage site since 2004.',
    ],
    [
      'Lunch on time',
      'Dabbawalas have carried home-cooked lunch across the city since about 1890. Colours, numbers and letters painted on the lid tell each box where to go. No app, no paper, and most boxes change hands several times.',
    ],
  ],
  film: [
    [
      'Silent, then not',
      'Dadasaheb Phalke’s Raja Harishchandra was first shown to the public in Bombay in May 1913. Eighteen years later, on 14 March 1931, Alam Ara opened at the Majestic cinema: the first Indian film that talked. The police were called to control the crowd.',
    ],
    [
      'One rupee a ticket',
      'In July 1896, half a year after Paris, six short films by the Lumière brothers were shown at Watson’s Hotel near Kala Ghoda. The ticket cost one rupee, and nobody asked for popcorn.',
    ],
    [
      'Hoardings by hand',
      'For most of a century film posters here were painted by hand on ladders four floors up. The heroine’s nose alone could be as long as a taxi.',
    ],
  ],
  pulp: [
    [
      'The Butler of Parel, page 114',
      '“Nobody leaves this chawl,” said Inspector Gaitonde, and forty-three people went on leaving. Somewhere a pressure cooker whistled three times. That was the signal. Or it was dal.',
    ],
    [
      'Death Takes a Double-Decker, page 61',
      'The conductor punched the ticket. Too neatly. “You are no conductor,” she breathed. “Madam,” he said, “with this traffic, neither are you leaving.”',
    ],
    ['The Seventh Umbrella, page 9', 'Seven black umbrellas in the stand. Six dry. One dripping. And it had not rained since Tuesday.'],
  ],
};
function readStory(k) {
  const L = READ[k],
    i = LIFE.stories[k] || 0,
    [h, t] = L[i % L.length];
  LIFE.stories[k] = i + 1;
  showPage(h, t, k === 'pulp' ? 'Fiction, thank God' : 'Story ' + ((i % L.length) + 1) + ' of ' + L.length);
  return undefined;
}
function showPage(h, t, sub) {
  const o = PANEL.o,
    back = () => {
      openPanel(o);
    };
  setTimeout(() => {
    if (!PANEL.on) return;
    openPanel({
      title: sub || '',
      dev: 'वाचन',
      page: '<h3>' + esc(h) + '</h3><p>' + esc(t) + '</p>',
      rows: [{ n: h, p: null, show: false, buy: back }],
      verb: 'Close the book',
      back: 'Back',
      up: back,
      close: o && o.close,
      cam: o && o.cam,
      light: o && o.light,
      noItem: 1,
    });
  }, 0);
}
function readNews() {
  const n = TURF.filter(t => t.own).length,
    L = [
      n === 6
        ? 'SIX OUT OF SIX: DRIVERS’ UNION RUNS THE SOUTH'
        : n
          ? 'TAXI DRIVER FREES ' + TURF.find(t => t.own).area.toUpperCase()
          : 'CREWS TIGHTEN HOLD ON SIX NEIGHBOURHOODS',
      WANTED.stars
        ? 'POLICE SEEK MAN IN ' + (LIFE.look.top === 'kurta' ? 'KURTA' : LIFE.look.head === 'bare' ? 'LOOSE SHIRT, NO CAP' : 'DARK CAP')
        : 'POLICE REPORT QUIET NIGHT, BLAME CRICKET',
      GAME.stats.fares > 12
        ? 'CABBIE CARRIES ' + GAME.stats.fares + ' PASSENGERS, STILL SMILES'
        : 'COMMUTERS ASK: WHERE ARE ALL THE TAXIS?',
      WX.rain > 0.3 ? 'RAIN: CITY SURPRISED, AS EVERY YEAR' : 'WEATHER: DRY SPELL, UMBRELLA SELLERS WORRIED',
    ];
  showPage(
    L[0],
    L.slice(1).join('.  ') + '.  Small ads: bridegroom wanted, own flat, no taxi drivers. Lost, one parrot, answers to nobody.',
    'The Evening Local',
  );
  return undefined;
}
function guideMap() {
  const n = typeof tiffinHint === 'function' ? tiffinHint(5) : 0;
  return n
    ? n + ' small crosses. I did not make them. Look for something shining.'
    : 'All the crosses on this one are already on your map.';
}
/* ---------- a nap, a chair, a portrait ---------- */
function napHere(h) {
  closePanel();
  fadeTo(
    () => {
      PL.hp = 100;
      PL.st = 100;
      passTime(h);
      saveGame();
    },
    'झोप',
    h > 1 ? 'You sleep like a parked bus' : 'One hour, one dream, no passengers',
  );
}
function passTime(h) {
  if (typeof DAY !== 'undefined' && DAY && Number.isFinite(DAY.h)) {
    setHour(DAY.h + h);
  } else if (h > 2) setTOD((todIndex + 1) % TOD.length);
}
const FLASH = { el: null };
function flash() {
  let e = FLASH.el;
  if (!e) {
    e = FLASH.el = document.createElement('div');
    e.style.cssText = 'position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:8';
    document.body.appendChild(e);
  }
  e.style.transition = 'none';
  e.style.opacity = 0.92;
  void e.offsetWidth;
  e.style.transition = 'opacity .5s';
  e.style.opacity = 0;
  SND.clank(0.12);
}
const ALBUM = [];
let grab = null;
{
  const rf = renderFrame;
  renderFrame = function (a, b) {
    rf(a, b);
    if (grab) {
      const f = grab;
      grab = null;
      try {
        f(renderer.domElement);
      } catch (e) {
        console.warn('photo', e.message);
      }
    }
  };
}
/* crop: [centre x, top, -, height] as parts of the picture */
function keepPhoto(cv0, crop) {
  const W = 960,
    c = cv(crop ? 540 : W, crop ? 640 : Math.round((W * cv0.height) / cv0.width)),
    g = c.getContext('2d');
  if (crop) {
    const h = cv0.height * crop[3],
      w = (h * 540) / 640;
    g.drawImage(cv0, cv0.width * crop[0] - w / 2, cv0.height * crop[1], w, h, 0, 0, 540, 640);
  } else g.drawImage(cv0, 0, 0, c.width, c.height);
  ALBUM.unshift({ c, t: hhmm(clockH()), at: UI.ls || '' });
  if (ALBUM.length > 12) ALBUM.pop();
  return c;
}
function photoStudio() {
  const P = PANEL,
    o = P.o,
    cam = o.cam;
  o.cam = () => camAt(PL.x, PL.y + 1.42, PL.z, PL.yaw, 1.35, 0.02, 0.32, 32);
  setTimeout(() => {
    if (P.o !== o) return;
    flash();
    grab = c => {
      keepPhoto(c, [0.66, 0.06, 0, 0.88]);
    };
    setTimeout(() => {
      o.cam = cam;
    }, 900);
  }, 1100);
}
const CHAIRS = { m: null };
function chairMesh() {
  if (CHAIRS.m) return CHAIRS.m;
  const g = new GB(2600),
    W = K.wood;
  const chair = (x, z, r) => {
    g.push();
    g.sub(x, 0, z, r);
    g.mat(W, 0x7a4a26, 0.45);
    g.lathe(
      0,
      0,
      [
        [0.001, 0.435],
        [0.2, 0.435],
        [0.21, 0.45],
        [0.2, 0.468],
        [0.001, 0.47],
      ],
      20,
    );
    for (const [a, b] of [
      [-0.15, 0.15],
      [0.15, 0.15],
    ])
      g.tube(
        [
          [a, 0.44, b],
          [a * 1.2, 0, b * 1.15],
        ],
        0.013,
        7,
        0.011,
      );
    for (const s of [-1, 1])
      g.tube(
        [
          [s * 0.19, 0, -0.2],
          [s * 0.165, 0.45, -0.155],
          [s * 0.165, 0.72, -0.19],
          [s * 0.11, 0.9, -0.215],
          [0, 0.945, -0.22],
        ],
        0.013,
        7,
      );
    g.tube(
      [
        [-0.12, 0.47, -0.17],
        [-0.1, 0.7, -0.195],
        [0, 0.8, -0.205],
        [0.1, 0.7, -0.195],
        [0.12, 0.47, -0.17],
      ],
      0.01,
      6,
    );
    g.tube(
      Array.from({ length: 17 }, (_, i) => [Math.sin((i / 16) * TAU) * 0.155, 0.2, Math.cos((i / 16) * TAU) * 0.155]),
      0.007,
      5,
    );
    g.pop();
  };
  g.at(0, 0, 0, 0);
  chair(0, -0.42, 0);
  chair(0.0, 0.92, PI);
  g.mat(K.metal, 0x23201e, 0.4, 0.5);
  g.lathe(
    0,
    0.25,
    [
      [0.21, 0],
      [0.21, 0.02],
      [0.05, 0.05],
      [0.026, 0.1],
      [0.026, 0.66],
      [0.06, 0.7],
      [0.14, 0.715],
    ],
    16,
  );
  g.mat(K.stone, 0xffffff, 0.22);
  g.lathe(
    0,
    0.25,
    [
      [0.001, 0.715],
      [0.33, 0.715],
      [0.345, 0.725],
      [0.345, 0.742],
      [0.33, 0.75],
      [0.001, 0.75],
    ],
    28,
  );
  const m = (CHAIRS.m = new THREE.Mesh(g.geo(), MAT.kit));
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  m.layers.set(LAYER_DYN);
  m.visible = false;
  scene.add(m);
  return m;
}
/* a chair and a marble table appear while the picture is dark; he sits, eats and listens */
function cafeSit() {
  const s = PANEL.o.shop,
    who = bzWho(s),
    k = bzKeeper(s);
  closePanel();
  const ku = k ? (k.x - s.x) * s.f.c - (k.z - s.z) * s.f.s : 0,
    q = bzP(s, ku > 0 ? -0.75 : 0.75, 1.55),
    yaw = s.yaw + (ku > 0 ? PI / 2 : -PI / 2);
  fadeQuick(() => {
    const m = chairMesh();
    m.position.set(q[0], CURB, q[1]);
    m.rotation.y = yaw;
    m.visible = true;
    LIFE.pose = { st: 'sit', p: [q[0] - Math.sin(yaw) * 0.42, CURB - 0.095, q[1] - Math.cos(yaw) * 0.42, yaw] };
    PL.person.cl = null;
    const L = GOSSIP.slice().sort(() => rng() - 0.5);
    let n = 0;
    openPanel({
      board: s.board,
      title: s.name,
      who,
      line: L[n++],
      turn: 1,
      verb: 'Choose',
      back: 'Get up',
      shop: s,
      rows: () => [
        {
          n: 'Another story',
          p: 0,
          pic: 'paper',
          s: 'He has thousands',
          show: false,
          buy: () => {
            PL.hp = Math.min(100, PL.hp + 12);
            PL.st = 100;
            return L[n++ % L.length];
          },
        },
        ...['iranichai', 'bunmaska', 'filter', 'cutlet', 'mawa', 'vegthali', 'fishthali']
          .filter(id => STOCKX[s.board].includes(id) || id === 'iranichai')
          .map(id => goodRow(id, priceAt(GOODX[id][1], 1))),
        {
          n: 'Pay and get up',
          p: 0,
          pic: 'chai2',
          s: '',
          show: false,
          buy: () => {
            closePanel();
            return false;
          },
        },
      ],
      cam: () => camAt(q[0], CURB + 0.92, q[1], yaw - 1.05, 2.5, 0.16, 0.3, 40),
      close: () => {
        fadeQuick(() => {
          CHAIRS.m.visible = false;
          LIFE.pose = null;
          PL.y = CURB;
          const e = bzP(s, 0, 1.9);
          if (!distSolid(e[0], e[1], 0.3)) {
            PL.x = e[0];
            PL.z = e[1];
          }
          PL.yaw = s.yaw;
          CAM.yaw = s.yaw + PI;
          CAM.snap = true;
        });
      },
    });
  });
}
/* a blink of black, without the banner and the long wait of fadeTo */
const QF = { t: -1, f: null };
function fadeQuick(f) {
  QF.t = 0;
  QF.f = f;
  GAME.lock = Math.max(GAME.lock, 0.6);
}
HOOK.draw.push(dt => {
  if (QF.t < 0) return;
  QF.t += Math.min(dt, 0.05);
  const u = finalPass.uniforms.uFade;
  u.value = QF.t < 0.24 ? QF.t / 0.24 : QF.t < 0.36 ? 1 : Math.max(0, 1 - (QF.t - 0.36) / 0.3);
  if (QF.t > 0.28 && QF.f) {
    const f = QF.f;
    QF.f = null;
    GAME.lock = 0;
    f();
  }
  if (QF.t > 0.68) {
    QF.t = -1;
    u.value = 0;
  }
});
