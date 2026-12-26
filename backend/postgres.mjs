import pg from 'pg'
import {AsyncLocalStorage} from 'node:async_hooks'
import {readFile} from 'node:fs/promises'
export const schema=new URL('../supabase/migrations/202612270001_mindtrace.sql',import.meta.url)

export function connect(uri,ca){
 const url=new URL(uri)
 if(!['postgres:','postgresql:'].includes(url.protocol)||!url.password)throw Error('Invalid SUPABASE_DB_URL')
 const pool=new pg.Pool({host:url.hostname,port:Number(url.port||5432),database:decodeURIComponent(url.pathname.slice(1)),user:decodeURIComponent(url.username),password:decodeURIComponent(url.password),ssl:{rejectUnauthorized:true,...(ca?{ca:ca.replaceAll('\\n','\n')}:{})},max:6,connectionTimeoutMillis:10000})
 pool.on('error',e=>console.error('Postgres pool error',e.code))
 return pool
}

export function postgres(pool){
 const context=new AsyncLocalStorage()
 async function transaction(fn){
   if(context.getStore())return fn()
   if(!pool.connect)return pool.transaction(client=>context.run(client,fn))
   const client=await pool.connect()
   try{
     await client.query('BEGIN')
     const value=await context.run(client,fn)
     await client.query('COMMIT')
     return value
   }catch(e){await client.query('ROLLBACK');throw e}
   finally{client.release()}
 }
 async function query(sql,args){
   let n=0
   const ignore=sql.startsWith('insert or ignore')
   const returning=/^insert into (users|classes|topics)\(/.test(sql)
   const statement=sql.replace('insert or ignore','insert')
     .replace(/(from|into|join|update) (users|sessions|members|classes|tasks|answers|audit|practice|documents|identities|emails|codes|topics)\b/gi,'$1 mindtrace.$2')
     .replace('sum(a.choice=t.correct)','sum((a.choice=t.correct)::int)')
     .replace('where name=?','where lower(name)=lower(?)')
     .replace(/\?/g,()=>'$'+(++n))+(ignore?' ON CONFLICT DO NOTHING':'')+(returning?' RETURNING id':'')
   const result=await (context.getStore()||pool).query(statement,args)
   for(const row of result.rows)for(const k of ['expires','created','due','n','responses','correctcount']){
     if(typeof row[k]==='string')row[k]=Number(row[k])
   }
   for(const row of result.rows)if('correctcount' in row){row.correctCount=row.correctcount;delete row.correctcount}
   return result
 }
 return {
   get:async(sql,...args)=>(await query(sql,args)).rows[0],
   all:async(sql,...args)=>(await query(sql,args)).rows,
   run:async(sql,...args)=>{
     const result=await query(sql,args)
     return {changes:result.rowCount??result.affectedRows,lastInsertRowid:result.rows[0]?.id}
   },
   transaction,
   close:()=>pool.end?.()
 }
}

if(process.argv[1]&&import.meta.filename===process.argv[1]){
 if(!process.env.SUPABASE_DB_URL)process.loadEnvFile('.env')
 if(!process.env.SUPABASE_DB_URL)throw Error('Set SUPABASE_DB_URL first')
 const pool=connect(process.env.SUPABASE_DB_URL,process.env.SUPABASE_DB_CA)
 try{await pool.query(await readFile(schema,'utf8'));console.log('MindTrace schema ready')}
 finally{await pool.end()}
}
