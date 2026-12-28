import {fresh,period,moscow,firstMonday} from './config.js'

const key='oddly.mine.01'
const slot=t=>Math.floor((t+moscow)/period)
const week=t=>Math.floor((slot(t)+12)/28)
export const seasonNo=w=>w-week(firstMonday)+1
export const refill=t=>(slot(t)+1)*period-moscow-t
export const remaining=t=>((week(t)+1)*28-12)*period-moscow-t
export let local=true
const now=Date.now()
export const s={...fresh(),best:0,all:0,found:[],week:week(now),slot:slot(now)}
try {Object.assign(s,JSON.parse(localStorage.getItem(key)))} catch {local=false}
export function save(){
  try {localStorage.setItem(key,JSON.stringify(s))} catch {local=false}
}
export function sync(t=Date.now()){
  if(s.slot===slot(t)&&s.week===week(t))return false
  if(s.week!==week(t)){
    s.summary={number:seasonNo(s.week),depth:s.d,coins:s.c,hit:s.hit,max:s.max}
    s.pending=true
    Object.assign(s,fresh(),{week:week(t)})
  }
  s.e=s.max
  s.slot=slot(t)
  save()
  return true
}
