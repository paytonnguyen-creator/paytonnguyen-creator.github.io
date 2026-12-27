"use client";
import { EventSchema, type AnalyticsEvent, type EventName, type EventProps } from "./events";

const EVENTS_KEY = "career-signal:events";
const OFF_KEY = "career-signal:analytics-off";
const SESSION_KEY = "career-signal:session";
const MAX_LOCAL = 1000;
const IDLE_MS = 30 * 60 * 1000;
const serverEnabled = process.env.NEXT_PUBLIC_SERVER_FEATURES === "1";

/* A session is a random value that lasts until 30 minutes pass without an
 * event. It is not derived from the person or the device. */
function sessionId(now: number): string {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    const old = raw ? (JSON.parse(raw) as { id: string; last: number }) : null;
    const id = old && now - old.last < IDLE_MS ? old.id : crypto.randomUUID().replace(/-/g, "").slice(0, 20);
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id, last: now }));
    return id;
  } catch { return "unavailable0"; }
}

export function analyticsOn(): boolean {
  if (typeof window === "undefined") return false;
  try { if (localStorage.getItem(OFF_KEY) === "1") return false; } catch { return false; }
  // Global Privacy Control is treated as an opt out.
  return !(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
}
export function setAnalytics(on: boolean) {
  try {
    if (on) localStorage.removeItem(OFF_KEY);
    else { localStorage.setItem(OFF_KEY, "1"); clearEvents(); }
  } catch { /* Storage is unavailable, so nothing is being recorded either. */ }
}

export function readEvents(): AnalyticsEvent[] {
  try {
    const list = JSON.parse(localStorage.getItem(EVENTS_KEY) ?? "[]");
    return Array.isArray(list) ? list.filter((e) => EventSchema.safeParse(e).success) : [];
  } catch { return []; }
}
export function clearEvents() { queue = []; try { localStorage.removeItem(EVENTS_KEY); } catch { /* nothing stored */ } }

let queue: AnalyticsEvent[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;
function flush() {
  if (timer) clearTimeout(timer);
  timer = null;
  if (!queue.length) return;
  const body = JSON.stringify({ events: queue.splice(0, 50) });
  // Analytics must never interrupt the product, so failures are dropped.
  fetch("/api/events", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
}

let demoMode = false;
export const setDemoMode = (on: boolean) => { demoMode = on; };

export function track<N extends EventName>(name: N, props: EventProps<N>) {
  if (!analyticsOn()) return;
  const now = Date.now();
  const event = { name, props: props as Record<string, unknown>, session: sessionId(now), mode: demoMode ? ("demo" as const) : ("self" as const), at: now };
  const ok = EventSchema.safeParse(event);
  if (!ok.success) { if (process.env.NODE_ENV !== "production") console.error("Rejected analytics event", ok.error.issues); return; }
  try { localStorage.setItem(EVENTS_KEY, JSON.stringify([...readEvents(), ok.data].slice(-MAX_LOCAL))); } catch { /* full or blocked */ }
  if (serverEnabled) {
    queue.push(ok.data);
    timer ??= setTimeout(flush, 4000);
  }
}
if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(); });
