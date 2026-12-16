import type { NextConfig } from 'next';
import { normalizeBasePath } from './src/lib/asset-path';

// GitHub Pages のサブパス配信用。未指定ならルート / で配信する
const basePath = normalizeBasePath(process.env.NEXT_PUBLIC_BASE_PATH);

const nextConfig: NextConfig = {
  output: 'export',
  ...(basePath ? { basePath } : {}),
  // 静的ホスティングでそのまま配信できるよう /path/index.html 形式で出力する
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: { root: process.cwd() },
};

export default nextConfig;
