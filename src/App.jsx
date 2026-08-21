import { useState } from 'react'
import { useLocalStorage } from './hooks/useLocalStorage'
import { usePomodoro } from './hooks/usePomodoro'
import Header from './components/Header'
import Timer from './components/Timer'
import Controls from './components/Controls'
import Settings from './components/Settings'
import './App.css'

const DEFAULT_SETTINGS = {
  workDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  totalCycles: 4,
  soundEnabled: true,
}

export default function App() {
  const [settings, setSettings] = useLocalStorage('tappy-settings', DEFAULT_SETTINGS)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const pomodoro = usePomodoro(settings)

  return (
    <div className={`app phase-bg-${pomodoro.phase}`}>
      <a href="#main-content" className="skip-link">Skip to timer</a>
      <Header onSettingsClick={() => setSettingsOpen(true)} />
      <main className="main" id="main-content">
        <Timer
          secondsLeft={pomodoro.secondsLeft}
          totalSeconds={pomodoro.totalSeconds}
          phase={pomodoro.phase}
          phaseMeta={pomodoro.phaseMeta}
          currentCycle={pomodoro.currentCycle}
          totalCycles={settings.totalCycles}
          status={pomodoro.status}
        />
        <Controls
          status={pomodoro.status}
          onStart={pomodoro.start}
          onPause={pomodoro.pause}
          onStop={pomodoro.stop}
          onSkip={pomodoro.skip}
        />
      </main>
      <Settings
        settings={settings}
        onSettingsChange={setSettings}
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  )
}
