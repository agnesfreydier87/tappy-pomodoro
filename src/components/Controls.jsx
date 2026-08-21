export default function Controls({ status, onStart, onPause, onStop, onSkip }) {
  return (
    <div className="controls" role="group" aria-label="Timer controls">
      {status === 'running' ? (
        <button className="control-btn control-pause" onClick={onPause} aria-label="Pause timer">
          ⏸️ Pause
        </button>
      ) : (
        <button className="control-btn control-start" onClick={onStart} aria-label="Start timer">
          ▶️ Start
        </button>
      )}
      <button
        className="control-btn control-stop"
        onClick={onStop}
        aria-label="Stop timer and reset"
        disabled={status === 'idle'}
      >
        ⏹️ Stop
      </button>
      <button
        className="control-btn control-skip"
        onClick={onSkip}
        aria-label="Skip to next phase"
        disabled={status === 'idle'}
      >
        ⏭️ Skip
      </button>
    </div>
  )
}
