# Tasks: MIDI Scale Practice

**Input**: Design documents from `specs/001-midi-scale-practice/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, contracts/ ✓, quickstart.md ✓

**Tests**: Not explicitly requested — test tasks omitted. Add test tasks manually if TDD approach is desired.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1–US4, maps to spec.md priorities)
- Exact file paths are included in every task description

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Scaffold the Vite + React + TypeScript project and configure tooling

- [x] T001 Scaffold Vite + React + TypeScript project using `npm create vite@latest . -- --template react-ts` at repository root; verify `npm run dev` starts successfully
- [x] T002 Install and configure Vitest + React Testing Library: add `vitest`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom` as dev dependencies; add `test` script to `package.json`; configure `vite.config.ts` with `test: { environment: 'jsdom', setupFiles: ['./src/test-setup.ts'] }`; create `src/test-setup.ts`
- [x] T003 [P] Configure ESLint with TypeScript strict rules: verify `tsconfig.json` has `strict: true`; confirm `eslint` runs without errors on the scaffolded project via `npm run lint`
- [x] T004 Create the full `src/` directory skeleton per `quickstart.md`: `src/components/` (with subdirectories for MidiStatus, ScaleSelector, TempoControl, NoteDisplay, MetronomeIndicator, SessionControls, BrowserWarning), `src/hooks/`, `src/data/`, `src/types/`

**Checkpoint**: `npm run dev` starts; `npm run lint` passes; directory structure matches `quickstart.md`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Type definitions and static data that every user story depends on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T005 Implement `src/types/index.ts` — define and export all TypeScript types per `data-model.md`: `Scale`, `PracticeSessionState`, `SessionAction` (union of `SESSION_START`, `SESSION_STOP`, `NOTE_CORRECT`, `NOTE_WRONG` actions), `MidiDevice`, `NoteEvent`, `Tempo`
- [x] T006 Implement `src/data/scales.ts` — define and export the `SCALES` array containing all 24 `Scale` objects (12 major + 12 natural minor) with correct `id`, `name`, `type`, `rootMidi`, `rootName`, `intervals`, and `noteNames` fields per `data-model.md` and the note tables in `research.md`

**Checkpoint**: Both files compile with `tsc --noEmit`; `SCALES.length === 24`; spot-check: C Major has `intervals: [0,2,4,5,7,9,11]` and `noteNames: ['C','D','E','F','G','A','B']`

---

## Phase 3: User Story 1 — Connect Keyboard and Start Practicing (Priority: P1) 🎯 MVP

**Goal**: A user connects a MIDI keyboard, presses Start, and practices a scale one note at a time — the display advances on correct notes and shows an error on wrong ones.

**Independent Test**: Connect a MIDI keyboard in Chrome, select any scale, press Start, play notes one by one — correct notes advance the display; incorrect notes show a visual error and hold position; the final correct note completes the session. No scale selector UI or fancy feedback required — hard-coded scale and minimal display is acceptable at this milestone.

### Implementation for User Story 1

- [ ] T007 [P] [US1] Implement `src/hooks/usePracticeSession.ts` — export `usePracticeSession()` per the hook contract in `contracts/component-contracts.md`; internally implement a `sessionReducer` that handles all four `SessionAction` types; the `handleNoteEvent` function must compare `noteEvent.midiNote % 12` against `(scale.rootMidi + scale.intervals[currentNoteIndex]) % 12` so any octave of the correct pitch is accepted
- [ ] T008 [P] [US1] Implement `src/hooks/useMidi.ts` — export `useMidi()` per the hook contract; use `navigator.requestMIDIAccess()` inside a `useEffect`; subscribe to all `MIDIInput` `midimessage` events; parse the `Uint8Array` to produce `NoteEvent` objects (ignore events with `data[0] >> 4 !== 9` or `data[2] === 0`); update `lastNote` state on each note-on; update `devices` list on `statechange` events; set `isSupported: false` when `navigator.requestMIDIAccess` is undefined
- [ ] T009 [P] [US1] Implement `src/hooks/useMetronome.ts` — export `useMetronome(bpm, isActive)` per the hook contract; use an `AudioContext` with a lookahead scheduler (25 ms `setInterval`, 100 ms lookahead window) to schedule short `OscillatorNode` clicks (~1000 Hz, 60 ms duration); increment `currentBeat` state each scheduled beat; clean up AudioContext and interval on unmount or when `isActive` becomes false
- [ ] T010 [US1] Create `src/components/NoteDisplay/NoteDisplay.tsx` — accept props `{ scale, currentNoteIndex, lastNoteResult }` per the component contract; render all 7 note names in sequence; visually distinguish the current target note (bold or underline is sufficient at MVP); show "Correct!" in green when `lastNoteResult === 'correct'` and "Wrong note" in red when `lastNoteResult === 'incorrect'`; show "Note N of 7" progress text
- [ ] T011 [US1] Create `src/components/SessionControls/SessionControls.tsx` — accept props `{ onStart, onStop, canStart, isActive }` per the component contract; render a "Start Practice" button (disabled when `!canStart`) and a "Stop" button (visible only when `isActive`)
- [ ] T012 [US1] Wire `src/App.tsx` for US1 MVP: call `useMidi()`, `usePracticeSession()`, and `useMetronome(bpm, isSessionActive)`; pass `useMidi().lastNote` to `usePracticeSession().handleNoteEvent` inside a `useEffect` (use `useRef` mirror on `handleNoteEvent` to avoid stale closure); hard-code `bpm = 60` and `scale = SCALES[0]` (C Major) for now; render `<NoteDisplay>` and `<SessionControls>`; verify full practice flow works end-to-end in Chrome with a MIDI keyboard

**Checkpoint**: US1 independently functional — connect MIDI keyboard, open app, press Start, play C Major scale; correct/incorrect feedback visible; session completes on final note

---

## Phase 4: User Story 2 — Select Scale and Configure Tempo (Priority: P2)

**Goal**: Users can browse and select from 24 scales and set their preferred BPM before starting, without requiring a MIDI keyboard connected.

**Independent Test**: Without a MIDI keyboard, open the app; verify the scale list shows all 24 scales in two groups (Major, Natural Minor); select "G Major"; verify the notes displayed update to reflect the selection; change BPM to 80; verify Start button becomes enabled once a scale is selected.

### Implementation for User Story 2

- [ ] T013 [P] [US2] Create `src/components/ScaleSelector/ScaleSelector.tsx` — accept props `{ onSelect, selectedId, disabled }` per the component contract; render scales grouped into "Major Scales" and "Natural Minor Scales" sections from `SCALES`; highlight the selected scale; disable all interaction when `disabled === true`
- [ ] T014 [P] [US2] Create `src/components/TempoControl/TempoControl.tsx` — accept props `{ bpm, onChange, disabled, min, max }` per the component contract; render a number input, increment (+) and decrement (−) buttons; clamp values to `[min, max]`; call `onChange` with the new integer BPM on every valid change
- [ ] T015 [US2] Update `src/App.tsx` to manage `selectedScale` and `bpm` as state (replacing the hard-coded values from T012); render `<ScaleSelector>` and `<TempoControl>`; pass `selectedScale` and `bpm` to `usePracticeSession().startSession`; disable both controls (`disabled={isSessionActive}`) during an active session; disable the Start button when no scale is selected

**Checkpoint**: US2 independently functional — scale picker shows all 24 scales; selecting a scale and adjusting BPM works; Start is disabled until a scale is chosen; controls lock during session

---

## Phase 5: User Story 3 — Visual Feedback During Practice (Priority: P3)

**Goal**: During a session the user can see the current note clearly, get distinct correct/incorrect colour feedback, a progress indicator, and a visual metronome pulse.

**Independent Test**: Simulate a session (can use browser DevTools to fire synthetic MIDI events or manually observe with keyboard); verify: target note is visibly prominent; playing correct note shows green then advances; playing wrong note shows red and holds; progress counter increments; metronome indicator pulses at the configured BPM.

### Implementation for User Story 3

- [ ] T016 [P] [US3] Enhance `src/components/NoteDisplay/NoteDisplay.tsx` — add CSS classes (or inline styles) for the three `lastNoteResult` states: green background/border for `'correct'`, red background/border for `'incorrect'`, neutral for `'none'`; make the current target note larger/bolder; dim completed notes; ensure progress text is always visible
- [ ] T017 [P] [US3] Create `src/components/MetronomeIndicator/MetronomeIndicator.tsx` — accept props `{ currentBeat, isRunning, bpm }` per the component contract; animate a visual pulse (e.g., scale or opacity transition) each time `currentBeat` increments; display the current BPM value; show a distinct stopped state when `!isRunning`
- [ ] T018 [US3] Update `src/App.tsx` to pass `currentBeat` and `isRunning` from `useMetronome()` to `<MetronomeIndicator>`; verify the metronome visual pulse aligns with the audio click

**Checkpoint**: US3 independently functional — visual feedback is clear for all three note states; progress counter updates correctly; metronome pulses in sync with audio

---

## Phase 6: User Story 4 — MIDI Keyboard Detection and Status (Priority: P4)

**Goal**: The app detects connected MIDI devices on launch, shows their status, guides users when no device is connected, and handles devices plugged in after the app is open.

**Independent Test**: Without a MIDI keyboard: open the app and verify a "no device connected" message is shown and Start is disabled. Plug in a MIDI keyboard while the app is open and verify the device name appears and the connection status updates without a page refresh. Open in Firefox and verify a browser-unsupported warning is shown instead of the MIDI controls.

### Implementation for User Story 4

- [ ] T019 [P] [US4] Create `src/components/MidiStatus/MidiStatus.tsx` — consume the `permissionState`, `devices`, `isSupported`, and `requestAccess` values (pass as props from App); render: "No MIDI device connected" when `devices` is empty after permission granted; "Grant MIDI Access" button when `permissionState === 'pending'`; "Permission denied" with retry option when `permissionState === 'denied'`; list of connected device names when devices are present
- [ ] T020 [P] [US4] Create `src/components/BrowserWarning/BrowserWarning.tsx` — render a message explaining that Web MIDI requires Chrome or Edge; include a link to download Chrome; shown only when `isSupported === false`
- [ ] T021 [US4] Update `src/App.tsx` to render `<BrowserWarning />` when `isSupported === false` (replacing all other UI); render `<MidiStatus />` in all other states; pass MIDI state props down; ensure Start button remains disabled when `devices.length === 0`

**Checkpoint**: US4 independently functional — device detection and status messaging work correctly; unsupported browser warning shows in Firefox/Safari

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Edge case robustness, styling, and final validation

- [ ] T022 [P] Handle MIDI disconnect during active session in `src/hooks/useMidi.ts` — on `statechange` event, if the active input device state becomes `'disconnected'`, emit a `SESSION_STOP` signal (or set a `deviceLost` flag) so `App.tsx` can stop the session gracefully and show a "Device disconnected" message
- [ ] T023 Handle simultaneous chord notes (debounce) in `src/hooks/useMidi.ts` — track the timestamp of the last processed note-on event; if a new note-on arrives within 50 ms, process only the lowest-pitched note and ignore the rest; prevents chords from triggering multiple session state transitions
- [ ] T024 [P] Apply CSS styling pass across all components — ensure: correct feedback is visually green (accessible contrast), incorrect feedback is red (accessible contrast), the current target note is clearly prominent; test at 1280×800 desktop viewport
- [ ] T025 Validate against `quickstart.md` — run `npm run dev` (app loads in Chrome), `npm run build` (no TypeScript errors), `npm run test:run` (all tests pass if any exist); fix any remaining issues

**Checkpoint**: All edge cases handled; app builds and runs without errors; visual feedback meets contrast and clarity requirements

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 completion — **BLOCKS all user stories**
- **User Stories (Phases 3–6)**: All depend on Phase 2 completion; US1 must complete before US2 and US3 (they build on its wiring); US4 is independent of US2/US3
- **Polish (Phase 7)**: Depends on all user stories complete

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 — no story dependencies
- **US2 (P2)**: Can start after Phase 2 — builds on App.tsx state wiring from US1
- **US3 (P3)**: Can start after Phase 2 — enhances NoteDisplay and MetronomeIndicator from US1
- **US4 (P4)**: Can start after Phase 2 — independent of US2/US3; only needs useMidi from US1

### Within Each User Story

- Hook implementations (`[P]` tagged) can proceed in parallel within US1
- Components can be built in parallel once their hook dependencies are done
- App.tsx wiring task always comes last within each story

### Parallel Opportunities

- T003 (lint config) runs in parallel with T001/T002
- T007, T008, T009 (three hooks in US1) can all be implemented in parallel
- T013, T014 (ScaleSelector, TempoControl in US2) can be built in parallel
- T016, T017 (NoteDisplay enhancement, MetronomeIndicator in US3) can be built in parallel
- T019, T020 (MidiStatus, BrowserWarning in US4) can be built in parallel
- T022, T023, T024 (polish tasks) can run in parallel

---

## Parallel Example: User Story 1

```bash
# All three hooks can be implemented simultaneously (different files):
Task T007: src/hooks/usePracticeSession.ts
Task T008: src/hooks/useMidi.ts
Task T009: src/hooks/useMetronome.ts

# Once hooks are done, T010 and T011 can run in parallel:
Task T010: src/components/NoteDisplay/NoteDisplay.tsx
Task T011: src/components/SessionControls/SessionControls.tsx

# Then T012 (App.tsx wiring) — must be last in US1
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T004)
2. Complete Phase 2: Foundation (T005–T006) — **critical blocker**
3. Complete Phase 3: US1 (T007–T012)
4. **STOP and VALIDATE**: Full practice loop works with MIDI keyboard in Chrome
5. Demo at this point — working core product

### Incremental Delivery

1. Setup + Foundation → project scaffolded
2. US1 (T007–T012) → core practice loop, MIDI works (**MVP!**)
3. US2 (T013–T015) → scale picker + tempo control — usable product
4. US3 (T016–T018) → polished visual feedback — delightful product
5. US4 (T019–T021) → device status + browser warning — production-ready
6. Polish (T022–T025) → edge cases + styling — release-ready

---

## Notes

- `[P]` tasks have no file conflicts with other concurrent tasks — safe to parallelize
- `[Story]` label maps each task to a specific user story for traceability
- Each user story phase is independently demonstrable
- All `App.tsx` update tasks are intentionally sequential within their story (it is the integration point)
- Total: **25 tasks** across 7 phases
