import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const code=readFileSync(new URL('../APPS_SCRIPT/Code.gs',import.meta.url),'utf8');
function setup(){
 const ctx=vm.createContext({});
 vm.runInContext(code,ctx);
 vm.runInContext(`
 let people=[{id:'j1',email:'rene',name:'René',role:'journalist',status:'active',salt:'salt',hash:'salt:temporary-test',sessionVer:1,mustChangePassword:true},{id:'a1',email:'admin@example.test',name:'Admin',role:'admin1',status:'active',salt:'a',hash:'a:admin-test-password',sessionVer:1}];
 rows=()=>people.map(x=>({...x}));
 put=(name,item)=>{people=people.filter(x=>x.id!==item.id);people.push({...item});};
 rate=()=>{};logAudit=()=>{};randomSecret=()=>'new-salt';
 hashPassword=(p,s)=>s+':'+p;issueToken=u=>'token-'+u.sessionVer;
 lockRun=fn=>fn();dashboard=()=>({ok:true});
 `,ctx);
 return expression=>vm.runInContext(expression,ctx);
}
test('Periodista sin correo: ingreso por nombre con tilde, sin alterar login por correo',()=>{
 const run=setup();assert.equal(run("login({email:'René',password:'temporary-test'}).user.mustChangePassword"),true);
 assert.equal(run("login({email:'admin@example.test',password:'admin-test-password'}).user.role"),'admin1');
});
test('Cambio inicial obligatorio en servidor, nueva clave y revocación de sesión anterior',()=>{
 const run=setup();assert.throws(()=>run("route({action:'dashboard'},people[0])"),/cambiar tu contraseña/);
 assert.throws(()=>run("route({action:'changePassword',newPassword:'temporary-test'},people[0])"),/diferente/);
 assert.equal(run("route({action:'changePassword',newPassword:'new-personal-test'},people[0]).user.mustChangePassword"),false);
 assert.equal(run("login({email:'rene',password:'new-personal-test'}).token"),'token-2');
 assert.throws(()=>run("login({email:'rene',password:'temporary-test'})"),/incorrectos/);
 assert.equal(run("route({action:'dashboard'},people.find(u=>u.id==='j1')).ok"),true);
 assert.throws(()=>run("route({action:'changePassword',newPassword:'another-test-password'},people.find(u=>u.id==='j1'))"),/pendiente/);
});
