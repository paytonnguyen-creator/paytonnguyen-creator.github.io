import localFont from "next/font/local";
const inter = localFont({
  src: "./inter.woff2",
  variable: "--inter",
  weight: "100 900",
});
import "./styles.css";
export const metadata = { title: "Career Signal 2.0 | Career intelligence" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
