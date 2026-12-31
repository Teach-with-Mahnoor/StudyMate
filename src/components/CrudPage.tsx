import { useState, type FormEvent } from 'react'
import type { Item, Field } from '../types'
import { upsert, remove, STATUSES } from '../services/TaskAssignmentManager'
import { validate } from '../services/NotesPlanManager'
import { dayKey } from '../services/ProgressReportService'

interface Props { name: string; items: Item[]; fields: Field[]; onChange: (items: Item[]) => void; extra?: (item: Item) => React.ReactNode }

export default function CrudPage({ name, items, fields, onChange, extra }: Props) {
  const blank = (): Record<string, string> => Object.fromEntries([['title', ''], ...fields.map(f => [f.name, f.options?.[0] ?? (f.type === 'date' ? dayKey() : '')])])
  const [values, setValues] = useState(blank)
  const [error, setError] = useState('')
  const set = (key: string, value: string) => setValues({ ...values, [key]: value })
  const reset = () => { setValues(blank()); setError('') }

  function submit(e: FormEvent) {
    e.preventDefault()
    const problem = validate(values, fields)
    if (problem) return setError(problem)
    onChange(upsert(items, { ...values, title: values.title.trim(), id: values.id || crypto.randomUUID() } as Item))
    reset()
  }
  const sortKey = (i: Item) => i.due || i.when || i.date || ''

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr] items-start">
      <form onSubmit={submit} noValidate className="card space-y-3">
        <h2 className="h2">{values.id ? 'Edit' : 'Add'} {name}</h2>
        <label className="block">Title<input className="input" maxLength={100} value={values.title} onChange={e => set('title', e.target.value)} /></label>
        {fields.map(f => (
          <label key={f.name} className="block">{f.label}
            {f.options ? <select className="input" value={values[f.name]} onChange={e => set(f.name, e.target.value)}>{f.options.map(o => <option key={o}>{o}</option>)}</select>
              : f.type === 'textarea' ? <textarea className="input" rows={4} maxLength={3000} value={values[f.name] ?? ''} onChange={e => set(f.name, e.target.value)} />
              : <input className="input" type={f.type ?? 'text'} value={values[f.name] ?? ''} onChange={e => set(f.name, e.target.value)} />}
          </label>
        ))}
        {error && <p role="alert" className="text-rose-600">{error}</p>}
        <button className="btn">{values.id ? 'Save changes' : `Add ${name}`}</button>
        {values.id && <button type="button" className="ml-3 underline" onClick={reset}>Cancel</button>}
      </form>
      <ul className="grid gap-3 sm:grid-cols-2">
        {items.length === 0 && <li className="card">Nothing here yet. Add your first {name}.</li>}
        {[...items].sort((a, b) => sortKey(a).localeCompare(sortKey(b))).map(item => (
          <li key={item.id} className="card lift break-words">
            <h3 className="font-semibold text-lg">{item.title}</h3>
            {fields.map(f => f.name === 'status'
              ? <select key={f.name} aria-label="Status" className="input" value={item.status} onChange={e => onChange(upsert(items, { ...item, status: e.target.value }))}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select>
              : item[f.name] && <p key={f.name} className="whitespace-pre-wrap opacity-80">{f.label}: {item[f.name].replace('T', ' ')}</p>)}
            {extra?.(item)}
            <div className="mt-3 flex gap-4 font-medium">
              <button onClick={() => { setValues(item); setError('') }}>Edit</button>
              <button className="text-rose-600" onClick={() => { if (confirm(`Delete “${item.title}”?`)) { onChange(remove(items, item.id)); if (values.id === item.id) reset() } }}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
