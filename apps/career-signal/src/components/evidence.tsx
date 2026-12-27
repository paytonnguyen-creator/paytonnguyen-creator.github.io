import type { EvidenceLevel } from "@/lib/engine/evidence";
import type { Support } from "@/lib/engine/narrative";
import { cn } from "@/lib/cn";

/* The evidence line. One visual rule runs through the product. A solid line is
 * something the person has done, a dashed line is something they have studied
 * and a dotted line is still ahead. Shape carries the meaning, never color alone. */

export type Line = "solid" | "dashed" | "dotted";
export const lineFor = (l: EvidenceLevel | Support): Line => (l === "demonstrated" || l === "supported" ? "solid" : l === "studied" ? "dashed" : "dotted");
export const LINE_LABEL: Record<Line, string> = { solid: "Shown", dashed: "Studied", dotted: "Ahead" };
export const strokeOf: Record<Line, { stroke: string; strokeWidth: number; strokeDasharray?: string }> = {
  solid: { stroke: "var(--color-accent)", strokeWidth: 2.25 },
  dashed: { stroke: "var(--color-accent)", strokeWidth: 1.75, strokeDasharray: "6 4" },
  dotted: { stroke: "var(--color-line-strong)", strokeWidth: 2, strokeDasharray: "0.1 5" },
};

export function EvidenceMark({ line, className }: { line: Line; className?: string }) {
  const end = line === "solid" ? { fill: "var(--color-accent)", stroke: "var(--color-accent)" } : { fill: "var(--color-surface)", stroke: line === "dashed" ? "var(--color-accent)" : "var(--color-line-strong)" };
  return (
    <svg viewBox="0 0 34 10" width="34" height="10" className={cn("shrink-0", className)} role="img" aria-label={LINE_LABEL[line]}>
      <line x1="1.5" y1="5" x2="24" y2="5" strokeLinecap="round" {...strokeOf[line]} />
      <circle cx="28.5" cy="5" r="3.5" strokeWidth="1.75" {...end} />
    </svg>
  );
}

export function EvidenceKey({ className }: { className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink-2", className)} aria-label="How to read evidence lines">
      <li className="flex items-center gap-2"><EvidenceMark line="solid" />You have shown it</li>
      <li className="flex items-center gap-2"><EvidenceMark line="dashed" />You have studied it</li>
      <li className="flex items-center gap-2"><EvidenceMark line="dotted" />Still ahead</li>
    </ul>
  );
}

export function EvidenceItem({ line, children, source }: { line: Line; children: React.ReactNode; source?: string }) {
  return (
    <li className="flex items-start gap-3 text-[15px]">
      <EvidenceMark line={line} className="mt-[7px]" />
      <span className="min-w-0">{children}{source && <span className="block text-sm text-mute">{source}</span>}</span>
    </li>
  );
}
