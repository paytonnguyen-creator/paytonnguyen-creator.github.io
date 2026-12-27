"use client";
import { SKILLS, WORK_STYLES } from "@/lib/domain/taxonomy";
import { BANDS, type Recommendation } from "@/lib/engine/recommend";
import { EvidenceMark } from "../evidence";
import { DialogContent } from "../ui/dialog";

export function CompareContent({ recs }: { recs: Recommendation[] }) {
  const skillsOf = (r: Recommendation) => [...r.role.required, ...r.role.preferred];
  const shared = recs.length ? skillsOf(recs[0]).filter((s) => recs.every((r) => skillsOf(r).includes(s))) : [];
  const rows: { label: string; cell: (r: Recommendation) => React.ReactNode }[] = [
    { label: "What sets it apart", cell: (r) => r.role.distinct },
    { label: "Your evidence", cell: (r) => <><span className="font-medium">{BANDS[r.band].label}</span><ul className="mt-2 space-y-1.5">{r.matched.slice(0, 4).map((e) => <li key={e.skill} className="flex items-center gap-2"><EvidenceMark line={e.level === "demonstrated" ? "solid" : "dashed"} />{SKILLS[e.skill].label}</li>)}</ul></> },
    { label: "Biggest gaps", cell: (r) => { const g = r.gaps.filter((x) => x.required).slice(0, 3); return g.length ? <ul className="space-y-1.5">{g.map((x) => <li key={x.skill} className="flex items-center gap-2"><EvidenceMark line={x.studied ? "dashed" : "dotted"} />{SKILLS[x.skill].label}</li>)}</ul> : "None among the skills it usually needs"; } },
    { label: "Kind of work", cell: (r) => r.role.work.map((w) => WORK_STYLES[w].label).join(", ") },
    { label: "Only in this role", cell: (r) => skillsOf(r).filter((s) => recs.every((o) => o === r || !skillsOf(o).includes(s))).map((s) => SKILLS[s].label).join(", ") || "Nothing unique" },
    { label: "Industries", cell: (r) => r.role.industries.join(", ") },
    { label: "What to show", cell: (r) => r.role.portfolio },
  ];
  return (
    <DialogContent wide title="Compare careers" description={shared.length ? `They share ${shared.map((s) => SKILLS[s].label.toLowerCase().replace("sql", "SQL")).join(", ")}, so work on these helps with all of them.` : "These roles share no core skills, so choosing between them is a real fork."}>
      <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0" tabIndex={0} role="region" aria-label="Comparison table">
        <table className="w-full min-w-[640px] table-fixed border-collapse text-left text-[15px]">
          <thead><tr><th className="w-32 pb-3 pr-4 align-bottom text-sm font-medium text-mute">Compare</th>{recs.map((r) => <th key={r.role.id} scope="col" className="pb-3 pr-5 align-bottom text-lg font-semibold leading-tight">{r.role.label}</th>)}</tr></thead>
          <tbody>{rows.map((row) => <tr key={row.label} className="border-t align-top"><th scope="row" className="py-3.5 pr-4 text-sm font-medium text-mute">{row.label}</th>{recs.map((r) => <td key={r.role.id} className="py-3.5 pr-5">{row.cell(r)}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </DialogContent>
  );
}
