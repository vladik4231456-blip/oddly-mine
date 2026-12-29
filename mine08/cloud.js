import {request,failure} from './api.js'
import {online,network} from './platform.js'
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
  if(document.hidden&&(!queue.length||!network.ready))return
  busy=true
  const turn=queue.shift()||{cmd:'read',n:0,idx:0}
  try{
    const data=await request(turn.cmd,{...turn,expected:rev})
    const changed=s.place!==data.state.place||rev!==data.rev||s.bonus!==data.state.bonus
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
    // Retry with the same revision. A committed turn returns stale instead of charging twice.
    if(turn.cmd!=='read')queue.unshift(turn)
    network.message=failure(error)+(error.message==='401'?'':' · Повторяем подключение')
    notify(false)
  }finally{
    busy=false
    schedule(!network.ready?4500:queue.length?0:30000)
  }
}
export function connect(fn){
  if(!online)return
  notify=fn
  document.addEventListener('visibilitychange',flush)
  window.addEventListener('online',flush)
  flush()
}
