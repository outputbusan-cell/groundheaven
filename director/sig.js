/* v32 · signal monitor everywhere + easy exits (12/4 호) */
(function(){
const $=s=>document.querySelector(s),RM=false/*v37: motion always on (호)*/;
let flat=false;try{flat=localStorage.getItem('kc4f-flat')==='1'}catch(_){}
/* ---------- hero: video behind the sentence + monitor ---------- */
const hv=$('#hv'),hc=$('#hsig');
if(hv){hv.muted=true;hv.defaultMuted=true;hv.setAttribute('webkit-playsinline','');hv.addEventListener('playing',()=>hv.classList.add('v'));const fbk=()=>{if(hv.dataset.fb)return hv.remove();hv.dataset.fb='1';hv.classList.remove('hf','v');hv.src='vid/intro.mp4';hv.load();hv.play().catch(()=>{})};hv.addEventListener('error',fbk,true);hv.addEventListener('playing',()=>{if(!hv.dataset.fb)hv.classList.add('hf')});setTimeout(()=>{if(!hv.dataset.fb&&hv.readyState<2)fbk()},7000);const tp=()=>hv.play().catch(()=>{});tp();hv.addEventListener('canplay',tp,{once:true});['pointerdown','touchstart','keydown','scroll'].forEach(ev=>addEventListener(ev,()=>{if(hv.paused&&heroOn)tp()},{passive:true}));document.addEventListener('visibilitychange',()=>{if(!document.hidden&&heroOn)tp()});setInterval(()=>{if(heroOn&&hv.isConnected&&hv.paused&&hv.readyState>1)tp()},1500);}
let heroOn=true;
if(hc){const cx=hc.getContext('2d');let W,H,D;const rs=()=>{D=Math.min(2,devicePixelRatio||1);W=hc.width=hc.clientWidth*D;H=hc.height=hc.clientHeight*D};rs();addEventListener('resize',rs);
 new IntersectionObserver(e=>{heroOn=e[0].isIntersecting;if(hv){heroOn&&!RM?hv.play().catch(()=>{}):hv.pause()}if(heroOn)requestAnimationFrame(fr)}).observe(hc);
 const t0=performance.now();
 function fr(t){if(!heroOn||RM)return;const s=(t-t0)/1000;cx.clearRect(0,0,W,H);
  if(hv&&hv.videoWidth&&Math.random()<.06){const vw=hv.videoWidth,vh=hv.videoHeight,k=Math.max(W/vw,H/vh),ox=(W-vw*k)/2,oy=(H-vh*k)/2;for(let n=0;n<1+(Math.random()*3|0);n++){const y=Math.random()*H,h=(4+Math.random()*36)*D,dx=(Math.random()-.5)*50*D;cx.globalAlpha=.5;cx.drawImage(hv,0,(y-oy)/k,vw,h/k,ox+dx,y,vw*k,h);cx.globalAlpha=.16;cx.fillStyle=Math.random()<.5?'#ff7ad9':'#6fd6ff';cx.fillRect(0,y,W,h)}cx.globalAlpha=1}
  terr(cx,W,H,D,s,.7);wave(cx,W,H,D,s,H*.62,H*.05,1);
  requestAnimationFrame(fr)}
 if(!RM)requestAnimationFrame(fr);else setTimeout(()=>{terr(cx,W,H,D,5,.7);wave(cx,W,H,D,5,H*.62,H*.05,1)},300);}
function terr(cx,W,H,D,s,gain){const rows=20,hz=H*.56,kick=Math.pow(1-(s*118/60%1),3);
 for(let r=0;r<rows;r++){const zr=(r+(s*.9%1))/rows;const y=hz+(H-hz)*Math.pow(zr,1.7),amp=H*(.02+.09*Math.pow(zr,1.4)),al=(.05+.6*zr)*gain;
  cx.strokeStyle=`hsla(${310-150*zr},95%,72%,${al.toFixed(3)})`;cx.lineWidth=(.6+1.3*zr)*D;cx.beginPath();
  for(let x=-W*.2;x<=W*1.2;x+=6*D){const u=x/W-.5,sp=Math.exp(-u*u*7);const v=Math.abs(Math.sin(u*26+s*3.2+r*.7)*.55+Math.sin(u*63-s*5+r*1.9)*.3*(1+kick))*sp;const X=W/2+u*W*(.55+zr*.9),Y=y-v*amp*(1+kick*.6);x>-W*.2?cx.lineTo(X,Y):cx.moveTo(X,Y)}cx.stroke()}}
function wave(cx,W,H,D,s,y0,A,full){const g=cx.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(255,138,216,0)');g.addColorStop(.2,'rgba(255,138,216,.7)');g.addColorStop(.5,'rgba(111,214,255,.8)');g.addColorStop(.8,'rgba(166,255,216,.7)');g.addColorStop(1,'rgba(166,255,216,0)');
 if(full){cx.strokeStyle='rgba(207,212,226,.1)';cx.lineWidth=D;cx.beginPath();cx.moveTo(0,y0);cx.lineTo(W,y0);for(let x=0;x<W;x+=W/24){cx.moveTo(x,y0-4*D);cx.lineTo(x,y0+4*D)}cx.stroke()}
 cx.strokeStyle=g;cx.lineWidth=1.2*D;cx.beginPath();const ph=s*6,kick=Math.pow(1-(s*118/60%1),3);
 for(let x=0;x<=W;x+=3*D){const u=x/W,e=Math.sin(u*Math.PI);const v=Math.sin(u*38+ph)*.5+Math.sin(u*91-ph*1.7)*.22*(1+kick)+Math.sin(u*7+ph*.3)*.4*kick+(Math.random()-.5)*.18;const Y=y0+v*A*e;x?cx.lineTo(x,Y):cx.moveTo(x,Y)}cx.stroke()}
/* ---------- dock: chapter readout + mini scope + exits ---------- */
const secs=[...document.querySelectorAll('header .w a[href^="#"]')].map(a=>({id:a.getAttribute('href').slice(1),t:a.textContent.trim()})).filter(x=>document.getElementById(x.id));
const dock=document.createElement('div');dock.id='dock';dock.innerHTML=`<div class="dk-sig" aria-hidden="true"><span id="dkch">CH.00 · TOP</span><canvas id="dkw" width="240" height="40"></canvas></div><div class="dk-b"><button type="button" id="dkm" aria-haspopup="dialog">목차</button><button type="button" id="dk3" aria-pressed="false">3D 끄기</button><button type="button" id="dkt" aria-label="맨 위로">↑</button></div>`;
document.body.appendChild(dock);
const menu=document.createElement('div');menu.id='dkmenu';menu.setAttribute('role','dialog');menu.setAttribute('aria-modal','true');menu.setAttribute('aria-label','목차');menu.hidden=true;
menu.innerHTML=`<div class="dkm-in"><div class="dkm-h"><span>INDEX · 바로 가기</span><button type="button" id="dkx">닫기 ✕</button></div><ol>${[{id:'top',t:'Top'},...secs].map((x,i)=>`<li><a href="#${x.id}"><em>${String(i).padStart(2,'0')}</em>${x.t}</a></li>`).join('')}</ol></div>`;
document.body.appendChild(menu);
const openM=()=>{menu.hidden=false;requestAnimationFrame(()=>menu.classList.add('v'));$('#dkx').focus({preventScroll:true})},closeM=()=>{menu.classList.remove('v');setTimeout(()=>menu.hidden=true,250);$('#dkm').focus({preventScroll:true})};
$('#dkm').onclick=openM;$('#dkx').onclick=closeM;menu.addEventListener('click',e=>{if(e.target===menu)closeM();const a=e.target.closest('a');if(a){e.preventDefault();const id=a.getAttribute('href').slice(1);closeM();jump(id)}});
function jump(id){const t=document.getElementById(id);if(!t)return;const go=()=>scrollTo({top:t.getBoundingClientRect().top+scrollY-(id==='top'?0:56),behavior:'auto'});go();setTimeout(go,350);setTimeout(go,1200);try{history.replaceState(null,'','#'+id)}catch(_){}}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden)closeM()});
$('#dkt').onclick=()=>scrollTo({top:0,behavior:RM?'auto':'smooth'});
const set3=v=>{flat=v;document.body.classList.toggle('flat',v);$('#dk3').setAttribute('aria-pressed',v);$('#dk3').textContent=v?'3D 켜기':'3D 끄기';try{localStorage.setItem('kc4f-flat',v?'1':'0')}catch(_){}};
$('#dk3').onclick=()=>set3(!flat);set3(flat);
/* skip buttons inside long 3D rooms */
[['#index .hx-pin','works'],['#wedding .wd-pin','wedding-info']].forEach(([sel,to])=>{const el=$(sel);if(!el)return;const b=document.createElement('a');b.className='skip3';b.textContent='건너뛰기 ↓';
 b.href='#'+to;b.addEventListener('click',e=>{const t=to==='wedding-info'?document.querySelector('#wedding .wd-info'):document.getElementById(to);if(t){e.preventDefault();t.scrollIntoView({behavior:RM?'auto':'smooth'})}});el.appendChild(b)});
/* chapter readout + mini scope */
const ch=$('#dkch'),wc=$('#dkw'),wx=wc.getContext('2d');let lastId='';
function readCh(){let cur={id:'top',t:'Top'},i0=0;secs.forEach((x,i)=>{const e=document.getElementById(x.id);if(e&&e.getBoundingClientRect().top<innerHeight*.45){cur=x;i0=i+1}});if(cur.id!==lastId){lastId=cur.id;ch.textContent=`CH.${String(i0).padStart(2,'0')} · ${cur.t.toUpperCase()}`}}
addEventListener('scroll',readCh,{passive:true});readCh();
const t1=performance.now();(function mf(t){if(document.hidden||RM){if(!RM)requestAnimationFrame(mf);return}const s=(t-t1)/1000;wx.clearRect(0,0,240,40);wave(wx,240,40,1,s+scrollY*.004,20,14,0);requestAnimationFrame(mf)})(t1);
if(RM){wx.clearRect(0,0,240,40)}
})();
