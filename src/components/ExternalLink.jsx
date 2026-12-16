import {useId,useState} from 'react'

export default function ExternalLink({href,children}){
  const id=useId()
  const [visible,show]=useState(false)
  function reveal(e){
    const link=e.currentTarget
    const bounds=link.closest('.file-detail,.window-body').getBoundingClientRect()
    const r=link.getBoundingClientRect()
    const center=r.left+r.width/2
    const shift=Math.max(bounds.left+90-center,Math.min(0,bounds.right-90-center))
    link.style.setProperty('--shift',shift+'px')
    show(true)
  }
  return <a className="external-link" href={href} target="_blank" rel="noopener noreferrer"
    aria-label={children} aria-describedby={id} onFocus={reveal} onBlur={()=>show(false)}
    onMouseEnter={reveal} onMouseLeave={()=>show(false)}
    onKeyDown={e=>{
      if(e.key==='Escape'&&visible){e.preventDefault();show(false)}
    }}>
    {children} <span aria-hidden="true">↗</span>
    <span role="tooltip" id={id} data-visible={visible}>Opens in a new tab</span>
  </a>
}
