(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,P=window.Pets;
const KINDS={
 dog:{c:'var(--sun)',t:'Dog',h:'Dogs hide it well.',p:'A dog with a sore hip will still fetch. We watch them walk in from the car park, because that’s when they forget to pretend.',l:[['Puppy starts','Vaccinations, microchip, and an honest talk about shoes'],['Joints and hips','Gait check on a real floor, not just a table'],['Teeth','Scale and polish, with the before and after to show you'],['Swallowed things','X-ray and scope on site, usually the same day']]},
 cat:{c:'var(--pink)',t:'Cat',h:'Cats will pretend this isn’t happening.',p:'There’s a separate door, a quiet room and no dogs past the second gate. If they’d like to be examined inside the box, we take the lid off.',l:[['Kitten starts','Vaccinations, neutering, microchip'],['Kidneys and thyroid','Yearly blood test from age seven'],['Skin and coat','Allergy checks, and help with overgrooming'],['Home visits','For cats who have strong feelings about the car']]},
 rabbit:{c:'var(--mint)',t:'Rabbit',h:'Rabbits go quiet when it matters.',p:'A rabbit who stops eating needs help the same day. Call before you finish this paragraph, and we’ll be ready when you arrive.',l:[['Teeth','Checked at every visit, trimmed when needed'],['Tummy trouble','Seen the same day, always'],['Vaccinations','Yearly, in one visit'],['Bonded pairs','Bring both, so nobody waits at home alone']]},
 parrot:{c:'var(--lil)',t:'Parrot',h:'Parrots tell us everything, eventually.',p:'We listen to breathing before touching a feather. Then we weigh them to the gram, because weight is the first thing to change.',l:[['Beak and claws','Gentle trims with a towel and a snack'],['Feather picking','Diet, light and boredom, in that order'],['Breathing','Quiet room, oxygen ready'],['Talking','We can’t undo what your uncle taught them']]}};
const NOW='now',DAY='today',HOME='home',ISSUES=[
 ['Ate chocolate',{dog:[NOW,'Chocolate can poison dogs. Have the wrapper ready, so we know how much and how dark.'],cat:[NOW,'Chocolate can poison cats. Have the wrapper ready when you call.'],rabbit:[NOW,'Chocolate is dangerous for rabbits, even a little.'],parrot:[NOW,'Chocolate is dangerous for birds, even a crumb.']}],
 ['Struggling to breathe',{all:[NOW,'Keep them calm, don’t press on the chest, and come straight in. Call from the car if someone else is driving.']}],
 ['Swallowed a sock or toy',{all:[NOW,'Don’t wait for it to pass by itself, and don’t try to make them sick. An X-ray tells us where it is.']}],
 ['Not eating',{dog:[DAY,'One skipped meal can be nothing. A whole day of it should be seen, sooner if they’re also being sick.'],cat:[DAY,'A cat who hasn’t eaten for a day should be seen. Their liver doesn’t cope well with fasting.'],rabbit:[NOW,'A rabbit’s gut can stop within hours. This one can’t wait until tomorrow.'],parrot:[NOW,'Birds hide illness until late. Not eating is a sign to call straight away.']}],
 ['Can’t pee',{all:[NOW,'Straining with little or nothing coming out can be a blockage, and that gets serious in hours.']}],
 ['Limping',{dog:[DAY,'If they can put some weight on it, rest them and come in today. If the leg hangs or looks bent, call now.'],cat:[DAY,'Often a bite from another cat. Keep them indoors and come in today.'],rabbit:[DAY,'Keep them in a small space on something soft, and come in today.'],parrot:[DAY,'Lower the perches, keep them warm, and come in today.']}],
 ['Sick once, now fine',{dog:[HOME,'Offer small sips of water and a plain dinner. Call us if it happens again or they seem flat.'],cat:[HOME,'Could be a hairball. Call us if it happens again or they stop eating.'],rabbit:[NOW,'Rabbits can’t vomit, so what you saw is something else. Please call.'],parrot:[DAY,'Bringing up food for a favourite person is normal. Being sick isn’t, so let’s have a look today.']}],
 ['Scratching a lot',{all:[HOME,'Check for fleas and keep a note of when it’s worst. If the skin is broken, book a visit this week.']}]];
const LV={now:'Call now.',today:'Come today.',home:'Watch at home.'};
let kind='dog',name='',night=false,issue=-1;
const who=()=>name||'your '+kind;
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- name, pet kind, night ---------- */
const petsAll=[];
function heroText(){
  $('#h1').textContent=night?(name?`${name} can sleep. We’re up.`:'Sleep well. We’re up.'):(name?`We notice the little things about ${name}.`:'We notice the little things.');
  $('#lede').textContent=night?'The night team is here until morning. If something doesn’t look right at 3\u00a0am, a vet picks up, not a recording.':'Pets can’t tell you where it hurts. Our vets watch how they walk, eat and look at you, and work it out from there.';
  $('#treat').textContent=night?'They’re asleep. Mostly. Try getting close.':(matchMedia('(hover:none)').matches?'Tap':'Click')+' anywhere up here to throw a biscuit.';
}
function renderText(){
  heroText();$$('[data-named]').forEach(e=>{e.dataset.plain??=e.textContent;e.textContent=name?e.dataset.named.replace('{name}',name):e.dataset.plain;});
  $('#uLead').textContent=`Tap what’s going on with ${who()}.`;detail();answer();
}
function setName(v){name=v.trim().slice(0,12);if(name)name=name[0].toUpperCase()+name.slice(1);$('#bpet').value=name;if(hero&&hero.m)hero.tag(name);renderText();}
$('#pname').addEventListener('input',e=>setName(e.target.value));
$('#namer').addEventListener('submit',e=>{e.preventDefault();setName($('#pname').value);$('#pname').blur();if(name&&hero){cheer(hero);$('#treat').textContent=`Lovely to meet you, ${name}.`;}});
$('#bpet').addEventListener('input',e=>{const p=e.target.selectionStart;$('#pname').value=e.target.value;setName(e.target.value);try{e.target.setSelectionRange(p,p)}catch{}});
function setKind(k){kind=k;$$('.tile').forEach(t=>t.setAttribute('aria-pressed',t.dataset.k===k));$('#bkind').value=k;renderText();}
function detail(){const d=KINDS[kind];$('#detail').innerHTML=`<div><h3>${d.h}</h3><p>${d.p}</p></div><ul>${d.l.map(r=>`<li><b>${r[0]}</b><span>${r[1]}</span></li>`).join('')}</ul>`;}
function answer(){const a=$('#answer');if(issue<0){a.dataset.level='none';a.innerHTML=`<p class="lv">Not sure? Start here.</p><p>You’ll get one of three answers: call now, come today, or watch at home.</p>`;return;}
  const q=ISSUES[issue][1],[lv,t]=q[kind]||q.all;a.dataset.level=lv;
  a.innerHTML=`<p class="lv">${LV[lv]}</p><p>${t}</p>`+(lv==='now'?`<button class="btn" type="button" data-call>Call the clinic about ${esc(who())}</button>`:`<a class="btn" href="#book">${lv==='today'?`Get ${esc(who())} seen today`:'Book a routine visit'}</a>`);}
$('#answer').addEventListener('click',e=>{if(e.target.matches('[data-call]'))e.target.textContent='This is a sample, so no call is made';});
$('#chips').append(...ISSUES.map((q,i)=>{const b=document.createElement('button');b.type='button';b.textContent=q[0];b.setAttribute('aria-pressed','false');b.onclick=()=>{issue=i;$$('#chips button').forEach((x,j)=>x.setAttribute('aria-pressed',i===j));answer();if(innerWidth<861)$('#answer').scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'});};return b;}));
$('#tiles').append(...Object.entries(KINDS).map(([k,d])=>{const b=document.createElement('button');b.type='button';b.className='tile';b.dataset.k=k;b.style.setProperty('--c',d.c);b.setAttribute('aria-pressed',k==='dog');b.innerHTML=`<b>${d.t}</b><canvas aria-hidden="true"></canvas>`;b.onclick=()=>{setKind(k);const p=petsAll.find(q=>q.c===b.querySelector('canvas'));if(p)cheer(p);};return b;}));
$('#bkind').addEventListener('change',e=>setKind(e.target.value));
{const f=new Intl.DateTimeFormat('en',{weekday:'long',day:'numeric',month:'long'});for(let i=1;i<7;i++){const d=new Date(Date.now()+i*864e5),o=document.createElement('option');o.textContent=(i===1?'Tomorrow, ':'')+f.format(d);$('#bday').append(o);}}
$('#bform').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target),d=$('#done');d.className='done ok';d.textContent=`${name||'Your '+kind} would be booked for ${f.get('day').replace('Tomorrow, ','')}, ${f.get('time').toLowerCase()}. This is a sample, so nothing was sent.`;petsAll.filter(p=>p.o.peek).forEach(cheer);});
$('#sky').addEventListener('click',()=>{night=!night;document.documentElement.toggleAttribute('data-night',night);$('#sky').setAttribute('aria-pressed',night);$('#skyText').textContent=night?'Night':'Day';$('meta[name=theme-color]').content=night?'#1d2352':'#ff8a4a';heroText();});

/* ---------- pointer ---------- */
const M={x:innerWidth*.5,y:innerHeight*.4,t:-1e9,moved:0,v:0,real:false,touch:false};
const move=(x,y)=>{const d=Math.hypot(x-M.x,y-M.y);M.v=M.v*.7+d*.3;M.x=x;M.y=y;M.t=performance.now();M.real=true;};
addEventListener('pointermove',e=>{M.touch=e.pointerType!=='mouse';move(e.clientX,e.clientY)},{passive:true});addEventListener('pointerdown',e=>{M.touch=e.pointerType!=='mouse';move(e.clientX,e.clientY)},{passive:true});
document.addEventListener('mouseleave',()=>{M.t=-1e9});

/* ---------- pets ---------- */
let hero=null;const vis=new Map(),io=new IntersectionObserver(es=>es.forEach(e=>vis.set(e.target,e.isIntersecting)),{rootMargin:'60px'});
function add(c,n,o){const p=new P.Pet(c,n,o);p.seed=Math.random()*9;p.mode=0;p.until=0;io.observe(c);petsAll.push(p);return p;}
function cheer(p){p.cheer=performance.now()+1500;}
const lazy=(el,fn)=>{const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){o.disconnect();fn();}},{rootMargin:'700px'});o.observe(el);};
if(P){
  hero=add($('#dog'),'dog',{max:1000});hero.load.then(()=>{document.fonts.load('800 40px Grandstander').then(()=>hero.tag(name));}).catch(()=>document.documentElement.classList.add('no-gl'));
  lazy($('#tiles'),()=>$$('.tile').forEach(t=>add(t.querySelector('canvas'),t.dataset.k,{max:620})));
  lazy($('#book'),()=>$$('.peek canvas').forEach(c=>add(c,c.dataset.pet,{max:460,peek:true})));
}
const FACE={dog:.40,cat:.44,rabbit:.52,parrot:.44};
function brain(p,now,dt){
  const r=p.c.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height*FACE[p.name],hw=r.width*.42;
  let mx=M.x,my=M.y,fresh=now-M.t<(M.touch?2600:9000);
  if(p.o.peek&&!(fresh&&my>r.top-80&&my<r.bottom+40)){const b=$('#bgo').getBoundingClientRect();mx=b.left+b.width/2;my=b.top;fresh=true;}
  let x=(mx-cx)/hw,y=(my-cy)/hw;const dist=Math.hypot(x,y),near=dist<1.25;
  if(p===hero&&fly){x=(fly.x-cx)/hw;y=(fly.y-cy)/hw;}
  else if(!fresh){const s=now/1000+p.seed*7;x=calm?0:Math.sin(s*.37)*1.1+Math.sin(s*.83)*.4;y=calm?.1:.15+Math.sin(s*.29)*.35;}
  p.bob+=dt*(night?1.5:2.4);if(calm)p.bob=0;p.t.roll=0;p.tHappy=0;p.night+=((night?1:0)-p.night)*Math.min(1,dt*4);
  const sleep=night&&!p.o.awake;
  if(sleep){ // asleep, with one eye that opens when you come close
    if(near&&fresh)p.wake=now+900;const up=p.wake>now,side=x>0?0:1;
    p.t.yaw=(up?clamp(x,-1,1)*8:Math.sin(p.seed)*10)*Math.PI/180;p.t.pitch=(up?8:13.5+Math.sin(p.bob)*1.2)*Math.PI/180;p.t.roll=(up?.02:.07)*(p.seed>4?1:-1);p.look=[x,y];
    p.tLid=[1,1];if(up)p.tLid[side]=.28;p.blink=0;p.tEar=up?[side?0:1,side?1:0]:[-.35,-.35];p.tPu=1.25;return;}
  p.tLid=[0,0];p.tPu=near?1.18:1;
  if(p.name==='cat'){ // pretends not to care, then peeks
    if(M.v>3&&fresh&&p.mode===0&&now>p.until){p.mode=1;p.until=now+1500;}else if(p.mode===1&&now>p.until){p.mode=2;p.until=now+1300;}else if(p.mode===2&&now>p.until){p.mode=3;p.until=now+4200;}else if(p.mode===3&&now>p.until){p.mode=0;p.until=now+500;}
    if(p.mode===1){p.aim(x>0?-1.1:1.1,-.35);p.tLid=[.42,.42];p.tEar=[.2,.2];}
    else if(p.mode===2){const k=p.t.yaw,q=p.t.pitch;p.aim(x,y);p.t.yaw=k;p.t.pitch=q;p.tLid=[.2,.2];p.tEar=x>0?[1,.2]:[.2,1];}
    else{p.aim(x,y);p.tEar=[near?1:.6,near?1:.6];p.tPu=near?1.45:1;}
  }else{p.aim(x,y);
    if(p.name==='parrot'){p.t.roll=clamp(-x*.22,-.34,.34)+(near?.12*Math.sin(now/420):0);}
    if(p.name==='rabbit'){p.tEar=x>0?[1.6,-.4]:[-.4,1.6];if(near)p.tEar=[1.4,1.4];if(!calm)p.t.pitch+=Math.sin(now/55)*.008;}
    if(p.name==='dog'){p.tEar=near?[1.25,1.25]:[0,0];if(fresh)p.t.roll=clamp(x*.05,-.09,.09);}
  }
  if(p.cheer>now){p.tHappy=1;p.tEar=[1.2,1.2];p.t.roll+=.13*Math.sin(now/170);}
  if(p===hero)treats(p,now,r,dt);
}
/* ---------- biscuits ---------- */
let fly=null,eaten=0,chew=0,bits=[];const cr=$('#crumbs'),cx2=cr.getContext('2d'),LINES=['Good catch.','And another.','They’ve never been fed. Ask them.','That’s four. We’re counting.','Dr Verrin says that’s plenty.'];
$('.hero').addEventListener('click',e=>{if(e.target.closest('a,button,input,label,form'))return;if(!hero||!hero.m||fly)return;if(night){$('#treat').textContent='Shh. Biscuits at breakfast.';return;}
  fly={x0:e.clientX,y0:e.clientY+0,x:e.clientX,y:e.clientY,t:0,s:scrollY};});
function treats(p,now,r,dt){
  const tx=r.left+r.width*(.5+p.yaw*.32),ty=r.top+r.height*(.575+p.pitch*.3);
  if(fly){fly.t+=dt*1.9;const t=Math.min(1,fly.t);fly.x=fly.x0+(tx-fly.x0)*t;fly.y=fly.y0+(ty-fly.y0)*t-Math.sin(t*Math.PI)*r.height*.16;p.tHappy=t>.35?1:0;p.tEar=[1.4,1.4];
    if(t>=1){fly=null;chew=now+850;eaten++;$('#treat').textContent=LINES[Math.min(eaten,LINES.length)-1];if(!calm)for(let i=0;i<16;i++)bits.push({x:tx,y:ty,vx:(Math.random()-.5)*320,vy:-Math.random()*240,l:.8,r:2+Math.random()*4});}}
  else if(chew>now){p.tHappy=Math.sin((chew-now)/62)>0?1:0;p.t.pitch+=.03*Math.sin(now/60);}
  else if(chew>now-1700&&chew>0){p.tHappy=1;p.t.roll=.13;p.tEar=[1.2,1.2];}
}
function drawCrumbs(dt){const h=cr.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(!fly&&!bits.length){if(cr.on){cx2.clearRect(0,0,cr.width,cr.height);cr.on=0;}return;}cr.on=1;
  const w=Math.round(h.width*d),H=Math.round(h.height*d);if(cr.width!==w||cr.height!==H){cr.width=w;cr.height=H;}cx2.setTransform(d,0,0,d,0,0);cx2.clearRect(0,0,h.width,h.height);
  cx2.fillStyle='#c98338';bits=bits.filter(b=>(b.l-=dt)>0);for(const b of bits){b.vy+=900*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;cx2.beginPath();cx2.arc(b.x-h.left,b.y-h.top,b.r*Math.min(1,b.l*3),0,7);cx2.fill();}
  if(fly){cx2.save();cx2.translate(fly.x-h.left,fly.y-h.top);cx2.rotate(-.7+fly.t*7);const s=1.15-.35*fly.t;cx2.scale(s,s);cx2.beginPath();for(const[a,b]of[[-14,-6],[-14,6],[14,-6],[14,6]]){cx2.moveTo(a+7,b);cx2.arc(a,b,7,0,7);}cx2.rect(-14,-6,28,12);cx2.fillStyle='#f2b56b';cx2.strokeStyle='#5a2a0c';cx2.lineWidth=3;cx2.stroke();cx2.fill();cx2.restore();}
}
/* ---------- story ---------- */
const eyes=[];
if(P)lazy($('#story'),async()=>{const info=await fetch('media/scenes.json').then(r=>r.json());$$('.scene').forEach(f=>{const c=f.querySelector('canvas'),e=new P.Eyes(c,info[f.dataset.scene]);e.pic=f.querySelector('.pic');e.k=f.dataset.scene;io.observe(c);eyes.push(e);});});
const X=$('#xray'),film=$('#film'),lens={x:.36,y:.4,tx:.36,ty:.4,r:120,user:0,seen:0,found:false},SOCK=[.548,.53];
function fit(){const r=X.getBoundingClientRect(),s=Math.max(r.width/1440,r.height/900);return{r,s,ox:(r.width-1440*s)/2,oy:0};}
const at=e=>{const r=X.getBoundingClientRect();lens.tx=clamp((e.clientX-r.left)/r.width,0,1);lens.ty=clamp((e.clientY-r.top)/r.height,0,1);lens.user=performance.now();};
X.addEventListener('pointermove',at);X.addEventListener('pointerdown',e=>{at(e);X.setPointerCapture?.(e.pointerId)});
X.addEventListener('keydown',e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!k)return;e.preventDefault();lens.tx=clamp(lens.tx+k[0]*.04,0,1);lens.ty=clamp(lens.ty+k[1]*.05,0,1);lens.user=performance.now();});
function xray(now,dt){const{r,s,ox,oy}=fit();if(r.bottom<0||r.top>innerHeight)return;lens.seen+=dt;
  if(!lens.user){const t=calm?1:lens.seen*.5;lens.tx=.36+.13*Math.sin(t);lens.ty=.42+.1*Math.sin(t*1.3);}
  const k=1-Math.exp(-dt*16);lens.x+=(lens.tx-lens.x)*k;lens.y+=(lens.ty-lens.y)*k;lens.r=clamp(r.width*.115,74,190);
  const x=lens.x*r.width,y=lens.y*r.height;X.style.setProperty('--x',x+'px');X.style.setProperty('--y',y+'px');X.style.setProperty('--r',lens.r+'px');
  const hit=Math.hypot(x-(SOCK[0]*1440*s+ox),y-(SOCK[1]*900*s+oy))<lens.r*.72;
  if(hit!==lens.hit){lens.hit=hit;X.classList.toggle('found',hit);$('#ringText').textContent=hit?'That’s a sock':'X-ray';if(hit&&lens.user&&!lens.found){lens.found=true;$('#xText').textContent='There it is. One striped sock, size four, missing since Tuesday.';}}
}
/* ---------- loop ---------- */
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;M.v*=.92;
  for(const p of petsAll)if(p.m&&vis.get(p.c)){p.resize();brain(p,now,dt);p.step(dt);p.draw();}
  for(const e of eyes)if(vis.get(e.c)){const r=e.pic.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.75);const w=Math.round(Math.min(r.width*d,1600)),h=Math.round(w/1.6);if(e.c.width!==w){e.c.width=w;e.c.height=h;}
    let mx=.5,my=.5;if(now-M.t<9000){const s=Math.max(r.width/1.6,r.height);mx=((M.x-r.left-r.width/2)/(s*1.6))+.5;my=((M.y-r.top-r.height/2)/s)+.5;}else{mx=.4+.5*Math.sin(now/1900+e.i.R[0][0]);my=.5;}
    e.step(dt,mx,my);e.pu=e.k==='wait'?1.35:1;e.draw(1.6);}
  xray(now,dt);drawCrumbs(dt);window.__ready=!!(hero&&hero.m);requestAnimationFrame(frame);}
requestAnimationFrame(frame);
setKind('dog');
window.__t={M,move,petsAll,lens,setName};
})();
