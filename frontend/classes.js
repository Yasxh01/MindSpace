const Classes=(()=>{
 const esc=v=>escapeText(String(v??'')).replaceAll('"','&quot;').replaceAll("'",'&#39;')
 const api=async(action,fields={})=>{
   const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...fields,actor:state.user?.id,action})})
   const data=await res.json()
   if(!res.ok)throw Error(data.error||'Connection failed')
   return data
 }
 let state={user:null},current=0,join=false,role='student',timer,rev=0,status='',presenting=0,pending=false
 const enabled=!!document.querySelector?.('meta[name="mindtrace-server"]')
 const who=()=>state.user
 const account=()=>state.user?.id||'guest'
 const teacher=()=>who()?.role==='teacher'
 const active=()=>state.classes?.find(c=>c.id===current)||state.classes?.[0]
 const action=(key,label,data='')=>'<button type="button" class="pill" data-do="'+key+'" data-value="'+esc(data)+'">'+label+'</button>'
 const field=(name,title,extra='required')=>'<label>'+title+'<input name="'+name+'" '+extra+'></label>'
 const submit=(text)=>'<button class="solid" type="submit">'+text+'</button>'
 const form=(op,body)=>'<form data-op="'+op+'">'+body+'</form>'
 const date=v=>new Date(v).toLocaleString(['en','hi','es'][lang])
 const idInput=(name,id)=>'<input type="hidden" name="'+name+'" value="'+id+'">'
 const title='My classes|मेरी कक्षाएँ|Mis clases'
 function summary(){
   if(!who())return ''
   const tasks=state.classes.flatMap(c=>c.tasks)
   const due=tasks.filter(q=>q.phase!=='revealed'&&(!q.due||q.due>Date.now()))
   const cards=teacher()?
     [['Classes',state.classes.length],['Enrolments',state.classes.reduce((n,c)=>n+c.students.length,0)],['Live now',due.filter(q=>q.phase==='live').length]]:
     [['My classes',state.classes.length],['To do',due.filter(q=>!q.mine).length],['Submitted',tasks.filter(q=>q.mine).length]]
   return '<section class="sheet tinted"><small>'+esc(who().role)+'</small><h2>'+esc(who().name)+'</h2><div class="summaryGrid">'+cards.map(([k,v])=>'<div><b>'+v+'</b>'+k+'</div>').join('')+'</div><div class="toolbar">'+btn(t(title),'nav7','solid')+btn(t('Study plan|अध्ययन योजना|Plan de estudio'),'nav6','pill')+'</div></section>'
 }
 const labTitle=k=>t(Experiments.find(e=>e.key===k)?.title||'')
 const tasksFor=c=>c.tasks.filter(q=>q.phase!=='live')
 function login(){
   if(!enabled)return '<section class="panel"><h2>'+t(title)+'</h2><p>'+t('Classes need a shared server. Start the connected edition with npm start, then open its address. Guest practice works here.|कक्षा के लिए npm start चलाकर सर्वर खोलें। यहाँ अभ्यास उपलब्ध है।|Las clases requieren un servidor. Usa npm start y abre su dirección. Aquí puedes practicar.')+'</p>'+btn(t('Practice|अभ्यास|Practicar'),'nav6')+'</section>'
   return '<div class="schoolGrid"><section class="sheet"><small>MindTrace</small><h2>'+t(join?'Create account|खाता बनाएँ|Crear cuenta':'Sign in|साइन इन|Iniciar sesión')+'</h2>'+
    (join?'<div class="toolbar">'+action('role',role==='student'?'✓ Student':'Student','student')+action('role',role==='teacher'?'✓ Teacher':'Teacher','teacher')+'</div>':'')+
    form(join?'signup':'login',field('name',t('Username|उपयोगकर्ता नाम|Usuario'),'required autocomplete="username" minlength="3" maxlength="40"')+
    field('password',t('Password · 12+ characters|पासवर्ड · 12+ अक्षर|Contraseña · 12+ caracteres'),'type="password" required minlength="12" maxlength="128" autocomplete="'+(join?'new-password':'current-password')+'"')+
    (join&&role==='teacher'?field('key','Teacher invite','type="password" required'):'')+submit(t(join?'Register|पंजीकरण|Registrarse':'Sign in|साइन इन|Entrar')))+
    action('auth',t(join?'Sign in instead|साइन इन|Iniciar sesión':'Create account|खाता बनाएँ|Crear cuenta'))+'</section>'+
    '<section class="sheet tinted"><h2>'+t('Learn together|साथ सीखें|Aprender juntos')+'</h2><p>'+t('Use a class alias. Keep personal details out of responses. Teachers can see class submissions. Practice results stay private to your account.|उपनाम चुनें। निजी जानकारी न लिखें। शिक्षक कक्षा के उत्तर देख सकते हैं।|Usa un alias y evita datos personales. El profesor puede ver tus entregas. La práctica es privada.')+'</p>'+btn(t('Continue as guest|अतिथि के रूप में जारी रखें|Continuar como visitante'),'nav0')+'</section></div>'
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
       html+=' <a class="pill" target="_blank" rel="noopener noreferrer" href="https://classroom.google.com/share?url='+encodeURIComponent(address)+'">Share lab to Google Classroom</a>'
     }
   }
   if(teacher()){
     const answers=q.answers
     html+=action('present','Project anonymous results',q.id)
     html+='<p>'+answers.length+' / '+c.students.length+' responses</p>'+choicebar(q,q.options.map((_,i)=>answers.filter(a=>a.choice===i).length))
     if(q.phase!=='revealed')html+=action('reveal',live?'Close & reveal':'Close submissions',q.id)
     if(q.phase==='revealed'&&!q.parent&&!c.tasks.some(item=>item.parent===q.id))html+=action('repeat','Ask again after instruction',q.id)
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
         field('grade','Score / 100','required type="number" min="0" max="100" value="'+a.grade+'"')+field('feedback','Feedback','maxlength="500" value="'+esc(a.feedback)+'"')+submit('Save grade'))
     }).join('')+'</details>'
   }else if(q.mine){
     html+='<p>Your answer · '+esc(q.options[q.mine.choice])+'</p>'+(live?'<p>Waiting for reveal…</p>':'<p>Correct answer · '+esc(q.options[q.correct])+'</p><strong>'+q.mine.grade+' / 100</strong><p>'+esc(q.mine.feedback)+'</p>')
   }else if(!closed){
     html+=form('answer',idInput('task',q.id)+q.options.map((v,i)=>'<label class="radio"><input type="radio" required name="choice" value="'+i+'">'+esc(v)+'</label>').join('')+
       '<label>'+t('Confidence|आत्मविश्वास|Confianza')+'<select name="confidence">'+cert.map((v,i)=>'<option value="'+i+'">'+t(v)+'</option>').join('')+'</select></label>'+
       field('note',t('Reasoning (optional)|तर्क (वैकल्पिक)|Explicación (opcional)'),'maxlength="500"')+submit(t('Submit once|उत्तर जमा करें|Enviar respuesta')))
   }else html+='<p>Submissions closed</p>'
   if(q.totals)html+=choicebar(q,q.options.map((_,i)=>q.totals.find(r=>r.choice===i)?.n||0))
   return html+'</article>'
 }
 function composer(){
   return '<details class="sheet"><summary>New assignment or live prediction</summary>'+
    form('publish',field('topic','Topic','required maxlength="100"')+'<label>Question<textarea name="prompt" maxlength="800" required></textarea></label>'+
    '<label>Answer choices · one per line<textarea name="choices" rows="4" required placeholder="Yes&#10;No"></textarea></label>'+
    field('correct','Correct choice number','type="number" min="1" max="5" required value="1"')+
    '<label>Related experiment<select name="lab"><option value="">None</option>'+Experiments.map(l=>'<option value="'+l.key+'">'+t(l.title)+'</option>').join('')+'</select></label>'+
    field('due','Deadline · local time','type="datetime-local"')+'<label class="radio"><input type="checkbox" name="live">Live prediction · hide results until reveal</label>'+submit('Publish'))+'</details>'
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
   return '<details class="sheet"><summary>Class heatmap & interventions</summary><div class="gridScroll"><table><thead><tr><th>Learner</th>'+tasks.map(q=>'<th>'+esc(q.topic)+'</th>').join('')+'</tr></thead><tbody>'+
    c.students.map(s=>'<tr><th>'+esc(s.name)+'</th>'+tasks.map(q=>{
      const a=q.answers.find(a=>a.uid===s.id)
      return !a?'<td>—</td>':'<td class="'+(a.choice===q.correct?'pass':'miss')+'">'+a.grade+'%'+(a.choice!==q.correct&&a.confidence===2?' !':'')+'</td>'
    }).join('')+'</tr>').join('')+'</tbody></table></div><p>! High confidence error · — No submission</p>'+rows.join('')+
    c.students.map(s=>{
      const log=tasks.map(q=>[q,q.answers.find(a=>a.uid===s.id)]).filter(([,a])=>a)
      const mean=log.length?Math.round(log.reduce((sum,[,a])=>sum+a.grade,0)/log.length)+'%':'—'
      return '<details><summary>'+esc(s.name)+' · '+log.length+'/'+tasks.length+' submitted · '+mean+'</summary>'+log.map(([q,a])=>'<p>'+esc(q.topic)+' · '+a.grade+'% · '+esc(a.feedback||'No feedback yet')+'</p>').join('')+'</details>'
    }).join('')+'<div class="toolbar">'+action('csv','Download grades')+action('xml','Moodle XML')+action('print','Print report')+'</div></details>'
 }
 function manage(c){
   return '<details class="sheet"><summary>Roster & activity · '+c.students.length+'</summary><p>Class code <strong>'+c.code+'</strong></p>'+
    action('rotate','Replace code')+c.students.map(s=>'<p>'+esc(s.name)+' '+action('remove','Remove',s.id)+'</p>').join('')+
    '<h3>Recent activity</h3>'+c.activity.map(x=>'<p>'+esc(x.action)+' · '+date(x.created)+'</p>').join('')+action('delete','Delete class')+'</details>'
 }
 function markup(){
   if(!who())return login()
   const c=active()
   const poll=teacher()&&c?.tasks.find(q=>q.id===presenting)
   if(poll){
     const revealed=poll.phase==='revealed'
     return '<section class="sheet project"><div class="toolbar">'+action('exit','Exit projection')+
       (revealed?'':action('reveal','Close & reveal',poll.id))+'</div><small>'+esc(poll.topic)+'</small>'+
       '<h1>'+esc(poll.prompt)+'</h1><p>'+poll.answers.length+' / '+c.students.length+' responses</p>'+
       choicebar({...poll,correct:revealed?poll.correct:null},poll.options.map((_,i)=>poll.answers.filter(a=>a.choice===i).length))+'</section>'
   }
   return '<section class="sheet"><div class="toolbar"><strong>'+esc(who().name)+' · '+who().role+'</strong>'+action('logout',t('Sign out|साइन आउट|Salir'))+action('refresh','Refresh')+'</div>'+
   '<div class="toolbar">'+state.classes.map(item=>action('select',(item===c?'✓ ':'')+esc(item.title),item.id)).join('')+'</div>'+
   form(teacher()?'create':'join',teacher()?field('title','New class name')+submit('Create class'):field('code',t('Class code|कक्षा कोड|Código de clase'))+submit(t('Join|जुड़ें|Unirse')))+'</section>'+
   (c?'<h2>'+esc(c.title)+(teacher()?' · '+c.code:'')+'</h2>'+
     (teacher()?composer()+analytics(c)+manage(c):'')+
     (c.tasks.length?c.tasks.map(q=>task(q,c)).join(''):'<p>No activities yet.</p>'):'')+
   '<details class="sheet"><summary>Account</summary><p>Clear practice history separately from class submissions. Deleting your account removes your submissions. Teacher deletion also removes all classes you own.</p>'+action('clearPractice','Clear saved practice')+action('erase','Delete my account')+'</details>'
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
     const changed=JSON.stringify(state)!==JSON.stringify(next)
     if(['login','signup','logout','erase','clearPractice'].includes(op)){
       for(const key of ['mtCollegeHistory','mtHistory','mtGuestPractice','mtTrack','mtNotes:'+account()])sessionStorage.removeItem(key)
       if(location.search==='?workspace=classes')location.reload()
       else location.replace(location.pathname+'?workspace=classes')
       return
     }
     if(who()?.id!==next.user?.id){location.reload();return}
     if(poll&&one()?.querySelector('form:focus-within,form[data-dirty]'))return
     state=next
     if(op==='join'||op==='create')current=state.classes.at(-1)?.id||0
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
     e.stopPropagation()
     const button=e.target.closest('[data-do]')
     if(!button){if(e.target.closest('[data-action=nav0]')){page=0;render()}return}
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
 function mount(){
   clearInterval(timer)
   if(page!==7){presenting=0;return}
   paint()
   if(!enabled)return
   execute('state',{},true)
   timer=setInterval(()=>{if(!document.hidden&&who())execute('state',{},true)},3000)
 }
 async function init(){
   if(!enabled)return
   try{
     state=await api('state')
     if(who()){
       for(const i of [0,1])trackHistory[i]=state.practice.filter(r=>r.lesson&&Number(r.lesson.basic)===i).map(r=>r.lesson)
       historyLog=trackHistory[Number(basic)]
     }
     if(page===7)paint()
   }catch{}
 }
 return {title,account,who,enabled,mount,init,summary,logout:()=>execute('logout'),serverPractice:()=>state.practice||[],save:async entry=>{
   if(!who())return
   await api('practice',entry)
   state.practice.push(entry)
 }}
})()
