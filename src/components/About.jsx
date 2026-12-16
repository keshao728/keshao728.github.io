import {useState} from 'react'
import ObjectView from './ObjectView'
import {profile} from '../data/content'

export default function About(){
  const [back,flip]=useState(false)
  return <section id="about" className="chapter">
    <div className="orbit-wrap spread">
      <ObjectView kind="badge" value={Number(back)} action={()=>flip(!back)}
        label="Flip Kelly’s ID badge" hint={back?'Show photo':'Flip my badge'}/>
      <div className="story">
        <p className="kicker">01 / About me</p>
        <h2>Hi, I’m Kelly<span>.</span></h2>
        <p>I design interfaces and write the code behind them. For over three years at <a href="https://www.magicdoor.com/">MagicDoor ↗</a>, I’ve built tools for the people who manage homes and the people who live in them.</p>
        <p>I love working through the small moments. What should someone see before they add their first property? How can we make paying rent feel simple on a phone?</p>
        <dl className="numbers">{profile.stats.slice(0,3).map(stat=>
          <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}{stat.suffix}</dd></div>)}</dl>
        <nav className="about-links" aria-label="More about Kelly"><a href="#work">Projects →</a><a href="#service">Skills →</a><a href="#contact">Say hello →</a></nav>
      </div>
    </div>
  </section>
}
