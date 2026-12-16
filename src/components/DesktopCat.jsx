import useChase from './useChase'
import './chase.css'
import {useCallback,useEffect,useRef,useState} from 'react'

function Wand(){
  return <svg aria-hidden="true" viewBox="0 0 48 48">
    <path className="cord" d="M13 28Q19 18 13 6" fill="none" stroke="#fff1d0" strokeWidth="1.5"/>
    <path d="M13 6L43 36" stroke="#332149" strokeWidth="6"/>
    <path d="M13 6L43 36" stroke="#e2bbff" strokeWidth="3"/>
    <g className="lure"><g className="feathers">
    <path d="M12 28Q-2 31 5 46L16 36Z" fill="#ff76ad"/>
    <path d="M12 28Q25 30 21 44L12 36Z" fill="#94ffe3"/>
    <circle cx="13" cy="28" r="4" fill="#ffdc74"/>
    </g></g>
  </svg>
}

function CuddlingCat({tune}){
  return <svg className="cuddling" viewBox="0 0 32 24" shapeRendering="crispEdges" aria-hidden="true">
    <path className="snooze" fill="#ffe7a4" d="M7 4h4v1h-1v1H9v1h2v1H7V7h1V6h1V5H7zM13 -3h6v2h-1v1h-1v1h-1v1h3v2h-6V2h1V1h1V0h1v-1h-3z"/>
    <g className="breathing">
    <g className="roll">
      <path className="plume" fill="#e3c5ff" d="M23 18h7v-2h3v-5h3v6h-2v2h-3v2h-8z"/>
      <path fill="#c89ce9" d="M6 13h18v-2h3v2h2v7h-3v2H9v-2H6z"/>
      <path fill="#ffe6ea" d="M8 13h15v2h2v4H12v-1H8z"/>
      <path className="kick far" fill="#cfa6ec" d="M22 16v-5h-3V6h-4V3h7v5h4v8z"/>
      <g className="nibble">
        <path fill="#ffe8ec" d="M4 3h2v1h2v2h2V5h4v1h2V4h2V3h2v5h1v6h-2v2H5v-2H3V8h1z"/>
        <path fill="#fb8db2" d="M5 5h1v1h1v1H5zm14 0h-1v1h-1v1h2zM4 12h3v1H4zm12 0h3v1h-3z"/>
        <path fill="#291638" d={faces.nap}/>
        {tune&&<Headphones/>}
      </g>
      <g className="gripped-toy">
        <path stroke="#ffe4c2" fill="none" d="M14 12Q13 2 3 2"/>
        <path stroke="#e6bcff" strokeWidth="2" d="M3 2L-10 11"/>
        <path fill="#ff77ad" d="M13 11h5v2h4v3h-6v-2h-3z"/>
        <path fill="#94ffe3" d="M13 11V9h5V7h4v4h-4v1z"/>
        <path fill="#ffe28c" d="M12 10h3v3h-3z"/>
      </g>
      <path fill="#fff4ed" d="M10 16h2v-4h4v5h-2v2h-4z"/>
      <g className="kick">
        <path fill="#edcfff" d="M22 19v-5h-2v-4h-3V6h6v3h2v4h2v5z"/>
        <path fill="#ff98bd" d="M18 7h2v2h-2z"/>
      </g>
    </g></g>
  </svg>
}

function RunningCat({tune}){
  return <svg className="runner" viewBox="0 0 32 24" shapeRendering="crispEdges" aria-hidden="true">
    <g className="stride-body">
      <path className="plume" fill="#dfbaff" d="M23 15h5v-3h2V8h3V5h4v3h-2v3h-2v4h-2v2h-3v1h-5z"/>
      <path className="leg back far" fill="#ac80cd" d="M19 15h4v8h-6v-2h2z"/>
      <path className="leg front far" fill="#d4acdb" d="M12 15h4v8h-6v-2h2z"/>
      <path fill="#d6aaf3" d="M8 12h9v-2h8v2h2v2h1v5h-3v1H9z"/>
      <path fill="#ffdeeb" d="M8 15h8v2h4v3H8z"/>
      <path className="leg back" fill="#e8c7ff" d="M21 14h5v6h-1v3h-6v-2h2z"/>
      <path className="leg front" fill="#fff0e9" d="M8 15h4v8H6v-2h2z"/>
      <g className="hunter">
        <path fill="#ffe8ec" d="M4 3h2v1h2v2h2V5h4v1h2V4h2V3h2v5h1v6h-2v2H5v-2H3V8h1z"/>
        <path fill="#fb8db2" d="M5 5h1v1h1v1H5zm14 0h-1v1h-1v1h2zM4 12h3v1H4zm11 0h3v1h-3z"/>
        <g className="tracking-eyes">
          <path fill="#271838" d="M5 8h3v4H5zm8 0h3v4h-3z"/>
          <path fill="white" d="M5 8h1v1H5zm8 0h1v1h-1z"/>
        </g>
        <path fill="#56304a" d="M9 12h2v1H9z"/>
        {tune&&<Headphones/>}
      </g>
    </g>
    <path className="caught" fill="#ff96ba" d="M5 0h2v1h1V0h2v3H9v1H8v1H7V4H6V3H5z"/>
    <path className="missed" fill="#ffe89a" d="M5 -6h2v5H5zm0 6h2v2H5zm4-5h2v4H9zm0 5h2v2H9z"/>
  </svg>
}

function Headphones(){
  return <g>
        <path fill="#301e52" d="M2 10V5h2V2h4V0h8v2h4v3h2v5h-2V6h-2V4h-3V3H9v1H6v2H4v4z"/>
        <path fill="#d3adff" d="M3 9V5h2V3h3V1h8v2h3v2h2v4h-1V6h-2V4h-3V2H9v2H6v2H4v3z"/>
        <path fill="#271b47" d="M1 8h5v7H1zm17 0h5v7h-5z"/>
        <path fill="#b093ff" d="M0 9h4v5H0zm20 0h4v5h-4z"/>
        <path fill="#ff94bb" d="M1 9h2v4H1zm20 0h2v4h-2z"/>
        <path fill="#fff6cd" d="M1 9h1v2H1zm20 0h1v2h-1z"/>
      </g>
}

const faces={
  idle:'M7 9h2v3H7zm8 0h2v3h-2zm-4 3h2v1h-2z',
  nap:'M6 11h4v1H6zm8 0h4v1h-4zm-3 1h2v1h-2z',
  cheer:'M6 10h1v1h2v-1h1v1H9v1H7v-1H6zm8 0h1v1h2v-1h1v1h-1v1h-2v-1h-1zm-3 2h2v1h-2z',
  oops:'M6 9h1v1h2v1H6zm12 0h-1v1h-2v1h3zm-7 3h2v2h-2z'
}
const responses={
  idle:['♥','purrr…'],nap:['mrrp?','zzz…'],cheer:['GG!','★'],oops:['retry?','♥'],
  games:['+1','meow!'],work:['hmm…','nice!'],service:['tap tap','</>'],
  contact:['hello ♥','mail!'],about:['hi!','♥'],music:['♫','♪ ♪']
}

export default function DesktopCat({active,night,tune,reaction}){
  const [pets,setPets]=useState(0)
  const [purring,purr]=useState(false)
  const [origin,setOrigin]=useState(null)
  const cat=useRef(null),wand=useRef(null)
  const playing=!!origin&&!active
  const stopPlay=useCallback(()=>setOrigin(null),[])
  useEffect(()=>{if(active)stopPlay()},[active,stopPlay])
  useChase(cat,wand,active?null:origin,stopPlay)
  function toggleWand(e){
    if(playing)return stopPlay()
    const r=e.currentTarget.getBoundingClientRect()
    setOrigin(e.detail?{x:e.clientX,y:e.clientY}:{x:r.left+r.width/2,y:r.top+r.height/2})
  }
  function petCat(){
    setPets(n=>n+1)
    purr(true)
  }
  useEffect(()=>{
    if(!purring)return
    const timer=setTimeout(()=>purr(false),1450)
    return ()=>clearTimeout(timer)
  },[pets,purring])
  const happy=purring&&!playing
  const mood=active==='games'?reaction?.mood||'games':
    active&&active!=='music'?active:tune?.audible?'music':night||tune?'nap':'idle'
  return <>
  <button ref={cat} className={'pixel-cat'+(tune?.audible?' listening':'')} data-playing={playing||undefined} data-mood={playing?'cheer':mood} style={{'--beat':60/(tune?.bpm||74)+'s'}} aria-label="Pet the desktop cat" onClick={petCat}>
    {pets>0&&(active||pets%3!==0)&&<span key={pets}>{(responses[mood]||responses.idle)[(pets-1)%2]}</span>}
    {mood==='nap'&&!happy&&<i className="cat-zzz" aria-hidden="true">z Z</i>}
    {mood==='cheer'&&<i className="cat-stars" aria-hidden="true">✦ ★ ✦</i>}
    {tune?.audible&&<div className="cat-notes" aria-hidden="true"><i>♪</i><i>♫</i><i>♪</i></div>}
    <RunningCat tune={tune}/>
    <CuddlingCat tune={tune}/>
    <svg className="sitting" data-purr={happy||undefined} viewBox="0 0 32 24" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#171233" d="M2 22h28v2H2z"/>
      <path className="tail" fill="#e3c5ff" d="M20 20h6v-2h2v-5h-2v-2h4v2h1v6h-2v2h-2v1h-7z"/>
      <path fill="#c89ce9" d="M8 12h12v2h2v2h2v6H7V12z"/>
      <path fill="#ffe8ec" d={active==='about'?'M8 13h8v7h2v2h-4v-3H8z':'M8 13h8v7h2v2h-4v-3h-3v3H7v-2h1z'}/>
      <g className="cat-head">
      <path fill="#ffe8ec" d="M4 3h2v1h2v2h2V5h4v1h2V4h2V3h2v5h1v6h-2v2H5v-2H3V8h1z"/>
      <path fill="#fb8db2" d="M5 5h1v1h1v1H5zm14 0h-1v1h-1v1h2zM5 12h3v1H5zm11 0h3v1h-3z"/>
      <path fill="#271838" d={happy?faces.nap:faces[mood]||faces.idle}/>
      {mood==='work'&&<path fill="#432f67" fillRule="evenodd" d="M5 8h6v5H5zm1 1v3h4V9zm7-1h6v5h-6zm1 1v3h4V9zm-3 0h2v1h-2z"/>}
      {tune&&<Headphones/>}
      </g>
      {happy&&!active&&<g key={pets} className="biscuits">
        <path fill="#fff4f0" d="M6 17h5v5H5v-3h1z"/>
        <path fill="#fff4f0" d="M14 17h4v2h1v3h-5z"/>
        {pets%3===0&&<g className="love">
          {[-1,0,1].map(i=><path key={i} style={{'--drift':i*10+'px'}} fill={i?'#ffa6cf':'#ff568e'} d="M10 1h2v1h1V1h2v3h-1v1h-1v1h-1V5h-1V4h-1z"/>)}
        </g>}
      </g>}
      {active==='games'&&<g>
        <path fill="#3f3064" d="M5 17h13v1h1v5h-4v-2H8v2H4v-5h1z"/>
        <path fill="#87fbe1" d="M7 18h1v1h1v1H8v1H7v-1H6v-1h1z"/>
        <path fill="#fe86aa" d="M14 19h1v1h-1zm2-1h1v1h-1z"/>
      </g>}
      {active==='service'&&<g>
        <path fill="#47285f" d="M3 15h15v7H3z"/>
        <path fill="#8f7ae0" d="M4 16h13v6H4z"/>
        <path fill="#a1ffe6" d="M9 18h3v2H9zm-7 4h18v1H2z"/>
      </g>}
      {active==='contact'&&<g>
        <path fill="#fb86ac" d="M6 16h12v7H6z"/>
        <path fill="#ffe3e6" d="M6 16h12v1h-2v1h-2v1h-4v-1H8v-1H6z"/>
        <path fill="#d84b84" d="M10 18h1v1h1v-1h1v2h-1v1h-1v-1h-1z"/>
      </g>}
      {active==='about'&&<g className="cat-paw">
        <path fill="#d79bc8" d="M7 16h5v6H6v-5h1z"/>
        <path fill="#fff0f1" d="M8 15h3v6H7v-4h1z"/>
        <path fill="#ff92b5" d="M8 18h2v1H8zm-1 2h1v1H7zm3 0h1v1h-1z"/>
      </g>}
    </svg>
  </button>
  {!active&&pets>0&&<button className="wand-toggle" title={playing?'Put wand away':'Play with the cat'} aria-label={playing?'Put wand away':'Play with the cat'} onClick={toggleWand}>
    {playing?'Done ×':<Wand/>}
  </button>}
  {playing&&<div className="cat-wand" ref={wand} style={{translate:origin.x+'px '+origin.y+'px'}}><Wand/></div>}
  </>
}
