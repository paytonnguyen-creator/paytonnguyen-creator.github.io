import type { Metadata } from "next";
import { SavedPage } from "@/components/home/saved";
export const metadata: Metadata = { title: "Saved" };
export default function Page() { return <SavedPage />; }
