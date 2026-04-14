import type { MidiDevice, PermissionState } from '../../types'
import styles from './MidiStatus.module.css'

interface MidiStatusProps {
  permissionState: PermissionState
  devices: MidiDevice[]
  requestAccess: () => void
}

export function MidiStatus({ permissionState, devices, requestAccess }: MidiStatusProps) {
  const connectedDevices = devices.filter((d) => d.state === 'connected')

  if (permissionState === 'pending') {
    return (
      <div className={styles.container}>
        <div className={styles.iconNeutral}>🎹</div>
        <p className={styles.message}>Connect your MIDI keyboard, then grant access to begin.</p>
        <button className={styles.grantButton} onClick={requestAccess}>
          Grant MIDI Access
        </button>
      </div>
    )
  }

  if (permissionState === 'denied') {
    return (
      <div className={[styles.container, styles.denied].join(' ')}>
        <div className={styles.iconError}>⚠️</div>
        <p className={styles.message}>MIDI access was denied.</p>
        <p className={styles.hint}>
          To allow MIDI, click the lock icon in your browser address bar and enable MIDI access.
        </p>
        <button className={styles.grantButton} onClick={requestAccess}>
          Try Again
        </button>
      </div>
    )
  }

  if (permissionState === 'granted' && connectedDevices.length === 0) {
    return (
      <div className={styles.container}>
        <div className={styles.iconNeutral}>🔌</div>
        <p className={styles.message}>No MIDI keyboard connected.</p>
        <p className={styles.hint}>Plug in your USB MIDI keyboard and it will appear here.</p>
      </div>
    )
  }

  return (
    <div className={[styles.container, styles.connected].join(' ')}>
      <div className={styles.iconSuccess}>✓</div>
      <div className={styles.deviceList}>
        {connectedDevices.map((device) => (
          <div key={device.id} className={styles.device}>
            🎹 {device.name}
          </div>
        ))}
      </div>
    </div>
  )
}
