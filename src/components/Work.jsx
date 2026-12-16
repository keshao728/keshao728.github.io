import {useState,useEffect,useRef} from 'react'
import ObjectView from './ObjectView'
import {recentWork} from '../data/content'
import './work.css'

function label(project){
  return project.title.replace(/^MagicDoor (?:- )?/,'')
}

export default function Work({front}){
  const [index,setIndex]=useState(0)
  const [preview,setPreview]=useState(false)
  const expand=useRef(null)
  const back=useRef(null)
  useEffect(()=>{
    if(preview)back.current?.focus({preventScroll:true})
  },[preview])
  const behindPreview=preview?'':undefined
  function closePreview(){
    setPreview(false)
    requestAnimationFrame(()=>expand.current?.focus({preventScroll:true}))
  }
  const project=recentWork[index]
  const showImage=Boolean(project.image)
  function choose(i){
    setPreview(false)
    setIndex((i+recentWork.length)%recentWork.length)
  }
  useEffect(()=>{
    if(!front||!preview)return
    function escape(e){
      if(e.key==='Escape'){
        e.preventDefault()
        closePreview()
      }
    }
    window.addEventListener('keydown',escape,true)
    return ()=>window.removeEventListener('keydown',escape,true)
  },[front,preview])
  return <section id="work" className="explorer" aria-label="Project browser">
    <div className="file-toolbar" inert={behindPreview}>
      <button onClick={()=>choose(index-1)} aria-label="Previous project">←</button>
      <button onClick={()=>choose(index+1)} aria-label="Next project">→</button>
      <span>Projects / {label(project)}</span>
      <select aria-label="Choose a project" value={index} onChange={e=>choose(Number(e.target.value))}>
        {recentWork.map((item,i)=><option key={item.title} value={i}>{label(item)}</option>)}
      </select>
      <small>{index+1} / {recentWork.length}</small>
    </div>
    <nav inert={behindPreview} aria-label="Project files" className="file-list">
      {recentWork.map((item,i)=><div key={item.title}>
        {(i===0||i===6)&&<h3>{i===0?'MagicDoor':'Independent work'}</h3>}
        <button aria-pressed={index===i} onClick={()=>choose(i)}>
          <i aria-hidden="true" className={item.placeholderIcon||'fa-solid fa-globe'}/>{label(item)}
        </button>
      </div>)}
    </nav>
    <div className="file-detail" inert={behindPreview}>
      <div className="file-art">
        <div hidden={showImage}>
          <ObjectView kind="disk" value={{index,title:project.title}} action={()=>choose(index+1)}
            label="Load next project" hint="Swap disk"/>
        </div>
        {showImage&&<button ref={expand} className="file-image" onClick={()=>setPreview(true)} aria-label="Expand preview">
          <img src={project.image} alt={project.title}/>
          <span>Expand ⤢</span>
        </button>}
      </div>
      <article aria-live="polite">
        <h2>{project.title.replace(' - ',' · ')}</h2>
        <p>{project.description}</p>
        <ul>{project.tools.split(', ').map(tool=><li key={tool}>{tool}</li>)}</ul>
        {project.links?.map(link=><a key={link.href} href={link.href} target="_blank" rel="noreferrer">Visit site ↗</a>)}
      </article>
    </div>
    {preview&&showImage&&<div className="file-preview">
      <button ref={back} onClick={closePreview}>← Back to project</button>
      <img src={project.image} alt={project.title}/>
    </div>}
  </section>
}
