import {friends} from './friends.js'
import {openBoard,leagues} from './board.js'
import {profile,testing,online,network} from './platform.js'
import {controls} from './lab.js'
import {collected,finds,rockName,prices} from './config.js'
import {s,local,refill,remaining,seasonNo} from './save.js'
import {life,layer,quote} from './game.js'
import {icon} from './icons.js'

export const $=id=>document.getElementById(id)
export const panel=$('panel')
const tabs=document.querySelectorAll('nav button')
if(online){tabs[2].dataset.view='8';tabs[2].textContent='Лиги'}
tabs.forEach((b,i)=>b.innerHTML=icon(i)+b.textContent)
let note='',until=0
export let view=-1
const clock=ms=>new Date(Math.ceil(ms/1000)*1000).toISOString().slice(11,19)
function countdown(ms){
  const rounded=Math.ceil(ms/1000)*1000
  return Math.floor(rounded/86400000)+' д '+clock(rounded)
}
export function timers(){
  const t=Date.now()+network.offset
  $('timer').textContent=testing&&s.infinite?'Без расхода':s.e===s.max?'Полная':'До полной '+clock(refill(t))
  $('season').textContent='Сезон '+seasonNo(s.week)+'  ·  '+countdown(remaining(t))+'  ›'
  if($('count'))$('count').textContent=view===4?clock(refill(t)):countdown(remaining(t))
}
const notices=[]
const fmt=n=>n.toLocaleString('ru-RU')
export function ui(items=[]){
  notices.push(...items)
  if(Date.now()>=until&&notices.length){
    const item=notices.shift()
    note='✦ '+item[1]+(item[3]?'! · ':'! +10 ◉ · ')+item[2];until=Date.now()+3000}
  $('money').textContent='◉ '+fmt(s.c)
  $('depth').textContent=fmt(s.d)+' м'
  $('rock').textContent=rockName(layer()).toUpperCase()
  $('health').textContent=(life()-s.h)+' / '+life()+' HP'
  $('hp').max=life()
  $('hp').value=life()-s.h
  $('power').textContent=testing&&s.infinite?'ϟ ∞':'ϟ '+fmt(s.e)+ ' / '+fmt(s.max)
  $('energy').max=s.max
  $('energy').value=s.e
  tabs[0].classList.toggle('ready',prices(s).some((p,i)=>s.c>=p&&(i!==2||!s.auto)))
  $('msg').classList.toggle('found',Date.now()<until)
  const next=finds.find(a=>a[0]>s.d&&(a[3]?a[0]>s.best:!s.found.includes(a[0])))
  $('msg').textContent=network.message?network.message:Date.now()<until?note:!s.e?'Нет энергии · Нажми для подробностей':!s.d?'Нажми на шахту, чтобы копать':(s.auto?'Удерживай для серии':'Урон '+s.hit)+(next?' · До находки '+(next[0]-s.d)+' м':' · Глубже!')
  timers()
}
const card=(label,value)=>'<div class="card row">'+label+'<b>'+value+'</b></div>'
const action=(n,label)=>'<button class="action" data-view="'+n+'">'+label+'</button>'
let amount=1
export function selectAmount(n){amount=n===0?Infinity:n;show(0)}
function shop(){
  let html='<div id="receipt" role="status" hidden></div><b>◉ '+fmt(s.c)+'</b> · Баланс<div class="batch">'+[1,10,Infinity].map(n=>
    '<button data-qty="'+(n===Infinity?0:n)+'" aria-pressed="'+(amount===n)+'">'+(n===Infinity?'MAX':'×'+n)+'</button>').join('')+'</div>'
  ;['Кирка','Энергия','Удержание'].forEach((title,i)=>{
    const {cost,count}=quote(i,amount)
    const owned=i===2&&s.auto
    const desc=['Урон '+fmt(s.hit)+' → '+fmt(s.hit+count),'Лимит '+fmt(s.max)+' → '+fmt(s.max+50*count)+'<br>Сразу +'+fmt(50*count)+' ϟ','Серия ударов одним касанием'][i]
    html+='<article class="card row '+(!owned&&s.c>=cost?'available':'')+'">'+icon([0,3,4][i])+'<div>'+title+(i===2?'':' ×'+count)+'<small>'+desc+(s.c<cost&&!owned?'<br><em>Не хватает '+fmt(cost-s.c)+' ◉</em>':'')+'</small></div>'+(owned?'<i>Открыто</i>':'<button data-buy="'+i+'" data-num="'+count+'" '+(s.c<cost?'disabled':'')+'>'+fmt(cost)+' ◉</button>')+'</article>'
  })
  return html+'<small>Прокачка действует до конца сезона.</small>'
}
function album(){
  return '<i>Собрано '+collected(s)+' / '+finds.length+'</i><div class="album">'+finds.map(([d,title,j,extra,glyph])=>{
    const ok=extra?s.best>=d:s.found.includes(d)
    return '<article class="'+(ok?'':'locked')+'">'+d+' м'+icon(glyph)+(ok?'<b>'+title+'</b><small>'+j+'</small>':'???')+'</article>'
  }).join('')+'</div>'
}
function records(){
  return card('В этом сезоне',fmt(s.d)+' м')+card('Лучшая глубина',fmt(s.best)+' м')+card('Всего добыто',fmt(s.all)+' ◉')+(s.summary?action(5,'Итоги сезона '+s.summary.number):'')+'<small>'+(online?'Облачное сохранение':local?'Сохранено в этом браузере':'Хранилище недоступно')+'</small>'
}
function rules(){
  return '<small>До конца сезона</small><div class="big" id="count"></div><p>Копай как можно глубже. Каждый понедельник в 00:00 МСК начинается новый сезон.</p>'+card('Сейчас',fmt(s.d)+' м')+'<p>Глубина, монеты и прокачка сбросятся. Находки, рекорд и бонус за друзей останутся.</p>'+action(2,'Мои рекорды')
}
function empty(){
  return '<small>До полного восстановления</small><div class="big" id="count"></div><p>Энергия пополняется до '+s.max+' каждые 6 часов по Москве.</p>'+card('Баланс',s.c+' ◉')+(s.c>=prices(s)[1]?action(0,'К прокачке · +50 ϟ за '+prices(s)[1]+' ◉'):'<p>Для +50 ϟ не хватает '+(prices(s)[1]-s.c)+' ◉</p>')+'<button class="action" disabled>За рекламу · Пока недоступно</button>'
}
function results(){
  const a=s.summary
  return '<i>Сезон '+a.number+' завершён</i>'+card('Глубина',a.depth+' м')+(a.earned!=null?card('Заработано монет',fmt(a.earned)+' ◉'):'')+card('Осталось монет',fmt(a.coins)+' ◉')+card('Урон кирки',a.hit)+card('Лимит энергии',a.max)+(a.place?card('Место в группе',a.place+(a.groupSize?' / '+a.groupSize:''))+card('Лига',leagues[a.league]+' → '+leagues[a.nextLeague||s.league])+card('Итог',a.nextLeague>a.league?'Повышение':a.nextLeague<a.league?'Понижение':'Лига сохранена'):'')+'<p>Коллекция и рекорд сохранены.</p><button class="action" data-close>В шахту</button>'
}
function profilePanel(){
  const identity='<div class="identity"><span class="face" id="portrait"></span><strong id="nickname"></strong></div>'
  return identity+(online?'<small>Имя и фото Telegram видны другим игрокам</small>'+
    action(8,leagues[s.league]+' · группа №'+s.group+' · место '+s.place):'')+
    '<h3>Сезон '+seasonNo(s.week)+'</h3>'+
    card('Глубина',fmt(s.d)+' м')+card('Баланс',fmt(s.c)+' ◉')+card('Заработано за сезон',fmt(s.earned)+' ◉')+
    card('Урон кирки',fmt(s.hit))+card('Лимит энергии',fmt(s.max)+' ϟ')+
    '<h3>За всё время</h3>'+card('Рекорд',fmt(s.best)+' м')+
    card('Добыто монет',fmt(s.all)+' ◉')+card('Находки',collected(s)+' / '+finds.length)+card('Завершено сезонов',fmt(s.seasons||0))+(online?card('Лучшая лига',leagues[s.bestLeague||s.league])+card('Лучшее место в группе',s.bestPlace??'—'):'')+
    (online?action(9,'Друзья · '+s.bonus/20+' приглашено · +'+s.bonus+' ϟ'):'')+action(2,'Мои рекорды')
}
export function playerIcon(b=$('player')){
  b.textContent=Array.from(profile.name)[0]||'Я'
  if(profile.avatar){
    const img=new Image()
    img.alt=''
    img.referrerPolicy='no-referrer'
    img.onload=()=>b.replaceChildren(img)
    img.src=profile.avatar
  }
}
export function show(n){
  if(n===7&&!testing)return
  view=n
  const titles=['Прокачка','Находки','Рекорды','Сезон '+seasonNo(s.week),'Нет энергии','Итоги недели','Профиль','Тестовая шахта','Рейтинг','Друзья']
  $('body').innerHTML='<h2 id="heading">'+titles[n]+'</h2>'+[shop,album,records,rules,empty,results,profilePanel,controls,()=>'<div id="standings"></div>',()=>'<div id="friends"></div>'][n]()
  if(n===9)friends()
  if(n===8)openBoard()
  if(n===6){$('nickname').textContent=profile.name;playerIcon($('portrait'))}
  panel.classList.remove('closing')
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
  timers()
}
export function hide(){
  panel.classList.add('closing')
  setTimeout(()=>{
    if(panel.classList.contains('closing')){
      panel.close()
      view=-1
    }
  },140)
}
