"""Looks at a person from close up with the game's own light code (src/13ba_light.js), without the game: python3 people/near/look.py out.png [light] [views] [size]
lights: noon golden morning night; views: a list of names out of VIEW"""

import sys, os, re, time, resource

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np
from gl import *
from mesh import *
import env

SRC = open(HERE + '/../../src/13ba_light.js', encoding='utf8').read()
NG = {m[0]: m[1] for m in re.findall(r'NG\.(\w+) = /\* glsl \*/`(.*?)`;', SRC, re.S)}
VIEW = {
    'front': (0, 0, 0.62, (0, 1.668, 0.04), 24),
    'q': (38, 2, 0.62, (0, 1.668, 0.03), 24),
    'side': (90, 0, 0.62, (0, 1.665, 0.02), 24),
    'back': (180, 6, 0.8, (0, 1.64, 0), 26),
    'eyes': (8, 0, 0.34, (0.0, 1.690, 0.10), 16),
    'mouth': (-20, 0, 0.34, (0, 1.615, 0.11), 16),
    'low': (-28, -12, 0.62, (0, 1.66, 0.04), 24),
    'q2': (-42, 4, 0.62, (0, 1.668, 0.03), 24),
    'bust': (24, 3, 1.35, (0, 1.52, 0), 30),
    'full': (22, 3, 4.2, (0, 0.93, 0), 28),
    'back4': (180, 7, 3.6, (0, 1.10, 0), 32),
    'back3': (205, 8, 1.7, (0, 1.42, 0), 32),
}
FRAME = '''uniform mat4 V,P,uL; uniform vec3 uCam; '''
VSK = (
    FRAME
    + '''in vec3 position,normal; in vec2 uv; in vec4 aX; out vec3 W,N; out vec2 u; out vec4 X; void main(){ W=position; N=normal; u=uv; X=aX; gl_Position=P*V*vec4(position,1.); }'''
)
SHAD = '''uniform sampler2D uShd; uniform mat4 uL; uniform float uZr,uSoft;
/* the close shadow: how much light arrives, and through .y how many millimetres of the body it crossed */
vec2 closeShadow(vec3 p,vec3 n,float seed){ vec3 q=(uL*vec4(p+n*.0012,1.)).xyz; q=q*.5+.5; if(q.x<.01||q.x>.99||q.y<.01||q.y>.99) return vec2(1.,99.); float z=q.z-.0006/uZr,s=0.,t=0.,a=seed*6.2832; vec2 px=1./vec2(textureSize(uShd,0)); mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a)); for(int i=0;i<16;i++){ float f=sqrt((float(i)+.5)/16.),b=float(i)*2.39996; vec2 o=R*(vec2(cos(b),sin(b))*f)*uSoft; float d=texture(uShd,q.xy+o).r; s+=step(z,d); t+=max(0.,q.z-d); } return vec2(s/16.,t/16.*2.*uZr*1000.); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
'''
COT = '''vec3 bumpN(vec3 N,vec3 p,vec2 uv,vec2 m,float k){ vec3 dp1=dFdx(p),dp2=dFdy(p); vec2 du1=dFdx(uv),du2=dFdy(uv); vec3 a=cross(dp2,N),b=cross(N,dp1); vec3 T=a*du1.x+b*du2.x,B=a*du1.y+b*du2.y; float i=inversesqrt(max(dot(T,T),max(dot(B,B),1e-12))); return nz(N+(T*i*m.x+B*i*m.y)*k); }
'''
FSK = (
    NG['base']
    + NG['skin']
    + env.GLSL
    + SHAD
    + COT
    + '''in vec3 W,N; in vec2 u; in vec4 X; uniform vec3 uCam; uniform sampler2D uC,uN,uM,uPore; uniform float uPoreK,uWetK; out vec4 o;
void main(){ vec3 V=nz(uCam-W),Ng=nz(N); if(!gl_FrontFacing) Ng=-Ng; vec3 alb=texture(uC,u).rgb,nt=texture(uN,u).rgb; vec4 m=texture(uM,u); vec2 nm=nt.xy*2.-1.; nm.y=-nm.y; float inn=step(u.x,.30)*step(.595,u.y); vec3 pr=texture(uPore,u*vec2(9.,9.)).rgb*.62+texture(uPore,u.yx*vec2(21.,21.)).rgb*.38; float pk=uPoreK*(1.-m.a)*(1.-inn);
 vec3 Nd=bumpN(Ng,W,u,nm,.75),Ns=bumpN(Ng,W,u,nm*1.25+(pr.xy-.5)*pk,1.); float hol=1.-.62*n1((nt.b-.5)*2.2); hol*=1.-.35*pk*n1((pr.b-.5)*2.); float ao=X.x*mix(1.,hol,.45); if(inn>.5){ ao*=.35; }
 float r=mix(.56,.45,m.b); r=mix(r,.36,m.a); float gloss=mix(.45,1.1,m.b)*mix(1.,1.3,m.a); float seed=ign(gl_FragCoord.xy); vec2 sh=closeShadow(W,Ng,seed); float bend=X.y; vec3 thru=throughSkin(max(sh.y,.4)*.55)*n1(.35-dot(Ng,uSunV))*X.z; float wet=max(uWetK,m.a*.55); alb*=1.-.18*uWetK;
 vec3 c=skinLamp(alb,Ns,Nd,V,uSunV,uSunC,sh.x,bend,r,gloss,wet,hol,thru*alb*1.6);
 vec3 irr=envI(Nd)+uBounce*(.5-.42*Nd.y)+uFill*3.14159*(.40+.60*n1(dot(Nd,nz(V+vec3(0.,.35,0.))))); float nv=max(dot(Ns,V),.02); c+=skinAll(alb,irr,envR(reflect(-V,Ns),r),nv,r,ao,hol,gloss,wet); o=vec4(c,1.); }'''
)
VSE = (
    FRAME
    + '''in vec3 position,normal; in vec4 aT; uniform vec3 uEyeC; uniform mat3 uGaze; out vec3 W,N,q,vl,hp; void main(){ vec3 p=uGaze*(position)+uEyeC; W=p; N=uGaze*normal; q=aT.xyz; vl=transpose(uGaze)*(uCam-p); hp=p-uEyeC; gl_Position=P*V*vec4(p,1.); }'''
)
FSE = (
    NG['base']
    + NG['eye']
    + env.GLSL
    + SHAD
    + '''in vec3 W,N,q,vl,hp; uniform vec3 uCam,uIris; uniform vec4 uLidU,uLidL; uniform float uPup,uSide; uniform mat3 uGaze; out vec4 o;
void main(){ vec3 V=nz(uCam-W),v=nz(vl),Nw=nz(N),Q=nz(q); float gl; vec3 c=eyeCol(Q,v,uIris,uPup,3.7+uSide,.35,gl); vec2 h=hp.xy*1000.; float x=h.x*uSide; float yu=uLidU.x+x*(uLidU.y+x*(uLidU.z+x*uLidU.w))-h.y,yl=h.y-(uLidL.x+x*(uLidL.y+x*(uLidL.z+x*uLidL.w))); float lid=lidShade(yu,yl);
 vec3 Nc=nz(Nw+vec3(0.,1.,0.)*.9*(1.-smoothstep(.1,1.0,yl))+vec3(0.,-1.,0.)*.35*(1.-smoothstep(0.,.8,yu))); Nc=relief(Nc,W,nn2(Q.xy*90.)*.00006*(1.-gl),1.); float cor=smoothstep(.30,.60,-Q.x*uSide)*.0; vec2 sh=closeShadow(W,Nw,ign(gl_FragCoord.xy)); vec3 al=c;
 vec3 r=eyeLamp(al,Nw,Nc,V,uSunV,uSunC,sh.x,mix(lid,1.,.35),gl); vec3 irr=envI(Nw)+uFill*3.14159+uBounce*.5; float nv=n1(dot(Nc,V)); vec3 R=reflect(-V,Nc); r+=al*irr*lid*.31831*mix(1.,1.15,gl)+envR(R,.12)*(.026+.974*p5(1.-nv))*mix(.25,1.,smoothstep(.15,.75,lid)); o=vec4(r,1.); }'''
)
VSD = FRAME + 'in vec3 position; void main(){ gl_Position=uL*vec4(position,1.); }'
VSDE = 'uniform mat4 uL; uniform vec3 uEyeC; uniform mat3 uGaze; in vec3 position; void main(){ gl_Position=uL*vec4(uGaze*position+uEyeC,1.); }'
FSD = 'void main(){}'
VSB = 'in vec3 position; out vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,.9999,1.); }'
FSB = (
    env.GLSL
    + 'in vec2 v; uniform mat4 V; uniform vec2 uT; out vec4 o; void main(){ vec3 d=normalize(transpose(mat3(V))*vec3(v*uT,-1.)); o=vec4(envR(d,.45)*.85,1.); }'
)


def pic(f):
    """a picture, kept beside it unpacked so that it can be handed to the card without a copy"""
    r = f[:-4] + '.npy'
    if not os.path.exists(r) or os.path.getmtime(r) < os.path.getmtime(f):
        from PIL import Image

        a = np.asarray(Image.open(f))
        a = np.concatenate([a, np.full(a.shape[:2] + (1,), 255, np.uint8)], 2) if a.shape[2] == 3 else a
        np.save(r, a)
    return np.load(r, mmap_mode='r')


def pores(g, N=512):
    f = g.fbo(N, N, 0, 0x881A, tex=True)
    p = g.prog(
        'in vec3 position; out vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }',
        NG['pores']
        + 'in vec2 v; out vec4 o; void main(){ float e=1./512.,h=porH(v),x=porH(v+vec2(e,0.)),y=porH(v+vec2(0.,e)); o=vec4((h-x)*2.2+.5,(h-y)*2.2+.5,clamp(.5-h*.6,0.,1.),1.); }',
    )
    g.target(f)
    g.quad(p)
    a = g.read(f)[::-1]
    return g.tex((np.clip(a, 0, 1) * 255).astype(np.uint8), wrap='repeat')


def eyeball(R=0.018, n=40, m=48):
    """points, normals and the direction from the middle, eye looking along +z"""
    th = np.concatenate([np.linspace(0, 0.36, 16), np.linspace(0.36, 1.35, n - 15)[1:]])
    ph = np.linspace(0, 2 * np.pi, m + 1)
    t, f = np.meshgrid(th, ph, indexing='ij')
    d = np.stack([np.sin(t) * np.cos(f), np.sin(t) * np.sin(f), np.cos(t)], -1)
    r = np.sin(t) * R
    b = np.clip(1 - (r / 0.0062) ** 2, 0, 1) ** 1.6 * 0.0011
    P = d * R
    P[..., 2] += b
    k = np.arange((len(th) - 1) * (m + 1)).reshape(-1, m + 1)[:, :-1].reshape(-1)
    T = np.concatenate([np.stack([k, k + m + 1, k + 1], 1), np.stack([k + 1, k + m + 1, k + m + 2], 1)])
    P = P.reshape(-1, 3)
    M = dict(P=P, T=T)
    f_, i = weld(P)
    T2 = i[T]
    ok = (T2[:, 0] != T2[:, 1]) & (T2[:, 1] != T2[:, 2]) & (T2[:, 0] != T2[:, 2])
    T2 = T2[ok]
    P2 = P[f_]
    N = normals(dict(P=P2, T=T2))
    N *= np.sign((N * P2).sum(1))[:, None]
    return P2, T2, N, d.reshape(-1, 3)[f_]


rot = lambda yaw, pit: np.array([[np.cos(yaw), 0, np.sin(yaw)], [0, 1, 0], [-np.sin(yaw), 0, np.cos(yaw)]]) @ np.array(
    [[1, 0, 0], [0, np.cos(pit), np.sin(pit)], [0, -np.sin(pit), np.cos(pit)]]
)


class Scene:
    def __init__(s, W, H, light='noon', turn=0.0, shadow=1536, over=None):
        s.g = GL(W, H, 4)
        s.E = env.make(light, turn, over)
        s.env = s.g.tex(s.E['tex'][..., :3].astype(np.float32), mip=False, wrap='repeat', aniso=1)
        G.glTexParameteri(0x0DE1, 0x2803, 0x812F)
        s.sf = s.g.fbo(shadow, shadow, 0, 0, depthtex=True)
        s.pd = s.g.prog(VSD, FSD)
        s.pde = s.g.prog(VSDE, FSD)
        s.pb = s.g.prog(VSB, FSB)
        s.items = []
        s.pore = pores(s.g)
        s.casts = []

    def add(s, prog, mesh, cast='p', a2c=False, cull=None, **U):
        s.items.append((prog, mesh, U, a2c, cull))
        s.casts.append((mesh, cast, U))

    def shot(s, view, r=0.24, at=None, bg=None, clip=None):
        az, el, d, c, fov = VIEW[view] if isinstance(view, str) else view
        a, e = np.radians(az), np.radians(el)
        eye = np.array([c[0] + np.sin(a) * np.cos(e) * d, c[1] + np.sin(e) * d, c[2] + np.cos(a) * np.cos(e) * d])
        V, P_ = look(eye, c, fov, s.g.W / s.g.H)
        at = at or (0, 1.66, 0.02)
        zr = 0.9
        L = ortho(s.E['S'], at, r, zr)
        g = s.g
        g.target(s.sf)
        G.glColorMask(0, 0, 0, 0)
        for m, k, U in s.casts:
            if k == 'p':
                g.draw(s.pd, m, uL=L)
            elif k == 'e':
                g.draw(s.pde, m, uL=L, **U)
            elif k and k != 'n':
                g.draw(k, m, uL=L, uCam=eye, V=V, P=P_, uSunV=s.E['S'], **U)
        G.glColorMask(1, 1, 1, 1)
        g.target()
        t = np.tan(np.radians(fov) / 2)
        com = dict(
            uPx=2 * t / g.H * 0.8,
            V=V,
            P=P_,
            uCam=eye,
            uL=L,
            uZr=zr,
            uSoft=0.0022 / r / 2,
            uShd=s.sf['d'],
            uEnv=s.env,
            uSunV=s.E['S'],
            uSunC=s.E['sunc'],
            uFill=s.E['fill'],
            uBounce=s.E['bounce'],
            uPore=s.pore,
        )
        g.quad(s.pb, V=V, uT=(t * g.W / g.H, t), uEnv=s.env, uSunV=s.E['S'], uSunC=s.E['sunc'], uFill=s.E['fill'], uBounce=s.E['bounce'])
        for pr, m, U, a2c, cull in s.items:
            g.draw(pr, m, a2c=a2c, cull=cull, **dict(com, **U))
        g.resolve()
        return env.finish(g.read(), s.E)


# ---- hair: ribbons turned to the viewer, each showing a few hairs; seen from the light they are what casts the shadow
RIB = '''in vec3 position; in vec4 aT,aX; uniform float uPx,uWk; void rib(vec3 cam,out vec3 p,out float wa){ vec3 T=normalize(aT.xyz+vec3(1e-6)),v=cam-position; float d=length(v); vec3 s=cross(T,v/d); s*=inversesqrt(max(dot(s,s),1e-6)); float w=aX.x*uWk,m=uPx*d; wa=clamp(w/m,.0,1.); p=position+s*aT.w*max(w,m)*.5; }
'''
VSH = (
    FRAME
    + RIB
    + '''out vec3 W,T,C; out vec4 X; out float s,wa; void main(){ vec3 p; rib(uCam,p,wa); W=p; T=aT.xyz; C=position; X=aX; s=aT.w; gl_Position=P*V*vec4(p,1.); }'''
)
FSH = (
    '#define QH %d\n' % int(os.environ.get('QH', 5))
    + NG['base']
    + NG['hair']
    + env.GLSL
    + SHAD
    + '''in vec3 W,T,C; in vec4 X; in float s,wa; uniform vec3 uCam,uHairC,uHairG; uniform float uHairs,uRough,uGrey,uBackK; out vec4 o;
vec2 hairShadow(vec3 p,float seed){ vec3 q=(uL*vec4(p,1.)).xyz*.5+.5; if(q.x<.01||q.x>.99||q.y<.01||q.y>.99) return vec2(1.); float a=seed*6.2832,t=0.; mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a)); for(int i=0;i<QH;i++){ float f=sqrt((float(i)+.5)/float(QH)),b=float(i)*2.39996; float d=texture(uShd,q.xy+R*(vec2(cos(b),sin(b))*f)*uSoft*1.6).r; t+=exp(-max(0.,(q.z-d)*2.*uZr-.0012)*165.); } return vec2(t/float(QH)); }
void main(){ float e=1.; if(uHairs>1.){ /* a few hairs across the ribbon, each ending in its own place */ float x=(s*.5+.5)*uHairs,i=floor(x),f=fract(x)-.5,h=nh1(vec2(i+X.z*97.,X.z*31.)),h2=nh1(vec2(i*3.1+X.z*41.,7.)),aa=max(fwidth(s)*.5*uHairs,1e-3); float en=.55+.45*h; float wd=.62-.30*smoothstep(en-.30,en,X.y); wd*=step(X.y,en+.01); f+=.22*sin(X.y*5.+h2*6.3); e=n1((wd*.87-abs(f))/max(aa,.12)+.5); e=mix(e,1.,n1(aa*1.5-.45)); } else e=1.-smoothstep(.55,1.,abs(s));
 float al=e*wa*(uHairs>1.?1.-.75*smoothstep(.78,1.,X.y):1.); al=n1(al+(nh1(vec2(X.z*91.7,X.z*13.1))-.5)*.30*step(al,.97)); if(al<.06) discard; float sd=nh1(vec2(X.z*57.3,floor((s*.5+.5)*max(uHairs,1.))+3.)); vec3 V=nz(uCam-W),Tn=nz(T); vec3 c=uHairC*(.70+.65*sd); c=mix(c,uHairG,step(1.-uGrey,nh1(vec2(X.z*13.7,sd)))); float ao=X.w; vec2 sh=hairShadow(W,ign(gl_FragCoord.xy)); float sf=(sd-.5)*.10; vec3 N=nz(V-Tn*dot(V,Tn));
 vec3 r=hairLamp(c,Tn,V,uSunV,uSunC,sh.x,uRough,sf,uBackK*sh.x,ao); vec3 irr=envI(nz(N+vec3(0.,.5,0.)))+uFill*3.14159*.8+uBounce*.4; vec3 R=reflect(-V,nz(N+Tn*sf*2.)); r+=hairAll(c,irr,envR(R,.45),uRough,ao,n1(dot(N,V))*.6+.2); o=vec4(r,al); }'''
)
VSHD = (
    '''uniform mat4 uL; uniform vec3 uSunV; '''
    + RIB
    + 'out float s; void main(){ vec3 T=normalize(aT.xyz+vec3(1e-6)),d=cross(T,uSunV); d*=inversesqrt(max(dot(d,d),1e-6)); gl_Position=uL*vec4(position+d*aT.w*max(aX.x*1.15,.00022)*.5,1.); s=aT.w; }'
)
FSHD = 'in float s; void main(){ }'


def add_hair(s, S, hairs=4.0, color=(0.0105, 0.0080, 0.0065), rough=0.30, grey=0.0, wk=1.0, back=0.8):
    import strands as Q

    tri, P, T, X = Q.ribbon(S)
    m = s.g.mesh(tri, position=P, aT=T, aX=X)
    if not hasattr(s, 'ph'):
        s.ph = s.g.prog(VSH, FSH)
        s.phd = s.g.prog(VSHD, FSHD)
    s.items.append(
        (
            s.ph,
            m,
            dict(uHairs=float(hairs), uHairC=color, uHairG=(0.42, 0.40, 0.37), uGrey=grey, uRough=rough, uWk=wk, uBackK=back),
            True,
            None,
        )
    )
    s.casts.append((m, s.phd, dict(uWk=wk)))
    return len(tri)


FSC = (
    NG['base']
    + NG['cloth']
    + env.GLSL
    + SHAD
    + COT
    + """in vec3 W,N; in vec2 u; in vec4 X; uniform vec3 uCam,uTint; uniform sampler2D uC,uN,uM; uniform float uKind; out vec4 o;
void main(){ vec3 V=nz(uCam-W),Ng=nz(N); float ao=X.x; if(!gl_FrontFacing){ Ng=-Ng; ao=X.y; } vec3 alb=uTint; float r=.82,fz=.35,f0=.04,thin=0.,me=0.; vec3 Ns=Ng; float seed=ign(gl_FragCoord.xy),px=length(fwidth(W));
 if(uKind<.5){ alb=texture(uC,u).rgb; vec3 nt=texture(uN,u).rgb; vec4 m=texture(uM,u); vec2 nm=nt.xy*2.-1.; nm.y=-nm.y; Ns=bumpN(Ng,W,u,nm,1.2); ao*=1.-.55*n1((nt.b-.5)*2.); r=mix(.86,.46,m.b); fz=mix(.22,.02,m.b); f0=.04; if(m.b<.5){ float a=fract((u.x+u.y)*2048./3.2); float k=1.-smoothstep(.0003,.0011,px); Ns=relief(Ns,W,abs(a-.5)*.00022*k,1.); } }
 else if(uKind<1.5){ alb=texture(uC,u).rgb*uTint; vec2 q=u*vec2(560.); float k=1.-smoothstep(.00025,.0010,px); float h=(sin(q.x*3.14159)*sin(q.y*3.14159)*.5+.5); Ns=relief(Ng,W,h*.00009*k,1.); alb*=mix(1.,.86+.26*h,k); if(!gl_FrontFacing) alb=mix(alb,vec3(dot(alb,vec3(.3,.6,.1))),.25)*1.05+.012; r=.74; fz=.42; thin=.22; }
 else if(uKind<2.5){ float a=atan(W.x,W.z+.004)*.165,rib=.0027,k=1.-smoothstep(.0006,.0022,px); float s=abs(fract(a/rib)-.5)*2.,h=sqrt(max(1.-s*s,0.)); Ns=relief(Ng,W,h*.00045*k,1.); float kn=sin(W.y*2400.)*.5+.5; alb=uTint*mix(1.,.80+.24*h,k)*mix(1.,.94+.08*kn,1.-smoothstep(.0002,.0007,px)); r=.88; fz=.5; thin=.10; }
 else if(uKind<4.5){ me=1.; f0=1.; r=uKind<3.5?.24:.20; }
 else if(uKind<5.5){ vec2 g=fract(u*3.6); float l=max(step(.86,g.x),step(.86,g.y)); alb=mix(vec3(.50,.46,.38),vec3(.42,.07,.05),l*.85); float d=nn2(u*9.); alb*=.55+.6*d; alb=mix(alb,vec3(.03,.027,.024),smoothstep(.55,.85,nn2(u*4.+7.))*.8); r=.9; }
 else { r=.34; fz=0.; f0=.045; }
 vec2 sh=closeShadow(W,Ng,seed); vec3 c; float nv=max(dot(Ns,V),.02); vec3 R=reflect(-V,Ns); if(me>.5){ vec3 H=nz(V+uSunV); float a=r*r,nl=n1(dot(Ns,uSunV)); vec3 F=uTint+(1.-uTint)*p5(1.-n1(dot(V,H))); vec2 AB=envAB(r,nv); c=uSunC*F*ggx(n1(dot(Ns,H)),a)*vis(nl,nv,a)*nl*sh.x+envR(R,r)*(uTint*AB.x+AB.y)*mix(.35,1.,ao); }
 else { vec3 irr=envI(Ns)+uBounce*(.5-.42*Ns.y)+uFill*3.14159*(.40+.60*n1(dot(Ns,nz(V+vec3(0.,.35,0.))))); c=clothLamp(alb,Ns,V,uSunV,uSunC,sh.x,r,fz,f0,thin)+clothAll(alb,irr,envR(R,r),nv,r,ao,fz,f0); } o=vec4(c,1.); }"""
)


def hero(s, parts='skin eyes hair front beard brows lashes body', gaze=(0, 0), pore=0.55):
    import stage

    O = HERE + '/out/'
    im = lambda f: pic(O + f)
    Z, S = stage.load()
    g = s.g
    n = 0
    Bd = np.load(O + 'body.npz') if 'body' in parts else None
    HX = Bd['headX'] if Bd else Z['X']
    if Bd:
        pc = g.prog(VSK, FSC)
        ps = g.prog(
            VSK,
            FSK.replace('float inn=step(u.x,.30)*step(.595,u.y);', 'float inn=0.;')
            .replace('vec4 m=texture(uM,u);', 'vec4 m=vec4(0.,0.,.25+.5*texture(uM,u).a,0.);')
            .replace('u*vec2(9.,9.)', 'u*vec2(17.,17.)')
            .replace('u.yx*vec2(21.,21.)', 'u.yx*vec2(38.,38.)'),
        )
        tc = g.tex(im('hero_body_c.png'), srgb=True)
        tn = g.tex(im('hero_body_n.png'))
        tm = g.tex(im('hero_body_m.png'))
        tp = g.tex(im('hero_print.png'), srgb=True, wrap='repeat')
        for k, kd, tint in (
            ('trunk', -1, 0),
            ('vest', 2, (0.60, 0.565, 0.49)),
            ('hems', 6, (0.60, 0.565, 0.49)),
            ('legs', 0, (1, 1, 1)),
            ('boots', 0, (1, 1, 1)),
            ('shirt', 1, (1, 1, 1)),
            ('trim', 1, (1, 1, 1)),
            ('buttons', 7, (0.55, 0.50, 0.42)),
            ('chain', 3, (1.0, 0.71, 0.29)),
            ('kada', 4, (0.62, 0.61, 0.60)),
            ('rag', 5, (1, 1, 1)),
        ):
            a = Bd[k + '.ao']
            q = np.c_[a, a * 0]
            n += len(Bd[k + '.T'])
            if kd < 0:
                q = np.c_[a[:, 0], np.full(len(a), 0.6), a[:, 0] * 0, a[:, 0] * 0]
            m = g.mesh(Bd[k + '.T'], position=Bd[k + '.P'], normal=Bd[k + '.N'], uv=Bd[k + '.uv'], aX=q)
            if kd < 0:
                s.add(ps, m, uC=tc, uN=tn, uM=tm, uPoreK=0.4, uWetK=0.0)
            else:
                s.add(pc, m, uC=tp if kd == 1 else tc, uN=tn, uM=tm, uKind=float({6: 8, 7: 8}.get(kd, kd)), uTint=tint)
    if 'skin' in parts:
        m = g.mesh(Z['wt'], position=Z['P'][Z['wv']], normal=Z['N'][Z['wv']], uv=Z['wuv'], aX=HX[Z['wv']])
        s.add(
            g.prog(VSK, FSK),
            m,
            uC=g.tex(im('hero_head_c.png'), srgb=True),
            uN=g.tex(im('hero_head_n.png')),
            uM=g.tex(im('hero_head_m.png')),
            uPoreK=pore,
            uWetK=0.0,
        )
        n += len(Z['wt'])
    if 'eyes' in parts:
        P0, T0, NE, q = eyeball()
        pe = g.prog(VSE, FSE)
        em = g.mesh(T0, position=P0, normal=NE, aT=np.c_[q, q[:, 0] * 0])
        n += 2 * len(T0)
        for sd in (1, -1):
            s.add(
                pe,
                em,
                cast='e',
                uEyeC=np.array([0.032 * sd, 1.6861, 0.0941]),
                uGaze=rot(*gaze),
                uIris=(0.075, 0.032, 0.013),
                uPup=0.35,
                uSide=float(sd),
                uLidU=Z['fu'],
                uLidL=Z['fl'],
            )
    for k, h in (('hair', 4.0), ('front', 3.0), ('beard', 1.0), ('brows', 1.0), ('lashes', 1.0)):
        if k in parts and k in S:
            n += add_hair(s, S[k], h, rough=0.30 if h > 1 else 0.36)
    return n


if __name__ == '__main__':
    t0 = time.time()
    a = sys.argv[1:] + [None] * 9
    W, H = [int(v) for v in (a[3] or '520x660').split('x')]
    vs = (a[2] or 'front,q,side,back').split(',')
    s = Scene(W, H, a[1] or 'noon', float(a[4] or 0))
    n = hero(s, a[5] or 'skin eyes hair front beard brows lashes body')
    big = lambda v: (
        dict(r=1.02, at=(0, 0.92, 0)) if v in ('full', 'back4') else dict(r=0.62, at=(0, 1.42, 0)) if v in ('bust', 'back3') else {}
    )
    save(np.concatenate([s.shot(v, **big(v)) for v in vs], 1), a[0])
    print(
        '%d thousand triangles, %.1f s of work, %.0f s, %d MB'
        % (n // 1000, time.process_time(), time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024)
    )
