
import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import './Courses.css'

function Courses() {
  const [courses, setCourses] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get(
          'https://learnhub-backend-w8i1.onrender.com/api/courses/'
        )

        setCourses(response.data.results || response.data)
      } catch (error) {
        console.log(error)
        setMessage('Unable to load courses.')
      } finally {
        setLoading(false)
      }
    }

    fetchCourses()
  }, [])

  const handleEnroll = async (courseId) => {
    const token = localStorage.getItem('accessToken')

    if (!token) {
      setMessage('Please login before enrolling.')
      return
    }

    try {
      await axios.post(
        'https://learnhub-backend-w8i1.onrender.com/api/enrollments/',
        { course: courseId },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      setMessage('Successfully enrolled in the course!')
    } catch (error) {
      console.log(error.response?.data)

      if (error.response?.data?.non_field_errors) {
        setMessage('You are already enrolled in this course.')
      } else {
        setMessage(
          error.response?.data?.detail ||
          'Unable to enroll in this course.'
        )
      }
    }
  }

  if (loading) {
    return <h2>Loading courses...</h2>
  }

  return (
    <div className="courses-page">
      <nav className="courses-navbar">
        <h2>LearnHub</h2>
        <div>
          <Link to="/">Home</Link>
          <Link to="/student-dashboard">Dashboard</Link>
        </div>
      </nav>

      <div className="courses-content">
        <h1>Explore Our Courses</h1>
        <p>Choose a course and start learning today.</p>

        {message && <p className="course-message">{message}</p>}

        <div className="courses-grid">
          {courses.map(course => (
            <div className="course-card" key={course.id}>
              <Link to={`/courses/${course.id}`}>
  <h2>{course.title}</h2>
</Link>
              <p>{course.description}</p>
              <p>Level: {course.level}</p>
              <h3>₹{course.price}</h3>

              <button onClick={() => handleEnroll(course.id)}>
                Enroll Now
              </button>
            </div>
          ))}
        </div>

        {courses.length === 0 && (
          <p>No published courses are available.</p>
        )}
      </div>
    </div>
  )
}

export default Courses
