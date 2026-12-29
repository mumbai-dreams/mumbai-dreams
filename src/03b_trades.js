/* ============================================================
   03b  WHAT IS SOLD WHERE, AND WHAT IT IS CALLED: fifty-eight trades, their boards, slogans and thousands of names.
        All names are invented from family names, everyday words, towns and jokes, in Marathi (a little Hindi) and English.
        No gods, chains, politicians or film stars. The first 34 trades keep the numbers of the old painted boards
   ============================================================ */
const two_ = s => s.split('|').map(q => q.split('/'));
const NAMES = {
  /* families */ F: two_(
    'PATIL/पाटील|SHINDE/शिंदे|JADHAV/जाधव|KULKARNI/कुलकर्णी|JOSHI/जोशी|MEHTA/मेहता|GUPTA/गुप्ता|SHETTY/शेट्टी|D’SOUZA/डिसूझा|FERNANDES/फर्नांडिस|KHAN/खान|ANSARI/अन्सारी|SHAIKH/शेख|IRANI/इराणी|PILLAI/पिल्लई|NAIR/नायर|YADAV/यादव|SAWANT/सावंत|RANE/राणे|NAIK/नाईक|DESAI/देसाई|PAREKH/पारेख|DOSHI/दोशी|THAKKAR/ठक्कर|CHHEDA/छेडा|GALA/गाला|KADAM/कदम|MORE/मोरे|BHOSALE/भोसले|CHAVAN/चव्हाण|GAIKWAD/गायकवाड|KAMBLE/कांबळे|LAD/लाड|MHATRE/म्हात्रे|KOLI/कोळी|TANDEL/तांडेल|PARAB/परब|DALVI/दळवी|GOKHALE/गोखले|APTE/आपटे|LELE/लेले|SATHE/साठे|PHADKE/फडके|DAMLE/दामले|KARNIK/कर्णिक|PRADHAN/प्रधान|VAIDYA/वैद्य|SONAR/सोनार|SUTAR/सुतार|KUMBHAR/कुंभार|MALI/माळी|NAGARKAR/नगरकर|SATARKAR/सातारकर|KOLHAPURE/कोल्हापुरे|PUNEKAR/पुणेकर|MERCHANT/मर्चंट|DARUWALA/दारूवाला|BATLIWALA/बाटलीवाला|MISTRY/मिस्त्री|QURESHI/कुरेशी|SIDDIQUI/सिद्दीकी|MEMON/मेमन|SINGH/सिंग|SHARMA/शर्मा|VERMA/वर्मा|TIWARI/तिवारी|DUBEY/दुबे|BHAT/भट|PAI/पै|RAO/राव|IYER/अय्यर|MENON/मेनन|LOBO/लोबो|PEREIRA/परेरा|PINTO/पिंटो|BHANDARI/भंडारी|WAGH/वाघ|PATEL/पटेल|SOLANKI/सोळंकी|TODARMAL/तोडरमल',
  ),
  /* good words */ W: two_(
    'ANAND/आनंद|PRAKASH/प्रकाश|JYOTI/ज्योती|SAGAR/सागर|NAVRANG/नवरंग|NUTAN/नूतन|MODERN/मॉडर्न|JANATA/जनता|BOMBAY/बॉम्बे|DELUXE/डिलक्स|ROYAL/रॉयल|STAR/स्टार|DIAMOND/डायमंड|GOLDEN/गोल्डन|SILVER/सिल्व्हर|WELCOME/वेलकम|POPULAR/पॉप्युलर|NATIONAL/नॅशनल|CENTRAL/सेंट्रल|PARADISE/पॅराडाईज|MOONLIGHT/मूनलाईट|SUNRISE/सनराईज|EVERGREEN/एव्हरग्रीन|FRIENDS/फ्रेंड्स|LUCKY/लकी|HAPPY/हॅपी|SUPER/सुपर|FAMOUS/फेमस|CLASSIC/क्लासिक|IDEAL/आयडियल|PERFECT/परफेक्ट|QUALITY/क्वालिटी|CITY/सिटी|SANGAM/संगम|MILAN/मिलन|VIJAY/विजय|JAY HIND/जय हिंद|NAVJEEVAN/नवजीवन|UDAY/उदय|ARUN/अरुण|KIRAN/किरण|VIKAS/विकास|PRAGATI/प्रगती|SAMRUDDHI/समृद्धी|SHUBHAM/शुभम|MANGAL/मंगल|SUGANDH/सुगंध|SURUCHI/सुरुची|SONAL/सोनल|RUPALI/रूपाली|CHANDRIKA/चंद्रिका|GULSHAN/गुलशन|GULMOHAR/गुलमोहर|MOGRA/मोगरा|KAMAL/कमल|MAYUR/मयूर|RAJHANS/राजहंस|SAHYADRI/सह्याद्री|AKASH/आकाश|SAMRAT/सम्राट|NEELAM/नीलम|MANIK/माणिक|MOTI/मोती|PUNAM/पूनम|BASANT/बसंत|SHRAVAN/श्रावण|APNA/अपना|AAPLA/आपला|MUMBAI/मुंबई|MAHARASHTRA/महाराष्ट्र|BHARAT/भारत|HARBOUR/हार्बर|MONSOON/मान्सून|TARANG/तरंग|SURYODAY/सूर्योदय|EKTA/एकता|ASHA/आशा|SEVA/सेवा|SAMADHAN/समाधान|SWAGAT/स्वागत|MAZDA/मझदा|NAVYUG/नवयुग|PUSHPAK/पुष्पक|SHALIMAR/शालिमार|OCEAN/ओशन',
  ),
  /* towns */ P: two_(
    'SATARA/सातारा|KOLHAPUR/कोल्हापूर|KONKAN/कोकण|MALVAN/मालवण|RATNAGIRI/रत्नागिरी|NASHIK/नाशिक|PUNE/पुणे|MADRAS/मद्रास|MANGALORE/मँगलोर|SURAT/सुरत|KUTCH/कच्छ|BANARAS/बनारस|LUCKNOW/लखनौ|KASHMIR/काश्मीर|GOA/गोवा|SOLAPUR/सोलापूर|INDORE/इंदूर|AGRA/आग्रा|JAIPUR/जयपूर|MYSORE/म्हैसूर|KERALA/केरळ|DELHI/दिल्ली|HYDERABAD/हैदराबाद|GIRGAON/गिरगाव|COLABA/कुलाबा|FORT/फोर्ट|DADAR/दादर|ALIBAG/अलिबाग',
  ),
  /* Irani cafes */ I: two_(
    'GULBAHAR/गुलबहार|SHIRIN/शिरीन|DARYA/दर्या|PERSIA/पर्शिया|ZARINA/झरीना|ROSHAN/रोशन|GULISTAN/गुलिस्तान|SUNSHINE/सनशाईन|PANORAMA/पॅनोरमा|MOONLIGHT/मूनलाईट|HARBOUR/हार्बर|NAVRANG/नवरंग|EVERGREEN/एव्हरग्रीन|SEA BREEZE/सी ब्रीझ|SILVER SPOON/सिल्व्हर स्पून|COZY CORNER/कोझी कॉर्नर|GOLDEN GATE/गोल्डन गेट|YEZDI/येझदी|ARDESHIR/अर्देशीर|FIRDAUS/फिरदौस|BAGH/बाग|ANAR/अनार|CITY LIGHT/सिटी लाईट|BLUE BIRD/ब्ल्यू बर्ड|GULZAR/गुलझार|NILGIRI/निलगिरी|ORIENT/ओरिएंट|CRYSTAL/क्रिस्टल|ALBERT/अल्बर्ट|MARINE/मरीन|RISING SUN/रायझिंग सन|HILLTOP/हिलटॉप|GRAND/ग्रँड',
  ),
  /* where silk and spice come from */ S: two_('BANARAS/बनारस|PAITHAN/पैठण|MYSORE/म्हैसूर|KANCHI/कांची|SURAT/सुरत|CHANDERI/चंदेरी|MAHESHWAR/महेश्वर'),
  M: two_('MALVAN/मालवण|KOLHAPUR/कोल्हापूर|KONKAN/कोकण|SATARA/सातारा|GOA/गोवा|KARWAR/कारवार|RATNAGIRI/रत्नागिरी|ALIBAG/अलिबाग|VENGURLA/वेंगुर्ला'),
};
/* k: key · kk: painted shelves seen from far off (02_facades.js) · w: how common · n: what it is · a: which words go in front, F twice = more often · x: a word that can come first · j: jokes
   s, d: what it says underneath, English and Marathi · ic: picture · st: makes of board with weights · c: colours it leans to */
const TRADES = [];
const T_ = (k, kk, w, n, a, j, s, d, ic, st, c, x) =>
  TRADES.push({
    i: TRADES.length,
    k,
    kk,
    w,
    n: two_(n),
    a,
    j: j ? two_(j) : [],
    s: s.split('|'),
    d: d.split('|'),
    ic,
    st: st.split(' ').map(q => {
      const m = /^([a-z]+)([\d.]+)$/.exec(q);
      return [m[1], +m[2]];
    }),
    c,
    x: x && two_(x),
  });
T_(
  'veg',
  [11],
  4,
  'BHUVAN/भुवन|UPAHAR GRUHA/उपहारगृह|VISHRANTI GRUHA/विश्रांती गृह|LUNCH HOME/लंच होम|VEG TREAT/व्हेज ट्रीट',
  'WWWP',
  'BHUKKAD/भुक्कड|RICE PLATE READY/राईस प्लेट रेडी|POTPOOJA/पोटपूजा|ONE MORE CHAPATI/वन मोर चपाती',
  'Pure Veg Restaurant|South Indian · Punjabi|Meals · Tiffin · Tea|Family Room Upstairs',
  'शुद्ध शाकाहारी|राईस प्लेट · इडली · डोसा|चहा · नाश्ता · जेवण',
  'thali',
  'flex3 acr3 neon2 tin2 enam1 cut1 wall1',
  'gyr',
  'HOTEL/हॉटेल',
);
T_(
  'tea',
  [11, 13],
  5,
  'TEA HOUSE/टी हाऊस|TEA CENTRE/टी सेंटर|AMRUTTULYA/अमृततुल्य|CHAHA/चहा|TEA STALL/टी स्टॉल',
  'FWWP',
  'MISTER CUTTING/मिस्टर कटिंग|CHAHABAAZ/चहाबाज|GARAM CHAHA/गरम चहा|EK CUTTING/एक कटिंग|TEA TIME/टी टाइम|KADAK/कडक',
  'Tea · Coffee · Snacks|Special Masala Chai|Parcel Available',
  'गरम चहा · नाश्ता|स्पेशल मसाला चहा|पार्सल मिळेल',
  'cup',
  'tin3 flex3 clot1 peel2 wall2 blac1 wood1',
  'yrk',
);
T_(
  'general',
  [0, 8],
  5,
  'GENERAL STORES/जनरल स्टोअर्स|STORES/स्टोअर्स|SUPER MARKET/सुपर मार्केट|NOVELTY STORES/नॉव्हेल्टी स्टोअर्स',
  'FWWP',
  'SAB KUCH MILEGA/सब कुछ मिलेगा|NEARLY EVERYTHING/निअरली एव्हरीथिंग|ASK FOR IT/मागा म्हणजे मिळेल',
  'Soap · Biscuits · Cold Drinks|Everything under one roof|Fixed Price',
  'साबण · बिस्किटे · थंड पेये|एकच भाव|घरपोच सेवा',
  'tins',
  'tin3 flex3 acr3 peel1 led1',
  'rby',
);
T_(
  'medical',
  [3],
  4.5,
  'MEDICAL/मेडिकल|MEDICAL STORES/मेडिकल स्टोअर्स|CHEMISTS/केमिस्ट्स|PHARMACY/फार्मसी|AUSHADHALAY/औषधालय',
  'FWWW',
  'GET WELL SOON/गेट वेल सून|ONE SPOON DAILY/रोज एक चमचा',
  'Chemist & Druggist|Open 24 Hours|Free Home Delivery',
  'औषधे · २४ तास सेवा|घरपोच सेवा|औषध विक्रेते',
  'cross',
  'acr5 flex3 led2 cut1 tin1',
  'gwr',
);
T_(
  'vada',
  [2, 11],
  3,
  'VADA PAV/वडापाव|VADA PAV CENTRE/वडापाव सेंटर|SNACKS CORNER/स्नॅक्स कॉर्नर|FAST FOOD/फास्ट फूड|SNACK BAR/स्नॅक बार',
  'FWWP',
  'GARAMA GARAM/गरमागरम|CHUTNEY EXTRA/चटणी एक्स्ट्रा|MIRCHI LAGI/मिरची लागी|PAV BAZAAR/पाव बाजार',
  'Vada Pav · Samosa · Bhaji|Hot and Fresh|Misal · Pav Bhaji',
  'गरम वडापाव · भजी · समोसा|झणझणीत मिसळ|पावभाजी · मिसळ',
  'vada',
  'flex4 tin3 acr1 clot1 neon1 wall1 blac1',
  'yro',
);
T_(
  'tailor',
  [12],
  3.2,
  'TAILORS/टेलर्स|LADIES TAILOR/लेडीज टेलर|SUIT SPECIALIST/सूट स्पेशालिस्ट|TAILORING HOUSE/टेलरिंग हाऊस',
  'FFWW',
  'SEW WHAT/सो व्हॉट|STITCH IN TIME/स्टिच इन टाइम|NARROW ESCAPE/नॅरो एस्केप|MEASURE TWICE/मेझर ट्वाईस',
  'Suits · Safari · Sherwani|Alteration in one hour|Gents & Ladies',
  'सूट · सफारी · शेरवानी|शिलाई व अल्टरेशन',
  'shears',
  'glas2 wood2 tin3 flex2 cut1 acr1 peel1 enam1',
  'kbn',
);
T_(
  'irani',
  [11, 2],
  1,
  'CAFE/कॅफे|RESTAURANT/रेस्टॉरंट|& STORES/अँड स्टोअर्स|& BAKERY/अँड बेकरी',
  'I',
  'NO TALKING/नो टॉकिंग|LAST TABLE/लास्ट टेबल',
  'Brun Maska · Kheema · Irani Chai|Estd. 1926|Breakfast from 5 a.m.',
  'ब्रून मस्का · खिमा · इराणी चहा|ब्रून मस्का · मावा केक',
  'cup',
  'glas3 wood2 tin2 enam2 neon1 peel1',
  'gkn',
  'CAFE/कॅफे',
);
T_(
  'sweets',
  [2],
  3,
  'SWEETS/स्वीट्स|SWEET MART/स्वीट मार्ट|MITHAIWALA/मिठाईवाला|MITHAI BHANDAR/मिठाई भांडार|FARSAN MART/फरसाण मार्ट',
  'FFWP',
  'MITHAAS/मिठास|LADOO LADOO/लाडू लाडू|DIET TOMORROW/डाएट उद्यापासून',
  'Pedha · Barfi · Farsan|Pure Ghee Sweets|Dry Fruit Sweets',
  'पेढे · बर्फी · फरसाण|शुद्ध तुपातील मिठाई',
  'ladoo',
  'flex3 acr3 cut2 neon1 tin1 bras1',
  'ory',
);
T_(
  'electric',
  [6],
  3,
  'ELECTRICALS/इलेक्ट्रिकल्स|ELECTRIC STORES/इलेक्ट्रिक स्टोअर्स|LIGHT HOUSE/लाईट हाऊस|LIGHTS/लाईट्स',
  'FWWW',
  'SHORT CIRCUIT/शॉर्ट सर्किट|WATT NEXT/वॉट नेक्स्ट|CURRENT AFFAIRS/करंट अफेअर्स',
  'Wires · Switches · Fans|Motor Rewinding|Decorative Lights',
  'वायर · स्विच · पंखे|दुरुस्ती केली जाईल',
  'bulb',
  'tin3 flex3 acr2 led2 neon1 peel1',
  'byr',
);
T_(
  'books',
  [7],
  1.2,
  'BOOK DEPOT/बुक डेपो|BOOK STALL/बुक स्टॉल|PUSTAKALAY/पुस्तकालय|BOOK HOUSE/बुक हाऊस|SAHITYA/साहित्य',
  'FWWP',
  'THE LAST PAGE/द लास्ट पेज|BOOKWORM/बुकवर्म|PAGE TURNER/पेज टर्नर',
  'New & Old Books|School Books · Guides|Bought and Sold',
  'नवी व जुनी पुस्तके|वाचाल तर वाचाल|शालेय पुस्तके',
  'book',
  'tin3 wood3 peel2 enam1 flex1 glas1 wall1',
  'gnb',
);
T_(
  'paan',
  [13],
  4.5,
  'PAAN SHOP/पान शॉप|PAAN BHANDAR/पान भांडार|PAAN CENTRE/पान सेंटर|PAANWALA/पानवाला',
  'FFWP',
  'PAAN KI DUKAAN/पान की दुकान|MOUTH FULL/माऊथफुल|LAL LAL/लाल लाल',
  'Meetha · Sada · Banarasi|Cold Drinks|After Dinner Specialist',
  'मीठा · सादा · बनारसी|थंड पेये',
  'leaf',
  'tin3 flex2 neon1 acr1 glas1 peel1 led1',
  'gry',
);
T_(
  'saree',
  [1],
  2.4,
  'SAREES/साडीज|SAREE CENTRE/साडी सेंटर|SILK HOUSE/सिल्क हाऊस|SAREE EMPORIUM/साडी एम्पोरियम|VASTRALAYA/वस्त्रालय|SILK PALACE/सिल्क पॅलेस',
  'FWWS',
  'SIX YARDS/सिक्स यार्ड्स|NAUVARI/नऊवारी',
  'Paithani · Banarasi · Cotton|Wholesale & Retail|Wedding Collection',
  'पैठणी · बनारसी · नऊवारी|घाऊक व किरकोळ|लग्नाचा बस्ता',
  'saree',
  'flex4 acr3 cut2 bras1 tin1 glas1',
  'mpr',
);
T_(
  'optical',
  [15],
  1.5,
  'OPTICIANS/ऑप्टिशियन्स|OPTICALS/ऑप्टिकल्स|CHASHMA GHAR/चष्मा घर|EYE CARE/आय केअर',
  'FWWW',
  'SPECS APPEAL/स्पेक्स अपील|EYE EYE/आय आय|SECOND LOOK/सेकंड लुक',
  'Free Eye Testing|Frames · Lenses · Goggles',
  'मोफत डोळे तपासणी|चष्मे · गॉगल · लेन्स',
  'specs',
  'acr3 cut3 flex2 glas1 enam1',
  'bwk',
);
T_(
  'lodge',
  [11],
  0.9,
  'LODGE/लॉज|GUEST HOUSE/गेस्ट हाऊस|BOARDING HOUSE/बोर्डिंग हाऊस',
  'WWWP',
  'GOOD NIGHT/गुड नाईट|ONLY SLEEPING/फक्त झोप',
  'Boarding & Lodging|Rooms Available|A/C · Non A/C',
  'राहण्याची व जेवणाची सोय|खोल्या मिळतील',
  'bed',
  'neon4 acr2 tin2 peel1 flex1',
  'rkb',
  'HOTEL/हॉटेल',
);
T_(
  'umbrella',
  [10],
  0.35,
  'CHHATRI HOUSE/छत्री हाऊस|UMBRELLA MART/अंब्रेला मार्ट|RAINWEAR/रेनवेअर',
  'FWWP',
  'RAINY DAY/रेनी डे|JUNE TO SEPTEMBER/जून ते सप्टेंबर',
  'Umbrellas · Raincoats',
  'छत्र्या · रेनकोट|छत्री दुरुस्ती',
  'umb',
  'tin3 flex2 peel1 enam1',
  'kby',
);
T_(
  'watch',
  [15],
  0.55,
  'WATCH CO./वॉच कंपनी|TIME HOUSE/टाइम हाऊस|WATCH REPAIRS/घड्याळ दुरुस्ती|TIME CENTRE/टाइम सेंटर',
  'FFWW',
  'TIME PASS/टाइमपास|HALF PAST SIX/साडेसहा',
  'Wall Clocks · Repairs|Straps · Cells · Repairs',
  'घड्याळ दुरुस्ती|सेल · पट्टे · दुरुस्ती',
  'clock',
  'glas2 enam2 tin2 acr1 wood1',
  'knb',
);
T_(
  'juice',
  [13],
  2.4,
  'JUICE CENTRE/ज्यूस सेंटर|COLD DRINK HOUSE/कोल्ड्रिंक हाऊस|RASWANTI/रसवंती|FRUIT JUICE/फ्रूट ज्यूस',
  'FWWP',
  'PULP FACTION/पल्प फॅक्शन|JUICE JUNCTION/ज्यूस जंक्शन|RASILA/रसीला',
  'Mosambi · Sugarcane · Melon|Falooda · Milk Shake',
  'मोसंबी · ऊस · कलिंगड|ताजा रस|फालुदा · मिल्क शेक',
  'glass',
  'flex4 acr3 neon1 tin2 clot1',
  'ogy',
);
T_(
  'shoes',
  [5],
  3,
  'FOOTWEAR/फूटवेअर|SHOE MART/शू मार्ट|CHAPPAL HOUSE/चप्पल हाऊस|BOOT HOUSE/बूट हाऊस|SHOES/शूज',
  'FWWP',
  'SOLE MATES/सोल मेट्स|LEFT RIGHT/लेफ्ट राईट|SLIPPER CLUTCH/स्लिपर क्लच',
  'Chappals · Sandals · School Shoes|All Sizes|Leather Specialist',
  'चप्पल · बूट · सँडल|सर्व मापांत मिळतील',
  'shoe',
  'flex3 acr3 tin2 cut1 led1',
  'rbk',
);
T_(
  'kirana',
  [0, 8],
  5.5,
  'KIRANA BHANDAR/किराणा भांडार|PROVISION STORES/प्रोव्हिजन स्टोअर्स|DHANYA BHANDAR/धान्य भांडार|TRADING CO./ट्रेडिंग कंपनी|KIRANA STORES/किराणा स्टोअर्स',
  'FFFW',
  'DAL MEIN KALA/दाल में काला|ON CREDIT NO/उधारी बंद',
  'Rice · Dal · Oil · Sugar|Grain Merchants',
  'धान्य · डाळी · तेल · साखर|घाऊक व किरकोळ धान्य विक्रेते|उधारी बंद',
  'sack',
  'tin4 peel2 wall2 flex2 acr1 clot1',
  'ryg',
);
T_(
  'bangles',
  [10],
  1.1,
  'BANGLES/बँगल्स|BANGDI STORES/बांगडी स्टोअर्स|BANGLE HOUSE/बँगल हाऊस|KANGAN/कंगन',
  'FWWP',
  'CHHAN CHHAN/छन छन',
  'Glass · Lac · Metal|Imitation Jewellery',
  'काचेच्या बांगड्या|बांगड्या भरून मिळतील',
  'bangle',
  'flex3 acr2 tin2 cut1 neon1',
  'mpr',
);
T_(
  'photo',
  [15],
  1.3,
  'PHOTO STUDIO/फोटो स्टुडिओ|COLOUR LAB/कलर लॅब|DIGITAL STUDIO/डिजिटल स्टुडिओ|PHOTO ARTS/फोटो आर्ट्स',
  'FWWW',
  'SAY CHEESE/से चीज|SMILE PLEASE/स्माईल प्लीज|CLICK CLICK/क्लिक क्लिक',
  'Passport in 5 min|Wedding · Baby · Passport',
  'पासपोर्ट फोटो ५ मिनिटांत|लग्न · वाढदिवस · पासपोर्ट',
  'camera',
  'flex4 acr3 tin1 neon1 cut1',
  'bmy',
);
T_(
  'music',
  [],
  0.45,
  'MUSIC HOUSE/म्युझिक हाऊस|MUSICALS/म्युझिकल्स|VADYA BHANDAR/वाद्य भांडार',
  'FFWP',
  'FULL VOLUME/फुल व्हॉल्यूम|SOOR TAAL/सूर ताल',
  'Harmonium · Tabla · Guitar|Repairs and Tuning',
  'तबला · पेटी · ढोलकी|वाद्य दुरुस्ती',
  'tabla',
  'wood3 tin2 glas2 cut1 flex1',
  'nkr',
);
T_(
  'bakery',
  [2],
  2.3,
  'BAKERY/बेकरी|CAKE SHOP/केक शॉप|BAKERS/बेकर्स|IRANI BAKERY/इराणी बेकरी',
  'FWWW',
  'LOAF STORY/लोफ स्टोरी|KNEAD FOR BREAD/नीड फॉर ब्रेड|BUN BHAU/बन भाऊ',
  'Pav · Khari · Nankhatai|Fresh at 5 a.m.|Cakes to Order',
  'पाव · खारी · नानकटाई|ताजा पाव',
  'loaf',
  'tin3 flex2 acr2 wood1 enam1 peel1 cut1',
  'nyr',
);
T_(
  'malvani',
  [11],
  1.4,
  'KHANAVAL/खाणावळ|LUNCH HOME/लंच होम|FISH THALI/फिश थाळी|SEA FOOD/सी फूड',
  'FFMM',
  'SURMAI SURMAI/सुरमई सुरमई|FISH PLEASE/फिश प्लीज',
  'Fish Curry Rice|Surmai · Bangda · Prawns',
  'घरगुती जेवण|सुरमई · बांगडा · कोळंबी|मालवणी जेवण',
  'fish',
  'tin3 flex3 acr1 neon1 wall1 blac1',
  'bro',
);
T_(
  'press',
  [7],
  1.3,
  'PRINTING PRESS/प्रिंटिंग प्रेस|PRINTERS/प्रिंटर्स|OFFSET/ऑफसेट|CARDS/कार्ड्स',
  'FFWW',
  'TYPING MISTAKE/टायपिंग मिस्टेक|BLOCK LETTERS/ब्लॉक लेटर्स',
  'Wedding Cards · Bill Books|Visiting Cards in 1 hour',
  'लग्नपत्रिका · बिल बुक|व्हिजिटिंग कार्ड १ तासात',
  'press',
  'tin3 flex3 acr1 enam1 peel1',
  'bkr',
);
T_(
  'cycle',
  [],
  0.85,
  'CYCLE MART/सायकल मार्ट|CYCLE STORES/सायकल स्टोअर्स|CYCLE WORKS/सायकल वर्क्स',
  'FFWP',
  'TWO WHEELS/टू व्हील्स|FULL AIR/फुल हवा',
  'Sales · Repairs · Hire|Air Free',
  'पंक्चर काढून मिळेल|हवा मोफत',
  'wheel',
  'tin4 peel2 flex1 enam1 wall1',
  'bry',
);
T_(
  'salon',
  [10],
  3.6,
  'HAIR SALOON/हेअर सलून|HAIR DRESSERS/हेअर ड्रेसर्स|MEN’S PARLOUR/मेन्स पार्लर|HAIR CUTTING SALOON/हेअर कटिंग सलून|KESH KARTANALAY/केश कर्तनालय',
  'FWWW',
  'CURL UP & DYE/कर्ल अप अँड डाय|HAIR TODAY/हेअर टुडे|SHEAR GENIUS/शिअर जिनियस|KATING/कटिंग',
  'Cutting · Shaving · Massage|A/C|Gents Only',
  'दाढी · कटिंग · मसाज|वातानुकूलित',
  'comb',
  'flex3 neon2 tin3 acr2 glas1 cut1',
  'brk',
);
T_(
  'dental',
  [3],
  0.9,
  'DENTAL CLINIC/डेंटल क्लिनिक|DENTAL CARE/डेंटल केअर',
  'D',
  'BATTISHI/बत्तीशी|SMILE CLINIC/स्माईल क्लिनिक',
  'Dental Surgeon|By Appointment',
  'दंतवैद्य|वेळ सकाळी १० ते रात्री ८',
  'tooth',
  'acr3 enam3 bras2 cut1 flex1',
  'bwg',
);
T_(
  'stationery',
  [7],
  2.4,
  'STATIONERY MART/स्टेशनरी मार्ट|PAPER MART/पेपर मार्ट|STATIONERS/स्टेशनर्स|PEN CORNER/पेन कॉर्नर',
  'FWWP',
  'PAPER TIGER/पेपर टायगर|FULL MARKS/फुल मार्क्स|HOME WORK/होमवर्क',
  'Files · Pens · Note Books|School & Office',
  'वह्या · पेन · फाईल|शालेय साहित्य',
  'pencil',
  'tin3 flex3 acr2 peel1 enam1',
  'bry',
);
T_(
  'masala',
  [8],
  1.2,
  'MASALE/मसाले|MASALA CENTRE/मसाला सेंटर|SPICES/स्पायसेस|MASALA MILL/मसाला मिल',
  'FFMM',
  'TIKHAT TIKHAT/तिखट तिखट|ACHOO/आक्छी',
  'Fresh Ground Daily|Haldi · Mirchi · Garam Masala',
  'मिरची · हळद · गरम मसाला|मसाले कांडून मिळतील',
  'chilli',
  'tin3 flex3 clot1 peel1 wall1',
  'ryo',
);
T_(
  'gift',
  [10],
  1.3,
  'GIFT CENTRE/गिफ्ट सेंटर|GIFTS/गिफ्ट्स|NOVELTIES/नॉव्हेल्टीज|CARDS & GIFTS/कार्ड्स अँड गिफ्ट्स',
  'WWWF',
  'SORRY DEAR/सॉरी डिअर|RIBBON & BOW/रिबन अँड बो',
  'Cards · Toys · Frames|Free Gift Wrapping',
  'भेटवस्तू · खेळणी|भेटकार्डे',
  'gift',
  'flex3 acr3 cut1 neon1 tin1',
  'mrb',
);
T_(
  'coffee',
  [11],
  0.6,
  'COFFEE HOUSE/कॉफी हाऊस|COFFEE BAR/कॉफी बार|COFFEE ROOM/कॉफी रूम',
  'WWPP',
  'FILTER KAAPI/फिल्टर कापी|BLACK & WHITE/ब्लॅक अँड व्हाईट',
  'Estd. 1948|Filter Coffee · Cutlets',
  'फिल्टर कॉफी · कटलेट',
  'cup',
  'wood2 glas2 neon1 cut2 tin1 enam1',
  'nkg',
);
T_(
  'tv',
  [6],
  1.5,
  'RADIO & TV/रेडिओ टी.व्ही.|ELECTRONICS/इलेक्ट्रॉनिक्स|VIDEO VISION/व्हिडिओ व्हिजन|SOUND HOUSE/साउंड हाऊस',
  'FWWW',
  'FULL PICTURE/फुल पिक्चर|REMOTE CONTROL/रिमोट कंट्रोल',
  'Sales · Service|TV · Fridge · Mixer|Easy Instalments',
  'टी.व्ही. · फ्रीज · मिक्सर|विक्री व दुरुस्ती|सुलभ हप्ते',
  'tv',
  'acr3 flex3 led2 cut2 tin1',
  'brk',
);
T_(
  'naval',
  [0, 8],
  0.05,
  'SHIP CHANDLERS/शिप चँडलर्स|MARINE STORES/मरीन स्टोअर्स|NAVAL STORES/नेव्हल स्टोअर्स',
  'FWWP',
  'KNOT TODAY/नॉट टुडे',
  'Ropes · Paints · Lamps',
  'दोर · रंग · जहाज साहित्य',
  'anchor',
  'enam3 tin3 peel2 bras1',
  'bwk',
);
/* ---- trades the old boards did not have ---- */
T_(
  'mobile',
  [6],
  4.2,
  'MOBILE/मोबाईल|MOBILE POINT/मोबाईल पॉइंट|COMMUNICATION/कम्युनिकेशन|TELECOM/टेलिकॉम|MOBILE WORLD/मोबाईल वर्ल्ड',
  'FWWW',
  'HELLO HELLO/हॅलो हॅलो|FULL TOWER/फुल टॉवर|MISSED CALL/मिस्ड कॉल|LOW BATTERY/लो बॅटरी',
  'Recharge · Repairs · Covers|SIM Cards · Accessories',
  'रिचार्ज · दुरुस्ती · कव्हर|सिम कार्ड मिळेल',
  'phone',
  'flex4 acr3 led3 cut1',
  'bor',
);
T_(
  'hardware',
  [0],
  3.2,
  'HARDWARE/हार्डवेअर|HARDWARE & PAINTS/हार्डवेअर अँड पेंट्स|TOOLS/टूल्स|PAINT HOUSE/पेंट हाऊस|IRON & STEEL/आयर्न अँड स्टील',
  'FFWP',
  'NUTS & BOLTS/नट्स अँड बोल्ट्स|TOOL KIT/टूल किट|HAMMER TIME/हॅमर टाइम',
  'Nails · Locks · Paints|Sanitary Ware',
  'रंग · खिळे · कुलपे|सर्व प्रकारचे हार्डवेअर',
  'spanner',
  'tin4 flex2 acr1 peel2 wall1 enam1',
  'byr',
);
T_(
  'copy',
  [7],
  1.9,
  'COPY CENTRE/कॉपी सेंटर|PHOTOCOPY/फोटोकॉपी|TYPING & COPIES/टायपिंग अँड कॉपीज|PRINT SHOP/प्रिंट शॉप',
  'WWWF',
  'COPY CAT/कॉपी कॅट|DITTO/डिट्टो|SAME TO SAME/सेम टू सेम',
  'Copies · Lamination · Binding|Rubber Stamps',
  'फोटोकॉपी · लॅमिनेशन|रबरी शिक्के · टायपिंग',
  'copy',
  'flex3 acr3 tin2 led1',
  'byr',
);
T_(
  'travel',
  [15],
  2,
  'TRAVELS/ट्रॅव्हल्स|TOURS & TRAVELS/टूर्स अँड ट्रॅव्हल्स|HOLIDAYS/हॉलिडेज',
  'FWWP',
  'CHALO CHALEIN/चलो चलें|WINDOW SEAT/विंडो सीट|BAG PACKED/बॅग पॅक्ड',
  'Goa · Pune · Kolhapur|Air · Rail · Bus Tickets',
  'गोवा · पुणे · कोल्हापूर|बस व रेल्वे तिकिटे',
  'bus',
  'flex4 acr3 cut1 tin1',
  'boy',
);
T_(
  'jewel',
  [10, 15],
  1.9,
  'JEWELLERS/ज्वेलर्स|ALANKAR/अलंकार|SUVARNAKAR/सुवर्णकार|SARAF/सराफ|GOLD HOUSE/गोल्ड हाऊस',
  'FFFW',
  'HEAVY METAL/हेवी मेटल',
  'Gold · Silver · Diamonds|22 ct. Hallmarked',
  'सोने · चांदी · हिरे|मंगळसूत्र स्पेशालिस्ट',
  'ring',
  'bras3 cut3 glas2 acr2 flex1',
  'krg',
);
T_(
  'utensils',
  [8, 0],
  1.5,
  'BHANDI BHANDAR/भांडी भांडार|STEEL CENTRE/स्टील सेंटर|METAL MART/मेटल मार्ट|VESSELS/व्हेसल्स',
  'FFWP',
  'KHANKHANAT/खणखणाट',
  'Steel · Copper · Brass|Sold by Weight',
  'स्टील · तांबे · पितळ|भांडी वजनावर मिळतील',
  'pot',
  'tin3 flex3 acr2 bras1 cut1',
  'rbn',
);
T_(
  'toys',
  [5, 0],
  1.1,
  'TOYS/टॉईज|TOY HOUSE/टॉय हाऊस|KHELANI/खेळणी|TOY WORLD/टॉय वर्ल्ड',
  'WWWF',
  'RADU NAKO/रडू नको|PLAY PLAY/प्ले प्ले',
  'Toys · Games · Cycles|Birthday Presents',
  'खेळणी · बाहुल्या · सायकली',
  'teddy',
  'flex4 acr2 cut1 tin1',
  'rym',
);
T_(
  'sports',
  [5],
  0.7,
  'SPORTS/स्पोर्ट्स|SPORTS HOUSE/स्पोर्ट्स हाऊस|TROPHIES/ट्रॉफीज',
  'FWWP',
  'HOW ZAT/हाऊझॅट|LAST OVER/लास्ट ओव्हर',
  'Cricket · Carrom · Trophies|Team T-shirts',
  'क्रिकेट · कॅरम · ट्रॉफी|टीमचे टी-शर्ट',
  'bat',
  'flex3 acr2 tin2 cut1',
  'gby',
);
T_(
  'laundry',
  [12],
  2,
  'LAUNDRY/लॉन्ड्री|DRY CLEANERS/ड्राय क्लीनर्स|POWER LAUNDRY/पॉवर लॉन्ड्री|WASHING CO./वॉशिंग कंपनी',
  'WWWP',
  'CLEAN CHIT/क्लीन चिट|SPOTLESS/स्पॉटलेस|WHITE WASH/व्हाईट वॉश',
  'Washing · Ironing · Darning|One Day Service',
  'धुलाई · इस्त्री · रफू',
  'iron',
  'tin3 acr2 peel2 flex2 enam1 wall1',
  'bwr',
);
T_(
  'clinic',
  [3],
  2.4,
  'CLINIC/क्लिनिक|DAVAKHANA/दवाखाना|POLYCLINIC/पॉलिक्लिनिक',
  'D',
  'SAY AAA/आ करा',
  'General Physician|10 to 1 · 6 to 9',
  'सामान्य आजारांवर उपचार|वेळ १० ते १ · ६ ते ९',
  'steth',
  'enam3 acr3 bras2 wood1 tin1',
  'wbr',
);
T_(
  'gym',
  [11],
  0.6,
  'GYM/जिम|FITNESS/फिटनेस|VYAYAMSHALA/व्यायामशाळा|HEALTH CLUB/हेल्थ क्लब',
  'WWWP',
  'BODY SHODY/बॉडी शॉडी|NO PAIN NO GAIN/नो पेन नो गेन|LAST SET/लास्ट सेट',
  'Ladies & Gents|First Day Free',
  'पहिला दिवस मोफत|महिला व पुरुष',
  'dumb',
  'flex4 cut2 acr1 neon1',
  'krb',
);
T_(
  'cyber',
  [6],
  1,
  'CYBER CAFE/सायबर कॅफे|COMPUTERS/कॉम्प्युटर्स|INFOTECH/इन्फोटेक|NET POINT/नेट पॉइंट',
  'WWWF',
  'MOUSE TRAP/माऊस ट्रॅप|SLOW INTERNET/स्लो इंटरनेट|ENTER KEY/एंटर की',
  'Internet · Printing · Forms|Computer Classes',
  'इंटरनेट · प्रिंटिंग · फॉर्म',
  'screen',
  'flex4 acr2 led2 neon1',
  'bkg',
);
T_(
  'bank',
  [15],
  0.9,
  'SAHAKARI PATPEDHI/सहकारी पतपेढी|CO-OP CREDIT SOCIETY/सहकारी पतसंस्था|SAHAKARI BANK/सहकारी बँक',
  'WWP',
  '',
  'Savings · Loans · Lockers',
  'ठेवी · कर्ज · लॉकर',
  'coin',
  'acr3 bras2 cut2 enam1',
  'bgr',
);
T_(
  'fruit',
  [13],
  2.2,
  'FRUIT MERCHANT/फ्रूट मर्चंट|BHAJI BHANDAR/भाजी भांडार|FRUIT MART/फ्रूट मार्ट|FRESH FRUITS/ताजी फळे',
  'FFFP',
  'AAMRAI/आमराई|HAPUS HAPUS/हापूस हापूस',
  'Alphonso Mangoes in Season|Fresh Vegetables Daily',
  'हापूस आंबे · ताजी फळे|रोज ताजी भाजी',
  'mango',
  'tin3 clot3 flex2 peel2 wall2 blac1',
  'goy',
);
T_(
  'dairy',
  [2, 13],
  2,
  'DAIRY/डेअरी|DUGDHALAY/दुग्धालय|DAIRY FARM/डेअरी फार्म|LASSI CENTRE/लस्सी सेंटर',
  'FFWP',
  'MOO MOO/मू मू|MALAI MARKE/मलाई मारके',
  'Milk · Paneer · Shrikhand|Lassi · Kulfi',
  'दूध · दही · लोणी · तूप|लस्सी · कुल्फी · श्रीखंड',
  'milk',
  'tin3 flex3 acr2 enam1 peel1',
  'bwg',
);
T_(
  'cloth',
  [1, 12],
  2.3,
  'TEXTILES/टेक्स्टाईल्स|CLOTH MERCHANTS/कापड विक्रेते|SUITINGS/सुटिंग्स|CLOTH STORES/क्लॉथ स्टोअर्स|FABRICS/फॅब्रिक्स',
  'FFWP',
  'CUT PIECE/कटपीस|MATERIAL WORLD/मटेरियल वर्ल्ड',
  'Suiting · Shirting · Dress Material|Cut Piece Centre',
  'सुटिंग · शर्टिंग · ड्रेस मटेरियल|कटपीस मिळेल|घाऊक व किरकोळ',
  'rolls',
  'flex3 tin2 acr2 cut1 wood1 peel1',
  'nrb',
);
T_(
  'garments',
  [12, 1],
  3.6,
  'GARMENTS/गारमेंट्स|COLLECTION/कलेक्शन|FASHIONS/फॅशन्स|MEN’S WEAR/मेन्स वेअर|READYMADE/रेडिमेड',
  'WWWF',
  'TRY ME/ट्राय मी|XL ONLY/एक्सएल ओन्ली|SHIRT HAPPENS/शर्ट हॅपन्स',
  'Shirts · Jeans · Kurtas|Buy 2 Get 1',
  'शर्ट · जीन्स · कुर्ते|सेल सेल सेल',
  'shirt',
  'flex4 acr3 cut2 led1 clot1 neon1',
  'krb',
);
T_(
  'bags',
  [5],
  1.3,
  'BAG HOUSE/बॅग हाऊस|LUGGAGE/लगेज|LEATHER GOODS/लेदर गुड्स|TRUNK STORES/ट्रंक स्टोअर्स',
  'FWWP',
  'IN THE BAG/इन द बॅग|EXCESS BAGGAGE/एक्सेस बॅगेज',
  'School Bags · Suitcases|Zip Repairs',
  'दप्तर · सुटकेस · पर्स|चेन बसवून मिळेल',
  'bag',
  'flex3 acr2 tin2 cut1 peel1',
  'nrb',
);
T_(
  'flowers',
  [13],
  1,
  'FLORIST/फ्लोरिस्ट|PHOOL BHANDAR/फूल भांडार|FLOWERS/फ्लॉवर्स',
  'FFWP',
  'ROSY AFFAIR/रोझी अफेअर',
  'Garlands · Bouquets · Decoration',
  'हार · फुले · गजरे',
  'flower',
  'tin3 flex2 clot2 peel1 acr1',
  'goy',
);
T_(
  'attar',
  [3, 8],
  0.75,
  'ATTAR HOUSE/अत्तर हाऊस|PERFUMERS/परफ्युमर्स|ATTARWALA/अत्तरवाला|SUGANDHI/सुगंधी',
  'FFWP',
  'COMMON SCENTS/कॉमन सेन्ट्स',
  'Attar · Agarbatti · Perfumes|Since 1911',
  'अत्तर · अगरबत्ती · सुगंध',
  'attar',
  'glas3 wood1 tin1 acr1 bras1 cut1',
  'gnk',
);
T_(
  'furniture',
  [15],
  1.1,
  'FURNITURE/फर्निचर|FURNITURE MART/फर्निचर मार्ट|BEDDING HOUSE/बेडिंग हाऊस|MATTRESSES/मॅट्रेसेस',
  'FWWP',
  'SOFA SO GOOD/सोफा सो गुड|MUSICAL CHAIRS/म्युझिकल चेअर्स',
  'Cots · Cupboards · Chairs|Easy Instalments',
  'पलंग · कपाट · खुर्च्या|गादी · उशी',
  'chair',
  'flex3 tin2 acr2 wood2 peel1',
  'nrb',
);
T_(
  'auto',
  [0, 5],
  1,
  'AUTO SPARES/ऑटो स्पेअर्स|MOTOR STORES/मोटर स्टोअर्स|AUTOMOBILES/ऑटोमोबाईल्स|TYRES/टायर्स|BATTERIES/बॅटरीज',
  'FFWP',
  'HORN OK/हॉर्न ओके|OIL CHANGE/ऑईल चेंज',
  'Taxi · Auto · Truck Parts',
  'टॅक्सी · रिक्षा · ट्रकचे सुटे भाग',
  'gear',
  'tin4 flex2 peel2 enam1 acr1',
  'yrb',
);
T_(
  'dryfruit',
  [8],
  0.7,
  'DRY FRUITS/ड्राय फ्रूट्स|SUKA MEVA/सुका मेवा|KAJU HOUSE/काजू हाऊस',
  'FFWP',
  'NUT CASE/नट केस',
  'Cashew · Almond · Dates|Kashmiri Walnuts',
  'काजू · बदाम · मनुका|काश्मिरी अक्रोड',
  'nuts',
  'tin2 flex3 acr2 glas1',
  'nrg',
);
T_(
  'keys',
  [15],
  0.7,
  'KEY MAKERS/की मेकर्स|LOCK HOUSE/लॉक हाऊस|LOCKS & KEYS/कुलपे व किल्ल्या',
  'FFWP',
  'KEY TO SUCCESS/की टू सक्सेस|OPEN SESAME/ओपन सेसमी|LOCKED OUT/लॉक्ड आऊट',
  'Duplicate Keys in 5 min',
  'डुप्लिकेट किल्ली ५ मिनिटांत',
  'key',
  'tin4 peel2 enam1 flex1 wall1',
  'yrk',
);
const TRI = {};
TRADES.forEach(t => {
  TRI[t.k] = t.i;
  if (t.i >= SHOPS.length) SHOPS.push([t.n[0][0], t.n[0][1], t.s[0]]);
});
/* lines any shop may carry underneath */
const SLOGANS = {
  d: ['आमची कुठेही शाखा नाही', 'एकच भाव', 'घाऊक व किरकोळ', 'आज रोख उद्या उधार', 'सेवेची ५० वर्षे', 'मालक स्वतः भेटतील'],
  s: [
    'We have no branches',
    'Fixed Price',
    'Wholesale & Retail',
    'Cash today, credit tomorrow',
    'Estd. 1938',
    'Estd. 1952',
    'Estd. 1964',
    'Estd. 1971',
    'Since 1983',
    'Sunday Closed',
    'Same shop, new board',
  ],
};
/* the n-th shop of trade t in the city. Neighbouring numbers get different words, and the same pair comes round again only after hundreds of shops of that trade */
function shopName(t, n, sd) {
  const T = TRADES[t],
    h = k => hash(sd * 13 + k * 7919 + 3),
    out = { t, k: T.k, en: '', dv: '', a: null, b: null, s: '', d: '' };
  let L = T._L;
  if (!L) {
    L = T._L = [];
    const a = T.a,
      cnt = {};
    for (const c of a) cnt[c] = (cnt[c] || 0) + 1;
    const tot = a.length,
      sets = Object.entries(cnt).map(([c, m]) => [c === 'D' ? NAMES.F : NAMES[c], m / tot, c]),
      len = Math.max(...sets.map(([s, f]) => Math.round(s.length / Math.max(f, 0.25))));
    /* interleave the word lists by their share, each in a stride of its own so that neighbours do not read like a telephone book */ const ix =
        sets.map(() => 0),
      acc = sets.map(() => 0);
    for (let q = 0; q < Math.min(len, 170); q++) {
      let b = 0;
      for (let i = 0; i < sets.length; i++) {
        acc[i] += sets[i][1];
        if (acc[i] > acc[b]) b = i;
      }
      acc[b] -= 1;
      const S = sets[b][0],
        w = S[(ix[b]++ * 29 + t * 11) % S.length];
      if (ix[b] <= S.length) L.push([w, sets[b][2]]);
    }
  }
  const every = 11 + (t % 5);
  if (T.j.length && n % every === 3) {
    const j = T.j[Math.floor(n / every) % T.j.length],
      rep = Math.floor(n / every / T.j.length);
    out.a = j;
    out.b = T.n[Math.floor(h(1) * T.n.length)];
    out.joke = 1;
    if (rep) {
      /* the same joke again needs an owner */ const w = NAMES.F[(rep * 31 + t * 7) % NAMES.F.length];
      out.a = [w[0] + '’S ' + j[0], w[1] + ' ' + j[1]];
    }
    out.en = out.a[0];
    out.dv = out.a[1];
  } else {
    const nn = cl => (cl === 'I' ? T.n.length - 1 : T.n.length),
      m = n - Math.floor((n + every - 3) / every) * (T.j.length ? 1 : 0),
      [w, cl] = L[m % L.length],
      cyc = Math.floor(m / L.length),
      M = nn(cl);
    if (T._s === undefined) {
      /* step the noun so that word and noun do not meet again before every pair has been used */ const gcd = (a, b) =>
        b ? gcd(b, a % b) : a;
      T._s = 1;
      while (gcd(L.length + T._s, M) !== 1) T._s++;
    }
    const b = T.n[(m + cyc * T._s) % T.n.length],
      q = h(2);
    out.a = w;
    out.b = b;
    if (cl === 'D') {
      const i = 'ABCDGHJKLMNPRSVY';
      out.a = ['DR. ' + i[Math.floor(h(3) * 16)] + '. ' + i[Math.floor(h(4) * 16)] + '. ' + w[0], 'डॉ. ' + w[1]];
    } else if (T.x && q < (cl === 'I' ? 0.8 : 0.42)) {
      const x = T.x[0];
      out.a = [x[0] + ' ' + w[0], x[1] + ' ' + w[1]];
      if (cl === 'I') out.b = T.n[1 + ((m + cyc * T._s) % M)];
    } else if (cl === 'I') out.b = T.n[0];
    else if (cl === 'F' && q > 0.8) out.a = q > 0.9 ? [w[0] + ' & SONS', w[1] + ' अँड सन्स'] : [w[0] + ' BROS.', w[1] + ' ब्रदर्स'];
    else if (cl === 'W' && q > 0.86 && w[0] !== 'NUTAN') out.a = ['NEW ' + w[0], 'न्यू ' + w[1]];
    out.en = out.a[0] + ' ' + out.b[0];
    out.dv = out.a[1] + ' ' + out.b[1];
  }
  out.s = T.s[Math.floor(h(5) * T.s.length)];
  out.d = T.d[Math.floor(h(6) * T.d.length)];
  out.x = h(7) < 0.3 ? SLOGANS.s[Math.floor(h(8) * SLOGANS.s.length)] : '';
  out.xd = h(9) < 0.3 ? SLOGANS.d[Math.floor(h(10) * SLOGANS.d.length)] : '';
  /* a six-figure telephone number, the kind that stopped working in the nineties */ out.tel = String(
    200000 + Math.floor(h(11) * 799999),
  ).replace(/(..)(..)(..)/, '$1 $2 $3');
  return out;
}
