import 'server-only';
import { createNeonAuth } from '@neon/auth/next/server';

let instance;
export function getAuth() {
  if (!process.env.NEON_AUTH_BASE_URL || !process.env.NEON_AUTH_COOKIE_SECRET) {
    throw new Error('Authentication is not configured.');
  }
  instance ??= createNeonAuth({
    baseUrl: process.env.NEON_AUTH_BASE_URL,
    cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET, sessionDataTtl: 1 },
  });
  return instance;
}
