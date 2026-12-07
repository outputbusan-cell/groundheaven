/* ONE WORLD (12/4 v26): 페이지 전체를 하나의 3D 공간으로.
   한 무리의 빛 입자가 챕터마다 모양을 바꾼다: 유니콘 → 나선 → 별밭 → 바닥 → 구 → 바이닐 → 두 개의 반지 → 유니콘.
   raw WebGL(라이브러리 없음). 모션 줄이기 설정이면 멈춘 한 장면만 그린다. */
(function(){
'use strict';
const cv=document.getElementById('world'); if(!cv) return;
const gl=cv.getContext('webgl',{antialias:false,alpha:true,premultipliedAlpha:false,powerPreference:'high-performance'});
if(!gl){cv.remove();return;}
const RM=false/*v37: motion always on (호)*/;
const MOB=matchMedia('(max-width: 760px)').matches;
const N=MOB?9000:22000;
const TAU=Math.PI*2;
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
const gauss=()=>{let u=rnd()||1e-6,v=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(TAU*v);};

/* ---------- shapes ---------- */
function unicorn(){
  // side profile facing right; parts are capsules (a->b, ra->rb) and spheres, sampled on their surface
  const P=[];
  const caps=[
    // body, chest, rump
    {a:[-.75,.30,0],b:[.78,.26,0],ra:.40,rb:.40,w:5},
    {a:[.72,.22,0],b:[.72,.22,0],ra:.43,rb:.43,w:1.6},
    {a:[-.80,.33,0],b:[-.80,.33,0],ra:.44,rb:.44,w:1.6},
    // neck, head, muzzle
    {a:[.86,.48,0],b:[1.22,1.15,0],ra:.25,rb:.17,w:1.6},
    {a:[1.16,1.22,0],b:[1.62,.98,0],ra:.17,rb:.115,w:1.1},
    // ears
    {a:[1.13,1.32,.07],b:[1.06,1.55,.07],ra:.05,rb:.01,w:.12},
    {a:[1.13,1.32,-.07],b:[1.08,1.53,-.07],ra:.05,rb:.01,w:.12},
    // legs: front left raised, front right planted, hind pair
    {a:[.84,-.02,.17],b:[1.12,-.40,.17],ra:.12,rb:.09,w:.6},{a:[1.12,-.40,.17],b:[1.00,-.80,.17],ra:.09,rb:.07,w:.5},
    {a:[.66,-.02,-.17],b:[.70,-.58,-.17],ra:.12,rb:.09,w:.6},{a:[.70,-.58,-.17],b:[.72,-1.12,-.17],ra:.09,rb:.07,w:.6},
    {a:[-.82,.02,.17],b:[-.98,-.55,.17],ra:.15,rb:.09,w:.7},{a:[-.98,-.55,.17],b:[-.88,-1.12,.17],ra:.09,rb:.07,w:.6},
    {a:[-.62,.02,-.17],b:[-.58,-.58,-.17],ra:.14,rb:.09,w:.7},{a:[-.58,-.58,-.17],b:[-.66,-1.12,-.17],ra:.09,rb:.07,w:.6}
  ];
  const tot=caps.reduce((s,c)=>s+c.w,0);
  const nBody=Math.floor(N*.70), nHorn=Math.floor(N*.07), nMane=Math.floor(N*.12), nTail=N-nBody-nHorn-nMane;
  for(const c of caps){
    const n=Math.round(nBody*c.w/tot);
    for(let i=0;i<n;i++){
      const t=rnd(); const r=c.ra+(c.rb-c.ra)*t;
      const x=c.a[0]+(c.b[0]-c.a[0])*t, y=c.a[1]+(c.b[1]-c.a[1])*t, z=c.a[2]+(c.b[2]-c.a[2])*t;
      let dx=gauss(),dy=gauss(),dz=gauss();const l=Math.hypot(dx,dy,dz)||1;
      const k=r*(.96+rnd()*.06)/l; P.push(x+dx*k,y+dy*k,z+dz*k*.92);
    }
  }
  // horn: spiral cone
  const h0=[1.30,1.40,0],h1=[1.76,2.12,0];
  for(let i=0;i<nHorn;i++){
    const t=Math.pow(rnd(),.8), r=.075*(1-t);
    const a=t*TAU*7+(rnd()<.6?0:Math.PI)+rnd()*.25;
    const x=h0[0]+(h1[0]-h0[0])*t, y=h0[1]+(h1[1]-h0[1])*t;
    // perpendicular frame of the horn axis (in xy) + z
    const ax=h1[0]-h0[0], ay=h1[1]-h0[1], al=Math.hypot(ax,ay); const px=-ay/al, py=ax/al;
    P.push(x+px*Math.cos(a)*r, y+py*Math.cos(a)*r, Math.sin(a)*r);
  }
  // mane: strands from the crest flowing back
  for(let i=0;i<nMane;i++){
    const s=rnd(); // along crest
    const bx=1.24-.42*s, by=1.30-.78*s;
    const L=rnd()*(.55+.3*s), ph=rnd()*TAU;
    const x=bx-L*.75, y=by-L*.35+Math.sin(L*6+ph)*.05;
    const z=(rnd()-.5)*.28+Math.sin(L*5+s*9)*.06;
    P.push(x,y,z);
  }
  // tail: long flowing strands
  for(let i=0;i<nTail;i++){
    const L=Math.pow(rnd(),.7), sp=(rnd()-.5);
    const x=-1.16-L*.85-sp*.12, y=.52-L*1.05+Math.sin(L*5+sp*3)*.12;
    const z=sp*.30*L+Math.sin(L*7)*.05;
    P.push(x,y,z);
  }
  // centre and scale
  for(let i=0;i<P.length;i+=3){P[i]=(P[i]-.2)*1.12;P[i+1]=(P[i+1]-.35)*1.12;P[i+2]*=1.12;}
  return P;
}
function helix(){const P=[];for(let i=0;i<N;i++){const s=rnd();const t=s*TAU*3.2;const k=rnd();
  if(k<.80){const st=(k<.40?0:Math.PI);const r=1.25+gauss()*.035;P.push(Math.cos(t+st)*r,(s-.5)*4.6,Math.sin(t+st)*r);}
  else{const u=rnd()*2-1;const tt=Math.round(t/(TAU/14))*(TAU/14);P.push(Math.cos(tt)*1.25*u,((tt/(TAU*3.2))-.5)*4.6,Math.sin(tt)*1.25*u);} }return P;}
function sphere(){const P=[];const g=Math.PI*(3-Math.sqrt(5));for(let i=0;i<N;i++){const y=1-(i/(N-1))*2;const r=Math.sqrt(1-y*y);const t=g*i;
  const band=(rnd()<.35)?Math.round(y*9)/9:y; const rr=Math.sqrt(1-band*band);
  const R=1.55*(1+gauss()*.006); if(rnd()<.35)P.push(Math.cos(t)*rr*R,band*R,Math.sin(t)*rr*R); else P.push(Math.cos(t)*r*R,y*R,Math.sin(t)*r*R);}return P;}
function floor(){const P=[];const S=6.5;for(let i=0;i<N;i++){let x=(rnd()-.5)*2*S,z=(rnd()-.5)*2*S*1.4;
  if(rnd()<.7){if(rnd()<.5)x=Math.round(x/.5)*.5;else z=Math.round(z/.5)*.5;}P.push(x,-1.25,z-2);}return P;}
function vinyl(){const P=[];for(let i=0;i<N;i++){const k=rnd();let r;
  if(k<.08)r=.18+rnd()*.32;else r=.55+Math.floor(rnd()*34)*.045+gauss()*.004;
  const a=rnd()*TAU;const x=Math.cos(a)*r,z=Math.sin(a)*r;
  // tilt toward camera
  const tl=.95;P.push(x, z*Math.sin(tl)*-1, z*Math.cos(tl));}return P;}
function rings(){const P=[];for(let i=0;i<N;i++){const two=i%2;const R=1.05,rt=.07+rnd()*.02;const u=rnd()*TAU,v=rnd()*TAU;
  let x=(R+rt*Math.cos(v))*Math.cos(u),y=(R+rt*Math.cos(v))*Math.sin(u),z=rt*Math.sin(v);
  if(two){const yy=y;y=z;z=yy;x+=1.05;}else{x-=.0;} // interlocked: second ring rotated 90deg about x, shifted
  // tilt the pair
  const a=.45;const cx=x-.52;P.push(cx*Math.cos(a)-y*Math.sin(a), cx*Math.sin(a)+y*Math.cos(a), z);}return P;}
function field(){const P=[];for(let i=0;i<N;i++){const r=2.5+Math.pow(rnd(),.6)*7;let x=gauss(),y=gauss(),z=gauss();const l=Math.hypot(x,y,z)||1;P.push(x/l*r,y/l*r*.7,z/l*r-3);}return P;}

const SH={unicorn:unicorn(),helix:helix(),field:field(),floor:floor(),sphere:sphere(),vinyl:vinyl(),rings:rings()};
const NAMES=Object.keys(SH);

/* ---------- GL ---------- */
const vs=`
precision highp float;
attribute vec3 p0;attribute vec3 p1;attribute vec3 p2;attribute vec3 p3;attribute vec3 p4;attribute vec3 p5;attribute vec3 p6;attribute float rnd;
uniform float w0,w1,w2,w3,w4,w5,w6;uniform float uT,uScat,uSize,uPR,uI;uniform mat4 uP,uV,uM;uniform vec3 uMouse;uniform float uMR;
varying float vA;varying vec3 vC;
vec3 pal(float t){return .5+.5*cos(6.2831*(vec3(.0,.33,.67)+t));}
void main(){
  vec3 p=p0*w0+p1*w1+p2*w2+p3*w3+p4*w4+p5*w5+p6*w6;
  float ph=rnd*61.0;
  p+=vec3(sin(uT*.7+ph+p.y*2.1),cos(uT*.6+ph*1.3+p.x*2.0),sin(uT*.5+ph*.7+p.z*1.7))*(.012+uScat*.55*rnd);
  if(p.y<-1.2&&p3.y<-1.2) p.y+=sin(p.x*1.3+uT*.9)*.08+cos(p.z*1.1+uT*.7)*.08; // floor wave
  vec4 wp=uM*vec4(p,1.);
  vec3 d=wp.xyz-uMouse;float dl=length(d.xy);
  wp.xyz+=normalize(d+vec3(0.,0.,.001))*uMR*smoothstep(.9,0.,dl)*.35;
  vec4 mv=uV*wp;gl_Position=uP*mv;
  gl_PointSize=uSize*(.55+rnd*.9)*uPR/max(.4,-mv.z);
  float scan=.72+.28*smoothstep(.0,.25,abs(fract(p.y*1.6-uT*.18)-.5));
  vA=uI*scan*(.35+.65*rnd)*smoothstep(16.,4.,-mv.z);
  vC=mix(pal(p.y*.16+p.x*.07+uT*.03+rnd*.18),vec3(1.),.42);
}`;
const fs=`
precision mediump float;varying float vA;varying vec3 vC;
void main(){vec2 c=gl_PointCoord-.5;float d=length(c);float a=smoothstep(.5,.0,d);a*=a;gl_FragColor=vec4(vC*a*vA,a*vA);}`;
function sh(t,src){const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(s));return null;}return s;}
const pr=gl.createProgram();const a=sh(gl.VERTEX_SHADER,vs),b=sh(gl.FRAGMENT_SHADER,fs);if(!a||!b){cv.remove();return;}
gl.attachShader(pr,a);gl.attachShader(pr,b);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){cv.remove();return;}
gl.useProgram(pr);
NAMES.forEach((k,i)=>{const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);const arr=new Float32Array(N*3);arr.set(SH[k].slice(0,N*3));gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW);const loc=gl.getAttribLocation(pr,'p'+i);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);});
{const r=new Float32Array(N);for(let i=0;i<N;i++)r[i]=rnd();const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,r,gl.STATIC_DRAW);const loc=gl.getAttribLocation(pr,'rnd');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,1,gl.FLOAT,false,0,0);}
const U={};['w0','w1','w2','w3','w4','w5','w6','uT','uScat','uSize','uPR','uI','uP','uV','uM','uMouse','uMR'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.disable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);

/* ---------- math ---------- */
function persp(f,asp,n,fa){const t=1/Math.tan(f/2);return [t/asp,0,0,0,0,t,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0];}
function mul(a,b){const o=new Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s;}return o;}
function rotY(t){const c=Math.cos(t),s=Math.sin(t);return [c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1];}
function rotX(t){const c=Math.cos(t),s=Math.sin(t);return [1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1];}
function tr(x,y,z){return [1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1];}
function sc(k){return [k,0,0,0,0,k,0,0,0,0,k,0,0,0,0,1];}

/* ---------- chapters: which shape, where, how bright ---------- */
// [selector, shape, x offset (desktop), intensity, scale, spin]
const CH=[
 ['#top','unicorn',1.15,1.25,1.08,.10],
 ['#index','helix',0,.42,1.0,.30],
 ['#works','field',0,.55,1,.02],
 ['#posters','field',0,.45,1,.02],
 ['#for','unicorn',1.75,.55,.78,.12],
 ['#exhibitions','floor',0,.55,1,0],
 ['#cases','sphere',1.9,.40,.9,.10],
 ['#made','floor',0,.50,1,0],
 ['#archive','floor',0,.65,1,0],
 ['#dj','vinyl',1.7,.75,1.05,.55],
 ['#book','field',0,.45,1,.02],
 ['#ai','sphere',1.9,.45,.9,.18],
 ['#wedding','rings',0,.85,1.15,.22],
 ['#next','field',0,.5,1,.03],
 ['#cv','field',0,.35,1,.02],
 ['#press','field',0,.4,1,.02],
 ['#contact','unicorn',1.9,.8,.9,.10]
].map(c=>({el:document.querySelector(c[0]),k:NAMES.indexOf(c[1]),x:c[2],i:c[3],s:c[4],sp:c[5]})).filter(c=>c.el&&c.k>=0);

const W=new Float32Array(7);W[0]=1;
let cur=CH[0], scat=0, tx=cur.x, ti=cur.i, ts=cur.s, tsp=cur.sp, mx=0,my=0,emx=0,emy=0, mr=0, rotA=0, last=performance.now(), vis=true, introOn=document.body.classList.contains('in-on');
let pr_=Math.min(devicePixelRatio||1,MOB?1.5:2);
function size(){const w=innerWidth,h=innerHeight;cv.width=Math.round(w*pr_);cv.height=Math.round(h*pr_);gl.viewport(0,0,cv.width,cv.height);}
size();addEventListener('resize',size);
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=-(e.clientY/innerHeight*2-1);mr=1;},{passive:true});
document.addEventListener('visibilitychange',()=>{vis=!document.hidden;if(vis)loop();});

function pick(){const mid=innerHeight*.5;let best=CH[0];for(const c of CH){const r=c.el.getBoundingClientRect();if(r.top<=mid&&r.bottom>mid){best=c;break;} if(r.top<=mid)best=c;}return best;}
let prevK=cur.k;
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  const c=pick();
  if(c!==cur){cur=c;if(c.k!==prevK){scat=1;prevK=c.k;}}
  const desk=innerWidth>900;
  tx+=((desk?cur.x:0)-tx)*Math.min(1,dt*2.2);ti+=((desk?cur.i:cur.i*.95)-ti)*Math.min(1,dt*2);ts+=(cur.s*(desk?1:.72)-ts)*Math.min(1,dt*2);tsp+=(cur.sp-tsp)*Math.min(1,dt);
  for(let i=0;i<7;i++){const tgt=i===cur.k?1:0;W[i]+=(tgt-W[i])*Math.min(1,dt*(RM?60:1.6));}
  scat+=(0-scat)*Math.min(1,dt*1.1);
  emx+=(mx-emx)*Math.min(1,dt*3);emy+=(my-emy)*Math.min(1,dt*3);mr*=Math.pow(.25,dt);
  rotA+=dt*(RM?0:tsp);
  const t=RM?0:now/1000;
  const asp=cv.width/cv.height;
  const P=persp(.62,asp,.1,60);
  const V=mul(tr(0,0,-7.2),mul(rotX(emy*.10),rotY(emx*.16)));
  const sway=cur.k===0?Math.sin(t*.35)*.35-.25:0;
  const M=mul(tr(tx,0,0),mul(rotY(rotA+sway),sc(ts)));
  gl.clear(gl.COLOR_BUFFER_BIT);
  for(let i=0;i<7;i++)gl.uniform1f(U['w'+i],W[i]);
  gl.uniform1f(U.uT,t);gl.uniform1f(U.uScat,scat);gl.uniform1f(U.uSize,MOB?16:19);gl.uniform1f(U.uPR,pr_);gl.uniform1f(U.uI,ti*(introOn?.0:1));
  gl.uniformMatrix4fv(U.uP,false,P);gl.uniformMatrix4fv(U.uV,false,V);gl.uniformMatrix4fv(U.uM,false,M);
  // mouse in world plane z=0 (approx)
  const hh=Math.tan(.31)*7.2;gl.uniform3f(U.uMouse,emx*hh*asp,emy*hh,0);gl.uniform1f(U.uMR,RM?0:mr);
  gl.drawArrays(gl.POINTS,0,N);
}
function loop(){if(!vis)return;frame(performance.now());if(!RM)requestAnimationFrame(loop);}
if(RM){addEventListener('scroll',()=>requestAnimationFrame(()=>frame(performance.now())),{passive:true});}
// after intro closes, fade the world in
const ob=new MutationObserver(()=>{introOn=document.body.classList.contains('in-on');if(RM)frame(performance.now());});ob.observe(document.body,{attributes:true,attributeFilter:['class']});
requestAnimationFrame(loop);
})();

/* WEDDING · 3D film tunnel (12/4 v26). 스크롤하면 결혼식 날 사진 사이로 걸어 들어가고, 끝에서 애프터 파티 영상이 열린다. */
(function(){
'use strict';
const sec=document.getElementById('wedding');if(!sec)return;
const cam=document.getElementById('wdc'),stage=document.getElementById('wds'),vid=document.getElementById('wdv'),chs=[...sec.querySelectorAll('.wd-ch li')],bar=document.getElementById('wdbar'),fr=[...sec.querySelectorAll('.wd-f')];
const RM=false/*v37: motion always on (호)*/;
const MOB=matchMedia('(max-width: 760px)').matches;
const D=MOB?380:520, n=fr.length;
fr.forEach((f,i)=>{const a=i*.92;const x=Math.sin(a)*(MOB?120:360),y=Math.cos(a*.8)*(MOB?70:120);const ry=-Math.sin(a)*(MOB?10:22);
  f.style.transform=`translate3d(${x}px,${y}px,${-i*D}px) rotateY(${ry}deg)`;f.dataset.z=i*D;});
let tgt=0,p=0,mx=0,my=0,emx=0,emy=0,raf=0,inView=false;
function prog(){const r=sec.querySelector('.wd-run').getBoundingClientRect();const L=r.height-innerHeight;return Math.max(0,Math.min(1,-r.top/Math.max(1,L)));}
function draw(){
  p+=(tgt-p)*(RM?1:.09);emx+=(mx-emx)*.06;emy+=(my-emy)*.06;
  const z=p*(n-1+1.4)*D;
  cam.style.transform=`translateZ(${z}px) rotateY(${emx*5}deg) rotateX(${-emy*4}deg)`;
  fr.forEach(f=>{const dz=+f.dataset.z-z;const o=dz>-120?Math.max(0,Math.min(1,1-(dz-D*4)/(D*3))):Math.max(0,1+dz/260);f.style.opacity=o.toFixed(3);f.style.pointerEvents=o>.4?'auto':'none';});
  const end=Math.max(0,Math.min(1,(p-.74)/.14));
  vid.style.opacity=(end*.92).toFixed(3);
  if(end>.02&&vid.paused&&inView){if(!vid.src)vid.src=vid.dataset.src;vid.play().catch(()=>{});}
  if(end<=.01&&!vid.paused)vid.pause();
  sec.classList.toggle('wd-end',end>.5);
  const k=Math.min(chs.length-1,Math.floor(Math.min(1,p/.8)*chs.length*.999));chs.forEach((c,i)=>c.classList.toggle('on',i===k));
  bar.style.transform=`scaleX(${p.toFixed(4)})`;
  if(Math.abs(tgt-p)>.0005||Math.abs(mx-emx)>.002)raf=requestAnimationFrame(draw);else raf=0;
}
function kick(){if(!raf)raf=requestAnimationFrame(draw);}
addEventListener('scroll',()=>{if(!inView)return;tgt=prog();kick();},{passive:true});
stage.addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;kick();});
new IntersectionObserver(es=>{inView=es[0].isIntersecting;if(inView){tgt=prog();kick();}else if(!vid.paused)vid.pause();}).observe(sec);
// film lightbox: click a frame -> open the film at that moment
const lb=document.getElementById('wdl'),lv=lb.querySelector('video');
function open(t){lb.hidden=false;document.body.style.overflow='hidden';if(!lv.src)lv.src=lv.dataset.src;const go=()=>{try{lv.currentTime=t||0;}catch(e){}lv.play().catch(()=>{});};if(lv.readyState>0)go();else lv.addEventListener('loadedmetadata',go,{once:true});lb.querySelector('button').focus();}
function close(){lb.hidden=true;document.body.style.overflow='';lv.pause();}
fr.forEach(f=>f.addEventListener('click',()=>open(+f.dataset.t)));
sec.querySelector('.wd-play').addEventListener('click',()=>open(0));
lb.querySelector('button').addEventListener('click',close);
lb.addEventListener('click',e=>{if(e.target===lb)close();});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!lb.hidden)close();});
})();
