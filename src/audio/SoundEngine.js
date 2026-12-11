import { Howl, Howler } from 'howler'
import reactionsData from '@/data/reactions.json'

// ---------------------------------------------------------------------
//  SOUND ENGINE
//  Synth effects are created with the Web Audio API (no asset downloads).
//  Voice/reaction clips are played through Howler.js (open-source audio
//  library) for reliable playback and playful rate/volume variation.
//
//  The synth signal chain is:
//    voice -> stereo panner -> dry bus ---------------------.
//          \-> reverb send -> convolution reverb -> wet bus --+-> master
//                                                              -> compressor
//                                                              -> speakers
// ---------------------------------------------------------------------

const STORAGE_KEY = 'geoguess.muted'
const MASTER_VOLUME = 0.85

const NOTE = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0,
  Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0,
  C6: 1046.5, E6: 1318.51, G6: 1567.98,
}

class SoundEngine {
  constructor() {
    this.ctx = null
    this.master = null
    this.reverbSend = null
    this.noiseBuffer = null
    this.currentHowl = null
    this.reactionTimer = null
    this.lastReactionId = null

    this.muted = false
    try {
      this.muted = window.localStorage.getItem(STORAGE_KEY) === '1'
    } catch {
      this.muted = false
    }
    Howler.mute(this.muted)
  }

  get isMuted() {
    return this.muted
  }

  unlock() {
    const ctx = this.ensure()
    if (ctx && ctx.state === 'suspended') ctx.resume()
    if (Howler.ctx && Howler.ctx.state === 'suspended') {
      Howler.ctx.resume().catch(() => {})
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted)
    try {
      window.localStorage.setItem(STORAGE_KEY, this.muted ? '1' : '0')
    } catch {}

    Howler.mute(this.muted)
    if (this.ctx && this.master) {
      const now = this.ctx.currentTime
      this.master.gain.cancelScheduledValues(now)
      this.master.gain.setTargetAtTime(this.muted ? 0 : MASTER_VOLUME, now, 0.04)
    }
    if (!this.muted) this.unlock()
  }

  ensure() {
    if (this.ctx) return this.ctx
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return null

    const ctx = new AudioContextClass()
    const compressor = ctx.createDynamicsCompressor()
    compressor.threshold.value = -16
    compressor.knee.value = 22
    compressor.ratio.value = 3
    compressor.attack.value = 0.004
    compressor.release.value = 0.24
    compressor.connect(ctx.destination)

    this.master = ctx.createGain()
    this.master.gain.value = this.muted ? 0 : MASTER_VOLUME
    this.master.connect(compressor)

    const convolver = ctx.createConvolver()
    convolver.buffer = this.makeImpulse(ctx, 2.3, 2.6)
    const wet = ctx.createGain()
    wet.gain.value = 0.34
    convolver.connect(wet)
    wet.connect(this.master)

    this.reverbSend = ctx.createGain()
    this.reverbSend.gain.value = 0.5
    this.reverbSend.connect(convolver)

    this.noiseBuffer = this.makeNoise(ctx, 2)
    this.ctx = ctx
    return ctx
  }

  makeImpulse(ctx, seconds, decay) {
    const rate = ctx.sampleRate
    const length = Math.floor(rate * seconds)
    const impulse = ctx.createBuffer(2, length, rate)
    for (let channel = 0; channel < 2; channel += 1) {
      const data = impulse.getChannelData(channel)
      let smoothed = 0
      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1
        smoothed = smoothed * 0.74 + white * 0.26
        data[i] = smoothed * Math.pow(1 - i / length, decay)
      }
    }
    return impulse
  }

  makeNoise(ctx, seconds) {
    const length = Math.floor(ctx.sampleRate * seconds)
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1
    return buffer
  }

  connectOut(node, reverb, pan) {
    const ctx = this.ctx
    let tail = node
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner()
      panner.pan.value = Math.max(-1, Math.min(1, pan || 0))
      node.connect(panner)
      tail = panner
    }
    tail.connect(this.master)
    if (reverb > 0 && this.reverbSend) {
      const send = ctx.createGain()
      send.gain.value = reverb
      tail.connect(send)
      send.connect(this.reverbSend)
    }
  }

  tone({ freq, endFreq = freq, duration = 0.2, type = 'sine', volume = 0.15, delay = 0, attack = 0.008, filter = 0, filterEnd = 0, q = 0.8, reverb = 0.16, pan = 0, detune = 0 }) {
    if (this.muted) return
    const ctx = this.ensure()
    if (!ctx) return
    const start = ctx.currentTime + Math.max(delay, 0)
    const safeDuration = Math.max(duration, 0.02)
    const safeAttack = Math.min(Math.max(attack, 0.003), safeDuration * 0.6)
    const peak = Math.max(volume, 0.0002)
    const osc = ctx.createOscillator()
    osc.type = type
    osc.frequency.setValueAtTime(Math.max(freq, 1), start)
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 1), start + safeDuration)
    osc.detune.value = detune + (Math.random() * 2 - 1) * 3
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(peak, start + safeAttack)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + safeDuration)
    let tail = osc
    if (filter) {
      const lowpass = ctx.createBiquadFilter()
      lowpass.type = 'lowpass'
      lowpass.Q.value = q
      lowpass.frequency.setValueAtTime(filter, start)
      if (filterEnd) lowpass.frequency.exponentialRampToValueAtTime(Math.max(filterEnd, 20), start + safeDuration)
      osc.connect(lowpass)
      tail = lowpass
    }
    tail.connect(gain)
    this.connectOut(gain, reverb, pan)
    osc.start(start)
    osc.stop(start + safeDuration + 0.06)
  }

  noise({ from = 900, to = 2200, duration = 0.25, volume = 0.12, delay = 0, q = 1.1, type = 'bandpass', attack = 0.02, reverb = 0.18, pan = 0 }) {
    if (this.muted) return
    const ctx = this.ensure()
    if (!ctx) return
    const start = ctx.currentTime + Math.max(delay, 0)
    const safeDuration = Math.max(duration, 0.02)
    const safeAttack = Math.min(Math.max(attack, 0.002), safeDuration * 0.7)
    const source = ctx.createBufferSource()
    source.buffer = this.noiseBuffer
    source.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = type
    filter.Q.value = q
    filter.frequency.setValueAtTime(Math.max(from, 20), start)
    filter.frequency.exponentialRampToValueAtTime(Math.max(to, 20), start + safeDuration)
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(Math.max(volume, 0.0002), start + safeAttack)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + safeDuration)
    source.connect(filter)
    filter.connect(gain)
    this.connectOut(gain, reverb, pan)
    source.start(start, Math.random() * 0.8)
    source.stop(start + safeDuration + 0.06)
  }

  bell(freq, { volume = 0.14, delay = 0, ring = 1.4, pan = 0, reverb = 0.36 } = {}) {
    const partials = [[1, 1, 1], [2.01, 0.42, 0.78], [3.03, 0.22, 0.52], [4.19, 0.12, 0.36], [5.43, 0.06, 0.24]]
    partials.forEach(([ratio, amp, life]) => {
      this.tone({ freq: freq * ratio, duration: ring * life, type: 'sine', volume: volume * amp, delay, attack: 0.006, filter: 9000, reverb, pan })
    })
  }

  chord(notes, { volume = 0.12, delay = 0, ring = 1.8, spread = 0, pan = 0 } = {}) {
    notes.forEach((freq, index) => {
      this.bell(freq, { volume, delay: delay + spread * index, ring, pan: pan + (index - (notes.length - 1) / 2) * 0.08 })
    })
  }

  // Fun helpers
  boing({ delay = 0, volume = 0.12, pan = 0 } = {}) {
    this.tone({ freq: 220, endFreq: 880, duration: 0.14, type: 'sine', volume, delay, attack: 0.005, reverb: 0.18, pan })
    this.tone({ freq: 880, endFreq: 320, duration: 0.18, type: 'triangle', volume: volume * 0.7, delay: delay + 0.08, attack: 0.005, reverb: 0.2, pan })
  }

  wah({ delay = 0, volume = 0.08 } = {}) {
    this.tone({ freq: 520, endFreq: 180, duration: 0.35, type: 'sawtooth', volume, delay, attack: 0.02, filter: 1800, filterEnd: 420, reverb: 0.18 })
    this.tone({ freq: 390, endFreq: 140, duration: 0.36, type: 'triangle', volume: volume * 0.8, delay: delay + 0.06, attack: 0.02, filter: 1600, filterEnd: 380, reverb: 0.18 })
  }

  // ------------------------------------------------------------------
  //  GAME EFFECTS (more humane/funny)
  // ------------------------------------------------------------------
  click() {
    this.tone({ freq: 980, endFreq: 620, duration: 0.06, type: 'triangle', volume: 0.07, attack: 0.003, reverb: 0.05 })
    this.noise({ from: 4200, to: 2200, duration: 0.03, volume: 0.02, q: 1.4, reverb: 0 })
  }

  start() {
    this.noise({ from: 420, to: 3200, duration: 0.5, volume: 0.07, q: 0.9, attack: 0.1, reverb: 0.35 })
    this.bell(NOTE.C5, { volume: 0.1, delay: 0.25, ring: 1.1 })
    this.bell(NOTE.E5, { volume: 0.09, delay: 0.34, ring: 1.1 })
    this.bell(NOTE.G5, { volume: 0.09, delay: 0.43, ring: 1.2 })
    this.bell(NOTE.C6, { volume: 0.07, delay: 0.56, ring: 1.4 })
    this.boing({ delay: 0.1, volume: 0.06 })
  }

  roundStart() {
    this.noise({ from: 2600, to: 520, duration: 0.35, volume: 0.04, q: 1.2, attack: 0.04, reverb: 0.25 })
    this.boing({ delay: 0.05, volume: 0.05, pan: -0.1 })
    this.bell(NOTE.G5, { volume: 0.05, delay: 0.18, ring: 0.7 })
  }

  pin() {
    this.tone({ freq: 180, endFreq: 60, duration: 0.2, type: 'sine', volume: 0.28, attack: 0.004, reverb: 0.08 })
    this.noise({ from: 2600, to: 800, duration: 0.07, volume: 0.1, q: 0.9, reverb: 0.05 })
    this.tone({ freq: 520, endFreq: 1180, duration: 0.08, type: 'triangle', volume: 0.05, delay: 0.01, reverb: 0.12 })
    this.boing({ delay: 0.02, volume: 0.045 })
  }

  confirm() {
    this.noise({ from: 320, to: 4200, duration: 0.4, volume: 0.08, q: 0.9, attack: 0.04, reverb: 0.28 })
    this.tone({ freq: 260, endFreq: 980, duration: 0.28, type: 'triangle', volume: 0.06, attack: 0.04, reverb: 0.22 })
    this.bell(NOTE.E5, { volume: 0.08, delay: 0.18, ring: 0.8 })
    this.bell(NOTE.A5, { volume: 0.07, delay: 0.28, ring: 1.0 })
    this.tone({ freq: 1040, endFreq: 1560, duration: 0.08, type: 'sine', volume: 0.03, delay: 0.24, reverb: 0.3 })
  }

  pop(delay = 0) {
    this.tone({ freq: 260, endFreq: 1200, duration: 0.12, type: 'sine', volume: 0.1, delay, attack: 0.004, reverb: 0.2 })
    this.bell(NOTE.G6, { volume: 0.07, delay: delay + 0.02, ring: 0.6 })
    this.boing({ delay: delay + 0.01, volume: 0.03 })
  }

  arc(delay = 0, duration = 1.5) {
    this.noise({ from: 700, to: 5200, duration, volume: 0.035, q: 2.4, delay, attack: 0.1, reverb: 0.42 })
    this.tone({ freq: 300, endFreq: 1500, duration, type: 'sine', volume: 0.018, delay, attack: 0.2, reverb: 0.35 })
  }

  result(tier = 'okay') {
    if (tier === 'great') {
      [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6, NOTE.E6].forEach((freq, index) => {
        this.bell(freq, { volume: 0.13, delay: index * 0.085, ring: 1.5 })
      })
      this.noise({ from: 2400, to: 7200, duration: 0.7, volume: 0.025, q: 3, delay: 0.1, attack: 0.15, reverb: 0.5 })
      this.tone({ freq: 660, endFreq: 1320, duration: 0.12, type: 'square', volume: 0.015, delay: 0.02, filter: 2500, reverb: 0.2 })
      return
    }

    if (tier === 'okay') {
      this.bell(NOTE.E5, { volume: 0.12, delay: 0, ring: 1.1 })
      this.bell(NOTE.G5, { volume: 0.1, delay: 0.14, ring: 1.2 })
      this.bell(NOTE.C6, { volume: 0.07, delay: 0.28, ring: 1.3 })
      this.tone({ freq: 330, endFreq: 440, duration: 0.12, type: 'triangle', volume: 0.03, delay: 0.05, reverb: 0.15 })
      return
    }

    [NOTE.A4, NOTE.F4, NOTE.D4].forEach((freq, index) => {
      this.tone({ freq, endFreq: freq * 0.93, duration: 0.3, type: 'sawtooth', volume: 0.06, delay: index * 0.18, attack: 0.02, filter: 1000, filterEnd: 500, reverb: 0.18 })
    })
    this.wah({ delay: 0.45, volume: 0.05 })
    this.tone({ freq: 110, endFreq: 48, duration: 0.32, type: 'sine', volume: 0.16, delay: 0.55, attack: 0.01, reverb: 0.1 })
  }

  fanfare() {
    [NOTE.C5, NOTE.D5, NOTE.E5, NOTE.G5, NOTE.C6].forEach((freq, index) => {
      this.bell(freq, { volume: 0.11, delay: index * 0.11, ring: 1.4 })
    })
    this.chord([NOTE.C4, NOTE.E4, NOTE.G4, NOTE.C5], { volume: 0.09, delay: 0.72, ring: 2.2, spread: 0.015 })
    this.tone({ freq: NOTE.C3, endFreq: NOTE.C3, duration: 1.1, type: 'sine', volume: 0.1, delay: 0.72, attack: 0.03, reverb: 0.2 })
    this.noise({ from: 1800, to: 6000, duration: 0.9, volume: 0.02, q: 3, delay: 0.75, attack: 0.2, reverb: 0.55 })
    this.boing({ delay: 0.62, volume: 0.05 })
  }

  damage() {
    this.tone({ freq: 220, endFreq: 55, duration: 0.24, type: 'sawtooth', volume: 0.14, attack: 0.005, filter: 1200, filterEnd: 300, reverb: 0.2 })
    this.noise({ from: 1400, to: 180, duration: 0.2, volume: 0.12, attack: 0.01, reverb: 0.18 })
    this.tone({ freq: 90, endFreq: 45, duration: 0.18, type: 'sine', volume: 0.16, delay: 0.03, reverb: 0.1 })
  }

  countdownTick() {
    this.tone({ freq: 760, endFreq: 620, duration: 0.05, type: 'triangle', volume: 0.065, attack: 0.002, reverb: 0.05 })
    this.tone({ freq: 1520, endFreq: 1200, duration: 0.02, type: 'sine', volume: 0.015, attack: 0.001, reverb: 0.04 })
  }

  duelStart() {
    [NOTE.C4, NOTE.E4, NOTE.G4, NOTE.C5].forEach((freq, index) => {
      this.bell(freq, { volume: 0.12, delay: index * 0.08, ring: 1.1 })
    })
    this.noise({ from: 500, to: 2400, duration: 0.35, volume: 0.04, delay: 0.02, attack: 0.03, reverb: 0.2 })
    this.tone({ freq: 110, endFreq: 220, duration: 0.18, type: 'triangle', volume: 0.06, delay: 0.01, reverb: 0.12 })
  }

  // ------------------------------------------------------------------
  //  REACTIONS (Howler.js)
  // ------------------------------------------------------------------
  getRandomReaction(category = 'okay') {
    const pool = reactionsData[category] || reactionsData.okay || []
    if (!pool.length) return null
    const filtered = pool.filter((item) => item.id !== this.lastReactionId)
    const selected = (filtered.length ? filtered : pool)[Math.floor(Math.random() * (filtered.length ? filtered.length : pool.length))]
    this.lastReactionId = selected.id
    return selected
  }

  playReaction(category = 'okay') {
    const reaction = this.getRandomReaction(category)
    if (!this.muted && reaction?.audio) {
      if (this.reactionTimer) clearTimeout(this.reactionTimer)
      this.reactionTimer = setTimeout(() => {
        this.reactionTimer = null
        if (!this.muted) this.playAudioClip(reaction.audio, category)
      }, 320)
    }
    return reaction
  }

  // Cancel a pending reaction and unload the current clip (call on duel
  // leave / game unmount so audio never bleeds into the next screen).
  stopReactions() {
    if (this.reactionTimer) {
      clearTimeout(this.reactionTimer)
      this.reactionTimer = null
    }
    if (this.currentHowl) {
      try {
        this.currentHowl.stop()
        this.currentHowl.unload()
      } catch {
        // ignore disposal errors
      }
      this.currentHowl = null
    }
  }

  playAudioClip(url, category = 'okay') {
    if (this.muted) return
    try {
      if (this.currentHowl) {
        this.currentHowl.stop()
        this.currentHowl.unload()
      }

      const rateByCategory = {
        great: 1.0 + Math.random() * 0.08,
        okay: 0.98 + Math.random() * 0.08,
        bad: 0.94 + Math.random() * 0.08,
        duel_win: 1.0 + Math.random() * 0.1,
        duel_loss: 0.93 + Math.random() * 0.07,
      }
      const rate = rateByCategory[category] ?? (0.97 + Math.random() * 0.08)

      const howl = new Howl({
        src: [url],
        volume: 0.95,
        rate,
        html5: false,
        preload: true,
      })
      this.currentHowl = howl
      howl.on('end', () => {
        if (this.currentHowl === howl) {
          howl.unload()
          this.currentHowl = null
        }
      })
      howl.play()
    } catch {
      // ignore playback errors
    }
  }

  speakText(text) {
    if (this.muted || typeof window === 'undefined' || !window.speechSynthesis) return
    try {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      const voices = window.speechSynthesis.getVoices()
      const naturalVoice = voices.find((v) => (v.name.includes('Natural') || v.name.includes('Online')) && v.lang.startsWith('en')) || voices.find((v) => v.lang.startsWith('en'))
      if (naturalVoice) utterance.voice = naturalVoice
      utterance.rate = 1.08
      utterance.pitch = 1.15
      window.speechSynthesis.speak(utterance)
    } catch {}
  }
}

export const sound = new SoundEngine()
