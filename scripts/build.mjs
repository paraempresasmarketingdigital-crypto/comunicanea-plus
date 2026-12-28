import {authorBox} from '../public/js/columnists.mjs';
import {videoMarkup} from '../public/js/video.mjs';
import {readFrame,frameStyle} from '../public/js/photo-frame.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {esc,short,safeUrl,dateAR} from '../public/js/markdown.mjs';
import {frontSelection,frontMarkup,newsCard,frontParts,headerShell,markupKey} from '../public/js/front.mjs';
import {mediaUrl} from '../public/js/media-url.mjs';
import {readingTools} from '../public/js/reading.mjs';
import {articleSubtitle,articleExcerpt,articleBodyHtml,richPlain} from '../public/js/richtext.mjs?v=cnplus-portal19';
const root=path.resolve(import.meta.dirname,'..');
const out=path.join(root,'public');
const input=path.join(out,'data/site.json');
const raw=JSON.parse(fs.readFileSync(input,'utf8'));
const S=raw.settings||{};
const all=Array.isArray(raw.articles)?raw.articles:[];
const valid=all.filter(a=>a.status==='published'&&a.id&&/^[a-z0-9-]{1,120}$/.test(a.slug||'')&&a.title&&(!a.expiresAt||[true,'true'].includes(a.permanent)||Date.parse(a.expiresAt)>Date.now()));
const pagesBase=()=>{try{const u=new URL(process.env.CF_PAGES_URL);if(u.hostname.endsWith('.pages.dev'))return 'https://'+u.hostname.split('.').slice(-3).join('.');}catch{}return 'https://comunicanea-plus.pages.dev';};
const base=(process.env.SITE_URL||(process.env.CF_PAGES?pagesBase():S.siteUrl)||'https://comunicanea-plus.pages.dev').replace(/\/$/,'');
const socialImage=base+'/images/og-comunicanea-plus-v2.png';
const absoluteImage=value=>{try{const u=new URL(value,base);return u.protocol==='https:'?u.href:socialImage;}catch{return socialImage;}};
const articleUrl=a=>`/noticias/${encodeURIComponent(a.slug)}/`;
const src=u=>mediaUrl(u,'https://comunicanea-plus.pages.dev',{relative:true})||'/images/placeholder.svg';
const org={"@context":"https://schema.org","@type":"NewsMediaOrganization","name":S.siteName||'COMUNICANEA+',"url":base||undefined,"logo":socialImage};
function meta(s){return esc(s||'');}
function articleHtml(a){
  const subtitle=articleSubtitle(a);
  const title=`${a.title} | COMUNICANEA+`,description=a.origin==='rss'||String(a.id).startsWith('cnp-seed-')?articleExcerpt(a,190):short(richPlain(a.seoDescription||subtitle||a.body),190),canonical=base+articleUrl(a);
  const body=articleBodyHtml(a,src),source=a.sourceName&&safeUrl(a.sourceUrl)&&a.showSource!==false&&a.showSource!=='false'?`<div class="source"><a href="${meta(safeUrl(a.sourceUrl))}" target="_blank" rel="noopener noreferrer nofollow">Fuente: ${meta(a.sourceName)}</a></div>`:'';
  const hero=a.image?`<figure class="article-hero"><img fetchpriority="high" style="${frameStyle(readFrame(a.image))}" src="${meta(src(a.image))}" alt="${meta(a.imageAlt||a.title)}"><figcaption>${source}</figcaption></figure>`:(source||'');
  const video=videoMarkup(a.videoUrl),profile=a.columnistId?(raw.columnists||[]).find(p=>p.id===a.columnistId):null;
  const schema={"@context":"https://schema.org","@type":"NewsArticle",headline:a.title,articleSection:a.category,inLanguage:"es-AR",url:canonical,description,mainEntityOfPage:canonical,datePublished:a.publishedAt,dateModified:a.updatedAt||a.publishedAt,author:{"@type":"Person",name:a.authorName||'Redacción COMUNICANEA+'},publisher:org,image:a.image?absoluteImage(src(a.image)):undefined};
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${meta(title)}</title><meta name="description" content="${meta(description)}"><link rel="canonical" href="${meta(canonical)}"><link rel="icon" href="/images/favicon.svg"><meta property="article:published_time" content="${meta(a.publishedAt)}"><meta property="article:modified_time" content="${meta(a.updatedAt||a.publishedAt)}"><meta property="article:section" content="${meta(a.category)}"><meta property="og:image:alt" content="${meta(a.imageAlt||a.title)}"><meta name="twitter:title" content="${meta(a.title)}"><meta name="twitter:description" content="${meta(description)}"><meta property="og:type" content="article"><meta property="og:title" content="${meta(a.title)}"><meta property="og:description" content="${meta(description)}"><meta property="og:url" content="${meta(canonical)}"><meta property="og:site_name" content="COMUNICANEA+"><meta property="og:locale" content="es_AR"><meta property="og:image" content="${meta(a.image?absoluteImage(src(a.image)):socialImage)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${meta(a.image?absoluteImage(src(a.image)):socialImage)}"><link rel="stylesheet" href="/css/style.css?v=cnplus-portal19"><link rel="stylesheet" href="/css/portal.css?v=18"><script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script></head><body class="nc-editorial-v12"><header class="site-header nc-masthead"><div class="top-rule"></div><div class="wrap brandrow"><a href="/" class="brand" aria-label="COMUNICANEA+"><img class="brand-seal" src="/images/logo.svg?v=cnplus-celeste1" alt="COMUNICANEA+"><span class="brand-text"><span class="brand-title">COMUNICA<strong>NEA+</strong></span><small>Información sin fronteras</small></span></a><div class="header-links"><a href="/comunidad.html">Comunidad</a><a href="/clasificados.html">Clasificados</a><a href="/cuenta.html">Mi cuenta</a><a href="/admin/">Redacción</a></div></div><nav class="nav"><div class="wrap" id="nav"><a href="/">Portada</a><a href="/?seccion=Policiales">Policiales</a><a href="/?seccion=Política">Política</a><a href="/?seccion=Economía">Economía</a><a href="/?seccion=Sociedad">Sociedad</a><a href="/?seccion=Locales">Locales</a><a href="/?seccion=Deportes">Deportes</a><a href="/?seccion=Cultura">Cultura</a><a href="/?seccion=Opinión">Opinión</a><a href="/?seccion=Columnistas">Columnistas</a><a href="/clasificados.html">Clasificados</a></div></nav></header><main class="wrap article-layout"><article><a class="back" href="/">← Volver a la portada</a><div class="eyebrow">${meta(a.category||'ACTUALIDAD')}</div><h1 class="article-title">${meta(a.title)}</h1>${subtitle?`<p class="article-subtitle">${meta(subtitle)}</p>`:''}<div class="byline">${a.columnistId?`<a href="/?seccion=Columnistas&autor=${encodeURIComponent(a.columnistId)}">${meta(a.authorName||'Columnista')}</a>`:meta(a.authorName||'Redacción COMUNICANEA+')} · ${meta(dateAR(a.publishedAt))}</div>${readingTools(a,canonical)}${hero}<div class="article-body">${body}</div>${video}${authorBox(profile,src)}<section class="comments"><h2>Conversación</h2><p class="muted">Los comentarios se publican después de su moderación.</p><div id="comments-list"></div><form id="comment-form" class="stack"><textarea aria-label="Comentario" required maxlength="1800" placeholder="Escribí tu comentario..."></textarea><button class="btn" type="submit">Enviar comentario</button></form><p id="comment-status" aria-live="polite"></p></section></article><aside class="right-sidebar"><div id="ad-article" class="ad-slot"><span>PUBLICIDAD</span><b>Tu marca puede estar aquí</b><small>Anunciá en COMUNICANEA+</small><a href="/publicidad.html">Consultar espacios</a></div><div class="aside-head">Más información</div><div id="more-news"></div></aside></main><footer><div class="wrap foot-content"><b>COMUNICANEA+</b><span>Información sin fronteras · Información y comunidad del Nordeste Argentino</span></div></footer><script>window.NC_ARTICLE_ID=${JSON.stringify(a.id).replace(/</g,'\\u003c')};window.NC_ARTICLE_CATEGORY=${JSON.stringify(a.category||'').replace(/</g,'\\u003c')};</script><script type="module" src="/js/common.js?v=cnplus-portal19"></script></body></html>`;
}
function ensureDir(p){fs.mkdirSync(p,{recursive:true});}
function writeArticles(){
  const folder=path.join(out,'noticias');ensureDir(folder);
  // Se reconstruyen únicamente los HTML generados; ningún dato privado se publica.
  for(const name of fs.readdirSync(folder)){const dest=path.join(folder,name);if(fs.statSync(dest).isDirectory())fs.rmSync(dest,{recursive:true,force:true});}
  for(const a of valid){const dir=path.join(folder,a.slug);ensureDir(dir);fs.writeFileSync(path.join(dir,'index.html'),headerShell(articleHtml(a),raw.categories,valid));}
}
function buildIndex(){
  const tpl=fs.readFileSync(path.join(root,'scripts/index.template.html'),'utf8');
  const parts=frontParts(valid,raw.banners,articleUrl,src);
  let page=tpl.replace('<!-- LEAD_STATIC -->',()=>parts.lead).replace('<!-- NEWS_STATIC -->',()=>parts.grid).replace('<!-- POLICE_STATIC -->',()=>parts.police).replace('<!-- TOP_STATIC -->',()=>parts.top).replace('<!-- INLINE_STATIC -->',()=>parts.inline).replace('<!-- SIDE_STATIC -->',()=>parts.side).replace('<!-- TITLE_STATIC -->',meta(S.heroTitle||'La actualidad del NEA, en primer plano')).replace('<!-- ABOUT_STATIC -->',meta(S.about||'Información para entender lo que pasa. Información sin fronteras.')).replace('<!-- SEO_JSON -->',`<script type="application/ld+json">${JSON.stringify(org).replace(/</g,'\\u003c')}</script>`);
  page=page.replace('<!-- SOCIAL_META -->',`<link rel="canonical" href="${meta(base+'/')}"><meta property="og:url" content="${meta(base+'/')}"><meta property="og:site_name" content="COMUNICANEA+"><meta property="og:locale" content="es_AR"><meta property="og:description" content="${meta(S.about||'Información, opinión, cultura y comunidad del Nordeste Argentino.')}"><meta property="og:image" content="${meta(socialImage)}"><meta property="og:image:secure_url" content="${meta(socialImage)}"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Logotipo de COMUNICANEA+"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${meta(socialImage)}">`);
  if(S.breakingText)page=page.replace('id="breaking" hidden','id="breaking"').replace('<span id="breaking-text"></span>',`<span id="breaking-text">${meta(S.breakingText)}</span>`);
  for(const [id,key] of [["lead-container","lead"],["news-grid","grid"],["policiales-grid","police"],["ad-top","top"],["ad-inline","inline"],["ad-side","side"]])page=page.replace(`id="${id}"`,`id="${id}" data-nc-markup="${markupKey(parts[key])}"`);
  page=headerShell(page,raw.categories,valid).replace('<!-- POLICE_HIDDEN -->',parts.police?'':' hidden');
  fs.writeFileSync(path.join(out,'index.html'),page);
}
function sitemap(){const urls=[`${base}/`,`${base}/comunidad.html`,`${base}/clasificados.html`,`${base}/streaming.html`,...valid.map(a=>base+articleUrl(a))];fs.writeFileSync(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(url=>`<url><loc>${esc(url)}</loc></url>`).join('')}</urlset>`);}
function newsSitemapXml(articles,base,esc,now=Date.now()){
 const recent=articles.filter(a=>{const date=Date.parse(a.publishedAt);return a.origin==='original'&&!String(a.id).startsWith('cnp-seed-')&&Number.isFinite(date)&&date<=now&&date>=now-48*60*60*1000;}).sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt)).slice(0,1000);
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n'+recent.map(a=>`<url><loc>${esc(base+'/noticias/'+encodeURIComponent(a.slug)+'/')}</loc><news:news><news:publication><news:name>COMUNICANEA+</news:name><news:language>es</news:language></news:publication><news:publication_date>${new Date(a.publishedAt).toISOString()}</news:publication_date><news:title>${esc(a.title)}</news:title></news:news></url>`).join('\n')+'\n</urlset>\n';
}
const clean=valid.map(({__row,body,...rest})=>rest.origin==='rss'?{...rest,subtitle:articleSubtitle({...rest,body}),seoDescription:articleExcerpt({...rest,body},190)}:rest);
fs.writeFileSync(path.join(out,'data/list.json'),JSON.stringify({...raw,articles:clean}));
writeArticles();buildIndex();sitemap();
fs.writeFileSync(path.join(out,'news-sitemap.xml'),newsSitemapXml(valid,base,esc));
console.log(`COMUNICANEA+ compilado: ${valid.length} noticias; ${raw.banners?.length||0} banners.`);
