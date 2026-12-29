/* ============================================================
   04  RENDERER, SHARED SHADER CODE, SKY, SEA, WET GROUND
   ============================================================ */
const V3 = THREE.Vector3,
  C3 = THREE.Color,
  M4 = THREE.Matrix4;
const LAYER_NOREF = 1; /* objects the puddles do not need to mirror */
const LAYER_DYN = 3; /* vehicles and people: in the picture and the puddles, never in the reflection probe */
const LAYER_FX = 4; /* rain, sparks, headlight pools, markers: only in the final picture */
/* world rectangle covered by the baked street-lamp light map */
const LM = { x0: -3700, z0: -3150, w: 6250, h: 5650, S: 2048 };
const GU = {
  uTime: { value: 0 },
  uSun: { value: new V3(-0.9, 0.1, 0.3).normalize() },
  uSunCol: { value: new C3(1, 0.6, 0.3) },
  uFogA: { value: new C3(0.3, 0.3, 0.4) },
  uFogB: { value: new C3(1, 0.5, 0.25) },
  uFogD: { value: 0.0005 },
  uLamp: { value: null },
  uLampK: { value: 1 },
  uNoise: { value: null },
  uWet: { value: 1 },
  uRain: { value: 0 },
  uDeep: { value: 14 },
  uLit: { value: 0.5 },
  uGlow: { value: 1 },
  uReflect: { value: null },
  uReflM: { value: new M4() },
  uReflOn: { value: 1 },
  uKitA: { value: null },
  uKitN: { value: null },
  uFacA: { value: null },
  uFacN: { value: null },
  uAspA: { value: null },
  uAspN: { value: null },
  uWaterN: { value: null },
  uZen: { value: new C3() },
  uMid: { value: new C3() },
  uHorS: { value: new C3() },
  uHorO: { value: new C3() },
  uCloudL: { value: new C3() },
  uCloudD: { value: new C3() },
  uStars: { value: 0 },
  uCov: { value: 0 },
  uEnvG: { value: 0 },
  uBnc: { value: new C3(0, 0, 0) },
  uFillC: { value: new C3(0.4, 0.34, 0.3) },
  uSea: { value: new C3() },
};
const GLSL_SHARED = /* glsl */ `
uniform float uTime,uLampK,uFogD,uWet,uRain,uGlow,uReflOn; uniform vec3 uFillC,uBnc,uSun,uSunCol,uFogA,uFogB; uniform sampler2D uLamp,uNoise;
varying vec3 vWPos;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
/* humid haze: cool away from the sun, amber towards it */
vec3 hazeColor(vec3 d){ float s=max(dot(normalize(d.xz+1e-5),normalize(uSun.xz)),0.); return mix(uFogA,uFogB,clamp(pow(s,3.)*.62+pow(s,18.)*.38,0.,1.)); }
uniform vec4 uMist,uWind; vec3 lampAt(vec2 p);
vec3 applyHaze(vec3 c,vec3 wp){ vec3 v=wp-cameraPosition; float d=length(v),hf=.22+.78*exp(-max((wp.y+cameraPosition.y)*.5,0.)*.011),k=d*uFogD;
 /* sheets of rain walk with the wind */ if(uRain>.02&&d>8.){ vec2 q=wp.xz*.021-normalize(uWind.xy+1e-4)*uWind.w*.014; float n=textureLod(uNoise,q*.31,0.).r*.6+textureLod(uNoise,q,0.).g*.4; k*=1.+uRain*2.2*smoothstep(.42,.72,n)*smoothstep(8.,60.,d); }
 c=mix(c,hazeColor(v/d),1.-exp(-pow(k,1.12)*hf));
 /* mist that thins with height, none below the street: x = how much at the ground, y = 1 / its depth in metres, zw = drift */ if(uMist.x>.0005){ float b=uMist.y,dy=wp.y-cameraPosition.y,e0=exp(-b*max(cameraPosition.y,0.)),e1=exp(-b*max(wp.y,0.)),t=uMist.x*d*(abs(dy)>.05?(e0-e1)/(b*dy):e0*step(0.,cameraPosition.y)); float n=textureLod(uNoise,wp.xz/61.+uMist.zw,0.).g*.6+textureLod(uNoise,wp.xz/17.-uMist.zw*1.7+wp.y*.07,0.).r*.4; t*=.35+1.5*smoothstep(.30,.75,n); c=mix(c,hazeColor(v/d)*1.04+lampAt(wp.xz)*uLampK*.10,1.-exp(-t)); }
 return min(max(c,vec3(0.)),vec3(3e4)); }
/* amber street light, baked top-down and sampled a little in front of each surface */
vec4 lamp4(vec2 p){ vec4 c=texture2D(uLamp,(p-vec2(${LM.x0.toFixed(1)},${LM.z0.toFixed(1)}))/vec2(${LM.w.toFixed(1)},${LM.h.toFixed(1)})); return c*c*4.; }
/* street lamps come on one stretch after another: same rule as the glow at each lamp head in 08_glow.js */
uniform float uLampOn; float lampGate(vec2 p){ if(uLampOn>.995) return 1.; if(uLampOn<.005) return 0.; float n=textureLod(uNoise,p/1900.+.37,0.).g*.62+textureLod(uNoise,p.yx/510.,0.).r*.38; return smoothstep(-.03,.03,uLampOn*1.1-.05-smoothstep(.22,.78,n)); }
vec3 lampAt(vec2 p){ return lamp4(p).rgb*lampGate(p); }
/* rgb = street lamps (reach ~15 m up), a = monument floodlights (reach ~60 m) */
vec3 lampLight(vec3 p,vec3 n){ if(uLampK<.004) return vec3(0.); vec4 c=lamp4(p.xz+n.xz*2.4)*lampGate(p.xz); float a=(1.-smoothstep(4.,17.,p.y))*(.6+.4*(1.-smoothstep(0.,9.,p.y))); return (c.rgb*a*(.62+.5*n.y)+vec3(1.,.56,.22)*c.a*(.45+.55*(1.-smoothstep(4.,70.,p.y)))*(.85-.35*n.y))*uLampK; }
`;
const GLSL_WET = /* glsl */ `
uniform sampler2D uReflect,uAspA,uAspN,uWaterN; uniform mat4 uReflM;
/* anisotropic mirror look-up: the rougher the film of water the longer the vertical streak */
vec3 mirror(vec2 uv,float r){ uv=clamp(uv,vec2(.003),vec2(.997)); float l=r*7.5,s=r*.16; vec3 c=textureLod(uReflect,uv,l).rgb*.28; c+=textureLod(uReflect,uv+vec2(0.,s),l+.3).rgb*.2; c+=textureLod(uReflect,uv-vec2(0.,s),l+.3).rgb*.2; c+=textureLod(uReflect,uv+vec2(0.,s*2.2),l+.8).rgb*.16; c+=textureLod(uReflect,uv-vec2(0.,s*2.2),l+.8).rgb*.16; return max(c,vec3(0.)); }
uniform float uPool,uSpot; uniform vec4 uRoofB; uniform highp sampler2D uRoof;
/* 1 under the open sky, 0 under an awning, a balcony, the flyover: from the roof map in 16g_water.js */
float openSky(vec3 p){ vec2 q=(p.xz-uRoofB.xy)/uRoofB.z; float e=max(abs(q.x),abs(q.y)); if(uRoofB.w<.5||e>.97) return 1.; vec2 j=(texture2D(uNoise,p.xz*.9).ga-.5)*.30/uRoofB.z; float h=textureLod(uRoof,vec2(q.x+j.x,-q.y-j.y)*.5+.5,0.).r; return max(1.-smoothstep(.5,1.2,h-p.y),smoothstep(.80,.96,e)); }
/* the first fat drops: dark coins two or three centimetres across, more and more of them until they close up */
float coins(vec2 p){ if(uSpot<.01) return 0.; float d=distance(p,cameraPosition.xz),n=0.; if(d<16.){ for(int i=0;i<3;i++){ vec2 q=p*(i==0?14.:i==1?23.:39.)+float(i)*7.7,c=floor(q),f=fract(q)-.5; float h=h21(c+float(i)*3.1),g=h21(c*1.3+9.2),r=.12+.30*g; n=max(n,step(h,uSpot*uSpot*1.1)*(1.-smoothstep(r-.07,r+.02,length(f-(vec2(g,h21(c+5.5))-.5)*.35)))); } } return mix(max(n,smoothstep(.72,1.,uSpot)),uSpot*uSpot*.9,smoothstep(8.,16.,d)); }
/* where drops burst on wet stone: small rims of white that open and are gone, thick on the ground in a downpour */
float spatter(vec2 p,float d){ float s=0.; if(d>34.) return s; for(int i=0;i<3;i++){ vec2 q=p*(i==0?4.7:i==1?7.9:12.3)+float(i)*11.3,c=floor(q),f=fract(q)-.5; float h=h21(c+float(i)*5.3),n=uTime*(1.7+h)+h*9.,t=fract(n),g=h21(c+floor(n)*1.31),r=.05+.26*t; if(g>uRain*.85) continue; vec2 q2=f-(vec2(g,h21(c+floor(n)*2.7))-.5)*.45; /* never a whole ring: water does not burst evenly */ float br=.45+.55*sin(atan(q2.y,q2.x)*2.+h*40.); s=max(s,(1.-t)*br*(.5+.8*h)*(1.-smoothstep(.02,.07,abs(length(q2)-r*(.6+.8*h))))); } return s*(1.-smoothstep(16.,34.,d)); }
vec2 mirrorUV(vec3 wp,vec3 n,float k){ vec4 q=uReflM*vec4(wp.x,0.,wp.z,1.); vec2 o=(viewMatrix*vec4(n.x,0.,n.z,0.)).xy; return q.xy/q.w+o*k; }
/* expanding rings where drops land */
vec2 ripples(vec2 p){ vec2 s=vec2(0.); for(int i=0;i<2;i++){ vec2 q=p*(1.6+float(i)*.9)+float(i)*7.3, c=floor(q), f=fract(q)-.5; float h=h21(c+float(i)*13.); vec2 o=(vec2(h,h21(c+31.7))-.5)*.5; float t=fract(uTime*(.9+h*.5)+h*7.); float d=length(f-o), w=sin((d-t*.48)*46.)*(1.-smoothstep(.0,.09,abs(d-t*.48)))*(1.-t); s+=normalize(f-o+1e-4)*w; } return s; }
`;
const COTAN = /* glsl */ `
vec3 bumpN(vec3 N,vec3 p,vec2 uv,vec2 m,float k){ vec3 dp1=dFdx(p),dp2=dFdy(p); vec2 du1=dFdx(uv),du2=dFdy(uv); vec3 a=cross(dp2,N),b=cross(N,dp1); vec3 T=a*du1.x+b*du2.x, B=a*du1.y+b*du2.y; float i=inversesqrt(max(dot(T,T),max(dot(B,B),1e-12))); return normalize(N+(T*i*m.x+B*i*m.y)*k); }
`;
/* Hooks our shared haze, lamp light and per-material code into a MeshStandardMaterial */
function patch(mat, key, o = {}) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, GU, o.u || {});
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;\n' + (o.vp || ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vb || ''))
      .replace(
        '#include <fog_vertex>',
        `vec4 wP_=vec4(transformed,1.);
#ifdef USE_INSTANCING
 wP_=instanceMatrix*wP_;
#endif
 vWPos=(modelMatrix*wP_).xyz; ${o.vm || ''}`,
      );
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + GLSL_SHARED + (o.fp || ''))
      .replace('#include <map_fragment>', o.map || '#include <map_fragment>')
      .replace('#include <color_fragment>', o.tinted ? '/* tint already applied above */' : '#include <color_fragment>')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (o.rough || ''))
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + (o.metal || ''))
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.norm || ''))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (o.emis || ''))
      .replace('#include <aomap_fragment>', o.ao || '#include <aomap_fragment>')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n' + (o.phys || ''))
      .replace(
        '#include <lights_fragment_maps>',
        '#include <lights_fragment_maps>\n' +
          (o.env || '') +
          `\n vec3 wN_=inverseTransformDirection(normal,viewMatrix); vec3 lmp_=lampLight(vWPos,wN_)${o.lampMul || ''}; irradiance+=lmp_+uBnc*(.5-.42*wN_.y); irradiance=min(max(irradiance,vec3(0.)),vec3(3e4)); iblIrradiance=min(max(iblIrradiance,vec3(0.)),vec3(3e4)); radiance=min(max(radiance,vec3(0.)),vec3(3e4)); clearcoatRadiance=min(max(clearcoatRadiance,vec3(0.)),vec3(3e4));`,
      )
      .replace('#include <fog_fragment>', (o.last || '') + '\n gl_FragColor.rgb=applyHaze(gl_FragColor.rgb,vWPos);');
  };
  mat.customProgramCacheKey = () => key;
  return mat;
}
const std = p => new THREE.MeshStandardMaterial(Object.assign({ roughness: 1, metalness: 0, envMapIntensity: 1 }, p));

/* ----- materials shared by the whole city ----- */
const MAT = {};
function makeMaterials() {
  /* KIT: vertex colour x tiling PBR layer, layer index + roughness/metal/emissive per vertex. aCol.a: 255 = fixed, less = gives in the wind */
  const kitVP =
      'uniform float uTime,uRain; attribute vec4 aSrf; attribute vec4 aCol; varying vec4 vSrf; varying vec3 vCol; varying vec2 vKuv;',
    kitVB = `vSrf=aSrf; vCol=aCol.rgb*aCol.rgb; vKuv=uv; float sw_=1.-aCol.a;
 if(sw_>.004){ vec3 q_=transformed;
#ifdef USE_INSTANCING
 q_=(instanceMatrix*vec4(q_,1.)).xyz;
#endif
 /* gusts walk down the street, each hem flutters in its own time, pegs stay put */
 float g_=(.55+.45*sin(uTime*.37+q_.x*.021+q_.z*.017))*(1.+.7*uRain),a_=uTime*1.55+q_.x*.7+q_.z*.6,b_=uTime*3.3+q_.y*3.6+q_.x*1.9-q_.z*1.3; vec2 d_=(vec2(.80,.60)*(.30+.55*sin(a_)+.25*sin(a_*.43+1.7))+vec2(-.6,.8)*.30*sin(b_))*g_;
 transformed.xz+=d_*sw_*.17; transformed.y+=dot(d_,d_)*sw_*.05; vNormal=normalize(vNormal+(viewMatrix*vec4(d_.x*.5*cos(b_),.25*sin(b_),d_.y*.5*cos(b_),0.)).xyz*min(1.,sw_*1.6)); }`;
  const kitAv = KITRAW.av || 0.17;
  KITRAW.raw = null; /* the facades have been painted from these bytes, nobody reads them again */
  const kitFP =
    `precision highp sampler2DArray; uniform sampler2DArray uKitA,uKitN; varying vec4 vSrf; varying vec3 vCol; varying vec2 vKuv; const float KM_[11]=float[11](${KIT_M.slice(
      0,
      11,
    )
      .map(v => v.toFixed(2))
      .join()});` + COTAN;
  const kit = (key, p, extra = {}) =>
    patch(
      std(p),
      key,
      Object.assign(
        {
          vp: kitVP + (extra.vp2 || ''),
          vb: kitVB + (extra.vb2 || ''),
          fp: kitFP + (extra.fp2 || ''),
          map:
            `float ly=floor(vSrf.x*255.+.5); vec2 kx_=dFdx(vKuv),ky_=dFdy(vKuv); vec4 kA=texture(uKitA,vec3(vKuv,ly)),kN=texture(uKitN,vec3(vKuv,ly)); vec3 gN_=normalize(cross(dFdx(vWPos),dFdy(vWPos))+vec3(0.,1e-9,0.));
 /* layers 18 up, and metal, carry a mask: there the picture keeps its own colour (rust, print, gold thread, white ground of a check) */
 float cl_=step(17.5,ly)*step(ly,28.5),own_=kN.a*max(step(17.5,ly),step(10.5,ly)*step(ly,11.5)); diffuseColor.rgb=kA.rgb*mix(vCol,vec3(1.),own_)*(.5+.5*kA.a);
 /* no two metres alike: slow drifts of tone over many repeats, soot in long runs down walls, dirt splashed up from the pavement */
 vec4 nv_=texture2D(uNoise,vKuv*vec2(.113,.087)+vWPos.xz*.0137+ly*.37); float up_=abs(gN_.y); diffuseColor.rgb*=1.+(nv_.r*.6+nv_.g*.4-.5)*mix(.62,.34,cl_); diffuseColor.rgb*=mix(vec3(1.035,1.,.955),vec3(.965,1.,1.045),nv_.b);
 if(ly>.5&&ly<11.5&&up_<.7){ float r_=smoothstep(.50,.78,texture2D(uNoise,vec2(vKuv.x*.83+dot(vWPos.xz,vec2(.011,.013)),vKuv.y*.055)).g*.62+nv_.a*.16+nv_.r*.22); diffuseColor.rgb*=mix(vec3(1.),vec3(.60,.585,.56),r_*(ly>10.5?.35:.75)); }
 float sp_=exp(-max(vWPos.y-.17,0.)*4.2)*step(-.1,vWPos.y)*(1.-up_)*(.30+.75*nv_.g); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.46,.41,.34)+vec3(.008,.0065,.005),clamp(sp_,0.,.75));
 /* close up, a wall shows its own grain instead of a blown-up picture */
 vec2 dt_=vec2(0.); float dz_=distance(vWPos,cameraPosition); if(ly>.5&&ly<10.5&&abs(ly-4.5)>.6&&dz_<9.){ float s_=KM_[int(ly)]/.53,k_=1.-smoothstep(4.,9.,dz_); vec3 u_=vec3(vKuv*s_,${K.sand}.); vec4 dA_=textureGrad(uKitA,u_,kx_*s_,ky_*s_),dN_=textureGrad(uKitN,u_,kx_*s_,ky_*s_); diffuseColor.rgb*=mix(1.,clamp(dA_.g/${kitAv.toFixed(4)},.62,1.38),.55*k_); dt_=(dN_.xy*2.-1.)*.75*k_; }` +
            (extra.map2 || ''),
          rough: `roughnessFactor=clamp(kN.b*vSrf.y*2.*(.88+.24*nv_.g)+sp_*.15,.03,1.); float wtop=uWet*smoothstep(.55,.95,up_)*(1.-step(17.5,ly)*step(ly,25.5)); roughnessFactor*=mix(mix(1.,.8,uWet*(1.-cl_)),.42,wtop); diffuseColor.rgb*=mix(1.,.72,wtop);`,
          metal: 'metalnessFactor=max(kN.a*(step(3.5,ly)*step(ly,4.5)+.55*step(21.5,ly)*step(ly,22.5)),vSrf.z*(1.-own_*.85));',
          /* cloth and iron sheet are drawn from both sides with one set of normals: turn them to the side that is seen */ norm: 'vec3 gv_=normalize((viewMatrix*vec4(gN_,0.)).xyz); gv_*=sign(dot(gv_,vViewPosition)+1e-6); if((cl_>.5||abs(ly-4.)<.5)&&dot(normal,gv_)<0.) normal=-normal; normal=bumpN(normal,-vViewPosition,vKuv,kN.xy*2.-1.+dt_,1.);',
          /* sun behind thin cloth shines through it, in shadow it does not */
          env: `
#if NUM_DIR_LIGHTS > 0
 if(cl_>.5) reflectedLight.directDiffuse+=directLight.color*max(0.,-dot(normal,directLight.direction))*(ly>25.5?.16:.42)*BRDF_Lambert(material.diffuseColor);
#endif
`,
          /* 1..5 in 255: a thing lit by a bulb above it. More: a lamp, a lit pane */ emis: `float li_=vSrf.w*255.; if(li_>.5&&li_<5.5&&ly>17.5&&ly!=${K.ceramic}.) totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.70,.40)*li_*.085*uGlow*(.45+.55*dot(normal,normalize(viewMatrix[1].xyz))); else totalEmissiveRadiance+=vCol*vSrf.w*14.*uGlow*min(1.15,kA.g*1.3);`,
        },
        extra,
      ),
    );
  MAT.kit = kit('kit', {});
  MAT.kit2 = kit('kit', { side: THREE.DoubleSide });
  /* signs, plates, posters */
  MAT.sign = patch(std({ map: TEX.sign.t, roughness: 0.5, side: THREE.DoubleSide }), 'sign', {
    vp: 'attribute float aGlow; varying float vGl;',
    vb: 'vGl=aGlow;',
    fp: 'varying float vGl; precision highp sampler2DArray; uniform sampler2DArray uKitA,uKitN;' + COTAN,
    /* chips, scratches, rain runs and a slight ripple in the sheet, more on some boards than on others */ map: `#include <map_fragment>
 vec3 sg_=normalize((vec4(vNormal,0.)*viewMatrix).xyz); vec2 sq_=vec2(dot(vWPos,normalize(vec3(-sg_.z,1e-4,sg_.x))),vWPos.y)/1.25; vec4 sA_=texture(uKitA,vec3(sq_,${K.paint}.)),sN_=texture(uKitN,vec3(sq_,${K.paint}.)); float so_=smoothstep(.35,.70,texture2D(uNoise,vWPos.xz*.023+vWPos.y*.06).r); diffuseColor.rgb=mix(diffuseColor.rgb*mix(vec3(1.),sA_.rgb*1.15,.75),sA_.rgb,sN_.a*(.05+.42*so_*so_));`,
    norm: 'normal=bumpN(normal,-vViewPosition,sq_,(sN_.xy*2.-1.)*(.25+.45*so_),1.);',
    rough: 'roughnessFactor=mix(.40,sN_.b*1.15,.35+.55*so_); if(!gl_FrontFacing) diffuseColor.rgb=vec3(.05,.048,.045);',
    emis: 'if(gl_FrontFacing) totalEmissiveRadiance+=diffuseColor.rgb*vGl*uGlow;',
  });
  /* vehicles: the same boards, but every number plate is its own */
  MAT.vsign = patch(std({ map: TEX.sign.t, roughness: 0.5, side: THREE.DoubleSide }), 'vsign', {
    u: { uPlates: { value: makePlates() } },
    vp: 'attribute float aGlow; attribute float aPl; varying float vGl; varying float vPl;',
    vb: 'vGl=aGlow; vPl=aPl;',
    fp: 'varying float vGl; varying float vPl; uniform sampler2D uPlates;',
    map: `#include <map_fragment>
 vec2 pq_=vec2(vMapUv.x,1.-vMapUv.y)*vec2(16.,64.); if(pq_.x>=8.&&pq_.y>=16.&&pq_.y<18.){ vec2 pc_=vec2(mod(vPl+.5,8.),floor((vPl+.5)/8.)); pc_.x=floor(pc_.x); diffuseColor.rgb=texture2D(uPlates,vec2((pc_.x+fract(pq_.x))/8.,1.-(pc_.y+fract(pq_.y))/16.)).rgb; }`,
    rough: 'if(!gl_FrontFacing) diffuseColor.rgb=vec3(.05,.048,.045);',
    emis: 'if(gl_FrontFacing) totalEmissiveRadiance+=diffuseColor.rgb*vGl*uGlow;',
  });
  /* FACADES */
  MAT.fac = patch(std({}), 'fac', {
    vp: 'attribute vec2 aUv; attribute vec4 aTint; attribute vec4 aLay; attribute vec3 aEx; varying vec2 vF; varying vec4 vTn; varying vec4 vLy; varying vec3 vGN; varying vec3 vEx;',
    vb: 'vF=aUv; vEx=aEx; vTn=aTint; vLy=vec4(floor(aLay.x*255.+.5),floor(aLay.y*255.+.5),aLay.z,max(1.,aLay.w*255.)/64.); vGN=normalize(objectNormal);',
    fp: `precision highp sampler2DArray; uniform sampler2DArray uFacA,uFacN,uKitA,uKitN; uniform float uLit,uDeep; varying vec2 vF; varying vec4 vTn; varying vec4 vLy; varying vec3 vGN; varying vec3 vEx;
/* how far a point of the facade lies behind the face of the wall, 0..1 */
float facD(vec2 p,float ly,float l){ return clamp((.498-textureLod(uFacN,vec3(p*.25,ly),l).a)*2.,0.,1.); }
/* parallax rooms behind the glass */
vec3 room(vec2 f,vec3 rd,float h1,float h2,vec3 lc){ vec3 ro=vec3(f,0.); vec3 inv=1./(rd+vec3(1e-4)); vec3 t3=vec3((step(0.,rd.x)-ro.x)*inv.x,(step(0.,rd.y)-ro.y)*inv.y,inv.z); float t=min(t3.x,min(t3.y,t3.z)); vec3 p=ro+rd*t; vec3 wall=mix(vec3(.75,.66,.5),vec3(.45,.62,.66),step(.6,h2)); wall=mix(wall,vec3(.78,.55,.45),step(.86,h2)); float fall=1./(1.+2.2*dot(p-vec3(.5,.92,.45),p-vec3(.5,.92,.45))*2.); vec3 c=wall*lc*fall; if(t==t3.y&&rd.y>0.) c=lc*(.5+1.6*(1.-smoothstep(.0,.22,length(p.xz-vec2(.5,.45))))); if(t==t3.y&&rd.y<0.) c*=.35; float cur=step(f.x,.16+.5*h1*step(.55,h2)); c=mix(c,wall*lc*.42*(.8+.2*sin(f.x*90.)),cur*step(.35,h1)); if(t==t3.z&&p.y<.45*h2+.12&&abs(p.x-.5)<.3) c*=.35; return c; }`,
    map: `vec3 V_=vWPos-cameraPosition,T_=Tw0(vGN); float dz_=length(V_); V_/=dz_; float wallv=step(abs(vGN.y),.5); vec2 uv_=vF,dx_=dFdx(vF)*.25,dy_=dFdy(vF)*.25; float dep_=0.,sh_=1.;
 /* windows, doors and galleries sit inside the wall: walk the eye ray into the recess, then look back at the sun from where it lands */
 if(uDeep>.5&&uReflOn>.5&&vLy.y<.5&&wallv>.5&&dz_<190.){ float dp=.46*(1.-smoothstep(120.,190.,dz_)),l_=max(0.,.5*log2(max(max(dot(dx_,dx_),dot(dy_,dy_)),1e-12))+log2(float(textureSize(uFacN,0).x))-.7); vec2 m_=vec2(vEx.y,vEx.y/vLy.w); vec2 s_=vec2(dot(V_,T_),V_.y)/max(.14,-dot(V_,vGN))*dp/m_; float st_=1./uDeep,d=0.; bool in_=facD(vF,vLy.x,l_)>.004;
  if(in_){ for(int i=0;i<24;i++){ if(float(i)>=uDeep) break; if(d>=facD(vF+s_*d,vLy.x,l_)) break; d+=st_; } float a=max(0.,d-st_),b=d; for(int i=0;i<5;i++){ float m=.5*(a+b); if(m>=facD(vF+s_*m,vLy.x,l_)) b=m; else a=m; } dep_=b; uv_=vF+s_*b;
   float lw=dot(uSun,vGN); if(lw>.02&&dep_>.02){ vec2 ls=vec2(dot(uSun,T_),uSun.y)/max(lw,.08)*dp/m_; for(int i=1;i<=7;i++){ float q=dep_*(1.-float(i)/7.5); sh_=min(sh_,1.-smoothstep(.02,.07,q-facD(uv_+ls*(dep_-q),vLy.x,l_))); } } } }
 vec4 fA=textureGrad(uFacA,vec3(uv_*.25,vLy.x),dx_,dy_),fN=textureGrad(uFacN,vec3(uv_*.25,vLy.x),dx_,dy_); float gm=fA.a*step(vLy.y,1.5); diffuseColor.rgb=fA.rgb*mix(vTn.rgb*1.06,vec3(1.),gm*.9); diffuseColor.rgb*=mix(1.,mix(.62,1.,smoothstep(.0,4.5,vWPos.y)),wallv)*mix(1.,.86,uWet);
 /* thirty monsoons: black runs from the roofline, damp patches, soot under each ledge. How much depends on when it was last painted */
 if(wallv>.5&&vLy.y<.5&&vEx.z>.01){ float al=dot(vWPos,T_),ft=max(0.,vEx.x-vWPos.y); vec4 n1=texture2D(uNoise,vec2(al/7.3,vWPos.y/90.)+vTn.a*3.1),n2=texture2D(uNoise,vec2(al/1.9,vWPos.y/31.)+vTn.a*1.7),n3=texture2D(uNoise,vec2(al,vWPos.y*.8)/13.+vTn.a*5.3); float run=smoothstep(.46,.74,n1.r*.5+n2.r*.5),s=run*exp(-ft/(.5+5.*n1.g*vEx.z))*1.1+.5*exp(-ft/.40)*smoothstep(.35,.65,n2.g)+.42*smoothstep(.56,.76,n3.r*.7+n3.g*.3)+.30*smoothstep(.6,1.,fract(vF.y))*smoothstep(.45,.7,n2.r); s=clamp(s*vEx.z,0.,.82)*(1.-gm*.8); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.20,.215,.185)+vec3(.010,.011,.008),s); }
 vec3 shopC=vec3(-1.); if(vLy.y>.5&&vLy.y<1.5){ vec2 q0=fract(vF); vec2 ij=mod(floor(vF),4.); float kk=ij.x+(3.-ij.y)*4.; float dz=distance(vWPos,cameraPosition); if(mod(kk,5.)<3.5&&q0.x>.052&&q0.x<.948&&q0.y>.03&&q0.y<.828&&dz<75.){ vec3 vd=normalize(vWPos-cameraPosition); vec3 rd=vec3(dot(vd,Tw0(vGN)),vd.y*vLy.w,max(1e-3,-dot(vd,vGN))); shopC=shop(vF,q0,rd,vLy.x,kk); diffuseColor.rgb=shopC*.22; } }
 /* grain of real plaster when you stand close, so a painted wall never turns to blur */ float nk_=wallv*(1.-gm*step(vLy.y,.5))*step(shopC.x,-.5)*(1.-smoothstep(5.,20.,distance(vWPos,cameraPosition))); vec2 nk2=vec2(0.); vec2 dq_=vec2(dot(vWPos,Tw0(vGN)),vWPos.y),ex_=dFdx(dq_),ey_=dFdy(dq_); if(nk_>.01){ const float PL_=${K.plaster}.,CO_=${K.sand}.; vec3 av_=textureLod(uKitA,vec3(.5,.5,CO_),9.).rgb; vec4 g1=textureGrad(uKitA,vec3(dq_/2.3,CO_),ex_/2.3,ey_/2.3),g2=textureGrad(uKitA,vec3(dq_/.61+.37,CO_),ex_/.61,ey_/.61); diffuseColor.rgb*=mix(vec3(1.),clamp(mix(vec3(1.),g1.rgb/av_,.55),.6,1.4)*clamp(mix(vec3(1.),g2.rgb/av_,.45),.6,1.4),nk_); nk2=((textureGrad(uKitN,vec3(dq_/2.3,PL_),ex_/2.3,ey_/2.3).xy*2.-1.)*.45+(textureGrad(uKitN,vec3(dq_/.61+.37,CO_),ex_/.61,ey_/.61).xy*2.-1.)*.55)*nk_; }`,
    rough:
      'roughnessFactor=mix(fN.b*mix(1.,.78,uWet),.07,gm*step(vLy.y,.5)); if(shopC.x>=0.) roughnessFactor=.95; if(vLy.y>1.5) roughnessFactor*=mix(1.,.45,uWet);',
    norm: 'vec3 Tw=normalize(cross(vec3(0.,1.,0.),vGN)+vec3(1e-5)); vec2 nm=fN.xy*2.-1.; if(shopC.x>=0.) nm=vec2(0.); if(wallv>.5){ vec2 wc=floor(vF); vec2 wt=(vec2(h21(wc+3.1),h21(wc*1.3+8.7))-.5)*.055*gm; vec3 nw=normalize(vGN+(Tw*(nm.x+wt.x+nk2.x)+vec3(0.,1.,0.)*(nm.y+wt.y+nk2.y))*1.1); normal=normalize((viewMatrix*vec4(nw,0.)).xyz); }',
    phys: 'material.specularColor=mix(material.specularColor,vec3(.16),gm*step(vLy.y,.5));',
    ao: 'float ao_=mix(1.,.62,smoothstep(.0,.55,dep_)*(1.-gm*.6)); reflectedLight.directDiffuse*=sh_; reflectedLight.directSpecular*=sh_; reflectedLight.indirectDiffuse*=ao_;',
    emis: `vec2 cell=floor(uv_); float sd=floor(vTn.a*255.+.5); float h1=h21(cell+sd*1.37),h2=h21(cell*1.7+sd*2.11+3.3);
      if(vLy.y<.5){ if(gm>.35){ float lit=step(h1,uLit*vLy.z*2.); vec3 lc=mix(vec3(1.,.50,.17),vec3(.58,.82,1.)*.8,step(.70,h2)); lc=mix(lc,vec3(1.,.68,.36),step(.38,h2)*step(h2,.70)); vec3 vd=normalize(vWPos-cameraPosition); vec3 rd=vec3(dot(vd,Tw0(vGN)),vd.y*vLy.w,-dot(vd,vGN)*.8); totalEmissiveRadiance+=room(fract(uv_),rd,h2,h1*3.-floor(h1*3.),lc)*lit*gm*(.55+.6*h2)*uGlow; } }
      else if(vLy.y<1.5){ if(shopC.x>=0.) totalEmissiveRadiance+=shopC*mix(.10,.66,step(h1,.90))*uGlow; else totalEmissiveRadiance+=fA.rgb*fA.a*step(h1,.86)*.62*uGlow; }`,
  });
  {
    const f = MAT.fac.onBeforeCompile;
    MAT.fac.onBeforeCompile = s => {
      f(s);
      s.fragmentShader = s.fragmentShader.replace(
        'vec3 room(',
        `vec3 Tw0(vec3 n){ return normalize(cross(vec3(0.,1.,0.),n)+vec3(1e-5)); }
/* a real shop behind the opening: goods on the back wall and both sides, counter with jars, tube lights, tiled floor */
vec3 shopTex(vec2 cell,vec2 p,float ly){ return texture(uFacA,vec3((cell+p)*.25,ly)).rgb; }
vec3 shop(vec2 uv,vec2 f,vec3 rd,float ly,float kk){ vec2 cell=floor(uv); float r=h21(cell*1.31+kk),D=.62+.25*r; vec2 s=rd.xy/rd.z; vec3 c; float x0=.052,x1=.948,y0=.03,y1=.828; float tx=((s.x>0.?x1:x0)-f.x)/(abs(s.x)<1e-4?1e-4:s.x),ty=((s.y>0.?y1:y0)-f.y)/(abs(s.y)<1e-4?1e-4:s.y); float t=min(D,min(tx,ty)); vec2 p=f+s*t; vec3 lc=r<.55?vec3(1.,.86,.66):vec3(.88,.97,1.);
 if(t==D){ c=shopTex(cell,clamp(p,vec2(.06,.05),vec2(.94,.82)),ly)*1.05; }
 else if(t==tx){ float w=t/D; c=shopTex(cell,vec2(.09+.80*fract(w*.9+r),clamp(p.y,.05,.82)),ly)*(.62+.25*w); }
 else if(s.y>0.){ c=vec3(.86,.84,.78)*.75; float l=smoothstep(.030,.012,abs(p.x-.34))+smoothstep(.030,.012,abs(p.x-.68)); c+=lc*l*step(.12*D,t)*step(t,.86*D)*2.6; }
 else { vec2 g=fract(vec2(p.x*7.,t*7.)); c=mix(vec3(.55,.50,.44),vec3(.36,.32,.29),step(.5,abs(step(.5,g.x)-step(.5,g.y))))*.6; }
 c*=lc*(.72+.5*smoothstep(.0,.6,p.y))*(1.-.35*smoothstep(.0,1.,abs(t/D-.5)*2.));
 float cx0=r<.5?x0:.40,cx1=r<.5?.60:x1,ch=.265; vec3 wood=mix(vec3(.36,.22,.12),vec3(.52,.55,.56),step(.62,fract(r*7.3)));
 vec2 a=f+s*.09; float tt=(ch-f.y)/(abs(s.y)<1e-4?-1e-4:s.y);
 if(t>.09&&a.x>cx0&&a.x<cx1&&a.y<ch){ c=wood*lc*(.45+.55*smoothstep(0.,ch,a.y)); if(a.y>ch-.035&&fract(r*13.)>.5) c=vec3(.8,.76,.66)*lc; float gl=step(.35,fract(r*5.))*step(.10,a.y)*step(a.y,ch-.05); if(gl>.5){ vec2 b=f+s*.17; c=mix(shopTex(cell,vec2(fract(b.x*1.7)*.8+.1,.30+fract(b.y*4.)*.5),ly)*.9*lc,c,.25)+vec3(.05,.06,.07); } }
 else if(s.y<0.&&tt>.09&&tt<.26&&t>tt){ vec2 b=f+s*tt; if(b.x>cx0&&b.x<cx1) c=vec3(.80,.77,.69)*lc*.85; }
 else { vec2 j=f+s*.16; if(t>.16&&j.x>cx0+.03&&j.x<cx1-.03&&j.y>ch&&j.y<ch+.115){ float n=floor(j.x*17.),u=fract(j.x*17.)-.5; float hh=.06+.055*h21(vec2(n,kk)); if(abs(u)<.36&&j.y<ch+hh&&h21(vec2(n,kk+3.))>.28){ vec3 jc=.5+.5*cos(6.28*(h21(vec2(n,kk+7.))+vec3(0.,.33,.67))); c=mix(vec3(.62,.55,.42),jc,.42)*lc*(.30+.55*(1.-abs(u+.12)*2.)); if(j.y>ch+hh-.018) c=mix(vec3(.62,.12,.08),vec3(.75,.68,.5),step(.5,h21(vec2(n,kk+11.))))*lc*.7; } } }
 return c; }
vec3 room(`,
      );
    };
  }

  /* WET GROUND: asphalt (roads) and paving share the water film + planar mirror */
  const wetEnv = `float mk=uReflOn*(1.-smoothstep(.30,.62,roughnessFactor)); if(mk>.01){ vec3 pr=mirror(mirrorUV(vWPos,Nw,mix(.16,.05,pud)),clamp(roughnessFactor*.92,.0,.62)); radiance=mix(radiance,pr*mix(1.25,1.12,pud),mk); }`;
  const roadOpt = {
    vp: 'attribute vec3 aMark; varying vec3 vMk;',
    vb: 'vMk=aMark;',
    u: { uHole: HOLES.t, uHoleR: HOLES.r },
    fp:
      GLSL_WET +
      `varying vec3 vMk; uniform highp sampler2D uHole; uniform float uHoleR;
/* how far a broken edge reaches in this direction, as a share of the circle: the same sum as holeE() in 11e_civicplan.js, which models the hollow below */
float holeE(vec2 d,float p){ float a=atan(d.x,d.y+1e-6); return .68+.09*sin(a*2.+p)+.055*sin(a*3.-p*2.3)+.032*sin(a*7.+p*1.7)+.016*sin(a*17.+p*3.1); }`,
    /* potholes, shafts and broken drains (11e_civicplan.js): near the player the road is really open there, farther off it only darkens. Rain fills the potholes: the eye ray is followed down to the water, so the level sinks as they dry */
    map: `float hd_=0.,hk_=0.,hw_=0.; { ivec2 hq_=ivec2(floor(vWPos.xz*.5)),hm_=hq_&511; vec4 ho_=texelFetch(uHole,hm_,0); if(ho_.a>0.){ ivec2 ht_=(hq_-hm_)/512+8; float id_=float(1+ht_.x*16+ht_.y),ds_=distance(vWPos,cameraPosition);
        for(int i=0;i<2;i++){ if(i==1) ho_=texelFetch(uHole,hm_+ivec2(0,512),0); if(abs(ho_.a*255.-id_)>.5) continue; vec2 hc_=(vec2(hq_)+.5)*2.+(ho_.xy*255.-128.)/63.; float hr_=ho_.z*1.275,l_=distance(vWPos.xz,hc_)/hr_; if(l_>1.) continue;
          if(mod(floor(ho_.z*255.+.5),2.)>.5){ if(ds_<uHoleR) discard; hd_=max(hd_,1.-smoothstep(.75,1.,l_)); continue; }
          float ph_=fract(hc_.x*.731+hc_.y*.477)*6.2832,e_=holeE(vWPos.xz-hc_,ph_); hk_=max(hk_,1.-smoothstep(e_,min(.999,e_+.30),l_)); if(l_>e_) continue;
          float dv_=.04+.085*hr_,wl_=smoothstep(.12,.66,uPool)*smoothstep(.08,.30,uWet)*mix(.3,1.,openSky(vWPos)),yw_=dv_*(1.04-1.0*wl_); vec3 vr_=(vWPos-cameraPosition)/ds_; vec2 q_=vWPos.xz+vr_.xz*(yw_/max(.05,-vr_.y)); float r2_=distance(q_,hc_)/(hr_*holeE(q_-hc_,ph_));
          if(wl_>.03&&r2_<.985&&dv_*(1.-.58*pow(max(r2_,1e-4)/.985,2.4))>yw_) hw_=1.; else if(ds_<uHoleR) discard; else hd_=1.; } } }
      vec2 gp=vWPos.xz; vec4 nA=texture2D(uAspN,gp/5.2),nB=texture2D(uAspN,gp.yx/17.3+.37); vec3 aA=texture2D(uAspA,gp/5.2).rgb,aB=texture2D(uAspA,gp.yx/17.3+.37).rgb;
      float lo=texture2D(uNoise,gp/83.).r*.60+texture2D(uNoise,gp/23.).g*.40; float op=openSky(vWPos),w0=uWet*mix(.20,1.,op),cn=coins(gp)*op,wl=max(w0,cn),pl=(.62-uPool)*.17; float pud=smoothstep(.523+pl,.590+pl,lo+(.5-nA.a)*.10)*smoothstep(.02,.16,uPool)*smoothstep(.10,.34,w0)*op; pud=max(pud,hw_); float dmp=wl*(.72+.28*smoothstep(.3,.55,lo)); float spt=uRain>.03?spatter(gp,distance(vWPos,cameraPosition))*op*smoothstep(.3,.8,wl):0.;
      vec3 alb=mix(aA,aB,.4)*(.8+.5*texture2D(uNoise,gp/140.).g); float wear=smoothstep(.28,.62,nB.a+.35*texture2D(uNoise,gp/3.1).a)*(1.-hk_); alb=mix(alb,vMk,step(.02,vMk.r)*(.35+.65*wear)); if(hk_>.01) alb*=mix(1.,clamp(.22+1.25*texture2D(uAspN,gp*1.3).a,.30,1.15),hk_*.85); diffuseColor.rgb=alb*mix(vMk.r>.02?1.:.80,.40,dmp); /* a drop on dry stone is dark, not shiny: the stone drinks it */ diffuseColor.rgb*=1.-.36*cn*(1.-w0); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.45+vec3(.004,.005,.006),pud); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.088,.070,.046),hw_*.86); diffuseColor.rgb+=vec3(.115,.118,.122)*spt; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.064,.050),hd_*.8);`,
    rough:
      'roughnessFactor=mix(mix(.88,(.24+.30*nA.b)*mix(1.,.58,smoothstep(.05,.55,uRain)*op),min(dmp,w0)),.035+.06*uRain,pud); if(vMk.r>.02) roughnessFactor*=.8;',
    norm: `vec2 nm=(nA.xy*2.-1.)*.55+(nB.xy*2.-1.)*.16; float fd=1./(1.+length(vViewPosition)*.02); nm*=fd; vec2 wv=((texture2D(uWaterN,gp/2.3+uTime*vec2(.02,.013)).xy+texture2D(uWaterN,gp/1.3-uTime*vec2(.017,.024)).xy)-1.)*.05*fd; if(uRain>.01&&fd>.35) wv+=ripples(gp)*(.07+.10*uRain)*smoothstep(0.,.10,uRain)*op; nm=mix(nm*mix(1.,.62,dmp),wv,pud); vec3 Nw=normalize(vec3(nm.x,1.,nm.y)); normal=normalize((viewMatrix*vec4(Nw,0.)).xyz);`,
    env: wetEnv,
    lampMul: '*2.6',
  };
  MAT.road = patch(std({}), 'road', roadOpt);
  MAT.paint = patch(std({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 }), 'road', roadOpt);
  /* bridge deck: same asphalt, lamp pools computed along its length */
  MAT.deck = patch(std({}), 'deck', {
    vp: 'attribute vec3 aMark; varying vec3 vMk; varying vec2 vDv;',
    vb: 'vMk=aMark; vDv=uv;',
    fp: GLSL_WET + 'varying vec3 vMk; varying vec2 vDv;',
    map: `vec2 gp=vWPos.xz; vec4 nA=texture2D(uAspN,gp/5.2); vec3 alb=texture2D(uAspA,gp/5.2).rgb; float lo=texture2D(uNoise,gp/83.).r*.60+texture2D(uNoise,gp/23.).g*.40; float wl=max(uWet,coins(gp)),pl=(.62-uPool)*.17; float pud=smoothstep(.55+pl,.62+pl,lo+(.5-nA.a)*.1)*smoothstep(.02,.16,uPool)*smoothstep(.10,.34,uWet); alb=mix(alb,vMk,step(.02,vMk.r)*.8); diffuseColor.rgb=alb*mix(vMk.r>.02?1.:.80,.45,wl);`,
    rough: 'roughnessFactor=mix(mix(.88,.30+.3*nA.b,uWet),.05+.06*uRain,pud);',
    norm: 'vec2 nm=(nA.xy*2.-1.)*.4/(1.+length(vViewPosition)*.02); nm=mix(nm,vec2(0.),pud); vec3 Nw=normalize(vec3(nm.x,1.,nm.y)); normal=normalize((viewMatrix*vec4(Nw,0.)).xyz);',
    env: 'float lz=abs(fract(vDv.y/30.)-.5)*30.; float lx=abs(abs(vDv.x)-9.); irradiance+=vec3(1.,.55,.18)*3.2*uLampK*lampGate(vWPos.xz)/(1.+(lz*lz+lx*lx)*.03);',
  });
  /* sidewalks, promenade, parks, sand: layer index per vertex, world-planar mapping */
  MAT.ground = patch(std({}), 'ground', {
    vp: 'attribute vec4 aGr; varying vec4 vGr;',
    vb: 'vGr=aGr;',
    fp: 'precision highp sampler2DArray; uniform sampler2DArray uKitA,uKitN; varying vec4 vGr;' + GLSL_WET,
    map: `vec2 gp=vWPos.xz; float ly=floor(vGr.x*255.+.5),sc=vGr.y*8.; vec4 kA=texture(uKitA,vec3(gp/sc,ly)),kN=texture(uKitN,vec3(gp/sc,ly)); vec4 kB=texture(uKitA,vec3(gp.yx/(sc*3.7)+.3,ly)); float lo=texture2D(uNoise,gp/47.).r*.55+texture2D(uNoise,gp/13.).g*.45; float hard=step(ly,13.5); float op=openSky(vWPos),w0=uWet*mix(.20,1.,op),cn=coins(gp)*op,wl=max(w0,cn),pl=(.62-uPool)*.15; float pud=smoothstep(.585+pl,.635+pl,lo+(.5-kA.a)*.12)*smoothstep(.02,.16,uPool)*smoothstep(.10,.34,w0)*hard*op; float dmp=wl*(.55+.45*smoothstep(.35,.6,lo)); float spt=uRain>.03?spatter(gp,distance(vWPos,cameraPosition))*op*smoothstep(.3,.8,wl):0.;
      diffuseColor.rgb=mix(kA.rgb,kB.rgb,.28)*(.62+.38*kA.a)*(.95+.45*texture2D(uNoise,gp/31.).g)*mix(1.,.74,dmp*mix(.6,1.,hard))*vGr.z*1.6; diffuseColor.rgb*=mix(1.,.5,pud)*(1.-.42*cn*(1.-w0)); diffuseColor.rgb+=vec3(.115,.118,.122)*spt;`,
    rough: 'roughnessFactor=mix(kN.b*mix(1.,mix(.9,.62,hard),min(dmp,w0)),.05,pud);',
    norm: 'float fd=1./(1.+length(vViewPosition)*.03); vec2 nm=mix((kN.xy*2.-1.)*.55*fd,((texture2D(uWaterN,gp/1.7+uTime*.02).xy)-.5)*.05,pud); if(uRain>.01&&fd>.4) nm+=ripples(gp)*(.06+.09*uRain)*smoothstep(0.,.10,uRain)*pud*op; vec3 Nw=normalize(vec3(nm.x,1.,nm.y)); normal=normalize((viewMatrix*vec4(Nw,0.)).xyz);',
    env: wetEnv,
    lampMul: '*1.7',
  });
  /* foliage cards */
  MAT.leaf = patch(std({ map: TEX.leaf.t, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.7 }), 'leaf', {
    vp: 'attribute float aSway;',
    vb: '#ifdef USE_INSTANCING\n float ph=instanceMatrix[3].x*.7+instanceMatrix[3].z*.5;\n#else\n float ph=0.;\n#endif\n vec2 wd_=normalize(uWind.xy+vec2(1e-4));\n#ifdef USE_INSTANCING\n wd_=(vec4(wd_.x,0.,wd_.y,0.)*instanceMatrix).xz;\n#endif\n float run_=uWind.w*.21+uT*.55; transformed.xz+=(vec2(sin(run_*1.7+ph+position.y),cos(run_*1.36+ph))*(1.+3.*uWind.z)+wd_*uWind.z*(3.2+2.6*sin(run_*.61+ph*.3)))*aSway*.09;',
    vm: '',
    rough: 'roughnessFactor*=mix(1.,.7,uWet);',
    norm: 'if(!gl_FrontFacing) normal=-normal;',
    emis: 'totalEmissiveRadiance+=diffuseColor.rgb*uSunCol*.10*max(0.,dot(normalize(vWPos-cameraPosition),uSun));',
  });
  makeVehicleMaterials();
  {
    const f = MAT.leaf.onBeforeCompile;
    MAT.leaf.onBeforeCompile = s => {
      f(s);
      s.uniforms.uT = GU.uTime;
      s.vertexShader = 'uniform float uT; uniform vec4 uWind;\n' + s.vertexShader;
    };
  }
}

/* ----- SKY ----- */
const GLSL_SKY = /* glsl */ `
uniform vec3 uZen,uMid,uHorS,uHorO,uCloudL,uCloudD; uniform float uStars,uCov;
vec3 skyBase(vec3 d){ float h=max(d.y,0.); float s=.5+.5*dot(normalize(d.xz+1e-5),normalize(uSun.xz)); float s2=pow(clamp(s,0.,1.),2.2); vec3 hor=mix(uHorO,uHorS,s2); vec3 c=mix(hor,uMid,smoothstep(0.,mix(.20,.36,s2),h)); c=mix(c,uZen,smoothstep(.12,.95,h)); float m=max(dot(d,uSun),0.); c+=uSunCol*(pow(m,3200.)*14.+pow(m,240.)*.55+pow(m,26.)*.30+pow(m,6.)*.12); return c; }
vec3 skyFull(vec3 d){ vec3 c=skyBase(d); if(d.y>.004){ vec2 q=d.xz/(d.y+.16); vec2 w=uTime*vec2(.0011,.0004); float n=texture2D(uNoise,q*.055+w).r*.62+texture2D(uNoise,q*.17-w*1.6).g*.28+texture2D(uNoise,q*.61+w).a*.10; vec2 sd=normalize(uSun.xz)*.5; float n2=texture2D(uNoise,(q+sd)*.055+w).r*.62+texture2D(uNoise,(q+sd)*.17-w*1.6).g*.28+.05; float den=smoothstep(mix(.435,.20,uCov),mix(.64,.46,uCov),n); float lit=clamp((n-n2)*4.2+.40-.55*smoothstep(.55,.85,n),0.,1.); float s=max(dot(normalize(d.xz),normalize(uSun.xz)),0.); vec3 cl=mix(uCloudD,uCloudL,lit*(.30+.70*pow(s,1.5))); cl+=uSunCol*pow(max(dot(d,uSun),0.),14.)*.5*(1.-den); float f=smoothstep(.0,.10,d.y); c=mix(c,cl,den*.88*f);
  if(uStars>.01){ vec2 g=d.xz/(d.y+.35)*210.; vec2 id=floor(g); float r=h21(id); c+=vec3(.8,.88,1.)*step(.9955,r)*(1.-smoothstep(.0,.42,length(fract(g)-.5)))*uStars*.42*fract(r*7919.)*(1.-den)*smoothstep(.18,.75,d.y); } }
  return c; }
`;
let skyMesh, seaMesh;
function makeSky() {
  const u = Object.assign({}, GU);
  const m = new THREE.ShaderMaterial({
    uniforms: u,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: true,
    toneMapped: false,
    vertexShader:
      'varying vec3 vWPos; varying vec3 vD; void main(){ vD=position; vWPos=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=gl_Position.w*.99999; }',
    fragmentShader:
      GLSL_SHARED +
      GLSL_SKY +
      'uniform float uEnvG; varying vec3 vD; void main(){ vec3 d=normalize(vD); vec3 c; if(d.y>-.002) c=skyFull(d); else c=mix(hazeColor(d),hazeColor(d)*.28,(1.-smoothstep(-.35,0.,d.y))); float b=exp(-abs(d.y)*mix(16.,9.,uRain)); c=mix(c,hazeColor(d),b*.78); c=mix(c,vec3(dot(c,vec3(.30,.59,.11)))*vec3(1.05,1.,.94),uEnvG); gl_FragColor=vec4(c,1.); }',
  });
  skyMesh = new THREE.Mesh(new THREE.SphereGeometry(4200, 48, 24), m);
  skyMesh.frustumCulled = false;
  skyMesh.renderOrder = 50;
  return skyMesh;
}
/* ----- SEA ----- */
function makeSea() {
  const g = new THREE.PlaneGeometry(1, 1, 1, 1);
  g.rotateX(-PI / 2);
  const m = new THREE.ShaderMaterial({
    uniforms: Object.assign({}, GU),
    toneMapped: false,
    vertexShader:
      'varying vec3 vWPos; void main(){ vec4 w=modelMatrix*vec4(position,1.); vWPos=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader:
      GLSL_SHARED +
      GLSL_WET +
      GLSL_SKY +
      `uniform vec3 uSea; void main(){ vec3 V=cameraPosition-vWPos; float dist=length(V); V/=dist; vec2 p=vWPos.xz; float t=uTime;
      vec3 a=texture2D(uWaterN,p/23.+t*vec2(.016,.021)).xyz,b=texture2D(uWaterN,p/8.7-t*vec2(.023,.013)).xyz,c=texture2D(uWaterN,p.yx/71.+t*vec2(.006,-.004)).xyz,e=texture2D(uWaterN,p/190.-t*.0015).xyz;
      vec2 n=(a.xy-.5)*1.1+(b.xy-.5)*.75*(1.-smoothstep(30.,260.,dist))+(c.xy-.5)*1.3+(e.xy-.5)*.8; float k=mix(.34,.11,smoothstep(20.,900.,dist)); vec3 N=normalize(vec3(n.x*k,1.,n.y*k));
      float nv=max(dot(N,V),0.); float F=.02+.98*pow(clamp(1.-nv,0.,1.),5.); F=mix(F,min(F,.72),.6);
      vec2 uv=mirrorUV(vWPos,N,.13); vec3 R=reflect(-V,N); R.y=abs(R.y)+.015; R=normalize(R); vec3 sk=skyBase(R);
      vec3 rf=mix(sk,mirror(uv,.10+.18*(1.-smoothstep(60.,1500.,dist))),uReflOn*.86);
      vec3 H=normalize(V+uSun); float gl=pow(max(dot(N,H),0.),420.)*7.+pow(max(dot(N,H),0.),60.)*.35;
      float crest=smoothstep(.62,.95,a.z*.6+c.z*.5); vec3 body=uSea*(.75+.8*crest)+uSunCol*.03*crest; vec3 col=mix(body,rf,F)+uSunCol*gl*smoothstep(0.,.03,uSun.y)*.9;
      float foam=smoothstep(.80,.97,a.z*.55+b.z*.5)*(1.-smoothstep(40.,260.,dist)); col=mix(col,vec3(.42,.46,.52)*(.5+uSunCol*.6),foam*.32); col+=lampAt(p)*.05*uLampK;
      gl_FragColor=vec4(applyHaze(col,vWPos),1.); }`,
  });
  seaMesh = new THREE.Mesh(g, m);
  seaMesh.scale.set(9000, 1, 9000);
  seaMesh.position.y = SEA_Y;
  seaMesh.layers.set(LAYER_NOREF);
  seaMesh.frustumCulled = false;
  seaMesh.renderOrder = 20;
  return seaMesh;
}

/* ----- time of day palettes ----- */
const lin = (r, g, b) => new C3(r, g, b);
const TOD = [
  {
    name: 'Golden hour',
    shade: 1.42,
    fill: lin(0.27, 0.225, 0.2),
    beam: 0.34,
    flare: 0.62,
    sunEl: 5.2,
    sunAz: 249,
    sun: lin(1.0, 0.5, 0.2),
    sunI: 3.7,
    zen: lin(0.045, 0.105, 0.24),
    mid: lin(0.2, 0.25, 0.4),
    horS: lin(1.45, 0.6, 0.2),
    horO: lin(0.36, 0.27, 0.37),
    cl: lin(1.35, 0.56, 0.28),
    cd: lin(0.115, 0.125, 0.19),
    fogA: lin(0.2, 0.19, 0.27),
    fogB: lin(1.02, 0.46, 0.19),
    fogD: 0.0005,
    lampK: 1.0,
    lit: 0.46,
    glow: 1.0,
    env: 1.15,
    exp: 1.0,
    sea: lin(0.01, 0.03, 0.052),
    stars: 0,
  },
  {
    name: 'Blue hour',
    shade: 1.12,
    fill: lin(0.12, 0.1, 0.097),
    beam: 0.7,
    flare: 0.85,
    sunEl: 0.4,
    sunAz: 252,
    sun: lin(1.0, 0.36, 0.16),
    sunI: 0.55,
    zen: lin(0.012, 0.036, 0.115),
    mid: lin(0.052, 0.092, 0.205),
    horS: lin(0.62, 0.22, 0.13),
    horO: lin(0.085, 0.095, 0.185),
    cl: lin(0.42, 0.17, 0.16),
    cd: lin(0.026, 0.036, 0.078),
    fogA: lin(0.052, 0.067, 0.125),
    fogB: lin(0.32, 0.145, 0.115),
    fogD: 0.00054,
    lampK: 1.15,
    lit: 0.62,
    glow: 1.0,
    env: 1.0,
    exp: 1.25,
    sea: lin(0.004, 0.014, 0.032),
    stars: 0.25,
  },
  {
    name: 'Night',
    fill: lin(0.06, 0.05, 0.046),
    beam: 1,
    flare: 1,
    sunEl: 24,
    sunAz: 205,
    sun: lin(0.42, 0.55, 0.95),
    sunI: 0.22,
    zen: lin(0.0035, 0.007, 0.018),
    mid: lin(0.01, 0.015, 0.034),
    horS: lin(0.055, 0.042, 0.046),
    horO: lin(0.045, 0.036, 0.042),
    cl: lin(0.05, 0.044, 0.052),
    cd: lin(0.011, 0.013, 0.022),
    fogA: lin(0.026, 0.024, 0.032),
    fogB: lin(0.036, 0.031, 0.036),
    fogD: 0.00058,
    lampK: 1.4,
    lit: 0.66,
    glow: 1.05,
    env: 1.6,
    exp: 1.55,
    sea: lin(0.0016, 0.005, 0.012),
    stars: 0.8,
  },
];
