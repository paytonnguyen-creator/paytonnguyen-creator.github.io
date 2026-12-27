"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { ROLE_BY_ID } from "@/lib/domain/roles";
import { feed, recommend, type FeedMode } from "@/lib/engine/recommend";
import { track } from "@/lib/analytics/track";
import { actions, useStore } from "@/lib/store";
import { EvidenceKey } from "../evidence";
import { EmptyState, LoadingState, Notice, PageHeader } from "../states";
import { Button } from "../ui/button";
import { Segmented } from "../ui/controls";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";
import { CareerCard } from "./career-card";
import { CompareContent } from "./compare-dialog";
import { Criteria } from "./criteria";

const PAGE = 6;
export function DiscoverFeed() {
  const { ready, ws } = useStore();
  const [mode, setMode] = useState<FeedMode>("for-you");
  const [count, setCount] = useState(PAGE);
  const [compare, setCompare] = useState<string[]>([]);
  const all = useMemo(() => recommend(ws.profile, ws.weights, ws.signals), [ws.profile, ws.weights, ws.signals]);
  const list = useMemo(() => feed(all, mode, ws.dismissed), [all, mode, ws.dismissed]);
  if (!ready) return <LoadingState />;

  const p = ws.profile;
  if (!p.disciplines.length && !p.minors.length && !p.experiences.length && !p.interests.length && !p.work.length)
    return <><PageHeader title="Discover" /><EmptyState title="Tell us a little first" body="Recommendations come from what you study, what you have done and what you enjoy. It takes a few minutes, and you can skip any step."><Button asChild variant="primary"><Link href="/start">Set up my profile</Link></Button><Button asChild><Link href="/paths">Browse careers instead</Link></Button></EmptyState></>;

  const chosen = compare.map((id) => all.find((r) => r.role.id === id)!).filter((r) => !ws.dismissed.includes(r.role.id));
  return (
    <>
      <PageHeader title="Discover" lead={mode === "for-you" ? "Careers that connect to your background, with the reasons in view." : "Careers further down your list, ordered only by what your evidence could support."}>
        <Dialog><DialogTrigger asChild><Button className="lg:hidden"><SlidersHorizontal />Adjust</Button></DialogTrigger><DialogContent side title="Adjust recommendations"><Criteria ws={ws} /></DialogContent></Dialog>
      </PageHeader>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3"><Segmented label="Which careers to show" value={mode} onChange={(m) => { setMode(m); setCount(PAGE); }} options={[{ value: "for-you", label: "For you" }, { value: "outside", label: "Outside the usual" }]} /><EvidenceKey /></div>
          {!p.experiences.length && <div className="mb-5"><Notice>These lean on your studies and interests. <Link href="/profile" className="link">Add an experience</Link> to see stronger evidence.</Notice></div>}
          {list.length ? <div className="space-y-5">{list.slice(0, count).map((r) => <CareerCard key={r.role.id} rec={r} mode={mode} saved={ws.saved.includes(r.role.id)} liked={ws.signals.some((s) => s.roleId === r.role.id && s.kind === "more")} comparing={compare.includes(r.role.id)} canCompare={chosen.length < 3} onCompare={() => setCompare((c) => (c.includes(r.role.id) ? c.filter((x) => x !== r.role.id) : [...c, r.role.id]))} />)}</div>
            : <EmptyState title="Nothing left in this view" body="You have removed every career here. Bring some back below, or reset your preferences to start over."><Button onClick={() => actions.resetPreferences()}>Reset preferences</Button></EmptyState>}
          {count < list.length && <Button className="mt-6 w-full" onClick={() => setCount(count + PAGE)}>Show {Math.min(PAGE, list.length - count)} more</Button>}
          {ws.dismissed.length > 0 && <details className="mt-8 border-t pt-5"><summary className="min-h-9 font-medium">Removed careers ({ws.dismissed.length})</summary><ul className="mt-2 divide-y">{ws.dismissed.map((id) => ROLE_BY_ID[id] && <li key={id} className="flex items-center justify-between py-2">{ROLE_BY_ID[id].label}<Button size="sm" variant="quiet" aria-label={`Bring back ${ROLE_BY_ID[id].label}`} onClick={() => actions.restore(id)}>Bring back</Button></li>)}</ul></details>}
        </div>
        <aside aria-label="Adjust recommendations" className="hidden lg:block"><div className="sticky top-10 max-h-[calc(100dvh-60px)] overflow-y-auto pb-4 pr-1"><Criteria ws={ws} /></div></aside>
      </div>
      {chosen.length > 0 && (
        <div className="fixed inset-x-3 bottom-[76px] z-30 mx-auto flex max-w-xl items-center justify-between gap-3 rounded-card border border-line-strong/50 bg-surface px-4 py-2.5 shadow-lift md:bottom-5 md:left-[236px]" role="region" aria-label="Comparison selection">
          <p className="min-w-0 truncate text-sm">{chosen.length === 1 ? `${chosen[0].role.label}. Choose one more to compare.` : chosen.map((c) => c.role.label).join(", ")}</p>
          <div className="flex shrink-0 gap-1"><Button size="sm" variant="quiet" onClick={() => setCompare([])}>Clear</Button><Dialog onOpenChange={(o) => o && track("careers_compared", { count: chosen.length })}><DialogTrigger asChild><Button size="sm" variant="primary" disabled={chosen.length < 2}>Compare {chosen.length > 1 ? chosen.length : ""}</Button></DialogTrigger><CompareContent recs={chosen} /></Dialog></div>
        </div>
      )}
    </>
  );
}
