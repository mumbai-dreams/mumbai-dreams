/* ============================================================
   19u  INK STAGE: drawings of pen strokes and washes, drawn by the graphics card on a sheet of paper of their own.
        The drawings are made by build/pr_*.py from the game's own people and things and packed into build/pack/prologue.txt (see skills/ink-prologue).
        A sheet is 1600 x 1000 units. A stroke is a ribbon with a moment of birth at every point, so a line grows as if a pen drew it; a wash is a small
        picture of tones whose edges are made sharp here, at any size of window; a shape behind each layer hides what lies further back.
        INKST.open() -> the drawings are there · INKST.show(canvas) · INKST.ready(id) prepares one, a few milliseconds at a time · INKST.frame([...]) · INKST.lift(k, draw) lets it go · INKST.shut()
   ============================================================ */
const INKST = (() => {
  const S = { gl: null, cv: null, sc: {}, D: null, k: 1, n: 0, work: [], slice: 5 },
    SW = 1600,
    SH = 1000,
    TAU_ = Math.PI * 2;
  /* ---------- the parcel ---------- */
  S.open = async () => {
    if (S.D) return S.D;
    if (S.opening) return S.opening;
    return (S.opening = (async () => {
      const b = await assetBytes('prologue');
      if (b[0] !== 73 || b[1] !== 78 || b[2] !== 75) throw new Error('the drawings of the prologue cannot be read');
      const n = b[4] | (b[5] << 8) | (b[6] << 16) | (b[7] << 24),
        H = JSON.parse(new TextDecoder().decode(b.subarray(8, 8 + n)));
      const D = { b, o: 8 + n, s: {} };
      for (const q of H.s) D.s[q.id] = q;
      return (S.D = D);
    })());
  };
  const part = q => S.D.b.subarray(S.D.o + q[0], S.D.o + q[0] + q[1]),
    inflate = async u =>
      new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  /* ---------- strokes -> ribbons. One corner = 16 bytes: place, direction across, half width, birth, strength, a number of chance, how loosely it hangs ---------- */
  const LG = Float32Array.from({ length: 256 }, (_, i) => 0.1 * Math.exp(i / 48));
  class Rib {
    constructor(n) {
      this.n = 0;
      this.cap = n;
      this.b = new ArrayBuffer(n * 16);
      this.view();
    }
    view() {
      this.s = new Int16Array(this.b);
      this.u = new Uint16Array(this.b);
      this.c = new Int8Array(this.b);
      this.d = new Uint8Array(this.b);
    }
    grow() {
      const o = this.d;
      this.cap = Math.ceil(this.cap * 1.5);
      this.b = new ArrayBuffer(this.cap * 16);
      this.view();
      this.d.set(o);
    }
    v(x, y, nx, ny, side, e, w, t, a, r, l) {
      if (this.n + 1 >= this.cap) this.grow();
      const i = this.n++,
        j = i * 8,
        k = i * 16;
      this.s[j] = x * 16;
      this.s[j + 1] = y * 16;
      this.c[k + 4] = nx * 127;
      this.c[k + 5] = ny * 127;
      this.c[k + 6] = side * 127;
      this.c[k + 7] = e * 127;
      this.u[j + 4] = w > 63 ? 65000 : w * 1024;
      this.u[j + 5] = t < 0 ? 0 : t > 1 ? 65535 : t * 65535;
      this.d[k + 12] = a;
      this.d[k + 13] = r;
      this.d[k + 14] = l;
    }
    again() {
      const n = this.n;
      if (!n) return;
      if (n + 1 >= this.cap) this.grow();
      this.d.copyWithin(n * 16, (n - 1) * 16, n * 16);
      this.n++;
    }
  }
  const X = new Float32Array(4096),
    Y = new Float32Array(4096),
    Wd = new Float32Array(4096),
    T = new Float32Array(4096);
  /* cut a flat shape into triangles by its ears */
  const ears = P => {
    const n = P.length / 2,
      I = [];
    let a = 0;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      a += P[i * 2] * P[j * 2 + 1] - P[j * 2] * P[i * 2 + 1];
    }
    for (let i = 0; i < n; i++) I.push(a > 0 ? i : n - 1 - i);
    const out = [],
      cr = (a, b, c) => (P[b * 2] - P[a * 2]) * (P[c * 2 + 1] - P[a * 2 + 1]) - (P[b * 2 + 1] - P[a * 2 + 1]) * (P[c * 2] - P[a * 2]);
    let g = 0;
    while (I.length > 2 && g++ < 4000) {
      let cut = false;
      const m = I.length;
      for (let i = 0; i < m; i++) {
        const a = I[(i + m - 1) % m],
          b = I[i],
          c = I[(i + 1) % m];
        if (cr(a, b, c) <= 0) continue;
        let ok = true;
        for (const q of I)
          if (q !== a && q !== b && q !== c && cr(a, b, q) >= 0 && cr(b, c, q) >= 0 && cr(c, a, q) >= 0) {
            ok = false;
            break;
          }
        if (!ok) continue;
        out.push(a, b, c);
        I.splice(i, 1);
        cut = true;
        break;
      }
      if (!cut) {
        I.splice(0, 1);
      }
    }
    return out;
  };
  function* ribbons(d, U, R) {
    const O = [0];
    for (const n of d.u) O.push(O[O.length - 1] + n);
    let iN = 0,
      iW = O[1],
      iA = O[2],
      iS = O[3],
      iD = O[4],
      px = 0,
      py = 0,
      si = 0,
      clock = performance.now();
    const vi = w => {
        let s = 0,
          r = 0,
          b;
        do {
          b = w ? U[iD++] : U[iS++];
          r |= (b & 127) << s;
          s += 7;
        } while (b > 127);
        return r & 1 ? -(r + 1) / 2 : r / 2;
      },
      loose = d.loose || null,
      rnd = i => (Math.imul(i + 11, 2654435761) >>> 24) & 255;
    const hang = (x, y) => {
      if (!loose) return 0;
      for (const q of loose) if (x > q[0] && x < q[2] && y > q[1] && y < q[3]) return 255 * Math.pow((y - q[1]) / (q[3] - q[1]), 1.3);
      return 0;
    };
    for (let g = 0; g < 7; g++) {
      const g0 = R.n;
      for (let pen = 0; pen < d.g[g].length; pen++) {
        const c = d.g[g][pen],
          L = [];
        let tot = 0;
        for (let k = 0; k < c; k++) {
          /* read */
          const n = U[iN++] + 1,
            P = new Float32Array(n * 3);
          let al = 255,
            od = 0;
          if (g === 1) {
            P[2] = LG[U[iW++]];
            al = 240;
          } else if (g < 4) {
            if (n > 2) for (let i = 0; i < n; i++) P[i * 3 + 2] = LG[U[iW++]];
            else {
              P[2] = P[5] = LG[U[iW++]];
            }
          }
          if (g !== 1) al = U[iA++];
          if (g === 2) od = U[iA++] / 255;
          let x = px + vi(0),
            y = py + vi(0),
            dx = 0,
            dy = 0,
            len = 0;
          P[0] = x / 4;
          P[1] = y / 4;
          const x0 = x,
            y0 = y;
          for (let i = 1; i < n; i++) {
            if (g === 1 && i > 1) {
              dx += vi(1);
              dy += vi(1);
            } else {
              dx = vi(1);
              dy = vi(1);
            }
            x += dx;
            y += dy;
            P[i * 3] = x / 4;
            P[i * 3 + 1] = y / 4;
            len += Math.hypot(dx, dy) / 4;
          }
          if (g) {
            px = x0;
            py = y0;
          } else {
            px = x;
            py = y;
          }
          L.push([P, n, al, od, len, tot]);
          tot += len + 6;
        }
        const late = g > 1 ? 0 : (rnd(pen * 7 + g) / 255) * 0.22;
        for (const [P, n, al, od, len, at] of L) {
          /* and draw */
          const r = rnd(si++),
            b0 = g === 2 ? od : late + ((1 - late) * at) / tot,
            b1 = g === 2 ? od + 0.004 : late + ((1 - late) * (at + len)) / tot;
          if (g > 3) {
            const E = ears(Float32Array.from({ length: n * 2 }, (_, i) => P[(i >> 1) * 3 + (i & 1)]));
            for (let i = 0; i < E.length; i += 3) {
              for (let j = 0; j < 3; j++) {
                const q = E[i + j] * 3;
                if (!j && R.n > g0) {
                  R.again();
                  R.v(P[q], P[q + 1], 0, 0, 0, 0, 99, 0.2, al, r, 0);
                }
                R.v(P[q], P[q + 1], 0, 0, 0, 0, 99, 0.2, al, r, 0);
              }
              if ((R.n - g0) & 1) R.again();
            }
            for (let i = 0; i <= n; i++) {
              X[i] = P[(i % n) * 3];
              Y[i] = P[(i % n) * 3 + 1];
              Wd[i] = 0.34;
              T[i] = 0.2;
            }
            put(R, n + 1, 0, al, r, g0, null);
            continue;
          }
          let m = 0;
          if (n === 2) {
            X[0] = P[0];
            Y[0] = P[1];
            X[1] = P[3];
            Y[1] = P[4];
            m = 2;
            if (g === 1) {
              /* a straight one still swells and thins out */ const a = [P[0], P[1], P[3], P[4]];
              m = 5;
              for (let i = 0; i < 5; i++) {
                const u = i / 4;
                X[i] = a[0] + (a[2] - a[0]) * u;
                Y[i] = a[1] + (a[3] - a[1]) * u;
                T[i] = u;
              }
            } else {
              Wd[0] = P[2];
              Wd[1] = P[5];
              T[0] = 0;
              T[1] = 1;
            }
          } else {
            const sg = g === 1 ? 8 : 4.2;
            let acc = 0;
            for (let i = 0; i < n - 1; i++) {
              const b = i * 3,
                c = b + 3,
                a = i ? b - 3 : -1,
                e = i < n - 2 ? c + 3 : -1,
                bx = P[b],
                by = P[b + 1],
                cx = P[c],
                cy = P[c + 1],
                ax = a < 0 ? 2 * bx - cx : P[a],
                ay = a < 0 ? 2 * by - cy : P[a + 1],
                ex = e < 0 ? 2 * cx - bx : P[e],
                ey = e < 0 ? 2 * cy - by : P[e + 1],
                l = Math.hypot(cx - bx, cy - by),
                k = Math.max(1, Math.min(9, Math.round(l / sg)));
              for (let j = 0; j < k && m < 4000; j++) {
                const t = j / k,
                  t2 = t * t,
                  t3 = t2 * t;
                X[m] = 0.5 * (2 * bx + (cx - ax) * t + (2 * ax - 5 * bx + 4 * cx - ex) * t2 + (3 * bx - ax - 3 * cx + ex) * t3);
                Y[m] = 0.5 * (2 * by + (cy - ay) * t + (2 * ay - 5 * by + 4 * cy - ey) * t2 + (3 * by - ay - 3 * cy + ey) * t3);
                if (g !== 1) Wd[m] = P[b + 2] + (P[c + 2] - P[b + 2]) * t;
                T[m] = (acc + l * t) / (len || 1);
                m++;
              }
              acc += l;
            }
            X[m] = P[n * 3 - 3];
            Y[m] = P[n * 3 - 2];
            Wd[m] = P[n * 3 - 1];
            T[m++] = 1;
          }
          if (g === 1)
            for (let i = 0; i < m; i++) {
              const u = T[i];
              Wd[i] = Math.max(0.12, P[2] * Math.min(1, u * 7 + 0.25) * (1 - 0.62 * Math.pow(u, 2.2)) * Math.min(1, (1 - u) * 9 + 0.2));
            }
          for (let i = 0; i < m; i++) T[i] = b0 + (b1 - b0) * T[i];
          put(R, m, g === 1 ? 0 : 1, al, r, g0, hang);
        }
        if (performance.now() - clock > S.slice) {
          yield;
          clock = performance.now();
        }
      }
      R.r = R.r || [];
      if ((R.n - g0) & 1) R.again();
      R.r.push([g0, R.n - g0]);
    }
  }
  function put(R, m, cap, al, r, g0, hang) {
    let ox = 1,
      oy = 0;
    for (let i = 0; i < m; i++) {
      const a = i ? i - 1 : 0,
        b = i < m - 1 ? i + 1 : i;
      let dx = X[b] - X[a],
        dy = Y[b] - Y[a],
        l = Math.hypot(dx, dy);
      if (l > 1e-4) {
        ox = dx / l;
        oy = dy / l;
      }
      const nx = -oy,
        ny = ox,
        w = Wd[i],
        t = T[i],
        h = hang ? hang(X[i], Y[i]) : 0;
      if (!i) {
        if (R.n > g0) {
          R.again();
          R.v(X[0], Y[0], nx, ny, -1, cap ? -1 : 0, w, t, al, r, h);
          if (R.n & 1) R.again();
        }
        if (cap) {
          R.v(X[0], Y[0], nx, ny, -1, -1, w, t, al, r, h);
          R.v(X[0], Y[0], nx, ny, 1, -1, w, t, al, r, h);
        }
      }
      R.v(X[i], Y[i], nx, ny, -1, 0, w, t, al, r, h);
      R.v(X[i], Y[i], nx, ny, 1, 0, w, t, al, r, h);
      if (i === m - 1 && cap) {
        R.v(X[i], Y[i], nx, ny, -1, 1, w, t, al, r, h);
        R.v(X[i], Y[i], nx, ny, 1, 1, w, t, al, r, h);
      }
    }
  }
  /* ---------- programs ---------- */
  const HEAD = '#version 300 es\nprecision highp float;precision highp int;\n',
    NOISE =
      'float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float vn(vec2 p,float w){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec2 a=mod(i,w),b=mod(i+1.,w);return mix(mix(h1(a),h1(vec2(b.x,a.y)),f.x),mix(h1(vec2(a.x,b.y)),h1(b),f.x),f.y);}\n';
  const SRC = {
    /* the paper once, as a tile: r = tooth of the sheet, g = middle clouds, b = large clouds, a = fibres and specks */
    pap: [
      'void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}',
      NOISE +
        `out vec4 o;void main(){vec2 u=gl_FragCoord.xy/1024.;float a=0.,s=0.,g=1.;for(int i=0;i<4;i++){float w=256./exp2(float(i));a+=g*vn(u*w+float(i)*7.,w);s+=g;g*=.72;}float t=a/s;float m=.6*vn(u*28.,28.)+.4*vn(u*61.+3.,61.);float l=.62*vn(u*7.,7.)+.38*vn(u*15.+9.,15.);float f=vn(vec2(u.x*40.+3.*vn(u*9.,9.),u.y*230.),1e3);float k=step(.9965,h1(floor(u*512.)))*.8;o=vec4(t,m,l,clamp(smoothstep(.80,.98,f)*.5+k,0.,1.));}`,
    ],
    /* the sheet */
    sheet: [
      'uniform vec4 uP;out vec2 vP;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);vP=vec2(p.x,-p.y)*uP.xy+uP.zw;}',
      `uniform sampler2D uPap;in vec2 vP;out vec4 o;` +
        `vec3 paper(vec2 p){vec4 a=texture(uPap,p/330.),b=texture(uPap,p/1700.+.3);float g=.030*(a.r-.5)+.030*(b.b-.5)+.020*(a.g-.5)-.030*a.a;vec3 c=vec3(.937,.902,.824)*(1.+g*vec3(.9,1.,1.25));vec2 q=(p-vec2(800.,500.))/vec2(1050.,700.);return c*(1.-.10*smoothstep(.45,1.5,dot(q,q)));}` +
        'void main(){o=vec4(paper(vP),1.);}',
    ],
    /* a wash, and the shape that hides what is behind. uM: units -> pixels; uB: corner of the picture and its size in units; uH: has it tones, has it a shape; uF: how far the wet front has come */
    wash: [
      'uniform mat3 uM;uniform vec2 uR;uniform vec4 uB;out vec2 vU,vS;void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);vS=c;vU=uB.xy+c*uB.zw;vec2 q=(uM*vec3(vU,1.)).xy;gl_Position=vec4(q.x/uR.x*2.-1.,1.-q.y/uR.y*2.,0.,1.);}',
      `uniform sampler2D uPap,uTex;uniform vec4 uI;uniform vec2 uH;uniform vec4 uT;uniform float uF,uA,uPx,uC,uMelt;uniform vec2 uO;in vec2 vU,vS;out vec4 o;
vec3 paper(vec2 p){vec4 a=texture(uPap,p/330.),b=texture(uPap,p/1700.+.3);float g=.030*(a.r-.5)+.030*(b.b-.5)+.020*(a.g-.5)-.030*a.a;vec3 c=vec3(.937,.902,.824)*(1.+g*vec3(.9,1.,1.25));vec2 q=(p-vec2(800.,500.))/vec2(1050.,700.);return c*(1.-.10*smoothstep(.45,1.5,dot(q,q)));}
void main(){ vec4 n1=texture(uPap,vU/420.),n2=texture(uPap,vU/1500.+.4); vec2 s=vS; if(uMelt>0.)s.y-=uMelt*(.10+.35*n1.g*n2.b); float hy=.5-1.2/uI.y; vec2 a=vec2(clamp(s.x,.5/uI.x,1.-.5/uI.x),clamp(s.y*.5,1.2/uI.y,hy)); if(uH.y<.5)a.y=clamp(s.y,.5/uI.y,1.-.5/uI.y);
 float t=0.,m=1.; if(uH.x>.5){ t=texture(uTex,a).r; } if(uH.y>.5){ float d=texture(uTex,vec2(clamp(vS.x,.5/uI.x,1.-.5/uI.x),.5+clamp(vS.y*.5,1.2/uI.y,hy))).r*2.-1.; m=clamp((d*16.+uC)*uPx+.5,0.,1.); }
 vec2 g=vec2(dFdx(t),dFdy(t))*uPx; float st=smoothstep(.002,.011,length(g)),on=min(1.,t*9.); t+=((n2.g-.5)*.075+(n1.g-.5)*.045)*on;
 /* the wet front: a place gets its colour when the water has reached it, with a dark seam where it stands just now */
 float f=.30+.42*distance(vU,uO)/1100.+.55*(n2.b-.5)+.25*(n2.g-.5),w=smoothstep(f-.02,f+.10,uF),se=smoothstep(f-.02,f+.03,uF)*(1.-smoothstep(f+.03,f+.17,uF));
 float A=smoothstep(.045,.085,t),B=smoothstep(.50,.545,t),bo=A*(.09+.66*clamp(t,0.,1.))+.11*B,ri=(exp(-(t-.075)*(t-.075)/.000576)*.16+exp(-(t-.53)*(t-.53)/.000484)*.13)*st; float nf=uT.r<.2?.45:1.,k=clamp((bo+ri)*(1.+nf*(.30*(n1.r-.5)+.24*(n1.g-.5))),0.,1.)*w+se*A*.16; k=clamp(k*uT.a,0.,1.)*(1.-uMelt);
 vec3 c=mix(vec3(1.),uT.rgb,k); float al=clamp(uA,0.,1.); if(uH.y>.5)o=vec4(paper(vU)*c,1.)*m*al; else o=vec4(mix(vec3(1.),c,al),1.); }`,
    ],
    /* pen lines */
    ink: [
      'layout(location=0) in vec2 a0;layout(location=1) in vec4 a1;layout(location=2) in vec2 a2;layout(location=3) in vec4 a3;uniform mat3 uM;uniform vec2 uR;uniform float uPx,uS,uMelt;uniform vec3 uW;out vec2 vD;out float vH,vB,vA;out vec2 vU;void main(){vec2 p=a0/16.;float h=a2.x/1024.,lo=a3.z/255.,r=a3.y/255.;if(lo>0.){float b=uS*uW.z;p.x+=lo*uW.x*(sin(b+p.y*.021+p.x*.013)+.5*sin(b*2.1+p.x*.031));p.y+=lo*uW.y*sin(b*1.3+p.x*.027);}if(uMelt>0.){p.y+=uMelt*uMelt*(30.+190.*r);p.x+=uMelt*6.*sin(p.y*.05+r*9.);}vec2 q=(uM*vec3(p,1.)).xy,n=a1.xy/127.;n=(uM*vec3(n,0.)).xy;n/=max(length(n),1e-5);float H=h*uPx,k=max(H,.5)+1.,s=a1.z>0.?1.:a1.z<0.?-1.:0.,e=a1.w>0.?1.:a1.w<0.?-1.:0.;q+=n*s*k+vec2(n.y,-n.x)*e*k;vD=vec2(s,e)*k;vH=H;vB=a2.y/65535.;vA=a3.x/255.*(1.-uMelt*(.75+.25*r));vU=p;gl_Position=vec4(q.x/uR.x*2.-1.,1.-q.y/uR.y*2.,0.,1.);}',
      'uniform vec3 uCol;uniform float uB,uA;uniform vec4 uE;uniform sampler2D uPap;in vec2 vD,vU;in float vH,vB,vA;out vec4 o;void main(){float d=length(vD),c=vH<.5?clamp(1.-d,0.,1.)*vH*2.:clamp(vH+.5-d,0.,1.);float f=clamp((uB-vB)*90.,0.,1.);float g=texture(uPap,vU/150.).r;c*=f*mix(1.,smoothstep(.18,.42,g+.10),.55);if(uE.x>0.)c*=smoothstep(uE.y,uE.y+90.,vU.x)*smoothstep(uE.z,uE.z-90.,vU.x);float a=c*vA*uA;if(a<.003)discard;o=vec4(uCol*a,a);}',
    ],
    /* rain: nothing but numbers */
    rain: [
      'uniform vec2 uR;uniform float uS,uN,uK,uPx;out float vA;out float vX;' +
        'float h(float n){return fract(sin(n*91.345)*47453.5453);}' +
        'void main(){float i=float(gl_InstanceID),a=h(i+1.),b=h(i+7.7),c=h(i+3.3),z=.35+.65*c*c;float sp=(1.5+1.1*z),y=fract(b+uS*sp*(.55+.25*a)),x=a*1.3-.15;float l=(.045+.10*z);vec2 d=vec2(-.16,1.);vec2 p=vec2(x,y*1.3-.15)+d*l*float(gl_VertexID>>1)*vec2(uR.y/uR.x,1.);p.x-=.16*uR.y/uR.x*(y*1.3);float w=(.55+.9*z)*uPx;vX=float(gl_VertexID&1)*2.-1.;p.x+=vX*(w+1.)/uR.x;vA=(.20+.55*z)*uK*step(i,uN)*(gl_VertexID>1?1.:.15);vX*=w+1.;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}',
      'uniform vec3 uCol;in float vA,vX;out vec4 o;void main(){float a=vA*clamp(1.6-abs(vX),0.,1.);o=vec4(uCol*a,a);}',
    ],
    /* ink poured over the page: uF grows from 0 (dry) to 1 (all black); uI > 0: it runs off again */
    flood: [
      'out vec2 vU;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vU=p*.5+.5;gl_Position=vec4(p,0.,1.);}',
      'uniform sampler2D uPap;uniform vec2 uO,uR;uniform float uF,uI;in vec2 vU;out vec4 o;void main(){vec2 p=vec2(vU.x*uR.x/uR.y,1.-vU.y),q=vec2(uO.x*uR.x/uR.y,uO.y);vec4 a=texture(uPap,p*.55),b=texture(uPap,p*1.9+.3);vec2 d=p-q;float an=atan(d.y,d.x+1e-5),r=length(d)*.62;float sp=.10*sin(an*7.+3.*b.b)+.07*sin(an*17.+5.);float f=r*(1.+sp)+.55*(a.b-.5)+.30*(a.g-.5)+.12*(b.g-.5)+.18;if(uI>.5)f=1.42-f;float k=smoothstep(f-.012,f+.012,uF*1.75),e=smoothstep(f+.012,f+.10,uF*1.75);float g=mix(.80+.10*(b.r-.5),.985,e);o=vec4(vec3(.055,.050,.048)*k*g,k*g);}',
    ],
    /* a finished picture gives way to what lies under the page: ink first, then the greys, bare paper last, with a ragged edge */
    lift: [
      'out vec2 vU;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vU=p*.5+.5;gl_Position=vec4(p,0.,1.);}',
      'uniform sampler2D uTex,uPap;uniform vec2 uR;uniform float uF;in vec2 vU;out vec4 o;void main(){vec4 c=texelFetch(uTex,ivec2(gl_FragCoord.xy),0);vec2 p=vec2(vU.x*uR.x/uR.y,vU.y);float n=(texture(uPap,p*.55).b-.5)*.30+(texture(uPap,p*1.9+.3).g-.5)*.16,l=dot(c.rgb,vec3(.2126,.7152,.0722)),t=mix(-.35,1.32,clamp(uF,0.,1.)),k=smoothstep(t-.16,t+.16,l+n);o=vec4(c.rgb*k,k);}',
    ],
    /* birds: two strokes each */
    bird: [
      'uniform mat3 uM;uniform vec2 uR;uniform float uS,uPx,uK;uniform vec4 uG;out float vD,vH,vA;float h(float n){return fract(sin(n*57.31)*43758.5453);}void main(){float i=float(gl_InstanceID),s=float(gl_VertexID&1)*2.-1.,k=float(gl_VertexID>>1)/8.*2.-1.;float a=h(i+1.3),b=h(i+5.1),c=h(i+9.9);float sz=uG.w*(.55+.75*c),t=uS*(.030+.012*a)+b*.55+i*.013;t=fract(t);vec2 o=uG.xy+vec2((t-.5)*uG.z*1.9,-60.*sin(t*3.1)+(b-.5)*150.+14.*sin(uS*1.3+i));float fl=sin(uS*(7.+3.*a)+i*2.1);vec2 p=vec2(k*sz,-abs(k)*sz*(.42+.48*fl)+k*k*sz*.62*(.4+.6*fl)+sz*.05);vec2 d=vec2(1.,-sign(k)*(.42+.48*fl)+2.*k*.62*(.4+.6*fl));d/=max(length(d),1e-4);vec2 q=(uM*vec3(o+p,1.)).xy;float w=sz*.085*(1.-.8*abs(k))*uPx;q+=vec2(-d.y,d.x)*s*(w+1.);vD=s*(w+1.);vH=w;vA=uK*smoothstep(0.,.06,t)*smoothstep(1.,.94,t);gl_Position=vec4(q.x/uR.x*2.-1.,1.-q.y/uR.y*2.,0.,1.);}',
      'uniform vec3 uCol;in float vD,vH,vA;out vec4 o;void main(){float c=vH<.5?clamp(1.-abs(vD),0.,1.)*max(vH,.25)*2.:clamp(vH+.5-abs(vD),0.,1.);float a=c*vA;o=vec4(uCol*a,a);}',
    ],
  };
  const prog = k => {
    const g = S.gl,
      P = S.P[k];
    if (P) return P;
    const mk = (t, s) => {
        const h = g.createShader(t);
        g.shaderSource(h, HEAD + s);
        g.compileShader(h);
        return h;
      },
      p = g.createProgram(),
      v = mk(g.VERTEX_SHADER, SRC[k][0]),
      f = mk(g.FRAGMENT_SHADER, SRC[k][1]);
    g.attachShader(p, v);
    g.attachShader(p, f);
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS))
      throw new Error('ink ' + k + ': ' + (g.getShaderInfoLog(v) || '') + (g.getShaderInfoLog(f) || '') + (g.getProgramInfoLog(p) || ''));
    const u = {},
      n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const a = g.getActiveUniform(p, i);
      u[a.name] = g.getUniformLocation(p, a.name);
    }
    return (S.P[k] = { p, u });
  };
  S.show = cv => {
    const g = cv.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: !!window.TESTING,
    });
    if (!g) throw new Error('no WebGL 2 for the ink stage');
    S.gl = g;
    S.cv = cv;
    S.P = {};
    S.sc = {};
    S.lf = null;
    S.lost = false;
    S.onlost = e => {
      e.preventDefault();
      S.lost = true;
    };
    cv.addEventListener('webglcontextlost', S.onlost);
    S.none = g.createVertexArray();
    g.bindVertexArray(S.none);
    for (const k in SRC) prog(k);
    const t = (S.pt = g.createTexture()),
      f = g.createFramebuffer();
    g.bindTexture(g.TEXTURE_2D, t);
    g.texStorage2D(g.TEXTURE_2D, 11, g.RGBA8, 1024, 1024);
    g.bindFramebuffer(g.FRAMEBUFFER, f);
    g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0);
    g.viewport(0, 0, 1024, 1024);
    g.useProgram(prog('pap').p);
    g.drawArrays(g.TRIANGLES, 0, 3);
    g.bindFramebuffer(g.FRAMEBUFFER, null);
    g.deleteFramebuffer(f);
    g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
  };
  /* ---------- one drawing: unpacked, turned into ribbons and handed to the graphics card in small helpings ---------- */
  S.ready = id => {
    if (S.sc[id]) return S.sc[id].done;
    const D = S.D && S.D.s[id];
    if (!D) return Promise.reject(new Error('no drawing ' + id));
    const sc = (S.sc[id] = { id, L: [], ok: false, k: D.k || {} });
    sc.done = (async () => {
      const g = S.gl;
      for (const d of D.L) {
        const l = Object.assign({ n: d.n, z: d.z, d }, {});
        if (d.i) {
          const U = await inflate(part(d.i)),
            R = new Rib(Math.max(4096, d.u[0] * 14));
          for (const it = ribbons(d, U, R); !it.next().done;) await new Promise(r => (S.slow ? setTimeout(r, 0) : S.work.push(r)));
          if (S.gl !== g || S.lost) return sc;
          const b = g.createBuffer(),
            a = g.createVertexArray();
          g.bindVertexArray(a);
          g.bindBuffer(g.ARRAY_BUFFER, b);
          g.bufferData(g.ARRAY_BUFFER, new Uint8Array(R.b, 0, R.n * 16), g.STATIC_DRAW);
          g.vertexAttribPointer(0, 2, g.SHORT, false, 16, 0);
          g.vertexAttribPointer(1, 4, g.BYTE, false, 16, 4);
          g.vertexAttribPointer(2, 2, g.UNSIGNED_SHORT, false, 16, 8);
          g.vertexAttribPointer(3, 4, g.UNSIGNED_BYTE, false, 16, 12);
          for (let i = 0; i < 4; i++) g.enableVertexAttribArray(i);
          g.bindVertexArray(S.none);
          l.b = b;
          l.a = a;
          l.r = R.r;
          S.n += R.n;
        }
        if (d.p) {
          const im = await createImageBitmap(new Blob([part(d.p)], { type: 'image/avif' }), {
            colorSpaceConversion: 'none',
            premultiplyAlpha: 'none',
          });
          if (S.gl !== g || S.lost) return sc;
          const t = g.createTexture();
          g.bindTexture(g.TEXTURE_2D, t);
          g.pixelStorei(g.UNPACK_ALIGNMENT, 1);
          g.texImage2D(g.TEXTURE_2D, 0, g.R8, g.RED, g.UNSIGNED_BYTE, im);
          g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
          g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
          g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
          g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
          l.t = t;
          l.w = im.width;
          l.h = im.height;
          im.close();
        }
        sc.L.push(l);
      }
      sc.ok = true;
      return sc;
    })();
    return sc.done;
  };
  S.drop = id => {
    const s = S.sc[id],
      g = S.gl;
    if (!s || !s.ok) return;
    for (const l of s.L) {
      if (l.b) {
        g.deleteBuffer(l.b);
        g.deleteVertexArray(l.a);
      }
      if (l.t) g.deleteTexture(l.t);
    }
    delete S.sc[id];
  };
  /* a picture to stand on its own: words for the rubber stamp */
  S.words = (id, w, h, paint) => {
    const c = document.createElement('canvas'),
      g = S.gl;
    c.width = w;
    c.height = h;
    paint(c.getContext('2d'), w, h);
    const d = c.getContext('2d').getImageData(0, 0, w, h).data,
      u = new Uint8Array(w * h);
    for (let i = 0; i < u.length; i++) u[i] = d[i * 4 + 3];
    const t = g.createTexture();
    g.bindTexture(g.TEXTURE_2D, t);
    g.pixelStorei(g.UNPACK_ALIGNMENT, 1);
    g.texImage2D(g.TEXTURE_2D, 0, g.R8, w, h, 0, g.RED, g.UNSIGNED_BYTE, u);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    return { t, w, h };
  };
  /* ---------- a frame ---------- */
  const BLACK = [0.075, 0.065, 0.062],
    WHITE = [0.955, 0.925, 0.85],
    YEL = [0.965, 0.715, 0.035],
    COL = [BLACK, BLACK, WHITE, YEL, BLACK, null, YEL],
    WASH = [0.3, 0.285, 0.275, 1],
    ORDER = [5, 6, 3, 4, 0, 1, 2];
  const mul = (a, b) => {
    const o = new Float32Array(9);
    for (let c = 0; c < 3; c++)
      for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2];
    return o;
  };
  /* cam = { x, y, z }: what the lens looks at, in units from the middle, and how near. The nearer a layer, the more it moves */
  S.matrix = (cam, z, W, H) => {
    const a = W / H,
      s0 = a > 1.8 ? H / 890 : a < 1.4 ? W / 1400 : Math.max(W / SW, H / SH),
      k = 1 + (cam.z - 1) * (0.62 + 0.85 * z),
      px = (cam.x || 0) * (0.45 + 1.15 * z),
      py = (cam.y || 0) * (0.45 + 1.15 * z),
      s = s0 * k;
    return { m: new Float32Array([s, 0, 0, 0, s, 0, W / 2 - (SW / 2 + px) * s, H / 2 - (SH / 2 + py) * s, 1]), s, wide: a > 1.8 };
  };
  const place = o => {
    if (!o) return null;
    const c = Math.cos(o.r || 0),
      s = Math.sin(o.r || 0),
      kx = (o.s ?? 1) * (o.sx ?? 1),
      ky = (o.s ?? 1) * (o.sy ?? 1),
      x = o.px || 0,
      y = o.py || 0;
    return new Float32Array([
      c * kx,
      s * kx,
      0,
      -s * ky,
      c * ky,
      0,
      x - (c * kx * x - s * ky * y) + (o.x || 0),
      y - (s * kx * x + c * ky * y) + (o.y || 0),
      1,
    ]);
  };
  S.frame = list => {
    const g = S.gl,
      W = S.cv.width,
      H = S.cv.height;
    g.viewport(0, 0, W, H);
    g.disable(g.BLEND);
    g.activeTexture(g.TEXTURE1);
    g.bindTexture(g.TEXTURE_2D, S.pt);
    g.activeTexture(g.TEXTURE0);
    g.bindVertexArray(S.none);
    {
      const p = prog('sheet'),
        c = list.length ? S.matrix(list[list.length - 1].cam, 0, W, H) : { m: [W / SW, 0, 0, 0, W / SW, 0, 0, 0, 1], s: W / SW };
      g.useProgram(p.p);
      g.uniform1i(p.u.uPap, 1);
      g.uniform4f(p.u.uP, W / 2 / c.s, H / 2 / c.s, (W / 2 - c.m[6]) / c.s, (H / 2 - c.m[7]) / c.s);
      g.drawArrays(g.TRIANGLES, 0, 3);
    }
    g.enable(g.BLEND);
    for (const it of list) {
      if (it.raw) {
        it.raw(g, W, H);
        continue;
      }
      const sc = S.sc[it.id];
      if (!sc || !sc.ok) continue;
      for (const l of sc.L) {
        const o = it.f(l, it);
        if (o === false) continue;
        S.layer(l, o || {}, it, W, H);
        if (o && o.after) o.after(g, W, H);
      }
      if (it.after) it.after(g, W, H);
    }
    g.bindVertexArray(S.none);
  };
  /* o: place (x y r s px py), wash 0..1, ink [lines, hatching, white, yellow, black shapes, paper shapes, yellow shapes] 0..1, a = strength, sway [x, y, speed], melt, halo */
  S.layer = (l, o, it, W, H) => {
    const g = S.gl,
      C = S.matrix(it.cam, o.z ?? l.z, W, H),
      P = place(o),
      M = P ? mul(C.m, P) : C.m,
      px = C.s * (o.s ?? 1),
      a = (o.a ?? 1) * (it.a ?? 1),
      d = l.d;
    if (a <= 0.002) return;
    if (l.t) {
      const p = prog('wash'),
        u = p.u,
        T4 = d.tint ? [d.tint[0], d.tint[1], d.tint[2], d.tint[0] > 0.5 ? 1.25 : 1.08] : WASH,
        b = d.b;
      g.useProgram(p.p);
      g.bindTexture(g.TEXTURE_2D, l.t);
      g.uniform1i(u.uTex, 0);
      g.uniform1i(u.uPap, 1);
      g.uniformMatrix3fv(u.uM, false, M);
      g.uniform2f(u.uR, W, H);
      g.uniform4f(u.uB, b[0], b[1], b[2] - b[0], b[3] - b[1]);
      g.uniform4f(u.uI, l.w, l.h, 0, 0);
      g.uniform2f(u.uH, d.h[0], d.h[1]);
      g.uniform4fv(u.uT, T4);
      g.uniform1f(u.uF, (o.wash ?? 1) * 1.7);
      g.uniform1f(u.uA, a * (o.wa ?? 1));
      g.uniform1f(u.uPx, px);
      g.uniform1f(u.uC, o.halo ?? 2.2);
      g.uniform1f(u.uMelt, o.melt || 0);
      g.uniform2f(u.uO, (it.seed || [300, 900])[0], (it.seed || [300, 900])[1]);
      if (d.h[1]) g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
      else g.blendFunc(g.DST_COLOR, g.ZERO);
      if (d.h[0] || d.h[1]) g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    }
    if (l.a) {
      const p = prog('ink'),
        u = p.u,
        I = o.ink || [],
        sw = o.sway;
      g.useProgram(p.p);
      g.bindVertexArray(l.a);
      g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
      g.uniform1i(u.uPap, 1);
      g.uniformMatrix3fv(u.uM, false, M);
      g.uniform2f(u.uR, W, H);
      g.uniform1f(u.uPx, px);
      g.uniform1f(u.uS, it.t || 0);
      g.uniform1f(u.uMelt, o.melt || 0);
      g.uniform3f(u.uW, sw ? sw[0] : 0, sw ? sw[1] : 0, sw ? sw[2] : 1);
      if (C.wide) g.uniform4f(u.uE, 1, 0, SW, 0);
      else g.uniform4f(u.uE, 0, 0, 0, 0);
      for (const k of ORDER) {
        const r = l.r[k];
        if (!r || !r[1]) continue;
        const b = I[k] ?? 1;
        if (b <= 0) continue;
        g.uniform3fv(u.uCol, COL[k] || o.paper || [0.937, 0.902, 0.824]);
        g.uniform1f(u.uB, b * 1.02);
        g.uniform1f(u.uA, a);
        g.drawArrays(g.TRIANGLE_STRIP, r[0], r[1]);
      }
      g.bindVertexArray(S.none);
    }
  };
  /* k 0..1: how much of the picture that draw() paints has gone. The canvas is clear where it has gone, so the page behind shows */
  S.lift = (k, draw) => {
    if (k <= 0) return draw();
    const g = S.gl,
      W = S.cv.width,
      H = S.cv.height;
    let L = S.lf;
    if (!L || L.w !== W || L.h !== H) {
      if (L) {
        g.deleteTexture(L.t);
        g.deleteFramebuffer(L.f);
      }
      const t = g.createTexture(),
        f = g.createFramebuffer();
      g.activeTexture(g.TEXTURE0);
      g.bindTexture(g.TEXTURE_2D, t);
      g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, W, H);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST);
      g.bindFramebuffer(g.FRAMEBUFFER, f);
      g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0);
      g.bindTexture(g.TEXTURE_2D, null);
      L = S.lf = { t, f, w: W, h: H };
    }
    g.bindFramebuffer(g.FRAMEBUFFER, L.f);
    try {
      draw();
    } finally {
      g.bindFramebuffer(g.FRAMEBUFFER, null);
    }
    const p = prog('lift'),
      u = p.u;
    g.viewport(0, 0, W, H);
    g.disable(g.BLEND);
    g.useProgram(p.p);
    g.bindVertexArray(S.none);
    g.activeTexture(g.TEXTURE0);
    g.bindTexture(g.TEXTURE_2D, L.t);
    g.uniform1i(u.uTex, 0);
    g.uniform1i(u.uPap, 1);
    g.uniform2f(u.uR, W, H);
    g.uniform1f(u.uF, k);
    g.drawArrays(g.TRIANGLES, 0, 3);
    g.bindTexture(g.TEXTURE_2D, null);
  };
  S.rain = (t, n, k, col, W, H) => {
    const g = S.gl,
      p = prog('rain'),
      u = p.u;
    g.useProgram(p.p);
    g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    g.bindVertexArray(S.none);
    g.uniform2f(u.uR, W, H);
    g.uniform1f(u.uS, t);
    g.uniform1f(u.uN, n);
    g.uniform1f(u.uK, k);
    g.uniform1f(u.uPx, H / SH);
    g.uniform3fv(u.uCol, col ? WHITE : BLACK);
    g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, 900);
  };
  S.birds = (it, t, k, x, y, span, size, n, z = 0.1, col = 0) => {
    const g = S.gl,
      W = S.cv.width,
      H = S.cv.height,
      p = prog('bird'),
      u = p.u,
      C = S.matrix(it.cam, z, W, H);
    g.useProgram(p.p);
    g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    g.bindVertexArray(S.none);
    g.uniformMatrix3fv(u.uM, false, C.m);
    g.uniform2f(u.uR, W, H);
    g.uniform1f(u.uS, t);
    g.uniform1f(u.uPx, C.s);
    g.uniform1f(u.uK, k);
    g.uniform4f(u.uG, x, y, span, size);
    g.uniform3fv(u.uCol, col ? WHITE : BLACK);
    g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 18, n);
  };
  S.flood = (f, x, y, off) => {
    if (f <= 0) return;
    const g = S.gl,
      W = S.cv.width,
      H = S.cv.height,
      p = prog('flood'),
      u = p.u;
    g.useProgram(p.p);
    g.enable(g.BLEND);
    g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    g.bindVertexArray(S.none);
    g.uniform1i(u.uPap, 1);
    g.uniform2f(u.uO, x, y);
    g.uniform2f(u.uR, W, H);
    g.uniform1f(u.uF, f);
    g.uniform1f(u.uI, off ? 1 : 0);
    g.drawArrays(g.TRIANGLES, 0, 3);
  };
  /* the seal: words pressed on the paper, thin here and there */
  S.seal = (T, it, M4, a, z = 0.1) => {
    const g = S.gl,
      W = S.cv.width,
      H = S.cv.height;
    if (!S.P.seal) {
      SRC.seal = [
        'uniform mat3 uM;uniform vec2 uR;uniform vec2 uQ[4];out vec2 vS,vU;void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);vS=c;vec2 p=uQ[gl_VertexID];vU=p;vec2 q=(uM*vec3(p,1.)).xy;gl_Position=vec4(q.x/uR.x*2.-1.,1.-q.y/uR.y*2.,0.,1.);}',
        'uniform sampler2D uTex,uPap;uniform float uA;in vec2 vS,vU;out vec4 o;void main(){float c=texture(uTex,vS).r;vec4 n=texture(uPap,vU/210.);c=smoothstep(.35,.65,c)*smoothstep(.20,.52,n.r+.45*n.g-.02);float a=c*uA*.93;o=vec4(vec3(.075,.065,.062)*a,a);}',
      ];
    }
    const p = prog('seal'),
      u = p.u,
      C = S.matrix(it.cam, z, W, H);
    g.useProgram(p.p);
    g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    g.bindVertexArray(S.none);
    g.bindTexture(g.TEXTURE_2D, T.t);
    g.uniform1i(u.uTex, 0);
    g.uniform1i(u.uPap, 1);
    g.uniformMatrix3fv(u.uM, false, C.m);
    g.uniform2f(u.uR, W, H);
    g.uniform1f(u.uA, a);
    g.uniform2fv(u['uQ[0]'] || u.uQ, M4);
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  };
  S.tick = () => {
    const w = S.work;
    if (w.length) {
      S.work = [];
      for (const r of w) r();
    }
  };
  S.shut = () => {
    const g = S.gl;
    if (!g) return;
    try {
      for (const id in S.sc) S.drop(id);
      S.cv.removeEventListener('webglcontextlost', S.onlost);
      const x = g.getExtension('WEBGL_lose_context');
      if (x) x.loseContext();
    } catch (e) {}
    S.gl = null;
    S.cv = null;
    S.P = null;
    S.sc = {};
    S.pt = null;
    S.lf = null;
    const w = S.work;
    S.work = [];
    for (const r of w) r();
  };
  return S;
})();
