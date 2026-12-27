"use client";
import { Dialog as D } from "radix-ui";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "./button";

export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;

/** `side` turns the dialog into a sheet, used for the mobile menu and criteria. */
export function DialogContent({ title, description, side, wide, children, className }: { title: string; description?: string; side?: boolean; wide?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <D.Portal>
      <D.Overlay className="overlay fixed inset-0 z-50 bg-ink/40" />
      <D.Content
        {...(description ? {} : { "aria-describedby": undefined })}
        className={cn(
          "rise fixed z-50 flex flex-col bg-surface shadow-lift focus:outline-none",
          side ? "inset-y-0 right-0 w-[min(420px,100vw)] border-l" : "inset-x-0 bottom-0 max-h-[92dvh] rounded-t-card sm:inset-auto sm:left-1/2 sm:top-1/2 sm:max-h-[86dvh] sm:w-[min(calc(100vw-48px),var(--w))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-card",
          className,
        )}
        style={{ "--w": wide ? "980px" : "580px" } as React.CSSProperties}
      >
        <div className="flex items-start gap-4 border-b px-5 py-4 sm:px-6">
          <div className="min-w-0 flex-1">
            <D.Title className="text-xl">{title}</D.Title>
            {description && <D.Description className="mt-1 text-sm text-mute">{description}</D.Description>}
          </div>
          <D.Close asChild><Button variant="quiet" size="icon" aria-label="Close" className="-mr-2 -mt-1"><X /></Button></D.Close>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6" tabIndex={-1}>{children}</div>
      </D.Content>
    </D.Portal>
  );
}

export function ConfirmDialog({ trigger, title, body, action, onConfirm }: { trigger: React.ReactNode; title: string; body: string; action: string; onConfirm: () => void }) {
  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent title={title} description={body}>
        <div className="flex flex-wrap justify-end gap-3">
          <DialogClose asChild><Button>Cancel</Button></DialogClose>
          <DialogClose asChild><Button variant="danger" onClick={onConfirm}>{action}</Button></DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
