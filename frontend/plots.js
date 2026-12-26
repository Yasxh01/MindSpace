const LabPlots=(()=>{
const M=LabModels, ink='#4433b9', mint='#007769', orange='#c45317'
const fmt=x=>Math.abs(x)<1e-8?'0':Number(x.toFixed(3)).toString()
const line=(x,y,u,v,c,dash='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="2" stroke-dasharray="${dash}"/>`
const dot=(x,y,c,r=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
function arrow(x,y,u,v,c){
 const a=Math.atan2(v-y,u-x)
 return line(x,y,u,v,c)+(Math.hypot(x-u,y-v)>5?`<path d="M-10 -5L2 0L-10 5Z" fill="${c}" transform="translate(${u} ${v}) rotate(${a*180/Math.PI})"/>`:'')
}
function graph(x0,x1,y0,y1,draw,labels=true){
 const X=x=>48+420*(x-x0)/(x1-x0),Y=y=>260-226*(y-y0)/(y1-y0)
 let grid=''
 for(let i=0;i<=4;i++){
   const x=x0+(x1-x0)*i/4,y=y0+(y1-y0)*i/4
   grid+=line(X(x),34,X(x),260,'#e5e5f1')+line(48,Y(y),468,Y(y),'#e5e5f1')
   if(labels&&i%2===0)grid+='<text x="'+X(x)+'" y="285" text-anchor="middle">'+Number(x.toPrecision(3))+'</text><text x="41" y="'+(Y(y)+5)+'" text-anchor="end">'+Number(y.toPrecision(3))+'</text>'
 }
 if(x0<=0&&x1>=0)grid+=line(X(0),34,X(0),260,'#abaac8')
 if(y0<=0&&y1>=0)grid+=line(48,Y(0),468,Y(0),'#abaac8')
 const path=(points,c=ink,dash='')=>'<polyline fill="none" stroke="'+c+'" stroke-width="3" stroke-dasharray="'+dash+'" points="'+points.map(([x,y])=>X(x)+','+Y(y)).join(' ')+'"/>'
 const curve=(f,c,dash)=>path(Array.from({length:161},(_,i)=>{
   const x=x0+(x1-x0)*i/160
   return [x,f(x)]
 }),c,dash)
 return svg('500 300',grid+'<svg x="48" y="34" width="420" height="226" viewBox="48 34 420 226" overflow="hidden">'+draw({X,Y,path,curve})+'</svg>')
}
function metrics(...list){
 return '<div class="measures">'+list.map(([k,v])=>'<div><span>'+t(k)+'</span><strong>'+v+'</strong></div>').join('')+'</div>'
}
function chart(title,visual,legend=''){
 return '<figure><figcaption>'+t(title)+'</figcaption>'+visual+'<div class="legend">'+t(legend)+'</div></figure>'
}
const nums=[5,2,8,4,6,1,7,3]
function frames(key,p){
 if(key==='recursion')return M.factorial(p.n)
 if(key==='sort')return M.sortTrace([nums,[...nums].sort(),[...nums].sort().reverse()][p.order],p.method)
 if(key==='binary')return M.binary(p.n,p.target)
 if(key==='descent')return M.descent(p,24)
}
function render(key,p,i,trace){
 if(key==='flight'){
   const b=M.flight(p,i/100)
   const reference={...p,g:9.81}
   const earth=M.flight(reference,1)
   const width=Math.max(earth.range,b.range),height=Math.max(earth.height,b.height)
   const scene=graph(-width*.08-1,width*1.18+1,-height*.25,height*1.28,({X,Y,path})=>{
     const x=X(b.x),y=Y(b.y)
     const points=Array.from({length:101},(_,j)=>{const q=M.flight(p,j/100);return [q.x,q.y]})
     const baseline=Array.from({length:101},(_,j)=>{const q=M.flight(reference,j/100);return [q.x,q.y]})
     return (p.g===9.81?'':path(baseline,'#a55985','3 5'))+path(points,'#9893bd','5 5')+path(points.slice(0,i+1))+
       arrow(x,y,x+b.vx*1.45,y-b.vy*1.45,mint)+arrow(x,y,x,y+10+p.g*1.6,orange)+dot(x,y,ink,7)
   })
   const times=graph(0,b.duration,0,b.height*1.1,({X,Y,path})=>{
     const list=Array.from({length:i+1},(_,j)=>{const q=M.flight(p,j/100);return [q.time,q.y]})
     return path(list,mint)+dot(X(b.time),Y(b.y),ink)
   })
   return chart('Trajectory · x, y (m)|पथ · x, y (m)|Trayectoria · x, y (m)',scene,'Green → velocity · Orange ↓ acceleration (schematic)|हरा → वेग · नारंगी ↓ त्वरण (सांकेतिक)|Verde → velocidad · Naranja ↓ aceleración (esquema)')+
   (p.g===9.81?'':'<p>'+t('Pink dots · Earth reference|गुलाबी बिंदु · पृथ्वी|Puntos rosas · Tierra')+' (9.81 m/s²)</p>')+
   metrics(['t (s)',fmt(b.time)],['(x, y) m',fmt(b.x)+', '+fmt(b.y)],['(vₓ, vᵧ) m/s',fmt(b.vx)+', '+fmt(b.vy)],['aᵧ (m/s²)',fmt(b.ay)],['Peak (m)|शीर्ष (m)|Altura máxima (m)',fmt(b.height)],['Range (m)|दूरी (m)|Alcance (m)',fmt(b.range)])+
     chart('Height (m) vs time (s)|समय (s) और ऊँचाई (m)|Altura (m) y tiempo (s)',times)
 }
 if(key==='recursion'){
   const f=trace[i]
   const code=['factorial(n)','  if n == 0','    return 1','  child = factorial(n − 1)','  return n × child','output result']
   return '<div class="memory"><div><b>'+t('Execution|निष्पादन|Ejecución')+'</b>'+code.map((s,k)=>'<code class="'+(k===f.line?'currentLine':'')+'">'+(k+1)+'  '+s+'</code>').join('')+'</div><div><b>'+t('Stack · top first|स्टैक · शीर्ष पहले|Pila · cima primero')+'</b>'+
    f.stack.slice().reverse().map((n,j)=>'<div class="frame '+(j?'':'topFrame')+'">#'+(f.stack.length-j)+' · n = '+n+(j?' · × ?':f.line===4?' · child = '+f.result/n:'')+'</div>').join('')+'</div></div>'+
    metrics(['n',f.stack.at(-1)??'—'],['Frames|फ्रेम|Marcos',f.stack.length],['Return|वापसी|Retorno',f.result??'—'])
 }
 if(key==='sort'){
   const f=trace[i]
   return chart('Array|ऐरे|Lista',svg('480 245',f.a.map((n,j)=>{
     const on=f.i===j||f.j===j
     return '<rect x="'+(j*59+9)+'" y="'+(217-n*23)+'" width="48" height="'+n*23+'" fill="'+(on?orange:ink)+'" rx="6"/><text x="'+(j*59+33)+'" y="'+(208-n*23)+'" text-anchor="middle">'+n+'</text>'
   }).join('')),['Ready|तैयार|Inicio','Compare|तुलना|Comparar','Swap|बदलें|Intercambiar','Sorted|क्रमबद्ध|Ordenada'][f.line])+
   metrics(['Comparisons|तुलनाएँ|Comparaciones',f.comparisons],['Swaps|बदलाव|Intercambios',f.swaps],['i, j',f.i===undefined?'—':f.i+', '+f.j])+'<p>['+f.a.join(', ')+']</p>'
 }
 if(key==='binary'){
   const {low,mid,high}=trace[i]
   return '<div class="cells">'+Array.from({length:p.n},(_,j)=>'<span class="'+(j+1===mid?'probe':j+1<low||j+1>high?'out':'')+'">'+(j+1)+'</span>').join('')+'</div>'+
     metrics(['low',low],['mid',mid],['high',high],['mid : target',mid+(mid===p.target?' = ':mid<p.target?' &lt; ':' > ')+p.target])
 }
 if(key==='calculus'){
   const {f,y,tangent,secant}=M.slope(p)
   return chart('f(x) = '+M.functions[p.curve][2],graph(-3,3,-7,10,({X,Y,curve})=>curve(f,ink)+curve(z=>y+secant*(z-p.x),orange,'7 6')+curve(z=>y+tangent*(z-p.x),mint)+dot(X(p.x),Y(y),ink)+dot(X(p.x+p.h),Y(f(p.x+p.h)),orange)),
   'Green tangent · Dashed secant|हरी स्पर्शरेखा · टूटा छेदक|Tangente verde · Secante discontinua')+metrics(['f(x)',fmt(y)],['f′(x)',fmt(tangent)],['Δf / h',fmt(secant)])
 }
 if(key==='probability'){
   const {eligible,both,expected,points}=M.probability(p,i)
   return chart('P(A ∣ B) · n',graph(0,500,0,1,({path})=>path([[0,expected],[500,expected]],orange,'6 4')+path(points,ink)),
     'Dashed line = theory|टूटी रेखा = सिद्धांत|Línea discontinua = teoría')+
     metrics(['n',i],['A ∩ B / B',both+' / '+eligible],['Sample|नमूना|Muestra',eligible?fmt(both/eligible):'—'],['12 / '+p.group,fmt(expected)])
 }
 if(key==='vector'){
   const {u,v,c,s}=M.transform(p)
   return chart('R(θ) · (x, y)',graph(-10,10,-5.38,5.38,({X,Y})=>arrow(X(0),Y(0),X(p.x),Y(p.y),ink)+arrow(X(0),Y(0),X(u),Y(v),mint)),
   'Purple input · Green result|बैंगनी इनपुट · हरा परिणाम|Entrada morada · Resultado verde')+metrics(['(x′, y′)',fmt(u)+', '+fmt(v)],['‖v‖ → ‖v′‖',fmt(Math.hypot(p.x,p.y))+' → '+fmt(Math.hypot(u,v))],['M','['+fmt(c)+', '+fmt(-s)+'] ['+fmt(s)+', '+fmt(c)+']'])
 }
 if(key==='fraction'){
   const pie=(cx,n)=>Array.from({length:n},(_,j)=>{
     const a=2*Math.PI/n
     return `<path transform="translate(${cx} 104) rotate(${360*j/n})" d="M0 0L0 -93A93 93 0 0 1 ${93*Math.sin(a)} ${-93*Math.cos(a)}Z" fill="${j?'#ffdfab':orange}" stroke="white" stroke-width="3"/>`
   }).join('')
   return chart('1/4   ·   1/'+p.n,svg('460 210',pie(110,4)+pie(350,p.n)))+metrics(['1/4','25%'],['1/'+p.n,fmt(100/p.n)+'%'])
 }
 if(key==='descent'){
   const history=trace.slice(0,i+1),x=trace[i],a=Math.max(1,...history.map(Math.abs))*1.15
   return chart('L(x) = x²',graph(-a,a,0,a*a,({curve,X,Y,path})=>curve(z=>z*z,ink)+path(history.map(z=>[z,z*z]),orange,'5 3')+dot(X(x),Y(x*x),mint,7)))+
    metrics(['x',fmt(x)],['∇L',fmt(2*x)],['L',fmt(x*x)])+chart('L · '+t('Iteration|चरण|Iteración'),graph(0,trace.length-1,0,a*a,({path})=>path(history.map((z,k)=>[k,z*z]),mint)))
 }
 if(key==='classifier'){
   const pts=M.classifier(p)
   return chart('y = mx + b',graph(-1,1,-1,1,({curve,X,Y})=>curve(x=>p.slope*x+p.offset,ink)+pts.map(q=>{
     const x=X(q.x),y=Y(q.y)
     return (q.correct?'':dot(x,y,'#282244',9)+dot(x,y,'white',7))+(q.label?dot(x,y,mint):`<rect x="${x-4}" y="${y-4}" width="8" height="8" fill="${orange}"/>`)
   }).join('')),'● A   ■ B')+metrics(['Accuracy|सटीकता|Precisión',fmt(100*pts.filter(q=>q.correct).length/pts.length)+'%'],['Errors|त्रुटियाँ|Errores',pts.filter(q=>!q.correct).length])
 }
 const {train,test,means,trainError,testError}=M.fit(p)
 return chart('ŷ(x)',graph(0,1,-2.2,2.2,({X,Y,path})=>test.map(([x,y])=>dot(X(x),Y(y),'#bcc0da',2.4)).join('')+
   path(means.flatMap((y,j)=>[[j/p.bins,y],[(j+1)/p.bins,y]]),ink)+train.map(([x,y])=>dot(X(x),Y(y),orange,4)).join('')),
   'Orange training · Gray test|नारंगी प्रशिक्षण · धूसर परीक्षण|Naranja entrenamiento · Gris prueba')+
   metrics(['Training MSE|प्रशिक्षण MSE|ECM entrenamiento',fmt(trainError)],['Test MSE|परीक्षण MSE|ECM prueba',fmt(testError)])
}
return {render,frames}
})()
