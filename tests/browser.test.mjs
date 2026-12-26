import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'

execFileSync(process.execPath,['build.mjs'])
const server=createServer(async(req,res)=>{
  const file=req.url==='/'?'/index.html':req.url
  if(!/^\/[a-z]+\.(html|css|js)$/.test(file)){res.writeHead(404).end();return}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html')
  res.end(await readFile('dist'+file))
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
let browser
try{
 browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true})
 const page=await browser.newPage({viewport:{width:390,height:844}})
 page.setDefaultTimeout(8000)
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await page.goto('http://127.0.0.1:'+server.address().port)
 await page.setViewportSize({width:390,height:844})
 const click=key=>page.locator('[data-action="'+key+'"]').first().click()
 await click('nav3')
 for(const i of [0,1,2]){
   await page.locator('select').selectOption(String(i))
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await page.locator('select').selectOption('0')
 for(const action of ['nav0','start0','pick1','cert1','next','next','teach1','next','test0','next'])await click(action)
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.mtCollegeHistory)[0].pass),true)
 await click('nav2')
 await page.locator('.compare').waitFor()
 const sample=await browser.newPage()
 await sample.setContent('<p>Derivative of a polynomial.</p><p style="break-before:page">Conditional probability</p>')
 const pdf=await sample.pdf()
 await sample.close()
 await click('nav1')
 await page.setInputFiles('#pdf',{name:'sample.pdf',mimeType:'application/pdf',buffer:pdf})
 await page.locator('.library article').first().waitFor()
 assert.equal(await page.locator('.library article').count(),2)
 assert.match(await page.locator('.library').innerText(),/Pages 2/)
 await click('quiz0')
 await page.getByText('You found the word.',{exact:false}).waitFor()
 await click('forget')
 await page.setInputFiles('#pdf',{name:'broken.pdf',mimeType:'application/pdf',buffer:Buffer.from('invalid')})
 await page.getByText('Could not read this file.',{exact:false}).waitFor()
 await click('start0')
 for(const action of ['pick0','cert2','next','next'])await click(action)
 await page.fill('#reply','Secant slope')
 await click('explain')
 await page.getByText('What happens as h approaches zero?',{exact:false}).waitFor()
 await page.evaluate(()=>{
   window.SpeechRecognition=class {
     processLocally=false
     static available(){return Promise.resolve('available')}
     start(){if(!this.processLocally)throw Error();this.onresult({results:[[{transcript:'Take the limit'}]]})}
   }
 })
 await click('mic')
 await click('next')
 await click('back')
 await page.evaluate(()=>{
   window.LanguageModel={create:async()=>({prompt:async()=> 'BOTH',destroy(){}})}
   modelReady=true
   document.getElementById('localAI').hidden=false
 })
 await page.check('#localAI input')
 await page.fill('#reply','Take the limiting slope of the secant line.')
 await click('explain')
 await page.getByText('On-device AI',{exact:true}).waitFor()
 await click('next')
 await click('back')
 await page.route('https://generativelanguage.googleapis.com/**',route=>route.fulfill({
   status:200,
   contentType:'application/json',
   body:JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify({label:'BOTH',feedback:'Nice job connecting the secant slope to the limit as h approaches zero.'})}]}}]})
 }))
 await page.check('#geminiAI input')
 await page.fill('#geminiKey','test-gemini-key')
 await page.click('#saveGemini')
 await page.fill('#reply','The secant slope approaches the derivative as h goes to zero.')
 await click('explain')
 await page.getByText('Gemini AI',{exact:true}).waitFor()
 await page.getByText('Nice job connecting the secant slope',{exact:false}).waitFor()
 await page.click('#clearGemini')
 await page.uncheck('#geminiAI input')
 await click('next')
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
 console.log('Twin, real two-page PDF, invalid PDF, Gemini and simulated voice turn passed')
 await click('nav0')
 await click('track1')
 await page.reload()
 await page.getByText('Pizza fractions',{exact:true}).waitFor()
 await click('nav3')
 assert.equal(await page.locator('article').count(),0)
 await click('nav1')
 await page.setInputFiles('#pdf',{name:'basics.pdf',mimeType:'application/pdf',buffer:pdf})
 await page.locator('#study form').waitFor()
 for(const action of ['start2','pick0','cert1','next'])await click(action)
 await page.locator('input[type=range]').fill('4')
 await page.getByText('1/4',{exact:true}).waitFor()
 await click('next')
 await page.check('#geminiAI input')
 await page.fill('#geminiKey','test-gemini-key')
 await page.click('#saveGemini')
 await page.fill('#reply','More equal slices are smaller')
 await click('explain')
 await page.getByText('Gemini AI',{exact:true}).waitFor()
 await page.click('#clearGemini')
 await page.uncheck('#geminiAI input')
 for(const action of ['next','test0','next','nav3'])await click(action)
 assert.equal(await page.locator('article').count(),1)
 await click('track0')
 assert.equal(await page.locator('article').count(),1)
 await click('nav0')
 await page.unroute('https://generativelanguage.googleapis.com/**')
 await page.route('https://generativelanguage.googleapis.com/**',route=>route.fulfill({
   status:200,
   contentType:'application/json',
   body:JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify({
     subject:'Biology',title:'Osmosis',tagline:'How water crosses membranes.',
     predictPrompt:'Which way does water move across a semipermeable membrane?',
     predictOptions:['From higher to lower solute concentration','From lower to higher solute concentration'],
     correctPick:1,conceptName:'Solvent gradient',
     explanation:'Water moves from lower solute concentration toward higher solute concentration.',
     sliderLabel:'Solute concentration',paramLabel:'Solute',
     wrongOutcome:'Water stays put',rightOutcome:'Water moves toward higher solute',
     teachChoices:['Water flows toward higher solute','Solute pulls nothing'],
     conflictReply:'Think about free water concentration.',successReply:'Exactly right!',
     ideas:'lower solute; higher solute',
     transferPrompt:'A cell is placed in salty water. Which way does water move?',
     transferOptions:['Out of the cell','Into the cell'],correctTransfer:0
   })}]}}]})
 }))
 await page.fill('#customTopic','Osmosis')
 await page.fill('#topicGeminiKey','test-gemini-key')
 await page.click('#customTopicForm button')
 await page.getByText('Which way does water move across a semipermeable membrane?').waitFor()
 for(const action of ['pick1','cert2','next','next','teach1','next','test0','next'])await click(action)
 await page.getByText('You did it!').waitFor()
 await click('nav0')
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.mtHistory)[0].id),2)
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.mtCollegeHistory)[0].id),0)
 assert.deepEqual(errors,[])
 console.log('Mobile progress UI, three languages and offline guest fallback passed')
}finally{
 await browser?.close()
 server.close()
 execFileSync(process.execPath,['build.mjs'])
}
