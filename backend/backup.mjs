export function snapshot(rows) {
  if (!Array.isArray(rows) || !rows.length || rows.length > 500) throw Error('Invalid history')
  return rows.map(({id,pick,confidence,transfer,variant})=>{
    if (![0,1,2].includes(id) || ![0,1,2].includes(confidence) ||
        ![0,1].includes(pick) || ![0,1].includes(transfer)) throw Error('Invalid attempt')
    return {id,pick,confidence,transfer,...(variant===1?{variant}:{}),pass:transfer===[0,1,0][id]}
  })
}

export async function checked(request) {
  const {data,error}=await request
  if(error) throw error
  return data
}

export async function backup(client,user,action,rows) {
  const table=client.from('college_progress')
  if(action==='upload') {
    await checked(table.upsert({owner_id:user,attempts:snapshot(rows.slice(-500)),
      updated_at:new Date().toISOString()},{onConflict:'owner_id'}))
  } else if(action==='remove'){
    await checked(table.delete().eq('owner_id',user))
  } else if(action==='restore'){
    const data=await checked(table.select('attempts').eq('owner_id',user))
    return data.length ? snapshot(data[0].attempts) : null
  } else throw Error('Unknown action')
}
