let guestMode=true
function lesson(){
const l=activeLesson(), taught=teaching===l[5]
let body=''
if(step===0)body='<h2>'+t(l[3])+'</h2>'+options(l[4],'pick',pick)+(pick<0?'':'<h3>'+t('How sure are you?|कितना यकीन है?|¿Qué tan seguro estás?')+'</h3>'+options(cert,'cert',confidence)+(confidence<0?'':next()))
if(step===1)body=experiment(l)+(customLesson?'':Reality.shortcut(id,pick!==l[5]))+next()
if(step===2)body=`<div class="talk">${basic?foundations.nova:nova}<h2>${t(teaching<0?'Which rule should I use?|मुझे कौन सा नियम अपनाना चाहिए?|¿Qué regla debo usar?':l[taught?11:10])}</h2></div>${options(l[9],'teach',teaching)}${taught?next():teaching>=0?'<p>'+t('Try a different rule.|दूसरा नियम आजमाओ।|Prueba otra regla.')+'</p>':''}`
if(step===3){const q=transferItem();body='<h2>'+t(q[0])+'</h2>'+options(q[1],'test',transfer)+(transfer<0?'':btn(t('Check answer|उत्तर जाँचो|Comprobar'),'next'))}
if(step===4){const q=transferItem(),entry=customLesson?customEntry:historyLog.at(-1);body='<h2>'+t(transfer===q[2]?'You did it!|शाबाश!|¡Lo lograste!':'Let’s take another look|फिर से समझें|Vamos a repasar')+'</h2><p>'+t(l[7])+'</p><b>'+t('Correct answer|सही उत्तर|Respuesta correcta')+' · '+t(q[1][q[2]])+'</b>'+report(entry)+btn(t('Try again|फिर कोशिश करो|Repetir'),customLesson?'restartCustom':'start'+id,'option')+' '+(customLesson||typeof Planner==='undefined'||!Planner.startForLesson?'':btn(t('5-question grasp check|5 प्रश्नों की समझ जाँच|Evaluación de 5 preguntas'),'grasp','option')+' ')+btn(t(labels[0]),'nav0')}
return '<div class="steps">'+steps.map((s,i)=>'<span class="'+(i===step?'current':'')+'">'+(i+1)+' '+t(s)+'</span>').join('')+'</div><section class="panel">'+body+'</section>'
}
function render(){
Reality.stop()
document.documentElement.lang=['en','hi','es'][lang]
if(typeof Classes!=='undefined'&&Classes.enabled&&!Classes.who()&&!guestMode){
 document.getElementById('aiFabWrap')?.remove()
 root.innerHTML=`<div class="auth-shell"><header class="auth-top"><div class="brand">${logo}MindTrace</div><div class="controls"><label class="language">${icon('globe')}<select data-lang="1" aria-label="${t('Language|भाषा|Idioma')}">${['English','हिन्दी','Español'].map((s,i)=>'<option '+(lang===i?'selected':'')+' value="'+i+'">'+s+'</option>').join('')}</select>${icon('down')}</label></div></header><div id="classes"></div></div>`
 Classes.mount()
 return
}
const teacherView=isTeacherRole()
const navLabels=[...labels,Reality.title,'Practice|अभ्यास|Práctica',Classes.title]
const teacherNav=[[0,'Teacher Hub|शिक्षक केंद्र|Panel docente','home'],[1,'Lesson & PDF Prep|पाठ और PDF तैयारी|Preparar PDF','book'],[5,Reality.title,'star'],[7,Classes.title,'classroom']]
const count=lessons.filter((_,i)=>done(i)).length
const headerTitle=page===8?'<strong>'+t('Profile|प्रोफ़ाइल|Perfil')+'</strong>':page===4?btn(icon('back')+t(activeLesson()[1]),step>0&&step<4?'back':'nav1','back'):'<strong>'+t(teacherView?(teacherNav.find(([i])=>i===page)?.[1]||Classes.title):navLabels[page>4?page-1:page])+'</strong>'
const whoUser=typeof Classes!=='undefined'&&Classes.who?.()
const profileLabel=whoUser?.name?escText(whoUser.name):t('Profile|प्रोफ़ाइल|Perfil')
const profileBtn=`<button type="button" class="listen profile-btn${page===8?' active':''}" data-action="nav8" aria-label="${t('Profile|प्रोफ़ाइल|Perfil')}" title="${profileLabel}">${icon('user')}<span class="profile-label">${profileLabel}</span></button>`
const navHtml=teacherView?teacherNav.map(([i,l,ic])=>btn(icon(ic)+'<span>'+t(l)+'</span>','nav'+i,page===i?'selected':'')).join(''):navLabels.map((l,j)=>{const i=j>=4?j+1:j;return btn(icon(['home','book','map','chart','star','check','classroom'][j])+'<span>'+t(l)+'</span>','nav'+i,page===i||page===4&&i===1?'selected':'')}).join('')
const goalHtml=teacherView?'':`<div class="goal">${icon('star')} <b>${t('Lesson goal|पाठ का लक्ष्य|Meta de lecciones')}</b><progress max="${lessons.length}" value="${count}"></progress>${count} / ${lessons.length} ${t(completed)}</div>`
root.innerHTML=`<aside><div class="brand">${logo}MindTrace</div><nav>${navHtml}</nav>${goalHtml}</aside>
<main><header>${headerTitle}<div class="controls">${page===4&&window.speechSynthesis?btn(icon('sound')+'<span>'+t('Listen|सुनो|Escuchar')+'</span>','listen','listen'):''}<label class="language">${icon('globe')}<select data-lang="1" aria-label="${t('Language|भाषा|Idioma')}">${['English','हिन्दी','Español'].map((s,i)=>'<option '+(lang===i?'selected':'')+' value="'+i+'">'+s+'</option>').join('')}</select>${icon('down')}</label>${profileBtn}</div></header>${page===8?profileView():page===7?'<div id="classes"></div>':page===6?'<div id="planner"></div>':page===5?Reality.workspace():page===4?lesson():trackPicker()+dashboard()}</main>`
root.querySelectorAll('.choices button').forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('active')))
mountStudio()
mountTopicStudio()
if(typeof document.querySelector==="function")document.querySelector("nav .selected")?.setAttribute("aria-current","page")
Reality.mount()
if(page===2)root.querySelector('main header')?.insertAdjacentHTML?.('afterend','<div id="planner"></div>')
if(typeof document.querySelector==='function'){
 root.querySelectorAll('nav button').forEach(button=>button.title=button.textContent.trim())
 if(page===0&&Classes.who())root.querySelector('.hero').insertAdjacentHTML('beforebegin',Classes.summary())
 if(Classes.who())root.querySelector('aside').insertAdjacentHTML('beforeend',btn(t('Sign out|साइन आउट|Salir'),'signout','endSession'))
 else if(Classes.enabled)root.querySelector('aside').insertAdjacentHTML('beforeend',btn(t('Sign in|साइन इन|Iniciar sesión'),'signin','endSession')+btn(t('End session|सत्र समाप्त करें|Finalizar sesión'),'endSession','endSession'))
 if(page===6||page===2)Planner.bind()
 if(page===1){Library.mount();Study.mount();Study.shelf()}
 Classes.mount()
 mountFloatingAI()
}
if(page===2)root.querySelector('main').insertAdjacentHTML?.('beforeend',Reality.review())
if(isClassroom&&!Classes.enabled)root.querySelector('aside').insertAdjacentHTML('beforeend',btn(t('End session|सत्र समाप्त करें|Finalizar sesión'),'endSession','endSession'))
if(page===3){
  if(Classes.who()){
    root.querySelector('[data-action=clear]')?.remove()
    root.querySelector('.panel').insertAdjacentHTML('afterbegin','<p>Account history · Manage saved practice under Classes → Account.</p>')
    return
  }
  root.querySelector('.panel')?.insertAdjacentHTML?.('afterbegin',
    '<p class="device">'+t('Progress on this device · Clear it before sharing this device.|इस डिवाइस की प्रगति · डिवाइस साझा करने से पहले इसे मिटाएँ।|Progreso en este dispositivo · Bórralo antes de compartir el dispositivo.')+'</p>')
}
}
root.onchange=e=>{
 if(e.target.id==='pdf')readLibrary(e.target.files[0])
 const isLangSelect=e.target.tagName==='SELECT'&&(e.target.dataset?.lang==='1'||(typeof e.target.closest==='function'?Boolean(e.target.closest('.language')):!e.target.id&&!e.target.name))
 if(isLangSelect){
   stopVoice()
   window.speechSynthesis?.cancel()
   lang=+e.target.value
   try{progressStore().mtLanguage=lang}catch{}
   render()
 }
}
root.oninput=e=>{if(e.target.type==='range'){value=+e.target.value;document.querySelector('#lab').innerHTML=lab()}}
root.onclick=e=>{
const b=e.target.closest('button')
if(!b||!b.dataset.action)return
const action=b.dataset.action, n=+action.slice(-1)
if(action.startsWith('topicStart-')){if(openTeacherTopic(+action.slice(11))){render();window.scrollTo(0,0)}return}
window.speechSynthesis?.cancel()
stopVoice()
if(action.startsWith('lab')){
 Reality.setup(Number(action.slice(3)),page)
 page=5
 render()
 window.scrollTo(0,0)
 return
}
if(page===5)Reality.clear()
switch(action.replace(/\d$/,'')){
case 'guest':guestMode=true;try{sessionStorage.mtGuest='1'}catch{}page=0;break
case 'signin':clearAssistant();guestMode=false;page=0;break
case 'restartCustom':page=4;step=0;value=50;pick=confidence=teaching=transfer=-1;customEntry=null;break
case 'signout':clearAssistant();guestMode=false;try{sessionStorage.removeItem('mtGuest')}catch{}Classes.logout();return
case 'endSession':
 if(confirm(t('Clear both tracks and notes for this tab?|दोनों स्तरों की प्रगति और नोट्स हटाएँ?|¿Borrar ambos niveles y las notas de esta pestaña?'))){
   clearAssistant()
   try{for(const key of ['mtCollegeHistory','mtHistory','mtTrack','mtLanguage','mtGuestPractice','mtNotes:guest','mtGuest'])sessionStorage.removeItem(key)}catch{}
   location.reload()
 }
 return
case 'track':switchTrack(n===1);break
case 'forget':Study.setFile(null);pages=[];checks.clear();fileMessage='';break
case 'quiz':checks.set(Math.floor(n/3),n%3===0);render();return
case 'mic':recordVoice();return
case 'explain':answerNova(document.getElementById('reply').value);return
case 'listen':{const u=new SpeechSynthesisUtterance(document.querySelector('.panel').innerText);u.lang=['en-US','hi-IN','es-ES'][lang];speechSynthesis.speak(u);return}
case 'clear':if(confirm(t('Clear this track’s progress on this device?|इस डिवाइस की इस स्तर की प्रगति मिटाएँ?|¿Borrar el progreso de este nivel en este dispositivo?'))){historyLog=[];save()}break
case 'resume':page=4;break
case 'grasp':page=6;if(typeof Planner!=='undefined'&&Planner.startForLesson)Planner.startForLesson(basic,id);break
case 'nav':page=n;break
case 'start':customLesson=null;customEntry=null;page=4;id=n;step=0;value=(basic?[50,4,8,50,45,3]:[50,30,40,120,200,50])[id];pick=confidence=teaching=transfer=-1;transferVariant=historyLog.filter(h=>h.id===id).length;break
case 'pick':pick=n;break
case 'cert':confidence=n;break
case 'teach':teaching=n;break
case 'test':transfer=n;break
case 'back':step--;break
case 'next':step++;if(step===4){if(customLesson){customEntry={id:0,pick,confidence,transfer,variant:0,pass:transfer===transferItem()[2]}}else{historyLog.push({id,pick,confidence,transfer,variant:transferVariant%2,pass:transfer===transferItem()[2]});save();Planner.lessonRecord(historyLog.at(-1))}}break
}
render()
if(/^(pick|cert|teach|test)/.test(action))root.querySelector('[data-action="'+action+'"]').focus({preventScroll:true})
else window.scrollTo(0,0)
}
let fabOpen=false,fabChat=[],fabBusy=false
let assistantGeneration=0
function clearAssistant(){
 assistantGeneration++
 fabOpen=false
 fabBusy=false
 fabChat=[]
 geminiKey=''
 useGemini=false
 try{sessionStorage.removeItem('mtGeminiKey');sessionStorage.removeItem('mtAssistantOwner')}catch{}
 document.getElementById('aiFabWrap')?.remove()
}
function mountFloatingAI(){
 if(typeof document.createElement!=='function'||!document.body)return
 document.getElementById('aiFabWrap')?.remove()
 if(isClassroom&&!Classes.enabled)return
 const host=document.createElement('div')
 host.id='aiFabWrap'
 host.className='ai-fab-wrap'
 const pageCtx=page===4?t(activeLesson()[1]):[t('Home|होम|Inicio'),t('PDF Study|PDF अध्ययन|Estudio PDF'),t('Knowledge Map|ज्ञान मानचित्र|Mapa mental'),t('Progress|प्रगति|Progreso'),'',t('Reality Lab|प्रयोगशाला|Laboratorio'),t('Practice|अभ्यास|Práctica'),t('Classes|कक्षाएँ|Clases'),t('Profile|प्रोफ़ाइल|Perfil')][page]||'MindTrace'
 const teacherMode=isTeacherRole()
 const chips=teacherMode?[t('Suggest a live demo idea|लाइव प्रयोग सुझाव दें|Sugiere una demo en vivo'),t('Common misconception here|यहाँ सामान्य भ्रांति क्या है|Error común aquí')]:[t('Give me a hint|एक संकेत दें|Dame una pista'),t('Explain this simply|सरल शब्दों में समझाएँ|Explícalo simple')]
 let hasKey=false
 try{hasKey=Boolean(sessionStorage.mtGeminiKey)}catch{}
 const ready=typeof Classes!=='undefined'&&Classes.aiReady()
 host.innerHTML=`${fabOpen?`<dialog id="aiFabPanel" class="ai-fab-panel" aria-label="Gemini Assistant">
   <div class="ai-fab-head"><div><strong>✦ Gemini AI</strong><small>${escapeText(page===4?pageCtx:t('Ask about any topic|किसी भी विषय के बारे में पूछें|Pregunta sobre cualquier tema'))}</small></div><div class="toolbar ai-fab-actions">${fabChat.length?'<button type="button" class="pill" id="aiFabClear">'+t('Clear|साफ़ करें|Limpiar')+'</button>':''}<button type="button" class="pill" id="aiFabClose" aria-label="${t('Close|बंद करें|Cerrar')}">×</button></div></div>
   <div class="toolbar ai-fab-chips">${chips.map(c=>'<button type="button" class="pill" data-chip>'+escapeText(c)+'</button>').join('')}</div>
   <div class="ai-fab-log" role="log" aria-live="polite">${fabChat.length?fabChat.map(([w,m])=>'<div class="ai-msg '+(w==='user'?'user':'bot')+'"><b>'+t(w==='user'?'You|आप|Tú':'Gemini|Gemini|Gemini')+'</b><p>'+escapeText(m)+'</p></div>').join(''):'<p class="ai-fab-empty">'+t(teacherMode?'Ask Gemini for teaching tips, class activities, or misconception checks.|शिक्षण सुझाव, कक्षा गतिविधि या भ्रांति जाँच के लिए पूछें।|Pide consejos docentes, actividades o preguntas.':'Ask Gemini about any topic for a clear explanation, hint, or check question.|किसी भी विषय की सरल व्याख्या, संकेत या प्रश्न के लिए पूछें।|Pregunta sobre cualquier tema para una explicación o pista.')+'</p>'}</div>
   ${ready||hasKey?'':'<input id="fabKey" type="password" placeholder="'+t('Gemini API key (session only)|Gemini API कुंजी (सत्र)|Clave API de Gemini')+'">'}
   <form id="aiFabForm" class="ai-fab-form"><input id="fabInput" required maxlength="400" placeholder="${t('Ask Gemini anything…|Gemini से कुछ भी पूछें…|Pregunta lo que quieras a Gemini…')}"><button class="solid" type="submit" ${fabBusy?'disabled':''}>${t('Send|भेजो|Enviar')}</button></form>
 </dialog>`:''}<button type="button" id="aiFabBtn" class="ai-fab" aria-expanded="${fabOpen}">${fabOpen?'× '+t('Close|बंद करें|Cerrar'):'✦ '+t('Ask Gemini|Gemini से पूछें|Preguntar a Gemini')}</button>`
 root.querySelector('main header').append(host)
 for(const input of host.querySelectorAll('input'))input.setAttribute('aria-label',input.placeholder)
 function toggle(){
  fabOpen=!fabOpen
  mountFloatingAI()
  document.getElementById(fabOpen?'fabInput':'aiFabBtn')?.focus()
 }
 host.onkeydown=e=>{
  if(fabOpen&&e.key==='Escape'&&!e.defaultPrevented){e.preventDefault();toggle()}
 }
 async function sendFab(text){
  const msg=text.trim()
  if(!msg||fabBusy)return
  let key=document.getElementById('fabKey')?.value.trim()||''
  try{if(key)sessionStorage.mtGeminiKey=key;else key=sessionStorage.mtGeminiKey||''}catch{}
  const prior=fabChat.map(([w,m])=>(w==='user'?'User: ':'Gemini: ')+m).join('\n').slice(-1400)
  fabChat.push(['user',msg])
  const generation=assistantGeneration
  fabBusy=true
  mountFloatingAI()
  document.getElementById('fabInput')?.focus()
  try{
   let reply
   const activeTopic=page===4?t(activeLesson()[1]):''
   if(ready){
    reply=await Classes.ask({mode:'chat',page:pageCtx,lesson:activeTopic,basic,text:msg,prior})
   }else{
    if(!key)throw Error(t('Sign in or enter a Gemini API key first.|पहले साइन इन करें या Gemini API कुंजी दर्ज करें।|Inicia sesión o ingresa una clave de Gemini.'))
    const language=['English','Hindi','Spanish'][lang]||'English'
    const sys=teacherMode
      ?'Help the instructor teach clearly with concrete examples, misconceptions, and class questions. Treat "screen" strictly as UI location, never as the study topic.'
      :'Be a clear, helpful Socratic tutor: explain the actual topic the student asked about with a concrete mini-example, then ask one short guiding question. Only treat "lesson" as the active topic when non-empty; never assume "screen" (like Home or Profile) is the topic being studied.'
    const res=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',{
     method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},
     body:JSON.stringify({systemInstruction:{parts:[{text:sys+' Use plain text in '+language+' under 180 words.'}]},contents:[{role:'user',parts:[{text:JSON.stringify({screen:pageCtx,lesson:activeTopic,track:basic?'Foundations':'College',message:msg,prior})}]}],generationConfig:{maxOutputTokens:500}})
    })
    if(!res.ok)throw Error('Gemini HTTP '+res.status)
    reply=(await res.json())?.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('').trim()||'No reply'
   }
   if(generation!==assistantGeneration)return
   fabChat.push(['bot',reply])
   fabChat=fabChat.slice(-6)
  }catch(e){if(generation===assistantGeneration)fabChat.push(['bot',e.message])}
  finally{
    if(generation===assistantGeneration){
     fabBusy=false
     const input=document.getElementById('fabInput')
     const focused=input&&document.activeElement===input
     mountFloatingAI()
     const next=document.getElementById('fabInput')
     if(input&&next)next.value=input.value
     if(focused)next?.focus()
    }
   }
 }
 document.getElementById('aiFabBtn').onclick=toggle
 const panel=host.querySelector('dialog')
 if(panel){
  panel.showModal()
  panel.oncancel=e=>{e.preventDefault();toggle()}
  const log=panel.querySelector('.ai-fab-log')
  if(fabBusy)log.insertAdjacentHTML('beforeend','<p>'+t('Thinking…|सोच रहा हूँ…|Pensando…')+'</p>')
  const latest=log.lastElementChild
  if(latest)log.scrollTop=Math.min(log.scrollHeight-log.clientHeight,latest.getBoundingClientRect().top-log.getBoundingClientRect().top-12)
 }
 const closeBtn=document.getElementById('aiFabClose')
 if(closeBtn)closeBtn.onclick=toggle
 const clearBtn=document.getElementById('aiFabClear')
 if(clearBtn)clearBtn.onclick=()=>{fabChat=[];mountFloatingAI();document.getElementById('fabInput')?.focus()}
 host.querySelectorAll('[data-chip]').forEach(b=>b.onclick=()=>sendFab(b.textContent))
 const form=document.getElementById('aiFabForm')
 if(form)form.onsubmit=e=>{e.preventDefault();sendFab(document.getElementById('fabInput').value)}
}
function save(){if(!Classes.who())try{progressStore()[historyKey()]=JSON.stringify(historyLog)}catch{}}
Reality.fromLink()
if(Classes.enabled){
 const entryUrl=new URL(location.href)
 if(entryUrl.searchParams.get('workspace')==='classes'){
   entryUrl.searchParams.delete('workspace')
   history.replaceState(history.state,'',entryUrl)
 }
 Classes.init().then(render)
}else render()
