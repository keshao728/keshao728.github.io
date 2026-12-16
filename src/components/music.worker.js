import {renderTrack} from './lofi'

self.onmessage=({data:index})=>{
  const channels=renderTrack(index)
  self.postMessage({index,channels},channels.map(channel=>channel.buffer))
}
