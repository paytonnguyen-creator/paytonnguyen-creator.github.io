"use client";
import Link from "next/link";
import { SKILLS } from "@/lib/domain/taxonomy";
import { BANDS, type Recommendation } from "@/lib/engine/recommend";
import { EvidenceItem, EvidenceKey, lineFor } from "../evidence";
import { DialogContent } from "../ui/dialog";

const pts = (n: number) => Math.round(n * 100);
export function ExplainContent({ rec }: { rec: Recommendation }) {
  const used = rec.parts.filter((p) => p.used);
  const skipped = rec.parts.filter((p) => !p.used);
  return (
    <DialogContent title={`Why ${rec.role.label}`} description="This comes from written rules applied to your answers. No AI was involved.">
      <h3 className="text-base">Evidence from your background</h3>
      <p className="mb-3 mt-1 text-sm text-mute">{BANDS[rec.band].label}. {BANDS[rec.band].note}</p>
      <ul className="space-y-2.5">
        {rec.matched.slice(0, 5).map((e) => <EvidenceItem key={e.skill} line={lineFor(e.level)} source={e.sources.map((s) => s.label).join(", ")}>{SKILLS[e.skill].label}</EvidenceItem>)}
        {rec.gaps.filter((g) => !g.studied).slice(0, 3).map((g) => <EvidenceItem key={g.skill} line="dotted" source={g.required ? "Usually needed for this role" : "Helpful for this role"}>{SKILLS[g.skill].label}</EvidenceItem>)}
      </ul>
      <EvidenceKey className="mt-4 border-t pt-4" />

      <h3 className="mt-7 text-base">How it was ordered</h3>
      <p className="mt-1 text-sm text-mute">Points decide the order of your feed. They are not a prediction that you would enjoy the job or be hired.</p>
      <ul className="mt-4 space-y-4">
        {used.map((p) => (
          <li key={p.key}>
            <div className="flex justify-between gap-4 text-[15px]"><span className="font-medium">{p.label}</span><span className="tabular-nums">{pts(p.share)} points</span></div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-accent-line" aria-hidden><div className="h-full rounded-full bg-accent" style={{ width: `${pts(p.value)}%` }} /></div>
            <p className="mt-1 text-sm text-mute">{p.detail}</p>
          </li>
        ))}
        {Math.abs(rec.adjustment) >= 0.005 && <li className="flex justify-between gap-4 text-[15px]"><span><span className="font-medium">Your feedback</span><span className="block text-sm text-mute">From cards you saved, dismissed or asked to see more of.</span></span><span className="tabular-nums">{rec.adjustment > 0 ? "+" : "−"}{Math.abs(pts(rec.adjustment))} points</span></li>}
        <li className="flex justify-between border-t pt-3 text-[15px] font-semibold"><span>Total for ordering</span><span className="tabular-nums">{pts(rec.score)} of 100</span></li>
      </ul>
      {skipped.length > 0 && <p className="mt-4 text-sm text-mute">Left out because you have not answered yet. {skipped.map((p) => p.label).join(", ")}.</p>}
      <p className="mt-6 text-[15px]"><Link className="link" href={`/paths/${rec.role.id}`}>Read about the role</Link></p>
    </DialogContent>
  );
}
