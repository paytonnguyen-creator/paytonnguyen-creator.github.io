import type { Metadata } from "next";
import { PlannedPage } from "@/components/home/planned";
export const metadata: Metadata = { title: "My Roadmap" };
export default function Page() {
  return (
    <PlannedPage
      title="My Roadmap"
      lead="A place to turn saved careers into steps you can finish."
      points={["Organize steps into explore, learn, build, network, apply and reflect.", "Reorder, edit and complete steps at your own pace.", "Offer a weekly summary without streaks or pressure."]}
      today={{ text: "You can already save suggested next steps from any pathway and find them together in Saved.", href: "/saved", label: "See saved steps" }}
    />
  );
}
