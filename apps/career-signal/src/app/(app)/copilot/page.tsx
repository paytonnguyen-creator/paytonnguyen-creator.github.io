import type { Metadata } from "next";
import { PlannedPage } from "@/components/home/planned";
export const metadata: Metadata = { title: "AI Copilot" };
export default function Page() {
  return (
    <PlannedPage
      title="AI Copilot"
      lead="An assistant that can answer questions using the profile you choose to share."
      points={["Give a short recommendation first, with detail on request.", "Cite sources when a claim comes from outside your profile.", "Let you review, edit and delete anything it remembers."]}
      today={{ text: "Every recommendation already explains itself, and Identity Studio drafts how to describe your background.", href: "/identity", label: "Open Identity Studio" }}
    />
  );
}
