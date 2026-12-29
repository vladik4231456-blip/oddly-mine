// node tests/season.mjs
import {readFileSync} from 'node:fs'
const load=name=>readFileSync(new URL('../shaft/'+name+'.js',import.meta.url),'utf8').replace(/^import .*$/gm,'').replace(/^export /gm,'')
const source=['config','save','game','cloud'].map(load).join('\n')
const create=new Function('request','localStorage','online','account','repository',`
const testing=!online,network={},document={},failure=e=>e.message,setTimeout=()=>{},clearTimeout=()=>{}
`+source+`
return {s,mine,purchase,sync,flush,markSummarySeen,earnedFromUpgrades}
`)
function check(ok,msg){if(!ok)throw Error(msg)}
const memory=new Map()
const storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)}
const baseline={d:0,e:500,max:500,hit:1,auto:0,c:0,h:0,best:0,all:0,earned:0,found:[],week:2975,slot:83300}
let current={...baseline,summary:{number:1,earned:185,coins:100,seen:false},seasons:1}
let acks=0
async function request(cmd,args){
  if(cmd==='read'&&args.idx===91){check(args.n===1,'ack season');acks++;current.summary.seen=true}
  return {state:JSON.parse(JSON.stringify(current)),rev:2,time:Date.now(),status:'ok'}
}
const emptyRepo={load:()=>null,persist:()=>{}}
let app=create(request,storage,true,12,emptyRepo)
await app.flush()
check(app.s.pending,'first display')
app.markSummarySeen()
app=create(request,storage,true,12,emptyRepo)
await app.flush()
check(!app.s.pending,'restart before server ack')
await app.flush()
check(acks===1&&app.s.summary.seen,'server acknowledgement')
app=create(request,storage,true,12,emptyRepo)
await app.flush()
check(!app.s.pending,'no repeated display after server ack')
current.summary.seen=false
app=create(request,storage,true,13,emptyRepo)
await app.flush()
check(app.s.pending,'account isolation')
const local=create(request,storage,false,0,emptyRepo)
Object.assign(local.s,{d:0,h:0,hit:2,auto:1,max:550,c:100,earned:185,best:80,all:185,found:[5]})
check(local.earnedFromUpgrades(local.s)===185,'legacy earned recovery')
local.sync(Date.now(),true)
check(local.s.summary.earned===185&&local.s.earned===0&&local.s.seasons===1&&local.s.best===80&&local.s.found[0]===5,'local season reset')
console.log('PASS')
