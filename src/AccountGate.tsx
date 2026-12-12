import { useEffect, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from './cloud'
import App from './App'

function authMessage(message: string) {
  if (/invalid login credentials/i.test(message)) return 'Неверный email или пароль.'
  if (/email not confirmed/i.test(message)) return 'Подтверди email по ссылке из письма.'
  if (/already registered/i.test(message)) return 'Этот email уже зарегистрирован. Попробуй войти.'
  if (/rate limit|too many/i.test(message)) return 'Слишком много попыток. Попробуй немного позже.'
  return 'Не удалось выполнить запрос. Проверь соединение и настройки Supabase.'
}

export default function AccountGate() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(Boolean(supabase))
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!supabase) return
    let alive = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, current) => {
      if (alive) { setSession(current); setLoading(false) }
    })
    void supabase.auth.getSession().then(({ data, error }) => {
      if (alive) { setSession(data.session); setLoading(false); if (error) setError(authMessage(error.message)) }
    }).catch(() => { if (alive) { setLoading(false); setError('Не удалось проверить вход. Обнови страницу.') } })
    return () => { alive = false; subscription.unsubscribe() }
  }, [])

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy || !supabase) return
    setBusy(true); setError(''); setNotice('')
    try {
      const result = mode === 'signup'
        ? await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: window.location.origin + window.location.pathname } })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (result.error) { setError(authMessage(result.error.message)); return }
      setPassword('')
      if (mode === 'signup' && !result.data.session) setNotice('Проверь почту: отправлена ссылка для подтверждения email. После подтверждения войди в MONO.')
    } catch { setError('Нет соединения с сервером. Попробуй ещё раз.') }
    finally { setBusy(false) }
  }

  if (!supabase) return <App />
  if (loading) return <main className="account-loading" role="status">MONO · Проверяем вход…</main>
  if (session) return <App key={session.user.id} user={session.user} />
  return <main className="auth-layout">
    <section className="auth-story"><a className="brand" href="#">MONO</a><div><p className="eyebrow">МЕНЬШЕ ШУМА. БОЛЬШЕ РИТМА.</p><h1>Маленькие шаги.<br />Твои перемены.</h1><p>Привычки, история и прогресс — в одном спокойном пространстве.</p></div><p>Твой ритм, где бы ты ни была.</p></section>
    <section className="auth-panel" aria-labelledby="auth-title"><p className="eyebrow">ТВОЁ ПРОСТРАНСТВО</p><h2 id="auth-title">{mode === 'login' ? 'С возвращением' : 'Начни с себя'}</h2><p>{mode === 'login' ? 'Войди, чтобы продолжить свой путь.' : 'Создай аккаунт и сохрани свои привычки.'}</p>
      <div className="auth-tabs"><Button variant={mode === 'login' ? 'default' : 'ghost'} disabled={busy} onClick={() => { setMode('login'); setError(''); setNotice('') }}>Вход</Button><Button variant={mode === 'signup' ? 'default' : 'ghost'} disabled={busy} onClick={() => { setMode('signup'); setError(''); setNotice('') }}>Регистрация</Button></div>
      <form onSubmit={(event) => void submit(event)}><Label htmlFor="account-email">Email</Label><Input id="account-email" type="email" autoComplete="email" value={email} required maxLength={254} onChange={(event) => setEmail(event.target.value)} disabled={busy} />
        <Label htmlFor="account-password">Пароль</Label><Input id="account-password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={8} maxLength={128} value={password} required onChange={(event) => setPassword(event.target.value)} disabled={busy} /><p className="auth-hint">Не менее 8 символов.</p>
        {error && <p role="alert" className="error">{error}</p>}{notice && <p role="status">{notice}</p>}
        <Button type="submit" disabled={busy}>{busy ? 'Подождите…' : mode === 'login' ? 'Войти' : 'Создать аккаунт'}</Button>
      </form><p className="auth-footnote">Привычки сохраняются в твоём аккаунте и доступны после входа на другом устройстве.</p>
    </section>
  </main>
}
