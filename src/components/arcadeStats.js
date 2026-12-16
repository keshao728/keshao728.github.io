import {useEffect,useState} from 'react'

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
