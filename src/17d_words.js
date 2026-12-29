/* ============================================================
   17d  WHAT IS SAID ON THE RADIO, and what the street sellers call. [as it is spoken, English for the caption, 'r' = only when it rains].
        All of it was written for this game: no real brand, station, slogan or person.
        Hindi and Marathi should be read once by somebody who grew up with them before a release
   ============================================================ */
const RWORDS = {
  /* hosts: pitch, throat, pace */ who: {
    tara: { f: 1, f0: 205, k: 1.16, rate: 1.08, seed: 31 },
    gajya: { f: 0, f0: 122, k: 1.0, rate: 1.16, seed: 47 },
    megha: { f: 1, f0: 178, k: 1.13, rate: 0.86, seed: 53, soft: 1 },
    desai: { f: 0, f0: 108, k: 0.97, rate: 1.04, seed: 61 },
    shaila: { f: 1, f0: 196, k: 1.15, rate: 1.12, seed: 67 },
    tinku: { f: 0, f0: 138, k: 1.03, rate: 1.24, seed: 71 },
    ad1: { f: 0, f0: 116, k: 0.96, rate: 1.2, seed: 83 },
    ad2: { f: 1, f0: 214, k: 1.18, rate: 1.16, seed: 89 },
    fast: { f: 0, f0: 130, k: 1, rate: 1.75, seed: 97 },
  },
  id: {
    taxi: [
      ['ये है टैक्सी एफ़ एम। पुरानी धुनें, नया मीटर।', 'This is Taxi FM. Old tunes, new meter.'],
      ['टैक्सी एफ़ एम। गाना ख़त्म होगा, सिग्नल नहीं।', 'Taxi FM. The song will end. The signal will not.'],
    ],
    dhol: [
      ['ढोल नाका! आवाज वाढवा, शेजारी जागेच आहेत.', 'Dhol Naka! Turn it up, the neighbours are awake anyway.'],
      ['हा आहे ढोल नाका. पाय आपोआप हलतील.', 'This is Dhol Naka. Your feet will move by themselves.'],
    ],
    lofi: [
      ['मॉनसून लो-फ़ाई। धीमी धुनें, लंबी रातें।', 'Monsoon Lo-fi. Slow tunes, long nights.'],
      ['मॉनसून लो-फ़ाई। बाहर बारिश है। अंदर भी।', 'Monsoon Lo-fi. It is raining outside. Inside too.', 'r'],
    ],
    katta: [['खबर कट्टा. ऐकलेलं, पाहिलेलं आणि थोडं चघळलेलं.', 'Khabar Katta. Heard, seen, and chewed over a little.']],
    hello: [['हेलो, कौन? फ़ोन आपका, सिरदर्द हमारा।', 'Hello, who is it? Your call, our headache.']],
  },
  dj: {
    taxi: [
      [
        'अगला गाना उन सबके लिए, जो छाता घर पर भूल आए हैं। यानी हम सबके लिए।',
        'The next one is for everyone who left the umbrella at home. So, for all of us.',
        'r',
      ],
      [
        'पिछली सीट वाले भाई साहब, खिड़की बंद मत कीजिए। हवा भी तो सुन रही है।',
        'You in the back seat, leave the window open. The breeze is listening too.',
      ],
      ['ये धुन मेरे पिताजी सीटी में बजाते थे। ग़लत बजाते थे, पर रोज़ बजाते थे।', 'My father used to whistle this one. Wrongly, but every day.'],
      [
        'किसी ने पूछा, प्यार क्या है? मैंने कहा, जो मीटर बंद करके भी घर छोड़ दे।',
        'Someone asked what love is. I said: a driver who takes you home with the meter off.',
      ],
      ['चाय ठंडी होने से पहले एक गाना और। ये वादा है।', 'One more song before your tea goes cold. That is a promise.'],
      ['समंदर आज थोड़ा ज़ोर से बोल रहा है। हम भी आवाज़ बढ़ा देते हैं।', 'The sea is speaking up today. So shall we.'],
    ],
    dhol: [
      ['गणपती गेले तरी ढोल काही शांत बसत नाही. चला, वाजवा रे!', 'The festival is over but the drum will not sit still. Play on!'],
      ['कोळीवाड्यातून एक खास फर्माईश. बोट हळू चालवा, गाणं जोरात!', 'A special request from the fishing village. Boat slow, song loud!'],
      [
        'पुढचं गाणं त्यांच्यासाठी, जे लग्नात फक्त जेवायला जातात. लाजू नका.',
        'The next one is for those who go to weddings only to eat. Do not be shy.',
      ],
      ['ताशावाला म्हणतो, हात दुखतायत. आम्ही म्हणतो, मग पायाने वाजव!', 'The tasha player says his hands hurt. We say: then use your feet!'],
    ],
    lofi: [
      ['खिड़की पर बूँदें गिन रहे हो? मैं भी।', 'Counting drops on the window? Me too.', 'r'],
      ['अगले चार मिनट किसी को जवाब मत देना।', 'For the next four minutes, answer nobody.'],
      ['सड़क गीली है। धीरे चलो। शहर कहीं नहीं जा रहा।', 'The road is wet. Go slowly. The city is not going anywhere.', 'r'],
      [
        'जो बात दिन में नहीं कह पाए, वो रात को बत्ती से कह दो। दो बार झपकेगी।',
        'What you could not say by day, tell the street lamp tonight. It will blink twice.',
      ],
      ['घर पहुँच जाओ तो एक घंटी बजा देना। हमें नहीं, माँ को।', 'When you get home, ring once. Not us. Your mother.'],
    ],
  },
  ads: [
    [
      ['ad1', 'तूफ़ान छतरी! उलटी होती है, मगर शान से।', 'Toofan umbrellas! They turn inside out, but with style.'],
      ['ad2', 'मेरी वाली तो उड़ गई!', 'Mine flew away!'],
      ['ad1', 'देखा? उड़ने वाली छतरी, उसी दाम में।', 'You see? A flying umbrella, at the same price.'],
    ],
    [
      ['ad2', 'सन्नाटा पंखे। इतने शांत कि लगेगा, चल ही नहीं रहे।', 'Sannata fans. So quiet, you would think they are not running.'],
      ['fast', 'कभी कभी सच में नहीं चल रहे होते।', 'Sometimes they really are not running.'],
    ],
    [
      ['ad1', 'हॉर्न ख़राब हो गया? बधाई हो! पूरा मोहल्ला आपका आभारी है।', 'Horn broken? Congratulations! The whole street thanks you.'],
      ['ad2', 'फिर भी ठीक करवाना हो, तो आइए, शांति हॉर्न रिपेयर।', 'If you still want it repaired, come to Shanti Horn Repair.'],
    ],
    [
      ['ad2', 'कुरकुरीत काकी चिवडा. एकदा उघडला की संपतोच.', 'Kurkurit Kaki snacks. Once opened, finished.'],
      ['ad1', 'पाकीट?', 'The packet?'],
      ['ad2', 'नाही. संयम.', 'No. Your self-control.'],
    ],
    [
      [
        'ad1',
        'लोकल टाइम घड़ियाँ। हमेशा चार मिनट लेट, बिल्कुल आपकी ट्रेन की तरह।',
        'Local Time watches. Always four minutes late, just like your train.',
      ],
      ['ad2', 'पूरे शहर से मिली हुई!', 'In step with the whole city!'],
    ],
    [
      ['ad2', 'आई रिमाइंडर सेवा. दिवसातून नऊ फोन.', 'The Aai Reminder Service. Nine calls a day.'],
      ['ad1', 'जेवलास का, पोचलास का, परत जेवलास का.', 'Did you eat, did you reach, did you eat again.'],
      ['fast', 'सेवा बंद करता येत नाही.', 'This service cannot be cancelled.'],
    ],
    [
      ['ad1', 'सी व्यू फ़्लैट! बालकनी से सीधा समंदर।', 'Sea view flats! The sea, straight from your balcony.'],
      ['ad2', 'कहाँ? मुझे तो दीवार दिख रही है।', 'Where? I can only see a wall.'],
      ['ad1', 'गर्दन थोड़ी और लंबी कीजिए।', 'Make your neck a little longer.'],
    ],
    [
      ['ad2', 'भिजलेले बूट? विसरा! आमच्या चपला आधीच भिजलेल्या येतात.', 'Wet shoes? Forget them! Our slippers come wet already.'],
      ['ad1', 'ओल्या पावलांची, सुखी माणसं.', 'Wet feet, happy people.'],
    ],
    [
      ['ad1', 'दिनकर ऑटो वर्क्स. गाडी चालू होईल.', 'Dinkar’s Auto Works. Your car will start.'],
      ['fast', 'नाही झाली, तर चहा नक्की मिळेल.', 'If it does not, you will certainly get tea.'],
    ],
    [
      [
        'ad2',
        'नींद नहीं आती? सुनिए, सरकारी फ़ॉर्म, ऑडियो बुक में। भाग एक: आवेदक का नाम।',
        'Cannot sleep? Hear official forms, now as an audio book. Part one: name of applicant.',
      ],
      ['fast', 'गाड़ी चलाते समय न सुनें।', 'Do not listen while driving.'],
    ],
  ],
  /* host = 0, caller = 1 (his pitch in p) */ calls: [
    {
      p: { f: 0, f0: 150, k: 1.02, rate: 1.2, seed: 101 },
      L: [
        [0, 'हेलो, कौन?', 'Hello, who is it?'],
        [1, 'मुझे एक कौवे की शिकायत करनी है।', 'I want to complain about a crow.'],
        [0, 'कौवे ने क्या किया?', 'What did the crow do?'],
        [1, 'रोज़ चार बजे मेरा वड़ा पाव ले जाता है।', 'Every day at four he takes my vada pav.'],
        [0, 'दिखता कैसा है?', 'What does he look like?'],
        [1, 'काला।', 'Black.'],
        [0, 'बस, पकड़ लिया समझो!', 'Then he is as good as caught!'],
      ],
    },
    {
      p: { f: 1, f0: 200, k: 1.15, rate: 1.1, seed: 103 },
      L: [
        [0, 'हेलो, बोलिए!', 'Hello, go ahead!'],
        [1, 'मेरी बालकनी में एक चप्पल गिरी है। बाएँ पैर की।', 'A slipper fell on my balcony. The left one.'],
        [0, 'और दायाँ?', 'And the right one?'],
        [1, 'वो आज सुबह आई। धन्यवाद के साथ।', 'It came this morning. With a thank-you note.'],
        [0, 'तो शिकायत क्या है?', 'So what is the complaint?'],
        [1, 'साइज़ छोटी है।', 'They are too small.'],
      ],
    },
    {
      p: { f: 0, f0: 112, k: 0.96, rate: 0.95, seed: 107 },
      L: [
        [0, 'हेलो, कोण?', 'Hello, who is it?'],
        [1, 'वीज मंडळ का?', 'Is this the electricity board?'],
        [0, 'नाही आजोबा, रेडिओ!', 'No grandfather, the radio!'],
        [1, 'मग लाईट कधी येणार?', 'Then when will the light come back?'],
        [0, 'तुम्ही रेडिओ कसा ऐकताय?', 'How are you listening to the radio?'],
        [1, 'सेलवर. तुमच्यासारखाच, थोडा वेळच चालतो.', 'On batteries. Like you, it runs only a little while.'],
      ],
    },
    {
      p: { f: 0, f0: 142, k: 1, rate: 1.3, seed: 109 },
      L: [
        [0, 'जी, आप कहाँ से बोल रहे हैं?', 'Yes, where are you calling from?'],
        [1, 'लिफ़्ट से। मैं फँसा हुआ हूँ।', 'From a lift. I am stuck.'],
        [0, 'अकेले?', 'Alone?'],
        [1, 'नहीं, बारात के बैंड के साथ।', 'No. With a wedding band.'],
        [0, 'हाय राम। वो क्या कर रहे हैं?', 'Oh dear. What are they doing?'],
        [1, 'फ़रमाइश पूछ रहे हैं!', 'They are taking requests!'],
      ],
    },
    {
      p: { f: 1, f0: 188, k: 1.12, rate: 1.05, seed: 113 },
      L: [
        [0, 'हेलो ताई!', 'Hello sister!'],
        [1, 'मला विचारायचं होतं, माझं धुणं सुकलं का?', 'I wanted to ask: is my washing dry?'],
        [0, 'मला कसं कळणार?', 'How would I know?'],
        [1, 'तुम्ही हवामान सांगता ना!', 'You people tell the weather, no?'],
        [0, 'पाऊस पडतोय ताई.', 'It is raining, sister.'],
        [1, 'मग सांगायचं ना आधी!', 'Then say so earlier!'],
      ],
    },
    {
      p: { f: 0, f0: 128, k: 0.98, rate: 1.1, seed: 127 },
      L: [
        [0, 'बोलिए, आपकी समस्या?', 'Tell us, what is the problem?'],
        [1, 'मेरा मीटर खड़ी गाड़ी में भी चलता है।', 'My meter runs even when the cab is parked.'],
        [0, 'तो बंद कर दीजिए!', 'Then switch it off!'],
        [1, 'बंद ही तो है।', 'It is off.'],
        [0, 'कितना हुआ?', 'How much is it now?'],
        [1, 'तीन लाख। पत्नी कह रही है, किससे लेना है पूछ लो।', 'Three lakh. My wife says, ask who is going to pay.'],
      ],
    },
  ],
  /* two people at a desk, 0 = Desai, 1 = Shaila */ talk: [
    [
      [1, 'आमच्या बिल्डिंगची लिफ्ट आज चालू झाली.', 'The lift in our building started working today.'],
      [0, 'अरे वा! मग?', 'Well done! And?'],
      [1, 'कुणी आत जायला तयार नाही. इतकी वर्षं बंद होती, सवय नाही.', 'Nobody dares to get in. After all these years we are not used to it.'],
    ],
    [
      [0, 'आजचा प्रश्न. चहा उकळावा, की नुसता तापवावा?', 'Question of the day. Should tea be boiled, or only warmed?'],
      [1, 'उकळावा. नाहीतर तो चहा नाही, गरम पाणी आहे.', 'Boiled. Otherwise it is not tea, it is hot water.'],
      [0, 'आणि साखर?', 'And sugar?'],
      [1, 'डॉक्टर ऐकत असतील, तर नाही. नसतील, तर दोन चमचे.', 'If the doctor is listening, none. If not, two spoons.'],
    ],
    [
      [1, 'आज मला लोकलमध्ये जागा मिळाली!', 'I got a place in the local today!'],
      [0, 'अभिनंदन! कुठे?', 'Congratulations! Where?'],
      [1, 'दुसऱ्याच्या पायावर.', 'On somebody else’s foot.'],
      [0, 'त्याचं काय म्हणणं होतं?', 'What did he say?'],
      [1, 'तो माझ्या छत्रीवर उभा होता.', 'He was standing on my umbrella.'],
    ],
    [
      [0, 'श्रोत्याचं पत्र. कबुतरं खिडकीत घर करतायत, काय करू?', 'A listener writes: pigeons are building a home at my window. What should I do?'],
      [1, 'भाडं मागा.', 'Ask them for rent.'],
      [0, 'देतील?', 'Will they pay?'],
      [1, 'मुंबईत सगळेच उशिरा देतात.', 'In Mumbai everybody pays late.'],
    ],
    [
      [0, 'हरवले आहे. एक छत्री, काळी.', 'Lost: one umbrella, black.'],
      [1, 'मुंबईतल्या सगळ्या काळ्याच आहेत.', 'All the umbrellas in Mumbai are black.'],
      [0, 'म्हणूनच ज्याला सापडली, त्याने ठेवली.', 'That is why whoever found it has kept it.'],
    ],
  ],
  /* lines the news desk fills in: {p} place, {n} number, {t} time */ news: {
    open: [
      ['नमस्कार. खबर कट्ट्यावर तुमचं स्वागत. वाजले आहेत {t}.', 'Good day, and welcome to Khabar Katta. The time is {t}.'],
      ['खबर कट्टा. {t} वाजले. चहा घ्या, बातम्या आम्ही देतो.', 'Khabar Katta. It is {t}. You bring the tea, we bring the news.'],
    ],
    rain: [
      [
        'पाऊस जोरात आहे. सखल भागात जाऊ नका. गेलात, तर बोट घेऊन जा.',
        'It is raining hard. Keep out of low streets. If you must go, take a boat.',
      ],
      ['मुंबईत पुन्हा पाऊस. छत्र्यांचे भाव वाढले, छत्र्या मात्र टिकत नाहीत.', 'Rain again. Umbrella prices are up. Umbrellas are not.'],
    ],
    dry: [
      ['आज पावसाची सुट्टी. कपडे वाळत घाला, पण वरून लक्ष ठेवा.', 'The rain has a day off. Hang out your washing, but keep an eye on the sky.'],
      ['आकाश मोकळं आहे. हवामान खातं म्हणतं, ते सुद्धा चकित आहे.', 'The sky is clear. The weather office says it is as surprised as you are.'],
    ],
    heat: [['उकाडा इतका आहे, की पंखेसुद्धा सावली शोधतायत.', 'It is so hot that even the fans are looking for shade.']],
    night: [['शहर झोपलंय. म्हणजे फक्त अर्धं. बाकी अर्धं चहा पितंय.', 'The city is asleep. Half of it, that is. The other half is having tea.']],
    jam: [
      ['{p} परिसरात वाहतूक कोंडी. चालक शांत आहेत. हॉर्न मात्र नाहीत.', 'Traffic is jammed around {p}. The drivers are calm. The horns are not.'],
      ['{p} इथे गाड्या मुंगीच्या वेगाने चालल्यात. मुंगी पुढे गेली.', 'At {p} the cars move at the speed of an ant. The ant is ahead.'],
    ],
    flow: [['{p} इथला रस्ता मोकळा आहे. होय, आम्हीही दोनदा तपासलं.', 'The road at {p} is clear. Yes, we checked twice.']],
    fare: [
      [
        'एका काळ्या-पिवळ्या टॅक्सीवाल्याने आज {n} प्रवासी पोचवले. तेही मीटरने. तज्ज्ञ चकित.',
        'One black-and-yellow cab has taken {n} home today. By the meter. Experts are astonished.',
      ],
    ],
    turf: [
      [
        '{p} मध्ये टॅक्सी युनियनचा झेंडा. टोळीने चहाचे पैसेही दिले नाहीत.',
        'The taxi union’s flag is up in {p}. The crew left without paying for their tea.',
      ],
    ],
    lost: [
      [
        '{p} पुन्हा टोळीच्या ताब्यात. युनियन म्हणते, आम्ही फक्त जेवायला गेलो होतो.',
        'A crew is back in {p}. The union says it had only gone for lunch.',
      ],
    ],
    chase: [
      [
        '{p} परिसरात पोलिसांचा पाठलाग. तो निसटला. चेहरा मात्र लक्षात आहे.',
        'A police chase around {p}. He slipped away. His face is remembered.',
      ],
    ],
    fined: [
      [
        '{p} परिसरात एका टॅक्सीचालकाची पोलिसांशी भेट. त्याला चहा मिळाला. आणि दंडाची पावती.',
        'A cab driver met the police near {p}. He was given tea. And a receipt for the fine.',
      ],
    ],
    hurt: [
      [
        '{p} इथे एक टॅक्सीचालक पडला. डॉक्टर म्हणतात, ठीक आहे. आई म्हणते, नाही.',
        'A cab driver took a fall at {p}. The doctor says he is fine. His mother says he is not.',
      ],
    ],
    sea: [
      [
        '{p} इथे एक टॅक्सीचालक समुद्रात. कोळ्यांनी वर काढलं. भाडं मागितलं नाही.',
        'A cab driver fell in the sea at {p}. Fishermen pulled him out and asked for no fare.',
      ],
    ],
    race: [
      [
        'काल रात्री समुद्राकाठी कोणीतरी फार वेगाने गेलं. आम्ही नाव घेणार नाही. तो ऐकतोय.',
        'Somebody drove very fast along the sea last night. We will not name him. He is listening.',
      ],
    ],
    mission: [
      [
        'सुनंदाताईंच्या टॅक्सी स्टँडवर आज पेढे वाटले. कारण विचारलं, तर म्हणाल्या, गाडी चालव.',
        'Sweets at Sunanda Tai’s taxi stand today. Asked why, she said: drive.',
      ],
    ],
    wedding: [
      [
        '{p} इथे वरात निघाली आहे. नवरदेव वेळेवर, पाहुणे सिग्नलवर.',
        'A wedding is on the move at {p}. The groom is on time. The guests are at the signal.',
      ],
    ],
    cow: [
      [
        '{p} इथे रस्त्यात एक गाय बसली आहे. तिला घाई नाही. तुम्हालाही नसावी.',
        'A cow is sitting in the road at {p}. She is in no hurry. You should not be either.',
      ],
    ],
    close: [
      ['एवढंच. बाकी तुम्ही खिडकीतून पाहा.', 'That is all. For the rest, look out of the window.'],
      ['बातम्या संपल्या. शहर चालू आहे.', 'The news is over. The city goes on.'],
    ],
  },
  /* the hour as people say it: a quarter past, half past, a quarter to */ hours: [
    'बारा',
    'एक',
    'दोन',
    'तीन',
    'चार',
    'पाच',
    'सहा',
    'सात',
    'आठ',
    'नऊ',
    'दहा',
    'अकरा',
  ],
  numbers: [
    'शून्य',
    'एक',
    'दोन',
    'तीन',
    'चार',
    'पाच',
    'सहा',
    'सात',
    'आठ',
    'नऊ',
    'दहा',
    'अकरा',
    'बारा',
    'तेरा',
    'चौदा',
    'पंधरा',
    'सोळा',
    'सतरा',
    'अठरा',
    'एकोणीस',
    'वीस',
  ],
  /* what street sellers call, by family */ cries: {
    chai: [
      ['चाय! गरम चाय!', 'Tea! Hot tea!'],
      ['चहा घ्या चहा! आल्याचा चहा!', 'Tea, take tea! Ginger tea!'],
    ],
    koli: [
      ['पापलेट! ताजं पापलेट!', 'Pomfret! Fresh pomfret!'],
      ['मासे घ्या मासे! आत्ताच आले!', 'Fish, take fish! Just in!'],
    ],
    vendor: [
      ['भाजी घ्या भाजी! ताजी भाजी!', 'Vegetables! Fresh vegetables!'],
      ['दस का एक! बीस के दो!', 'One for ten! Two for twenty!'],
      ['ले लो भाई! देखने का पैसा नहीं!', 'Come, brother! Looking costs nothing!'],
    ],
    balloon: [['फुगे! रंगीत फुगे!', 'Balloons! Coloured balloons!']],
    flowers: [['गजरा घ्या गजरा! मोगरा!', 'Flowers for your hair! Jasmine!']],
    shine: [['पॉलिश! बूट पॉलिश!', 'Polish! Shoe polish!']],
    news: [['पेपर! आजचा पेपर!', 'Paper! Today’s paper!']],
    cook: [['वडा पाव! गरम वडा पाव!', 'Vada pav! Hot vada pav!']],
  },
};
