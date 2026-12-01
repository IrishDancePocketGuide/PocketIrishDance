// Friends settings. Fill these in from Supabase > Project Settings > API Keys.
// The URL and the publishable (anon) key are meant to be public; the privacy rules live in the database.
// Never put the secret or service_role key here.
// While these are empty, the Friends tab shows "coming soon".
window.PID_CONFIG = {
  supabaseUrl: "https://eqpqvptaopegsttpfade.supabase.co",
  supabaseKey: "sb_publishable_ksEd6ieOR9KlTBLD22xtNg_Pgaxx-rh",
  // Strava import in Feed your shamrock: the Client ID from strava.com/settings/api (public; the secret lives
  // only in Supabase). Empty means the app says "coming soon". See supabase/functions/strava/index.ts.
  stravaClientId: ""
};
