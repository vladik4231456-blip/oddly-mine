// node tests/smoke.mjs
import {readFileSync} from 'node:fs'
const code=readFileSync(new URL('../shaft/mine.js',import.meta.url),'utf8')
const noop=()=>{}
const ctx=new Proxy({canvas:{clientWidth:360,clientHeight:512}},{get:(o,k)=>o[k]??noop})
const node=()=>({dataset:{},classList:{add:noop,remove:noop,toggle:noop},getContext:()=>ctx,addEventListener:noop,remove:noop,showModal:noop,style:{},textContent:''})
const nodes={}
const get=k=>nodes[k]??=node()
const doc={querySelector:get,getElementById:get,querySelectorAll:()=>[node(),node(),node()],addEventListener:noop}
const run=new Function('window','document','localStorage','requestAnimationFrame','setInterval','performance', '"use strict";\n'+code+`
if(rocks.length!==15||colors.length!==15)throw Error('layers')
for(let i=0;i<31;i++){
 s.d=i*20;s.hit=i+1
 ui();draw(500*i+500)
 if(life()!==3+3*i||$('rock').textContent!==rocks[i%15].toUpperCase())throw Error('depth')
}
if(new Set([1,3,5,8,12,18].map(tier)).size!==6)throw Error('equipment')
for(const n of [0,1,2,3,4,6])show(n)
Object.assign(s,{week:1,slot:1,best:600,found:[5],max:750})
sync(1800000000000)
if(s.d||s.max!==500||s.hit!==1||s.best!==600||s.found[0]!==5)throw Error('season')
`)
run({location:{pathname:'/index.html'}},doc,{getItem:()=>null,setItem:noop},noop,noop,{now:()=>1})
console.log('PASS')
