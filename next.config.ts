import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Enable experimental features if needed for Next.js 16
  },
  // Ensure proper handling of static files
  images: {
    unoptimized: true, // Since we're serving static QR code images
  },
};

export default nextConfig;
