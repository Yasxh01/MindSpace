import {createClient} from '@aws-amplifygen3/backend-client-js'
import {backup,checked} from './backup.mjs'

const client=createClient(BACKEND_URL,PUBLIC_KEY)
let user, busy=false, message='', open=false
const title='Cloud backup|क्लाउड बैकअप|Copia en la nube'
const failed='Could not connect. Check your details or try again later. You can keep learning.|कनेक्शन नहीं हुआ। जानकारी जाँचो या बाद में कोशिश करो। पढ़ाई जारी रख सकते हो।|No se pudo conectar. Revisa los datos o inténtalo más tarde. Puedes seguir aprendiendo.'
const prompts={
  upload:'Save the last 500 attempts from this device and replace the cloud copy?|इस डिवाइस के पिछले 500 प्रयासों से क्लाउड कॉपी बदलें?|¿Reemplazar la copia en la nube con los últimos 500 intentos de este dispositivo?',
  restore:'Replace progress on this device with the cloud copy?|इस डिवाइस की प्रगति को क्लाउड कॉपी से बदलें?|¿Reemplazar el progreso local con la copia en la nube?',
  remove:'Delete your cloud copy? Local progress stays here.|क्लाउड कॉपी हटाएँ? इस डिवाइस की प्रगति बनी रहेगी।|¿Borrar la copia en la nube? El progreso local se conserva.'
}
const result={
  upload:'Backup saved.|बैकअप सहेजा गया।|Copia guardada.',
  restore:'Progress restored.|प्रगति वापस आ गई।|Progreso restaurado.',
  remove:'Cloud copy deleted.|क्लाउड कॉपी हटा दी गई।|Copia eliminada.'
}

function mount(){
  if(page!==3||basic)return
  const main=root.querySelector('main')
  const box=main.querySelector('.cloud') || document.createElement('section')
  box.className='cloud panel'
  if(!box.isConnected)main.querySelector('header').after(box)
  const button=(action,label)=>'<button type="button" class="option" data-cloud="'+action+'">'+t(label)+'</button>'
  let content=button('open','Optional cloud backup|वैकल्पिक क्लाउड बैकअप|Copia opcional en la nube')
  if(open){
    content='<strong>'+t(title)+'</strong><p>'+t('Progress stays on this device after sign-out. Only save your own attempts.|साइन आउट के बाद भी प्रगति यहाँ रहती है। सिर्फ अपने प्रयास सहेजो।|El progreso queda aquí al salir. Guarda solo tus intentos.')+'</p>'
    if(user){
      content+='<b class="account"></b><div class="choices">'+
        (historyLog.length?button('upload','Save a copy|कॉपी सहेजो|Guardar copia'):'')+
        button('restore','Restore|वापस लाओ|Restaurar')+
        button('remove','Delete copy|कॉपी हटाओ|Borrar copia')+
        button('logout','Sign out|साइन आउट|Cerrar sesión')+'</div>'
    } else if(!busy){
      content+='<form><label>'+t('Email|ईमेल|Correo')+'<input name="email" type="email" autocomplete="email" required></label>'+
      '<label>'+t('Password (12+ characters)|पासवर्ड (कम से कम 12 अक्षर)|Contraseña (12 caracteres o más)')+
      '<input name="password" type="password" autocomplete="current-password" minlength="12" required></label>'+
      '<div class="choices"><button class="option" value="login">'+t('Sign in|साइन इन|Iniciar sesión')+
      '</button><button class="option" value="register">'+t('Create account|खाता बनाओ|Crear cuenta')+'</button></div></form>'
    }
  }
  box.innerHTML=content+'<div role="status">'+t(busy?'Working…|कृपया रुको…|Un momento…':message)+'</div>'
  if(user && open)box.querySelector('.account').textContent=user.email
  box.querySelectorAll('button').forEach(b=>b.disabled=busy)
  box.onclick=e=>{
    e.stopPropagation()
    const action=e.target.closest('button')?.dataset.cloud
    if(action)run(action)
  }
  box.onsubmit=e=>{
    e.preventDefault()
    run(e.submitter?.value || 'login',Object.fromEntries(new FormData(e.target)))
  }
}

async function run(action,credentials){
  if(busy)return
  if(prompts[action]&&!confirm(t(prompts[action])))return
  busy=true
  open=true
  message=''
  mount()
  try{
    if(action==='register'){
      await checked(client.auth.signUp.email({...credentials,name:'Learner'}))
      message='Check your email to verify your account, then sign in.|ईमेल से खाता सत्यापित करो और साइन इन करो।|Confirma tu cuenta por correo e inicia sesión.'
    } else if(action==='logout'){
      await checked(client.auth.signOut())
      user=null
      open=false
    } else {
      if(action==='login')await checked(client.auth.signIn.email(credentials))
      const session=(await checked(client.auth.getSession()))?.session
      const previous=user
      user=session?.user
      if(prompts[action]){
        if(basic)throw Error("Track changed")
        if(!user || previous?.id!==user.id)throw Error('Session changed')
        const before=historyLog
        const length=before.length
        const rows=await backup(client,user.id,action,before)
        message=result[action]
        if(action==='restore'){
          if(!rows)message='No backup yet.|अभी कोई बैकअप नहीं है।|Aún no hay copia.'
          else {
            if(page!==3||basic||before!==historyLog||length!==historyLog.length)throw Error('Progress changed')
            localStorage.mtCollegeHistory=JSON.stringify(rows)
            historyLog=rows
            render()
          }
        }
      }
    }
  }catch{
    message=failed
  }finally{
    busy=false
    mount()
  }
}
window.mountCloud=mount
mount()
