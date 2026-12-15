// Public information only. Use ISO timestamps with the Indian offset +05:30.
// Use [English, Hindi] for translated text. Empty optional fields stay hidden.
const wedding = {
  preview: true,
  names: [['Pooja','पूजा'],['Prateek','प्रतीक']],
  start: '', end: '', city: '', venue: '', address: '', maps: '',
  invocation: '॥ श्री गणेशाय नमः ॥',
  families: [[],[]],
  travel: '', contact: '', pdf: '',
  // Set confirmed to true only after the family approves an event.
  events: [
    ['Ganesh Sthapana','गणेश स्थापना'],['Mehendi','मेहंदी'],['Mayra','मायरा'],
    ['Haldi','हल्दी'],['Sangeet','संगीत'],['Baraat','बारात'],
    ['Varmala & Pheras','वरमाला और फेरे'],['Reception','स्वागत समारोह']
  ].map((name,id)=>({name,id,confirmed:false,start:'',end:'',venue:'',maps:'',dress:'',art:''}))
};
if(typeof module!=='undefined') module.exports=wedding;
