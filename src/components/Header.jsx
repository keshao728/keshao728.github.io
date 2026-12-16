import Computer from './Computer'
import { profile, socials } from '../data/content'
import './orbit.css'

export default function Header(){
  return <header id="home">
    <div className="sky" aria-hidden="true">
      {Array.from({length:112},(_,i)=><i key={i} style={{
        left: (i*61.803)%100+'%', top: (i*i*13.73+7)%100+'%',
        opacity:.18+(i%6)*.11, animationDelay:-i*.67+'s'
      }}/>)}
    </div>
    <div className="floor"/>
    <div className="orbit-wrap intro">
      <div className="copy">
        <p className="greeting"><span aria-hidden="true">✦</span> Hello, I’m</p>
        <h1>{profile.name}<span>.</span></h1>
        <p className="role">Frontend Engineer <span>&amp;</span> UI/UX Designer</p>
        <div className="actions">
          <a href="#work">View my work <span>↓</span></a>
          <a href="#contact">Get in touch <span>↗</span></a>
        </div>
      </div>
      <div className="stage">
        <Computer/>
        <span className="hint" aria-hidden="true">
          <svg width="46" height="32" viewBox="0 0 46 32" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M44 29Q11 33 5 3m-3 11L5 3l10 6"/></svg>
          Click me!
        </span>
      </div>
    </div>
    <div className="orbit-wrap hero-bottom">
      <div>{socials.map(s=><a key={s.label} href={s.href} aria-label={s.label} target="_blank" rel="noreferrer"><i className={s.icon}/></a>)}
      <a href={'mailto:'+profile.email} aria-label="Email"><i className="fa-regular fa-envelope"/></a></div>
      <a href="#desktop" className="scroll-link"><span>↓</span> Scroll to explore</a>
    </div>
  </header>
}
