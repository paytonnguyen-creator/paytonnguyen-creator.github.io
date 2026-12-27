"use client";
import { Slider as S, Tabs as T } from "radix-ui";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

export const Tabs = T.Root;
export const TabsContent = T.Content;
export function TabsList({ items, label }: { items: { value: string; label: string }[]; label: string }) {
  return (
    <T.List aria-label={label} className="flex gap-1 overflow-x-auto border-b">
      {items.map((i) => (
        <T.Trigger key={i.value} value={i.value} className="-mb-px min-h-11 whitespace-nowrap border-b-2 border-transparent px-3 text-[15px] font-medium text-mute transition-colors first:pl-0 hover:text-ink focus-visible:-outline-offset-2 data-[state=active]:border-accent data-[state=active]:text-ink">{i.label}</T.Trigger>
      ))}
    </T.List>
  );
}

export function Slider({ label, value, onChange, onCommit, valueText }: { label: string; value: number; onChange: (n: number) => void; onCommit?: () => void; valueText: string }) {
  return (
    <div>
      <div className="flex justify-between gap-3 text-sm"><span className="font-medium">{label}</span><span className="tabular-nums text-mute">{valueText}</span></div>
      <S.Root value={[value]} min={0} max={100} step={5} onValueChange={([n]) => onChange(n)} onValueCommit={onCommit} className="relative mt-1 flex h-8 touch-none select-none items-center">
        <S.Track className="relative h-1.5 grow rounded-full bg-accent-line"><S.Range className="absolute h-full rounded-full bg-accent" /></S.Track>
        <S.Thumb aria-label={label} aria-valuetext={valueText} className="block size-6 rounded-full border-2 border-accent bg-surface transition-colors hover:bg-accent-wash" />
      </S.Root>
    </div>
  );
}

/** A selectable card backed by a real checkbox, so it works with any input method. */
export function ChoiceCard({ label, hint, checked, onChange, disabled }: { label: string; hint?: string; checked: boolean; onChange: (on: boolean) => void; disabled?: boolean }) {
  return (
    <label className={cn("relative flex min-h-14 cursor-pointer items-start gap-3 rounded-[10px] border bg-surface px-4 py-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent", checked ? "border-accent bg-accent-wash" : "border-line-strong/50 hover:border-line-strong", disabled && "cursor-not-allowed opacity-55")}>
      <input type="checkbox" className="peer absolute inset-0 cursor-[inherit] opacity-0" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span aria-hidden className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-[5px] border", checked ? "border-accent bg-accent text-white" : "border-line-strong")}>{checked && <Check className="size-3.5" strokeWidth={3} />}</span>
      <span className="min-w-0"><span className="block font-medium leading-snug">{label}</span>{hint && <span className="mt-0.5 block text-sm text-mute">{hint}</span>}</span>
    </label>
  );
}

/** Compact toggle for filters and tags. */
export function Chip({ on, children, ...props }: React.ComponentProps<"button"> & { on: boolean }) {
  return <button type="button" aria-pressed={on} {...props} className={cn("inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors disabled:opacity-50", on ? "border-accent bg-accent text-white" : "border-line-strong/60 bg-surface text-ink-2 hover:border-line-strong hover:text-ink", props.className)}>{children}</button>;
}

export function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="inline-flex flex-wrap rounded-[10px] bg-sunken p-1">
      {options.map((o) => <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)} className={cn("min-h-9 rounded-[7px] px-3.5 text-sm font-medium transition-colors", o.value === value ? "bg-surface text-ink shadow-[0_1px_2px_rgb(31_32_35/0.14)]" : "text-mute hover:text-ink")}>{o.label}</button>)}
    </div>
  );
}
