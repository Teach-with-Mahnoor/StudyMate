import type { Item } from '../types'
export const STATUSES = ['To Do', 'In Progress', 'Completed']

export function upsert(list: Item[], item: Item): Item[] {
  return list.some(x => x.id === item.id) ? list.map(x => (x.id === item.id ? item : x)) : [...list, item]
}
export const remove = (list: Item[], id: string) => list.filter(x => x.id !== id)
