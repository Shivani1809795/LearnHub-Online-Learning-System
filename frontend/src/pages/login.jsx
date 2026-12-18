
import { useState } from 'react'
import axios from 'axios'
import './Auth.css'
import { useNavigate } from 'react-router-dom'

function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  const handleLogin = async (event) => {
    event.preventDefault()
    setMessage('Logging in...')

    try {
      const response = await axios.post(
        'https://learnhub-backend-w8i1.onrender.com/api/accounts/login/',
        {
          username,
          password,
        }
      )

      const accessToken = response.data.access
      const refreshToken = response.data.refresh

      localStorage.setItem('accessToken', accessToken)
      localStorage.setItem('refreshToken', refreshToken)

      const profileResponse = await axios.get(
        'https://learnhub-backend-w8i1.onrender.com/api/accounts/profile/',
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      )

      const role = profileResponse.data.role

      setMessage('Login successful!')

      if (role === 'INSTRUCTOR') {
        navigate('/instructor-dashboard')
      } else if (role === 'STUDENT') {
        navigate('/student-dashboard')
      } else if (role === 'ADMIN') {
        navigate('/admin-dashboard')
      } else {
        setMessage('Unknown user role.')
      }

    } catch (error) {
      console.log(
        'Login error:',
        error.response?.data || error.message
      )

      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')

      if (error.response?.status === 401) {
        setMessage('Invalid username or password.')
      } else {
        setMessage('Unable to connect or load user profile.')
      }
    }
  }

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleLogin}>
        <h2>Welcome Back!</h2>
        <p>Login to continue learning.</p>

        <label>Username</label>
        <input
          type="text"
          placeholder="Enter your username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        <button type="submit">Login</button>

        {message && <p className="message">{message}</p>}
      </form>
    </div>
  )
}

export default Login
