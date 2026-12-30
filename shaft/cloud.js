import {request,failure} from './api.js'
import {online,network,account} from './platform.js'
import {s} from './save.js'
import {mine,purchase} from './game.js'

let queue=[],rev=0,busy=false,notify=()=>{},timer,after=0,loaded=false
const key='mine.pending.playtest.'+account
let shownSummary=null,storageFailed=false
function storageNotice(){
  if(storageFailed&&queue.length)network.message='Нет локальной копии · не закрывай игру'
}
const summaryKey=n=>'mine.summary.'+account+'.'+n
function summarySeen(n){
  if(shownSummary===n)return true
  try{return localStorage.getItem(summaryKey(n))==='1'}catch{return false}
}
export function markSummarySeen(){
  if(!online||!s.summary)return
  shownSummary=s.summary.number
  try{localStorage.setItem(summaryKey(shownSummary),'1')}catch{}
  if(!busy)schedule(0)
}
function ackArgs(){
  return s.summary?.seen===false&&summarySeen(s.summary.number)?{n:s.summary.number,idx:91}:{}
}
function persist(){
  if(!account)return
  try{
    if(queue.length)localStorage.setItem(key,JSON.stringify(queue))
    else localStorage.removeItem(key)
    storageFailed=false
  }catch{storageFailed=true}
  storageNotice()
}
function schedule(ms){
  clearTimeout(timer)
  timer=setTimeout(flush,ms)
}
export function enqueue(cmd,n=1,idx=0){
  if(!online)return
  const last=queue.at(-1)
  if(cmd==='dig'&&last?.cmd==='dig'&&last.expected==null&&last.n<24)last.n++
  else queue.push({cmd,n,idx,week:s.week,slot:s.slot})
  persist()
  if(!busy&&(queue.length===1&&queue[0].n===1||cmd==='buy'))schedule(cmd==='buy'?0:420)
}
function replay(){
  queue=queue.filter(a=>{
    if(a.expected!=null&&a.expected!==rev)return false
    if(a.week!==s.week||a.slot!==s.slot||!Number.isSafeInteger(a.n)||a.n<1)return false
    if(a.cmd==='buy')return (a.idx!==2||a.n===1)&&purchase(a.idx,a.n)
    if(a.cmd!=='dig'||a.n>24)return false
    a.n=Math.min(a.n,s.e)
    for(let i=0;i<a.n;i++)mine()
    return a.n>0
  })
}
export async function flush(){
  if(!online||busy||document.hidden&&!queue.length)return
  if(Date.now()<after){schedule(after-Date.now());return}
  busy=true
  const waiting=setTimeout(()=>{
    if(queue.length&&!storageFailed){network.message="Сохраняем…";notify(false)}
  },1500)
  const turn=loaded?queue[0]:null
  if(turn){turn.expected??=rev;persist()}
  try{
    let data
    try{
      data=await request(turn?.cmd||'read',turn||ackArgs())
    }catch(error){
      network.ready=false
      network.message=failure(error)
      if(queue.length&&error.message!=='401'){
        network.message+=storageFailed?' · не закрывай игру':' · ждём синхронизации'
      }
      notify(false)
      return
    }
    const changed=s.place!==data.state.place||rev!==data.rev||s.bonus!==data.state.bonus
    rev=data.rev
    network.offset=data.time-Date.now()
    network.ready=true
    network.message=''
    if(!loaded){
      loaded=true
      try{
        const saved=account&&JSON.parse(localStorage.getItem(key))
        if(Array.isArray(saved)&&saved.every(a=>a&&typeof a==='object'))queue=saved
      }catch{}
      // An in-flight command can already have committed before the app closed.
      if(queue[0]?.expected!=null&&queue[0].expected!==rev)queue.shift()
    }else if(turn){
      if(data.status==='slow'){
        after=Date.now()+Math.ceil(turn.n*1000/12)+100
        network.message='Синхронизация…'
      }else{
        // A stale revision can acknowledge a lost response. Never replay that
        // ambiguous command against a newer revision or discard its successors.
        queue.shift()
        if(data.status!=='ok')network.message='Сверяем прогресс…'
      }
    }
    Object.assign(s,data.state)
    replay()
    persist()
    if(s.summary&&!s.summary.seen&&!summarySeen(s.summary.number))s.pending=true
    else s.pending=false
    notify(changed)
  }finally{
    clearTimeout(waiting)
    busy=false
    schedule(!network.ready?3500:queue.length||ackArgs().idx?0:network.message?1800:30000)
  }
}
export function connect(fn){
  if(!online)return
  notify=fn
  document.addEventListener('visibilitychange',flush)
  window.addEventListener('online',flush)
  window.addEventListener('pagehide',()=>{if(queue.length)flush()})
  window.addEventListener('pageshow',e=>{if(e.persisted)flush()})
  flush()
}