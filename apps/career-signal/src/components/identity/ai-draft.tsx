"use client";
import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { DraftSchema, type Draft } from "@/lib/domain/ai";
import { NARRATIVE_FIELDS, type Profile } from "@/lib/domain/schema";
import { DISCIPLINES } from "@/lib/domain/taxonomy";
import { checkClaims } from "@/lib/engine/claims";
import { Notice } from "../states";
import { Button } from "../ui/button";
import { ChoiceCard } from "../ui/controls";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";

const LABEL = { headline: "Professional headline", value: "Value proposition", linkedin: "LinkedIn headline", intro: "Interview introduction" } as const;
type Status = { s: "idle" } | { s: "loading" } | { s: "error"; message: string } | { s: "done"; draft: Draft };

/** Shown only where the server says drafting is configured. */
export function AiDraft({ lensId, profile, onUse }: { lensId: string; profile: Profile; onUse: (d: Draft) => void }) {
  const [available, setAvailable] = useState(false);
  const [open, setOpen] = useState(false);
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>({ s: "idle" });
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_SERVER_FEATURES !== "1") return;
    const c = new AbortController();
    fetch("/api/narrative", { signal: c.signal }).then((r) => r.json()).then((j) => setAvailable(j?.available === true)).catch(() => {});
    return () => c.abort();
  }, []);
  if (!available) return null;

  const run = async () => {
    setStatus({ s: "loading" });
    try {
      const res = await fetch("/api/narrative", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lensId, profile: { disciplines: profile.disciplines, experiences: profile.experiences, interests: profile.interests } }), signal: AbortSignal.timeout(90_000) });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.error);
      setStatus({ s: "done", draft: DraftSchema.parse(json.draft) });
    } catch (e) {
      const known = e instanceof Error && e.name === "Error" && e.message ? e.message : "The draft could not be completed. Your current text is unchanged.";
      setStatus({ s: "error", message: known });
    }
  };
  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setStatus({ s: "idle" }); setConsent(false); } }}>
      <DialogTrigger asChild><Button><Sparkles />Draft with Claude</Button></DialogTrigger>
      <DialogContent title="Draft with Claude" description="Claude rewrites this version using only your profile. You decide whether to use it.">
        {status.s === "done" ? (
          <div className="space-y-5">
            {NARRATIVE_FIELDS.map((f) => { const flags = checkClaims(status.draft[f], profile); return <div key={f}><h3 className="text-sm">{LABEL[f]}</h3><p className="mt-1 text-[15px] text-ink-2">{status.draft[f]}</p>{flags.map((x) => <p key={x.match} className="mt-1.5 text-sm text-caution">{x.message}</p>)}</div>; })}
            <div className="flex gap-3 border-t pt-4"><Button variant="primary" onClick={() => { onUse(status.draft); setOpen(false); }}>Use this draft</Button><Button onClick={run}>Try again</Button></div>
          </div>
        ) : (
          <div className="space-y-4">
            <div><h3 className="text-sm">What will be sent to Anthropic</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] text-ink-2"><li>{profile.disciplines.map((d) => DISCIPLINES[d].label).join(", ") || "No field of study"}</li>{profile.experiences.map((x) => <li key={x.id}>{x.title}{x.detail && `. ${x.detail}`}</li>)}</ul><p className="mt-2 text-sm text-mute">Your skills and interests are included. Your name is not. Career Signal does not store the request.</p></div>
            <ChoiceCard checked={consent} onChange={setConsent} label="Send this information to create a draft" />
            {status.s === "error" && <Notice tone="danger">{status.message}</Notice>}
            <Button variant="primary" disabled={!consent || status.s === "loading"} onClick={run}>{status.s === "loading" ? "Drafting, this can take up to a minute" : status.s === "error" ? "Try again" : "Create a draft"}</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
