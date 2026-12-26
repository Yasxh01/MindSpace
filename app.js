const root=document.getElementById('app')
let lang=0, historyLog=[],page=0,id=0,step=0,pick=-1,confidence=-1,teaching=-1,transfer=-1,value=0
try{lang=Number(localStorage.mtLanguage)||0;historyLog=JSON.parse(localStorage.mtHistory||'[]')}catch{}
const t=s=>s.split('|')[lang]??s
const labels=['Home|होम|Inicio','My lessons|मेरे पाठ|Lecciones','Mind map|ज्ञान मानचित्र|Mapa mental','Progress|प्रगति|Progreso']
const lessons=[
[
'Science|विज्ञान|Ciencias','A ball in flight|हवा में गेंद|Una pelota en el aire',
'Explore how gravity works.|देखो गुरुत्वाकर्षण कैसे काम करता है।|Descubre cómo funciona la gravedad.',
'You throw a ball straight up. At the very top, which way does gravity pull?|गेंद सीधे ऊपर फेंकी। सबसे ऊपर गुरुत्वाकर्षण किस ओर खींचता है?|Lanzas una pelota hacia arriba. En lo más alto, ¿hacia dónde tira la gravedad?',
['It stops pulling|खींचना बंद करता है|Deja de tirar','Down|नीचे|Hacia abajo'],1,
'Gravity|गुरुत्वाकर्षण|Gravedad',
'The ball stops for a moment. Gravity keeps pulling down, so the ball starts to fall.|गेंद एक पल के लिए रुकती है। गुरुत्वाकर्षण नीचे खींचता रहता है, इसलिए गेंद गिरने लगती है।|La pelota se detiene un instante. La gravedad sigue tirando hacia abajo y la pelota empieza a caer.',
'Move the ball through its flight.|गेंद को रास्ते पर चलाओ।|Mueve la pelota por su recorrido.',
['Gravity stops when a ball stops.|गेंद रुकते ही गुरुत्वाकर्षण रुक जाता है।|La gravedad se detiene al parar la pelota.','Gravity pulls even when a ball is still.|गेंद स्थिर हो तब भी गुरुत्वाकर्षण खींचता है।|La gravedad actúa incluso si la pelota está quieta.'],
'At the top, I think the ball will stay in the air. What would make it fall?|मुझे लगता है गेंद ऊपर ही रहेगी। उसे कौन गिराएगा?|Creo que se quedará en el aire. ¿Qué la haría caer?',
'Now I can explain why the ball comes back down!|अब मुझे समझ आया कि गेंद नीचे क्यों आती है!|¡Ahora sé por qué vuelve a bajar!',
'At the highest point of a jump, does gravity still pull you down?|छलांग के सबसे ऊँचे बिंदु पर भी क्या गुरुत्वाकर्षण नीचे खींचता है?|En lo más alto de un salto, ¿la gravedad aún tira de ti hacia abajo?',
['Yes|हाँ|Sí','No|नहीं|No'],0
],
[
'Coding|कोडिंग|Programación','Recursion|रिकर्शन|Recursión',
'Discover how a countdown stops.|जानो उलटी गिनती कैसे रुकती है।|Descubre cómo parar una cuenta atrás.',
'A program prints a number, then calls itself with one less. What stops it at zero?|प्रोग्राम एक संख्या दिखाता है और खुद को एक कम संख्या के साथ बुलाता है। शून्य पर इसे क्या रोकेगा?|Un programa muestra un número y se llama con uno menos. ¿Qué lo detiene en cero?',
['A rule to stop at zero|शून्य पर रुकने का नियम|Una regla para parar en cero','Zero stops it by itself|शून्य अपने आप रोकता है|El cero lo detiene solo'],0,
'Stopping rules|रुकने के नियम|Reglas de parada',
'A stopping rule is called a base case. Without it, the next number after zero is −1 and the calls keep going.|रुकने का नियम बेस केस कहलाता है। इसके बिना शून्य के बाद −1 आता है और गिनती जारी रहती है।|La regla de parada se llama caso base. Sin ella, después del cero viene −1 y las llamadas siguen.',
'Slide to run the countdown.|गिनती चलाने के लिए खिसकाओ।|Desliza para iniciar la cuenta.',
['Check for zero before calling again.|फिर बुलाने से पहले शून्य की जाँच करो।|Comprueba si es cero antes de volver a llamar.','Just subtract one each time.|हर बार बस एक घटाओ।|Solo resta uno cada vez.'],
'I reached −1. What check did I miss?|मैं −1 पर पहुँच गया। कौन सी जाँच छूट गई?|Llegué a −1. ¿Qué olvidé comprobar?',
'I checked for zero and stopped!|मैंने शून्य देखा और रुक गया!|¡Comprobé el cero y paré!',
'Start at 8 and subtract 2 each time. Which rule ends the calls at 2?|8 से शुरू करके हर बार 2 घटाओ। 2 पर रुकने का नियम क्या है?|Empieza en 8 y resta 2 cada vez. ¿Qué regla detiene las llamadas en 2?',
['Stop at 0|0 पर रुको|Parar en 0','Stop at 2|2 पर रुको|Parar en 2'],1
],
[
'Math|गणित|Matemáticas','Pizza fractions|पिज़्ज़ा के हिस्से|Fracciones de pizza',
'Compare slices of the same pizza.|एक पिज़्ज़ा के हिस्सों की तुलना करो।|Compara porciones de una pizza.',
'Two pizzas are the same size. Which slice is bigger?|दो पिज़्ज़ा बराबर हैं। कौन सा हिस्सा बड़ा है?|Dos pizzas son del mismo tamaño. ¿Qué porción es mayor?',
['1/8','1/4'],1,'Equal parts|बराबर हिस्से|Partes iguales',
'Cut the same pizza into more equal slices and each slice gets smaller.|एक ही पिज़्ज़ा के जितने ज़्यादा बराबर टुकड़े होंगे, हर टुकड़ा उतना ही छोटा होगा।|Al cortar la misma pizza en más partes iguales, cada una es más pequeña.',
'Change the number of slices.|टुकड़ों की संख्या बदलो।|Cambia el número de porciones.',
['More slices make each one bigger.|ज़्यादा टुकड़े मतलब हर टुकड़ा बड़ा।|Más porciones hacen cada una más grande.','More equal slices make each one smaller.|ज़्यादा बराबर टुकड़े मतलब हर टुकड़ा छोटा।|Más porciones iguales hacen cada una más pequeña.'],
'Then 8 friends get bigger slices than 4 friends. Can that work with one pizza?|तो 8 दोस्तों को 4 दोस्तों से बड़ा हिस्सा मिलेगा। एक पिज़्ज़ा से कैसे?|Entonces 8 amigos reciben más que 4. ¿Cómo con una sola pizza?',
'Now I see why one quarter is bigger!|अब समझ आया कि चौथाई बड़ा क्यों है!|¡Ahora sé por qué un cuarto es mayor!',
'Which is more of the same chocolate bar?|उसी चॉकलेट का कौन सा हिस्सा बड़ा है?|¿Qué parte de la misma barra de chocolate es mayor?',
['1/3','1/6'],0
]]
const done=i=>historyLog.some(h=>h.id===i&&h.pass)
const btn=(txt,action,cls='primary')=>`<button class="${cls}" data-action="${action}">${txt}</button>`
const next=()=>btn(t('Next|आगे|Siguiente')+icon('arrow'),'next')
const steps=['Predict|अनुमान|Predice','Explore|खोजो|Explora','Teach Nova|नोवा को सिखाओ|Enseña a Nova','Try it|आजमाओ|Practica','Review|समीक्षा|Repasa']
const completed='Completed|पूरा हुआ|Completado'
function cards(){return '<div class="cards">'+lessons.map((l,i)=>`<button class="card theme${i}" data-action="start${i}">${scene(i)}<span class="copy"><small>${t(l[0])}</small><strong>${t(l[1])}</strong><span>${t(l[2])}</span><b>${done(i)?icon('check')+t(completed):t('Start lesson|पाठ शुरू करो|Empezar')+icon('arrow')}</b></span></button>`).join('')+'</div>'}
function dashboard(){
const focus=lessons.findIndex((_,i)=>!done(i))
if(page===0)return `<section class="hero"><div><small>✦ &nbsp;${t('Hi, I’m Nova!|नमस्ते, मैं नोवा हूँ!|¡Hola, soy Nova!')}</small><h1>${t('Let’s learn together!|चलो साथ सीखें!|¡Aprendamos juntos!')}</h1><p>${t('Make a guess, try an experiment, then teach me what you discovered.|अनुमान लगाओ, प्रयोग करो और जो सीखा वह मुझे सिखाओ।|Haz una predicción, experimenta y enséñame lo que descubriste.')}</p>${btn(t(focus<0?'Practice again|फिर अभ्यास करो|Practica de nuevo':'Start learning|सीखना शुरू करो|Empezar a aprender')+icon('arrow'),'start'+Math.max(focus,0))}</div>${nova}</section>
<h2>${t('Pick a lesson|पाठ चुनो|Elige una lección')}</h2>${cards()}`
if(page===1)return cards()
if(page===2)return lessons.map((l,i)=>`<section class="panel path theme${i}"><small>${t(l[0])}</small><strong>${t(l[6])}</strong>${icon('arrow')}${btn(t(l[1]),'start'+i,'option')}${done(i)?icon('check')+t(completed):''}</section>`).join('')
return `<section class="panel"><h2>${lessons.filter((_,i)=>done(i)).length} / 3 · ${t(completed)}</h2>${historyLog.length?historyLog.slice().reverse().map(h=>'<article><strong>'+t(lessons[h.id][1])+'</strong>'+report(h)+'</article>').join('')+btn(t('Clear progress|प्रगति मिटाओ|Borrar progreso'),'clear','option'):'<p>'+t('Finish a lesson to see your progress here.|अपनी प्रगति देखने के लिए एक पाठ पूरा करो।|Termina una lección para ver tu progreso.')+'</p>'+btn(t(labels[1]),'nav1')}</section>`
}
function report(h){
const l=lessons[h.id]
return '<p>'+t('First guess|पहला अनुमान|Predicción')+' · '+t(l[4][h.pick])+' ('+t(cert[h.confidence])+')</p><p>'+t('New question|नया सवाल|Nueva pregunta')+' · '+t(l[13][h.transfer])+' — '+t(h.pass?completed:'Try again|फिर कोशिश करो|Inténtalo otra vez')+'</p>'
}
const cert=['Just guessing|बस अनुमान|Adivino','Pretty sure|लगभग यकीन|Creo que sí','Very sure|पूरा यकीन|Muy seguro']
function options(arr,action,selected){return '<div class="choices">'+arr.map((a,i)=>btn(t(a),action+i,'option '+(selected===i?'active':''))).join('')+'</div>'}
function lab(){
const a=pick===lessons[id][5]
const visual=correct=>{
if(id===0){
let p=value/100,y=122-380*p*(1-p)
if(!correct&&p>=.5)y=27
return svg('210 160',`<path d="M30 137H180" stroke="#6eb99f" stroke-width="5"/><circle cx="105" cy="${y}" r="13" fill="#f47b39"/>${correct||p<.5?'<path d="M144 '+(y-12)+'v24l-6-6m6 6 6-6" stroke="#5236c9" stroke-width="4" fill="none"/>':''}`)
}
if(id===1)return '<strong>'+Array.from({length:Math.min(value+1,correct?4:6)},(_,i)=>3-i).join(' → ')+'</strong>'
const n=value,angle=2*Math.PI/n
return svg('210 160',`<g transform="translate(105 80)"><circle r="67" fill="#ffe3ad"/><path d="M0 0V-67A67 67 0 ${!correct&&n>4?1:0} 1 ${67*Math.sin(correct?angle:angle* n*n/16)} ${-67*Math.cos(correct?angle:angle*n*n/16)}Z" fill="#ef843d"/>${Array.from({length:n},(_,j)=>'<path d="M0 0V-67" stroke="white" stroke-width="2" transform="rotate('+360*j/n+')"/>').join('')}</g>`)
}
return [false,true].map(real=>'<div><b>'+t(real?'What happens|असल में|Resultado':'Your idea|तुम्हारा विचार|Tu idea')+'</b><div class="visual">'+visual(real||a)+'</div></div>').join('')
}
