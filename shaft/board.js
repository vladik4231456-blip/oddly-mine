import {extras,finds} from './config.js'
document.addEventListener('error',e=>{
  const img=e.target
  if(!img.matches?.('img.face'))return
  const badge=document.createElement('span')
  badge.className='face'
  badge.textContent=img.alt||'◆'
  img.replaceWith(badge)
},true)
import {request,failure} from './api.js'
import {online} from './platform.js'
export const leagues=['','Деревянная','Бронзовая','Серебряная','Золотая','Алмазная']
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
    (tab===0?'<i>'+leagues[league]+' лига · №'+group+'</i><p><small>Игроков '+count+' / 30 · ↑ '+up+' · ↓ '+down+'<br>Для повышения нужен хотя бы 1 м. При равной глубине выше тот, кто раньше закончил копать.</small></p>':'<small>Все лиги · '+['','Глубина за неделю','Лучшая глубина','Всего добыто'][tab]+'</small>')+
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
export async function fetchBoard(){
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
export function openBoard(){tab=0;offset=0;fetchBoard()}
export function boardClick(d){
  if(!online)return
  if(d.tab!==undefined){tab=Number(d.tab);offset=0;fetchBoard()}
  if(d.page!==undefined){offset=Number(d.page);fetchBoard()}
  if(d.racer!==undefined)inspect(Number(d.racer))
  if(d.backrank!==undefined)render()
}
