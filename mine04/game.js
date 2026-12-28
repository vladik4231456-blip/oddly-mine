import {testing} from './platform.js'
import {finds,prices} from './config.js'
import {s,save} from './save.js'

export const layer=()=>Math.floor(s.d/20)
export const life=()=>3+layer()*3
export function mine(){
  if(!s.e)return null
  const result={damage:s.hit,coins:0,meters:0}
  if(!(testing&&s.infinite))s.e--
  s.h+=s.hit
  while(s.h>=life()){
    result.coins+=2+layer()
    result.meters++
    s.h-=life()
    s.d++
    s.best=Math.max(s.best,s.d)
    const item=finds.find(a=>a[0]===s.d)
    if(item&&!s.found.includes(s.d)){
      s.found.push(s.d)
      result.item=item
      result.coins+=10
    }
  }
  s.c+=result.coins
  s.all+=result.coins
  save()
  return result
}
export function purchase(i){
  const price=prices(s)[i]
  if(!price||s.c<price||(i===2&&s.auto))return false
  s.c-=price
  if(i===0)s.hit++
  if(i===1){s.max+=50;s.e+=50}
  if(i===2)s.auto=1
  save()
  return true
}
