import { useEffect, useRef } from 'react'

const RADIUS = 120
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function Timer({
  secondsLeft,
  totalSeconds,
  phase,
  phaseMeta,
  currentCycle,
  totalCycles,
  status,
}) {
  const minutes = Math.floor(secondsLeft / 60)
  const seconds = secondsLeft % 60
  const progress = totalSeconds > 0 ? 1 - secondsLeft / totalSeconds : 0
  const offset = CIRCUMFERENCE * (1 - progress)
  const prevPhaseRef = useRef(phase)
  const announceRef = useRef(null)

  const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  useEffect(() => {
    if (status === 'running') {
      document.title = `${timeStr} — ${phaseMeta.label} | Tappy Pomodoro`
    } else {
      document.title = '🍅 Tappy Pomodoro'
    }
  }, [timeStr, status, phaseMeta.label])

  // Announce phase changes to screen readers
  useEffect(() => {
    if (prevPhaseRef.current !== phase) {
      prevPhaseRef.current = phase
      if (announceRef.current) {
        announceRef.current.textContent = `${phaseMeta.label}. ${timeStr} remaining. Cycle ${currentCycle} of ${totalCycles}.`
      }
    }
  }, [phase, phaseMeta.label, timeStr, currentCycle, totalCycles])

  return (
    <div className={`timer-container phase-${phase}`}>
      <div aria-live="assertive" aria-atomic="true" className="sr-only" ref={announceRef} />
      <div className="timer-ring-wrapper" role="timer" aria-label={`${phaseMeta.label}: ${timeStr} remaining`}>
        <svg className="timer-ring" viewBox="0 0 280 280" aria-hidden="true">
          <circle
            className="timer-ring-bg"
            cx="140"
            cy="140"
            r={RADIUS}
            fill="none"
            strokeWidth="10"
          />
          <circle
            className="timer-ring-progress"
            cx="140"
            cy="140"
            r={RADIUS}
            fill="none"
            strokeWidth="10"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform="rotate(-90 140 140)"
          />
        </svg>
        <div className="timer-inner">
          <span className="timer-emoji" role="img" aria-label={phaseMeta.label}>
            {phaseMeta.emoji}
          </span>
          <span className="timer-display" aria-hidden="true">
            {timeStr}
          </span>
          <span className="timer-label">{phaseMeta.label}</span>
        </div>
      </div>
      <div className="cycle-dots" role="group" aria-label={`Cycle ${currentCycle} of ${totalCycles}`}>
        {Array.from({ length: totalCycles }, (_, i) => (
          <span
            key={i}
            className={`cycle-dot ${i < currentCycle ? 'cycle-dot-filled' : ''} ${i === currentCycle - 1 && status === 'running' ? 'cycle-dot-active' : ''}`}
          />
        ))}
      </div>
    </div>
  )
}
