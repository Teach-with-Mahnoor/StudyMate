export class AIAssistantService {
  static async ask(question: string): Promise<string> {
    const offline = 'Could not connect to the StudyMate API. Check that the development server is running, then try again.'
    let response: Response
    try {
      response = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ question }),
        signal: AbortSignal.timeout(35000),
      })
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === 'TimeoutError') {
        throw new Error('The AI request timed out. Please try again.')
      }
      throw new Error(offline)
    }

    let data: { status?: string; answer?: string; message?: string }
    try {
      data = await response.json()
    } catch {
      throw new Error(`The StudyMate API returned an invalid response (HTTP ${response.status}).`)
    }

    if (!response.ok || data.status !== 'success' || !data.answer) {
      throw new Error(data.message || `The AI request failed (HTTP ${response.status}). Please try again.`)
    }
    return data.answer
  }
  static async isOnline() {
    try { return (await fetch('/api/health', { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(5000) })).ok } catch { return false }
  }
}
