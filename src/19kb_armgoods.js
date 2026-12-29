/* ============================================================
   19kb  Marbles and balls on the shelves, one more quiet place, and the words of the weapons in Hindi and Marathi
   ============================================================ */
{
  const it = (k, n, name, price, d) => [
      name,
      price,
      'it_w_' + k,
      {
        t: 'do',
        f: () => (giveArm(k, n) ? 'Pleasure doing business. Not near the hospital, boss.' : 'Your pockets are full of these already.'),
        s: '+' + n + ' ' + ARMS[k].unit,
      },
      d,
    ],
    put = (b, i, ...g) => STOCKX[b] && STOCKX[b].splice(i, 0, ...g);
  Object.assign(GOODX, {
    a_goti: it('popat', 16, 'Glass marbles, sixteen', 40, 'For the Popat. Or for the boy you used to be.'),
    a_tiffin: it('dabba', 24, 'Tiffin of marbles, twenty-four', 70, 'Packed like lunch. Do not eat.'),
    a_chendu: it('dhappa', 4, 'Rubber balls, four', 60, 'They always come back. Duck.'),
  });
  /* stationery, general stores, gifts, cycle mart */ put(28, 2, 'a_goti');
  put(2, 3, 'a_goti', 'a_tiffin');
  put(30, 2, 'a_tiffin', 'a_chendu');
  put(25, 2, 'a_chendu', 'a_tiffin');
}
/* the old hotel and the arch by the harbour: people come there to look at the sea and to remember. Hands stay down */
if (typeof LAW !== 'undefined' && LAW.quiet && !LAW.quiet.some(q => q.k === 'shore'))
  LAW.quiet.push({ x: 923, z: 1452, r: 132, k: 'shore', n: 'the waterfront' });
HOOK.load.push(async () => {
  if (typeof WORDS_ === 'undefined') return;
  for (const l of `Popat|तोता|पोपट
Dabba|डब्बा|डबा
Dhappa|धप्पा|धप्पा
Bag of glass marbles|काँच के कंचों की थैली|काचेच्या गोट्यांची पिशवी
Tiffin of marbles|कंचों का टिफ़िन|गोट्यांचा डबा
Net of rubber balls|रबर की गेंदों की जाली|रबरी चेंडूंची जाळी
glass marbles|काँच के कंचे|काचेच्या गोट्या
tiffin marbles|टिफ़िन के कंचे|डब्यातल्या गोट्या
rubber balls|रबर की गेंदें|रबरी चेंडू
Glass marbles, sixteen|सोलह काँच के कंचे|सोळा काचेच्या गोट्या
Tiffin of marbles, twenty-four|चौबीस कंचों का टिफ़िन|चोवीस गोट्यांचा डबा
Rubber balls, four|रबर की चार गेंदें|चार रबरी चेंडू
For the Popat. Or for the boy you used to be.|तोते के लिए। या उस लड़के के लिए जो आप कभी थे।|पोपटासाठी. किंवा तुम्ही कधी होता त्या मुलासाठी.
Packed like lunch. Do not eat.|खाने की तरह पैक। खाइएगा मत।|जेवणासारखा भरलेला. खाऊ नका.
They always come back. Duck.|हमेशा लौटकर आती हैं। झुक जाइए।|नेहमी परत येतात. वाका.
Quiet. Nobody turns his head|ख़ामोश। कोई मुड़कर नहीं देखता|शांत. कुणी वळूनही पाहत नाही
Quick to draw, sure at twenty paces|झट निकले, बीस क़दम तक पक्का निशाना|पटकन निघतो, वीस पावलांपर्यंत अचूक
Hold the button: a shower of marbles|बटन दबाए रखें: कंचों की बौछार|बटण दाबून ठेवा: गोट्यांचा वर्षाव
One soft ball, and he sits down|एक नरम गेंद, और वह बैठ जाता है|एक मऊ चेंडू, आणि तो खाली बसतो
Flies straight, bursts in colours|सीधा उड़े, रंगों में फूटे|सरळ उडतो, रंगांत फुटतो
Four seconds of panic on the pavement|फुटपाथ पर चार सेकंड की भगदड़|फुटपाथवर चार सेकंदांची पळापळ
Big opinion. Keep five steps away|बड़ी आवाज़। पाँच क़दम दूर रहें|मोठा आवाज. पाच पावलं लांब राहा
Wet and coloured. Half of them laugh|भीगे और रंगे। आधे तो हँस देते हैं|भिजलेले आणि रंगलेले. निम्मे तर हसतात
He cannot see for three seconds|तीन सेकंड तक उसे कुछ नहीं दिखता|तीन सेकंद त्याला काही दिसत नाही
Makes its own weather. Slip away in it|अपना मौसम ख़ुद बनाए। उसी में निकल लें|स्वतःचं हवामान तयार करतो. त्यातून निसटा
Always with you, never empty|हमेशा साथ, कभी ख़ाली नहीं|कायम सोबत, कधी रिकामे नाहीत
For arguments at arm’s length|हाथ भर की दूरी की बहस के लिए|हातभर अंतरावरच्या वादासाठी
By hand|हाथ से|हाताने
Marbles and balls|कंचे और गेंदें|गोट्या आणि चेंडू
Crackers|पटाखे|फटाके
Colour and fog|रंग और धुआँ|रंग आणि धूर
Force|ज़ोर|जोर
Pace|रफ़्तार|वेग
Reach|पहुँच|पल्ला
Steady|सधा हुआ|स्थिर
Quiet|ख़ामोशी|शांतता
Not from inside a vehicle|गाड़ी के अंदर से नहीं|गाडीच्या आतून नाही
Nothing to swing yet. Pick up a rod or a stick|घुमाने को कुछ नहीं। कोई छड़ या डंडा उठाएँ|फिरवायला काही नाही. सळई किंवा काठी उचला
None left. Shops have some, and the boxes on the pavement|ख़त्म। दुकानों में मिलेंगे, और फुटपाथ के डिब्बों में|संपले. दुकानांत मिळतील, आणि फुटपाथवरच्या खोक्यांत
in the bag|थैली में|पिशवीत
Reloading|भर रहा है|भरतोय
Reload|फिर से भरें|पुन्हा भरा
Next weapon|अगली चीज़|पुढची वस्तू
Choose from the tiffin boxes: hold|टिफ़िन के डिब्बों से चुनें: दबाए रखें|डब्यांतून निवडा: दाबून ठेवा
Aim: hold|निशाना: दबाए रखें|नेम: दाबून ठेवा
Reload when empty|ख़ाली होने पर भरना|रिकामं झाल्यावर भरणं
By himself|ख़ुद|स्वतःहून
Only with the key|सिर्फ़ बटन से|फक्त बटणाने
Mouse wheel on foot|पैदल में माउस का पहिया|पायी असताना माउसचं चाक
Empty  {reload} reload|ख़ाली  {reload} भरें|रिकामं  {reload} भरा
Silence zone: the waterfront. Not here|शांत क्षेत्र: समुद्र का किनारा। यहाँ नहीं|शांतता क्षेत्र: समुद्रकिनारा. इथे नको
Wait, wait! I am loading!|रुको, रुको! भर रहा हूँ!|थांब, थांब! भरतोय!
Marbles! Who has the marbles?|कंचे! कंचे किसके पास हैं?|गोट्या! गोट्या कुणाकडे आहेत?
Khatam! Cover me!|ख़त्म! मुझे बचाओ!|संपलं! मला सांभाळा!
One minute, one minute!|एक मिनट, एक मिनट!|एक मिनिट, एक मिनिट!`.split('\n')) {
    const [a, h, m] = l.split('|');
    if (!WORDS_[a]) WORDS_[a] = [h, m];
  }
  if (typeof LINES_ !== 'undefined') {
    LINES_.L = null;
    LINES_.m.clear();
  }
});
