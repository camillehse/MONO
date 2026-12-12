export const legacyFlowerTypes = ['tulip', 'daisy', 'rose'] as const

export interface Habit {
  id: string
  name: string
  flowerType: (typeof legacyFlowerTypes)[number]
  createdDate: string
  completedDates: string[]
}

export function getLocalDate(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function localNoon(key: string) {
  return new Date(`${key}T12:00:00`)
}

export function createHabitId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()

  // The secure random bytes API is also available on plain HTTP.
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80

  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-')
}
