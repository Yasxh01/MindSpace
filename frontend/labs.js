const Reality=(()=>{
 const title='Reality Lab|प्रयोगशाला|Laboratorio'
 const names=()=>basic?['flight','recursion','fraction','sort','vector','probability']:['calculus','binary','probability','descent','vector','flight']
 const linked=i=>Experiments.findIndex(l=>l.key===names()[i])
 const navButton=(i,label)=>btn(label+icon('arrow'),'lab'+i,'option')
 const shortcut=(i,missed)=>'<div class="labShortcut">'+
   (missed?'<b>'+t('Test your prediction|अपना अनुमान जाँचें|Pon a prueba tu predicción')+'</b>':'')+
   navButton(linked(i),t(Experiments[linked(i)].title))+'</div>'
 let selected=null,p={},tick=0,end=0,trace,answer=null,rate=1,raf=0,returnPage=5
 let notes='',checkpoint=false
 const notebooks=new Map()
 function notebook(){
   if(!notebooks.has(selected.key))notebooks.set(selected.key,{rows:[],text:'',first:null})
   return notebooks.get(selected.key)
 }
 function journal(){
   const rows=notebook().rows
   return '<div class="labButtons"><b>'+tr('Observations','अवलोकन','Observaciones')+' · '+rows.length+'/8</b>'+
     tool('capture',tr('Record reading','मान दर्ज करें','Anotar lectura'),rows.length>=8?'disabled':'')+
     (rows.length?tool('undo',tr('Remove last','अंतिम हटाएँ','Quitar última')):'')+'</div>'+
     rows.map((r,j)=>'<div class="reading"><b>'+(j+1)+'. '+safe(r.settings)+'</b><div>'+safe(r.values)+'</div></div>').join('')
 }
 function record(){
   const book=notebook()
   if(book.rows.length>=8)return
   const settings=selected.controls.map(([key,label,,,,,options])=>
      t(label)+' = '+(options?t(options[p[key]]):p[key]))
   if(end)settings.push(tick+'/'+end)
   const values=Array.from(one('#readout').querySelectorAll('.measures div'),d=>d.firstChild.textContent+' = '+d.lastChild.textContent)
   book.rows.push({settings:settings.join(' · '),values:values.join(' · ')})
 }
 function review(){
   const records=Experiments.filter(l=>notebooks.get(l.key)?.first!=null)
   if(!records.length)return ''
   return '<section class="panel"><h2>'+tr('Lab predictions this session','इस सत्र के अनुमान','Predicciones de esta sesión')+'</h2>'+
    records.map(l=>'<div class="labShortcut">'+navButton(Experiments.indexOf(l),t(l.title))+
     (notebooks.get(l.key).first===l.answer?tr('First prediction correct','पहला अनुमान सही','Predicción inicial correcta'):tr('Review the first prediction','पहला अनुमान दोहराएँ','Revisar la predicción inicial'))+'</div>').join('')+'</section>'
 }
 const one=s=>root.querySelector(s)
 const safe=s=>escapeText(s).replaceAll('"','&quot;')
 const tr=(en,hi,es)=>t([en,hi,es].join('|'))
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0}
 function clear(){
   stop()
   selected=null
   notes=''
   returnPage=5
 }
 function setup(index,source=5,params={}){
   clear()
   selected=Experiments[index]
   if(!selected)return
   notes=notebook().text
   returnPage=source
   p={}
   for(const [key,,min,max,stepSize,initial] of selected.controls){
     const x=Number(params[key])
     p[key]=Number.isFinite(x)&&x>=min&&x<=max&&Math.abs((x-min)/stepSize-Math.round((x-min)/stepSize))<1e-6?x:initial
   }
   answer=null
   rate=1

   reset()
 }
 function reset(){
   stop()
   if(selected.key==='binary')p.target=Math.min(p.n,p.target)
   trace=LabPlots.frames(selected.key,p)
   end=trace?trace.length-1:selected.key==='flight'?100:selected.key==='probability'?500:0
   tick=0
   checkpoint=false

 }
 function gallery(){
   const last=historyLog.slice().reverse().find(h=>!h.pass||h.pick!==lessons[h.id][5])
   const rec=last?linked(last.id):linked(0)
   return '<section class="labIntro"><div><small>'+tr('Guided practice','निर्देशित अभ्यास','Práctica guiada')+'</small><h1>'+t(Experiments[rec].title)+'</h1><p>'+
   (last?tr('Revisit a question from your recent attempts.','हाल के प्रयास का एक प्रश्न फिर जाँचें।','Repasa una pregunta de tus últimos intentos.'):tr('Make a prediction and test it by changing one variable.','अनुमान लगाएँ और एक मान बदलकर जाँचें।','Predice y cambia una variable para comprobarlo.'))+
   '</p>'+navButton(rec,tr('Open experiment','प्रयोग खोलें','Abrir experimento'))+'</div>'+scene(0)+'</section>'+
   [...new Set(Experiments.map(l=>l.group))].map((group,g)=>'<h2>'+t(group)+'</h2><div class="labGrid">'+Experiments.map((l,i)=>l.group===group?
    '<button class="labTile set'+g+'" data-action="lab'+i+'"><span>'+t(l.title)+icon('arrow')+'</span><span>'+t(l.question)+'</span></button>':'').join('')+(group===Experiments[0].group?Advanced.physicsTiles():'')+'</div>').join('')
 }
 function control([k,label,min,max,stepSize,,items]){
   const v=p[k]
   if(k==='target')max=p.n
   const input=items?'<select data-setting="'+k+'">'+items.map((s,i)=>'<option value="'+i+'" '+(i===v?'selected':'')+'>'+t(s)+'</option>').join('')+'</select>':
     '<input type="range" data-setting="'+k+'" min="'+min+'" max="'+max+'" step="'+stepSize+'" value="'+v+'">'
   return '<label>'+t(label)+(items?'':'<output id="v'+k+'">'+v+'</output>')+input+'</label>'
 }
 function tool(action,name,attr=''){return '<button type="button" data-tool="'+action+'" '+attr+'>'+name+'</button>'}
 const playText=()=>raf?tr('Pause','रोकें','Pausa'):tr('Play','चलाएँ','Reproducir')
 function timeline(){
   if(!end)return ''
   return '<div class="timeline"><div>'+tool('prev','−1','aria-label="'+tr('Previous step','पिछला चरण','Paso anterior')+'"')+
     tool('play',playText())+tool('next','+1','aria-label="'+tr('Next step','अगला चरण','Paso siguiente')+'"')+
     '<select data-speed aria-label="'+tr('Speed','गति','Velocidad')+'">'+[.25,.5,1,2].map(r=>'<option '+(rate===r?'selected':'')+' value="'+r+'">'+r+'×</option>').join('')+
     '</select><output id="clock"></output></div><input type="range" aria-label="'+tr('Timeline','समय','Tiempo')+'" data-time min="0" max="'+end+'" value="'+tick+'"></div>'
 }
 function prediction(){
   const yes=tr('Yes','हाँ','Sí'), no=tr('No','नहीं','No')
   return '<b>'+t(selected.question)+'</b><div class="labButtons">'+[true,false].map((v,i)=>tool('answer'+i,v?yes:no,'aria-pressed="'+(answer===v)+'"')).join('')+'</div>'+
    (answer===null?'':'<p><strong>'+ (answer===selected.answer?tr('Correct.','सही।','Correcto.'):tr('Revisit your prediction.','अनुमान पर फिर सोचें।','Revisa tu predicción.'))+'</strong> '+t(selected.explanation)+'</p>')
 }
 function workspace(){
   if(!selected)return gallery()+Advanced.view()
   return `<div class="workbench">
     <div class="labButtons noPrint">${returnPage===4?btn(icon('back')+tr('Back to lesson','पाठ पर वापस','Volver a la lección'),'resume','option'):''}
     ${btn(t(title),'nav5','option')}${tool('share',tr('Share setup','सेटिंग साझा करें','Compartir ajustes'))}${tool('print',tr('Print worksheet','कार्यपत्रक छापें','Imprimir ficha'))}</div>
     <div id="linkArea" role="status"></div>
     <small>${t(selected.group)}</small><h1>${t(selected.title)}</h1>
     <div class="labColumns">
      <section class="instrument"><div id="transport">${timeline()}</div><div id="readout"></div><div class="journal" aria-live="polite">${journal()}</div></section>
      <div class="labSide"><section class="settings"><div class="labButtons"><b>${tr('Parameters','मान','Parámetros')}</b>${tool('reset',tr('Reset','रीसेट','Reiniciar'))}</div>${selected.controls.map(control).join('')}</section>
      <section class="prediction" aria-live="polite">${prediction()}</section></div>
     </div>
     <section class="reflection"><label>${tr('Explain to Nova · What changed, and why? Use two readings.','नोवा को समझाएँ · क्या बदला और क्यों? दो मान लिखें।','Explica a Nova qué cambió y por qué. Usa dos mediciones.')}
     <textarea maxlength="1500" rows="3" placeholder="${tr('Session only · Print to keep a copy','केवल इस सत्र में · रखने के लिए छापें','Solo esta sesión · Imprime para guardar')}">${safe(notes)}</textarea></label>
     <div class="printOnly">${safe(notes)}</div></section>
    </div>`
 }
 function draw(){
   if(!selected||page!==5)return
   one('#readout').innerHTML=LabPlots.render(selected.key,p,tick,trace)
   if(end){
     one('[data-time]').value=tick
     one('#clock').textContent=tick+' / '+end
     one('[data-tool=play]').textContent=playText()
   }
 }
 function move(next){
   const hit=selected.key==='flight'&&tick<50&&next>=50&&!checkpoint
   tick=Math.min(end,Math.max(0,hit?50:next))
   if(hit){
     checkpoint=true
     stop()
     one('.prediction').classList.add('checkpoint')
     one('.prediction').insertAdjacentHTML('afterbegin','<p>'+tr('At the peak · Predict before continuing','शीर्ष पर · आगे बढ़ने से पहले अनुमान लगाएँ','En la cima · Predice antes de continuar')+'</p>')
   }
   if(tick===end)stop()
   draw()
 }
 function play(){
   if(raf){stop();draw();return}
   if(tick===end){tick=0;checkpoint=false}
   let previous=performance.now()
   const interval=selected.key==='flight'?45:selected.key==='probability'?15:650
   function animate(now){
     raf=requestAnimationFrame(animate)
     const steps=Math.floor((now-previous)*rate/interval)
     if(steps){
       previous=now
       move(tick+Math.min(steps,10))
     }
   }
   raf=requestAnimationFrame(animate)
   draw()
 }
 function share(){
   const url=new URL(location.href)
   url.search=''
   url.hash=new URLSearchParams({experiment:selected.key,...p})
   const area=one('#linkArea')
   area.innerHTML='<label>'+tr('Setup only · no answers or notes','केवल सेटिंग · उत्तर या नोट्स नहीं','Solo ajustes · sin respuestas ni notas')+
     '<input readonly></label>'
   const input=area.querySelector('input')
   input.value=url.protocol==='file:'?url.hash:url.href
   input.select()
   if(url.protocol==='file:')area.insertAdjacentHTML('beforeend','<p>'+tr('Append this fragment to the app address on another device.','इसे दूसरे डिवाइस पर ऐप के पते के अंत में जोड़ें।','Añade este fragmento a la dirección de la aplicación en otro dispositivo.')+'</p>')
 }
 function mount(){
   if(page!==5)return
   if(!selected){Advanced.mount();return}
   draw()
   const box=one('.workbench')
   box.oninput=e=>{
     e.stopPropagation()
     const el=e.target
     if(el.tagName==='TEXTAREA'){notes=el.value;notebook().text=notes;one('.printOnly').textContent=notes;return}
     if(el.hasAttribute('data-speed')){rate=Number(el.value);return}
     if(el.hasAttribute('data-time')){stop();move(+el.value);return}
     if(!el.dataset.setting)return
     p[el.dataset.setting]=Number(el.value)
     reset()
     for(const [key] of selected.controls){
       const output=one('#v'+key)
       if(output)output.textContent=p[key]
     }
     if(selected.key==='binary'){
       const target=one('[data-setting=target]')
       target.max=p.n
       target.value=p.target
     }
     one('#linkArea').textContent=''
     one('#transport').innerHTML=timeline()
     one('.prediction').classList.remove('checkpoint')
     one('.prediction').innerHTML=prediction()
     draw()
   }
   box.onchange=e=>e.stopPropagation()
   box.onclick=e=>{
     const action=e.target.closest('[data-tool]')?.dataset.tool
     if(!action)return
     e.stopPropagation()
     if(action==='play')return play()
     stop()
     if(action==='reset'){
       const back=returnPage, index=Experiments.indexOf(selected),saved=notes
       setup(index,back)
       notes=saved
       render()
       return
     }
     if(action==='prev'||action==='next')return move(tick+(action==='next'?1:-1))
     draw()
     if(action==='share')share()
     if(action==='capture'||action==='undo'){
       if(action==='capture')record()
       else notebook().rows.pop()
       one('.journal').innerHTML=journal()
       one('.journal button:not(:disabled)').focus({preventScroll:true})
     }
     if(action==='print')window.print()
     if(action.startsWith('answer')){
       answer=action==='answer0'
       notebook().first??=answer
       one('.prediction').innerHTML=prediction()
       one('[data-tool='+action+']').focus({preventScroll:true})
     }
   }
 }
 function fromLink(){
   if(!window.location)return
   const params=new URLSearchParams(window.location.hash.slice(1))
   const index=Experiments.findIndex(e=>e.key===params.get('experiment'))
   if(index>=0){page=5;setup(index,5,Object.fromEntries(params))}
 }
 if(window.addEventListener){
   document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();draw()}})
   window.addEventListener('hashchange',()=>{fromLink();render()})
 }
 return {title,workspace,shortcut,setup,clear,stop,mount,fromLink,review}
})()
