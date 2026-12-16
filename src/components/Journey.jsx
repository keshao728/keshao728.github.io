import {useContext,useEffect,useRef} from 'react'
import * as T from 'three'
import {World} from './World'
import {makeComputer} from './computerModel'
import {makeHeart} from './flight'
import * as models from './models'

const {clamp,lerp:mix,smoothstep:smooth}=T.MathUtils
const tangent=Math.tan(T.MathUtils.degToRad(21))

export default function Journey(){
  const ref=useRef(null)
  const {current:state,setFailed}=useContext(World)
  useEffect(()=>{
    const canvas=ref.current
    let renderer
    try {renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})}
    catch {setFailed(true);return}
    const main=canvas.parentElement
    const hero=main.querySelector('#home')
    const desktop=main.querySelector('#desktop')
    const enter=main.querySelector('.enter-desktop')
    const stage=hero.querySelector('.stage')
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    const scene=new T.Scene()
    const camera=new T.PerspectiveCamera(42,1,.045,320)
    scene.add(new T.HemisphereLight(0xffeeff,0xa580ff,1.7))
    for(const [color,power,x,y,z] of [[0xfff1ff,2.15,-4,6,4],[0xff98de,3.5,3,3,-4],[0x8965ff,2,3,-4,-1]]){
      const light=new T.DirectionalLight(color,power)
      light.position.set(x,y,z)
      scene.add(light)
    }
    const heart=makeHeart()
    const computer=new T.Group()
    scene.add(heart,computer)
    const pc=makeComputer(computer)
    const displays=['badge','keys','disk','mail'].map(kind=>{
      const group=new T.Group()
      const root=new T.Group()
      group.visible=false
      group.add(root)
      scene.add(group)
      const node=desktop.querySelector('.exhibit.'+kind)
      const model=models[kind](root,request)
      return {group,root,node,kind,model}
    })
    let width,height,frame,last=0,x=0,y=0,px=0,py=0,diskTime=-500,diskIndex=0
    let start,end,dx,dy,zoom,scroll=scrollY
    state.click=()=>{pc.click();request()}
    state.refresh=request

    function measure(){
      width=main.clientWidth
      height=innerHeight
      const nextEnd=Math.min(desktop.getBoundingClientRect().top+scrollY,document.documentElement.scrollHeight-height)
      // Keep an already open desktop docked when the phone rotates or the viewport grows.
      if(end!==undefined&&Math.abs(nextEnd-end)>1&&scroll>=end-1&&scrollY>=end-1){
        window.scrollTo({top:nextEnd,behavior:'instant'})
        scroll=scrollY
      }
      end=nextEnd
      start=Math.max(0,end-height)
      const r=stage.getBoundingClientRect()
      dx=r.left+r.width/2-width/2
      dy=r.top+scrollY+r.height/2-height/2
      zoom=2*tangent*11.4*r.width/(height*6.94)
      request()
    }
    function move(e){
      const target=e.target.closest('.exhibit')||stage
      const r=target.getBoundingClientRect()
      px=clamp((e.clientX-r.left)/r.width-.5,-.65,.65)
      py=clamp((e.clientY-r.top)/r.height-.5,-.65,.65)
      request()
    }
    function size(w,h){
      const ratio=Math.min(devicePixelRatio,1.5)
      const a=Math.round(w*ratio),b=Math.round(h*ratio)
      if(canvas.width!==a||canvas.height!==b)renderer.setSize(a,b,false)
    }

    // Render visible windows at one shared resolution, avoiding repeated
    // WebGL buffer reallocations as the windows overlap or move.
    function drawApp(t,still){
      const visible=displays.filter(({node})=>node.offsetWidth&&!node.closest('[data-minimized]'))
      if(!visible.length)return
      const w=Math.max(...visible.map(({node})=>node.clientWidth))
      size(w,w)
      for(const app of visible)drawModel(app,t,still)
      if(!still)request()
    }

    function drawModel(app,t,still){
      const {root,group,model,kind,node}=app
      const value=state[kind]
      if(value===undefined)return
      group.visible=true
      const turn=model.turn?.(value)??0
      const phoneBadge=kind==='badge'&&node.closest('.window-body').clientWidth<=640
      group.rotation.y=mix(group.rotation.y,turn+(phoneBadge?.045:.24+x*.58),still?1:.15)
      group.rotation.x=phoneBadge?.02:.09+y*.5
      group.rotation.z=phoneBadge?-.035:model.tilt+Math.sin(t*1.5)*.045
      root.position.y=Math.sin(t*1.9)*.085
      if(kind==='disk'){
        if(value.index!==diskIndex){diskIndex=value.index;diskTime=t}
        root.rotation.y=still?0:Math.max(0,1-(t-diskTime)/.5)**3*Math.PI*2
      }
      model.update?.(value,t,still)

      camera.clearViewOffset()
      camera.zoom=2*tangent*10.6/(phoneBadge?6.12:6.94)
      camera.aspect=1
      camera.position.set(0,0,10.6)
      camera.updateProjectionMatrix()
      renderer.render(scene,camera)
      const output=node.querySelector('canvas')
      if(output.width!==canvas.width)output.width=output.height=canvas.width
      const context=output.getContext('2d')
      context.clearRect(0,0,output.width,output.height)
      context.drawImage(canvas,0,0)
      group.visible=false
    }

    function draw(now){
      frame=0
      const still=reduced.matches
      const t=still?0:now/1000
      const dt=Math.min(now-last,80)
      const ease=1-Math.exp(-dt/105)
      const gap=Math.abs(scrollY-scroll)
      scroll=still||gap<.5||gap>height*.65?scrollY:mix(scroll,scrollY,1-Math.exp(-dt/58))
      last=now
      x=still?0:mix(x,px,ease)
      y=still?0:mix(y,py,ease)
      const p=clamp((scroll-start)/Math.max(1,end-start),0,1)
      const reveal=still?p:smooth(p,.45,.7)
      const intro=still?1:1-smooth(p,.03,.32)
      hero.style.opacity=intro
      hero.style.pointerEvents=intro<.2?'none':''
      main.style.setProperty('--reveal',reveal)
      // Keep the preview and the interactive desktop mutually exclusive.
      const landed=scrollY>=end-1&&scroll>=end-1
      const ready=still||landed
      main.classList.toggle('ready',ready)
      desktop.inert=!ready
      hero.inert=!still&&p>.26
      enter.hidden=ready||p<=.26
      if(scroll!==scrollY)request()
      computer.visible=heart.visible=false
      if(landed||(still&&p>.5)){
        main.style.setProperty('--screen-scale','1')
        main.style.setProperty('--glass-x','0px')
        main.style.setProperty('--glass-y','0px')
        main.style.setProperty('--curve','0px')
        canvas.style.visibility='hidden'
        drawApp(t,still)
        return
      }
      canvas.style.visibility='visible'
      size(width,height)
      const align=still?0:smooth(p,0,.47)
      const flight=still?0:smooth(p,0,.88)
      const edge=9.986-Math.min(1.8,2.6*height/width)
      const travel=flight*edge
      if(!still){
        const halfHeight=height/(2*tangent*(10.09-travel))
        // Leave a visible rounded bezel as the glass approaches the viewport.
        const finish=smooth(p,.69,1)
        const scale=.76+reveal*.13+finish*.095+.015*smooth(p,.975,1)
        main.style.setProperty('--screen-scale',scale)
        main.style.setProperty('--glass-x',Math.max(0,width/2-1.36*halfHeight/scale)+'px')
        main.style.setProperty('--glass-y',Math.max(0,height/2-halfHeight/scale)+'px')
        main.style.setProperty('--curve',Math.min(halfHeight*.2,18*(1-smooth(p,.975,1))+44*(1-finish))+'px')
      }
      camera.position.set(0,.29*align,11.4-travel)
      camera.zoom=mix(zoom,1,align)
      camera.setViewOffset(width,height,-dx*(1-align),-(dy-Math.min(scroll,start)-(still?scroll-start:0))*(1-align),width,height)
      computer.visible=true
      pc.update(t,x,y,align,still?0:smooth(p,.5,.69),still)
      heart.visible=align<1
      heart.position.set(2.31,2.04+.08*Math.sin(t*2),.3)
      heart.rotation.set(.14,-.34,-.2)
      heart.scale.setScalar(1.02*(1-align))
      renderer.render(scene,camera)
      if(!still)request()
    }
    function request(){if(!frame)frame=requestAnimationFrame(draw)}
    const visibility=new MutationObserver(request)
    for(const panel of desktop.querySelectorAll('.os-window')){
      visibility.observe(panel,{attributes:true,attributeFilter:['data-minimized','hidden']})
    }
    const sizeObserver=new ResizeObserver(measure)
    for(const node of [hero,stage,desktop,...displays.map(item=>item.node)])sizeObserver.observe(node)
    window.addEventListener('scroll',request,{passive:true})
    window.addEventListener('resize',measure)
    window.addEventListener('pointermove',move)
    reduced.addEventListener('change',measure)
    measure()
    return ()=>{
      cancelAnimationFrame(frame)
      sizeObserver.disconnect()
      visibility.disconnect()
      reduced.removeEventListener('change',measure)
      window.removeEventListener('scroll',request)
      window.removeEventListener('resize',measure)
      window.removeEventListener('pointermove',move)
      delete state.refresh
      delete state.click
      desktop.inert=false
      enter.hidden=true
      main.classList.remove('ready')
      hero.inert=false
      hero.style.opacity=''
      hero.style.pointerEvents=''
      for(const item of displays)item.model.dispose?.()
      scene.traverse(obj=>{
        obj.geometry?.dispose()
        obj.material?.map?.dispose()
        obj.material?.dispose()
      })
      renderer.dispose()
    }
  },[state,setFailed])
  return <canvas ref={ref} className="journey" aria-hidden="true"/>
}
