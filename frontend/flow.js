let guestMode=false
try{guestMode=sessionStorage.mtGuest==='1'}catch{}
function lesson(){
const l=activeLesson(), taught=teaching===l[5]
let body=''
if(step===0)body='<h2>'+t(l[3])+'</h2>'+options(l[4],'pick',pick)+(pick<0?'':'<h3>'+t('How sure are you?|कितना यकीन है?|¿Qué tan seguro estás?')+'</h3>'+options(cert,'cert',confidence)+(confidence<0?'':next()))
if(step===1)body=experiment(l)+(customLesson?'':Reality.shortcut(id,pick!==l[5]))+next()
if(step===2)body=`<div class="talk">${basic?foundations.nova:nova}<h2>${t(teaching<0?'Which rule should I use?|मुझे कौन सा नियम अपनाना चाहिए?|¿Qué regla debo usar?':l[taught?11:10])}</h2></div>${options(l[9],'teach',teaching)}${taught?next():teaching>=0?'<p>'+t('Try a different rule.|दूसरा नियम आजमाओ।|Prueba otra regla.')+'</p>':''}`
if(step===3){const q=transferItem();body='<h2>'+t(q[0])+'</h2>'+options(q[1],'test',transfer)+(transfer<0?'':btn(t('Check answer|उत्तर जाँचो|Comprobar'),'next'))}
if(step===4){const q=transferItem(),entry=customLesson?customEntry:historyLog.at(-1);body='<h2>'+t(transfer===q[2]?'You did it!|शाबाश!|¡Lo lograste!':'Let’s take another look|फिर से समझें|Vamos a repasar')+'</h2><p>'+t(l[7])+'</p><b>'+t('Correct answer|सही उत्तर|Respuesta correcta')+' · '+t(q[1][q[2]])+'</b>'+report(entry)+btn(t('Try again|फिर कोशिश करो|Repetir'),customLesson?'restartCustom':'start'+id,'option')+' '+btn(t(labels[0]),'nav0')}
return '<div class="steps">'+steps.map((s,i)=>'<span class="'+(i===step?'current':'')+'">'+(i+1)+' '+t(s)+'</span>').join('')+'</div><section class="panel">'+body+'</section>'
}
function render(){
Reality.stop()
document.documentElement.lang=['en','hi','es'][lang]
if(typeof Classes!=='undefined'&&Classes.enabled&&!Classes.who()&&!guestMode){
 root.innerHTML=`<div class="auth-shell"><header class="auth-top"><div class="brand">${logo}MindTrace</div><div class="controls"><label class="language">${icon('globe')}<select aria-label="${t('Language|भाषा|Idioma')}">${['English','हिन्दी','Español'].map((s,i)=>'<option '+(lang===i?'selected':'')+' value="'+i+'">'+s+'</option>').join('')}</select>${icon('down')}</label></div></header><div id="classes"></div></div>`
 Classes.mount()
 return
}
const teacherView=isTeacherRole()
const navLabels=[...labels,Reality.title,'Practice|अभ्यास|Práctica',Classes.title]
const teacherNav=[[0,'Teacher Hub|शिक्षक केंद्र|Panel docente','home'],[1,'Lesson & PDF Prep|पाठ और PDF तैयारी|Preparar PDF','book'],[5,Reality.title,'star'],[7,Classes.title,'classroom']]
const count=lessons.filter((_,i)=>done(i)).length
const headerTitle=page===4?btn(icon('back')+t(activeLesson()[1]),step>0&&step<4?'back':'nav1','back'):'<strong>'+t(teacherView?(teacherNav.find(([i])=>i===page)?.[1]||Classes.title):navLabels[page>4?page-1:page])+'</strong>'
const navHtml=teacherView?teacherNav.map(([i,l,ic])=>btn(icon(ic)+'<span>'+t(l)+'</span>','nav'+i,page===i?'selected':'')).join(''):navLabels.map((l,j)=>{const i=j>=4?j+1:j;return btn(icon(['home','book','map','chart','star','check','classroom'][j])+'<span>'+t(l)+'</span>','nav'+i,page===i||page===4&&i===1?'selected':'')}).join('')
const goalHtml=teacherView?'':`<div class="goal">${icon('star')} <b>${t('Lesson goal|पाठ का लक्ष्य|Meta de lecciones')}</b><progress max="3" value="${count}"></progress>${count} / 3 ${t(completed)}</div>`
root.innerHTML=`<aside><div class="brand">${logo}MindTrace</div><nav>${navHtml}</nav>${goalHtml}</aside>
<main><header>${headerTitle}<div class="controls">${page===4&&window.speechSynthesis?btn(icon('sound')+'<span>'+t('Listen|सुनो|Escuchar')+'</span>','listen','listen'):''}<label class="language">${icon('globe')}<select aria-label="${t('Language|भाषा|Idioma')}">${['English','हिन्दी','Español'].map((s,i)=>'<option '+(lang===i?'selected':'')+' value="'+i+'">'+s+'</option>').join('')}</select>${icon('down')}</label></div></header>${page===7?'<div id="classes"></div>':page===6?'<div id="planner"></div>':page===5?Reality.workspace():page===4?lesson():trackPicker()+dashboard()}</main>`
root.querySelectorAll('.choices button').forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('active')))
mountStudio()
mountTopicStudio()
if(typeof document.querySelector==="function")document.querySelector("nav .selected")?.setAttribute("aria-current","page")
Reality.mount()
if(page===2)root.querySelector('main header')?.insertAdjacentHTML?.('afterend','<div id="planner"></div>')
if(typeof document.querySelector==='function'){
 if(page===0&&Classes.who())root.querySelector('.hero').insertAdjacentHTML('beforebegin',Classes.summary())
 if(Classes.who())root.querySelector('aside').insertAdjacentHTML('beforeend',btn(t('Sign out|साइन आउट|Salir'),'signout','endSession'))
 else if(Classes.enabled)root.querySelector('aside').insertAdjacentHTML('beforeend',btn(t('Sign in|साइन इन|Iniciar sesión'),'signin','endSession')+btn(t('End session|सत्र समाप्त करें|Finalizar sesión'),'endSession','endSession'))
 if(page===6||page===2)Planner.bind()
 if(page===1){Library.mount();Study.mount();Study.shelf()}
 Classes.mount()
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
 if(e.target.tagName==='SELECT'){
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
case 'signin':guestMode=false;try{sessionStorage.removeItem('mtGuest')}catch{}page=7;break
case 'restartCustom':page=4;step=0;value=50;pick=confidence=teaching=transfer=-1;customEntry=null;break
case 'signout':guestMode=false;try{sessionStorage.removeItem('mtGuest')}catch{}Classes.logout();return
case 'endSession':
 if(confirm(t('Clear both tracks and notes for this tab?|दोनों स्तरों की प्रगति और नोट्स हटाएँ?|¿Borrar ambos niveles y las notas de esta pestaña?'))){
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
case 'nav':page=n;break
case 'start':customLesson=null;customEntry=null;page=4;id=n;step=0;value=(basic?[50,4,8]:[50,30,40])[id];pick=confidence=teaching=transfer=-1;transferVariant=historyLog.filter(h=>h.id===id).length;break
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
function save(){if(!Classes.who())try{progressStore()[historyKey()]=JSON.stringify(historyLog)}catch{}}
Reality.fromLink()
if(Classes.enabled){
 if(location.search.includes('workspace=classes'))page=7
 Classes.init().then(render)
}else render()
