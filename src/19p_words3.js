/* ============================================================
   19p  WORDS, third part: what people say in Marathi, for somebody who reads Hindi, and the other way round.
        One line each: the English subtitle of the row in 19k_lines.js ~ the same in the reader's language, with the same {names}; {a|b} goes with the pair in the English line,
        [a/b] is the man's and the woman's form of a verb. A row that is changed there and not here simply has its English subtitle again
   ============================================================ */
{
  const X = {};
  const read = (l, T) => {
    for (const q of T.split('\n')) {
      const [e, t] = q.split(' ~ ');
      if (t) X[l + e] = t;
    }
  };
  read(
    'mr',
    `Yes, brother, say it. ~ हो भाऊ, बोला.
What is it, boss? Lost your way? ~ काय झालं बॉस, वाट चुकलात?
Go on, I am listening. ~ बोला ना, [ऐकतोय/ऐकतेय].
Arre, the taxi man! On foot today? ~ अरे, टॅक्सीवाले दादा! आज पायी?
Come here first, you will get soaked! ~ आधी इकडे या, भिजाल!
A good face, first thing in the morning. Speak! ~ सकाळी सकाळी चांगला चेहरा पाहिला. बोला!
Don't stand in the sun, you will melt. ~ उन्हात उभे राहू नका, वितळाल.
It is evening, and you are still wandering about? ~ संध्याकाळ झाली, आणि तुम्ही अजून फिरताय?
Quick, brother, I will miss my train. ~ लवकर बोल भाऊ, ट्रेन चुकेल.
Come, come! Has something happened? ~ या या! काही नवीन झालं का?
Yes. Come to the point. ~ हो. मुद्द्याचं बोला.
Y-yes? I did nothing. ~ ह-हो? मी काहीच केलं नाही.
Come. Will you have some water? ~ ये, पाणी घेणार?
Speak, brother. We are not afraid of anybody. ~ बोल भाऊ, आम्ही कुणाला घाबरत नाही.
A cutting chai? ...Oh, you want to talk. Talk is free. ~ कटिंग देऊ? ...बोलायचंय? बोलणं फुकट आहे.
So late at night? All well? ~ इतक्या रात्री? सगळं ठीक ना?
Brother, first put that {item} down. ~ भाऊ, आधी ते खाली ठेव: {item}.
Speak softly... it is you the police are looking for, no? ~ हळू बोल... पोलीस तुलाच शोधतायत ना?
Arre, look at the state of you. Are you hurt? ~ अरे, ही काय अवस्था? लागलं का?
Back again! Speak. ~ पुन्हा आलात! बोला.
Arre, Arjun bhai! After so long! ~ अरे अर्जुन भाऊ! किती दिवसांनी!
Come, child. What is the hurry? ~ ये बाळा. घाई कशाची आहे?
The order is getting late, brother. Quick! ~ ऑर्डरला उशीर होतोय भाऊ, पटकन!
Any luggage? No? Then talk. ~ सामान आहे का? नाही? मग बोला.
Yes, brother, I was only taking a breath. ~ हो दादा, जरा दमच घेत होतो.
You are the one, aren't you? Who chased the goons away! ~ तूच ना तो? ज्याने गुंडांना पळवलं!
{me}. From {home}. ~ {me}. घर {home}.
{me} is the name. Remember it! ~ {me} नाव आहे. लक्षात ठेवा!
{me}. And you are Arjun, right? I know everything. ~ {me}. आणि तू अर्जुन, ना? आम्हाला सगळं माहीत आहे.
N-name? {me}... why? ~ न-नाव? {me}... का?
{me}. Now you are one of ours. ~ {me}. आता तू आमचाच झालास.
{me}. Everyone says it with respect. ~ {me}. सगळे आदराने नाव घेतात.
What is in a name, child. Still... {me}. ~ नावात काय आहे, बाळा. तरीही... {me}.
{home}. The house is small, the heart is big. ~ {home}. घर लहान आहे, मन मोठं आहे.
{home}. An hour and a half in the local every day, standing. ~ {home}. लोकलमध्ये रोज दीड तास, उभ्याउभ्या.
We live in {home}. Five people, one fan. ~ {home}, तिथे राहतो. पाच माणसं, एक पंखा.
Right here, {home}. I come on foot, like a king! ~ इथेच, {home}. पायी [येतो/येते], राजासारखं!
{home}. My village is far away, but now Mumbai is the village. ~ {home}. गाव दूर आहे, पण आता मुंबईच गाव.
We came from {home} to look around. Everyone runs here! ~ {home}, तिथून आलोय, फिरायला. इथे तर सगळे धावतात!
Wherever the night finds me, that is home. ~ जिथे रात्र होईल, तिथेच घर.
So, how is the day going? ~ मग, दिवस कसा चाललाय?
Just going along. ~ बस, चाललंय.
Excellent! Nobody has pushed me today. ~ छान! आज कुणी धक्का मारला नाही.
Don't ask, brother. Everything is upside down since morning. ~ विचारू नकोस भाऊ, सकाळपासून सगळं उलटं.
Cold tea, hot boss. You understand. ~ चहा थंड, बॉस गरम. समजून घे.
In rain like this even the heart gets wet. ~ अशा पावसात तर मनही भिजतं.
This was the third umbrella. The third! ~ ही तिसरी छत्री होती. तिसरी!
Right now it is the stomach talking, not me. ~ आत्ता पोट बोलतंय, मी नाही.
It is evening. Everything is forgiven. ~ संध्याकाळची वेळ आहे, सगळं माफ.
The first sale is done, now all is well. ~ बोहनी झाली, आता सगळं छान.
My back is broken, my smile is not. ~ कंबर मोडली, पण हसू नाही मोडलं.
The day is done. Now to catch some sleep. ~ दिवस तर संपला, आता झोप काढायचीये.
Rain, strike, whatever happens... at half past twelve the food is on the table. ~ पाऊस, संप, काहीही होवो... साडेबाराला जेवण टेबलावर.
Four hundred cups a day. Two hundred on credit. ~ दिवसाला चारशे कप. दोनशे उधार.
Ginger, cardamom and a little gossip. That is the recipe. ~ आलं, वेलची आणि थोड्या गप्पा. हीच रेसिपी.
Don't bargain, brother. The sea does not bargain. ~ भाव करू नकोस भाऊ, समुद्र भाव करत नाही.
Work? To walk, to sit, to see. ~ काम? चालणं, बसणं, बघणं.
I set out from the Godavari, and I have reached the sea. ~ गोदावरीपासून निघालो होतो, समुद्रापर्यंत आलो.
We clean the street. People think the wind did it. ~ रस्ता आम्ही झाडतो, लोकांना वाटतं वाऱ्याने केलं.
Show them a hand, they don't stop. Show them a camera, they stop. ~ हात दाखवला तर थांबत नाहीत, कॅमेरा दाखवला तर थांबतात.
Twelve hours of duty, and at home also I am the one asking questions. ~ बारा तासांची ड्युटी, आणि घरीही प्रश्न मीच विचारतो.
Twelve hours in this chair. Even the chair is tired. ~ बारा तास खुर्चीत. खुर्चीही दमली.
Forty kilos on my head, and they say, "careful, there are eggs inside". ~ चाळीस किलो डोक्यावर, आणि लोक म्हणतात, "जपून, अंडी आहेत".
My grandfather did this too. The badge is still his. ~ आजोबाही हेच करायचे. बिल्ला त्यांचाच आहे.
Unload, load again. Life is the same. ~ माल उतरवा, माल चढवा. आयुष्यही तसंच.
From the dock to the market, from the market to the shop. The whole city is on our shoulders. ~ गोदीतून बाजारात, बाजारातून दुकानात. अख्खं शहर आमच्या खांद्यावर.
I built twenty-seven floors. Now they don't let me in. ~ सत्तावीस मजले बांधले. आता आत जाऊ देत नाहीत.
Lay the brick straight and the wall is straight. A man also. ~ वीट सरळ ठेवली की भिंत सरळ. माणूसही.
A pizza in ten minutes, a bridge in ten years. ~ दहा मिनिटांत पिझ्झा, दहा वर्षांत पूल.
They open the door, they see the food. Not me. ~ लोक दार उघडतात, जेवण बघतात. मला नाही.
Everything is fresh! Even yesterday's is fresh! ~ सगळं ताजं आहे! कालचंही ताजं आहे!
Once the wind was strong, and the whole shop flew away. ~ एकदा वारा जोरात होता, अख्खं दुकान उडालं.
When a balloon bursts, everybody laughs. For me, twenty rupees have burst! ~ फुगा फुटला की सगळे हसतात. माझे तर वीस रुपये फुटले!
Dadar flower market, three in the morning. The sweetest-smelling crowd in the city. ~ पहाटे तीन वाजता दादर फुलबाजार. शहरातली सर्वात सुगंधी गर्दी.
See the shoe, know the man. Yours says: you brake a lot. ~ बूट बघा, माणूस समजा. तुमचा सांगतो: ब्रेक फार मारता.
People read on the phone now. But who will wrap a vada pav in a phone? ~ आता लोक मोबाइलवर वाचतात. पण वडापाव मोबाइलमध्ये कोण गुंडाळणार?
My hands have burned. The taste never has. ~ हात भाजले, पण चव कधी करपली नाही.
The shop is small, but the whole world is inside. ~ दुकान लहान आहे, पण आत अख्खं जग आहे.
They made me open forty pieces, and bought one handkerchief. ~ चाळीस कपडे उघडायला लावले, एक रुमाल घेतला.
Reading a doctor's handwriting, that is the real education. ~ डॉक्टरांचं अक्षर वाचणं, हेच खरं शिक्षण.
Flour, rice, and all the news of the lane. ~ पीठ, तांदूळ, आणि गल्लीतल्या सगळ्या बातम्या.
Doctors forbid it. That is why it sells. ~ डॉक्टर नको म्हणतात, म्हणूनच तर खपतं.
The rain comes, the fuse goes, and my shop runs. ~ पाऊस आला, फ्यूज गेला, आपलं दुकान चाललं.
Brun maska and strong tea. The same menu for a hundred years. ~ ब्रुन मस्का आणि कडक चहा. शंभर वर्षं हाच मेनू.
While measuring the man we also measure his worries. ~ माप घेता घेता माणसाची काळजीही मोजतो.
Half the city meets here, and quarrels here too. ~ अर्धं शहर इथेच भेटतं, आणि इथेच भांडतं.
I came out to bring the blood pressure down. The horns put it up again. ~ ब्लड प्रेशर कमी करायला निघालो, हॉर्न ऐकून वाढलं.
I am on holiday. Even work does not tire me this much. ~ सुट्टीवर आहे. इतकं तर कामातही [दमत/दमत] नाही.
Now I do nothing, and it takes the whole day. ~ आता काहीच करत नाही, आणि त्यातच दिवस जातो.
Like you, brother. Pain in the back, strength in the meter. ~ तुझ्यासारखंच, भाऊ. कंबरेत दुखणं, मीटरमध्ये दम.
Studies are going on. Meaning, the book is in the bag. ~ अभ्यास चालू आहे. म्हणजे, पुस्तक बॅगेत आहे.
Preparing for the government exam. Fifth year. ~ सरकारी परीक्षेची तयारी. पाचवं वर्ष.
Add and subtract all day. At the end of the month nothing remains. ~ दिवसभर बेरीज, वजाबाकी. महिनाअखेरीस उरत काहीच नाही.
Everyone says "it is my own money". Yes, but fill in the form! ~ सगळे म्हणतात, "आपलेच पैसे आहेत". हो, पण फॉर्म तर भरा!
At night the server cries, and I stay awake. ~ रात्री सर्व्हर रडतो, आणि मी [जागतो/जागते].
I write poetry, to sell soap. ~ साबण विकायला कविता [लिहितो/लिहिते].
The ship goes to London. I go to Kurla. ~ जहाज लंडनला जातं, मी कुर्ल्याला.
Market up, the boss is a hero. Market down, it is my fault. ~ बाजार वर तर साहेब हिरो, बाजार खाली तर माझी चूक.
English all night, Marathi at home in the morning, silence in my dreams. ~ रात्रभर इंग्रजी, सकाळी घरी मराठी, स्वप्नात गप्प.
I am a tailor. From a man's trousers I can tell his life. Yours are tired. ~ मी टेलर. पँट बघून आयुष्य सांगतो. तुमचं दमलेलं आहे.
Electrical work. In the monsoon we are the heroes. ~ विजेचं काम. पावसाळ्यात आम्ही हिरो असतो.
While teaching the children I have learned something too. ~ मुलांना शिकवता शिकवता मीही काहीतरी [शिकलो/शिकले].
I am a nurse. They say thank you to the doctor, and give me the chocolate. ~ रुग्णालयात नर्स आहे. लोक डॉक्टरांना थँक्यू म्हणतात, मला चॉकलेट देतात.
We cook for weddings. I have fed four thousand people, and eaten standing. ~ लग्नाचं जेवण बनवतो. चार हजार लोकांना वाढलं, स्वतः उभ्याने खाल्लं.
First in the procession, last at the dinner. ~ वरातीत आम्ही पुढे, जेवणात आम्ही मागे.
I have seen the film three hundred times. The end is still the same. ~ चित्रपट तीनशे वेळा पाहिला. शेवट आजही तोच आहे.
I sell old books. On the first page there is always a name, never an address. ~ जुनी पुस्तकं विकतो. पहिल्या पानावर सगळ्यांची नावं, पत्ता कुणाचाच नाही.
Welder in the docks. The ship is bigger than my building. ~ गोदीत वेल्डर. जहाज माझ्या बिल्डिंगपेक्षा मोठं असतं.
I run a home. It is harder than driving a taxi, let me tell you. ~ घर चालवते. टॅक्सी चालवण्यापेक्षा अवघड आहे, सांगून ठेवते.
I make tea hot, and people's quarrels cold. ~ चहा करतो, आणि लोकांची भांडणं थंड करतो.
I give voices to films. Somebody else's face, my scream. ~ चित्रपटांना आवाज [देतो/देते]. चेहरा दुसऱ्याचा, किंकाळी माझी.
I work on film sets. I hold the umbrella for the hero, and get wet myself. ~ चित्रपटाच्या सेटवर काम. हिरोवर छत्री धरतो, स्वतः भिजतो.
We sell chillies, but the tongue is sweet. ~ मिरची विकतो, पण जीभ गोड आहे.
I sew. The cloth never lies. The customer does. ~ शिवणकाम करते. कापड खोटं बोलत नाही, गिऱ्हाईक बोलतं.
I have a beauty parlour. They come to cut their hair, and leave with a lighter heart. ~ पार्लर आहे माझं. लोक केस कापायला येतात, मन हलकं करून जातात.
Fifty tiffins every day. If there is less salt, fifty phone calls. ~ रोज पन्नास डबे. मीठ कमी झालं तर पन्नास फोन.
I mend umbrellas. Four months a king, eight months at leisure. ~ छत्र्या दुरुस्त करतो. चार महिने राजा, आठ महिने निवांत.
Come on, tell me a story. ~ एखादा किस्सा सांगा ना.
My mother gave me one pearl and said, sell it in times of trouble. ~ आईने एक मोती दिला होता, म्हणाली, अडचणीत विक.
Fifteen years now. Trouble came many times. I never sold the pearl. ~ पंधरा वर्षं झाली. अडचणी खूप आल्या, मोती विकला नाही.
My brother and I went to school on one bicycle. ~ माझा भाऊ आणि मी एकाच सायकलवर शाळेत जायचो.
He is in Dubai now, the bicycle is with me. The bell still rings. ~ आज तो दुबईत आहे, सायकल माझ्याकडे. घंटी अजून वाजते.
Once I lost a slipper in the local. I threw the other one after it, so that somebody would get a pair. ~ एकदा लोकलमध्ये एक चप्पल राहिली. दुसरीही टाकून दिली, कुणाला तरी जोडी मिळू दे.
Next day a man was sitting there wearing them. I said nothing. ~ दुसऱ्या दिवशी एक माणूस तीच घालून बसला होता. मी गप्प.
My father switched on the radio every day at eight. ~ बाबा रोज आठ वाजता रेडिओ लावायचे.
He is gone, but at eight my hand still goes to the knob. ~ ते आता नाहीत, पण आठ वाजता हात आपोआप जातो.
I won a lottery once. Seven hundred rupees. ~ एकदा लॉटरी लागली होती. सातशे रुपये.
I gave sweets to the whole lane. It cost eight hundred. ~ अख्ख्या गल्लीला मिठाई वाटली. आठशे लागले.
"We will meet when the rain stops," {she|he} said. ~ "पाऊस थांबला की भेटू," {ती म्हणाली होती|तो म्हणाला होता}.
That was the monsoon of '98. I still go out with an umbrella. ~ तो अठ्ठ्याण्णवचा पाऊस होता. मी आजही छत्री घेऊनच [निघतो/निघते].
In my village I was the fastest runner. ~ गावात मी सर्वात वेगाने [धावायचो/धावायचे].
Then I came here and found that here everybody runs. ~ इथे आल्यावर कळलं, इथे तर सगळेच धावतात.
One day the chaiwala would not take my money. He said, your face is not right today. ~ एके दिवशी चहावाल्याने पैसे घेतले नाहीत. म्हणाला, आज तुझा चेहरा ठीक नाही.
From that day this city has been mine. ~ बस, त्या दिवसापासून हे शहर आपलं.
My buffalo was called Rani. Her milk paid for my ticket to Mumbai. ~ माझ्या म्हशीचं नाव राणी. मुंबईचं तिकीट तिच्याच दुधातून आलं.
With my first salary I had her portrait made. ~ पहिल्या पगारातून तिचा फोटो काढून घेतला.
I ran away from home to see a film. In the next row sat my father. ~ घरून पळून चित्रपट बघायला [गेलो/गेले]. पुढच्या रांगेत बाबा बसले होते.
We did not see each other. To this day. ~ दोघांनी एकमेकांना पाहिलं नाही. आजपर्यंत.
A crow comes to my window every day. ~ एक कावळा रोज माझ्या खिडकीत येतो.
First he took bread. Now he leaves shiny buttons. He is paying the bill! ~ आधी पोळी न्यायचा. आता चमकदार बटणं ठेवून जातो. बिल भरतो!
I am not in my own wedding photograph. ~ माझ्याच लग्नाच्या फोटोत मी नाही.
I had gone to get the photographer some water. ~ फोटोग्राफरसाठी पाणी आणायला [गेलो होतो/गेले होते].
A gentleman came every day and took two cups. One he put in front of him and never drank. ~ एक साहेब रोज यायचे, दोन कप घ्यायचे. एक समोर ठेवायचे, प्यायचे नाहीत.
In somebody's memory. I never charged him for the second. ~ कुणाच्या तरी आठवणीत. दुसऱ्याचे पैसे मी कधीच घेतले नाहीत.
A rich man asked me how to be happy. I said, hold my pot. ~ एका शेठने विचारलं, सुखी कसं राहू? मी म्हटलं, माझा कमंडलू धर.
After two minutes he said, it is heavy. I said, then put it down. ~ दोन मिनिटांनी म्हणाला, जड आहे. मी म्हटलं, मग खाली ठेव.
At night every light in the building goes off, except one. ~ रात्री बिल्डिंगचे सगळे दिवे विझतात, एक विझत नाही.
There is an old lady on the fourth floor. She says, "You are awake, so I will be too." ~ चौथ्या मजल्यावर एक आजी आहेत. म्हणतात, "तू जागतोस, तर मीही."
Once I was loading a bride's trunk, and the train began to move. ~ एकदा नवरीची पेटी चढवत होतो, तोच ट्रेन सुटली.
For three stations I was a wedding guest. ~ तीन स्टेशनं मी वऱ्हाडी होतो.
Pouring rain, and the order? One cup of ice cream. ~ धो धो पाऊस, आणि ऑर्डर काय? एक कप आइसक्रीम.
When I got there an old man said, "Half is yours." We ate it sitting on the stairs. ~ पोहोचल्यावर एक आजोबा म्हणाले, "अर्धं तुझं." जिन्यावर बसून खाल्लं.
In every building I worked on I have written my name under the stairs. ~ जिथे जिथे काम केलं, तिथे जिन्याखाली माझं नाव लिहिलंय.
Inside the cement. Nobody will see it, but it will stay. ~ सिमेंटच्या आत. कुणाला दिसणार नाही, पण राहील.
Once my broom found a gold bangle. I gave it in at the police station. ~ एकदा झाडताना सोन्याचं कडं सापडलं. पोलीस ठाण्यात दिलं.
The owner came with sweets. She said, "One can find a bangle again. Not a person like you." ~ मालकीणबाई मिठाई घेऊन आल्या. म्हणाल्या, "कडं पुन्हा मिळालं असतं, तुमच्यासारखा माणूस नाही."
I sold my first paper in '82. The headline said: "The rains are late." ~ पहिला पेपर ब्याऐंशीत विकला. हेडलाइन होती: "पाऊस लांबला."
Yesterday's headline? "The rains are late." ~ कालची हेडलाइन? "पाऊस लांबला."
At three in the night a woman got in and said, hospital, quick! ~ रात्री तीनला एक बाई बसल्या, म्हणाल्या, दवाखाना, लवकर!
The baby came on the back seat. They named him Sarathi, the charioteer. ~ बाळ मागच्या सीटवरच झालं. नाव ठेवलं "सारथी".
Once I carried a whole library up six floors, no lift. ~ एकदा अख्खं ग्रंथालय उचललं, सहा मजले, लिफ्टशिवाय.
The owner said, keep one book. I took the dictionary. It was the heaviest. ~ मालक म्हणाले, एक पुस्तक ठेव. मी शब्दकोश घेतला. सर्वात जड तोच होता.
One madam bought one every day, ate half, and gave half to the dog. ~ एक मॅडम रोज एक घ्यायच्या, अर्धा खायच्या. अर्धा कुत्र्याला.
She does not come any more. The dog does. I give him a whole one. ~ त्या आता येत नाहीत. कुत्रा येतो. मी त्याला अख्खा देतो.
I have only one story, and I have told it. ~ एकच किस्सा आहे माझ्याकडे, तो सांगितला.
The doctor said, "Do five kilometres every day." I said, "By the meter, or without?" ~ डॉक्टर म्हणाले, "रोज पाच किलोमीटर चाला." मी म्हटलं, "मीटरने, की मीटरशिवाय?"
Mumbai has two seasons: rain, and "any minute now". ~ मुंबईत दोनच ऋतू: एक पाऊस, आणि एक "बस, आता येईल".
A passenger said, "Take the short cut." So I dropped him right there. That was the shortest. ~ एक पॅसेंजर म्हणाला, "शॉर्टकटने चला." मी तिथेच उतरवलं. सर्वात जवळचा रस्ता तोच होता.
My horn broke down. For three days people kept asking, "Brother, is everything all right at home?" ~ माझा हॉर्न बिघडला होता. तीन दिवस लोक विचारत होते, "भाऊ, घरी सगळं ठीक ना?"
The map lady said, "You have arrived." I was facing the open sea. ~ नकाशावाल्या मॅडम म्हणाल्या, "तुम्ही पोहोचलात." मी समुद्रासमोर होतो.
The umbrella man said, "Lifetime guarantee." He did not say whose lifetime. ~ छत्रीवाला म्हणाला, "लाइफटाइम गॅरंटी." कुणाचं लाइफ, ते नाही सांगितलं.
Ha ha! I will tell this one at home. ~ हा हा! हा घरी [सांगेन/सांगेन].
Stop it, brother, my stomach hurts! ~ अरे पुरे भाऊ, पोट दुखलं!
You are too much! Keep people laughing like this. ~ तू पण ना! असंच हसवत राहा.
...Was that a joke? ~ ...हा विनोद होता?
Brother, you stay with the taxi. ~ भाऊ, तुम्ही टॅक्सीच चालवा.
Wow, what a {cloth}! First class. ~ वा! काय {cloth} आहे! एकदम झकास.
This road runs on your tea. ~ तुमच्या चहावरच हा रस्ता चालतो.
This road is cleaner than my taxi. That is your work. ~ हा रस्ता माझ्या टॅक्सीपेक्षा स्वच्छ आहे. हे तुमचं काम.
You stay awake, that is why the building sleeps in peace. ~ तुम्ही जागता, म्हणून बिल्डिंग शांत झोपते.
So much weight, and with such style! I salute you, brother. ~ इतकं वजन, आणि इतक्या ऐटीत! सलाम आहे भाऊ.
On time even in this weather? You are something, friend. ~ अशा हवेतही वेळेवर? कमाल आहेस यार.
Maharaj, it is peaceful just to stand near you. ~ महाराज, तुमच्याजवळ नुसतं उभं राहिलं तरी शांती मिळते.
I could smell it from the last signal. Wonderful. ~ सुगंध तर पुढच्या सिग्नलपर्यंत येतोय.
Arre! Thank you, brother. You made my day. ~ अरे! धन्यवाद भाऊ. दिवस छान गेला.
Really? Nobody says it at home. ~ खरंच? घरी तर कुणी म्हणत नाही.
Live long, child. ~ सुखी राहा बाळा.
Nobody says such things, brother. I will remember it. ~ असं कुणी म्हणत नाही भाऊ. लक्षात राहील.
All right, all right. ~ ठीक आहे, ठीक आहे.
Such a serious face? Did you just pay your taxes? ~ इतका गंभीर चेहरा? आत्ताच कर भरला का?
What are you looking for in that phone? The world is over here! ~ फोनमध्ये काय शोधताय? जग तर इकडे आहे!
Sir, the whistle is in tune today! ~ साहेब, आज शिट्टी सुरात आहे!
Is this tea, or did you only threaten the water? ~ हा चहा आहे, की पाण्याला धमकी दिलीये?
Is that so! Have you seen your own taxi? ~ अस्सं का! स्वतःची टॅक्सी पाहिलीये?
I will see you for that! ...Ha ha. ~ बघूनच [घेतो/घेते] तुला! ...हा हा.
Keep the jokes for your friends. ~ मस्करी आपल्या मित्रांशी करा.
...What did I do? ~ ...मी काय केलं?
Hey, hero, out of the way! ~ ए हिरो, बाजूला हो!
Did you leave your brains at home? ~ अक्कल घरी ठेवून आलात का?
Even my meter has more sense than you. ~ माझा मीटरही तुमच्यापेक्षा शहाणा आहे.
Oy! Say that again if you dare! ~ ए! पुन्हा बोलून दाखव!
Put a brake on that tongue, or I will. ~ जिभेला ब्रेक लाव, नाहीतर मी [लावेन/लावेन].
...My mistake, brother, let me go. ~ ...चूक झाली भाऊ, जाऊ द्या.
Speak with respect! ~ नीट आदराने बोला!
Spit out that anger, child. ~ राग सोडून दे, बाळा.
Listen, everyone! The taxi man is abusing people! ~ ऐका सगळे! टॅक्सीवाला शिव्या देतोय!
No time. Abuse me later. ~ वेळ नाही. शिव्या नंतर दे.
Come on, let us see who has the strength. ~ ये, बघू कुणात दम आहे.
Right, come on! ~ चल, ये!
Are you crazy? ~ वेडा आहेस का?
Here, have a tea on me. ~ हे घ्या, चहा प्या.
Bhaiya, you are a saint! That is half a vada pav, guaranteed. ~ दादा, तू तर देवमाणूस! अर्धा वडापाव पक्का.
Arre, brother... thank you from the heart. ~ अरे भाऊ... मनापासून धन्यवाद.
The first time somebody gave without my asking. ~ पहिल्यांदाच कुणी न मागता दिलं.
Be happy. May you find the road clear. ~ सुखी राहा. वाट मोकळी मिळो.
An advance? Good, then the next tea is free. ~ अ‍ॅडव्हान्स? ठीक आहे, पुढचा चहा फुकट.
We eat what we earn, brother. Keep it. ~ कष्टाचं खातो, भाऊ. ठेवा.
Put it back. And yes, use your indicator. ~ परत ठेवा. आणि हो, इंडिकेटर देत जा.
Come, I will drop you. The taxi is standing there. ~ चला, सोडतो. टॅक्सी तिकडे उभी आहे.
Really? Come, let us go! ~ खरंच? चला चला!
I am only going close by, brother. Thank you. ~ जवळच जायचंय भाऊ, धन्यवाद.
{Brother|Madam}, a little to the side, please. ~ {भाऊ|मॅडम}, जरा बाजूला व्हाल का?
Yes, yes, come. ~ हो हो, या.
Is the road in your name? ~ रस्ता तुमच्या नावावर आहे का?
Get away from here, there is going to be trouble. ~ इथून निघा, काहीतरी गडबड होणार आहे.
Is it? All right, I am going. Thank you. ~ असं? बरं, [जातो/जाते]. धन्यवाद.
Don't frighten people, brother. All is well here. ~ घाबरवू नका भाऊ, इथे सगळं ठीक आहे.
Forgive me, {brother|madam}, it was my mistake. ~ माफ करा {भाऊ|मॅडम}, चूक माझी होती.
Come on, it happens. ~ चला, होतं असं.
What will sorry do? It still hurt. ~ सॉरीने काय होणार? दुखलं तर ना.
Sorry for what? ~ कशाची माफी?
Yes... only my heart is racing. ~ हो... फक्त हृदय धडधडतंय.
I will go now. Take care. ~ निघतो. काळजी घ्या.
All right, brother. Go safely. ~ बरं भाऊ, जपून.
We will meet again. Mumbai is small. ~ पुन्हा भेटू. मुंबई लहान आहे.
The road itself is the destination, child. ~ वाट हेच मुक्काम आहे, बाळा.
Arre, finish the conversation! ~ अरे, बोलणं तर पूर्ण करा!
He left! People these days... ~ गेला! आजकालची माणसं...
Say something, the meter is running. ~ बोला तरी, मीटर चालू आहे.
All right, you think. I am off. ~ बरं, तुम्ही विचार करा, मी [चाललो/चालले].
Enough, brother. The interview is over. ~ पुरे भाऊ, मुलाखत संपली.
I told you this already, no? ~ हे तर सांगितलं होतं ना?
Arre! What was that? ~ अरे! हे काय झालं?
This is {crew} territory. They take hafta from every shop. ~ {crew}: त्यांचा भाग आहे. प्रत्येक दुकानाकडून हप्ता घेतात.
It is union area now. The hafta has stopped! ~ आता युनियनचा भाग आहे. हप्ता बंद!
Here? The pigeons rule. ~ इथे? कबुतरांचं राज्य आहे.
Near {mplace} somebody was looking for a taxi man. The name was Arjun. ~ {mplace}: तिथे कुणीतरी टॅक्सीवाल्याला शोधत होतं. अर्जुन नाव सांगितलं.
Last night the {crew} came. They emptied the cash box. ~ काल रात्री आले होते: {crew}. गल्ला रिकामा करून गेले.
Since the union came, the shopkeepers open their shutters without fear. ~ युनियन आली, तेव्हापासून दुकानदार न घाबरता शटर उघडतात.
There is a fight at {rplace}! Go quickly! ~ {rplace}: तिथे राडा सुरू आहे! लवकर जा!
A police jeep is going round. They are looking for somebody like you. ~ पोलिसांची गाडी फिरतेय. तुमच्यासारख्या कुणालातरी शोधतायत.
The road is closed over there, they have put up barricades. ~ तिकडे रस्ता बंद आहे, बॅरिकेड लावलेत.
{street} is completely jammed. ~ {street}: पूर्ण जॅम.
Somebody has left something there. {anitem}, I think. ~ तिथे कुणीतरी काहीतरी ठेवून गेलंय. {anitem}, बहुतेक.
Somebody dropped money there. I did not pick it up. ~ तिथे कुणाचे तरी पैसे पडलेत. मी नाही उचलले.
Look at the clouds. It will pour in ten minutes. ~ ढग बघा. दहा मिनिटांत कोसळेल.
It will stop in a little while. Have tea till then. ~ थोड्या वेळात थांबेल. तोवर चहा घ्या.
The sky is clear today. The umbrella can stay at home. ~ आज आभाळ स्वच्छ आहे. छत्री घरीच बरी.
Somebody is waving for a taxi over there. ~ तिथे कुणीतरी टॅक्सीसाठी हात हलवतंय.
At night there is a race along the sea. ~ रात्री समुद्राकाठी शर्यत लागते.
The tea at that stall is number one. ~ तिकडच्या टपरीवर चहा एक नंबर आहे.
News? You yourself are the news, brother. ~ बातमी? बातमी तर तू स्वतःच आहेस, भाऊ.
The train is late, the people even later. ~ ट्रेनला उशीर, लोकांना त्याहून उशीर.
Tomatoes are dear again. We will have to eat looking at a photo. ~ टोमॅटो पुन्हा महागले. आता फोटो बघून जेवावं लागेल.
Nothing. The same crowd, the same horns. ~ काही नाही. तीच गर्दी, तेच हॉर्न.
{Brother|Madam}, how do I get to {place}? ~ {भाऊ|मॅडम}, {place}: कसं जायचं?
{place}? There it is, in front! ~ {place}? ते काय, समोर!
{place}? Straight along {st1}. {min} minutes on foot. ~ {place}? {st1}, अगदी सरळ. पायी {min} मिनिटं.
{place}? Go straight along {st1}, then {turn} on {st2}. {min} minutes on foot. ~ {place}? {st1} सरळ जा, मग {st2}, {turn}. पायी {min} मिनिटं.
You are a taxi driver, and you ask me! ~ टॅक्सीवाले असून मला विचारताय!
I am lost myself, brother! Wait, let us look in the phone. ~ मीच [हरवलोय/हरवलेय] भाऊ! थांब, फोनमध्ये बघू.
...That way! The phone says that way. ~ ...तिकडे! फोन म्हणतो तिकडे.
{rs} rupees. The conversation is free. ~ {rs} रुपये. गरमागरम गप्पा फुकट.
Here, piping hot! {rs} rupees. ~ हे घ्या, गरमागरम! {rs} रुपये.
No money? Then come later, brother. ~ पैसे नाहीत? मग नंतर या भाऊ.
It is too much. Come down a little. ~ जास्त आहे. थोडं कमी करा ना.
All right, for you, {rs}. Don't tell anybody. ~ चला, तुमच्यासाठी {rs}. कुणाला सांगू नका.
One price. The same even if my mother comes. ~ एकच भाव. माझी आई आली तरी हाच.
Nothing, forget it. ~ काही नाही, जाऊ द्या.
As you wish. ~ जशी तुमची मर्जी.
Did you see the match yesterday? ~ काल मॅच पाहिली?
See it? I switched the television off. ~ कसली पाहतो, टीव्हीच बंद केला.
Understood. ~ समजलं.
When will you pay me back? ~ उधारी कधी देणार?
Next month. ~ पुढच्या महिन्यात.
You said that last month also. ~ हे तू मागच्या महिन्यातही म्हणाला होतास.
See? I stick to my word! ~ बघितलं? मी शब्दाचा पक्का आहे!
I don't feel like going to office in this rain. ~ अशा पावसात ऑफिसला जावंसं वाटत नाही.
I don't feel like it without rain either. ~ पावसाशिवायही कुठे वाटतं.
This is the 5:42 fast, isn't it? ~ पाच बेचाळीसची फास्ट ना?
It is fast only in name, brother. ~ फास्ट फक्त नावाला, भाऊ.
What is your attendance? ~ हजेरी किती आहे?
Seventy-four. ~ चौऱ्याहत्तर.
When is the memorial service? ~ शोकसभा कधी आहे?
The boss said, "Go home and rest." ~ बॉस म्हणाले, "घरी जा, आराम करा."
Oh, good! ~ अरे वा!
"And keep answering the mails." ~ "आणि मेलला उत्तरं देत राहा."
Speak softly... those people came again. ~ हळू बोल... ते लोक पुन्हा आले होते.
For hafta? ~ हप्ता घ्यायला?
What else, to say hello? ~ मग काय, नमस्कार करायला?
Did you hear? The taxi men cleared out the den! ~ ऐकलंस? टॅक्सीवाल्यांनी अड्डा रिकामा केला!
Which taxi man? ~ कोण टॅक्सीवाला?
The one with the cap... Arjun! ~ अरे तोच, टोपीवाला... अर्जुन!
Have you lost weight? ~ वजन कमी केलंस का?
No, I bought a bigger shirt. ~ नाही, शर्ट मोठा घेतला.
The eyes are shut in this photo. ~ फोटोत डोळे बंद आहेत.
Take it again. ~ पुन्हा काढ.
Now yours are shut! ~ आता तुझे बंद आहेत!
Why didn't you pick up the phone? ~ फोन का नाही उचललास?
I was in a meeting. ~ मीटिंगमध्ये [होतो/होते].
I could hear bhelpuri behind you! ~ मागून भेळपुरीचा आवाज येत होता!
It is late. What will we say at home? ~ उशीर झाला. घरी काय सांगायचं?
The train was late. ~ ट्रेनला उशीर झाला.
How much more can we blame that poor train? ~ बिचाऱ्या ट्रेनला किती बदनाम करायचं?
How much is it? ~ कितीला दिलं?
A hundred. ~ शंभरला.
They give it for fifty over there. ~ तिकडे पन्नासला देतात.
Then buy it there! ~ मग तिकडूनच घ्या ना!
Look at the sea, how calm it is. ~ समुद्र बघ, किती शांत आहे.
Nothing like our housing society's meeting. ~ आपल्या सोसायटीच्या मीटिंगसारखा अजिबात नाही.
Don't feed the pigeons, it is not allowed. ~ कबुतरांना दाणे टाकू नका, मनाई आहे.
I am not feeding them. It is falling. ~ मी नाही [टाकत/टाकत], पडतायत.
These shoes were new! ~ हे बूट नवे होते!
Were. ~ होते.
Can I pay by phone? ~ फोनने पैसे चालतील?
You can. But the network comes on foot. ~ चालतील, पण नेटवर्क पायी चालतं.
You will come to the wedding, no? ~ लग्नाला येणार ना?
What is the food? ~ जेवण काय आहे?
First the gift, then the menu! ~ आधी आहेर, मग मेनू!
Had your tea? ~ चहा झाला?
Yes. ~ झाला.
And breakfast? ~ नाश्ता?
That was it. ~ तोच तर होता.
How is your back? ~ कंबर कशी आहे?
It is there. ~ आहे.
That is already something. ~ हेही खूप आहे.
Brother, which way is the Gateway? I have been round the same bus stop three times! ~ दादा, गेटवे कुठे आहे? एकाच बसस्टॉपच्या तीन फेऱ्या झाल्या!
One minute, is it true? Somebody from the taxi stand beat up the hafta people? ~ एक मिनिट, खरं का? टॅक्सी स्टँडवरच्या कुणीतरी हप्तेवाल्यांना मारलं?
Bhaiya, tell me truly. Listen to the heart, or to the job? ~ दादा, खरं खरं सांग. मनाचं ऐकायचं, की नोकरीचं?
Brother, you know the roads. Will I reach {home} by eight? ~ भाऊ, तुम्हाला रस्ते माहीत आहेत. आठपर्यंत {home} गाठता येईल का?
That way. Go towards the sea, and follow the pigeons. ~ तिकडे. समुद्राच्या दिशेने जा, कबुतरांच्या मागोमाग.
Come, I will drop you there myself. ~ चला, मीच सोडतो.
I only look at the meter, not at the road. ~ मी तर फक्त मीटर बघतो, रस्ता नाही.
Thank you, brother! You are the only one who told me straight. ~ थँक्यू दादा! तुम्हीच सरळ सांगितलंत.
I see... so now there are two of us. ~ अच्छा... म्हणजे आपण दोघं झालो.
I knew it! I will tell the whole building! ~ मला माहीत होतं! अख्ख्या बिल्डिंगला [सांगेन/सांगेन]!
Yes, yes. Taller. With the same cap. I understand. ~ हो हो. उंच. टोपीही हीच. [समजलो/समजले].
Everybody. The chaiwala, the tailor, and the tailor's brother, who was not even there. ~ सगळ्यांनी. चहावाल्याने, टेलरने, आणि टेलरच्या भावाने, जो तिथे नव्हताच.
The job. The heart also has to pay rent. ~ नोकरीचं. मनालाही भाडं द्यावं लागतं.
Papa will never forgive you. Thank you, bhaiya! ~ बाबा तुला कधीच माफ करणार नाहीत. थँक्यू दादा!
Papa says the same. Maybe he was also a taxi man. ~ बाबाही हेच म्हणतात. तेही बहुतेक टॅक्सीवालेच होते.
I have not had better advice this year. ~ याहून चांगला सल्ला यंदा मिळाला नाही.
...In the morning. Maybe. ~ ...सकाळी. बहुतेक.
I knew it. Here, my own vada pav. Don't argue. ~ माहीत होतं मला. हे घे, माझा वडापाव. वाद नको.
Take the train. I am speaking against my own business. ~ ट्रेन पकडा. स्वतःच्याच धंद्याविरुद्ध बोलतोय.
For the first time I meet an honest taxi man! ~ पहिल्यांदाच प्रामाणिक टॅक्सीवाला भेटला!
Respect, brother. Nobody at home will believe it. ~ मानलं भाऊ. घरी कुणाचा विश्वास बसणार नाही.
Not now, brother, no time at all! ~ आत्ता नाही भाऊ, अजिबात वेळ नाही!
Oy! Look where you are driving! ~ अरे ए! बघून चालव ना!
Arre! I am rather fond of my life! ~ अरे! जीव प्यारा आहे मला!
This is a road, not a runway! ~ हा रस्ता आहे, धावपट्टी नाही!
Did you win your licence in a lottery? ~ लायसन्स लॉटरीत मिळालं का?
Arre! You gave me a full bath! ~ अरे! अख्खी आंघोळ घातली!
Who will wash these clothes? Your taxi? ~ कपडे कोण धुणार? तुझी टॅक्सी?
Can't you see the puddle? ~ डबकं दिसत नाही का?
My ears have burst! Enough! ~ कान फुटले! पुरे कर!
Will we fly away from your horn? ~ हॉर्नने उडून जाऊ का आम्ही?
Oh my! That was a hard one! ~ अरे बापरे! जोरात धडकली!
There goes the headlight! Five thousand gone! ~ गेला हेडलाइट! पाच हजारांचा चुना!
Both will say "not my fault". ~ दोघं म्हणतील "माझी चूक नाही".
Hey! Leave him alone! ~ ए! सोड त्याला!
Why are you hitting him? What did he do? ~ का मारतोयस? त्याने काय केलं?
Arre! He knocked the man down! ~ अरे! माणसाला उडवलं!
Bring water! Quick, water! ~ पाणी आणा! लवकर, पाणी!
Get them, Arjun! Today we settle the account! ~ मार अर्जुन! आज हिशेब चुकता!
Bravo, maestro! ~ वा उस्ताद!
A fight! A fight! Come here! ~ भांडण! भांडण! इकडे या!
Somebody separate them! ~ अरे कुणीतरी सोडवा!
Get back! It is going to blow! ~ मागे व्हा! फुटेल!
Fire! There is a fire! ~ आग! आग लागली!
Not water! Throw sand! ~ पाणी नको, वाळू टाका!
O brother... who is that {item} for? ~ ए भाऊ... ते कुणासाठी आहे: {item}?
Careful! Look what he has in his hand. ~ जपून! त्याच्या हातात बघा.
Oh no, my washing is on the roof! ~ अरे माझे कपडे गच्चीवर आहेत!
Move a little, brother, my back is getting wet. ~ जरा सरका ना भाऊ, पाठ भिजतेय.
This calls for hot bhajiya. ~ अशा वेळी गरम भजी हवीत.
Thank you, brother! Always stop like that. ~ धन्यवाद भाऊ! असंच थांबत जा.
Oh wow! A taxi stopped! ~ अरे वा! टॅक्सी थांबली!
Hello, police? Yes, come quickly! {street}! ~ हॅलो, पोलीस? हो, लवकर या! {street}!
Easy... hold my hand. ~ जपून... हात धरा.
Are you hurt? Get up slowly. ~ लागलं तर नाही? हळूच उठा.
Thank you... I am all right. ~ धन्यवाद... ठीक आहे मी.
Oh, he fell! ~ अरे पडला!
O brother, are you hurt? ~ ओ भाऊ, लागलं तर नाही?
Arre! He took the car! ~ अरे! गाडी घेऊन गेला!
What did the car do to you? ~ गाडीने काय बिघडवलंय तुझं?
Bravo, bravo! One more! ~ वा वा! अजून एक!
O Arjun bhai! How are you? ~ ओ अर्जुन भाऊ! कसे आहात?
Arjun! Tea later, for sure! ~ अर्जुन! चहा नंतर, नक्की!
That is the one... don't look there. ~ तोच आहे... तिकडे बघू नका.
I have not forgotten! ~ [विसरलो/विसरले] नाहीये मी!
It is him! The taxi union man! ~ हाच तो! टॅक्सी युनियनवाला!
Enough! If you have the courage, talk to me! ~ बास! हिंमत असेल तर माझ्याशी बोल!
Put the phone down, please. I will set everything right. ~ फोन ठेवा ना. मी सगळं ठीक करतो.
...All right. But first go and apologise to him. ~ ...ठीक आहे. पण आधी त्याची माफी माग.
You should have thought of that earlier. ~ हे आधी विचारात घ्यायचं होतं.
Keep this fifty, for the damage. ~ हे पन्नास ठेवा, नुकसानीसाठी.
One minute... yes sir, he is standing right in front of me. ~ एक मिनिट... हो साहेब, समोरच उभा आहे.
Wait... yes sir, this very one! ~ थांब... हो साहेब, हाच तो!`,
  );
  read(
    'hi',
    `Well, brother, what do you say? ~ क्या भाई, क्या कहते हो?
Speak, what can I do for you? ~ बोलिए, क्या काम है?
I am listening, go on. ~ सुन [रहा/रही] हूँ, बोलो ना।
Namaskar! What news, so early in the morning? ~ नमस्कार! सुबह-सुबह क्या खबर?
Come over here, you will get wet! ~ अरे, इधर आइए, भीग जाएँगे!
It is tea time. Say it quickly. ~ चाय का वक्त हो गया। जल्दी बोलो।
I am in a hurry! One minute only. ~ जल्दी में हूँ! बस एक मिनट।
Come, come! What is new? ~ आओ आओ! नया क्या है?
Hm. Speak. ~ हम्म। बोलो।
W-what happened? I did nothing. ~ क-क्या हुआ? मैंने कुछ नहीं किया।
Come, child. Are you tired? ~ आओ बेटा, थक गए क्या?
Speak up! Who is afraid? ~ बोलो ना! डरता कौन है?
Quick, brother, the tiffins will go cold. ~ जल्दी बोलो भाई, डिब्बे ठंडे हो जाएँगे।
Fresh pomfret! ...Oh my, you only want to chat? ~ ताज़ा पापलेट! ...अरे, गप्पें मारनी हैं क्या?
You are back! Speak. ~ लौट आए! बोलो।
Arjun! After how many days! ~ अर्जुन! कितने दिनों बाद!
First put down what is in your hand. ~ पहले वह हाथ वाली चीज़ नीचे रखो।
A little to the side, I have just swept here. ~ ज़रा हटकर, यहाँ अभी झाड़ू लगाई है।
Well, sir, you do have your licence? ~ क्यों जी, लाइसेंस है ना?
Speak, child. The ears hear a little less, the heart does not. ~ बोलो बेटा। कान थोड़ा कम सुनते हैं, दिल नहीं।
Oh no! Are you hurt? ~ हे भगवान! चोट लगी क्या?
You are that taxi man, aren't you? Well done! ~ तुम वही टैक्सी वाले हो ना? शाबाश!
{me}. I am from {home}. ~ {me}। घर {home}।
Name? {me}. Don't forget it! ~ नाम? {me}। भूलना मत!
{me}. You are Arjun, no? I have heard about you. ~ {me}। तुम अर्जुन हो ना? तुम्हारे बारे में सुना है।
{me}... did I do something wrong? ~ {me}... कुछ गलती हो गई क्या?
{me}, child. Have you eaten? ~ {me}, बेटा। खाना खाया?
{me}. Everybody here knows me. ~ {me}। यहाँ सब पहचानते हैं।
{home}. If I get a seat in the train, it is Diwali! ~ {home}। ट्रेन में बैठने को मिल जाए तो दिवाली!
Right here, {home}. Three generations now. ~ यहीं, {home}। तीन पीढ़ियाँ हो गईं।
{home}. Up at five, and then catch Mumbai. ~ {home}। सुबह पाँच बजे उठना, फिर मुंबई पकड़ना।
{home}. It is a chawl, but the neighbours are gold. ~ {home}। चॉल है, पर पड़ोसी सोने जैसे।
Going fine. The stomach is full, the head is quiet. ~ ठीक चल रहा है। पेट भरा है, दिमाग शांत है।
What can I say, everything upside down since morning! ~ क्या बताऊँ, सुबह से सब उल्टा-पुल्टा!
First class! The train came on time today. ~ एकदम बढ़िया! आज ट्रेन समय पर आई।
This rain has no mind to stop. ~ बारिश रुकने का नाम ही नहीं लेती।
The day is over. Now only tea and the breeze. ~ दिन खत्म। अब बस चाय और हवा।
A hundred and twenty tiffins, one bicycle, zero mistakes. ~ एक सौ बीस डिब्बे, एक साइकिल, शून्य गलती।
A good tide, good fish, a good day. ~ ज्वार अच्छा, मछली अच्छी, दिन अच्छा।
Few customers, plenty of talk. ~ ग्राहक कम, गप्पें ज़्यादा।
Everything is excellent, except the knees. ~ घुटने छोड़कर सब बढ़िया।
The exam is tomorrow, and I opened the book today. ~ परीक्षा कल है, और किताब आज खोली।
A hundred and twenty tiffins. Home to office, office to home. The addresses are in my head. ~ एक सौ बीस डिब्बे। घर से दफ़्तर, दफ़्तर से घर। पते दिमाग में।
Colours and numbers on the lid. Even a man who cannot read can read it. ~ डिब्बे पर रंग और अंक। जिसे पढ़ना न आए, वह भी समझ ले।
When the tea boils, people start talking by themselves. ~ चाय उबलते ही लोग अपने आप बोलने लगते हैं।
Sassoon Dock at four in the morning. You are in bed, we are in the ice. ~ तड़के चार बजे ससून डॉक। आप नींद में, हम बर्फ़ में।
Pomfret, mackerel, kingfish. Look at the eyes, how they shine! ~ पापलेट, बांगड़ा, सुरमई। आँखें देखो, कैसे चमकती हैं!
A fish or a man, you know the worth by the eyes. ~ मछली हो या आदमी, कीमत आँखों में दिखती है।
Eat when hungry, sleep when sleepy. It is very hard to do. ~ भूख लगे तो खाना, नींद आए तो सोना। बहुत मुश्किल है यह।
Five in the morning till one. The road shines before people wake. ~ तड़के पाँच से दोपहर एक। लोगों के उठने से पहले सड़क चकाचक।
There is a broom in my hand, but my neck is straight. ~ झाड़ू हाथ में है, पर गर्दन सीधी है।
Nine hours on my feet, nine thousand cars, and everybody wants to go first. ~ नौ घंटे खड़े, नौ हज़ार गाड़ियाँ, और सबको पहले जाना है।
I am on duty. We will chat later. ~ ड्यूटी पर हूँ। गप्पें बाद में।
I ask for a signature in the register. They all write a film hero's name. ~ रजिस्टर में दस्तखत माँगता हूँ। सब हीरो का नाम लिखते हैं।
The train comes on seven, and they all run to eight. ~ ट्रेन सात पर लगती है, और लोग आठ पर भागते हैं।
The load is not heavy. The way is long. ~ बोझ भारी नहीं होता, रास्ता लंबा होता है।
From up there Mumbai looks very beautiful. ~ ऊपर से मुंबई बहुत सुंदर दिखती है।
Even in the rain I must ask for five stars. ~ बारिश में भी पाँच स्टार माँगने पड़ते हैं।
"Take it, sister, take it, brother"... all day, only this. ~ "लीजिए ना बहन, लीजिए ना भाई"... दिन भर यही।
I sell air. The joy is free. ~ हवा [बेचता/बेचती] हूँ, खुशी मुफ़्त।
Marigold, jasmine, chrysanthemum. For God, for weddings, and for angry people. ~ गेंदा, मोगरा, सेवंती। भगवान के लिए, शादी के लिए, और रूठे हुए लोगों के लिए।
Flowers live two days, but two days like kings. ~ फूल दो दिन जीते हैं, पर दो दिन राजा की तरह।
In five minutes you will see your face in the shoe. ~ पाँच मिनट में जूते में चेहरा दिखेगा।
All the news is old, only the date is new. ~ सारी खबरें पुरानी, बस तारीख नई।
Hot vada, soft pav, sharp chutney. That is all there is to life. ~ वडा गरम, पाव नरम, चटनी तीखी। यही ज़िंदगी है।
Shutter up in the morning, shutter down at night. Everything in between is customers. ~ सुबह शटर ऊपर, रात को शटर नीचे। बीच में सब ग्राहक।
"Show me colours, show me colours..." and in the end they take white. ~ "रंग दिखाओ, रंग दिखाओ..." और आखिर में सफ़ेद ही लेते हैं।
Wheat, rice, sugar... and the credit book. That one is the heaviest. ~ गेहूँ, चावल, चीनी... और उधार की बही। वही सबसे भारी।
A watch can be repaired. Time cannot. ~ घड़ी ठीक हो जाती है, वक्त नहीं।
Five kilometres every day, then two vadas. The account is balanced. ~ रोज़ पाँच किलोमीटर, फिर दो वडे। हिसाब बराबर।
I came to look at Mumbai, and Mumbai is looking at me. ~ मुंबई देखने [आया/आई] हूँ, और मुंबई मुझे देख रही है।
Retired. Thirty-six years in the railways. I still wake up for the 4:12. ~ रिटायर्ड। रेलवे में छत्तीस साल। अब भी 4:12 पर आँख खुलती है।
I tell my grandchildren stories. They look at the phone, I look at them. ~ पोते-पोतियों को कहानियाँ [सुनाता/सुनाती] हूँ। वे मोबाइल देखते हैं, मैं उन्हें।
Day shift, night shift, and tea in between. ~ दिन की पाली, रात की पाली, और बीच में चाय।
I am going to college. At least the direction is the same. ~ कॉलेज जा [रहा/रही] हूँ। कम से कम दिशा तो वही है।
Engineering. My mother thinks I will build bridges. I think I will first sleep. ~ इंजीनियरिंग। माँ को लगता है मैं पुल बनाऊँगा। मुझे लगता है, पहले सोऊँगा।
If the accounts don't match, sleep does not come. ~ हिसाब न मिले, तो नींद भी नहीं मिलती।
You know how they say "date after date"? I am the one who brings the dates. ~ "तारीख पे तारीख" कहते हैं ना? वह तारीख मैं [लाता/लाती] हूँ।
The potholes are on the road, but the file is on my table. ~ गड्ढे सड़क पर हैं, पर फ़ाइल मेरी मेज़ पर।
They all come just before Diwali, and they all want it tomorrow. ~ दिवाली से ठीक पहले सब आते हैं, और सबको कल चाहिए।
When the lights go, everybody remembers my number. ~ बिजली गई कि सबको मेरा नंबर याद आता है।
I am a teacher. My voice has grown. My salary has not. ~ टीचर हूँ। आवाज़ बड़ी हो गई, तनख्वाह नहीं।
Night shift. The patients sleep, I don't. ~ रात की पाली है। मरीज़ सोते हैं, मैं नहीं।
At a wedding everybody looks at the couple. I look at the dal. ~ शादी में सब दूल्हा-दुल्हन देखते हैं, मैं दाल [देखता/देखती] हूँ।
A typewriter under a tree. No need of a fan. ~ पेड़ के नीचे टाइपराइटर। पंखे की ज़रूरत नहीं।
Sparks before my eyes, home in my head. ~ आँखों के सामने चिंगारियाँ, दिमाग में घर।
I look after a home. There is no holiday in that. ~ घर संभालती हूँ। उसमें छुट्टी नहीं होती।
Up and down all day. Just like life. ~ दिन भर ऊपर-नीचे। ज़िंदगी जैसा ही।
I stitch blouses. In the wedding season there is no sleep. ~ ब्लाउज़ सिलती हूँ। शादियों के मौसम में नींद नहीं।
I make home tiffins. I am mother to fifty people. ~ घर के डिब्बे बनाती हूँ। पचास लोगों की माँ हूँ मैं।
I am a coach at the Oval. Everybody wants to bat, nobody wants to field. ~ ओवल पर कोच हूँ। सबको बैटिंग चाहिए, फ़ील्डिंग किसी को नहीं।
"Last boat!" All day long. It is never the last. ~ "आखिरी नाव!" दिन भर। आखिरी कभी होती ही नहीं।
I work in a library. I look after the silence. ~ लाइब्रेरी में हूँ। चुप्पी [संभालता/संभालती] हूँ।
It is the umbrella that breaks, not the man. ~ छाता टूटता है, आदमी नहीं।
I am at the museum. With companions who are two thousand years old. ~ संग्रहालय में हूँ। दो हज़ार साल पुराने साथियों के साथ।
Tell me a story, please. ~ कोई कहानी सुनाइए ना।
My grandfather worked in the mill. The mill went, the siren went. ~ दादाजी मिल में थे। मिल गई, भोंपू गया।
Still, at seven every morning my grandmother asks, "Has the siren gone?" ~ आज भी सुबह सात बजे दादी पूछती हैं, "भोंपू बजा क्या?"
Our chawl had one television. The whole chawl sat in one room. ~ हमारी चॉल में एक ही टीवी था। पूरी चॉल एक कमरे में।
Now everybody has a television, and the doors are shut. ~ अब सबके पास टीवी है, और दरवाज़े बंद।
Coming back from Konkan I brought a mango tree, in the train! ~ कोंकण से लौटते हुए आम का पेड़ लाना हुआ, ट्रेन में!
The ticket checker said, buy a ticket for the tree. So I did! ~ टीसी बोला, पेड़ का टिकट लो। ले लिया!
With my first salary I bought my mother an umbrella. ~ पहली तनख्वाह से माँ के लिए छाता खरीदा।
She has never opened it. "It will get wet," she says. ~ उन्होंने कभी खोला ही नहीं। कहती हैं, "भीग जाएगा ना!"
Father used to salute the sea every day. I asked him why. ~ पिताजी रोज़ समंदर को नमस्कार करते थे। मैंने पूछा, क्यों?
He said, "So big, and still so calm. That is why." ~ बोले, "इतना बड़ा होकर भी शांत है, इसलिए।"
Once the local got stuck in the rain, and the whole compartment began to sing. ~ एक बार बारिश में लोकल अटकी, और पूरा डिब्बा गाने लगा।
Then the train started, and everybody was disappointed. ~ ट्रेन चल पड़ी, और सब मायूस हो गए।
My grandmother is eighty-five. She has just learned the smartphone. ~ मेरी दादी पचासी की हैं। कल ही स्मार्टफ़ोन सीखा।
Now at five every morning I get a "Good morning". With roses. ~ अब रोज़ सुबह पाँच बजे "गुड मॉर्निंग" आता है। गुलाब के साथ।
My brother is on the border. He writes to me about the snow. ~ भाई सीमा पर है। वह बर्फ़ के बारे में लिखता है।
I write to him about the rain. Both of us are wet. ~ मैं बारिश के बारे में [लिखता/लिखती] हूँ। दोनों भीगे हुए।
Once there was a note in a tiffin: "The fight was my fault." ~ एक बार एक डिब्बे में चिट्ठी थी: "झगड़ा मेरी गलती थी।"
Next day, in the empty tiffin, the answer: "Mine too." ~ अगले दिन खाली डिब्बे में जवाब: "मेरी भी।"
The boat turned over in a storm. My husband was three hours in the water. ~ तूफ़ान में नाव पलट गई। पति तीन घंटे पानी में।
He came home and said, "The fish got away." I said, you came back, didn't you! ~ घर आकर बोले, "मछलियाँ भाग गईं।" मैंने कहा, तुम तो आ गए ना!
The signals were dead, it was pouring, I was alone. An old lady came and held her umbrella over me. ~ सिग्नल बंद, ज़ोर की बारिश, और मैं अकेला। एक बूढ़ी अम्मा आईं, मुझ पर छाता पकड़े खड़ी रहीं।
She said, "You look after everybody. Who will look after you?" ~ बोलीं, "तुम सबको देखते हो, तुम्हें कौन देखेगा?"
One old man buys one string of jasmine every day. His wife passed away five years ago. ~ एक दादाजी रोज़ एक गजरा लेते हैं। दादी को गए पाँच साल हुए।
He puts it on her photograph. Every day I add two extra flowers. ~ फ़ोटो पर चढ़ाते हैं। मैं रोज़ दो फूल ज़्यादा [डालता/डालती] हूँ।
On Independence night my father had me on his shoulders, on this very road. ~ आज़ादी की रात पिताजी ने मुझे कंधे पर बिठाया था, इसी सड़क पर।
I remember nothing, only the lights. But those lights are still there. ~ कुछ याद नहीं, बस रोशनियाँ। पर वे रोशनियाँ अब भी हैं।
I had only one story, and I have told it. ~ एक ही कहानी थी, सुना दी।
The pothole asked the road, "Where do you live?" The road said, "Inside you!" ~ गड्ढे ने सड़क से पूछा, "तुम कहाँ रहती हो?" सड़क बोली, "तुम्हारे अंदर!"
I told my mother, "I will be home early today." She said, "On which date?" ~ माँ से कहा, "आज जल्दी आऊँगा।" वे बोलीं, "किस तारीख को?"
The jam was so long that the driver behind me and I arranged a wedding in the family. ~ जाम इतना लंबा था कि पीछे वाले ड्राइवर से रिश्तेदारी हो गई।
I asked my grandfather, "Was there traffic in your time?" He said, "Yes, but bullocks have no horn." ~ दादाजी से पूछा, "आपके ज़माने में ट्रैफ़िक था?" बोले, "था, पर बैलों के पास हॉर्न नहीं था।"
Ha ha! That was a good one! ~ हा हा! बढ़िया था यह!
Leave the taxi, sir, join the theatre! ~ अजी, टैक्सी छोड़ो, नाटक में काम करो!
...Is it over? ~ ...हो गया?
That joke retired long ago. ~ यह चुटकुला कब का रिटायर हो चुका।
Wow! That {cloth} is lovely. ~ वाह! {cloth}: एकदम मस्त।
Brother, Mumbai eats because of you. ~ भाई, आपकी वजह से ही मुंबई खाना खाती है।
Mavshi, there is no fish like yours in all Mumbai. ~ मौसी, आप जैसी मछली पूरी मुंबई में नहीं।
Sir, without you this junction would still be stuck. ~ साहब, आप न होते तो यह चौक अब तक अटका होता।
Your flowers have made the whole road fragrant. ~ आपके फूलों से पूरी सड़क महक गई।
Looking at you, age is only a number. ~ आपको देखकर उम्र बस एक गिनती लगती है।
Oh my, thank you! ~ अरे वाह, थैंक यू!
So somebody does notice! ~ चलो, कोई तो देखता है!
When I hear that, the tiredness goes. ~ ऐसा सुनकर थकान उतर जाती है।
Fine, fine. ~ ठीक है, ठीक है।
Are you standing on a weighing machine? You don't move at all! ~ तराज़ू पर खड़े हैं क्या? हिलते ही नहीं!
Such a hurry? Is the whole ministry waiting for you? ~ इतनी जल्दी? मंत्रालय रुका है क्या आपके लिए?
Has that chair grown roots? ~ कुर्सी में जड़ें निकल आईं क्या?
Hey, look at yourself first! ~ ए, पहले खुद को देखो!
You are a real rascal! ~ बड़े शरारती हो!
Did I make fun of you? ~ मैंने आपका मज़ाक उड़ाया क्या?
Don't say too much. ~ ज़्यादा मत बोलो।
Hey, is that a head, or an empty box? ~ ए, सिर है या खाली खोखा?
Even my horn is cleverer than you. ~ मेरा हॉर्न भी तुमसे ज़्यादा होशियार है।
What did you say? Say it again! ~ क्या बोले? फिर से बोलो!
Mind your tongue, or mind your teeth. ~ ज़बान संभालो, नहीं तो दाँत संभालो।
...I am going. ~ ...मैं [जाता/जाती] हूँ।
Speak properly! ~ ठीक से बोलो!
Angry with one, shouting at another? ~ गुस्सा किसी का, और निकालते किसी पर हो?
Listen, listen! Hear how this man talks! ~ सुनो सुनो! देखो यह क्या बोलता है!
No time. We will fight later. ~ वक्त नहीं है। बाद में लड़ेंगे।
Come, let us see who is stronger! ~ आओ, देखें कौन भारी है!
Come, then! ~ आओ फिर!
Are you mad? ~ पागल हो क्या?
Take it, a tea from me. ~ लीजिए, मेरी तरफ़ से चाय।
That is kind of you, brother. ~ बड़ी मेहरबानी, भाई।
No sale, and still money? Bless you. ~ बिक्री नहीं, फिर भी पैसे? भगवान भला करे।
No, no, keep it. You worked for it. ~ नहीं रे, रखो। तुम्हारी मेहनत के हैं।
Arre child, I should be giving it to you. ~ अरे बेटा, देना तो मुझे चाहिए।
What is this? Put it in your pocket. I am not that kind of policeman. ~ यह क्या? जेब में रखो। मैं वैसा पुलिसवाला नहीं।
Come, I will drop you. The taxi is there. ~ चलिए, छोड़ देता हूँ। टैक्सी वहाँ खड़ी है।
Truly? You are heaven-sent! ~ सच में? भगवान की तरह मिले आप!
It is just here, I will walk. ~ यहीं जाना है, पैदल चला [जाऊँगा/जाऊँगी]।
Could you move a little? ~ ज़रा सरकेंगे?
Yes, take the place. ~ हाँ, ले लो जगह।
Have you bought the road? ~ सड़क खरीद ली है क्या?
Leave from here, there is going to be trouble. ~ यहाँ से निकलिए, गड़बड़ होने वाली है।
Good that you told me! I am off. ~ अच्छा किया बता दिया! मैं [निकलता/निकलती] हूँ।
Nothing will happen. Don't scare people for nothing. ~ कुछ नहीं होता। बेवजह मत डराओ।
Forgive me, the mistake was mine. ~ माफ़ कीजिए, गलती मेरी थी।
Let it go. What is done is done. ~ जाने दो, जो हुआ सो हुआ।
It is a big man who admits a mistake, child. ~ गलती मानने वाला बड़ा होता है, बेटा।
What will a sorry do? ~ सॉरी कहने से क्या होगा?
For what? ~ किस बात के लिए?
Yes, I am fine. It was good of you to ask. ~ हाँ, ठीक हूँ। पूछा, अच्छा लगा।
I will be off. Take care. ~ चलता हूँ। ध्यान रखिए।
All right, go carefully. ~ अच्छा, संभलकर जाना।
Come again! ~ फिर आना!
Belt, licence, and a cool head. Remember. ~ बेल्ट, लाइसेंस, और दिमाग ठंडा। याद रखना।
Hello! Where are you off to, in the middle of talking? ~ अजी! बोलते-बोलते कहाँ चल दिए?
Gone! What a man! ~ गया! क्या आदमी है!
Speak! Why are you only staring? ~ बोलो ना! सिर्फ़ देख क्या रहे हो?
Fine, you think about it. I am going. ~ ठीक है, तुम सोचो, मैं [निकलता/निकलती] हूँ।
Enough now. I have work. ~ अब बस। मुझे काम है।
I told you just now! ~ अभी तो बताया!
Oh no! What happened? ~ बाप रे! क्या हुआ?
{crew}. Their den is over there. Careful! ~ {crew}। उनका अड्डा उधर है। संभलकर!
No more bullying now. Because of you! ~ अब किसी की दादागिरी नहीं। तुम्हारी वजह से!
Here? The crows. ~ यहाँ? कौए।
Near {mplace} somebody was looking for you. ~ {mplace}: वहाँ कोई तुम्हें ढूँढ रहा था।
The {crew} came last night. They took money from the stall. ~ कल रात आए थे: {crew}। ठेले वाले से पैसे ले गए।
Since the union came, it is peaceful here. ~ यूनियन आई, तब से यहाँ शांति है।
{rplace}, there is a brawl there! Run! ~ {rplace}: वहाँ झगड़ा चल रहा है! भागो!
A police jeep is about. Be a little careful. ~ पुलिस की जीप घूम रही है। ज़रा संभलकर।
The road is closed there. Barricades. ~ उधर सड़क बंद है। बैरिकेड लगे हैं।
{street}, completely jammed. ~ {street}: पूरा जाम।
Somebody has dropped something there. Looks like {anitem}. ~ वहाँ किसी ने कुछ गिराया है। लगता है {anitem}।
Somebody's money is lying there. ~ वहाँ किसी के पैसे पड़े हैं।
Look at the clouds. It is about to come down. ~ बादल देखो। अब बरसेगा।
It will stop in a while. ~ थोड़ी देर में रुक जाएगी।
No rain today. I brought the umbrella for nothing. ~ आज बारिश नहीं। छाता बेकार लाए।
Somebody is hailing a taxi over there. ~ उधर कोई टैक्सी को हाथ दे रहा है।
At night they race on Marine Drive. ~ रात को मरीन ड्राइव पर रेस लगती है।
The tea at that stall is superb. ~ उस टपरी की चाय एकदम बढ़िया।
News? You are the news! ~ खबर? खबर तो तुम ही हो!
A big tide today. The waves will come up on the road. ~ आज ज्वार बड़ा है। लहरें सड़क पर आएँगी।
Nothing. The usual. ~ कुछ नहीं। वही रोज़ का।
{place}, how do I get there? ~ {place}, कैसे जाना है?
{place}? Right here, in front! ~ {place}? यह रहा, सामने!
{place}? {st1}, absolutely straight. {min} minutes walking. ~ {place}? {st1}, एकदम सीधे। पैदल {min} मिनट।
{place}? {st1} straight, then {st2}, on the {turn}. {min} minutes walking. ~ {place}? {st1} से सीधे, फिर {st2}, {turn}। पैदल {min} मिनट।
You are a taxi man, and you ask me? ~ टैक्सी वाले होकर मुझसे पूछते हो?
Give me one. ~ एक दीजिए।
{rs} rupees. Exact change, please! ~ {rs} रुपये। छुट्टे दो!
No money? Then come later. ~ पैसे नहीं? तो बाद में आना।
It is too much. Make it less. ~ ज़्यादा हो रहा है। कम कीजिए ना।
All right, give {rs}. ~ अच्छा, {rs} दो।
One price only. ~ एक ही दाम।
Nothing, let it be. ~ कुछ नहीं, रहने दो।
Fine. ~ ठीक है।
How dear vegetables have become! ~ क्या बताऊँ, सब्ज़ी कितनी महँगी!
Tomatoes cost as much as gold. ~ टमाटर तो सोने के भाव।
Then let us cook gold! ~ तो फिर सोने की ही सब्ज़ी बनाएँ!
Did you bring an umbrella? ~ छाता लाए?
The radio said it won't rain. ~ बारिश नहीं होगी, रेडियो पर कहा।
Then it will, for sure. ~ तो फिर ज़रूर होगी।
Where is the raincoat? ~ रेनकोट कहाँ है?
My mother washed it. ~ माँ ने धो दिया।
Who washes a raincoat! ~ रेनकोट कौन धोता है!
Which platform for the Virar train? ~ विरार की ट्रेन किस प्लेटफ़ॉर्म पर?
Wherever you see the crowd. ~ जहाँ भीड़ दिखे वहाँ।
Did you like the girl? ~ लड़की पसंद आई क्या?
I did. I don't know about her. ~ मुझे आई। उसका पता नहीं।
How was the tea? ~ चाय कैसी थी?
The tea was excellent! ~ चाय बढ़िया थी!
How are the knees? ~ घुटने कैसे हैं?
Both are present. That is all I can say. ~ दोनों हैं, बस इतना ही कह [सकता/सकती] हूँ।
Did you hear? The hafta has stopped! ~ सुना क्या? अब हफ़्ता बंद!
Then will tea be cheaper? ~ तो चाय सस्ती होगी क्या?
Keep dreaming! ~ सपने देखो!
Did you find a flat? ~ घर मिला क्या?
Yes. One and a half rooms. ~ मिला। डेढ़ कमरा।
Whose is the half? ~ आधा कमरा किसका?
My mother-in-law's. ~ सासू माँ का।
I have started yoga. ~ योगासन शुरू किए हैं।
How is it? ~ कैसा लग रहा है?
I bent down, and I stayed there. ~ नीचे [झुका/झुकी], और वहीं रह [गया/गई]।
Look at the sunset. ~ सूरज डूबता देखो।
Wait, let me take a photo. ~ रुको, फ़ोटो [लेता/लेती] हूँ।
First look with your eyes! ~ पहले आँखों से देखो!
I got a seat in the local today! ~ आज लोकल में बैठने की जगह मिली!
You don't say! Distribute sweets! ~ क्या बात करते हो! पेड़े बाँटो!
Is this fish fresh? ~ यह मछली ताज़ी है क्या?
It was swimming just now! ~ अजी, अभी तैर रही थी!
When will the bus come? ~ बस कब आएगी?
If it came, it has gone. ~ आई होगी, तो चली गई होगी।
Brother, do you have change? ~ भाई, छुट्टे हैं क्या?
There is no change in all of Mumbai. ~ पूरी मुंबई में छुट्टे नहीं हैं।
One minute, is it true? A taxi man thrashed the hafta people? ~ एक मिनट, सच है क्या? टैक्सी वाले ने हफ़्ता वालों को पीटा?
Brother, tell me truly. Listen to the heart, or to the job? ~ भैया, सच बताओ। दिल की सुनें, या नौकरी की?
No, no, that was somebody taller. ~ नहीं जी, वह कोई लंबा आदमी था।
I thought so! Now I will tell the whole chawl! ~ मुझे लगा ही था! अब पूरी चॉल को [बताता/बताती] हूँ!
Yes, yes. Taller. And this same cap. ~ हाँ हाँ। लंबा। टोपी भी यही।
Everybody. The chaiwala, the tailor, and the tailor's brother, who was not there at all. ~ सबने। चाय वाले ने, दर्ज़ी ने, और दर्ज़ी के भाई ने, जो वहाँ था ही नहीं।
The job. The heart too must pay rent. ~ नौकरी की। दिल को भी किराया लगता है।
Baba will not forgive you. Thank you, brother! ~ पिताजी आपको माफ़ नहीं करेंगे। थैंक यू भैया!
Baba also says the same. ~ पिताजी भी यही कहते हैं।
The best advice of the year! ~ इस साल की सबसे बढ़िया सलाह!
I ate, I ate. ~ खा लिया, खा लिया।
...In the morning. Probably. ~ ...सुबह। शायद।
Good. A hungry driver finds all the potholes. ~ अच्छा। भूखे ड्राइवर को सारे गड्ढे मिल जाते हैं।
I thought so. Take this, my vada pav. Eat, and no arguments. ~ लगा ही था मुझे। यह लो, मेरा वडा पाव। चुपचाप खाओ।
Not now! I am in a hurry! ~ अभी नहीं! जल्दी में हूँ!
Hey you! Can't you see? ~ अरे ओ! दिखता नहीं क्या?
There are people here! Slow down! ~ लोग हैं यहाँ! धीरे!
Are you driving a car or a plane? ~ गाड़ी चला रहे हो या विमान?
Oh God! All my clothes are ruined! ~ हे भगवान! सारे कपड़े खराब!
I already had my bath this morning! ~ सुबह ही नहाना हो गया था मेरा!
We are not deaf, you know! ~ अजी, बहरे नहीं हैं हम!
The road does not get wider when you honk! ~ हॉर्न बजाने से सड़क चौड़ी नहीं होती!
Oh no! Is anybody hurt? ~ बाप रे! किसी को लगी क्या?
That bumper is finished! ~ बंपर तो गया काम से!
Hey! Let him go! ~ ए! छोड़ो उसे!
What is this? Have you no shame? ~ यह क्या चल रहा है? शरम नहीं है?
He knocked a man down! Stop him! ~ अरे, आदमी को उड़ा दिया! रोको उसे!
Somebody bring water! ~ कोई पानी लाओ!
Take that! Serves them right! ~ यह लो! अच्छा सबक मिला!
Don't let them go, Arjun! ~ छोड़ना मत, अर्जुन!
A fight! Stand back! ~ मारपीट! पीछे हटो!
Somebody stop them! ~ कोई तो रोको इन्हें!
Move back! It will catch! ~ पीछे सरको! आग पकड़ लेगी!
Fire! The car is on fire! ~ आग! गाड़ी में आग लगी!
Hey, look what he is carrying. ~ ए, देख उसके हाथ में क्या है।
Walk a little further away from him. ~ ज़रा दूर से चलो।
I left the umbrella at home! ~ छाता घर पर ही रह गया!
Rain like this means bhaji and tea. ~ ऐसी बारिश यानी भजिया और चाय।
Move in a little! ~ ज़रा अंदर सरको!
Much obliged, brother! ~ शुक्रगुज़ार हूँ, भाई!
He stopped? A miracle! ~ रुक गया? कमाल है!
Hello, police? Come quickly! {street}! ~ हैलो, पुलिस? जल्दी आइए! {street}!
Slowly... take my hand. ~ आराम से... हाथ पकड़ो।
Much obliged. I am all right. ~ बड़ी मेहरबानी। मैं ठीक हूँ।
Down he goes! ~ गिरा रे गिरा!
Oh, are you badly hurt? ~ अरे, ज़्यादा लगी क्या?
Hey! He has taken the car! ~ अरे! गाड़ी ले गया!
What has the car done to you? ~ गाड़ी ने क्या बिगाड़ा है तुम्हारा?
Wow! Wonderful! ~ वाह! क्या बात है!
Arjun! How are you, my friend? ~ अर्जुन! क्यों रे, कैसे हो?
That is him... stay away from him. ~ वही तो है... दूर रहो उससे।
This is him! The taxi union man! ~ यही है वह! टैक्सी यूनियन वाला!
Enough! If you have the nerve, deal with me! ~ बस! हिम्मत हो तो मुझसे बात करो!
Put the phone down, please. I will put it right. ~ फ़ोन रख दीजिए ना। मैं सब ठीक करता हूँ।
...All right. But first ask his forgiveness. ~ ...ठीक है। पर पहले उससे माफ़ी माँगो।
Take this fifty, for the damage. ~ ये पचास लीजिए, नुकसान की भरपाई।
One minute... yes sir, he is standing right here. ~ एक मिनट... हाँ साहब, सामने ही खड़ा है।
Put the phone down. Right now. ~ फ़ोन नीचे रखो। अभी।
Fine, fine! I saw nothing at all! ~ ठीक है, ठीक है! मैंने कुछ नहीं देखा!`,
  );
  /* the same thing said in both languages explains itself; names become the {s} {t} {n} of the word list */
  const H = {};
  for (const g in WORDS.groups) for (const r of WORDS.groups[g]) for (const b of r.b) if (b.d) (H[b.e] = H[b.e] || {})[r.lang] = b.d;
  for (const e in H) {
    const own = q => q && (e.includes('|') ? q : q.replace(/\{([^{}|]*)\|([^{}]*)\}/g, '[$1/$2]')),
      hi = own(H[e].hi) || X['hi' + e],
      mr = own(H[e].mr) || X['mr' + e];
    if (!hi || !mr) continue;
    for (const k of e.includes('|') ? [1, 2] : [1]) {
      const N = {},
        L = ['s', 't', 'a', 'b', 'c'],
        M = ['n', 'm'],
        f = q => q.replace(/\{([^{}|]*)\|([^{}]*)\}/g, '$' + k),
        E = f(e).replace(/\{(\w+)\}/g, (m, n) => {
          const c = (n === 'min' || n === 'rs' ? M : L).shift();
          N[n] = N[n] || c;
          return '{' + c + '}';
        }),
        put = q => f(q).replace(/\{(\w+)\}/g, (m, n) => '{' + N[n] + '}');
      if (!WORDS_[E]) WORDS_[E] = [put(hi), put(mr)];
    }
  }
}
