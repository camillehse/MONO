import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getDayProgress, getProgressSeries, getMonthCells, shiftMonth } from '../../src/habitHistory.ts'
import { getGardenStats } from '../../src/gardenStats.ts'

const habit = (id, createdDate, completedDates = []) => ({ id, name: 'Тестовая привычка', flowerType: 'tulip', createdDate, completedDates })

test('отметка обновляет статистику и календарь до 50%', () => {
  const habits = [habit('a', '2026-12-10', ['2026-12-12']), habit('b', '2026-12-12')]
  assert.equal(getGardenStats(habits, '2026-12-12').progress, 50)
  assert.deepEqual(getDayProgress(habits, '2026-12-12'), { key: '2026-12-12', available: 2, completed: 1, percent: 50 })
})
test('до создания привычек нет данных, поздние привычки не уменьшают прошлый прогресс', () => {
  const habits = [habit('a', '2026-12-10', ['2026-12-10']), habit('b', '2026-12-11')]
  assert.equal(getDayProgress(habits, '2026-12-09').percent, null)
  assert.equal(getDayProgress(habits, '2026-12-10').percent, 100)
  assert.equal(getGardenStats([], '2026-12-12').progress, 0)
})
test('повтор даты не удваивает выполнение в статистике', () => {
  const habits = [habit('a', '2026-12-12', ['2026-12-12', '2026-12-12'])]
  assert.equal(getDayProgress(habits, '2026-12-12').completed, 1)
})
test('график заканчивается сегодня и включает переход года', () => {
  const series = getProgressSeries([], '2027-01-02', 7)
  assert.equal(series.length, 7)
  assert.equal(series[0].key, '2026-12-27')
  assert.equal(series.at(-1).key, '2027-01-02')
  assert.ok(series.every(day => day.percent === null))
})
test('календарь учитывает високосный февраль и переход года', () => {
  const cells = getMonthCells('2028-02')
  assert.equal(cells.filter(cell => cell.inMonth).length, 29)
  assert.equal(new Date(cells[0].key + 'T12:00:00').getDay(), 1)
  assert.equal(shiftMonth('2026-12', 1), '2027-01')
})
