
document.querySelectorAll('.post button').forEach(b=>b.onclick=()=>{const p=b.parentNode,f=document.createElement('iframe');f.title='Instagram post';f.src='https://www.instagram.com/p/'+p.dataset.id+'/embed/';p.replaceChildren(f)});
