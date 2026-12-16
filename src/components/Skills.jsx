import {useState} from 'react'
import ObjectView from './ObjectView'

const groups=[
  ['Frontend','I build responsive interfaces, from a tenant’s first login to dashboards for managing properties.',['SolidJS','React','Three.js','TypeScript','JavaScript','SolidStart','Astro','Redux','jQuery']],
  ['Design','I take a flow from the first wireframe to the last loading, error and empty state.',['Figma','UI/UX','Tailwind CSS','HTML','CSS','Responsive design']],
  ['Backend','I connect product interfaces to the services that handle the data behind them.',['Python','Flask','Express','SQLAlchemy','Sequelize']],
  ['Data & tools','I work with relational data and keep development environments consistent.',['Postgres','MySQL','SQLite','Docker']],
]
export default function Skills(){
  const [active,set]=useState(0)
  const [,description,tools]=groups[active]
  return <section id="service" className="chapter">
    <div className="orbit-wrap spread">
      <div className="story">
        <p className="kicker">02 / Skills</p>
        <h2>My toolkit<span>.</span></h2>
        <div className="filters">{groups.map(([name],i)=>
          <button key={name} aria-pressed={active===i} onClick={()=>set(i)}>{name}</button>)}</div>
        <div aria-live="polite" className="tool-list">
          <p>{description}</p>
          <ul>{tools.map(tool=><li key={tool}>{tool}</li>)}</ul>
        </div>
      </div>
      <ObjectView kind="keys" value={active} action={()=>set((active+1)%groups.length)}
        label="Show next skill category" hint="Tap to switch"/>
    </div>
  </section>
}
