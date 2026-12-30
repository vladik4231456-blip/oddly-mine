import {readFileSync} from 'node:fs'
const b=readFileSync(new URL('../shaft/mine.js',import.meta.url),'utf8')
const src=b.split('// config\n')[1].split('// repository\n')[0]+b.split('// save\n')[1].split('// api\n')[0]
new Function('testing','online','preview',src+`for(const [w,depth,cap,gold] of [[2973,5522,5200,770676],[2974,1931,850,26362]]){
 Object.assign(s,fresh(),{week:w,found:[],best:0,all:0})
 for(let j=0;j<28;j++){
  s.e=s.max
  while(s.e){
   mine()
   for(;;){
    const [p,b]=prices(s)
    if(!purchase(!s.auto&&s.hit>=2?2:p*s.hit<=b*s.max/50?0:1))break
   }
  }
  if(earnedFromUpgrades(s)!==s.all)throw Error('earned')
 }
 if(s.d!==depth||s.max!==cap||s.all!==gold)throw Error('simulation '+JSON.stringify(s))
}
if(blockCoins(s,5)!==7||blockCoins(s,11)!==8||blockCoins(s,25)!==10)throw Error('layers')
Object.assign(s,fresh(),{week:2974,bonus:100,max:600,c:20000})
if(quote(1,7).cost!==7840||!purchase(1,7)||s.max!==950||earnedFromUpgrades(s)!==20000)throw Error('bonus')`)(false,true,false)
