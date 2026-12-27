"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { track } from "@/lib/analytics/track";
import { actions, getState, useStore } from "@/lib/store";
import { cn } from "@/lib/cn";
import { ProfileSummary } from "../profile-summary";
import { Logo } from "../shell/logo";
import { LoadingState, ToastProvider } from "../states";
import { Button } from "../ui/button";
import { BackgroundFields, ExperienceFields, GoalFields, InterestFields, WorkFields } from "./profile-fields";

const STEPS = [
  { short: "About", title: "Introduce yourself", lead: "Start with what you study and what you have done. Small jobs and class projects count." },
  { short: "Interests", title: "What holds your attention?", lead: "Choose the subjects you would read about without being asked. Three or four gives the clearest results." },
  { short: "Work", title: "What kind of work do you enjoy?", lead: "Think about the hours of the day, not the job title." },
  { short: "Goals", title: "Where might you be heading?", lead: "A direction is useful, and not having one is a fine answer." },
  { short: "Profile", title: "Here is what we can see so far", lead: "This comes only from your answers. Go back and change anything that looks wrong." },
];

export function OnboardingFlow() {
  const { ready, ws, mode } = useStore();
  const router = useRouter();
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const step = ws.onboarding.step;

  useEffect(() => {
    if (!ready) return;
    // Onboarding always describes the person using it, never a sample student.
    if (mode !== "self") { actions.exitDemo(); return; }
    if (!getState().ws.onboarding.completedAt && getState().ws.onboarding.step === 0) track("onboarding_started", {});
  }, [ready, mode]);
  useEffect(() => { if (moved.current) { heading.current?.focus(); window.scrollTo({ top: 0 }); } }, [step]);

  const go = (n: number) => { moved.current = true; actions.step(n); };
  const answered = [ws.profile.disciplines.length + ws.profile.minors.length + ws.profile.experiences.length > 0, ws.profile.interests.length > 0, ws.profile.work.length > 0, ws.profile.exploring || ws.profile.goals.length > 0, true][step];
  const next = () => {
    track("onboarding_step_completed", { step: step + 1, skipped: !answered });
    if (step === 3 && !ws.onboarding.completedAt) {
      track("onboarding_completed", { experiences: ws.profile.experiences.length, interests: ws.profile.interests.length });
      actions.complete();
    }
    go(step + 1);
  };
  const s = STEPS[step];

  return (
    <ToastProvider>
      <header className="border-b"><div className="mx-auto flex h-16 max-w-[1000px] items-center justify-between px-5"><Logo /><span className="flex items-center gap-1.5 text-sm text-mute"><Check className="size-4" aria-hidden />Saved on this device</span></div></header>
      <main className="mx-auto max-w-[1000px] px-5 pb-32 pt-7">
        <nav aria-label="Onboarding progress">
          <ol className="grid grid-cols-5 gap-2">
            {STEPS.map((x, i) => {
              const open = i <= step || !!ws.onboarding.completedAt;
              return <li key={x.short}><button type="button" disabled={!open} onClick={() => go(i)} aria-current={i === step ? "step" : undefined} className="group block w-full pb-1 pt-2 text-left disabled:cursor-not-allowed"><span className={cn("block h-1.5 rounded-full transition-colors", i <= step ? "bg-accent" : "bg-line")} /><span className={cn("mt-2 block truncate text-xs sm:text-sm", i === step ? "font-semibold text-ink" : "text-mute", open && "group-hover:text-ink")}><span className="sr-only">Step {i + 1} of 5. </span>{x.short}</span></button></li>;
            })}
          </ol>
        </nav>
        {!ready || mode !== "self" ? <div className="mt-12"><LoadingState rows={2} /></div> : (
          <div key={step} className="rise mt-10">
            <h1 ref={heading} tabIndex={-1} className="text-[30px] focus:outline-none sm:text-[38px]">{s.title}</h1>
            <p className="mb-8 mt-3 max-w-[60ch] text-lg text-ink-2">{s.lead}</p>
            {step === 0 && <div className="space-y-10"><BackgroundFields profile={ws.profile} /><ExperienceFields profile={ws.profile} /></div>}
            {step === 1 && <InterestFields profile={ws.profile} />}
            {step === 2 && <WorkFields profile={ws.profile} />}
            {step === 3 && <GoalFields profile={ws.profile} />}
            {step === 4 && <ProfileSummary profile={ws.profile} />}
          </div>
        )}
      </main>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-paper">
        <div className="mx-auto flex max-w-[1000px] items-center justify-between gap-3 px-5 py-3">
          {step > 0 ? <Button variant="quiet" onClick={() => go(step - 1)}><ArrowLeft />Back</Button> : <Button asChild variant="quiet"><Link href="/">Exit</Link></Button>}
          {step < 4 ? <Button variant={answered ? "primary" : "secondary"} disabled={!ready} onClick={next}>{answered ? (step === 3 ? "See my profile" : "Continue") : "Skip for now"}<ArrowRight /></Button> : <Button variant="primary" onClick={() => router.push("/discover")}>Discover careers<ArrowRight /></Button>}
        </div>
      </div>
    </ToastProvider>
  );
}
