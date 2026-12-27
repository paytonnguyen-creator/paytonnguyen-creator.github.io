"use client";
import { useState } from "react";
import { PERSONAS } from "@/lib/domain/personas";
import { buildNarrative, LENS_BY_ID, SUPPORT } from "@/lib/engine/narrative";
import { EvidenceItem, lineFor } from "../evidence";
import { Segmented } from "../ui/controls";

const theo = PERSONAS[1].profile;
const OPTIONS = ["sustainability-strategy", "business-analytics", "technology-consulting"].map((id) => ({ value: id, label: LENS_BY_ID[id].label }));

export function PositioningDemo() {
  const [lens, setLens] = useState(OPTIONS[0].value);
  const n = buildNarrative(LENS_BY_ID[lens], theo);
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[0.8fr_1.4fr]">
      <div className="rounded-card border border-dashed border-line-strong/60 p-6">
        <h3 className="text-base">How it often starts</h3>
        <p className="mt-3 text-lg leading-snug text-ink-2">&ldquo;Environmental economics and data science student. Did a dining waste project and interned with the city. Open to anything.&rdquo;</p>
        <p className="mt-4 text-sm text-mute">Everything here is true. It leaves the reader to work out why it matters.</p>
      </div>
      <div className="card p-6">
        <Segmented label="Choose a positioning" value={lens} options={OPTIONS} onChange={setLens} />
        <div key={lens} className="rise" aria-live="polite">
          <p className="mt-5 text-xl font-semibold leading-snug tracking-tight">{n.fields.headline}</p>
          <ul className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2">{n.statements.slice(0, 6).map((s) => <EvidenceItem key={s.text} line={lineFor(s.support)} source={s.sources[0] ?? SUPPORT[s.support].label}>{s.text}</EvidenceItem>)}</ul>
        </div>
      </div>
    </div>
  );
}
