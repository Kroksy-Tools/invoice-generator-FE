import { useState } from 'react'
import { authApi } from '../api/auth'
import { useAuth } from '../context/AuthContext'

export default function LoginView() {
  const { login } = useAuth()
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = mode === 'login'
        ? await authApi.login(email, password)
        : await authApi.register(email, password, name)
      login(res.access_token)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-outer">
      <div className="login-card">
        <div className="sidebar-brand" style={{ justifyContent: 'center', marginBottom: '1.5rem' }}>
          <span className="sidebar-brand-name">Kroksy</span>
          <span className="sidebar-brand-label">Invoice</span>
        </div>

        <div className="login-tabs">
          <button
            className={`login-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => { setMode('login'); setError('') }}
          >
            Sign In
          </button>
          <button
            className={`login-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => { setMode('register'); setError('') }}
          >
            Create Account
          </button>
        </div>

        <form className="login-form" onSubmit={submit}>
          {mode === 'register' && (
            <div className="form-field">
              <label className="form-label">Name</label>
              <input
                className="input"
                type="text"
                value={name}
                placeholder="Your name"
                onChange={e => setName(e.target.value)}
              />
            </div>
          )}
          <div className="form-field">
            <label className="form-label">Email</label>
            <input
              className="input"
              type="email"
              value={email}
              placeholder="you@example.com"
              required
              autoFocus
              onChange={e => setEmail(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Password</label>
            <input
              className="input"
              type="password"
              value={password}
              placeholder="••••••••"
              required
              onChange={e => setPassword(e.target.value)}
            />
          </div>
          {error && <p className="login-error">{error}</p>}
          <button className="btn-primary" type="submit" disabled={loading} style={{ width: '100%', marginTop: '0.5rem' }}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  )
}
