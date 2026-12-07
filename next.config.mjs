/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  outputFileTracingIncludes: {
    "/api/**": ["./database/gallery.json"],
  },
};

export default nextConfig;
