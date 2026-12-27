import Link from "next/link";
import type { Profile } from "@/lib/domain/schema";
import { DEFAULT_WEIGHTS } from "@/lib/domain/schema";
import { INTERESTS, SKILLS } from "@/lib/domain/taxonomy";
import { demonstrated, gatherEvidence } from "@/lib/engine/evidence";
import { connections } from "@/lib/engine/explore";
import { recommend } from "@/lib/engine/recommend";
import { pairingsFor } from "@/lib/domain/pairings";
import { EvidenceItem } from "./evidence";
import { PairingNotes } from "./pairing-notes";

const Block = ({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) => <section><h3 className="text-lg">{title}</h3>{note && <p className="mt-1 text-sm text-mute">{note}</p>}<div className="mt-3">{children}</div></section>;
const None = ({ children }: { children: React.ReactNode }) => <p className="text-[15px] text-mute">{children}</p>;

export function ProfileSummary({ profile }: { profile: Profile }) {
  const evidence = gatherEvidence(profile);
  const shown = demonstrated(evidence);
  const strongest = shown.slice(0, 4);
  const transferable = shown.filter((e) => "transferable" in SKILLS[e.skill] && !strongest.includes(e)).slice(0, 5);
  const studied = Object.values(evidence).filter((e) => e.level === "studied").sort((a, b) => b.strength - a.strength).slice(0, 4);
  const links = connections(profile);
  const worth = recommend(profile, DEFAULT_WEIGHTS, []).filter((r) => r.lessExpected).slice(0, 3);
  return (
    <div className="grid gap-x-12 gap-y-9 lg:grid-cols-2">
      <Block title="Strongest demonstrated capabilities" note="Skills you applied outside a class.">
        {strongest.length ? <ul className="space-y-2.5">{strongest.map((e) => <EvidenceItem key={e.skill} line="solid" source={e.sources.filter((s) => s.type === "experience").map((s) => s.label).join(", ")}>{SKILLS[e.skill].label}</EvidenceItem>)}</ul> : <None>Add an experience and choose the skills it used to see this fill in.</None>}
      </Block>
      <Block title="Other transferable skills" note="These carry into most kinds of work.">
        {transferable.length ? <ul className="space-y-2.5">{transferable.map((e) => <EvidenceItem key={e.skill} line="solid" source={e.sources[0].label}>{SKILLS[e.skill].label}</EvidenceItem>)}</ul> : studied.length ? <><None>Nothing beyond your strongest skills yet. Your studies also introduce these.</None><ul className="mt-3 space-y-2.5">{studied.map((e) => <EvidenceItem key={e.skill} line="dashed" source={e.sources[0].label}>{SKILLS[e.skill].label}</EvidenceItem>)}</ul></> : <None>These appear once you describe an experience.</None>}
      </Block>
      <Block title="Connections in your background" note="Two parts of your story that meet in one kind of work.">
        <PairingNotes pairings={pairingsFor(profile)} className="mb-5" />
        {links.length ? <ul className="space-y-4">{links.map((c) => <li key={c.role.id}><Link href={`/paths/${c.role.id}`} className="link">{c.role.label}</Link><p className="mt-0.5 text-[15px] text-ink-2">{c.text}</p></li>)}</ul> : <None>Connections need at least two sources, such as a major and an experience.</None>}
      </Block>
      <Block title="Areas worth exploring" note="Paths that people may not suggest first for your background.">
        {worth.length ? <ul className="space-y-4">{worth.map((r) => <li key={r.role.id}><Link href={`/paths/${r.role.id}`} className="link">{r.role.label}</Link><p className="mt-0.5 text-[15px] text-ink-2">{r.why}</p></li>)}</ul> : <None>Nothing stands out yet. Discover also has a view outside your recommendations.</None>}
        {profile.interests.length > 0 && <p className="mt-5 text-[15px] text-ink-2"><span className="font-semibold text-ink">Industry interests</span> {profile.interests.map((i) => INTERESTS[i].label).join(", ")}</p>}
      </Block>
    </div>
  );
}
