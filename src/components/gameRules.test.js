import test from 'node:test'
import assert from 'node:assert/strict'
import {step,newSnake,newField,uncover,cells,mines} from './gameRules.js'

test('classic walls end play, relaxed edges wrap on all sides',()=>{
  for(const [start,dir,end] of [[15,1,0],[16,-1,31],[3,-16,243],[244,16,4]]){
    const snake={...newSnake(),body:[start]}
    assert.equal(step(snake,dir).state,'lost')
    assert.equal(step(snake,dir,true).body[0],end)
  }
})

test('relaxed tangles shorten the tail and ten apples win',()=>{
  const snake={...newSnake(),body:[19,20,36,35,34],score:9}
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
