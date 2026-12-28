import {finds,rocks,prices} from './config.js'
import {s,local,refill,remaining,seasonNo} from './save.js'
import {life,layer} from './game.js'
import {icon} from './icons.js'

export const $=id=>document.getElementById(id)
export const panel=$('panel')
const tabs=document.querySelectorAll('nav button')
tabs.forEach((b,i)=>b.innerHTML=icon(i)+b.textContent)
let note='',until=0
export let view=-1
const clock=ms=>new Date(Math.ceil(ms/1000)*1000).toISOString().slice(11,19)
function countdown(ms){
  const rounded=Math.ceil(ms/1000)*1000
  return Math.floor(rounded/86400000)+' д '+clock(rounded)
}
export function timers(){
  const t=Date.now()
  $('timer').textContent='До полной '+clock(refill(t))
  $('season').textContent='Сезон '+seasonNo(s.week)+'  ·  '+countdown(remaining(t))+'  ›'
  if($('count'))$('count').textContent=view===4?clock(refill(t)):countdown(remaining(t))
}
export function ui(item){
  if(item){note=item[1]+'! +10 ◉ · '+item[2];until=Date.now()+3000}
  $('money').textContent='◉ '+s.c
  $('depth').textContent=s.d+' м'
  $('rock').textContent=rocks[layer()%rocks.length].toUpperCase()
  $('health').textContent=(life()-s.h)+' / '+life()+' HP'
  $('hp').max=life()
  $('hp').value=life()-s.h
  $('power').textContent='ϟ '+s.e+' / '+s.max
  $('energy').max=s.max
  $('energy').value=s.e
  tabs[0].classList.toggle('ready',prices(s).some((p,i)=>s.c>=p&&(i!==2||!s.auto)))
  $('msg').classList.toggle('found',Date.now()<until)
  const next=finds.find(a=>a[0]>s.d)
  $('msg').textContent=Date.now()<until?note:!s.e?'Нет энергии · Нажми для подробностей':!s.d?'Нажми на шахту, чтобы копать':(s.auto?'Удерживай для серии':'Урон '+s.hit)+(next?' · До находки '+(next[0]-s.d)+' м':' · Глубже!')
  timers()
}
const card=(label,value)=>'<div class="card row">'+label+'<b>'+value+'</b></div>'
const action=(n,label)=>'<button class="action" data-view="'+n+'">'+label+'</button>'
function shop(){
  let html='<b>◉ '+s.c+'</b> · Баланс'
  const rows=[['Кирка','Урон '+s.hit+' → '+(s.hit+1),0],['Энергия','Лимит '+s.max+' → '+(s.max+50)+'<br>Сразу +50 ϟ',3],['Удержание','Серия ударов одним касанием',4]]
  rows.forEach(([title,desc,id],i)=>{
    const p=prices(s)[i],owned=i===2&&s.auto
    html+='<article class="card row '+(!owned&&s.c>=p?'available':'')+'">'+icon(id)+'<div>'+title+'<small>'+desc+'</small></div>'+(owned?'<i>Открыто</i>':'<button data-buy="'+i+'" '+(s.c<p?'disabled':'')+'>'+p+' ◉</button>')+'</article>'
  })
  return html+'<small>Прокачка действует до конца сезона.</small>'
}
function album(){
  return '<i>Собрано '+s.found.length+' / '+finds.length+'</i><div class="album">'+finds.map(([d,title,j],i)=>{
    const ok=s.found.includes(d)
    return '<article class="'+(ok?'':'locked')+'">'+d+' м'+icon(i+5)+(ok?'<b>'+title+'</b><small>'+j+'</small>':'???')+'</article>'
  }).join('')+'</div>'
}
function records(){
  return card('В этом сезоне',s.d+' м')+card('Лучшая глубина',s.best+' м')+card('Всего добыто',s.all+' ◉')+(s.summary?action(5,'Итоги сезона '+s.summary.number):'')+'<small>'+(local?'Сохранено в этом браузере':'Хранилище недоступно')+'</small>'
}
function rules(){
  return '<small>До конца сезона</small><div class="big" id="count"></div><p>Копай как можно глубже. Каждый понедельник в 00:00 МСК начинается новый сезон.</p>'+card('Сейчас',s.d+' м')+'<p>Глубина, монеты и прокачка сбросятся. Находки и личный рекорд останутся.</p>'+action(2,'Мои рекорды')
}
function empty(){
  return '<small>До полного восстановления</small><div class="big" id="count"></div><p>Энергия пополняется до '+s.max+' каждые 6 часов по Москве.</p>'+card('Баланс',s.c+' ◉')+action(0,'К прокачке · +50 ϟ за '+prices(s)[1]+' ◉')+'<button class="action" disabled>За рекламу · Пока недоступно</button>'
}
function results(){
  const a=s.summary
  return '<i>Сезон '+a.number+' завершён</i>'+card('Глубина',a.depth+' м')+card('Осталось монет',a.coins+' ◉')+card('Урон кирки',a.hit)+card('Лимит энергии',a.max)+'<p>Коллекция и рекорд сохранены.</p><button class="action" data-close>В шахту</button>'
}
export function show(n){
  view=n
  const titles=['Прокачка','Находки','Рекорды','Сезон '+seasonNo(s.week),'Нет энергии','Итоги недели']
  $('body').innerHTML='<h2 id="heading">'+titles[n]+'</h2>'+[shop,album,records,rules,empty,results][n]()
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
