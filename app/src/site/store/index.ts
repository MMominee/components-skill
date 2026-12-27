// Picks the store: Supabase when the build has its address and public key, the sample store otherwise.
import { createSampleStore } from './sample';
import { createSupabaseStore } from './supabase';
import type { TeamStore } from './types';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const store: TeamStore = url && key ? createSupabaseStore(url, key) : createSampleStore();
