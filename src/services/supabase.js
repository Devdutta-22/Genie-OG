import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Map DB snake_case row -> UI camelCase gig object
export function mapRowToGig(row) {
  return {
    id: row.id,
    category: row.category,
    title: row.title,
    pickup: row.pickup,
    dropoff: row.dropoff,
    timeLimit: row.time_limit,
    amount: row.amount,
    poster: row.poster,
    runner: row.runner,
    status: row.status,
    step: row.step ?? 1,
    otp: row.otp,
    lat: row.lat ?? null,
    lng: row.lng ?? null,
    createdAt: row.created_at
  };
}

// Map UI camelCase gig object -> DB snake_case row
export function mapGigToRow(gig) {
  return {
    id: gig.id,
    category: gig.category,
    title: gig.title,
    pickup: gig.pickup,
    dropoff: gig.dropoff,
    time_limit: gig.timeLimit,
    amount: gig.amount,
    poster: gig.poster,
    runner: gig.runner || null,
    status: gig.status || 'OPEN',
    step: gig.step ?? 1,
    otp: gig.otp,
    lat: gig.lat ?? null,
    lng: gig.lng ?? null
  };
}
