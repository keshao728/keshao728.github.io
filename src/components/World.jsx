import {createContext,useRef,useState} from 'react'

export const World=createContext(null)

export function WorldProvider({children}){
  const {current}=useRef({})
  const [failed,setFailed]=useState(false)
  return <World.Provider value={{current,failed,setFailed}}>
    <main className={failed ? undefined : 'flying'}>{children}</main>
  </World.Provider>
}
