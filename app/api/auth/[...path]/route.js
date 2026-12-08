import { getAuth } from '../../../../lib/auth/server';

// Lazy initialization keeps builds independent of runtime secrets.
export const GET = (request, context) => getAuth().handler().GET(request, context);
export const POST = (request, context) => getAuth().handler().POST(request, context);
export const PUT = (request, context) => getAuth().handler().PUT(request, context);
export const PATCH = (request, context) => getAuth().handler().PATCH(request, context);
export const DELETE = (request, context) => getAuth().handler().DELETE(request, context);
