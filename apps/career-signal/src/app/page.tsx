import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DemoPicker } from "@/components/landing/demo-picker";
import { PositioningDemo } from "@/components/landing/positioning-demo";
import { SignalDemo } from "@/components/landing/signal-demo";
import { EvidenceMark } from "@/components/evidence";
import { Logo } from "@/components/shell/logo";
import { Button } from "@/components/ui/button";

const FEATURES = [
  { href: "/discover", title: "Discover", body: "Careers arrive as cards that show which of your experiences point there, what is missing and what sits nearby. Save, dismiss or change the criteria, and the order changes in front of you." },
  { href: "/paths", title: "Career Paths", body: "A map from what you study and do to the work it could support. Combine two fields to see what opens up between them." },
  { href: "/identity", title: "Identity Studio", body: "Several honest ways to describe the same background, side by side, with every statement tied to its evidence." },
];
const LINES = [
  { line: "solid", title: "You have shown it", body: "A job, project, club or research role where you did the work." },
  { line: "dashed", title: "You have studied it", body: "Your major or a class project covers it. Useful, and not the same as doing it." },
  { line: "dotted", title: "It is still ahead", body: "A gap or a goal. Career Signal names it and suggests one small next step." },
] as const;

export default function Landing() {
  return (
    <>
      <a href="#main" className="sr-only z-[70] rounded bg-surface px-4 py-2 font-medium focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Skip to content</a>
      <header className="mx-auto flex h-18 max-w-[1180px] items-center justify-between px-5 sm:px-8">
        <Logo />
        <nav aria-label="Site" className="flex items-center gap-1 sm:gap-2"><Button asChild variant="quiet" className="hidden sm:inline-flex"><a href="#demo">Try a sample</a></Button><Button asChild variant="quiet"><Link href="/home">Open app</Link></Button></nav>
      </header>
      <main id="main">
        <section className="mx-auto grid max-w-[1180px] items-center gap-10 px-5 pb-20 pt-8 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:pt-14">
          <div>
            <h1 className="max-w-[13ch] text-[40px] leading-[1.06] tracking-[-0.03em] sm:text-[54px]">Your background is more valuable than you think.</h1>
            <p className="mt-5 max-w-[46ch] text-lg text-ink-2">Discover unexpected career opportunities, understand your professional strengths and build a strategy that makes your experience stand out.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Button asChild variant="primary" size="lg"><Link href="/start">Find my signal<ArrowRight /></Link></Button><Button asChild size="lg"><a href="#demo">Try a sample student</a></Button></div>
            <p className="mt-4 text-sm text-mute">No account. Your answers stay on your device.</p>
          </div>
          <SignalDemo />
        </section>

        <section className="border-y bg-surface">
          <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8">
            <h2 className="max-w-[24ch] text-[30px] sm:text-[36px]">Every suggestion shows its evidence.</h2>
            <p className="mt-3 max-w-[60ch] text-ink-2">Career quizzes hand you a match and ask you to trust it. Career Signal draws a line from your experience to each idea, so you can judge the connection yourself.</p>
            <dl className="mt-10 grid gap-8 md:grid-cols-3">{LINES.map((l) => <div key={l.line}><dt className="flex items-center gap-3 text-lg font-semibold"><EvidenceMark line={l.line} className="scale-125" />{l.title}</dt><dd className="mt-2 text-ink-2">{l.body}</dd></div>)}</dl>
          </div>
        </section>

        <section className="mx-auto max-w-[1180px] px-5 py-20 sm:px-8">
          <h2 className="max-w-[26ch] text-[30px] sm:text-[36px]">One background can carry more than one story.</h2>
          <p className="mb-8 mt-3 max-w-[60ch] text-ink-2">This sample student has one set of experiences. Switch the direction and see what changes, what holds and what they would still need to prove.</p>
          <PositioningDemo />
        </section>

        <section className="mx-auto max-w-[1180px] px-5 pb-20 sm:px-8">
          <h2 className="text-[30px] sm:text-[36px]">What you can do with it</h2>
          <ul className="mt-6 divide-y border-y">{FEATURES.map((f) => <li key={f.href} className="grid gap-x-10 gap-y-2 py-6 md:grid-cols-[220px_1fr_auto] md:items-baseline"><h3 className="text-xl">{f.title}</h3><p className="max-w-[64ch] text-ink-2">{f.body}</p><Link href={f.href} className="link justify-self-start">Open {f.title}</Link></li>)}</ul>
          <p className="mt-5 max-w-[70ch] text-sm text-mute">Decision Lab, AI Copilot and My Roadmap are planned for the next phase and are marked that way in the app.</p>
        </section>

        <section id="demo" className="border-t bg-surface">
          <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8">
            <h2 className="text-[30px] sm:text-[36px]">Look around as a sample student</h2>
            <p className="mb-8 mt-3 max-w-[60ch] text-ink-2">These three people are invented. Pick one to open the whole product with a finished profile. Your own profile, if you have one, stays untouched.</p>
            <DemoPicker />
          </div>
        </section>

        <section className="mx-auto max-w-[1180px] px-5 py-20 sm:px-8">
          <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr]">
            <h2 className="text-[30px] sm:text-[36px]">What happens to your information</h2>
            <ul className="space-y-4 text-ink-2">
              <li><strong className="font-semibold text-ink">Your profile stays in this browser.</strong> There is no account and no copy on a server. You can download or delete it from Profile.</li>
              <li><strong className="font-semibold text-ink">Pasting a résumé is optional.</strong> It is read on your device to suggest experiences, and the pasted text is not kept.</li>
              <li><strong className="font-semibold text-ink">Usage events never include your words.</strong> They record actions such as saving a career, and you can turn them off.</li>
              <li><strong className="font-semibold text-ink">AI is optional and asks first.</strong> Recommendations come from written rules. Where AI drafting is available, you see exactly what would be sent before anything leaves your device.</li>
            </ul>
          </div>
          <div className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t pt-10"><p className="max-w-[30ch] text-2xl font-semibold leading-snug tracking-tight">Start with what you have already done.</p><Button asChild variant="primary" size="lg"><Link href="/start">Find my signal<ArrowRight /></Link></Button></div>
        </section>
      </main>
      <footer className="border-t"><div className="mx-auto flex max-w-[1180px] flex-wrap justify-between gap-3 px-5 py-6 text-sm text-mute sm:px-8"><p>Career Signal is a portfolio project. Role content is an editorial summary, not labor market data.</p><Link href="/feedback" className="link">Give feedback</Link></div></footer>
    </>
  );
}
