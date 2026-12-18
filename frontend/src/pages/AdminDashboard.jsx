
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './AdminDashboard.css'

function AdminDashboard() {
  const navigate = useNavigate()

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('overview')
  const [search, setSearch] = useState('')

  const token = localStorage.getItem('accessToken')

  useEffect(() => {
    const fetchDashboard = async () => {
      if (!token) {
        navigate('/login')
        return
      }

      try {
        const response = await fetch(
          'https://learnhub-backend-w8i1.onrender.com/api/accounts/admin-dashboard/',
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )

        if (response.status === 401) {
          throw new Error('Session expired. Please log in again.')
        }

        if (response.status === 403) {
          throw new Error('You do not have administrator access.')
        }

        if (!response.ok) {
          throw new Error('Unable to load dashboard information.')
        }

        const result = await response.json()
        setData(result)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [token, navigate])

  const logout = () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    navigate('/login')
  }

  const filteredUsers = data?.users.filter((user) =>
    `${user.username} ${user.email} ${user.role}`
      .toLowerCase()
      .includes(search.toLowerCase())
  ) || []

  const filteredCourses = data?.courses.filter((course) =>
    `${course.title} ${course.instructor} ${course.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  ) || []

  const filteredEnrollments = data?.enrollments.filter((item) =>
    `${item.student} ${item.course} ${item.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  ) || []

  const stats = data?.stats

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="admin-spinner"></div>
        <h3>Loading LearnHub Admin Dashboard...</h3>
      </div>
    )
  }

  if (error) {
    return (
      <div className="admin-error">
        <h2>Unable to open Admin Dashboard</h2>
        <p>{error}</p>
        <button onClick={() => navigate('/login')}>
          Back to Login
        </button>
      </div>
    )
  }

  const renderOverview = () => (
    <>
      <div className="admin-welcome">
        <div>
          <p className="admin-eyebrow">ADMINISTRATION</p>
          <h1>Welcome to LearnHub 👋</h1>
          <p>Manage your online learning platform from one place.</p>
        </div>
      </div>

      <div className="admin-stats">
        <div className="admin-stat-card purple">
          <span>👥</span>
          <p>Total Users</p>
          <h2>{stats.total_users}</h2>
        </div>

        <div className="admin-stat-card blue">
          <span>🎓</span>
          <p>Students</p>
          <h2>{stats.total_students}</h2>
        </div>

        <div className="admin-stat-card orange">
          <span>👨‍🏫</span>
          <p>Instructors</p>
          <h2>{stats.total_instructors}</h2>
        </div>

        <div className="admin-stat-card green">
          <span>📚</span>
          <p>Total Courses</p>
          <h2>{stats.total_courses}</h2>
        </div>

        <div className="admin-stat-card pink">
          <span>📖</span>
          <p>Enrollments</p>
          <h2>{stats.total_enrollments}</h2>
        </div>

        <div className="admin-stat-card teal">
          <span>✅</span>
          <p>Active Enrollments</p>
          <h2>{stats.active_enrollments}</h2>
        </div>
      </div>

      <div className="admin-overview-grid">
        <div className="admin-panel">
          <h3>Platform Summary</h3>

          <div className="summary-row">
            <span>Students</span>
            <strong>{stats.total_students}</strong>
          </div>

          <div className="summary-row">
            <span>Instructors</span>
            <strong>{stats.total_instructors}</strong>
          </div>

          <div className="summary-row">
            <span>Published Courses</span>
            <strong>{stats.published_courses}</strong>
          </div>

          <div className="summary-row">
            <span>Active Enrollments</span>
            <strong>{stats.active_enrollments}</strong>
          </div>
        </div>

        <div className="admin-panel">
          <h3>Quick Management</h3>

          <button
            className="quick-action"
            onClick={() => setActiveTab('users')}
          >
            👥 View All Users
          </button>

          <button
            className="quick-action"
            onClick={() => setActiveTab('courses')}
          >
            📚 View All Courses
          </button>

          <button
            className="quick-action"
            onClick={() => setActiveTab('enrollments')}
          >
            📖 View Enrollments
          </button>
        </div>
      </div>
    </>
  )

  const renderUsers = () => (
    <div className="admin-panel table-panel">
      <div className="table-heading">
        <div>
          <h2>User Management</h2>
          <p>View all registered students, instructors and admins.</p>
        </div>
        <span className="count-badge">{filteredUsers.length} Users</span>
      </div>

      <input
        className="admin-search"
        placeholder="Search username, email or role..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id}>
                <td>{user.username}</td>
                <td>{user.email}</td>
                <td>
                  <span className={`role-badge ${user.role.toLowerCase()}`}>
                    {user.role}
                  </span>
                </td>
                <td>
                  <span className={user.is_active ? 'status-active' : 'status-inactive'}>
                    {user.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  {user.date_joined
                    ? new Date(user.date_joined).toLocaleDateString()
                    : '-'}
                </td>
              </tr>
            ))}

            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan="5">No users found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )

  const renderCourses = () => (
    <div className="admin-panel table-panel">
      <div className="table-heading">
        <div>
          <h2>Course Management</h2>
          <p>View courses created by your instructors.</p>
        </div>
        <span className="count-badge">{filteredCourses.length} Courses</span>
      </div>

      <input
        className="admin-search"
        placeholder="Search courses or instructors..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Course</th>
              <th>Instructor</th>
              <th>Category</th>
              <th>Level</th>
              <th>Price</th>
              <th>Published</th>
            </tr>
          </thead>

          <tbody>
            {filteredCourses.map((course) => (
              <tr key={course.id}>
                <td>{course.title}</td>
                <td>{course.instructor}</td>
                <td>{course.category}</td>
                <td>{course.level}</td>
                <td>₹{course.price}</td>
                <td>
                  <span className={course.is_published ? 'status-active' : 'status-inactive'}>
                    {course.is_published ? 'Published' : 'Draft'}
                  </span>
                </td>
              </tr>
            ))}

            {filteredCourses.length === 0 && (
              <tr>
                <td colSpan="6">No courses found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )

  const renderEnrollments = () => (
    <div className="admin-panel table-panel">
      <div className="table-heading">
        <div>
          <h2>Enrollment Management</h2>
          <p>Track student course enrollments.</p>
        </div>
        <span className="count-badge">
          {filteredEnrollments.length} Enrollments
        </span>
      </div>

      <input
        className="admin-search"
        placeholder="Search student, course or status..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Email</th>
              <th>Course</th>
              <th>Status</th>
              <th>Enrollment Date</th>
            </tr>
          </thead>

          <tbody>
            {filteredEnrollments.map((item) => (
              <tr key={item.id}>
                <td>{item.student}</td>
                <td>{item.student_email}</td>
                <td>{item.course}</td>
                <td>
                  <span className={`role-badge ${item.status.toLowerCase()}`}>
                    {item.status}
                  </span>
                </td>
                <td>{new Date(item.enrolled_at).toLocaleDateString()}</td>
              </tr>
            ))}

            {filteredEnrollments.length === 0 && (
              <tr>
                <td colSpan="5">No enrollments found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span>🎓</span>
          <h2>LearnHub</h2>
        </div>

        <p className="sidebar-label">MAIN MENU</p>

        <button
          className={activeTab === 'overview' ? 'sidebar-link selected' : 'sidebar-link'}
          onClick={() => {
            setActiveTab('overview')
            setSearch('')
          }}
        >
          <span>📊</span> Overview
        </button>

        <button
          className={activeTab === 'users' ? 'sidebar-link selected' : 'sidebar-link'}
          onClick={() => {
            setActiveTab('users')
            setSearch('')
          }}
        >
          <span>👥</span> Users
        </button>

        <button
          className={activeTab === 'courses' ? 'sidebar-link selected' : 'sidebar-link'}
          onClick={() => {
            setActiveTab('courses')
            setSearch('')
          }}
        >
          <span>📚</span> Courses
        </button>

        <button
          className={activeTab === 'enrollments' ? 'sidebar-link selected' : 'sidebar-link'}
          onClick={() => {
            setActiveTab('enrollments')
            setSearch('')
          }}
        >
          <span>📖</span> Enrollments
        </button>

        <div className="admin-sidebar-bottom">
          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <small>Platform Admin</small>
            </div>
          </div>

          <button className="admin-logout" onClick={logout}>
            ↪ Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <span>LearnHub / </span>
            <strong>
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </strong>
          </div>
          <span className="admin-topbar-label">ADMIN PANEL</span>
        </header>

        <section className="admin-content">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'users' && renderUsers()}
          {activeTab === 'courses' && renderCourses()}
          {activeTab === 'enrollments' && renderEnrollments()}
        </section>
      </main>
    </div>
  )
}

export default AdminDashboard
