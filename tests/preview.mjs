import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=readFileSync(new URL('../shaft/mine.js',import.meta.url),'utf8')
const boot=new Function('window','localStorage',b.split('// api\n')[0]+`
s.week=2974
const start=[s.e,s.hit,s.auto,s.c]
s.max=550
return [storageKey,online,prices(s)[1],blockCoins(s,25),...start]`)
function run(path){
  return boot({location:{pathname:'/oddly-mine/'+path},Telegram:{WebApp:{initData:'mock'}}},{getItem:()=>null})
}
assert.deepEqual(run('balance.html'),['oddly.mine.balance.jan',false,200,10,500,1,0,0])
assert.deepEqual(run('index.html'),['oddly.mine.01',true,140,27,500,1,0,0])
assert.equal(run('test.html')[0],'oddly.mine.lab.04')
