import { build } from 'esbuild'
import { mkdir, copyFile, readFile, writeFile, rm } from 'node:fs/promises'
const classroom=process.argv.includes("--classroom")
const out=classroom?"classroom":"dist"
const url = !classroom && process.env.AMPLIFY_BACKEND_URL
const key = !classroom && process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY
if (Boolean(url) !== Boolean(key)) throw Error('Both Amplify backend settings are required')
await mkdir(out, { recursive:true })
for (const file of ['art.js','foundations.js','app.js','studio.js','flow.js','style.css','experiments.js','models.js','plots.js','labs.js','labs.css']) await copyFile('frontend/'+file,out+'/'+file)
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
if (url && key) {
  await build({
    entryPoints:['backend/cloud.mjs'], bundle:true, minify:true, outfile:out+'/cloud.js',
    define:{BACKEND_URL:JSON.stringify(url), PUBLIC_KEY:JSON.stringify(key)}
  })
  html = html.replace('</head>','<script defer src="cloud.js"></script>\n</head>')
} else await rm(out+'/cloud.js',{force:true})
await writeFile(out+'/index.html',html)
console.log(url ? 'Amplify account backups enabled' : 'Guest build. No AWS settings supplied.')
