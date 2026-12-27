import type { Metadata } from "next";
import { AnalyticsPage } from "@/components/home/analytics";
export const metadata: Metadata = { title: "Product analytics" };
export default function Page() { return <AnalyticsPage />; }
