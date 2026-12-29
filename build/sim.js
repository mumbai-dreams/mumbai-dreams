/* sim.js script.js : the whole game without a browser and without a picture, for testing play.
   Everything is the real code; only the page, the canvas and the graphics card are stand-ins.
   node --max-old-space-size=3000 build/sim.js build/reg.js            all missions and systems, 1 to 2 GB of memory
   LITE=1 ONLY=m1,foot,save node build/sim.js build/reg.js             streets, player, menus, map, saves and missions only: well under a minute, 300 MB
   QL=0..3 picks the preset, SEED=n repeats a run, LS=file keeps the saved games in a file */
if (!process.env.PRIO)
  try {
    require('os').setPriority(8);
  } catch (e) {}
const fs = require('fs'),
  vm = require('vm'),
  path = require('path'),
  D = path.join(__dirname, '..'),
  rd = f => fs.readFileSync(path.join(D, f), 'utf8');
const SRC = process.env.SRC || 'src',
  t0 = Date.now(),
  QL = +(process.env.QL || 0),
  W = 960,
  H = 540;
/* ---------- a page: elements, a small parser for innerHTML, simple selectors ---------- */
const VOID = new Set(['br', 'img', 'input', 'meta', 'link', 'hr', 'path', 'circle', 'rect', 'line']);
class CL {
  constructor(e) {
    this.s = new Set();
    this.e = e;
  }
  add(...a) {
    a.forEach(x => this.s.add(x));
  }
  remove(...a) {
    a.forEach(x => this.s.delete(x));
  }
  toggle(x, f) {
    const v = f === undefined ? !this.s.has(x) : !!f;
    v ? this.s.add(x) : this.s.delete(x);
    return v;
  }
  contains(x) {
    return this.s.has(x);
  }
  toString() {
    return [...this.s].join(' ');
  }
}
class El {
  constructor(tag) {
    this.tagName = tag.toUpperCase();
    this.localName = tag;
    this.attributes = {};
    this.children = [];
    this.parentNode = null;
    this.classList = new CL(this);
    this.style = new Proxy(
      {},
      {
        get: (o, k) =>
          k === 'setProperty'
            ? (a, b) => {
                o[a] = b;
              }
            : k === 'getPropertyValue'
              ? a => o[a] ?? ''
              : (o[k] ?? ''),
        set: (o, k, v) => {
          o[k] = v;
          return true;
        },
      },
    );
    this._t = '';
    this.dataset = new Proxy(
      {},
      {
        set: (o, k, v) => {
          o[k] = String(v);
          this.attributes['data-' + String(k).replace(/[A-Z]/g, c => '-' + c.toLowerCase())] = String(v);
          return true;
        },
      },
    );
    this.L = {};
    this.clientWidth = 196;
    this.clientHeight = 196;
    this.offsetWidth = 100;
    this.offsetParent = {};
    this.value = '';
  }
  get className() {
    return this.classList.toString();
  }
  set className(v) {
    this.classList.s = new Set(String(v).split(/\s+/).filter(Boolean));
  }
  get hidden() {
    return this.attributes.hidden !== undefined;
  }
  set hidden(v) {
    if (v) this.attributes.hidden = '';
    else delete this.attributes.hidden;
  }
  get lastChild() {
    return this.children[this.children.length - 1] || null;
  }
  get id() {
    return this.attributes.id || '';
  }
  set id(v) {
    this.attributes.id = v;
  }
  get textContent() {
    return this.children.length ? this._t + this.children.map(c => c.textContent).join('') : this._t;
  }
  set textContent(v) {
    this.children = [];
    this._t = String(v);
  }
  get innerHTML() {
    return this._h ?? this.textContent;
  }
  set innerHTML(v) {
    this._h = String(v);
    this.children = [];
    this._t = '';
    parse(this._h, this);
  }
  get firstChild() {
    return this.children[0] || null;
  }
  get isConnected() {
    let e = this;
    while (e) {
      if (e === doc.body || e === doc.head) return true;
      e = e.parentNode;
    }
    return false;
  }
  appendChild(c) {
    c.parentNode && c.remove();
    this.children.push(c);
    c.parentNode = this;
    return c;
  }
  append(...a) {
    a.forEach(c => this.appendChild(c));
  }
  prepend(c) {
    this.children.unshift(c);
    c.parentNode = this;
  }
  insertBefore(c, r) {
    const i = this.children.indexOf(r);
    this.children.splice(i < 0 ? this.children.length : i, 0, c);
    c.parentNode = this;
    return c;
  }
  remove() {
    const p = this.parentNode;
    if (p) {
      const i = p.children.indexOf(this);
      if (i >= 0) p.children.splice(i, 1);
      this.parentNode = null;
    }
  }
  removeChild(c) {
    c.remove();
    return c;
  }
  replaceChildren(...a) {
    this.children = [];
    this._t = '';
    a.forEach(c => this.appendChild(c));
  }
  insertAdjacentHTML(p, h) {
    parse(h, this);
  }
  insertAdjacentElement(p, e) {
    this.appendChild(e);
    return e;
  }
  setAttribute(k, v) {
    v = String(v);
    this.attributes[k] = v;
    if (k === 'class') this.className = v;
    if (k.startsWith('data-')) this.dataset[k.slice(5).replace(/-(\w)/g, (m, c) => c.toUpperCase())] = v;
    if (k === 'value') this.value = v;
  }
  getAttribute(k) {
    return k === 'class' ? this.className : (this.attributes[k] ?? null);
  }
  hasAttribute(k) {
    return k in this.attributes;
  }
  removeAttribute(k) {
    delete this.attributes[k];
  }
  addEventListener(k, f, o) {
    const a = (this.L[k] = this.L[k] || []);
    if (o === true || (o && o.capture)) {
      a.splice(a.n || 0, 0, f);
      a.n = (a.n || 0) + 1;
    } else a.push(f);
  }
  removeEventListener(k, f) {
    const a = this.L[k];
    if (a) {
      const i = a.indexOf(f);
      if (i >= 0) {
        a.splice(i, 1);
        if (i < (a.n || 0)) a.n--;
      }
    }
  }
  dispatchEvent(e) {
    e.target = e.target || this;
    for (const f of [...(this.L[e.type] || [])]) {
      f(e);
      if (e._stop) return true;
    }
    if (e.bubbles && this !== win) (this.parentNode || win).dispatchEvent(e);
    return true;
  }
  click() {
    this.dispatchEvent({
      type: 'click',
      target: this,
      detail: 0,
      bubbles: true,
      preventDefault() {},
      stopPropagation() {
        this.bubbles = false;
      },
      stopImmediatePropagation() {
        this.bubbles = false;
        this._stop = true;
      },
    });
    if (this.onclick) this.onclick({});
  }
  querySelectorAll(q) {
    const out = [],
      m = q.split(',').map(s => s.trim());
    const walk = e => {
      for (const c of e.children) {
        if (m.some(s => match(c, s, this))) out.push(c);
        walk(c);
      }
    };
    walk(this);
    return out;
  }
  querySelector(q) {
    return this.querySelectorAll(q)[0] || null;
  }
  closest(q) {
    let e = this;
    while (e) {
      if (match(e, q)) return e;
      e = e.parentNode;
    }
    return null;
  }
  matches(q) {
    return match(this, q);
  }
  contains(e) {
    while (e) {
      if (e === this) return true;
      e = e.parentNode;
    }
    return false;
  }
  getBoundingClientRect() {
    return { left: 0, top: 0, width: W, height: H, right: W, bottom: H };
  }
  focus() {
    doc.activeElement = this;
  }
  blur() {}
  scrollIntoView() {}
  setPointerCapture() {}
  requestPointerLock() {
    return Promise.reject(new Error('no lock'));
  }
  animate() {
    return { cancel() {}, finished: Promise.resolve() };
  }
  requestFullscreen() {
    return Promise.resolve();
  }
  getContext(k, o) {
    return this._c || (this._c = k === '2d' ? ctx2d(this, o && o.willReadFrequently) : gl());
  }
  toDataURL() {
    return 'data:,';
  }
}
const one = (e, s) => {
  if (s === '*') return true;
  const m = s.match(/^([\w-]*)((?:[#.][\w-]+|\[[^\]]+\]|:[\w-]+(?:\([^)]*\))?)*)$/);
  if (!m) return false;
  if (m[1] && m[1] !== e.localName) return false;
  for (const p of m[2].match(/[#.][\w-]+|\[[^\]]+\]/g) || []) {
    if (p[0] === '#' && e.id !== p.slice(1)) return false;
    if (p[0] === '.' && !e.classList.contains(p.slice(1))) return false;
    if (p[0] === '[') {
      const q = p.slice(1, -1).match(/^([\w-]+)(?:([*^$]?=)"?([^"]*)"?)?$/);
      const v = q && e.getAttribute(q[1]);
      if (v === null || v === undefined || (q[2] && !(q[2] === '=' ? v === q[3] : v.includes(q[3])))) return false;
    }
  }
  return true;
};
const match = (e, s) => {
  const p = s.split(/\s*>\s*|\s+/).filter(Boolean);
  if (!one(e, p[p.length - 1])) return false;
  let q = e.parentNode;
  for (let i = p.length - 2; i >= 0; i--) {
    while (q && !one(q, p[i])) q = q.parentNode;
    if (!q) return false;
    q = q.parentNode;
  }
  return true;
};
function parse(h, root) {
  const st = [root],
    re = /<!--[\s\S]*?-->|<\/([\w-]+)\s*>|<([\w-]+)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(h))) {
    const top = st[st.length - 1];
    if (m[1]) {
      for (let i = st.length - 1; i > 0; i--)
        if (st[i].localName === m[1].toLowerCase()) {
          st.length = i;
          break;
        }
    } else if (m[2]) {
      const e = mk(m[2].toLowerCase());
      for (const a of m[3].matchAll(/([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))
        e.setAttribute(a[1], a[2] ?? a[3] ?? a[4] ?? '');
      top.children.push(e);
      e.parentNode = top;
      if (!m[4] && !VOID.has(e.localName)) st.push(e);
    } else if (m[5]) {
      const t = m[5]
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"');
      if (top.children.length) {
        const e = mk('span');
        e._t = t;
        e.text = 1;
        if (t.trim()) {
          top.children.push(e);
          e.parentNode = top;
        }
      } else top._t += t;
    }
  }
}
/* ---------- canvas: only filled polygons and their pixels are real (the coastline mask needs them) ---------- */
function ctx2d(c, real) {
  let P = [],
    cur = null,
    mask = null;
  const need = () => {
    const w = c.width | 0,
      h = c.height | 0;
    if (!mask || mask.w !== w || mask.h !== h) mask = { w, h, d: new Uint8Array(w * h) };
    return mask;
  };
  const o = {
    canvas: c,
    beginPath() {
      P = [];
      cur = null;
    },
    moveTo(x, y) {
      P.push((cur = [x, y]));
    },
    lineTo(x, y) {
      if (!cur) P.push((cur = []));
      cur.push(x, y);
    },
    closePath() {},
    fill() {
      if (!real || typeof o.fillStyle !== 'string' || c.width * c.height > 3e6) return;
      const M = need();
      for (const r of P) {
        const n = r.length;
        if (n < 6 || n > 40000) continue;
        for (let y = 0; y < M.h; y++) {
          const X = [],
            v = y + 0.5;
          for (let i = 0, j = n - 2; i < n; j = i, i += 2)
            if (r[i + 1] > v !== r[j + 1] > v) X.push(((r[j] - r[i]) * (v - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]);
          X.sort((a, b) => a - b);
          for (let i = 0; i + 1 < X.length; i += 2)
            for (let x = Math.max(0, Math.ceil(X[i] - 0.5)); x < Math.min(M.w, X[i + 1] - 0.5); x++) M.d[y * M.w + x] = 255;
        }
      }
    },
    getImageData(x, y, w, h) {
      const d = new Uint8ClampedArray(w * h * 4);
      if (mask)
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            const q = mask.d[(j + y) * mask.w + i + x];
            const k = (j * w + i) * 4;
            d[k] = d[k + 1] = d[k + 2] = d[k + 3] = q;
          }
      return { data: d, width: w, height: h };
    },
    createImageData(w, h) {
      return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h };
    },
    putImageData() {},
    measureText(t) {
      return { width: String(t).length * 8, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 };
    },
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    createConicGradient: () => ({ addColorStop() {} }),
    createPattern: () => ({ setTransform() {} }),
    getLineDash: () => [],
    isPointInPath: () => false,
  };
  return new Proxy(o, {
    get: (t, k) => (k in t ? t[k] : k === 'fillStyle' ? '#000' : () => {}),
    set: (t, k, v) => {
      t[k] = v;
      return true;
    },
  });
}
const gl = () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : typeof k === 'string' && k === k.toUpperCase() ? 1 : () => 1) });
const mk = t => new El(t);
const doc = mk('#document');
doc.head = mk('head');
doc.body = mk('body');
doc.documentElement = mk('html');
doc.children = [doc.documentElement];
doc.documentElement.appendChild(doc.head);
doc.documentElement.appendChild(doc.body);
Object.assign(doc, {
  createElement: mk,
  createElementNS: (n, t) => mk(t),
  createTextNode: t => {
    const e = mk('span');
    e._t = t;
    return e;
  },
  createDocumentFragment: () => mk('div'),
  getElementById: id => doc.querySelectorAll('#' + id)[0] || null,
  fonts: { load: () => Promise.resolve([]), ready: Promise.resolve() },
  exitPointerLock() {},
  pointerLockElement: null,
  fullscreenEnabled: false,
  activeElement: null,
  hidden: false,
});
{
  const h = rd(SRC + '/index.tpl.html'),
    a = h.indexOf('<body>') + 6,
    b = h.indexOf('<script>{{THREE}}');
  parse(h.slice(a, b), doc.body);
}
/* ---------- the window ---------- */
let LSN = 0;
const LSF = process.env.LS,
  store = LSF && fs.existsSync(LSF) ? JSON.parse(fs.readFileSync(LSF, 'utf8')) : {},
  LSW = () => {
    if (LSF) {
      fs.writeFileSync(LSF + '.tmp', JSON.stringify(store));
      fs.renameSync(LSF + '.tmp', LSF);
    }
  },
  LSX = (n, m) => {
    const e = new Error(m);
    e.name = n;
    return e;
  };
const REAL = performance,
  win = mk('window'),
  S = {
    document: doc,
    location: { search: process.env.SEED ? '?seed=' + process.env.SEED : '', href: '' },
    navigator: { getGamepads: () => [], userAgent: 'sim', hardwareConcurrency: 2, maxTouchPoints: 0 },
    performance: { now: () => (SIMT.on ? SIMT.t : REAL.now()) },
    localStorage: new Proxy(
      {
        cap: +process.env.LSCAP || Infinity,
        off: !!process.env.LSOFF,
        getItem(k) {
          if (this.off) throw LSX('SecurityError', 'storage is switched off');
          return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null;
        },
        setItem(k, v) {
          if (this.off) throw LSX('SecurityError', 'storage is switched off');
          v = String(v);
          let n = k.length + v.length;
          for (const q in store) if (q !== k) n += q.length + store[q].length;
          if (n > this.cap) throw LSX('QuotaExceededError', 'no room');
          if (++LSN === +process.env.LSTEAR) {
            store[k] = v.slice(0, v.length >> 1);
            LSW();
            process.kill(process.pid, 'SIGKILL');
          }
          store[k] = v;
          LSW();
        },
        removeItem(k) {
          if (this.off) throw LSX('SecurityError', 'storage is switched off');
          delete store[k];
          LSW();
        },
        clear() {
          for (const k in store) delete store[k];
          LSW();
        },
        all: () => store,
        key: i => Object.keys(store)[i] ?? null,
        get length() {
          return Object.keys(store).length;
        },
      },
      {
        ownKeys: () => Object.keys(store),
        getOwnPropertyDescriptor: (o, k) => (k in store ? { value: store[k], enumerable: true, configurable: true } : undefined),
        get: (o, k) => (k in o ? (typeof o[k] === 'function' ? o[k].bind(o) : o[k]) : store[k]),
        set: (o, k, v) => {
          if (k in o) o[k] = v;
          else {
            store[k] = String(v);
            LSW();
          }
          return true;
        },
        deleteProperty: (o, k) => {
          delete store[k];
          LSW();
          return true;
        },
      },
    ),
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    innerWidth: W,
    innerHeight: H,
    devicePixelRatio: 1,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    requestAnimationFrame: () => 0,
    cancelAnimationFrame() {},
    addEventListener: (k, f, o) => win.addEventListener(k, f, o),
    removeEventListener: (k, f) => win.removeEventListener(k, f),
    dispatchEvent: e => win.dispatchEvent(e),
    Event: class {
      constructor(t, o) {
        this.type = t;
        Object.assign(this, o);
      }
      preventDefault() {
        this.defaultPrevented = true;
      }
      stopPropagation() {}
      stopImmediatePropagation() {
        this._stop = true;
      }
    },
    URLSearchParams,
    URL,
    Blob,
    Response,
    DecompressionStream,
    TextDecoder,
    TextEncoder,
    atob,
    btoa,
    createImageBitmap: async () => ({ close() {}, width: 4, height: 4 }),
    HTMLElement: El,
    HTMLCanvasElement: El,
    ImageData: class {},
    OffscreenCanvas: class {
      constructor(w, h) {
        const c = mk('canvas');
        c.width = w;
        c.height = h;
        return c;
      }
    },
    structuredClone,
    queueMicrotask,
    TESTING: 1,
    STOP: 1,
    FORCEQ: QL,
  };
const SIMT = { on: false, t: 0 };
S.MutationObserver = class {
  observe() {}
};
S.KeyboardEvent = S.MouseEvent = S.PointerEvent = S.WheelEvent = S.CustomEvent = S.Event;
S.window = S.self = globalThis;
S.ASSETS = process.env.LITE
  ? { 'veh-data': '{}', 'an-data': '{}', pdata: '{}' }
  : { 'veh-data': rd('build/veh.json'), 'an-data': rd('build/animals.json'), pdata: rd('build/people.json') };
{
  const d = path.join(D, 'build/pack');
  if (fs.existsSync(d))
    for (const f of fs.readdirSync(d)) {
      const k = f.replace(/\.[^.]*$/, '');
      let t;
      Object.defineProperty(S.ASSETS, k, {
        get: () => (t !== undefined ? t : fs.readFileSync(path.join(d, f), 'utf8')),
        set: v => {
          t = v;
        },
        enumerable: true,
        configurable: true,
      });
    }
}
/* the game runs in Node's own global scope: a separate context looks every global up the slow way */ for (const k in S)
  Object.defineProperty(globalThis, k, { value: S[k], writable: true, configurable: true, enumerable: true });
const run = (c, f) => vm.runInThisContext(c, { filename: f });
run(rd('build/three.bundle.js'), 'three.js');
run(
  `{ const T = THREE, O = {}; for (const k of Object.keys(T)) O[k] = T[k]; class FakeR { constructor(o) { Object.assign(this, { domElement: o && o.canvas, capabilities: { isWebGL2: true, maxTextureSize: 8192, getMaxAnisotropy: () => 8, precision: 'highp' }, shadowMap: {}, info: { autoReset: true, reset() { }, render: { calls: 0, triangles: 0 }, memory: { textures: 0, geometries: 0 } }, properties: { get: () => ({ __webglTexture: 1 }) }, coordinateSystem: 2000, extensions: { has: () => true, get: () => ({}) }, state: { bindTexture() { }, reset() { } } }); for (const k of ['setPixelRatio', 'setSize', 'setRenderTarget', 'render', 'clear', 'clearDepth', 'initTexture', 'resetState', 'dispose', 'compile', 'setViewport', 'setScissor', 'setScissorTest', 'setClearColor', 'setClearAlpha', 'readRenderTargetPixels', 'copyFramebufferToTexture', 'copyTextureToTexture', 'setAnimationLoop']) this[k] = () => { }; this.gl_ = null; } getContext() { return document.createElement('canvas').getContext('webgl2'); } getPixelRatio() { return 1; } getSize(v) { return v.set(960, 540); } getDrawingBufferSize(v) { return v.set(960, 540); } getRenderTarget() { return null; } getClearColor(c) { return c; } getClearAlpha() { return 1; } compileAsync() { return Promise.resolve(); } }
 const rt = () => ({ texture: new T.Texture(), dispose() { } }); class FakeP { fromScene() { return rt(); } fromCubemap() { return rt(); } fromEquirectangular() { return rt(); } compileCubemapShader() { } compileEquirectangularShader() { } dispose() { } } class FakeC { constructor() { this.renderTarget1 = { dispose() { }, texture: {} }; this.renderTarget2 = this.renderTarget1; this.passes = []; } setPixelRatio() { } setSize() { } addPass(p) { this.passes.push(p); } insertPass() { } render() { } dispose() { } }
 O.WebGLRenderer = FakeR; O.PMREMGenerator = FakeP; O.EffectComposer = FakeC; THREE = O; }`,
  'fakes.js',
);
run('const MAPDATA=' + rd('map/data.json'), 'data.js');
run(rd(SRC + '/config.js'), 'config.js');
const files = fs
    .readdirSync(path.join(D, SRC))
    .filter(f => /^[0-9][0-9].*_.*\.js$/.test(f))
    .sort(),
  parts = [],
  at = [];
let ln = 1;
for (const f of files) {
  const t = rd(SRC + '/' + f);
  at.push([ln, f]);
  parts.push(t);
  ln += t.split('\n').length;
}
const where = st =>
  String(st || '').replace(/game\.js:(\d+):(\d+)/g, (m, l, c) => {
    let b = at[0];
    for (const q of at) if (q[0] <= +l) b = q;
    return b[1] + ':' + (+l - b[0] + 1) + ':' + c;
  });
process.on('unhandledRejection', e => {
  console.log('REJECT', where(e && e.stack).slice(0, 900));
});
(async () => {
  /* looks cost most of the loading time and play does not need them; FULL=1 keeps them */ if (!process.env.FULL) {
    const i = parts.length - 1;
    parts[i] = parts[i].replace(
      'boot().catch(',
      `{ const X = () => new THREE.DataTexture(new Uint8Array(4), 1, 1), A = () => ({ a: X(), n: X() }); makeKit = A; makeAsphalt = A; makeFacades = A; makeLeaves = makeNoise = makeWaterN = bakeLampMap = X; buildPaint = buildLawns = massBuilding = baseBuilding = deepHouse = buildMarine = () => { }; THREE.BufferGeometry.prototype.computeBoundingSphere = function () { this.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50); }; streamDetail = streamMid = updateScatter = cullCity = () => { }; updateRainLook = () => { }; }\nboot().catch(`,
    );
    parts[i] = 'let updateRainLook;' + parts[i];
  }
  if (process.env.LITE) {
    const i = parts.length - 1;
    parts[i] = parts[i].replace('boot().catch(', () => rd('build/lite_stub.js') + (process.env.LITEX || '') + '\nboot().catch(');
  }
  run(parts.join('\n'), 'game.js');
  const ready = () => run('!!window.READY', 'q.js');
  let n = 0;
  while (!ready() && n++ < 6000) {
    await new Promise(r => setTimeout(r, 5));
    if (doc.getElementById('err').classList.contains('on')) {
      console.log('BOOT ERROR', doc.getElementById('err').textContent);
      process.exit(1);
    }
  }
  if (!ready()) {
    console.log('never got ready:', doc.getElementById('lmsg').textContent);
    process.exit(1);
  }
  run('renderFrame=()=>{};window.step=(s,d=1/30)=>{let n=Math.round(s/d);while(n-->0){__tick(d);frame(d);}};', 'step.js');
  globalThis.__tick = d => {
    SIMT.t += d * 1000;
  };
  SIMT.on = true;
  SIMT.t = 1e5;
  if (process.env.V)
    console.log('ready after', ((Date.now() - t0) / 1000).toFixed(1), 's, memory', Math.round(process.memoryUsage().rss / 1048576), 'MB');
  const ev = async (f, a) => {
    globalThis.__a = a;
    try {
      return await run('(' + (typeof f === 'string' ? '()=>{' + f + '\n}' : f.toString()) + ')(__a)', 'test.js');
    } catch (e) {
      console.log('PAGEERR', where(e.stack).slice(0, 1200));
      throw e;
    }
  };
  const p = {
    evaluate: ev,
    waitForTimeout: ms => new Promise(r => setTimeout(r, Math.min(ms, 20))),
    keyboard: { press: async () => {}, down: async () => {}, up: async () => {} },
    mouse: { move: async () => {}, down: async () => {}, up: async () => {} },
    screenshot: async () => {},
    viewportSize: () => ({ width: W, height: H }),
  };
  await require(path.resolve(process.argv[2]))({
    ev,
    shot: async () => {
      await ev('frame(1/60)');
    },
    p,
  });
  if (process.env.V) console.log('done in', ((Date.now() - t0) / 1000).toFixed(1), 's');
  process.exit(0);
})().catch(e => {
  console.log('FAIL', where(e.stack).slice(0, 1500));
  process.exit(1);
});
