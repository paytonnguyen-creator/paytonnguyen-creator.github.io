import type { Metadata } from "next";
import { IdentityStudio } from "@/components/identity/studio";
export const metadata: Metadata = { title: "Identity Studio" };
export default function Page() { return <IdentityStudio />; }
