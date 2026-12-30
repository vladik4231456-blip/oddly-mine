import {preview} from './platform.js'
export const finds=[[5,'Каменный пельмень','Варить ещё 65 миллионов лет.'],[12,'Пульт','Вот он где.'],[25,'Шахтёр','Он копает вверх.'],[50,'Холодильник','Внутри светло. Снаружи 400 градусов.'],[100,'Остановка','Автобус ушёл в меловом периоде.'],[200,'Древний ноутбук','Обновление 97%.'],[500,'Розетка','Заземление идеальное.'],[1000,'Сервер игры','Кирку убери.'],
[8,'Левый носок','Правый всё ещё в стиралке.',true],
[18,'Чайник','Накипь старше динозавров.',true],
[36,'Кактус','Просил место у окна.',true],
[75,'Роутер','Все полоски. Интернета нет.',true],
[150,'Ключ на 10','Теперь пропала гайка.',true],
[350,'Лифт','Едет только вниз.',true],
[750,'Кассета','На стороне Б записана тишина.',true],
[1500,'Табличка «Дно»','Стрелка указывает ниже.',true]
].map((item,i)=>[...item.slice(0,3),!!item[3],i+5]).sort((a,b)=>a[0]-b[0])
export const collected=s=>s.found.length+extras(s.best)
export const extras=best=>finds.filter(([d,,,extra])=>extra&&best>=d).length
export const rocks=['Земля','Сланец','Гранит','Базальт','Обсидиан','Малахит','Янтарь','Аметист','Каменная соль','Лазурит','Магнетит','Киноварь','Лёд','Магма','Космолит','Звёздная пыль','Тёмный кварц','Плазмит','Бездна','Солнечный камень','Антиматерия']
export const rockIndex=n=>n<rocks.length?n:15+(n-15)%(rocks.length-15)
export const rockName=n=>rocks[rockIndex(n)]+(n<rocks.length?'':' · '+(1+Math.floor((n-15)/(rocks.length-15))))
export const colors=['#854938','#484668','#704b60','#384458','#573c70','#18564e','#8d4a20','#56318a','#905973','#25458a','#303245','#802f41','#346383','#632537','#342350','#284575','#483257','#752c59','#132e42','#854127','#362060']
export const fresh=()=>({d:0,e:500,max:500,hit:1,auto:0,c:0,h:0,earned:0})
// Week 2975 starts on 2027-01-04 at 00:00 Moscow time.
export const revisedEconomy=p=>preview||p.week>=2975
export const blockCoins=(p,l)=>2+(revisedEconomy(p)?Math.min(5,l)+Math.floor(Math.max(0,l-5)/6):l)
export const prices=p=>{
  const m=(p.max-500-(p.bonus||0))/50
  return [10*p.hit*p.hit,40+100*m+(revisedEconomy(p)?60*m*m:0),35]
}
export const repeatMs=155
export const period=21600000
export const moscow=10800000
export const firstMonday=Date.parse('2026-12-28T00:00:00+03:00')
