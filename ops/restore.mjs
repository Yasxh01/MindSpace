import {DatabaseSync,backup} from 'node:sqlite'
import {existsSync} from 'node:fs'
import {open,unlink} from 'node:fs/promises'
import {resolve} from 'node:path'
export async function restore(from,to){
 const source=resolve(from),target=resolve(to)
 if(!existsSync(source)||['','-wal','-shm','-journal'].some(s=>existsSync(target+s)))throw Error('Choose an existing snapshot and a fresh destination')
 const db=new DatabaseSync(source,{readOnly:true})
 try{
   if(db.prepare('PRAGMA integrity_check').get().integrity_check!=='ok'||db.prepare('PRAGMA foreign_key_check').get())throw Error('Invalid snapshot')
   for(const table of ['users','sessions','classes','tasks','answers'])db.prepare('SELECT 1 FROM '+table).get()
   await (await open(target,'wx',0o600)).close()
   try{
     await backup(db,target)
     const restored=new DatabaseSync(target)
     try{
       restored.exec('DELETE FROM sessions')
       if(restored.prepare("select 1 from sqlite_master where name='codes'").get())restored.exec('DELETE FROM codes')
       if(restored.prepare('PRAGMA integrity_check').get().integrity_check!=='ok')throw Error('Restore failed')
     }finally{restored.close()}
   }catch(error){await unlink(target);throw error}
 }finally{db.close()}
}
if(process.argv[1]&&import.meta.filename===resolve(process.argv[1])){
 if(process.argv.length!==4)throw Error('Usage: node ops/restore.mjs snapshot.sqlite new.sqlite')
 await restore(process.argv[2],process.argv[3])
 console.log('Restored to a new file. Sessions and verification codes cleared.')
}
