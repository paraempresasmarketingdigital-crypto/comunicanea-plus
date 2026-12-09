import {api,setSession,user,logout,notify as baseNotify,formObject} from '../api.js?v=nc8';
export async function init(root,url,breaking,articleIdFromHtml){
const $=s=>root.querySelector(s)||(breaking?.matches(s)?breaking:breaking?.querySelector(s))||null;
const notify=(where,text,error=false)=>{const el=typeof where==='string'?$(where):where;if(el)baseNotify(el,text,error);};
const redirect=d=>{const back=url.searchParams.get('volver');location.href=back&&back.startsWith('/')&&!back.startsWith('//')?back:(['admin1','admin2','journalist'].includes(d.user.role)?'/admin/':'/comunidad.html');};
const logged=user(),showChange=()=>{$('#change-password')?.classList.remove('hide');$('.account-layout')?.classList.add('hide');$('#logged')?.classList.remove('hide');$('#identity').textContent=user()?.name||'';};
if(logged){$('#logged').classList.remove('hide');$('#identity').textContent=logged.name+' · '+logged.role;if(logged.mustChangePassword)showChange();}
$('#logout')?.addEventListener('click',()=>{logout();location.reload();});
$('#change-password')?.addEventListener('submit',async ev=>{ev.preventDefault();const f=ev.currentTarget,btn=f.querySelector('button'),v=formObject(f);
 if(v.newPassword!==v.confirmPassword){notify('#change-password-status','Las contraseñas no coinciden.',true);return;}
 btn.disabled=true;try{const d=await api('changePassword',{newPassword:v.newPassword});setSession(d);redirect(d);}
 catch(e){notify('#change-password-status',e.message,true);}finally{btn.disabled=false;}
});
for(const name of ['login','signup']){
 const form=$('#'+name);form?.addEventListener('submit',async ev=>{ev.preventDefault();const btn=form.querySelector('button');btn.disabled=true;
   try{const d=await api(name,formObject(form));setSession(d);if(d.user.mustChangePassword){form.reset();showChange();}else redirect(d);}
   catch(e){notify('#'+name+'-status',e.message,true);}finally{btn.disabled=false;}
 });
}
}
