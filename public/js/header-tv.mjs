import {channels,defaultChannel} from './tv-channels.mjs?v=2';
export function mountHeaderTV(){
 const media=document.querySelector('.nc-header-media'),radio=document.getElementById('nc-radio');
 if(!media||!radio||media.querySelector('.cn-header-tv'))return;
 const isTV=!!document.getElementById('cn-tv'),audioPanel=document.createElement('section');
 audioPanel.className='cn-header-radio cn-header-audio';audioPanel.setAttribute('aria-label','Radio de COMUNICANEA+');
 const heading=document.createElement('div');heading.className='cn-header-radio-label';heading.textContent='RADIO EN LÍNEA';
 audioPanel.append(heading,radio);media.after(audioPanel);
 media.parentElement.classList.add('cn-av-header');
 const panel=document.createElement('section');panel.className='cn-header-tv';panel.setAttribute('aria-label','Televisión en vivo');
 panel.innerHTML='<div class="cn-header-tv-label"><strong>COMUNICANEA+ TV</strong><a href="/streaming.html">Todos los canales</a></div>';
 media.prepend(panel);
 if(isTV)return;
 const screen=document.createElement('div');screen.className='cn-header-tv-screen';panel.append(screen);
 const controls=document.createElement('div');controls.className='cn-header-tv-controls';panel.append(controls);
 const select=document.createElement('select');select.setAttribute('aria-label','Cambiar canal');
 for(const [i,ch] of channels.entries()){const o=document.createElement('option');o.value=String(i);o.textContent=ch[0];select.append(o)}
 select.value=String(channels.indexOf(defaultChannel));
 const button=document.createElement('button');button.type='button';controls.append(select,button);
 const source=document.createElement('a');source.className='cn-header-tv-source';source.target='_blank';source.rel='noopener noreferrer';source.textContent='Señal oficial';controls.append(source);
 let active=false;
 function play(automatic=false){
  const ch=channels[Number(select.value)];if(!ch)return;
  document.dispatchEvent(new Event('cnplus:tv-start'));
  const frame=document.createElement('iframe');frame.title=ch[0]+' · Televisión en vivo';frame.src='https://www.youtube-nocookie.com/embed/'+ch[3]+'?autoplay=1&playsinline=1'+(automatic?'&mute=1':'');frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';screen.replaceChildren(frame);source.href=ch[4];active=true;button.textContent='Detener';
 }
 function stop(){active=false;const label=document.createElement('span');label.textContent='Televisión en pausa';screen.replaceChildren(label);button.textContent='Ver TV'}
 button.onclick=()=>active?stop():play();select.onchange=()=>play();
 document.addEventListener('cnplus:radio-start',stop);
 play(true);
}
