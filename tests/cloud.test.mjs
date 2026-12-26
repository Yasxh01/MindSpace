import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {PGlite} from '@electric-sql/pglite'
import {backup,snapshot} from '../backend/backup.mjs'
const rows=[{id:0,pick:1,confidence:2,transfer:0,pass:true}]
assert.deepEqual(snapshot([{...rows[0],email:'ignored',pass:false}]),rows)
assert.throws(()=>snapshot([{...rows[0],pick:3}]))
assert.throws(()=>snapshot([]))
assert.throws(()=>snapshot(Array(501).fill(rows[0])))
let record
const fake={from(name){
  assert.equal(name,'college_progress')
  return {
    upsert(data){record=data;return {}},
    select(){return {eq:(_,id)=>({data:record?.owner_id===id?[record]:[]})}},
    delete(){return {eq:(_,id)=>{if(record?.owner_id===id)record=null;return {}}}}
  }
}}
await backup(fake,'a','upload',rows)
assert.deepEqual(await backup(fake,'a','restore'),rows)
await backup(fake,'a','remove')
assert.equal(await backup(fake,'a','restore'),null)
await assert.rejects(backup({from:()=>({upsert:()=>({error:Error('offline')})})},'a','upload',rows))
const db=new PGlite()
try{
  await db.exec(`create role anon; create role authenticated;
    create schema auth;
    create function auth.uid() returns text language sql stable as
    $$ select current_setting('test.uid') $$;
    grant usage on schema auth to authenticated;`)
  await db.exec(await readFile('backend/migrations/20261226130000_progress.sql','utf8'))
  await db.exec(await readFile('backend/migrations/20261226140000_college.sql','utf8'))
  await db.exec('set role anon')
  await assert.rejects(db.query('select * from college_progress'),/permission denied/)
  await db.exec("set role authenticated; set test.uid='a'")
  const write=()=>db.query('insert into college_progress(owner_id,attempts) values (auth.uid(),$1) on conflict(owner_id) do update set attempts=excluded.attempts',[JSON.stringify(rows)])
  await write()
  await write()
  const read=async()=> (await db.query('select attempts from college_progress')).rows
  assert.deepEqual(await read(),[{attempts:rows}])
  await db.exec("set test.uid='b'")
  assert.deepEqual(await read(),[])
  await assert.rejects(db.exec("insert into college_progress(owner_id,attempts) values ('a','[{}]')"),/row-level security/)
  await db.exec('delete from college_progress')
  await write()
  await db.exec("set test.uid='a'")
  assert.deepEqual(await read(),[{attempts:rows}])
  await db.exec('delete from college_progress')
  assert.deepEqual(await read(),[])
  console.log('Backup round-trip, validation, error handling and PostgreSQL owner isolation passed')
}finally{await db.close()}
