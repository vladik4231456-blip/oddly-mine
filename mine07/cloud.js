import {online,initData,network} from './platform.js'
import {s} from './save.js'
import {mine,purchase} from './game.js'

const queue=[]
let rev=0,busy=false,notify=()=>{},timer
function schedule(ms){
  clearTimeout(timer)
  timer=setTimeout(flush,ms)
}
export function enqueue(cmd,n=1,idx=0){
  if(!online)return
  const last=queue.at(-1)
  if(cmd==='dig'&&last?.cmd==='dig'&&last.n<24)last.n++
  else queue.push({cmd,n,idx})
  if(!busy&&((queue.length===1&&queue[0].n===1)||cmd==='buy'))schedule(cmd==='buy'?0:220)
}
export async function flush(){
  if(!online||busy)return
  if(document.hidden&&!queue.length)return
  busy=true
  const turn=queue.shift()||{cmd:'read',n:0,idx:0}
  const controller=new AbortController()
  const cancel=setTimeout(()=>controller.abort(),9000)
  try{
    const response=await fetch('https://fjaqjrrbdimdksaerher.supabase.co/functions/v1/mine',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...turn,expected:rev,initData}),signal:controller.signal,keepalive:true
    })
    if(!response.ok)throw new Error(String(response.status))
    const data=await response.json()
    const changed=rev!==data.rev||s.bonus!==data.state.bonus
    rev=data.rev
    network.offset=data.time-Date.now()
    network.ready=true
    network.message=''
    if(data.status!=='ok'){
      queue.length=0
      network.message=data.status==='slow'?'Слишком быстро · Сделай паузу':'Прогресс обновлён с сервера'
      setTimeout(()=>{if(network.ready)network.message=''},1800)
    }
    Object.assign(s,data.state)
    // Only replay input still waiting for the server, never send a local snapshot.
    for(const action of queue){
      if(action.cmd==='dig'){for(let i=0;i<action.n;i++)mine()}
      else purchase(action.idx,action.n)
    }
    if(s.summary){
      const key='mine.summary.'+s.summary.number
      try{if(!sessionStorage.getItem(key)){s.pending=true;sessionStorage.setItem(key,'1')}}catch{}
    }
    notify(changed)
  }catch(error){
    network.ready=false
    queue.length=0
    network.message=error.message==='401'?'Переоткрой игру в Telegram':error.message==='503'?'Сервер ещё настраивается':'Нет связи · Повторяем подключение'
    notify(false)
  }finally{
    clearTimeout(cancel)
    busy=false
    schedule(queue.length?0:network.ready?30000:12000)
  }
}
export function connect(fn){
  if(!online)return
  notify=fn
  document.addEventListener('visibilitychange',flush)
  window.addEventListener('online',flush)
  flush()
}
