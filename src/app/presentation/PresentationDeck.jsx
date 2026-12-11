'use client'

import { useEffect, useRef, useState } from 'react'
import { SlidesContent } from './slides-content'

const PART_META = {
  '1': { cls: 'part-1', icon: '👤' },
  '2': { cls: 'part-2', icon: '🌐' },
  '3': { cls: 'part-3', icon: '📐' },
  conclusion: { cls: 'part-conclusion', icon: '🏆' },
  intro: { cls: 'part-intro', icon: '🎙️' },
}

export function PresentationDeck() {
  const [current, setCurrent] = useState(0)
  const [total, setTotal] = useState(0)
  const viewportRef = useRef(null)
  const rootRef = useRef(null)

  const getSlides = () => {
    const root = viewportRef.current
    if (!root) return []
    return Array.from(root.querySelectorAll('.slide'))
  }

  // Single DOM-sync path for slide changes (active class, title mode, badge).
  // Called only from the [current] effect below.
  const syncSlideDom = (index) => {
    const slides = getSlides()
    if (!slides.length) return
    const next = Math.max(0, Math.min(index, slides.length - 1))
    slides.forEach((slide, idx) => slide.classList.toggle('active', idx === next))
    rootRef.current?.classList.toggle('is-title-slide', next === 0)

    const active = slides[next]
    const part = active?.getAttribute('data-part') || 'intro'
    const speaker = active?.getAttribute('data-speaker') || 'GeoGuess Presentation'
    const meta = PART_META[part] || PART_META.intro
    const badge = document.getElementById('speakerBadge')
    const badgeText = document.getElementById('badgeText')
    const badgeIcon = document.getElementById('badgeIcon')
    if (badge) badge.className = `member-badge ${meta.cls}`
    if (badgeIcon) badgeIcon.textContent = meta.icon
    if (badgeText) badgeText.textContent = speaker
  }

  useEffect(() => {
    let globe = null
    let cancelled = false
    let timer = 0
    const init = () => {
      const mount = viewportRef.current?.querySelector('[data-globe-mount="true"]')
      if (!mount) return false
      const w = mount.clientWidth
      const h = mount.clientHeight
      if (w < 50 || h < 50) return false
      import('@/game/GlobeEngine').then(({ GlobeEngine }) => {
        if (cancelled || !mount.isConnected || globe) return
        globe = new GlobeEngine(mount, { initialTexture: 'day' })
        globe.startRound?.()
        if (globe.controls) {
          globe.controls.autoRotate = true
          globe.controls.autoRotateSpeed = 0.7
          globe.controls.enableZoom = false
          globe.controls.enablePan = false
        }
      }).catch((err) => console.warn('[PresentationDeck] hero globe failed to load:', err))
      return true
    }
    const tick = () => {
      if (cancelled || globe) return
      if (!init()) timer = window.setTimeout(tick, 120)
    }
    tick()
    window.addEventListener('resize', init)
    return () => { cancelled = true; window.clearTimeout(timer); window.removeEventListener('resize', init); try { globe?.dispose?.() } catch (err) { console.warn('[PresentationDeck] hero globe dispose failed:', err) } }
  }, [])

  // Count slides once on mount; all later DOM syncing happens in the
  // [current] effect below.
  useEffect(() => {
    setTotal(getSlides().length)
  }, [])

  useEffect(() => {
    const onKeyDown = (e) => {
      const last = getSlides().length - 1
      if (last < 0) return

      if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen()
        return
      }

      // Pure arithmetic only — DOM/badge sync lives in the [current] effect.
      setCurrent((prev) => {
        if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault()
          return prev >= last ? 0 : prev + 1
        }
        if (e.key === 'ArrowLeft' || e.key === 'Backspace') {
          e.preventDefault()
          return Math.max(0, prev - 1)
        }
        if (e.key === 'Home') {
          e.preventDefault()
          return 0
        }
        if (e.key === 'End') {
          e.preventDefault()
          return last
        }
        return prev
      })
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      rootRef.current?.classList.remove('is-title-slide')
    }
  }, [])

  // Keep active slide, title mode, and speaker badge in sync with `current`
  // (keyboard, nav buttons, and initial mount all funnel through here).
  useEffect(() => {
    syncSlideDom(current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current])

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {})
    else document.exitFullscreen().catch(() => {})
  }

  const goPrev = () => setCurrent((c) => Math.max(0, c - 1))
  const goNext = () => setCurrent((c) => (c >= total - 1 ? 0 : c + 1))

  const pct = total ? ((current + 1) / total) * 100 : 0

  return (
    <div className="presentation-root" ref={rootRef}>
      <header className="deck-header">
        <div className="deck-brand">
          <span className="brand-icon">🌍</span>
          <span>GeoGuess Globe <span style={{color:"var(--muted)", fontWeight:600}}>·</span> WebGL Project</span>
        </div>

        <div id="speakerBadge" className="member-badge part-intro">
          <span id="badgeIcon">🎙️</span>
          <span id="badgeText">Introduction</span>
        </div>
      </header>

      <main className="slide-viewport" ref={viewportRef}>
        <SlidesContent />
      </main>

      <footer className="deck-footer">
        <div className="footer-left">
          <div className="progress-track">
            <div id="progressFill" className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <span id="slideIndicator" className="slide-page-indicator">{total ? `${current + 1} / ${total}` : ''}</span>
        </div>

        <div className="deck-nav-buttons">
          <button id="btnPrev" className="nav-btn" title="Previous Slide (← or Backspace)" onClick={goPrev} disabled={current === 0}>
            <span>← Prev</span>
          </button>
          <button id="btnNext" className="nav-btn primary" title="Next Slide (→ or Spacebar)" onClick={goNext}>
            <span>{current >= total - 1 && total > 0 ? 'Restart ↺' : 'Next →'}</span>
          </button>
          <button id="btnFullscreen" className="nav-btn" title="Toggle Fullscreen (F)" onClick={toggleFullscreen}>
            <span>⛶</span>
          </button>
        </div>
      </footer>
    </div>
  )
}
