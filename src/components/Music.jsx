import {useEffect,useImperativeHandle,useRef,useState} from 'react'
import {duration,rate,tracks} from './lofi'
import './music.css'

function time(seconds){
  return Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')
}

// Created only from the Play button. No audio permission or network access
// is needed on page load, and an inactive track never starts on selection.
function createPlayer(report,volume){
  const context=new AudioContext()
  const gain=context.createGain()
  gain.gain.value=volume
  gain.connect(context.destination)
  const worker=new Worker(new URL('./music.worker.js',import.meta.url),{type:'module'})
  const buffers=new Map(),pending=new Set()
  let index=0,offset=0,started=0,source=null,playing=false,disposed=false
  function position(){
    return source?context.currentTime-started:offset
  }
  function notify(){
    if(!disposed)report({index,position:position(),playing,loading:playing&&!source})
  }
  function stop(){
    if(!source)return
    source.onended=null
    source.stop()
    source.disconnect()
    source=null
  }
  function load(){
    if(disposed||!playing)return
    if(!buffers.has(index)){
      if(!pending.has(index)){
        pending.add(index)
        worker.postMessage(index)
      }
    }else{
      source=context.createBufferSource()
      source.buffer=buffers.get(index)
      source.connect(gain)
      source.onended=()=>select((index+1)%tracks.length)
      started=context.currentTime-offset
      source.start(0,offset)
    }
    notify()
  }
  function select(next,at=0){
    stop()
    index=next
    offset=at
    if(playing)load()
    else notify()
  }
  function fail(){
    playing=false
    stop()
    if(!disposed)report({index,position:offset,playing:false,error:'Audio unavailable. Press Play to retry.'})
  }
  worker.onerror=()=>{pending.clear();fail()}
  worker.onmessage=({data})=>{
    if(disposed)return
    const buffer=context.createBuffer(2,data.channels[0].length,rate)
    data.channels.forEach((samples,i)=>buffer.copyToChannel(samples,i))
    buffers.set(data.index,buffer)
    // Keep the current song and one other stereo buffer on mobile.
    if(buffers.size>2){
      const oldest=[...buffers.keys()].find(id=>id!==index)
      buffers.delete(oldest)
    }
    pending.delete(data.index)
    if(data.index===index&&playing&&!source)load()
  }
  const timer=setInterval(()=>{if(source)notify()},400)
  return {
    play(next,at){
      context.resume().catch(fail)
      playing=true
      select(next,at)
    },
    pause(){
      offset=position()
      playing=false
      stop()
      notify()
    },
    select,
    volume(value){gain.gain.setTargetAtTime(value,context.currentTime,.02)},
    dispose(){
      disposed=true
      clearInterval(timer)
      stop()
      worker.terminate()
      context.close()
    }
  }
}

const initial={index:0,position:0,playing:false}
export default function Music({isOpen,setTune,controls}){
  const player=useRef(null)
  const [status,report]=useState(initial)
  const [volume,setVolume]=useState(.26)
  const {index,position,playing,loading,error}=status
  const track=tracks[index]
  const queue=useRef(null)
  useEffect(()=>{
    if(!isOpen)return
    const list=queue.current
    const row=list.children[index]
    const bottom=row.offsetTop+row.offsetHeight
    if(row.offsetTop<list.scrollTop)list.scrollTop=row.offsetTop
    else if(bottom>list.scrollTop+list.clientHeight)list.scrollTop=bottom-list.clientHeight
  },[index,isOpen])
  useEffect(()=>{
    setTune(isOpen&&player.current?{
      title:track.title,playing,audible:playing&&!loading&&!error,bpm:track.bpm
    }:null)
  },[setTune,isOpen,playing,loading,error,track])
  useEffect(()=>{
    if(!isOpen){report(initial);return}
    return ()=>{
      player.current?.dispose()
      player.current=null
    }
  },[isOpen])
  function toggle(){
    if(playing){player.current.pause();return}
    try{
      player.current??=createPlayer(report,volume)
      player.current.play(index,position)
    }catch{
      report({...status,error:'This browser could not start audio.'})
    }
  }
  // The desktop prompt calls this synchronously within the visitor's click.
  useImperativeHandle(controls,()=>({toggle}))
  function choose(next,at=0){
    if(player.current)player.current.select(next,at)
    else report({index:next,position:at,playing:false})
  }
  return <section id="music" className="music-player" style={{'--vinyl':track.color}}>
    <div className="player-layout">
    <div className="now-playing">
      <div className={'vinyl'+(playing&&!loading?' spinning':'')} aria-hidden="true"><b>✦</b></div>
      <div className="tune">
        <p>KellyOS Radio</p>
        <h2>{track.title}</h2>
        <div>{track.bpm} BPM · Lo-fi beats</div>
        <div className="transport">
          <button aria-label="Previous track" onClick={()=>choose((index+tracks.length-1)%tracks.length)}>◀◀</button>
          <button className="play" aria-label={playing?'Pause':'Play'} onClick={toggle}>{playing?'Ⅱ':'▶'}</button>
          <button aria-label="Next track" onClick={()=>choose((index+1)%tracks.length)}>▶▶</button>
        </div>
      </div>
    </div>
    <div className="radio-controls">
    <div className="range-row">
      <span>{time(position)}</span>
      <input type="range" aria-label="Seek" min="0" step=".1" max={duration(track)} value={position} onChange={e=>choose(index,Math.min(+e.target.value,duration(track)-.05))}/>
      <span>{time(duration(track))}</span>
    </div>
    <div className="range-row">
      <span role="status">{error||(loading?'Making beats…':playing?'Now playing':player.current?'Paused':'Press Play to listen')}</span>
      <i aria-hidden="true" className={'fa-solid '+(volume?'fa-volume-low':'fa-volume-xmark')}/>
      <input aria-label="Volume" type="range" min="0" max="1" step=".01" value={volume} onChange={e=>{
        const v=+e.target.value
        setVolume(v)
        player.current?.volume(v)
      }}/>
    </div>
    </div>
    <div className="queue" role="group" aria-label="Playlist">
      <h3>Playlist <small>{tracks.length} tracks</small></h3>
      <div className="track-list" ref={queue}>
      {tracks.map((item,i)=><button key={item.title} aria-pressed={i===index} onClick={()=>choose(i)}>
        <span style={{'--track':item.color}}>{index===i&&playing?'♫':String(i+1).padStart(2,'0')}</span>{item.title}<time>{time(duration(item))}</time>
      </button>)}
      </div>
    </div>
    </div>
  </section>
}
