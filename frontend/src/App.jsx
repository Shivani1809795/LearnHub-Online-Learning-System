
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'

import Login from './pages/login'
import Register from './pages/Register'
import StudentDashboard from './pages/StudentDashboard'
import InstructorDashboard from './pages/InstructorDashboard'
import AdminDashboard from './pages/AdminDashboard'
import Courses from './pages/Courses'
import CourseDetails from './pages/CourseDetails'

import './App.css'

function Home() {
  return (
    <div className="app">
      <nav className="navbar">
        <h2 className="logo">LearnHub</h2>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/courses">Courses</Link>
          <a href="#about">About</a>
        </div>

        <div className="nav-buttons">
          <Link to="/login">
            <button className="login-btn">Login</button>
          </Link>

          <Link to="/register">
            <button className="register-btn">Register</button>
          </Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <p className="tagline">WELCOME TO LEARNHUB</p>

          <h1>
            Learn New Skills.
            <br />
            Build Your Future.
          </h1>

          <p>
            Explore online courses, learn from expert instructors,
            and take the next step in your career.
          </p>

          <Link to="/courses">
            <button className="explore-btn">
              Explore Courses
            </button>
          </Link>
        </div>
      </section>

      <section className="features" id="about">
        <h2>Why Choose LearnHub?</h2>

        <div className="feature-cards">
          <div className="feature-card">
            <h3>Expert Instructors</h3>
            <p>Learn from experienced instructors.</p>
          </div>

          <div className="feature-card">
            <h3>Online Learning</h3>
            <p>Learn anytime and anywhere.</p>
          </div>

          <div className="feature-card">
            <h3>Track Progress</h3>
            <p>Monitor your learning journey.</p>
          </div>
        </div>
      </section>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route
          path="/student-dashboard"
          element={<StudentDashboard />}
        />

        <Route
          path="/instructor-dashboard"
          element={<InstructorDashboard />}
        />

        <Route
          path="/admin-dashboard"
          element={<AdminDashboard />}
        />

        <Route path="/courses" element={<Courses />} />

        <Route
          path="/courses/:id"
          element={<CourseDetails />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
