// Friends settings. Fill these in from Supabase > Project Settings > API Keys.
// The URL and the publishable (anon) key are meant to be public; the privacy rules live in the database.
// Never put the secret or service_role key here.
// While these are empty, the Friends tab shows "coming soon".
window.PID_CONFIG = {
  supabaseUrl: "https://eqpqvptaopegsttpfade.supabase.co",
  // The live website. The iPhone app uses it for invite links and fresh feis listings.
  publicUrl: "https://pocketirishdance.com/",
  // Apple's App Review team signs in with this test account and a password (they can't get
  // emailed codes). Create it in Supabase > Authentication > Users > Add user, with "Auto Confirm".
  reviewEmail: "appreview@pocketirishdance.com",
  supabaseKey: "sb_publishable_ksEd6ieOR9KlTBLD22xtNg_Pgaxx-rh"
};
