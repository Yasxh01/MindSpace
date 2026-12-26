import {getDocument, GlobalWorkerOptions} from 'pdfjs-dist'
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs'
GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([worker],{type:'text/javascript'}))

window.readPages=async file=>{
  const task=getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,
    useWasm:false,useWorkerFetch:false,disableFontFace:true,stopAtErrors:true})
  const timer=setTimeout(()=>task.destroy(),30000)
  try{
    const pdf=await task.promise
    if(pdf.numPages>40)throw Error('large')
    const pages=[]
    let size=0
    for(let i=1;i<=pdf.numPages;i++){
      const page=await pdf.getPage(i)
      const parts=await page.getTextContent()
      const text=parts.items.map(item=>item.str).join(' ').replace(/\s+/g,' ').trim()
      size+=text.length
      if(size>500000)throw Error('large')
      pages.push(text)
      page.cleanup()
    }
    return pages
  } finally {
    clearTimeout(timer)
    await task.destroy()
  }
}
