import React, {useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {createVisi,FIGURE_NAMES,FEELING_NAMES} from './visi-main/src/react/index.ts'
import {mount} from './visi-main/src/core/render.ts'
import Recording from './Recording.jsx'
import './style.css'

const overlay = new URLSearchParams(window.location.search).has('overlay')
if (overlay) document.body.classList.add('overlay-mode')
const palettes = [['Original',0],['Sunset',30],['Gold',60],['Lime',95],['Emerald',135],['Aqua',170],['Ocean',205],['Indigo',240],['Violet',280],['Rose',320]]

function App(){
 const [visi]=useState(()=>createVisi({figure:'sprout',restingMood:'delighted',followPointer:false,spikiness:0.12}))
 const canvas=useRef(null),renderer=useRef(null),audio=useRef(null),gain=useRef(4)
 const [figure,setFigure]=useState('sprout'),[feeling,setFeeling]=useState('delighted'),[color,setColor]=useState(0),[background,setBackground]=useState('transparent'),[sensitivity,setSensitivity]=useState(4)
 const [running,setRunning]=useState(false),[volume,setVolume]=useState(0),[message,setMessage]=useState('VISI is animated. Start the microphone to react to your voice.')
 gain.current=sensitivity
 useEffect(()=>{try{renderer.current=mount(canvas.current,visi,{framing:'bust',still:false})}catch(e){setMessage('WebGL could not start. Enable browser hardware acceleration and reload. '+e.message)}return()=>{renderer.current?.destroy();const a=audio.current;if(a){cancelAnimationFrame(a.frame);a.stream.getTracks().forEach(t=>t.stop());a.context.close()}}},[visi])
 function stop(){const a=audio.current;audio.current=null;if(a){cancelAnimationFrame(a.frame);a.stream.getTracks().forEach(t=>t.stop());a.context.close()}visi.voice(null);visi.setSpikiness(0.12);visi.idle();renderer.current?.update({framing:'bust',still:false,target:{x:0,y:0}});setRunning(false);setVolume(0);setMessage('Microphone off. VISI remains animated.')}
 async function start(){let stream,context;try{
  if(!navigator.mediaDevices?.getUserMedia)throw Error('Microphone unavailable. Open http://127.0.0.1:4175/.')
  stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:true,autoGainControl:true}})
  context=new AudioContext();await context.resume();const analyser=context.createAnalyser();analyser.fftSize=1024;analyser.smoothingTimeConstant=.55;context.createMediaStreamSource(stream).connect(analyser)
  const samples=new Float32Array(analyser.fftSize),a={stream,context,frame:0,level:0,spikes:0.12};audio.current=a
  stream.getAudioTracks().forEach(t=>t.addEventListener('ended',()=>{if(audio.current===a)stop()},{once:true}));visi.speak();setRunning(true);setMessage('Microphone on. Speak normally, then get louder to make the spikes grow.')
  function tick(time){if(audio.current!==a)return;analyser.getFloatTimeDomainData(samples);let sum=0;for(const v of samples)sum+=v*v;const level=Math.min(1,Math.max(0,(Math.sqrt(sum/samples.length)-.006)*gain.current*4));a.level+=(level-a.level)*.3;visi.voice(a.level);setVolume(a.level);const spikeTarget=0.12+0.88*Math.min(1,Math.max(0,(a.level-0.22)/0.5));a.spikes+=(spikeTarget-a.spikes)*(spikeTarget>a.spikes?0.3:0.06);visi.setSpikiness(a.spikes);a.frame=requestAnimationFrame(tick)}a.frame=requestAnimationFrame(tick)
 }catch(e){stream?.getTracks().forEach(t=>t.stop());context?.close();setMessage('Could not start microphone: '+e.message)}}
 return <main><header><div><h1>VISI Voice</h1><p>The original VISI character for your videos.</p></div><span>LIVE ANIMATION</span></header><div className="layout"><section className="stage" style={{background}}><canvas ref={canvas} style={{filter:`hue-rotate(${color}deg)`}} aria-label="Animated VISI character"/></section><aside><h2>Bring VISI to life</h2><p>Turn on your microphone and talk. VISI reacts to your voice in real time.</p><button onClick={running?stop:start}>{running?'Stop microphone':'Start microphone'}</button><div className="meter"><div style={{width:`${volume*100}%`}}/></div><p role="status">{message}</p><label>Voice sensitivity: {sensitivity}×<input type="range" min="1" max="10" step="0.5" value={sensitivity} onChange={e=>setSensitivity(+e.target.value)}/></label><label>Character<select value={figure} onChange={e=>{setFigure(e.target.value);visi.character({figure:e.target.value})}}>{FIGURE_NAMES.map(name=><option key={name} value={name}>{name}</option>)}</select></label><label>Emotion<select value={feeling} onChange={e=>{setFeeling(e.target.value);visi.feel(e.target.value)}}>{FEELING_NAMES.map(name=><option key={name} value={name}>{name}</option>)}</select></label><label>Color preset<select value={color} onChange={e=>setColor(Number(e.target.value))}>{palettes.map(([name,degrees])=><option key={name} value={degrees}>{name}</option>)}</select></label><label>Background<select value={background} onChange={e=>setBackground(e.target.value)}><option value="#ffffff">White</option><option value="transparent">No background (transparent)</option><option value="#00ff00">Green screen</option><option value="#10111a">Dark</option></select></label>{background==='transparent'&&<p className="note">The character canvas is transparent. Regular window capture still shows the page behind it; use a browser source that supports transparency or use green screen for window capture.</p>}<Recording canvas={canvas}/><p className="note">Record this window and your microphone with OBS or your screen recorder. Audio is processed locally.</p></aside></div></main>
}
createRoot(document.getElementById('root')).render(<App/>)
