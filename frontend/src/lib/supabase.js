import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://aoekzpqlapbrzsyrfhec.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_9di_WZ1T0y2jiRGxwmwhNQ_9hgaMGop';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    flowType: 'pkce',
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
