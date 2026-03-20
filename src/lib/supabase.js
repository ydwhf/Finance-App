import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Hubungkan ke Supabase.
// Catatan: Jika supabaseAnonKey belum ada di .env, kita tidak akan error di awal, cuma database tidak bisa diakses
export const supabase = createClient(supabaseUrl || 'https://placeholder.supabase.co', supabaseAnonKey || 'placeholder')
