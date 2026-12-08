// Official publisher video IDs; no rehosting or third-party stream extraction.
const channels=[
 ['TN','Noticias','TN','cb12KmMMDJA','https://www.youtube.com/@todonoticias/live'],
 ['C5N','Noticias','C5N','rZtTUCxpPuI','https://www.c5n.com/vivo'],
 ['A24','Noticias','A24','ArKbAx1K-2U','https://www.youtube.com/@A24com/live'],
 ['LN+','Noticias','LN+','FEWZjXJ7M0c','https://www.youtube.com/watch?v=FEWZjXJ7M0c'],
 ['Crónica TV','Noticias','CR','hw4uHyct4vg','https://www.youtube.com/@cronicatv/live'],
 ['Canal 26','Noticias','26','dLekkWwTB7M','https://www.youtube.com/watch?v=dLekkWwTB7M'],
 ['Argentina 12','Noticias','A12','21UP3XoRIBU','https://www.youtube.com/watch?v=21UP3XoRIBU'],
 ['TV Pública','Aire','TVP','AeKp5wFkjNc','https://www.youtube.com/watch?v=AeKp5wFkjNc'],
 ['El Nueve','Aire','9','yGLVhAklLyM','https://www.youtube.com/watch?v=yGLVhAklLyM'],
 ['Diputados TV','Institucional','DTV','6Rx2CMf6QiU','https://www.youtube.com/watch?v=6Rx2CMf6QiU']
];
const root=document.getElementById('cn-tv');
if(root){
 const $=id=>document.getElementById(id),screen=$('tv-screen'),initial=screen.firstElementChild.cloneNode(true),title=$('tv-title'),status=$('tv-status'),source=$('tv-source'),stop=$('tv-stop'),list=$('tv-channels'),filters=$('tv-filters');
 let selected=null,category='Todos';
 const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n};
 function render(){
  filters.replaceChildren();for(const c of ['Todos',...new Set(channels.map(a=>a[1]))]){const b=make('button',c);b.type='button';b.setAttribute('aria-pressed',String(category===c));b.onclick=()=>{category=c;render()};filters.append(b)}
  list.replaceChildren();for(const ch of channels.filter(a=>category==='Todos'||a[1]===category)){const b=make('button','','tv-channel');b.type='button';b.setAttribute('aria-pressed',String(selected===ch));const mark=make('span',ch[2],'tv-channel-mark'),info=make('span');info.append(make('b',ch[0]),make('small',ch[1]));b.append(mark,info);b.onclick=()=>play(ch);list.append(b)}
 }
 function play(ch){
  if(!/^[A-Za-z0-9_-]{11}$/.test(ch[3]))return;
  document.dispatchEvent(new Event('cnplus:tv-start'));selected=ch;
  const iframe=make('iframe');iframe.title=ch[0]+' · Reproductor oficial';iframe.src='https://www.youtube-nocookie.com/embed/'+ch[3]+'?autoplay=1&playsinline=1';iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';iframe.allowFullscreen=true;iframe.referrerPolicy='strict-origin-when-cross-origin';
  screen.replaceChildren(iframe);title.textContent=ch[0];status.textContent='Señal del canal. Si no reproduce, consultá su transmisión oficial.';source.href=ch[4];source.hidden=false;stop.hidden=false;render();if(innerWidth<=850)screen.scrollIntoView({block:'start',behavior:'smooth'});
 }
 stop.onclick=()=>{selected=null;screen.replaceChildren(initial.cloneNode(true));title.textContent='Tu ventana a la televisión argentina';status.textContent='Seleccioná un canal.';source.hidden=true;stop.hidden=true;render()};
 render();
}
