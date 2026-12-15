'use strict';
const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s),w=wedding;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function storage(key,value){
 try{if(value===undefined)return localStorage.getItem('aangan-'+key);
 localStorage.setItem('aangan-'+key,value);return true}catch{return null}
}
let hi=storage('language')==='hi',saved=storage('wish'),pick=Math.max(0,['0','1','2'].indexOf(saved)),lit=saved!==null,litAt=-10000;
const tr=s=>Array.isArray(s)?s[+hi]||s[0]:s;
const lines=[['May you find a little more to love in each other every day.','हर नए दिन के साथ आपका प्रेम और गहरा हो।'],['May your home always ring with laughter.','आपका आँगन हमेशा हँसी से गूँजता रहे।'],['May every road lead you back to each other.','हर राह पर आपका साथ बना रहे।']];
const fmt=s=>new Intl.DateTimeFormat(hi?'hi-IN':'en-IN',{dateStyle:'long',timeStyle:'short',timeZone:'Asia/Kolkata'}).format(new Date(s));
const valid=s=>!!s&&Number.isFinite(Date.parse(s));
function add(root,tag,txt){const el=document.createElement(tag);el.textContent=txt;root.append(el);return el}
function details(){
 const plan=$('#plan');plan.replaceChildren();
 const events=w.events.filter(e=>e.confirmed).sort((a,b)=>(Date.parse(a.start)||Infinity)-(Date.parse(b.start)||Infinity));
 const next=events.find(e=>Date.parse(e.end||e.start)>Date.now());
 if(!events.length&&!valid(w.start)&&!w.venue)add(plan,'p',tr(['We’ll share the date, venue and timings here once they’re confirmed.','तिथि, स्थान और समय तय होने पर यहीं साझा करेंगे।']));
 if(valid(w.start)||w.venue)events.unshift({...w,name:['Wedding','विवाह']});
 for(const event of events){
 const row=add(plan,'article','');
 if(event===next)add(row,'small',tr(['Next celebration','अगला कार्यक्रम']));
 add(row,'b',tr(event.name));
 if(valid(event.start))add(row,'p',fmt(event.start)+' IST');
 if(event.venue)add(row,'p',tr(event.venue));
 if(event.address)add(row,'p',tr(event.address));
 if(/^https:\/\/(maps\.app\.goo\.gl|maps\.google\.com|www\.google\.com\/maps)\//.test(event.maps)){
 const a=add(row,'a',tr(['Directions ↗','रास्ता देखें ↗']));a.href=event.maps;a.target='_blank';a.rel='noreferrer';
 }
 }
 if(w.travel)add(plan,'p',tr(w.travel));
 if(/^\+?\d{10,15}$/.test(w.contact))add(plan,'a',tr(['Call family','संपर्क करें'])).href='tel:'+w.contact;
}
function update(){
 document.documentElement.lang=hi?'hi':'en';
 all('[data-hi]').forEach(el=>{el.dataset.en??=el.textContent;el.textContent=hi?el.dataset.hi:el.dataset.en});
 $('#lang').textContent=hi?'EN':'हिन्दी';
 all('.names').forEach(el=>{el.replaceChildren(tr(w.names[0])+' ');add(el,'i','&');el.append(' '+tr(w.names[1]))});
 $('#invocation').textContent=w.invocation;
 $('#when').textContent=valid(w.start)?fmt(w.start)+' IST':'';
 $('#again').hidden=!lit;
 $('#save').hidden=$('#change').hidden=!lit;
 $('.choices').hidden=$('#light').hidden=lit;
 all('[data-w]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.w===pick));
 if(lit){
 $('#line').textContent=tr(lines[pick]);
 $('#wishTitle').textContent=tr(['Your diya is glowing','आपका दीप जगमगा रहा है']);
 }
 details();
}
$('#info').onclick=()=>{details();$('#details').showModal()};
$('#visit').onclick=()=>$('#details').close();
$('#lang').onclick=()=>{hi=!hi;storage('language',hi?'hi':'en');update()};
all('[data-w]').forEach(b=>b.onclick=()=>{pick=+b.dataset.w;update();$('#line').textContent=tr(lines[pick])});
$('#light').onclick=()=>{
 lit=true;litAt=performance.now();const ok=storage('wish',String(pick));update();
 if(!ok)$('#privacy').textContent=tr(['Available for this visit only.','केवल इस बार उपलब्ध।']);
 $('#save').focus({preventScroll:true});chime();position();paint(litAt)
};
$('#change').onclick=()=>{lit=false;update();all('[data-w]')[pick].focus({preventScroll:true});paint(performance.now())};
let audio,beat;
function note(freq,delay=0){
 const t=audio.currentTime+delay;
 for(const ratio of [1,2.01,3.995]){
 const o=audio.createOscillator(),g=audio.createGain();
 o.frequency.value=freq*ratio;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.043/ratio**2,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+3/ratio);
 o.connect(g).connect(audio.destination);o.start(t);o.stop(t+3.1)
 }
}
function chime(){if(beat)[392,493.88,587.33,783.99].forEach((f,i)=>note(f,.17*i))}
$('#sound').onclick=async()=>{
 const btn=$('#sound');
 try{
 audio??=new (window.AudioContext||window.webkitAudioContext)();
 if(beat){clearInterval(beat);beat=null;await audio.suspend()}
 else{await audio.resume();let i=0;const phrase=[0,7,12,14,16,0,12,7,9,12,19,16,14,12,7,2];
 const play=()=>{if(!document.hidden){if(i%8===0)note(98);note(196*2**(phrase[i++%16]/12))}};
 play();beat=setInterval(play,910)}
 btn.setAttribute('aria-pressed',!!beat);
 }catch{btn.hidden=true}
};
document.addEventListener('visibilitychange',()=>{if(beat)document.hidden?audio.suspend():audio.resume()});
update();$('nav').hidden=false;
const surface=$('#water'),ctx=surface.getContext('2d'),css=document.documentElement.style;
let W,H,L,V,F,ritualTop,night=0,arrival=0,prev=0;
const cap=x=>Math.max(0,Math.min(1,x)),smooth=x=>cap(x)**2*(3-2*cap(x));
function position(){
 const y=scrollY;
 ritualTop=$('.ritual').getBoundingClientRect().top;
 const portrait=smooth(y/V)*(1-smooth((y-V)/(L-V)));
 arrival=smooth((y-V)/(L-V));
 night=arrival*.84+.14*smooth((y-L)/(F-L));
 css.setProperty('--arch',reduced.matches?0:smooth(y/V*1.4));
 css.setProperty('--travel',reduced.matches?0:smooth(y/L));
 css.setProperty('--dark',portrait*.68);
 css.setProperty('--blue',night);
 if(!reduced.matches){
 $('.intro').style.opacity=1-smooth(y/V*1.6);
 $('.portrait').style.transform='translateY('+(1-portrait)*40+'px)';
 $('.pair').style.opacity=smooth((y/V-.14)*1.65);
 }
 if(reduced.matches)paint(0)
}
function resize(){
 W=innerWidth;H=innerHeight;L=$('#wishes').offsetTop;V=$('#vows').offsetTop;F=$('footer').offsetTop;
 const ratio=Math.min(1.6,devicePixelRatio||1);
 surface.width=W*ratio;surface.height=H*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);position()
}
function diya(c,x,y,size,t){
 c.save();c.translate(x,y);c.scale(size,size);
 const light=c.createRadialGradient(0,-14,0,0,-14,52);
 light.addColorStop(0,'#ffeda1');light.addColorStop(.26,'#ffb1399c');light.addColorStop(1,'#ff771000');
 c.fillStyle=light;c.fillRect(-52,-66,104,104);
 c.fillStyle='#a13e21';c.strokeStyle='#ffcc76';c.lineWidth=1.4;
 c.beginPath();c.moveTo(-19,0);c.quadraticCurveTo(0,24,19,0);c.quadraticCurveTo(0,-5,-19,0);c.fill();c.stroke();
 c.fillStyle='#fffbd9';c.beginPath();c.moveTo(0,-3);c.bezierCurveTo(-9,-8,1,-17,Math.sin(t*4)*2,-24);c.bezierCurveTo(2,-14,10,-8,0,-3);c.fill();
 for(let i=0;i<9;i++){c.fillStyle='rgba(255,189,85,'+(.53-i*.05)+')';c.fillRect(-8+Math.sin(t*2+i)*4,14+i*3,16-i,1.4)}
 c.restore()
}
function paint(ms){
 const t=reduced.matches?0:ms/1000;
 ctx.clearRect(0,0,W,H);
 if(night>.01){
 ctx.fillStyle='#fff2c2';
 for(let i=1;i<72;i++){
 ctx.globalAlpha=night*(.6+.32*Math.sin(t*1.6+i));ctx.fillRect((i*.618%1)*W,(i*.349%1)*H*.32,1.6,1.6)
 }
 ctx.globalAlpha=night;
 for(let i=0;i<12;i++){
 const x=W*(i+.5)/12+Math.sin(.43*t+i)*6,y=H*(.41+.13*((i*7)%11)/11)+2*Math.sin(t+i);
 if(Math.abs(x-W/2)>47)diya(ctx,x,y,.23+.17*(i%3),t+i)
 }
 }
 ctx.globalAlpha=1;
 if(lit){
 const k=reduced.matches?1:smooth((ms-litAt)/2100);
 const x=W*.5+Math.sin(.7*t)*6,y=Math.min(H*(.51-.06*arrival),arrival>.5?Math.max(H*.28,ritualTop-52):H*.55)+H*.075*(1-k);
 if(arrival>.3||scrollY<V*.6){
 ctx.globalAlpha=arrival>.3?arrival:1-smooth(scrollY/V*1.7);
 for(let i=0;i<3;i++){
 const r=(t*.36+i/3)%1;
 ctx.strokeStyle='rgba(255,231,156,'+(1-r)*.52+')';ctx.beginPath();ctx.ellipse(x,y+8,22+r*70,4+r*9,0,0,Math.PI*2);ctx.stroke()
 }
 diya(ctx,x,y,1.12+.4*(1-k),t);
 }
 }
 ctx.globalAlpha=1;
}
function loop(t){if(!reduced.matches&&t-prev>=32){paint(t);prev=t}requestAnimationFrame(loop)}
resize();requestAnimationFrame(loop);addEventListener('resize',resize);
addEventListener('scroll',position,{passive:true});
if(window.ResizeObserver)new ResizeObserver(resize).observe($('main'));
reduced.addEventListener?.('change',()=>{for(const s of ['.intro','.portrait','.pair'])$(s).removeAttribute('style');position()});
$('#save').onclick=async()=>{
 const image=new Image();image.src='../lake.webp';
 try{
 await image.decode();await document.fonts.ready;
 const card=document.createElement('canvas');card.width=1080;card.height=1500;
 const c=card.getContext('2d');c.fillStyle='#421228';c.fillRect(0,0,1080,1500);
 c.drawImage(image,0,0,1080,720);
 const g=c.createLinearGradient(0,490,0,720);g.addColorStop(0,'#42122800');g.addColorStop(1,'#421228');c.fillStyle=g;c.fillRect(0,490,1080,230);
 diya(c,540,610,4,0);
 c.strokeStyle='#f0c787';c.lineWidth=3;c.strokeRect(30,30,1020,1440);
 c.textAlign='center';c.fillStyle='#ffdc9a';c.font='52px Hindi';c.fillText('शुभकामनाएँ',540,813);
 c.font=hi?'112px Hindi':'118px Pen';c.fillStyle='#fff6df';c.fillText($('.names').textContent,540,1010,940);
 c.font='46px Serif,Hindi,serif';
 let row='',y=1170;
 for(const word of tr(lines[pick]).split(' ')){
 if(c.measureText(row+word).width>835){c.fillText(row.trim(),540,y);y+=65;row=''}
 row+=word+' '
 }
 c.fillText(row.trim(),540,y);
 const a=document.createElement('a');a.href=card.toDataURL('image/jpeg',.92);a.download='Pooja-Prateek-Diya.jpg';a.click()
 }catch{$('#privacy').textContent=tr(['Please try saving again when online.','इंटरनेट मिलने पर फिर प्रयास करें।'])}
};
