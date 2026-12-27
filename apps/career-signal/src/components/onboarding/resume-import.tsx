"use client";
import { useId, useState } from "react";
import { FileText } from "lucide-react";
import type { Experience } from "@/lib/domain/schema";
import { EXPERIENCE_KINDS, SKILLS } from "@/lib/domain/taxonomy";
import { parseResume } from "@/lib/engine/resume";
import { Notice } from "../states";
import { Button } from "../ui/button";
import { ChoiceCard } from "../ui/controls";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";

export function ResumeImport({ room, onAdd }: { room: number; onAdd: (list: Omit<Experience, "id">[]) => void }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [consent, setConsent] = useState(false);
  const [text, setText] = useState("");
  const [found, setFound] = useState<Omit<Experience, "id">[] | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const reset = () => { setText(""); setFound(null); setPicked([]); setConsent(false); };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
      <DialogTrigger asChild><Button><FileText />Paste a résumé</Button></DialogTrigger>
      <DialogContent title={found ? "Choose what to add" : "Paste a résumé"} description={found ? "Nothing is saved until you add it. You can edit each one afterward." : "This is optional. It saves typing by suggesting experiences."}>
        {!found ? (
          <div className="space-y-4">
            <ChoiceCard checked={consent} onChange={setConsent} label="Read my résumé text on this device" hint="The text is not uploaded or stored. Emails, phone numbers and links are removed from suggestions." />
            <div>
              <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">Résumé text</label>
              <textarea id={id} className="field min-h-52 disabled:bg-sunken" disabled={!consent} value={text} maxLength={20000} onChange={(e) => setText(e.target.value)} placeholder={consent ? "Paste your experience, projects and activities here" : "Tick the box above to begin"} />
            </div>
            <Button variant="primary" disabled={!consent || text.trim().length < 20} onClick={() => { const f = parseResume(text); setFound(f); setPicked(f.slice(0, room).map((_, i) => i)); setText(""); }}>Find experiences</Button>
          </div>
        ) : found.length === 0 ? (
          <div className="space-y-4"><Notice tone="caution">No experiences were recognized. This works best when each role has a title line followed by bullet points.</Notice><div className="flex gap-3"><Button onClick={() => setFound(null)}>Try different text</Button><Button variant="quiet" onClick={() => setOpen(false)}>Add by hand</Button></div></div>
        ) : (
          <div className="space-y-3">
            {found.map((x, i) => <ChoiceCard key={i} checked={picked.includes(i)} disabled={!picked.includes(i) && picked.length >= room} onChange={(on) => setPicked((p) => (on ? [...p, i] : p.filter((n) => n !== i)))} label={x.title} hint={`${EXPERIENCE_KINDS[x.kind].label}. ${x.skills.length ? x.skills.map((s) => SKILLS[s].label).join(", ") : "No skills recognized yet"}.`} />)}
            <Button variant="primary" className="mt-2" disabled={!picked.length} onClick={() => { onAdd(found.filter((_, i) => picked.includes(i))); setOpen(false); reset(); }}>Add {picked.length} {picked.length === 1 ? "experience" : "experiences"}</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
