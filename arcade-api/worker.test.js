import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import worker from './worker.js'

test('count unique players, keep personal bests, sort top 20 and reject invalid scores',async()=>{
  const db=new DatabaseSync(':memory:')
  db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'))
  const DB={
    prepare(sql){
      const s=db.prepare(sql)
      return {all:()=>s.all(),bind:(...args)=>({run:()=>s.run(...args),all:()=>s.all(...args)})}
    },
    batch:queries=>queries.map(q=>({results:q.all()}))
  }
  async function call(data){
    const req=new Request('https://test.example/',{
      method:data?'POST':'GET',headers:{Origin:'https://kellyshao.com','Content-Type':'application/json'},
      body:JSON.stringify(data)
    })
    return worker.fetch(req,{DB})
  }
  const id=crypto.randomUUID()
  for(const game of [0,1]){
    await call({id,game})
    await call({id,game})
    for(const score of [7,9,5,6])await call({game,id,name:'Player',score})
  }
  assert.equal((await call({id,game:0,name:'Player',score:253})).status,400)
  const data=await (await call()).json()
  assert.deepEqual(data.players,[1,1])
  assert.deepEqual(data.records,[[{name:'Player',score:9}],[{name:'Player',score:5}]])
  for(let i=1;i<=25;i++)for(const game of [0,1]){
    await call({id:crypto.randomUUID(),game,name:'A',score:i+10})
  }
  const result=await (await call()).json()
  assert.deepEqual(result.players,[26,26])
  assert.deepEqual(result.records.map(r=>[r.length,r[0].score,r.at(-1).score]),[[20,35,16],[20,5,29]])
  db.close()
})
