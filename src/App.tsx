import { lazy, Suspense, useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react'
import { CalendarDays, ChartNoAxesColumnIncreasing, Check, ClipboardCheck, LayoutDashboard, ListChecks, Plus, Trash2, LogOut, Cloud } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { TrackerOverview } from './TrackerOverview'
import { HabitCalendar } from './HabitCalendar'
import { formatDays, getGardenStats } from './gardenStats'
import { readHabits, storageKey, writeHabits } from './habitStorage'
import { createHabitId, getLocalDate, type Habit } from './habits'
import type { User } from '@supabase/supabase-js'
import { supabase, fetchCloudHabits, addCloudHabits, completeCloudHabit, deleteCloudHabit } from './cloud'
import './HabitHistory.css'
import './App.css'

const HabitProgressChart = lazy(() => import('./HabitProgressChart'))

const readError = 'Не удалось загрузить привычки из хранилища браузера.'
const writeError = 'Не удалось сохранить изменения. Проверьте доступ к хранилищу браузера и попробуйте ещё раз.'
const headerDate = new Intl.DateTimeFormat('ru-RU', { weekday: 'short', day: 'numeric', month: 'long' })
const completionGoal = 7
const navigation = [
  { id: 'overview', label: 'Обзор', Icon: LayoutDashboard },
  { id: 'habits', label: 'Привычки', Icon: ListChecks },
  { id: 'calendar', label: 'Календарь', Icon: CalendarDays },
  { id: 'analytics', label: 'Статистика', Icon: ChartNoAxesColumnIncreasing },
]

function loadGarden() {
  try {
    return { habits: readHabits(), error: '' }
  } catch {
    return { habits: [], error: readError }
  }
}

function HabitCard({ habit, today, onComplete, onDelete, busy }: {
  habit: Habit
  today: string
  onComplete: () => void
  onDelete: () => void
  busy: boolean
}) {
  const doneToday = habit.completedDates.includes(today)
  const days = habit.completedDates.length
  const progress = Math.min(days / completionGoal, 1) * 100

  return (
    <li className="min-w-0">
      <Card className="habit-card" data-completed={doneToday}>
        <div className="habit-ring" role="progressbar" aria-label={`Первые 7 выполнений: ${habit.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)} aria-valuetext={`${Math.min(days, completionGoal)} из ${completionGoal}`}>
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="20" />
            <circle className="habit-ring__value" cx="24" cy="24" r="20" pathLength="100" strokeDasharray={`${progress} 100`} />
          </svg>
          <span aria-hidden="true">{Math.min(days, completionGoal)}/{completionGoal}</span>
        </div>
        <div className="habit-card__heading">
          <h3><ClipboardCheck aria-hidden="true" /> {habit.name}</h3>
          <p>{formatDays(days)} выполнения</p>
          <p className="habit-goal">Первые 7 выполнений</p>
        </div>
        <Button type="button" className="habit-button" variant="outline" disabled={doneToday || busy} onClick={onComplete}>
          {doneToday && <Check aria-hidden="true" />}
          {doneToday ? 'Сегодня выполнено' : 'Выполнено сегодня'}
        </Button>
        <Button type="button" variant="ghost" className="habit-delete" disabled={busy} onClick={onDelete} aria-label={`Удалить привычку «${habit.name}»`}><Trash2 aria-hidden="true" /> Удалить</Button>
      </Card>
    </li>
  )
}

function App({ user }: { user?: User }) {
  const [garden, setGarden] = useState(() => user ? { habits: [] as Habit[], error: '' } : loadGarden())
  const [cloudLoading, setCloudLoading] = useState(Boolean(user))
  const [pending, setPending] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Habit | null>(null)
  const [accountError, setAccountError] = useState('')
  const [localAvailable, setLocalAvailable] = useState(() => { try { return readHabits().length > 0 } catch { return false } })
  useEffect(() => {
    if (!user) return
    let alive = true
    async function refresh() {
      try {
        const habits = await fetchCloudHabits()
        if (alive) setGarden({ habits, error: '' })
      } catch { if (alive) setGarden((previous) => ({ ...previous, error: 'Не удалось загрузить привычки из облака. Проверь соединение и настройку таблицы.' })) }
      finally { if (alive) setCloudLoading(false) }
    }
    void refresh()
    window.addEventListener('focus', refresh)
    return () => { alive = false; window.removeEventListener('focus', refresh) }
  }, [user])

  async function refreshCloud() {
    setGarden({ habits: await fetchCloudHabits(), error: '' })
  }

  async function removeHabit() {
    if (!deleteTarget || pending) return
    setPending(true); setAccountError('')
    try {
      if (user) { await deleteCloudHabit(deleteTarget.id); await refreshCloud() }
      else await saveChange((current) => current.filter((habit) => habit.id !== deleteTarget.id))
      setDeleteTarget(null)
    } catch { setAccountError('Не удалось удалить привычку. Проверь соединение и повтори попытку.') }
    finally { setPending(false) }
  }

  async function importLocal() {
    if (!user || pending) return
    setPending(true); setAccountError('')
    try { await addCloudHabits(readHabits(), user.id); await refreshCloud(); setLocalAvailable(false) }
    catch { setAccountError('Перенос не завершён. Локальные привычки сохранены. Можно повторить попытку.') }
    finally { setPending(false) }
  }

  async function signOut() {
    if (!supabase || pending) return
    setPending(true); setAccountError('')
    try { const { error } = await supabase.auth.signOut({ scope: 'local' }); if (error) throw error }
    catch { setAccountError('Не удалось выйти. Повтори попытку.'); setPending(false) }
  }
  const [today, setToday] = useState(getLocalDate)
  const [name, setName] = useState('')
  const [activeSection, setActiveSection] = useState(() => window.location.hash.slice(1) || 'overview')
  const [nameError, setNameError] = useState(false)
  const [formError, setFormError] = useState('')
  const [creating, setCreating] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const headerButton = useRef<HTMLButtonElement>(null)
  const formTrigger = useRef<HTMLButtonElement>(null)
  const nameInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let midnightTimer: number

    function refreshDate() {
      window.clearTimeout(midnightTimer)
      const now = new Date()
      setToday(getLocalDate(now))
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      midnightTimer = window.setTimeout(refreshDate, midnight.getTime() - now.getTime())
    }

    function syncGarden(event: StorageEvent) {
      if (user) return
      if (event.key !== storageKey && event.key !== null) return

      try {
        setGarden({ habits: readHabits(), error: '' })
      } catch {
        setGarden((previous) => ({ ...previous, error: readError }))
      }
    }

    function syncNavigation() {
      setActiveSection(window.location.hash.slice(1) || 'overview')
    }

    refreshDate()
    window.addEventListener('hashchange', syncNavigation)
    document.addEventListener('visibilitychange', refreshDate)
    window.addEventListener('focus', refreshDate)
    window.addEventListener('storage', syncGarden)
    return () => {
      window.clearTimeout(midnightTimer)
      window.removeEventListener('hashchange', syncNavigation)
      document.removeEventListener('visibilitychange', refreshDate)
      window.removeEventListener('focus', refreshDate)
      window.removeEventListener('storage', syncGarden)
    }
  }, [user])

  function openForm(event: MouseEvent<HTMLButtonElement>) {
    formTrigger.current = event.currentTarget
    setName('')
    setNameError(false)
    setFormError('')
    setFormOpen(true)
  }

  function saveChange(update: (current: Habit[]) => Habit[]) {
    function save() {
      const current = readHabits()
      const habits = update(current)
      if (habits !== current) writeHabits(habits)
      setGarden({ habits, error: '' })
    }

    // Serializes the read and write across open tabs when Web Locks is available.
    return navigator.locks ? navigator.locks.request(storageKey, save) : Promise.resolve().then(save)
  }

  async function createHabit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (creating) return

    const trimmedName = name.trim()
    if (!trimmedName) {
      setNameError(true)
      nameInput.current?.focus()
      return
    }

    setCreating(true)
    setFormError('')
    try {
      const habit: Habit = {
        id: createHabitId(),
        name: trimmedName,
        flowerType: 'tulip',
        createdDate: getLocalDate(),
        completedDates: [],
      }

      if (user) { await addCloudHabits([habit], user.id); await refreshCloud() }
      else await saveChange((current) => [...current, habit])
      setFormOpen(false)
    } catch {
      setFormError(user ? 'Не удалось сохранить привычку в облаке. Проверь соединение и повтори попытку.' : writeError)
    } finally {
      setCreating(false)
    }
  }

  async function completeHabit(id: string) {
    if (pending || cloudLoading) return
    setPending(true)
    const date = getLocalDate()
    setToday(date)
    try {
      if (user) { await completeCloudHabit(id, date); await refreshCloud(); return }
      await saveChange((current) => {
        const habit = current.find((item) => item.id === id)
        if (!habit || habit.completedDates.includes(date)) return current

        return current.map((item) => item.id === id
          ? { ...item, completedDates: [...new Set([...item.completedDates, date])] }
          : item)
      })
    } catch {
      setGarden((previous) => ({ ...previous, error: user ? 'Не удалось сохранить отметку в облаке. Попробуй ещё раз.' : writeError }))
    } finally { setPending(false) }
  }

  const stats = getGardenStats(garden.habits, today)

  return (
    <div className="tracker">
      <header className="tracker-sidebar">
        <a className="brand" href="#overview">MONO</a>
        <nav className="tracker-nav" aria-label="Разделы трекера">
          {navigation.map(({ id, label, Icon }) => (
            <a key={id} href={`#${id}`} aria-current={activeSection === id ? 'location' : undefined}>
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <div className="sidebar-account"><span className="account-avatar">{user?.email?.[0]?.toUpperCase() ?? 'M'}</span><p>{user?.email ?? 'Локальный трекер'}</p><span>{user ? 'Личный аккаунт' : 'На этом устройстве'}</span>{user && <Button variant="ghost" disabled={pending || creating} onClick={() => void signOut()}><LogOut aria-hidden="true" /> Выйти</Button>}</div>
      </header>

      <main className="tracker-main">
        <section id="overview" className="tracker-hero" aria-labelledby="welcome-title">
          <div className="tracker-hero__top">
            <p>Habit Tracker</p>
            <time className="tracker-date" dateTime={today}>
              <CalendarDays aria-hidden="true" /> {headerDate.format(stats.todayDate)}
            </time>
          </div>
          <div className="tracker-hero__copy">
            <h1 id="welcome-title">Мои привычки</h1>
            <p>Отмечай прогресс, анализируй результаты и развивай полезные привычки.</p>
            <Button ref={headerButton} type="button" className="primary-action" aria-haspopup="dialog" disabled={cloudLoading || pending} onClick={openForm}>
              <Plus aria-hidden="true" /> Добавить привычку
            </Button>
          </div>
          <div className="tracker-art" aria-hidden="true">
            <svg viewBox="0 0 420 160" preserveAspectRatio="xMidYMid slice">
              <path fill="#F3F4F6" d="M0 0h420v160H0z" />
              <path fill="#E5E7EB" d="M197 0h109L172 160H63zM349 0h49L264 160h-49z" />
              <path fill="#fff" d="M89 0h27L0 138v-33zM420 32v51l-65 77h-43z" />
              <path fill="none" stroke="#A3A6AB" d="M146 0 12 160M172 0 38 160M337 0 203 160M325 0 191 160" />
              <circle cx="320" cy="79" r="53" fill="none" stroke="#666" />
              <circle cx="320" cy="79" r="39" fill="none" stroke="#A3A6AB" />
              <path fill="#111" d="M319 74h2v10h-2zM315 78h10v2h-10z" />
            </svg>
          </div>
        </section>

        {!user && <div className="setup-notice"><Cloud aria-hidden="true" /><p>Сейчас работает локальный режим. Для входа и синхронизации подключи Supabase по инструкции SETUP_CLOUD.md. Привычки сохраняются в этом браузере.</p></div>}
        {user && localAvailable && <div className="setup-notice"><p>На этом устройстве есть прежние привычки. Скопировать их в текущий аккаунт? Локальная копия останется.</p><Button variant="outline" disabled={pending || cloudLoading} onClick={() => void importLocal()}>Перенести в аккаунт</Button></div>}
        {cloudLoading && <p role="status">Загружаем привычки…</p>}
        {accountError && <p className="error tracker-error" role="alert">{accountError}</p>}
        {garden.error && <p className="error tracker-error" role="alert">{garden.error}</p>}

        <TrackerOverview stats={stats} />

        <div className="habit-history">
          <section id="calendar" aria-labelledby="calendar-title"><HabitCalendar habits={garden.habits} today={today} /></section>
          <section id="analytics" aria-label="Прогресс во времени">
            <Suspense fallback={<Card className="history-card"><p role="status">Загружаем графики…</p></Card>}>
              <HabitProgressChart habits={garden.habits} today={today} />
            </Suspense>
          </section>
        </div>

        <section id="habits" className="habits-section" aria-labelledby="habits-title">
          <h2 id="habits-title">Список привычек</h2>
          {garden.habits.length === 0 ? (
            <Card className="habit-empty">
              <ListChecks aria-hidden="true" />
              <h3>Пока нет привычек</h3>
              <p>Добавь первую привычку, чтобы начать отслеживать прогресс.</p>
              <Button type="button" className="primary-action" aria-haspopup="dialog" disabled={cloudLoading || pending} onClick={openForm}>
                <Plus aria-hidden="true" /> Добавить привычку
              </Button>
            </Card>
          ) : (
            <ul className="habit-grid" role="list">
              {garden.habits.map((habit) => (
                <HabitCard key={habit.id} habit={habit} today={today} onComplete={() => void completeHabit(habit.id)} onDelete={() => { setAccountError(''); setDeleteTarget(habit) }} busy={pending || cloudLoading} />
              ))}
            </ul>
          )}
        </section>
      </main>

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open && !pending) setDeleteTarget(null) }}>
        <DialogContent className="habit-dialog" showCloseButton={false}>
          <DialogTitle>Удалить привычку?</DialogTitle>
          <DialogDescription>«{deleteTarget?.name}» и вся история её выполнения будут удалены. Статистика пересчитается. Это действие нельзя отменить.</DialogDescription>
          {accountError && <p role="alert">{accountError}</p>}
          <div className="form-actions"><Button variant="outline" disabled={pending} onClick={() => setDeleteTarget(null)}>Отмена</Button><Button disabled={pending} onClick={() => void removeHabit()}>{pending ? 'Удаляем…' : 'Удалить привычку'}</Button></div>
        </DialogContent>
      </Dialog>
      <Dialog
        open={formOpen}
        onOpenChange={(open) => { if (!creating) setFormOpen(open) }}
      >
        <DialogContent
          className="habit-dialog"
          showCloseButton={false}
          onInteractOutside={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            const trigger = formTrigger.current
            const focusTarget = trigger?.isConnected ? trigger : headerButton.current
            focusTarget?.focus()
          }}
        >
          <form onSubmit={(event) => void createHabit(event)} noValidate>
            <div className="dialog-heading">
              <DialogTitle>Добавить привычку</DialogTitle>
              <DialogDescription>Дай привычке короткое понятное название.</DialogDescription>
            </div>
            <Label htmlFor="habit-name">Название привычки</Label>
            <Input
              ref={nameInput}
              id="habit-name"
              type="text"
              placeholder="Например, читать 20 минут"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                if (event.target.value.trim()) setNameError(false)
              }}
              required
              maxLength={200}
              aria-invalid={nameError}
              aria-describedby={nameError ? 'habit-name-error' : undefined}
            />
            {nameError && <p id="habit-name-error" className="error" role="alert">Введи название привычки.</p>}

            {formError && <p className="error" role="alert">{formError}</p>}
            <div className="form-actions">
              <Button type="button" className="primary-action" variant="outline" disabled={creating} onClick={() => setFormOpen(false)}>Отмена</Button>
              <Button type="submit" className="primary-action" disabled={creating}>Создать</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default App
