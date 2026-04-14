import { useState, useEffect, useRef } from 'react'
import { useMidi } from './hooks/useMidi'
import { useMetronome } from './hooks/useMetronome'
import { usePracticeSession } from './hooks/usePracticeSession'
import { NoteDisplay } from './components/NoteDisplay/NoteDisplay'
import { SessionControls } from './components/SessionControls/SessionControls'
import { ScaleSelector } from './components/ScaleSelector/ScaleSelector'
import { TempoControl } from './components/TempoControl/TempoControl'
import { MetronomeIndicator } from './components/MetronomeIndicator/MetronomeIndicator'
import { MidiStatus } from './components/MidiStatus/MidiStatus'
import { BrowserWarning } from './components/BrowserWarning/BrowserWarning'
import type { Scale } from './types'
import './App.css'

export default function App() {
  const [selectedScale, setSelectedScale] = useState<Scale | null>(null)
  const [bpm, setBpm] = useState(60)

  // ─── Hooks ────────────────────────────────────────────────────────────────
  const midi = useMidi()
  const session = usePracticeSession()
  const metronome = useMetronome(bpm, session.state.status === 'active')

  // ─── Stale-closure-safe ref for handleNoteEvent ───────────────────────────
  // The MIDI event arrives asynchronously; we mirror the latest handleNoteEvent
  // into a ref so the useEffect below always calls the current version.
  const handleNoteEventRef = useRef(session.handleNoteEvent)
  useEffect(() => {
    handleNoteEventRef.current = session.handleNoteEvent
  })

  // ─── Feed MIDI note events → session reducer ─────────────────────────────
  useEffect(() => {
    if (!midi.lastNote) return
    handleNoteEventRef.current(midi.lastNote)
  }, [midi.lastNote])

  // ─── Auto-stop session when MIDI device disconnects ───────────────────────
  const prevDeviceCountRef = useRef(midi.devices.filter((d) => d.state === 'connected').length)
  useEffect(() => {
    const connectedCount = midi.devices.filter((d) => d.state === 'connected').length
    if (
      session.state.status === 'active' &&
      prevDeviceCountRef.current > 0 &&
      connectedCount === 0
    ) {
      session.stopSession()
    }
    prevDeviceCountRef.current = connectedCount
  }, [midi.devices, session])

  // ─── Derived state ────────────────────────────────────────────────────────
  const isSessionActive = session.state.status === 'active'
  const connectedDevices = midi.devices.filter((d) => d.state === 'connected')
  const canStart =
    selectedScale !== null &&
    connectedDevices.length > 0 &&
    midi.permissionState === 'granted'

  const handleStart = () => {
    if (!selectedScale) return
    session.startSession(selectedScale, bpm)
  }

  // ─── Unsupported browser ─────────────────────────────────────────────────
  if (!midi.isSupported) {
    return <BrowserWarning />
  }

  // ─── Active session display scale (may differ from selectedScale if scale
  //     was changed during session — use the session's own scale) ─────────────
  const displayScale = session.state.scale ?? selectedScale

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">Piano Scale Practice</h1>
      </header>

      <main className="app-main">
        {/* Top row: MIDI status + Metronome indicator */}
        <div className="top-row">
          <MidiStatus
            permissionState={midi.permissionState}
            devices={midi.devices}
            requestAccess={midi.requestAccess}
          />
          <MetronomeIndicator
            currentBeat={metronome.currentBeat}
            isRunning={metronome.isRunning}
            bpm={bpm}
          />
        </div>

        {/* Session completion banner */}
        {session.state.status === 'completed' && (
          <div className="completion-banner" role="status">
            🎉 Scale complete! {session.state.correctCount} correct,{' '}
            {session.state.incorrectCount} mistakes.
          </div>
        )}

        {/* Note display — shown when session is active or completed */}
        {displayScale && (isSessionActive || session.state.status === 'completed') && (
          <NoteDisplay
            scale={displayScale}
            currentNoteIndex={session.state.currentNoteIndex}
            lastNoteResult={session.state.lastNoteResult}
          />
        )}

        {/* Scale selector + Tempo — hidden (disabled) during active session */}
        <div className="config-row">
          <ScaleSelector
            onSelect={setSelectedScale}
            selectedId={selectedScale?.id ?? null}
            disabled={isSessionActive}
          />
          <div className="config-right">
            <TempoControl
              bpm={bpm}
              onChange={setBpm}
              disabled={isSessionActive}
            />
            <SessionControls
              onStart={handleStart}
              onStop={session.stopSession}
              canStart={canStart}
              isActive={isSessionActive}
            />
          </div>
        </div>
      </main>
    </div>
  )
}
