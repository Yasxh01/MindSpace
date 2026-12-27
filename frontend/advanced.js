const Advanced=(()=>{
 const titles=['Pendulum','Elastic collision','Circular orbit','Equation explorer','Matrix transform','Code stepper','Trees & graphs','Train a model','Molecular geometry','Balance equations','Periodic trends','Circuit builder','Logic gates','Neural network · XOR','3D flight']
 const translatedTitles=[titles,
 ['लोलक','प्रत्यास्थ टक्कर','वृत्ताकार कक्षा','समीकरण','मैट्रिक्स रूपांतरण','कोड के चरण','वृक्ष और ग्राफ','मॉडल प्रशिक्षण','आणविक ज्यामिति','समीकरण संतुलन','आवर्त प्रवृत्तियाँ','परिपथ बनाएं','लॉजिक गेट','तंत्रिका नेटवर्क · XOR','3D उड़ान'],
 ['Péndulo','Colisión elástica','Órbita circular','Ecuaciones','Transformación matricial','Código paso a paso','Árboles y grafos','Entrenar un modelo','Geometría molecular','Equilibrar ecuaciones','Tendencias periódicas','Circuitos','Puertas lógicas','Red neuronal · XOR','Vuelo 3D']]
 const params=[
 [['Length (m)',1,10,3],['Gravity',1,25,10],['Angle °',1,12,10],['Time',0,100,10]],
 [['Mass A',1,10,3],['Mass B',1,10,1],['Time',0,100,40]],
 [['Radius (Earth radii)',2,20,5],['Time',0,100,20]],
 [['Lower limit',-4,0,-2],['Upper limit',1,5,3]],
 [['a',-3,3,1],['b',-3,3,1],['c',-3,3,0],['d',-3,3,1]],
 [['Step',0,30,2]],
 [['Depth',1,4,3],['Traversal',0,1,0],['Step',0,30,4]],
 [['Epochs',0,100,25],['Learning rate (%)',1,40,10]],
 [['Molecule',0,5,0],['Rotate °',0,360,42]],
 [['H₂',1,6,1],['O₂',1,6,1],['H₂O',1,6,1]],
 [['Atomic number',1,18,6]],
 [['Voltage (V)',1,12,6],['R₁ (Ω)',10,100,30],['R₂ (Ω)',10,100,60],['Parallel',0,1,0]],
 [['Gate',0,4,0],['A',0,1,1],['B',0,1,0]],
 [['Epochs',0,600,150],['Input A',0,1,0],['Input B',0,1,1]],
 [['Launch angle °',5,85,40],['Bearing °',0,360,35],['Camera rotation °',0,360,10],['Flight %',0,100,55]]
 ]
 const physics=[
  {
   title:'Spring oscillator|स्प्रिंग दोलन|Oscilador de resorte',
   prompt:'Double the mass. What happens to the period? Assume no friction.|द्रव्यमान दोगुना करने पर आवर्तकाल कैसे बदलेगा? घर्षण नहीं है।|Duplica la masa. ¿Cómo cambia el período sin fricción?',
   controls:[['Mass (kg)|द्रव्यमान (kg)|Masa (kg)',1,10,2],['Stiffness (N/m)|स्प्रिंग नियतांक (N/m)|Rigidez (N/m)',2,100,20],['Amplitude (cm)|आयाम (cm)|Amplitud (cm)',1,50,30],['Cycle (%)|चक्र (%)|Ciclo (%)',0,100,15]],
   animate:true,
   plot(m,k,cm,phase){
    const A=cm/100,w=Math.sqrt(k/m),T=2*Math.PI/w,x=A*Math.cos(phase*Math.PI/50)
    const X=260+300*x,E=k*A*A/2,U=k*x*x/2
    let s=line(32,40,32,123)+line(32,123,474,123)+line(260,24,260,145,'#aca3cb')
    const coil=Array.from({length:29},(_,j)=>[32+(X-62)*j/28,j===0||j===28?96:j%2?80:112])
    s+='<polyline fill="none" stroke="#6044bd" stroke-width="3" points="'+coil.join(' ')+'"/>'
    s+='<rect x="'+(X-30)+'" y="69" width="60" height="53" rx="7" fill="#ffba76"/>'+label(X,101,m+' kg')
    s+=label(260,19,'x = 0')+label(50,173,'U')+label(50,204,'K')
    for(const [y,p,color] of [[162,U/E,'#7353cc'],[193,1-U/E,'#10877e']])
     s+='<rect x="80" y="'+y+'" width="380" height="12" rx="6" fill="#eeeaf9"/><rect x="80" y="'+y+'" width="'+380*Math.max(0,p)+'" height="12" rx="6" fill="'+color+'"/>'
    return [s,'T = '+fmt(T)+' s · t = '+fmt(T*phase/100)+' s · x = '+fmt(x)+' m · F = '+fmt(-k*x)+' N\nU = '+fmt(U)+' J · K = '+fmt(E-U)+' J · E = '+fmt(E)+' J']
   }
  },
  {
   title:'Refraction & total internal reflection|अपवर्तन और पूर्ण आंतरिक परावर्तन|Refracción y reflexión interna total',
   prompt:'Send light from glass (1.50) to air (1.00). When does the transmitted ray disappear?|काँच (1.50) से हवा (1.00) में किरण कब बाहर नहीं निकलती?|Prueba vidrio (1.50) a aire (1.00). ¿Cuándo desaparece el rayo transmitido?',
   controls:[['Index n₁|अपवर्तनांक n₁|Índice n₁',1,2.5,1.5,0.01],['Index n₂|अपवर्तनांक n₂|Índice n₂',1,2.5,1,0.01],['Incidence (°)|आपतन कोण (°)|Incidencia (°)',0,89,35]],
   plot(n1,n2,angle){
    const rad=Math.PI/180,i=angle*rad,r=n1*Math.sin(i)/n2
    let s='<rect width="500" height="110" fill="#f1ebff"/><rect y="110" width="500" height="110" fill="#d4f4ef"/>'+line(0,110,500,110)+'<path d="M250 0V220" stroke="#56526a" stroke-dasharray="4 4"/>'
    s+=label(60,28,'n₁ = '+n1)+label(60,201,'n₂ = '+n2)
    const ray=(a,dir,color)=>{
     const length=Math.min(220,98/Math.max(0.001,Math.cos(a)))
     return line(250,110,250+length*Math.sin(a),110+dir*length*Math.cos(a),color)
    }
    s+=ray(-i,-1,'#6c42d6')
    if(n1!==n2)s+=ray(i,-1,'#c44d17')
    if(r<=1)s+=ray(Math.asin(r),1,'#075e5b')
    const critical=n1>n2?fmt(Math.asin(n2/n1)/rad)+'°':'—'
    return [s+dot(250,110,4),'θ₁ = '+angle+'° · θ₂ = '+(r>1?t('Total internal reflection|पूर्ण आंतरिक परावर्तन|Reflexión interna total'):fmt(Math.asin(r)/rad)+'°')+' · θc = '+critical]
   }
  },
  {
   title:'Standing waves|स्थायी तरंगें|Ondas estacionarias',
   prompt:'Count the stationary nodes, including the fixed ends. Change the harmonic.|दोनों स्थिर सिरों सहित नोड गिनें। हार्मोनिक बदलें।|Cuenta los nodos incluidos los extremos fijos. Cambia el armónico.',
   animate:true,
   controls:[['Length (m)|लंबाई (m)|Longitud (m)',1,10,4],['Wave speed (m/s)|तरंग चाल (m/s)|Velocidad (m/s)',1,100,40],['Harmonic|हार्मोनिक|Armónico',1,8,3],['Cycle (%)|चक्र (%)|Ciclo (%)',0,100,0]],
   plot(L,v,n,phase){
    const wavelength=2*L/n,f=v/wavelength
    let s=line(30,110,470,110,'#ada5c7')
    for(const [index,amp] of [-1,1,Math.cos(phase*Math.PI/50)].entries()){
     const pts=Array.from({length:241},(_,j)=>[30+440*j/240,fmt(110-69*amp*Math.sin(Math.PI*n*j/240))])
     s+='<polyline fill="none" stroke="'+(index===2?'#573bc0':'#b9addc')+'" stroke-width="'+(index===2?4:2)+'" points="'+pts.join(' ')+'"/>'
    }
    for(let j=0;j<=n;j++)s+=dot(30+440*j/n,110,5,'#dc5616')
    return [s+label(250,209,'L = '+L+' m'),'λ = '+fmt(wavelength)+' m · f = '+fmt(f)+' Hz · T = '+fmt(1/f)+' s · '+t('Nodes|नोड|Nodos')+' = '+(n+1)]
   }
  },
  {
   title:'Torque & balance|बल आघूर्ण और संतुलन|Torque y equilibrio',
   prompt:'Can unequal forces balance a weightless beam? Change the distances from the pivot.|बिना भार के डंडे पर असमान बल कैसे संतुलित होंगे? दूरियाँ बदलें।|¿Pueden fuerzas distintas equilibrar una barra sin peso? Cambia las distancias.',
   controls:[['Left force (N)|बायाँ बल (N)|Fuerza izquierda (N)',1,50,20],['Left arm (m)|बाईं दूरी (m)|Brazo izquierdo (m)',1,10,3],['Right force (N)|दायाँ बल (N)|Fuerza derecha (N)',1,50,10],['Right arm (m)|दाईं दूरी (m)|Brazo derecho (m)',1,10,6]],
   plot(F1,r1,F2,r2){
    const net=F1*r1-F2*r2
    let s='<path d="M250 129l-32 55h64Z" fill="#9984e7"/><rect x="20" y="117" width="460" height="14" rx="5" fill="#242036"/>'
    for(const [force,r,side,color] of [[F1,r1,-1,'#753bca'],[F2,r2,1,'#00796b']]){
     const x=250+side*r*20,y=92-force*1.35
     s+=line(x,y,x,112,color)+line(x,112,x-6,103,color)+line(x,112,x+6,103,color)+label(x,y-7,force+' N')+label(x,207,r+' m')
    }
    return [s,'τ = '+F1*r1+' − '+F2*r2+' = '+net+' N·m · '+t(net===0?'Balanced|संतुलित|Equilibrio':net>0?'Counterclockwise|वामावर्त|Antihorario':'Clockwise|दक्षिणावर्त|Horario')]
   }
  }
 ]
 const physicsStart=titles.length
 for(const experiment of physics){
  experiment.title.split('|').forEach((name,index)=>translatedTitles[index].push(name))
  params.push(experiment.controls)
 }
 const animated=i=>i<3||i===14||physics[i-physicsStart]?.animate
 const examples={3:'sin(x) + x^2/4',5:'n = 4\ntotal = 0\ntotal = total + n\nn = n - 1\nif n goto 3',7:'0,0\n1,2\n2,4\n3,6\n4,8'}
 const molecules=[
  {name:'Water',center:'O',outer:'H',bonds:2,lone:2},
  {name:'Carbon dioxide',center:'C',outer:'O',bonds:2,lone:0},
  {name:'Methane',center:'C',outer:'H',bonds:4,lone:0},
  {name:'Ammonia',center:'N',outer:'H',bonds:3,lone:1},
  {name:'Boron trifluoride',center:'B',outer:'F',bonds:3,lone:0},
  {name:'Sulfur hexafluoride',center:'S',outer:'F',bonds:6,lone:0}
 ]
 function vsepr(bonds,lone){
  const s3=1/Math.sqrt(3)
  const table={
   '2,0':['linear','180°',[[1,0,0],[-1,0,0]]],
   '2,1':['bent','~120°',[[.87,.5,0],[-.87,.5,0]]],
   '2,2':['bent','104.5°',[[.79,.61,0],[-.79,.61,0]]],
   '3,0':['trigonal planar','120°',[[0,-1,0],[.87,.5,0],[-.87,.5,0]]],
   '3,1':['trigonal pyramidal','107°',[[0,.35,.94],[.81,.35,-.47],[-.81,.35,-.47]]],
   '3,2':['T-shaped','90°',[[0,-1,0],[1,0,0],[0,1,0]]],
   '4,0':['tetrahedral','109.5°',[[1,1,1],[-1,-1,1],[1,-1,-1],[-1,1,-1]].map(v=>v.map(x=>x*s3))],
   '4,1':['seesaw','90°, 120°',[[0,-1,0],[0,1,0],[.87,0,.5],[-.87,0,.5]]],
   '4,2':['square planar','90°',[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]]],
   '5,0':['trigonal bipyramidal','90°, 120°',[[0,-1,0],[0,1,0],[1,0,0],[-.5,0,.87],[-.5,0,-.87]]],
   '5,1':['square pyramidal','90°',[[0,-1,0],[1,.2,0],[-1,.2,0],[0,.2,1],[0,.2,-1]]],
   '6,0':['octahedral','90°',[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]]
  }
  if(table[bonds+','+lone])return table[bonds+','+lone]
  const pts=Array.from({length:bonds},(_,k)=>[Math.cos(2*Math.PI*k/bonds),Math.sin(2*Math.PI*k/bonds)*0.5,Math.sin(2*Math.PI*k/bonds)*0.86])
  return [bonds+'-coordinate',Math.round(360/Math.max(2,bonds))+'°',pts]
 }
 const fmt=x=>Number(x.toFixed(4))
 const dot=(x,y,r=5,color='#5941c0')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`
 const line=(x,y,u,v,color='#0c8a87')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${color}" stroke-width="2.5"/>`
 const label=(x,y,s)=>`<text text-anchor="middle" x="${x}" y="${y}" fill="#272144" font-size="15">${s}</text>`
 const math={sin:Math.sin,cos:Math.cos,sqrt:Math.sqrt,abs:Math.abs,exp:Math.exp,log:Math.log}
 function expression(source){
   const tokens=source.match(/[0-9]+(?:\.\d+)?|[a-z]+|\S/g)||[]
   if(tokens.length>90)throw Error('Use a shorter expression')
   let pos=0
   function parse(min){
     const token=tokens[pos++]
     let left
     if(token==='-'){const operand=parse(3);left=env=>-operand(env)}
     else if(token==='('||Object.hasOwn(math,token)){
       if(token!=='('&&tokens[pos++]!=='(')throw Error('Expected (')
       const inner=parse(0)
       if(tokens[pos++]!==')')throw Error('Expected )')
       left=token==='('?inner:env=>math[token](inner(env))
     }else if(token&&/^[a-z]+$/.test(token))left=env=>{
       if(!Object.hasOwn(env,token))throw Error('Unknown variable')
       return env[token]
     }
     else if(Number.isFinite(Number(token)))left=()=>Number(token)
     else throw Error('Check your expression')
     while(pos<tokens.length){
       const op=tokens[pos],prec={'+':1,'-':1,'*':2,'/':2,'^':3}[op]
       if(!Number.isInteger(prec)||prec<min)break
       pos++
       const a=left,b=parse(prec+(op==='^'?0:1))
       left=env=>{
         const x=a(env),y=b(env)
         return op==='+'?x+y:op==='-'?x-y:op==='*'?x*y:op==='/'?x/y:x**y
       }
     }
     return left
   }
   const fn=parse(0)
   if(pos!==tokens.length)throw Error('Use explicit multiplication, e.g. 2*x')
   return fn
 }
 function run(code,limit){
   const env=Object.create(null),lines=code.trim().split('\n')
   let pc=0
   for(let i=0;i<limit&&pc<lines.length;i++){
     const s=lines[pc].trim(),jump=s.match(/^if ([a-z]+) goto (\d+)$/),assign=s.match(/^([a-z]+)\s*=\s*(.+)$/)
     if(jump&&Object.hasOwn(env,jump[1])&&Number(jump[2])>0&&Number(jump[2])<=lines.length)pc=env[jump[1]]?Number(jump[2])-1:pc+1
     else if(assign){
       const result=expression(assign[2])(env)
       if(!Number.isFinite(result))throw Error('Non-finite result')
       env[assign[1]]=result
       pc++
     }else throw Error('Line '+(pc+1)+': use a variable assignment or if n goto 3')
   }
   return (pc===lines.length?'Finished':'Next line '+(pc+1))+' · '+JSON.stringify(env)
 }
 function draw(i,[a,b,c,d],source){
   let s='',info=''
   if(i>=physicsStart){
     [s,info]=physics[i-physicsStart].plot(a,b,c,d)
   }else if(i===0){
     const omega=Math.sqrt(b/a),angle=c*Math.PI/180*Math.cos(d/10*omega),x=250+16*a*Math.sin(angle),y=20+16*a*Math.cos(angle)
     s=line(250,20,x,y)+dot(x,y,13)+dot(250,20)
     info='Small-angle period '+fmt(2*Math.PI/omega)+' s · t = '+d/10+' s · θ = '+fmt(angle*180/Math.PI)+'°'
   }else if(i===1){
     const v=(a-b)/(a+b),w=2*a/(a+b),t=c-50
     s=dot(230+(t<=0?3*t:t*v*2),110,16)+dot(262+Math.max(0,t)*w*2,110,16,'#dc683d')
     info='1-D • initial velocities 1, 0 m/s • after impact '+fmt(v)+', '+fmt(w)+' m/s • momentum '+a+' kg·m/s'
   }else if(i===2){
     const r=a*6371,period=2*Math.PI*Math.sqrt(r**3/398600),angle=2*Math.PI*b/100
     s=dot(250,112,95/a)+'<circle cx="250" cy="112" r="95" fill="none" stroke="#777"/>'+dot(250+95*Math.cos(angle),112+95*Math.sin(angle),7,'#d55a35')
     info='Ideal circular orbit · '+fmt(period/3600)+' hours · speed '+fmt(Math.sqrt(398600/r))+' km/s · t = '+fmt(period*b/100)+' s'
   }else if(i===3){
     const f=expression(source)
     let sum=0,last
     s=line(0,110,500,110)+line(250,0,250,220)
     for(let k=0;k<=500;k++){
       const x=k/50-5,y=f({x})
       if(Number.isFinite(y)&&Math.abs(y)<=10){
         if(last)s+=line(k-1,last,k,110-y*10,'#5941c0')
         if(x>=a&&x<=b&&k%5===0)s+=line(k,110,k,110-y*10,'#99a2dd')
         last=110-y*10
       }else last=undefined
     }
     for(let k=0;k<1000;k++)sum+=f({x:a+(k+.5)*(b-a)/1000})*(b-a)/1000
     info='x ∈ [−5,5] · y ∈ [−10,10] · midpoint integral ≈ '+(Number.isFinite(sum)?fmt(sum):'undefined')+' · use continuous functions on the interval'
   }else if(i===4){
     const poly=(m,n,p,q,color)=>'<polygon points="'+[[0,0],[1,0],[1,1],[0,1]].map(([x,y])=>[250+(x*m+y*n)*17,110-(p*x+q*y)*17].join(',')).join(' ')+'" stroke="'+color+'" fill="'+color+'" fill-opacity=".25" stroke-width="2"/>'
     s=line(0,110,500,110)+line(250,0,250,220)+poly(1,0,0,1,'#2d988a')+poly(a,b,c,d,'#6245ba')
     info='[['+a+', '+b+'], ['+c+', '+d+']] · determinant '+(a*d-b*c)+' · area scale '+Math.abs(a*d-b*c)
   }else if(i===5)info=run(source,a)
   else if(i===6){
     const order=[],pos=n=>{const k=Math.floor(Math.log2(n));return [(n-2**k+.5)*500/2**k,22+k*44]}
     function visit(n){if(n>=2**(a+1))return;order.push(n);visit(n*2);visit(n*2+1)}
     visit(1)
     if(!b)order.sort((x,y)=>x-y)
     for(const n of order)if(n>1)s+=line(...pos(n>>1),...pos(n))
     for(const n of order)s+=dot(...pos(n),11,order.indexOf(n)<=c?'#9ce5cf':'#dacff7')+label(pos(n)[0],pos(n)[1]+5,n)
     info=(b?'Depth first':'Breadth first')+' · '+order.slice(0,c+1).join(' → ')
   }else if(i===7){
     const rows=source.trim().split(/\r?\n/).map(row=>row.split(',').map(v=>v.trim()===''?NaN:Number(v)))
     if(rows.length<2||rows.length>500||rows.some(r=>r.length!==2||!r.every(v=>Number.isFinite(v)&&Math.abs(v)<1e6)))throw Error('Provide 2–500 numeric x,y rows without headers.')
     const sx=Math.max(1,...rows.map(([x])=>Math.abs(x))),sy=Math.max(1,...rows.map(([,y])=>Math.abs(y)))
     let m=0,q=0
     const data=rows.map(([x,y])=>[x/sx,y/sy])
     for(let k=0;k<a;k++){
       let dm=0,dq=0
       for(const [x,y] of data){const e=m*x+q-y;dm+=e*x;dq+=e}
       m-=2*b/100*dm/data.length;q-=2*b/100*dq/data.length
     }
     s=line(30,110-95*(q-m),470,110-95*(q+m))+data.map(([x,y])=>dot(250+x*220,110-y*95)).join('')
     info='Linear neuron · y = '+fmt(m*sy/sx)+'x + '+fmt(q*sy)+' · training MSE '+fmt(data.reduce((z,[x,y])=>z+((m*x+q-y)*sy)**2,0)/data.length)
   }else if(i===8){
     const mol=molecules[a]||molecules[0]
     const [shape,angle,points]=vsepr(mol.bonds,mol.lone)
     const theta=b*Math.PI/180,atoms=points.map(([x,y,z])=>[250+90*(x*Math.cos(theta)-z*Math.sin(theta)),105+y*90,x*Math.sin(theta)+z*Math.cos(theta)])
     atoms.forEach(([x,y])=>s+=line(250,105,x,y))
     atoms.push([250,105,0,true])
     atoms.sort((u,v)=>u[2]-v[2]).forEach(([x,y,z,center])=>s+=dot(x,y,(center?26:17)+z*5,center?'#9f96ff':'#83d6ce')+label(x,y+4,center?mol.center:mol.outer))
     info=mol.name+' ('+mol.center+(mol.bonds>1?mol.outer+mol.bonds:mol.outer)+') · '+shape+' · '+angle+(mol.lone?' · '+mol.lone+' lone pair'+(mol.lone>1?'s':''):'')
   }else if(i===9){
     info=a+' H₂ + '+b+' O₂ → '+c+' H₂O · '+(2*a===2*c&&2*b===c?'Balanced':'Check atom counts')
     s=label(250,85,'Hydrogen   '+2*a+'  →  '+2*c)+label(250,140,'Oxygen   '+2*b+'  →  '+c)
   }else if(i===10){
     const symbol='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar'.split(' ')[a-1]
     let left=a
     for(let k=1;k<=3&&left;k++){
       const count=Math.min(left,k===1?2:8)
       s+='<circle cx="250" cy="110" r="'+k*33+'" fill="none" stroke="#8d8aba"/>'
       for(let j=0;j<count;j++)s+=dot(250+k*33*Math.sin(2*Math.PI*j/count),110+k*33*Math.cos(2*Math.PI*j/count))
       left-=count
     }
     s+=label(250,115,symbol)
     info='Shell model · period '+(a<=2?1:a<=10?2:3)+' · outer electrons '+(a<=2?a:a<=10?a-2:a-10)
   }else if(i===11){
     const r=d?b*c/(b+c):b+c
     const resistor=(x,y,v)=>'<rect x="'+(x-45)+'" y="'+(y-18)+'" width="90" height="36" fill="#e5ddfc" stroke="#6041be"/>'+label(x,y+5,v+' Ω')
     s=line(60,55,440,55)+line(440,55,440,185)+line(440,185,60,185)+line(60,55,60,185)+label(29,127,a+'V')+(d?line(60,115,440,115)+resistor(250,55,b)+resistor(250,115,c):resistor(150,55,b)+resistor(350,55,c))
     info=(d?'Parallel':'Series')+' · R = '+fmt(r)+' Ω · total current '+fmt(a/r)+' A'
   }else if(i===13){
     const hidden=[[.4,.1,.2],[-.7,.8,-.3],[.3,-.9,.1],[.5,.6,-.1]]
     const out=[.5,-.4,.7,-.25,.05]
     const forward=(x,y)=>{
       const h=hidden.map(([u,v,w])=>Math.tanh(u*x+v*y+w))
       return [h,1/(1+Math.exp(-h.reduce((sum,v,j)=>sum+v*out[j],out[4])))]
     }
     const samples=[[0,0,0],[1,0,1],[0,1,1],[1,1,0]]
     for(let step=0;step<a;step++)for(const [x,y,target] of samples){
       const [h,pred]=forward(x,y)
       const delta=.18*(pred-target)
       h.forEach((v,j)=>{
         const grad=delta*out[j]*(1-v*v)
         hidden[j][0]-=grad*x
         hidden[j][1]-=grad*y
         hidden[j][2]-=grad
         out[j]-=delta*v
       })
       out[4]-=delta
     }
     const [h,pred]=forward(b,c)
     const weight=(x,y,u,v,w)=>line(x,y,u,v,w<0?'#c45317':'#007769').replace('stroke-width="2.5"','stroke-width="'+Math.min(6,.6+Math.abs(w))+'"')
     hidden.forEach((row,j)=>{
       const y=30+j*52
       s+=weight(60,70,240,y,row[0])+weight(60,150,240,y,row[1])+weight(240,y,440,110,out[j])
     })
     const neuron=(x,y,v)=>dot(x,y,24,'#e3dcff')+label(x,y,v)
     s+=neuron(60,70,b)+neuron(60,150,c)+neuron(440,110,pred.toFixed(2))+h.map((v,j)=>neuron(240,30+j*52,v.toFixed(2))).join('')
     const loss=-samples.reduce((sum,[x,y,target])=>{
       const p=forward(x,y)[1]
       return sum+Math.log(Math.max(1e-12,target?p:1-p))
     },0)/4
     info='2 → 4 tanh → sigmoid · teal positive weights, orange negative · target '+(b^c)+' · output '+fmt(pred)+' · cross-entropy '+fmt(loss)
   }else if(i===14){
     const rad=Math.PI/180,speed=20,g=9.81,flight=2*speed*Math.sin(a*rad)/g
     const project=(x,y,z)=>{
       const u=x*Math.cos(c*rad)-z*Math.sin(c*rad)
       const v=x*Math.sin(c*rad)+z*Math.cos(c*rad)
       return [250+4*u,122-4*y+1.9*v]
     }
     for(let offset=-40;offset<=40;offset+=10){
       s+=line(...project(offset,0,-40),...project(offset,0,40),'#e2e2f2')+line(...project(-40,0,offset),...project(40,0,offset),'#e2e2f2')
     }
     const at=k=>{
       const time=flight*k/100,r=speed*Math.cos(a*rad)*time
       return [r*Math.cos(b*rad),Math.max(0,speed*Math.sin(a*rad)*time-g*time*time/2),r*Math.sin(b*rad)]
     }
     for(let k=1;k<=100;k++)s+=line(...project(...at(k-1)),...project(...at(k)),k>d?'#bdb3e5':'#5235c3')
     const [x,y,z]=at(d)
     s+=line(...project(x,0,z),...project(x,y,z))+dot(...project(x,y,z),7,'#e65c27')
     info='20 m/s · g = 9.81 m/s² · t = '+fmt(flight*d/100)+' s · position (x, height, z) = '+[x,y,z].map(fmt).join(', ')+' m'
   }else{
     const value=[b&&c,b||c,b^c,!b,!(b&&c)][a]
     info=['AND','OR','XOR','NOT A','NAND'][a]+' · output '+Number(value)
     s=label(250,90,info)+dot(250,145,20,value?'#008774':'#adaebb')
   }
   return (s?'<svg class="plot" viewBox="0 0 500 220" role="img" aria-label="'+translatedTitles[lang][i]+'">'+s+'</svg>':'')+'<pre>'+escapeText(info)+'</pre>'
 }
 function physicsTiles(){
   return physics.map(({title,prompt},i)=>'<button class="labTile set0" data-physics="'+(physicsStart+i)+'"><span>'+t(title)+icon('arrow')+'</span><span>'+t(prompt)+'</span></button>').join('')
 }
 function view(){return '<section class="sheet" id="advanced"><small>' + t('Experiment studio|प्रयोगशाला|Laboratorio') + '</small><h2>' + t('Build your own example|अपना उदाहरण बनाएँ|Crea tu propio ejemplo') + '</h2><label>' + t('Experiment|प्रयोग|Experimento') + '<select id="mode">'+translatedTitles[lang].map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')+'</select></label><div id="bench"></div></section>'}
 function mount(){
   const box=document.getElementById('advanced')
   if(!box)return
   let frame=0
   const q=s=>box.querySelector(s)
   function setup(molVal){
     cancelAnimationFrame(frame)
     const i=+q('#mode').value
     if(i===8)params[8][0][2]=molecules.length-1
     const molPicker=i===8?'<label>'+t('Choose molecule|अणु चुनें|Elegir molécula')+' <select id="molSelect">'+molecules.map((m,idx)=>'<option value="'+idx+'" '+((molVal??params[8][0][3])===idx?'selected':'')+'>'+escapeText(m.name)+' ('+escapeText(m.center+m.outer+m.bonds)+')</option>').join('')+'</select></label>':''
     const molForm=i===8?'<form id="molForm" class="mol-form"><strong>'+t('Add your own molecule|अपना अणु जोड़ें|Agrega tu propia molécula')+'</strong><div class="mol-grid"><input name="name" required maxlength="30" placeholder="'+t('Name (e.g. Ozone)|नाम (जैसे: ओज़ोन)|Nombre (ej. Ozono)')+'"><input name="center" required maxlength="3" placeholder="'+t('Center (e.g. S)|केंद्र (जैसे: S)|Centro (ej. S)')+'"><input name="outer" required maxlength="3" placeholder="'+t('Outer (e.g. F)|बाहरी (जैसे: F)|Exterior (ej. F)')+'"><input name="bonds" type="number" min="2" max="6" value="3" title="Bonds"><input name="lone" type="number" min="0" max="2" value="1" title="Lone pairs"><button class="pill" type="submit">'+t('Add molecule|अणु जोड़ें|Agregar molécula')+'</button></div></form>':''
     q('#bench').innerHTML=(examples[i]?'<label>'+(i===3?'f(x) · use + − * / ^ and sin, cos, sqrt, exp, log':i===5?'Mini language · assignments and conditional jumps':'Training data · x,y')+'<textarea maxlength="12000" rows="5">'+examples[i]+'</textarea></label>':'')+
       (i===7?'<input type="file" accept=".csv" aria-label="CSV">':'')+molPicker+'<div class="schoolGrid">'+params[i].map(([name,min,max,value,step=1],idx)=>'<label>'+t(name)+' <output></output><input type="range" step="'+step+'" min="'+min+'" max="'+max+'" value="'+(i===8&&idx===0&&molVal!==undefined?molVal:value)+'"></label>').join('')+'</div>'+
       (physics[i-physicsStart]?'<p class="physics-prompt">'+t(physics[i-physicsStart].prompt)+'</p>':'')+
      (animated(i)?'<button class="pill" id="simulate">' + t('Play / pause|चलाएँ / रोकें|Reproducir / pausar') + '</button>':'')+'<div class="viz"></div>'+molForm
     const controls=[...box.querySelectorAll('input[type=range]')]
     function paint(){
       const values=controls.map(el=>{el.previousElementSibling.textContent=el.value;return +el.value})
       if(i===8&&q('#molSelect'))q('#molSelect').value=String(values[0])
       try{q('.viz').innerHTML=draw(i,values,q('textarea')?.value)}catch(e){q('.viz').textContent=e.message}
     }
     q('#bench').oninput=paint
     if(i===8){
       q('#molSelect').onchange=e=>{controls[0].value=e.target.value;paint()}
       q('#molForm').onsubmit=e=>{
         e.preventDefault()
         const f=new FormData(e.target)
         const name=String(f.get('name')||'').trim(),center=String(f.get('center')||'').trim(),outer=String(f.get('outer')||'').trim()
         const bonds=Math.max(2,Math.min(6,Number(f.get('bonds'))||2)),lone=Math.max(0,Math.min(2,Number(f.get('lone'))||0))
         if(!name||!center||!outer)return
         molecules.push({name,center,outer,bonds,lone})
         setup(molecules.length-1)
       }
     }
     if(i===7)q('input[type=file]').onchange=async e=>{
       const file=e.target.files[0],text=q('textarea')
       if(!file||file.size>12000){q('.viz').textContent='Choose a CSV under 12 KB';return}
       text.value=await file.text()
       if(text.isConnected)paint()
     }
     if(animated(i))q('#simulate').onclick=()=>{
       if(frame){cancelAnimationFrame(frame);frame=0;return}
       let start=performance.now()
       function step(now){
         if(!box.isConnected)return
         const slider=controls.at(-1)
         if(now-start>=65){slider.value=(+slider.value+1)%101;paint();start=now}
         frame=requestAnimationFrame(step)
       }
       frame=requestAnimationFrame(step)
     }
     frame=0
     paint()
   }
   document.querySelectorAll('[data-physics]').forEach(button=>button.onclick=()=>{
     q('#mode').value=button.dataset.physics
     setup()
     q('#mode').focus({preventScroll:true})
     box.scrollIntoView({block:'start'})
   })
   box.onchange=e=>{e.stopPropagation();if(e.target===q('#mode'))setup()}
   box.oninput=e=>e.stopPropagation()
   setup()
 }
 return {view,mount,physicsTiles,expression,run,draw,titles}
})()
