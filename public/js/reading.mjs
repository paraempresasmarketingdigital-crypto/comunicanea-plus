import {esc} from './markdown.mjs';

export function readingTools(a,url){
 const share='https://wa.me/?text='+encodeURIComponent(a.title+' '+url);
 return `<div class="cn-tools" role="group" aria-label="Opciones de lectura">
 <a href="${esc(share)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
 <button type="button" data-cn-copy>Copiar enlace</button>
 <button type="button" data-cn-size="-1" aria-label="Reducir letra">A−</button>
 <button type="button" data-cn-size="1" aria-label="Aumentar letra">A+</button>
 <span role="status"></span></div>`;
}
export function related(items,a){
 const seen=new Set([a.slug]);
 return items.filter(x=>{
  if(!x?.slug||seen.has(x.slug)||x.id===a.id)return false;
  if(x.expiresAt&&![true,'true'].includes(x.permanent)&&!(Date.parse(x.expiresAt)>Date.now()))return false;
  seen.add(x.slug);
  return true;
 }).sort((x,y)=>Number(y.category===a.category)-Number(x.category===a.category)).slice(0,6);
}
export function enableReading(){
 let size=19;
 function resize(n){
  size=Math.min(29,Math.max(17,n));
  document.documentElement.style.setProperty('--cn-text',size+'px');
 }
 try{resize(Number(localStorage.getItem('cn-text'))||size);}catch{}
 document.addEventListener('click',async e=>{
  const button=e.target.closest('.cn-tools button');
  if(!button)return;
  const status=button.parentNode.querySelector('[role=status]');
  if(button.dataset.cnSize){
   resize(size+2*Number(button.dataset.cnSize));
   try{localStorage.setItem('cn-text',String(size));}catch{}
   status.textContent='Letra de '+size+' píxeles';
  }else{
   const url=location.origin+location.pathname+location.search;
   try{await navigator.clipboard.writeText(url);status.textContent='Enlace copiado';}
   catch{window.prompt('Copiá el enlace de la noticia',url);}
  }
 });
}
