import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

// Everything is served from our own origin: fonts are self-hosted by next/font,
// the copilot is called server-side, and the passport PDF is built in the browser.
// Next.js needs inline bootstrap scripts, so script-src keeps 'unsafe-inline';
// 'unsafe-eval' is only needed by the dev server.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${isProd ? "" : " ws: wss:"}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(isProd ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }] : []),
];

const nextConfig: NextConfig = {
  // Self-contained server in .next/standalone for the Docker image (see Dockerfile).
  // Vercel, which only builds previews, ignores it.
  output: "standalone",
  devIndicators: false,
  poweredByHeader: false,
  reactStrictMode: true,
  // No next/image in the app: skip the image optimiser (and its native deps) entirely.
  images: { unoptimized: true },
  // The copilot reads the occupation atlas from disk (lib/occupation-server.ts): ship it with the function.
  outputFileTracingIncludes: { "/api/copilot": ["./public/data/isco/*.json"] },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    // www → apex is a redirect rule at the CDN (Cloudflare), not here: doing it in both places loops.
    return [
      { source: "/quadern", destination: "/passaport?tab=quadern", permanent: false },
      { source: "/en/logbook", destination: "/en/passport?tab=quadern", permanent: false },
    ];
  },
};

export default nextConfig;
