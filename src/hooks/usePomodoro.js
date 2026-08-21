import { useState, useEffect, useRef, useCallback } from 'react'

const PHASES = {
  WORK: 'work',
  SHORT_BREAK: 'shortBreak',
  LONG_BREAK: 'longBreak',
}

const PHASE_META = {
  [PHASES.WORK]: { emoji: '🍅', label: 'Focus Time' },
  [PHASES.SHORT_BREAK]: { emoji: '☕', label: 'Short Break' },
  [PHASES.LONG_BREAK]: { emoji: '🌴', label: 'Long Break' },
}

function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.value = 880
    osc.type = 'sine'
    gain.gain.setValueAtTime(0.3, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.8)
  } catch {
    // Audio not available
  }
}

function sendNotification(title, body) {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body, icon: '/pwa-192x192.png' })
  }
}

function getDurationForPhase(phase, settings) {
  switch (phase) {
    case PHASES.WORK:
      return settings.workDuration * 60
    case PHASES.SHORT_BREAK:
      return settings.shortBreakDuration * 60
    case PHASES.LONG_BREAK:
      return settings.longBreakDuration * 60
    default:
      return settings.workDuration * 60
  }
}

export function usePomodoro(settings) {
  const [status, setStatus] = useState('idle') // idle | running | paused
  const [phase, setPhase] = useState(PHASES.WORK)
  const [currentCycle, setCurrentCycle] = useState(1)
  const [secondsLeft, setSecondsLeft] = useState(settings.workDuration * 60)
  const intervalRef = useRef(null)
  const settingsRef = useRef(settings)

  useEffect(() => {
    settingsRef.current = settings
  }, [settings])

  // Reset timer display when settings change and timer is idle
  useEffect(() => {
    if (status === 'idle') {
      setSecondsLeft(getDurationForPhase(phase, settings))
    }
  }, [settings, status, phase])

  const totalSeconds = getDurationForPhase(phase, settings)

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const advancePhase = useCallback(() => {
    const s = settingsRef.current
    if (settings.soundEnabled) playBeep()

    if (phase === PHASES.WORK) {
      if (currentCycle >= s.totalCycles) {
        sendNotification('🌴 Long Break!', 'Great job! Take a long break.')
        setPhase(PHASES.LONG_BREAK)
        setSecondsLeft(s.longBreakDuration * 60)
      } else {
        sendNotification('☕ Short Break!', 'Take a quick break.')
        setPhase(PHASES.SHORT_BREAK)
        setSecondsLeft(s.shortBreakDuration * 60)
      }
    } else if (phase === PHASES.SHORT_BREAK) {
      sendNotification('🍅 Focus Time!', `Cycle ${currentCycle + 1} — let's go!`)
      setCurrentCycle((c) => c + 1)
      setPhase(PHASES.WORK)
      setSecondsLeft(s.workDuration * 60)
    } else {
      // Long break over — full cycle complete, reset
      sendNotification('🎉 All Done!', 'Pomodoro session complete!')
      clearTimer()
      setStatus('idle')
      setPhase(PHASES.WORK)
      setCurrentCycle(1)
      setSecondsLeft(s.workDuration * 60)
      return
    }
  }, [phase, currentCycle, settings.soundEnabled, clearTimer])

  useEffect(() => {
    if (status === 'running') {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      clearTimer()
    }
    return clearTimer
  }, [status, clearTimer])

  // When secondsLeft hits 0 while running, advance
  useEffect(() => {
    if (secondsLeft === 0 && status === 'running') {
      advancePhase()
    }
  }, [secondsLeft, status, advancePhase])

  const start = useCallback(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
    setStatus('running')
  }, [])

  const pause = useCallback(() => {
    setStatus('paused')
  }, [])

  const stop = useCallback(() => {
    clearTimer()
    setStatus('idle')
    setPhase(PHASES.WORK)
    setCurrentCycle(1)
    setSecondsLeft(settingsRef.current.workDuration * 60)
  }, [clearTimer])

  const skip = useCallback(() => {
    clearTimer()
    advancePhase()
    if (status === 'running') {
      // Restart interval in next tick via status change
      setStatus('idle')
      setTimeout(() => setStatus('running'), 0)
    }
  }, [clearTimer, advancePhase, status])

  return {
    status,
    phase,
    currentCycle,
    secondsLeft,
    totalSeconds,
    phaseMeta: PHASE_META[phase],
    start,
    pause,
    stop,
    skip,
  }
}
