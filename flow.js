function lesson(){
const l=lessons[id], taught=teaching===l[5]
let body=''
if(step===0)body='<h2>'+t(l[3])+'</h2>'+options(l[4],'pick',pick)+(pick<0?'':'<h3>'+t('How sure are you?|कितना यकीन है?|¿Qué tan seguro estás?')+'</h3>'+options(cert,'cert',confidence)+(confidence<0?'':next()))
if(step===1)body=`<h2>${t(l[6])}</h2><p>${t(l[7])}</p><div id="lab">${lab()}</div><label>${t(l[8])} <output>${id===2?'1/'+value:''}</output><input type="range" min="${id===2?2:0}" max="${[100,5,8][id]}" value="${value}"></label>${next()}`
if(step===2)body=`<div class="talk">${nova}<h2>${t(teaching<0?'Which rule should I use?|मुझे कौन सा नियम अपनाना चाहिए?|¿Qué regla debo usar?':l[taught?11:10])}</h2></div>${options(l[9],'teach',teaching)}${taught?next():teaching>=0?'<p>'+t('Try a different rule.|दूसरा नियम आजमाओ।|Prueba otra regla.')+'</p>':''}`
if(step===3)body='<h2>'+t(l[12])+'</h2>'+options(l[13],'test',transfer)+(transfer<0?'':btn(t('Check answer|उत्तर जाँचो|Comprobar'),'next'))
if(step===4)body='<h2>'+t(transfer===l[14]?'You did it!|शाबाश!|¡Lo lograste!':'Let’s take another look|फिर से समझें|Vamos a repasar')+'</h2><p>'+t(l[7])+'</p><b>'+t('Correct answer|सही उत्तर|Respuesta correcta')+' · '+t(l[13][l[14]])+'</b>'+report(historyLog.at(-1))+btn(t('Try again|फिर कोशिश करो|Repetir'),'start'+id,'option')+' '+btn(t(labels[0]),'nav0')
return '<div class="steps">'+steps.map((s,i)=>'<span class="'+(i===step?'current':'')+'">'+(i+1)+' '+t(s)+'</span>').join('')+'</div><section class="panel">'+body+'</section>'
}
function render(){
document.documentElement.lang=['en','hi','es'][lang]
const count=lessons.filter((_,i)=>done(i)).length
root.innerHTML=`<aside><div class="brand">${logo}MindTrace</div><nav>${labels.map((l,i)=>btn(icon(['home','book','map','chart'][i])+'<span>'+t(l)+'</span>','nav'+i,page===i||page===4&&i===1?'selected':'')).join('')}</nav><div class="goal">${icon('star')} <b>${t('Lesson goal|पाठ का लक्ष्य|Meta de lecciones')}</b><progress max="3" value="${count}"></progress>${count} / 3 ${t(completed)}</div></aside>
<main><header>${page===4?btn(icon('back')+t(lessons[id][1]),step>0&&step<4?'back':'nav1','back'):'<strong>'+t(labels[page])+'</strong>'}<div class="controls">${page===4&&window.speechSynthesis?btn(icon('sound')+'<span>'+t('Listen|सुनो|Escuchar')+'</span>','listen','listen'):''}<label class="language">${icon('globe')}<select aria-label="${t('Language|भाषा|Idioma')}">${['English','हिन्दी','Español'].map((s,i)=>'<option '+(lang===i?'selected':'')+' value="'+i+'">'+s+'</option>').join('')}</select>${icon('down')}</label></div></header>${page===4?lesson():dashboard()}</main>`
root.querySelectorAll('.choices button').forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('active')))
}
root.onchange=e=>{if(e.target.tagName==='SELECT'){window.speechSynthesis?.cancel();lang=+e.target.value;try{localStorage.mtLanguage=lang}catch{}render()}}
root.oninput=e=>{if(e.target.type==='range'){value=+e.target.value;document.querySelector('#lab').innerHTML=lab();if(id===2)document.querySelector('output').textContent='1/'+value}}
root.onclick=e=>{
const b=e.target.closest('button')
if(!b)return
const action=b.dataset.action, n=+action.slice(-1)
window.speechSynthesis?.cancel()
switch(action.replace(/\d$/,'')){
case 'listen':{const u=new SpeechSynthesisUtterance(document.querySelector('.panel').innerText);u.lang=['en-US','hi-IN','es-ES'][lang];speechSynthesis.speak(u);return}
case 'clear':if(confirm(t('Clear all progress on this device?|इस डिवाइस की सारी प्रगति मिटाएँ?|¿Borrar todo el progreso en este dispositivo?'))){historyLog=[];save()}break
case 'nav':page=n;break
case 'start':page=4;id=n;step=0;value=[50,4,8][id];pick=confidence=teaching=transfer=-1;break
case 'pick':pick=n;break
case 'cert':confidence=n;break
case 'teach':teaching=n;break
case 'test':transfer=n;break
case 'back':step--;break
case 'next':step++;if(step===4){historyLog.push({id,pick,confidence,transfer,pass:transfer===lessons[id][14]});save()}break
}
render()
if(/^(pick|cert|teach|test)/.test(action))root.querySelector('[data-action="'+action+'"]').focus({preventScroll:true})
else window.scrollTo(0,0)
}
function save(){try{localStorage.mtHistory=JSON.stringify(historyLog)}catch{}}
render()
