
import { getSessions, saveSessions } from './storage.js'

// 1. Initialize study session state
let sessions = getSessions()

// 2. Retrieve all study sessions
export function getAllSessions() {
  return sessions
}

// 3. Create a study session
export function addSession(sessionData) {
  const newSession = {
    id: Date.now(),
    subject: sessionData.subject.trim(),
    topic: sessionData.topic.trim(),
    date: sessionData.date,
    startTime: sessionData.startTime,
    endTime: sessionData.endTime
  }

  sessions = [...sessions, newSession]
  saveSessions(sessions)

  return newSession
}

// 4. Update a study session
export function updateSession(sessionId, updates) {
  sessions = sessions.map(session =>
    session.id === sessionId
      ? { ...session, ...updates, id: session.id }
      : session
  )

  saveSessions(sessions)
}

// 5. Delete a study session
export function deleteSession(sessionId) {
  sessions = sessions.filter(session => session.id !== sessionId)
  saveSessions(sessions)
}
