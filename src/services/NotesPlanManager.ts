import type { Field, Collection } from '../types'
import { STATUSES } from './TaskAssignmentManager'

export const FORMS: Record<Collection, Field[]> = {
  assignments: [{ name: 'due', label: 'Due date', type: 'date' }, { name: 'details', label: 'Details', type: 'textarea' }],
  tasks: [{ name: 'date', label: 'Date', type: 'date' }, { name: 'status', label: 'Status', options: STATUSES }],
  notes: [{ name: 'body', label: 'Note', type: 'textarea' }],
  plans: [{ name: 'kind', label: 'Plan type', options: ['Daily', 'Weekly'] }, { name: 'date', label: 'Day or week start', type: 'date' }, { name: 'activities', label: 'Study activities', type: 'textarea' }],
  reminders: [{ name: 'when', label: 'Remind me at', type: 'datetime-local' }, { name: 'details', label: 'Details', type: 'textarea' }],
  goals: [{ name: 'period', label: 'Period', options: ['Daily', 'Weekly'] }, { name: 'minutes', label: 'Target minutes', type: 'number' }],
}

export function validate(values: Record<string, string>, fields: Field[]): string {
  if (!values.title?.trim()) return 'Enter a title.'
  for (const f of fields) {
    const value = values[f.name]?.trim()
    if (!value && f.name !== 'details') return `Fill in “${f.label}”.`
    if (f.type === 'number' && !(Number(value) >= 1 && Number(value) <= 10080)) return 'Target must be 1 to 10080 minutes.'
  }
  return ''
}
