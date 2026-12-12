import { legacyFlowerTypes, type Habit } from './habits'

export const storageKey = 'habit-garden:v1'

function isHabit(value: unknown): value is Habit {
  if (typeof value !== 'object' || value === null) return false

  const habit = value as Partial<Habit>
  return (
    typeof habit.id === 'string' &&
    typeof habit.name === 'string' &&
    legacyFlowerTypes.some((type) => type === habit.flowerType) &&
    typeof habit.createdDate === 'string' &&
    Array.isArray(habit.completedDates) &&
    habit.completedDates.every((date) => typeof date === 'string')
  )
}

export function readHabits(): Habit[] {
  const saved = localStorage.getItem(storageKey)
  if (saved === null) return []

  const parsed: unknown = JSON.parse(saved)
  if (!Array.isArray(parsed) || !parsed.every(isHabit)) {
    throw new Error('Некорректные данные трекера')
  }

  return parsed
}

export function writeHabits(habits: Habit[]) {
  localStorage.setItem(storageKey, JSON.stringify(habits))
}
