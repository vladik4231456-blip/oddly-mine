// Run from the repository root with node tools/balance.cjs. No network or player data.
const source=require('node:fs').readFileSync('shaft/mine.js','utf8')
const core=source.slice(source.indexOf('const finds'),source.indexOf('async function request'))
function simulate(slots,seed,style){
 Object.assign(s,initial(),{week:2974,roll:seed})
 let events=0,hits=0
 for(let day=0;day<7;day++){
  s.stats.splice(0,4,day,0,0,0);s.c+=10
  for(let j=0;j<slots;j++){
   s.e=s.max
   while(s.e){
    if(style&&hits%25===0){
      const ids=style===1?[0]:[0,4,1,6,8,7,5,9]
      const order=ids.sort((a,b)=>prices(s)[a]-prices(s)[b])
      for(const i of order)if(purchase(i))break
    }
    const hit=mine();hits++;if(hit.event!=null)events++
   }
  }
 }
 return {slots,style,seed,depth:s.d,hits,events,damage:s.hit,energy:s.max}
}
const run=new Function('const online=true,preview=false,testing=false;'+core+';return '+simulate.toString())()
console.table([0,1,2].flatMap(style=>[1,2,4].map(n=>run(n,42,style))))
