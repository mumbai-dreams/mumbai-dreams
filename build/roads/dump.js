/* runs in sim.js: writes what stands where */
const fs=require('fs'),path=require('path');module.exports=async({ev})=>{const r=await ev(()=>{
 const f=(v,k=100)=>Math.round(v*k)/k,A=a=>Array.from(a,v=>f(v));const S=SOLID,n=S.x.length,o={};
 o.solid={x:A(S.x),z:A(S.z),hw:A(S.hw),hd:A(S.hd),c:Array.from(S.c,v=>f(v,1e4)),s:Array.from(S.s,v=>f(v,1e4)),h:A(S.h),r:A(S.r),t:SRC_TAG.slice(0,n)};
 o.nodes=[A(MAP.nx),A(MAP.nz)];o.edges=MAP.edges.map(e=>({i:e.i,a:e.a,b:e.b,cls:e.cls,two:e.two,name:e.name,hw:e.hw,len:f(e.len),quay:!!e.quay,p:A(e.p)}));o.names=MAP.names;
 o.blocks=MAP.blocks.map(A);o.btype=Array.from(MAP.btype);o.medians=MAP.medians.map(A);o.land=A(MAP.land);o.beach=MAP.beach.map(A);o.infill=MAP.infill.map(A);
 o.bld={x:A(MAP.bx),z:A(MAP.bz),yaw:Array.from(MAP.bYaw,v=>f(v,1e4)),w:A(MAP.bw),d:A(MAP.bd),n:MAP.nb,fl:Array.from(MAP.bf),st:Array.from(MAP.bs),zn:Array.from(MAP.bzn),bg:Array.from(MAP.bg)};
 o.lamps={x:A(MAP.lamps.x),z:A(MAP.lamps.z),t:Array.from(MAP.lamps.t),yaw:A(MAP.lamps.yaw)};o.trees={x:A(MAP.trees.x),z:A(MAP.trees.z),t:Array.from(MAP.trees.t),s:A(MAP.trees.s)};o.props={x:A(MAP.props.x),z:A(MAP.props.z),t:Array.from(MAP.props.t),yaw:A(MAP.props.yaw),w:A(MAP.props.w)};
 o.parked=PARKED.map(p=>({t:p.type,x:f(p.x),z:f(p.z),yaw:f(p.yaw)}));o.moving=PROPS.map(p=>({k:p.kind,x:f(p.x),z:f(p.z),r:p.r,y:p.y}));
 o.stops=BUSN.stops.map(q=>({e:q.e.i,d:q.d,s:f(q.s),x:f(q.x),z:f(q.z),pole:q.pole}));
 o.posts=TL.P.map(p=>({x:f(p.x),z:f(p.z),y:f(p.y),t:p.t,yaw:f(p.yaw),e:p.a.e.i,d:p.a.d}));o.zeb=SIG.zeb.map(z=>({x:f(z.x),z:f(z.z),dx:f(z.dx,1e3),dz:f(z.dz,1e3),l:f(z.l),r:f(z.r),e:z.a.e.i,d:z.a.d}));if(typeof RPAINT!=='undefined'&&RPAINT.zeb.length)o.roadZebras=RPAINT.zeb.map(z=>({x:f(z.x),z:f(z.z),dx:f(z.dx,1e3),dz:f(z.dz,1e3),l:f(z.l),r:f(z.r),e:z.e,d:z.d,sig:z.sig?1:0}));o.sig=SIG.J.map(J=>({x:f(J.x),z:f(J.z),n:J.A.length}));
 o.rasta=RASTA.list.map(q=>({k:q.k,i:q.i,x:f(q.x),z:f(q.z),y:f(q.y),yaw:f(q.yaw),hw:q.hw,hd:q.hd}));o.holes=(typeof potholes==='function'?potholes():[]).map(p=>[f(p.x),f(p.z),f(p.r),f(p.d,1e3)]);
 o.closed=[...TR.closed];o.br=BR.P.map(p=>[f(p.x),f(p.z),f(p.y),f(p.dx,1e3),f(p.dz,1e3)]);o.brhw=BR.hw;
 /* the railway: open cutting or covered, and the height of the ground a wheel would find on every street, every 2 m, at the middle and at both sides */
 o.ground=[];const q={};for(const e of MAP.edges){if(e.cls===6)continue;const L=[],m=Math.max(1,Math.ceil(e.len/2));for(let i=0;i<=m;i++){edgeAt(e,e.len*i/m,q);for(const k of [-1,-.5,0,.5,1]){const w=k*(e.hw-.3),x=q.x+q.dz*w,z=q.z-q.dx*w;const g=groundAt(x,z,.6);if(Math.abs(g)>.02)L.push([i,k,f(g)]);}}if(L.length)o.ground.push([e.i,m,L]);}
 o.turf=TURF.map(t=>({x:f(t.ax??t.x),z:f(t.az??t.z)}));o.lmk={};for(const k in LMK){const l=LMK[k];if(l&&l.x!==undefined)o.lmk[k]=[f(l.x),f(l.z),l.r||0];}
 o.shops=typeof SHOPS!=='undefined'&&Array.isArray(SHOPS)?SHOPS.length:0;return JSON.stringify(o);});
 const file=path.resolve(process.cwd(),process.env.OUT||'out/world.json');fs.writeFileSync(file,r);console.log('written',file,(r.length/1e6).toFixed(1),'MB');};
