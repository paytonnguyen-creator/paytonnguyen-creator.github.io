import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Career Signal", template: "%s | Career Signal" },
  description: "Discover unexpected career opportunities, understand your professional strengths and build a strategy that makes your experience stand out.",
  // A portfolio project with sample data, kept out of search until it has been tested with real students.
  robots: { index: false },
};
export const viewport: Viewport = { themeColor: "#f7f5f0", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
