import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authService } from '../../services'
import { useAuth } from '../../context/AuthContext'
import { getErrorMessage } from '../../utils/helpers'
import styles from './LoginPage.module.css'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, signup } = useAuth()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [submitting, setSubmitting] = useState(false)

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password })
        toast.success('Welcome back')
      } else {
        await signup(form)
        toast.success('Account created successfully')
      }
      navigate('/dashboard')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.logoMark}>SC</div>
        <h1 className={styles.title}>Smart Campus Hub</h1>
        <p className={styles.subtitle}>
          Access facilities, bookings, and incident management in one place.
        </p>

        <div className={styles.toggle}>
          <button className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setMode('login')}>
            Login
          </button>
          <button className={`btn btn-sm ${mode === 'signup' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setMode('signup')}>
            Sign up
          </button>
        </div>

        <form onSubmit={handleSubmit} className={`${styles.form} ${styles.formAnim}`} key={mode}>
          {mode === 'signup' && (
            <div className={`form-group ${styles.slideDown}`}>
              <label className="form-label">Full name</label>
              <input className="form-input" required value={form.name} onChange={e => set('name', e.target.value)} />
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" required value={form.email} onChange={e => set('email', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" minLength={6} required value={form.password} onChange={e => set('password', e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            {submitting ? <span className="spinner" style={{ width: 14, height: 14 }} /> : (mode === 'login' ? 'Login' : 'Create account')}
          </button>
        </form>

        <div className={styles.divider}>or</div>
        <button className={`btn btn-primary btn-lg ${styles.googleBtn}`} onClick={authService.initiateGoogleLogin}>
          <GoogleIcon />
          Continue with Google
        </button>
        <p className={styles.hint}>Use your campus account credentials</p>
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
