import { authService } from '../../services'
import styles from './LoginPage.module.css'

export default function LoginPage() {
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.logoMark}>SC</div>
        <h1 className={styles.title}>Smart Campus Hub</h1>
        <p className={styles.subtitle}>
          Sign in to manage facilities, bookings, and maintenance requests.
        </p>
        <button
          className={`btn btn-primary btn-lg ${styles.googleBtn}`}
          onClick={authService.initiateGoogleLogin}
        >
          <GoogleIcon />
          Continue with Google
        </button>
        <p className={styles.hint}>SLIIT staff and students only</p>
      </div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48">
      <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 33.1 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 19.7-8 19.7-20 0-1.3-.1-2.7-.1-4z"/>
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.1 18.9 12 24 12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4 24 4 16.3 4 9.7 8.4 6.3 14.7z"/>
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5.1l-6.2-5.3C29.4 35.5 26.8 36 24 36c-5.2 0-9.6-3-11.3-7.2l-6.6 5.1C9.8 39.7 16.4 44 24 44z"/>
      <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.9 2.4-2.5 4.4-4.5 5.8l6.2 5.3C40.7 36.1 44 30.5 44 24c0-1.3-.1-2.7-.4-4z"/>
    </svg>
  )
}
