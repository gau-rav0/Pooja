'use strict';
const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s);
const w=wedding, gate=$('#gate'), sound=$('#music');
const siteRoot=new URL('.',document.currentScript.src);
const rang=!!$('.mail'), visit=rang?'rangOpened':'opened';
function pref(k,v){
  try {if(v===undefined)return localStorage.getItem(k); localStorage.setItem(k,v)}catch{}
}
let hindi=pref('lang')==='hi', audio, loop, opening;
const tr=v=>Array.isArray(v)?(v[+hindi]||v[0]):v;
function add(parent,tag,value,cls){
  const el=document.createElement(tag);
  el.textContent=tr(value)||'';
  if(cls)el.className=cls;
  parent.append(el);
  return el;
}
function link(parent,label,url){
  const a=add(parent,'a',label,'action');
  a.href=url;return a;
}
function map(parent,url){
  if(/^https:\/\/(maps\.app\.goo\.gl|maps\.google\.com|www\.google\.com\/maps)\//.test(url)){
    const a=link(parent,['Get directions ↗','रास्ता देखें ↗'],url);
    a.target='_blank';a.rel='noopener noreferrer';
  }
}
const valid=d=>!!d&&Number.isFinite(Date.parse(d));
const day=d=>new Date(+new Date(d)+19800000).toISOString().slice(0,10);
function format(d,options={dateStyle:'long',timeStyle:'short'}){
  return new Intl.DateTimeFormat(hindi?'hi-IN':'en-IN',{timeZone:'Asia/Kolkata',...options}).format(new Date(d));
}
function calendar(parent,event,title){
  if(!valid(event.start))return;
  const stamp=d=>new Date(d).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
  const escape=s=>String(s||'').replace(/[\\,;]/g,m=>'\\'+m).replace(/\r?\n/g,'\\n');
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//PP//Royal Palace//EN','BEGIN:VEVENT',
    'UID:'+stamp(event.start)+'-'+(event.id??'wedding')+'@pooja-prateek-invite.vercel.app',
    'DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(event.start)];
  if(valid(event.end)&&Date.parse(event.end)>Date.parse(event.start))lines.push('DTEND:'+stamp(event.end));
  lines.push('SUMMARY:'+escape(title),'LOCATION:'+escape(tr(event.venue)),'END:VEVENT','END:VCALENDAR','');
  link(parent,['Add to calendar','कैलेंडर में जोड़ें'],'data:text/calendar;charset=utf-8,'+encodeURIComponent(lines.join('\r\n'))).download='invitation.ics';
}
function clock(){
  if(!valid(w.start))return;
  const left=Math.floor((Date.parse(w.start)-Date.now())/1000);
  const n=[Math.floor(left/86400),Math.floor(left/3600)%24,Math.floor(left/60)%60,left%60];
  $('#count').textContent=left>0?n.map((x,i)=>x+' '+tr([['Days','Hours','Min','Sec'],['दिन','घंटे','मिनट','सेकंड']])[i]).join(' · '):
    day(Date.now())===day(w.start)?tr(['Today is our wedding!','आज हमारा विवाह है!']):tr(['Thank you for your blessings','आपके आशीर्वाद के लिए धन्यवाद']);
}
function render(){
  document.documentElement.lang=hindi?'hi':'en';
  all('[data-hi]').forEach(el=>{el.dataset.en??=el.textContent;el.textContent=hindi?el.dataset.hi:el.dataset.en});
  $('#language').textContent=hindi?'EN':'हिन्दी';
  $('#blessing').textContent=w.invocation;
  all('.names').forEach(el=>{el.replaceChildren(tr(w.names[0])+' ');add(el,'em','&');el.append(' '+tr(w.names[1]))});
  all('.date').forEach(el=>el.textContent=valid(w.start)?format(w.start,{dateStyle:'long'}):tr(['Wedding Date','विवाह तिथि']));
  $('#city').textContent=tr(w.city)||tr(['Wedding City','विवाह शहर']);
  $('#place').textContent=tr(w.venue)||tr(['Wedding Venue','विवाह स्थल']);
  $('#address').textContent=tr(w.address)||tr(['Venue Address','स्थल का पता']);
  ['calendar','directions','schedule','relatives'].forEach(id=>$('#'+id).replaceChildren());
  if(valid(w.start))add($('#calendar'),'p',format(w.start,{timeStyle:'short'})+' IST');
  calendar($('#calendar'),w,$('h1').textContent);
  clock();map($('#directions'),w.maps);
  if(w.travel){$('#travel').hidden=false;$('#travel p').textContent=tr(w.travel)}
  const events=w.events.filter(e=>e.confirmed).sort((a,b)=>(Date.parse(a.start)||Infinity)-(Date.parse(b.start)||Infinity));
  const schedule=$('#schedule');
  if(rang){
    $('.venue').textContent=$('#place').textContent;
    $('#prayer').hidden=!w.invocation;
    if(!events.length && w.preview){
      add(schedule,'p',['A glimpse of the celebrations · Programme to be confirmed','उत्सव की एक झलक · कार्यक्रम की पुष्टि शेष है']);
      events.push(...[1,3,4,6].map(id=>w.events[id]));
    }
  }
  if(!events.length)add(schedule,'p',['We’ll share the celebration schedule here once our families have confirmed the timings.','विवाह कार्यक्रम का विवरण शीघ्र साझा करेंगे।']);
  for(const e of events){
    const card=add(schedule,'article');
    if(rang){
      card.dataset.id=e.id;
      const scenes={1:'0 100%',3:'50% 100%',4:'100% 100%',6:'50% 0'};
      if(!e.art && scenes[e.id])add(card,'div','','art').style.backgroundPosition=scenes[e.id];
      if(!e.confirmed){
        add(card,'h3',e.name);
        add(card,'p',({
          1:['Let the colours of henna begin our celebrations.','मेहंदी के रंगों संग उत्सव की शुरुआत करें।'],
          3:['A little sunshine, a little turmeric and a whole lot of happiness.','थोड़ी धूप, थोड़ी हल्दी और ढेर सारी खुशियाँ।'],
          4:['An evening of music, laughter and dancing.','सुर, ताल और हँसी से सजी एक शाम।'],
          6:['With your blessings, we begin a lifetime together.','आपके आशीर्वाद से हम अपना नया जीवन आरंभ करेंगे।']
        })[e.id]);
        continue;
      }
    }
    if(e.art){const img=add(card,'img');img.loading='lazy';img.alt='';img.src=new URL(e.art,siteRoot)}
    if(valid(e.start)&&day(e.start)===day(Date.now()))add(card,'b',['Today','आज']);
    add(card,'h3',e.name);
    add(card,'p',valid(e.start)?format(e.start)+' IST':['Event Date · Event Time','तिथि · समय']);
    if(e.venue)add(card,'p',e.venue);
    if(e.dress)add(card,'p',e.dress);
    map(card,e.maps);calendar(card,e,tr(e.name)+' | '+$('h1').textContent);
  }
  w.families.forEach((list,i)=>{
    const block=add($('#relatives'),'div');
    add(block,'h3',w.names[i]);
    for(const name of list)add(block,'p',name);
    if(!list.length&&w.preview)add(block,'p',i?["Groom’s Parents","वर के माता-पिता"]:["Bride’s Parents","वधू के माता-पिता"]);
  });
  all('#actions .action').forEach(el=>el.remove());
  if(w.pdf)link($('#actions'),['Download invitation','निमंत्रण डाउनलोड करें'],new URL(w.pdf,siteRoot)).download='Invitation.pdf';
  if(/^\+?\d{10,15}$/.test(w.contact))link($('#actions'),['Call our family','संपर्क करें'],'tel:'+w.contact);
}
function music(on){
  try{
    if(on){
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      audio.resume().catch(()=>music(false));
      if(!loop){
        // Original pentatonic plucked melody over a soft tonic drone.
        const notes=[0,2,4,7,9,7,4,2,4,7,12,9,7,4,2,0,7,9,12,14,12,9,7,4,2,4,7,4,2,0,-5,0];
        let i=0;
        function pluck(semi,volume){
          const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
          o.frequency.value=293.665*2**(semi/12);
          g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.04);
          g.gain.exponentialRampToValueAtTime(.0001,t+2.6);
          o.connect(g).connect(audio.destination);o.start(t);o.stop(t+2.7);
        }
        const beat=()=>{if(!document.hidden){if(i%4===0)pluck(-12,.035);pluck(notes[i++%notes.length],.045)}};
        beat();loop=setInterval(beat,720);
      }
    }else audio?.suspend();
  }catch{on=false}
  sound.setAttribute('aria-pressed',String(on));sound.setAttribute('aria-label',on?'Mute music':'Play music');
}
document.addEventListener('visibilitychange',()=>{if(audio&&sound.getAttribute('aria-pressed')==='true')document.hidden?audio.suspend():audio.resume()});
sound.onclick=()=>{const on=sound.getAttribute('aria-pressed')!=='true';pref('music',on?'yes':'no');music(on)};
function finish(){
  clearTimeout(opening);gate.hidden=true;gate.classList.remove('opening');
  pref(visit,'yes');scrollTo(0,0);$('#couple').focus({preventScroll:true});
}
$('#enter').onclick=e=>{
  e.preventDefault();if(gate.classList.contains('opening'))return;
  if(pref('music')!=='no')music(true);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return finish();
  gate.classList.add('opening');opening=setTimeout(finish,rang?2610:2200);
};
$('#skip').onclick=e=>{e.preventDefault();finish()};
$('#replay').onclick=e=>{e.preventDefault();gate.hidden=false;history.replaceState(null,'',location.pathname);scrollTo(0,0);$('#enter').focus({preventScroll:true})};
$('#language').onclick=()=>{hindi=!hindi;pref('lang',hindi?'hi':'en');render()};
$('#print').onclick=()=>window.print();
render();setInterval(clock,1000);
if((pref(visit)==='yes'||(rang&&location.hash))&&location.hash!=='#gate')gate.hidden=true;
for(const id of ['music','language','print'])$('#'+id).hidden=false;
