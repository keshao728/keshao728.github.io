import {useCallback,useEffect,useRef,useState} from 'react'
import {newSnake,step,moves,side,newField,uncover,cells,mines} from './gameRules'
import './games.css'
import {register,useBoard} from './arcadeStats'

const names=['Snake','Minesweeper']
const done=game=>game.state==='won'||game.state==='lost'

function Cover({snake}){
  return <svg viewBox="0 0 100 58" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="#fff8" d="M9 12h2v2H9zM21 6h1v1h-1zM84 38h2v2h-2zM61 9h1v1h-1zM9 44h1v1H9zM91 7h1v1h-1z"/>
    <path fill="#ffe9b7" d="M80 13h1v7h-1zM77 16h7v1h-7zM19 31h1v5h-1zM17 33h5v1h-5z"/>
    <ellipse fill="#170e3966" cx="50" cy="48" rx="29" ry="3"/>
    {snake?<g>
      <path d="M23 38v5h19V30H31V19h18" stroke="#43b69a" strokeWidth="8" fill="none"/>
      <path d="M23 36v5h19V28H31V17h18" stroke="#a1fa94" strokeWidth="7" fill="none"/>
      <path fill="#a1fa94" d="M45 11h13v2h3v11H45z"/>
      <path fill="#1b233d" d="M54 14h3v5h-3zM56 21h5v1h-5z"/>
      <path fill="#ff80a4" d="M49 20h4v2h-4zM61 21h5v1h-5z"/>
      <path fill="#fc587c" d="M65 32h11v2h2v7h-2v3H65v-2h-2v-8h2z"/>
      <path fill="#fff1c7" d="M66 34h3v3h-3z"/><path fill="#89f5ac" d="M70 32v-4h3v-2h4v3h-4v3z"/>
    </g>:<g>
      <path stroke="#19132f" strokeWidth="4" d="M39 10v37M20 29h38M25 15l28 28M25 43l28-28"/>
      <path fill="#18112f" d="M31 15h16v4h5v5h2v11h-3v4h-5v4H32v-3h-5v-5h-3V24h3v-5h4z"/>
      <path fill="#605484" d="M31 18h15v3h4v5H28v-4h3z"/>
      <path fill="#fff" d="M32 21h6v4h-6zM29 25h3v3h-3z"/>
      <path fill="#ffdf9a" d="M63 12h3v31h-3zM59 42h11v3H59z"/>
      <path fill="#ff7497" d="M66 13h15v3h-4v3h-4v3h-7z"/>
    </g>}
  </svg>
}

function useResult(finished,score,save){
  const saved=useRef(false)
  useEffect(()=>{
    if(finished&&!saved.current)save(score)
    saved.current=finished
  },[finished,score,save])
}

function useRound(index,game,update,relaxed){
  const state=game.state
  const inProgress=state==='playing'||state==='paused'||(state==='ready'&&game.flags?.size>0)
  useEffect(()=>{update(index+(relaxed?0:2),inProgress)},[index,relaxed,inProgress,update])
  useEffect(()=>{
    if(state==='playing')register(index)
  },[index,state])
}

function Snake({active,record,save,relaxed,update}){
  const [game,set]=useState(newSnake)
  const turns=useRef([])
  const touch=useRef(null)
  const score=game.score
  const playing=game.state==='playing'
  useRound(0,game,update,relaxed)
  function reset(){
    turns.current=[]
    set(newSnake())
  }
  function toggle(){
    if(done(game)){turns.current=[];set({...newSnake(),state:'playing'})}
    else set({...game,state:playing?'paused':'playing'})
  }
  function turn(dir){
    if(!active||done(game))return
    const queue=turns.current
    const last=queue.at(-1)??game.direction
    if(dir===-last)return
    if(last!==dir&&queue.length<2)queue.push(dir)
    if(!playing)set({...game,state:'playing'})
  }
  useResult(!relaxed&&done(game)&&score>0,score,save)
  useEffect(()=>{
    if(!playing)return
    if(!active){set(g=>({...g,state:'paused'}));return}
    const timer=setTimeout(()=>set(step(game,turns.current.shift()??game.direction,relaxed)),relaxed?310:Math.max(90,200-5*score))
    return ()=>clearTimeout(timer)
  },[game,active,playing,score])
  useEffect(()=>{
    if(!active)return
    function key(e){
      if(e.target.closest("input,textarea,select,[data-icon]"))return
      if(e.altKey||e.ctrlKey||e.metaKey)return
      const dir={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'}[e.key]
      if(dir){
        e.preventDefault()
        if(!e.repeat)turn(moves[dir])
      }else if(e.code==='Space'&&!e.target.closest('button')){
        e.preventDefault()
        if(!e.repeat)toggle()
      }
    }
    window.addEventListener('keydown',key,true)
    return ()=>window.removeEventListener('keydown',key,true)
  })
  function swipe(e){
    if(!touch.current)return
    const dx=e.clientX-touch.current[0],dy=e.clientY-touch.current[1]
    if(Math.max(Math.abs(dx),Math.abs(dy))<14)return
    turn(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*side)
    touch.current=[e.clientX,e.clientY]
  }
  return <div className="play-area">
    <div className="scorebar">{relaxed?'Apples':'Score'} {score}{relaxed?' / 10':<span>Best {Math.max(score,record||0)}</span>}<button onClick={reset}>↻ Reset</button></div>
    <div className="arc-board snake-board" onPointerDown={e=>{
      e.currentTarget.setPointerCapture(e.pointerId)
      touch.current=[e.clientX,e.clientY]
    }} onPointerMove={swipe} onLostPointerCapture={()=>touch.current=null}>
      {game.body.map((cell,i)=><i key={cell} className={i?'segment':'snake-head'} style={{left:cell%side*6.25+'%',top:Math.floor(cell/side)*6.25+'%'}}/>)}
      {game.food!=null&&<i className="apple" style={{left:game.food%side*6.25+'%',top:Math.floor(game.food/side)*6.25+'%'}}/>}
      {!playing&&<strong role="status">{{ready:'Ready?',lost:'Game over',paused:'Paused',won:'You win!'}[game.state]}</strong>}
    </div>
    <div className="pad">
      {Object.keys(moves).map((dir,i)=><button key={dir} aria-label={'Move '+dir} onClick={()=>turn(moves[dir])}>{['↑','→','↓','←'][i]}</button>)}
      <button onClick={toggle}>{playing?'Pause':done(game)?'Retry':game.state==='paused'?'Resume':'Start'}</button>
    </div>
    <p>Arrows, WASD or swipe. {relaxed?'Wrap around the edges.':'Avoid walls and your tail.'}</p>
  </div>
}

function Sweeper({active,relaxed,save,update}){
  const [game,set]=useState(newField)
  const [flag,mark]=useState(false)
  const [seconds,tick]=useState(0)
  const won=game.state==='won'
  useRound(1,game,update,relaxed)
  useEffect(()=>{
    if(relaxed||!active||game.state!=='playing')return
    const timer=setInterval(()=>tick(n=>n+1),1000)
    return ()=>clearInterval(timer)
  },[active,game.state])
  useResult(won&&!relaxed,Math.max(1,seconds),save)
  function reset(){set(newField());tick(0);mark(false)}
  return <div className="play-area">
    <div className="scorebar">⚑ {relaxed?game.flags.size+' / '+mines:mines-game.flags.size}{!relaxed&&<span>{seconds}s</span>}<button onClick={reset}>↻ Reset</button></div>
    <div className="arc-board mine-board">
      {cells.map(i=>{
        const value=game.values?.[i]
        const open=game.open.has(i)
        const marked=game.flags.has(i)
        const bomb=done(game)&&value===-1
        const text=bomb?'✹':marked?(done(game)?'×':'⚑'):open&&value?value:''
        return <button key={i} data-open={open||undefined} data-hit={game.hit===i||undefined}
          data-num={open?value:undefined} aria-label={'Row '+(Math.floor(i/9)+1)+', column '+(i%9+1)+', '+(bomb?'mine':marked?'flagged':open?value:'covered')}
          onClick={()=>set(uncover(game,i,flag,relaxed))}
          onContextMenu={e=>{e.preventDefault();set(uncover(game,i,true,relaxed))}}>{text}</button>
      })}
    </div>
    <div className="pad">
      {done(game)?<><strong role="status">{won?'You cleared it!':'Boom!'}</strong><button onClick={reset}>Play again</button></>:
        <><button aria-pressed={!flag} onClick={()=>mark(false)}>Reveal</button><button aria-pressed={flag} onClick={()=>mark(true)}>⚑ Flag</button></>}
    </div>
    <p role="status">{relaxed&&game.hint!=null&&game.flags.has(game.hint)?'Mine flagged for you! Keep going.':'Numbers show nearby mines. Tap Flag to mark.'}</p>
  </div>
}

const scoreKey='kellyOS.classic.v1'
function readRecords(){
  try{
    const data=JSON.parse(localStorage.getItem(scoreKey))
    if(data?.length===2&&data.every(list=>Array.isArray(list)&&list.every(row=>Number.isFinite(row?.score)&&typeof row.name==='string')))return data
  }catch{/* Storage disabled */}
  return [[],[]]
}

function Leaderboard({records:local,initial,play}){
  const {status,players,records}=useBoard(local)
  const [index,choose]=useState(initial)
  const [personal,showMine]=useState(false)
  const global=status==='global'
  const list=(global&&!personal?records:local)[index]
  const format=n=>index?n+'s':n+' '+(n===1?'apple':'apples')
  const best=local[index][0]
  const count=players[index]
  const audience={
    loading:'Loading global scores…',
    global:count.toLocaleString()+(count===1?' player':' players')+' worldwide · both modes',
    local:'Local preview · practice only',
    offline:'Global scores unavailable'
  }
  return <div className="leaderboard">
    <h2>Classic leaderboard</h2>
    <div className="difficulty">
      {names.map((name,i)=><button key={name} aria-pressed={index===i} onClick={()=>choose(i)}>{name}</button>)}
    </div>
    <section className={'rank-panel '+(index?'peach':'mint')}>
      <div className="rank-banner">
        <Cover snake={!index}/>
        <div>
          <b>{best?'Your best · '+format(best.score):index?'Fastest clear':'Most apples'}</b>
          <p>{audience[status]}</p>
        </div>
      </div>
      <div className="rank-tools">
        <strong role="status">{status==='loading'?'Loading…':global&&!personal?'Global top 20':'My top 20'}</strong>
        {global&&<button onClick={()=>showMine(!personal)}>{personal?'Global scores':'My runs'} ⇄</button>}
      </div>
      {list.length?<ol key={index+'-'+personal} aria-label={names[index]+' scores'}>
        {list.map(({name,score},rank)=><li key={rank}>
          <small>#{rank+1}</small><span>{name}</span><b>{format(score)}</b>
        </li>)}
      </ol>:<p className="empty-ranks">{status==='loading'?'Checking scores…':index?'Clear the board in Classic to rank.':'Collect an apple in Classic to rank.'}</p>}
    </section>
    <button className="rank-play" onClick={()=>play(index)}>▶ {names[index]} · Classic</button>
    <p>{status==='local'?<>Practice scores stay here. <a className="live-arcade" href="https://kellyshao.com/#games" target="_blank" rel="noreferrer">Play on the live site ↗</a></>:
      status==='offline'?'Showing your saved runs. Reopen to reconnect.':
      global?(personal?'Your best runs on this device.':'One best per browser. Nicknames are public.'):null}</p>
  </div>
}

export default function Games({isOpen,front}){
  const [relaxed,relax]=useState(true)
  const [player,namePlayer]=useState('')
  const [selected,select]=useState(null)
  const [ranking,rank]=useState(0)
  const [rounds,track]=useState({})
  function openBoard(i){
    rank(i)
    select(2)
  }
  const updateRound=useCallback((index,playing)=>{
    track(old=>Boolean(old[index])===playing?old:{...old,[index]:playing})
  },[])
  const pane=useRef(null)
  useEffect(()=>{
    if(pane.current)pane.current.parentElement.scrollTop=0
  },[selected])
  const [records,setRecords]=useState(readRecords)
  const [visible,show]=useState(true)
  useEffect(()=>{
    if(!front)return
    const update=()=>show(!document.hidden&&document.hasFocus()&&scrollY>=innerHeight*.9)
    update()
    const events=['blur','focus','scroll','visibilitychange']
    events.forEach(event=>window.addEventListener(event,update))
    return ()=>events.forEach(event=>window.removeEventListener(event,update))
  },[front])
  useEffect(()=>{
    if(!isOpen)select(null)
    if(!front||selected==null)return
    function back(e){
      if(e.key==='Escape'){e.preventDefault();select(null)}
    }
    window.addEventListener('keydown',back,true)
    return ()=>window.removeEventListener('keydown',back,true)
  },[front,isOpen,selected])
  function save(i,score){
    const next=[...records]
    const entry={name:player.trim()||'Player',score}
    next[i]=[...next[i],entry].sort((a,b)=>i?a.score-b.score:b.score-a.score).slice(0,20)
    register(i,entry)
    setRecords(next)
    try{localStorage.setItem(scoreKey,JSON.stringify(next))}catch{/* Session only */}
  }
  if(!isOpen)return null
  return <section ref={pane} id="games" className="arcade">
    {selected==null?<div className="game-shelf">
      <h2>Kelly’s Arcade</h2>
      <div className="difficulty">
        <button aria-pressed={relaxed} onClick={()=>relax(true)}>Relaxed</button>
        <button aria-pressed={!relaxed} onClick={()=>relax(false)}>Classic</button>
      </div>
      {relaxed?<p>Take your time. No game overs.</p>:
        <label>{import.meta.env.VITE_ARCADE_URL?'Public nickname':'Leaderboard name'} <input maxLength={10} placeholder="Player" value={player} onChange={e=>namePlayer(e.target.value)}/></label>}
      <div className="cartridges">{names.map((name,i)=><button key={name} onClick={()=>select(i)}>
        <Cover snake={i===0}/>
        <b>{name}</b>
        <small>{relaxed?(i?'Auto-flag mines':'Collect 10 apples'):(i?'Beat the clock':'Survive the walls')}</small>
        <span>▶ {rounds[i+(relaxed?0:2)]?'Resume':'Play'}</span>
      </button>)}</div>
      <div className="arc-links">
        <button onClick={()=>openBoard(ranking)}>🏆 Leaderboard</button>
        <a href="#music">♫ Lo-fi player</a>
      </div>
    </div>:<div className="game-path"><button onClick={()=>select(null)}>← Games</button>
      {selected!==2&&<><b>{names[selected]} · {relaxed?'Relaxed':'Classic'}</b>
        <button aria-label="View leaderboard" title="Leaderboard" onClick={()=>openBoard(selected)}>🏆</button></>}</div>}
    {selected===2&&<Leaderboard records={records} initial={ranking} play={i=>{relax(false);select(i)}}/>}
    {[Snake,Sweeper,Snake,Sweeper].map((Game,index)=>{
      const i=index%2
      const current=selected===i&&relaxed===(index<2)
      if(!current&&!rounds[index])return null
      return <div key={index} hidden={!current}>
        <Game update={updateRound} active={front&&visible&&current} relaxed={index<2} record={records[i][0]?.score} save={value=>save(i,value)}/>
      </div>
    })}
  </section>
}
