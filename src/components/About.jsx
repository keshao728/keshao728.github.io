import {useRef,useState} from 'react'
import ExternalLink from './ExternalLink'
import ObjectView from './ObjectView'
import PixelIcon from './PixelIcon'
import {profile,socials} from '../data/content'

export default function About(){
  const [back,flip]=useState(false)
  const bio=useRef(null)
  function readBio(){
    const panel=bio.current.closest('.window-body')
    const offset=bio.current.getBoundingClientRect().top-panel.getBoundingClientRect().top
    panel.scrollBy({top:offset,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
  return <section id="about" className="profile-app">
    <aside className="id-panel" data-back={back||undefined}>
      <ObjectView kind="badge" value={Number(back)} action={()=>flip(!back)}
        label="Flip Kelly’s ID badge" hint={back?'Show photo':'Flip my badge'}/>
      <nav aria-label="About links">{socials.slice(0,2).map(item=>
        <a key={item.label} href={item.href} target="_blank" rel="noreferrer">
          <i aria-hidden="true" className={item.icon}/> {item.label}
        </a>)}
        <button className="read-bio" onClick={readBio}>Read bio ↓</button>
      </nav>
    </aside>
    <div className="profile-content" ref={bio}>
      <div className="app-caption">User profile</div>
      <h2>{profile.name}</h2>
      <div className="user-role">{profile.tagline}</div>
      <p>{profile.about.intro}</p>
      <p>I joined <ExternalLink href="https://www.magicdoor.com/">MagicDoor</ExternalLink> {profile.about.work}</p>
      <p>{profile.about.personal}</p>
      <dl className="user-stats">{profile.stats.slice(0,3).map(stat=>
        <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}{stat.suffix}</dd></div>)}</dl>
      <nav className="profile-links" aria-label="More about Kelly">
        {[['work','Projects'],['service','Skills'],['contact','Contact']].map(([id,name])=>
          <a key={id} href={'#'+id}><PixelIcon name={id}/>{name}</a>)}
      </nav>
    </div>
  </section>
}
