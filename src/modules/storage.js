
const STORAGE_KEYS = {
  TASKS: "studymate-tasks",
  SESSIONS: "studymate-sessions"
};


export function getTasks() {
  try {
    const tasks = localStorage.getItem(STORAGE_KEYS.TASKS);
    return tasks === null ? null : JSON.parse(tasks);
  } catch (error) {
    console.error("Error retrieving tasks:", error);
    return [];
  }
}

export function saveTasks(tasks) {
  try {
    localStorage.setItem(
      STORAGE_KEYS.TASKS,
      JSON.stringify(tasks)
    );
  } catch (error) {
    console.error("Error saving tasks:", error);
  }
}

// Retrieve study sessions
export function getSessions() {
  try {
    const sessions = localStorage.getItem(STORAGE_KEYS.SESSIONS)
    return sessions ? JSON.parse(sessions) : []
  } catch (error) {
    console.error('Error retrieving study sessions:', error)
    return []
  }
}

// Save study sessions
export function saveSessions(sessions) {
  try {
    localStorage.setItem(
      STORAGE_KEYS.SESSIONS,
      JSON.stringify(sessions)
    )
  } catch (error) {
    console.error('Error saving study sessions:', error)
  }
}
