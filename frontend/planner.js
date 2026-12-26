const Planner=(()=>{
 const day=86400000
 const names=['Addition','Multiplication','Division','Powers','Fractions','Percentages','Slope','Derivative','Definite integral','Conditional probability','Binary search','Recursion','Gravity','Matrices','Gradient descent','Momentum','Voltage','Pendulum','Accuracy','Mean']
 const links=[[],[0],[1],[1],[2],[4],[2],[3,6],[7],[5],[3],[1],[1],[0,1],[7],[12],[1],[12,3],[5],[0,2]]
 const labKeys=['','','','','fraction','probability','calculus','calculus','calculus','probability','binary','recursion','flight','vector','descent','flight','','flight','classifier','overfit']
 const esc=v=>escapeText(String(v??'')).replaceAll('"','&quot;')
 const noteKey=()=> 'mtNotes:'+Classes.account()
 let question,answer,selected=7,goal=7,past=Infinity,zoom=1,notice=''
 const local=key=>{try{return JSON.parse(progressStore()[key]||'[]')}catch{return []}}
 function save(key,list){try{progressStore()[key]=JSON.stringify(list)}catch{notice='Storage unavailable'}}
 const records=()=>Classes.who()?Classes.serverPractice():local('mtGuestPractice')
 const skills=()=>names.concat(local(noteKey()).map(n=>n.topic))
 function generate(i,level=1,rng=Math.random){
   const n=()=>1+Math.floor(rng()*(level*4+3))
   const a=n(),b=n(),x=n(),c=n()
   const questions=[
    [a+' + '+b,a+b,'Combine both counts.'],
    [a+' × '+b,a*b,'Add '+a+' a total of '+b+' times.'],
    [(a*b)+' ÷ '+b,a,'Find the number that multiplies by '+b+' to give '+a*b+'.'],
    [a+'²',a*a,'Multiply the base by itself.'],
    ['One of '+(a+1)+' equal slices as a decimal?',1/(a+1),'Divide 1 by the total number of slices.'],
    [a+' out of '+(a+b)+' as a percentage?',100*a/(a+b),'Divide the part by the total and multiply by 100.'],
    ['Slope between (0, '+b+') and ('+x+', '+(a*x+b)+')?',a,'Divide the change in y by the change in x.'],
    ['f(x) = '+a+'x² + '+b+'x. Find f′('+x+').',2*a*x+b,'Use f′(x) = 2 × '+a+' × x + '+b+'.'],
    ['Integral of '+(2*a)+'x from 0 to '+x+'?',a*x*x,'Evaluate '+a+'x² at the bounds and subtract.'],
    ['Of '+(a+b+c)+' people, '+(a+b)+' study B and '+a+' study both A and B. P(A | B)?',a/(a+b),'Divide the overlap by the size of B.'],
    ['Worst-case probes for '+(2**a-1)+' sorted keys?',a,'Use floor(log₂ n) + 1.'],
    ['Count all calls when f('+a+') recurses on n−1 and stops at zero.',a+1,'Include the initial call and the base case.'],
    ['From rest, with g = 9.8 m/s², downward speed after '+a+' s (m/s)?',9.8*a,'Multiply acceleration by elapsed time. Ignore drag.'],
    ['First component of ['+a+' '+b+'; 0 1] × ['+c+', '+x+']ᵀ?',a*c+b*x,'Take the dot product with the first row.'],
    ['For loss x², start x = '+x+' and take one step with η = 0.1. New x?',.8*x,'Subtract 0.1 times the gradient 2x.'],
    ['Momentum in kg·m/s for '+a+' kg at '+b+' m/s?',a*b,'Multiply mass and velocity.'],
    ['Voltage across '+a+' Ω carrying '+b+' A?',a*b,'Apply V = IR.'],
    ['Small-angle pendulum length '+a+' m, g = 9.81. Period in seconds?',2*Math.PI*Math.sqrt(a/9.81),'Use 2π√(L/g).'],
    ['Model has '+a+' correct and '+b+' incorrect predictions. Accuracy as a percentage?',100*a/(a+b),'Divide correct predictions by all predictions and multiply by 100.'],
    ['Mean of '+[a,b,c,x].join(', ')+'?',(a+b+c+x)/4,'Add all four values and divide by four.']
   ]
   if(i>=names.length){
     const item=local(noteKey())[i-names.length]
     return [item.prompt,item.answer,item.explanation]
   }
   return questions[i]
 }
 function stats(log,now=Date.now()){
   let streak=0
   for(const e of log)streak=e.pass?streak+1:0
   const last=log.at(-1)?.at||0
   const days=[0,1,3,7,14,30][Math.min(5,streak)]
   const due=last+day*days
   return {streak,due,level:Math.min(4,streak+1),strength:!last?0:Math.round(100*Math.min(1,streak/3)*Math.pow(.5,Math.max(0,now-last)/(Math.max(1,days)*day)))}
 }
 function ancestors(i){
   return [...new Set((links[i]||[]).flatMap(j=>[...ancestors(j),j]))]
 }
 function path(i){
   const list=skills(),log=records()
   const s=k=>stats(log.filter(e=>e.topic===list[k]))
   return [...ancestors(i).filter(k=>!s(k).streak),i]
 }
 async function record(topic,pass,confidence,lesson){
   const entry={topic,pass,confidence,at:Date.now(),lesson}
   try{
     if(Classes.who())await Classes.save(entry)
     else save('mtGuestPractice',[...records(),entry].slice(-500))
   }catch{notice='Could not save progress. Check your connection.'}
 }
 function lessonRecord(h){
   const key=(basic?[12,11,4]:[7,10,9])[h.id]
   record(names[key],h.pass,h.confidence,{...h,basic})
 }
 const button=(label,key,id='')=>'<button type="button" class="pill" data-plan="'+key+'" data-id="'+id+'">'+label+'</button>'
 function start(i){
   selected=i
   const log=records().filter(x=>x.topic===skills()[i])
   question=generate(i,stats(log).level)
   answer=null
 }
 function practice(){
   const list=skills(),log=records()
   const info=list.map((name,i)=>({name,i,...stats(log.filter(e=>e.topic===name))}))
   const due=info.filter(a=>a.due&&a.due<=Date.now()).sort((a,b)=>a.due-b.due)
   const p=path(goal)
   const lab=Experiments.findIndex(l=>l.key===labKeys[selected])
   return '<div class="sheet tinted"><small>'+t('Revision planner|पुनरावृत्ति|Repaso')+'</small><h2>'+esc(list[goal])+'</h2><p>'+(p.length>1?'Recommended path · '+p.map(i=>esc(list[i])).join(' → '):'Ready for practice')+'</p><div class="toolbar">'+
    button(t('Start recommended exercise|अभ्यास शुरू करें|Empezar práctica'),'start',p[0])+(p.length>1?button('Skip to goal','start',goal):'')+(lab>=0?button('Open experiment','lab',lab):'')+'</div>'+
    '</div>'+
    (question?'<section class="sheet"><small>'+esc(list[selected])+' · Level '+info[selected].level+'</small><h3>'+esc(question[0])+'</h3>'+
    (answer===null?'<form data-response><label>Answer · round numbers to two decimals<input name="response" required maxlength="250" autocomplete="off"></label><label>Confidence<select name="confidence">'+cert.map((c,i)=>'<option value="'+i+'">'+t(c)+'</option>').join('')+'</select></label><button class="solid">Check answer</button></form>':
    '<p><strong>'+(answer?'Correct':'Review')+' · '+esc(typeof question[1]==='number'?Number(question[1].toFixed(2)):question[1])+'</strong></p><p>'+esc(question[2])+'</p><div class="toolbar">'+button('Next exercise','start',p[0])+button('Finish','finish')+'</div>')+'</section>':'')+
    '<div class="schoolGrid"><section class="sheet"><h3>Study plan · '+due.length+' due</h3><p>After a correct answer, review in 1, 3, 7, 14 and 30 days. Errors return immediately.</p>'+
    [...due,...info.filter(a=>a.due>Date.now()).sort((a,b)=>a.due-b.due)].map(a=>'<div class="schedule">'+button(esc(a.name),'choose',a.i)+(a.due<=Date.now()?'Due now':new Date(a.due).toLocaleDateString())+'</div>').join('')+
    '<label>Choose a topic<select data-topics>'+list.map((v,i)=>'<option value="'+i+'" '+(i===goal?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label></section>'+
    '<section class="sheet"><h3>Make a study card</h3><form data-card>'+['Topic','Question','Answer','Explanation'].map(s=>'<label>'+s+'<input required name="'+s+'" maxlength="'+(s==='Topic'?80:250)+'"></label>').join('')+'<button class="solid">Save on this device</button></form></section></div>'
 }
 function map(){
   const list=skills(),full=records()
   const log=full.slice(0,past)
   const data=list.map((name,i)=>{
     const entries=log.filter(e=>e.topic===name)
     return {name,i,seen:entries.length,last:entries.at(-1),...stats(entries,past===Infinity?Date.now():log.at(-1)?.at)}
   })
   const weak=data.filter(d=>d.last&&!d.last.pass)
   const impacted=i=>ancestors(i).some(a=>weak.some(d=>d.i===a))
   const risk=log.filter(e=>!e.pass&&e.confidence===2).length
   const depth=i=>(links[i]?.length?Math.max(...links[i].map(depth))+1:0)
   const levels=[]
   const coords=data.map(d=>{
     const level=depth(d.i)
     levels[level]=(levels[level]||0)+1
     return [level*205+5,(levels[level]-1)*88+8]
   })
   const w=levels.length*205,h=Math.max(...levels)*88+10
   return '<section class="sheet"><h3>Knowledge graph</h3><p>'+log.length+' attempts · '+risk+' confident errors. Dashed cards may be affected by an earlier mistake. Select a topic to practise.</p><div class="toolbar">'+button('−','zoom',-1)+button('+','zoom',1)+button('Today','today')+'</div><label>History · '+log.length+' / '+full.length+'<input data-history type="range" min="0" max="'+full.length+'" value="'+log.length+'"></label>'+
   '<div class="graphScroll"><div class="network" style="width:'+w+'px;height:'+h+'px;zoom:'+zoom+'"><svg width="'+w+'" height="'+h+'" aria-hidden="true">'+
    data.map(({i})=>(links[i]||[]).map(k=>{
     const [x,y]=coords[k],[u,v]=coords[i]
     return '<path d="M'+(x+164)+' '+(y+30)+' C'+(x+195)+' '+(y+30)+' '+(u-30)+' '+(v+30)+' '+u+' '+(v+30)+'" stroke="#9387d9" fill="none" stroke-width="2"/>'
    }).join('')).join('')+'</svg>'+
    data.map(({i,name,last,strength})=>'<button data-plan="choose" data-id="'+i+'" class="'+(last?.pass?'pass':last?'miss':'')+(impacted(i)?' risk':'')+'" style="left:'+coords[i][0]+'px;top:'+coords[i][1]+'px">'+esc(name)+'<br>'+(last?strength+'%':'Untested')+'</button>').join('')+'</div></div>'+
    '<p>Estimated recall uses recent correct streaks and elapsed time. It is a scheduling estimate, not a validated grade.</p></section>'
 }
 function bind(){
   const host=document.getElementById('planner')
   if(!host)return
   host.innerHTML='<div role="status">'+esc(notice)+'</div>'+(page===6?practice():'')+map()
   host.oninput=e=>e.stopPropagation()
   host.onchange=e=>{
     e.stopPropagation()
     if(e.target.hasAttribute('data-topics')){goal=selected=+e.target.value;question=null;bind()}
     if(e.target.hasAttribute('data-history')){past=+e.target.value;bind()}
   }
   host.onclick=e=>{
     const b=e.target.closest('[data-plan]')
     if(!b)return
     e.stopPropagation()
     const i=Number(b.dataset.id)
     switch(b.dataset.plan){
       case 'choose':goal=selected=i;question=null;page=6;render();window.scrollTo(0,0);return
       case 'start':start(i);break
       case 'lab':root.querySelector('[data-action=nav5]').click();root.querySelector('[data-action=lab'+i+']').click();return
       case 'finish':question=null;break
       case 'zoom':zoom=Math.max(.45,Math.min(1.6,zoom+i*.15));break
       case 'today':past=Infinity;break
     }
     bind()
   }
   host.onsubmit=async e=>{
     e.preventDefault()
     const fields=Object.fromEntries(new FormData(e.target))
     notice=''
     if(e.target.hasAttribute('data-card')){
       if(skills().some(n=>n.toLowerCase()===fields.Topic.trim().toLowerCase())||Object.values(fields).some(v=>!v.trim()))notice='Enter a new topic name and complete every field.'
       else{
         save(noteKey(),[...local(noteKey()),{topic:fields.Topic.trim(),prompt:fields.Question,answer:fields.Answer.trim(),explanation:fields.Explanation}])
         goal=skills().length-1
         start(goal)
       }
     }else{
       if(answer!==null||!fields.response.trim())return
       const expected=question[1]
       answer=typeof expected==='number'?Math.abs(Number(fields.response)-expected)<=.005000001:fields.response.trim().toLowerCase()===expected.toLowerCase()
       past=Infinity
       await record(skills()[selected],answer,+fields.confidence)
     }
     if(page===6)bind()
   }
 }
 return {bind,lessonRecord,generate,stats}
})()
