import { ref } from 'vue'

const SOUND_KEY = 'typing-game-sound'

// Each sound is a short burst of filtered noise (the click) over a low tone (the body).
const SOUNDS = {
  key: { click: 2600, tone: 190, length: 0.045, volume: 0.35 },
  space: { click: 1500, tone: 120, length: 0.07, volume: 0.4 },
  erase: { click: 2000, tone: 160, length: 0.035, volume: 0.2 },
  miss: { click: 450, tone: 85, length: 0.13, volume: 0.6 },
}

const enabled = ref(localStorage.getItem(SOUND_KEY) === 'on')
let context
let noise

function setUp() {
  context = new AudioContext({ latencyHint: 'interactive' })
  noise = context.createBuffer(1, context.sampleRate * 0.2, context.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
}

function fadeOut(volume, length) {
  const gain = context.createGain()
  gain.gain.setValueAtTime(volume, context.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + length)
  gain.connect(context.destination)
  return gain
}

function play(name) {
  if (!enabled.value) return
  if (!context) setUp()
  if (context.state === 'suspended') context.resume()

  const { click, tone, length, volume } = SOUNDS[name]
  const pitch = 0.92 + Math.random() * 0.16 // vary it, so fast typing doesn't sound robotic
  const end = context.currentTime + length

  const source = context.createBufferSource()
  const filter = context.createBiquadFilter()
  source.buffer = noise
  filter.type = 'bandpass'
  filter.frequency.value = click * pitch
  source.connect(filter).connect(fadeOut(volume, length))
  source.start()
  source.stop(end)

  const body = context.createOscillator()
  body.frequency.value = tone * pitch
  body.connect(fadeOut(volume * 0.5, length))
  body.start()
  body.stop(end)
}

function toggle() {
  enabled.value = !enabled.value
  localStorage.setItem(SOUND_KEY, enabled.value ? 'on' : 'off')
  play('key') // a preview when turning it on
}

export function useSound() {
  return { enabled, play, toggle }
}
