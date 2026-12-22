import React, { useEffect, useRef, useState } from 'react'

export default function VoiceControl({ visi, onActivity, onStart }) {
  const [active, setActive] = useState(false)
  const [level, setLevel] = useState(0)
  const [error, setError] = useState('')
  const [sensitivity, setSensitivity] = useState(3)
  const resources = useRef(null)
  const gain = useRef(sensitivity)
  gain.current = sensitivity
  function stop() {
    const r = resources.current
    resources.current = null
    if (r) { cancelAnimationFrame(r.frame); r.stream.getTracks().forEach(track => track.stop()); r.context.close() }
    visi.voice(null); onActivity('idle'); setActive(false); setLevel(0)
  }
  useEffect(() => () => { const r=resources.current; if(r){cancelAnimationFrame(r.frame); r.stream.getTracks().forEach(t=>t.stop()); r.context.close(); visi.voice(null)} }, [visi])
  async function start() {
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false, noiseSuppression:true, autoGainControl:true}})
      const context = new AudioContext()
      const source = context.createMediaStreamSource(stream)
      const analyser = context.createAnalyser(); analyser.fftSize=1024; analyser.smoothingTimeConstant=0.65
      source.connect(analyser)
      const data = new Float32Array(analyser.fftSize)
      const r = {stream,context,frame:0,lastGesture:0,smoothed:0}; resources.current=r
      stream.getAudioTracks().forEach(track => track.addEventListener('ended', stop, {once:true}))
      onStart(); onActivity('speaking'); setActive(true)
      function update(now) {
        if(resources.current!==r) return
        analyser.getFloatTimeDomainData(data)
        let sum=0; for(const sample of data) sum+=sample*sample
        const volume=Math.min(1, Math.max(0,(Math.sqrt(sum/data.length)-0.008)*gain.current*4))
        r.smoothed += (volume-r.smoothed)*0.3
        visi.voice(r.smoothed); setLevel(r.smoothed)
        if(r.smoothed > 0.12 && now-r.lastGesture > 1100){visi.accent('soft-nod',{size:Math.min(1.6,0.6+r.smoothed)});r.lastGesture=now}
        r.frame=requestAnimationFrame(update)
      }
      r.frame=requestAnimationFrame(update)
    } catch (err) { stop(); setError('Microphone access failed. Allow microphone access in your browser and check that a microphone is connected. '+(err.message || '')) }
  }
  return <section className="voice-panel"><div><div className="eyebrow">VOICE PERFORMANCE</div><h2>Animate with your microphone</h2><p className="hint">Speak naturally and your character will move and nod. Your audio stays on this computer; use OBS or your screen recorder to capture your video.</p></div><div className="voice-controls"><button className="primary" onClick={active?stop:start}>{active?'Stop microphone':'Start microphone'}</button><label>Sensitivity <input aria-label="Microphone sensitivity" type="range" min="1" max="10" step="0.5" value={sensitivity} onChange={e=>setSensitivity(Number(e.target.value))}/> {sensitivity}×</label></div><div className="voice-meter" role="meter" aria-label="Microphone level" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(level*100)}><div style={{width:`${level*100}%`}}/></div><p className="hint">{active?'Microphone on — speak to animate.':'Microphone off. Your browser will ask for permission when you start.'}</p>{error&&<p className="voice-error" role="alert">{error}</p>}</section>
}
