"use client";
import { useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { LIMITS, type Experience, type Profile } from "@/lib/domain/schema";
import { pairingIdeas, pairingsFor } from "@/lib/domain/pairings";
import { DISCIPLINES, EXPERIENCE_KINDS, FAMILIES, FAMILY_IDS, INTEREST_IDS, INTERESTS, MAJOR_GROUPS, MINOR_GROUPS, SKILLS, WORK_STYLE_IDS, WORK_STYLES, type DisciplineId } from "@/lib/domain/taxonomy";
import { actions } from "@/lib/store";
import { useToast } from "../states";
import { Button } from "../ui/button";
import { PairingNotes } from "../pairing-notes";
import { Chip, ChoiceCard, Segmented } from "../ui/controls";
import { ExperienceForm } from "./experience-form";
import { ResumeImport } from "./resume-import";

/* The same editors serve onboarding and the Profile page, and each change
 * saves as it happens. */
const flip = <T,>(list: T[], item: T, on: boolean) => (on ? [...list.filter((x) => x !== item), item] : list.filter((x) => x !== item));

const label = (d: DisciplineId) => DISCIPLINES[d].label;

function MajorField({ profile }: { profile: Profile }) {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState(() => MAJOR_GROUPS.find((g) => g.fields.some((f) => profile.disciplines.includes(f)))?.id ?? "business");
  const term = q.trim().toLowerCase();
  const all = MAJOR_GROUPS.flatMap((g) => g.fields);
  const found = term ? all.filter((d) => label(d).toLowerCase().includes(term)) : MAJOR_GROUPS.find((g) => g.id === group)!.fields;
  // Chosen fields from another area stay in view. Others keep their place when picked.
  const shown = [...new Set([...profile.disciplines.filter((d) => !found.includes(d)), ...found, "undeclared" as const])];
  const toggle = (d: DisciplineId, on: boolean) => actions.profile({ disciplines: flip(profile.disciplines, d, on), minors: profile.minors.filter((m) => m !== d) });
  return (
    <fieldset>
      <legend className="text-sm font-semibold">What is your major?</legend>
      <p className="mb-2.5 mt-0.5 text-sm text-mute">Choose up to three. Names differ between schools, so pick the closest match.</p>
      <label className="sr-only" htmlFor="dq">Search majors</label>
      <input id="dq" type="search" className="field mb-3 max-w-sm" placeholder="Search majors" value={q} onChange={(e) => setQ(e.target.value)} />
      {!term && <div className="mb-3"><Segmented label="Area of study" value={group} onChange={setGroup} options={MAJOR_GROUPS.map((g) => ({ value: g.id, label: g.label }))} /></div>}
      <div className="flex flex-wrap gap-2">{shown.map((d) => { const on = profile.disciplines.includes(d); return <Chip key={d} on={on} disabled={!on && profile.disciplines.length >= 3} onClick={() => toggle(d, !on)}>{label(d)}</Chip>; })}</div>
      {found.length === 0 && <p role="status" className="mt-2 text-sm text-mute">No match. Try a broader word, or browse the areas.</p>}
    </fieldset>
  );
}

function MinorField({ profile }: { profile: Profile }) {
  const full = profile.minors.length >= 2;
  const set = (minors: DisciplineId[]) => actions.profile({ minors });
  const ideas = pairingIdeas(profile).slice(0, 3);
  return (
    <div>
      <label htmlFor="minor" className="block text-sm font-semibold">Do you have a minor? <span className="font-normal text-mute">Optional</span></label>
      <p className="mb-2.5 mt-0.5 text-sm text-mute">Choose up to two. A concentration counts too.</p>
      <select id="minor" className="field max-w-sm disabled:opacity-50" value="" disabled={full} onChange={(e) => e.target.value && set([...profile.minors, e.target.value as DisciplineId])}>
        <option value="">{full ? "Two minors chosen" : "Add a minor"}</option>
        {MINOR_GROUPS.map((g) => <optgroup key={g.id} label={g.label}>{g.fields.filter((d) => !profile.minors.includes(d) && !profile.disciplines.includes(d)).map((d) => <option key={d} value={d}>{label(d)}</option>)}</optgroup>)}
      </select>
      {profile.minors.length > 0 && <ul className="mt-3 flex flex-wrap gap-2">{profile.minors.map((d) => <li key={d}><Chip on aria-label={`Remove ${label(d)} minor`} aria-pressed={undefined} onClick={() => set(profile.minors.filter((m) => m !== d))}>{label(d)} minor<X className="size-3.5" aria-hidden /></Chip></li>)}</ul>}
      <PairingNotes pairings={pairingsFor(profile)} className="mt-4" />
      {!full && ideas.length > 0 && <p className="mt-3 text-sm text-mute">Still choosing one? {ideas.map((x) => `${label(x.minor)} with ${label(x.major)} can point toward ${x.direction}.`).join(" ")}</p>}
    </div>
  );
}

export function BackgroundFields({ profile }: { profile: Profile }) {
  return (
    <div className="space-y-7">
      <div><label htmlFor="pname" className="mb-1.5 block text-sm font-semibold">What should we call you? <span className="font-normal text-mute">Optional</span></label><input id="pname" className="field max-w-sm" value={profile.name} maxLength={LIMITS.name} autoComplete="given-name" onChange={(e) => actions.profile({ name: e.target.value })} /></div>
      <MajorField profile={profile} />
      <MinorField profile={profile} />
    </div>
  );
}

export function ExperienceFields({ profile }: { profile: Profile }) {
  const [editing, setEditing] = useState<string | null>(null);
  const toast = useToast();
  const list = profile.experiences;
  const room = LIMITS.experiences - list.length;
  const set = (experiences: Experience[]) => actions.profile({ experiences });
  return (
    <div>
      <h2 className="text-sm font-semibold">What have you done?</h2>
      <p className="mb-3 mt-0.5 text-sm text-mute">Jobs, clubs, projects, research, volunteering and class work all count. Two or three is plenty to begin.</p>
      <ul className="space-y-3">
        {list.map((x) => (
          <li key={x.id} className="card p-4">
            {editing === x.id ? <ExperienceForm initial={x} onCancel={() => setEditing(null)} onSave={(v) => { set(list.map((y) => (y.id === x.id ? { ...v, id: x.id } : y))); setEditing(null); }} /> : (
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0"><p className="font-semibold">{x.title}</p><p className="text-sm text-mute">{EXPERIENCE_KINDS[x.kind].label}{x.skills.length ? `. ${x.skills.map((s) => SKILLS[s].label).join(", ")}` : ". Add skills so this can count as evidence"}</p></div>
                <div className="flex shrink-0"><Button variant="quiet" size="icon" aria-label={`Edit ${x.title}`} onClick={() => setEditing(x.id)}><Pencil /></Button><Button variant="quiet" size="icon" aria-label={`Remove ${x.title}`} onClick={() => { set(list.filter((y) => y.id !== x.id)); toast({ text: `Removed ${x.title}`, undo: () => set(list) }); }}><Trash2 /></Button></div>
              </div>
            )}
          </li>
        ))}
      </ul>
      {editing === "new" ? <div className="card mt-3 p-4 sm:p-5"><ExperienceForm onCancel={() => setEditing(null)} onSave={(v) => { set([...list, { ...v, id: crypto.randomUUID() }]); setEditing(null); }} /></div> : (
        <div className="mt-3 flex flex-wrap gap-3">
          <Button onClick={() => setEditing("new")} disabled={room <= 0}><Plus />Add an experience</Button>
          {room > 0 && <ResumeImport room={room} onAdd={(xs) => set([...list, ...xs.map((x) => ({ ...x, id: crypto.randomUUID() }))].slice(0, LIMITS.experiences))} />}
        </div>
      )}
    </div>
  );
}

const grid = "grid gap-3 sm:grid-cols-2";
export const InterestFields = ({ profile }: { profile: Profile }) => <div className={grid} role="group" aria-label="Interests">{INTEREST_IDS.map((i) => <ChoiceCard key={i} {...INTERESTS[i]} checked={profile.interests.includes(i)} onChange={(on) => actions.profile({ interests: flip(profile.interests, i, on) })} />)}</div>;
export const WorkFields = ({ profile }: { profile: Profile }) => <div className={grid} role="group" aria-label="Preferred work">{WORK_STYLE_IDS.map((w) => <ChoiceCard key={w} {...WORK_STYLES[w]} checked={profile.work.includes(w)} onChange={(on) => actions.profile({ work: flip(profile.work, w, on) })} />)}</div>;
export const GoalFields = ({ profile }: { profile: Profile }) => (
  <div className="space-y-5">
    <ChoiceCard label="I am still exploring" hint="Your goals will count lightly, and paths outside them stay visible." checked={profile.exploring} onChange={(exploring) => actions.profile({ exploring })} />
    <div role="group" aria-label="Career goals"><p className="mb-2.5 text-sm font-semibold">Any directions you already have in mind? <span className="font-normal text-mute">Optional</span></p><div className={grid}>{FAMILY_IDS.map((f) => <ChoiceCard key={f} label={FAMILIES[f].goal} checked={profile.goals.includes(f)} onChange={(on) => actions.profile({ goals: flip(profile.goals, f, on) })} />)}</div></div>
  </div>
);
