import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {articleBodyHtml,articleDeck,articleSubtitle,cleanNewsItem} from '../public/js/richtext.mjs';
const rss=body=>({origin:'rss',body,sourceUrl:'https://example.org/nota'});
const code=fs.readFileSync('APPS_SCRIPT/Code.gs','utf8');
const gas=vm.createContext({});
vm.runInContext(code,gas);
test('Limpieza de HTML, extensión y bajadas',()=>{
 const first='Una noticia completa y legible.';
 const body=gas.rssText('<div>'+first+'</div><p>Imagen</p><section>'+('Otro párrafo. '.repeat(1400))+'</section>');
 assert.ok(body.length>14000);
 assert.equal(gas.rssSubtitle(body,320),first);
 assert.doesNotMatch(body,/Imagen/);
 assert.equal(gas.rssSubtitle(first+' '+'texto '.repeat(100),320),first);
 const long=gas.rssText('Un nuevo dato. '.repeat(4000));
 assert.ok(long.length<=40000);
 assert.match(long,/dato\.\n\nContinuá leyendo/);
});
test('Las vistas previas, la selección manual y la importación programada usan la misma extracción',()=>{
 const xml=(name,text='',children=[])=>({getName:()=>name,getText:()=>text,getChildren:()=>children,getAttribute:()=>null,getChild:n=>children.find(x=>x.getName()===n)});
 const full='<p>**Primera oración completa.**</p><p>'+('Otra frase. '.repeat(1400))+'</p><img src="https://example.org/foto.jpg">';
 const item=xml('item','',[xml('title','**Un titular**'),xml('link','https://example.org/nota'),xml('encoded',full),xml('description','Primera ora')]);
 const feed={enabled:true,id:'a',name:'Redacción',url:'https://example.org/feed'};
 const saved=[];
 Object.assign(gas,{UrlFetchApp:{fetch:()=>({getResponseCode:()=>200,getContentText:()=>'<rss/>'})},XmlService:{parse:()=>({getRootElement:()=>xml('rss','',[xml('channel','',[item])])})},rows:n=>n==='Feeds'?[feed]:[],put:(n,x)=>{if(n==='Articles')saved.push(x)},requireStaff(){},logAudit(){},Utilities:{formatDate:()=>'',getUuid:()=>'12345678'}});
 assert.equal(gas.feedTest({id:'a'}).articles[0].excerpt,'Primera oración completa.');
 gas.feedPublishSelected({id:'a',links:['https://example.org/nota']},{id:'editor'});
 gas.importFeeds();
 assert.equal(saved.length,2);
 for(const x of saved){
  assert.equal(x.title,'Un titular');
  assert.equal(x.subtitle,'Primera oración completa.');
  assert.equal(x.image,'https://example.org/foto.jpg');
  assert.ok(x.body.length>14000);
 }
});
test('No duplicar la bajada ni perder una noticia breve',()=>{
 const a=rss('**Una oración completa.**\n\nPublicidad\n\nLa información adicional.');
 assert.equal(articleDeck(a),'Una oración completa.');
 assert.doesNotMatch(articleBodyHtml(a),/Publicidad|completa|\*/);
 assert.match(articleBodyHtml(rss('Una única oración.')),/Una única oración/);
 assert.equal(articleDeck(rss('palabra '.repeat(70))),'');
 assert.equal(cleanNewsItem({...a,title:'**Título**'}).title,'Título');
 assert.equal(articleSubtitle({origin:'original',subtitle:'Texto propio'}),'Texto propio');
});

test('RSS limpia controles administrativos y recomendaciones, conserva el formato y el texto periodístico',()=>{
 const html='<nav>Registrarse</nav><p>Una oración completa.</p><p>Publicidad</p><p>El equipo <strong>publicó la información</strong> y <em>explicó los detalles</em>.</p><h3>Más leídas</h3><p>Otra noticia ajena.</p>';
 const body=gas.rssText(html);
 assert.doesNotMatch(body,/Registrarse|Publicidad|Más leídas|Otra noticia ajena/);
 assert.match(body,/\*\*publicó la información\*\*/);
 assert.equal(gas.rssSubtitle(body,320),'Una oración completa.');
 const legacy=rss('Iniciar sesión\n\nUna oración completa.\n\nTexto **importante** conservado.\n\n### Más leídas\n\nOtra noticia ajena.');
 assert.equal(articleSubtitle(legacy),'Una oración completa.');
 assert.match(articleBodyHtml(legacy),/<strong>importante<\/strong>/);
 assert.doesNotMatch(articleBodyHtml(legacy),/Iniciar sesión|Más leídas|Otra noticia ajena|\*/);
});
