import test from 'node:test';
import assert from 'node:assert/strict';
import {frontParts,frontSelection} from '../public/js/front.mjs';
import {articleSubtitle,articleBodyHtml,articleExcerpt} from '../public/js/richtext.mjs';
import {readingTools,related} from '../public/js/reading.mjs';
const items=Array.from({length:90},(_,i)=>({id:String(i),slug:'nota-'+i,title:'El río Paraná',category:'Política',publishedAt:new Date(1700000000000-i*1000).toISOString()}));
const parts=(s='',q='',n)=>frontParts(items,[],x=>'/'+x.slug,x=>x,s,q,n);
test('Portada, destacada manual y acceso a todas las noticias',()=>{
 const front=frontSelection(items);
 assert.equal(front.lead.id,'0');
 assert.deepEqual(front.secondary.map(a=>a.id),['1','2']);
 assert.equal(frontSelection([...items.slice(0,-1),{...items.at(-1),featured:true}]).lead.id,'89');
 assert.equal(parts().more,58);
 assert.equal(parts('','',100).more,0);
 assert.match(parts('','',100).grid,/nota-89/);
});
test('Búsqueda sin acentos y por palabras en cualquier orden',()=>{
 assert.equal(parts('Politica','PARANA rio').count,90);
 assert.equal(parts('','rio Paraná',48).more,42);
 assert.equal(parts('','inexistente').count,0);
});
test('RSS, texto editorial y atribución',()=>{
 const a={origin:'rss',subtitle:'Texto cor',body:'Primera oración. Segunda oración.\n\n## Temas en esta nota\n\nRuido'};
 assert.equal(articleSubtitle(a),'Primera oración. Segunda oración.');
 assert.doesNotMatch(articleBodyHtml(a),/Ruido/);
 assert.equal(articleExcerpt(a,12),'Primera…');
 assert.match(articleBodyHtml({...a,body:'Una oración extensa para leer. '.repeat(40)}),/<\/p>\s*<p>/);
 assert.match(articleBodyHtml({origin:'original',body:'**Nota**'}),/<strong>Nota<\/strong>/);
});
test('Relacionadas sin vencidas, duplicados ni la misma noticia',()=>{
 const local={...items[2],category:'Local'};
 assert.deepEqual(related([items[0],local,items[1],items[1],{...items[3],expiresAt:'2001-01-01'}],items[0]),[items[1],local]);
 assert.match(readingTools(items[0],'https://example.org/nota-0/'),/https%3A%2F%2Fexample.org%2Fnota-0%2F/);
});
test('El número de capítulo no se usa como bajada',()=>{
 const body='I\n\nDialogar con el escritor puede resultar en una experiencia desconcertante.';
 assert.equal(articleSubtitle({origin:'rss',body}),body.slice(3));
 assert.equal(articleSubtitle({origin:'rss',subtitle:'I'}),'');
});

test('Lectura sin enlaces de retorno ni carteles de edición administrativa',async()=>{
 const {readFileSync}=await import('node:fs');
 for(const p of ['scripts/build.mjs','public/noticia.html','public/js/continuous/live-article.js'])assert.doesNotMatch(readFileSync(p,'utf8'),/Volver a la portada|Editar esta noticia/);
 const common=readFileSync('public/js/common.js','utf8');
 assert.doesNotMatch(common,/Editar esta noticia/);
 assert.match(common,/if\(document\.querySelector\('\.article-layout article'\)\)\{[\s\S]*?return;/);
 assert.match(common,/Administrar periódico/);
});
