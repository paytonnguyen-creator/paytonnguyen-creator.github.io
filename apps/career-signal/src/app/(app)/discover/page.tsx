import type { Metadata } from "next";
import { DiscoverFeed } from "@/components/discover/feed";
export const metadata: Metadata = { title: "Discover" };
export default function Page() { return <DiscoverFeed />; }
