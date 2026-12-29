/* ============================================================
   19k  WHAT PEOPLE SAY. One line per row:   [when it fits] h: spoken Hindi ~ English subtitle      (m: = Marathi; without a mark it is Mumbai English)
        " // " starts the next breath, <wob> a gesture with it, {me} {home} {you}... are filled in, {a|b} is the man's and the woman's form of a word.
        A row with more conditions wins over a general one, a row somebody has just used rests for a while, and everybody keeps to his own language first.
   ============================================================ */
const SAYINGS = [];
SAYINGS.push(
  `
@greet
Haan boss, bolo.
Yes? Tell me.
You are talking to me? Okay, talk.
If this is about insurance, I have two already.
Arre, a taxi driver on foot. Now I have seen everything.
Yes, boss. Address, time, or change for five hundred?
One ear is free. Use it.
[kind] You look tired, {you}. Everything all right?
[nosy] Finally, somebody new to talk to! Come, come closer.
[proud] Yes. What is it? People usually take an appointment.
[timid] Y-yes? I did not do anything.
[hurry] Walking is better than talking, boss. Thirty seconds.
[brave] Haan, say it straight. I like straight people.
[morn] Good morning! Say it before my tea goes cold.
[noon,hot] First come into the shade. Then talk.
[night] So late and still smiling? Bolo.
[late] At this hour only three are awake: you, me and the mosquitoes.
[rain] Speak louder, the rain also wants to talk!
[soon] Quickly, boss. That cloud is looking at me personally.
[office,rush] Two minutes. My train does not wait for philosophy.
[office] Is there an agenda for this meeting?
[student] Bhaiya! Please say the exam is cancelled.
[tourist] Hello! Are you a real Mumbai taxi driver? Amazing!
[tourist] <hail> Hi! Sorry, are you from here? You look like you are from here.
[guard] Visitors' register is at the gate. What is your business?
[news] All the news that fits, boss. What do you want to know?
[armed] <stop> Put the {item} down first. Then we are friends.
[armed,timid] <stop> Please, the wallet is in the left pocket. No? Then why the {item}?
[armed,brave] Nice {item}. Sports day, or a bad mood?
[armed,proud] You bring a {item} to a conversation? Not very confident, are we?
[load] You are carrying a {item} and you want to chat? What stamina.
[hurt] Arre, what happened to your face? Sit for two minutes.
[wanted] Police are asking about a man in a cap. Nice cap, by the way.
[wanted,timid] I have not seen you. You have not seen me. Good?
[again] You again! This city is a very small village.
[again,office] Second meeting today? At least send me the minutes of the first.
[pal] <hail> Arjun! My favourite driver. Don't tell the others.
[pal,rain] Arjun! Come under, come under. You are half a river already.
[foe] You. What now?
[foe,timid] <stop> Please. Not again.
[foe,brave] <wag> You have nerve, coming back here.
[hero] You are that taxi fellow who stood up to the crews! Say, say!
h: हाँ भाई, बोलो। ~ Yes, brother, say it.
h: क्या हुआ बॉस, रास्ता भूल गए? ~ What is it, boss? Lost your way?
h: बोलिए ना, सुन {रहा|रही} हूँ। ~ Go on, I am listening.
h: अरे, टैक्सी वाले भैया! आज पैदल? ~ Arre, the taxi man! On foot today?
[rain] h: पहले इधर आओ, भीग जाओगे! ~ Come here first, you will get soaked!
[morn] h: सुबह-सुबह अच्छा चेहरा देखा। बोलो! ~ A good face, first thing in the morning. Speak!
[noon,hot] h: धूप में मत खड़े रहो, पिघल जाओगे। ~ Don't stand in the sun, you will melt.
[eve] h: शाम हो गई, और आप अभी भी घूम रहे हो? ~ It is evening, and you are still wandering about?
[hurry] h: जल्दी बोलो भाई, ट्रेन छूट जाएगी। ~ Quick, brother, I will miss my train.
[nosy] h: आओ आओ! कुछ नया हुआ क्या? ~ Come, come! Has something happened?
[proud] h: हाँ। काम की बात करो। ~ Yes. Come to the point.
[timid] h: ज-जी? मैंने कुछ नहीं किया। ~ Y-yes? I did nothing.
[kind] h: आओ, पानी पियोगे? ~ Come. Will you have some water?
[brave] h: बोलो भाई, हम किसी से डरते नहीं। ~ Speak, brother. We are not afraid of anybody.
[chai] h: कटिंग दूँ? ...बात करनी है? बात फ्री है। ~ A cutting chai? ...Oh, you want to talk. Talk is free.
[night] h: इतनी रात को? सब ठीक ना? ~ So late at night? All well?
[armed] <stop> h: भाई, पहले वो {item} नीचे रखो। ~ Brother, first put that {item} down.
[wanted] h: धीरे बोलो... पुलिस तुम्हें ही ढूँढ रही है ना? ~ Speak softly... it is you the police are looking for, no?
[hurt] h: अरे, ये क्या हाल बना रखा है? चोट लगी? ~ Arre, look at the state of you. Are you hurt?
[again] h: फिर आ गए! बोलो। ~ Back again! Speak.
[pal] <hail> h: अरे अर्जुन भाई! बड़े दिनों बाद! ~ Arre, Arjun bhai! After so long!
[foe] h: तुम? अब क्या चाहिए? ~ You? What do you want now?
[sadhu] <namaste> h: आओ बेटा। जल्दी किस बात की है? ~ Come, child. What is the hurry?
[rider] h: ऑर्डर लेट हो रहा है भाई, फटाफट! ~ The order is getting late, brother. Quick!
[coolie] h: सामान है क्या? नहीं? तो बोलो। ~ Any luggage? No? Then talk.
[labour/builder] h: हाँ भैया, थोड़ा सुस्ता ही रहा था। ~ Yes, brother, I was only taking a breath.
[hero] h: तुम ही हो ना वो? जिसने गुंडों को भगाया! ~ You are the one, aren't you? Who chased the goons away!
m: काय भाऊ, काय म्हणता? ~ Well, brother, what do you say?
m: बोला, काय काम आहे? ~ Speak, what can I do for you?
m: {ऐकतोय|ऐकतेय} मी, बोला ना. ~ I am listening, go on.
[morn] <namaste> m: नमस्कार! सकाळी सकाळी काय बातमी? ~ Namaskar! What news, so early in the morning?
[rain] m: अहो, इकडे या, भिजाल! ~ Come over here, you will get wet!
[eve] m: चहाची वेळ झाली. बोला पटकन. ~ It is tea time. Say it quickly.
[hurry] m: घाई आहे हो! एक मिनिट फक्त. ~ I am in a hurry! One minute only.
[nosy] m: या या! काय नवीन? ~ Come, come! What is new?
[proud] m: हं. बोला. ~ Hm. Speak.
[timid] m: क-काय झालं? मी काही केलं नाही. ~ W-what happened? I did nothing.
[kind] m: ये बाळा, दमलास का? ~ Come, child. Are you tired?
[brave] m: बोल की! घाबरतंय कोण? ~ Speak up! Who is afraid?
[dabba] m: पटकन बोल दादा, डबे थंड होतील. ~ Quick, brother, the tiffins will go cold.
[koli] m: ताजा पापलेट! ...अगं बाई, गप्पा मारायच्या होय? ~ Fresh pomfret! ...Oh my, you only want to chat?
[again] m: परत आलास! बोल. ~ You are back! Speak.
[pal] <hail> m: अर्जुन! किती दिवसांनी रे! ~ Arjun! After how many days!
[foe] m: तू? काय पाहिजे आता? ~ You? What do you want now?
[armed] <stop> m: आधी ते हातातलं खाली ठेव. ~ First put down what is in your hand.
[sweeper] m: जरा बाजूला, इथं आत्ताच झाडलंय. ~ A little to the side, I have just swept here.
[traffic] m: काय हो, लायसन्स आहे ना? ~ Well, sir, you do have your licence?
[old] m: बोल बाळा. कान थोडं कमी ऐकतात, मन नाही. ~ Speak, child. The ears hear a little less, the heart does not.
[hurt] m: अरे देवा! लागलं का? ~ Oh no! Are you hurt?
[hero] m: तूच ना तो टॅक्सीवाला? शाब्बास! ~ You are that taxi man, aren't you? Well done!
@r_name
What's your name?
h: आपका नाम क्या है? ~ What is your name?
m: तुमचं नाव काय? ~ What is your name?
@name
{me}. Say it twice and we are friends.
{me}. Easy to remember. I also forget everybody's.
[proud] {me}. People on this road know the name.
[nosy] {me}. And you are Arjun, the black-and-yellow one. I ask everybody about everybody.
[timid] Why? ...{me}. Only {me}.
[hurry] {me}. Next question, please.
[kind] {me}. My mother chose it, I only look after it.
[tourist] {me}! From {home}. First time in Mumbai.
[office] {me}. My card is in the other shirt.
[brave] {me}. Remember it.
h: {me}। {home} से। ~ {me}. From {home}.
h: {me} नाम है। याद रखना! ~ {me} is the name. Remember it!
[nosy] h: {me}। और तुम अर्जुन, है ना? सब पता है हमको। ~ {me}. And you are Arjun, right? I know everything.
[timid] h: न-नाम? {me}... क्यों? ~ N-name? {me}... why?
[kind] h: {me}। अब तुम अपने हुए। ~ {me}. Now you are one of ours.
[proud] h: {me}। सब इज़्ज़त से नाम लेते हैं। ~ {me}. Everyone says it with respect.
[sadhu] h: नाम में क्या रखा है, बेटा। फिर भी... {me}। ~ What is in a name, child. Still... {me}.
m: {me}. {home}{चा|ची} मी. ~ {me}. I am from {home}.
m: नाव? {me}. विसरू नका! ~ Name? {me}. Don't forget it!
[nosy] m: {me}. तू अर्जुन ना? ऐकलंय तुझ्याबद्दल. ~ {me}. You are Arjun, no? I have heard about you.
[timid] m: {me}... काही चुकलं का? ~ {me}... did I do something wrong?
[kind] m: {me}, बाळा. जेवलास का? ~ {me}, child. Have you eaten?
[proud] m: {me}. इथं सगळे ओळखतात. ~ {me}. Everybody here knows me.
@r_home
Where do you stay?
h: कहाँ {रहते|रहती} हो? ~ Where do you live?
m: कुठं राहता? ~ Where do you live?
@home
{home}. One hour ten, if the train is in a good mood.
{home}. Two rooms, five people, zero secrets.
{home}. I leave in the dark and I come back in the dark. My own street knows me only on Sundays.
[south] {home}. I can see my window from here. My mother can also see me.
[south] Born here, {home}. My building is older than your taxi, and in the same condition.
[west] {home}. Virar fast, fourth coach, left door. Twelve years, same door.
[central] {home}. Central line, boss. We don't travel, we are delivered.
[harbour] {home}. Harbour line. Slow, but the breeze is free.
[tourist] {home}. There it is quiet by nine. Here nine is the beginning.
[nosy] {home}. Third floor. From my window I know everybody's dinner.
h: {home}। घर छोटा है, दिल बड़ा है। ~ {home}. The house is small, the heart is big.
[west/central/harbour] h: {home}। लोकल में रोज़ डेढ़ घंटा, खड़े-खड़े। ~ {home}. An hour and a half in the local every day, standing.
h: {home} में रहते हैं। पाँच लोग, एक पंखा। ~ We live in {home}. Five people, one fan.
[south] h: यहीं, {home}। पैदल {आता|आती} हूँ, राजा जैसे! ~ Right here, {home}. I come on foot, like a king!
h: {home}। गाँव दूर है, पर अब मुंबई ही गाँव है। ~ {home}. My village is far away, but now Mumbai is the village.
[tourist] h: {home} से आए हैं, घूमने। यहाँ तो सब दौड़ते हैं! ~ We came from {home} to look around. Everyone runs here!
[west/central/harbour] m: {home}. गाडीत बसायला मिळालं तर दिवाळी! ~ {home}. If I get a seat in the train, it is Diwali!
[south] m: इथंच, {home}. तीन पिढ्या झाल्या. ~ Right here, {home}. Three generations now.
m: {home}. सकाळी पाचला उठायचं, मग मुंबई गाठायची. ~ {home}. Up at five, and then catch Mumbai.
m: {home}. चाळ आहे, पण शेजारी सोन्यासारखे. ~ {home}. It is a chawl, but the neighbours are gold.
[sadhu] h: जहाँ रात हो जाए, वहीं घर। ~ Wherever the night finds me, that is home.
@r_day
How is the day going?
So, how are things today?
h: और, दिन कैसा जा रहा है? ~ So, how is the day going?
m: कसा चाललाय दिवस? ~ How is the day going?
@day
Same as yesterday, only wetter.
First class. Nobody has shouted at me since morning.
[low] Don't ask. Even my shadow is walking ahead of me today.
[low] One of those days, boss. The tea was cold and the boss was hot.
[glad] Very good day! My local was on time. I am still in shock.
[morn] Too early to say. Ask me after the second tea.
[noon,hot] I am not walking, I am melting in a straight line.
[noon] Lunch is the best part of any day. It is over now.
[eve] Look at that light. For ten minutes every evening the city says sorry.
[night] Long. But home smells of dal, so all right.
[late] The day finished long back. This is the night doing overtime.
[rain,glad] I love this rain. Don't tell my shoes.
[rain,low] Three umbrellas this month, boss. Three.
[hurry] Fast. Next question.
[sells] Slow since morning. Now you have come, so let us see.
[sells,glad] Good sale today! Touch wood. Touch my head, it is the same thing.
[office] My day is a meeting that could have been a message.
[student] Attendance seventy-four per cent. They want seventy-five.
[old] At my age, any day I wake up is a good day.
[tourist] Amazing! I have walked nineteen thousand steps and eaten seven things I can't name.
[station,rush] See this crowd? Every one of them is late, and every one thinks he is the only one.
[sea] Standing here, nothing is a problem. The problems are all on the other side of the road.
h: बस, चल रहा है। ~ Just going along.
h: बढ़िया! आज किसी ने धक्का नहीं मारा। ~ Excellent! Nobody has pushed me today.
[low] h: मत पूछो भाई, सुबह से सब उल्टा। ~ Don't ask, brother. Everything is upside down since morning.
[low] h: चाय ठंडी, बॉस गरम। समझ जाओ। ~ Cold tea, hot boss. You understand.
[rain] h: ऐसी बारिश में तो दिल भी भीग जाता है। ~ In rain like this even the heart gets wet.
[rain,low] h: ये तीसरी छतरी थी। तीसरी! ~ This was the third umbrella. The third!
[noon] h: अभी पेट बोल रहा है, मैं नहीं। ~ Right now it is the stomach talking, not me.
[eve] h: शाम का टाइम है, सब माफ़। ~ It is evening. Everything is forgiven.
[sells] h: बोहनी हो गई, अब सब बढ़िया। ~ The first sale is done, now all is well.
[labour/coolie/builder] h: कमर टूट गई, पर हँसी नहीं टूटी। ~ My back is broken, my smile is not.
[night] h: दिन तो निकल गया, अब नींद निकालनी है। ~ The day is done. Now to catch some sleep.
m: ठीक चाललंय. पोट भरलंय, डोकं शांत आहे. ~ Going fine. The stomach is full, the head is quiet.
[low] m: काय सांगू, सकाळपासून सगळं उलटंपालटं! ~ What can I say, everything upside down since morning!
[glad] m: एकदम झकास! गाडी वेळेवर आली आज. ~ First class! The train came on time today.
[rain] m: पाऊस काही थांबायचं नाव घेत नाही. ~ This rain has no mind to stop.
[eve] m: दिवस संपला. आता फक्त चहा आणि वारा. ~ The day is over. Now only tea and the breeze.
[dabba] m: एकशे वीस डबे, एक सायकल, शून्य चूक. ~ A hundred and twenty tiffins, one bicycle, zero mistakes.
[koli] m: भरती चांगली, मासळी चांगली, दिवस चांगला. ~ A good tide, good fish, a good day.
[sells] m: गिऱ्हाईक कमी, गप्पा जास्त. ~ Few customers, plenty of talk.
[old] m: गुडघे सोडले तर सगळं उत्तम. ~ Everything is excellent, except the knees.
[student] m: परीक्षा उद्या आहे, आणि पुस्तक आज उघडलं. ~ The exam is tomorrow, and I opened the book today.
`,
  `
@r_work
[!sells] What do you do?
[sells] How is business?
[!sells] h: काम क्या {करते|करती} हो? ~ What work do you do?
[sells] h: धंधा कैसा है? ~ How is business?
[!sells] m: काम काय करता? ~ What work do you do?
[sells] m: धंदा कसा चाललाय? ~ How is business?
@w_dabba
m: एकशे वीस डबे. घरातून ऑफिस, ऑफिसातून घर. पत्ते डोक्यात. ~ A hundred and twenty tiffins. Home to office, office to home. The addresses are in my head.
m: डब्यावर रंग आणि आकडे. वाचता न येणाऱ्यालाही कळतं. ~ Colours and numbers on the lid. Even a man who cannot read can read it.
h: बारिश, हड़ताल, कुछ भी हो... साढ़े बारह बजे खाना टेबल पर। ~ Rain, strike, whatever happens... at half past twelve the food is on the table.
People say app, this, that. My computer is a red dot on a tin lid.
@w_chai
h: दिन में चार सौ कप। दो सौ उधार। ~ Four hundred cups a day. Two hundred on credit.
h: अदरक, इलायची और थोड़ी गपशप। यही रेसिपी है। ~ Ginger, cardamom and a little gossip. That is the recipe.
m: चहा उकळला की माणसं आपोआप बोलतात. ~ When the tea boils, people start talking by themselves.
Lawyers, loaders, lovers. All of them say "less sugar", and all of them are lying.
@w_koli
m: पहाटे चारला ससून डॉकला. तुम्ही झोपेत, आम्ही बर्फात. ~ Sassoon Dock at four in the morning. You are in bed, we are in the ice.
m: पापलेट, बांगडा, सुरमई. डोळे बघा, कसे चमकतात! ~ Pomfret, mackerel, kingfish. Look at the eyes, how they shine!
m: मासा असो की माणूस, मोल डोळ्यात कळतं. ~ A fish or a man, you know the worth by the eyes.
h: भाव मत करो भैया, समुंदर भाव नहीं करता। ~ Don't bargain, brother. The sea does not bargain.
@w_sadhu
h: काम? चलना, बैठना, देखना। ~ Work? To walk, to sit, to see.
h: गोदावरी से चला था, समुंदर तक आ गया। ~ I set out from the Godavari, and I have reached the sea.
m: भूक लागली की जेवायचं, झोप आली की झोपायचं. फार अवघड आहे ते. ~ Eat when hungry, sleep when sleepy. It is very hard to do.
People ask me for the future. I can hardly manage the present. It is full of traffic.
@w_sweeper
m: पहाटे पाच ते दुपारी एक. लोक उठायच्या आत रस्ता लख्ख. ~ Five in the morning till one. The road shines before people wake.
h: सड़क हम साफ़ करते हैं, लोग समझते हैं हवा ने किया। ~ We clean the street. People think the wind did it.
m: झाडू हातात आहे, पण मान ताठ आहे. ~ There is a broom in my hand, but my neck is straight.
Six kilometres of road. I know every pothole personally.
@w_traffic
m: नऊ तास उभं, नऊ हजार गाड्या, आणि सगळ्यांना आधी जायचंय. ~ Nine hours on my feet, nine thousand cars, and everybody wants to go first.
h: हाथ दिखाओ तो रुकते नहीं, कैमरा दिखाओ तो रुक जाते हैं। ~ Show them a hand, they don't stop. Show them a camera, they stop.
In one shift I say "back, back, back" four thousand times. At home also I say it.
@w_police
m: ड्युटीवर आहे. गप्पा नंतर. ~ I am on duty. We will chat later.
Twelve hours, boss. Even the whistle is tired.
h: बारह घंटे की ड्यूटी, और घर पे भी सवाल मैं ही पूछता हूँ। ~ Twelve hours of duty, and at home also I am the one asking questions.
@w_guard
h: बारह घंटे कुर्सी पर। कुर्सी भी थक गई है। ~ Twelve hours in this chair. Even the chair is tired.
m: रजिस्टरवर सही मागतो. सगळे हिरोचं नाव लिहितात. ~ I ask for a signature in the register. They all write a film hero's name.
I guard a building where nothing happens. Nothing happens because I guard it.
@w_coolie
h: चालीस किलो सिर पर, और लोग बोलते हैं, "संभाल के, अंडे हैं"। ~ Forty kilos on my head, and they say, "careful, there are eggs inside".
h: दादा भी यही करते थे। बिल्ला उन्हीं का है। ~ My grandfather did this too. The badge is still his.
m: गाडी सातवर लागते, आणि लोक आठवर पळतात. ~ The train comes on seven, and they all run to eight.
People with wheels on their suitcases walk past me and feel modern.
@w_labour
h: माल उतारो, माल चढ़ाओ। ज़िंदगी भी वैसी ही है। ~ Unload, load again. Life is the same.
h: गोदी से बाज़ार, बाज़ार से दुकान। पूरा शहर हमारे कंधे पर। ~ From the dock to the market, from the market to the shop. The whole city is on our shoulders.
m: ओझं जड नसतं, वाट लांब असते. ~ The load is not heavy. The way is long.
You see a carton. I see a second floor with no lift.
@w_builder
h: सत्ताईस माले बनाए। अब अंदर जाने नहीं देते। ~ I built twenty-seven floors. Now they don't let me in.
h: ईंट सीधी रखो तो दीवार सीधी। आदमी भी। ~ Lay the brick straight and the wall is straight. A man also.
m: वरून मुंबई फार सुंदर दिसते. ~ From up there Mumbai looks very beautiful.
@w_rider
h: दस मिनट में पिज़्ज़ा, दस साल में पुल। ~ A pizza in ten minutes, a bridge in ten years.
h: लोग दरवाज़ा खोलते हैं, खाना देखते हैं। मुझे नहीं। ~ They open the door, they see the food. Not me.
The app says "turn left". The left has been dug up since March. The app is an optimist.
m: पावसात पण पाच स्टार {मागतो|मागते}. ~ Even in the rain I must ask for five stars.
@w_vendor
h: सब ताज़ा है! कल का भी ताज़ा है! ~ Everything is fresh! Even yesterday's is fresh!
m: "घ्या ना ताई, घ्या ना दादा"... दिवसभर हेच. ~ "Take it, sister, take it, brother"... all day, only this.
The municipal van comes, we disappear. The van goes, we appear. It is a kind of magic.
@w_balloon
h: एक बार हवा तेज़ थी, पूरी दुकान उड़ गई। ~ Once the wind was strong, and the whole shop flew away.
h: ग़ुब्बारा फूटे तो सब हँसते हैं। मेरा तो बीस रुपया फूटा! ~ When a balloon bursts, everybody laughs. For me, twenty rupees have burst!
I carry air and sell happiness. What is your job?
m: हवा {विकतो|विकते}, आनंद फुकट. ~ I sell air. The joy is free.
@w_flowers
m: झेंडू, मोगरा, शेवंती. देवाला, लग्नाला, आणि रागावलेल्या माणसाला. ~ Marigold, jasmine, chrysanthemum. For God, for weddings, and for angry people.
h: सुबह तीन बजे दादर फूल मंडी। शहर की सबसे ख़ुशबूदार भीड़। ~ Dadar flower market, three in the morning. The sweetest-smelling crowd in the city.
m: फुलं दोन दिवस जगतात, पण दोन दिवस राजासारखी. ~ Flowers live two days, but two days like kings.
@w_shine
h: जूता देखो, आदमी समझो। तुम्हारा बोलता है: ब्रेक बहुत मारते हो। ~ See the shoe, know the man. Yours says: you brake a lot.
m: पाच मिनिटांत बुटात चेहरा दिसेल. ~ In five minutes you will see your face in the shoe.
From down here everybody is equal, boss. Everybody has mud.
@w_news
m: सगळ्या बातम्या जुन्या, फक्त तारीख नवीन. ~ All the news is old, only the date is new.
h: अब लोग मोबाइल पर पढ़ते हैं। पर वडा पाव मोबाइल में कौन लपेटेगा? ~ People read on the phone now. But who will wrap a vada pav in a phone?
I read everything before you do. That is why I look worried.
@w_cook
h: हाथ जल गए, पर स्वाद कभी नहीं जला। ~ My hands have burned. The taste never has.
m: वडा गरम, पाव नरम, चटणी झणझणीत. एवढंच आयुष्य. ~ Hot vada, soft pav, sharp chutney. That is all there is to life.
The secret of the batter? I will tell you when I retire. I will never retire.
@w_keeper
h: दुकान छोटी है, पर अंदर पूरी दुनिया है। ~ The shop is small, but the whole world is inside.
m: सकाळी शटर वर, रात्री शटर खाली. मधलं सगळं गिऱ्हाईक. ~ Shutter up in the morning, shutter down at night. Everything in between is customers.
My father's shop, his father's shop. My son wants to make "content".
"Just looking, just looking." If looking paid rent, I would be a rich {man|woman}.
[k_cloth] h: चालीस कपड़े खुलवाए, एक रुमाल लिया। ~ They made me open forty pieces, and bought one handkerchief.
[k_cloth] m: रंग दाखवा, रंग दाखवा... आणि शेवटी पांढराच घेतात. ~ "Show me colours, show me colours..." and in the end they take white.
[k_medical] People describe the tablet by its colour. "The white one." Boss, they are all white.
[k_medical] h: डॉक्टर की लिखाई पढ़ना, यही असली पढ़ाई है। ~ Reading a doctor's handwriting, that is the real education.
[k_food] m: गहू, तांदूळ, साखर... आणि उधारीची वही. ती सगळ्यात जड. ~ Wheat, rice, sugar... and the credit book. That one is the heaviest.
[k_food] h: आटा, चावल, और मोहल्ले की सारी ख़बरें। ~ Flour, rice, and all the news of the lane.
[k_sweet] h: डॉक्टर मना करते हैं, तभी तो बिकता है। ~ Doctors forbid it. That is why it sells.
[k_shoes] They try nine pairs and walk home in the old ones.
[k_electric] h: बारिश आई, फ्यूज़ गया, अपनी दुकान चली। ~ The rain comes, the fuse goes, and my shop runs.
[k_book] People come in to escape the rain and leave with poetry. The rain is my best salesman.
[k_cafe] h: ब्रुन मस्का और कड़क चाय। सौ साल से यही मेन्यू। ~ Brun maska and strong tea. The same menu for a hundred years.
[k_tailor] h: नाप लेते-लेते आदमी की चिंता भी नाप लेते हैं। ~ While measuring the man we also measure his worries.
[k_paan] h: आधा शहर यहीं मिलता है, और यहीं झगड़ता है। ~ Half the city meets here, and quarrels here too.
[k_gift] m: घड्याळ दुरुस्त होतं, वेळ नाही. ~ A watch can be repaired. Time cannot.
@w_walker
The doctor said walk. The doctor himself takes a taxi.
m: रोज पाच किलोमीटर, मग दोन वडे. हिशोब बरोबर. ~ Five kilometres every day, then two vadas. The account is balanced.
h: ब्लड प्रेशर कम करने निकले थे, हॉर्न सुन के बढ़ गया। ~ I came out to bring the blood pressure down. The horns put it up again.
@w_tourist
I came to see the Gateway, the Taj, the trains... and you are already in four of my photos.
h: छुट्टी पर हूँ। इतना तो काम में भी नहीं {थकता|थकती}। ~ I am on holiday. Even work does not tire me this much.
At home they told me: don't talk to taxi drivers. So, naturally.
m: मुंबई बघायला {आलोय|आलेय}, आणि मुंबई मला बघतेय. ~ I came to look at Mumbai, and Mumbai is looking at me.
@w_old
m: रिटायर्ड. रेल्वेत छत्तीस वर्षं. अजून चार बाराला जाग येते. ~ Retired. Thirty-six years in the railways. I still wake up for the 4:12.
h: अब कुछ नहीं करते, और उसी में दिन निकल जाता है। ~ Now I do nothing, and it takes the whole day.
I used to come here when there were trams. The trams were also late.
m: नातवंडांना गोष्टी {सांगतो|सांगते}. ती मोबाइल बघतात, मी त्यांना. ~ I tell my grandchildren stories. They look at the phone, I look at them.
@w_cabbie
h: तेरी तरह, भाई। कमर में दर्द, मीटर में दम। ~ Like you, brother. Pain in the back, strength in the meter.
m: दिवसपाळी, रात्रपाळी, आणि मधे चहा. ~ Day shift, night shift, and tea in between.
Same as you, Arjun. I sit all day and I am always moving.
@w_student
Commerce, second year. My father's dream. My own dream is sleeping.
Engineering. Four subjects passed, four pending, one heart broken.
Law. I argue at home for free, so I might as well get paid.
Medical, third year. I know two hundred bones and nobody's name.
Arts college. My project is on street walls. This road is my library.
h: पढ़ाई चल रही है। मतलब, किताब बैग में है। ~ Studies are going on. Meaning, the book is in the bag.
h: सरकारी परीक्षा की तैयारी। पाँचवाँ साल। ~ Preparing for the government exam. Fifth year.
m: कॉलेजला {चाललोय|चाललेय}. निदान दिशा तरी तीच आहे. ~ I am going to college. At least the direction is the same.
m: इंजिनिअरिंग. आईला वाटतं मी पूल बांधणार. मला वाटतं, आधी झोपणार. ~ Engineering. My mother thinks I will build bridges. I think I will first sleep.
`,
  `
@j_accounts
Accounts. All day I look for eleven rupees that somebody has eaten.
m: हिशोब जुळला नाही की झोप जुळत नाही. ~ If the accounts don't match, sleep does not come.
h: पूरा दिन जोड़ो, घटाओ। महीने के अंत में बचता कुछ नहीं। ~ Add and subtract all day. At the end of the month nothing remains.
@j_bank
Bank, counter four. Everybody's problem begins at counter four.
h: सब बोलते हैं, "अपना ही पैसा है"। हाँ, पर फॉर्म तो भरो! ~ Everyone says "it is my own money". Yes, but fill in the form!
@j_computer
I tell people to switch it off and on. For this I studied four years.
h: रात को सर्वर रोता है, और मैं {जागता|जागती} हूँ। ~ At night the server cries, and I stay awake.
@j_advert
I write advertisements. "Taste that hugs you." Sorry about that one.
h: साबुन बेचने के लिए कविता {लिखता|लिखती} हूँ। ~ I write poetry, to sell soap.
@j_court
High Court, junior. I carry the files. The files are winning.
m: "तारीख पे तारीख" म्हणतात ना? ती तारीख मी {आणतो|आणते}. ~ You know how they say "date after date"? I am the one who brings the dates.
@j_shipping
Shipping company, Ballard Estate. I have never seen a ship, only its paperwork.
h: जहाज़ लंदन जाता है, मैं कुर्ला। ~ The ship goes to London. I go to Kurla.
@j_municipal
Municipal office, third floor. Bring the form, a copy of the form, and patience.
m: खड्डे रस्त्यावर आहेत, पण फाईल माझ्या टेबलावर. ~ The potholes are on the road, but the file is on my table.
@j_broker
Dalal Street side. Market up, the boss buys samosas. Market down, I buy.
h: बाज़ार ऊपर तो साहब हीरो, बाज़ार नीचे तो मेरी ग़लती। ~ Market up, the boss is a hero. Market down, it is my fault.
@j_hr
HR. I say "we are a family", and then I send the leave policy.
@j_call
Call centre. At night I am Kevin. In the day I am asleep.
h: रात भर अंग्रेज़ी, सुबह घर पे मराठी, सपने में चुप। ~ English all night, Marathi at home in the morning, silence in my dreams.
@j_tailor
h: टेलर हूँ। पैंट देख के ज़िंदगी बता दूँ। तुम्हारी थकी हुई है। ~ I am a tailor. From a man's trousers I can tell his life. Yours are tired.
m: दिवाळीच्या आधी सगळे येतात, आणि सगळ्यांना उद्या पाहिजे. ~ They all come just before Diwali, and they all want it tomorrow.
@j_electrician
h: बिजली का काम। बरसात में हम हीरो होते हैं। ~ Electrical work. In the monsoon we are the heroes.
m: लाईट गेली की सगळ्यांना माझा नंबर आठवतो. ~ When the lights go, everybody remembers my number.
@j_teacher
I teach geography. Sixty students, one map, and all of them want to go to Goa.
m: शिक्षक आहे. आवाज मोठा झालाय, पगार नाही. ~ I am a teacher. My voice has grown. My salary has not.
h: बच्चों को पढ़ाते-पढ़ाते मैं भी सीख {गया|गई}। ~ While teaching the children I have learned something too.
@j_nurse
Nurse, night shift, the hospital near CSMT. Drive carefully. I say it selfishly.
m: रात्रपाळी आहे. पेशंट झोपतात, मी नाही. ~ Night shift. The patients sleep, I don't.
h: अस्पताल में नर्स हूँ। लोग डॉक्टर को थैंक्यू बोलते हैं, मुझे चॉकलेट देते हैं। ~ I am a nurse. They say thank you to the doctor, and give me the chocolate.
@j_caterer
h: शादी का खाना बनाते हैं। चार हज़ार लोगों को खिलाया, ख़ुद खड़े-खड़े खाया। ~ We cook for weddings. I have fed four thousand people, and eaten standing.
m: लग्नात सगळे नवरा-नवरी बघतात, मी वरण {बघतो|बघते}. ~ At a wedding everybody looks at the couple. I look at the dal.
@j_band
I play clarinet in a wedding band. Red coat, gold buttons, the same song three hundred times.
h: बारात में हम आगे, खाने में हम पीछे। ~ First in the procession, last at the dinner.
@j_cinema
Projectionist, single screen. Now it is one button. Before, it was an art.
h: फ़िल्म मैंने तीन सौ बार देखी। एंड आज भी वही है। ~ I have seen the film three hundred times. The end is still the same.
@j_typist
I type affidavits outside the court, under a tree. That tree has heard more secrets than the judge.
m: झाडाखाली टाइपरायटर. पंख्याची गरज नाही. ~ A typewriter under a tree. No need of a fan.
@j_books
Second-hand books, Flora Fountain side. People sell me their dreams by weight.
h: पुरानी किताबें बेचता हूँ। पहले पन्ने पे सबके नाम, किसी का पता नहीं। ~ I sell old books. On the first page there is always a name, never an address.
@j_welder
h: गोदी में वेल्डर। जहाज़ मेरी बिल्डिंग से बड़ा होता है। ~ Welder in the docks. The ship is bigger than my building.
m: डोळ्यासमोर ठिणग्या, डोक्यात घर. ~ Sparks before my eyes, home in my head.
@j_home
I run a house. That means manager, accountant, cook and police.
h: घर चलाती हूँ। टैक्सी चलाने से मुश्किल है, बता दूँ। ~ I run a home. It is harder than driving a taxi, let me tell you.
m: घर सांभाळते. त्यात सुट्टी नसते. ~ I look after a home. There is no holiday in that.
@j_cafe
Irani cafe, kitchen side. We put butter on the bread and history on the walls.
h: चाय बनाता हूँ, और लोगों के झगड़े ठंडे करता हूँ। ~ I make tea hot, and people's quarrels cold.
@j_dubbing
Dubbing artist. You have heard me die in eleven films.
h: फ़िल्मों में आवाज़ {देता|देती} हूँ। चेहरा किसी का, चीख मेरी। ~ I give voices to films. Somebody else's face, my scream.
@j_spot
h: फ़िल्म सेट पर काम। हीरो को छतरी पकड़ाता हूँ, ख़ुद भीगता हूँ। ~ I work on film sets. I hold the umbrella for the hero, and get wet myself.
@j_lift
Liftman, old building. My career has ups and downs. Everybody laughs at that, once.
m: दिवसभर वर-खाली. आयुष्यासारखंच. ~ Up and down all day. Just like life.
@j_masala
Masala trader. After twenty years I can't smell anything except trouble.
h: मिर्ची बेचते हैं, पर ज़ुबान मीठी है। ~ We sell chillies, but the tongue is sweet.
@j_blouse
m: ब्लाउज शिवते. लग्नसराईत झोप नाही. ~ I stitch blouses. In the wedding season there is no sleep.
h: सिलाई करती हूँ। कपड़ा झूठ नहीं बोलता, ग्राहक बोलता है। ~ I sew. The cloth never lies. The customer does.
@j_parlour
h: पार्लर है मेरा। लोग बाल कटवाने आते हैं, दिल हल्का करके जाते हैं। ~ I have a beauty parlour. They come to cut their hair, and leave with a lighter heart.
Beauty parlour. I know every secret between here and Grant Road.
@j_tiffin
m: घरगुती डबे करते. पन्नास जणांची आई आहे मी. ~ I make home tiffins. I am mother to fifty people.
h: पचास डब्बे रोज़। नमक कम हो तो पचास फ़ोन। ~ Fifty tiffins every day. If there is less salt, fifty phone calls.
@j_coach
Coach, Oval Maidan. Six hundred players, and every one an all-rounder.
m: ओव्हलवर कोच आहे. सगळ्यांना बॅटिंग पाहिजे, फिल्डिंग कोणालाच नाही. ~ I am a coach at the Oval. Everybody wants to bat, nobody wants to field.
@j_ferry
m: "शेवटची बोट!" दिवसभर. शेवटची कधी नसतेच. ~ "Last boat!" All day long. It is never the last.
Gateway ferry, tickets. All day I say "last boat". I have said it for nine years.
@j_library
Library, the Asiatic side. Shh. Sorry, habit.
m: ग्रंथालयात आहे. शांतता {सांभाळतो|सांभाळते}. ~ I work in a library. I look after the silence.
@j_umbrella
h: छतरी ठीक करता हूँ। चार महीने राजा, आठ महीने फ़ुरसत। ~ I mend umbrellas. Four months a king, eight months at leisure.
m: छत्री मोडते, माणूस नाही. ~ It is the umbrella that breaks, not the man.
@j_museum
Museum guard. The statues never talk back. It has spoiled me for people.
m: संग्रहालयात आहे. दोन हजार वर्षांच्या सोबत्यांबरोबर. ~ I am at the museum. With companions who are two thousand years old.
`,
  `
@r_tale
Tell me something good. Anything.
h: कोई क़िस्सा सुनाओ ना। ~ Come on, tell me a story.
m: एखादी गोष्ट सांगा ना. ~ Tell me a story, please.
@tale
When I first came to Mumbai I slept on platform four for nine nights. // On the tenth a porter said, you are blocking my bed. He is my best friend now.
My grandfather crossed this road once in 1962 without looking. // <laugh> He talked about it till he died.
I left my umbrella in the train. Same day, same train, somebody left theirs. // It is a better umbrella. I feel guilty only when it rains.
There is a cat in our building who goes up to the terrace every evening at six. // The whole building sets its watch by her.
I once shared a taxi with a man who cried from Worli to Churchgate. // At the end he paid for both and said, thank you for not asking.
My sister got married in the great flood. The band came by boat. // Everyone got wet, nobody went home. Best wedding in the family.
I have been writing a film for eleven years. // The hero was young when I began. Now he has a knee problem.
My neighbour and I did not speak for six years over a water tap. // Then both our sons ran away to see the same film. We went to fetch them together.
I found a ring inside a coconut once. Truly. I put up a notice. // Fourteen people came. Not one could describe the coconut.
My father kept a two-rupee note in his shoe for emergencies. // When he retired it was still there. He said: no emergency came.
I was in a film, you know. Crowd scene. Third from the left, behind the bus. // My mother saw it nine times. She says the bus overacted.
I came for a two-day job interview. That was nineteen years ago. // I am still waiting for their call.
An old lady gives me a toffee every day in the 8:14. We have never spoken. // Last week she was absent. I was upset the whole day.
They say I talk in my sleep. Only station names. // In the right order. With the announcements.
[office] I have worked on the same floor for fourteen years. Yesterday the liftman retired. // Nobody in the office knows my birthday. He did.
[student] My roommate and I share one good shirt. Interviews are on alternate days. // If we both get jobs, there will be a problem.
[tourist] I asked a man for the way to Colaba. He walked me there. Forty minutes. // Then he said he lives in the opposite direction. What is wrong with you people? It is wonderful.
[keeper] In the great flood I opened the shop at midnight and gave away all the biscuits. // Next month every customer came and paid, without my asking.
[walker] I started running because of somebody who ran here every morning. // They moved to Canada. I got a marathon medal. Life is strange.
h: अम्मी ने एक मोती दिया था, बोलीं, मुसीबत में बेचना। // पंद्रह साल हो गए। मुसीबत कई बार आई, मोती नहीं बेचा। ~ My mother gave me one pearl and said, sell it in times of trouble. // Fifteen years now. Trouble came many times. I never sold the pearl.
h: मेरा भाई और मैं एक ही साइकिल पर स्कूल जाते थे। // आज वो दुबई में है, साइकिल मेरे पास है। घंटी अब भी बजती है। ~ My brother and I went to school on one bicycle. // He is in Dubai now, the bicycle is with me. The bell still rings.
h: एक बार लोकल में एक चप्पल छूट गई। दूसरी भी फेंक दी, किसी को जोड़ी तो मिले। // अगले दिन एक आदमी वही पहन के बैठा था। मैं चुप। ~ Once I lost a slipper in the local. I threw the other one after it, so that somebody would get a pair. // Next day a man was sitting there wearing them. I said nothing.
h: बाबूजी रोज़ आठ बजे रेडियो चालू करते थे। // <heart> वो नहीं रहे, पर आठ बजे हाथ अपने आप जाता है। ~ My father switched on the radio every day at eight. // He is gone, but at eight my hand still goes to the knob.
h: एक बार लॉटरी लगी थी। सात सौ रुपये। // <laugh> पूरे मोहल्ले को मिठाई खिलाई। आठ सौ लगे। ~ I won a lottery once. Seven hundred rupees. // I gave sweets to the whole lane. It cost eight hundred.
h: उसने बोला था, बारिश रुकेगी तो मिलेंगे। // वो अट्ठानवे की बारिश थी। मैं आज भी छतरी लेके {निकलता|निकलती} हूँ। ~ "We will meet when the rain stops," {she|he} said. // That was the monsoon of '98. I still go out with an umbrella.
h: गाँव में मैं सबसे तेज़ {दौड़ता था|दौड़ती थी}। // यहाँ आके पता चला, यहाँ तो सब दौड़ते हैं। ~ In my village I was the fastest runner. // Then I came here and found that here everybody runs.
h: एक दिन चाय वाले ने पैसे नहीं लिए। बोला, आज तेरा चेहरा ठीक नहीं है। // बस, उसी दिन से ये शहर अपना है। ~ One day the chaiwala would not take my money. He said, your face is not right today. // From that day this city has been mine.
h: मेरी भैंस का नाम रानी था। मुंबई का टिकट उसी के दूध से आया। // पहली तनख़्वाह से उसकी फोटो बनवाई। ~ My buffalo was called Rani. Her milk paid for my ticket to Mumbai. // With my first salary I had her portrait made.
h: घर से भाग के फ़िल्म देखने {गया|गई}। अगली सीट पर पापा बैठे थे। // <laugh> दोनों ने एक-दूसरे को नहीं देखा। आज तक। ~ I ran away from home to see a film. In the next row sat my father. // We did not see each other. To this day.
h: एक कौआ रोज़ मेरी खिड़की पर आता है। // पहले रोटी ले जाता था। अब चमकीले बटन छोड़ जाता है। बिल भरता है! ~ A crow comes to my window every day. // First he took bread. Now he leaves shiny buttons. He is paying the bill!
h: अपनी शादी की फोटो में मैं ही नहीं हूँ। // फोटोग्राफ़र के लिए पानी लाने {गया था|गई थी}। ~ I am not in my own wedding photograph. // I had gone to get the photographer some water.
[chai] h: एक साहब रोज़ आते थे, दो कप लेते थे। एक सामने रखते, पीते नहीं थे। // <heart> किसी की याद में। मैंने कभी दूसरे के पैसे नहीं लिए। ~ A gentleman came every day and took two cups. One he put in front of him and never drank. // In somebody's memory. I never charged him for the second.
[sadhu] h: एक सेठ ने पूछा, सुखी कैसे रहूँ? मैंने कहा, मेरा कमंडल पकड़ो। // दो मिनट बाद बोला, भारी है। मैंने कहा, तो रख दो। ~ A rich man asked me how to be happy. I said, hold my pot. // After two minutes he said, it is heavy. I said, then put it down.
[guard] h: रात को बिल्डिंग की सब बत्तियाँ बुझती हैं, एक नहीं बुझती। // चौथे माले पर एक अम्मा हैं। बोलती हैं, "तुम जागते हो, तो मैं भी।" ~ At night every light in the building goes off, except one. // There is an old lady on the fourth floor. She says, "You are awake, so I will be too."
[coolie] h: एक बार दुल्हन का संदूक चढ़ा रहा था, ट्रेन चल पड़ी। // <laugh> तीन स्टेशन तक मैं बाराती था। ~ Once I was loading a bride's trunk, and the train began to move. // For three stations I was a wedding guest.
[rider] h: ज़ोर की बारिश, और ऑर्डर क्या? एक कप आइसक्रीम। // पहुँचा तो एक बूढ़े बाबा बोले, "आधी तेरी।" सीढ़ी पर बैठ के खाई। ~ Pouring rain, and the order? One cup of ice cream. // When I got there an old man said, "Half is yours." We ate it sitting on the stairs.
[builder] h: जिस बिल्डिंग में काम किया, सीढ़ी के नीचे अपना नाम लिखा है। // सीमेंट के अंदर। किसी को नहीं दिखेगा, पर रहेगा। ~ In every building I worked on I have written my name under the stairs. // Inside the cement. Nobody will see it, but it will stay.
[sweeper] h: एक बार झाड़ू में सोने का कड़ा मिला। थाने में दे दिया। // मालकिन मिठाई लेके आईं। बोलीं, "कड़ा तो फिर मिल जाता, आप नहीं मिलते।" ~ Once my broom found a gold bangle. I gave it in at the police station. // The owner came with sweets. She said, "One can find a bangle again. Not a person like you."
[news] h: पहला पेपर बयासी में बेचा। हेडलाइन थी: "बारिश लेट है।" // <laugh> कल की हेडलाइन? "बारिश लेट है।" ~ I sold my first paper in '82. The headline said: "The rains are late." // Yesterday's headline? "The rains are late."
[cabbie] h: रात तीन बजे एक औरत बैठी, बोली, अस्पताल, जल्दी! // बच्चा पिछली सीट पर ही हो गया। नाम रखा "सारथी"। ~ At three in the night a woman got in and said, hospital, quick! // The baby came on the back seat. They named him Sarathi, the charioteer.
[labour] h: एक बार पूरी लाइब्रेरी उठाई, छह माले, बिना लिफ़्ट। // मालिक बोला, एक किताब रख लो। मैंने डिक्शनरी ली। सबसे भारी वही थी। ~ Once I carried a whole library up six floors, no lift. // The owner said, keep one book. I took the dictionary. It was the heaviest.
[vendor/cook] h: एक मैडम रोज़ एक लेती थीं, आधा खाती थीं। आधा कुत्ते को। // वो अब नहीं आतीं। कुत्ता आता है। मैं पूरा देता हूँ। ~ One madam bought one every day, ate half, and gave half to the dog. // She does not come any more. The dog does. I give him a whole one.
m: आजोबा गिरणीत होते. गिरणी गेली, भोंगा गेला. // अजून सकाळी सातला आजी विचारते, "भोंगा झाला का?" ~ My grandfather worked in the mill. The mill went, the siren went. // Still, at seven every morning my grandmother asks, "Has the siren gone?"
m: आमच्या चाळीत एकच टीव्ही होता. सगळी चाळ एका खोलीत. // आता प्रत्येकाकडे टीव्ही आहे, आणि दारं बंद. ~ Our chawl had one television. The whole chawl sat in one room. // Now everybody has a television, and the doors are shut.
m: कोकणातून येताना आंब्याचं झाड आणलं, ट्रेनमधून! // <laugh> टीसी म्हणाला, झाडाचं तिकीट काढा. काढलं! ~ Coming back from Konkan I brought a mango tree, in the train! // The ticket checker said, buy a ticket for the tree. So I did!
m: पहिल्या पगारातून आईला छत्री घेतली. // तिनं ती कधीच उघडली नाही. "भिजेल ना!" म्हणते. ~ With my first salary I bought my mother an umbrella. // She has never opened it. "It will get wet," she says.
m: बाबा रोज समुद्राला नमस्कार करायचे. मी विचारलं, का? // म्हणाले, "एवढा मोठा असून शांत आहे, म्हणून." ~ Father used to salute the sea every day. I asked him why. // He said, "So big, and still so calm. That is why."
m: एकदा पावसात लोकल अडकली, आणि सगळा डबा गाणी म्हणायला लागला. // गाडी सुरू झाली, आणि सगळे हिरमुसले. ~ Once the local got stuck in the rain, and the whole compartment began to sing. // Then the train started, and everybody was disappointed.
m: माझी आजी पंच्याऐंशीची. कालच स्मार्टफोन शिकली. // <laugh> आता रोज सकाळी पाचला "गुड मॉर्निंग" येतं. गुलाबासकट. ~ My grandmother is eighty-five. She has just learned the smartphone. // Now at five every morning I get a "Good morning". With roses.
m: भाऊ सीमेवर आहे. तो बर्फाबद्दल लिहितो. // <heart> मी पावसाबद्दल {लिहितो|लिहिते}. दोघंही भिजलेले. ~ My brother is on the border. He writes to me about the snow. // I write to him about the rain. Both of us are wet.
[dabba] m: एकदा एका डब्यात चिठ्ठी होती: "भांडण माझी चूक होती." // दुसऱ्या दिवशी रिकाम्या डब्यात उत्तर: "माझी पण." ~ Once there was a note in a tiffin: "The fight was my fault." // Next day, in the empty tiffin, the answer: "Mine too."
[koli] m: वादळात होडी उलटली. नवरा तीन तास पाण्यात. // घरी येऊन म्हणतो, "मासे पळाले." म्हटलं, तू आलास ना! ~ The boat turned over in a storm. My husband was three hours in the water. // He came home and said, "The fish got away." I said, you came back, didn't you!
[traffic] m: सिग्नल बंद, धो धो पाऊस, मी एकटा. एक आजी आली, माझ्यावर छत्री धरून उभी राहिली. // म्हणाली, "तू सगळ्यांना बघतोस, तुला कोण बघणार?" ~ The signals were dead, it was pouring, I was alone. An old lady came and held her umbrella over me. // She said, "You look after everybody. Who will look after you?"
[flowers] m: एक आजोबा रोज एक गजरा घेतात. आजी जाऊन पाच वर्षं झाली. // <heart> फोटोला लावतात. मी रोज दोन फुलं जास्त {घालतो|घालते}. ~ One old man buys one string of jasmine every day. His wife passed away five years ago. // He puts it on her photograph. Every day I add two extra flowers.
[old] m: स्वातंत्र्याच्या रात्री बाबांनी मला खांद्यावर घेतलं होतं, याच रस्त्यावर. // काही आठवत नाही, फक्त दिवे. पण ते दिवे अजून आहेत. ~ On Independence night my father had me on his shoulders, on this very road. // I remember nothing, only the lights. But those lights are still there.
@tale2
That was my only story. The rest is routine.
h: एक ही क़िस्सा है मेरे पास, वो सुना दिया। ~ I have only one story, and I have told it.
m: एकच गोष्ट होती, ती सांगितली. ~ I had only one story, and I have told it.
`,
);
SAYINGS.push(
  `
@r_joke
My taxi and I are the same age. She has had more parts replaced, but I make more noise.
A man got in and said, "Follow that car!" I said, "Boss, in this traffic we have no choice."
In Mumbai even the fish ask, "Is this seat taken?"
I asked my meter, are you running? It said, somebody has to.
The sea and my landlord: both come up to the door twice a day.
[office] What is the difference between my taxi and your office? In mine, when nothing moves, at least the meter does.
[student] An exam is like my taxi. You open it, and nothing starts.
h: डॉक्टर बोला, "रोज़ पाँच किलोमीटर चलो।" मैं बोला, "मीटर से, या बिना मीटर?" ~ The doctor said, "Do five kilometres every day." I said, "By the meter, or without?"
h: मुंबई में दो ही मौसम हैं: एक बारिश, और एक "बस, अभी होगी"। ~ Mumbai has two seasons: rain, and "any minute now".
h: एक पैसेंजर बोला, "शॉर्टकट से चलो।" मैंने वहीं उतार दिया। सबसे छोटा रास्ता वही था। ~ A passenger said, "Take the short cut." So I dropped him right there. That was the shortest.
h: मेरा हॉर्न ख़राब हो गया था। तीन दिन लोग पूछते रहे, "भाई, घर पे सब ठीक?" ~ My horn broke down. For three days people kept asking, "Brother, is everything all right at home?"
h: नक़्शे वाली मैडम बोलीं, "आप पहुँच गए हैं।" मैं समुंदर के सामने था। ~ The map lady said, "You have arrived." I was facing the open sea.
[rain] h: छतरी वाले ने बोला, "लाइफ़टाइम गारंटी।" किसकी लाइफ़, ये नहीं बोला। ~ The umbrella man said, "Lifetime guarantee." He did not say whose lifetime.
m: खड्डा रस्त्याला म्हणाला, "तू कुठे राहतोस?" रस्ता म्हणाला, "तुझ्यात!" ~ The pothole asked the road, "Where do you live?" The road said, "Inside you!"
m: आईला म्हटलं, "आज लवकर येतो." ती म्हणाली, "कुठल्या तारखेला?" ~ I told my mother, "I will be home early today." She said, "On which date?"
m: ट्रॅफिक इतकं होतं, की मागच्या गाडीवाल्याशी सोयरीक जुळली. ~ The jam was so long that the driver behind me and I arranged a wedding in the family.
[old] m: आजोबांना विचारलं, "तुमच्या काळी ट्रॅफिक होतं?" म्हणाले, "होतं, पण बैलांना हॉर्न नव्हता." ~ I asked my grandfather, "Was there traffic in your time?" He said, "Yes, but bullocks have no horn."
@joke_good
<laugh> Ha ha! Stop, stop, my stomach!
<laugh> That is so bad that it is good. I will tell it at home as mine.
[old] <laugh> I heard that one in 1971. It was young then also.
[proud] <laugh> Hm. Ha. ...All right. That was good.
[office] <laugh> Finally, something today that made sense.
[student] <laugh> Sending this to the group. Nobody will believe a taxi driver said it.
<laugh> h: हा हा! ये वाला घर पे {सुनाऊँगा|सुनाऊँगी}। ~ Ha ha! I will tell this one at home.
<laugh> h: अरे बस कर भाई, पेट दुख गया! ~ Stop it, brother, my stomach hurts!
[kind] <laugh> h: तुम भी ना! ऐसे ही हँसाते रहो। ~ You are too much! Keep people laughing like this.
<laugh> m: हा हा! भारी होता हा! ~ Ha ha! That was a good one!
<laugh> m: अहो, टॅक्सी सोडा, नाटकात काम करा! ~ Leave the taxi, sir, join the theatre!
@joke_bad
<no> ...I was having a nice day.
...Was that it? I was waiting for the end.
[hurry] I missed my train for this?
[proud] I don't laugh on the street.
[timid] Ha... ha? Can I go now?
[low] Not today, boss. Another day I would have laughed.
h: ...ये जोक था? ~ ...Was that a joke?
<no> h: भाई, आप टैक्सी ही चलाओ। ~ Brother, you stay with the taxi.
m: ...झालं? ~ ...Is it over?
<no> m: हा विनोद कधीच रिटायर झालाय. ~ That joke retired long ago.
@r_praise
That is one fine {cloth}. It makes the whole street look better.
h: वाह! क्या {cloth} है! एकदम झकास। ~ Wow, what a {cloth}! First class.
m: वा! {cloth} एकदम मस्त आहे. ~ Wow! That {cloth} is lovely.
[dabba] The trains are late, the planes are late. Your tiffins are never late.
[dabba] m: दादा, तुमच्यामुळेच मुंबई जेवते. ~ Brother, Mumbai eats because of you.
[chai] h: आपकी चाय से ही ये सड़क चलती है। ~ This road runs on your tea.
[koli] m: मावशी, तुमच्यासारखी मासळी अख्ख्या मुंबईत नाही. ~ Mavshi, there is no fish like yours in all Mumbai.
[sweeper] h: ये सड़क मेरी टैक्सी से ज़्यादा साफ़ है। आपका काम है ये। ~ This road is cleaner than my taxi. That is your work.
[traffic] m: साहेब, तुम्ही नसता तर हा चौक अजून अडकला असता. ~ Sir, without you this junction would still be stuck.
[guard] h: आप जागते हो, तभी बिल्डिंग चैन से सोती है। ~ You stay awake, that is why the building sleeps in peace.
[coolie/labour/builder] h: इतना वज़न, और इतनी शान से! सलाम है भाई। ~ So much weight, and with such style! I salute you, brother.
[rider] h: इस मौसम में भी टाइम पे? कमाल हो यार। ~ On time even in this weather? You are something, friend.
[sadhu] h: महाराज, आपके पास खड़े होके ही शांति मिलती है। ~ Maharaj, it is peaceful just to stand near you.
[flowers] m: तुमच्या फुलांनी सगळ्या रस्त्याला सुगंध आलाय. ~ Your flowers have made the whole road fragrant.
[old] m: {आजोबा|आजी}, तुमच्याकडे बघून वय म्हणजे फक्त आकडा वाटतो. ~ Looking at you, age is only a number.
[keeper] Best-kept shop on this road, {them}. I notice these things.
[cook/vendor] h: खुशबू तो अगले सिग्नल तक आ रही है। ~ I could smell it from the last signal. Wonderful.
[student] You will go far, {them}. Further than my taxi.
[tourist] You have the best smile on this road. The pigeons agree.
@praise_good
Arre! Today somebody noticed. Thank you, {you}.
<wob> Stop it. ...Say it once more.
[proud] I know. But thank you for saying it.
[nosy] What do you want? Nobody says nice things for free. ...No? Then thank you!
[office] Put that in an email, and copy my boss.
[cook/chai/vendor] For that, extra chutney next time.
[student] <laugh> Bhaiya! Tell this to my professor also.
<heart> h: अरे! शुक्रिया भाई। दिन बन गया। ~ Arre! Thank you, brother. You made my day.
<heart> h: सच में? घर पे तो कोई नहीं बोलता। ~ Really? Nobody says it at home.
[old] <heart> h: जीते रहो बेटा। ~ Live long, child.
[f] <wob> m: अय्या, थँक्यू! ~ Oh my, thank you!
[m] <wob> m: चला, कोणीतरी बघतंय म्हणायचं! ~ So somebody does notice!
[labour/builder/sweeper/coolie] <heart> h: ऐसा कोई बोलता नहीं भाई। याद रहेगा। ~ Nobody says such things, brother. I will remember it.
[dabba/koli] <wob> m: असं ऐकलं की थकवा जातो. ~ When I hear that, the tiredness goes.
@praise_cold
Thank you. Now keep walking, please.
[hurry] Yes yes, thank you, thank you.
[foe] Sweet words, sour history.
[timid] Oh. ...Okay.
h: ठीक है, ठीक है। ~ All right, all right.
m: बरं, बरं. ~ Fine, fine.
@r_tease
Boss, you walk as if the road is paying you by the step.
Waiting for the bus? That bus has grandchildren now.
h: इतना सीरियस चेहरा? अभी टैक्स भरा क्या? ~ Such a serious face? Did you just pay your taxes?
m: वजनकाट्यावर उभे आहात का? हलतच नाही! ~ Are you standing on a weighing machine? You don't move at all!
[phone] h: फ़ोन में क्या ढूँढ रहे हो? दुनिया तो इधर है! ~ What are you looking for in that phone? The world is over here!
[hurry] m: एवढी घाई? मंत्रालय थांबलंय का तुमच्यासाठी? ~ Such a hurry? Is the whole ministry waiting for you?
[rain] Nice umbrella. Is it made of hope?
[office] Your bag looks heavier than your salary, {them}.
[student] Last bench, no? I can see it in the walk.
[traffic] h: साहब, आज सीटी सुर में है! ~ Sir, the whistle is in tune today!
[walker] One more round and you will have walked to Pune.
[keeper] You look at your customers the way my landlord looks at me.
[guard] m: खुर्चीला मुळं फुटली की काय? ~ Has that chair grown roots?
[tourist] You have photographed that pigeon nine times. Take his autograph also.
[chai] h: चाय है, या पानी को धमकी दी है? ~ Is this tea, or did you only threaten the water?
@tease_good
<laugh> Ha! Look who is talking. The man whose taxi coughs.
<laugh> You also! Go, go, drive your antique.
[old] <laugh> In my time I would have answered that with a slipper. With love.
<laugh> h: अच्छा जी! अपनी टैक्सी देखी है? ~ Is that so! Have you seen your own taxi?
<wag> h: देख {लूँगा|लूँगी} तुझे! ...हा हा। ~ I will see you for that! ...Ha ha.
<laugh> m: ए, आधी स्वतःकडे बघ! ~ Hey, look at yourself first!
<laugh> m: चावट आहेस अगदी! ~ You are a real rascal!
@tease_bad
<stop> Do I know you? Then don't.
[proud] <wag> Mind your tongue, driver.
[low] Not today. Please.
[hurry] Very funny. Move.
<stop> h: मज़ाक अपने दोस्तों से करो। ~ Keep the jokes for your friends.
[timid] h: ...मैंने क्या किया? ~ ...What did I do?
m: मी तुमची मस्करी केली का? ~ Did I make fun of you?
[proud] <wag> m: जास्त बोलू नका. ~ Don't say too much.
@r_insult
You have the brain of a speed breaker. Flat, and in everybody's way.
If talking nonsense was a fare, you would be rich.
Duffer! Even my handbrake has more sense.
h: ए हीरो, चल हट! ~ Hey, hero, out of the way!
h: अक़्ल घर पे रख के आए हो क्या? ~ Did you leave your brains at home?
h: मेरा मीटर भी तुमसे ज़्यादा समझदार है। ~ Even my meter has more sense than you.
m: ए, डोकं आहे की खोकं? ~ Hey, is that a head, or an empty box?
m: माझा हॉर्नसुद्धा तुझ्यापेक्षा हुशार आहे. ~ Even my horn is cleverer than you.
@insult_brave
<wag> Say that again. Slowly. I want to enjoy it.
<stop> Turn round, get in your taxi and drive. While you still can.
<stop> h: ओए! फिर से बोल के दिखा! ~ Oy! Say that again if you dare!
<wag> h: ज़ुबान को ब्रेक लगा, नहीं तो मैं {लगाऊँगा|लगाऊँगी}। ~ Put a brake on that tongue, or I will.
<wag> m: काय बोललास? पुन्हा बोल! ~ What did you say? Say it again!
<wag> m: जीभ सांभाळ, नाहीतर दात सांभाळ. ~ Mind your tongue, or mind your teeth.
@insult_timid
...I will go now.
<calm> h: ...ग़लती हो गई भाई, जाने दो। ~ ...My mistake, brother, let me go.
<calm> m: ...मी {जातो|जाते}. ~ ...I am going.
@insult_proud
I don't argue with noise.
<wag> Do you know who my uncle is? Neither do I. But he will be angry.
<stop> h: तमीज़ से बात करो! ~ Speak with respect!
<stop> m: नीट बोला! ~ Speak properly!
@insult_kind
<heart> Somebody has hurt you today, no? Go, drink some water.
h: ग़ुस्सा थूक दो, बेटा। ~ Spit out that anger, child.
m: राग कोणाचा, आणि काढतोस कोणावर? ~ Angry with one, shouting at another?
@insult_nosy
<up> Everybody, listen! The taxi man is insulting people now!
<up> h: सुनो सब लोग! टैक्सी वाला गाली दे रहा है! ~ Listen, everyone! The taxi man is abusing people!
<up> m: ऐका ऐका! हा बघा काय बोलतो! ~ Listen, listen! Hear how this man talks!
@insult_hurry
I have no time to be insulted. Send it by post.
h: टाइम नहीं है। गाली बाद में देना। ~ No time. Abuse me later.
m: वेळ नाही. नंतर भांडू. ~ No time. We will fight later.
@r_dare
Come on, then. You and me.
h: आ जा, देखते हैं किसमें दम है। ~ Come on, let us see who has the strength.
m: ये, बघू कोण भारी! ~ Come, let us see who is stronger!
@dare_yes
Good. I needed the exercise.
<wag> h: चल, आ जा! ~ Right, come on!
<wag> m: ये मग! ~ Come, then!
@dare_no
<no> Are you mad? I have work tomorrow.
[old] At my age? One push, and we both go to hospital.
[timid] <stop> Help! Somebody!
[proud] I don't fight in this shirt.
[f] <wag> Touch me, and this whole road will teach you to drive.
<no> h: पागल हो क्या? ~ Are you crazy?
<no> m: वेडा आहेस का? ~ Are you mad?
@r_tenner
Here, {them}. Have a cutting chai on me.
h: ये लो, चाय पी लेना। ~ Here, have a tea on me.
m: घ्या, माझ्याकडून चहा. ~ Take it, a tea from me.
@tenner_yes
Ten rupees! In this city that is still one cutting chai. Thank you, {you}.
[guard] I did not see this. But thank you.
[student] h: भैया, आप तो देवता हो! आधा वडा पाव पक्का। ~ Bhaiya, you are a saint! That is half a vada pav, guaranteed.
[sweeper/labour/coolie/builder] <heart> h: अरे भाई... दिल से शुक्रिया। ~ Arre, brother... thank you from the heart.
<heart> h: पहली बार किसी ने बिना माँगे दिया। ~ The first time somebody gave without my asking.
[sadhu] <namaste> h: ख़ुश रहो। रास्ता साफ़ मिले। ~ Be happy. May you find the road clear.
[chai] h: एडवांस? ठीक है, अगली चाय फ्री। ~ An advance? Good, then the next tea is free.
<heart> m: उपकार झाले दादा. ~ That is kind of you, brother.
[koli/flowers/vendor] m: धंदा नाही, तरी पैसे? देव भलं करो. ~ No sale, and still money? Bless you.
@tenner_no
[office] Do I look as if I need ten rupees? ...Don't answer that.
[proud] <stop> Keep it. I also work.
[tourist] You are giving ME money? This city is upside down!
[keeper] Buy something instead. Then we are both happy.
<stop> h: मेहनत का खाते हैं, भाई। रखो। ~ We eat what we earn, brother. Keep it.
<stop> m: नको रे, ठेव. कष्टाचे आहेत तुझे. ~ No, no, keep it. You worked for it.
[old] <heart> m: अरे बाळा, मीच तुला {देतो|देते}. ~ Arre child, I should be giving it to you.
[traffic/police] <stop> m: हे काय? खिशात ठेव. मी तसला पोलीस नाही. ~ What is this? Put it in your pocket. I am not that kind of policeman.
[traffic/police] <stop> h: वापस रखो। और हाँ, इंडिकेटर दिया करो। ~ Put it back. And yes, use your indicator.
@r_ride
My taxi is right there. Come, I will drop you.
h: चलो, छोड़ देता हूँ। टैक्सी उधर खड़ी है। ~ Come, I will drop you. The taxi is standing there.
m: चला, सोडतो. टॅक्सी तिथं उभी आहे. ~ Come, I will drop you. The taxi is there.
@ride_yes
Really? Bless your meter, {you}!
[rain] In this rain? {you}, you are an angel with a roof.
[hurry] Yes! Yes! Why are we still standing here?
h: सच में? चलो चलो! ~ Really? Come, let us go!
m: खरंच? देवासारखे भेटलात! ~ Truly? You are heaven-sent!
@ride_no
I am almost home. But you asked, and that is enough.
[walker] Then why would I be walking, boss?
[sells] And who will mind the business? The pigeons?
[foe] With you driving? I want to see my family again.
[timid] No, no. Thank you. I like the footpath.
[traffic/guard/police/sweeper] On duty, {you}. Another day.
h: पास में ही जाना है भाई, शुक्रिया। ~ I am only going close by, brother. Thank you.
m: इथंच जायचंय, चालत {जातो|जाते}. ~ It is just here, I will walk.
@r_move
Excuse me, {them}. A little to the side, please.
h: {भाई|मैडम}, ज़रा साइड देना। ~ {Brother|Madam}, a little to the side, please.
m: जरा सरकता का? ~ Could you move a little?
@move_yes
Take it, take it. The whole footpath is yours.
[timid] Sorry, sorry, sorry.
h: हाँ हाँ, आ जाओ। ~ Yes, yes, come.
m: हो, घ्या जागा. ~ Yes, take the place.
@move_no
[proud] I was here first. Ask the footpath.
[sells] This has been my spot for thirty years. Even the crow knows.
[guard/traffic] I am paid to stand here. You are not.
h: रोड तुम्हारे नाम है क्या? ~ Is the road in your name?
m: रस्ता विकत घेतलाय का? ~ Have you bought the road?
@r_warn
Go home the other way today, {them}. Trust me.
h: यहाँ से निकलो, कुछ गड़बड़ होने वाली है। ~ Get away from here, there is going to be trouble.
m: इथून निघा, गडबड होणार आहे. ~ Leave from here, there is going to be trouble.
@warn_yes
[timid] Oh no. Oh no. Thank you. Bye.
[kind] And you? You also be careful.
h: अच्छा? ठीक है, {जाता|जाती} हूँ। शुक्रिया। ~ Is it? All right, I am going. Thank you.
m: बरं झालं सांगितलंस! {निघतो|निघते} मी. ~ Good that you told me! I am off.
@warn_no
[brave] Trouble? Let it come. I am free till six.
[nosy] Trouble? What kind? Where? Can one see it from here?
[proud] I have been on this road for thirty years. Trouble warns ME.
h: डराओ मत भाई, इधर सब ठीक है। ~ Don't frighten people, brother. All is well here.
m: काही नाही होत. उगाच घाबरवू नका. ~ Nothing will happen. Don't scare people for nothing.
@r_sorry
Sorry, {them}. That was my fault.
h: माफ़ करना {भाई|मैडम}, ग़लती मेरी थी। ~ Forgive me, {brother|madam}, it was my mistake.
m: माफ करा, माझी चूक झाली. ~ Forgive me, the mistake was mine.
@sorry_ok
Achha, forget it. Half this city never says that word.
[kind] I had already forgiven you. But good that you came back.
[proud] Accepted. This time.
[nosy] Say it louder, they should also hear it! ...All right, all right.
h: चलो, हो जाता है। ~ Come on, it happens.
<wob> m: जाऊ दे, झालं गेलं. ~ Let it go. What is done is done.
[old] m: चूक मान्य करणारा मोठा असतो, बाळा. ~ It is a big man who admits a mistake, child.
@sorry_no
[proud] Sorry does not clean a shirt.
[brave] Next time I will not be in such a good mood.
[timid] Okay. Please go now.
h: सॉरी से क्या होगा? दर्द तो हुआ ना। ~ What will sorry do? It still hurt.
m: सॉरी म्हणून काय होणार? ~ What will a sorry do?
@sorry_what
For what? What have you done? Should I be worried?
<shrug> h: किस बात की माफ़ी? ~ Sorry for what?
<shrug> m: कशाबद्दल? ~ For what?
@r_okay
Are you all right?
h: ठीक हो? लगी तो नहीं? ~ Are you all right? Not hurt?
m: बरे आहात ना? लागलं नाही ना? ~ Are you all right? Not hurt?
@okay
I will live. My shirt will not.
h: हाँ... बस, दिल धड़क रहा है। ~ Yes... only my heart is racing.
<heart> m: हो, ठीक आहे. विचारलंत, बरं वाटलं. ~ Yes, I am fine. It was good of you to ask.
@r_bye
Okay, {them}. See you.
h: चलता हूँ। ध्यान रखना। ~ I will go now. Take care.
m: येतो मी. काळजी घ्या. ~ I will be off. Take care.
@bye
Go, go. The road is waiting for you.
[pal] Arjun! Eat something on the way. You look like a lamp post.
[foe] Finally.
[rain] Go. And don't swim in the big ones.
[night/late] Straight home now, haan?
[kind] Go well, {you}. Eat on time.
[hurry] Bye bye bye.
[nosy] Already? But I had not finished about my neighbour!
[tourist] <hail> Bye! My friends will never believe this!
[office] Let us take this offline. Bye!
<wob> h: ठीक है भाई, संभल के। ~ All right, brother. Go safely.
h: फिर मिलेंगे। मुंबई छोटी है। ~ We will meet again. Mumbai is small.
[sadhu] <namaste> h: रास्ता ही मंज़िल है, बेटा। ~ The road itself is the destination, child.
<wob> m: बरं, जपून जा. ~ All right, go carefully.
<namaste> m: या परत! ~ Come again!
[traffic] m: बेल्ट, लायसन्स, आणि डोकं शांत. लक्षात ठेव. ~ Belt, licence, and a cool head. Remember.
@walk
Arre! I was in the middle of a sentence!
And he goes. No full stop, nothing.
[proud] I was leaving first. Write that down.
[kind] He must have some tension. Poor fellow.
[nosy] Wait! I did not tell you about the...! Achha, go.
[timid] Oh. ...Okay.
[hurry] Good. Thank you.
[foe] Yes, go. Further.
[pal] Arjun! Same as always!
[student] Bhaiya left me on "seen".
<shrug> h: अरे, बात तो पूरी करो! ~ Arre, finish the conversation!
<shrug> h: चला गया! आजकल के लोग... ~ He left! People these days...
m: अहो! बोलता बोलता कुठं निघालात? ~ Hello! Where are you off to, in the middle of talking?
<shrug> m: गेला! काय माणूस आहे! ~ Gone! What a man!
@idle
Hello? Are you here to talk, or to be a statue?
[hurry] Tick tock, boss.
[nosy] You have something to say. I can see it in your ears.
[timid] Um... should I go?
h: बोलो भी, मीटर चालू है। ~ Say something, the meter is running.
m: बोला ना! नुसतं काय बघताय? ~ Speak! Why are you only staring?
@leave
Okay. Nice talking. Or not talking.
h: ठीक है, तुम सोचो, मैं {चला|चली}। ~ All right, you think. I am off.
m: बरं, तुम्ही विचार करा, मी {निघतो|निघते}. ~ Fine, you think about it. I am going.
@enough
Boss, enough questions. Are you writing a book?
[hurry] My train, boss, my train!
<calm> h: बस भाई, इंटरव्यू ख़त्म। ~ Enough, brother. The interview is over.
<calm> m: पुरे आता. कामं आहेत मला. ~ Enough now. I have work.
@again_topic
I told you that already. Are you testing me?
h: ये तो बताया था ना? ~ I told you this already, no?
m: सांगितलं की मगाशी! ~ I told you just now!
@cut
What was that?!
h: अरे! ये क्या हुआ? ~ Arre! What was that?
m: अरे बापरे! काय झालं? ~ Oh no! What happened?
`,
  `
@r_gang
Who runs this area?
h: ये एरिया किसका है? ~ Whose area is this?
m: हा एरिया कोणाचा? ~ Whose area is this?
@gang_bad
{crew}. {shirt} shirts, loud voices. They take fifty from every stall, "for safety".
[timid] Shh! ...{crew}. I did not say anything.
[brave] {crew}. They act big. Somebody should make them small again.
<point> h: {crew} का एरिया है। हर दुकान से हफ़्ता लेते हैं। ~ This is {crew} territory. They take hafta from every shop.
<point> m: {crew}. त्यांचा अड्डा तिकडे आहे. जपून! ~ {crew}. Their den is over there. Careful!
@gang_good
Nobody! That is the beauty of it. Since your union took the corner, we breathe.
<thumb> h: अब तो यूनियन का एरिया है। हफ़्ता बंद! ~ It is union area now. The hafta has stopped!
<thumb> m: आता कोणाची दादागिरी नाही. तुमच्यामुळे! ~ No more bullying now. Because of you!
@gang_none
Here? The pigeons. They have a strong union.
<shrug> h: यहाँ? कबूतरों का राज है। ~ Here? The pigeons rule.
<shrug> m: इथं? कावळे. ~ Here? The crows.
@r_news
What's happening around here?
h: यहाँ क्या चल रहा है? ~ What is going on here?
m: इथं काय चाललंय? ~ What is going on here?
@n_mission
<point> Somebody was asking for a taxi fellow near {mplace}. Cap, big heart, old car. That is you, no?
<point> h: {mplace} के पास कोई टैक्सी वाले को ढूँढ रहा था। अर्जुन नाम बोला। ~ Near {mplace} somebody was looking for a taxi man. The name was Arjun.
<point> m: {mplace} जवळ कोणीतरी तुला शोधत होतं. ~ Near {mplace} somebody was looking for you.
@n_crew
{crew} took money from the stall last night. Two hundred, and four biscuits.
h: कल रात {crew} वाले आए थे। गल्ला ख़ाली करके गए। ~ Last night the {crew} came. They emptied the cash box.
m: काल रात्री {crew} आले होते. टपरीवाल्याकडून पैसे घेऊन गेले. ~ The {crew} came last night. They took money from the stall.
@n_free
No hafta here since your people took the corner. The chaiwala smiled. We took a photo.
h: यूनियन आई, तब से दुकान वाले बिना डरे शटर खोलते हैं। ~ Since the union came, the shopkeepers open their shutters without fear.
m: युनियन आल्यापासून इथं शांतता आहे. ~ Since the union came, it is peaceful here.
@n_raid
<point> They are fighting at {rplace}! What are you doing here? Run!
<point> h: {rplace} में राड़ा हो रहा है! जल्दी जाओ! ~ There is a fight at {rplace}! Go quickly!
<point> m: {rplace}, तिकडे राडा सुरू आहे! पळ! ~ {rplace}, there is a brawl there! Run!
@n_police
Two jeeps went by, very slowly, looking at every cap. I would take my cap off.
h: पुलिस की गाड़ी घूम रही है। तुम्हारे जैसे को ढूँढ रही है। ~ A police jeep is going round. They are looking for somebody like you.
m: पोलिसांची जीप फिरतेय. जरा जपून. ~ A police jeep is about. Be a little careful.
@n_block
<point> The road is closed on that side. Barricades, two constables, and one goat.
<point> h: उधर रास्ता बंद है, बैरिकेड लगे हैं। ~ The road is closed over there, they have put up barricades.
<point> m: तिकडे रस्ता बंद आहे. बॅरिकेड लावलेत. ~ The road is closed there. Barricades.
@n_jam
Full jam on {street}. I saw one man finish a newspaper, then a novel.
h: {street} पर पूरा जाम है। ~ {street} is completely jammed.
m: {street}, पूर्ण जॅम. ~ {street}, completely jammed.
@n_item
<point> Somebody left {anitem} lying there. This city drops strange things.
<point> h: वहाँ कोई कुछ छोड़ गया है। {anitem}, शायद। ~ Somebody has left something there. {anitem}, I think.
<point> m: तिथं कोणीतरी काहीतरी टाकलंय. {anitem} वाटतं. ~ Somebody has dropped something there. Looks like {anitem}.
@n_cash
<point> There is money lying on the footpath there. I am too honest, and too far.
<point> h: वहाँ किसी के पैसे गिरे हैं। मैंने नहीं उठाए। ~ Somebody dropped money there. I did not pick it up.
<point> m: तिथं कोणाचे तरी पैसे पडलेत. ~ Somebody's money is lying there.
@n_soon
<up> See that cloud? Ten minutes. Find a roof.
<up> h: बादल देखो। दस मिनट में बरसेगा। ~ Look at the clouds. It will pour in ten minutes.
<up> m: ढग बघ. आता कोसळणार. ~ Look at the clouds. It is about to come down.
@n_rain
This one will pass. The next one will not.
h: रुकेगी थोड़ी देर में। तब तक चाय पी लो। ~ It will stop in a little while. Have tea till then.
m: थांबेल थोड्या वेळात. ~ It will stop in a while.
@n_clear
<up> The sky is clean today. Suspicious.
h: आज आसमान साफ़ है। छतरी घर पे ही सही। ~ The sky is clear today. The umbrella can stay at home.
m: आज पाऊस नाही. छत्री फुकट आणली. ~ No rain today. I brought the umbrella for nothing.
@n_fare
<point> There is somebody waving for a taxi over there. You are a taxi, no?
<point> h: वहाँ कोई टैक्सी के लिए हाथ हिला रहा है। ~ Somebody is waving for a taxi over there.
<point> m: तिकडे कोणीतरी टॅक्सीला हात करतंय. ~ Somebody is hailing a taxi over there.
@n_race
At night they race round the bay. Engines like thunder. My grandmother bets on it.
h: रात को समुंदर के किनारे रेस होती है। ~ At night there is a race along the sea.
m: रात्री मरीन ड्राइव्हला रेस लागते. ~ At night they race on Marine Drive.
@n_tapri
<point> Good tea just there. Tell him {me} sent you. He will charge you the same.
<point> h: उधर की टपरी पे चाय एक नंबर है। ~ The tea at that stall is number one.
<point> m: त्या टपरीवरचा चहा एकदम भारी. ~ The tea at that stall is superb.
@n_you
News? YOU are the news. Half the road was watching.
h: ख़बर? ख़बर तो तुम ख़ुद हो, भाई। ~ News? You yourself are the news, brother.
m: बातमी? बातमी तर तूच आहेस! ~ News? You are the news!
@n_none
Nothing. In Mumbai, nothing happening is a headline.
[station] Trains late, people later.
[sea] High tide tonight. The sea also wants to cross the road.
[gate] A big ship came in the morning. Four thousand tourists, and one toilet.
[market] Tomatoes are up again. Nobody cooks, everybody discusses.
[offices] Three lunches, one agreement. That is this area.
[station] h: ट्रेन लेट, लोग उससे भी लेट। ~ The train is late, the people even later.
[market] h: टमाटर फिर महँगा हो गया। अब फोटो देख के खाना पड़ेगा। ~ Tomatoes are dear again. We will have to eat looking at a photo.
[sea] m: आज भरती मोठी आहे. लाटा रस्त्यावर येतील. ~ A big tide today. The waves will come up on the road.
h: कुछ नहीं। वही भीड़, वही हॉर्न। ~ Nothing. The same crowd, the same horns.
m: काही नाही. नेहमीचंच. ~ Nothing. The usual.
@r_way
How do I get to {place}?
h: {भाई|मैडम}, {place} कैसे जाऊँ? ~ {Brother|Madam}, how do I get to {place}?
m: {place}, कसं जायचं? ~ {place}, how do I get there?
@way_near
<point> {place}? There! You can almost touch it.
<point> h: {place}? वो रहा, सामने! ~ {place}? There it is, in front!
<point> m: {place}? हे काय, समोर! ~ {place}? Right here, in front!
@way_straight
<point> {place}? Straight down {st1}. {min} minutes, if nobody stops you for a chat.
<point> h: {place}? {st1} से बिल्कुल सीधा। पैदल {min} मिनट। ~ {place}? Straight along {st1}. {min} minutes on foot.
<point> m: {place}? {st1}, अगदी सरळ. चालत {min} मिनिटं. ~ {place}? {st1}, absolutely straight. {min} minutes walking.
@way_turn
<point> {place}? Down {st1}, then {turn} into {st2}. {min} minutes. In traffic, a career.
<point> h: {place}? {st1} से सीधा जाओ, फिर {st2} पर {turn}। पैदल {min} मिनट। ~ {place}? Go straight along {st1}, then {turn} on {st2}. {min} minutes on foot.
<point> m: {place}? {st1} सरळ, मग {st2}, {turn}. चालत {min} मिनिटं. ~ {place}? {st1} straight, then {st2}, on the {turn}. {min} minutes walking.
@way_lane
<point> {place}? That way, through the lanes. Ask again at the corner. Everybody will tell you, and everybody will be wrong once.
<point> h: {place}? उधर से। कोने पे फिर पूछ लेना। {min} मिनट। ~ {place}? That way. Ask again at the corner. {min} minutes.
<point> m: {place}? तिकडून. कोपऱ्यावर परत विचारा. {min} मिनिटं. ~ {place}? That way. Ask again at the corner. {min} minutes.
@way_tail
And you drive a taxi, and you are asking ME?
[nosy] Why {place}? Who is there? Is it a wedding?
[proud] Tell them {me} showed you the way.
[kind] Drink some water before you go.
h: टैक्सी वाले हो के मुझसे पूछ रहे हो! ~ You are a taxi driver, and you ask me!
m: टॅक्सीवाले असून मलाच विचारताय? ~ You are a taxi man, and you ask me?
@way_tourist
I was going to ask YOU the same thing! Wait, the phone knows. // <point> ...That way! It says that way.
h: मैं ख़ुद {खोया हुआ|खोई हुई} हूँ भाई! रुको, फ़ोन में देखते हैं। // <point> ...उधर! फ़ोन बोलता है उधर। ~ I am lost myself, brother! Wait, let us look in the phone. // ...That way! The phone says that way.
@r_buy
One, please.
h: एक देना। ~ One, please.
m: एक द्या. ~ Give me one.
@buy
{rs} rupees. For you, also {rs} rupees.
h: {rs} रुपये। गरमागरम बात मुफ़्त। ~ {rs} rupees. The conversation is free.
m: {rs} रुपये. सुट्टे द्या! ~ {rs} rupees. Exact change, please!
[chai/cook] h: ये लो, गरमागरम! {rs} रुपये। ~ Here, piping hot! {rs} rupees.
[pal] For you, first one is on the house. Don't tell anybody.
@buy_no
No money? No problem. No {goods}.
h: पैसे नहीं? तो बाद में आना भाई। ~ No money? Then come later, brother.
m: पैसे नाहीत? मग नंतर या. ~ No money? Then come later.
@r_haggle
Too much, {them}. Less.
h: ज़्यादा है। थोड़ा कम करो ना। ~ It is too much. Come down a little.
m: जास्त होतंय. कमी करा ना. ~ It is too much. Make it less.
@haggle_yes
<wob> Achha, achha. Take it for {rs}. I am starving my family for you.
<wob> h: चलो, तुम्हारे लिए {rs}। किसी को बताना मत। ~ All right, for you, {rs}. Don't tell anybody.
<wob> m: बरं, {rs} द्या. ~ All right, give {rs}.
@haggle_no
<no> Fixed price, boss. Even my brother pays it.
<no> h: एक दाम। मेरी माँ आए तो भी यही। ~ One price. The same even if my mother comes.
<no> m: एकच भाव. ~ One price only.
@r_never
Never mind.
h: कुछ नहीं, छोड़ो। ~ Nothing, forget it.
m: काही नाही, राहू दे. ~ Nothing, let it be.
@never
As you like.
h: जैसी आपकी मर्ज़ी। ~ As you wish.
m: बरं. ~ Fine.
`,
);
/* people talking to each other: the breaths go from one mouth to the next */
SAYINGS.push(`
@pair
h: कल मैच देखा? // देखा क्या, टीवी ही बंद कर दिया। // समझ गया। ~ Did you see the match yesterday? // See it? I switched the television off. // Understood.
[both_m] h: उधार कब देगा? // अगले महीने। // ये तूने पिछले महीने भी बोला था। // देखा? मैं अपनी बात का पक्का हूँ! ~ When will you pay me back? // Next month. // You said that last month also. // See? I stick to my word!
[both_f] m: काय गं, भाजी किती महाग! // टोमॅटो तर सोन्याच्या भावानं. // मग सोन्याचीच भाजी करू! ~ How dear vegetables have become! // Tomatoes cost as much as gold. // Then let us cook gold!
[!rain] m: छत्री आणलीस? // पाऊस नाही पडणार, म्हणाले रेडिओवर. // मग नक्की पडणार. ~ Did you bring an umbrella? // The radio said it won't rain. // Then it will, for sure.
[rain] h: इस बारिश में ऑफ़िस जाने का मन नहीं करता। // मन तो बिना बारिश के भी नहीं करता। ~ I don't feel like going to office in this rain. // I don't feel like it without rain either.
[rain] m: रेनकोट कुठंय? // आईनं धुतला. // रेनकोट कोण धुतं! ~ Where is the raincoat? // My mother washed it. // Who washes a raincoat!
[station] h: पाँच बयालीस की फ़ास्ट है ना? // फ़ास्ट तो नाम की है, भाई। ~ This is the 5:42 fast, isn't it? // It is fast only in name, brother.
[station] m: विरार गाडी कुठल्या प्लॅटफॉर्मला? // जिथं गर्दी दिसेल तिथं. ~ Which platform for the Virar train? // Wherever you see the crowd.
[student] h: अटेंडेंस कितनी है? // चौहत्तर। // शोक सभा कब है? ~ What is your attendance? // Seventy-four. // When is the memorial service?
[office] Did you finish the presentation? // Which presentation? // ...Let us get tea.
[office] h: बॉस ने बोला, "घर जाओ, आराम करो।" // अरे वाह! // "और मेल का जवाब देते रहो।" ~ The boss said, "Go home and rest." // Oh, good! // "And keep answering the mails."
[both_m] m: मुलगी पसंत पडली का? // मला पडली. तिचं माहीत नाही. // चहा कसा होता? // चहा मस्त होता! ~ Did you like the girl? // I did. I don't know about her. // How was the tea? // The tea was excellent!
[old] m: गुडघे कसे आहेत? // दोन्ही आहेत, एवढंच {सांगतो|सांगते}. ~ How are the knees? // Both are present. That is all I can say.
[!hero] h: धीरे बोल... वो लोग फिर आए थे। // हफ़्ता लेने? // और क्या, नमस्ते बोलने? ~ Speak softly... those people came again. // For hafta? // What else, to say hello?
[hero] h: सुना? टैक्सी वालों ने अड्डा ख़ाली करवा दिया! // कौन टैक्सी वाला? // अरे वही, टोपी वाला... अर्जुन! ~ Did you hear? The taxi men cleared out the den! // Which taxi man? // The one with the cap... Arjun!
[hero] m: ऐकलंस का? आता हप्ता बंद! // मग चहा स्वस्त होणार का? // स्वप्नं बघ! ~ Did you hear? The hafta has stopped! // Then will tea be cheaper? // Keep dreaming!
m: घर मिळालं का? // मिळालं. दीड खोली. // अर्धी खोली कुणाची? // सासूबाईंची. ~ Did you find a flat? // Yes. One and a half rooms. // Whose is the half? // My mother-in-law's.
h: वज़न कम किया क्या? // नहीं, शर्ट बड़ी ली। ~ Have you lost weight? // No, I bought a bigger shirt.
Where shall we eat? // Anywhere. // Pizza? // Not pizza. // Then? // Anywhere.
[tourist] Is that the Taj? // That is a bus stop. // It is a very nice bus stop.
[tourist] h: फोटो में आँखें बंद हैं। // फिर से लो। // अब तुम्हारी बंद हैं! ~ The eyes are shut in this photo. // Take it again. // Now yours are shut!
h: फ़ोन क्यों नहीं उठाया? // मीटिंग में {था|थी}। // पीछे से भेलपुरी की आवाज़ आ रही थी! ~ Why didn't you pick up the phone? // I was in a meeting. // I could hear bhelpuri behind you!
[night] h: देर हो गई। घर पे क्या बोलेंगे? // ट्रेन लेट थी। // बेचारी ट्रेन को कितना बदनाम करेंगे? ~ It is late. What will we say at home? // The train was late. // How much more can we blame that poor train?
[morn] m: योगासनं सुरू केली. // कसं वाटतंय? // खाली {वाकलो|वाकले}, आणि तिथंच {राहिलो|राहिले}. ~ I have started yoga. // How is it? // I bent down, and I stayed there.
[market] h: कितने का दिया? // सौ का। // उधर पचास में देते हैं। // तो उधर से लो ना! ~ How much is it? // A hundred. // They give it for fifty over there. // Then buy it there!
[eve,sea] m: सूर्यास्त बघ. // थांब, फोटो {काढतो|काढते}. // आधी डोळ्यांनी बघ! ~ Look at the sunset. // Wait, let me take a photo. // First look with your eyes!
[sea] h: समुंदर देखो, कितना शांत है। // हमारी सोसाइटी की मीटिंग जैसा बिल्कुल नहीं। ~ Look at the sea, how calm it is. // Nothing like our housing society's meeting.
[west/central/harbour] m: आज लोकलमध्ये बसायला जागा मिळाली! // काय सांगता! पेढे वाटा! ~ I got a seat in the local today! // You don't say! Distribute sweets!
[gate] h: कबूतरों को दाना मत डालो, मना है। // मैं नहीं डाल {रहा|रही}, गिर रहा है। ~ Don't feed the pigeons, it is not allowed. // I am not feeding them. It is falling.
[koli/market] m: ही मासळी ताजी आहे का? // अहो, आत्ता पोहत होती! ~ Is this fish fresh? // It was swimming just now!
[wet] h: ये जूते नए थे! // थे। ~ These shoes were new! // Were.
h: यूपीआई चलेगा? // चलेगा, पर नेटवर्क पैदल चलता है। ~ Can I pay by phone? // You can. But the network comes on foot.
m: बस कधी येणार? // आली असेल, तर गेली असेल. ~ When will the bus come? // If it came, it has gone.
h: शादी में आओगे ना? // खाना क्या है? // पहले शगुन, फिर मेन्यू! ~ You will come to the wedding, no? // What is the food? // First the gift, then the menu!
[morn] h: चाय पी? // पी। // नाश्ता? // वही तो थी। ~ Had your tea? // Yes. // And breakfast? // That was it.
m: दादा, सुट्टे आहेत का? // अख्ख्या मुंबईत सुट्टे नाहीत. ~ Brother, do you have change? // There is no change in all of Mumbai.
[labour/coolie/builder] h: कमर कैसी है? // है। // ये भी बहुत है। ~ How is your back? // It is there. // That is already something.
@a_tourist
Excuse me! Is the Gateway of India this way? I have walked round the same bus stop three times.
h: भैया, गेटवे किधर है? एक ही बस स्टॉप के तीन चक्कर लगा लिए! ~ Brother, which way is the Gateway? I have been round the same bus stop three times!
@a_nosy
Achha, one minute. Is it true that somebody from the taxi stand beat up those hafta people?
h: एक मिनट, सच है क्या? टैक्सी स्टैंड वाले किसी ने हफ़्ता वालों को पीटा? ~ One minute, is it true? Somebody from the taxi stand beat up the hafta people?
m: एक मिनिट हं, खरं का? टॅक्सीवाल्यानं हप्तेवाल्यांना चोपलं? ~ One minute, is it true? A taxi man thrashed the hafta people?
@a_student
Bhaiya, honest answer. Follow the heart, or follow the job?
h: भैया, सच-सच बताओ। दिल की सुनें, या नौकरी की? ~ Bhaiya, tell me truly. Listen to the heart, or to the job?
m: दादा, खरं सांगा. मनाचं ऐकायचं, की नोकरीचं? ~ Brother, tell me truly. Listen to the heart, or to the job?
@a_kind
Wait. When did you last eat? Look at you.
h: रुको। आख़िरी बार खाना कब खाया था? ~ Wait. When did you last eat?
m: थांब. शेवटचं कधी जेवलास? ~ Wait. When did you last eat?
@a_office
Quick question. You know the roads. Will I reach {home} by eight?
h: भाई, तुम तो रोड जानते हो। आठ बजे तक {home} पहुँच {जाऊँगा|जाऊँगी}? ~ Brother, you know the roads. Will I reach {home} by eight?
@s_there
That way. Go towards the sea and follow the pigeons.
h: उधर। समुंदर की तरफ़ जाओ, कबूतरों के पीछे-पीछे। ~ That way. Go towards the sea, and follow the pigeons.
@s_drop
Come, I will take you there myself.
h: चलो, मैं ही छोड़ देता हूँ। ~ Come, I will drop you there myself.
@s_nope
I drive a taxi. I never know where I am.
h: मैं तो बस मीटर देखता हूँ, रास्ता नहीं। ~ I only look at the meter, not at the road.
@t_thanks
Thank you! You are the first person who did not point in two directions.
<namaste> h: थैंक्यू भैया! आप ही ने सीधा बताया। ~ Thank you, brother! You are the only one who told me straight.
@t_oh
Oh. ...That makes two of us.
<shrug> h: अच्छा... तो हम दो हो गए। ~ I see... so now there are two of us.
@s_me
That was me.
h: वो मैं ही था। ~ That was me.
m: तो मीच. ~ That was me.
@s_notme
No, no. That was somebody taller.
h: नहीं नहीं, वो कोई लंबा आदमी था। ~ No, no. That was somebody taller.
m: नाही हो, तो कोणीतरी उंच होता. ~ No, no, that was somebody taller.
@s_who
Who told you?
h: किसने बताया? ~ Who told you?
m: कोणी सांगितलं? ~ Who told you?
@t_you
<laugh> I KNEW it! Wait till I tell the building!
<up> h: मुझे पता था! पूरी बिल्डिंग को {बताऊँगा|बताऊँगी}! ~ I knew it! I will tell the whole building!
<up> m: मला वाटलंच! आता सगळ्या चाळीत {सांगतो|सांगते}! ~ I thought so! Now I will tell the whole chawl!
@t_sure
Hm. Taller. With the same cap. Of course.
<nod> h: हाँ हाँ। लंबा। टोपी भी यही। समझ {गया|गई}। ~ Yes, yes. Taller. With the same cap. I understand.
<nod> m: हो हो. उंच. टोपी पण हीच. ~ Yes, yes. Taller. And this same cap.
@t_who
Everybody. The chaiwala, the tailor, and the tailor's brother who was not even there.
h: सबने। चाय वाले ने, टेलर ने, और टेलर के भाई ने, जो था ही नहीं। ~ Everybody. The chaiwala, the tailor, and the tailor's brother, who was not even there.
m: सगळ्यांनी. चहावाला, टेलर, आणि टेलरचा भाऊ, जो तिथं नव्हताच. ~ Everybody. The chaiwala, the tailor, and the tailor's brother, who was not there at all.
@s_heart
The heart. The job will come and go.
h: दिल की सुनो। नौकरी आती-जाती रहती है। ~ Listen to the heart. Jobs come and go.
m: मनाचं ऐक. नोकऱ्या येतात-जातात. ~ Listen to the heart. Jobs come and go.
@s_job
The job. The heart also needs rent.
h: नौकरी की। दिल को भी किराया देना पड़ता है। ~ The job. The heart also has to pay rent.
m: नोकरीचं. मनालाही भाडं लागतं. ~ The job. The heart too must pay rent.
@s_chai
First tea. Then ask again.
h: पहले चाय, फिर सवाल। ~ First tea, then the question.
m: आधी चहा, मग प्रश्न. ~ First tea, then the question.
@t_heart
<heart> My father will hate you, bhaiya. Thank you.
<heart> h: पापा आपको कभी माफ़ नहीं करेंगे। थैंक्यू भैया! ~ Papa will never forgive you. Thank you, bhaiya!
<heart> m: बाबा तुम्हाला माफ करणार नाहीत. थँक्यू दादा! ~ Baba will not forgive you. Thank you, brother!
@t_job
You sound like my father. He also drives everybody crazy.
h: पापा भी यही बोलते हैं। वो भी शायद टैक्सी वाले ही थे। ~ Papa says the same. Maybe he was also a taxi man.
m: बाबा पण हेच म्हणतात. ~ Baba also says the same.
@t_chai
<laugh> That is the best advice I got this year.
<laugh> h: इससे अच्छी सलाह इस साल नहीं मिली। ~ I have not had better advice this year.
<laugh> m: या वर्षातला सगळ्यात भारी सल्ला! ~ The best advice of the year!
@s_ate
I ate, I ate. Thank you.
h: खा लिया, खा लिया। शुक्रिया। ~ I ate, I ate. Thank you.
m: जेवलो, जेवलो. ~ I ate, I ate.
@s_notate
...Morning. I think.
h: ...सुबह। शायद। ~ ...In the morning. Maybe.
m: ...सकाळी. बहुतेक. ~ ...In the morning. Probably.
@t_ate
Good. A hungry driver finds every pothole.
h: अच्छा है। भूखा ड्राइवर हर खड्डा ढूँढ लेता है। ~ Good. A hungry driver finds every pothole.
m: बरं. उपाशी ड्रायव्हरला सगळे खड्डे सापडतात. ~ Good. A hungry driver finds all the potholes.
@t_food
<give> I knew it. Take this, my own vada pav. Don't argue.
<give> h: पता था मुझे। ये लो, मेरा वडा पाव। बहस मत करना। ~ I knew it. Here, my own vada pav. Don't argue.
<give> m: वाटलंच मला. हे घे, माझा वडापाव. गप्प खा. ~ I thought so. Take this, my vada pav. Eat, and no arguments.
@s_eight
By eight? Yes. I did not say which day.
h: आठ बजे तक? हाँ। किस दिन, ये मैंने नहीं बोला। ~ By eight? Yes. I did not say which day.
@s_train
Take the train. I say this against my own business.
h: ट्रेन पकड़ो। अपने धंधे के ख़िलाफ़ बोल रहा हूँ। ~ Take the train. I am speaking against my own business.
@t_eight
<laugh> Finally, an honest taxi driver.
<laugh> h: पहली बार ईमानदार टैक्सी वाला मिला! ~ For the first time I meet an honest taxi man!
@t_train
<nod> Respect. Nobody at home will believe who told me this.
<nod> h: मान गए, भाई। घर पे कोई यक़ीन नहीं करेगा। ~ Respect, brother. Nobody at home will believe it.
`);
/* what is called out in the street, without a conversation */
SAYINGS.push(`
@busy
<no> Not now, boss! Tomorrow! Or never!
<no> h: अभी नहीं भाई, बिल्कुल टाइम नहीं! ~ Not now, brother, no time at all!
<no> m: आत्ता नाही! घाई आहे! ~ Not now! I am in a hurry!
[foe] <no> I have nothing to say to you.
[foe] <no> h: तुमसे बात नहीं करनी। ~ I don't want to talk to you.
[foe] <no> m: तुझ्याशी बोलायचं नाही मला. ~ I don't want to talk to you.
@b_near
Are you driving, or taking aim?! At ME?!
Slowly, hero! I have a life!
[old] I survived two wars, and you want to finish me with a taxi?
[office] I have insurance, but not for YOU!
h: अबे! देख के चला ना! ~ Oy! Look where you are driving!
h: अरे! जान प्यारी है मुझे! ~ Arre! I am rather fond of my life!
h: ये रोड है, रनवे नहीं! ~ This is a road, not a runway!
[proud] h: लाइसेंस लॉटरी में मिला क्या? ~ Did you win your licence in a lottery?
m: अरे ए! दिसत नाही का? ~ Hey you! Can't you see?
m: माणसं आहेत इथं! सावकाश! ~ There are people here! Slow down!
m: गाडी चालवतोस की विमान? ~ Are you driving a car or a plane?
@b_bump
Arre! My toes! I need those!
[office] I am a person, not a revolving door!
[old] At my age, one push is a whole journey.
[nosy] In a hurry? The train has gone anyway.
[timid] Sorry! Sorry. ...Why am I saying sorry?
[proud] <wag> Walk on your own side of the footpath!
[kind] It is all right. Nothing broken.
[student] Bro! This is a footpath, not a rugby match!
[wanted] Running from somebody? ...I saw nothing. Go, go.
h: अरे भाई, देख के! ~ Arre brother, watch it!
h: धक्का मत मारो! ~ Don't push!
h: आँखें जेब में रखी हैं क्या? ~ Do you keep your eyes in your pocket?
[kind] h: कोई बात नहीं... आराम से। ~ It is all right... take it easy.
[proud] <wag> h: रास्ता तुम्हारे नाम है क्या? ~ Is the road registered in your name?
m: अहो, जरा बघून! ~ Look where you are going!
m: धक्का कशाला? ~ Why the push?
m: इथं माणसं चालतात, गाड्या नाही! ~ People walk here, not cars!
[kind] m: असू दे... सावकाश. ~ Never mind... slowly.
@b_splash
My new trousers! My NEW trousers!
Thank you! I already had a bath today!
h: अरे! पूरा नहला दिया! ~ Arre! You gave me a full bath!
h: कपड़े कौन धोएगा? तेरी टैक्सी? ~ Who will wash these clothes? Your taxi?
h: गड्ढा दिखता नहीं क्या? ~ Can't you see the puddle?
m: अरे देवा! सगळे कपडे खराब! ~ Oh God! All my clothes are ruined!
m: आंघोळ झाली होती माझी सकाळीच! ~ I already had my bath this morning!
@b_horn
Press harder! Maybe the red light will feel ashamed!
We heard you! All of Mumbai heard you!
[old] My hearing aid has just resigned.
h: कान फट गए! बस कर! ~ My ears have burst! Enough!
h: हॉर्न से उड़ जाएँगे क्या हम? ~ Will we fly away from your horn?
m: अहो, बहिरे नाही आम्ही! ~ We are not deaf, you know!
m: हॉर्न वाजवून रस्ता मोठा होत नाही! ~ The road does not get wider when you honk!
@b_crash
Oh! That will cost him his Diwali.
Insurance people, please form a line.
Nobody touch anything! ...Take a photo first.
h: अरे बाप रे! ज़ोर की ठुकी! ~ Oh my! That was a hard one!
h: गई हेडलाइट! पाँच हज़ार का चूना! ~ There goes the headlight! Five thousand gone!
h: दोनों बोलेंगे "मेरी ग़लती नहीं"। ~ Both will say "not my fault".
m: अरे बापरे! कोणाला लागलं का? ~ Oh no! Is anybody hurt?
m: बंपर गेला कामातून! ~ That bumper is finished!
@b_hit
What are you doing?! Leave him!
Have you gone mad? In broad daylight?
h: ए! छोड़ उसको! ~ Hey! Leave him alone!
h: मार क्यों रहा है? उसने क्या किया? ~ Why are you hitting him? What did he do?
m: ए! सोड त्याला! ~ Hey! Let him go!
m: काय चाललंय हे? शरम नाही? ~ What is this? Have you no shame?
@b_run
Somebody is down! Call a doctor!
You hit him and you are LOOKING?
h: अरे! आदमी को उड़ा दिया! ~ Arre! He knocked the man down!
h: पानी लाओ! जल्दी, पानी! ~ Bring water! Quick, water!
m: अरे माणसाला उडवलं! थांबवा त्याला! ~ He knocked a man down! Stop him!
m: पाणी आणा कोणीतरी! ~ Somebody bring water!
@b_cheer
One more for my cousin's stall!
Ha! Best thing on this road since the talkies!
h: मार अर्जुन! आज हिसाब बराबर! ~ Get them, Arjun! Today we settle the account!
h: वाह उस्ताद! ~ Bravo, maestro!
m: घे! बरी अद्दल घडली! ~ Take that! Serves them right!
m: सोडू नकोस अर्जुन! ~ Don't let them go, Arjun!
@b_fight
Not here! Go to a boxing club!
I am not seeing this. I am only filming this.
h: झगड़ा! झगड़ा! इधर आओ! ~ A fight! A fight! Come here!
h: अरे कोई छुड़ाओ! ~ Somebody separate them!
m: मारामारी! मागे व्हा! ~ A fight! Stand back!
m: कोणीतरी थांबवा रे! ~ Somebody stop them!
@b_back
<stop> Back, back! Petrol does not send an invitation!
<stop> h: पीछे हटो! फटेगी! ~ Get back! It is going to blow!
<stop> m: मागे सरका! पेट घेईल! ~ Move back! It will catch!
@b_fire
Somebody's whole month is burning there.
h: आग! आग लगी है! ~ Fire! There is a fire!
h: पानी नहीं, रेत डालो! ~ Not water! Throw sand!
m: आग! गाडीला आग लागली! ~ Fire! The car is on fire!
@b_armed
Relax. He is only taking the {item} for a walk.
[bat] Is there a match today? ...No? Oh.
h: ओ भाई... वो {item} किसके लिए है? ~ O brother... who is that {item} for?
h: बच के! उसके हाथ में देखो। ~ Careful! Look what he has in his hand.
m: ए, त्याच्या हातात काय आहे बघ. ~ Hey, look what he is carrying.
m: जरा लांबून चला. ~ Walk a little further away from him.
@b_rain
Run! My phone is not waterproof and neither am I!
Under the shop! Under the shop!
h: आ गई! भागो! ~ Here it comes! Run!
h: अरे मेरे कपड़े छत पे हैं! ~ Oh no, my washing is on the roof!
m: आला रे आला! पळा! ~ Here it comes! Run!
m: छत्री घरीच राहिली! ~ I left the umbrella at home!
@b_shed
Make a little space. We are all family till it stops.
h: थोड़ा सरको ना भाई, पीठ भीग रही है। ~ Move a little, brother, my back is getting wet.
h: ऐसे में गरम भजिया चाहिए। ~ This calls for hot bhajiya.
m: असा पाऊस म्हणजे भजी आणि चहा. ~ Rain like this means bhaji and tea.
m: जरा आत सरका! ~ Move in a little!
@b_dry
It has stopped. Quick, before it changes its mind.
h: रुक गई! चलो चलो! ~ It has stopped! Let us go!
m: थांबला! निघूया! ~ It has stopped! Let us go!
@b_zebra
<heart> A driver who STOPS? Am I dreaming?
<hail> Thank you, brother!
<hail> h: शुक्रिया भाई! ऐसे ही रुका करो। ~ Thank you, brother! Always stop like that.
<heart> h: अरे वाह! टैक्सी रुक गई! ~ Oh wow! A taxi stopped!
<hail> m: आभारी आहे दादा! ~ Much obliged, brother!
<hail> m: थांबला? नवलच! ~ He stopped? A miracle!
@b_call
<call> Hello, police? Yes, now! Near {street}!
<call> h: हैलो, पुलिस? हाँ, जल्दी आओ! {street}! ~ Hello, police? Yes, come quickly! {street}!
<call> m: हॅलो, पोलीस? लवकर या! {street}! ~ Hello, police? Come quickly! {street}!
@b_called
They are coming. Now we will see.
h: आ रही है पुलिस। अब देखना। ~ The police are coming. Now you will see.
m: येतायत पोलीस. आता बघा. ~ The police are coming. Now you will see.
@b_help
Easy, easy. Hold my hand.
h: संभल के... हाथ पकड़ो। ~ Easy... hold my hand.
h: लगी तो नहीं? उठो धीरे से। ~ Are you hurt? Get up slowly.
m: सावकाश... हात धरा. ~ Slowly... take my hand.
@b_helped
<heart> Thank you. I am all right. I think.
<heart> h: शुक्रिया... ठीक हूँ मैं। ~ Thank you... I am all right.
<heart> m: उपकार झाले. {बरा|बरी} आहे मी. ~ Much obliged. I am all right.
@b_fell
<laugh> Oh! Eight out of ten for the landing.
<laugh> h: अरे गिर गया! ~ Oh, he fell!
<laugh> m: पडला रे पडला! ~ Down he goes!
@b_youok
h: ओ भाई, लगी तो नहीं? ~ O brother, are you hurt?
m: अरे, लागलं का फार? ~ Oh, are you badly hurt?
Are you all right? That looked expensive.
@b_heli
<up> Look, look! Some minister is late again.
<up> h: ऊपर देखो! हेलिकॉप्टर! ~ Look up! A helicopter!
<up> m: वर बघ! हेलिकॉप्टर! ~ Look up! A helicopter!
@b_take
Thief! That is not your car!
h: अरे! गाड़ी ले गया! ~ Arre! He took the car!
m: अरे! गाडी घेऊन गेला! ~ Hey! He has taken the car!
@b_smash
That is somebody's car, you know!
h: गाड़ी ने क्या बिगाड़ा तेरा? ~ What did the car do to you?
m: गाडीनं काय केलंय तुझं? ~ What has the car done to you?
@b_show
<clap> Once more! Once more!
<clap> h: वाह वाह! एक और! ~ Bravo, bravo! One more!
<clap> m: वा! क्या बात है! ~ Wow! Wonderful!
@b_pal
<hail> Arjun! All well?
<hail> h: ओ अर्जुन भाई! कैसे हो? ~ O Arjun bhai! How are you?
<hail> m: अर्जुन! काय रे, कसा आहेस? ~ Arjun! How are you, my friend?
[eve/night] <hail> h: अर्जुन! चाय बाद में, पक्का! ~ Arjun! Tea later, for sure!
@b_known
<nod> Ah, the taxi man again.
<nod> h: फिर मिल गए! ~ We meet again!
<nod> m: परत भेटलो! ~ We meet again!
@b_foe
That is him. Don't look. Look. Don't look.
h: वही है... उधर मत देखो। ~ That is the one... don't look there.
m: तोच तो... लांब रहा त्याच्यापासून. ~ That is him... stay away from him.
[brave] <wag> I have not forgotten, driver!
[brave] <wag> h: {भूला|भूली} नहीं हूँ मैं! ~ I have not forgotten!
@b_hero
<thumb> That is Arjun! The taxi union Arjun!
<thumb> h: ये वही है! टैक्सी यूनियन वाला! ~ It is him! The taxi union man!
<thumb> m: हाच तो! टॅक्सी युनियनवाला! ~ This is him! The taxi union man!
@b_standup
<stop> Enough! You want to hit somebody? Hit me!
<stop> h: बस! हिम्मत है तो मुझसे बात कर! ~ Enough! If you have the courage, talk to me!
<stop> m: बास! हिंमत असेल तर माझ्याशी बोल! ~ Enough! If you have the nerve, deal with me!
@r_dontcall
<calm> Put the phone down. Please. I will pay for it.
<calm> h: फ़ोन रख दो ना। मैं सब ठीक कर दूँगा। ~ Put the phone down, please. I will set everything right.
<calm> m: फोन ठेवा ना. मी सगळं नीट करतो. ~ Put the phone down, please. I will put it right.
@dontcall_yes
...Fine. But go and say sorry to him first.
h: ...ठीक है। पर पहले माफ़ी माँगो उससे। ~ ...All right. But first go and apologise to him.
m: ...बरं. पण आधी त्याची माफी माग. ~ ...All right. But first ask his forgiveness.
@dontcall_no
<no> You should have thought of that before.
<no> h: ये पहले सोचना था। ~ You should have thought of that earlier.
<no> m: हे आधी विचारात घ्यायचं होतं. ~ You should have thought of that before.
@r_fifty
Here is fifty, for the damage and the trouble.
h: ये पचास रखो, नुक़सान के लिए। ~ Keep this fifty, for the damage.
m: हे पन्नास घ्या, नुकसानभरपाई. ~ Take this fifty, for the damage.
@fifty_yes
I will give it to him. Not a rupee for me. Now go.
h: ये उसी को {दूँगा|दूँगी}। अब जाओ। ~ I will give it to him. Now go.
m: हे त्यालाच {देतो|देते}. आता जा. ~ I will give it to him. Now go.
@on_phone
<stop> One minute. They are asking me for the address.
<stop> Wait. ...No sir, not you sir. HIM, sir.
<stop> h: एक मिनट... हाँ साहब, सामने ही खड़ा है। ~ One minute... yes sir, he is standing right in front of me.
<stop> h: रुको... हाँ साहब, यही वाला! ~ Wait... yes sir, this very one!
<stop> m: एक मिनिट... हो साहेब, समोरच उभा आहे. ~ One minute... yes sir, he is standing right here.
@r_threat
Put the phone away. Now.
h: फ़ोन अंदर रख। अभी। ~ Put the phone away. Now.
m: फोन ठेव खाली. आत्ताच. ~ Put the phone down. Right now.
@threat_yes
<calm> All right, all right! I saw nothing!
<calm> h: ठीक है, ठीक है! मैंने कुछ नहीं देखा! ~ All right, all right! I saw nothing!
<calm> m: बरं बरं! मी काहीच पाहिलं नाही! ~ Fine, fine! I saw nothing at all!
@threat_no
<no> You are threatening ME? I will tell them that also!
<no> h: धमकी देता है? ये भी {बोलूँगा|बोलूँगी} उनको! ~ You threaten me? I will tell them that too!
<no> m: धमकी देतोस? हेही {सांगतो|सांगते} त्यांना! ~ You threaten me? I will tell them that too!
`);
/* ---------- the engine: which row suits this person now, and who he is ---------- */
const WORDS = (() => {
  const G = {},
    DEV = /[\u0900-\u097f]/,
    C = {};
  let rows = 0;
  for (const block of SAYINGS) {
    let g = null;
    for (const raw of block.split('\n')) {
      let s = raw.trim();
      if (!s) continue;
      if (s[0] === '@') {
        g = G[s.slice(1)] = G[s.slice(1)] || [];
        continue;
      }
      let t = [];
      const a = /^\[([^\]]*)\]\s*/.exec(s);
      if (a) {
        t = a[1].split(',').map(q => q.split('/'));
        s = s.slice(a[0].length);
      }
      const pre = [];
      let b;
      while ((b = /^<(\w+)>\s*/.exec(s))) {
        pre.push(b[1]);
        s = s.slice(b[0].length);
      }
      let lang = 'en';
      if (/^[hm]:/.test(s)) {
        lang = s[0] === 'h' ? 'hi' : 'mr';
        s = s.slice(2).trim();
      }
      const [x, y] = s.split(' ~ '),
        X = x.split(' // '),
        Y = y ? y.split(' // ') : null;
      g.push({
        lang,
        t,
        used: -1e9,
        b: X.map((q, i) => {
          const ge = i ? [] : pre.slice();
          let c;
          while ((c = /^<(\w+)>\s*/.exec(q))) {
            ge.push(c[1]);
            q = q.slice(c[0].length);
          }
          return { d: lang === 'en' ? '' : q, e: lang === 'en' ? q : Y[i].replace(/^(<\w+>\s*)+/, ''), g: ge };
        }),
      });
      rows++;
    }
  }
  SAYINGS.length = 0;

  /* ---------- names, homes, trades ---------- */
  const two = s =>
    s.split(' ').map(q => {
      const i = q.indexOf('/');
      return [q.slice(0, i).replace(/_/g, ' '), q.slice(i + 1).replace(/_/g, ' ')];
    });
  const NAMES = {
    mar: [
      'Suresh/सुरेश Ganesh/गणेश Vitthal/विठ्ठल Santosh/संतोष Prakash/प्रकाश Dilip/दिलीप Nitin/नितीन Kishor/किशोर Baban/बबन Tukaram/तुकाराम Ravindra/रवींद्र Mahesh/महेश Avinash/अविनाश Pandurang/पांडुरंग Sadashiv/सदाशिव Nandu/नंदू Bhaskar/भास्कर Shrikant/श्रीकांत',
      'Vaishali/वैशाली Manisha/मनीषा Sushma/सुषमा Ujwala/उज्ज्वला Mangal/मंगल Shobha/शोभा Kavita/कविता Surekha/सुरेखा Asmita/अस्मिता Sayali/सायली Ashwini/अश्विनी Nanda/नंदा Pushpa/पुष्पा Savita/सविता Chhaya/छाया Kusum/कुसुम',
    ],
    nor: [
      'Ramesh/रमेश Rajkumar/राजकुमार Dinesh/दिनेश Shivnath/शिवनाथ Munna/मुन्ना Lallan/लल्लन Arvind/अरविंद Santlal/संतलाल Rakesh/राकेश Umesh/उमेश Manoj/मनोज',
      'Sunita/सुनीता Rekha/रेखा Geeta/गीता Pooja/पूजा Anita/अनीता Kiran/किरण Neelam/नीलम Saroj/सरोज Mamta/ममता',
    ],
    mus: [
      'Imran/इमरान Yusuf/यूसुफ़ Aslam/असलम Rafiq/रफ़ीक़ Javed/जावेद Nasir/नासिर Iqbal/इक़बाल Farooq/फ़ारूक़ Shakeel/शकील Bilal/बिलाल Hanif/हनीफ़',
      'Rukhsana/रुख़साना Shabana/शबाना Nasreen/नसरीन Zeenat/ज़ीनत Farida/फ़रीदा Ayesha/आयशा Salma/सलमा Tasneem/तसनीम Rehana/रेहाना',
    ],
    guj: [
      'Jignesh/जिग्नेश Bhavesh/भावेश Hiren/हिरेन Kirit/किरीट Nilesh/निलेश Chetan/चेतन Mukund/मुकुंद',
      'Hetal/हेतल Falguni/फाल्गुनी Jayshree/जयश्री Bhavna/भावना Kinjal/किंजल',
    ],
    chr: [
      'Savio/सावियो Anthony/अँथनी Melvin/मेल्विन Clyde/क्लाइड Joseph/जोसेफ',
      'Maria/मारिया Glenda/ग्लेंडा Philomena/फिलोमेना Cheryl/शेरिल Lorna/लॉर्ना',
    ],
    par: ['Behram/बेहराम Jamshed/जमशेद Rustom/रुस्तम Cyrus/सायरस Keki/केकी', 'Freny/फ्रेनी Dinaz/दिनाझ Roshan/रोशन Khorshed/खोर्शेद'],
    sou: ['Murugan/मुरुगन Venkat/वेंकट Shekhar/शेखर Karthik/कार्तिक Nagesh/नागेश', 'Lakshmi/लक्ष्मी Revathi/रेवती Meenakshi/मीनाक्षी Vasanthi/वसंती'],
    ben: ['Subir/सुबीर Tapan/तपन Partha/पार्थ', 'Mousumi/मौसमी Jhuma/झूमा Rupa/रूपा'],
    sik: ['Harpreet/हरप्रीत Gurdeep/गुरदीप Balbir/बलबीर Jaswant/जसवंत', 'Simran/सिमरन Jasleen/जसलीन'],
    kol: ['Dharma/धर्मा Mahadu/महादू Laxman/लक्ष्मण', 'Hirabai/हिराबाई Janabai/जनाबाई Parvati/पार्वती Motibai/मोतीबाई Bharati/भारती'],
    sad: ['Gopal_Baba/गोपाल_बाबा Nityanand/नित्यानंद Shambhunath/शंभूनाथ Mauni_Baba/मौनी_बाबा'],
    tou: ['Arjun/अर्जुन Rohan/रोहन Vivek/विवेक Daniel/डॅनियल Kabir/कबीर', 'Priya/प्रिया Ananya/अनन्या Nandini/नंदिनी Leela/लीला Tara/तारा'],
  };
  for (const k in NAMES) NAMES[k] = NAMES[k].map(two);
  const MIXC = [
      ['mar', 36],
      ['nor', 16],
      ['mus', 14],
      ['guj', 10],
      ['chr', 7],
      ['sou', 8],
      ['par', 3],
      ['ben', 3],
      ['sik', 2],
    ],
    LANGS = {
      mar: 'mr mr mr hi',
      kol: 'mr',
      nor: 'hi',
      mus: 'hi hi hi mr',
      guj: 'hi hi mr en',
      chr: 'en en hi mr',
      par: 'en en hi mr',
      sou: 'en hi hi mr',
      ben: 'en hi hi',
      sik: 'hi',
      sad: 'hi hi mr',
      tou: 'en en hi mr',
    };
  for (const k in LANGS) LANGS[k] = LANGS[k].split(' ');
  const HOMES = {
    central: two(
      'Dombivli/डोंबिवली Kalyan/कल्याण Thane/ठाणे Mulund/मुलुंड Bhandup/भांडुप Ghatkopar/घाटकोपर Kurla/कुर्ला Sion/सायन Parel/परळ Badlapur/बदलापूर',
    ),
    west: two(
      'Virar/विरार Vasai/वसई Borivali/बोरिवली Malad/मालाड Andheri/अंधेरी Jogeshwari/जोगेश्वरी Santacruz/सांताक्रूझ Bandra/वांद्रे Dadar/दादर',
    ),
    harbour: two('Panvel/पनवेल Vashi/वाशी Mankhurd/मानखुर्द Chembur/चेंबूर'),
    south: two(
      'Girgaon/गिरगाव Kalbadevi/काळबादेवी Colaba/कुलाबा Dongri/डोंगरी Mazgaon/माझगाव Walkeshwar/वाळकेश्वर Dhobi_Talao/धोबी_तलाव Byculla/भायखळा',
    ),
    away: two('Nagpur/नागपूर Pune/पुणे Jaipur/जयपुर Kolhapur/कोल्हापूर Lucknow/लखनऊ Guwahati/गुवाहाटी Kochi/कोची Indore/इंदौर London/लंडन'),
  };
  /* trade: who may have it */
  const JOBS = {
    office: 'accounts bank computer advert court shipping municipal broker hr call',
    m: 'tailor electrician teacher caterer band cinema typist books welder cafe dubbing spot lift masala coach ferry library umbrella museum bank court',
    f: 'teacher nurse caterer home home blouse parlour tiffin library dubbing accounts bank home',
  };
  for (const k in JOBS) JOBS[k] = JOBS[k].split(' ');
  const JOBN = {
    accounts: 'accounts clerk',
    bank: 'bank clerk',
    computer: 'computer engineer',
    advert: 'advertising writer',
    court: 'works at the High Court',
    shipping: 'shipping clerk',
    municipal: 'municipal office',
    broker: "broker's assistant",
    hr: 'personnel office',
    call: 'call centre',
    tailor: 'tailor',
    electrician: 'electrician',
    teacher: 'teacher',
    nurse: 'nurse',
    caterer: 'wedding caterer',
    band: 'clarinet player',
    cinema: 'film projectionist',
    typist: 'court typist',
    books: 'second-hand books',
    welder: 'dockyard welder',
    home: 'runs a home',
    cafe: 'Irani cafe',
    dubbing: 'dubbing artist',
    spot: 'film sets',
    lift: 'liftman',
    masala: 'spice trader',
    blouse: 'seamstress',
    parlour: 'beauty parlour',
    tiffin: 'home tiffins',
    coach: 'cricket coach',
    ferry: 'ferry tickets',
    library: 'librarian',
    umbrella: 'umbrella mender',
    museum: 'museum guard',
  };
  const KINDS = [
      'food',
      'cloth',
      'sweet',
      'medical',
      '',
      'shoes',
      'electric',
      'book',
      'food',
      '',
      'gift',
      'cafe',
      'tailor',
      'paan',
      '',
      'gift',
    ],
    KINDN = {
      food: 'grocer',
      cloth: 'cloth merchant',
      sweet: 'sweet shop',
      medical: 'chemist',
      shoes: 'shoe shop',
      electric: 'electrical shop',
      book: 'bookshop',
      gift: 'gift shop',
      cafe: 'eating house',
      tailor: 'tailor',
      paan: 'paan and juice',
    };
  function identity(m, p, R) {
    const o = p.o,
      r = m.role;
    let c = '';
    if (m.fam === 'sadhu') c = 'sad';
    else if (m.fam === 'koli') c = 'kol';
    else if (m.fam === 'tourist') c = R.b(0.7) ? 'tou' : 'chr';
    else if (r === 'sardar' || o.head === 'turban') c = 'sik';
    else if (r === 'burqa' || r === 'hijab' || o.ty === 'burqa') c = 'mus';
    else if (o.ty === 'salwar') c = R.b(0.7) ? 'mus' : 'nor';
    else if (m.fam === 'dabba') c = 'mar';
    else {
      let x = R() * 99;
      for (const [k, w] of MIXC)
        if ((x -= w) <= 0) {
          c = k;
          break;
        }
      c = c || 'mar';
    }
    m.com = c;
    const N = NAMES[c][m.f ? 1 : 0] || NAMES[c][0],
      n = R.p(N);
    m.nm = n[0];
    m.nmD = n[1];
    m.lang = R.p(LANGS[c]);
    if ((m.fam === 'office' || m.fam === 'student') && R.b(0.25)) m.lang = 'en';
    if (['labour', 'builder', 'coolie', 'rider', 'chai', 'sweeper', 'vendor'].includes(m.fam) && m.lang === 'en')
      m.lang = R.b(0.5) ? 'hi' : 'mr';
    const w = hyp(p.x - 258, p.z - 176) < 700 || p.x < 0,
      L =
        m.fam === 'tourist'
          ? 'away'
          : m.old || m.fam === 'walker'
            ? 'south'
            : m.fam === 'keeper'
              ? R.b(0.6)
                ? 'south'
                : 'west'
              : R.p(w ? ['west', 'west', 'west', 'central', 'south'] : ['central', 'central', 'harbour', 'west', 'south']),
      h = R.p(HOMES[L]);
    m.line = L;
    m.home = h[0];
    m.homeD = h[1];
    if (m.fam === 'keeper' && p.kid !== undefined) {
      const i = p.kid % 31,
        sd = (p.kid - i) / 31,
        cc = Math.floor(hash(sd + i * 17) * 16);
      m.shop = KINDS[(cc & 3) + (3 - (cc >> 2)) * 4] || '';
    }
    m.job = m.fam === 'office' ? R.p(JOBS.office) : m.fam === 'man' ? R.p(JOBS.m) : m.fam === 'woman' ? R.p(JOBS.f) : '';
  }
  /* his work, for the name plate */
  const trade = m => (m.job ? JOBN[m.job] : m.fam === 'keeper' ? KINDN[m.shop] || 'shopkeeper' : '');

  /* ---------- what is true just now ---------- */
  const near = (x, z, a, b, r) => hyp(x - a, z - b) < r,
    OFFICES = new Set(['Nariman Point', 'Churchgate', 'Fort', 'Ballard Estate', 'Flora Fountain']),
    MARKETS = new Set(['Crawford Market', 'Kalbadevi', 'Pydhonie', 'Masjid Bunder', 'Khetwadi', 'Girgaon']);
  function ctx(p, q) {
    for (const k in C) C[k] = false;
    const m = MINDS.of(p),
      h = DAY.h,
      x = p.x,
      z = p.z,
      A = PLACES[MINDS.areaIx(x, z)][2],
      it = PL.item && IT[PL.item];
    C[m.fam] = C[m.tp] = C[m.f ? 'f' : 'm'] = C[m.line] = true;
    if (m.old) C.old = true;
    if (m.sells) C.sells = true;
    if (m.shop) C['k_' + m.shop] = true;
    C.glad = m.mood > 0.35;
    C.low = m.mood < -0.25;
    C['aim_' + m.aim] = true;
    C.phone = !!p.o.phone && p.st !== 'sit';
    C.dawn = h >= 4.5 && h < 6.5;
    C.morn = h >= 6 && h < 11;
    C.noon = h >= 11 && h < 15.2;
    C.aft = h >= 15.2 && h < 17;
    C.eve = h >= 17 && h < 19.6;
    C.night = h >= 19.6 && h < 23;
    C.late = h >= 23 || h < 4.5;
    C.rush = (h > 8 && h < 10.8) || (h > 17 && h < 20.5);
    C.rain = WX.rain > 0.08;
    C.soon = !C.rain && (WX.target > 0.1 || (WX.sky > 0.7 && WX.auto));
    C.wet = !C.rain && GU.uWet.value > 0.5;
    C.hot = TODCUR.sunI > 4 && DAY.over < 0.4;
    C.clear = !C.rain && DAY.over < 0.25;
    {
      const a = MINDS.arm();
      C.armed = !!a;
      C.bat = a === 'bat' || a === 'hockey';
    }
    C.load = !!(it && !it.w);
    C.hurt = PL.hp < 45;
    C.wanted = WANTED.stars > 0;
    C.hero = TURF.some(t => t.own);
    C.again = m.met > 0;
    C.pal = m.trust > 0.42;
    C.foe = m.trust < -0.3;
    C.new = !m.met;
    C.sea = near(x, z, -1440, -2215, 130) || (x < 30 && distToDrive(x, z) < 40);
    C.station = near(x, z, 258, 176, 150) || near(x, z, 1030, -486, 160);
    C.gate = near(x, z, 962, 1384, 150);
    C.market = MARKETS.has(A);
    C.offices = OFFICES.has(A);
    if (q) {
      const n = MINDS.of(q);
      C.both_m = !m.f && !n.f;
      C.both_f = m.f && n.f;
      if (n.fam !== m.fam) C[m.fam] = C[n.fam] = false;
      if (m.old !== n.old) C.old = false;
    }
    return C;
  }
  const fits = r => {
    for (const t of r.t) {
      let ok = false;
      for (const a of t)
        if (a[0] === '!' ? !C[a.slice(1)] : C[a]) {
          ok = true;
          break;
        }
      if (!ok) return false;
    }
    return true;
  };
  /* everybody mixes, but his own language comes first */
  const LW = { hi: { hi: 1, mr: 0.04, en: 0.2 }, mr: { mr: 1, hi: 0.2, en: 0.18 }, en: { en: 1, hi: 0.22, mr: 0.03 } },
    _w = [];
  function choose(g, lang, said) {
    const R = G[g];
    if (!R) return null;
    let tot = 0;
    for (let i = 0; i < R.length; i++) {
      const r = R[i];
      let w = 0;
      if (fits(r)) {
        w = (1 + 1.8 * r.t.length) * LW[lang][r.lang];
        const ago = GAME.t - r.used;
        if (ago < 300) w *= 0.015 + (0.2 * ago) / 300;
        if (said && said.includes(r)) w *= 0.01;
      }
      _w[i] = w;
      tot += w;
    }
    if (tot <= 0) return null;
    let x = MINDS.rnd() * tot;
    for (let i = 0; i < R.length; i++) if ((x -= _w[i]) <= 0 && _w[i] > 0) return R[i];
    return R.find((r, i) => _w[i] > 0);
  }

  /* ---------- numbers and names inside a line ---------- */
  const NUMH = {
      1: 'एक',
      2: 'दो',
      3: 'तीन',
      4: 'चार',
      5: 'पाँच',
      6: 'छह',
      7: 'सात',
      8: 'आठ',
      9: 'नौ',
      10: 'दस',
      12: 'बारह',
      15: 'पंद्रह',
      16: 'सोलह',
      18: 'अठारह',
      20: 'बीस',
      24: 'चौबीस',
      25: 'पच्चीस',
      30: 'तीस',
      36: 'छत्तीस',
      40: 'चालीस',
      45: 'पैंतालीस',
      50: 'पचास',
      60: 'साठ',
      80: 'अस्सी',
      100: 'सौ',
      120: 'एक सौ बीस',
    },
    NUMM = {
      1: 'एक',
      2: 'दोन',
      3: 'तीन',
      4: 'चार',
      5: 'पाच',
      6: 'सहा',
      7: 'सात',
      8: 'आठ',
      9: 'नऊ',
      10: 'दहा',
      12: 'बारा',
      15: 'पंधरा',
      16: 'सोळा',
      18: 'अठरा',
      20: 'वीस',
      24: 'चोवीस',
      25: 'पंचवीस',
      30: 'तीस',
      36: 'छत्तीस',
      40: 'चाळीस',
      45: 'पंचेचाळीस',
      50: 'पन्नास',
      60: 'साठ',
      80: 'ऐंशी',
      100: 'शंभर',
      120: 'एकशे वीस',
    },
    NUMS = Object.keys(NUMH).map(Number),
    roundNum = v => {
      let b = 1;
      for (const n of NUMS) if (Math.abs(n - v) < Math.abs(b - v)) b = n;
      return b;
    };
  const ITEMD = {
    rod: ['an iron rod', 'लोहे की रॉड', 'लोखंडी सळई'],
    lathi2: ['a bamboo lathi', 'लाठी', 'लाठी'],
    hockey: ['a hockey stick', 'हॉकी स्टिक', 'हॉकी स्टिक'],
    plank: ['a broken plank', 'टूटा तख़्ता', 'मोडकी फळी'],
    bottle: ['a glass bottle', 'काँच की बोतल', 'काचेची बाटली'],
    brick: ['a brick', 'ईंट', 'वीट'],
    coco: ['a coconut', 'नारियल', 'नारळ'],
    crate: ['a fruit crate', 'फलों की पेटी', 'फळांची पेटी'],
    carton: ['a cardboard box', 'गत्ते का डिब्बा', 'खोका'],
    stool: ['a plastic stool', 'स्टूल', 'स्टूल'],
    tyre: ['an old tyre', 'पुराना टायर', 'जुना टायर'],
    can: ['a milk can', 'दूध का कैन', 'दुधाचा कॅन'],
    vada: ['a vada pav', 'वडा पाव', 'वडापाव'],
    water: ['a bottle of water', 'पानी की बोतल', 'पाण्याची बाटली'],
    gulel: ['a slingshot', 'गुलेल', 'गलोल'],
    rocket: ['a rocket', 'रॉकेट', 'रॉकेट'],
    ladi: ['a string of crackers', 'पटाखों की लड़ी', 'फटाक्यांची माळ'],
    sutli: ['a cracker', 'पटाखा', 'फटाका'],
    dhuaan: ['a smoke cracker', 'धुएँ वाला पटाखा', 'धुराचा फटाका'],
    balloon: ['a water balloon', 'पानी का गुब्बारा', 'पाण्याचा फुगा'],
    gulal: ['a packet of colour', 'गुलाल', 'गुलाल'],
  };
  const CLOTHD = {
    shirt: ['शर्ट', 'शर्ट'],
    'T-shirt': ['टी-शर्ट', 'टी-शर्ट'],
    kurta: ['कुर्ता', 'कुर्ता'],
    'salwar suit': ['सूट', 'ड्रेस'],
    kurti: ['कुर्ती', 'कुर्ती'],
    top: ['टॉप', 'टॉप'],
    jacket: ['जैकेट', 'जॅकेट'],
    sari: ['साड़ी', 'साडी'],
    vest: ['स्टाइल', 'स्टाइल'],
    'running top': ['टी-शर्ट', 'टी-शर्ट'],
    coat: ['कोट', 'कोट'],
  };
  /* v: names given by the caller, each a word or [English, Devanagari] or [English, Hindi, Marathi] */
  function slot(k, lang, v, m, p) {
    const pickL = a => (Array.isArray(a) ? (lang === 'en' ? a[0] : lang === 'mr' ? a[2] || a[1] : a[1]) : a);
    if (v && k in v) {
      const a = v[k];
      return typeof a === 'number' ? (lang === 'en' ? String(a) : (lang === 'mr' ? NUMM : NUMH)[a] || String(a)) : pickL(a);
    }
    switch (k) {
      case 'me':
        return lang === 'en' ? m.nm : m.nmD;
      case 'home':
        return lang === 'en' ? m.home : m.homeD;
      case 'you':
        return m.trust > 0.42
          ? pickL(['Arjun', 'अर्जुन', 'अर्जुन'])
          : m.old
            ? pickL(['child', 'बेटा', 'बाळा'])
            : m.fam === 'student'
              ? pickL(['bhaiya', 'भैया', 'दादा'])
              : pickL([['boss', 'brother', 'bhau'][Math.floor(m.q * 3)], 'भाई', 'भाऊ']);
      case 'them':
        return m.old
          ? pickL(m.f ? ['aaji', 'अम्मा', 'आजी'] : ['uncle', 'चाचा', 'आजोबा'])
          : m.f
            ? pickL(['madam', 'मैडम', 'ताई'])
            : m.fam === 'office' || m.fam === 'traffic' || m.fam === 'police'
              ? pickL(['sir', 'साहब', 'साहेब'])
              : pickL([['boss', 'bhau', 'brother'][Math.floor(m.tale * 3)], 'भाई', 'भाऊ']);
      case 'item': {
        const k = PL.item || MINDS.arm();
        return ITEMD[k]
          ? lang === 'en'
            ? ITEMD[k][0].replace(/^an? /, '')
            : pickL(ITEMD[k])
          : PL.item && IT[PL.item]
            ? lang === 'en'
              ? IT[PL.item].n.toLowerCase()
              : 'सामान'
            : pickL(['cricket bat', 'बैट', 'बॅट']);
      }
      case 'cloth': {
        const [c, w] = MINDS.cloth(p);
        return lang === 'en' ? c + ' ' + w : pickL([w].concat(CLOTHD[w] || ['स्टाइल']));
      }
    }
    return '';
  }
  function fill(s, lang, v, m, p, f) {
    return s
      .replace(/\{([^{}]+)\}/g, (_, k) => (k.includes('|') ? k.split('|')[f ? 1 : 0] : slot(k, lang, v, m, p)))
      .replace(/^([a-z])/, a => a.toUpperCase());
  }
  /* one thing to say. p: whose moment it is (the speaker, or the person Arjun is talking to when me is set) */
  function line(p, g, v, me) {
    const m = MINDS.of(p);
    ctx(p);
    const r = choose(g, m.lang, m.said);
    if (!r) return null;
    r.used = GAME.t;
    if (!me) {
      m.said.push(r);
      if (m.said.length > 14) m.said.shift();
    }
    return { lang: r.lang, b: r.b.map(b => ({ d: b.d && fill(b.d, r.lang, v, m, p, m.f), e: fill(b.e, 'en', v, m, p, m.f), g: b.g })) };
  }
  /* a few words between two people: every breath goes to the other one */
  function pair(p, q) {
    const m = MINDS.of(p),
      n = MINDS.of(q);
    ctx(p, q);
    const r = choose('pair', m.lang === 'en' && n.lang !== 'en' ? n.lang : m.lang, m.said);
    if (!r) return null;
    r.used = GAME.t;
    m.said.push(r);
    if (m.said.length > 14) m.said.shift();
    return {
      lang: r.lang,
      b: r.b.map((b, i) => {
        const a = i & 1 ? q : p,
          k = i & 1 ? n : m;
        return { d: b.d && fill(b.d, r.lang, null, k, a, k.f), e: fill(b.e, 'en', null, k, a, k.f), g: b.g, by: a };
      }),
    };
  }
  /* the subtitle: what is spoken, and under it the English when it is Hindi or Marathi. With subtitles set to Hindi or Marathi (SUBS.li, or window.SUBLANG = 'hi', 'mr', 'off') the English is dropped where the speech is in that language */
  function show(b, lang) {
    const S = typeof SUBS !== 'undefined' ? SUBS.langs[SUBS.li] : window.SUBLANG;
    if (S === 'off') return ['', ''];
    if (!b.d) return [b.e, ''];
    return [b.d, S === lang ? '' : b.e];
  }
  /* places people can send you to: [English, Hindi, Marathi, x, z] */
  const SPOTS = [
    ['the Gateway', 'गेटवे', 'गेटवे', 905, 1385],
    ['CSMT', 'सीएसएमटी', 'सीएसएमटी', 1046, -470],
    ['Churchgate station', 'चर्चगेट स्टेशन', 'चर्चगेट स्टेशन', 258, 175],
    ['Marine Drive', 'मरीन ड्राइव', 'मरीन ड्राइव्ह', -110, -200],
    ['Chowpatty', 'चौपाटी', 'चौपाटी', -1500, -2290],
    ['Regal Circle', 'रीगल सर्कल', 'रीगल सर्कल', 790, 1040],
    ['Flora Fountain', 'फ्लोरा फाउंटन', 'हुतात्मा चौक', 690, 285],
    ['Nariman Point', 'नरीमन पॉइंट', 'नरिमन पॉइंट', -350, 700],
    ['Horniman Circle', 'हॉर्निमन सर्कल', 'हॉर्निमन सर्कल', 1062, 250],
    ['Crawford Market', 'क्रॉफ़र्ड मार्केट', 'क्रॉफर्ड मार्केट', 985, -1310],
    ['Walkeshwar', 'वालकेश्वर', 'वाळकेश्वर', -2850, -1430],
    ['Malabar Hill', 'मालाबार हिल', 'मलबार हिल', -2300, -2000],
    ['Opera House', 'ऑपेरा हाउस', 'ऑपेरा हाऊस', -1150, -2330],
    ['Kalbadevi', 'कालबादेवी', 'काळबादेवी', 470, -1500],
    ['Ballard Pier', 'बैलार्ड पियर', 'बॅलार्ड पिअर', 1650, -120],
    ['Colaba Market', 'कोलाबा मार्केट', 'कुलाबा मार्केट', 300, 1870],
    ['Cuffe Parade', 'कफ़ परेड', 'कफ परेड', -80, 1980],
    ['the cricket stadium', 'क्रिकेट स्टेडियम', 'क्रिकेट स्टेडियम', -90, -430],
  ];
  const areaN = (x, z) => {
    const a = PLACES[MINDS.areaIx(x, z)];
    return [a[2], a[3], a[3]];
  };
  return { identity, line, pair, show, trade, SPOTS, ITEMD, areaN, roundNum, ctx, count: () => rows, groups: G, has: g => !!G[g] };
})();
