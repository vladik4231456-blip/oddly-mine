import {wall,pickFrame} from './art.js'
import {colors,rockIndex} from './config.js'
import {s} from './save.js'
import {life,layer} from './game.js'

const ctx=document.querySelector('canvas').getContext('2d')
let last=0,impact=-500,broken=-500,scrollYMine=0,particles=[],labels=[]
let current=rockIndex(layer()),previous=current,transition=-500
export function effect(hit){
  impact=performance.now()
  if(hit.meters){
    broken=impact
    scrollYMine=(scrollYMine+12*hit.meters)%1575600
  }
  const count=hit.meters?14:5
  for(let i=0;i<count;i++){
    const chip=i%3!==0
    particles.push([114,178,(Math.random()-.5)*5,-1.2-Math.random()*3.8,chip?colors[current]:i%2?'#ffcd54':'#fff4d6',chip?3:1])
  }
  if(particles.length>64)particles.splice(0,particles.length-64)
  labels[0]=[impact,119,'-'+hit.damage,false]
  if(hit.coins)labels[1]=[impact,103,'+'+hit.coins,true]
}
const glyphs={
  '0':'75557','1':'26227','2':'71747','3':'71717','4':'55711',
  '5':'74717','6':'74757','7':'71122','8':'75757','9':'75717',
  '+':'02720','-':'00700'
}
function label(t,[start,y,str,coin]){
  const u=Math.max(0,(t-start)/510)
  if(u>=1)return
  const size=str.length>7?1:2
  const width=(str.length*4-1)*size+(coin?10:0)
  let x=90-Math.floor(width/2)
  y-=Math.round(7*u)
  ctx.globalAlpha=Math.min(1,4*(1-u))
  r(x-2,y-2,width+4,size*5+4,'#110f22')
  for(const char of str){
    const rows=glyphs[char]
    if(rows)for(let j=0;j<5;j++)for(let i=0;i<3;i++){
      if(rows[j]&(4>>i))r(x+i*size,y+j*size,size,size,coin?'#ffcb51':'#fff4db')
    }
    x+=size*4
  }
  if(coin){
    y+=size===2?1:-1
    r(x+2,y,4,8,'#ce7426');r(x,y+2,8,4,'#ce7426')
    r(x+1,y+1,6,5,'#ffbe32');r(x+2,y+1,2,4,'#fff2a1')
  }
  ctx.globalAlpha=1
}
function rockColor(t){
  const next=rockIndex(layer())
  if(current!==next){previous=current;current=next;transition=t}
  const u=Math.max(0,Math.min(1,(t-transition)/440))
  const blend=u*u*(3-2*u)
  if(u>=1)return colors[current]
  const rgb=[1,3,5].map(i=>{
    const channel=k=>parseInt(colors[k].slice(i,i+2),16)
    return Math.round(channel(previous)*(1-blend)+channel(current)*blend)
  })
  return 'rgb('+rgb.join(',')+')'
}
function cracks(){
  const damage=s.h/life()
  if(!damage)return
  const lines=[[[114,180],[111,184],[114,186],[109,190],[110,192]],[[112,185],[118,185],[121,188],[126,188]],[[111,188],[105,187],[101,190],[96,190]]]
  for(const [i,line] of lines.entries()){
    if(damage<i*.24)continue
    for(let j=1;j<Math.min(line.length,2+Math.floor(damage*4));j++){
      const [x,y]=line[j-1],dx=line[j][0]-x,dy=line[j][1]-y
      const steps=Math.max(Math.abs(dx),Math.abs(dy)),size=damage>.7?2:1
      for(let k=0;k<=steps;k++)r(x+dx*k/steps,y+dy*k/steps,size,size,'#271932')
    }
  }
}

function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
export function draw(t){
const dt=Math.min(3,(t-last)/16.67);last=t
const age=t-impact,fall=Math.max(0,1-(t-broken)/150),a=Math.max(0,1-Math.abs(age-32)/(age<32?32:108))
const canvas=ctx.canvas,w=canvas.clientWidth,h=canvas.clientHeight
if(!w||!h){requestAnimationFrame(draw);return}
const scale=Math.min(w/180,h/200),W=Math.round(w/scale),H=Math.round(h/scale)
if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
ctx.save();ctx.translate(Math.floor((W-180)/2),H-230)
let C=rockColor(t),D='#110f22',Y='#ffba35',T='#5af1df'
const zone=Math.min(4,Math.floor(layer()/3))
r(-W,230-H,W*2,H,['#110f22','#17102a','#081f29','#1b1624','#260f24'][zone])
const shift=Math.round(scrollYMine-12*fall*fall)
if(fall>.55)ctx.translate(Math.round(Math.sin(t/6)*fall),1)
for(let i=0;i<30;i++){let x=i*47%180,y=(i*83+230-Math.floor(t/65)%230)%230;r(x,y,1,1,'#574558')}
const left=Math.floor((180-W)/24)-1,right=Math.ceil((180+W)/24)+1
for(let row=Math.floor((230-H+shift)/12)-1;row<=Math.floor((179+shift)/12);row++)for(let j=left;j<right;j++){
let q=((row*71+j*53)%101+101)%101,x=j*12,y=row*12-shift
if(y<180&&j>1+q%2&&j<13-q%2)continue
r(x,y,12,12,C);r(x,y,12,3,'#ffffff14');r(x+q%8,y+5,4,3,'#150c2566');r(x,y+10,10,2,'#140c2244');wall(r,x,y,q,current)}
for(let x of [30,143]){r(x,230-H,8,H-50,'#49273a');r(x,230-H,3,H-50,'#955539');for(let y=163-shift%65;y>220-H;y-=65){r(x-1,y,10,7,'#363348');r(x+3,y+2,2,2,'#aba1a3')}}
for(let beam=117-shift%100;beam>210-H;beam-=100){
ctx.save();ctx.translate(0,beam-87)
r(22,87,136,7,['#6d403a','#53364b','#325461','#42475b','#652846'][zone]);r(22,87,136,2,'#ac6742')
for(let x of [44,136]){r(x,94,1,10,'#c38a55');for(let k=17;k>3;k-=4)r(x-k,109-k,k*2,k*2,'#ff912612');r(x-4,104,9,11,Y);r(x-2,105,5,8,['#fff6b8','#f2dfff','#94ffff','#d1dfff','#ffad71'][zone])}
ctx.restore()}
r(-W,180,2*W,50,C);for(let x=-W;x<W;x+=14)r(x,189+Math.abs(x%13),9,3,"#100e2533");r(40,180,100,3,'#ffcf80');cracks()
ctx.save();ctx.translate(76,Math.round(179+a*2-9*fall*fall-2*Math.sin(fall*Math.PI*2)))
r(-11,-9,9,10,D);r(3,-9,9,10,D);if(age>350)ctx.translate(0,Math.round(Math.sin(t/430)))
r(-10,-24,20,19,'#317c96');r(-7,-23,3,13,T);r(4,-23,3,13,T);r(-11,-13,22,4,'#673635');r(-2,-13,5,4,Y)
r(-10,-40,24,17,'#ef9962');r(-11,-34,6,9,'#9b503d');r(7,-35,3,t%3600<130?1:5,D);r(5,-26,9,3,D)
r(-12,-47,25,10,Y);r(-8,-51,17,5,Y);r(-15,-41,32,5,'#ff8b21');r(5,-48,9,9,'#51404b');r(7,-46,5,5,'#fffcca')
r(9,-21,10,7,'#ff9861')
ctx.drawImage(pickFrame(s.hit,Math.round(a*8)),18-38,-18-38)
r(15,-21,6,6,'#a65036');r(15,-21,5,4,'#ffb476')
ctx.restore()
let alive=0
for(const p of particles){
  p[0]+=p[2]*dt;p[1]+=p[3]*dt;p[3]+=.28*dt
  if(p[1]>=181)continue
  particles[alive++]=p
  r(p[0],p[1],p[5],p[5],p[4])
  if(p[5]>1)r(p[0],p[1],2,1,'#ffffff70')
}
particles.length=alive
labels.forEach(item=>label(t,item))
ctx.restore()
requestAnimationFrame(draw)}
