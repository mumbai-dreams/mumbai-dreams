/* ============================================================
   13ba  LIGHT ON PEOPLE SEEN FROM CLOSE UP: skin, eyes, hair and cloth. Plain GLSL functions, used by 13bb_near.js and by the small
         renderer people/near/look.py, which reads this very text. Nothing here may divide by zero, take a root or a power of something negative, or normalise nothing
   ============================================================ */
const NG = {};
NG.base = /* glsl */ `
float n1(float x){ return clamp(x,0.,1.); }
vec3 nz(vec3 v){ return v*inversesqrt(max(dot(v,v),1e-10)); }
float ggx(float nh,float a){ float a2=a*a,d=nh*nh*(a2-1.)+1.; return a2/(3.14159*max(d*d,1e-7)); }
float vis(float nl,float nv,float a){ return .5/max(mix(2.*nl*nv,nl+nv,a),1e-3); }
float p5(float x){ x=n1(x); float y=x*x; return y*y*x; }
/* what a rough surface sends back from the light all round it */
vec2 envAB(float r,float nv){ vec4 q=r*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04); float a=min(q.x*q.x,exp2(-9.28*n1(nv)))*q.x+q.y; return vec2(-1.04,1.04)*a+q.zw; }
float specShade(float nv,float ao,float r){ return n1(pow(max(n1(nv)+ao,1e-3),exp2(-16.*r-1.))-1.+ao); }
/* no two points alike without a picture */
float nh1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float nn2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(nh1(i),nh1(i+vec2(1.,0.)),f.x),mix(nh1(i+vec2(0.,1.)),nh1(i+vec2(1.,1.)),f.x),f.y); }
/* a small relief from its height and the way that grows on the screen: turns a normal without needing picture directions */
vec3 relief(vec3 N,vec3 P,float h,float k){ vec3 sx=dFdx(P),sy=dFdy(P),r1=cross(sy,N),r2=cross(N,sx); float d=dot(sx,r1); vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2)*k/max(abs(d),1e-14); return nz(N-g*min(1.,1.2/max(length(g),1e-3))); }
`;
NG.skin = /* glsl */ `
#ifndef SKYK
#define SKYK 1.5
#endif
/* light goes into skin and comes out again a little beside: every colour wraps round the edge of the shade by itself, red the furthest, and more where the bone is sharply bent */
vec3 wrapSkin(vec3 nl,float bend){ vec3 w=vec3(.38,.165,.095)*bend,x=clamp((nl+w)/(1.+w),vec3(1e-4),vec3(1.)); return pow(x,1.+w)*(2.+w)/(2.*(1.+w)); }
/* the same in the soft edge of a cast shadow */
vec3 shadeSkin(float s){ s=clamp(s,1e-4,1.); return vec3(pow(s,.62),pow(s,.94),pow(s,1.10)); }
/* through an ear, a nostril, a finger: mm = how much flesh the light has to cross */
vec3 throughSkin(float mm){ float d=-mm*mm; return vec3(.233,.455,.649)*exp(d/.0064)+vec3(.1,.336,.344)*exp(d/.0484)+vec3(.118,.198,0.)*exp(d/.187)+vec3(.113,.007,.007)*exp(d/.567)+vec3(.358,.004,0.)*exp(d/1.99)+vec3(.078,0.,0.)*exp(d/7.41); }
/* one lamp on skin. Ns fine relief, Nd soft relief (what lies deeper blurs), r broad gloss, wet 0..1 a film of sweat, rain or spit over it */
vec3 skinLamp(vec3 alb,vec3 Ns,vec3 Nd,vec3 V,vec3 L,vec3 col,float sh,float bend,float r,float gloss,float wet,float hol,vec3 thru){
 float ns=dot(Ns,L),nd=dot(Nd,L); vec3 nl=vec3(mix(nd,ns,.25),mix(nd,ns,.55),mix(nd,ns,.80)); vec3 H=nz(V+L); float vh=n1(dot(V,H)),nh=n1(dot(Ns,H)),nv=max(dot(Ns,V),.02),nlc=n1(ns);
 float F=.028+.972*p5(1.-vh); vec3 dif=alb*(wrapSkin(nl,bend)*shadeSkin(sh)*(1.-F)+thru)*.31831;
 float a1=r*r,a2=max(.040,r*r*.42); float s=(ggx(nh,a1)*vis(nlc,nv,a1)*.80+ggx(nh,a2)*vis(nlc,nv,a2)*.20*gloss)*F; if(wet>.01){ float a3=.022+.02*(1.-wet); s+=wet*ggx(nh,a3)*vis(nlc,nv,a3)*(.022+.978*p5(1.-vh)); }
 return col*(dif+vec3(s*nlc*sh*hol)); }
/* light from all round. irr = what arrives (soft normal), rad = the mirrored surroundings at roughness r */
vec3 skinAll(vec3 alb,vec3 irr,vec3 rad,float nv,float r,float ao,float hol,float gloss,float wet){ /* what is hollow gets light from the skin beside it, red the most. SKYK: where only the bare sky is known, its light on a face counts half as much again, for what walls and street would throw back; with the mirror picture of the street that is in it already, and hollows may be darker */ irr*=SKYK; vec3 a3=pow(vec3(clamp(ao,1e-3,1.)),mix(vec3(1.05,1.16,1.20),vec3(.72,.86,.92),clamp(SKYK*2.-2.,0.,1.))); vec2 AB=envAB(r,nv); float so=specShade(nv,ao,r)*hol; return alb*irr*a3*.31831+rad*(.028*AB.x+AB.y)*so*mix(1.,1.7,wet)*(.75+.35*gloss)+irr*a3*alb*(.035*p5(1.-nv)); }
`;
NG.eye = /* glsl */ `
/* An eye. q = the point on the ball in the eye's own frame (z looks out of the pupil, x to his left, y up), unit length; v = towards the viewer in the same frame; look = colour of the iris; pup 0..1 how wide the pupil is.
   Gives colour; gl = how much of it lies under the clear cornea (0 white, 1 iris) */
vec3 eyeCol(vec3 q,vec3 v,vec3 look,float pup,float seed,float red,out float gl){
 const float R=18.,IR=5.95; vec2 p=q.xy*R; float r=length(p); /* the iris lies 3 mm behind the clear cap: what is seen of it moves against the rim when you look from the side */
 vec3 n=nz(vec3(q.xy*1.55,q.z)),vr=-v,t=refract(vr,n,.75); float dz=2.6*n1(1.-r/7.2); vec2 pi=p+t.xy/max(-t.z,.25)*dz; float ri=length(pi),a=atan(pi.y,pi.x+1e-6); gl=1.-smoothstep(IR-.55,IR+.30,r);
 float pr=mix(1.35,2.9,pup),k=n1((ri-pr)/(IR-pr)); /* threads that run outwards, a crumpled collar round the pupil */
 float th=nn2(vec2(a*13.+seed,k*2.2))*.55+nn2(vec2(a*31.-seed,k*3.4))*.45,cr=smoothstep(.10,.24,k)*(1.-smoothstep(.30,.42,k)),pit=smoothstep(.62,.80,nn2(vec2(a*6.+seed*3.,k*5.)));
 vec3 c=look*(.55+1.05*th)*(1.+.55*cr); c=mix(c,c*vec3(1.5,1.05,.55),(1.-smoothstep(.05,.45,k))*.55); c*=1.-.45*pit*smoothstep(.2,.5,k); c*=mix(1.,.30,smoothstep(.72,1.,k)); c*=smoothstep(-.02,.06,(ri-pr)/IR+.02); c+=look*.35*n1(-t.x*p.x*.03-t.y*p.y*.03+.2)*(1.-smoothstep(.55,1.,k));
 /* the white: never white. Yellowish towards the corners, pink at the edges, fine veins */
 float cor=smoothstep(.30,.62,abs(q.x)); vec3 w=mix(vec3(.60,.545,.49),vec3(.50,.36,.29),cor*(.6+.4*red)); vec2 vp=vec2(atan(q.y,q.x*sign(q.x)+1e-4)*5.,r*.42)+seed; float vn=abs(nn2(vp*vec2(2.6,.9)+nn2(vp*2.3)*1.2)-.5),vein=(1.-smoothstep(.0,.055,vn))*smoothstep(6.4,10.5,r); w=mix(w,vec3(.46,.13,.085),vein*(.16+.42*red)); w*=.75+.25*smoothstep(5.6,7.8,r);
 return mix(w,c,1.-smoothstep(IR-.45,IR+.55,r)); }
/* what the lids take from the light on the ball: yu, yl = height of their edges over this point, in millimetres */
float lidShade(float yu,float yl){ return (.20+.80*smoothstep(-.4,4.6,yu))*(.62+.38*smoothstep(-.2,1.6,yl)); }
vec3 eyeLamp(vec3 c,vec3 N,vec3 Nc,vec3 V,vec3 L,vec3 col,float sh,float lid,float gl){ float nl=dot(N,L); /* the clear cap throws light onto the far side of the iris */ float d=mix(n1((nl+.22)/1.22),n1(dot(nz(N-.55*(L-N*nl)),L)),gl*.6); vec3 H=nz(V+L); float nh=n1(dot(Nc,H)),vh=n1(dot(V,H)),nv=max(dot(Nc,V),.02),nc=n1(dot(Nc,L)),a=mix(.055,.020,gl); float s=ggx(nh,a)*vis(nc,nv,a)*(.026+.974*p5(1.-vh))*nc; return col*(c*d*sh*lid*.31831+vec3(min(s,60.)*sh)); }
`;
NG.hair = /* glsl */ `
float hg(float b,float x){ return exp(-.5*x*x/(b*b))/(2.50663*b); }
/* One lamp on hair (after Marschner; the short forms are Karis'). T = along the hair, rough .2 wet .. .5 dull, sf = a shift of its own for every strand, back = how much light may come through from behind */
vec3 hairLamp(vec3 alb,vec3 T,vec3 V,vec3 L,vec3 col,float sh,float r,float sf,float back,float ao){
 float vl=clamp(dot(V,L),-1.,1.),st=clamp(dot(T,L),-1.,1.),sv=clamp(dot(T,V),-1.,1.),cd=max(cos(.5*abs(asin(sv*.999)-asin(st*.999))),.05); vec3 Lp=L-st*T,Vp=V-sv*T; float cp=clamp(dot(Lp,Vp)*inversesqrt(max(dot(Lp,Lp)*dot(Vp,Vp),1e-6)),-1.,1.),ch=sqrt(n1(.5+.5*cp));
 float b=max(r*r,.02),x=st+sv,A=.035; vec3 s=vec3(0.); float f=.0465+.9535*p5(1.-sqrt(n1(.5+.5*vl)));
 s+=hg(b*1.414*max(ch,.10),x-(-2.*A+sf))*.25*ch*f; /* first, white: from the skin of the hair */
 { float np=1.19/cd+.36*cd,ia=1./np,h=ch*(1.+ia*(.6-.8*cp)),q=n1(1.-h*h),f2=.0465+.9535*p5(1.-cd*sqrt(q)),fp=(1.-f2)*(1.-f2); vec3 tp=pow(max(alb,vec3(1e-4)),vec3(.5*sqrt(n1(1.-h*h*ia*ia))/cd)); s+=hg(b*.5,x-(A+sf))*exp(-3.65*cp-3.98)*fp*tp*back; } /* second: straight through, seen against the light */
 { float f3=.0465+.9535*p5(1.-cd*.5),fp=(1.-f3)*(1.-f3)*f3; vec3 tp=pow(max(alb,vec3(1e-4)),vec3(.8/cd)); s+=hg(b*2.,x-(4.*A+sf))*exp(17.*cp-16.78)*fp*tp; } /* third, coloured: once round inside */
 vec3 fn=nz(V-T*sv); float d=n1((dot(fn,L)+1.)*.25); s+=sqrt(max(alb,vec3(0.)))*alb*d*.45*ao; return col*s*sh*(.35+.65*ao); }
vec3 hairAll(vec3 alb,vec3 irr,vec3 rad,float r,float ao,float nv){ return ao*(sqrt(max(alb,vec3(0.)))*alb*irr*.45+rad*(.125+.16*p5(1.-nv))*(.30+.70*ao)+alb*irr*.36); }
`;
NG.cloth = /* glsl */ `
/* one lamp on cloth: fz = fuzz standing off the threads, which catches light at the edge, thin = how much shines through from behind */
vec3 clothLamp(vec3 alb,vec3 N,vec3 V,vec3 L,vec3 col,float sh,float r,float fz,float f0,float thin){ float nl=dot(N,L),nlc=n1(nl),nv=max(dot(N,V),.02); vec3 H=nz(V+L); float nh=n1(dot(N,H)),a=r*r,vh=n1(dot(V,H)); float s=ggx(nh,a)*vis(nlc,nv,a)*(f0+(1.-f0)*p5(1.-vh)); float sn=sqrt(n1(1.-nh*nh)),D=(2.+1./.35)*pow(max(sn,1e-3),1./.35)*.159155,vs=.25/max(nlc+nv-nlc*nv,1e-2);
 return col*(alb*.31831*(n1((nl+.10)/1.10)*sh+thin*n1(-nl)*.55*sh)+(vec3(s)+(alb*.55+.10)*fz*D*vs)*nlc*sh); }
vec3 clothAll(vec3 alb,vec3 irr,vec3 rad,float nv,float r,float ao,float fz,float f0){ vec2 AB=envAB(r,nv); return alb*irr*ao*.31831+rad*(f0*AB.x+AB.y*.6)*specShade(nv,ao,r)+irr*ao*(alb*.5+.06)*fz*.31831*p5(1.-nv)*1.6; }
`;
/* pores and the fine net of lines between them: one small picture that repeats, worked out by the graphics card while loading. r g = slope, b = hollow */
NG.pores = /* glsl */ `
vec2 ph2(vec2 p,float w){ p=mod(p,w); return vec2(fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453),fract(sin(dot(p,vec2(269.5,183.3)))*43758.5453)); }
float porH(vec2 u){ float h=0.; for(int o=0;o<2;o++){ float w=o==0?26.:58.,d1=9.,d2=9.; vec2 p=u*w,i=floor(p),f=fract(p); float g=0.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 e=vec2(float(x),float(y)),q=ph2(i+e,w); float d=length(e+q-f); if(d<d1){ d2=d1; d1=d; g=q.x; } else d2=min(d2,d); } h+=(o==0?1.:.45)*(-exp(-d1*d1*(16.+20.*g))*(.45+.8*g)-.55*exp(-(d2-d1)*(d2-d1)*90.)); } return h; }
`;
