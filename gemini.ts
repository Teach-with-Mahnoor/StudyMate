const error = (code: number, message: string) => ({ code, body: { status: 'error', message } })

export async function askGemini(question: unknown) {
  if (typeof question !== 'string' || !question.trim() || question.trim().length > 2000)
    return error(400, 'Enter a question of 1 to 2000 characters.')
  const key = process.env.GEMINI_API_KEY
  if (!key) return error(503, 'AI is not set up: add GEMINI_API_KEY on the server.')
  const model = process.env.GEMINI_MODEL || 'gemini-flash-latest'
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ parts: [{ text: `You are a helpful study assistant. Answer clearly in plain text.\n\n${question}` }] }] }),
      signal: AbortSignal.timeout(25000),
    })
    let data: any
    try {
      data = await response.json()
    } catch {
      return error(502, 'Gemini returned an unreadable response. Please try again.')
    }
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) return error(502, 'Gemini rejected the server API key or its permissions. Check GEMINI_API_KEY and Google AI Studio access.')
      if (response.status === 404) return error(502, `Gemini model "${model}" was not found. Check GEMINI_MODEL.`)
      if (response.status === 429) return error(503, 'Gemini is rate-limited or the API quota is exhausted. Check your Google AI quota and try again.')
      const providerMessage = data?.error?.message
      if (typeof providerMessage === 'string' && providerMessage.trim()) return error(502, `Gemini API error: ${providerMessage}`)
      return error(502, `Gemini returned HTTP ${response.status}. Please try again.`)
    }

    const answer = data.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text ?? '').join('').trim()
    if (answer) return { code: 200, body: { status: 'success', answer } }
    return error(502, 'Gemini did not return a text answer. Try rephrasing your question.')
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === 'TimeoutError') return error(504, 'The request to Gemini timed out. Please try again.')
    return error(502, 'Could not connect to Gemini. Check the server network connection and try again.')
  }
}
