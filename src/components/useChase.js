import {useEffect,useRef} from 'react'

const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))

// Travel relative to the seated position so the same gait can bring her home.
export default function useChase(cat,wand,origin,stop){
  const position=useRef({x:0,y:0})
  const catches=useRef(0)
  useEffect(()=>{
    const pet=cat.current,toy=wand.current,screen=pet.parentElement
    const playing=!!origin
    const pos=position.current
    delete pet.dataset.finish
    delete pet.dataset.caught
    if(!playing&&!pos.x&&!pos.y){
      delete pet.dataset.pose
      pet.style.transform=''
      return
    }
    const size=pet.offsetWidth
    const reach=size*.52
    const homeX=pet.offsetLeft+size/2,homeY=pet.offsetTop+pet.offsetHeight/2
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    const width=screen.clientWidth,height=screen.clientHeight
    let tx=0,ty=0,dir=1,vx=0,vy=0,stride=0,frame,last=0
    let lastBatX=0,lastBatY=0,followUp
    const cord=toy?.querySelector('.cord'),lure=toy?.querySelector('.lure')
    const prints=screen.querySelector('.paw-trail')?.children
    const facing=origin?.x<homeX?-1:1
    let anchorX=0,anchorY=0,swing=0,spin=0
    // The loose end trails the hand. Aim the cat at the feather, not the stick.
    function swingFeather(dt){
      if(!toy||reduced)return
      spin+=(-230*swing-14*spin)*dt
      swing=clamp(swing+spin*dt,-1.05,1.05)
      if(Math.abs(swing)<.003&&Math.abs(spin)<.04)swing=spin=0
      const x=22*Math.sin(swing),y=22*(Math.cos(swing)-1)
      cord.setAttribute('d','M13 6 Q'+(16+x*.4)+' '+(17+y*.4)+' '+(13+x)+' '+(28+y))
      lure.setAttribute('transform','translate('+x+' '+y+') rotate('+(-swing*48)+' 13 28)')
      tx=anchorX+x*facing*54/48
      ty=anchorY+y*54/48
    }
    let phase=playing?'stalk':'run',since=performance.now(),jump
    let carrying=false
    function footprint(step){
      const mark=prints[step%prints.length]
      const angle=Math.atan2(vy,vx)
      const side=(step%2?1:-1)*size*.085
      const x=homeX+pos.x-Math.sin(angle)*side
      const y=homeY+pos.y+Math.cos(angle)*side+size*.27
      mark.style.transform='translate('+x+'px,'+y+'px) rotate('+(angle+Math.PI/2)+'rad)'
      mark.getAnimations().forEach(animation=>animation.cancel())
      mark.animate([{opacity:0},{opacity:.65,offset:.18},{opacity:0}],{duration:470})
    }
    function pose(next,now){
      clearTimeout(followUp)
      followUp=null
      phase=next
      since=now
      pet.dataset.pose=next
      if(next==='swat'||next==='bat'){
        lastBatX=tx
        lastBatY=ty
      }
      if(next==='hold'&&!pet.dataset.finish){
        lastBatX=anchorX
        lastBatY=anchorY
        // Rotate rewards only after a full kick sequence, even across play sessions.
        followUp=setTimeout(()=>{
          const ending=['fetch','bored','nap'][catches.current++%3]
          if(ending==='fetch'&&Math.hypot(pos.x,pos.y)>size*.6){
            carrying=true
            pet.dataset.finish='fetch'
            pose('run',performance.now())
            request()
          }else if(ending==='bored'){
            pose('bored',performance.now())
          }else pet.dataset.finish='nap'
        },5350)
      }
    }
    function grabbed(){
      return Math.hypot(anchorX-lastBatX,anchorY-lastBatY)<size*.14
    }
    function release(now){
      carrying=false
      delete pet.dataset.finish
      pose('release',now)
    }
    function request(){
      if(!frame)frame=requestAnimationFrame(advance)
    }
    function place(left,top,initial=false){
      const x=clamp(left,size*.8,width-size*.8)
      const y=clamp(top,105,height-100)
      if(!initial&&!reduced)spin=clamp(spin+(anchorX+homeX-x)*facing*.13,-19,19)
      toy.style.scale=facing+' 1'
      toy.style.translate=x+'px '+y+'px'
      tx=anchorX=x-homeX
      ty=anchorY=y-homeY
      request()
    }
    function advance(now){
      frame=0
      const dt=Math.min(.04,(now-last)/1000)
      last=now
      swingFeather(dt)
      if(carrying&&!grabbed())release(now)
      const dx=(carrying?0:tx)-pos.x,dy=(carrying?0:ty)-pos.y
      const distance=Math.hypot(dx,dy)
      if(playing&&!reduced)pet.style.setProperty('--look-y',clamp(dy/size,-1,1)+'px')
      const age=now-since
      let lift=0
      if(reduced){
        pos.x=tx
        pos.y=ty
        pose('watch',now)
      }else if(phase==='leap'){
        // Commit to the landing even if the feather darts away mid-pounce.
        const t=clamp(age/jump.duration,0,1)
        pos.x=jump.x+jump.dx*t
        pos.y=jump.y+jump.dy*t
        lift=4*t*(1-t)*jump.height
        pet.style.setProperty('--pitch',(10-20*t)+'deg')
        if(t===1){
          pet.toggleAttribute('data-caught',Math.hypot(tx-jump.targetX,ty-jump.targetY)<size*.42)
          pose('swat',now)
        }
      }else if(phase==='hold'||phase==='bored'){
        if(grabbed())return
        release(now)
      }else if(phase==='release'){
        if(age>150)pose('watch',now)
      }else if(phase==='swat'||phase==='bat'){
        if(age>310)pose('watch',now)
      }else if(phase==='watch'){
        if(distance<size*.65){
          // A close bat, missed leap or tiny tug can all end in a grab.
          if(Math.hypot(tx-lastBatX,ty-lastBatY)<size*.2){
            if(spin||swing)request()
            else if(!followUp){
              const x=anchorX,y=anchorY
              followUp=setTimeout(()=>{
                followUp=null
                if(Math.hypot(tx-pos.x,ty-pos.y)<size*.65&&
                  Math.hypot(anchorX-x,anchorY-y)<size*.09)pose('hold',performance.now())
                else request()
              },420)
            }
            return
          }
          if(Math.abs(dx)>size*.09)dir=dx>0?-1:1
          pose('bat',now)
        }else pose('stalk',now)
      }else if(phase==='stalk'&&age<175){
        dir=dx>0?-1:1
      }else if(carrying&&distance<size*.08){
        pos.x=pos.y=vx=vy=0
        carrying=false
        pose('hold',now)
        pet.dataset.finish='nap'
      }else if(playing&&!carrying&&distance<size*1.45){
        vx=vy=0
        if(Math.abs(dx)>size*.15)dir=dx>0?-1:1
        pose('leap',now)
        const stretch=clamp(distance/size-.52,0,1)
        jump={x:pos.x,y:pos.y,targetX:tx,targetY:ty,dx:dx+dir*reach,dy:dy-size*.08,
          duration:185+stretch*95,height:size*(.18+stretch*.28)}
      }else{
        if(phase!=='run')pose('run',now)
        // Accelerate into turns and brake before reversing direction.
        const targetSpeed=size*(carrying?Math.min(3.4,distance/size*9):playing?6.5:clamp(distance/size*6,2.5,9))
        const ax=dx/distance*targetSpeed-vx,ay=dy/distance*targetSpeed-vy
        const change=Math.min(1,size*dt*30/Math.max(1,Math.hypot(ax,ay)))
        vx+=ax*change
        vy+=ay*change
        if(Math.abs(vx)>size*.4)dir=vx>0?-1:1
        const travel=Math.min(Math.hypot(vx,vy)*dt,distance)
        pos.x=clamp(pos.x+vx*dt,size*.55-homeX,width-size*.55-homeX)
        pos.y=clamp(pos.y+vy*dt,80-homeY,height-100-homeY)
        // One stride per body length, including on slower displays.
        const step=Math.floor(stride*2)
        stride+=travel/(size*1.18)
        if(prints&&step!==Math.floor(stride*2))footprint(step)
        pet.style.setProperty('--stride',-(stride%1)+'s')
        lift=size*.055*(1-Math.cos(stride*Math.PI*2))
        if(!playing&&travel===distance)pos.x=pos.y=0
      }
      if(!playing&&!pos.x&&!pos.y){
        delete pet.dataset.pose
        pet.style.transform=''
        pet.style.removeProperty('--facing')
        return
      }
      pet.style.setProperty('--facing',dir)
      pet.style.transform='translate('+Math.round(pos.x)+'px,'+Math.round(pos.y-lift)+'px) scaleX('+dir+')'
      if(!reduced&&phase!=='hold')request()
    }
    function move(e){
      if(e.target.closest('button,a,.dock,.os-menu'))return
      place(e.clientX,e.clientY)
    }
    function key(e){
      if(e.key==='Escape')stop()
      if(!e.key.startsWith('Arrow'))return
      e.preventDefault()
      place(anchorX+homeX+({ArrowLeft:-60,ArrowRight:60}[e.key]||0),
        anchorY+homeY+({ArrowUp:-60,ArrowDown:60}[e.key]||0))
    }
    pose(phase,since)
    if(playing){
      place(origin.x,origin.y,true)
      screen.addEventListener('pointermove',move)
      screen.addEventListener('pointerdown',move)
      window.addEventListener('keydown',key)
      window.addEventListener('scroll',stop)
      window.addEventListener('resize',stop)
    }else request()
    return ()=>{
      clearTimeout(followUp)
      cancelAnimationFrame(frame)
      screen.removeEventListener('pointermove',move)
      screen.removeEventListener('pointerdown',move)
      window.removeEventListener('keydown',key)
      window.removeEventListener('scroll',stop)
      window.removeEventListener('resize',stop)
    }
  },[origin,cat,wand,stop])
}
