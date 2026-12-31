// The only file that touches Local Storage (Repository pattern).
const PREFIX = 'studymate:'

export function loadData<T>(key: string, fallback: T): T {
  try {
    const text = localStorage.getItem(PREFIX + key)
    const value = text ? JSON.parse(text) : null
    return value ?? fallback
  } catch { return fallback }
}
export function saveData(key: string, value: unknown): boolean {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true }
  catch { return false }
}
export function clearData(key: string) {
  try { localStorage.removeItem(PREFIX + key) } catch { /* storage unavailable */ }
}
