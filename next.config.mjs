/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  allowedDevOrigins: ["127.0.0.1"],
  experimental: {
    agentFeedback: true,
  },
  async redirects() {
    return [{ source: "/customize", destination: "/", permanent: false }];
  },
};

export default nextConfig;
