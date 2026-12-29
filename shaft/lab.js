import {testing} from './platform.js'
import {s,save,resetLab,sync,earnedFromUpgrades} from './save.js'

export function controls(){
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
export function applyLab(form){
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
export function labAction(action){
  if(!testing)return
  if(action==='season')sync(Date.now(),true)
  if(action==='reset'&&window.confirm('Сбросить только тестовую шахту?'))resetLab()
}
