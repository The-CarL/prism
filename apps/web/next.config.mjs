/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@prism/diff-engine", "@prism/model-registry", "@prism/prompt-library", "@prism/providers"]
};

export default nextConfig;
