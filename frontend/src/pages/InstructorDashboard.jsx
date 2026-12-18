
import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import './InstructorDashboard.css'

const API = 'https://learnhub-backend-w8i1.onrender.com/api'

function InstructorDashboard() {
  const navigate = useNavigate()
  const token = localStorage.getItem('accessToken')

  const [profile, setProfile] = useState(null)
  const [courses, setCourses] = useState([])
  const [categories, setCategories] = useState([])
  const [lessons, setLessons] = useState([])
  const [progressReports, setProgressReports] = useState([])

  const [selectedCourse, setSelectedCourse] = useState('')
  const [editingCourseId, setEditingCourseId] = useState(null)
  const [editingLessonId, setEditingLessonId] = useState(null)

  const [showCourseForm, setShowCourseForm] = useState(false)
  const [showLessonForm, setShowLessonForm] = useState(false)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    category: '',
    price: '0',
    level: 'BEGINNER',
    thumbnail: null,
    is_published: true,
  })

  const [lessonForm, setLessonForm] = useState({
    title: '',
    description: '',
    video: '',
    material: null,
    order: '1',
    is_free_preview: false,
  })

  const headers = {
    Authorization: `Bearer ${token}`,
  }

  const getList = data => {
    if (Array.isArray(data)) return data
    if (Array.isArray(data?.results)) return data.results
    return []
  }

  const getId = value => {
    if (value && typeof value === 'object') {
      return value.id
    }
    return value
  }

  const getErrorMessage = err => {
    const data = err.response?.data

    if (!data) return err.message || 'Something went wrong.'
    if (typeof data === 'string') return data

    return Object.entries(data)
      .map(([key, value]) => {
        const detail = Array.isArray(value)
          ? value.join(', ')
          : typeof value === 'object'
            ? JSON.stringify(value)
            : value

        return `${key}: ${detail}`
      })
      .join(' | ')
  }

  const loadDashboard = async () => {
    try {
      setLoading(true)
      setError('')

      if (!token) {
        navigate('/login')
        return
      }

      const profileResponse = await axios.get(
        `${API}/accounts/profile/`,
        { headers }
      )

      if (profileResponse.data.role !== 'INSTRUCTOR') {
        setError('This dashboard is only for instructors.')
        return
      }

      setProfile(profileResponse.data)

      const [
        courseResponse,
        categoryResponse,
        lessonResponse,
        progressResponse,
      ] = await Promise.all([
        axios.get(`${API}/courses/`, { headers }),
        axios.get(`${API}/categories/`, { headers }),
        axios.get(`${API}/learning/lessons/`, { headers }),
        axios.get(`${API}/learning/instructor-progress/`, { headers }),
      ])

      const instructorCourses = getList(courseResponse.data).filter(
        course =>
          String(getId(course.instructor)) ===
          String(profileResponse.data.id)
      )

      setCourses(instructorCourses)
      setCategories(getList(categoryResponse.data))
      setLessons(getList(lessonResponse.data))
      setProgressReports(getList(progressResponse.data))
    } catch (err) {
      console.error(err.response?.data || err.message)

      if (err.response?.status === 401) {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        navigate('/login')
        return
      }

      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const resetCourseForm = () => {
    setCourseForm({
      title: '',
      description: '',
      category: '',
      price: '0',
      level: 'BEGINNER',
      thumbnail: null,
      is_published: true,
    })
    setEditingCourseId(null)
  }

  const resetLessonForm = () => {
    setLessonForm({
      title: '',
      description: '',
      video: '',
      material: null,
      order: '1',
      is_free_preview: false,
    })
    setEditingLessonId(null)
  }

  const handleCourseChange = event => {
    const { name, value } = event.target

    setCourseForm(previous => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleLessonChange = event => {
    const { name, value } = event.target

    setLessonForm(previous => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleCourseSubmit = async event => {
    event.preventDefault()
    setMessage('')
    setError('')
    setSaving(true)

    try {
      const data = new FormData()

      data.append('title', courseForm.title)
      data.append('description', courseForm.description)
      data.append('category', courseForm.category)
      data.append('price', courseForm.price)
      data.append('level', courseForm.level)
      data.append('is_published', courseForm.is_published)

      if (courseForm.thumbnail) {
        data.append('thumbnail', courseForm.thumbnail)
      }

      if (editingCourseId) {
        await axios.patch(
          `${API}/courses/${editingCourseId}/`,
          data,
          { headers }
        )
        setMessage('Course updated successfully!')
      } else {
        await axios.post(
          `${API}/courses/`,
          data,
          { headers }
        )
        setMessage('Your course has been created successfully!')
      }

      resetCourseForm()
      setShowCourseForm(false)
      await loadDashboard()
    } catch (err) {
      console.error(err.response?.data || err.message)
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const handleEditCourse = course => {
    setEditingCourseId(course.id)

    setCourseForm({
      title: course.title || '',
      description: course.description || '',
      category: String(getId(course.category) || ''),
      price: String(course.price ?? 0),
      level: course.level || 'BEGINNER',
      thumbnail: null,
      is_published: Boolean(course.is_published),
    })

    setShowCourseForm(true)
    setShowLessonForm(false)
    setMessage('')
    setError('')

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeleteCourse = async course => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${course.title}"? This action cannot be undone.`
    )

    if (!confirmed) return

    setMessage('')
    setError('')

    try {
      await axios.delete(
        `${API}/courses/${course.id}/`,
        { headers }
      )

      if (String(selectedCourse) === String(course.id)) {
        setSelectedCourse('')
      }

      setMessage('Course deleted successfully!')
      await loadDashboard()
    } catch (err) {
      console.error(err.response?.data || err.message)
      setError(getErrorMessage(err))
    }
  }

  const handleLessonSubmit = async event => {
    event.preventDefault()
    setMessage('')
    setError('')

    if (!selectedCourse) {
      setError('Please select a course first.')
      return
    }

    setSaving(true)

    try {
      const data = new FormData()

      data.append('course', selectedCourse)
      data.append('title', lessonForm.title)
      data.append('description', lessonForm.description)
      data.append('video', lessonForm.video)
      data.append('order', lessonForm.order)
      data.append('is_free_preview', lessonForm.is_free_preview)

      if (lessonForm.material) {
        data.append('material', lessonForm.material)
      }

      if (editingLessonId) {
        await axios.patch(
          `${API}/learning/lessons/${editingLessonId}/`,
          data,
          { headers }
        )
        setMessage('Lesson updated successfully!')
      } else {
        await axios.post(
          `${API}/learning/lessons/`,
          data,
          { headers }
        )
        setMessage('Your lesson has been added successfully!')
      }

      resetLessonForm()
      setShowLessonForm(false)
      await loadDashboard()
    } catch (err) {
      console.error(err.response?.data || err.message)
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const handleEditLesson = lesson => {
    setEditingLessonId(lesson.id)
    setSelectedCourse(String(getId(lesson.course)))

    setLessonForm({
      title: lesson.title || '',
      description: lesson.description || '',
      video: lesson.video || '',
      material: null,
      order: String(lesson.order || 1),
      is_free_preview: Boolean(lesson.is_free_preview),
    })

    setShowLessonForm(true)
    setShowCourseForm(false)
    setMessage('')
    setError('')

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeleteLesson = async lesson => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${lesson.title}"?`
    )

    if (!confirmed) return

    setMessage('')
    setError('')

    try {
      await axios.delete(
        `${API}/learning/lessons/${lesson.id}/`,
        { headers }
      )

      setMessage('Lesson deleted successfully!')
      await loadDashboard()
    } catch (err) {
      console.error(err.response?.data || err.message)
      setError(getErrorMessage(err))
    }
  }

  const handleSelectCourse = course => {
    setSelectedCourse(String(course.id))
    setShowCourseForm(false)
    setShowLessonForm(false)
    resetCourseForm()
    resetLessonForm()
    setMessage(`You selected ${course.title}.`)
    setError('')
  }

  const handleLogout = () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    navigate('/login')
  }

  const selectedCourseLessons = lessons
    .filter(
      lesson =>
        String(getId(lesson.course)) === String(selectedCourse)
    )
    .sort((a, b) => Number(a.order) - Number(b.order))

  const selectedCourseName = courses.find(
    course => String(course.id) === String(selectedCourse)
  )?.title

  if (loading) {
    return (
      <div className="instructor-loading">
        <div className="instructor-spinner"></div>
        <h3>Loading your dashboard...</h3>
      </div>
    )
  }

  return (
    <div className="instructor-dashboard">
      <nav className="instructor-navbar">
        <Link to="/" className="instructor-brand">
          Learn<span>Hub</span>
        </Link>

        <div className="instructor-nav-links">
          <Link to="/">Home</Link>
          <Link to="/courses">Explore Courses</Link>
          <span className="instructor-user">
            {profile?.username}
          </span>
          <button onClick={handleLogout} className="instructor-logout">
            Logout
          </button>
        </div>
      </nav>

      <main className="instructor-main">
        <section className="instructor-welcome">
          <div>
            <span className="instructor-eyebrow">
              INSTRUCTOR PORTAL
            </span>
            <h1>Welcome back, {profile?.username}!</h1>
            <p>
              Manage your courses, create lessons and help students
              achieve their learning goals.
            </p>
          </div>

          <div className="instructor-welcome-icon">
            <span>🎓</span>
          </div>
        </section>

        {message && (
          <div className="instructor-success">
            ✓ {message}
          </div>
        )}

        {error && (
          <div className="instructor-error">
            {error}
          </div>
        )}

        {/* DASHBOARD STATISTICS */}
        <section className="instructor-stats">
          <div className="instructor-stat-card">
            <div className="instructor-stat-icon blue-icon">📚</div>
            <div>
              <h2>{courses.length}</h2>
              <p>Total Courses</p>
            </div>
          </div>

          <div className="instructor-stat-card">
            <div className="instructor-stat-icon purple-icon">🎥</div>
            <div>
              <h2>{lessons.length}</h2>
              <p>Total Lessons</p>
            </div>
          </div>

          <div className="instructor-stat-card">
            <div className="instructor-stat-icon green-icon">🌟</div>
            <div>
              <h2>
                {courses.filter(course => course.is_published).length}
              </h2>
              <p>Published Courses</p>
            </div>
          </div>
        </section>

        {/* COURSE MANAGEMENT */}
        <section className="instructor-section">
          <div className="instructor-section-heading">
            <div>
              <span className="instructor-eyebrow">YOUR CONTENT</span>
              <h2>My Courses</h2>
              <p>Manage and organize your courses.</p>
            </div>

            <button
              className="instructor-primary-btn"
              onClick={() => {
                resetCourseForm()
                setShowCourseForm(!showCourseForm)
                setShowLessonForm(false)
                setMessage('')
                setError('')
              }}
            >
              {showCourseForm ? 'Close Form' : '+ Create New Course'}
            </button>
          </div>

          {showCourseForm && (
            <form
              className="instructor-form"
              onSubmit={handleCourseSubmit}
            >
              <h3>
                {editingCourseId ? 'Edit Course' : 'Create a New Course'}
              </h3>

              <label>Course Title</label>
              <input
                name="title"
                value={courseForm.title}
                onChange={handleCourseChange}
                placeholder="Example: Django for Beginners"
                required
              />

              <label>Description</label>
              <textarea
                name="description"
                value={courseForm.description}
                onChange={handleCourseChange}
                placeholder="Describe your course..."
                required
              />

              <label>Category</label>
              <select
                name="category"
                value={courseForm.category}
                onChange={handleCourseChange}
                required
              >
                <option value="">Select Category</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

              <label>Price (₹)</label>
              <input
                type="number"
                min="0"
                name="price"
                value={courseForm.price}
                onChange={handleCourseChange}
                required
              />

              <label>Course Level</label>
              <select
                name="level"
                value={courseForm.level}
                onChange={handleCourseChange}
              >
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>

              <label>
                {editingCourseId
                  ? 'Change Course Thumbnail (optional)'
                  : 'Course Thumbnail'}
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={event =>
                  setCourseForm(previous => ({
                    ...previous,
                    thumbnail: event.target.files[0] || null,
                  }))
                }
              />

              <label className="instructor-checkbox">
                <input
                  type="checkbox"
                  checked={courseForm.is_published}
                  onChange={event =>
                    setCourseForm(previous => ({
                      ...previous,
                      is_published: event.target.checked,
                    }))
                  }
                />
                Publish this course
              </label>

              <button
                type="submit"
                className="instructor-primary-btn"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingCourseId
                    ? 'Update Course'
                    : 'Create Course'}
              </button>

              {editingCourseId && (
                <button
                  type="button"
                  className="instructor-logout"
                  onClick={() => {
                    resetCourseForm()
                    setShowCourseForm(false)
                  }}
                >
                  Cancel Editing
                </button>
              )}
            </form>
          )}

          {courses.length === 0 ? (
            <div className="instructor-empty">
              <span>📚</span>
              <h3>No courses yet</h3>
              <p>Create your first course to get started.</p>
            </div>
          ) : (
            <div className="instructor-course-grid">
              {courses.map(course => {
                const isSelected =
                  String(selectedCourse) === String(course.id)

                const courseLessonCount = lessons.filter(
                  lesson =>
                    String(getId(lesson.course)) === String(course.id)
                ).length

                return (
                  <div
                    key={course.id}
                    className={`instructor-course-card ${
                      isSelected ? 'selected-course' : ''
                    }`}
                    onClick={() => handleSelectCourse(course)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={event => {
                      if (event.key === 'Enter') {
                        handleSelectCourse(course)
                      }
                    }}
                  >
                    <div className="instructor-course-top">
                      <span className="course-book-icon">📘</span>
                      <span
                        className={
                          course.is_published
                            ? 'course-published'
                            : 'course-draft'
                        }
                      >
                        {course.is_published ? 'Published' : 'Draft'}
                      </span>
                    </div>

                    <h3>{course.title}</h3>

                    <p className="instructor-course-description">
                      {course.description}
                    </p>

                    <div className="instructor-course-details">
                      <span>📊 {course.level}</span>
                      <span>₹{course.price}</span>
                    </div>

                    <div className="instructor-course-footer">
                      <span>{courseLessonCount} Lessons</span>
                      <span>
                        {isSelected ? 'Selected ✓' : 'View Lessons →'}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        gap: '10px',
                        marginTop: '15px',
                      }}
                      onClick={event => event.stopPropagation()}
                    >
                      <button
                        type="button"
                        className="instructor-primary-btn"
                        onClick={() => handleEditCourse(course)}
                      >
                        ✏️ Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteCourse(course)}
                        style={{
                          background: '#fee2e2',
                          color: '#b91c1c',
                          border: 'none',
                          padding: '10px 14px',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: '600',
                        }}
                      >
                        🗑 Delete
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* PROFESSIONAL STUDENT PROGRESS REPORTS */}
        <section className="instructor-section progress-section">
          <div className="instructor-section-heading">
            <div>
              <span className="instructor-eyebrow">
                PERFORMANCE ANALYTICS
              </span>
              <h2>Student Progress Reports</h2>
              <p>
                Monitor student engagement and course completion.
              </p>
            </div>

            <div className="progress-live-badge">
              <span></span> Live Reports
            </div>
          </div>

          {progressReports.length === 0 ? (
            <div className="instructor-empty">
              <span>📊</span>
              <h3>No progress reports yet</h3>
              <p>
                Student reports will appear when learners enroll
                in your courses.
              </p>
            </div>
          ) : (
            <div className="progress-course-grid">
              {progressReports.map(report => (
                <div
                  className="progress-course-card"
                  key={report.course_id}
                >
                  <div className="progress-course-header">
                    <div className="progress-course-icon">📚</div>

                    <div className="progress-course-title">
                      <span>COURSE PERFORMANCE</span>
                      <h3>{report.course_title}</h3>
                    </div>

                    <div className="progress-overall">
                      <strong>
                        {report.overall_completion_percentage}%
                      </strong>
                      <span>Overall</span>
                    </div>
                  </div>

                  <div className="progress-summary">
                    <div className="progress-summary-item">
                      <span className="summary-icon">👥</span>
                      <div>
                        <strong>{report.total_students}</strong>
                        <span>Enrolled Students</span>
                      </div>
                    </div>

                    <div className="progress-summary-item">
                      <span className="summary-icon">🎓</span>
                      <div>
                        <strong>{report.total_lessons}</strong>
                        <span>Total Lessons</span>
                      </div>
                    </div>

                    <div className="progress-summary-item">
                      <span className="summary-icon">✓</span>
                      <div>
                        <strong>
                          {report.completed_lesson_records ?? 0}
                        </strong>
                        <span>Completed Activities</span>
                      </div>
                    </div>
                  </div>

                  <div className="progress-overall-bar">
                    <div className="progress-bar-label">
                      <span>Course Completion</span>
                      <strong>
                        {report.overall_completion_percentage}%
                      </strong>
                    </div>

                    <div className="progress-track">
                      <div
                        className="progress-fill overall-fill"
                        style={{
                          width: `${report.overall_completion_percentage}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="progress-students-heading">
                    <h4>Student Performance</h4>
                    <span>
                      {report.students?.length || 0} Students
                    </span>
                  </div>

                  {report.students?.length ? (
                    <div className="progress-student-list">
                      {report.students.map(student => (
                        <div
                          className="progress-student-card"
                          key={student.student_id}
                        >
                          <div className="progress-student-top">
                            <div className="progress-student-identity">
                              <div className="student-avatar">
                                {student.student_name
                                  ?.charAt(0)
                                  .toUpperCase() || 'S'}
                              </div>

                              <div>
                                <h5>{student.student_name}</h5>
                                <span>Course Learner</span>
                              </div>
                            </div>

                            <div className="student-percentage">
                              <strong>
                                {student.completion_percentage}%
                              </strong>
                              <span>Completed</span>
                            </div>
                          </div>

                          <div className="student-progress-details">
                            <span>
                              {student.completed_lessons} of{' '}
                              {student.total_lessons} lessons completed
                            </span>

                            <div className="progress-track student-track">
                              <div
                                className="progress-fill student-fill"
                                style={{
                                  width: `${student.completion_percentage}%`,
                                }}
                              />
                            </div>
                          </div>

                          <div className="student-lesson-heading">
                            <span>LESSON ACTIVITY</span>
                          </div>

                          <div className="student-lesson-list">
                            {student.lessons?.map(lesson => (
                              <div
                                className="student-lesson-row"
                                key={lesson.lesson_id}
                              >
                                <span className="student-lesson-name">
                                  {lesson.completed ? '✓' : '○'}{' '}
                                  {lesson.lesson_title}
                                </span>

                                <span
                                  className={
                                    lesson.completed
                                      ? 'lesson-status completed-status'
                                      : 'lesson-status pending-status'
                                  }
                                >
                                  {lesson.completed
                                    ? 'Completed'
                                    : 'Pending'}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="progress-no-students">
                      No active students enrolled in this course yet.
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* LESSON MANAGEMENT */}
        <section className="instructor-section">
          <div className="instructor-section-heading">
            <div>
              <span className="instructor-eyebrow">LEARNING CONTENT</span>
              <h2>Manage Lessons</h2>
              <p>
                Add videos and study materials to your courses.
              </p>
            </div>

            <button
              className="instructor-primary-btn"
              disabled={courses.length === 0}
              onClick={() => {
                resetLessonForm()
                setShowLessonForm(!showLessonForm)
                setShowCourseForm(false)
                setMessage('')
                setError('')
              }}
            >
              {showLessonForm ? 'Close Form' : '+ Add New Lesson'}
            </button>
          </div>

          {showLessonForm && (
            <form
              className="instructor-form"
              onSubmit={handleLessonSubmit}
            >
              <h3>
                {editingLessonId ? 'Edit Lesson' : 'Add a New Lesson'}
              </h3>

              <label>Select Course</label>
              <select
                value={selectedCourse}
                onChange={event =>
                  setSelectedCourse(event.target.value)
                }
                required
                disabled={Boolean(editingLessonId)}
              >
                <option value="">Choose a course</option>

                {courses.map(course => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>

              <label>Lesson Title</label>
              <input
                name="title"
                value={lessonForm.title}
                onChange={handleLessonChange}
                placeholder="Example: Introduction to Django"
                required
              />

              <label>Lesson Description</label>
              <textarea
                name="description"
                value={lessonForm.description}
                onChange={handleLessonChange}
                placeholder="Explain what students will learn..."
                required
              />

              <label>YouTube Video URL</label>
              <input
                type="url"
                name="video"
                value={lessonForm.video}
                onChange={handleLessonChange}
                placeholder="https://www.youtube.com/watch?v=..."
              />

              <label>
                {editingLessonId
                  ? 'Replace PDF Material (optional)'
                  : 'PDF Learning Material'}
              </label>

              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={event =>
                  setLessonForm(previous => ({
                    ...previous,
                    material: event.target.files[0] || null,
                  }))
                }
              />

              <label>Lesson Order</label>
              <input
                type="number"
                min="1"
                name="order"
                value={lessonForm.order}
                onChange={handleLessonChange}
                required
              />

              <label className="instructor-checkbox">
                <input
                  type="checkbox"
                  checked={lessonForm.is_free_preview}
                  onChange={event =>
                    setLessonForm(previous => ({
                      ...previous,
                      is_free_preview: event.target.checked,
                    }))
                  }
                />
                Allow students to preview this lesson for free
              </label>

              <button
                type="submit"
                className="instructor-primary-btn"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingLessonId
                    ? 'Update Lesson'
                    : 'Save Lesson'}
              </button>

              {editingLessonId && (
                <button
                  type="button"
                  className="instructor-logout"
                  onClick={() => {
                    resetLessonForm()
                    setShowLessonForm(false)
                  }}
                >
                  Cancel Editing
                </button>
              )}
            </form>
          )}

          <div className="instructor-lesson-area">
            <h3>Course Lessons</h3>

            <select
              className="instructor-course-select"
              value={selectedCourse}
              onChange={event =>
                setSelectedCourse(event.target.value)
              }
            >
              <option value="">Select a course</option>

              {courses.map(course => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>

            {selectedCourse && (
              <>
                <h4 className="selected-course-title">
                  {selectedCourseName}
                </h4>

                {selectedCourseLessons.length === 0 ? (
                  <div className="instructor-empty">
                    <span>🎬</span>
                    <h3>No lessons added yet</h3>
                    <p>Add your first lesson to this course.</p>
                  </div>
                ) : (
                  <div className="instructor-lesson-list">
                    {selectedCourseLessons.map(lesson => (
                      <div
                        key={lesson.id}
                        className="instructor-lesson-card"
                      >
                        <div className="lesson-number">
                          {lesson.order}
                        </div>

                        <div className="lesson-information">
                          <h4>{lesson.title}</h4>
                          <p>{lesson.description}</p>

                          <div className="lesson-tags">
                            <span>
                              {lesson.is_free_preview
                                ? 'Free Preview'
                                : 'Enrolled Students'}
                            </span>
                          </div>

                          <div className="lesson-links">
                            {lesson.video && (
                              <a
                                href={lesson.video}
                                target="_blank"
                                rel="noreferrer"
                              >
                                ▶ Watch Video
                              </a>
                            )}

                            {lesson.material && (
                              <a
                                href={
                                  lesson.material.startsWith('http')
                                    ? lesson.material
                                    : `https://learnhub-backend-w8i1.onrender.com${lesson.material}`
                                }
                                target="_blank"
                                rel="noreferrer"
                              >
                                📄 View PDF
                              </a>
                            )}
                          </div>

                          <div
                            style={{
                              display: 'flex',
                              gap: '10px',
                              marginTop: '15px',
                              flexWrap: 'wrap',
                            }}
                          >
                            <button
                              type="button"
                              className="instructor-primary-btn"
                              onClick={() => handleEditLesson(lesson)}
                            >
                              ✏️ Edit Lesson
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteLesson(lesson)}
                              style={{
                                background: '#fee2e2',
                                color: '#b91c1c',
                                border: 'none',
                                padding: '10px 14px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontWeight: '600',
                              }}
                            >
                              🗑 Delete Lesson
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {!selectedCourse && (
              <div className="instructor-empty">
                <span>👆</span>
                <h3>Select a Course</h3>
                <p>
                  Click one of your course cards above to view its lessons.
                </p>
              </div>
            )}
          </div>
        </section>

        <footer className="instructor-footer">
          <p>
            © 2026 LearnHub. Empowering Learning, Building Futures.
          </p>
        </footer>
      </main>
    </div>
  )
}

export default InstructorDashboard
