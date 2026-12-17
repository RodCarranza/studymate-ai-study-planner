
import express from 'express'
import cors from 'cors'
import { GoogleGenAI } from '@google/genai'


// =====================================================
// 1. SERVER CONFIGURATION
// =====================================================

const app = express()
const PORT = process.env.PORT || 3001


// =====================================================
// 2. GEMINI API CONFIGURATION
// =====================================================

if (!process.env.GEMINI_API_KEY) {
  console.error('Missing GEMINI_API_KEY environment variable')
  process.exit(1)
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
})


// =====================================================
// 3. MIDDLEWARE
// =====================================================

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  process.env.FRONTEND_URL
].filter(Boolean)

app.use(cors({
  origin: allowedOrigins
}))

app.use(express.json({ limit: '20kb' }))


// =====================================================
// 4. SERVER HEALTH CHECK
// =====================================================

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'StudyMate AI backend is running!'
  })
})


// =====================================================
// 5. GEMINI AI CHAT ENDPOINT
// =====================================================

app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body

    if (
      typeof message !== 'string' ||
      !message.trim() ||
      message.length > 5000
    ) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a valid message (maximum 5000 characters).'
      })
    }

    console.time('Gemini API response time')

    const response = await ai.interactions.create({
      model: 'gemini-3.5-flash-lite',
      system_instruction: `
        You are StudyMate AI, a friendly and knowledgeable academic
        assistant.

        Help students understand academic subjects, explain difficult
        concepts, solve learning problems step by step, and provide
        useful study advice.

        Keep your explanations clear, organized, and educational.
        Encourage students to understand concepts rather than simply
        memorize answers.
      `,
      input: message.trim()
    })

    console.timeEnd('Gemini API response time')

    res.json({
      success: true,
      reply: response.output_text
    })

  } catch (error) {
    console.error('Gemini API error:', error)

    res.status(500).json({
      success: false,
      error: 'Sorry, StudyMate AI could not process your request. Please try again.'
    })
  }
})


// =====================================================
// 6. START SERVER
// =====================================================

app.listen(PORT, '0.0.0.0', () => {
  console.log(`StudyMate AI backend is running on port ${PORT}`)
})
