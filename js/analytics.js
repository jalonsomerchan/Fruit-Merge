// Anonymous aggregate analytics; no identity or gameplay input.
const events = new Set(["page_view","game_start","game_end","level_complete","hint_used","undo_used","restart","mode_daily","mode_normal","mode_training","mode_endless","mode_online","tutorial_completed","round_complete","challenge_complete","record_achieved","match_won","match_lost","word_solved","puzzle_solved"]);
let opened = false;
export function track(event, details = {}) {
  if (typeof window === "undefined" || location.origin !== "https://fruitmerge.alon.one" || !events.has(event)) return;
  if (navigator.doNotTrack === "1" || navigator.globalPrivacyControl === true) return;
  if (event === "page_view") {
    if (opened) return;
    opened = true;
  }
  const payload = { game_slug: "fruitmerge", event };
  if (details.mode === "normal" || details.mode === "daily") payload.mode = details.mode;
  if (["win", "loss", "abandoned"].includes(details.outcome)) payload.outcome = details.outcome;
  const integer = (n, lo, hi) => Number.isSafeInteger(n) && n >= lo && n <= hi;
  if (integer(details.level, 1, 1000000)) payload.level = details.level;
  if (integer(details.score, -1000000000, 1000000000)) payload.score = details.score;
  if (integer(details.duration_ms, 0, 86400000)) payload.duration_ms = details.duration_ms;
  try {
    void fetch("https://idbuslad-express-alonapi.apps-5.websson.cloud/analytics/v1/events", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store", keepalive: true
    }).catch(() => {});
  } catch { /* Analytics must never interrupt play. */ }
}
track("page_view");
