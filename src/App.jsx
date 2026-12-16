import {lazy,Suspense,useCallback,useEffect,useState} from 'react'
import {WorldProvider} from './components/World'
import Navbar from './components/Navbar'
import Header from './components/Header'
import Desktop,{apps} from './components/Desktop'
import './components/chapters.css'

const Journey=lazy(()=>import('./components/Journey'))
const routes=['home','desktop',...apps.map(a=>a.id)]
const without=(list,id)=>list.filter(item=>item!==id)

export default function App(){
  // Bottom to top. Minimizing leaves the app mounted with its local state.
  const [windows,setWindows]=useState({stack:[],minimized:[]})
  const focus=useCallback(id=>{
    setWindows(({stack,minimized})=>({
      stack:[...without(stack,id),id],minimized:without(minimized,id)
    }))
  },[])
  const go=useCallback((route,push=true)=>{
    if(!routes.includes(route))return
    if(push&&location.hash!=='#'+route)history.pushState(null,'','#'+route)
    if(route==='desktop'||route==='home'){
      setWindows(({stack,minimized})=>({stack:[],minimized:[...minimized,...stack]}))
    }else focus(route)
    const target=document.getElementById(route==='home'?'home':'desktop')
    window.scrollTo({top:target.getBoundingClientRect().top+scrollY,behavior:push?'auto':'instant'})
  },[focus])
  const raise=useCallback(id=>{
    history.replaceState(null,'','#'+id)
    focus(id)
  },[focus])
  const hide=useCallback((id,minimize)=>{
    const stack=without(windows.stack,id)
    const minimized=without(windows.minimized,id)
    if(minimize)minimized.push(id)
    setWindows({stack,minimized})
    history.replaceState(null,'','#'+(stack.at(-1)||'desktop'))
  },[windows])

  useEffect(()=>{
    function restore(){go(location.hash.slice(1)||'home',false)}
    function follow(e){
      const link=e.target.closest('a[href^="#"]')
      if(!link||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
      const route=link.hash.slice(1)
      if(!routes.includes(route))return
      e.preventDefault()
      go(route)
    }
    restore()
    window.addEventListener('hashchange',restore)
    document.addEventListener('click',follow)
    return ()=>{
      window.removeEventListener('hashchange',restore)
      document.removeEventListener('click',follow)
    }
  },[go])
  return <>
    <Navbar/>
    <WorldProvider>
      <Suspense fallback={null}><Journey/></Suspense>
      <Header/>
      <a hidden className="enter-desktop" href={'#'+(windows.stack.at(-1)||'desktop')}>
        <span>Enter desktop ↓</span>
      </a>
      <Desktop {...windows} go={go} focus={raise} hide={hide}/>
    </WorldProvider>
  </>
}
