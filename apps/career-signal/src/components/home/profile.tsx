"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { analyticsOn, clearEvents, setAnalytics } from "@/lib/analytics/track";
import { actions, useStore } from "@/lib/store";
import { BackgroundFields, ExperienceFields, GoalFields, InterestFields, WorkFields } from "../onboarding/profile-fields";
import { ProfileSummary } from "../profile-summary";
import { LoadingState, PageHeader, useToast } from "../states";
import { Button } from "../ui/button";
import { ChoiceCard, Tabs, TabsContent, TabsList } from "../ui/controls";
import { ConfirmDialog } from "../ui/dialog";

export function download(name: string, data: unknown) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const Group = ({ title, children }: { title: string; children: React.ReactNode }) => <section className="border-t pt-8"><h2 className="mb-4 text-xl">{title}</h2>{children}</section>;
export function ProfilePage() {
  const { ready, ws, mode } = useStore();
  const toast = useToast();
  const [events, setEvents] = useState(true);
  useEffect(() => setEvents(analyticsOn()), []);
  if (!ready) return <LoadingState />;
  const p = ws.profile;
  return (
    <>
      <PageHeader title={p.name ? `${p.name}'s profile` : "Profile"} lead="What Career Signal knows about you, all of it from your own answers." />
      <Tabs defaultValue="summary">
        <TabsList label="Profile views" items={[{ value: "summary", label: "Summary" }, { value: "edit", label: "Edit answers" }, { value: "data", label: "Your data" }]} />
        <TabsContent value="summary" className="pt-8"><ProfileSummary profile={p} /></TabsContent>
        <TabsContent value="edit" className="pt-8"><p className="mb-8 text-sm text-mute">Changes save as you make them.</p><div className="space-y-10"><BackgroundFields profile={p} /><Group title="Experiences"><ExperienceFields profile={p} /></Group><Group title="Interests"><InterestFields profile={p} /></Group><Group title="Work you enjoy"><WorkFields profile={p} /></Group><Group title="Goals"><GoalFields profile={p} /></Group></div></TabsContent>
        <TabsContent value="data" className="pt-8">
          <div className="max-w-2xl space-y-10">
            <section><h2 className="text-xl">Where it lives</h2><p className="mt-2 text-ink-2">Your profile, saved careers and positioning versions are stored in this browser. Clearing your browser data removes them, so download a copy if you want to keep one.</p><Button className="mt-4" onClick={() => download("career-signal-data.json", ws)}><Download />Download my data</Button></section>
            <section><h2 className="mb-3 text-xl">Usage events</h2><ChoiceCard checked={events} onChange={(on) => { setAnalytics(on); setEvents(analyticsOn()); toast({ text: on ? (analyticsOn() ? "Usage events are on" : "Your browser asks sites not to track, so events stay off") : "Usage events are off and stored ones were deleted" }); }} label="Record anonymous usage events" hint="Actions such as saving a career. Never your name, your experiences or anything you type." /><p className="mt-2 text-sm"><Link href="/analytics" className="link">See exactly what has been recorded</Link></p></section>
            <section><h2 className="text-xl">Delete</h2><p className="mt-2 text-ink-2">This removes {mode === "self" ? "your profile, saved items, versions and usage events" : "the changes made to this sample student"} from this device. It cannot be undone.</p><ConfirmDialog title="Delete everything?" body="All of it will be removed from this device, and there is no other copy." action="Delete everything" onConfirm={() => { actions.deleteEverything(); clearEvents(); toast({ text: "Everything was deleted" }); }} trigger={<Button className="mt-4">Delete everything</Button>} /></section>
          </div>
        </TabsContent>
      </Tabs>
    </>
  );
}
