import {useState} from 'react'
import ObjectView from './ObjectView'
import PixelIcon from './PixelIcon'
import {profile,socials} from '../data/content'

function MagicDoorLink(){
  const [visible,show]=useState(false)
  function reveal(e){
    const link=e.currentTarget
    const bounds=link.closest('.window-body').getBoundingClientRect()
    const r=link.getBoundingClientRect()
    const center=r.left+r.width/2
    const shift=Math.max(bounds.left+90-center,Math.min(0,bounds.right-90-center))
    link.style.setProperty('--shift',shift+'px')
    show(true)
  }
  return <a className="company-link" href="https://www.magicdoor.com/" target="_blank" rel="noopener noreferrer"
    aria-label="MagicDoor" aria-describedby="company-tip" onFocus={reveal} onBlur={()=>show(false)}
    onMouseEnter={reveal} onMouseLeave={()=>show(false)}
    onKeyDown={e=>{
      if(e.key==='Escape'&&visible){e.preventDefault();show(false)}
    }}>
    MagicDoor <span aria-hidden="true">↗</span>
    <span role="tooltip" id="company-tip" data-visible={visible}>Opens in a new tab</span>
  </a>
}

export default function About(){
  const [back,flip]=useState(false)
  return <section id="about" className="profile-app">
    <aside className="id-panel">
      <ObjectView kind="badge" value={Number(back)} action={()=>flip(!back)}
        label="Flip Kelly’s ID badge" hint={back?'Show photo':'Flip my badge'}/>
      <nav aria-label="Social profiles">{socials.slice(0,2).map(item=>
        <a key={item.label} href={item.href} target="_blank" rel="noreferrer">
          <i aria-hidden="true" className={item.icon}/> {item.label}
        </a>)}</nav>
    </aside>
    <div className="profile-content">
      <div className="app-caption">User profile</div>
      <h2>{profile.name}</h2>
      <div className="user-role">{profile.tagline}</div>
      <p>Hi, I’m Kelly! I design interfaces and write the code behind them. At <MagicDoorLink/>, I build tools for property managers and the people who live in the homes they manage.</p>
      <p>I love working through the small moments. What should someone see before they add their first property? How can we make paying rent feel simple on a phone?</p>
      <dl className="user-stats">{profile.stats.slice(0,3).map(stat=>
        <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}{stat.suffix}</dd></div>)}</dl>
      <nav className="profile-links" aria-label="More about Kelly">
        {[['work','Projects'],['service','Skills'],['contact','Contact']].map(([id,name])=>
          <a key={id} href={'#'+id}><PixelIcon name={id}/>{name}</a>)}
      </nav>
    </div>
  </section>
}
