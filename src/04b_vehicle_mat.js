/* ============================================================
   04b  VEHICLE MATERIALS: bodywork, trim, lamps and glass, plus the plain material for small things people carry.
        Every part shows a sheet of the texture array (04c); dirt, rust, rain and damage (12c) are laid over it here. Called from makeMaterials()
   ============================================================ */
const DMGT = { value: null },
  VDIG = { value: new THREE.Vector4() },
  DMG_W = 32,
  DMG_ROWS = 128; /* one row per damaged vehicle: 8 blows x 2, then flags, hinges and panes. Written by 12c */
/* vertex side: dents. Every blow pushes the metal along its force; behind it the panel folds like paper; hinged parts swing, lost parts vanish */
const VDMG = /* glsl */ `
uniform highp sampler2D uDmg;
vec4 dmT(int r,int i){ return texelFetch(uDmg,ivec2(i,r),0); }
vec3 dmPush(int r,vec3 p,vec3 n,float soft,out vec2 w){ /* skin and lining fold the same way: always outwards */ vec3 s=vec3(0.),no=n*(dot(n,vec3(p.x,p.y-.75,p.z*.35))<0.?-1.:1.); w=vec2(0.); for(int i=0;i<8;i++){ vec4 b=dmT(r,i*2+1); if(b.w<=0.) break; vec4 a=dmT(r,i*2); vec3 q=p-a.xyz; float R=max(abs(a.w),.02),al=dot(q,b.xyz),la=length(q-b.xyz*al),L=1.-smoothstep(R*(a.w<0.?.60:.18),R,la); if(L<=0.) continue; float D=max(b.w*2.1,.16),C=al<0.?1.:max(0.,1.-al/D),k=L*C; s+=b.xyz*b.w*k; float cr=min(b.w,.30)*k*smoothstep(.03,.16,b.w)*soft; s+=(sin(p.yzx*vec3(19.,23.,17.)+p.zxy*vec3(11.,9.,14.)+float(i)*2.3)*.10+sin(p.zxy*vec3(47.,41.,43.)+p.yzx*23.)*.045)*cr; s+=no*(abs(sin(al*21.+la*4.+float(i)*1.7))-.35)*.20*cr; w.x=max(w.x,k*min(1.,b.w*9.)); w.y=max(w.y,(1.-smoothstep(R*.1,R*(a.w<0.?.92:.70),la))*(al<0.?1.:max(0.,1.-al/(D*(a.w<0.?.38:.8))))*min(1.,.22+b.w*6.)); } return s; }
vec3 dmHinge(vec3 v,vec4 h,int ax){ float c=cos(h.x),s=sin(h.x); return ax==0?vec3(v.x,c*v.y-s*v.z,s*v.y+c*v.z):ax==1?vec3(c*v.x+s*v.z,v.y,-s*v.x+c*v.z):vec3(c*v.x-s*v.y,s*v.x+c*v.y,v.z); }
/* p, n in the vehicle's own space; part 1/2 bumpers, 3 bonnet, 4 boot, 5/6 mirrors, 7 roof sign, 8/9 plates, 12/13 doors, 15 the two rear doors, hung on their outer edges */
void dmApply(int r,float part,inout vec3 p,inout vec3 n,out vec2 w){ w=vec2(0.); int pt=int(part+.5); vec4 fl=dmT(r,16); if(pt>0&&mod(floor(fl.w/exp2(float(pt))),2.)>.5){ p=vec3(0.,-3.,0.); return; }
 vec3 t=normalize((abs(n.y)<.9?cross(n,vec3(0.,1.,0.)):cross(n,vec3(1.,0.,0.)))+vec3(0.,0.,1e-7)),b=cross(n,t); vec2 w1; float sf=pt==1||pt==2?.25:pt>4&&pt<12?.4:1.; vec3 d0=dmPush(r,p,n,sf,w),d1=dmPush(r,p+t*.035,n,sf,w1),d2=dmPush(r,p+b*.035,n,sf,w1); vec3 m=cross(t*.035+d1-d0,b*.035+d2-d0); if(dot(m,m)>1e-12) n=normalize(m)*sign(dot(m,cross(t,b))*dot(cross(t,b),n)+1e-9); p+=d0;
 int hi=pt>0&&pt<5?16+pt:pt==12?21:pt==13?22:pt==7?24:pt==15?29:0; if(hi>0){ vec4 h=dmT(r,hi); if(h.x!=0.){ if(pt==15&&p.x<0.) h.xy=-h.xy; int ax=pt<3||pt==7?2:pt<5?0:1; p=dmHinge(p-h.yzw,h,ax)+h.yzw; n=dmHinge(n,h,ax); } } }
`;
/* fragment side: which sheet, seen through which axis, and the seed / age / dirt that make each vehicle its own */
const VTEXG = (
  T,
  u,
) => /* glsl */ `precision highp sampler2DArray; uniform sampler2DArray uVehA,uVehN; const float VM_[${T.length}]=float[${T.length}](${T.map(k => (1 / (VTEX_M[k] || 1)).toFixed(4)).join(',')});
vec3 bumpG(vec3 N,vec3 px,vec3 py,vec2 ux,vec2 uy,vec2 m){ vec3 a=cross(py,N),b=cross(N,px),T=a*ux.x+b*uy.x,B=a*ux.y+b*uy.y; float i=inversesqrt(max(dot(T,T),max(dot(B,B),1e-14))); return normalize(N+T*i*m.x+B*i*m.y); }
/* rain: drops that sit, and drops that run down upright glass and paint */
vec3 rainN(vec2 q,vec2 qx,vec2 qy,float upr,float wet){ vec4 a=textureGrad(uVehA,vec3(q*4.,${T.indexOf('beads')}.),qx*4.,qy*4.),n=textureGrad(uVehN,vec3(q*4.,${T.indexOf('beads')}.),qx*4.,qy*4.); float on=step(1.-wet,a.r)*n.a; vec3 o=vec3((n.xy*2.-1.)*on,on); if(uRain>.02&&upr>.2){ vec2 g=q*vec2(26.,5.); float c=floor(g.x),h=h21(vec2(c,3.1)); g.y+=uTime*(.35+1.1*h)*step(.45,h)+h*7.; vec2 id=vec2(c,floor(g.y)),f=fract(g)-.5; float r=h21(id); f.x+=(r-.5)*.5+sin(q.y*40.+r*9.)*.08; float hd=1.-smoothstep(.08,.20,length(vec2(f.x,(f.y+.25)*.45))),tr=(1.-smoothstep(.03,.10,abs(f.x)))*smoothstep(-.25,.45,f.y)*.6,k=max(hd,tr)*step(.55,r)*uRain*upr; o.xy=mix(o.xy,vec2(f.x*5.,(f.y+.25)*1.4*hd),k); o.z=max(o.z,k); } return o; }
`;
function makeVehicleMaterials() {
  const V = vehHead(),
    TI = n => V.tex.indexOf(n),
    ix = n => TI(n) + '.';
  const life = `float z_=aState.z,rs_=floor(z_/8.),sw_=aState.w; /* x: brake light + 2 x look (finish 0..3 + 4 x stripes 0..3 + 16 when reversing); wheels keep theirs for the hub cap */ float bk_=aState.x; vLk=0.; if(aState.y>-.5){ vLk=floor(bk_*.5+.001); bk_-=2.*vLk; } vSt=vec4(bk_,aState.y,z_-rs_*8.,0.); vLf=vec3(mod(rs_,256.)/255.,floor(rs_/256.)/255.,0.); vLf.z=clamp(vLf.y*.75+fract(vLf.x*7.31)*.45,0.,1.); int rw_=int(floor(abs(sw_)*.5+.001)); vSt.w=sw_<0.?0.:sw_-2.*float(rw_);`;
  const vVP =
    VDMG +
    `uniform float uTime,uRain; attribute vec4 aSrf,aCol,aTex; attribute vec2 aTuv; varying vec4 vSrf,vSt; varying vec3 vCol,vOb,vNo; varying float vAo; varying vec2 vTu,vGr,vDw; flat varying vec4 vTx,vDf; flat varying vec3 vLf; flat varying float vLk;
#ifdef USE_INSTANCING
 attribute vec4 aState;
#endif
`;
  /* the normal is needed before Three builds its own, so dents happen in beginnormal and the place is reused in begin */
  const vVN = `vec3 dP=position; vec2 dW=vec2(0.); vec4 dF=vec4(0.); float pt_=mod(aTex.w,16.);
#ifdef USE_INSTANCING
 /* wipers: they turn about the spindle, in the plane of the glass, as fast as it rains */ if(pt_>9.5&&pt_<10.5&&uRain>.03&&aState.y>.25){ float al=aTex.z*.00616,ca=cos(al),sa=sin(al),th=.85*(1.-cos(uTime*(2.4+3.*uRain)+mod(aState.z,40.))),s=dP.y*ca-dP.z*sa,w=dP.y*sa+dP.z*ca; vec2 c=aTuv/1024.,q=vec2(dP.x,s)-c; q=c+vec2(cos(th)*q.x-sin(th)*q.y,sin(th)*q.x+cos(th)*q.y); dP=vec3(q.x,q.y*ca+w*sa,w*ca-q.y*sa); }
 { int rw=int(floor(abs(aState.w)*.5+.001)); if(rw>0){ dF=dmT(rw,16); if(aState.w>0.) dmApply(rw,pt_,dP,objectNormal,dW); } if(pt_>10.5&&pt_<11.5&&aState.x>.5&&aState.w<=0.) dP=vec3(0.); }
#endif
`;
  const vVB = `transformed=dP; vSrf=aSrf; vCol=aCol.rgb*aCol.rgb; vAo=pt_>2.5&&pt_<3.5||pt_>13.5&&pt_<14.5?(dF.w+dW.x+abs(dF.x)>0.?max(aCol.a,.42):aCol.a):aCol.a; vOb=position; vNo=normal; vDw=dW; vDf=dF; vTu=aTuv/1024.; vTx=vec4(aTex.x,mod(aTex.y,8.),floor(aTex.y/8.),floor(aTex.w/16.)/15.); vGr=vec2(floor(aTex.z/16.),mod(aTex.z,16.))/15.*(1.-step(9.5,pt_)*step(pt_,10.5));
#ifdef USE_INSTANCING
 ${life}
#else
 vSt=vec4(0.,1.,0.,1.); vLf=vec3(.37,.6,.5); vLk=0.;
#endif
`;
  const early = m => {
    const f = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
      f(s, r);
      s.uniforms.uDmg = DMGT;
      s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + vVN);
    };
    return m;
  };
  const vFP =
    `varying vec4 vSrf,vSt; varying vec3 vCol,vOb,vNo; varying float vAo; varying vec2 vTu,vGr,vDw; flat varying vec4 vTx,vDf; flat varying vec3 vLf; flat varying float vLk; uniform sampler2D uWaterN; uniform vec4 uDig;` +
    VTEXG(V.tex);
  MAT.veh = early(
    patch(new THREE.MeshPhysicalMaterial({ roughness: 1, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.035 }), 'veh', {
      u: { uVehA: VTX.a, uVehN: VTX.n, uDmg: DMGT, uDig: VDIG },
      tinted: true,
      vp: vVP,
      vb: vVB,
      fp: vFP,
      map: `vec3 pnt=vec3(1.);
#if defined(USE_COLOR) || defined(USE_INSTANCING_COLOR)
 pnt=vColor.rgb;
#endif
 /* look at the part along its nearest axis, or through its own uv */
 int kd=int(vTx.y+.5); vec3 an_=abs(vNo); bool tY=an_.y>=max(an_.x,an_.z),tX=!tY&&an_.x>=an_.z; vec3 oX=dFdx(vOb),oY=dFdy(vOb); vec2 bq=tY?vOb.xz:tX?vOb.zy:vOb.xy,bx=tY?oX.xz:tX?oX.zy:oX.xy,by=tY?oY.xz:tX?oY.zy:oY.xy,ux=dFdx(vTu),uy=dFdy(vTu); float sc_=VM_[int(vTx.x+.5)]; bool own=kd==1||kd==3; vec2 tq=own?vTu:bq*sc_,tx=own?ux:bx*sc_,ty=own?uy:by*sc_;
 vec4 tA=textureGrad(uVehA,vec3(tq,vTx.x),tx,ty),tN=textureGrad(uVehN,vec3(tq,vTx.x),tx,ty),nz=texture2D(uNoise,bq*.83+vLf.x*7.7); float dst=length(vViewPosition),isP=step(.5,vSrf.w),whl=step(vSt.y,-.5),up=max(vNo.y,0.)*(1.-whl),cav=kd==3?1.:mix(1.,tA.a,.85*(1.-isP)),lit=kd==3?tA.a:0.; vec2 nT=(tN.xy*2.-1.)*(1.-smoothstep(18.,60.,dst)); float rgh=clamp(vSrf.y*tN.b*2.,.03,1.),mtl=vSrf.z*mix(tN.a,1.,isP),cc=isP;
 /* a paint value above two is a new coat from the garage: 2 gloss, 4 metallic, 6 matt on top of the colour. It also covers the big dark and strong panels of taxis, rickshaws and buses, whose paint belongs to the model; pale and yellow trim stays */
 float ck_=0.; if(pnt.r>1.5){ ck_=floor(pnt.r*.5+.001); pnt-=2.*ck_; } vec3 base=vCol*mix(vec3(1.),pnt,step(.9,vSrf.w)+step(.3,vSrf.w)*(1.-isP)); /* .4 = dyed cloth: the colour, no lacquer */ if(ck_>.5&&isP>.5&&vSrf.w<.9&&(max(vCol.r,max(vCol.g,vCol.b))<.42||vCol.r>.3&&vCol.g<.12||vCol.b>.25&&vCol.r<.12||vCol.g>.09&&vCol.r<.05)) base=pnt; vec3 bare=base; vec4 pA=vec4(0.,0.,.5,.5); float age=vLf.y,dirt=vLf.z,spl;
 if(isP>.5){ float ps=VM_[${TI('paint')}]; pA=vTx.x==${ix('paint')}?tA:textureGrad(uVehA,vec3(bq*ps+vLf.x*3.1,${ix('paint')}),bx*ps,by*ps); if(vTx.x!=${ix('paint')}) base*=tA.rgb*tA.rgb*2.; spl=pA.b;
  /* sun and salt: old colour goes chalky on top, black stays black */ float lum=dot(base,vec3(.3,.6,.1)); base=mix(base,mix(vec3(lum),vec3(1.),.10)+base*.55,age*age*(.10+.32*up*nz.g)*smoothstep(.02,.2,lum)); }
 else { base*=tA.rgb*tA.rgb*(kd==3?1.:2.); spl=nz.a*.55+nz.g*.45; if(vGr.x>.02){ float ps=VM_[${TI('paint')}]; pA=textureGrad(uVehA,vec3(bq*ps+vLf.x*3.1,${ix('paint')}),bx*ps,by*ps); spl=pA.b; pA.r=0.; } }
 float dec=0.; if(kd==2||kd==4){ vec2 dq=vTu,dx=ux,dy=uy; if(kd==4){ float c=floor(vTu.x),n=floor(fract(vLf.x*97.13+vLf.y*.37)*8999.+1000.),d=mod(floor(n/pow(10.,3.-c)+.0001),10.); dq=uDig.xy+vec2((d+vTu.x-c)*.1,vTu.y)*uDig.zw; dx*=uDig.zw*vec2(.1,1.); dy*=uDig.zw*vec2(.1,1.); } vec4 dA=textureGrad(uVehA,vec3(dq,vTx.z),dx,dy); dec=dA.a; base=base*(1.-dA.a)+dA.rgb*dA.rgb; mtl*=1.-dec; rgh=mix(rgh,.42,dec*(1.-isP)); }
 /* what the garage sells: stripes that pick black or white by the paint under them, and matt, metallic or pearl lacquer */
 if((mod(vLk,16.)>.5||ck_>1.5)&&isP>.5&&(vSrf.w>.9||ck_>.5)){ int lk_=int(vLk+.5)&15,fin_=ck_>2.5?1:ck_>1.5?2:lk_&3,stp_=vSrf.w>.9?lk_>>2:0; float px_=length(bx)+length(by)+.0015,s_=0.; if(stp_==1){ float x=abs(vOb.x); s_=smoothstep(.055-px_,.055,x)*(1.-smoothstep(.165,.165+px_,x))*step(.45,max(an_.y,an_.z)); } else if(stp_>0){ float y=vOb.y-.60,b_=smoothstep(-px_,0.,y)*(1.-smoothstep(.115,.115+px_,y))*step(.55,an_.x); s_=stp_==2?b_*(1.-smoothstep(.080,.080+px_,y)*(1.-smoothstep(.095-px_,.095,y))):b_*step(.5,fract(floor(vOb.z/.0575)*.5+floor(y/.0575)*.5+.01)); } vec3 pc_=base; base=mix(base,dot(base,vec3(.3,.6,.1))>.22?vec3(.014,.015,.017):vec3(.80,.79,.75),clamp(s_,0.,1.)*(1.-dec));
  if(fin_==1){ cc=0.; rgh=.50; base*=1.06; } else if(fin_==2){ float fl_=texture2D(uNoise,bq*23.).a; mtl=.72; rgh=.36; base=base*1.55+.012+smoothstep(.74,.80,fl_)*.16*(1.-smoothstep(4.,16.,dst)); } else if(fin_==3){ float fv_=clamp(abs(dot(normalize(vViewPosition+1e-6),normalize(vNormal+1e-6))),0.,1.); mtl=.30; rgh=.34; base=mix(base.brg*1.25+.05,base*1.2+.02,smoothstep(.25,.85,fv_)); } }
 /* rubbed edges, chips, rust along sills and arches */
 float hurt=vDw.y, chip=isP*max(smoothstep(.88,.92,pA.g*.62+vTx.w*(.16+.34*age)),smoothstep(.80,.84,pA.g*.55+pA.r*.5*age+vGr.y*.12)*age*.8), rk=isP*smoothstep(.60,.72,vGr.y*age*.62+pA.g*.44)*(1.-hurt), scr=0.;
 vec3 rustC=mix(vec3(.055,.019,.008),vec3(.21,.085,.030),nz.a); base=mix(base,mix(vec3(.13,.125,.12),rustC,smoothstep(.35,.75,age*nz.r+.25)),chip); base=mix(base,rustC,rk); rgh=mix(rgh,.82,max(chip*.7,rk)); cc*=1.-max(chip,rk);
 /* scraped to primer and bright steel where it was hit */
 if(hurt>.01){ float st1=texture2D(uNoise,vec2(bq.x*.9,bq.y*9.)).a*.6+texture2D(uNoise,vec2(bq.x*2.3,bq.y*31.)).a*.4,g=hurt*.86+(pA.g-.5)*.50+(st1-.5)*.75; float pr=smoothstep(.60,.67,g),mt=smoothstep(.76,.88,g+.14*pA.r); scr=pr*isP; base=mix(base,mix(vec3(.17,.165,.16),vec3(.115,.036,.022),step(.5,fract(vLf.x*3.7))),scr); base=mix(base,vec3(.46,.455,.44)*(.6+.8*st1),mt*isP); mtl=mix(mtl,.85,mt*isP); rgh=mix(rgh,mix(.75,.36,mt),scr); cc*=1.-scr; if(isP<.5){ base*=1.-.35*hurt*step(.5,st1+hurt*.3); rgh=mix(rgh,.8,hurt*.5); } }
 /* mud thrown up by the wheels, road film, dust that settles on flat places and washes off in the rain */
 float knock=1.-.75*smoothstep(.2,.7,hurt),mud=vGr.x*(.35+1.05*dirt)*knock,mk=smoothstep(1.02-mud,1.10-mud*.95,spl)*step(.03,vGr.x),film=(vGr.x*.55*(.4+dirt)+dirt*up*(.30-.18*uWet)*(.35+nz.r)+.05*dirt*(1.-smoothstep(.2,1.1,vOb.y)*(1.-whl)))*knock; film=clamp(film*(.7+.6*pA.a*isP),0.,.8)*(1.-dec*.4)*mix(1.,smoothstep(.0,.12,dot(base,vec3(.33)))*.45+.55,isP);
 vec3 mudC=mix(vec3(.118,.082,.052),vec3(.20,.155,.108),nz.r)*mix(1.,.62,uWet); base=mix(base,mudC*1.05,film*.62); base=mix(base,mudC*(.75+.5*nz.a),mk*.93); rgh=mix(rgh,.78,film*.7); rgh=mix(rgh,mix(.92,.55,uWet),mk); cc*=(1.-mk)*(1.-film*.75); mtl*=1.-max(mk,film*.5);
 /* fire leaves soot, ash and orange bare steel */
 if(vDf.y+vDf.z>.001){ float so=clamp(vDf.z*1.2*(1.-smoothstep(-.2,1.4,nz.g+(1.-up)*.5)),0.,1.),bn=smoothstep(0.,1.,vDf.y); vec3 ash=mix(vec3(.010,.009,.008),mix(vec3(.070,.030,.015),vec3(.125,.12,.112),smoothstep(.48,.56,nz.r)),smoothstep(.40,.74,nz.a*.5+nz.g*.5)*.9); base=mix(base,vec3(.008,.0075,.007),so*.9); base=mix(base,ash,bn); rgh=mix(rgh,.95,max(so*.8,bn)); cc*=1.-max(so*.8,bn); mtl*=1.-bn*.9; }
 /* a smashed lamp is a dark hole with a bit of colour left */ float lb_=0.; if(vDf.x>.5&&vSrf.x>0.){ float li_=floor(vSrf.x*255.+.5),c=li_>2.5&&li_<3.5||li_>5.5&&li_<7.5?4.:(vOb.z<0.?2.:0.)+(vOb.x<0.?1.:0.); if((li_<7.5||li_>8.5)&&mod(floor(vDf.x/exp2(c)),2.)>.5){ lb_=1.; base*=.10+.25*step(.62,nz.a); rgh=.7; } }
 diffuseColor.rgb=base;`,
      rough: 'roughnessFactor=rgh;',
      metal: 'metalnessFactor=mtl;',
      norm: `vec3 pX_=dFdx(-vViewPosition),pY_=dFdy(-vViewPosition),nS=normal; float nf=1.-smoothstep(14.,40.,dst);
 /* panels are never quite flat: slow waves bend the reflections, more on an old body */
 if(isP>.5&&nf>.01){ vec2 wv=textureLod(uWaterN,bq*.42+vLf.x*5.,3.6).xy*2.-1.; normal=bumpG(normal,pX_,pY_,bx,by,wv*(.05+.16*age)*nf); }
 vec3 ccN=normal; if(dst<60.){ normal=bumpG(normal,pX_,pY_,own?ux:bx,own?uy:by,nT*(isP>.5&&vTx.x==${ix('paint')}?.35:1.)); if(isP>.5&&vTx.x!=${ix('paint')}) ccN=normal; }
 /* crumpled sheet: every little face catches the light its own way */ if(vDw.x>.02){ vec3 fN=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))+vec3(0.,0.,1e-12)); float k=smoothstep(.10,.65,vDw.x)*.62; normal=normalize(mix(normal,fN,k)+1e-6); ccN=normalize(mix(ccN,fN,k)+1e-6); }
 float wetk=uWet*isP*(1.-smoothstep(9.,24.,dst)); if(wetk>.02&&dst<24.){ vec3 rd=rainN(bq,bx,by,1.-an_.y,clamp(.16+.55*uRain+.22*nz.g,0.,.8)*uWet); ccN=bumpG(ccN,pX_,pY_,bx,by,rd.xy*1.5*wetk); normal=mix(normal,ccN,.5*rd.z); }`,
      phys: `/* paint shines through its lacquer, hardly by itself, or black turns grey */ material.clearcoat=cc; material.clearcoatRoughness=clamp(.0525+pA.r*.22*(.3+age)+.09*age*nz.g+(1.-cc)*.3,.0525,1.); material.specularColor*=mix(1.,.18,isP*(1.-mtl)*cc); material.specularColor*=vSrf.y>.94&&isP<.5?.12:1.;`,
      ao: `float ao_=vAo*cav, so_=smoothstep(.05,.75,ao_); reflectedLight.indirectDiffuse*=ao_; reflectedLight.directDiffuse*=mix(.6,1.,ao_); reflectedLight.indirectSpecular*=so_; reflectedLight.directSpecular*=mix(.4,1.,so_);
#ifdef USE_CLEARCOAT
 clearcoatSpecularIndirect*=so_; clearcoatSpecularDirect*=mix(.4,1.,so_);
#endif
`,
      emis: `clearcoatNormal=ccN; float li=floor(vSrf.x*255.+.5); if(li>.5||lit>.02){ float k=0.; vec3 lc=vCol*tA.rgb*tA.rgb*2.; if(kd==3){ lc=tA.rgb*tA.rgb; k=lit*.55*vSt.y; } else if(li<1.5) k=4.2*vSt.y; else if(li<2.5) k=(.9+7.*vSt.x)*max(vSt.y,.25); else if(li<3.5) k=5.*vSt.w; else if(li<4.5) k=8.*step(.5,vSt.z)*step(vSt.z,1.5)*step(.5,fract(uTime*1.5)); else if(li<5.5) k=8.*step(1.5,vSt.z)*step(vSt.z,2.5)*step(.5,fract(uTime*1.5)); else if(li<6.5) k=16.*step(2.5,vSt.z)*step(.5,fract(uTime*3.2)); else if(li<7.5) k=16.*step(2.5,vSt.z)*step(fract(uTime*3.2),.5); else if(li>8.5) k=5.5*step(15.5,vLk); else k=.9*vSt.y;
 /* smashed lamps stay dark: bit 0/1 front left/right, 2/3 rear, 4 roof */ k*=1.-lb_; k*=1.-step(.02,vDf.y); totalEmissiveRadiance+=lc*k*uGlow; }`,
    }),
  );
  /* the same dents in the shadow */
  MAT.vdepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  MAT.vdepth.onBeforeCompile = s => {
    s.uniforms.uDmg = DMGT;
    s.uniforms.uTime = GU.uTime;
    s.uniforms.uRain = GU.uRain;
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\n' +
          VDMG +
          'uniform float uTime,uRain; attribute vec4 aTex; attribute vec2 aTuv;\n#ifdef USE_INSTANCING\n attribute vec4 aState;\n#endif\n',
      )
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec3 objectNormal=normal;\n' + vVN + ' transformed=dP; }');
  };
  MAT.vdepth.customProgramCacheKey = () => 'vdepth';
  /* number plates and boards ride on the dented metal; a lost plate or roof sign takes its lettering along */
  {
    const f = MAT.vsign.onBeforeCompile;
    MAT.vsign.onBeforeCompile = (s, r) => {
      f(s, r);
      s.uniforms.uDmg = DMGT;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\n' + VDMG)
        .replace('vPl=aPl;', 'vPl=mod(aPl,256.); transformed=dP;')
        .replace(
          '#include <beginnormal_vertex>',
          `#include <beginnormal_vertex>
 vec3 dP=position; { int rw=int(floor(aPl/256.)); if(rw>0){ vec2 w; float pq=0.; vec2 q=vec2(uv.x,1.-uv.y)*vec2(16.,64.); if(q.x>8.&&q.y>16.&&q.y<18.) pq=position.z>0.?8.:9.; else if(uv.x>.74&&uv.x<.88&&q.y>22.&&q.y<23.1) pq=7.; dmApply(rw,pq,dP,objectNormal,w); } }`,
        );
    };
  }
  /* people's belongings: two tintable colours per part; cloth weave, wood grain or metal, chosen by what the part is */
  MAT.ppl = patch(std({}), 'ppl', {
    u: { uVehA: VTX.a, uVehN: VTX.n },
    tinted: true,
    vp: 'attribute vec4 aSrf; attribute vec4 aCol; varying vec4 vSrf; varying vec3 vCol,vC2,vOb,vNo;\n#ifdef USE_INSTANCING\n attribute vec3 aCol2;\n#endif\n',
    vb: 'vSrf=aSrf; vCol=aCol.rgb*aCol.rgb; vOb=position; vNo=normal;\n#ifdef USE_INSTANCING\n vC2=aCol2;\n#else\n vC2=vec3(1.);\n#endif\n',
    fp: 'varying vec4 vSrf; varying vec3 vCol,vC2,vOb,vNo;' + VTEXG(V.tex),
    map: `float cm=floor(vSrf.x*255.+.5); vec3 c1=vec3(1.);
#if defined(USE_COLOR) || defined(USE_INSTANCING_COLOR)
 c1=vColor.rgb;
#endif
 vec3 an_=abs(vNo),oX=dFdx(vOb),oY=dFdy(vOb); bool tY=an_.y>=max(an_.x,an_.z),tX=!tY&&an_.x>=an_.z; vec2 bq=tY?vOb.xz:tX?vOb.zy:vOb.xy,bx=tY?oX.xz:tX?oX.zy:oX.xy,by=tY?oY.xz:tX?oY.zy:oY.xy; bool wood=cm<.5&&vSrf.z<.3&&vCol.r>vCol.g*1.25&&vCol.g>vCol.b*1.2&&vCol.r>.05; float ly=cm>.5?${ix('cloth')}:vSrf.z>.3?${ix('chrome')}:wood?${ix('planks')}:${ix('plastic')},sc=VM_[int(ly)]*(cm>.5?1.6:wood?5.:1.); vec4 tA=textureGrad(uVehA,vec3(bq*sc,ly),bx*sc,by*sc),tN=textureGrad(uVehN,vec3(bq*sc,ly),bx*sc,by*sc);
 diffuseColor.rgb=vCol*(cm<.5?vec3(1.):(cm<1.5?c1:vC2))*mix(vec3(1.),tA.rgb*tA.rgb*2.,wood?.7:.85); float cl=texture2D(uNoise,vWPos.xz*.9+vWPos.y*.7).a; diffuseColor.rgb*=.86+.28*cl;`,
    rough: 'roughnessFactor=clamp(vSrf.y*tN.b*2.,.03,1.)*mix(1.,.82,uWet);',
    metal: 'metalnessFactor=vSrf.z*tN.a;',
    norm: 'normal=bumpG(normal,dFdx(-vViewPosition),dFdy(-vViewPosition),bx,by,(tN.xy*2.-1.)*(1.-smoothstep(8.,24.,length(vViewPosition)))*.8);',
    emis: 'vec3 vv_=normalize(vViewPosition); float rim=pow(clamp(1.-dot(vv_,normal),0.,1.),3.); totalEmissiveRadiance+=diffuseColor.rgb*uFillC*(.45+.55*clamp(dot(normal,normalize(vv_+vec3(.35,.55,0.))),0.,1.)); totalEmissiveRadiance+=diffuseColor.rgb*uSunCol*rim*.35*max(0.,dot(normalize(vWPos-cameraPosition+1e-6),uSun)+.25);',
  });
  /* GLASS: clear with a green edge; dust, wiper sweeps and sun strips from the sheet; fluted lamp lenses; crazed or knocked-out panes */
  MAT.vglass = early(
    patch(std({ color: 0x0b1013, roughness: 0.04, transparent: true, opacity: 0.46, envMapIntensity: 1.35, depthWrite: false }), 'vglass', {
      u: { uVehA: VTX.a, uVehN: VTX.n, uDmg: DMGT },
      vp: vVP + 'flat varying float vPn; flat varying vec4 vCk;\n',
      vb:
        vVB +
        `vPn=0.; vCk=vec4(0.,0.,0.,9.);
#ifdef USE_INSTANCING
 { int rw=int(floor(abs(aState.w)*.5+.001)),pn=int(aTex.z+.5)-1; if(rw>0){ if(pn>=0&&pn<48){ vec4 q=dmT(rw,23); float v=pn<12?q.x:pn<24?q.y:pn<36?q.z:q.w; vPn=mod(floor(v/pow(4.,mod(float(pn),12.))+.0001),4.); } /* where the cracks of a laminated screen start */ if(vPn>.5) for(int i=25;i<29;i++){ vec4 a=dmT(rw,i); if(abs(a.w-float(pn+1))<.5) vCk=a; } } }
#endif
`,
      fp:
        `varying vec4 vSrf,vSt; varying vec3 vCol,vOb,vNo; varying float vAo; varying vec2 vTu,vGr,vDw; flat varying vec4 vTx,vDf; flat varying vec3 vLf; flat varying float vPn; flat varying vec4 vCk; uniform highp sampler2D uDmg;` +
        VTEXG(V.tex),
      map: `int kd=int(vTx.y+.5); vec3 an_=abs(vNo),oX=dFdx(vOb),oY=dFdy(vOb); bool tY=an_.y>=max(an_.x,an_.z),tX=!tY&&an_.x>=an_.z; vec2 bq=tY?vOb.xz:tX?vOb.zy:vOb.xy,bx=tY?oX.xz:tX?oX.zy:oX.xy,by=tY?oY.xz:tX?oY.zy:oY.xy; float dst=length(vViewPosition),cover=0.,wiped=0.,rgG=.04,crz=0.; vec2 gN=vec2(0.); vec3 drt=vec3(0.);
 if(kd==5){ vec4 gA=textureGrad(uVehA,vec3(vTu,vTx.x),dFdx(vTu),dFdy(vTu)),gR=textureGrad(uVehN,vec3(vTu,vTx.x),dFdx(vTu),dFdy(vTu)); wiped=gR.a; float k=mix(1.,.35+1.1*vLf.z,step(gA.a,.86)); cover=clamp(gA.a*k,0.,1.); drt=gA.rgb*gA.rgb*k;
  if(vPn>.5){ float cs=VM_[${TI('crack')}]; vec4 cA=textureGrad(uVehA,vec3(bq*cs,${ix('crack')}),bx*cs,by*cs),cN=textureGrad(uVehN,vec3(bq*cs,${ix('crack')}),bx*cs,by*cs); vec3 q=vOb-vCk.xyz; float r=length(q),lam=step(.5,an_.z)*step(0.,vOb.z); /* a spider's web: straight spokes, each a little off, and chords between them that crowd towards the middle */ vec2 qp=(tX?q.zy:q.xy)+vec2(1e-6); float a=atan(qp.y,qp.x)*2.5465+8.,sp=0.,px=length(vec2(dFdx(r),dFdy(r)))*1.2+.0012; for(int j=-1;j<2;j++){ float si=floor(a)+float(j),th=(si+.5+.7*(h21(vec2(mod(si,16.),vLf.x))-.5)-8.)*.3927,ln=.30+1.1*h21(vec2(mod(si,16.),3.7)); sp=max(sp,(1.-smoothstep(px*.25,px*1.15,r*abs(sin(atan(qp.y,qp.x)-th))))*step(0.,cos(atan(qp.y,qp.x)-th))*step(r,ln)); }
    float sg=mod(floor(a+.5),16.),rg=log2(max(r,.004)*28.)*1.5+h21(vec2(sg,9.1))*.55,cc_=(1.-smoothstep(px*.3,px*1.3,abs(fract(rg)-.5)*r*.46))*step(r,.42)*step(.25,h21(vec2(sg,floor(rg)))); float web=max(max(sp,cc_)*(1.-smoothstep(.5,1.4,r)),cA.b*.55*(1.-smoothstep(.2,.55,r)))+cA.r*(1.-smoothstep(.03,.11,r)); crz=lam>.5?clamp(web,0.,1.):cA.r*(.75+.25*cA.g); float haze=lam>.5?(1.-smoothstep(0.,.16,r))*.75:.34; gN=(cN.xy*2.-1.)*(lam>.5?(1.-smoothstep(.02,.14,r)):1.);
   if(vPn>1.5){ float rim=gR.b,keep=(vPn>2.5?.05:.30)*(.35+.9*cA.g)+(cA.a-.5)*.25; if(lam>.5&&vPn<2.5? r<.16+.22*cA.a: rim>keep) discard; }
   cover=max(cover,max(crz*.92,haze)); drt=mix(drt,vec3(.62,.70,.68),max(crz*.85,haze*.8)); } }
 else if(kd==6){ vec2 l=vTu*2.-1.; float f=fract(l.x*7.); gN=vec2(sin(l.x*44.)*.35,sin(l.y*16.)*.10*step(.3,abs(l.y))); cover=.05+.10*smoothstep(.75,1.,length(l)); drt=vec3(.5)*cover; }
 if(kd!=5&&vDf.x>.5){ float c=(vOb.z<0.?2.:0.)+(vOb.x<0.?1.:0.); if(mod(floor(vDf.x/exp2(c)),2.)>.5){ float cs=VM_[${TI('crack')}]*.6; vec4 cA=textureGrad(uVehA,vec3(bq*cs+.37,${ix('crack')}),bx*cs,by*cs); if(cA.a>.34) discard; crz=max(cA.b,cA.r*.4); cover=max(cover,.25+crz*.6); drt=vec3(.6,.66,.66)*cover; } }
 if(vDf.y>.02) discard;
 if(uWet>.05&&dst<16.&&kd==5&&vPn<1.5){ float rn=(1.-smoothstep(7.,16.,dst))*uWet*(1.-wiped*.85*max(uRain,.6)); vec3 rd=rainN(bq*.8,bx*.8,by*.8,1.-an_.y,clamp(.10+.6*uRain,0.,.75)); gN+=rd.xy*1.3*rn; cover=max(cover,rd.z*.10*rn); }
 diffuseColor.rgb=drt/max(cover,1e-3);`,
      rough: 'roughnessFactor=clamp(mix(.04,.75,max(cover*.8-.1,crz*.5)),.04,1.);',
      norm: `normal=bumpG(normal,dFdx(-vViewPosition),dFdy(-vViewPosition),kd==6?dFdx(vTu):bx,kd==6?dFdy(vTu):by,gN*(1.-smoothstep(12.,40.,dst)));`,
      /* reflections keep their full strength however clear the pane is */
      emis: `float fr=pow(clamp(1.-abs(dot(normalize(vViewPosition),normal)),0.,1.),3.),thin=kd==5?mix(.20,.62,fr):mix(.05,.35,fr); diffuseColor.a=max(cover,thin); diffuseColor.rgb=mix(vec3(.010,.016,.015),diffuseColor.rgb,cover/max(diffuseColor.a,1e-3));`,
      last: 'gl_FragColor.rgb=(totalDiffuse*diffuseColor.a+totalSpecular)/max(diffuseColor.a,.02);',
    }),
  );
}
