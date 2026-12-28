const root=document.getElementById('app')
const isClassroom=!!document.querySelector?.('meta[name="mindtrace-mode"]')
function progressStore(){return isClassroom?sessionStorage:localStorage}
let lang=0, historyLog=[],page=0,id=0,step=0,pick=-1,confidence=-1,teaching=-1,transfer=-1,value=0,transferVariant=0,customLesson=null,customEntry=null,teacherPlan=null,ttDraftExtras=null
const escText=v=>escapeText(String(v??'')).replaceAll('"','&quot;').replaceAll("'",'&#39;')
const trackTitles=['College|कॉलेज|Universidad','Foundations|बुनियादी पाठ|Fundamentos']
const isTeacherRole=()=>typeof Classes!=='undefined'&&Boolean(Classes.isTeacher?.())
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
],[
'Machine Learning|मशीन लर्निंग|Aprendizaje automático','Gradient descent|ग्रेडिएंट डिसेंट|Descenso de gradiente',
'Test when step size converges or diverges.|जानें कदम का आकार कब घटता है और कब बढ़ता है।|Comprueba cuándo el paso converge o diverge.',
'For L(x) = x², you use learning rate η = 1.2 from x = 4. Does it reach 0?|L(x) = x² के लिए x = 4 से सीखने की दर η = 1.2 रखने पर क्या यह 0 तक पहुँचेगा?|Para L(x) = x², con tasa η = 1.2 desde x = 4, ¿llega a 0?',
['Yes, faster convergence|हाँ, जल्दी पहुँचेगा|Sí, converge más rápido','No, steps overshoot and grow|नहीं, कदम उछलकर बढ़ते हैं|No, los pasos se pasan y crecen'],1,'Step size stability|कदम की स्थिरता|Estabilidad del paso',
'Update rule x ← x(1 − 2η). When η ≥ 1, ∣1 − 2η∣ ≥ 1 so the error oscillates or explodes instead of shrinking.|नियम x ← x(1 − 2η) है। जब η ≥ 1 होता है, ∣1 − 2η∣ ≥ 1 होने से मान 0 के पास जाने के बजाय उछलता या बढ़ता है।|La regla es x ← x(1 − 2η). Si η ≥ 1, ∣1 − 2η∣ ≥ 1 y el error oscila o crece.',
'Adjust learning rate η (%).|सीखने की दर η (%) बदलें।|Cambia la tasa η (%).',
['Bigger η always converges faster.|बड़ी η हमेशा जल्दी हल देती है।|Una η mayor siempre converge más rápido.','Above η = 1, steps overshoot and diverge.|η = 1 से ऊपर कदम लक्ष्य लांघकर बढ़ते हैं।|Por encima de η = 1, el paso diverge.'],
'Try η = 120% in the model: does ∣x∣ shrink or explode?|मॉडल में η = 120% रखकर देखें: क्या ∣x∣ घटता है या बढ़ता है?|Prueba η = 120% en el modelo: ¿∣x∣ disminuye o explota?',
'Large learning rates destabilize gradient descent.|बड़ी सीखने की दर ग्रेडिएंट डिसेंट को अस्थिर बनाती है।|Una tasa demasiado alta desestabiliza el descenso.',
'For L(x) = x² starting at x = 3, what happens with η = 1.0?|x = 3 से L(x) = x² पर η = 1.0 से क्या होगा?|Para L(x) = x² desde x = 3, ¿qué pasa con η = 1.0?',
['Converges in 1 step|1 चरण में 0 पर पहुँचता है|Converge en 1 paso','Oscillates forever between 3 and −3|3 और −3 के बीच हमेशा झूलता है|Oscila entre 3 y −3 para siempre'],1
],[
'Linear Algebra|रैखिक बीजगणित|Álgebra lineal','Matrix determinants|मैट्रिक्स सारणिक|Determinantes',
'See how linear transforms scale area.|देखें रैखिक रूपांतरण क्षेत्रफल कैसे बदलते हैं।|Observa cómo escala el área una transformación.',
'Scaling both x and y axes by k = 2 changes a square’s area by…|x और y दोनों अक्षों को k = 2 से बढ़ाने पर वर्ग का क्षेत्रफल कितने गुना होगा?|Escalar x e y por k = 2 cambia el área de un cuadrado en…',
['4× (k²)|4 गुना (k²)|4× (k²)','2× (k)|2 गुना (k)|2× (k)'],0,'Area scaling|क्षेत्रफल पैमाना|Escala de área',
'In 2D, scaling both axes by k multiplies area by det(kI) = k², and det = 0 collapses area to a line or point.|2D में दोनों अक्ष k गुना करने पर क्षेत्रफल det(kI) = k² गुना होता है और det = 0 क्षेत्रफल को शून्य कर देता है।|En 2D, escalar ambos ejes por k multiplica el área por det(kI) = k², y det = 0 colapsa el área.',
'Change scale factor k (%).|पैमाना गुणांक k (%) बदलें।|Cambia el factor de escala k (%).',
['Area scales by the determinant k².|क्षेत्रफल सारणिक k² से बढ़ता है।|El área escala por el determinante k².','Area scales linearly by k.|क्षेत्रफल केवल k गुना बढ़ता है।|El área escala linealmente por k.'],
'Check a 2 × 2 square: its sides become 2 and 2. What is 2 × 2?|2 × 2 वर्ग देखें: दोनों भुजाएँ 2 गुना हुईं। 2 × 2 क्या है?|Mira un cuadrado ampliado al doble: ¿cuánto es 2 × 2?',
'Yes! The determinant measures signed area scaling.|हाँ! सारणिक क्षेत्रफल के पैमाने को मापता है।|¡Sí! El determinante mide la escala del área.',
'If you scale a 2D shape by k = 3 in both axes, its area multiplies by…|दोनों अक्षों में k = 3 से पैमाना बढ़ाने पर 2D आकृति का क्षेत्रफल कितने गुना होगा?|Si escalas ambos ejes por k = 3, el área se multiplica por…',
['9','3'],0
],[
'Physics|भौतिकी|Física','Projectile peak|प्रक्षेप्य का शीर्ष|Cima del proyectil',
'Separate velocity and acceleration at the apex.|शीर्ष पर वेग और त्वरण को अलग करके देखें।|Distingue velocidad y aceleración en la cima.',
'A ball is launched at an angle. At the exact top of its path, vertical acceleration is…|एक गेंद कोण पर फेंकी गई। रास्ते के ठीक शीर्ष पर ऊर्ध्वाधर त्वरण कितना होगा?|Se lanza una pelota en ángulo. En lo más alto, la aceleración vertical es…',
['0 m/s²','−9.81 m/s²'],1,'Constant gravity|निरंतर गुरुत्व|Gravedad constante',
'At the peak, vertical velocity momentarily hits 0, while horizontal velocity continues and gravity still pulls down at −9.81 m/s².|शीर्ष पर ऊर्ध्वाधर वेग क्षण भर 0 होता है, पर क्षैतिज वेग चलता रहता है और गुरुत्व −9.81 m/s² नीचे खींचता रहता है।|En la cima, v_y = 0 un instante, pero v_x sigue y la gravedad mantiene −9.81 m/s².',
'Scrub flight progress (%).|उड़ान की प्रगति (%) खिसकाएँ।|Desliza el progreso del vuelo (%).',
['Gravity switches off at the peak.|शीर्ष पर गुरुत्व बंद हो जाता है।|La gravedad se apaga en la cima.','Vertical velocity is 0, while gravity stays −9.81 m/s².|ऊर्ध्वाधर वेग 0 है, पर गुरुत्व −9.81 m/s² रहता है।|v_y es 0, pero la gravedad sigue siendo −9.81 m/s².'],
'If acceleration were zero while vertical velocity is zero, why would it ever start falling?|अगर वेग और त्वरण दोनों 0 होते, तो गेंद नीचे कैसे आती?|Si aceleración y velocidad fueran cero, ¿por qué bajaría?',
'Right! Zero vertical velocity does not mean zero acceleration.|सही! शून्य वेग का अर्थ शून्य त्वरण नहीं है।|¡Exacto! Velocidad cero no significa aceleración cero.',
'At the peak of a pitched baseball’s arc, which vector is zero?|फेंकी गई गेंद के शीर्ष बिंदु पर कौन सा सदिश शून्य होता है?|En la cima del lanzamiento, ¿qué vector es cero?',
['Gravitational acceleration|गुरुत्वीय त्वरण|Aceleración gravitatoria','Vertical velocity|ऊर्ध्वाधर वेग|Velocidad vertical'],1
]]
const collegeTransfers=[
 ['Area A(r) = r² cm². What is the instantaneous rate of change at r = 4 cm?|क्षेत्रफल A(r) = r² सेमी² है। r = 4 सेमी पर तात्कालिक परिवर्तन दर क्या है?|Área A(r) = r² cm². ¿Cuál es la tasa instantánea en r = 4 cm?',
  ['8 cm²/cm','16 cm²/cm'],0],
 ['Doubling a sorted dictionary from 500 to 1,000 entries changes worst-case binary search checks by…|क्रमबद्ध शब्दकोश को 500 से 1,000 करने पर बाइनरी सर्च की अधिकतम जाँच में क्या अंतर आएगा?|Duplicar un diccionario ordenado de 500 a 1000 entradas cambia el máximo de consultas binarias en…',
  ['Twice as many|दोगुनी|El doble','1 more check|1 अतिरिक्त जाँच|1 consulta más'],1],
 ['Of 80 applicants, 20 have portfolios and 5 of those have internships. What is P(internship given portfolio)?|80 आवेदकों में 20 के पास पोर्टफोलियो है और उनमें से 5 के पास इंटर्नशिप। पोर्टफोलियो वालों में इंटर्नशिप की प्रायिकता क्या है?|De 80 aspirantes, 20 tienen portafolio y 5 de ellos tienen prácticas. ¿Cuál es P(prácticas dado portafolio)?',
  ['25%','6.25%'],0],
 ['On L(x) = x², what happens when η = 1.1 from x = 2?|x = 2 से L(x) = x² पर η = 1.1 रखने से क्या होता है?|En L(x) = x² desde x = 2, ¿qué pasa con η = 1.1?',
  ['Shrinks smoothly to 0|धीरे-धीरे 0 पर पहुँचता है|Disminuye hacia 0','Overshoots and diverges|लक्ष्य लांघकर बढ़ता है|Se pasa y diverge'],1],
 ['A 3 × 3 transformation scales all lengths by 0.5. How does 2D area change?|यदि रूपांतरण सभी लंबाइयों को 0.5 गुना करे, तो 2D क्षेत्रफल कैसे बदलता है?|Si una transformación escala los lados por 0.5, ¿cómo cambia el área 2D?',
  ['0.25× (1/4)','0.5× (1/2)'],0],
 ['At the apex of a jump, what keeps pulling you back to the floor?|छलांग के शीर्ष पर आपको वापस नीचे कौन खींचता है?|En lo más alto de un salto, ¿qué te hace volver al suelo?',
  ['Zero net force|शून्य बल|Fuerza neta nula','Downward gravitational acceleration|नीचे का गुरुत्वीय त्वरण|Aceleración gravitatoria hacia abajo'],1]
]
function activeLesson(){return customLesson||lessons[id]}
function transferItem(){
 if(customLesson)return [customLesson[12],customLesson[13],customLesson[14]]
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
 return '<div class="tracks">'+trackTitles.map((name,i)=>
 '<button data-action="track'+i+'" aria-pressed="'+(Number(basic)===i)+'">'+t(name)+'</button>').join('')+'</div>'
}
const done=i=>historyLog.some(h=>h.id===i&&h.pass)
const btn=(txt,action,cls='primary')=>`<button class="${cls}" data-action="${action}">${txt}</button>`
const next=()=>btn(t('Next|आगे|Siguiente')+icon('arrow'),'next')
const steps=['Predict|अनुमान|Predice','Explore|खोजो|Explora','Teach Nova|नोवा को सिखाओ|Enseña a Nova','Try it|आजमाओ|Practica','Review|समीक्षा|Repasa']
const completed='Completed|पूरा हुआ|Completado'
function experiment(l){
 const [min,max]=customLesson?[1,100]:basic?[[0,100],[0,5],[2,8],[0,100],[0,90],[1,10]][id]:[[1,200],[1,1024],[12,100],[5,150],[0,300],[0,100]][id]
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
 if(id===2){
  const bW=Math.max(20,170*value/100),oW=170*12/100
  return svg('210 120',`<rect x="20" y="24" width="170" height="28" rx="6" fill="#e6e3f5"/><rect x="20" y="62" width="${bW.toFixed(1)}" height="28" rx="6" fill="#9783ef"/><rect x="20" y="${isRight?62:24}" width="${oW.toFixed(1)}" height="28" rx="6" fill="#ef843d"/>`)
 }
 if(id===3){
  const eta=value/100,f=Math.abs(1-2*eta),pts=Array.from({length:6},(_,k)=>4*(1-2*eta)**k).map(x=>Math.max(-6,Math.min(6,x)))
  const path=isRight?pts.map((x,k)=>(30+k*30)+','+(100-x*x*2.2).toFixed(1)).join(' '):'30,30 180,95'
  return svg('210 120',`<path d="M20 105H190" stroke="#d4cdef" stroke-width="2"/><polyline points="${path}" fill="none" stroke="${isRight?(f>=1?'#ef843d':'#5236c9'):'#18865c'}" stroke-width="3"/>`)
 }
 if(id===4){
  const k=value/100,s=Math.min(86,28*k),w=isRight?s:28*k,h=isRight?s:28
  return svg('210 120',`<rect x="22" y="72" width="28" height="28" fill="#d4cdef" stroke="#5236c9" stroke-width="2"/><rect x="82" y="${100-h}" width="${Math.max(2,w).toFixed(1)}" height="${Math.max(2,h).toFixed(1)}" fill="${isRight?'#9ce5cf':'#ffcfb3'}" stroke="#18865c" stroke-width="2"/>`)
 }
 const p=value/100,x=30+150*p,y=102-280*p*(1-p)
 return svg('210 120',`<path d="M30 102Q105-38 180 102" fill="none" stroke="#9387d9" stroke-width="2.5" stroke-dasharray="5 4"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="#ef843d"/>${isRight||p<.45||p>.55?`<path d="M${x.toFixed(1)} ${(y+10).toFixed(1)}v22l-5-5m5 5 5-5" stroke="#5236c9" stroke-width="3" fill="none"/>`:''}`)
}
function lab(){
 if(customLesson){
  const m=customLesson.meta,isRight=pick===customLesson[5]
  const wA=Math.max(18,Math.min(170,Math.round(170*(100-value)/100))),wB=Math.max(18,Math.min(170,Math.round(170*value/100)))
  const vis=r=>svg('210 100',`<rect x="20" y="20" width="170" height="22" rx="6" fill="#ebe9f5"/><rect x="20" y="20" width="${r?wB:wA}" height="22" rx="6" fill="${r?'#5236c9':'#ef843d'}"/><rect x="20" y="56" width="170" height="22" rx="6" fill="#e6f7f0"/><rect x="20" y="56" width="${wB}" height="22" rx="6" fill="#18865c"/>`)
  return '<div><b>'+t('Your rule|आपका नियम|Tu regla')+'</b><div class="visual">'+vis(isRight)+'</div><p>'+escapeText(m.paramLabel)+' = '+value+'%</p><strong>'+escapeText(isRight?m.rightOutcome:m.wrongOutcome)+'</strong></div><div><b>'+t('Reference rule|संदर्भ नियम|Regla de referencia')+'</b><div class="visual">'+vis(true)+'</div><p>'+escapeText(m.paramLabel)+' = '+value+'%</p><strong>'+escapeText(m.rightOutcome)+'</strong></div>'
 }
 if(basic)return (id===2?'<b class="slice">1/'+value+'</b>':'')+foundations.lab()
 const h=value/100,probes=Math.floor(Math.log2(value))+1,percent=(1200/value).toFixed(1)+'%'
 const eta=value/100,x4=4*(1-2*eta)**4,k=value/100,p=value/100
 const data=[
   ['h = '+h.toFixed(2),'f(3) = 9','f′(3) = 6','Δf / h = '+(6+h).toFixed(2)],
   ['n = '+value,'4 × n / 15 ≈ '+(4*value/15).toFixed(1),'⌊log₂ n⌋ + 1 = '+probes,
     Array.from({length:probes},(_,j)=>Math.floor(value/(2**j))).join(' → ')],
   ['B = '+value,'12 / 100 = 12%','12 / '+value+' = '+percent,'P(A ∩ B) = 12%'],
   ['η = '+eta.toFixed(2),'Converges faster',Math.abs(1-2*eta)>=1?'Diverges (x₄ = '+x4.toFixed(1)+')':'Converges (x₄ = '+x4.toFixed(2)+')','∣1 − 2η∣ = '+Math.abs(1-2*eta).toFixed(2)],
   ['k = '+k.toFixed(2),'Area × '+k.toFixed(2),'Area × '+(k*k).toFixed(2),'det(kI) = '+(k*k).toFixed(2)],
   ['t = '+value+'%',Math.abs(p-.5)<.06?'a_y = 0 m/s²':'a_y = −9.81 m/s²','a_y = −9.81 m/s²','v_y = '+((.5-p)*20).toFixed(1)+' m/s']
 ][id]
 const [parameter,wrong,right,working]=data
 const isRight=pick===lessons[id][5]
 const first=isRight?right:wrong
 return '<div><b>'+t('Your rule|आपका नियम|Tu regla')+'</b><div class="visual">'+collegeVisual(isRight)+'</div><p>'+parameter+'</p><strong>'+first+'</strong></div><div><b>'+t('Reference rule|संदर्भ नियम|Regla de referencia')+'</b><div class="visual">'+collegeVisual(true)+'</div><p>'+working+'</p><strong>'+right+'</strong></div>'
}
function renderTeacherPlan(){
 if(!teacherPlan)return ''
 const classes=typeof Classes!=='undefined'?Classes.classesList?.()||[]:[]
 return `<div class="teach-plan-card">
  <h4>${escapeText(teacherPlan.title)}</h4>
  <p><b>${t('Objective|उद्देश्य|Objetivo')}:</b> ${escapeText(teacherPlan.objective)}</p>
  <p><b>${t('Misconception to expose|उजागर करने योग्य भ्रांति|Error conceptual a exponer')}:</b> ${escapeText(teacherPlan.misconception)}</p>
  <strong>${t('How to teach it|कैसे पढ़ाएँ|Cómo enseñarlo')}</strong>
  <ol>${teacherPlan.teachingSteps.map(s=>'<li>'+escapeText(s)+'</li>').join('')}</ol>
  <div class="plan-poll"><strong>${t('Ready live prediction poll|तैयार लाइव अनुमान प्रश्न|Pregunta en vivo lista')}</strong>
   <p>${escapeText(teacherPlan.pollPrompt)}</p>
   <ul>${teacherPlan.pollChoices.map((c,i)=>'<li>'+escapeText(c)+(i===teacherPlan.correctChoice?' ✓':'')+'</li>').join('')}</ul>
   ${classes.length?`<div class="topic-row"><select id="planClassSelect">${classes.map(c=>'<option value="'+c.id+'">'+escapeText(c.title)+'</option>').join('')}</select><button type="button" class="primary" id="publishPlanPoll">${t('Publish Live Poll to Class|कक्षा में लाइव पोल भेजें|Publicar en clase en vivo')}</button><button type="button" class="pill" id="planToTopic">${t('Draft Student Topic from Plan|योजना से छात्र विषय भरें|Usar plan como tema')}</button></div>`:`<div class="topic-row">${btn(t('Create a class first|पहले कक्षा बनाएँ|Crea una clase primero'),'nav7','option')}<button type="button" class="pill" id="planToTopic">${t('Draft Student Topic from Plan|योजना से छात्र विषय भरें|Usar plan como tema')}</button></div>`}
   <div id="planPublishStatus" class="topic-status" role="status"></div>
  </div>
 </div>`
}
function topicStudio(){
 if(isClassroom&&!Classes.enabled)return ''
 const serverReady=typeof Classes!=='undefined'&&Classes.aiReady()
 const teacherMode=isTeacherRole()
 let hasKey=false
 try{hasKey=Boolean(sessionStorage.mtGeminiKey)}catch{}
 return `<section class="topic-studio"><h3>${t(teacherMode?'Create a teaching plan with Gemini|Gemini से शिक्षण योजना बनाएँ|Crea un plan de clase con Gemini':'Learn any topic with Gemini|Gemini के साथ कोई भी विषय सीखें|Aprende cualquier tema con Gemini')}</h3>
 <p>${t(teacherMode?'Enter any topic to generate an objective, key student misconception to expose, step-by-step teaching guide, and a live class poll.|कोई भी विषय लिखें — उद्देश्य, छात्र की मुख्य भ्रांति, पढ़ाने के चरण और लाइव पोल तुरंत तैयार करें।|Escribe cualquier tema para generar objetivo, error conceptual, guía paso a paso y pregunta en vivo.':'Choose a concept like photosynthesis to predict, explore and teach Nova.|प्रकाश संश्लेषण जैसा विषय चुनें, अनुमान लगाएँ, प्रयोग करें और Nova को समझाएँ।|Elige un tema como la fotosíntesis para predecir, explorar y enseñar a Nova.')}</p>
 <form id="customTopicForm" class="topic-row"><input id="customTopic" required maxlength="100" placeholder="${t(teacherMode?'e.g. Momentum, Photosynthesis, Recursion|जैसे: संवेग, प्रकाश संश्लेषण, रिकर्शन|ej. Momento lineal, Fotosíntesis, Recursión':'e.g. Photosynthesis, QuickSort, Supply & Demand|जैसे: प्रकाश संश्लेषण, QuickSort, मुद्रास्फीति|ej. Fotosíntesis, QuickSort, Inflación')}">${serverReady||hasKey?'':`<input id="topicGeminiKey" type="password" placeholder="${t('Gemini API key (session only)|Gemini API कुंजी (केवल सत्र)|Clave API de Gemini')}">`}<button class="primary" type="submit">${t(teacherMode?'Generate teaching plan|शिक्षण योजना बनाएँ|Generar plan de clase':'Build lesson|पाठ बनाएँ|Crear lección')}</button></form>
 <div id="topicStatus" class="topic-status" role="status"></div>${teacherMode?renderTeacherPlan():''}</section>`
}
async function generateTeacherPlan(topic,inlineKey,excerpts=''){
 const clean=s=>String(s??'').replace(/\|/g,' ').trim()
 let key=inlineKey?.trim()||''
 try{if(key)sessionStorage.mtGeminiKey=key;else key=sessionStorage.mtGeminiKey||''}catch{}
 let raw
 if(typeof Classes!=='undefined'&&Classes.aiReady()){
  raw=await Classes.ask({mode:'teachPlan',topic,basic,...(excerpts?{excerpts:excerpts.slice(0,3000)}:{})})
 }else{
  if(!key)throw Error(t('Sign in or enter a Gemini API key first.|पहले साइन इन करें या Gemini API कुंजी दर्ज करें।|Inicia sesión o ingresa una clave API de Gemini.'))
  const targetLang=['English','Hindi','Spanish'][lang]
  const prompt=[
   'Create a classroom teaching plan in JSON for an instructor on topic: '+JSON.stringify(topic),
   excerpts?'Ground the plan directly in these PDF excerpts:\n'+excerpts.slice(0,3000):'',
   'Level: '+(basic?'Foundations':'College')+'. Language: '+targetLang+'. Never use "|".',
   'Return JSON with keys: title, objective (1 sentence), misconception (the #1 student misconception to expose), teachingSteps (array of 3-4 concise step strings: hook/predict, visual or counterexample, class discussion, check), pollPrompt (a diagnostic live-class question), pollChoices (array of 2-3 short strings), correctChoice (0-based integer).'
  ].filter(Boolean).join('\n')
  const res=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',{
   method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},
   body:JSON.stringify({contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json',temperature:0.3,maxOutputTokens:1200}})
  })
  if(!res.ok)throw Error('Gemini HTTP '+res.status)
  const data=await res.json()
  raw=data?.candidates?.[0]?.content?.parts?.[0]?.text
 }
 const d=JSON.parse(raw)
 if(!d||!Array.isArray(d.teachingSteps)||!Array.isArray(d.pollChoices)||d.pollChoices.length<2)throw Error('Invalid teaching plan format')
 teacherPlan={
  title:clean(d.title)||clean(topic),
  objective:clean(d.objective),
  misconception:clean(d.misconception),
  teachingSteps:d.teachingSteps.map(clean).filter(Boolean).slice(0,5),
  pollPrompt:clean(d.pollPrompt),
  pollChoices:d.pollChoices.map(clean).filter(Boolean).slice(0,4),
  correctChoice:Math.max(0,Math.min(d.pollChoices.length-1,Number(d.correctChoice)||0))
 }
 render()
}
async function requestTopicData(topic,inlineKey,excerpts=''){
 let key=inlineKey?.trim()||''
 try{if(key)sessionStorage.mtGeminiKey=key;else key=sessionStorage.mtGeminiKey||''}catch{}
 let raw
 if(typeof Classes!=='undefined'&&Classes.aiReady()){
  raw=await Classes.ask({mode:'custom',topic,basic,...(excerpts?{excerpts:excerpts.slice(0,3000)}:{})})
 }else{
  if(!key)throw Error(t('Sign in or enter a Gemini API key first.|पहले साइन इन करें या Gemini API कुंजी दर्ज करें।|Inicia sesión o ingresa una clave API de Gemini.'))
  const targetLang=['English','Hindi','Spanish'][lang]
  const prompt=[
   'Create a MindSpace conceptual misconception lesson as JSON for topic: '+JSON.stringify(topic),
   excerpts?'Ground the lesson directly in these PDF excerpts:\n'+excerpts.slice(0,3000):'',
   'Track: '+(basic?'Foundations (clear everyday intuition)':'College (rigorous conceptual reasoning)'),
   'Language for all strings: '+targetLang+'. Never use the "|" character.',
   'Return JSON with keys: subject, title, tagline, predictPrompt, predictOptions (array of 2 short choices), correctPick (0 or 1), conceptName, explanation (1-2 sentences), sliderLabel, paramLabel, wrongOutcome, rightOutcome, teachChoices (array of 2 short rules where index equal to correctPick is right), conflictReply (1 sentence), successReply (1 sentence), ideas (2 short phrases separated by semicolon), transferPrompt, transferOptions (array of 2 short choices), correctTransfer (0 or 1).'
  ].filter(Boolean).join('\n')
  const res=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',{
   method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},
   body:JSON.stringify({contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json',temperature:0.3,maxOutputTokens:1200}})
  })
  if(!res.ok)throw Error('Gemini HTTP '+res.status)
  const data=await res.json()
  raw=data?.candidates?.[0]?.content?.parts?.[0]?.text
 }
 const d=JSON.parse(raw)
 if(!d||!Array.isArray(d.predictOptions)||d.predictOptions.length<2||!Array.isArray(d.teachChoices)||d.teachChoices.length<2||!Array.isArray(d.transferOptions)||d.transferOptions.length<2)throw Error('Invalid lesson format')
 return d
}
async function generateCustomTopic(topic,inlineKey,excerpts=''){
 const d=await requestTopicData(topic,inlineKey,excerpts)
 customLesson=toCustomLesson(topic,topic,d)
 customEntry=null;page=4;step=0;value=50;pick=confidence=teaching=transfer=-1
 render();window.scrollTo(0,0)
}
function mountTopicStudio(){
 const form=document.getElementById('customTopicForm')
 if(form){
  form.onsubmit=async e=>{
   e.preventDefault()
   const topic=document.getElementById('customTopic').value.trim()
   if(!topic)return
   const key=document.getElementById('topicGeminiKey')?.value||''
   const st=document.getElementById('topicStatus'),btnEl=form.querySelector('button')
   btnEl.disabled=true
   st.textContent=t(isTeacherRole()?'Generating your teaching plan with Gemini…|Gemini से शिक्षण योजना बन रही है…|Generando tu plan de clase con Gemini…':'Building your interactive lesson with Gemini…|Gemini से आपका इंटरैक्टिव पाठ बन रहा है…|Creando tu lección interactiva con Gemini…')
   try{
    if(isTeacherRole())await generateTeacherPlan(topic,key)
    else await generateCustomTopic(topic,key)
   }catch(err){st.textContent=err.message}
   finally{btnEl.disabled=false}
  }
 }
 const pub=document.getElementById('publishPlanPoll')
 if(pub&&teacherPlan){
  pub.onclick=async()=>{
   const cid=Number(document.getElementById('planClassSelect')?.value)
   const st=document.getElementById('planPublishStatus')
   if(!cid)return
   pub.disabled=true
   st.textContent=t('Publishing live poll…|लाइव पोल प्रकाशित हो रहा है…|Publicando pregunta en vivo…')
   try{
    await Classes.api('publish',{cid,topic:teacherPlan.title.slice(0,100),prompt:teacherPlan.pollPrompt.slice(0,800),options:teacherPlan.pollChoices,correct:teacherPlan.correctChoice,live:'on'})
    page=7;render();window.scrollTo(0,0)
   }catch(err){st.textContent=err.message;pub.disabled=false}
  }
 }
 mountTeacherTopics()
}
function toCustomLesson(subject,title,d){
 const clean=v=>String(v||'').replace(/\|/g,'/').trim()
 const correctPick=Number(d.correctPick)===1?1:0
 const correctTransfer=Number(d.correctTransfer)===1?1:0
 const lesson=[
  clean(d.subject??subject)||'Custom',clean(d.title??title)||'Custom Topic',clean(d.tagline)||clean(d.conceptName)||clean(title),
  clean(d.predictPrompt),[clean(d.predictOptions?.[0]),clean(d.predictOptions?.[1])],correctPick,
  clean(d.conceptName)||clean(d.title??title),clean(d.explanation),clean(d.sliderLabel)||clean(d.paramLabel)||'Adjust parameter',
  [clean(d.teachChoices?.[0]),clean(d.teachChoices?.[1])],clean(d.conflictReply),clean(d.successReply),
  clean(d.transferPrompt),[clean(d.transferOptions?.[0]),clean(d.transferOptions?.[1])],correctTransfer
 ]
 lesson.meta={paramLabel:clean(d.paramLabel)||'Level',wrongOutcome:clean(d.wrongOutcome)||clean(d.predictOptions?.[1-correctPick]),rightOutcome:clean(d.rightOutcome)||clean(d.predictOptions?.[correctPick]),ideas:clean(d.ideas)||clean(d.explanation)}
 return lesson
}
function openTeacherTopic(topicId){
 const item=(typeof Classes!=='undefined'&&Classes.topicsList?Classes.topicsList():[]).find(x=>x.id===topicId)
 if(!item)return false
 customLesson=toCustomLesson(item.subject,item.title,item.lesson)
 customEntry=null;page=4;step=0;value=50;pick=confidence=teaching=transfer=-1
 return true
}
function teacherTopicBuilder(){
 if(!isTeacherRole())return ''
 const classes=Classes.classesList?.()||[]
 const topics=Classes.topicsList?.()||[]
 const classTitle=cid=>cid==null?t('All classes|सभी कक्षाएँ|Todas las clases'):(classes.find(c=>c.id===cid)?.title||t('Class|कक्षा|Clase'))
 const trackLabel=tr=>tr===0?t(trackTitles[0]):tr===1?t(trackTitles[1]):t('Both tracks|दोनों ट्रैक|Ambos niveles')
 return `<section class="topic-studio teach-topics"><h3>${t('Create & publish a student topic|छात्रों के लिए विषय बनाएँ और प्रकाशित करें|Crea y publica un tema para estudiantes')}</h3>
 <p>${t('Build a 5-step Predict → Explore → Teach Nova → Try it lesson for enrolled students, or auto-fill fields with Gemini.|नामांकित छात्रों के लिए 5-चरणीय पाठ बनाएँ या Gemini से फ़ील्ड भरें।|Crea una lección interactiva de 5 pasos para tus estudiantes o autocomplétala con Gemini.')}</p>
 <form id="teacherTopicForm" class="teach-topic-form">
  <div class="teach-topic-meta">
   <label>${t('Subject|विषय|Materia')}<input id="ttSubject" required maxlength="60" placeholder="e.g. Calculus, Biology"></label>
   <label>${t('Topic title|विषय का नाम|Título')}<input id="ttTitle" required maxlength="90" placeholder="e.g. Chain rule, Enzyme kinetics"></label>
   <label>${t('Target class|कक्षा|Clase')}<select id="ttClass"><option value="">${t('All my classes|मेरी सभी कक्षाएँ|Todas mis clases')}</option>${classes.map(c=>'<option value="'+c.id+'">'+escText(c.title)+' ('+escText(c.code)+')</option>').join('')}</select></label>
   <label>${t('Track|ट्रैक|Nivel')}<select id="ttTrack"><option value="2">${t('Both tracks|दोनों ट्रैक|Ambos niveles')}</option><option value="0">${t(trackTitles[0])}</option><option value="1">${t(trackTitles[1])}</option></select></label>
  </div>
  <div class="topic-row"><button type="button" class="pill" id="ttAutoFill">${t('Auto-fill fields with Gemini|Gemini से फ़ील्ड भरें|Autocompletar con Gemini')}</button><span id="ttFormStatus" class="topic-status" role="status"></span></div>
  <label>${t('Prediction question|अनुमान प्रश्न|Pregunta de predicción')}<input id="ttPredictPrompt" required maxlength="260" placeholder="${t('Ask what happens before exploring…|प्रयोग से पहले क्या होगा पूछें…|Pregunta qué ocurrirá antes de explorar…')}"></label>
  <div class="teach-topic-grid">
   <label>${t('Choice A|विकल्प A|Opción A')}<input id="ttOptA" required maxlength="120" placeholder="${t('First choice|पहला विकल्प|Primera opción')}"></label>
   <label>${t('Choice B|विकल्प B|Opción B')}<input id="ttOptB" required maxlength="120" placeholder="${t('Second choice|दूसरा विकल्प|Segunda opción')}"></label>
   <label>${t('Correct answer|सही उत्तर|Respuesta correcta')}<select id="ttCorrect"><option value="0">${t('Choice A|विकल्प A|Opción A')}</option><option value="1">${t('Choice B|विकल्प B|Opción B')}</option></select></label>
  </div>
  <label>${t('Core rule & explanation|सही नियम और व्याख्या|Regla clave y explicación')}<textarea id="ttExplanation" rows="2" required maxlength="500" placeholder="${t('Explain why the right answer holds and why the misconception fails…|बताएँ सही उत्तर क्यों सही है और भ्रांति क्यों गलत…|Explica por qué la regla funciona y por qué falla el error…')}"></textarea></label>
  <label>${t('Transfer check question (optional)|अगला जाँच प्रश्न (वैकल्पिक)|Pregunta de transferencia (opcional)')}<input id="ttTransferPrompt" maxlength="260" placeholder="${t('New question using the same rule (uses prediction question if empty)|नए उदाहरण पर प्रश्न (खाली रहने पर ऊपर वाला प्रश्न)|Nueva pregunta con la misma regla (opcional)')}"></label>
  <div class="topic-row"><button type="submit" class="primary">${t('Publish topic for students|छात्रों के लिए विषय प्रकाशित करें|Publicar tema para estudiantes')}</button></div>
 </form>
 ${topics.length?`<h4>${t('Published student topics|प्रकाशित विषय|Temas publicados')} (${topics.length})</h4><div class="teach-topic-list">${topics.map(item=>`<div class="teach-topic-item"><div><strong>${escText(item.title)}</strong><small>${escText(item.subject)} · ${escText(classTitle(item.cid))} · ${escText(trackLabel(item.track))}</small></div><div class="toolbar"><button type="button" class="pill" data-action="topicStart-${item.id}">${t('Preview|पूर्वावलोकन|Vista previa')}</button><button type="button" class="pill" data-topic-del="${item.id}">${t('Delete|हटाएँ|Eliminar')}</button></div></div>`).join('')}</div>`:''}
 </section>`
}
function teacherCards(){
 if(isTeacherRole())return ''
 const list=(typeof Classes!=='undefined'&&Classes.topicsList?Classes.topicsList():[]).filter(item=>item.track===2||item.track===(basic?1:0))
 if(!list.length)return ''
 return `<h2>${t('From your teacher|आपके शिक्षक द्वारा|De tu profesor')}</h2><div class="cards">`+list.map((item,i)=>`<button class="card theme${i%3}" data-action="topicStart-${item.id}">${basic?foundations.scene(i%6):scene(i%6)}<span class="copy"><small>${escText(item.subject)} · ${escText(item.author)}</small><strong>${escText(item.title)}</strong><span>${escText(item.lesson.tagline)}</span><b>${t('Start lesson|पाठ शुरू करो|Empezar')+icon('arrow')}</b></span></button>`).join('')+'</div>'
}
function mountTeacherTopics(){
 if(!isTeacherRole())return
 const form=document.getElementById('teacherTopicForm')
 if(form){
  const statusEl=document.getElementById('ttFormStatus')
  const autoBtn=document.getElementById('ttAutoFill')
  if(autoBtn){
   autoBtn.onclick=async()=>{
    const title=document.getElementById('ttTitle')?.value.trim()
    if(!title){statusEl.textContent=t('Enter a topic title first.|पहले विषय का नाम लिखें।|Escribe primero el título del tema.');return}
    autoBtn.disabled=true
    statusEl.textContent=t('Drafting lesson fields with Gemini…|Gemini से विषय विवरण तैयार हो रहे हैं…|Preparando campos con Gemini…')
    try{
     const d=await requestTopicData(title,document.getElementById('topicGeminiKey')?.value||'')
     const clean=v=>String(v||'').replace(/\|/g,'/').trim()
     const cp=Number(d.correctPick)===1?1:0
     if(document.getElementById('ttSubject')&&!document.getElementById('ttSubject').value.trim())document.getElementById('ttSubject').value=clean(d.subject)||'Custom'
     document.getElementById('ttTitle').value=clean(d.title)||title
     document.getElementById('ttPredictPrompt').value=clean(d.predictPrompt)
     document.getElementById('ttOptA').value=clean(d.predictOptions?.[0])
     document.getElementById('ttOptB').value=clean(d.predictOptions?.[1])
     document.getElementById('ttCorrect').value=String(cp)
     document.getElementById('ttExplanation').value=clean(d.explanation)
     document.getElementById('ttTransferPrompt').value=clean(d.transferPrompt)
     ttDraftExtras={
      tagline:clean(d.tagline),sliderLabel:clean(d.sliderLabel),paramLabel:clean(d.paramLabel),
      wrongOutcome:clean(d.wrongOutcome),rightOutcome:clean(d.rightOutcome),
      teachChoices:[clean(d.teachChoices?.[0]),clean(d.teachChoices?.[1])],
      conflictReply:clean(d.conflictReply),successReply:clean(d.successReply),ideas:clean(d.ideas),
      transferOptions:[clean(d.transferOptions?.[0]),clean(d.transferOptions?.[1])],
      correctTransfer:Number(d.correctTransfer)===1?1:0
     }
     statusEl.textContent=t('Fields filled — review and click Publish topic.|फ़ील्ड भर दिए गए — जाँचें और प्रकाशित करें।|Campos rellenados: revisa y publica el tema.')
    }catch(err){statusEl.textContent=err.message}
    finally{autoBtn.disabled=false}
   }
  }
  form.onsubmit=async e=>{
   e.preventDefault()
   const submitBtn=form.querySelector('button[type=submit]')
   const optA=document.getElementById('ttOptA').value.trim()
   const optB=document.getElementById('ttOptB').value.trim()
   const correct=Number(document.getElementById('ttCorrect').value)===1?1:0
   const pred=document.getElementById('ttPredictPrompt').value.trim()
   const expl=document.getElementById('ttExplanation').value.trim()
   const trans=document.getElementById('ttTransferPrompt').value.trim()||pred
   const cidVal=document.getElementById('ttClass').value
   const ex=ttDraftExtras||{}
   const payload={
    cid:cidVal?Number(cidVal):null,
    track:Number(document.getElementById('ttTrack').value),
    subject:document.getElementById('ttSubject').value.trim(),
    title:document.getElementById('ttTitle').value.trim(),
    tagline:ex.tagline||expl.slice(0,110),
    predictPrompt:pred,
    predictOptions:[optA,optB],
    correctPick:correct,
    conceptName:document.getElementById('ttTitle').value.trim(),
    explanation:expl,
    sliderLabel:ex.sliderLabel||'Explore the relationship with the slider.',
    paramLabel:ex.paramLabel||'Level',
    wrongOutcome:ex.wrongOutcome||[optA,optB][1-correct],
    rightOutcome:ex.rightOutcome||[optA,optB][correct],
    teachChoices:ex.teachChoices?.[0]&&ex.teachChoices?.[1]?ex.teachChoices:[optA,optB],
    conflictReply:ex.conflictReply||'Check the core rule and try again.',
    successReply:ex.successReply||'Great reasoning! You stated the core principle.',
    ideas:ex.ideas||([optA,optB][correct]+'; '+expl.slice(0,80)),
    transferPrompt:trans,
    transferOptions:ex.transferOptions?.[0]&&ex.transferOptions?.[1]?ex.transferOptions:[optA,optB],
    correctTransfer:typeof ex.correctTransfer==='number'?ex.correctTransfer:correct
   }
   submitBtn.disabled=true
   statusEl.textContent=t('Publishing topic…|विषय प्रकाशित हो रहा है…|Publicando tema…')
   try{
    await Classes.saveTopic(payload)
    ttDraftExtras=null
    render()
   }catch(err){statusEl.textContent=err.message;submitBtn.disabled=false}
  }
 }
 document.querySelectorAll?.('[data-topic-del]')?.forEach(delBtn=>{
  delBtn.onclick=async()=>{
   delBtn.disabled=true
   try{await Classes.removeTopic(Number(delBtn.dataset.topicDel));render()}
   catch{delBtn.disabled=false}
  }
 })
 const p2t=document.getElementById('planToTopic')
 if(p2t&&teacherPlan){
  p2t.onclick=()=>{
   const title=teacherPlan.title||'Custom Topic'
   if(document.getElementById('ttSubject'))document.getElementById('ttSubject').value=title.split(/[:\-–]/)[0].trim().slice(0,60)||'Class Topic'
   if(document.getElementById('ttTitle'))document.getElementById('ttTitle').value=title.slice(0,90)
   if(document.getElementById('ttPredictPrompt'))document.getElementById('ttPredictPrompt').value=teacherPlan.pollPrompt||''
   if(document.getElementById('ttOptA'))document.getElementById('ttOptA').value=teacherPlan.pollChoices?.[0]||''
   if(document.getElementById('ttOptB'))document.getElementById('ttOptB').value=teacherPlan.pollChoices?.[1]||''
   if(document.getElementById('ttCorrect'))document.getElementById('ttCorrect').value=String(Number(teacherPlan.correctChoice)===1?1:0)
   if(document.getElementById('ttExplanation'))document.getElementById('ttExplanation').value=((teacherPlan.misconception?teacherPlan.misconception+'. ':'')+(teacherPlan.objective||'')).trim().slice(0,500)
   ttDraftExtras=null
   document.getElementById('teacherTopicForm')?.scrollIntoView({behavior:'smooth',block:'nearest'})
  }
 }
}
function cards(){return '<div class="cards">'+lessons.map((l,i)=>`<button class="card theme${i%3}" data-action="start${i}">${basic?foundations.scene(i):scene(i)}<span class="copy"><small>${t(l[0])}</small><strong>${t(l[1])}</strong><span>${t(l[2])}</span><b>${done(i)?icon('check')+t(completed):t('Start lesson|पाठ शुरू करो|Empezar')+icon('arrow')}</b></span></button>`).join('')+'</div>'}
function studyRail(){
 const n=lessons.filter((_,i)=>done(i)).length
 const total=lessons.length
 const queue=lessons.map((l,i)=>({l,i})).filter(({i})=>!done(i))
 const upcoming=queue.length?queue.slice(1,4):[]
 return `<div class="study-rail">
 <section class="track-summary">
 <h2>${t('Your progress|आपकी प्रगति|Tu progreso')}</h2>
 <div class="meter"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="51"/><circle cx="60" cy="60" r="51" pathLength="100" stroke-dasharray="${100*n/total} 100"/></svg><strong>${Math.round(100*n/total)}%</strong></div>
 <p>${n} / ${total} ${t(completed)}</p>
 ${btn(t('View progress|प्रगति देखें|Ver progreso')+icon('arrow'),'nav3','rail-link')}
 </section>
 ${upcoming.length?`<section class="queue"><h2>${t('Coming up|आगे के पाठ|Próximas lecciones')}</h2>${upcoming.map(({l,i})=>btn('<span>0'+(i+1)+'</span>'+t(l[1])+icon('arrow'),'start'+i,'queue-item')).join('')}</section>`:''}
 ${btn(icon('star')+t('Reality Lab|प्रयोगशाला|Laboratorio')+icon('arrow'),'nav5','lab-link')}
 </div>`
}
function profileView(){
 const user=typeof Classes!=='undefined'&&Classes.who?.()
 const teacherMode=isTeacherRole()
 const name=user?.name||t('Guest learner|अतिथि शिक्षार्थी|Visitante')
 const roleLabel=teacherMode?t('Teacher|शिक्षक|Docente'):user?t('Student|छात्र|Estudiante'):t('Guest|अतिथि|Visitante')
 const initial=escText((name.trim()[0]||'M').toUpperCase())
 const classes=typeof Classes!=='undefined'&&Classes.classesList?Classes.classesList():[]
 const topics=typeof Classes!=='undefined'&&Classes.topicsList?Classes.topicsList():[]
 const verified=typeof Classes!=='undefined'&&Classes.features?.().verified
 const collegeDone=collegeLessons.filter((_,i)=>trackHistory[0]?.some(h=>h.id===i&&h.pass)).length
 const foundDone=foundations.lessons.filter((_,i)=>trackHistory[1]?.some(h=>h.id===i&&h.pass)).length
 const practiceStats=typeof Planner!=='undefined'&&Planner.summary?Planner.summary():{total:0,calibrated:0,due:0}
 return `<section class="sheet tinted profile-card">
  <div class="profile-head"><span class="profile-avatar" aria-hidden="true">${initial}</span><div><small>${roleLabel}</small><h2>${escText(name)}</h2><p>${user?(verified?t('Signed-in account · Email verified|साइन-इन खाता · ईमेल सत्यापित|Cuenta conectada · Correo verificado'):t('Signed-in account|साइन-इन खाता|Cuenta conectada')):typeof Classes!=='undefined'&&Classes.enabled?t('Guest mode · progress kept on this tab|अतिथि मोड · प्रगति इस टैब में रहती है|Modo visitante · progreso guardado en esta pestaña'):t('Offline classroom session|ऑफ़लाइन कक्षा सत्र|Sesión sin conexión')}</p></div></div>
  <div class="summaryGrid">${teacherMode
   ?`<div><b>${classes.length}</b>${t('Classes|कक्षाएँ|Clases')}</div><div><b>${classes.reduce((n,c)=>n+(c.students?.length||0),0)}</b>${t('Students|छात्र|Estudiantes')}</div><div><b>${topics.length}</b>${t('Published topics|प्रकाशित विषय|Temas publicados')}</div>`
   :`<div><b>${collegeDone} / ${collegeLessons.length}</b>${t(trackTitles[0])}</div><div><b>${foundDone} / ${foundations.lessons.length}</b>${t(trackTitles[1])}</div><div><b>${practiceStats.total}</b>${t('Practice checks|अभ्यास जाँच|Evaluaciones')}</div>`
  }</div>
  <div class="toolbar">${teacherMode
   ?`${btn(t('Teacher Hub|शिक्षक केंद्र|Panel docente'),'nav0','solid')}${btn(t('Lesson & PDF Prep|पाठ और PDF तैयारी|Preparar PDF'),'nav1','pill')}${btn(t('Open Classes|कक्षाएँ खोलें|Abrir Clases'),'nav7','pill')}`
   :`${btn(t('Open Mind map|ज्ञान मानचित्र खोलें|Abrir mapa mental'),'nav2','solid')}${btn(t('5-question grasp check|5 प्रश्नों की जाँच|Evaluación de 5 preguntas'),'nav6','pill')}${btn(t('View progress|प्रगति देखें|Ver progreso'),'nav3','pill')}${typeof Classes!=='undefined'&&Classes.enabled?btn(t(Classes.title),'nav7','pill'):''}`
  }</div>
 </section>
 ${teacherMode?'':`<section class="sheet"><h3>${t('Learning preferences|अध्ययन प्राथमिकताएँ|Preferencias de aprendizaje')}</h3><p>${t('Switch tracks anytime. Your College and Foundations histories are saved separately.|ट्रैक कभी भी बदलें। कॉलेज और बुनियादी प्रगति अलग सहेजी जाती है।|Cambia de nivel cuando quieras. Tu progreso se guarda por separado.')}</p><div class="toolbar">${btn(t(trackTitles[0]),'track0',basic?'pill':'solid')}${btn(t(trackTitles[1]),'track1',basic?'solid':'pill')}</div></section>`}
 <section class="sheet"><h3>${t('Account & session|खाता और सत्र|Cuenta y sesión')}</h3><p>${user?t('Manage class membership, email verification, exports, or sign out.|कक्षा सदस्यता, ईमेल सत्यापन, निर्यात या साइन आउट प्रबंधित करें।|Gestiona clases, verificación o cierre de sesión.'):typeof Classes!=='undefined'&&Classes.enabled?t('Sign in with Google or an account to sync progress and join classes.|प्रगति सिंक करने और कक्षा से जुड़ने के लिए साइन इन करें।|Inicia sesión para sincronizar progreso y unirte a clases.'):t('Reset session data before sharing this device.|डिवाइस साझा करने से पहले सत्र डेटा साफ़ करें।|Reinicia la sesión antes de compartir este dispositivo.')}</p><div class="toolbar">${user?`${btn(t('Account settings|खाता सेटिंग्स|Configuración de cuenta'),'nav7','pill')}${btn(t('Sign out|साइन आउट|Cerrar sesión'),'signout','pill')}`:typeof Classes!=='undefined'&&Classes.enabled?`${btn(t('Sign in / Create account|साइन इन / खाता बनाएँ|Iniciar sesión'),'signin','solid')}${btn(t('End session|सत्र समाप्त करें|Finalizar sesión'),'endSession','pill')}`:btn(t('End session|सत्र समाप्त करें|Finalizar sesión'),'endSession','pill')}</div></section>`
}
function dashboard(){
const focus=lessons.findIndex((_,i)=>!done(i))
if(page===0){
 if(isTeacherRole())return `<section class="hero"><div><small>✦ &nbsp;${t('Teacher workspace|शिक्षक कार्यक्षेत्र|Espacio docente')}</small><h1>${t('Plan lessons & expose misconceptions|पाठ बनाएँ और भ्रांतियाँ उजागर करें|Planifica clases y detecta errores')}</h1><p>${t('Generate teaching plans with Gemini, launch live prediction polls, and see where your class gets stuck.|Gemini से शिक्षण योजना बनाएँ, लाइव अनुमान पोल चलाएँ और देखें कक्षा कहाँ अटकती है।|Crea planes de clase con Gemini, lanza predicciones en vivo y detecta dudas de tu clase.')}</p>${btn(t('Open Classes|कक्षाएँ खोलें|Abrir Clases')+icon('arrow'),'nav7')}${btn(icon('book')+t('Prepare from PDF|PDF से तैयारी करें|Preparar desde PDF'),'nav1','hero-pdf')}</div>${studyArt}</section>
${topicStudio()}${teacherTopicBuilder()}`
 const next=lessons[Math.max(focus,0)]
 return `<div class="study-layout"><div class="study-main"><section class="hero"><div><small>${t(focus<0?'Review|दोहराएँ|Repaso':'Up next|अगला पाठ|A continuación')} &nbsp; / &nbsp; ${t(next[0])}</small><h1>${t(next[1])}</h1><p>${t(next[2])}</p>${btn(t(focus<0?'Practice again|फिर अभ्यास करो|Practica de nuevo':'Start learning|सीखना शुरू करो|Empezar a aprender')+icon('arrow'),'start'+Math.max(focus,0))}${btn(icon('book')+t('Study a PDF|PDF पढ़ें|Estudiar un PDF'),'nav1','hero-pdf')}</div>${basic?foundations.nova:studyArt}</section>
${teacherCards()}<h2>${t('Core study modules|मुख्य अध्ययन मॉड्यूल|Módulos principales')}</h2>${cards()}${topicStudio()}</div>${studyRail()}</div>`
}
if(page===1)return topicStudio()+(isTeacherRole()?teacherTopicBuilder():'')+library()+(isTeacherRole()?'':teacherCards()+cards())
if(page===2)return twin()
return `<section class="panel"><h2>${lessons.filter((_,i)=>done(i)).length} / ${lessons.length} · ${t(completed)}</h2>${historyLog.length?historyLog.slice().reverse().map(h=>'<article><strong>'+t(lessons[h.id][1])+'</strong>'+report(h)+'</article>').join('')+btn(t('Clear progress|प्रगति मिटाओ|Borrar progreso'),'clear','option'):'<p>'+t('Finish a lesson to see your progress here.|अपनी प्रगति देखने के लिए एक पाठ पूरा करो।|Termina una lección para ver tu progreso.')+'</p>'+btn(t(labels[1]),'nav1')}</section>`
}
function verdict(h,l){
 const rightGuess=h.pick===l[5]
 if(rightGuess&&h.pass&&h.confidence===2)return 'Verified understanding — prediction, explanation, and transfer aligned.|सत्यापित समझ — अनुमान, व्याख्या और अभ्यास सभी सही रहे।|Comprensión verificada: predicción, explicación y transferencia coinciden.'
 if(rightGuess&&h.pass&&h.confidence===0)return 'Fragile (low confidence) — explain the rule again to build certainty.|नाज़ुक समझ — यकीन बढ़ाने के लिए नियम फिर समझाएँ।|Comprensión frágil: vuelve a explicar la regla para ganar seguridad.'
 if(!rightGuess&&h.pass)return 'Misconception corrected — revised intuition after exploring the model.|भ्रांति सुधरी — प्रयोग के बाद सही नियम लागू किया।|Error corregido: ajustaste tu intuición tras explorar el modelo.'
 if(!h.pass&&h.confidence===2)return 'High-confidence misconception — revisit the counterexample lab.|अधिक यकीन वाली भ्रांति — प्रयोगशाला का उदाहरण फिर देखें।|Error con alta confianza: revisa el contraejemplo en el laboratorio.'
 return 'Needs practice — test another example before moving on.|अभ्यास आवश्यक — आगे बढ़ने से पहले एक और उदाहरण आज़माएँ।|Necesita práctica: prueba otro ejemplo antes de continuar.'
}
function report(h){
const l=customLesson&&h===customEntry?customLesson:lessons[h.id]
const choices=h.variant===1&&!customLesson?(basic?foundations.transfers:collegeTransfers)[h.id][1]:l[13]
return '<p>'+t('First guess|पहला अनुमान|Predicción')+' · '+t(l[4][h.pick])+' ('+t(cert[h.confidence])+')</p><p>'+t('New question|नया सवाल|Nueva pregunta')+' · '+t(choices[h.transfer])+' — '+t(h.pass?completed:'Try again|फिर कोशिश करो|Inténtalo otra vez')+'</p><p><strong>'+t('Diagnostic|निदान|Diagnóstico')+':</strong> '+t(verdict(h,l))+'</p>'
}
const cert=['Just guessing|बस अनुमान|Adivino','Pretty sure|लगभग यकीन|Creo que sí','Very sure|पूरा यकीन|Muy seguro']
function options(arr,action,selected){return '<div class="choices">'+arr.map((a,i)=>btn(t(a),action+i,'option '+(selected===i?'active':''))).join('')+'</div>'}
