"use client";
import { ChevronDown, ChevronUp, RotateCcw } from "lucide-react";
import { DEFAULT_WEIGHTS, type Workspace } from "@/lib/domain/schema";
import { INTEREST_IDS, INTERESTS } from "@/lib/domain/taxonomy";
import { affinities, type PartKey } from "@/lib/engine/recommend";
import { track } from "@/lib/analytics/track";
import { actions } from "@/lib/store";
import { ConfirmDialog } from "../ui/dialog";
import { Button } from "../ui/button";
import { Chip, Slider } from "../ui/controls";

const LABELS: [PartKey, string][] = [["skills", "Evidence I already have"], ["interests", "Subjects I like"], ["work", "Work I enjoy"], ["goals", "Goals I set"]];
export function Criteria({ ws }: { ws: Workspace }) {
  const total = Object.values(ws.weights).reduce((a, b) => a + b, 0);
  const learned = affinities(ws.signals).slice(0, 6);
  const changed = ws.signals.length > 0 || ws.dismissed.length > 0 || LABELS.some(([k]) => ws.weights[k] !== DEFAULT_WEIGHTS[k]);
  return (
    <div className="space-y-7">
      <section>
        <h2 className="text-base">What should matter most?</h2>
        <p className="mb-4 mt-1 text-sm text-mute">The order updates as you move these.</p>
        <div className="space-y-3">{LABELS.map(([k, label]) => <Slider key={k} label={label} value={ws.weights[k]} valueText={total ? `${Math.round((ws.weights[k] / total) * 100)}%` : "0%"} onChange={(n) => actions.weights({ [k]: n })} onCommit={() => track("recommendation_criteria_changed", { action: "weights" })} />)}</div>
        {total === 0 && <p role="status" className="mt-2 text-sm text-caution">Everything is at zero, so careers are in alphabetical order.</p>}
      </section>
      <section><h2 className="mb-3 text-base">Interests</h2><div className="flex flex-wrap gap-2">{INTEREST_IDS.map((i) => { const on = ws.profile.interests.includes(i); return <Chip key={i} on={on} onClick={() => { actions.profile({ interests: on ? ws.profile.interests.filter((x) => x !== i) : [...ws.profile.interests, i] }); track("recommendation_criteria_changed", { action: "interests" }); }}>{INTERESTS[i].label}</Chip>; })}</div></section>
      <section>
        <h2 className="text-base">Changes from your feedback</h2>
        {learned.length ? <ul className="mt-2 space-y-1 text-[15px]">{learned.map((a) => <li key={a.tag} className="flex items-center gap-2">{a.value > 0 ? <ChevronUp className="size-4 text-accent" aria-hidden /> : <ChevronDown className="size-4 text-mute" aria-hidden />}{a.label}<span className="text-sm text-mute">{a.value > 0 ? "counts more" : "counts less"}</span></li>)}</ul> : <p className="mt-1 text-sm text-mute">None yet. Saving, dismissing and asking for similar careers will show here.</p>}
      </section>
      <ConfirmDialog title="Reset your preferences?" body="Sliders return to their starting point, feedback is cleared and removed careers come back. Your profile and saved careers stay." action="Reset preferences" onConfirm={() => { actions.resetPreferences(); track("recommendation_criteria_changed", { action: "reset" }); }} trigger={<Button size="sm" disabled={!changed}><RotateCcw />Reset preferences</Button>} />
    </div>
  );
}
