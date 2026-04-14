# Implementation Plan: MIDI Scale Practice

**Branch**: `001-midi-scale-practice` | **Date**: 2026-04-13 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `specs/001-midi-scale-practice/spec.md`

## Summary

Build a client-side web application (Vite + React + TypeScript) that connects to a MIDI keyboard via the browser's Web MIDI API and guides users through piano scale practice. Users select one of 24 scales (major and natural minor), set a tempo, and play along to a Web Audio API metronome. The app gives real-time visual feedback — advancing through the scale only when the correct note is played — with no backend or persistence required.

## Technical Context

**Language/Version**: TypeScript 5.x
**Primary Dependencies**: React 19.x, Vite 6.x, Web MIDI API (browser-native), Web Audio API (browser-native), Vitest + React Testing Library
**Storage**: None (no persistence; each session is standalone)
**Testing**: Vitest + @testing-library/react
**Target Platform**: Modern desktop browser — Chrome 43+ / Edge 79+ (Web MIDI requirement)
**Project Type**: Web application (single-page, client-side only)
**Performance Goals**: MIDI note event detection and visual feedback within 50 ms; metronome timing drift < 5 ms per beat
**Constraints**: Web MIDI requires HTTPS or localhost; Firefox/Safari unsupported in v1
**Scale/Scope**: 24 scales, single-user, no login, no server

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

The project constitution (`/.specify/memory/constitution.md`) is a blank template — no project-specific principles have been ratified yet. No gates to enforce.

**Post-design check**: No constitution violations identified. The design is appropriately simple for the stated scope: single-page client app, no backend, no unnecessary abstractions.

## Project Structure

### Documentation (this feature)

```text
specs/001-midi-scale-practice/
├── plan.md              ← This file
├── spec.md              ← Feature specification
├── research.md          ← Phase 0 research findings
├── data-model.md        ← Phase 1 data model
├── quickstart.md        ← Phase 1 developer setup guide
├── contracts/
│   └── component-contracts.md  ← Phase 1 component/hook API contracts
└── tasks.md             ← Phase 2 (created by /speckit.tasks)
```

### Source Code (repository root)

```text
piano-scale-practice/          ← Vite project root (created by npm create vite@latest)
├── src/
│   ├── components/
│   │   ├── MidiStatus/        ← Device connection status display
│   │   ├── ScaleSelector/     ← Scale picker (24 scales, grouped by type)
│   │   ├── TempoControl/      ← BPM input control
│   │   ├── NoteDisplay/       ← Current note + progress + correct/incorrect feedback
│   │   ├── MetronomeIndicator/ ← Visual beat pulse + BPM display
│   │   ├── SessionControls/   ← Start/Stop buttons
│   │   └── BrowserWarning/    ← Shown when Web MIDI unsupported
│   ├── hooks/
│   │   ├── useMidi.ts          ← Web MIDI device management + note events
│   │   ├── useMetronome.ts     ← AudioContext lookahead metronome
│   │   └── usePracticeSession.ts ← Session state via useReducer
│   ├── data/
│   │   └── scales.ts           ← Static library: 24 Scale objects
│   ├── types/
│   │   └── index.ts            ← Scale, PracticeSessionState, MidiDevice, NoteEvent, Tempo
│   ├── App.tsx                 ← Root component; wires all hooks and components
│   ├── main.tsx
│   └── test-setup.ts
├── tests/
│   ├── unit/                   ← Hook and pure-logic tests
│   └── integration/            ← Full practice flow tests (simulated MIDI)
├── public/
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

**Structure Decision**: Single web application (Option 2 simplified — frontend only, no backend). All business logic lives in custom hooks; components are presentation-only. The Vite project root is placed directly in the repository root as this is the sole project in the repository.

## Complexity Tracking

No constitution violations identified. No complexity justification required.

---

## Phase 0: Research Summary

See [research.md](./research.md) for full findings. Key decisions:

| Topic | Decision |
|-------|----------|
| MIDI browser API | Native Web MIDI API; Chrome/Edge only for v1 |
| Metronome timing | Web Audio API `AudioContext` lookahead scheduler (~25 ms interval, ~100 ms lookahead) |
| React MIDI state | `useRef` mirror for stale closure safety; `useReducer` for session state |
| Scale data | Semitone interval arrays + pre-computed note name arrays; static 24-scale file |
| Test tooling | Vitest + React Testing Library; mock `navigator.requestMIDIAccess` in tests |

---

## Phase 1: Design Artifacts

| Artifact | Path | Status |
|----------|------|--------|
| Data model | [data-model.md](./data-model.md) | Complete |
| Component contracts | [contracts/component-contracts.md](./contracts/component-contracts.md) | Complete |
| Quickstart | [quickstart.md](./quickstart.md) | Complete |

### Key Design Decisions

**MIDI Note Matching**: The session reducer compares `noteEvent.midiNote % 12` against `(scale.rootMidi + scale.intervals[currentNoteIndex]) % 12`. Modulo 12 means any octave of the correct note is accepted — the user is not constrained to a specific octave.

**Session Flow**:
```
idle → [user selects scale + sets bpm + presses Start] →
active → [metronome plays + NoteDisplay shows first note] →
[user plays notes one by one] →
[correct final note] → completed
```

**Error handling (edge cases from spec)**:
- MIDI disconnection during session: `useMidi` updates `devices`; session enters `idle` state if active device disconnects
- Simultaneous notes (chords): only the lowest-pitched simultaneous note-on event is processed; duplicates within 50 ms window are ignored
- Extreme tempos: TempoControl clamps input to [20, 300] BPM before passing to metronome

---

## Implementation Order (for /speckit.tasks)

Prioritised by user story dependency:

1. **Foundation** — `types/index.ts`, `data/scales.ts` (no dependencies)
2. **Session Logic** — `usePracticeSession` + reducer + tests (depends on types)
3. **MIDI Hook** — `useMidi` + mock harness for tests (depends on types)
4. **Metronome Hook** — `useMetronome` + tests (depends on types)
5. **Core UI** — `NoteDisplay`, `ScaleSelector`, `TempoControl`, `SessionControls` (depends on hooks + types)
6. **Device UI** — `MidiStatus`, `BrowserWarning` (depends on useMidi)
7. **Wiring** — `App.tsx` composing all hooks + components (depends on all above)
8. **Integration test** — simulated full practice flow (depends on App + all hooks)
9. **Styling pass** — visual polish; confirm feedback colours meet SC-004
