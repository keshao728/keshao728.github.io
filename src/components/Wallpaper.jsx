import {useEffect,useRef} from 'react'

// Draw at low resolution so that the ridges, trees and reflections share
// a pixel grid on every screen. A fixed seed keeps landmarks in place.
function paint(canvas,night){
  const h=300,w=Math.round(h*canvas.clientWidth/canvas.clientHeight)
  if(!w)return
  canvas.width=w
  canvas.height=h
  const ctx=canvas.getContext('2d')
  let seed=728
  function random(){
    seed=(seed*16807)%2147483647
    return seed/2147483647
  }
  function rect(color,x,y,width,height){
    ctx.fillStyle=color
    ctx.fillRect(Math.round(x),Math.round(y),Math.round(width),Math.round(height))
  }
  const sky=night?['#0d1033','#253578','#6059af','#ffafda']:['#190f40','#583494','#bf62b5','#ffad86']
  const horizon=190
  const cx=Math.round(w*.5), cy=128
  const gradient=ctx.createLinearGradient(0,0,0,horizon)
  sky.forEach((color,i)=>gradient.addColorStop(i/3,color))
  rect(gradient,0,0,w,h)
  const halo=ctx.createRadialGradient(cx,cy,14,cx,cy,113)
  halo.addColorStop(0,night?'#c8edff88':'#ffe5a6c9')
  halo.addColorStop(1,'#ff96d000')
  rect(halo,0,0,w,horizon)
  for(let i=0;i<w*.7;i++){
    const x=random()*w,y=random()*138
    rect('#ffeaff99',x,y,1,1)
    if(i%17===0){
      rect('#ffefff99',x-1,y,3,1)
      rect('#ffefff99',x,y-2,1,5)
    }
  }
  const radius=Math.min(34,Math.round(w*.17))
  for(let y=-radius;y<=radius;y++){
    const a=Math.round(Math.sqrt(radius*radius-y*y))
    rect(night?'#e1f7ff':y<2?'#fff5c1':'#ffd4ad',cx-a,cy+y,2*a+1,1)
  }
  for(let i=0;i<62;i++){
    const x=random()*w,y=72+random()*94
    if(Math.abs(x-cx)<radius+20&&y<cy+10)continue
    const len=random()*34+4
    rect('#ffc5e352',x,y,len,1)
    rect('#ffb7de38',x+len*.3,y-2,len*.9,2)
  }
  const water=ctx.createLinearGradient(0,horizon,0,h)
  water.addColorStop(0,night?'#977dd9':'#f694bd')
  water.addColorStop(.36,night?'#42459e':'#91479c')
  water.addColorStop(1,'#171440')
  rect(water,0,horizon,w,h-horizon)
  for(let i=0;i<w*2;i++){
    const x=random()*w,y=horizon+random()*110
    rect(random()<.52?'#ffbde438':'#41267740',x,y,random()*13,1)
    if(i%7===0)rect(night?'#c3e7ff93':'#fff4bfa9',cx+(random()-.5)*(16+(y-horizon)*.66)-5,y,random()*15,1)
  }
  const ridges=night?['#6456a9','#423c8d','#31286b','#211d50','#100f2e']:['#aa529b','#793e8e','#522f7a','#321e59','#170f35']
  function pine(x,y,size,color){
    rect(color,x-1,y-size,2,size+4)
    for(let j=0;j<size;j++){
      const width=Math.floor((.34+.66*(j%7)/7)*j*.33+random()*1.7)
      rect(color,x-width,y-size+j,width*2+1,1)
    }
  }
  ridges.forEach((color,i)=>{
    let noise=0
    for(let x=0;x<w;x++){
      const v=Math.abs(x/w-.5)*2
      noise=noise*.94+(random()-.5)*3.2
      let top=178+i*9-v*(45+i*4)+Math.sin(x*.065+i*4)*6+Math.cos(x*.14+i)*2+noise
      const base=horizon+i*4+v*i*9
      const shore=.115*i+.05*Math.sin(x*.027+i)
      if(i>0)top=Math.max(top,base-(v-shore)*225+noise)
      if(top>base)continue
      rect(color,x,top,1,Math.ceil(base-top)+1)
      if(i>1&&random()<.32&&top<base-4)pine(x,top+4,random()*i*4+5,color)
      if(i>=3&&random()<.12)rect(color,x,base+random()*3,random()*7,1)
    }
  })
  for(let x=0;x<w;x++){
    const edge=Math.abs(x/w-.5)*2
    const y=287-edge**3*72+Math.sin(x*.08)*3
    rect('#100d28',x,y,1,h-y)
    if(edge>.59&&random()<.21)pine(x,y+2,(edge-.55)*(100+random()*155),'#100d28')
    if(random()<.3)rect('#231644',x,y-2,1,4)
  }
}

export default function Wallpaper({night}){
  const ref=useRef(null)
  useEffect(()=>{
    const canvas=ref.current
    const observer=new ResizeObserver(()=>paint(canvas,night))
    observer.observe(canvas)
    return ()=>observer.disconnect()
  },[night])
  return <canvas ref={ref} className="wallpaper" aria-hidden="true"/>
}
