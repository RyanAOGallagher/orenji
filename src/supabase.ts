import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
);

// Every player gets a silent anonymous account, kept in localStorage, so they can own (and rename) their drawings.
export const accessToken = async (): Promise<string> => {
  const { data } = await supabase.auth.getSession();
  if (data.session) return data.session.access_token;
  const { data: anon, error } = await supabase.auth.signInAnonymously();
  if (error || !anon.session) throw error ?? new Error('No session');
  return anon.session.access_token;
};
