
import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import './Dashboard.css'

const API = 'https://learnhub-backend-w8i1.onrender.com/api'

function getList(data) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.results)) return data.results
  return []
}

function StudentDashboard() {
  const navigate = useNavigate()

  const [profile, setProfile] = useState(null)
  const [courses, setCourses] = useState([])
  const [enrollments, setEnrollments] = useState([])
  const [lessons, setLessons] = useState([])
  const [progress, setProgress] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  const token = localStorage.getItem('accessToken')

  const headers = {
    Authorization: `Bearer ${token}`,
  }

  const loadDashboard = async () => {
    if (!token) {
      navigate('/login')
      return
    }

    try {
      setLoading(true)
      setError('')

      const profileResponse = await axios.get(
        `${API}/accounts/profile/`,
        { headers }
      )

      if (profileResponse.data.role !== 'STUDENT') {
        setError('This page is available only to student accounts.')
        return
      }

      setProfile(profileResponse.data)

      const [
        courseResponse,
        enrollmentResponse,
        lessonResponse,
        progressResponse,
      ] = await Promise.all([
        axios.get(`${API}/courses/`, { headers }),
        axios.get(`${API}/enrollments/`, { headers }),
        axios.get(`${API}/learning/lessons/`, { headers }),
        axios.get(`${API}/learning/progress/`, { headers }),
      ])

      setCourses(getList(courseResponse.data))
      setEnrollments(getList(enrollmentResponse.data))
      setLessons(getList(lessonResponse.data))
      setProgress(getList(progressResponse.data))
    } catch (err) {
      console.error('Dashboard error:', err.response?.data || err.message)

      if (err.response?.status === 401) {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        navigate('/login')
        return
      }

      setError(
        err.response?.data?.detail ||
        'Unable to load your dashboard. Please try again.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const handleRefresh = () => {
    setRefreshing(true)
    loadDashboard()
  }

  const handleLogout = () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    navigate('/login')
  }

  const getCourseId = enrollment => {
    return typeof enrollment.course === 'object'
      ? enrollment.course?.id
      : enrollment.course
  }

  const getLessonId = item => {
    return typeof item.lesson === 'object'
      ? item.lesson?.id
      : item.lesson
  }

  const getCourseProgress = courseId => {
    const courseLessons = lessons.filter(
      lesson => String(lesson.course) === String(courseId)
    )

    if (courseLessons.length === 0) return 0

    const completedCount = courseLessons.filter(lesson =>
      progress.some(item =>
        String(getLessonId(item)) === String(lesson.id) &&
        item.completed === true
      )
    ).length

    return Math.round(
      (completedCount / courseLessons.length) * 100
    )
  }

  const enrolledCourses = enrollments.map(enrollment => {
    const courseId = getCourseId(enrollment)

    const course = courses.find(
      item => String(item.id) === String(courseId)
    )

    return {
      ...enrollment,
      courseId,
      course,
      title: course?.title || enrollment.course_title || 'Course',
      description: course?.description || 'Continue your learning journey.',
      level: course?.level || 'BEGINNER',
      price: course?.price || '0',
      percentage: getCourseProgress(courseId),
    }
  })

  const completedCourses = enrolledCourses.filter(
    item => item.percentage === 100 &&
      lessons.some(lesson =>
        String(lesson.course) === String(item.courseId)
      )
  ).length

  const ongoingCourses = enrolledCourses.length - completedCourses

  const completedLessons = progress.filter(
    item => item.completed === true
  ).length

  if (loading) {
    return (
      <div className="student-loading">
        <div className="student-spinner"></div>
        <h2>Loading your dashboard...</h2>
        <p>Please wait.</p>
      </div>
    )
  }

  if (error && !profile) {
    return (
      <div className="student-error-page">
        <h2>Unable to open Student Dashboard</h2>
        <p>{error}</p>
        <button onClick={handleRefresh}>Try Again</button>
        <button onClick={handleLogout}>Login Again</button>
      </div>
    )
  }

  return (
    <div className="student-dashboard">

      {/* NAVBAR */}
      <nav className="student-navbar">
        <Link to="/" className="student-logo">
          LearnHub
        </Link>

        <div className="student-nav-links">
          <Link to="/">Home</Link>
          <Link to="/courses">Explore Courses</Link>
          <button onClick={handleRefresh} disabled={refreshing}>
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
          <button className="student-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <main className="student-container">

        {/* WELCOME */}
        <section className="student-welcome">
          <div>
            <p className="student-eyebrow">STUDENT DASHBOARD</p>
            <h1>
              Welcome back, {profile?.username || 'Student'}!
            </h1>
            <p>
              Continue learning and keep building your skills.
            </p>
          </div>

          <Link to="/courses" className="student-primary-link">
            Explore Courses
          </Link>
        </section>

        {error && (
          <div className="student-error">
            {error}
          </div>
        )}

        {/* STATISTICS */}
        <section className="student-stats">
          <div className="student-stat-card">
            <span className="student-stat-icon">📚</span>
            <h2>{enrollments.length}</h2>
            <p>Enrolled Courses</p>
          </div>

          <div className="student-stat-card">
            <span className="student-stat-icon">✅</span>
            <h2>{completedCourses}</h2>
            <p>Completed Courses</p>
          </div>

          <div className="student-stat-card">
            <span className="student-stat-icon">📖</span>
            <h2>{ongoingCourses}</h2>
            <p>Ongoing Courses</p>
          </div>

          <div className="student-stat-card">
            <span className="student-stat-icon">🎯</span>
            <h2>{completedLessons}</h2>
            <p>Completed Lessons</p>
          </div>
        </section>

        {/* ENROLLED COURSES */}
        <section className="student-section">
          <div className="student-section-heading">
            <div>
              <h2>My Enrolled Courses</h2>
              <p>Continue where you left off.</p>
            </div>

            <Link to="/courses" className="student-text-link">
              Browse All Courses →
            </Link>
          </div>

          {enrolledCourses.length === 0 ? (
            <div className="student-empty">
              <div className="student-empty-icon">📚</div>
              <h3>You haven't enrolled in any courses yet.</h3>
              <p>Explore our courses and start learning today.</p>
              <Link to="/courses" className="student-primary-link">
                Explore Courses
              </Link>
            </div>
          ) : (
            <div className="student-course-grid">
              {enrolledCourses.map(item => (
                <div className="student-course-card" key={item.id}>
                  <div className="student-course-top">
                    <span className="student-course-level">
                      {item.level}
                    </span>
                    <span className="student-course-status">
                      {item.percentage === 100
                        ? 'Completed'
                        : 'Enrolled'}
                    </span>
                  </div>

                  <h3>{item.title}</h3>
                  <p>{item.description}</p>

                  <div className="student-progress-heading">
                    <span>Learning Progress</span>
                    <strong>{item.percentage}%</strong>
                  </div>

                  <div className="student-progress-track">
                    <div
                      className="student-progress-fill"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>

                  <Link
                    to={`/courses/${item.courseId}`}
                    className="student-course-button"
                  >
                    {item.percentage === 100
                      ? 'Review Course'
                      : 'Continue Learning'}
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* LEARNING ACTIVITY */}
        <section className="student-section">
          <div className="student-section-heading">
            <div>
              <h2>My Learning Activity</h2>
              <p>Check your lesson completion status.</p>
            </div>
          </div>

          {enrolledCourses.length === 0 ? (
            <p className="student-muted">
              Enroll in a course to see your learning activity.
            </p>
          ) : (
            enrolledCourses.map(course => {
              const courseLessons = lessons.filter(
                lesson =>
                  String(lesson.course) === String(course.courseId)
              )

              return (
                <div className="student-activity" key={course.id}>
                  <h3>{course.title}</h3>

                  {courseLessons.length === 0 ? (
                    <p className="student-muted">
                      No lessons are available yet.
                    </p>
                  ) : (
                    courseLessons.map(lesson => {
                      const isCompleted = progress.some(
                        item =>
                          String(getLessonId(item)) === String(lesson.id) &&
                          item.completed === true
                      )

                      return (
                        <div className="student-lesson-row" key={lesson.id}>
                          <span>{lesson.title}</span>
                          <span className={
                            isCompleted
                              ? 'student-completed'
                              : 'student-pending'
                          }>
                            {isCompleted ? '✓ Completed' : 'Not completed'}
                          </span>
                        </div>
                      )
                    })
                  )}

                  <Link
                    to={`/courses/${course.courseId}`}
                    className="student-text-link"
                  >
                    Open Course →
                  </Link>
                </div>
              )
            })
          )}
        </section>

        {/* QUICK LINKS */}
        <section className="student-quick-links">
          <Link to="/courses">
            <span>🔎</span>
            <div>
              <h3>Explore Courses</h3>
              <p>Find your next course.</p>
            </div>
          </Link>

          <Link to="/">
            <span>🏠</span>
            <div>
              <h3>Home</h3>
              <p>Return to LearnHub home.</p>
            </div>
          </Link>
        </section>

      </main>

      <footer className="student-footer">
        © {new Date().getFullYear()} LearnHub. Keep Learning, Keep Growing.
      </footer>
    </div>
  )
}

export default StudentDashboard
