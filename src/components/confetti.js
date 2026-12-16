import * as T from 'three'

const colors=[0xff90cb,0xffde77,0xa991ff,0x68eddd]

// Keep the original radial pixel pop. Each pixel finishes its own arc.
// Quick taps add smaller pops without cutting off the previous ones.
export function makeConfetti(parent){
  const geometry=new T.BoxGeometry(.085,.085,.085)
  const materials=colors.map(color=>new T.MeshBasicMaterial({color}))
  const pixels=Array.from({length:44},(_,i)=>{
    const mesh=new T.Mesh(geometry,materials[i%colors.length])
    mesh.visible=false
    parent.add(mesh)
    return {mesh,end:0}
  })
  function launch(kind,now){
    const available=pixels.filter(p=>p.end<=now)
    const count=Math.min(available.length,available.length<30?10:22)
    const rotation=Math.random()*Math.PI*2
    const drift=(Math.random()-.5)*.68
    for(let i=0;i<count;i++){
      const p=available[i]
      p.start=now
      p.duration=.72+Math.random()*.16
      p.end=now+p.duration
      p.angle=rotation+i*2.4
      p.reach=1.48+Math.random()*.76
      p.drift=drift
      p.lift=[.16,.42,0][kind]
      p.spin=6+Math.random()*4
      p.mesh.material=materials[i%colors.length]
    }
  }
  function update(now,hidden){
    for(const p of pixels){
      const {mesh}=p
      if(hidden)p.end=0
      mesh.visible=now<p.end
      if(!mesh.visible)continue
      const u=Math.max(0,(now-p.start)/p.duration)
      const radius=1.4+u*p.reach
      mesh.position.set(Math.cos(p.angle)*radius+p.drift*u,
        Math.sin(p.angle)*radius+.5+p.lift*u-u*u,2)
      mesh.rotation.set(p.angle,u*p.spin,u*5)
      mesh.scale.setScalar(Math.min(1,(1-u)*3))
    }
  }
  return {launch,update}
}
