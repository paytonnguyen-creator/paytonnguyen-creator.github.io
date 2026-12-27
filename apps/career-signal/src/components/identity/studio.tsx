"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Pencil, Trash2, TriangleAlert } from "lucide-react";
import { LIMITS, NARRATIVE_FIELDS, type NarrativeField, type SavedNarrative } from "@/lib/domain/schema";
import { checkClaims } from "@/lib/engine/claims";
import { buildNarrative, LENS_BY_ID, LENSES, rankNarratives, SUPPORT, type Narrative, type Support } from "@/lib/engine/narrative";
import { track } from "@/lib/analytics/track";
import { actions, useStore } from "@/lib/store";
import { cn } from "@/lib/cn";
import { EvidenceItem, EvidenceMark, lineFor } from "../evidence";
import { StepButton } from "../paths/role-detail";
import { EmptyState, LoadingState, PageHeader, useToast } from "../states";
import { Button } from "../ui/button";
import { Chip } from "../ui/controls";
import { ConfirmDialog } from "../ui/dialog";
import { AiDraft } from "./ai-draft";

const FIELDS: Record<NarrativeField, { label: string; help: string; rows: number; max: number }> = {
  headline: { label: "Professional headline", help: "One line that says who you are and where you are pointed.", rows: 3, max: 240 },
  value: { label: "Value proposition", help: "What a team would gain from you.", rows: 4, max: LIMITS.narrativeText },
  linkedin: { label: "LinkedIn headline", help: "LinkedIn allows 220 characters.", rows: 2, max: 220 },
  intro: { label: "Interview introduction", help: "Read it aloud. About thirty to forty five seconds is comfortable.", rows: 7, max: LIMITS.narrativeText },
};
type Draft = { id?: string; lensId: string; name: string; edits: SavedNarrative["edits"] };
const generated = new Set<string>();

export function IdentityStudio() {
  const { ready, ws, mode } = useStore();
  const ranked = useMemo(() => rankNarratives(ws.profile), [ws.profile]);
  const [chosen, setChosen] = useState<string[] | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  useEffect(() => { setChosen(null); setDraft(null); }, [mode]);
  const shown = (chosen ?? ranked.slice(0, 2).map((n) => n.lens.id)).map((id) => ranked.find((n) => n.lens.id === id)!);
  const hasProfile = ws.profile.disciplines.length > 0 || ws.profile.minors.length > 0 || ws.profile.experiences.length > 0;
  const key = shown.map((n) => n.lens.id).join();
  useEffect(() => {
    if (!ready || !hasProfile) return;
    for (const lensId of key.split(",").filter(Boolean)) if (!generated.has(lensId)) { generated.add(lensId); track("positioning_generated", { lensId }); }
  }, [ready, hasProfile, key]);

  if (!ready) return <LoadingState />;
  if (!hasProfile) return <><PageHeader title="Identity Studio" /><EmptyState title="There is nothing to position yet" body="Each positioning is built from what you study and what you have done. Add at least one and come back."><Button asChild variant="primary"><Link href="/start">Set up my profile</Link></Button></EmptyState></>;
  if (draft) return <Editor key={draft.id ?? draft.lensId} draft={draft} onClose={() => setDraft(null)} onSaved={(id) => setDraft((d) => d && { ...d, id })} />;

  const ids = shown.map((n) => n.lens.id);
  const edit = (lensId: string) => { setDraft({ lensId, name: LENS_BY_ID[lensId].label, edits: {} }); window.scrollTo({ top: 0 }); };
  return (
    <>
      <PageHeader title="Identity Studio" lead="The same background can be told in several honest ways. Compare a few, then develop the one that feels most like you." />
      {ws.narratives.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-3 text-xl">Your versions</h2>
          <ul className="divide-y border-y">
            {[...ws.narratives].sort((a, b) => b.updatedAt - a.updatedAt).filter((n) => LENS_BY_ID[n.lensId]).map((n) => (
              <li key={n.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0"><p className="font-semibold">{n.name}</p><p className="text-sm text-mute">{LENS_BY_ID[n.lensId].label}. Updated {new Date(n.updatedAt).toLocaleDateString()}</p></div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Button size="sm" variant={ws.activeNarrativeId === n.id ? "on" : "secondary"} aria-pressed={ws.activeNarrativeId === n.id} onClick={() => actions.develop(n.id)}>{ws.activeNarrativeId === n.id ? "Developing this one" : "Develop this one"}</Button>
                  <Button size="sm" variant="quiet" aria-label={`Edit ${n.name}`} onClick={() => setDraft({ id: n.id, lensId: n.lensId, name: n.name, edits: n.edits })}><Pencil />Edit</Button>
                  <ConfirmDialog title={`Delete ${n.name}?`} body="This version and its edits will be removed from this device." action="Delete version" onConfirm={() => actions.deleteNarrative(n.id)} trigger={<Button size="icon" variant="quiet" aria-label={`Delete ${n.name}`}><Trash2 /></Button>} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <fieldset className="mb-6"><legend className="text-sm font-semibold">Compare up to three directions</legend><p className="mb-2.5 mt-0.5 text-sm text-mute">Listed by how much evidence and interest you already have for each.</p><div className="flex flex-wrap gap-2">{ranked.map((n) => { const on = ids.includes(n.lens.id); return <Chip key={n.lens.id} on={on} disabled={on ? ids.length === 1 : ids.length >= 3} onClick={() => setChosen(on ? ids.filter((x) => x !== n.lens.id) : [...ids, n.lens.id])}>{n.lens.label}</Chip>; })}</div></fieldset>
      <ul className="mb-6 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink-2">{(Object.keys(SUPPORT) as Support[]).map((s) => <li key={s} className="flex items-center gap-2"><EvidenceMark line={lineFor(s)} /><span><span className="font-medium text-ink">{SUPPORT[s].label}.</span> {SUPPORT[s].note}</span></li>)}</ul>
      <div className={cn("grid items-start gap-5", shown.length === 2 && "lg:grid-cols-2", shown.length === 3 && "lg:grid-cols-3")}>{shown.map((n) => <NarrativeColumn key={n.lens.id} n={n} narrow={shown.length === 3} onEdit={() => edit(n.lens.id)} />)}</div>
    </>
  );
}

const H = ({ children }: { children: React.ReactNode }) => <h3 className="mb-2 mt-6 text-sm">{children}</h3>;
function NarrativeColumn({ n, narrow, onEdit }: { n: Narrative; narrow: boolean; onEdit: () => void }) {
  return (
    <article className="card rise p-5 sm:p-6" aria-labelledby={`n-${n.lens.id}`}>
      <p id={`n-${n.lens.id}`} className="font-medium text-accent-deep">{n.lens.label}</p>
      <h2 className={cn("mt-2 leading-snug", narrow ? "text-lg" : "text-xl")}>{n.fields.headline}</h2>
      <p className="mt-3 text-ink-2">{n.fields.value}</p>
      <Button variant="primary" className="mt-5" onClick={onEdit}><Pencil />Edit this version</Button>
      <H>What it rests on</H>
      <ul className="space-y-2.5">{n.statements.map((s) => <EvidenceItem key={s.text} line={lineFor(s.support)} source={s.sources.length ? s.sources.join(", ") : undefined}>{s.text}</EvidenceItem>)}</ul>
      <H>Where it points</H>
      <ul className="space-y-1">{n.roles.map((r) => <li key={r.id}><Link href={`/paths/${r.id}`} className="link">{r.label}</Link></li>)}</ul>
      <p className="mt-2 text-sm text-mute">{n.industries.join(", ")}</p>
      <H>What people may question</H>
      <ul className="list-disc space-y-1.5 pl-5 text-[15px] text-ink-2 marker:text-line-strong">{n.weaknesses.map((w) => <li key={w}>{w}</li>)}</ul>
      <H>How to prove it</H>
      <ul className="space-y-3 text-[15px] text-ink-2">{n.proof.map((p) => <li key={p.text}>{p.text}{p.skill && <span className="mt-1.5 block"><StepButton skillId={p.skill} /></span>}</li>)}</ul>
      <details className="mt-6 border-t pt-4"><summary className="min-h-8 font-medium">LinkedIn headline and interview introduction</summary><H>LinkedIn headline</H><p className="text-[15px] text-ink-2">{n.fields.linkedin}</p><H>Interview introduction</H><p className="text-[15px] text-ink-2">{n.fields.intro}</p></details>
    </article>
  );
}

function Editor({ draft, onClose, onSaved }: { draft: Draft; onClose: () => void; onSaved: (id: string) => void }) {
  const { ws } = useStore();
  const toast = useToast();
  const n = useMemo(() => buildNarrative(LENS_BY_ID[draft.lensId], ws.profile), [draft.lensId, ws.profile]);
  const [name, setName] = useState(draft.name);
  const [edits, setEdits] = useState(draft.edits);
  const [clean, setClean] = useState(JSON.stringify([draft.name, draft.edits]));
  const dirty = JSON.stringify([name, edits]) !== clean;
  const set = (f: NarrativeField, v: string) => setEdits((e) => { const next = { ...e }; if (v === n.fields[f]) delete next[f]; else next[f] = v; return next; });
  const full = !draft.id && ws.narratives.length >= LIMITS.savedVersions;
  const save = (asNew: boolean) => {
    const isNew = asNew || !draft.id;
    const finalName = (name.trim() || n.lens.label).slice(0, 60);
    const id = actions.saveNarrative({ id: isNew ? undefined : draft.id, lensId: draft.lensId, name: finalName, edits });
    if (isNew) track("positioning_saved", { lensId: draft.lensId });
    setName(finalName); setClean(JSON.stringify([finalName, edits])); onSaved(id);
    toast({ text: isNew ? "Version saved" : "Changes saved" });
  };
  useEffect(() => { if (!dirty) return; const warn = (e: BeforeUnloadEvent) => e.preventDefault(); window.addEventListener("beforeunload", warn); return () => window.removeEventListener("beforeunload", warn); }, [dirty]);

  return (
    <>
      <PageHeader title={`Edit ${n.lens.label.toLowerCase()}`} lead="Make it sound like you. The check under each box points out claims your profile does not support yet." >
        {dirty ? <ConfirmDialog title="Leave without saving?" body="Your unsaved edits to this version will be lost." action="Leave without saving" onConfirm={onClose} trigger={<Button variant="quiet">Back to comparison</Button>} /> : <Button variant="quiet" onClick={onClose}>Back to comparison</Button>}
      </PageHeader>
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-7">
          <div><label htmlFor="vname" className="mb-1.5 block text-sm font-semibold">Version name</label><input id="vname" className="field max-w-sm" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} /></div>
          <AiDraft lensId={draft.lensId} profile={ws.profile} onUse={(d) => { for (const f of NARRATIVE_FIELDS) set(f, d[f]); toast({ text: "Draft added. Review it before saving.", undo: () => setEdits(edits) }); }} />
          {NARRATIVE_FIELDS.map((f) => {
            const value = edits[f] ?? n.fields[f];
            const flags = checkClaims(value, ws.profile);
            const m = FIELDS[f];
            return (
              <div key={f}>
                <div className="mb-1.5 flex items-baseline justify-between gap-3"><label htmlFor={`f-${f}`} className="text-sm font-semibold">{m.label}</label>{edits[f] !== undefined && <button type="button" className="link text-sm" aria-label={`Restore the original ${m.label.toLowerCase()}`} onClick={() => set(f, n.fields[f])}>Restore original</button>}</div>
                <textarea id={`f-${f}`} rows={m.rows} maxLength={m.max} className="field leading-relaxed" value={value} aria-describedby={`h-${f}`} onChange={(e) => set(f, e.target.value)} onBlur={() => { if (edits[f] !== undefined && edits[f] !== draft.edits[f]) track("positioning_edited", { lensId: draft.lensId, field: f }); }} />
                <p id={`h-${f}`} className="mt-1 flex justify-between gap-3 text-sm text-mute"><span>{m.help}</span><span className="tabular-nums">{value.length} of {m.max}</span></p>
                <div aria-live="polite">{flags.length > 0 && <ul className="mt-2 space-y-1.5 rounded-[10px] bg-caution-wash px-4 py-3 text-sm text-caution">{flags.slice(0, 4).map((x) => <li key={x.kind + x.match} className="flex gap-2"><TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />{x.message}</li>)}</ul>}</div>
              </div>
            );
          })}
          <div className="flex flex-wrap gap-3 border-t pt-6"><Button variant="primary" disabled={full || (!dirty && !!draft.id)} onClick={() => save(false)}>{draft.id ? "Save changes" : "Save version"}</Button>{draft.id && <Button disabled={ws.narratives.length >= LIMITS.savedVersions} onClick={() => save(true)}>Save as a new version</Button>}</div>
          {full && <p className="text-sm text-caution">You have {LIMITS.savedVersions} versions. Delete one to save another.</p>}
        </div>
        <aside aria-label="Evidence for this version"><h2 className="text-lg">What you can stand behind</h2><ul className="mt-3 space-y-2.5">{n.statements.map((s) => <EvidenceItem key={s.text} line={lineFor(s.support)} source={s.sources.length ? s.sources.join(", ") : SUPPORT[s.support].label}>{s.text}</EvidenceItem>)}</ul><p className="mt-5 text-sm text-mute">The claim check follows simple rules and can miss things. You are the final judge of what is true.</p></aside>
      </div>
    </>
  );
}
