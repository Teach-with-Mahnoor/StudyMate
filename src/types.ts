export interface Item { id: string; title: string; [field: string]: string }
export interface StudySession { date: string; seconds: number }
export type Collection = 'assignments' | 'tasks' | 'notes' | 'plans' | 'reminders' | 'goals'
export type AppData = Record<Collection, Item[]> & { sessions: StudySession[] }
export interface Field { name: string; label: string; type?: 'date' | 'datetime-local' | 'number' | 'textarea'; options?: string[] }
