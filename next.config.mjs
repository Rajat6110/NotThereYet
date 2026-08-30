/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // DB drivers must stay real Node modules in the server bundle — webpack's
  // net/crypto shims silently hang socket connections on Workers, where the
  // actual net implementation is provided by the nodejs_compat runtime.
  serverExternalPackages: ["pg", "@prisma/adapter-pg", "@prisma/client"],

  images: {
    unoptimized: true,

    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400,

    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

import("@opennextjs/cloudflare").then((m) =>
  m.initOpenNextCloudflareForDev()
);