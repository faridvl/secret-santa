import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // PGlite (solo desarrollo local) trae un .wasm que el bundler no debe empaquetar.
  serverExternalPackages: ['@electric-sql/pglite'],
};

export default nextConfig;
