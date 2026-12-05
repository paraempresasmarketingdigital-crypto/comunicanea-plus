import fs from 'node:fs';
const url=(process.env.GAS_WEBAPP_URL||'').trim(),key=(process.env.GAS_EXPORT_KEY||'').trim();
if(!url||!key)throw new Error('Faltan GitHub Secrets: GAS_WEBAPP_URL y GAS_EXPORT_KEY');
const expectedUrl="https://script.google.com/macros/s/AKfycbxDe1z6_PfGh3451OwB5QnFQpWPaaLCINBlQjMaKAt2uZCHLhsfuY7wn34wpDMPHm0c_w/exec";
if(url!==expectedUrl)throw new Error('DIAGNÓSTICO: GAS_WEBAPP_URL no coincide con la implementación de COMUNICANEA+ confirmada en Cloudflare.');
console.log('DIAGNÓSTICO: URL de COMUNICANEA+ correcta.');
// Apps Script puede entregar una clave Base64 web-safe con o sin relleno.
const rawKey=key.replace(/\s/g,'').replace(/\+/g,'-').replace(/\//g,'_');
if(!/^[A-Za-z0-9_-]{43}=?$/.test(rawKey)){
  throw new Error('DIAGNÓSTICO: GAS_EXPORT_KEY tiene '+rawKey.length+' caracteres efectivos. Debe contener la clave completa de 43 o 44 caracteres, no el nombre CNPLUS_EXPORT_KEY ni el token de GitHub.');
}
console.log('DIAGNÓSTICO: formato de clave válido.');
const unpadded=rawKey.replace(/=$/,'');
const candidates=[...new Set([rawKey,unpadded+'=',unpadded])];
let result;
for(const exportKey of candidates){
  const r=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'exportSnapshot',exportKey}),redirect:'follow',signal:AbortSignal.timeout(45000)});
  if(!r.ok)throw new Error(`GAS respondió HTTP ${r.status}`);
  result=await r.json();
  if(result.ok||result.error!=='Exportación no autorizada.')break;
}
if(!result.ok && result.error==='Exportación no autorizada.')throw new Error('DIAGNÓSTICO: Apps Script rechazó ambas representaciones de la clave. El valor del secreto no corresponde al de CNPLUS_EXPORT_KEY.');
if(!result.ok||!result.data||!Array.isArray(result.data.articles))throw new Error('Exportación inválida: '+String(result.error||'sin artículos'));
const d=result.data;if(d.articles.length>5000)throw new Error('Demasiadas noticias para esta publicación');
const file=new URL('../public/data/site.json',import.meta.url);
let old={};try{old=JSON.parse(fs.readFileSync(file,'utf8'));}catch{}
const normalized=x=>JSON.stringify({settings:x.settings,categories:x.categories,banners:x.banners,columnists:x.columnists||[],articles:x.articles});
if(normalized(old)!==normalized(d))fs.writeFileSync(file,JSON.stringify(d));
else console.log('Sin novedades: se mantiene la publicación anterior.');
console.log(`Sincronizadas: ${d.articles.length} noticias, ${d.categories?.length||0} categorías.`);
