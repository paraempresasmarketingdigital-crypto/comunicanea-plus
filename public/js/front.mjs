import {readFrame,frameStyle} from './photo-frame.mjs';
import {esc,dateAR} from './markdown.mjs';
import {articleExcerpt} from './richtext.mjs?v=cnplus-portal19';
export function newsCard(a,link,src,{summary=true}={}){
 return `<a class="news-card" href="${esc(link(a))}">${a.image?`<img loading="lazy" decoding="async" style="${frameStyle(readFrame(a.image))}" src="${esc(src(a.image))}" alt="${esc(a.imageAlt||'')}">`:''}<div class="news-card-copy"><span class="eyebrow">${esc(a.category||'Actualidad')}</span><h3>${esc(a.title)}</h3>${summary?`<p>${esc(articleExcerpt(a,110))}</p>`:''}<small>${a.columnistId&&a.authorName?esc(a.authorName)+' · ':''}${esc(dateAR(a.publishedAt))}</small></div></a>`;
}
// La edición inicial incluyó una noticia destacada de demostración.
 // No se considera una decisión editorial hasta que se vuelva a guardar manualmente.
 const initialDemoId='cnp-seed-90-36447da53e884921';
 const initialDemoTime=Date.parse('2026-12-05T06:46:51.509Z');
 const time=v=>Date.parse(v||'')||0;
 export function isManualFeatured(a){
  return (a.featured===true||a.featured==='true')&&!(a.id===initialDemoId&&time(a.updatedAt)===initialDemoTime);
 }
 export function frontSelection(items){
 const ordered=[...items].sort((a,b)=>time(b.publishedAt)-time(a.publishedAt));
 const lead=ordered.filter(isManualFeatured).sort((a,b)=>time(b.updatedAt)-time(a.updatedAt))[0]||ordered[0];
 if(!lead)return {lead:null,latest:[],secondary:[],remaining:[]};
 const rest=ordered.filter(a=>a.id!==lead.id),secondary=rest.slice(0,2),latest=rest.slice(2,7),remaining=rest.slice(7);
 return {lead,latest,secondary,remaining};
}
export function frontMarkup(items,link,src){
 const {lead:a,latest,secondary}=frontSelection(items);if(!a)return '';
 const image=src(a.image)||'/images/placeholder.svg';
 return `<div class="nc-front-leads"><div class="nc-lead-column"><a class="lead-card" href="${esc(link(a))}"><img loading="eager" fetchpriority="high" style="${frameStyle(readFrame(a.image))}" src="${esc(image)}" alt="${esc(a.imageAlt||'')}"><div class="lead-copy"><span class="eyebrow">${esc(a.category||'Actualidad')}</span><h2>${esc(a.title)}</h2><p>${esc(articleExcerpt(a,260))}</p></div></a>${secondary.length?`<div class="nc-lead-secondary">${secondary.map(a=>newsCard(a,link,src,{summary:false})).join('')}</div>`:''}</div>${latest.length?`<section class="nc-latest"><h2>Últimas noticias</h2>${latest.map(a=>`<a class="nc-latest-item" href="${esc(link(a))}"><img loading="lazy" decoding="async" style="${frameStyle(readFrame(a.image))}" src="${esc(src(a.image)||'/images/placeholder.svg')}" alt="${esc(a.imageAlt||'')}"><div><span class="eyebrow">${esc(a.category||'Actualidad')}</span><h3>${esc(a.title)}</h3><small>${a.columnistId&&a.authorName?esc(a.authorName)+' · ':''}${esc(dateAR(a.publishedAt))}</small></div></a>`).join('')}<a class="nc-more-link" href="#news-grid">Ver más noticias →</a></section>`:''}</div>`;
}

// Un único renderizador para el HTML compilado y las actualizaciones en el navegador.
function mobileNavMarkup(categories){
 const names=[...new Map(categories.filter(c=>c?.name&&c.enabled!==false&&c.enabled!=='false').map(c=>[String(c.name).trim().toLocaleLowerCase('es-AR'),String(c.name).trim()])).values()];
 const preferred=['Actualidad','Política','Economía'];
 const visible=preferred.map(n=>names.find(x=>x.toLocaleLowerCase('es-AR')===n.toLocaleLowerCase('es-AR'))).filter(Boolean);
 const rest=names.filter(n=>!visible.includes(n)&&n!=='Columnistas'&&n!=='Clasificados'&&n!=='TV en vivo');
 const link=n=>`<a href="/?seccion=${encodeURIComponent(n)}">${esc(n)}</a>`;
 return '<div class="nav-mobile" role="group" aria-label="Navegación móvil"><a href="/">Portada</a>'+visible.map(link).join('')+'<details class="nav-mobile-more"><summary>Ver más</summary><div class="nav-mobile-panel">'+rest.map(link).join('')+'<a href="/streaming.html">TV en vivo</a><a href="/?seccion=Columnistas">Columnistas</a><a href="/clasificados.html">Clasificados</a></div></details></div>';
}
export function navMarkup(categories){
 const themes=['Actualidad','Policiales','Política','Economía','Sociedad','Locales','Interior','Educación','Salud','Deportes','Cultura','Opinión','Entretenimiento','Tecnología'];
 const regions=['Región NEA','Chaco','Corrientes','Formosa','Misiones'];
 const cats=categories?.length?categories:[...themes,...regions].map(name=>({name}));
 const enabled=cats.filter(c=>c?.name&&c.enabled!==false&&c.enabled!=='false');
 const key=c=>String(c.name).normalize('NFC').trim().toLocaleLowerCase('es-AR');
 const sortBy=(list,order)=>[...list].sort((a,b)=>{const ai=order.indexOf(key(a)),bi=order.indexOf(key(b));return (ai<0?100:ai)-(bi<0?100:bi)||((Number(a.sort)||0)-(Number(b.sort)||0));});
 const geography=regions.map(name=>key({name})),topics=themes.map(name=>key({name}));
 const primary=sortBy(enabled.filter(c=>!geography.includes(key(c))),topics);
 const regional=sortBy(enabled.filter(c=>geography.includes(key(c))),geography);
 const link=c=>`<a href="/?seccion=${encodeURIComponent(c.name)}">${esc(c.name)}</a>`;
 return '<a href="/">Portada</a>'+primary.map(link).join('')+(regional.length?`<details class="nav-more"><summary>Provincias</summary><div class="nav-more-panel">${regional.map(link).join('')}</div></details>`:'')+'<a href="/streaming.html">TV en vivo</a><a href="/?seccion=Columnistas">Columnistas</a><a href="/clasificados.html">Clasificados</a>'+mobileNavMarkup([...primary,...regional]);
}
export function bannerMarkup(b,src,wide=false){if(!b)return wide?`<div class="ad-banner"><strong>Tu marca puede estar aquí</strong><span>PUBLICIDAD · Anunciá en COMUNICANEA+</span><a href="/publicidad.html">Consultar espacios</a></div>`:`<div class="ad-slot"><span>PUBLICIDAD</span><b>Tu marca puede estar aquí</b><small>Anunciá en COMUNICANEA+</small><a href="/publicidad.html">Consultar espacios</a></div>`;
 const url=/^https:\/\//i.test(b.url||'')?b.url:'/publicidad.html';return `<div class="ad-card"><span>PUBLICIDAD</span><a href="${esc(url)}" target="_blank" rel="noopener sponsored noreferrer">${b.image?`<img src="${esc(src(b.image))}" alt="${esc(b.title)}">`:`<strong>${esc(b.title)}</strong>`}</a></div>`;
}
const fold=value=>String(value||'').toLocaleLowerCase('es-AR').normalize('NFD').replace(/[\u0300-\u0308]/g,c=>c==='\u0303'?c:'').trim();
export function frontParts(articles,banners,link,src,section='',term='',limit=24){
 const words=fold(term).split(/\s+/).filter(Boolean);
 const filtered=articles.filter(a=>{
   if(!section&&!term&&a.columnistId&&!isManualFeatured(a))return false;
   if(section&&fold(a.category)!==fold(section))return false;
   if(!words.length)return true;
   const text=fold([a.title,a.subtitle,a.category,a.authorName,a.sourceName].join(' '));
   return words.every(word=>text.includes(word));
 });
 const card=a=>newsCard(a,link,src);
 const selection=section||term?null:frontSelection(filtered);
 const pool=selection?.remaining||filtered;
 const listed=pool.slice(0,limit);
 const used=new Set([selection?.lead,...(selection?.secondary||[]),...(selection?.latest||[]),...listed].filter(Boolean).map(a=>a.id));
 const police=section||term?'':articles.filter(a=>fold(a.category)==='policiales'&&!used.has(a.id)).slice(0,4).map(card).join('');
 const active=placement=>(banners||[]).filter(x=>x.placement===placement&&/^https:\/\//i.test(x.image||'')).at(-1);
 return {count:filtered.length,more:pool.length-listed.length,lead:section||term?'':frontMarkup(filtered,link,src),grid:listed.length?listed.map(card).join(''):(filtered.length?'':'<div class="empty"><h2>No encontramos noticias</h2><p>Probá con otras palabras o <a href="/">volvé a la portada</a>.</p></div>'),police,top:active('cabecera')?bannerMarkup(active('cabecera'),src,true):'',inline:bannerMarkup(active('entre-noticias'),src,true),side:bannerMarkup(active('lateral'),src)};
}

export const radioPlaceholder=`<div class="nc-header-media" data-radio-placeholder><section class="cn-header-tv"><div class="cn-header-tv-label"><strong>COMUNICANEA+ TV</strong></div></section></div>`;
export const editorialBarMarkup=`<div class="wrap nc-bar-inner"><div class="nc-datetime"><time class="nc-date">Argentina</time><time class="nc-clock">--:--</time><span>Resistencia, Chaco</span></div><div class="nc-weather"><span class="nc-weather-value">Tiempo: consultando…</span><a href="https://www.met.no/en" target="_blank" rel="noopener noreferrer" title="Estimación meteorológica de MET Norway, adaptada al español">MET Norway</a></div></div><section class="nc-ticker nc-ticker-running" aria-label="Últimas noticias"><b>ÚLTIMAS NOTICIAS</b><div class="nc-ticker-window"><div class="nc-ticker-track"><div class="nc-ticker-group"></div><div class="nc-ticker-group nc-ticker-copy" aria-hidden="true"></div></div></div><button type="button" class="nc-ticker-pause" aria-label="Pausar desplazamiento de titulares" aria-pressed="false" title="Pausar cinta">❚❚</button></section>`;
export function headerShell(html,cats,articles){
 const headlines=(articles||[]).slice(0,8).map(a=>({title:a.title,url:'/noticias/'+encodeURIComponent(a.slug)+'/'}));
 const group=(duplicate)=>headlines.map(a=>`<a class="nc-ticker-link" href="${esc(a.url)}"${duplicate?' tabindex="-1"':''}>${esc(a.title)}</a>`).join('');
 const bar=editorialBarMarkup.replace('<div class="nc-ticker-group"></div>',`<div class="nc-ticker-group">${group(false)}</div>`).replace('<div class="nc-ticker-group nc-ticker-copy" aria-hidden="true"></div>',`<div class="nc-ticker-group nc-ticker-copy" aria-hidden="true">${group(true)}</div>`);
 return html.replace(/(<div class="header-links">[\s\S]*?<\/div>)(<\/div><nav)/,(_,links,rest)=>links+radioPlaceholder+rest).replace(/(<div class="wrap" id="nav">)[\s\S]*?(<\/div><\/nav>)/,(_,a,b)=>a+navMarkup(cats)+b).replace('</header>',()=>'<div class="nc-editorial-bar">'+bar+'</div></header>');
}
// Fingerprint only of the rendered slot (not of a secret or authorization token).
export function markupKey(markup){let h=2166136261;for(let i=0;i<markup.length;i++)h=Math.imul(h^markup.charCodeAt(i),16777619);return markup.length+'-'+(h>>>0).toString(16);}
