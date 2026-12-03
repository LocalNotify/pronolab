import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Retire l'en-tête "X-Powered-By: Next.js" (surface d'information en moins)
  poweredByHeader: false,

  // À compléter une fois les domaines de logos bookmakers connus, ex. :
  // images: { remotePatterns: [{ protocol: "https", hostname: "cdn.exemple.com" }] },
};

export default nextConfig;
