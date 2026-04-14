import { useReducer, useCallback } from 'react'
import type {
  PracticeSessionState,
  PracticeSessionHookResult,
  SessionAction,
  Scale,
  Tempo,
  NoteEvent,
} from '../types'

// ─── Initial State ────────────────────────────────────────────────────────────

const INITIAL_STATE: PracticeSessionState = {
  status: 'idle',
  scale: null,
  bpm: 60,
  currentNoteIndex: 0,
  lastNoteResult: 'none',
  correctCount: 0,
  incorrectCount: 0,
}

// ─── Reducer ──────────────────────────────────────────────────────────────────

function sessionReducer(
  state: PracticeSessionState,
  action: SessionAction,
): PracticeSessionState {
  switch (action.type) {
    case 'SESSION_START':
      return {
        ...INITIAL_STATE,
        status: 'active',
        scale: action.scale,
        bpm: action.bpm,
      }

    case 'SESSION_STOP':
      return { ...INITIAL_STATE }

    case 'NOTE_CORRECT': {
      if (state.status !== 'active' || state.scale === null) return state
      const isLastNote = state.currentNoteIndex === state.scale.intervals.length - 1
      return {
        ...state,
        lastNoteResult: 'correct',
        correctCount: state.correctCount + 1,
        currentNoteIndex: isLastNote ? state.currentNoteIndex : state.currentNoteIndex + 1,
        status: isLastNote ? 'completed' : 'active',
      }
    }

    case 'NOTE_WRONG':
      if (state.status !== 'active') return state
      return {
        ...state,
        lastNoteResult: 'incorrect',
        incorrectCount: state.incorrectCount + 1,
      }

    default:
      return state
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * Manages practice session state via a reducer.
 *
 * Note matching uses modulo-12 pitch class comparison so any octave of the
 * correct pitch is accepted.
 */
export function usePracticeSession(): PracticeSessionHookResult {
  const [state, dispatch] = useReducer(sessionReducer, INITIAL_STATE)

  const startSession = useCallback((scale: Scale, bpm: Tempo) => {
    dispatch({ type: 'SESSION_START', scale, bpm })
  }, [])

  const stopSession = useCallback(() => {
    dispatch({ type: 'SESSION_STOP' })
  }, [])

  const handleNoteEvent = useCallback(
    (note: NoteEvent) => {
      if (state.status !== 'active' || state.scale === null) return

      // Compare pitch classes (mod 12) so any octave is accepted
      const expectedPitchClass =
        (state.scale.rootMidi + state.scale.intervals[state.currentNoteIndex]) % 12
      const playedPitchClass = note.midiNote % 12

      if (playedPitchClass === expectedPitchClass) {
        dispatch({ type: 'NOTE_CORRECT' })
      } else {
        dispatch({ type: 'NOTE_WRONG' })
      }
    },
    [state.status, state.scale, state.currentNoteIndex],
  )

  return { state, startSession, stopSession, handleNoteEvent }
}
