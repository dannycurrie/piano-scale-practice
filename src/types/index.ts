// ─── Scale ───────────────────────────────────────────────────────────────────

export interface Scale {
  /** Unique identifier, e.g. "c-major" or "a-natural-minor" */
  id: string
  /** Display name, e.g. "C Major" */
  name: string
  type: 'major' | 'natural-minor'
  /** MIDI note number of the root note (0–127; middle C = 60) */
  rootMidi: number
  /** Display name for the root note, e.g. "C" or "F♯" */
  rootName: string
  /** Semitone offsets from root — always 7 elements, first is always 0 */
  intervals: [number, number, number, number, number, number, number]
  /** Human-readable note names in order — always 7 elements */
  noteNames: [string, string, string, string, string, string, string]
}

// ─── MIDI Device ─────────────────────────────────────────────────────────────

export interface MidiDevice {
  id: string
  name: string
  state: 'connected' | 'disconnected'
}

// ─── Note Event ──────────────────────────────────────────────────────────────

export interface NoteEvent {
  /** Raw MIDI note number, 0–127 */
  midiNote: number
  /** Human-readable note name including octave, e.g. "C4" */
  noteName: string
  /** Key velocity 1–127 */
  velocity: number
  /** DOMHighResTimeStamp from the MIDI event */
  timestamp: number
}

// ─── Tempo ───────────────────────────────────────────────────────────────────

export type Tempo = number // beats per minute, integer in range [20, 300]

// ─── Practice Session ────────────────────────────────────────────────────────

export type SessionStatus = 'idle' | 'active' | 'completed'

export type NoteResult = 'none' | 'correct' | 'incorrect'

export interface PracticeSessionState {
  status: SessionStatus
  scale: Scale | null
  bpm: Tempo
  currentNoteIndex: number
  lastNoteResult: NoteResult
  correctCount: number
  incorrectCount: number
}

// ─── Session Actions (reducer) ───────────────────────────────────────────────

export type SessionAction =
  | { type: 'SESSION_START'; scale: Scale; bpm: Tempo }
  | { type: 'SESSION_STOP' }
  | { type: 'NOTE_CORRECT' }
  | { type: 'NOTE_WRONG' }

// ─── MIDI hook return type ───────────────────────────────────────────────────

export type PermissionState = 'pending' | 'granted' | 'denied' | 'unavailable'

export interface MidiHookResult {
  isSupported: boolean
  devices: MidiDevice[]
  permissionState: PermissionState
  lastNote: NoteEvent | null
  requestAccess: () => void
}

// ─── Metronome hook return type ──────────────────────────────────────────────

export interface MetronomeHookResult {
  currentBeat: number
  isRunning: boolean
}

// ─── Practice session hook return type ──────────────────────────────────────

export interface PracticeSessionHookResult {
  state: PracticeSessionState
  startSession: (scale: Scale, bpm: Tempo) => void
  stopSession: () => void
  handleNoteEvent: (note: NoteEvent) => void
}
