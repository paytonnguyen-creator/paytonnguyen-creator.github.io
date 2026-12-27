import type { Metadata } from "next";
import { PlannedPage } from "@/components/home/planned";
export const metadata: Metadata = { title: "Decision Lab" };
export default function Page() {
  return (
    <PlannedPage
      title="Decision Lab"
      lead="A calm place to compare two real choices, such as majors, internships or clubs."
      points={["Compare two options against criteria you choose and weigh.", "Calculate results with visible arithmetic, never with AI.", "Show how the answer changes when your priorities change, and when it is too close to call."]}
      today={{ text: "Discover lets you compare up to three careers side by side, including what they share and where your gaps are.", href: "/discover", label: "Compare careers" }}
    />
  );
}
