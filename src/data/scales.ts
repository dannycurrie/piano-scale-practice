import type { Scale } from '../types'

// Major scale interval pattern: W-W-H-W-W-W-H = [2,2,1,2,2,2,1] semitones
// Cumulative offsets from root: [0, 2, 4, 5, 7, 9, 11]

// Natural minor scale interval pattern: W-H-W-W-H-W-W = [2,1,2,2,1,2,2] semitones
// Cumulative offsets from root: [0, 2, 3, 5, 7, 8, 10]

const MAJOR_INTERVALS: Scale['intervals'] = [0, 2, 4, 5, 7, 9, 11]
const MINOR_INTERVALS: Scale['intervals'] = [0, 2, 3, 5, 7, 8, 10]

// MIDI note number for each root in octave 4 (middle octave)
// C4 = 60, C#4 = 61, D4 = 62, etc.
const ROOT_MIDI = {
  C: 60,
  Db: 61,
  D: 62,
  Eb: 63,
  E: 64,
  F: 65,
  Fs: 66, // F#
  G: 67,
  Ab: 68,
  A: 69,
  Bb: 70,
  B: 71,
} as const

export const SCALES: Scale[] = [
  // ─── 12 Major Scales ────────────────────────────────────────────────────────
  {
    id: 'c-major',
    name: 'C Major',
    type: 'major',
    rootMidi: ROOT_MIDI.C,
    rootName: 'C',
    intervals: MAJOR_INTERVALS,
    noteNames: ['C', 'D', 'E', 'F', 'G', 'A', 'B'],
  },
  {
    id: 'db-major',
    name: 'D♭ Major',
    type: 'major',
    rootMidi: ROOT_MIDI.Db,
    rootName: 'D♭',
    intervals: MAJOR_INTERVALS,
    noteNames: ['D♭', 'E♭', 'F', 'G♭', 'A♭', 'B♭', 'C'],
  },
  {
    id: 'd-major',
    name: 'D Major',
    type: 'major',
    rootMidi: ROOT_MIDI.D,
    rootName: 'D',
    intervals: MAJOR_INTERVALS,
    noteNames: ['D', 'E', 'F♯', 'G', 'A', 'B', 'C♯'],
  },
  {
    id: 'eb-major',
    name: 'E♭ Major',
    type: 'major',
    rootMidi: ROOT_MIDI.Eb,
    rootName: 'E♭',
    intervals: MAJOR_INTERVALS,
    noteNames: ['E♭', 'F', 'G', 'A♭', 'B♭', 'C', 'D'],
  },
  {
    id: 'e-major',
    name: 'E Major',
    type: 'major',
    rootMidi: ROOT_MIDI.E,
    rootName: 'E',
    intervals: MAJOR_INTERVALS,
    noteNames: ['E', 'F♯', 'G♯', 'A', 'B', 'C♯', 'D♯'],
  },
  {
    id: 'f-major',
    name: 'F Major',
    type: 'major',
    rootMidi: ROOT_MIDI.F,
    rootName: 'F',
    intervals: MAJOR_INTERVALS,
    noteNames: ['F', 'G', 'A', 'B♭', 'C', 'D', 'E'],
  },
  {
    id: 'fs-major',
    name: 'F♯ Major',
    type: 'major',
    rootMidi: ROOT_MIDI.Fs,
    rootName: 'F♯',
    intervals: MAJOR_INTERVALS,
    noteNames: ['F♯', 'G♯', 'A♯', 'B', 'C♯', 'D♯', 'E♯'],
  },
  {
    id: 'g-major',
    name: 'G Major',
    type: 'major',
    rootMidi: ROOT_MIDI.G,
    rootName: 'G',
    intervals: MAJOR_INTERVALS,
    noteNames: ['G', 'A', 'B', 'C', 'D', 'E', 'F♯'],
  },
  {
    id: 'ab-major',
    name: 'A♭ Major',
    type: 'major',
    rootMidi: ROOT_MIDI.Ab,
    rootName: 'A♭',
    intervals: MAJOR_INTERVALS,
    noteNames: ['A♭', 'B♭', 'C', 'D♭', 'E♭', 'F', 'G'],
  },
  {
    id: 'a-major',
    name: 'A Major',
    type: 'major',
    rootMidi: ROOT_MIDI.A,
    rootName: 'A',
    intervals: MAJOR_INTERVALS,
    noteNames: ['A', 'B', 'C♯', 'D', 'E', 'F♯', 'G♯'],
  },
  {
    id: 'bb-major',
    name: 'B♭ Major',
    type: 'major',
    rootMidi: ROOT_MIDI.Bb,
    rootName: 'B♭',
    intervals: MAJOR_INTERVALS,
    noteNames: ['B♭', 'C', 'D', 'E♭', 'F', 'G', 'A'],
  },
  {
    id: 'b-major',
    name: 'B Major',
    type: 'major',
    rootMidi: ROOT_MIDI.B,
    rootName: 'B',
    intervals: MAJOR_INTERVALS,
    noteNames: ['B', 'C♯', 'D♯', 'E', 'F♯', 'G♯', 'A♯'],
  },

  // ─── 12 Natural Minor Scales ────────────────────────────────────────────────
  {
    id: 'a-natural-minor',
    name: 'A Natural Minor',
    type: 'natural-minor',
    rootMidi: ROOT_MIDI.A,
    rootName: 'A',
    intervals: MINOR_INTERVALS,
    noteNames: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
  },
  {
    id: 'bb-natural-minor',
    name: 'B♭ Natural Minor',
    type: 'natural-minor',
    rootMidi: ROOT_MIDI.Bb,
    rootName: 'B♭',
    intervals: MINOR_INTERVALS,
    noteNames: ['B♭', 'C', 'D♭', 'E♭', 'F', 'G♭', 'A♭'],
  },
  {
    id: 'b-natural-minor',
    name: 'B Natural Minor',
    type: 'natural-minor',
    rootMidi: ROOT_MIDI.B,
    rootName: 'B',
    intervals: MINOR_INTERVALS,
    noteNames: ['B', 'C♯', 'D', 'E', 'F♯', 'G', 'A'],
  },
  {
    id: 'c-natural-minor',
    name: 'C Natural Minor',
    type: 'natural-minor',
    rootMidi: ROOT_MIDI.C,
    rootName: 'C',
    intervals: MINOR_INTERVALS,
    noteNames: ['C', 'D', 'E♭', 'F', 'G', 'A♭', 'B♭'],
  },
  {
    id: 'cs-natural-minor',
    name: 'C♯ Natural Minor',
    type: 'natural-minor',
    rootMidi: ROOT_MIDI.Db,
    rootName: 'C♯',
    intervals: MINOR_INTERVALS,
    noteNames: ['C♯', 'D♯', 'E', 'F♯', 'G♯', 'A', 'B'],
  },
  {
    id: 'd-natural-minor',
    name: 'D Natural Minor',
    type: 'natural-minor',
    rootMidi: ROOT_MIDI.D,
    rootName: 'D',
    intervals: MINOR_INTERVALS,
    noteNames: ['D', 'E', 'F', 'G', 'A', 'B♭', 'C'],
  },
  {
    id: 'eb-natural-minor',
    name: 'E♭ Natural Minor',
    type: 'natural-minor',
    rootMidi: ROOT_MIDI.Eb,
    rootName: 'E♭',
    intervals: MINOR_INTERVALS,
    noteNames: ['E♭', 'F', 'G♭', 'A♭', 'B♭', 'C♭', 'D♭'],
  },
  {
    id: 'e-natural-minor',
    name: 'E Natural Minor',
    type: 'natural-minor',
    rootMidi: ROOT_MIDI.E,
    rootName: 'E',
    intervals: MINOR_INTERVALS,
    noteNames: ['E', 'F♯', 'G', 'A', 'B', 'C', 'D'],
  },
  {
    id: 'f-natural-minor',
    name: 'F Natural Minor',
    type: 'natural-minor',
    rootMidi: ROOT_MIDI.F,
    rootName: 'F',
    intervals: MINOR_INTERVALS,
    noteNames: ['F', 'G', 'A♭', 'B♭', 'C', 'D♭', 'E♭'],
  },
  {
    id: 'fs-natural-minor',
    name: 'F♯ Natural Minor',
    type: 'natural-minor',
    rootMidi: ROOT_MIDI.Fs,
    rootName: 'F♯',
    intervals: MINOR_INTERVALS,
    noteNames: ['F♯', 'G♯', 'A', 'B', 'C♯', 'D', 'E'],
  },
  {
    id: 'g-natural-minor',
    name: 'G Natural Minor',
    type: 'natural-minor',
    rootMidi: ROOT_MIDI.G,
    rootName: 'G',
    intervals: MINOR_INTERVALS,
    noteNames: ['G', 'A', 'B♭', 'C', 'D', 'E♭', 'F'],
  },
  {
    id: 'gs-natural-minor',
    name: 'G♯ Natural Minor',
    type: 'natural-minor',
    rootMidi: ROOT_MIDI.Ab,
    rootName: 'G♯',
    intervals: MINOR_INTERVALS,
    noteNames: ['G♯', 'A♯', 'B', 'C♯', 'D♯', 'E', 'F♯'],
  },
]

// Quick sanity check (evaluated at module load in development)
if (import.meta.env.DEV) {
  console.assert(SCALES.length === 24, `Expected 24 scales, got ${SCALES.length}`)
  const cMajor = SCALES.find((s) => s.id === 'c-major')!
  console.assert(
    JSON.stringify(cMajor.intervals) === JSON.stringify([0, 2, 4, 5, 7, 9, 11]),
    'C Major intervals incorrect',
  )
}
