// Palette, wall patterns and equipment are independent of game state.
const veins=['#ffbb72','#99bfff','#ffcdac','#95cedd','#cf93ff','#51ffb2','#ffca45','#d897ff','#ffcede','#59c4ff','#bcc4df','#ff715e','#bbfbff','#ff942b','#ff78e4','#91dfff','#ddacff','#ff72a7','#42efc5','#ffdc5e','#c38aff']
export function wall(r,x,y,q,k){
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
export const tier=hit=>[3,5,8,12,18].filter(n=>hit>=n).length
export function pick(r,hit,t){
  const k=tier(hit),metal=['#bd7742','#9692a5','#73aede','#ffac30','#59e5ca','#e76cff'][k]
  r(-2,-27,4,35,k<3?'#ac6238':'#453454')
  r(-2,-19,1,24,'#e5a060')
  r(-12,-27,24,5,metal);r(-9,-29,18,3,k?'#effaff':'#f4c681')
  for(const x of [-14,10])r(x,-24,4,6+k,metal)
  if(k>=2)r(-3,-28,6,7,'#414057')
  if(k>=3)r(-2,-27,4,4,metal)
  if(k>=4)for(const x of [-9,6])r(x,-32,3,5,metal)
  if(k===5){r(-6,-34,12,6,'#fffada');r(Math.round(Math.sin(t/350)*3)-2,-33,4,4,'#29132d')}
}
// Rasterize each pose once on the same integer grid as the miner.
const poses=new Map()
export function pickFrame(hit,frame){
  const key=tier(hit)*10+frame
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
