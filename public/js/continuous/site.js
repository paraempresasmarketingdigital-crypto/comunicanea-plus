import {cleanNewsItem} from '../richtext.mjs?v=rss20';
import {columnistsMarkup} from '../columnists.mjs?v=nc11';
import {frontParts,markupKey} from '../front.mjs?v=cnplus-portal19';
import {mediaUrl} from '../media-url.mjs';
let staticSnapshot=null,staticRequest=null,liveSnapshot=null,liveRequest=null,liveAt=0,staticAt=0;
const cacheMs=60000;
let disposeRefresh=()=>{};
function staff(){try{return ['admin1','admin2','journalist'].includes(JSON.parse(sessionStorage.getItem('nc_user')||'null')?.role);}catch{return false;}}
function getStatic(force=false){if(!force&&staticSnapshot&&Date.now()-staticAt<cacheMs)return Promise.resolve(staticSnapshot);return staticRequest??=fetch('/data/list.json',{cache:'no-store',signal:AbortSignal.timeout(8000)}).then(r=>{if(!r.ok)throw Error('Índice no disponible');return r.json();}).then(d=>{staticAt=Date.now();return staticSnapshot=d;}).catch(()=>staticSnapshot).finally(()=>staticRequest=null);}
function getLive(force=false){if(!force&&liveSnapshot&&Date.now()-liveAt<cacheMs)return Promise.resolve(liveSnapshot);return liveRequest??=fetch('/api/news'+(force&&staff()?'?revisar=1':''),{cache:'no-store',signal:AbortSignal.timeout(35000)}).then(async r=>{const v=await r.json();if(!r.ok||!v.ok||!Array.isArray(v.data?.articles))throw Error('Noticias no disponibles');liveAt=Date.now();return liveSnapshot=v.data;}).catch(()=>null).finally(()=>liveRequest=null);}
const date=v=>Date.parse(v||'')||0;
function newest(a,b){if(!a)return b;if(!b)return a;return date(a.updatedAt)>=date(b.updatedAt)?a:b;}
export async function init(root,url,breaking,articleIdFromHtml){
const $=s=>root.querySelector(s)||(breaking?.matches(s)?breaking:breaking?.querySelector(s))||null;
const q=url.searchParams,section=q.get('seccion')||'',term=(q.get('q')||'').trim().toLocaleLowerCase('es-AR');
if(root.isConnected)document.body.dataset.front=section||term?'listing':'cover';
// Preferimos el HTML estático cuando está actualizado; si GitHub no publicó aún, abrimos la noticia en vivo.
let compiled=new Map();
const link=a=>{
  const s=compiled.get(a.id);
  return s&&s.slug===a.slug&&s.updatedAt===a.updatedAt?'/noticias/'+encodeURIComponent(a.slug)+'/':'/noticia.html?slug='+encodeURIComponent(a.slug);
};

const src=value=>mediaUrl(value,location.origin,{relative:true})||'/images/placeholder.svg';
let articles=[], lastData=null, active=true;
const desired=new Map();
function setHtml(selector,markup){const el=$(selector);if(!el||desired.get(selector)===markup)return;desired.set(selector,markup);const key=markupKey(markup);if(el.dataset.ncMarkup===key)return;el.dataset.ncMarkup=key;const template=document.createElement('template');template.innerHTML=markup;el.replaceChildren(template.content);}
function setText(selector,text){const el=$(selector);if(el&&el.textContent!==text)el.textContent=text;}
function publishHeadlines(){if(root.isConnected)document.dispatchEvent(new CustomEvent('nc:headlines',{detail:articles.slice(0,8).map(a=>({title:a.title,url:link(a)}))}));}
root.ncPublishHeadlines=publishHeadlines;
const search=$('#search-form input');
if(search)search.value=q.get('q')||'';
const more=$('#cn-more');
const stateKey='cn-limit:'+url.pathname+url.search;
let limit=24;
try{limit=Math.max(24,Number(sessionStorage.getItem(stateKey))||24);}catch{}
if(more)more.onclick=()=>{
 const old=$('#news-grid').children.length;
 limit+=24;
 try{sessionStorage.setItem(stateKey,String(limit));}catch{}
 const data=lastData;lastData=null;render(data);
 const first=$('#news-grid').children[old];
 first?.focus({preventScroll:true});
 first?.scrollIntoView({block:'start'});
};
function render(data){
 if(!active||!data||(data===lastData)||date(data.updatedAt)<date(lastData?.updatedAt))return;lastData=data;
 articles=(data.articles||[]).map(cleanNewsItem).filter(a=>a.status==='published'&&(!a.expiresAt||a.permanent===true||a.permanent==='true'||Date.parse(a.expiresAt)>Date.now())).sort((a,b)=>date(b.publishedAt)-date(a.publishedAt));
 const s=data.settings||{},parts=frontParts(articles,data.banners,link,src,section,term,limit);
 if(more){more.hidden=!parts.more||section==='Columnistas';more.textContent='Mostrar más noticias ('+parts.more+')';}
 setText('#news-count',section==='Columnistas'?'':parts.count+(parts.count===1?' publicación':' publicaciones'));
 publishHeadlines();
 setText('#page-subtitle',section||term?'':s.about||'');
 if($('#breaking')){$('#breaking').hidden=!s.breakingText;setText('#breaking-text',s.breakingText||'');}
 setText('#page-title',section||(term?`Resultados de «${q.get('q')}»`:(s.heroTitle||'La actualidad del NEA, en primer plano')));
 
 setText('#list-heading',section|| (term?'Resultados de búsqueda':'Más noticias del NEA'));
 setHtml('#lead-container',parts.lead);setHtml('#news-grid',parts.grid);setHtml('#policiales-grid',parts.police);
 const pg=$('#policiales-grid');if(pg){pg.hidden=!parts.police;if(pg.previousElementSibling)pg.previousElementSibling.hidden=pg.hidden;}
 if(section){const cta=$('.newsroom-cta');if(cta){cta.href='/admin/#articles?category='+encodeURIComponent(section);cta.textContent='+ Añadir noticia en '+section;}}
 if(section==='Columnistas'){const profiles=Array.isArray(data.columnists)?data.columnists:[];setHtml('#lead-container','');setHtml('#news-grid',columnistsMarkup(profiles,link,src,q.get('autor')||'',term,q.get('pagina')||1));setText('#list-heading','Columnistas');const cta=$('.newsroom-cta');if(cta){cta.href='/admin/#columnists';cta.textContent='+ Crear columnista';}}
 setHtml('#ad-top',parts.top);setHtml('#ad-inline',parts.inline);setHtml('#ad-side',parts.side);
 if(root.isConnected)delete document.body.dataset.ncQueryPending;
}
 // Guardamos únicamente la noticia elegida en esta pestaña para abrirla sin otra espera.
 root.addEventListener('click',event=>{
   const el=event.target.closest('a[href*="/noticia.html?slug="]');
   if(!el)return;
   try{
     const target=new URL(el.href,location.origin),selected=articles.find(x=>x.slug===target.searchParams.get('slug'));
     if(!selected||!selected.body||selected.status!=='published'||(selected.expiresAt&&!([true,'true'].includes(selected.permanent))&&Date.parse(selected.expiresAt)<=Date.now()))return;
     sessionStorage.setItem('nc_article_shortcache',JSON.stringify({at:Date.now(),item:selected}));
     sessionStorage.setItem('nc_related_shortcache',JSON.stringify(articles.slice(0,25).map(a=>({id:a.id,slug:a.slug,title:a.title,category:a.category,compiled:link(a).startsWith("/noticias/"),expiresAt:a.expiresAt,permanent:a.permanent}))));
   }catch{}
 },true);
 // Refresh only the home content. Preserve the mounted radio and the manually featured story.
 disposeRefresh();
 let interval=null,observer=null,refreshing=false,lastAttempt=0,everConnected=root.isConnected;
 const cleanup=()=>{active=false;if(interval!==null)clearInterval(interval);observer?.disconnect();document.removeEventListener('visibilitychange',wake);window.removeEventListener('focus',wake);window.removeEventListener('pageshow',wake);};
 disposeRefresh=cleanup;
 async function refresh(force=false){
   if(!active||refreshing||document.hidden||(!root.isConnected&&everConnected))return;
   refreshing=true;lastAttempt=Date.now();
   const live=getLive(force),snapshot=getStatic(force);
   try{const s=await snapshot;if(!active)return;if(s)compiled=new Map((s.articles||[]).map(a=>[a.id,a]));
     const best=newest(liveSnapshot,s);if(best)render(best);
     const fresh=await live;if(active&&fresh)render(newest(fresh,s));
   }finally{refreshing=false;}
 }
 function wake(){if(active&&root.isConnected&&!document.hidden&&Date.now()-lastAttempt>10000)void refresh(true);}
 const pending=getLive(staff());
 const snapshot=await getStatic(staff());
 if(!active)return;
 if(snapshot)compiled=new Map((snapshot.articles||[]).map(a=>[a.id,a]));
 const initial=newest(liveSnapshot,snapshot);
 if(initial)render(initial);else if(!root.querySelector('.lead-card')||section||term)render({articles:[],settings:{},banners:[]});
 void pending.then(fresh=>{if(active&&fresh)render(newest(fresh,snapshot));});
 lastAttempt=Date.now();
 interval=setInterval(()=>{if(root.isConnected&&!document.hidden)void refresh(true);},60000);
 document.addEventListener('visibilitychange',wake);window.addEventListener('focus',wake);window.addEventListener('pageshow',wake);
 observer=new MutationObserver(()=>{if(root.isConnected)everConnected=true;else if(everConnected)cleanup();});
 observer.observe(document.body,{childList:true,subtree:true});
}
