"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { PRODUCT_UX_IDS, ROLE_BY_ID, ROLES } from "@/lib/domain/roles";
import { DISCIPLINES, FAMILIES, FAMILY_IDS, SKILLS, type DisciplineId, type FamilyId } from "@/lib/domain/taxonomy";
import { EmptyState, PageHeader } from "../states";
import { Button } from "../ui/button";
import { Chip, Tabs, TabsContent, TabsList } from "../ui/controls";
import { Explorer } from "./explorer";

function RoleList() {
  const [q, setQ] = useState("");
  const [family, setFamily] = useState<FamilyId | null>(null);
  const list = useMemo(() => { const t = q.trim().toLowerCase(); return ROLES.filter((r) => (!family || r.family === family) && (!t || [r.label, r.summary, ...r.industries, ...[...r.required, ...r.preferred].map((s) => SKILLS[s].label)].join(" ").toLowerCase().includes(t))); }, [q, family]);
  return (
    <div>
      <p className="mb-5 max-w-[62ch] text-ink-2">{ROLES.length} corporate careers, from finance and HR to product and technology. Fields outside the corporate world, such as nursing or teaching, are not included.</p>
      <label htmlFor="role-q" className="mb-1.5 block text-sm font-semibold">Search careers, skills or industries</label>
      <input id="role-q" type="search" className="field max-w-md" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Interviews, energy, dashboards" />
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by area"><Chip on={!family} onClick={() => setFamily(null)}>All areas</Chip>{FAMILY_IDS.map((f) => <Chip key={f} on={f === family} onClick={() => setFamily(f === family ? null : f)}>{FAMILIES[f].label}</Chip>)}</div>
      <p role="status" className="mb-3 mt-5 text-sm text-mute">{list.length} {list.length === 1 ? "career" : "careers"}</p>
      {list.length ? <ul className="divide-y border-y">{list.map((r) => <li key={r.id} className="grid gap-x-8 gap-y-1 py-4 md:grid-cols-[280px_1fr]"><div><Link href={`/paths/${r.id}`} className="link text-lg">{r.label}</Link><p className="text-sm text-mute">{FAMILIES[r.family].label}</p></div><p className="text-ink-2">{r.summary}</p></li>)}</ul>
        : <EmptyState title="No careers match" body="Try a skill such as research, or clear the filters."><Button onClick={() => { setQ(""); setFamily(null); }}>Clear filters</Button></EmptyState>}
    </div>
  );
}

const QUESTIONS: { id: string; asks: string; makes: string }[] = [
  { id: "product-manager", asks: "What should we build next, and why?", makes: "Priorities, requirements and a shared plan" },
  { id: "ux-researcher", asks: "What do people need, and where do they struggle?", makes: "Studies and findings" },
  { id: "ux-designer", asks: "How should it work for the person using it?", makes: "Flows, prototypes and interface patterns" },
  { id: "product-analyst", asks: "What is happening, and how sure are we?", makes: "Metrics, analyses and experiment results" },
  { id: "product-marketing", asks: "Who is it for, and how do we explain it?", makes: "Positioning, messages and launches" },
];
const LENSES: DisciplineId[] = ["psychology", "compsci", "business", "cogsci", "datascience", "design"];

function ProductGuide() {
  const [d, setD] = useState<DisciplineId>("psychology");
  const hits = PRODUCT_UX_IDS.map((id) => ({ role: ROLE_BY_ID[id], how: ROLE_BY_ID[id].backgrounds.find((b) => b.discipline === d)?.how })).filter((x) => x.how);
  return (
    <div className="space-y-14">
      <section>
        <h2 className="text-[22px]">Five roles, five questions</h2>
        <p className="mb-5 mt-1 max-w-[62ch] text-ink-2">Product work brings together business, technology, customer needs and execution. These roles share a goal and answer different questions.</p>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="How product roles differ"><table className="w-full min-w-[620px] border-collapse text-left"><thead><tr className="text-sm text-mute"><th className="pb-2 pr-6 font-medium">Role</th><th className="pb-2 pr-6 font-medium">Main question</th><th className="pb-2 font-medium">What they produce</th></tr></thead><tbody>{QUESTIONS.map((x) => <tr key={x.id} className="border-t align-top"><th scope="row" className="py-3.5 pr-6 font-medium"><Link className="link" href={`/paths/${x.id}`}>{ROLE_BY_ID[x.id].label}</Link></th><td className="py-3.5 pr-6">{x.asks}</td><td className="py-3.5 text-ink-2">{x.makes}</td></tr>)}</tbody></table></div>
      </section>
      <section>
        <h2 className="text-[22px]">What your field can contribute</h2>
        <p className="mb-4 mt-1 max-w-[62ch] text-ink-2">A major can give you a useful angle. It does not qualify you for a role without applied evidence.</p>
        <div className="flex flex-wrap gap-2">{LENSES.map((x) => <Chip key={x} on={x === d} onClick={() => setD(x)}>{DISCIPLINES[x].label}</Chip>)}</div>
        <div key={d} className="rise mt-5" aria-live="polite"><p className="max-w-[62ch] text-lg font-medium">{DISCIPLINES[d].contributes}</p><p className="mt-1 max-w-[62ch] text-ink-2">{DISCIPLINES[d].caution}</p><ul className="mt-5 divide-y border-y">{hits.map(({ role, how }) => <li key={role.id} className="grid gap-x-8 py-3.5 md:grid-cols-[280px_1fr]"><Link className="link justify-self-start" href={`/paths/${role.id}`}>{role.label}</Link><p className="text-ink-2">{how}</p></li>)}</ul></div>
      </section>
      <section>
        <h2 className="mb-4 text-[22px]">All product and UX pathways</h2>
        <ul className="grid gap-x-12 gap-y-5 md:grid-cols-2">{PRODUCT_UX_IDS.map((id) => <li key={id}><Link className="link" href={`/paths/${id}`}>{ROLE_BY_ID[id].label}</Link><p className="mt-0.5 text-[15px] text-ink-2">{ROLE_BY_ID[id].distinct}</p></li>)}</ul>
      </section>
    </div>
  );
}

export function PathsPage() {
  return (
    <>
      <PageHeader title="Career Paths" lead="See how fields of study, experiences and skills connect to different kinds of work." />
      <Tabs defaultValue="explore">
        <TabsList label="Career path views" items={[{ value: "explore", label: "Explore connections" }, { value: "browse", label: "Browse careers" }, { value: "product", label: "Product and UX guide" }]} />
        <TabsContent value="explore" className="pt-7"><Explorer /></TabsContent>
        <TabsContent value="browse" className="pt-7"><RoleList /></TabsContent>
        <TabsContent value="product" className="pt-7"><ProductGuide /></TabsContent>
      </Tabs>
    </>
  );
}
