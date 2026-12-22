import React, {useEffect, useRef, useState} from 'react'

const FPS = 20, SIZE = 720

export default function Recording({canvas}) {
  const session = useRef(null)
  const [state,setState] = useState('ready')
  const [seconds,setSeconds] = useState(0)
  const [message,setMessage] = useState('GIFs have a transparent background and no sound. Record your voice separately and add it in your video editor.')
  useEffect(()=>()=>{const s=session.current;if(s){cancelAnimationFrame(s.frame);s.worker.terminate();session.current=null}},[])
  function finish(){
    const s=session.current
    if(!s || s.stopping)return
    s.stopping=true;cancelAnimationFrame(s.frame);setState('saving');setMessage('Creating your GIF. Please wait...')
    if(!s.count){s.worker.terminate();session.current=null;setState('ready');setMessage('No frames were captured. Please try again.');return}
    s.worker.postMessage({type:'finish'})
  }
  function start(){
    try{
      if(!canvas.current) throw Error('Character canvas is unavailable.')
      const worker=new Worker(new URL('./gif-worker.js',import.meta.url),{type:'module'})
      const frameCanvas=document.createElement('canvas');const source=canvas.current;const scale=SIZE/Math.max(source.width,source.height);frameCanvas.width=Math.max(1,Math.round(source.width*scale));frameCanvas.height=Math.max(1,Math.round(source.height*scale))
      const ctx=frameCanvas.getContext('2d',{willReadFrequently:true});if(!ctx){worker.terminate();throw Error('Could not start frame capture.')}
      const s={worker,frame:0,count:0,last:0,start:performance.now(),stopping:false};session.current=s
      worker.onmessage=({data})=>{
        if(session.current!==s)return
        if(data.type==='error'){worker.terminate();session.current=null;setState('ready');setMessage('Could not create GIF: '+data.error);return}
        if(data.type==='finished'){
          const url=URL.createObjectURL(new Blob([data.bytes],{type:'image/gif'}));const link=document.createElement('a');link.href=url;link.download='visi-transparent.gif';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
          worker.terminate();session.current=null;setState('ready');setMessage('Your transparent GIF was downloaded. It has no sound.')
        }
      }
      worker.onerror=()=>{worker.terminate();session.current=null;setState('ready');setMessage('GIF creation failed. Try a shorter recording.')}
      setSeconds(0);setState('recording');setMessage('Recording. Press Stop to download your GIF.')
      function capture(now){
        if(session.current!==s||s.stopping)return
        if(!s.last || now-s.last>=1000/FPS){
          s.last=now;const {width,height}=frameCanvas;ctx.clearRect(0,0,width,height);ctx.filter=getComputedStyle(canvas.current).filter;ctx.drawImage(canvas.current,0,0,width,height)
          const image=ctx.getImageData(0,0,width,height);worker.postMessage({type:'frame',buffer:image.data.buffer,width,height,delay:Math.round(1000/FPS)},[image.data.buffer]);s.count++;setSeconds(Math.floor((now-s.start)/1000))
        }
        s.frame=requestAnimationFrame(capture)
      }
      s.frame=requestAnimationFrame(capture)
    }catch(error){setState('ready');setMessage('Could not start recording: '+error.message)}
  }
  return <section className="recording"><h2>Record your character</h2><button onClick={state==='recording'?finish:start} disabled={state==='saving'}>{state==='recording'?`Stop and download (${seconds}s)`:state==='saving'?'Creating GIF…':'Start recording'}</button><p role="status">{message}</p></section>
}
