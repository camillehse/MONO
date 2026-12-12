const url = process.env.VITE_SUPABASE_URL
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
let valid = false
try { valid = new URL(url).protocol === 'https:' } catch {}
if (!valid || !key?.startsWith('sb_publishable_')) {
  console.error('Публикация остановлена: нужны HTTPS VITE_SUPABASE_URL и публичный sb_publishable_ ключ. Не используйте service_role или secret key.')
  process.exit(1)
}
