import { askGemini } from '../../server/gemini.js'

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ status: 'error', message: 'Use POST.' })
  try {
    const result = await askGemini(req.body?.question)
    return res.status(result.code).json(result.body)
  } catch {
    return res.status(500).json({ status: 'error', message: 'The AI service encountered an unexpected server error.' })
  }
}
