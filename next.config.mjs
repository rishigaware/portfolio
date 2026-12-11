/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Old .html or trailing-slash URLs all resolve to one canonical address.
  trailingSlash: false,
}

export default nextConfig
