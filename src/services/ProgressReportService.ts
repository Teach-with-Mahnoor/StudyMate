import type { StudySession, AppData } from '../types'

export function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return d }
const minutesBetween = (s: StudySession[], from: string, to: string) =>
  Math.round(s.filter(x => x.date >= from && x.date <= to).reduce((sum, x) => sum + x.seconds, 0) / 60)

export function report(s: StudySession[], period: 'Daily' | 'Weekly' | 'Monthly') {
  return [5, 4, 3, 2, 1, 0].map(i => {
    if (period === 'Daily') { const k = dayKey(daysAgo(i)); return { label: k.slice(5), minutes: minutesBetween(s, k, k) } }
    if (period === 'Weekly') {
      const from = dayKey(daysAgo(i * 7 + 6))
      return { label: from.slice(5), minutes: minutesBetween(s, from, dayKey(daysAgo(i * 7))) }
    }
    const now = new Date()
    const month = dayKey(new Date(now.getFullYear(), now.getMonth() - i, 1)).slice(0, 7)
    return { label: month, minutes: minutesBetween(s, month + '-01', month + '-31') }
  })
}
export const todayMinutes = (s: StudySession[]) => minutesBetween(s, dayKey(), dayKey())
export const weekMinutes = (s: StudySession[]) => minutesBetween(s, dayKey(daysAgo(6)), dayKey())

export function streak(s: StudySession[]) {
  const days = new Set(s.map(x => x.date))
  let i = days.has(dayKey()) ? 0 : 1
  let count = 0
  while (days.has(dayKey(daysAgo(i++)))) count++
  return count
}
export function weeklySummary(data: AppData) {
  const from = dayKey(daysAgo(6))
  const inWeek = (date: string) => date >= from && date <= dayKey()
  const tasks = data.tasks.filter(t => inWeek(t.date))
  return {
    'Minutes studied': weekMinutes(data.sessions),
    'Days studied': new Set(data.sessions.filter(s => inWeek(s.date)).map(s => s.date)).size,
    'Tasks completed': tasks.filter(t => t.status === 'Completed').length,
    'Tasks planned': tasks.length,
    'Assignments due this week': data.assignments.filter(a => inWeek(a.due)).length,
  }
}
