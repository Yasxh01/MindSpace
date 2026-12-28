const readerURL=document.currentScript?.dataset.reader
const twinTitle='My learning twin|मेरा सीखने वाला साथी|Mi gemelo de aprendizaje'
const fileTitle='Study a PDF|PDF से पढ़ो|Estudia un PDF'
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const terms=[
 /derivative|secant|tangent|derivada|pendiente|अवकलज|स्पर्शरेखा/iu,
 /binary search|logarithmic|búsqueda binaria|बाइनरी सर्च|लघुगणकीय/iu,
 /conditional probability|probabilidad condicional|सशर्त प्रायिकता/iu,
 /gradient descent|learning rate|overshoot|descenso de gradiente|tasa de aprendizaje|ग्रेडिएंट डिसेंट|सीखने की दर/iu,
 /determinant|matrix|matrices|area factor|determinante|matriz|मैट्रिक्स|सारणिक/iu,
 /projectile|peak|gravity|vertical velocity|proyectil|cima|gravedad|प्रक्षेप्य|शीर्ष|गुरुत्व/iu]
let pages=[],loading=false,fileMessage='',readerReady
function findTopics(texts){
  return (basic?foundations.terms:terms).map((pattern,i)=>{
    const matches=[]
    texts.forEach((text,j)=>{
      const index=text.search(pattern)
      if(index>=0)matches.push({page:j+1,quote:text.slice(Math.max(0,index-40),index+95),word:text.match(pattern)[0]})
    })
    return {i,matches}
  }).filter(x=>x.matches.length).sort((a,b)=>priority(b.i)-priority(a.i)||b.matches.length-a.matches.length)
}
function readLibrary(file){
  if(!file||loading)return
  const trackAtStart=lessons
  pages=[]
  checks.clear()
  if(file.size>50*1024*1024){
    fileMessage='Choose a PDF under 50 MB.|50 MB से छोटी PDF चुनो।|Elige un PDF de menos de 50 MB.'
    render()
    return
  }
  loading=true
  fileMessage='Reading on this device…|इस डिवाइस पर पढ़ रहे हैं…|Leyendo en este dispositivo…'
  render()
  readerReady??=new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.src=readerURL
    script.onload=resolve
    script.onerror=()=>{readerReady=null;reject(Error('load'))}
    document.head.append(script)
  })
  readerReady.then(()=>window.readPages(file,Classes.enabled?['eng','hin','spa'][lang]:null)).then(result=>{
    if(trackAtStart!==lessons)return
    Study.setFile(file)
    pages=result
    fileMessage=pages.some(Boolean)?'':'No text found. Try a PDF with selectable text.|लिखावट नहीं मिली। टेक्स्ट वाली PDF चुनो।|No se encontró texto. Prueba un PDF con texto seleccionable.'
  }).catch(e=>{
    if(trackAtStart!==lessons)return
    fileMessage=e.message==='large'?'Try a shorter PDF (up to 400 pages).|छोटी PDF चुनो (400 पन्ने तक)।|Prueba un PDF más corto (máximo 400 páginas).':
    'Could not read this file. Try an unlocked text PDF.|फ़ाइल नहीं पढ़ सके। बिना पासवर्ड वाली टेक्स्ट PDF आजमाओ।|No se pudo leer. Prueba un PDF de texto sin contraseña.'
  }).finally(()=>{loading=false;if(page===1)render()})
}
function library(){
 const teacherMode=typeof Classes!=='undefined'&&Boolean(Classes.isTeacher?.())
 const topics=teacherMode?[]:findTopics(Study.selected())
 return `<section class="panel library"><h2>${t(teacherMode?'Prepare teaching material from PDF|PDF से शिक्षण सामग्री तैयार करें|Prepara material docente desde PDF':fileTitle)}</h2>
 <p>${t(teacherMode?'Upload a textbook, syllabus, or handout (up to 400 pages / 50 MB) to extract summaries, misconceptions, and live polls.|सारांश, भ्रांतियाँ और लाइव पोल बनाने के लिए पाठ्यपुस्तक या नोट्स (400 पन्ने / 50 MB तक) अपलोड करें।|Sube apuntes o libro (hasta 400 páginas / 50 MB) para extraer resúmenes y preguntas en vivo.':'Study any subject from a PDF. Up to 400 pages and 50 MB. Files stay local unless you save or share them.|किसी भी विषय की PDF पढ़ें। 400 पन्ने और 50 MB तक।|Estudia cualquier tema. Hasta 400 páginas y 50 MB.')}</p><div id="shelf"></div>
 <label class="upload">${icon('book')}${t('Choose PDF|PDF चुनो|Elegir PDF')}<input aria-label="PDF" id="pdf" type="file" accept=".pdf,application/pdf" ${loading?'disabled':''}></label>
 ${pages.length?btn(t('Remove file|फ़ाइल हटाओ|Quitar archivo'),'forget','option'):''}
 <p role="status">${t(fileMessage)}</p>
 ${Classes.enabled?'<p>'+t('Printed scans · local OCR on up to 12 image-only pages. Select the document language first.|स्कैन के लिए पहले भाषा चुनें। 12 चित्र पन्नों तक OCR।|Primero elige el idioma. OCR local de hasta 12 páginas escaneadas.')+'</p>':''}
 ${pages.length?'<div id="study"></div><div id="bookTools"></div>':''}
 ${topics.map(({i,matches})=>`<article><strong>${t(lessons[i][0])} · ${t('Pages|पन्ने|Páginas')} ${matches.map(m=>m.page).join(', ')}</strong>${quickCheck(i,matches[0])}<p>${advice(i)}</p>${btn(t(lessons[i][1])+icon('arrow'),'start'+i,'option')}</article>`).join('')}
 </section>`
}
const checks=new Map()
function quickCheck(i,{quote,word}){
 const answer=checks.get(i)
 const hidden=quote.replace((basic?foundations.terms:terms)[i],'______')
 const options=[word,...lessons.filter((_,j)=>j!==i).slice(0,2).map(l=>t(l[6]))]
 const order=i%2?[1,0,2]:[2,0,1]
 return '<blockquote>…'+escapeText(answer===undefined?hidden:quote)+'…</blockquote>'+
  (answer===undefined?'<b>'+t('Which word belongs in the gap?|खाली जगह में कौन सा शब्द आएगा?|¿Qué palabra falta?')+'</b><div class="choices">'+
   order.map(j=>btn(escapeText(options[j]),'quiz'+(3*i+j),'option')).join('')+'</div>':
   '<strong>'+t(answer?'You found the word. Now test the idea.|शब्द मिल गया। अब विचार परखो।|Encontraste la palabra. Ahora prueba la idea.':'Review this idea.|इस विचार को फिर देखो।|Repasa esta idea.')+'</strong><p>'+t(lessons[i][7])+'</p>')
}
function attempts(i){return historyLog.filter(h=>h.id===i)}
function priority(i){
 const last=attempts(i).at(-1)
 if(!last)return 3
 if(!last.pass)return 5+last.confidence
 if(last.pick!==lessons[i][5])return 4
 return 2-last.confidence
}
function advice(i){
 const a=attempts(i),last=a.at(-1)
 if(!last)return t('Make a prediction to check this idea.|अनुमान लगाकर इस विचार को परखो।|Haz una predicción para comprobar esta idea.')
 if(!last.pass){
   if(a.slice(-2).filter(h=>!h.pass).length===2)return t('Two tricky tries. Revisit the basic rule together.|दो बार मुश्किल आई। मूल नियम फिर देखो।|Dos intentos difíciles. Repasa la regla básica.')
   if(last.confidence===2&&last.pick!==lessons[i][5])return t('Your confident prediction and final answer both missed. Test the rule again.|पहले यकीन था, मगर दोनों जवाब चूके। नियम फिर परखो।|Había mucha confianza, pero fallaron ambas respuestas. Pon la regla a prueba.')
   return t('Try a new example before moving on.|आगे बढ़ने से पहले दूसरा उदाहरण देखो।|Prueba otro ejemplo antes de avanzar.')
 }
 return t(last.pick!==lessons[i][5]?'You changed your thinking and got the new question right!|सोच बदली और नया जवाब सही हुआ!|¡Cambiaste de idea y acertaste la nueva pregunta!':last.confidence===0?'Two correct answers. Explain why to build confidence.|दो सही उत्तर। यकीन बढ़ाने के लिए कारण समझाओ।|Dos aciertos. Explica por qué para ganar confianza.':'Both checks passed. Can you teach the rule?|दोनों सही। नियम सिखा सकते हो?|Acertaste las dos. ¿Puedes enseñar la regla?')
}
const challenges=[
 ['f(x) = x², f′(−2) = ?','4','−4'],
 ['15 → 60 · '+ 'Maximum probes?|अधिकतम जाँच?|¿Máximo de consultas?','16','6'],
 ['P(A ∩ B) = 0.1, P(B) = 0.5, P(A ∣ B) = ?','0.1','0.2'],
 ['f(x) = x², x = 4, α = 0.25 · Next x?|f(x) = x², x = 4, α = 0.25 · अगला x?|f(x) = x², x = 4, α = 0.25 · ¿Siguiente x?','3','2'],
 ['[[3, 1], [1, 2]] · Area factor?|[[3, 1], [1, 2]] · क्षेत्रफल गुणक?|[[3, 1], [1, 2]] · ¿Factor de área?','6','5'],
 ['Vertical throw at peak · Acceleration?|शीर्ष पर ऊर्ध्वाधर प्रक्षेपण · त्वरण?|Lanzamiento vertical en la cima · ¿Aceleración?','0 m/s²','9.8 m/s²']]
function twin(){
 const order=lessons.map((_,i)=>i).sort((a,b)=>priority(b)-priority(a))
 return '<section class="panel twin"><h2>'+t(twinTitle)+'</h2><p>'+t('A model of your answers, not a grade. Start with the first card.|तुम्हारे जवाबों का मॉडल है, अंक नहीं। पहले कार्ड से शुरू करो।|Un modelo de tus respuestas, sin nota. Empieza por la primera tarjeta.')+'</p></section>'+
 order.map(i=>{
   const l=lessons[i],a=attempts(i),h=a.at(-1),c=(basic?foundations.challenges:challenges)[i]
   return `<section class="panel twin theme${i%3}"><small>${t(l[0])}</small><h2>${t(l[6])}</h2><p>${advice(i)}</p>
   ${h?`<div class="trail">${a.slice(-6).map(x=>'<span>'+t(x.pick===l[5]?'✓':'?')+' → '+(x.pass?'✓':'?')+'</span>').join('')}</div>
   <p>${t('Recent attempts · first guess → new question. A ? means more practice.|हाल के प्रयास · अनुमान → नया सवाल। ? का मतलब अभ्यास करो।|Intentos recientes · predicción → nueva pregunta. ? indica que conviene practicar.')}</p>
   ${reasoning(i,h,a)}
   <b>${t(c[0])}</b>
   <div class="compare"><div>${t('Using your first guess|तुम्हारे अनुमान से|Con tu predicción')}<strong>${t(c[1+Number(h.pick===l[5])])}</strong></div><div>${t('Using the rule|नियम से|Con la regla')}<strong>${t(c[2])}</strong></div></div><p>${t(l[7])}</p>`:''}
   ${btn(t(l[1])+icon('arrow'),'start'+i,'option')}</section>`
 }).join('')
}
function reasoning(i,h,a){
 const l=lessons[i]
 const rule=l[9][h.pick]
 const count=a.filter(x=>x.pick!==l[5]&&x.confidence===2).length
 const nextTopic=basic?['Projectile motion|प्रक्षेप्य गति|Movimiento de proyectiles','Nested folders|फ़ोल्डर के अंदर फ़ोल्डर|Carpetas anidadas','Ratios|अनुपात|Proporciones','Binary search|बाइनरी सर्च|Búsqueda binaria','Vector transforms|सदिश रूपांतरण|Transformaciones vectoriales','Conditional probability|सशर्त प्रायिकता|Probabilidad condicional'][i]:['Optimization|अनुकूलन|Optimización','Complexity|जटिलता|Complejidad','Bayes’ rule|बेयज़ का नियम|Regla de Bayes','Momentum|संवेग|Momento','Eigenvalues|आइगेनमान|Valores propios','Orbital motion|कक्षीय गति|Movimiento orbital'][i]
 return `<div class="evidence">
  <strong>${t('Possible rule behind your guess|अनुमान का संभावित नियम|Posible regla detrás de tu predicción')}</strong>
  <p>${t(rule)}</p>
  <p>${t('Confident first guesses to revisit|यकीन वाले गलत अनुमान|Predicciones seguras para revisar')} · ${count} / ${a.length}</p>
  <div class="trail"><span>${t(l[6])}</span> → <span>${t(l[1])}</span> → <span>${t(nextTopic)}</span></div>
 </div>`
}
