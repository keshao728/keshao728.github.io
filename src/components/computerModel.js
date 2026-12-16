import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

function display() {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 552
  const ctx = canvas.getContext('2d')
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  function draw(expression, blink) {
    const glass = ctx.createRadialGradient(384,260,25,384,260,440)
    glass.addColorStop(0,'#32215b')
    glass.addColorStop(.75,'#160f32')
    glass.addColorStop(1,'#09071d')
    ctx.fillStyle = glass
    ctx.fillRect(0,0,768,552)
    function pixel(x,y,w,h,color='#d9bcff') {
      ctx.shadowColor = color
      ctx.shadowBlur = 28
      ctx.fillStyle = color
      ctx.fillRect(x,y,w,h)
    }
    for(const x of [225,543]) {
      if(blink) pixel(x-40,245,80,22)
      else if(expression === 1) {
        ;['0110110','1111111','1111111','0111110','0011100','0001000'].forEach((row,i)=>
          [...row].forEach((p,j)=>{if(p==='1') pixel(x-63+j*18,176+i*18,18,18,'#ff86cd')}))
      } else if(expression === 2) {
        pixel(x-51,218,30,42)
        pixel(x-21,188,42,30)
        pixel(x+21,218,30,42)
      } else pixel(x-27,170,54,110)
      pixel(x+(x<384?-82:10),303,72,26,'#ff86c5')
    }
    pixel(302,313,32,36)
    pixel(434,313,32,36)
    pixel(334,349,100,30)
    ctx.shadowBlur = 0
    ctx.fillStyle='rgba(0,0,0,.22)'
    for(let i=0;i<552;i+=6) ctx.fillRect(0,i,768,2)
    const shine=ctx.createLinearGradient(0,0,80,240)
    shine.addColorStop(0,'rgba(214,206,255,.23)')
    shine.addColorStop(1,'transparent')
    ctx.fillStyle=shine
    ctx.fillRect(0,0,768,552)
    texture.needsUpdate=true
  }
  return {texture,draw}
}

function build(scene,screen) {
  const pc = new T.Group()
  scene.add(pc)
  function box(w,h,d,r,color,x,y,z,group=pc) {
    const mesh = new T.Mesh(new RoundedBoxGeometry(w,h,d,4,r),
      new T.MeshStandardMaterial({color,roughness:.38}))
    mesh.position.set(x,y,z)
    group.add(mesh)
    return mesh
  }
  box(3.5,3.48,2.08,.29,0x9573ed,0,0,-.28)
  box(3.56,3.56,.72,.25,0xc0a8ff,0,0,.75)
  box(3.51,3.5,.1,.05,0x594395,0,0,.39)
  box(3.12,2.42,.25,.125,0x7860af,0,.29,1.09)
  box(3,2.31,.24,.12,0x2b2047,0,.29,1.14)
  // Curved glass with rounded corners and a continuous UV map.
  const glass = new T.PlaneGeometry(2.88,2.15,64,64)
  const pos = glass.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i), y=pos.getY(i)
    const edge=Math.max(0,Math.abs(y)-.78)
    pos.setXYZ(i,x*(1-(.3-Math.sqrt(.09-edge*edge))/1.44),y,.15-.04*x*x-.05*y*y)
  }
  const face=new T.Mesh(glass,new T.MeshBasicMaterial({map:screen}))
  face.position.set(0,.29,1.264)
  pc.add(face)
  box(1.26,.126,.07,.035,0x55417f,.82,-1.26,1.11)
  box(1.16,.056,.04,.02,0x1b1331,.82,-1.25,1.14)
  for(let i=0;i<6;i++) box(.062,.31,.045,.022,0x57427d,-1.36+i*.14,-1.26,1.11)
  box(.19,.095,.05,.024,0x645289,1.29,-1.49,1.11)
  box(.13,.05,.05,.02,0x64ffc7,1.29,-1.49,1.13).material.emissive.set(0x49ff9a)
  for(const side of [-1,1]){
    box(.68,.24,1.23,.1,0x654aa5,side*1.06,-1.82,.03)
    for(let i=0;i<8;i++)box(.055,.74,.074,.026,0x47307f,side*1.746,-.95,.08-i*.13)
  }
  const sprites=[]
  function sprite(rows,color,x,y,z,size,angle){
    const group=new T.Group()
    rows.forEach((row,i)=>[...row].forEach((p,j)=>{
      if(p!==' ') box(size,size,size*1.55,.009,p==='+'?0xffe9fb:color,
        (j-(row.length-1)/2)*size,((rows.length-1)/2-i)*size,0,group)
    }))
    group.position.set(x,y,z)
    group.rotation.set(.14,-.34,angle)
    scene.add(group)
    sprites.push({group,y})
  }
  const star=['  *  ','  *  ',' *** ','*****',' *** ','  *  ','  *  ']
  sprite(star,0xffcd57,-2.45,1.57,.5,.114,-.17)
  sprite(star,0xffdd76,2.52,-1.35,1,.085,.23)
  return {pc,sprites,face}
}

export function makeComputer(group){
  const screen=display()
  const {pc,sprites,face}=build(group,screen.texture)
  face.material.transparent=true
  face.renderOrder=5
  const pixels=Array.from({length:22},(_,i)=>{
    const mesh=new T.Mesh(new T.BoxGeometry(.085,.085,.085),
      new T.MeshBasicMaterial({color:[0xff90cb,0xffde77,0xa991ff,0x68eddd][i%4]}))
    group.add(mesh)
    return mesh
  })
  let last='',start=-10,mood=0
  return {
    click(){mood=(mood+1)%3;start=performance.now()/1000},
    update(t,x,y,approach,opening,still){
      const blink=!still && t%4.8<.14 && approach<.2
      if(last!==mood+String(blink)){
        screen.draw(mood,blink)
        last=mood+String(blink)
      }
      const jump=still?0:Math.max(0,1-(t-start)*1.6)
      const free=1-approach
      pc.rotation.set((.17+y*.31)*free,(-.43+x*.48)*free,(.085+.034*Math.sin(t)+jump*.24)*free)
      pc.position.y=(.09*Math.sin(t*1.6)+.32*Math.sin(jump*Math.PI))*free
      // Once the glass fills the entire frustum, expose the world behind it.
      pc.children.forEach(part=>{part.visible=part===face||opening===0})
      face.material.opacity=1-opening
      sprites.forEach(({group,y},i)=>group.position.y=y+.11*Math.sin(t*2+i))
      pixels.forEach((pixel,i)=>{
        pixel.visible=jump>0 && approach<.2
        if(!pixel.visible)return
        const progress=1-jump
        const angle=i*2.4+start
        const radius=1.4+progress*(1.5+i%4*.24)
        pixel.position.set(Math.cos(angle)*radius,Math.sin(angle)*radius+.5-progress*progress,2)
        pixel.rotation.set(angle,progress*8,progress*5)
        pixel.scale.setScalar(Math.min(1,jump*3))
      })
    }
  }
}
