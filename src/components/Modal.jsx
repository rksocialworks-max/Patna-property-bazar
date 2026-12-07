import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

// सुलभ डायलॉग: ESC बंद करता है, फ़ोकस अंदर रहता है, बंद होने पर फ़ोकस वापस जाता है।
export default function Modal({ open, onClose, labelledBy, wide = false, className = '', children }) {
  const dialogRef = useRef(null)
  const restoreRef = useRef(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    if (!open) return
    restoreRef.current = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const node = dialogRef.current
    const focusables = () => node
      ? [...node.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        .filter((el) => el.getClientRects().length > 0)
      : []

    const first = focusables()[0]
    if (first) first.focus()
    else node?.focus()

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeRef.current?.()
        return
      }
      if (e.key !== 'Tab') return
      const items = focusables()
      if (!items.length) return
      const start = items[0]
      const end = items[items.length - 1]
      if (e.shiftKey && document.activeElement === start) {
        e.preventDefault()
        end.focus()
      } else if (!e.shiftKey && document.activeElement === end) {
        e.preventDefault()
        start.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      if (restoreRef.current && typeof restoreRef.current.focus === 'function') restoreRef.current.focus()
    }
  }, [open])

  if (!open) return null

  return (
    <div
      className="modal-back"
      onMouseDown={(e) => { if (e.target === e.currentTarget) closeRef.current?.() }}
    >
      <div
        ref={dialogRef}
        className={`modal ${wide ? 'wide' : ''} ${className}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
      >
        <button type="button" className="modal-close" onClick={() => closeRef.current?.()} aria-label="डायलॉग बंद करें">
          <X size={19} aria-hidden="true" />
        </button>
        {children}
      </div>
    </div>
  )
}
