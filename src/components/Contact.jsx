import { useState } from 'react'
import ObjectView from './ObjectView'

import CopyEmail from './CopyEmail'

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mqkjrjlw'

export default function Contact() {
  const [status, setStatus] = useState('idle') // idle | sending | success | error

  async function handleSubmit(e) {
    e.preventDefault()
    setStatus('sending')
    const form = e.target
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      })
      if (res.ok) {
        setStatus('success')
        form.reset()
        setOpen(false)
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
  }

  const [open,setOpen]=useState(false)
  return <section className="compose-app" id="contact">
    <form onSubmit={handleSubmit} onFocus={e=>{if(e.target.matches('input, textarea'))setOpen(true)}}
      onChange={()=>{if(status==='success')setStatus('idle')}}>
      <div className="compose-heading">
        <div>
          <h2>New message</h2>
          <div className="recipient"><span>To</span><CopyEmail compact/></div>
        </div>
        <ObjectView kind="mail" value={open}
          action={()=>setOpen(!open)} label={open?'Close envelope':'Open envelope'}
          hint={open?'Close':'Open'}/>
      </div>
      <label><span>From</span><input name="name" aria-label="Your name" autoComplete="name" placeholder="Your name" required readOnly={status==='sending'}/></label>
      <label><span>Reply to</span><input name="email" aria-label="Email address" type="email" autoComplete="email" placeholder="you@example.com" required readOnly={status==='sending'}/></label>
      <textarea name="message" rows={5} aria-label="Message" placeholder="Say hi, ask a question or share something fun…" required readOnly={status==='sending'}/>
      <div className="send-bar">
        <div role="status">
          {status==='success' && 'Message sent. Thanks for reaching out!'}
          {status==='error' && 'Couldn’t send. Try again or use my email above.'}
        </div>
        <button type="submit" disabled={status==='sending'}>
          <i aria-hidden="true" className="fa-solid fa-paper-plane"/> {status==='sending'?'Sending…':'Send message'}
        </button>
      </div>
    </form>
  </section>
}
