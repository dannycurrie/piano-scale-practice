import styles from './SessionControls.module.css'

interface SessionControlsProps {
  onStart: () => void
  onStop: () => void
  canStart: boolean
  isActive: boolean
}

export function SessionControls({ onStart, onStop, canStart, isActive }: SessionControlsProps) {
  return (
    <div className={styles.container}>
      {!isActive ? (
        <button
          className={styles.startButton}
          onClick={onStart}
          disabled={!canStart}
          title={!canStart ? 'Select a scale and connect a MIDI keyboard to start' : undefined}
        >
          ▶ Start Practice
        </button>
      ) : (
        <button className={styles.stopButton} onClick={onStop}>
          ■ Stop
        </button>
      )}
    </div>
  )
}
