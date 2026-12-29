import {boardClick} from './board.js'
import {network,online} from './platform.js'
import {connect,enqueue,markSummarySeen} from './cloud.js'
import {ready,testing} from './platform.js'
import {applyLab,labAction} from './lab.js'
import {repeatMs} from './config.js'
import {s,sync,save} from './save.js'
import {mine,purchase} from './game.js'
import {draw,effect} from './render.js'
import {$,panel,view,ui,show,hide,playerIcon,selectAmount} from './ui.js'

const pit=$('pit')
let hold
function stop(){clearInterval(hold)}
function refresh(){
  const changed=sync()
  if(s.pending){
    stop()
    show(5)
    markSummarySeen()
    s.pending=false
    save()
    ui()
    return true
  }
  if(changed){
    if(view===4)hide()
    else if(panel.open)show(view)
    ui()
  }
  return false
}
function dig(){
  if(!network.ready||refresh()||panel.open){stop();return}
  const hit=mine()
  if(hit){enqueue('dig');effect(hit);ui(hit.items)}
  if(!s.e){stop();show(4)}
}
pit.onpointerdown=e=>{
  if(!e.isPrimary)return
  e.preventDefault()
  pit.setPointerCapture(e.pointerId)
  stop()
  dig()
  if(s.auto&&s.e&&!panel.open)hold=setInterval(dig,repeatMs)
}
pit.onlostpointercapture=pit.onpointerup=pit.onpointercancel=window.onblur=stop
document.onvisibilitychange=()=>{stop();refresh();ui()}
panel.oncancel=e=>{e.preventDefault();hide()}
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  if(!network.ready&&b.hasAttribute('data-buy'))return
  stop()
  if(refresh())return
  boardClick(b.dataset)
  if(testing&&b.dataset.lab){
    labAction(b.dataset.lab)
    if(!refresh())show(7)
    ui()
    return
  }
  if(b.id==='close'||b.hasAttribute('data-close'))hide()
  else if(b.hasAttribute('data-view'))show(Number(b.dataset.view))
  else if(b.hasAttribute('data-qty'))selectAmount(Number(b.dataset.qty))
  else if(network.ready&&b.hasAttribute('data-buy')&&purchase(Number(b.dataset.buy),Number(b.dataset.num))){
    enqueue('buy',Number(b.dataset.num),Number(b.dataset.buy))
    ui()
    show(0)
    const receipt=$('receipt')
    receipt.hidden=false
    receipt.textContent=['Кирка · урон '+s.hit,'Энергия · лимит '+s.max,'Удержание открыто'][Number(b.dataset.buy)]
    setTimeout(()=>receipt.hidden=true,1600)
  }
})
document.addEventListener('submit',e=>{
  if(e.target.id!=='settings')return
  e.preventDefault()
  if(!refresh()&&applyLab(e.target)){ui();hide()}
})
const loader=$('descent')
if(online){
  loader.hidden=false
  document.querySelector('main').inert=true
}else loader.remove()
connect(changed=>{
  if(network.ready){
    loader.remove()
    document.querySelector('main').inert=false
  }else $('loadingText') && ($('loadingText').textContent=network.message)
  if(!network.ready)stop()
  if(online&&network.ready&&s.e===0&&view===4)show(4)
  if(!refresh()&&panel.open&&changed){
    if(view===4&&s.e)hide()
    else if(view>=0&&view!==8&&view!==9)show(view)
  }
  ui()
})
playerIcon()
refresh()
ui()
ready()
requestAnimationFrame(draw)
setInterval(()=>{refresh();ui()},500)
