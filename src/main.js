
import './style.css'

import {
  getAllTasks,
  addTask,
  completeTask,
  updateTask,
  deleteTask
} from './modules/tasks.js'

import {
  getAllSessions,
  addSession,
  updateSession,
  deleteSession
} from './modules/sessions.js'


// =====================================================
// 1. UTILITY FUNCTIONS
// =====================================================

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


// =====================================================
// 2. CUSTOM APPLICATION DIALOG
// =====================================================

function showAppDialog(title, message) {
  const dialog = document.createElement('dialog')
  dialog.className = 'delete-dialog'

  dialog.innerHTML = `
    <div class="delete-dialog-content">
      <div class="delete-icon">
        <span>ℹ</span>
      </div>

      <h2>${escapeHTML(title)}</h2>

      <p>${escapeHTML(message)}</p>

      <div class="delete-dialog-actions">
        <button
          type="button"
          class="confirm-delete-btn"
          data-dialog-action="close"
        >
          Got it
        </button>
      </div>
    </div>
  `

  document.body.appendChild(dialog)
  dialog.showModal()

  dialog.querySelector('[data-dialog-action="close"]').focus()

  dialog.querySelector('[data-dialog-action="close"]')
    .addEventListener('click', () => {
      dialog.close()
    })

  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      dialog.close()
    }
  })

  dialog.addEventListener('close', () => {
    dialog.remove()
  }, { once: true })
}


// =====================================================
// 3. RENDER TASKS
// =====================================================

function renderTasks() {
  const tasks = getAllTasks()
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

      <button
        class="delete-task-btn"
        data-delete="${task.id}"
        aria-label="Delete ${escapeHTML(task.title)}"
      >
        Delete
      </button>

      <button
        class="edit-task-btn"
        data-edit="${task.id}"
        aria-label="Edit ${escapeHTML(task.title)}"
      >
        Edit
      </button>
    </div>
  `).join('')
}


// =====================================================
// RENDER ALL TASKS ON THE MY TASKS PAGE
// =====================================================

let currentTaskFilter = 'all'

function renderAllTasks() {
  const tasks = getAllTasks()
  const taskList = document.querySelector('#all-tasks-list')

  if (!taskList) return

  const filteredTasks = tasks.filter(task => {
    if (currentTaskFilter === 'pending') {
      return !task.completed
    }

    if (currentTaskFilter === 'completed') {
      return task.completed
    }

    return true
  })

  if (filteredTasks.length === 0) {
    taskList.innerHTML = `
      <div class="empty-state">
        <span>📚</span>
        <p>No tasks found in this category.</p>
      </div>
    `
    return
  }

  taskList.innerHTML = filteredTasks.map(task => `
    <div class="task-item ${task.completed ? 'completed-task' : ''}">
      <button
        class="task-check ${task.completed ? 'checked' : ''}"
        data-complete="${task.id}"
        aria-label="Toggle completion for ${escapeHTML(task.title)}"
      >
        ${task.completed ? '✓' : ''}
      </button>

      <div class="task-info">
        <h4>${escapeHTML(task.title)}</h4>
        <p>${escapeHTML(task.subject)} · ${formatDate(task.dueDate)}</p>
      </div>

      <span class="priority ${task.priority.toLowerCase()}">
        ${escapeHTML(task.priority)}
      </span>

      <button
        class="delete-task-btn"
        data-delete="${task.id}"
        aria-label="Delete ${escapeHTML(task.title)}"
      >
        Delete
      </button>

      <button
        class="edit-task-btn"
        data-edit="${task.id}"
        aria-label="Edit ${escapeHTML(task.title)}"
      >
        Edit
      </button>
    </div>
  `).join('')
}



// =====================================================
// 4. RENDER DASHBOARD STATISTICS
// =====================================================

function renderStats() {
  const tasks = getAllTasks()

  const total = tasks.length
  const completed = tasks.filter(task => task.completed).length
  const pending = total - completed

  const percentage = total
    ? Math.round((completed / total) * 100)
    : 0

  document.querySelector('#total-tasks').textContent = total
  document.querySelector('#pending-tasks').textContent = pending
  document.querySelector('#completed-tasks').textContent = completed
  document.querySelector('#progress-percentage').textContent = `${percentage}%`
  document.querySelector('#progress-bar').style.width = `${percentage}%`
}


// =====================================================
// 5. MAIN APPLICATION LAYOUT
// =====================================================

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
          <p class="breadcrumb" id="breadcrumb">
            Workspace / Dashboard
          </p>
        </div>

        <div class="topbar-right">
          <span class="today-label" id="today-date"></span>
          <div class="notification">♧</div>
        </div>
      </header>


      <!-- DASHBOARD VIEW -->

      <div id="dashboard-view">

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
            <button class="secondary-button" disabled>
              Coming soon
            </button>
          </div>
        </section>

      </div>


      <!-- STUDY PLANNER VIEW -->

      <div id="planner-view" class="page-view" hidden>

        <section class="welcome-section">
          <div>
            <span class="welcome-tag">YOUR STUDY SCHEDULE</span>
            <h1>Study Planner 📅</h1>
            <p>Organize your study sessions and make every hour count.</p>
          </div>

          <button class="primary-button" id="add-session-btn">
            + Add study session
          </button>
        </section>

        <section class="panel">
          <div class="panel-heading">
            <div>
              <h2>Weekly schedule</h2>
              <p>Plan your academic activities throughout the week.</p>
            </div>
          </div>

          <div id="weekly-planner"></div>
        </section>

        <div id="session-form-container"></div>

      </div>


      <div id="tasks-view" class="page-view" hidden>

        <section class="welcome-section">
          <div>
            <span class="welcome-tag">YOUR ASSIGNMENTS</span>
            <h1>My Tasks 📝</h1>
            <p>Manage your assignments and keep track of your deadlines.</p>
          </div>

          <button class="primary-button" id="add-task-page-btn">
            + Add new task
          </button>
        </section>

        <section class="panel">

          <div class="panel-heading">
            <div>
              <h2>All assignments</h2>
              <p>View and organize all your academic responsibilities.</p>
            </div>
          </div>

          <div class="task-filters">
            <button class="task-filter active" data-filter="all">
              All
            </button>

            <button class="task-filter" data-filter="pending">
              Pending
            </button>

            <button class="task-filter" data-filter="completed">
              Completed
            </button>
          </div>

          <div id="all-tasks-list"></div>

        </section>

      </div>



      <div id="task-form-container"></div>

      <footer>
        <p>© 2026 StudyMate AI · Designed for smarter learning.</p>
      </footer>

    </main>

  </div>
`


// =====================================================
// 6. DISPLAY CURRENT DATE
// =====================================================

document.querySelector('#today-date').textContent =
  new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  })


// =====================================================
// 7. REUSABLE TASK FORM
// =====================================================

function openTaskForm(taskToEdit = null) {
  const container = document.querySelector('#task-form-container')
  const isEditing = taskToEdit !== null

  container.innerHTML = `
    <div class="form-overlay">
      <form id="new-task-form" class="task-form">

        <div class="panel-heading">
          <div>
            <h2>${isEditing ? 'Edit assignment' : 'Create a new task'}</h2>
            <p>${isEditing ? 'Update your academic responsibility.' : 'Add an academic responsibility.'}</p>
          </div>
          <button type="button" id="close-form" class="close-button">×</button>
        </div>

        <label for="task-title">Task title</label>
        <input
          id="task-title"
          name="title"
          required
          placeholder="e.g. Complete research project"
          value="${isEditing ? escapeHTML(taskToEdit.title) : ''}"
        >

        <label for="task-subject">Subject</label>
        <input
          id="task-subject"
          name="subject"
          required
          placeholder="e.g. Mathematics"
          value="${isEditing ? escapeHTML(taskToEdit.subject) : ''}"
        >

        <label for="task-date">Due date</label>
        <input
          id="task-date"
          name="dueDate"
          type="date"
          required
          value="${isEditing ? taskToEdit.dueDate : ''}"
        >

        <label for="task-priority">Priority</label>
        <select id="task-priority" name="priority">
          <option value="Low" ${isEditing && taskToEdit.priority === 'Low' ? 'selected' : ''}>Low</option>
          <option value="Medium" ${!isEditing || taskToEdit.priority === 'Medium' ? 'selected' : ''}>Medium</option>
          <option value="High" ${isEditing && taskToEdit.priority === 'High' ? 'selected' : ''}>High</option>
        </select>

        <button type="submit" class="primary-button form-submit">
          ${isEditing ? 'Save changes' : 'Save task'}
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

    const title = formData.get('title').trim()
    const subject = formData.get('subject').trim()
    const dueDate = formData.get('dueDate')
    const priority = formData.get('priority')

    if (!title || !subject || !dueDate) return

    const taskData = {
      title,
      subject,
      dueDate,
      priority
    }

    if (isEditing) {
      updateTask(taskToEdit.id, taskData)
    } else {
      addTask(taskData)
    }

    renderTasks()
    renderStats()
    renderAllTasks()

    container.innerHTML = ''
  })
}

document.querySelector('#add-task-btn').addEventListener('click', () => {
  openTaskForm()
})


// =====================================================
// 8. TASK DELETION CONFIRMATION
// =====================================================

function showDeleteConfirmation(taskId) {
  const task = getAllTasks().find(task => task.id === taskId)

  if (!task) return

  const dialog = document.createElement('dialog')
  dialog.className = 'delete-dialog'

  dialog.innerHTML = `
    <div class="delete-dialog-content">

      <div class="delete-icon">
        <span>🗑</span>
      </div>

      <h2>Delete assignment?</h2>

      <p>
        Are you sure you want to delete
        <strong>${escapeHTML(task.title)}</strong>?
        This action cannot be undone.
      </p>

      <div class="delete-dialog-actions">

        <button
          type="button"
          class="cancel-delete-btn"
          data-dialog-action="cancel"
        >
          Cancel
        </button>

        <button
          type="button"
          class="confirm-delete-btn"
          data-dialog-action="confirm"
        >
          Delete task
        </button>

      </div>
    </div>
  `

  document.body.appendChild(dialog)
  dialog.showModal()

  dialog.querySelector('[data-dialog-action="cancel"]').focus()

  dialog.querySelector('[data-dialog-action="cancel"]')
    .addEventListener('click', () => {
      dialog.close()
    })

  dialog.querySelector('[data-dialog-action="confirm"]')
    .addEventListener('click', event => {
      event.currentTarget.disabled = true

      deleteTask(taskId)
      renderTasks()
      renderStats()
      renderAllTasks()

      dialog.close()
    })

  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      dialog.close()
    }
  })

  dialog.addEventListener('close', () => {
    dialog.remove()
  }, { once: true })
}


// =====================================================
// 9. TASK EVENT DELEGATION
// =====================================================

document.querySelector('#task-list').addEventListener('click', event => {

  const completeButton = event.target.closest('[data-complete]')
  const deleteButton = event.target.closest('[data-delete]')
  const editButton = event.target.closest('[data-edit]')

  if (completeButton) {
    const taskId = Number(completeButton.dataset.complete)

    completeTask(taskId)

    renderTasks()
    renderStats()
    return
  }

  if (deleteButton) {
    const taskId = Number(deleteButton.dataset.delete)

    showDeleteConfirmation(taskId)
    return
  }

  if (editButton) {
    const taskId = Number(editButton.dataset.edit)

    const task = getAllTasks().find(task => task.id === taskId)

    if (task) {
      openTaskForm(task)
    }
  }

})


// =====================================================
// 10. RENDER WEEKLY STUDY PLANNER
// =====================================================

function renderWeeklyPlanner() {
  const planner = document.querySelector('#weekly-planner')

  const sessions = [...getAllSessions()].sort((a, b) => {
    return a.date.localeCompare(b.date) ||
      a.startTime.localeCompare(b.startTime)
  })

  if (sessions.length === 0) {
    planner.innerHTML = `
      <div class="empty-state">
        <span>📅</span>
        <p>No study sessions scheduled yet.</p>
        <p>Add your first session to start planning.</p>
      </div>
    `
    return
  }

  planner.innerHTML = sessions.map(session => `
    <div class="study-session">

      <div class="session-color purple-bg"></div>

      <div class="session-info">
        <h4>${escapeHTML(session.subject)}</h4>
        <p>${escapeHTML(session.topic)}</p>
        <small>
          ${formatDate(session.date)}
          · ${escapeHTML(session.startTime)}
          – ${escapeHTML(session.endTime)}
        </small>
      </div>

      <div class="session-actions">
        <button
          type="button"
          class="edit-session-btn"
          data-edit-session="${session.id}"
        >
          Edit
        </button>

        <button
          type="button"
          class="delete-session-btn"
          data-delete-session="${session.id}"
        >
          Delete
        </button>
      </div>

    </div>
  `).join('')
}


// =====================================================
// 11. STUDY SESSION FORM
// =====================================================

function openSessionForm(sessionToEdit = null) {
  const container = document.querySelector('#session-form-container')
  const isEditing = sessionToEdit !== null

  container.innerHTML = `
    <div class="form-overlay">

      <form id="session-form" class="task-form">

        <div class="panel-heading">
          <div>
            <h2>${isEditing ? 'Edit study session' : 'Create study session'}</h2>
            <p>${isEditing ? 'Update your study schedule.' : 'Schedule your next study activity.'}</p>
          </div>

          <button
            type="button"
            id="close-session-form"
            class="close-button"
          >
            ×
          </button>
        </div>

        <label for="session-subject">Subject</label>
        <input
          id="session-subject"
          name="subject"
          required
          placeholder="e.g. Mathematics"
          value="${isEditing ? escapeHTML(sessionToEdit.subject) : ''}"
        >

        <label for="session-topic">Study topic</label>
        <input
          id="session-topic"
          name="topic"
          required
          placeholder="e.g. Algebra exercises"
          value="${isEditing ? escapeHTML(sessionToEdit.topic) : ''}"
        >

        <label for="session-date">Date</label>
        <input
          id="session-date"
          name="date"
          type="date"
          required
          value="${isEditing ? sessionToEdit.date : ''}"
        >

        <label for="session-start">Start time</label>
        <input
          id="session-start"
          name="startTime"
          type="time"
          required
          value="${isEditing ? sessionToEdit.startTime : ''}"
        >

        <label for="session-end">End time</label>
        <input
          id="session-end"
          name="endTime"
          type="time"
          required
          value="${isEditing ? sessionToEdit.endTime : ''}"
        >

        <button type="submit" class="primary-button form-submit">
          ${isEditing ? 'Save changes' : 'Save session'}
        </button>

      </form>
    </div>
  `

  document.querySelector('#close-session-form')
    .addEventListener('click', () => {
      container.innerHTML = ''
    })

  document.querySelector('#session-form')
    .addEventListener('submit', event => {

      event.preventDefault()

      const formData = new FormData(event.target)

      const subject = formData.get('subject').trim()
      const topic = formData.get('topic').trim()
      const date = formData.get('date')
      const startTime = formData.get('startTime')
      const endTime = formData.get('endTime')

      if (!subject || !topic || !date || !startTime || !endTime) {
        return
      }

      if (endTime <= startTime) {
        showAppDialog(
          'Invalid study session',
          'The end time must be later than the start time.'
        )
        return
      }

      const sessionData = {
        subject,
        topic,
        date,
        startTime,
        endTime
      }

      if (isEditing) {
        updateSession(sessionToEdit.id, sessionData)
      } else {
        addSession(sessionData)
      }

      renderWeeklyPlanner()
      container.innerHTML = ''
    })
}


// Open the study session form
document.querySelector('#add-session-btn')
  .addEventListener('click', () => {
    openSessionForm()
  })


// =====================================================
// 12. STUDY SESSION EVENT DELEGATION
// =====================================================

document.querySelector('#weekly-planner')
  .addEventListener('click', event => {

    const editButton = event.target.closest('[data-edit-session]')
    const deleteButton = event.target.closest('[data-delete-session]')

    if (editButton) {
      const sessionId = Number(editButton.dataset.editSession)

      const session = getAllSessions().find(
        session => session.id === sessionId
      )

      if (session) {
        openSessionForm(session)
      }

      return
    }

    if (deleteButton) {
      const sessionId = Number(deleteButton.dataset.deleteSession)

      const session = getAllSessions().find(
        session => session.id === sessionId
      )

      if (!session) return

      showSessionDeleteConfirmation(sessionId, session.subject)
    }

  })


// =====================================================
// 13. STUDY SESSION DELETE CONFIRMATION
// =====================================================

function showSessionDeleteConfirmation(sessionId, subject) {
  const dialog = document.createElement('dialog')
  dialog.className = 'delete-dialog'

  dialog.innerHTML = `
    <div class="delete-dialog-content">

      <div class="delete-icon">
        <span>🗑</span>
      </div>

      <h2>Delete study session?</h2>

      <p>
        Are you sure you want to delete the study session
        for <strong>${escapeHTML(subject)}</strong>?
      </p>

      <div class="delete-dialog-actions">

        <button
          type="button"
          class="cancel-delete-btn"
          data-dialog-action="cancel"
        >
          Cancel
        </button>

        <button
          type="button"
          class="confirm-delete-btn"
          data-dialog-action="confirm"
        >
          Delete session
        </button>

      </div>
    </div>
  `

  document.body.appendChild(dialog)
  dialog.showModal()

  dialog.querySelector('[data-dialog-action="cancel"]').focus()

  dialog.querySelector('[data-dialog-action="cancel"]')
    .addEventListener('click', () => {
      dialog.close()
    })

  dialog.querySelector('[data-dialog-action="confirm"]')
    .addEventListener('click', event => {
      event.currentTarget.disabled = true

      deleteSession(sessionId)
      renderWeeklyPlanner()

      dialog.close()
    })

  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      dialog.close()
    }
  })

  dialog.addEventListener('close', () => {
    dialog.remove()
  }, { once: true })
}



// =====================================================
// 14. SPA NAVIGATION
// =====================================================

const dashboardView = document.querySelector('#dashboard-view')
const plannerView = document.querySelector('#planner-view')
const tasksView = document.querySelector('#tasks-view')

const navigationLinks = document.querySelectorAll('.nav-link')

function navigateToView() {
  const currentView = window.location.hash || '#dashboard'

  dashboardView.hidden = true
  plannerView.hidden = true
  tasksView.hidden = true

  navigationLinks.forEach(link => {
    link.classList.remove('active')
  })

  if (currentView === '#planner') {
    plannerView.hidden = false
  } else if (currentView === '#tasks') {
    tasksView.hidden = false
    renderAllTasks()
  } else {
    dashboardView.hidden = false
  }

  const activeLink = document.querySelector(
    `.nav-link[href="${currentView}"]`
  )

  if (activeLink) {
    activeLink.classList.add('active')
  }

  const breadcrumb = document.querySelector('#breadcrumb')

  const pageNames = {
    '#dashboard': 'Dashboard',
    '#tasks': 'My Tasks',
    '#planner': 'Study Planner',
    '#assistant': 'AI Assistant',
    '#progress': 'Progress'
  }

  breadcrumb.textContent = `Workspace / ${pageNames[currentView] || 'Dashboard'}`
}

window.addEventListener('hashchange', navigateToView)



// =====================================================
// 15. MY TASKS PAGE INTERACTIONS
// =====================================================

// Filter buttons
document.querySelector('.task-filters').addEventListener('click', event => {
  const filterButton = event.target.closest('[data-filter]')

  if (!filterButton) return

  currentTaskFilter = filterButton.dataset.filter

  document.querySelectorAll('.task-filter').forEach(button => {
    button.classList.remove('active')
  })

  filterButton.classList.add('active')

  renderAllTasks()
})

// Open the existing task form
document.querySelector('#add-task-page-btn').addEventListener('click', () => {
  openTaskForm()
})

// Handle task actions on the My Tasks page
document.querySelector('#all-tasks-list').addEventListener('click', event => {
  const completeButton = event.target.closest('[data-complete]')
  const deleteButton = event.target.closest('[data-delete]')
  const editButton = event.target.closest('[data-edit]')

  if (completeButton) {
    const taskId = Number(completeButton.dataset.complete)

    const task = getAllTasks().find(task => task.id === taskId)

    if (task) {
      if (task.completed) {
        updateTask(taskId, { completed: false })
      } else {
        completeTask(taskId)
      }

      renderAllTasks()
      renderTasks()
      renderStats()
    }
  }

  if (deleteButton) {
    const taskId = Number(deleteButton.dataset.delete)

    showDeleteConfirmation(taskId)
  }

  if (editButton) {
    const taskId = Number(editButton.dataset.edit)

    const task = getAllTasks().find(task => task.id === taskId)

    if (task) {
      openTaskForm(task)
    }
  }
})


// =====================================================
// 16. INITIALIZE APPLICATION
// =====================================================

renderTasks()
renderStats()
renderWeeklyPlanner()
navigateToView()

console.log('StudyMate AI dashboard initialized successfully!')
