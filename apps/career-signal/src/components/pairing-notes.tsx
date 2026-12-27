import Link from "next/link";
import type { Pairing } from "@/lib/domain/pairings";
import { ROLE_BY_ID } from "@/lib/domain/roles";
import { DISCIPLINES } from "@/lib/domain/taxonomy";
import { cn } from "@/lib/cn";

/** What two fields can point toward together, always framed as an idea. */
export function PairingNotes({ pairings, className }: { pairings: Pairing[]; className?: string }) {
  if (!pairings.length) return null;
  return (
    <div className={cn("space-y-4 rounded-card border border-accent-line bg-accent-wash p-5", className)}>
      {pairings.map((p) => (
        <div key={p.major + p.minor}>
          <p className="font-medium">{DISCIPLINES[p.major].label} with {DISCIPLINES[p.minor].label} can point toward {p.direction}.</p>
          <ul className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-[15px]">{p.roles.map((r) => <li key={r}><Link className="link" href={`/paths/${r}`}>{ROLE_BY_ID[r].label}</Link></li>)}</ul>
        </div>
      ))}
      <p className="text-sm text-ink-2">An idea to explore. Employers will still look for experience behind it.</p>
    </div>
  );
}
