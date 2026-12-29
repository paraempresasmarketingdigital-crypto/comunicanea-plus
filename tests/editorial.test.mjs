import test from 'node:test';
import assert from 'node:assert/strict';
import {frontSelection,frontParts,navMarkup} from '../public/js/front.mjs';
import {columnistsMarkup,authorBox} from '../public/js/columnists.mjs';
import {videoId,videoMarkup} from '../public/js/video.mjs';
import {markdown,safeUrl} from '../public/js/markdown.mjs';
const link=a=>'/noticias/'+a.slug+'/',src=x=>x;
test('Portada: orden cronológico, destacada manual y ausencia de duplicados',()=>{
 const items=Array.from({length:10},(_,i)=>({id:String(i),slug:'nota-'+i,publishedAt:new Date(2026,11,1+i).toISOString(),featured:i===2}));
 const f=frontSelection(items);assert.equal(f.lead.id,'2');assert.deepEqual(f.secondary.map(x=>x.id),['9','8']);assert.equal(f.latest[0].id,'7');
 assert.equal(new Set([f.lead,...f.latest,...f.secondary,...f.remaining].map(x=>x.id)).size,10);
 assert.equal(frontSelection([]).lead,null);
});
test('Columnistas: perfiles, enlaces escapados, sección y exclusión de portada',()=>{
 const a={id:'1',slug:'nota',title:'Columna',category:'Opinión',columnistId:'autor',featured:false};
 assert.equal(frontParts([a],[],link,src).count,0);
 assert.equal(frontParts([a],[],link,src,'Opinión').count,1);
 assert.match(navMarkup([]),/Columnistas/);assert.match(navMarkup([]),/TV en vivo/);
 const p={id:'autor',name:'Nombre <prueba>',bio:'Biografía',columns:[a]};
 assert.match(columnistsMarkup([p],link,src),/Nombre &lt;prueba&gt;/);
 assert.match(authorBox(p,src),/autor=autor/);
});
test('Video: URLs de YouTube y rechazo de protocolos o dominios ajenos',()=>{
 const id='abcdefghijk';
 for(const url of ['https://youtu.be/'+id,'https://www.youtube.com/watch?v='+id,'https://youtube.com/live/'+id,'https://www.youtube.com/shorts/'+id])assert.equal(videoId(url),id);
 for(const url of ['http://youtu.be/'+id,'https://youtube.com.evil.test/watch?v='+id,'javascript:alert(1)','https://youtu.be/bad'])assert.equal(videoId(url),'');
 assert.match(videoMarkup('https://youtu.be/'+id),/youtube-nocookie\.com\/embed\/abcdefghijk/);
 assert.equal(videoMarkup('https://example.org/'),'');
});
test('Markdown: no admite HTML arbitrario ni enlaces javascript',()=>{
 assert.match(markdown('**Nota**\n\n<script>alert(1)</script>'),/&lt;script&gt;/);
 assert.doesNotMatch(markdown('<script>alert(1)</script>'),/<script>/);
 assert.equal(safeUrl('javascript:alert(1)'),'');
});

test('Menú: secciones temáticas visibles y provincias en el desplegable',()=>{
 const names=['Región NEA','Chaco','Corrientes','Formosa','Misiones','Actualidad','Policiales','Política','Economía','Sociedad','Locales','Interior','Educación','Salud','Deportes','Cultura','Opinión','Entretenimiento','Tecnología'];
 const markup=navMarkup(names.map(name=>({name,enabled:true})));
 const [primary,tail]=markup.split('<details class="nav-more">');
 const [dropdown,links]=tail.split('</details>');
 for(const name of names.slice(5))assert.ok(primary.includes('>'+name+'</a>'),name);
 for(const name of names.slice(0,5)){assert.ok(dropdown.includes('>'+name+'</a>'),name);assert.ok(!primary.includes('>'+name+'</a>'),name);}
 assert.match(dropdown,/<summary>Provincias<\/summary>/);assert.match(links,/TV en vivo/);assert.match(links,/Columnistas/);assert.match(links,/Clasificados/);
 assert.doesNotMatch(navMarkup([{name:'Chaco',enabled:false}]),/>Chaco<\/a>/);
});

import {channels,defaultChannel} from '../public/js/tv-channels.mjs';
test('Televisión: C5N es la señal inicial y el catálogo conserva las demás opciones',()=>{assert.equal(defaultChannel[0],'C5N');assert.equal(channels[0][0],'C5N');assert.ok(channels.some(c=>c[0]==='TN'));assert.equal(new Set(channels.map(c=>c[0])).size,channels.length);assert.ok(channels.every(c=>/^[A-Za-z0-9_-]{11}$/.test(c[3])||(c[0]==='CineMATE Music'&&c[3]==='cm-music'&&c[4]==='https://cinemateca.pages.dev/tv?canal=cm-music')));});

import {articleTVSlot} from '../public/js/header-tv.mjs';
test('TV de lectura: cabe solamente entre la noticia y las relacionadas',()=>{
 const slot=articleTVSlot({right:777},{left:1041},{top:12,bottom:1500},{width:1342,height:628});assert.ok(slot);assert.ok(slot.left>=789);assert.ok(slot.left+slot.width<=1029);assert.equal(slot.top,12);
 assert.equal(articleTVSlot({right:950},{left:1041},{top:12,bottom:1500},{width:1342,height:628}),null);
 const upper=articleTVSlot({right:777},{left:1041},{top:500,bottom:1500},{width:1342,height:628});assert.ok(upper);assert.equal(upper.top,371);
 const lower=articleTVSlot({right:777},{left:1041},{top:-600,bottom:1500},{width:1342,height:628});assert.ok(lower);assert.equal(lower.top,12);
 assert.equal(articleTVSlot({right:777},{left:1041},{top:-1500,bottom:0},{width:1342,height:628}),null);
});

import {stepChannel} from '../public/js/header-tv.mjs';
test('Mando: los botones anterior y siguiente recorren todas las señales',()=>{assert.equal(stepChannel(0,-1,10),9);assert.equal(stepChannel(9,1,10),0);assert.equal(stepChannel(3,1,10),4);assert.equal(stepChannel(3,-1,10),2);});

import {readTVAudio,applyTVAudio,mobileReading} from '../public/js/header-tv.mjs';
test('TV: volumen y silencio se conservan al cambiar de señal',()=>{const calls=[];const player={isMuted:()=>false,getVolume:()=>37,setVolume:v=>calls.push(v),unMute:()=>calls.push('sound'),mute:()=>calls.push('mute')};const state=readTVAudio(player);assert.deepEqual(state,{muted:false,volume:37});applyTVAudio(player,state);assert.deepEqual(calls,[37,'sound']);assert.deepEqual(readTVAudio(null,state),state);assert.equal(mobileReading(390),true);assert.equal(mobileReading(1342),false);});

test('Rotación móvil conserva el modo móvil incluso en horizontal ancho',()=>{assert.equal(mobileReading(960,390,true),true);assert.equal(mobileReading(390,960,true),true);assert.equal(mobileReading(1366,768,false),false);assert.equal(mobileReading(1366,900,true),false)});

test('Menú móvil: cuatro accesos principales y resto en Ver más',()=>{const html=navMarkup([]);const mobile=html.split('<div class="nav-mobile"')[1];assert.ok(mobile);const [primary,extra]=mobile.split('<details class="nav-mobile-more">');assert.equal((primary.match(/<a href=/g)||[]).length,4);for(const n of ['Portada','Actualidad','Política','Economía'])assert.ok(primary.includes('>'+n+'</a>'));assert.match(extra,/<summary>Ver más<\/summary>/);for(const n of ['Policiales','Chaco','TV en vivo','Clasificados'])assert.ok(extra.includes('>'+n+'</a>'));});

import {isArticleLink} from '../public/js/header-tv.mjs';
test('Primer toque de noticia: solo enlaces locales a artículos',()=>{const origin='https://example.com';assert.ok(isArticleLink(new URL(origin+'/noticias/nota/'),origin));assert.ok(isArticleLink(new URL(origin+'/noticia.html?slug=nota'),origin));assert.equal(isArticleLink(new URL(origin+'/?seccion=Política'),origin),false);assert.equal(isArticleLink(new URL('https://elsewhere.test/noticias/nota/'),origin),false);});

import {reconcileTVAudio} from '../public/js/header-tv.mjs';
test('Audio no pierde la elección durante cambios de canal ni informes atrasados',()=>{const wanted={muted:false,volume:37};assert.deepEqual(reconcileTVAudio(wanted,{muted:true,volume:100},true),{state:wanted,pending:true});assert.deepEqual(reconcileTVAudio(wanted,wanted,true),{state:wanted,pending:false});assert.deepEqual(reconcileTVAudio(wanted,{muted:true,volume:37},false),{state:{muted:true,volume:37},pending:false});});

test('Mando móvil: sonido junto al encendido, con el mismo botón de audio',async()=>{const {readFileSync}=await import('node:fs');const js=readFileSync(new URL('../public/js/header-tv.mjs',import.meta.url),'utf8');assert.match(js,/button\.after\(sound\)/);assert.match(js,/quietLabel\.append\(soundText\)/);assert.equal((js.match(/const sound=remoteButton\(/g)||[]).length,1);assert.match(js,/sound\.onclick=/);});

import {tvExpansionHistory} from '../public/js/header-tv.mjs';
test('Atrás cierra TV ampliada antes de navegar; Salir consume solo su paso',()=>{const entries=[{ncRadio:true,scroll:83}];let i=0,listener,visible=false;const host={location:{href:'https://example.com/noticias/nota/'},addEventListener:(type,fn)=>{assert.equal(type,'popstate');listener=fn},history:{get state(){return entries[i]},pushState(s,_,url){assert.equal(url,host.location.href);entries.splice(i+1);entries.push(s);i++},replaceState(s){entries[i]=s},back(){i--;listener({state:entries[i]})}}};const h=tvExpansionHistory('header',()=>{visible=true},()=>{visible=false},host);h.open();assert.equal(i,1);assert.ok(visible);h.open();assert.equal(i,1);host.history.back();assert.equal(i,0);assert.equal(visible,false);assert.equal(host.history.state.scroll,83);h.open();h.close();assert.equal(i,0);assert.equal(visible,false);h.close();assert.equal(i,0);});
