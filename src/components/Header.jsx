export default function Header({ onSettingsClick }) {
  return (
    <header className="header">
      <h1 className="header-title">🍅 Tappy Pomodoro</h1>
      <button
        className="settings-btn"
        onClick={onSettingsClick}
        aria-label="Open settings"
        title="Settings"
      >
        ⚙️
      </button>
    </header>
  )
}
