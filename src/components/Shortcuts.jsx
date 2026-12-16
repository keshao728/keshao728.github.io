import {useRef} from 'react'
import PixelIcon from './PixelIcon'
import {locationOf,positionStyle,useDrag} from './Window'

function Shortcut({item,position,move,drop,go}){
  const node=useRef()
  const origin=useRef()
  const {id,title}=item
  function start(next){
    if(!origin.current)origin.current=locationOf(node.current)
    move(id,next)
  }
  const drag=useDrag(node,start,()=>{
    drop(id,node.current,origin.current)
    origin.current=null
  })
  function nudge(e){
    const delta={ArrowUp:[0,-20],ArrowDown:[0,20],ArrowLeft:[-20,0],ArrowRight:[20,0]}[e.key]
    if(!delta)return
    e.preventDefault()
    move(id,locationOf(node.current,...delta))
  }
  const Tag=id==='resume'?'a':'button'
  const action=id==='resume'?{href:'/images/KellyShaoResume.pdf',target:'_blank',rel:'noreferrer'}:{onClick:()=>go(id)}
  return <div className="icon-slot">
    <Tag ref={node} {...action} {...drag} draggable={false} data-icon={id} onKeyDown={nudge}
      style={position?{position:'absolute',...positionStyle(position)}:undefined}>
      <PixelIcon name={id}/>{title}
    </Tag>
  </div>
}

export default function Shortcuts({apps,go,positions,setPositions}){
  function move(id,position){
    setPositions(old=>({...old,[id]:position}))
  }
  function drop(id,node,origin){
    const r=node.getBoundingClientRect()
    for(const other of node.closest('nav').querySelectorAll('[data-icon]')){
      if(other===node)continue
      const target=other.getBoundingClientRect()
      if(Math.abs(target.left-r.left)<r.width*.58&&Math.abs(target.top-r.top)<r.height*.65){
        setPositions(old=>({...old,[other.dataset.icon]:origin}))
        break
      }
    }
  }
  return <nav className="shortcuts" aria-label="Desktop shortcuts">
    {[...apps,
      // {id:'resume',title:'Resume.pdf'},
    ].map(item=>
      <Shortcut key={item.id} item={item} go={go} position={positions[item.id]} move={move} drop={drop}/>
    )}
  </nav>
}
