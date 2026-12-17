import './style.css'
import { marked } from 'marked'
import DOMPurify from 'dompurify'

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

function getMonday(date) {
  const monday = new Date(date)
  const day = monday.getDay()

  monday.setDate(monday.getDate() - (day === 0 ? 6 : day - 1))
  monday.setHours(0, 0, 0, 0)

  return monday
}

function toISODate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function formatCalendarDate(date) {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  })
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
// 3. RENDER DASHBOARD TASKS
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
// 4. RENDER ALL TASKS ON THE MY TASKS PAGE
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
// 5. RENDER DASHBOARD STATISTICS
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
// 6. RENDER ACADEMIC PROGRESS
// =====================================================

function renderProgress() {
  const tasks = getAllTasks()
  const sessions = getAllSessions()

  const totalTasks = tasks.length
  const completedTasks = tasks.filter(task => task.completed).length
  const pendingTasks = totalTasks - completedTasks

  const completionPercentage = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0

  // Calculate total study time in minutes
  const totalMinutes = sessions.reduce((total, session) => {
    const [startHours, startMinutes] = session.startTime.split(':').map(Number)
    const [endHours, endMinutes] = session.endTime.split(':').map(Number)

    const start = startHours * 60 + startMinutes
    const end = endHours * 60 + endMinutes

    return total + Math.max(0, end - start)
  }, 0)

  const totalHours = Math.floor(totalMinutes / 60)
  const remainingMinutes = totalMinutes % 60

  // Group tasks by subject
  const subjects = {}

  tasks.forEach(task => {
    const subject = task.subject.trim() || 'Other'

    if (!subjects[subject]) {
      subjects[subject] = {
        total: 0,
        completed: 0
      }
    }

    subjects[subject].total++

    if (task.completed) {
      subjects[subject].completed++
    }
  })

  const subjectEntries = Object.entries(subjects)
    .sort((a, b) => a[0].localeCompare(b[0]))

  const subjectContainer = document.querySelector('#subject-progress-list')

  if (subjectEntries.length === 0) {
    subjectContainer.innerHTML = `
      <div class="empty-state">
        <span>📚</span>
        <p>Add assignments to see your subject progress.</p>
      </div>
    `
  } else {
    subjectContainer.innerHTML = subjectEntries.map(([subject, data]) => {
      const percentage = Math.round(
        (data.completed / data.total) * 100
      )

      return `
        <div class="progress-subject-row">

          <div class="progress-subject-info">
            <strong>${escapeHTML(subject)}</strong>
            <span>${data.completed} of ${data.total} completed</span>
          </div>

          <div class="progress-subject-bar">
            <div style="width: ${percentage}%"></div>
          </div>

          <span class="progress-subject-percentage">
            ${percentage}%
          </span>

        </div>
      `
    }).join('')
  }

  // Update summary cards
  document.querySelector('#progress-total-tasks').textContent = totalTasks
  document.querySelector('#progress-completed-tasks').textContent = completedTasks
  document.querySelector('#progress-pending-tasks').textContent = pendingTasks
  document.querySelector('#progress-completion-rate').textContent =
    `${completionPercentage}%`

  document.querySelector('#progress-study-sessions').textContent =
    sessions.length

  document.querySelector('#progress-study-hours').textContent =
    `${totalHours}h ${remainingMinutes}m`

  // Update overall progress bar
  document.querySelector('#progress-overall-bar').style.width =
    `${completionPercentage}%`

  document.querySelector('#progress-overall-label').textContent =
    `${completionPercentage}% completed`
}


// =====================================================
// 7. MAIN APPLICATION LAYOUT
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
          <p>Your personal learning companion is here!.</p>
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

  <div id="today-sessions"></div>

</article>


        </section>


        <section class="bottom-section">
          <div class="ai-banner">
            <div class="ai-symbol">✧</div>
            <div>
              <h2>Meet your AI Study Assistant</h2>
              <p>Get personalized study plans, learning tips and academic support.</p>
            </div>
            <button class="secondary-button"> <a href="#assistant">
              AI Assistant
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


      <!-- MY TASKS VIEW -->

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
            <button class="task-filter active" data-filter="all">All</button>
            <button class="task-filter" data-filter="pending">Pending</button>
            <button class="task-filter" data-filter="completed">Completed</button>
          </div>

          <div id="all-tasks-list"></div>

        </section>

      </div>


      <!-- PROGRESS VIEW -->

      <div id="progress-view" class="page-view" hidden>

        <section class="welcome-section">
          <div>
            <span class="welcome-tag">YOUR ACADEMIC PERFORMANCE</span>
            <h1>My Progress 📊</h1>
            <p>Track your achievements and see how far you've come.</p>
          </div>
        </section>


        <section class="progress-summary-grid">

          <article class="stat-card">
            <div class="stat-top">
              <span>Total assignments</span>
              <span class="stat-icon purple">▤</span>
            </div>
            <h2 id="progress-total-tasks">0</h2>
            <p>All your academic tasks</p>
          </article>

          <article class="stat-card">
            <div class="stat-top">
              <span>Completed</span>
              <span class="stat-icon green">✓</span>
            </div>
            <h2 id="progress-completed-tasks">0</h2>
            <p>Successfully completed</p>
          </article>

          <article class="stat-card">
            <div class="stat-top">
              <span>Pending</span>
              <span class="stat-icon orange">◷</span>
            </div>
            <h2 id="progress-pending-tasks">0</h2>
            <p>Still to be completed</p>
          </article>

          <article class="stat-card">
            <div class="stat-top">
              <span>Completion rate</span>
              <span class="stat-icon blue">↗</span>
            </div>
            <h2 id="progress-completion-rate">0%</h2>
            <p>Your overall task progress</p>
          </article>

        </section>


        <section class="panel progress-overview-panel">

          <div class="panel-heading">
            <div>
              <h2>Overall completion</h2>
              <p>Your completed assignments compared with all tasks.</p>
            </div>
          </div>

          <div class="progress-overall-info">
            <strong id="progress-overall-label">0% completed</strong>
            <span>Academic progress</span>
          </div>

          <div class="progress-overall-track">
            <div id="progress-overall-bar"></div>
          </div>

        </section>


        <section class="progress-detail-grid">

          <article class="panel">

            <div class="panel-heading">
              <div>
                <h2>Progress by subject</h2>
                <p>See how many assignments you've completed in each subject.</p>
              </div>
            </div>

            <div id="subject-progress-list"></div>

          </article>


          <article class="panel study-time-panel">

            <div class="panel-heading">
              <div>
                <h2>Study activity</h2>
                <p>Your scheduled study sessions.</p>
              </div>
            </div>

            <div class="study-time-stat">
              <span class="study-time-icon">📅</span>
              <div>
                <h3 id="progress-study-sessions">0</h3>
                <p>Total study sessions</p>
              </div>
            </div>

            <div class="study-time-stat">
              <span class="study-time-icon">⏱️</span>
              <div>
                <h3 id="progress-study-hours">0h 0m</h3>
                <p>Total scheduled study time</p>
              </div>
            </div>

          </article>

        </section>

      </div>

      <!-- AI ASSISTANT VIEW -->

<div id="assistant-view" class="page-view" hidden>

  <section class="welcome-section">
    <div>
      <span class="welcome-tag">YOUR PERSONAL LEARNING COMPANION</span>
      <h1>AI Study Assistant ✨</h1>
      <p>Ask questions, understand difficult topics, and improve your learning.</p>
    </div>
  </section>

  <section class="panel assistant-panel">

    <div class="panel-heading assistant-heading">
      <div>
        <h2>Chat with StudyMate AI</h2>
        <p>Your academic assistant is ready to help.</p>
      </div>

      <div class="assistant-status">
        <span class="assistant-status-dot"></span>
        Online
      </div>
    </div>

    <div id="assistant-chat-messages" class="assistant-chat-messages">

      <div class="assistant-welcome-message">
        <div class="assistant-welcome-icon">✧</div>
        <h3>Hello! How can I help you today?</h3>
        <p>
          Ask me to explain a concept, solve a learning problem,
          or suggest a study strategy.
        </p>
      </div>

    </div>

    <form id="assistant-chat-form" class="assistant-chat-form">

      <label for="assistant-message" class="sr-only">
        Your message
      </label>

      <textarea
        id="assistant-message"
        placeholder="Ask StudyMate AI anything..."
        maxlength="5000"
        required
      ></textarea>

      <button type="submit" id="assistant-send-btn" class="primary-button">
        Send
      </button>

    </form>

    <p class="assistant-disclaimer">
      StudyMate AI can make mistakes. Always verify important academic information.
    </p>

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
// 8. DISPLAY CURRENT DATE
// =====================================================

document.querySelector('#today-date').textContent =
  new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  })


// =====================================================
// 9. REUSABLE TASK FORM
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
    renderProgress()

    container.innerHTML = ''
  })
}

document.querySelector('#add-task-btn').addEventListener('click', () => {
  openTaskForm()
})



// =====================================================
// 10. TASK DELETION CONFIRMATION
// =====================================================

function showDeleteConfirmation(taskId) {
  const task = getAllTasks().find(task => task.id === taskId)

  if (!task) return

  // Create the confirmation dialog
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

  // Add dialog to the document
  document.body.appendChild(dialog)

  // Get dialog buttons
  const cancelButton = dialog.querySelector(
    '[data-dialog-action="cancel"]'
  )

  const confirmButton = dialog.querySelector(
    '[data-dialog-action="confirm"]'
  )

  // Close and remove dialog when finished
  dialog.addEventListener('close', () => {
    dialog.remove()
  }, { once: true })

  // Cancel deletion
  cancelButton.addEventListener('click', () => {
    dialog.close()
  })

  // Confirm deletion
  confirmButton.addEventListener('click', () => {
    // Prevent multiple clicks
    confirmButton.disabled = true
    cancelButton.disabled = true

    // Delete task and update every relevant view
    deleteTask(taskId)

    renderTasks()
    renderStats()
    renderAllTasks()
    renderProgress()

    // Close confirmation dialog
    dialog.close()
  })

  // Close dialog when clicking outside its content
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      dialog.close()
    }
  })

  // Display dialog
  dialog.showModal()

  // Focus Cancel button
  cancelButton.focus()
}



// =====================================================
// 11. TASK EVENT DELEGATION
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
    renderProgress()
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
// 12. RENDER WEEKLY STUDY PLANNER
// =====================================================

let currentPlannerWeek = getMonday(new Date())

function renderWeeklyPlanner() {
  const planner = document.querySelector('#weekly-planner')

  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(currentPlannerWeek)

    date.setDate(date.getDate() + index)

    return date
  })

  const sessions = getAllSessions()

  const weekStart = weekDays[0]
  const weekEnd = weekDays[6]

  const weekRange = `${formatCalendarDate(weekStart)} – ${formatCalendarDate(weekEnd)}, ${weekEnd.getFullYear()}`

  const today = toISODate(new Date())

  planner.innerHTML = `
    <div class="calendar-navigation">

      <button type="button" data-week-nav="previous" aria-label="Previous week">
        ←
      </button>

      <h3>${weekRange}</h3>

      <button type="button" data-week-nav="next" aria-label="Next week">
        →
      </button>

      <button type="button" class="today-button" data-week-nav="today">
        Today
      </button>

    </div>

    <div class="weekly-calendar">

      ${weekDays.map(date => {
        const dateString = toISODate(date)

        const daySessions = sessions
          .filter(session => session.date === dateString)
          .sort((a, b) => a.startTime.localeCompare(b.startTime))

        const isToday = dateString === today

        return `
          <div class="calendar-day ${isToday ? 'current-day' : ''}">

            <div class="calendar-day-header">
              <span>
                ${date.toLocaleDateString('en-US', {
                  weekday: 'short'
                })}
              </span>

              <strong>${date.getDate()}</strong>
            </div>

            <div class="calendar-day-sessions">

              ${daySessions.length === 0
                ? '<p class="no-sessions">No sessions</p>'
                : daySessions.map((session, index) => `
                    <div class="calendar-session session-color-${index % 3}">

                      <strong>${escapeHTML(session.subject)}</strong>

                      <p>${escapeHTML(session.topic)}</p>

                      <small>
                        ${escapeHTML(session.startTime)}
                        – ${escapeHTML(session.endTime)}
                      </small>

                      <div class="calendar-session-actions">

                        <button
                          type="button"
                          data-edit-session="${session.id}"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          data-delete-session="${session.id}"
                        >
                          Delete
                        </button>

                      </div>

                    </div>
                  `).join('')
              }

            </div>

          </div>
        `
      }).join('')}

    </div>
  `
}

// =====================================================
// RENDER TODAY'S STUDY SESSIONS
// =====================================================

function renderTodaySessions() {
  const container = document.querySelector('#today-sessions')

  if (!container) return

  const today = toISODate(new Date())

  const todaySessions = getAllSessions()
    .filter(session => session.date === today)
    .sort((a, b) => a.startTime.localeCompare(b.startTime))

  if (todaySessions.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No study sessions scheduled for today.</p>
      </div>
    `
    return
  }

  container.innerHTML = todaySessions.map((session, index) => `
    <div class="today-session-item">
      <div class="session-color session-color-${index % 3}"></div>

      <div>
        <h4>${escapeHTML(session.subject)}</h4>
        <p>${escapeHTML(session.topic)}</p>
        <small>
          ${escapeHTML(session.startTime)} – ${escapeHTML(session.endTime)}
        </small>
      </div>
    </div>
  `).join('')
}


// =====================================================
// 13. STUDY SESSION FORM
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
      renderTodaySessions()
      renderProgress()
      container.innerHTML = ''
    })
}


// Open the study session form
document.querySelector('#add-session-btn')
  .addEventListener('click', () => {
    openSessionForm()
  })


// =====================================================
// 14. STUDY SESSION EVENT DELEGATION
// =====================================================

document.querySelector('#weekly-planner')
  .addEventListener('click', event => {

    const weekButton = event.target.closest('[data-week-nav]')

    if (weekButton) {
      const action = weekButton.dataset.weekNav

      if (action === 'previous') {
        currentPlannerWeek.setDate(
          currentPlannerWeek.getDate() - 7
        )
      }

      if (action === 'next') {
        currentPlannerWeek.setDate(
          currentPlannerWeek.getDate() + 7
        )
      }

      if (action === 'today') {
        currentPlannerWeek = getMonday(new Date())
      }

      renderWeeklyPlanner()
      return
    }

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
// 15. STUDY SESSION DELETE CONFIRMATION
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
      renderTodaySessions()
      renderProgress()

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
// 16. SPA NAVIGATION
// =====================================================

const dashboardView = document.querySelector('#dashboard-view')
const plannerView = document.querySelector('#planner-view')
const tasksView = document.querySelector('#tasks-view')
const progressView = document.querySelector('#progress-view')
const assistantView = document.querySelector('#assistant-view')

const navigationLinks = document.querySelectorAll('.nav-link')

function navigateToView() {
  const currentView = window.location.hash || '#dashboard'

  dashboardView.hidden = true
  plannerView.hidden = true
  tasksView.hidden = true
  progressView.hidden = true
  assistantView.hidden = true

  navigationLinks.forEach(link => {
    link.classList.remove('active')
  })

  if (currentView === '#planner') {
    plannerView.hidden = false
  } else if (currentView === '#tasks') {
    tasksView.hidden = false
    renderAllTasks()
  } else if (currentView === '#progress') {
    progressView.hidden = false
    renderProgress()

  } else if (currentView === '#assistant') {
  assistantView.hidden = false
  document.querySelector('#assistant-message').focus()
  
  }else {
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

  breadcrumb.textContent =
    `Workspace / ${pageNames[currentView] || 'Dashboard'}`
}

window.addEventListener('hashchange', navigateToView)


// =====================================================
// 17. MY TASKS PAGE INTERACTIONS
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
      renderProgress()
    }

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
// 18. AI ASSISTANT CHAT
// =====================================================

const assistantChatForm = document.querySelector('#assistant-chat-form')
const assistantMessageInput = document.querySelector('#assistant-message')
const assistantSendButton = document.querySelector('#assistant-send-btn')
const assistantChatMessages = document.querySelector('#assistant-chat-messages')

// Store recent conversation messages in memory
let assistantConversation = []

// Create and display a chat message
function addAssistantMessage(message, sender, extraClass = '') {
  const messageElement = document.createElement('div')

  messageElement.className = `
    assistant-message
    assistant-message-${sender}
    ${extraClass}
  `.trim()

  const label = document.createElement('strong')
  label.className = 'assistant-message-label'
  label.textContent = sender === 'user' ? 'You' : 'StudyMate AI'

  const text = document.createElement('div')
  text.className = 'assistant-message-text'

  // Format AI responses as Markdown and sanitize the HTML
  if (sender === 'assistant' && !extraClass.includes('loading')) {
    const formattedHTML = marked.parse(message)
    text.innerHTML = DOMPurify.sanitize(formattedHTML)
  } else {
    text.textContent = message
  }

  messageElement.appendChild(label)
  messageElement.appendChild(text)

  assistantChatMessages.appendChild(messageElement)

  assistantChatMessages.scrollTop = assistantChatMessages.scrollHeight

  return messageElement
}

// Handle submitted messages
assistantChatForm.addEventListener('submit', async event => {
  event.preventDefault()

  const userMessage = assistantMessageInput.value.trim()

  if (!userMessage) return

  // Prevent multiple submissions
  if (assistantSendButton.disabled) return

  // Remove the welcome message when the conversation starts
  const welcomeMessage = assistantChatMessages.querySelector(
    '.assistant-welcome-message'
  )

  if (welcomeMessage) {
    welcomeMessage.remove()
  }

  // Display the user's message
  addAssistantMessage(userMessage, 'user')

  // Save the user's message
  assistantConversation.push({
    role: 'user',
    content: userMessage
  })

  assistantMessageInput.value = ''

  assistantSendButton.disabled = true
  assistantMessageInput.disabled = true
  assistantSendButton.textContent = 'Thinking...'

  // Display a temporary loading message
  const loadingMessage = addAssistantMessage(
    'StudyMate AI is preparing your answer...',
    'assistant',
    'assistant-message-loading'
  )

  try {


    // Keep the most recent messages while respecting
    // the backend's 5000-character limit.
    const recentMessages = assistantConversation.slice(-10)

    let recentConversation = ''
    let contextualPrompt = ''

    do {
      recentConversation = recentMessages
        .map(message => `${message.role}: ${message.content}`)
        .join('\n\n')

      contextualPrompt = `
You are StudyMate AI, a friendly and knowledgeable academic assistant.

Help students understand academic subjects, explain difficult concepts,
solve learning problems step by step, and provide useful study advice.

Keep your explanations clear, organized, and educational.
Encourage students to understand concepts rather than simply memorize answers.

Here is the recent conversation:

${recentConversation}

Respond to the latest user message while considering the conversation history.
`

      if (contextualPrompt.length <= 4500) break

      // Remove the oldest message and preserve recent context.
      recentMessages.shift()

    } while (recentMessages.length > 1)

    // Prevent oversized requests.
    if (contextualPrompt.length > 5000) {
      throw new Error('Your message is too long. Please shorten it and try again.')
    }


    // Send the message to the backend
    const response = await fetch('http://localhost:3001/api/chat', {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      },

      body: JSON.stringify({
        message: contextualPrompt
      })
    })

    const data = await response.json()

    if (!response.ok || !data.success) {
      throw new Error(
        data.error || 'The assistant could not process your request.'
      )
    }

    if (!data.reply) {
      throw new Error('The assistant returned an empty response.')
    }

    // Remove the loading message
    loadingMessage.remove()

    // Display the AI response
    addAssistantMessage(data.reply, 'assistant')

    // Save the AI response to conversation history
    assistantConversation.push({
      role: 'assistant',
      content: data.reply
    })

  } catch (error) {

    console.error('AI Assistant error:', error)

    // Remove the loading message
    loadingMessage.remove()

    // Remove the failed user message from conversation history
    assistantConversation.pop()

    addAssistantMessage(
      'Sorry, something went wrong while contacting StudyMate AI. Please check that the backend server is running and try again.',
      'assistant',
      'assistant-message-error'
    )

  } finally {

    // Restore the chat controls
    assistantSendButton.disabled = false
    assistantMessageInput.disabled = false
    assistantSendButton.textContent = 'Send'

    assistantMessageInput.focus()
  }
})


// =====================================================
// 19. INITIALIZE APPLICATION
// =====================================================

renderTasks()
renderStats()
renderWeeklyPlanner()
renderTodaySessions()
renderProgress()
navigateToView()

console.log('StudyMate AI dashboard initialized successfully!')
