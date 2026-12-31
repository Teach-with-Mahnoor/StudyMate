import { useEffect, useRef, useState } from 'react'
import type { AppData, Collection } from './types'
import { loadData, saveData, clearData } from './data/LocalStorageRepository'
import { FORMS } from './services/NotesPlanManager'
import { TimerSessionManager } from './services/TimerSessionManager'
import { dayKey, report, streak, todayMinutes, weekMinutes, weeklySummary } from './services/ProgressReportService'
import CrudPage from './components/CrudPage'
import Assistant from './components/Assistant'
import { Bars, Progress } from './components/Visuals'
import Effects from './components/Effects'
import TimerPage from './pages/TimerPage'

const PAGES = ['Dashboard', 'Assignments', 'Tasks', 'Notes', 'Plans', 'Reminders', 'Timer', 'Pomodoro', 'Reports', 'Goals', 'Weekly summary']
const ICONS = ['🏠', '📝', '✅', '📒', '🗓️', '🔔', '⏱️', '🍅', '📊', '🎯', '🌈']
const EMPTY: AppData = { assignments: [], tasks: [], notes: [], plans: [], reminders: [], goals: [], sessions: [] }

export default function App() {
  const [data, setData] = useState<AppData>(() => ({ ...EMPTY, ...loadData('data', EMPTY) }))
  const [page, setPage] = useState('Dashboard')
  const [dark, setDark] = useState(() => loadData('dark', false))
  const [period, setPeriod] = useState<'Daily' | 'Weekly' | 'Monthly'>('Daily')
  const [alert, setAlert] = useState('')
  const [, setTick] = useState(0)
  const timerRef = useRef<TimerSessionManager>()
  if (!timerRef.current) {
    timerRef.current = new TimerSessionManager(seconds => setData(d => ({ ...d, sessions: [...d.sessions, { date: dayKey(), seconds }] })))
    const saved = loadData<any>('timer', null)
    if (saved) timerRef.current.restore(saved)
  }
  const timer = timerRef.current
  const refresh = () => { saveData('timer', timer.snapshot()); setTick(t => t + 1) }

  useEffect(() => { if (!saveData('data', data)) setAlert('Could not save. Browser storage may be full or blocked.') }, [data])
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); saveData('dark', dark) }, [dark])
  useEffect(() => {
    const id = setInterval(() => { timer.updateTick(); refresh() }, 1000)
    return () => clearInterval(id)
  }, [])
  // Show each due reminder once.
  useEffect(() => {
    const check = () => {
      const shown = loadData<string[]>('shown', [])
      const due = data.reminders.find(r => new Date(r.when).getTime() <= Date.now() && !shown.includes(r.id + r.when))
      if (!due) return
      saveData('shown', [...shown, due.id + due.when])
      setAlert(`Reminder: ${due.title}`)
      try { if (window.Notification?.permission === 'granted') new Notification('StudyMate', { body: due.title }) } catch { /* in-app banner is shown */ }
    }
    check()
    const id = setInterval(check, 5000)
    return () => clearInterval(id)
  }, [data.reminders])

  const crud = (name: string, key: Collection, extra?: Parameters<typeof CrudPage>[0]['extra']) =>
    <CrudPage key={key} name={name} items={data[key]} fields={FORMS[key]} extra={extra} onChange={items => setData(d => ({ ...d, [key]: items }))} />
  const open = data.tasks.filter(t => t.date === dayKey())
  const done = open.filter(t => t.status === 'Completed').length
  const upcoming = [...data.assignments].filter(a => a.due >= dayKey()).sort((a, b) => a.due.localeCompare(b.due))

  const views: Record<string, () => React.ReactNode> = {
    Dashboard: () => (
      <div className="grid gap-4 md:grid-cols-3">
        <section className="hero md:col-span-3"><div><h2 className="text-3xl sm:text-4xl font-bold">Hello, superstar!</h2><p className="mt-2">A little study today makes tomorrow easier.</p><button className="hero-btn" onClick={() => setPage('Timer')}>Start studying</button></div><div className="cube" aria-hidden="true">{['📚', '🎓', '⭐', '✏️', '💡', '🏆'].map(f => <span key={f}>{f}</span>)}</div></section>
        {[['Studied today', `${todayMinutes(data.sessions)} min`, 'Timer'], ['Study streak', `${streak(data.sessions)} days`, 'Goals'], ['This week', `${weekMinutes(data.sessions)} min`, 'Weekly summary']].map(([label, value, to]) => (
          <button key={label} className="card lift stat text-left" onClick={() => setPage(to)}>{label}<strong className="block text-4xl mt-2">{value}</strong></button>
        ))}
        <section className="card"><h2 className="h2">Today’s tasks</h2><Progress value={done} target={open.length} />{open.map(t => <p key={t.id}>{t.title}: {t.status}</p>)}<button className="underline" onClick={() => setPage('Tasks')}>Manage tasks</button></section>
        <section className="card"><h2 className="h2">Upcoming assignments</h2>{upcoming.slice(0, 5).map(a => <p key={a.id}>{a.title}, due {a.due}</p>)}{!upcoming.length && <p>None due.</p>}<button className="underline" onClick={() => setPage('Assignments')}>Manage assignments</button></section>
        <section className="card"><h2 className="h2">Last 6 days</h2><Bars data={report(data.sessions, 'Daily')} /></section>
      </div>
    ),
    Assignments: () => crud('assignment', 'assignments'),
    Tasks: () => crud('task', 'tasks'),
    Notes: () => crud('note', 'notes'),
    Plans: () => crud('plan', 'plans'),
    Reminders: () => (
      <>
        <p className="mb-4">Reminders appear while StudyMate is open. {window.Notification && Notification.permission === 'default' && <button className="btn" onClick={() => Notification.requestPermission().then(refresh)}>Enable notifications</button>}</p>
        {crud('reminder', 'reminders')}
      </>
    ),
    Timer: () => <TimerPage timer={timer} pomodoro={false} refresh={refresh} />,
    Pomodoro: () => <TimerPage timer={timer} pomodoro refresh={refresh} />,
    Reports: () => (
      <div className="card">
        <div className="flex gap-2 mb-6">{(['Daily', 'Weekly', 'Monthly'] as const).map(p => <button key={p} className={p === period ? 'btn' : 'px-4'} onClick={() => setPeriod(p)}>{p}</button>)}</div>
        <Bars data={report(data.sessions, period)} />
        <p className="mt-4">Tasks completed overall:</p><Progress value={data.tasks.filter(t => t.status === 'Completed').length} target={data.tasks.length} />
      </div>
    ),
    Goals: () => (
      <>
        <p className="card mb-4">Current streak: <strong>{streak(data.sessions)} days</strong></p>
        {crud('goal', 'goals', g => <Progress value={g.period === 'Daily' ? todayMinutes(data.sessions) : weekMinutes(data.sessions)} target={Number(g.minutes)} />)}
      </>
    ),
    'Weekly summary': () => (
      <dl className="grid gap-4 sm:grid-cols-3">{Object.entries(weeklySummary(data)).map(([label, value]) => <div key={label} tabIndex={0} className="flip"><div className="flip-inner"><dt className="card flip-face">{label}<small>Hover or tap to flip</small></dt><dd className="card flip-face flip-back"><span className="text-5xl font-bold">{value}</span>{label}</dd></div></div>)}</dl>
    ),
  }

  return (
    <div className="min-h-screen md:flex">
      <Effects />
      <nav aria-label="Main" className="md:w-60 md:min-h-screen p-4 flex md:flex-col gap-1 overflow-x-auto backdrop-blur-xl bg-white/50 dark:bg-white/5">
        <strong className="text-2xl px-3 py-2">StudyMate</strong>
        {PAGES.map((p, i) => <button key={p} aria-current={p === page ? 'page' : undefined} onClick={() => setPage(p)} className={`whitespace-nowrap text-left rounded-xl px-3 py-2 transition ${p === page ? 'bg-gradient-to-r from-violet-600 to-pink-500 text-white shadow-lg' : 'hover:bg-violet-500/15'}`}><span aria-hidden="true" className="mr-2 inline-block">{ICONS[i]}</span>{p}</button>)}
      </nav>
      <main className="flex-1 min-w-0 p-4 md:p-8 pb-24">
        <header className="flex justify-between items-center gap-3 mb-6">
          <h1 className="text-3xl font-bold">{page}</h1>
          <button className="card !py-2" onClick={() => setDark(!dark)}>{dark ? 'Light mode' : 'Dark mode'}</button>
        </header>
        {alert && <div role="alert" className="card mb-4 flex justify-between">{alert}<button onClick={() => setAlert('')}>Dismiss</button></div>}
        <div key={page} className="page">{views[page]()}</div>
        <button className="mt-10 underline text-sm" onClick={() => { if (confirm('Delete all StudyMate data on this browser?')) { ['data', 'timer', 'shown'].forEach(clearData); location.reload() } }}>Clear all my data</button>
      </main>
      <Assistant />
    </div>
  )
}
