'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { SlidesContent } from './slides-content'

const PARTS = [
  { id: 'intro', label: 'Overview' },
  { id: '1', label: 'Part 1 · Game Logic' },
  { id: '2', label: 'Part 2 · 3D Globe' },
  { id: '3', label: 'Part 3 · Math & VFX' },
  { id: 'conclusion', label: 'Summary' },
]

const PART_LABEL = Object.fromEntries(PARTS.map((p) => [p.id, p.label]))

export function PresentationDeck() {
  const [current, setCurrent] = useState(0)
  const [total, setTotal] = useState(0)
  const [overviewOpen, setOverviewOpen] = useState(false)
  const [slidesMeta, setSlidesMeta] = useState([])
  const viewportRef = useRef(null)

  const getSlides = useCallback(
    () => Array.from(viewportRef.current?.querySelectorAll('.slide') || []),
    []
  )

  const readMeta = useCallback(() => {
    const slides = getSlides()
    setTotal(slides.length)
    setSlidesMeta(
      slides.map((el, i) => ({
        index: i,
        part: el.getAttribute('data-part') || 'intro',
        title: el.getAttribute('data-title') || el.querySelector('.slide-title')?.textContent || `Slide ${i + 1}`,
        speaker: el.getAttribute('data-speaker') || '',
      }))
    )
  }, [getSlides])

  // Mount: inventory slides, then keep DOM classes in sync from `current`.
  useEffect(() => {
    readMeta()
  }, [readMeta])

  useEffect(() => {
    const slides = getSlides()
    if (!slides.length) return
    const clamped = Math.max(0, Math.min(current, slides.length - 1))
    slides.forEach((slide, idx) => slide.classList.toggle('active', idx === clamped))
  }, [current, getSlides])

  const goTo = useCallback(
    (index) => {
      const count = getSlides().length
      if (!count) return
      setCurrent(Math.max(0, Math.min(index, count - 1)))
    },
    [getSlides]
  )

  const goNext = useCallback(() => {
    setCurrent((c) => {
      const count = getSlides().length || total
      return count ? (c >= count - 1 ? 0 : c + 1) : c
    })
  }, [getSlides, total])

  const goPrev = useCallback(() => setCurrent((c) => Math.max(0, c - 1)), [])

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {})
    else document.exitFullscreen().catch(() => {})
  }, [])

  const jumpToPart = useCallback(
    (partId) => {
      const first = slidesMeta.find((s) => s.part === partId)
      if (first) goTo(first.index)
    },
    [slidesMeta, goTo]
  )

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      if (e.key === 'Escape') {
        setOverviewOpen(false)
        return
      }
      if (e.key.toLowerCase() === 'o') {
        setOverviewOpen((v) => !v)
        return
      }
      if (overviewOpen) return
      if (e.key.toLowerCase() === 'f') {
        toggleFullscreen()
        return
      }

      const last = getSlides().length - 1
      if (last < 0) return

      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault()
        goNext()
      } else if (e.key === 'ArrowLeft' || e.key === 'Backspace') {
        e.preventDefault()
        goPrev()
      } else if (e.key === 'Home') {
        e.preventDefault()
        goTo(0)
      } else if (e.key === 'End') {
        e.preventDefault()
        goTo(last)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [goNext, goPrev, goTo, getSlides, toggleFullscreen, overviewOpen])

  // Hero globe (title slide)
  useEffect(() => {
    let globe = null
    let cancelled = false
    let timer = 0
    const init = () => {
      const mount = viewportRef.current?.querySelector('[data-globe-mount="true"]')
      if (!mount) return false
      if (mount.clientWidth < 50 || mount.clientHeight < 50) return false
      import('@/game/GlobeEngine')
        .then(({ GlobeEngine }) => {
          if (cancelled || !mount.isConnected || globe) return
          globe = new GlobeEngine(mount, { initialTexture: 'day' })
          globe.startRound?.()
          if (globe.controls) {
            globe.controls.autoRotate = true
            globe.controls.autoRotateSpeed = 0.7
            globe.controls.enableZoom = false
            globe.controls.enablePan = false
          }
        })
        .catch((err) => console.warn('[PresentationDeck] hero globe failed to load:', err))
      return true
    }
    const tick = () => {
      if (cancelled || globe) return
      if (!init()) timer = window.setTimeout(tick, 120)
    }
    tick()
    window.addEventListener('resize', init)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
      window.removeEventListener('resize', init)
      try {
        globe?.dispose?.()
      } catch (err) {
        console.warn('[PresentationDeck] hero globe dispose failed:', err)
      }
    }
  }, [])

  const activeMeta = slidesMeta[current]
  const pct = total ? ((current + 1) / total) * 100 : 0
  const isLast = total > 0 && current >= total - 1

  return (
    <div className="presentation-root">
      <header className="deck-header">
        <div className="deck-brand">
          <span className="brand-mark" aria-hidden="true">🌍</span>
          <span>
            GeoGuess Globe <span className="brand-sub">presentation</span>
          </span>
        </div>

        <nav className="part-segments" aria-label="Deck sections">
          {PARTS.map((part) => (
            <button
              key={part.id}
              type="button"
              data-part={part.id}
              className={`part-seg${activeMeta?.part === part.id ? ' is-active' : ''}`}
              onClick={() => jumpToPart(part.id)}
            >
              {part.label}
            </button>
          ))}
        </nav>

        <div className="deck-tools">
          {activeMeta?.speaker && <span className="speaker-chip" title={activeMeta.speaker}>{activeMeta.speaker}</span>}
          <button type="button" className="tool-btn" onClick={() => setOverviewOpen(true)} aria-label="Open slide overview (O)">
            ▦ Overview
          </button>
          <button type="button" className="tool-btn" onClick={toggleFullscreen} aria-label="Toggle fullscreen (F)">
            ⛶ Fullscreen
          </button>
        </div>
      </header>

      <main className="slide-viewport" ref={viewportRef}>
        <SlidesContent />
      </main>

      <footer className="deck-footer">
        <button type="button" className="nav-btn" onClick={goPrev} disabled={current === 0} aria-label="Previous slide">
          ← Prev
        </button>

        <div className="footer-mid">
          <div className="progress-track" role="progressbar" aria-valuenow={current + 1} aria-valuemin={1} aria-valuemax={total || 1} aria-label="Deck progress">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <div className="footer-meta">
            <span>{total ? `Slide ${current + 1} of ${total}` : ''}{activeMeta?.part ? ` · ${PART_LABEL[activeMeta.part] || ''}` : ''}</span>
            <span className="kbd-hints">
              <span><kbd>←</kbd><kbd>→</kbd> navigate</span>
              <span><kbd>O</kbd> overview</span>
              <span><kbd>F</kbd> fullscreen</span>
            </span>
          </div>
        </div>

        <button type="button" className="nav-btn primary" onClick={goNext} aria-label={isLast ? 'Restart deck' : 'Next slide'}>
          {isLast ? 'Restart ↺' : 'Next →'}
        </button>
      </footer>

      {overviewOpen && (
        <div className="overview-backdrop" onClick={() => setOverviewOpen(false)} role="dialog" aria-modal="true" aria-label="Slide overview">
          <div className="overview-panel" onClick={(e) => e.stopPropagation()}>
            <div className="overview-head">
              <h2>All slides</h2>
              <button type="button" className="tool-btn" onClick={() => setOverviewOpen(false)}>
                ✕ Close <span className="kbd-hints"><kbd>Esc</kbd></span>
              </button>
            </div>
            {PARTS.map((part) => {
              const group = slidesMeta.filter((s) => s.part === part.id)
              if (!group.length) return null
              return (
                <div className="ov-group" key={part.id}>
                  <div className="ov-group-title" data-part={part.id}>{part.label}</div>
                  <div className="ov-grid">
                    {group.map((s) => (
                      <button
                        key={s.index}
                        type="button"
                        data-part={s.part}
                        className={`ov-card${s.index === current ? ' is-active' : ''}`}
                        onClick={() => {
                          goTo(s.index)
                          setOverviewOpen(false)
                        }}
                      >
                        <span className="ov-num">{s.index + 1}</span>
                        <span>
                          <span className="ov-title">{s.title}</span>
                          {s.speaker && <span className="ov-speaker">{s.speaker}</span>}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
