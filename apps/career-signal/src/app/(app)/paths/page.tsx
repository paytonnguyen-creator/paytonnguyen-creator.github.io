import type { Metadata } from "next";
import { PathsPage } from "@/components/paths/browse";
export const metadata: Metadata = { title: "Career Paths" };
export default function Page() { return <PathsPage />; }
