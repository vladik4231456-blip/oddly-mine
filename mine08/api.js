import {initData} from './platform.js'

export async function request(cmd,{n=0,idx=0,expected=0}={}){
  const controller=new AbortController()
  const cancel=setTimeout(()=>controller.abort(),9000)
  try{
    const r=await fetch('https://fjaqjrrbdimdksaerher.supabase.co/functions/v1/mine',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({cmd,n,idx,expected,initData}),signal:controller.signal,keepalive:true
    })
    if(!r.ok)throw Error(String(r.status))
    const data=await r.json()
    if(cmd==='friends'){
      if(!Number.isSafeInteger(data?.bonus)||data.bonus<0||!Array.isArray(data.names))throw Error('format')
    }else if(cmd==='board'){
      if(!data?.self||!Array.isArray(data.rows))throw Error('format')
    }else if(!data?.state||!Number.isSafeInteger(data.rev)||!Number.isFinite(data.time))throw Error('format')
    return data
  }finally{clearTimeout(cancel)}
}
export function failure(e){
  if(e.message==='401')return 'Переоткрой игру в Telegram'
  if(e.message==='format'||e instanceof SyntaxError)return 'Сервер вернул неполные данные'
  if(/^\d+$/.test(e.message))return 'Ошибка сервера · '+e.message
  return 'Нет связи'
}