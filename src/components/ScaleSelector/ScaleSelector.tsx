import { SCALES } from '../../data/scales'
import type { Scale } from '../../types'
import styles from './ScaleSelector.module.css'

interface ScaleSelectorProps {
  onSelect: (scale: Scale) => void
  selectedId: string | null
  disabled: boolean
}

export function ScaleSelector({ onSelect, selectedId, disabled }: ScaleSelectorProps) {
  const majorScales = SCALES.filter((s) => s.type === 'major')
  const minorScales = SCALES.filter((s) => s.type === 'natural-minor')

  return (
    <div className={styles.container}>
      <h3 className={styles.heading}>Select Scale</h3>

      <div className={styles.group}>
        <div className={styles.groupLabel}>Major Scales</div>
        <div className={styles.scaleList}>
          {majorScales.map((scale) => (
            <button
              key={scale.id}
              className={[
                styles.scaleButton,
                selectedId === scale.id ? styles.selected : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => onSelect(scale)}
              disabled={disabled}
              aria-pressed={selectedId === scale.id}
            >
              {scale.name}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.group}>
        <div className={styles.groupLabel}>Natural Minor Scales</div>
        <div className={styles.scaleList}>
          {minorScales.map((scale) => (
            <button
              key={scale.id}
              className={[
                styles.scaleButton,
                selectedId === scale.id ? styles.selected : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => onSelect(scale)}
              disabled={disabled}
              aria-pressed={selectedId === scale.id}
            >
              {scale.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
