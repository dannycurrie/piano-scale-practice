# Data Model: MIDI Scale Practice

**Branch**: `001-midi-scale-practice` | **Date**: 2026-04-13

## Overview

This application is entirely client-side with no persistence. All entities exist only in memory during a session. The data model defines the TypeScript types that flow through the application.

---

## Entity: Scale

Represents a named musical scale — the user's practice target.

```
Scale
├── id: string                  — Unique identifier (e.g., "c-major", "a-natural-minor")
├── name: string                — Display name (e.g., "C Major", "A Natural Minor")
├── type: "major" | "natural-minor"
├── rootMidi: number            — MIDI note number of the root (0–127; e.g., 60 = Middle C)
├── rootName: string            — Display name of root note (e.g., "C", "F♯")
├── intervals: number[]         — Semitone offsets from root (7 values; e.g., [0,2,4,5,7,9,11])
└── noteNames: string[]         — Display names for each note in order (7 values; e.g., ["C","D","E","F","G","A","B"])
```

**Validation rules**:
- `intervals` always has exactly 7 elements; first element is always 0
- `noteNames` always has exactly 7 elements; length matches `intervals`
- `rootMidi` is an integer in range 0–127

**Derived value** (not stored, computed at runtime):
- `midiNotes: number[]` — `intervals.map(i => rootMidi + i)` — the actual MIDI note numbers to expect during the session

---

## Entity: PracticeSessionState

The in-memory state of an active (or completed) practice session. Managed by `useReducer`.

```
PracticeSessionState
├── status: "idle" | "active" | "completed"
├── scale: Scale | null          — The selected scale; null when idle
├── bpm: number                  — Metronome tempo in beats per minute (range: 20–300)
├── currentNoteIndex: number     — Index into scale.noteNames; which note the user must play next (0–6)
├── lastNoteResult: "none" | "correct" | "incorrect"  — Feedback state for the most recent note input
├── correctCount: number         — Total correct notes played in this session
└── incorrectCount: number       — Total incorrect notes played in this session
```

**State transitions**:
```
idle  ──[SESSION_START]──►  active  ──[NOTE_CORRECT, index=6]──►  completed
                                    ◄──[SESSION_STOP]──────────────────────
active ──[NOTE_CORRECT, index<6]──► active (currentNoteIndex++)
active ──[NOTE_WRONG]───────────►  active (lastNoteResult = "incorrect", incorrectCount++)
```

**Actions (reducer)**:
- `SESSION_START { scale, bpm }` — Transitions idle → active; resets all counters
- `SESSION_STOP` — Returns to idle from any state
- `NOTE_CORRECT` — Advances `currentNoteIndex`; if last note, transitions to completed
- `NOTE_WRONG` — Sets `lastNoteResult = "incorrect"`, increments `incorrectCount`

---

## Entity: MidiDevice

Represents a connected MIDI input device. Ephemeral — not persisted.

```
MidiDevice
├── id: string          — Browser-assigned device ID
├── name: string        — Human-readable device name (e.g., "Arturia MiniLab mkII")
└── state: "connected" | "disconnected"
```

**Notes**:
- The application only uses MIDI input devices (keyboards), not output devices.
- Multiple devices may be listed; the user selects which to listen to, or all inputs are monitored simultaneously (see contracts).

---

## Entity: NoteEvent

A single note-on event received from a MIDI input.

```
NoteEvent
├── midiNote: number     — MIDI note number (0–127)
├── noteName: string     — Human-readable name (e.g., "C4", "F♯3")
├── velocity: number     — Key pressure (1–127; 0 is treated as note-off)
└── timestamp: number    — DOMHighResTimeStamp from the MIDI event
```

**Processing rule**: Events with `velocity === 0` or status byte `0x8n` are note-off events and are ignored for practice purposes (the app checks only note-on).

---

## Entity: Tempo

A simple scalar; captured in `PracticeSessionState.bpm`.

```
Tempo
├── bpm: number      — Beats per minute (integer; range 20–300)
```

**Default**: 60 BPM
**Validation**: Must be an integer; clamped to [20, 300] at input boundaries.

---

## Relationships

```
Scale ──────────────────────── PracticeSessionState
  (1 scale selected per session; embedded in state)

MidiDevice ─────────────────── NoteEvent
  (1 device produces many note events during a session)

NoteEvent ──────────────────── PracticeSessionState
  (note events drive state transitions via NOTE_CORRECT / NOTE_WRONG)
```

---

## Static Data: Scale Library

The 24-scale library is a static `scales.ts` file — no database or API. At runtime it is loaded once and filtered/searched in memory.

**Structure** (one entry, illustrative):
```
{
  id: "c-major",
  name: "C Major",
  type: "major",
  rootMidi: 60,
  rootName: "C",
  intervals: [0, 2, 4, 5, 7, 9, 11],
  noteNames: ["C", "D", "E", "F", "G", "A", "B"]
}
```

Total entries: 24 (12 major × 1 octave + 12 natural minor × 1 octave).
