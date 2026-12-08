/** @type {import('next').NextConfig} */
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('.', import.meta.url));
const nextConfig = { outputFileTracingRoot: root, turbopack: { root }, experimental: { serverActions: { bodySizeLimit: '2mb' } } };
export default nextConfig;
