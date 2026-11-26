import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://aoekzpqlapbrzsyrfhec.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_9di_WZ1T0y2jiRGxwmwhNQ_9hgaMGop';

export const BUCKET_NAME = 'game-files';
export const REMOTE_FOLDER = 'games';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export function getPublicGameUrl(fileName) {
  const { data } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(`${REMOTE_FOLDER}/${fileName}`);
  return data?.publicUrl || '';
}
