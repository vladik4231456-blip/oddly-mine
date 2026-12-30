export const testing=window.location.pathname.endsWith('/test.html')
export const preview=window.location.pathname.endsWith('/balance.html')
const tg=testing||preview?null:window.Telegram?.WebApp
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

export const online=!!tg?.initData&&!testing
export const initData=tg?.initData||''
export const network={ready:!online,message:online?'Подключение…':'',offset:0}

export const account=user?.id||null
