/* ============================================================
   10h  ROOM LIGHT. A shop is lit by its own tubes and by the day that falls in through the opening, so it has a shader of its own:
        two strips of lamp with true fall-off and glare, daylight from the doorway, a patch of sun on the floor when the street lets it in,
        darkness in the corners, and shiny things that mirror this very room instead of the open sky.
        Every room is one mesh; what differs from room to room travels with it as six constant numbers of four parts
   ============================================================ */
/* the numbers: iA width, height, depth, chance | iB, iC lamps: x, y, z, half length (+ along x, - along z) | iD lamp colour, strength
   iE opening: half width, height, how high the houses opposite stand (tangent), 1 = shelves round the walls, 0 = bare walls (for mirrors) | iF two fans: x, z, x, z */
const RM = { u: null, lv: 2 };
function makeRoomMat() {
  const TV = [0, 1, 2, 3].map(i => GT.C['tv' + i]);
  RM.u = Object.assign({}, GU, {
    uGoods: { value: GT.tex },
    uDay: { value: new C3(0.3, 0.3, 0.3) },
    uOut: { value: new C3(0.5, 0.5, 0.5) },
    uHour: { value: 12 },
    uTv: { value: TV.map(c => new THREE.Vector4(c.u0, c.v0, c.u1, c.v1)) },
    uTvL: { value: TV.map(c => c.l) },
    uIn: { value: 1 },
  });
  MAT.room = new THREE.ShaderMaterial({
    uniforms: RM.u,
    glslVersion: null,
    vertexShader: `attribute vec4 aCol,aSrf,aLit,iA,iB,iC,iD,iE,iF; uniform float uTime; uniform vec3 uSun; varying vec3 vWPos,vP,vNl; varying vec2 vUv2; varying vec3 vCol; varying vec3 vLi; flat varying vec4 vSf,vA,vB,vC,vD,vE; flat varying vec3 vS,vCam;
void main(){ vec3 p=position,n=normal; float sp=floor(aLit.w*255.+.5); if(sp>.5){ vec2 c=sp<1.5?iF.xy:iF.zw; float a=-uTime*(9.+4.*iA.w)*(sp<1.5?1.:.8),s=sin(a),k=cos(a); p.xz-=c; p.xz=vec2(p.x*k+p.z*s,p.z*k-p.x*s)+c; n.xz=vec2(n.x*k+n.z*s,n.z*k-n.x*s); }
 vP=p; vNl=n; vUv2=uv; vCol=aCol.rgb*aCol.rgb*1.6256; vSf=aSrf; vLi=vec3(aLit.x,aLit.y*1.275,aLit.z); vA=iA; vB=iB; vC=iC; vD=iD; vE=iE; mat3 m=mat3(modelMatrix); vS=uSun*m; vCam=(cameraPosition-modelMatrix[3].xyz)*m; vec4 w=modelMatrix*vec4(p,1.); vWPos=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `precision highp float; precision highp sampler2DArray; uniform highp sampler2DArray uKitA,uKitN,uGoods; uniform vec3 uDay,uOut; uniform float uHour,uIn; uniform vec4 uTv[4]; uniform float uTvL[4]; ${GLSL_SHARED} ${COTAN}
varying vec3 vP,vNl; varying vec2 vUv2; varying vec3 vCol; varying vec3 vLi; flat varying vec4 vSf,vA,vB,vC,vD,vE; flat varying vec3 vS,vCam;
/* nearest point of a strip of lamp to p */
vec3 onLamp(vec4 L,vec3 p){ vec3 c=L.xyz; float h=abs(L.w); if(L.w>0.) c.x+=clamp(p.x-c.x,-h,h); else c.z+=clamp(p.z-c.z,-h,h); return c; }
/* what a shiny thing at p sees in direction r: this room, drawn in broad strokes */
float glare(vec4 L,vec3 p,vec3 r,float ro){ vec3 a=L.xyz,d=L.w>0.?vec3(L.w,0.,0.):vec3(0.,0.,L.w); vec3 l=a-p; float dd=dot(d,d),rd=dot(r,d),t=clamp((dot(r,l)*rd-dot(l,d))/(dd-rd*rd+1e-4),-1.,1.); l+=d*t; vec3 e=dot(l,r)*r-l; float D=length(l),w=.022+ro*ro*D*.9; return (1.-smoothstep(w*.35,w*1.6,length(e)))*step(0.,dot(l,r))*step(.001,abs(L.w))/(1.+ro*ro*46.); }
vec3 seen(vec3 p,vec3 r,float ro,vec3 lc){ float hx=vA.x*.5; vec3 iv=1./mix(vec3(1e-4),r,step(vec3(1e-4),abs(r))); float tx=((r.x>0.?hx:-hx)-p.x)*iv.x,ty=((r.y>0.?vA.y:0.)-p.y)*iv.y,tz=((r.z>0.?0.:-vA.z)-p.z)*iv.z,t=max(0.,min(tx,min(ty,tz))); vec3 q=p+r*t,c;
 if(tz<=min(tx,ty)&&r.z>0.&&abs(q.x)<vE.x&&q.y<vE.y) c=mix(uOut*.55,uOut*1.25,smoothstep(.6,2.4,q.y));
 else if(ty<=tx&&ty<=tz&&r.y>0.) c=lc*.34; else if(ty<=tx&&ty<=tz) c=lc*mix(.24,.13,vE.w);
 else { vec2 g=tx<tz?q.zy:q.xy; vec3 n=textureLod(uNoise,vec2(g.x*1.3,floor(g.y*2.9)*.37)+vA.w,1.+ro*4.).rgb,m=textureLod(uNoise,vec2(g.x*.21,floor(g.y*2.9)*.13)+vA.w*3.,1.).rgb; c=lc*mix(vec3(.60,.58,.53)*(.82+.36*m.r)*(q.y<1.05?vec3(.70,.68,.63):vec3(1.)),.10+.42*mix(n,m,.4)*step(.12,fract(g.y*2.9)),vE.w)*(.5+.5*smoothstep(0.,1.6,q.y)); }
 return c+lc*7.*(glare(vB,p,r,ro)+glare(vC,p,r,ro)); }
void main(){ float ly=floor(vSf.x*255.+.5),ro=vSf.y,me=vSf.z,em=vSf.w,jit=vLi.y; vec3 V=vP-vCam; float dist=max(length(V),1e-3); V/=dist; float nl_=length(vNl); vec3 N=nl_>1e-3?vNl/nl_:-V; /* Apple's compiler forgives no zero vector, no 0/0, no power of a negative number, no smoothstep backwards */ vec2 dx=dFdx(vUv2),dy=dFdy(vUv2); vec3 alb=vCol,ad=vec3(0.); vec3 lc=vD.rgb*vD.w*uIn; float mir=0.;
 if(ly<58.5){ vec4 a=textureGrad(uKitA,vec3(vUv2,ly),dx,dy),n=textureGrad(uKitN,vec3(vUv2,ly),dx,dy); float ow=${typeof K.cotton === 'number' ? 'n.a*max(step(17.5,ly),step(10.5,ly)*step(ly,11.5))' : '0.'}; /* wood: the picture gives the grain, the paint gives the colour */ if(abs(ly-${K.wood}.)<.5){ vec3 m_=textureLod(uKitA,vec3(.5,.5,ly),9.).rgb; a.rgb=mix(vec3(1.),a.rgb/max(m_,vec3(.003)),.70); } alb=a.rgb*mix(vCol,vec3(1.),ow)*(.5+.5*a.a); ro=clamp(n.b*ro*2.,.03,1.); if(ly==4.) me=max(me,n.a); else me*=1.-ow*.85; N=bumpN(N,vP,vUv2,n.xy*2.-1.,1.); if(ly<.5&&ro>.5){ /* emulsion paint on a wall or a board: rolled by hand, a little uneven, handled where hands reach */ vec2 q=abs(N.x)>.6?vP.zy:abs(N.y)>.6?vP.xz:vP.xy; vec4 a1=texture2D(uNoise,q*.21+vA.w),a2=texture2D(uNoise,q*1.7+vA.w*3.); alb*=.90+.15*a1.r+.06*a2.g; alb=mix(alb,alb*vec3(.80,.74,.64),smoothstep(.55,.85,a1.g*.6+a2.b*.4)*(1.-smoothstep(.2,1.9,vP.y))*.8); } }
 else if(ly>63.5){ vec4 t=textureGrad(uGoods,vec3(vUv2,ly-64.),dx,dy); alb=vCol*(1.-t.a)+t.rgb*jit; if(ro<.32&&dist<5.){ /* the crinkle of thin plastic */ vec4 k=texture2D(uNoise,vP.xy*3.1+vP.z*1.7),j=texture2D(uNoise,vP.yx*7.3+vP.z); N=normalize(N+vec3(k.r-k.g,j.r-j.g,k.b-j.b)*.55*(1.-smoothstep(2.5,5.,dist))); } }
 else if(ly>60.5&&ly<61.5){ /* television: cuts from picture to picture, a slow drift, a flicker */ float k=floor(vUv2.x/2.); vec2 u=vec2(vUv2.x-k*2.,vUv2.y); float s=uTime/(6.+k)+k*1.7+vA.w*9.,q=floor(s); int c=clamp(int(mod(q*1.7+k,4.)),0,3); float z=.86+.08*sin(q*3.)+.05*fract(s); u=.5+(u-.5)*z+vec2(.05*sin(uTime*.31+q),.02*sin(uTime*.23)); vec4 T=uTv[c]; vec3 t=textureLod(uGoods,vec3(mix(T.x,T.z,u.x),mix(T.y,T.w,u.y),uTvL[c]),clamp(.5*log2(max(max(dot(dx,dx),dot(dy,dy))*36000.,1e-6)),0.,4.)).rgb; ad=t*(1.05+.10*sin(uTime*7.+k*5.))*step(.03,fract(s)); alb=vec3(.015); ro=.12; }
 else if(ly>61.5&&ly<62.5){ /* a computer at work */ vec2 u=vUv2; vec3 t=mix(vec3(.05,.16,.34),vec3(.08,.30,.42),u.y); vec2 w=u-vec2(.08,.12); if(w.x>0.&&w.x<.62&&w.y>0.&&w.y<.76){ t=vec3(.80,.83,.85); if(w.y>.69) t=vec3(.10,.22,.44); else { float r=floor(w.y*22.),l=h21(vec2(r,floor(vA.w*50.))); if(fract(w.y*22.)<.42&&w.x>.04&&w.x<.08+l*.48) t=vec3(.18,.20,.24); } } else if(u.x>.74&&u.y>.2&&u.y<.8) t=mix(vec3(.75,.45,.15),vec3(.12,.5,.4),step(.5,u.y)); if(u.y<.05) t=vec3(.03,.04,.06); ad=t*.75; alb=vec3(.02); ro=.2; }
 else if(ly>59.5&&ly<60.5){ /* a dial that tells the time */ vec2 q=vUv2*2.-1.; float r=length(q),a=atan(q.x,r<1e-4?1.:q.y)/6.2831853; float w=max(fwidth(r)*1.2,1e-4); alb=vCol*vec3(.92,.90,.84); float t12=abs(fract(a*12.+.5)-.5)/12.*6.283*r; alb*=1.-.85*step(.80,r)*step(r,.95)*(1.-smoothstep(.018,.018+w,t12)); float h=fract(uHour/12.),m=fract(uHour); vec2 dh=vec2(sin(h*6.2831853),cos(h*6.2831853)),dm=vec2(sin(m*6.2831853),cos(m*6.2831853)); float sH=length(q-dh*clamp(dot(q,dh),-.08,.48)),sM=length(q-dm*clamp(dot(q,dm),-.10,.76)); alb*=1.-.92*(1.-smoothstep(.040,.040+w,sH)); alb*=1.-.92*(1.-smoothstep(.026,.026+w,sM)); alb*=1.-.6*step(.965,r); ro=.12; }
 else if(ly>58.5){ mir=1.; alb=vec3(.02); ro=.03; }
 if(!gl_FrontFacing) N=-N;
 /* ---- the lamps ---- */ vec3 E=vec3(0.),S=vec3(0.); float a2=max(ro*ro,.0016); a2*=a2; vec3 F0=mix(vec3(.04),alb,me); float nv=max(dot(N,-V),.03);
 for(int i=0;i<2;i++){ vec4 L=i==0?vB:vC; if(L.w==0.) continue; vec3 d=onLamp(L,vP)-vP; float r2=dot(d,d); vec3 l=d*inversesqrt(r2+1e-5); float nl=dot(N,l),f=1./(r2+.42); E+=lc*f*(max(nl,0.)*1.75+.26*(1.+nl)); if(nl>0.&&me+(1.-ro)>.25){ vec3 h=l-V; h/=max(length(h),1e-4); float nh=clamp(dot(N,h),0.,1.),q=max(nh*nh*(a2-1.)+1.,1e-5); S+=lc*f*nl*min(a2/(3.14159*q*q),40.)*.55; } }
 /* light thrown about by the walls: a little from everywhere, more towards the lamps */ vec3 amb=lc*(.105+.03*N.y);
 /* ---- the day in the doorway ---- */ vec3 o=vec3(clamp(vP.x,-vE.x*.6,vE.x*.6),clamp(vP.y,.5,vE.y*.7),0.)-vP; float o2=dot(o,o),A=vE.x*2.*vE.y; o*=inversesqrt(o2+1e-4); float dl=max(dot(N,o)*.72+.28,0.)*clamp(o.z*1.1+.12,0.,1.)*A/(3.1416*o2+A*.62); E+=uDay*dl*1.25; amb+=uDay*(.030+.07*exp(vP.z*.55));
 float lit=0.; if(vS.z>.02&&vP.z<-.01){ /* the sun itself, cut out by the opening and by the houses across the street */ float t=-vP.z/vS.z; vec2 h=vP.xy+vS.xy*t; float s=.015+.012*t,m=(1.-smoothstep(vE.x-s*2.,vE.x,abs(h.x)))*(1.-smoothstep(vE.y-.35-s*2.,vE.y-.35,h.y))*step(0.,h.y),el=vS.y/vS.z; m*=smoothstep(vE.z-.10,vE.z+.10,el); lit=m; E+=uSunCol*m*max(dot(N,vS),0.); }
 /* ---- corners are dark ---- */ vec3 w_=vec3(vA.x*.5-abs(vP.x),min(vP.y,vA.y-vP.y),min(vP.z+vA.z,1.2)); vec3 k_=1.-.42*exp(-max(w_,0.)*6.)*(1.-abs(N)); float ao=vLi.x*k_.x*k_.y*k_.z; E+=vec3(.86,.95,1.)*vLi.z*1.5*uIn;
 vec3 c=alb*(1.-me)*(E*ao+amb*ao*ao); /* ---- shine ---- */ vec3 R=reflect(V,N); float g=1.-ro; vec3 F=F0+(max(vec3(g*g),F0)-F0)*pow(clamp(1.-nv,0.,1.),5.); if(g>.18||me>.3||mir>.5){ vec3 q=seen(vP,R,ro,lc); if(mir>.5) c=q*vec3(.90,.94,.93); else c+=q*F*mix(.35,1.,g)*mix(ao,1.,.3); } c+=S*F*ao; c+=ad*mix(.75,1.15,uIn*.5)+(ly>63.5?alb*em*1.9:ly>58.5?vec3(0.):vCol*em*4.2)*uIn; /* a lit print shines in its own colours */
 gl_FragColor=vec4(applyHaze(min(max(c,vec3(0.)),vec3(3e4)),vWPos),1.); }`,
  });
  /* glass: only what it mirrors and the green of its edge. One draw for every pane in every shop */
  MAT.pane = new THREE.ShaderMaterial({
    uniforms: RM.u,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec4 iP,iQ,iR; varying vec3 vWPos,vNw; varying vec2 vQ; flat varying vec4 vI; void main(){ /* iP centre + kind, iQ half width, half height, yaw, tilt */ float s=sin(iQ.z),c=cos(iQ.z),t=sin(iQ.w),k=cos(iQ.w); vec3 r=vec3(c,0.,-s),n0=vec3(s,0.,c),u=vec3(0.,k,0.)-n0*t,n=n0*k+vec3(0.,t,0.); vWPos=iP.xyz+r*position.x*iQ.x+u*position.y*iQ.y; vNw=n; vQ=position.xy*iQ.xy; vI=vec4(iQ.xy,iP.w,iR.x); gl_Position=projectionMatrix*viewMatrix*vec4(vWPos,1.); }`,
    fragmentShader: `precision highp float; uniform vec3 uDay,uOut; uniform float uIn; ${GLSL_SHARED} varying vec3 vNw; varying vec2 vQ; flat varying vec4 vI; void main(){ vec3 V=vWPos-cameraPosition,N=vNw; V/=max(length(V),1e-3); if(dot(V,N)>0.) N=-N; float nv=max(dot(-V,N),.02),F=.05+.95*pow(clamp(1.-nv,0.,1.),5.); vec3 r=reflect(V,N); vec3 lc=vec3(.95,.97,1.)*uIn; vec3 c=mix(lc*.16,lc*.62,smoothstep(-.1,.75,r.y)); float s=abs(dot(r.xz/max(length(r.xz),1e-3),vec2(.6,.8))); c+=lc*4.5*(1.-smoothstep(.008,.030,abs(fract(r.y*1.4+s*.35+vI.w)-.62)))*step(.12,r.y); c=mix(c,uOut,.35*(1.-smoothstep(-.3,.2,r.y))); vec2 e=vI.xy-abs(vQ); float ed=1.-smoothstep(.002,.007,min(e.x,e.y)); vec4 n=texture2D(uNoise,vWPos.xy*.9+vWPos.z); c*=.85+.3*n.r; float a=F*.55+.015+.02*smoothstep(.55,.8,n.g); vec3 o=c*F; o=mix(o,vec3(.34,.56,.50)*lc*.8,ed*.75); a=mix(a,.7,ed*.8); gl_FragColor=vec4(applyHaze(o,vWPos)*min(1.,a*30.),a); }`,
  });
}
/* once a frame: how much day there is, and how far the lamps matter against it */
function roomLight() {
  if (!RM.u) return;
  const p = TODCUR,
    U = RM.u,
    s = p.sunI * sat((p.sunEl + 1) / 12),
    g = GU.uBnc.value;
  U.uDay.value.setRGB(
    p.horO.r * 0.3 + p.mid.r * 0.3 + g.r * 0.8 + p.sun.r * s * 0.035,
    p.horO.g * 0.3 + p.mid.g * 0.28 + g.g * 0.8 + p.sun.g * s * 0.035,
    p.horO.b * 0.24 + p.mid.b * 0.2 + g.b * 0.8 + p.sun.b * s * 0.035,
  );
  U.uOut.value.setRGB(
    p.horO.r * 0.55 + g.r * 1.5 + p.lampK * 0.16 + 0.01,
    p.horO.g * 0.55 + g.g * 1.5 + p.lampK * 0.1 + 0.01,
    p.horO.b * 0.55 + g.b * 1.5 + p.lampK * 0.05 + 0.012,
  );
  U.uIn.value = lerp(1.0, 0.74, sat((p.exp - 0.8) / 0.8));
  U.uHour.value = DAY.h;
}
