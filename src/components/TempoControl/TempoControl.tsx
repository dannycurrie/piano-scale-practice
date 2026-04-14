import styles from './TempoControl.module.css'

interface TempoControlProps {
  bpm: number
  onChange: (bpm: number) => void
  disabled: boolean
  min?: number
  max?: number
}

export function TempoControl({
  bpm,
  onChange,
  disabled,
  min = 20,
  max = 300,
}: TempoControlProps) {
  const clamp = (value: number) => Math.max(min, Math.min(max, Math.round(value)))

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10)
    if (!isNaN(value)) {
      onChange(clamp(value))
    }
  }

  const increment = () => onChange(clamp(bpm + 1))
  const decrement = () => onChange(clamp(bpm - 1))

  return (
    <div className={styles.container}>
      <label className={styles.label} htmlFor="tempo-input">
        Tempo
      </label>
      <div className={styles.controls}>
        <button
          className={styles.stepButton}
          onClick={decrement}
          disabled={disabled || bpm <= min}
          aria-label="Decrease tempo"
        >
          −
        </button>
        <input
          id="tempo-input"
          className={styles.input}
          type="number"
          value={bpm}
          onChange={handleChange}
          min={min}
          max={max}
          disabled={disabled}
          aria-label="Tempo in beats per minute"
        />
        <button
          className={styles.stepButton}
          onClick={increment}
          disabled={disabled || bpm >= max}
          aria-label="Increase tempo"
        >
          +
        </button>
      </div>
      <div className={styles.bpmLabel}>BPM</div>
    </div>
  )
}
