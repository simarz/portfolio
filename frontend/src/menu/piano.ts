// A calm, original generative piano loop: four slow chords, sparse arpeggios and a wandering melody.
// No audio files: every note is synthesised with Web Audio when the visitor presses play.

const BEAT = 60 / 70 // seconds
const EIGHTHS_PER_CHORD = 16
// [bass, chord tones] as MIDI notes: Dmaj9, Bm7, Gmaj7, Em9
const CHORDS: [number, number[]][] = [
  [50, [66, 69, 73, 76]],
  [47, [62, 66, 69, 71]],
  [43, [59, 62, 66, 69]],
  [52, [67, 71, 74, 78]],
]
const MELODY = [74, 76, 78, 81, 83, 86, 88] // D major pentatonic, upper register

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)
const pick = <T>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]

function reverb(ctx: AudioContext) {
  const len = ctx.sampleRate * 3.5
  const ir = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3
  }
  const c = ctx.createConvolver()
  c.buffer = ir
  return c
}

export function createPiano(volume: number) {
  let ctx: AudioContext | null = null
  let out: GainNode // fades in and out on play/stop
  let level: GainNode // the visitor's volume, 0..1
  let timer = 0
  let playing = false // the latest request; play() awaits, so a stop() can land mid-start
  let next = 0 // audio-clock time of the next eighth note
  let step = 0
  let tune = 2 // index into MELODY; the melody walks from here

  function note(midi: number, at: number, vel: number, len = 4) {
    const g = ctx!.createGain()
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(vel, at + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, at + len)
    g.connect(out)
    // A soft triangle plus a quiet octave sine reads as a felt piano.
    for (const [type, mul, amp] of [['triangle', 1, 1], ['sine', 2, 0.25]] as const) {
      const o = ctx!.createOscillator()
      const a = ctx!.createGain()
      o.type = type
      o.frequency.value = hz(midi) * mul
      o.detune.value = (Math.random() - 0.5) * 6
      a.gain.value = amp
      o.connect(a).connect(g)
      o.start(at)
      o.stop(at + len)
    }
  }

  function schedule() {
    while (next < ctx!.currentTime + 0.3) {
      const [bass, tones] = CHORDS[Math.floor(step / EIGHTHS_PER_CHORD) % CHORDS.length]
      const e = step % EIGHTHS_PER_CHORD
      if (e === 0) note(bass, next, 0.32, 6)
      if (e === 8) note(bass + 12, next, 0.14, 4)
      if ([0, 3, 6, 9, 12].includes(e) && Math.random() < 0.7) note(pick(tones), next, 0.08 + Math.random() * 0.06)
      if ([4, 7, 10, 14].includes(e) && Math.random() < 0.35) {
        tune = Math.min(MELODY.length - 1, Math.max(0, tune + pick([-2, -1, 1, 1, 2])))
        note(MELODY[tune], next, 0.07 + Math.random() * 0.05, 3)
      }
      next += BEAT / 2
      step++
    }
  }

  return {
    setVolume(v: number) {
      volume = v
      if (ctx) level.gain.setTargetAtTime(v, ctx.currentTime, 0.05)
    },
    async play() {
      playing = true
      if (!ctx) {
        // iOS mutes Web Audio while the silent switch is on unless the page declares media playback.
        const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession
        if (session) session.type = 'playback'
        ctx = new AudioContext()
        const lp = ctx.createBiquadFilter()
        lp.type = 'lowpass'
        lp.frequency.value = 2600
        const wet = ctx.createGain()
        wet.gain.value = 0.45
        out = ctx.createGain()
        level = ctx.createGain()
        level.gain.value = volume
        out.connect(level).connect(lp)
        lp.connect(ctx.destination)
        lp.connect(reverb(ctx)).connect(wet).connect(ctx.destination)
      }
      await ctx.resume()
      if (!playing) return
      out.gain.cancelScheduledValues(ctx.currentTime)
      out.gain.setValueAtTime(0, ctx.currentTime)
      out.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 1.5)
      next = ctx.currentTime + 0.1
      step = 0
      clearInterval(timer)
      timer = window.setInterval(schedule, 50)
    },
    stop() {
      playing = false
      clearInterval(timer)
      if (!ctx) return
      const c = ctx
      out.gain.cancelScheduledValues(c.currentTime)
      out.gain.setValueAtTime(out.gain.value, c.currentTime)
      out.gain.linearRampToValueAtTime(0, c.currentTime + 0.6)
      setTimeout(() => c.state === 'running' && !timer && c.suspend(), 700)
      timer = 0
    },
  }
}
