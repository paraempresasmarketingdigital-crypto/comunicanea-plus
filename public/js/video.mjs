// Shared parser for streaming and editorial video; accepts only HTTPS YouTube URLs.
export function videoId(value){
 try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.port)return '';
 let id='';if(u.hostname==='youtu.be')id=u.pathname.split('/')[1];
 else if(['youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com'].includes(u.hostname))id=u.searchParams.get('v')||u.pathname.match(/^\/(?:live|embed|shorts)\/([^/]+)/)?.[1];
 return /^[A-Za-z0-9_-]{11}$/.test(id||'')?id:'';
 }catch{return '';}
}
export function videoMarkup(value){const id=videoId(value);return id?'<div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/'+id+'" title="Video relacionado" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>':'';}
