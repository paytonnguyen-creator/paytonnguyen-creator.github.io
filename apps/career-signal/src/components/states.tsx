"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Button } from "./ui/button";

export function PageHeader({ title, lead, children }: { title: string; lead?: string; children?: React.ReactNode }) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-[62ch]"><h1 className="text-[28px] sm:text-[32px]">{title}</h1>{lead && <p className="mt-2 text-ink-2">{lead}</p>}</div>
      {children}
    </header>
  );
}

export function EmptyState({ title, body, children }: { title: string; body: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-card border border-dashed border-line-strong/60 px-6 py-10">
      <h2 className="text-xl">{title}</h2>
      <p className="mt-2 max-w-[56ch] text-ink-2">{body}</p>
      {children && <div className="mt-5 flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}

export function LoadingState({ rows = 3 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading your workspace" className="space-y-4">
      <div className="h-8 w-64 max-w-full animate-pulse rounded bg-sunken" />
      {Array.from({ length: rows }, (_, i) => <div key={i} className="h-36 animate-pulse rounded-card bg-sunken" />)}
    </div>
  );
}

export function Notice({ tone = "plain", children }: { tone?: "plain" | "caution" | "danger"; children: React.ReactNode }) {
  const c = { plain: "bg-sunken text-ink-2", caution: "bg-caution-wash text-caution", danger: "bg-danger-wash text-danger" }[tone];
  return <div className={`rounded-[10px] px-4 py-3 text-sm ${c}`} role={tone === "danger" ? "alert" : undefined}>{children}</div>;
}

type Toast = { text: string; undo?: () => void };
const ToastContext = createContext<(t: Toast) => void>(() => {});
export const useToast = () => useContext(ToastContext);
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hold = useCallback(() => clearTimeout(timer.current), []);
  const release = useCallback(() => { clearTimeout(timer.current); timer.current = setTimeout(() => setToast(null), 8000); }, []);
  const show = useCallback((t: Toast) => { setToast(t); release(); }, [release]);
  useEffect(() => hold, [hold]);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-20 z-[60] flex justify-center md:bottom-6">
        {toast && (
          <div className="rise pointer-events-auto flex items-center gap-2 rounded-[10px] bg-ink py-1.5 pl-4 pr-1.5 text-sm text-white shadow-lift" onMouseEnter={hold} onMouseLeave={release} onFocus={hold} onBlur={release}>
            <span className="py-1.5">{toast.text}</span>
            {toast.undo && <button type="button" className="min-h-9 rounded-md px-3 font-semibold underline underline-offset-4 hover:bg-white/10 focus-visible:outline-white" onClick={() => { toast.undo!(); setToast(null); }}>Undo</button>}
            <Button variant="quiet" size="icon" aria-label="Dismiss message" className="size-9 text-white hover:bg-white/10 hover:text-white focus-visible:outline-white" onClick={() => setToast(null)}><X /></Button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
