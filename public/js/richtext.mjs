/** Representación editorial estructurada: texto y formato, nunca HTML arbitrario. */
import {markdown,esc} from './markdown.mjs';
export const RICH_PREFIX='NC_RICH_V1:';
const aligns=new Set(['left','center','right','justify']);
const types=new Set(['p','h2','h3','blockquote','li']);
const families=new Map([['montserrat','Montserrat'],['arial','Arial'],['georgia','Georgia'],['roboto','Roboto']]);
const sizes=new Set([14,16,18,20,22,24,28]);
function validateRun(r){
  const text=String(r?.text??'').slice(0,12000);
  let inside=esc(text).replace(/\n/g,'<br>');
  if(r?.bold)inside=`<strong>${inside}</strong>`;
  if(r?.italic)inside=`<em>${inside}</em>`;
  if(r?.underline)inside=`<u>${inside}</u>`;
  const fam=families.get(String(r?.family||'').toLowerCase());
  const sz=Number(r?.size);const styles=[];
  if(fam)styles.push(`font-family:${fam},sans-serif`);
  if(sizes.has(sz))styles.push(`font-size:${sz}px`);
  if(styles.length)inside=`<span style="${styles.join(';')}">${inside}</span>`;
  if(/^https:\/\//i.test(String(r?.href||''))){const url=String(r.href).slice(0,1200);inside=`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer nofollow">${inside}</a>`;}
  return inside;
}
export function richHtml(value,mapImage=x=>x){
  if(!String(value||'').startsWith(RICH_PREFIX))return markdown(value).replace(/(<img\b[^>]*\bsrc=")([^"]+)(")/g,(_,a,u,b)=>a+esc(mapImage(u.replace(/&amp;/g,'&'))||u)+b);
  let doc;try{doc=JSON.parse(value.slice(RICH_PREFIX.length));}catch{return '<p>Contenido no disponible: formato editorial inválido.</p>';}
  if(!Array.isArray(doc?.blocks))return '<p>Contenido no disponible: documento inválido.</p>';
  let out='',list='';
  let inlinePhotoCount=0;
  for(const b of doc.blocks.slice(0,600)){
    // Una foto secundaria opcional, ubicada entre párrafos del cuerpo.
    // La URL se valida y escapa; no aceptamos HTML arbitrario del editor.
    if(b?.type==='image'){
      if(list){out+=`</${list}>`;list='';}
      const image=String(b.src||'');
      if(inlinePhotoCount===0&&image.length<=1800&&/^https:\/\/[^\s<>"']+$/i.test(image)){
        out+=`<figure class="nc-inline-photo" data-nc-inline-image="1" contenteditable="false"><img src="${esc(mapImage(image)||image)}" alt="Fotografía dentro de la noticia" loading="lazy" decoding="async"></figure>`;
        inlinePhotoCount++;
      }
      continue;
    }
    const type=types.has(b?.type)?b.type:'p';
    const next=type==='li'?(b.list==='ol'?'ol':'ul'):'';
    if(next!==list){if(list)out+=`</${list}>`;if(next)out+=`<${next}>`;list=next;}
    const align=aligns.has(b?.align)?b.align:'left';
    const inner=Array.isArray(b?.runs)?b.runs.slice(0,1000).map(validateRun).join(''):'';
    out+=`<${type} style="text-align:${align}">${inner||'<br>'}</${type}>`;
  }
  if(list)out+=`</${list}>`;
  return out;
}
export function richPlain(value){
  if(!String(value||'').startsWith(RICH_PREFIX))return String(value||'').replace(/[#*_[\]>]/g,'').replace(/\s+/g,' ').trim();
  try{const d=JSON.parse(value.slice(RICH_PREFIX.length));return (d.blocks||[]).map(b=>(b.runs||[]).map(r=>String(r.text||'')).join('')).join(' ').replace(/\s+/g,' ').trim();}catch{return '';}
}
export function restoreArticleParagraphs(article){
 const body=String(article?.body||'');
 if(article?.origin!=='rss'||body.startsWith(RICH_PREFIX)||body.length<600)return body;
 const blocks=body.split(/\n\s*\n/);
 const content=blocks.filter(b=>b.trim()&&!/^\*\*Fuente original:\*\*/i.test(b.trim()));
 if(content.length!==1)return body;
 const block=content[0];
 if(block.length<600||/\n|[*_#\[\]]/.test(block.trim()))return body;
 if(typeof Intl.Segmenter!=='function')return body;
 const sentences=[...new Intl.Segmenter('es',{granularity:'sentence'}).segment(block)];
 if(sentences.length<3)return body;
 let start=0,last=0;const boundaries=[];
 for(let i=1;i<sentences.length;i++){
  const at=sentences[i].index;
  if(at-start>=300&&block.length-at>=120){boundaries.push(at);start=at;}
 }
 if(!boundaries.length)return body;
 const pieces=[];for(const at of boundaries){pieces.push(block.slice(last,at).trimEnd());last=at;}
 pieces.push(block.slice(last));
 return blocks.map(b=>b===block?pieces.join('\n\n'):b).join('\n\n');
}
// El RSS puede contener Markdown incompleto y restos del sitio de origen.
function rssBoilerplate(value){
 const plain=rssPlain(value).replace(/^[\s#>*-]+/,'').trim();
 if(/^(?:Temas en esta nota|Más leídas|Las más leídas|Noticias relacionadas|Notas relacionadas|También te puede interesar|Te puede interesar|Últimas noticias)(?:\s*[:.]?)$/i.test(plain))return 'end';
 if(/^(?:Imagen|Publicidad|Espacio publicitario|Compartir|Compartir noticia|Iniciar sesión|Registrarse|Suscribirse|Suscríbete|Suscribite|Cerrar sesión|Aceptar cookies|Volver al inicio|Leer más|Ver más|Menú|Newsletter)(?:\s*[:.]?)$/i.test(plain))return 'skip';
 return '';
}
function rssBlocks(value){
 const blocks=String(value||'').replace(/\r\n?/g,'\n').trim().split(/\n\s*\n/);
 const result=[];
 for(const raw of blocks){
  const block=raw.trim();
  const kind=rssBoilerplate(block);
  if(kind==='end')break;
  if(kind==='skip')continue;
  if(block)result.push(block);
 }
 return result;
}
function rssPlain(value){
 return String(value||'').replace(/!\[[^\]]*\]\([^)]+\)/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\*+|^#{1,6}\s+/g,'').replace(/\s+/g,' ').trim();
}
function sentences(value){
 if(typeof Intl.Segmenter==='function')return [...new Intl.Segmenter('es',{granularity:'sentence'}).segment(value)].map(s=>s.segment.trim()).filter(Boolean);
 return value.match(/[^.!?]+[.!?]+(?:[»”"')]+)?|[^.!?]+$/g)||[];
}
function completeSentence(s){return /[.!?…][»”"')\]]*$/.test(s.trim());}
function wordExcerpt(value,max){
 const s=String(value||'').trim();
 if(s.length<=max)return s;
 const end=s.slice(0,max+1).match(/^[\s\S]*[.!?…](?=\s)/);
 if(end&&end[0].length>=max*.5)return end[0];
 const at=s.lastIndexOf(' ',max-1);
 return (at>0?s.slice(0,at):s.slice(0,max-1)).trimEnd()+'…';
}
export function articleSubtitle(article){
 if(article?.origin!=='rss'){
  const text=String(article?.subtitle||'').trim();
  return article?.id?.startsWith('cnp-seed-')&&text&&!completeSentence(text)?text+'…':text;
 }
 if(String(article.body||'').startsWith(RICH_PREFIX))return String(article.subtitle||'');
 const hasBody=Boolean(article.body);
 const paragraphs=rssBlocks(hasBody?article.body:article.subtitle);
 const candidates=paragraphs.filter(p=>rssPlain(p)!==article.title&&!/^#{1,6}\s/.test(p)&&!/^([IVXLCDM]+|\d+)[.)]?$/i.test(rssPlain(p)));
 const first=candidates.find(p=>rssPlain(p).length>=45)||candidates[0];
 const text=rssPlain(first||(!hasBody?article.subtitle:''));
 if(/^([IVXLCDM]+|\d+)[.)]?$/i.test(text))return '';
 if(!text)return '';
 const complete=sentences(text).filter(completeSentence);
 if(complete.length){
  let result=complete[0];
  for(let i=1;i<complete.length&&result.length+1+complete[i].length<=320;i++)result+=' '+complete[i];
  return wordExcerpt(result,320);
 }
 // Sin cuerpo completo, una bajada antigua puede terminar a mitad de palabra.
 if(hasBody||text.length<150)return wordExcerpt(text,320);
 return wordExcerpt(text.replace(/\s+\S*$/,''),320).replace(/[.…]+$/,'')+'…';
}
export function articleExcerpt(article,max=165){
 return wordExcerpt(article?.origin==='rss'?articleSubtitle(article):richPlain(articleSubtitle(article)||article?.body),max);
}
// En la nota se omite la bajada si solo adelanta media frase o duplicaría el cuerpo.
export function articleDeck(article){
 const lead=articleSubtitle(article);
 if(article.origin!=='rss'||!article.body||String(article.body).startsWith(RICH_PREFIX))return lead;
 if(!lead||lead.endsWith('…'))return '';
 const blocks=rssBlocks(restoreArticleParagraphs(article));
 const block=blocks.find(p=>rssPlain(p).startsWith(lead));
 if(!block)return '';
 if(block.startsWith(lead+' '))return lead;
 if(rssPlain(block)!==lead||/\]\(|^[-*>] |^#{1,6}\s/.test(block))return '';
 return blocks.some(p=>p!==block&&!/^Fuente original:/i.test(rssPlain(p)))?lead:'';
}
export function cleanNewsItem(a){
 if(a?.origin!=='rss')return a;
 return {...a,title:rssPlain(a.title)||a.title};
}
export function articleBodyHtml(article,mapImage=x=>x){
 const body=restoreArticleParagraphs(article);
 if(article?.origin!=='rss'||body.startsWith(RICH_PREFIX))return richHtml(body,mapImage);
 let blocks=rssBlocks(body).filter(p=>rssPlain(p)!==rssPlain(article.title));
 // El límite histórico de 14.000 caracteres cortaba incluso palabras.
 const capped=blocks.at(-1)==='Continuá leyendo en la fuente original.';
 if(capped)blocks.pop();
 const clipped=String(article.body||'').length===14000;
 if(clipped&&blocks.length>0&&!completeSentence(rssPlain(blocks.at(-1)))){
  const last=blocks.at(-1),complete=sentences(last).filter(s=>completeSentence(rssPlain(s)));
  if(complete.length)blocks[blocks.length-1]=complete.join(' ');
  else blocks.pop();
 }
 // Omitir solo el texto efectivamente visible en la bajada, nunca el resto.
 const lead=articleDeck(article);
 const first=blocks.findIndex(p=>rssPlain(p)===lead);
 if(first>=0&&lead&&!/^#{1,6}\s/.test(blocks[first])&&!/\]\(|^[-*>] /.test(blocks[first])){
  blocks.splice(first,1);
 }else if(lead&&completeSentence(lead)&&!lead.endsWith('…')){
  const at=blocks.findIndex(p=>p.startsWith(lead+' '));
  if(at>=0)blocks[at]=blocks[at].slice(lead.length).trimStart();
 }
 if(article.sourceName&&/^https:\/\//i.test(article.sourceUrl||'')&&![false,'false'].includes(article.showSource)){
  blocks=blocks.filter(p=>!/^Fuente original:\s*ver nota original\.?$/i.test(rssPlain(p)));
 }
 const cleaned=blocks.join('\n\n').replace(/\*{3,}/g,'**');
 // Las marcas de énfasis válidas conservan su formato; nunca mostrar delimitadores
 // huérfanos en el texto visible. No tocar etiquetas, enlaces ni notas originales.
 const rendered=richHtml(cleaned,mapImage).split(/(<[^>]+>)/g).map((part,i)=>i%2?part:part.replace(/\*+/g,'')).join('');
 const link=![false,'false'].includes(article.showSource)&&/^https:\/\/[^\s<>"']+$/i.test(String(article.sourceUrl||''))?'<p><a href="'+esc(article.sourceUrl)+'" target="_blank" rel="noopener noreferrer nofollow">Continuar leyendo en la fuente original.</a></p>':'';
 return rendered+((clipped||capped)?link||'<p>Continuá leyendo en la fuente original.</p>':'');
}
