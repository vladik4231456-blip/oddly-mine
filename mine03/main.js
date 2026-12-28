import {repeatMs} from './config.js'
import {s,sync,save} from './save.js'
import {mine,purchase} from './game.js'
import {draw,effect} from './render.js'
import {$,panel,view,ui,show,hide} from './ui.js'

const pit=$('pit')
let hold
function stop(){clearInterval(hold)}
function refresh(){
  const changed=sync()
  if(s.pending){
    stop()
    show(5)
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
  if(refresh()||panel.open){stop();return}
  const hit=mine()
  if(hit){effect(hit);ui(hit.item)}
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
  stop()
  if(refresh())return
  if(b.id==='close'||b.hasAttribute('data-close'))hide()
  else if(b.hasAttribute('data-view'))show(Number(b.dataset.view))
  else if(b.hasAttribute('data-buy')&&purchase(Number(b.dataset.buy))){
    ui()
    show(0)
  }
})
refresh()
ui()
requestAnimationFrame(draw)
setInterval(()=>{refresh();ui()},500)
