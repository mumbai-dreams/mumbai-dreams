/* ============================================================
   18h  THE TAILOR: shoes, prints and cap colours are painted straight onto the hero's own pictures
        (body in layer 0, head in layer 1 of his texture stack), so they fit like the real thing and bend with him
   ============================================================ */
const HP = { src: null, tex: null, size: 0, img: [null, null], key: ['', ''], seq: 0, cv: null, busy: false };
/* the hero's two pictures pass by here while the people are loading */
{
  const ts = texStack;
  texStack = async function (list, size, srgbF, one) {
    const keep = list.length === 2 && (srgbF ? !HP.tex : size === 256 && !HP.mask) ? list.slice() : null,
      t = await ts(list, size, srgbF, one);
    if (keep && srgbF) {
      HP.tex = t;
      HP.size = size;
      HP.src = keep;
    } else if (keep) {
      HP.mask = t;
      await hpMask(keep[0]);
    }
    return t;
  };
}
/* a few splinters of the shoes were marked as trouser cloth: wipe them off the tint mask */
async function hpMask(src) {
  const im = await createImageBitmap(new Blob([b64(src)], { type: 'image/avif' }), {
      premultiplyAlpha: 'none',
      colorSpaceConversion: 'none',
    }),
    c = cv(256),
    g = c.getContext('2d');
  g.drawImage(im, 0, 0, 256, 256);
  g.fillStyle = '#000';
  for (const P of [SHOEP, SOLEP])
    for (const Q of [P, mirP(P)]) {
      g.beginPath();
      Q.forEach(p => g.lineTo(p[0] / 8, p[1] / 8));
      g.fill();
    }
  hpUpload(0, c, HP.mask, 256);
}
const hpBase = i =>
  HP.img[i] ||
  (HP.img[i] = createImageBitmap(new Blob([b64(HP.src[i])], { type: 'image/avif' }), {
    premultiplyAlpha: 'none',
    colorSpaceConversion: 'none',
    resizeWidth: HP.size,
    resizeHeight: HP.size,
    resizeQuality: 'high',
  }));
function hpUpload(i, c, tex = HP.tex, S = HP.size) {
  const gl = renderer.getContext(),
    h = renderer.properties.get(tex).__webglTexture;
  if (!h) return;
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, h);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, S, S, 1, gl.RGBA, gl.UNSIGNED_BYTE, c);
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  renderer.resetState();
}
/* outlines on the 2048 picture: upper and sole of the left shoe; the right one is its mirror */
const SHOEP = [
    [615, 1742],
    [545, 1775],
    [520, 1820],
    [438, 1920],
    [442, 1940],
    [415, 2005],
    [495, 2048],
    [540, 2040],
    [565, 1995],
    [617, 1972],
    [670, 1995],
    [695, 2045],
    [735, 2048],
    [820, 2010],
    [820, 1970],
    [800, 1935],
    [760, 1890],
    [752, 1870],
    [725, 1805],
    [690, 1765],
  ],
  SOLEP = [
    [565, 1472],
    [525, 1482],
    [502, 1540],
    [487, 1660],
    [492, 1735],
    [540, 1775],
    [590, 1765],
    [618, 1725],
    [615, 1660],
    [632, 1590],
    [630, 1520],
    [605, 1478],
  ],
  MIRX = 2048;
const mirP = P => P.map(([x, y]) => [MIRX - x, y]);
/* upper, sole, trim and how much of the old leather's light and shade to keep */
const SHOEC = {
  canvas: ['#ece9e0', '#f6f3ea', '#2a5a9a', 0.5],
  runner: ['#cf2a1a', '#f4f4f0', '#f6f4ee', 0.55],
  leathers: ['#6e3a1e', '#1a1411', '#3a1e10', 1.05],
  kolhapuri: ['skin', '#7a4422', '#8a4a20', 0.5],
  hawai: ['skin', '#e8eef2', '#2a6ab8', 0.5],
};
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)),
  rgbHex = a =>
    '#' +
    a
      .map(v =>
        Math.round(clamp(v, 0, 255))
          .toString(16)
          .padStart(2, '0'),
      )
      .join(''),
  linHex = c => rgbHex(c.map(v => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)));
function hpShoes(g, k, kind, skin) {
  const C = SHOEC[kind];
  if (!C) return;
  const up = hexRgb(C[0] === 'skin' ? skin : C[0]),
    so = hexRgb(C[1]),
    open = C[0] === 'skin';
  const path = (P, m) => {
    g.beginPath();
    (m ? mirP(P) : P).forEach(p => g.lineTo(p[0] * k, p[1] * k));
    g.closePath();
  };
  for (const m of [0, 1])
    for (const [P, col, sole] of [
      [SHOEP, up, 0],
      [SOLEP, so, 1],
    ]) {
      const Q = m ? mirP(P) : P,
        x0 = Math.floor(Math.min(...Q.map(p => p[0])) * k),
        y0 = Math.floor(Math.min(...Q.map(p => p[1])) * k),
        w = Math.ceil((Math.max(...Q.map(p => p[0])) - Math.min(...Q.map(p => p[0]))) * k) + 1,
        h = Math.min(HP.size - y0, Math.ceil((Math.max(...Q.map(p => p[1])) - Math.min(...Q.map(p => p[1]))) * k) + 1),
        im = g.getImageData(x0, y0, w, h),
        d = im.data,
        t = cv(w, h),
        q = t.getContext('2d');
      for (let i = 0; i < d.length; i += 4) {
        let l = (d[i] + d[i + 1] + d[i + 2]) / 3;
        if (l > 170) l = 34;
        const s = sole ? 0.72 + l / 90 : lerp(1, clamp(0.45 + l / 62, 0.45, 1.6), C[3]);
        d[i] = Math.min(255, col[0] * s);
        d[i + 1] = Math.min(255, col[1] * s);
        d[i + 2] = Math.min(255, col[2] * s);
        d[i + 3] = 255;
      }
      q.putImageData(im, 0, 0);
      g.save();
      path(P, m);
      g.clip();
      g.drawImage(t, x0, y0);
      if (!sole) {
        const X = v => (m ? MIRX - v : v) * k,
          Y = v => v * k,
          line = (pts, col, wd) => {
            g.strokeStyle = col;
            g.lineWidth = wd * k;
            g.lineCap = g.lineJoin = 'round';
            g.beginPath();
            pts.forEach(p => g.lineTo(X(p[0]), Y(p[1])));
            g.stroke();
          };
        /* rubber edge along the outline */ path(P, m);
        g.strokeStyle = C[1];
        g.lineWidth = (open ? 40 : kind === 'leathers' ? 44 : 78) * k;
        g.stroke();
        if (kind === 'canvas') {
          path(P, m);
          g.strokeStyle = C[2];
          g.lineWidth = 8 * k;
          g.stroke();
          line(
            [
              [480, 1975],
              [560, 1812],
              [617, 1782],
              [680, 1812],
              [758, 1975],
            ],
            '#2a5a9a',
            5,
          );
        }
        if (kind === 'canvas' || kind === 'runner') {
          for (let i = 0; i < 4; i++)
            line(
              [
                [590, 1882 + i * 16],
                [646, 1882 + i * 16],
              ],
              '#fbfaf4',
              7,
            );
        }
        if (kind === 'runner')
          for (const s of [0, 1, 2]) {
            line(
              [
                [520 + s * 16, 1968],
                [560 + s * 12, 1880],
              ],
              C[2],
              9,
            );
            line(
              [
                [715 - s * 16, 1968],
                [675 - s * 12, 1880],
              ],
              C[2],
              9,
            );
          }
        if (open) {
          /* toes, then straps over a bare foot */ const dk = rgbHex(up.map(v => v * 0.62));
          for (let i = -2; i <= 2; i++)
            line(
              [
                [617 + i * 17, 1790 + Math.abs(i) * 5],
                [617 + i * 15, 1826],
              ],
              dk,
              3.5,
            );
          if (kind === 'hawai') {
            line(
              [
                [617, 1836],
                [540, 1925],
                [500, 1985],
              ],
              C[2],
              17,
            );
            line(
              [
                [617, 1836],
                [695, 1925],
                [738, 1985],
              ],
              C[2],
              17,
            );
          } else {
            line(
              [
                [520, 1890],
                [575, 1868],
                [660, 1868],
                [716, 1890],
              ],
              C[2],
              40,
            );
            line(
              [
                [522, 1882],
                [575, 1860],
                [660, 1860],
                [714, 1882],
              ],
              '#c79a5a',
              4,
            );
            line(
              [
                [600, 1830],
                [606, 1862],
              ],
              C[2],
              14,
            );
            line(
              [
                [470, 1990],
                [520, 1945],
                [617, 1930],
                [715, 1945],
                [765, 1990],
              ],
              C[2],
              22,
            );
          }
        }
      }
      g.restore();
    }
}
/* repaint whatever the present look asks for; does nothing when the picture is already right */
async function heroPaint(L) {
  if (!HP.tex) return;
  const skin = linHex(HERO.skin),
    kb = JSON.stringify([L.shoes || 0, L.shoes && SHOEC[L.shoes] && SHOEC[L.shoes][0] === 'skin' ? skin : 0, L.print || 0]),
    kh = JSON.stringify([L.capc || 0]),
    n = ++HP.seq;
  if ((kb === HP.key[0] && kh === HP.key[1]) || (HP.key[0] === '' && kb === '[0,0,0]' && kh === '[0]')) return;
  if (!HP.cv) {
    HP.cv = cv(HP.size, HP.size);
    HP.g = HP.cv.getContext('2d', { willReadFrequently: true });
  }
  const k = HP.size / 2048;
  if (kb !== HP.key[0]) {
    const im = await hpBase(0);
    if (n !== HP.seq) return;
    HP.g.globalCompositeOperation = 'source-over';
    HP.g.drawImage(im, 0, 0, HP.size, HP.size);
    if (L.shoes) hpShoes(HP.g, k, L.shoes, skin);
    if (L.print && typeof hpPrint === 'function') hpPrint(HP.g, k, L.print);
    hpUpload(0, HP.cv);
    HP.key[0] = kb;
  }
  if (kh !== HP.key[1] && (HP.key[1] !== '' || kh !== '[0]')) {
    const im = await hpBase(1);
    if (n !== HP.seq) return;
    HP.g.globalCompositeOperation = 'source-over';
    HP.g.drawImage(im, 0, 0, HP.size, HP.size);
    if (L.capc && typeof hpCap === 'function') hpCap(HP.g, k, L.capc);
    hpUpload(1, HP.cv);
    HP.key[1] = kh;
  }
}
