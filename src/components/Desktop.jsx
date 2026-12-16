import DesktopCat from './DesktopCat'
import Games from './Games'
import {useEffect,useRef,useState} from 'react'
import Window from './Window'
import Shortcuts from './Shortcuts'
import Music from './Music'
import About from './About'
import Skills from './Skills'
import Work from './Work'
import Contact from './Contact'
import PixelIcon from './PixelIcon'
import Wallpaper from './Wallpaper'
import {socials} from '../data/content'
import './desktop.css'

export const apps=[
  {id:'about',title:'About me',Content:About},
  {id:'work',title:'Projects',Content:Work},
  {id:'service',title:'Skills',Content:Skills},
  {id:'contact',title:'Contact',Content:Contact},
  {id:'music',title:'Music',Content:Music},
  {id:'games',title:'Games',Content:Games},
]

function Clock(){
  const [now,set]=useState(()=>new Date())
  useEffect(()=>{
    const timer=setInterval(()=>set(new Date()),10000)
    return ()=>clearInterval(timer)
  },[])
  return <time>{now.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}</time>
}

export default function Desktop({stack,minimized,focus,hide,go}){
  const [night,setNight]=useState(false)
  const [note,setNote]=useState(true)
  const [reaction,reactToGame]=useState(null)
  useEffect(()=>{
    if(!reaction)return
    const timer=setTimeout(()=>reactToGame(null),3000)
    return ()=>clearTimeout(timer)
  },[reaction])
  const [positions,setPositions]=useState({})
  const active=stack.at(-1)
  const [tune,setTune]=useState(null)
  const controlLabel=tune?.playing?'Pause':'Resume'
  const controls=useRef(null)
  const [offerMusic,offer]=useState(()=>{
    try{return !sessionStorage.getItem('kellyOS.musicPrompt')}catch{return true}
  })
  function dismissMusic(){
    offer(false)
    try{sessionStorage.setItem('kellyOS.musicPrompt','seen')}catch{/* Tab memory only */}
  }
  const musicOpen=stack.includes('music')||minimized.includes('music')
  useEffect(()=>{
    if(musicOpen&&offerMusic)dismissMusic()
  },[musicOpen,offerMusic])
  function startRadio(){
    dismissMusic()
    controls.current.toggle()
    hide('music',true)
  }
  useEffect(()=>{
    function escape(e){
      if(e.key==='Escape'&&active&&!e.repeat&&!e.defaultPrevented)hide(active,false)
    }
    window.addEventListener('keydown',escape)
    return ()=>window.removeEventListener('keydown',escape)
  },[active,hide])
  return <div id="desktop" aria-label="Kelly’s desktop">
    <div className="screen">
      <Wallpaper night={night}/>
      <div className="shooting-star" aria-hidden="true"/>
      <div className="os-menu">
        <button className="os-brand" onClick={()=>go('desktop')}><img src="/images/logo.png" alt=""/>KellyOS</button>
        {Object.keys(positions).length>0&&<button className="arrange" onClick={()=>setPositions({})} title="Reset icon positions" aria-label="Reset icon positions">⊞</button>}
        <button className="wall-switch" onClick={()=>setNight(!night)} aria-label="Change wallpaper" title="Change wallpaper">{night?'☀':'☾'}</button>
        {tune&&<div className="now-tune">
          <button title={'Open Music · '+tune.title} aria-label={'Open Music · '+tune.title} onClick={()=>go('music')}>♫ <span>{tune.title}</span></button>
          <button title={controlLabel} aria-label={controlLabel+' '+tune.title} onClick={()=>controls.current.toggle()}>{tune.playing?'Ⅱ':'▶'}</button>
        </div>}
        <Clock/>
        <button className="leave" onClick={()=>go('home')}>↖ Home</button>
      </div>
      <div className="workspace">
        <Shortcuts apps={apps} go={go} positions={positions} setPositions={setPositions}/>
      </div>
      {note&&!active&&<aside className="sticky-note">
        <button aria-label="Dismiss welcome note" onClick={()=>setNote(false)}>×</button>
        <strong>Hi, I’m Kelly! <span>♥</span></strong>
        <p>Open an icon to explore my little corner of the web.</p>
        <button onClick={()=>go('work')}>See my projects ↗</button>
      </aside>}
      {offerMusic&&!musicOpen&&!active&&<aside className="radio-offer" aria-label="Music invitation">
        <strong>♫ Play some lo-fi?</strong>
        <div>
          <button onClick={startRadio} aria-label="Play lo-fi">▶ Play</button>
          <button onClick={dismissMusic}>Not now</button>
        </div>
      </aside>}
      <DesktopCat active={active} night={night} tune={tune} reaction={reaction}/>
      <div className="workspace windows">
        {apps.map(app=><Window key={app.id} app={app} order={stack.indexOf(app.id)}
          contentProps={app.id==='music'?{setTune,controls}:app.id==='games'?{reactToGame}:undefined} front={active===app.id} minimized={minimized.includes(app.id)} focus={focus} hide={hide}/>)}
      </div>
      <nav className="dock" aria-label="Desktop apps">
        {apps.map(({id,title})=>{
          const status=minimized.includes(id)?'minimized':stack.includes(id)?'open':'closed'
          const label=status==='minimized'?title+' · Restore':title
          return <button key={id} data-label={label} data-launch={id} data-status={status}
            aria-label={title} aria-pressed={active===id} aria-description={status}
            onClick={()=>active===id?hide(id,true):go(id)}>
            <PixelIcon name={id}/><small>{id==='about'?'About':title}</small>
          </button>
        })}
        <span/>
        {socials.slice(0,2).map(s=><a key={s.label} data-label={s.label} aria-label={s.label} href={s.href} target="_blank" rel="noreferrer">
          <i className={s.icon}/><small>{s.label}</small>
        </a>)}
        <button className="dock-note" aria-label="Toggle welcome note" data-label="Welcome note" onClick={()=>{setNote(active?true:!note);go('desktop')}}>✦<small>Note</small></button>
      </nav>
    </div>
  </div>
}
