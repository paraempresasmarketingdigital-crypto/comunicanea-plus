import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const root='public';
const raw=JSON.parse(fs.readFileSync(root+'/data/site.json','utf8'));
const list=JSON.parse(fs.readFileSync(root+'/data/list.json','utf8'));
assert.equal(raw.settings.siteName,'COMUNICANEA+');
assert.ok(fs.readFileSync(root+'/index.html','utf8').includes('COMUNICANEA+'));
assert.ok(fs.existsSync(root+'/images/logo.svg'));
assert.ok(fs.existsSync(root+'/streaming.html'));
assert.equal(new Set(raw.articles.map(a=>a.id)).size,raw.articles.length);
for(const a of list.articles){assert.ok(fs.existsSync(root+'/noticias/'+a.slug+'/index.html'));}
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(dir+'/'+e.name):[dir+'/'+e.name]);}
for(const path of [...walk(root+'/js'),...walk('scripts'),...walk('functions'),...walk('lib')].filter(p=>/\.(m?js)$/.test(p)))execFileSync(process.execPath,['--check',path]);
for(const p of ['APPS_SCRIPT/Code.gs','APPS_SCRIPT/RadioComunicaNeaPlus.gs'])new Function(fs.readFileSync(p,'utf8'));
console.log('Verificación de compilación y sintaxis:',list.articles.length,'noticias.');

// La portada debe compartir la marca y no la fotografía de una noticia.
const socialPng=fs.readFileSync('public/images/og-comunicanea-plus-v2.png');
assert.equal(socialPng.readUInt32BE(16),1200);assert.equal(socialPng.readUInt32BE(20),630);
assert.match(fs.readFileSync('public/index.html','utf8'),/<meta property="og:image" content="https:\/\/[^"]+\/images\/og-comunicanea-plus-v2\.png">/);

// Regresión de portada: la selección de demostración no bloquea noticias nuevas.
const {frontSelection,isManualFeatured}=await import('../public/js/front.mjs');
const initial={id:'cnp-seed-90-36447da53e884921',featured:true,publishedAt:'2026-12-05T06:46:51.509Z',updatedAt:'2026-12-05T06:46:51.509Z'};
const recent={id:'latest',featured:false,publishedAt:'2026-12-05T13:29:41.891Z',updatedAt:'2026-12-05T13:29:41.891Z'};
assert.equal(isManualFeatured(initial),false);
assert.equal(frontSelection([initial,recent]).lead.id,'latest');
assert.equal(frontSelection([{...initial,updatedAt:'2026-12-05T14:00:00Z'},recent]).lead.id,initial.id);
assert.equal(frontSelection([initial,{...recent,featured:true}]).lead.id,'latest');
assert.equal(frontSelection([{...initial,featured:false},recent]).lead.id,'latest');
