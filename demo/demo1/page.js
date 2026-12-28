
const scan=document.getElementById('scan'),syl=[...scan.querySelectorAll('.syl')],msg=document.getElementById('msg'),chk=document.getElementById('check');
syl.forEach(b=>b.onclick=()=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true'));
chk.onclick=()=>{const on=scan.classList.toggle('scanned');chk.textContent=on?'Hide the scan':'Show the scan';
const n=syl.filter(b=>(b.getAttribute('aria-pressed')==='true')===(b.dataset.s==='1')).length;
msg.textContent=on?`You matched ${n} of ${syl.length}. A slash is stressed, a curve is light: five rising feet, iambic pentameter.`:'Try it: tap the syllables you would stress.'};
let ac;document.getElementById('beat').onclick=()=>{ac=ac||new AudioContext();ac.resume();syl.forEach((b,i)=>{const t=ac.currentTime+i*.3,o=ac.createOscillator(),g=ac.createGain(),s=b.dataset.s==='1';o.frequency.value=s?330:220;g.gain.setValueAtTime(s?.25:.09,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.25)})};

document.querySelectorAll('.post button').forEach(b=>b.onclick=()=>{const p=b.parentNode,f=document.createElement('iframe');f.title='Instagram post';f.src='https://www.instagram.com/p/'+p.dataset.id+'/embed/';p.replaceChildren(f)});
