const foundations=(()=>{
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

const nova=svg('390 250',`<defs>
<linearGradient id="body" x2=".4" y2="1"><stop stop-color="white"/><stop offset=".68" stop-color="#f7f7ff"/><stop offset="1" stop-color="#c1b8fd"/></linearGradient>
<linearGradient id="ear" x2=".8" y2="1"><stop stop-color="#a097ff"/><stop offset="1" stop-color="#5b39cd"/></linearGradient>
<path id="spark" d="M0-15Q1-2 13 0 1 2 0 15-1 2-13 0-1-2 0-15"/>
</defs>
<circle cx="210" cy="131" r="119" fill="#d9ccff"/>
<ellipse cx="210" cy="131" rx="184" ry="68" transform="rotate(-21 210 131)" fill="none" stroke="white" stroke-width="2" stroke-dasharray="8 7"/>
<g fill="#ffc342"><use href="#spark" x="85" y="63"/><use href="#spark" x="327" y="182"/><use href="#spark" x="307" y="38"/></g>
<g fill="#9776f4"><use href="#spark" x="56" y="176"/><circle cx="25" cy="94" r="5"/><circle cx="351" cy="81" r="6"/></g>
<ellipse cx="203" cy="231" rx="68" ry="7" fill="#8461dd" opacity=".2"/>
<g transform="rotate(-8 200 130)" stroke="#ab9cec" stroke-width="2">
<ellipse cx="135" cy="181" rx="18" ry="32" transform="rotate(44 135 181)" fill="url(#body)"/>
<ellipse cx="281" cy="151" rx="18" ry="34" transform="rotate(35 281 151)" fill="url(#body)"/>
<path fill="url(#body)" d="M151 140Q146 220 201 220T251 140Z"/>
<circle cx="201" cy="183" r="17" fill="url(#ear)"/>
<use href="#spark" fill="white" transform="translate(201 183)scale(.75)" stroke="none"/>
<path d="M200 64V34" stroke="#6743d7" stroke-width="6"/>
<circle cx="200" cy="31" r="11" fill="#ffcc51" stroke="#ffb548"/>
<rect x="103" y="84" width="194" height="51" rx="23" fill="url(#ear)"/>
<rect x="118" y="52" width="164" height="110" rx="50" fill="url(#body)"/>
<rect x="133" y="69" width="134" height="77" rx="37" fill="#27234a" stroke="#d0cafa" stroke-width="4"/>
<g fill="#86f4ed" stroke="none"><rect x="164" y="91" width="13" height="25" rx="7"/><rect x="223" y="91" width="13" height="25" rx="7"/></g>
<path d="M191 115q9 12 18 0" fill="none" stroke="#97fff0" stroke-width="4" stroke-linecap="round"/>
<path d="M155 119h8m74 0h8" stroke="#ff9ebb" stroke-width="5" stroke-linecap="round"/>
</g><path d="M306 106l6-10m4 20 12-4" stroke="#8462e2" stroke-width="4" stroke-linecap="round"/>`)
function scene(i){
const art=[
`<path d="M0 108Q86 43 180 105T360 75V150H0" fill="#a4dfc3"/><path d="M0 135Q97 92 180 123T360 96V150H0" fill="#64bc9d"/><path d="M65 122Q170-75 297 123" fill="none" stroke="#4381aa" stroke-width="3" stroke-dasharray="6 6"/><g transform="translate(187 36) rotate(-28)" stroke="#993f29" stroke-width="2.8" fill="none"><circle r="29" fill="#ff914e"/><path d="M-29 0h58M0-29v58M-18-22q22 22 0 44M18-22q-22 22 0 44"/></g>`,
`<g stroke="#6e51c6" stroke-width="3" stroke-linejoin="round">${[52,28,4].map((y,j)=>'<g transform="translate(180 '+y+')"><path d="M-79 46v16l79 32 79-32V46" fill="#9277ef"/><path d="M-79 46 0 14 79 46 0 78Z" fill="'+['#c7baff','#a990ff','#8c6bef'][j]+'"/></g>').join('')}</g><path d="M157 43l-12 6 12 6m46-12 12 6-12 6m-16-21-14 30" stroke="white" stroke-width="6" stroke-linecap="round" fill="none"/>`,
`<g transform="translate(177 78) rotate(-15)" stroke-linejoin="round"><path d="M0 0V-57A57 57 0 1 0 57 0Z" fill="#ffdd73" stroke="#df883c" stroke-width="9"/><path d="M13-12V-69A57 57 0 0 1 70-12Z" fill="#ffe18a" stroke="#df883c" stroke-width="9"/><path d="M-54 0h54M0 0v54" stroke="#d78338" stroke-width="3"/><g fill="#ea6143">${[[-22,-29],[-36,-12],[-19,20],[28,19],[26,-46],[48,-29],[-15,39]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="8"/>').join('')}</g></g>`]
return svg('360 150','<rect width="360" height="150" fill="'+['#cbefff','#e7e0ff','#ffedc9'][i]+'"/><g fill="white" opacity=".85"><path d="M28 48q-9-15 10-15 11-30 30 0 20 0 14 15Z"/><circle cx="284" cy="34" r="7"/><path d="M279 73l5 12 11 4-11 4-5 12-4-12-12-4 12-4Z"/></g>'+art[i])}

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

const terms=[
 /\b(gravit\w*|acceleration|projectile|free fall|gravedad|aceleraci[oó]n|proyectil)\b|गुरुत्व|त्वरण|प्रक्षेप्य/iu,
 /\b(recurs\w*|base case|call stack|caso base|recursión)\b|रिकर्शन|पुनरावृत्ति|बेस केस/iu,
 /\b(fraction\w*|denominator\w*|numerator\w*|equal slices|fracci[oó]n\w*|denominador\w*)\b|भिन्न|हर और अंश|बराबर हिस्से/iu]
const challenges=[
 ['A tossed coin reaches the top. What next?|सिक्का ऊपर पहुँचा। फिर क्या होगा?|Una moneda llega arriba. ¿Qué sigue?',
 'It stays there.|वहीं रुकेगा।|Se queda allí.','It falls back down.|नीचे गिरेगा।|Vuelve a caer.'],
 ['Count down from 2 without a stop rule. What comes after 0?|2 से गिनो। रुकने का नियम नहीं है। 0 के बाद क्या?|Cuenta desde 2 sin regla de parada. ¿Qué sigue al 0?',
 'It stops at zero.|शून्य पर रुकेगा।|Se detiene en cero.','The next call uses −1.|अगली कॉल में −1 होगा।|La siguiente llamada usa −1.'],
 ['Which is larger for the same cake, 1/5 or 1/10?|एक ही केक का कौन सा हिस्सा बड़ा है, 1/5 या 1/10?|¿Qué parte del mismo pastel es mayor, 1/5 o 1/10?',
 '1/10','1/5']]
const concepts=[
 [/gravity|gravedad|गुरुत्व/i,/down|fall|earth|abajo|atrae|cae|tierra|नीचे|गिर|पृथ्वी/i,/gravity stops|no gravity|not pull|doesn't pull|pulls up|sin gravedad|gravedad se detiene|गुरुत्वाकर्षण रुक|नहीं खींच/i],
 [/stop|base case|return|parar|detiene|caso base|रुक|रोक|बेस केस/i,/zero|0|cero|शून्य|condition|si llega|शर्त/i,/no need|no hace falta|जरूरत नहीं/i],
 [/more|many|eight|8|más|ocho|ज़्यादा|ज्यादा|अधिक|आठ/i,/smaller|less|menor|pequeñ|menos|छोट|कम/i,/more.*bigger|más.*grande|ज़्यादा.*बड़/i]]
const hints=[
 ['What force is acting?|कौन सा बल लग रहा है?|¿Qué fuerza actúa?', 'Which way does it pull?|किस ओर खींचता है?|¿Hacia dónde tira?'],
 ['What rule will end the calls?|कौन सा नियम कॉल रोकेगा?|¿Qué regla detiene las llamadas?', 'At what number should I stop?|किस संख्या पर रुकूँ?|¿En qué número debo parar?'],
 ['What happens if we cut more equal slices?|और बराबर टुकड़े करें तो क्या होगा?|¿Qué pasa si hacemos más partes iguales?', 'How does each slice change in size?|हर टुकड़े का आकार कैसे बदलेगा?|¿Cómo cambia el tamaño de cada parte?']]
const transfers=[
 ['A ball is tossed up and pauses for a split second at its peak. What pulls it back?|गेंद ऊपर फेंकी गई और शीर्ष पर एक पल रुकती है। उसे वापस कौन खींचता है?|Una pelota sube y se detiene un instante arriba. ¿Qué la hace bajar?',
  ['Gravity pulling down|नीचे खींचता गुरुत्वाकर्षण|La gravedad hacia abajo','Nothing at all|कुछ भी नहीं|Nada'],0],
 ['A countdown prints n then calls itself with n − 1. Which base case stops it before negative numbers?|गिनती n दिखाकर n − 1 के साथ खुद को बुलाती है। ऋणात्मक संख्याओं से पहले कौन सा बेस केस रोकेगा?|Una cuenta muestra n y se llama con n − 1. ¿Qué caso base la detiene antes de negativos?',
  ['Stop at −2|−2 पर रुको|Parar en −2','Stop if n is 0|n = 0 होने पर रुको|Parar si n es 0'],1],
 ['Two identical ribbons are cut into equal pieces. Which piece is longer?|दो बराबर रिबन बराबर टुकड़ों में काटे गए। कौन सा टुकड़ा लंबा है?|Dos cintas iguales se cortan en partes iguales. ¿Qué trozo es más largo?',
  ['1/5','1/10'],0]
]
return {lessons,nova,scene,lab,terms,challenges,concepts,hints,transfers}
})()
