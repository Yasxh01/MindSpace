import { gzipSync, gunzipSync } from 'node:zlib'
import { build } from 'esbuild'
import { mkdir, copyFile, readFile, writeFile } from 'node:fs/promises'
const campus=process.argv.includes("--campus")
const classroom=campus||process.argv.includes("--classroom")
const out=campus?"campus":classroom?"classroom":"dist"
await mkdir(out, { recursive:true })
for(const f of ['school.css','design.css','planner.js','classes.js','study.js','library.js','advanced.js'])await copyFile('frontend/'+f,out+'/'+f)
if(campus){
  await mkdir(out+'/ocr',{recursive:true})
  for(const lang of ['eng','spa','hin']){
    const name=lang+'.traineddata.gz'
    const source='node_modules/@tesseract.js-data/'+lang+'/4.0.0_best_int/'+name
    const target=out+'/ocr/'+name
    if(lang!=='hin'){await copyFile(source,target);continue}
    // The Hindi pack includes two retired Tesseract parameters. Comment them
    // in the config section only, keeping every traineddata offset intact.
    const data=gunzipSync(await readFile(source))
    const start=Number(data.readBigInt64LE(4))
    const end=data.indexOf(0,start)
    if(start>=0&&end>start){
      const config=data.toString('latin1',start,end)
      for(const match of config.matchAll(/^(?:classify_misfit_junk_penalty|merge_fragments_in_matrix) /gm)){
        data[start+match.index]=35
      }
    }
    await writeFile(target,gzipSync(data))
  }
  for(const f of ['tesseract.min.js','worker.min.js'])await copyFile('node_modules/tesseract.js/dist/'+f,out+'/ocr/'+f)
  await copyFile('node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js',out+'/ocr/tesseract-core-lstm.wasm.js')
}
for (const file of ['brand.svg','art.js','foundations.js','app.js','studio.js','flow.js','style.css','experiments.js','models.js','plots.js','labs.js','labs.css']) await copyFile('frontend/'+file,out+'/'+file)
await copyFile(classroom?'frontend/local.js':'frontend/conversation.js',out+'/conversation.js')
await build({entryPoints:['frontend/reader.mjs'],bundle:true,minify:true,outfile:out+'/reader.js',
  plugins:[{name:'inline-worker',setup(ctx){
    ctx.onLoad({filter:/pdf\.worker\.min\.mjs$/},async args=>({contents:await readFile(args.path,'utf8'),loader:'text'}))
  }}],define:{'import.meta.url':'document.currentScript.src'}})
await copyFile('node_modules/pdfjs-dist/LICENSE',out+'/PDF-LICENSE.txt')
let html = await readFile('frontend/index.html','utf8')
html=html.replace('../dist/reader.js','reader.js')
if(classroom)html=html.replace('<head>',`<head>
<meta name="mindtrace-mode" content="classroom">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'self'; script-src 'self' blob:; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'">`)
if(campus)html=html.replace('<head>','<head><meta name="mindtrace-server" content="enabled">').replace("connect-src 'self'","connect-src 'self' https://generativelanguage.googleapis.com").replace("script-src 'self' blob:","script-src 'self' blob: 'wasm-unsafe-eval'")
await writeFile(out+'/index.html',html)
console.log(campus?'Connected build ready':classroom?'Offline classroom build ready':'Guest build ready')
