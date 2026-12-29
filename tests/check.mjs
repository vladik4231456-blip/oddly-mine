// node tests/check.mjs
import {readFileSync} from 'node:fs'
const load=name=>readFileSync(new URL('../shaft/'+name,import.meta.url),'utf8')
const source=['config','game','icons','cloud'].map(n=>load(n+'.js').replace(/^import .*$/gm,'').replaceAll('export ','')).join('\n')
const create=new Function('request','localStorage',`
const failure=e=>e.message,online=true,account=12,testing=false,network={},document={},save=()=>{},setTimeout=()=>{},clearTimeout=()=>{},sessionStorage={getItem:()=>1}
const s={}
`+source+`
return {s,enqueue,flush,mine,purchase,finds,collected,icon,network}
`)
function check(ok,msg){if(!ok)throw Error(msg)}
let state={d:0,e:500,max:500,hit:1,auto:0,c:100,h:0,best:0,all:0,week:5,slot:150,found:[]}
let rev=1,step=0,stored=null
const storage={setItem:(k,v)=>stored=v,getItem:()=>stored,removeItem:()=>stored=null}
async function request(cmd,a){
  let status='ok'
  if(cmd==='buy'){
    if(a.expected===rev){
      state.c-=10;state.hit++;rev++
      throw Error('timeout')
    }
    status='stale'
  }
  if(cmd==='dig'){
    check(a.n===2&&a.expected===rev,'queue/revision')
    if(!step++)status='slow'
    else {state={...state,e:498,d:1,h:1,c:92,best:1,all:2};rev++}
  }
  return {state:JSON.parse(JSON.stringify(state)),status,rev,time:Date.now()}
}
let app=create(request,storage)
await app.flush()
check(app.purchase(0),'purchase')
app.enqueue('buy',1,0)
for(let i=0;i<2;i++){app.mine();app.enqueue('dig')}
await app.flush()
check(!app.network.ready,'timeout')
await app.flush()
check(app.s.c===92&&app.s.hit===2&&app.s.e===498,'stale kept later hits')
await app.flush()
check(app.s.d===1&&stored,'slow kept queue')
app=create(request,storage)
await app.flush()
await app.flush()
check(!stored&&app.s.c===92&&app.s.e===498,'resume')
check(app.finds.length===16&&app.finds.every(a=>!app.icon(a[4]).includes('undefined')),'album')
Object.assign(app.s,{h:0,d:4,best:4,hit:3,c:0})
for(let i=0;i<4;i++)app.mine()
check(app.s.c===18&&app.collected(app.s)===2,'unchanged rewards')
console.log('PASS')