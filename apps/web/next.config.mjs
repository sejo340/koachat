/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@koachat/api", "@koachat/auth", "@koachat/db"],
};

export default nextConfig;