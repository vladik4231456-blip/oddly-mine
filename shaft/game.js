import {testing} from './platform.js'
import {finds,prices,blockCoins} from './config.js'
import {s,save} from './save.js'

export const layer=()=>Math.floor(s.d/20)
export const life=()=>3+layer()*3
export function mine(){
  if(!s.e)return null
  const result={damage:s.hit,coins:0,meters:0,items:[]}
  if(!(testing&&s.infinite))s.e--
  s.h+=s.hit
  while(s.h>=life()){
    result.coins+=blockCoins(s,layer())
    result.meters++
    s.h-=life()
    s.d++
    const record=s.d>s.best
    s.best=Math.max(s.best,s.d)
    const item=finds.find(a=>a[0]===s.d)
    if(item?.[3]){if(record)result.items.push(item)}
    else if(item&&!s.found.includes(s.d)){
      s.found.push(s.d)
      result.items.push(item)
      result.coins+=10
    }
  }
  s.c+=result.coins
  s.all+=result.coins
  s.earned=(s.earned||0)+result.coins
  save()
  return result
}

export function quote(i,amount){
  const copy={...s}
  let count=0,cost=0
  const limit=i===2?1:amount
  while(count<limit){
    const p=prices(copy)[i]
    if(amount===Infinity&&cost+p>s.c&&count)break
    cost+=p
    count++
    if(i===0)copy.hit++
    if(i===1)copy.max+=50
    if(cost>s.c&&amount===Infinity)break
  }
  return {count,cost}
}
export function purchase(i,amount=1){
  if(![0,1,2].includes(i)||!Number.isInteger(amount)||amount<1||amount>100000)return false
  const {cost,count}=quote(i,amount)
  if(s.c<cost||(i===2&&s.auto))return false
  s.c-=cost
  if(i===0)s.hit+=count
  if(i===1){s.max+=50*count;s.e+=50*count}
  if(i===2)s.auto=1
  save()
  return true
}
