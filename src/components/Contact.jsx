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
  return <section className="chapter" id="contact">
    <div className="orbit-wrap spread">
      <div className="story">
        <p className="kicker">04 / Contact</p>
        <h2>Say hello<span>.</span></h2>
        <ObjectView kind="mail" value={open}
          action={()=>setOpen(!open)} label={open?'Close envelope':'Open envelope'}
          hint={open?'Close letter':'Open letter'}/>
        <div className="flex justify-center"><CopyEmail/></div>
      </div>
      <form onSubmit={handleSubmit} onFocus={()=>setOpen(true)}>
        <label>Your name<input name="name" autoComplete="name" required/></label>
        <label>Email address<input name="email" type="email" autoComplete="email" required/></label>
        <label>Message<textarea name="message" rows={5} placeholder="Say hi, ask a question or share something fun…" required/></label>
        <button type="submit" className="send" disabled={status==='sending'}>
          {status==='sending'?'Sending…':'Send message ↗'}
        </button>
        <div role="status">
          {status==='success' && 'Message sent. Thanks for reaching out!'}
          {status==='error' && 'Sending failed. Please try again or email me directly.'}
        </div>
      </form>
    </div>
  </section>
}
