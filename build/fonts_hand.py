"""python3 build/fonts_hand.py : build/pack/hand.json, the handwriting of the game (Kalam, Indian Type Foundry, SIL Open Font License 1.1).
The two files go in unchanged from the package @fontsource/kalam. Needs npm install in build/"""

import base64, json, os

D = os.path.dirname(os.path.abspath(__file__))
F = D + '/node_modules/@fontsource/kalam/files/kalam-%s-400-normal.woff2'
out = {'licence': 'Kalam, Copyright (c) 2014 Indian Type Foundry, SIL Open Font License 1.1, scripts.sil.org/OFL'}
for key, name in (('latin', 'latin'), ('deva', 'devanagari')):
    out[key] = base64.b64encode(open(F % name, 'rb').read()).decode()
json.dump(out, open(D + '/pack/hand.json', 'w'))
print('pack/hand.json', os.path.getsize(D + '/pack/hand.json') // 1024, 'KB')
