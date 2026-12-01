// Strava import for "Feed your shamrock" (shamrock.js).
// Strava keeps its client secret off the phone, so the app asks this function to swap a sign-in code
// (or a refresh token) for an access token, and to fetch the family's recent activities.
// Nothing is saved here: the tokens go back to the phone and stay there.
//
// Set up (Supabase dashboard):
//   1. Edge Functions > Secrets: STRAVA_CLIENT_ID and STRAVA_CLIENT_SECRET (from strava.com/settings/api).
//   2. Edge Functions > Deploy a new function > name "strava", paste this file, and turn OFF
//      "Verify JWT" (the app calls it with the publishable key, which is not a JWT).

const ORIGINS = ["https://pocketirishdance.com", "https://www.pocketirishdance.com", "http://localhost:8765"];

function cors(origin: string | null) {
  return {
    "Access-Control-Allow-Origin": origin && ORIGINS.includes(origin) ? origin : ORIGINS[0],
    "Access-Control-Allow-Headers": "content-type, apikey, authorization, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

Deno.serve(async (req) => {
  const h = cors(req.headers.get("origin"));
  if (req.method === "OPTIONS") return new Response(null, { headers: h });
  const out = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...h, "content-type": "application/json" } });
  if (req.method !== "POST") return out({ error: "POST only" }, 405);

  const id = Deno.env.get("STRAVA_CLIENT_ID"), secret = Deno.env.get("STRAVA_CLIENT_SECRET");
  if (!id || !secret) return out({ error: "not_set_up" }, 503);

  let body: { code?: string; refresh?: string; access?: string; after?: number; deauth?: boolean };
  try { body = await req.json(); } catch { return out({ error: "bad request" }, 400); }

  // 1. Get a fresh access token (from a new sign-in code, or the saved refresh token).
  let tok: { access_token?: string; refresh_token?: string; expires_at?: number; athlete?: { firstname?: string } } = {};
  if (body.code || body.refresh) {
    const form = new URLSearchParams({ client_id: id, client_secret: secret });
    if (body.code) { form.set("code", String(body.code).slice(0, 200)); form.set("grant_type", "authorization_code"); }
    else { form.set("refresh_token", String(body.refresh).slice(0, 200)); form.set("grant_type", "refresh_token"); }
    const r = await fetch("https://www.strava.com/oauth/token", { method: "POST", body: form });
    if (!r.ok) return out({ error: "strava_sign_in", status: r.status }, 401);
    tok = await r.json();
  } else if (body.access) {
    tok = { access_token: String(body.access).slice(0, 200) };
  } else return out({ error: "bad request" }, 400);

  // Disconnect: tell Strava to forget this app for the family.
  if (body.deauth) {
    await fetch("https://www.strava.com/oauth/deauthorize", { method: "POST", headers: { authorization: "Bearer " + tok.access_token } });
    return out({ ok: true });
  }

  // 2. Recent activities (last 60 days unless the app asks for less). Only what the import screen needs.
  const after = Math.max(Number(body.after) || 0, Math.floor(Date.now() / 1000) - 60 * 86400);
  const r = await fetch(`https://www.strava.com/api/v3/athlete/activities?per_page=60&after=${after}`, {
    headers: { authorization: "Bearer " + tok.access_token },
  });
  if (r.status === 401) return out({ error: "strava_sign_in", status: 401 }, 401);
  if (r.status === 429) return out({ error: "busy" }, 429);
  if (!r.ok) return out({ error: "strava", status: r.status }, 502);
  const list = await r.json();
  const activities = (Array.isArray(list) ? list : []).map((a) => ({
    id: String(a.id), name: String(a.name || "").slice(0, 120), type: a.sport_type || a.type || "",
    start: a.start_date_local || a.start_date || "", secs: Number(a.moving_time || a.elapsed_time) || 0,
  }));
  return out({
    tokens: tok.refresh_token ? { access: tok.access_token, refresh: tok.refresh_token, expires: tok.expires_at } : undefined,
    athlete: tok.athlete ? { firstname: tok.athlete.firstname || "" } : undefined,
    activities,
  });
});
