import { build } from 'esbuild'
import { mkdir, copyFile, readFile, writeFile, rm } from 'node:fs/promises'
const url = process.env.AMPLIFY_BACKEND_URL
const key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY
if (Boolean(url) !== Boolean(key)) throw Error('Both Amplify backend settings are required')
await mkdir('dist', { recursive:true })
for (const file of ['art.js','foundations.js','app.js','studio.js','conversation.js','flow.js','style.css']) await copyFile('frontend/'+file,'dist/'+file)
await build({entryPoints:['frontend/reader.mjs'],bundle:true,minify:true,outfile:'dist/reader.js',
  plugins:[{name:'inline-worker',setup(ctx){
    ctx.onLoad({filter:/pdf\.worker\.min\.mjs$/},async args=>({contents:await readFile(args.path,'utf8'),loader:'text'}))
  }}],define:{'import.meta.url':'document.currentScript.src'}})
await copyFile('node_modules/pdfjs-dist/LICENSE','dist/PDF-LICENSE.txt')
let html = await readFile('frontend/index.html','utf8')
html=html.replace('../dist/reader.js','reader.js')
if (url && key) {
  await build({
    entryPoints:['backend/cloud.mjs'], bundle:true, minify:true, outfile:'dist/cloud.js',
    define:{BACKEND_URL:JSON.stringify(url), PUBLIC_KEY:JSON.stringify(key)}
  })
  html = html.replace('</head>','<script defer src="cloud.js"></script>\n</head>')
} else await rm('dist/cloud.js',{force:true})
await writeFile('dist/index.html',html)
console.log(url ? 'Amplify account backups enabled' : 'Guest build. No AWS settings supplied.')
