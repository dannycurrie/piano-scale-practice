import styles from './BrowserWarning.module.css'

export function BrowserWarning() {
  return (
    <div className={styles.container} role="alert">
      <div className={styles.icon}>⚠️</div>
      <h2 className={styles.title}>Browser Not Supported</h2>
      <p className={styles.message}>
        Piano Scale Practice requires the{' '}
        <strong>Web MIDI API</strong>, which is only supported in:
      </p>
      <ul className={styles.browserList}>
        <li>Google Chrome (desktop)</li>
        <li>Microsoft Edge (desktop)</li>
      </ul>
      <p className={styles.action}>
        Please open this app in Chrome or Edge to connect your MIDI keyboard.
      </p>
      <a
        className={styles.downloadLink}
        href="https://www.google.com/chrome/"
        target="_blank"
        rel="noopener noreferrer"
      >
        Download Chrome →
      </a>
    </div>
  )
}
