const Library=(()=>{
 const words=text=>text.toLowerCase().match(/[\p{L}\p{M}]{4,}/gu)||[]
 const skip=new Set('that this from have with what where when which their your into about explain does also using such been will were more very other than each some then only between through would could there como para sobre esta esto tiene pero porque también द्वारा लिए तथा होता होती नहीं'.split(' '))
 function keyTerms(text){
   const counts=new Map()
   for(const word of words(text))if(!skip.has(word))counts.set(word,1+(counts.get(word)||0))
   return [...counts].sort((a,b)=>b[1]-a[1]).slice(0,6).map(row=>row[0])
 }
 function search(query,part){
   const keys=new Set(words(query).filter(x=>!skip.has(x)))
   return pages.flatMap((text,i)=>i<part.start||i>part.end?[]:text.split(/(?<=[.!?。।])\s+/u).map(s=>{
     const terms=new Set(words(s))
     const score=[...keys].filter(k=>terms.has(k)).length
     return {score,i,s:s.slice(0,600)}
   })).filter(x=>x.score).sort((a,b)=>b.score-a.score).slice(0,6)
 }
 function mount(){
   const el=document.getElementById('bookTools')
   if(!el)return
   let index=0,prior='',previousHits=[],qaLog=[]
   const parts=[]
   const selectedPages=Study.selected()
   el.replaceChildren()
   selectedPages.forEach((text,i)=>{
     if(!text.trim())return
     const heading=text.match(/(?:chapter|unit|capítulo|अध्याय)\s+[\dIVX]+[^.]{0,50}/i)?.[0]
     if(!parts.length||heading||i-parts.at(-1).start>=10)parts.push({start:i,heading:heading||'Pages '+(i+1)+'–'+Math.min(i+10,pages.length),text:''})
     parts.at(-1).end=i;parts.at(-1).text+=' '+text
   })
   if(!parts.length)return
   for(const part of parts)if(part.heading.startsWith('Pages '))part.heading='p. '+(part.start+1)+'–'+(part.end+1)
   const allowByok=!isClassroom||Classes.enabled
   function sectionExcerpts(part){
     return Study.sampleExcerpts(selectedPages.map((s,i)=>i>=part.start&&i<=part.end?s:'')).map(r=>({i:r.page-1,s:r.line}))
   }
   function paint(){
     const part=parts[index],terms=keyTerms(part.text)
     const related=parts.filter(p=>p!==part&&keyTerms(p.text).some(x=>terms.includes(x)))
     const flashcards=terms.map(word=>{
       const passage=part.text.split(/[.!?।]/).find(s=>s.toLowerCase().includes(word)&&s.trim().length>20)||''
       if(!passage)return ''
       const i=passage.toLowerCase().indexOf(word)
       const excerpt=passage.slice(Math.max(0,i-90),i)+' ____ '+passage.slice(i+word.length,i+word.length+110)
       return '<details><summary>'+escapeText(excerpt.trim())+'</summary><b>'+escapeText(word)+'</b></details>'
     }).filter(Boolean).join('')
     const qaHtml=qaLog.map(([q,a])=>'<div class="ai-msg"><b>'+escapeText(q)+'</b>'+a.split(/\n+/).map(s=>s.trim()).filter(Boolean).map(s=>'<p>'+escapeText(s)+'</p>').join('')+'</div>').join('')
     el.innerHTML='<details open><summary>'+t('Section passages & flashcards|खंड के अंश और फ्लैशकार्ड|Fragmentos y tarjetas por sección')+'</summary><form><label>' + t('Search passages or ask a question|अंश खोजें या प्रश्न पूछें|Buscar fragmentos o hacer una pregunta') + '<input type="search" required maxlength="200" placeholder="'+t('Keyword or question…|शब्द या प्रश्न…|Palabra clave o pregunta…')+'"></label><button class="solid">' + t('Find passages|अंश खोजें|Buscar fragmentos') + '</button></form><div class="results"></div>'+
       '<label>' + t('Section|खंड|Sección') + '<select>'+parts.map((p,i)=>'<option value="'+i+'" '+(index===i?'selected':'')+'>'+escapeText(p.heading)+'</option>').join('')+'</select></label>'+
       '<p class="pdf-terms">'+(terms.map(escapeText).join(' · ')||'—')+'</p><p>'+t('Related sections|संबंधित खंड|Secciones relacionadas')+' · '+(related.map(p=>escapeText(p.heading)).join(', ')||'—')+'</p>'+
       flashcards+'</details>'
     const form=el.querySelector('form')
     if(Classes.aiReady()){
       form.insertAdjacentHTML('afterend',Classes.aiButton('document','Ask about these notes|नोट्स के बारे में पूछें|Preguntar sobre los apuntes','Uses matching passages (or section overview) with page citations [p. N].|मिलते-जुलते अंश (या खंड सारांश) से [p. N] संदर्भ सहित उत्तर देता है।|Usa fragmentos coincidentes (o resumen) con citas [p. N].'))
     }else if(allowByok){
       form.insertAdjacentHTML('afterend','<div class="ai-help"><button type="button" class="pill" data-ai="document">Gemini · '+t('Ask about these notes|नोट्स के बारे में पूछें|Preguntar sobre los apuntes')+'</button><small>'+t('Uses your session Gemini key with page citations [p. N].|आपकी सत्र Gemini कुंजी से [p. N] संदर्भ सहित उत्तर देता है।|Usa tu clave de Gemini de sesión con citas [p. N].')+'</small><div aria-live="polite"></div></div>')
     }
     const live=el.querySelector('.ai-help [aria-live]')
     if(live&&qaHtml)live.innerHTML='<div class="ai-chat-log">'+qaHtml+'</div>'
     const aiBtn=el.querySelector('[data-ai=document]')
     if(aiBtn&&live){
       aiBtn.onclick=async e=>{
         e.stopPropagation()
         const text=form.querySelector('input').value.trim()||'Summarize the key ideas in this section.'
         const hits=search(text,part)
         const selected=hits.length?hits:(previousHits.length?previousHits:sectionExcerpts(part))
         if(!selected.length){live.textContent='No text found in this section.';return}
         previousHits=selected
         const excerpts=Study.pack(selected.map(h=>({page:h.i+1,line:h.s})))
         aiBtn.disabled=true
         live.textContent=t('Thinking…|सोच रहा हूँ…|Pensando…')
         try{
           let answer
           if(Classes.aiReady()){
             answer=(await Classes.api('gemini',{lang,mode:'document',text,excerpts,prior})).text
           }else{
             const key=(document.getElementById('pdfGeminiKey')?.value||sessionStorage.mtGeminiKey||'').trim()
             if(!key)throw Error(t('Enter a Gemini API key above or sign in first.|ऊपर Gemini API कुंजी दर्ज करें या साइन इन करें।|Ingresa una clave de Gemini arriba o inicia sesión.'))
             sessionStorage.mtGeminiKey=key
             const res=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',{
               method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},
               body:JSON.stringify({
                 systemInstruction:{parts:[{text:'Answer clearly using ONLY the supplied PDF excerpts. Cite page numbers [p. N].'}]},
                 contents:[{role:'user',parts:[{text:JSON.stringify({question:text,excerpts,prior})}]}],
                 generationConfig:{maxOutputTokens:700}
               })
             })
             if(!res.ok)throw Error('Gemini HTTP '+res.status)
             const data=await res.json()
             answer=data?.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('').trim()
           }
           if(live.isConnected===false)return
           prior=(prior+'\nQuestion: '+text+'\nAnswer: '+answer).slice(-1200)
           qaLog.push([text,answer])
           qaLog=qaLog.slice(-4)
           live.innerHTML='<div class="ai-chat-log">'+qaLog.map(([q,a])=>'<div class="ai-msg"><b>'+escapeText(q)+'</b>'+a.split(/\n+/).map(s=>s.trim()).filter(Boolean).map(s=>'<p>'+escapeText(s)+'</p>').join('')+'</div>').join('')+'</div>'
         }catch(err){live.textContent=err.message}
         finally{aiBtn.disabled=false}
       }
     }
   }
   el.onclick=e=>e.stopPropagation()
   el.onchange=e=>{e.stopPropagation();if(e.target.tagName==='SELECT'){index=+e.target.value;prior='';previousHits=[];qaLog=[];paint()}}
   el.onsubmit=e=>{
     e.preventDefault()
     const hits=search(e.target.querySelector('input').value,parts[index])
     el.querySelector('.results').innerHTML=hits.map(h=>'<blockquote><b>p. '+(h.i+1)+'</b> '+escapeText(h.s)+'</blockquote>').join('')||'<p>No matching text. Try another term.</p>'
   }
   paint()
 }
 return {mount}
})()
