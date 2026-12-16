export const side=16
export const moves={up:-side,right:1,down:side,left:-1}

export function newSnake(){
  // The starting lane stays clear. A straight run into the wall must score zero.
  return {score:0,body:[133,132,131,130],food:5*side+10,direction:1,state:'ready'}
}

export function step(game,direction,relaxed=false){
  if(game.state==='won'||game.state==='lost'||game.state==='paused')return game
  const {body,food}=game
  if(body.length>1&&direction===-game.direction)direction=game.direction
  let head=body[0]+direction
  if(relaxed){
    if(direction===1&&head%side===0)head-=side
    if(direction===-1&&body[0]%side===0)head+=side
    head=(head+side*side)%(side*side)
  }
  const eating=head===food
  const next=eating?body:body.slice(0,-1)
  const wall=head<0||head>=side*side||Math.abs(head%side-body[0]%side)>1
  if(!relaxed&&(wall||next.includes(head)))return {...game,state:'lost'}
  // In relaxed mode a tangled tail simply gets shorter.
  const snake=[head,...(next.includes(head)?next.slice(0,next.indexOf(head)):next)]
  if(!eating)return {...game,body:snake,direction,state:'playing'}
  const empty=Array.from({length:side*side},(_,i)=>i).filter(i=>!snake.includes(i))
  const score=game.score+1
  if(relaxed&&score===10)return {score,body:snake,direction,state:'won'}
  return {score,body:snake,direction,food:empty[Math.floor(Math.random()*empty.length)],state:empty.length?'playing':'won'}
}

export function validScore(index,score){
  return Number.isInteger(score)&&score>0&&score<=(index===0?side*side-4:index===1?86400:0)
}

export function classicResult(index,game,relaxed,seconds){
  if(relaxed)return null
  if(game.state!=='won'&&!(index===0&&game.state==='lost'))return null
  const score=index===0?game.score:seconds
  return validScore(index,score)?score:null
}

export const width=9, mines=10
export const cells=Array.from({length:width*width},(_,i)=>i)
const nearby=cells.map(i=>cells.filter(j=>i!==j&&Math.abs(i%width-j%width)<=1&&Math.abs(Math.floor(i/width)-Math.floor(j/width))<=1))

export function newField(){
  return {open:new Set(),flags:new Set(),state:'ready',values:null}
}

function plant(first){
  const pool=cells.filter(i=>i!==first&&!nearby[first].includes(i))
  const bombs=new Set()
  while(bombs.size<mines)bombs.add(pool.splice(Math.floor(Math.random()*pool.length),1)[0])
  return cells.map(i=>bombs.has(i)?-1:nearby[i].filter(j=>bombs.has(j)).length)
}

export function uncover(game,i,flag=false,relaxed=false){
  if(!Number.isInteger(i)||i<0||i>=cells.length||game.open.has(i)||['won','lost'].includes(game.state))return game
  if(flag){
    const flags=new Set(game.flags)
    if(flags.has(i))flags.delete(i)
    else if(flags.size<mines)flags.add(i)
    return {...game,flags,hint:null}
  }
  if(game.flags.has(i))return game
  const values=game.values??plant(i)
  if(relaxed&&values[i]===-1){
    const flags=new Set(game.flags)
    // If all flags were used, move one misplaced flag to the confirmed mine.
    if(flags.size===mines)flags.delete([...flags].find(tile=>values[tile]!==-1))
    flags.add(i)
    return {...game,values,flags,hint:i}
  }
  if(values[i]===-1)return {...game,values,state:'lost',hit:i}
  const open=new Set(game.open)
  const queue=[i]
  while(queue.length){
    const j=queue.pop()
    if(open.has(j)||game.flags.has(j))continue
    open.add(j)
    if(!values[j])queue.push(...nearby[j])
  }
  return {...game,open,hint:null,values,state:open.size===cells.length-mines?'won':'playing'}
}
