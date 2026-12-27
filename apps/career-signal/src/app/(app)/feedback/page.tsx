import type { Metadata } from "next";
import { FeedbackPage } from "@/components/home/feedback";
export const metadata: Metadata = { title: "Give feedback" };
export default function Page() { return <FeedbackPage />; }
