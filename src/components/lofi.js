// Original arrangements. Chords contain the bass note and a right-hand voicing.
// Render once on a worker so the beat stays in time under animation or tab throttling.
export const tracks=[
  {title:'Window Seat',bpm:74,color:'#ff97bb',
    chords:[[41,57,60,64,67],[40,55,59,62,67],[38,53,57,60,64],[43,53,57,59,64],
      [36,52,55,59,62],[45,55,60,64,71],[38,53,57,60,64],[43,53,57,60,62]],
    melody:[[0,67,71,72,0,76,74,0],[0,0,71,67,0,64,0,0],[69,0,0,72,76,0,74,72],[71,0,0,69,0,0,0,0]]},
  {title:'Rain on Market',bpm:66,color:'#7ee6da',
    chords:[[38,53,57,60,64],[43,53,57,59,62],[36,52,55,59,62],[41,52,57,60,64],
      [35,53,57,62,65],[40,56,59,62,65],[33,52,55,59,60],[45,55,59,60,64]],
    melody:[[76,0,0,72,0,69,0,0],[71,0,74,0,0,0,67,69],[71,0,0,67,0,64,0,0],[0,0,64,67,69,0,0,0]]},
  {title:'Afterglow',bpm:82,color:'#ffcd7e',
    chords:[[39,55,58,62,65],[43,53,58,62,69],[41,56,60,63,67],[46,56,60,62,65],
      [39,55,58,62,65],[36,55,58,63,67],[41,56,60,63,67],[46,53,56,60,62]],
    melody:[[70,0,74,77,0,0,75,74],[0,70,0,67,0,0,65,0],[0,68,72,0,75,0,0,72],[70,0,0,65,0,0,0,0]]},
  {title:'Matcha Break',bpm:88,color:'#b3ee99',feel:'bossa',
    chords:[[43,54,57,59,62],[40,55,59,62,66],[45,55,59,60,64],[38,54,57,60,64],
      [35,54,57,62,66],[40,56,59,62,65],[45,55,59,60,64],[38,54,57,60,64]],
    melody:[[0,71,74,0,0,69,71,0],[67,0,0,66,64,0,0,0],[0,64,67,0,71,72,0,67],[66,0,0,69,0,64,0,0]]},
  {title:'Fog Lanterns',bpm:70,color:'#92c9ff',feel:'chimes',
    chords:[[37,53,56,60,63],[41,51,56,60,63],[46,53,56,61,65],[44,51,55,58,63],
      [42,53,56,58,61],[37,53,56,60,63],[39,54,58,61,65],[44,54,58,60,63]],
    melody:[[80,0,0,0,75,0,0,0],[0,0,72,0,0,68,0,0],[73,0,0,0,77,0,0,0],[0,0,75,0,0,0,70,0]]},
  {title:'Catnap',bpm:62,color:'#d6afff',feel:'sleep',
    chords:[[41,52,55,57,60],[41,52,55,57,60],[40,50,55,59,62],[45,52,55,59,60],
      [38,53,57,60,64],[43,53,57,60,62],[36,52,55,59,62],[36,52,55,57,62]],
    melody:[[0,0,64,0,67,0,69,0],[0,0,0,0,67,0,0,0],[62,0,0,0,0,64,0,0],[60,0,0,0,0,0,0,0]]}
]
export const rate=24000
export const duration=track=>24*4*60/track.bpm

export function renderTrack(index){
  const track=tracks[index],beat=60/track.bpm
  const bossa=track.feel==='bossa',chimes=track.feel==='chimes',sleep=track.feel==='sleep'
  const length=Math.ceil(rate*duration(track))
  const left=new Float32Array(length),right=new Float32Array(length)
  let seed=728+index
  function noise(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/2147483648-1
  }
  const tau=2*Math.PI
  const cache=new Map()
  // Soft electric piano, muted bass and a glassy, delayed top line.
  function instrument(note,voice){
    const id=voice+note
    if(cache.has(id))return cache.get(id)
    const pitch=440*2**((note-69)/12)
    const bass=voice==='bass',lead=voice==='lead'
    const result=new Float32Array(rate*(bass?1.45:lead?2:3))
    for(let i=0;i<result.length;i++){
      const t=i/rate
      const phase=tau*pitch*t+.16*Math.sin(20*t)
      const decay=Math.exp(-t*(bass?2.6:bossa?3.6:sleep?1.1:lead?2.2:1.45))
      const attack=Math.min(1,t*(sleep&&!bass?7:lead?36:80))
      const tone=bass?Math.sin(phase)+.22*Math.sin(phase*2):
        chimes&&lead?Math.sin(phase)+.24*decay*Math.sin(phase*2.71):
        bossa?Math.sin(phase)+.31*decay*Math.sin(phase*2)+.12*decay*Math.sin(phase*3):
        sleep?Math.sin(phase)+.32*Math.sin(phase*.996):
        Math.sin(phase+.6*decay*Math.sin(phase*2.003))+.26*Math.sin(phase*1.003)+.08*decay*Math.sin(phase*4.01)
      result[i]=tone*attack*decay*Math.min(1,(result.length-i)/1200)
    }
    cache.set(id,result)
    return result
  }
  function hit(sample,time,volume,pan=0){
    const start=Math.round(time*beat*rate)
    for(let i=0;i<sample.length&&start+i<length;i++){
      const a=sample[i]*volume
      left[start+i]+=a*(1-pan)
      right[start+i]+=a*(1+pan)
    }
  }
  const kick=new Float32Array(rate*.5),rim=new Float32Array(rate*.27),hat=new Float32Array(rate*.12)
  let prev=0,filtered=0
  for(let i=0;i<kick.length;i++){
    const t=i/rate,n=noise(),air=n-prev
    prev=n
    filtered+=.4*(n-filtered)
    kick[i]=Math.sin(tau*(49*t+2.25*(1-Math.exp(-36*t))))*Math.exp(-11*t)
    if(i<rim.length)rim[i]=(.48*Math.sin(tau*184*t)+filtered)*Math.exp(-19*t)
    if(i<hat.length)hat[i]=air*Math.exp(-44*t)
  }
  for(let bar=0;bar<24;bar++){
    const time=bar*4
    const [low,...notes]=track.chords[bar%8]
    const drop=bar<2||bar===15||bar>=22
    const swing=bossa ? .018 : chimes ? .035 : sleep ? .074 : .054+.012*index
    notes.forEach((m,i)=>{
      if(bossa){
        for(const offset of (bar%2?[.5,2,3.5]:[0,1.5,3]))
          hit(instrument(m,'keys'),time+offset+i*.012,.075,(i-1.5)*.15)
        return
      }
      if(chimes){
        hit(instrument(m,'keys'),time+i*.5,.092,(i-1.5)*.25)
        hit(instrument(m,'keys'),time+2+(3-i)*.5,.058,(1.5-i)*.25)
        return
      }
      hit(instrument(m,'keys'),time+i*.018,.064+i*.005,(i-1.5)*.17)
      if(bar%2===0||index===2)hit(instrument(m,'keys'),time+2.5+swing+i*.013,.038,(1.5-i)*.14)
    })
    if(bar>0){
      hit(instrument(low,'bass'),time,.22)
      hit(instrument(low+(bar%3===0?7:0),'bass'),time+2+(bar%2?.5+swing:0),.155)
    }
    if(!drop){
      hit(kick,time,sleep ? .15 : .36)
      if(!sleep)hit(kick,time+(bossa?2:bar%2?2.56:1.57),.27)
      if(!sleep&&(index===2||bar%4===3))hit(kick,time+3.56,.16)
      for(const offset of (sleep?[2.04]:bossa?[1,2.5]:[1.035,3.035]))hit(rim,time+offset,sleep ? .06 : .18,-.06)
      if(!sleep)for(let j=0;j<8;j++)hit(hat,time+j/2+(j%2?swing:0)+.009,(j%2?.025:.043)+noise()*.006,.23)
    }
    if(bar<2||bar===7||bar===14||bar===23)continue
    const phrase=track.melody[bar%4]
    phrase.forEach((m,j)=>{
      if(!m||bar%8===5&&j>4)return
      const note=bar>=8&&bar<16?notes[j%4]+(sleep?0:12):m
      const sample=instrument(note,'lead')
      const when=time+j*.5+(j%2?swing:0)+.035
      hit(sample,when,.086,.07)
      hit(sample,when+.75,.028,-.46)
      hit(sample,when+1.5,.012,.46)
    })
  }
  // Tape-like soft limiting, gentle low-pass and stereo room reflections.
  let l=0,r=0,hiss=0
  for(let i=0;i<length;i++){
    hiss+=.08*(noise()-hiss)
    const bed=hiss*(index===1?.028:.009)
    l+=.57*(left[i]+bed+(right[i-3421]||0)*.105-l)
    r+=.57*(right[i]+bed+(left[i-4831]||0)*.105-r)
    const fade=Math.min(1,i/(rate*.6),(length-i)/(2*rate))
    left[i]=fade*Math.tanh(l*1.55)*.84
    right[i]=fade*Math.tanh(r*1.55)*.84
  }
  return [left,right]
}
