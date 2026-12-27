import {school} from '../backend/school.mjs'
import {chromium} from 'playwright-core'
import {mkdir} from 'node:fs/promises'
import {once} from 'node:events'
const dir='.edge-test/'+(process.argv[2]==='before'?'before':'after')
await mkdir(dir,{recursive:true})
const server=school({teacherKey:'test',file:':memory:',env:{GOOGLE_CLIENT_ID:'demo',GOOGLE_CLIENT_SECRET:'demo'}})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const browser=await chromium.launch({channel:'msedge'})
try{
 const p=await browser.newPage()
 p.on('pageerror',e=>console.error(e.message))
 await p.goto('http://127.0.0.1:'+server.address().port)
 for(const width of [1366,390,768,320]){
   await p.setViewportSize({width,height:820})
   if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))console.log('overflow',width,'login')
   if(width>320)await p.screenshot({path:dir+'/'+width+'-login.png',animations:'disabled'})
 }
 if(await p.locator('[data-action=guest]').count())await p.locator('[data-action=guest]').click()
 for(const width of [1366,390,768,320]){
   await p.setViewportSize({width,height:820})
   for(const i of [0,1,2,3,5,6,7,8]){
     await p.locator('[data-action=nav'+i+']').first().click()
     await p.evaluate(()=>window.scrollTo(0,0))
     if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))console.log('overflow',width,i)
     if(i===7&&await p.locator('.provider-options a').count()!==1)throw Error('Expected Google only')
     if(width>320)await p.screenshot({path:dir+'/'+width+'-'+i+'.png',animations:'disabled'})
   }
 }
}finally{await browser.close();server.close()}
