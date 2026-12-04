'use client'
import { useEffect, useRef, useState } from 'react'
import locations from '@/data/locations.json'

const ANSWER = locations.find((l) => l.id === 'eiffel') || locations[0]
const GUESS = { lat: 50.1109, lon: 8.6821 } // Frankfurt area (wrong guess)
const STEPS = ['observe', 'place', 'confirm', 'reveal']

export function SoloDemo() {
  const mountRef = useRef(null)
  const globeRef = useRef(null)
  const [step, setStep] = useState(0)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let cancelled = false
    let timers = []
    const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); }

    const run = async () => {
      const mount = mountRef.current
      if (!mount) return
      const { GlobeEngine } = await import('@/game/GlobeEngine')
      if (cancelled || !mount.isConnected) return
      if (globeRef.current) { try { globeRef.current.dispose() } catch {} }
      const globe = new GlobeEngine(mount, { initialTexture: 'day' })
      globeRef.current = globe
      globe.setInteractive?.(false)
      if (globe.controls) {
        globe.controls.autoRotate = false
        globe.controls.enableZoom = false
        globe.controls.enablePan = false
        globe.controls.enableRotate = false
      }

      const loop = () => {
        if (cancelled) return
        setStep(0)
        try { globe.startRound() } catch {}
        later(() => {
          if (cancelled) return
          setStep(1)
          try { globe.setGuess(GUESS.lat, GUESS.lon) } catch {}
        }, 1400)
        later(() => {
          if (cancelled) return
          setStep(2)
        }, 2600)
        later(() => {
          if (cancelled) return
          setStep(3)
          try { globe.reveal(ANSWER) } catch {}
        }, 3400)
        later(() => {
          if (cancelled) return
          loop()
        }, 7600)
      }
      loop()
    }

    run().catch(() => {})
    return () => {
      cancelled = true
      timers.forEach(clearTimeout)
      try { globeRef.current?.dispose?.() } catch {}
      globeRef.current = null
    }
  }, [])

  const labels = {
    observe: 'Observe the photo clue',
    place: 'Pin placed on the globe',
    confirm: 'Guess confirmed',
    reveal: 'Real location revealed',
  }
  const stepName = STEPS[step]

  return (
    <div className="demo-shell demo-shell-real">
      <div className="demo-photo-card demo-photo-card-real">
        <div className="demo-map-top">
          <span className="demo-pill">Mystery photo</span>
          <span className="demo-pill muted">Round 2 / 5</span>
        </div>
        <div className="demo-real-photo-wrap">
          <img src={ANSWER.img} alt={ANSWER.name} className="demo-real-photo" />
          <div className="demo-real-photo-overlay">
            <span>Where is this place?</span>
          </div>
        </div>
        <div className="demo-photo-hint">Use visual clues, then place your pin on the globe.</div>
      </div>

      <div className="demo-map-card demo-map-card-real">
        <div className="demo-map-top">
          <span className="demo-pill">3D Globe</span>
          <span className={`demo-pill ${step === 3 ? 'good' : ''}`}>{labels[stepName]}</span>
        </div>
        <div className="demo-globe-wrap">
          <div ref={mountRef} className="demo-globe-mount" aria-label="Demo globe animation" />
          {step === 2 && <div className="demo-confirm-pop">Guess locked in</div>}
          {step === 3 && (
            <div className="demo-score-pop">
              <strong>4,985 pts</strong>
              <span>Very close guess</span>
            </div>
          )}
        </div>
        <div className="demo-step-row">
          {['Observe', 'Place pin', 'Confirm', 'Reveal answer'].map((label, i) => (
            <span key={label} className={`demo-step-chip ${i === step ? 'is-active' : ''} ${i < step ? 'is-done' : ''}`}>
              {i + 1}. {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
