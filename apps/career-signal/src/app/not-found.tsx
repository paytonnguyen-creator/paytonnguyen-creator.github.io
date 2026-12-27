import Link from "next/link";
import { Button } from "@/components/ui/button";
export default function NotFound() {
  return <main className="mx-auto max-w-xl px-6 py-24"><h1 className="text-3xl">This page does not exist</h1><p className="mt-3 text-ink-2">The link may be old or mistyped. Your saved work is not affected.</p><div className="mt-6 flex gap-3"><Button asChild variant="primary"><Link href="/home">Go home</Link></Button><Button asChild><Link href="/paths">Browse careers</Link></Button></div></main>;
}
