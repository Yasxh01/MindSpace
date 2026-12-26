const root=document.getElementById('app')
const isClassroom=!!document.querySelector?.('meta[name="mindtrace-mode"]')
function progressStore(){return isClassroom?sessionStorage:localStorage}
let lang=0, historyLog=[],page=0,id=0,step=0,pick=-1,confidence=-1,teaching=-1,transfer=-1,value=0,transferVariant=0
let basic=false
try{lang=Number(progressStore().mtLanguage)||0;basic=progressStore().mtTrack==='foundations'}catch{}
const historyKey=()=>basic?'mtHistory':'mtCollegeHistory'
const trackHistory=[[],[]]
for(const [i,key] of ['mtCollegeHistory','mtHistory'].entries()){
 try{const rows=JSON.parse(progressStore()[key]||'[]');if(Array.isArray(rows))trackHistory[i]=rows}catch{}
}
historyLog=trackHistory[Number(basic)]
const t=s=>s.split('|')[lang]??s
const labels=['Home|होम|Inicio','My lessons|मेरे पाठ|Lecciones','Mind map|ज्ञान मानचित्र|Mapa mental','Progress|प्रगति|Progreso']
const collegeLessons=[
[
'Calculus|कलन|Cálculo','Instantaneous change|तात्कालिक परिवर्तन|Cambio instantáneo',
'Compare the tangent and the secant.|स्पर्शरेखा और छेदक की तुलना करें।|Compara la tangente y la secante.',
'For f(x) = x², what is the instantaneous rate at x = 3?|f(x) = x² में x = 3 पर तात्कालिक दर क्या है?|Para f(x) = x², ¿cuál es la tasa instantánea en x = 3?',
['9','6'],1,'Derivative|अवकलज|Derivada',
'The height is x². The secant slope is ((x+h)² − x²)/h = 2x + h. As h approaches zero, the slope approaches 2x.|ऊँचाई x² है। छेदक का ढाल ((x+h)² − x²)/h = 2x + h है। h के शून्य की ओर जाने पर ढाल 2x के पास आता है।|La altura es x². La pendiente secante es ((x+h)² − x²)/h = 2x + h. Cuando h tiende a cero, la pendiente tiende a 2x.',
'Vary h at x = 3.|x = 3 पर h बदलें।|Cambia h con x = 3.',
['Use the height x².|ऊँचाई x² लें।|Usa la altura x².','Take the limit of the secant slope.|छेदक के ढाल की सीमा लें।|Calcula el límite de la pendiente secante.'],
'At x = −1 the height is positive. Is the curve rising?|x = −1 पर ऊँचाई धनात्मक है। क्या वक्र बढ़ रहा है?|En x = −1 la altura es positiva. ¿La curva sube?',
'The slope can be negative even at positive heights.|धनात्मक ऊँचाई पर भी ढाल ऋणात्मक हो सकता है।|La pendiente puede ser negativa con altura positiva.',
'Position s(t) = t² metres. What is the velocity at 5 seconds?|स्थिति s(t) = t² मीटर है। 5 सेकंड पर वेग क्या है?|Posición s(t) = t² metros. ¿Velocidad a los 5 segundos?',
['10 m/s','25 m/s'],0
],[
'Algorithms|एल्गोरिदम|Algoritmos','Binary search|बाइनरी सर्च|Búsqueda binaria',
'Trace how a search space shrinks.|देखें खोज क्षेत्र कैसे घटता है।|Explora cómo se reduce la búsqueda.',
'For a sorted array, doubling n from 15 to 30 changes worst-case binary search probes from 4 to…|क्रमबद्ध ऐरे में n को 15 से 30 करने पर बाइनरी सर्च की अधिकतम जाँच 4 से कितनी होगी?|En una lista ordenada, si n pasa de 15 a 30, el máximo de consultas binarias pasa de 4 a…',
['5','8'],0,'Logarithmic growth|लघुगणकीय वृद्धि|Crecimiento logarítmico',
'Each midpoint probe discards at least half of the remaining sorted array. For n ≥ 1 the maximum is ⌊log₂ n⌋ + 1 probes.|हर मध्य जाँच से बचे हुए क्रमबद्ध ऐरे का कम से कम आधा भाग हटता है। n ≥ 1 के लिए अधिकतम ⌊log₂ n⌋ + 1 जाँच हैं।|Cada consulta central descarta al menos la mitad de la lista ordenada restante. Para n ≥ 1 el máximo es ⌊log₂ n⌋ + 1.',
'Change the array size.|ऐरे का आकार बदलें।|Cambia el tamaño de la lista.',
['Halving the range gives logarithmic growth.|क्षेत्र आधा करने से लघुगणकीय वृद्धि होती है।|Reducir a la mitad produce crecimiento logarítmico.','Twice the data always means twice the probes.|दोगुने डेटा में जाँच हमेशा दोगुनी होती है।|El doble de datos siempre duplica las consultas.'],
'How many candidates survive one midpoint probe?|एक मध्य जाँच के बाद कितने विकल्प बचते हैं?|¿Cuántos candidatos quedan tras una consulta central?',
'Doubling the input adds one worst-case probe.|इनपुट दोगुना करने पर अधिकतम एक जाँच और लगती है।|Duplicar la entrada añade una consulta al máximo.',
'At most how many probes for 1,023 sorted keys?|1,023 क्रमबद्ध कुंजियों के लिए अधिकतम कितनी जाँच होंगी?|¿Máximo de consultas para 1023 claves ordenadas?',
['20','10'],1
],[
'Statistics|सांख्यिकी|Estadística','Conditional probability|सशर्त प्रायिकता|Probabilidad condicional',
'Choose the right reference group.|सही संदर्भ समूह चुनें।|Elige el grupo de referencia.',
'Of 100 students, 40 code and 12 both code and tutor. What is P(tutor given coder)?|100 छात्रों में 40 कोडिंग करते हैं और 12 कोडिंग व शिक्षण दोनों। कोडिंग करने वालों में शिक्षक कितने प्रतिशत हैं?|De 100 estudiantes, 40 programan y 12 programan y dan tutorías. ¿Qué porcentaje de quienes programan da tutorías?',
['12%','30%'],1,'Reference group|संदर्भ समूह|Grupo de referencia',
'P(A given B) = P(A ∩ B) / P(B) for P(B) > 0. Restrict the denominator to B. Here 12 of 40 gives 30%.|P(B) > 0 पर P(A given B) = P(A ∩ B) / P(B)। हर में केवल B समूह लें। यहाँ 40 में से 12 यानी 30%।|P(A dado B) = P(A ∩ B) / P(B) si P(B) > 0. Limita el denominador a B. Aquí 12 de 40 da 30%.',
'Vary the number of coders. Keep the overlap at 12.|कोडिंग करने वालों की संख्या बदलें। दोनों करने वाले 12 ही रखें।|Cambia el número de programadores. Mantén 12 en común.',
['Divide by the whole population.|कुल संख्या से भाग दें।|Divide por la población total.','Divide the overlap by the given group size.|दोनों में शामिल संख्या को दिए समूह की संख्या से भाग दें।|Divide la intersección por el tamaño del grupo dado.'],
'Should students outside the given group count?|क्या दिए समूह से बाहर के छात्रों को गिनें?|¿Cuentan quienes están fuera del grupo dado?',
'The condition sets the denominator.|शर्त हर तय करती है।|La condición determina el denominador.',
'Of 200 files, 50 are PDFs and 10 are encrypted PDFs. What fraction of PDFs are encrypted?|200 फ़ाइलों में 50 PDF हैं जिनमें 10 एन्क्रिप्टेड हैं। कितने प्रतिशत PDF एन्क्रिप्टेड हैं?|De 200 archivos, 50 son PDF y 10 son PDF cifrados. ¿Qué porcentaje de los PDF está cifrado?',
['20%','5%'],0
]]
const collegeTransfers=[
 ['Area A(r) = r² cm². What is the instantaneous rate of change at r = 4 cm?|क्षेत्रफल A(r) = r² सेमी² है। r = 4 सेमी पर तात्कालिक परिवर्तन दर क्या है?|Área A(r) = r² cm². ¿Cuál es la tasa instantánea en r = 4 cm?',
  ['8 cm²/cm','16 cm²/cm'],0],
 ['Doubling a sorted dictionary from 500 to 1,000 entries changes worst-case binary search checks by…|क्रमबद्ध शब्दकोश को 500 से 1,000 करने पर बाइनरी सर्च की अधिकतम जाँच में क्या अंतर आएगा?|Duplicar un diccionario ordenado de 500 a 1000 entradas cambia el máximo de consultas binarias en…',
  ['Twice as many|दोगुनी|El doble','1 more check|1 अतिरिक्त जाँच|1 consulta más'],1],
 ['Of 80 applicants, 20 have portfolios and 5 of those have internships. What is P(internship given portfolio)?|80 आवेदकों में 20 के पास पोर्टफोलियो है और उनमें से 5 के पास इंटर्नशिप। पोर्टफोलियो वालों में इंटर्नशिप की प्रायिकता क्या है?|De 80 aspirantes, 20 tienen portafolio y 5 de ellos tienen prácticas. ¿Cuál es P(prácticas dado portafolio)?',
  ['25%','6.25%'],0]
]
function transferItem(){
 if(transferVariant%2===1)return basic?foundations.transfers[id]:collegeTransfers[id]
 const l=lessons[id]
 return [l[12],l[13],l[14]]
}
let lessons=basic?foundations.lessons:collegeLessons
function switchTrack(isBasic){
 if(basic===isBasic)return
 trackHistory[Number(basic)]=historyLog
 basic=isBasic
 lessons=basic?foundations.lessons:collegeLessons
 historyLog=trackHistory[Number(basic)]
 checks.clear()
 pages=[]
 fileMessage=''
 try{progressStore().mtTrack=basic?'foundations':'college'}catch{}
}
function trackPicker(){
 return '<div class="tracks">'+['College|कॉलेज|Universidad','Foundations|बुनियादी पाठ|Fundamentos'].map((name,i)=>
 '<button data-action="track'+i+'" aria-pressed="'+(Number(basic)===i)+'">'+t(name)+'</button>').join('')+'</div>'
}
const done=i=>historyLog.some(h=>h.id===i&&h.pass)
const btn=(txt,action,cls='primary')=>`<button class="${cls}" data-action="${action}">${txt}</button>`
const next=()=>btn(t('Next|आगे|Siguiente')+icon('arrow'),'next')
const steps=['Predict|अनुमान|Predice','Explore|खोजो|Explora','Teach Nova|नोवा को सिखाओ|Enseña a Nova','Try it|आजमाओ|Practica','Review|समीक्षा|Repasa']
const completed='Completed|पूरा हुआ|Completado'
function experiment(l){
 const [min,max]=basic?[[0,100],[0,5],[2,8]][id]:[[1,200],[1,1024],[12,100]][id]
 return '<h2>'+t(l[6])+'</h2><p>'+t(l[7])+'</p><div id="lab" aria-live="polite">'+lab()+'</div><label>'+t(l[8])+'<input type="range" min="'+min+'" max="'+max+'" value="'+value+'"></label>'
}
function collegeVisual(isRight){
 if(id===0){
  const x2=3+value/100,px=x=>20+(x-1.5)*46,py=y=>108-y*3.6
  const path='M '+[1.5,2,2.5,3,3.5,4,4.5,5].map(x=>px(x).toFixed(1)+' '+py(x*x).toFixed(1)).join(' L ')
  const xA=px(3),yA=py(9),xB=px(x2),yB=py(x2*x2)
  const line=isRight?`<line x1="${xA}" y1="${yA}" x2="${xB}" y2="${yB}" stroke="#5236c9" stroke-width="3"/><circle cx="${xB}" cy="${yB}" r="4.5" fill="#f47b39"/>`:`<line x1="20" y1="${yA}" x2="190" y2="${yA}" stroke="#ef843d" stroke-width="3" stroke-dasharray="5 4"/>`
  return svg('210 120',`<path d="M20 108H190" stroke="#d4cdef" stroke-width="2"/><path d="${path}" fill="none" stroke="#6eb99f" stroke-width="3"/>${line}<circle cx="${xA}" cy="${yA}" r="5" fill="#5236c9"/>`)
 }
 if(id===1){
  const probes=Math.floor(Math.log2(value))+1
  const bars=isRight?Array.from({length:Math.min(probes,6)},(_,j)=>`<rect x="20" y="${12+j*16}" width="${Math.max(8,170/(2**j)).toFixed(1)}" height="11" rx="4" fill="#5236c9" opacity="${(1-j*0.12).toFixed(2)}"/>`).join(''):`<rect x="20" y="48" width="${Math.max(12,170*value/1024).toFixed(1)}" height="20" rx="6" fill="#ef843d"/>`
  return svg('210 120',`<rect x="20" y="10" width="170" height="98" rx="8" fill="#f5f3ff"/>${bars}`)
 }
 const bW=Math.max(20,170*value/100),oW=170*12/100
 return svg('210 120',`<rect x="20" y="24" width="170" height="28" rx="6" fill="#e6e3f5"/><rect x="20" y="62" width="${bW.toFixed(1)}" height="28" rx="6" fill="#9783ef"/><rect x="20" y="${isRight?62:24}" width="${oW.toFixed(1)}" height="28" rx="6" fill="#ef843d"/>`)
}
function lab(){
 if(basic)return (id===2?'<b class="slice">1/'+value+'</b>':'')+foundations.lab()
 const h=value/100
 const probes=Math.floor(Math.log2(value))+1
 const percent=(1200/value).toFixed(1)+'%'
 const data=[
   ['h = '+h.toFixed(2),'f(3) = 9','f′(3) = 6','Δf / h = '+(6+h).toFixed(2)],
   ['n = '+value,'4 × n / 15 ≈ '+(4*value/15).toFixed(1),'⌊log₂ n⌋ + 1 = '+probes,
     Array.from({length:probes},(_,j)=>Math.floor(value/(2**j))).join(' → ')],
   ['B = '+value,'12 / 100 = 12%','12 / '+value+' = '+percent,'P(A ∩ B) = 12%']
 ][id]
 const [parameter,wrong,right,working]=data
 const isRight=pick===lessons[id][5]
 const first=isRight?right:wrong
 return '<div><b>'+t('Your rule|आपका नियम|Tu regla')+'</b><div class="visual">'+collegeVisual(isRight)+'</div><p>'+parameter+'</p><strong>'+first+'</strong></div><div><b>'+t('Reference rule|संदर्भ नियम|Regla de referencia')+'</b><div class="visual">'+collegeVisual(true)+'</div><p>'+working+'</p><strong>'+right+'</strong></div>'
}
function cards(){return '<div class="cards">'+lessons.map((l,i)=>`<button class="card theme${i}" data-action="start${i}">${basic?foundations.scene(i):scene(i)}<span class="copy"><small>${t(l[0])}</small><strong>${t(l[1])}</strong><span>${t(l[2])}</span><b>${done(i)?icon('check')+t(completed):t('Start lesson|पाठ शुरू करो|Empezar')+icon('arrow')}</b></span></button>`).join('')+'</div>'}
function dashboard(){
const focus=lessons.findIndex((_,i)=>!done(i))
if(page===0)return `<section class="hero"><div><small>✦ &nbsp;${t(basic?'Hi, I’m Nova!|नमस्ते, मैं नोवा हूँ!|¡Hola, soy Nova!':'College edition|कॉलेज संस्करण|Universidad')}</small><h1>${t(basic?'Let’s learn together!|चलो साथ सीखें!|¡Aprendamos juntos!':'Test your reasoning|अपना तर्क परखें|Pon a prueba tu razonamiento')}</h1><p>${t(basic?'Make a guess, try an experiment, then teach me what you discovered.|अनुमान लगाओ, प्रयोग करो और जो सीखा वह मुझे सिखाओ।|Haz una predicción, experimenta y enséñame lo que descubriste.':'Predict a result, explore the mathematics and defend your reasoning with Nova.|पूर्वानुमान लगाएँ, गणित समझें और नोवा के साथ अपना तर्क जाँचें।|Predice, explora las matemáticas y explica tu razonamiento con Nova.')}</p>${btn(t(focus<0?'Practice again|फिर अभ्यास करो|Practica de nuevo':'Start learning|सीखना शुरू करो|Empezar a aprender')+icon('arrow'),'start'+Math.max(focus,0))}${btn(icon('book')+t('Study a PDF|PDF पढ़ें|Estudiar un PDF'),'nav1','hero-pdf')}</div>${basic?foundations.nova:nova}</section>
<h2>${t('Study modules|अध्ययन मॉड्यूल|Módulos')}</h2>${cards()}`
if(page===1)return library()+cards()
if(page===2)return twin()
return `<section class="panel"><h2>${lessons.filter((_,i)=>done(i)).length} / 3 · ${t(completed)}</h2>${historyLog.length?historyLog.slice().reverse().map(h=>'<article><strong>'+t(lessons[h.id][1])+'</strong>'+report(h)+'</article>').join('')+btn(t('Clear progress|प्रगति मिटाओ|Borrar progreso'),'clear','option'):'<p>'+t('Finish a lesson to see your progress here.|अपनी प्रगति देखने के लिए एक पाठ पूरा करो।|Termina una lección para ver tu progreso.')+'</p>'+btn(t(labels[1]),'nav1')}</section>`
}
function report(h){
const l=lessons[h.id]
const choices=h.variant===1?(basic?foundations.transfers:collegeTransfers)[h.id][1]:l[13]
return '<p>'+t('First guess|पहला अनुमान|Predicción')+' · '+t(l[4][h.pick])+' ('+t(cert[h.confidence])+')</p><p>'+t('New question|नया सवाल|Nueva pregunta')+' · '+t(choices[h.transfer])+' — '+t(h.pass?completed:'Try again|फिर कोशिश करो|Inténtalo otra vez')+'</p>'
}
const cert=['Just guessing|बस अनुमान|Adivino','Pretty sure|लगभग यकीन|Creo que sí','Very sure|पूरा यकीन|Muy seguro']
function options(arr,action,selected){return '<div class="choices">'+arr.map((a,i)=>btn(t(a),action+i,'option '+(selected===i?'active':''))).join('')+'</div>'}
