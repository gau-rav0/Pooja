// Keep one continuous stage behind the text. Only the scroll position drives scene changes.
(()=>{
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const day=$('.day'),sun=$('.sunset'),night=$('.dusk'),wash=$('.wash');
const canvas=$('#air'),ctx=canvas.getContext('2d');
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=v=>{const x=clamp(v);return x*x*(3-2*x)};
let width,height,bless,family,end,max,scheduled=false,evening=0,frame=0,previous=0;
function measure(){
  width=innerWidth;height=innerHeight;
  const scale=Math.min(1.6,devicePixelRatio||1);
  canvas.width=width*scale;canvas.height=height*scale;ctx.setTransform(scale,0,0,scale,0,0);
  bless=$('#bless').offsetTop;family=$('#family').offsetTop;end=$('footer').offsetTop;
  max=Math.max(1,document.documentElement.scrollHeight-height);paint();
}
function paint(){
  scheduled=false;
  const y=Math.max(0,scrollY);
  const lake=ease((y-bless*.27)/(bless*.72));
  evening=ease((y-family-height*.24)/Math.max(1,end-family-height*.28));
  sun.style.opacity=lake;night.style.opacity=evening;
  const voyage=ease((y-bless*.6)/Math.max(1,family-bless*.6));
  const shade=(.54-.23*voyage)*ease(y/bless*1.4)*(1-evening)+.17*evening;
  wash.style.backgroundColor='rgba(25,9,27,'+shade+')';
  $('#progress').style.transform='scaleX('+clamp(y/max)+')';
  if(!reduced.matches){
    day.style.transform='translate3d(0,'+(-lake*4)+'%,0) scale('+(1+lake*.09)+')';
    sun.style.transform='scale('+(1.1-.1*clamp(y/end))+')';
    sun.firstElementChild.style.transform='translate3d('+((.5-voyage)*30*(width/height<.7?1:0))+'%,0,0)';
    night.style.transform='scale('+(1.08-.08*evening)+')';
  }
}
addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(paint)}},{passive:true});
addEventListener('resize',measure);
if(window.ResizeObserver)new ResizeObserver(measure).observe($('main'));
measure();
const blocks=all('section:not(#couple),footer');
if(window.IntersectionObserver){
  const reveal=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){e.target.classList.remove('pending');reveal.unobserve(e.target)}
  },{rootMargin:'0px 0px -7% 0px'});
  blocks.forEach(block=>{
    [...block.children].forEach((el,i)=>el.style.setProperty('--n',i));
    block.classList.add('pending');reveal.observe(block);
  });
}
[...$('#couple .copy').children].forEach((el,i)=>el.style.setProperty('--n',i));
all('nav a,.scroll').forEach(a=>a.addEventListener('click',e=>{
  const dest=document.getElementById(a.hash.slice(1));if(!dest)return;
  e.preventDefault();dest.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
}));
// A sparse foreground of rose petals. At dusk they give way to rising lamp embers.
const petals=Array.from({length:24},(_,i)=>({x:Math.random(),offset:Math.random(),speed:9+Math.random()*8,r:3+Math.random()*4,phase:i*2.39}));
function draw(now){
  frame=requestAnimationFrame(draw);
  if(now-previous<30)return;
  previous=now;
  const t=now/1000;
  ctx.clearRect(0,0,width,height);
  for(const p of petals){
    const f=(p.offset+t/p.speed)%1;
    const x=p.x*width+Math.sin(t*.82+p.phase)*26;
    const y=(height+40)*f-20;
    const alpha=Math.sin(f*Math.PI);
    if(evening<1){
      ctx.save();ctx.translate(x,y);ctx.rotate(p.phase+t*.84);ctx.scale(.62+.37*Math.sin(t*2+p.phase),1);
      ctx.globalAlpha=(1-evening)*alpha*.78;
      ctx.fillStyle=p.phase%3>1?'#ffaf9e':'#e56469';
      const r=p.r;
      ctx.beginPath();ctx.moveTo(0,r);ctx.bezierCurveTo(-r,.15*r,-r,-r,0,-.7*r);ctx.bezierCurveTo(r,-r,.65*r,.5*r,0,r);ctx.fill();ctx.restore();
    }
    if(evening>0){
      ctx.globalAlpha=evening*alpha*.85;ctx.fillStyle='#ffd484';ctx.beginPath();ctx.arc(x,height-y,p.r*.29,0,7);ctx.fill();
    }
  }
  // Small flocks trace the horizon in the amber light.
  if(scrollY>bless*.62 && evening<1){
    const phase=(t/20)%1;
    ctx.globalAlpha=.72*ease((scrollY/bless-.62)*3)*(1-evening);
    ctx.strokeStyle='#fff2cb';ctx.lineWidth=1.6;
    for(let i=0;i<5;i++){
      const x=phase*(width+220)-70-i*21;
      const y=height*(.19+.023*Math.sin(phase*6))+[0,11,-12,22,-23][i];
      const wing=4*Math.sin(t*3+i*.7)-1;
      ctx.beginPath();ctx.moveTo(x-7,y+wing);ctx.quadraticCurveTo(x-4,y-3,x,y);
      ctx.quadraticCurveTo(x+4,y-3,x+7,y+wing);ctx.stroke();
    }
  }
  if(evening>.3){
    for(let i=0;i<3;i++){
      const f=(t/5+i/3)%1;
      if(f>.57)continue;
      const x=width*.5+Math.min(width,height*.68)*[-.26,.21,.025][i],y=height*[.19,.14,.25][i];
      ctx.globalAlpha=evening*.72*Math.pow(1-f/.57,1.6);
      ctx.fillStyle='#ffe1a0';
      for(let j=0;j<42;j++){
        const a=j*2.4,r=(1-Math.exp(-f*6))*Math.min(width,height)*(.08+(j%4)*.018);
        ctx.fillRect(x+r*Math.cos(a),y+r*Math.sin(a)+f*f*85,1.7,1.7);
      }
    }
  }
  ctx.globalAlpha=1;
}
function run(){
  cancelAnimationFrame(frame);ctx.clearRect(0,0,width,height);
  if(!document.hidden&&!reduced.matches)frame=requestAnimationFrame(draw);
}
document.addEventListener('visibilitychange',run);reduced.addEventListener?.('change',run);run();
})();
