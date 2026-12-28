
const scan=document.getElementById('scan'),syl=[...scan.querySelectorAll('.syl')],msg=document.getElementById('msg'),chk=document.getElementById('check');
syl.forEach(b=>b.onclick=()=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true'));
chk.onclick=()=>{const on=scan.classList.toggle('scanned');chk.textContent=on?'Hide the scan':'Show the scan';
const n=syl.filter(b=>(b.getAttribute('aria-pressed')==='true')===(b.dataset.s==='1')).length;
msg.textContent=on?`You matched ${n} of ${syl.length}. A slash is stressed, a curve is light: five rising feet, iambic pentameter.`:'Try it: tap the syllables you would stress.'};
let ac;document.getElementById('beat').onclick=()=>{ac=ac||new AudioContext();ac.resume();syl.forEach((b,i)=>{const t=ac.currentTime+i*.3,o=ac.createOscillator(),g=ac.createGain(),s=b.dataset.s==='1';o.frequency.value=s?330:220;g.gain.setValueAtTime(s?.25:.09,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.25)})};
if(location.protocol.startsWith('http'))document.querySelectorAll('.v').forEach(a=>a.addEventListener('click',ev=>{ev.preventDefault();const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+a.dataset.id+'?autoplay=1';f.allow='autoplay; fullscreen';a.querySelector('.f').replaceChildren(f)},{once:true}));
