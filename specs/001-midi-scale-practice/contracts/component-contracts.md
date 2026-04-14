# Component Contracts: MIDI Scale Practice

**Branch**: `001-midi-scale-practice` | **Date**: 2026-04-13

These contracts define the public interface of each React component and custom hook. They are technology-agnostic descriptions of inputs, outputs, and behaviour — not implementation code.

---

## Custom Hooks

### `useMidi()`

Manages MIDI device discovery and note event streaming.

**Returns**:
```
{
  isSupported: boolean        — false when browser does not support Web MIDI
  devices: MidiDevice[]       — currently connected MIDI input devices
  permissionState: "pending" | "granted" | "denied" | "unavailable"
  lastNote: NoteEvent | null  — most recent note-on event (null before any event)
  requestAccess: () => void   — call to trigger the browser's MIDI permission prompt
}
```

**Behaviour**:
- On mount, checks Web MIDI API availability; sets `isSupported`
- Does NOT auto-request permission; caller invokes `requestAccess()`
- Once access is granted, subscribes to all connected MIDI inputs
- Updates `devices` when inputs are connected or disconnected (hot-plug)
- Updates `lastNote` on every note-on event; ignores note-off events

---

### `useMetronome(bpm, isActive)`

Drives the metronome click using the Web Audio API lookahead scheduler.

**Parameters**:
```
bpm: number       — beats per minute (20–300)
isActive: boolean — true = metronome running, false = stopped
```

**Returns**:
```
{
  currentBeat: number   — beat counter (increments each beat; 0 before first beat)
  isRunning: boolean    — reflects current running state
}
```

**Behaviour**:
- When `isActive` becomes true, starts the lookahead scheduler; audible click begins
- When `isActive` becomes false, stops scheduling; click stops cleanly after current lookahead window
- `currentBeat` increments once per beat; consumers use this for visual pulse animations
- Click sound: short pitched tone (~1000 Hz, ~60 ms duration)
- If `bpm` changes while active, the scheduler adapts starting from the next scheduled beat

---

### `usePracticeSession()`

Manages all practice session state via a reducer.

**Returns**:
```
{
  state: PracticeSessionState
  startSession: (scale: Scale, bpm: number) => void
  stopSession: () => void
  handleNoteEvent: (note: NoteEvent) => void
}
```

**Behaviour**:
- `startSession` initialises a new session; resets all counters
- `handleNoteEvent` compares the incoming MIDI note number against the expected note; dispatches `NOTE_CORRECT` or `NOTE_WRONG`
- When the final note (index 6) is correctly played, state transitions to `"completed"` automatically
- `stopSession` returns to `"idle"` from any state

---

## Components

### `<MidiStatus />`

Displays the current MIDI connection state and device list.

**Props**: none (consumes `useMidi` internally or via context)

**Displays**:
- "MIDI not supported" with browser upgrade guidance — when `isSupported = false`
- "Connect a MIDI keyboard to begin" — when `permissionState = "unavailable"` or `devices` is empty
- "Grant MIDI Access" button — when `permissionState = "pending"`
- "Permission denied" with retry option — when `permissionState = "denied"`
- List of connected device names — when `permissionState = "granted"` and `devices.length > 0`

**Events emitted**: none

---

### `<ScaleSelector onSelect(scale) />`

Displays the 24-scale library and lets the user choose a scale to practice.

**Props**:
```
onSelect: (scale: Scale) => void    — called when a scale is chosen
selectedId: string | null           — currently selected scale id (for highlight)
disabled: boolean                   — true during an active session
```

**Displays**:
- Two groups: "Major Scales" and "Natural Minor Scales"
- Each scale name, with the currently selected scale visually distinguished
- All items disabled (non-interactive) when `disabled = true`

**Events emitted**: `onSelect(scale)` on user choice

---

### `<TempoControl bpm onChange(bpm) />`

Lets the user set the practice tempo.

**Props**:
```
bpm: number                     — current BPM value (controlled)
onChange: (bpm: number) => void — called with new BPM on change
disabled: boolean               — true during an active session
min: number                     — lower bound (default 20)
max: number                     — upper bound (default 300)
```

**Displays**:
- Numeric input showing current BPM
- Increment/decrement controls
- Visual label "BPM"
- Input clamped to [min, max]; non-integer values rounded

**Events emitted**: `onChange(bpm)` on any value change

---

### `<NoteDisplay scale currentNoteIndex lastNoteResult />`

Shows which note the user must play next and their progress through the scale.

**Props**:
```
scale: Scale
currentNoteIndex: number                              — 0–6
lastNoteResult: "none" | "correct" | "incorrect"
```

**Displays**:
- All 7 note names in sequence
- Current target note visually prominent (e.g., larger, highlighted)
- Completed notes shown as played (e.g., dimmed or checked)
- Last result colour: green on "correct", red on "incorrect", neutral on "none"
- Progress text: "Note 3 of 7" (or equivalent)

**Events emitted**: none (display only)

---

### `<MetronomeIndicator currentBeat isRunning bpm />`

Shows the metronome pulse and current tempo.

**Props**:
```
currentBeat: number    — increments each beat; used to animate the pulse
isRunning: boolean
bpm: number
```

**Displays**:
- Visual pulse that animates on each beat
- Current BPM value
- Visual indicator of running vs. stopped state

**Events emitted**: none (display only)

---

### `<SessionControls onStart onStop disabled />`

Start/Stop controls for a practice session.

**Props**:
```
onStart: () => void
onStop: () => void
canStart: boolean    — false when no scale selected or no MIDI device
isActive: boolean    — true when session is running
```

**Displays**:
- "Start Practice" button — visible when `!isActive`; disabled when `!canStart`
- "Stop" button — visible when `isActive`

**Events emitted**: `onStart()` / `onStop()`

---

### `<BrowserWarning />` *(conditionally rendered)*

Shown when the browser does not support Web MIDI.

**Props**: none

**Displays**:
- Message explaining that MIDI requires Chrome or Edge
- Link to download Chrome (or guidance to use a supported browser)

---

## Application Shell: `<App />`

Composes all components. Owns the top-level `bpm` state and selected `scale` state. Passes callbacks down.

**Wiring summary**:
```
App
├── useMidi()             → MidiStatus, usePracticeSession (lastNote)
├── useMetronome()        → MetronomeIndicator
├── usePracticeSession()  → NoteDisplay, SessionControls
├── ScaleSelector         → (onSelect updates App scale state)
└── TempoControl          → (onChange updates App bpm state)
```
