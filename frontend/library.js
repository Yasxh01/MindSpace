const Library=(()=>{
 const words=text=>text.toLowerCase().match(/[\p{L}\p{M}]{3,}/gu)||[]
 const skip=new Set('the and this that from are for have with how can what who where why their which your into when una los del las que por para como है हैं और'.split(' '))
 function keyTerms(text){
   const counts=new Map()
   for(const word of words(text))if(!skip.has(word))counts.set(word,1+(counts.get(word)||0))
   return [...counts].sort((a,b)=>b[1]-a[1]).slice(0,6).map(row=>row[0])
 }
 function search(query){
   const keys=new Set(words(query).filter(x=>!skip.has(x)))
   return pages.flatMap((text,i)=>text.split(/(?<=[.!?。।])\s+/u).map(s=>{
     const terms=new Set(words(s))
     const score=[...keys].filter(k=>terms.has(k)).length
     return {score,i,s:s.slice(0,600)}
   })).filter(x=>x.score).sort((a,b)=>b.score-a.score).slice(0,6)
 }
 function mount(){
   const el=document.getElementById('bookTools')
   if(!el)return
   let index=0,prior='',previousHits=[]
   const parts=[]
   pages.forEach((text,i)=>{
     const heading=text.match(/(?:chapter|unit|capítulo|अध्याय)\s+[\dIVX]+[^.]{0,50}/i)?.[0]
     if(!parts.length||heading||i-parts.at(-1).start>=10)parts.push({start:i,heading:heading||'Pages '+(i+1)+'–'+Math.min(i+10,pages.length),text:''})
     parts.at(-1).text+=' '+text
   })
   function paint(){
     const part=parts[index],terms=keyTerms(part.text)
     const related=parts.filter(p=>p!==part&&keyTerms(p.text).some(x=>terms.includes(x)))
     el.innerHTML='<details open><summary>'+t('Explore your notes|नोट्स खोजें|Explorar apuntes')+'</summary><form><label>' + t('Search by question or keyword|प्रश्न या शब्द से खोजें|Buscar por pregunta o palabra') + '<input type="search" required maxlength="200"></label><button class="solid">' + t('Find passages|अंश खोजें|Buscar fragmentos') + '</button></form><div class="results"></div>'+
       '<label>' + t('Section|खंड|Sección') + '<select>'+parts.map((p,i)=>'<option value="'+i+'" '+(index===i?'selected':'')+'>'+escapeText(p.heading)+'</option>').join('')+'</select></label>'+
       '<p>'+terms.map(escapeText).join(' · ')+'</p><p>Connected by shared terms · '+(related.map(p=>escapeText(p.heading)).join(', ')||'—')+'</p>'+
       terms.map(word=>{
         const passage=part.text.split(/[.!?।]/).find(s=>s.toLowerCase().includes(word))||''
         const i=passage.toLowerCase().indexOf(word)
         const excerpt=passage.slice(Math.max(0,i-90),i)+' ____ '+passage.slice(i+word.length,i+word.length+110)
         return '<details><summary>'+escapeText(excerpt)+'</summary><b>'+escapeText(word)+'</b></details>'
       }).join('')+'</details>'
     const form=el.querySelector('form')
     form.insertAdjacentHTML('afterend',Classes.aiButton('document','Ask about these notes|नोट्स के बारे में पूछें|Preguntar sobre los apuntes','Sends your question, recent conversation and matching excerpts to Google. Avoid private material.|Google को सवाल, हाल की बातचीत और अंश भेजता है। निजी जानकारी न दें।|Envía tu pregunta, conversación reciente y fragmentos a Google. Evita información privada.'))
     Classes.bindAI(el,()=>{
       const text=form.querySelector('input').value.trim()
       if(!text)throw Error('Enter a question first.')
       const hits=search(text)
       const selected=hits.length?hits:previousHits
       if(!selected.length)throw Error('No matching passages. Include a term from the PDF.')
       previousHits=selected
       const excerpts=selected.map(h=>'[p. '+(h.i+1)+'] '+h.s).join('\n')
       return {text,excerpts,prior}
     },({text},answer)=>{prior=(prior+'\nQuestion: '+text+'\nAnswer: '+answer).slice(-1200)})
   }
   el.onclick=e=>e.stopPropagation()
   el.onchange=e=>{e.stopPropagation();if(e.target.tagName==='SELECT'){index=+e.target.value;paint()}}
   el.onsubmit=e=>{
     e.preventDefault()
     const hits=search(e.target.querySelector('input').value)
     el.querySelector('.results').innerHTML=hits.map(h=>'<blockquote><b>p. '+(h.i+1)+'</b> '+escapeText(h.s)+'</blockquote>').join('')||'<p>No matching text. Try another term.</p>'
   }
   paint()
 }
 return {mount}
})()
