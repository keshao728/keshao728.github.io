import {useEffect,useState} from 'react'
import {validScore} from './gameRules'

const url=import.meta.env.VITE_ARCADE_URL?.trim()
const key='kellyOS.arcade.player'
let session
function identity(){
  if(session)return session
  try{session=JSON.parse(localStorage.getItem(key))}catch{/* Storage unavailable */}
  if(!session?.id||!Array.isArray(session.played)){
    session={id:crypto.randomUUID?.(),played:[false,false]}
  }
  return session
}

async function request(options){
  const res=await fetch(url,{...options,credentials:'omit',signal:AbortSignal.timeout(6000)})
  if(!res.ok)throw Error('Arcade unavailable')
  return res.json()
}

let pending=Promise.resolve()
const counted=new Set()
export function register(game,entry){
  if(entry&&!validScore(game,entry.score))return
  const player=identity()
  if(!player.played[game]){
    player.played[game]=true
    try{localStorage.setItem(key,JSON.stringify(player))}catch{/* Session only */}
  }
  if(!url||!player.id||(!entry&&counted.has(game)))return
  counted.add(game)
  pending=pending.then(()=>request({
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({id:player.id,game,...entry})
  })).catch(()=>counted.delete(game))
}

// Ask before publishing. The server applies the same one-best and tie rules as GET.
export async function checkRank(game,score,previous){
  if(!validScore(game,score))return {rank:null,scope:'invalid'}
  const better=(a,b)=>game?a<b:a>b
  function position(list){
    const ahead=list.filter(row=>!better(score,row.score)).length
    return ahead<20?ahead+1:null
  }
  if(!url)return {rank:position(previous),scope:'practice'}
  try{
    await pending
    const result=await request({
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({game,id:identity().id,candidate:score})
    })
    if('rank' in result)return {rank:result.rank,scope:'global'}
    // Older Workers only acknowledge the visitor. Check the published cutoff instead.
    const board=await request()
    const improved=!previous.length||better(score,previous[0].score)
    return {rank:improved?position(board.records[game]):null,scope:'global'}
  }catch{return {rank:null,scope:'offline'}}
}

export function useBoard(records){
  const [result,set]=useState(null)
  const [status,change]=useState(url?'loading':'local')
  useEffect(()=>{
    if(!url)return
    let current=true
    pending.then(()=>request()).then(data=>{
      if(!current)return
      if(data.players?.length!==2||data.records?.length!==2)throw Error('Invalid board')
      set(data)
      change('global')
    }).catch(()=>{if(current)change('offline')})
    return ()=>{current=false}
  },[])
  return {status,...(result||{players:identity().played.map(Number),records})}
}
