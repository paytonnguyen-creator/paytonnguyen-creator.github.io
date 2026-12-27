"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Bookmark, Compass, FlaskConical, House, Menu, MessageSquare, PenLine, Route, Scale, Sparkles, UserRound, ListChecks, ChartNoAxesColumn } from "lucide-react";
import { cn } from "@/lib/cn";
import { PERSONAS } from "@/lib/domain/personas";
import { actions, useStore } from "@/lib/store";
import { Button } from "../ui/button";
import { Dialog, DialogContent } from "../ui/dialog";
import { Notice, ToastProvider } from "../states";
import { Logo } from "./logo";

const NAV = [
  { href: "/home", label: "Home", icon: House },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/paths", label: "Career Paths", icon: Route },
  { href: "/identity", label: "Identity Studio", icon: PenLine },
  { href: "/decide", label: "Decision Lab", icon: Scale, soon: true },
  { href: "/copilot", label: "AI Copilot", icon: Sparkles, soon: true },
  { href: "/roadmap", label: "My Roadmap", icon: ListChecks, soon: true },
  { href: "/profile", label: "Profile", icon: UserRound },
];
const MORE = [
  { href: "/saved", label: "Saved", icon: Bookmark },
  { href: "/feedback", label: "Give feedback", icon: MessageSquare },
  { href: "/analytics", label: "Product analytics", icon: ChartNoAxesColumn },
];
const TABS = [NAV[0], NAV[1], { ...NAV[2], label: "Paths" }, { ...NAV[3], label: "Identity" }];

function NavLink({ item, path, onNavigate }: { item: { href: string; label: string; icon: typeof House; soon?: boolean }; path: string; onNavigate?: () => void }) {
  const on = path === item.href || path.startsWith(`${item.href}/`);
  return (
    <Link href={item.href} onClick={onNavigate} aria-current={on ? "page" : undefined} className={cn("flex min-h-10 items-center gap-3 rounded-control px-3 text-[15px] transition-colors", on ? "bg-accent-wash font-semibold text-accent-deep" : "text-ink-2 hover:bg-sunken hover:text-ink")}>
      <item.icon className="size-[18px] shrink-0" aria-hidden />{item.label}
      {item.soon && <span className="ml-auto text-xs font-medium text-mute">Planned</span>}
    </Link>
  );
}

function DemoBar() {
  const { mode, storageFailed } = useStore();
  const router = useRouter();
  const persona = PERSONAS.find((p) => p.id === mode);
  return (
    <>
      {persona && (
        <div className="flex items-center justify-between gap-x-3 border-b border-accent-line bg-accent-wash px-4 py-1.5 text-sm text-accent-deep sm:px-8">
          <span className="flex items-center gap-2"><FlaskConical className="size-4 shrink-0" aria-hidden />Viewing {persona.profile.name}, an invented student</span>
          <Button size="sm" variant="quiet" className="-mr-2 shrink-0 text-accent-deep hover:bg-accent-line/60" onClick={() => { actions.exitDemo(); router.push("/"); }}>Leave the demo</Button>
        </div>
      )}
      {storageFailed && <div className="px-4 pt-4 sm:px-8"><Notice tone="caution">Your browser is blocking storage, so changes will be lost when you close this page.</Notice></div>}
    </>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = (usePathname() ?? "/").replace(/(.)\/$/, "$1");
  const [open, setOpen] = useState(false);
  return (
    <ToastProvider>
      <a href="#main" className="sr-only z-[70] rounded bg-surface px-4 py-2 font-medium focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Skip to content</a>
      <div className="md:grid md:min-h-dvh md:grid-cols-[236px_1fr]">
        <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto border-r px-4 py-5 md:flex">
          <div className="px-3 pb-6"><Logo /></div>
          <nav aria-label="Primary" className="space-y-0.5">{NAV.map((i) => <NavLink key={i.href} item={i} path={path} />)}</nav>
          <nav aria-label="Secondary" className="mt-auto space-y-0.5 border-t pt-4">{MORE.map((i) => <NavLink key={i.href} item={i} path={path} />)}</nav>
        </aside>
        <div className="min-w-0">
          <div className="flex h-14 items-center justify-between border-b px-4 md:hidden"><Logo /><Button asChild variant="quiet" size="icon"><Link href="/saved" aria-label="Saved"><Bookmark /></Link></Button></div>
          <DemoBar />
          <main id="main" tabIndex={-1} className="mx-auto max-w-[1180px] px-4 pb-28 pt-8 focus:outline-none sm:px-8 md:pb-16 md:pt-10">{children}</main>
        </div>
      </div>
      <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
        {TABS.map((i) => { const on = path === i.href || path.startsWith(`${i.href}/`); return <Link key={i.href} href={i.href} aria-current={on ? "page" : undefined} className={cn("flex min-h-15 flex-col items-center justify-center gap-1 text-xs font-medium focus-visible:-outline-offset-2", on ? "text-accent-deep" : "text-mute")}><i.icon className="size-5" aria-hidden />{i.label}</Link>; })}
        <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className="flex min-h-15 flex-col items-center justify-center gap-1 text-xs font-medium text-mute focus-visible:-outline-offset-2"><Menu className="size-5" aria-hidden />More</button>
      </nav>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent side title="Menu"><nav aria-label="All pages" className="space-y-1">{[...NAV, ...MORE].map((i) => <NavLink key={i.href} item={i} path={path} onNavigate={() => setOpen(false)} />)}</nav></DialogContent>
      </Dialog>
    </ToastProvider>
  );
}
