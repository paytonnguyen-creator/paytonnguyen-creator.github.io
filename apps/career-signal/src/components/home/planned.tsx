import Link from "next/link";
import { Notice, PageHeader } from "../states";
import { Button } from "../ui/button";

export function PlannedPage({ title, lead, points, today }: { title: string; lead: string; points: string[]; today: { text: string; href: string; label: string } }) {
  return (
    <div className="max-w-2xl">
      <PageHeader title={title} lead={lead} />
      <Notice>Planned for the next phase. The core experience comes first, and this page describes the intent so you can tell us whether it matters to you.</Notice>
      <h2 className="mb-3 mt-9 text-xl">What it should do</h2>
      <ul className="list-disc space-y-2 pl-5 text-ink-2 marker:text-line-strong">{points.map((p) => <li key={p}>{p}</li>)}</ul>
      <h2 className="mb-2 mt-9 text-xl">What you can do today</h2>
      <p className="text-ink-2">{today.text}</p>
      <div className="mt-5 flex flex-wrap gap-3"><Button asChild variant="primary"><Link href={today.href}>{today.label}</Link></Button><Button asChild><Link href="/feedback">Tell us what you need</Link></Button></div>
    </div>
  );
}
