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
  labels[0]=[impact,121,'-'+hit.damage,false]
  if(hit.coins)labels[1]=[impact,106,'+'+hit.coins,true]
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
  let x=(coin?73:109)-Math.floor(width/2)
  y-=Math.round(7*u)
  ctx.globalAlpha=Math.min(1,4*(1-u))
  r(x-2,y-2,width+4,size*5+4,'#101a2b')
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
const ink='#101a2b',slate='#344966',gold='#ffc34e',cream='#fff0bb'
function shaft(C,t,shift,W,H){
  const top=230-H
  r(-W,top,W*2,H,ink)
  // Recessed gallery, ladder and timber braces
  for(let side of [-1,1]){
    const x=side<0?34:134
    r(x,top,12,H,'#192943')
    for(let j=178-shift%11;j>top-12;j-=11){
      r(x,j,12,3,slate);r(x,j,12,1,'#506480')
    }
    for(let dx of [0,10])r(x+dx,top,2,H,'#263650')
    for(let j=134-shift%74;j>top-30;j-=74){
      const u=side<0?26:126
      for(let k=0;k<19;k++){
        const v=side<0?u+23-k:u+10+k
        r(v,j+k,6,6,'#513842');r(v,j+k,2,4,'#976041')
      }
      r(u,j,34,8,ink);r(u,j,34,6,'#976041');r(u,j,34,2,'#d99a58')
      r(u+8,j+3,10,1,'#684044');r(u+27,j+3,2,2,ink);r(u+4,j+3,2,2,ink)
    }
  }
  // Faceted rock clusters; the outlines follow the shaft instead of a tile grid.
  for(let j=Math.floor((top+shift)/16)-2;j<=Math.floor((180+shift)/16);j++){
    for(let side of [-1,1]){
      const seed=Math.abs(Math.imul(j+side*71,1597334677)>>>9)%101,y=j*16-shift
      const edge=19+seed%14
      const strip=(u,v,w,h,c)=>r(side<0?u:180-u-w,y+v,w,h,c)
      strip(-W,0,W+edge,19,C)
      strip(-W,0,W+edge-8,19,'#101a2b66')
      for(let i=0;i<6;i++){
        const end=edge+[0,3,5,5,2,-2][i]
        strip(end-14,i*3,15,3,C)
        strip(end-2,i*3,3,3,i<3?'#ffffff36':'#101a2b55')
        strip(end+1,i*3,2,3,ink)
      }
      strip(edge-15,0,14,2,'#ffffff33');strip(edge-17,2,6,2,'#ffffff24')
      strip(edge-14,11,7,3,'#101a2b77');strip(edge-17,9,5,2,ink)
      if(seed%5===0)wall(r,side<0?edge-13:181-edge,y+1,seed%8,current)
    }
  }
  // Sagging cable, a lost sock and a caged work light
  const lamp=Math.min(89,Math.max(78,top+58))
  for(let x=23;x<158;x++)r(x,lamp-10-Math.floor((x-90)**2/255),1,2,'#070e1c')
  r(58,lamp-16,3,6,'#ce9056');r(57,lamp-11,6,10,'#b44b47')
  r(54,lamp-4,7,5,'#b44b47');r(57,lamp-10,6,2,cream);r(53,lamp-3,3,4,cream)
  r(93,lamp-10,2,9,slate)
  for(let i=0;i<42;i++){
    const w=5+i
    r(94-w,lamp+4+i*2,w*2,2,['#ffca552e','#ffca5520','#ffca5516','#ffca550c'][Math.floor(i/11)])
  }
  r(89,lamp-4,10,3,slate);r(87,lamp-2,14,4,'#637991');r(85,lamp+1,18,3,ink)
  r(89,lamp+4,10,4,gold);r(91,lamp+4,6,3,cream)
  for(let i=0;i<17;i++)r(56+i*47%70,106+(i*19+Math.floor(t/110))%68,1,1,i%3?'#566177':'#e6ba71')
  r(-W,180,W*2,50,ink)
  for(let x=-90;x<W+90;x+=18){
    const q=Math.abs(x*31)%13
    r(x,180,18,6,C);r(x+2,185,15,5+q,C);r(x+5,189,8,q+6,C)
    r(x+1,181,15,3,'#ffffff44');r(x+2,188,12,3,'#101a2b77')
    r(x+5,184,5,2,'#101a2b66');r(x+8,190+q,4,5,ink)
  }
  r(47,180,88,2,'#d9b677');r(65,180,55,1,cream)
}
function miner(t,a,fall,age){
  const skin='#eb9a65',light='#ffd297',hair='#603945',blue='#3974a0',sky='#78b3ce'
  ctx.save()
  ctx.translate(76,Math.round(179-9*fall*fall))
  for(let x of [-13,3]){
    r(x,-11,11,12,ink);r(x+2,-11,7,7,slate);r(x,-5,14,6,ink)
    r(x+2,-4,10,3,'#875145');r(x+2,-4,5,1,'#c58150')
  }
  ctx.translate(0,age>350?Math.round(Math.sin(t/430)):Math.round(a*2))
  r(-14,-24,24,17,ink);r(-12,-24,20,13,blue)
  r(-10,-23,4,12,slate);r(2,-23,4,12,sky)
  r(-13,-12,24,4,ink);r(1,-12,6,3,gold)
  r(-16,-23,10,13,ink);r(-14,-22,6,9,blue);r(-14,-21,3,6,sky)
  r(-13,-13,6,4,hair);r(-12,-13,5,2,skin)
  ctx.save();ctx.translate(Math.round(3*a),0)
  r(-13,-39,28,17,ink);r(-9,-25,21,5,ink)
  r(-11,-37,24,13,skin);r(-1,-36,14,9,light)
  r(-12,-37,11,8,hair);r(-11,-30,6,6,hair);r(-7,-32,5,5,skin)
  r(-6,-31,2,2,hair);r(11,-31,6,5,ink);r(11,-31,5,3,skin)
  r(1,-35,12,5,cream);r(7,-35,3,5,ink);r(1,-36,12,t%3800<130?6:2,ink)
  r(3,-26,7,2,ink);r(-2,-24,12,2,hair);r(-4,-26,3,3,hair)
  r(-17,-44,32,8,ink);r(-14,-49,26,8,ink);r(-10,-52,18,5,ink)
  r(-15,-44,28,6,'#d47c35');r(-12,-47,23,7,gold);r(-9,-50,15,7,gold)
  r(-8,-49,9,2,cream);r(-12,-46,3,3,cream);r(2,-49,2,9,'#d47c35')
  r(-18,-41,37,5,ink);r(-16,-40,33,2,gold)
  r(8,-48,9,10,ink);r(10,-46,6,6,gold);r(12,-45,4,4,cream)
  ctx.restore()
  r(5,-21,13,9,ink);r(6,-20,10,6,blue);r(7,-20,7,2,sky)
  ctx.drawImage(pickFrame(s.hit,Math.round(a*8)),18-38,-18-38)
  r(14,-22,8,8,ink);r(15,-21,6,6,skin);r(15,-21,5,3,light)
  ctx.restore()
}
export function draw(t){
const dt=Math.min(3,(t-last)/16.67);last=t
const age=Math.max(0,t-impact),fall=Math.max(0,1-Math.max(0,t-broken)/150),a=Math.max(0,1-Math.abs(age-32)/(age<32?32:108))
const canvas=ctx.canvas,w=canvas.clientWidth,h=canvas.clientHeight
if(!w||!h){requestAnimationFrame(draw);return}
const scale=Math.min(w/180,h/200),W=Math.round(w/scale),H=Math.round(h/scale)
if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
ctx.save();ctx.translate(Math.floor((W-180)/2),H-230)
const C=rockColor(t)
if(fall>.55)ctx.translate(Math.round(Math.sin(t/6)*fall),1)
shaft(C,t,Math.round(scrollYMine-12*fall*fall),W,H)
cracks()
miner(t,a,fall,age)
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
