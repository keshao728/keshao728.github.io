import { socials } from '../data/content'

export default function Footer(){
  return <footer>
    <div className="orbit-wrap">
      <a className="wordmark" href="#home"><img src="/images/logo.png" alt="" className="h-10 w-10 rounded-full"/>Kelly Shao</a>
      <div>{socials.map(({href,label})=><a href={href} key={label} target="_blank" rel="noreferrer">{label} ↗</a>)}</div>
      <small>© {new Date().getFullYear()} Kelly Shao</small>
    </div>
  </footer>
}
