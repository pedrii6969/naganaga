import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // No `output: "standalone"` — Vercel uses its own optimized Next.js builder.
  // standalone output is only needed for Docker / self-hosting.
  reactStrictMode: false,
  // Native deps kept external so they aren't wrongly bundled into the
  // serverless function on Vercel.
  serverExternalPackages: ["@prisma/client", "sharp"],
};

export default nextConfig;
