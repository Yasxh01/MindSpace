const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const root = {querySelectorAll:()=>[],querySelector:()=>({focus(){},insertAdjacentHTML(){}})}
const context = vm.createContext({
 document:{getElementById:()=>root,documentElement:{}},
 window:{scrollTo(){}},localStorage:{},confirm:()=>true
})
for(const name of ['art','foundations','app','studio','conversation','models','experiments','plots','labs','classes','planner','study','library','advanced','flow']) vm.runInContext(fs.readFileSync('frontend/'+name+'.js','utf8'),context)
function click(action){
 assert.ok(root.innerHTML.includes('data-action="'+action+'"'),action)
 root.onclick({target:{closest:()=>({dataset:{action}})}})
 assert.doesNotMatch(root.innerHTML,/undefined|NaN|\|/)
}
function language(value){root.onchange({target:{tagName:'SELECT',value}})}
for(const track of [0,1]){
 click('track'+track)
 const key=track?'mtHistory':'mtCollegeHistory'
 for(let lang=0;lang<3;lang++){
 language(lang)
 const nLessons=6
 for(let i=0;i<nLessons;i++){
  const choice=[1,0,1,1,0,1][i], final=[0,1,0,1,0,1][i]
  for(let pass=0;pass<=1;pass++){
   click('start'+i)
   click('pick'+(pass?choice:1-choice))
   click('cert2')
   click('next')
   if(!track)assert.match(root.innerHTML, /Reference rule|संदर्भ नियम|Regla de referencia/)
   language((lang+1)%3)
   assert.match(root.innerHTML,/type="range"/)
   language(lang)
   click('next')
   click('teach'+(1-choice))
   assert.ok(!root.innerHTML.includes('data-action="next"'))
   click('teach'+choice)
   click('next')
   click('test'+(pass?final:1-final))
   click('next')
   assert.equal(JSON.parse(context.localStorage[key]).at(-1).pass,!!pass)
   click('nav0')
  }
 }
 click('nav2')
 click('nav8')
 click('nav3')
 click('clear')
 click('nav0')
 assert.equal(context.localStorage[key],'[]')
}
}
console.log('72 lesson paths passed')
