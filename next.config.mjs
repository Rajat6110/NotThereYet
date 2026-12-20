/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // DB drivers must stay real Node modules in the server bundle — webpack's
  // net/crypto shims silently hang socket connections on Workers, where the
  // actual net implementation is provided by the nodejs_compat runtime.
  serverExternalPackages: ["pg", "@prisma/adapter-pg", "@prisma/client"],

  images: {
    // Resizing is delegated to the image host (see lib/image-loader.ts):
    // Cloudflare Workers can't run Next's built-in optimizer.
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    deviceSizes: [480, 768, 1080, 1440, 1920, 2400],
    imageSizes: [96, 160, 256, 384],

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
      {
        // The globe's land dots never change between deploys of the same file.
        source: "/globe-land.bin",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
    ];
  },
};

export default nextConfig;

// Cloudflare bindings in `next dev`. Optional: without a local Hyperdrive
// connection string wrangler throws, which used to crash `npm run dev`
// outright. Now dev simply runs on DATABASE_URL instead.
if (process.env.NODE_ENV === "development") {
  import("@opennextjs/cloudflare")
    .then((m) => m.initOpenNextCloudflareForDev())
    .catch((e) => {
      console.warn(`[dev] Cloudflare bindings unavailable (${e?.message ?? e}); using DATABASE_URL.`);
    });
}