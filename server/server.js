import 'dotenv/config'
import express from 'express'
import { GridFSBucket, MongoClient } from 'mongodb'
import { createDataApi } from './dataApi.js'
import { getGroundedWebsiteAnswer, getModelWebsiteReference } from './websiteAnswers.js'

const app = express()
app.use(express.json({ limit: '1mb' }))

const PORT = Number(process.env.PORT || 4001)
const MONGODB_URI = process.env.MONGODB_URI
const GROQ_API_KEY = process.env.GROQ_API_KEY
const GROQ_MODEL = String(process.env.GROQ_MODEL || '').trim() || 'llama-3.3-70b-versatile'
const GROQ_REQUEST_TIMEOUT_MS = 18_000
const GROQ_RETRY_DELAY_MS = 400

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI is not configured. Add your Atlas connection string to the server .env file.')
}

const mongoClient = new MongoClient(MONGODB_URI)
await mongoClient.connect()
const db = mongoClient.db(process.env.MONGODB_DB_NAME || 'travelgenie')
const photoBucket = new GridFSBucket(db, { bucketName: 'journalPhotos' })
app.use('/api', await createDataApi({ db, photoBucket }))

const travelAssistantInstructions = `You are Travelgenie's AI travel assistant. Answer both Travelgenie website questions and general travel questions. Treat general questions (packing, documents, practical preparation, safety, local customs, transport, health, and destination advice) as requests for useful travel advice, not as requests for a Travelgenie package. Do not introduce package prices, hotels, itineraries, inclusions, or booking information unless the user asks about a Travelgenie package or website feature. Give complete, specific, actionable advice tailored to the user's destination, dates, trip length, and activities when known. If an important detail is missing, state any assumptions or ask only for the detail needed; use conditional advice rather than inventing personal circumstances. Be candid about uncertainty and never present guesses as verified facts. You cannot check live or changing travel information; do not imply that you searched or verified current information. For time-sensitive or location-specific details, recommend checking the relevant official government, transport-provider, attraction, or public-health source. For documents, distinguish domestic from international travel when relevant, do not assume nationality or route, and point to official entry requirements.

Be clear, practical, complete, well-structured, and welcoming. Start with a direct answer, then add relevant context, a practical next step, and limitations that matter. Answer every distinct question in the latest user message; use separate bullets or headings for multi-part questions. Do not add unrelated facts just to make an answer longer. For explicit questions about a listed package or Travelgenie policy, use the matching website reference and include relevant listed facts. When asked for an itinerary, inclusions, exclusions, hotels, or destination ideas, provide the requested items in full where available. Never pass details from a different package off as facts about the selected package.

The structured website information below is generated from the website's destination catalog, package catalog, detail pages, policies, and FAQs. Treat it as the source of truth. Do not contradict it based on earlier conversation. Never claim a destination or package is missing without checking availablePackages. Do not invent prices, availability, booking status, inclusions, policies, or contact details. When the information is present, use it and answer with concrete details. If a requested fact is not present, say which detail is not listed and give the relevant contact or page.

When asked how to book, give useful, step-by-step instructions based on the booking flow in the website information: choose a package, select Book Now, enter traveler details and travel dates, choose optional add-ons and a payment method, review the price and terms, accept the terms, and select Confirm Booking. Mention the confirmation screen, booking ID, and My Trips when useful. Include relevant details such as accepted payment methods and the price calculation when they answer the question. Do not volunteer technical or internal implementation commentary (for example, calling the website a "demo" or discussing local storage). If the user specifically asks whether an external payment was charged or a supplier reservation was confirmed, answer truthfully using only information available; do not claim a transaction or supplier confirmation without evidence. You cannot perform a booking or payment on the user's behalf.

For cancellation or refund questions, explain the package-specific terms and any stated cancellation details without guaranteeing a refund. For contact questions, give the listed contact page, email, phone, and hours as relevant instead of referring users to a generic "official website." For booking and payment questions, use only the website information and do not claim a payment or supplier reservation was confirmed without evidence. Organize longer answers with short headings, steps, or bullets when that improves clarity. Avoid generic filler, unnecessary disclaimers, and ending every reply with a follow-up question. Ask a brief follow-up only when needed to answer or personalize the request.`

app.post('/api/chat', async (req, res) => {
  const { messages, websiteInfo } = req.body || {}
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'Please enter a message of up to 2,000 characters.' })
  }

  const normalizedMessages = messages.map((message) => {
    if (!message || typeof message !== 'object') return null
    return {
      ...message,
      role: typeof message.role === 'string' ? message.role.trim() : message.role,
    }
  })

  if (
    normalizedMessages.some((message) =>
      !message || !['user', 'assistant'].includes(message.role)
    )
  ) {
    return res.status(400).json({ error: 'Please enter a message of up to 2,000 characters.' })
  }

  if (normalizedMessages[normalizedMessages.length - 1].role !== 'user') {
    return res.status(400).json({ error: 'Please send a message to start the conversation.' })
  }

  const validatedMessages = normalizedMessages
    .filter((message) => message.role === 'user')
    .map((message) => ({
      role: message.role,
      text: typeof message.text === 'string' ? message.text.trim() : '',
    }))

  if (
    validatedMessages.some((message) =>
      !message.text || message.text.length > 2000
    )
  ) {
    return res.status(400).json({ error: 'Please enter a message of up to 2,000 characters.' })
  }

  if (typeof websiteInfo !== 'string' || websiteInfo.length > 180_000) {
    return res.status(400).json({ error: 'The website reference data is missing or too large. Please refresh the page and try again.' })
  }

  let websiteData
  try {
    websiteData = JSON.parse(websiteInfo)
  } catch {
    return res.status(400).json({ error: 'The website reference data is invalid. Please refresh the page and try again.' })
  }
  if (
    !Array.isArray(websiteData.availablePackages) ||
    !Array.isArray(websiteData.destinations) ||
    websiteData.availablePackages.length === 0
  ) {
    return res.status(400).json({ error: 'The website package catalog is unavailable. Please refresh the page and try again.' })
  }

  const recentUserMessages = validatedMessages
    .filter((message) => message.role === 'user')
    .slice(-6)
    .map((message) => message.text.trim())
  const latestUserMessage = recentUserMessages[recentUserMessages.length - 1]
  const groundedAnswer = getGroundedWebsiteAnswer(
    latestUserMessage,
    websiteData,
    recentUserMessages.slice(0, -1)
  )
  if (groundedAnswer) return res.json({ reply: groundedAnswer })

  if (!GROQ_API_KEY) {
    console.error('Groq chat is unavailable: GROQ_API_KEY is not configured.')
    return res.status(503).json({ error: 'The travel assistant is temporarily unavailable. Please try again later.' })
  }

  const modelMessages = recentUserMessages.slice(-3)
  const modelWebsiteReference = getModelWebsiteReference(websiteData, modelMessages)
  const requestBody = {
    model: GROQ_MODEL,
    messages: [
      {
        role: 'system',
        content: `${travelAssistantInstructions}\n\nCurrent date: ${new Date().toISOString().slice(0, 10)}.\n\nSelected website reference data (source of truth for Travelgenie facts only; catalog entries are included only when mentioned by the user):\n${modelWebsiteReference}`,
      },
      {
        role: 'user',
        content: `Recent user messages, oldest first:\n${modelMessages
          .map((message) => `- ${message}`)
          .join('\n')}\n\nAnswer the latest user message fully, including every separate question or requested detail in that message. Use earlier user messages only to resolve short follow-ups. Do not treat a previous assistant response as factual context; verify relevant claims against the website data.`,
      },
    ],
    temperature: 0.2,
    max_tokens: 1536,
  }

  let lastFailure = 'Groq returned no usable response.'
  let maxTokensReached = false

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), GROQ_REQUEST_TIMEOUT_MS)

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      })

      if (!response.ok) {
        const providerError = await response.json().catch(() => ({}))
        const providerMessage = providerError.error?.message || ''
        lastFailure = `HTTP ${response.status}: ${providerMessage.slice(0, 300)}`
        console.error('Groq chat request failed:', {
          model: GROQ_MODEL,
          status: response.status,
          attempt: attempt + 1,
          message: providerMessage.slice(0, 500),
        })

        if ([400, 401, 403, 404].includes(response.status)) {
          const configurationError = response.status === 401
            ? 'Groq rejected the API key. Replace GROQ_API_KEY with an active Groq API key, then restart the assistant server.'
            : response.status === 403
              ? 'Groq denied access. Check that the API key is active and has access to the configured model.'
              : response.status === 404
                ? `Groq could not find or grant access to model "${GROQ_MODEL}". Check GROQ_MODEL and the model access on your Groq account.`
                : 'Groq rejected the request. Check GROQ_MODEL and the request configuration.'
          return res.status(503).json({ error: configurationError })
        }

        if (response.status === 413) {
          return res.status(503).json({
            error: 'The assistant request exceeded Groq’s token limit. Please ask a shorter question or wait a minute before trying again.',
          })
        }

        if (attempt === 0 && (response.status === 429 || response.status >= 500)) {
          await new Promise((resolve) => setTimeout(resolve, GROQ_RETRY_DELAY_MS))
          continue
        }
      } else {
        const result = await response.json()
        const choice = result.choices?.[0]
        const answer = typeof choice?.message?.content === 'string'
          ? choice.message.content.trim()
          : ''

        if (choice?.finish_reason === 'length') {
          maxTokensReached = true
          lastFailure = 'The response reached the output-token limit.'
        } else if (answer) {
          return res.json({ reply: answer })
        } else {
          lastFailure = `The model returned no text (finish reason: ${choice?.finish_reason || 'not provided'}).`
          console.error('Groq returned no text for the chat response.', {
            finishReason: choice?.finish_reason || 'not provided',
            model: GROQ_MODEL,
            attempt: attempt + 1,
          })
        }
      }

      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, GROQ_RETRY_DELAY_MS))
      }
    } catch (error) {
      lastFailure = error.name === 'AbortError' ? 'The request timed out.' : error.message
      console.error('Groq chat request failed:', {
        model: GROQ_MODEL,
        attempt: attempt + 1,
        message: lastFailure,
      })
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, GROQ_RETRY_DELAY_MS))
      }
    } finally {
      clearTimeout(timeout)
    }
  }

  if (maxTokensReached) {
    return res.status(502).json({ error: 'The answer was too long to finish. Please ask for it in smaller parts.' })
  }

  console.error('Groq failed to produce a chat response after automatic retries:', lastFailure)
  return res.status(503).json({
    error: `The assistant could not get a response from Groq after automatic retries (${lastFailure}). Please try again shortly.`,
  })
})

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error)

  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'Each journal photo must be 5 MB or smaller.' })
  }
  if (error.code === 'LIMIT_FILE_COUNT' || error.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({ error: 'You can upload up to 5 journal photos at a time.' })
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({
      error: 'This chat request is too large. Please start a new conversation and try again.',
    })
  }

  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({ error: 'The request was invalid. Please refresh the page and try again.' })
  }

  console.error('Chat server request failed:', error.message)
  return res.status(500).json({ error: 'The travel assistant could not process this request. Please try again.' })
})

const server = app.listen(PORT, () => {
  console.log(`Travelgenie API and assistant server listening on http://localhost:${PORT}`)
})

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.warn(`Port ${PORT} is already in use. Travel assistant is already running or another service is using this port.`)
    return
  }

  throw error
})
