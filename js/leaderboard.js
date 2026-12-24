const SUPABASE_URL = "https://uwwikqxmbsmxujxovxlr.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_HYj_Hn_qTzZEX4ILEJfqMg_1jd8EbDW";
const LEADERBOARD_ENDPOINT = SUPABASE_URL + "/rest/v1/leaderboard";
const CACHE_KEY = "may-nho.leaderboard.v1";
const LOCAL_KEY = "may-nho.local-scores.v1";
const TIMEOUT = 8000;
const COOLDOWN = 15000;
const MAX_ENTRIES = 50;

export function normalizeName(name) {
  return Array.from(String(name ?? "").trim()).slice(0, 16).join("");
}

function compareEntries(a, b) {
  const scoreDiff = Number(b?.score || 0) - Number(a?.score || 0);
  if (scoreDiff !== 0) return scoreDiff;
  const timeA = a?.created_at == null ? "" : String(a.created_at);
  const timeB = b?.created_at == null ? "" : String(b.created_at);
  return timeA.localeCompare(timeB);
}

function sanitizeEntries(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(item => item && typeof item === "object")
    .map(item => ({
      name: normalizeName(item.name) || "Ẩn danh",
      score: Math.max(0, Math.floor(Number(item.score) || 0)),
      created_at: item.created_at == null ? "" : String(item.created_at)
    }))
    .filter(item => item.score > 0)
    .sort(compareEntries)
    .slice(0, MAX_ENTRIES);
}

function readList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function offlineEntries(local = readList(LOCAL_KEY)) {
  return sanitizeEntries([...readList(CACHE_KEY), ...local]);
}

function saveLocalScore(name, score) {
  const local = sanitizeEntries([
    ...readList(LOCAL_KEY),
    { name, score, created_at: new Date().toISOString() }
  ]);
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(local));
  } catch {
    // Ignore storage quota/privacy mode failures.
  }
  return local;
}

export class Leaderboard {
  constructor() {
    this.entries = [];
    this.lastFetch = 0;
    this.online = false;
    this.lastLoadError = null;
    this.lastSubmitError = null;
  }

  async request(url, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT);
    try {
      const headers = {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Accept: "application/json",
        ...options.headers
      };
      return await fetch(url, { ...options, signal: controller.signal, headers });
    } finally {
      clearTimeout(timer);
    }
  }

  async load(force = false) {
    if (!force && Date.now() - this.lastFetch < COOLDOWN && this.entries.length) {
      return this.entries;
    }
    const queryUrl =
      LEADERBOARD_ENDPOINT +
      "?select=name,score,created_at&order=score.desc,created_at.asc&limit=" +
      MAX_ENTRIES;
    try {
      const r = await this.request(queryUrl, { cache: "no-store" });
      if (!r.ok) {
        const body = await r.text();
        this.lastLoadError = { status: r.status, body, message: "HTTP " + r.status };
        console.warn("Leaderboard GET failed", r.status, body);
        throw new Error("HTTP " + r.status);
      }
      const data = await r.json();
      const rows = sanitizeEntries(data);
      this.entries = rows;
      this.online = true;
      this.lastLoadError = null;
      this.lastFetch = Date.now();
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(rows));
      } catch {
        // Ignore storage failures.
      }
      return this.entries;
    } catch (error) {
      if (!(error instanceof Error && error.message.startsWith("HTTP "))) {
        this.lastLoadError = { status: 0, body: "", message: String(error) };
        console.warn("Leaderboard GET unavailable", error);
      }
      this.online = false;
      this.entries = offlineEntries();
      return this.entries;
    }
  }

  async submitScore(name, score) {
    const n = normalizeName(name);
    const s = Math.min(100000, Math.floor(Number(score)));
    if (!n || !Number.isFinite(s) || s <= 0) {
      return { status: "invalid" };
    }

    const rows = await this.load(true);
    if (!this.online) {
      const local = saveLocalScore(n, s);
      this.entries = offlineEntries(local);
      this.lastSubmitError = null;
      return { status: "offline" };
    }

    if (rows.length >= MAX_ENTRIES && s <= Number(rows[MAX_ENTRIES - 1].score)) {
      this.lastSubmitError = null;
      return { status: "not_ranked" };
    }

    try {
      const r = await this.request(LEADERBOARD_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Prefer: "return=minimal"
        },
        body: JSON.stringify({ name: n, score: s })
      });
      if (!r.ok) {
        const body = await r.text();
        this.lastSubmitError = { status: r.status, body, message: "HTTP " + r.status };
        console.warn("Leaderboard POST failed", r.status, body);
        saveLocalScore(n, s);
        return { status: "error", error: this.lastSubmitError };
      }
      this.lastSubmitError = null;
      await this.load(true);
      return { status: "submitted" };
    } catch (error) {
      this.lastSubmitError = { status: 0, body: "", message: String(error) };
      console.warn("Leaderboard POST unavailable", error);
      saveLocalScore(n, s);
      return { status: "error", error: this.lastSubmitError };
    }
  }
}