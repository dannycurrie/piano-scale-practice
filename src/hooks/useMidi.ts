import { useState, useEffect, useCallback, useRef } from 'react'
import type { MidiHookResult, MidiDevice, NoteEvent, PermissionState } from '../types'

const CHORD_DEBOUNCE_MS = 50 // ignore notes within this window after a note-on

// Note name lookup by pitch class (0 = C)
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

function midiNoteToName(midiNote: number): string {
  const octave = Math.floor(midiNote / 12) - 1
  const pitchClass = midiNote % 12
  return `${NOTE_NAMES[pitchClass]}${octave}`
}

function midiAccessToDevices(access: MIDIAccess): MidiDevice[] {
  const devices: MidiDevice[] = []
  access.inputs.forEach((input) => {
    devices.push({
      id: input.id,
      name: input.name ?? `MIDI Input ${input.id}`,
      state: input.state as 'connected' | 'disconnected',
    })
  })
  return devices
}

/**
 * Manages MIDI device discovery and note event streaming.
 *
 * - Does NOT auto-request permission; call requestAccess() to trigger the prompt.
 * - Updates devices list on hot-plug (statechange events).
 * - Updates lastNote on every note-on event (note-off events are ignored).
 */
export function useMidi(): MidiHookResult {
  const isSupported = typeof navigator !== 'undefined' && 'requestMIDIAccess' in navigator

  const [permissionState, setPermissionState] = useState<PermissionState>(
    isSupported ? 'pending' : 'unavailable',
  )
  const [devices, setDevices] = useState<MidiDevice[]>([])
  const [lastNote, setLastNote] = useState<NoteEvent | null>(null)

  // Keep a ref to the latest setLastNote so the MIDI message handler never
  // captures a stale closure.
  // Sync ref on every render so MIDI handlers always call the latest setter
  const setLastNoteRef = useRef(setLastNote)
  setLastNoteRef.current = setLastNote

  // Chord debounce: track timestamp of last accepted note-on
  const lastNoteTimeRef = useRef<number>(-Infinity)

  // Store the MIDIAccess object so we can clean up on unmount
  const midiAccessRef = useRef<MIDIAccess | null>(null)

  const handleMidiMessage = useCallback((event: Event) => {
    const midiEvent = event as MIDIMessageEvent
    const data = midiEvent.data
    if (!data || data.length < 3) return

    const statusByte = data[0]
    const command = statusByte >> 4
    const note = data[1]
    const velocity = data[2]

    // Only process note-on events (command 0x9) with non-zero velocity
    if (command !== 0x9 || velocity === 0) return

    // Chord debounce: if another note-on arrived within CHORD_DEBOUNCE_MS,
    // accept only the lowest-pitched note (first one received in the window).
    const now = midiEvent.timeStamp
    if (now - lastNoteTimeRef.current < CHORD_DEBOUNCE_MS) return
    lastNoteTimeRef.current = now

    const noteEvent: NoteEvent = {
      midiNote: note,
      noteName: midiNoteToName(note),
      velocity,
      timestamp: now,
    }

    setLastNoteRef.current(noteEvent)
  }, [])

  const setupAccess = useCallback(
    (access: MIDIAccess) => {
      midiAccessRef.current = access

      // Subscribe to all current inputs
      access.inputs.forEach((input) => {
        input.addEventListener('midimessage', handleMidiMessage)
      })

      // Update device list
      setDevices(midiAccessToDevices(access))
      setPermissionState('granted')

      // Handle hot-plug events
      access.addEventListener('statechange', () => {
        // Re-subscribe any new inputs
        access.inputs.forEach((input) => {
          // removeEventListener is safe to call if not yet added
          input.removeEventListener('midimessage', handleMidiMessage)
          if (input.state === 'connected') {
            input.addEventListener('midimessage', handleMidiMessage)
          }
        })
        setDevices(midiAccessToDevices(access))
      })
    },
    [handleMidiMessage],
  )

  const requestAccess = useCallback(() => {
    if (!isSupported) return

    navigator
      .requestMIDIAccess()
      .then((access) => {
        setupAccess(access)
      })
      .catch(() => {
        setPermissionState('denied')
      })
  }, [isSupported, setupAccess])

  // Clean up on unmount
  useEffect(() => {
    return () => {
      const access = midiAccessRef.current
      if (access) {
        access.inputs.forEach((input) => {
          input.removeEventListener('midimessage', handleMidiMessage)
        })
      }
    }
  }, [handleMidiMessage])

  return {
    isSupported,
    devices,
    permissionState,
    lastNote,
    requestAccess,
  }
}
