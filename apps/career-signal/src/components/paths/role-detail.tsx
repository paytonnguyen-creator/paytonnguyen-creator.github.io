"use client";
import Link from "next/link";
import { useEffect, useMemo } from "react";
import { ArrowLeft, Bookmark, BookmarkCheck, Check, Plus } from "lucide-react";
import { ROLE_BY_ID } from "@/lib/domain/roles";
import { DISCIPLINES, FAMILIES, SKILLS, type SkillId } from "@/lib/domain/taxonomy";
import { recommend } from "@/lib/engine/recommend";
import { track } from "@/lib/analytics/track";
import { actions, useStore } from "@/lib/store";
import { EvidenceItem, EvidenceKey, lineFor } from "../evidence";
import { Notice } from "../states";
import { Button } from "../ui/button";

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => <section><h2 className="mb-3 text-xl">{title}</h2>{children}</section>;
const Bullets = ({ items }: { items: string[] }) => <ul className="list-disc space-y-1.5 pl-5 text-ink-2 marker:text-line-strong">{items.map((i) => <li key={i}>{i}</li>)}</ul>;

export function StepButton({ skillId, roleId }: { skillId: SkillId; roleId?: string }) {
  const { ws } = useStore();
  const on = ws.steps.some((s) => s.skillId === skillId);
  return <Button size="sm" variant={on ? "on" : "secondary"} aria-pressed={on} aria-label={`${on ? "Remove saved step for" : "Save step for"} ${SKILLS[skillId].label}`} onClick={() => { if (on) actions.removeStep(skillId); else { actions.addStep(skillId, roleId); track("next_step_saved", roleId ? { roleId } : {}); } }}>{on ? <Check /> : <Plus />}{on ? "Step saved" : "Save step"}</Button>;
}

export function RoleDetail({ id }: { id: string }) {
  const role = ROLE_BY_ID[id];
  const { ready, ws } = useStore();
  const rec = useMemo(() => recommend(ws.profile, ws.weights, ws.signals).find((r) => r.role.id === id)!, [ws.profile, ws.weights, ws.signals, id]);
  useEffect(() => { track("career_path_explored", { roleId: id, view: "detail" }); }, [id]);
  const saved = ws.saved.includes(id);
  const evidence = Object.fromEntries(rec.matched.map((e) => [e.skill, e]));
  const steps = rec.gaps.slice(0, 3);
  const Skill = ({ s }: { s: SkillId }) => { const e = evidence[s]; return <EvidenceItem line={ready && e ? lineFor(e.level) : "dotted"} source={ready && e ? e.sources[0].label : undefined}>{SKILLS[s].label}</EvidenceItem>; };

  return (
    <article>
      <Link href="/paths" className="mb-5 inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-mute hover:text-ink"><ArrowLeft className="size-4" aria-hidden />Career Paths</Link>
      <header className="flex flex-wrap items-start justify-between gap-5 border-b pb-8">
        <div className="max-w-[62ch]"><p className="text-sm text-mute">{FAMILIES[role.family].label}</p><h1 className="mt-1 text-[30px] sm:text-[38px]">{role.label}</h1><p className="mt-3 text-lg text-ink-2">{role.summary}</p><p className="mt-2 text-ink-2">{role.distinct}</p></div>
        <Button variant={saved ? "on" : "primary"} aria-pressed={saved} onClick={() => { if (!saved) track("recommendation_saved", { roleId: id, lessExpected: rec.lessExpected }); actions.toggleSave(id); }}>{saved ? <BookmarkCheck /> : <Bookmark />}{saved ? "Saved" : "Save career"}</Button>
      </header>
      <div className="mt-9 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-10">
          <Section title="What the work involves"><Bullets items={role.responsibilities} /></Section>
          <Section title="How different fields contribute"><dl className="space-y-3">{role.backgrounds.map((b) => <div key={b.discipline}><dt className="font-medium">{DISCIPLINES[b.discipline].label}</dt><dd className="text-ink-2">{b.how}</dd></div>)}</dl><p className="mt-4 text-sm text-mute">Other fields work too. No major qualifies anyone by itself.</p></Section>
          <Section title="Experiences that help"><Bullets items={role.useful} /></Section>
          <Section title="What a portfolio usually shows"><p className="max-w-[62ch] text-ink-2">{role.portfolio}</p></Section>
          <Section title="Ways to learn"><Bullets items={role.learn} /></Section>
          <Section title="Ways to position yourself"><Bullets items={role.positioning} /><p className="mt-3"><Link href="/identity" className="link">Draft a positioning in Identity Studio</Link></p></Section>
          <Section title="Nearby careers"><ul className="space-y-3">{role.related.map((r) => <li key={r}><Link href={`/paths/${r}`} className="link">{ROLE_BY_ID[r].label}</Link><p className="text-[15px] text-ink-2">{ROLE_BY_ID[r].distinct}</p></li>)}</ul></Section>
        </div>
        <aside aria-label="Your evidence for this career" className="space-y-7 lg:row-start-1 lg:[grid-column:2]">
          <div className="card p-5">
            <h2 className="text-lg">Skills and your evidence</h2>
            {ready && !rec.matched.length && <p className="mt-2 text-sm text-mute">Add your background to see which of these you already show.</p>}
            <h3 className="mb-2.5 mt-4 text-sm">Usually needed</h3><ul className="space-y-2.5">{role.required.map((s) => <Skill key={s} s={s} />)}</ul>
            <h3 className="mb-2.5 mt-5 text-sm">Often preferred</h3><ul className="space-y-2.5">{role.preferred.map((s) => <Skill key={s} s={s} />)}</ul>
            <EvidenceKey className="mt-5 flex-col border-t pt-4" />
          </div>
          {steps.length > 0 && <div><h2 className="text-lg">Useful next steps</h2><ul className="mt-3 space-y-5">{steps.map((g) => <li key={g.skill}><p className="font-medium">{SKILLS[g.skill].label}</p><p className="mb-2 mt-0.5 text-[15px] text-ink-2">{SKILLS[g.skill].nextStep}</p><StepButton skillId={g.skill} roleId={id} /></li>)}</ul></div>}
          <Notice>This is an editorial summary, not labor market data. Titles and requirements vary, so read several current postings and talk to people who do the job.</Notice>
        </aside>
      </div>
    </article>
  );
}
