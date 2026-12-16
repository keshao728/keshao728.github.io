import * as T from 'three'
export function makeHeart(){
  const heart=new T.Group()
  const rows=[' **   ** ','*++******','*+*******','*********',' ******* ','  *****  ','   ***   ','    *    ']
  const block=new T.BoxGeometry(.112,.112,.18)
  const pink=new T.MeshStandardMaterial({color:0xff62b5,roughness:.32})
  const shine=new T.MeshStandardMaterial({color:0xffe5fa})
  rows.forEach((row,i)=>[...row].forEach((cell,j)=>{
    if(cell===' ')return
    const pixel=new T.Mesh(block,cell==='+'?shine:pink)
    pixel.position.set((j-4)/9,(3.5-i)/9,0)
    heart.add(pixel)
  }))
  return heart
}
