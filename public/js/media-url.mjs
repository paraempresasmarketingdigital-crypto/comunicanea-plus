import {stripFrame} from './photo-frame.mjs';
export function legacyKey(){return null;}
export function mediaUrl(value,base=globalThis.location?.origin||'https://comunicanea-plus.pages.dev',{relative=false}={}){value=stripFrame(value);if(typeof value==='string'&&/^\/images\/[\w./-]+$/.test(value)&&!value.includes('..'))return relative?value:new URL(value,base).href;try{const u=new URL(value);return u.protocol==='https:'?u.href:'';}catch{return '';}}
