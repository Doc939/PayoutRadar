import { NextResponse } from 'next/server';
// Auth is handled by the same-origin Neon SDK proxy. Every protected page and
// mutation checks its session server-side; this middleware grants no access.
export function middleware() { return NextResponse.next(); }
export const config = { matcher: ['/admin/:path*'] };