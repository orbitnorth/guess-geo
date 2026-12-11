'use client'

import { useEffect, useId, useRef } from 'react'
import { Icon } from './Icons'

const FOCUSABLE_SELECTOR =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

export function Modal({
  isOpen,
  onClose,
  onBack,
  title,
  subtitle,
  badge,
  badgeVariant = 'blue',
  className = '',
  maxWidth,
  closable = true,
  children,
  footer,
}) {
  const modalRef = useRef(null)
  const previouslyFocusedRef = useRef(null)
  const onCloseRef = useRef(onClose)
  const titleId = useId()

  // Keep the latest onClose without re-running the focus effect below
  // (parents pass a fresh inline arrow on every render; depending on it
  // would steal focus back to the close button on each keystroke).
  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  // Focus management, scroll lock, Escape, and Tab trap while open
  useEffect(() => {
    if (!isOpen) return undefined

    previouslyFocusedRef.current = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const container = modalRef.current
    const focusTarget =
      container?.querySelector('.modal-close-btn') ||
      container?.querySelector(FOCUSABLE_SELECTOR)
    focusTarget?.focus()

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (closable) onCloseRef.current?.()
        return
      }
      if (e.key !== 'Tab' || !modalRef.current) return

      const focusable = Array.from(modalRef.current.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
        (el) => !el.disabled && el.offsetParent !== null
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      previouslyFocusedRef.current?.focus?.()
    }
  }, [isOpen, closable])

  if (!isOpen) return null

  // Close on backdrop click (outside the modal dialog) — click only, once
  const handleOverlayClick = (e) => {
    if (closable && e.target === e.currentTarget) {
      onClose?.()
    }
  }

  const badgeClass =
    badgeVariant === 'yellow'
      ? 'modal-badge-pill badge-yellow'
      : badgeVariant === 'green'
        ? 'modal-badge-pill badge-green'
        : 'modal-badge-pill'

  return (
    <div
      className="overlay modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : 'Dialog'}
      onClick={handleOverlayClick}
    >
      <div
        ref={modalRef}
        className={`modal-container ${className}`.trim()}
        style={maxWidth ? { maxWidth } : undefined}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Fixed Modal Header */}
        <div className="modal-header">
          <div className="modal-header-left">
            {onBack && (
              <button
                type="button"
                className="modal-header-back-btn"
                onClick={onBack}
                aria-label="Go back to previous step"
                title="Go back"
              >
                <Icon name="arrowLeft" size={17} strokeWidth={2.6} />
              </button>
            )}
            <div className="modal-title-group">
              {badge && (
                <span className={badgeClass}>
                  {badge}
                </span>
              )}
              {title && <h2 className="modal-title" id={titleId}>{title}</h2>}
              {subtitle && <p className="modal-subtitle">{subtitle}</p>}
            </div>
          </div>

          {closable && (
            <button
              type="button"
              className="modal-close-btn"
              onClick={onClose}
              aria-label="Close dialog"
              title="Close (Esc)"
            >
              <Icon name="x" size={18} strokeWidth={2.4} />
            </button>
          )}
        </div>

        {/* Scrollable Modal Body */}
        <div className="modal-body custom-scrollbar">
          {children}
        </div>

        {/* Fixed Modal Footer */}
        {footer && (
          <div className="modal-footer">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
