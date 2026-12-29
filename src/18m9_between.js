/* ============================================================
   18m9  BETWEEN THE ACTS. No mission of the campaign is due, and the story goes on breathing: until the 30th the offer lies under the rice tin. At home the food gets cold,
         in the yard a car tells lies, on the corners they say his name, a number he does not know asks him not to sign. Now and then somebody writes.
         Nothing of this has to be done, nothing is blocked, and nothing comes twice. As soon as there is a next mission the row simply goes on
   ============================================================ */
const BETWEEN = {
  after: 'M10',
  t: 0,
  /* the act is over, and nobody waits for him at a star */
  on: () => campDone('M10') && !STORY[GAME.mission],
  /* the words for "to be continued", in the journal, on the phone and when somebody comes back after a while */
  title: ['Everybody Has a Price', 'हर किसी की एक क़ीमत है', 'प्रत्येकाची एक किंमत असते'],
  next: [
    'Until the 30th the garage belongs to nobody, so for now it is his. Somebody will ring.',
    'तीस तारीख़ तक गैरेज किसी का नहीं, तो फ़िलहाल उसी का है। कोई फ़ोन करेगा।',
    'तीस तारखेपर्यंत गॅरेज कोणाचंच नाही, म्हणजे तूर्तास त्याचंच आहे. कोणीतरी फोन करेल.',
  ],
  short: ['Somebody will ring. Until then the city is his.', 'कोई फ़ोन करेगा। तब तक शहर उसका है।', 'कोणीतरी फोन करेल. तोवर शहर त्याचं आहे.'],
};
/* who writes: gap = seconds of free play since the one before; when() = the right hour or state for it, late = after so many seconds it comes in any case;
   last = only as long as the campaign has no next mission. re = [[his answer, what comes back], ...] */
BETWEEN.L = [
  {
    k: 'kavya',
    who: 'kavya',
    gap: 50,
    say: [
      'Anna. Aai has put the letter under the rice tin. One crore twenty, and the tin does not even wobble any more.',
      'अण्णा। आई ने चिट्ठी चावल के डिब्बे के नीचे रख दी है। एक करोड़ बीस लाख, और डिब्बा अब हिलता भी नहीं।',
      'अण्णा. आईने पत्र तांदळाच्या डब्याखाली ठेवलंय. एक कोटी वीस लाख, आणि डबा आता हलतही नाही.',
    ],
    re: [
      [
        ['Does she want to sell?', 'वो बेचना चाहती है?', 'तिला विकायचंय का?'],
        [
          'She asked what a flat with a lift costs. Then she said the stairs keep her young. Come up, it is getting cold.',
          'पूछ रही थी, लिफ़्ट वाला फ़्लैट कितने का आता है। फिर बोली, सीढ़ियाँ जवान रखती हैं। ऊपर आ, खाना ठंडा हो रहा है।',
          'विचारत होती, लिफ्टवाला फ्लॅट कितीला येतो. मग म्हणाली, जिने तरुण ठेवतात. वर ये, जेवण गार होतंय.',
        ],
      ],
      [
        ['And you?', 'और तू?', 'आणि तू?'],
        [
          'I want to know why he did not look at the book. After that I will think about lifts. Come up, it is getting cold.',
          'मुझे जानना है, उसने बही की तरफ़ क्यों नहीं देखा। लिफ़्ट की बाद में सोचेंगे। ऊपर आ, खाना ठंडा हो रहा है।',
          'मला कळायला हवं, त्याने वहीकडे का नाही पाहिलं. लिफ्टचं नंतर बघू. वर ये, जेवण गार होतंय.',
        ],
      ],
    ],
  },
  {
    k: 'rustom',
    who: 'rustom',
    gap: 200,
    late: 300,
    when: () => DAY.h > 7.5 && DAY.h < 19,
    say: [
      'Dikra. Until the 30th this is a garage. Two cars stand in the yard, and one of them is lying to me. Bring your hands.',
      'दिकरा। तीस तारीख़ तक ये गैरेज है। आँगन में दो गाड़ियाँ खड़ी हैं, और एक मुझसे झूठ बोल रही है। हाथ ले आ।',
      'दिकरा. तीस तारखेपर्यंत हे गॅरेज आहे. अंगणात दोन गाड्या उभ्या आहेत, आणि एक माझ्याशी खोटं बोलतेय. हात घेऊन ये.',
    ],
    re: [
      [
        ['Which one?', 'कौन सी?', 'कोणती?'],
        [
          'The one with the new paint. It is always the one with the new paint.',
          'जिसका रंग नया है। हमेशा वही होती है, जिसका रंग नया हो।',
          'जिचा रंग नवा आहे ती. नेहमी नव्या रंगाचीच असते.',
        ],
      ],
      [
        ['Tea first.', 'पहले चाय।', 'आधी चहा.'],
        ['Your father said that as well. For thirty years.', 'तेरे बाबा भी यही कहते थे। तीस साल।', 'तुझे बाबाही हेच म्हणायचे. तीस वर्षं.'],
      ],
    ],
  },
  {
    k: 'imran',
    who: 'imran',
    gap: 300,
    /* what he writes depends on the evening of the boxes and the wardrobe, and on whether there is a corner to go to */
    get say() {
      const night = CANON.picked('m10.job') === 'sultan',
        a = night
          ? [
              'Brother. The man with the forty boxes asks after you. I said you are washing cars.',
              'भाई। चालीस डिब्बों वाला आदमी तेरे बारे में पूछ रहा है। मैंने कहा, गाड़ियाँ धो रहा है।',
              'भाऊ. चाळीस खोक्यांवाला माणूस तुझी चौकशी करतोय. मी म्हटलं, गाड्या धुतोय.',
            ]
          : [
              'Brother. No night work since the wardrobe. I sleep eight hours. It is terrible.',
              'भाई। अलमारी के बाद से रात का कोई काम नहीं। आठ घंटे सोता हूँ। बहुत बुरा हाल है।',
              'भाऊ. कपाटानंतर रात्रीचं काम नाही. आठ तास झोपतो. फार वाईट अवस्था आहे.',
            ],
        b = cornerNow()
          ? [
              'Go and look at the corners. They say your name there, and not everybody says it nicely.',
              'ज़रा नुक्कड़ों पे हो आ। वहाँ तेरा नाम लिया जाता है, और हर कोई प्यार से नहीं लेता।',
              'जरा नाक्यांवर जाऊन ये. तिथे तुझं नाव घेतात, आणि प्रत्येक जण प्रेमाने घेत नाही.',
            ]
          : [
              'Princess Street is full of people who want to go home. Take Rani. She gets fat from standing.',
              'प्रिंसेस स्ट्रीट पे घर जाने वालों की भीड़ है। रानी को ले जा। खड़े-खड़े मोटी हो रही है।',
              'प्रिन्सेस स्ट्रीटवर घरी जाणाऱ्यांची गर्दी आहे. राणीला घेऊन जा. उभी राहून जाड होतेय.',
            ];
      return a.map((s, i) => s + ' ' + b[i]);
    },
    re: [
      [
        ['Who says it?', 'कौन लेता है?', 'कोण घेतं?'],
        [
          'Drink a tea anywhere and listen. It is never the loudest one.',
          'कहीं भी चाय पी और सुन। सबसे ऊँची आवाज़ वाला कभी नहीं होता।',
          'कुठेही चहा पी आणि ऐक. सगळ्यात मोठ्या आवाजाचा कधीच नसतो.',
        ],
      ],
      [
        ['Later.', 'बाद में।', 'नंतर.'],
        [
          'Later is my word, brother. It has never brought me luck.',
          '“बाद में” मेरा शब्द है, भाई। मुझे कभी रास नहीं आया।',
          '“नंतर” हा माझा शब्द आहे, भाऊ. मला कधीच लाभला नाही.',
        ],
      ],
    ],
  },
  {
    k: 'nobody',
    who: 'nobody',
    gap: 240,
    late: 600,
    when: () => DAY.h > 21 || DAY.h < 4.5,
    say: [
      'You do not know me. Do not sign anything before the 30th. I once wrote about streets that vanish. Then my article vanished.',
      'आप मुझे नहीं जानते। तीस तारीख़ से पहले कुछ साइन मत कीजिए। मैंने एक बार ग़ायब होती गलियों पर लिखा था। फिर मेरा लेख ग़ायब हो गया।',
      'तुम्ही मला ओळखत नाही. तीस तारखेआधी कशावरही सही करू नका. मी एकदा गायब होणाऱ्या गल्ल्यांबद्दल लिहिलं होतं. मग माझा लेखच गायब झाला.',
    ],
    re: [
      [
        ['Who is this?', 'कौन?', 'कोण?'],
        [
          'Somebody who asks one question too many. I will write again. Keep the book dry.',
          'कोई, जो हमेशा एक सवाल ज़्यादा पूछता है। फिर लिखूँगी। बही को सूखा रखिए।',
          'नेहमी एक प्रश्न जास्त विचारणारं कोणीतरी. पुन्हा लिहीन. वही कोरडी ठेवा.',
        ],
      ],
      [
        ['Where is it now, your article?', 'अब कहाँ है, आपका लेख?', 'आता कुठे आहे, तुमचा लेख?'],
        [
          'That is what I want to find out. I will write again. Keep the book dry.',
          'यही तो पता लगाना है। फिर लिखूँगी। बही को सूखा रखिए।',
          'तेच तर शोधायचंय. पुन्हा लिहीन. वही कोरडी ठेवा.',
        ],
      ],
    ],
  },
  {
    k: 'chintu',
    who: 'chintu',
    gap: 300,
    last: true,
    say: [
      'Brother! Nineteen views! One of them owns a film company! He asked: who is the driver who does not scream? I said: he is expensive. Are you expensive?',
      'भाई! उन्नीस व्यूज़! उनमें से एक की फ़िल्म कंपनी है! पूछ रहा था: वो ड्राइवर कौन है जो चिल्लाता नहीं? मैंने कहा: महँगा है। महँगे हो क्या?',
      'भाऊ! एकोणीस व्ह्यूज! त्यातल्या एकाची फिल्म कंपनी आहे! विचारत होता: न ओरडणारा तो ड्रायव्हर कोण? मी म्हटलं: महाग आहे. महाग आहेस का?',
    ],
    re: [
      [
        ['Very.', 'बहुत।', 'खूप.'],
        [
          'I knew it! They are still looking for a road that nobody needs. As soon as they have one, I ring. Do not wash the car, it has character!',
          'पता था! अभी वो ऐसी सड़क ढूँढ रहे हैं जिसकी किसी को ज़रूरत न हो। मिलते ही फ़ोन करूँगा। गाड़ी मत धोना, उसमें कैरेक्टर है!',
          'माहीत होतं! ते अजून कोणालाच नको असलेला रस्ता शोधतायत. मिळाला की लगेच फोन करतो. गाडी धुऊ नकोस, तिच्यात कॅरेक्टर आहे!',
        ],
      ],
      [
        ['I repair cars.', 'मैं गाड़ियाँ ठीक करता हूँ।', 'मी गाड्या दुरुस्त करतो.'],
        [
          'Even better! They break one every day! As soon as they have found a road that nobody needs, I ring.',
          'और अच्छा! वो रोज़ एक तोड़ते हैं! जैसे ही ऐसी सड़क मिले जिसकी किसी को ज़रूरत न हो, फ़ोन करूँगा।',
          'अजून छान! ते रोज एक मोडतात! कोणालाच नको असलेला रस्ता मिळाला की लगेच फोन करतो.',
        ],
      ],
    ],
  },
];
HOOK.load.push(() => {
  for (const q of BETWEEN.L) ACTI.asks['wait.' + q.k] = q.re;
  /* a number without a name. Who it is he learns in the second act */
  if (!CAST.nobody)
    CAST.nobody = {
      name: ['Unknown number', 'अनजान नंबर', 'अनोळखी नंबर'],
      full: ['Unknown number', 'अनजान नंबर', 'अनोळखी नंबर'],
      col: '#b9b4a6',
      f0: 210,
      rate: 5.4,
      tract: 1.12,
      seed: 271,
      wear: () => ({ ty: 'kurti', k: 'f' }),
    };
  /* he has never turned the page of the calendar in the office */
  if (typeof RACT !== 'undefined' && RACT.calendar) {
    const f = RACT.calendar;
    RACT.calendar = () => {
      const a = f();
      return a && BETWEEN.on() && !UI.talking
        ? {
            txt: a.txt,
            fn: () =>
              SUBS.show('raghu', [
                'On the 30th I turn the page. Whatever is written on it by then.',
                'तीस तारीख़ को पन्ना पलटूँगा। तब तक उस पर जो भी लिखा हो।',
                'तीस तारखेला पान उलटीन. तोवर त्यावर काहीही लिहिलेलं असो.',
              ]),
          }
        : a;
    };
  }
  /* "The story so far" does not say that it is told */
  if (typeof SOFAR !== 'undefined') {
    const f = SOFAR.text;
    SOFAR.text = () => {
      const T = f();
      if (T && BETWEEN.on()) T.next = SUBS.tx(BETWEEN.next);
      return T;
    };
  }
  /* the phone, among the work: what the story is waiting for. It opens the messages */
  if (typeof JOBX !== 'undefined')
    JOBX.unshift(() =>
      BETWEEN.on() && !(GAME.active && GAME.active.run)
        ? { t: SUBS.tx(BETWEEN.title), s: SUBS.tx(BETWEEN.short), ic: 'star', go: () => pApp(appMessages) }
        : null,
    );
});
/* the entry in the journal, below the last mission told */
BETWEEN.card = () => {
  const d = document.createElement('div');
  d.className = 'm tl';
  d.innerHTML = `<span class="k">…</span><div><b>${esc(SUBS.tx(BETWEEN.title))}</b><em>${esc(tr('Act II'))}</em><p>${esc(SUBS.tx(BETWEEN.next))}</p></div>`;
  return d;
};
/* sent or not is kept with the decisions of the story */
BETWEEN.sent = q => !!CANON.picked('wait.' + q.k);
BETWEEN.send = q => {
  CANON.pick('wait.' + q.k, 'sent');
  ACTI.mail(q.who, q.say, q.re, 'wait.' + q.k);
  BETWEEN.t = 0;
  saveSoon();
};
HOOK.sim.push(dt => {
  if (!campDone(BETWEEN.after) || !sideFree() || PHONE.on || UI.talking || WANTED.stars > 0) return;
  const q = BETWEEN.L.find(m => !BETWEEN.sent(m) && !(m.last && STORY[GAME.mission]));
  if (!q) return;
  BETWEEN.t += dt;
  if (BETWEEN.t < q.gap) return;
  if (q.when && !q.when() && BETWEEN.t < q.late) return;
  BETWEEN.send(q);
});
