import 'server-only';
import { getAuth } from './server';
import { database } from '../db';
import { checkAdminSession } from './policy.mjs';

export async function requireAdmin() {
  // Installed @neon/auth 0.8.2 checks this query flag as the string "true".
  const { data: session, error } = await getAuth().getSession({ query: { disableCookieCache: 'true' } });
  if (error) throw new Error('Unauthorized');
  return checkAdminSession(session, async (id) => {
    const { rows } = await database().query('SELECT username, role FROM public.profiles WHERE id = $1', [id]);
    return rows[0];
  });
}
