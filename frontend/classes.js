const Classes=(()=>{
 const esc=v=>escapeText(String(v??'')).replaceAll('"','&quot;').replaceAll("'",'&#39;')
 const aiTimes=[]
 const api=async(action,fields={})=>{
   if(action==='gemini'){aiTimes.push(Date.now());if(aiTimes.length>8)aiTimes.shift()}
   const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...fields,actor:state.user?.id,action})})
   const data=await res.json()
   if(!res.ok)throw Error(data.error||'Connection failed')
   return data
 }
 let socket,retry,dirty=false
 let state={user:null},current=0,join=false,role='student',timer,rev=0,status='',presenting=0,pending=false
 const enabled=!!document.querySelector?.('meta[name="mindtrace-server"]')
 const who=()=>state.user
 const aiReady=()=>!!state.gemini&&!!who()
 const ask=async fields=>(await api('gemini',{lang,...fields})).text
 function aiButton(mode,label,notice){
   if(!aiReady())return ''
   return '<div class="ai-help"><button type="button" class="pill" data-ai="'+mode+'">Gemini · '+t(label)+'</button><small>'+t(notice)+'</small><div aria-live="polite"></div></div>'
 }
 function bindAI(host,fields,onSuccess){
   const button=host.querySelector('[data-ai]')
   if(!button)return
   const out=button.parentElement.querySelector('[aria-live]')
   button.onclick=async e=>{
     e.stopPropagation()
     button.disabled=true
     out.textContent=t('Thinking…|सोच रहा हूँ…|Pensando…')
     try{
       const request=fields()
       out.textContent=await ask({mode:button.dataset.ai,...request})
       onSuccess?.(request,out.textContent)
     }catch(err){out.textContent=err.message}
     finally{button.disabled=false}
   }
 }
 const account=()=>state.user?.id||'guest'
 const teacher=()=>who()?.role==='teacher'
 const active=()=>state.classes?.find(c=>c.id===current)||state.classes?.[0]
 const action=(key,label,data='')=>'<button type="button" class="pill" data-do="'+key+'" data-value="'+esc(data)+'">'+label+'</button>'
 const field=(name,title,extra='required')=>'<label>'+title+'<input name="'+name+'" '+extra+'></label>'
 const submit=(text)=>'<button class="solid" type="submit">'+text+'</button>'
 const form=(op,body)=>'<form data-op="'+op+'">'+body+'</form>'
 const date=v=>new Date(v).toLocaleString(['en','hi','es'][lang])
 const idInput=(name,id)=>'<input type="hidden" name="'+name+'" value="'+id+'">'
 const title='Classes|कक्षाएँ|Clases'
 function summary(){
   if(!who())return ''
   const tasks=state.classes.flatMap(c=>c.tasks)
   const due=tasks.filter(q=>q.phase!=='revealed'&&(!q.due||q.due>Date.now()))
   const cards=teacher()?
     [[t('Classes|कक्षाएँ|Clases'),state.classes.length],[t('Enrolments|नामांकन|Inscripciones'),state.classes.reduce((n,c)=>n+c.students.length,0)],[t('Live now|अभी लाइव|En vivo'),due.filter(q=>q.phase==='live').length]]:
     [[t(title),state.classes.length],[t('To do|बाकी|Pendientes'),due.filter(q=>!q.mine).length],[t('Submitted|जमा किए|Entregadas'),tasks.filter(q=>q.mine).length]]
   return '<section class="sheet tinted"><small>'+esc(who().role)+'</small><h2>'+esc(who().name)+'</h2><div class="summaryGrid">'+cards.map(([k,v])=>'<div><b>'+v+'</b>'+k+'</div>').join('')+'</div><div class="toolbar">'+btn(t(title),'nav7','solid')+btn(teacher()?t('Lesson & PDF Prep|पाठ और PDF तैयारी|Preparar PDF'):t('Practice|अभ्यास|Práctica'),teacher()?'nav1':'nav6','pill')+'</div></section>'
 }
 const labTitle=k=>t(Experiments.find(e=>e.key===k)?.title||'')
 const tasksFor=c=>c.tasks.filter(q=>q.phase!=='live')
 function recovery(logged){
   const email=t('Email|ईमेल|Correo')
   const title=logged?t('Verify email|ईमेल सत्यापित करें|Verificar correo'):t('Forgot password?|पासवर्ड भूल गए?|¿Olvidaste tu contraseña?')
   if(logged&&state.features.verified)return '<p>✓ '+t('Email verified|ईमेल सत्यापित|Correo verificado')+'</p>'
   return '<details><summary>'+title+'</summary>'+form(logged?'verify':'forgot',field('email',email,'type="email" required')+submit(t('Send code|कोड भेजें|Enviar código')))+
     form(logged?'confirm':'reset',field('code',t('Code|कोड|Código'))+(logged?'':field('password',t('New password|नया पासवर्ड|Nueva contraseña'),'type="password" required minlength="12" maxlength="128"'))+submit(t('Confirm|पुष्टि करें|Confirmar')))+'</details>'
 }
 function login(){
   if(!enabled)return '<section class="panel"><h2>'+t(title)+'</h2><p>'+t('Classes need a shared server. Start the connected edition with npm start, then open its address. Guest practice works here.|कक्षा के लिए npm start चलाकर सर्वर खोलें। यहाँ अभ्यास उपलब्ध है।|Las clases requieren un servidor. Usa npm start y abre su dirección. Aquí puedes practicar.')+'</p>'+btn(t('Practice|अभ्यास|Practicar'),'nav6')+'</section>'
   return '<div class="schoolGrid auth-center"><section class="sheet"><small>MindSpace</small><h2>'+t(join?'Create account|खाता बनाएँ|Crear cuenta':'Sign in|साइन इन|Iniciar sesión')+'</h2>'+
    (join?'<div class="toolbar">'+action('role',(role==='student'?'✓ ':'')+t('Student|विद्यार्थी|Estudiante'),'student')+action('role',(role==='teacher'?'✓ ':'')+t('Teacher|शिक्षक|Docente'),'teacher')+'</div>':'')+
    form(join?'signup':'login',field('name',t('Username|उपयोगकर्ता नाम|Usuario'),'required autocomplete="username" minlength="3" maxlength="40"')+
    field('password',t('Password · 12+ characters|पासवर्ड · 12+ अक्षर|Contraseña · 12+ caracteres'),'type="password" required minlength="12" maxlength="128" autocomplete="'+(join?'new-password':'current-password')+'"')+
    (join&&role==='teacher'?field('key',t('Teacher invite|शिक्षक निमंत्रण|Invitación docente'),'type="password" required'):'')+submit(t(join?'Register|पंजीकरण|Registrarse':'Sign in|साइन इन|Entrar')))+
    (!join&&state.features?.providers.length?'<div class="provider-options"><span>'+t('or|या|o')+'</span>'+state.features.providers.map(name=>'<a href="/auth/'+name+'">'+(t('Continue with Google|Google से जारी रखें|Continuar con Google'))+'</a>').join('')+'</div>':'')+
    (state.features?.mail&&!join?recovery(false):'')+
    action('auth',t(join?'Sign in instead|साइन इन|Iniciar sesión':'Create account|खाता बनाएँ|Crear cuenta'))+'</section>'+
    '<section class="sheet tinted">'+studyArt+'<h2>'+t('Follow your curiosity.|अपनी जिज्ञासा को आगे बढ़ाएँ।|Sigue tu curiosidad.')+'</h2><p>'+t('Explore interactive labs, study your own PDFs and join live classes. Sign in to save your work.|लाइव कक्षाओं, प्रगति सिंक और सभी पाठों व PDF में Gemini AI के लिए साइन इन करें।|Inicia sesión como estudiante o docente para unirte a clases en vivo, sincronizar tu progreso y usar Gemini AI en lecciones y PDF.')+'</p>'+btn(t('Continue as guest|अतिथि के रूप में जारी रखें|Continuar como visitante'),'guest')+'</section></div>'
 }
 function choicebar(q,totals){
   const n=totals.reduce((a,b)=>a+b,0)
   return totals.map((num,i)=>'<div class="bars">'+esc(q.options[i])+' · '+num+(q.correct===i?' ✓':'')+'<progress max="'+Math.max(1,n)+'" value="'+num+'"></progress></div>').join('')
 }
 function task(q,c){
   const closed=q.phase==='revealed'||q.due&&Date.now()>=q.due
   const live=q.phase==='live'
   let html='<article class="sheet task"><small>'+esc(q.topic)+' · '+(closed?'Closed':live?'● Live':'Assigned')+'</small>'+
    (q.due?'<p>Due '+date(q.due)+'</p>':'')+'<h3>'+esc(q.prompt)+'</h3>'
   if(q.parent)html+='<small>Follow-up round</small>'
   if(q.lab&&labTitle(q.lab)){
     html+=action('experiment',labTitle(q.lab),q.lab)
     if(teacher()&&location.protocol==='https:'){
       const address=location.origin+'/#experiment='+encodeURIComponent(q.lab)
       html+=' <a class="pill" target="_blank" rel="noopener noreferrer" href="https://classroom.google.com/share?url='+encodeURIComponent(address)+'">'+t('Share lab to Google Classroom|Google Classroom में प्रयोग साझा करें|Compartir laboratorio en Google Classroom')+'</a>'
     }
   }
   if(teacher()){
     const answers=q.answers
     html+=action('present',t('Project anonymous results|बिना नाम के परिणाम दिखाएँ|Proyectar resultados anónimos'),q.id)
     html+='<p>'+answers.length+' / '+c.students.length+' responses</p>'+choicebar(q,q.options.map((_,i)=>answers.filter(a=>a.choice===i).length))
     if(q.phase!=='revealed')html+=action('reveal',live?t('Close & reveal|बंद करके परिणाम दिखाएँ|Cerrar y revelar'):t('Close submissions|उत्तर बंद करें|Cerrar entregas'),q.id)
     if(q.phase==='revealed'&&!q.parent&&!c.tasks.some(item=>item.parent===q.id))html+=action('repeat',t('Ask again after instruction|पढ़ाने के बाद फिर पूछें|Volver a preguntar'),q.id)
     if(q.phase==='revealed'&&q.parent){
       const before=c.tasks.find(item=>item.id===q.parent)
       if(before){
         const pairs=answers.map(a=>[before.answers.find(b=>b.uid===a.uid),a]).filter(([a])=>a)
         const score=k=>pairs.filter(pair=>pair[k].choice===q.correct).length
         html+='<p>Same learners · '+pairs.length+' paired responses. Correct before '+score(0)+' → after '+score(1)+'.</p>'
       }
     }
     if(!live)html+='<details><summary>Review & grade · '+answers.length+'</summary>'+answers.map(a=>{
       const student=c.students.find(u=>u.id===a.uid)
       return form('grade',idInput('student',a.uid)+idInput('task',q.id)+'<strong>'+esc(student?.name)+' · '+esc(q.options[a.choice])+'</strong><p>'+esc(a.note)+' · '+t(cert[a.confidence])+'</p>'+
         field('grade',t('Score / 100|अंक / 100|Nota / 100'),'required type="number" min="0" max="100" value="'+a.grade+'"')+field('feedback',t('Feedback|प्रतिक्रिया|Comentarios'),'maxlength="500" value="'+esc(a.feedback)+'"')+submit(t('Save grade|अंक सहेजें|Guardar nota')))
     }).join('')+'</details>'
   }else if(q.mine){
     html+='<p>Your answer · '+esc(q.options[q.mine.choice])+'</p>'+(live?'<p>' + t('Waiting for reveal…|परिणाम की प्रतीक्षा…|Esperando resultados…') + '</p>':'<p>Correct answer · '+esc(q.options[q.correct])+'</p><strong>'+q.mine.grade+' / 100</strong><p>'+esc(q.mine.feedback)+'</p>')
   }else if(!closed){
     html+=form('answer',idInput('task',q.id)+q.options.map((v,i)=>'<label class="radio"><input type="radio" required name="choice" value="'+i+'">'+esc(v)+'</label>').join('')+
       '<label>'+t('Confidence|आत्मविश्वास|Confianza')+'<select name="confidence">'+cert.map((v,i)=>'<option value="'+i+'">'+t(v)+'</option>').join('')+'</select></label>'+
       field('note',t('Reasoning (optional)|तर्क (वैकल्पिक)|Explicación (opcional)'),'maxlength="500"')+submit(t('Submit once|उत्तर जमा करें|Enviar respuesta')))
   }else html+='<p>' + t('Submissions closed|उत्तर बंद हैं|Entregas cerradas') + '</p>'
   if(q.totals)html+=choicebar(q,q.options.map((_,i)=>q.totals.find(r=>r.choice===i)?.n||0))
   return html+'</article>'
 }
 function composer(){
   return '<details class="sheet"><summary>' + t('New assignment or live prediction|नया कार्य या लाइव अनुमान|Nueva tarea o predicción en vivo') + '</summary>'+
    form('publish',field('topic',t('Topic|विषय|Tema'),'required maxlength="100"')+'<label>' + t('Question|प्रश्न|Pregunta') + '<textarea name="prompt" maxlength="800" required></textarea></label>'+
    '<label>' + t('Answer choices · one per line|विकल्प · हर पंक्ति में एक|Opciones · una por línea') + '<textarea name="choices" rows="4" required placeholder="Yes&#10;No"></textarea></label>'+
    field('correct',t('Correct choice number|सही विकल्प का क्रमांक|Número de opción correcta'),'type="number" min="1" max="5" required value="1"')+
    '<label>' + t('Related experiment|संबंधित प्रयोग|Experimento relacionado') + '<select name="lab"><option value="">' + t('None|कोई नहीं|Ninguno') + '</option>'+Experiments.map(l=>'<option value="'+l.key+'">'+t(l.title)+'</option>').join('')+'</select></label>'+
    field('due',t('Deadline · local time|अंतिम समय · स्थानीय|Fecha límite · hora local'),'type="datetime-local"')+'<label class="radio"><input type="checkbox" name="live">' + t('Live prediction · hide results until reveal|लाइव अनुमान · अभी परिणाम छिपाएँ|Predicción en vivo · ocultar resultados') + '</label>'+submit(t('Publish|प्रकाशित करें|Publicar')))+'</details>'
 }
 function analytics(c){
   const tasks=tasksFor(c)
   const rows=tasks.map(q=>{
     const wrong=q.answers.filter(a=>a.choice!==q.correct)
     const high=wrong.filter(a=>a.confidence===2).length
     const error=wrong.length?Object.entries(wrong.reduce((a,r)=>{a[r.choice]=(a[r.choice]||0)+1;return a},{})).sort((a,b)=>b[1]-a[1])[0][0]:null
     return '<article><strong>'+esc(q.topic)+'</strong> · '+wrong.length+' incorrect · '+high+' confident errors'+
       (error===null?'':'<p>Revisit “'+esc(q.options[error])+'”. '+(q.lab?'Demonstrate '+labTitle(q.lab):'Ask for a counterexample')+' and repeat with a new example.</p>')+'</article>'
   })
   const pairs=[]
   if(c.students.length>=2&&tasks.length){
     const prof=c.students.map(s=>({name:s.name,ok:tasks.filter(q=>q.answers.some(a=>a.uid===s.id&&a.choice===q.correct)).map(q=>q.topic),miss:tasks.filter(q=>q.answers.some(a=>a.uid===s.id&&a.choice!==q.correct)).map(q=>q.topic)}))
     const used=new Set()
     for(let i=0;i<prof.length;i++)if(!used.has(i)){
       let best=-1,bestScore=0
       for(let j=i+1;j<prof.length;j++)if(!used.has(j)){
         const score=prof[i].ok.filter(x=>prof[j].miss.includes(x)).length+prof[j].ok.filter(x=>prof[i].miss.includes(x)).length
         if(score>bestScore){bestScore=score;best=j}
       }
       if(best>=0){used.add(i);used.add(best);pairs.push(esc(prof[i].name)+' ↔ '+esc(prof[best].name)+(bestScore?' ('+t('complementary strengths|पूरक दक्षता|fortalezas complementarias')+')':''))}
     }
   }
   return '<details class="sheet"><summary>' + t('Class heatmap & interventions|कक्षा का प्रदर्शन और सहायता|Rendimiento e intervenciones') + '</summary><div class="gridScroll"><table><thead><tr><th>' + t('Learner|विद्यार्थी|Estudiante') + '</th>'+tasks.map(q=>'<th>'+esc(q.topic)+'</th>').join('')+'</tr></thead><tbody>'+
    c.students.map(s=>'<tr><th>'+esc(s.name)+'</th>'+tasks.map(q=>{
      const a=q.answers.find(a=>a.uid===s.id)
      return !a?'<td>—</td>':'<td class="'+(a.choice===q.correct?'pass':'miss')+'">'+a.grade+'%'+(a.choice!==q.correct&&a.confidence===2?' !':'')+'</td>'
    }).join('')+'</tr>').join('')+'</tbody></table></div><p>! High confidence error · — No submission</p>'+rows.join('')+
    (pairs.length?'<article><strong>'+t('Suggested peer-teaching pairs|सुझाए गए सहपाठी जोड़े|Parejas sugeridas para tutoría')+'</strong><p>'+pairs.join(' · ')+'</p></article>':'')+
    c.students.map(s=>{
      const log=tasks.map(q=>[q,q.answers.find(a=>a.uid===s.id)]).filter(([,a])=>a)
      const mean=log.length?Math.round(log.reduce((sum,[,a])=>sum+a.grade,0)/log.length)+'%':'—'
      return '<details><summary>'+esc(s.name)+' · '+log.length+'/'+tasks.length+' submitted · '+mean+'</summary>'+log.map(([q,a])=>'<p>'+esc(q.topic)+' · '+a.grade+'% · '+esc(a.feedback||'No feedback yet')+'</p>').join('')+'</details>'
    }).join('')+'<div class="toolbar">'+action('csv',t('Download grades|अंक डाउनलोड करें|Descargar notas'))+action('xml','Moodle XML')+action('print',t('Print report|रिपोर्ट छापें|Imprimir informe'))+'</div></details>'
 }
 function manage(c){
   return '<details class="sheet"><summary>Roster & activity · '+c.students.length+'</summary><p>Class code <strong>'+c.code+'</strong></p>'+
    action('rotate',t('Replace code|कोड बदलें|Cambiar código'))+c.students.map(s=>'<p>'+esc(s.name)+' '+action('remove',t('Remove|हटाएँ|Quitar'),s.id)+'</p>').join('')+
    '<h3>' + t('Recent activity|हाल की गतिविधि|Actividad reciente') + '</h3>'+c.activity.map(x=>'<p>'+esc(x.action)+' · '+date(x.created)+'</p>').join('')+action('delete',t('Delete class|कक्षा हटाएँ|Eliminar clase'))+'</details>'
 }
 function markup(){
   if(!who())return login()
   const c=active()
   const poll=teacher()&&c?.tasks.find(q=>q.id===presenting)
   if(poll){
     const revealed=poll.phase==='revealed'
     return '<section class="sheet project"><div class="toolbar">'+action('exit',t('Exit projection|प्रोजेक्शन बंद करें|Salir de proyección'))+
       (revealed?'':action('reveal',t('Close & reveal|बंद करके परिणाम दिखाएँ|Cerrar y revelar'),poll.id))+'</div><small>'+esc(poll.topic)+'</small>'+
       '<h1>'+esc(poll.prompt)+'</h1><p>'+poll.answers.length+' / '+c.students.length+' responses</p>'+
       choicebar({...poll,correct:revealed?poll.correct:null},poll.options.map((_,i)=>poll.answers.filter(a=>a.choice===i).length))+'</section>'
   }
   return '<section class="sheet"><div class="toolbar"><strong>'+esc(who().name)+' · '+who().role+'</strong>'+action('logout',t('Sign out|साइन आउट|Salir'))+action('refresh',t('Refresh|ताज़ा करें|Actualizar'))+'</div>'+
   '<small>'+t(aiReady()?'Gemini configured · available for College & Foundations|Gemini तैयार · कॉलेज और बुनियादी दोनों के लिए उपलब्ध|Gemini configurado · disponible para todos los niveles':'Gemini off · local feedback|Gemini बंद · स्थानीय प्रतिक्रिया|Gemini desactivado · comentarios locales')+'</small>'+
   '<div class="toolbar">'+state.classes.map(item=>action('select',(item===c?'✓ ':'')+esc(item.title),item.id)).join('')+'</div>'+
   form(teacher()?'create':'join',teacher()?field('title',t('New class name|नई कक्षा का नाम|Nombre de la clase'))+submit(t('Create class|कक्षा बनाएँ|Crear clase')):field('code',t('Class code|कक्षा कोड|Código de clase'))+submit(t('Join|जुड़ें|Unirse')))+'</section>'+
   (c?'<h2 class="class-title">'+esc(c.title)+'</h2>'+(teacher()?'<code class="class-code">'+esc(c.code)+'</code>':'')+
     (teacher()?composer()+analytics(c)+aiButton('insights','Suggest a reteaching plan|दोबारा पढ़ाने की योजना|Plan de repaso','Sends topics and aggregate response counts to Google.|Google को विषय और कुल उत्तर भेजता है।|Envía temas y recuentos a Google.')+manage(c):'')+
     (c.tasks.length?c.tasks.map(q=>task(q,c)).join(''):'<p>No activities yet.</p>'):'')+
   (state.features?.mail?recovery(true):'')+
   '<details class="sheet"><summary>' + t('Account|खाता|Cuenta') + '</summary><p>Clear practice history separately from class submissions. Deleting your account removes your submissions. Teacher deletion also removes all classes you own.</p>'+action('clearPractice',t('Clear saved practice|अभ्यास साफ़ करें|Borrar práctica'))+action('erase',t('Delete my account|मेरा खाता हटाएँ|Eliminar mi cuenta'))+'</details>'
 }
 function download(name,text){
   const el=document.createElement('a')
   el.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
   el.download=name
   el.click()
   setTimeout(()=>URL.revokeObjectURL(el.href),5000)
 }
 function exportClass(c,xml){
   const tasks=tasksFor(c)
   if(xml){
     download('questions.xml','<?xml version="1.0" encoding="UTF-8"?><quiz>'+tasks.map(q=>'<question type="multichoice"><name><text>'+esc(q.topic)+'</text></name><questiontext format="plain_text"><text>'+esc(q.prompt)+'</text></questiontext><single>true</single>'+q.options.map((o,i)=>'<answer fraction="'+(i===q.correct?100:0)+'"><text>'+esc(o)+'</text></answer>').join('')+'</question>').join('')+'</quiz>')
   }else{
     const rows=[['Learner','Topic','Question','Score','Confidence','Feedback','Submitted UTC']]
     for(const s of c.students)for(const q of tasks){
       const a=q.answers.find(a=>a.uid===s.id)
       rows.push([s.name,q.topic,q.prompt,a?.grade??'',a?.confidence??'',a?.feedback||'',a?new Date(a.created).toISOString():''])
     }
     download('grades.csv',rows.map(row=>row.map(v=>'"'+String(v).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n'))
   }
 }
 async function execute(op,fields={},poll=false){
   if(pending)return
   const stamp=++rev
   pending=!poll
   try{
     const next=await api(op,fields)
     if(stamp!==rev)return
     if(['forgot','verify','confirm','reset'].includes(op)){
       if(op==='confirm')state.features.verified=true
       status=['forgot','verify'].includes(op)?t('If eligible, check your email for a code. It expires in 15 minutes.|ईमेल में कोड देखें। यह 15 मिनट में समाप्त होगा।|Revisa tu correo. El código vence en 15 minutos.'):t('Saved|सहेजा गया|Guardado')
       paint();return
     }
     if(!next.features)next.features=state.features
     const changed=JSON.stringify(state)!==JSON.stringify(next)
     if(['login','signup','logout','erase','clearPractice'].includes(op)){
       if(op!=='clearPractice')clearAssistant()
       for(const key of ['mtCollegeHistory','mtHistory','mtGuestPractice','mtTrack','mtNotes:'+account()])sessionStorage.removeItem(key)
       if(location.search || location.hash)location.replace(location.pathname)
       else location.reload()
       return
     }
     if(who()?.id!==next.user?.id){clearAssistant();location.reload();return}
     if(poll&&one()?.querySelector('form:focus-within,form[data-dirty]')){dirty=true;return}
     const membership=state.classes?.map(c=>c.id).join()!==next.classes?.map(c=>c.id).join()
     state=next
     if(op==='join'||op==='create')current=state.classes.at(-1)?.id||0
     if(membership){socket?.close();connect()}
     if(!poll)status=op==='state'?'':'Saved'
     if(page===7&&(!poll||changed))paint()
   }catch(e){
     status=e.message
     const msg=one()?.querySelector('[role=status]')
     if(msg)msg.textContent=status
   }finally{if(stamp===rev)pending=false}
 }
 const one=()=>document.getElementById('classes')
 function paint(){
   const host=one()
   if(!host)return
   const open=Array.from(host.querySelectorAll('details')).map(d=>d.open)
   host.innerHTML='<div role="status">'+esc(status)+'</div>'+markup()
   bindAI(host,()=>({cid:active().id}))
   host.querySelectorAll('details').forEach((d,i)=>d.open=!!open[i])
   host.oninput=host.onchange=e=>{e.stopPropagation();if(e.target.form)e.target.form.dataset.dirty='true'}
   host.onsubmit=e=>{
     e.preventDefault()
     const op=e.target.dataset.op
     const f={...Object.fromEntries(new FormData(e.target)),role,cid:active()?.id}
     if(op==='publish'){
       f.options=f.choices.split('\n').map(x=>x.trim()).filter(Boolean)
       f.correct=Number(f.correct)-1
       f.due=f.due?Date.parse(f.due):null
     }
     if(op==='answer'){f.choice=Number(f.choice);f.confidence=Number(f.confidence)}
     execute(op,f)
   }
   host.onclick=e=>{
     if(e.target.closest('[data-action]'))return
     e.stopPropagation()
     const button=e.target.closest('[data-do]')
     if(!button)return
     const op=button.dataset.do,v=button.dataset.value,c=active()
     if(op==='present'||op==='exit'){presenting=op==='exit'?0:+v;paint();window.scrollTo(0,0);return}
     if(op==='auth'){join=!join;status='';paint();return}
     if(op==='role'){role=v;paint();return}
     if(op==='select'){current=Number(v);paint();return}
     if(op==='experiment'){root.querySelector('[data-action=nav5]').click();root.querySelector('[data-action=lab'+Experiments.findIndex(l=>l.key===v)+']').click();return}
     if(op==='xml'||op==='csv')return exportClass(c,op==='xml')
     if(op==='print')return window.print()
     if(['delete','remove','rotate','erase','reveal','clearPractice'].includes(op)&&!confirm('Confirm '+button.textContent+'?'))return
     execute(op==='refresh'?'state':op,{cid:c?.id,task:Number(v),student:Number(v),name:who()?.name})
   }
 }
 function connect(){
   if(!who()||page!==7||!window.WebSocket)return
   const ws=socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/events')
   ws.onmessage=()=>{if(socket===ws){dirty=true;if(!pending&&!document.hidden)execute('state',{},true)}}
   ws.onclose=()=>{if(socket===ws)retry=setTimeout(connect,5000)}
 }
 function mount(){
   clearTimeout(retry)
   socket?.close()
   socket=null
   clearInterval(timer)
   if(!one()){presenting=0;return}
   paint()
   if(!enabled||page!==7)return
   execute('state',{},true)
   connect()
   let ticks=0
   timer=setInterval(()=>{
     if(!document.hidden&&who()&&!pending&&(socket?.readyState!==1||dirty||++ticks>=10)){
       ticks=0;dirty=false;execute('state',{},true)
     }
   },3000)
 }
 async function init(){
   if(!enabled)return
   try{
     state=await api('state')
     try{
       const owner=String(account())
       if(sessionStorage.mtAssistantOwner!==owner||(!who()&&!guestMode))clearAssistant()
       if(who()||guestMode)sessionStorage.mtAssistantOwner=owner
     }catch{}
     if(who()){
       for(const i of [0,1])trackHistory[i]=state.practice.filter(r=>r.lesson&&Number(r.lesson.basic)===i).map(r=>r.lesson)
       historyLog=trackHistory[Number(basic)]
     }
     if(page===7)paint()
   }catch{}
 }
 return {aiTimes,features:()=>state.features||{},api,title,account,who,isTeacher:teacher,classesList:()=>state.classes||[],topicsList:()=>state.topics||[],saveTopic:async payload=>{state=await api('createTopic',payload);return state},removeTopic:async topicId=>{state=await api('deleteTopic',{topicId});return state},enabled,mount,init,summary,aiReady,ask,aiButton,bindAI,logout:()=>execute('logout'),serverPractice:()=>state.practice||[],save:async entry=>{
   if(!who())return
   await api('practice',entry)
   state.practice.push(entry)
 }}
})()
