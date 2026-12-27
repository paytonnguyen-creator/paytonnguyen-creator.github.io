"use client";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { LIMITS, type Experience, type Profile } from "@/lib/domain/schema";
import { DISCIPLINE_IDS, DISCIPLINES, EXPERIENCE_KINDS, FAMILIES, FAMILY_IDS, INTEREST_IDS, INTERESTS, SKILLS, WORK_STYLE_IDS, WORK_STYLES } from "@/lib/domain/taxonomy";
import { actions } from "@/lib/store";
import { useToast } from "../states";
import { Button } from "../ui/button";
import { Chip, ChoiceCard } from "../ui/controls";
import { ExperienceForm } from "./experience-form";
import { ResumeImport } from "./resume-import";

/* The same editors serve onboarding and the Profile page, and each change
 * saves as it happens. */
const flip = <T,>(list: T[], item: T, on: boolean) => (on ? [...list.filter((x) => x !== item), item] : list.filter((x) => x !== item));

export function BackgroundFields({ profile }: { profile: Profile }) {
  const [q, setQ] = useState("");
  const matches = DISCIPLINE_IDS.filter((d) => profile.disciplines.includes(d) || DISCIPLINES[d].label.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="space-y-7">
      <div><label htmlFor="pname" className="mb-1.5 block text-sm font-semibold">What should we call you? <span className="font-normal text-mute">Optional</span></label><input id="pname" className="field max-w-sm" value={profile.name} maxLength={LIMITS.name} autoComplete="given-name" onChange={(e) => actions.profile({ name: e.target.value })} /></div>
      <fieldset>
        <legend className="text-sm font-semibold">What do you study?</legend>
        <p className="mb-2.5 mt-0.5 text-sm text-mute">Choose up to three, including minors. Pick the closest if yours is missing.</p>
        <label className="sr-only" htmlFor="dq">Filter fields of study</label>
        <input id="dq" type="search" className="field mb-3 max-w-sm" placeholder="Filter fields of study" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="flex flex-wrap gap-2">{matches.map((d) => { const on = profile.disciplines.includes(d); return <Chip key={d} on={on} disabled={!on && profile.disciplines.length >= 3} onClick={() => actions.profile({ disciplines: flip(profile.disciplines, d, !on) })}>{DISCIPLINES[d].label}</Chip>; })}</div>
        {matches.length === 0 && <p className="text-sm text-mute">No match. Try a broader word, or choose Undeclared or exploring.</p>}
      </fieldset>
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
