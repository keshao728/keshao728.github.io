import {useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react'
import {newSnake,step,moves,side,newField,uncover,cells,mines,classicResult,validScore} from './gameRules'
import './games.css'
import {register,useBoard,checkRank} from './arcadeStats'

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

function useResult(index,game,relaxed,save,seconds){
  const saved=useRef(false)
  const score=classicResult(index,game,relaxed,seconds)
  useLayoutEffect(()=>{
    if(score!==null&&!saved.current)save(score)
    saved.current=score!==null
  },[score,save])
}

function useRound(index,game,update,relaxed,reactToGame){
  const state=game.state
  const inProgress=state==='playing'||state==='paused'||(state==='ready'&&game.flags?.size>0)
  useEffect(()=>{update(index+(relaxed?0:2),inProgress)},[index,relaxed,inProgress,update])
  useEffect(()=>{
    if(state==='playing')register(index)
    reactToGame(state==='won'?{mood:'cheer'}:state==='lost'?{mood:'oops'}:null)
  },[index,state,reactToGame])
}

function Snake({active,record,save,relaxed,update,reactToGame,replay,checking}){
  const [game,set]=useState(()=>replay?{...newSnake(),state:'playing'}:newSnake())
  const turns=useRef([])
  const touch=useRef(null)
  const score=game.score
  const playing=game.state==='playing'
  useRound(0,game,update,relaxed,reactToGame)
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
  useResult(0,game,relaxed,save)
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
    if(!e.isPrimary||!touch.current)return
    const dx=e.clientX-touch.current[0],dy=e.clientY-touch.current[1]
    if(Math.max(Math.abs(dx),Math.abs(dy))<14)return
    turn(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*side)
    touch.current=[e.clientX,e.clientY]
  }
  return <div className="play-area">
    <div className="scorebar">Apples {score}{relaxed?' / 10':<span>Best {record||0}</span>}<button onClick={reset}>↻ Reset</button></div>
    <div className="arc-board snake-board" onPointerDown={e=>{
      if(!e.isPrimary)return
      e.currentTarget.setPointerCapture(e.pointerId)
      touch.current=[e.clientX,e.clientY]
    }} onPointerMove={swipe} onPointerCancel={()=>touch.current=null} onLostPointerCapture={()=>touch.current=null}>
      {game.body.map((cell,i)=><i key={cell} className={i?'segment':'snake-head'} style={{left:cell%side*6.25+'%',top:Math.floor(cell/side)*6.25+'%'}}/>)}
      {game.food!=null&&<i className="apple" style={{left:game.food%side*6.25+'%',top:Math.floor(game.food/side)*6.25+'%'}}/>}
      {!playing&&<strong role="status">{{ready:'Ready?',lost:'Game over · '+score+(score===1?' apple':' apples'),paused:'Paused',won:'You win!'}[game.state]}</strong>}
    </div>
    <div className="pad">
      {Object.keys(moves).map((dir,i)=><button key={dir} aria-label={'Move '+dir} onClick={()=>turn(moves[dir])}>{['↑','→','↓','←'][i]}</button>)}
      <button onClick={toggle}>{playing?'Pause':done(game)?'Retry':game.state==='paused'?'Resume':'Start'}</button>
    </div>
    <p>{checking?'Checking your rank…':<>Arrows, WASD or swipe. {relaxed?'Wrap around the edges.':'Avoid walls and your tail.'}</>}</p>
  </div>
}

function Sweeper({active,relaxed,save,update,reactToGame,checking}){
  const [game,set]=useState(newField)
  const [flag,mark]=useState(false)
  const [seconds,tick]=useState(0)
  const elapsed=useRef(0)
  const started=useRef(null)
  function timeMs(){
    return elapsed.current+(started.current===null?0:performance.now()-started.current)
  }
  const press=useRef(null)
  const handled=useRef(null)
  function cancelPress(){
    clearTimeout(press.current)
    press.current=null
  }
  useEffect(()=>cancelPress,[active])
  function hold(e,i){
    handled.current=null
    cancelPress()
    if(e.pointerType==='mouse'||!e.isPrimary||done(game)||game.open.has(i))return
    press.current=setTimeout(()=>{
      handled.current=i
      set(g=>uncover(g,i,true,relaxed))
    },450)
  }
  const won=game.state==='won'
  const remaining=cells.length-mines-game.open.size
  useRound(1,game,update,relaxed,reactToGame)
  useLayoutEffect(()=>{
    if(relaxed||!active||game.state!=='playing')return
    started.current=performance.now()
    const timer=setInterval(()=>tick(Math.floor(timeMs()/1000)),200)
    return ()=>{
      clearInterval(timer)
      elapsed.current=timeMs()
      started.current=null
    }
  },[active,game.state,relaxed])
  useResult(1,game,relaxed,save,seconds)
  function reveal(i){
    const next=uncover(game,i,flag,relaxed)
    if(next.state==='won'&&!won)tick(Math.max(1,Math.ceil(timeMs()/1000)))
    set(next)
  }
  function reset(){
    cancelPress()
    handled.current=null
    elapsed.current=0
    started.current=null
    set(newField())
    tick(0)
    mark(false)
  }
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
          onPointerDown={e=>hold(e,i)} onPointerUp={cancelPress}
          onPointerCancel={cancelPress} onPointerLeave={cancelPress}
          onClick={e=>{
            if(e.detail&&handled.current===i){handled.current=null;return}
            reveal(i)
          }}
          onContextMenu={e=>{
            e.preventDefault()
            if(handled.current===i||press.current!=null)return
            set(uncover(game,i,true,relaxed))
          }}>{text}</button>
      })}
    </div>
    <div className="pad">
      {done(game)?<><strong role="status">{won?'You cleared it!':'Boom!'}</strong><button onClick={reset}>Play again</button></>:
        <><button aria-pressed={!flag} onClick={()=>mark(false)}>Reveal</button><button aria-pressed={flag} onClick={()=>mark(true)}>⚑ Flag</button></>}
    </div>
    <p role="status">{checking?'Checking your rank…':won
      ?relaxed?'Try Classic to rank your time.':'Cleared in '+seconds+'s'
      :game.state==='lost'?'Only completed Classic boards rank.'
      :relaxed&&game.hint!=null&&game.flags.has(game.hint)?'Mine flagged for you! Keep going.'
      :game.state==='ready'?(relaxed?'Reveal all safe tiles. No rankings.':'Reveal all '+remaining+' safe tiles to rank.')
      :remaining+' safe '+(remaining===1?'tile':'tiles')+' left · Hold to flag'}</p>
  </div>
}

const scoreKey='kellyOS.classic.v1'
function readRecords(){
  try{
    const data=JSON.parse(localStorage.getItem(scoreKey))
    if(Array.isArray(data)&&data.length===2&&data.every(Array.isArray)){
      return data.map((list,i)=>list.filter(row=>validScore(i,row?.score)&&typeof row.name==='string').slice(0,20))
    }
  }catch{/* Storage disabled */}
  return [[],[]]
}

function Leaderboard({records:local,initial,play,recent}){
  const {status,players,records}=useBoard(local)
  const [index,choose]=useState(initial)
  const [personal,showMine]=useState(false)
  const global=status==='global'
  const list=status==='loading'?[]:(global&&!personal?records:local)[index]
  const format=n=>index?n+'s':n+' '+(n===1?'apple':'apples')
  const best=local[index][0]
  const panel=useRef(null)
  const run=recent?.game===index?recent:null
  // Identical nicknames and scores are possible. Prefer the rank returned
  // for this run, or follow it if a single matching row moved while saving.
  const matchesRun=row=>!!run&&row?.score===run.score&&row.name===run.name
  const expected=run?run.rank-1:-1
  const highlight=matchesRun(list[expected])?expected:
    list.filter(matchesRun).length===1?list.findIndex(matchesRun):-1
  const improved=run?.previous!=null&&(index?run.score<run.previous:run.score>run.previous)
  const celebration=improved?'New personal best!':index?'Congrats, board cleared!':'Congrats, nice run!'
  useLayoutEffect(()=>{
    const node=panel.current
    if(!node)return
    const row=node.children[highlight]
    node.scrollTop=row?row.offsetTop-(node.clientHeight-row.offsetHeight)/2:0
  },[highlight,index,personal,status])
  const count=players[index]
  const audience={
    loading:'Classic · '+names[index],
    global:count.toLocaleString()+(count===1?' player':' players')+' worldwide · both modes',
    local:'Local preview · practice only',
    offline:'Global scores unavailable'
  }
  return <div className="leaderboard" data-celebrate={!!run||undefined}>
    <h2 aria-live="polite">{run?celebration:'Classic leaderboard'}</h2>
    <div className="difficulty">
      {names.map((name,i)=><button key={name} aria-pressed={index===i} onClick={()=>choose(i)}>{name}</button>)}
    </div>
    <section className={'rank-panel '+(index?'peach':'mint')}>
      <div className="rank-banner">
        <Cover snake={!index}/>
        <div>
          <b>{run?format(run.score):best?'Your best · '+format(best.score):index?'Fastest clear':'Most apples'}</b>
          {improved&&<p>Previous best · {format(run.previous)}</p>}
          <p>{audience[status]}</p>
        </div>
      </div>
      <div className="rank-tools">
        <strong role="status">{status==='loading'||(global&&!personal)?'Global top 20':'My top 20'}
          {highlight>=0&&<span className="your-rank"> · You’re #{highlight+1}</span>}
        </strong>
        {global&&<button onClick={()=>showMine(!personal)}>{personal?'Global scores':'My runs'} ⇄</button>}
      </div>
      {list.length?<ol ref={panel} key={index+'-'+personal} aria-label={names[index]+' scores'}>
        {list.map(({name,score},rank)=><li key={rank} data-recent={rank===highlight||undefined}>
          <small>#{rank+1}</small><span>{name}</span><b>{format(score)}</b>
        </li>)}
      </ol>:<p className="empty-ranks">{status==='loading'?'Checking scores…':index?'Clear the board in Classic to rank.':'Collect an apple in Classic to rank.'}</p>}
    </section>
    <button className="rank-play" onClick={()=>play(index)}>▶ {run?'Play again':names[index]+' · Classic'}</button>
    <p>{status==='local'?<>Practice scores stay here. <a className="live-arcade" href="https://kellyshao.com/#games" target="_blank" rel="noreferrer">Play on the live site ↗</a></>:
      status==='offline'?'Showing your saved runs. Reopen to reconnect.':
      global?(personal?'Your best runs on this device.':'One best per browser. Nicknames are public.'):null}</p>
  </div>
}

function NameEntry({result,onSave}){
  const [nickname,change]=useState('')
  const {game,score,rank,scope}=result
  const valid=nickname.trim()&&!/\p{C}/u.test(nickname)
  return <form className="score-entry" onSubmit={e=>{
    e.preventDefault()
    if(valid)onSave(nickname.trim())
  }}>
    <Cover snake={!game}/>
    <p>{names[game]} · {game?score+'s':score+(score===1?' apple':' apples')}</p>
    <h2>You made the top 20!</h2>
    <p>{scope==='global'?'Global':'Practice'} rank #{rank}</p>
    <label>{scope==='global'?'Public nickname':'Practice nickname'}
      <input maxLength={10} autoComplete="off" placeholder="Up to 10 characters"
        value={nickname} onChange={e=>change(e.target.value)}/>
    </label>
    <button type="submit" disabled={!valid}>Save &amp; view scores →</button>
    <button type="button" onClick={()=>onSave('')}>Continue as Player</button>
  </form>
}

export default function Games({isOpen,front,reactToGame}){
  const [relaxed,relax]=useState(true)
  const [player,namePlayer]=useState('')
  const [result,setResult]=useState(null)
  const pendingResult=useRef(null)
  const [selected,select]=useState(null)
  const [ranking,rank]=useState(0)
  const [recent,highlight]=useState(null)
  const [rounds,track]=useState({})
  function openBoard(i,run=null){
    highlight(run)
    rank(i)
    select(2)
  }
  const updateRound=useCallback((index,playing)=>{
    track(old=>Boolean(old[index])===playing?old:{...old,[index]:playing})
  },[])
  const pane=useRef(null)
  useLayoutEffect(()=>{
    if(pane.current)pane.current.parentElement.scrollTop=0
  },[selected,result?.rank])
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
    if(!isOpen){
      highlight(null)
      pendingResult.current=null
      setResult(null)
      select(null)
      track({})
    }
    if(!front||selected==null)return
    function back(e){
      if(e.key==='Escape'){
        e.preventDefault()
        if(result?.rank)finish(result,'')
        else if(!result)select(null)
      }
    }
    window.addEventListener('keydown',back,true)
    return ()=>window.removeEventListener('keydown',back,true)
  },[front,isOpen,selected,result])
  function storeRun(game,entry){
    if(!validScore(game,entry.score))return
    const next=[...records]
    next[game]=[...next[game],entry].sort((a,b)=>game?a.score-b.score:b.score-a.score).slice(0,20)
    setRecords(next)
    try{localStorage.setItem(scoreKey,JSON.stringify(next))}catch{/* Session only */}
  }
  function finish(run,nickname){
    const {game,score,rank}=run
    const entry={name:nickname||'Player',score}
    if(rank)namePlayer(entry.name)
    storeRun(game,entry)
    register(game,entry)
    pendingResult.current=null
    setResult(null)
    if(rank)openBoard(game,{game,rank,previous:records[game][0]?.score,...entry})
  }
  async function save(game,score){
    if(!validScore(game,score))return
    const run={game,score}
    pendingResult.current=run
    setResult(run)
    const place=await checkRank(game,score,records[game])
    if(pendingResult.current!==run)return
    if(place.rank)reactToGame({mood:'cheer'})
    const nickname=player.trim()
    if(place.rank&&!nickname)setResult({...run,...place})
    else finish({...run,...place},nickname)
  }
  const checking=!!result&&!result.rank
  if(!isOpen)return null
  return <section ref={pane} id="games" className="arcade">
    {checking&&<span className="sr-only" role="status">Checking your rank…</span>}
    {result?.rank?<NameEntry result={result} onSave={name=>finish(result,name)}/>:selected==null?<div className="game-shelf">
      <h2>Kelly’s Arcade</h2>
      <div className="difficulty">
        <button aria-pressed={relaxed} onClick={()=>relax(true)}>Relaxed</button>
        <button aria-pressed={!relaxed} onClick={()=>relax(false)}>Classic</button>
      </div>
      {relaxed?<p>Unranked · Play Classic to rank.</p>:
        <label>{import.meta.env.VITE_ARCADE_URL?'Public nickname':'Leaderboard name'} <input maxLength={10} placeholder="Player" value={player} onChange={e=>namePlayer(e.target.value.replace(/\p{C}/gu,''))}/></label>}
      <div className="cartridges">{names.map((name,i)=><button key={name} onClick={()=>{highlight(null);select(i)}}>
        <Cover snake={i===0}/>
        <b>{name}</b>
        <small>{relaxed?(i?'Auto-flag mines':'Collect 10 apples'):(i?'Fastest clear':'Survive the walls')}</small>
        <span>▶ {rounds[i+(relaxed?0:2)]?'Resume':'Play'}</span>
      </button>)}</div>
      <div className="arc-links">
        <button onClick={()=>openBoard(ranking)}>🏆 Leaderboard</button>
        <a href="#music">♫ Lo-fi player</a>
      </div>
    </div>:<div className="game-path" inert={checking?'':undefined}><button onClick={()=>select(null)}>← Games</button>
      {selected!==2&&<><b>{names[selected]} · {relaxed?'Relaxed':'Classic'}</b>
        <button aria-label="View leaderboard" title="Leaderboard" onClick={()=>openBoard(selected)}>🏆</button></>}</div>}
    {selected===2&&<Leaderboard records={records} initial={ranking} recent={recent} play={i=>{relax(false);select(i)}}/>}
    {[Snake,Sweeper,Snake,Sweeper].map((Game,index)=>{
      const i=index%2
      const current=selected===i&&relaxed===(index<2)
      if(!current&&!rounds[index])return null
      return <div key={index} hidden={!current||!!result?.rank} inert={current&&checking?'':undefined}>
        <Game checking={current&&checking} replay={current&&index===2&&recent?.game===0} reactToGame={reactToGame} update={updateRound} active={front&&visible&&current&&!result} relaxed={index<2} record={records[i][0]?.score} save={value=>save(i,value)}/>
      </div>
    })}
  </section>
}
