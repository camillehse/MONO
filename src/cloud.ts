import { createClient } from '@supabase/supabase-js'
import type { Habit } from './habits'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const supabase = url && key ? createClient(url, key) : null

export async function fetchCloudHabits(): Promise<Habit[]> {
  if (!supabase) throw new Error('Облачное хранилище не настроено')
  const { data, error } = await supabase.from('habits').select('id,name,flower_type,created_date,completed_dates').order('created_at')
  if (error) throw error
  return data.map((row) => ({ id: row.id, name: row.name, flowerType: row.flower_type, createdDate: row.created_date, completedDates: row.completed_dates }))
}

export async function addCloudHabits(habits: Habit[], userId: string) {
  if (!supabase) throw new Error('Облачное хранилище не настроено')
  const { error } = await supabase.from('habits').upsert(habits.map((habit) => ({
    id: habit.id, user_id: userId, name: habit.name, flower_type: habit.flowerType,
    created_date: habit.createdDate, completed_dates: habit.completedDates,
  })), { onConflict: 'user_id,id', ignoreDuplicates: true })
  if (error) throw error
}

export async function completeCloudHabit(id: string, date: string) {
  if (!supabase) throw new Error('Облачное хранилище не настроено')
  const { error } = await supabase.rpc('complete_habit', { habit_id: id, local_day: date, time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone })
  if (error) throw error
}

export async function deleteCloudHabit(id: string) {
  if (!supabase) throw new Error('Облачное хранилище не настроено')
  const { error } = await supabase.from('habits').delete().eq('id', id)
  if (error) throw error
}
