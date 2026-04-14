# Quickstart: MIDI Scale Practice

**Branch**: `001-midi-scale-practice` | **Date**: 2026-04-13

## Prerequisites

- Node.js 20+ and npm 10+
- Chrome or Edge (required for Web MIDI API support)
- A USB MIDI keyboard (or any MIDI device connected to the computer)

---

## Project Setup

```bash
# 1. Scaffold the Vite + React + TypeScript project
npm create vite@latest piano-scale-practice -- --template react-ts
cd piano-scale-practice

# 2. Install dependencies
npm install

# 3. Install testing dependencies
npm install --save-dev vitest @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom
```

Add Vitest configuration to `vite.config.ts`:
```ts
/// <reference types="vitest" />
export default {
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
}
```

Add test script to `package.json`:
```json
"scripts": {
  "test": "vitest",
  "test:run": "vitest run",
  "test:ui": "vitest --ui"
}
```

---

## Running the App

```bash
# Development server (hot-reload)
npm run dev
# Opens at http://localhost:5173

# Production build
npm run build

# Preview production build
npm run preview
```

**Important**: Open the app at `http://localhost:5173` (or via HTTPS in production). Web MIDI API requires a secure context.

---

## Running Tests

```bash
# Watch mode (development)
npm test

# Single run (CI)
npm run test:run
```

---

## Project Structure

```
piano-scale-practice/
├── src/
│   ├── components/
│   │   ├── MidiStatus/
│   │   │   ├── MidiStatus.tsx
│   │   │   └── MidiStatus.test.tsx
│   │   ├── ScaleSelector/
│   │   │   ├── ScaleSelector.tsx
│   │   │   └── ScaleSelector.test.tsx
│   │   ├── TempoControl/
│   │   │   ├── TempoControl.tsx
│   │   │   └── TempoControl.test.tsx
│   │   ├── NoteDisplay/
│   │   │   ├── NoteDisplay.tsx
│   │   │   └── NoteDisplay.test.tsx
│   │   ├── MetronomeIndicator/
│   │   │   └── MetronomeIndicator.tsx
│   │   ├── SessionControls/
│   │   │   ├── SessionControls.tsx
│   │   │   └── SessionControls.test.tsx
│   │   └── BrowserWarning/
│   │       └── BrowserWarning.tsx
│   ├── hooks/
│   │   ├── useMidi.ts
│   │   ├── useMidi.test.ts
│   │   ├── useMetronome.ts
│   │   ├── useMetronome.test.ts
│   │   ├── usePracticeSession.ts
│   │   └── usePracticeSession.test.ts
│   ├── data/
│   │   └── scales.ts          ← static scale library (24 entries)
│   ├── types/
│   │   └── index.ts           ← Scale, PracticeSessionState, MidiDevice, NoteEvent, Tempo
│   ├── App.tsx
│   ├── main.tsx
│   └── test-setup.ts
├── public/
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

---

## First Feature Milestone (P1 User Story)

To validate the core practice loop without UI styling:

1. Implement `types/index.ts` (Scale, PracticeSessionState, NoteEvent)
2. Implement `data/scales.ts` (all 24 scales as static data)
3. Implement `usePracticeSession` hook + reducer
4. Write tests for the reducer (NOTE_CORRECT, NOTE_WRONG, SESSION_START, SESSION_STOP transitions)
5. Implement `useMidi` hook (connect, receive note events)
6. Wire `useMidi.lastNote` → `usePracticeSession.handleNoteEvent`
7. Render `NoteDisplay` with session state
8. Verify the full flow manually in Chrome with a connected MIDI keyboard

---

## MIDI Testing Without Hardware

To test the MIDI path without a physical keyboard:

- Use the [Web MIDI API browser extension](https://chrome.google.com/webstore/detail/jazz-midi/jhdoobfdaejmldnpihidjemjcbpfmbkm) to create a virtual MIDI port
- Use a DAW (GarageBand, Ableton) as a virtual MIDI source
- In tests, mock `navigator.requestMIDIAccess` and dispatch synthetic `MIDIMessageEvent` objects

---

## Browser Compatibility

| Browser | Web MIDI | Notes |
|---------|----------|-------|
| Chrome 43+ | ✅ Supported | Recommended |
| Edge 79+ | ✅ Supported | Chromium-based |
| Firefox | ❌ Not supported | Show `<BrowserWarning />` |
| Safari | ❌ Not supported | Show `<BrowserWarning />` |
