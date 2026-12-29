import {colors} from './config.js'
import {s} from './save.js'
import {life,layer} from './game.js'

const ctx=document.querySelector('canvas').getContext('2d')
let last=0,impact=-500,broken=-500,scrollYMine=0,particles=[],labels=[]
let current=layer()%colors.length,previous=current,transition=-500
export function effect(hit){
  impact=performance.now()
  if(hit.meters){
    broken=impact
    scrollYMine=(scrollYMine+12*hit.meters)%1575600
  }
  for(let i=0;i<(hit.meters?18:6);i++){
    particles.push([108+Math.random()*12,177,Math.random()*5-2.5,-1-Math.random()*4,hit.meters&&i%2===0])
  }
  // One label per lane, even when the pick swings faster than the fade.
  labels[0]=[impact,125,147,'−'+hit.damage,'#fff2dc']
  if(hit.coins)labels[1]=[impact,54,123,'+'+hit.coins+' ◉','#ffcc57']
}
function rockColor(t){
  const next=layer()%colors.length
  if(current!==next){previous=current;current=next;transition=t}
  const u=Math.min(1,(t-transition)/440)
  if(u>=1)return colors[current]
  const rgb=[1,3,5].map(i=>{
    const channel=k=>parseInt(colors[k].slice(i,i+2),16)
    return Math.round(channel(previous)*(1-u)+channel(current)*u)
  })
  return 'rgb('+rgb.join(',')+')'
}
function cracks(){
  const damage=s.h/life()
  if(!damage)return
  const lines=[[[114,180],[111,184],[114,186],[109,190],[110,192]],[[112,185],[118,185],[121,188],[126,188]],[[111,188],[105,187],[101,190],[96,190]]]
  for(const [i,line] of lines.entries()){
    if(damage<i*.24)continue
    ctx.beginPath()
    ctx.moveTo(...line[0])
    for(const point of line.slice(1,2+Math.floor(damage*4)))ctx.lineTo(...point)
    ctx.lineWidth=damage>.7?2:1.2
    ctx.strokeStyle='#271932'
    ctx.stroke()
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
r(-W,230-H,W*2, H,D)
const shift=Math.round(scrollYMine-12*fall*fall)
if(fall>.55)ctx.translate(Math.round(Math.sin(t/6)*fall),1)
for(let i=0;i<30;i++){let x=i*47%180,y=(i*83+230-Math.floor(t/65)%230)%230;r(x,y,1,1,'#574558')}
for(let row=Math.floor((230-H+shift)/12)-1;row<=16+Math.ceil(shift/12);row++)for(let j=-Math.ceil(W/24);j<15+Math.ceil(W/24);j++){
let q=((row*71+j*53)%101+101)%101,x=j*12,y=row*12-shift
if(y<180&&j>1+q%2&&j<13-q%2)continue
r(x,y,12,12,C);r(x,y,12,3,'#ffffff14');r(x+q%8,y+5,4,3,'#150c2566');r(x,y+10,10,2,'#140c2244');const light='#ffffff35',shade='#140c2255'
switch(current){
case 0:r(x+2,y+4,3,2,shade);r(x+8,y+7,2,2,light);break
case 1:r(x,y+5,9,1,light);r(x+4,y+7,8,1,shade);break
case 2:for(let k=0;k<5;k++)r(x+(q+k*7)%11,y+(q+k*3)%10,2,2,k%2?light:shade);break
case 3:r(x+2,y,2,9,shade);r(x+8,y+3,1,9,light);break
case 4:for(let k=0;k<4;k++)r(x+k*2,y+8-k*2,3,2,k===2?'#c198fc77':light)
}
if(q<9){r(x+3,y+1,4,7,T);r(x+6,y+6,3,4,'#199ca3')}}
for(let x of [30,143]){r(x,230-H,8,H-50,'#49273a');r(x,230-H,3,H-50,'#955539');for(let y=163-shift%65;y>220-H;y-=65){r(x-1,y,10,7,'#363348');r(x+3,y+2,2,2,'#aba1a3')}}
for(let beam=117-shift%100;beam>210-H;beam-=100){
ctx.save();ctx.translate(0,beam-87)
r(22,87,136,7,'#6d403a');r(22,87,136,2,'#ac6742')
for(let x of [44,136]){r(x,94,1,10,'#c38a55');for(let k=17;k>3;k-=4)r(x-k,109-k,k*2,k*2,'#ff912612');r(x-4,104,9,11,Y);r(x-2,105,5,8,'#fff6b8')}
ctx.restore()}
r(-W,180,2*W,50,C);for(let x=-W;x<W;x+=14)r(x,189+Math.abs(x%13),9,3,"#100e2533");r(40,180,100,3,'#ffcf80');cracks()
ctx.save();ctx.translate(76,Math.round(179+a*2-9*fall*fall-2*Math.sin(fall*Math.PI*2)))
r(-11,-9,9,10,D);r(3,-9,9,10,D);if(age>350)ctx.translate(0,Math.round(Math.sin(t/430)))
r(-10,-24,20,19,'#317c96');r(-7,-23,3,13,T);r(4,-23,3,13,T);r(-11,-13,22,4,'#673635');r(-2,-13,5,4,Y)
r(-10,-40,24,17,'#ef9962');r(-11,-34,6,9,'#9b503d');r(7,-35,3,t%3600<130?1:5,D);r(5,-26,9,3,D)
r(-12,-47,25,10,Y);r(-8,-51,17,5,Y);r(-15,-41,32,5,'#ff8b21');r(5,-48,9,9,'#51404b');r(7,-46,5,5,'#fffcca')
r(9,-21,10,7,'#ff9861');ctx.translate(18,-18);ctx.rotate(0.45+1.56*a+Math.sin(t/350)*.07);r(-2,-27,4,35,'#c78342');r(-12,-27,24,5,'#7cb0cb');r(-9,-29,18,3,'#dcfaff');r(10,-24,4,7,'#91bacb');r(-14,-24,4,7,'#91bacb');ctx.restore()
particles=particles.filter(p=>{p[0]+=p[2]*dt;p[1]+=p[3]*dt;p[3]+=.28*dt;r(p[0],p[1],p[4]?4:2,p[4]?3:1,p[4]?(p[2]<0?C:'#b89486'):p[2]>0?Y:"#ffefe1");return p[1]<186})
ctx.font='bold 9px monospace';ctx.textAlign='center'
labels.forEach(([start,x,y,str,color])=>{
let u=(t-start)/540
if(u>=1)return
ctx.globalAlpha=Math.min(1,2-2*u)
ctx.strokeStyle=D;ctx.lineWidth=2;ctx.strokeText(str,x,y-19*u)
ctx.fillStyle=color;ctx.fillText(str,x,y-19*u)
})
ctx.restore()
requestAnimationFrame(draw)}
