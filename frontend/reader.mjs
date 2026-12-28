import {getDocument, GlobalWorkerOptions} from 'pdfjs-dist'
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs'
GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([worker],{type:'text/javascript'}))

window.readPages=async (file,ocrLang,onlyPages)=>{
  let worker,scans=0
  const task=getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,
    useWasm:false,useWorkerFetch:false,disableFontFace:true,stopAtErrors:true})
  const timer=setTimeout(()=>task.destroy(),ocrLang?300000:90000)
  try{
    const pdf=await task.promise
    if(pdf.numPages>400)throw Error('large')
    const pages=[]
    let size=0
    for(let i=1;i<=pdf.numPages;i++){
      if(onlyPages&&!onlyPages.includes(i)){pages.push('');continue}
      const page=await pdf.getPage(i)
      const parts=await page.getTextContent()
      let text=parts.items.map(item=>item.str).join(' ').replace(/\s+/g,' ').trim()
      if(!text&&ocrLang&&++scans<=12){
        if(!window.Tesseract)await new Promise((ok,fail)=>{
          const script=document.createElement('script')
          script.src='/ocr/tesseract.min.js'
          script.onload=ok
          script.onerror=fail
          document.head.append(script)
        })
        const base=location.origin+'/ocr'
        worker??=await window.Tesseract.createWorker(ocrLang,1,{workerPath:base+'/worker.min.js',corePath:base+'/tesseract-core-lstm.wasm.js',langPath:base,workerBlobURL:false,cacheMethod:'none'})
        const initial=page.getViewport({scale:1})
        const viewport=page.getViewport({scale:1800/Math.max(initial.width,initial.height)})
        const canvas=document.createElement('canvas')
        canvas.width=viewport.width
        canvas.height=viewport.height
        await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise
        text=(await worker.recognize(canvas)).data.text.trim()
      }
      size+=text.length
      if(size>3000000)throw Error('large')
      pages.push(text)
      page.cleanup()
    }
    return pages
  } finally {
    clearTimeout(timer)
    await worker?.terminate()
    await task.destroy()
  }
}
