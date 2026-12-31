// platform
const testing=window.location.pathname.endsWith('/test.html')
const preview=window.location.pathname.endsWith('/balance.html')
const tg=testing||preview?null:window.Telegram?.WebApp
const user=tg?.initDataUnsafe?.user
// Display only. Never use these fields for permissions or server identity.
const profile={
  name:String(user?.first_name|| (testing?'Тестировщик':'Гость')).slice(0,40),
  avatar:/^https:\/\//i.test(user?.photo_url||'')?user.photo_url:'',
  source:testing?'Тестовый профиль':tg?'Telegram':'Браузер'
}
function ready(){
  if(!tg)return
  tg.ready()
  tg.expand()
  if(tg.isVersionAtLeast?.('7.7'))tg.disableVerticalSwipes?.()
  if(!tg.isVersionAtLeast?.('8.0'))return
  const b=document.getElementById('screenMode')
  if(!b)return
  b.hidden=false
  const update=()=>{
    b.textContent=tg.isFullscreen?'↙':'⛶'
    b.setAttribute('aria-label',tg.isFullscreen?'Выйти из полного экрана':'На весь экран')
  }
  tg.onEvent('fullscreenChanged',update)
  tg.onEvent('fullscreenFailed',update)
  tg.setHeaderColor('#19192e')
  b.onclick=()=>tg.isFullscreen?tg.exitFullscreen():tg.requestFullscreen()
  update()
  if(!tg.isFullscreen)try{tg.requestFullscreen()}catch{update()}
}

const online=!!tg?.initData&&!testing
const initData=tg?.initData||''
const network={ready:!online,message:online?'Подключение…':'',offset:0}

const account=user?.id||null

;
// config
const finds=[[5,'Каменный пельмень','Варить ещё 65 миллионов лет.'],[12,'Пульт','Вот он где.'],[25,'Шахтёр','Он копает вверх.'],[50,'Холодильник','Внутри светло. Снаружи 400 градусов.'],[100,'Остановка','Автобус ушёл в меловом периоде.'],[200,'Древний ноутбук','Обновление 97%.'],[500,'Розетка','Заземление идеальное.'],[1000,'Сервер игры','Кирку убери.'],
[8,'Левый носок','Правый всё ещё в стиралке.',true],
[18,'Чайник','Накипь старше динозавров.',true],
[36,'Кактус','Просил место у окна.',true],
[75,'Роутер','Все полоски. Интернета нет.',true],
[150,'Ключ на 10','Теперь пропала гайка.',true],
[350,'Лифт','Едет только вниз.',true],
[750,'Кассета','На стороне Б записана тишина.',true],
[1500,'Табличка «Дно»','Стрелка указывает ниже.',true]
,...[[32,"Бутерброд","Срок годности высечен на сыре.",true],[42,"Кружка","Лучший работник пласта.",true],[65,"Термос","Внутри ещё понедельник.",true],[85,"Билет","Обратно пешком.",true],[115,"Конус","Ремонт до конца эпохи.",true],[125,"Светофор","Красный уже лет сто.",true],[175,"Дискета","Сохранение № 0.",true],[220,"Мышь","Которая с проводом.",true],[240,"Монитор","Нет сигнала. Есть надежда.",true],[275,"Гриб","Просит выключить свет.",true],[310,"Лампа","Питается слухами.",true],[400,"Ключ от лифта","Лифт не узнал.",true],[450,"Почтовый ящик","Письмо из подвала.",true],[550,"Рыба","Протекает потолок.",true],[600,"Лёд","Не спрашивай.",true],[650,"Лопата","План Б.",true],[700,"Будильник","Пора ещё поспать.",true],[825,"Батарейка","Один процент вечности.",true],[900,"Антенна","Ловит только землю.",true],[1100,"Телефон","Звонит снизу.",true],[1200,"Луна","С обратной стороны.",true],[1275,"Сапог","Правый. Почти пара.",true],[1350,"Корона","Уволен по собственному.",true],[1425,"Кнопка","Уже нажата.",true]]].map((item,i)=>[...item.slice(0,3),!!item[3],i+5]).sort((a,b)=>a[0]-b[0])
const collected=s=>s.found.length+extras(s.best)
const extras=best=>finds.filter(([d,,,extra])=>extra&&best>=d).length
const rocks=['Земля','Сланец','Гранит','Базальт','Обсидиан','Малахит','Янтарь','Аметист','Каменная соль','Лазурит','Магнетит','Киноварь','Лёд','Магма','Космолит','Звёздная пыль','Тёмный кварц','Плазмит','Бездна','Солнечный камень','Антиматерия']
const rockIndex=n=>n<rocks.length?n:15+(n-15)%(rocks.length-15)
const rockName=n=>rocks[rockIndex(n)]+(n<rocks.length?'':' · '+(1+Math.floor((n-15)/(rocks.length-15))))
const colors=['#795447','#40516a','#695465','#344962','#503d62','#285b58','#916237','#524771','#866270','#2b5173','#3d465d','#773f48','#40738a','#823e38','#383559','#345379','#594969','#753d58','#254359','#845334','#413b69']
const ranges=[25,65,125,240,450,700,1100,1500]
const sets=['Бытовуха','Обеденный перерыв','Конечная','Старое железо','Подъезд № 0','Вечная мерзлота','На связи','Где дно?']
const jobs=[[100,'Ударов',10],[10,'Метров',15],[60,'Монет из породы и находок',20]]
const incidents=['Чужой бутерброд · до +15 ϟ','Зарплата · +20 ◉']
const fresh=()=>({stats:[-1,0,0,0,0,0,0,0,0,0],gear:Array(7).fill(0),roll:42,d:0,e:500,max:500,hit:1,auto:0,c:0,h:0,earned:0})
// Playtest economy starts in the first public season.
const revisedEconomy=p=>preview||p.week>=2974
const blockCoins=(p,l)=>2+(revisedEconomy(p)?Math.min(5,l)+Math.floor(Math.max(0,l-5)/6):l)
const prices=p=>{
  const m=(p.max-500-(p.bonus||0))/50
  return [10*p.hit*p.hit,40+100*m+(revisedEconomy(p)?60*m*m:0),35,...p.gear.map((v,i)=>v>=10?Infinity:[25,60,35,30,25,55,15][i]*(1+v)**2)]
}
const gloveStep=5
const repeatMs=()=>155-gloveStep*s.gear[0]
function chance(percent){
  s.roll=s.roll*48271%2147483647
  return s.roll%100<percent
}
const period=21600000
const moscow=10800000
const firstMonday=Date.parse('2026-12-28T00:00:00+03:00')

;
// repository


// The test build never reads or writes the player's storageKey.
const storageKey=preview?'oddly.mine.balance.jan':testing?'oddly.mine.lab.04':'oddly.mine.01'
const repository={
  load(){return JSON.parse(localStorage.getItem(storageKey))},
  persist(state){localStorage.setItem(storageKey,JSON.stringify(state))}
}

;
// save




const slot=t=>Math.floor((t+moscow)/period)
const week=t=>Math.floor((slot(t)+12)/28)
const seasonNo=w=>w-week(firstMonday)+1
const refill=t=>(slot(t)+1)*period-moscow-t
const remaining=t=>((week(t)+1)*28-12)*period-moscow-t
let local=true
const initial=()=>({...fresh(),...(testing?{infinite:true,auto:1}:{}),best:0,all:0,seasons:0,found:[],week:week(Date.now()),slot:slot(Date.now())})
const s=initial()
// Legacy local saves predate the earned statistic.
function earnedFromUpgrades(p){
  const k=p.hit-1,m=(p.max-500-(p.bonus||0))/50
  return p.c+10*k*(k+1)*(2*k+1)/6+m*(40+50*(m-1))+35*p.auto +
    (revisedEconomy(p)?10*m*(m-1)*(2*m-1):0)
}
if(!online)try {
  const stored=repository.load()
  Object.assign(s,stored)
  if(stored&&stored.earned==null)s.earned=earnedFromUpgrades(s)
} catch {local=false}
function save(){
  if(online)return
  try {repository.persist(s)} catch {local=false}
}
function resetLab(){
  if(!testing)return
  for(const field of Object.keys(s))delete s[field]
  Object.assign(s,initial())
  save()
}
function sync(t=Date.now(),force=false){
  if(online)return false
  const today=Math.floor(slot(t)/4)
  const simulate=testing&&force
  if(!simulate&&s.stats[0]===today&&s.slot===slot(t)&&s.week===week(t))return false
  if(simulate||s.week!==week(t)){
    s.summary={number:seasonNo(s.week),depth:s.d,coins:s.c,earned:s.earned,hit:s.hit,max:s.max}
    s.pending=true
    s.seasons++
    const keep=s.stats.slice(8)
    Object.assign(s,fresh(),{week:week(t)})
    s.stats.splice(8,2,...keep)
  }
  if(s.stats[0]!==today){s.stats.splice(0,4,today,0,0,0);s.c+=10;s.all+=10;s.earned+=10}
  if(simulate||s.slot!==slot(t))s.e=s.max
  s.slot=slot(t)
  save()
  return true
}

;
// game




const layer=()=>Math.floor(s.d/20)
const life=()=>3+layer()*3
function mine(){
  if(!s.e)return null
  const z=s.stats
  if(!z[4])z[4]=36+s.roll%25
  z[9]++
  const result={damage:s.hit,coins:0,meters:0,items:[]}
  result.free=chance(2*s.gear[5])||z[7]>0
  if(!result.free&&!(testing&&s.infinite))s.e--
  result.crit=chance(3+2*s.gear[3])
  if(result.crit)result.damage+=s.hit+Math.floor(s.hit*s.gear[4]/5)
  if(z[5])result.damage+=s.hit
  s.h+=result.damage
  while(s.h>=life()){
    const goldHit=chance(2+2*s.gear[2])
    if(goldHit)result.vein=true
    result.coins+=(blockCoins(s,layer())+s.gear[1])*(goldHit?3:1)*(z[6]?2:1)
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
      result.coins+=10+5*s.gear[6]
    }
  }
  for(let k=4;k<=7;k++)z[k]=Math.max(0,z[k]-1)
  let prize=0
  if(!z[4]){
    result.event=s.roll%5
    z[4]=105+Math.floor(s.roll/5)%51
    switch(result.event){
      case 0:s.e=Math.min(s.max,s.e+15);break
      case 1:prize=20;break
      case 2:z[6]=20;break
      case 3:z[5]=15;break
      case 4:z[7]=10
    }
  }
  const done=ranges.filter(v=>s.best>=v).length
  if(done>z[8]){result.completed=done;prize+=30*(done-z[8]);z[8]=done}
  const inc=[1,result.meters,result.coins]
  jobs.forEach(([goal,,pay],i)=>{
    const prior=z[i+1];z[i+1]+=inc[i]
    if(prior<goal&&z[i+1]>=goal){prize+=pay;result.pay=(result.pay||0)+pay}
  })
  result.coins+=prize
  s.c+=result.coins
  s.all+=result.coins
  s.earned=(s.earned||0)+result.coins
  save()
  return result
}

function quote(i,amount){
  const copy={...s,gear:[...s.gear]}
  let count=0,cost=0
  const limit=i===2?1:i>=3?Math.min(amount,10-copy.gear[i-3]):amount
  while(count<limit){
    const p=prices(copy)[i]
    if(amount===Infinity&&cost+p>s.c&&count)break
    cost+=p
    count++
    if(i===0)copy.hit++
    if(i===1)copy.max+=50
    if(i>=3)copy.gear[i-3]++
    if(cost>s.c&&amount===Infinity)break
  }
  return {count,cost}
}
function purchase(i,amount=1){
  if(!Number.isInteger(i)||i<0||i>9||!Number.isInteger(amount)||amount<1||amount>100000)return false
  const {cost,count}=quote(i,amount)
  if(count!==amount||s.c<cost||(i===2&&s.auto))return false
  s.c-=cost
  if(i===0)s.hit+=count
  if(i===1){s.max+=50*count;s.e+=50*count}
  if(i===2)s.auto=1
  if(i>=3)s.gear[i-3]+=count
  save()
  return true
}

;
// api


async function request(cmd,{n=0,idx=0,expected=0}={}){
  const controller=new AbortController()
  const cancel=setTimeout(()=>controller.abort(),9000)
  try{
    const r=await fetch('https://fjaqjrrbdimdksaerher.supabase.co/functions/v1/mine',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({cmd,n,idx,expected,initData}),signal:controller.signal,keepalive:true
    })
    if(!r.ok)throw Error(String(r.status))
    const data=await r.json()
    if(cmd==='friends'){
      if(!Number.isSafeInteger(data?.bonus)||data.bonus<0||!Array.isArray(data.names))throw Error('format')
    }else if(cmd==='board'){
      if(!data?.self||!Array.isArray(data.rows))throw Error('format')
    }else if(!data?.state||!Number.isSafeInteger(data.rev)||!Number.isFinite(data.time))throw Error('format')
    return data
  }finally{clearTimeout(cancel)}
}
function failure(e){
  if(e.message==='401')return 'Переоткрой игру в Telegram'
  if(e.message==='format'||e instanceof SyntaxError)return 'Сервер вернул неполные данные'
  if(/^\d+$/.test(e.message))return 'Ошибка сервера · '+e.message
  return 'Нет связи'
}
;
// cloud





let queue=[],rev=0,busy=false,notify=()=>{},timer,after=0,loaded=false
const key='mine.pending.playtest.'+account
let shownSummary=null,storageFailed=false
function storageNotice(){
  if(storageFailed&&queue.length)network.message='Нет локальной копии · не закрывай игру'
}
const summaryKey=n=>'mine.summary.'+account+'.'+n
function summarySeen(n){
  if(shownSummary===n)return true
  try{return localStorage.getItem(summaryKey(n))==='1'}catch{return false}
}
function markSummarySeen(){
  if(!online||!s.summary)return
  shownSummary=s.summary.number
  try{localStorage.setItem(summaryKey(shownSummary),'1')}catch{}
  if(!busy)schedule(0)
}
function ackArgs(){
  return s.summary?.seen===false&&summarySeen(s.summary.number)?{n:s.summary.number,idx:91}:{}
}
function persist(){
  if(!account)return
  try{
    if(queue.length)localStorage.setItem(key,JSON.stringify(queue))
    else localStorage.removeItem(key)
    storageFailed=false
  }catch{storageFailed=true}
  storageNotice()
}
function schedule(ms){
  clearTimeout(timer)
  timer=setTimeout(flush,ms)
}
function enqueue(cmd,n=1,idx=0){
  if(!online)return
  const last=queue.at(-1)
  if(cmd==='dig'&&last?.cmd==='dig'&&last.expected==null&&last.n<24)last.n++
  else queue.push({cmd,n,idx,week:s.week,slot:s.slot})
  persist()
  if(!busy&&(queue.length===1&&queue[0].n===1||cmd==='buy'))schedule(cmd==='buy'?0:420)
}
function replay(){
  queue=queue.filter(a=>{
    if(a.expected!=null&&a.expected!==rev)return false
    if(a.week!==s.week||a.slot!==s.slot||!Number.isSafeInteger(a.n)||a.n<1)return false
    if(a.cmd==='buy')return (a.idx!==2||a.n===1)&&purchase(a.idx,a.n)
    if(a.cmd!=='dig'||a.n>24)return false
    let hits=0
    while(hits<a.n&&s.e){mine();hits++}
    a.n=hits
    return a.n>0
  })
}
async function flush(){
  if(!online||busy||document.hidden&&!queue.length)return
  if(Date.now()<after){schedule(after-Date.now());return}
  busy=true
  const waiting=setTimeout(()=>{
    if(queue.length&&!storageFailed){network.message="Сохраняем…";notify(false)}
  },1500)
  const turn=loaded?queue[0]:null
  if(turn){turn.expected??=rev;persist()}
  try{
    let data
    try{
      data=await request(turn?.cmd||'read',turn||ackArgs())
    }catch(error){
      network.ready=false
      network.message=failure(error)
      if(queue.length&&error.message!=='401'){
        network.message+=storageFailed?' · не закрывай игру':' · ждём синхронизации'
      }
      notify(false)
      return
    }
    const changed=s.place!==data.state.place||rev!==data.rev||s.bonus!==data.state.bonus
    rev=data.rev
    network.offset=data.time-Date.now()
    network.ready=true
    network.message=''
    if(!loaded){
      loaded=true
      try{
        const saved=account&&JSON.parse(localStorage.getItem(key))
        if(Array.isArray(saved)&&saved.every(a=>a&&typeof a==='object'))queue=saved
      }catch{}
      // An in-flight command can already have committed before the app closed.
      if(queue[0]?.expected!=null&&queue[0].expected!==rev)queue.shift()
    }else if(turn){
      if(data.status==='slow'){
        after=Date.now()+Math.ceil(turn.n*1000/12)+100
        network.message='Синхронизация…'
      }else{
        // A stale revision can acknowledge a lost response. Never replay that
        // ambiguous command against a newer revision or discard its successors.
        queue.shift()
        if(data.status!=='ok')network.message='Сверяем прогресс…'
      }
    }
    if(s.week===data.state.week&&s.rival&&data.state.d>s.rival[1]&&s.place>data.state.place)announce('Обгон · '+s.rival[0],'Место №'+data.state.place,125)
    Object.assign(s,data.state)
    replay()
    persist()
    if(s.summary&&!s.summary.seen&&!summarySeen(s.summary.number))s.pending=true
    else s.pending=false
    notify(changed)
  }finally{
    clearTimeout(waiting)
    busy=false
    schedule(!network.ready?3500:queue.length||ackArgs().idx?0:network.message?1800:30000)
  }
}
function connect(fn){
  if(!online)return
  notify=fn
  document.addEventListener('visibilitychange',flush)
  window.addEventListener('online',flush)
  window.addEventListener('pagehide',()=>{if(queue.length)flush()})
  window.addEventListener('pageshow',e=>{if(e.persisted)flush()})
  flush()
}
;
// icons
const paths=[
'M1 2h8v2h3v2h2v3h1v5h-2v-3h-2V9H9v2H7v2H5v2H1v-3h2v-2h2V8h2V6H5V4H1z',
'M1 5h14v4H9V7H7v2H1zM1 10h6v2h2v-2h6v5H1zM3 2h10v2H3z',
'M1 2h14v6h-2v2h-3v2h2v2H4v-2h2v-2H3V8H1zM3 4v3h2V4zm8 0v3h2V4z',
'M8 0h5L9 6h5L5 16l2-7H2z','M6 1h3v7h1V5h2v2h2v6h-2v2H5v-2H3v-2H1V8h3v2h2z',
'M1 8h2V5h3V3h5v2h2v3h2v4h-2v2H3v-2H1zM5 7v2h2V7zm4-1v2h2V6z',
'M5 0h6v16H5zM7 2v2h2V2zm0 5v2h2V7zm0 4v2h2v-2z',
'M2 4h3V1h6v3h3v4h2v2H0V8h2zM3 11h10v4H3zM6 4v3h4V4z',
'M3 0h10v6H3zM3 7h10v9H3zM5 8v4h1V8z',
'M2 1h12v10H9v5H7v-5H2zM4 3v5h8V3z',
'M2 2h12v10H2zM4 4v6h8V4zM0 13h16v2H0z',
'M1 1h14v14H1zM4 6v4h2V6zm6 0v4h2V6z',
'M1 1h14v4H1zm0 5h14v4H1zm0 5h14v4H1zM3 2v2h2V2zm0 5v2h2V7zm0 5v2h2v-2z']
paths.push(
'M6 1h7v10h-2v2H8v2H2v-5h2V8h2zM7 3v1h5V3z',
'M5 2h6v2h2v9H4V9L0 5h4v1h1zM13 5h3v6h-3z',
'M7 1h3v10h2V6h3v6h-5v3H7v-5H2V4h3v4h2z',
'M1 2h2v8h10V2h2v13H1zM4 12v1h2v-1zm5 0v1h2v-1z',
'M8 0h2v4h3V0h2v6h-2v2h-3l-7 8-3-3 8-8z',
'M1 1h14v14H1zM3 5v9h4V5zm6 0v9h4V5zM6 2v2h4V2z',
'M0 2h16v12H0zM2 5v4h12V5zm2 1h2v2H4zm6 0h2v2h-2zM4 11v2h8v-2z',
'M1 1h14v10H9v5H7v-5H1zM7 2v4H4l4 4 4-4H9V2z')
function icon(i){
  const accents=['M3 3h6v2H3zM2 12h2v2H2z','M2 6h12v2H2zM7 9h2v3H7z','M5 3h6v4H5zM7 7h2v2H7z','M8 2h2v3H8zM6 5h2v3H6z','M6 3h1v5H6zM9 6h2v2H9z']
  return '<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="currentColor" fill-rule="evenodd" d="'+paths[i]+'"/><path fill="'+(i===1?'#90cfbd':'#ce9056')+'" d="'+accents[i]+'"/></svg>'
}

;
// board

document.addEventListener('error',e=>{
  const img=e.target
  if(!img.matches?.('img.face'))return
  const badge=document.createElement('span')
  badge.className='face'
  badge.textContent=img.alt||'◆'
  img.replaceWith(badge)
},true)


const leagues=['','Деревянная','Бронзовая','Серебряная','Золотая','Алмазная']
const rankTabs=['Группа','Сезон','Рекорд','Монеты']
const format=n=>Number(n).toLocaleString('ru-RU')
let tab=0,offset=0,serial=0,board
const button=(key,value,label)=>'<button data-'+key+'="'+value+'">'+label+'</button>'
const escapeName=name=>name.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function avatar(row){
  if(!row.avatar||!/^https:\/\/[a-z0-9.-]+\/[a-z0-9_./?=&%-]+$/i.test(row.avatar))return '<span class="face">'+escapeName(Array.from(row.name)[0]||'◆')+'</span>'
  return '<img class="face" alt="'+escapeName(Array.from(row.name)[0]||'◆').replaceAll('"','&quot;')+'" referrerpolicy="no-referrer" src="'+row.avatar+'">'
}
function render(){
  const root=document.getElementById('standings')
  if(!root||!board)return
  const {count,up,down,rows,self,league,group}=board
  const value=r=>format(tab===3?r.coins:tab===2?r.best:r.depth)+(tab===3?' ◉':' м')
  const row=(r,i)=>{
    const zone=tab===0?(r.rank<=up&&r.depth>0?'rise':r.rank>count-down?'drop':''):''
    return '<button class="racer '+zone+(r.self?' own':'')+'" data-racer="'+i+'"><span>'+r.rank+(zone==='rise'?'↑':zone==='drop'?'↓':'')+'</span>'+avatar(r)+'<span class="who">'+escapeName(r.name)+(r.self?' · ты':'')+'</span><b>'+value(r)+'</b></button>'
  }
  root.innerHTML='<div class="switches">'+rankTabs.map((t,i)=>'<button data-tab="'+i+'" aria-pressed="'+(i===tab)+'">'+t+'</button>').join('')+'</div>'+
    (tab===0?'<i>'+badge(league)+leagues[league]+' лига · №'+group+'</i><p><small>Игроков '+count+' / 30 · ↑ '+up+' · ↓ '+down+'<br>Для повышения нужен хотя бы 1 м. При равной глубине выше тот, кто раньше закончил копать.</small></p>':'<small>Все лиги · '+['','Глубина за неделю','Лучшая глубина','Всего добыто'][tab]+'</small>')+
    '<div class="myrank">Твоё место · №'+self.rank+' из '+count+'<b>'+value(self)+'</b></div>'+
    (!rows.some(r=>r.self)?row(self,-1):'')+rows.map((r,i)=>{
      const label=tab!==0?'':r.rank===1&&up?'↑ Повышение от 1 м':down&&r.rank===count-down+1?'↓ Понижение':up&&r.rank===up+1?'Остаются в лиге':''
      return (label?'<div class="zone">'+label+'</div>':'')+row(r,i)
    }).join('')+
    '<div class="row">'+(offset?button('page',offset-30,'← Назад'):'')+(offset+30<count?button('page',offset+30,'Дальше →'):'')+'</div>'+
    '<button class="action" data-page="'+offset+'">Обновить</button>'
}
function inspect(index){
  const r=index<0?board.self:board.rows[index]
  document.getElementById('standings').innerHTML=button('backrank',0,'← К таблице')+
    '<h3>'+avatar(r)+' '+escapeName(r.name)+'</h3><i>'+leagues[r.league]+' лига</i>'+
    [['За неделю',format(r.depth)+' м'],['Рекорд',format(r.best)+' м'],['Добыто',format(r.coins)+' ◉'],['Находки',(r.found+extras(r.best))+' / '+finds.length]].map(([a,b])=>'<div class="card row">'+a+'<b>'+b+'</b></div>').join('')
}
async function fetchBoard(){
  if(!online)return
  const root=document.getElementById('standings')
  const ticket=++serial
  if(!root)return
  root.textContent='Загружаем рейтинг…'
  try{
    const result=await request('board',{n:offset,idx:tab})
    if(ticket!==serial||!root.isConnected)return
    board=result
    render()
  }catch(e){if(ticket===serial)root.innerHTML=failure(e)+' '+button('page',offset,'Повторить')}
}
function openBoard(){tab=0;offset=0;fetchBoard()}
function boardClick(d){
  if(!online)return
  if(d.tab!==undefined){tab=Number(d.tab);offset=0;fetchBoard()}
  if(d.page!==undefined){offset=Number(d.page);fetchBoard()}
  if(d.racer!==undefined)inspect(Number(d.racer))
  if(d.backrank!==undefined)render()
}

;
// lab



function controls(){
  if(!testing)return ''
  return '<small>Отдельное тестовое сохранение</small>'+
  '<form id="settings">'+
  '<label>Бесконечная энергия<input name="infinite" type="checkbox" '+(s.infinite?'checked':'')+'></label>'+
  '<label>Удержание<input name="auto" type="checkbox" '+(s.auto?'checked':'')+'></label>'+
  [['d','Глубина, м',0,10000000],['c','Монеты',0,1000000000],['hit','Урон',1,10000],['max','Лимит энергии',500,100000]].map(([key,title,min,max])=>
    '<label>'+title+'<input type="number" inputmode="numeric" name="'+key+'" min="'+min+'" max="'+max+'" step="'+(key==='max'?50:1)+'" required value="'+s[key]+'"></label>').join('')+
  '<button class="action" type="submit">Применить и пополнить энергию</button></form>'+
  '<button class="action" data-lab="season">Завершить сезон</button>'+
  '<button class="action danger" data-lab="reset">Сбросить тестовый прогресс</button>'+
  '<a href="./">Вернуться в основную игру</a>'
}
function applyLab(form){
  if(!testing||!form.checkValidity())return false
  const fields=form.elements
  if(s.d!==fields.d.valueAsNumber)s.h=0
  for(const key of ['d','c','hit','max'])s[key]=fields[key].valueAsNumber
  s.best=Math.max(s.best,s.d)
  s.auto=Number(fields.auto.checked)
  s.infinite=fields.infinite.checked
  s.earned=earnedFromUpgrades(s)
  s.e=s.max
  save()
  return true
}
function labAction(action){
  if(!testing)return
  if(action==='season')sync(Date.now(),true)
  if(action==='reset'&&window.confirm('Сбросить только тестовую шахту?'))resetLab()
}

;
// friends




async function friends(offset=0){
  const root=document.getElementById('friends')
  if(!root||!s.code)return
  const link='https://t.me/OddlyMineBot?startapp='+s.code
  root.innerHTML='<i id="total"></i><p>За первый вход нового игрока по твоей ссылке получишь +20 к лимиту энергии навсегда.</p>'+
    '<button class="action" id="invite">Пригласить друга</button>'+
    '<button class="action" id="copy">Скопировать ссылку</button>'+
    '<div id="list">Загружаем список…</div><button class="action" data-view="6">← Профиль</button>'
  root.querySelector('#invite').onclick=()=>window.Telegram.WebApp.openTelegramLink(
    'https://t.me/share/url?url='+encodeURIComponent(link)+'&text='+encodeURIComponent('Копаем вместе в «ДНА НЕТ»? ⛏'))
  const copy=root.querySelector('#copy')
  copy.onclick=async()=>{
    try{await navigator.clipboard.writeText(link);copy.textContent='Ссылка скопирована'}
    catch{window.prompt('Скопируй ссылку',link)}
  }
  const list=root.querySelector('#list')
  const page=(label,n)=>{
    const b=document.createElement('button')
    b.className='action'
    b.textContent=label
    b.onclick=()=>friends(n)
    list.append(b)
  }
  try{
    const {bonus,names}=await request('friends',{n:offset})
    if(!list.isConnected)return
    if(bonus!==s.bonus)flush()
    root.querySelector('#total').textContent='Приглашено '+bonus/20+' · +'+bonus+' ϟ'
    list.textContent=names.length?'':'Пока никто не присоединился'
    for(const name of names){
      const row=document.createElement('div')
      row.className='card'
      row.textContent=name
      list.append(row)
    }
    if(offset)page('← Назад',offset-30)
    if(offset+30<bonus/20)page('Дальше →',offset+30)
    page('Обновить',offset)
  }catch(e){list.textContent=failure(e);page('Повторить',offset)}
}
;
// art
// Palette, wall patterns and equipment are independent of game state.
const veins=['#e5a165','#8daac8','#efb386','#78b3ce','#b295cb','#78c5a5','#ffc34e','#b295cb','#e6aca4','#78b3ce','#8daac8','#dc7361','#a5d7dd','#e5a165','#b295cb','#78b3ce','#b295cb','#dc7361','#78c5a5','#ffc34e','#b295cb']
function wall(r,x,y,q,k){
  const v=veins[k],l='#ffffff38',d='#0a081d55'
  const dot=(a,b,w,h,c)=>r(x+a,y+b,w,h,c)
  const n=q%5
  switch(k){
    case 0:dot(n,4,3,2,d);dot(8,7,2,2,l);break
    case 1:dot(0,5,9,1,l);dot(4,7,8,1,d);break
    case 2:for(let i=0;i<5;i++)dot((q+i*7)%11,(q+i*3)%10,2,2,i%2?l:d);break
    case 3:dot(2,0,2,9,d);dot(8,3,1,9,l);break
    case 4:for(let i=0;i<4;i++)dot(i*2,8-i*2,3,2,i===2?l:d);break
    case 5:for(let i=0;i<6;i++)dot(i*2,3+Math.abs(i-n),2,3,i===n?v:l);break
    case 6:dot(n+1,3,6,6,d);dot(n+2,2,4,6,l);dot(n+2,3,2,2,v);break
    case 7:for(let i=0;i<4;i++)dot(2+i,9-i*2,6-i,2,i===3?v:l);break
    case 8:dot(n,2,6,6,l);dot(n+1,3,4,4,d);dot(8,8,3,3,l);break
    case 9:dot(0,n+2,8,2,d);dot(7,n+4,5,2,l);dot(n,8,2,1,'#ffd978');break
    case 10:dot(1,1,10,9,d);dot(2,2,8,1,l);dot(8,7,2,2,l);break
    case 11:for(let i=0;i<3;i++)dot(1+3*i,2+i*2,3,2,n===i?v:d);break
    case 12:dot(n,0,2,8,l);dot(n+2,7,3,2,l);dot(n+5,9,2,3,d);break
    case 13:for(let i=0;i<6;i++)dot(3+Math.abs(n-i),2*i,2,2,q%3?d:v);break
    case 14:dot(n+2,6,5,1,l);dot(n+4,4,1,5,l);dot(10,2,1,1,v);break
    case 15:dot(n,3,1,1,v);dot(9-n,7,2,2,l);break
    case 16:for(let i=0;i<4;i++)dot(n+i,8-i*2,4,2,i===3?v:d);break
    case 17:for(let i=0;i<6;i++)dot(i*2,2+Math.abs(i-n),2,1,q%3?l:v);break
    case 18:dot(1,n,9,6,d);dot(3,n+1,5,1,l);dot(7,n+4,2,1,v);break
    case 19:dot(n+1,3,6,6,d);dot(n+2,4,4,4,v);dot(n+3,5,2,2,l);break
    case 20:dot(1,2+n,4,2,l);dot(6,7-n,5,2,d);dot(5,5,2,2,v);break
  }
  if(q<8){dot(3,2,4,6,v);dot(6,6,3,4,v);dot(3,2,2,3,'#ffffffaa')}
}
const tier=hit=>[3,5,8,12,18].filter(n=>hit>=n).length
function pick(r,hit,t){
  const k=tier(hit),metal=['#ce9056','#8daac8','#78b3ce','#ffc34e','#78c5a5','#b295cb'][k]
  r(-2,-27,4,35,k<3?'#ac6238':'#453454')
  r(-2,-19,1,24,'#e5a060')
  r(-12,-27,24,5,metal);r(-9,-29,18,3,k?'#effaff':'#f4c681')
  for(const x of [-14,10])r(x,-24,4,6+k,metal)
  if(k>=2)r(-3,-28,6,7,'#414057')
  if(k>=3)r(-2,-27,4,4,metal)
  if(k>=4)for(const x of [-9,6])r(x,-32,3,5,metal)
  if(hit>=24){r(-11,-31,22,3,'#78c5a5');r(-1,-18,2,9,'#ffc34e')}
  if(hit>=32){r(-16,-28,4,11,'#ffc34e');r(12,-28,4,11,'#ffc34e')}
  if(k===5){r(-6,-34,12,6,'#fffada');r(Math.round(Math.sin(t/350)*3)-2,-33,4,4,'#29132d')}
}
// Rasterize each pose once on the same integer grid as the miner.
const poses=new Map()
function pickFrame(hit,frame){
  const key=(tier(hit)+Number(hit>=24)+Number(hit>=32))*10+frame
  if(poses.has(key))return poses.get(key)
  const sprite=document.createElement('canvas')
  sprite.width=sprite.height=76
  const pen=sprite.getContext('2d'),parts=[]
  pick((...part)=>parts.push(part),hit,frame*105)
  const angle=[.45,.56,.76,1,1.27,1.54,1.75,1.93,2.01][frame]
  const c=Math.cos(angle),sine=Math.sin(angle)
  for(let y=-38;y<38;y++)for(let x=-38;x<38;x++){
    const u=(x+.5)*c+(y+.5)*sine,v=(y+.5)*c-(x+.5)*sine
    for(let i=parts.length-1;i>=0;i--){
      const [a,b,w,h,color]=parts[i]
      if(u>=a&&u<a+w&&v>=b&&v<b+h){
        pen.fillStyle=color
        pen.fillRect(x+38,y+38,1,1)
        break
      }
    }
  }
  poses.set(key,sprite)
  return sprite
}

;
// render





const ctx=document.querySelector('canvas').getContext('2d')
let last=0,impact=-500,broken=-500,scrollYMine=0,particles=[],labels=[]
let current=rockIndex(layer()),previous=current,transition=-500
let veinUntil=0,criticalUntil=0
let sparkStart=-Infinity
function sparks(t){
  const u=(t-sparkStart)/260
  if(calm||u<0||u>=1)return
  for(let i=0;i<7;i++){
    const dx=(i-3)*9,dy=-(i%2?40:27)
    for(let j=2;j>=0;j--){
      const v=Math.max(0,u-j*.055)
      r(114+dx*v,178+dy*v+13*v*v,1,2,j?gold:cream)
    }
  }
}
function effect(hit){
  impact=performance.now()
  if(hit.meters){
    broken=impact
    scrollYMine=(scrollYMine+12*hit.meters)%1575600
  }
  if(hit.vein)veinUntil=impact+540
  if(hit.crit){criticalUntil=impact+150;sparkStart=impact}
  const count=hit.crit||hit.vein?21:hit.meters?14:5
  for(let i=0;i<count;i++){
    const chip=i%3!==0
    particles.push([114,178,(Math.random()-.5)*5,-1.2-Math.random()*3.8,hit.vein?'#ffc34e':hit.crit?'#ff8958':chip?colors[current]:i%2?'#ffcd54':'#fff4d6',chip?2+i%3:1])
  }
  if(particles.length>64)particles.splice(0,particles.length-64)
  if(hit.crit||impact>=criticalUntil)labels[0]=[impact,hit.crit?114:121,'-'+hit.damage,false,hit.crit]
  if(hit.coins)labels[1]=[impact,106,'+'+hit.coins,true]
}
const glyphs={
  '0':'75557','1':'26227','2':'71747','3':'71717','4':'55711',
  '5':'74717','6':'74757','7':'71122','8':'75757','9':'75717',
  '+':'02720','-':'00700'
}
function label(t,[start,y,str,coin,crit]){
  const u=Math.max(0,(t-start)/510)
  if(u>=1)return
  const size=str.length>7?1:crit&&str.length<5?3:2
  const width=(str.length*4-1)*size+(coin?10:0)
  let x=(coin?73:109)-Math.floor(width/2)
  y-=Math.round(7*u)
  if(coin)y-=4
  ctx.globalAlpha=Math.min(1,4*(1-u))
  r(x-2,y-2,width+4,size*5+4,'#101a2b')
  for(const char of str){
    const rows=glyphs[char]
    if(rows)for(let j=0;j<5;j++)for(let i=0;i<3;i++){
      if(rows[j]&(4>>i))r(x+i*size,y+j*size,size,size,coin?'#ffcb51':crit?'#ff8958':'#fff4db')
    }
    x+=size*4
  }
  if(coin){
    y+=size===2?1:-1
    r(x+2,y,4,8,'#ce7426');r(x,y+2,8,4,'#ce7426')
    r(x+1,y+1,6,5,'#ffbe32');r(x+2,y+1,2,4,'#fff2a1')
  }
  ctx.globalAlpha=1
}
function rockColor(t){
  const next=rockIndex(layer())
  if(current!==next){previous=current;current=next;transition=t}
  const u=Math.max(0,Math.min(1,(t-transition)/440))
  const blend=u*u*(3-2*u)
  if(u>=1)return colors[current]
  const rgb=[1,3,5].map(i=>{
    const channel=k=>parseInt(colors[k].slice(i,i+2),16)
    return Math.round(channel(previous)*(1-blend)+channel(current)*blend)
  })
  return 'rgb('+rgb.join(',')+')'
}
function cracks(){
  const damage=s.h/life()
  if(!damage)return
  const lines=[[[114,180],[111,184],[114,186],[109,190],[110,192]],[[112,185],[118,185],[121,188],[126,188]],[[111,188],[105,187],[101,190],[96,190]]]
  for(const [i,line] of lines.entries()){
    if(damage<i*.24)continue
    for(let j=1;j<Math.min(line.length,2+Math.floor(damage*4));j++){
      const [x,y]=line[j-1],dx=line[j][0]-x,dy=line[j][1]-y
      const steps=Math.max(Math.abs(dx),Math.abs(dy)),size=damage>.7?2:1
      for(let k=0;k<=steps;k++)r(x+dx*k/steps,y+dy*k/steps,size,size,'#271932')
    }
  }
}

function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
const ink='#101a2b',slate='#344966',gold='#ffc34e',cream='#fff0bb'
const calm=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
function strataDetail(strip,seed){
  if(current<2&&seed%3===0){
    for(let i=0;i<5;i++){
      strip(4+i*3,2+i%3,4,3,'#446148')
      strip(5+i*3,2+i%3,2,1,'#93a661')
    }
    for(let i=0;i<6;i++)strip(12+(i>>1),5+i*2,i<3?2:1,2,'#ac784e')
    strip(11,10,3,1,'#ac784e')
  }else if(seed%4===1){
    for(let i=0;i<5;i++)strip(6+i*2,3+i*2,3,2,'#101a2b99')
    strip(12,6,6,1,ink)
  }else if(current>=3&&seed%3===0){
    for(let i=0;i<3;i++){
      strip(6+3*i,9-i*2,4,4,slate)
      strip(6+3*i,9-i*2,3,2,current%2?'#ce9056':'#78b3ce')
      strip(6+3*i,9-i*2,1,1,cream)
    }
  }
}
const areas=['Верхняя шахта','Старые выработки','Грибные пещеры','Хрустальные гроты','Магматический разлом']
const zone=()=>[100,250,500,1000].filter(d=>s.d>=d).length
let biome,fromBiome,changedAt
function scenery(t,shift,top){
 const next=zone()
 if(biome===undefined)biome=fromBiome=next
 if(next!==biome){fromBiome=biome;biome=next;changedAt=t}
 if(calm||fromBiome===biome||t-changedAt>=650)return paintBiome(shift,top,biome)
 const u=Math.max(0,(t-changedAt)/650),alpha=u*u*(3-2*u)
 ctx.save()
 ctx.globalAlpha=1-alpha
 paintBiome(shift,top,fromBiome)
 ctx.globalAlpha=alpha
 paintBiome(shift,top,biome)
 ctx.restore()
}
function paintBiome(shift,top,b){
 if(!b)return
 r(-200,top,600,180-top,['','#99473319','#21796520','#4759ba25','#bb321832'][b])
 for(let j=178-shift%53;j>top-20;j-=53){
  const row=Math.floor((j+shift)/53)
  for(const x of [18,162]){
   if(b===1){
     r(x,j-52,7,53,'#603945');r(x+1,j-52,2,53,'#ac6238')
     r(x-2,j-7,11,6,slate);r(x-1,j-6,9,1,'#94afc2')
   }else if(b===2){
     for(let k=0;k<3;k++){
       const u=x+k*6-8,y=j-5-(row+k*5+12)%9
       r(u,y,2,15,'#90cfbd');r(u-4,y,10,3,'#398477');r(u-2,y-2,6,3,'#90cfbd');r(u,y-1,2,1,cream)
     }
     r(x-12,j+1,23,5,'#235451')
   }else if(b===3){
     for(let k=0;k<3;k++){
       const u=x+k*6-10,h=6+((k*7+row+31)%13)
       r(u,j-h,5,h,'#6763ae');r(u,j-h,2,h-2,'#78b3ce');r(u+1,j-h-2,3,3,'#aedffe');r(u+2,j-h-3,1,2,cream)
     }
   }else for(let k=0;k<11;k++){
     const u=x+Math.round(Math.sin((row*53+k*5)*.11)*4)
     r(u-3,j-52+k*5,10,5,'#8e352b');r(u,j-52+k*5,5,5,'#ee6d35');r(u+1,j-52+k*5,2,5,gold)
   }
  }
 }
}
function shaft(C,t,shift,W,H){
  const top=230-H
  r(-W,top,W*2,H,ink)
  // Back gallery moves half as fast as the near supports.
  const rear=Math.floor(shift/2)
  for(let y=180-rear%72;y>top-72;y-=72){
    for(const x of [51,121]){
      r(x,y,8,72,'#162439')
      r(x+1,y,1,72,'#1c2c42')
      for(let k=0;k<11;k++)r(x+(x<90?5+2*k:-2*k),y+22-2*k,5,4,'#162439')
    }
    r(50,y,80,5,'#162439')
    r(50,y,80,1,'#203148')
    r(106,y+5,3,7,'#162439')
    r(105,y+12,5,2,'#674c3c')
  }
  // Offset conduit and occasional junction box in the back gallery.
  const pipe=current%2?116:58
  r(pipe,top,5,H,'#25344a');r(pipe+1,top,1,H,'#34445a')
  for(let y=178-rear%128;y>top-128;y-=128){
    for(let i=0;i<4;i++)r(pipe-1,y+i*32,7,3,'#45526a')
    r(pipe-5,y+12,15,16,ink);r(pipe-4,y+13,13,13,'#364458')
    for(let i=0;i<3;i++)r(pipe-2,y+15+2*i,9,1,ink)
    r(pipe+4,y+23,2,1,'#ce9056')
    for(let i=0;i<12;i++)r(pipe+5+i,y+28+Math.floor(i*(12-i)/6),1,2,ink)
  }
  r(-W,top,W*2,H,'#050a1766')
  // Recessed gallery, ladder and timber braces
  for(let side of [-1,1]){
    const x=side<0?34:134
    r(x,top,12,H,'#192943')
    for(let j=178-shift%11;j>top-12;j-=11){
      r(x,j,12,3,slate);r(x,j,12,1,'#506480')
    }
    for(let dx of [0,10])r(x+dx,top,2,H,'#263650')
    for(let j=178-shift%74;j>top-30;j-=74){
      const u=side<0?26:126
      const brace=Math.abs((j+shift-178)/74+side)%3
      for(let k=0;k<(brace===1?12:19);k++){
        const v=side<0?u+23-k:u+10+k
        r(v,j+k,6,6,'#513842');r(v,j+k,2,4,'#976041')
      }
      r(u,j,34,8,ink);r(u,j,34,6,'#976041');r(u,j,34,2,'#d99a58')
      r(u+8,j+3,10,1,'#684044');r(u+27,j+3,2,2,ink);r(u+4,j+3,2,2,ink)
      if(brace===2){const b=u+(side<0?22:7);r(b,j,6,7,slate);r(b,j,6,1,"#94afc2");r(b+2,j+3,2,2,ink)}
    }
  }
  const profile=[[0,3,5,5,2,-2],[3,3,0,5,5,1],[0,2,5,3,1,-1],[4,4,4,3,3,0]][current%4]
  // Faceted rock clusters; the outlines follow the shaft instead of a tile grid.
  for(let j=Math.floor((top+shift)/16)-2;j<=Math.floor((180+shift)/16);j++){
    for(let side of [-1,1]){
      const seed=Math.abs(Math.imul(j+side*71,1597334677)>>>9)%101,y=j*16-shift
      const edge=19+seed%14
      const strip=(u,v,w,h,c)=>r(side<0?u:180-u-w,y+v,w,h,c)
      strip(-W,0,W+edge,19,C)
      strip(-W,0,W+edge-8,19,'#101a2b66')
      for(let i=0;i<6;i++){
        const end=edge+profile[i]
        strip(end-14,i*3,15,3,C)
        strip(end-2,i*3,3,3,i<3?'#ffffff36':'#101a2b55')
        strip(end+1,i*3,2,3,ink)
      }
      strip(edge-15,0,14,2,'#ffffff33');strip(edge-17,2,6,2,'#ffffff24')
      strip(edge-14,11,7,3,'#101a2b77');strip(edge-17,9,5,2,ink)
      if(current%4===1){
        strip(edge-14,6,14,1,'#101a2b99')
        strip(edge-8,7,9,1,'#ffffff33')
      }else if(current%4===2){
        for(let n=0;n<6;n++)strip(edge-15+(seed+n*7)%14,2+n*2,2,2,n%2?'#ffffff33':'#101a2b77')
      }else if(current%4===3)strip(edge-6,2,2,12,'#101a2b88')
      strataDetail(strip,seed)
      if(seed%5===0)wall(r,side<0?edge-13:181-edge,y+1,seed%8,current)
    }
  }
  for(const x of [44,136]){
    for(let y=170-shift%148;y>top-148;y-=148){
      r(x-3,y,7,13,slate);r(x-2,y,5,1,'#94afc2')
      for(let i=0;i<3;i++)r(x-2,y+2+i*4,5,2,'#ce9056')
    }
  }
  // Sagging cable, a lost sock and a caged work light
  scenery(t,shift,top)
  const lamp=Math.min(89,Math.max(78,top+58))
  for(let x=23;x<158;x++)r(x,lamp-10-Math.floor((x-90)**2/255),1,2,'#070e1c')
  r(58,lamp-16,3,6,'#ce9056');r(57,lamp-11,6,10,'#b44b47')
  r(54,lamp-4,7,5,'#b44b47');r(57,lamp-10,6,2,cream);r(53,lamp-3,3,4,cream)
  r(93,lamp-10,2,9,slate)
  ctx.save()
  if(!calm)ctx.globalAlpha=.88+.08*Math.sin(t/263)+.04*Math.sin(t/67)
  for(let i=0;i<42;i++){
    const w=5+i
    r(94-w,lamp+4+i*2,w*2,2,['#ffca553c','#ffca552e','#ffca5520','#ffca5512'][Math.floor(i/11)])
  }
  r(76,lamp-2,36,16,'#ffc34e0d');r(83,lamp+2,22,9,'#ffde7220')
  r(81,lamp,26,10,'#ffc34e12');r(86,lamp,16,12,'#ffc34e20')
  ctx.restore()
  r(89,lamp-4,10,3,slate);r(87,lamp-2,14,4,'#637991');r(85,lamp+1,18,3,ink)
  r(89,lamp+4,10,4,gold);r(91,lamp+4,6,3,cream)
  for(let i=0;i<19;i++){
    const x=52+i*47%84+(calm?0:Math.round(3*Math.sin(t/820+i)))
    const y=98+(i*19+(calm?0:Math.floor(t/(90+i*4))))%80
    r(x,y,1,1,Math.abs(x-94)<(y-lamp)/2?'#e6ba71':'#344966')
  }
  r(-W,180,W*2,50,ink)
  for(let x=-90;x<W+90;x+=18){
    const q=Math.abs(x*31)%13
    r(x,180,18,6,C);r(x+2,185,15,5+q,C);r(x+5,189,8,q+6,C)
    r(x+1,181,15,3,'#ffffff44');r(x+2,188,12,3,'#101a2b77')
    r(x+5,184,5,2,'#101a2b66');r(x+8,190+q,4,5,ink)
  }
  for(let x=45;x<135;x+=9){
    r(x,180,9,3,C)
    r(x,180,7,1,'#d9b677')
    r(x+1,181,4,1,'#ffffff33')
  }
  r(62,180,32,2,ink)
  r(108,180,13,2,cream)
  if(t<veinUntil)for(let i=0;i<15;i++){
    const x=82+i*4,y=182+Math.round(3*Math.sin(i*.7))
    r(x,y,5,4,'#ac6238');r(x,y,4,3,gold);r(x,y,2,1,cream)
  }
  r(111,182,7,1,'#d99a58')
}
function miner(t,a,fall,age){
  const level=tier(s.hit)
  const trim=['#d47c35','#b44b47','#78b3ce','#ffc34e','#78c5a5','#b295cb'][level]
  const skin='#eb9a65',light='#ffd297',hair='#603945',blue='#3974a0',sky='#78b3ce'
  ctx.save()
  r(58,178,38,2,'#070e1c99');r(65,177,24,1,'#070e1c66')
  ctx.translate(76,Math.round(179-9*fall*fall))
  for(let x of [-13,3]){
    r(x,-11,11,12,ink);r(x+2,-11,7,7,slate);r(x,-5,14,6,ink)
    r(x+2,-4,10,3,'#875145');r(x+2,-4,5,1,'#c58150')
  }
  const idle=!calm&&age>350?Math.round(Math.sin(t/430)):0
  const recoil=age>45&&age<185?Math.sin((age-45)*Math.PI/140):0
  ctx.translate(Math.round(2*a-recoil),idle+Math.round(3*a-recoil))
  if(s.max>=550||s.gear[1]){
    r(-20,-24,10,17,ink);r(-18,-22,7,13,'#875145')
    r(-18,-20,7,2,trim);r(-17,-15,2,3,cream)
  }
  r(-14,-24,24,17,ink);r(-12,-24,20,13,blue)
  r(-10,-23,4,12,slate);r(2,-23,4,12,sky)
  r(-13,-12,24,4,ink);r(1,-12,6,3,gold)
  r(-16,-23,10,13,ink);r(-14,-22,6,9,blue);r(-14,-21,3,6,sky)
  r(-13,-13,6,4,hair);r(-12,-13,5,2,skin)
  const look=!calm&&age>900&&t%7200<950
  const nod=look?-2:Math.round(a)
  ctx.save();ctx.translate(Math.round(3*a+idle),nod)
  // Head lamp, cast in strips on the sprite grid.
  for(let i=0;i<34;i++){
    const y=-43+Math.round(i*(look?-.36:.24+.65*a))
    const h=2+Math.floor(i*.38)
    r(16+2*i,y-h,2,h*2,i<9?'#ffde8033':i<22?'#ffde8022':'#ffde8014')
  }
  r(-13,-39,28,17,ink);r(-9,-25,21,5,ink)
  r(-11,-37,24,13,skin);r(-1,-36,14,9,light)
  r(-12,-37,11,8,hair);r(-11,-30,6,6,hair);r(-7,-32,5,5,skin)
  r(-6,-31,2,2,hair);r(11,-31,6,5,ink);r(11,-31,5,3,skin)
  r(1,-35,12,5,cream);r(look?9:7,-35,3,look?3:5,ink);r(1,-36,12,t%3800<130?6:2,ink)
  r(3,-26,7,2,ink);r(-2,-24,12,2,hair);r(-4,-26,3,3,hair)
  r(-17,-44,32,8,ink);r(-14,-49,26,8,ink);r(-10,-52,18,5,ink)
  r(-15,-44,28,6,'#d47c35');r(-12,-47,23,7,gold);r(-9,-50,15,7,gold)
  r(-8,-49,9,2,cream);r(-12,-46,3,3,cream);r(2,-49,2,9,'#d47c35')
  r(-18,-41,37,5,ink);r(-16,-40,33,2,gold)
  if(level){r(-15,-42,27,2,trim);r(-6,-47,3,3,trim)}
  r(8,-48,9,10,ink);r(10,-46,6,6,gold);r(12,-45,4,4,cream)
  ctx.restore()
  ctx.translate(Math.round(2*a),Math.round(-2*a-2*recoil)+(look?2:0))
  r(5,-21,13,9,ink);r(6,-20,10,6,blue);r(7,-20,7,2,sky)
  ctx.drawImage(pickFrame(s.hit,Math.round(a*8)),18-38,-18-38)
  r(14,-22,8,8,ink);r(15,-21,6,6,skin);r(15,-21,5,3,light)
  ctx.restore()
}
function draw(t){
const dt=Math.min(3,(t-last)/16.67);last=t
const age=Math.max(0,t-impact),fall=Math.max(0,1-Math.max(0,t-broken)/150),a=Math.max(0,1-Math.abs(age-32)/(age<32?32:108))
const canvas=ctx.canvas,w=canvas.clientWidth,h=canvas.clientHeight
if(!w||!h){requestAnimationFrame(draw);return}
const scale=Math.min(w/180,h/200),W=Math.round(w/scale),H=Math.round(h/scale)
if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
ctx.save();ctx.translate(Math.floor((W-180)/2),H-230)
const C=rockColor(t)
if(!calm&&fall>.55)ctx.translate(Math.round(Math.sin(t/6)*fall),1)
shaft(C,t,Math.round(scrollYMine-12*fall*fall),W,H)
cracks()
if(fall&&!calm){
  ctx.save();ctx.globalAlpha=fall*.4
  r(101,176,26,6,gold);r(108,172,12,10,cream)
  ctx.restore()
}
miner(t,a,fall,age)
let alive=0
for(const p of particles){
  p[0]+=p[2]*dt;p[1]+=p[3]*dt;p[3]+=.28*dt
  if(p[1]>=181)continue
  particles[alive++]=p
  const size=p[5]
  if(size>1)r(p[0],p[1]+1,size,size,ink)
  r(p[0],p[1],size,size>2?size-1:size,p[4])
  if(size>2)r(p[0]+(p[3]>0?1:0),p[1]+size-1,size-1,1,p[4])
  if(p[5]>1)r(p[0],p[1],2,1,'#ffffff70')
}
particles.length=alive
sparks(t)
labels.forEach(item=>label(t,item))
ctx.restore()
requestAnimationFrame(draw)}

;
// ui









const $=id=>document.getElementById(id)
const panel=$('panel')
const tabs=document.querySelectorAll('nav button')
if(online){tabs[2].dataset.view='8';tabs[2].textContent='Лиги'}
tabs.forEach((b,i)=>b.innerHTML=icon(i)+b.textContent)
let note='',until=0
let view=-1
const clock=ms=>new Date(Math.ceil(ms/1000)*1000).toISOString().slice(11,19)
function countdown(ms){
  const rounded=Math.ceil(ms/1000)*1000
  return Math.floor(rounded/86400000)+' д '+clock(rounded)
}
// Do not accept actions against an expired server slot while awaiting refill.
function checkRefill(){
  if(!online||!network.ready||document.hidden||slot(Date.now()+network.offset)<=s.slot)return
  stop()
  network.ready=false
  network.message='Обновляем смену…'
  if(!busy)flush()
}
function timers(){
  const now=Date.now()+network.offset
  const t=online?Math.min(now,(s.slot+1)*period-moscow-1):now
  const left=online&&slot(now)>s.slot?"Обновление…":clock(refill(t))
  $('timer').textContent=testing&&s.infinite?'Без расхода':s.e===s.max?'Полная':'До полной '+left
  $('season').textContent='Сезон '+seasonNo(s.week)+'  ·  '+countdown(remaining(t))+'  ›'
  if($('count'))$('count').textContent=view===4?left:countdown(remaining(t))
}
$('season').insertAdjacentHTML('afterend','<div class="shiftRow"><button id="tasks" data-view="10"></button><span id="trail"></span></div>')
$('pit').insertAdjacentHTML('beforeend','<div id="strikeNotice" hidden role="status"></div>')
const seenKey='mine.seen.'+(account||storageKey)
let seenItems=0
try{seenItems=Number(localStorage.getItem(seenKey))||0}catch{}
const alerts=[]
function announce(title,detail,id){alerts.push([title,detail,id])}
function banner(){
 const el=$('strikeNotice')
 if(!el||panel.open||!el.hidden||!alerts.length)return
 const [title,detail,id]=alerts.shift()
 el.innerHTML=relic(id)+'<div><b></b><small></small></div>'
 el.querySelector('b').textContent=title
 el.querySelector('small').textContent=detail
 el.hidden=false
 setTimeout(()=>{el.hidden=true;banner()},2000)
}
// Timed effects follow the actual hit counters, independent of the reward queue.
const boosts=[
 ['Аврал · сила ×2','M9 0H14V2H12V5H10V7H14V9H12V11H10V13H8V16H5V12H7V9H2V7H4V5H6V3H9Z'],
 ['Доход ×2','M5 1H11V3H14V5H15V11H13V14H11V15H5V14H3V12H1V5H3V3H5ZM7 4V12H9V4Z'],
 ['Перекур · без затрат','M1 4H15V10H13V12H10V14H3V12H1ZM11 6V10H13V6ZM1 15H13V16H1Z']
]
function updateTrail(z){
 const el=$('trail'),i=boosts.findIndex((_,k)=>z[k+5]>0)
 const n=z[i+5]
 if(i<0){
   el.classList.remove('boost')
   const gap=s.rival&&s.rival[1]-s.d
   el.textContent=gap>0?'До '+Array.from(String(s.rival[0])).slice(0,13).join('')+' осталось '+fmt(gap)+' м':areas[zone()]
   return
 }
 const [name,path]=boosts[i]
 if(!el.classList.contains('boost')||el.dataset.kind!==String(i)){
   el.dataset.kind=String(i)
   el.classList.add('boost')
   el.innerHTML='<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="currentColor" fill-rule="evenodd" d="'+path+'"/></svg><span>'+name+'</span><b></b>'
 }
 el.lastElementChild.textContent=n+' '+(n===1?'удар':n<5?'удара':'ударов')
}
const fmt=n=>n.toLocaleString('ru-RU')
function ui(items=[]){
  for(const item of items)announce(item[1],item[0]+' м · '+(item[3]?'':'+'+(10+5*s.gear[6])+' ◉ · ')+item[2],item[0])
  banner()
  tabs[1].classList.toggle('unread',collected(s)>seenItems)
  const z=s.stats
  $('tasks').textContent='Задания '+jobs.filter(([g],i)=>z[i+1]>=g).length+'/3'
  updateTrail(z)
  $('pit').classList.toggle('hasNetworkMessage',!!network.message)
  $('money').textContent='◉ '+fmt(s.c)
  $('depth').textContent=fmt(s.d)+' м'
  $('rock').textContent=rockName(layer()).toUpperCase()
  $('health').textContent=(life()-s.h)+' / '+life()+' HP'
  $('hp').max=life()
  $('hp').value=life()-s.h
  $('power').textContent=testing&&s.infinite?'ϟ ∞':'ϟ '+fmt(s.e)+ ' / '+fmt(s.max)
  $('energy').max=s.max
  $('energy').value=s.e
  tabs[0].classList.toggle('ready',prices(s).some((p,i)=>s.c>=p&&(i!==2||!s.auto)&&(i!==3||s.auto)))
  $('msg').classList.toggle('found',Date.now()<until)
  const next=finds.find(a=>a[0]>s.d&&(a[3]?a[0]>s.best:!s.found.includes(a[0])))
  $('msg').textContent=network.message?network.message:Date.now()<until?note:!s.e?'Нет энергии · Нажми для подробностей':!s.d?'Нажми на шахту, чтобы копать':(s.auto?'Удерживай для серии':'Урон '+s.hit)+(next?' · До находки '+(next[0]-s.d)+' м':' · Глубже!')
  timers()
}
const card=(label,value)=>'<div class="card row">'+label+'<b>'+value+'</b></div>'
const action=(n,label)=>'<button class="action" data-view="'+n+'">'+label+'</button>'
let amount=1
function selectAmount(n){amount=n===0?Infinity:n;show(0)}
let category=0
const upgradeNames=['Кирка','Энергия','Удержание','Перчатки','Рюкзак','Фонарик','Точность','Сила','Выносливость','Магнит']
const gearIcons=[
'M2 6h2V2h2v5h1V1h2v6h1V2h2v6h1V4h2v8h-2v3H5v-3H2z',
'M5 1h6v3h3v11H2V4h3zm2 2v1h2V3zM4 9v4h8V9z',
'M4 1h8v4h2v4h-3v6H5V9H2V5h2zm2 2v3h4V3z',
'M6 1h4v2h3v3h2v4h-2v3h-3v2H6v-2H3v-3H1V6h2V3h3zM4 4v8h8V4zM7 7h2v2H7z',
'M8 0h2v5l5-2-3 5 4 3-6 1-3 4-1-5H0l4-4-2-5 5 3z',
'M6 1h4v2h4v12H2V3h4zM4 5v8h8V5zM5 9h6v3H5z',
'M1 2h5v8h4V2h5v10h-2v2h-2v1H5v-1H3v-2H1z']
function gearIcon(i){
 if(i<3)return icon([0,3,4][i])
 return '<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="'+['#e5a060','#90cfbd','#ffc34e','#ff8958','#ffc34e','#90cfbd','#ed8362'][i-3]+'" fill-rule="evenodd" d="'+gearIcons[i-3]+'"/></svg>'
}
function shop(){
 let html='<div id="receipt" role="status" hidden></div><b>◉ '+fmt(s.c)+'</b> · Баланс<div class="gearTabs">'+
 ['Инструменты','Экипировка','Навыки'].map((name,k)=>'<button data-gear="'+k+'" aria-pressed="'+(k===category)+'">'+name+'</button>').join('')+'</div><div class="batch">'+
 [1,10,Infinity].map(n=>'<button data-qty="'+(n===Infinity?0:n)+'" aria-pressed="'+(amount===n)+'">'+(n===Infinity?'MAX':'×'+n)+'</button>').join('')+'</div>'
 for(const i of [[0,1,2],[3,4,5,9],[6,7,8]][category]){
   const {cost,count}=quote(i,amount)
   const owned=i===2?s.auto:!count
   const lv=i>=3?s.gear[i-3]:[s.hit,(s.max-500-(s.bonus||0))/50,s.auto][i]
   const delta=(v,k,u='')=>fmt(v)+(owned?'':' → '+fmt(v+k*count))+u
   const desc=['Урон '+delta(s.hit,1),'Лимит '+delta(s.max,50)+' · сразу +'+50*count+' ϟ','Зажми для серии ударов',
    'Между ударами '+delta(repeatMs(),-gloveStep,' мс')+(s.auto?'':' · нужно удержание'),
    'За метр +'+delta(lv,1,' ◉'),'Жила ×3 · шанс '+delta(2+2*lv,2,'%'),
    'Шанс крита '+delta(3+2*lv,2,'%'),'Урон крита '+delta(200+20*lv,20,'%')+' · округляется вниз',
    'Бесплатный удар · шанс '+delta(2*lv,2,'%'),'За премиальную находку '+delta(10+5*lv,5,' ◉')][i]
   const blocked=i===3&&!s.auto
   html+='<article class="card row gearCard '+(!blocked&&!owned&&s.c>=cost?'available':'')+'">'+gearIcon(i)+'<div>'+upgradeNames[i]+(i===2?'':' · '+lv+(i>=3?'/10':''))+'<small>'+desc+(s.c<cost&&!owned&&!blocked?'<br><em>Не хватает '+fmt(cost-s.c)+' ◉</em>':'')+'</small></div>'+(owned?'<i>'+(i===2?'Открыто':'Макс.')+'</i>':'<button data-buy="'+i+'" data-num="'+count+'" '+(blocked||s.c<cost?'disabled':'')+'>'+(count>1?'×'+count+'<br>':'')+fmt(cost)+' ◉</button>')+'</article>'
 }
 return html+'<small>Прокачка действует до конца сезона.</small>'
}
// One cell per pixel. Same palette for every recovered object.
const relics={...{"32":".yyyyyy/ywwwwwwy/gggggggg/rrrrrrrr/yyyyyyyy","42":"wwwwww/whhhhwss/whhhhw.s/whhhhwss/whhhhw/.hhhh","65":"..ssss/.hhhhhh/.hwwssh/.hwwssh/.hrrssh/.hwwssh/.hwwssh/.ssssss","85":"yyyyyyyy/wywywywy/.yyyyyy/yyyyyyyy","115":"...rr/...rr/..wwww/..rrrr/.wwwwww/.rrrrrr/ssssssss","125":".sssss/.srrrs/.sssss/.syyys/.sssss/.sgggs/.sssss/...h/...h","175":"bbbbbbbb/bhwwhhsb/bhhhhhsb/bbbbbbbb/bwwwwwwb/bwhhhhwb/bwwwwwwb/bbbbbbbb","220":"....ss/..ss/...s/.hhwhh/hhwswhh/hhhshhh/hhhhhhh/.sssss","240":"hhhhhhhhhh/hbbbbbbbbh/hbmmmmmbbh/hbbbbbbbbh/hhhhhhhhrh/....ss/..hhhhhh","275":"..rrrr/.rwwrrr/rrwrrwwr/rrrrrrrr/...ww/...ww/..hwwh","310":"..yyyy/.ywwwyy/.ywwyyy/..yyyy/..ssss/..hhhh/...ss","400":".yyy/y...y/y...yyyyyy/.yyy..y.y","450":".rrrrrr/rrwwwwrr/rrssssrr/rrrrrrrr/rrryyrrr/..ssss","550":"..mmmm..m/.mhwmmm.m/mmswmmmm/.mmmmm..m/..mmm","600":".wwwwww/whhmmmb/whmmhmb/wmmhmmb/wmhmmmb/bbbbbbb","650":"..ooo/..o.o/..ooo/...o/...o/.hhhhh/.hhshh/..hhh/...s","700":"rr....rr/.rhhhhr/.hwwwwh/hwwswwwh/hwwssswh/.hwwwwh/..hhhh/.s....s","825":"..hh/.yyyy/.yyyy/.ssss/.sggs/.sggs/.hhhh","900":"s.....s/.h...h/..h.h/...s/.hhhhhh/.bmmmbb/.ssssss","1100":".ssssss/.smmmms/.smbbms/.smmmms/.smmmms/.swwwws/.ssyyss","1200":"..www/.whh/wwh/wwh/wwh...w/.wwwww/..hhh","1275":"oooo/oyyo/oooo/oooooo/ooooooo/sssssss","1350":"y..y..y/yy.y.yy/yyyyyyy/yryyymy/yyyyyyy","1425":"..rrrr/.rrrrrr/hhhhhhhh/ssssssss"},
  5:'...oo..oo/...oyyyyo/..oywwyyo./.oywwwwyyo/oywwyyyyyo/oyyyoooyyo/.oooo..oo',
  8:'...rrrrrr/...wwwwww/...rrrrro/...rrrrro/...rrrrro/..rrrryyo/.wrrrryyo/wwrrrrro/.oooooo',
  12:'.ssssss/shhhhhs/sr...ys/s.....s/s.w.w.s/s..w..s/s.w.w.s/s.....s/s.mmm.s/s.....s/.sssss',
  18:'...oooo/...o..o/...oyyo/..hhhhhh/..ssssss.o/..hwwhhho.o/hhhwsssho.o/.hhssssho.o/..hsssshoo/..hssrss/..oooooo',
  25:'..yyyyyy/.yywwyyyy/.yyyyyyyo/wwwwwwwwww/.ooyyyyoo/.oyw.wwyo/.oyw.wwyo/..oyyyyo/.bbbyybbb/bhbyyyybhb/bhbbbbbbhb',
  36:'....mm/...mggm/m..mggm../gm.mggm.mg/gm.mggm.mg/ggmmggmmgg/.ggmggmgg/....gg/..yyyyyy/..orrrro/...rrro/...ooo',
  50:'.hhhhhhh/hwwwwwws/hw....hs/hw....hs/hwwwwwws/ssssssss/hwwwwwws/hw.hwwws/hw.hwwws/hwwwwwws/hwwwwwws/.s....s',
  75:'h........h/h........h/s........s/s........s/shhhhhhhhs/hwwwwwwwwh/smmm...yys/.ssssssss',
  100:'rrrrrrrrrr/rwwwwwwwwo/ssssssssss/.h.bbbb.s/.h.bwwb.s/.h.bbbb.s/.h......s/.h......s/.h.yyyyyy/.h.oooooo/.s.o...os',
  150:'......h..h/.....hw..h/.....hwwwh/.....shhhs/....hwhss/...hwhs/..hwhs/.hwhs/hwws/h.hs/sss',
  200:'.hhhhhhhh/.sbbbbbbs/.sbmmm bbs/.sbmm bbbs/.sbm bbbbs/.sbbbbbbs/.ssssssss/hhhhhhhhhh/wsswsswssw/.ssssssss',
  350:'ssssssssss/shhhyyhhhs/shhh..hhhs/s........s/s.whh.hhs./s.whh.hhs./s.whh.hhs./s.whh.hhs./s.whh.hhs./s.whh.hhs./ssssssssss',
  500:'.hhhhhhhh/hwwwwwwwws/hwhhhhhhws/hwhwwwwhws/hwh.ww.hws/hwh.ww.hws/hwhwwwwhws/hwhhhhhhws/hwwwwwwwws/.ssssssss',
  750:'.rrrrrrrr/rwwwwwwwwo/rwyyyyyywo/rs......so/rs.hw.hwso/rs......so/rrrrrrrrro/ooohhhhooo',
  1000:'hhhhhhhhh/sssss..ms/shhh...ms/........./hhhhhhhhh/sssss..ys/shhh...ms/........./hhhhhhhhh/sssss..ms/shhh...ms',
  1500:'oyyyyyyyyo/oyyy..yyyo/oyyy..yyyo/oy......yo/oyy....yyo/oyyy..yyyo/oooooooooo/....ho/....ho/....ho'
}
function relic(d){
  const palette={o:'#603945',y:gold,w:cream,r:'#ce6348',m:'#90cfbd',g:'#398477',h:'#94afc2',s:'#506480',b:'#3974a0'}
  const rows=relics[d].replaceAll(' ','.').split('/')
  const left=Math.floor((16-Math.max(...rows.map(row=>row.length)))/2)
  const top=Math.floor((16-rows.length)/2)
  return '<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges">'+rows.map((row,y)=>[...row].map((c,x)=>palette[c]?'<rect x="'+(x+left)+'" y="'+(y+top)+'" width="1" height="1" fill="'+palette[c]+'"/>':'').join('')).join('')+'</svg>'
}
const badge=l=>'<span style="color:'+['','#d99a58','#ce744a','#b5c8dc','#ffc34e','#90cfbd'][l]+'">◆ '+l+'</span> '
function shiftPanel(){
 const z=s.stats
 const goals=[
   ['Первый рабочий день','Достигни глубины 10 м',s.best>=10],
   ['А выйти можно?','Достигни глубины 100 м',s.best>=100],
   ['До ядра рукой подать','Достигни глубины 1 000 м',s.best>=1000],
   ['Трудоголик','Сделай 10 000 ударов за всё время',z[9]>=10000],
   ['Археолог','Собери 20 разных находок',collected(s)>=20],
   ['Бригадир','Получи +100 к лимиту энергии за приглашения',s.bonus>=100],
   ['Мама, я чемпион','Закончи сезон первым в группе с глубиной от 1 м',s.history?.some(h=>h.place===1&&h.depth>0)]
 ]
 return '<i>Вход за сегодня · +10 ◉</i><p>Обновление в 00:00 МСК. Монеты за задания начисляются автоматически.</p>'+
 jobs.map(([goal,name,pay],i)=>card('<span>'+name+' · '+Math.min(goal,z[i+1])+'/'+goal+'</span>','<span class="shiftPay">'+(z[i+1]>=goal?'✓ ':'')+'+'+pay+' ◉</span>')).join('')+
 '<h3>Достижения</h3>'+goals.map(([name,hint,ok])=>card('<span>'+name+'<small class="goalHint">'+hint+'</small></span>',ok?'✓':'—')).join('')+
 '<p>Финишей в десятке с момента обновления · '+(s.cups||0)+'</p>'+action(2,'История сезонов')
}
function album(){
  return '<i>Собрано '+collected(s)+' / '+finds.length+'</i><div class="album">'+finds.map(([d,title,j,extra],i)=>{
    const ok=extra?s.best>=d:s.found.includes(d)
    const k=Math.floor(i/5)
    const group=i%5?'':'<div class="setName">'+sets[k]+' · '+(s.stats[8]>k?'✓ ':'')+'30 ◉</div>'
    return group+'<article class="'+(i%5===4?'unique ':'')+(ok?'':'locked')+'">'+d+' м'+relic(d)+(ok?'<small>'+['Обычная','Обычная','Редкая','Редкая','Уникальная'][i%5]+'</small>':'')+(ok?'<b>'+title+'</b><small>'+j+'</small>':'???')+'</article>'
  }).join('')+'</div>'
}
function records(){
  return (s.history||[]).map(h=>card('Сезон '+h.season+' · №'+h.place,h.depth+' м')).join('')+card('В этом сезоне',fmt(s.d)+' м')+card('Лучшая глубина',fmt(s.best)+' м')+card('Всего добыто',fmt(s.all)+' ◉')+(s.summary?action(5,'Итоги сезона '+s.summary.number):'')+'<small>'+(online?'Облачное сохранение':local?'Сохранено в этом браузере':'Хранилище недоступно')+'</small>'
}
function rules(){
  return '<small>До конца сезона</small><div class="big" id="count"></div><p>Копай как можно глубже. Каждый понедельник в 00:00 МСК начинается новый сезон.</p>'+card('Сейчас',fmt(s.d)+' м')+'<p>Глубина, монеты и прокачка сбросятся. Находки, рекорд и бонус за друзей останутся.</p>'+action(2,'Мои рекорды')
}
function empty(){
  return '<small>До полного восстановления</small><div class="big" id="count"></div><p>Энергия пополняется до '+s.max+' каждые 6 часов по Москве.</p>'+card('Баланс',s.c+' ◉')+(s.c>=prices(s)[1]?action(0,'К прокачке · +50 ϟ за '+prices(s)[1]+' ◉'):'<p>Для +50 ϟ не хватает '+(prices(s)[1]-s.c)+' ◉</p>')+'<button class="action" disabled>За рекламу · Пока недоступно</button>'
}
function results(){
  const a=s.summary
  return badge(a.nextLeague||s.league||1)+'<i>Сезон '+a.number+' завершён</i>'+card('Глубина',a.depth+' м')+(a.earned!=null?card('Заработано монет',fmt(a.earned)+' ◉'):'')+card('Осталось монет',fmt(a.coins)+' ◉')+card('Урон кирки',a.hit)+card('Лимит энергии',a.max)+(a.place?card('Место в группе',a.place+(a.groupSize?' / '+a.groupSize:''))+card('Лига',leagues[a.league]+' → '+leagues[a.nextLeague||s.league])+card('Итог',a.nextLeague>a.league?'Повышение':a.nextLeague<a.league?'Понижение':'Лига сохранена'):'')+'<p>Коллекция и рекорд сохранены.</p><button class="action" data-close>В шахту</button>'
}
function profilePanel(){
  const identity='<div class="identity"><span class="face" id="portrait"></span><strong id="nickname"></strong></div>'
  return identity+action(10,"Задания и достижения")+(online?'<small>Имя и фото Telegram видны другим игрокам</small>'+
    action(8,leagues[s.league]+' · группа №'+s.group+' · место '+s.place):'')+
    '<h3>Сезон '+seasonNo(s.week)+'</h3>'+
    card('Глубина',fmt(s.d)+' м')+card('Баланс',fmt(s.c)+' ◉')+card('Заработано за сезон',fmt(s.earned)+' ◉')+
    card('Урон кирки',fmt(s.hit))+card('Лимит энергии',fmt(s.max)+' ϟ')+
    '<h3>За всё время</h3>'+card('Рекорд',fmt(s.best)+' м')+
    card('Добыто монет',fmt(s.all)+' ◉')+card('Находки',collected(s)+' / '+finds.length)+card('Завершено сезонов',fmt(s.seasons||0))+(online?card('Лучшая лига',leagues[s.bestLeague||s.league])+card('Лучшее место в группе',s.bestPlace??'—'):'')+
    (online?action(9,'Друзья · '+s.bonus/20+' приглашено · +'+s.bonus+' ϟ'):'')+action(2,'Мои рекорды')
}
function playerIcon(b=$('player')){
  b.textContent=Array.from(profile.name)[0]||'Я'
  if(profile.avatar){
    const img=new Image()
    img.alt=''
    img.referrerPolicy='no-referrer'
    img.onload=()=>b.replaceChildren(img)
    img.src=profile.avatar
  }
}
function show(n){
  if(n===7&&!testing)return
  view=n
  if(n===1){seenItems=collected(s);tabs[1].classList.remove('unread');try{localStorage.setItem(seenKey,seenItems)}catch{}}
  const titles=['Прокачка','Находки','Рекорды','Сезон '+seasonNo(s.week),'Нет энергии','Итоги недели','Профиль','Тестовая шахта','Рейтинг','Друзья','Смена']
  $('body').innerHTML='<h2 id="heading">'+titles[n]+'</h2>'+[shop,album,records,rules,empty,results,profilePanel,controls,()=>'<div id="standings"></div>',()=>'<div id="friends"></div>',shiftPanel][n]()
  if(n===9)friends()
  if(n===8)openBoard()
  if(n===6){$('nickname').textContent=profile.name;playerIcon($('portrait'))}
  panel.classList.remove('closing')
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
  timers()
}
function hide(){
  panel.classList.add('closing')
  setTimeout(()=>{
    if(panel.classList.contains('closing')){
      panel.close()
      view=-1
    }
  },140)
}

;
// main











const pit=$('pit')
let hold
function stop(){clearInterval(hold)}
function refresh(){
  checkRefill()
  const changed=sync()
  if(s.pending){
    stop()
    show(5)
    markSummarySeen()
    s.pending=false
    save()
    ui()
    return true
  }
  if(changed){
    if(view===4)hide()
    else if(panel.open)show(view)
    ui()
  }
  return false
}
function dig(){
  if(refresh()||!network.ready||panel.open){stop();return}
  const oldZone=zone()
  const freeShift=s.stats[7]>0
  const hit=mine()
  if(hit){enqueue('dig');effect(hit)
    if((hit.vein||(hit.free&&!freeShift))&&Date.now()>=until&&!hit.items.length){
      note=hit.vein?'Золотая жила · добыча ×3':'Выносливость · энергия сохранена'
      until=Date.now()+850
    }
    if(zone()!==oldZone)announce(areas[zone()],'Новый горизонт',350)
    if(hit.event===0||hit.event===1)announce(incidents[hit.event],'Событие',[32,825][hit.event])
    if(hit.pay)announce('Задание выполнено','+'+hit.pay+' ◉',85)
    if(hit.completed)announce(sets[hit.completed-1],'Коллекция · +30 ◉',5)
    ui(hit.items)}
  if(!s.e){stop();show(4)}
}
pit.onpointerdown=e=>{
  if(!e.isPrimary)return
  e.preventDefault()
  pit.setPointerCapture(e.pointerId)
  stop()
  dig()
  if(s.auto&&s.e&&!panel.open)hold=setInterval(dig,repeatMs())
}
pit.onlostpointercapture=pit.onpointerup=pit.onpointercancel=window.onblur=stop
document.onvisibilitychange=()=>{stop();refresh();ui()}
panel.oncancel=e=>{e.preventDefault();hide()}
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  if(!network.ready&&b.hasAttribute('data-buy'))return
  stop()
  if(refresh())return
  boardClick(b.dataset)
  if(testing&&b.dataset.lab){
    labAction(b.dataset.lab)
    if(!refresh())show(7)
    ui()
    return
  }
  if(b.id==='close'||b.hasAttribute('data-close'))hide()
  else if(b.hasAttribute('data-view'))show(Number(b.dataset.view))
  else if(b.hasAttribute('data-gear')){category=Number(b.dataset.gear);show(0)}
  else if(b.hasAttribute('data-qty'))selectAmount(Number(b.dataset.qty))
  else if(network.ready&&b.hasAttribute('data-buy')&&purchase(Number(b.dataset.buy),Number(b.dataset.num))){
    enqueue('buy',Number(b.dataset.num),Number(b.dataset.buy))
    ui()
    show(0)
    const receipt=$('receipt')
    receipt.hidden=false
    if(!calm)receipt.animate?.([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:180})
    receipt.textContent=upgradeNames[Number(b.dataset.buy)]+' · куплено ×'+b.dataset.num
    setTimeout(()=>receipt.hidden=true,1600)
  }
})
document.addEventListener('submit',e=>{
  if(e.target.id!=='settings')return
  e.preventDefault()
  if(!refresh()&&applyLab(e.target)){ui();hide()}
})
const loader=$('descent')
if(online){
  loader.hidden=false
  document.querySelector('main').inert=true
}else loader.remove()
connect(changed=>{
  if(network.ready){
    loader.remove()
    document.querySelector('main').inert=false
  }else $('loadingText') && ($('loadingText').textContent=network.message)
  if(!network.ready)stop()
  if(online&&network.ready&&s.e===0&&view===4)show(4)
  if(!refresh()&&panel.open&&changed){
    if(view===4&&s.e)hide()
    else if(view>=0&&view!==8&&view!==9)show(view)
  }
  ui()
})
playerIcon()
refresh()
ui()
ready()
requestAnimationFrame(draw)
setInterval(()=>{refresh();ui()},500)
