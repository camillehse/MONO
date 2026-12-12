import { getLocalDate, localNoon, type Habit } from './habits.ts'

const dayLength = 86_400_000
const dayPlural = new Intl.PluralRules('ru')
const dayWords = { one: 'день', few: 'дня', many: 'дней', other: 'дней', zero: 'дней', two: 'дня' }

export function formatDays(count: number) {
  return `${count} ${dayWords[dayPlural.select(count)]}`
}

function calendarDay(date: Date) {
  // Remove the local offset before comparing dates so DST cannot affect the count.
  return (date.getTime() - date.getTimezoneOffset() * 60_000) / dayLength
}

export function getGardenStats(habits: Habit[], today: string) {
  const todayDate = localNoon(today)
  let completedToday = 0
  let firstDay = calendarDay(todayDate)

  for (const habit of habits) {
    if (habit.completedDates.includes(today)) completedToday++

    const created = localNoon(habit.createdDate)
    if (getLocalDate(created) === habit.createdDate) {
      firstDay = Math.min(firstDay, calendarDay(created))
    }
  }

  const totalHabits = habits.length
  return {
    todayDate,
    totalHabits,
    completedToday,
    progress: totalHabits ? Math.round(completedToday / totalHabits * 100) : 0,
    daysInGarden: totalHabits ? Math.round(calendarDay(todayDate) - firstDay) + 1 : 0,
  }
}
