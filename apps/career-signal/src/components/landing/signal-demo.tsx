"use client";
import { useMemo, useState } from "react";
import { DEFAULT_WEIGHTS, EMPTY_PROFILE, type Experience, type Profile } from "@/lib/domain/schema";
import { DISCIPLINES, SKILLS, type DisciplineId, type InterestId } from "@/lib/domain/taxonomy";
import { gatherEvidence } from "@/lib/engine/evidence";
import { recommend } from "@/lib/engine/recommend";
import { EvidenceMark, lineFor, strokeOf } from "../evidence";
import { Chip } from "../ui/controls";

/* The same engine the product uses, fed with a two answer profile. */
const MAJORS: DisciplineId[] = ["psychology", "business", "biology", "english", "compsci"];
const EXPERIENCES: (Experience & { short: string; interests: InterestId[] })[] = [
  { id: "x1", short: "Coffee shop shift lead", kind: "work", title: "Coffee shop shift lead", detail: "", skills: ["processImprovement", "leadership", "customerService"], interests: ["operations", "behavior"] },
  { id: "x2", short: "Campus research assistant", kind: "research", title: "Campus research assistant", detail: "", skills: ["synthesis", "surveys", "dataQuality"], interests: ["behavior", "data"] },
  { id: "x3", short: "Club event organizer", kind: "leadership", title: "Club event organizer", detail: "", skills: ["projectManagement", "storytelling", "stakeholders"], interests: ["media", "strategy"] },
];
const ROW = 52;

export function SignalDemo() {
  const [major, setMajor] = useState<DisciplineId>("psychology");
  const [xp, setXp] = useState(0);
  const { skills, roles, evidence } = useMemo(() => {
    const x = EXPERIENCES[xp];
    const profile: Profile = { ...EMPTY_PROFILE, disciplines: [major], experiences: [x], interests: x.interests };
    const evidence = gatherEvidence(profile);
    const all = recommend(profile, DEFAULT_WEIGHTS, []);
    const surprising = all.filter((r) => r.lessExpected);
    const roles = [...surprising, ...all.filter((r) => !r.lessExpected)].slice(0, 3);
    const uses = (s: string) => roles.filter((r) => [...r.role.required, ...r.role.preferred].includes(s as never)).length;
    const skills = Object.values(evidence).filter((e) => e.level !== "none" && uses(e.skill) > 0).sort((a, b) => b.strength - a.strength || uses(b.skill) - uses(a.skill)).slice(0, 5).map((e) => e.skill);
    return { skills, roles, evidence };
  }, [major, xp]);

  const height = 5 * ROW;
  const skillY = (i: number) => (i + 0.5) * (height / Math.max(1, skills.length));
  const roleY = (i: number) => (i + 0.5) * (height / 3);

  return (
    <div className="card p-5 shadow-lift sm:p-6">
      <fieldset><legend className="text-sm font-semibold">Pick a major</legend><div className="mt-2 flex flex-wrap gap-2">{MAJORS.map((m) => <Chip key={m} on={m === major} onClick={() => setMajor(m)}>{DISCIPLINES[m].label.replace(" and Humanities", "")}</Chip>)}</div></fieldset>
      <fieldset className="mt-4"><legend className="text-sm font-semibold">Add one experience</legend><div className="mt-2 flex flex-wrap gap-2">{EXPERIENCES.map((e, i) => <Chip key={e.id} on={i === xp} onClick={() => setXp(i)}>{e.short}</Chip>)}</div></fieldset>
      <div className="mt-5 border-t pt-4">
        <div className="mb-1 flex justify-between text-sm font-semibold"><span>What it shows</span><span>Where it could lead</span></div>
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(28px,0.55fr)_minmax(0,1.15fr)]" style={{ height }} aria-hidden>
          <ul className="flex flex-col justify-around text-sm">{skills.map((s) => <li key={s} className="flex flex-1 items-center justify-end pr-2 text-right leading-tight">{SKILLS[s].label}</li>)}</ul>
          <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="h-full w-full overflow-visible">
            {skills.flatMap((s, i) => roles.map((r, j) => {
              if (![...r.role.required, ...r.role.preferred].includes(s)) return null;
              return <path key={`${s}${r.role.id}`} className="rise" d={`M2 ${skillY(i)} C 50 ${skillY(i)}, 50 ${roleY(j)}, 98 ${roleY(j)}`} fill="none" vectorEffect="non-scaling-stroke" strokeLinecap="round" {...strokeOf[lineFor(evidence[s].level)]} />;
            }))}
          </svg>
          <ul className="flex flex-col justify-around">{roles.map((r) => <li key={r.role.id} className="flex flex-1 items-center"><span className="rise w-full rounded-control border border-line-strong/50 bg-paper px-3 py-2 text-sm font-semibold leading-tight">{r.role.label}{r.lessExpected && <span className="mt-0.5 block text-xs font-medium text-accent-deep">Less expected</span>}</span></li>)}</ul>
        </div>
        <p className="sr-only" aria-live="polite">{DISCIPLINES[major].label} with {EXPERIENCES[xp].short} connects to {roles.map((r) => r.role.label).join(", ")}.</p>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t pt-3 text-sm text-mute"><span className="flex items-center gap-2"><EvidenceMark line="solid" />From the experience</span><span className="flex items-center gap-2"><EvidenceMark line="dashed" />From the major</span></p>
      </div>
    </div>
  );
}
