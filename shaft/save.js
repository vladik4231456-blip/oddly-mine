import {fresh,revisedEconomy,period,moscow,firstMonday} from './config.js'

import {repository} from './repository.js'
import {testing,online} from './platform.js'
const slot=t=>Math.floor((t+moscow)/period)
const week=t=>Math.floor((slot(t)+12)/28)
export const seasonNo=w=>w-week(firstMonday)+1
export const refill=t=>(slot(t)+1)*period-moscow-t
export const remaining=t=>((week(t)+1)*28-12)*period-moscow-t
export let local=true
const initial=()=>({...fresh(),...(testing?{infinite:true,auto:1}:{}),best:0,all:0,seasons:0,found:[],week:week(Date.now()),slot:slot(Date.now())})
export const s=initial()
// Legacy local saves predate the earned statistic.
export function earnedFromUpgrades(p){
  const k=p.hit-1,m=(p.max-500-(p.bonus||0))/50
  return p.c+10*k*(k+1)*(2*k+1)/6+m*(40+50*(m-1))+35*p.auto +
    (revisedEconomy(p)?10*m*(m-1)*(2*m-1):0)
}
if(!online)try {
  const stored=repository.load()
  Object.assign(s,stored)
  if(stored&&stored.earned==null)s.earned=earnedFromUpgrades(s)
} catch {local=false}
export function save(){
  if(online)return
  try {repository.persist(s)} catch {local=false}
}
export function resetLab(){
  if(!testing)return
  for(const field of Object.keys(s))delete s[field]
  Object.assign(s,initial())
  save()
}
export function sync(t=Date.now(),force=false){
  if(online)return false
  const simulate=testing&&force
  if(!simulate&&s.slot===slot(t)&&s.week===week(t))return false
  if(simulate||s.week!==week(t)){
    s.summary={number:seasonNo(s.week),depth:s.d,coins:s.c,earned:s.earned,hit:s.hit,max:s.max}
    s.pending=true
    s.seasons++
    Object.assign(s,fresh(),{week:week(t)})
  }
  s.e=s.max
  s.slot=slot(t)
  save()
  return true
}
