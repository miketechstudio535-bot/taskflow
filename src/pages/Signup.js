import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Signup() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  async function handleSignup(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } }
    })
    if (error) { setError(error.message); setLoading(false) }
    else setDone(true)
  }

  if (done) return (
    <div className="auth-wrap">
      <div className="auth-card" style={{textAlign:'center'}}>
        <div className="auth-logo" style={{justifyContent:'center'}}><span></span>TaskFlow</div>
        <div style={{fontSize:'3rem',marginBottom:'1rem'}}>🎉</div>
        <h1>You're in!</h1>
        <p style={{marginBottom:'1.5rem'}}>Check your email to confirm your account, then come back to log in. Your 7-day free trial starts now.</p>
        <Link to="/login" className="btn-full" style={{display:'block',textDecoration:'none',textAlign:'center'}}>Go to login →</Link>
      </div>
    </div>
  )

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-logo"><span></span>TaskFlow</div>
        <h1>Start free trial</h1>
        <p>7 days free, no credit card needed. Cancel any time.</p>
        <div className="trial-note">✓ Free for 7 days · Then $12/mo Pro or $29/mo Team</div>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSignup}>
          <div className="form-group">
            <label>Full name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Michael Fabiyi" required />
          </div>
          <div className="form-group">
            <label>Email address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" required />
          </div>
          <div className="form-group">
            <label>Password (min 8 characters)</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Create a password" minLength={8} required />
          </div>
          <button className="btn-full" type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Start free trial →'}
          </button>
        </form>
        <div className="auth-link">
          Already have an account? <Link to="/login">Log in</Link>
        </div>
      </div>
    </div>
  )
}
