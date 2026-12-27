"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ROLE_BY_ID } from "@/lib/domain/roles";
import { DISCIPLINE_IDS, DISCIPLINES, SKILLS, type DisciplineId, type SkillId } from "@/lib/domain/taxonomy";
import { buildPathMap, connections, type PathMap as Data } from "@/lib/engine/explore";
import { minorName } from "@/lib/engine/evidence";
import { track } from "@/lib/analytics/track";
import { useStore } from "@/lib/store";
import { pairingsFor } from "@/lib/domain/pairings";
import { EvidenceItem, EvidenceKey, lineFor } from "../evidence";
import { PairingNotes } from "../pairing-notes";
import { EmptyState, LoadingState } from "../states";
import { Chip, Segmented } from "../ui/controls";
import type { Selection } from "./path-map";

const PathMap = dynamic(() => import("./path-map").then((m) => m.PathMap), { ssr: false, loading: () => <div role="status" aria-label="Loading the map" className="h-[420px] animate-pulse rounded-card bg-sunken" /> });
const FALLBACK: DisciplineId[] = ["cogsci", "datascience"];
const name = (s: SkillId) => SKILLS[s].label;

export function Explorer() {
  const { ready, ws, mode } = useStore();
  const own = [...new Set([...ws.profile.disciplines.filter((d) => d !== "undeclared"), ...ws.profile.minors])].slice(0, 3);
  const asMinor = (list: DisciplineId[]) => list.filter((d) => ws.profile.minors.includes(d) && !ws.profile.disciplines.includes(d));
  const [override, setOverride] = useState<DisciplineId[] | null>(null);
  const [withXp, setWithXp] = useState(true);
  const [view, setView] = useState<"map" | "list">("map");
  const [selection, setSelection] = useState<Selection>(null);
  useEffect(() => { if (window.matchMedia("(max-width: 767px)").matches) setView("list"); }, []);
  useEffect(() => { setOverride(null); setSelection(null); }, [mode]);
  useEffect(() => { if (ready) track("career_path_explored", { view }); }, [ready, view]);

  const picked = override ?? (own.length || ws.profile.experiences.length ? own : FALLBACK);
  const experiences = useMemo(() => (withXp ? ws.profile.experiences.filter((x) => x.skills.length) : []), [withXp, ws.profile.experiences]);
  const key = picked.join();
  const data = useMemo(() => buildPathMap(picked.filter((d) => !asMinor(picked).includes(d)), experiences, 6, 9, asMinor(picked)), [key, experiences, ws.profile.minors, ws.profile.disciplines]); // eslint-disable-line react-hooks/exhaustive-deps
  const between = useMemo(() => connections({ disciplines: picked.filter((d) => !asMinor(picked).includes(d)), minors: asMinor(picked), experiences }), [key, experiences, ws.profile.minors, ws.profile.disciplines]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!ready) return <LoadingState rows={2} />;

  const toggle = (d: DisciplineId) => { setSelection(null); setOverride(picked.includes(d) ? picked.filter((x) => x !== d) : [...picked, d]); };
  const chips = [...picked, ...DISCIPLINE_IDS.filter((d) => d !== "undeclared" && !picked.includes(d))];
  return (
    <div>
      <fieldset className="mb-5">
        <legend className="text-sm font-semibold">Fields of study to connect</legend>
        <p className="mb-2.5 mt-0.5 text-sm text-mute">Choose up to three. Trying a field here does not change your profile.</p>
        <div className="flex flex-wrap gap-2">
          {chips.slice(0, 8).map((d) => <Chip key={d} on={picked.includes(d)} disabled={!picked.includes(d) && picked.length >= 3} onClick={() => toggle(d)}>{asMinor([d]).length ? minorName(d) : DISCIPLINES[d].label}</Chip>)}
          <label className="sr-only" htmlFor="more-fields">Add another field</label>
          <select id="more-fields" value="" disabled={picked.length >= 3} onChange={(e) => e.target.value && toggle(e.target.value as DisciplineId)} className="min-h-9 rounded-full border border-line-strong/60 bg-surface px-3 text-sm font-medium text-ink-2 disabled:opacity-50"><option value="">More fields</option>{chips.slice(8).sort((a, b) => DISCIPLINES[a].label.localeCompare(DISCIPLINES[b].label)).map((d) => <option key={d} value={d}>{DISCIPLINES[d].label}</option>)}</select>
        </div>
        {ws.profile.experiences.length > 0 && <label className="mt-3 flex min-h-9 w-fit cursor-pointer items-center gap-2.5 text-[15px]"><input type="checkbox" className="size-[18px] accent-accent" checked={withXp} onChange={(e) => { setWithXp(e.target.checked); setSelection(null); }} />Include my experiences</label>}
      </fieldset>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><EvidenceKey /><Segmented label="View" value={view} onChange={setView} options={[{ value: "map", label: "Map" }, { value: "list", label: "List" }]} /></div>

      {!data.origins.length ? <EmptyState title="Choose a starting point" body="Pick at least one field of study above to see where it can lead." /> : (
        <div className={view === "map" ? "grid gap-6 xl:grid-cols-[minmax(0,1fr)_290px]" : ""}>
          {view === "map" ? <><PathMap data={data} selection={selection} onSelect={setSelection} /><Detail data={data} selection={selection} /></> : <PathList data={data} />}
        </div>
      )}

      <PairingNotes pairings={pairingsFor({ disciplines: picked, minors: [] })} className="mt-10" />

      {between.length > 0 && (
        <section className="mt-12">
          <h2 className="text-[22px]">What opens up in between</h2>
          <p className="mt-1 max-w-[62ch] text-ink-2">These careers draw on two parts of the background at once, where each part adds something the other lacks.</p>
          <ul className="mt-5 divide-y border-y">{between.map((c) => <li key={c.role.id} className="grid gap-x-8 gap-y-1 py-4 md:grid-cols-[260px_1fr]"><Link className="link justify-self-start text-lg" href={`/paths/${c.role.id}`}>{c.role.label}</Link><p className="text-ink-2">{c.text}</p></li>)}</ul>
        </section>
      )}
    </div>
  );
}

function Detail({ data, selection }: { data: Data; selection: Selection }) {
  let body: React.ReactNode = <><h2 className="text-lg">Follow a line</h2><p className="mt-2 text-[15px] text-ink-2">Select any box to see what connects through it. Backgrounds are on the left, the skills they build are in the middle and careers that use those skills are on the right.</p></>;
  if (selection?.type === "role") {
    const r = data.roles.find((x) => x.role.id === selection.id);
    if (r) body = <><h2 className="text-lg">{r.role.label}</h2><p className="mt-2 text-[15px] text-ink-2">{r.role.summary}</p><h3 className="mb-2 mt-5 text-sm">Already connected</h3><ul className="space-y-2">{r.has.slice(0, 5).map((s) => <EvidenceItem key={s} line={lineFor(data.evidence[s].level)}>{name(s)}</EvidenceItem>)}</ul>{r.missing.length > 0 && <><h3 className="mb-2 mt-5 text-sm">Still to show</h3><ul className="space-y-2">{r.missing.map((s) => <EvidenceItem key={s} line="dotted">{name(s)}</EvidenceItem>)}</ul></>}<p className="mt-5"><Link className="link" href={`/paths/${r.role.id}`}>Open this pathway</Link></p></>;
  } else if (selection?.type === "skill") {
    const e = data.evidence[selection.id as SkillId];
    body = <><h2 className="text-lg">{name(e.skill)}</h2><p className="mt-2 text-[15px] text-ink-2">Comes from {e.sources.map((s) => s.label).join(", ")}.</p><h3 className="mb-2 mt-5 text-sm">Careers that use it</h3><ul className="space-y-1.5 text-[15px]">{data.roles.filter((r) => r.has.includes(e.skill)).map((r) => <li key={r.role.id}><Link className="link" href={`/paths/${r.role.id}`}>{r.role.label}</Link></li>)}</ul><h3 className="mt-5 text-sm">Make it stronger</h3><p className="mt-1 text-[15px] text-ink-2">{SKILLS[e.skill].nextStep}</p></>;
  } else if (selection?.type === "origin") {
    const o = data.origins.find((x) => x.id === selection.id);
    const d = o?.kind === "discipline" ? DISCIPLINES[o.id as DisciplineId] : null;
    if (o) body = <><h2 className="text-lg">{o.label}</h2><p className="mt-2 text-[15px] text-ink-2">{d ? d.contributes : "One of your experiences. Skills you applied here count as shown."}</p>{d && <p className="mt-3 text-[15px] text-ink-2">{d.caution}</p>}<h3 className="mb-2 mt-5 text-sm">Builds</h3><ul className="space-y-2">{o.skills.map((s) => <EvidenceItem key={s.id} line={lineFor(s.level)}>{name(s.id)}</EvidenceItem>)}</ul></>;
  }
  return <aside aria-live="polite" aria-label="Selected item" className="rise xl:pt-1">{body}</aside>;
}

function PathList({ data }: { data: Data }) {
  return (
    <ul className="divide-y border-y">
      {data.roles.map((r) => (
        <li key={r.role.id} className="py-5">
          <Link href={`/paths/${r.role.id}`} className="link text-lg">{ROLE_BY_ID[r.role.id].label}</Link>
          <p className="mt-1 max-w-[64ch] text-ink-2">{r.role.summary}</p>
          <ul className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">{r.has.slice(0, 5).map((s) => <EvidenceItem key={s} line={lineFor(data.evidence[s].level)} source={data.evidence[s].sources.slice(0, 2).map((x) => x.label).join(", ")}>{name(s)}</EvidenceItem>)}{r.missing.slice(0, 3).map((s) => <EvidenceItem key={s} line="dotted" source="Still to show">{name(s)}</EvidenceItem>)}</ul>
        </li>
      ))}
    </ul>
  );
}
