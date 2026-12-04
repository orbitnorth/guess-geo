'use client'
import { useEffect, useRef, useState } from 'react'
import locations from '@/data/locations.json'
import { latLonToVector3 } from '@/game/geo'

const ANSWER = locations.find((l) => l.id === 'eiffel') || locations[0]
const GUESS = { lat: 40.7128, lon: -74.006 } // New York (far, shows distance arc)
const MID_VIEW = { lat: 45, lon: -35 }
const STEPS = ['observe', 'rotate', 'place', 'confirm', 'reveal']

export function SoloDemo() {
  const mountRef = useRef(null)
  const globeRef = useRef(null)
  const [step, setStep] = useState(0)

  useEffect(() => {
    let cancelled = false
    const timers = []
    const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t) }

    const run = async () => {
      const mount = mountRef.current
      if (!mount) return
      const { GlobeEngine } = await import('@/game/GlobeEngine')
      if (cancelled || !mount.isConnected) return
      if (globeRef.current) { try { globeRef.current.dispose() } catch {} }

      const globe = new GlobeEngine(mount, { initialTexture: 'day' })
      globeRef.current = globe
      if (globe.controls) {
        globe.controls.autoRotate = false
        globe.controls.enableZoom = false
        globe.controls.enablePan = false
        globe.controls.enableRotate = false
      }

      const loop = () => {
        if (cancelled) return
        timers.length = 0
        setStep(0)
        try {
          globe.startRound()
          // start from a neutral view
          globe.flyTo(latLonToVector3(20, 0, 13.5), 0.8)
        } catch {}

        later(() => {
          if (cancelled) return
          setStep(1)
          try { globe.flyTo(latLonToVector3(GUESS.lat, GUESS.lon, 11.8), 1.1) } catch {}
        }, 1200)

        later(() => {
          if (cancelled) return
          setStep(2)
          try { globe.setGuess(GUESS.lat, GUESS.lon) } catch {}
        }, 2500)

        later(() => {
          if (cancelled) return
          setStep(3)
        }, 3400)

        later(() => {
          if (cancelled) return
          setStep(4)
          try { globe.reveal(ANSWER) } catch {}
        }, 4200)

        later(() => {
          if (cancelled) return
          try { globe.flyTo(latLonToVector3(MID_VIEW.lat, MID_VIEW.lon, 18.5), 1.4) } catch {}
        }, 6200)

        later(() => {
          if (cancelled) return
          loop()
        }, 9800)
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

  const labels = [
    'Observe the photo clue',
    'Rotate globe to target area',
    'Pin placed in center',
    'Guess confirmed',
    'Real location revealed',
  ]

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
        <div className="demo-photo-hint">Use visual clues, then rotate the globe and place your pin.</div>
      </div>

      <div className="demo-map-card demo-map-card-real">
        <div className="demo-map-top">
          <span className="demo-pill">3D Globe</span>
          <span className={`demo-pill ${step === 4 ? 'good' : ''}`}>{labels[step]}</span>
        </div>
        <div className="demo-globe-wrap">
          <div ref={mountRef} className="demo-globe-mount" aria-label="Demo globe animation" />
          {step === 3 && <div className="demo-confirm-pop">Guess locked in</div>}
          {step === 4 && (
            <div className="demo-score-pop">
              <strong>1,247 pts</strong>
              <span>5,837 km away</span>
            </div>
          )}
        </div>
        <div className="demo-step-row">
          {['Observe', 'Rotate', 'Place pin', 'Confirm', 'Reveal'].map((label, i) => (
            <span key={label} className={`demo-step-chip ${i === step ? 'is-active' : ''} ${i < step ? 'is-done' : ''}`}>
              {i + 1}. {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
