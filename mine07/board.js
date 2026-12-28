import {online,initData} from './platform.js'
import {s} from './save.js'
export const leagues=['','Деревянная','Бронзовая','Серебряная','Золотая','Алмазная']
const tabs=['Группа','Сезон','Рекорд','Монеты']
const format=n=>Number(n).toLocaleString('ru-RU')
let tab=0,offset=0,serial=0,board
const button=(key,value,label)=>'<button data-'+key+'="'+value+'">'+label+'</button>'
const escapeName=name=>name.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function avatar(row){
  if(!row.avatar||!/^https:\/\/[a-z0-9.-]+\/[a-z0-9_./?=&%-]+$/i.test(row.avatar))return '<span class="face">◆</span>'
  return '<img class="face" alt="" referrerpolicy="no-referrer" src="'+row.avatar+'">'
}
function render(){
  const root=document.getElementById('standings')
  if(!root||!board)return
  const {count,up,down,rows,self,league,group}=board
  const value=r=>format(tab===3?r.coins:tab===2?r.best:r.depth)+(tab===3?' ◉':' м')
  const row=(r,i)=>{
    const zone=tab===0?(r.rank<=up?'rise':r.rank>count-down?'drop':''):''
    return '<button class="racer '+zone+(r.self?' own':'')+'" data-racer="'+i+'"><span>'+r.rank+(zone==='rise'?'↑':zone==='drop'?'↓':'')+'</span>'+avatar(r)+'<span class="who">'+escapeName(r.name)+(r.self?' · ты':'')+'</span><b>'+value(r)+'</b></button>'
  }
  root.innerHTML='<div class="switches">'+tabs.map((t,i)=>'<button data-tab="'+i+'" aria-pressed="'+(i===tab)+'">'+t+'</button>').join('')+'</div>'+
    (tab===0?'<i>'+leagues[league]+' лига · №'+group+'</i><p><small>Игроков '+count+' / 30 · ↑ '+up+' · ↓ '+down+'<br>Для повышения нужен хотя бы 1 м. При равной глубине выше тот, кто раньше закончил копать.</small></p>':'<small>Все лиги · '+['','Глубина за неделю','Лучшая глубина','Всего добыто'][tab]+'</small>')+
    (!rows.some(r=>r.self)?row(self,-1):'')+rows.map(row).join('')+
    '<div class="row">'+(offset?button('page',offset-30,'← Назад'):'')+(offset+30<count?button('page',offset+30,'Дальше →'):'')+'</div>'+
    '<button class="action" data-page="'+offset+'">Обновить</button>'
}
function inspect(index){
  const r=index<0?board.self:board.rows[index]
  document.getElementById('standings').innerHTML=button('backrank',0,'← К таблице')+
    '<h3>'+avatar(r)+' '+escapeName(r.name)+'</h3><i>'+leagues[r.league]+' лига</i>'+
    [['За неделю',format(r.depth)+' м'],['Рекорд',format(r.best)+' м'],['Добыто',format(r.coins)+' ◉'],['Находки',r.found+' / 8']].map(([a,b])=>'<div class="card row">'+a+'<b>'+b+'</b></div>').join('')
}
export async function fetchBoard(sharing=null){
  if(!online)return
  const root=document.getElementById('standings')
  const ticket=++serial
  if(!root)return
  root.textContent='Загружаем рейтинг…'
  try{
    const reply=await fetch('https://fjaqjrrbdimdksaerher.supabase.co/functions/v1/mine',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({initData,cmd:sharing===null?'board':'share',expected:0,n:sharing??offset,idx:tab})
    })
    if(!reply.ok)throw Error()
    const result=await reply.json()
    if(ticket!==serial||!root.isConnected)return
    board=result
    s.shared=result.shared
    if(sharing!==null){
      root.innerHTML='<button class="action" data-share="'+(s.shared?0:1)+'">'+(s.shared?'Скрыть имя и фото':'Показать имя и фото игрокам')+'</button>'
      return
    }
    render()
  }catch{if(ticket===serial)root.innerHTML='Не удалось загрузить данные. '+button('view',sharing===null?8:6,'Повторить')}
}
export function openBoard(){tab=0;offset=0;fetchBoard()}
export function boardClick(d){
  if(!online)return
  if(d.tab!==undefined){tab=Number(d.tab);offset=0;fetchBoard()}
  if(d.page!==undefined){offset=Number(d.page);fetchBoard()}
  if(d.racer!==undefined)inspect(Number(d.racer))
  if(d.backrank!==undefined)render()
  if(d.share!==undefined){tab=0;offset=0;fetchBoard(Number(d.share))}
}
