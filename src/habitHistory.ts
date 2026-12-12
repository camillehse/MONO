import { getLocalDate, localNoon, type Habit } from './habits.ts'

export const historyDate = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })

export function getDayProgress(habits: Habit[], key: string) {
  let available = 0
  let completed = 0

  for (const habit of habits) {
    if (habit.createdDate > key) continue

    available++
    if (habit.completedDates.includes(key)) completed++
  }

  return {
    key,
    available,
    completed,
    percent: available ? Math.round(completed / available * 100) : null,
  }
}

export function getProgressSeries(habits: Habit[], today: string, length: number) {
  return Array.from({ length }, (_, index) => {
    const date = localNoon(today)
    date.setDate(date.getDate() + index - length + 1)
    return getDayProgress(habits, getLocalDate(date))
  })
}

export function shiftMonth(month: string, offset: number) {
  const date = localNoon(`${month}-01`)
  date.setMonth(date.getMonth() + offset)
  return getLocalDate(date).slice(0, 7)
}

export function getMonthCells(month: string) {
  const first = localNoon(`${month}-01`)
  const leadingDays = (first.getDay() + 6) % 7

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(first)
    date.setDate(index - leadingDays + 1)
    const key = getLocalDate(date)

    return { key, number: date.getDate(), inMonth: key.startsWith(month) }
  })
}
