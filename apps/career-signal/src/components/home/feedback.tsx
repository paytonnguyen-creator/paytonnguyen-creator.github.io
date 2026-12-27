"use client";
import { useState } from "react";
import { Download } from "lucide-react";
import type { FeedbackEntry } from "@/lib/domain/schema";
import { track } from "@/lib/analytics/track";
import { actions, useStore } from "@/lib/store";
import { Notice, PageHeader } from "../states";
import { Button } from "../ui/button";
import { Chip } from "../ui/controls";
import { download } from "./profile";

const TOPICS: Record<FeedbackEntry["topic"], string> = { recommendations: "Recommendations", identity: "Identity Studio", paths: "Career Paths", onboarding: "Getting started", other: "Something else" };
const RATINGS = ["Not useful", "Slightly useful", "Somewhat useful", "Useful", "Very useful"];
const server = process.env.NEXT_PUBLIC_SERVER_FEATURES === "1";

export function FeedbackPage() {
  const { ws, mode } = useStore();
  const [topic, setTopic] = useState<FeedbackEntry["topic"]>("recommendations");
  const [rating, setRating] = useState<number | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "local">("idle");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) { setError("Choose a rating so we know how to read your comment."); return; }
    setStatus("sending");
    actions.feedback({ topic, rating, text: text.trim() });
    track("feedback_submitted", { topic, rating });
    let sent = false;
    if (server && mode === "self") sent = await fetch("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic, rating, text: text.trim() }) }).then((r) => r.ok).catch(() => false);
    setStatus(sent ? "sent" : "local"); setRating(null); setText("");
  };
  return (
    <div className="max-w-2xl">
      <PageHeader title="Give feedback" lead="What helped, what confused you and what felt wrong. Criticism is the most useful kind." />
      <form onSubmit={submit} className="space-y-7">
        <fieldset><legend className="mb-2.5 text-sm font-semibold">What is it about?</legend><div className="flex flex-wrap gap-2">{(Object.keys(TOPICS) as FeedbackEntry["topic"][]).map((t) => <Chip key={t} on={t === topic} onClick={() => setTopic(t)}>{TOPICS[t]}</Chip>)}</div></fieldset>
        <fieldset aria-describedby={error ? "rate-err" : undefined}><legend className="mb-2.5 text-sm font-semibold">How useful was it?</legend><div className="flex flex-wrap gap-2">{RATINGS.map((r, i) => <Chip key={r} on={rating === i + 1} onClick={() => { setRating(i + 1); setError(""); setStatus("idle"); }}>{r}</Chip>)}</div>{error && <p id="rate-err" role="alert" className="mt-2 text-sm text-danger">{error}</p>}</fieldset>
        <div><label htmlFor="fb" className="mb-1.5 block text-sm font-semibold">What would you change? <span className="font-normal text-mute">Optional</span></label><textarea id="fb" className="field min-h-32" maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} aria-describedby="fb-h" /><p id="fb-h" className="mt-1 text-sm text-mute">Please leave out names and contact details.</p></div>
        <Button type="submit" variant="primary" disabled={status === "sending"}>{status === "sending" ? "Saving" : "Submit feedback"}</Button>
        <div aria-live="polite">{status === "sent" && <Notice>Thank you. Your feedback was sent, and a copy is on this device.</Notice>}{status === "local" && <Notice>Thank you. This version of Career Signal has no server, so your feedback is saved only on this device. To share it, download the file below and send it to the person who asked you to test.</Notice>}</div>
      </form>
      {ws.feedback.length > 0 && <section className="mt-10 border-t pt-6"><h2 className="text-lg">Saved on this device</h2><p className="mb-3 mt-1 text-sm text-mute">{ws.feedback.length} {ws.feedback.length === 1 ? "response" : "responses"}. The file holds only feedback, not your profile.</p><Button onClick={() => download("career-signal-feedback.json", ws.feedback)}><Download />Download feedback</Button></section>}
    </div>
  );
}
