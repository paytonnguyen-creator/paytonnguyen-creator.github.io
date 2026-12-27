"use client";
import Link from "next/link";
import { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import { SKILLS } from "@/lib/domain/taxonomy";
import { ROLE_BY_ID } from "@/lib/domain/roles";
import { demonstrated, gatherEvidence } from "@/lib/engine/evidence";
import { buildNarrative, LENS_BY_ID, rankNarratives } from "@/lib/engine/narrative";
import { feed, recommend } from "@/lib/engine/recommend";
import { useStore } from "@/lib/store";
import { EvidenceItem } from "../evidence";
import { EmptyState, LoadingState, PageHeader } from "../states";
import { Button } from "../ui/button";

export function HomePage() {
  const { ready, ws } = useStore();
  const recs = useMemo(() => feed(recommend(ws.profile, ws.weights, ws.signals), "for-you", ws.dismissed), [ws]);
  if (!ready) return <LoadingState />;
  const p = ws.profile;
  if (!ws.onboarding.completedAt) {
    const begun = p.disciplines.length + p.minors.length + p.experiences.length + p.interests.length > 0;
    return <><PageHeader title="Home" /><EmptyState title={begun ? "Pick up where you left off" : "Start with what you have already done"} body={begun ? "Your answers are saved on this device. Finish the last few steps to see your profile." : "Five short steps turn your studies and experiences into a profile, and then into careers worth a look."}><Button asChild variant="primary"><Link href="/start">{begun ? "Continue" : "Set up my profile"}</Link></Button><Button asChild><Link href="/#demo">Try a sample student</Link></Button></EmptyState></>;
  }
  const shown = demonstrated(gatherEvidence(p)).slice(0, 4);
  const surprise = recs.find((r) => r.lessExpected && !ws.saved.includes(r.role.id));
  const top = recs.filter((r) => r !== surprise && !ws.saved.includes(r.role.id)).slice(0, 3);
  const active = ws.narratives.find((n) => n.id === ws.activeNarrativeId && LENS_BY_ID[n.lensId]);
  const headline = active ? active.edits.headline ?? buildNarrative(LENS_BY_ID[active.lensId], p).fields.headline : null;
  const next = !p.experiences.length ? { text: "Describe one experience. It is the quickest way to improve everything here.", href: "/profile", label: "Add an experience" }
    : !ws.saved.length ? { text: "Save one career that makes you curious. You can always change your mind.", href: "/discover", label: "Open Discover" }
    : !active ? { text: `Your background supports a ${rankNarratives(p)[0].lens.label.toLowerCase()} story. See how it reads.`, href: "/identity", label: "Open Identity Studio" }
    : !ws.steps.length ? { text: "Choose one small step that would fill a gap.", href: `/paths/${ws.saved[0]}`, label: "See suggested steps" }
    : { text: SKILLS[ws.steps[0].skillId].nextStep, href: "/saved", label: "See saved steps" };
  return (
    <>
      <PageHeader title={p.name ? `Hello, ${p.name}` : "Home"} />
      <section className="flex flex-wrap items-center justify-between gap-5 rounded-card bg-ink px-6 py-6 text-white"><div className="max-w-[58ch]"><h2 className="text-sm font-medium text-white/75">A good next step</h2><p className="mt-1 text-xl font-semibold leading-snug">{next.text}</p></div><Button asChild className="border-transparent focus-visible:outline-white"><Link href={next.href}>{next.label}<ArrowRight /></Link></Button></section>
      <div className="mt-10 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-10">
          {surprise && <section><h2 className="text-xl">One you may not have considered</h2><div className="card mt-3 p-5"><Link href={`/paths/${surprise.role.id}`} className="link text-lg">{surprise.role.label}</Link><p className="mt-1.5 text-ink-2">{surprise.role.summary}</p><p className="mt-3 border-l-2 border-accent pl-4 font-medium">{surprise.why}</p></div></section>}
          {top.length > 0 && <section><div className="flex items-baseline justify-between gap-4"><h2 className="text-xl">High on your list</h2><Link href="/discover" className="link text-[15px]">See all in Discover</Link></div><ul className="mt-3 divide-y border-y">{top.map((r) => <li key={r.role.id} className="py-3.5"><Link href={`/paths/${r.role.id}`} className="link">{r.role.label}</Link><p className="mt-0.5 text-[15px] text-ink-2">{r.why}</p></li>)}</ul></section>}
        </div>
        <div className="space-y-10">
          <section><h2 className="text-xl">What you have shown</h2>{shown.length ? <ul className="mt-3 space-y-2.5">{shown.map((e) => <EvidenceItem key={e.skill} line="solid" source={e.sources[0].label}>{SKILLS[e.skill].label}</EvidenceItem>)}</ul> : <p className="mt-2 text-ink-2">Add an experience to see your demonstrated skills.</p>}<p className="mt-4"><Link href="/profile" className="link text-[15px]">See your full profile</Link></p></section>
          <section><h2 className="text-xl">Your positioning</h2>{active ? <><p className="mt-2 font-medium">{active.name}</p><p className="mt-1 text-ink-2">{headline}</p></> : <p className="mt-2 text-ink-2">You have not chosen one yet.</p>}<p className="mt-3"><Link href="/identity" className="link text-[15px]">Open Identity Studio</Link></p></section>
          {ws.saved.length > 0 && <section><h2 className="text-xl">Saved careers</h2><ul className="mt-2 space-y-1.5">{ws.saved.slice(-4).filter((id) => ROLE_BY_ID[id]).map((id) => <li key={id}><Link href={`/paths/${id}`} className="link">{ROLE_BY_ID[id].label}</Link></li>)}</ul><p className="mt-3"><Link href="/saved" className="link text-[15px]">See everything saved</Link></p></section>}
        </div>
      </div>
    </>
  );
}
