import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { CheckCircle2, LoaderCircle } from 'lucide-react'
import { useAuth } from './AuthProvider'

export function SignInPage() {
  const { session, configured, signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (session) return <Navigate to="/" replace />

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try { await signIn(email, password) } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to sign in') }
    finally { setBusy(false) }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="brand-mark"><CheckCircle2 size={24} /></div>
        <div>
          <p className="eyebrow">Productivity Hub</p>
          <h1>Welcome back</h1>
          <p className="muted">Sign in to manage your work and goals.</p>
        </div>
        {!configured && <div className="notice"><strong>Supabase configuration required</strong><p>Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local.</p></div>}
        <form onSubmit={submit} className="form-stack">
          <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required disabled={!configured} /></label>
          <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required disabled={!configured} /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button primary" type="submit" disabled={busy || !configured}>{busy ? <LoaderCircle className="spin" size={18} /> : 'Sign in'}</button>
        </form>
      </section>
    </main>
  )
}
