// Controls are [key, label, min, max, step, initial, optional choice labels].
const Experiments=(()=>{
const groups=['Physics|भौतिकी|Física','Computer science|कंप्यूटर विज्ञान|Informática','Mathematics|गणित|Matemáticas','Machine learning|मशीन लर्निंग|Aprendizaje automático']
const seed=['seed','Sample seed|नमूना बीज|Semilla',1,99,1,7]
const noised=['noise','Noise|शोर|Ruido',0,1,.05,.6]
const items=[
 ['flight',0,'Projectile motion|प्रक्षेप्य गति|Movimiento de proyectiles',
 'At the highest point, is vertical acceleration zero?|सबसे ऊँचे बिंदु पर क्या ऊर्ध्वाधर त्वरण शून्य है?|En la cima, ¿la aceleración vertical es cero?',false,
 'Vertical velocity reaches zero. Gravity still accelerates the object downward. This model ignores air resistance.|ऊर्ध्वाधर वेग शून्य होता है। गुरुत्व नीचे की ओर त्वरण देता रहता है। वायु प्रतिरोध नहीं लिया गया है।|La velocidad vertical llega a cero. La gravedad sigue acelerando hacia abajo. Se ignora la resistencia del aire.',
 [['speed','Launch speed (m/s)|प्रारंभिक चाल (m/s)|Rapidez inicial (m/s)',5,40,1,22],['angle','Angle (°)|कोण (°)|Ángulo (°)',10,90,1,48],['g','Gravity (m/s²)|गुरुत्व (m/s²)|Gravedad (m/s²)',1,25,.01,9.81]]],
 ['recursion',1,'Recursion & memory|रिकर्शन और मेमोरी|Recursión y memoria',
 'Does calling factorial again overwrite the previous n?|क्या अगली कॉल पुराने n को मिटाती है?|¿Otra llamada reemplaza el valor anterior de n?',false,
 'Each call has a stack frame. The base case returns 1. Pending multiplications finish in reverse order. Memory here shows logical frames.|हर कॉल का अपना फ्रेम है। बेस केस 1 लौटाता है। गुणा उलटे क्रम में पूरे होते हैं। यहाँ तार्किक फ्रेम हैं।|Cada llamada tiene su marco. El caso base devuelve 1 y las multiplicaciones se completan en orden inverso. Se muestran marcos lógicos.',
 [['n','Input n|इनपुट n|Entrada n',1,8,1,4]]],
 ['sort',1,'Sorting algorithms|क्रमबद्ध करना|Algoritmos de ordenación',
 'Does every comparison cause a swap?|क्या हर तुलना पर अदला-बदली होती है?|¿Cada comparación produce un intercambio?',false,
 'Only inverted neighbors swap. Run both methods on the same input and compare their work.|केवल गलत क्रम वाले पड़ोसी बदलते हैं। एक ही इनपुट पर दोनों विधियाँ जाँचें।|Solo se intercambian vecinos invertidos. Compara ambos métodos con la misma entrada.',
 [['method','Method|विधि|Método',0,1,1,0,['Bubble sort|बबल सॉर्ट|Burbuja','Insertion sort|इन्सर्शन सॉर्ट|Inserción']],['order','Input|इनपुट|Entrada',0,2,1,0,['Mixed|मिश्रित|Mixta','Sorted|क्रमबद्ध|Ordenada','Reversed|उलटा|Inversa']]]],
 ['binary',1,'Binary search|बाइनरी सर्च|Búsqueda binaria',
 'Does doubling the sorted list double the worst-case probes?|क्या सूची दोगुनी करने पर अधिकतम जाँच भी दोगुनी होती है?|¿Duplicar la lista duplica el máximo de consultas?',false,
 'Each comparison discards at least half of the remaining sorted candidates. Try searching for the last item.|हर तुलना में कम से कम आधे विकल्प हटते हैं। अंतिम संख्या खोजें।|Cada comparación descarta al menos la mitad de los candidatos. Busca el último elemento.',
 [['n','Sorted values 1…n|क्रमबद्ध मान 1…n|Valores ordenados 1…n',2,63,1,31],['target','Target|लक्ष्य|Objetivo',1,63,1,25]]],
 ['calculus',2,'Tangent & secant|स्पर्शरेखा और छेदक|Tangente y secante',
 'Does a positive function value guarantee a positive slope?|क्या धनात्मक मान पर ढाल हमेशा धनात्मक है?|¿Un valor positivo garantiza una pendiente positiva?',false,
 'Height and slope are different. Reduce h to bring the secant slope closer to the derivative. Try x = −1 on x².|ऊँचाई और ढाल अलग हैं। h घटाकर छेदक का ढाल अवकलज के करीब लाएँ। x² पर x = −1 आज़माएँ।|Altura y pendiente difieren. Reduce h para aproximar la derivada con la secante. Prueba x = −1 en x².',
 [['curve','Function|फलन|Función',0,2,1,0,LabModels.functions.map(f=>f[2])],['x','x',-2,2,.05,-1],['h','h',.01,1,.01,.8]]],
 ['probability',2,'Conditional sampling|सशर्त नमूना|Muestreo condicional',
 'If we double the size of B but keep the overlap fixed, will P(A given B) halve?|यदि साझा संख्या स्थिर रहे और B दोगुना हो तो क्या सशर्त प्रायिकता आधी होगी?|Al duplicar B sin cambiar la intersección, ¿se reduce a la mitad P(A dado B)?',true,
 'Draw from 100 with replacement. Twelve are in both groups. Only draws inside B count in the denominator. Samples fluctuate.|100 में से प्रतिस्थापन सहित नमूने लें। 12 दोनों में हैं। हर में केवल B वाले नमूने आते हैं। परिणाम बदलते हैं।|Se extrae con reemplazo de 100. Doce están en ambos grupos. Solo las extracciones en B forman el denominador. La muestra varía.',
 [['group','Size of B|B का आकार|Tamaño de B',12,100,1,40],seed]],
 ['vector',2,'Vector transformations|सदिश रूपांतरण|Transformaciones vectoriales',
 'Does rotation alone preserve length?|क्या केवल घुमाने से लंबाई समान रहती है?|¿Una rotación sin escala conserva la longitud?',true,
 'Rotate counterclockwise around the origin, then scale. A scale of 1 preserves length.|मूल बिंदु के चारों ओर वामावर्त घुमाएँ और फिर स्केल करें। स्केल 1 पर लंबाई समान है।|Gira alrededor del origen en sentido antihorario y aplica la escala. Una escala de 1 conserva la longitud.',
 [['x','x',-3,3,.25,2],['y','y',-3,3,.25,1],['angle','θ (°)',-180,180,1,60],['scale','Scale|पैमाना|Escala',0,2,.05,1]]],
 ['fraction',2,'Equal slices|बराबर टुकड़े|Partes iguales',
 'Does cutting a pizza into more equal pieces make each piece larger?|क्या अधिक बराबर टुकड़े बनाने से हर टुकड़ा बड़ा होता है?|¿Al cortar más partes iguales aumenta cada porción?',false,
 'The whole stays fixed. Each slice is one divided by the number of equal parts.|पूरा पिज़्ज़ा वही है। हर हिस्सा एक को टुकड़ों की संख्या से भाग देने पर मिलता है।|El total es fijo. Cada porción es uno dividido por el número de partes.',
 [['n','Slices|टुकड़े|Porciones',2,16,1,8]]],
 ['descent',3,'Gradient descent|ग्रेडिएंट डिसेंट|Descenso de gradiente',
 'Does a larger learning rate always converge faster?|क्या बड़ी सीखने की दर हमेशा जल्दी हल देती है?|¿Una tasa mayor siempre converge más rápido?',false,
 'For L = x², update x by subtracting 2ηx. At η = 1 the sign flips forever. Above 1 the loss grows. The trace stops at 24 updates or beyond ±1000.|L = x² में x से 2ηx घटाएँ। η = 1 पर चिह्न बदलता रहता है। 1 के ऊपर हानि बढ़ती है। 24 चरण या ±1000 के बाद रुकता है।|Para L = x² resta 2ηx. Con η = 1 el signo alterna. Por encima de 1 la pérdida crece. Se detiene tras 24 pasos o al superar ±1000.',
 [['rate','Learning rate η|सीखने की दर η|Tasa de aprendizaje η',.05,1.5,.05,.75],['start','Initial x|आरंभिक x|x inicial',-5,5,.5,4]]],
 ['classifier',3,'Decision boundary|निर्णय सीमा|Frontera de decisión',
 'Can changing only the intercept change predictions?|क्या केवल अंतःखंड बदलकर अनुमान बदल सकते हैं?|¿Cambiar solo la ordenada al origen puede cambiar predicciones?',true,
 'Predict class A above the line y = mx + b. Rings mark errors. Accuracy here measures this fixed sample only.|रेखा y = mx + b के ऊपर वर्ग A है। छल्ले त्रुटि दिखाते हैं। सटीकता इस नमूने की है।|Se predice A por encima de y = mx + b. Los anillos indican errores. La precisión solo describe esta muestra.',
 [['slope','Slope m|ढाल m|Pendiente m',-2,2,.05,-.45],['offset','Intercept b|अंतःखंड b|Intercepto b',-1,1,.05,.2],noised]],
 ['overfit',3,'Overfitting|ओवरफिटिंग|Sobreajuste',
 'Does zero training error guarantee zero test error?|क्या शून्य प्रशिक्षण त्रुटि से परीक्षण त्रुटि भी शून्य होगी?|¿Error cero al entrenar garantiza error cero al probar?',false,
 'Each bin predicts its training mean. With 24 bins each training point gets its own bin. Compare mean squared error on 120 unseen samples.|हर खंड प्रशिक्षण का औसत देता है। 24 खंडों पर हर बिंदु अलग है। 120 नए नमूनों की औसत वर्ग त्रुटि देखें।|Cada intervalo predice su media de entrenamiento. Con 24 intervalos cada punto tiene el suyo. Compara el error cuadrático medio en 120 muestras nuevas.',
 [['bins','Model bins|मॉडल खंड|Intervalos',1,24,1,5],noised,seed]]
]
return items.map(([key,group,title,question,answer,explanation,controls])=>({key,group:groups[group],title,question,answer,explanation,controls}))
})()
