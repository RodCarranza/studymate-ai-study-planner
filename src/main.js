
import './style.css'

// 1. Application data
const defaultTasks = [
  {
    id: 1,
    title: 'Complete Mathematics assignment',
    subject: 'Mathematics',
    dueDate: '2026-12-17',
    priority: 'High',
    completed: false
  },
  {
    id: 2,
    title: 'Review JavaScript modules',
    subject: 'Programming',
    dueDate: '2026-12-18',
    priority: 'Medium',
    completed: false
  },
  {
    id: 3,
    title: 'Prepare Biology notes',
    subject: 'Biology',
    dueDate: '2026-12-19',
    priority: 'Low',
    completed: true
  }
]

// 2. Load and save application data
let tasks = JSON.parse(localStorage.getItem('studymate-tasks')) || defaultTasks

function saveTasks() {
  localStorage.setItem('studymate-tasks', JSON.stringify(tasks))
}

// 3. Utility functions
function formatDate(date) {
  if (!date) return 'No deadline'

  return new Date(`${date}T00:00:00`).toLocaleDateString(
    'en-US',
    { month: 'short', day: 'numeric' }
  )
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character])
}

// 4. Render tasks dynamically
function renderTasks() {
  const taskList = document.querySelector('#task-list')

  const pendingTasks = tasks.filter(task => !task.completed)

  if (pendingTasks.length === 0) {
    taskList.innerHTML = `
      <div class="empty-state">
        <span>🎉</span>
        <p>All caught up! No pending assignments.</p>
      </div>
    `
    return
  }

  taskList.innerHTML = pendingTasks.map(task => `
    <div class="task-item">
      <button
        class="task-check"
        data-complete="${task.id}"
        aria-label="Complete ${escapeHTML(task.title)}"
      ></button>

      <div class="task-info">
        <h4>${escapeHTML(task.title)}</h4>
        <p>${escapeHTML(task.subject)} · ${formatDate(task.dueDate)}</p>
      </div>

      <span class="priority ${task.priority.toLowerCase()}">
        ${escapeHTML(task.priority)}
      </span>
    </div>
  `).join('')
}

// 5. Render dashboard statistics
function renderStats() {
  const total = tasks.length
  const completed = tasks.filter(task => task.completed).length
  const pending = total - completed
  const percentage = total ? Math.round((completed / total) * 100) : 0

  document.querySelector('#total-tasks').textContent = total
  document.querySelector('#pending-tasks').textContent = pending
  document.querySelector('#completed-tasks').textContent = completed
  document.querySelector('#progress-percentage').textContent = `${percentage}%`
  document.querySelector('#progress-bar').style.width = `${percentage}%`
}

// 6. Main application layout
document.querySelector('#app').innerHTML = `
  <div class="app-layout">

    <aside class="sidebar">
      <div class="brand">
        <div class="brand-icon">S</div>
        <div>
          <h2>StudyMate<span> AI</span></h2>
          <small>STUDY SMARTER</small>
        </div>
      </div>

      <div class="nav-label">MENU</div>

      <nav class="navigation">
        <a href="#dashboard" class="nav-link active">
          <span>⌂</span> Dashboard
        </a>
        <a href="#tasks" class="nav-link">
          <span>▤</span> My Tasks
        </a>
        <a href="#planner" class="nav-link">
          <span>▦</span> Study Planner
        </a>
        <a href="#assistant" class="nav-link">
          <span>✧</span> AI Assistant
        </a>
        <a href="#progress" class="nav-link">
          <span>▥</span> Progress
        </a>
      </nav>

      <div class="sidebar-bottom">
        <div class="upgrade-card">
          <div class="upgrade-icon">✦</div>
          <h3>Study smarter with AI</h3>
          <p>Your personal learning companion is coming soon.</p>
        </div>

        <div class="profile">
          <div class="avatar">S</div>
          <div>
            <strong>Student</strong>
            <small>My workspace</small>
          </div>
        </div>
      </div>
    </aside>

    <main class="main-content">

      <header class="topbar">
        <div>
          <p class="breadcrumb">Workspace / Dashboard</p>
        </div>

        <div class="topbar-right">
          <span class="today-label" id="today-date"></span>
          <div class="notification">♧</div>
        </div>
      </header>

      <section class="welcome-section">
        <div>
          <span class="welcome-tag">YOUR ACADEMIC WORKSPACE</span>
          <h1>Welcome back, Student! 👋</h1>
          <p>Let's make today productive. Every small step counts.</p>
        </div>

        <button class="primary-button" id="add-task-btn">
          + Add new task
        </button>
      </section>

      <section class="stats-grid">

        <article class="stat-card">
          <div class="stat-top">
            <span>Total assignments</span>
            <span class="stat-icon purple">▤</span>
          </div>
          <h2 id="total-tasks">0</h2>
          <p>All your academic tasks</p>
        </article>

        <article class="stat-card">
          <div class="stat-top">
            <span>Pending tasks</span>
            <span class="stat-icon orange">◷</span>
          </div>
          <h2 id="pending-tasks">0</h2>
          <p>Waiting for your attention</p>
        </article>

        <article class="stat-card">
          <div class="stat-top">
            <span>Completed tasks</span>
            <span class="stat-icon green">✓</span>
          </div>
          <h2 id="completed-tasks">0</h2>
          <p>Great work! Keep going</p>
        </article>

        <article class="stat-card">
          <div class="stat-top">
            <span>Overall progress</span>
            <span class="stat-icon blue">↗</span>
          </div>
          <h2 id="progress-percentage">0%</h2>
          <div class="mini-progress">
            <div id="progress-bar"></div>
          </div>
        </article>

      </section>

      <section class="dashboard-grid">

        <article class="panel tasks-panel">
          <div class="panel-heading">
            <div>
              <h2>Upcoming assignments</h2>
              <p>Keep track of your academic responsibilities.</p>
            </div>
            <a href="#tasks" class="view-link">View all →</a>
          </div>

          <div id="task-list"></div>
        </article>

        <article class="panel schedule-panel">
          <div class="panel-heading">
            <div>
              <h2>Today's focus</h2>
              <p>Your daily study priorities.</p>
            </div>
            <span class="calendar-icon">▦</span>
          </div>

          <div class="study-session">
            <div class="session-color purple-bg"></div>
            <div>
              <h4>Mathematics</h4>
              <p>Practice exercises</p>
              <small>09:00 AM – 10:00 AM</small>
            </div>
          </div>

          <div class="study-session">
            <div class="session-color blue-bg"></div>
            <div>
              <h4>Programming</h4>
              <p>JavaScript practice</p>
              <small>11:00 AM – 12:00 PM</small>
            </div>
          </div>

          <div class="study-session">
            <div class="session-color orange-bg"></div>
            <div>
              <h4>Biology</h4>
              <p>Review class notes</p>
              <small>02:00 PM – 03:00 PM</small>
            </div>
          </div>
        </article>

      </section>

      <section class="bottom-section">
        <div class="ai-banner">
          <div class="ai-symbol">✧</div>
          <div>
            <span>COMING SOON</span>
            <h2>Meet your AI Study Assistant</h2>
            <p>Get personalized study plans, learning tips and academic support.</p>
          </div>
          <button class="secondary-button" disabled>Coming soon</button>
        </div>
      </section>

      <div id="task-form-container"></div>

      <footer>
        <p>© 2026 StudyMate AI · Designed for smarter learning.</p>
      </footer>

    </main>
  </div>
`

// 7. Display current date
document.querySelector('#today-date').textContent =
  new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  })

// 8. Add task form
document.querySelector('#add-task-btn').addEventListener('click', () => {
  const container = document.querySelector('#task-form-container')

  container.innerHTML = `
    <div class="form-overlay">
      <form id="new-task-form" class="task-form">
        <div class="panel-heading">
          <div>
            <h2>Create a new task</h2>
            <p>Add an academic responsibility.</p>
          </div>
          <button type="button" id="close-form" class="close-button">×</button>
        </div>

        <label for="task-title">Task title</label>
        <input id="task-title" name="title" required
          placeholder="e.g. Complete research project">

        <label for="task-subject">Subject</label>
        <input id="task-subject" name="subject" required
          placeholder="e.g. Mathematics">

        <label for="task-date">Due date</label>
        <input id="task-date" name="dueDate" type="date" required>

        <label for="task-priority">Priority</label>
        <select id="task-priority" name="priority">
          <option>Low</option>
          <option selected>Medium</option>
          <option>High</option>
        </select>

        <button type="submit" class="primary-button form-submit">
          Save task
        </button>
      </form>
    </div>
  `

  document.querySelector('#close-form').addEventListener('click', () => {
    container.innerHTML = ''
  })

  document.querySelector('#new-task-form').addEventListener('submit', event => {
    event.preventDefault()

    const formData = new FormData(event.target)

    const newTask = {
      id: Date.now(),
      title: formData.get('title').trim(),
      subject: formData.get('subject').trim(),
      dueDate: formData.get('dueDate'),
      priority: formData.get('priority'),
      completed: false
    }

    if (!newTask.title || !newTask.subject || !newTask.dueDate) {
      return
    }

    tasks = [...tasks, newTask]
    saveTasks()
    renderTasks()
    renderStats()

    container.innerHTML = ''
  })
})

// 9. Complete tasks using event delegation
document.querySelector('#task-list').addEventListener('click', event => {
  const button = event.target.closest('[data-complete]')

  if (!button) return

  const taskId = Number(button.dataset.complete)

  tasks = tasks.map(task =>
    task.id === taskId
      ? { ...task, completed: true }
      : task
  )

  saveTasks()
  renderTasks()
  renderStats()
})

// 10. Initialize dashboard
renderTasks()
renderStats()

console.log('StudyMate AI dashboard initialized successfully!')
