/* ============================================================
   03e  HANDWRITING: the typeface Kalam (Indian Type Foundry, SIL Open Font License 1.1), Latin and Devanagari, from the package build/pack/hand.json.
        handFont(draw) fetches it once and calls draw as soon as the letters are there, so that a picture can be painted again. Without the package the ordinary letters stay
   ============================================================ */
const HANDLETTERS = { ok: false, p: null, L: [] };
function handFont(cb) {
  if (HANDLETTERS.ok) {
    if (cb) cb();
    return;
  }
  if (cb) HANDLETTERS.L.push(cb);
  if (HANDLETTERS.p || typeof asset !== 'function' || typeof FontFace === 'undefined' || !asset.has('hand')) return;
  const RANGE = {
    latin: 'U+0000-024F,U+2000-200B,U+200E-206F,U+2122',
    deva: 'U+0900-097F,U+20B9,U+1CD0-1CFA,U+200C-200D,U+25CC,U+A830-A839,U+A8E0-A8FF',
  };
  HANDLETTERS.p = asset('hand')
    .then(t => {
      const o = JSON.parse(t);
      return Promise.all(
        Object.keys(RANGE).map(k =>
          new FontFace('Kalam', 'url(data:font/woff2;base64,' + o[k] + ')', { unicodeRange: RANGE[k] })
            .load()
            .then(f => document.fonts.add(f)),
        ),
      );
    })
    .then(() => {
      HANDLETTERS.ok = true;
      for (const f of HANDLETTERS.L.splice(0))
        try {
          f();
        } catch (e) {
          console.warn('handwriting', e.message);
        }
    })
    .catch(e => console.warn('handwriting', e.message));
}
