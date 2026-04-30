import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { registerUser } from '../features/authSlice'
import { useNavigate, Link } from 'react-router-dom'

export default function Register() {
  const [formData, setFormData] = useState({ username: '', email: '', password: '' })
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { isAuthenticated, error } = useSelector(state => state.auth)

  useEffect(() => {
    if (isAuthenticated) navigate('/')
  }, [isAuthenticated, navigate])

  const onSubmit = e => {
    e.preventDefault()
    dispatch(registerUser(formData))
  }

  return (
    <div className="auth-container">
      <div className="auth-box glass">
        <img src="/logo.png" alt="MiniSaaS Logo" style={{width: '60px', height: '60px', borderRadius: '12px', marginBottom: '16px'}} />
        <h2>Create Account</h2>
        <p>Start managing your tasks effectively.</p>
        {error && <div style={{background: 'var(--danger)', color: 'white', padding: '10px', borderRadius: '8px', marginBottom: '15px'}}>{error}</div>}
        <form onSubmit={onSubmit}>
          <div className="input-group">
            <label>Username</label>
            <input type="text" required onChange={e => setFormData({...formData, username: e.target.value})} />
          </div>
          <div className="input-group">
            <label>Email</label>
            <input type="email" required onChange={e => setFormData({...formData, email: e.target.value})} />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input type="password" required onChange={e => setFormData({...formData, password: e.target.value})} />
          </div>
          <button type="submit" className="btn-primary">Register</button>
        </form>
        <p style={{marginTop: '20px'}}>Already have an account? <Link to="/login" style={{color: 'var(--accent)'}}>Log In</Link></p>
      </div>
    </div>
  )
}
