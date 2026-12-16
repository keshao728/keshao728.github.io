const origins=['https://kellyshao.com','https://www.kellyshao.com','https://keshao728.github.io']
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/

export default {
  async fetch(request,env){
    const origin=request.headers.get('Origin')
    if(!origins.includes(origin))return new Response(null,{status:403})
    const headers={
      'Access-Control-Allow-Origin':origin,'Vary':'Origin','Cache-Control':'no-store',
      'Access-Control-Allow-Methods':'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'86400'
    }
    const reply=(data,status=200)=>Response.json(data,{status,headers})
    if(request.method==='OPTIONS')return new Response(null,{status:204,headers})
    if(request.method==='GET'){
      const [counts,...boards]=await env.DB.batch([
        env.DB.prepare('SELECT players FROM totals ORDER BY game'),
        ...[0,1].map(game=>env.DB.prepare(
          'SELECT name,abs(points) AS score FROM players WHERE game=? AND points IS NOT NULL ORDER BY points DESC,rowid LIMIT 20'
        ).bind(game))
      ])
      return reply({players:counts.results.map(row=>row.players),records:boards.map(board=>board.results)})
    }
    if(request.method!=='POST')return reply(null,405)
    if(request.headers.get('Content-Type')!=='application/json'||Number(request.headers.get('Content-Length'))>512)return reply(null,400)
    const payload=await request.json().catch(()=>null)
    const {game,id,name,score}=payload??{}
    if(![0,1].includes(game)||typeof id!=='string'||!uuid.test(id))return reply(null,400)
    if(score!==undefined&&(!Number.isInteger(score)||score<1||score>(game?86400:252)||
        typeof name!=='string'||!name.trim()||name.length>10||/\p{C}/u.test(name)))return reply(null,400)
    // Store a separate pseudonym per game and never return it in the leaderboard.
    const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(game+id))
    const visitor=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
    await env.DB.prepare(`
      INSERT INTO players(game,visitor,name,points) VALUES(?,?,?,?)
      ON CONFLICT(game,visitor) DO UPDATE SET name=excluded.name,points=excluded.points
      WHERE excluded.points IS NOT NULL AND (players.points IS NULL OR excluded.points>players.points)
    `).bind(game,visitor,score?name.trim():null,score?(game?-score:score):null).run()
    return reply({ok:true})
  }
}
