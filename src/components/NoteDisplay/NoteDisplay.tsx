import type { Scale, NoteResult } from '../../types'
import styles from './NoteDisplay.module.css'

interface NoteDisplayProps {
  scale: Scale
  currentNoteIndex: number
  lastNoteResult: NoteResult
}

export function NoteDisplay({ scale, currentNoteIndex, lastNoteResult }: NoteDisplayProps) {
  const totalNotes = scale.noteNames.length

  return (
    <div className={styles.container}>
      <div className={styles.progress}>
        Note {currentNoteIndex + 1} of {totalNotes}
      </div>

      <div
        className={[
          styles.feedback,
          lastNoteResult === 'correct' ? styles.feedbackCorrect : '',
          lastNoteResult === 'incorrect' ? styles.feedbackIncorrect : '',
        ]
          .filter(Boolean)
          .join(' ')}
        aria-live="polite"
      >
        {lastNoteResult === 'correct' && '✓ Correct!'}
        {lastNoteResult === 'incorrect' && '✗ Wrong note'}
        {lastNoteResult === 'none' && '\u00A0'}
      </div>

      <div className={styles.noteRow}>
        {scale.noteNames.map((note, index) => {
          const isCurrent = index === currentNoteIndex
          const isPlayed = index < currentNoteIndex
          return (
            <div
              key={index}
              className={[
                styles.noteCell,
                isCurrent ? styles.noteCurrent : '',
                isPlayed ? styles.notePlayed : '',
              ]
                .filter(Boolean)
                .join(' ')}
              aria-current={isCurrent ? 'step' : undefined}
            >
              {note}
            </div>
          )
        })}
      </div>
    </div>
  )
}
