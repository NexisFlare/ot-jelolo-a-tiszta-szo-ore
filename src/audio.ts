let ctx: AudioContext | null = null
let muted = false

export function setMuted(next: boolean) {
  muted = next
}

export function unlockAudio() {
  if (typeof window === 'undefined') return
  if (!ctx) ctx = new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
}

function tone(
  frequency: number,
  start: number,
  duration: number,
  type: OscillatorType,
  gainValue: number,
) {
  if (!ctx) return
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.value = frequency
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(start)
  osc.stop(start + duration + 0.02)
}

export function playHit() {
  if (muted) return
  unlockAudio()
  if (!ctx) return
  const now = ctx.currentTime
  tone(523.25, now, 0.18, 'sine', 0.08)
  tone(659.25, now + 0.08, 0.22, 'triangle', 0.06)
  tone(783.99, now + 0.16, 0.28, 'sine', 0.05)
}

export function playMiss() {
  if (muted) return
  unlockAudio()
  if (!ctx) return
  const now = ctx.currentTime
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.18, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length)
  }
  const noise = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  noise.buffer = buffer
  filter.type = 'lowpass'
  filter.frequency.value = 700
  gain.gain.value = 0.05
  noise.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  noise.start(now)
  tone(140, now, 0.16, 'sine', 0.04)
}

export function playTriumph() {
  if (muted) return
  unlockAudio()
  if (!ctx) return
  const now = ctx.currentTime
  tone(392.0, now, 0.35, 'sine', 0.06)
  tone(493.88, now + 0.05, 0.38, 'triangle', 0.05)
  tone(587.33, now + 0.1, 0.42, 'sine', 0.05)
  tone(783.99, now + 0.16, 0.5, 'sine', 0.045)
}
