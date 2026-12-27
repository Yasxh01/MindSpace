import {WebSocketServer} from 'ws'
import {backup,DatabaseSync} from 'node:sqlite'
import {mkdir,readdir,unlink,rename} from 'node:fs/promises'
import {join} from 'node:path'
import {createTransport} from 'nodemailer'
import * as oidc from 'openid-client'

export async function snapshot(db,dir){
 await mkdir(dir,{recursive:true})
 const name='mindtrace-'+Date.now()+'.sqlite'
 const dest=join(dir,name)
 await backup(db,dest+'.partial')
 const copy=new DatabaseSync(dest+'.partial',{readOnly:true})
 try{if(copy.prepare('pragma integrity_check').get().integrity_check!=='ok')throw Error('Backup failed integrity check')}
 finally{copy.close()}
 await rename(dest+'.partial',dest)
 for(const old of (await readdir(dir)).filter(f=>/^mindtrace-\d{13}\.sqlite$/.test(f)).sort().slice(0,-7))await unlink(join(dir,old))
 return dest
}
export function oidcDisplayName(claims,info){
 const raw=claims?.name||info?.name||[claims?.given_name||info?.given_name,claims?.family_name||info?.family_name].filter(Boolean).join(' ')||claims?.preferred_username||info?.preferred_username||(claims?.email||info?.email)?.split('@')[0]
 return String(raw||'').replace(/[|\r\n\t<>]+/g,' ').replace(/\s+/g,' ').trim().slice(0,40)
}
export function platform({db,pg,get,all,run,origin,token,digest,derive,requireThat:check,field,env,mail}){
 if(db)db.exec(`
 CREATE TABLE IF NOT EXISTS documents(id INTEGER PRIMARY KEY AUTOINCREMENT,uid INTEGER REFERENCES users ON DELETE CASCADE,title TEXT,data BLOB,created INTEGER);
 CREATE TABLE IF NOT EXISTS identities(provider TEXT,subject TEXT,uid INTEGER REFERENCES users ON DELETE CASCADE,PRIMARY KEY(provider,subject));
 CREATE TABLE IF NOT EXISTS emails(uid INTEGER PRIMARY KEY REFERENCES users ON DELETE CASCADE,email TEXT UNIQUE);
 CREATE TABLE IF NOT EXISTS codes(hash TEXT PRIMARY KEY,uid INTEGER REFERENCES users ON DELETE CASCADE,email TEXT,kind TEXT,expires INTEGER);
 `)
 const smtp=env.MT_SMTP_URL&&env.MT_MAIL_FROM?createTransport(env.MT_SMTP_URL):null
 const send=mail||(smtp&&((to,text)=>smtp.sendMail({from:env.MT_MAIL_FROM,to,subject:'MindTrace',text})))
 const providers={}
 if(env.GOOGLE_CLIENT_ID&&env.GOOGLE_CLIENT_SECRET)providers.google=['https://accounts.google.com',env.GOOGLE_CLIENT_ID,env.GOOGLE_CLIENT_SECRET]
 const attempts=new Map()
 function limit(key,n){
   const now=Date.now()
   if((attempts.get(key)?.until||0)<now)attempts.set(key,{until:now+60000,count:0})
   check(++attempts.get(key).count<=n,'Try again later',429)
 }
 const sid=req=>digest(req.headers.cookie?.match(/(?:^|; *)mt_sid=([a-f0-9]{64})/)?.[1]||'')
 const identify=async req=>(await get('select uid from sessions where hash=? and expires>?',sid(req),Date.now()))?.uid
 const docs=async uid=>(await all('select id,title,length(data) bytes from documents where uid=? order by created desc',uid))
 const config=async uid=>({mail:!!send,providers:Object.keys(providers),verified:!!uid&&!!(await get('select uid from emails where uid=?',uid)),localModel:!!env.MT_LOCAL_MODEL})
 async function account(input,user,req){
   const kind=input.action
   check(send,'Email service not configured',503)
   limit('mail:'+req.socket.remoteAddress,20)
   if(kind==='verify'||kind==='forgot'){
     const email=field(input.email,254).toLowerCase()
     check(/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email),'Invalid email',400)
     limit('to:'+email,3)
     if(kind==='verify')check(user)
     const uid=kind==='verify'?user.id:(await get('select uid from emails where email=?',email))?.uid
     if(uid){
       const code=token(16)
       await run('delete from codes where uid=? and kind=?',uid,kind)
       await run('insert into codes values(?,?,?,?,?)',digest(code),uid,email,kind,Date.now()+900000)
       void Promise.resolve().then(()=>send(email,(kind==='verify'?'Verify your email':'Reset your password')+' with this one-time code (15 minutes): '+code)).catch(()=>console.error('Email delivery failed'))
     }
     return {ok:true}
   }
   const hash=digest(field(input.code,64))
   const row=(await get('select * from codes where hash=? and expires>?',hash,Date.now()))
   check(row,'Invalid or expired code',400)
   if(kind==='confirm'){
     check(user?.id===row.uid&&row.kind==='verify')
     check(!(await get('select uid from emails where email=? or uid=?',row.email,row.uid)),'Already verified',409)
     await run('insert into emails values(?,?)',row.uid,row.email)
   }else{
     check(kind==='reset'&&row.kind==='forgot')
     check(typeof input.password==='string'&&input.password.length>=12&&input.password.length<=128,'Use 12-128 characters',400)
     const salt=token(16), verifier=await derive(input.password,salt,64,{N:32768,r:8,p:3,maxmem:67108864})
     check((await get('select uid from codes where hash=? and expires>?',hash,Date.now())))
     if(pg){
       await pg.transaction(async()=>{
         check(((await run('delete from codes where hash=? and expires>?',hash,Date.now()))).changes)
         await run('update users set salt=?,verifier=? where id=?',salt,verifier.toString('hex'),row.uid)
         await run('delete from sessions where uid=?',row.uid)
         await run('delete from codes where uid=?',row.uid)
       })
     }else{
       db.exec('begin immediate')
       try{
         check(db.prepare('delete from codes where hash=? and expires>?').run(hash,Date.now()).changes)
         db.prepare('update users set salt=?,verifier=? where id=?').run(salt,verifier.toString('hex'),row.uid)
         db.prepare('delete from sessions where uid=?').run(row.uid)
         db.prepare('delete from codes where uid=?').run(row.uid)
         db.exec('commit')
       }catch(e){db.exec('rollback');throw e}
     }
   }
   await run('delete from codes where hash=?',hash)
   return {ok:true}
 }
 const pending=new Map()
 async function uniqueAccountName(base,fallback){
   const stem=String(base||'').trim().slice(0,40)
   if(!stem)return fallback
   for(let i=0;i<20;i++){
     const suffix=i===0?'':i<10?' '+i:' '+token(2)
     const candidate=(stem.slice(0,40-suffix.length).trim()+suffix).trim()
     if(candidate&&!(await get('select id from users where name=?',candidate)))return candidate
   }
   return fallback
 }
 async function resolveIdentity({provider,subject,claims,info}){
   check(subject)
   const display=oidcDisplayName(claims,info)
   let uid=(await get('select uid from identities where provider=? and subject=?',provider,subject))?.uid
   if(!uid){
     const accountName=await uniqueAccountName(display,provider+'-'+token(6))
     uid=(await run("insert into users(name,role,salt,verifier) values(?,'student',?,?)",accountName,token(16),token(64))).lastInsertRowid
     await run('insert into identities values(?,?,?)',provider,subject,uid)
   }else if(display){
     const current=(await get('select name from users where id=?',uid))?.name||''
     if(current.startsWith(provider+'-')&&/^[a-f0-9]{12}$/.test(current.slice(provider.length+1))){
       const upgraded=await uniqueAccountName(display,current)
       if(upgraded&&upgraded!==current)await run('update users set name=? where id=?',upgraded,uid)
     }
   }
   return uid
 }
 async function auth(req,res,base){
   const url=new URL(req.url,base)
   const [, ,name,callback]=url.pathname.split('/')
   check(Object.hasOwn(providers,name))
   limit('oidc:'+req.socket.remoteAddress,40)
   const [issuer,id,secret]=providers[name]
   const redirect=target=>{res.writeHead(303,{Location:target});res.end()}
   const secure=origin?'; Secure':''
   if(!callback){
     const client=await oidc.discovery(new URL(issuer),id,secret)
     const verifier=oidc.randomPKCECodeVerifier(),state=oidc.randomState(),nonce=oidc.randomNonce()
     const code_challenge=await oidc.calculatePKCECodeChallenge(verifier)
     pending.set(state,{client,verifier,nonce,name,until:Date.now()+300000})
     res.setHeader('Set-Cookie','mt_flow='+state+'; HttpOnly; SameSite=Lax; Max-Age=300; Path=/auth/'+name+secure)
     return redirect(oidc.buildAuthorizationUrl(client,{redirect_uri:base+'/auth/'+name+'/callback',scope:'openid profile email',state,nonce,code_challenge,code_challenge_method:'S256'}).href)
   }
   const state=url.searchParams.get('state'),p=pending.get(state)
   check(callback==='callback'&&p&&p.name===name&&p.until>Date.now()&&req.headers.cookie?.split(/; */).includes('mt_flow='+state))
   pending.delete(state)
   const result=await oidc.authorizationCodeGrant(p.client,url,{pkceCodeVerifier:p.verifier,expectedState:state,expectedNonce:p.nonce,idTokenExpected:true})
   const claims=result.claims()
   const subject=claims?.sub
   check(subject)
   let info=null
   if(!claims?.name&&!claims?.given_name&&result.access_token){
     info=await oidc.fetchUserInfo(p.client,result.access_token,subject).catch(e=>{console.warn('OIDC userinfo failed:',e?.message||e);return null})
   }
   const uid=await resolveIdentity({provider:name,subject,claims,info})
   const key=token()
   await run('insert into sessions values(?,?,?)',digest(key),uid,Date.now()+43200000)
   res.setHeader('Set-Cookie','mt_sid='+key+'; Path=/; HttpOnly; SameSite=Lax; Max-Age=43200'+secure)
   redirect('/?workspace=classes')
 }
 async function documents(req,res,json,base){
   const uid=(await identify(req))
   check(uid,'Sign in',401)
   const url=new URL(req.url,base)
   const id=Number(url.searchParams.get('id'))
   check(req.headers['x-mt-user']===String(uid))
   if(req.method==='GET'){
     if(!id)return json((await docs(uid)))
     const row=(await get('select data from documents where id=? and uid=?',id,uid))
     check(row,'Missing document',404)
     res.setHeader('Content-Type','application/pdf')
     res.setHeader('Content-Disposition','attachment; filename="document.pdf"')
     return res.end(row.data)
   }
   check(req.headers.origin===base&&req.headers['x-mt-user']===String(uid))
   if(req.method==='DELETE')(await run('delete from documents where id=? and uid=?',id,uid))
   else{
     check(req.method==='POST'&&req.headers['content-type']==='application/pdf')
     const chunks=[]
     let size=0
     // Never reuse a connection with an unread upload after the 413 response.
     for await(const chunk of req.iterator({destroyOnReturn:false})){
       size+=chunk.length
       if(size>50*1024*1024){
         res.setHeader('Connection','close')
         req.resume()
         check(false,'File too large',413)
       }
       chunks.push(chunk)
     }
     const data=Buffer.concat(chunks)
     check((await identify(req))===uid&&data.subarray(0,5).toString()==='%PDF-','Invalid upload',400)
     check((await get('select coalesce(sum(length(data)),0) n from documents where uid=?',uid)).n+size<=209715200,'Storage limit reached',413)
     await run('insert into documents(uid,title,data,created) values(?,?,?,?)',uid,field(url.searchParams.get('title'),200),data,Date.now())
   }
   json((await docs(uid)))
 }
 const sockets=new WebSocketServer({noServer:true,maxPayload:128})
 async function notify(cid){
   if(!cid)return
   for(const client of sockets.clients){
     if(!(await get('select uid from sessions where hash=? and expires>?',client.sid,Date.now())))client.terminate()
     else if(client.readyState===1&&client.classes.has(cid)&&(await get('select id from classes where id=? and (teacher=? or exists(select 1 from members where cid=? and uid=?))',cid,client.uid,cid,client.uid)))client.send('refresh')
   }
 }
 function attach(server){
   server.on('upgrade',async(req,socket,head)=>{
     try{
     const host=req.headers.host,uid=(await identify(req))
     if(!uid||req.url!=='/events'||(origin&&host!==new URL(origin).host)||(!origin&&!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host))||req.headers.origin!==(origin||'http://'+host))return socket.destroy()
     const membership=new Set((await all('select id from classes where teacher=? union select cid from members where uid=?',uid,uid)).map(x=>x.id))
     sockets.handleUpgrade(req,socket,head,client=>{
       client.uid=uid
       client.sid=sid(req)
       client.classes=membership
       client.on('error',()=>client.terminate())
       client.on('pong',()=>client.live=true)
       client.send('refresh')
     })
     }catch{socket.destroy()}
   })
   const pulse=async()=>{
     for(const c of sockets.clients){
       if(c.live===false||!(await get('select uid from sessions where hash=? and expires>?',c.sid,Date.now())))c.terminate()
       else{c.live=false;c.ping()}
     }
     for(const m of [pending,attempts])for(const [k,v] of m)if(v.until<Date.now())m.delete(k)
     await run('delete from codes where expires<=?',Date.now())
   }
   const timer=setInterval(()=>pulse().catch(()=>console.error('Socket cleanup failed')),25000).unref()
   server.on('close',()=>{clearInterval(timer);sockets.close()})
 }
 return {config,documents,auth,account,notify,attach,limit,sockets,resolveIdentity}
}
