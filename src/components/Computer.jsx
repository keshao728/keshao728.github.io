import {useContext} from 'react'
import {World} from './World'

export default function Computer(){
  const world=useContext(World)
  if(world.failed)return <img className="machine fallback" src="/images/banner/newpfp.webp" alt="Kelly Shao"/>
  return <button className="machine" aria-label="Change the computer’s expression"
    onClick={()=>world.current.click?.()}/>
}
