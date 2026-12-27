"use client";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { PERSONAS } from "@/lib/domain/personas";
import { disciplineNames } from "@/lib/engine/evidence";
import { actions } from "@/lib/store";
import { Button } from "../ui/button";

export function DemoPicker() {
  const router = useRouter();
  return (
    <ul className="divide-y border-y">
      {PERSONAS.map((p) => (
        <li key={p.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-5">
          <div className="min-w-0"><h3 className="text-lg">{p.profile.name}</h3><p className="text-ink-2">{p.tagline}</p><p className="mt-0.5 text-sm text-mute">{disciplineNames(p.profile.disciplines)}. {p.profile.experiences.map((x) => x.title).join(", ")}.</p></div>
          <Button onClick={() => { actions.startDemo(p.id); router.push("/home"); }}>Explore as {p.profile.name}<ArrowRight /></Button>
        </li>
      ))}
    </ul>
  );
}
