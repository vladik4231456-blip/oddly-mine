import {fresh,period,moscow,firstMonday} from './config.js'

import {repository} from './repository.js'
import {testing,online} from './platform.js'
const slot=t=>Math.floor((t+moscow)/period)
const week=t=>Math.floor((slot(t)+12)/28)
export const seasonNo=w=>w-week(firstMonday)+1
export const refill=t=>(slot(t)+1)*period-moscow-t
export const remaining=t=>((week(t)+1)*28-12)*period-moscow-t
export let local=true
const initial=()=>({...fresh(),...(testing?{infinite:true,auto:1}:{}),best:0,all:0,found:[],week:week(Date.now()),slot:slot(Date.now())})
export const s=initial()
if(!online)try {Object.assign(s,repository.load())} catch {local=false}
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
    s.summary={number:seasonNo(s.week),depth:s.d,coins:s.c,hit:s.hit,max:s.max}
    s.pending=true
    Object.assign(s,fresh(),{week:week(t)})
  }
  s.e=s.max
  s.slot=slot(t)
  save()
  return true
}
