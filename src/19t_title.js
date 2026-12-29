/* ============================================================
   19t  TITLE: the running city at sunset, and its name standing in it.
        The camera floats over the roofs of Marine Drive. MUMBAI is a real body in the world, three kilometres out over the sea: towers and the bridge pass
        before its feet while the camera glides, the evening haze swallows it from below, the sea mirrors it and the sun stands behind the last letter.
        Everything else is quiet: a list, one card with a real picture, a line of keys. Mouse, keys and controller end in TM.pick and TM.ok;
        SCR (19_hud) asks TM.nav while no other screen is open.
        1 words   2 the letters   3 the camera and the first seconds   4 the list   5 the card   6 sea and music   7 in and out
   ============================================================ */
const TM = {
  on: false,
  t: 0,
  st: 0,
  fast: false,
  shot: 'roofs',
  i: 0,
  big: 0,
  L: [],
  at: [],
  u: 1,
  mx: 64,
  ims: {},
  el: {},
  now: '',
  rep: 0,
  held: 0,
  lean: { x: 0, y: 0, tx: 0, ty: 0 },
};
/* seconds after the loading picture has gone: the black opens, the light runs over the letters, then the name, then the list */
const TMT = { open: [0.9, 4.0], light: [1.7, 4.4], name: 3.1, list: 3.9 };

/* ---------- 1  words ---------- */
if (typeof WORDS_ !== 'undefined')
  Object.assign(WORDS_, {
    Credits: ['आभार', 'आभार'],
    'Main menu': ['मुख्य मेनू', 'मुख्य मेनू'],
    'Mumbai Dreams': ['मुंबई ड्रीम्स', 'मुंबई ड्रीम्स'],
    Dreams: ['ड्रीम्स', 'ड्रीम्स'],
    'The Price of Tomorrow': ['आने वाले कल की क़ीमत', 'उद्याची किंमत'],
    'Five years away. A shut garage, a debt, and a ledger.': [
      'पाँच साल दूर। एक बंद गैरेज, एक क़र्ज़, और एक बहीखाता।',
      'पाच वर्षं दूर. एक बंद गॅरेज, एक कर्ज, आणि एक खातेवही.',
    ],
    'Play any job again, or go straight to the next one.': [
      'कोई भी काम दोबारा खेलो, या सीधे अगले पर चलो।',
      'कोणतंही काम पुन्हा खेळा, किंवा थेट पुढच्यावर जा.',
    ],
    'Three places for three lives, and files in and out.': [
      'तीन ज़िंदगियों के लिए तीन जगहें, और फ़ाइल में बाहर-भीतर।',
      'तीन आयुष्यांसाठी तीन जागा, आणि फाइलमध्ये ये-जा.',
    ],
    'Picture, sound, keys, language, and how hard it is.': [
      'तस्वीर, आवाज़, बटन, भाषा, और खेल कितना मुश्किल।',
      'चित्र, आवाज, बटणं, भाषा, आणि खेळ किती अवघड.',
    ],
    'Which button does what, and how the city works.': ['कौन सा बटन क्या करता है, और शहर कैसे चलता है।', 'कोणतं बटण काय करतं, आणि शहर कसं चालतं.'],
    'Next: {q}': ['अगला: {q}', 'पुढे: {q}'],
    'The whole story told': ['पूरी कहानी पूरी', 'संपूर्ण गोष्ट पूर्ण'],
    'Next job': ['अगला काम', 'पुढचं काम'],
    '{i} of {n} missions': ['{n} में से {i} मिशन', '{n} पैकी {i} मोहिमा'],
    '{c} of 6 corners': ['6 में से {c} नुक्कड़', '6 पैकी {c} नाके'],
    'Mission {i} of {n}': ['{n} में से {i}वाँ मिशन', '{n} पैकी {i} वी मोहीम'],
    'Build with us': ['हमारे साथ बनाओ', 'आमच्यासोबत बनवा'],
    'Build it with us': ['इसे हमारे साथ बनाइए', 'हे आमच्यासोबत बनवा'],
    'Mumbai Dreams is open source. It is made in India, by people who love this city.': [
      'मुंबई ड्रीम्स ओपन सोर्स है। इसे भारत में वे लोग बनाते हैं जिन्हें इस शहर से प्यार है।',
      'मुंबई ड्रीम्स ओपन सोर्स आहे. या शहरावर प्रेम करणारी माणसं ते भारतात बनवतात.',
    ],
    'You can code, draw, model, write, translate, make music, or simply know one street really well? Come and join us.': [
      'आप कोड लिख सकते हैं, चित्र या मॉडल बना सकते हैं, कहानी लिख सकते हैं, अनुवाद कर सकते हैं, संगीत दे सकते हैं, या बस किसी एक गली को अच्छी तरह जानते हैं? आइए, हमारे साथ जुड़िए।',
      'तुम्ही कोड लिहू शकता, चित्रं किंवा मॉडेल बनवू शकता, गोष्ट लिहू शकता, भाषांतर करू शकता, संगीत देऊ शकता, किंवा फक्त एखादी गल्ली अगदी नीट ओळखता? या, आमच्यात सामील व्हा.',
    ],
    'Open the project page': ['प्रोजेक्ट का पन्ना खोलें', 'प्रकल्पाचं पान उघडा'],
    'No new tab? Type this address into any browser:': [
      'नया टैब नहीं खुला? यह पता किसी भी ब्राउज़र में लिखें:',
      'नवा टॅब उघडला नाही? हा पत्ता कोणत्याही ब्राउझरमध्ये टाका:',
    ],
    'Or point your phone at this.': ['या अपना फ़ोन इस पर दिखाइए।', 'किंवा तुमचा फोन यावर धरा.'],
    'Map data': ['नक्शे का डेटा', 'नकाशाचा डेटा'],
    'Streets, coastline and rails': ['सड़कें, समुद्र-तट और रेल', 'रस्ते, किनारा आणि रेल्वे'],
    'People and how they move': ['लोग और उनकी चाल-ढाल', 'माणसं आणि त्यांच्या हालचाली'],
    'Drawing in three dimensions': ['त्रिआयामी चित्रण', 'त्रिमितीय चित्रण'],
    Letters: ['अक्षर', 'अक्षरं'],
    'Everything else': ['बाकी सब', 'बाकी सगळं'],
    'Vehicles, buildings, sounds, music, stories and pictures were made for this game. All shops, crews, parties, companies, films and people in it are invented.':
      [
        'गाड़ियाँ, इमारतें, आवाज़ें, संगीत, कहानियाँ और तस्वीरें इसी खेल के लिए बनी हैं। इसकी सभी दुकानें, गैंग, पार्टियाँ, कंपनियाँ, फ़िल्में और लोग काल्पनिक हैं।',
        'वाहनं, इमारती, आवाज, संगीत, गोष्टी आणि चित्रं या खेळासाठीच बनवली आहेत. यातली सगळी दुकानं, टोळ्या, पक्ष, कंपन्या, चित्रपट आणि माणसं काल्पनिक आहेत.',
      ],
    choose: ['चुनें', 'निवडा'],
    open: ['खोलें', 'उघडा'],
  });
/* outlines of the two words, a letter 2000 high: [letter, "outside|hole|hole"], x,y one after the other */
// prettier-ignore
const TMW = {
  en: { w: 7186, n: 6, s: [[0, '0,0,0,2000,609,2000,777,781,944,2000,1559,2000,1559,0,1193,0,1193,1441,964,0,605,0,361,1441,361,0'], [1, '2199,-18,2158,-17,2119,-14,2082,-9,2047,-3,2013,6,1982,17,1952,30,1924,44,1898,61,1874,79,1851,100,1831,122,1812,146,1795,173,1779,201,1765,230,1753,262,1742,296,1733,331,1726,368,1720,407,1716,448,1713,491,1712,535,1712,2000,2101,2000,2101,551,2102,518,2104,486,2107,455,2111,433,2116,413,2124,395,2133,380,2140,371,2149,363,2160,357,2171,353,2184,351,2199,350,2214,351,2227,353,2239,357,2249,363,2258,370,2266,379,2273,391,2280,405,2285,420,2289,437,2291,455,2294,486,2296,518,2297,551,2297,2000,2685,2000,2685,535,2684,491,2682,448,2678,407,2672,368,2665,331,2656,296,2645,262,2633,230,2619,201,2603,173,2586,146,2567,122,2546,100,2524,79,2500,61,2474,44,2446,30,2416,17,2384,6,2351,-3,2316,-9,2279,-14,2240,-17'], [2, '2839,0,2839,2000,3448,2000,3616,781,3783,2000,4398,2000,4398,0,4032,0,4032,1441,3802,0,3443,0,3200,1441,3200,0'], [3, '4575,2000,5117,2000,5156,1999,5192,1996,5227,1992,5260,1986,5291,1978,5320,1968,5347,1957,5372,1944,5395,1929,5416,1912,5435,1894,5451,1875,5465,1854,5478,1832,5490,1808,5500,1781,5509,1753,5517,1723,5523,1691,5528,1657,5531,1621,5533,1583,5534,1543,5534,1456,5533,1421,5531,1389,5527,1358,5521,1328,5514,1300,5506,1274,5495,1250,5484,1227,5470,1206,5455,1187,5438,1170,5420,1155,5400,1141,5378,1130,5355,1120,5330,1112,5356,1105,5380,1095,5403,1084,5423,1071,5442,1056,5460,1039,5475,1020,5489,999,5501,977,5511,953,5522,921,5531,887,5539,851,5545,813,5550,774,5554,733,5556,691,5557,647,5556,592,5554,540,5550,489,5545,440,5538,394,5530,349,5520,307,5510,271,5499,238,5485,207,5469,178,5452,150,5433,125,5412,102,5389,81,5369,65,5347,52,5324,40,5299,29,5273,20,5245,13,5215,7,5184,3,5151,1,5117,0,4575,0|5006,352,5029,353,5050,356,5069,360,5087,366,5102,374,5116,384,5128,395,5138,408,5147,423,5153,440,5158,458,5160,478,5161,500,5161,750,5161,777,5159,803,5155,826,5150,848,5144,867,5136,885,5128,898,5118,909,5106,918,5092,925,5076,930,5059,933,5040,934,4966,934,4966,355,4981,353,4995,353|4966,1247,5048,1247,5063,1247,5076,1250,5088,1255,5098,1261,5107,1269,5114,1278,5119,1290,5125,1308,5130,1327,5133,1348,5135,1370,5135,1393,5135,1594,5134,1613,5132,1629,5128,1644,5122,1656,5114,1667,5105,1675,5093,1682,5081,1687,5066,1690,5050,1691,4966,1691'], [4, '5827,2000,6506,2000,6695,0,6317,0,6289,323,6048,323,6023,0,5634,0|6258,642,6170,1659,6152,1659,6076,642'], [5, '6800,0,6800,2000,7186,2000,7186,0']] },
  dv: { w: 3159, n: 1, s: [[0, '1259,500,1278,491,1295,481,1310,470,1322,458,1333,444,1342,428,1350,411,1356,392,1361,371,1365,349,1367,324,1368,298,1368,221,1367,195,1365,171,1361,148,1356,127,1350,108,1342,91,1333,75,1322,62,1310,50,1295,38,1278,28,1259,19,1239,12,1216,7,1193,3,1167,1,1139,0,897,0,866,1,837,2,809,5,784,10,760,15,738,22,713,31,690,43,668,56,648,71,629,88,611,107,594,127,576,150,560,174,544,200,491,289,838,289,873,235,880,225,888,216,896,210,904,205,914,201,924,199,936,197,949,197,1017,197,1030,197,1041,199,1050,201,1057,204,1062,207,1065,212,1068,219,1070,228,1071,239,1071,251,1071,267,1071,279,1070,290,1068,299,1065,306,1062,311,1057,314,1050,317,1041,319,1030,320,1017,321,934,321,934,1063,798,1063,798,864,797,838,795,813,791,791,786,770,779,751,770,734,760,718,749,704,736,693,721,682,704,673,684,665,662,658,638,653,611,648,582,645,551,643,517,643,368,643,334,643,303,645,274,648,247,653,223,658,201,665,181,673,164,682,149,693,136,704,125,718,115,734,106,751,99,770,94,791,90,813,88,838,87,864,87,1073,88,1096,90,1118,94,1138,100,1156,107,1173,116,1188,126,1202,138,1214,150,1224,165,1232,182,1239,201,1246,222,1251,246,1255,272,1257,300,1259,331,1260,502,1260,502,1429,0,1429,0,1625,2730,1625,2730,1735,2731,1758,2733,1780,2737,1800,2743,1818,2750,1835,2758,1851,2769,1864,2780,1876,2793,1886,2808,1894,2824,1901,2844,1908,2865,1913,2889,1917,2915,1919,2943,1921,2974,1922,3159,1922,3159,1742,3066,1742,3054,1741,3045,1739,3037,1734,3032,1730,3029,1724,3027,1716,3026,1707,3026,1625,3145,1625,3145,1429,3026,1429,3026,1150,2693,1150,2682,1149,2672,1146,2664,1142,2659,1137,2656,1131,2654,1124,2653,1115,2653,1073,2654,1064,2656,1057,2659,1051,2664,1046,2672,1042,2682,1039,2693,1038,2814,1038,2844,1038,2873,1036,2899,1033,2922,1029,2944,1024,2963,1018,2980,1011,2995,1003,3007,993,3019,981,3029,967,3038,952,3045,935,3050,917,3054,897,3057,875,3057,852,3057,693,3057,670,3054,649,3050,629,3045,610,3038,593,3029,578,3019,564,3007,552,2995,543,2980,534,2963,527,2944,521,2922,516,2899,512,2873,509,2844,508,2814,507,2653,507,2653,399,2357,399,2357,794,2653,794,2653,686,2721,686,2733,687,2743,690,2751,694,2755,699,2759,705,2761,712,2761,721,2761,824,2761,833,2759,840,2755,846,2751,851,2743,855,2733,858,2721,859,2601,859,2570,859,2542,861,2516,864,2492,868,2471,873,2452,879,2435,886,2420,895,2408,904,2396,916,2386,930,2377,945,2370,962,2364,981,2360,1001,2358,1022,2357,1045,2357,1143,2358,1166,2360,1188,2364,1208,2370,1226,2377,1243,2386,1258,2396,1272,2408,1284,2420,1293,2435,1302,2452,1309,2471,1315,2492,1320,2516,1324,2542,1327,2570,1329,2601,1329,2730,1329,2730,1429,2235,1429,2235,507,1939,507,1939,651,1931,649,1915,645,1897,643,1876,643,1580,643,1553,644,1528,646,1504,650,1482,655,1462,662,1443,671,1426,681,1410,693,1398,704,1387,718,1378,734,1370,751,1363,770,1358,791,1355,813,1353,838,1352,864,1352,1143,1353,1166,1355,1188,1359,1208,1365,1226,1372,1243,1380,1258,1391,1272,1402,1284,1415,1293,1429,1302,1446,1309,1466,1315,1487,1320,1511,1324,1537,1327,1565,1329,1596,1329,1866,1329,1866,1150,1740,1150,1812,1061,1842,1024,1903,949,1949,894,1947,906,1946,912,1945,920,1944,930,1942,957,1941,971,1940,1006,1939,1026,1939,1073,1939,1429,1230,1429,1230,509,1239,507|798,1260,934,1260,934,1429,798,1429|362,1055,358,1050,355,1044,353,1037,352,1028,352,882,353,870,355,861,359,854,364,848,373,844,383,841,395,840,458,840,470,841,481,844,490,848,495,854,499,861,501,870,502,882,502,1063,392,1063,380,1062,370,1059|1756,949,1648,1085,1648,882,1649,870,1651,861,1654,854,1659,848,1666,844,1676,841,1688,840,1846,840'], [0, '984,1775,984,2000,1197,2000,1197,1775']] }
};

/* ---------- 2  the letters: outlines above (Anton and Teko Devanagari, made by build/title_word.py), given a body here ---------- */
/* front, a rounded edge, sides. x to the right, y from 0 (foot) to 1 (top), z towards us. Normals run on round curves and break at corners */
function tmBody(k, deep, bev) {
  const W = TMW[k],
    S = 2000,
    P = [],
    N = [],
    A = [],
    I = [],
    ROUND = 3,
    put = (x, y, z, nx, ny, nz, l) => (P.push(x, y, z), N.push(nx, ny, nz), A.push(l), P.length / 3 - 1);
  for (const [li, t] of W.s) {
    const l = W.n > 1 ? li - (W.n - 1) / 2 : 0,
      face = [];
    t.split('|').forEach((r, j) => {
      const v = r.split(',').map(Number),
        q = [];
      for (let i = 0; i < v.length; i += 2) q.push(new THREE.Vector2((v[i] - W.w / 2) / S, v[i + 1] / S));
      /* the body lies on the left hand of whoever walks along the line: outside against the clock, holes with it */
      if (THREE.ShapeUtils.isClockWise(q) !== j > 0) q.reverse();
      const n = q.length,
        E = q.map((a, i) => {
          const b = q[(i + 1) % n],
            dx = b.x - a.x,
            dy = b.y - a.y,
            d = hyp(dx, dy) || 1;
          return [dy / d, -dx / d];
        }),
        M = q.map((a, i) => {
          const e = E[(i + n - 1) % n],
            f = E[i],
            d = e[0] * f[0] + e[1] * f[1],
            m = 1 / Math.max(0.03, 1 + d),
            x = e[0] + f[0],
            y = e[1] + f[1],
            h = hyp(x, y) || 1;
          return { x: x * m, y: y * m, s: d > 0.9, nx: x / h, ny: y / h };
        }),
        ring = (i, a) => {
          /* a = 0: at the side .. 1: at the front */ const c = Math.cos((a * PI) / 2),
            s = Math.sin((a * PI) / 2);
          return [q[i].x - M[i].x * bev * (1 - c), q[i].y - M[i].y * bev * (1 - c), deep / 2 - bev * (1 - s), c, s];
        };
      for (let i = 0; i < n; i++) {
        const o = (i + 1) % n,
          na = M[i].s ? [M[i].nx, M[i].ny] : E[i],
          nb = M[o].s ? [M[o].nx, M[o].ny] : E[i],
          wall = (a, b) => {
            const p = put(a[0][0], a[0][1], a[0][2], na[0] * a[0][3], na[1] * a[0][3], a[0][4], l);
            put(a[1][0], a[1][1], a[1][2], nb[0] * a[1][3], nb[1] * a[1][3], a[1][4], l);
            put(b[1][0], b[1][1], b[1][2], nb[0] * b[1][3], nb[1] * b[1][3], b[1][4], l);
            put(b[0][0], b[0][1], b[0][2], na[0] * b[0][3], na[1] * b[0][3], b[0][4], l);
            I.push(p, p + 1, p + 2, p, p + 2, p + 3);
          },
          back = [i, o].map(z => [q[z].x, q[z].y, -deep / 2, 1, 0]);
        let a = [ring(i, 0), ring(o, 0)];
        wall(back, a);
        for (let g = 1; g <= ROUND; g++) {
          const b = [ring(i, g / ROUND), ring(o, g / ROUND)];
          wall(a, b);
          a = b;
        }
      }
      face.push(q.map((p, i) => new THREE.Vector2(p.x - M[i].x * bev, p.y - M[i].y * bev)));
    });
    const at = P.length / 3;
    for (const f of face) for (const p of f) put(p.x, p.y, deep / 2, 0, 0, 1, l);
    const V = [].concat(...face);
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(face[0], face.slice(1))) {
      const s = (V[b].x - V[a].x) * (V[c].y - V[a].y) - (V[c].x - V[a].x) * (V[b].y - V[a].y);
      s > 0 ? I.push(at + a, at + b, at + c) : I.push(at + a, at + c, at + b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('aL', new THREE.Float32BufferAttribute(A, 1));
  g.setIndex(I);
  return g;
}
/* uGap: room between the letters, uWide: how wide the word is (both in heights of a letter), uLight: how far the light has come from the left, uGlint: a second, faint run of it */
const TMU = { uGap: { value: 0 }, uWide: { value: 1 }, uLight: { value: 0 }, uGlint: { value: -1 } };
const TM_FS = /* glsl */ `
uniform float uGap,uWide,uLight,uGlint; varying vec3 vP,vN_,vR_;
void main(){
 vec3 v=vWPos-cameraPosition; float D=max(length(v),1.); vec3 V=v/D,N=normalize(vN_+vec3(0.,1e-6,0.)),F=normalize(cross(vR_,vec3(0.,1.,0.))+vec3(0.,1e-6,0.));
 float h=clamp(vP.y,0.,1.),x=clamp(vP.x/uWide+.5,0.,1.),front=clamp(dot(N,F),0.,1.),side=dot(N,normalize(vec3(uSun.x,.0,uSun.z)+vec3(1e-6)));
 /* the front carries the evening: warm ivory above, gold in the lower third */
 vec3 c=mix(vec3(1.10,.42,.135),vec3(1.50,.62,.20),smoothstep(.06,.30,h)); c=mix(c,vec3(1.95,.99,.37),smoothstep(.26,.54,h)); c=mix(c,vec3(2.20,1.42,.70),smoothstep(.50,.84,h));
 /* its body is stone: rosy and dark where it looks away from the sun, glowing where it looks towards it, pale from above */
 vec3 b=mix(vec3(.205,.088,.098),vec3(1.42,.50,.235),smoothstep(-.45,.62,side)); b=mix(b,vec3(.95,.60,.50),smoothstep(.35,.9,N.y)); b=mix(b,vec3(.13,.058,.07),smoothstep(.35,.9,-N.y)); b*=.66+.44*h;
 c=mix(b,c,smoothstep(.50,.985,front));
 /* no two metres of stone alike: broad clouds of tone, a fine grain, long faint runs downwards */
 vec2 q=vec2(vP.x+vP.z*1.7,h); float g1=texture2D(uNoise,q*1.13+.17).r,g2=texture2D(uNoise,q*5.9+.41).g,g3=texture2D(uNoise,vec2(q.x*3.1,h*.21)).b; c*=1.+(g1-.5)*.20+(g2-.5)*.13+(g3-.5)*.10*smoothstep(0.,.5,h);
 vec3 H=uSun-V; H/=max(length(H),1e-3); c+=uSunCol*pow(max(dot(N,H),0.),24.)*.42*(1.-smoothstep(.80,.97,front));
 /* before the light has come the word is only a shape in the haze */
 float w=smoothstep(0.,1.,clamp((uLight*1.42-x)/.42,0.,1.)),edge=w*(1.-w)*4.; vec3 hz=hazeColor(V),d=mix(hz*.80,vec3(.17,.17,.27),.55*smoothstep(.0,.8,h)); c=mix(d,c,w)+vec3(1.,.50,.20)*edge*.50*(.4+.6*front);
 float g=1.-clamp(abs(x-uGlint)/.16,0.,1.); c*=1.+.16*g*g*(3.-2.*g);
 /* its feet stand in the breath of the sea: thick below, in slow drifting banks */
 float n=texture2D(uNoise,vec2(vP.x*.23+uTime*.0021,h*.42)).r*.6+texture2D(uNoise,vec2(vP.x*.71-uTime*.0034,h*.9+.3)).g*.4,a=.88*exp(-h*10.5)+.05; a=clamp(a+(n-.5)*.55*exp(-h*6.),0.,1.);
 c=mix(c,hz*1.03,a); if(cameraPosition.y<0.) c*=.8;
 c=mix(c,hz,clamp(uRain*.85,0.,.9)); gl_FragColor=vec4(min(max(c,vec3(0.)),vec3(3e4)),1.); }`;
TM.word = k => {
  if (!TM.words) TM.words = {};
  if (TM.words[k]) return TM.words[k];
  if (!TM.wordMat)
    TM.wordMat = new THREE.ShaderMaterial({
      uniforms: Object.assign({}, GU, TMU),
      toneMapped: false,
      vertexShader:
        'attribute float aL; uniform float uGap; varying vec3 vWPos,vP,vN_,vR_; void main(){ vec3 p=position; p.x+=aL*uGap; vP=p; vec4 w=modelMatrix*vec4(p,1.); vWPos=w.xyz; mat3 m=mat3(modelMatrix); vN_=m*normal; vR_=normalize(m[0]); gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: GLSL_SHARED + TM_FS,
    });
  const m = (TM.words[k] = new THREE.Mesh(tmBody(k, 0.085, 0.0125), TM.wordMat));
  /* in the picture and in the mirror of the sea, never in the light probe; drawn after the city and before the sky */
  m.layers.set(LAYER_DYN);
  m.renderOrder = 40;
  m.frustumCulled = false;
  m.visible = false;
  m.name = 'title word ' + k;
  scene.add(m);
  return m;
};

/* ---------- 3  the camera and the first seconds ---------- */
/* at: where the camera hangs, dir: where it looks (x, z), far: how far out the word stands, down(a): how many degrees the view is tipped for a window a times as wide as high,
   drift: metres it glides forward, sideways and up, there and back again without an end, and how far it leans after the pointer or the right stick, rise: metres it comes up in the first seconds */
const TMC = {
  /* over the roofs behind Marine Drive: the bay, the skyline of Nariman Point, the bridge */
  roofs: {
    at: [-40, 64, -330],
    dir: [-290, 450],
    fov: 60,
    far: 3000,
    down: a => lerp(5.12, 3.2, sat((a - 1.46) / 0.32)),
    drift: [14, -20, 2, 9, 3],
    rise: 8,
  },
  /* close behind Arjun, who sits on the sea wall and looks at the bay: TM.seat() finds the place, TM.man is he */
  wall: { at: [-97, 1.35, -330], dir: [-290, 450], fov: 44, far: 3000, down: () => 0.6, drift: [0.5, 0.7, 0.05, 0.35, 0.1], rise: 0.25 },
};
const TM_CALM = matchMedia('(prefers-reduced-motion:reduce)');
TM.calm = () => TM_CALM.matches;
/* how long each picture stays when TM.tour is on, in seconds: roofs, wall, roofs ... with a slow dark between them. Off, the camera stays over the roofs */
TM.tour = false;
const TM_STAY = { roofs: 85, wall: 60 };
/* the place on the sea wall that looks down the bay, and the camera behind it: he sits a third from the right, the word stands before him */
TM.seat = () => {
  const d = TMC.roofs.dir,
    l = hyp(...d),
    dx = d[0] / l,
    dz = d[1] / l;
  let b = null;
  for (const w of SEAWALL) {
    const e = hyp(w.x + 110, w.z + 330);
    if (!b || e < b.e)
      b = { e, x: w.x + Math.sin(w.yaw) * 0.38, z: w.z + Math.cos(w.yaw) * 0.38, yaw: w.yaw, turn: wrapA(Math.atan2(dx, dz) - w.yaw) };
  }
  if (b) TMC.wall.at = [b.x - dx * 2.9 + dz * 0.95, 1.35, b.z - dz * 2.9 - dx * 0.95];
  return b;
};
TM.sit = on => {
  if (on && !TM.man) {
    const b = TM.seat();
    if (!b) return;
    const p = (TM.man = newPerson(RNG(5), 'cabbie', b.x, CURB + 0.24, b.z, b.yaw + 0.4 * b.turn));
    p.o = HERO;
    TM.gaze = 0.45 * b.turn;
    p.st = p.mode = 'sit';
    p.hold = p.keep = p.onWalk = true;
    p.hp = 100;
    addPed(p);
  } else if (!on && TM.man) {
    const i = PEDS.indexOf(TM.man);
    if (i >= 0) PEDS.splice(i, 1);
    TM.man = null;
  }
};
/* all that follows from the shape of a window a times as wide as high: how the view is tipped, how large the letters are, how far apart, where on the screen their feet stand (0 top .. 1) and how much of the height the word is wide */
TM.plan = a => {
  const c = TMC[TM.shot],
    k = uiLang() === 'en' ? 'en' : 'dv',
    W = TMW[k],
    T = Math.tan((c.fov * PI) / 360),
    st = Math.min(a, 1.97) /* wider windows get more city, not a wider word */,
    tip = (c.down(a) * PI) / 180,
    /* the letters stand upright on the sea from the horizon to just under the upper edge */
    top = k === 'en' ? lerp(0.066, 0.052, sat((a - 1.46) / 0.32)) : 0.05,
    y0 = c.at[1] - SEA_Y,
    foot = 0.5 - Math.tan(tip - Math.atan(y0 / c.far)) / (2 * T),
    deep = h => c.far * Math.cos(tip) - (h - y0) * Math.sin(tip),
    w0 = W.w / 2000;
  let H = c.far * Math.tan(Math.atan((0.5 - top) * 2 * T) - tip) + y0,
    gap = 0;
  const wide = 0.934 * 2 * T * st * deep(H);
  if (W.n > 1) {
    gap = (wide / H - w0) / (W.n - 1);
    if (gap < 0.012) {
      gap = 0.012;
      H = wide / (w0 + gap * (W.n - 1));
    } else gap = Math.min(gap, 0.075);
  } else H = Math.min(H, (0.8 * wide) / w0);
  const w = w0 + gap * (W.n - 1);
  return { c, a, k, T, st, tip, y0, foot, H, gap, w, on: (w * H) / (2 * T * deep(H / 2)) };
};
TM.aim = () => {
  const p = TM.plan(camera.aspect || 1.5),
    { c, k, H, y0, T, st } = p,
    q = hyp(...c.dir),
    f = [c.dir[0] / q, c.dir[1] / q],
    r = [-f[1], f[0]];
  TMU.uGap.value = p.gap;
  TMU.uWide.value = p.w;
  for (const n in TM.words || {}) TM.words[n].visible = false;
  const m = TM.word(k);
  m.visible = true;
  m.position.set(c.at[0] + f[0] * c.far, SEA_Y, c.at[2] + f[1] * c.far);
  m.rotation.set(0, Math.atan2(-f[0], -f[1]), 0);
  m.scale.setScalar(H);
  m.updateMatrixWorld();
  /* the sun goes down in the gate between the legs of the A, just above the water. The other script has no gate: there it stands free, beside the last letter */
  const en = k === 'en',
    side = en ? (1.2885 + 1.5 * p.gap) * H : 0.72 * st * T * c.far;
  p.az = (Math.atan2(f[0] * c.far + r[0] * side, -(f[1] * c.far + r[1] * side)) * 180) / PI;
  p.el = en ? (Math.atan((0.098 * H - y0) / hyp(c.far, side)) * 180) / PI : 3;
  TM.v = Object.assign(p, { f, r, shot: TM.shot });
};
/* the light of the title is that of a quarter past six, only the sun is lower and stands where the picture wants it */
const TM_HOUR = 18.2,
  tmOldLook = dayLook;
dayLook = function (h) {
  const p = tmOldLook(h);
  if (TM.wx && TM.v && Math.abs(h - TM_HOUR) < 0.01) {
    p.sunAz = TM.v.az;
    p.sunEl = TM.v.el;
    p.disc = 10;
    /* so low the sun has lost most of its strength: the glass of the towers glows, it does not glare. No window outshines the letters */ p.sunI *= 0.28;
    p.glow *= 0.7;
  }
  return p;
};
/* the pictures behind the title: no cuts, one long breath. While the poster is still up, and in the first moment after it, everything is black */
const tmOldCam = attractCam; /* the settings hold the camera themselves while they drive through the city for a test (19sc) */
attractCam = function (dt) {
  const trial = typeof TRIAL !== 'undefined' && TRIAL.on;
  if (trial !== !!TM.trial) {
    TM.trial = trial;
    if (TM.v) TM.word(TM.v.k).visible = !trial;
  }
  if (trial) {
    finalPass.uniforms.uFade.value = 0;
    tmOldCam(dt);
    return;
  }
  /* while two pictures are compared there the view stands still. The street goes on living */ if (typeof MENU !== 'undefined' && MENU.on)
    dt = 0;
  /* a change of the graphics in the settings sets the hour anew */ else if (TM.wx && DAY.h !== TM_HOUR) setHour(TM_HOUR);
  if (TM.on) {
    /* the first seconds go by the clock on the wall, so a slow computer does not sit in the dark; checks give their own steps */
    const now = performance.now(),
      w = window.TESTING || !dt ? dt : clamp((now - TM.last) / 1000, dt, 0.7);
    TM.last = now;
    TM.t += w * (TM.fast ? 6 : 1);
    TM.st += dt;
    if (TM.tour && !TM.calm() && TM.st > TM_STAY[TM.shot] + 2) TM.shot = TM.shot === 'roofs' ? 'wall' : 'roofs';
  }
  if (!TM.v || TM.v.a !== camera.aspect || TM.v.shot !== TM.shot || (TM.v.k === 'en') !== (uiLang() === 'en')) {
    if (!TM.v || TM.v.shot !== TM.shot) {
      ATTRACT.need = 1;
      TM.st = 0;
      TM.sit(TM.shot === 'wall');
      if (TM.on) TM.size();
    }
    TM.aim();
  }
  /* he looks over at the evening */ if (TM.man) TM.man.hv = clamp(TM.gaze, -0.8, 0.8);
  const t = TM.st,
    { c, f, r, tip } = TM.v,
    q = TM.calm() ? 0 : 1,
    D = c.drift,
    go = 0.5 * D[0] * (1 - Math.cos((t * TAU) / 150)) * q,
    si = D[1] * (Math.sin((t * TAU) / 124 - 0.5) + Math.sin(0.5)) * q,
    up = (D[2] * Math.sin((t * TAU) / 90) - c.rise * Math.pow(1 - sat(t / 10), 3)) * q,
    /* a breath of air under the camera */ nx = q * 0.0011 * (Math.sin(t * 0.31) + 0.6 * Math.sin(t * 0.73 + 1)),
    ny = q * 0.0008 * (Math.sin(t * 0.37 + 2) + 0.5 * Math.sin(t * 0.83));
  if (Math.abs(camera.fov - c.fov) > 0.01) {
    camera.fov = c.fov;
    camera.updateProjectionMatrix();
  }
  /* the view leans a little after his hand: the roofs slide, the word stands */
  const e = TM.lean,
    lw = q * (1 - Math.exp(-1.6 * dt));
  if (PAD.on) {
    e.tx = PAD.rx || 0;
    e.ty = PAD.ry || 0;
  }
  e.x += (e.tx - e.x) * lw;
  e.y += (e.ty - e.y) * lw;
  const sx = si + e.x * D[3],
    sy = up - e.y * D[4];
  camera.position.set(c.at[0] + f[0] * go + r[0] * sx, c.at[1] + sy, c.at[2] + f[1] * go + r[1] * sx);
  /* it always looks at the same point far out, so the word stands still and the city slides by before it */
  const far = c.far,
    lx = f[0] + r[0] * nx,
    lz = f[1] + r[1] * nx;
  camera.lookAt(c.at[0] + lx * far, c.at[1] - Math.tan(tip + ny) * far, c.at[2] + lz * far);
  CAM.yaw = Math.atan2(f[0], f[1]);
  const T = TM.t,
    /* open: the first seconds; between two pictures of the tour it goes dark and comes up again */
    open =
      smooth(TMT.open[0], TMT.open[1], T) *
      (TM.tour ? (T > t + 1 ? smooth(0.5, 3, t) : 1) * (1 - smooth(TM_STAY[TM.shot], TM_STAY[TM.shot] + 1.8, t)) : 1);
  finalPass.uniforms.uFade.value = TM.on ? 1 - Math.pow(open, 2.4) : 1;
  TMU.uLight.value = sat((T - TMT.light[0]) / (TMT.light[1] - TMT.light[0]));
  /* now and then a faint second run of light, like sun on a wet wall */ TMU.uGlint.value =
    q && T > 14 ? (((T - 14) % 26) / 7) * 1.4 - 0.2 : -1;
  if (TM.on) {
    if (T > TMT.name && !TM.in1) $('title').classList.add('in1');
    if (T > TMT.name) TM.in1 = 1;
    if (T > TMT.list && !TM.in2) {
      TM.in2 = 1;
      $('title').classList.add('in2');
    }
    if (TM.fast && T > TMT.list + 0.6) TM.fast = false;
  }
};
/* any key in the first seconds only says: go on. True as long as the list was not there yet */
TM.hurry = () => {
  if (TM.t < TMT.list + 0.6) TM.fast = true;
  if (TM.in2) return false;
  $('title').classList.add('in1', 'in2');
  TM.in1 = TM.in2 = 1;
  return true;
};
/* from up here the halo of a street lamp would be a few points wide: while the title is on the lamps of the city shine wider and warmer */
TM.lamps = on => {
  if (!TM.lamp)
    scene.traverse(o => {
      const u = o.material && o.material.uniforms;
      if (u && u.uGate && u.uGate.value === 1 && u.uMin && u.uGlow) TM.lamp = { u, min: u.uMin.value, glow: u.uGlow };
    });
  const l = TM.lamp;
  if (!l) return;
  l.u.uMin.value = on ? 0.017 : l.min;
  l.u.uGlow = on ? { value: 1.35 } : l.glow;
};
/* the evening of the title: a little after six, clear, whatever the weather was about to do. The game gets its own weather back */
TM.sky = on => {
  TM.lamps(on);
  if (on) {
    if (!TM.wx) {
      TM.wx = Object.assign({}, WX, { q: WX.q.slice() });
      delete TM.wx.pool;
      delete TM.wx.wet;
      TM.h0 = DAY.h;
    }
    WX.auto = false;
    WX.rain = WX.target = WX.cover = WX.cv = WX.hold = 0;
    if (!TM.v) TM.aim();
    setHour(TM_HOUR);
  } else if (TM.wx) {
    Object.assign(WX, TM.wx);
    TM.wx = null;
    setHour(TM.h0);
  }
};
/* a handful of gulls crosses the view now and then, between the roofs and the letters. They borrow shape and paint from the birds of the city (16_fx) */
const TM_GULLS = 9;
TM.gulls = dt => {
  if (!TM.v || typeof FX === 'undefined' || !FX.birdM) return;
  let b = TM.flock;
  if (!b) {
    const s = FX.birdM.geometry,
      g = new THREE.BufferGeometry(),
      st = new THREE.InstancedBufferAttribute(new Float32Array(TM_GULLS * 4), 4),
      R = RNG(31);
    g.setAttribute('position', s.attributes.position);
    g.setAttribute('aW', s.attributes.aW);
    g.setAttribute('iB', st);
    g.setIndex(s.index);
    /* loose wings to the left and right of the first one: aside, behind, higher, its own beat */
    const p = Array.from({ length: TM_GULLS }, (_, i) => {
      const n = (i + 1) >> 1;
      return [n * (i & 1 ? 1 : -1) * R.r(2.3, 3.6), -n * R.r(2.2, 4.2), R.r(-1.3, 1.3), R() * TAU, R.r(13, 17)];
    });
    b = TM.flock = { m: new THREE.InstancedMesh(g, FX.birdM.material, TM_GULLS), st, p, wait: 5.5, t: 0, way: -1 };
    b.m.frustumCulled = false;
    b.m.name = 'title gulls';
    scene.add(b.m);
  }
  const on = TM.on && TM.shot === 'roofs' && !TM.calm();
  if (on && b.wait > 0) {
    b.wait -= dt;
    b.t = 0;
    if (b.wait <= 0) b.way = -b.way;
  }
  b.m.visible = on && b.wait <= 0;
  if (!b.m.visible) return;
  b.t += dt;
  const LONG = 31,
    { c, f, r } = TM.v,
    /* the way they take, seen from where the camera hangs: aside, ahead, up */
    way = u => [b.way * lerp(-160, 175, u), 84 + 34 * u + 12 * Math.sin(u * PI), -2 + 13 * u + 3 * Math.sin(u * 7)],
    u = b.t / LONG,
    A = way(u),
    B = way(u + 0.004);
  if (u > 1) {
    b.wait = 12 + fxr() * 16;
    return;
  }
  const at = q => [c.at[0] + r[0] * q[0] + f[0] * q[1], c.at[1] + q[2], c.at[2] + r[1] * q[0] + f[1] * q[1]],
    P = at(A),
    Q = at(B),
    l = hyp(Q[0] - P[0], Q[2] - P[2]) || 1,
    dx = (Q[0] - P[0]) / l,
    dz = (Q[2] - P[2]) / l,
    yaw = Math.atan2(dx, dz),
    t = GU.uTime.value;
  b.p.forEach(([a, h, y, ph, w], i) => {
    const s = Math.sin(t * 0.55 + ph);
    mSet(
      MX[6],
      P[0] + dz * a + dx * h,
      P[1] + y + 0.7 * Math.sin(t * 0.8 + ph),
      P[2] - dx * a + dz * h,
      -0.06,
      yaw + 0.08 * s,
      0.14 * Math.sin(t * 0.7 + ph * 2),
      2.2,
    );
    b.m.instanceMatrix.array.set(MX[6], i * 16);
    /* some strokes, then a long glide */ b.st.setXYZW(i, 0.3 + 0.34 * smooth(-0.2, 0.5, s), w, ph, 0.3);
  });
  b.m.instanceMatrix.needsUpdate = b.st.needsUpdate = true;
};

/* ---------- 4  the list. All measures in units of a picture 1096 high (--u) ---------- */
/* which card belongs to an entry */ const TMK = {
  cont: 'save',
  new: '',
  job: 'job',
  save: 'three',
  set: '',
  how: 'keys',
  full: '',
  cred: '',
  us: '',
};
TM.size = () => {
  const w = innerWidth,
    h = innerHeight,
    slim = w / h < 1.05,
    u = slim ? Math.min(w / 700, h / 1096) : Math.min(w / 1360, h / 1096),
    p = TM.plan(w / h),
    H = h / u,
    T = $('title'),
    set = (k, v) => T.style.setProperty(k, v);
  TM.u = u;
  set('--u', u.toFixed(4) + 'px');
  /* list, name and card keep to the edges of the word, also in a very wide window */ TM.mx = Math.max(
    64 * Math.min(u, w / 1360),
    p.k === 'en' ? (w - p.on * h) / 2 + 8 * u : (w - 1.8 * h) / 2,
  );
  set('--mx', TM.mx.toFixed(1) + 'px');
  /* name and card stand below the feet of the letters */ set('--ft', (p.foot * 100).toFixed(2));
  set('--ph', clamp(H - 92 - 104 - p.foot * H - 197, 110, 227).toFixed(0));
  T.classList.toggle('slim', slim);
  T.classList.toggle('dv', uiLang() !== 'en');
  T.lang = uiLang();
};
TM.lay = () => {
  const M = $('tmenu');
  if (!M) return;
  const L = (TM.L = [...document.querySelectorAll('#title .e')].filter(e => !e.hidden)),
    B = L.filter(e => !e.classList.contains('sm')),
    u = TM.u,
    H = innerHeight / u,
    x0 = TM.mx;
  if (!L.length) return;
  TM.i = clamp(TM.i, 0, L.length - 1);
  const cur = L[TM.i];
  if (!cur.classList.contains('sm')) TM.big = B.indexOf(cur);
  TM.big = clamp(TM.big, 0, B.length - 1);
  /* the chosen row takes the room of two; on low windows the others move closer */
  const wide = 122,
    row = clamp((H * 0.545 - wide) / Math.max(1, B.length - 1), 44, 58);
  let y = H - 104 - wide - row * (B.length - 1),
    x = 0;
  TM.at.length = 0;
  for (const e of L) {
    const hot = e === cur;
    if (e.classList.contains('sm')) {
      const w = e._w || 120;
      e.style.setProperty('--x', x.toFixed(1));
      TM.at.push([(H - 78) * u, (H - 18) * u, x0 + (x - 14) * u, x0 + (x + w + 14) * u]);
      x += w + 38;
    } else {
      const open = B[TM.big] === e,
        h = open ? wide : row;
      e.style.setProperty('--y', y.toFixed(1));
      TM.at.push([y * u, (y + h) * u, 0, x0 + 620 * u]);
      e.classList.toggle('open', open);
      if (open) $('title').style.setProperty('--bar', y.toFixed(1));
      y += h;
    }
    e.classList.toggle('hot', hot);
    e.setAttribute('aria-current', hot ? 'true' : 'false');
  }
  $('title').classList.toggle('foot', cur.classList.contains('sm'));
};
/* long words of other languages are drawn a little smaller, nothing is ever cut off */
TM.fit = () => {
  for (const e of TM.L) {
    const b = e.querySelector('b'),
      s = e.querySelector('small');
    e._w = b.offsetWidth / TM.u;
    if (s) {
      e.style.setProperty('--k', Math.min(1, 640 / (b.offsetWidth / TM.u || 1)).toFixed(3));
      e.style.setProperty('--sk', Math.min(1, 660 / (s.offsetWidth / TM.u || 1)).toFixed(3));
    }
  }
  TM.lay();
};
TM.pick = (i, how) => {
  const n = TM.L.length;
  if (!n) return;
  i = (i + n) % n;
  const e = TM.L[i],
    same = i === TM.i && e.classList.contains('hot');
  TM.i = i;
  TM.lay();
  TM.show(e.dataset.m);
  if (same) return;
  if (how) TM.snd(0);
  if (how !== 'mouse' && e.focus) e.focus({ preventScroll: true });
};
TM.ok = () => {
  const e = TM.L[TM.i];
  if (!e) return;
  TM.snd(1);
  e.click();
};
TM.nav = {
  key(c) {
    const d = { ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1, Tab: 1, ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[c],
      go = c === 'Enter' || c === 'NumpadEnter' || c === 'Space' || c === 'KeyE';
    if ((d || go || c === 'Escape') && TM.hurry()) return true;
    if (d) {
      SCR.keys = true;
      TM.pick(TM.i + d, 'key');
      return true;
    }
    if (c === 'Home' || c === 'End') {
      TM.pick(c === 'Home' ? 0 : TM.L.length - 1, 'key');
      return true;
    }
    if (!go) return false;
    SCR.keys = true;
    TM.ok();
    return true;
  },
  pad(dt) {
    const h = PAD.hit;
    if ((h[0] || h[9] || h[12] || h[13]) && TM.hurry()) return;
    if (h[0] || h[9]) {
      TM.ok();
      return;
    }
    let d = 0;
    if (h[12] || h[14]) d = -1;
    else if (h[13] || h[15]) d = 1;
    else {
      const sm = TM.L[TM.i] && TM.L[TM.i].classList.contains('sm'),
        y = Math.abs(PAD.ly) >= Math.abs(PAD.lx) ? PAD.ly : sm ? PAD.lx : 0;
      if (Math.abs(y) < 0.5) TM.held = 0;
      else if (!TM.held) {
        TM.held = 1;
        TM.rep = 0.38;
        d = Math.sign(y);
      } else if ((TM.rep -= dt) <= 0) {
        TM.rep = 0.15;
        d = Math.sign(y);
      }
    }
    if (d) {
      TM.pick(TM.i + d, 'pad');
      rumble(0.12, 0.3, 34);
    }
  },
};
/* soft, like a fingertip on wood; the choice is a lower one with a string under it */
TM.snd = k => {
  if (!SND.ok) return;
  try {
    const T = SND.tools,
      B = SND.bus.ui.in;
    if (k) {
      T.tone('triangle', 196, 98, 0.32, 0.14, B);
      T.hitN(0.2, 420, 0.8, 0.07, 'lowpass', 1, B);
      SND.ui(1);
    } else {
      T.hitN(0.09, 900, 1.4, 0.03, 'bandpass', 1, B);
      T.tone('sine', 180, 130, 0.1, 0.05, B);
    }
  } catch (e) {}
};
/* the line of keys at the foot follows what he holds in his hands */
TM.legend = () => {
  const e = $('tkeys'),
    cap = t => esc(t[0].toUpperCase() + t.slice(1));
  if (e)
    e.innerHTML = `<span>${PAD.on ? btnIcon('L') : '<kbd>↑ ↓</kbd>'}${cap(tr('choose'))}</span><span>${PAD.on ? btnIcon(btnOf('ok')) : '<kbd>Enter</kbd>'}${cap(tr('open'))}</span>`;
};
{
  const f = setDevice;
  setDevice = function (p) {
    const was = PAD.on;
    f(p);
    if (TM.on && was !== PAD.on) {
      TM.legend();
      if (TM.el.keys) TM.draw('keys');
    }
  };
}
/* SCR leaves the title to us while no other screen is open */ {
  const d = Object.getOwnPropertyDescriptor(SCR, 'nav');
  Object.defineProperty(SCR, 'nav', {
    configurable: true,
    get() {
      return d.get.call(this) || (!this.st.length && TM.on && !GAME.on ? TM.nav : null);
    },
  });
}

/* ---------- 5  the card: a real picture of the game and what there is to know, nothing more ---------- */
const tEl = (g, k, t) => {
  const e = document.createElement(g);
  if (k) e.className = k;
  if (t !== undefined) e.textContent = t;
  return e;
};
/* a card is made again only when language, save, controller or window have changed */
TM.stamp = () => uiLang() + (PAD.on ? 'p' : 'k') + (SV.newest() || { head: { t: 0 } }).head.t + '.' + Math.round(TM.u * 100);
TM.draw = n => {
  const f = TM.cards[n];
  if (!f) return;
  let p = TM.el[n];
  if (!p) {
    p = TM.el[n] = tEl('div', 'cd_ c_' + n);
    $('tart').append(p);
    void p.offsetWidth;
  }
  const k = TM.stamp();
  if (p._k !== k) {
    p._k = k;
    p._wait = 0;
    p.textContent = '';
    try {
      p._no = f(p) === false;
    } catch (x) {
      p._no = true;
      console.warn('title card ' + n, x && x.message);
    }
  }
  TM.see(p);
};
/* a card shows itself only when all its pictures are there: rather no card than an empty frame */
TM.see = p => p.classList.toggle('on', p === TM.el[TM.now] && !p._no && !(p._wait > 0));
TM.show = m => {
  const n = TMK[m] || '';
  if (n !== TM.now) {
    TM.now = n;
    for (const q in TM.el) if (q !== n) TM.el[q].classList.remove('on');
  }
  if (n) TM.draw(n);
};
/* a picture fills its frame at full sharpness. An old, small photo gets a breath of grain, so that it does not look soft */
TM.paint = (cv, im) => {
  const r = Math.min(devicePixelRatio || 1, 2),
    W = (cv.width = Math.round(cv.offsetWidth * r) || 800),
    H = (cv.height = Math.round(cv.offsetHeight * r) || 412),
    g = cv.getContext('2d'),
    iw = im.naturalWidth || im.width,
    ih = im.naturalHeight || im.height,
    k = Math.max(W / iw, H / ih);
  g.imageSmoothingQuality = 'high';
  g.drawImage(im, (iw - W / k) / 2, (ih - H / k) * 0.55, W / k, H / k, 0, 0, W, H);
  if (cv._card) {
    const p = cv._card;
    cv._card = null;
    p._wait--;
    TM.see(p);
  }
  if (k < 1.6) return;
  if (!TM.grain) {
    const c = (TM.grain = document.createElement('canvas')),
      q = c.getContext('2d'),
      R = RNG(7);
    c.width = c.height = 128;
    const d = q.createImageData(128, 128);
    for (let i = 0; i < 128 * 128; i++) {
      const v = R() * 255;
      d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v;
      d.data[i * 4 + 3] = 255;
    }
    q.putImageData(d, 0, 0);
  }
  g.globalCompositeOperation = 'overlay';
  g.globalAlpha = 0.05;
  g.fillStyle = g.createPattern(TM.grain, 'repeat');
  g.fillRect(0, 0, W, H);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
};
/* the frame is never empty: a photo is decoded while the poster still stands, and without one the card shows that piece of the map */
TM.photoOf = r => {
  const k = r.slot + r.kind + '.' + r.head.t;
  let im = TM.ims[k];
  if (im !== undefined) return im;
  const u = BOX.get(BOX.base + r.slot + '.p' + r.kind);
  if (typeof u !== 'string' || !u.startsWith('data:image/jpeg')) return (TM.ims[k] = null);
  im = TM.ims[k] = new Image();
  im.src = u;
  return im;
};
TM.photo = (r, cv) => {
  const c = r.head.c || {},
    im = TM.photoOf(r),
    map = () => {
      const m = document.createElement('canvas');
      SV.mapPic(m, c.x || 0, c.z || 0);
      TM.paint(cv, m);
    };
  if (!im) map();
  else if (im.complete && im.naturalWidth) TM.paint(cv, im);
  else {
    im.addEventListener('load', () => TM.paint(cv, im));
    im.addEventListener('error', map);
  }
};
/* real pictures of the game for the missions: a pack beside the page (build/pack/title.json, made by build/title_pics.py) */
const TMP = {
  'Last Stop, Home': 'station',
  Bohni: 'gateway',
  Hafta: 'bazaar',
  'Dabba Express': 'auto',
  Adda: 'night',
  "Queen's Necklace": 'marine',
  'Queen’s Necklace': 'marine',
  'The Tail': 'night',
  'The Goods Yard': 'fort',
  'Meter Down': 'night',
  Varaat: 'bazaar',
  Local: 'station',
  Naksha: 'taj',
  Toofan: 'rain',
};
TM.pic = (n, cv) => {
  const go = im => (im.complete && im.naturalWidth ? TM.paint(cv, im) : im.addEventListener('load', () => TM.paint(cv, im)));
  if (TM.ims['=' + n]) go(TM.ims['=' + n]);
  else if (TM.pack)
    TM.pack.then(d => {
      if (!d || !d[n]) {
        /* no picture to be had: the words alone */ const p = cv._card;
        if (!p) return;
        cv._card = null;
        cv.parentNode.remove();
        p._wait--;
        TM.see(p);
        return;
      }
      const im = TM.ims['=' + n] || (TM.ims['=' + n] = new Image());
      if (!im.src) im.src = 'data:image/avif;base64,' + d[n];
      go(im);
    });
};
const tFrame = (p, card = p) => {
  const f = tEl('div', 'ph_'),
    c = tEl('canvas');
  c._card = card;
  card._wait++;
  f.append(c);
  p.append(f);
  return c;
};
TM.cards = {
  /* the last save */ save(p) {
    const r = SV.newest();
    if (!r) return false;
    const c = r.head.c || {},
      cv = tFrame(p),
      t = tEl('div', 'tx_');
    t.append(
      tEl('em', '', rs_(c.m)),
      tEl('h4', '', placeN(c)),
      tEl(
        'span',
        '',
        [hClock(c.h), trf('{i} of {n} missions', { i: c.i || 0, n: c.n || STORY.length }), trf('{c} of 6 corners', { c: c.c || 0 })].join(
          '  ·  ',
        ),
      ),
    );
    p.append(t);
    TM.photo(r, cv);
  },
  /* the next mission */ job(p) {
    const r = SV.newest(),
      c = (r && r.head.c) || {},
      m = STORY.concat(CAMP.C).find(m => m.title === c.q) || STORY[0];
    if (!m) return false;
    const cv = tFrame(p),
      t = tEl('div', 'tx_'),
      L = ['marine', 'night', 'fort', 'bazaar', 'taj', 'rain', 'auto', 'gateway'];
    t.append(tEl('em', '', m.act ? tr(m.act) : ''), tEl('h4', '', taskN(m.title)), tEl('span', 'br', tr(m.brief || '')));
    p.append(t);
    TM.pic(TMP[m.title] || L[(c.i || 0) % L.length], cv);
  },
  /* the three places */ three(p) {
    for (const s of SV.places || SV.scan()) {
      const r = s.best,
        d = tEl('div', 'rw_' + (r ? '' : ' no'));
      p.append(d);
      if (!r) {
        d.append(tEl('span', '', DNUM[s.i] + '   ' + tr('Empty')));
        continue;
      }
      const c = r.head.c || {},
        cv = tFrame(d, p),
        t = tEl('div', 'tx_');
      t.append(tEl('h4', '', placeN(c)), tEl('em', '', rs_(c.m)), tEl('span', '', hClock(c.h) + (c.q ? '  ·  ' + taskN(c.q) : '')));
      d.append(t);
      TM.photo(r, cv);
    }
  },
  /* the six that matter, on the device he holds */ keys(p) {
    for (const [a, t] of [
      ['move', 'Jog'],
      ['run', 'Sprint'],
      ['act', 'Pick up, chai, jobs'],
      ['enter', 'Get in any vehicle'],
      ['hit', 'Hit'],
      ['map', 'City map'],
    ]) {
      const d = tEl('div', 'ky_'),
        g = tEl('i');
      g.innerHTML = glyph(a);
      d.append(tEl('span', '', tr(t)), g);
      p.append(d);
    }
  },
};

/* ---------- 6  the sea, a gull, a ship far out, a local train behind the houses, and one flute over a drone ---------- */
/* The melody belongs to this game: four lines in the evening scale with the raised fourth, slow, each with room to breathe. [beats after the last note began, tone above Sa, how long it is held, strength] */
const TM_AIR = [
  [
    [0, 4, 1.6, 0.8],
    [1.5, 6, 0.6, 0.7],
    [0.5, 7, 3.6, 1],
    [3.6, 9, 0.5, 0.7],
    [0.45, 7, 0.5, 0.75],
    [0.45, 6, 0.5, 0.7],
    [0.5, 4, 3.4, 0.9],
  ],
  [
    [4.6, 2, 1.1, 0.7],
    [1, 4, 1.1, 0.8],
    [1, 7, 1.1, 0.85],
    [1, 11, 3.8, 1],
    [3.7, 9, 0.6, 0.75],
    [0.5, 11, 0.6, 0.7],
    [0.5, 9, 0.6, 0.7],
    [0.5, 7, 0.9, 0.75],
    [0.8, 4, 3.6, 0.9],
  ],
  [
    [4.8, 7, 1.1, 0.8],
    [1, 11, 1.1, 0.9],
    [1, 14, 1.4, 1],
    [1.2, 12, 3.6, 0.95],
    [3.5, 11, 0.9, 0.8],
    [0.8, 9, 0.5, 0.7],
    [0.4, 7, 1.1, 0.8],
    [1, 6, 1.1, 0.7],
    [1, 7, 3.6, 0.9],
  ],
  [
    [5, 4, 1.1, 0.8],
    [1, 7, 0.7, 0.75],
    [0.6, 6, 0.7, 0.7],
    [0.6, 4, 1.2, 0.8],
    [1.1, 2, 2.4, 0.8],
    [2.4, -1, 1.2, 0.7],
    [1.1, 2, 1.2, 0.75],
    [1.1, 0, 6, 1],
  ],
];
TM.sea = () => {
  const S = SND,
    T = S.tools,
    C = S.C;
  if (!TM.on || TM.going || !S.ok || !C || C.state !== 'running' || typeof BANK === 'undefined') return;
  const t = C.currentTime;
  let a = TM.wave;
  if (!a) {
    const L = ['sea_sand', 'sea_rock'].map(n => BANK.buf(n));
    if (!L[0] && !L[1]) return;
    a = TM.wave = { g: T.gain(0, S.bus.amb.in), s: [], gull: t + 7, ship: t + 5, rail: t + 34 };
    L.forEach((b, i) => {
      if (!b) return;
      const s = C.createBufferSource(),
        f = T.filt('lowpass', [3400, 1500][i], 0.4, T.gain([0.9, 0.4][i], a.g));
      s.buffer = b;
      s.loop = true;
      s.connect(f);
      s.start(t, fxr() * b.duration * 0.9);
      a.s.push(s);
    });
    a.g.gain.setTargetAtTime(0.6, t, 0.9);
  }
  /* the sea has the first seconds, then it steps back behind the flute */ if (TM.mu && !a.low) {
    a.low = 1;
    a.g.gain.setTargetAtTime(0.34, t + 1, 3);
  }
  /* single sounds from far off */
  const far = (n, g, lp, rate) => {
    const b = BANK.buf(n);
    if (!b) return;
    const s = C.createBufferSource(),
      p = C.createStereoPanner ? C.createStereoPanner() : null,
      v = T.gain(g, a.g);
    s.buffer = b;
    s.playbackRate.value = rate;
    s.connect(T.filt('lowpass', lp, 0.3, p || v));
    if (p) {
      p.pan.value = fxr() * 1.2 - 0.6;
      p.connect(v);
    }
    s.start(t + 0.02);
    s.onended = () => v.disconnect();
  };
  if (t > a.gull) {
    a.gull = t + 6 + fxr() * 15;
    far('gull', 0.16 + fxr() * 0.14, 3800, 0.86 + fxr() * 0.24);
  }
  if (t > a.ship) {
    a.ship = t + 70 + fxr() * 60;
    far('ship_horn', 0.3, 520, 0.9);
  }
  if (t > a.rail) {
    a.rail = t + 60 + fxr() * 70;
    far('train_horn', 0.12, 900, 0.97);
  }
};
/* the instruments are made in a worker while he looks at the first picture; the sea has the first seconds to itself. The switch "Music while you walk" counts here too */
TM.tune = () => {
  const S = SND,
    C = S.C;
  if (
    !TM.on ||
    TM.going ||
    !S.ok ||
    !C ||
    C.state !== 'running' ||
    typeof RMUSIC === 'undefined' ||
    typeof BANK === 'undefined' ||
    (typeof MUSIC !== 'undefined' && MUSIC.score === 0)
  )
    return;
  if (!BANK.late) {
    BANK.second();
    return;
  }
  const T = S.tools,
    t = C.currentTime,
    beat = 1.06;
  let m = TM.mu;
  if (!m) {
    m = TM.mu = { v: T.gain(0, S.bus.music.in), t: t + 1.2, line: 0, note: 0, last: null, d: t + 0.4, pad: t + 0.6 };
    /* a large open space: a tail of three seconds that grows darker */
    const R = C.sampleRate,
      n = Math.round(R * 3.2),
      ir = C.createBuffer(2, n, R),
      q = C.createConvolver();
    for (let c = 0; c < 2; c++) {
      const x = ir.getChannelData(c);
      let y = 0;
      for (let i = 0; i < n; i++) {
        const u = i / n,
          k = 0.75 * Math.exp(-3.2 * u) + 0.05;
        y += k * (fxr() * 2 - 1 - y);
        x[i] = y * Math.exp(-5.2 * u) * Math.min(1, i / 700);
      }
    }
    q.buffer = ir;
    q.connect(T.gain(0.55, m.v));
    m.dry = T.gain(0.8, m.v);
    m.dry.connect(q);
    m.v.gain.setTargetAtTime(1.9, t, 1.6);
  }
  if (m.d < t - 1) m.d = t + 0.1;
  while (m.d < t + 0.8) {
    /* four strings, one after the other, without end */ [
      ['tanp_p', 0.42, 1],
      ['tanp_s', 0.36, 1],
      ['tanp_s', 0.36, 1.002],
      ['tanp_S', 0.55, 1],
    ].forEach(([n, g, r], i) => RMUSIC.hit(m.dry, n, m.d + i * 1.3 + fxr() * 0.03, g, r));
    m.d += 5.4;
  }
  if (m.pad < t - 1) m.pad = t + 0.1;
  while (m.pad < t + 0.8) {
    for (const [n, g] of [
      [-12, 0.12],
      [-5, 0.095],
      [4, 0.045],
    ])
      RMUSIC.hold(m.dry, 'str', n, m.pad, 9, g, { a: 4, r: 4.5, swell: 0.5 });
    m.pad += 11.5;
  }
  if (m.t < t - 1) m.t = t + 0.5;
  while (m.t < t + 0.8) {
    const L = TM_AIR[m.line],
      [w, n, len, g] = L[m.note],
      at = m.t + (m.note ? 0 : 0) + fxr() * 0.03,
      near = m.last !== null && Math.abs(m.last - n) < 5;
    RMUSIC.hold(
      m.dry,
      'flute',
      n,
      at,
      len * beat * 0.97,
      0.62 * g,
      Object.assign({ a: near ? 0.07 : 0.16, r: 0.26, swell: len > 2 ? -0.25 : 0 }, near ? { from: m.last } : {}),
    );
    m.last = n;
    if (++m.note >= L.length) {
      m.note = 0;
      m.last = null;
      m.line = (m.line + 1) % TM_AIR.length;
    }
    m.t += TM_AIR[m.line][m.note][0] * beat || 0.01;
    if (!m.note && !m.line) m.t += 9;
  }
};
/* everything of the title fades away together */
TM.quiet = tau => {
  const C = SND.C;
  for (const k of ['wave', 'mu']) {
    const a = TM[k];
    if (!a) continue;
    TM[k] = null;
    const g = a.g || a.v;
    try {
      g.gain.cancelScheduledValues(0);
      g.gain.setTargetAtTime(0, C.currentTime, tau);
      setTimeout(
        () => {
          for (const s of a.s || []) s.stop();
          g.disconnect();
        },
        tau * 7000 + 400,
      );
    } catch (e) {}
  }
};
HOOK.draw.push(() => {
  if (TM.on && !TM.muErr)
    try {
      TM.sea();
      TM.tune();
    } catch (e) {
      TM.muErr = 1;
      console.warn('title sound', e && e.message);
    }
  /* pictures of single figures are taken without the title's black */ if (typeof FIG !== 'undefined' && FIG.on)
    finalPass.uniforms.uFade.value = 0;
});

/* ---------- 7  in and out ---------- */
/* while the poster still stands: the evening is set, the letters are put into the city (their program is made with all the others), photo and letters of the menu are fetched */
TM.prep = () => {
  TM.t = TM.st = 0;
  TM.v = null;
  TM.sky(true);
  /* flute and drone are worked out beside the game, so begin now */ if (
    !window.TESTING &&
    typeof BANK !== 'undefined' &&
    !(typeof MUSIC !== 'undefined' && MUSIC.score === 0)
  )
    BANK.second();
  if (typeof asset !== 'undefined' && !TM.pack)
    TM.pack = asset('title')
      .then(t => (typeof t === 'string' ? JSON.parse(t) : t))
      .catch(() => null);
  for (const s of SV.scan()) if (s.best) TM.photoOf(s.best);
  if (document.fonts)
    for (const f of [
      '400 60px Anton',
      '500 20px "Barlow Condensed"',
      '600 40px "Barlow Condensed"',
      '700 60px "Barlow Condensed"',
      '600 40px Teko',
      '700 60px Teko',
    ])
      document.fonts.load(f, 'Aअ₹').catch(() => {});
};
HOOK.load.push(() => {
  TM.legend();
  if (!TM.words) TM.word(uiLang() === 'en' ? 'en' : 'dv').visible = true;
});
HOOK.draw.push(dt => {
  if (TM.on || (TM.flock && TM.flock.m.visible)) TM.gulls(dt);
});
{
  const f = warmUp;
  warmUp = async function (say) {
    try {
      TM.prep();
    } catch (e) {
      console.warn('title', e && e.message);
    }
    return f(say);
  };
}
TM.start = () => {
  if (TM.on || !$('tmenu') || !$('tart')) return;
  const T = $('title');
  TM.on = true;
  TM.t = TM.st = 0;
  TM.shot = 'roofs';
  TM.in1 = TM.in2 = 0;
  TM.fast = false;
  TM.v = null;
  TM.now = '';
  TM.i = 0;
  if (!TM.built) TM.build();
  if (!TM.wx) TM.sky(true);
  T.classList.remove('in1', 'in2');
  TM.size();
  TM.lay();
  TM.i = TM.big = Math.max(
    0,
    TM.L.findIndex(e => e.id === 'cont'),
  );
  TM.fit();
  TM.show(TM.L[TM.i].dataset.m);
  TM.last = performance.now();
  if (TM.calm() || (window.TESTING && !window.TMTEST)) TM.hurry();
  /* whatever happens to the pictures: after six seconds the list is there */ else setTimeout(() => TM.on && TM.hurry(), 6000);
  /* the speakers: at once if the browser allows it, else with his first key */
  const say = () => {
    if (TM.on)
      try {
        SND.init();
      } catch (e) {}
  };
  if (navigator.userActivation && navigator.userActivation.hasBeenActive) say();
  else setTimeout(say, 2600);
  /* the other cards one after the other, so nothing has to be made when he moves on */
  const L = ['three', 'job', 'keys'];
  const more = () => {
    const n = L.shift();
    if (!TM.on || !n) return;
    if (n !== TM.now) TM.draw(n);
    setTimeout(more, 260);
  };
  setTimeout(more, 1500);
};
TM.stop = () => {
  TM.on = false;
  TM.quiet(0.5);
  TM.sky(false);
  TM.sit(false);
  for (const k in TM.words || {}) TM.words[k].visible = false;
  if (TM.flock) TM.flock.m.visible = false;
  setTimeout(() => {
    if (TM.on) return;
    for (const n in TM.el) TM.el[n].remove();
    TM.el = {};
    TM.ims = {};
    TM.now = '';
  }, 900);
};
TM.build = () => {
  TM.built = 1;
  const T = $('title');
  /* the pointer: which entry it is over follows from where the entries are going, not from where they are at this moment */
  addEventListener('pointermove', ev => {
    if (TM.on && ev.pointerType !== 'touch') {
      TM.lean.tx = clamp((ev.clientX / innerWidth) * 2 - 1, -1, 1);
      TM.lean.ty = clamp((ev.clientY / innerHeight) * 2 - 1, -1, 1);
    }
    if (!TM.on || !TM.in2 || SCR.st.length || ev.pointerType === 'touch' || Math.abs(ev.movementX) + Math.abs(ev.movementY) < 1) return;
    const i = TM.at.findIndex(a => ev.clientY >= a[0] && ev.clientY < a[1] && ev.clientX >= a[2] && ev.clientX < a[3]);
    if (i >= 0 && i !== TM.i) TM.pick(i, 'mouse');
  });
  T.addEventListener(
    'click',
    ev => {
      const e = ev.target.closest && ev.target.closest('.e'),
        i = TM.L.indexOf(e);
      if (i < 0) return;
      if (i !== TM.i) TM.pick(i, '');
      if (ev.detail) TM.snd(1);
    },
    true,
  );
  T.addEventListener('focusin', ev => {
    const i = TM.L.indexOf(ev.target);
    if (i >= 0 && i !== TM.i && TM.on) TM.pick(i, '');
  });
  const wake = () => {
    if (TM.on && !GAME.on)
      try {
        SND.init();
      } catch (e) {}
  };
  addEventListener('pointerdown', () => {
    wake();
    if (TM.on) TM.hurry();
  });
  addEventListener('keydown', wake);
  /* nothing sounds while the window is hidden */ document.addEventListener('visibilitychange', () => {
    if (TM.on && !GAME.on && SND.ok) SND.suspend(document.hidden);
  });
  addEventListener('resize', () => {
    if (!TM.on) return;
    TM.size();
    TM.lay();
    clearTimeout(TM.rs);
    TM.rs = setTimeout(() => {
      TM.fit();
      for (const n in TM.el) TM.draw(n);
    }, 200);
  });
  $('tmis').addEventListener('click', () => TM.jobs());
  $('tcred').addEventListener('click', () => SCR.open('credits', { sel: '#crback' }));
  $('crback').addEventListener('click', () => SCR.close('credits'));
  /* the page about building the game together. Some windows open no new tab: the address stands there to be read */
  $('ttog').addEventListener('click', () => SCR.open('together', { sel: '#tgopen' }));
  $('tgback').addEventListener('click', () => SCR.close('together'));
  $('tgopen').addEventListener('click', () => {
    try {
      window.open($('together').querySelector('i').textContent, '_blank', 'noopener');
    } catch (e) {}
  });
  if (document.fonts && document.fonts.ready)
    document.fonts.ready.then(() => {
      if (TM.on) TM.fit();
    });
};
/* words or saves have changed: everything gets its room again */
{
  const f = SV.title;
  SV.title = () => {
    f();
    const r = SV.newest(),
      c = r && (r.head.c || {});
    if (r)
      $('conti').textContent = `${placeN(c)}, ${hClock(c.h)}  ·  ${c.q ? trf('Next: {q}', { q: taskN(c.q) }) : tr('The whole story told')}`;
    TM.legend();
    if (TM.on) {
      TM.lay();
      TM.fit();
      TM.show(TM.L[TM.i].dataset.m);
    }
  };
}
/* missions from the title: the list of the journal, filled from the last save; a job chosen there starts the game first */
TM.jobs = () => {
  const r = SV.newest(),
    s = r && SV.read(r),
    was = [GAME.mission, JOBS.done],
    canon = CANON.dump();
  if (s && !s.newer) {
    GAME.mission = s.m;
    CANON.load(s.x && s.x.canon);
    JOBS.done = new Set(s.x && Array.isArray(s.x.jobs) ? s.x.jobs : []);
  }
  JN.tab = JN.T.indexOf('Missions');
  openScreen('journal');
  const j = $('journal'),
    t = SCR.st[SCR.st.length - 1];
  j.classList.add('solo');
  if (t && t.el === j) {
    const b = t.back;
    t.back = () => {
      j.classList.remove('solo');
      JN.tab = 0;
      if (!GAME.on) {
        [GAME.mission, JOBS.done] = was;
        CANON.load(canon);
      }
      if (b) b();
    };
  }
  const now = j.querySelector('.m.now button') || j.querySelector('.m button');
  if (now) {
    SCR.cur = now;
    if (PAD.on || SCR.keys) selectEl(now);
  }
};
{
  const f = startMissionAt;
  startMissionAt = function (i) {
    if (GAME.on) {
      f(i);
      return;
    }
    SCR.shut();
    TM.leave(() => {
      startGame(!!SV.newest());
      if (GAME.on && TM.on) TM.stop();
      if (GAME.on) f(i);
    });
  };
}
/* out: the evening goes dark, the game comes up out of the same dark */
TM.leave = go => {
  if ((window.TESTING && !window.TMTEST) || !TM.on || TM.going || $('cover').classList.contains('on')) {
    if (TM.on && !TM.going) TM.sky(false);
    go();
    if (!GAME.on && TM.on) TM.sky(true);
    return;
  }
  TM.going = 1;
  TM.quiet(0.25);
  let w = $('tdark');
  if (!w) {
    w = tEl('div');
    w.id = 'tdark';
    document.body.append(w);
  }
  w.style.display = 'block';
  const a = w.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 620, easing: 'ease-in', fill: 'both' });
  let done = 0;
  const on = () => {
    if (done) return;
    done = 1;
    TM.sky(false);
    try {
      go();
    } finally {
      TM.going = 0;
      if (!GAME.on && TM.on) TM.sky(true);
      let gone = 0;
      const out = () => {
        if (gone) return;
        gone = 1;
        const b = w.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1100, easing: 'ease-out', fill: 'both' });
        b.onfinish = () => (w.style.display = 'none');
        setTimeout(() => (w.style.display = 'none'), 2600);
      };
      /* two finished pictures of the street first, then the dark lifts */
      let n = 0;
      const wait = () => (++n > 2 ? out() : requestAnimationFrame(wait));
      requestAnimationFrame(wait);
      setTimeout(out, 900);
    }
  };
  a.onfinish = on;
  setTimeout(on, 1100);
};
{
  const f = startGame;
  startGame = function (c) {
    /* started past the title, as checks do: its evening and its letters must not stay behind */ if (!TM.on && !GAME.on && TM.wx) TM.stop();
    if (GAME.on || !TM.on || TM.going) return f(c);
    let r;
    TM.leave(() => {
      r = f(c);
      if (GAME.on && TM.on) TM.stop();
    });
    return r;
  };
}
/* the title comes and goes with its class: nobody else has to know about this file */
new MutationObserver(() => {
  const on = UI.el.title && UI.el.title.classList.contains('on');
  if (on && !TM.on) TM.start();
  else if (!on && TM.on) TM.stop();
}).observe($('title'), { attributes: true, attributeFilter: ['class'] });
