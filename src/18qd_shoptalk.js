/* ============================================================
   18qd  TALK ACROSS THE COUNTER. Stand near while somebody is being served and you hear them: one asks, the other answers, the change is
         counted out. Whoever only looks round is spoken to as well. Every line in English, Hindi and Marathi; one exchange in half a minute,
         never over a mission, a panel or another voice
   ============================================================ */
const CHAT = { t: 6, cur: null, idle: 0, said: 0, r: null, bag: new Map(), n: 0 };
/* [customer, shopkeeper]. Written so that it does not matter who of them is a man or a woman */
const CHATS = {
  shop: [
    [
      ['Half a kilo of sugar.', 'आधा किलो चीनी देना।', 'अर्धा किलो साखर द्या.'],
      ['Half? Are the guests staying only half a day?', 'आधा? मेहमान आधे दिन के लिए आ रहे हैं?', 'अर्धा? पाहुणे अर्धाच दिवस थांबणार?'],
    ],
    [
      ['Write it in the book, please.', 'खाते में लिख देना।', 'खात्यात लिहा.'],
      ['The book is full. This time you buy me a new one.', 'खाता भर गया। इस बार नई कॉपी आप दिला दो।', 'वही भरली. आता नवी वही तुम्हीच द्या.'],
    ],
    [
      ['Yesterday it was two rupees less.', 'कल दो रुपये कम था।', 'काल दोन रुपये कमी होते.'],
      ['Yesterday petrol was also cheaper.', 'कल पेट्रोल भी सस्ता था।', 'काल पेट्रोलही स्वस्त होतं.'],
    ],
    [
      ['Do you have change for five hundred?', 'पाँच सौ का छुट्टा है?', 'पाचशेचे सुट्टे आहेत?'],
      ['For five hundred I can give advice. Change, no.', 'पाँच सौ की सलाह मिल जाएगी। छुट्टा नहीं।', 'पाचशेचा सल्ला मिळेल. सुट्टे नाहीत.'],
    ],
    [
      ['Which rice is good for biryani?', 'बिरयानी के लिए कौन सा चावल?', 'बिर्याणीला कोणता तांदूळ?'],
      ['The long one. And a short list of guests.', 'लंबा वाला। और मेहमानों की लिस्ट छोटी।', 'लांब दाण्याचा. आणि पाहुण्यांची यादी छोटी.'],
    ],
    [
      ['Give me a good soap.', 'कोई अच्छा साबुन देना।', 'एक चांगला साबण द्या.'],
      ['The soaps are all good. It is the water that comes late.', 'साबुन सब अच्छे हैं। पानी ही देर से आता है।', 'साबण सगळे चांगले. पाणीच उशिरा येतं.'],
    ],
    [
      ['The packet looks smaller than last month.', 'पैकेट पिछले महीने से छोटा लग रहा है।', 'पुडा गेल्या महिन्यापेक्षा लहान वाटतोय.'],
      ['The packet is on a diet. The price is not.', 'पैकेट डाइट पर है। दाम नहीं।', 'पुडा डाएटवर आहे. किंमत नाही.'],
    ],
    [
      ['Anything for ants?', 'चींटियों के लिए कुछ है?', 'मुंग्यांसाठी काही आहे?'],
      ['Sugar, if you like them. Powder, if you do not.', 'पसंद हैं तो चीनी। नहीं तो पाउडर।', 'आवडत असतील तर साखर. नसतील तर पावडर.'],
    ],
  ],
  tea: [
    [
      ['Two cutting, one without sugar.', 'दो कटिंग, एक बिना चीनी।', 'दोन कटिंग, एक बिनसाखर.'],
      ['Without sugar it is medicine. Sit.', 'बिना चीनी चाय नहीं, दवाई है। बैठो।', 'बिनसाखर म्हणजे चहा नाही, औषध. बसा.'],
    ],
    [
      ['The bun maska is small today.', 'आज बन मस्का छोटा है।', 'आज बन मस्का लहान आहे.'],
      ['No, no. Your hunger is big.', 'नहीं नहीं, भूख बड़ी है।', 'नाही हो, भूक मोठी आहे.'],
    ],
    [
      ['Is this table free?', 'ये टेबल ख़ाली है?', 'हे टेबल रिकामं आहे?'],
      ['In Mumbai nothing is free. Move up and share.', 'मुंबई में कुछ ख़ाली नहीं होता। सरक के बैठो।', 'मुंबईत काहीच रिकामं नसतं. सरकून बसा.'],
    ],
    [
      ['Is the cook new?', 'नया रसोइया है क्या?', 'नवीन आचारी आहे का?'],
      ['No. He is in a good mood. Enjoy it today.', 'नहीं। आज मूड अच्छा है। खा लो।', 'नाही. आज मूड छान आहे. खाऊन घ्या.'],
    ],
    [
      ['Bring the bill.', 'बिल लाना।', 'बिल आणा.'],
      [
        'First finish the glass. Tea gets angry when it is left.',
        'पहले गिलास ख़त्म करो। छोड़ी हुई चाय रूठ जाती है।',
        'आधी ग्लास संपवा. सोडलेला चहा रुसतो.',
      ],
    ],
  ],
  food: [
    [
      ['Two vada pav, extra chutney.', 'दो वडापाव, चटनी ज़्यादा।', 'दोन वडापाव, चटणी जास्त.'],
      ['The dry one, or the brave one?', 'सूखी, या हिम्मत वाली?', 'सुकी, की हिंमतवाली?'],
    ],
    [
      ['No ice, please.', 'बर्फ़ मत डालना।', 'बर्फ नको.'],
      ['Then drink fast. The sun is faster.', 'तो जल्दी पियो। धूप उससे तेज़ है।', 'मग लवकर प्या. ऊन त्याहून जलद आहे.'],
    ],
    [
      ['Is it fresh?', 'ताज़ा है?', 'ताजं आहे?'],
      ['Touch it. It will complain that it is hot.', 'छू के देखो। गरम है, ख़ुद बोलेगा।', 'हात लावून बघा. गरम आहे, स्वतःच सांगेल.'],
    ],
  ],
  cloth: [
    [
      ['Will the colour run?', 'रंग निकलेगा क्या?', 'रंग जाईल का?'],
      ['No. The colour stays. So does the price.', 'नहीं। रंग भी टिकेगा, दाम भी।', 'नाही. रंगही टिकेल आणि भावही.'],
    ],
    [
      ['It is for my sister’s wedding.', 'बहन की शादी के लिए चाहिए।', 'बहिणीच्या लग्नासाठी हवंय.'],
      ['Then sit down. That is two hours and four teas.', 'तो बैठिए। दो घंटे और चार चाय लगेंगी।', 'मग बसा. दोन तास आणि चार चहा लागतील.'],
    ],
    [
      ['Do you have it one size bigger?', 'इसमें एक साइज़ बड़ा है?', 'यात एक साईझ मोठा आहे?'],
      ['After Diwali everybody asks me that.', 'दिवाली के बाद सब यही पूछते हैं।', 'दिवाळीनंतर सगळे हेच विचारतात.'],
    ],
    [
      ['Is there something quieter? Less gold.', 'थोड़ा सादा है? सोना कम।', 'थोडं साधं आहे? जर कमी.'],
      ['There is. But your aunt will ask why.', 'है। पर बुआ पूछेंगी, क्यों?', 'आहे. पण आत्या विचारेल, का?'],
    ],
  ],
  sew: [
    [
      ['When will it be ready?', 'कब तक तैयार होगा?', 'कधी तयार होईल?'],
      ['On Tuesday. Do not ask which Tuesday.', 'मंगलवार को। कौन सा मंगलवार, ये मत पूछो।', 'मंगळवारी. कोणत्या मंगळवारी, ते विचारू नका.'],
    ],
    [
      ['A little loose here, please.', 'यहाँ थोड़ा ढीला रखना।', 'इथे थोडं सैल ठेवा.'],
      ['For breathing, or for biryani?', 'साँस के लिए, या बिरयानी के लिए?', 'श्वासासाठी, की बिर्याणीसाठी?'],
    ],
  ],
  care: [
    [
      ['Can you read what the doctor wrote?', 'डॉक्टर की लिखावट पढ़ लेंगे?', 'डॉक्टरांचं अक्षर वाचता येईल?'],
      ['For exactly this we studied four years.', 'इसी के लिए तो चार साल पढ़ाई की।', 'यासाठीच तर चार वर्षं शिकलो.'],
    ],
    [
      ['Is there a long line?', 'लाइन लंबी है?', 'रांग मोठी आहे?'],
      ['Sit. By your turn half of it heals by itself.', 'बैठिए। नंबर आने तक आधा अपने आप ठीक हो जाता है।', 'बसा. नंबर येईपर्यंत अर्धं आपोआप बरं होतं.'],
    ],
  ],
  eyes: [
    [
      ['These glasses make me look older.', 'इस चश्मे में उम्र ज़्यादा लगती है।', 'या चष्म्यात वय जास्त दिसतं.'],
      ['And wiser. It is the same thing.', 'समझदारी भी। एक ही बात है।', 'शहाणपणही. एकच गोष्ट आहे.'],
    ],
    [
      ['I can read only the big letters.', 'मुझे बस बड़े अक्षर दिखते हैं।', 'मला फक्त मोठी अक्षरं दिसतात.'],
      ['Good. Our prices are in small ones.', 'अच्छा है। दाम छोटे अक्षरों में हैं।', 'छान. किमती बारीक अक्षरांत आहेत.'],
    ],
  ],
  fruit: [
    [
      ['How much are the mangoes?', 'आम कैसे दिए?', 'आंबे कसे दिले?'],
      ['First smell one. After that nobody asks.', 'पहले सूँघो। उसके बाद कोई नहीं पूछता।', 'आधी वास घ्या. मग कुणी विचारत नाही.'],
    ],
    [
      ['Put in some coriander, for free.', 'थोड़ा धनिया डाल देना, ऊपर से।', 'थोडी कोथिंबीर टाका, वरून.'],
      ['One chilli also. Now smile.', 'एक मिर्ची भी। अब मुस्कुराओ।', 'एक मिरचीही. आता हसा.'],
    ],
  ],
  flower: [
    [
      ['One garland for the door.', 'दरवाज़े के लिए एक तोरण।', 'दारासाठी एक तोरण.'],
      ['Take two. Luck also comes in pairs.', 'दो ले जाओ। किस्मत भी जोड़ी में आती है।', 'दोन घ्या. नशीबही जोडीनं येतं.'],
    ],
    [
      ['Will they last till evening?', 'शाम तक टिकेंगे?', 'संध्याकाळपर्यंत टिकतील?'],
      ['Longer than most promises.', 'ज़्यादातर वादों से ज़्यादा।', 'बहुतेक वचनांपेक्षा जास्त.'],
    ],
  ],
  wire: [
    [
      ['The charger works only sometimes.', 'चार्जर कभी चलता है, कभी नहीं।', 'चार्जर कधी चालतो, कधी नाही.'],
      ['Like the electricity. Like all of us.', 'बिजली भी वैसी है। हम सब भी।', 'वीजही तशीच. आपण सगळेही.'],
    ],
    [
      ['Is there a guarantee?', 'गारंटी है?', 'गॅरंटी आहे?'],
      ['Up to the corner, full guarantee.', 'नुक्कड़ तक, पूरी गारंटी।', 'कोपऱ्यापर्यंत, पूर्ण गॅरंटी.'],
    ],
  ],
  paper: [
    [
      ['Do you have last year’s question papers?', 'पिछले साल के पेपर हैं?', 'गेल्या वर्षीचे पेपर आहेत?'],
      ['We have. The answers are sold nowhere.', 'हैं। जवाब कहीं नहीं बिकते।', 'आहेत. उत्तरं कुठेच विकत नाहीत.'],
    ],
    [
      ['Which form is this?', 'ये कौन सा फ़ॉर्म है?', 'हा कोणता फॉर्म?'],
      ['The one you need before the other one.', 'दूसरे फ़ॉर्म से पहले वाला।', 'दुसऱ्या फॉर्मच्या आधीचा.'],
    ],
    [
      ['Both sides, please.', 'दोनों तरफ़ छापना।', 'दोन्ही बाजूंनी छापा.'],
      ['Paper has only two. Do not ask for a third.', 'काग़ज़ की दो ही तरफ़ हैं। तीसरी मत माँगना।', 'कागदाला दोनच बाजू. तिसरी मागू नका.'],
    ],
  ],
  hair: [
    [
      ['Only a little shorter.', 'बस थोड़े छोटे करना।', 'थोडेसेच कमी करा.'],
      ['Everybody says a little. The hair does not understand.', 'सब यही कहते हैं। बाल नहीं समझते।', 'सगळे हेच म्हणतात. केसांना कळत नाही.'],
    ],
  ],
  sweet: [
    [
      ['A quarter kilo of pedha.', 'पाव किलो पेढ़े।', 'पाव किलो पेढे.'],
      ['Good news, or an exam result?', 'ख़ुशख़बरी है, या रिज़ल्ट?', 'गोड बातमी, की निकाल?'],
    ],
    [
      ['One piece to taste?', 'एक चखने को मिलेगा?', 'एक चाखायला मिळेल?'],
      ['One. The second is called a purchase.', 'एक। दूसरे को ख़रीदना कहते हैं।', 'एक. दुसऱ्याला खरेदी म्हणतात.'],
    ],
  ],
  iron: [
    [
      ['One nail. Only one.', 'एक कील चाहिए। बस एक।', 'एक खिळा हवाय. एकच.'],
      ['The nail is free. Where to hit costs ten.', 'कील मुफ़्त। कहाँ ठोकनी है, उसके दस।', 'खिळा फुकट. कुठे ठोकायचा, त्याचे दहा.'],
    ],
    [
      ['Is this the original part?', 'ये ओरिजिनल पार्ट है?', 'हा ओरिजिनल पार्ट आहे?'],
      ['Original. From an original scooter.', 'ओरिजिनल। ओरिजिनल स्कूटर से।', 'ओरिजिनल. ओरिजिनल स्कूटरमधला.'],
    ],
  ],
  shine: [
    [
      ['Show me something simple.', 'कुछ सादा दिखाइए।', 'काहीतरी साधं दाखवा.'],
      ['Simple is always the most expensive.', 'सादा ही सबसे महँगा होता है।', 'साधंच सगळ्यात महाग असतं.'],
    ],
    [
      ['Can you wrap it as a gift?', 'गिफ़्ट पैक कर देंगे?', 'गिफ्ट पॅक कराल?'],
      ['With a ribbon. Then nobody asks the price.', 'रिबन के साथ। फिर कोई दाम नहीं पूछता।', 'रिबन लावून. मग कुणी किंमत विचारत नाही.'],
    ],
  ],
};
const CHATOF = {};
{
  const g = (k, s) => {
    for (const t of s.split(' ')) CHATOF[t] = k;
  };
  g('shop', 'kirana general masala dryfruit dairy utensils bags umbrella naval');
  g('tea', 'tea irani coffee veg malvani');
  g('food', 'vada juice paan');
  g('cloth', 'garments saree cloth shoes');
  g('sew', 'tailor laundry');
  g('care', 'medical clinic dental');
  g('eyes', 'optical');
  g('fruit', 'fruit');
  g('flower', 'flowers');
  g('wire', 'mobile electric tv music');
  g('paper', 'books stationery copy bank travel cyber press lodge photo');
  g('hair', 'salon');
  g('sweet', 'sweets bakery');
  g('iron', 'hardware auto cycle keys furniture gym sports');
  g('shine', 'jewel bangles attar gift watch toys');
}
/* the change and the bag */
const CHATEND = [
  ['Ten, twenty, thirty. Count it.', 'दस, बीस, तीस। गिन लीजिए।', 'दहा, वीस, तीस. मोजून घ्या.'],
  ['Come again.', 'फिर आइएगा।', 'पुन्हा या.'],
  ['Say namaste at home.', 'घर पर नमस्ते कहिएगा।', 'घरी नमस्कार सांगा.'],
  ['Mind the step.', 'सीढ़ी सँभल के।', 'पायरी जपून.'],
  ['The bag is five rupees. The smile is free.', 'थैली के पाँच। मुस्कान मुफ़्त।', 'पिशवीचे पाच. हसू फुकट.'],
];
/* to somebody who only stands there; to somebody who has taken a thing in his hand; and when he puts it back */
const CHATIDLE = [
  ['Looking is also free.', 'देखना भी मुफ़्त है।', 'बघणंही फुकट आहे.'],
  ['Shall I open something for you?', 'कुछ खोल के दिखाऊँ?', 'काही उघडून दाखवू?'],
  ['The fan is on and the talk is free. Stay.', 'पंखा चालू है, बातें मुफ़्त हैं। रुकिए।', 'पंखा चालू आहे, गप्पा फुकट. थांबा.'],
  ['Waiting for the rain to stop? Everybody does it.', 'बारिश रुकने का इंतज़ार? सब यही करते हैं।', 'पाऊस थांबायची वाट? सगळे हेच करतात.'],
  ['Tell me what you need. I have two of everything.', 'क्या चाहिए बोलिए। सब कुछ दो-दो है।', 'काय हवंय सांगा. सगळं दोन-दोन आहे.'],
];
const CHATDRY = CHATIDLE.filter((_, i) => i !== 3);
const CHATTAKE = [
  ['Take it in your hand. Feel it.', 'हाथ में लेकर देखिए।', 'हातात घेऊन बघा.'],
  ['Good choice. The neighbour bought three.', 'बढ़िया चीज़। पड़ोसी तीन ले गए।', 'छान निवड. शेजाऱ्यांनी तीन घेतले.'],
  ['Check the date. There is nothing to hide.', 'तारीख़ देख लीजिए। छुपाने को कुछ नहीं।', 'तारीख बघा. लपवण्यासारखं काही नाही.'],
  ['That one is the last of the old price.', 'पुराने दाम का यही आख़िरी है।', 'जुन्या भावातलं हे शेवटचं.'],
  ['Careful, my mother arranged that shelf.', 'सँभाल के, वो शेल्फ़ माँ ने जमाया है।', 'जपून, ते शेल्फ आईनं लावलंय.'],
];
const CHATBACK = [
  ['No problem. It likes its shelf.', 'कोई बात नहीं। उसे अपनी जगह पसंद है।', 'काही हरकत नाही. त्याला त्याची जागा आवडते.'],
  ['Think about it. It will wait.', 'सोच लीजिए। ये यहीं रहेगा।', 'विचार करा. हे इथेच असेल.'],
  ['Never mind. Tomorrow again.', 'कोई नहीं। कल फिर।', 'असू दे. उद्या पुन्हा.'],
];
/* no line comes back before the others of its list have had their turn */
function chatPick(k, L) {
  let b = CHAT.bag.get(k);
  if (!b || !b.length) {
    b = L.map((_, i) => i);
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    CHAT.bag.set(k, b);
  }
  return L[b.pop()];
}
const CHATWHO = ['Customer', 'ग्राहक', 'गिऱ्हाईक'],
  chatFree = () =>
    GAME.on &&
    !UI.talking &&
    !(GAME.active && GAME.lock > 0) &&
    !PANEL.on &&
    !(typeof CINE !== 'undefined' && CINE.on) &&
    !PL.on &&
    !PL.dead &&
    !(HANDS.due || HANDS.stand);
const chatSay = (who, L, s) => {
  UI.say(who, L, s);
  CHAT.n++;
};
function chatStep(dt) {
  if (((CHAT.t -= dt) > 0 && !CHAT.cur) || !ROOM.L.size) return;
  const r = WALK.now,
    D = CHAT.cur;
  if (D) {
    /* one exchange, in step with the sale */ const B = D.r.front === D.p && D.p.buy;
    if (!B || D.r.gone || D.r.robbed) {
      CHAT.cur = null;
      return;
    }
    if (UI.talking || !chatFree()) return;
    const T = B.t;
    if (D.i === 0) {
      chatSay(typeof SUBS !== 'undefined' ? CHATWHO[SUBS.li] || CHATWHO[0] : CHATWHO[0], D.L[0], 2.2);
      D.i = 1;
    } else if (D.i === 1) {
      chatSay(D.who, D.L[1], 2.6);
      D.i = 2;
      if (rng() > 0.5) CHAT.cur = null;
    } else if (T > 6.6) {
      chatSay(D.who, chatPick('end', CHATEND), 1.8);
      CHAT.cur = null;
    }
    return;
  }
  CHAT.t = 0.4;
  if (!chatFree()) return;
  /* who is being served within earshot: in this room, or at the stall one stands before */ let b = null;
  for (const q of r ? [r] : ROOM.L.values())
    if (
      q.front &&
      q.front !== PLSALE &&
      q.front.buy &&
      q.front.buy.k === 'pay' &&
      q.front.buy.t < 2.2 &&
      (r || (((q.pl && !q.pl.brow.length) || (PL.sp || 0) < 0.4) && hyp(q.x - PL.x, q.z - PL.z) < 2.6))
    ) {
      b = q;
      break;
    }
  if (b && GAME.t - CHAT.said > 26) {
    const s = roomShop(b),
      k = CHATOF[b.k] || 'shop';
    if (!s || !roomKeeper(b)) return;
    CHAT.cur = { r: b, p: b.front, who: bzWho(s), L: chatPick(k, CHATS[k]), i: 0 };
    CHAT.said = GAME.t;
    return;
  }
  /* somebody who has been standing about for a while */ if (r !== CHAT.r) {
    CHAT.r = r;
    CHAT.idle = 0;
  }
  if (!r || HANDS.L.length || HANDS.act || LIFE.pose) return;
  CHAT.idle += 0.4;
  if (CHAT.idle > 15 && GAME.t - CHAT.said > 20) {
    CHAT.idle = -30;
    const s = roomShop(r);
    if (s && roomKeeper(r) && !r.front) {
      chatSay(bzWho(s), WX.rain > 0.2 ? chatPick('idler', CHATIDLE) : chatPick('idle', CHATDRY), 2.6);
      CHAT.said = GAME.t;
    }
  }
}
/* a word when something is taken down or put back, not every time */
{
  const ht = handsTake;
  handsTake = function (r, q) {
    const n = HANDS.L.length;
    ht(r, q);
    if (HANDS.L.length > n && n === 0 && rng() < 0.45) CHAT.word = { r, k: 'take', L: CHATTAKE, t: 0.8 };
  };
  const hb = handsBack;
  handsBack = function (quiet) {
    const n = HANDS.L.length;
    hb(quiet);
    if (!quiet && n === 1 && HANDS.act && rng() < 0.5) CHAT.word = { r: HANDS.r, k: 'back', L: CHATBACK, t: 0.7 };
  };
}
HOOK.sim.push(dt => {
  try {
    chatStep(dt);
  } catch (e) {
    CHAT.cur = null;
    CHAT.t = 30;
    roomOops('talk', e);
  }
  const w = CHAT.word;
  if (!w || (w.t -= dt) > 0) return;
  CHAT.word = null;
  const r = WALK.now,
    s = r && r === w.r && roomShop(r);
  if (!s || !roomKeeper(r) || !chatFree() || r.front) return;
  chatSay(bzWho(s), chatPick(w.k, w.L), 2.2);
  CHAT.said = GAME.t;
});
