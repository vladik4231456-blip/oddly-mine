export const testing=window.location.pathname.endsWith('/test.html')
const tg=testing?null:window.Telegram?.WebApp
const user=tg?.initDataUnsafe?.user
// Display only. Never use these fields for permissions or server identity.
export const profile={
  name:String(user?.first_name|| (testing?'Тестировщик':'Гость')).slice(0,40),
  avatar:/^https:\/\//i.test(user?.photo_url||'')?user.photo_url:'',
  source:testing?'Тестовый профиль':tg?'Telegram':'Браузер'
}
export function ready(){
  if(!tg)return
  tg.ready()
  tg.expand()
}

export const online=!!tg?.initData&&!testing
export const initData=tg?.initData||''
export const network={ready:!online,message:online?'Подключение…':'',offset:0}
