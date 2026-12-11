'use client'
import { useEffect, useRef, useState } from 'react'
import locations from '@/data/locations.json'
import { latLonToVector3, distanceKm } from '@/game/geo'
import { scoreForDistance } from '@/data/locations'

const ANSWER = locations.find((l) => l.id === 'eiffel') || locations[0]
const GUESS = { lat: 40.7128, lon: -74.006 } // New York (far, shows distance arc)
const MID_VIEW = { lat: 45, lon: -35 }

// Shown in the demo score pop-up: computed with the game's real formulas
// so the slide can never contradict the scoring slides.
const DEMO_DISTANCE_KM = distanceKm(GUESS.lat, GUESS.lon, ANSWER.lat, ANSWER.lon)
const DEMO_POINTS = scoreForDistance(DEMO_DISTANCE_KM)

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
      if (globeRef.current) { try { globeRef.current.dispose() } catch (err) { console.warn('[SoloDemo] globe step failed:', err) } }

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
        // Don't advance the demo while its slide is hidden (display:none);
        // retry shortly so the cycle starts fresh when the slide appears.
        if (!mount.isConnected || mount.offsetParent === null) {
          later(loop, 1000)
          return
        }
        timers.length = 0
        setStep(0)
        try {
          globe.startRound()
          // start from a neutral view
          globe.flyTo(latLonToVector3(20, 0, 13.5), 0.8)
        } catch (err) { console.warn('[SoloDemo] globe step failed:', err) }

        later(() => {
          if (cancelled) return
          setStep(1)
          try { globe.flyTo(latLonToVector3(GUESS.lat, GUESS.lon, 11.8), 1.1) } catch (err) { console.warn('[SoloDemo] globe step failed:', err) }
        }, 1200)

        later(() => {
          if (cancelled) return
          setStep(2)
          try { globe.setGuess(GUESS.lat, GUESS.lon) } catch (err) { console.warn('[SoloDemo] globe step failed:', err) }
        }, 2500)

        later(() => {
          if (cancelled) return
          setStep(3)
        }, 3400)

        later(() => {
          if (cancelled) return
          setStep(4)
          try { globe.reveal(ANSWER) } catch (err) { console.warn('[SoloDemo] globe step failed:', err) }
        }, 4200)

        later(() => {
          if (cancelled) return
          try { globe.flyTo(latLonToVector3(MID_VIEW.lat, MID_VIEW.lon, 18.5), 1.4) } catch (err) { console.warn('[SoloDemo] globe step failed:', err) }
        }, 6200)

        later(() => {
          if (cancelled) return
          loop()
        }, 9800)
      }

      loop()
    }

    run().catch((err) => console.warn('[SoloDemo] failed to start demo globe:', err))
    return () => {
      cancelled = true
      timers.forEach(clearTimeout)
      try { globeRef.current?.dispose?.() } catch (err) { console.warn('[SoloDemo] globe step failed:', err) }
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
    <div className="demo-shell">
      <div className="demo-grid">
        <div className="demo-pane">
          <div className="demo-top">
            <span className="demo-pill">Mystery photo</span>
            <span className="demo-pill muted">Round 2 / 5</span>
          </div>
          <div className="demo-photo-wrap">
            <img className="demo-photo-blur" src={ANSWER.img} alt="" aria-hidden="true" />
            <img src={ANSWER.img} alt="Mystery location photo — can you place it?" />
            <div className="demo-photo-overlay">Where is this place?</div>
          </div>
          <p className="demo-hint">Use visual clues, then rotate the globe and place your pin.</p>
        </div>

        <div className="demo-pane">
          <div className="demo-top">
            <span className="demo-pill">3D Globe</span>
            <span className={`demo-pill ${step === 4 ? 'good' : ''}`}>{labels[step]}</span>
          </div>
          <div className="demo-globe-box">
            <div ref={mountRef} aria-label="Demo globe animation" style={{ width: '100%', height: '100%' }} />
            {step === 3 && <div className="demo-confirm-pop">Guess locked in</div>}
            {step === 4 && (
              <div className="demo-score-pop">
                <strong>{DEMO_POINTS.toLocaleString()} pts</strong>
                <span>{Math.round(DEMO_DISTANCE_KM).toLocaleString()} km away</span>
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
    </div>
  )
}
