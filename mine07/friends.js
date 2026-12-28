import {initData} from './platform.js'
import {s} from './save.js'
import {flush} from './cloud.js'

export async function friends(offset=0){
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
    const r=await fetch('https://fjaqjrrbdimdksaerher.supabase.co/functions/v1/mine',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({cmd:'friends',n:offset,idx:0,expected:0,initData})
    })
    if(!r.ok)throw Error()
    const {bonus,names}=await r.json()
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
  }catch{list.textContent='Нет связи';page('Повторить',offset)}
}