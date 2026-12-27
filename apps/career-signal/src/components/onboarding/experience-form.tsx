"use client";
import { useId, useState } from "react";
import { LIMITS, type Experience } from "@/lib/domain/schema";
import { EXPERIENCE_KIND_IDS, EXPERIENCE_KINDS, SKILL_GROUPS, SKILL_IDS, SKILLS, type ExperienceKind, type SkillId } from "@/lib/domain/taxonomy";
import { suggestSkills } from "@/lib/engine/evidence";
import { Button } from "../ui/button";
import { Chip } from "../ui/controls";

const MAX_SKILLS = 6;
export function ExperienceForm({ initial, onSave, onCancel }: { initial?: Omit<Experience, "id">; onSave: (x: Omit<Experience, "id">) => void; onCancel: () => void }) {
  const id = useId();
  const [kind, setKind] = useState<ExperienceKind>(initial?.kind ?? "work");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [detail, setDetail] = useState(initial?.detail ?? "");
  const [skills, setSkills] = useState<SkillId[]>(initial?.skills.slice(0, MAX_SKILLS) ?? []);
  const [all, setAll] = useState(false);
  const [error, setError] = useState("");
  const suggested = suggestSkills(`${title} ${detail}`);
  const shown = [...new Set([...skills, ...suggested])];
  const toggle = (s: SkillId) => setSkills((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : cur.length < MAX_SKILLS ? [...cur, s] : cur));
  const chip = (s: SkillId) => <Chip key={s} on={skills.includes(s)} disabled={!skills.includes(s) && skills.length >= MAX_SKILLS} onClick={() => toggle(s)}>{SKILLS[s].label}</Chip>;

  return (
    <form className="space-y-5" onSubmit={(e) => {
      e.preventDefault();
      if (!title.trim()) { setError("Give this experience a short name, such as Library assistant."); document.getElementById(`${id}-title`)?.focus(); return; }
      onSave({ kind, title: title.trim(), detail: detail.trim(), skills });
    }}>
      <fieldset><legend className="mb-2 text-sm font-semibold">What kind of experience was it?</legend><div className="flex flex-wrap gap-2">{EXPERIENCE_KIND_IDS.map((k) => <Chip key={k} on={k === kind} onClick={() => setKind(k)}>{EXPERIENCE_KINDS[k].label}</Chip>)}</div></fieldset>
      <div>
        <label htmlFor={`${id}-title`} className="mb-1.5 block text-sm font-semibold">Name or title</label>
        <input id={`${id}-title`} className="field" value={title} maxLength={LIMITS.title} onChange={(e) => { setTitle(e.target.value); setError(""); }} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} placeholder="Library assistant" autoComplete="off" />
        {error && <p id={`${id}-err`} role="alert" className="mt-1.5 text-sm text-danger">{error}</p>}
      </div>
      <div>
        <label htmlFor={`${id}-detail`} className="mb-1.5 block text-sm font-semibold">What did you do? <span className="font-normal text-mute">Optional</span></label>
        <textarea id={`${id}-detail`} className="field min-h-24" value={detail} maxLength={LIMITS.detail} onChange={(e) => setDetail(e.target.value)} placeholder="Helped students find sources, reorganized the front desk schedule and trained two new assistants." aria-describedby={`${id}-help`} />
        <p id={`${id}-help`} className="mt-1.5 text-sm text-mute">Plain words are best. Leave out names of other people.</p>
      </div>
      <fieldset>
        <legend className="text-sm font-semibold">Which skills did it use?</legend>
        <p className="mb-2.5 mt-0.5 text-sm text-mute" aria-live="polite">{suggested.length ? "Suggestions come from your description. Choose only what you really did." : "Describe what you did for suggestions, or browse the full list."} {skills.length} of {MAX_SKILLS} chosen.</p>
        <div className="flex flex-wrap gap-2">{shown.map(chip)}<button type="button" className="link min-h-9 px-1 text-sm" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Hide full list" : "Browse all skills"}</button></div>
        {all && <div className="mt-4 space-y-3 rounded-[10px] bg-paper p-4">{SKILL_GROUPS.map((g) => <div key={g}><p className="mb-1.5 text-sm font-medium text-mute">{g}</p><div className="flex flex-wrap gap-2">{SKILL_IDS.filter((s) => SKILLS[s].group === g && !shown.includes(s)).map(chip)}</div></div>)}</div>}
      </fieldset>
      <div className="flex gap-3"><Button type="submit" variant="primary">Save experience</Button><Button variant="quiet" onClick={onCancel}>Cancel</Button></div>
    </form>
  );
}
