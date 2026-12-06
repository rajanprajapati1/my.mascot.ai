/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  async redirects() {
    return [
      { source: "/customize", destination: "/#mascots", permanent: false },
    ];
  },
};

export default nextConfig;
