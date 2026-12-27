"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bookmark, BookmarkCheck, CircleHelp, Columns2, Plus, X } from "lucide-react";
import { ROLE_BY_ID } from "@/lib/domain/roles";
import { DISMISS_REASONS, type DismissReason } from "@/lib/domain/schema";
import { FAMILIES, SKILLS } from "@/lib/domain/taxonomy";
import { BANDS, similarRoles, type FeedMode, type Recommendation } from "@/lib/engine/recommend";
import { track } from "@/lib/analytics/track";
import { actions } from "@/lib/store";
import { EvidenceMark, lineFor } from "../evidence";
import { useToast } from "../states";
import { Button } from "../ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "../ui/dialog";
import { ExplainContent } from "./explain-dialog";

const seen = new Set<string>();
function useViewed(roleId: string, mode: FeedMode) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const key = `${mode}:${roleId}`;
    if (!ref.current || seen.has(key)) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Tall cards on small screens can never be half visible, so filling half the screen counts too.
    const io = new IntersectionObserver(([e]) => {
      clearTimeout(timer);
      const visible = e.isIntersecting && (e.intersectionRatio >= 0.5 || e.intersectionRect.height >= window.innerHeight * 0.5);
      if (visible) timer = setTimeout(() => { if (!seen.has(key)) { seen.add(key); track("recommendation_viewed", { roleId, mode }); } io.disconnect(); }, 1000);
    }, { threshold: [0, 0.25, 0.5, 0.75] });
    io.observe(ref.current);
    return () => { clearTimeout(timer); io.disconnect(); };
  }, [roleId, mode]);
  return ref;
}

export function DismissDialog({ rec, children }: { rec: Recommendation; children: React.ReactNode }) {
  const toast = useToast();
  const { id, label } = rec.role;
  const go = (reason: DismissReason) => {
    actions.dismiss(id, reason);
    track("recommendation_dismissed", { roleId: id, reason });
    toast({ text: `${label} removed`, undo: () => actions.restore(id) });
  };
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent title={`Remove ${label}?`} description="The reason decides what changes. The first two lower similar careers. The others only hide this one.">
        <div className="space-y-2">{(Object.keys(DISMISS_REASONS) as DismissReason[]).map((r) => <DialogClose key={r} asChild><Button className="w-full justify-start text-left" onClick={() => go(r)}>{DISMISS_REASONS[r]}</Button></DialogClose>)}</div>
      </DialogContent>
    </Dialog>
  );
}

export function CareerCard({ rec, mode, saved, comparing, canCompare, onCompare, liked }: { rec: Recommendation; mode: FeedMode; saved: boolean; comparing: boolean; canCompare: boolean; onCompare: () => void; liked: boolean }) {
  const { role } = rec;
  const ref = useViewed(role.id, mode);
  const toast = useToast();
  const [more, setMore] = useState(false);
  const missing = rec.gaps.filter((g) => !g.studied);
  const gaps = (missing.length ? missing : rec.gaps).slice(0, 3);

  return (
    <article ref={ref} aria-labelledby={`t-${role.id}`} className="card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm text-mute">{FAMILIES[role.family].label}{rec.lessExpected && <span className="font-medium text-accent-deep">. Less expected for your background</span>}</p>
          <h2 id={`t-${role.id}`} className="mt-1 text-[22px]"><Link href={`/paths/${role.id}`} className="hover:text-accent-deep hover:underline hover:underline-offset-4">{role.label}</Link></h2>
        </div>
        <DismissDialog rec={rec}><Button variant="quiet" size="icon" aria-label={`Remove ${role.label}`} className="-mr-2 -mt-1"><X /></Button></DismissDialog>
      </div>
      <p className="mt-2 max-w-[62ch] text-ink-2">{role.summary}</p>
      <p className="mt-4 max-w-[62ch] border-l-2 border-accent pl-4 font-medium">{rec.why}</p>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div><h3 className="text-sm">{BANDS[rec.band].label}</h3>{rec.matched.length ? <ul className="mt-2 space-y-1.5 text-[15px]">{rec.matched.slice(0, 3).map((e) => <li key={e.skill} className="flex items-center gap-2.5"><EvidenceMark line={lineFor(e.level)} />{SKILLS[e.skill].label}</li>)}</ul> : <p className="mt-2 text-[15px] text-mute">Nothing in your background yet.</p>}</div>
        <div><h3 className="text-sm">{gaps.length ? "Still to show" : "No clear gaps"}</h3><ul className="mt-2 space-y-1.5 text-[15px]">{gaps.map((g) => <li key={g.skill} className="flex items-center gap-2.5"><EvidenceMark line={g.studied ? "dashed" : "dotted"} />{SKILLS[g.skill].label}</li>)}</ul></div>
      </div>
      <p className="mt-4 text-sm text-mute">Found in {role.industries.slice(0, 3).join(", ").toLowerCase()}</p>

      <div className="mt-5 flex flex-wrap gap-2 border-t pt-4">
        <Button size="sm" variant={saved ? "on" : "primary"} aria-pressed={saved} onClick={() => { if (!saved) track("recommendation_saved", { roleId: role.id, lessExpected: rec.lessExpected }); actions.toggleSave(role.id); }}>{saved ? <BookmarkCheck /> : <Bookmark />}{saved ? "Saved" : "Save"}</Button>
        <Dialog onOpenChange={(o) => o && track("recommendation_explanation_opened", { roleId: role.id })}><DialogTrigger asChild><Button size="sm"><CircleHelp />Why this?</Button></DialogTrigger><ExplainContent rec={rec} /></Dialog>
        <Button size="sm" variant={comparing ? "on" : "secondary"} aria-pressed={comparing} disabled={!comparing && !canCompare} onClick={onCompare}><Columns2 />{comparing ? "Comparing" : "Compare"}</Button>
        <Button size="sm" variant="quiet" aria-expanded={more} onClick={() => setMore(!more)}><Plus className={more ? "rotate-45 transition-transform" : "transition-transform"} />Similar careers</Button>
      </div>
      {more && (
        <div className="rise mt-4 rounded-[10px] bg-paper p-4">
          <ul className="space-y-3">{similarRoles(role.id).map(({ role: r, shared }) => <li key={r.id}><Link href={`/paths/${r.id}`} className="link">{r.label}</Link><p className="text-sm text-mute">{shared.length ? `Also uses ${shared.slice(0, 3).map((s) => SKILLS[s].label.toLowerCase().replace("sql", "SQL")).join(", ")}` : ROLE_BY_ID[r.id].distinct}</p></li>)}</ul>
          <div className="mt-4 border-t pt-3">
            {liked ? <p className="text-sm text-ink-2">Careers like this now rank higher. <button type="button" className="link min-h-9" onClick={() => actions.undoMoreLike(role.id)}>Undo</button></p> : <Button size="sm" onClick={() => { actions.moreLike(role.id); track("recommendation_more_like", { roleId: role.id }); toast({ text: "Similar careers moved up", undo: () => actions.undoMoreLike(role.id) }); }}>Show me more like this</Button>}
          </div>
        </div>
      )}
    </article>
  );
}
