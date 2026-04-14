import { useEffect, useState } from 'react'
import styles from './MetronomeIndicator.module.css'

interface MetronomeIndicatorProps {
  currentBeat: number
  isRunning: boolean
  bpm: number
}

export function MetronomeIndicator({ currentBeat, isRunning, bpm }: MetronomeIndicatorProps) {
  // Pulse state: true for one render cycle on each new beat
  const [pulse, setPulse] = useState(false)

  useEffect(() => {
    if (!isRunning || currentBeat === 0) return
    setPulse(true)
    const timer = setTimeout(() => setPulse(false), 150)
    return () => clearTimeout(timer)
  }, [currentBeat, isRunning])

  return (
    <div className={styles.container}>
      <div
        className={[styles.dot, pulse ? styles.dotPulse : '', !isRunning ? styles.dotStopped : '']
          .filter(Boolean)
          .join(' ')}
        role="status"
        aria-label={isRunning ? `Metronome running at ${bpm} BPM` : 'Metronome stopped'}
      />
      <div className={styles.info}>
        <span className={styles.bpmValue}>{bpm}</span>
        <span className={styles.bpmUnit}>BPM</span>
      </div>
      <div className={styles.status}>{isRunning ? 'Playing' : 'Stopped'}</div>
    </div>
  )
}
