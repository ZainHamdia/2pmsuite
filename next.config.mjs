/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Output configuration based on deployment target
  output: process.env.DEPLOYMENT_TARGET === 'siteground' ? 'export' : 'standalone',
  
  // Configure trailing slash for static export compatibility
  trailingSlash: process.env.DEPLOYMENT_TARGET === 'siteground' ? true : false,
  
  // Improve dev server stability
  experimental: {
    optimizePackageImports: ['lucide-react', '@radix-ui/react-icons'],
  },
}

export default nextConfig
