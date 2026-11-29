import { createMDX } from 'fumadocs-mdx/next';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  allowedDevOrigins: ['192.168.100.40'],
  outputFileTracingRoot: path.join(__dirname, '..'),
  experimental: {
    externalDir: true,
  },
  // El MDX compilado con includeProcessedMarkdown importa fumadocs-core/server desde cada
  // archivo del backend (fuera de este repo); el alias lo resuelve desde doclink.
  turbopack: {
    resolveAlias: {
      'fumadocs-core/server': 'fumadocs-core/server',
    },
  },
  webpack: (config) => {
    config.resolve.symlinks = true;
    config.resolve.alias['fumadocs-core/server'] = fileURLToPath(import.meta.resolve('fumadocs-core/server'));
    return config;
  },
};

export default withMDX(config);
