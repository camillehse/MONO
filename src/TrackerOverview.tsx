import { CalendarDays, CircleCheck, ListChecks, Percent } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { formatDays, type getGardenStats } from './gardenStats'

export function TrackerOverview({ stats }: { stats: ReturnType<typeof getGardenStats> }) {
  const metrics = [
    { label: 'Всего привычек', value: stats.totalHabits, Icon: ListChecks },
    { label: 'Выполнено сегодня', value: `${stats.completedToday} / ${stats.totalHabits}`, Icon: CircleCheck },
    { label: 'Прогресс за сегодня', value: `${stats.progress}%`, Icon: Percent },
    { label: 'Дней в трекере', value: formatDays(stats.daysInGarden), Icon: CalendarDays },
  ]

  return (
    <section className="tracker-metrics" aria-label="Сводка по привычкам">
      {metrics.map(({ label, value, Icon }) => (
        <Card key={label} className="metric-card">
          <Icon className="metric-icon" aria-hidden="true" />
          <dl>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </dl>
        </Card>
      ))}
    </section>
  )
}
