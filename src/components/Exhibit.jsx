import {useContext,useLayoutEffect} from 'react'
import {World} from './World'

export default function Exhibit({kind,value,action,label,hint}){
  const world=useContext(World)
  useLayoutEffect(()=>{
    world.current[kind]=value
    world.current.refresh?.()
  },[world,kind,value])
  if(world.failed){
    if(kind==='badge')return <img className="portrait" src="/images/banner/newpfp.webp" alt="Kelly Shao"/>
    return <button type="button" className="flat-art" onClick={action} disabled={!action} aria-label={label}>
      <i aria-hidden="true" className={'fa-solid fa-'+(kind==='mail'?(value?'envelope-open-text':'envelope'):kind==='disk'?'floppy-disk':'keyboard')}/>
      <canvas aria-hidden="true"/>
    {hint&&<span>{hint} ↻</span>}
    </button>
  }
  return <button className={'exhibit '+kind} onClick={action} disabled={!action} type="button" aria-label={label}>
    <canvas aria-hidden="true"/>
    {hint&&<span>{hint} <b>↻</b></span>}
  </button>
}
