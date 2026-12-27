import {school} from '../backend/school.mjs'
import {mkdtemp,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'
const folder=await mkdtemp(join(tmpdir(),'mindtrace-'))
const options={file:join(folder,'test.sqlite'),teacherKey:randomUUID()}
let server,origin
if(process.argv.includes('--postgres')){
 const {PGlite}=await import('@electric-sql/pglite')
 const {schema}=await import('../backend/postgres.mjs')
 const {readFile}=await import('node:fs/promises')
 const db=new PGlite()
 const sql=await readFile(schema,'utf8')
 await db.exec(sql)
 await db.exec(sql)
 options.postgresPool=db
}
async function open(){
 server=school(options)
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 origin='http://127.0.0.1:'+server.address().port
}
const close=()=>new Promise(resolve=>server.close(resolve))
function client(){
 let cookie=''
 return async (action,fields={},status=200,requestOrigin=origin)=>{
   const response=await fetch(origin+'/api',{method:'POST',headers:{'Content-Type':'application/json',Origin:requestOrigin,cookie},body:JSON.stringify({action,...fields})})
   if(response.headers.has('set-cookie'))cookie=response.headers.get('set-cookie').split(';')[0]
   const result=await response.json()
   assert.equal(response.status,status,action+' '+result.error)
   return result
 }
}
try{
 await open()
 const a=client(),b=client(),student=client(),credentials={name:'demo-user',password:randomUUID()}
 await a('signup',{...credentials,role:'teacher'},403)
 await a('signup',{...credentials,role:'teacher',key:options.teacherKey})
 await b('signup',{...credentials,name:'other-teacher',role:'teacher',key:options.teacherKey})
 await student('signup',{...credentials,name:'student'})
 await student('state',{},403,'https://unrelated.invalid')
 const c=(await a('create',{title:'CS'})).classes[0]
 const cid=c.id
 await student('join',{code:c.code})
 await student('create',{title:'CS'},403)
 await b('rotate',{cid},403)
 const task={topic:'Math',prompt:'2+2',options:['3','4'],correct:1,cid}
 await a('publish',{...task,due:1},400)
 await a('publish',task)
 const q=(await student('state')).classes[0].tasks[0]
 assert.ok(!('correct' in q))
 await student('answer',{task:q.id,cid,confidence:1,choice:1})
 await student('gemini',{mode:'lesson'},503)
 await student('practice',{topic:'Division',pass:true,confidence:1,lesson:{id:0,pick:1,transfer:0,basic:false,variant:1}})
 await student('practice',{topic:'Gradient descent',pass:true,confidence:2,lesson:{id:3,pick:1,transfer:1,basic:false,variant:0}})
 await close()
 options.geminiKey=randomUUID()
 let payload
 options.provider=async(url,init)=>{
   assert.equal(init.headers['x-goog-api-key'],options.geminiKey)
   assert.ok(!url.includes(options.geminiKey))
   payload=JSON.parse(init.body).contents[0].parts[0].text
   return Response.json({candidates:[{finishReason:'STOP',content:{parts:[{text:'BOTH'}]}}]})
 }
 await open()
 await client()('gemini',{mode:'feedback'},401)
 await student('gemini',{mode:'insights',cid},403)
 await b('gemini',{mode:'insights',cid},403)
 await a('gemini',{mode:'insights',cid})
 assert.deepEqual(JSON.parse(payload),[{topic:'Math',responses:1,correctCount:1}])
 assert.equal((await student('gemini',{mode:'feedback',lesson:0,text:'secant slope in the limit'})).text,'BOTH')
 assert.equal((await student('gemini',{mode:'lesson',topic:'Momentum',reply:'8 kg m/s',prior:'Tutor: What is 4*2?'})).text,'BOTH')
 assert.equal((await student('gemini',{mode:'custom',topic:'Osmosis'})).text,'BOTH')
 assert.equal((await student('gemini',{mode:'quiz5',topic:'Derivatives',level:2})).text,'BOTH')
 assert.equal((await student('gemini',{mode:'chat',page:'Home',lesson:'',text:'bubble sort'})).text,'BOTH')
 await student('gemini',{mode:'teachPlan',topic:'Momentum'},403)
 assert.equal((await a('gemini',{mode:'teachPlan',topic:'Momentum'})).text,'BOTH')
 assert.ok(!JSON.stringify(await student('state')).includes(options.geminiKey))
 const tGlobal=await a('createTopic',{track:0,subject:'Biology',title:'Enzyme rates',predictPrompt:'Heat increases rate until…',predictOptions:['Enzymes denature','Rate grows forever'],correctPick:0,explanation:'Too much heat unfolds active sites.'})
 const tClass=await a('createTopic',{cid,track:2,subject:'Physics',title:'Doppler shift',predictPrompt:'Approaching siren pitch sounds…',predictOptions:['Higher','Lower'],correctPick:0,explanation:'Wavefronts compress ahead of the source.'})
 assert.equal(tClass.topics.length,2)
 await student('createTopic',{track:2,subject:'Art',title:'Color',predictPrompt:'Q',predictOptions:['A','B'],correctPick:0,explanation:'E'},403)
 await b('createTopic',{cid,track:2,subject:'Physics',title:'Stolen',predictPrompt:'Q',predictOptions:['A','B'],correctPick:0,explanation:'E'},404)
 await b('deleteTopic',{topicId:tGlobal.topics[0].id},404)
 assert.equal((await b('state')).topics.length,0)
 assert.equal((await student('state')).topics.length,2)
 await a('deleteTopic',{topicId:tClass.topics[0].id})
 assert.equal((await student('state')).topics.length,1)
 const state=await student('state')
 assert.equal(state.practice[0].lesson.variant,1)
 assert.equal(state.practice[1].lesson.pass,true)
 assert.equal(state.classes[0].tasks[0].mine.grade,100)
 await a('remove',{student:state.user.id,cid})
 assert.equal((await student('state')).classes.length,0)
 assert.equal((await student('state')).topics.length,0)
 await student('clearPractice')
 assert.equal((await student('state')).practice.length,0)
 await a('logout')
 await a('login',{...credentials,password:randomUUID()},401)
 await a('login',credentials)
 await a('erase',{name:credentials.name})
 assert.equal((await a('state')).user,null)
 console.log('Restart persistence, roles, deadlines, scoring, sign-in, removal and deletion passed')
}finally{
 if(server?.listening)await close()
 await options.postgresPool?.close()
 await rm(folder,{recursive:true,force:true})
}
