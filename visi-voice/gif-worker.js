import { GIFEncoder, quantize, applyPalette } from 'gifenc'

let gif = GIFEncoder()
self.onmessage = ({data}) => {
  try {
    if (data.type === 'frame') {
      const rgba = new Uint8ClampedArray(data.buffer)
      const palette = quantize(rgba, 255)
      const pixels = applyPalette(rgba, palette)
      const transparentIndex = palette.length
      palette.push([0, 0, 0])
      for (let i = 0; i < pixels.length; i++) if (rgba[i * 4 + 3] < 128) pixels[i] = transparentIndex
      gif.writeFrame(pixels, data.width, data.height, {palette, transparent:true, transparentIndex, delay:data.delay, dispose:2, repeat:0})
    } else if (data.type === 'finish') {
      gif.finish()
      const bytes = gif.bytes()
      self.postMessage({type:'finished', bytes}, [bytes.buffer])
    }
  } catch (error) { self.postMessage({type:'error', error:error.message}) }
}
