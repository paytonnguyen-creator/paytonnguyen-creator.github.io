"use client";
import { useSyncExternalStore } from "react";
import { setDemoMode } from "./analytics/track";
import { PERSONAS, type Persona } from "./domain/personas";
import { DEFAULT_WEIGHTS, emptyWorkspace, WorkspaceSchema, type DismissReason, type Profile, type Workspace } from "./domain/schema";
import type { SkillId } from "./domain/taxonomy";

/* The workspace lives on this device. Demonstration mode writes to its own key,
 * so trying a sample profile can never touch a person's real one. */

type Mode = "self" | Persona["id"];
export type State = { ready: boolean; mode: Mode; ws: Workspace; storageFailed: boolean };

const SELF_KEY = "career-signal:workspace";
const DEMO_KEY = "career-signal:demo-workspace";
const MODE_KEY = "career-signal:mode";
const SERVER: State = { ready: false, mode: "self", ws: emptyWorkspace(), storageFailed: false };

let state: State = SERVER;
const listeners = new Set<() => void>();
const keyFor = (m: Mode) => (m === "self" ? SELF_KEY : DEMO_KEY);
const emit = () => listeners.forEach((l) => l());

export function parseWorkspace(raw: string | null): Workspace | null {
  if (!raw) return null;
  try { const r = WorkspaceSchema.safeParse(JSON.parse(raw)); return r.success ? r.data : null; } catch { return null; }
}
function personaWorkspace(id: Persona["id"]): Workspace {
  const p = PERSONAS.find((x) => x.id === id)!;
  return { ...emptyWorkspace(), profile: structuredClone(p.profile), onboarding: { step: 4, completedAt: Date.now() } };
}
function load(): State {
  let mode: Mode = "self", ws: Workspace | null = null;
  try {
    const m = localStorage.getItem(MODE_KEY);
    if (PERSONAS.some((p) => p.id === m)) mode = m as Mode;
    ws = parseWorkspace(localStorage.getItem(keyFor(mode)));
  } catch { /* handled by the fallback below */ }
  setDemoMode(mode !== "self");
  return { ready: true, mode, ws: ws ?? (mode === "self" ? emptyWorkspace() : personaWorkspace(mode)), storageFailed: false };
}
function commit(next: State) {
  let storageFailed = false;
  try { localStorage.setItem(MODE_KEY, next.mode); localStorage.setItem(keyFor(next.mode), JSON.stringify(next.ws)); } catch { storageFailed = true; }
  setDemoMode(next.mode !== "self");
  state = { ...next, storageFailed };
  emit();
}
function subscribe(l: () => void) {
  if (!state.ready) state = load();
  listeners.add(l);
  const onStorage = (e: StorageEvent) => { if (e.key === null || e.key === MODE_KEY || e.key === keyFor(state.mode)) { state = load(); emit(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(l); window.removeEventListener("storage", onStorage); };
}
export const useStore = (): State => useSyncExternalStore(subscribe, () => state, () => SERVER);
export const getState = () => state;
const update = (fn: (ws: Workspace) => Workspace) => commit({ ...state, ws: fn(state.ws) });
const uid = () => crypto.randomUUID();

export const actions = {
  profile: (patch: Partial<Profile>) => update((ws) => ({ ...ws, profile: { ...ws.profile, ...patch } })),
  step: (step: number) => update((ws) => ({ ...ws, onboarding: { ...ws.onboarding, step } })),
  complete: () => update((ws) => ({ ...ws, onboarding: { step: 4, completedAt: ws.onboarding.completedAt ?? Date.now() } })),
  weights: (w: Partial<Workspace["weights"]>) => update((ws) => ({ ...ws, weights: { ...ws.weights, ...w } })),

  toggleSave: (id: string) => update((ws) => {
    const on = !ws.saved.includes(id);
    const signals = ws.signals.filter((s) => !(s.roleId === id && s.kind === "save"));
    return { ...ws, saved: on ? [...ws.saved, id] : ws.saved.filter((x) => x !== id), signals: on ? [...signals, { roleId: id, kind: "save", at: Date.now() }] : signals };
  }),
  dismiss: (id: string, reason: DismissReason) => update((ws) => ({
    ...ws, dismissed: [...new Set([...ws.dismissed, id])], saved: ws.saved.filter((x) => x !== id),
    signals: [...ws.signals.filter((s) => s.roleId !== id), { roleId: id, kind: "dismiss", reason, at: Date.now() }],
  })),
  restore: (id: string) => update((ws) => ({ ...ws, dismissed: ws.dismissed.filter((x) => x !== id), signals: ws.signals.filter((s) => !(s.roleId === id && s.kind === "dismiss")) })),
  moreLike: (id: string) => update((ws) => ({ ...ws, signals: [...ws.signals.filter((s) => !(s.roleId === id && s.kind === "more")), { roleId: id, kind: "more", at: Date.now() }] })),
  undoMoreLike: (id: string) => update((ws) => ({ ...ws, signals: ws.signals.filter((s) => !(s.roleId === id && s.kind === "more")) })),
  resetPreferences: () => update((ws) => ({ ...ws, weights: { ...DEFAULT_WEIGHTS }, signals: [], dismissed: [] })),

  addStep: (skillId: SkillId, roleId?: string) => update((ws) => (ws.steps.some((s) => s.skillId === skillId) ? ws : { ...ws, steps: [...ws.steps, { id: uid(), skillId, roleId, at: Date.now() }] })),
  removeStep: (skillId: SkillId) => update((ws) => ({ ...ws, steps: ws.steps.filter((s) => s.skillId !== skillId) })),

  saveNarrative: (n: { id?: string; lensId: string; name: string; edits: Workspace["narratives"][number]["edits"] }): string => {
    const id = n.id ?? uid();
    update((ws) => ({ ...ws, narratives: [...ws.narratives.filter((x) => x.id !== id), { ...n, id, updatedAt: Date.now() }], activeNarrativeId: ws.activeNarrativeId ?? id }));
    return id;
  },
  deleteNarrative: (id: string) => update((ws) => ({ ...ws, narratives: ws.narratives.filter((n) => n.id !== id), activeNarrativeId: ws.activeNarrativeId === id ? null : ws.activeNarrativeId })),
  develop: (id: string) => update((ws) => ({ ...ws, activeNarrativeId: id })),

  feedback: (f: Pick<Workspace["feedback"][number], "topic" | "rating" | "text">) => update((ws) => ({ ...ws, feedback: [...ws.feedback, { ...f, id: uid(), at: Date.now() }].slice(-100) })),

  startDemo: (id: Persona["id"]) => commit({ ...state, ready: true, mode: id, ws: personaWorkspace(id) }),
  exitDemo: () => {
    try { localStorage.removeItem(DEMO_KEY); } catch { /* nothing stored */ }
    let ws: Workspace | null = null;
    try { ws = parseWorkspace(localStorage.getItem(SELF_KEY)); } catch { /* start empty */ }
    commit({ ...state, mode: "self", ws: ws ?? emptyWorkspace() });
  },
  deleteEverything: () => commit({ ...state, ws: emptyWorkspace() }),
};
