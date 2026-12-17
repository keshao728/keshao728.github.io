import {useIdleCat} from './useCatActivity'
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

function PawTrail(){
  return <div className="paw-trail" aria-hidden="true">
    {[0,1,2,3].map(i=><svg key={i} viewBox="0 0 14 13" shapeRendering="crispEdges">
      <path fill="currentColor" d="M1 4h2v3H1zM4 1h2v3H4zm4 0h2v3H8zm3 3h2v3h-2zM5 6h4v2h2v4H8v-1H6v1H3V8h2z"/>
    </svg>)}
  </div>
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
        <CatHead/>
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
        <CatHead/>
        <g className="tracking-eyes">
          <path fill="#271838" d="M5 8h3v4H5zm8 0h3v4h-3z"/>
          <path fill="white" d="M5 8h1v1H5zm8 0h1v1h-1z"/>
        </g>
        <path fill="#56304a" d="M9 12h2v1H9z"/>
        <g className="cat-yawn">
          <path fill="#ffe8ec" d="M7 13h6v4h-1v1H8v-1H7z"/>
          <path fill="#693553" d="M8 13h4v3h-1v1H9v-1H8z"/>
          <path fill="#ff96b5" d="M9 15h2v2H9z"/>
        </g>
        <g className="carried-wand">
          <path stroke="#ffe0b7" strokeWidth="1" fill="none" d="M10 13Q6 12 3 17"/>
          <path stroke="#805bac" strokeWidth="2.5" d="M3 17L-7 23"/>
          <path stroke="#eccdff" d="M3 17L-7 23"/>
          <path fill="#ff81b7" d="M10 13h2v3h-2v2H7v-3h3z"/>
          <path fill="#94ffe3" d="M11 14h2v2h2v3h-3v-2h-1z"/>
        </g>
        {tune&&<Headphones/>}
      </g>
    </g>
    <path className="caught" fill="#ff96ba" d="M5 0h2v1h1V0h2v3H9v1H8v1H7V4H6V3H5z"/>
    <path className="missed" fill="#ffe89a" d="M5 -6h2v5H5zm0 6h2v2H5zm4-5h2v4H9zm0 5h2v2H9z"/>
  </svg>
}

function EarCup(){
  return <g className="earcup">
    <path fill="#271b47" d="M1 8h5v7H1z"/>
    <path fill="#b093ff" d="M0 9h4v5H0z"/>
    <path fill="#ff94bb" d="M1 9h2v4H1z"/>
    <path className="cup-light" fill="#fff6cd" d="M1 9h1v2H1z"/>
  </g>
}

function Headphones(){
  return <g className="headset">
    <path fill="#301e52" d="M2 10V5h2V2h4V0h8v2h4v3h2v5h-2V6h-2V4h-3V3H9v1H6v2H4v4z"/>
    <path fill="#d3adff" d="M3 9V5h2V3h3V1h8v2h3v2h2v4h-1V6h-2V4h-3V2H9v2H6v2H4v3z"/>
    <EarCup/>
    <g className="loose-cup"><g transform="translate(24 0) scale(-1 1)"><EarCup/></g></g>
  </g>
}

function CatHead(){
  return <>
    <path fill="#ffe8ec" d="M4 8h4V6h2V5h4v1h2v2h4v1h1v5h-2v2H5v-2H3V9h1z"/>
    <g className="ear-left">
      <path fill="#ffe8ec" d="M4 3h2v1h2v2h2v4H4z"/>
      <path fill="#fb8db2" d="M5 5h1v1h1v1H5z"/>
    </g>
    <g className="ear-right">
      <path fill="#ffe8ec" d="M20 3h-2v1h-2v2h-2v4h6z"/>
      <path fill="#fb8db2" d="M19 5h-1v1h-1v1h2z"/>
    </g>
    <path fill="#fb8db2" d="M5 12h3v1H5zm11 0h3v1h-3z"/>
  </>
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

// Look toward nearby movement, then relax even if the pointer stays put.
function useCuriosity(cat,awake){
  useEffect(()=>{
    if(!awake||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const pet=cat.current,screen=pet.parentElement
    let timer,frame,x,y
    function relax(){
      clearTimeout(timer)
      delete pet.dataset.curious
    }
    function look(){
      frame=0
      if(pet.dataset.pose)return
      const r=pet.getBoundingClientRect()
      const dx=(x-r.left)/r.width-.38,dy=(y-r.top)/r.width-.33
      const distance=Math.hypot(dx,dy)
      if(distance>3.1)return relax()
      const scale=1/Math.max(.55,distance)
      pet.style.setProperty('--peek-x',dx*scale*1.3+'px')
      pet.style.setProperty('--peek-y',dy*scale+'px')
      pet.style.setProperty('--peek-tilt',dx*scale*7+'deg')
      if(!pet.hasAttribute('data-curious'))pet.dataset.curious=''
      clearTimeout(timer)
      timer=setTimeout(relax,1650)
    }
    function follow(e){
      if(e.pointerType==='touch'||e.buttons)return
      x=e.clientX
      y=e.clientY
      if(!frame)frame=requestAnimationFrame(look)
    }
    screen.addEventListener('pointermove',follow)
    screen.addEventListener('pointerleave',relax)
    return ()=>{
      screen.removeEventListener('pointermove',follow)
      screen.removeEventListener('pointerleave',relax)
      cancelAnimationFrame(frame)
      relax()
    }
  },[cat,awake])
}

export default function DesktopCat({active,night,tune,reaction}){
  const [pets,setPets]=useState(0)
  const [purring,purr]=useState(false)
  const [origin,setOrigin]=useState(null)
  const cat=useRef(null),wand=useRef(null)
  const playing=!!origin&&!active
  const stopPlay=useCallback(()=>setOrigin(null),[])
  useEffect(()=>{if(active){stopPlay();purr(false)}},[active,stopPlay])
  useChase(cat,wand,active?null:origin,stopPlay)
  function toggleWand(e){
    if(playing)return stopPlay()
    purr(false)
    const r=e.currentTarget.getBoundingClientRect()
    setOrigin(e.detail?{x:e.clientX,y:e.clientY}:{x:r.left+r.width/2,y:r.top+r.height/2})
  }
  const [tickled,tickle]=useState(false)
  function petCat(e){
    const rect=e.currentTarget.getBoundingClientRect()
    tickle(!active&&!!e.detail&&e.clientX>rect.left+rect.width*.73)
    setPets(n=>n+1)
    purr(true)
  }
  useEffect(()=>{
    if(!purring)return
    const timer=setTimeout(()=>purr(false),2300)
    return ()=>clearTimeout(timer)
  },[pets,purring])
  const happy=purring&&!playing
  const startled=happy&&tickled&&!active
  const mood=active==='games'?reaction?.mood||'games':
    active&&active!=='music'?active:tune?.audible?'music':night||tune?'nap':'idle'
  const idle=useIdleCat(cat,!active&&!playing&&!happy,mood)
  const grooming=idle==='wash'||(happy&&!tickled&&!active&&pets%3===2)
  const affection=startled?'tickle':grooming?'wash':happy?'knead':undefined
  useCuriosity(cat,!playing&&!active&&!happy&&mood==='idle')
  return <>
  <button ref={cat} className={'pixel-cat'+(tune?.audible?' listening':'')} data-playing={playing||undefined} data-mood={playing?'cheer':mood} style={{'--beat':60/(tune?.bpm||74)+'s'}} aria-label="Pet the desktop cat" onClick={petCat}>
    {happy&&!grooming&&(startled||active||pets%3!==0)&&<span key={pets}>{startled?'mrrp?!':(responses[mood]||responses.idle)[(pets-1)%2]}</span>}
    {mood==='nap'&&!happy&&!idle&&<i className="cat-zzz" aria-hidden="true">z Z</i>}
    {mood==='cheer'&&<i className="cat-stars" aria-hidden="true">✦ ★ ✦</i>}
    {tune?.audible&&<div className="cat-notes" aria-hidden="true"><i>♪</i><i>♫</i><i>♪</i></div>}
    <RunningCat tune={tune}/>
    <CuddlingCat tune={tune}/>
    <svg className="sitting" data-app={active} data-idle={idle} data-purr={affection} viewBox="0 0 32 24" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#171233" d="M2 22h28v2H2z"/>
      <path className="tail" fill="#e3c5ff" d="M20 20h6v-2h2v-5h-2v-2h4v2h1v6h-2v2h-2v1h-7z"/>
      <path fill="#c89ce9" d="M8 12h12v2h2v2h2v6H7V12z"/>

      <path fill="#ffe8ec" d="M7 13h10v6H7z"/>
      <g className="shoulders">
        <g className="cat-head">
          <CatHead/>
          {grooming&&<path className="lick" fill="#ff83a6" d="M10 13h2v3h-2z"/>}
          <path className="rest-face" fill="#271838" d={startled?faces.idle:happy||grooming||idle==='stretch'?faces.nap:faces[mood]||faces.idle}/>
          {mood==='work'&&<path fill="#432f67" fillRule="evenodd" d="M5 8h6v5H5zm1 1v3h4V9zm7-1h6v5h-6zm1 1v3h4V9zm-3 0h2v1h-2z"/>}
          {mood==='work'&&<path className="lens-glint" fill="white" d="M6 9h1v2H6zm8 0h1v2h-1z"/>}
          {tune&&<Headphones/>}
          {active==='about'&&<g className="cat-bowtie">
            <path fill="#c54879" d="M8 15h2v1h4v-1h2v4h-2v-1h-4v1H8z"/>
            <path fill="#ff8cbb" d="M8 15h2v1h4v-1h2v3h-2v-1h-4v1H8z"/>
            <path fill="#ffdf88" d="M11 16h2v2h-2z"/>
          </g>}
        </g>
      </g>
      {(!active||['about','work','music'].includes(active))&&<g className={affection==='knead'&&!active?'biscuits':'front-paws'}>
        {[7,14].map(x=><g key={x} transform={'translate('+x+' 0)'}>
          <g className="foreleg">
            <path fill="#ffe8ec" d="M0 16h3v5H0z"/>
            <path fill="#fff3ee" d="M0 19h3v1h1v2h-5v-2h1z"/>
          </g>
        </g>)}
      </g>}
      {idle==='firefly'&&<g className="cat-firefly">
        <circle r="3.5" fill="#fff786" opacity=".2"/>
        <path className="fly-wings" fill="#bffbff" d="M-3-2h2v1h2v-1h2v2h-6z"/>
        <path fill="#fff68c" d="M-1-1h2v2h-2z"/>
      </g>}
      {idle==='dream'&&<g className="cat-dream-fish">
        <path fill="#fff0ff" d="M2 5h1v1H2zM0 2h2v2H0zM-9-7H2v1h2v6H2v1H-9V0h-2v-6h2z"/>
        <path fill="#fa82a3" d="M-9-5l3 2v-1h2v-1h4v1h1v2H0v1h-4v-1h-2v-1l-3 2z"/>
        <path fill="#522848" d="M-2-4h1v1h-1z"/>
      </g>}
      {startled&&<path key={pets} className="surprise" fill="#ffdc73" d="M23 0h2v5h-2zm0 6h2v2h-2z"/>}
      {happy&&!startled&&!active&&pets%3===0&&<g key={pets} className="love">
          {[-1,0,1].map(i=><path key={i} style={{'--drift':i*10+'px'}} fill={i?'#ffa6cf':'#ff568e'} d="M10 1h2v1h1V1h2v3h-1v1h-1v1h-1V5h-1V4h-1z"/>)}
      </g>}
      {active==='music'&&<g className="cat-vinyl">
        <circle cx="23" cy="18" r="5" fill="#302043"/>
        <circle cx="23" cy="18" r="2" fill="#ff90b8"/>
        <path fill="#abfbea" d="M20 16h1v-1h2v1h-1v1h-2zm4 3h2v1h-1v1h-2v-1h1z"/>
      </g>}
      {active==='games'&&<g className="gamepad">
        <path fill="#3f3064" d="M5 17h13v1h1v5h-4v-2H8v2H4v-5h1z"/>
        <path fill="#87fbe1" d="M7 18h1v1h1v1H8v1H7v-1H6v-1h1z"/>
        <path fill="#fe86aa" d="M14 19h1v1h-1zm2-1h1v1h-1z"/>
        <path className="pad-left" fill="#ffe8ec" d="M3 18h4v3H3z"/>
        <path className="pad-right" fill="#ffe8ec" d="M16 17h4v3h-4z"/>
      </g>}
      {active==='service'&&<g>
        <path fill="#47285f" d="M3 15h15v7H3z"/>
        <path fill="#8f7ae0" d="M4 16h13v6H4z"/>
        <path fill="#a1ffe6" d="M2 22h18v1H2z"/>
        <path className="code-line" fill="#a1ffe6" d="M6 18h4v1H6zm0 2h8v1H6z"/>
        <path className="typing-left" fill="#ffe8ec" d="M1 18h3v3H1z"/>
        <path className="typing-right" fill="#ffe8ec" d="M17 18h3v3h-3z"/>
      </g>}
      {active==='contact'&&<g className="letter">
        <path fill="#fb86ac" d="M6 16h12v7H6z"/>
        <path fill="#ffe3e6" d="M6 16h12v1h-2v1h-2v1h-4v-1H8v-1H6z"/>
        <path fill="#d84b84" d="M10 18h1v1h1v-1h1v2h-1v1h-1v-1h-1z"/>
        <path fill="#fff0ec" d="M4 18h4v3H4zm11 0h4v3h-4z"/>
        <path className="mail-heart" fill="#ff90b8" d="M15 15h2v1h1v-1h2v3h-1v1h-1v1h-1v-1h-1v-1h-1z"/>
      </g>}
      {active==='about'&&<path className="hello-heart" fill="#ff9bbb" d="M20 5h2v1h1V5h2v3h-1v1h-1v1h-1V9h-1V8h-1z"/>}
    </svg>
  </button>
  {!active&&pets>0&&<button className="wand-toggle" title={playing?'Put wand away':'Play with the cat'} aria-label={playing?'Put wand away':'Play with the cat'} onClick={toggleWand}>
    {playing?'Done ×':<Wand/>}
  </button>}
  {playing&&<>
    <PawTrail/>
    <div className="cat-wand" ref={wand} style={{translate:origin.x+'px '+origin.y+'px'}}><Wand/></div>
  </>}
  </>
}
