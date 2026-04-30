import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { loginUser } from '../features/authSlice'
import { useNavigate, Link } from 'react-router-dom'

export default function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' })
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { isAuthenticated, error } = useSelector(state => state.auth)

  useEffect(() => {
    if (isAuthenticated) navigate('/')
  }, [isAuthenticated, navigate])

  const onSubmit = e => {
    e.preventDefault()
    dispatch(loginUser(formData))
  }

  return (
    <div className="auth-container">
      <div className="auth-box glass">
        <img src="/logo.png" alt="MiniSaaS Logo" style={{width: '60px', height: '60px', borderRadius: '12px', marginBottom: '16px'}} />
        <h2>Welcome Back</h2>
        <p>Log in to access your dashboard.</p>
        {error && <div style={{background: 'var(--danger)', color: 'white', padding: '10px', borderRadius: '8px', marginBottom: '15px'}}>{error}</div>}
        <form onSubmit={onSubmit}>
          <div className="input-group">
            <label>Email</label>
            <input type="email" required onChange={e => setFormData({...formData, email: e.target.value})} />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input type="password" required onChange={e => setFormData({...formData, password: e.target.value})} />
          </div>
          <button type="submit" className="btn-primary">Log In</button>
        </form>
        <p style={{marginTop: '20px'}}>Don't have an account? <Link to="/register" style={{color: 'var(--accent)'}}>Register</Link></p>
      </div>
    </div>
  )
}
