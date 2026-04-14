import { useState, useEffect, useRef } from 'react'
import type { MetronomeHookResult } from '../types'

const SCHEDULER_INTERVAL_MS = 25   // how often the scheduler fires (ms)
const LOOKAHEAD_MS = 100           // how far ahead to schedule beats (ms)
const CLICK_FREQUENCY_HZ = 1000   // oscillator frequency for the click
const CLICK_DURATION_S = 0.06     // click length in seconds

/**
 * Drives a drift-free metronome using the Web Audio API lookahead scheduler.
 *
 * The scheduler fires every SCHEDULER_INTERVAL_MS via setInterval. Each tick
 * schedules all beats that fall within the next LOOKAHEAD_MS window using
 * AudioContext, so beats play precisely regardless of main-thread congestion.
 */
export function useMetronome(bpm: number, isActive: boolean): MetronomeHookResult {
  const [currentBeat, setCurrentBeat] = useState(0)
  const [isRunning, setIsRunning] = useState(false)

  // Refs that persist across renders without triggering re-renders
  const audioCtxRef = useRef<AudioContext | null>(null)
  const nextBeatTimeRef = useRef<number>(0)      // AudioContext time of next scheduled beat
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const bpmRef = useRef(bpm)
  const isActiveRef = useRef(isActive)

  // Keep refs in sync with props
  useEffect(() => {
    bpmRef.current = bpm
  }, [bpm])

  useEffect(() => {
    isActiveRef.current = isActive
  }, [isActive])

  useEffect(() => {
    if (!isActive) {
      // Stop the metronome
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      setIsRunning(false)
      return
    }

    // Start the metronome
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new AudioContext()
    }

    const ctx = audioCtxRef.current

    // Resume if suspended (browsers auto-suspend AudioContext)
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {
        // ignore
      })
    }

    // Schedule the first beat immediately
    nextBeatTimeRef.current = ctx.currentTime

    const scheduleBeats = () => {
      const ctx = audioCtxRef.current
      if (!ctx || !isActiveRef.current) return

      const lookaheadEnd = ctx.currentTime + LOOKAHEAD_MS / 1000
      const beatInterval = 60 / bpmRef.current

      while (nextBeatTimeRef.current < lookaheadEnd) {
        scheduleClick(ctx, nextBeatTimeRef.current)
        // Capture scheduled time for beat counter update
        const scheduledTime = nextBeatTimeRef.current
        const delay = (scheduledTime - ctx.currentTime) * 1000
        setTimeout(() => {
          if (isActiveRef.current) {
            setCurrentBeat((b) => b + 1)
          }
        }, Math.max(0, delay))

        nextBeatTimeRef.current += beatInterval
      }
    }

    // Run immediately then on interval
    scheduleBeats()
    intervalRef.current = setInterval(scheduleBeats, SCHEDULER_INTERVAL_MS)
    setIsRunning(true)

    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      setIsRunning(false)
    }
  }, [isActive])

  // Clean up AudioContext on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current)
      }
      audioCtxRef.current?.close()
    }
  }, [])

  return { currentBeat, isRunning }
}

function scheduleClick(ctx: AudioContext, time: number) {
  const oscillator = ctx.createOscillator()
  const gainNode = ctx.createGain()

  oscillator.connect(gainNode)
  gainNode.connect(ctx.destination)

  oscillator.type = 'sine'
  oscillator.frequency.setValueAtTime(CLICK_FREQUENCY_HZ, time)

  // Quick attack, fast decay to create a short click
  gainNode.gain.setValueAtTime(0, time)
  gainNode.gain.linearRampToValueAtTime(0.3, time + 0.005)
  gainNode.gain.exponentialRampToValueAtTime(0.001, time + CLICK_DURATION_S)

  oscillator.start(time)
  oscillator.stop(time + CLICK_DURATION_S)
}
