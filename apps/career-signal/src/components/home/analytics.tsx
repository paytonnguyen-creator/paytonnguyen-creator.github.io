"use client";
import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { AnalyticsEvent } from "@/lib/analytics/events";
import { PLANNED_EVENTS } from "@/lib/analytics/events";
import { computeMetrics, featureUsage, funnel } from "@/lib/analytics/metrics";
import { SIMULATION, simulateEvents } from "@/lib/analytics/simulate";
import { analyticsOn, readEvents } from "@/lib/analytics/track";
import { EmptyState, LoadingState, Notice, PageHeader } from "../states";
import { Segmented } from "../ui/controls";

type Source = "self" | "demo" | "simulated";
const TITLE: Record<Source, string> = { self: "Recorded in this browser, using your own profile", demo: "Recorded in this browser, using a sample student", simulated: "Simulated, not real usage" };

function Bars({ title, note, rows }: { title: string; note: string; rows: { name: string; sessions: number }[] }) {
  const data = rows.map((r) => ({ ...r }));
  return (
    <figure className="card p-5">
      <figcaption><h2 className="text-lg">{title}</h2><p className="mt-0.5 text-sm text-mute">{note}</p></figcaption>
      <div className="mt-4" style={{ height: rows.length * 42 + 34 }} aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 0, right: 40, top: 0, bottom: 0 }} accessibilityLayer={false}>
            <CartesianGrid horizontal={false} stroke="var(--color-line)" />
            <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "var(--color-mute)", fontSize: 12 }} />
            <YAxis type="category" dataKey="name" width={142} tickLine={false} axisLine={{ stroke: "var(--color-line-strong)" }} tick={{ fill: "var(--color-ink-2)", fontSize: 13 }} />
            <Tooltip cursor={{ fill: "var(--color-sunken)" }} formatter={(v) => [`${v} sessions`, ""]} separator="" contentStyle={{ border: "1px solid var(--color-line)", borderRadius: 8, fontSize: 13 }} labelStyle={{ fontWeight: 600 }} itemStyle={{ color: "var(--color-ink)" }} />
            <Bar dataKey="sessions" fill="var(--color-accent)" barSize={18} radius={[0, 4, 4, 0]} isAnimationActive={false}><LabelList dataKey="sessions" position="right" fill="var(--color-ink)" fontSize={13} /></Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-3 text-sm"><summary className="min-h-7 text-ink-2">View as a table</summary><table className="mt-2 w-full text-left"><thead><tr className="text-mute"><th className="py-1 font-medium">Name</th><th className="py-1 text-right font-medium">Sessions</th></tr></thead><tbody>{rows.map((r) => <tr key={r.name} className="border-t"><td className="py-1.5">{r.name}</td><td className="py-1.5 text-right tabular-nums">{r.sessions}</td></tr>)}</tbody></table></details>
    </figure>
  );
}

export function AnalyticsPage() {
  const [source, setSource] = useState<Source>("self");
  const [local, setLocal] = useState<AnalyticsEvent[] | null>(null);
  useEffect(() => setLocal(readEvents()), []);
  const events = useMemo(() => (source === "simulated" ? simulateEvents() : (local ?? []).filter((e) => e.mode === source)), [source, local]);
  if (!local) return <LoadingState />;
  const sessions = new Set(events.map((e) => e.session)).size;
  return (
    <>
      <PageHeader title="Product analytics" lead="How the product is measured, with every definition in view." />
      <Segmented label="Data source" value={source} onChange={setSource} options={[{ value: "self", label: "This browser" }, { value: "demo", label: "This browser, demo use" }, { value: "simulated", label: "Simulated" }]} />
      <div className="mt-4">{source === "simulated"
        ? <Notice tone="caution"><strong>These numbers are simulated.</strong> They come from rates typed into a file, such as {Math.round(SIMULATION.completes * 100)} percent finishing onboarding and {Math.round(SIMULATION.saveRate * 100)} percent of viewed careers being saved. They show how the dashboard works and say nothing about real students.</Notice>
        : <Notice>This covers one browser, so treat it as a check that events work and not as evidence about users.{!analyticsOn() && " Recording is currently off."}</Notice>}</div>
      {!events.length ? <div className="mt-6"><EmptyState title="No events here yet" body={source === "demo" ? "Open a sample student and look around, then come back." : "Use the product for a few minutes, then come back. Nothing is estimated or filled in."} /></div> : (
        <>
          <p className="mb-3 mt-7 text-sm text-mute">{TITLE[source]}. {sessions} {sessions === 1 ? "session" : "sessions"}, {events.length} events.</p>
          <dl className="grid gap-px overflow-hidden rounded-card border bg-line sm:grid-cols-2 lg:grid-cols-3">
            {computeMetrics(events).map((m) => (
              <div key={m.key} className="bg-surface p-5">
                <dt className="text-sm font-medium text-ink-2">{m.label}</dt>
                <dd><span className="mt-1 block text-[30px] font-semibold leading-tight tracking-tight">{m.value === null ? "No data" : `${Math.round(m.value * 100)}%`}</span><span className="text-sm text-mute">{m.numerator} of {m.denominator}{source === "simulated" ? ", simulated" : ""}</span><details className="mt-3 text-sm"><summary className="min-h-7 text-ink-2">Definition</summary><p className="mt-1.5 text-ink-2">{m.formula}</p><p className="mt-1.5 text-mute">{m.note}</p></details></dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 grid gap-6 lg:grid-cols-2"><Bars title="Core journey" note={`Sessions that reached each step and all steps before it${source === "simulated" ? ". Simulated" : ""}`} rows={funnel(events).map((f) => ({ name: f.step, sessions: f.sessions }))} /><Bars title="Feature usage" note={`Sessions that used each feature at least once${source === "simulated" ? ". Simulated" : ""}`} rows={featureUsage(events).filter((f) => source !== "simulated" || f.sessions > 0).map((f) => ({ name: f.feature, sessions: f.sessions }))} /></div>
          {source !== "simulated" && <details className="mt-8 border-t pt-5"><summary className="min-h-9 font-medium">Recorded events, exactly as stored</summary><div className="mt-3 max-h-96 overflow-auto rounded-[10px] bg-surface p-4" tabIndex={0} role="region" aria-label="Recorded events"><table className="w-full min-w-[480px] text-left text-sm"><tbody>{[...events].reverse().slice(0, 100).map((e, i) => <tr key={i} className="border-t align-top first:border-0"><td className="whitespace-nowrap py-1.5 pr-4 text-mute">{new Date(e.at).toLocaleString()}</td><td className="py-1.5 pr-4 font-medium">{e.name}</td><td className="py-1.5 text-ink-2">{Object.entries(e.props).map(([k, v]) => `${k} ${v}`).join(", ")}</td></tr>)}</tbody></table></div></details>}
        </>
      )}
      <p className="mt-8 max-w-[70ch] text-sm text-mute">Roadmap engagement and Decision Lab adoption are defined in the tracking plan and will appear when those features exist. The reserved events are {PLANNED_EVENTS.join(", ")}.</p>
    </>
  );
}
