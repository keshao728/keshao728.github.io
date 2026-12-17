import {useState,useEffect,useLayoutEffect,useRef} from 'react'
import ExternalLink from './ExternalLink'
import ObjectView from './ObjectView'
import {recentWork} from '../data/content'
import './work.css'

function label(project){
  return project.title.replace(/^MagicDoor (?:- )?/,'')
}

export default function Work({front}){
  const [index,setIndex]=useState(0)
  const [query,search]=useState('')
  const detail=useRef(null)
  const matches=recentWork.map((item,i)=>i).filter(i=>{
    const item=recentWork[i]
    return (item.title+' '+item.tools).toLowerCase().includes(query.trim().toLowerCase())
  })
  const current=matches.includes(index)?index:matches[0]??index
  const cursor=matches.indexOf(current)
  useLayoutEffect(()=>{if(detail.current)detail.current.scrollTop=0},[current])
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
  const project=recentWork[current]
  const showImage=Boolean(project.image)
  function choose(i){
    setPreview(false)
    if(matches.length)setIndex(matches[(i+matches.length)%matches.length])
  }
  function navigation(mobile){
    return [-1,1].map(step=><button key={step} disabled={matches.length<2} onClick={()=>choose(cursor+step)}
      aria-label={step<0?'Previous project':'Next project'}>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path transform={step<0?'rotate(180 10 10)':undefined} d="M3 10h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      {mobile&&(step<0?'Previous':'Next')}
    </button>)
  }
  const swipe=useRef(null)
  const swiped=useRef(false)
  function startSwipe(e){
    swiped.current=false
    swipe.current=e.isPrimary&&e.pointerType==='touch'&&!e.target.closest('a,.expand-project')
      ?{id:e.pointerId,x:e.clientX,y:e.clientY}:null
  }
  function endSwipe(e){
    const start=swipe.current
    swipe.current=null
    if(!start||start.id!==e.pointerId||matches.length<2)return
    const dx=e.clientX-start.x,dy=e.clientY-start.y
    if(Math.abs(dx)<44||Math.abs(dx)<1.5*Math.abs(dy))return
    swiped.current=true
    choose(cursor+(dx<0?1:-1))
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
      {navigation(false)}
      <span>Projects{matches.length?' / '+label(project):''}</span>
      <select disabled={!matches.length} aria-label="Choose a project" value={cursor} onChange={e=>choose(Number(e.target.value))}>
        {matches.map((id,i)=><option key={id} value={i}>{label(recentWork[id])}</option>)}
      </select>
      <label className="file-search"><i aria-hidden="true" className="fa-solid fa-magnifying-glass"/>
        <input type="search" aria-label="Search projects and tools" placeholder="Search" value={query}
          onKeyDown={e=>{if(e.key==='Escape'&&query){e.preventDefault();search('')}}}
          onChange={e=>search(e.target.value)}/>
      </label>
      <small>{cursor+1} / {matches.length}</small>
    </div>
    <nav inert={behindPreview} aria-label="Project files" className="file-list">
      {matches.map((id,i)=>{
        const item=recentWork[id]
        const group=item.title.startsWith('MagicDoor')?'MagicDoor':'Independent work'
        const first=i===0||recentWork[matches[i-1]].title.startsWith('MagicDoor')!==item.title.startsWith('MagicDoor')
        return <div key={item.title}>
          {first&&<h3>{group}</h3>}
          <button aria-pressed={current===id} onClick={()=>choose(i)}>
            <i aria-hidden="true" className={item.placeholderIcon||'fa-solid fa-globe'}/>{label(item)}
          </button>
        </div>
      })}
    </nav>
    {!matches.length&&<div className="file-empty"><p role="status">No matching projects</p>
      <button onClick={()=>search('')}>Clear search</button>
    </div>}
    <div ref={detail} className="file-detail" onPointerDown={startSwipe} onPointerUp={endSwipe} onPointerCancel={()=>swipe.current=null}
      onClickCapture={e=>{if(swiped.current&&e.detail){e.preventDefault();e.stopPropagation()}}}
      hidden={!matches.length} inert={behindPreview}>
      <div className="file-art">
        <div hidden={showImage}>
          <ObjectView kind="disk" value={{index:current,title:project.title}} action={matches.length>1?()=>choose(cursor+1):undefined}
            label={matches.length>1?"Load next project":project.title} hint={matches.length>1?'Next project':''}/>
        </div>
        {showImage&&<button className="file-image" onClick={()=>choose(cursor+1)} disabled={matches.length<2} aria-label={matches.length>1?"Load next project":project.title}>
          <img src={project.image} alt={project.title}/>
          {matches.length>1&&<span>Next project →</span>}
        </button>}
      </div>
      <article aria-live="polite">
        {showImage&&<button type="button" ref={expand} className="expand-project" onClick={()=>setPreview(true)} aria-label="Expand preview">⤢ Expand</button>}
        <h2>{project.title.replace(' - ',' · ')}</h2>
        <p>{project.description}</p>
        <ul>{project.tools.split(', ').map(tool=><li key={tool}>{tool}</li>)}</ul>
        {project.links?.map(link=><ExternalLink key={link.href} href={link.href}>Visit site</ExternalLink>)}
      </article>
    </div>
    {matches.length>0&&<nav aria-label="Project navigation" className="project-nav" inert={behindPreview}>
      {navigation(true)}
      <small>{cursor+1} / {matches.length}</small>
    </nav>}
    {preview&&showImage&&<div className="file-preview">
      <button ref={back} onClick={closePreview}>← Back to project</button>
      <img src={project.image} alt={project.title}/>
    </div>}
  </section>
}
