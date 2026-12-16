import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  // 静的ホスティングでそのまま配信できるよう /path/index.html 形式で出力する
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: { root: process.cwd() },
};

export default nextConfig;
