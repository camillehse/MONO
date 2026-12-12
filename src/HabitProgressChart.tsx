import { useState } from 'react'
import { ChartNoAxesColumnIncreasing } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card } from '@/components/ui/card'
import { localNoon, type Habit } from './habits'
import { getProgressSeries, historyDate } from './habitHistory'

const periods = [7, 30] as const
const axisDate = new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: '2-digit' })
const weekday = new Intl.DateTimeFormat('ru-RU', { weekday: 'short' })

export default function HabitProgressChart({ habits, today }: { habits: Habit[]; today: string }) {
  const [period, setPeriod] = useState<(typeof periods)[number]>(7)
  const data = getProgressSeries(habits, today, period)
  const availableDays = data.filter(({ percent }) => percent !== null).length
  const weekly = getProgressSeries(habits, today, 7).map((point) => ({
    ...point,
    count: point.available ? point.completed : null,
  }))

  return (
    <Card className="history-card progress-card">
      <header className="history-heading">
        <h2>Прогресс во времени</h2>
        <div className="period-switcher" role="group" aria-label="Период графика">
          {periods.map((days) => (
            <button type="button" key={days} aria-pressed={days === period} onClick={() => setPeriod(days)}>
              {days} дней
            </button>
          ))}
        </div>
      </header>

      <p className="chart-caption">Доля выполненных привычек за каждый день</p>
      {availableDays ? (
        <div className="progress-chart">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <LineChart data={data} margin={{ top: 12, right: 12, bottom: 2, left: 0 }} accessibilityLayer>
              <CartesianGrid stroke="var(--border)" vertical={false} strokeDasharray="3 4" />
              <XAxis
                dataKey="key"
                tickFormatter={(key: string) => axisDate.format(localNoon(key))}
                interval="preserveStartEnd"
                minTickGap={14}
                tickMargin={9}
                padding={{ left: 8, right: 8 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} width={43} tickFormatter={(value: number) => `${value}%`} tickLine={false} axisLine={false} />
              <Tooltip
                filterNull={false}
                cursor={{ stroke: 'var(--muted-foreground)', strokeDasharray: '3 4' }}
                content={({ active, label }) => {
                  const point = active ? data.find(({ key }) => key === label) : undefined
                  if (!point) return null

                  return (
                    <div className="chart-tooltip">
                      <time dateTime={point.key}>{historyDate.format(localNoon(point.key))}</time>
                      {point.percent === null ? <p>Нет данных за этот день</p> : (
                        <p>Выполнено {point.completed} из {point.available} · {point.percent}%</p>
                      )}
                    </div>
                  )
                }}
              />
              <Line
                type="linear"
                dataKey="percent"
                name="Выполнение"
                stroke="var(--foreground)"
                strokeWidth={2}
                dot={period === 7 || availableDays === 1 ? { r: 3, fill: 'var(--foreground)', strokeWidth: 1 } : false}
                activeDot={{ r: 4, fill: 'var(--foreground)' }}
                isAnimationActive={false}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="chart-empty">
          <ChartNoAxesColumnIncreasing aria-hidden="true" />
          <p>Пока нет данных для графика</p>
          <span>Прогресс появится после создания первой привычки.</span>
        </div>
      )}
      <p className="chart-note">Процент учитывает привычки, которые уже существовали в этот день.</p>
      <section className="weekly-chart-section" aria-labelledby="weekly-chart-title">
        <h3 id="weekly-chart-title">Выполнения за 7 дней</h3>
        {weekly.some(({ count }) => count !== null) ? (
          <div className="weekly-chart">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={weekly} margin={{ top: 6, right: 8, bottom: 0, left: 0 }} accessibilityLayer>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="key" tickFormatter={(key: string) => weekday.format(localNoon(key))} tickLine={false} axisLine={false} />
                <YAxis width={31} allowDecimals={false} tickCount={3} tickLine={false} axisLine={false} />
                <Tooltip
                  filterNull={false}
                  cursor={{ fill: 'var(--secondary)' }}
                  content={({ active, label }) => {
                    const point = active ? weekly.find(({ key }) => key === label) : undefined
                    if (!point) return null

                    return (
                      <div className="chart-tooltip">
                        <time dateTime={point.key}>{historyDate.format(localNoon(point.key))}</time>
                        <p>{point.count === null ? 'Нет данных за этот день' : `Выполнено привычек: ${point.count}`}</p>
                      </div>
                    )
                  }}
                />
                <Bar dataKey="count" name="Выполнено привычек" fill="#666666" radius={[3, 3, 0, 0]} maxBarSize={27} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : <p className="chart-note">Данные появятся после создания первой привычки.</p>}
      </section>
    </Card>
  )
}
