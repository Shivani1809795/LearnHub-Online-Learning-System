
import { useEffect, useState } from 'react'
import axios from 'axios'
import { useParams, Link } from 'react-router-dom'
import './CourseDetails.css'

function getYouTubeEmbedUrl(url) {
  if (!url) return ''

  try {
    const parsedUrl = new URL(url)

    let videoId = ''

    if (parsedUrl.hostname.includes('youtu.be')) {
      videoId = parsedUrl.pathname.slice(1)
    } else if (parsedUrl.hostname.includes('youtube.com')) {
      videoId = parsedUrl.searchParams.get('v')

      if (!videoId && parsedUrl.pathname.includes('/embed/')) {
        videoId = parsedUrl.pathname.split('/embed/')[1]
      }
    }

    return videoId
      ? `https://www.youtube.com/embed/${videoId}`
      : ''
  } catch {
    return ''
  }
}

function CourseDetails() {
  const { id } = useParams()

  const [course, setCourse] = useState(null)
  const [lessons, setLessons] = useState([])
  const [progress, setProgress] = useState([])
  const [selectedLesson, setSelectedLesson] = useState(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const token = localStorage.getItem('accessToken')

  const headers = {
    Authorization: `Bearer ${token}`
  }

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const [courseResponse, lessonResponse, progressResponse] =
          await Promise.all([
            axios.get(`https://learnhub-backend-w8i1.onrender.com/api/courses/${id}/`, {
              headers
            }),
            axios.get('https://learnhub-backend-w8i1.onrender.com/api/learning/lessons/', {
              headers
            }),
            axios.get('https://learnhub-backend-w8i1.onrender.com/api/learning/progress/', {
              headers
            })
          ])

        setCourse(courseResponse.data)

        const courseLessons = (
          lessonResponse.data.results || lessonResponse.data
        ).filter(lesson => String(lesson.course) === String(id))

        const studentProgress =
          progressResponse.data.results || progressResponse.data

        setLessons(courseLessons)
        setProgress(studentProgress)

        if (courseLessons.length > 0) {
          setSelectedLesson(courseLessons[0])
        }
      } catch (error) {
        console.log(error.response?.data || error.message)
        setMessage('Unable to load course. Please login again.')
      } finally {
        setLoading(false)
      }
    }

    if (!token) {
      setMessage('Please login to continue.')
      setLoading(false)
      return
    }

    fetchDetails()
  }, [id])

  const isCompleted = (lessonId) => {
    return progress.some(
      item => item.lesson === lessonId && item.completed
    )
  }

  const handleComplete = async () => {
    if (!selectedLesson) return

    try {
      const existingProgress = progress.find(
        item => item.lesson === selectedLesson.id
      )

      let response

      if (existingProgress) {
        response = await axios.patch(
          `https://learnhub-backend-w8i1.onrender.com/api/learning/progress/${existingProgress.id}/`,
          { completed: true },
          { headers }
        )

        setProgress(previous =>
          previous.map(item =>
            item.id === existingProgress.id ? response.data : item
          )
        )
      } else {
        response = await axios.post(
          'https://learnhub-backend-w8i1.onrender.com/api/learning/progress/',
          {
            lesson: selectedLesson.id,
            completed: true
          },
          { headers }
        )

        setProgress(previous => [...previous, response.data])
      }

      setMessage('Lesson marked as completed!')
    } catch (error) {
      console.log(error.response?.data || error.message)
      setMessage('Unable to update lesson progress.')
    }
  }

  const completedCount = lessons.filter(
    lesson => isCompleted(lesson.id)
  ).length

  const percentage = lessons.length
    ? Math.round((completedCount / lessons.length) * 100)
    : 0

  if (loading) return <h2>Loading course...</h2>

  if (message && !course) return <p>{message}</p>

  return (
    <div className="course-details-page">
      <nav className="details-navbar">
        <h2>LearnHub</h2>
        <Link to="/student-dashboard">Dashboard</Link>
      </nav>

      <main className="details-content">
        <h1>{course?.title}</h1>
        <p>{course?.description}</p>

        <section className="progress-section">
          <h2>Your Learning Progress</h2>
          <p>{completedCount} of {lessons.length} lessons completed</p>

          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${percentage}%` }}
            />
          </div>

          <strong>{percentage}% completed</strong>
        </section>

        <div className="learning-layout">
          <section className="video-section">
            {selectedLesson ? (
              <>
                <h2>{selectedLesson.title}</h2>

                {getYouTubeEmbedUrl(selectedLesson.video) ? (
                  <iframe
                    className="lesson-video"
                    src={getYouTubeEmbedUrl(selectedLesson.video)}
                    title={selectedLesson.title}
                    allowFullScreen
                  />
                ) : (
                  <p>Video is not available for this lesson.</p>
                )}

                <p>{selectedLesson.description}</p>

                {selectedLesson.material && (
                  <a
                    href={
                      selectedLesson.material.startsWith('http')
                        ? selectedLesson.material
                        : `https://learnhub-backend-w8i1.onrender.com${selectedLesson.material}`
                    }
                    target="_blank"
                    rel="noreferrer"
                  >
                    Download Learning Material
                  </a>
                )}

                <button
                  className="complete-btn"
                  onClick={handleComplete}
                  disabled={isCompleted(selectedLesson.id)}
                >
                  {isCompleted(selectedLesson.id)
                    ? 'Lesson Completed ✓'
                    : 'Mark as Completed'}
                </button>
              </>
            ) : (
              <p>No lessons available.</p>
            )}

            {message && <p className="course-message">{message}</p>}
          </section>

          <aside className="lesson-list">
            <h2>Course Lessons</h2>

            {lessons.map((lesson, index) => (
              <button
                className={`lesson-item ${
                  selectedLesson?.id === lesson.id ? 'active' : ''
                }`}
                key={lesson.id}
                onClick={() => setSelectedLesson(lesson)}
              >
                <span>{index + 1}. {lesson.title}</span>
                <span>{isCompleted(lesson.id) ? '✓' : '○'}</span>
              </button>
            ))}
          </aside>
        </div>
      </main>
    </div>
  )
}

export default CourseDetails
