import { useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { localNoon, type Habit } from './habits'
import { getDayProgress, getMonthCells, historyDate, shiftMonth } from './habitHistory'

const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
const monthTitle = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' })

export function HabitCalendar({ habits, today }: { habits: Habit[]; today: string }) {
  const [month, setMonth] = useState<string | null>(null)
  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const [habitId, setHabitId] = useState('')
  const currentMonth = today.slice(0, 7)
  const visibleMonth = month ?? currentMonth
  const filteredHabit = habits.find((habit) => habit.id === habitId)
  const filteredHabits = filteredHabit ? [filteredHabit] : habits
  const selectedKey = selectedDay ?? (visibleMonth === currentMonth ? today : null)
  const selected = selectedKey ? getDayProgress(filteredHabits, selectedKey) : null

  function changeMonth(offset: number) {
    setMonth(shiftMonth(visibleMonth, offset))
    setSelectedDay(null)
  }

  return (
    <Card className="history-card">
      <header className="history-heading">
        <h2 id="calendar-title">Календарь привычек</h2>
        <div className="habit-filter">
          <select aria-label="Фильтр по привычке" value={filteredHabit?.id ?? ''} onChange={(event) => setHabitId(event.target.value)}>
            <option value="">Все привычки</option>
            {habits.map((habit) => <option key={habit.id} value={habit.id}>{habit.name}</option>)}
          </select>
          <ChevronDown aria-hidden="true" />
        </div>
      </header>

      <div className="calendar-navigation">
        <Button type="button" variant="outline" size="icon" aria-label="Предыдущий месяц" onClick={() => changeMonth(-1)}>
          <ChevronLeft aria-hidden="true" />
        </Button>
        <p aria-live="polite">{monthTitle.format(localNoon(`${visibleMonth}-01`))}</p>
        <Button type="button" variant="outline" size="icon" aria-label="Следующий месяц" onClick={() => changeMonth(1)}>
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>

      <div className="calendar-grid">
        {weekdays.map((day) => <span key={day} className="calendar-weekday" aria-hidden="true">{day}</span>)}
        {getMonthCells(visibleMonth).map(({ key, number, inMonth }) => {
          if (!inMonth || key > today) {
            return <span key={key} className="calendar-cell calendar-muted" aria-hidden="true">{number}</span>
          }

          const { completed, available } = getDayProgress(filteredHabits, key)
          const status = completed === 0 ? 'empty' : completed === available ? 'full' : 'partial'
          const label = available ? `Выполнено ${completed} из ${available}` : 'Нет доступных привычек'

          return (
            <button
              key={key}
              type="button"
              className="calendar-cell calendar-day"
              data-status={status}
              aria-label={`${historyDate.format(localNoon(key))} ${label}`}
              aria-pressed={key === selectedKey}
              aria-current={key === today ? 'date' : undefined}
              onClick={() => setSelectedDay(key)}
            >
              {number}
            </button>
          )
        })}
      </div>

      <ul className="calendar-legend" aria-label="Обозначения">
        <li><span data-status="partial" /> Выполнена часть</li>
        <li><span data-status="full" /> Выполнены все</li>
      </ul>

      <div className="calendar-details" aria-live="polite">
        {selected ? (
          <>
            <time dateTime={selected.key}>{historyDate.format(localNoon(selected.key))}</time>
            <p>{selected.available ? `Выполнено ${selected.completed} из ${selected.available}` : 'В этот день не было доступных привычек.'}</p>
          </>
        ) : (
          <p>{visibleMonth > currentMonth ? 'В будущем месяце пока нет истории.' : 'Выбери день, чтобы посмотреть выполнение.'}</p>
        )}
      </div>
    </Card>
  )
}
