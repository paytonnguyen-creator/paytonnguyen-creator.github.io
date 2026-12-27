"use client";
import Link from "next/link";
import { useMemo } from "react";
import { SKILLS } from "@/lib/domain/taxonomy";
import { BANDS, recommend } from "@/lib/engine/recommend";
import { ROLE_BY_ID } from "@/lib/domain/roles";
import { actions, useStore } from "@/lib/store";
import { EmptyState, LoadingState, PageHeader, useToast } from "../states";
import { Button } from "../ui/button";

export function SavedPage() {
  const { ready, ws } = useStore();
  const toast = useToast();
  const recs = useMemo(() => recommend(ws.profile, ws.weights, ws.signals), [ws]);
  if (!ready) return <LoadingState />;
  const saved = ws.saved.map((id) => recs.find((r) => r.role.id === id)).filter((r) => !!r);
  return (
    <>
      <PageHeader title="Saved" lead="Careers and small steps you wanted to keep." />
      {!saved.length && !ws.steps.length ? <EmptyState title="Nothing saved yet" body="Save a career from Discover, or save a next step from any pathway."><Button asChild variant="primary"><Link href="/discover">Open Discover</Link></Button></EmptyState> : (
        <div className="grid gap-x-14 gap-y-12 lg:grid-cols-[1.4fr_1fr]">
          <section><h2 className="mb-3 text-xl">Careers</h2>{saved.length ? <ul className="divide-y border-y">{saved.map((r) => <li key={r.role.id} className="flex items-start justify-between gap-4 py-4"><div><Link href={`/paths/${r.role.id}`} className="link text-lg">{r.role.label}</Link><p className="text-sm text-mute">{BANDS[r.band].label}</p><p className="mt-1 text-[15px] text-ink-2">{r.why}</p></div><Button size="sm" variant="quiet" aria-label={`Remove ${r.role.label}`} onClick={() => { actions.toggleSave(r.role.id); toast({ text: `${r.role.label} removed`, undo: () => actions.toggleSave(r.role.id) }); }}>Remove</Button></li>)}</ul> : <p className="text-ink-2">No careers saved.</p>}</section>
          <section><h2 className="mb-3 text-xl">Next steps</h2>{ws.steps.length ? <ul className="divide-y border-y">{ws.steps.map((s) => <li key={s.id} className="py-4"><p className="font-medium">{SKILLS[s.skillId].label}</p><p className="mt-0.5 text-[15px] text-ink-2">{SKILLS[s.skillId].nextStep}</p><div className="mt-1.5 flex items-center justify-between gap-3">{s.roleId && ROLE_BY_ID[s.roleId] ? <Link className="link text-sm" href={`/paths/${s.roleId}`}>For {ROLE_BY_ID[s.roleId].label}</Link> : <span />}<Button size="sm" variant="quiet" aria-label={`Remove step for ${SKILLS[s.skillId].label}`} onClick={() => { actions.removeStep(s.skillId); toast({ text: "Step removed", undo: () => actions.addStep(s.skillId, s.roleId) }); }}>Remove</Button></div></li>)}</ul> : <p className="text-ink-2">Pathways and Identity Studio suggest small steps you can save here.</p>}</section>
        </div>
      )}
    </>
  );
}
