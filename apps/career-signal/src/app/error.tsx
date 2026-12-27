"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="mx-auto max-w-xl px-6 py-24"><h1 className="text-3xl">This page ran into a problem</h1><p className="mt-3 text-ink-2">Your saved work is still on this device. Trying again usually fixes it.</p><div className="mt-6 flex gap-3"><Button variant="primary" onClick={reset}>Try again</Button><Button asChild><Link href="/home">Go home</Link></Button></div></main>;
}
