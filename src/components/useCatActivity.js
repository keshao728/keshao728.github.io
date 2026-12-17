import {useEffect,useRef,useState} from 'react'

// The desktop stays mounted behind the hero. Only schedule antics while it's in view.
export function useIdleCat(cat,enabled,mood){
  const [action,setAction]=useState(null)
  const turn=useRef({day:0,night:0})
  useEffect(()=>{
    if(!enabled)return
    const pet=cat.current,desktop=pet.closest('#desktop')
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    const period=mood==='nap'?'night':'day'
    const choices=period==='night'?['dream','stretch']:['firefly','stretch','wash']
    let timer
    function schedule(delay){
      clearTimeout(timer)
      setAction(null)
      if(document.hidden||desktop.inert||reduced.matches||!pet.offsetWidth)return
      timer=setTimeout(()=>{
        if(pet.hasAttribute('data-curious')||pet.dataset.pose)return schedule(3500)
        const next=choices[turn.current[period]++%choices.length]
        setAction(next)
        timer=setTimeout(()=>schedule(10500+Math.random()*9500),next==='wash'?2300:4200)
      },delay)
    }
    function restart(){schedule(6500)}
    const observer=new MutationObserver(restart)
    observer.observe(desktop,{attributes:true,attributeFilter:['inert']})
    observer.observe(pet,{attributes:true,attributeFilter:['data-curious']})
    document.addEventListener('visibilitychange',restart)
    reduced.addEventListener('change',restart)
    window.addEventListener('resize',restart)
    restart()
    return ()=>{
      clearTimeout(timer)
      observer.disconnect()
      document.removeEventListener('visibilitychange',restart)
      reduced.removeEventListener('change',restart)
      window.removeEventListener('resize',restart)
    }
  },[cat,enabled,mood])
  return enabled?action:null
}
