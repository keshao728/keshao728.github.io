import {useLayoutEffect,useRef,useState} from 'react'
import PixelIcon from './PixelIcon'

const clamp=n=>Math.min(1,Math.max(0,n))

// Store positions as a fraction of the room available for this item.
// A resize therefore keeps the whole item inside the desktop.
export function locationOf(node,dx=0,dy=0){
  const area=node.closest('.workspace').getBoundingClientRect()
  const r=node.getBoundingClientRect()
  return [
    clamp((r.left-area.left+dx)/Math.max(1,area.width-r.width)),
    clamp((r.top-area.top+dy)/Math.max(1,area.height-r.height))
  ]
}

export function positionStyle([x,y]){
  return {left:x*100+'%',top:y*100+'%',transform:'translate('+(-x*100)+'%,'+(-y*100)+'%)'}
}

export function useDrag(ref,onMove,onDrop){
  const drag=useRef(null)
  const moved=useRef(false)
  function end(e){
    if(drag.current?.id!==e.pointerId)return
    drag.current=null
    if(moved.current&&e.type==='pointerup')onDrop?.()
  }
  return {
    onPointerDown(e){
      if(!e.isPrimary||e.button!==0||!onMove)return
      if(e.currentTarget!==ref.current&&e.target.closest('button'))return
      moved.current=false
      const rect=ref.current.getBoundingClientRect()
      drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,rect}
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove(e){
      const start=drag.current
      if(!start||start.id!==e.pointerId)return
      const dx=e.clientX-start.x,dy=e.clientY-start.y
      if(!moved.current&&Math.hypot(dx,dy)<5)return
      moved.current=true
      const now=ref.current.getBoundingClientRect()
      onMove(locationOf(ref.current,dx+start.rect.left-now.left,dy+start.rect.top-now.top))
    },
    onPointerUp:end,onPointerCancel:end,onLostPointerCapture:end,
    onClickCapture(e){
      if(moved.current&&e.detail>0){
        e.preventDefault()
        e.stopPropagation()
      }
      moved.current=false
    }
  }
}

function WindowIcon({shape}){
  const paths={
    minimize:'M3 8h10',
    maximize:'M3 3h10v10H3z',
    restore:'M2 5h9v9H2z M5 5V2h9v9h-3',
    close:'M3.5 3.5l9 9m0-9-9 9'
  }
  return <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <path d={paths[shape]} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
}

export default function Window({app,order,front,minimized,focus,hide,contentProps}){
  const {id,title,Content}=app
  const [max,setMax]=useState(false)
  const [position,move]=useState(null)
  const frame=useRef()
  const drag=useDrag(frame,max?null:move)
  const shown=order>=0
  const open=shown||minimized
  const previous=useRef(false)
  const toggle=()=>setMax(v=>!v)

  useLayoutEffect(()=>{
    if(!open){setMax(false);move(null)}
    if(shown&&!previous.current&&!position){
      move([[.50,.44],[.84,.77],[.21,.12],[.67,.95],[.34,.63]][order%5])
    }
    const node=frame.current
    const wasShown=previous.current
    previous.current=shown
    if(wasShown===shown)return
    if(!shown&&!minimized)return
    const target=document.querySelector('[data-launch="'+id+'"]')
    if(!target||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const r=node.getBoundingClientRect()
    const dock=target.getBoundingClientRect()
    const dx=dock.left+dock.width/2-r.left-r.width/2-.94*r.width*(max ? .5 : position?.[0]??.5)
    const dy=dock.top+dock.height/2-r.top-r.height/2-.94*r.height*(max ? .5 : position?.[1]??.44)
    // Keep the placement transform independent of the dock animation.
    const atDock={translate:dx+'px '+dy+'px',scale:'.06',opacity:0,visibility:'visible'}
    const full={translate:'0px 0px',scale:'1',opacity:1,visibility:'visible'}
    const animation=node.animate(shown?[atDock,full]:[full,atDock],{
      duration:shown?210:180,easing:'cubic-bezier(.2,.7,.25,1)'
    })
    return ()=>animation.cancel()
  },[shown,minimized,open,id])

  const raise=()=>{if(!front&&shown)focus(id)}
  return <div ref={frame} className={'os-window'+(max?' expanded':'')+(front?' front':'')}
    data-app={id} hidden={!open} data-minimized={minimized||undefined} aria-hidden={!shown}
    role="region" aria-label={title} onPointerDownCapture={raise} onFocusCapture={raise}
    style={{zIndex:shown?order+2:8,...positionStyle(max?[.5,.5]:position??[.5,.44])}}>
    <div className="window-title" {...drag} onDoubleClick={e=>{if(!e.target.closest('button'))toggle()}}>
      <PixelIcon name={id}/>{title}
      <div>
        <button aria-label="Minimize window" title="Minimize" onClick={()=>hide(id,true)}><WindowIcon shape="minimize"/></button>
        <button aria-label={max?'Restore window':'Maximize window'} title={max?'Restore':'Maximize'} onClick={toggle}><WindowIcon shape={max?'restore':'maximize'}/></button>
        <button aria-label="Close window" title="Close" onClick={()=>hide(id,false)}><WindowIcon shape="close"/></button>
      </div>
    </div>
    <div className="window-body"><Content {...contentProps} isOpen={open} front={front}/></div>
  </div>
}
