import test from 'node:test'
import assert from 'node:assert/strict'
import {step,newSnake,newField,uncover,cells,mines,classicResult,validScore} from './gameRules.js'

test('classic walls end play, relaxed edges wrap on all sides',()=>{
  for(const [start,dir,end] of [[15,1,0],[16,-1,31],[3,-16,243],[244,16,4]]){
    const snake={...newSnake(),body:[start]}
    assert.equal(step(snake,dir).state,'lost')
    assert.equal(step(snake,dir,true).body[0],end)
  }
})

test('relaxed tangles shorten the tail and ten apples win',()=>{
  const snake={...newSnake(),body:[19,20,36,35,34],score:9,direction:-1}
  assert.equal(step(snake,16).state,'lost')
  assert.deepEqual(step(snake,16,true).body,[35,19,20,36])
  assert.equal(step({...snake,food:18},-1,true).state,'won')
})

test('each first reveal is clear, classic mines end play, relaxed mines get flags',()=>{
  for(const first of cells){
    let game=uncover(newField(),first)
    assert.equal(game.values[first],0)
    const bombs=cells.filter(i=>game.values[i]===-1)
    assert.equal(bombs.length,mines)
    assert.equal(uncover(game,bombs[0]).state,'lost')
    game=uncover(game,bombs[0],false,true)
    assert.ok(game.flags.has(bombs[0]))
    for(const i of cells)if(!bombs.includes(i))game=uncover(game,i)
    assert.equal(game.state,'won')
  }
})

test('no input, no apples, no leaderboard on a fresh run or retry',()=>{
  for(let round=0;round<3;round++){
    let game=newSnake()
    for(let i=0;i<16;i++)game=step(game,1)
    assert.equal(game.state,'lost')
    assert.equal(game.score,0)
    assert.equal(classicResult(0,game,false),null)
    assert.equal(step(game,-16),game)
  }
})

test('one actual apple adds one segment and exactly one point, scored only after the run',()=>{
  let game=newSnake()
  for(let i=0;i<5;i++)game=step(game,1)
  for(let i=0;i<2;i++)game=step(game,-16)
  assert.equal(game.score,0)
  game=step(game,-16)
  assert.equal(game.score,1)
  assert.equal(game.body.length,5)
  assert.ok(!game.body.includes(game.food))
  assert.equal(classicResult(0,game,false),null)
  game={...game,food:201}
  for(let i=0;i<6;i++)game=step(game,-16)
  assert.equal(classicResult(0,game,false),1)
  assert.equal(classicResult(0,game,true),null)
  assert.equal(newSnake().score,0)
})

test('pause freezes movement, reversal is ignored and moving into the departing tail is safe',()=>{
  const paused={...newSnake(),state:'paused'}
  assert.equal(step(paused,1),paused)
  assert.equal(step(newSnake(),-1).body[0],134)
  const curled={...newSnake(),body:[19,20,36,35],direction:-1}
  assert.equal(step(curled,16).state,'playing')
})

test('full board ends Classic Snake, and invalid scores never qualify',()=>{
  const game={...newSnake(),body:Array.from({length:255},(_,i)=>254-i),score:251,food:255}
  const end=step(game,1)
  assert.equal(end.state,'won')
  assert.equal(classicResult(0,end,false),252)
  for(const score of [-1,0,null,NaN,1.5,253,'1'])assert.equal(validScore(0,score),false)
})

test('flags protect covered cells, can be removed and never exceed ten',()=>{
  let game=newField()
  for(let i=0;i<=mines;i++)game=uncover(game,i,true)
  assert.equal(game.flags.size,mines)
  assert.equal(uncover(game,0),game)
  game=uncover(game,0,true)
  assert.equal(uncover(game,0).values[0],0)
  const opened=uncover(newField(),40)
  const bomb=opened.values.indexOf(-1)
  const safe=cells.filter(i=>opened.values[i]!==-1)
  const packed={...opened,flags:new Set(safe.slice(0,mines)),open:new Set()}
  const protectedGame=uncover(packed,bomb,false,true)
  assert.equal(protectedGame.flags.size,mines)
  assert.ok(protectedGame.flags.has(bomb))
})

test('Classic ranks a clear with or without flags, never flags alone',()=>{
  // Keep one safe neighbor covered even if the first reveal floods the board.
  const start=uncover(uncover(newField(),40,true),41)
  const safe=cells.filter(i=>start.values[i]!==-1)
  const unmarked=uncover(start,40,true)
  const flagged=cells.filter(i=>start.values[i]===-1).reduce((game,i)=>uncover(game,i,true),unmarked)
  assert.equal(classicResult(1,flagged,false,12),null)
  for(const field of [unmarked,flagged]){
    const cleared=safe.reduce((game,i)=>uncover(game,i),field)
    assert.equal(cleared.open.size,71)
    assert.equal(classicResult(1,cleared,false,33),33)
  }
})

test('only completed Classic minefields with a positive time qualify',()=>{
  for(const state of ['ready','playing','lost'])assert.equal(classicResult(1,{state},false,15),null)
  const won={state:'won'}
  assert.equal(classicResult(1,won,true,15),null)
  assert.equal(classicResult(1,won,false,0),null)
  assert.equal(classicResult(1,won,false,15),15)
})
