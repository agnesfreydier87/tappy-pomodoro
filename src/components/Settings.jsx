import { useState, useEffect, useRef, useCallback } from 'react'

export default function Settings({ settings, onSettingsChange, isOpen, onClose }) {
  const [local, setLocal] = useState(settings)
  const modalRef = useRef(null)
  const closeRef = useRef(null)

  const handleChange = (key, value) => {
    const updated = { ...local, [key]: value }
    setLocal(updated)
    onSettingsChange(updated)
  }

  useEffect(() => {
    if (isOpen && closeRef.current) {
      closeRef.current.focus()
    }
  }, [isOpen])

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape') {
        onClose()
        return
      }
      // Focus trap
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll(
          'button, input, [tabindex]:not([tabindex="-1"])',
        )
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
    },
    [onClose],
  )

  if (!isOpen) return null

  return (
    <div className="settings-overlay" onClick={onClose} onKeyDown={handleKeyDown}>
      <div
        className="settings-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Pomodoro settings"
        ref={modalRef}
      >
        <div className="settings-header">
          <h2>⚙️ Settings</h2>
          <button className="settings-close" onClick={onClose} aria-label="Close settings" ref={closeRef}>
            ✕
          </button>
        </div>

        <div className="settings-body">
          <label className="setting-row">
            <span className="setting-label">🍅 Work Duration</span>
            <div className="setting-control">
              <input
                type="range"
                min="1"
                max="60"
                value={local.workDuration}
                aria-valuetext={`${local.workDuration} minutes`}
                onChange={(e) => handleChange('workDuration', Number(e.target.value))}
              />
              <span className="setting-value" aria-hidden="true">{local.workDuration} min</span>
            </div>
          </label>

          <label className="setting-row">
            <span className="setting-label">☕ Short Break</span>
            <div className="setting-control">
              <input
                type="range"
                min="1"
                max="30"
                value={local.shortBreakDuration}
                aria-valuetext={`${local.shortBreakDuration} minutes`}
                onChange={(e) => handleChange('shortBreakDuration', Number(e.target.value))}
              />
              <span className="setting-value" aria-hidden="true">{local.shortBreakDuration} min</span>
            </div>
          </label>

          <label className="setting-row">
            <span className="setting-label">🌴 Long Break</span>
            <div className="setting-control">
              <input
                type="range"
                min="1"
                max="60"
                value={local.longBreakDuration}
                aria-valuetext={`${local.longBreakDuration} minutes`}
                onChange={(e) => handleChange('longBreakDuration', Number(e.target.value))}
              />
              <span className="setting-value" aria-hidden="true">{local.longBreakDuration} min</span>
            </div>
          </label>

          <label className="setting-row">
            <span className="setting-label">🔄 Cycles</span>
            <div className="setting-control">
              <input
                type="range"
                min="1"
                max="10"
                value={local.totalCycles}
                aria-valuetext={`${local.totalCycles} cycles`}
                onChange={(e) => handleChange('totalCycles', Number(e.target.value))}
              />
              <span className="setting-value" aria-hidden="true">{local.totalCycles}</span>
            </div>
          </label>

          <label className="setting-row">
            <span className="setting-label">🔔 Sound</span>
            <div className="setting-control">
              <button
                className={`toggle-btn ${local.soundEnabled ? 'toggle-on' : 'toggle-off'}`}
                onClick={() => handleChange('soundEnabled', !local.soundEnabled)}
                role="switch"
                aria-checked={local.soundEnabled}
              >
                {local.soundEnabled ? '🔊 On' : '🔇 Off'}
              </button>
            </div>
          </label>
        </div>
      </div>
    </div>
  )
}
