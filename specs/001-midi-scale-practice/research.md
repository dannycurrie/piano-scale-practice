# Research: MIDI Scale Practice

**Branch**: `001-midi-scale-practice` | **Date**: 2026-04-13

## Decision 1: Web MIDI API

**Decision**: Use the native Web MIDI API with explicit browser-support messaging.

**Rationale**:
- Chrome and Edge support Web MIDI natively (no plugin required). These are the only supported browsers for v1, consistent with the spec's desktop scope.
- Access is granted via `navigator.requestMIDIAccess()` in a secure context (HTTPS or localhost). Browsers show a permission prompt the first time; subsequent visits re-use the stored permission.
- MIDI events arrive as `MIDIMessageEvent` with a `data` Uint8Array: `data[0]` encodes command + channel, `data[1]` is note number (0–127, middle C = 60), `data[2]` is velocity. Note-on is status byte `0x9n`; note-off is `0x8n` or note-on with velocity 0.
- Hardware MIDI baseline latency is 3–4 ms; browser round-trip typically 10–50 ms. This is well within the spec's 50 ms requirement.
- Known gotcha: MIDI port enumeration returns a `MIDIInputMap` (Map-like), not an array. Use `midiAccess.inputs.forEach()` or spread to iterate.

**Alternatives Considered**:
- **webmidi.js library**: Abstracts raw bytes into friendly note names/events. Rejected for v1 to keep dependencies minimal; the raw API is straightforward for this use case.
- **WebMIDIAPIShim polyfill**: Extends support to Firefox/Safari via a Jazz Plugin. Rejected because the plugin install step adds friction and Safari/Firefox are out of v1 scope.

---

## Decision 2: Metronome Timing

**Decision**: Use the Web Audio API `AudioContext` with a lookahead scheduler for drift-free metronome beats.

**Rationale**:
- `setInterval` fires on the JavaScript main thread, which is subject to jitter from DOM work and garbage collection. For audio, this causes audible timing drift.
- `AudioContext.currentTime` runs on a separate high-precision thread. Audio events scheduled against it fire at exact times regardless of main-thread congestion.
- **Lookahead scheduler pattern**: A `setInterval` fires every ~25 ms. Each callback schedules all beats that fall within the next ~100 ms lookahead window using `AudioContext`. The overlap between the interval variance and the lookahead window prevents any beat from being missed.
- For the click sound: a short `OscillatorNode` (e.g., 1000 Hz for 60 ms) scheduled via `oscillator.start(scheduledTime)` is sufficient and requires no audio assets.

**Alternatives Considered**:
- **Pure `setInterval`**: Simpler but produces audible jitter above ~120 BPM. Rejected.
- **Web Workers timer**: More isolated from main thread but adds message-passing complexity. Lookahead pattern on main thread is sufficient.

---

## Decision 3: React State Management for MIDI Input

**Decision**: Use `useReducer` for practice session state; mirror mutable values into `useRef` to avoid stale closures inside MIDI event listeners.

**Rationale**:
- MIDI listeners registered in `useEffect` capture state at the time of registration. Without a ref mirror, the listener would always see the initial `noteIndex = 0` even as session progresses.
- **Pattern**: `const stateRef = useRef(state); useEffect(() => { stateRef.current = state; }, [state]);`. Inside the MIDI handler, read `stateRef.current` to always get the latest value.
- `useReducer` handles the session's interdependent state (`currentNoteIndex`, `sessionActive`, `errorCount`) through typed actions (`NOTE_CORRECT`, `NOTE_WRONG`, `SESSION_START`, `SESSION_STOP`), making transitions testable in isolation.

**Alternatives Considered**:
- **`useEffectEvent` (React 19+)**: Cleaner than refs for this pattern. Will be the preferred approach once React 19 is stable and adopted; can be migrated to without API changes.
- **Zustand/Redux**: External global state. Overkill for a single-screen session with no cross-component write conflicts.

---

## Decision 4: Scale Data Representation

**Decision**: Represent scales as semitone interval arrays from the root note; pair with a display-friendly note-name array.

**Rationale**:
- Semitone intervals are transposable and compact. Major scale = `[0, 2, 4, 5, 7, 9, 11]`. Natural minor = `[0, 2, 3, 5, 7, 8, 10]`.
- To get the actual MIDI note numbers for a scale, add the root MIDI note to each interval value.
- Store display note names separately (e.g., `["C", "D", "E", "F", "G", "A", "B"]`) per scale entry, rather than computing enharmonic equivalents at runtime.
- The 24-scale library (12 major + 12 natural minor) is a static data file — no dynamic generation needed.

**All 12 Major Scales (ascending, one octave)**:

| Scale | Notes |
|-------|-------|
| C Major | C D E F G A B |
| D♭ Major | D♭ E♭ F G♭ A♭ B♭ C |
| D Major | D E F♯ G A B C♯ |
| E♭ Major | E♭ F G A♭ B♭ C D |
| E Major | E F♯ G♯ A B C♯ D♯ |
| F Major | F G A B♭ C D E |
| F♯ Major | F♯ G♯ A♯ B C♯ D♯ E♯ |
| G Major | G A B C D E F♯ |
| A♭ Major | A♭ B♭ C D♭ E♭ F G |
| A Major | A B C♯ D E F♯ G♯ |
| B♭ Major | B♭ C D E♭ F G A |
| B Major | B C♯ D♯ E F♯ G♯ A♯ |

**All 12 Natural Minor Scales (ascending, one octave)**:

| Scale | Notes |
|-------|-------|
| A Minor | A B C D E F G |
| B♭ Minor | B♭ C D♭ E♭ F G♭ A♭ |
| B Minor | B C♯ D E F♯ G A |
| C Minor | C D E♭ F G A♭ B♭ |
| C♯ Minor | C♯ D♯ E F♯ G♯ A B |
| D Minor | D E F G A B♭ C |
| E♭ Minor | E♭ F G♭ A♭ B♭ C♭ D♭ |
| E Minor | E F♯ G A B C D |
| F Minor | F G A♭ B♭ C D♭ E♭ |
| F♯ Minor | F♯ G♯ A B C♯ D E |
| G Minor | G A B♭ C D E♭ F |
| G♯ Minor | G♯ A♯ B C♯ D♯ E F♯ |

**Alternatives Considered**:
- **Simple string arrays** (e.g., `["C", "D", "E"]`): Easy to display but requires separate transposition logic. Rejected in favour of a single source-of-truth interval pattern.
- **Computed-on-the-fly from root + intervals**: Cleaner for the data file but requires enharmonic-spelling logic at runtime. For 24 static scales, pre-computed note-name arrays are simpler and more predictable.

---

## Decision 5: Technology Stack

**Decision**: Vite + React + TypeScript, tested with Vitest + React Testing Library.

**Rationale**:
- User specified Vite + React. TypeScript is the modern default for React projects; adds type safety for MIDI byte parsing and scale data.
- Vitest is Vite's native test runner (shared config, fast HMR-aware testing). React Testing Library for component tests.
- No backend required; the application is entirely client-side.
- Supported browsers: Chrome 43+ and Edge 79+ (Web MIDI requirement). The app should display a clear "unsupported browser" message on Firefox/Safari.

**Alternatives Considered**:
- **JavaScript (no TypeScript)**: Simpler setup. Rejected — TypeScript pays off for the MIDI byte parsing, scale data types, and session state shape.
- **Create React App**: Deprecated. Vite is the standard.
- **Jest**: Works with React but requires extra config in a Vite project. Vitest is a drop-in replacement.
