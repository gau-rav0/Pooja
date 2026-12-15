const w=require('./wedding.js');
const valid=s=>/T.*\+05:30$/.test(s)&&Number.isFinite(Date.parse(s));
const errors=[];
if(!w.start||!valid(w.start))errors.push('Wedding date and time in IST');
for(const key of ['venue','address','city','maps'])if(!w[key])errors.push(key);
for(const e of w.events.filter(e=>e.confirmed)){
  if(!valid(e.start)||!e.venue||!e.maps)errors.push(e.name[0]);
}
if(!w.events.some(e=>e.confirmed))errors.push('Confirmed schedule');
if(w.preview)errors.push('Family sign-off and preview flag');
if(errors.length){
  console.warn('Preview only. Pending:',errors.join(', '));
  if(!w.preview||process.argv.includes('--release'))process.exitCode=1;
}
