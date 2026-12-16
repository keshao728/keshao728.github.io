import {useState} from 'react'
import {skills} from '../data/content'
import ObjectView from './ObjectView'

const groups=[
  ['Frontend','I build responsive interfaces, from a tenant’s first login to dashboards for managing properties.',['SolidJS','React','Three.js','TypeScript','JavaScript','SolidStart','Astro','Redux','jQuery']],
  ['Design','I take a flow from the first wireframe to the last loading, error and empty state.',['Figma','UI/UX','Tailwind CSS','HTML','CSS','Responsive design']],
  ['Backend','I connect product interfaces to the services that handle the data behind them.',['Python','Flask','Express','SQLAlchemy','Sequelize']],
  ['Data & tools','I work with relational data and keep development environments consistent.',['Postgres','MySQL','SQLite','Docker']],
]
const icons={
  ...Object.fromEntries(skills.map(s=>[s.name,s.icon])),
  JavaScript:'fa-brands fa-square-js',TypeScript:'devicon-typescript-plain',
  Figma:'fa-brands fa-figma','Three.js':'fa-solid fa-cube','UI/UX':'fa-solid fa-pen-ruler',
  'Tailwind CSS':'fa-solid fa-wind','Responsive design':'fa-solid fa-mobile-screen',
  SolidJS:'fa-solid fa-layer-group',SolidStart:'fa-solid fa-bolt',Astro:'fa-solid fa-rocket'
}
const categories=['code','pen-nib','server','database']

export default function Skills(){
  const [active,set]=useState(0)
  const [title,description,tools]=groups[active]
  return <section id="service" className="toolkit">
    <aside>
      <div className="app-caption">Categories</div>
      <nav aria-label="Skill categories">{groups.map(([name,,items],i)=>
        <button key={name} aria-pressed={active===i} onClick={()=>set(i)}>
          <i aria-hidden="true" className={'fa-solid fa-'+categories[i]}/>{name}<small>{items.length}</small>
        </button>)}</nav>
      <ObjectView kind="keys" value={active} action={()=>set((active+1)%groups.length)}
        label="Show next skill category" hint="Switch category"/>
    </aside>
    <div className="toolkit-detail" aria-live="polite">
      <div className="app-caption">Toolkit / {String(active+1).padStart(2,'0')}</div>
      <h2>{title}</h2>
      <p>{description}</p>
      <ul>{tools.map(tool=><li key={tool}>
        <i aria-hidden="true" className={icons[tool]||'fa-solid fa-code'}/>{tool}
      </li>)}</ul>
    </div>
  </section>
}
