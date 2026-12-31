import { useEffect, useState } from 'react'
import { AIAssistantService } from '../services/AIAssistantService'

export default function Assistant() {
  const [open, setOpen] = useState(false)
  const [question, setQuestion] = useState('')
  const [chat, setChat] = useState<{ q: string; a: string }[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => { if (open) AIAssistantService.isOnline().then(ok => setError(ok ? '' : 'The AI service is offline.')) }, [open])

  async function ask() {
    if (busy) return
    if (!question.trim()) return setError('Type a question first.')
    setBusy(true); setError('')
    try {
      const answer = await AIAssistantService.ask(question.trim())
      setChat(c => [...c, { q: question.trim(), a: answer }]); setQuestion('')
    } catch (e) { setError((e as Error).message) }
    finally { setBusy(false) }
  }
  return (
    <>
      {open && (
        <aside className="card fixed right-4 bottom-24 z-20 w-[min(24rem,calc(100vw-2rem))] max-h-[70vh] flex flex-col gap-3 !bg-white dark:!bg-slate-900">
          <h2 className="h2"><span className="bot" aria-hidden="true">🤖</span> AI study assistant</h2>
          <div className="overflow-y-auto space-y-3">{chat.map((m, i) => <div key={i} className="flex flex-col gap-2 break-words"><p className="bubble mine">{m.q}</p><p className="bubble theirs whitespace-pre-wrap">{m.a}</p></div>)}{busy && <p className="bubble theirs typing" role="status" aria-label="Assistant is typing"><i /><i /><i /></p>}</div>
          {error && <p role="alert" className="text-rose-600">{error}</p>}
          <textarea className="input" maxLength={2000} placeholder="Ask a study question" value={question} onChange={e => setQuestion(e.target.value)} />
          <button className="btn" disabled={busy} onClick={ask}>{busy ? 'Thinking…' : 'Send 🚀'}</button>
        </aside>
      )}
      <button className="btn fixed right-4 bottom-4 z-20" onClick={() => setOpen(!open)}>{open ? 'Close assistant' : '✨ Ask AI'}</button>
    </>
  )
}
