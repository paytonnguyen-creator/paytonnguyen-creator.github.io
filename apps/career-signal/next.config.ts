import type { NextConfig } from "next";

/* Two build targets share one codebase.
 *
 * Static  (CAREER_SIGNAL_STATIC=1) is served by GitHub Pages under /career-signal.
 *         Everything runs in the browser and nothing is sent anywhere.
 * Server  (default) adds the API routes. Those files end in `.server.ts`, an
 *         extension only this target recognises, so a static build cannot
 *         include them by accident. */
const isStatic = process.env.CAREER_SIGNAL_STATIC === "1";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const config: NextConfig = {
  pageExtensions: isStatic ? ["tsx", "ts"] : ["tsx", "ts", "server.ts"],
  distDir: isStatic ? ".next-static" : ".next",
  devIndicators: false,
  turbopack: { root: import.meta.dirname },
  env: { NEXT_PUBLIC_SERVER_FEATURES: isStatic ? "0" : "1" },
  ...(isStatic
    ? { output: "export" as const, basePath: "/career-signal", trailingSlash: true, images: { unoptimized: true } }
    : { headers: async () => [{ source: "/:path*", headers: securityHeaders }] }),
};

export default config;
