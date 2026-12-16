import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

function box(group, size, position, color, radius = .06) {
  const part = new T.Mesh(new RoundedBoxGeometry(...size, 3, radius),
    new T.MeshStandardMaterial({ color, roughness: .35 }))
  part.position.set(...position)
  group.add(part)
  return part
}

function print(group, w, h, position, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = Math.round(768*h/w)
  const ctx = canvas.getContext('2d')
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const face = new T.Mesh(new T.PlaneGeometry(w,h), new T.MeshBasicMaterial({map, transparent:true}))
  face.position.set(...position)
  group.add(face)
  function update(data) {
    ctx.clearRect(0,0,canvas.width,canvas.height)
    paint(ctx,data)
    map.needsUpdate = true
  }
  update()
  return {face,update}
}

function type(ctx, text, x, y, size, color='#251b46', family='Arial') {
  ctx.fillStyle=color
  ctx.font='bold '+size+'px '+family
  ctx.fillText(text,x,y,730-x)
}

export function badge(root, refresh) {
  // Both layers share a punched slot. The portrait ends below the opening.
  function laminate(w,h,depth,color){
    const shape=new T.Shape()
    const l=-w/2,r=w/2,b=-.23-h/2,t=-.23+h/2
    shape.moveTo(l+.14,b)
    shape.lineTo(r-.14,b).quadraticCurveTo(r,b,r,b+.14)
    shape.lineTo(r,t-.14).quadraticCurveTo(r,t,r-.14,t)
    shape.lineTo(l+.14,t).quadraticCurveTo(l,t,l,t-.14)
    shape.lineTo(l,b+.14).quadraticCurveTo(l,b,l+.14,b)
    const hole=new T.Path()
    hole.moveTo(-.48,1.435)
    hole.absarc(.48,1.59,.155,-Math.PI/2,Math.PI/2,false)
    hole.absarc(-.48,1.59,.155,Math.PI/2,Math.PI*1.5,false)
    shape.holes.push(hole)
    const geometry=new T.ExtrudeGeometry(shape,{depth,bevelSize:.016,bevelThickness:.012,bevelSegments:3})
    const layer=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.32}))
    layer.position.z=-depth/2
    root.add(layer)
  }
  laminate(3.36,4.32,.16,0xb497ff)
  laminate(3.18,4.14,.20,0xeadfff)
  const clip=new T.Group()
  root.add(clip)
  box(clip,[.48,.82,.34],[0,1.91,0],0xbfc2ec)
  box(clip,[.33,.7,.36],[0,1.98,0],0x5f49a5)
  box(clip,[.42,.85,.14],[0,2.47,0],0x9962f8)
  const portrait=new Image()
  const front=print(root,3,3.52,[0,-.45,.121],(c,img)=>{
    c.fillStyle='#f6f1ff'
    c.fillRect(0,0,768,910)
    if(img) c.drawImage(img,0,0,img.width,img.height*.83,0,0,768,637)
    type(c,'Kelly Shao',42,741,80)
    type(c,'ENGINEERING  /  DESIGN',45,830,52,'#65489d','monospace')
    type(c,'✦',631,750,92,'#8e59ec')
  })
  portrait.onload=()=>{front.update(portrait);refresh()}
  portrait.src='/images/banner/newpfp.webp'
  const back=print(root,3,3.52,[0,-.45,-.121],c=>{
    c.fillStyle='#251840'
    c.fillRect(0,0,768,910)
    type(c,'✦   KELLY SHAO',52,106,51,'#e5d5ff','monospace')
    type(c,'Design detail',52,269,72,'white')
    type(c,'A useful empty state.',52,357,63,'#ceb0ff')
    type(c,'Daily tools',52,505,72,'white')
    type(c,'SolidJS + TypeScript',52,593,63,'#ceb0ff')
    for(let x=53;x<708;x+=13) {
      c.fillStyle='#d6bafa'
      c.fillRect(x,715,3+x%9,112)
    }
  })
  back.face.rotation.y=Math.PI
  return {turn:value=>value*Math.PI, tilt:-.12, dispose:()=>{portrait.onload=null}}
}

export function keys(root) {
  const pad=new T.Group()
  root.add(pad)
  pad.rotation.x=-.86
  box(pad,[4.89,3.86,.66],[0,0,-.37],0x7752c8,.25)
  box(pad,[4.92,3.82,.48],[0,0,-.09],0xd3beff,.21)
  box(pad,[4.61,3.51,.16],[0,0,.14],0x392850)
  const labels=['</>','{}','☆','⌘','JS','TS','✦','↵','⌥','SPACE','♥']
  const buttons=labels.map((label,i)=>{
    const key=new T.Group()
    pad.add(key)
    const wide=i===9
    key.position.set(wide?0:i===10?1.68:(i%4-1.5)*1.12,1.12-Math.floor(i/4)*1.12,0)
    const w=wide?2.14:1.02
    const color=[0xff92bf,0xffcd72,0x7fe3de,0xa08aff][i%4]
    const cap=box(key,[w,1.02,.55],[0,0,.47],color,.14)
    print(key,w*.8,.72,[0,0,.75],c=>{
      c.fillStyle='#332451'
      c.font='bold '+(wide?150:label.length>1?303:450)+'px monospace'
      c.textAlign='center'
      c.textBaseline='middle'
      c.fillText(label,384,c.canvas.height/2,730)
    })
    return {key,cap,color:new T.Color(color)}
  })
  return {tilt:-.2,update(index,t) {
    buttons.forEach(({key,cap,color},i)=>{
      const active=i%4===index
      cap.material.color.set(active?color:0xede4ff)
      key.position.z=active?-.10+.085*Math.sin(t*4):0
    })
  }}
}
export function disk(root) {
  const body=box(root,[4.15,4.26,.39],[0,0,0],0xae88ff,.16)
  box(root,[2.5,1.29,.41],[0,1.5,0],0x53427d)
  box(root,[2.03,1.25,.47],[.19,1.52,0],0xd8dcff)
  box(root,[.45,.94,.49],[.68,1.52,0],0x372949)
  for(const x of [-1.77,1.77]) box(root,[.23,.21,.42],[x,-1.77,0],0x392551)
  box(root,[3.1,2.53,.12],[0,-.72,.2],0xfff2ef)
  const colors=['#aa88ff','#f694c7','#71d6cf','#ffba77']
  const label=print(root,2.97,2.42,[0,-.72,.265],(c,item)=>{
    if(!item) return
    c.fillStyle=colors[item.index%4]
    c.fillRect(0,0,768,145)
    type(c,'KS  /  PROJECT  0'+(item.index+1),40,94,55,'#2a2042','monospace')
    const [brand,...rest]=item.title.split(' ')
    type(c,brand,30,300,99)
    type(c,rest.join(' ').replace(/^- /,''),30,394,61)
    for(let i=0;i<3;i++)c.fillRect(32,463+i*50,698,3)
  })
  let last=-1
  return {tilt:.12,update(item){
    if(item.index===last)return
    last=item.index
    body.material.color.set(colors[last%4])
    label.update(item)
  }}
}

export function mail(root) {
  box(root,[4.68,3.1,.35],[0,-.46,0],0x8666d5,.16)
  const letter=new T.Group()
  root.add(letter)
  box(letter,[4.12,2.6,.09],[0,0,.23],0xfff7ec)
  for(let i=0;i<3;i++)box(letter,[i===2?1.34:2.16,.08,.04],[-.52-(i===2 ? .41 : 0),.83-.27*i,.29],0xb899ec)
  print(letter,1,1,[1.22,.53,.3],c=>type(c,'♥',48,636,838,'#fd609f'))
  box(root,[4.68,2.98,.19],[0,-.52,.42],0xb498ff)
  function triangle(points,color,z){
    const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
    const part=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.045,bevelSize:.035,bevelThickness:.03}),
      new T.MeshStandardMaterial({color}))
    part.position.z=z
    root.add(part)
    return part
  }
  triangle([[-2.27,-1.95],[0,-.24],[2.27,-1.95]],0xd9c4ff,.54)
  const flap=triangle([[-2.27,0],[0,-1.69],[2.27,0]],0xe9d9ff,.66)
  flap.position.y=.99
  let open=0
  return {tilt:.13,update(value,t,still){
    open=still?Number(value):T.MathUtils.lerp(open,Number(value),.11)
    flap.rotation.x=-Math.min(1,open*1.65)*Math.PI
    flap.position.z=.66-.86*Math.min(1,open*1.65)
    letter.position.y=-.52+Math.max(0,open-.57)*3.4
    root.position.y=-open*.42
  }}
}
