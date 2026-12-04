'use client'
import { useEffect, useState } from 'react'

const STEPS = [
  { id: 'observe', label: '1. Observe', note: 'Player studies the mystery photo for clues.' },
  { id: 'place', label: '2. Place pin', note: 'Player clicks the globe to place a guess.' },
  { id: 'confirm', label: '3. Confirm', note: 'Guess is locked in.' },
  { id: 'reveal', label: '4. Reveal', note: 'Real location appears and score is calculated.' },
]

export function SoloDemo() {
  const [step, setStep] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setStep((s) => (s + 1) % 4), 1800)
    return () => clearInterval(t)
  }, [])

  const s = STEPS[step].id
  const showGuess = step >= 1
  const showConfirm = step === 2
  const showReveal = step >= 3

  return (
    <div className="demo-shell">
      <div className="demo-left">
        <div className="demo-photo-card">
          <div className="demo-photo-top">
            <span className="demo-pill">Round 2 / 5</span>
            <span className="demo-pill muted">Mystery photo</span>
          </div>
          <div className="demo-photo">
            <div className="demo-photo-sky" />
            <div className="demo-photo-mountain m1" />
            <div className="demo-photo-mountain m2" />
            <div className="demo-photo-tower" />
            <div className="demo-photo-ground" />
            <div className="demo-photo-label">Where in the world is this?</div>
          </div>
          <div className="demo-photo-hint">Clues: architecture, terrain, coastline, language, road signs...</div>
        </div>

        <div className="demo-steps">
          {STEPS.map((item, i) => (
            <div key={item.id} className={`demo-step ${i === step ? 'is-active' : ''} ${i < step ? 'is-done' : ''}`}>
              <span className="demo-step-dot">{i < step ? '✓' : i + 1}</span>
              <span className="demo-step-text">
                <strong>{item.label}</strong>
                <small>{item.note}</small>
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="demo-map-card">
        <div className="demo-map-top">
          <span className="demo-pill">3D Globe guess</span>
          <span className={`demo-pill ${showReveal ? 'good' : ''}`}>{showReveal ? '+4,820 pts' : 'Place your pin'}</span>
        </div>
        <div className="demo-map">
          <svg viewBox="0 0 600 340" className="demo-map-svg" role="img" aria-label="Gameplay demo map">
            <defs>
              <radialGradient id="sea" cx="35%" cy="30%" r="75%">
                <stop offset="0%" stopColor="#dff4ff" />
                <stop offset="100%" stopColor="#b9ddf2" />
              </radialGradient>
            </defs>
            <rect x="0" y="0" width="600" height="340" rx="22" fill="url(#sea)" />
            <g fill="#cfe7be" stroke="#b9d6a2" strokeWidth="1.2">
              <path d="M72 92l52-28 58 8 30 34-10 26-48 18-38 34-34-18-10-38z" />
              <path d="M170 170l38-24 54 8 20 40-18 48-56 18-40-26z" />
              <path d="M262 74l56-24 72 6 36 42-10 46-44 28-66-10-30-34z" />
              <path d="M392 90l70-12 66 28 10 36-44 20-56-10-34-28z" />
              <path d="M438 204l42-16 54 24-8 34-52 16-36-22z" />
              <path d="M292 200l44-10 30 24-10 38-44 10-24-30z" />
            </g>
            <g stroke="rgba(43,74,90,0.12)" strokeWidth="1">
              {[60,120,180,240,300].map((y)=><line key={y} x1="0" y1={y} x2="600" y2={y} />)}
              {[100,200,300,400,500].map((x)=><line key={x} x1={x} y1="0" x2={x} y2="340" />)}
            </g>

            {/* correct answer */}
            <g className={`demo-answer ${showReveal ? 'show' : ''}`}>
              <path d="M332 162 C350 130, 395 118, 418 126" fill="none" stroke="#f5b400" strokeWidth="4" strokeLinecap="round" strokeDasharray="8 8" />
              <circle cx="418" cy="126" r="10" fill="#67c516" />
              <circle cx="418" cy="126" r="4" fill="#fff" />
              <text x="430" y="118" fontSize="13" fontWeight="800" fill="#3f7f10">Real location</text>
            </g>

            {/* guess pin */}
            <g className={`demo-guess ${showGuess ? 'show' : ''} ${showConfirm ? 'confirm' : ''}`}>
              <line x1="332" y1="162" x2="332" y2="126" stroke="#ff6a5f" strokeWidth="4" strokeLinecap="round" />
              <path d="M332 126 C320 126 312 116 312 106 C312 92 322 84 332 84 C342 84 352 92 352 106 C352 116 344 126 332 126 Z" fill="#ff6a5f" />
              <circle cx="332" cy="104" r="6" fill="#fff" />
              <ellipse cx="332" cy="164" rx="10" ry="4" fill="rgba(43,74,90,0.18)" />
              <text x="292" y="186" fontSize="13" fontWeight="800" fill="#d9534a">Your guess</text>
            </g>
          </svg>

          {showConfirm && <div className="demo-confirm-pop">Guess locked in!</div>}
          {showReveal && (
            <div className="demo-score-pop">
              <strong>4,820 pts</strong>
              <span>312 km away • Great guess</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
