import {restore} from '../ops/restore.mjs'
import {school} from '../backend/school.mjs'
import {platform,snapshot,oidcDisplayName} from '../backend/platform.mjs'
import {postgres} from '../backend/postgres.mjs'
import {once} from 'node:events'
import {DatabaseSync} from 'node:sqlite'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {randomUUID} from 'node:crypto'
import {WebSocket} from 'ws'
import assert from 'node:assert/strict'
const dir=await mkdtemp(join(tmpdir(),'mt-platform-'))
const file=join(dir,'data.sqlite'),key=randomUUID(),password=randomUUID()
let code,ws
let postgresPool
if(process.argv.includes('--postgres')){
 const {PGlite}=await import('@electric-sql/pglite')
 const {schema}=await import('../backend/postgres.mjs')
 const {readFile}=await import('node:fs/promises')
 postgresPool=new PGlite()
 await postgresPool.exec(await readFile(schema,'utf8'))
}
const server=school({postgresPool,file,teacherKey:key,env:{MT_METRICS_TOKEN:key},mail:async(to,text)=>{code=text.split(' ').at(-1)}})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const origin='http://127.0.0.1:'+server.address().port
function client(){
 let cookie=''
 const call=async(action,fields={},expected=200)=>{
   const res=await fetch(origin+'/api',{method:'POST',headers:{origin,cookie,'Content-Type':'application/json'},body:JSON.stringify({action,...fields})})
   if(res.headers.has('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0]
   assert.equal(res.status,expected,action)
   return res.json()
 }
 return {call,headers:()=>({cookie,origin})}
}
try{
 const a=client(),b=client(),anon=client()
 const teacher=(await a.call('signup',{name:'teach',password,key,role:'teacher'})).user
 const student=(await b.call('signup',{name:'learn',password})).user
 const c=(await a.call('create',{title:'Science'})).classes[0]
 await b.call('join',{code:c.code})
 ws=new WebSocket(origin.replace('http','ws')+'/events',{headers:b.headers()})
 await once(ws,'message',{signal:AbortSignal.timeout(3500)})
 const notice=once(ws,'message',{signal:AbortSignal.timeout(3500)})
 await a.call('publish',{cid:c.id,prompt:'Test',topic:'Topic',options:['Yes','No'],correct:0})
 assert.equal((await notice)[0].toString(),'refresh')
 ws.terminate()
 const docs=(client,user,path,method='GET',body)=>fetch(origin+'/documents'+path,{headers:{...client.headers(),'x-mt-user':String(user.id),'Content-Type':'application/pdf'},method,body})
 const pdf='%PDF-1.7\nexample'
 const [{id}]=await (await docs(b,student,'?title=my.pdf','POST',pdf)).json()
 assert.equal((await docs(a,teacher,'?id='+id)).status,404)
 assert.equal(await (await docs(b,student,'?id='+id)).text(),pdf)
 if(!postgresPool){
 const db=new DatabaseSync(file)
 const target=await snapshot(db,dir).finally(()=>db.close())
 const restored=join(dir,'recovered.sqlite')
 await restore(target,restored)
 await assert.rejects(restore(target,restored))
 const copy=new DatabaseSync(restored,{readOnly:true})
 assert.equal(copy.prepare('select count(*) n from sessions').get().n,0)
 assert.equal(copy.prepare('select count(*) n from documents').get().n,1)
 copy.close()
 }
 assert.deepEqual(await (await docs(b,student,'?id='+id,'DELETE')).json(),[])
 const email='sample@example.com'
 await b.call('verify',{email})
 await a.call('confirm',{code},403)
 await b.call('confirm',{code})
 await anon.call('forgot',{email})
 const next=randomUUID()
 await anon.call('reset',{password:next,code})
 await anon.call('reset',{password:next,code},400)
 assert.equal((await b.call('state')).user,null)
 await b.call('login',{name:'learn',password:next})
 assert.equal((await fetch(origin+'/metrics')).status,403)
 assert.ok((await (await fetch(origin+'/metrics',{headers:{Authorization:'Bearer '+key}})).json()).requests>0)
 const times=[]
 await Promise.all(Array.from({length:10},async()=>{
   for(let i=0;i<10;i++){const start=performance.now();await b.call('state');times.push(performance.now()-start)}
 }))
 assert.equal((await fetch(origin+'/health')).status,200)
 const hosted=school({file:':memory:',origin:'https://mindtrace.example.org'})
 hosted.listen(0,'127.0.0.1')
 await once(hosted,'listening')
 try{
   const hUrl='http://127.0.0.1:'+hosted.address().port
   assert.equal((await fetch(hUrl+'/health')).status,200)
   assert.equal((await fetch(hUrl+'/')).status,403)
 }finally{await new Promise(resolve=>hosted.close(resolve))}
 assert.equal(oidcDisplayName({name:'Yash | Raj <Student>'}),'Yash Raj Student')
 assert.equal(oidcDisplayName({given_name:'Ana',family_name:'Pérez'}),'Ana Pérez')
 assert.equal(oidcDisplayName({email:'learner@example.edu'}),'learner')
 {
   const pg=postgresPool?postgres(postgresPool):null
   const db=postgresPool?null:new DatabaseSync(file)
   const get=pg?pg.get:(s,...a)=>db.prepare(s).get(...a)
   const run=pg?pg.run:(s,...a)=>db.prepare(s).run(...a)
   const all=pg?pg.all:(s,...a)=>db.prepare(s).all(...a)
   const helper=platform({db,pg,get,all,run,origin,token:(n=32)=>Buffer.alloc(n,0xab).toString('hex'),digest:v=>v,derive:async()=>Buffer.alloc(1),requireThat:v=>{if(!v)throw Error('invalid')},field:v=>String(v||''),env:{}})
   const uid1=await helper.resolveIdentity({provider:'google',subject:'sub-1',claims:{sub:'sub-1',name:'Yash Raj'}})
   assert.equal((await get('select name from users where id=?',uid1)).name,'Yash Raj')
   const uid2=await helper.resolveIdentity({provider:'google',subject:'sub-2',claims:{sub:'sub-2',name:'yash raj'}})
   assert.equal((await get('select name from users where id=?',uid2)).name,'yash raj 1')
   const legacyId=(await run("insert into users(name,role,salt,verifier) values('google-554fd4729f1e','student','s','v')")).lastInsertRowid
   await run("insert into identities values('google','sub-legacy',?)",legacyId)
   await helper.resolveIdentity({provider:'google',subject:'sub-legacy',claims:{sub:'sub-legacy'},info:{name:'Asha Rao'}})
   assert.equal((await get('select name from users where id=?',legacyId)).name,'Asha Rao')
   const uid3=await helper.resolveIdentity({provider:'google',subject:'sub-noname',claims:{sub:'sub-noname'}})
   assert.match((await get('select name from users where id=?',uid3)).name,/^google-[a-f0-9]{12}$/)
   db?.close()
 }
 console.log('WebSocket, document isolation, reset and metrics passed. 100 local state reads p95 ms',Math.round(times.sort((a,b)=>a-b)[94]))
}finally{
 ws?.terminate()
 await new Promise(resolve=>server.close(resolve))
 await postgresPool?.close()
 await rm(dir,{recursive:true,force:true,maxRetries:3}).catch(e=>console.error(e.code))
}
