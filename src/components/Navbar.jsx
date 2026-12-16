import { useEffect, useState } from 'react'
import { navLinks } from '../data/content'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const active='#home'
  const [away,setAway]=useState(false)
  useEffect(()=>{
    function update(){
      const hidden=scrollY>Math.max(50,document.getElementById('desktop').offsetTop-innerHeight+65)
      setAway(hidden)
      if(hidden)setOpen(false)
    }
    update()
    window.addEventListener('scroll',update,{passive:true})
    window.addEventListener('resize',update)
    return ()=>{
      window.removeEventListener('scroll',update)
      window.removeEventListener('resize',update)
    }
  },[])

  return (
    <header className={'fixed inset-x-0 top-0 z-50 transition-all duration-300 '+(away?'invisible -translate-y-full opacity-0':'')}>
      <div className="orbit-wrap orbit-nav">
        <a className="wordmark" href="#home" onClick={()=>setOpen(false)}>
          <img src="/images/logo.png" alt="" className="h-10 w-10 rounded-full ring-1 ring-brand/40" />
          Kelly Shao
        </a>
        <nav className="hidden lg:flex gap-10">
          {navLinks.map(link=><a key={link.href} href={link.href} aria-current={active===link.href?'location':undefined}>{link.label}</a>)}
        </nav>
        {/* <a className="resume" href="/images/KellyShaoResume.pdf" target="_blank" rel="noreferrer">Resume <span>↗</span></a> */}
        {/* Mobile toggle */}
        <button
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 lg:hidden"
        >
          <span className={`h-0.5 w-5 rounded bg-white transition-all ${open ? 'translate-y-2 rotate-45' : ''}`} />
          <span className={`h-0.5 w-5 rounded bg-white transition-all ${open ? 'opacity-0' : ''}`} />
          <span className={`h-0.5 w-5 rounded bg-white transition-all ${open ? '-translate-y-2 -rotate-45' : ''}`} />
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <nav className="border-t border-white/10 bg-[#0a0a14]/95 backdrop-blur-xl lg:hidden">
          <ul className="container flex flex-col py-3">
            {navLinks.map((link, i) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-3 font-mono text-sm transition-colors ${
                    active === link.href
                      ? 'bg-brand/15 text-brand-light'
                      : 'text-gray-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="text-xs text-brand/60">0{i + 1}.</span>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
